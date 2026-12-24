#!/bin/bash
# Aglitica: the steps of the release pipeline (.aglit/pipelines.yaml). Each can also be run by hand:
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
settings=${AGLITICA_SHIP_ENV:-$root/.aglit/ship.env}
# A clean Check checkout needs only a trusted source. Other steps require the private file.
REPO= HOST= INCOMING= ORIGIN= LOGIN= FRAMES= PUBLIC=1 WORK="$HOME/.aglit-ai/aglitica-ship" SMOKE_PORT=8797 REMOTE_SMOKE_PORT=8798 REMOTE_NODE=node
PREPARE= BACKUP= ACTIVATE= ROLLBACK= HEALTH= KEEP=3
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
  [[ $line =~ ^([A-Z_]+)=(.*)$ ]] || { echo "Not a setting line in $settings: ${line%%=*}"; exit 1; }
  k=${BASH_REMATCH[1]} v=${BASH_REMATCH[2]}
  [[ $v =~ ^\"(.*)\"$ || $v =~ ^\'(.*)\'$ ]] && v=${BASH_REMATCH[1]}
  case $k in
    REPO|HOST|INCOMING|ORIGIN|LOGIN|FRAMES|PUBLIC|WORK|SMOKE_PORT|REMOTE_SMOKE_PORT|REMOTE_NODE|PREPARE|BACKUP|ACTIVATE|ROLLBACK|HEALTH|KEEP) printf -v "$k" '%s' "$v" ;;
    *) echo "Unknown setting $k in $settings"; exit 1 ;;
  esac
done < "$settings"

