import {bookSpines} from './bookSpines.js';
// The south entrance is the single datum for plans, meshes, seats and collision.
import * as T from 'three';
import {box as solid,createStore,createSolids} from '../../../mechanics/climb/solids.js';
import {buildCirculation} from '../../../maps/submaps/buildCirculation.js';
import {installLifts} from './libraryLifts.js';
import {mcconePlans,point,rise,ids} from './mcconePlan.js';
import {mcconeEdges,southPair} from './mcconeExterior.js';
import {mcconeLibrary} from './mcconeLibrary.js';
import {mcconeDetail} from './mcconeDetail.js';

export function mcconeHall(origin,floor,site,yaw){
  const [a,b]=site(0),base=origin.y+floor,revision=4;
  const group=new T.Group(),root=new T.Group(),store=createStore(),seats=[],obstacles=[];
  group.position.set(origin.x+a,base,origin.z+b);group.rotation.y=yaw;
  group.name='McCone Hall · south';root.rotation.y=-Math.PI/2;group.add(root);
  const plans=mcconePlans(),turns=[],batches=new Map(),pose=new T.Object3D();
  function box(x,y,z,w,h,d,color,finish='plain',rx=0){
    pose.rotation.set(rx,0,0);pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.updateMatrix();
    if(!batches.has(finish))batches.set(finish,[]);
    batches.get(finish).push([pose.matrix.clone(),color]);
  }
  function stop(x,y,z,w,h,d){
    const [u,v]=site(-z,x);
    obstacles.push([x,y,z,w,h,d]);
    return store.add(solid(origin.x+u,origin.z+v,d/2,w/2,yaw,base+y,base+y+h,'smooth',{noGrip:true}));
  }
  function wall(x,y,z,w,h,d,c=0xe2ded2){
    box(x,y+h/2,z,w,h,d,c);return stop(x,y,z,w,h,d);
  }
  function slab(x,y,z,w,d){box(x,y-.1,z,w,.2,d,0xbfbab0,'tile')}
  function seat(x,y,z,angle,width,height){seats.push({x:-z,y,z:x,yaw:angle-Math.PI/2,width,height})}
  function level(plan){
    const y=plan.y,H=rise-.2;
    for(const r of plan.rooms){
      if(r.kind==='stairs'||r.kind==='lift')continue;
      const {x,z,w,d}=r,c=x+w/2,e=z+d/2;
      box(c,y-.01,e,w,.02,d,0xbfbab0,'tile');
      box(c,y+H-.025,e,w,.05,d,0xf1eee6);
      if(Math.min(w,d)>1.1)for(let i=.5,n=Math.ceil(d/5);i<n;i++)
        box(c,y+H-.08,z+d*i/n,.37,.06,.92,0xfff6df,'lamp');
    }
    mcconeEdges(plan,(x,z,w,d,open,enclosed,outside,fixed)=>{
      if(open){
        if(enclosed)box(x,y+H-.36,z,w,.72,d,0xe2ded2);
        return;
      }
      if(outside||fixed)stop(x,y,z,w,H,d);
      else wall(x,y,z,w,H,d);
      if(!outside)box(x,y+.065,z,w+.008,.13,d+.008,0x73675d);
    });
    // Evacuation leaves remain closed until the two exterior landings
    // have a verified physical connection. No jump to the south lobby.
    for(const {kind,x,z,face} of plan.features)if(kind==='exit'){
      for(const sign of [-1,1]){
        box(x-face*.082,y+1.14,z+sign*.437,.054,2.28,.862,0x526366);
        box(x-face*.134,y+1.02,z+sign*.437,.064,.065,.76,0xb9b6ac);
      }
      box(x-face*.09,y+2.32,z,.09,.08,1.83,0x353f41);
    }
    for(const {x,z,w,dir,run,depth,first,last} of plan.stairs){
      for(const s of [-1,1])wall(x+s*w,y,z+dir*depth/2,.09,rise,depth);
      wall(x,y,z+dir*depth,2*w,rise,.1);
      if(first||last)wall(x+(first?1:-1)*w/2,y,z,w,1.03,.09,0x716d65);
      if(last){box(x,y+H,z+dir*depth/2,2*w,.12,depth,0xe4dfd6);continue}
      wall(x,y,z+dir*run/2,.09,rise,run);
      const t={x,y:y+rise/2,z:z+dir*(run+depth)/2,w:2*w,d:depth-run};
      slab(t.x,t.y,t.z,t.w,t.d);turns.push(t);
      for(const s of [-1,1])box(x+s*(w-.1),y+rise*(s>0?.75:.25)+.88,z+dir*run/2,
        .055,.055,Math.hypot(run,rise/2),0x695848,'oak',s*dir*Math.atan2(rise/2,run));
    }
    const furnish=plan.id==='G'?mcconeLibrary:mcconeDetail;
    furnish({plan,point,seat,stop,box,wall});
  }
  for(const f of plans)level(f);
  const circulation=buildCirculation(plans,{slab,wall,covered:(f,r)=>r.kind!=='stairs'});
  const liftBanks=plans[0].lifts.map(({id,x,z})=>({id,xs:[x],z,dir:-1,name:id,levels:ids}));
  const lift=installLifts({T,root,box,wall,zone:()=>{},base,plans,liftBanks});
  lift.bind((x,z)=>stop(x,0,z,1.57,2.56,.12));
  for(const [kind,rows] of batches){
    const lamp=kind==='lamp';
    const mat=lamp?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.84});
    if(kind==='books')bookSpines(mat);
    else if(!lamp){
      const bytes=new Uint8Array(64*64*4);
      for(let i=0;i<4096;i++){
        const x=i%64,z=i>>6;
        const tone=kind==='tile'&&(!x||!z)?180:
          kind==='oak'?228+14*Math.cos(x*.58+Math.sin(z*.196)):240+(i*73%13);
        bytes.set([tone,tone,tone,255],4*i);
      }
      const tex=new T.DataTexture(bytes,64,64);
      tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;
      tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
      mat.map=tex;
      mat.onBeforeCompile=shader=>{
        shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
          #include <uv_vertex>
          vec3 ev=(instanceMatrix*vec4(position,1.)).xyz;
          vMapUv=(abs(normal.y)>.5?ev.xz:abs(normal.x)>.5?ev.zy:ev.xy)/.61;
        `);
      };
    }
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),mat,rows.length);
    rows.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))});
    mesh.userData={id:'mccone-'+kind,revision,glass:false,lightSource:lamp,estimated:true};
    root.add(mesh);
  }

  // Interior privacy leaf. The same portal array also cuts both plan
  // edges and supplies the map. Hinge hand and finish are estimates.
  function singleDoor(plan){
    const [x,z,,span]=plan.singleDoor;
    const pivotZ=z-span/2+.01, length=span-.02, height=rise-.2-.72-.025;
    const hinge=new T.Group();
    hinge.name='McCone 464';
    hinge.position.set(x,plan.y,pivotZ);
    root.add(hinge);
    const parts=[
      [0,height/2+.012,length/2,.046,height,length,0x83694f],
      [0,.155,length/2,.051,.265,length-.025,0x9c9991],
      [0,1.03,length-.10,.053,.24,.07,0xb4b1a6],
      [0,1.03,length-.095,.116,.036,.036,0x787973]
    ];
    for(const side of [-1,1])parts.push([side*.052,1.03,length-.152,.019,.029,.14,0xbcb9ad]);
    const leaf=new T.InstancedMesh(new T.BoxGeometry(),
      new T.MeshStandardMaterial({roughness:.68}),parts.length);
    parts.forEach(([a,b,c,w,h,d,color],i)=>{
      pose.rotation.set(0,0,0);pose.position.set(a,b,c);pose.scale.set(w,h,d);
      pose.updateMatrix();leaf.setMatrixAt(i,pose.matrix);leaf.setColorAt(i,new T.Color(color));
    });
    leaf.userData={id:'mccone-464-leaf',revision,glass:false,estimated:true};
    hinge.add(leaf);
    // Index once at the hinge. Include the levers in the sweep envelope.
    const [u,v]=site(-pivotZ,x);
    const hit=store.add(solid(origin.x+u,origin.z+v,.062,length/2,yaw-Math.PI/2,
      base+plan.y,base+plan.y+height+.012,'smooth',{noGrip:true,sweepRadius:length+.08}));
    const matrix=new T.Matrix4();
    group.updateMatrix();root.updateMatrix();
    const hallFrame=new T.Matrix4().multiplyMatrices(group.matrix,root.matrix);
    function move(t){
      hinge.rotation.y=t*t*(3-2*t)*Math.PI/2;
      hinge.updateMatrix();
      const m=matrix.multiplyMatrices(hallFrame,hinge.matrix).elements;
      hit.c=m[0];hit.s=m[8];
      // group.matrix already includes the world origin. Transform the local +Z midpoint once.
      hit.x=m[12]+length*.5*m[8];
      hit.z=m[14]+length*.5*m[10];
    }
    move(0);
    let t=0,open=false,last=performance.now();
    return (px,pz,h)=>{
      const now=performance.now(),dt=Math.min(70,now-last);
      last=now;
      const dx=px-x,dz=Math.abs(pz-z);
      const above=h-plan.y;
      if(above< -1.55||above>2.45||dx< -2.15||dx>2.52||dz>1.6)open=false;
      else if(dx> -1.72&&dz<.82)open=true;
      const next=Math.max(0,Math.min(1,t+(open?dt:-dt)/310));
      if(next!==t){t=next;move(t)}
    };
  }
  const single=plans.find(f=>f.singleDoor);
  const trackSingle=single&&singleDoor(single);
  const closest=y=>plans.reduce((a,b)=>Math.abs(b.y-y)<Math.abs(a.y-y)?b:a);
  const covers=(r,x,z)=>x>=r.x-.005&&x<=r.x+r.w+.005&&z>=r.z-.005&&z<=r.z+r.d+.005;
  function surface(x,z,y){
    const car=lift.surface(x,z,undefined,y);
    if(car!=null)return car;
    const path=circulation.surface(x,z,y);
    if(path!=null)return path;
    for(const t of turns)if(Math.abs(x-t.x)<=t.w/2&&Math.abs(z-t.z)<=t.d/2&&Math.abs(t.y-y)<1.4)return t.y;
    return closest(y).y;
  }
  // +u faces the plaza. Positive rotation on the +v jamb folds into G.
  // The exterior keeps the pair mounted when the rooms stream out.
  const {pivot,depth,width,height,thickness}=southPair;
  const contacts=[-1,1].map(side=>{
    // Index around the jamb once. Only the exterior hinge moves the box.
    const [px,pz]=site(depth,side*pivot);
    const hit=store.add(solid(origin.x+px,origin.z+pz,thickness/2,width/2,yaw,base,base+height,
      'smooth',{noGrip:true,sweepRadius:width+thickness}));
    const [x,z]=site(depth,side*(pivot-width/2));
    hit.x=origin.x+x;hit.z=origin.z+z;
    return hit;
  });
  let swing,progress=0,insideTravel=1,stamp=0,near=true;
  function position(t){
    if(progress===t)return;
    progress=t;
    swing?.(t*Math.PI/2,contacts,origin);
  }
  // The shared pilot keeps the visit active anywhere inside the building.
  // Close beyond the lobby and reverse from the current pose on return.
  function lobby(u,v,h,inside){
    const now=performance.now(),dt=Math.min(80,Math.max(0,now-stamp));
    stamp=now;
    if(!inside||!swing||progress<1&&insideTravel===1)return;
    const d2=u*u+v*v+(h-base)**2;
    if(d2<3.6**2)near=true;
    if(d2>4.1**2)near=false;
    insideTravel=Math.max(0,Math.min(1,insideTravel+(near?dt:-dt)/350));
    position(insideTravel*insideTravel*(3-2*insideTravel));
  }
  const hall={group,store,seats,floor,solids:createSolids([store]),glazedEntryId:'campus-slot-56-south',
    sweepEntry:true,dimensions:{portico:true,depth:74.2,half:16.6,ceiling:rise-.25,glazedEntry:true,ordinaryShell:false},
    totalHeight:6*rise,contains:(u,v)=>u<=0&&u>=-74.2&&v>=-16.6&&v<=9.1,
    floorAt:(u,v,h)=>floor+surface(v,-u,h-base),
    setEntranceProgress(t){
      swing??=hall.venue?.source?.mcconeSwing;
      if(!t){insideTravel=1;near=true;stamp=0}
      position(t);
    },
    track(u,v,h,inside){
      trackSingle?.(v,-u,h-base);
      lift.tick(v,-u,h-base,inside);
      lobby(u,v,h,inside);
    },
    mapAt(u,v,h){
      const x=v,z=-u,car=lift.ridingFrom(x,z),f=car??closest(h-base);
      const r=f.rooms.find(q=>covers(q,x,z));
      if(!r&&!car&&z>0)return;
      return {plans,id:f.id,x,z,name:'McCone Hall',room:r?.name||f.floorLabel,
        planAngle:Math.PI/2-yaw,circulation,liftStops:lift.stops,obstacles};
    },
    dispose(){
      position(0);
      lift.dispose();group.removeFromParent();
      root.traverse(m=>{
        if(!m.isMesh)return;
        m.dispose?.();m.geometry.dispose();m.material.map?.dispose();m.material.dispose();
      });
    }};
  return hall;
}
