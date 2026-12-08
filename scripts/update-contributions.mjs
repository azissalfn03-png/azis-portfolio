// Bangkitkan src/data/contributions.json dari GitHub Search API (author commit per hari).
// Berbeda dengan kalender profil publik: ini MENCAKUP commit di repo privat milik user,
// asalkan token punya akses repo tersebut (repo:read atau GITHUB_TOKEN bawa Actions).
//
// Pemakaian CI:  GH_TOKEN=... node scripts/update-contributions.mjs
// Pemakaian lokal: gh auth token dipakai otomatis oleh `gh api`.
//
// Keputusan desain (2026-12-08): kalender publik profil tidak menghitung repo privat
// (GraphQL total 183 vs profil 1248), jadi Search API per rentang mingguan adalah
// satu-satunya cara menghitung semuanya. Rentang mingguan menghindari batas 1000
// hasil per query dan memudahkan retry.

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const LOGIN = 'azissalfn03-png';
const OUT = 'src/data/contributions.json';

const pad = (n) => String(n).padStart(2, '0');
const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const today = new Date();
today.setHours(0, 0, 0, 0);
const end = new Date(today);
const start = new Date(today);
start.setDate(start.getDate() - 364);
start.setDate(start.getDate() - start.getDay()); // mundur ke hari Minggu

const byDay = new Map();
const ranges = [];
for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 7)) {
  const from = toKey(d);
  const to = new Date(d);
  to.setDate(to.getDate() + 6);
  ranges.push([from, to > end ? toKey(end) : toKey(to)]);
}

let failed = 0;
for (const [from, to] of ranges) {
  let out = '';
  try {
    out = execFileSync(
      'gh',
      ['api', '--paginate', `search/commits?q=author:${LOGIN}+committer-date:${from}..${to}&per_page=100&sort=committer-date&order=asc`, '--jq', '.items[] | .commit.author.date[0:10]'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
    );
  } catch (err) {
    failed += 1;
    console.error(`rentang ${from}..${to} gagal: ${String(err.stderr || err.message).slice(0, 120)}`);
    continue;
  }
  for (const line of out.split('\n')) {
    const key = line.trim();
    if (/^20\d{2}-\d{2}-\d{2}$/.test(key)) byDay.set(key, (byDay.get(key) || 0) + 1);
  }
}

// Pertahankan data lama untuk hari yang query-nya gagal, agar tidak pernah menyusut.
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
  const fresh = byDay.get(key);
  if (fresh !== undefined) {
    out.push({ date: key, count: fresh });
  } else if (failed > 0 && prevMap.has(key)) {
    out.push({ date: key, count: prevMap.get(key) });
    kept += 1;
  } else {
    out.push({ date: key, count: 0 });
  }
}

const total = out.reduce((s, x) => s + x.count, 0);
const prevTotal = previous.reduce((s, x) => s + x.count, 0);

// Pengamanan: jangan pernah menyusut drastis dibanding data lama.
if (previous.length > 0 && total < prevTotal * 0.5) {
  console.error(`ABORT: total baru ${total} < 50% data lama ${prevTotal}. File tidak diubah.`);
  process.exit(1);
}

writeFileSync(OUT, JSON.stringify(out));
console.log(`contributions.json diperbarui: ${total} kontribusi dalam 365 hari (${failed} rentang gagal, ${kept} hari dipertahankan)`);
