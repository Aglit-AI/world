#!/bin/bash
# Keeps the live Dev server running on this computer: tools/dev-server.mjs, with the settings in .aglit/dev.env (not in Git):
#   DEV_ORIGIN=https://<this computer>:8448   DEV_FRAMES="https://console.example"   DEV_PORT=8794   DEV_DATA=<folder for journeys>
# Node's permission model holds the server to reading this project and writing its own data folder; it cannot start programs or threads.
set -u
cd "$(dirname "$0")/.." && ROOT=$(pwd -P) && . ../../.aglit/dev.env || exit 1
mkdir -p "$DEV_DATA" && chmod 700 "$DEV_DATA" && DATA=$(cd "$DEV_DATA" && pwd -P) || exit 1
FRAMES=(); for f in ${DEV_FRAMES:-}; do FRAMES+=(--frame "$f"); done
NET=(); node --help | grep -q -- --allow-net && NET=(--allow-net)      # newer Node versions also ask for the network
while :; do
  env -i PATH="$PATH" node --permission "${NET[@]}" --allow-fs-read="$ROOT" --allow-fs-read="$ROOT/../server" --allow-fs-read="$ROOT/../../package.json" --allow-fs-read="$DATA" --allow-fs-write="$DATA" \
    "$ROOT/tools/dev-server.mjs" --origin "$DEV_ORIGIN" --port "${DEV_PORT:-8794}" --data "$DATA" "${FRAMES[@]}"
  sleep 3
done
