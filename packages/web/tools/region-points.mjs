// Rebuild the small settlement exceptions from a GeoNames cities15000 export.
// https://download.geonames.org/export/dump/ • CC BY 4.0
import {readFileSync,writeFileSync,renameSync} from 'node:fs';
import {roadLocation} from '../src/worlds/earth/streets/traffic/trafficWorld.js';
import {buildingRegion} from '../src/buildings/architecture/buildingRegions.js';
const file=new URL('./_local/workspace/generated/',import.meta.url);
const cities=readFileSync(process.argv[2],'utf8').trimEnd().split('\n').map(s=>{
 const [id,name,,,lat,lon,,type,code,,,,,,pop]=s.split('\t');
 return {id:+id,name,lat:+lat,lon:+lon,type,code,pop:+pop};
}).sort((a,b)=>b.pop-a.pop);
const anchors=new Map(),points=[],refs=[];
for(const {name,id,lat,lon,type,code,pop} of cities){
 if(type!=='PPLX'&&!anchors.has(code))anchors.set(code,[lat,lon,name,'settlement',code,id]);
 const hint=roadLocation(lat,lon).code;
 if(buildingRegion(hint,lat,lon)===buildingRegion(code,lat,lon))continue;
 // Adjust only a small core. Narrow further near competing settlements.
 // Do not infer a border or change any traffic, language or routing data.
 let radius=Math.min(2400,Math.max(500,Math.sqrt(pop)*6));
 const scale=Math.cos(lat*Math.PI/180);
 for(const other of cities){
   if(other.code===code||Math.abs(other.lat-lat)>.06)continue;
   const metres=111320*Math.hypot(lat-other.lat,(lon-other.lon)*scale);
   radius=Math.min(radius,.44*metres);
 }
 radius=Math.floor(radius);
 if(radius<110)continue;
 points.push([lat,lon,code,radius,hint]);
 refs.push({id,name,lat,lon,code,hint,radius});
}
function save(name,data){
 const path=new URL(name,file),tmp=new URL(name+'.'+process.pid+'.tmp',file);
 writeFileSync(tmp,JSON.stringify(data),{flag:'wx',mode:0o600});
 renameSync(tmp,path);
}
save('settlements-v1.json',[...anchors.values()].sort((a,b)=>a[4].localeCompare(b[4])));
save('region-points-v1.json',refs);
console.log(points.map(r=>'  '+JSON.stringify(r)).join(',\n'));
