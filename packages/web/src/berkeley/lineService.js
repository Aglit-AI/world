import * as T from 'three';
import {lines as muni} from '../worlds/earth/streets/railPaths.js';
import {caltrainFeed} from './caltrainFeed.js';
import {departures,boardMenu,profile,trainName,scheduled} from './caltrain.js';
import {t,locale} from '../i18n.js';
const lines={...muni,CT:caltrainFeed};
import {guideway,routeFor} from './metroService.js';
import {trainFade} from '../worlds/earth/streets/railway.js';
import {saloon} from './saloon.js';

const names={PH:'Powell–Hyde Cable Car',PM:'Powell–Mason Cable Car',CA:'California Cable Car',
  F:'F Market & Wharves',CT:'Caltrain'};
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

// Surveyed double track south of 22nd Street. West rail southbound,
// east rail northbound. OpenFreeMap / © OpenStreetMap contributors.
// Blend into the passenger shape over 70 m at both ends of the survey.
const sfRails=[
  [37.75608, -122.3924118, -122.3923664],
  [37.75584, -122.3924185, -122.3923772],
  [37.75568, -122.3924275, -122.3923848],
  [37.75552, -122.3924365, -122.3923967],
  [37.75472, -122.3925014, -122.3924579],
  [37.74968, -122.3931972, -122.3931497],
  [37.74872, -122.3933282, -122.3932846],
  [37.74728, -122.3935334, -122.3934846],
  [37.74584, -122.3937298, -122.3936834],
  [37.74176, -122.3943012, -122.3942471],
  [37.73632, -122.3950494, -122.3950008],
  [37.73528, -122.3951939, -122.3951464],
  [37.73024, -122.3958929, -122.3958494],
  [37.72584, -122.3965016, -122.3964527],
  [37.72504, -122.396644, -122.3965994],
  [37.7248, -122.3966976, -122.396649],
  [37.72432, -122.3968072, -122.3967621],
  [37.72376, -122.396966, -122.3969163],
  [37.7236, -122.3970171, -122.3969687],
  [37.72336, -122.3970954, -122.3970483],
  [37.72272, -122.3973191, -122.3972766],
  [37.72112, -122.3978937, -122.3978477],
  [37.71648, -122.3995798, -122.3995283]
];
function runningLon(lat,lon,direction){
  if(lat>sfRails[0][0]||lat<sfRails.at(-1)[0]||lon< -122.41||lon> -122.38)return lon;
  const col=direction===1?1:2;
  for(let i=1;i<sfRails.length;i++){
    const a=sfRails[i-1],b=sfRails[i];
    if(lat<b[0])continue;
    const target=T.MathUtils.lerp(a[col],b[col],(a[0]-lat)/(a[0]-b[0]));
    const edge=Math.min(sfRails[0][0]-lat,lat-sfRails.at(-1)[0]);
    return T.MathUtils.lerp(lon,target,T.MathUtils.smoothstep(edge,0,.00063));
  }
  return lon;
}

// Keep distance in the feed's fixed metric frame so a map rebase never
// changes the next station. Project into the live frame only when drawing.
function timetable({path,stops,trips,direction,kind}){
  const metres=[0];
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,d]=path[i];
    metres.push(metres[i-1]+111319.49*Math.hypot(c-a,(d-b)*Math.cos(a*Math.PI/180)));
  }
  const stations=stops.map(([i,name,under=0])=>({name,under,s:metres[i],loc:path[i]}));
  function sample(s,frame,out){
    let lo=0,hi=metres.length-1;
    while(hi>lo+1){
      const i=(lo+hi)>>1;
      if(metres[i]<=s)lo=i;else hi=i;
    }
    const f=(s-metres[lo])/(metres[hi]-metres[lo]||1);
    const a=path[lo],b=path[hi];
    const lat=a[0]+(b[0]-a[0])*f,lon=a[1]+(b[1]-a[1])*f;
    const [x,z]=frame.position(lat,trips?runningLon(lat,lon,direction):lon);
    return out.set(x,0,z);
  }
  // The SF and Gilroy stop coordinates are at the end of the track.
  // Stop with the outermost vehicle inside the buffers.
  if(trips)for(const p of [stations[0],stations.at(-1)]){
    if(p.name==='San Francisco')p.s+=p===stations[0]?90:-90;
    if(p.name==='Gilroy')p.s+=p===stations[0]?85:-85;
  }
  // North and south extents of the four SF bores, from OpenFreeMap
  // rail tunnels (© OpenStreetMap contributors), including portal margins.
  const bores=[];
  if(trips){
    function atLatitude(lat){
      for(let i=1;i<path.length;i++){
        const [a,u]=path[i-1],[b,v]=path[i];
        if(a===b||u< -122.42||u> -122.38||(a-lat)*(b-lat)>0)continue;
        return metres[i-1]+(metres[i]-metres[i-1])*(lat-a)/(b-a);
      }
    }
    for(const [north,south] of [[37.763511,37.75836],[37.754846,37.751689],
      [37.736793,37.730152],[37.721256,37.711706]]){
      const a=atLatitude(north),b=atLatitude(south);
      if(a!=null&&b!=null)bores.push([Math.min(a,b),Math.max(a,b)]);
    }
  }
  return {stations,sample,trips,direction,kind,bores};
}

