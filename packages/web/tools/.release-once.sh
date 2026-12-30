#!/bin/bash
# World: one command from a finished commit to the team's test address.
#   bash tools/release.sh COMMIT     release that reviewed commit (its id, never a branch name)
#   bash tools/release.sh rollback   go back to the version before
# Works only from committed files, checks them, starts the package once here, then hands it to the host, which restores the old
# version by itself when the new one is not healthy. Where it goes is kept out of Git, in .aglit/release.env:
#   HOST=user@computer   RUNTIME=folder on the host   ORIGIN=https://address:port   FRAMES="https://a https://b"
#   HOSTING=repository on this computer that holds scripts/world-staging   HOSTING_REF=the reviewed commit id to use from it
set -euo pipefail
cd "$(dirname "$0")/.."; root=$PWD
. ../../.aglit/release.env
work=$(cd "$(mktemp -d)" && pwd -P); far=
trap 'rm -rf "$work"' EXIT
ssh_() { ssh -o BatchMode=yes -o ConnectTimeout=20 "$HOST" "$@"; }
exact() { [[ $1 =~ ^[0-9a-f]{7,40}$ ]] || { echo "Give the reviewed commit id, not a branch: ${1:-nothing}"; exit 1; }; }
exact "$HOSTING_REF"
mkdir "$work/hosting"; git -C "$HOSTING" archive "$HOSTING_REF" scripts/world-staging | tar -x -C "$work/hosting"
arg=
if [ "${1:-}" != rollback ]; then
  exact "${1:-}"; commit=$(git rev-parse --verify "$1^{commit}"); short=$(git rev-parse --short=7 "$commit")
  mkdir "$work/src"; git -C "$root/../.." archive "$commit" | tar -x -C "$work/src"; cd "$work/src"
  echo "Checking $short"
  git -C "$root" ls-tree -r --full-tree --name-only "$commit" | grep -E '\.m?js$' | xargs -P 4 -n 1 node --check
  cd "$work/src/packages/web"
  for v in validate validate-systems validate-hunt; do node "tools/$v.mjs" > "$work/$v.log" 2>&1 || { cat "$work/$v.log"; exit 1; }; done
  node "$root/tools/check/modules.mjs" "$work/src/packages/web" || { echo "The files of this commit do not fit together. Not released."; exit 1; }
  frames=(); for f in $FRAMES; do frames+=(--frame "$f"); done
  node tools/pack-release.mjs "$work/out" --origin "$ORIGIN" "${frames[@]}" --preview --forwarded --version "$short"
  if grep -rlE "child_process|worker_threads|node:vm|node:cluster|[^.a-zA-Z]eval\(|new Function" "$work/out/server"; then echo "These packed server files could start code. Not released."; exit 1; fi
  port=$(node -e "const s=require('net').createServer().listen(0,'127.0.0.1',()=>{console.log(s.address().port);s.close()})")   # any free port
  PORT=$port node "$work/out/server/index.mjs" > "$work/try.log" 2>&1 & try=$!
  ok=; for _ in $(seq 20); do sleep 0.5; curl -fsS --max-time 2 http://127.0.0.1:$port/health 2>/dev/null | grep -q "\"version\":\"$short\"" && { ok=1; break; }; done
  kill "$try" 2>/dev/null || true
  [ -n "$ok" ] || { echo "The package does not start:"; cat "$work/try.log"; exit 1; }
  arg=out
fi
far=$(ssh_ "mktemp -d '$RUNTIME/incoming.XXXXXX'")
COPYFILE_DISABLE=1 tar -C "$work" -cf - hosting ${arg:+out} | ssh_ "tar -xf - -C '$far'"
if [ -n "$arg" ]; then target="'$far/out'"; else target=rollback; fi
ssh_ "cd '$RUNTIME' && export PATH=\$HOME/.local/bin:/opt/homebrew/bin:\$PATH && bash '$far/hosting/scripts/world-staging/deploy.sh' $target; code=\$?; rm -rf '$far'; exit \$code"
echo; echo "Live at $ORIGIN"; curl -fsS --max-time 20 "$ORIGIN/health"; echo
