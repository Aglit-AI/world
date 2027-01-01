// Only the first directory and the most recent index/record pages live in memory.
// One pending fetch can serve adjacent tiles, the atlas and Collections.
import {N} from '../worlds/earth/geography/projection.js';
import {translatedRows} from './artText.js';

const cache=new Map();
let directory;
async function readPage(url,timeout=6500){
  const response=await fetch(url,{signal:AbortSignal.timeout(timeout)});
  if(!response.ok)throw Object.assign(Error('Art page unavailable '+response.status),{status:response.status});
  return response.json();
}
function page(key,revision){
  const url=new URL('../../assets/art-index/'+key+'.json',import.meta.url);
  if(revision)url.searchParams.set('v',revision);
  let data=cache.get(url.href);
  if(data)cache.delete(url.href);
  else data=readPage(url).catch(error=>{
    // A cold page may time out while the initial street tiles are loading.
    // Retry once inside the same promise so adjacent tiles share the fetch.
    const transient=error?.name==='TimeoutError'||[502,503,504].includes(error?.status);
    if(!transient||cache.get(url.href)!==data)throw error;
    // Give a cold, shared page time to finish after the launch burst.
    // Keep the retry bounded and surface the final failing asset.
    return readPage(url,15000);
  }).catch(error=>{
    if(cache.get(url.href)===data)cache.delete(url.href);
    if(error?.name==='TimeoutError')throw Object.assign(Error('Art index timed out: '+key,{cause:error}),{name:'TimeoutError'});
    throw error;
  });
  cache.set(url.href,data);
  if(cache.size>24)cache.delete(cache.keys().next().value);
  return data;
}
export function artDirectory(){
  return directory??=page('directory').then(d=>({...d,bits:atob(d.mask)}))
    .catch(error=>{directory=null;throw error});
}

