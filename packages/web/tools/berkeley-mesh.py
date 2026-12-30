"""Reconstruct roofs from measured 3D returns. OSM provides clipping rings, street centerlines and labels only."""
import json,sys,base64,math
from pathlib import Path
import numpy as np
from scipy import ndimage as nd
from scipy.spatial import Delaunay,cKDTree
import shapely as sh
out=Path(__file__).resolve().parents[1]/'src'/'worlds'/'earth'/'districts'
a=np.load(sys.argv[1],mmap_mode='r')
data=json.loads((out/'campus.json').read_text())
terrain=np.full((161,171),np.inf,dtype='f')
surf=np.zeros((801,851),'f')
def grid(v,step=1):
    return (np.rint((v[:,1]+445)/step).astype(int),np.rint((v[:,0]+510)/step).astype(int))
for i in range(0,len(a),500000):
    v=a[i:i+500000];v=v[v[:,0]<340]
    g=v[v[:,3]==2]
    np.minimum.at(terrain,grid(g,5),g[:,2])
    g=v[v[:,3]==1];np.maximum.at(surf,grid(g),g[:,2])
def fill(m,void):
    return m[tuple(nd.distance_transform_edt(void,return_distances=False,return_indices=True))]
terrain=nd.gaussian_filter(nd.median_filter(fill(terrain,~np.isfinite(terrain)),3),1.2)
def floor(x,z):
    return float(terrain[round((z+445)/5),round((x+510)/5)])
