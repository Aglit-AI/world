// Optional Dev evidence. Never upload a travel history. Store only public
// source responses, with the geographic frame of the original request.
const MB=1048576,day=86400000,stores=['index','files'];
let opening;
function database(){
  return opening??=new Promise((resolve,reject)=>{
    const r=indexedDB.open('world.dev.arrival.v1',1);
    r.onupgradeneeded=()=>{for(const name of stores)r.result.createObjectStore(name)};
    r.onerror=r.onblocked=reject;
    r.onsuccess=()=>{
      const db=r.result;
      db.onversionchange=()=>{db.close();opening=null};
      resolve(db);
    };
  }).catch(()=>null);
}
const request=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=no});
export function tileBounds(x,y){
  const lat=v=>Math.atan(Math.sinh(Math.PI*(1-v/8192)))*180/Math.PI;
  return [lat(y+1),x*360/16384-180,lat(y),(x+1)*360/16384-180];
}
export function allowed(res){
  return !/no-store|private/i.test(res.headers.get('cache-control')||'');
}
export async function save(key,source,bounds,url,file,life=7*day){
  try{
    if(!file?.size||file.size>6*MB||bounds.length!==4||!bounds.every(Number.isFinite))return;
    const db=await database();
    if(!db)return;
    const tx=db.transaction(stores,'readwrite'),index=tx.objectStore('index'),files=tx.objectStore('files');
    const all=index.getAll();
    all.onsuccess=()=>{
      const now=Date.now();
      let size=file.size,count=1;
      for(const row of all.result.sort((a,b)=>b.saved-a.saved)){
        if(row.key===key)continue;
        if(row.expires<=now||count>=240||size+row.size>80*MB){
          index.delete(row.key);files.delete(row.key);
        }else{size+=row.size;count++}
      }
      index.put({key,source,bounds,url,saved:now,expires:now+life,size:file.size,type:file.type},key);
      files.put(file,key);
    };
  }catch{} // Storage denied, quota or private mode must never block rendering.
}
export async function restore(key,age,url){
  try{
    const db=await database();
    if(!db)return;
    const tx=db.transaction(stores);
    const row=await request(tx.objectStore('index').get(key));
    const now=Date.now();
    if(!row||(url&&row.url!==url)||now>=row.expires||now-row.saved>age||row.saved>now)return;
    return await request(tx.objectStore('files').get(key));
  }catch{}
}
// A site packet is an explicit, local download. Include only intersecting
// source windows. Bounds are south, west, north, east in WGS84 degrees.
export async function site(lat,lon){
  if(!Number.isFinite(lat+lon)||Math.abs(lat)>90||Math.abs(lon)>180)throw Error('Invalid coordinates');
  const db=await database();
  if(!db)return [];
  const rows=await request(db.transaction('index').objectStore('index').getAll());
  return rows.filter(({bounds:[s,w,n,e],expires})=>expires>Date.now()&&s<=lat&&n>=lat&&w<=lon&&e>=lon);
}
export async function download(lat,lon){
  const rows=await site(lat,lon),files=[];
  let bytes=0;
  for(const row of rows.sort((a,b)=>b.saved-a.saved)){
    if(bytes+row.size>32*MB)continue;
    const file=await restore(row.key,Infinity);
    if(!file||file.size!==row.size)continue;
    const append=async(meta,blob)=>{
      const data=await new Promise((ok,no)=>{
        const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(blob);
      });
      files.push({...meta,data});bytes+=blob.size;
    };
    await append(row,file);
    if(files.length>=240)break;
  }
  if(!files.length)return 0;
  const link=document.createElement('a');
  link.download='world-site-'+lat.toFixed(5)+'-'+lon.toFixed(5)+'.json';
  link.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,lat,lon,files})],{type:'application/json'}));
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  return files.length;
}
