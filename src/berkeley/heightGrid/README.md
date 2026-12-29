# Neighborhood height estimates

Derived from **GHS-BUILT-H R2023A**, Average of the Net Building Height (ANBH), epoch 2018, 100 m World Mollweide grid. Pesaresi, Martino and Politis, Panagiotis (2023), European Commission, Joint Research Centre (JRC). [Dataset and DOI](https://doi.org/10.2905/85005901-3A49-48DD-9D19-6261354F56FE) · [AWS distribution](https://registry.opendata.aws/ghs-built-h/) accessed 2026-12-29 · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes by Aglit. No endorsement implied.

Source raster [GHS_BUILT_H_ANBH_E2018_GLOBE_R2023A_54009_100_V1_0.tif](https://jrc-ghsl.s3.eu-central-1.amazonaws.com/ghs-built-h-anbh/r2023a/54009/100m/2018/GHS_BUILT_H_ANBH_E2018_GLOBE_R2023A_54009_100_V1_0.tif). Each byte stores the rounded mean in meters of the positive samples in one 4 × 4 block. Each input is limited to 36 m before averaging. Fewer than four positive inputs yield zero, meaning no estimate. Values describe the neighborhood and do not identify any particular building. Data predates later construction, demolitions and changes in land use.

Use ESRI:54009 with origin (-18041000, 9000000) and 400 m cells. Each deflate-compressed file contains 1024 × 1024 bytes in row order, north to south. File number is the pack row multiplied by 89 plus the pack column. Empty packs are omitted. Only local packs are loaded. Review the per-footprint application in heightEstimates.js. Stronger height and floor evidence takes precedence. The inferred value remains Tier 3.

