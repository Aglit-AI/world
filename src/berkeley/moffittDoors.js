// Moffitt Library · campus-slot-29. South F3 and east F4, UC Library
// August 2026 plans pp 3–4, ODAC Lower and Upper entrance photographs.
// The retained FSM survey sill is the common plan origin. X east, Z south.
import * as T from 'three';

const live=new WeakMap();
const L=Math.hypot(29.3,8),c=29.3/L,s=8/L;
const X=-274.15,Z=-27.4,angle=Math.atan2(s,c);
const at=(x,z)=>[X+c*x+s*z,Z-s*x+c*z];
const banks=[-2.5,0,2.5];
const east=45.2,terrace=-15.3,rise=4.04,main=9.32;
const datum=ground=>ground(X,Z);
const metal=0x363b39;

// UC Library F3, August 2026. The two south openings share the same
// lobby floor. Flatten only the terrace corners, then meet the survey
// over the adjoining hillside. Mesh and walking probes read this grid.
export function moffittGrade(x,z,height){
  const u=(x-X)*c-(z-Z)*s,v=(x-X)*s+(z-Z)*c;
  const t=Math.max(0,(-3-u)/8,(u-15.6)/14,(-3.5-v)/5,(v-5.7)/15);
  if(t>=1)return height;
  // Unmodified survey at FSM centre, in metres relative to Berkeley.
  return T.MathUtils.lerp(-17.913,height,t*t*(3-2*t));
}

// Both south gaps can lie within one survey edge or contact.
export function moffittCuts(i,x,z,u,v,ground){
  if(i!==2&&i!==5&&i!==6)return [];
  const upper=i!==2;
  const along=upper?(x,z)=>(x-X)*s+(z-Z)*c:(x,z)=>(x-X)*c-(z-Z)*s;
  const a=along(x,z),d=along(u,v)-a;
  if(Math.abs(d)<.001)return [];
  const y=datum(ground)+(upper?rise:0),gaps=[];
  for(const [center,radius] of upper?[[terrace,1.5]]:[[0,1.2],[main,3.75]]){
    const m=(center-a)/d,r=radius/Math.abs(d);
    const lo=Math.max(0,m-r),hi=Math.min(1,m+r);
    if(hi-lo>.00001)gaps.push({lo,hi,y,head:y+2.85});
  }
  return gaps.sort((a,b)=>a.lo-b.lo);
}

// Keep each surveyed entrance segment in the same deferred wall pass as
// its neighbours. openPanes needs the whole face to resolve the glass above
// the doors. wallWithGlass subtracts both kinds of opening in one pass.
export function moffittShell(i,a,b,openings,ground){
  const gaps=moffittCuts(i,a[0],a[2],b[0],b[2],ground);
  if(!gaps.length)return false;
  const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
  for(const {lo,hi,y,head} of gaps){
    const mid=(lo+hi)/2;
    openings.push({x:a[0]+dx*mid,z:a[2]+dz*mid,nx:dz/len,nz:-dx/len,
      w:len*(hi-lo),lo:y-.03,hi:head});
  }
  return true;
}

export const moffittDatum=datum;

export function moffittContact(i,x,z,u,v,ground,wall,store,offset,solid,top){
  const gaps=moffittCuts(i,x,z,u,v,ground);
  if(!gaps.length)return false;
  const dx=u-x,dz=v-z;
  let start=0;
  for(const {lo,hi,y,head} of gaps){
    wall(x+dx*start,z+dz*start,x+dx*lo,z+dz*lo);
    const m=(lo+hi)/2;
    const band=(low,high)=>store.add(solid(offset.x+x+dx*m,offset.z+z+dz*m,
      Math.hypot(dx,dz)*(hi-lo)/2,.18,-Math.atan2(dz,dx),low,high,'wall'));
    band(-Infinity,offset.y+y-.05);
    band(offset.y+head,top);
    start=hi;
  }
  wall(x+dx*start,z+dz*start,u,v);
  return true;
}

