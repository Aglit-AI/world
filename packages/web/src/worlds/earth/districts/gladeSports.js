import {matchFocus} from './matchFocus.js';
import * as T from 'three';
import {G,emit} from '../../../core.js';
import {locationKey} from './atlas.js';
import {stations,say} from './gladeSportsData.js';
import {miniature} from './miniatures.js';

const white=0xfff8e3,ink=0x142e47,gold=0xffbb26,green=0x26ec94,red=0xff663b;
const toast=text=>emit('toast',{text,kind:'info'});
const clamp=v=>Math.max(0,Math.min(1,v));
const arc=(a,b,t,seconds)=>a+(b-a)*t+4.905*seconds*seconds*t*(1-t);
const records=new Map();
function best(id,value=0){
  const key=locationKey()+'.sports.'+id;
  if(!records.has(key)){
    let prior=0;
    try{prior=Number(localStorage.getItem(key))||0}catch{}
    records.set(key,prior);
  }
  if(value>records.get(key)){
    records.set(key,value);
    try{localStorage.setItem(key,String(value))}catch{}
  }
  return records.get(key);
}
function kit(group,height){
  const art=miniature(true),box=art.box,rod=art.rod;
  const d=1.65,y=height(0,d);
  // Anchor each bit of tape to the grass instead of flattening the lawn.
  for(let j=-6;j<=6;j++){
    const x=j*.34;
    box(white,x,height(x,0)+.025,0,.34,.03,.064);
  }
    for(let i=0;i<24;i++){
      const rim=j=>[.5*Math.sin(j*Math.PI/12),y+.24,d+.5*Math.cos(j*Math.PI/12)];
      rod(gold,rim(i),rim(i+1),.032);
      if(i%4===0){const [x,,z]=rim(i);rod(ink,rim(i),[x,height(x,z),z],.035)}
    }
    for(let i=-6;i<=6;i++){
      const x=i*.07,l=2*Math.sqrt(.24-x*x);
      box(ink,x,y+.23,d,.012,.012,l);box(ink,0,y+.23,d+x,l,.012,.012);
    }
  art.mesh(group);
  function mesh(geo,color){
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({color}));group.add(m);return m;
  }
  const ring=mesh(new T.RingGeometry(.5,.62,40),gold);
  ring.rotation.x=-Math.PI/2;
  const ball=new T.Mesh(new T.SphereGeometry(.091,20,14),new T.MeshStandardMaterial({color:gold}));
  group.add(ball);
  return {ball,ring,d,y};
}

import {pickupGames} from './pickupGames.js';
import {tennisPlay} from './tennisPlay.js';
export function gladeSports(root,origin,ground,frame){
  const lawn=pickupGames(root,origin,ground,frame),tennis=tennisPlay(root,origin,ground,frame);
  return {
    update(x,z,busy){lawn.update(x,z,busy);tennis.update(x,z,busy)},
    clear(){lawn.clear();tennis.clear()}
  };
}

