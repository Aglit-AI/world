// Campus survey slot 1. Reproject sw-1 onto the pilot's +X outward frame.
// The district owns the exterior flights. Only the public arrival is fitted.
import * as T from 'three';
import {handmade} from './handmade.js';
import {miniature} from './miniatures.js';
import {glazing} from './glazing.js';
import {box,createStore,createSolids} from '../climb/solids.js';

const id='campus-slot-1',revision='cory-sw-4',D=21,H=5.6,S=2.4,A=4,B=10.6,C=12,E=18.6;
const yaw=Math.atan2(-9.3,-32.5),c=Math.cos(yaw),s=Math.sin(yaw);
const site=(u,v=0)=>[-7.8+c*u+s*v,-312.4-s*u+c*v];
export function coryEntry(district,ground){
  const host=district.list.find(b=>b.name==='Cory Hall'&&Math.abs(b.x-22.7)<.2&&Math.abs(b.z+331.6)<.2);
  if(!host)return [];
  const floor=ground(...site(0),true),rise=ground(-.2,-356.6,true)-floor;
  if(!(rise>6&&rise<8))return [];
  return [{...handmade,id,host,name:'Cory Hall',site,yaw,floor,offset:.78,radius:1.75,
    threshold:{x:-7.8,z:-312.4,normal:yaw+Math.PI/2,id},doorType:'hinged',
    depth:D,half:H,ceiling:rise+3.65,exit:'Cory Hall',
    create:(origin,y)=>arrival(origin,y,rise)}];
}

let aggregate;
function finish(mesh){
  if(!aggregate){
    const data=new Uint8Array(64*64*4);
    for(let i=0;i<4096;i++){
      const k=237+((i*71+(i>>6)*31+i*i*13)%19);
      data.set([k,k,k,255],4*i);
    }
    aggregate=new T.DataTexture(data,64,64);
    aggregate.wrapS=aggregate.wrapT=T.RepeatWrapping;
    aggregate.generateMipmaps=true;
    aggregate.minFilter=T.LinearMipmapLinearFilter;
    aggregate.magFilter=T.LinearFilter;
    aggregate.needsUpdate=true;
  }
  const g=mesh.geometry,{position:p,normal:n}=g.attributes;
  const uv=new T.BufferAttribute(new Float32Array(p.count*2),2);
  for(let i=0;i<p.count;i++)uv.setXY(i,Math.abs(n.getX(i))>.5?p.getZ(i):p.getX(i),
    Math.abs(n.getY(i))>.5?p.getZ(i):p.getY(i));
  g.setAttribute('uv',uv);
  mesh.material.map=aggregate;
  mesh.material.emissive.setHex(0xffefcf);
  mesh.material.emissiveIntensity=.115;
}

