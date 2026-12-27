"""Build from the public MRDS snapshot and CalGEM WellSTAR pages in a cache.
Usage: python3 tools/material-locations.py /path/to/cache
The cache may be empty. No network calls are needed at game runtime.
"""
import collections, csv, hashlib, io, json, math, pathlib, struct, subprocess, sys, zipfile

cache = pathlib.Path(sys.argv[1])
cache.mkdir(exist_ok=True, parents=True)
archive = cache / 'mrds.zip'
source = 'https://www.datacommons.psu.edu/download/canary/canary-downloads/other-minerals/mineral-resource-online-spatial-data-usgs/mineral-resource-occurrences/mineral-resources-data-system-mrds/mrds-csv.zip'
wells = 'https://gis.conservation.ca.gov/server/rest/services/WellSTAR/Wells/MapServer/0/query'
if not archive.exists():
    subprocess.run(['curl','-fsSL','--retry','3',source,'-o',str(archive)],check=True)
if hashlib.sha256(archive.read_bytes()).hexdigest() != '31be4baaa86b082787bc74989146183db21badf7157db39b3f0a6fe0b38a5477':
    raise ValueError('Unexpected MRDS snapshot')

# Bit positions are stable across catalog changes. Coordinates are rounded to
# ~110 m latitude. Combine co-located records, never jitter their locations.
ids = 'quartz sand clay granite feldspar diatomite gold silver copper oil brine salt borax pumice basalt obsidian peridot barite gypsum kaolin magnesite perlite bentonite molybdenite hematite'.split()
ids += ('garnet tourmaline diamond opal topaz turquoise amethyst sapphire ruby jade emerald '
        'lead zinc manganese tungsten chromium tin nickel platinum titanium cobalt graphite palladium iridium '
        'pyrite calcite malachite mica magnetite limestone fluorite sulfur marble sandstone coal').split()
minerals = set(ids) - {'oil','brine'}
ids += ('pottery lava ash hotwater pearl shell seasalt nodule amber resin rubber beeswax dinosaur ammonite '
        'woodfossil meteorite moonrock tektite neodymium dysprosium cerium lanthanum').split()
bits = {name:1<<i for i,name in enumerate(ids)}
terms = {k:k for k in minerals}
terms.update({'sand and gravel':'sand','halite':'salt','petroleum (oil)':'oil','kaolinite':'kaolin'})
terms.update({'ball clay':'pottery','petrified wood':'woodfossil','cerium':'cerium'})
sites = collections.defaultdict(int)
def add(lat,lon,mask):
    if mask and -85<lat<85 and -180<=lon<=180 and (lat or lon):
        sites[round(lat*1000),round(lon*1000)] |= mask

with zipfile.ZipFile(archive).open('mrds.csv') as raw:
    for row in csv.DictReader(io.TextIOWrapper(raw,encoding='latin1',newline='')):
        if row['oper_type'] in ('Processing Plant','Offshore') or not row['latitude'] or not row['longitude']:
            continue
        # Exact mineral/commodity terms, including associated quartz. Avoid
        # inferring species from elements, mine names or combined categories.
        words = {s.strip().lower() for field in ('commod1','commod2','commod3','ore','gangue') for s in row[field].split(',')}
        # Ruby silver can mean pyrargyrite. Require a ruby commodity
        # or a gemstone context rather than assigning it to silver mines.
        if 'ruby' in words and 'silver' in words and 'gemstone' not in words:
            words.discard('ruby')
        if 'geothermal' in words and 'hot spring' in row['site_name'].lower() and row['oper_type']!='Well':
            add(float(row['latitude']),float(row['longitude']),bits['hotwater'])
        if row['oper_type']=='Geothermal': continue
        mask = 0
        for word in words:
            if word in terms:
                mask |= bits[terms[word]]
        if 'lithium' in words and ('brine' in words or row['oper_type']=='Brine Operation'):
            mask |= bits['brine']
        add(float(row['latitude']),float(row['longitude']),mask)

