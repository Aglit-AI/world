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
# Optionally reuse a verified preflight stream on the credential device.
# The request digest covers every byte, including names and metadata.
archive="$tmp/public.tar"
if [ -n "${WORLD_CDN_CACHE:-}" ]; then
  [[ "$WORLD_CDN_CACHE" = /* && -d "$WORLD_CDN_CACHE" && -O "$WORLD_CDN_CACHE" && ! -L "$WORLD_CDN_CACHE" ]]
  archive="$WORLD_CDN_CACHE/$digest.tar"
fi
if [ ! -e "$archive" ]; then
  remote "cd '$root/cdn' && COPYFILE_DISABLE=1 tar -cf - index.html _headers offline.js src r .well-known/apple-app-site-association .well-known/assetlinks.json" > "$tmp/stream"
  [[ "$(shasum -a 256 "$tmp/stream" | cut -d' ' -f1)" = "$digest" ]]
  mv "$tmp/stream" "$archive"
fi
[[ -f "$archive" && ! -L "$archive" ]]
[[ "$(shasum -a 256 "$archive" | cut -d' ' -f1)" = "$digest" ]]
mkdir "$tmp/client"
tar -xf "$archive" -C "$tmp/client"
export WORLD_SERVER_VERSION=${rev:0:12}
node "${AGLITICA_CDN_AUTH_HELPER:?managed credential helper}" -- node tools/ship/publish-cdn.mjs "$step" "$tmp/client" "$prefix"
if [ "$step" = publish ]; then
  node tools/ship/publish-cdn.mjs verify "$tmp/client" "$prefix"
fi
remote "grep -Fxq '$proof' '$root/request' && cp '$root/request' '$root/$nonce.ok'"
echo "Confirmed paired CDN $step for $WORLD_SERVER_VERSION."
