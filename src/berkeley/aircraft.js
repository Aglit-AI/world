import { choice } from '../net/choice.js';
import * as T from 'three';

// Two shared silhouettes. ADS-B weight classes only approximate type. Unit length, nose north (-Z).
function fleet(light){
  const positions=[],colors=[];
  function face(hex,...points){
    const color=new T.Color(hex);
    for(let i=2;i<points.length;i++){
      positions.push(...points[0],...points[i-1],...points[i]);
      for(let k=0;k<3;k++)colors.push(color.r,color.g,color.b);
    }
  }
  const nose=[0,0,-.5],tail=[0,.025,.5];
  const width=light ? .078 : .054,roof=light ? .105 : .056;
  const front=light?-.24:-.36,rear=light ? .06 : .29;
  const top=[0,roof,front],back=[0,roof,rear];
  const base=[0,-width,front],belly=[0,-width,rear];
  for(const side of [-1,1]){
    const x=side*width,a=[x,0,front],b=[x,0,rear];
    face(0x344d69,nose,top,a);
    face(0xf6f7fa,top,back,b,a);
    face(0xdbe4f1,back,tail,b);
    face(0x8494aa,nose,a,base);
    face(0x697b94,base,a,b,belly);
    face(0x52647d,belly,b,tail);
    if(light){
      // High straight wing, painted tips and a two-blade propeller.
      face(0xe4ebf1,[0,.084,-.19],[side*.55,.1,-.18],[side*.55,.1,-.04],[0,.084,.015]);
      face(0xd95833,[side*.55,.1,-.18],[side*.63,.1,-.17],[side*.63,.1,-.05],[side*.55,.1,-.04]);
      face(0x263953,nose,[side*.09,.056*side,-.5],[side*.076,.072*side,-.5]);
    }else{
      face(0xb9c8da,[0,-.016,-.16],[side*.48,.028,.115],[side*.48,.028,.17],[0,-.016,.08]);
      face(0x236392,[side*.48,.028,.115],[side*.5,.066,.15],[side*.5,.066,.18],[side*.48,.028,.17]);
      // Dark intakes and underslung nacelles.
      const u=side*.18,l=[u-.033,-.044,-.113],r=[u+.033,-.044,-.113];
      const low=[u,-.079,-.113],high=[u,-.009,-.113],end=[u,-.038,.055];
      face(0x203349,l,low,r,high);
      face(0x577796,l,low,end);
      face(0x577796,r,low,end);
      face(0x91abc4,l,high,end);
      face(0x91abc4,r,high,end);
    }
    face(0x416f97,[0,.02,.31],[side*.18,.03,.43],[side*.18,.03,.47],tail);
  }
  face(light?0xd95833:0x23557f,[0,.02,.26],[0,.175,.44],[0,.175,.49],tail);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const mesh=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({
    vertexColors:true,side:T.DoubleSide,fog:false
  }),96);
  mesh.frustumCulled=false;
  mesh.count=0;
  return mesh;
}

