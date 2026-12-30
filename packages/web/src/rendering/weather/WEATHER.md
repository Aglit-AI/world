# Living weather and seasons

`src/rendering/weather/` makes the sky change by itself, the same for everyone.

## How it works

- `forecast.js` is pure (no three.js, no DOM), so the server can import it too.
  `weatherAt(biome, day, hours)` turns the shared game clock into the weather for
  that region. Same clock in, same weather out, on every computer: no messages needed.
  - The day is cut into 4-hour slots. Each slot draws from the region's odds in
    `BIOMES` (data.js), nudged by a slow wet front that rolls over the whole world
    and by the season. A slot often keeps the weather of the one before, so rain
    lasts a while instead of flickering.
  - Seasons last 6 game days: Bloomtide, Highsun, Emberfall, Frostwane. They change
    how wet and stormy it is, how many petals drift and how low the snow comes.
  - `snowlineAt(day, hours)` gives the height above which rain falls as snow. It
    drops a little at night.
- `index.js` runs each frame (`G.sys.weather.update`):
  - Sets `G.env.weather` from the forecast, unless something else owns the weather
    right now (the shared server, a hunt, or the creator's mood tools). It sees
    that from `G.env.weatherT` and steps aside.
  - Puddles with rain rings form on flat open ground near the hero while things are
    wet, and dry up afterwards.
  - Petals drift on clear days in the meadows; warm golden motes hang in the air on
    clear evenings and mornings.
  - Writes `G.env.wx` = `{ rain, snow, golden, petals, puddles, snowline, intensity,
    next, blend, front, season, leading }` for other systems to read.

## How the sky follows (`src/rendering/daylight/`)

- `clock.js`: a day lasts 40 real minutes; dawn and evening linger, the night takes about nine. The server uses the same table.
- `blend.js`: between two weathers clouds gather, then wind and light change, then the first drops fall; the rain ends before the
  clouds part. `G.env.weather` (the name, for rules) changes with the first drops.
- `index.js`: mixes the regions by distance and writes `G.env.mix`, amounts from 0 to 1 (`cloud, rain, storm, snow, ash, mist`),
  `wind` and more. Anything seen or heard should follow `mix`, never the name. When the clock jumps, the light glides there.
- `shadows.js`: still scenery is kept, figures are drawn into the shadow map in every picture. `feet.js`: round shade under figures.
- Check: `node src/rendering/daylight/check.mjs`. Pictures and brightness series: `src/rendering/daylight/tools/shots.js`.

## For other teams

- Events: `env:weather {weather, prev}` when it changes, `weather:season {season, name}`
  when the season turns, and the existing `env:lightning {x, z}` from world.js.
- `G.sys.weather.now()` returns `G.env.wx`.
- `G.sys.weather.forecast(biome, hoursAhead)` tells what is coming.
- `G.sys.weather.elementMul(el)`: rain weakens ember and strengthens volt and tide;
  snow strengthens rime. Multiply element damage by it.

## Cost

Puddles are one instanced mesh (at most 120, rebuilt only when the hero crosses
a 5 m cell). Drift is one 260-point cloud around the camera. Both hide indoors
and when not needed.
