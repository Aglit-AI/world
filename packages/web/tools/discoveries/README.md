# World neighborhood discoveries

Before claiming a site, search by its ID or name. Use the location and local evidence cache if present. Run from `packages/web/` with Node 24 and Python 3.

```sh
node tools/discoveries/routes.mjs --find amazon-spheres
node tools/discoveries/routes.mjs --find "Metcalfe Guest House"
python3 tools/discoveries/neighbors.py --near 47.61613 -122.33951 --radius 120
```

The stop lookup returns the current approach, registry aliases, module hints, its group, all other arrivals within 180 m and matching findings. Distances measure air lines from the arrival. A group is a starting list for fieldwork. Check crossings, barriers, slopes, neighboring streets, duplicate entrances and the existing owner before assigning work. A park, artwork, tower and entrance can all be separate stops on one site. Keep singletons visible. No candidate, topic tag or source pointer constitutes a coverage grade.

## Reuse the record

- [routes.jsonl](routes.jsonl) stores groups of up to five registered approaches. Each row contains pairs of registry ID and rounded metres from the first approach. Sorted seeds take up to four nearest unassigned arrivals within 180 m. Use live lookup to see cross-group neighbors. Never count stops as buildings.
- [modules.jsonl](modules.jsonl) indexes committed JavaScript visit modules under src/worlds/earth/districts/visits. The blob is the Git object ID. Indexed means listed in visitTiles. The refs and uncertainty lists point to one-based comment lines. Topics point to the first matching comment. These are searchable leads only. Check the full module and original source. Name matches do not prove ownership.
- [findings.json](findings.json) is the durable, human-maintained layer. Append an observation per feature and dated source revision. Keep the canonical site or module ID, display name, component, repository path, blob, date, method, source lines, observation and smallest next verification step. Link permitted public references. Keep older observations when recording corrections. If stale, recheck the current file and source before using the observation. Include actual survey units, frame, date and uncertainty where applicable. Distinguish observed features, derived dimensions, inference and outstanding questions. Never transfer a neighbor's measurements or room layout.
- Use the established private site receipt for claims, detailed provenance and permissions, original imagery, draft keys, exact review state, private locations and walkthrough proof. Never commit private receipts, credentials, account data, personal contacts or licensed source dumps. Never infer approval from a source comment. Keep discoveries independent of playable content and follow the district coverage rubric.

## Refresh

```sh
node tools/discoveries/routes.mjs --live
node tools/discoveries/routes.mjs --index
python3 tools/discoveries/neighbors.py --sweep
python3 tools/discoveries/neighbors.py --link
```

Live mode includes pending visits. Index mode reads committed sources, writes only the two generated public catalogs and leaves findings intact. Refresh after landing visit or registry changes. Check the resulting diff before committing.

The two Python passes use the existing local coverage-v1 dataset from tools/building-coverage.mjs, under tools/_local/workspace/generated. No downloads. Sweep produces neighbors-v1.sqlite. Each tile-scoped draft is placed once into a group of up to five within 90 m of the seed, using the mean outer-ring vertex position as in building-sources.mjs. This position need not lie inside the footprint. The spatial index crosses tile edges. Nearby queries retain all matches regardless of group. Use the seed key to look up the original source through tools/building-sources.mjs. Compare the recorded tile SHA-256 with the cache before relying on it. Refresh after tile changes.

Link writes neighbor-anchors-v1.jsonl in the same private directory. Each line contains the live arrival ID and an array of [draft reference, distance in metres, group seed]. Empty arrays indicate missing local matches. A nearby draft is never automatically assigned to a registered building. Check footprints and aliases before claims. Keep OpenFreeMap / OpenMapTiles / © OpenStreetMap contributors attribution and ODbL terms with the draft data. Draft training eligibility remains false. These files stay out of Git and the game bundle.