function roundnetCourt(root,origin,ground,x,z,yaw,portable){
  const base=ground(x,z),c=Math.cos(yaw),s=Math.sin(yaw),site=stations.find(s=>s.id==='glade_roundnet');
  const height=(u,v)=>ground(x+c*u+s*v,z-s*u+c*v)-base;
  const group=new T.Group();
  group.position.set(x,base,z);group.rotation.y=yaw;root.add(group);
  const {ball,ring,d,y}=kit(group,height);
  const seam=new T.Mesh(new T.TorusGeometry(.092,.009,5,24),new T.MeshBasicMaterial({color:ink}));
  ball.add(seam);
  const pulse=new T.Mesh(new T.RingGeometry(.93,1,40),new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide}));
  pulse.rotation.x=-Math.PI/2;group.add(pulse);
  const sparks=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),18);
  sparks.frustumCulled=false;sparks.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const mat=new T.Matrix4(),tint=new T.Color();
  for(let i=0;i<18;i++)sparks.setColorAt(i,tint.set([white,gold,green][i%3]));
  group.add(sparks);sparks.visible=pulse.visible=false;
  let state='idle',clock=0,score=0,record=best(site.id),lane=0,flight=1,window=.21;
  let perfect=0,clean=false,hit=false,impact=0,reason='',seen=false;
  const contact=new T.Vector3(),meshY=y+.32;
  const post={id:portable?'pocket_roundnet':site.id,kind:'sport',auto:false,radius:.7,enabled:false,
    label:portable?'Roundnet':site.label,prompt:'',use};
  G.interactables.push(post);
  function feed(){
    // First four are reachable without moving. Higher tiers alternate between
    // cross-court returns and delayed floaters, with a visible landing ring.
    lane=score<4?[.55,-.64,.76,-.62][score]:[1.36,-1.34,.53,-1.49,1.48,-.45,1.14,-1.45][(score-4)%8];
    flight=Math.max(.75,1.17-.037*score)+(score%5===3 ? .17 : 0);
    window=Math.max(.128,.215-.006*score);
    ring.position.set(lane,height(lane,0)+.055,0);
    state='feed';clock=0;
  }
  const close=()=>{
    const p=G.player.pos,dx=p.x-origin.x-x,dz=p.z-origin.z-z;
    return Math.abs(dx*c-dz*s-lane)<.98;
  };
  const onBeat=()=>Math.abs(clock-flight)<=window;
  function strike(timeout){
    hit=!timeout&&onBeat()&&close();
    clean=hit&&Math.abs(clock-flight)<.073;
    perfect=clean?perfect+1:0;
    reason=hit?(clean?'★ '+say('Perfect','Perfecto')+' ×'+perfect:say('Spike!','¡Remate!')):
      !close()?say('Reach the ring','Llega al aro'):clock<flight?say('Early','Pronto'):say('Late','Tarde');
    impact=hit?Math.max(-.28,Math.min(.28,(clock-flight)*1.25)):Math.sign(lane)*.94;
    contact.copy(ball.position);
    state='spike';clock=0;
  }
  let focus;
  function use(){
    if(!post.enabled||G.mode!=='play'||G.uiHold)return false;
    if(state==='idle'){
      score=perfect=0;record=best(site.id);
      if(!seen)toast(say('Spike on green. Hit the center beat for stars.','Remata en verde. Acierta el ritmo para ganar estrellas.'));
      seen=true;feed();
      focus=matchFocus(post,()=>{state='idle';focus?.clear();focus=null});
      return true;
    }
    if(state!=='feed')return false;
    strike(false);return true;
  }
  function land(){
    if(!hit){
      toast(reason+' · '+score+' · '+say('Best','Récord')+' '+record);
      state='idle';clock=0;return;
    }
    record=best(site.id,++score);
    if(score===4){
      emit('world:viewpoint',{id:site.id});
      toast(say('Now move sideways to the next ring!','¡Muévete hacia el siguiente aro!'));
    }
    feed();
  }
  function follow(px,pz,allowed){
    const dx=px-x,dz=pz-z,p=G.player;
    const near=allowed&&Math.abs(dx*c-dz*s)<2.85&&Math.abs(dx*s+dz*c)<1.5&&Math.abs(p.pos.y-origin.y-base)<1.3;
    if(!near)state='idle';
    if(!G.interactables.includes(post))G.interactables.push(post);
    post.enabled=near;post.x=p.pos.x;post.z=p.pos.z;post.y=origin.y+base;
    if(!near&&G.focus===post)G.focus=null;
    const dt=G.mode==='play'&&!G.uiHold?Math.min(.1,G.time.dt):0;
    // Closed-form ballistic paths. Carry sub-frame time through every bounce.
    if(state!=='idle')clock+=dt;
    if(state==='feed'&&clock>flight+window){
      const extra=clock-flight-window;
      strike(true);clock=extra;
    }
    const travel=hit?(clean ? .18 : .25):.36;
    if(state==='spike'&&clock>=travel){
      const extra=clock-travel;land();
      if(state==='feed')clock=extra;
    }
    const idle=state==='idle',playing=state==='feed',ok=playing&&onBeat()&&close();
    const color=ok?green:state==='spike'&&!hit?red:gold;
    ring.material.color.set(color);ring.rotation.x=-Math.PI/2;
    ball.material.color.set(ok?green:gold);
    pulse.visible=sparks.visible=false;
    if(idle){
      focus?.clear();focus=null;
      ring.position.set(0,.057,0);ring.scale.setScalar(1);
      ball.position.set(.45,.35,.34);
      post.prompt=say('Play','Jugar')+' · Roundnet'+(record?' · '+say('Best','Récord')+' '+record:'');
      return;
    }
    ball.rotation.x+=dt*(clean?15:9);
    const action=playing?(ok?'● '+say('Spike','Remata'):!close()?say('Move to ring','Ve al aro'):say('Wait','Espera')):reason;
    post.prompt=action+' · '+score+(score<4?'/4':'');
    if(focus){
      focus.kind='spike';focus.ready=ok;
      focus.progress=playing?clamp(clock/flight):0;focus.step();
    }
    if(playing){
      // Slow the last few centimetres for a readable, touch-friendly contact.
      const t=clock<flight-window?clock/flight:1-window/flight+.56*(clock-flight+window)/flight;
      const from=score?impact:.3;
      ball.position.set(from+(lane-from)*t,arc(score?meshY:1.24,1.29,t,flight),score?d+(.55-d)*t:.55);
      ring.scale.setScalar(1+.58*clamp(1-clock/(flight-window)));
      pulse.visible=true;
      pulse.position.set(lane,1.29,.55);pulse.rotation.x=0;
      pulse.scale.setScalar(.16+.38*clamp(1-clock/flight));
      pulse.material.color.set(color);pulse.material.opacity=ok?1:.57;
      if(score&&clock<.37){
        const a=clock/.37,reach=(clean?1.08:.64)*a;
        sparks.visible=true;sparks.count=clean?18:9;
        for(let i=0;i<sparks.count;i++){
          const angle=2*Math.PI*i/sparks.count,r=.055*(1-a);
          mat.makeScale(r,r*2,r);
          mat.setPosition(impact+Math.cos(angle)*reach,meshY+a*(1-a)*(1.24+i%3*.5),d+Math.sin(angle)*reach);
          sparks.setMatrixAt(i,mat);
        }
        sparks.instanceMatrix.needsUpdate=true;
      }
    }else{
      const t=clamp(clock/travel);
      ball.position.set(contact.x+(impact-contact.x)*t,arc(contact.y,hit?meshY:.09,t,travel),contact.z+(d-contact.z)*t);
    }
  }
  function clear(){
    focus?.clear();focus=null;post.enabled=false;
    if(G.focus===post)G.focus=null;
    const i=G.interactables.indexOf(post);if(i>=0)G.interactables.splice(i,1);
    group.removeFromParent();sparks.dispose();
    group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
  }
  return {follow,clear,use};
}