function arrival(origin,floor,rise){
  const group=new T.Group(),kit=miniature(),store=createStore(),seats=[];
  const y=origin.y+floor,top=rise+3.65,mid=rise/2;
  group.position.set(origin.x-7.8,y,origin.z-312.4);
  group.rotation.y=yaw;
  group.name='Cory Hall · Estimated';
  Object.assign(group.userData,handmade,{entrance:id,revision,confidence:1,trainingEligible:false});
  const wall='#e4ded0',base='#343b40',oak='#ad7142',teal='#23595a',alloy='#adbac0',gold='#cb8b36';
  // d increases into the building. All movement and plan coordinates use metres.
  const draw=(color,d,h,v,w,t,l)=>kit.box(color,-d,h,v,w,t,l);
  function solid(color,d,h,v,w,t,l,prop=false){
    draw(color,d,h,v,w,t,l);
    const [x,z]=site(-d,v);
    store.add(box(origin.x+x,origin.z+z,w/2,l/2,yaw,y+h-t/2,y+h+t/2,
      prop?'thing':'smooth',{noGrip:!prop}));
  }
  const hall=(S-H)/2,width=H+S,shaft=(S+H)/2,span=H-S;
  draw('#aeaaa1',D/2,-.09,0,D,.18,H*2);
  solid('#c9c4b7',D/2,rise-.14,hall,D,.28,width);
  solid(wall,D/2,top+.1,0,D,.2,H*2);
  solid(wall,D+.09,top/2,0,.18,top,H*2);
  for(const sign of [-1,1])solid(wall,D/2,top/2,sign*(H+.09),D,top,.18);
  // Cut the same openings through the existing shell and this lining. The
  // pilot supplies both moving panes and their swept leaf colliders.
  for(const sign of [-1,1])solid(wall,.29,top/2,sign*(H+1.2)/2,.18,top,H-1.2);
  solid(wall,.29,(top+2.76)/2,0,.18,top-2.76,2.4);
  const windows=glazing(group,`
    if(p.x > -0.52 && p.x < 1.05 &&
      ((abs(p.z)<1.16 && p.y>2.92 && p.y<4.15) ||
       (abs(abs(p.z)-4.26)<1.18 && ((p.y>1.1 && p.y<5.8) ||
       (p.y>glazingDims.x+1.05 && p.y<glazingDims.x+3.12))))) discard;
  `,new T.Vector4(rise,0,0,0));
  function bay(key,v,lo,hi,w,n){
    windows.limit([-.52,lo,v-w/2],[1.05,hi,v+w/2]);
    windows.pane(key,-.18,lo,hi,v,w,true);
    for(let j=0;j<=n;j++)windows.frame.box(base,-.18,(lo+hi)/2,v-w/2+j*w/n,.14,hi-lo,.052);
    const rows=Math.ceil((hi-lo)/1.2);
    for(let j=0;j<=rows;j++)windows.frame.box(base,-.18,lo+j*(hi-lo)/rows,v,.14,.055,w);
  }
  bay('sw/transom',0,2.92,4.15,2.32,2);
  for(const v of [-4.26,4.26]){
    bay('sw/grid/'+v,v,1.1,5.8,2.36,4);
    bay('upper/grid/'+v,v,rise+1.05,rise+3.12,2.36,4);
  }
  // Short landing between two 22-riser runs. The smooth contact is the
  // mean tread line. Full partitions prevent side entry into the shaft.
  const ramp=d=>mid*(T.MathUtils.clamp((d-A)/(B-A),0,1)+T.MathUtils.clamp((d-C)/(E-C),0,1));
  solid(wall,(A+E)/2,top/2,S,E-A,top,.16);
  solid(wall,A/2,(top+rise)/2,S,A,top-rise,.16);
  solid(wall,A,(top+rise)/2,shaft,.16,top-rise,span);
  draw(wall,E,rise/2,shaft,.16,rise,span);
  solid(wall,(D+E)/2,rise/2,S,D-E,rise,.16);
  draw('#b7b4a9',(D+E)/2,rise-.13,shaft,D-E,.26,span);
  draw('#bab7af',(B+C)/2,mid-.1,shaft,C-B,.2,span);
  for(const start of [A,C])for(let i=0;i<22;i++){
    const d=start+(i+.5)*.3,h=ramp(d);
    draw('#b6b3ac',d,h-.1,shaft,.3,.2,span);
    draw(base,d-.133,h+.002,shaft,.028,.004,span);
  }
  for(const v of [S+.18,H-.15])for(const [a,b] of [[A,B],[B,C],[C,E]]){
    kit.rod(alloy,[-a,ramp(a)+.94,v],[-b,ramp(b)+.94,v],.038);
    for(let d=a;d<b;d+=1.1)draw(alloy,d,ramp(d)+.44,v,.046,1,.046);
  }
  for(const v of [S+.18,H-.15]){
    const [x,z]=site(-(A+E)/2,v);
    store.add(box(origin.x+x,origin.z+z,(E-A)/2,.04,yaw,y,y+top,'smooth',{noGrip:true}));
  }
  // map-ref: cal-cory-sw
  // F1 and F2, UC Berkeley ODAC, Accessible entrances (undated, checked 2026-12-28).
  // https://odac.berkeley.edu/wayfinding/campus-buildings/cory-hall
  // No plan sheet used. EECS Cory-floorplans.pdf unavailable. Prior Google views:
  // F1 March 2025 glass pair https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=37.8748721,-122.2580155&heading=82&pitch=0&fov=16
  // F2 October 2025 north approach https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=37.87533,-122.25785&heading=170&pitch=0&fov=85
  // Metres [v,-u] from SW (-7.8,-312.4), rotated by yaw along the mapped west edge.
  // ODAC locates NW on F2, outside this SW model at about [40.4,19.5].
  // No verified passage to NW. Both halls, stair link and floor rise are estimates.
  const plans=[],landing=(B+C)/2;
  for(const level of [1,2]){
    const h=level===1?0:rise,ceiling=level===1?rise-.28:top;
    const furniture=[];
    // Dark skirting, paired transverse lights and copper trace relief.
    draw(base,D/2,h+.16,-H+.035,D,.32,.07);
    draw(teal,D/2,h+.38,-H+.034,D,.08,.064);
    for(const d of [3,7,11,15,19]){
      for(const t of [-.16,.16])draw('#fff5da',d+t,ceiling-.095,hall,.14,.12,4.8);
      draw(alloy,d,ceiling-.04,hall,.53,.07,5);
      draw('#807f77',d,h+.002,hall,.012,.004,width);
    }
    for(const d of [6,14]){
      solid(teal,d,h+.22,-4.84,2.64,.44,.72,true);
      solid(oak,d,h+.48,-4.84,2.64,.08,.76,true);
      solid(oak,d,h+.82,-5.19,2.64,.60,.09,true);
      seats.push({x:-d,y:h,z:-4.84,yaw:0,width:2.64,height:.52});
      furniture.push([-5.22,d-1.32,.76,2.64]);
    }
    draw(teal,10,h+1.65,-5.54,6.6,1.64,.08);
    for(let i=0;i<7;i++){
      const x=8+i*.6,k=h+1.08+i*.18;
      draw(gold,(x+6.9)/2,k,-5.485,x-6.9,.028,.024);
      draw(gold,x,(k+h+2.4)/2,-5.485,.028,h+2.4-k,.024);
      draw(alloy,x,k,-5.46,.105,.105,.028);
    }
    for(const d of [6,10,14,17]){
      draw(base,d,h+1.23,S-.11,1.52,2.46,.06);
      draw(oak,d,h+1.18,S-.16,1.34,2.36,.052);
      draw(alloy,d-.48,h+1,S-.21,.19,.05,.07);
    }
    const name='Cory Hall · F'+level;
    // Each landing opens into the hall only where the partition ends.
    const lo=level===1?0:E,hi=level===1?A:D;
    const doors=[[S,(lo+hi)/2,0,hi-lo]];
    if(level===1)doors.unshift([0,0,2.4,0]);
    plans.push({id:String(level),building:id,revision,y:h,estimated:true,
      source:'https://odac.berkeley.edu/wayfinding/campus-buildings/cory-hall',
      rooms:[{id:'sw.'+level,kind:'hall',name,x:-H,z:0,w:width,d:D},
        {id:'flight.'+level,kind:'stairs',name:'Stairs · F'+level+' (estimated)',x:S,z:level===1?0:landing,w:span,d:level===1?landing:D-landing}],
      doors,furniture,
      features:[{id:'stair.'+level,kind:'stairs',name:'F'+level+' to F'+(3-level)+' (estimated)',x:shaft,z:level===1?A:E,to:[String(3-level)],estimated:true},
        ...(level===1?[{id:'SW1',kind:'exit',name:'Southwest exit · F1',x:0,z:0,to:[],estimated:true}]:[])]});
  }
  const mesh=kit.mesh(group);
  finish(mesh);
  windows.install(mesh);
  const upper=height=>height>y+rise-1.6;
  function floorAt(u,v,height){
    if(v>S)return floor+ramp(-u);
    return floor+(upper(height)?rise:0);
  }
  return {group,store,seats,floor,windows,solids:createSolids([store]),floorAt,
    mapAt(u,v,height){
      if(u>0||u< -D||Math.abs(v)>H)return;
      const level=v>S?-u>=landing:upper(height);
      return {plans,id:level?'2':'1',x:v,z:-u,name:group.name,room:plans[+level].rooms[v>S?1:0].name,outline:true};
    },
    dispose(){
      group.removeFromParent();
      group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
      store.clear();
    }};
}
