#!/usr/bin/env bash
# Naikkan nomor versi Presensi PMR di dua tempat sekaligus:
#   1. const VERSI="..." di public/index.html
#   2. {"v": "..."} di public/version.json
#   3. nama cache offline pmr-v<versi> di public/firebase-messaging-sw.js dan public/index.html
# Pemakaian: scripts/bump-version.sh 2.44.0
set -euo pipefail
cd "$(dirname "$0")/.."

NEW="${1:-}"
if ! echo "$NEW" | grep -Eq '^[0-9]+\.[0-9]+\.[0-9]+$'; then
  echo "Pemakaian: scripts/bump-version.sh <versi-baru>  (contoh: 2.44.0)" >&2
  exit 1
fi

INDEX="public/index.html"
VJSON="public/version.json"

CURRENT="$(grep -o '"v"[^,]*' "$VJSON" | grep -o '[0-9][0-9.]*')"
echo "Versi sekarang : $CURRENT"
echo "Versi baru     : $NEW"

# Ganti hanya kemunculan pertama pola VERSI di index.html
perl -pi -e "s/(VERSI\\s*=\\s*\")[^\"]+\"/\${1}$NEW\"/ " "$INDEX"
# Nama cache offline mengikuti versi (service worker dan skrip awal index.html)
perl -pi -e "s/(const CACHE = \\\")pmr-v[0-9.]+\\\"/\${1}pmr-v$NEW\\\"/" public/firebase-messaging-sw.js
perl -pi -e "s/(CACHE_APP=\\\")pmr-v[0-9.]+\\\"/\${1}pmr-v$NEW\\\"/" "$INDEX"
# Tulis ulang version.json dengan format yang sama seperti sekarang
printf '{"v": "%s"}\n' "$NEW" > "$VJSON"

# Verifikasi kedua tempat sudah sama
IN_INDEX="$(grep -o 'VERSI[^;,]*' "$INDEX" | head -1 | grep -o '[0-9][0-9.]*')"
IN_JSON="$(grep -o '[0-9][0-9.]*' "$VJSON" | head -1)"
if [ "$IN_INDEX" = "$NEW" ] && [ "$IN_JSON" = "$NEW" ]; then
  echo "Berhasil: index.html dan version.json sama-sama versi $NEW"
  echo "Jangan lupa catat perubahannya di CHANGELOG.md, lalu commit."
else
  echo "GAGAL: index.html=$IN_INDEX version.json=$IN_JSON (target $NEW)" >&2
  exit 1
fi
