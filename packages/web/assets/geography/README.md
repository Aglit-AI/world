# Popular geography

The three layers inside each pack remain separate. The first two are adapted vector databases under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Data licenses do not apply to the game code.

* Streets and surface features from [OpenFreeMap](https://openfreemap.org/) 20261227_080001_pt, © [OpenMapTiles](https://openmaptiles.org/), © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Retains layers consumed by World.
* Building footprints from [Overture Maps Foundation](https://docs.overturemaps.org/attribution/) 2026-12-16.0. Retains building geometry, stable identifiers, source labels and rendering fields.
* Elevation from [Mapzen Terrarium](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Tiles contain numeric ground heights. No aerial photography is included.

## Updating

Use the World project's registered arrival coordinates. The input and scratch directory belong outside public assets. With Node 22.18+ and Python 3.12 with pmtiles, requests, Pillow and mapbox-vector-tile installed, run from the repository root.

```sh
mkdir -p tools/_geography
node tools/districts.mjs epicenters > tools/_geography/arrivals.json
python3 tools/popular-geography.py tools/_geography/arrivals.json tools/_geography/cache
```

The inventory is deduplicated by zoom-14 arrival tile. The importer skips indexed cells, then local files, before requesting individual ranges from the published archives or a missing elevation tile. Keep the cache between interrupted runs. A place on a tile edge can still need a neighboring tile. A new provider snapshot or format needs a reviewed migration and separate scratch namespace.

## Reading a pack

In src/worlds/earth/districts/popularGeographyIndex.js, cells[x + 16384 * y] gives the pack number, starting byte offset and three consecutive byte lengths. Files are named by SHA-256 in assets/geography. The first two entries are gzip-compressed Mapbox vector tiles. An empty layer means no features were returned for that cell. The third entry is a 256 by 256 Terrarium PNG. Terrain credits follow.

* ArcticDEM terrain data DEM(s) were created from DigitalGlobe, Inc., imagery and
  funded under National Science Foundation awards 1043681, 1559691, and 1542736;
* Australia terrain data © Commonwealth of Australia (Geoscience Australia) 2017;
* Austria terrain data © offene Daten Österreichs – Digitales Geländemodell (DGM)
  Österreich;
* Canada terrain data contains information licensed under the Open Government
  Licence – Canada;
* Europe terrain data produced using Copernicus data and information funded by the
  European Union - EU-DEM layers;
* Global ETOPO1 terrain data U.S. National Oceanic and Atmospheric Administration
* Mexico terrain data source: INEGI, Continental relief, 2016;
* New Zealand terrain data Copyright 2011 Crown copyright (c) Land Information New
  Zealand and the New Zealand Government (All rights reserved);
* Norway terrain data © Kartverket;
* United Kingdom terrain data © Environment Agency copyright and/or database right
  2015. All rights reserved;
* United States 3DEP (formerly NED) and global GMTED2010 and SRTM terrain data
  courtesy of the U.S. Geological Survey.

## Surrounding terrain

Use together with World Popular Geography. All data represents elevation, without imagery. The game applies authored water and grade corrections after decoding. Those corrections remain in the World source code.

In src/worlds/earth/districts/terrainLayers.js each key equals x + 16384 * y at Web Mercator zoom 14. The extra table contains global terrain outside the original arrival cells. The surveys table gives higher priority heights for Japan and the Paris basin. Null marks known absent coverage. A string refers to a complete SHA-256 named .bin file. An array gives pack number, offset, length. Look up the SHA-256 in packs. Offsets and lengths are in bytes.

* Mapzen Terrarium PNG. See World Popular Geography for the underlying elevation credits and https://github.com/tilezen/joerd/blob/master/docs/attribution.md
* 出典：国土地理院「標高タイル」DEM10B https://maps.gsi.go.jp/development/ichiran.html — signed 24-bit centimetres. Treat 0x800000 as missing and use global terrain there.
* © IGN, France, Géoplateforme RGE ALTI, Licence Ouverte 2.0, https://geoservices.ign.fr/rgealti — 130 by 130 little-endian float32 metres, including one sample of padding.

Collected December 2026. Use terrain corrections only with their matching input heights.

The terrain loader uses the 3 by 3 neighborhood of each arrival and additional corrected sites. Run python3 tools/terrain-supplement.py tools/_geography/cache after updating the arrival inventory. The packer splits larger supplements at tile boundaries before publishing.

## Adjacent street tiles and soundings

The streetNeighbors index covers the eight adjacent z14 tiles, excluding tiles already in the arrival index at generation time. Both vector layers have the same source versions, licenses and encoding as their arrival counterparts. Each record gives the pack number, offset and the two gzip lengths. All tiles are identified using x + 16384 * y. Original terrain and hand corrections remain separate.

The depthIndex table holds Mapzen Terrarium at z4 to z9 for registered chart centers and includes the interpolation border around each arrival's z9 dive grid. Keys are z/x/y and records give pack, offset and PNG length. No imagery is included. The renderer may request more tiles after panning or zooming, and additional surveys are optional.

After updating arrivals run the following commands from the checkout with the same scratch directory. Reuse the cache between runs.

    python3 tools/terrain-supplement.py tools/_geography/cache
    python3 tools/popular-depth.py tools/_geography/arrivals.json tools/_geography/cache

The normal client build verifies the packed bytes and splits these layers on tile boundaries. A single large vector tile stays together. The browser loads an index for the nearby region on first use. The depth index loads separately when a player opens the chart or dives.
