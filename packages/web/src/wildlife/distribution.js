// Public, coarse area records only. City IDs are release-local, numeric taxon IDs persist.
import {surveySites,amazonRow,amazonSurvey,faunaSurvey} from './amazonSurvey.js';
import {regionalBirdCell,regionalBirdAreas} from './birdRanges.js';
import {readPage} from '../journal/speciesReader.js';
import {cellAt,cellRows,rangeCells,marineCells,areaDirectory,surveyRows,taxonName,cubeCells} from './grid.js';
import {lifeReference,fieldReference,colStart,fishIdentity,exactSpecies} from '../worlds/dwamptopia/creatures/wildlife/life.js';

export function inArea(city,lat,lon){
  if(typeof city==='number')return cellAt(lat,lon)===city;
  if(city.birdCell!=null)return regionalBirdCell(lat,lon)===city.birdCell;
  const [,a,b,radius]=city;
  const dx=((lon-b+540)%360-180)*Math.cos((lat+a)*Math.PI/360);
  return Math.hypot(lat-a,dx)*111.2<=radius;
}

export async function animalRow(id,signal=new AbortController().signal){
  if(!/^catalog_[1-9]\d{0,10}$/.test(id))return;
  const num=Number(id.slice(8));
  if(num>=1000000000&&num<colStart)return (await import('../worlds/ocean/life/seaCatalog.js')).seaRow(num,signal);
  if(num>=colStart){
    const saved=(await lifeReference(num,signal))?.[0];
    if(saved)return saved;
    return (await import('./nearby.js')).nearbyEvidence(num)?.row;
  }
  const {marineById}=await import('../worlds/ocean/life/marineLife.js');
  if(marineById.has(num))return marineById.get(num).row;
  const bucket=await readPage('animal-'+(num%64)+'.json',signal);
  const local=bucket.find(row=>row[0]===num);
  if(local)return local;
  const fish=await readPage('fin-'+(num%64)+'.json',signal);
  return fish.find(row=>row[0]===num);
}

// These are fitted plantings. The public approach is deliberately separate
// from survey radii, a player's saved sighting and the plant's native range.
export function gardenArea(scientific){
  if(['Quercus suber','Magnolia × soulangeana','Dietes bicolor'].includes(scientific)){
    return {name:'Durant Hall · Berkeley',lat:37.87093,lon:-122.25989,radius:.15,zoom:17};
  }
}

// Look only at the exact name in the indexed OBIS catalogue. Reject
// homonyms and conflicting classifications, even when the label matches.
async function aquaticMatch(scientific,kingdom,family,signal){
  const {seaSearch}=await import('../worlds/ocean/life/seaCatalog.js');
  const stream=await seaSearch(scientific,signal);
  const batch=await stream.next();
  const matches=batch.filter(row=>row[1]===scientific);
  if(matches.length!==1||(!stream.done&&batch.at(-1)[1]===scientific))return;
  const [row]=matches;
  if(row.life.kingdom!==kingdom||family&&row[6]&&row[6]!==family)return;
  return row[0];
}

// Called only by Locations, never while opening the Journal or paging the
// catalogue. Preserve direct survey evidence when a crosswalk is missing.
export async function journalRange({scientific,group,local,surveyId,sites,kingdom,family,catalogId},signal){
  const plant=group==='Plantae';
  const garden=plant&&gardenArea(scientific);
  const extra=garden?[garden]:[];
  if(sites)extra.push(...sites);
  const compressed=!!globalThis.DecompressionStream;
  if(!local&&catalogId>=colStart&&compressed){
    const record=await fieldReference(catalogId,signal).catch(()=>{signal.throwIfAborted();return null});
    if(record?.[0][1]===scientific||(await surveySites(catalogId,signal)).length)local=catalogId;
  }
  if(!local&&plant&&scientific&&compressed){
    try{
      if(surveyId){
        const [cid,accepted]=(await taxonName(surveyId,signal))||[];
        if(cid){
          const candidate=colStart+parseInt(cid,36);
          const [row]=(await lifeReference(candidate,signal))||[];
          if(row?.[4]==='plant'&&row[1]===(accepted||scientific))local=candidate;
        }
      }
      if(!local&&!kingdom){
        const match=await exactSpecies(scientific,'Plantae',signal);
        if(match&&(!family||!match[6]||family===match[6])){
          catalogId=match[0];
          local=match.life.local;
          if(!local&&(await fieldReference(match[0],signal))?.[0][1]===scientific)local=match[0];
        }
      }
    }catch(error){
      if(signal.aborted||!extra.length)throw error;
    }
  }
  if(!local&&catalogId>=colStart&&compressed){
    // Match by the numeric identity of the selected Catalogue of Life row.
    // Coarse occurrence-only taxa have no model page and remain map-only.
    const record=await cubeCells(catalogId,signal).catch(()=>{signal.throwIfAborted();return []});
    if(record.length)local=catalogId;
  }
  if(!local&&!extra.length&&scientific&&kingdom&&compressed){
    local=await aquaticMatch(scientific,kingdom,family,signal);
  }
  const id=local?'catalog_'+local:'';
  if(!extra.length)return {id};
  if(local){
    const more=await possibleAreas(id,scientific,signal).catch(()=>{signal.throwIfAborted();return []});
    const seen=new Set(extra.map(p=>p.key).filter(Boolean));
    for(const p of more)if(!p.key||!seen.has(p.key))extra.push(p);
  }
  return {id,areas:extra};
}

