# Material locations

Run `python3 tools/material-locations.py /path/to/local/cache` from the project to rebuild
`assets/material-sites-v2.bin`. Use a new cache to refresh public WellSTAR pages.
Keep downloads outside the repository. Bump the asset version in the builder and
`src/mechanics/materials/materialDistribution.js` when publishing a changed snapshot.

* [USGS Mineral Resources Data System](https://mrdata.usgs.gov/mrds/) via the
  [Penn State archive](https://www.datacommons.psu.edu/download/canary/canary-downloads/other-minerals/mineral-resource-online-spatial-data-usgs/mineral-resource-occurrences/mineral-resources-data-system-mrds/mrds-csv.zip), August 2022 CSV. The archive metadata lists
  no access or use constraints. Records are historical, of varying quality and
  geographically uneven. The importer uses named commodities, ore minerals and
  gangue. A reported commodity such as gold may occur in ore rather than as
  loose nuggets. Ball clay is listed separately for pottery. Ambiguous silver ores bearing
  the term ruby are excluded from gemstone placement unless identified as gems. Processing plants and offshore
  operations are excluded. Water samples require named geothermal hot springs or
  a documented spring locality. Rare earths require the specific element or
  locality evidence, never just a generic REE designation.
* [California Department of Conservation, CalGEM WellSTAR](https://gis.conservation.ca.gov/server/rest/services/WellSTAR/Wells/MapServer/0).
  The first snapshot includes 34,274 active, nonconfidential oil and gas well
  records. These are indicators of possible petroleum occurrence. They do not
  establish production at each well. No operator or well names are shipped.

* [NASA Meteorite Landings](https://data.nasa.gov/dataset/meteorite-landings),
  The Meteoritical Society, via the [June 2019 TidyTuesday archive](https://github.com/rfordatascience/tidytuesday/tree/main/data/2019/2019-06-11).
  Only valid entries with coordinates are included. The lunar subset includes
  only Lunar classifications. Discovery points do not predict future falls.
* Jenkyns, Hugh C (1970), [Field observation of fossil manganese nodules and crusts
  in the the West Sicilian Jurassic limestone beds](https://doi.org/10.1594/PANGAEA.858460),
  PANGAEA, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
  The map rounds coordinates for JENK1, JENK6 and JENK8 and excludes crust-only sites.
* Additional named localities are in the builder, with per-material references in
  `src/mechanics/materials/materialSources.js`. These include cultivation, research and historic sites.
  A pearl is associated with a pearl farm, beeswax with an apiary, and resin with
  a pine stand. These are virtual representations of local sources.

The v2 snapshot represents 82 materials, 234,223 distinct coordinates and 422,334
material/location pairs. Locations are rounded to 0.001 degrees. A little-endian
uint32 gives the byte length of a space-padded ASCII list of material IDs. Each
subsequent 20-byte record holds signed latitude and longitude in thousandths of
a degree and three little-endian uint32 masks in header order. Records are sorted
by latitude then longitude. Co-located records share one set of masks.

The map, catalog and streamed terrain read the same radii from
`src/mechanics/materials/materialDistribution.js` (150–750 m). They are game search distances,
not geological boundaries or permission to enter a site. Terrain and a stable
geographic grid limit pickups. The sidebar groups nearby points while the map
shows the complete layer. Source agencies receive no player coordinates from
the distribution lookup.
