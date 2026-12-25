#!/bin/bash
# Credential device only. Accept no code from the game controller. Use
# publish-cdn.mjs and the Worker from the same checked release as Public.
set -euo pipefail
set +x
umask 077
cd "$(dirname "$0")/../.."
host=${1:?controller} work=${2:?release-directory} rev=${3:?revision} step=${4:?preflight-or-publish}
[[ "$host" =~ ^[A-Za-z0-9_.-]+@[A-Za-z0-9.-]+$ && "$host" != -* ]]
[[ "$rev" =~ ^[a-f0-9]{40}$ && "$work" =~ ^/[A-Za-z0-9._/-]+$ && "$work" != *..* && "$work" == */"$rev" ]]
[[ "$step" = preflight || "$step" = publish ]]
remote() { ssh -n -o BatchMode=yes -o StrictHostKeyChecking=yes -o ConnectTimeout=10 "$host" "$1"; }
slot=$(remote "cat '$work/cdn-request'")
[[ "$slot" =~ ^build\.[A-Za-z0-9]{8}$ ]]
root="$work/$slot"
proof=$(remote "cat '$root/request'")
read -r nonce mode sha prefix digest rest <<< "$proof"
[[ "$nonce" =~ ^[0-9a-f-]{36}$ && "$mode" = "$step" && "$sha" = "$rev" && "$prefix" =~ ^/r/[0-9a-f]{24}$ && "$digest" =~ ^[0-9a-f]{64}$ && -z "$rest" ]]
[[ "$proof" = "$nonce $mode $sha $prefix $digest" ]]
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
remote "cat '$root/public.tar'" > "$tmp/public.tar"
[[ "$(shasum -a 256 "$tmp/public.tar" | cut -d' ' -f1)" = "$digest" ]]
mkdir "$tmp/client"
tar -xf "$tmp/public.tar" -C "$tmp/client"
export WORLD_SERVER_VERSION=${rev:0:12}
node "${AGLITICA_CDN_AUTH_HELPER:?managed credential helper}" -- node tools/ship/publish-cdn.mjs "$step" "$tmp/client" "$prefix"
if [ "$step" = publish ]; then
  node tools/ship/publish-cdn.mjs verify "$tmp/client" "$prefix"
fi
remote "grep -Fxq '$proof' '$root/request' && cp '$root/request' '$root/$nonce.ok'"
echo "Confirmed paired CDN $step for $WORLD_SERVER_VERSION."
