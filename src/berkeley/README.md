# Real World preview

Choose Real World on the game title screen to explore Berkeley with your selected character and pet. Use the regular controls and M to find a place. This preview is single player and does not save campaign progress. Test World opens the original game.

The campus uses surveyed heights and automatically fitted World roofs and facades across about 850 by 800 metres. Nearby streets, building outlines and place names stream from [OpenFreeMap](https://openfreemap.org/) using OpenMapTiles and OpenStreetMap. Coverage and detail vary. Tile requests expose the viewed area to the providers.

Elevation uses a rolling window of [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) from AWS. See [attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Missing heights fall back to the campus edge. Projection scale is local to Berkeley. Long-distance travel, oceans and polar regions are incomplete.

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
