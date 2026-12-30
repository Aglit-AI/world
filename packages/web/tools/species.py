"""Offline catalogue compiler. Python 3.9+. Build into a new directory."""
import csv, gzip, hashlib, json, re, sqlite3, sys, unicodedata
from pathlib import Path

def encode(value):
    return json.dumps(value,ensure_ascii=False,separators=(',',':'))
def slug(name):
    return re.sub('[^a-z0-9]+','-',unicodedata.normalize('NFKD',name).encode('ascii','ignore').decode().lower()).strip('-')
def plant_rows(path):
    with gzip.open(path,'rt',encoding='utf8') as f:
        for r in csv.DictReader(f,delimiter='\t'):
            tid='wcvp:'+r['wcvp_plant_name_id']
            regions=dict(zip(r['native_region_codes'].split(','),r['native_regions'].split('|')))
            yield tid,r,regions

def ingest(db,book,kew,trees):
    db.executemany('INSERT INTO source VALUES (?,?,?,?)',[
      ('kew','Govaerts (ed.), World Checklist of Vascular Plants, Kew, June 2026. Accepted names, life forms, biomes and selected native ranges.','https://doi.org/10.34885/egs6-cp24','CC BY 3.0 https://creativecommons.org/licenses/by/3.0/'),
      ('inat','iNaturalist taxonomy, common names and aggregate research-grade counts filtered by checklist','https://www.inaturalist.org/','No observation media or coordinates'),
      ('avonet','Tobias et al. (2022), AVONET v7, bird measurements and habitats','https://doi.org/10.6084/m9.figshare.16586228.v7','CC BY 4.0'),
      ('elton','Wilman et al. (2014), EltonTraits 1.0, diet, foraging and mass','https://doi.org/10.6084/m9.figshare.3559887.v1','CC BY 4.0'),
      ('usda','USDA PLANTS habit and life cycle','https://zenodo.org/records/13318026','USDA PLANTS'),
      ('campus','UC Berkeley tree inventory via Berkleaf','https://berkleaf.com/about/','Private reference only. No CDN export.'),
      ('stanford','Stanford campus working plant list','https://hcp.stanford.edu/plant_species.pdf','Checklist only'),
      ('nps','National Park Service, Golden Gate','https://irma.nps.gov/NPSpecies/','Checklist only')])
    regions={}
    for tid,r,links in plant_rows(kew):
        for code,label in links.items():
            if code not in regions:
                regions[code]=label
                db.execute('INSERT INTO botanical_region VALUES (?,?)',(code,label))
            if regions[code]!=label: raise ValueError(code)
        traits=encode({'form':r['lifeform'],'climate':r['biome']})
        db.execute('INSERT INTO taxon VALUES (?,?,?,?,?,?,?,?,?,?,?)',
            (tid,r['scientific_name'],'plant','Plantae',r['family'],'','range','kew',traits,r['powo_id'] or None,r['ipni_id'] or None))
        db.executemany('INSERT INTO native_range VALUES (?,?,?)',((c,tid,'kew') for c in links))
    codes={v:k for k,v in regions.items()}
    cities=[]
    for label,lat,lon,km,region in book['cities']:
        code=slug(label)
        if not code: raise ValueError(label)
        cities.append(code)
        db.execute('INSERT INTO area VALUES (?,?,?,?,?,?)',(code,label,lat,lon,km,codes[region]))
    for num,sci,en,es,kind,group,family,order,sites,traits in book['species']:
        tid='inat:'+str(num)
        db.execute('INSERT INTO taxon VALUES (?,?,?,?,?,?,?,?,?,?,?)',(tid,sci,kind,group,family,order,'nearby','inat',encode(traits),None,None))
        note=book['notes'].get(sci)
        for lang,label in [('en',en),('es',es)]:
            if label: db.execute('INSERT INTO name VALUES (?,?,?)',(tid,lang,label))
            if note and note.get(lang): db.execute('INSERT INTO field_note VALUES (?,?,?,?,?,?)',(tid,lang,'SF Bay',*note[lang],note['source']))
        for i,n,scope,place,status in sites:
            db.execute('INSERT INTO occurrence VALUES (?,?,?,?,?,?,?,?)',(cities[i],tid,n,scope,place,status,book['date'],'inat'))
            if kind=='plant':
                db.execute('INSERT OR IGNORE INTO native_range VALUES (?,?,?)',(codes[book['cities'][i][4]],tid,'kew'))
    if trees:
        survey=json.loads(trees.read_text())
        for num,idx,x,y,loc in survey['trees']:
            lat=survey['origin'][0]+x
            lon=survey['origin'][1]+y
            botanical,label=survey['taxa'][idx]
            db.execute("""INSERT INTO specimen(id,source_id,taxon,botanical,vernacular,site,lat_e6,lon_e6,cell)
                    VALUES (?, 'campus',(SELECT id FROM taxon WHERE scientific=?),?,?,?,?,?,?)""",
                    ('campus:'+str(num),botanical,botanical,label,survey['sites'][loc],lat,lon,f'{lat//1000}/{lon//1000}'))
    for key,label,breed,h in [('stray_0','Kaya','Australian Shepherd',52),('campus_milly','Milly','Chihuahua',19),
            ('campus_buddy','Buddy','Golden Retriever',55),('campus_journey','Journey','Golden Retriever',58),('campus_george','George','Bulldog',37)]:
        db.execute('INSERT INTO individual VALUES (?,NULL,?,?,?,?,?)',(key,label,breed,h/100,'illustrated withers',key))

