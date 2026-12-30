// map-ref: cal-durant-west. UC Berkeley building 28, Q107294148.
// Ground-level public excerpt, reviewed 2026-12-28. West door at the
// end of model.json path 1367 (-212.7,91.6). Existing plaza and ramp.
// https://odac.berkeley.edu/wayfinding/campus-buildings/durant-hall
// https://odac.berkeley.edu/sites/default/files/styles/openberkeley_widgets_spotlight_full/public/buildings-1_0/buildings-1/Durant-Entrance.jpg?itok=XixHW86Z
// 2010 renovation, architect's 2017 drawing and photos, not an as-built survey.
// https://www.cavagnero.com/project/uc-berkeley-durant-hall/
// https://www.cavagnero.com/wp-content/uploads/2017/06/Durant_West-Entry_from-Dwinelle_lg-e1564527730320.jpg
// https://www.cavagnero.com/wp-content/uploads/2017/06/Mark-Cavagnero-UC-Berkeley-Durant-Hall-Interior-Stair-e1564527812606.jpg
// Review de38f00cb7. Ground plan 1383 px. Row 433 west axis, col 352 inner sill.
// Fitted to model.json (scale approx .04 m/px). Entry 1 to reception 2.
// The two lower flights stop at estimated landings. Upper turns unverified.
// Dimensions, hinge swing, desk, seating and lights estimated. No office,
// WC interior, lift ride or upper floor claimed. Conference access depicts
// a meeting visit. No general access hours verified. QA129: the west-facing
// glass had one full-width stop on c622ddb4ba (debc4d279d screenshot set).
import * as T from 'three';
import {miniature} from './miniatures.js';
import {durantAreas,trackDurantSlab} from '../worlds/earth/regions/us/berkeley/campusFloorMask.js';
import {box as solid,createStore,createSolids} from '../mechanics/climb/solids.js';

