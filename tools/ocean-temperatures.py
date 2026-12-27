"""NOAA WOA23 1991–2020 annual 1-degree temperature climatology.
One signed byte per sample in quarter degrees Celsius. -128 = no data.
"""
import gzip
import urllib.request
from pathlib import Path
import struct

url = 'https://www.ncei.noaa.gov/data/oceans/woa/WOA23/DATA/temperature/csv/decav91C0/1.00/woa23_decav91C0_t00an01.csv.gz'
depths = [0,5,10,20,30,50,75,100,125,150,200,250,300,400,500,600,800,1000,1250,1500,1750,2000,2500,3000,3500,4000,4500,5000,5500]
strips = [bytearray([128])*(3600*len(depths)) for _ in range(18)]
with urllib.request.urlopen(url,timeout=60) as source, gzip.GzipFile(fileobj=source) as data:
    assert b'ANNUAL temperature' in next(data)
    levels = list(map(int,next(data).split(b':')[-1].split(b',')))
    columns = [levels.index(d)+2 for d in depths]
    for line in data:
        row = line.strip().split(b',')
        y,x = int(float(row[0])+90),int(float(row[1])+180)
        i = (360*(y%10)+x)*len(columns)
        for j,col in enumerate(columns):
            if col>=len(row) or not row[col].strip():continue
            t = float(row[col])
            if -3<=t<31.875:strips[y//10][i+j]=round(t*4)%256
out = Path(__file__).resolve().parents[1]/'assets'/'woa23'
out.mkdir(exist_ok=True)
header = struct.pack('<B'+'H'*len(depths),len(depths),*depths)
for k,strip in enumerate(strips):
    (out/f'{k}.bin').write_bytes(header+strip)
print('WOA published',len(strips),len(header)+len(strips[0]))