surf=nd.median_filter(fill(surf,surf==0),3)
mask=np.zeros_like(surf,bool);buildings=[]
for x,z,name,_,_,kind,_,r,holes in data['buildings']:
    poly=sh.Polygon(r,holes)
    if not poly.is_valid:poly=poly.buffer(0)
    if poly.geom_type!='Polygon' or poly.area<20:continue
    u,v,w,h=poly.bounds
    if u<-505 or v<-440 or w>338 or h>350:continue
    zz,xx=np.mgrid[int(v)-2:int(h)+3,int(u)-2:int(w)+3]
    mask[zz+445,xx+510]|=sh.contains_xy(poly.buffer(2),xx,zz)
    valid=sh.contains_xy(poly.buffer(-.9),xx,zz)
    px,pz=xx[valid],zz[valid];py=surf[pz+445,px+510];base=floor(x,z)
    ok=(py>base+2.5)&(py<base+125)
    if ok.sum()<9:continue
    px,pz,py=px[ok],pz[ok],py[ok]
    low,mid,top=np.percentile(py,[12,50,99.5])
    # Estimate the outer envelope separately from rooftop machinery and spires.
    edge=sh.distance(poly.boundary,sh.points(px,pz))<2.6
    eave=float(np.percentile(py[edge],35) if edge.any() else low)
    # High slender objects: infer a crown from the measured taper. No names
    # or landmark coordinates enter the classifier or the mesh construction.
    tall=(top-base)>4*math.sqrt(poly.area) and (top-base)>25
    profile=None
    if tall:
        b=a[(abs(a[:,0]-x)<(w-u)/2)&(abs(a[:,1]-z)<(h-v)/2)&(a[:,3]==1)]
        top=float(np.percentile(b[:,2],99.95))
        eave=float(np.percentile(py,10))
        b=b[b[:,3]==1]
        if len(b)>100:
            levels=np.arange(base+2,top,1.)
            density=np.histogram(b[:,2],np.r_[levels,levels[-1]+1])[0]
            cut=int(.55*len(levels))
            ledge=cut+np.argmax(nd.gaussian_filter1d(density.astype(float),1)[cut:])
            eave=float(levels[ledge]+.5)
            tip=b[b[:,2]>top-2,:2]
            apex=np.median(tip,axis=0) if len(tip) else [x,z]
            if top>eave+4:
                # Estimate the highest band of openings from discontinuities in the wall returns.
                threshold=np.median(density[2:cut])*1.5
                bands=np.where(nd.gaussian_filter1d(density.astype(float),1)[cut:ledge]>threshold)[0]
                split=float(levels[cut+bands[0]]) if len(bands) else eave-5
                profile=[round(float(apex[0]),2),round(float(top-96),2),round(float(apex[1]),2),round(split-96,2)]
    pitched=np.percentile(py,85)-eave>2 and np.percentile(py,85)-mid>.8
    spacing=1 if tall else 2 if pitched or poly.area<1000 else 3
    interp=cKDTree(np.c_[px,pz])
    vec=[];edges=[]
    for loop in [poly.exterior,*poly.interiors]:
        line=np.array(loop.coords)[:-1]
        for p,q in zip(line,np.roll(line,-1,axis=0)):
            n=max(1,math.ceil(np.linalg.norm(p-q)/spacing))
            run=np.linspace(p,q,n,endpoint=False);vec.extend(run)
            edges.append([len(vec)-n,n])
    use=(px%spacing==0)&(pz%spacing==0)
    vec=np.array(vec+list(np.c_[px[use],pz[use]]))
    ys=np.median(py[interp.query(vec,k=3)[1]],axis=1)
    ys=np.clip(ys,max(base+3,eave-4),top)
    if tall:ys[np.argmin(np.linalg.norm(vec-[x,z],axis=1))]=top
    if profile:ys[:sum(n for _,n in edges)]=eave
    points=np.c_[vec[:,0],ys-96,vec[:,1]]
    faces=Delaunay(vec).simplices
    faces=faces[sh.contains_xy(poly,*vec[faces].mean(axis=1).T)]
    rim=[];k=0
    for loop in [poly.exterior,*poly.interiors]:
        n=len(loop.coords)-1;wall=[]
        for start,num in edges[k:k+n]:wall.append([*points[start,[0,2]],np.median(ys[start:start+num])-96])
        k+=n;rim.append(np.round(wall,2).tolist())
    if profile:
        # Surface regularization for tapered returns, fitted to perimeter and summit.
        length=sum(n for _,n in edges)
        points=np.vstack((points[:length],profile[:3]))
        faces=np.array([(i,(i+1)%length,length) for i in range(length)])
    buildings.append(dict(profile=profile,segments=[n for _,n in edges],spacing=spacing,name=name,x=x,z=z,base=round(base-96,1),height=round(float(top-base),1),eave=round(eave-96,1),pitched=bool(pitched),n=len(py),rim=rim,points=np.round(points,2).ravel().tolist(),faces=faces.ravel().tolist()))
# LiDAR maxima outside the building masks give approximate canopy positions.
rel=surf-nd.zoom(terrain,(801/161,851/171),order=1)
loc=(rel==nd.maximum_filter(rel,11))&(rel>5)&(rel<34)&~mask
trees=[[int(c-510),int(r-445),round(float(rel[r,c]),1)] for r,c in zip(*np.where(loc)) if 10<c<840 and 10<r<790]
def packed(a):return base64.b64encode(a.tobytes()).decode()
meta=dict(count=len(a),source=data['source'],floor=packed(np.rint((terrain-96)*10).astype('<i2')),paths=data['paths'],trees=trees,buildings=buildings)
(out/'model.json').write_text(json.dumps(meta,separators=(',',':'))+'\n')
# Stable decimation, retaining the measured XYZ coordinates at 10 cm.
v=a[::37];v=v[(v[:,3]==1)|(v[:,3]==2)]
(out/'scan.bin').write_bytes(np.rint((v[:,[0,2,1]]-[0,96,0])*10).astype('<i2').tobytes())
print(len(buildings),len(trees),len(v))
print([(b['name'],b['height'],b['eave']) for b in buildings if any(k in b['name'] for k in ['Tower','Evans','Doe Memorial','Dwinelle','Pimentel','Soda Hall'])])