offset = 0
while True:
    path = cache / ('ca%d.json'%offset)
    if not path.exists():
        subprocess.run(['curl','-fsSLG','--retry','3',wells,'--data-urlencode',
            "where=WellStatus='Active' AND WellType='OG' AND isConfidential='N'",
            '-d','outFields=Latitude,Longitude,FieldName&orderByFields=OBJECTID&f=json&returnGeometry=false&resultRecordCount=10000&resultOffset='+str(offset),
            '-o',str(path)],check=True)
    page = json.loads(path.read_text())
    for feature in page['features']:
        attrs = feature['attributes']
        if attrs['Latitude'] and attrs['Longitude']:
            add(attrs['Latitude'],attrs['Longitude'],bits['oil'])
    offset += len(page['features'])
    if not page.get('exceededTransferLimit'): break
    if not page['features']: raise ValueError('Incomplete WellSTAR response')


# Meteoritical Society catalog released by NASA, archived by TidyTuesday.
meteorites = cache / 'meteorites.csv'
if not meteorites.exists():
    subprocess.run(['curl','-fsSL','--retry','3',
        'https://raw.githubusercontent.com/rfordatascience/tidytuesday/main/data/2019/2019-06-11/meteorites.csv',
        '-o',str(meteorites)],check=True)
if hashlib.sha256(meteorites.read_bytes()).hexdigest()!='dea9a2f630c660d0d9d53cfbcb49eecb376bfe756199013c007d8846a540856b':
    raise ValueError('Unexpected meteorite snapshot')
with meteorites.open() as raw:
    for row in csv.DictReader(raw):
        if row['name_type']!='Valid' or row['lat'] in ('','NA') or row['long'] in ('','NA'): continue
        mask=bits['meteorite']
        if row['class'].startswith('Lunar'): mask |= bits['moonrock']
        add(float(row['lat']),float(row['long']),mask)

# Specific published localities beyond the catalogs. Source links are
# bundled with the map in src/materialSources.js. No country/biome defaults.
for name,lat,lon,items in [
    ('Kīlauea Iki lava lake',19.414,-155.247,'lava'),
    ('Keonehelelei ash beds',19.358,-155.365,'ash'),
    ('Mammoth Hot Springs',44.969,-110.706,'hotwater'),
    ('Mikimoto Pearl Island, Toba',34.4833,136.8468,'pearl'),
    ('Fort Matanzas beach',29.715,-81.234,'shell'),
    ('Guérande salt marshes',47.315,-2.453,'seasalt'),
    # Jenkyns 1970, PANGAEA 858460, nodule observations only (omit crusts).
    ('Monte Inici JENK1',38.013782,12.826494,'nodule'),
    ('Monte Arencio JENK6',37.625480,12.983288,'nodule'),
    ('Rocca Argenteria JENK8',37.870333,13.340833,'nodule'),
    ('Blåvandshuk beach',55.557,8.083,'amber'),
    ('Big Thicket Longleaf Pine Trail',30.4583,-94.3874,'resin'),
    ('Singapore Botanic Gardens, Tanglin',1.30794,103.81843,'rubber'),
    ('Laidlaw bee facility, Davis',38.53725,-121.78834,'beeswax'),
    ('Carnegie Quarry, Utah',40.441,-109.301,'dinosaur'),
    ('Monmouth Beach ammonite pavement',50.718,-2.947,'ammonite'),
    ('Crystal Forest, Arizona',34.86419,-109.79194,'woodfossil'),
    ('Peterborough, Victoria, E 17734',-38.6,142.867,'tektite'),
    ('Mountain Pass, MRDS 10212814',35.4786,-115.53218,'neodymium lanthanum cerium'),
    ('Wolverine, Browns Range',-18.85944,128.93972,'dysprosium'),
]:
    add(lat,lon,sum(bits[item] for item in items.split()))

if len(bits)!=len(ids) or len(ids)>96: raise ValueError('Invalid material index')
counts=collections.Counter()
out=pathlib.Path(__file__).resolve().parents[1]/'assets'/'material-sites-v2.bin'
# Self-describing bit order. Header length includes whitespace alignment.
header=' '.join(ids).encode('ascii')
header+=b' '*(-len(header)%4)
buf=bytearray(struct.pack('<I',len(header))+header)
for (lat,lon),mask in sorted(sites.items()):
    buf.extend(struct.pack('<ii',lat,lon))
    buf.extend(mask.to_bytes(12,'little'))
    while mask:
        bit=mask & -mask
        counts[ids[bit.bit_length()-1]]+=1
        mask^=bit
if len(counts)!=len(ids): raise ValueError(set(ids)-set(counts))
print(len(sites),len(ids),sum(counts.values()),dict(sorted(counts.items())),flush=True)
staged=out.with_suffix('.bin.partial')
staged.write_bytes(buf)
staged.replace(out)
