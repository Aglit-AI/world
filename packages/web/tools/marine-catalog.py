"""Run from project root with World-marine-data.zip depths.csv (see tools/ocean-habitats.md)."""
import collections, csv, gzip, io, json, sys, zipfile
from pathlib import Path
import bisect

archive = zipfile.ZipFile(sys.argv[1])
def rows(name):
    stream = csv.reader(io.TextIOWrapper(archive.open(name), encoding='utf8'))
    next(stream)
    return stream

def save(key, obj):
    data = json.dumps(obj, separators=(',', ':'), ensure_ascii=False).encode()
    Path('assets/species/sea-'+str(key)+'.bin').write_bytes(gzip.compress(data, 5, mtime=0))

# Conservative visual groups. Empty groups remain searchable and mapped.
def form(ph, cl, order, family):
    if ph == 'Porifera': return 'sponge'
    if order == 'Decapoda':
        if family in 'Palinuridae Nephropidae Scyllaridae'.split(): return 'lobster'
        if family in 'Penaeidae Palaemonidae Alpheidae Hippolytidae Pandalidae Crangonidae Lysmatidae'.split(): return 'shrimp'
        if family in 'Portunidae Xanthidae Cancridae Majidae Grapsidae Ocypodidae Inachidae Epialtidae Lithodidae Calappidae Varunidae Oregoniidae Pilumnidae'.split(): return 'crab'
    if cl == 'Teleostei':
        if family in ('Melanocetidae','Himantolophidae','Ceratiidae'): return 'angler'
        if order in ('Anguilliformes','Pleuronectiformes','Syngnathiformes','Lophiiformes','Tetraodontiformes'): return ''
        if family in ('Myctophidae','Gonostomatidae','Sternoptychidae'): return 'lantern'
        return 'fish'
    if cl == 'Elasmobranchii' and order in ('Lamniformes','Carcharhiniformes','Squaliformes'): return 'shark'
    if order in ('Laminariales','Fucales'): return 'kelp'
    if cl in ('Florideophyceae','Ulvophyceae','Phaeophyceae'): return 'lettuce'
    if order == 'Actiniaria': return 'anemone'
    if order == 'Scleractinia': return 'branch' if family in ('Acroporidae','Pocilloporidae') else 'plate'
    if cl == 'Octocorallia': return 'fan'
    if cl == 'Scyphozoa': return 'jelly'
    if cl == 'Bivalvia': return 'mussel' if family == 'Mytilidae' else 'bivalve'
    if cl == 'Gastropoda' and order not in ('Pteropoda','Nudibranchia','Cephalaspidea','Sacoglossa') and family not in ('Helicidae','Lymnaeidae','Planorbidae'): return 'snail'
    if cl == 'Polychaeta': return 'bristle'
    if cl == 'Echinoidea': return 'urchin'
    if cl == 'Asteroidea': return 'star'
    if cl == 'Holothuroidea': return 'cucumber'
    if order == 'Octopoda': return 'octopus'
    if order in ('Myopsida','Oegopsida'): return 'squid'
    return ''

