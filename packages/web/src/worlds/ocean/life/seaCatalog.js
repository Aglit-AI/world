import {seabirds,byAphia} from '../../../wildlife/seabirds.js';
import {krillIndex} from '../../../wildlife/krillIndex.js';
import {diveProfiles} from './diveProfiles.js';
import {readPage} from '../../../journal/speciesReader.js';
import {cellAt} from '../../../wildlife/grid.js';
import {marineByName} from './marineLife.js';

// Persist AphiaIDs, never offsets into a particular release of the book.
const base=1000000000;
const page=(i,signal)=>readPage('sea-'+i+'.bin',signal);
function rowFor([name,a,kingdom,phylum,cl,order,family,shape,reports,local,en,depth]){
  const known=marineByName.get(name);
  if(name==='Stenella attenuata')en ||= 'Pantropical spotted dolphin';
  const bird=cl==='Aves'&&byAphia.get(a);
  if(bird){en=bird[1];depth=undefined}
  if(order==='Euphausiacea'&&!name.startsWith('Bentheuphausia '))shape='krill';
  const kind=kingdom==='Animalia'?'animal':kingdom==='Plantae'||shape==='kelp'||shape==='lettuce'?'plant':'taxon';
  const row=known?known.row.slice():[local||base+a,name,en||'',name==='Stenella attenuata'?'Delfín moteado pantropical':'',kind,cl,family,order,[],{}];
  row.life={aphia:a,kingdom,phylum,cl,shape:known?.shape||shape,reports,depth,local:row[0]};
  return row;
}
export async function seaRow(num,signal){
  const a=num-base,index=(await page('ref-'+(a%128),signal))[a];
  if(index==null)return;
  const data=(await page(Math.floor(index/512),signal))[index%512];
  if(data?.[1]===a)return rowFor(data);
}
const area=async(code,signal)=>(await page('cell-'+(code%512),signal))[code]||{};

// A local search reads only pages containing results. Empty visual groups
// include plankton, parasites and historical records, still mapped by ID.
export async function seaSearch(query,signal,point,position){
  const [total,keys]=await page('index',signal);
  const q=query.trim().toLowerCase().replace(/\s+/g,' ');
  const indices=point?Object.values(await area(cellAt(point.lat,point.lon),signal)).flat().sort((a,b)=>a-b):null;
  const start=keys.findIndex(k=>k>=q);
  const offset=Math.max(0,(start<0?keys.length:start)-1)*512;
  const count=indices?indices.length:total;
  let i=position??(indices?0:offset);
  while(i<count&&indices&&indices[i]<offset)i++;
  return {count,get position(){return i},get done(){return i>=count},async next(){
    const results=[];
    let pages=0;
    while(i<count&&results.length<40){
      const n=Math.floor((indices?indices[i]:i)/512);
      if(q&&keys[n]>q&&!keys[n].startsWith(q)){i=count;break}
      if(pages++>=4&&results.length)break;
      const entries=await page(n,signal);
      while(i<count&&results.length<40){
        const index=indices?indices[i]:i;
        if(Math.floor(index/512)!==n)break;
        const data=entries[index%512],name=data[0].toLowerCase();
        i++;
        if(name<q)continue;
        if(!name.startsWith(q)){i=count;break}
        results.push(rowFor(data));
      }
    }
    return results;
  }};
}

