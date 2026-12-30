// The existing release prefix and immutable CDN caching apply to every page.
// Cache only completed responses. Each view owns its in-flight requests.
const cache=new Map();
export async function readPage(path,signal){
  signal.throwIfAborted();
  if(cache.has(path)){
    const result=cache.get(path);
    cache.delete(path);cache.set(path,result);
    return result;
  }
  const url=new URL('../../assets/species/'+path,import.meta.url);
  let response=await fetch(url,{signal});
  // A brief gateway outage can outlast one retry. Allow an extra backoff
  // for catalogue searches only. Never keep fetching for a stale query.
  const retries=/^life-(index|\d+)\.bin$/.test(path)?2:1;
  for(let attempt=0;attempt<retries;attempt++){
    if(![502,503,504].includes(response.status)||response.headers.has('Retry-After'))break;
    response.body?.cancel().catch(()=>{});
    await new Promise(resolve=>setTimeout(resolve,350*3**attempt+Math.random()*200));
    signal.throwIfAborted();
    if(cache.has(path))return cache.get(path);
    response=await fetch(url,{signal});
  }
  if(!response.ok)throw Error('Species page '+response.status+' ('+path+')');
  const packed=path.endsWith('.bin');
  if(packed&&(!response.body||!globalThis.DecompressionStream))throw Error('Compressed species data unavailable');
  const page=packed?
    await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json():
    await response.json();
  signal.throwIfAborted();
  if(cache.size>=8)cache.delete(cache.keys().next().value);
  cache.set(path,page);
  return page;
}
export async function listPage(area,page,lang,signal,checklistPage){
  const checklist=checklistPage!=null&&page===checklistPage;
  if(checklist||area.startsWith('fauna-')||area==='tiputini'||area==='yasuni'){
    const [{surveyRows},{amazonRow,checklistRows}]=await Promise.all([
      import('../wildlife/grid.js'),import('../wildlife/amazonSurvey.js')
    ]);
    const read=checklist?checklistRows:surveyRows;
    return (await read(area,signal)).map(r=>amazonRow(r,area));
  }
  if(area==='fin')return readPage('fin-'+page+'.json',signal);
  if(area.startsWith('flora-')){
    const rows=await readPage(area+'-'+page+'.json',signal);
    return rows.map(([id,scientific,family,traits,powo])=>[id,scientific,'','','plant','Plantae',family,'',[],traits,powo]);
  }
  const rows=await readPage(area+'-'+page+'-'+lang+'.json',signal);
  return rows.map(([id,sci,label,kind,group,family,order,n])=>[id,sci,label,'',kind,group,family,order,n]);
}
export async function detail(row,lang,signal){
  const n=row[8];
  if(typeof n!=='number')return {row,notes:{}};
  const chunk=await readPage('d'+Math.floor(n/80)+'.json',signal);
  const [id,sites,traits,hasNote]=chunk[n%80];
  if(id!==row[0])throw Error('Species index mismatch');
  const notes={};
  if(hasNote){
    const note=(await readPage('notes-'+lang+'.json',signal))['inat:'+id];
    if(note)notes[row[1]]={[lang]:note.slice(0,2),source:note[2]};
  }
  return {row:[...row.slice(0,8),sites,traits],notes};
}
