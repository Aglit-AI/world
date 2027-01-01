#!/bin/bash
# World: the steps of the release pipeline (.aglit/pipelines.yaml). Each can also be run by hand:
#   bash tools/ship/ship.sh check     [COMMIT]   the commit is on main in our own repository; check its files and play it
#   bash tools/ship/ship.sh package   [COMMIT]   pack it for Production once and play the package
#   bash tools/ship/ship.sh candidate [COMMIT]   copy the package to the Production computer, play it there, make it the private candidate
#   bash tools/ship/ship.sh public    [COMMIT]   back up saves, switch players over, go back if unhealthy
#   bash tools/ship/ship.sh rollback             go back to the version before
#   bash tools/ship/ship.sh status               what the Production computer is serving
# COMMIT is an exact 40-character commit id; the pipeline leaves it out because it checks out the commit first.
# The game files come from the commit with git archive, never the working tree; the steps themselves are this checkout's
# tools/ship and tools/pack-release.mjs, which in the pipeline is the same commit. Where things go is kept out of Git, in
# .aglit/ship.env (or the file named by AGLITICA_SHIP_ENV): see SHIP.md. This script takes no input from players.
set -euo pipefail
umask 022
cd "$(dirname "$0")/../.."; root=$PWD
step=${1:-}; shift || true

# ---- private settings: KEY=value lines only, never run as code
settings=${AGLITICA_SHIP_ENV:-$root/../../.aglit/ship.env}
# A clean Check checkout needs only a trusted source. Other steps require the private file.
REPO= HOST= INCOMING= ORIGIN= LOGIN= FRAMES= PUBLIC=1 WORK="$HOME/.aglit-ai/aglitica-ship" SMOKE_PORT=8797 REMOTE_SMOKE_PORT=8798 REMOTE_NODE=node
PREPARE= BACKUP= ACTIVATE= ROLLBACK= HEALTH= KEEP=3
CDN_PAIRED=${AGLITICA_CDN_PAIRED:-0}
CDN_ENV=${AGLITICA_CDN_ENV:-} CDN_AUTH_HELPER=${AGLITICA_CDN_AUTH_HELPER:-} WRANGLER_BIN=${WRANGLER_BIN:-}
check_port=
if [ "$step" = check ] && [ -z "${AGLITICA_SHIP_ENV:-}" ] && [ ! -e "$settings" ] && [ ! -L "$settings" ]; then
  REPO=$(git remote get-url origin)
  case "$REPO" in
    # Registrations can check the same commit concurrently. Keep their files and ports separate.
    git@github.com:Aglit-AI/world.git) WORK=$WORK/check-ssh; check_port=18780 ;;
    https://github.com/Aglit-AI/world.git) WORK=$WORK/check-https; check_port=18880 ;;
    git@github.com:Aglit-AI/aglit-demo.git) WORK=$WORK/check-legacy; check_port=18980 ;;
    *) echo "Unrecognized repository. Nothing was run." >&2; exit 1 ;;
  esac
  settings=/dev/null
else
  [ -f "$settings" ] || { echo "No private settings at $settings (see SHIP.md)."; exit 1; }
