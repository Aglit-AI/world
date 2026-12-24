# Real World preview

Choose Real World on the game title screen to explore Berkeley with your selected character and pet. Use the regular controls and M to find a place. This preview is single player and does not save campaign progress. The last position is stored in this browser per signed-in account, or shared by guest plays. It uses game coordinates only. Return to start resets the destination.

Press M to see the [OpenStreetMap](https://www.openstreetmap.org/copyright) map and nearby major landmarks. Click a landmark or the map itself, or submit an address to [Photon](https://photon.komoot.io/). Choose the teleport button to confirm. A latitude, longitude pair works without transmitting the search text. Visible map tiles are fetched from OpenStreetMap while the map is open. The public address service is for moderate preview traffic. Coverage depends on mapped data. Test World opens the original game.

The campus uses surveyed heights and automatically fitted World roofs and facades across about 850 by 800 metres. Nearby streets, building outlines and place names stream from [OpenFreeMap](https://openfreemap.org/) using OpenMapTiles and OpenStreetMap. Coverage and detail vary. Tile requests expose the viewed area to the providers.

Elevation uses a rolling window of [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) from AWS. See [attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Missing heights fall back to the campus edge. The projection recenters around distant destinations. Oceans, missing elevation and polar regions have limited coverage.

The clock uses the map location's NWS time zone, initially Pacific time. [NWS](https://www.weather.gov/documentation/services-web-api) receives the simulated map coordinates and supplies an hourly forecast at most every 15 minutes while stationary, with retries after failures. Conditions map to the closest existing game effects. Outside coverage or offline, weather falls back to game simulation and the clock estimates the time offset from longitude.

For Real World only, holding forward into a tall wall starts a climb. Look for the climbing cue. Map navigation supports drag, wheel, two-finger pinch, coordinate entry and named waypoints.

Nearby characters can quote an introductory sentence from [Wikipedia](https://en.wikipedia.org/) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), linked in dialogue, or mention a species from aggregated [iNaturalist](https://www.inaturalist.org/) research-grade observations within 6 km for the current month across years. Queries use rounded game coordinates. The short ambient bird and insect effects are generated interpretations, not recordings of the named species. Plant and animal models remain stylized.

The separate building editor lives at /src/berkeley/index.html. With esbuild on PATH, run `python3 tools/berkeley-offline.py Berkeley-Builder.html` to package the local sample. Streaming requires internet access.

## Data and credits

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The campus.json extract and derived model.json database are offered under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The extract uses road and path centerlines, names and building outlines including courtyards. It includes some height tags for comparison. The mesh generator ignores those tags. scan.bin contains sampled USGS point coordinates in decimetres in signed little-endian XYZ triples, east/up/south with origin near 37.87206, -122.257832 at survey elevation 96 m.

## Rebuild

Run from the project root with Python 3, NumPy, SciPy, Shapely 2, laspy, lazrs and curl. Use an empty cache folder outside the checkout. The OSM extract is included so rebuilding the mesh does not require contacting any map editing API.

```
python3 tools/berkeley-lidar.py /tmp/berkeley-cloud
python3 tools/berkeley-mesh.py /tmp/berkeley-cloud/cloud.npy
```

To replace the included OSM data with a newer export of the same area, run `python3 tools/berkeley.py map.json` before rebuilding the mesh. See that script for the bounds. Serve the linked data files alongside the viewer. The browser loads the sampled point cloud only when LiDAR is selected.

After importing the map, run `python3 tools/building-context.py map.json src/berkeley/campus.json` to enrich the surveyed buildings with OpenStreetMap tags and [Wikidata](https://www.wikidata.org/wiki/Wikidata:Licensing) architectural metadata (CC0). The game fits roof planes to the survey. Elsewhere, streamed outlines and available heights, storeys and materials guide the design. Missing details and window placement are estimates.

In Japan the web viewer rounds simulated coordinates to four decimals for the GSI municipality lookup. It resolves the [MLIT PLATEAU catalog](https://docs.plateauview.mlit.go.jp/quickstart/) for that municipality and requests nearby LOD2 building tiles. The game modifies the data by projecting geometry onto local terrain and generating materials and windows. Matching requires a compatible Draco b3dm tile and a suitable mapped footprint. OpenFreeMap outlines remain available wherever this fails. The viewer count tracks matched buildings in loaded blocks. When a tile contains a compatible embedded façade image, the decoder resizes it and uses the mesh texture coordinates for windows and façade details. Other walls use procedural glazing. The decoder is loaded on demand and the cache is limited to twelve tiles.

Streamed land cover and terrain slope guide the ground palette, grass mask and outcrops. Red stone is a visual estimate from terrain and place names. It is not a geological survey.

The same vegetation kit serves the campus and streamed streets. Instanced foliage switches detail as the camera moves. The nearby place index is rebuilt in memory from the loaded map tiles, with a short cooldown and a longer repeat delay. Walking into a named place uses the game's existing teleport banner.

Walking arrivals reuse the last locality in memory. Outside the campus, when a map search does not already give the city, region and country, the web version sends rounded in-game coordinates to Photon for reverse geocoding. The full game registers tree trunks with its climbing system. The standalone world builder uses a simplified walking controller.
