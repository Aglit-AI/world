// Eight rings out and back. World movement and collision stay in charge.
// The violet wisp only replays this course in memory. No route is uploaded.
import * as T from 'three';
import {G,emit} from '../../../core.js';
import {locale} from '../../../i18n.js';

const say=(en,es)=>locale.startsWith('es')?es:en;
const toast=text=>emit('toast',{kind:'info',text});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clamp=x=>Math.max(0,Math.min(1,x));
const TAU=2*Math.PI,cyan=0x34ffe1,gold=0xffbe28,pink=0xff73d4;
const seconds=n=>n.toFixed(2)+' s';
const mix=(a,b,t)=>a+(b-a)*t;

function visuals(root){
  const rig=new T.Group(),pose=new T.Object3D(),color=new T.Color();
  rig.name='Trail race';
  function part(parent,geometry,tint){
    const m=new T.Mesh(geometry,new T.MeshBasicMaterial({color:tint}));
    parent.add(m);return m;
  }
  const arches=[0,1].map(i=>{
    const arch=new T.Group();rig.add(arch);
    const ring=part(arch,new T.TorusGeometry(1.37,i ? .043 : .095,6,40),i?0x83a7bb:cyan);
    ring.position.y=1.08;
    const trim=part(arch,new T.TorusGeometry(1.5,.032,5,40),0xfff1b6);
    trim.position.y=1.08;
    const jewel=part(arch,new T.OctahedronGeometry(.24),gold);
    jewel.position.y=2.91;
    if(i)for(const m of [trim,ring,jewel]){
      m.material.transparent=true;m.material.opacity=.50;m.material.depthWrite=false;
    }
    return {arch,ring,trim,jewel};
  });
  const pointer=new T.Group();rig.add(pointer);
  for(const side of [-1,1]){
    const bar=part(pointer,new T.BoxGeometry(.09,.074,.55),gold);
    bar.rotation.y=-side*.74;bar.position.x=side*.165;
  }
  const ghost=part(rig,new T.OctahedronGeometry(.23),pink);
  const halo=part(ghost,new T.TorusGeometry(.33,.033,5,24),0xe3acff);
  const sparks=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),40);
  sparks.frustumCulled=false;rig.add(sparks);
  let flash,at=0,ghostStep=0;
  function reset(){ghostStep=0;flash=null}
  function pop(q,t){flash=q;at=t}
  function draw(h,p,ground){
    const t=h.clock,q=h.route[h.gate],next=h.route[h.gate+1];
    const boosted=h.power>0;
    const accent=!q||dist(p,q)<=6.4?gold:cyan;
    for(const [i,{arch,ring,jewel}] of arches.entries()){
      const where=i?next:q||h.route[0],last=h.route[Math.min(7,h.gate+i-1)];
      arch.visible=!!where;
      if(!where)continue;
      arch.position.set(where.x,where.y,where.z);
      arch.rotation.y=Math.atan2(where.x-last.x,where.z-last.z);
      if(!i)ring.material.color.set(accent);
      jewel.rotation.y=t*3;jewel.position.y=2.89+.12*Math.sin(t*5);
    }
    pointer.visible=!!q;
    let n=0;
    function spark(x,y,z,size,c){
      pose.position.set(x,y,z);pose.scale.setScalar(size);pose.updateMatrix();
      sparks.setMatrixAt(n,pose.matrix);sparks.setColorAt(n++,color.set(c));
    }
    if(q){
      const yaw=Math.atan2(q.x-p.x,q.z-p.z);
      pointer.rotation.y=yaw;
      pointer.position.set(p.x+Math.sin(yaw)*.84,p.y+1.97+.07*Math.sin(t*6),p.z+Math.cos(yaw)*.84);
      for(let i=0;i<7;i++){
        const f=(i+t*2.6)%7/7,x=mix(p.x,q.x,f),z=mix(p.z,q.z,f);
        spark(x,ground(x,z)+.18,z,.065+.035*f,accent);
      }
    }
    const trail=h.best?.trail||h.pacer;
    ghost.visible=!!q&&h.elapsed<trail.at(-1).time;
    if(ghost.visible){
      while(ghostStep+2<trail.length&&trail[ghostStep+1].time<h.elapsed)ghostStep++;
      const a=trail[ghostStep],b=trail[ghostStep+1],u=clamp((h.elapsed-a.time)/(b.time-a.time||1));
      ghost.position.set(mix(a.x,b.x,u),mix(a.y,b.y,u)+1+.1*Math.sin(t*6),mix(a.z,b.z,u));
      ghost.rotation.set(.6,t*2,.5);halo.rotation.x=t*3;
    }
    if(boosted){
      const yaw=G.player.yaw;
      for(let i=0;i<12;i++){
        const f=(i/12+t*2)%1,k=(i%2?1:-1)*(.23+f*.3);
        spark(p.x-2*f*Math.sin(yaw)+k*Math.cos(yaw),p.y+.17+f*.7,
          p.z-2*f*Math.cos(yaw)-k*Math.sin(yaw),.105*(1-f),i%3?cyan:gold);
      }
    }
    const age=t-at;
    if(flash&&age<.62){
      const r=.2+age*3;
      for(let i=0;i<20;i++){
        const a=TAU*i/20;
        spark(flash.x+Math.sin(a)*r,flash.y+.45+age*(4+i%4)-6*age*age,
          flash.z+Math.cos(a)*r,.125*(1-age/.62),i%2?gold:pink);
      }
    }
    sparks.count=n;sparks.instanceMatrix.needsUpdate=true;
    if(sparks.instanceColor)sparks.instanceColor.needsUpdate=true;
  }
  root.add(rig);
  return {draw,pop,reset,dispose(){
    rig.removeFromParent();sparks.dispose();
    rig.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});
  }};
}

