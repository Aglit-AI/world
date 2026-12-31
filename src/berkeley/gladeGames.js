import {pickup,roundShots,volleyShots} from './gladeRelay.js';
import * as T from 'three';
import {COURTS} from '../worlds/earth/regions/us/berkeley/campusRoster.js';
import {miniature} from './miniatures.js';

const navy='#1c2d45',gold='#ffbe20',cream='#fff6df';
function net(parent,volley,ground,x,z){
  const kit=miniature(),y=ground(x,z);
  if(volley){
    // Keep the tape level across the sloped lawn and sink each post separately.
    for(const s of [-1,1]){
      const end=s*3;
      kit.rod(navy,[0,ground(x,z+end)-y-.05,end],[0,2.5,end],.053);
      kit.rod(gold,[0,2.03,end],[0,2.51,end],.058);
      kit.box(cream,0,1.78,end*.97,.04,.94,.055);
    }
    for(let j=-19;j<=19;j++)kit.box(navy,0,1.78,j*.15,.013,.9,.013);
    for(let j=1;j<6;j++)kit.box(navy,0,1.33+j*.15,0,.013,.013,6);
    kit.box(cream,0,2.23,0,.036,.09,6);
    kit.box(gold,0,1.33,0,.026,.045,6);
  }else{
    const rim=i=>[.49*Math.cos(i*Math.PI/15),.23,.49*Math.sin(i*Math.PI/15)];
    for(let i=0;i<30;i++){
      const p=rim(i);
      kit.rod(gold,p,rim(i+1),.023);
      if(i%6===0)kit.rod(navy,p,[p[0]*1.07,-.045,p[2]*1.07],.028);
    }
    for(let j=-7;j<=7;j++){
      const v=j*.065,w=2*Math.sqrt(.49**2-v*v);
      kit.box(navy,v,.227,0,.012,.012,w);
      // Tuck cross cords 11 mm below the playing face, with 1 mm of contact at each knot.
      kit.box(navy,0,.216,v,w,.012,.012);
    }
  }
  kit.mesh(parent).position.set(x,y,z);
}

function ball(parent,volley){
  // Curved colour panels show spin with one material and no texture fetches.
  const sphere=new T.SphereGeometry(volley ? .116 : .083,24,12).toNonIndexed();
  const p=sphere.attributes.position,colors=[],color=new T.Color();
  const tones=volley?[cream,'#2a70cc',gold]:['#ffed45','#ffed45','#ff9c17'];
  for(let i=0;i<p.count;i+=3){
    const angle=Math.atan2(p.getX(i),p.getZ(i))+Math.PI+p.getY(i)*4;
    color.set(tones[(Math.floor(angle*9/(2*Math.PI))+9)%3]);
    for(let j=0;j<3;j++)colors.push(color.r,color.g,color.b);
  }
  sphere.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const mesh=new T.Mesh(sphere,new T.MeshLambertMaterial({vertexColors:true}));
  parent.add(mesh);return mesh;
}

