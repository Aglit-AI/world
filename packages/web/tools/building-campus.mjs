// Rebuild the private parcel evidence index from cached source vectors.
// Use the same map revision as each draft. Leave geometry and tiers intact.
import {readFileSync,existsSync,writeFileSync,renameSync} from 'node:fs';
import {decodeTile} from '../src/worlds/earth/districts/vector.js';
import {campusGrounds} from '../src/worlds/earth/regions/us/berkeley/campusGrounds.js';
const root=new URL('./_local/workspace/generated/',import.meta.url);
const drafts=new URL('coverage-v1/',root);
const load=name=>JSON.parse(readFileSync(new URL(name+'.json',drafts)));
const index={};
for(const key of new Set(['areas','settlements','academic'].flatMap(name=>load(name).map(r=>r.key)))){
  if(!existsSync(new URL(key+'.json',drafts)))continue;
  const {url,span,buildings}=load(key);
  const version=new URL(url).pathname.split('/')[2];
  if(!/^[0-9_]+pt$/.test(version)||!/^\d+-\d+$/.test(key))continue;
  const file=new URL('roof-study-v1/raw/'+version+'-'+key+'.pbf',root);
  if(!existsSync(file))continue;
  const grounds=campusGrounds();
  let count=0;
  decodeTile(Uint8Array.from(readFileSync(file)).buffer,0,0,span,(layer,type,tags,paths)=>{
    if(layer==='landuse'&&type===3&&['university','college'].includes(tags.class)){
      grounds.add(tags.class,paths);count++;
    }
  });
  const matches={};
  if(count){
    const groups=new Map();
    for(const b of buildings){
      const ring=b.path[0].map(([x,z])=>[x/10,z/10]);
      let x=0,z=0,size=0;
      for(let i=0;i<ring.length;i++){
        const [u,v]=ring[i],[a,c]=ring[(i+1)%ring.length];
        x+=u/ring.length;z+=v/ring.length;size+=(u*c-a*v)/2;
      }
      if(size<200||b.height>32)continue;
      const k=Math.floor(x/128)+','+Math.floor(z/128);
      if(!groups.has(k))groups.set(k,{houses:[]});
      groups.get(k).houses.push({id:b.id,height:b.height,size,rim:[ring]});
    }
    grounds.apply(groups);
    for(const {houses} of groups.values())for(const h of houses)if(h.campusGround)matches[h.id]=h.campusGround;
  }
  index[key]={url,matches};
}
const tmp=new URL('academic-parcels-'+process.pid+'.tmp',root);
writeFileSync(tmp,JSON.stringify(index),{flag:'wx',mode:0o600});
renameSync(tmp,new URL('academic-parcels-v1.json',root));
console.log(Object.keys(index).length,Object.values(index).reduce((n,r)=>n+Object.keys(r.matches).length,0));
