# World species catalogue

Opening Nature never grants a discovery. Recording an animal adds one entry per species. The wildlife picker uses the character’s position to select areas. A place on a region checklist is not evidence for a particular sidewalk or garden bed.

## Data boundaries

* The authoring database is SQLite. Foreign keys are required for writers. Taxa are keyed by a source namespace and ID. A scientific name is unique in this edition. Names and notes are keyed by language independently of geography. Match aliases before importing a new taxonomy snapshot. Keep local names out of save IDs.
* The 10,000 nearby entries carry research-grade count aggregates by city and date and a separate native or endemic checklist scope. The additional 90,000 accepted Kew plants have broad botanical ranges only. Each kind has a separate filter in the guide. Range-only rows cannot trigger a local placement.
* A specimen retains its survey source and literal botanical label even for an unmatched cultivar. Integer microdegree coordinates and a coarse cell index support bounded lookups. Compute both cell indices with floor(microdegrees / 1000), including for negative longitudes. Unreviewed and restricted specimens stay private. The compiler never exports this table. An absent uncertainty or date means unknown. Supplemental campus data requires separate reuse review. The authored game scene and individual offsets are maintained independently.
* A pet's breed, coat, illustration height and art key describe an individual. No pet is counted as a native species. Kaya and Milly have separate art at approximately 0.52 m and 0.19 m at the withers.
* A model has an explicit revision, level of detail, method, bounds in metres, face count, digest and compressed geometry. This edition has one illustrative level per species. Distinct vertices do not establish biological accuracy. Estimated heights, proportions and pigments must never be used as measurements. Preserve reviewed handmade models when available.

## Static distribution

