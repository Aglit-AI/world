# World ocean encounters

The Animals journal uses stable iNaturalist identifiers from the December 2026
[taxonomy archive](https://www.inaturalist.org/taxa/inaturalist-taxonomy.dwca.zip).
An entry with a genus name represents an unidentified member of that genus.
The Plants journal groups sea lettuce and kelp with vegetation for browsing.
Both are algae. Turtle grass is a flowering plant. Mineral chimneys are geology.

Depth tiles are 9 by 9 samples at 15 arc seconds from
[GEBCO 2020 via Open Topo Data](https://www.opentopodata.org/datasets/gebco2020/).
The bathymetry is interpolated. The art, placement, scale and encounters are
illustrative and unsuitable for navigation or biological surveys.

## Depth evidence

Run tools/ocean-depths.py with a private cache directory after updating the fish
rosters with tools/dive-species.py. OBIS point depths come from the
[OBIS API](https://api.obis.org/). For each scientific name, sample up to
1,500 records. Exclude missing or nonpositive depths, depths of 2,000 m or
more, and unequal minimum and maximum depths. With at least five samples and
two distinct values, store the empirical 5th and 95th percentile depths
and sample count. This convenience sample includes sampling effort biases.
It does not establish the preferred depth, geographic range or life stage.
Missing samples use a shallow family fallback. Site checklists and credits
are embedded in each tile. These records remain separate from player sightings.

The encounter windows for the larger animals and bottom communities are
authored subsets of plausible habitats. Bottom dwellers use local floor
depth. Pelagic encounters use depth below the surface. A destination can
intentionally place a visitor near an unusual animal. Abundance is fictional.

- [Ross Sea specimen](https://www.tepapa.govt.nz/te-papa-celebrates-colossal-squid-s-100th-birthday), [adult depths](https://www.tepapa.govt.nz/digital-museum/explore-digital-museum/colossal-squid/life-and-habits-colossal-squid) and [anatomy](https://www.tepapa.govt.nz/digital-museum/explore-digital-museum/colossal-squid/anatomy-colossal-squid/arms-and-tentacles) from Te Papa. The 1,200 m encounter is a design choice.
- [Davidson Seamount bubblegum coral](https://www.mbari.org/animal/bubblegum-coral/) and [crown jellies](https://www.mbari.org/animal/deep-sea-crown-jelly/) from MBARI.
- [Monterey Bay Aquarium kelp forests](https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/giant-kelp) and [Florida Keys sanctuary](https://sanctuaries.noaa.gov/posters/florida-keys/).
- [InterRidge vent field](https://www.marineregions.org/gazetteer.php?id=64951&p=details) and [East Pacific Rise field observations](https://www.whoi.edu/press-room/news-release/scientists-in-alvin-witness-seafloor-eruption-on-the-east-pacific-rise/). Individual chimneys are invented.

## Open water and the atlas

The IHO-IOC GEBCO Gazetteer of Undersea Feature Names, www.gebco.net,
provides the names and representative coordinates baked by
`tools/ocean-features.py`. A point on a line or polygon is a map reference,
not a measured summit, guaranteed open water or the deepest point.
The universal map and off-site dives use [Mapzen Terrarium](https://registry.opendata.aws/terrain-tiles/).
Level 9 elevation cells and the separate GEBCO site surveys can disagree.
Unresolved coastal cells cannot establish safe depth. These are modelled
seabed elevations, not a tide correction or navigation product.

`tools/ocean-schools.py` aggregates [OBIS](https://obis.org/) occurrence
cells at geohash precision 3 for selected pelagic fish. OBIS, Ocean
Biodiversity Information System, Intergovernmental Oceanographic Commission
of UNESCO. Query each species by scientific name at
`https://api.obis.org/v3/occurrence/grid/3`. Depth windows follow the
point-sample method above, independently of the coarse geographic cells.
Colours, lengths and school sizes are illustrative. These records establish
neither continuous occupancy nor abundance. World loads this index on water
visits or fish range requests. Model geometry is limited to resident schools.

## Regional seafloor life

Run `python3 tools/ocean-bottom.py` from the project root to refresh
`assets/species/bottom-grid.json`. The [OBIS API](https://api.obis.org/)
occurrence/grid/4 endpoint supplies presence cells for the registered bottom
animals and plants. Retain cells with at least two records per taxon. These
can include repeated observations, sampling biases and coarse genus records.
The grid is about 20 km north–south and up to 39 km east–west. The dive
renderer filters by nearby seabed depth and spaces illustrative specimens
within each cell. Survey density does not control simulated abundance.
Authored dive sites can also include curated species, independent of the grid.

[California Department of Fish and Wildlife](https://marinespecies.wildlife.ca.gov/black-and-yellow-rockfish/false/)
and [Stanford SeaNet](https://seanet.stanford.edu/Rockfishes) inform the
black-and-yellow rockfish model, demersal placement and depth window.

## Water labels

Run `python3 tools/water-names.py` to repack the public-domain Natural Earth
1:10m marine regions and lakes from https://github.com/nvkelso/natural-earth-vector.
These are generalized map boundaries. The HUD also uses names from streamed
water polygons and the closest named dive or GEBCO representative point
within 1.5 km. An unnamed water body keeps the numeric reading alone.
The lake pages are grouped by 30-degree cells. Lake swimming is surface only.

## Crab encounters

Regional cells use the same two-observation minimum as other bottom wildlife.
The depth windows are illustrative subsets of habitat ranges. Sources include
[Dungeness crab](https://interactiveoceans.washington.edu/09/2025/dungeness-crab/),
[Pacific rock crab](https://animaldiversity.org/accounts/Cancer_antennarius/),
[Atlantic blue crab](https://sealifebase.org/summary/Callinectes-sapidus),
[brown crab](https://www.kentandessex-ifca.gov.uk/i-want-to-find-out-about/local-species/crab2),
[Australian blue swimmer crab](https://www.samarineguide.com.au/taxon/437)
and [flower crab](https://sealifebase.org/FieldGuide/FieldGuideSummary.php?c_code=090&genusname=Portunus&speciesname=pelagicus).
The Florida Keys blue crab, Monterey red rock crab and East Pacific Rise
vent crab are curated encounters. Apparent substrate is a visual inference.

## Worldwide survey detail

Dive terrain supplements the background with the [GMRT Synthesis](https://www.gmrt.org/)
topo-mask grid under [CC BY 4.0](https://www.gmrt.org/about/terms_of_use.php).
Consult the [GridServer](https://www.gmrt.org/services/gridserverinfo.php) for
parameters and the GMRT site for survey citations. Named patches are compressed
ESRI ASCII snapshots. Regenerate with `python3 tools/dive-surveys.py PRIVATE_CACHE`
using an empty cache after changing coordinates. Other dives request a rounded
bounding box from GridServer, with no player identifiers. Grid sampling uses
pixel centres. Only negative elevations with four valid neighbours replace
the background. Gaps, missing service and timeout retain the original GEBCO
or Terrarium terrain. The 65 by 65 grid is a rendering resolution. Survey
resolution, positioning, datum and coverage vary. The ocean remains an
approximation and must never be used for navigation.

## Global marine range map

The input is [OBIS speciesgrids](https://github.com/iobis/speciesgrids),
H3 resolution 7, IOC-UNESCO (2025), from
`s3://obis-products/speciesgrids/h3_7/data.parquet` (2026-10-14 version).
Sources include [Provoost 2026](https://doi.org/10.5281/zenodo.19392660),
[GBIF.org 1 May 2024](https://doi.org/10.15468/dl.ubwn8z),
[OBIS 25 October 2023](https://obis.org/) and
[WoRMS, VLIZ, 1 May 2024](https://doi.org/10.14284/170).
Run `python3 tools/marine-ranges.py PRIVATE_PATH/data.parquet` with pyarrow,
numpy and DuckDB. It assigns centroids to 1° cells and indexes unambiguous
scientific names in compressed shards. The map omits cells beyond Web Mercator
limits. The source includes historical observations. A record by itself cannot
establish precise occupancy, habitat, water depth, abundance or season.

The resident generator uses finer regional OBIS cells, eligible habitat models,
authored encounter windows and separate illustration budgets. A fresh dive
randomizes mobile animals without relocating attached colonies. Large visitors
and anglerfish are occasional. Their depth windows are illustrative. See
[NOAA Fisheries](https://www.fisheries.noaa.gov/species-directory) and
[FishBase](https://www.fishbase.se/Fieldguide/FieldGuideSummary.php?c_code=032&genusname=Melanocetus&speciesname=johnsonii).

### Marine guide and regional encounters

Run `python3 tools/marine-depths.py /private/scratch` in an empty scratch
directory with pyarrow, urllib3 and DuckDB available. Copy the generated
sea-credits.json into assets/species. Run
`python3 tools/marine-catalog.py /path/to/World-marine-data.zip /private/scratch/depths.csv`
after marine-ranges.py. Publish the sea-* pages as one edition. The guide reads 512
names at a time, resolving persisted records by AphiaID or matched iNaturalist
ID. The local guide shows the full one-degree cell, including historical and
microscopic taxa. The underwater renderer samples visual groups, then a
taxon in each group. This favors variety and does not model abundance.
The depth limits, body sizes, colors and group illustrations are approximations.
Do not infer living status, precise habitat, or local depth from speciesgrids.
The mobile cap is three additional groups per patch, with at most three
instances each. Desktop uses five groups and up to six instances each.
Leaving the water cancels outstanding requests and releases instance batches.

The input is the separate World marine occurrence export. To reconstruct
it from marine-ranges.py, use marine.csv, export ranges.parquet as
distribution.csv (id, floor(tile/360)-89.5, tile%360-179.5, n), and include
fish-crosswalk.csv (iNat ID, scientific name, common name, exact unique
AphiaID, status). Set status to Matched only for a unique scientific name
match in the fin-*.json reference. Each file includes one header row.

The regional encounter overlay joins AphiaIDs to the [OBIS July 2023
export](https://obis-products.s3.amazonaws.com/exports/obis_20230726.parquet).
It includes marine presence reports from 1950–2023 in datasets with
CC0 or CC BY 4.0 and attribution in the [OBIS directory](https://obis-open-data.s3.amazonaws.com/licenses.tsv).
It excludes dropped records, fossil records and known EX/EW flags.
Unknown extinction status remains unknown. A dated record anywhere in the
world qualifies a taxon for consideration. Geography uses the separate
speciesgrids cell, which may itself be historical. The global 5th–95th
percentile of reported depths (0 to 11,000 m, five or more samples) is a
sampling summary, not a preferred depth or a local survey. Placement allows
two metres of margin. Below five samples, group estimates apply.
Guide-only forms include magnified plankton, fossils and schematic particles.

Illustration references include [UC Berkeley on bryozoan colonies](https://ucmp.berkeley.edu/bryozoa/bryozoa.html),
[foraminifera](https://ucmp.berkeley.edu/foram/foramintro.html),
[diatom structure](https://diatoms.org/what-are-diatoms),
[UGA zooplankton](https://gacoast.uga.edu/wp-content/uploads/2016/05/ZooplanktonGuide.pdf),
[Florida Museum basking shark](https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/basking-shark/),
[ROM Hallucigenia](https://burgess-shale.rom.on.ca/fossils/hallucigenia-sparsa/)
and [Hamites](https://ammonoid.treatise.geolex.org/displayInfo.php?genera=Hamites).

## Offshore coverage and plankton

Run `python3 tools/ocean-coverage.py` after rebuilding the marine catalogue and
roaming schools. The offline screen counts one-degree catalogue cells, including
coastal and partially surveyed cells. It excludes any cell with a candidate swimmer
profile at any depth, any intersecting school grid entry or a roaming school.
It cannot measure empty frames, bottom life, dive site overrides or abundance.

The December catalogue has 53,463 indexed cells. The screen flagged 11,502
potential gaps, including 1,223 containing copepods, pteropods, diatoms or
ciliates. Of those, 1,079 support at least one complete interior depth bin.
For field review at 29 m, try 29.5° S 84.5° E and 23.5° S 129.5° W.
The renderer uses regional presence and a species-wide sampled depth envelope.
Neither implies a sighting at a specific coordinate, depth or time.

The [drifting plankton](https://oceanservice.noaa.gov/facts/plankton.html)
effect shares a point batch with [sinking debris](https://oceanservice.noaa.gov/facts/marinesnow.html).
Colour and motion are illustrative. The points represent patches, unsuitable
for identifying or recording individual organisms. Never scale particle density
by the number of reports. Empty coverage is missing evidence.

## Offshore screening and krill

After rebuilding sea pages run `python3 tools/offshore-records.py` to regenerate
both krillIndex.js and offshore-records.bin. Keep them together with that edition.
The index separates water-column Euphausiacea from shrimp in the original
shards, excluding Bentheuphausia. World draws a small group with one focus
point, using the existing regional batch budget. Body sizes and group counts
are illustrative. See the [Australian Antarctic Program](https://www.antarctica.gov.au/about-antarctica/animals/krill/).

The optional supplement uses IOC-UNESCO OBIS occurrence grid 4, queried by
scientific name since 2000. It requires at least two reports in the same
geohash cell and a separate species-level envelope from five or more depth
samples. Reports need not be independent. No record implies year-round
presence. The file loads in deep water with a free slot and no selected
regional swimmer. The actual dive still checks the local bottom.

Run `python3 tools/offshore-coverage.py --csv /tmp/offshore.csv` with Pillow
for the pre-fix screen and candidate overlays. Mapzen Terrarium zoom 2 is
a coarse offshore screen only. One-degree centres below 500 m within 85
degrees latitude are compared with the original unsplit catalogue, roaming
and school grids. Entirely unindexed cells are included. Fine records can
cover just a fraction of a one-degree cell, so use the example coordinates.
The counts exclude neither all authored encounters nor fine resident grids.
They are unsuitable for estimating ocean area, population or encounter rate.

## Offshore birds

The surface roster uses the bird groups in the marine catalogue, with an
AphiaID check on every selected row. After a catalogue rebuild, check the
supported bird count in tools/offshore-coverage.py and refresh the row hints
in src/wildlife/seabirds.js if needed. The surface_birds column is independent
of the swimmer screen. A marine bird record is evidence of past presence.
The catalogue does not predict migration timing or current flock size.

Review locations include 50.5 S 139.5 W (wandering albatross), 35.5 S 96.5 E
(Wilson’s storm petrel) and 23.5 S 132.5 W (sooty shearwater).
Wingspans and flight paths are illustrative. Flight and plumage references
from the Cornell Lab of Ornithology include the [Laysan albatross](https://www.allaboutbirds.org/guide/Laysan_Albatross/id),
[Wilson’s storm petrel](https://www.allaboutbirds.org/guide/Wilsons_Storm-Petrel/id),
[black-legged kittiwake](https://www.allaboutbirds.org/guide/Black-legged_Kittiwake/id)
and [Arctic tern](https://www.allaboutbirds.org/guide/Arctic_tern/id).
