# Earth districts

[real.js](real.js) starts the district runtime. [streets.js](streets.js) loads [visits](visits/) by tile. The height, roof and survey data here serve cities around the world. Berkeley campus features live in [regions/us/berkeley](../regions/us/berkeley/).

## Starting location

Play starts at UC Berkeley with the selected character and companion. A link with `?start=latitude,longitude` opens at those coordinates instead, for example [Strawberry Creek](http://localhost:8799/?start=37.8733284,-122.2614577). The World is a single-player preview. It stores its last game coordinates in this browser per signed-in account, or shared by guests. A previous location away from spawn appears as Last visit in the map.

M opens the map for the current world. To play Dwamptopia, open `/?world=dwamptopia` and use Play.

Press M to see the [OpenStreetMap](https://www.openstreetmap.org/copyright) map and nearby major landmarks. Click a landmark or the map itself, or submit an address to [Photon](https://photon.komoot.io/). Choose the teleport button to confirm. A latitude, longitude pair works without transmitting the search text. Visible map tiles are fetched from OpenStreetMap while the map is open. The public address service is for moderate preview traffic. Coverage depends on mapped data. A qualified street search uses the named town as a search area when available. This includes roads assigned to a neighboring town by the provider. The map keeps the provider’s own label on each pin. Campus viewpoints are searchable offline, but visiting one still requires the map tiles.

Building detail is resolved only when assembling an incoming block. The second open layer can fill missing dimensions and materials if the outlines agree corner by corner. Overlapping outlines alone are insufficient. The 180 m coverage panel shows how many existing buildings gained details and distinguishes recorded roof shapes from inferred ones. Different facade colors, porches, garden shrubs and window spacing without recorded details are artistic estimates. Third-party photorealistic 3D meshes are not part of this pipeline.

The campus uses surveyed heights and automatically fitted World roofs and facades across about 850 by 800 metres. Nearby streets, building outlines and place names stream from [OpenFreeMap](https://openfreemap.org/) using OpenMapTiles and OpenStreetMap. Coverage and detail vary. Tile requests expose the viewed area to the providers.

Elevation uses a rolling window of [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) from AWS. See [attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Missing heights fall back to the campus edge. The projection recenters around distant destinations. Oceans, missing elevation and polar regions have limited coverage.

The clock uses the destination's time zone when available and otherwise estimates the offset from longitude. The server shares hourly [MET Norway forecasts](https://api.met.no/) by in-game destination rounded to 0.01° ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Where available in the US, the browser prefers a recent nearby [NWS](https://www.weather.gov/documentation/services-web-api) observation, then the current hourly forecast. The game maps conditions to its nearest visual effect. Missing or pending forecasts use a dry sky. Dream Land's weather, altitude snow and drifting particles stay in the adventure.

On land the minimap shows air temperature and terrain elevation in metres relative to sea level. Temperature units follow the browser locale’s explicit temperature unit or its [regional weather preference](https://github.com/unicode-org/cldr/blob/main/common/supplemental/units.xml), independent of the destination. A dash indicates missing data. The elevation uses the loaded campus survey or terrain tile, so climbing a tree or flying above the same spot does not raise the ground reading. The ocean and space use their own readouts.

The sky uses UTC, the in-game coordinates, [sidereal time](https://aa.usno.navy.mil/faq/GAST) and low-precision solar and lunar terms from Meeus, *Astronomical Algorithms*. The Moon's illuminated side faces the Sun. Both discs are enlarged for readability. Clouds and visibility are artistic approximations. The lazy-loaded bright-star table contains the 1,263 entries brighter than magnitude 4.8 in the [ESA Hipparcos catalogue, 1997, I/239/hip_main](https://vizier.cfa.harvard.edu/viz-bin/VizieR?-source=I%2F239%2Fhip_main). Columns are J2000 right ascension and declination in degrees, visual magnitude and B−V colour. Catalogue proper motions advance the coordinates from epoch 1991.25 to 2000. This work has made use of the VizieR catalogue access tool, CDS, Strasbourg, France.

Mapped stream distance drives animated currents. Lines and crossings follow the terrain grid. School grounds, sports markings and architecture are inferred from the same parcel data for primary and supplemental buildings. Where available, [USGS imagery](https://www.usgs.gov/programs/national-geospatial-program/national-map) supplies additional evidence of roof colour and greenery. The US reader can use cached map tiles when an imagery export times out.

In The World, holding forward into a tall wall starts a climb. Look for the climbing cue. Map navigation supports drag, wheel, two-finger pinch, coordinate entry and named waypoints.

Nearby characters can quote an introductory sentence from [Wikipedia](https://en.wikipedia.org/) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), linked in dialogue, or mention a species from aggregated [iNaturalist](https://www.inaturalist.org/) research-grade observations within 6 km for the current month across years. Queries use rounded game coordinates. The short ambient bird and insect effects are generated interpretations, not recordings of the named species. Plant and animal models remain stylized.

The separate building editor lives at /src/worlds/earth/districts/index.html. With esbuild on PATH, run `python3 tools/berkeley-offline.py Berkeley-Builder.html` to package the local sample. Streaming requires internet access.

## Map coverage

Append `#dev` to the game URL and open the map with M. Map coverage shows the current 180 m area, renderer counts and short frame samples. Download detail report exports up to 64 local area summaries. Leaving out the fragment disables the panel and its background sampling. Reopen the map after changing the fragment. Normal play still adapts to slow frames.

Map coverage in M compares nearby outlines from [OpenStreetMap](https://www.openstreetmap.org/copyright) and [Overture Maps Foundation](https://docs.overturemaps.org/attribution/) with the current scene within 180 metres. Sources overlap and can share the same underlying data. A high match rate means the available footprints are represented. It cannot establish that the source surveyed every structure or that the facades are accurate. The other rows separate available heights, architecture, roof shapes and material evidence. Map attributes arrive from bounded Overpass requests, with nearby Overture building tiles fetched by byte range where available. A failed request or a missing tag leaves a gap in this evidence.

The generator retains mapped structures down to 1 m². It can keep even smaller supports where multiple posts meet a raised slab. It groups colonnades, steps and roof bands by footprint, height and use. A shared terrain height keeps those parts together. The same geometry supports climbing. Doors, steps, relief, grain and window positions are estimates unless a survey supplies them. Architectural forms follow per-building tags where available, then local context. Coverage differs even within a city.

## Data and credits

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The campus.json extract and derived model.json database are offered under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The extract uses road and path centerlines, names and building outlines including courtyards. It includes some height tags for comparison. The mesh generator ignores those tags. scan.bin contains sampled USGS point coordinates in decimetres in signed little-endian XYZ triples, east/up/south with origin near 37.87206, -122.257832 at survey elevation 96 m.

## Rebuild

Run from the project root with Python 3, NumPy, SciPy, Shapely 2, laspy, lazrs and curl. Use an empty cache folder outside the checkout. The OSM extract is included so rebuilding the mesh does not require contacting any map editing API.

```
python3 tools/berkeley-lidar.py /tmp/berkeley-cloud
python3 tools/berkeley-mesh.py /tmp/berkeley-cloud/cloud.npy
```

To replace the included OSM data with a newer export of the same area, run `python3 tools/berkeley.py map.json` before rebuilding the mesh. See that script for the bounds. Serve the linked data files alongside the viewer. The browser loads the sampled point cloud only when LiDAR is selected.

After importing the map, run `python3 tools/building-context.py map.json src/worlds/earth/districts/campus.json` to enrich the surveyed buildings with OpenStreetMap tags and [Wikidata](https://www.wikidata.org/wiki/Wikidata:Licensing) architectural metadata (CC0). The game fits roof planes to the survey. Elsewhere, streamed outlines and available heights, storeys and materials guide the design. Missing details and window placement are estimates.

In Japan the web viewer rounds simulated coordinates to four decimals for the GSI municipality lookup. It resolves the [MLIT PLATEAU catalog](https://docs.plateauview.mlit.go.jp/quickstart/) for that municipality and requests nearby LOD2 building tiles. The game modifies the data by projecting geometry onto local terrain and generating materials and windows. Matching requires a compatible Draco b3dm tile and a suitable mapped footprint. OpenFreeMap outlines remain available wherever this fails. The viewer count tracks matched buildings in loaded blocks. When a tile contains a compatible embedded façade image, the decoder resizes it and uses the mesh texture coordinates for windows and façade details. Other walls use procedural glazing. The decoder is loaded on demand and the cache is limited to twelve tiles.

Streamed land cover and terrain slope guide the ground palette, grass mask and outcrops. Red stone is a visual estimate from terrain and place names. It is not a geological survey.

The same vegetation kit serves the campus and streamed streets. Instanced foliage switches detail as the camera moves. The nearby place index is rebuilt in memory from the loaded map tiles, with a short cooldown and a longer repeat delay. Walking into a named place uses the game's existing teleport banner.

Walking arrivals reuse the last locality in memory. Outside the campus, when a map search does not already give the city, region and country, the web version sends rounded in-game coordinates to Photon for reverse geocoding. The full game registers tree trunks with its climbing system. The standalone world builder uses a simplified walking controller.
