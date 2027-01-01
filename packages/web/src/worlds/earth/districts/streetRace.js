// Native street event. All coordinates, vehicles and times belong to the
// current district. No second camera, input handler, scene or render loop.
import * as T from 'three';
import {plan,sample,crosses} from './course.js';
import {tuning} from './driving.js';

const flat=()=>0;
function arch(){
  const root=new T.Group(),beam=new T.BoxGeometry(),materials=[];
  function piece(color,x,y,w,h,d){
    const mat=new T.MeshBasicMaterial({color});materials.push(mat);
    const m=new T.Mesh(beam,mat);m.scale.set(w,h,d);m.position.set(x,y,0);root.add(m);
    return m;
  }
  for(const side of [-1,1]){
    piece(0x173349,side*.5,2.35,.025,4.7,.25);
    piece(0x63ffdc,side*.5,2.35,.032,3.35,.32);
    piece(0xffb535,side*.5,.42,.05,.84,.45);
  }
  const top=piece(0x0a827e,0,4.78,1.04,.66,.32);
  const checks=new T.InstancedMesh(beam,new T.MeshBasicMaterial({color:0xffffff}),16);
  for(let i=0;i<16;i++){
    checks.setMatrixAt(i,new T.Matrix4().makeScale(1/16,.33,.36).setPosition((i-7.5)/16,4.78+(i%2?-.165:.165),0));
  }
  root.add(checks);
  return {root,place(g,finish){
    root.position.set(g.x,g.y+.09,g.z);root.rotation.y=Math.atan2(g.ux,g.uz);
    root.scale.x=g.w;checks.visible=finish;top.material.color.setHex(finish?0x172432:0x0a827e);
  },dispose(){beam.dispose();checks.dispose();checks.material.dispose();for(const m of materials)m.dispose()}};
}
// Bound corner speed from curvature and tire grip, then work backwards
// from each apex using v² = u² + 2as. Avoid terrain reads for this pass.
export function paceNotes(path,spec){
  const n=Math.ceil(path.length/4),speed=new Float32Array(n+1);
  const lateral=spec.grip*9.81*.87,decel=spec.grip*7.7;
  for(let i=0;i<=n;i++){
    const at=i*4,a=sample(path,at-9,flat),m=sample(path,at,flat),b=sample(path,at+9,flat);
    const u=m.x-a.x,v=m.z-a.z,x=b.x-m.x,z=b.z-m.z;
    const k=2*Math.abs(u*z-v*x)/(Math.hypot(u,v)*Math.hypot(x,z)*Math.hypot(u+x,v+z)||1);
    speed[i]=Math.min(spec.limit,Math.sqrt(lateral/Math.max(.0001,k)));
  }
  for(let i=n-1;i>=0;i--)speed[i]=Math.min(speed[i],Math.sqrt(speed[i+1]**2+8*decel));
  return s=>speed[Math.min(n,Math.max(0,Math.floor(s/4)))];
}

