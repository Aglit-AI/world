// map-ref: campus-slot-55
// East portal F2. The historical O'Brien link is a separate entrance.
// https://dac.berkeley.edu/wayfinding/campus-buildings/mclaughlin-hall
import * as T from 'three';
import {G} from '../../../core.js';
import {bindVisitSlab} from './terrain.js';
import {box as solid,createSolids,createStore} from '../../../mechanics/climb/solids.js';
import {publicRooms,reception320,meeting217,seminar210} from './mclaughlin.js';

export function mclaughlinLobby(origin,floor,site,yaw,pair){
  const group=new T.Group(),store=createStore(),base=origin.y+floor,obstacles=[];
  const [a,b]=site(0);
  group.position.set(origin.x+a,base,origin.z+b);
  group.rotation.y=yaw;
  group.name='McLaughlin Hall · east';
  for(const q of pair.contacts)store.add(q);
  // The permanent district batch owns all visible geometry. Replay the
  // same plan in the visit's frame for physical contacts and seat prompts.
  function stop(x,y,z,w,h,d){
    const [px,pz]=site(-z,x);
    store.add(solid(origin.x+px,origin.z+pz,d/2,w/2,yaw,base+y,base+y+h,'smooth',{noGrip:true}));
    obstacles.push([x,y,z,w,h,d]);
  }
  const {plans,turns,seats,circulation,rise}=publicRooms(floor,pair.opening.w/2,()=>{},stop);
  // Lobby can land before the five-storey district batch. Leave grade
  // intact for a three-level replay, including on streamed replacement.
  const basement=plans.find(f=>f.id==='B'&&Number.isFinite(f.y)&&f.y<0);
  const drop=basement?-basement.y:0;
  // Terrain axes are (u,-v), plan axes (v,-u).
  const unbind=basement?bindVisitSlab(pair.campusGround,group,[a,b,Math.cos(yaw),Math.sin(yaw)],
    [[-46.72,-.06,-6.74,12.96]]):undefined;
  // One moving contact, leaf and sign per physical opening.
  const cube=new T.BoxGeometry(1,1,1);
  const oak=new T.MeshStandardMaterial({color:0x906543,roughness:.72});
  const brass=new T.MeshStandardMaterial({color:0xb89560,metalness:.35});
  const pane=new T.MeshStandardMaterial({color:0xb2ced2,transparent:true,
    opacity:.27,depthWrite:false,roughness:.19});
  function dress(leaf,width,head,number,title){
    function part(x,h,w,H,d,paint){
      const m=new T.Mesh(cube,paint);
      m.scale.set(d,H,w);m.position.set(0,h,x);leaf.add(m);
    }
    for(const k of [-1,1])part(k*(width/2-.07),head/2,.12,head-.05,.066,oak);
    part(0,.44,width-.26,.83,.062,oak);
    part(0,head-.122,width-.26,.194,.062,oak);
    part(0,(.855+head-.219)/2,width-.26,head-.219-.855,.019,pane);
    part(width/2-.16,1.1,.038,.33,.113,brass);
    const canvas=document.createElement('canvas');
    canvas.width=512;canvas.height=144;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#163955';ctx.fillRect(0,0,512,144);
    ctx.fillStyle='#e6bf64';ctx.fillRect(0,0,12,144);
    ctx.fillStyle='#fff8e8';ctx.textAlign='center';ctx.font='bold 61px sans-serif';
    ctx.fillText(number,256,62);ctx.font='39px sans-serif';ctx.fillText(title,256,116);
    const texture=new T.CanvasTexture(canvas);
    texture.colorSpace=T.SRGBColorSpace;
    const plaque=new T.Mesh(new T.PlaneGeometry(.92,.26),new T.MeshBasicMaterial({map:texture}));
    return {plaque,texture};
  }
  function slider({x:doorX,z:line,width,head},level,number,title,side){
    const doorZ=line-.175,leaf=new T.Group();
    group.add(leaf);
    const {plaque,texture}=dress(leaf,width,head,number,title);
    plaque.rotation.y=-Math.PI/2;
    plaque.position.set(-line-.103,level+1.56,doorX+side*(width/2+.76));
    group.add(plaque);
    const [X,Z]=site(-doorZ,doorX);
    const contact=solid(origin.x+X,origin.z+Z,.058,width/2,yaw,
      base+level,base+level+head,'smooth',{noGrip:true,sweepRadius:width*1.6});
    const obstacle=[doorX,level,doorZ,width,head,.116];
    const centre=t=>doorX-(width+.05)*t;
    let progress=0,last=performance.now(),pending=true;
    function position(t){
      const x=centre(t),[u,v]=site(-doorZ,x);
      progress=t;
      leaf.position.set(-doorZ,level,x);
      contact.x=origin.x+u;contact.z=origin.z+v;obstacle[0]=x;
      if(pending){
        delete contact.footprint;
        leaf.visible=true;pending=false;
        obstacles.push(obstacle);
      }
    }
    function clear(u,v,h,from,to){
      const bottom=base+level;
      if(h>bottom+head||h+Math.max(1.9,G.player?.shape?.h||0)<bottom)return true;
      const a=centre(from),b=centre(to);
      const dx=Math.max(0,Math.min(a,b)-width/2-v,v-Math.max(a,b)-width/2);
      const dz=Math.max(0,Math.abs(u+doorZ)-.058);
      return Math.hypot(dx,dz)>Math.max(.42,G.player?.shape?.r||0)+.006;
    }
    function target(u,v,h){
      return Math.abs(h-base-level)<Math.min(1.65,rise*.45)&&
        Math.abs(v-doorX)<1.86&&Math.abs(u+doorZ)<2.48?1:0;
    }
    function seed(u,v,h){
      last=performance.now();
      const want=target(u,v,h);
      for(const t of [want,1-want]){
        if(clear(u,v,h,t,t)){position(t);return}
      }
      // At the pocket jamb both full leaves can intersect the body.
      // Defer geometry, collision and map obstruction together.
      if(!pending)obstacles.splice(obstacles.indexOf(obstacle),1);
      pending=true;leaf.visible=false;
      contact.footprint=()=>false;
    }
    function mount(){
      const p=G.player?.pos;
      if(!p){if(pending)position(0);return}
      const dx=p.x-group.position.x,dz=p.z-group.position.z;
      const c=Math.cos(yaw),s=Math.sin(yaw);
      const u=dx*c-dz*s,v=dx*s+dz*c;
      if(pending||!clear(u,v,p.y,progress,progress))seed(u,v,p.y);
      last=performance.now();
    }
    mount();
    store.add(contact);
    function advance(u,v,h){
      if(!Number.isFinite(u)||!Number.isFinite(v)||!Number.isFinite(h))return;
      if(pending){seed(u,v,h);return}
      const now=performance.now(),step=Math.min(.08,(now-last)/1000)*2.8;
      last=now;
      const want=target(u,v,h);
      if(progress===want||!clear(u,v,h,progress,want))return;
      position(progress+Math.sign(want-progress)*Math.min(step,Math.abs(want-progress)));
    }
    return {mount,advance,dispose(){
      plaque.geometry.dispose();plaque.material.dispose();texture.dispose();
    }};
  }
  function seminarDoor(){
    // Plan coordinates (x,z) are (v,-u) in the lobby. The west jamb
    // is the pivot. The leaf turns into the hall as drawn on I 5.4.
    const {x,z,width,head}=seminar210;
    const span=width-.08,hinge=z+span/2;
    const leaf=new T.Group();
    group.add(leaf);
    const {plaque,texture}=dress(leaf,span,head,'210','Seminar room');
    plaque.rotation.y=Math.PI;
    plaque.position.set(-z+width/2+.7,1.57,x-.112);
    group.add(plaque);
    const [X,Z]=site(-hinge,x);
    const contact=solid(origin.x+X,origin.z+Z,.058,span/2,yaw,
      base,base+head,'smooth',{noGrip:true,sweepRadius:span+.16});
    const obstacle=[x,0,z,.116,head,span];
    obstacles.push(obstacle);
    let progress=0,last=performance.now();
    function pose(){
      const angle=Math.PI/2*(1+progress),c=Math.cos(angle),s=Math.sin(angle);
      const v=x+c*span/2,u=-hinge+s*span/2;
      leaf.position.set(u,0,v);leaf.rotation.y=angle;
      const [a,b]=site(u,v);
      contact.x=origin.x+a;contact.z=origin.z+b;
      contact.c=Math.cos(yaw+angle);contact.s=Math.sin(yaw+angle);
      obstacle[0]=v;obstacle[2]=-u;
      obstacle[3]=span*Math.abs(c)+.116*s;
      obstacle[5]=span*s+.116*Math.abs(c);
    }
    // paart499 sector guard in hinge coordinates. The centreline runs
    // from +u toward -v. Inflate by the contact half-depth including pull.
    const clear=(u,v,from,to)=>{
      const a=u+hinge,b=x-v,r=Math.max(.42,G.player?.shape?.r||0)+.058+.006;
      const lo=Math.min(from,to)*Math.PI/2,hi=Math.max(from,to)*Math.PI/2;
      const theta=Math.atan2(b,a);
      if(theta>=lo&&theta<=hi&&Math.hypot(a,b)<=span+r)return false;
      for(const t of [lo,hi]){
        const C=Math.cos(t),S=Math.sin(t),d=Math.max(0,Math.min(span,a*C+b*S));
        if(Math.hypot(a-d*C,b-d*S)<=r)return false;
      }
      return true;
    };
    function overlaps(h){
      return h<=base+head&&h+Math.max(1.9,G.player?.shape?.h||0)>=base;
    }
    function near(u,v,h){
      return Math.abs(h-base)<Math.min(1.65,rise*.45)&&
        Math.abs(v-x)<2.22&&Math.abs(-u-z)<2.62;
    }
    // An asynchronous preview can be reused after the player moves.
    // Seed before exposure and again on connect, before localSource.
    // Only select an endpoint without travel on initial placement or
    // recovery from an occupied pose. Never rotate through the player.
    let pending=false;
    function seed(u,v,h){
      last=performance.now();
      const want=near(u,v,h)?1:0;
      let safe=want;
      if(overlaps(h)&&!clear(u,v,want,want)){
        safe=1-want;
        if(!clear(u,v,safe,safe)){
          // Inside the pivot exclusion disk neither endpoint can fit.
          // Postpone the complete assembly until one is clear.
          pending=true;leaf.visible=false;
          contact.footprint=()=>false;
          const i=obstacles.indexOf(obstacle);
          if(i>=0)obstacles.splice(i,1);
          return;
        }
      }
      if(pending){
        delete contact.footprint;
        obstacles.push(obstacle);
        pending=false;leaf.visible=true;
      }
      progress=safe;pose();
    }
    function mount(first=false){
      const p=G.player?.pos;
      if(!p){pose();return}
      const dx=p.x-group.position.x,dz=p.z-group.position.z;
      const c=Math.cos(yaw),s=Math.sin(yaw);
      const u=dx*c-dz*s,v=dx*s+dz*c;
      if(first||pending||overlaps(p.y)&&!clear(u,v,progress,progress))seed(u,v,p.y);
      else last=performance.now();
    }
    mount(true);
    store.add(contact);
    return {mount,advance(u,v,h){
      if(!Number.isFinite(h)||!Number.isFinite(u)||!Number.isFinite(v))return;
      if(pending){seed(u,v,h);return}
      const now=performance.now(),step=Math.min(.08,(now-last)/1000)*3.4;
      last=now;
      const want=near(u,v,h)?1:0;
      if(progress===want||overlaps(h)&&!clear(u,v,progress,want))return;
      progress+=Math.sign(want-progress)*Math.min(step,Math.abs(want-progress));
      pose();
    },dispose(){
      plaque.geometry.dispose();plaque.material.dispose();texture.dispose();
    }};
  }
  const doors=[seminarDoor(),slider(meeting217,0,'217','Meeting room',-1),
    slider(reception320,rise,'320','Dean’s Office',1)];
  function track(u,v,h){
    for(const door of doors)door.advance(u,v,h);
  }
  const closest=y=>plans.reduce((a,b)=>Math.abs(y-a.y)<Math.abs(y-b.y)?a:b);
  const covers=(r,x,z)=>x>=r.x-.001&&x<=r.x+r.w+.001&&z>=r.z-.001&&z<=r.z+r.d+.001;
  const contains=(u,v)=>u<=0&&plans.some(f=>f.rooms.some(r=>covers(r,v,-u)));
  function height(x,z,y){
    const stair=circulation.surface(x,z,y);
    if(stair!=null)return stair;
    for(const t of turns){
      if(Math.abs(x-t.x)<=t.w/2&&Math.abs(z-t.z)<=t.d/2&&Math.abs(y-t.y)<1.5)return t.y;
    }
    return closest(y).y;
  }
  return {group,store,seats,floor,track,solids:createSolids([store]),sweepEntry:true,
    dimensions:{depth:46.9,half:13,portico:true,glazedEntry:true,ceiling:rise-.18,ordinaryShell:false},
    drop,totalHeight:rise*2+3.58,contains,
    floorAt:(u,v,h=base)=>floor+height(v,-u,h-base),
    bindShopDoor(){for(const door of doors)door.mount();return ()=>{}},
    mapAt(u,v,h=base){
      if(!contains(u,v))return;
      const f=closest(h-base),r=f.rooms.find(r=>covers(r,v,-u));
      return {plans,id:f.id,name:'McLaughlin Hall',room:r?.name||f.floorLabel,
        x:v,z:-u,planAngle:Math.PI/2-yaw,circulation,obstacles};
    },
    dispose(){
      unbind?.();
      group.removeFromParent();
      cube.dispose();oak.dispose();brass.dispose();pane.dispose();
      for(const door of doors)door.dispose();
    }
  };
}
