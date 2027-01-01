import {drivePose,tackleDuration} from '../../../tacklePose.js';
// Local street encounters. The regular NPC pass still owns rigs and culling.
const allowPickpocket=false;
export function streetTheft({G,C,emit,grant,heightAt,t,onCapture,pocketAgles=G.sys.pocketAgles,random=Math.random}) {
  const actions=new WeakMap(), runners=new Map();
  let chase=null,tackle=null;
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const awake=n=>n.visible&&!n.down&&n.def.guideVisible?.()!==false;
  const toast=text=>emit('toast',{text,kind:'info'});
  function clear(a,b){
    const length=distance(a,b),steps=Math.ceil(length/.3);
    const out={};
    for(let i=1;i<steps;i++){
      const f=i/steps;
      // Stationary characters own a 0.4 m collision circle at their post.
      if(a._obs&&length*f<.57)continue;
      if(G.sys.world.resolveCircle(a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f,.16,out,
          a.y+(b.y-a.y)*f+.45).hit)return false;
    }
    return true;
  }
  function sees(n,p){
    const d=distance(n,p);
    return awake(n)&&d<14&&Math.abs(n.y-p.y)<2&&
      (Math.sin(n.yaw)*(p.x-n.x)+Math.cos(n.yaw)*(p.z-n.z)>.34*d)&&clear(n,p);
  }
  function eligible(n){
    const p=G.player;
    return !tackle&&!chase&&G.mode==='play'&&!G.sys.real?.arrivalPending&&
      !p.ride&&!p.seat&&awake(n)&&
      distance(n,p.pos)<=C.INTERACT_RANGE+(n._it.radius||0)&&Math.abs(n.y-p.pos.y)<=3.6;
  }
  function offer(n){
    if(!allowPickpocket)return null;
    if(!eligible(n)||!clear(n,G.player.pos))return null;
    if(!actions.has(n))actions.set(n,{kind:'pickpocket',id:'pocket_'+n.id,enabled:true,
      label:n.def.name,prompt:t('theft.take','Pickpocket'),use:()=>attempt(n)});
    return actions.get(n);
  }
  function reward(id,loot){
    const gain=loot==='agles'&&pocketAgles?.(id);
    if(gain)toast(t('theft.coins','You got away with {count} Agles!',{count:gain}));
    else {
      const item=loot==='agles'?(random()<.5?'sunberry':'wild_daisy'):loot;
      grant(item,1,'pickpocket');
      toast(item==='sunberry'?t('theft.berry','You got a Sunberry!'):t('theft.flower','You got a Wild Daisy!'));
    }
  }
  function attempt(n){
    const p=G.player.pos;
    if(!eligible(n)||!clear(n,p))return false;
    const loot=random()<.6?'agles':random()<.5?'sunberry':'wild_daisy';
    const witness=G.npcs.find(w=>sees(w,p));
    if(!witness){reward(n.id,loot);return true}
    const line=random()<.5?t('theft.stop','STOP, THIEF!'):t('theft.hey','HEY! PICKPOCKET!');
    witness.bark={text:line,t:3};
    toast(line);
    const nearby=G.npcs.filter(w=>awake(w)&&distance(w,p)<14&&
      Math.abs(w.y-p.y)<2&&clear(w,p)).sort((a,b)=>distance(a,p)-distance(b,p));
    chase={id:n.id,loot,witness:witness.id,time:0,lost:0,x:p.x,z:p.z};
    // Keep each approach angle stable even as the player changes direction.
    const group=nearby.slice(0,5);
    const start=Math.atan2(group[0].x-p.x,group[0].z-p.z);
    const slots=group.map((_,i)=>{
      const angle=start+i*2*Math.PI/group.length;
      return {x:.96*Math.sin(angle),z:.96*Math.cos(angle)};
    });
    for(const w of group){
      const side=slots.reduce((a,b)=>((w.x-p.x)*(a.x-b.x)+(w.z-p.z)*(a.z-b.z)>=0?a:b));
      slots.splice(slots.indexOf(side),1);
      runners.set(w,{home:runners.get(w)?.home??{x:w.x,y:w.y,z:w.z},side,active:true,time:0,moving:false});
      if(w!==witness&&w===nearby[0])w.bark={text:t('theft.after','After them!'),t:2};
    }
    return true;
  }
  function finish(result,n){
    const {id,witness,loot}=chase;
    chase=null;
    for(const r of runners.values())r.active=false;
    if(result==='escape')reward(id,loot);
    if(result==='caught'){
      const p=G.player.pos;
      const yaw=Math.atan2(p.x-n.x,p.z-n.z);
      tackle={n,yaw,gap:distance(n,p),time:0,details:{victimId:id,witnessId:witness,captorId:n.id,loot}};
      G.sys.player?.tackle?.(tackle);
      // Apply once at contact. Keep the screen clear until the pin ends.
      tackle.message=onCapture?.(tackle.details);
    }
  }
  function place(n,p){
    n.x=p.x;n.y=p.y;n.z=p.z;
    Object.assign(n._it,{x:n.x,y:n.y,z:n.z});
    if(n.humanoid){
      n.humanoid.root.position.set(n.x,n.y,n.z);
      n.humanoid.root.rotation.y=n.yaw;
    }
  }
  // Slide along other bodies, then check the world again so separation
  // cannot push someone through a wall. Read the latest positions in order.
  const bodies=[];
  const gap=.84;
  function advance(n,r,target,dt){
    const dx=target.x-n.x,dz=target.z-n.z;
    const scale=Math.min(1,5.4*dt/Math.max(.001,Math.hypot(dx,dz)));
    let x=n.x+dx*scale,z=n.z+dz*scale;
    for(let pass=0;pass<3;pass++){
      for(const b of bodies){
        if(b===n||Math.abs(b.y-n.y)>1.4)continue;
        const ax=x-b.x,az=z-b.z,d=Math.hypot(ax,az);
        if(d>=gap)continue;
        x=b.x+gap*(d>1e-6?ax/d:r.side.x/.96);
        z=b.z+gap*(d>1e-6?az/d:r.side.z/.96);
      }
      const q=G.sys.world.resolveCircle(x,z,.32,{},n.y);
      x=q.x;z=q.z;
      if(!q.hit&&pass>0)break;
    }
    const y=heightAt(x,z);
    r.moving=false;
    if(Math.abs(y-n.y)>=.65)return;
    for(const b of bodies){
      if(b===n||Math.abs(b.y-y)>1.4)continue;
      const next=Math.hypot(x-b.x,z-b.z);
      if(next<gap-.001&&next<distance(n,b))return;
    }
    if(Math.hypot(x-n.x,z-n.z)<.001)return;
    n.yaw=Math.atan2(x-n.x,z-n.z);
    r.moving=true;
    place(n,{x,y,z});
  }
  function gatherBodies(p){
    bodies.length=0;
    bodies.push(p);
    for(const b of G.npcs){
      if(!b.visible||b.down)continue;
      if(runners.has(b)){bodies.push(b);continue}
      for(const n of runners.keys()){
        if(Math.abs(n.x-b.x)<2&&Math.abs(n.z-b.z)<2){bodies.push(b);break}
      }
    }
  }
  function tick(dt){
    if(G.mode!=='play')return;
    if(tackle){
      tackle.time+=Math.min(dt,.08);
      // The other pursuers make room instead of standing across the shot.
      const p=G.player.pos;
      gatherBodies(p);
      for(const [n,r] of runners){
        r.moving=false;
        if(n!==tackle.n&&awake(n)&&distance(n,p)<3.2){
          const dx=n.x-p.x,dz=n.z-p.z,d=Math.max(.01,Math.hypot(dx,dz));
          advance(n,r,{x:p.x+3.2*dx/d,z:p.z+3.2*dz/d},dt*.72);
          n.yaw=Math.atan2(-dx,-dz);
        }
        n.def.routine?.pedestrian?.hold?.(dt);
      }
      if(tackle.time>=tackleDuration){
        const {details,n,message}=tackle;
        tackle=null;
        if(n.humanoid){
          n.humanoid.root.rotation.set(0,n.yaw,0,'YXZ');
          n.humanoid.root.position.set(n.x,n.y,n.z);
        }
        emit('pickpocket:caught',details);
        if(message)toast(message);
      }
      return;
    }
    if(!runners.size&&!chase)return;
    const p=G.player.pos;
    if(chase){
      if(G.sys.real?.arrivalPending||distance(chase,p)>6)finish('cancel');
      else {
        chase.x=p.x;chase.z=p.z;chase.time+=dt;
        let seen=false;
        for(const [n,r] of runners){
          if(!r.active||!awake(n)||Math.abs(n.y-p.y)>2)continue;
          const d=distance(n,p);
          if(d>16||!clear(n,p))continue;
          seen=true;
          if(chase.time>1.25&&d<1.1&&Math.abs(n.y-p.y)<1.2&&
            G.player.grounded!==false&&!G.player.ride&&!G.player.deck){
            finish('caught',n);return;
          }
        }
        if(chase){
          chase.lost=seen?0:chase.lost+dt;
          if(chase.lost>=2.5)finish('escape');
        }
      }
    }
    gatherBodies(p);
    for(const [n,r] of runners){
      const target=r.active?{x:p.x+r.side.x,z:p.z+r.side.z}:r.home,d=distance(n,target);
      if(!awake(n)||(!r.active&&(d<.25||(r.time+=dt)>10))){
        place(n,r.home);
        if(!n.def.routine&&n.humanoid){n.humanoid.setAnim('idle');n._anim='idle'}
        runners.delete(n);continue;
      }
      n.def.routine?.pedestrian?.hold?.(dt);
      advance(n,r,target,dt);
      if(!r.moving&&r.active)n.yaw=Math.atan2(p.x-n.x,p.z-n.z);
    }
  }
  function animate(n,h,dt){
    if(!runners.has(n))return false;
    h.root.position.set(n.x,n.y,n.z);
    h.root.rotation.y=n.yaw;
    if(tackle?.n===n){
      h.setAnim('idle');
      drivePose(tackle,n,h);
      h.tackleMotion=tackle;
      try { h.update(dt,0); } finally { h.tackleMotion=null; }
      return true;
    }
    const moving=runners.get(n).moving;
    h.setAnim(moving?'run':'idle');h.update(dt,moving?5.4/C.SPRINT_SPEED:0);
    return true;
  }
  function reset(){if(tackle)tackle.time=tackleDuration;runners.clear();chase=tackle=null}
  return {offer,tick,animate,reset,get tackling(){return !!tackle},owns:n=>runners.has(n)};
}
