import * as T from 'three';
import {trafficFlow,trafficPeriod} from './trafficCounts.js';
import {vehicles,drawVehicle,narrow} from './roadVehicles.js';
import {vehicleType,permitted} from './trafficRegions.js';
import {signals} from './signals.js';
import {busyFrames,compactGraphics} from '../quality/index.js';

// Local +Z is the nose. The models share one toon shader and carry a paint
// mask so glass, rubber and chrome keep their own colours in every livery.
const styles=[
  // half-length, half-width, waist, roof, rear and front of glass, rake
  [1.77,.83,.89,1.51,-1.59,1.10,.45], // two-tone hatch
  [2.29,.91,.92,1.47,-1.55,1.14,.54], // saloon
  [2.21,.89,.91,1.54,-1.59,1.16,.49], // cab
  [2.30,.94,1.04,1.86,-2.08,1.22,.41], // trail wagon
  [2.24,.92,.98,2.03,-2.10,1.84,.33], // camper
  [2.31,.96,1.02,1.66,-1.94,1.24,.56], // sensor-equipped Waymo
  [2.375,.96,.99,1.625,-2.10,1.52,.87], // Model Y
  [2.91,1.01,1.20,1.94,-.91,1.49,.48], // F-Series crew cab
  [1.695,.735,.96,1.79,-1.62,1.31,.21], // N-Box
];
Object.assign(styles,vehicles);
const paint=['#ed6957','#67cbb3','#f7ece0','#6199e2','#276e80','#dab3ea','#43516f','#eeac6c','#cfd8e2'].map(v=>new T.Color(v));
const finishes=['#f4f4ef','#d2d6db','#303640','#68727b','#192f50','#a43036'].map(v=>new T.Color(v));
const limit=compactGraphics?7:14,radius=compactGraphics?108:148,retention=radius+(compactGraphics?42:68);

