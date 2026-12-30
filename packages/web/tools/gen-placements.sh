#!/bin/sh
# Regenerates landmark placements: empty placements -> build data.js -> snap wishes on terrain -> rebuild.
cd "$(dirname "$0")/.." || exit 1
cat > tools/parts/e_places.js <<'EOP'

export const WAYPOINTS = [];
export const SHRINES = [];
export const CAMPS = [];
export const CHESTS = [];
export const SHARDS = [];
export const QUEST_OBJECTS = [];
export const STRUCTURES = [];
EOP
sh tools/build-data.sh >/dev/null || exit 1
node tools/gen-placements.mjs > tools/parts/e_places.tmp || exit 1
mv tools/parts/e_places.tmp tools/parts/e_places.js
sh tools/build-data.sh
