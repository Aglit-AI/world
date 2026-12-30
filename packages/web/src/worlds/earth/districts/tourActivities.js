import * as T from 'three';
import {G,emit,C} from '../../../core.js';
import {t} from '../../../i18n.js';
import {excursions} from './tierZeroTours.js';
import {detail} from './tourDetails.js';
import {course,setUp} from './tourScenery.js';

const notice=text=>emit('toast',{text,kind:'info'});
const ease=x=>T.MathUtils.smoothstep(x,0,1);
const pi=Math.PI;

export function tourActivities(root,frame,origin,ground,blocked){
  const p=G.player,deck={tour:true,yaw:0},scene=new T.Group();
  let extras=null,baseHeight=0,site=null,art=null,path=null,ride=null,photo=false,preview=null;
  let ax=0,az=0,s=0,c=1,next=0,oldFrame=null;
  const posts=[];
  const local=(x,z)=>[ax+c*x+s*z,az-s*x+c*z];
  function height(x,z){
    const y=ground(...local(x,z),true);
    return ['canal','jet','silfra'].includes(site.type)?Math.max(-origin.y,y):y;
  }
  function release(){
    if(p.deck===deck)p.deck=null;
    ride=null;
    if(art){
      art.moving.visible=true;
      if(art.board)art.board.visible=false;
    }
  }
  function clear(){
    release();next=0;photo=false;preview?.remove();preview=null;
    for(const post of posts){
      post.enabled=false;
      if(G.focus===post)G.focus=null;
      const i=G.interactables.indexOf(post);
      if(i>=0)G.interactables.splice(i,1);
    }
    posts.length=0;
    scene.removeFromParent();
    scene.traverse(o=>{
      if(o.isInstancedMesh)o.dispose();
      o.geometry?.dispose();o.material?.dispose();
    });
    scene.clear();extras=site=art=path=null;
  }
  function capture(){
    if(!photo)return;
    photo=false;
    const canvas=G.three.canvas;
    try{
      const data=canvas.toDataURL('image/jpeg',.9);
      preview?.remove();
      const div=preview=document.createElement('div');
      div.style.cssText='position:fixed;bottom:16%;left:50%;transform:translateX(-50%);z-index:1000;background:#132434;padding:9px;border-radius:12px;display:flex;flex-wrap:wrap;justify-content:space-around;width:min(320px,80vw);gap:6px';
      const img=new Image();img.src=data;img.alt=t('excursion.saved','Colony photo');
      img.style.cssText='width:100%;max-height:34vh;object-fit:contain';
      const link=document.createElement('a');link.href=data;link.download='boulders-beach.jpg';
      link.textContent=t('excursion.save','Save photo');
      const close=document.createElement('button');close.textContent=t('excursion.close','Close');
      close.onclick=()=>div.remove();
      for(const el of [link,close])el.style.cssText='color:white;background:#245768;font:inherit;border:none;border-radius:8px;padding:10px 14px;cursor:pointer';
      div.append(img,link,close);document.body.append(div);
    }catch{notice(t('excursion.photoError','Unable to capture photo.'))}
  }
  function use(post){
    if(!post.enabled||G.mode!=='play'||G.uiHold||p.ride||p.seat||
      Math.hypot(post.x-p.pos.x,post.z-p.pos.z)>post.radius+C.INTERACT_RANGE)return false;
    if(ride){
      if(ride.waiting){
        ride.waiting=false;ride.jumped=true;
        return true;
      }
      if(ride.jumped&&ride.u<.68)return false;
      if(ride.u>.5)ride.fast=true;
      else ride.returning=true;
      if(ride.u===0)ride.done=true;
      notice(t('excursion.return','Returning to the start'));
      return true;
    }
    if(p.deck)return false;
    if(site.type==='penguin'){
      const camera=G.three.camera;
      const seen=art.moving.parent.children.some(g=>{
        if(!g.isGroup||g===art.moving)return false;
        const point=g.localToWorld(new T.Vector3(0,.34,0)).project(camera);
        return Math.abs(point.x)<1&&Math.abs(point.y)<1&&Math.abs(point.z)<1;
      });
      if(seen)photo=true;
      else notice(t('excursion.look','Face the penguins to take a photo.'));
      return true;
    }
    const type=post.type;
    ride={type,u:0,board:0,lastZ:0,spin:1,speed:1,v:0,drop:0,steer:0,lift:0,returning:false,start:{...p.pos},yaw:p.yaw};
    deck.x=p.pos.x;deck.y=p.pos.y;deck.z=p.pos.z;deck.yaw=p.yaw;
    deck.tourPose=type==='silfra'?'swim':['board','balloon','canal','sled','bungy'].includes(type)?'idle':'sit';
    p.deck=deck;
    art.moving.visible=type!=='board';
    if(art.board)art.board.visible=type==='board';
    notice(type==='jet'?t('excursion.spin','Steer through the canyon. Press Jump to spin.'):
      type==='bungy'?t('excursion.platform','Walk out with the harness. Interact at the edge to jump.'):
      type==='balloon'?t('excursion.up','Forward to rise, back to descend. Interact to land.'):
      ['zip','cave','silfra','sled'].includes(type)?t('excursion.rail','Forward to speed up, back to slow down. Interact to return.'):
      t('excursion.controls','Move to steer and change speed. Interact to return.'));
    return true;
  }
  function mount(q){
    site=q;path=course(q);s=Math.sin(q.yaw);c=Math.cos(q.yaw);
    [ax,az]=frame.position(...q.loc);
    scene.position.set(ax,0,az);scene.rotation.y=q.yaw;
    scene.name=q.buildingId;root.add(scene);
    baseHeight=height(0,0);
    art=setUp(scene,site,height);
    extras=detail(scene,site,art,height,path);
    for(const type of q.type==='buggy'?['buggy','board']:[q.type]){
      const post={id:'tour_'+type,type,kind:'tour',radius:type==='penguin'?7:1.7,
        label:q.name,prompt:'',enabled:false,auto:false,use(){return use(this)}};
      posts.push(post);G.interactables.push(post);
    }
  }
  function move(dt){
    const r=ride,type=r?.type||site.type;
    const dx=G.intent.moveX||0,dz=G.intent.moveZ||0;
    const isJump=type==='bungy',isBoard=type==='board';
    const wet=['canal','jet','cave','silfra'].includes(type);
    const model=isBoard?art.board:art.moving;
    const offset=({board:.055,buggy:.53,safari:.53,canal:.16,cave:.16,jet:.15,sled:.27,silfra:-.22})[type]||0;
    if(!r){
      art.moving.visible=!isJump;
      art.moving.position.set(0,height(0,0)+offset,0);
      art.moving.rotation.set(0,0,0);
      if(art.board){
        art.board.visible=true;art.board.rotation.set(0,0,0);
        art.board.position.set(-3.8,height(-3.8,0)+.08,0);
      }
      extras.update(G.time.now,null,0);
      return;
    }
    if(p.deck!==deck||p.state==='dead'){release();return}
    // Hold the vehicle stationary until the player has reached the seat.
    // Approach and dismount use the same world-space foot position.
    if(r.done){
      if(r.board<=0){release();notice(t('excursion.finish','Tour complete'));return}
      r.board=Math.max(0,r.board-dt*1.42);
    }else if(r.board<1)r.board=Math.min(1,r.board+dt*1.42);
    else if(!r.waiting){
      const cruise=type==='balloon'||isJump?1:1+.72*dz;
      r.speed=T.MathUtils.damp(r.speed,cruise,4,dt);
      r.u=T.MathUtils.clamp(r.u+dt*(r.returning?-1.65:r.fast?1.65:r.speed)/site.duration,0,1);
      if(r.u>=1||r.returning&&r.u<=0)r.done=true;
      if(isJump&&!r.returning&&!r.jumped&&r.u>=.32){r.u=.32;r.waiting=true}
    }
    const u=r.u,blend=ease(r.board),along=Math.sin(pi*u);
    const envelope=ease(Math.min(u,1-u)*9);
    const heading=ease((u-.47)/.06);
    r.steer=T.MathUtils.damp(r.steer,-dx,3,dt);
    r.lift=T.MathUtils.clamp(r.lift+dz*dt*3,-12,25);
    const width=({balloon:16,buggy:5,safari:4,board:3,canal:1.2,jet:3.4})[type]||0;
    let z=site.length*along*along;
    let x=path(z)+r.steer*width*envelope+(isBoard?-3.8*(1-envelope):0);
    let y=height(x,z)+offset;
    let yaw=Math.atan2(path(z+.15)-path(z-.15),.3)+pi*heading;
    let roll=0,pitch=0;
    if(type==='balloon'){
      y+=along*(34+r.lift);
      yaw=.25*r.steer;
      roll=.035*envelope*Math.sin(G.time.now*1.2);
    }else if(type==='zip'){
      // The rider ascends on a hoist before engaging the cable.
      z=site.length*ease((u-.11)/.36)*(1-ease((u-.53)/.36));
      y=T.MathUtils.lerp(height(0,z),art.cable(z)-2.25,ease(Math.min(u,1-u)/.11));
    }else if(isJump){
      const travel=Math.min(1,Math.max(0,Math.min(u,1-u)/.32));
      z=51.5*ease(travel/.86);
      x=4.25*ease((travel-.86)/.14);
      yaw=pi*.5*ease((travel-.76)/.24);
      y=extras.bridge;
      if(r.jumped&&u>=.32&&u<=.68){
        const sec=(u-.32)*site.duration;
        const winch=1-ease((u-.57)/.11);
        const reach=Math.min(43,Math.max(0,extras.bridge-height(7,51.5)-1.2));
        // Integrate gravity and a damped, tension-only cord in fixed substeps.
        for(let left=dt;left>0;){
          const step=Math.min(left,1/120),stretch=Math.max(0,r.drop-reach*.39);
          const tension=stretch>0?Math.max(0,1.12*stretch+.51*r.v):0;
          r.v+=(9.81-tension)*step;
          r.drop=Math.max(0,r.drop+r.v*step);
          if(r.drop>=reach){r.drop=reach;r.v=Math.min(0,r.v)*.6}
          left-=step;
        }
        x+=winch*ease(sec/1.12)*(3+.44*Math.sin(sec*2));
        y-=winch*Math.min(r.drop,Math.max(0,extras.bridge-height(x,z)-1));
        deck.tourPose='fall';
        extras.falls(x,y,z);
      }else{
        extras.falls(4.35,extras.bridge-.79,51.5);
        deck.tourPose=r.waiting?'idle':'walk';
      }
    }else if(wet){
      y+=.037*Math.sin(2.7*G.time.now);
      roll=.027*Math.cos(G.time.now*2)+.08*r.steer*envelope;
      if(type==='jet'){
        if(G.intent.jump&&r.spin>=1&&envelope>.5)r.spin=0;
        r.spin=Math.min(1,r.spin+dt/1.35);
        yaw+=2*pi*ease(r.spin);
        roll+=.18*Math.sin(pi*r.spin);
      }
    }else{
      const d=.55,hx=Math.sin(yaw)*d,hz=Math.cos(yaw)*d;
      pitch=T.MathUtils.clamp(-Math.atan2(height(x+hx,z+hz)-height(x-hx,z-hz),2*d),-.45,.45);
      roll=r.steer*envelope*(isBoard?.31:.066);
      const [a,b]=local(x,z);
      if(!r.returning&&!r.done&&z>1.5&&blocked(a,b)){
        r.returning=true;notice(t('excursion.return','Returning to the start'));
      }
    }
    const [a,b]=local(x,z);
    deck.x=T.MathUtils.lerp(r.start.x,origin.x+a,blend);
    deck.z=T.MathUtils.lerp(r.start.z,origin.z+b,blend);
    deck.y=T.MathUtils.lerp(r.start.y,origin.y+y,blend);
    // Let a standing pilot look around without rotating the basket.
    const facing=type==='balloon'?G.cam.yaw:site.yaw+yaw;
    deck.yaw=r.yaw+Math.atan2(Math.sin(facing-r.yaw),Math.cos(facing-r.yaw))*blend;
    model.visible=true;model.position.set(x,y,z);
    model.rotation.set(pitch,yaw,roll,'YXZ');
    extras.update(G.time.now,z-r.lastZ,dz);
    r.lastZ=z;
  }
  function update(x,z){
    if(frame.home){if(site)clear();return}
    if(site&&Math.hypot(x-ax,z-az)>180)clear();
    // A late terrain tile must not leave the dock and route up in the air.
    if(site&&!ride&&Math.abs(height(0,0)-baseHeight)>.5){
      const current=site;clear();mount(current);
    }
    if(!site){
      if(oldFrame===frame&&G.time.now<next)return;
      oldFrame=frame;next=G.time.now+.45;
      const q=excursions.find(q=>{
        if(q.type==='reef')return false;
        const [a,b]=frame.position(...q.loc);
        return Math.hypot(a-x,b-z)<108;
      });
      if(!q)return;
      mount(q);
    }
    const dt=G.mode==='play'&&!G.uiHold?Math.min(G.time.dt,.1):0;
    move(dt);art.animate(G.time.now,ride&&ride.board===1?1:0);
    for(const post of posts){
      const isBoard=post.type==='board';
      const [a,b]=local(isBoard?-3.8:0,0);
      post.x=ride?p.pos.x:origin.x+a;post.z=ride?p.pos.z:origin.z+b;
      post.y=ride?p.pos.y:origin.y+height(isBoard?-3.8:0,0);
      if(!G.interactables.includes(post))G.interactables.push(post);
      post.enabled=ride?post.type===ride.type&&!ride.returning&&!ride.done&&!ride.fast&&!(ride.jumped&&ride.u<.68):
        !p.deck&&!p.ride&&!p.seat&&(p.grounded||p.state==='swim');
      post.prompt=ride?.waiting?t('excursion.leap','Jump from the bridge'):ride?t('excursion.back','Return'):isBoard?t('excursion.board','Sandboard'):site.action;
    }
  }
  function map(ctx,x,z,radius,ppm){
    if(!site||!site.length||Math.hypot(x-ax,z-az)>radius+125)return;
    ctx.save();ctx.translate(ax,az);ctx.rotate(-site.yaw);
    ctx.lineWidth=2/ppm;ctx.strokeStyle='#bc5420';ctx.beginPath();
    for(let i=0;i<=site.length;i++)ctx.lineTo(path(i),i);
    ctx.stroke();ctx.restore();
  }
  return {clear,update,capture,map,get riding(){return !!ride}};
}