function model(type){
  const [l,w,h,roof,rear,front,rake]=styles[type];
  const ink='#242938',chrome='#bfd1da',milk='#fff4dc',glass='#81b7ce',shade='#314863';
  // Resolve a paint once per mesh rather than parsing CSS for every
  // duplicate vertex in a wheel rim or body panel.
  const positions=[],colors=[],coat=[],palette=new Map();
  function vertex(v,tint){
    let color=palette.get(tint);
    if(!color)palette.set(tint,color=new T.Color(tint||'#ffffff'));
    positions.push(v[0],v[1],v[2]);colors.push(color.r,color.g,color.b);
    coat.push(tint?0:1);
  }
  function face(a,b,c,d,top,bottom=top){
    vertex(a,top);vertex(b,top);vertex(c,bottom);
    vertex(a,top);vertex(c,bottom);vertex(d,bottom);
  }
  // Four quarter ellipses keep the rocker panel, windscreen and roof
  // aligned while rounding the rear shoulders and the nose.
  function ring(y,x,a,b,c=.195){
    const rim=[];
    for(let corner=0;corner<4;corner++){
      const cx=(corner===0||corner===3?1:-1)*(x-c),cz=corner===0||corner===1?b-c:a+c;
      for(let j=0;j<=4;j++){
        const angle=(corner+j/4)*Math.PI*.5;
        rim.push([cx+c*Math.cos(angle),y,cz+c*Math.sin(angle)]);
      }
    }
    return rim;
  }
  function shell(lo,hi,tint,bottom=tint){
    for(let i=0;i<lo.length;i++){
      const j=(i+1)%lo.length;
      face(hi[j],hi[i],lo[i],lo[j],tint,bottom);
    }
  }
  function lid(r,tint){
    const p=[0,r[0][1],(r[4][2]+r[14][2])*.5];
    for(let i=0;i<r.length;i+=2)face(p,r[(i+2)%r.length],r[i+1],r[i],tint);
  }
  function box(x,y,z,w,h,d,tint){
    const a=x-w/2,b=x+w/2,c=y+h/2,e=y-h/2,f=z-d/2,g=z+d/2;
    for(const k of [f,g])face([a,c,k],[b,c,k],[b,e,k],[a,e,k],tint);
    for(const k of [a,b])face([k,c,f],[k,c,g],[k,e,g],[k,e,f],tint);
    face([a,c,f],[b,c,f],[b,c,g],[a,c,g],tint);
    if(vehicles[type])face([a,e,g],[b,e,g],[b,e,f],[a,e,f],tint);
  }
  if(vehicles[type])drawVehicle(type,box,face);
  else passenger();
  function passenger(){
    const base=ring(.22,w-.09,-l+.11,l-.11),bumper=ring(.38,w,-l,l);
    const belt=ring(h-.13,w,-l,l),bonnet=ring(h,w-.06,-l+.09,l-.11);
    lid(base,ink);shell(base,bumper,ink);shell(bumper,belt,null);shell(belt,bonnet,null);lid(bonnet,null);
    const top=ring(roof-.10,w-.20,rear+(type===6?.93:type===1||type===2?.39:.12),front-rake);
    const cap=ring(roof,w-.26,top[14][2]+.06,front-rake-.06);
    shell(ring(h,w-.07,rear,front),top,glass,shade);
    const roofTint=type===6?ink:type===0||type===4||type===8?milk:null;
    const shoulder=ring(roof-.033,w-.218,top[14][2]+.019,front-rake-.024);
    shell(top,shoulder,roofTint);shell(shoulder,cap,roofTint);lid(cap,roofTint);
    for(const side of [-1,1]){
      const p=(x,y,z)=>[x*side,y,z];
      const a=w-.185,b=w-.055;
      // Narrow pillar and a diagonal sky reflection in the side glazing.
      const pillar=type===7?.15:type===4?.34:-.27;
      face(p(a,roof-.10,pillar),p(a,roof-.10,pillar+.09),p(b,h,pillar+.09),p(b,h,pillar),ink);
      face(p(a,roof-.10,pillar-.61),p(a,roof-.10,pillar-.39),p(b,h,pillar-.13),p(b,h,pillar-.35),'#b8dce2','#597394');
      box((w+.022)*side,h+.05,front-.23,.19,.13,.17,ink);
      box((w+.005)*side,h-.16,pillar+.23,.027,.043,.20,chrome);
      // Recessed lamps with a continuous running light and amber corner.
      box(.52*side,h-.315,l,.396,.168,.05,ink);
      box(.51*side,h-.302,l+.028,.343,.069,.021,'#fff7d8');
      box(.685*side,h-.333,l+.03,.04,.094,.023,'#ffb250');
      box((w+.007)*side,.415,0,.026,.062,2*l-2.08,shade);
      box((w+.022)*side,h+.073,front-.239,.192,.054,.182,chrome);
      box(.54*side,h-.31,-l,.31,.18,.05,'#ed4555');
      if(type===4)box(w*side,h-.19,0,.025,.08,2*l-.34,milk);
      if(type===3)box(.55*side,roof+.033,-.46,.075,.085,2.18,ink);
      const inset=type===7?.82:type===8?.41:.59;
      for(const z of [l-inset,inset-l]){
        const wheel=(i,r,x)=>p(w+x,.32+Math.cos(i*Math.PI/12)*r,z+Math.sin(i*Math.PI/12)*r);
        for(let i=0;i<24;i++){
          face(wheel(i,.32,.04),wheel(i+1,.32,.04),wheel(i+1,.32,-.17),wheel(i,.32,-.17),ink);
          face(wheel(i,.32,.04),wheel(i+1,.32,.04),wheel(i+1,.18,.05),wheel(i,.18,.05),ink);
          face(wheel(i,.18,.05),wheel(i+1,.18,.05),wheel(i+1,.15,.055),wheel(i,.15,.055),chrome);
          face(wheel(i,.15,.055),wheel(i+1,.15,.055),wheel(i+1,.05,.061),wheel(i,.05,.061),i%4<2?shade:chrome);
          if(!(i%2))face(wheel(i,.05,.061),wheel(i+1,.05,.061),wheel(i+2,.05,.061),wheel(i,0,.064),chrome);
        }
      }
    }
    box(0,.5,l,.92,.127,.046,ink);
    box(0,.501,l+.024,.355,.089,.013,milk);
    box(0,h-.295,-l,.85,.029,.037,'#be4052');box(0,.55,-l,.41,.12,.035,milk);
    if(type===2){box(0,roof+.03,0,.63,.08,.32,ink);box(0,roof+.14,0,.5,.16,.25,milk)}
    if(type===4)box(0,roof+.045,-.58,1.08,.09,1.24,chrome);
    if(type===5){
      // Roof lidar and separate pods on each front fender.
      const disc=(x,y,z,r,h,tint)=>{
        const at=(i,a,b)=>[x+a*Math.cos(i*Math.PI/10),y+b,z+a*Math.sin(i*Math.PI/10)];
        for(let i=0;i<20;i++){
          face(at(i,r,h),at(i+1,r,h),at(i+1,r,0),at(i,r,0),tint);
          face(at(i,r,h),at(i+1,r,h),at(i+1,0,h),at(i,0,h),tint);
        }
      };
      disc(0,roof,-.32,.305,.08,chrome);disc(0,roof+.08,-.32,.233,.157,ink);disc(0,roof+.237,-.32,.232,.042,milk);
      for(const k of [-1,1]){
        disc(.87*k,h-.04,1.54,.111,.12,ink);
        box(w*k,h-.29,-.34,.021,.18,.72,'#4ab2bc');
        box(w*k,h-.29,.22,.021,.18,.35,'#3372b3');
      }
    }
    if(type===6){
      // Panoramic roof, slim lamps and a black rear spoiler.
      box(0,h-.18,l,1.46,.044,.035,'#edfaff');
      box(0,h-.16,-l,1.43,.048,.04,'#ec513d');
      box(0,h+.023,-2.11,1.61,.053,.17,ink);
    }
    if(type===7){
      // Recessed liner surrounded by body-colour rails and a tall tailgate.
      box(0,h+.012,-1.87,1.74,.024,1.70,ink);
      for(const side of [-1,1]){
        box(side*.93,h+.066,-1.86,.13,.19,1.79,null);
        box(side*.93,h+.167,-1.86,.14,.021,1.8,ink);
        box(side*.81,h-.31,-l,.145,.43,.054,'#bd2931');
        box(side*.73,h-.35,l+.036,.12,.39,.04,milk);
      }
      box(0,h+.065,-l+.14,1.76,.19,.13,null);
      box(0,h-.31,l+.04,1.29,.48,.06,ink);
      for(const dh of [-.45,-.32,-.19])box(0,h+dh,l+.08,1.24,.039,.025,chrome);
      box(0,h-.32,l+.103,.27,.11,.03,'#234678');
    }
    if(type===8){
      for(const side of [-1,1]){
        box(side*.63,1.24,-l+.067,.088,.61,.084,'#ce303e');
        box(side*w,h-.095,-.77,.024,.042,1.25,chrome);
      }
      box(0,h-.23,l+.046,.78,.15,.032,chrome);
      for(const side of [-1,1])box(0,.51,side*(l+.05),.34,.16,.021,'#ffd452');
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setAttribute('coat',new T.Uint8BufferAttribute(coat,1));
  geo.setAttribute('livery',new T.InstancedBufferAttribute(new Float32Array(limit*4),4).setUsage(T.DynamicDrawUsage));
  geo.computeVertexNormals();
  return geo;
}

function finish(shader){
  shader.vertexShader='attribute float coat; attribute vec4 livery; varying float presence;\n'+
    shader.vertexShader.replace('#include <color_vertex>',`
      #include <color_vertex>
      vColor.rgb *= mix(vec3(1.),livery.rgb,coat);
      presence=livery.a;
    `);
  // Opaque except for a short screen-door fade at broken roads and the horizon.
  shader.fragmentShader='varying float presence;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
    #include <clipping_planes_fragment>
    if(presence<1. && presence<fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))) discard;
  `);
}

// Only index the clipped three-metre pieces that actually got pavement.
// A tile edge, deck approach or change in road class is not an exit.
const key=(x,z)=>Math.round(x*16)*1048576+Math.round(z*16);
function lanes(blocks,x,z,quiet){
  const starts=new Map(),entries=[];
  const flow=trafficFlow();
  let length=0,load=0,weight=0;
  function add(seg,sign,len){
    const dx=sign*seg[2],dz=sign*seg[3];
    const at=key(seg[0]-dx*.5,seg[1]-dz*.5),to=key(seg[0]+dx*.5,seg[1]+dz*.5);
    if(at===to)return;
    const link={seg,sign,to,ux:dx/len,uz:dz/len};
    let group=starts.get(at);
    if(!group)starts.set(at,group=[]);
    group.push(link);
    // Keep the outer ring for continuity only. Never spend a spawn
    // attempt or vehicle budget on distant, unseen roads.
    const dx0=x-seg[0],dz0=z-seg[1],dist=dx0*dx0+dz0*dz0;
    if(dist>(radius+28)**2)return;
    const profile=flow(seg.road,seg[4],link.ux,link.uz);
    const occupancy=len*profile.count/(3600*(seg.road.cruise||8));
    load+=occupancy;length+=len;
    if(dist>(radius+22)**2||dist<28**2||dx0*link.ux+dz0*link.uz< -15)return;
    link.slot=profile.slot;
    weight+=quiet?len:occupancy;
    link.cumulative=weight;
    entries.push(link);
  }
  for(const block of blocks.values())for(const part of block.parts)for(const s of part.roads){
    if(!s.road?.drivable||(s[4]<7&&!(s.road.ramp&&s[4]>=5.5))||
       (s[0]-x)**2+(s[1]-z)**2>(retention+68)**2)continue;
    const len=Math.hypot(s[2],s[3]);
    if(!s.road.reverse)add(s,1,len);
    if(!s.road.oneway||s.road.reverse)add(s,-1,len);
  }
  function next({to,seg,sign,ux,uz},type,lane){
    let best,score=-Infinity;
    const end=sign>0?'end':'start';
    for(const n of starts.get(to)||[]){
      if(n.seg===seg)continue;
      const dot=n.ux*ux+n.uz*uz;
      if(dot<-.06||styles[type][0]>4&&dot<.68)continue;
      const road=seg.road,other=n.seg.road;
      // Stay on the through lanes instead of cutting across traffic to exit.
      if(road.freeway&&lane>0&&other.ramp)continue;
      if((road.freeway&&!other.fast||other.freeway&&!road.fast)||
        (road.freeway||other.freeway)&&dot<.55)continue;
      if(vehicles[type]&&!permitted(type,n.seg.road,n.seg[4]))continue;
      const begin=n.sign>0?'start':'end';
      const a=seg.deck?.[end],b=n.seg.deck?.[begin];
      if(a&&b?Math.abs(a[0]-b[0])>.25:a&&a[3]<.95||b&&b[3]<.95)continue;
      const same=seg.road===n.seg.road;
      const priority=dot*(road.fast?1.6:.48)+(same?.12:0)-.025*Math.abs(seg[4]-n.seg[4])+Math.random();
      if(priority>score){score=priority;best=n}
    }
    return best;
  }
  const stops=[];
  for(const block of blocks.values())for(const p of block.sites){
    if(p.type==='stop'&&p.line&&(p.x-x)**2+(p.z-z)**2<(retention+60)**2)stops.push(p.line);
  }
  function pick(){
    const sample=Math.random()*weight;
    let lo=0,hi=entries.length-1;
    while(lo<hi){
      const mid=(lo+hi)>>1;
      if(entries[mid].cumulative<=sample)lo=mid+1;
      else hi=mid;
    }
    return entries[lo];
  }
  const target=!weight?0:quiet?Math.min(2,Math.ceil(length/580)):
    Math.ceil(limit*load/(limit+load));
  return {pick,next,stops,quiet,id:Symbol(),target,period:trafficPeriod()};
}

// Sample off the centreline. On a viaduct use the fitted deck elevation
// and blend back onto the terrain at the same rate as renderDeck().
function station(link,ground,type,lane){
  const {seg:s,ux,uz}=link,{lanes,oneway,ramp,left}=s.road,w=s[4];
  // Match the painted outer lane center. Odd two-way totals do not
  // identify which direction has the extra lane.
  const count=Math.min(Math.floor(w/2.65),lanes||(oneway?Math.round(w/3.6):2));
  const n=oneway?Math.max(1,count):count>=4&&!(count%2)&&!(lanes%2)?count:2;
  const inward=oneway&&!ramp&&s.road.fast?Math.min(n-1,lane):0;
  const offset=type==='bicycle'?w*.5-.85:w*(.5-(.5+inward)/n);
  const d=(left?-1:1)*offset;
  const x=s[0]-d*uz,z=s[1]+d*ux;
  let y=ground(x,z);
  if(s.deck){
    const {start:a,end:b}=s.deck;
    const bank=(a[3]+b[3])*.5;
    y=(a[0]+b[0])*.5+(bank?bank*(y-ground(s[0],s[1])):0);
  }
  return {link,x,z,y:y+.085,at:0};
}
function extend(car,network,ground){
  const path=car.path;
  let end=path.at(-1);
  const horizon=end.link.seg.road.fast?Math.max(45,car.pace*car.pace/10+12):24;
  if(end.at-car.at>horizon-7||car.stop===network.id)return;
  while(end.at-car.at<horizon&&path.length<64){
    const link=network.next(end.link,car.type,car.lane);
    if(!link){car.stop=network.id;break}
    const p=station(link,ground,car.type,car.lane);
    p.at=end.at+Math.hypot(p.x-end.x,p.z-end.z);
    path.push(p);end=p;
  }
}
function sample(path,d,out){
  let i=1;
  while(i<path.length-1&&path[i].at<d)i++;
  const a=path[i-1],b=path[i],u=Math.max(0,Math.min(1,(d-a.at)/(b.at-a.at||1)));
  out.set(a.x+u*(b.x-a.x),a.y+u*(b.y-a.y),a.z+u*(b.z-a.z));
}

// Bake a single paint colour for the player's hatchback. No traffic simulation.
export function playerCar(){
  const geo=model(0),{coat,color}=geo.attributes,tint=paint[0];
  for(let i=0;i<coat.count;i++)if(coat.getX(i))
    color.setXYZ(i,color.getX(i)*tint.r,color.getY(i)*tint.g,color.getZ(i)*tint.b);
  geo.deleteAttribute('coat');
  geo.deleteAttribute('livery');
  return new T.Mesh(geo,new T.MeshToonMaterial({vertexColors:true,side:T.DoubleSide}));
}

// Use the rendered approach line, including its crosswalk setback. Retain
// a passed line by position across block rebuilds until the car clears it.
function stopRoom(car,stops,dt,bumper){
  const passed=car.passed;
  if(passed&&(passed.x-car.x)**2+(passed.z-car.z)**2>16**2)car.passed=null;
  let nearest,room=Infinity;
  for(const stop of stops){
    if(car.ux*stop.ux+car.uz*stop.uz<.91)continue;
    const dx=stop.x-car.x,dz=stop.z-car.z;
    const ahead=dx*stop.ux+dz*stop.uz;
    if(ahead<0||ahead>34||Math.abs(dx*stop.uz-dz*stop.ux)>stop.width/2+.3)continue;
    if(car.passed&&(passed.x-stop.x)**2+(passed.z-stop.z)**2<25)continue;
    if(ahead-bumper<room){room=Math.max(0,ahead-bumper);nearest=stop}
  }
  if(room>.12||car.pace>.12)car.dwell=0;
  else if((car.dwell=(car.dwell||0)+dt)>=1.1){
    car.passed=nearest;car.dwell=0;return Infinity;
  }
  return room;
}

export function cars(scene,ground){
  const lights=signals(scene,ground);
  const batches=new Map(),moving=[],pose=new T.Object3D(),a=new T.Vector3(),b=new T.Vector3();
  let network,version=-1,cx=0,cz=0,last=0,clock=0,check=0,spawn=0,material;
  function batch(type){
    if(batches.has(type))return batches.get(type);
    if(!material){
      material=new T.MeshToonMaterial({vertexColors:true,side:T.DoubleSide});
      material.onBeforeCompile=finish;
    }
    const m=new T.InstancedMesh(model(type),material,limit);
    m.name=vehicles[type]?type:['Hatchbacks','Saloons','Taxis','Trail wagons','Campers','Waymo I-PACE','Tesla Model Y','Ford F-Series','Honda N-Box'][type];
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    m.frustumCulled=false;m.count=0;
    batches.set(type,m);scene.add(m);
    return m;
  }
  function enter(x,z){
    for(let i=0;i<12;i++){
      const link=network.pick();
      const [u,v,,,w]=link.seg,dx=x-u,dz=z-v,d2=dx*dx+dz*dz;
      if(d2>(radius-5)**2||d2<44**2||dx*link.ux+dz*link.uz<12)continue;
      if(moving.some(other=>(other.x-u)**2+(other.z-v)**2<19**2))continue;
      const road=link.seg.road,type=vehicleType(road,w,link.slot);
      const laneCount=Math.min(Math.floor(w/2.65),road.lanes||Math.round(w/3.6));
      const lane=road.fast&&road.oneway&&!road.ramp&&styles[type][0]<4?
        Math.floor(Math.random()*laneCount):0;
      const factor=(.86+Math.random()*.14)*(styles[type][0]>4?.85:1);
      const speedCap=type==='bicycle'?3.6+Math.random()*2.2:Infinity;
      const speed=Math.min(speedCap,network.quiet?4:road.cruise*factor);
      const car={type,lane,factor,speedCap,speed,pace:speed*.8,at:2,x:u,z:v,
        path:[station(link,ground,type,lane)],age:0};
      extend(car,network,ground);
      if(car.path.at(-1).at<21)continue;
      const region=link.seg.road.region;
      const palette=Math.random()<.8?finishes:paint;
      car.paint=car.type===5?finishes[0]:car.type===2&&region?.code==='JP'?finishes[2]:
        palette[Math.floor(Math.random()*palette.length)];
      car.phase=Math.random()*6.28;
      car.ux=link.ux;car.uz=link.uz;car.y=car.path[0].y;
      moving.push(car);
      return;
    }
  }
  function update(x,z,blocks,generation,paused,quiet){
    const now=performance.now()*.001,dt=last?Math.min(.12,now-last):0;
    last=now;
    if(paused)return;
    clock+=dt;
    if(clock>=check&&(generation!==version||network?.period!==trafficPeriod()||network?.quiet!==quiet||(cx-x)**2+(cz-z)**2>26**2)){
      network=lanes(blocks,x,z,quiet);
      lights.rebuild(blocks,x,z,retention+60);
      check=clock+.62;version=generation;cx=x;cz=z;
    }
    if(!network)return;
    lights.update();
    if(clock>=spawn){
      const busy=busyFrames();
      spawn=clock+(network.quiet?1.8:busy?.68:.24)+Math.random()**2*(network.quiet?7:.86);
      if(moving.length<Math.min(network.target,busy?Math.ceil(limit*.6):limit))enter(x,z);
    }
    for(const m of batches.values())m.count=0;
    for(let i=moving.length-1;i>=0;i--){
      const car=moving[i],{path}=car;
      // Headway only concerns other cars on this level. Keep the player,
      // pets and NPCs entirely out of the traffic simulation.
      const road=path[1].link.seg;
      car.speed=Math.min(car.speedCap,network.quiet?4:road.road.cruise*car.factor);
      let pace=car.speed*(.97+.03*Math.sin(car.phase+car.age*.64));
      // Begin braking ahead of a slower ramp or surface street.
      if(road.road.fast)for(let j=2;j<path.length;j++){
        const next=path[j].link.seg.road.cruise*car.factor;
        if(next<pace)pace=Math.min(pace,Math.sqrt(next*next+8*(path[j].at-car.at)));
      }
      const bumper=styles[car.type][0]+.75;
      let room=road.deck||road[7]||road.road.ramp||road.road.freeway?Infinity:
        Math.min(lights.clearance(car,bumper),stopRoom(car,network.stops,dt,bumper));
      for(const other of moving){
        if(car===other||Math.abs(car.y-other.y)>2.5)continue;
        const u=other.x-car.x,v=other.z-car.z,ahead=u*car.ux+v*car.uz;
        const clearance=styles[car.type][1]+styles[other.type][1]+.16;
        if(ahead<=0||ahead>(road.road.fast?85:32)||Math.abs(u*car.uz-v*car.ux)>clearance)continue;
        if(car.ux*other.ux+car.uz*other.uz>.7){
          const gap=Math.max(0,ahead-styles[car.type][0]-styles[other.type][0]-.75);
          room=Math.min(room,gap);pace=Math.min(pace,gap*1.35);
        }
      }
      // Brake at 4 m/s², reserving a frame of travel on slow devices.
      // Clamp late stops when a newly streamed light appears in front.
      if(room<Infinity)pace=Math.min(pace,Math.max(0,Math.sqrt(8*room+16*dt*dt)-4*dt));
      car.pace+=Math.max(-7*dt,Math.min(2.4*dt,pace-car.pace));
      if(dt*car.pace>room)car.pace=room/dt;
      // A streamed road can end while its next section is loading. Brake
      // and wait at the endpoint instead of deleting traffic beside a player.
      const end=path.at(-1).at-car.at;
      if(car.stop===network.id){
        car.pace=Math.min(car.pace,Math.sqrt(8*Math.max(0,end-1.5)));
      }
      car.age+=dt;car.at+=Math.min(dt*car.pace,Math.max(0,end-1.5));
      while(path.length>2&&path[1].at<car.at-2)path.shift();
      extend(car,network,ground);
      const left=path.at(-1).at-car.at;
      const axle=Math.min(car.at,Math.max(.5,left),styles[car.type][0]*.59);
      sample(path,car.at-axle,a);sample(path,car.at+axle,b);
      pose.position.lerpVectors(a,b,.5);
      car.prevX=car.x;car.prevZ=car.z;
      car.x=pose.position.x;car.y=pose.position.y;car.z=pose.position.z;
      const d=Math.hypot(car.x-x,car.z-z);
      car.wait=left<1.6?(car.wait||0)+dt:0;
      const retire=car.rider||d<38?1:Math.max(0,(12-car.wait)/2);
      car.fade=Math.min(1,car.age/1.3,(retention-d)/27,retire);
      if(!car.rider&&(retire<=0||d>=retention)){car.gone=true;moving.splice(i,1);continue}
      const dx=b.x-a.x,dz=b.z-a.z,wheelbase=Math.hypot(dx,dz)||1;
      car.ux=dx/wheelbase;car.uz=dz/wheelbase;
      pose.rotation.set(-Math.atan2(b.y-a.y,wheelbase),Math.atan2(dx,dz),0,'YXZ');
      // Keep the route moving under the stunt. Roll around the cabin centre
      // and ease back to the current road heading, even through a turn.
      if(car.hit){
        const {start,x:kx,z:kz,side}=car.hit,t=(clock-start)/1.1;
        if(t>=1)car.hit=null;
        else {
          const kick=6.75*t*(1-t)**2,arc=4*t*(1-t);
          const pivot=styles[car.type][3]*.5;
          pose.position.x+=kx*kick;
          pose.position.z+=kz*kick;
          pose.position.y+=3*arc;
          pose.translateY(pivot);
          pose.rotation.z=-side*2*Math.PI*t*t*(3-2*t);
          pose.translateY(-pivot);
        }
      }
      pose.updateMatrix();
      const mesh=batch(car.type),paint=car.paint;
      const fade=car.rider?1:car.fade;
      mesh.geometry.attributes.livery.setXYZW(mesh.count,paint.r,paint.g,paint.b,fade);
      mesh.setMatrixAt(mesh.count++,pose.matrix);
    }
    for(const m of batches.values()){
      m.visible=!!m.count;
      if(!m.visible)continue;
      m.instanceMatrix.needsUpdate=true;m.geometry.attributes.livery.needsUpdate=true;
    }
  }
  function reset(){
    lights.reset();
    for(const m of batches.values()){m.removeFromParent();m.dispose();m.geometry.dispose()}
    material?.dispose();material=network=null;batches.clear();moving.length=0;
    version=-1;last=clock=check=spawn=0;
  }
  // Catch a downward crossing, including one which spans the whole roof
  // in a single frame. A normal jump reaches the running board of taller vans.
  function roof(x,z,from,to){
    if(to>=from)return;
    for(const car of moving){
      if(car.hit||car.fade<.58||car.rider||narrow(car.type))continue;
      const [l,w,,h]=styles[car.type];
      const dx=x-car.x,dz=z-car.z,y=car.y+h;
      if(from<y-.46||to>y||Math.abs(dx*car.uz-dz*car.ux)>w+.12||Math.abs(dx*car.ux+dz*car.uz)>l-.1)continue;
      car.rider=true;
      return car;
    }
  }
  function height(car){return car.y+styles[car.type][3]+(car.type===2?.22:car.type===5?.28:0)}
  // Only the moving nose can bump someone. Sweep the distance it travelled
  // so a faster car cannot pass through the player on a slow frame.
  function bumper(x,y,z){
    for(const car of moving){
      if(narrow(car.type)||car.hit||car.rider||car.fade<.65||car.pace<1.4||Math.abs(y-car.y)>.58)continue;
      const dx=x-car.x,dz=z-car.z;
      const [l,w]=styles[car.type],along=dx*car.ux+dz*car.uz;
      const advance=(car.x-car.prevX)*car.ux+(car.z-car.prevZ)*car.uz;
      if(advance<=0||along>l+.26||along<l-.18-advance)continue;
      if(Math.abs(dx*car.uz-dz*car.ux)<=w+.16)return car;
    }
  }
  // Mounts can also run into the flank or rear of a stopped vehicle.
  function smack(x,y,z){
    for(const car of moving){
      if(narrow(car.type)||car.hit||car.rider||car.fade<.65||Math.abs(y-car.y)>.85)continue;
      const dx=x-car.x,dz=z-car.z,[l,w]=styles[car.type];
      const across=dx*car.uz-dz*car.ux,along=dx*car.ux+dz*car.uz;
      if(Math.abs(across)>w+.62||Math.abs(along)>l+.62){
        car.struck=false;
        continue;
      }
      if(car.struck)continue;
      car.struck=true;
      const side=across>0?-1:1,back=-2*along/(l+.62);
      car.hit={start:clock,side,x:side*3.6*car.uz+back*car.ux,z:-side*3.6*car.ux+back*car.uz};
    }
  }
  return {update,reset,roof,height,bumper,smack};
}
