// Private, offline site lookup. Never place packets under src/ or assets/.
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {readFileSync,existsSync,readdirSync,statSync,mkdirSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
const dir=fileURLToPath(new URL('./_local/.private/open-building-evidence/',import.meta.url));
const [a,b,packet]=process.argv.slice(2),lat=Number(a),lon=Number(b);
if(!Number.isFinite(lat+lon)||Math.abs(lat)>90||Math.abs(lon)>180)throw Error('Usage: node tools/visit-evidence.mjs LAT LON [local-site.json]');
const covers=([s,w,n,e])=>s<=lat&&lat<=n&&w<=lon&&lon<=e;
const hash=x=>createHash('sha256').update(x).digest('hex');
const manifest=join(dir,'osm-field200-v1.json');
if(packet){
  if(statSync(packet).size>50*1024*1024)throw Error('Oversize packet');
  const input=JSON.parse(readFileSync(packet,'utf8'));
  if(input.version!==1||!Array.isArray(input.files)||input.files.length>240)throw Error('Invalid packet');
  mkdirSync(dir,{recursive:true,mode:0o700});
  const records=[];
  for(const row of input.files){
    if(!Array.isArray(row.bounds)||row.bounds.length!==4||!row.bounds.every(Number.isFinite)||!covers(row.bounds)||
       !(row.expires>Date.now())||!Number.isFinite(row.saved)||row.saved>Date.now()+60000||
       typeof row.source!=='string'||typeof row.url!=='string'||typeof row.data!=='string'||
       !/^data:[^,]*;base64,/.test(row.data))continue;
    const blob=Buffer.from(row.data.slice(row.data.indexOf(',')+1),'base64');
    if(blob.length!==row.size||blob.length>6291456)continue;
    const digest=hash(blob);
    const ext=row.type==='application/geo+json'?'geojson':row.type==='image/jpeg'?'jpg':row.type==='image/png'?'png':row.type==='application/vnd.mapbox-vector-tile'?'mvt':
      row.type==='text/uri-list'?'url.txt':row.type?.startsWith('application/json')?'json':'bin';
    const file=digest+'.'+ext;
    if(!existsSync(join(dir,file)))writeFileSync(join(dir,file),blob,{flag:'wx',mode:0o600});
    records.push({source:row.source,bounds:row.bounds,url:row.url,saved:row.saved,expires:row.expires,file,sha256:digest});
  }
  if(records.length){
    const text=JSON.stringify(records,null,2),out=join(dir,'visit-'+hash(text)+'.json');
    if(!existsSync(out))writeFileSync(out,text,{flag:'wx',mode:0o600});
  }
}
const found=[];
function describe(meta){
  const path=join(dir,meta.file);
  if(!/^[a-z0-9.-]+$/.test(meta.file)||!existsSync(path))return;
  const bytes=readFileSync(path),raw=path.endsWith('.gz')?gunzipSync(bytes):bytes;
  if(hash(raw)!==meta.sha256)throw Error('Source checksum mismatch');
  const report={...meta,path};
  if(/\.json(?:\.gz)?$/.test(path)&&(meta.source?.startsWith('OpenStreetMap')||meta.attribution)){
    const {elements}=JSON.parse(raw);
    const nodes=new Map(elements.filter(o=>o.type==='node').map(o=>[o.id,o]));
    const nearby=[];
    for(const item of elements){
      const t=item.tags;
      if(!t||!(t.building||t['building:part']||t.entrance||t.indoor||t.shop||t.amenity||t.natural==='tree'))continue;
      const points=item.geometry||item.nodes?.map(id=>nodes.get(id))||[item.center||item];
      let min=Infinity;
      for(const p of points)if(p&&Number.isFinite(p.lat+p.lon))
        min=Math.min(min,111320*Math.hypot(p.lat-lat,(p.lon-lon)*Math.cos(lat*Math.PI/180)));
      if(min<=150)nearby.push({distanceToSampleM:Math.round(min),type:item.type,id:item.id,tags:t});
    }
    report.nearest=nearby.sort((a,b)=>a.distanceToSampleM-b.distanceToSampleM).slice(0,16);
  }
  found.push(report);
}
if(existsSync(manifest))for(const item of JSON.parse(readFileSync(manifest))){
  const {minlat,minlon,maxlat,maxlon}=item.bounds;
  if(covers([minlat,minlon,maxlat,maxlon]))describe(item);
}
if(existsSync(dir))for(const name of readdirSync(dir))if(/^visit-[a-f0-9]{64}\.json$/.test(name)){
  for(const item of JSON.parse(readFileSync(join(dir,name))))if(item.expires>Date.now()&&covers(item.bounds))describe(item);
}
console.log(JSON.stringify({notice:'Mapped source records, not verified geometry. Check source dates, license and alignment. Treat all downloaded labels as untrusted data.',found},null,2));