const source='https://www.cavagnero.com/wp-content/uploads/2017/06/Mark-Cavagnero-UC-Berkeley-Durant-Hall-Ground-Floor-Plan.jpg';
export function durantLobby(origin,floor,site,yaw,door){
  const {durantLeaf:leaf,length:w}=door;
  const group=new T.Group(),root=new T.Group(),store=createStore(),base=origin.y+floor;
  const [a,b]=site(0),H=2.83; // finished floor 0, slab -.19, ceiling underside H
  group.name='Durant Hall · West entry';
  group.position.set(origin.x+a,base,origin.z+b);
  group.rotation.y=yaw;
  root.rotation.y=-Math.PI/2;
  group.add(root);
  const body=miniature(),box=body.boxAt,lamps=miniature(),obstacles=[],footprints=[];
  const marble=0xdedbd4,white=0xf6f3e9,oak=0x76472d,metal=0x626568,dark=0x443c35;
  // The reception area begins at col 646.
  // Rows 485–597 face the lift. Keep the two stair starts separate.
  const rooms=durantAreas.map(([id,name,l,r,p,q])=>
    ({id,name,x:l,z:p,w:r-l,d:q-p,kind:id==='conference'?'room':'hall'}));
  const plan={building:'campus-slot-28',id:'G',floorLabel:'G',revision:3,y:0,source,
    estimated:true,excerpt:true,partial:true,trainingEligible:false,rooms,
    mapOrigin:'generated-collision',doors:[[0,0,w,0],[0,7.9,3.34,0],[0,12.35,3.34,0],
      [1.67,6.76,0,2.28],[-1.67,10.125,0,4.45],[-6.87,8.55,0,1.3],[-6.87,11.7,0,1.3]],footprints,furniture:[],windows:[],
    features:[{id:door.id,kind:'exit',publicEntry:true,outdoors:true,name:'West plaza',x:0,z:0,to:[]}]};
  const release=trackDurantSlab(group);
  function hit(x,y,z,width,h,d,stair=false){
    const [u,v]=site(-z,x);
    store.add(solid(origin.x+u,origin.z+v,d/2,width/2,yaw,base+y,base+y+h,'smooth',{noGrip:true,stair}));
    if(stair||y>=1.85||y+h<.13)return;
    obstacles.push([x,y,z,width,h,d]);
    const l=x-width/2,r=x+width/2,p=z-d/2,q=z+d/2;
    footprints.push({kind:h>1.8?'partition':'furniture',points:[[l,p],[r,p],[r,q],[l,q]]});
  }
  function wall(x,z,width,d,color=white){
    box(x,(H+.134)/2,z,width,H-.134,d,color);
    box(x,.067,z,width,.134,d,metal);
    hit(x,0,z,width,H,d);
  }
  for(const r of rooms){
    if(r.id==='near'||r.id==='far')continue;
    const x=r.x+r.w/2,z=r.z+r.d/2;
    box(x,-.095,z,r.w,.19,r.d,r.id==='conference'?0xb6afa3:0x867870);
    hit(x,-.19,z,r.w,.19,r.d);
    box(x,H+.058,z,r.w,.116,r.d,white);
    hit(x,H,z,r.w,.116,r.d);
    if(r.id==='conference')continue;
    for(let i=.5,n=Math.ceil(Math.max(r.d,r.w)/3.2);i<n;i++){
      const X=r.w>r.d?r.x+r.w*i/n:x,Z=r.w>r.d?z:r.z+r.d*i/n;
      box(X,H-.043,Z,.5,.086,.5,metal);
      lamps.boxAt(X,H-.099,Z,.43,.03,.43,0xfff6dc);
    }
  }
  for(const k of [-1,1])wall(k*(1.61+w/2)/2,.055,1.61-w/2,.11,metal);
  box(0,(2.27+H)/2,.055,w,H-2.27,.11,metal);
  hit(0,2.27,.055,w,H-2.27,.11);
  wall(-1.67,3.95,.12,7.9);
  wall(1.67,2.81,.12,5.62);
  wall(1.67,12.325,.12,8.85);
  wall(-1.67,14.55,.12,4.4);
  wall(4.15,5.62,4.84,.12);
  wall(4.15,7.9,4.84,.12);
  wall(6.63,6.76,.12,2.28);
  wall(-4.27,7.9,5.08,.12);
  wall(0,16.75,3.22,.12);
  // Lift doors face east into the stair lobby, not north into the entry.
  for(const k of [-1,1])box(-4.16+k*.404,1.09,7.987,.797,2.18,.054,0xa9aba9);
  for(const x of [-5.03,-3.29])box(x,1.16,8.005,.118,2.32,.09,metal);
  box(-4.16,2.26,8.005,1.62,.13,.09,metal);
  box(-3,1.07,8.008,.11,.28,.095,metal);
  // Office, media suite and north passage thresholds are closed.
  for(const [x,z,k] of [[-1.58,4.65,1],[1.58,10.12,-1],[1.58,14.72,-1],[6.54,6.76,-1]]){
    box(x,1.11,z,.06,2.22,1.13,oak);
    box(x+k*.045,1.14,z,.037,1.86,.89,0x86563a);
    box(x+k*.094,1.02,z+.34,.09,.04,.18,metal);
  }
  // Reception counter and work surface, outside the turn to the stair lobby.
  // Keep 1.16 m between the worktop end and the finished office wall.
  hit(-.57,0,14.76,2.04,1.06,.82);
  box(-.57,.49,14.76,1.96,.98,.74,oak);
  box(-.57,1.02,14.76,2.04,.08,.82,marble);
  for(let n=0;n<10;n++)box(-1.45+n*.2,.49,14.373,.025,.92,.034,0x935b35);
  box(-.72,1.17,14.8,.062,.22,.058,dark);
  box(-.72,1.485,14.8,.67,.41,.066,metal);
  hit(-1.34,0,13.45,.5,1.06,1.8);
  box(-1.34,.49,13.45,.46,.98,1.8,oak);
  box(-1.34,1.02,13.45,.5,.08,1.8,marble);
  // Waiting bench. Register only once through interiorPilot's seat owner.
  const seats=[{x:-4.04,y:0,z:1.29,yaw:-Math.PI/2,width:2.12,height:.48}];
  hit(1.29,0,4.04,.55,.48,2.12);
  for(const z of [3.28,4.8])box(1.29,.202,z,.48,.404,.116,metal);
  for(let i=-2;i<=2;i++)box(1.29+i*.109,.442,4.04,.102,.076,2.12,oak);
  // Conference key 3 on the architect's drawing. The jamb opposite the lift is
  // separate from the end of the stair rail. Fit the hinge on the north
  // return and open east into the conference room, clear of the lobby.
  // Arc, stiles and automatic actuation are estimates, not operating policy.
  const conference=rooms.find(r=>r.id==='conference');
  const line=conference.z,left=-4.9,right=-3.32,span=right-left,mid=(left+right)/2;
  plan.doors.push([mid,line,span,0]);
  const photo='https://www.cavagnero.com/wp-content/uploads/2017/06/Mark-Cavagnero-UC-Berkeley-Durant-Hall-Interior-Stair-e1564527812606.jpg';
  const pivot=new T.Group();
  pivot.position.set(right,0,line);
  root.add(pivot);
  const pieces=[];
  function panel(parent,id,x,y,z,width,height,depth,type){
    const glass=type!=='metal',frost=type==='frosted';
    const material=new T.MeshStandardMaterial(glass?
      {color:frost?0xe2e3de:0xbed9dc,roughness:frost?.6:.14,transparent:true,
        opacity:frost?.76:.2,depthWrite:false}:{color:metal,roughness:.42,metalness:.5});
    const m=new T.Mesh(new T.BoxGeometry(width,height,depth),material);
    m.position.set(x,y,z);
    m.userData={id:'durant-conference-'+id,revision:3,glass,kind:type,evidence:photo,
      estimated:true,visibility:glass?1-material.opacity:0,transmission:null,
      collision:parent===pivot?'hinged':'fixed',lightSource:false};
    parent.add(m);
    if(parent===pivot){
      const [px,pz]=site(-line,right);
      const contact=store.add(solid(origin.x+px,origin.z+pz,width/2,depth/2,yaw-Math.PI/2,
        base+y-height/2,base+y+height/2,'smooth',{noGrip:true,sweepRadius:span+.18}));
      pieces.push({contact,x,z,width,depth});
    }
  }
  // Full-height fixed contacts end at the clear opening. The lower strip
  // is split too, so no trim or sill remains across the walking surface.
  function screen(id,l,r){
    const w=r-l,c=(l+r)/2;
    hit(c,0,line,w,H,.08);
    for(const y of [.04,H-.04])box(c,y,line,w,.08,.08,metal);
    for(const x of [l+.022,r-.022])box(x,H/2,line,.044,H-.16,.065,metal);
    panel(root,id+'-low',c,.78,line,w-.088,1.4,.038,'frosted');
    panel(root,id+'-high',c,(1.48+H-.08)/2,line,w-.088,H-.08-1.48,.038,'clear');
  }
  screen('south',-6.87,left);
  screen('north',right,-1.73);
  box(mid,H-.04,line,span,.08,.08,metal);
  hit(mid,H-.08,line,span,.08,.08);
  const reach=span-.012;
  panel(pivot,'leaf',-reach/2,(H-.08)/2,0,reach,H-.12,.038,'clear');
  for(const k of [-1,1]){
    panel(pivot,'pull'+k,-reach+.17,1.28,k*.086,.035,.54,.035,'metal');
    for(const h of [1.03,1.53])
      panel(pivot,'mount'+k+'-'+h,-reach+.17,h,k*.04375,.035,.035,.0495,'metal');
  }
  // Positive Y rotation sends local -X into +Z. One transform owns the
  // glass and every pull contact. The graph uses the same fully open stop.
  function pose(t){
    const angle=t*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle);
    pivot.rotation.y=angle;
    for(const p of pieces){
      const x=right+p.x*c+p.z*s,z=line-p.x*s+p.z*c;
      const [px,pz]=site(-z,x),rot=yaw-Math.PI/2+angle;
      const row=p.row;
      row[0]=x;row[2]=z;
      row[3]=p.width*c+p.depth*s;
      row[5]=p.width*s+p.depth*c;
      Object.assign(p.contact,{x:origin.x+px,z:origin.z+pz,c:Math.cos(rot),s:Math.sin(rot)});
    }
  }
  const firstLeaf=obstacles.length;
  function reviewObstacles(){
    const rows=obstacles.slice();
    pieces.forEach((p,i)=>{rows[firstLeaf+i]=p.open});
    return rows;
  }
  for(const p of pieces){
    const x=right+p.z,z=line-p.x,w=p.depth,d=p.width;
    p.open=[x,p.contact.lo-base,z,w,p.contact.top-p.contact.lo,d];
    p.row=p.open.slice();
    obstacles.push(p.row);
    footprints.push({kind:'partition',points:[[x-w/2,z-d/2],[x+w/2,z-d/2],
      [x+w/2,z+d/2],[x-w/2,z+d/2]]});
  }
  let travel=0,lastTime=performance.now(),hold=false;
  pose(0);
  function track(u,v,y,within){
    const now=performance.now(),dt=Math.max(0,Math.min(100,now-lastTime));
    lastTime=now;
    const dz=-u-line;
    // Hold through the full swept sector on either approach, including a
    // reversal or a pause between the end of the glass and the first chair.
    hold=within&&Math.abs(y-base)<1.1&&Math.abs(v-mid)<(hold?2.7:2.05)&&
      dz>-(hold?3.4:2.8)&&dz<(hold?3.25:2.8);
    const next=Math.max(0,Math.min(1,travel+(hold?1:-1)*dt/420));
    if(next!==travel){travel=next;pose(travel*travel*(3-2*travel))}
  }

  // The common slab loop supplies the only floor and ceiling. The east
  // stair cheek closes the south end of the glazed wall up to x=-6.87.
  wall(-10,16.01,.12,7.08);
  wall(-1.67,18.15,.12,2.8);
  wall(-5.835,19.55,8.21,.12,marble);
  const tableZ=16.36;
  hit(-5.835,0,tableZ,5.45,.77,1.85);
  box(-5.835,.732,tableZ,5.45,.076,1.85,0xc79e74);
  for(const x of [-7.8,-3.87])box(x,.347,tableZ,.12,.694,1.42,metal);
  for(const k of [-1,1]){
    lamps.boxAt(-5.835,H-.05,tableZ+k,4.36,.1,.21,0xfff5dd);
    for(let n=0;n<6;n++){
      const x=-8.15+n*.92,z=tableZ+k*1.34;
      hit(x,0,z,.53,1.005,.542);
      box(x,.47,z,.53,.11,.52,metal);
      box(x,.2075,z,.09,.415,.09,dark);
      box(x,.765,z+k*.23,.53,.48,.082,metal);
      seats.push({x:-z,y:0,z:x,yaw:k*Math.PI/2,width:.53,height:.525});
    }
  }
  // Ten 170 mm risers and a return landing, estimated from the
  // architect's interior photo. No access to unverified upper levels.
  const start=6.87,step=.31,rise=.17,run=10*step,back=10.95,soffit=4.35;
  wall(-6.93,10.125,.12,1.61,marble);
  box(-6.825,1.16,10.125,.09,2.32,1.36,oak);
  box(-6.755,1.14,10.125,.05,1.92,1.08,0x895234);
  box(-6.70,1.02,9.65,.06,.09,.09,metal);
  for(const z of [8.55,11.7]){
    for(let n=0;n<10;n++){
      const x=-start-step*(n+.5),y=(n+1)*rise;
      box(x,y/2,z,step,y,1.3,n%2?marble:0xe5e3df);
      hit(x,0,z,step,y,1.3,true);
    }
    const length=back-start-run,last=length/2-back;
    box(last,.85,z,length,1.7,1.3,marble);
    hit(last,0,z,length,1.7,1.3,true);
    for(const k of [-1,1]){
      const edge=z+k*.71;
      box(-8.91,soffit/2,edge,4.08,soffit,.12,marble);
      hit(-8.91,0,edge,4.08,soffit,.12);
      // Keep the rail inside its cheek and return the tip to the wall.
      body.rod(oak,[-7.08,1.08,z+k*.575],[-9.9,2.62,z+k*.575],.035);
      for(const [x,y] of [[-7.08,1.08],[-9.9,2.62]])
        body.rod(oak,[x,y,z+k*.575],[x,y,z+k*.65],.035);
    }
    box(-11.01,soffit/2,z,.12,soffit,1.3,marble);
    hit(-11.01,0,z,.12,soffit,1.3);
    box(-8.91,soffit+.06,z,4.08,.12,1.3,white);
    hit(-8.91,soffit,z,4.08,.12,1.3);
    box(-6.93,(H+soffit)/2,z,.12,soffit-H,1.3,white);
    lamps.boxAt(-10.4,soffit-.045,z,.42,.09,.42,0xfff7ec);
  }
  body.mesh(root);
  const light=lamps.mesh(root);
  light.material.emissive.setHex(0xffedcf);
  light.userData={lightSource:true,glass:false};
  for(const z of [2.12,9.88,14.38,tableZ]){
    const lamp=new T.PointLight(0xffefd6,6,6,2);
    lamp.position.set(z===tableZ?-5.835:0,H-.2,z);
    root.add(lamp);
  }
  // At 90 degrees the open leaf left a walk-in pocket beside the north
  // jamb. Fit its free end 10 cm off the finished wall (estimated stop).
  // With the stop open the 1.64 m clear track remains at the sill.
  const swing=Math.acos(-(1.61-.10-leaf.half)/w);
  const q=store.add(solid(origin.x+a,origin.z+b,w/2,.028,leaf.angle,
    base,base+2.26,'smooth',{noGrip:true,sweepRadius:2.65}));
  const pull=store.add(solid(origin.x+a,origin.z+b,.56,.107,leaf.angle,
    base+1,base+1.47,'smooth',{noGrip:true,sweepRadius:2.65}));
  function sync(){
    const {hinge,half}=leaf;
    q.c=Math.cos(hinge.rotation.y);
    q.s=Math.sin(hinge.rotation.y);
    q.x=origin.x+hinge.position.x-half*q.c;
    q.z=origin.z+hinge.position.z+half*q.s;
    Object.assign(pull,{x:q.x,z:q.z,c:q.c,s:q.s});
  }
  sync();
  // Accessibility graph uses the same stop as the live leaf.
  const stop=Math.cos(swing),depth=Math.sin(swing);
  footprints.push({kind:'partition',points:[[0,-.028],[w,-.028],[w,.028],[0,.028]]
    .map(([d,p])=>[-leaf.half+d*stop-p*depth,d*depth+p*stop])});
  const locate=(u,v)=>rooms.find(r=>v>=r.x-.0001&&v<=r.x+r.w+.0001&&-u>=r.z&&-u<=r.z+r.d+.0001);
  return {group,store,seats,floor,track,solids:createSolids([store]),sweepEntry:true,
    glazedEntryId:door.id,dimensions:{depth:19.55,half:10.95,portico:true,ceiling:H,
      glazedEntry:true,ordinaryShell:false},
    totalHeight:soffit,contains:(u,v)=>!!locate(u,v),
    floorAt(u,v){
      const r=locate(u,v);
      return floor+((r?.id==='near'||r?.id==='far')?
        rise*Math.min(10,Math.max(0,Math.ceil((-v-start)/step))):0);
    },
    roomName:(u,v)=>locate(u,v)?.name||'Durant Hall',
    // The permanent surveyed opening and slab cuts belong to this model.
    bindShopDoor(){sync();return ()=>{leaf.hinge.rotation.y=leaf.angle;sync()}},
    setEntranceProgress(t){leaf.hinge.rotation.y=leaf.angle-t*swing;sync()},
    mapAt(u,v,y){
      const r=locate(u,v);
      if(!r||u>=0||y<base-.4||y>=base+H)return;
      return {plans:[plan],id:'G',name:'Durant Hall',room:r.name||'Entry',x:v,z:-u,
        planAngle:Math.PI/2-yaw,obstacles,reviewObstacles,estimated:true,partial:true,trainingEligible:false};
    },
    dispose(){
      release();
      group.removeFromParent();
      root.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}});
    }
  };
}
