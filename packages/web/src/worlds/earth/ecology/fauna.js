import * as T from 'three';
import {G,hash2,makeRng} from '../../../core.js';
import {compactGraphics} from '../../../rendering/quality/index.js';
import {activity} from '../../../wildlife/activity.js';
import {batch} from '../regions/us/berkeley/campusWildlife.js';
import {campusResidents} from '../regions/us/berkeley/campusResidents.js';
import {nativeSpecies,wildlifeModel,wildlifeMotion,wildlifeSpecies} from './wildlifeModels.js';

const turn=Math.PI*2;
const oakEdge=[
  {name:'Aphelocoma californica',preferred_common_name:'California Scrub-Jay'},
  {name:'Spinus psaltria',preferred_common_name:'Lesser Goldfinch'}
];
const green=new Set(['woods','grass','scrub']);
function smooth(k){
  k=Math.min(1,Math.max(0,k));return k*k*(3-2*k);
}

// The parent is already positioned at the district origin. Contacts share
// each instance's actual pose, including the offset from its home range.
export function fauna(roads,ground,origin,blocked,root){
  const pose=new T.Object3D(),pools=new Map(),limit=compactGraphics?2:3;
  let now=0,nearest=null,best=0;
  function reset(){
    for(const p of pools.values())p.batch.dispose();
    pools.clear();nearest=null;
  }
  function occupied(x,z){
    for(const p of pools.values())for(const q of p.rows)
      if((x-q.x)**2+(z-q.z)**2<7*7)return true;
    return false;
  }
  function clear(x,z){
    const surface=roads.surface(x,z);
    return surface!=='water'&&surface!=='hard'&&surface!=='snow'&&surface!=='court'&&
      !blocked(x,z)&&roads.clearSite(x,z,.51)&&!roads.indoorHabitat(x,z,ground(x,z),.51);
  }
  function safe(q,kind,distributed=true){
    return roads.campusRange(q,-q.reach,q.reach,kind==='butterfly'?.85:.42,distributed);
  }
  function settle(p,x,z){
    // Stable small home ranges on a jittered grid. Test both ends before
    // choosing a range, never inside the animation loop. Keep living sites
    // longer than the initial search radius to avoid swapping at the edge.
    const i=Math.floor(x/17),j=Math.floor(z/17);
    let attempts=0;
    for(let n=0;n<25&&p.rows.length<limit&&attempts<4;n++){
      const k=(n+p.cursor)%25,a=i+k%5-2,b=j+Math.floor(k/5)-2;
      const u=(a+.13+.74*hash2(a,b,281))*17,v=(b+.13+.74*hash2(a,b,987))*17;
      const d=(x-u)**2+(z-v)**2;
      if(d<64||d>35*35||occupied(u,v))continue;
      if(p.oakEdge&&!green.has(roads.surface(u,v)))continue;
      attempts++;
      const rng=makeRng(Math.floor(hash2(a,b,317)*4294967296));
      const yaw=rng()*turn,dx=Math.sin(yaw),dz=Math.cos(yaw);
      const reach=p.def.kind==='bird'?.84:1.31;
      if(!clear(u,v)||!clear(u+reach*dx,v+reach*dz)||!clear(u-reach*dx,v-reach*dz))continue;
      if(!safe({x:u,z:v,dx,dz,reach},p.def.kind))continue;
      p.rows.push({x:u,z:v,dx,dz,yaw,reach,start:now,time:rng()*17,rate:rng.range(.86,1.13),
        scale:rng.range(.965,1.035)*p.def.size,name:p.name});
    }
    p.cursor=(p.cursor+7)%25;
  }
  function availability(def,c){
    const curve=def.kind==='rabbit'?[31,100,62]:def.kind==='squirrel'?[100,28,0]:[100,32,0];
    return activity({curve,cl:def.group,motion:def.kind},c);
  }
  function update(x,z,animals,campus,home,c){
    if(!root)return;
    const revision=roads.habitatVersion()+roads.waterVersion+roads.coverVersion+(home&&campus?roads.maskVersion:0);
    // Authored residents supplement both survey and live observation pools.
    for(const {id,name,routes} of campusResidents){
      let p=pools.get(id);
      const near=campus&&home&&routes.some(([u,v])=>(x-u)**2+(z-v)**2<52**2);
      if(!near){
        if(p){p.batch.dispose();pools.delete(id)}
        continue;
      }
      if(!p){
        const def=nativeSpecies.get(id);
        if(!def)continue;
        const rows=routes.map(([x,z,yaw,reach])=>({
          x,z,yaw,dx:Math.sin(yaw),dz:Math.cos(yaw),reach,start:now,time:turn+yaw*4,rate:1,scale:def.size,name
        }));
        p={taxon:def.taxon,name,def,rows,batch:batch(root,name,()=>wildlifeModel(def),rows.length,
          def.kind==='squirrel'?undefined:wildlifeMotion)};
        pools.set(id,p);
      }
      if(p.revision!==revision){
        for(const q of p.rows)q.unsafe=!safe(q,p.def.kind,false);
        p.revision=revision;
      }
      p.rate=availability(p.def,c);
    }
    for(const group of ['Aves','Finch','Insecta','Mammalia']){
      // Preserve the live native list everywhere else. A second bird costs
      // one instanced draw on these lawns and none in the wider world.
      const local=Boolean(campus&&(group==='Aves'||group==='Finch'));
      const t=local?oakEdge[group==='Aves'?0:1]:animals.get(group)?.find(t=>{
        const def=wildlifeSpecies(group,t);
        return def&&availability(def,c)>0;
      });
      let p=pools.get(group);
      const engaged=p?.rows.some(q=>q.contact?.trapped||q.contact?.held&&q.contact.until>now);
      if(engaged&&p.taxon!==t?.name){p.rate=0;continue}
      if(p&&(p.taxon!==t?.name||p.oakEdge!==local)){
        p.batch.dispose();pools.delete(group);p=null;
      }
      if(!t)continue;
      if(!p){
        const def=wildlifeSpecies(local?'Aves':group,t);
        p={def,oakEdge:local,taxon:t.name,name:t.preferred_common_name?.trim()||t.name,cursor:group.length,rows:[],
          batch:batch(root,t.preferred_common_name?.trim()||t.name,()=>wildlifeModel(def),limit,
            def.kind==='squirrel'?undefined:wildlifeMotion)};
        pools.set(group,p);
      }
      p.rate=availability(p.def,c);
      const changed=p.revision!==revision;
      p.rows=p.rows.filter(q=>{
        if((q.x-x)**2+(q.z-z)**2>=46*46)return false;
        if(!changed)return true;
        return (!p.oakEdge||green.has(roads.surface(q.x,q.z)))&&clear(q.x,q.z)&&safe(q,p.def.kind);
      });
      p.revision=revision;
      if(p.rate>0&&p.rows.length<limit)settle(p,x,z);
    }
  }
  function animate(x,z,time){
    now=time;nearest=null;best=11*11;
    for(const p of pools.values()){
      const kind=p.def.kind;
      for(const q of p.rows){
        if(q.unsafe&&!q.contact?.trapped&&!q.contact?.held)continue;
        if(!q.contact?.trapped&&hash2(Math.floor(q.x*10),Math.floor(q.z*10),287)>=p.rate)continue;
        const d=Math.hypot(q.x-x,q.z-z),s=q.scale*smooth((39-d)/8)*smooth((time-q.start)*1.5);
        if(s<.01)continue;
        const t=q.time+time*q.rate;
        let a,b,y,yaw,roll=0,swish,beat,dip,run;
        if(kind==='butterfly'){
          const theta=t*1.34;
          a=q.x+q.dx*Math.cos(theta)*q.reach+q.dz*.4*Math.sin(theta*2);
          b=q.z+q.dz*Math.cos(theta)*q.reach-q.dx*.4*Math.sin(theta*2);
          y=ground(a,b)+.81+.28*Math.cos(t*2.7)+.064*Math.sin(t*7);
          yaw=q.yaw+Math.atan2(.8*Math.cos(2*theta),-q.reach*Math.sin(theta));
          roll=.34*Math.cos(theta);
          swish=.47+.86*Math.sin(t*32);beat=dip=run=0;
        }else{
          const bird=kind==='bird',rabbit=kind==='rabbit',phase=t%12;
          const go=smooth((phase-.48)*.72),back=smooth((phase-6.48)*.72);
          const distance=q.reach*(2*(go-back)-1);
          const step=Math.max(Math.sin(Math.PI*go),Math.sin(Math.PI*back));
          const hops=Math.abs(Math.sin(t*(bird?12:rabbit?7.6:10)))*step;
          a=q.x+q.dx*distance;b=q.z+q.dz*distance;
          y=ground(a,b)+s*(.009+hops*(bird?.08:rabbit?.17:.07));
          yaw=q.yaw+Math.PI*(smooth(phase-5)+smooth(phase-11))+.08*Math.sin(t*2);
          dip=(1-step)*smooth((Math.sin(t*(bird?4.8:2.6))+.14)*1.4);
          swish=.27*Math.sin(t*2.1)+.083*Math.sin(t*5.2);
          beat=bird||rabbit?hops:Math.sin(t*20)*step;
          run=rabbit?.16*Math.sin(t*3.7)-.19*step:step;
        }
        pose.position.set(a,y,b);pose.rotation.set(0,yaw,roll,'YXZ');pose.scale.setScalar(s);
        if(G.sys.real?.wildlife?.observe(q,p.def.id,p.name,pose))continue;
        if(q.contact?.trapped){a=pose.position.x;b=pose.position.z;y=pose.position.y}
        p.batch.show(pose,swish,beat,dip,run);
        const r=(a-x)**2+(b-z)**2;
        if(r<best){
          best=r;nearest=q;q.labelX=a;q.labelZ=b;
          q.labelY=y+.15+s*(kind==='butterfly'?.09:kind==='bird'?.29:.6);
        }
      }
      p.batch.flush();
    }
    return nearest;
  }
  return {update,animate,reset,get birds(){
    for(const p of pools.values())if(p.def.kind==='bird'&&p.rate>0&&p.rows.length)return true;
    return false;
  }};
}
