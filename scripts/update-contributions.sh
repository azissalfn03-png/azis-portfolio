#!/usr/bin/env bash
# Perbarui data kontribusi GitHub asli (termasuk repo privat) ke src/data/contributions.json.
# Sumber: GitHub Search API via gh CLI (butuh gh auth login / GH_TOKEN).
# Pemakaian: bash scripts/update-contributions.sh
#
# Catatan desain: query per BULAN (13 bulan) sering kena batas 1000 hasil atau
# rate limit search (30/menit) di CI. Versi ini per MINGGU (mulai Senin), sering
# dicek saat kosong, dan mempertahankan data lama bila sebuah query gagal,
# supaya hasil otomatis tidak pernah lebih kecil dari data yang sudah ada.
set -uo pipefail
cd "$(dirname "$0")/.."

OUT="src/data/contributions.json"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
touch "$TMP/all.txt"

end_all=$(date +%F)
start_all=$(date -d "364 days ago" +%F)

# Jeda adaptif: normal 2 dtk, diperpanjang bila rate limit search menipis.
pause_for_limits() {
  local remaining
  remaining=$(gh api rate_limit --jq '.resources.search.remaining' 2>/dev/null || echo 10)
  if [ "$remaining" -lt 3 ]; then
    echo "Rate limit search tersisa $remaining, tunggu 60 dtk..." >&2
    sleep 60
  else
    sleep 2
  fi
}

cur="$start_all"
while [[ "$cur" < "$end_all" || "$cur" == "$end_all" ]]; do
  week_end=$(date -d "$cur +6 days" +%F)
  [[ "$week_end" > "$end_all" ]] && week_end="$end_all"

  out=$(gh api "search/commits?q=author:azissalfn03-png+committer-date:${cur}..${week_end}&per_page=100&sort=committer-date&order=asc" \
    --paginate --jq '.items[] | .commit.author.date[0:10]' 2>/dev/null | grep -E '^20[0-9]{2}-' || true)

  if [ -n "$out" ]; then
    printf '%s\n' "$out" >> "$TMP/all.txt"
  fi

  pause_for_limits
  cur=$(date -d "$cur +7 days" +%F)
done

node - "$TMP/all.txt" "$OUT" <<'NODE'
const fs = require('fs');
const [file, outPath] = process.argv.slice(2);

const byDay = new Map();
for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
  const d = line.trim();
  if (/^20\d{2}-\d{2}-\d{2}$/.test(d)) byDay.set(d, (byDay.get(d) || 0) + 1);
}

let existing = [];
try {
  existing = JSON.parse(fs.readFileSync(outPath, 'utf8'));
} catch {
  existing = [];
}
const existingMap = new Map(existing.map((x) => [x.date, x.count]));

const out = [];
const today = new Date();
today.setHours(0, 0, 0, 0);
let fresh = 0;
let kept = 0;
for (let i = 364; i >= 0; i--) {
  const d = new Date(today);
  d.setDate(d.getDate() - i);
  const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const isToday = i === 0;
  const newCount = byDay.get(key);
  if (newCount !== undefined) {
    out.push({ date: key, count: newCount });
    fresh += 1;
  } else if (!isToday && existingMap.has(key)) {
    // query gagal / kosong untuk hari itu: pertahankan data lama
    out.push({ date: key, count: existingMap.get(key) });
    kept += 1;
  } else {
    out.push({ date: key, count: 0 });
  }
}

const totalNew = out.reduce((s, x) => s + x.count, 0);
const totalOld = existing.reduce((s, x) => s + x.count, 0);
if (existing.length && totalNew < totalOld) {
  console.error(`ABORT: data baru (${totalNew}) lebih kecil dari data lama (${totalOld}). File tidak ditimpa.`);
  process.exit(1);
}

fs.writeFileSync(outPath, JSON.stringify(out));
console.log(`contributions.json diperbarui: ${totalNew} commit dalam 365 hari (${fresh} hari dari query, ${kept} dipertahankan)`);
NODE