// Keys in the generated tree are ordered by Unicode code point, matching SQLite UTF-8.
function compare(a,b){
  if(a===b)return 0;
  for(let i=0;i<Math.min(a.length,b.length);){
    const x=a.codePointAt(i),y=b.codePointAt(i);
    if(x!==y)return x-y;
    i+=x>65535?2:1;
  }
  return a.length-b.length;
}
function floor(entries,key){
  let lo=0,hi=entries.length;
  while(lo<hi){
    const mid=(lo+hi)>>>1;
    if(compare(entries[mid][0],key)<=0)lo=mid+1;else hi=mid;
  }
  return entries[lo-1];
}
async function posting(d,token,cursor,signal){
  const prefix=token+'!',key=prefix+String(cursor).padStart(12,'0');
  let node=d.root;
  while(node){
    signal?.throwIfAborted();
    const {data,children}=await page((d.folder||'')+node,d.revision);
    const entry=floor(data||children,key);
    if(!entry)return [];
    if(data)return entry[0].startsWith(prefix)?entry[1]:[];
    node=entry[1];
  }
  return [];
}
async function records(d,ids,signal){
  const pages=new Map();
  for(const id of ids)pages.set(Math.floor(id/d.chunk),null);
  const jobs=[...pages.keys()];
  // Sparse search results may each live on a separate page. Limit fan-out.
  async function worker(){
    while(jobs.length){
      signal?.throwIfAborted();
      const n=jobs.shift();
      // Small corrections reuse the base search and map pages. The offline
      // writer allows at most eight replacements before a full reindex.
      const update=d.recordPages?.[n];
      const folder=update && /^[0-9a-f]{16}$/.test(update) ? 'rev-'+update+'/' : d.folder||'';
      pages.set(n,await page(folder+'p'+n,d.revision));
    }
  }
  await Promise.all(Array.from({length:Math.min(3,jobs.length)},worker));
  signal?.throwIfAborted();
  const rows=await translatedRows(ids.map(id=>pages.get(Math.floor(id/d.chunk))[id%d.chunk]),signal);
  signal?.throwIfAborted();
  // Keep cached regional pages on the same footway until the art index
  // has been rebuilt. Never change the sculpture center or another revision.
  return rows.map(row=>{
    const [id,w]=row;
    return id==='harbour-9742537006'&&w.view?.[0]===-41.28189979&&w.view[1]===174.77620828
      ?[id,{...w,view:[-41.28183287,174.77623541]}]:row;
  });
}
export async function browseArt(offset,size,signal){
  const d=await artDirectory();
  const length=Math.max(0,Math.min(d.total-offset,size,24));
  return records(d,Array.from({length},(_,i)=>offset+i),signal);
}
// The atlas and dense street tiles share the same paged posting tree.
// Do not queue subsequent records until the previous area has been installed.
export async function* localArtBatches(i,j,signal){
  i=((i%N)+N)%N;
  // Stream the arrival group on its own tile first. A failed local import
  // falls through to the ordinary directory, including these same IDs.
  let priority;
  if((i===11642&&j===6918)||(i===3678&&j===7295)){
    signal?.throwIfAborted();
    const jaipur=i===11642;
    const local=await (jaipur?import('./deccanArt.js'):import('./magueyArt.js')).catch(()=>null);
    signal?.throwIfAborted();
    const works=jaipur?local?.deccanArt:local?.magueyArt;
    const keys=jaipur?[102878289,10891527698,10891551241,1172205346,705888124]:
      [4143247400,4143247395,4143247396,4143247397,4143247399,4478203257];
    const first=[];
    for(const key of keys){
      const id=(jaipur?'deccan-':'maguey-')+key,work=works?.[id];
      if(work&&(jaipur||work.model==='maguey'))first.push([id,work]);
    }
    if(first.length){
      const nearby=await translatedRows(first,signal).catch(()=>first);
      signal?.throwIfAborted();
      priority=new Set(nearby.map(([id])=>id));
      yield nearby;
    }
  }
  // The Panhandle has an authored landscape attached to the installation.
  // Let this one near tile draw it directly from its source even when
  // directory pages are unavailable. Keep the atlas and journal ID intact.
  let resident;
  if(i===2619&&j===6332){
    signal?.throwIfAborted();
    const local=await import('./friscoArt.js').catch(()=>null);
    const work=local?.friscoArt?.['sf-crows'];
    if(work){
      resident='sf-crows';
      const first=await translatedRows([[resident,work]],signal);
      signal?.throwIfAborted();
      yield first;
    }
  }
  const d=await artDirectory();
  const cell=(i>>7)+128*(j>>7);
  if(!(d.bits.charCodeAt(cell>>3)&(1<<(cell&7))))return;
  const token='g'+(i+j*N);
  let cursor=0;
  while(cursor<d.total){
    const ids=await posting(d,token,cursor,signal);
    // A floor lookup beyond the last full block returns that same block.
    if(!ids.length||ids[0]<cursor)return;
    const count=3*d.chunk;
    for(let n=0;n<ids.length;n+=count){
      signal?.throwIfAborted();
      const rows=await records(d,ids.slice(n,n+count),signal);
      const pending=priority?rows.filter(([id])=>!priority.has(id)):resident?rows.filter(([id])=>id!==resident):rows;
      if(pending.length)yield pending;
    }
    if(ids.length<1024)return;
    cursor=ids.at(-1)+1;
  }
}
// Keep the old entry point for clients holding the previous street module.
export async function localArt(i,j,signal){
  const rows=[];
  for await(const group of localArtBatches(i,j,signal))rows.push(...group);
  return rows;
}
export async function searchArt(query,cursor=0,limit=20,signal){
  const words=query.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().split(/[^\p{L}\p{N}]+/u);
  const tokens=new Set(words.filter(Boolean).map(w=>'s'+Array.from(w).slice(0,16).join('')));
  if(!tokens.size||tokens.size>12)return {rows:[],next:null};
  const d=await artDirectory(),ids=[];
  const lists=[...tokens].map(token=>({token,block:[],pos:0}));
  // Seek each stream to the furthest match. Never concatenate a common
  // word's entire result set. Only advance streams that fell behind.
  async function seek(list){
    while(true){
      while(list.pos<list.block.length&&list.block[list.pos]<cursor)list.pos++;
      if(list.pos<list.block.length)return list.block[list.pos];
      if(list.pos&&list.block.length<1024)return Infinity;
      const after=list.block.at(-1);
      list.block=await posting(d,list.token,cursor,signal);
      list.pos=0;
      if(!list.block.length||list.block.at(-1)===after)return Infinity;
    }
  }
  limit=Math.min(24,Math.max(1,limit));
  while(cursor<d.total&&ids.length<=limit){
    signal?.throwIfAborted();
    const heads=await Promise.all(lists.map(seek));
    cursor=Math.max(...heads);
    if(!Number.isFinite(cursor))break;
    if(heads.every(n=>n===cursor)){ids.push(cursor);cursor++}
  }
  const next=ids.length>limit?ids.pop():null;
  return {rows:await records(d,ids,signal),next};
}

export function asDestination([artId,w]){
  const [a,b]=w.view,[lat,lon]=w.center;
  return {name:w.name,title:w.title||w.name,artId,artFact:w.fact,artPlace:w.place,loc:w.view,resume:true,category:'Art',
    yaw:Math.atan2((lon-b)*Math.cos(a*Math.PI/180),a-lat),view:{pitch:w.pitch,art:w.center}};
}
