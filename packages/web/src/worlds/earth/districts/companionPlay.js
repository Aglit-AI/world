// Pip is a tiny sky fox. Only the bond count survives leaving the activity.
import * as T from 'three';
import {G,emit} from '../../../core.js';
import {t,locale} from '../../../i18n.js';
import {locationKey} from './atlas.js';
import {miniature} from './miniatures.js';

const word=(id,en,es)=>t('pip.'+id,locale.startsWith('es')?es:en);
const tell=text=>emit('toast',{kind:'info',text});
const memory=new Map();
const gold='#ffbb47',cream='#fff3d3',peach='#ff8964',ink='#292854',blue='#157b9e',mint='#6ce2cd';
function art(root){
  const scene=new T.Group(),fox=new T.Group(),body=miniature(true);
  root.add(scene);scene.add(fox);
  body.bead(blue,0,0,0,.245,.219,.36);
  body.bead(cream,0,-.075,.17,.214,.186,.23);
  body.bead(mint,0,.165,.24,.324,.284,.274);
  body.bead(cream,0,.114,.403,.226,.142,.132);
  body.bead(ink,0,.124,.54,.039,.031,.023);
  body.bead(peach,0,-.036,.335,.242,.069,.091);
  body.bead(gold,0,-.102,.404,.049);
  const wings=[];
  for(const s of [-1,1]){
    body.rod(blue,[s*.17,.32,.234],[s*.275,.605,.187],.125,true);
    body.rod(peach,[s*.181,.35,.333],[s*.265,.56,.26],.072,true);
    body.bead(ink,s*.132,.213,.475,.049,.071,.035);
    body.bead('#ffffff',s*.129,.244,.506,.015);
    body.bead(peach,s*.193,.125,.456,.048,.02,.021);
    for(const z of [-.16,.14])body.bead(cream,s*.14,-.158,z,.083,.1,.121);
    const wing=miniature();
    for(let j=0;j<3;j++)wing.bead([cream,gold,peach][j],s*(.205-j*.034),.03,.062-j*.103,.239-j*.04,.046,.079,s*.2);
    const fluke=wing.mesh(fox);fluke.position.set(s*.189,.04,0);wings.push(fluke);
  }
  body.mesh(fox);
  const plume=miniature(true);
  plume.bead(blue,0,.025,-.18,.14,.146,.223);
  plume.bead(mint,0,.108,-.334,.17,.161,.226);
  plume.bead(cream,0,.2,-.475,.113,.117,.149);
  const tail=plume.mesh(fox);tail.position.z=-.213;
  const shape=new T.Shape();
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,r=i%2?.104:.223;
    shape[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);
  }
  shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{depth:.042,bevelThickness:.014,bevelSize:.014,bevelSegments:1});
  const mat=new T.MeshBasicMaterial({color:gold});
  const star=new T.Mesh(geo,mat);scene.add(star);
  const gems=[];
  for(let i=0;i<5;i++){
    const spark=new T.Mesh(geo,mat);scene.add(spark);gems.push(spark);
  }
  function animate(time,returning,bond,pulse){
    tail.rotation.y=.49*Math.sin(time*6);
    const flap=.42+.48*Math.sin(time*(returning?18:11));
    wings[0].rotation.z=-flap;wings[1].rotation.z=flap;
    for(let i=0;i<5;i++){
      const g=gems[i],a=i*1.25664+time*1.2;
      g.visible=bond>=5||pulse>0&&i<bond;
      if(!g.visible)continue;
      const r=.34+.28*pulse;
      g.position.set(fox.position.x+r*Math.sin(a),fox.position.y+.71+.11*Math.sin(2*a),fox.position.z+r*Math.cos(a));
      g.rotation.y=a;g.scale.setScalar(.24+.17*pulse);
    }
  }
  function dispose(){
    scene.removeFromParent();
    fox.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
    geo.dispose();mat.dispose();
  }
  return {animate,dispose,star,fox};
}