For schema version 2, `area_checklist` links a species and its source to an area without adding an observation count. The [Cairo Metro environmental assessment, p. 120](https://www.eib.org/attachments/registers/47052553.pdf#page=130) supplies five such records. Keep reports and checklists separate. When reading older editions, select a specific release for both `chunk` and `detail_page`.

Each `habitat-<area>.json` supplies the candidates for one survey circle. The 64 `animal-<bucket>.json` pages use the numeric species ID modulo 64. They supply the same area links for Possible Locations and the selected animal's traits for illustration. `animal-keys.json` connects authored scientific names to these IDs. The release index, area order and pages belong together.

The offline compiler writes only public area lists, 80-entry detail pages, language-specific field notes, range pages and a small catalogue index. The SQL database and build inputs are private authoring files. Do not place a database in src or assets.

Opening Nature requests the index. The game finds the nearby area locally. It downloads the active area's current-language list and the detail page for the selected row. Missing Spanish names fall back to English, then the scientific name. Growth-form vocabulary loads only when the Spanish guide opens. The optional Spanish and English lists are independent. Search covers scientific name, displayed name, family and order within the selected collection. All surveyed areas searches the nearby inventory. Additional plants are browsed by Kew region. A rare global search can read all list pages for the selected collection. Listing and search never require the other collections or their models.

The reader retains up to eight decoded pages. It cancels stale reads when the player switches areas or closes the book. The guide renders one selected model at a time. The existing offscreen renderer redraws on rotation or resize. It releases the figure and render target on selection changes. Plants and animals have separate lazy modules. The client uses the same deterministic geometry functions as the offline baker and keeps its established hand-authored figures where available.

Use World’s existing versioned CDN release. Relative module and asset URLs inherit its release fingerprint and immutable cache headers. The index and its pages must be published together with the matching JS. Keep the previous release intact for open clients. Never change bytes at an immutable URL. The release manifest in SQLite records the SHA-256 and raw byte count per JSON page. A new catalogue is built in a fresh folder. After review, replace the complete staged species folder as one release. No live SQL calls, client SQLite downloads, new cloud resources or third-party requests are required to browse.

## When wildlife appears

The same survey circle controls eligibility on the map and in the world. Only a character's simulated position selects a circle. Nearby pages carry animal IDs and the weights for that area. Calendar data adds about 17 KB to the uncompressed Berkeley page. The client reuses that page for the picker and the timing hints. No new live service or download of the whole catalog is required.

The picker combines the local position of the sun, current weather, habitat, a seasonal weight and a compressed measure of reporting frequency. For a site with only one eligible species its weight is the product of three values.

- A counted survey uses `log2(reports + 2)`. A checklist without counts contributes 1. Overlapping circles use the strongest supported local weight once.
- Day, twilight and night values blend with solar altitude. Storms reduce flight activity and rain can favor amphibians. These are gameplay choices. Reviews of the [American barn owl](https://www.allaboutbirds.org/guide/barn_owl/overview), [black-crowned night heron](https://www.allaboutbirds.org/guide/Black-crowned_Night-Heron/), [burrowing owl](https://www.allaboutbirds.org/guide/Burrowing_Owl/id), [short-eared owl](https://www.allaboutbirds.org/guide/short-eared_owl/lifehistory) and [mule deer](https://wildlife.ca.gov/Regions/6/Mule-Deer/Natural-History) refine broad activity categories.
- Seasonal weights range from 0.10 to 2.40. The model compares a species’ share of reports in each period with the area's share for all catalog animals, smooths sparse counts toward 1 and interpolates between periods. This helps limit the effect of busy reporting months. It cannot eliminate differences in observer effort, detectability or access.

An eligible site can remain empty. With peak individual weight P and total weight W, the illustrative occupancy probability is `min(0.82, 1 − exp(−0.041 P − 0.052 ln(1 + W)))`. The picker samples eligible species by weight and avoids duplicates. Different cells refresh at staggered half-hour intervals. New models must still fit the terrain and the graphics budget. Trapped contacts and named pets are handled separately. These probabilities are for gameplay. They have no interpretation as field population estimates.

## Data and limits

[EltonTraits](https://esapubs.org/archive/ecol/E095/178/metadata.php) supplies activity categories for birds and mammals. Reptile categories use 159 exact matches to Oskyrko et al., [ReptTraits v4, Active time](https://doi.org/10.6084/m9.figshare.24572683.v4) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Mammal adjustments use aggregate day, twilight and night detections from the [Global Diel Project](https://github.com/diel-project/global-diel-analysis/tree/d255f0ba9ce1ab7267187cd8eb86f91fba373073). The accompanying MIT notice is in tools/activity-MIT.txt. We blend these records conservatively because monitoring effort and the duration of daylight vary between studies. We apply the adjustment to 56 of the 63 matched species, requiring at least 60 detections. Reviewed activity overrides take priority. Across sources, 1,845 of 3,662 species have an evidence-based time profile. Others use broad group behavior where available, or a neutral time weight.

The [iNaturalist API](https://api.inaturalist.org/v2/docs/) supplied 2016–2025 research-grade aggregate species counts in the 60 survey circles. The 8,420,416 summed reports include overlapping searches. Berkeley, Stanford and San Francisco use monthly bins. Elsewhere, the four three-month bins begin in December, March, June and September. A species needs at least 60 reports for monthly weights or 24 for quarterly weights. An area needs at least 8 candidate species, 240 total reports and 15 reports in every bin. The resulting 11,202 area profiles cover 3,371 species across 58 areas. Cairo and Nairobi retain neutral seasonal weights. A zero count never prohibits an encounter on its own.

## Local bird flight and common species

The flight renderer resolves the chosen local bird's catalogue row. It shares one articulated mesh and material across at most four birds, two on compact graphics. Route planning checks at most nine paths per search. The nearby ground population has a separate cap. A late bird tile preserves the current plants. Daylight, twilight and night activity apply to flight, including owls. Strong storms suppress flights.

The December catalogue has 2,569 mapped birds. Flight is enabled for 2,557. The five penguin species, kiwi, ostrich, emu, cassowary, weka, takahē and Tasmanian nativehen keep their nonflying encounters. Short-flight species use longer rests. Anatomy uses original studies and measured wing, tail and bill traits where present. The shared fallback in `src/wildlife/birdTraits.js` uses the median wing chord by family or order, rounded to millimetres from the 1,877 measured birds in this catalogue, or art estimates. [AVONET](https://doi.org/10.6084/m9.figshare.16586228.v7) is credited in the source table. Plumage, open span, speed and wingbeat are artistic approximations.

Build common-bird pages with `python3 tools/build-bird-ranges.py /path/to/a/fresh/cache`. Ship both sets of 32 compressed pages together with [source credits](../assets/species/bird-credits.json). This edition adds 83,239 species and area combinations for 104 widespread species in 7,143 coarse cells. Use the same half-open geohash bins for movement and Possible Locations. Five or more reports from one source are required. Counts inform relative weights only. These observations may reflect established introductions or brief visits. Seasonal weights are neutral for the additional data. Overlapping finer records take precedence and retain their seasonal profiles.

An unidentified daytime flyover may use an otherwise empty flight slot over suitable terrain, rarely at sea. It cannot be recorded, trigger an encounter, or add a species to the map. Blank regions may also have local observations. None of the grids imply occupancy at a particular point or time.

## Updating the authoring data

Schema 3 adds `diel_evidence` and `seasonal_count`, linked to stable taxon, area and source keys. The offline compiler reads `tools/activity.json.gz`. Store the input and its source notices together. Calendar totals never create new survey circles or sightings. Each habitat row adds optional daylight/twilight/night weights and a seasonal array in hundredths. A missing array is neutral. The calendar alone is insufficient to establish distribution.

For larger releases, match regional source IDs to accepted taxa and synonyms with a versioned crosswalk from [Catalogue of Life](https://www.catalogueoflife.org/data/download). Use [GBIF occurrence cubes](https://techdocs.gbif.org/en/data-use/data-cubes) for spatial and temporal summaries and [OBIS](https://manual.obis.org/access) for marine records. Those sources are expansion options. This edition does not import them into the spawn tables. Validate permissions, sensitive-location policies, duplication and local sampling coverage for each source. At global scale, partition the area directory by geographic cell and habitat, and shard species pages by byte budget. The current 60-circle directory and 64 animal buckets will need replacement as coverage grows.

## Authoring

Run the following offline with Python 3.9 or newer and Node.js 22. Use a new output directory for each edition. The optional final argument to the compiler is a private campus survey with origin, taxa, trees and sites arrays. Omit it when building the public projection. Its presence never changes the public pages.

```sh
python3 tools/species.py edition assets/native-species.json regional-plant-candidates.tsv.gz
python3 tools/species-bake.py edition/species.sqlite plants
python3 tools/species-bake.py edition/species.sqlite animals
python3 tools/species-glb.py edition/species.sqlite 'Calypte anna' hummingbird.glb
```

Baking is resumable in 500-record transactions. The local asset is zlib-compressed. In little-endian order it stores two uint32 counts, six float32 numbers giving minimum XYZ and extent XYZ, three uint16 coordinates per vertex, then three uint16 indices and three sRGB bytes per face. Reconstruct each coordinate as minimum + extent × value / 65535. Use two-sided surfaces and Y up. A higher-quality revision is a new row. Preserve source IDs, licence records and the earlier revision while reviewing replacements.

## Local animal surveys and checklists

Run `python3 tools/life/fauna.py` after the regional surveys, Amazon, cube, discovery lists and coverage. The preview resolves stable identities and builds an SQLite slice with the existing species schema and foreign keys. Use `--db NEW.sqlite` to keep a private copy. Use `--write` on the intended edition to publish the supplement last. Re-run the preview to check for zero changes.

Each entry in `tools/life/fauna.json` cites the dated local evidence. Use the existing city key or a one-degree cell key such as `@46745`. Keep individuals, pinpoint locations, private evidence and media out of these files.

* `checklist` links a taxon to a city or cell. Observation months are descriptive. No encounter weight, timing, abundance or native status follows from that link. The Journal requests a checklist page only for the chosen area.
* `survey` requires a reviewed local radius, activity and habitat. The survey page feeds the existing encounter picker. The optional month mask uses the same seasonal interpolation as the regional pages. A null report count stays unknown.
* `hold` requires a reason. The compiler omits these records from its projections and refuses unexpected ID or name conflicts. Resolve the underlying name or crosswalk before reactivating a record.

For an accepted animal missing from the base catalogue, put its reviewed iNaturalist ID, accepted name, source URL, class, order, family and identification traits in a single `taxon` field on its local record. Check the model and terrain support before enabling a survey. The compiler checks the existing identity buckets, aliases, crosswalk and name index. It updates the normal animal shard, name lookup and the affected scientific search pages through `index.json`. It never invents a Catalogue of Life ID or shifts existing page boundaries.

When a local bird and its Catalogue of Life occurrence grid use different IDs, add the reviewed `catalogueMatch` (base-36 Catalogue of Life key) to one record with both sources. The compiler checks both IDs against the accepted name, class and order. A pair joins their Locations and keeps one draw where both occur. Family differences require manual review. Existing saves retain their original IDs.

The map reads `fauna-lookup.json` by stable ID. Each link stores the area key, the row offset and a checklist flag. A checklist cannot override stronger encounter evidence. Rebuild the base discovery list before retiring the last reference to an identity.

## Attribution and limits

The source table and the guide credits identify the upstream data. The regional expansion uses Govaerts (ed.), World Checklist of Vascular Plants, Royal Botanic Gardens, Kew, June 2026, [dataset](https://doi.org/10.34885/egs6-cp24), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). It filters accepted names, excludes catalogue matches and known linked synonyms, and aggregates selected native regions, growth forms and biomes. The observation-backed catalogue also uses iNaturalist, USDA PLANTS, AVONET, EltonTraits, NPSpecies and Stanford HCP. See the plants and creatures references in the World menu skill. Do not infer exact positions, population density, current flowering state or complete native ranges from the guide.

For animal geometry, animation and visual acceptance, follow [World animal development](../skills/world-animals/SKILL.md).