export function installMoffitt(b,parent,ground,contact,signs){
  const floor=datum(ground),landing=floor;
  const contacts=[],pairs=[],root=new T.Group();
  root.name='Moffitt · permanent entrances';
  root.position.set(X,floor,Z);root.rotation.y=angle;
  parent.add(root);
  const cube=new T.BoxGeometry(),paint=new T.MeshStandardMaterial({roughness:.63});
  const glass=new T.MeshStandardMaterial({color:0xa6c2c4,roughness:.19,
    transparent:true,opacity:.29,depthWrite:false});
  const matrix=new T.Matrix4(),pose=new T.Object3D();
  const fixed=[];
  function render(parent,rows,material){
    const mesh=new T.InstancedMesh(cube,material,rows.length);
    rows.forEach(([x,y,z,w,h,d,color,rotation=0],i)=>{
      pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.z=rotation;pose.updateMatrix();
      mesh.setMatrixAt(i,pose.matrix);
      if(color!=null)mesh.setColorAt(i,new T.Color(color));
    });
    mesh.userData={glass:material===glass,lightSource:false};
    mesh.receiveShadow=material!==glass;
    parent.add(mesh);
  }
  function bank(id,x,z,y,yaw,half,wood=false){
    const local=new T.Group(),[px,pz]=at(x,z),normal=angle+yaw;
    local.position.set(x,y-floor,z);local.rotation.y=yaw;local.name=id;
    root.add(local);
    const entry={id,x:px,z:pz,y,normal,length:half*2,primary:wood,
      floorId:yaw?'4':'3',glazedEntry:true,doorType:'hinged',openShell:true};
    b.doors.push(entry);
    const frame=[],panes=[],leaves=[],pivot=half-.11,width=pivot-.006;
    const finish=wood?0x9d5334:metal;
    function hit(t,w,h,d){
      if(!contact)return;
      const q=contact(px+t*Math.cos(normal),pz-t*Math.sin(normal),w,d,normal,y,y+h,2.6);
      contacts.push(q);return q;
    }
    frame.push([0,2.79,0,2*half,.12,.21,metal],[0,2.43,0,2*half,.09,.16,metal]);
    // The east shell is offset from the diagram by about 46 cm. Line the full depth of the cut.
    if(yaw){
      for(const side of [-1,1])frame.push([side*(half-.045),1.42,.3,.09,2.84,.38,metal]);
      frame.push([0,2.79,.3,2*half,.12,.38,metal]);
    }
    panes.push([0,2.602,0,2*half-.16,.25,.02]);
    for(const side of [-1,1]){
      const jamb=side*(half-.048);
      frame.push([jamb,1.36,0,.096,2.72,.22,metal]);
      hit(jamb,.096,2.72,.22);
      const hinge=new T.Group();
      hinge.name=id+(side<0?'/left':'/right');
      hinge.position.set(side*pivot,0,.04);
      local.add(hinge);
      const center=-side*width/2,handle=-side*(width-.125);
      const bars=[[center,.126,0,width,.228,.088,finish],
        [center,2.318,0,width,.132,.088,finish]];
      for(const edge of [.045,width-.045])bars.push([-side*edge,1.246,0,.09,2.012,.088,finish]);
      const lights=[];
      if(!yaw){
        bars.push([center,1.02,0,width-.18,.12,.088,finish]);
        lights.push([center,.6,0,width-.18,.72,.021],[center,1.666,0,width-.18,1.172,.021]);
      }else lights.push([center,1.246,0,width-.18,2.012,.021]);
      for(const face of [-1,1]){
        bars.push([handle,1.04,face*.09,.031,yaw ? .91 : .31,.032,0x958b78]);
        for(const dy of [-1,1])bars.push([handle,1.04+dy*(yaw ? .42 : .13),face*.063,.033,.033,.056,metal]);
      }
      render(hinge,bars,paint);render(hinge,lights,glass);
      const q=hit(side*pivot,width,2.39,.15);
      if(q){
        const ox=q.x,oz=q.z;
        leaves.push(t=>{
          // Same hinge, glass, fittings and oriented contact at every angle.
          hinge.rotation.y=side*t*Math.PI/2;
          hinge.updateMatrix();
          matrix.makeRotationY(normal).multiply(hinge.matrix);
          const m=matrix.elements;
          q.c=m[0];q.s=m[8];
          q.x=ox+Math.sin(normal)*.04+center*m[0];
          q.z=oz+Math.cos(normal)*.04+center*m[2];
        });
      }
    }
    render(local,frame,paint);render(local,panes,glass);
    for(const move of leaves)move(0);
    pairs.push({entry,x,z,y,half,leaves,travel:0,near:false});
    return entry;
  }
  const primary=bank('campus-slot-29',0,0,floor,0,1.2,true);
  for(const [i,d] of banks.entries())bank('moffitt-south-'+(i+1),main+d,0,landing,0,1.04);
  bank('moffitt-east',east,terrace,floor+rise,Math.PI/2,1.5);
  const sky=0xc8c2b2;
  for(const dx of [-3.75,-1.25,1.25,3.75]){
    fixed.push([main+dx,landing-floor+1.43,0,.42,2.86,.66,sky]);
    const [x,z]=at(main+dx,0);
    if(contact)contacts.push(contact(x,z,.42,.66,angle,landing,landing+2.86));
  }
  const [ax,az]=at(main,0);
  fixed.push([main,landing-floor+3.1,.53,8.22,.5,1.94,sky]);
  // ODAC shows the south opener on the pier beside the left pair.
  fixed.push([main-1.25,landing-floor+1.02,.36,.11,.27,.06,metal],
    [main-1.25,landing-floor+1.02,.395,.078,.095,.013,0xada997]);
  signs.push({name:'JAMES K. MOFFITT UNDERGRADUATE LIBRARY',engraved:true,
    theme:{tint:'#393835'},front:{a:ax,c:az,nx:s,nz:c,l:7.9},
    projection:1.52,plaque:landing+3.1,letterHeight:.185});
  // South landing and terrace stay under the frames before room streaming.
  fixed.push([main,landing-floor-.085,1.3,7.5,.17,2.6,0xb9b7ab],
    [east+4,rise-.09,-28,8,.18,30,0xbcb5a7]);
  const delta=ground(...at(56.7,terrace))-floor-rise;
  fixed.push([54.95,rise+delta/2-.075,terrace,Math.hypot(3.5,delta),.15,3,0xb9b7ab,Math.atan2(delta,3.5)]);
  if(contact){
    // Roof contacts provide the same landing while the room is streaming.
    function deck(x,z,w,d,y,h,tilt){
      const [a,b]=at(x,z);
      const q=contact(a,b,w,d,angle,y-h,y);
      q.kind='roof';
      if(tilt){
        const base=q.top;
        q.sampleTop=u=>base+tilt*(u/w+.5);
        q.top+=Math.max(0,tilt);
        q.lo+=Math.min(0,tilt);
      }
    }
    deck(main,1.3,7.5,2.6,landing,.17);
    deck(east+4,-28,8,30,floor+rise,.18);
    deck(54.95,terrace,3.5,3,floor+rise,.15,delta);
  }
  render(root,fixed,paint);
  live.set(primary,{pairs,contacts,stamp:0});
}

