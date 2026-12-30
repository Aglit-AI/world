# Elevation grids for Moon and Mars

Each binary is a global equirectangular grid, 1440 columns by 720 rows at
four samples per degree. Read 2,073,600 bytes as row-major signed 16-bit
little-endian integers in metres, with no header, padding or missing values.
Rows run north to south. Columns run eastward from the −180° seam.
For east-positive longitude and north-positive latitude in degrees, the
floating point sample coordinates are

    x = (longitude + 180) * 4 - 0.5
    y = (90 - latitude) * 4 - 0.5

Wrap column indices modulo 1440 and clamp row indices to 0–719. These
coordinates refer to cell centers. The data retain the native geographic
resolution. Horizontal compression and vertical exaggeration belong in the
renderer. Small details below this resolution are artistic interpretation.

## Moon

`moon.bin` derives from NASA Goddard Scientific Visualization Studio's
[CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/), using the Lunar
Reconnaissance Orbiter Lunar Orbiter Laser Altimeter (LOLA) team's global
elevation data. Credit NASA/GSFC, LRO/LOLA and Ernie Wright.
Read each north-first row of the [4 px/degree floating-point TIFF](https://assets.science.nasa.gov/content/dam/science/cds/svs/a000000/a004700/a004720/ldem_4.tif)
using its TIFF strip offset. Multiply each elevation in kilometres
by 1000 and round to the nearest metre relative to a 1,737,400 m sphere.
The grid spans −8,878 to 10,504 m.

Source SHA-256 `330afa2556a86fd05ac6ba2f912f246600fdade35de2a0d90593d50d07b01b65`.

## Mars

`mars.bin` derives from the NASA Mars Global Surveyor Mars Orbiter Laser
Altimeter (MOLA) team at Goddard Space Flight Center, via the NASA Planetary
Data System Geosciences Node. Dataset `MGS-M-MOLA-5-MEGDR-L3-V1.0`,
product `MEGT90N000CB.IMG`, version 2.0. See the [product label](https://pds-geosciences.wustl.edu/mgs/mgs-m-mola-5-megdr-l3-v1/mgsl_300x/meg004/megt90n000cb.lbl)
and [source grid](https://pds-geosciences.wustl.edu/mgs/mgs-m-mola-5-megdr-l3-v1/mgsl_300x/meg004/megt90n000cb.img).
The source measures median elevations above the areoid and includes
interpolated cells. Read signed big-endian metres, swap the two 720-column
halves of each row to center longitude 0°, and write little-endian metres.
The grid spans −8,068 to 21,134 m.

Source SHA-256 `25f16fb7aaf857898dcf98bc4f841341a24f8b9f7e98453ca083bc45d897ca2c`.
