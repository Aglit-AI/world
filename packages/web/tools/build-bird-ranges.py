"""Compile coarse eBird and CC0 occurrence evidence for widespread birds.

Run python3 tools/build-bird-ranges.py FRESH_CACHE_DIRECTORY, outside source.
Use a new cache if filters change. A retry can reuse the same cache.
See assets/species/bird-credits.json for attribution and limitations.
Sources: https://techdocs.gbif.org/en/openapi/v2/maps and
https://techdocs.gbif.org/en/openapi/v1/occurrence. GBIF Secretariat and
contributing institutions and observers, occurrence data via GBIF.org.
No record coordinates or observations are shipped. Rebuilds use a fixed
observation window but can reflect corrections, new and retracted records.
"""
import concurrent.futures
import gzip
import json
import math
from pathlib import Path
import random
import subprocess
import sys
import time
from urllib.parse import urlencode

# Widespread land, town, wetland and shore species already in the survey
# catalogue. These are search terms, never assumed range or native status.
NAMES = """
Passer domesticus
Corvus corax
Columba livia
Corvus brachyrhynchos
Zenaida macroura
Corvus corone
Pica pica
Parus major
Turdus merula
Corvus macrorhynchos
Acridotheres tristis
Passer montanus
Corvus albus
Dicrurus adsimilis
Spilopelia senegalensis
Eolophus roseicapilla
Gymnorhina tibicen
Zosterops lateralis
Chroicocephalus novaehollandiae
Pitangus sulphuratus
Zonotrichia capensis
Thraupis episcopus
Zenaida auriculata
Vanellus chilensis
Corvus orru
Corvus coronoides
Corvus cornix
Corvus splendens
Sturnus vulgaris
Columba palumbus
Streptopelia decaocto
Falco tinnunculus
Pica serica
Pycnonotus cafer
Pycnonotus sinensis
Dicrurus macrocercus
Spilopelia chinensis
Larus dominicanus
Larus occidentalis
Larus argentatus
Larus michahellis
Larus marinus
Egretta garzetta
Ardea alba
Ardea cinerea
Buteo jamaicensis
Buteo buteo
Falco sparverius
Falco peregrinus
Dacelo novaeguineae
Cacatua galerita
Hirundo neoxena
Turdus falcklandii
Turdus rufiventris
Turdus migratorius
Melospiza melodia
Poecile atricapillus
Cyanocitta cristata
Cyanocitta stelleri
Junco hyemalis
Pica hudsonia
Erithacus rubecula
Sitta europaea
Zosterops japonicus
Streptopelia capicola
Pycnonotus jocosus
Vanellus miles
Vanellus indicus
Bubo virginianus
Strix varia
Strix aluco
Tyto alba
Sula leucogaster
Fregata minor
Fregata magnificens
Phaethon lepturus
Phoebastria immutabilis
Anous stolidus
Fulmarus glacialis
Morus bassanus
Thalasseus bergii
Phalacrocorax carbo
Oceanites oceanicus
Calidris alba
Aquila audax
Rhipidura leucophrys
Rhipidura fuliginosa
Grallina cyanoleuca
Falco cenchroides
Coragyps atratus
Caracara plancus
Mimus polyglottos
Cisticola juncidis
Copsychus saularis
Pycnonotus goiavier
Lanius collaris
Galerida cristata
Aquila chrysaetos
Haliaeetus leucocephalus
Turdus chiguanco
Sturnella neglecta
Buteo rufinus
Acanthagenys rufogularis
Apus affinis
""".strip().splitlines()
ASSETS = Path(__file__).resolve().parents[1] / 'assets' / 'species'
CACHE = Path(sys.argv[1]).resolve()
CACHE.mkdir(exist_ok=True,parents=True)
FILTERS = dict(srs='EPSG:3857', mode='GEO_CENTROID', year='2016,2025',
               license='CC0_1_0', basisOfRecord='HUMAN_OBSERVATION',
               occurrenceStatus='PRESENT', hasGeospatialIssue='false',
               coordinateUncertaintyInMeters='0,10000')

def request(path, params, filename):
    dest = CACHE / filename
    if dest.exists():
        return dest.read_bytes()
    url = 'https://api.gbif.org/' + path + '?' + urlencode(params)
    time.sleep(.15 + random.random()*.10)
    result = subprocess.check_output(['curl', '-fsSL', '--retry', '2', '--max-time', '28',
                                      '-A','WorldBirdGrid/1.0 (offline atlas)', url])
    dest.write_bytes(result)
    return result

def retrieve(name):
    item = json.loads(request('v1/species/match', {'name':name, 'class':'Aves', 'strict':'true'},
                              name.replace(' ','-') + '.json'))
    if (item.get('canonicalName') != name or item.get('class') != 'Aves'
        or item.get('rank') != 'SPECIES' or item.get('status') != 'ACCEPTED'
        or item.get('matchType') != 'EXACT' or item.get('speciesKey') != item.get('usageKey')):
        print('Skipping unmatched',name,flush=True)
        return
    key = item['usageKey']
    def source(filters,prefix):
        return reports(request(f'v2/map/occurrence/adhoc/1/{x}/{y}.mvt',
                               dict(filters,taxonKey=key),f'{prefix}{key}-{x}{y}.mvt')
                       for x,y in [(0,0),(1,0),(0,1),(1,1)])
    # eBird generally omits numeric uncertainty. Use only its coarse
    # geohashes, never infer a more precise site from the checklist.
    ebird = dict(FILTERS,datasetKey='4fa7b334-ce0d-4e88-aaae-2e0c138d049e',license='CC_BY_4_0')
    del ebird['coordinateUncertaintyInMeters']
    return name,key,source(ebird,'ebird-'),source(FILTERS,'')

