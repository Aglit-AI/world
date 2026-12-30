# Map guides

Add one UTF-8 file per city in this folder, named <GeoNames city ID>.<local language code>.txt. Match the city in src/musicCities.js. Use one line per area, no header or embedded pipes.

    city|area|local name|English description|local language description|source URL

Use * for the city row. See 5391959.es.txt. Keep facts short and include a source. Leave unavailable translations empty or use =. The interface uses the translation when its language matches, then falls back to English. Local names remain searchable.

Run `node tools/atlas-index.mjs` at the project root and include the generated city JSON and src/worlds/earth/districts/atlasNames.js with the data. Text files are authoring inputs only. The map loads a maximum 30 KiB names module on open. Keep future overflow in regional files fetched on demand. Only the selected city loads its JSON, with one successful city retained in memory. This joins names from the music district files (GeoNames, CC BY 4.0, see ../music/districts/README.md) and guide rows, omitting coordinates and prose. Run `node tools/atlas-check.mjs` and check the changed destination in the map. Verify the city and area with the search provider. A suggestion alone never authorizes a landing.