// The map and the world picker use the same area keys, radii and snapshot.
// Campus populations are local exceptions, e.g. the introduced fox squirrel.
export async function possibleAreas(id,scientific,signal){
  // The area index, occurrence grid and taxon reference are independent.
  // Resolve only pages for this one species, in parallel on cold opens.
  const record=id?.startsWith('catalog_')?animalRow(id,signal):
    readPage('animal-keys.json',signal).then(keys=>animalRow('catalog_'+keys[scientific],signal));
  const [index,marineCodes,selected]=await Promise.all([readPage('index.json',signal),
    marineCells(scientific,signal).catch(()=>[]),record]);
  // Either saved ID must open the same map. Fetch the second range only
  // for a reviewed pair, never for a name-only match or during movement.
  const pair=index.faunaPairs?.find(([a,b,name])=>
    name===selected?.[1]&&(a===selected[0]||b===selected[0]));
  const row=pair&&pair[1]===selected[0]?await animalRow('catalog_'+pair[0],signal):selected;
  if(!marineCodes.length&&row?.life?.aphia)marineCodes.push(...((await readPage('sea-aliases.bin',signal))[row.life.aphia]||[]));
  const cities=(row?.[8]||[]).map(([i,n,key])=>[...index.cities[i],n===null?key:undefined,index.keys[i]]);
  if(['Sciurus niger','Falco peregrinus','Corvus brachyrhynchos','Spinus psaltria','Aphelocoma californica'].includes(scientific)){
    if(!cities.some(c=>inArea(c,37.8721,-122.259)))cities.unshift(['UC Berkeley',37.8721,-122.259,.62]);
  }
  const num=row?.[0]||Number(id.slice(8));
  const sites=await surveySites(num,signal);
  for(const [key,,report] of sites){
    const i=index.keys.indexOf(key);
    if(i>=0&&!cities.some(city=>city[6]===key))cities.push([...index.cities[i],undefined,key,!!report]);
  }
  const [cells,regional,related]=await Promise.all([
    Number.isSafeInteger(num)&&num>0?rangeCells(num,signal,sites).catch(()=>[]):[],
    row?.[5]==='Aves'?regionalBirdAreas(row[0],signal).catch(()=>[]):[],
    pair?rangeCells(pair[1],signal).catch(()=>[]):[]
  ]);
  if(related.length){
    const seen=new Map(cells.map((p,i)=>[cellAt(p.lat,p.lon),i]));
    for(const point of related){
      const i=seen.get(cellAt(point.lat,point.lon));
      if(i===undefined)cells.push(point);
      else if((cells[i].reportOnly||cells[i].bits===16)&&point.bits!==16)cells[i]=point;
    }
  }
  // A live report may support this species outside its baked areas.
  if(row&&(row[0]<1000000000||row[0]>=colStart)){
    const live=(await import('./nearby.js')).nearbyEvidence(row[0]);
    if(live&&live.row[1]===row[1]&&!cities.some(c=>inArea(c,live.city[1],live.city[2]))&&
       !cells.some(c=>cellAt(c.lat,c.lon)===cellAt(live.city[1],live.city[2])))cities.push(live.city);
  }
  const marine=(await import('../worlds/ocean/life/marineLife.js')).marineByName.get(scientific);
  if(marine){
    // Avoid thousands of simulated habitat circles when the real global
    // occurrence grid is available. Keep curated dive destinations.
    const {bottomGrid}=await import('../worlds/ocean/seafloor/ranges.js');
    const grid=marineCodes.length?null:await bottomGrid(signal).catch(()=>null);
    for(const key in grid){
      if(!grid[key].includes(marine.row[0]))continue;
      const lat=(Math.floor(key/1024)+.5)*180/1024-90,lon=(key%1024+.5)*360/1024-180;
      cells.push({name:'OBIS · '+lat.toFixed(2)+'°, '+lon.toFixed(2)+'°',lat,lon,radius:10,zoom:9,habitat:true});
    }
    const {diveSites,divePin}=await import('../worlds/ocean/navigation/sites.js');
    for(const [key,name,lat,lon] of diveSites){
      if(marine.sites.includes(key)){const [a,b]=divePin(key,lat,lon);cells.push({name,lat:a,lon:b,radius:2.5,zoom:10,habitat:true})}
    }
  }
  if(row?.[5]==='Actinopterygii'){
    const {schoolAreas}=await import('../worlds/ocean/seafloor/ranges.js');
    cells.push(...await schoolAreas(scientific,signal).catch(()=>[]));
    const pair=await fishIdentity(row[0],signal).catch(()=>undefined);
    if(pair&&row[0]!==pair[0])cells.push(...await rangeCells(pair[0],signal).catch(()=>[]));
    const [{diveSites,divePin},sites]=await Promise.all([
      import('../worlds/ocean/navigation/sites.js'),readPage('fin-sites.json',signal).catch(()=>null)
    ]);
    for(const [key,name,lat,lon] of diveSites){
      if(sites?.[pair?.[1]??row[0]]?.includes(key)){const [a,b]=divePin(key,lat,lon);cells.push({name,lat:a,lon:b,radius:2.5,zoom:10,dive:key})}
    }
  }
  signal.throwIfAborted();
  const existing=new Set(cells.filter(c=>c.bits).map(c=>cellAt(c.lat,c.lon)));
  for(const code of marineCodes){
    if(existing.has(code))continue;
    const lat=Math.floor(code/360)-89.5,lon=code%360-179.5;
    if(Math.abs(lat)>85)continue;
    cells.push({name:'OBIS speciesgrids · '+lat+'°, '+lon+'°',lat,lon,bits:4,zoom:6});
  }
  return cities.map(([name,lat,lon,radius,,checklist,key,reportOnly])=>({name,lat,lon,radius,checklist,key,reportOnly,zoom:Math.min(10,Math.max(5,Math.floor(Math.log2(12000*Math.cos(lat*Math.PI/180)/radius))))})).concat(cells,regional);
}