export function lineService(scene,ground,frame,local){
  let id,train,run,index,position,speed,remaining,turn,paused=false,aboard=false;
  let last=0,scan=0,clock=0,rebasing=false;
  const bodies=[],front=new T.Vector3(),back=new T.Vector3(),centre=new T.Vector3();
  const routes=Object.fromEntries(Object.entries(lines).map(([k,v])=>[k,v.map(timetable)]));
  let journey,board,leg,waiting,riderCar=0,holdUntil=0;
  const heavy=()=>id==='CT';
  let metro,track,stopBoards,retiring,vacated,crossings;
  function fadeOut(delay=0){
    if(retiring)retiring.train.userData.dispose();
    retiring={train,start:clock+delay};
    train=null;
  }
  const current=()=>metro?metro.route:routes[id][run];
  const title=()=>metro?metro.model.name:names[id];
  const next=()=>current().stations[index+1];
  function clear(){
    crossings?.dispose();crossings=null;
    if(lining){
      lining.removeFromParent();lining.geometry.dispose();lining.material.dispose();lining=null;
    }
    track?.dispose();track=metro=null;
    journey=board=leg=waiting=null;holdUntil=0;
    restTrain=gradeTrain=null;train?.userData.dispose();train=id=null;bodies.length=0;turn=null;
  }
  // Index only nearby pieces of the passenger paths, once per projection.
  // A GTFS centreline can diverge from the vector tile's drawn rail.
  const corridor=new Map();
  let gridX,gridZ,gridScale,lastService;
  function clearTrack(x,z,radius,caltrainOnly=false){
    if(gridX!==frame.ox||gridZ!==frame.oz||gridScale!==frame.span){
      gridX=frame.ox;gridZ=frame.oz;gridScale=frame.span;corridor.clear();
      const [lat,lon]=frame.coords(0,0);
      if(lat>36.85&&lat<38.2&&lon> -122.8&&lon< -121.4){
        const seen=new Set();
        for(const runs of Object.values(lines))for(const {path,shape,direction} of runs){
          let [a,b]=frame.position(...path[0]);
          for(let i=1;i<path.length;i++){
            const [lat,lon]=path[i];
            const [u,v]=frame.position(lat,shape?runningLon(lat,lon,direction):lon),dx=u-a,dz=v-b;
            if(shape){
              const key=[a,b,u,v].map(Math.round).join(',');
              if(seen.has(key)){a=u;b=v;continue}
              seen.add(key);
            }
            const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/32));
            for(let j=0;j<n;j++){
              const m=a+dx*(j+.5)/n,h=b+dz*(j+.5)/n;
              if(Math.abs(m)>13000||Math.abs(h)>13000)continue;
              const key=Math.floor(m/32)*2048+Math.floor(h/32);
              if(!corridor.has(key))corridor.set(key,[]);
              corridor.get(key).push([a+j*dx/n,b+j*dz/n,dx/n,dz/n,!!shape]);
            }
            a=u;b=v;
          }
        }
      }
    }
    if(!corridor.size)return true;
    const i=Math.floor(x/32),j=Math.floor(z/32),clearance=2.15+Math.min(radius,5);
    for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
      const spans=corridor.get(a*2048+b);
      if(!spans)continue;
      for(const [u,v,dx,dz,ct] of spans){
        if(caltrainOnly&&!ct)continue;
        const t=T.MathUtils.clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1),0,1);
        if((x-u-t*dx)**2+(z-v-t*dz)**2<clearance**2)return false;
      }
    }
    return true;
  }
  // Reserve the timetable corridor even outside a station's boarding radius.
  local.reservedTrack=(x,z)=>!clearTrack(x,z,5,true);
  // Test actual building edges, including long walls with both corners
  // outside the train envelope. Leave elevated structures and authored sites.
  function onTrack(h,inside){
    if(h.lift>5.5||h.authored||h.campusArt||!h.rim?.[0]?.length)return false;
    if(gridX!==frame.ox||gridZ!==frame.oz||gridScale!==frame.span)clearTrack(h.x,h.z,0);
    if(!corridor.size)return false;
    const ring=h.rim[0];
    let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
    for(const [x,z] of ring){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,z);b=Math.max(b,z)}
    const gap=2.25;
    if(r-l>1400||b-t>1400)return false;
    for(let i=Math.floor((l-19)/32);i<=Math.floor((r+19)/32);i++)
    for(let j=Math.floor((t-19)/32);j<=Math.floor((b+19)/32);j++){
      const spans=corridor.get(i*2048+j);
      if(!spans)continue;
      for(const [x,z,dx,dz,ct] of spans){
        if(!ct||x+dx/2<l-19||x+dx/2>r+19||z+dz/2<t-19||z+dz/2>b+19)continue;
        const len=Math.hypot(dx,dz);
        if(!len)continue;
        if(inside(x,z,ring)&&!h.rim.slice(1).some(hole=>inside(x,z,hole)))return true;
        // Clip each edge against the oriented rectangle swept by this span.
        let u,v;
        for(let k=0;k<=ring.length;k++){
          const [a,c]=ring[k%ring.length],p=((a-x)*dx+(c-z)*dz)/len,q=((a-x)*dz-(c-z)*dx)/len;
          if(k){
            const du=p-u,dv=q-v;
            let lo=0,hi=1;
            if(du){lo=Math.max(lo,((du>0?-.25:len+.25)-u)/du);hi=Math.min(hi,((du>0?len+.25:-.25)-u)/du)}
            else if(u<-.25||u>len+.25)lo=2;
            if(lo<=hi&&Math.min(v+dv*lo,v+dv*hi)<=gap&&Math.max(v+dv*lo,v+dv*hi)>=-gap)return true;
          }
          u=p;v=q;
        }
      }
    }
    return false;
  }
  // Include local stations skipped by a limited or express service.
  const stops=new Map();
  for(const route of routes.CT)for(const stop of route.stations)stops.set(stop.name,stop.loc);
  function nearby(x,z,radius){
    let name;
    for(const [station,loc] of stops){
      const [a,b]=frame.position(...loc),d=Math.hypot(a-x,b-z);
      if(d<radius){name=station;radius=d}
    }
    return name;
  }
  function prepare(item){
    journey=item;leg=null;holdUntil=0;
    run=item.r;index=item.i;position=item.route.stations[index].s;
    speed=0;remaining=(item.at-Date.now())/1000;
    if(index>0&&remaining>18){index--;position=item.route.stations[index].s}
    train?.userData.dispose();bodies.length=0;
    train=saloon('CT','Caltrain '+item.number,item.kind===4,null,item.number+'  '+item.route.stations.at(-1).name);
    scene.add(train);
    crossings??=crossingSignals(scene,frame,ground,current());
  }
  // Caltrain fare zones and estimated sign locations derived from mapped
  // platform edges and railway centre lines (OpenFreeMap, © OpenStreetMap
  // contributors, ODbL). No invented platform at a missing or narrow edge.
  const wayfinding={
    "San Francisco":["1",[[37.7762121,-122.394677,-2.178],[37.7764834,-122.3950596,0.781],[37.7760001,-122.3949441,-2.356],[37.7762747,-122.395326,0.781],[37.7757905,-122.3952093,-2.356],[37.7760659,-122.3955923,0.781],[37.776265,-122.3947833,0.784],[37.7754666,-122.3965384,0.784],[37.7756759,-122.3962728,0.784],[37.7757632,-122.3956059,0.785],[37.7758851,-122.3960071,0.784],[37.7755536,-122.3958711,0.785]]],
    "22nd Street":["1",[[37.7578157,-122.392497,1.636],[37.7580061,-122.3923791,-1.508],[37.7574395,-122.3924696,1.609],[37.7572518,-122.392335,-1.544],[37.7566591,-122.3923149,-1.544],[37.7569554,-122.3923249,-1.544],[37.7565781,-122.3924439,1.554],[37.7577102,-122.3923557,-1.508],[37.7571433,-122.3924555,1.609]]],
    "Bayshore":["1",[[37.708584,-122.401956,1.567],[37.7082876,-122.4019572,1.567],[37.7079911,-122.4019585,1.567],[37.7085181,-122.401713,-1.571],[37.7076947,-122.4019598,1.567],[37.7082217,-122.4017132,-1.571],[37.7079252,-122.4017134,-1.571],[37.7076288,-122.4017136,-1.571],[37.7073983,-122.4019611,1.567],[37.7073323,-122.4017138,-1.571]]],
    "South San Francisco":["1",[[37.6553539,-122.4056152,-2.221],[37.6555899,-122.4053886,-2.221],[37.6551179,-122.4058418,-2.221],[37.6542552,-122.4066142,0.943],[37.6548819,-122.4060683,-2.221],[37.6557798,-122.4051529,0.918],[37.6546459,-122.4062949,-2.221],[37.6555229,-122.4054012,0.918],[37.6552875,-122.4056288,0.918],[37.6550521,-122.4058564,0.918],[37.6544098,-122.4065215,-2.221],[37.6548167,-122.4060839,0.918]]],
    "San Bruno":["1",[[37.6302135,-122.4115701,1.99],[37.6304843,-122.4117224,1.99],[37.6299428,-122.4114177,1.99],[37.6310208,-122.411879,-1.137],[37.629453,-122.411133,1.998],[37.6307544,-122.4118763,1.995],[37.6307515,-122.4117224,-1.142],[37.6304818,-122.4115669,-1.143],[37.630212,-122.4114118,-1.143],[37.6299422,-122.4112566,-1.143],[37.6296728,-122.4111007,-1.139]]],
    "Millbrae":["2",[[37.6003993,-122.3873988,2.25],[37.5991858,-122.3859598,-0.785],[37.6006297,-122.3876342,2.252],[37.5993097,-122.3862892,2.211],[37.6001698,-122.3871637,2.252],[37.5999395,-122.386928,2.252],[37.5994209,-122.3862204,-0.893],[37.5996517,-122.3864551,-0.893],[37.5998826,-122.3866899,-0.893],[37.5997092,-122.3866924,2.252],[37.6001134,-122.3869246,-0.893],[37.597681,-122.3844118,-0.906]]],
    "Broadway":["2",[[37.5875269,-122.3626777,2.655],[37.5873882,-122.362347,2.655],[37.5872496,-122.3620164,2.655],[37.5871109,-122.3616857,2.655],[37.5869722,-122.3613551,2.655]]],
    "Burlingame":["2",[[37.5801363,-122.3450951,2.642],[37.5802116,-122.3449549,-0.487],[37.5800727,-122.3446244,-0.487],[37.5793645,-122.3432632,2.658],[37.5799339,-122.3442939,-0.487],[37.5795024,-122.3435943,2.658],[37.5799943,-122.3447668,2.642],[37.5797824,-122.3439332,-0.492],[37.5794654,-122.343183,-0.493],[37.5796395,-122.3439258,2.662],[37.5796061,-122.3435123,-0.491]]],
    "San Mateo":["2",[[37.567721,-122.3235293,2.283],[37.5679453,-122.3237737,2.283],[37.5681697,-122.3240182,2.283],[37.568394,-122.3242626,2.283],[37.5681073,-122.3237583,-0.862],[37.5678822,-122.3235149,-0.862],[37.5686184,-122.3245071,2.283],[37.5683324,-122.3240017,-0.862],[37.5685574,-122.3242451,-0.862],[37.5688427,-122.3247516,2.283],[37.5687825,-122.3244885,-0.862],[37.5690076,-122.3247319,-0.862]]],
    "Hayward Park":["2",[[37.5526341,-122.3094164,1.93],[37.5529116,-122.3095479,1.93],[37.5538734,-122.3099923,1.92],[37.5535948,-122.3098644,1.92],[37.5533163,-122.3097366,1.92],[37.5528936,-122.3093412,-1.217],[37.5526155,-122.3092116,-1.217],[37.5531717,-122.3094708,-1.217],[37.5534497,-122.3096005,-1.217],[37.5537278,-122.3097301,-1.217]]],
    "Hillsdale":["2",[[37.5424241,-122.3016672,-0.992],[37.5420636,-122.3012862,2.163],[37.5423096,-122.301495,2.163],[37.5425555,-122.3017037,2.161],[37.5418177,-122.3010774,2.163],[37.5421769,-122.3014612,-0.979],[37.5419308,-122.3012527,-0.979],[37.5416848,-122.3010442,-0.979],[37.5414387,-122.3008357,-0.979],[37.5410363,-122.3004942,-0.978],[37.5415718,-122.3008686,2.163],[37.5411014,-122.3004723,2.149]]],
    "Belmont":["2",[[37.5207952,-122.2757205,2.325],[37.5210108,-122.2759768,2.329],[37.5208867,-122.2758842,-0.803],[37.5212256,-122.2762343,2.334],[37.5214398,-122.2764927,2.334],[37.5206735,-122.2756245,-0.803],[37.5216536,-122.2767516,2.336],[37.5214524,-122.2765638,-0.809],[37.5211033,-122.2761386,-0.822],[37.521667,-122.2768217,-0.809]]],
    "San Carlos":["2",[[37.508524,-122.2609035,2.307],[37.5083042,-122.2606527,2.307],[37.5080845,-122.2604019,2.307],[37.5078647,-122.2601511,2.307],[37.507645,-122.2599003,2.307],[37.5080524,-122.260162,-0.834],[37.5074254,-122.259649,2.312],[37.5078328,-122.259911,-0.834],[37.508272,-122.260413,-0.834],[37.5076132,-122.25966,-0.834],[37.5084916,-122.2606641,-0.834]]],
    "Redwood City":["2",[[37.4860482,-122.2319381,2.471],[37.4858639,-122.2316455,2.471],[37.4856795,-122.2313529,2.471],[37.4854952,-122.2310603,2.471],[37.4853108,-122.2307678,2.471],[37.4862325,-122.2322306,2.471],[37.4861378,-122.2318511,-0.673],[37.485953,-122.231559,-0.673],[37.4857682,-122.2312669,-0.673],[37.4855834,-122.2309747,-0.673],[37.4853986,-122.2306826,-0.673],[37.4863226,-122.2321432,-0.673]]],
    "Menlo Park":["3",[[37.4543895,-122.1817852,2.476],[37.4545726,-122.1820788,2.476],[37.4547557,-122.1823725,2.476],[37.4552438,-122.183142,2.459],[37.4549388,-122.1826662,2.476],[37.4548615,-122.1822948,-0.674],[37.4546766,-122.1820029,-0.674],[37.4550464,-122.1825866,-0.674],[37.4544917,-122.181711,-0.674],[37.4552314,-122.1828785,-0.674]]],
    "Palo Alto":["3",[[37.4428015,-122.1635759,-0.67],[37.4429856,-122.1638685,-0.67],[37.4431697,-122.1641611,-0.67],[37.4433538,-122.1644538,-0.67],[37.4435379,-122.1647464,-0.67],[37.4437221,-122.165039,-0.67],[37.4439062,-122.1653317,-0.67],[37.4433613,-122.1648085,2.47],[37.4435456,-122.1651009,2.47],[37.4431769,-122.1645161,2.47],[37.44373,-122.1653933,2.47],[37.4429925,-122.1642237,2.47]]],
    "Stanford":["3",[[37.4383816,-122.1562139,-0.675],[37.4381968,-122.1559221,-0.671],[37.4380124,-122.1556297,-0.671],[37.4385642,-122.1565082,-0.663],[37.439352,-122.1577572,-0.675],[37.4391668,-122.1574657,-0.675],[37.4388687,-122.1571977,2.471],[37.4386845,-122.1569052,2.471],[37.4389815,-122.1571743,-0.675],[37.439053,-122.1574902,2.471],[37.4385003,-122.1566127,2.471],[37.4387467,-122.1568024,-0.663]]],
    "California Avenue":["3",[[37.4291437,-122.1417683,2.471],[37.4289594,-122.141476,2.471],[37.4293749,-122.141912,-0.67],[37.4291909,-122.1416193,-0.67],[37.4290069,-122.1413266,-0.67],[37.428775,-122.1411836,2.471],[37.4288229,-122.1410339,-0.67],[37.4286389,-122.1407412,-0.67],[37.4284549,-122.1404485,-0.67],[37.4285907,-122.1408912,2.471],[37.4284064,-122.1405988,2.471]]],
    "San Antonio":["3",[[37.4073934,-122.107331,2.472],[37.4072095,-122.1070383,2.472],[37.4075773,-122.1076237,2.472],[37.4070256,-122.1067456,2.472],[37.4077612,-122.1079164,2.472],[37.4079451,-122.1082092,2.472],[37.4071205,-122.1066275,-0.671],[37.4073055,-122.1069191,-0.671],[37.4076717,-122.107501,-0.671],[37.4074905,-122.1072107,-0.671],[37.4080999,-122.1081784,-0.671],[37.4079172,-122.1078845,-0.671]]],
    "Mountain View":["3",[[37.3945212,-122.0760093,-0.465],[37.3943882,-122.0756758,-0.465],[37.3946542,-122.0763428,-0.465],[37.3942553,-122.0753424,-0.465],[37.3941223,-122.0750089,-0.465],[37.3943678,-122.0759498,2.678],[37.3942353,-122.075616,2.678],[37.3945002,-122.0762836,2.678],[37.3941028,-122.0752822,2.678],[37.3939704,-122.0749483,2.678]]],
    "Sunnyvale":["3",[[37.3792357,-122.0323859,-0.394],[37.3791219,-122.0320414,-0.394],[37.3790081,-122.0316969,-0.394],[37.3788943,-122.0313524,-0.394],[37.3787805,-122.031008,-0.394],[37.3785188,-122.0305934,2.749],[37.3786667,-122.0306635,-0.394],[37.3786321,-122.0309382,2.749],[37.3787455,-122.0312829,2.749],[37.3788588,-122.0316276,2.749]]],
    "Lawrence":["4",[[37.370677,-121.9970434,-0.053],[37.3706612,-121.9966709,-0.053],[37.3706928,-121.9974159,-0.053],[37.3706453,-121.9962985,-0.053],[37.3707086,-121.9977884,-0.053],[37.3706295,-121.995926,-0.053],[37.3704179,-121.9958098,3.098],[37.3704307,-121.9961824,3.098],[37.3705106,-121.9980793,3.081]]],
    "Santa Clara":["4",[[37.3527021,-121.9347886,-0.593],[37.3535422,-121.9364763,-0.503],[37.3531269,-121.9356019,-0.576],[37.3532973,-121.9359487,-0.535],[37.3529655,-121.935289,-0.576],[37.3532725,-121.9357787,2.583],[37.3531153,-121.9354642,2.531],[37.3535447,-121.9363611,2.673],[37.353163,-121.9361232,2.577],[37.3539004,-121.9376207,2.628],[37.3534659,-121.9367246,2.577],[37.3537467,-121.9373027,2.595]]],
    "College Park":["4",[]],
    "San Jose Diridon":["4",[[37.3290548,-121.9033759,1.633],[37.329676,-121.9027653,-1.511],[37.3287589,-121.9033529,1.633],[37.3293507,-121.9033989,1.633],[37.3296465,-121.9034219,1.633],[37.328463,-121.9033299,1.633],[37.3293801,-121.9027431,-1.511],[37.3299424,-121.9034449,1.633],[37.330583,-121.9033054,1.594],[37.3281672,-121.9033069,1.633],[37.3299719,-121.9027875,-1.511],[37.3288717,-121.9028533,1.571]]],
    "Tamien":["4",[[37.3116452,-121.8839621,-1.0],[37.3118946,-121.8841636,-1.0],[37.312144,-121.8843651,-1.0],[37.3123934,-121.8845666,-1.0],[37.3126427,-121.884768,-1.0],[37.3117094,-121.8839527,2.141],[37.3119589,-121.8841539,2.141],[37.3128921,-121.8849695,-1.0],[37.3122085,-121.884355,2.141],[37.3131415,-121.885171,-1.0],[37.312458,-121.8845562,2.141],[37.3127076,-121.8847574,2.141]]],
    "Capitol":["5",[[37.2840706,-121.8419083,-0.888],[37.2838406,-121.8416733,-0.888],[37.2843006,-121.8421434,-0.888],[37.2836106,-121.8414382,-0.888],[37.2845306,-121.8423784,-0.888],[37.2833806,-121.8412032,-0.888]]],
    "Blossom Hill":["5",[[37.2524442,-121.7975934,-0.644],[37.2522661,-121.7972957,-0.644],[37.2526224,-121.7978912,-0.644],[37.2528005,-121.7981889,-0.644],[37.2529786,-121.7984866,-0.644]]],
    "Morgan Hill":["6",[[37.1293372,-121.6502098,-0.885],[37.1295666,-121.6504453,-0.885],[37.1291079,-121.6499742,-0.885],[37.129796,-121.6506809,-0.885],[37.1300253,-121.6509164,-0.885],[37.1302548,-121.6511518,-0.887]]],
    "San Martin":["6",[[37.0866422,-121.6109209,2.016],[37.0863747,-121.610761,2.016],[37.0861071,-121.6106011,2.016],[37.0858395,-121.6104412,2.016],[37.0855718,-121.6102816,2.016],[37.085303,-121.6101248,2.016]]],
    "Gilroy":["6",[[37.0037488,-121.5664485,1.918],[37.0040276,-121.5665747,1.918],[37.0043063,-121.566701,1.918],[37.0045851,-121.5668272,1.918],[37.0048639,-121.5669535,1.918],[37.0051427,-121.5670797,1.918]]]
  };
  let nextBoardScan=0;
  function stationBoards(){
    const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=192;
    const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    const signs=new T.InstancedMesh(new T.PlaneGeometry(4.16,.78),new T.MeshBasicMaterial({map}),24);
    const posts=new T.InstancedMesh(new T.BoxGeometry(.095,2.88,.095),new T.MeshStandardMaterial({color:'#475465'}),12);
    for(const m of [signs,posts]){m.frustumCulled=false;m.count=0;scene.add(m)}
    const pose=new T.Object3D();
    let lastName;
    function update(name){
      const [zone,anchors]=wayfinding[name];
      if(lastName!==name){
        lastName=name;
        ctx.fillStyle='#17242f';ctx.fillRect(0,0,1024,192);
        ctx.fillStyle='#bd2337';ctx.fillRect(0,0,1024,62);
        ctx.fillStyle='#fff';ctx.font='bold 42px sans-serif';ctx.textAlign='left';
        ctx.fillText('Caltrain',26,47);
        ctx.textAlign='right';
        ctx.fillText((locale.startsWith('es')?'Zona ':'Zone ')+zone,996,47);
        ctx.font='bold 91px sans-serif';ctx.textAlign='center';
        ctx.fillText(name,512,162,978);map.needsUpdate=true;
      }
      let n=0;
      for(const [lat,lon,yaw] of anchors){
        const [x,z]=frame.position(lat,lon);
        if(!clearTrack(x,z,.65,true))continue;
        const y=ground(x,z);
        if(!Number.isFinite(y))continue;
        pose.rotation.set(0,yaw,0);
        pose.position.set(x,y+1.44,z);pose.updateMatrix();posts.setMatrixAt(n,pose.matrix);
        for(let side=0;side<2;side++){
          pose.position.set(x,y+2.91,z);
          pose.rotation.y=yaw+side*Math.PI;
          pose.translateZ(.06);pose.updateMatrix();signs.setMatrixAt(2*n+side,pose.matrix);
        }
        n++;
      }
      posts.count=n;signs.count=n*2;
      posts.instanceMatrix.needsUpdate=signs.instanceMatrix.needsUpdate=true;
    }
    return {update,dispose(){
      for(const m of [signs,posts]){m.removeFromParent();m.dispose();m.geometry.dispose();m.material.dispose()}
      map.dispose();
    }};
  }
  function choose(x,z){
    if(train){
      // Keep the scheduled approach alive beyond the ordinary drawing radius.
      // Otherwise the same consist gets disposed and rebuilt on every scan.
      if(journey&&index<journey.i){
        const [a,b]=frame.position(...journey.route.stations[journey.i].loc);
        if(Math.hypot(a-x,b-z)<120)return;
      }
      if(train.children.some(car=>Math.hypot(car.position.x-x,car.position.z-z)<185))return;
      fadeOut();clear();
    }
    const [lat,lon]=frame.coords(x,z);
    waiting=null;
    if(lat<36.99||lat>37.83||lon< -122.46||lon> -121.54)return;
    let pick,best=46;
    for(const [key,runs] of Object.entries(routes))for(const [r,route] of runs.entries()){
      for(let i=0;i<route.stations.length-1;i++){
        const station=route.stations[i];
        if(Math.abs(lat-station.loc[0])>.0005)continue;
        const [a,b]=frame.position(...station.loc),d=Math.hypot(a-x,b-z);
        // Alternate shared-platform departures when another train arrives.
        const rank=d+(key==='CT'?(route.kind===2||route.kind===3?3:0):lastService===key+r?2:0);
        if(rank<best){pick={key,r,i,station};best=rank}
      }
    }
    if(!pick)return;
    if(pick.key==='CT'){
      const name=pick.station.name;
      if(board?.name!==name)board=departures(routes.CT,name);
      const item=scheduled(board,v=>{
        const [a,b]=frame.position(...v.route.stations[v.i].loc);
        return Math.hypot(a-x,b-z)<55;
      });
      waiting=name;
      if(local.train&&local.heavy)local.reset();
      // The last 18 seconds are dwell. Start the approach before the
      // leading cab of the 179 m train reaches the platform.
      if(!item||item.at-Date.now()>(item.i?55000:120000))return;
      local.reset();local.paused=paused;
      id='CT';prepare(item);return;
    }
    local.reset();local.paused=paused;
    id=pick.key;run=pick.r;index=pick.i;position=pick.station.s;
    lastService=id+run;
    train=saloon(id,names[id],false,null,current().stations.at(-1).name);scene.add(train);
    speed=0;remaining=27;
  }
  function advanceCaltrain(){
    if(paused||document.hidden)return;
    const now=Date.now();
    // Re-evaluate against the wall clock on every frame, including after
    // a background tab resumes. Finish active doorway crossings first.
    if(now<holdUntil&&remaining>0)return;
    const time=(now-journey.start)/1000;
    while(next()){
      const departure=journey.times[index]*60;
      remaining=Math.max(0,departure-time);
      if(remaining>0){speed=0;return}
      const start=current().stations[index].s;
      const interval=journey.times[index+1]*60-departure;
      leg??=profile(next().s-start,interval-18,journey.kind===4);
      const elapsed=time-departure;
      if(elapsed<leg.duration){
        const [distance,v]=leg.at(elapsed);
        position=start+distance;speed=v;
        return;
      }
      position=next().s;index++;speed=0;leg=null;
      board=departures(routes.CT,current().stations[index].name);
    }
    remaining=1;
    if(!aboard){fadeOut();clear();scan=0}
  }
  function advance(dt){
    if(metro&&!next()){remaining=1;return}
    if(heavy())return advanceCaltrain();
    if(remaining>0){
      remaining=Math.max(0,remaining-dt);
      if(!remaining&&!next()){
        // Single-ended cars turn at the terminus. Double-ended stock
        // reverses traction without turning the cabin under the passenger.
        const reverse=heavy()||id==='CA';
        if(!reverse)turn={yaw:train.children[0].rotation.y,time:0};
        run=1-run;index=0;position=0;
        train.userData.writeSign(current().stations.at(-1).name);
        remaining=reverse?3:7;
      }
      return;
    }
    const left=next().s-position,limit=metro?(metro.speed||(metro.key==='V'?21:metro.key==='NY'?19:metro.key==='JY'?24:32)):id==='F'?9:4.2;
    speed=Math.min(limit,speed+dt*(metro?1.13:1.5),Math.sqrt(2.8*Math.max(0,left)));
    if(left<=speed*dt+.01){
      position=next().s;speed=0;index++;remaining=next()?(metro?17:6):16;
      if(metro?.loop&&next())train.userData.writeSign(next().name);
    }else position+=speed*dt;
  }
  // A single grade profile shared by every bogie. Sample fixed distances,
  // not the changing terrain triangles directly under individual cars.
  const railHeights=new Map(),gradePoint=new T.Vector3();
  let gradeTrain,gradeX,gradeZ,lining,liningAt,liningTrain,liningX,liningZ;
  const portal=new T.Vector3(),section=new T.Object3D(),tint=new T.Color();
  function railLevel(s){
    const route=current();
    route.sample(s,frame,gradePoint);
    for(const [a,b] of route.bores){
      if(s<a||s>b)continue;
      // Use the grade at each mouth, never the hilltop above the train.
      route.sample(a,frame,portal);
      const low=ground(portal.x,portal.z);
      route.sample(b,frame,portal);
      return T.MathUtils.lerp(low,ground(portal.x,portal.z),(s-a)/(b-a))+.32;
    }
    return ground(gradePoint.x,gradePoint.z)+.32;
  }
  function lineBores(){
    const route=current(),at=Math.floor(position/32)*32;
    if(!route.bores.some(([a,b])=>a<at+224&&b>at-224)){
      if(lining)lining.visible=false;
      return;
    }
    if(lining?.visible&&liningAt===at&&liningTrain===train&&liningX===frame.ox&&liningZ===frame.oz)return;
    if(!lining){
      lining=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),560);
      lining.frustumCulled=false;scene.add(lining);
    }
    liningAt=at;liningTrain=train;liningX=frame.ox;liningZ=frame.oz;
    let n=0;
    for(const [a,b] of route.bores){
      for(let k=Math.max(0,Math.floor((at-224-a)/8));a+8*k<Math.min(b,at+224);k++){
        const s=a+k*8,t=Math.min(s+8,b);
        route.sample(s,frame,front);route.sample(t,frame,back);
        front.y=railHeight(s);back.y=railHeight(t);
        const dx=back.x-front.x,dz=back.z-front.z,d=Math.hypot(dx,dz)||1;
        section.rotation.set(0,Math.atan2(-dz,dx),Math.atan2(back.y-front.y,d),'YXZ');
        function part(y,z,h,w,color,len=front.distanceTo(back)+.15){
          section.position.set((front.x+back.x)/2-dz*z/d,(front.y+back.y)/2+y,(front.z+back.z)/2+dx*z/d);
          section.scale.set(len,h,w);section.updateMatrix();
          lining.setMatrixAt(n,section.matrix);lining.setColorAt(n++,tint.set(color));
        }
        part(-.24,0,.35,6.8,0x393738);part(6.45,0,.4,6.8,0x292934);
        for(const sign of [-1,1]){
          part(-.02,sign*.72,.14,.085,0x949596);
          part(3.1,sign*3.25,6.4,.3,0x444249);
          part(1.4,sign*3.05,.11,.12,0x242530);
          if(k%2===0)part(4.1,sign*3,.13,.22,0xffe6b9,2);
        }
      }
    }
    lining.visible=n>0;lining.count=n;lining.instanceMatrix.needsUpdate=true;
    if(lining.instanceColor)lining.instanceColor.needsUpdate=true;
  }
  function railHeight(s){
    if(gradeTrain!==train||gradeX!==frame.ox||gradeZ!==frame.oz){
      railHeights.clear();gradeTrain=train;gradeX=frame.ox;gradeZ=frame.oz;
    }
    function level(i){
      if(!railHeights.has(i)){
        const y=railLevel(i*8);
        if(railHeights.size>96)railHeights.delete(railHeights.keys().next().value);
        railHeights.set(i,y);
      }
      return railHeights.get(i);
    }
    const n=Math.floor(s/8),u=s/8-n;
    const smooth=i=>(level(i-2)+4*level(i-1)+6*level(i)+4*level(i+1)+level(i+2))/16;
    return T.MathUtils.lerp(smooth(n),smooth(n+1),u);
  }
  function draw(dt){
    const {pitch,half,w,count}=train.userData;
    // Caltrain car 1 is always at the north end.
    const reverse=heavy()?current().direction===1:run===1&&id==='CA',sign=reverse?-1:1;
    const {sample}=current();
    track?.update(position);
    if(heavy())lineBores();
    crossings?.update(position,count*pitch/2+(journey?.kind===4?21:0),speed);
    if(turn)turn.time+=dt;
    const short=heavy()&&current().stations[index].name==='College Park';
    train.userData.open(remaining>0&&!turn,short?3:count);
    for(let i=0;i<count;i++){
      const car=train.children[i],s=position+sign*((count-1)/2-i)*pitch;
      const pivot=heavy()?pitch*.5:half*.69;
      sample(s+pivot,frame,front);sample(s-pivot,frame,back);
      if(!heavy())sample(s,frame,centre);
      const dx=front.x-back.x,dz=front.z-back.z,len=Math.hypot(dx,dz)||1;
      const a=heavy()?railHeight(s+pivot):track?track.level(s+pivot,front):ground(front.x,front.z);
      const b=heavy()?railHeight(s-pivot):track?track.level(s-pivot,back):ground(back.x,back.z);
      const y=track||heavy()?(a+b)*.5:ground(centre.x,centre.z)+.14;
      if(heavy())centre.lerpVectors(front,back,.5);
      const body=bodies[i]??={bounds:[half,w],fade:1};
      const ux=dx/len,uz=dz/len;
      body.inBore=heavy()&&current().bores.some(([a,b])=>s>=a&&s<=b);
      body.prevX=body.x??centre.x;body.prevZ=body.z??centre.z;
      const flip=body.ux*ux+body.uz*uz<0?-1:1;
      body.prevUX=(body.ux??ux)*flip;body.prevUZ=(body.uz??uz)*flip;
      body.x=centre.x;body.z=centre.z;body.ux=ux;body.uz=uz;body.y=y;body.pace=speed;
      let yaw=Math.atan2(-dz*sign,dx*sign);
      if(turn){
        const f=Math.min(1,turn.time/5);
        yaw=turn.yaw+wrap(yaw-turn.yaw)*f*f*(3-2*f);
        body.ux=Math.cos(yaw);body.uz=-Math.sin(yaw);
        if(f===1)turn=null;
      }
      car.position.set(centre.x,y,centre.z);
      const pitchAngle=Math.atan2(sign*(a-b),len);
      car.rotation.set(0,yaw,heavy()?T.MathUtils.clamp(pitchAngle,-.027,.027):pitchAngle,'YXZ');
    }
  }
  let restTrain,restPosition,restTime,restX,restZ;
  function update(x,z,blocks){
    const now=performance.now()/1000,dt=last&&!paused&&!document.hidden?(heavy()||metro?Math.min(10,now-last):Math.min(.15,now-last)):0;
    last=now;clock+=dt;
    if(!paused&&clock>=nextBoardScan){
      nextBoardScan=clock+.65;
      const [lat,lon]=frame.coords(x,z);
      const name=lat>36.95&&lat<37.81&&lon> -122.46&&lon< -121.52&&nearby(x,z,315);
      if(name&&wayfinding[name]?.[1].length){
        stopBoards??=stationBoards();
        stopBoards.update(name);
      }else if(stopBoards){stopBoards.dispose();stopBoards=null}
    }
    if(retiring){
      const f=T.MathUtils.smoothstep(clock-retiring.start,0,1.1);
      trainFade(retiring.train,1-f);
      if(f===1){retiring.train.userData.dispose();retiring=null}
    }
    if(!aboard&&!paused&&!document.hidden&&clock>=scan){scan=clock+.55;choose(x,z)}
    if(!train){
      // A generic ambient tram used to replace the route-specific car
      // under the passenger at the very next frame after stepping off.
      // Station choices remain available while we leave this platform.
      if(vacated){
        const [a,b]=frame.position(...vacated);
        if(Math.hypot(x-a,z-b)<65)return;
        vacated=null;
      }
      local.scheduledRail=!!waiting;
      local.update(x,z,blocks);
      return;
    }
    if(metro){
      let left=dt;
      while(left>0){const step=Math.min(.1,left);advance(step);left-=step}
    }else advance(dt);
    if(!train)return;
    train.userData.appeared??=clock;
    trainFade(train,aboard?1:T.MathUtils.smoothstep(clock-train.userData.appeared,0,.8));
    // A stationary consist only needs occasional terrain refreshes as tiles arrive.
    if(heavy()&&remaining>0&&restTrain===train&&restPosition===position&&restTime>clock&&
       restX===frame.ox&&restZ===frame.oz&&bodies.length)return;
    restTrain=remaining>0?train:null;restPosition=position;restTime=clock+.35;restX=frame.ox;restZ=frame.oz;
    draw(dt);
  }
  function roof(x,z,from,to){
    if(!train){
      const hit=local.roof(x,z,from,to);
      if(hit)aboard=true;
      return hit;
    }
    if(aboard||to>=from)return;
    const {half,w,roof}=train.userData;
    for(const car of train.children){
      const local=new T.Vector3(x,car.position.y+roof,z).sub(car.position).applyQuaternion(car.quaternion.clone().invert());
      if(Math.abs(local.x)>half||Math.abs(local.z)>w)continue;
      local.y=roof;
      const y=local.clone().applyQuaternion(car.quaternion).add(car.position).y;
      if(from>=y-.15&&to<=y){aboard=true;return {car,local}}
    }
  }
  return {update,roof,clearTrack,onTrack,get crossings(){return crossings?.active},
    get waiting(){return train?null:waiting},
    get tunnel(){
      if(!train)return local.tunnel;
      if(aboard&&heavy())return !!bodies[riderCar]?.inBore;
      if(!metro||!aboard)return false;
      const p=train.children[Math.floor(train.userData.count/2)].position;
      return p.y<ground(p.x,p.z)-11;
    },
    get cruising(){return aboard&&!!(journey||metro)&&speed>5},
    get terminal(){return (heavy()||!!metro)&&!next()},
    get metro(){return !!metro},
    get exits(){return metro?.exits?.[index]},
    startMetro(option){
      if(aboard)return;
      // Immediate reboarding must not overlay a second shell or leave
      // the previous car's glazing across the new passenger's view.
      retiring?.train.userData.dispose();retiring=vacated=null;
      clear();local.reset();local.paused=paused;
      metro={...option,route:timetable(routeFor(option))};
      id=option.key;index=run=position=speed=0;remaining=12;
      train=saloon(id,option.model.name,false,option.model,option.destination);
      scene.add(train);track=guideway(scene,current(),frame,ground,option.model,id);
      aboard=true;draw(0);
      return train;
    },
    get shortPlatform(){return heavy()&&remaining>0&&current().stations[index].name==='College Park'},
    get caltrain(){return !!journey},
    timetable(seat,x,z){
      if(seat.bus){
        const station=nearby(x,z,15000);
        return station?boardMenu(departures(routes.CT,station)):null;
      }
      return boardMenu(board);
    },
    nearStation:nearby,
    get destination(){return metro?.loop&&next()?next().name:train?current().stations.at(-1).name:null},
    reset(){
      stopBoards?.dispose();stopBoards=null;nextBoardScan=0;
      retiring?.train.userData.dispose();retiring=vacated=null;
      local.reset();local.paused=paused;
      if(rebasing){rebasing=false;draw(0);return}
      clear();aboard=false;scan=last=0;
    },
    rebase(){rebasing=true;bodies.length=0},
    get named(){return !!train},
    get paused(){return paused},set paused(v){if(v!==paused)last=0;paused=local.paused=v},
    get platformAt(){return local.platformAt},set platformAt(fn){local.platformAt=fn},
    get platform(){
      if(!train)return local.platform;
      if(remaining<=0||turn)return null;
      const stop=current().stations[index],[x,z]=frame.position(...stop.loc);
      return {x,z,name:title()+' · '+stop.name};
    },
    get train(){return train||local.train},
    get mode(){return metro?'subway':train?heavy()?'rail':id==='F'?'tram':'cable_car':local.mode},
    get heavy(){return train?heavy():local.heavy},
    get bodies(){return train?bodies:local.bodies},
    get stopped(){return train?remaining>0&&!turn:local.stopped},
    get station(){return train?this.platform?.name||'':local.station},
    get line(){return journey?'Caltrain · '+trainName(journey):train?title():local.line},
    get next(){
      if(!train)return local.next;
      const stop=next()?.name;
      if(journey)return stop?Math.round(speed*2.23694)+' mph · '+(locale.startsWith('es')?'Próxima ':'Next ')+stop:t('ct.end','End of line');
      return title()+' → '+this.destination+(stop&&stop!==this.destination?' · '+stop:'');
    },
    hold(){if(journey)holdUntil=Date.now()+350;else if(train)remaining=Math.max(remaining,1.5);else local.hold()},
    riderAt(i){riderCar=i;if(!train)local.riderAt(i)},
    setRider(on,i){
      riderCar=i??0;
      aboard=on;
      if(metro&&!on){
        vacated=current().stations[index].loc;
        fadeOut(1.5);clear();scan=0;return;
      }
      if(journey){holdUntil=on?Date.now()+450:0;return}
      if(!train)local.setRider(on,i);
      else if(on)remaining=Math.min(remaining,3);
    }
  };
}

