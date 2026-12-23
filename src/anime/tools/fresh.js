// Reload the page with every module fetched again (the test server may cache). await import('/src/anime/tools/fresh.js?'+Date.now())
const L = 'index.html src/main.js src/world.js src/toon.js src/core.js src/data.js src/player.js src/enemies.js src/quests.js src/combat.js src/ui.js src/fx.js src/input.js src/audio.js src/anime/vrmhero.js src/anime/env/stage.js src/anime/env/kit.js src/anime/env/ground.js src/anime/env/sky.js src/anime/env/flora.js src/anime/env/village.js src/anime/look/cohesion.js src/anime/look/render.js src/anime/look/hooks.js src/anime/look/palette.js src/anime/tools/shots.js assets/anime/world/world.json assets/anime/world/world.bin'.split(' ');
await Promise.all(L.map((f) => fetch('/' + f, { cache: 'reload' }).catch(() => 0)));
location.reload();
