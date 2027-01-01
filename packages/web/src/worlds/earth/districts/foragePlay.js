// A portable, untimed walk. The five lights only exist in the local scene.
import * as T from 'three';
import {G,emit} from '../../../core.js';
import {t,locale} from '../../../i18n.js';
import {locationKey} from './atlas.js';

const say=(key,en,es,values)=>t('wisp.'+key,locale.startsWith('es')?es:en,values);
const tell=text=>emit('toast',{kind:'info',text});
const colors=[0xffbd38,0x36ebdc,0xff7f94,0xb39aff,0xbffa45],total=colors.length;
const names=()=>[
  say('honey','Honey','Miel'),say('tide','Tide','Marea'),say('coral','Coral','Coral'),
  say('dusk','Dusk','Ocaso'),say('lime','Lime','Lima')
];
const tau=2*Math.PI;

// One shared falloff texture. Transparent halos respect the world's depth test.
function glow(){
  const size=32,bytes=new Uint8Array(size*size*4);
  for(let i=0;i<size*size;i++){
    const d=Math.hypot(i%size-15.5,Math.floor(i/size)-15.5)/16;
    bytes.set([255,255,255,Math.round(220*Math.max(0,1-d)**2)],4*i);
  }
  const map=new T.DataTexture(bytes,size,size);
  map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
  return map;
}
function lights(root){
  const group=new T.Group(),gem=new T.OctahedronGeometry(.195),wing=new T.IcosahedronGeometry(1,0);
  const white=new T.MeshBasicMaterial({color:0xfff8d3}),map=glow();
  const prism=new T.TorusGeometry(.33,.014,5,28);
  const active=new T.MeshBasicMaterial({color:colors[0]});
  const halo=new T.Mesh(prism,active);
  group.add(halo);root.add(group);
  const jewels=colors.map(color=>{
    const body=new T.Group(),shell=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.55,flatShading:true});
    const core=new T.Mesh(gem,shell);core.scale.y=1.45;body.add(core);
    const wings=[-1,1].map(side=>{
      const leaf=new T.Mesh(wing,white);
      leaf.scale.set(.18,.066,.047);leaf.position.set(side*.24,.09,0);body.add(leaf);
      return leaf;
    });
    const mist=new T.Sprite(new T.SpriteMaterial({color,map,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    mist.scale.set(1.85,1.85,1);body.add(mist);group.add(body);
    body.visible=false;
    return {body,core,wings,shell,mist};
  });
  const beads=new T.InstancedMesh(gem,active,9),pose=new T.Object3D();
  beads.frustumCulled=false;group.add(beads);
  function draw(index,spot,x,y,z,angle,time,finish){
    const done=index===total;
    const dx=spot.x-x,dz=spot.z-z,dist=Math.hypot(dx,dz);
    for(let i=0;i<total;i++){
      const {body,core,wings}=jewels[i];
      body.visible=i<=index;
      if(!body.visible)continue;
      const a=time*1.18+i*tau/total;
      if(i===index){
        body.position.set(spot.x,spot.y+1.12+.12*Math.sin(time*2.9),spot.z);
        body.rotation.y=angle;
        active.color.setHex(colors[i]);
        halo.position.copy(body.position);halo.rotation.set(.25*Math.cos(time),angle,time);
      }else{
        const r=.74+finish*.48;
        body.position.set(x+r*Math.cos(a),y+1.22+.18*Math.sin(a*2)+finish*1.22,z+r*Math.sin(a));
        body.rotation.y=angle;
      }
      body.scale.setScalar(i===index?1:done ? .57 : .36);
      core.rotation.y=time*2+i;
      const flap=.35+.52*Math.sin(time*9+i);
      wings[0].rotation.z=-flap;wings[1].rotation.z=flap;
    }
    halo.visible=!done;
    beads.visible=!done&&dist>1.9;
    if(!beads.visible)return;
    for(let i=0;i<beads.count;i++){
      const u=((time*.56+i/beads.count)%1),s=u*u*(3-2*u);
      pose.position.set(x+dx*s,y+.63+(spot.y-y+.4)*s+.5*Math.sin(Math.PI*s),z+dz*s);
      pose.rotation.y=time*2;
      pose.scale.setScalar(.25+.17*Math.sin(u*Math.PI));
      pose.updateMatrix();beads.setMatrixAt(i,pose.matrix);
    }
    beads.instanceMatrix.needsUpdate=true;
  }
  function dispose(){
    group.removeFromParent();beads.dispose();
    for(const j of jewels){j.shell.dispose();j.mist.material.dispose()}
    for(const part of [map,gem,wing,prism,white,active])part.dispose();
  }
  return {draw,dispose,group};
}

export function foragePlay(root,origin,ground,frame){
  let hunt=null,indoors=false;
  function feet(){
    const p=G.player.pos;
    return {x:p.x-origin.x,y:p.y-origin.y,z:p.z-origin.z};
  }
  function canWalk(){
    const p=G.player,world=G.sys.real;
    return !!world&&!indoors&&!world.arrivalPending&&!world.underwater&&!world.ski?.riding&&
      p.grounded&&p.state==='ground'&&!p.ride&&!p.deck&&!p.seat&&!p.climb?.on&&!p.action;
  }
  function dry(x,z,y){
    const X=origin.x+x,Z=origin.z+z,world=G.sys.real;
    if(!Number.isFinite(y)||world.waterColumn(X,Z))return false;
    const floor=world.footHeight(X,Z);
    return Number.isFinite(floor)&&Math.abs(floor-origin.y-y)<.32&&
      !G.sys.climb?.solids?.resolve(X,Z,.3,origin.y+y+.25,{}).hit;
  }
  function visible(spot){
    return G.sys.real.clearRemarkPath(G.player.pos,{x:spot.x+origin.x,y:spot.y+origin.y+1,z:spot.z+origin.z});
  }
  function find(from,index){
    const yaw=Number.isFinite(G.cam?.yaw)?G.cam.yaw:G.player.yaw;
    const turn=(Math.random()-.5)*.9;
    // On stairs or busy streets, shorten the route before looking behind.
    for(const length of [6+index*1.6,4.5,3.3]){
      for(const bend of [0,.52,-.52,1.12,-1.12,1.92,-1.92,Math.PI]){
        const a=yaw+bend+turn,dx=length*Math.sin(a),dz=length*Math.cos(a);
        const x=from.x+dx,z=from.z+dz,y=ground(x,z),spot={x,y,z};
        if(Math.abs(y-from.y)>length*.44||!dry(x,z,y)||!visible(spot))continue;
        let last=from.y,ok=true;
        const steps=Math.ceil(length/.84);
        for(let i=1;i<=steps;i++){
          const u=from.x+dx*i/steps,v=from.z+dz*i/steps,h=ground(u,v);
          if(Math.abs(h-last)>.49||!dry(u,v,h)){ok=false;break}
          last=h;
        }
        if(ok)return spot;
      }
    }
    return null;
  }
  const post={id:'wisp_trail_light',kind:'sport',enabled:false,auto:false,radius:.25,label:'',prompt:'',use};
  function clear(){
    post.enabled=false;
    if(G.focus===post)G.focus=null;
    const i=G.interactables.indexOf(post);
    if(i>=0)G.interactables.splice(i,1);
    hunt?.art.dispose();hunt=null;
  }
  function put(spot){
    const h=hunt;
    h.spot=spot;h.blocked=false;h.lost=0;h.check=0;h.art.group.visible=true;
    post.enabled=false;
    if(G.focus===post)G.focus=null;
    post.x=origin.x+spot.x;post.y=origin.y+spot.y+1;post.z=origin.z+spot.z;
    post.prompt=say('gather','Gather','Recoger');
    post.label=say('step','{name} · {n} of {total}','{name} · {n} de {total}',{name:h.names[h.index],n:h.index+1,total});
  }
  function start(){
    if(!canWalk()){
      tell(say('outside','Start the wisp trail outdoors on foot.','Empieza la senda de luces a pie al aire libre.'));return false;
    }
    const spot=find(feet(),0);
    if(!spot){
      tell(say('room','Try a wider, open path.','Busca un camino más despejado.'));return false;
    }
    clear();
    hunt={index:0,art:lights(root),time:0,finish:0,names:names(),owner:locationKey(),ox:frame.ox,oz:frame.oz};
    put(spot);G.interactables.push(post);
    tell(say('begin','Follow the sparks. Gather five lights to make a constellation.','Sigue las chispas. Reúne cinco luces para formar una constelación.'));
    return true;
  }
  function inReach(from){
    const spot=hunt.spot;
    return Math.hypot(spot.x-from.x,spot.z-from.z)<=2.55&&Math.abs(spot.y-from.y)<1.12&&visible(spot)&&dry(spot.x,spot.z,spot.y);
  }
  function use(){
    const h=hunt;
    if(!h||!post.enabled||G.mode!=='play'||G.uiHold||!canWalk()||locationKey()!==h.owner||!inReach(feet()))return false;
    post.enabled=false;
    if(G.focus===post)G.focus=null;
    h.index++;
    if(h.index===total){
      let count=1;
      try{
        const key=h.owner+'.wispTrail.v1';
        const old=Number(localStorage.getItem(key));
        if(Number.isSafeInteger(old)&&old>0&&old<1e7)count+=old;
        localStorage.setItem(key,String(count));
      }catch{}
      emit('world:viewpoint',{id:'wisp_trail'});
      tell(say('complete','Constellation complete! Trails finished · {count}','¡Constelación completa! Sendas terminadas · {count}',{count}));
    }else{
      const spot=find(feet(),h.index);
      if(spot)put(spot);
      else{
        h.spot=null;h.check=.75;h.art.group.visible=false;
        tell(say('path','Walk to an open spot to continue.','Camina hasta un lugar abierto para seguir.'));
      }
    }
    return true;
  }
  function update(x,z,inside){
    indoors=!!inside;
    const h=hunt;
    if(!h)return;
    if(frame.ox!==h.ox||frame.oz!==h.oz||h.owner!==locationKey()){clear();return}
    if(G.mode!=='play'||G.uiHold||!canWalk()){
      post.enabled=false;h.art.group.visible=false;
      if(G.focus===post)G.focus=null;
      return;
    }
    if(!G.interactables.includes(post))G.interactables.push(post);
    const dt=Math.min(.1,G.time.dt),from=feet();
    h.time+=dt;h.check-=dt;
    if(h.index===total){
      h.finish+=dt;
      if(h.finish>2.7){clear();return}
    }else{
      if(!h.spot){
        if(h.check>0)return;
        const next=find(from,h.index);
        if(!next){h.check=.9;return}
        put(next);
      }
      const dist=Math.hypot(h.spot.x-x,h.spot.z-z);
      if(h.check<=0){
        h.check=.35;
        h.blocked=dist>24||!visible(h.spot)||!dry(h.spot.x,h.spot.z,h.spot.y)||
          Math.abs(ground(h.spot.x,h.spot.z)-h.spot.y)>.25;
      }
      h.lost=h.blocked?h.lost+dt:0;
      if(h.lost>1.2){
        const next=find(from,h.index);
        if(!next){post.enabled=false;h.spot=null;h.check=.8;h.art.group.visible=false;return}
        put(next);h.blocked=false;
      }
      post.enabled=!h.blocked&&inReach(from);
    }
    h.art.group.visible=true;
    h.art.draw(h.index,h.spot,x,from.y,z,Math.atan2(from.x-h.spot.x,from.z-h.spot.z),h.time,Math.min(1,h.finish*.7));
  }
  return {start,update,clear,get active(){return !!hunt}};
}