// Road intersections derived from OpenFreeMap © OpenStreetMap contributors
// (ODbL). One pair of approach masts per selected surface crossing.
// [latitude, longitude, road bearing in the map plane, verge offset, street, approach setback]
const gradeCrossings=[[37.76954,-122.398471,2.3383,11.3,"Mission Bay Drive",11],
[37.766594,-122.394357,3.0527,12.8,"16th Street",11],
[37.642251,-122.413133,0.4257,5.3,"South Linden Avenue",11],
[37.637196,-122.4131,3.1321,5.3,"Scott Street",11],
[37.587851,-122.363244,2.2143,10.3,"Broadway",11],
[37.582601,-122.350669,2.4235,5.3,"Oak Grove Avenue",11],
[37.580363,-122.345393,2.264,8.3,"North Lane",14],
[37.579293,-122.342784,2.4345,9.3,"Howard Avenue",15],
[37.578434,-122.340755,2.3907,8.8,"Bayswater Avenue",14],
[37.577549,-122.338697,2.4217,8.8,"Peninsula Avenue",11],
[37.57584,-122.334657,2.3377,7.8,"Villa Terrace",12],
[37.574809,-122.332292,2.4121,7.8,"East Bellevue Avenue",12],
[37.567648,-122.32324,2.4211,5.3,"1st Avenue",13],
[37.566886,-122.32239,-0.681,5.3,"2nd Avenue",15],
[37.566101,-122.321551,2.4213,5.3,"East 3rd Avenue",15],
[37.565344,-122.32074,1.8721,7.8,"East 4th Avenue",23],
[37.564715,-122.320059,-0.7306,5.3,"East 5th Avenue",16],
[37.562235,-122.317364,-0.6874,5.3,"9th Avenue",11],
[37.490842,-122.239392,2.1892,12.3,"Whipple Avenue",11],
[37.488016,-122.234923,2.3984,5.3,"Brewster Avenue",11],
[37.486511,-122.232567,2.4485,5.3,"Broadway",11],
[37.482581,-122.226292,-1.3813,5.3,"Maple Street",11],
[37.481953,-122.225273,1.1494,5.3,"Main Street",22],
[37.480447,-122.222888,2.0785,9.3,"Chestnut Street",11],
[37.464881,-122.198196,2.1844,5.3,"Fair Oaks Lane",11],
[37.462135,-122.193893,-1.0484,5.3,"Watkins Avenue",11],
[37.459243,-122.189358,-1.0172,5.3,"Encinal Avenue",11],
[37.457341,-122.186333,-0.9995,5.3,"Glenwood Avenue",11],
[37.45552,-122.183439,-1.026,5.3,"Oak Grove Avenue",11],
[37.453736,-122.180607,2.3551,10.8,"Ravenswood Avenue",11],
[37.446685,-122.169439,3.0466,8.8,"Palo Alto Avenue",14],
[37.435515,-122.151701,-0.9,5.3,"Churchill Avenue",11],
[37.41759,-122.12333,2.2143,5.3,"West Meadow Drive",11],
[37.414604,-122.118658,2.297,5.3,"West Charleston Road",11],
[37.402988,-122.097517,2.0244,11.3,"South Rengstorff Avenue",11],
[37.383235,-122.044628,1.8268,14.3,"North Mary Avenue",11],
[37.377845,-122.028422,2.0006,9.8,"North Sunnyvale Avenue",11],
[37.322018,-121.901492,2.5099,5.3,"Auzerais Avenue",11],
[37.32025,-121.899558,-3.0918,5.3,"West Virginia Street",11],
[37.218083,-121.742383,2.491,5.3,"Blanchard Road",11],
[37.18379,-121.706013,-0.6907,5.3,"Palm Avenue",11],
[37.167273,-121.689112,2.4663,5.3,"Live Oak Avenue",11],
[37.154977,-121.676501,2.3421,5.3,"Tilton Avenue",11],
[37.131776,-121.652705,-0.7697,5.3,"East Main Avenue",11],
[37.126374,-121.64721,2.699,12.3,"East Dunne Avenue",11],
[37.122772,-121.643486,-0.4464,5.3,"San Pedro Avenue",11],
[37.115591,-121.636103,1.9993,12.8,"Tennant Avenue",11],
[37.100948,-121.621115,-0.4166,5.3,"East Middle Avenue",11],
[37.085093,-121.609938,2.7062,12.8,"East San Martin Avenue",11],
[37.067851,-121.599872,-0.4173,5.3,"Church Avenue",11],
[37.056263,-121.593463,2.7011,5.3,"Masten Avenue",11],
[37.050427,-121.590437,-0.4372,5.3,"Rucker Avenue",11],
[37.041539,-121.585859,-0.3305,5.3,"Buena Vista Avenue",11],
[37.034702,-121.582332,-0.386,5.3,"Cohansey Avenue",11],
[37.029668,-121.57974,2.7654,9.3,"Las Animas Avenue",11],
[37.019452,-121.574529,2.7351,13.8,"Leavesley Road",11],
[37.013,-121.57045,-0.5159,5.3,"IOOF Avenue",11],
[37.009862,-121.569062,-0.3517,5.3,"Lewis Street",11],
[37.008348,-121.568349,-0.3446,5.3,"Martin Street",11],
[37.007078,-121.567752,-0.3527,5.3,"East 6th Street",11],
[37.005557,-121.567067,2.4133,5.3,"East 7th Street",11]];
function crossingSignals(scene,frame,ground,route){
  const active=[],near=[],a=new T.Vector3(),b=new T.Vector3(),pose=new T.Object3D();
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#faf9ee';ctx.fillRect(0,0,512,128);ctx.fillStyle='#17202c';
  ctx.font='bold 49px sans-serif';ctx.textAlign='center';ctx.fillText('RAIL     ROAD',256,51);ctx.fillText('CROSSING',256,114);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const mast=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),256);
  const lamps=new T.InstancedMesh(new T.CircleGeometry(.154,12),new T.MeshBasicMaterial(),40);
  const blades=new T.InstancedMesh(new T.PlaneGeometry(2,.25),new T.MeshBasicMaterial({map,side:T.DoubleSide}),40);
  map.repeat.y=.5;map.offset.y=.5;
  const other=map.clone();other.offset.y=0;other.needsUpdate=true;
  const lower=new T.InstancedMesh(new T.PlaneGeometry(2,.25),new T.MeshBasicMaterial({map:other,side:T.DoubleSide}),40);
  const meshes=[mast,lamps,blades,lower],color=new T.Color();
  for(const m of meshes){m.frustumCulled=false;m.count=0;scene.add(m)}
  let ox,oz,last=-Infinity,phase;
  function update(s,half,speed){
    if(ox!==frame.ox||oz!==frame.oz||Math.abs(last-s)>35){
      ox=frame.ox;oz=frame.oz;last=s;near.length=0;
      route.sample(s,frame,a);
      for(const [lat,lon,angle,width,,setback] of gradeCrossings){
        const [x,z]=frame.position(lat,lon);
        if(Math.hypot(x-a.x,z-a.z)>520)continue;
        let gap=Infinity,at;
        for(let i=s-520;i<s+520;i+=5){
          route.sample(i,frame,b);
          const d=Math.hypot(x-b.x,z-b.z);
          if(d<gap){at=i;gap=d}
        }
        if(gap<26)near.push({x,z,at,width,setback,u:Math.cos(angle),v:Math.sin(angle)});
      }
      phase=null;
    }
    const tick=Math.floor(performance.now()/180);
    if(phase===tick)return;
    phase=tick;active.length=0;
    for(const m of meshes)m.count=0;
    for(const p of near){
      const {x,z,u,v,width,setback}=p,dist=p.at-s;
      if(Math.abs(dist)>335)continue;
      const lead=half+Math.max(100,speed*12);
      const closed=dist<lead&&dist> -half-12;
      if(closed)active.push(p);
      const down=T.MathUtils.smoothstep(lead-dist,0,55)*T.MathUtils.smoothstep(dist+half+28,0,28);
      for(const k of [-1,1]){
        const X=x-k*(u*setback+v*width),Z=z-k*(v*setback-u*width),Y=ground(X,Z);
        const yaw=Math.atan2(-k*u,-k*v);
        function put(m,i,h,d,w,l,t,c,r=0){
          if(m.count>=m.instanceMatrix.count)return;
          pose.position.set(X-k*(v*i+u*d),Y+h,Z+k*(u*i-v*d));
          pose.rotation.set(0,yaw,r,'YXZ');pose.scale.set(w,l,t);pose.updateMatrix();
          if(c)m.setColorAt(m.count,color.set(c));
          m.setMatrixAt(m.count++,pose.matrix);
        }
        put(mast,0,1.94,0,.14,3.88,.14,'#b2bbc1');
        put(mast,0,1,0,.5,.65,.42,'#555d64');
        for(const side of [-1,1]){
          put(side>0?blades:lower,0,3.38,.14+side*.015,1,1,1,null,side*.53);
          put(mast,side*.34,2.43,.12,.51,.49,.26,'#191f25');
          put(lamps,side*.34,2.43,.26,1,1,1,closed&&((tick>>1)&1)===(side>0?1:0)?'#ff2713':'#5b1519');
        }
        const angle=(1-down)*1.48,step=Math.min(6,width)/8;
        for(let j=0;j<8;j++){
          const r=(j+.5)*step;
          put(mast,-r*Math.cos(angle),1.04+r*Math.sin(angle),.36,step,.15,.09,j%2?'#fffcea':'#d32a24',-angle);
        }
      }
    }
    for(const m of meshes){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
  }
  return {active,update,dispose(){
    for(const m of meshes){m.removeFromParent();m.dispose();m.geometry.dispose();m.material.dispose()}
    map.dispose();other.dispose();
  }};
}
