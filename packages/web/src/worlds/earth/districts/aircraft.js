import {cityHeaders} from '../../../session.js';
import { choice } from '../../../net/choice.js';
import * as T from 'three';
import {t as tr,number,locale} from '../../../i18n.js';
import {aircraftLights} from './aircraftLights.js';
const kilometers=new Intl.NumberFormat(locale,{maximumFractionDigits:1});

// Two shared silhouettes. ADS-B weight classes only approximate type. Unit length, nose north (-Z).
function fleet(light,trim=false){
  const positions=[],colors=[];
  function face(hex,...points){
    // A single extra batch for all distant fin and wingtip colours.
    if(trim!==(hex===null))return;
    const color=new T.Color(trim?0xffffff:hex);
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
      face(null,[side*.48,.028,.115],[side*.5,.066,.15],[side*.5,.066,.18],[side*.48,.028,.17]);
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
  face(light?0xd95833:null,[0,.02,.26],[0,.175,.44],[0,.175,.49],tail);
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
  const fins=fleet(false,true),tint=new T.Color();
  fins.instanceMatrix=jets.instanceMatrix;
  root.add(props,jets,fins);
  function addJet(p,matrix){
    const i=jets.count++;
    jets.setMatrixAt(i,matrix);
    fins.setColorAt(i,tint.set(models?.finColor?.(p)??0x778490));
  }
  let tracks=[],request,next=0,center,clockOffset=0;
  const lights=aircraftLights(root);
  const api={follow,reset,source:'© adsb.lol contributors · ODbL 1.0',reports:[],status:'idle'};
  const aim=new T.Vector3(),ray=new T.Vector3(),tag={};
  // Lock only after a sustained deliberate input. The companion position
  // trails the aircraft, with lateral clearance and a little extra height.
  let candidate,held=0,locked,lastFrame=-Infinity,toggled=false;
  const nearest={id:null,target:new T.Vector3(),velocity:new T.Vector3()};
  const sight=new T.Vector3();
  const steer=new T.Vector3(),offset=new T.Vector3(),fix=new T.Vector3(),speed=new T.Vector3();
  function release(){
    locked=candidate=null;held=0;toggled=false;api.steering=api.sight=null;
  }
  api.cancelEscort=release;
  api.escort=(dt,pos,above,pressed,toggle=false,manual=false)=>{
    // Existing lock-on control is an accessible alternative to holding
    // sprint while tracking a moving target. Manual steering takes over.
    if(toggle&&locked){release();return}
    let p=api.pursuit;
    if(toggle&&!manual&&above>=65){
      if(!p||p.target.y+root.position.y<90)p=nearest.id?nearest:null;
      if(p){api.pursuit=p;candidate=p.id;held=.75;toggled=true}
    }
    if((toggled?manual:!pressed)||above<65||!p||document.hidden||performance.now()-lastFrame>3000||p.target.y+root.position.y<90){
      release();return;
    }
    if(candidate!==p.id){release();candidate=p.id}
    held+=dt;
    if(held<.75)return;
    locked=p.id;
    const v=p.velocity,len=Math.hypot(v.x,v.z);
    api.sight=sight.copy(p.target).add(root.position);
    offset.copy(sight).sub(pos);
    offset.x+=(-85*v.x-53*v.z)/len;
    offset.z+=(-85*v.z+53*v.x)/len;
    offset.y+=23;
    steer.copy(offset).multiplyScalar(.66).clampLength(0,215).add(v).clampLength(0,375);
    steer.y=T.MathUtils.clamp(steer.y,-95,135);
    api.steering=steer;
  };
  let fields,models,detail,loading=false,checking=0;
  const closePose=new T.Matrix4();
  const lead=new T.Vector3(),target=new T.Vector3(),velocity=new T.Vector3();
  const guide=new T.BufferGeometry();
  const points=new T.BufferAttribute(new Float32Array(30*6),3);
  guide.setAttribute('position',points);
  const line=new T.LineSegments(guide,new T.LineBasicMaterial({color:0x64e7ff,transparent:true,opacity:.86,depthWrite:false,fog:false}));
  line.frustumCulled=false;line.visible=false;root.add(line);
  // Flight display is compressed into the camera frustum. Guidance and
  // steering always use real local metres, even at long range.
  let horizonId,horizonAt=0,horizon=30;
  function project(p,course,surface,now,terrain,skyDepth){
    line.visible=false;
    velocity.set(Math.sin(course)*p.speed,p.climb,-Math.cos(course)*p.speed);

    if(surface||p.speed<8)return;
    // Only the final focused target needs a terrain estimate. Refresh the
    // cutoff at 4 Hz, keeping smooth camera-relative positions every frame.
    if(horizonId!==p||now>=horizonAt||terrain!==api.terrain){
      horizonId=p;horizonAt=now+250;api.terrain=terrain;horizon=30;
      if(velocity.y<0)for(let sec=1;sec<=30;sec++){
        lead.copy(target).addScaledVector(velocity,sec);
        if(lead.y<=ground(lead.x,lead.z)+5){horizon=sec-1;break}
      }
    }
    let i=0;
    for(let sec=0;sec<horizon;sec++){
      for(let offset=0;offset<1;offset+=.58){
        lead.copy(target).addScaledVector(velocity,sec+offset);
        lead.lerp(eye,1-Math.min(1,skyDepth/lead.distanceTo(eye)));
        points.setXYZ(i++,lead.x,lead.y,lead.z);
      }
    }
    guide.setDrawRange(0,i);points.needsUpdate=true;line.visible=i>0;
  }
  const phases={
    'Approach inferred':tr('sky.approach','Possible approach'),
    'Landing inferred':tr('sky.landing','Possible landing'),
    'On ground reported':tr('sky.ground','On ground'),
    Descending:tr('sky.descent','Descending'),Airborne:tr('sky.airborne','Airborne')
  };
  // Wait for steady focus. Avoid history requests for planes that just
  // pass through the view, and never attach a late answer to another leg.
  let focusKey,focusedAt,originRequest,originRetry=0;
  const origins=new Map();
  function describeOrigin(p,now){
    const key=p?.flight&&p.size>=2?p.id+'/'+p.flight:null;
    if(key!==focusKey){focusKey=key;focusedAt=now}
    if(!key||now-focusedAt<1000)return;
    const hit=origins.get(key);
    if(hit?.until>now){
      if(hit.code)tag.name+=' · '+tr('sky.origin','Likely from {code}',{code:hit.code});
      return;
    }
    if(originRequest||now<originRetry)return;
    const controller=originRequest=new AbortController();
    const timer=setTimeout(()=>controller.abort(),7000);
    originRetry=now+10000;
    fetch('/aircraft?origin='+p.id+'&flight='+p.flight,{credentials:'omit',signal:controller.signal})
      .then(async response=>{
        if(!response.ok)throw Error('No trace');
        const {origin}=await response.json();
        if(controller!==originRequest)return;
        if(origins.size>=32)origins.delete(origins.keys().next().value);
        const code=/^[A-Z]{3}$/.test(origin)?origin:null;
        origins.set(key,{code,until:now+(code?900000:90000)});
      }).catch(()=>{if(controller===originRequest)originRetry=now+60000})
      .finally(()=>{clearTimeout(timer);if(controller===originRequest)originRequest=null});
  }
  // A moving map origin is still the same flight. Keep the sampling clock
  // and both ends of each interpolation, including the active pursuit.
  api.rebase=(dx,dz)=>{
    for(const p of tracks){
      [p.x,p.z]=frame.position(p.lat,p.lon);
      if(p.from)[p.from.x,p.from.z]=frame.position(p.from.lat,p.from.lon);
    }
    for(const v of [fix,target,nearest.target,sight]){
      v.x+=dx;v.z+=dz;
    }
    if(center){center.x+=dx;center.z+=dz}
    fields?.reset();checking=0;horizonId=null;
  };
  function reset(){
    lights.clear();horizonId=null;nearest.id=null;
    originRequest?.abort();originRequest=null;focusKey=null;
    release();fields?.reset();checking=0;line.visible=false;api.pursuit=null;
    if(detail)detail.group.visible=false;
    api.tag=null;
    request?.abort();request=null;
    tracks=[];props.count=jets.count=fins.count=0;next=0;center=null;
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
    return {...p,x,y,z,phase,lightDelay:parseInt(p.id,16)%1120,from:prev?{lat:prev.lat,lon:prev.lon,x:prev.x,y:prev.y,z:prev.z,at:prev.at,course:prev.course,phase:prev.phase,surface:prev.height===null}:null};
  }
  // A Dev restart or a transient gateway failure can return HTML instead
  // of JSON. Retry briefly, backing off independently of provider limits.
  let retryDelay=5000;
  function retry(){
    api.status='unavailable';
    next=performance.now()+retryDelay;retryDelay=Math.min(90000,retryDelay*2);
  }
  async function refresh(lat,lon){
    const controller=request=new AbortController();
    const timer=setTimeout(()=>controller.abort(),8500);
    try{
      const response=await fetch('/aircraft?lat='+lat.toFixed(1)+'&lon='+lon.toFixed(1),
        {credentials:'omit',referrerPolicy:'no-referrer',headers:choice()==='alone'?{}:cityHeaders(),signal:controller.signal});
      const data=await response.json().catch(()=>null);
      if(request!==controller)return;
      if(!response.ok){
        const header=response.headers.get('Retry-After');
        const delay=Math.max(Number(data?.retry)||0,Number(header)||(Date.parse(header)-Date.now())/1000||0);
        if(delay>0||response.status===429||response.status===503){
          next=performance.now()+1000*Math.max(30,delay||90);
          api.status='unavailable';
        }else retry();
        return;
      }
      const now=performance.now();
      const age=Number(response.headers.get('Age'))||0;
      const serverTime=Date.parse(response.headers.get('Date'))||Date.now();
      clockOffset=serverTime+age*1000-now;
      if(Math.abs(now+clockOffset-data.at)>30000)throw Error('Expired');
      tracks=data.planes.slice(0,96).map(observe);retryDelay=5000;
      api.reports=tracks.map(({id,phase,at})=>({id,phase,at}));
      api.status=tracks.length?'recent':'no reports';
      next=now+1000*Math.max(3,(Number(data.ttl)||18)-age+1);
    }catch{
      if(request===controller)retry();
    }finally{
      clearTimeout(timer);
      if(request===controller)request=null;
    }
  }
  function follow(x,z,camera,terrain){
    lights.clear();nearest.id=null;
    line.visible=false;api.pursuit=null;
    if(detail)detail.group.visible=false;
    const now=performance.now();
    if(!document.hidden&&now>=checking&&!fields){
      checking=now+3000;
      const [lat,lon]=frame.coords(x,z);
      if([[37.618,-122.38],[37.72,-122.22],[37.36,-121.93],[33.94,-118.41],[40.64,-73.78],[51.47,-.46]]
          .some(([a,b])=>Math.abs(lat-a)<.09&&Math.abs(lon-b)<.14)){
        checking=Infinity;
        import('./aerodromes.js').then(m=>fields=m.airports(root,frame,ground))
          .catch(()=>checking=performance.now()+60000);
      }
    }
    if(!document.hidden)fields?.update(x,z,now,terrain);
    api.tag=null;
    if(now-lastFrame>3000||document.hidden)release();
    lastFrame=now;
    if(document.hidden){
      originRequest?.abort();originRequest=null;focusKey=null;
      props.count=jets.count=fins.count=0;return;
    }
    if(center&&Math.hypot(x-center.x,z-center.z)>5000){
      // Keep interpolating reports as the player crosses a query boundary.
      center=null;
      if(!request&&api.status==='recent')next=Math.min(next,now+1000);
    }
    if(!request&&now>=next){
      center??={x,z};
      refresh(...frame.coords(center.x,center.z));
    }
    props.count=jets.count=fins.count=0;
    if(!tracks.length){focusKey=null;return}
    eye.copy(camera.position).sub(root.position);
    camera.getWorldDirection(aim);
    // Circumscribe the perspective view, including the corners on wide screens.
    const projection=camera.projectionMatrix.elements;
    const cone=1/Math.hypot(1,1/projection[0],1/projection[5]);
    let focused=null,closeJet=null,priority=-Infinity;
    let trackCourse,onSurface,phase,range;
    // The gameplay camera changes far plane with altitude. Keep distant
    // lights and silhouettes inside it while preserving actual bearings.
    const skyDepth=Math.min(1300,camera.far*.88);
    let nearestDistance=18000;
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
      if(d>32000||!Number.isFinite(d)||d<.01)continue;
      const surface=p.height===null&&(!a||a.surface||t===1);
      if(surface&&d>1300)continue;
      if(!models&&!loading&&p.size>=2){
        loading=true;
        import('./airliner.js').then(m=>models=m).catch(()=>setTimeout(()=>loading=false,60000));
      }
      const dimensions=models?.dimensionsOf(p);
      const length=dimensions?.[0]||lengths[p.size],light=p.size===1,regional=p.size===2;
      if(d<1500){
        const floor=ground(pose.position.x,pose.position.z);
        pose.position.y=surface?floor:Math.max(floor,pose.position.y);
      }
      pose.position.y+=length*(light ? .11 : regional ? .10 : .08);
      if(!locked&&d<nearestDistance&&!surface&&p.height!==null&&p.speed>=8&&
          pose.position.y+root.position.y>=90){
        nearestDistance=d;nearest.id=p.id;nearest.target.copy(pose.position);
        nearest.velocity.set(Math.sin(course)*p.speed,p.climb,-Math.cos(course)*p.speed);
      }
      if(locked===p.id&&!surface&&p.height!==null&&p.speed>=8){
        fix.copy(pose.position);
        speed.set(Math.sin(course)*p.speed,p.climb,-Math.cos(course)*p.speed);
        api.pursuit={id:p.id,target:fix,velocity:speed};
      }
      // Leave a full body length of margin for wings and pitch.
      const forward=ray.copy(pose.position).sub(eye).dot(aim);
      if(forward < cone*d-length)continue;
      // Fit distant air traffic inside the scene clip plane, preserving
      // its angular size and bearing. Keep ground traffic at true depth.
      const scale=surface?1:Math.min(1,skyDepth/d);
      const score=forward/ray.length();
      const selected=locked?p.id===locked:score>best&&d<24000;
      if(selected)target.copy(pose.position);
      pose.position.lerp(eye,1-scale);
      if(selected){
        best=score;
        tag.x=pose.position.x+root.position.x;
        tag.y=pose.position.y+root.position.y+scale*length*.18;
        tag.z=pose.position.z+root.position.z;
        phase=a&&t<1&&p.height===null&&!a.surface?a.phase:p.phase;
        focused=p;trackCourse=course;onSurface=surface;range=d;
      }
      // Distant airframes otherwise occupy less than a pixel on phones.
      // Leave close-up scale and all physics / pursuit positions unchanged.
      const magnify=surface?1:T.MathUtils.clamp(d*.009/length,1,4);
      const size=length*scale*magnify;
      pose.scale.set(dimensions?dimensions[1]*scale*magnify:regional?size*1.19:size,regional?size*1.24:size,size);
      const pitch=surface||p.speed<10?0:T.MathUtils.clamp(Math.atan2(p.climb,p.speed),-.18,.22);
      pose.rotation.set(pitch,-course,0,'YXZ');
      pose.updateMatrix();
      lights.add(p,pose.matrix,d,time,surface,eye);
      // Reserve one close-up for the followed jet, then the most centered
      // jet in the label cone, then the nearest. Feed order can change.
      if(models&&!light&&d<650&&dimensions){
        const rank=locked===p.id?2:score>.996?score:-d;
        if(rank>priority){
          // Restore the previous candidate to the shared silhouette batch.
          if(closeJet)addJet(closeJet,closePose);
          closeJet=p;priority=rank;closePose.copy(pose.matrix);
          continue;
        }
      }
      if(light)props.setMatrixAt(props.count++,pose.matrix);
      else addJet(p,pose.matrix);
    }
    lights.commit();
    if(focused){
      project(focused,trackCourse,onSurface,now,terrain,skyDepth);
      const name=models?.airline(focused);
      const km=range<1000?number(Math.round(range))+' m':kilometers.format(range/1000)+' km';
      tag.name=[name?'≈ '+name:null,focused.flight||tr('sky.plane','Aircraft'),focused.type,km,
        phases[phase],line.visible?tr('sky.estimate','Projection up to 30 s'):null,
        'adsb.lol (ODbL)'].filter(Boolean).join(' · ');
      if(!locked&&line.visible&&focused.height!==null&&focused.speed>=8)api.pursuit={id:focused.id,target,velocity};
      api.tag=tag;
    }
    if(choice()!=='alone')describeOrigin(focused,now);
    if(closeJet){
      if(!detail){detail=models.airliner();root.add(detail.group)}
      detail.paint(closeJet);
      const g=detail.group;
      closePose.decompose(g.position,g.quaternion,g.scale);
      const length=g.scale.z;
      g.scale.set(models.dimensionsOf(closeJet)?.[1]||length,length,length);
      g.visible=true;
    }
    if(props.count)props.instanceMatrix.needsUpdate=true;
    if(jets.count){
      fins.count=jets.count;
      jets.instanceMatrix.needsUpdate=true;
      fins.instanceColor.needsUpdate=true;
    }
    if(!props.count&&!jets.count&&tracks.every(p=>time-p.at>7000)){
      tracks=[];api.reports=[];
      if(api.status==='recent')api.status='expired';
    }
  }
  const debug=new URLSearchParams(location.search);
  if((['localhost','127.0.0.1'].includes(location.hostname)&&debug.has('airMeter'))||
     (location.hostname==='world.dev.aglit.ai'&&debug.get('meter')==='1'&&window!==window.top)){
    const output=document.createElement('output');
    output.style.cssText='position:fixed;bottom:2px;right:4px;pointer-events:none;background:#102136dd;color:white;padding:4px;font:12px monospace;z-index:2147483647';
    document.body.appendChild(output);
    let since=0,cost=0,n=0;
    api.follow=(...args)=>{
      const start=performance.now();
      follow(...args);
      cost+=performance.now()-start;n++;
      if(start-since<2000)return;
      const p=api.pursuit;
      output.textContent=[api.status,tracks.length+' tracks',lights.count+' lamps',
        locked?'following':p?'aimed':nearest.id?'in range':'free',tracks.find(t=>t.id===p?.id)?.flight,
        p?Math.round(eye.distanceTo(p.target))+' m':'',(line.visible?line.geometry.drawRange.count/2:0)+' s',
        (cost/n).toFixed(3)+' ms/frame',n+' frames'].filter(Boolean).join(' · ');
      since=start;cost=n=0;
    };
  }
  return api;
}
