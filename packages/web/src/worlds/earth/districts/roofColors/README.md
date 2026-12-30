# Saved aerial roof colors

Data available from U.S. Geological Survey, National Geospatial Program. Derived from [The National Map](https://www.usgs.gov/programs/national-geospatial-program/national-map), USGS Imagery Only, retrieved 2026-12-29 and 2026-12-30. The RGB estimate is based on samples within mapped roof footprints from OpenFreeMap / OpenMapTiles / © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). No imagery or floor plans are embedded.

Each optional z14 file starts with RPF1 (USGS) or RPF2 (international), two unsigned 16-bit tile coordinates and a 32-bit count. RPF2 adds a provider byte after the count. See the append-only registry in roofArchive.js. Each 23-byte record contains the two 32-bit ring signatures, RGB, a 16-bit sample count and the 10-byte source key. Numbers use big-endian order. Raw evidence and lookup records stay private.

Regenerate with `node tools/building-roof-packs.mjs`. A live patch or stronger roof evidence takes priority. An unavailable or late file leaves the existing finish in place.

## International sources

Derived roof-color estimates from imagery retrieved 2026-12-29 and 2026-12-30. These dates describe retrieval. Survey dates vary.

- France · [IGN BD ORTHO](https://www.data.gouv.fr/datasets/bd-ortho-r) · Licence Ouverte 2.0.
- Japan · [地理院タイル · GSI Japan](https://maps.gsi.go.jp/development/ichiran.html) seamless imagery, modified.
- Netherlands · [Beeldmateriaal Nederland · Het Waterschapshuis / PDOK](https://www.pdok.nl/-/luchtfoto-2025-nu-beschikbaar-bij-pdok) · CC BY.
- Spain · [Ortofoto PNOA Máxima Actualidad © Sistema Cartográfico Nacional · IGN España / scne.es](https://pnoa.ign.es/pnoa-imagen/ortofotos-pnoa-maxima-actualidad) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Switzerland · [© swisstopo · SWISSIMAGE](https://www.swisstopo.admin.ch/en/orthoimage-swissimage-10).
