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
  const path=join(out,'src/berkeley/popularGeographyIndex.js');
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
  const loader=join(out,'src/berkeley/popularGeography.js');
  const code=await readFile(loader,'utf8');
  const dependency="import {packs,cells} from './popularGeographyIndex.js';";
  if(!code.includes(dependency))throw Error('Missing geography index import');
  const table='const packs='+JSON.stringify(result.packs)+',cells='+JSON.stringify(result.cells)+';';
  await writeFile(loader,code.replace(dependency,table));
  await unlink(path);
  await compileTerrain(out);
}

// Authoring packs are ordered by geographic proximity. Split only at tile
// boundaries and verify every source before replacing the release index.
export async function compileTerrain(out){
  const path=join(out,'src/berkeley/terrainLayers.js');
  const source=await readFile(path,'utf8');
  const data=JSON.parse(source.match(/^export const terrainLayers=(.+);$/m)[1]);
  const file=h=>{
    if(!/^[a-f0-9]{64}$/.test(h))throw Error('Invalid terrain file');
    return join(out,'assets/geography',h+'.bin');
  };
  const groups=data.packs.map(()=>[]),published=[],known=new Set(data.packs);
  for(const kind of ['extra','surveys']){
    for(const [key,row] of Object.entries(data[kind])){
      if(row===null&&kind==='surveys')continue;
      if(typeof row==='string'){
        if(hash(await readFile(file(row)))!==row)throw Error('Invalid survey '+key);
        known.add(row);
        continue;
      }
      const [pack,start,size]=row;
      if(!groups[pack]||!row.every(Number.isSafeInteger)||start<0||size<=0)throw Error('Invalid tile '+key);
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
      if(row[1]!==end||end+row[2]>bytes.length)throw Error('Bad terrain offset');
      if(end>base&&end+row[2]-base>512*1024)await emit();
      row[0]=published.length;
      row[1]-=base;
      end+=row[2];
    }
    if(!end||end!==bytes.length)throw Error('Incomplete terrain index');
    await emit();
  }
  for(const h of data.packs)if(!published.includes(h))await unlink(file(h));
  data.packs=published;
  await writeFile(path,'export const terrainLayers='+JSON.stringify(data)+';\n');
}
