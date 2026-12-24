# Berkeley World Builder

Select a surveyed building and a hero, then Play for third-person exploration. Use WASD or arrows, Shift to sprint and Space to jump. Drag to orbit. Build returns to the editor. Change the roof family, tile palette or pitch for one building, or apply that selection across campus. Undo retains 40 edits in memory. The Survey option restores measured roof geometry. Slender towers have a dedicated cap. No game saves, combat or multiplayer are connected.

The viewer fits World kit parts to rectangular wings inferred from each outline. It paints OSM path widths into one shared mask for World’s paving, meadow and grass shaders. Survey canopy peaks seed tree placement.

Beyond the surveyed block the preview streams a moving 3 × 3 window of [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) from AWS. See [attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). This is a local projection for exploring the surrounding area. Distant scale, oceans and polar travel are approximate or unsupported. Only the campus has roads, buildings and detailed vegetation. Missing terrain falls back to extended campus edge heights. Tile requests expose the viewed area to the data host.

With esbuild on PATH, run `python3 tools/berkeley-offline.py Berkeley-Builder.html` from the root to pack the assets for file use. External elevation tiles still need a connection.


Open /src/berkeley/index.html on the local World server. Drag to orbit, use the wheel to zoom, and select Walk for first-person movement with WASD, arrows or the on-screen pad. Anime and LiDAR use the same camera. Golden cycles through dusk, daylight and golden hour. Walk looks for a clear approach to a generated entrance. Reset returns to the tallest structure.

This is a single campus sample, about 850 by 800 metres. No landmark has a handwritten model. The building names are used only in the selector. The measurements are from the [USGS 3DEP public LAZ archive](https://registry.opendata.aws/usgs-lidar/), survey CA_AlamedaCo_3_2021. The fitted ground uses classified ground returns. The roof mesh uses local elevation maxima, median filtering and triangulation inside mapped outlines. On tall narrow structures the point density by height estimates a crown and the summit returns estimate its apex. World’s renderer and village palette light procedural window bays, entrance canopies, timber frames, banners and roof trim. These details and colors are stylistic guesses. Canopy peaks may include other objects. Missing coverage, survey date differences, terrain smoothing and vegetation can distort the roofs and ground level.

## Data and credits

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The campus.json extract and derived model.json database are offered under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The extract uses road and path centerlines, names and building outlines including courtyards. It includes some height tags for comparison. The mesh generator ignores those tags. scan.bin contains sampled USGS point coordinates in decimetres in signed little-endian XYZ triples, east/up/south with origin near 37.87206, -122.257832 at survey elevation 96 m.

## Rebuild

Run from the project root with Python 3, NumPy, SciPy, Shapely 2, laspy, lazrs and curl. Use an empty cache folder outside the checkout. The OSM extract is included so rebuilding the mesh does not require contacting any map editing API.

```
python3 tools/berkeley-lidar.py /tmp/berkeley-cloud
python3 tools/berkeley-mesh.py /tmp/berkeley-cloud/cloud.npy
```

To replace the included OSM data with a newer export of the same area, run `python3 tools/berkeley.py map.json` before rebuilding the mesh. See that script for the bounds. Serve the linked data files alongside the viewer. The browser loads the sampled point cloud only when LiDAR is selected.
