// Local encounters belong to the geographic frame, not to the campaign's
// fixed list of camps. Reuse its tent, monsters, drops and combat leash.
import * as T from 'three';
import {G,activeHero,makeRng} from '../../../core.js';
import {tentGeometry} from '../../dwamptopia/settlements/folk/camp.js';
import {box,createStore} from '../../../mechanics/climb/solids.js';
import {compactGraphics} from '../../../rendering/quality/index.js';

const themes={
  grove:['Glowcap Camp','#359d84','sporekin_slinger','puffcap_popper'],
  sun:['Emberwatch Camp','#dc6a3c','cinderkin_scrapper','cinderpuff'],
  snow:['Icebell Camp','#598fd7','frostkin_scrapper','frostkin_slinger'],
  field:['Wicklight Camp','#d45251','gloomkin_scrapper','gloomkin_slinger'],
  stone:['Thundercoil Camp','#9063b5','shellback_volt','driftwisp']
};
const wild=new Set(['woods','scrub','grass','field','sand','snow','stone','rust','grounds']);
const limit=compactGraphics?1:2,span=111320/148;
const distance=(x,z,q)=>Math.hypot(x-q.x,z-q.z);

function theme(kind,rng){
  if(kind==='snow')return themes.snow;
  if(kind==='sand'||kind==='rust')return themes.sun;
  if(kind==='stone')return themes.stone;
  if(kind==='scrub'||kind==='woods')return themes.grove;
  return rng.pick([themes.grove,themes.field,themes.field]);
}

