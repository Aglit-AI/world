import {laneHeight} from './roadContact.js';
import {bodyTrim,runningGear,axleInset,wheel,contactShade} from './carDetail.js';
import {laneCount} from './roadLayout.js';
import {streetEvents} from './streetRace.js';
import {departureDelay} from './calendar.js';
import {densityWindow,densityPeriod} from '../worlds/earth/streets/streetDensity.js';
import {roadPeople} from '../worlds/earth/streets/roadPeople.js';
import {busWindows} from './busWindows.js';
import {busBody} from './busBody.js';
import {drawBus,busStyle} from './busModel.js';
import * as T from 'three';
import {trafficFlow} from './trafficCounts.js';
import {vehicles,drawVehicle,narrow,carrier} from '../worlds/earth/streets/roadVehicles.js';
import {vehicleType,permitted} from '../worlds/earth/streets/traffic/trafficRegions.js';
import {signals} from './signals.js';
import {busyFrames,compactGraphics} from '../quality/index.js';

// Local +Z is the nose. The models share a paint shader and carry a paint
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
  [2.36,.91,.97,1.51,-2.23,1.24,.51], // estate
  [2.61,.94,1.13,1.8,-.92,1.39,.43], // midsize utility pickup
  [2.42,.94,1.05,1.89,-2.18,1.34,.26], // London taxi
  [2.38,.92,1.01,1.85,-2.26,1.84,.53], // MPV
  [2.28,.88,.94,1.48,-2.12,1.39,.79], // hybrid liftback
  [2.35,.925,.92,1.44,-1.99,1.38,.77], // Model 3
  [2.84,1.02,1.18,1.80,-2.74,2.24,1.93], // angular electric pickup
  [2.49,.98,.92,1.45,-2.16,1.44,.77], // Model S
  [2.53,1.00,1.07,1.69,-2.28,1.61,.90], // Model X
];
// Independent two-seat fastback, shorter overhangs and a low beltline.
styles[18]=[2.12,.93,.83,1.29,-1.66,1.03,.72];
Object.assign(styles,vehicles);
const paint=['#ed6957','#67cbb3','#f7ece0','#6199e2','#276e80','#dab3ea','#43516f','#eeac6c','#cfd8e2'].map(v=>new T.Color(v));
const finishes=['#f4f4ef','#d2d6db','#303640','#68727b','#192f50','#a43036'].map(v=>new T.Color(v));
// Same order as the registration color totals in trafficLocal.js.
const localPaint=['#efefec','#20222b','#858992','#34577a','#b63c37','#386454','#c9b99f',
  '#745046','#c8a86d','#762937','#e3b939','#d97938','#644882','#c1c7cd'].map(v=>new T.Color(v));
function registeredPaint(region,type){
  if(type===15)return localPaint[13];
  if(typeof type!=='number'||!region?.paintTotal||type===2||type===11)return;
  let pick=Math.random()*region.paintTotal;
  for(let i=0;i<region.colors.length;i++)if((pick-=region.colors[i])<0)return localPaint[i];
}
const limit=compactGraphics?7:14,radius=compactGraphics?108:148,retention=radius+(compactGraphics?42:68);

