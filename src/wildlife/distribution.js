// Public, coarse area records only. City IDs are release-local, numeric taxon IDs persist.
import {regionalBirdCell,regionalBirdAreas} from './birdRanges.js';
import {readPage} from '../speciesReader.js';
import {cellAt,cellRows,rangeCells,marineCells,areaDirectory,surveyRows} from './grid.js';
import {lifeReference,colStart,fishIdentity} from './life.js';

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
  if(num>=1000000000&&num<colStart)return (await import('./seaCatalog.js')).seaRow(num,signal);
  if(num>=colStart){
    const saved=(await lifeReference(num,signal))?.[0];
    if(saved)return saved;
    return (await import('./nearby.js')).nearbyEvidence(num)?.row;
  }
  const {marineById}=await import('./marineLife.js');
  if(marineById.has(num))return marineById.get(num).row;
  const bucket=await readPage('animal-'+(num%64)+'.json',signal);
  const local=bucket.find(row=>row[0]===num);
  if(local)return local;
  const fish=await readPage('fin-'+(num%64)+'.json',signal);
  return fish.find(row=>row[0]===num);
}

// The map and the world picker use the same area keys, radii and snapshot.
// Campus populations are local exceptions, e.g. the introduced fox squirrel.
export async function possibleAreas(id,scientific,signal){
  const [index,marineCodes]=await Promise.all([readPage('index.json',signal),
    marineCells(scientific,signal).catch(()=>[])]);
  if(!id?.startsWith('catalog_')){
    const keys=await readPage('animal-keys.json',signal);
    id='catalog_'+keys[scientific];
  }
  const row=await animalRow(id,signal);
  if(!marineCodes.length&&row?.life?.aphia)marineCodes.push(...((await readPage('sea-aliases.bin',signal))[row.life.aphia]||[]));
  const cities=(row?.[8]||[]).map(([i,n,key])=>[...index.cities[i],n===null?key:undefined,index.keys[i]]);
  if(['Sciurus niger','Falco peregrinus','Corvus brachyrhynchos','Spinus psaltria','Aphelocoma californica'].includes(scientific)){
    if(!cities.some(c=>inArea(c,37.8721,-122.259)))cities.unshift(['UC Berkeley',37.8721,-122.259,.62]);
  }
  const [cells,regional]=await Promise.all([
    row?rangeCells(row[0],signal).catch(()=>[]):[],
    row?.[5]==='Aves'?regionalBirdAreas(row[0],signal).catch(()=>[]):[]
  ]);
  // A live report may support this species outside its baked areas.
  if(row&&(row[0]<1000000000||row[0]>=colStart)){
    const live=(await import('./nearby.js')).nearbyEvidence(row[0]);
    if(live&&live.row[1]===row[1]&&!cities.some(c=>inArea(c,live.city[1],live.city[2]))&&
       !cells.some(c=>cellAt(c.lat,c.lon)===cellAt(live.city[1],live.city[2])))cities.push(live.city);
  }
  const marine=(await import('./marineLife.js')).marineByName.get(scientific);
  if(marine){
    // Avoid thousands of simulated habitat circles when the real global
    // occurrence grid is available. Keep curated dive destinations.
    const {bottomGrid}=await import('../berkeley/dives/ranges.js');
    const grid=marineCodes.length?null:await bottomGrid(signal).catch(()=>null);
    for(const key in grid){
      if(!grid[key].includes(marine.row[0]))continue;
      const lat=(Math.floor(key/1024)+.5)*180/1024-90,lon=(key%1024+.5)*360/1024-180;
      cells.push({name:'OBIS · '+lat.toFixed(2)+'°, '+lon.toFixed(2)+'°',lat,lon,radius:10,zoom:9,habitat:true});
    }
    const {diveSites,divePin}=await import('../berkeley/dives/sites.js');
    for(const [key,name,lat,lon] of diveSites){
      if(marine.sites.includes(key)){const [a,b]=divePin(key,lat,lon);cells.push({name,lat:a,lon:b,radius:2.5,zoom:10,habitat:true})}
    }
  }
  if(row?.[5]==='Actinopterygii'){
    const {schoolAreas}=await import('../berkeley/dives/ranges.js');
    cells.push(...await schoolAreas(scientific,signal).catch(()=>[]));
    const pair=await fishIdentity(row[0],signal).catch(()=>undefined);
    if(pair&&row[0]!==pair[0])cells.push(...await rangeCells(pair[0],signal).catch(()=>[]));
    const [{diveSites,divePin},sites]=await Promise.all([
      import('../berkeley/dives/sites.js'),readPage('fin-sites.json',signal).catch(()=>null)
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
  return cities.map(([name,lat,lon,radius,,checklist,key])=>({name,lat,lon,radius,checklist,key,zoom:Math.min(10,Math.max(5,Math.floor(Math.log2(12000*Math.cos(lat*Math.PI/180)/radius))))})).concat(cells,regional);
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
    const requests=sites.map(i=>surveyRows(book.keys[i],req.signal));
    if(mapped)requests.push(cellRows(code,req.signal,grid).catch(()=>null));
    Promise.all(requests).then(pages=>{
      if(req.signal.aborted)return;
      const byId=new Map();
      let hasLand=sites.length>0;
      pages.forEach((rows,j)=>{
        if(!rows){grid=null;refreshAt=now+30000;return}
        const broad=j===sites.length;
        if(broad&&rows.some(r=>r[2]!=='Plantae'&&(r[10]&1)))hasLand=true;
        for(const [num,name,cl,family,order,habitat,active,reports,curve,months,,form] of rows){
          if(!byId.has(num))byId.set(num,{num,name,cl,family,order,habitat,active,curve,form,places:[]});
          const species=byId.get(num);
          // Broader evidence gets a smaller prior. Never add counts across sources.
          const weight=reports===null?1:Math.log2(2+reports)*(broad?.55:1);
          species.places.push({city:broad?code:book.cities[sites[j]],weight,months});
        }
      });
      areas=byId.size?[...byId.values()]:null;
      if(areas&&!hasLand)areas.marineOnly=true;
      flight=null;
    }).catch(()=>{if(!req.signal.aborted){clear();attemptAt=now+30000}});
  }
  return {follow,clear};
}
