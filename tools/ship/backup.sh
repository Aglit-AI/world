#!/bin/bash
# Run under an existing backup identity. The operator fixes both paths on the host.
set -euo pipefail
umask 077
export PATH=/usr/bin:/bin
[ "$#" = 4 ] || { echo "Expected database, private archive, version and nonce" >&2; exit 2; }
db=$1 archive=$2 version=$3 nonce=$4
[[ $version =~ ^[0-9a-f]{12}$ && $nonce =~ ^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$ ]] || exit 2
[[ $db = /* && -s $db && -f $db && ! -L $db && $archive = /* && -d $archive && ! -L $archive ]] ||
  { echo "Missing game database or private backup directory" >&2; exit 1; }
cd "$archive"
# A new private directory avoids overwriting older saves or following an existing file.
dir="world-$version-$nonce"
mkdir -m 700 "$dir"
cd "$dir"
sqlite3 -batch -bail -init /dev/null -readonly "$db" '.timeout 5000' '.backup snapshot.tmp'
[ -s snapshot.tmp ]
check=$(sqlite3 -batch -bail -init /dev/null -readonly snapshot.tmp \
  "PRAGMA quick_check; SELECT count(*) FROM sqlite_master WHERE type='table' AND name IN ('guests','versions');")
[ "$check" = $'ok\n2' ] || { echo "World snapshot failed validation" >&2; exit 1; }
mv snapshot.tmp journeys.sqlite
digest=$(shasum -a 256 journeys.sqlite)
printf 'world-backup %s %s %s\n' "$version" "$nonce" "${digest%% *}"
