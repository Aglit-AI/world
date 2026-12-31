// Keep compact packs in the checkout. In release output a cold landing should
// fetch just its cell, even on hosts which ignore HTTP byte ranges.
import {createHash} from 'node:crypto';
import {readFile,writeFile,unlink} from 'node:fs/promises';
import {join} from 'node:path';

const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
export async function splitGeography({packs,cells},read,save){
  const groups=packs.map(()=>[]),digests=[],index={},seen=new Map();
  for(const [id,[pack,start,...sizes]] of Object.entries(cells)){
    if(!groups[pack]||!Number.isSafeInteger(start)||start<0||sizes.length!==3||
        sizes.some(n=>!Number.isSafeInteger(n)||n<=0))throw Error('Invalid geography record '+id);
    groups[pack].push([id,start,sizes]);
  }
  for(const [i,digest] of packs.entries()){
    if(!/^[0-9a-f]{64}$/.test(digest))throw Error('Invalid geography filename');
    const bytes=await read(digest);
    if(hash(bytes)!==digest)throw Error('Invalid geography checksum '+digest);
    let offset=0;
    for(const [id,start,sizes] of groups[i].sort((a,b)=>a[1]-b[1])){
      const end=start+sizes[0]+sizes[1]+sizes[2];
      if(start!==offset||end>bytes.length)throw Error('Invalid geography offsets '+id);
      const cell=bytes.subarray(start,end),key=hash(cell);
      if(!seen.has(key)){
        if(key!==digest)await save(key,cell);
        seen.set(key,digests.length);
        digests.push(key);
      }
      index[id]=[seen.get(key),0,...sizes];
      offset=end;
    }
    if(offset!==bytes.length)throw Error('Unindexed geography data');
  }
  return {packs:digests,cells:index};
}

// Only the disposable release directory is changed. Never import or evaluate
// a generated script from a release being packed.
export async function compileGeography(out){
  const path=join(out,'src/worlds/earth/districts/popularGeographyIndex.js');
  const source=await readFile(path,'utf8');
  const data=name=>JSON.parse(source.match(new RegExp('^export const '+name+'=(.+);$','m'))[1]);
  const packs=data('packs'),cells=data('cells');
  const file=h=>join(out,'assets/geography',h+'.bin');
  const keep=new Set(packs);
  const result=await splitGeography({packs,cells},h=>readFile(file(h)),
    (h,b)=>keep.has(h)?undefined:writeFile(file(h),b,{flag:'wx'}));
  for(const h of result.packs)keep.delete(h);
  for(const h of keep)await unlink(file(h));
  // Inline the lookup in the small loader to avoid a blocking import round trip.
  const loader=join(out,'src/worlds/earth/districts/popularGeography.js');
  const code=await readFile(loader,'utf8');
  const dependency="import {packs,cells} from './popularGeographyIndex.js';";
  if(!code.includes(dependency))throw Error('Missing geography index import');
  const table='const packs='+JSON.stringify(result.packs)+',cells='+JSON.stringify(result.cells)+';';
  await writeFile(loader,code.replace(dependency,table));
  await unlink(path);
  await compileTerrain(out);
  await compileStreetNeighbors(out);
  await compileSegments(out,'depthIndex',['depth']);
  await compileRegions(out,result.cells);
}

// Authoring packs are ordered by geographic proximity. Split only at tile
// boundaries and verify every source before replacing the release index.
export async function compileTerrain(out){
  await compileSegments(out,'terrainLayers',['extra','surveys']);
}

async function compileStreetNeighbors(out){
  await compileSegments(out,'streetNeighbors',['cells']);
}

function geographyModule(out,name){
  const dir=name==='terrainLayers'?'src/worlds/earth/geography':'src/worlds/earth/districts';
  return join(out,dir,name+'.js');
}