// Fallback envelopes for taxa without enough reported depths.
// Length in metres, deepest placement, mode and shallow limit.
const profiles={
  krill:[.022,0,'water'],hermit:[.12,1200],spider:[.11,4000],isopod:[.055,6000],amphipod:[.035,5500],
  barnacle:[.072,1600],slug:[.094,1600],tusk:[.085,3200],chiton:[.11,1000],
  brittle:[.23,6000],crinoid:[.32,4500],colony:[.19,2800],hydroid:[.105,1800],
  tunicate:[.14,3000],deepfan:[.73,3200],grass:[.54,35,'plant'],flatfish:[.38,1200],
  eel:[.67,2000],ray:[1.14,1400,'water'],puffer:[.24,200,'water'],pipefish:[.21,130,'water'],
  cuttle:[.36,600,'water'],comb:[.14,2000,'water'],salp:[.08,800,'water'],
  turtle:[.96,150,'water'],seal:[1.8,360,'water'],dolphin:[2.42,260,'water'],
  whale:[11,350,'water'],sirenian:[2.7,30,'water'],snake:[.87,80,'water'],
  snail:[.13,5800],bivalve:[.19,5000],bristle:[.2,6500],cucumber:[.32,7200],
  sponge:[.48,4800],mussel:[.12,140],shrimp:[.15,3000],lobster:[.38,600],
  crab:[.27,1600],star:[.31,5300],urchin:[.16,4300],octopus:[.54,1500],
  kelp:[1.45,30,'plant'],lettuce:[.32,45,'plant'],anemone:[.21,4200],
  plate:[.44,65],branch:[.54,45],fan:[.64,1400],
  fish:[.34,180,'water'],lantern:[.16,1300,'water',160],shark:[1.6,400,'water'],
  squid:[.54,1100,'water'],jelly:[.35,600,'water'],angler:[.26,2200,'water',300]
};
// Approximate adult lengths in metres for outliers. Reuse the same scales
// as authored schools where a fish already has a dive profile.
const lengths=new Map([
  ['Stenella attenuata',2.1],
  ['Euphausia superba',.05],['Prionace glauca',2.4],['Isurus oxyrinchus',2.6],
  ['Cetorhinus maximus',7.5],['Rhincodon typus',9],['Carcharodon carcharias',4.4],
  ['Mobula birostris',5],['Mola mola',1.9],['Balaenoptera musculus',24],
  ['Balaenoptera physalus',19],['Physeter macrocephalus',13],['Architeuthis dux',9]
]);
// Guide-only illustrations are independently framed and never placed or
// measured at the magnified size used by the guide.
export function seaSpec(row){
  const {shape,depth}=row.life;
  const bird=shape==='bird'&&byAphia.get(row.life.aphia);
  if(bird)return {row,shape,size:bird[2],mode:'air',guideOnly:true};
  const profile=profiles[shape];
  const [scale,limit,mode='floor',start=0]=profile||[1,0];
  const size=lengths.get(row[1])||diveProfiles[row[0]]?.[0]||scale;
  let min=start,max=limit;
  if(depth?.[0]>=5){
    const [,lo,hi]=depth;
    // Repeated survey depths often coincide. Keep a small placement margin.
    min=Math.max(0,lo-2);max=hi+2;
    if(mode==='plant')max=Math.min(max,limit);
  }
  return {row,shape,size,min,max,mode,spacing:shape==='krill'?3:mode==='water'?12:7,sites:[],regional:true,guideOnly:!profile||!depth||(shape==='krill'&&depth[0]<5)};
}

