# Living weather and seasons

`src/weather/` makes the sky change by itself, the same for everyone.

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