fi
while IFS= read -r line || [ -n "$line" ]; do
  [[ $line =~ ^[[:space:]]*(#|$) ]] && continue
  [[ $line =~ ^([A-Z_]+)=(.*)$ ]] || { echo "Malformed private setting."; exit 1; }
  k=${BASH_REMATCH[1]} v=${BASH_REMATCH[2]}
  [[ $v =~ ^\"(.*)\"$ || $v =~ ^\'(.*)\'$ ]] && v=${BASH_REMATCH[1]}
  case $k in
    REPO|HOST|INCOMING|ORIGIN|LOGIN|FRAMES|PUBLIC|WORK|SMOKE_PORT|REMOTE_SMOKE_PORT|REMOTE_NODE|PREPARE|BACKUP|ACTIVATE|ROLLBACK|HEALTH|KEEP|CDN_ENV|CDN_AUTH_HELPER|WRANGLER_BIN|CDN_PAIRED) printf -v "$k" '%s' "$v" ;;
    *) echo "Unknown setting $k in $settings"; exit 1 ;;
  esac
done < "$settings"

fail() { echo "$*" >&2; exit 1; }
need() { for k in "$@"; do [ -n "${!k}" ] || fail "Set $k in the private settings first (see SHIP.md)."; done; }
[[ $CDN_PAIRED = 0 || $CDN_PAIRED = 1 ]] || fail "CDN_PAIRED must be 0 or 1."
if [ "$CDN_PAIRED" = 1 ] && [ -n "$CDN_ENV$CDN_AUTH_HELPER" ]; then
  fail "Choose either a paired device or a local CDN credential source."
fi
[[ $SMOKE_PORT =~ ^[0-9]{4,5}$ && $REMOTE_SMOKE_PORT =~ ^[0-9]{4,5}$ && $KEEP =~ ^[1-9][0-9]?$ ]] || fail "Ports and KEEP must be numbers."

commit_of() {
  local c=${1:-}
  if [ -z "$c" ]; then c=$(git rev-parse --verify 'HEAD^{commit}'); fi
  [[ $c =~ ^[0-9a-f]{40}$ ]] || fail "Give the exact 40-character commit id, not a branch: ${c:-nothing}"
  git cat-file -e "$c^{commit}" 2>/dev/null || fail "This checkout does not have commit $c."
  printf '%s' "$c"
}
receipt() { [ -f "$work/$1" ] && [ "$(head -n 1 "$work/$1" | cut -d' ' -f1)" = "$commit" ] || fail "Run the $1 step for $short first: no $1 receipt for this exact commit."; }

# ---- the Production computer: HOST=local when it is this computer, otherwise reached by key only, its host key already known
ssh_() { if [ "$HOST" = local ]; then /bin/bash -c "$1"; else ssh -o BatchMode=yes -o StrictHostKeyChecking=yes -o ConnectTimeout=20 "$HOST" "$1"; fi; }
copy_() {
  if [ "$HOST" = local ]; then
    # Keep an independent candidate copy without duplicating blocks on APFS.
    if [ "$(uname -s)" = Darwin ]; then cp -c "$@" "$far/"; else cp "$@" "$far/"; fi
  else
    scp -q -o BatchMode=yes -o StrictHostKeyChecking=yes "$@" "$HOST:$far/"
  fi
}
remote_dir() {
  need HOST INCOMING
  [[ $INCOMING =~ ^/[A-Za-z0-9._/-]+$ && $INCOMING != *..* ]] || fail "INCOMING must be a plain absolute folder."
  far="$INCOMING/$commit"
}
# fills {dir} and {version} in a host command from the settings; both are checked plain values
host_cmd() { local c=$1; c=${c//\{dir\}/$far/out}; c=${c//\{version\}/$version}; c=${c//\{nonce\}/${nonce:-}}; ssh_ "$c"; }
healthy() {
  local out
  out=$(host_cmd "$HEALTH") || return 1
  node -e 'const h = JSON.parse(require("node:fs").readFileSync(0,"utf8"));
    if (h.ok !== true || h.version !== process.argv[1]) process.exit(1)' "$version" <<< "$out"
}
# The local macOS installer restarts one game process. Defer while its listener
# serves connections, including upgraded WebSockets. No addresses enter receipts.
require_idle_game() {
  local endpoint='http://127[.]0[.]0[.]1:([0-9]{1,5})/health([[:space:]]|$)' port sample
  [[ $HEALTH =~ $endpoint ]] || fail "Cannot identify the game listener from HEALTH. Players are unchanged."
  port=${BASH_REMATCH[1]}
  for sample in 1 2 3 4 5 6; do
    if ! ssh_ "/usr/sbin/netstat -an -p tcp" | awk -v listener="127.0.0.1.$port" '
      $4 == listener {
        if ($6 == "LISTEN") ready = 1
        else if ($6 != "FIN_WAIT_2" && $6 != "TIME_WAIT" && $6 != "CLOSED") busy = 1
      }
      END {
        if (!ready) print "Game listener unavailable."
        else if (busy) print "Game connections still open. Retry Public when quiet."
        exit (!ready || busy)
      }'; then
      fail "Could not confirm an idle game. Players are unchanged."
    fi
    if [ "$sample" != 6 ]; then sleep 1; fi
  done
}
# Pin the rollout to the installed game. Only a deployment changes this baseline.
require_expected_game() {
  local expected
  read -r expected < "$work/baseline" || fail "Missing deployment baseline."
  healthy && return 0
  [[ $expected =~ ^[0-9a-f]{40}$ ]] && ( version=${expected:0:12}; healthy ) ||
    fail "Live game changed after admission. Players are unchanged."
}

case $step in
  check|package|candidate|public)
    commit=$(commit_of "${1:-}"); short=${commit:0:12}; version=$short; work="$WORK/$commit"
    mkdir -p "$WORK" ;;
  rollback|status) need HOST HEALTH ;;
  *) sed -n '2,9p' "$0"; exit 1 ;;
esac

# Extract into step-owned scratch space. Only the package, logs and receipts survive.
# Re-extracting the same Git object makes a package retry independent of a Check directory.
extract_source() {
  scratch=$(mktemp -d "$work/build.XXXXXXXX")
  trap 'cd "$root"; rm -rf -- "$scratch"' EXIT
  mkdir "$scratch/src"
  if [ "$(uname -s)" = Darwin ] && [ "$commit" = "$(git rev-parse HEAD)" ]; then
    git -C "$root/../.." archive "$commit" -- . ':!packages/web/assets' | tar -x -C "$scratch/src"
    node "$root/tools/ship/release-storage.mjs" source "$commit" "$scratch/src"
  else
    git -C "$root/../.." archive "$commit" | tar -x -C "$scratch/src"
  fi
  if [ -n "$(find "$scratch/src" -type f \( -name '*.env' -o -name '*.env.*' -o -name '.dev.vars*' \) ! -path "$scratch/src/packages/web/tools/ship/ship.env.example" -print -quit)" ]; then
    fail "Private configuration in source archive. Refusing release."
  fi
}

# CDN input comes from the same hash-checked tar used by the game candidate.
# Credentials exist only in the uploader subprocess, never in the packer.
cdn_command() (
  set +x
  local conf='' key value
  if [ "$1" = verify ]; then
    (cd "$scratch/src/packages/web" && WORLD_SERVER_VERSION="$version" node tools/ship/publish-cdn.mjs verify "$scratch/cdn" "$prefix")
    return
  fi
  if [ "$CDN_PAIRED" = 1 ]; then
    # The credential-owning device pulls only the public artifact over
    # the approved connection. Match one response to this exact operation.
    local request proof digest
    request=$(node -p 'require("node:crypto").randomUUID()')
    # Hash the exact public stream without a second multi-gigabyte copy.
    # The credential device reconstructs it from the same read-only export.
    digest=$(cd "$scratch/cdn" && COPYFILE_DISABLE=1 tar -cf - index.html _headers offline.js src r \
      .well-known/apple-app-site-association .well-known/assetlinks.json | shasum -a 256 | cut -d' ' -f1)
    proof="$request $1 $commit $prefix $digest"
    echo "Waiting for the paired CDN $1 on the credential device."
    echo "$proof" > "$scratch/request"
    printf '%s\n' "${scratch##*/}" > "$scratch/location"
    mv "$scratch/location" "$work/cdn-request"
    for ((i=0; i<2400; i++)); do
      if [ -f "$scratch/$request.ok" ] && grep -Fxq "$proof" "$scratch/$request.ok"; then
        rm -f "$work/cdn-request"
        return 0
      fi
      sleep 1
    done
    fail "No verified paired CDN response. Retry Public."
  fi
  conf=$CDN_ENV
  [ -z "$conf" ] || [ -z "$CDN_AUTH_HELPER" ] || fail "Choose one credential source."
  if [ -n "$conf" ]; then
    [[ -f $conf && ! -L $conf ]] || fail "Missing private CDN settings."
    while IFS= read -r line || [ -n "$line" ]; do
      [[ $line =~ ^[[:space:]]*(#|$) ]] && continue
      [[ $line =~ ^(CLOUDFLARE_ACCOUNT_ID|CLOUDFLARE_API_TOKEN)=(.*)$ ]] || continue
      key=${BASH_REMATCH[1]} value=${BASH_REMATCH[2]}
      [[ $value =~ ^\"(.*)\"$ || $value =~ ^\'(.*)\'$ ]] && value=${BASH_REMATCH[1]}
      [[ $value =~ ^[a-zA-Z0-9_-]+$ ]] || fail "Invalid CDN credential format."
      export "$key=$value"
    done < "$conf"
  fi
  if [ -n "$WRANGLER_BIN" ]; then export WRANGLER_BIN; else unset WRANGLER_BIN; fi
  cd "$scratch/src/packages/web"
  if [ -n "$CDN_AUTH_HELPER" ]; then
    [[ $CDN_AUTH_HELPER = /* && -f $CDN_AUTH_HELPER ]] || fail "Missing deployment credential helper."
    node "$CDN_AUTH_HELPER" -- node tools/ship/publish-cdn.mjs "$1" "$scratch/cdn" "$prefix"
  else
    node tools/ship/publish-cdn.mjs "$1" "$scratch/cdn" "$prefix"
  fi
)
package_digest() { node "$root/tools/ship/release-storage.mjs" digest "$1" "$2"; }
unpack_checked() {
  local dir="$WORK/$1" hash sha release
  [[ $1 =~ ^[a-f0-9]{40}$ ]] || fail "Invalid client revision."
  read -r sha release hash < "$dir/package"
  [[ "$sha" = "$1" && "$release" = "${1:0:12}" ]] || fail "Wrong package receipt."
  mkdir -p "$2"
  if [[ $hash = tree-* ]]; then
    [ "$HOST" = local ] && [ "$(uname -s)" = Darwin ] || fail "Local Mac package required."
    cp -cR "$dir/out" "$2/out"
    [ "tree-$(package_digest "$1" "$2/out")" = "$hash" ] || fail "Client package changed."
  else
    [ "$(shasum -a 256 "$dir/package.tar" | cut -d' ' -f1)" = "$hash" ] || fail "Client package changed."
    tar -xf "$dir/package.tar" -C "$2"
  fi
}
prepare_cdn() {
  [ "$PUBLIC" = 1 ] || return 0
  extract_source
  # The export reads assets only from hash-checked packages.
  rm -rf -- "$scratch/src/packages/web/assets"
  unpack_checked "$commit" "$scratch/client"
  if [ "$HOST" = local ] && [ "$(uname -s)" = Darwin ] && [ -d "$far/out/assets" ] && [ ! -d "$work/out" ]; then
    node "$root/tools/ship/release-storage.mjs" share "$commit" "$scratch/client/out" "$far/out"
  fi
  local packages=("$scratch/client/out")
  prev=
  if [ -s "$WORK/cdn-live" ]; then
    read -r prev _ < "$WORK/cdn-live"
    if [ "$prev" = "$commit" ]; then read -r _ prev < "$WORK/cdn-live"; fi
    if [ -n "$prev" ]; then
      if [ "$HOST" = local ] && [ "$(uname -s)" = Darwin ] && [[ "$prev" =~ ^[0-9a-f]{40}$ ]] &&
         [ ! -e "$WORK/$prev/out" ] && [ ! -e "$WORK/$prev/package.tar" ] && [ ! -L "$WORK/$prev/package.tar" ]; then
        # Old archives may have been retired. Reuse only the public client
        # when its immutable fingerprint still matches both signed-off receipts.
        installed="/Library/Aglitica/production/releases/${prev:0:12}"
        [ -d "$installed" ] && [ ! -L "$installed" ] || fail "Previous release unavailable."
        mkdir -p "$scratch/previous/out/server"
        cp -cR "$installed/src" "$installed/assets" "$scratch/previous/out/"
        cp -c "$installed/server/hosted.json" "$scratch/previous/out/server/"
        node "$root/tools/ship/release-storage.mjs" previous "$prev" "$scratch/previous/out" "$WORK/$prev"
      else
        unpack_checked "$prev" "$scratch/previous"
      fi
      packages+=("$scratch/previous/out")
    fi
  fi
  WORLD_SHIP_SCRATCH_LINKS=1 node "$scratch/src/packages/web/tools/pack-cdn.mjs" "$scratch/cdn" "${packages[@]}"
  prefix=$(node -p "require(process.argv[1]).clientPrefix" "$scratch/client/out/server/hosted.json")
  [[ $prefix =~ ^/r/[0-9a-f]{24}$ ]] || fail "Bad client fingerprint."
  rm -rf -- "$scratch/client" "$scratch/previous"
  cdn_command preflight
}
publish_cdn() {
  [ "$PUBLIC" = 1 ] || return 0
  printf '%s\n' "$commit" > "$WORK/cdn-pending"
  if [ ! -s "$work/cdn" ] || ! grep -Fxq "$commit $prefix" "$work/cdn" || ! cdn_command verify; then
    cdn_command publish
    cdn_command verify
  fi
  printf '%s %s\n' "$commit" "$prefix" > "$work/cdn"
  printf '%s %s\n' "$commit" "$prev" > "$scratch/live"
  mv "$scratch/live" "$WORK/cdn-live"
  rm -f "$WORK/cdn-pending"
}

case $step in
check)
  # Code from outside contributors never runs here: the commit must already be on main in our own repository.
  need REPO
  [ "$(git remote get-url origin)" = "$REPO" ] || fail "This checkout's origin is not our repository. Nothing was run."
  # The old registration predates the rename. Always verify its commit against the current repository.
  if [ "$REPO" = git@github.com:Aglit-AI/aglit-demo.git ]; then REPO=git@github.com:Aglit-AI/world.git; fi
  git fetch --quiet --no-tags "$REPO" refs/heads/main
  git merge-base --is-ancestor "$commit" FETCH_HEAD || fail "$short is not on main in our repository. Nothing was run."
  mkdir -p "$work"
  rm -f "$work/check" "$work/package" "$work/candidate"
  baseline=
  if [ -s "$WORK/cdn-live" ]; then
    read -r baseline _ < "$WORK/cdn-live"
    [[ $baseline =~ ^[0-9a-f]{40}$ ]] || fail "Invalid live release receipt."
    if git merge-base --is-ancestor "$baseline" FETCH_HEAD 2>/dev/null; then
      git merge-base --is-ancestor "$baseline" "$commit" || fail "This run predates the live game."
    fi
  elif [ -n "$HEALTH" ]; then
    observed=$(host_cmd "$HEALTH" | node -e 'console.log(JSON.parse(require("node:fs").readFileSync(0,"utf8")).version)')
    [[ $observed =~ ^[0-9a-f]{12}$ ]] || fail "Unknown game version."
    baseline=$(git rev-parse --verify "$observed^{commit}")
  fi
  printf '%s\n' "$baseline" > "$work/baseline"
  extract_source
  cd "$scratch/src/packages/web"
  echo "Checking $short"
  (cd "$scratch/src" && git -C "$root" ls-tree -r --full-tree --name-only "$commit" | grep -E '\.m?js$' | xargs -P 1 -n 1 node --check)   # node checks one file per call
  for v in validate validate-systems validate-hunt; do
    node "tools/$v.mjs" > "$work/$v.log" 2>&1 || { tail -n 40 "$work/$v.log"; fail "tools/$v.mjs failed."; }
    echo "  ok    tools/$v.mjs"
  done
  if [ -f tools/check/modules.mjs ]; then
    node tools/check/modules.mjs "$scratch/src/packages/web" > "$work/modules.log" 2>&1 || { tail -n 20 "$work/modules.log"; fail "The files of $short do not fit together."; }
    echo "  ok    tools/check/modules.mjs"
  fi
  # playing together, built from the same files: each check starts its own server on its own port
  for c in ../server/check.mjs ../server/worldcheck.mjs ../server/huntcheck.mjs ../server/buildcheck.mjs ../server/authcheck.mjs; do
    [ -f "$c" ] || continue
    log="$work/$(basename "$c" .mjs).log"
    if [ -n "$check_port" ]; then check_port=$((check_port + 1)); fi
    node "$c" "$check_port" > "$log" 2>&1 || { grep -E 'FAIL' "$log" | head -n 20; tail -n 5 "$log"; fail "$c failed."; }
    echo "  ok    $c ($(grep -c '  ok ' "$log") checks)"
  done
  echo "$commit checked $(date -u +%FT%TZ)" > "$work/check"
  echo "Checked $short." ;;

package)
  need ORIGIN
  receipt check
  rm -f "$work/package" "$work/candidate"
  extract_source
  frames=(); for f in $FRAMES; do frames+=(--frame "$f"); done
  public=(); [ "$PUBLIC" = 1 ] && public=(--public)
  # sign-in only when the settings name the login service; without it players play without an account
  login=(); [ -n "$LOGIN" ] && login=(--login "$LOGIN")
  if [ -n "$LOGIN" ]; then echo "With sign-in."; else echo "Without sign-in: LOGIN is not set."; fi
  # a Production package: sign-in is not previewed, the gateway reports each player's address, one version id
  WORLD_SHIP_CLONE=1 node "$scratch/src/packages/web/tools/pack-release.mjs" "$scratch/out" --from "$scratch/src/packages/web" --origin "$ORIGIN" ${frames[@]+"${frames[@]}"} --forwarded --environment production ${public[@]+"${public[@]}"} ${login[@]+"${login[@]}"} --version "$version"
  rm -rf -- "$scratch/src/packages/web/assets"
  if grep -rlE "child_process|worker_threads|node:vm|node:cluster|[^.a-zA-Z]eval\(|new Function" "$scratch/out/server"; then fail "These packed server files could start code. Not packaged."; fi
  node "$root/tools/ship/smoke.mjs" "$scratch/out" "$SMOKE_PORT"
  if [ "$PUBLIC" = 1 ]; then
    WORLD_SHIP_SCRATCH_LINKS=1 node "$scratch/src/packages/web/tools/pack-cdn.mjs" "$scratch/cdn" "$scratch/out"
  fi
  rm -rf -- "$scratch/cdn"
  if [ "$HOST" = local ] && [ "$(uname -s)" = Darwin ] && [ -d /Library/Aglitica/production/releases/current/assets ]; then
    node "$root/tools/ship/release-storage.mjs" share "$commit" "$scratch/out" /Library/Aglitica/production/releases/current
  fi
  if [ "$HOST" = local ] && [ "$(uname -s)" = Darwin ]; then
    sum=$(package_digest "$commit" "$scratch/out")
    sum="tree-$sum"
    if [ -e "$work/out" ]; then mv "$work/out" "$scratch/prior"; fi
    mv "$scratch/out" "$work/out"
  else
    ( cd "$scratch" && COPYFILE_DISABLE=1 tar -czf package.tar out )
    mv "$scratch/package.tar" "$work/package.tar"
    sum=$(shasum -a 256 "$work/package.tar" | cut -d' ' -f1)
  fi
  echo "$commit $version $sum" > "$work/package"
  echo "Packaged $version ($sum)." ;;

candidate)
  receipt package
  rm -f "$work/candidate"
  read -r _ _ sum < "$work/package"
  remote_dir
  [[ $REMOTE_NODE =~ ^[A-Za-z0-9._/-]+$ ]] || fail "REMOTE_NODE must be a plain path."
  ssh_ "mkdir -p '$far' && rm -rf '$far/out'"
  if [[ $sum = tree-* ]]; then
    unpack_checked "$commit" "$far"
    "$REMOTE_NODE" "$root/tools/ship/smoke.mjs" "$far/out" "$REMOTE_SMOKE_PORT"
  else
    [ "$(shasum -a 256 "$work/package.tar" | cut -d' ' -f1)" = "$sum" ] || fail "The package changed after it was checked."
    copy_ "$work/package.tar" "$root/tools/ship/smoke.mjs"
    ssh_ "cd '$far' && echo '$sum  package.tar' | shasum -a 256 -c - >/dev/null && tar -xf package.tar && '$REMOTE_NODE' smoke.mjs out $REMOTE_SMOKE_PORT"
    if [ "$HOST" = local ] && [ "$(uname -s)" = Darwin ] && [ -d /Library/Aglitica/production/releases/current/assets ]; then
      node "$root/tools/ship/release-storage.mjs" share "$commit" "$far/out" /Library/Aglitica/production/releases/current
    fi
  fi
  if [ -n "$PREPARE" ]; then
    out=$(host_cmd "$PREPARE" 2>&1) || { echo "$out"; fail "The Production computer did not take $version as its candidate."; }
    echo "$out"; grep -q "$version" <<< "$out" || fail "The candidate the Production computer made is not $version."
    echo "$commit $version prepared $(date -u +%FT%TZ)" > "$work/candidate"
    echo "$version is the private candidate. Players still get the version before."
  else
    echo "$commit $version rehearsed $(date -u +%FT%TZ)" > "$work/candidate"
    echo "$version played well on the Production computer. PREPARE is not set, so it is not installed (a rehearsal)."
  fi
  # keep only the newest packages there
  ssh_ "cd '$INCOMING' && ls -1t | grep -E '^[0-9a-f]{40}\$' | tail -n +$((KEEP + 1)) | while read -r d; do rm -rf \"./\$d\"; done" ;;

public)
  need REPO PREPARE BACKUP ACTIVATE ROLLBACK HEALTH
  receipt check
  receipt package
  receipt candidate
  grep -q ' prepared ' "$work/candidate" || fail "$version was only rehearsed; make it a real candidate first."
  remote_dir
  require_expected_game
  prepare_cdn
  if healthy 2>/dev/null; then
    publish_cdn
    echo "$commit $version already-live $(date -u +%FT%TZ)" > "$work/public"
    echo "$version is already healthy. No second switch."
    exit 0
  fi
  # Re-select this package even when another run prepared a candidate in the meantime.
  out=$(host_cmd "$PREPARE" 2>&1) || fail "Could not prepare $version again. Players are unchanged."
  grep -Fq "$version" <<< "$out" || fail "The candidate is not $version. Players are unchanged."
  require_idle_game
  echo "Backing up saves"
  nonce=$(node -e 'console.log(require("node:crypto").randomUUID())')
  proof=$(host_cmd "$BACKUP") || fail "The save backup failed. Players are unchanged."
  [[ $proof =~ ^world-backup[[:space:]]$version[[:space:]]$nonce[[:space:]][0-9a-f]{64}$ ]] ||
    fail "No verified save backup for $version. Players are unchanged."
  printf '%s\n' "$proof" > "$work/backup"
  require_expected_game
  require_idle_game
  echo "Switching players to $version"
  if host_cmd "$ACTIVATE" && healthy; then
    # A CDN outage leaves the healthy server and previous edge release intact.
    # Retry Public for this commit without restarting the game a second time.
    publish_cdn
    echo "$commit $version public $(date -u +%FT%TZ)" > "$work/public"
    echo "Players now get $version."
  else
    echo "$version is not healthy. Going back."
    host_cmd "$ROLLBACK" || true
    healthy || true
    fail "Not switched: players have the version before."
  fi ;;

rollback)
  need ROLLBACK
  if [ "$PUBLIC" = 1 ] && { [ -s "$WORK/cdn-live" ] || [ -s "$WORK/cdn-pending" ]; }; then
    live= commit=
    if [ -s "$WORK/cdn-live" ]; then read -r live commit < "$WORK/cdn-live"; fi
    if [ -s "$WORK/cdn-pending" ]; then
      read -r pending < "$WORK/cdn-pending"
      if [ "$pending" != "$live" ]; then commit=$live; live=$pending; fi
    fi
    [[ $commit =~ ^[0-9a-f]{40}$ ]] || fail "First CDN release. Restore the previous Worker version with the approved rollback."
    version=${commit:0:12}; work="$WORK/$commit"
    remote_dir
    prepare_cdn
    if ! healthy; then
      ( version=${live:0:12}; healthy ) || fail "Check the current game version before rollback."
      ssh_ "$ROLLBACK"
    fi
    healthy || fail "Game rollback did not reach the previous release."
    publish_cdn
  else
    ssh_ "$ROLLBACK"
  fi
  ssh_ "$HEALTH" ;;

status)
  ssh_ "$HEALTH" ;;
esac
