#!/bin/bash
# Aglitica: the steps of the release pipeline (.aglit/pipelines.yaml). Each can also be run by hand:
#   bash tools/ship/ship.sh check     [COMMIT]   the commit is on main in our own repository; check its files and play it
#   bash tools/ship/ship.sh package   [COMMIT]   pack it for Production once and play the package
#   bash tools/ship/ship.sh candidate [COMMIT]   copy the package to the Production computer, play it there, make it the private candidate
#   bash tools/ship/ship.sh public    [COMMIT]   (waits for the owner's approval) back up saves, switch players over, go back if unhealthy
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
host_cmd() { local c=$1; c=${c//\{dir\}/$far/out}; c=${c//\{version\}/$version}; ssh_ "$c"; }
healthy() { local out; out=$(host_cmd "$HEALTH" 2>&1) || return 1; echo "$out"; grep -q "\"version\" *: *\"$version\"" <<< "$out" && grep -q '"ok" *: *true' <<< "$out"; }

case $step in
  check|package|candidate|public)
    commit=$(commit_of "${1:-}"); short=${commit:0:12}; version=$short; work="$WORK/$commit"
    mkdir -p "$WORK" ;;
  rollback|status) need HOST HEALTH ;;
  *) sed -n '2,9p' "$0"; exit 1 ;;
esac

case $step in
check)
  # Code from outside contributors never runs here: the commit must already be on main in our own repository.
  need REPO
  [ "$(git remote get-url origin)" = "$REPO" ] || fail "This checkout's origin is not our repository. Nothing was run."
  # The old registration predates the rename. Always verify its commit against the current repository.
  if [ "$REPO" = git@github.com:Aglit-AI/aglit-demo.git ]; then REPO=git@github.com:Aglit-AI/world.git; fi
  git fetch --quiet --no-tags "$REPO" refs/heads/main
  git merge-base --is-ancestor "$commit" FETCH_HEAD || fail "$short is not on main in our repository. Nothing was run."
  rm -rf "$work"; mkdir -p "$work/src"
  git archive "$commit" | tar -x -C "$work/src"
  cd "$work/src"
  echo "Checking $short"
  git -C "$root" ls-tree -r --name-only "$commit" | grep -E '\.m?js$' | xargs -P 4 -n 1 node --check   # node checks one file per call
  for v in validate validate-systems validate-hunt; do
    node "tools/$v.mjs" > "$work/$v.log" 2>&1 || { tail -n 40 "$work/$v.log"; fail "tools/$v.mjs failed."; }
    echo "  ok    tools/$v.mjs"
  done
  if [ -f tools/check/modules.mjs ]; then
    node tools/check/modules.mjs "$work/src" > "$work/modules.log" 2>&1 || { tail -n 20 "$work/modules.log"; fail "The files of $short do not fit together."; }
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
  rm -rf "$work/out" "$work/package.tar"
  frames=(); for f in $FRAMES; do frames+=(--frame "$f"); done
  public=(); [ "$PUBLIC" = 1 ] && public=(--public)
  # sign-in only when the settings name the login service; without it players play without an account
  login=(); [ -n "$LOGIN" ] && login=(--login "$LOGIN")
  if [ -n "$LOGIN" ]; then echo "With sign-in."; else echo "Without sign-in: LOGIN is not set."; fi
  # a Production package: sign-in is not previewed, the gateway reports each player's address, one version id
  node "$root/tools/pack-release.mjs" "$work/out" --from "$work/src" --origin "$ORIGIN" ${frames[@]+"${frames[@]}"} --forwarded --environment production ${public[@]+"${public[@]}"} ${login[@]+"${login[@]}"} --version "$version"
  if grep -rlE "child_process|worker_threads|node:vm|node:cluster|[^.a-zA-Z]eval\(|new Function" "$work/out/server"; then fail "These packed server files could start code. Not packaged."; fi
  node "$root/tools/ship/smoke.mjs" "$work/out" "$SMOKE_PORT"
  ( cd "$work" && COPYFILE_DISABLE=1 tar -cf package.tar out )
  sum=$(shasum -a 256 "$work/package.tar" | cut -d' ' -f1)
  echo "$commit $version $sum" > "$work/package"
  echo "Packaged $version ($sum)." ;;

candidate)
  receipt package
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
  # Runs only after the owner approves this commit for the public stage.
  need PREPARE BACKUP ACTIVATE ROLLBACK HEALTH
  receipt candidate
  grep -q ' prepared ' "$work/candidate" || fail "$version was only rehearsed; make it a real candidate first."
  remote_dir
  # prepare again from this commit's own package, so approving an older commit never switches to a newer candidate
  out=$(host_cmd "$PREPARE" 2>&1) || { echo "$out"; fail "Could not make $version the candidate again. Players are unchanged."; }
  grep -q "$version" <<< "$out" || fail "The candidate is not $version. Players are unchanged."
  echo "Backing up saves"
  host_cmd "$BACKUP" || fail "The save backup failed. Players are unchanged."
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