// Each entry gives the contact, the stroke and the flight time to the next
// contact. Opposing pairs trade the set and the finish on the second pass.
const strokes={pass:[1.14,.56],jump:[1.94,.31],smash:[1.42,.56]};
export function gladeGame(root,ground,role,clock,raining){
  const {name,x,z,spots}=COURTS[role],volley=role==='volleyball';
  const group=new T.Group();group.name=name;group.visible=false;root.add(group);
  net(group,volley,ground,x,z);
  const orb=ball(group,volley);
  const players=spots.map(([dx,dz])=>{
    const length=Math.hypot(dx,dz);
    return {x:x+dx,z:z+dz,fx:-dx/length,fz:-dz/length,yaw:Math.atan2(-dx,-dz),hits:[]};
  });
  const stride=volley ? .42 : .21;
  let cycle=0,lastTime=-1;
  const shots=(volley?volleyShots:roundShots).map(([index,kind,flight])=>{
    const shot={index,kind,flight,time:cycle,x,y:ground(x,z)+.31,z};
    cycle+=flight;
    if(index>=0){
      const p=players[index],[height,reach]=strokes[kind];
      shot.x=p.x+p.fx*(stride+reach);shot.z=p.z+p.fz*(stride+reach);
      shot.y=ground(p.x+p.fx*stride,p.z+p.fz*stride)+height+(kind==='jump' ? .43 : 0);
      p.hits.push(shot);
    }
    return shot;
  });
  // Each pair loops out across its own half of the lawn. Use the rally
  // clock so a conversation pauses everyone, including the walk back.
  const lap=17,rate=2*Math.PI/lap;
  let wet=false,walk=0,previous=0,restart=0,leftAt=0;
  function walking(time){
    if(pickup.role===role){wet=false;walk=restart=0;previous=time;return false}
    if(!volley)return false;
    const rain=raining();
    // The four players and ball sample this same instant in separate passes.
    const wasWalking=wet||walk!==0;
    if(previous===time&&rain===wet)return wasWalking;
    const elapsed=time-previous;
    if(rain&&!wasWalking)leftAt=time;
    if(wet){
      // Signed time to the starting point gives the shorter way home.
      walk=(walk+elapsed+lap/2)%lap-lap/2;
    }else if(walk){
      walk=Math.sign(walk)*Math.max(0,Math.abs(walk)-elapsed);
    }
    // Resume between contacts, with both teams grounded.
    if(wasWalking&&!rain&&!walk)restart=time-shots[0].flight/2;
    previous=time;wet=rain;
    return wet||walk!==0;
  }
  function follow(px,pz){
    group.visible=(px-x)**2+(pz-z)**2<85**2;
    if(!group.visible)return;
    const time=clock.read();
    orb.visible=!walking(time);
    if(!orb.visible)return;
    if(pickup.board?.role===role){
      const [a,b,h]=pickup.board.ball;
      orb.position.set(a,ground(a,b)+h,b);orb.rotation.set(time*10,time*5,0);
      orb.scale.setScalar(1.44+.3*pickup.board.pulse);return;
    }
    const t=(time-restart)%cycle;
    if(t===lastTime)return;
    lastTime=t;
    let i=0;
    while(i+1<shots.length&&t>=shots[i+1].time)i++;
    const from=shots[i],to=shots[(i+1)%shots.length],dt=t-from.time,u=dt/from.flight;
    // Both ends of a flight use the same occupied-seat targets as the HUD.
    const contact=shot=>{
      if(!volley||pickup.role!==role||!pickup.holders[shot.index])return shot;
      const p=players[shot.index],side=Math.sign(p.x-x),jump=shot.kind==='jump';
      const a=x+side*(jump?1.24:3.9);
      return {x:a-side*.3,z:p.z,y:ground(a,p.z)+(jump?2.37:1.14)};
    };
    const a=contact(from),b=contact(to);
    orb.position.set(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u+4.905*dt*(from.flight-dt),a.z+(b.z-a.z)*u);
    orb.scale.setScalar(1+(pickup.role===role?Math.max(0,.25-(time-pickup.flash))*1.6:0));
    orb.rotation.set(12*t,4*t,0);
  }
  function move(index,time,pos){
    const p=players[index];
    pos.walking=walking(time);
    if(pos.walking){
      const side=Math.sign(p.x-x),radius=side<0?3.7:3.35;
      const angle=walk*rate;
      // Ease out of the last lunge and land a jump already in progress.
      const step=(pos.step||0)*(1-T.MathUtils.smoothstep(time-leftAt,0,.38));
      pos.x=p.x+p.fx*step+side*radius*(1-Math.cos(angle));
      pos.z=p.z+p.fz*step+radius*Math.sin(angle);
      pos.yaw=side*angle+(!wet&&walk>0?Math.PI:0);
      pos.speed=radius*rate;
      pos.lift=Math.max(0,(pos.jump||0)-4.905*(time-leftAt)**2);
      return;
    }
    const t=(time-restart)%cycle;
    pos.yaw=p.yaw;
    let delta=cycle,kind;
    for(const hit of p.hits){
      const d=t-hit.time,wrapped=d-cycle*Math.round(d/cycle);
      if(Math.abs(wrapped)<Math.abs(delta)){delta=wrapped;kind=hit.kind}
    }
    // Positive delta is follow-through. Plant the leading foot before impact.
    const distance=Math.abs(delta),s=T.MathUtils.smoothstep;
    // Complete both steps before takeoff and stay over the landing spot.
    const jumping=volley&&kind==='jump';
    pos.progress=1-s(distance,jumping?.39:.1,jumping?1.12:volley?.82:.54);
    const step=stride*pos.progress;
    pos.x=p.x+p.fx*step;pos.z=p.z+p.fz*step;
    pos.step=step;
    pos.jump=pos.lift=kind==='jump'?Math.max(0,.43-4.905*delta*delta):0;
    pos.hit=1-s(distance,.025,.32);
    pos.crouch=1-s(Math.abs(delta+.32),0,.31);
    if(jumping){
      const load=1-s(Math.abs(delta+.42),0,.19);
      const land=1-s(Math.abs(delta-.39),0,.21);
      pos.crouch=Math.max(load,.78*land);
    }
    pos.kind=kind;pos.delta=delta;
    pos.handY=strokes[kind][0];pos.reach=strokes[kind][1];
  }
  return {clock,follow,move};
}
