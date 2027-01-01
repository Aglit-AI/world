import * as T from 'three';
import {box,createStore} from '../../../mechanics/climb/solids.js';
import {registerCampusArt,artworks} from './publicArt.js';

// The path-side installations are permanent campus geometry. Positions
// come from the survey frame. Dimensions estimated from pedestrian views.
export function creekSculptures(city,ground,offset){
 const store=offset&&(city.userData.climb??=createStore());
 const v=(...p)=>new T.Vector3(...p),up=v(0,1,0);
 for(const id of ['berkeley-macchi-bears','berkeley-anthony-pelican','berkeley-creek-grizzly','berkeley-football-players']){
  const {anchor:[x,z],yaw}=artworks[id],y=ground(x,z);
  const group=new T.Group();group.name=id;group.position.set(x,y,z);group.rotation.y=yaw;
  group.userData={estimated:true,glass:false,lightSource:false};
  const pos=[],rgb=[],normal=[];
  function part(geometry,c,p,rot=new T.Quaternion()){
   const tint=new T.Color(c);
   geometry.applyQuaternion(rot);geometry.translate(...p);
   const {position:a,normal:n}=geometry.attributes;
   for(let k=0;k<(geometry.index?.count??a.count);k++){
    const j=geometry.index?geometry.index.getX(k):k;
    pos.push(a.getX(j),a.getY(j),a.getZ(j));normal.push(n.getX(j),n.getY(j),n.getZ(j));
    rgb.push(tint.r,tint.g,tint.b);
   }
   geometry.dispose();
  }
  function oval(c,p,r,tilt=0){part(new T.SphereGeometry(1,14,10).scale(...r),c,p,new T.Quaternion().setFromAxisAngle(v(1,0,0),tilt))}
  function link(c,a,b,r,s){
   const d=v(...b).sub(v(...a));
   part(new T.CylinderGeometry(s,r,d.length(),12),c,v(...a).lerp(v(...b),.5).toArray(),new T.Quaternion().setFromUnitVectors(up,d.normalize()));
  }
  function slab(c,h,w,t,d){part(new T.BoxGeometry(w,t,d),c,[0,h+t/2,0])}
  function solid(w,d,h,t){
   if(store)store.add(box(offset.x+x,offset.z+z,w/2,d/2,yaw,offset.y+y+h,offset.y+y+t,'wall'));
  }
  if(id==='berkeley-macchi-bears'){
   // QFqQMXYexgo45l35M1mx1A and 8Zi_yNrYCvk7VWRUvPRY2g, March 2025.
   for(const side of [-1,1]){
    const u=1.16*side,t=.065*side;
    const cast=0x515955,edge=0x74786b,dark=0x292f2c;
    part(new T.BoxGeometry(1.85,.44,1.08),0x948f87,[u,.145,0]);
    part(new T.BoxGeometry(1.87,.042,1.09),0xaca79b,[u,.38,0]);
    // Reclining bears with splayed hind feet and raised forepaws.
    oval(cast,[u,.73,-.04],[.69,.365,.409],.24);
    oval(cast,[u+side*.36,.96,-.12],[.37,.45,.34],.43);
    oval(cast,[u+side*.385,1.29,.065],[.28,.255,.25],-.12);
    oval(edge,[u+side*.34,1.235,.282],[.165,.125,.205]);
    oval(dark,[u+side*.34,1.266,.459],[.095,.065,.047]);
    for(const s of [-1,1]){
     const a=u+side*.385+s*.196;
     oval(cast,[a,1.46,.008],[.086,.106,.067]);
     oval(dark,[a,1.469,.064],[.048,.06,.023]);
     oval(dark,[u+side*.36+s*.119,1.34,.285],[.027,.021,.02]);
     const b=u+side*.36+s*.254,c=b-side*.193;
     link(cast,[b,1.052,.02],[c,.948,.298],.119,.101);
     link(cast,[c,.948,.298],[c-side*.186,1.11+s*t,.41],.102,.085);
     oval(edge,[c-side*.193,1.11+s*t,.41],[.122,.086,.097]);
     const f=u-side*(s<0?.684:.485);
     oval(cast,[u-side*.395,.69,s*.238],[.31,.265,.19],-.2);
     link(cast,[u-side*.406,.68,s*.246],[f,.58,s*.311],.148,.124);
     oval(edge,[f,.61,s*.31],[.135,.197,.116],.25);
     for(let j=-2;j<=2;j++)oval(dark,[f+.039*j,.77-.01*j*j,s*.31+.058],[.019,.031,.028]);
    }
   }
   solid(4.19,1.09,-.09,1.46);
  }else
  if(id==='berkeley-anthony-pelican'){
   // Street View OvsnrN0wfsH0E8HsddDRXA and SLDM approach, August 2022.
   // Swept wings with separate tapered primaries and a curved throat pouch.
   const green=0x596354,edge=0x82866b,patina=0x485849;
   part(new T.CylinderGeometry(.39,.47,.28,20),0x97907e,[0,.01,0]);
   part(new T.CylinderGeometry(.285,.3,.07,20),patina,[0,.18,0]);
   oval(green,[0,.54,-.08],[.188,.42,.213],.33);
   oval(patina,[0,.36,-.19],[.134,.22,.199],.21);
   link(green,[0,.73,.01],[0,1.13,.117],.142,.087);
   oval(green,[0,1.12,.163],[.103,.127,.16],.06);
   link(edge,[0,1.15,.24],[0,1.022,.696],.065,.016);
   oval(green,[0,1.011,.411],[.074,.092,.265],.26);
   for(const side of [-1,1]){
    oval(0x293932,[side*.086,1.161,.216],[.019,.019,.019]);
    const path=t=>[side*(.09+1.26*t),.758+.63*t+.19*t*t,-.02-.235*t];
    for(let i=0;i<12;i++){
     const t=i/12,[u,b,w]=path(t);
     link(green,[u,b,w],path(t+1/12),.095-.062*t,.09-.062*t);
     const len=.37-.16*t;
     link(i%3===0?edge:patina,[u,b,w],[u+side*.23,b-.12+.28*t,w-len],.079,.016);
     link(green,[u,b+.03,w],[u+side*.15,b-.07+.17*t,w-len*.6],.071,.029);
    }
    for(let k=0;k<4;k++)link(green,path(.82+k*.043),
     [side*(1.29+.068*k),1.42+.085*k,-.56+.085*k],.046,.008);
   }
   solid(.79,.79,-.13,.23);solid(.39,.45,.23,1.22);
  }else if(id==='berkeley-creek-grizzly'){
   const stone=0x949394,light=0xa6a5a3,dark=0x555354;
   const rock=new T.CylinderGeometry(.91,1,.66,10);
   const a=rock.attributes.position;
   for(let i=0;i<a.count;i++){
    const u=a.getX(i),w=a.getZ(i),f=1+.085*Math.sin(6*u+3*w);
    a.setXYZ(i,.78*u*f,a.getY(i),1.12*w*f);
   }
   rock.computeVertexNormals();part(rock,0x786f60,[0,.04,0]);
   slab(stone,.37,.61,.13,1.25);
   oval(stone,[0,.91,-.09],[.299,.331,.51]);
   oval(light,[0,1.01,.18],[.30,.33,.315]);
   oval(stone,[0,1.02,.43],[.224,.221,.25],.32);
   oval(light,[0,.97,.62],[.155,.116,.168]);
   oval(dark,[0,.988,.753],[.086,.057,.048]);
   for(const s of [-1,1]){
    oval(stone,[s*.152,1.175,.39],[.068,.082,.056]);
    oval(dark,[s*.118,1.067,.614],[.026,.018,.017]);
    for(const f of [-1,1]){
     const u=s*.161,w=f*.315+s*.055;
     oval(stone,[u,.838,w],[.143,.253,.158],-.13);
     link(stone,[u,.82,w],[u,.542,w-.025],.116,.092);
     oval(stone,[u,.553,w+.033],[.103,.069,.142]);
     for(let i=-1;i<=1;i++)oval(light,[u+i*.05,.535,w+.143],[.028,.036,.036]);
    }
   }
   solid(1.32,1.88,-.29,.37);solid(.61,1.25,.37,1.33);
  }else{
   const bronze=0x497469,shade=0x34564f,edge=0x689184;
   // Stepped square stone pedestal and circular bronze foot.
   for(const [h,t,w,c] of [[-.32,.45,2.06,0x928c80],[.13,.38,1.8,0xaaa497],[.51,.1,1.72,0xbcb5a5],[.61,1.39,1.49,0xb9ad9d],[2,.11,1.63,0xa59a89],[2.11,.09,1.82,0xc1b8a6],[2.2,.2,1.4,0x817c72]])slab(c,h,w,t,w);
   part(new T.CylinderGeometry(.66,.71,.12,32),shade,[0,2.46,0]);
   solid(2.06,2.06,-.32,.51);solid(1.53,1.53,.51,2.4);solid(.96,.87,2.4,4.48);
   function limb(a,b,c,r){
    link(bronze,a,b,r,r*.72);oval(bronze,b,[r*.76,r*.76,r*.76]);
    link(bronze,b,c,r*.74,r*.46);oval(edge,c,[r*.54,r*.61,r*.58]);
   }
   function head(x,h,z,tilt){
    const p=(u,b,w)=>[x+u,h+b*Math.cos(tilt)-w*Math.sin(tilt),z+b*Math.sin(tilt)+w*Math.cos(tilt)];
    oval(bronze,p(0,0,0),[.117,.149,.126],tilt);
    oval(shade,p(0,.064,-.027),[.124,.11,.134],tilt);
    oval(edge,p(0,-.02,.118),[.024,.045,.034],tilt);
    oval(bronze,p(0,-.088,.064),[.078,.057,.058],tilt);
    for(const s of [-1,1]){
     oval(bronze,p(s*.116,-.013,0),[.021,.036,.024]);
     oval(shade,p(s*.046,.012,.112),[.027,.01,.009],tilt);
     for(let i=0;i<5;i++)oval(shade,p(s*.078,.058+i*.012,.062-i*.034),[.04,.033,.042]);
    }
   }
   // Standing player, right arm around the ball, left hand on teammate.
   for(const s of [-1,1]){
    const ankle=[-.18+s*.15,2.62,s<0?-.18:.21],knee=[-.18+s*.125,3.03,s<0?-.14:.32];
    limb([-.18+s*.117,3.44,-.09],knee,ankle,.137);
    oval(shade,[ankle[0],2.58,ankle[2]+.061],[.094,.069,.169]);
    link(shade,ankle,knee,.061,.098);
    if(s>0)for(let i=0;i<4;i++)link(edge,[-.055,2.91+i*.03,.288+i*.008],[-.055,2.942+i*.03,.296+i*.008],.104,.104);
   }
   oval(shade,[-.18,3.47,-.09],[.251,.212,.19]);
   link(bronze,[-.18,3.5,-.09],[-.19,3.96,-.01],.182,.246);
   oval(bronze,[-.19,3.966,0],[.305,.136,.19]);
   link(edge,[-.18,4,0],[-.174,4.18,.046],.093,.08);
   head(-.17,4.235,.084,.42);
   oval(0x314740,[-.395,3.72,.127],[.123,.127,.211],.38);
   limb([-.442,3.96,0],[-.546,3.676,.085],[-.345,3.63,.258],.097);
   limb([.057,3.96,.01],[.139,3.67,.053],[.239,3.406,.226],.095);
   // Kneeling player, shin folded behind him, both hands at the wrap.
   limb([.375,2.94,.035],[.35,2.646,.34],[.403,2.62,-.148],.148);
   oval(shade,[.416,2.67,-.227],[.082,.156,.088],-.5);
   limb([.21,2.93,.025],[.09,2.929,-.216],[.16,2.603,-.274],.13);
   oval(shade,[.132,2.58,-.263],[.143,.064,.097]);
   oval(shade,[.315,2.927,.026],[.193,.171,.209]);
   link(bronze,[.33,2.958,.057],[.255,3.33,.248],.164,.206);
   oval(bronze,[.25,3.34,.252],[.205,.125,.231]);
   link(bronze,[.23,3.37,.27],[.15,3.49,.318],.089,.077);
   head(.124,3.52,.353,.86);
   limb([.279,3.33,.401],[.281,3.103,.506],[-.015,3.005,.405],.084);
   limb([.19,3.33,.105],[.068,3.102,.106],[-.139,2.965,.299],.083);
  }
  const geo=new T.BufferGeometry();
  for(const [key,data] of [['position',pos],['normal',normal],['color',rgb]])geo.setAttribute(key,new T.Float32BufferAttribute(data,3));
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.79,metalness:id.endsWith('players')?.16:0}));
  mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);city.add(group);
  registerCampusArt(group,id,[[x,z,id.endsWith('bears')?2.1:id.endsWith('players')?1.22:1,y]]);
 }
}
