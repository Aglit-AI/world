"""Fetch an open survey at LAT LON and emit its 2 m surface and terrain grids as JSON."""

import argparse
import json
import sys

import numpy as np


def surface(cloud, ground):
    rows, cols = ground.shape
    # Exclude noise, withheld areas and known trees. The unclassified
    # returns are essential on surveys where buildings have no class 6.
    valid = np.isin(cloud[:, 3], [1, 2, 6]) & np.isfinite(cloud[:, :3]).all(axis=1)
    x, z, elevation = cloud[valid, :3].T
    # Two metre cells centered symmetrically around the requested point.
    col = np.floor((x + cols) / 2).astype(np.int32)
    row = np.floor((z + rows) / 2).astype(np.int32)
    keep = (row >= 0) & (row < rows) & (col >= 0) & (col < cols)
    cells = row[keep] * cols + col[keep]
    heights = elevation[keep]

    # The upper quartile retains roof ridges but ignores a few high returns
    # from wires, poles and reflected beams. Require a coherent local surface.
    count = np.bincount(cells, minlength=rows * cols)
    end = np.cumsum(count)
    ordered = heights[np.lexsort((heights, cells))]
    top = np.full(count.size, np.nan)
    ok = count >= 2
    top[ok] = ordered[end[ok] - 1 - count[ok] // 4]
    support = np.bincount(cells[np.abs(heights - top[cells]) < .65], minlength=count.size)
    top[support < .24 * count] = np.nan
    top = top.reshape(ground.shape)
    top[top < ground - 1] = np.nan

    # Reject isolated spikes. Missing cells stay missing, even in a region
    # whose neighbors all have similar roofs.
    pad = np.pad(top, 1, constant_values=np.nan)
    neighbors = np.zeros(ground.shape, dtype=np.uint8)
    for j in range(3):
        for i in range(3):
            if i != 1 or j != 1:
                neighbors += np.abs(pad[j:j + rows, i:i + cols] - top) <= 1.5
    top[neighbors < 2] = np.nan
    return [[round(value, 2) if np.isfinite(value) else None for value in row] for row in top]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("lat", type=float)
    parser.add_argument("lon", type=float)
    args = parser.parse_args()
    try:
        from usgs_surface import lookup
        result = lookup(args.lat, args.lon, surface)
        print(json.dumps(result, separators=(",", ":"), allow_nan=False))
    except Exception as exc:
        print("No survey available:", type(exc).__name__, file=sys.stderr)
        print("null")


if __name__ == "__main__":
    main()
