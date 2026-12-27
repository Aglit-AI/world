"""Pack Natural Earth 1:10m marine regions and lakes into local map pages."""
import json, subprocess, math
from pathlib import Path
def simplify(points,tol):
    a,b=points[0],points[-1]
    x,y=b[0]-a[0],b[1]-a[1]
    d=x*x+y*y or 1
    best=tol*tol
    cut=None
    for i,(u,v) in enumerate(points):
        u-=a[0];v-=a[1]
        t=max(0,min(1,(x*u+y*v)/d))
        r=(u-x*t)**2+(v-y*t)**2
        if r>best:best=r;cut=i
    if cut:return simplify(points[:cut+1],tol)[:-1]+simplify(points[cut:],tol)
    return [a,b]

for layer in ['geography_marine_polys','lakes']:
    url='https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_'+layer+'.geojson'
    features=json.loads(subprocess.check_output(['curl','-fsSL','--retry','2',url]))['features']
    pages={}
    for f in features:
        p=f['properties'];g=f['geometry']
        name=(p.get('name') if layer=='lakes' else p.get('name_en')) or p.get('name') or p.get('name_en')
        if not name or not g:continue
        kind=p['featurecla'].lower()
        if layer!='lakes' and any(k in kind for k in ['ridge','trench','basin','rise','bank','plateau']): continue
        polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
        for poly in polys:
            pts=poly[0]
            xs,ys=zip(*pts);l,r,b,t=min(xs),max(xs),min(ys),max(ys)
            rings=[]
            for ring in poly:
                pts=simplify(ring,min(.04,max(r-l,t-b)*.004))
                if len(pts)>=4:rings.append([round(v,4) for point in pts[:-1] for v in point])
            if not rings:continue
            entry=[name,kind,round(l,4),round(b,4),round(r,4),round(t,4),rings]
            if layer=='lakes':
                for i in range(math.floor(l/30),math.floor(r/30)+1):
                    for j in range(math.floor(b/30),math.floor(t/30)+1):
                        pages.setdefault('lakes-'+str(i+6)+'-'+str(j+3),[]).append(entry)
            else:pages.setdefault('marine',[]).append(entry)
    folder=Path('assets/species/water');folder.mkdir(exist_ok=True)
    if layer=='lakes':
        for i in range(12):
            for j in range(6):
                pages.setdefault(f'lakes-{i}-{j}',[])
    for key,rows in pages.items():
        rows.sort(key=lambda r:(r[4]-r[2])*(r[5]-r[3]))
        (folder/(key+'.json')).write_text(json.dumps(rows,ensure_ascii=False,separators=(',',':')))
    print(layer,len(pages),len(features),set(r[1] for rows in pages.values() for r in rows))