fail() { echo "$*" >&2; exit 1; }
need() { for k in "$@"; do [ -n "${!k}" ] || fail "Set $k in the private settings first (see SHIP.md)."; done; }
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
copy_() { if [ "$HOST" = local ]; then cp "$@" "$far/"; else scp -q -o BatchMode=yes -o StrictHostKeyChecking=yes "$@" "$HOST:$far/"; fi; }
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
maintenance=0
require_idle_game() {
  local endpoint='http://127[.]0[.]0[.]1:([0-9]{1,5})/health([[:space:]]|$)' port sample
  [[ $HEALTH =~ $endpoint ]] || fail "Cannot identify the game listener from HEALTH. Players are unchanged."
  port=${BASH_REMATCH[1]}
  for sample in 1 2 3 4 5 6; do
    if ! ssh_ "/usr/sbin/netstat -an -p tcp" | awk -v maintenance="$maintenance" -v listener="127.0.0.1.$port" '
      $4 == listener {
        if ($6 == "LISTEN") ready = 1
        else if ($6 != "FIN_WAIT_2" && $6 != "TIME_WAIT" && $6 != "CLOSED") busy = 1
      }
      END {
        if (!ready) print "Game listener unavailable."
        else if (busy && !maintenance) print "Game connections still open. Retry Public when quiet."
        exit (!ready || (busy && !maintenance))
      }'; then
      fail "Could not confirm an idle game. Players are unchanged."
    fi
    if [ "$sample" = 5 ]; then current_main; fi
    if [ "$sample" != 6 ]; then sleep 1; fi
  done
}
# A queued or retried job must never overwrite a newer release.
current_main() {
  local repo="$REPO" tip
  [ "$repo" != git@github.com:Aglit-AI/aglit-demo.git ] || repo=git@github.com:Aglit-AI/world.git
  tip=$(GIT_TERMINAL_PROMPT=0 git ls-remote --exit-code "$repo" refs/heads/main) || fail "Cannot verify World main. Players are unchanged."
  [ "${tip%%[[:space:]]*}" = "$commit" ] || fail "$short was superseded on main. Players are unchanged."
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
  git archive "$commit" | tar -x -C "$scratch/src"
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
  extract_source
  cd "$scratch/src"
  echo "Checking $short"
  git -C "$root" ls-tree -r --name-only "$commit" | grep -E '\.m?js$' | xargs -P 1 -n 1 node --check   # node checks one file per call
  for v in validate validate-systems validate-hunt; do
    node "tools/$v.mjs" > "$work/$v.log" 2>&1 || { tail -n 40 "$work/$v.log"; fail "tools/$v.mjs failed."; }
    echo "  ok    tools/$v.mjs"
  done
  if [ -f tools/check/modules.mjs ]; then
    node tools/check/modules.mjs "$scratch/src" > "$work/modules.log" 2>&1 || { tail -n 20 "$work/modules.log"; fail "The files of $short do not fit together."; }
    echo "  ok    tools/check/modules.mjs"
  fi
  # playing together, built from the same files: each check starts its own server on its own port
  for c in server/check.mjs server/worldcheck.mjs server/huntcheck.mjs server/buildcheck.mjs server/authcheck.mjs; do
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
  node "$root/tools/pack-release.mjs" "$scratch/out" --from "$scratch/src" --origin "$ORIGIN" ${frames[@]+"${frames[@]}"} --forwarded --environment production ${public[@]+"${public[@]}"} ${login[@]+"${login[@]}"} --version "$version"
  if grep -rlE "child_process|worker_threads|node:vm|node:cluster|[^.a-zA-Z]eval\(|new Function" "$scratch/out/server"; then fail "These packed server files could start code. Not packaged."; fi
  node "$root/tools/ship/smoke.mjs" "$scratch/out" "$SMOKE_PORT"
  ( cd "$scratch" && COPYFILE_DISABLE=1 tar -cf package.tar out )
  mv "$scratch/package.tar" "$work/package.tar"
  sum=$(shasum -a 256 "$work/package.tar" | cut -d' ' -f1)
  echo "$commit $version $sum" > "$work/package"
  echo "Packaged $version ($sum)." ;;

candidate)
  receipt package
  rm -f "$work/candidate"
  read -r _ _ sum < "$work/package"
  [ "$(shasum -a 256 "$work/package.tar" | cut -d' ' -f1)" = "$sum" ] || fail "The package changed after it was checked."
  remote_dir
  [[ $REMOTE_NODE =~ ^[A-Za-z0-9._/-]+$ ]] || fail "REMOTE_NODE must be a plain path."
  ssh_ "mkdir -p '$far' && rm -rf '$far/out'"
  copy_ "$work/package.tar" "$root/tools/ship/smoke.mjs"
  ssh_ "cd '$far' && echo '$sum  package.tar' | shasum -a 256 -c - >/dev/null && tar -xf package.tar && '$REMOTE_NODE' smoke.mjs out $REMOTE_SMOKE_PORT"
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
  current_main
  if healthy 2>/dev/null; then
    echo "$commit $version already-live $(date -u +%FT%TZ)" > "$work/public"
    echo "$version is already healthy. No second switch."
    exit 0
  fi
  # Re-select this package even when another run prepared a candidate in the meantime.
  out=$(host_cmd "$PREPARE" 2>&1) || fail "Could not prepare $version again. Players are unchanged."
  grep -Fq "$version" <<< "$out" || fail "The candidate is not $version. Players are unchanged."
  # One approved interruption for the guest-chat rollout only. All later
  # commits retain the idle requirement, even if this release rolls back.
  if [ "$(git rev-parse "$commit^1")" = d534c83d0b3a62f2e83541ac8c4bae5e09d540f3 ] &&
     [ "$(git diff --name-only "$commit^1" "$commit")" = tools/ship/ship.sh ] &&
     [ ! -e "$work/maintenance-used" ] && ( version=da26fede0fb2; healthy ); then
    maintenance=1
    echo "Approved one-time maintenance. Active players may reconnect."
  fi
  require_idle_game
  echo "Backing up saves"
  nonce=$(node -e 'console.log(require("node:crypto").randomUUID())')
  proof=$(host_cmd "$BACKUP") || fail "The save backup failed. Players are unchanged."
  [[ $proof =~ ^world-backup[[:space:]]$version[[:space:]]$nonce[[:space:]][0-9a-f]{64}$ ]] ||
    fail "No verified save backup for $version. Players are unchanged."
  printf '%s\n' "$proof" > "$work/backup"
  require_idle_game
  if [ "$maintenance" = 1 ]; then
    ( version=da26fede0fb2; healthy ) || fail "Live version changed. Stopping maintenance."
    mkdir "$work/maintenance-used" || fail "Maintenance already used."
  fi
  echo "Switching players to $version"
  if host_cmd "$ACTIVATE" && healthy; then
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
  ssh_ "$ROLLBACK"
  ssh_ "$HEALTH" ;;

status)
  ssh_ "$HEALTH" ;;
esac