const passengerTypes=new Set(['bus','minibus','coach','doubleDecker']);
function model(type,name='',articulated=false){
  const [l,w,h,roof,rear,front,rake]=styles[type];
  const ink='#242938',chrome='#bfd1da',milk='#fff4dc',glass='#81b7ce',shade='#314863';
  // Resolve a paint once per mesh rather than parsing CSS for every
  // duplicate vertex in a wheel rim or body panel.
  const positions=[],colors=[],coat=[],palette=new Map();
  function vertex(v,tint){
    let color=palette.get(tint);
    if(!color)palette.set(tint,color=new T.Color(tint||'#ffffff'));
    positions.push(v[0],v[1],v[2]);colors.push(color.r,color.g,color.b);
    coat.push(tint==='#ed4555'||tint==='#ff5041'?2:tint?0:1);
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
  function pane(...args){
    const start=coat.length;
    face(...args);
    coat.fill(3,start);
  }
  if(passengerTypes.has(type)){
    if(name.startsWith('inside:')||name.startsWith('doors:')){
      busBody(type,box,face,name.startsWith('doors:'),name.split(':')[1]);
    }else drawBus(type,name,false,styles[type],box,face,(a,b,c,d,alpha)=>
      pane(a,b,c,d,alpha?'#d0eafd':'#85afc6',alpha?'#9dc4dc':'#284559'));
  }else if(vehicles[type])drawVehicle(type,box,face,name,pane);
  else passenger();
  function passenger(){
    const base=ring(.22,w-.09,-l+.11,l-.11),bumper=ring(.38,w,-l,l);
    const belt=ring(h-.13,w,-l,l),bonnet=ring(h,w-.06,-l+.09,l-.11);
    lid(base,ink);shell(base,bumper,ink);shell(bumper,belt,null);shell(belt,bonnet,null);// Keep the deck and hood, leaving a recessed passenger compartment.
    const nose=l-.11,tail=-l+.09;
    if(nose>front)box(0,h-.022,(nose+front)/2,2*w-.19,.044,nose-front,null);
    if(rear>tail)box(0,h-.022,(tail+rear)/2,2*w-.19,.044,rear-tail,null);
    box(0,h-(articulated?.37:.155),(front+rear)*.5,w*2-.16,.033,front-rear,ink);
    const seatZ=Math.min(.43,front-rake-.42);
    for(const side of [-1,1])for(const row of type===15||type===18?[seatZ]:[seatZ,seatZ-.78]){
      box(side*w*.48,roof-.72,row-.19,.43,.49,.11,ink);
      box(side*w*.48,roof-.44,row-.19,.29,.19,.12,'#394251');
    }
    box(0,h+.012,front-.12,w*1.73,.07,.24,ink);
    const slope=type===15?2.6:type===13?1.09:type===6||type>=14?.93:type===1||type===2?.39:.12;
    const top=ring(roof-.10,w-.20,rear+slope,front-rake);
    const cap=ring(roof,w-.26,top[14][2]+.06,front-rake-.06);
    const glassStart=coat.length;
    shell(ring(h,w-.07,rear,front),top,glass,shade);
    coat.fill(3,glassStart);
    const roofTint=name==='HK'?chrome:type===6||type>=14?ink:type===0||type===4||type===8?milk:null;
    const shoulder=ring(roof-.033,w-.218,top[14][2]+.019,front-rake-.024);
    shell(top,shoulder,roofTint);shell(shoulder,cap,roofTint);lid(cap,roofTint);
    for(const side of [-1,1]){
      const p=(x,y,z)=>[x*side,y,z];
      const a=w-.185,b=w-.055;
      // Narrow pillar and a diagonal sky reflection in the side glazing.
      const pillar=type===7||type===10?.15:type===4?.34:-.27;
      face(p(a,roof-.10,pillar),p(a,roof-.10,pillar+.09),p(b,h,pillar+.09),p(b,h,pillar),ink);
      pane(p(a,roof-.10,pillar-.61),p(a,roof-.10,pillar-.39),p(b,h,pillar-.13),p(b,h,pillar-.35),'#b8dce2','#597394');
      box((w+.022)*side,h+.05,front-.23,.19,.13,.17,ink);
      box((w+.005)*side,h-.16,pillar+.23,.027,.043,.20,chrome);
      // Recessed lamps with a continuous running light and amber corner.
      box(.52*side,h-.315,l,.396,.168,.05,ink);
      box(.51*side,h-.302,l+.028,.343,.069,.021,'#fff7d8');
      box(.685*side,h-.333,l+.03,.04,.094,.023,'#ffb250');
      box((w+.007)*side,.415,0,.026,.062,2*l-2.08,shade);
      box((w+.022)*side,h+.073,front-.239,.192,.054,.182,chrome);
      // Wraparound tail lamps, inset door gaps and a second flush handle.
      if(type!==18){
        box(.54*side,h-.31,-l,.355,.186,.05,ink);
        box(.54*side,h-.285,-l-.024,.31,.094,.025,'#ed4555');
        box(.49*side,h-.355,-l-.024,.17,.032,.024,chrome);
      }
      box((w+.006)*side,h-.334,pillar,.016,.398,.014,shade);
      if(type!==4&&type!==18)box((w+.007)*side,h-.16,pillar-.72,.027,.043,.18,chrome);
      const edge=rear+slope;
      if(type!==18)face(p(a,roof-.10,edge+.16),p(a,roof-.10,edge+.29),
        p(b,h,rear+.29),p(b,h,rear+.15),null);
      face(p(a,roof-.10,front-rake-.29),p(a,roof-.10,front-rake-.16),
        p(b,h,front-.15),p(b,h,front-.29),null);
      if(type===4)box(w*side,h-.19,0,.025,.08,2*l-.34,milk);
      if(type===3)box(.55*side,roof+.033,-.46,.075,.085,2.18,ink);
      const inset=axleInset(type);
      if(!articulated)for(const z of [l-inset,inset-l]){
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
    if(type!==18)box(0,h-.295,-l,.85,.029,.037,'#be4052');
    box(0,.55,-l,.41,.12,.035,milk);
    if(type===18){
      for(const side of [-1,1]){
        box(side*.64,h-.13,l,.41,.063,.045,'#fff4cc');
        box(side*.72,h-.20,l,.24,.04,.046,'#b6ebff');

        box(side*.91,.24,0,.12,.11,1.94,ink);
        box(side*.57,h+.08,-1.88,.065,.18,.12,ink);
      }
      box(0,h+.18,-1.88,1.69,.045,.22,ink);
      box(0,.24,l-.03,1.74,.055,.21,ink);
    }
    if(articulated)bodyTrim(type,styles[type],box,face);
    if(type===2){box(0,roof+.03,0,.63,.08,.32,ink);box(0,roof+.14,0,.5,.16,.25,milk)}
    if(type===2&&name==='NY')for(const s of [-1,1]){
      box(s*(w+.017),h-.23,.34,.018,.247,.255,ink);
      box(s*(w+.031),h-.17,.34,.016,.033,.16,milk);
      box(s*(w+.031),h-.23,.34,.016,.146,.035,milk);
    }
    if(type===11){
      box(0,roof+.074,.65,.55,.146,.18,'#ffc23e');
      box(0,h-.29,l+.018,.78,.48,.065,chrome);
      for(let i=-4;i<=4;i++)box(i*.078,h-.29,l+.055,.04,.435,.014,ink);
    }
    if(type===9||type===12||type===11)for(const s of [-1,1]){
      box(s*(w-.255),roof+.027,-.56,.054,.06,2.21,ink);
      box(s*(w-.23),h-.21,-l,.145,.354,.047,'#ed4555');
      face([s*(w-.185),roof-.10,-1.28],[s*(w-.185),roof-.10,-1.18],
        [s*(w-.055),h,-1.18],[s*(w-.055),h,-1.28],ink);
      if(type===12)box(s*(w+.01),h-.09,-1.13,.018,.035,1.48,chrome);
    }
    if(type===10){
      box(0,h+.01,-1.68,1.58,.02,1.4,ink);
      for(const s of [-1,1])box(s*.855,h+.06,-1.69,.11,.13,1.45,null);
      box(0,h+.05,-2.44,1.75,.12,.13,null);
      box(0,h-.28,l+.04,1.04,.28,.046,ink);
    }
    if(type===13){
      box(0,h+.03,-2.07,1.51,.079,.12,ink);
      box(0,h-.13,-l,1.38,.046,.048,'#ed4555');
      box(0,h-.19,l,.16,.075,.04,'#427391');
    }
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
    if(type===15){
      // Long sloped tonneau, squared arches and continuous running lights.
      for(const s of [-1,1]){
        const p=(y,z)=>[s*(w+.014),y,z];
        face(p(h,-l+.1),p(roof,-.14),p(roof-.12,-.14),p(h-.15,-l+.1),chrome);
        for(const z of [-l+.77,l-.77])
          face(p(.75,z-.36),p(.75,z+.36),p(.64,z+.46),p(.64,z-.46),ink);
      }
      box(0,h-.08,l+.032,1.88,.065,.046,milk);
      box(0,h-.08,-l-.032,1.88,.059,.046,'#ed4555');
    }
    if(type===6||type===14||type===16||type===17){
      // Panoramic roof, slim lamps and a black rear spoiler.
      box(0,h-.18,l,1.46,.044,.035,'#edfaff');
      box(0,h-.16,-l,1.43,.048,.04,'#ec513d');
      box(0,h+.023,rear,1.61,.053,.17,ink);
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
  // Draw the body into depth first. The panes share its instance
  // transforms and use normal alpha blending in the transparent pass.
  const solid=[],windows=[];
  for(let i=0;i<coat.length;i++)(coat[i]===3?windows:solid).push(i);
  if(windows.length){
    geo.setIndex(solid.concat(windows));
    geo.addGroup(0,solid.length,0);
    geo.addGroup(solid.length,windows.length,1);
  }
  return geo;
}

function clearGlass(traffic=false){
  const m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.185,
    side:T.DoubleSide,depthWrite:false});
  m.forceSinglePass=true;
  if(traffic)m.onBeforeCompile=shader=>{
    // Match the body's spawn/retire fade without another transform upload.
    shader.vertexShader='attribute vec4 livery; varying float paneFade;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n paneFade=abs(livery.a);');
    shader.fragmentShader='varying float paneFade;\n'+
      shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.a*=paneFade;');
  };
  return m;
}
function finish(shader){
  shader.vertexShader='attribute float coat; attribute vec4 livery; varying float presence;\n'+
    shader.vertexShader.replace('#include <color_vertex>',`
      #include <color_vertex>
      // Negative alpha carries braking independently of the fade.
      if(coat>1.5 && coat<2.5 && livery.a<0.) vColor.rgb=vec3(2.8,.13,.045);
      else if(coat==1.) vColor.rgb *= livery.rgb;
      presence=abs(livery.a);
    `);
  // Opaque except for a short screen-door fade at broken roads and the horizon.
  shader.fragmentShader='varying float presence;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
    #include <clipping_planes_fragment>
    if(presence<1. && presence<fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))) discard;
  `);
}

// Only index the clipped three-metre pieces that actually got pavement.
// A tile edge, deck approach or change in road class is not an exit.
// Stabilize shared segment ends before snapping to the local grid.
const snapRoad=v=>Math.round(Math.round(v*1e6)/62500);
const key=(x,z)=>snapRoad(x)*1048576+snapRoad(z);
function lanes(blocks,x,z,quiet,density){
  const starts=new Map(),entries=[],nearby=[],curbs=[];
  const flow=trafficFlow(density?.vehicles);
  let length=0,load=0,weight=0,localWeight=0;
  function add(seg,sign,len,blockId){
    const dx=sign*seg[2],dz=sign*seg[3];
    const at=key(seg[0]-dx*.5,seg[1]-dz*.5),to=key(seg[0]+dx*.5,seg[1]+dz*.5);
    if(at===to)return;
    const link={seg,blockId,sign,to,ux:dx/len,uz:dz/len};
    let group=starts.get(at);
    if(!group)starts.set(at,group=[]);
    group.push(link);
    // Underground traffic enters through connected roads, not curb spawns.
    if(seg[7]?.tunnel)return;
    // Keep the outer ring for continuity only. Never spend a spawn
    // attempt or vehicle budget on distant, unseen roads.
    const dx0=x-seg[0],dz0=z-seg[1],dist=dx0*dx0+dz0*dz0;
    if(dist>(radius+28)**2)return;
    const profile=flow(seg.road,seg[4],link.ux,link.uz);
    if(dist<100**2&&!seg.road.freeway&&!seg.road.ramp&&permitted('bus',seg.road,seg[4])){
      link.slot=profile.slot;curbs.push(link);
    }
    const count=density?.protectedAt(seg[0],seg[1],seg.road)?profile.original??profile.count:profile.count;
    const occupancy=len*count/(3600*(seg.road.cruise||8));
    load+=occupancy;length+=len;
    if(dist>(radius+22)**2||dist<28**2||dx0*link.ux+dz0*link.uz< -15)return;
    link.slot=profile.slot;
    weight+=quiet?len:occupancy;
    link.cumulative=weight;
    entries.push(link);
    // Reserve the first approach for a nearby street when a motorway
    // would otherwise dominate every draw. Keep hourly weights within it.
    if(!seg.road.fast&&dist<=68**2&&dx0*link.ux+dz0*link.uz>6){
      localWeight+=quiet?len:occupancy;
      link.local=localWeight;
      nearby.push(link);
    }
  }
  for(const [blockId,block] of blocks)for(const part of block.parts)for(const s of part.tunnelRoads?part.roads.concat(part.tunnelRoads):part.roads){
    if(!s.road?.drivable||(s[4]<7&&!((s.road.ramp||s.road.freeway)&&s[4]>=5.5))||
       (s[0]-x)**2+(s[1]-z)**2>(retention+68)**2)continue;
    const len=Math.hypot(s[2],s[3]);
    if(!s.road.reverse)add(s,1,len,blockId);
    if(!s.road.oneway||s.road.reverse)add(s,-1,len,blockId);
  }
  // Very short seams between independently clipped roads can miss the
  // exact endpoint hash. Build the coarse lookup only for a stranded car.
  let seams;
  const tile=(x,z)=>Math.floor(x)*1048576+Math.floor(z);
  function reconnect(link,type,lane){
    const {seg,sign,ux,uz}=link;
    const highway=seg.deck||seg.road.fast||seg.road.ramp||seg[7];
    const exit=sign>0?'end':'start';
    if(!seams){
      seams=new Map();
      for(const group of starts.values())for(const n of group){
        const s=n.seg,x=s[0]-n.sign*s[2]/2,z=s[1]-n.sign*s[3]/2,k=tile(x,z);
        if(!seams.has(k))seams.set(k,[]);
        seams.get(k).push({x,z,n});
      }
    }
    const x=seg[0]+sign*seg[2]/2,z=seg[1]+sign*seg[3]/2,candidates=[];
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      for(const p of seams.get(tile(x+i,z+j))||[]){
        const {n}=p,s=n.seg,dx=p.x-x,dz=p.z-z;
        if(highway){
          // Tiny straight omissions only. next() also checks deck heights,
          // legal direction, lane restrictions and vehicle permissions.
          if(s.road.kind!==seg.road.kind||!!s.road.ramp!==!!seg.road.ramp||
             s[7]?.layer!==seg[7]?.layer||!!s.deck!==!!seg.deck||
             n.ux*ux+n.uz*uz<.985||Math.abs(dx*uz-dz*ux)>.24||
             (s.deck&&Math.abs(seg.deck[exit][0]-s.deck[n.sign>0?'start':'end'][0])>.18))continue;
        }else if(s.deck||s[7]||s.road.fast||s.road.ramp)continue;
        if(s.road.left!==seg.road.left||
           Math.abs(s[4]-seg[4])>1.5||n.ux*ux+n.uz*uz<.94||
           dx*dx+dz*dz>1||dx*ux+dz*uz<-.12||Math.abs(dx*uz-dz*ux)>.42)continue;
        if(!next(n,type,lane))continue;
        candidates.push(n);
      }
    }
    return next(link,type,lane,candidates);
  }
  function next({to,seg,sign,ux,uz},type,lane,links=starts.get(to)||[],depth=0,target=null){
    let best,score=-Infinity;
    const end=sign>0?'end':'start';
    for(const n of links){
      if(n.seg===seg)continue;
      const dot=n.ux*ux+n.uz*uz;
      if(dot<-.06||styles[type][0]>4&&dot<.68)continue;
      const road=seg.road,other=n.seg.road;
      if(!!road.left!==!!other.left)continue;
      // On short inside turns the offset lane centres can occur in reverse
      // order even though the centrelines connect. Try another legal exit.
      if(dot<.999){
        const d=laneOffset(seg,type,lane),e=laneOffset(n.seg,type,lane);
        const dx=n.seg[0]-seg[0]+d*uz-e*n.uz,dz=n.seg[1]-seg[1]-d*ux+e*n.ux;
        if(dx*(ux+n.ux)+dz*(uz+n.uz)<=0)continue;
      }
      // Stay on the through lanes instead of cutting across traffic to exit.
      if(road.freeway&&lane>0&&other.ramp)continue;
      if((road.freeway&&!other.fast||other.freeway&&!road.fast)||
        (road.freeway||other.freeway)&&dot<.55)continue;
      if(vehicles[type]&&!permitted(type,n.seg.road,n.seg[4]))continue;
      const begin=n.sign>0?'start':'end';
      const inTube=seg[7]?.tunnel,outTube=n.seg[7]?.tunnel;
      if(inTube&&!outTube&&!(seg.mouth&(sign>0?2:1)))continue;
      if(!inTube&&outTube&&!(n.seg.mouth&(n.sign>0?1:2)))continue;
      if(inTube&&outTube&&seg[7].layer!==n.seg[7].layer&&
        (!(seg.joinLevel&(sign>0?2:1))||!(n.seg.joinLevel&(n.sign>0?1:2))))continue;
      const a=seg.deck?.[end],b=n.seg.deck?.[begin];
      if(a&&b?Math.abs(a[0]-b[0])>.25:a&&a[3]<.95||b&&b[3]<.95)continue;
      const same=seg.road===n.seg.road;
      // At a fork prefer a branch with at least three more legal links.
      // Only inspect the fork, never recurse through the entire network.
      let probe=n;
      if(!depth&&links.length>1)for(let i=0;i<3&&probe;i++)
        probe=next(probe,type,lane,undefined,1);
      const aim=target?Math.atan2(target.x-n.seg[0],target.z-n.seg[1]):0;
      const pursuit=target?6*(n.ux*Math.sin(aim)+n.uz*Math.cos(aim)):0;
      const priority=pursuit+(probe?0:-5)+dot*(road.fast?1.6:.48)+(same?.12:0)-.025*Math.abs(seg[4]-n.seg[4])+Math.random();
      if(priority>score){score=priority;best=n}
    }
    return best;
  }
  const stops=[];
  for(const block of blocks.values())for(const p of block.sites){
    if(p.type==='stop'&&p.line&&(p.x-x)**2+(p.z-z)**2<(retention+60)**2)stops.push(p.line);
  }
  function pick(close){
    const local=close&&localWeight>0,pool=local?nearby:entries;
    const sample=Math.random()*(local?localWeight:weight);
    let lo=0,hi=pool.length-1;
    while(lo<hi){
      const mid=(lo+hi)>>1;
      if((local?pool[mid].local:pool[mid].cumulative)<=sample)lo=mid+1;
      else hi=mid;
    }
    return pool[lo];
  }
  const target=!weight?0:quiet?Math.min(2,Math.ceil(length/580)):
    Math.ceil(limit*load/(limit+load));
  return {pick,next,reconnect,nearby,curbs,stops,quiet,id:Symbol(),target,period:densityPeriod()};
}

// Sample off the centreline. On a viaduct use the fitted deck elevation
// and blend back onto the terrain at the same rate as renderDeck().
function laneOffset(s,type,lane){
  const {lanes,oneway,ramp,left}=s.road,w=s[4];
  // Match the painted outer lane center. Odd two-way totals do not
  // identify which direction has the extra lane.
  const count=laneCount(s.road,w);
  const n=oneway||s.road.forward||count>=4&&!(count%2)&&!(lanes%2)?count:2;
  const inward=oneway&&!ramp&&s.road.fast?Math.min(n-1,lane):0;
  const reserve=s.reserve||0;
  if(type==='bicycle'&&reserve)return -(s.road.reverse?-1:1)*Math.sign(reserve)*(w-Math.abs(reserve))/2;
  const offset=type==='bicycle'?w*.5-.85:(w-Math.abs(reserve))*(.5-(.5+inward)/n);
  if(reserve)return (left?-1:1)*offset+(s.road.reverse?-1:1)*reserve*.5;
  return (left?-1:1)*offset;
}
function station(link,ground,type,lane){
  const {seg:s,ux,uz}=link,d=laneOffset(s,type,lane);
  const x=s[0]-d*uz,z=s[1]+d*ux;
  return {link,x,z,y:laneHeight(s,s.deck,ground,x,z),at:0};
}
function extend(car,network,ground){
  const path=car.path;
  let end=path.at(-1);
  const horizon=end.link.seg.road.fast?Math.max(45,car.pace*car.pace/10+12):24;
  if(end.at-car.at>horizon-7||car.stop===network.id)return;
  while(end.at-car.at<horizon&&path.length<64){
    let link=network.next(end.link,car.type,car.lane,undefined,0,car.target);
    if(!link&&(car.wait>=1.2||end.link.seg.road.fast||end.link.seg.road.ramp)){
      link=network.reconnect(end.link,car.type,car.lane);
      if(link){
        const p=station(link,ground,car.type,car.lane);
        const dx=p.x-end.x,dz=p.z-end.z;
        if(dx*link.ux+dz*link.uz<.2||Math.abs(dx*link.uz-dz*link.ux)>1||
           Math.abs(p.y-end.y)>.12+.18*Math.hypot(dx,dz))link=null;
      }
    }
    if(!link){car.stop=network.id;break}
    const p=station(link,ground,car.type,car.lane);
    p.at=end.at+Math.hypot(p.x-end.x,p.z-end.z);
    path.push(p);end=p;
  }
}
function sample(path,d,out,blocks,ground){
  let i=1;
  while(i<path.length-1&&path[i].at<d)i++;
  const a=path[i-1],b=path[i],u=Math.max(0,Math.min(1,(d-a.at)/(b.at-a.at||1)));
  out.set(a.x+u*(b.x-a.x),a.y+u*(b.y-a.y),a.z+u*(b.z-a.z));
  const {seg,blockId}=(u<.5?a:b).link,block=blocks.get(blockId);
  // Cached stations plan the route, but only a mounted surface can
  // support an axle. Tunnel portals have their own below-grade lining.
  const surface=block?.group?.userData.trafficHeight;
  const y=!block?-Infinity:!surface||seg[7]?.tunnel?
    laneHeight(seg,seg.deck,ground,out.x,out.z):surface(seg,out.x,out.z);
  if(!Number.isFinite(y))return null;
  out.y=y;
  return seg;
}

// The player and rivals have articulated wheels and individually painted shells.
export function playerCar(type=0,shade=0,view=0,rival=false){
  if(![0,3,4,10,18].includes(type))type=0;
  const geo=model(type,'',true),{coat,color}=geo.attributes,tint=Number.isInteger(shade)&&paint[shade]||paint[0];
  for(let i=0;i<coat.count;i++)if(coat.getX(i)===1)
    color.setXYZ(i,color.getX(i)*tint.r,color.getY(i)*tint.g,color.getZ(i)*tint.b);
  geo.deleteAttribute('coat');
  geo.deleteAttribute('livery');
  const mesh=new T.Mesh(geo,[new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:52,specular:0x505663}),clearGlass()]);
  const [,width,belt,roof,,front,rake]=styles[type];
  mesh.userData.view=view;
  mesh.userData.eye={side:width*.45,height:roof-.25,seat:Math.min(.43,front-rake-.42),belt,front};
  mesh.userData.chassis=[type,styles[type][0],styles[type][1]];
  runningGear(mesh,styles[type],type,!rival);
  return mesh;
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

export function cars(scene,ground,frame){
  densityPeriod();
  const people=roadPeople(scene,styles,limit);
  const lights=signals(scene,ground),glazing=busWindows(scene);
  const taxiPaint={};
  for(const [key,color] of Object.entries({NY:'#ffbc16',HK:'#d43137',London:'#20242e',JP:'#212936',Berlin:'#f4e5bf',
    Bangkok:'#f34b89',Seoul:'#ef8434',Dubai:'#eddec1',Singapore:'#3785d7',Taipei:'#ffbc16'}))
    taxiPaint[key]=new T.Color(color);
  const batches=new Map(),moving=[],pose=new T.Object3D(),a=new T.Vector3(),b=new T.Vector3();
  let network,version=-1,cx=0,cz=0,last=0,clock=0,check=0,spawn=0,material;
  let panes,autoGlass,enamel,rims,shades;
  const hub=new T.Object3D();
  // All four wheels of every passenger car share one instance buffer.
  // Use the body shader so tires and paint fade at exactly the same time.
  function wheels(car,fade,dt){
    if(!rims){
      const geo=wheel();
      geo.setAttribute('coat',new T.Uint8BufferAttribute(new Uint8Array(geo.attributes.position.count),1));
      geo.setAttribute('livery',new T.InstancedBufferAttribute(new Float32Array(limit*16),4).setUsage(T.DynamicDrawUsage));
      rims=new T.InstancedMesh(geo,enamel,limit*4);
      shades=contactShade(limit);scene.add(shades);
      rims.name='Traffic wheels';rims.frustumCulled=false;rims.count=0;
      rims.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(rims);
    }
    const [l,w]=styles[car.type],axle=l-axleInset(car.type);
    if(!car.hit&&fade>.05){
      hub.position.set(0,.024,0);hub.rotation.set(0,0,0);
      hub.scale.set(w+.49,1,l+.55);hub.updateMatrix();
      shades.setMatrixAt(shades.count,hub.matrix.premultiply(pose.matrix));
      shades.geometry.attributes.opacityScale.setX(shades.count++,fade);
      hub.scale.set(1,1,1);
    }
    const travel=Math.hypot(car.x-car.prevX,car.z-car.prevZ);
    car.roll=((car.roll||0)+travel/.322)%(2*Math.PI);
    const turn=car.ux*car.prevUZ-car.uz*car.prevUX;
    const angle=Math.atan2(2*axle*turn,Math.max(.08,travel));
    car.steer=(car.steer||0)+(Math.max(-.51,Math.min(.51,angle))-(car.steer||0))*(1-Math.exp(-12*dt));
    for(let i=0;i<4;i++){
      const side=i%2?1:-1;
      hub.position.set(side*(w-.042),.321,i<2?axle:-axle);
      hub.rotation.set(car.roll*side,(side<0?Math.PI:0)+(i<2?car.steer:0),0,'YXZ');
      hub.updateMatrix();
      rims.geometry.attributes.livery.setW(rims.count,fade);
      rims.setMatrixAt(rims.count++,hub.matrix.premultiply(pose.matrix));
    }
  }
  function batch(type,name){
    const key=name?name+type:type;
    if(batches.has(key))return batches.get(key);
    if(!material){
      material=new T.MeshToonMaterial({vertexColors:true,side:T.DoubleSide});
      material.onBeforeCompile=finish;
    }
    const auto=typeof type==='number';
    if(auto&&!enamel){
      enamel=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:52,specular:0x505663});
      enamel.onBeforeCompile=finish;
      autoGlass=clearGlass(true);autoGlass.opacity=.39;
    }
    const geo=model(type,name,auto);
    const m=new T.InstancedMesh(geo,auto?[enamel,autoGlass]:
      geo.groups.length?[material,panes??=clearGlass(true)]:material,limit);
    m.name=vehicles[type]?type:['Hatchbacks','Saloons','Taxis','Trail wagons','Campers','Waymo I-PACE','Tesla Model Y','Ford F-Series','Honda N-Box','Estate','Utility pickup','London cab','MPV','Hybrid liftback','Tesla Model 3','Tesla Cybertruck','Tesla Model S','Tesla Model X','GT fastback'][type];
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    m.frustumCulled=false;m.count=0;
    if(name)m.name=name+" "+m.name;
    batches.set(key,m);scene.add(m);
    return m;
  }
  const service={poles:[],rail:[],fleet:moving,racers:[]};
  const races=streetEvents(scene,ground,frame,service,playerCar);
  let liveBlocks;
  function passengerRoom(car,x,z,road){
    if(clock<car.holdUntil)return 0;
    if(road.deck||road[7]||road.road.fast||road.road.ramp)return Infinity;
    if(!car.requestStop&&car.lastStop&&Math.hypot(car.x-car.lastStop.x,car.z-car.lastStop.z)<24)return Infinity;
    let room=Infinity;
    function approach(a,b){
      const dx=a-car.x,dz=b-car.z;
      const along=dx*car.ux+dz*car.uz,across=Math.abs(dx*car.uz-dz*car.ux);
      if(along>=-1&&along<34&&across<7)room=Math.min(room,Math.max(0,along));
    }
    for(const {p} of service.poles)approach(p.x,p.z);
    // Flag down a passing local bus on streets without mapped stops.
    if(!car.rider&&Math.abs((x-car.x)*car.uz-(z-car.z)*car.ux)>1.55)approach(x,z);
    if(car.requestStop)room=Math.min(room,Math.max(0,car.pace**2/8-.05));
    if(room<.2&&car.pace<.65){
      car.lastStop={x:car.x,z:car.z};
      car.holdUntil=clock+(!car.rider&&Math.hypot(car.x-x,car.z-z)<8?18:8);
      car.requestStop=false;
      return 0;
    }
    return room;
  }
  // When loading a stop, seed one already-dwelling local bus on its
  // curb lane. From departure onward it obeys normal traffic and signals.
  let servedCurb=false;
  function waitingBus(x,z){
    const stop=service.curb;
    if(servedCurb||!stop||Math.hypot(stop.x-x,stop.z-z)>8)return;
    let best,score=Infinity;
    for(const link of network.curbs){
      const lane=station(link,ground,'bus',0),{ux,uz,seg}=link;
      const along=(stop.x-lane.x)*ux+(stop.z-lane.z)*uz;
      const across=((stop.z-lane.z)*ux-(stop.x-lane.x)*uz)*(seg.road.left?-1:1);
      const over=Math.max(0,Math.abs(along)-Math.hypot(seg[2],seg[3])*.5);
      if(over>24||across< -2||across>12||ux*stop.ux+uz*stop.uz<.94||Math.abs(lane.y-ground(stop.x,stop.z))>2)continue;
      // Join a real downstream segment. Extending from the segment
      // beside the stop after a synthetic 14 m lead-in doubles back.
      if(along> -6)continue;
      const rank=Math.abs(along+14)+Math.abs(across-3.1)*2;
      if(rank>=score)continue;
      score=rank;best={link,lane,along,across};
    }
    if(!best)return;
    const {link,lane,along,across}=best,{ux,uz}=link;
    const offset=(across-3.1)*(link.seg.road.left?-1:1);
    const u=lane.x+ux*along-uz*offset,v=lane.z+uz*along+ux*offset;
    if(moving.some(c=>Math.hypot(c.x-u,c.z-v)<12))return;
    const path=[-5,5].map(d=>({link,x:u+d*ux,z:v+d*uz,y:ground(u+d*ux,v+d*uz)+.085,at:d+5}));
    // Leave the signed bay along the curb before merging into traffic.
    path.push({...lane,at:10+Math.hypot(lane.x-path[1].x,lane.z-path[1].z)});
    const road=link.seg.road;
    const car={type:'bus',passenger:true,lane:0,factor:.8,speedCap:Infinity,speed:0,pace:0,at:5,
      x:u,z:v,y:ground(u,v)+.085,ux,uz,path,age:0,phase:0,holdUntil:clock+45+departureDelay(),lastStop:{x:u,z:v},
      carrier:busStyle('bus',road.region,road.left),paint:finishes[0]};
    extend(car,network,ground);

    moving.push(car);servedCurb=true;
  }
  let patrolAt=4;
  function enter(x,z,dispatchLink){
    const patrol=!!dispatchLink;
    const local=!moving.some(c=>!c.path[1].link.seg.road.fast&&(c.x-x)**2+(c.z-z)**2<72**2);
    // Use an existing traffic slot for a bus approaching the closest
    // waiting area. Preserve the usual cap, spacing and road permissions.
    const pole=service.poles.reduce((best,p)=>!best||p.d<best.d?p:best,null)?.p;
    // Match the actual curb lane, including on wide divided streets.
    // A nearby rider can flag down a bus even without a stop in map data.
    let approach,score=Infinity;
    if(!moving.some(c=>c.passenger&&(c.rider||Math.hypot(c.x-x,c.z-z)<78))){
      for(const link of network.nearby){
        const seg=link.seg,road=seg.road;
        if(road.ramp||road.freeway||seg.deck||seg[7]||!permitted('bus',road,seg[4]))continue;
        const lane=station(link,ground,'bus',0);
        const target=pole&&Math.hypot(pole.x-x,pole.z-z)<5?pole:{x,z};
        const dx=target.x-lane.x,dz=target.z-lane.z;
        const along=dx*link.ux+dz*link.uz;
        const lateral=(dz*link.ux-dx*link.uz)*(road.left?-1:1);
        if(along<24||lateral<1.4||lateral>6.8)continue;
        if(moving.some(c=>(c.x-lane.x)**2+(c.z-lane.z)**2<19**2))continue;
        const rank=Math.abs(lateral-2.7)+along*.035;
        if(rank<score){approach=link;score=rank}
      }
    }
    for(let i=0;i<12;i++){
      if(patrol&&i)return;
      const link=dispatchLink||i===0&&approach||network.pick(local&&i<8);
      const [u,v,,,w]=link.seg,dx=x-u,dz=z-v,d2=dx*dx+dz*dz;
      const close=patrol||link===approach||local&&!link.seg.road.fast;
      if(d2>(radius-5)**2||d2<(close?26:44)**2||dx*link.ux+dz*link.uz<(close?5:12))continue;
      if(moving.some(other=>(other.x-u)**2+(other.z-v)**2<19**2))continue;
      const road=link.seg.road;
      const serve=link===approach||service.poles.length&&!road.fast&&!road.ramp&&w>=6&&permitted('bus',road,w)&&
        !moving.some(c=>c.passenger)&&service.poles.some(({p})=>
          Math.abs((p.x-u)*link.uz-(p.z-v)*link.ux)<8);
      const stock=patrol?'police':serve?(road.region?.area==='London'||road.region?.code==='HK'?'doubleDecker':'bus'):
        vehicleType(road,w,link.slot);
      const type=stock===1&&Math.random()<.06?18:stock;
      const available=laneCount(road,w);
      const lane=road.fast&&road.oneway&&!road.ramp&&styles[type][0]<4?
        Math.floor(Math.random()*available):0;
      const factor=(.86+Math.random()*.14)*(styles[type][0]>4?.85:1);
      const speedCap=type==='bicycle'?3.6+Math.random()*2.2:Infinity;
      const speed=Math.min(speedCap,network.quiet?4:road.cruise*factor);
      const car={type,passenger:passengerTypes.has(type),lane,factor,speedCap,speed,pace:speed*.8,at:2,x:u,z:v,
        path:[station(link,ground,type,lane)],age:0};
      if(type===18)car.seats=Math.random()<.35?[0,1]:[0];
      if(type==='police')car.target=service.dispatch;
      extend(car,network,ground);
      if(car.path.at(-1).at<21)continue;
      const region=link.seg.road.region;
      const taxi=type===2||type===11?region?.taxi:null;
      car.carrier=car.passenger?busStyle(type,region,road.left):taxi==='NY'||taxi==='HK'?taxi:carrier(type,region?.code,link.slot.hour);
      const palette=Math.random()<.8?finishes:paint;
      car.paint=car.type===5?finishes[0]:taxiPaint[taxi]||registeredPaint(region,type)||
        palette[Math.floor(Math.random()*palette.length)];
      car.phase=Math.random()*6.28;
      car.ux=link.ux;car.uz=link.uz;car.y=car.path[0].y;
      moving.push(car);
      return true;
    }
  }
  function update(x,z,blocks,generation,paused,quiet){
    liveBlocks=blocks;
    const now=performance.now()*.001,dt=last?Math.min(.12,now-last):0;
    last=now;
    if(paused)return;
    clock+=dt;
    const moved=(cx-x)**2+(cz-z)**2;
    // Coalesce tile churn when frames are busy. A fast move must still
    // refresh the local network, and a teleport cannot use the old roads.
    if(moved>70**2||clock>=check&&(generation!==version||network?.period!==densityPeriod()||network?.quiet!==quiet||moved>26**2)){
      const empty=!network?.target;
      network=lanes(blocks,x,z,quiet,quiet||!frame?null:densityWindow(frame,x,z));
      // Keep lane indexing and first-time model construction off the same frame.
      if(empty&&network.target)spawn=clock+.01;
      else spawn=Math.max(spawn,clock+.01);
      lights.rebuild(blocks,x,z,retention+60);
      check=clock+(network.target&&busyFrames()?1.15:.62);version=generation;cx=x;cz=z;
    }
    if(!network)return;
    lights.update();
    // Reserve a traffic slot for a marked unit. Reinforcements enter from
    // separate legal lane approaches, never inside the player's immediate view.
    const dispatch=service.dispatch;
    const patrols=moving.filter(c=>c.type==='police'&&!c.hit);
    const wanted=dispatch?Math.min(4,2+Math.floor(dispatch.age/3)):1;
    const due=dispatch?dispatch.age<14:clock>=patrolAt;
    if(due&&patrols.length<wanted&&moving.length<limit&&clock>=spawn){
      let pick,best=-Infinity;
      for(const link of network.nearby.concat(network.curbs)){
        const [u,v,,,w]=link.seg,dx=x-u,dz=z-v,d=Math.hypot(dx,dz);
        if(d<32||d>92||!permitted('police',link.seg.road,w)||link.seg.deck||
           moving.some(c=>(c.x-u)**2+(c.z-v)**2<20**2))continue;
        const toward=(dx*link.ux+dz*link.uz)/d;
        if(toward<.38)continue;
        const separation=patrols.reduce((n,c)=>Math.min(n,Math.hypot(c.x-u,c.z-v)),90);
        if(separation<32)continue;
        const score=toward*30+separation*.55-d*.25+Math.random()*6;
        if(score>best){best=score;pick=link}
      }
      if(pick&&enter(x,z,pick)){
        patrolAt=clock+24+Math.random()*18;
        spawn=clock+.8;
      }
    }
    if(moving.length<limit&&network.curbs.length)waitingBus(x,z);
    if(network.target&&clock>=spawn){
      const busy=busyFrames();
      spawn=clock+(network.quiet?1.8:busy?.68:.24)+Math.random()**2*(network.quiet?7:.86);
      if(moving.length<Math.min(network.target,busy?Math.ceil(limit*.6):limit-(dispatch?4-patrols.length:1)))enter(x,z);
    }
    // Only one transparent bus interior is needed at a time. Prefer the
    // occupied vehicle, otherwise expose the nearest stopped doorway.
    let openBus,nearest=12*12;
    for(const c of moving)if(c.passenger){
      if(c.occupied){openBus=c;break}
      const d=(c.x-x)**2+(c.z-z)**2;
      if(d<nearest&&!c.hit&&c.pace<.1&&clock<c.holdUntil){nearest=d;openBus=c}
    }
    glazing.hide();people.begin();
    if(rims)rims.count=shades.count=0;
    for(const m of batches.values())m.count=0;
    for(let i=moving.length-1;i>=0;i--){
      const car=moving[i],{path}=car;
      // Headway only concerns other vehicles on this level.
      // The rear axle retains earlier stations. Choose the segment under
      // the centre for speed and control eligibility at portals and decks.
      let centre=0;
      while(centre+1<path.length&&path[centre].at+path[centre+1].at<=2*car.at)centre++;
      const road=path[centre].link.seg;
      car.speed=Math.min(car.speedCap,network.quiet?4:road.road.cruise*car.factor);
      if(car.type==='police'){
        car.target=dispatch;
        if(dispatch)car.speed=Math.min(34,Math.max(16,car.speed*1.7));
      }
      let pace=car.speed*(.97+.03*Math.sin(car.phase+car.age*.64));
      // Begin braking ahead of a slower ramp or surface street.
      if(road.road.fast)for(let j=centre+1;j<path.length;j++){
        const next=path[j].link.seg.road.cruise*car.factor;
        if(next<pace)pace=Math.min(pace,Math.sqrt(next*next+8*(path[j].at-car.at)));
      }
      const bumper=styles[car.type][0]+.75;
      let room=road.deck||road[7]||road.road.ramp||road.road.freeway?Infinity:
        Math.min(lights.clearance(car,bumper),stopRoom(car,network.stops,dt,bumper));
      if(car.type==='police'&&dispatch?.stopping&&Math.abs(dispatch.y-car.y)<2){
        const gap=Math.hypot(dispatch.x-car.x,dispatch.z-car.z);
        if(gap<18)room=Math.min(room,Math.max(0,gap-5.5));
      }
      if(service.crossings?.length&&!road.deck&&!road[7]&&!road.road.freeway){
        for(const p of service.crossings){
          const dx=p.x-car.x,dz=p.z-car.z,ahead=dx*car.ux+dz*car.uz;
          if(ahead<10||ahead>90||Math.abs(dx*car.uz-dz*car.ux)>p.width+2||
             Math.abs(p.u*car.ux+p.v*car.uz)<.78)continue;
          // Let traffic already past the gate clear the tracks.
          if(ahead>bumper+p.setback-1)room=Math.min(room,Math.max(0,ahead-bumper-p.setback-1));
        }
      }
      for(const other of moving){
        if(car===other||!!car.inBore!==!!other.inBore||Math.abs(car.y-other.y)>2.5)continue;
        const u=other.x-car.x,v=other.z-car.z,ahead=u*car.ux+v*car.uz;
        const clearance=styles[car.type][1]+styles[other.type][1]+.16;
        if(ahead<=0||ahead>(road.road.fast?85:32)||Math.abs(u*car.uz-v*car.ux)>clearance)continue;
        if(car.ux*other.ux+car.uz*other.uz>.7){
          const gap=Math.max(0,ahead-styles[car.type][0]-styles[other.type][0]-.75);
          room=Math.min(room,gap);pace=Math.min(pace,gap*1.35);
        }
      }
      if(car.passenger){
        room=Math.min(room,passengerRoom(car,x,z,road));
        // A pedestrian in the bus lane is ahead of the bumper, not a
        // roadside stop to align with the middle of the vehicle.
        const walker=service.walker;
        if(!car.rider&&walker&&!!car.inBore===!!service.walkTunnel&&Math.abs(walker.y-car.y)<1.3){
          const dx=walker.x-car.x,dz=walker.z-car.z;
          const ahead=dx*car.ux+dz*car.uz,across=dx*car.uz-dz*car.ux;
          if(ahead>0&&Math.abs(across)<styles[car.type][1]+.46)
            room=Math.min(room,Math.max(0,ahead-bumper));
        }
      }
      if(clock<car.yieldUntil)pace=0;
      // Brake at 4 m/s², reserving a frame of travel on slow devices.
      // Clamp late stops when a newly streamed light appears in front.
      if(room<Infinity)pace=Math.min(pace,Math.max(0,Math.sqrt(8*room+16*dt*dt)-4*dt));
      const before=car.pace;
      car.pace+=Math.max(-7*dt,Math.min(2.4*dt,pace-car.pace));
      if(dt*car.pace>room)car.pace=room/dt;
      // A streamed road can end while its next section is loading. Brake
      // and wait at the endpoint instead of deleting traffic beside a player.
      const end=path.at(-1).at-car.at;
      if(car.stop===network.id){
        car.pace=Math.min(car.pace,Math.sqrt(8*Math.max(0,end-1.5)));
      }
      car.age+=dt;car.at+=Math.min(dt*car.pace,Math.max(0,end-1.5));
      const halfBase=typeof car.type==='number'?styles[car.type][0]-axleInset(car.type):styles[car.type][0]*.59;
      while(path.length>2&&path[1].at<car.at-Math.max(2,halfBase))path.shift();
      extend(car,network,ground);
      const left=path.at(-1).at-car.at;
      const axle=Math.min(car.at,Math.max(.5,left),halfBase);
      const rear=sample(path,car.at-axle,a,blocks,ground),front=sample(path,car.at+axle,b,blocks,ground);
      car.inBore=!!(rear?.[7]?.tunnel||front?.[7]?.tunnel);
      pose.position.lerpVectors(a,b,.5);
      car.prevX=car.x;car.prevZ=car.z;car.prevUX=car.ux;car.prevUZ=car.uz;
      car.x=pose.position.x;car.y=pose.position.y;car.z=pose.position.z;
      const d=Math.hypot(car.x-x,car.z-z);
      // A red light, leader, yield or boarding dwell is not a broken route.
      car.wait=left<1.6&&room>.5&&pace>.2?(car.wait||0)+dt:0;
      if(car.wait>=1.2&&car.age>=(car.retryAt||0)){
        car.stop=null;car.retryAt=car.age+3;
      }
      const retire=car.rider?1:Math.max(0,((d<38?26:12)-car.wait)/2);
      car.fade=Math.min(1,(car.age-(car.supportedSince||0))/1.3,(retention-d)/27,retire);
      if(!car.rider&&(retire<=0||d>=retention)){car.gone=true;moving.splice(i,1);continue}
      if(!car.rider&&!car.occupied&&(!rear||!front||Math.abs(b.y-a.y)>1+axle*.85)){
        // The patch is pending, retired, or only one end of a refitted
        // bridge has arrived. Suppress occupants and contacts together.
        car.fade=0;car.supportedSince=car.age;continue;
      }
      const dx=b.x-a.x,dz=b.z-a.z,wheelbase=Math.hypot(dx,dz)||1;
      car.ux=dx/wheelbase;car.uz=dz/wheelbase;
      pose.rotation.set(-Math.atan2(b.y-a.y,wheelbase),Math.atan2(dx,dz),0,'YXZ');
      if(car.bump>0){
        car.bump=Math.max(0,car.bump-1.8*dt);
        const swing=Math.sin(19*car.bump)*car.bump;
        pose.rotation.z+=swing*.19;pose.position.y+=Math.abs(swing)*.22;
      }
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
      if(!people.show(car,pose,d,dt))continue;
      let variant=car.carrier;
      if(car.passenger){
        if(!car.rotation)car.rotation=new T.Quaternion();
        car.rotation.copy(pose.quaternion);
        if(car.occupied||car===openBus&&car.pace<.1){
          const doors=!car.occupied||!!car.doorsOpen;
          glazing.show(car,pose.matrix,doors);
          variant=(doors?'doors:':'inside:')+variant;
        }
      }
      const mesh=batch(car.type,variant),paint=car.paint;
      const fade=car.rider?1:car.fade;
      mesh.geometry.attributes.livery.setXYZW(mesh.count,paint.r,paint.g,paint.b,car.pace<.3||car.pace<before-dt*.8?-fade:fade);
      mesh.setMatrixAt(mesh.count++,pose.matrix);
      if(typeof car.type==='number')wheels(car,fade,dt);
    }
    people.end();
    if(rims){
      shades.visible=!!shades.count;
      if(shades.visible){shades.instanceMatrix.needsUpdate=true;shades.geometry.attributes.opacityScale.needsUpdate=true}
      rims.visible=!!rims.count;
      if(rims.visible){rims.instanceMatrix.needsUpdate=true;rims.geometry.attributes.livery.needsUpdate=true}
    }
    for(const m of batches.values()){
      m.visible=!!m.count;
      if(!m.visible)continue;
      m.instanceMatrix.needsUpdate=true;m.geometry.attributes.livery.needsUpdate=true;
    }
  }
  function reset(){
    races.clear();liveBlocks=null;
    servedCurb=false;service.walker=service.curb=null;service.poles=[];service.rail=[];lights.reset();glazing.dispose();people.dispose();
    for(const m of batches.values()){m.removeFromParent();m.dispose();m.geometry.dispose()}
    if(shades){shades.removeFromParent();shades.geometry.dispose();shades.material.dispose();shades.dispose();shades=null}
    if(rims){rims.removeFromParent();rims.geometry.dispose();rims.dispose();rims=null}
    enamel?.dispose();autoGlass?.dispose();enamel=autoGlass=null;
    panes?.dispose();panes=null;material?.dispose();material=network=null;batches.clear();moving.length=0;
    patrolAt=4;service.dispatch=null;version=-1;last=clock=check=spawn=0;
  }
  // Catch a downward crossing, including one which spans the whole roof
  // in a single frame. A normal jump reaches the running board of taller vans.
  function roof(x,z,from,to){
    if(to>=from)return;
    for(const car of moving){
      if(car.inBore||car.hit||car.fade<.58||car.rider||narrow(car.type))continue;
      const [l,w,,h]=styles[car.type];
      const dx=x-car.x,dz=z-car.z,y=car.y+h;
      if(from<y-.46||to>y||Math.abs(dx*car.uz-dz*car.ux)>w+.12||Math.abs(dx*car.ux+dz*car.uz)>l-.1)continue;
      car.rider=true;
      return car;
    }
  }
  function height(car){return car.y+styles[car.type][3]+(car.type===11?.15:car.type===2?.22:car.type===5?.28:0)}
  // Sweep the person's footprint relative to both vehicle poses. A cheap
  // broad phase keeps the rounded outline check local, even on long trucks.
  function contact(x,y,z,px=x,pz=z,r=.36,movingOnly=false,impact=false){
    let hit;
    for(let index=0;index<moving.length+service.rail.length+service.racers.length;index++){
      const car=index<moving.length?moving[index]:
        service.rail[index-moving.length]||service.racers[index-moving.length-service.rail.length];
      if(!!car.inBore!==!!service.walkTunnel||car.hit||car.rider||car.fade<.65||Math.abs(y-car.y)>(car.bounds?1.1:impact?.85:.68)||
          movingOnly&&car.pace<1.4)continue;
      const [l,w]=car.bounds||styles[car.type],dx=x-car.x,dz=z-car.z;
      if(dx*dx+dz*dz>(l+w+r+7)**2)continue;
      const u=car.ux,v=car.uz,a=dx*v-dz*u,b=dx*u+dz*v;
      const ox=px-car.prevX,oz=pz-car.prevZ;
      const a0=ox*car.prevUZ-oz*car.prevUX,b0=ox*car.prevUX+oz*car.prevUZ;
      if(Math.min(a,a0)>w+r||Math.max(a,a0)<-w-r||
         Math.min(b,b0)>l+r||Math.max(b,b0)<-l-r)continue;
      const da=a-a0,db=b-b0;
      // Bounded substeps only for candidates crossing the body this frame.
      const steps=Math.min(40,Math.max(1,Math.ceil(Math.sqrt(da*da+db*db)/.14)));
      for(let i=0;i<=steps;i++){
        const t=i/steps,across=a0+da*t,along=b0+db*t;
        const sa=across<0?-1:1,sb=along<0?-1:1;
        const gapA=Math.abs(across)-w+.16,gapB=Math.abs(along)-l+.16;
        const ca=Math.max(0,gapA),cb=Math.max(0,gapB),d=Math.sqrt(ca*ca+cb*cb);
        if(d>r+.16)continue;
        const na=sa*(d?ca/d:gapA>=gapB?1:0),nb=sb*(d?cb/d:gapA<gapB?1:0);
        const depth=r+.16-(d||Math.max(gapA,gapB))+na*(across-a)+nb*(along-b);
        if(depth<=0)break;
        const closing=-(na*da+nb*db);
        if((movingOnly||impact)&&closing<=0)break;
        if(!hit||t<hit.t||t===hit.t&&depth>hit.depth)
          hit={car,t,depth,nx:na*v+nb*u,nz:-na*u+nb*v,side:sa,front:Math.max(0,nb),closing};
        break;
      }
    }
    if(hit&&!hit.car.bounds&&!movingOnly&&!impact&&hit.front>.25)hit.car.yieldUntil=clock+.46;
    return hit;
  }
  function bumper(x,y,z){return contact(x,y,z,x,z,.32,true)?.car}
  // Mounts can also run into the flank or rear of a stopped vehicle.
  function smack(x,y,z){
    let struck;
    for(const car of moving){
      if(car.inBore||narrow(car.type)||car.hit||car.rider||car.fade<.65||Math.abs(y-car.y)>.85)continue;
      const dx=x-car.x,dz=z-car.z,[l,w]=styles[car.type];
      const across=dx*car.uz-dz*car.ux,along=dx*car.ux+dz*car.uz;
      if(Math.abs(across)>w+.62||Math.abs(along)>l+.62){
        car.struck=false;
        continue;
      }
      if(car.struck)continue;
      car.struck=true;struck??=car;
      const side=across>0?-1:1,back=-2*along/(l+.62);
      car.hit={start:clock,side,x:side*3.6*car.uz+back*car.ux,z:-side*3.6*car.ux+back*car.uz};
    }
    return struck;
  }
  // Only called when the isolated guest performance readout refreshes.
  function fleetSummary(){
    const region=moving[0]?.path[1].link.seg.road.region;
    if(!region)return '';
    const names=[];
    for(const m of batches.values())if(m.count)names.push(m.name);
    return [region.district||region.code,region.area,region.fleetName,names.join(', ')].filter(Boolean).join(' · ');
  }
  // Separating axes of both oriented footprints. Guest inspection only.
  function railOverlap(body){
    const {x,z,y,ux:u,uz:v,bounds:[l,w]}=body;
    for(const car of moving){
      const dx=car.x-x,dz=car.z-z;
      if(dx*dx+dz*dz>625||car.fade<.5||car.y>y+5.6||height(car)<y)continue;
      const [a,b]=styles[car.type],m=car.ux,n=car.uz;
      const c=Math.abs(u*m+v*n),s=Math.abs(u*n-v*m);
      if(Math.abs(dx*u+dz*v)<l+a*c+b*s&&Math.abs(dx*v-dz*u)<w+a*s+b*c&&
        Math.abs(dx*m+dz*n)<a+l*c+w*s&&Math.abs(dx*n-dz*m)<b+l*s+w*c)return car;
    }
  }
  return {update,reset,roof,height,bumper,contact,smack,fleetSummary,railOverlap,service,
    raceFrame(p,x,y,z,dt){return races.update(p,x,y,z,dt,liveBlocks,clock)},
    hold(car,seconds){car.holdUntil=clock+seconds},
    stopped(car){return car.pace<.1&&(!car.path[1].link.seg.road.fast||car.wait>0||clock<car.holdUntil)}};
}