def additional(k,ph,cl,order,family,name):
    # Sparse records without full higher taxonomy in this grid release.
    genus=name.split()[0]
    if k=='Viruses': return 'particle'
    if genus in ('Eustomias','Synodus'): return 'fish'
    if genus=='Carex': return 'grass'
    if genus=='Neoulrichia': return 'ostracod'
    if genus in ('Barthelona','Thaumasia'): return 'cell'
    if genus in ('Skolithos','Cornulites','Microconchus','Hamites'): return 'tubeFossil'
    if genus in ('Dickinsonia','Yilingia','Hallucigenia'): return 'imprint'
    if cl=='Malacostraca':
        if order=='Decapoda':
            if family in ('Paguridae','Diogenidae','Parapaguridae','Pylochelidae'): return 'hermit'
            if family in ('Munididae','Chirostylidae','Munidopsidae','Galatheidae'): return 'lobster'
            if family in 'Thoridae Axiidae Callianassidae Upogebiidae Callichiridae Sergestidae Pasiphaeidae Glyphocrangonidae Solenoceridae Processidae Sicyoniidae Penaeoidea'.split(): return 'shrimp'
            return 'crab'
        if order in ('Mysida','Euphausiacea','Stomatopoda','Lophogastrida'): return 'shrimp'
        return 'isopod' if order=='Isopoda' else 'amphipod'
    if cl=='Copepoda': return 'copepod'
    if cl=='Ostracoda': return 'ostracod'
    if cl=='Pycnogonida': return 'spider'
    if cl=='Thecostraca': return 'barnacle'
    if cl=='Hexapoda': return 'insect'
    if ph=='Arthropoda': return 'arthropod'
    if cl=='Teleostei':
        return {'Pleuronectiformes':'flatfish','Anguilliformes':'eel','Tetraodontiformes':'puffer','Syngnathiformes':'pipefish','Lophiiformes':'angler'}[order]
    if cl=='Elasmobranchii':
        return 'ray' if order in ('Rajiformes','Myliobatiformes','Rhinopristiformes','Torpediniformes','Squatiniformes') else 'shark'
    if cl=='Aves': return 'bird'
    if cl=='Mammalia':
        if order=='Cetartiodactyla': return 'whale' if family in ('Balaenidae','Balaenopteridae','Eschrichtiidae') else 'dolphin'
        if order=='Sirenia': return 'sirenian'
        if family in ('Otariidae','Phocidae','Odobenidae'): return 'seal'
        return 'mammal'
    if cl in ('Myxini','Petromyzonti','Leptocardii'): return 'eel'
    if cl=='Ascidiacea': return 'tunicate'
    if cl in ('Thaliacea','Appendicularia'): return 'salp'
    if order=='Testudines': return 'turtle'
    if order=='Squamata' and family not in ('Varanidae','Scincidae','Mosasauridae'): return 'snake'
    if cl=='Crocodylia' or order in ('Sauria','Squamata','Plesiosauria'): return 'reptile'
    if cl=='Amphibia': return 'frog'
    if cl=='Hyolitha': return 'tusk'
    if ph in ('Loricifera','Priapulida','Nematomorpha','Orthonectida'): return 'thread'
    if ph in ('Cycliophora','Phoronida'): return 'hydroid'
    if ph=='Placozoa': return 'ribbon'
    if ph=='Chordata': return 'fish' if cl in ('Holocephali','Chondrostei','Holostei','Coelacanthi','Cladistii') else 'range'
    if ph=='Foraminifera': return 'foram'
    if ph in ('Bryozoa','Entoprocta'): return 'colony'
    if cl=='Ophiuroidea': return 'brittle'
    if cl=='Crinoidea': return 'crinoid'
    if ph=='Echinodermata': return 'star'
    if cl=='Gastropoda': return 'pteropod' if order=='Pteropoda' else 'slug' if order else 'snail'
    if cl=='Polyplacophora': return 'chiton'
    if cl=='Scaphopoda': return 'tusk'
    if cl=='Cephalopoda':
        if order in ('Sepiida','Sepiolida','Idiosepida'): return 'cuttle'
        if order in ('Bathyteuthida','Spirulida'): return 'squid'
        return 'nautilus' if order in ('Nautilida','Ceratitida') else 'tusk'
    if ph=='Brachiopoda': return 'bivalve'
    if ph=='Mollusca': return 'bristle'
    if cl=='Hexacorallia': return 'deepfan' if order=='Antipatharia' else 'anemone'
    if cl=='Hydrozoa': return 'hydroid'
    if cl=='Rugosa': return 'tusk'
    if cl=='Myxozoa': return 'cell'
    if ph=='Ctenophora': return 'comb'
    if ph=='Cnidaria': return 'jelly'
    if ph=='Platyhelminthes': return 'ribbon'
    if ph=='Tardigrada': return 'bear'
    if ph in ('Annelida','Nematoda','Nemertea','Xenacoelomorpha','Kinorhyncha','Gastrotricha','Hemichordata','Rotifera','Acanthocephala','Dicyemida','Chaetognatha','Gnathostomulida'): return 'thread'
    if ph=='Radiozoa': return 'radiolarian'
    if cl=='Bacillariophyceae': return 'diatom'
    if ph=='Ciliophora': return 'ciliate'
    if k in ('Archaea','Bacteria'): return 'microbe'
    if k=='Fungi': return 'hypha'
    if ph=='Tracheophyta': return 'grass' if family in ('Zosteraceae','Cymodoceaceae','Posidoniaceae') else 'vascular'
    if ph=='Rhodophyta': return 'lettuce'
    if k in ('Chromista','Protozoa','Plantae'): return 'cell'
    return 'range'

# Depth and marine status come from a separate dated occurrence export.
with open(sys.argv[2]) as stream:
    depth={int(a):[int(n),int(lo or 0),int(hi or 0)] for a,records,n,lo,hi in list(csv.reader(stream))[1:]}
fish = {int(a):(int(i),n) for i,s,n,a,status in rows('fish-crosswalk.csv') if a and status=='Matched'}
book, indices, refs = [], {}, [{} for _ in range(128)]
groups = collections.Counter()
for raw in sorted(rows('marine.csv'), key=lambda r:r[1].lower()):
    a,name,k,ph,cl,order,family,n,_ = raw
    a=int(a)
    shape=form(ph,cl,order,family)
    shape=shape or additional(k,ph,cl,order,family,name)
    groups[shape]+=1
    refs[a%128][a]=len(book)
    # Historical-only reports and unconfirmed marine status are guide-only.
    observed=depth.get(a)
    group=shape if observed is not None else ''
    if observed and observed[0]>=5:
        # Bucket by depth for cheap candidate filtering before reading names.
        bands=[10,30,60,100,200,400,800,1500,3000,5000,7000]
        group+=':'+str(bisect.bisect_left(bands,observed[1]))+':'+str(bisect.bisect_left(bands,observed[2]))
    indices[a]=(len(book),group)
    book.append([name,a,k,ph,cl,order,family,shape,int(n),*fish.get(a,(None,None)),observed])
for i,ref in enumerate(refs): save('ref-'+str(i),ref)
for i in range(0,len(book),512): save(i//512,book[i:i+512])
save('index',[len(book),[r[0].lower() for r in book[::512]]])
print(groups,flush=True)
print('marine',sum(r[11]!=None for r in book),'depth',sum(bool(r[11] and r[11][0]>=5) for r in book),flush=True)
tiles=[{} for _ in range(512)]
duplicates = {s for s,n in collections.Counter(r[0] for r in book).items() if n>1}
aliases=collections.defaultdict(list)
for a,lat,lon,n in rows('distribution.csv'):
    tile=int(float(lat)+90)*360+int(float(lon)+180)
    idx,shape=indices[int(a)]
    if book[idx][0] in duplicates: aliases[a].append(tile)
    tiles[tile%512].setdefault(tile,{}).setdefault(shape,[]).append(idx)
save('aliases',aliases)
for i,page in enumerate(tiles):
    for cell in page.values():
        for entries in cell.values(): entries.sort()
    save('cell-'+str(i),page)
