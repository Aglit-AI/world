# Regional ground flora

This layer selects among plants that World already maps in the active survey or one-degree cell. It changes the mix at new outdoor placements. It cannot identify a tree at an address, establish city-level nativity, change a specimen, or turn a historical map record into an encounter.

The first available slot favors an eligible plant supported by the area's checklist or a qualifying regional match. Other slots favor distinct names. Surface, water, slope, route clearance, artwork, building and canopy checks still apply. The same scene limit covers all three plants on standard graphics or one on compact graphics. Existing handmade campuses and the specialized Amazon survey retain their own rules.

## Evidence

- The survey branch joins the existing [iNaturalist](https://www.inaturalist.org/) checklist and local survey by scientific name and family. The region describes the scope of the checklist.
- For other mapped plants the regional filter uses [Govaerts (ed.), World Checklist of Vascular Plants, June 2026](https://doi.org/10.34885/egs6-cp24), Royal Botanic Gardens, Kew, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). This adaptation filters the regional native lists by name, family, supported growth form and local reports. A grid candidate needs at least 12 qualifying reports across two or more quarters in the local survey window. Existing [global cube evidence](README.md#location-and-population-supplements) and its credits still apply.
- [GBIF occurrence search](https://techdocs.gbif.org/en/openapi/v1/occurrence) provides quarterly scientific name facets for 2016–2025. Only CC0 present human observations of plants with no flagged spatial issue and reported uncertainty up to 2 km qualify. The query square sits inside the survey circle. The first 1,000 names are available per period. Responses contain aggregate counts. No user location or individual observation is needed.

Only use seasonal weights when all four periods were collected. Require at least 24 reports in total, two occupied periods, at least 15 reports for the entire area per period and at least 4% of annual reporting effort in each period. Ignore profiles with missing species counts in a truncated facet. Divide reports by expected counts under the area's reporting effort, smooth with 24 neutral observations and limit each multiplier to 0.55–1.65. Interpolate around January, April, July and October using the in-game local month. A neutral profile has value zero in storage and maps to a multiplier of one. These are gameplay choices. They do not establish abundance, leaf drop, bloom, dormancy or year-round absence.

## Refresh

Run from the registered source with an empty private cache for a new snapshot. Reusing that same cache resumes missing periods. Review any missing or ambiguous rows before writing. The compiler refuses to overwrite a different existing edition without reconciliation.

```sh
python3 -B tools/life/collect_plant_calendar.py "$CACHE"
python3 -B tools/life/plant_calendar.py "$CACHE"
python3 -B tools/life/plant_calendar.py "$CACHE" --write-pages
```

The private roster contains query URLs, profile IDs, supporting grid cells, season indices and checksums. Only the small compressed ID-to-weight pages belong in assets. The client requests matching pages when ground plants are needed. Missing pages fall back to the existing selection. A change of survey cancels pending work. New sightings use the ordinary Journal and model paths.