// Coarse depth bins in the regional index avoid fetching every species page
// to select a handful of depth-compatible groups. Check exact intervals later.
const bands=[10,30,60,100,200,400,800,1500,3000,5000,7000,11000];
// Plankton are represented as drifting patches, never enlarged individuals.
// Use only complete interior bins of sampled depth envelopes (>=5 records).
// Bare shapes have no defensible depth. A record count is not biomass.
const driftTypes=['copepod','pteropod','diatom','ciliate'];
function driftLayers(groups){
  const mask=new Uint8Array(bands.length);
  for(const key in groups){
    const [shape,low,high]=key.split(':'),kind=driftTypes.indexOf(shape);
    if(kind<0||high==null)continue;
    for(let i=Number(low)+1;i<Number(high);i++)mask[i]|=1<<kind;
  }
  return depth=>{
    const i=bands.findIndex(end=>depth<=end);
    return mask[i]||0;
  };
}
export async function neighbors(loc,seed,mobile,signal,floor,depth){
  const code=cellAt(...loc),groups=await area(code,signal);
  let state=seed^code;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223)>>>0)/4294967296;
  const buckets=new Map();
  // Old shards group krill and bottom shrimp together. Split only the
  // in-memory selection, leaving the shared survey page untouched.
  const candidates=[];
  for(const [key,ids] of Object.entries(groups)){
    if(key.split(':')[0]!=='shrimp'){candidates.push([key,ids]);continue}
    const bottom=[],pelagic=[];
    for(const i of ids)(krillIndex.has(i)?pelagic:bottom).push(i);
    if(bottom.length)candidates.push([key,bottom]);
    if(pelagic.length&&key.includes(':'))candidates.push([key.replace('shrimp','krill'),pelagic]);
  }
  for(const [key,ids] of candidates){
    const [shape,low,high]=key.split(':'),profile=profiles[shape];
    if(!profile)continue;
    const water=profile[2]==='water';
    const min=low==null?profile[3]||0:bands[low-1]||0;
    const max=high==null?profile[1]:bands[high];
    const target=water?depth:floor;
    if(!water&&floor-depth>(mobile?25:35))continue;
    if(min>target||target>max)continue;
    const interior=low==null||bands[low]<=target&&(bands[high-1]||0)>=target;
    let bucket=buckets.get(shape);
    if(!bucket){
      bucket={water,score:rand(),count:0,interior:false};
      buckets.set(shape,bucket);
    }
    if(bucket.interior&&!interior)continue;
    if(interior&&!bucket.interior){bucket.interior=true;bucket.count=0}
    bucket.count+=ids.length;
    if(rand()*bucket.count<ids.length)bucket.index=ids[Math.floor(rand()*ids.length)];
  }
  const choices=[...buckets.values()].sort((a,b)=>Number(b.interior)-Number(a.interior)||a.score-b.score);
  const budget=mobile?3:5;
  const selected=choices.filter(b=>b.water).slice(0,mobile?1:2);
  for(const choice of choices.filter(b=>!b.water).concat(choices)){
    if(selected.length>=budget)break;
    if(!selected.includes(choice))selected.push(choice);
  }
  const pages=new Map();
  async function resolve({index}){
    const n=Math.floor(index/512);
    if(!pages.has(n))pages.set(n,page(n,signal));
    const row=rowFor((await pages.get(n))[index%512]);
    if(marineByName.has(row[1]))return;
    const spec=seaSpec(row),target=spec.mode==='water'?depth:floor;
    if(!spec.guideOnly&&spec.min<=target&&target<=spec.max)return spec;
  }
  const found=(await Promise.all(selected.map(resolve))).filter(Boolean);
  // A coarse bin can overlap the dive even when the exact record misses it.
  if(!found.some(s=>s.mode==='water')){
    const spare=choices.filter(b=>b.water&&!selected.includes(b)).slice(0,mobile?1:2);
    const extra=(await Promise.all(spare.map(resolve))).filter(Boolean);
    found.push(...extra.slice(0,budget-found.length));
  }
  // Only request the finer grid for otherwise empty offshore water.
  // Keep the catalog and its depth filters authoritative for identity.
  if(floor>500&&depth<1200&&!found.some(s=>s.mode==='water')&&found.length<budget){
    const x=Math.floor(((loc[1]+540)%360)*1024/360);
    const y=Math.floor((loc[0]+90)*1024/180);
    try{
      const records=await readPage('offshore-records.bin',signal);
      const local=records[1024*y+x]||[];
      const start=Math.floor(rand()*local.length);
      for(let j=0;j<Math.min(2,local.length);j++){
        const spec=await resolve({index:local[(start+j)%local.length]});
        if(spec?.mode==='water'){found.push(spec);break}
      }
    }catch(error){
      signal.throwIfAborted();
      console.warn('Offshore reports unavailable',error);
    }
  }
  return {found,drift:driftLayers(groups)};
}

// No new distribution downloads. Only sample birds from the local marine
// page. Unknown/historical-only records live in the untyped group.
export async function surfaceBird(loc,seed,signal){
  const groups=await area(cellAt(...loc),signal),pool=[];
  for(const key in groups){
    if(key!=='bird'&&!key.startsWith('bird:'))continue;
    for(const index of groups[key])if(seabirds.has(index))pool.push(index);
  }
  if(!pool.length)return;
  const index=pool[seed%pool.length],profile=seabirds.get(index);
  const raw=(await page(Math.floor(index/512),signal))[index%512];
  if(raw?.[1]!==profile[0]||raw[4]!=='Aves')return;
  return {profile,row:rowFor(raw)};
}
