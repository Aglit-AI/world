// Apply the same roof sampler to the existing draft inventory. Run with
// named cities or --all. Only derived colours and source URLs persist.
import {readFileSync,writeFileSync,renameSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {roofService,roofRequest} from '../src/buildings/architecture/roofs/roofServices.js';
import {roofColours} from '../src/buildings/architecture/roofs/roofPatch.js';
import {projection} from '../src/worlds/earth/geography/projection.js';
const root=new URL('./_local/workspace/generated/coverage-v1/',import.meta.url);
const args=process.argv.slice(2);
const inside=(x,z,r)=>{
  let c=false;
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[i],[u,v]=r[j];
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)c=!c;
  }
  return c;
};
for(const {key,x,y,places} of JSON.parse(readFileSync(new URL('areas.json',root)))){
  if(!args.includes('--all')&&!places.some(p=>args.includes(p.name)))continue;
  const file=new URL(key+'.json',root);
  const mid=Object.assign(projection(),{ox:x,oz:y,span:1});
  const [lat,lon]=mid.coords(.5,.5);
  const source=roofService(lat,lon)||
    (['Paris','Lyon','Marseille'].includes(places[0].name)&&lat>41&&lat<51.2&&lon> -5.2&&lon<9.7?'IGN':null);
  if(!source)continue;
  const original=readFileSync(file,'utf8'),area=JSON.parse(original);
  if(area.imagery||area.buildings.some(b=>b.roof))continue;
  const span=area.span,w=1536,step=40075016.68557849/16384;
  const a=(x-8192)*step,b=(8192-y)*step;
  const bbox=[a,b-step,a+step,b].map(t=>t.toFixed(3)).join(',');
  const url=source==='IGN'?
    'https://data.geopf.fr/wms-r/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ORTHOIMAGERY.ORTHOPHOTOS&STYLES=&CRS=EPSG:3857&BBOX='+bbox+'&WIDTH='+w+'&HEIGHT='+w+'&FORMAT=image/jpeg':
    roofRequest(source,bbox,w);
  const sources=[url];
  let data;
  try{
    const buffer=execFileSync('curl',['-fsSL','--max-time','18',url],{maxBuffer:16<<20});
    data=execFileSync('python3',['-c',`from PIL import Image
import io,sys
im=Image.open(io.BytesIO(sys.stdin.buffer.read()))
assert im.size==(1536,1536)
assert max(hi-lo for lo,hi in im.getextrema()[:3])>=40
sys.stdout.buffer.write(im.convert('RGBA').tobytes())`],{input:buffer,maxBuffer:10<<20});
  }catch(e){console.warn(key,e.message.slice(0,120));process.exitCode=1;continue}
  const frame=Object.assign(projection(),{ox:x,oz:y,span});
  const photo=roofColours(frame,inside);
  photo.update({geo:[0,0,1/span,1/span],x:0,z:0,source,sources,w,data});
  let count=0;
  for(const draft of area.buildings){
    if(draft.coverageTier<3||draft.roof||draft.tile||draft.authored)continue;
    const rim=draft.path.map(r=>r.map(([u,v])=>[u/10,v/10])),r=rim[0];
    let x=0,z=0,size=0;
    for(let i=0;i<r.length;i++){
      const [u,v]=r[i],[a,b]=r[(i+1)%r.length];
      size+=(u*b-a*v)/2;x+=u/r.length;z+=v/r.length;
    }
    const paint=photo.colour({rim,size,x,z});
    if(!paint)continue;
    const rgb=paint.tile.slice(1).match(/../g).map(n=>parseInt(n,16));
    draft.roof={rgb,samples:paint.roofEvidence.samples,coverageTier:2,scope:'roof colour'};
    count++;
  }
  if(!count)throw Error('No supported footprints '+key);
  if(args.includes('--compare')){
    const head=Buffer.from(JSON.stringify({key,w,sources,source})+'\n');
    execFileSync(process.execPath,[new URL('building-aerial.mjs',import.meta.url).pathname],{
      input:Buffer.concat([head,data]),stdio:['pipe','inherit','inherit']});
  }
  console.log(key,places[0].name,source,count,area.buildings.length);
  if(!args.includes('--save'))continue;
  area.imagery={provider:source,urls:sources,scope:'roof colour only',retrieved:new Date().toISOString().slice(0,10)};
  if(original!==readFileSync(file,'utf8'))throw Error('Concurrent change '+key);
  const tmp=new URL(key+'.'+process.pid+'.tmp',root);
  writeFileSync(tmp,JSON.stringify(area),{flag:'wx',mode:0o600});
  renameSync(tmp,file);
}
