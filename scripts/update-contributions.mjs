// Bangkitkan src/data/contributions.json dari REST Commits API per repo.
// Meniru kalender profil GitHub: SEMUA commit (termasuk merge) milik user di
// repo miliknya sendiri (publik + privat), dikelompokkan per TANGGAL ZONA USER
// (WIB, UTC+7) — bukan UTC. Commit jam malam WIB tidak boleh bergeser hari.
//
// BUKAN Search API: punya spillover di luar rentang + batas 30 req/menit + 1.000 hasil.
// REST: 5.000 req/jam, 100 commit/halaman, rentang waktu presisi.
//
// Pemakaian:  GH_TOKEN=... node scripts/update-contributions.mjs
// Catatan CI: GITHUB_TOKEN bawaan hanya melihat repo publik; pakai PAT
// (secret CONTRIBUTIONS_PAT) agar repo privat ikut terhitung.

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const LOGIN = 'azissalfn03-png';
const OUT = 'src/data/contributions.json';
const TZ_OFFSET_MIN = 7 * 60; // WIB

const pad = (n) => String(n).padStart(2, '0');
const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const now = new Date();
const todayLocal = new Date(now.getTime() + TZ_OFFSET_MIN * 60000);
todayLocal.setUTCHours(0, 0, 0, 0);

const windowStartUtc = new Date(todayLocal.getTime() - 364 * 86400000 - TZ_OFFSET_MIN * 60000);

const gh = (args) => execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });

// Semua repo milik user (publik + privat), fork diskip — commit ke fork tidak
// dihitung GitHub di kalender profil.
const repoList = JSON.parse(
  gh(['repo', 'list', LOGIN, '--limit', '100', '--json', 'name,isFork,createdAt']),
).filter((r) => !r.isFork).map((r) => ({ name: r.name, createdAt: new Date(r.createdAt) }));

const byDay = new Map();
const add = (key, n) => byDay.set(key, (byDay.get(key) || 0) + n);

const firstDay = toKey(new Date(windowStartUtc.getTime() + TZ_OFFSET_MIN * 60000));
const lastDay = toKey(todayLocal);

for (const { name: repo, createdAt } of repoList) {
  // --paginate mengelola halaman; JANGAN campur param page eksplisit.
  const args = [
    'api', '--paginate', '--slurp',
    `repos/${LOGIN}/${repo}/commits?author=${LOGIN}&since=${windowStartUtc.toISOString()}&per_page=100`,
  ];
  let batches;
  try {
    batches = JSON.parse(gh(args));
  } catch (err) {
    console.error(`repo ${repo} gagal: ${String(err.stderr || err.message).slice(0, 160)}`);
    process.exit(1);
  }
  const commits = batches.flat().filter((c) => c && c.commit);
  const seen = new Set();
  for (const c of commits) {
    if (seen.has(c.sha)) continue;
    seen.add(c.sha);
    // GitHub tidak menghitung commit backdate (lebih tua dari repo dibuat).
    if (new Date(c.commit.committer.date) < createdAt) continue;
    const local = new Date(new Date(c.commit.committer.date).getTime() + TZ_OFFSET_MIN * 60000);
    const key = toKey(local);
    if (key >= firstDay && key <= lastDay) add(key, 1);
  }
  console.log(`repo ${repo}: ${seen.size} commit unik`);
}

// Hari tanpa commit di repo mana pun = 0 (hasil penuh per-run, tanpa cache).
const out = [];
for (let i = 364; i >= 0; i--) {
  const d = new Date(todayLocal.getTime() - i * 86400000);
  const key = toKey(d);
  out.push({ date: key, count: byDay.get(key) || 0 });
}

const total = out.reduce((s, x) => s + x.count, 0);
console.log(`contributions.json: ${total} kontribusi/365 hari (${repoList.length} repo)`);

// Pengaman: penurunan drastis biasanya bukan data asli.
const previous = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : [];
const prevTotal = previous.reduce((s, x) => s + x.count, 0);
if (previous.length > 0 && total < prevTotal * 0.5 && !process.env.CONTRIBUTIONS_ALLOW_SHRINK) {
  console.error(`ABORT: total baru ${total} < 50% data lama ${prevTotal}. File tidak diubah.`);
  process.exit(1);
}

writeFileSync(OUT, JSON.stringify(out));