// Keep both directions of the same release in sync. A circle or a grid cell
// must cover the actual spawn point. Overlaps never add extra lottery entries.
export function distribution(){
  let book,grid,flight,areaKey,areas,attemptAt=0,refreshAt=0;
  function clear(){
    flight?.abort();flight=null;areas=areaKey=undefined;attemptAt=0;
  }
  function follow(lat,lon,now){
    // During a CDN retry delay allow the same bounded observation lookup
    // as an uncovered area. A pending page still returns undefined.
    if(now<attemptAt)return null;
    if(!book||!grid&&now>=refreshAt){
      if(!flight){
        const req=flight=new AbortController();
        Promise.all([book||readPage('index.json',req.signal),areaDirectory(req.signal).catch(()=>null)]).then(([data,cells])=>{
          if(req.signal.aborted)return;
          book=data;grid=cells;refreshAt=now+30000;flight=null;
          follow(lat,lon,now);
        }).catch(()=>{if(!req.signal.aborted){flight=null;attemptAt=now+30000}});
      }
      return;
    }
    const sites=[];
    book.cities.forEach((city,i)=>{if(inArea(city,lat,lon))sites.push(i)});
    const code=cellAt(lat,lon),mapped=grid?.[code];
    const key=sites.join(',')+'|'+(mapped?code:'');
    if(key===areaKey)return areas;
    clear();areaKey=key;
    if(!sites.length&&!mapped)return areas=null;
    const req=flight=new AbortController();
    // A reviewed local survey can be nested inside a much broader one.
    // Read the finer habitat and activity first. Keep the same one-ID draw.
    if(sites.length>1&&sites.some(i=>faunaSurvey(book.keys[i])))
      sites.sort((a,b)=>book.cities[a][3]-book.cities[b][3]);
    const requests=sites.map(i=>surveyRows(book.keys[i],req.signal));
    if(mapped)requests.push(cellRows(code,req.signal,grid).catch(()=>null));
    Promise.all(requests).then(pages=>{
      if(req.signal.aborted)return;
      const byId=new Map();
      let hasLand=sites.length>0;
      pages.forEach((rows,j)=>{
        if(!rows){grid=null;refreshAt=now+30000;return}
        const broad=j===sites.length;
        if(broad&&rows.some(r=>r[2]!=='Plantae'&&(r[10]&9)))hasLand=true;
        const areaKey=broad?null:book.keys[sites[j]];
        const amazon=amazonSurvey(areaKey);
        for(const record of rows){
          const [num,name,cl,family,order,habitat,active,reports,curve,months,,form]=record;
          if(!byId.has(num))byId.set(num,{num,name,cl,family,order,habitat,active,curve,form,places:[]});
          const species=byId.get(num);
          // Broader evidence gets a smaller prior. Never add counts across sources.
          // Retain the finer survey and cap the influence of the wider
          // circle. A shared species still occupies one candidate slot.
          if((amazon||faunaSurvey(areaKey))&&!species.localRow){
            species.localRow=amazonRow(record,areaKey);
            species.amazon=amazon;
          }
          const confidence=areaKey==='yasuni' ? .32 : broad ? .55 : 1;
          const weight=reports===null?1:Math.log2(2+reports)*confidence;
          species.places.push({city:broad?code:book.cities[sites[j]],weight,months});
        }
      });
      // Keep the local model and its finer timing when the same bird
      // also occurs under a reviewed grid ID. Keep both spatial bounds.
      for(const [local,catalog,name] of book.faunaPairs||[]){
        const a=byId.get(local),b=byId.get(catalog);
        if(a?.name!==name||b?.name!==name)continue;
        a.places.push(...b.places);
        byId.delete(catalog);
      }
      areas=byId.size?[...byId.values()]:null;
      if(areas&&!hasLand)areas.marineOnly=true;
      flight=null;
    }).catch(()=>{if(!req.signal.aborted){clear();attemptAt=now+30000}});
  }
  return {follow,clear};
}