export function trailRace(root,origin,ground,frame,{roads,blocked}={}){
  let race=null,inside=false;
  const scratch={},post={kind:'sport',id:'trail_race',label:'',prompt:'',enabled:false,auto:false,radius:.72,use};
  function feet(){
    const p=G.player.pos;
    return {x:p.x-origin.x,y:p.y-origin.y,z:p.z-origin.z};
  }
  function onFoot(){
    const p=G.player,r=G.sys.real;
    return !!r&&!inside&&!r.arrivalPending&&!r.underwater&&!r.ski?.riding&&!r.balance?.riding&&
      !p.ride&&!p.deck&&!p.seat&&!p.climb?.on&&p.state==='ground'&&p.grounded;
  }
  function free(x,z,y){
    if(!Number.isFinite(y)||blocked?.(x,z)||roads?.indoorHabitat?.(x,z,y,.3)||
       frame.reviewAvoid?.(x,z,.35)||roads?.surface?.(x,z)==='water')return false;
    const X=origin.x+x,Z=origin.z+z,Y=y+origin.y;
    if(G.sys.real.waterContact?.(X,Z,Y)||G.sys.climb?.solids?.resolve(X,Z,.31,Y+.22,scratch)?.hit)return false;
    const floor=G.sys.real.footHeight?.(X,Z)??Y;
    return Number.isFinite(floor)&&Math.abs(floor-Y)<.28;
  }
  // Validate the whole running lane, not just its endpoint. Try a short
  // shuttle on a cramped path before asking the runner to move.
  function leg(a,yaw,d){
    const n=Math.ceil(d/.62),dx=Math.sin(yaw)*d/n,dz=Math.cos(yaw)*d/n;
    let last=a.y;
    for(let j=1;j<=n;j++){
      const x=a.x+j*dx,z=a.z+j*dz,y=ground(x,z);
      if(Math.abs(y-last)>.36||!free(x,z,y))return null;
      last=y;
    }
    return {x:a.x+n*dx,z:a.z+n*dz,y:last};
  }
  function plan(p){
    const path=[p];
    let yaw=G.cam?.yaw??G.player.yaw;
    for(const bend of [0,.32,-.57,.37]){
      let target;
      seek:for(const distance of [12,7,3.8]){
        for(const turn of [bend,0,-.54,.54,-1.1,1.1,-1.66,1.66,-2.25,2.25,Math.PI]){
          const angle=yaw+turn,from=path.at(-1);
          const x=from.x+distance*Math.sin(angle),z=from.z+distance*Math.cos(angle);
          if(path.some(q=>Math.hypot(q.x-x,q.z-z)<3.3))continue;
          target=leg(from,angle,distance);
          if(target){yaw=angle;break seek}
        }
      }
      if(!target)break;
      path.push(target);
    }
    if(path.length===1)return;
    const out=path.slice();
    while(out.length<5)out.push(out[out.length-2]);
    return out.concat(out.slice(0,4).reverse());
  }
  function clear(){
    post.enabled=false;
    if(G.focus===post)G.focus=null;
    const i=G.interactables.indexOf(post);
    if(i>=0)G.interactables.splice(i,1);
    race?.art.dispose();race=null;
  }
  function reset(h,p){
    Object.assign(h,{gate:1,elapsed:0,running:false,trail:[{...p,time:0}],away:0,power:0,armed:false,
      chain:0,last:p,origin:p,nextCheck:.5});
    h.art.reset();
  }
  function start(){
    clear();
    if(!onFoot()){toast(say('Start outside on foot.','Empieza a pie al aire libre.'));return false}
    const p=feet(),route=plan(p);
    if(!route){toast(say('Find a few open steps to start the trail.','Busca unos pasos libres para empezar.'));return false}
    let time=0;
    const pacer=route.map((q,i)=>({...q,time:i?time+=dist(q,route[i-1])/7.5:0}));
    race={route,pacer,clock:0,ox:frame.ox,oz:frame.oz,span:frame.span,art:visuals(root)};
    reset(race,p);G.interactables.push(post);
    update(p.x,p.z,false);
    toast(say('Chase the pink light! Tap Boost as the ring turns gold.','¡Sigue la luz rosa! Pulsa Turbo cuando el aro se dore.'));
    return true;
  }
  function use(){
    const h=race;
    if(!h||!post.enabled||!onFoot()||G.mode!=='play'||G.uiHold)return false;
    if(h.gate>8){
      const p=feet();
      if(dist(p,h.route[0])>2.4){toast(say('Return to the gold ring.','Vuelve al aro dorado.'));return true}
      reset(h,p);toast(say('Beat your pink ghost!','¡Supera a tu fantasma rosa!'));return true;
    }
    if(!h.running||h.armed)return false;
    if(dist(h.route[h.gate],feet())>6.4){
      toast(say('Wait for gold.','Espera a que se dore.'));return true;
    }
    h.armed=true;return true;
  }
  function update(x,z,indoors){
    inside=!!indoors;
    const h=race;if(!h)return;
    const p=feet(),dt=G.mode==='play'&&!G.uiHold?Math.min(.15,G.time.dt):0;
    if(inside||h.ox!==frame.ox||h.oz!==frame.oz||h.span!==frame.span||dist(p,h.last)>6||
       G.player.ride||G.player.deck||G.player.seat||G.player.climb?.on||G.sys.real?.ski?.riding){clear();return}
    const foot=onFoot();
    post.enabled=foot&&G.mode==='play'&&!G.uiHold;
    if(!post.enabled&&G.focus===post)G.focus=null;
    if(!G.interactables.includes(post))G.interactables.push(post);
    post.x=G.player.pos.x;post.y=G.player.pos.y;post.z=G.player.pos.z;
    if(!dt){h.art.draw(h,p,ground);return}
    h.clock+=dt;
    const q=h.route[h.gate];
    if(q){
      if(!h.running&&dist(h.origin,p)>.12)h.running=true;
      if(h.running)h.elapsed+=dt;
      h.power=Math.max(0,h.power-dt);
      h.away=foot?0:h.away+dt;
      if(h.elapsed>90||h.away>1.4||dist(p,q)>36){
        clear();toast(say('Trail ended. Start again from Gear.','Ruta finalizada. Reinicia desde Equipo.'));return;
      }
      h.nextCheck-=dt;
      if(h.nextCheck<=0){
        h.nextCheck=.55;
        if(!free(q.x,q.z,q.y)||Math.abs(ground(q.x,q.z)-q.y)>.34){
          clear();toast(say('Path changed. Restart on open ground.','La ruta cambió. Reinicia en terreno libre.'));return;
        }
      }
      if(h.elapsed-h.trail.at(-1).time>=.075)h.trail.push({...p,time:h.elapsed});

      const dx=p.x-h.last.x,dz=p.z-h.last.z;
      const t=clamp(((q.x-h.last.x)*dx+(q.z-h.last.z)*dz)/(dx*dx+dz*dz||1));
      const miss=Math.hypot(q.x-h.last.x-t*dx,q.z-h.last.z-t*dz);
      if(foot&&h.running&&miss<1.38&&Math.abs(p.y-q.y)<1.1){
        h.art.pop(q,h.clock);h.gate++;
        h.chain=h.armed?h.chain+1:0;
        if(h.armed)h.power=1.45;
        h.armed=false;
        if(h.gate===5)toast(say('Turn around! Four rings home.','¡Da la vuelta! Faltan cuatro aros.'));
        if(h.gate===9){
          const record=!h.best||h.elapsed<h.best.time;
          h.trail.push({...p,time:h.elapsed});
          if(record)h.best={time:h.elapsed,trail:h.trail};
          h.power=0;
          emit('world:viewpoint',{id:'trail_race'});
          toast((record?say('New best! ','¡Nuevo récord! '):say('Finish · ','Meta · '))+seconds(h.elapsed));
        }
      }
      const remaining=h.gate>8?0:dist(p,h.route[h.gate]);
      post.prompt=h.armed?say('Charged','Listo'):remaining<=6.4?say('Boost!','¡Turbo!'):say('Run','Corre');
      post.label=Math.min(8,h.gate)+'/8 · '+Math.ceil(remaining)+' m'+(h.chain?' · ×'+h.chain:'');
    }
    if(h.gate>8){
      if(dist(p,h.route[0])>7){clear();return}
      post.label=say('Best · ','Récord · ')+seconds(h.best.time);
      post.prompt=say('Race again','Repetir carrera');
    }
    h.last=p;
    h.art.draw(h,p,ground);
  }
  return {start,update,clear,get active(){return !!race},
    get speed(){return race?.running&&race.gate<=8&&onFoot()?(race.power>0?1.95:1.3):1}};
}