const rad=Math.PI/180;
const lengths=[0,10,18,36,48,66];
export function aircraft(root,frame,ground){
  const props=fleet(true),jets=fleet(false),pose=new T.Object3D(),eye=new T.Vector3();
  root.add(props,jets);
  let tracks=[],request,next=0,center,clockOffset=0;
  const api={follow,reset,source:'© adsb.lol contributors · ODbL 1.0',reports:[],status:'idle'};
  const aim=new T.Vector3(),ray=new T.Vector3(),tag={};
  function reset(){
    api.tag=null;
    request?.abort();request=null;
    tracks=[];props.count=jets.count=0;next=0;center=null;
    api.reports=[];api.status='idle';
  }
  function observe(p){
    const [x,z]=frame.position(p.lat,p.lon);
    const prior=tracks.find(t=>t.id===p.id);
    const dt=(p.at-prior?.at)/1000;
    if(prior&&dt<=0)return prior;
    const distance=prior?Math.hypot(x-prior.x,z-prior.z):Infinity;
    const prev=dt>0&&dt<=35&&distance<100+dt*(Math.max(prior.speed,p.speed)+18)?prior:null;
    const floor=ground(x,z),surface=p.height===null;
    const y=surface?floor:Math.max(floor+1,p.height-root.position.y);
    const descending=prev&&prev.height!==null&&prev.climb< -1&&prev.speed>22;
    const approach=!surface&&descending&&p.climb< -1&&p.height<prev.height-5&&
      y-floor<650&&p.speed<115;
    // A surface flag confirms ground status only. No inferred touchdown
    // from a vanished track, a parked aircraft or a descent alone.
    const landed=surface&&prev?.phase==='Approach inferred'&&descending&&prev.y-floor<200&&prev.y>floor&&distance>60&&
      p.speed<=prev.speed+5&&Math.abs(prev.y-floor+prev.climb*dt)<100;
    const phase=landed?'Landing inferred':surface?'On ground reported':
      approach?'Approach inferred':p.climb< -1?'Descending':'Airborne';
    return {...p,x,y,z,phase,from:prev?{x:prev.x,y:prev.y,z:prev.z,at:prev.at,course:prev.course,phase:prev.phase,surface:prev.height===null}:null};
  }
  async function refresh(lat,lon){
    const controller=request=new AbortController();
    const timer=setTimeout(()=>controller.abort(),8500);
    try{
      const response=await fetch('/aircraft?lat='+lat.toFixed(1)+'&lon='+lon.toFixed(1),
        {credentials:'omit',signal:controller.signal});
      const data=await response.json();
      if(request!==controller)return;
      if(!response.ok){
        next=performance.now()+1000*Math.max(30,data.retry||90);
        api.status='unavailable';return;
      }
      const now=performance.now();
      const age=Number(response.headers.get('Age'))||0;
      const serverTime=Date.parse(response.headers.get('Date'))||Date.now();
      clockOffset=serverTime+age*1000-now;
      if(Math.abs(now+clockOffset-data.at)>30000)throw Error('Expired');
      tracks=data.planes.map(observe);
      api.reports=tracks.map(({id,phase,at})=>({id,phase,at}));
      api.status=tracks.length?'recent':'no reports';
      next=now+1000*Math.max(3,data.ttl-age+1);
    }catch{
      if(request===controller){api.status='unavailable';next=performance.now()+90000}
    }finally{
      clearTimeout(timer);
      if(request===controller)request=null;
    }
  }
  function follow(x,z,camera){
    api.tag=null;
    if(choice()==='alone'||document.hidden){props.count=jets.count=0;return}
    const now=performance.now();
    if(center&&Math.hypot(x-center.x,z-center.z)>5000)reset();
    if(!request&&now>=next){
      center??={x,z};
      refresh(...frame.coords(center.x,center.z));
    }
    props.count=jets.count=0;
    if(!tracks.length)return;
    eye.copy(camera.position).sub(root.position);
    camera.getWorldDirection(aim);
    // Circumscribe the perspective view, including the corners on wide screens.
    const projection=camera.projectionMatrix.elements;
    const cone=1/Math.hypot(1,1/projection[0],1/projection[5]);
    let best=.996; // One label in a five-degree cone around the view.

    // Delay by one sample. Bridge a short network gap only in flight.
    const time=now+clockOffset-23000;
    for(const p of tracks){
      const seconds=(time-p.at)/1000;
      if(seconds>7)continue;
      const a=p.from;
      const t=a?T.MathUtils.clamp((time-a.at)/(p.at-a.at),0,1):1;
      pose.position.set(p.x,p.y,p.z);
      let course=p.course*rad;
      if(a&&t<1){
        pose.position.lerp(a,1-t);
        const delta=(a.course-p.course)*rad;
        course+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-t);
      }else if(p.height!==null&&(seconds>0||!a)){
        // Before the second point, reconstruct only the short inbound
        // segment using measured velocity. Never back-project a climb
        // below the surface or assume a ground report was a landing.
        if(seconds<0&&p.climb>0&&p.y+p.climb*seconds<=ground(p.x,p.z))continue;
        pose.position.x+=Math.sin(course)*p.speed*seconds;
        pose.position.z-=Math.cos(course)*p.speed*seconds;
        pose.position.y+=p.climb*seconds;
      }
      const d=pose.position.distanceTo(eye);
      if(d>14000||!Number.isFinite(d))continue;
      const surface=p.height===null&&(!a||a.surface||t===1);
      if(surface&&d>1300)continue;
      const length=lengths[p.size],light=p.size===1,regional=p.size===2;
      const mesh=light?props:jets;
      if(d<1500){
        const floor=ground(pose.position.x,pose.position.z);
        pose.position.y=surface?floor:Math.max(floor,pose.position.y);
      }
      pose.position.y+=length*(light ? .11 : regional ? .10 : .08);
      // Leave a full body length of margin for wings and pitch.
      const forward=ray.copy(pose.position).sub(eye).dot(aim);
      if(forward < cone*d-length)continue;
      // Fit distant air traffic inside the scene clip plane, preserving
      // its angular size and bearing. Keep ground traffic at true depth.
      const scale=surface?1:Math.min(1,1300/d);
      pose.position.lerp(eye,1-scale);
      const score=forward/ray.length();
      if(score>best&&d<6500){
        best=score;
        tag.x=pose.position.x+root.position.x;
        tag.y=pose.position.y+root.position.y+scale*length*.18;
        tag.z=pose.position.z+root.position.z;
        const phase=a&&t<1&&p.height===null&&!a.surface?a.phase:p.phase;
        tag.name='Aircraft · '+phase+' · adsb.lol (ODbL)';
        api.tag=tag;
      }
      const size=length*scale;
      pose.scale.set(regional?size*1.19:size,regional?size*1.24:size,size);
      const pitch=surface||p.speed<10?0:T.MathUtils.clamp(Math.atan2(p.climb,p.speed),-.18,.22);
      pose.rotation.set(pitch,-course,0,'YXZ');
      pose.updateMatrix();
      mesh.setMatrixAt(mesh.count++,pose.matrix);
    }
    if(props.count)props.instanceMatrix.needsUpdate=true;
    if(jets.count)jets.instanceMatrix.needsUpdate=true;
    if(!props.count&&!jets.count&&tracks.every(p=>time-p.at>7000)){
      tracks=[];api.reports=[];
      if(api.status==='recent')api.status='expired';
    }
  }
  return api;
}