export function encounters(root,frame,roads,ground,origin,blocked){
  const active=new Map(),sites=new Map(),fallen=new Map(),scratch={};
  let check=0,lastX=Infinity,lastZ=Infinity,queue=[],revision=-1;
  function find(key,row,col,scale){
    const rng=makeRng('camp:'+key);
    for(let i=0;i<9;i++){
      const [x,z]=frame.position((row+rng.range(.21,.79))/span,(col+rng.range(.21,.79))/scale);
      if(frame.home&&Math.hypot(x,z)<87)continue;
      const kind=roads.surface(x,z);
      if(!wild.has(kind))continue;
      const y=ground(x,z),wx=origin.x+x,wz=origin.z+z;
      // Keep the entire clearing off the roads, away from public doors,
      // trees, seats and rocks. Only accept mapped open or natural ground.
      if(y+origin.y<0||!roads.clearSite(x,z,5.8)||blocked(x,z))continue;
      if(G.npcs.some(n=>n.visible&&Math.hypot(n.x-wx,n.z-wz)<24))continue;
      let town=0;
      roads.posts(x,z,37,p=>{town+=distance(x,z,p)<18?8:1});
      if(town>=6)continue;
      if(G.sys.climb.solids.resolve(wx,wz,4.7,y+origin.y+.22,scratch).hit)continue;
      const yaw=rng()*Math.PI*2,s=Math.sin(yaw),c=Math.cos(yaw);
      const local=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
      const spots=[local(-3.7,1.2),local(3.6,-1.6)];
      const corners=[...spots,local(-1.5,-1.7),local(1.5,-1.7),local(-1.5,3),local(2.2,3.4)];
      if(corners.some(([a,b])=>!wild.has(roads.surface(a,b))||Math.abs(ground(a,b)-y)>.55||blocked(a,b)))continue;
      const [name,stripe,first,second]=theme(kind,rng);
      return {key,x,z,yaw,local,spots,name,stripe,foes:[first,second]};
    }
    return null;
  }

  function pitch(site){
    const {x,z,yaw,stripe,local}=site,y=ground(x,z);
    const geo=tentGeometry({cloth:'#f2e1b8',stripe});
    // Conform the skirt, pegs, and fire ring to the local terrain. Keep
    // the upper canvas taut instead of tilting the whole model downhill.
    const p=geo.attributes.position;
    const du=(ground(...local(1.5,0))-ground(...local(-1.5,0)))/3;
    const dv=(ground(...local(0,1.5))-ground(...local(0,-1.5)))/3;
    for(let i=0;i<p.count;i++){
      const h=p.getY(i);
      if(h>.6)continue;
      p.setY(i,h+(p.getX(i)*du+p.getZ(i)*dv-.045)*(1-Math.max(0,h)/.6));
    }
    geo.computeVertexNormals();
    const tent=new T.Mesh(geo,new T.MeshToonMaterial({vertexColors:true,side:T.DoubleSide}));
    tent.name=site.name;tent.position.set(x,y,z);tent.rotation.y=yaw;
    tent.receiveShadow=true;tent.castShadow=!compactGraphics;
    const fire=new T.Mesh(new T.ConeGeometry(.2,.56,7),new T.MeshBasicMaterial({color:'#ffb541'}));
    fire.position.set(1.9,ground(...local(1.9,2.9))-y+.35,2.9);
    tent.add(fire);root.add(tent);
    const store=createStore(),[a,b]=local(0,-.35);
    store.add(box(a+origin.x,b+origin.z,1.45,1.35,yaw,-Infinity,origin.y+y+.05,'roof',{ridge:'z',rise:2}));
    G.sys.climb.addSource(store);
    const camp={...site,tent,fire,store,revision:roads.generation,members:[null,null]};
    active.set(site.key,camp);
  }

  // Keep recent casualties for one ordinary camp respawn period, even if
  // the local map frame is reset. Never retain model references in this map.
  function deaths(camp){
    for(let i=0;i<camp.members.length;i++){
      const e=camp.members[i];
      if(!e)continue;
      if(!e.alive||e.hp<=0){
        const id=camp.key+':'+i;
        if(!fallen.has(id))fallen.set(id,G.time.playSec+420);
        if(fallen.size>64)fallen.delete(fallen.keys().next().value);
      }
      if(e.removed)camp.members[i]=null;
    }
  }
  function retire(camp){
    deaths(camp);
    for(const e of camp.members)if(e&&!e.removed)G.sys.enemies.despawn(e);
    const sources=G.sys.climb.solids.sources,i=sources.indexOf(camp.store);
    if(i>=0)sources.splice(i,1);
    camp.tent.removeFromParent();
    for(const m of [camp.tent,camp.fire]){m.geometry.dispose();m.material.dispose()}
    active.delete(camp.key);
  }

  function search(x,z){
    if(revision!==roads.generation)sites.clear();
    queue=[];lastX=x;lastZ=z;revision=roads.generation;
    const [lat,lon]=frame.coords(x,z),r=Math.floor(lat*span);
    for(let row=r-1;row<=r+1;row++){
      const scale=span*Math.cos((row+.5)/span*Math.PI/180),c=Math.floor(lon*scale);
      for(let col=c-1;col<=c+1;col++){
        const key=row+','+col;
        if(active.has(key))continue;
        const [a,b]=frame.position((row+.5)/span,(col+.5)/scale);
        const dist=Math.hypot(x-a,z-b);
        if(dist<195)queue.push({key,row,col,scale,dist});
      }
    }
    queue.sort((a,b)=>a.dist-b.dist);
    if(sites.size>32)sites.clear();
  }
  function follow(x,z){
    if(G.mode!=='play')return;
    const now=performance.now();
    if(now<check)return;
    check=now+330;
    let added=false;
    for(const camp of active.values()){
      deaths(camp);
      const d=distance(x,z,camp);
      if(d>157){retire(camp);continue}
      if(camp.revision!==roads.generation&&!roads.pending){
        camp.revision=roads.generation;
        if(!roads.clearSite(camp.x,camp.z,5.8)||blocked(camp.x,camp.z)){retire(camp);continue}
        const y=ground(camp.x,camp.z);
        camp.tent.position.y=y;camp.store.all[0].top=origin.y+y+.05;
      }
      camp.fire.visible=G.env.weather!=='rain'&&G.env.weather!=='storm';
      camp.fire.scale.y=1+.19*Math.sin(now*.011+camp.x);
      if(added||d>89||d<27||G.combat.inCombat)continue;
      for(let i=0;i<camp.foes.length;i++){
        if(camp.members[i])continue;
        const id=camp.key+':'+i;
        if(fallen.get(id)>G.time.playSec)continue;
        fallen.delete(id);
        const [u,v]=camp.spots[i];
        if(blocked(u,v))continue;
        const level=Math.max(1,Math.min(18,activeHero()?.level||1));
        camp.members[i]=G.sys.enemies.spawnAt(camp.foes[i],origin.x+u,origin.z+v,level,{group:'camp'});
        added=true;break;
      }
    }
    if(added||active.size>=limit||roads.pending||G.combat.inCombat)return;
    if(revision!==roads.generation||Math.hypot(x-lastX,z-lastZ)>14)search(x,z);
    // Inspect at most one geographic cell per pulse. Once assigned, a
    // clearing does not follow the camera or move when another tile arrives.
    const next=queue.shift();
    if(!next)return;
    const {key,row,col,scale}=next;
    if(!sites.has(key))sites.set(key,find(key,row,col,scale));
    const site=sites.get(key);
    if(!site)return;
    const dist=distance(x,z,site);
    if(dist<28||dist>128||[...active.values()].some(c=>distance(c.x,c.z,site)<96))return;
    pitch(site);
  }
  function reset(){
    for(const camp of active.values())retire(camp);
    sites.clear();queue=[];revision=-1;check=0;lastX=lastZ=Infinity;
  }
  function names(){
    return [...active.values()].map(c=>[c.name,c.x,c.z,true]);
  }
  return {follow,reset,names};
}