export function companionPlay(root,origin,ground,frame,{roads,blocked}={}){
  let run=null,inside=false;
  const post={id:'pip_fetch',kind:'sport',label:'Pip',prompt:'',auto:false,radius:.35,enabled:false,use};
  function clear(){
    run?.dispose();run=null;post.enabled=false;
    if(G.focus===post)G.focus=null;
    const i=G.interactables.indexOf(post);
    if(i>=0)G.interactables.splice(i,1);
  }
  function standing(){
    const p=G.player,w=G.sys.real;
    return !!w&&!inside&&!w.arrivalPending&&!w.underwater&&!w.ski?.riding&&!w.balance?.riding&&p.grounded&&
      p.state==='ground'&&!p.ride&&!p.deck&&!p.seat&&!p.action&&!p.climb?.on;
  }
  function start(){
    if(!standing()){tell(word('out','Meet Pip outdoors on foot.','Busca a Pip a pie al aire libre.'));return false}
    clear();
    const owner=locationKey(),key=owner+'.pip.v1';
    let bond=memory.get(key)||0;
    try{const n=Number(localStorage.getItem(key));if(Number.isSafeInteger(n)&&n>bond)bond=n}catch{}
    const p=G.player.pos;
    run={...art(root),key,owner,bond,ox:frame.ox,oz:frame.oz,time:0,pulse:0,phase:'ready',age:0,
      goal:new T.Vector3(),from:new T.Vector3(),end:new T.Vector3()};
    run.fox.position.set(p.x-origin.x,p.y-origin.y+1,p.z-origin.z);
    G.interactables.push(post);
    tell(word('hello','Aim toward open ground. Five catches earn Pip’s crown.','Apunta al claro. Cinco atrapadas le dan una corona a Pip.'));
    return true;
  }
  function lane(x,y,z,angle){
    const w=G.sys.real,dx=Math.sin(angle),dz=Math.cos(angle);
    for(let step=1;step<=14;step++){
      const d=step*.55,u=x+dx*d,v=z+dz*d,h=ground(u,v);
      if(!Number.isFinite(h)||Math.abs(h-y)>.95||blocked?.(u,v)||roads?.surface?.(u,v)==='water'||w.waterColumn?.(origin.x+u,origin.z+v))break;
      if(step<6)continue;
      if(w.clearRemarkPath&&!w.clearRemarkPath(G.player.pos,{x:u+origin.x,y:h+origin.y+.88,z:v+origin.z}))break;
      run.end.set(u,h+.83,v);
    }
  }
  function use(){
    if(!run||run.phase!=='ready'||!post.enabled||!standing()||G.mode!=='play'||G.uiHold)return false;
    const p=G.player.pos,x=p.x-origin.x,y=p.y-origin.y,z=p.z-origin.z;
    run.end.set(x,y,z);
    lane(x,y,z,G.cam?.yaw??G.player.yaw);
    if(run.end.y===y&&run.end.x===x&&run.end.z===z){
      tell(word('room','Turn toward an open path.','Gira hacia un camino despejado.'));return false;
    }
    run.from.copy(run.star.position);
    run.duration=Math.sqrt(run.from.distanceTo(run.end)/7.4);
    run.phase='throw';run.age=0;post.enabled=false;
    return true;
  }
  function update(x,z,indoors){
    inside=indoors;
    const r=run;if(!r)return;
    if(inside||frame.ox!==r.ox||frame.oz!==r.oz||locationKey()!==r.owner||!G.sys.real||G.sys.real.underwater){clear();return}
    if(G.mode!=='play'||G.uiHold)return;
    const dt=Math.min(.1,G.time.dt),p=G.player,y=p.pos.y-origin.y,angle=G.cam?.yaw??p.yaw;
    const c=Math.cos(angle),s=Math.sin(angle),f=r.fox.position,star=r.star.position;
    if(Math.hypot(f.x-x,f.z-z)>22){clear();return}
    r.age+=dt;r.time+=dt;r.pulse=Math.max(0,r.pulse-dt);
    const goal=r.goal.set(x-.98*c+.35*s,y+1.04+.085*Math.sin(r.time*3),z+.98*s+.35*c);
    if(r.phase==='ready')star.set(x-.41*c+.38*s,y+1.18+.08*Math.sin(r.time*4),z+.41*s+.38*c);
    if(r.phase==='throw'){
      const t=Math.min(1,r.age/r.duration);
      star.lerpVectors(r.from,r.end,t);star.y+=4.905*r.duration*r.duration*t*(1-t);
      goal.copy(star);
    }
    const distance=f.distanceTo(goal),speed=r.phase==='ready'?Math.min(11,6*distance):10;
    const heading=r.phase==='ready'?Math.atan2(x-f.x,z-f.z):Math.atan2(goal.x-f.x,goal.z-f.z);
    if(distance>.003)f.lerp(goal,Math.min(1,speed*dt/distance));
    const turn=heading-r.fox.rotation.y;
    r.fox.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-12*dt));
    r.fox.rotation.z=.08*Math.sin(r.time*4);
    if(r.phase==='throw'&&r.age>=r.duration&&f.distanceTo(star)<.35){r.phase='return';r.age=0}
    if(r.phase==='return'){
      const yaw=r.fox.rotation.y;
      star.set(f.x+.58*Math.sin(yaw),f.y+.05,f.z+.58*Math.cos(yaw));
      if(f.distanceTo(goal)<.18&&standing()){
        r.phase='ready';r.age=0;r.pulse=1;r.bond++;
        memory.set(r.key,r.bond);
        try{localStorage.setItem(r.key,String(r.bond))}catch{}
        if(r.bond===5){
          emit('world:viewpoint',{id:'pip_pal'});
          tell(word('crown','Pip earned a crown of stars!','¡Pip ganó una corona de estrellas!'));
        }
      }
    }
    r.star.rotation.y=angle+.61*Math.sin(r.time*3);
    r.star.rotation.z=r.phase==='throw'?r.age*7:.23*Math.sin(r.time*4);
    r.animate(r.time,r.phase!=='ready',r.bond,r.pulse);
    post.x=p.pos.x;post.y=p.pos.y;post.z=p.pos.z;
    post.enabled=r.phase==='ready'&&standing();
    post.prompt=word('throw','Throw star','Lanzar estrella')+' · '+r.bond+(r.bond<5?'/5':' ★');
    if(!post.enabled&&G.focus===post)G.focus=null;
  }
  return {start,update,clear,get active(){return !!run}};
}
