// Bangkitkan src/data/contributions.json dari REST Commits API (author commit per hari).
// Mencakup repo privat milik user bila token punya akses (repo:read / GITHUB_TOKEN Actions).
//
// Dipakai REST /repos/{owner}/{repo}/commits?since=..&until=.. (UTC, inklusif di kedua ujung)
// BUKAN Search API: Search API punya spillover di luar rentang + batas 30 req/menit + 1000 hasil.
// REST: 5000 req/jam, 100 commit/halaman, rentang waktu presisi.
//
// Pemakaian:  GH_TOKEN=... node scripts/update-contributions.mjs

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const LOGIN = 'azissalfn03-png';
const OUT = 'src/data/contributions.json';

const pad = (n) => String(n).padStart(2, '0');
const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const today = new Date();
today.setHours(0, 0, 0, 0);
const windowStart = new Date(today);
windowStart.setDate(windowStart.getDate() - 364);

const gh = (args) => execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });

// Semua repo yang terlihat token ini (publik + privat), fork diskip karena commit
// ke fork tidak dihitung GitHub di kalender profil.
const repoList = JSON.parse(
  gh(['repo', 'list', LOGIN, '--limit', '100', '--json', 'name,isFork']),
).filter((r) => !r.isFork).map((r) => r.name);

const byDay = new Map();
const add = (key, n) => byDay.set(key, (byDay.get(key) || 0) + n);

for (const repo of repoList) {
  // Jadwal annual ala GitHub: Sunday 364 hari lalu s/d hari ini.
  // --paginate sendiri mengelola halaman; JANGAN campur param page eksplisit.
  const args = [
    'api', '--paginate', '--slurp',
    `repos/${LOGIN}/${repo}/commits?author=${LOGIN}&since=${windowStart.toISOString()}&per_page=100`,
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
    const key = c.commit.committer.date.slice(0, 10);
    if (key >= toKey(windowStart) && key <= toKey(today)) add(key, 1);
  }
  console.log(`repo ${repo}: ${seen.size} commit unik`);
}

// Hari tanpa commit di repo mana pun = 0 (hasil penuh per-run, tanpa cache).
const out = [];
for (let i = 364; i >= 0; i--) {
  const d = new Date(today);
  d.setDate(d.getDate() - i);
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
