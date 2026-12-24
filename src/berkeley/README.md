# Berkeley field lab

Open /src/berkeley/index.html on the local World server. Drag to orbit, use the wheel to zoom, and select Walk for first-person movement with WASD, arrows or the on-screen pad. Model and LiDAR use the same camera. Reset returns to the tallest structure.

This is a single campus sample, about 850 by 800 metres. No landmark has a handwritten model. The building names are used only in the selector. The measurements are from the [USGS 3DEP public LAZ archive](https://registry.opendata.aws/usgs-lidar/), survey CA_AlamedaCo_3_2021. The fitted ground uses classified ground returns. The roof mesh uses local elevation maxima, median filtering and triangulation inside mapped outlines. On tall narrow structures the point density by height estimates a crown and the summit returns estimate its apex. Windows, colors and openings are stylistic guesses. Canopy peaks may include other objects. Missing coverage, survey date differences, terrain smoothing and vegetation can distort the roofs and ground level.

## Data and credits

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The campus.json extract and derived model.json database are offered under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The extract uses road and path centerlines, names and building outlines including courtyards. It includes some height tags for comparison. The mesh generator ignores those tags. scan.bin contains sampled USGS point coordinates in decimetres in signed little-endian XYZ triples, east/up/south with origin near 37.87206, -122.257832 at survey elevation 96 m.

## Rebuild

Run from the project root with Python 3, NumPy, SciPy, Shapely 2, laspy, lazrs and curl. Use an empty cache folder outside the checkout. The OSM extract is included so rebuilding the mesh does not require contacting any map editing API.

```
python3 tools/berkeley-lidar.py /tmp/berkeley-cloud
python3 tools/berkeley-mesh.py /tmp/berkeley-cloud/cloud.npy
```

To replace the included OSM data with a newer export of the same area, run `python3 tools/berkeley.py map.json` before rebuilding the mesh. See that script for the bounds. Serve the linked data files alongside the viewer. The browser loads the sampled point cloud only when LiDAR is selected.