export function moffittContacts(door){return live.get(door)?.contacts??[]}

export function moffittApproach(venue,px,pz,base,ground,feet){
  const state=live.get(venue.threshold);
  if(!state)return;
  const x=(px-X)*c-(pz-Z)*s,z=(px-X)*s+(pz-Z)*c;
  const now=performance.now(),dt=Math.min(50,Math.max(0,now-state.stamp))/390;
  state.stamp=now;
  let best=Infinity,selected;
  for(const pair of state.pairs){
    const {entry,y,half,leaves}=pair,east=entry.floorId==='4';
    const d=east?x-pair.x:z,t=east?z-pair.z:x-pair.x;
    const d2=d*d+t*t;
    if(d2<best){best=d2;selected=pair}
    const pad=pair.near ? .56 : .13;
    const hold=Math.abs(feet-base-y)<1.7&&Math.abs(d)<(pair.near?4.3:3.35)&&Math.abs(t)<half+pad;
    if(hold!==pair.near){
      pair.near=hold;
      pair.turn=pair.travel>0&&pair.travel<1 ? .18 : 0;
    }
    const step=pair.turn?dt*(1-pair.turn/.18):dt;
    if(pair.turn)pair.turn=Math.max(0,pair.turn-dt);
    const travel=Math.max(0,Math.min(1,pair.travel+(hold?step:-step)));
    if(pair.travel===travel)continue;
    pair.travel=travel;
    for(const move of leaves)move(travel*travel*(3-2*travel));
  }
  // Approach marker only. The survey datum and all physical objects stay put.
  const upper=selected.entry.floorId==='4',mainDoor=!upper&&!selected.entry.primary;
  const along=upper?Math.min(56.7,Math.max(east,x)):selected.x;
  const out=upper?terrace:mainDoor?Math.min(2.6,Math.max(0,z)):0;
  const [a,b]=at(along+(upper?venue.offset:0),out+(upper?0:venue.offset));
  venue.x=a;venue.z=b;
  venue.entryYaw=venue.yaw+(upper?Math.PI/2:0);
  venue.entryHeight=upper&&along>53.2?ground(a,b,true):selected.y;
  venue.door.y=base+venue.entryHeight;
}

