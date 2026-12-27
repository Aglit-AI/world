# Stellar and nearby galaxy catalogues

Positions use Sun-centred equatorial J2000 Cartesian coordinates in parsecs.
The positive x and y axes point to right ascensions 0h and 6h on the equator.
Positive z points to the north celestial pole. These are estimates at a fixed
epoch, with no correction for subsequent motion or for light travel time.

## Stars

Each star row is `[name, x, y, z, apparent V magnitude, B−V]`.
Magnitudes and colours are observed from the Solar System.

Adapted from David Nash's [HYG Database, v4.1](https://github.com/astronexus/HYG-Database/tree/main/hyg)
(Astronexus, hygdata_v41.csv). Both the source and this modified star dataset
are licensed under [Creative Commons Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/).

### Sky tiles and featured routes

Run `python3 tools/space-stars.py` from the project root to rebuild
`tiles/0.json` through `tiles/47.json` and `routes.json`. The script downloads
the CSV with curl, checks its SHA-256 digest and emits only the six fields
above. The 107,859 stars have both photometric values and HYG distances
strictly between 0 and 100,000 parsecs. This excludes the Sun and the
catalogue's missing-distance sentinel. Distances are estimates and can be
especially uncertain at large distances. We use proper names where available,
then HIP or HYG identifiers. The second p Eridani component has an HYG suffix
to distinguish it from the first.

Each tile covers 1/48 of the sky as seen from the Solar System. The index is
`sector + 8 × band`, where sector runs from 0 to 7 in three-hour intervals of
right ascension starting at 0h. Band runs from 0 to 5 in equal steps of
sin(declination) from south to north. The five featured rows in `routes.json`
are also present in their respective tiles. Use the name to avoid drawing
them twice.

## Galaxies

`galaxies.json` contains 30 selected galaxy centres as `[name, x, y, z]`.
These values are calculated from published astronomical measurements.

- Andromeda (M31) uses the J2000 coordinates and 779 kpc central distance
  from [Watkins, Evans & van de Ven (2013), MNRAS 430, 971, Table 1](https://doi.org/10.1093/mnras/sts634).
- The other 29 objects use A. W. McConnachie (2012), AJ 144, 4,
  [Local Group and Nearby Dwarf Galaxies, January 2021 update](https://cadcwww.dao.nrc.ca/en/community/nearby/).
  We converted each extinction-corrected distance modulus to parsecs with
  `10 ** (1 + dmod / 5)` and expanded several abbreviated names.

We converted right ascension, declination and distance to Cartesian coordinates
and rounded to whole parsecs. Distance uncertainties can be many thousands of
parsecs. The coordinates do not describe internal structure or surface detail.
