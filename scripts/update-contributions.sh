#!/usr/bin/env bash
# Perbarui data kontribusi GitHub asli (termasuk repo privat) ke src/data/contributions.json.
# Sumber: GitHub Search API via gh CLI (butuh gh auth login).
# Pemakaian: bash scripts/update-contributions.sh
set -euo pipefail
cd "$(dirname "$0")/.."

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# 13 bulan terakhir, digabung jadi 365 hari. Rentang digenerate dari tanggal hari ini
# supaya tidak perlu diubah manual tiap tahun.
ranges=()
for i in 12 11 10 9 8 7 6 5 4 3 2 1 0; do
  start=$(node -e "const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-$i);console.log(d.toISOString().slice(0,10))")
  end=$(node -e "const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-$i+1);d.setDate(0);console.log(d.toISOString().slice(0,10))")
  ranges+=("$start..$end")
done
# bulan berjalan: dari tanggal 1 sampai hari ini
today=$(date +%F)
first_of_month=$(date +%Y-%m-01)
ranges+=("${first_of_month}..${today}")

for q in "${ranges[@]}"; do
  gh api "search/commits?q=author:azissalfn03-png+committer-date:${q}&per_page=100&sort=committer-date&order=asc" \
    --paginate --jq '.items[] | .commit.author.date[0:10]' 2>/dev/null \
    | grep -E '^20[0-9]{2}-' >> "$TMP/all.txt" || true
  sleep 6
done

node - "$TMP/all.txt" <<'NODE'
const fs = require('fs');
const file = process.argv[2];
const byDay = new Map();
for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
  const d = line.trim();
  if (/^20\d{2}-\d{2}-\d{2}$/.test(d)) byDay.set(d, (byDay.get(d) || 0) + 1);
}
const out = [];
const today = new Date();
today.setHours(0, 0, 0, 0);
for (let i = 364; i >= 0; i--) {
  const d = new Date(today);
  d.setDate(d.getDate() - i);
  const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  out.push({ date: key, count: byDay.get(key) || 0 });
}
const total = out.reduce((s, x) => s + x.count, 0);
fs.writeFileSync('src/data/contributions.json', JSON.stringify(out));
console.log(`contributions.json diperbarui: ${total} commit dalam 365 hari`);
NODE
