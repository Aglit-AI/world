"""Build a small ODbL campus extract from a local OSM API 0.6 map.json export.
Bounds -122.2635,37.869,-122.254,37.876. No live map API requests during play.
"""
from pathlib import Path
import json,math,sys
out=Path(__file__).resolve().parents[1]/'src'/'worlds'/'earth'/'districts'
items=json.load(open(sys.argv[1]))['elements']
nodes={i['id']:[round((i['lon']+122.257832)*87990,1),round((37.87206-i['lat'])*110995,1)] for i in items if i['type']=='node'}
ways={i['id']:i for i in items if i['type']=='way'}
def rings(members):
    lines=[ways[m['ref']]['nodes'][:] for m in members if m['ref'] in ways]
    while lines:
        a=lines.pop()
        while a[-1]!=a[0]:
            for k,b in enumerate(lines):
                if b[-1]==a[-1]: b.reverse()
                if b[0]==a[-1]:
                    a.extend(b[1:]);lines.pop(k);break
            else:break
        if a[-1]==a[0] and len(a)>=4: yield [nodes[x] for x in a[:-1]]
def inside(p,r):
    x,y=p
    return sum((b>y)!=(d>y) and x<(c-a)*(y-b)/(d-b)+a for (a,b),(c,d) in zip(r,r[1:]+r[:1]))%2
def num(t,k):
    try:return float(t.get(k,'').split(';')[0].split(' ')[0])
    except ValueError:return 0
B=[];P=[];T=[];E=[];skip=set()
def building(t,r,holes):
    x,z=[round((min(a)+max(a))/2,1) for a in zip(*r)]
    if not (-495<x<335 and -435<z<345) or num(t,'layer')<0 or t.get('location')=='underground' or t['building'] in ('roof','no'):return
    if num(t,'ele'): E.append([x,z,num(t,'ele')])
    B.append([x,z,t.get('name',''),num(t,'height'),num(t,'building:levels'),t['building'],num(t,'start_date'),r,holes])
for i in items:
    t=i.get('tags',{})
    if i['type']=='relation' and 'building'in t:
        outer=list(rings([m for m in i['members'] if m['role']=='outer']))
        inner=list(rings([m for m in i['members'] if m['role']=='inner']))
        for r in outer:building(t,r,[h for h in inner if inside(h[0],r)])
        if outer:skip.update(m['ref'] for m in i['members'])
    if i['type']=='node' and t.get('natural')=='tree':T.append(nodes[i['id']])
for j,i in ways.items():
    t=i.get('tags',{});r=[nodes[n] for n in i['nodes']]
    if j not in skip and 'building'in t and r[0]==r[-1]:building(t,r[:-1],[])
    h=t.get('highway')
    if (h or t.get('waterway')=='stream') and num(t,'layer')>=0 and t.get('area')!='yes' and not t.get('tunnel'):
        w=0 if not h else 12 if h in ['primary','secondary','tertiary'] else 6 if h in ['residential','service','unclassified'] else 3.4 if h in ['pedestrian','cycleway'] else 2.1
        P.append([w,r])
data={'source':'© OpenStreetMap contributors, ODbL 1.0 · https://www.openstreetmap.org/copyright','buildings':B,'paths':P,'trees':T,'elevations':E}
(out/'campus.json').write_text(json.dumps(data,separators=(',',':'),ensure_ascii=False)+'\n')
print(len(B),len(P),len(T),len(E),sum(bool(b[4]) for b in B))
for b in B:
    if any(s in b[2] for s in ('Evans','Doe Memorial','Dwinelle','Campanile','Pimentel','Soda','Wheeler','South Hall')):print(b[:7],len(b[7]),len(b[8]))

# Public destinations. Do not include unlabelled nodes or private addresses.
places=[]
for item in items:
    if item['type']!='node': continue
    t=item.get('tags',{})
    if not t.get('name') or t.get('access')=='private': continue
    if not any(k in t for k in ('amenity','tourism','historic','shop','leisure','public_transport','natural','barrier','man_made')): continue
    x,z=nodes[item['id']]
    if not (-495<x<325 and -430<z<340): continue
    point=[t['name'],x,z]
    if t.get('amenity') in ('restaurant','fast_food','cafe','ice_cream','food_court'):
        # Public storefront fields only. Dish lists are separate, on-demand data.
        listing={'node':item['id'],'amenity':t['amenity']}
        for field in ('number','street','city','postcode'):
            value=t.get('addr:'+('housenumber' if field=='number' else field))
            if value: listing[field]=value
        for field,key in [('cuisine','cuisine'),('hours','opening_hours'),('website','website'),('phone','phone'),('yelp','yelp')]:
            value=t.get(key) or t.get('contact:'+key)
            if value: listing[field]=value
        point.append(listing)
    places.append(point)
(out/'places.json').write_text(json.dumps(places,ensure_ascii=False,separators=(',',':'))+'\n')