export function roundnetPlay(root,origin,ground,frame,{roads,blocked}={}){
  let court=null,x=0,z=0,indoors=false;
  function clear(){court?.clear();court=null}
  function update(px,pz,inside){
    indoors=inside;
    if(!court)return;
    const p=G.player;
    if(inside||Math.hypot(px-x,pz-z)>4||p.ride||p.deck||p.seat||p.climb?.on||p.state==='swim'||G.sys.real?.arrivalPending){clear();return}
    court.follow(px,pz,p.grounded&&p.state==='ground'&&!p.action);
  }
  function start(){
    clear();
    const p=G.player;
    if(indoors||p.state!=='ground'||!p.grounded||p.ride||p.deck||p.seat||p.action||p.climb?.on){
      toast(say('Stand outside on foot to set up your net.','Sal al exterior a pie para colocar la red.'));return false;
    }
    x=p.pos.x-origin.x;z=p.pos.z-origin.z;
    if(frame.home&&stations.some(site=>Math.hypot(site.x-x,site.z-z)<(site.role==='disc'?12:8))){
      toast(say('Join the students here or move away to set up your net.','Juega con el equipo o aléjate para montar tu red.'));return false;
    }
    const yaw=G.cam?.yaw??p.yaw,c=Math.cos(yaw),s=Math.sin(yaw),base=ground(x,z);
    for(const [u,v] of [[0,0],[0,1.65],[-1.65,0],[1.65,0],[-.55,1.65],[.55,1.65]]){
      const a=x+c*u+s*v,b=z-s*u+c*v;
      if(!Number.isFinite(ground(a,b))||Math.abs(ground(a,b)-base)>.42||Math.abs(p.pos.y-origin.y-base)>.55||
         blocked?.(a,b)||roads?.surface(a,b)==='water'||
         (frame.home&&stations.some(site=>Math.hypot(site.x-a,site.z-b)<1.85))){
        toast(say('Find a flat, open patch for your net.','Busca un espacio llano y libre para la red.'));return false;
      }
    }
    court=roundnetCourt(root,origin,ground,x,z,yaw,true);
    court.follow(x,z,true);
    return true;
  }
  return {start,update,clear,get active(){return !!court}};
}
