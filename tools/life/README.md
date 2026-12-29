# World catalogue and nearby populations

## Amazon surveys

Run `python3 tools/life/tiputini.py PRIVATE_CACHE` from the World root with an empty private directory for a fresh sample. Reuse that directory only to resume the same collection. The two radii around the approximate Puma plot centre are nested. The 5 km Tiputini sample is included in the 40 km Yasuní sample. Both are observations around a point, not park boundaries, native ranges or counts of individuals. The live picker preserves the finer record and gives wider reports a lower weight.

The December 29, 2026 snapshot combines [iNaturalist research-grade species counts](https://api.inaturalist.org/v1/observations/species_counts?lat=-0.625&lng=-76.161&radius=40&quality_grade=research&rank=species) and [GBIF CC0 present records](https://www.gbif.org/occurrence/search?country=EC&license=CC0_1_0) from 1990–2026 within inscribed polygons. Sources can overlap. Use the larger count, never their sum. Single reports remain possible encounters, not estimates of prevalence. Only unique matches by kingdom and scientific name with a supported shape are eligible. Ecuadorian plant growth forms use the Kew catalogue where family and name agree. Keep the public data aggregated. Survey rows append English and Spanish labels and separate iNaturalist and GBIF counts after growth form. The reverse lookup addresses those rows by survey key and zero-based position. Regenerate it with the pages.

Art references include [WDC on the boto](https://us.whales.org/whales-dolphins/species-guide/amazon-river-dolphin/) and [tucuxi](https://us.whales.org/whales-dolphins/species-guide/tucuxi/), [Smithsonian on arapaima](https://nationalzoo.si.edu/animals/arapaima), and [Animal Diversity Web on scarlet macaws](https://animaldiversity.org/accounts/Ara_macao/). Dimensions describe representative models. Other taxa share procedural family and class illustrations.

## Global catalogue

The reference uses [Bánki et al., Catalogue of Life 2026 Base](https://doi.org/10.48580/dgzzv), edition 317052, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The client uses accepted names and classification, plus selected English and Spanish names. The authoring database retains source distributions, including broad labels and records below species rank. Coarse or ambiguous distributions never place an animal or locate a plant on their own.

World compiles at most 1,200 names into each gzip-compressed JSON page. The lexical index and a single matching page support scientific prefix lookup. A shape key selects an existing procedural family or class. It indicates a possible illustration. It does not establish measured size, life status, a local population or an independently reviewed model. Plant growth forms come from the existing inventory, a unanimous genus rule or selected family defaults. [North Carolina Extension](https://plants.ces.ncsu.edu/plants/magnolia-grandiflora/) identifies southern magnolia as an evergreen tree.

The ground population uses the same cells and survey radii as Locations. The new GBIF sample uses CC0 present human observations for 2016–2025 in one-degree destination cells with reported uncertainty up to 10 km and no flagged spatial issue. For plants retain at least five reports from annual facets of up to 1,000 names. For animals retain four reports across at least two quarters or twelve in one from the prior four seasonal facets. Exclude ambiguous names and records without a suitable shape. Evidence does not imply native status. Use the [GBIF occurrence API](https://techdocs.gbif.org/en/openapi/v1/occurrence) for updated snapshots. The world and survey data retain the original iNaturalist, Kew, OBIS and GeoNames credits. The adjacent historical atlas credits its marine datasets separately.

For a fresh private schema 4 database, run import_regions.py alongside a working copy named db.sqlite and the matching Catalogue of Life archive at ../atlas/col.zip. This adds the classification and source distribution tables. To regenerate the added web files in an empty output folder, use Python 3.9 or newer on a machine with the private database, the existing release pages and these inputs.

```sh
python3 world_life.py db.sqlite observed.json /path/to/assets/species pages
```

The compiler reads the original area index, grid, animal habitats and fish reference. Run it in a private working folder because it also writes audit files. For a later evidence refresh, collect_plants.py writes plant facets to flora. identify.py also reads the prior four quarterly animal facets under ../atlas/facets. Regroup and review changed IDs before replacing the evidence snapshot. Keep the private SQLite database, source archives and raw observation data out of the public files. Files with a .bin suffix here contain gzip bytes. Preserve their bytes through the CDN. The species reader handles decompression.

## Location and population supplements

The field sample uses a repeatable selection of 230 one-degree areas. It queries the [GBIF occurrence API](https://techdocs.gbif.org/en/openapi/v1/occurrence) for aggregate CC0 observations in 2016–2025, with uncertainty at most 10 km and no flagged spatial issue. The field compiler requires 5 reports for plants and 12 for animals.

The global supplement samples 141 of 1,737 row groups in [Maarten Trekels (2026), Global Biodiversity Data Cube at EQDGC Level 1 v2](https://doi.org/10.5281/zenodo.18474988), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), using the [underlying GBIF download](https://doi.org/10.15468/dl.7q6xex). The sample list and transformations are in `cube-credits.json`. Missing coverage is unknown. The heatmap represents the density of mapped areas, which depends on reporting effort.

The compiler combines 1950–2025 half-degree aggregates into whole degrees between 85°S and 85°N and excludes the cell containing (0, 0) because the data mixes placeholder coordinates with real ocean records. Each scientific name must uniquely identify a catalogue entry within its kingdom and match its family. A placement requires a supported figure and at least five 2016–2025 reports in that cell with sightings in multiple months or at least three observers in one source bin. Existing surveys keep priority. Habitat, time, season and scene budgets can further restrict encounters.

For a refresh, use fresh private cache directories on a volume supporting sparse files and a matching version of the catalogue. Run the base coverage compiler before the global supplement. The latter merges the zone counts. Reusing a cache resumes downloaded groups and assumes the same taxonomy and source files.

```sh
python3 -B tools/life/collect_field.py "$FIELD_CACHE"
python3 -B tools/life/field_pages.py "$FIELD_CACHE"
python3 -B tools/build-journal-coverage.py
uv run --no-project --with duckdb python -B tools/life/cube_parts.py "$CUBE_CACHE"
uv run --no-project --with duckdb --with pyarrow python -B tools/life/cube.py "$CUBE_CACHE" join
uv run --no-project --with duckdb python -B tools/life/cube_pages.py "$CUBE_CACHE"
python3 -B tools/discovery-lists.py
python3 -B tools/build-journal-labels.py
python3 -B tools/life/coverage.py
```

The location index stores a one-based page number per degree, with zero for an empty cell. Nearby gameplay reads the corresponding `cube-area` page. The species map reads a single `cube-range` page keyed by identity modulo 512. Positive one-based cell IDs have population records. Negative IDs provide map evidence only. Actor details are indexed by identity modulo 128. The coverage audit counts unique catalogue IDs and verifies positive links against the corresponding population pages. It cannot confirm that a player encountered a species.
