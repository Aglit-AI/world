"""Read a local berkeley-lidar.py cloud along a campus stair axis.

Example: python3 tools/berkeley-stair-profile.py cloud.npy -26.6 -350.3 -17.2 -313.1 --ceiling 19
Offsets are metres to the right facing the end. Inspect several side strips
before assigning a width. Low returns can belong to a neighbouring path.
"""
import argparse
import math
import numpy as np

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('cloud')
parser.add_argument('axis', nargs=4, type=float, metavar='XZ')
parser.add_argument('--strip', nargs=2, type=float, default=(-.4, 1.55))
parser.add_argument('--bin', type=float, default=.5)
parser.add_argument('--ceiling', type=float, default=math.inf,
                    help='Exclude returns at or above this height relative to the 96 m datum')
args = parser.parse_args()
x0, z0, x1, z1 = args.axis
length = math.hypot(x1-x0, z1-z0)
lo, hi = args.strip
if not (0 < length <= 150 and -10 <= lo < hi <= 10 and .1 <= args.bin <= 5):
    parser.error('Use an axis up to 150 m, offsets within ±10 m and bins of 0.1–5 m.')
nx, nz = (x1-x0)/length, (z1-z0)/length
cloud = np.load(args.cloud, mmap_mode='r')
rows = []
for i in range(0, len(cloud), 250000):
    x, z, y, label = cloud[i:i+250000, :4].T
    dx, dz = x-x0, z-z0
    t, u = dx*nx+dz*nz, dx*nz-dz*nx
    keep = ((label == 1) | (label == 2)) & (t >= -4) & (t < length+4) & (u >= lo) & (u < hi)
    keep &= y < 96 + args.ceiling
    if keep.any():
        rows.append(np.column_stack((t[keep], y[keep]-96)))
if not rows:
    parser.error('No unclassified or ground returns in this strip.')
stations, heights = np.concatenate(rows).T
print('start_m,end_m,returns,p10_m,median_m,p90_m')
for a in np.arange(-4, length+4, args.bin):
    b = min(a+args.bin, length+4)
    y = heights[(stations >= a) & (stations < b)]
    stats = ','.join(f'{v:.2f}' for v in np.percentile(y, [10,50,90])) if len(y) else ',,'
    print(f'{a:.2f},{b:.2f},{len(y)},{stats}')
