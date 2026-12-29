# Ski area data

Map data (c) OpenStreetMap contributors, via OpenSkiMap. The database in this directory is available under ODbL 1.0.
https://www.openstreetmap.org/copyright
https://opendatacommons.org/licenses/odbl/1-0/
https://openskimap.org/

Adapted from https://tiles.openskimap.org/geojson/lifts.geojson and runs.geojson on 2026-12-29. Operating chairlifts and downhill lines with usable elevations only. Coordinates are simplified to about 4 metres, rounded to 1/100000 degree and oriented in the direction of travel. Each degree cell (360 times floor latitude plus floor longitude) indexes a gzip JSON page. Cell arrays contain chairlifts [name, resort, seats, duration in seconds, path] and downhill paths. Points are [longitude, latitude]. Status is a map attribute and does not indicate daily opening or snow conditions.
