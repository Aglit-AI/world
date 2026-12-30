// Fill gaps outside the original centre sample with the same z16 USGS
// imagery and interior-pixel filter used by the streamed skyline.
// node tools/building-usgs.mjs [--save] 'Stanford · Main Quad' ...
import {readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {roofColours} from '../src/buildings/architecture/roofs/roofPatch.js';
import {projection} from '../src/worlds/earth/geography/projection.js';
const root=new URL('./_local/workspace/generated/coverage-v1/',import.meta.url);
const reports=new URL('../usgs-fill-v1/',root);
const args=process.argv.slice(2);
const inside=(x,z,r)=>{
  let c=false;
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[i],[u,v]=r[j];
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)c=!c;
  }
  return c;
};
const base='https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/16/';
const read=f=>readFileSync(f,'utf8');
for(const {key,x:ox,y:oz,places} of JSON.parse(read(new URL('areas.json',root)))){
  if(!places.some(p=>args.includes(p.name)))continue;
  const file=new URL(key+'.json',root),original=read(file),area=JSON.parse(original);
  if(area.imagery?.provider!=='USGS'||area.imagery.urls.some(u=>!u.startsWith(base)))continue;
  const {span,buildings}=area;
  const frame=Object.assign(projection(),{span,ox,oz});
  const w=1024,photo=roofColours(frame,inside);
  // Transparent gaps prevent a failed or blank response contributing paint.
  const urls=Array.from({length:16},(_,i)=>base+(4*oz+(i>>2))+'/'+(4*ox+i%4));
  const raw=execFileSync('python3',['-c',`
from PIL import Image
import io,sys,subprocess,time
out=Image.new("RGBA",(1024,1024))
for i,url in enumerate(sys.argv[1:]):
    time.sleep(.25)
    try:
        data=subprocess.check_output(["curl","-fsS","--max-time","7",url])
        im=Image.open(io.BytesIO(data)).convert("RGB")
        if im.size!=(256,256) or max(b-a for a,b in im.getextrema())<40: continue
        out.paste(im,(256*(i%4),256*(i//4)))
    except (subprocess.CalledProcessError,OSError): continue
sys.stdout.buffer.write(out.tobytes())`,...urls],{maxBuffer:5<<20});
  if(raw.length!==w*w*4)throw Error('Invalid mosaic');
  const available=urls.map((url,i)=>raw[4*(256*(i%4)+256*(i>>2)*w)+3]===255);
  const sources=urls.filter((_,i)=>available[i]);
  photo.update({geo:[0,0,1/span,1/span],x:0,z:0,source:'USGS',sources,w,data:raw});
  const retrieved=new Date().toISOString().slice(0,10);
  const before=buildings.filter(b=>b.roof).length,records=[];
  for(const b of buildings){
    if(b.roof||b.coverageTier<3||b.tile||b.authored)continue;
    const rim=b.path.map(r=>r.map(([x,z])=>[x/10,z/10])),ring=rim[0];
    let x=0,z=0,size=0;
    for(let i=0;i<ring.length;i++){
      const [u,v]=ring[i],[a,d]=ring[(i+1)%ring.length];
      size+=(u*d-a*v)/2;x+=u/ring.length;z+=v/ring.length;
    }
    const paint=photo.colour({...b,rim,x,z,size});
    if(!paint)continue;
    const [xs,zs]=[0,1].map(i=>ring.map(p=>p[i]*4/span));
    const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...zs),bottom=Math.max(...zs);
    if(left<0||top<0||right>=4||bottom>=4)continue;
    const used=[];
    for(let i=Math.floor(left);i<=right;i++)for(let j=Math.floor(top);j<=bottom;j++)used.push(4*j+i);
    if(used.some(i=>!available[i]))continue;
    const rgb=paint.tile.slice(1).match(/../g).map(s=>parseInt(s,16));
    b.roof={coverageTier:2,scope:'roof colour',samples:paint.roofEvidence.samples,rgb,
      imagery:{provider:'USGS',retrieved,urls:used.map(i=>urls[i]),scope:'roof colour only'}};
    records.push({id:b.id,location:paint.roofEvidence.location,roof:b.roof});
  }
  const report={key,name:places[0].name,before,added:records.length,total:buildings.length,tiles:sources.length};
  console.log(JSON.stringify(report));
  if(!args.includes('--save')||!records.length)continue;
  mkdirSync(reports,{recursive:true});
  const stamp=Date.now();
  writeFileSync(new URL(key+'-'+stamp+'.json',reports),JSON.stringify({...report,records,trainingEligible:false}),{mode:0o600,flag:'wx'});
  const tmp=new URL(key+'.'+process.pid+'.tmp',root);
  writeFileSync(tmp,JSON.stringify(area),{mode:0o600,flag:'wx'});
  if(read(file)!==original)throw Error('Concurrent update '+key);
  renameSync(tmp,file);
}