def regional_checklists(db):
    # Greater Cairo, Line 3 Phase 3 ESIA, p. 120. Match only exact binomials.
    db.execute("INSERT INTO source VALUES (?,?,?,?)",(
        'cairo-metro','Cairo Metro Line 3, Phase 3, Environmental and Social Impact Assessment, p. 120',
        'https://www.eib.org/attachments/registers/47052553.pdf#page=130',
        'Species presence facts only. No observation counts or individual coordinates.'))
    for name in ('Passer domesticus','Falco tinnunculus','Ceryle rudis','Carduelis carduelis','Elanus caeruleus'):
        db.execute("""INSERT INTO area_checklist SELECT 'cairo',id,'cairo-metro' FROM taxon
            WHERE scientific=? AND evidence='nearby' AND kind='bird'
              AND EXISTS(SELECT 1 FROM area WHERE id='cairo')""",(name,))

def ingest_activity(db):
    # Offline input, independent of the language of either the guide or source.
    with gzip.open(Path(__file__).with_name('activity.json.gz'),'rt',encoding='utf8') as f:
        data=json.load(f)
    db.executemany('INSERT INTO source VALUES (?,?,?,?)',data['sources'])
    for num,source,value in data['schedule']:
        fields=[value,None,None,None] if isinstance(value,str) else [None,*value]
        db.execute('INSERT INTO diel_evidence VALUES (?,?,?,?,?,?)',('inat:'+str(num),source,*fields))
    for area,rows in data['season'].items():
        for num,*counts in rows:
            starts={12:range(1,13),4:(12,3,6,9)}[len(counts)]
            db.executemany('INSERT INTO seasonal_count VALUES (?,?,?,?,?,?,?,?)',
                ((area,'inat:'+str(num),'inat-calendar',2016,2025,m,12//len(counts),n)
                 for m,n in zip(starts,counts)))

def calendars(db):
    # Relative game weights at day, twilight and night. They are not field rates.
    curves={'D':[100,25,0],'nonN':[100,40,0],'N':[0,56,100],
            'DT':[90,100,0],'TN':[0,100,82],'T+':[45,100,44],
            'DTN':[100,100,100],'T':[8,100,8],'DN':[100,40,100]}
    groups={}
    for tid,source,pattern,d,t,n in db.execute('SELECT * FROM diel_evidence'):
        num=int(tid.split(':')[1])
        group=groups.setdefault(num,{})
        if pattern is None:
            if d+t+n>=60:
                # We only use a modest global adjustment. Trap exposure, habitat
                # and the lengths of the light periods vary across study sites.
                top=max(d,t,n)
                group['camera']=[100*x/top for x in (d,t,n)]
        elif source.startswith('guide-'):group['reviewed']=curves[pattern]
        else:group['base']=curves[pattern]
    rhythm={}
    for num,g in groups.items():
        w=g.get('base')
        if 'camera' in g:
            w=[round(.72*a+.28*b) for a,b in zip(w or [60]*3,g['camera'])]
        if 'reviewed' in g:w=g['reviewed']
        if w:rhythm[num]=w
    profiles={}
    for (key,) in db.execute('SELECT id FROM area'):
        rows={}
        for tid,month,span,count in db.execute("""SELECT taxon,start_month,span,reports FROM seasonal_count
              WHERE area=? AND source_id='inat-calendar' AND first_year=2016 AND last_year=2025""",(key,)):
            index=month-1 if span==1 else (month%12)//3
            rows.setdefault(int(tid.split(':')[1]),[None]*(12//span))[index]=count
        if not rows:continue
        if len(set(map(len,rows.values())))!=1 or any(None in v for v in rows.values()):
            raise ValueError('Incomplete seasonal evidence for '+key)
        # Use the local reporting mix as a rough effort correction. A sparse
        # survey or species falls back to neutral. Never infer absence from zero.
        totals=[sum(col) for col in zip(*rows.values())]
        if len(rows)<8 or min(totals)<15 or sum(totals)<240:continue
        shares=[x/sum(totals) for x in totals]
        for num,v in rows.items():
            total=sum(v)
            if total<max(24,5*len(v)):continue
            prior=3*len(v)
            profiles[key,num]=[max(10,min(240,round(100*(n+prior*s)/((total+prior)*s))))
                               for n,s in zip(v,shares)]
    return rhythm,profiles

def wildlife_pages(folder,emit,calendar):
    """Both directions of the same occurrence relation. Only public aggregate records."""
    load=lambda name:json.loads((folder/name).read_text(encoding='utf8'))
    rhythms,seasons=calendar
    index=load('index.json')
    cities=[[] for _ in index['cities']]
    buckets=[[] for _ in range(64)]
    keys={}
    details={}
    # Small hand-authored species index for the Journal. Keys are scientific names.
    known=set('Acridotheres tristis|Aphelocoma californica|Aphelocoma woodhouseii|Colias eurytheme|Columba livia|Columba palumbus|Corvus brachyrhynchos|Corvus corone|Corvus macrorhynchos|Corvus orru|Danaus plexippus|Erithacus rubecula|Falco peregrinus|Gonepteryx rhamni|Junco hyemalis|Melospiza melodia|Oryctolagus cuniculus|Parus major|Passer domesticus|Passer montanus|Pieris brassicae|Pieris rapae|Poecile atricapillus|Poecile rufescens|Sciurus carolinensis|Sciurus griseus|Sciurus niger|Sialia mexicana|Sialia sialis|Spinus psaltria|Sturnus vulgaris|Sylvilagus audubonii|Sylvilagus bachmani|Sylvilagus floridanus|Turdus merula|Turdus migratorius|Vanessa atalanta|Vanessa cardui|Zenaida macroura|Zonotrichia capensis|Zosterops japonicus'.split('|'))
    for n in range(len(index['pages']['all'])):
        english=load(f'all-{n}-en.json')
        spanish=load(f'all-{n}-es.json')
        if len(english)!=len(spanish):raise ValueError("Incomplete wildlife locale")
        for base,other in zip(english,spanish):
            i,sci,en,kind,cl,family,order,offset=base
            if other[0]!=i: raise ValueError('Locale mismatch')
            if kind=='plant': continue
            page=offset//80
            if page not in details:details[page]=load(f'd{page}.json')
            key,sites,traits,_=details[page][offset%80]
            if key!=i or not sites:raise ValueError('Missing distribution for '+sci)
            es=other[2] if other[2]!=en else ''
            buckets[i%64].append([i,sci,en,es,kind,cl,family,order,sites,traits])
            if sci in known:keys[sci]=i
            for site,reports,_ in sites:
                # Small, area-specific candidate list. Fetch the selected traits only.
                cities[site].append([i,sci,cl,family,order,traits.get('habitat',''),traits.get('activity',[]),reports,
                    rhythms.get(i),seasons.get((index['keys'][site],i))])
    for k,rows in zip(index['keys'],cities):emit('habitat-'+k+'.json',rows)
    for n,rows in enumerate(buckets):emit(f'animal-{n}.json',rows)
    emit('animal-keys.json',keys)

def publish(db,folder,date):
    # Release paths inherit World's existing immutable /r/<client>/ address.
    # Only these whitelisted projections leave the authoring database.
    folder.mkdir()
    chunks=[]
    locators=[]
    def emit(name,doc):
        data=encode(doc).encode()
        if len(data)>160*1024: raise ValueError(f'Oversize page {name}')
        (folder/name).write_bytes(data)
        chunks.append((name,hashlib.sha256(data).hexdigest(),len(data)))
    cities=list(db.execute('SELECT a.id,a.label,a.lat,a.lon,a.radius_km,r.name FROM area a JOIN botanical_region r ON a.region=r.code ORDER BY a.label'))
    city={a[0]:i for i,a in enumerate(cities)}
    rows={c:[] for c in city}
    obs={}
    for area,tid,n,scope in db.execute('SELECT area,taxon,reports,scope FROM occurrence WHERE snapshot=? ORDER BY reports DESC,area',(date,)):
        obs.setdefault(tid,[]).append([city[area],n,scope])
    for area,tid,source in db.execute("SELECT area,taxon,source_id FROM area_checklist ORDER BY area,taxon,source_id"):
        sites=obs.setdefault(tid,[])
        if not any(site[0]==city[area] for site in sites):
            sites.append([city[area],None,source])
    for lang in ('en','es'):
        notes={tid:[a,b,url] for tid,a,b,url in db.execute("SELECT taxon,identification,habitat,source_url FROM field_note WHERE scope='SF Bay' AND locale=?",(lang,))}
        emit('notes-'+lang+'.json',notes)
    groups={}
    all_rows=[]
    detail=[]
    def flush():
        if not detail:return
        page=(len(all_rows)-1)//80
        emit(f'd{page}.json',detail)
        detail.clear()
    for tid,sci,en,es,kind,cl,fam,order,traits,hasnote in db.execute("""
        SELECT t.id,scientific,e.label,s.label,kind,class_name,family,order_name,traits_json,
        EXISTS(SELECT 1 FROM field_note n WHERE n.taxon=t.id)
        FROM taxon t LEFT JOIN name e ON t.id=e.taxon AND e.locale='en'
        LEFT JOIN name s ON t.id=s.taxon AND s.locale='es'
        WHERE evidence='nearby' ORDER BY scientific"""):
        n=len(all_rows)
        num=int(tid.split(':')[1])
        locators.append((tid,f'd{n//80}.json',n%80))
        detail.append([num,obs[tid],json.loads(traits),hasnote])
        row=[num,sci,en or '',es or '',kind,cl,fam,order,n]
        all_rows.append(row)
        for i,_,_ in obs[tid]: rows[cities[i][0]].append(row)
        if len(detail)==80:flush()
    flush()
    def pages(key,data):
        counts=[]
        for pg,start in enumerate(range(0,len(data),800)):
            chunk=data[start:start+800]
            counts.append(len(chunk))
            for lang in ('en','es'):
                emit(f'{key}-{pg}-{lang}.json',[[i,sci,(es if lang=='es' else '') or en,kind,cl,fam,order,n] for i,sci,en,es,kind,cl,fam,order,n in chunk])
        return counts
    groups['all']=pages('all',all_rows)
    for key,items in rows.items():groups[key]=pages(key,items)
    regions=dict(db.execute('SELECT code,name FROM botanical_region ORDER BY name'))
    # A range-only plant carries no observation count, city assignment or translation by inference.
    for code in regions:
        key='flora-'+code
        counts=[]
        query=db.execute("""SELECT t.id,scientific,family,traits_json,powo FROM native_range r
          JOIN taxon t ON r.taxon=t.id WHERE r.region=? AND evidence='range' ORDER BY scientific""",(code,))
        while True:
            part=query.fetchmany(960)
            if not part:break
            emit(f'{key}-{len(counts)}.json',[[tid,sci,fam,json.loads(traits),powo] for tid,sci,fam,traits,powo in part])
            counts.append(len(part))
        groups[key]=counts
    emit('index.json',dict(version=1,date=date,cities=[a[1:] for a in cities],keys=list(city),regions=regions,pages=groups))
    wildlife_pages(folder,emit,calendars(db))
    from biogeography import atlas_pages
    atlas_pages(folder,emit)
    rev=hashlib.sha256(encode(chunks).encode()).hexdigest()[:20]
    db.execute('INSERT INTO release VALUES (?,?,1)',(rev,date))
    db.executemany('INSERT INTO chunk VALUES (?,?,?,?)',((rev,*r) for r in chunks))
    db.executemany('INSERT INTO detail_page VALUES (?,?,?,?)',((rev,*r) for r in locators))
    print(rev,'files',len(chunks),'bytes',sum(r[2] for r in chunks),'largest',max(r[2] for r in chunks),flush=True)
    return rev

if __name__=='__main__':
    target,book,kew=map(Path,sys.argv[1:4])
    target.mkdir()
    db=sqlite3.connect(str(target/'species.sqlite'))
    db.executescript(Path(__file__).with_suffix('.sql').read_text())
    data=json.loads(book.read_text())
    with db:
        ingest(db,data,kew,Path(sys.argv[4]) if len(sys.argv)>4 else None)
        regional_checklists(db)
        ingest_activity(db)
        print('taxa by evidence',list(db.execute('SELECT evidence,count(*) FROM taxon GROUP BY evidence')),flush=True)
        publish(db,target/'species',data['date'])
    db.close()
