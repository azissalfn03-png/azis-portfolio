// Bangkitkan src/data/contributions.json dari GitHub Search API (author commit per hari).
// Berbeda dengan kalender profil publik: ini MENCAKUP commit di repo privat milik user,
// asalkan token punya akses repo tersebut (repo:read atau GITHUB_TOKEN bawaan Actions).
//
// Pemakaian:  GH_TOKEN=... node scripts/update-contributions.mjs
//
// Keterbatasan rate limit (didokumentasikan 2026-12-08):
// - Search API dibatasi 30 request/menit. Satu rentang = 1+ request (pagination).
// - Rentang mingguan (53) kena batas sekunder di CI; rentang bulanan (13) kena
//   batas 1.000 hasil di bulan padat, jadi hasilnya kurang.
// Solusi: rentang mingguan (akurat) + caching per-hari di GitHub Actions (cache step
// di workflow) bila tersedia, dan pengamanan: data lama dipertahankan untuk hari
// yang gagal diambil, jadi tidak pernah menyusut.

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const LOGIN = 'azissalfn03-png';
const OUT = 'src/data/contributions.json';
const CACHE_FILE = '.contributions-cache.json';
const PAUSE_MS = Number(process.env.CONTRIBUTIONS_PAUSE_MS || 2000);

const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

const pad = (n) => String(n).padStart(2, '0');
const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const today = new Date();
today.setHours(0, 0, 0, 0);
const end = new Date(today);
const start = new Date(today);
start.setDate(start.getDate() - 364);
start.setDate(start.getDate() - start.getDay()); // mundur ke hari Minggu

// Cache: simpan per-tanggal jumlah commit hari ini sudah final (tidak akan berubah
// karena GitHub hanya menghitung commit ke branch default).
let cache = {};
if (existsSync(CACHE_FILE)) {
  try {
    cache = JSON.parse(readFileSync(CACHE_FILE, 'utf8'));
  } catch {
    cache = {};
  }
}

const getSearchRemaining = () => {
  try {
    return Number(
      execFileSync('gh', ['api', 'rate_limit', '--jq', '.resources.search.remaining'], { encoding: 'utf8' }).trim(),
    );
  } catch {
    return 0;
  }
};

const byDay = new Map();
let failed = 0;
let cachedDays = 0;

for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 7)) {
  const from = toKey(d);
  const to = new Date(d);
  to.setDate(to.getDate() + 6);
  const toKeyStr = to > end ? toKey(end) : toKey(to);

  // Ambil dari cache bila seluruh minggu sudah final (berakhir sebelum hari ini).
  const weekDays = [];
  for (let k = new Date(d); toKey(k) <= toKeyStr; k.setDate(k.getDate() + 1)) weekDays.push(toKey(k));
  const allCached = weekDays.every((k) => cache[k] !== undefined) && toKeyStr < toKey(today);
  if (allCached) {
    for (const k of weekDays) byDay.set(k, cache[k]);
    cachedDays += weekDays.length;
    continue;
  }

  if (getSearchRemaining() < 4) sleep(60000);

  let out = '';
  let attempt = 0;
  while (attempt < 3) {
    try {
      out = execFileSync(
        'gh',
        ['api', '--paginate', `search/commits?q=author:${LOGIN}+committer-date:${from}..${toKeyStr}&per_page=100&sort=committer-date&order=asc`, '--jq', '.items[] | .commit.committer.date[0:10]'],
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
      );
      break;
    } catch (err) {
      attempt += 1;
      const secondary = /secondary rate limit/i.test(String(err.stderr || err.message));
      if (attempt < 3 && secondary) {
        console.error(`rentang ${from}..${toKeyStr} kena secondary limit, tunggu 65 detik (coba ${attempt}/3)`);
        sleep(65000);
        continue;
      }
      failed += 1;
      console.error(`rentang ${from}..${toKeyStr} gagal: ${String(err.stderr || err.message).slice(0, 100)}`);
      sleep(5000);
      out = '';
      break;
    }
  }
  if (!out) continue;

  // Validasi hasil: bandingkan dengan total_count resmi. Kalau hasil pagination
  // lebih kecil (rate limit memotong halaman di tengah), buang dan pakai data lama.
  let expected = 0;
  try {
    expected = Number(
      execFileSync('gh', ['api', `search/commits?q=author:${LOGIN}+committer-date:${from}..${toKeyStr}&per_page=1`, '--jq', '.total_count'], { encoding: 'utf8' }).trim(),
    );
  } catch {
    expected = -1;
  }
  const got = out.split('\n').filter((l) => /^20\d{2}-\d{2}-\d{2}$/.test(l.trim())).length;
  if (expected >= 0 && got < expected) {
    failed += 1;
    console.error(`rentang ${from}..${toKeyStr} parsial: dapat ${got}, seharusnya ${expected}. Diabaikan.`);
    sleep(3000);
    continue;
  }
  if (expected >= 0 && got > expected) {
    // Spillover Search API: commit di luar batas akhir ikut terkirim. Hitung
    // hanya hari dalam rentang agar tidak dobel dengan minggu berikutnya.
    console.error(`rentang ${from}..${toKeyStr} spillover: dapat ${got}, seharusnya ${expected}. Dipangkas ke rentang.`);
  }

  // Search API kadang memasukkan commit di luar rentang (spillover melewati
  // batas akhir); buang agar tidak dobel dengan rentang minggu berikutnya.
  for (const line of out.split('\n')) {
    const key = line.trim();
    if (/^20\d{2}-\d{2}-\d{2}$/.test(key) && key >= from && key <= toKeyStr) byDay.set(key, (byDay.get(key) || 0) + 1);
  }
  sleep(PAUSE_MS);
}

// Simpan hasil per hari ke cache untuk run berikutnya.
for (const [k, v] of byDay) cache[k] = v;
writeFileSync(CACHE_FILE, JSON.stringify(cache));

// Pertahankan data lama untuk hari yang query-nya gagal.
let previous = [];
if (existsSync(OUT)) {
  try {
    previous = JSON.parse(readFileSync(OUT, 'utf8'));
  } catch {
    previous = [];
  }
}
const prevMap = new Map(previous.map((x) => [x.date, x.count]));

const out = [];
let kept = 0;
for (let i = 364; i >= 0; i--) {
  const d = new Date(today);
  d.setDate(d.getDate() - i);
  const key = toKey(d);
  const cached = cache[key];
  const fresh = byDay.get(key);
  if (fresh !== undefined) out.push({ date: key, count: fresh });
  else if (prevMap.has(key)) {
    out.push({ date: key, count: prevMap.get(key) });
    kept += 1;
  } else if (cached !== undefined) out.push({ date: key, count: cached });
  else out.push({ date: key, count: 0 });
}

const total = out.reduce((s, x) => s + x.count, 0);
const prevTotal = previous.reduce((s, x) => s + x.count, 0);

if (previous.length > 0 && total < prevTotal * 0.5) {
  console.error(`ABORT: total baru ${total} < 50% data lama ${prevTotal}. File tidak diubah.`);
  process.exit(1);
}

writeFileSync(OUT, JSON.stringify(out));
console.log(`contributions.json: ${total} kontribusi/365 hari (${failed} rentang gagal, ${kept} hari dipertahankan, ${cachedDays} dari cache)`);
