"""Fetch only the octree cells intersecting campus from USGS 3DEP public LiDAR."""
import json,concurrent.futures as futures,sys,subprocess
from pathlib import Path
cache=Path(sys.argv[1]);cache.mkdir(exist_ok=True,parents=True)
url='https://usgs-lidar-public.s3.us-west-2.amazonaws.com/CA_AlamedaCo_3_2021/'
def get(file):
    p=cache/file.replace('/','_')
    if not p.exists():
        subprocess.run(['curl','-fsS','--max-time','45','--retry','2',url+file,'-o',str(p)+'.partial'],check=True)
        Path(str(p)+'.partial').rename(p)
    return p
b=json.loads(get('ept.json').read_text())['bounds']
X,Y=-13609679.60373,4561367.91403
lo=[X-640,Y-460,30];hi=[X+440,Y+570,215]
todo=['0-0-0-0'];keys=[]
with futures.ThreadPoolExecutor(6) as pool:
    while todo:
        paths=list(pool.map(get,['ept-hierarchy/'+k+'.json' for k in todo]));todo=[]
        for path in paths:
            for k,n in json.loads(path.read_text()).items():
                d,*a=map(int,k.split('-'));s=(b[3]-b[0])/2**d
                if d>10 or any(b[j]+a[j]*s>hi[j] or b[j]+(a[j]+1)*s<lo[j] for j in range(3)):continue
                if n<0:todo.append(k)
                elif d>=4:keys.append(k)
    print('Octree nodes',len(keys),flush=True)
    paths=list(pool.map(get,['ept-data/'+k+'.laz' for k in keys]))
import numpy as np,laspy
rows=[]
for p in paths:
    q=laspy.read(p,laz_backend=laspy.LazBackend.Lazrs)
    x=(np.asarray(q.x)-X)*.79045;z=(Y-np.asarray(q.y))*.7872;y=np.asarray(q.z)
    m=(x>-506)&(x<345)&(z>-444)&(z<355)&(y>30)&(y<215)
    if m.any():rows.append(np.column_stack((x[m],z[m],y[m],np.asarray(q.classification)[m],np.asarray(q.intensity)[m])).astype('f'))
cloud=np.concatenate(rows)
print(len(cloud),np.unique(cloud[:,3],return_counts=True))
np.save(cache/'cloud.npy',cloud)