async function compileSegments(out,name,sections){
  const path=geographyModule(out,name);
  const source=await readFile(path,'utf8');
  const prefix='export const '+name+'=';
  const data=JSON.parse(source.match(new RegExp('^'+prefix+'(.+);$','m'))[1]);
  const file=h=>{
    if(!/^[a-f0-9]{64}$/.test(h))throw Error('Invalid terrain file');
    return join(out,'assets/geography',h+'.bin');
  };
  const groups=data.packs.map(()=>[]),published=[],known=new Set(data.packs);
  for(const kind of sections){
    for(const [key,row] of Object.entries(data[kind])){
      if(row===null&&kind==='surveys')continue;
      if(kind!=='cells'&&typeof row==='string'){
        if(hash(await readFile(file(row)))!==row)throw Error('Invalid survey '+key);
        known.add(row);
        continue;
      }
      const [pack,start,...sizes]=row;
      if(!groups[pack]||!row.every(Number.isSafeInteger)||start<0||
          sizes.length!==(kind==='cells'?2:1)||sizes.some(size=>size<=0))throw Error('Invalid tile '+key);
      groups[pack].push(row);
    }
  }
  for(const [index,h] of data.packs.entries()){
    const bytes=await readFile(file(h));
    if(hash(bytes)!==h)throw Error('Invalid terrain pack '+h);
    let base=0,end=0;
    async function emit(){
      const chunk=bytes.subarray(base,end),digest=hash(chunk);
      if(!known.has(digest))await writeFile(file(digest),chunk,{flag:'wx'});
      known.add(digest);
      published.push(digest);
      base=end;
    }
    for(const row of groups[index].sort((a,b)=>a[1]-b[1])){
      const size=row[2]+(row[3]??0);
      if(row[1]!==end||end+size>bytes.length)throw Error('Bad terrain offset');
      // Preserve the original neighborhood packs for secondary street and
      // depth layers. Landing and terrain tiles still load independently.
      if(name==='terrainLayers'&&end>base&&end+size-base>512*1024)await emit();
      row[0]=published.length;
      row[1]-=base;
      end+=size;
    }
    if(!end||end!==bytes.length)throw Error('Incomplete terrain index');
    await emit();
  }
  for(const h of data.packs)if(!published.includes(h))await unlink(file(h));
  data.packs=published;
  await writeFile(path,prefix+JSON.stringify(data)+';\n');
}

// Leave only the direct landing records on the startup path. Share an
// on-demand lookup across terrain, roads and buildings in the same z6 area.
async function compileRegions(out,cells){
  const file=name=>geographyModule(out,name);
  const read=async name=>{
    const code=await readFile(file(name),'utf8');
    return JSON.parse(code.match(new RegExp('^export const '+name+'=(.+);$','m'))[1]);
  };
  const terrain=await read('terrainLayers'),streets=await read('streetNeighbors');
  const zones=new Map(),surveys={};
  for(const [table,kind] of [[terrain,'extra'],[terrain,'surveys'],[streets,'cells']]){
    for(const [key,row] of Object.entries(table[kind])){
      const id=Number(key),z=((id&16383)>>8)+64*(id>>22);
      const record=Array.isArray(row)?[table.packs[row[0]],...row.slice(1)]:row;
      if(cells[key]){
        if(kind==='surveys')surveys[key]=record;
        continue;
      }
      if(!zones.has(z))zones.set(z,{cells:{},extra:{},surveys:{}});
      zones.get(z)[kind][key]=record;
    }
  }
  for(const [id,data] of zones){
    await writeFile(file('geoRegion'+id),'export default '+JSON.stringify(data)+';\n',{flag:'wx'});
  }
  const lookup=[
    'const regions=new Set('+JSON.stringify([...zones.keys()])+');',
    'const surveys='+JSON.stringify(surveys)+';',
    'async function lookup(id,kind){',
    '  if(cells[id])return kind==="surveys"?surveys[id]:undefined;',
    '  const z=((id&16383)>>8)+64*(id>>22);',
    '  if(!regions.has(z))return;',
    '  return (await import("./geoRegion"+z+".js")).default[kind][id];',
    '}'
  ].join('\n');
  const loader=file('popularGeography'),code=await readFile(loader,'utf8');
  const start=code.indexOf('// Regional lookup starts'),end=code.indexOf('// Regional lookup ends');
  if(start<0||end<start)throw Error('Missing regional lookup');
  await writeFile(loader,code.slice(0,start)+lookup+'\n'+code.slice(end));
  await unlink(file('streetNeighbors'));
  await unlink(file('terrainLayers'));
}