// Approach arrows show the braking zone for the current car and speed.
function racingLine(root,at,length,pace){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute([
    -.99,0,-.64, 0,0,.18, .99,0,-.64, .99,0,-.12, 0,0,.77, -.99,0,-.12
  ],3));
  geo.setIndex([0,1,5,5,1,4,1,2,3,1,3,4]);
  const arrows=new T.InstancedMesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide}),16);
  const pose=new T.Object3D(),color=new T.Color();
  arrows.frustumCulled=false;root.add(arrows);
  let last,lastSpeed;
  function update(progress,speed){
    const start=Math.floor(progress/6)*6+6;
    if(start===last&&Math.abs(speed-lastSpeed)<1)return;
    last=start;lastSpeed=speed;arrows.count=0;
    for(let s=start;s<length-1&&arrows.count<16;s+=6){
      const q=at(s),a=at(s-1),b=at(s+1),ahead=at(s+15);
      const angle=Math.atan2(b.x-a.x,b.z-a.z);
      pose.position.set(q.x,q.y+.185,q.z);
      pose.rotation.set(-Math.atan2(b.y-a.y,2),angle,0,'YXZ');
      pose.updateMatrix();
      const bend=q.ux*ahead.ux+q.uz*ahead.uz<.89;
      const excess=speed-pace(s);
      arrows.setMatrixAt(arrows.count,pose.matrix);
      arrows.setColorAt(arrows.count++,color.setHex(excess>2?0xff4a32:excess>-.8||bend?0xffb134:0x51ffe1));
    }
    arrows.instanceMatrix.needsUpdate=true;
    if(arrows.instanceColor)arrows.instanceColor.needsUpdate=true;
  }
  return {update,dispose(){arrows.dispose();geo.dispose();arrows.material.dispose()}};
}
export function streetEvents(scene,ground,frame,service,playerCar){
  let current=null;
  function clear(){
    current?.dispose();
  }
  function start(r,x,y,z,yaw,blocks){
    const path=plan(blocks,frame,ground,x,y,z,yaw);
    if(!path)return;
    const {count,length,circuit}=path;
    const at=s=>sample(path,s,ground),step=length/count;
    // Keep the starting grid clear of occupied lanes and the driver's car.
    const grid=[];
    for(let d=6;d<step-1&&grid.length<3;d+=5.4){
      const q=at(d);
      if(Math.hypot(q.x-x,q.z-z)<5||service.fleet?.some(c=>Math.abs(c.y-q.y)<2&&
          Math.hypot(q.x-c.x,q.z-c.z)<(c.passenger?10:5)))continue;
      grid.push(d);
    }
    if(grid.length<3)return;
    const root=new T.Group(),gate=arch();
    const pace=paceNotes(path,tuning[r.type]);
    const line=racingLine(root,at,length,pace);
    root.add(gate.root);scene.add(root);
    const race=current=r.street={time:-3,next:0,count,circuit,place:4,arrow:'↑',distance:0,fraction:0,rivals:[0,0,0],dispose};
    r.finish=null;
    let previous={x,y,z},progress=0;
    const spec=tuning[r.type];
    const cars=service.racers;
    for(const [i,type] of [0,3,18].entries()){
      const mesh=playerCar(type,[3,7,5][i],0,true);root.add(mesh);
      const car={type,mesh,at:grid[i],pace:0,fade:1,rival:true,side:i%2?-1:1,
        power:spec.power*(.94-i*.052),limit:spec.limit*(.95-i*.05),skill:.9+i*.032};
      pose(car);cars.push(car);
    }
    // A small rolling strip of kerbs follows the loaded part of the track.
    const kerbs=circuit?new T.InstancedMesh(new T.BoxGeometry(.55,.13,2.54),new T.MeshBasicMaterial(),96):null;
    let strip=-Infinity;
    if(kerbs){
      for(let j=0;j<96;j++)kerbs.setColorAt(j,new T.Color(j%4<2?0xec5142:0xfff7de));
      kerbs.frustumCulled=false;root.add(kerbs);
    }
    function pose(car,dt=0){
      const q=at(car.at),lead=at(car.at+3),rear=at(car.at-2);
      const side=car.side*Math.max(0,Math.min(1.55,q.w*.5-1.25));
      const angle=Math.atan2(lead.x-rear.x,lead.z-rear.z);
      car.prevX=car.x;car.prevZ=car.z;car.prevUX=car.ux;car.prevUZ=car.uz;
      car.ux=Math.sin(angle);car.uz=Math.cos(angle);
      car.x=q.x+side*car.uz;car.z=q.z-side*car.ux;car.y=q.y+.085;
      if(car.prevX==null){car.prevX=car.x;car.prevZ=car.z;car.prevUX=car.ux;car.prevUZ=car.uz}
      car.mesh.position.set(car.x,car.y,car.z);
      const turn=Math.atan2(q.uz*lead.ux-q.ux*lead.uz,q.ux*lead.ux+q.uz*lead.uz);
      const steer=Math.max(-.51,Math.min(.51,turn));
      const lean=Math.max(-.05,Math.min(.05,steer*car.pace*.018));
      car.mesh.rotation.set(-Math.atan2(lead.y-rear.y,5),angle,lean+(car.rock||0),'YXZ');
      car.mesh.userData.wheels?.(dt,car.pace,steer,car.braking,0,lean,0);
    }
    function dispose(){
      if(current!==race)return;
      scene.remove(root);gate.dispose();line.dispose();
      if(kerbs){kerbs.geometry.dispose();kerbs.material.dispose();kerbs.dispose()}
      for(const c of cars){
        c.mesh.traverse(part=>{
          if(!part.isMesh)return;
          if(part.isInstancedMesh)part.dispose();
          part.geometry.dispose();
          if(Array.isArray(part.material))for(const m of part.material)m.dispose();
          else part.material.dispose();
        });
      }
      cars.length=0;r.street=current=null;
    }
    race.update=(x,y,z,yaw,dt,clock)=>{
      if(Math.hypot(x-previous.x,z-previous.z)>20){dispose();return}
      race.time+=dt;
      const here={x,y,z},s=(race.next+1)*step,g=at(s);
      gate.place(g,race.next===count-1);
      let closest=Infinity;
      // Projection needs only x,z. Avoid dozens of terrain queries per tick.
      for(let i=s-step;i<=s;i+=2){
        const p=sample(path,i,flat),d=(x-p.x)**2+(z-p.z)**2;
        if(d<closest){closest=d;progress=i}
      }
      race.onCourse=closest<15**2;
      race.fraction=Math.min(1,Math.max(0,progress/length));
      // The lens may look into a bend. Steering stays completely manual.
      const ahead=sample(path,Math.min(length,progress+10+Math.abs(r.forward||0)*.48),flat);
      race.previewHeading=race.onCourse&&Math.hypot(ahead.x-x,ahead.z-z)>3?
        Math.atan2(ahead.x-x,ahead.z-z):null;
      line.update(progress,Math.abs(r.forward||0));
      const dx=g.x-x,dz=g.z-z;
      race.distance=Math.round(Math.hypot(dx,dz));
      const guide=at(Math.min(s,progress+16));
      const delta=Math.atan2(guide.x-x,guide.z-z)-yaw;
      race.arrow=Math.cos(delta)<-.35?'↶':Math.abs(Math.sin(delta))<.24?'↑':Math.sin(delta)>0?'↖':'↗';
      if(kerbs&&Math.abs(progress-strip)>10){
        strip=progress;
        const m=new T.Matrix4();
        for(let j=0;j<96;j++){
          const p=at((length+strip-15+Math.floor(j/2)*2.5)%length),d=(j%2?1:-1)*5.7;
          kerbs.setMatrixAt(j,m.makeRotationY(Math.atan2(p.ux,p.uz)).setPosition(p.x+p.uz*d,p.y+.09,p.z-p.ux*d));
        }
        kerbs.instanceMatrix.needsUpdate=true;
      }
      race.place=1;
      let index=0;
      for(const car of cars){
        if(race.time>=0&&car.at<length){
          let target=Math.min(car.limit,pace(car.at+2)*car.skill);
          for(const other of cars){
            if(other.side===car.side&&other.at>car.at&&other.at-car.at<7)target=Math.min(target,other.pace*.9);
          }
          // A slower vehicle in the same lane forces the rival to brake.
          // Ignore other levels of a stacked interchange.
          for(const other of service.fleet||[]){
            if(other.fade<.65||other.hit||Math.abs(other.y-car.y)>1.5)continue;
            const dx=other.x-car.x,dz=other.z-car.z;
            const gap=dx*car.ux+dz*car.uz;
            if(gap<0||gap>35||Math.abs(dx*car.uz-dz*car.ux)>2)continue;
            if(other.ux*car.ux+other.uz*car.uz>.6)
              target=Math.min(target,Math.max(0,gap-(other.passenger?10:5))*1.6);
          }
          car.braking=clock<car.holdUntil||target<car.pace-.4;
          if(clock<car.holdUntil)car.pace=0;
          else car.pace+=Math.max(-12*dt,Math.min(car.power*dt,target-car.pace));
          car.rock=clock<car.holdUntil?.12*Math.sin((car.holdUntil-clock)*17):0;
          car.at=Math.min(length,car.at+dt*car.pace);
          pose(car,dt);
          if(car.at>=length){car.fade=0;car.mesh.visible=false}
        }
        race.rivals[index++]=Math.max(0,Math.min(1,car.at/length));
        if(car.at>progress||car.at===length)race.place++;
      }
      if(race.time>=0&&crosses(g,previous,here)){
        if(++race.next===count){
          const place=1+cars.filter(c=>c.at>=length).length;
          r.finish={place,time:race.time.toFixed(2),left:10};dispose();
        }
      }
      previous=here;
    };
    return race;
  }
  function update(p,x,y,z,dt,blocks,clock){
    const r=p.ride;
    if(!r?.car){clear();return}
    if(r.finish)r.finish.left-=dt;
    if(r.requestRace){
      r.requestRace=false;
      if(current){clear();return}
      if(r.pursuit||Math.hypot(p.vel.x,p.vel.z)>3||!p.grounded||!start(r,x,y,z,p.yaw,blocks))return 'unavailable';
    }
    current?.update(x,y,z,p.yaw,dt,clock);
  }
  return {update,clear};
}
