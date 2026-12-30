#!/bin/sh
# Concatenates tools/parts/*.js (in name order) into src/worlds/dwamptopia/content/data.js
cd "$(dirname "$0")/.." && cat tools/parts/a_world.js tools/parts/b_heroes.js tools/parts/c_enemies.js tools/parts/d_story.js tools/parts/e_places.js tools/parts/f_tail.js > src/worlds/dwamptopia/content/data.js && node --input-type=module -e "await import('./src/worlds/dwamptopia/content/data.js'); console.log('data.js built')"
