// Bounded fallback for tiles beyond the public geography packs. Keep the
// exact provider URL (or archive URL and tile) and respect shorter lifetimes.
const limit=32*1024*1024,ttl=86400000;
const stores=['bytes','entries'];
let connection;

function database(){
  return connection??=new Promise(resolve=>{
    const request=indexedDB.open('world.geography.v1',1);
    let unavailable=false;
    const timer=setTimeout(fail,1500);
    function fail(){
      clearTimeout(timer);unavailable=true;resolve(null);
    }
    request.onupgradeneeded=()=>{
      for(const store of stores)request.result.createObjectStore(store);
    };
    request.onerror=request.onblocked=fail;
    request.onsuccess=()=>{
      clearTimeout(timer);
      const db=request.result;
      if(unavailable){db.close();return}
      db.onversionchange=()=>{db.close();connection=null};
      resolve(db);
    };
  }).catch(()=>null);
}

export async function read(url,signal){
  if(signal.aborted)return;
  // A stalled storage backend must not hold up the map stream.
  return new Promise(resolve=>{
    let finished=false;
    const timer=setTimeout(done,120);
    function done(bytes){
      finished=true;
      clearTimeout(timer);
      signal.removeEventListener('abort',cancel);
      resolve(bytes);
    }
    function cancel(){done()}
    signal.addEventListener('abort',cancel,{once:true});
    database().then(db=>{
      if(finished||!db||signal.aborted)return done();
      const tx=db.transaction(stores);
      tx.onabort=cancel;
      const entry=tx.objectStore('entries').get(url);
      entry.onsuccess=()=>{
        const meta=entry.result;
        if(finished||!meta||meta.expires<=Date.now()||signal.aborted)return done();
        const request=tx.objectStore('bytes').get(url);
        request.onsuccess=()=>{
          const bytes=request.result;
          done(bytes instanceof ArrayBuffer&&bytes.byteLength===meta.size?bytes:undefined);
        };
      };
    }).catch(cancel);
  });
}

// Only metadata is scanned. Both stores share a read/write transaction so
// simultaneous downloads and tabs cannot spend the same space twice.
async function commit(url,bytes,expires,signal){
  const db=await database();
  if(!db||signal.aborted)return;
  const tx=db.transaction(stores,'readwrite');
  const data=tx.objectStore('bytes'),entries=tx.objectStore('entries');
  const all=entries.getAll();
  all.onsuccess=()=>{
    const now=Date.now();
    if(signal.aborted)return;
    let total=0,count=0;
    const insert=bytes&&expires>now;
    for(const row of all.result.sort((a,b)=>b.saved-a.saved)){
      if(row.url===url||row.expires<=now||count>=255||total+row.size>limit-(insert?bytes.byteLength:0)){
        data.delete(row.url);entries.delete(row.url);
      }else{
        total+=row.size;count++;
      }
    }
    if(insert){
      data.put(bytes,url);
      entries.put({url,size:bytes.byteLength,saved:now,expires},url);
    }
  };
  // A failed write rolls back its evictions too. On quota pressure release
  // this disposable cache alone, without retrying the download or write.
  tx.onabort=()=>{
    if(tx.error?.name!=='QuotaExceededError')return;
    try{
      const clear=db.transaction(stores,'readwrite');
      for(const key of stores)clear.objectStore(key).clear();
    }catch{}
  };
}

export function remember(url,res,bytes,signal){
  if((res.status!==200&&res.status!==206)||!bytes.byteLength||bytes.byteLength>limit||signal.aborted)return;
  const control=res.headers.get('cache-control')||'';
  if(/\b(no-store|no-cache|private)\b/i.test(control))return;
  const max=control.match(/\bmax-age\s*=\s*"?(\d+)/i);
  const now=Date.now(),date=Date.parse(res.headers.get('date'));
  const age=Math.max(Number(res.headers.get('age')||0)*1000,Number.isFinite(date)?now-date:0);
  let expires=now+ttl;
  if(max)expires=Math.min(expires,now+Number(max[1])*1000-age);
  else if(res.headers.has('expires'))expires=Math.min(expires,Date.parse(res.headers.get('expires')));
  if(expires>now)commit(url,bytes,expires,signal).catch(()=>{});
}

export function forget(url,signal){
  commit(url,null,0,signal).catch(()=>{});
}