def catalogue():
    birds = {}
    for i in range(64):
        for row in json.loads((ASSETS / f'animal-{i}.json').read_text()):
            if row[5]=='Aves':
                birds[row[1]] = row
    return birds

# Only the occurrence layer's protobuf attributes are needed. Do not decode
# geometry, store individual coordinates, or assign centroids to smaller bins.
def varints(buf):
    n = shift = 0
    for b in buf:
        n |= (b & 127) << shift
        if b < 128:
            yield n
            n = shift = 0
        else:
            shift += 7
    if shift:
        raise ValueError('Truncated varint')

def fields(buf):
    p = 0
    by_number = {}
    while p < len(buf):
        tag = next(varints(buf[p:p+16]))
        p += max(1,(tag.bit_length()+6)//7)
        if (tag & 7) not in (0,2):
            raise ValueError('Unexpected GBIF tile schema')
        n = next(varints(buf[p:p+12]))
        p += max(1,(n.bit_length()+6)//7)
        if tag & 2:
            p += n
            n = buf[p-n:p]
        by_number.setdefault(tag >> 3,[]).append(n)
    if p != len(buf):
        raise ValueError('Truncated message')
    return by_number

def unpack(buf):
    if not buf:
        return
    for layer in fields(buf)[3]:
        data = fields(layer)
        if data[1]!=[b'occurrence'] or 2 not in data:
            continue
        attrs = []
        for value in data[4]:
            raw = fields(value)
            if 1 in raw:
                attrs.append(raw[1][0].decode('ascii'))
            elif 6 in raw and not raw[6][0] % 2:
                attrs.append(raw[6][0] // 2)
            else:
                raise ValueError('Unexpected GBIF value')
        for feature in data[2]:
            tags = varints(fields(feature)[2][0])
            props = {data[3][i]:attrs[j] for i,j in zip(tags,tags)}
            yield props[b'geohash'],props[b'total']

def cell(code):
    if len(code)!=3:
        raise ValueError('Expected precision-3 geohash')
    value = 0
    for c in code:
        value = value * 32 + '0123456789bcdefghjkmnpqrstuvwxyz'.index(c)
    bits = format(value,'015b')
    return int(bits[1::2],2) * 256 + int(bits[::2],2)

def reports(tiles):
    result = {}
    for tile in tiles:
        for code,n in unpack(tile):
            i = cell(code)
            # Map tile margins can repeat the same geohash. Never add them.
            result[i] = max(result.get(i,0),n)
    return result

def encode(value):
    return gzip.compress(json.dumps(value,ensure_ascii=False,separators=(',',':')).encode(),mtime=0)

def build():
    catalogue_rows = catalogue()
    forward = [{} for _ in range(32)]
    reverse = [{} for _ in range(32)]
    totals = [0,0]
    by_source = [0,0]
    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        for record in pool.map(retrieve,NAMES):
            if not record:
                continue
            name,key,primary,additional = record
            num = catalogue_rows[name][0]
            cells = []
            for i in sorted(primary.keys() | additional.keys()):
                # One independent source must meet the threshold. Never
                # add across sources, and prefer the checklist dataset.
                source = 0 if primary.get(i,0)>=5 else 1
                n = (primary,additional)[source].get(i,0)
                if n<5:
                    continue
                sign = 1 if not source else -1
                score = min(5,1 + int(math.log(n,8)))
                tile = (i // 8192)*8 + (i % 256)//32
                forward[tile].setdefault(i,[]).append((name,sign*score))
                cells.append(sign*(i+1))
                totals[source] += n
                by_source[source] += 1
            if cells:
                reverse[num%32][num] = cells
                print(key,name,len(cells),flush=True)
    pages = {}
    for tile,rows in enumerate(forward):
        ref = {}
        species = []
        page = {}
        for i in sorted(rows):
            page[i] = []
            for name,score in rows[i]:
                if name not in ref:
                    ref[name] = len(species)
                    num,_,en,es,_,_,family,order,_,traits = catalogue_rows[name]
                    species.append([num,name,family,order,traits.get('habitat',''),
                                    traits.get('activity',[]),en,es])
                page[i].append([ref[name],score])
        pages[f'bird-region-{tile}.bin'] = encode([species,page])
    for bucket,rows in enumerate(reverse):
        pages[f'bird-areas-{bucket}.bin'] = encode(rows)
    print('Species',sum(map(len,reverse)),'cells',sum(map(len,forward)),
          'links (eBird, CC0)',by_source,'supporting reports',totals)
    print('Bytes',sum(map(len,pages.values())),'largest',max(map(len,pages.values())))
    for filename,packed in pages.items():
        (ASSETS/filename).write_bytes(packed)

if __name__=='__main__':
    build()
