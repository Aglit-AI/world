// Only answer for a neighbouring footprint. The named sites also have
// short offline introductions for visitors without a network connection.
import {t} from '../../../i18n.js';
const campus=[
  ["Living Water · St. John’s Presbyterian Church",t('cal.walk.livingWater.light',"Look up under the copper roof. The high windows soften the light that falls across the wooden pews."),"https://www.stjohnsberkeley.org/%E2%AD%90-facility-rentals/tour/"],
  ['Doe Memorial Library','Charles Doe left a quarter of his estate to build this library. The North Reading Room is inside.','https://www.berkeley.edu/map/doe-memorial-library/'],
  ['The Campanile (Sather Tower)','See the color change near the top? The tower is granite, but the pointed roof is white marble.','https://visit.berkeley.edu/campus-attractions/campanile-sather-tower/history-campanile/about'],
  ['Soda Hall','Soda Hall opened in 1994. Those little alcoves were designed for students and faculty to stop and talk between labs.','https://dac.berkeley.edu/node/2013'],
  ['Sather Gate','There was a wooden footbridge over Strawberry Creek here before Jane Sather funded the gate and bridge.','https://cshe.berkeley.edu/sites/default/files/rise_and_demise.pdf#page=103'],
  ['Zellerbach Hall','Bancroft Dance Studio is just next door, between Zellerbach and Haas Pavilion. Look for the wood shingles.','https://tdps.berkeley.edu/about/directions/bancroft'],
  ['Eucalyptus Grove','These blue gums started as a windbreak for a running track. Some grew to nearly 200 feet.','https://www.berkeley.edu/map/eucalyptus-grove/']
];
export const introductions=new Map(campus.map(([title,text,url])=>[title,{title,text,url}]));
const normalize=s=>s.toLowerCase().normalize('NFKC').replace(/\s*\([^)]*\)$/,'').trim();
export function buildingStory(frame,origin,buildings,facts,npc){
  const x=npc.x-origin.x,z=npc.z-origin.z;
  const site=npc.def.localGuide;
  let name='',best=24**2;
  if(typeof site==='object'&&Math.hypot(x-site.x,z-site.z)<8)name=site.name;
  if(!name&&frame.home){
    for(const b of buildings){
      if(!b.name||Math.hypot(x-b.x,z-b.z)>b.radius+24)continue;
      const loop=b.rim[0];
      for(let i=0;i<loop.length;i++){
        const [a,c]=loop[i],[u,v]=loop[(i+1)%loop.length],dx=u-a,dz=v-c;
        const t=Math.min(1,Math.max(0,((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz||1)));
        const d=(x-a-t*dx)**2+(z-c-t*dz)**2;
        if(d<best){name=b.name;best=d}
      }
    }
    if(Math.hypot(x-412,z-1212)<12||Math.hypot(x-449,z-1217)<15)
      name="Living Water · St. John’s Presbyterian Church";
    if((x+147.6)**2+(z-202)**2<16**2)name='Sather Gate';
  }
  if(!name)return;
  if(frame.home&&introductions.has(name))return introductions.get(name);
  const key=normalize(name);
  const article=facts.find(f=>{
    if(normalize(f.title)!==key)return false;
    const [u,v]=frame.position(f.lat,f.lon);
    return Math.hypot(x-u,z-v)<110;
  });
  if(article)return article;
  // No matched article. A location measured in the game can still be useful.
  if(typeof site!=='object')return {text:'That building beside us is '+name+'.'};
  return {text:'This is '+name+'. You’re on the '+(Math.abs(site?.nx)>Math.abs(site?.nz)?
    (site.nx>0?'east':'west'):(site?.nz>0?'south':'north'))+' side of the building.'};
}
