// Moffitt Undergraduate Library · campus-slot-29. Edit this file.
// No imports or mount side effects. The shell adapter owns one door registry.
// Floor data and fittings initialize through the existing lazy library adapters.
const survey={stacksZ:-16,rise:4.04,eastWall:45.2,terraceDoor:-15.3,main:9.32};

// Street grade, shell, live entrances and permanent facade
export function moffittExterior(T){
// Moffitt Library · campus-slot-29. South F3 and east F4, UC Library
// August 2026 plans pp 3–4, ODAC Lower and Upper entrance photographs.
// The retained FSM survey sill is the common plan origin. X east, Z south.

const live=new WeakMap();
const L=Math.hypot(29.3,8),c=29.3/L,s=8/L;
const X=-274.15,Z=-27.4,angle=Math.atan2(s,c);
const at=(x,z)=>[X+c*x+s*z,Z-s*x+c*z];
const banks=[-2.5,0,2.5];
const {eastWall:east,terraceDoor:terrace,rise,main}=survey;
const datum=ground=>ground(X,Z);
const metal=0x363b39;

// UC Library F3, August 2026. The two south openings share the same
// lobby floor. Flatten only the terrace corners, then meet the survey
// over the adjoining hillside. Mesh and walking probes read this grid.
function moffittGrade(x,z,height){
  const u=(x-X)*c-(z-Z)*s,v=(x-X)*s+(z-Z)*c;
  const t=Math.min(
    Math.max(0,(-3-u)/8,(u-15.6)/14,(-3.5-v)/5,(v-5.7)/15),
    Math.max(0,(-10.6-u)/5,(u+2)/4,(.4-v)/3,(v-5.6)/6));
  if(t>=1)return height;
  // Unmodified survey at FSM centre, in metres relative to Berkeley.
  return T.MathUtils.lerp(-17.913,height,t*t*(3-2*t));
}

// Both south gaps can lie within one survey edge or contact.
function moffittCuts(i,x,z,u,v,ground){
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
  // F3 east link under F4 terrace. UC Library sheet 3 gives direction,
  // not surveyed section or coordinates. Keep both heights on one face.
  if(upper){
    const m=(survey.stacksZ-a)/d,r=1.4/Math.abs(d);
    const lo=Math.max(0,m-r),hi=Math.min(1,m+r);
    if(hi-lo>.00001)gaps.push({lo,hi,y:y-rise,head:y-rise+2.85});
  }
  return gaps.sort((a,b)=>a.lo-b.lo);
}

// Keep each surveyed entrance segment in the same deferred wall pass as
// its neighbours. openPanes needs the whole face to resolve the glass above
// the doors. wallWithGlass subtracts both kinds of opening in one pass.
function moffittShell(i,a,b,openings,ground){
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

const moffittDatum=datum;

function moffittContact(i,x,z,u,v,ground,wall,store,offset,solid,top){
  const gaps=moffittCuts(i,x,z,u,v,ground);
  if(!gaps.length)return false;
  const dx=u-x,dz=v-z;
  const stops=[0,1,...gaps.flatMap(g=>[g.lo,g.hi])].sort((a,b)=>a-b);
  for(let j=1;j<stops.length;j++){
    const lo=stops[j-1],hi=stops[j];
    if(hi<=lo)continue;
    const m=(lo+hi)/2;
    const cuts=gaps.filter(g=>m>=g.lo&&m<=g.hi).sort((a,b)=>a.y-b.y);
    if(!cuts.length){
      wall(x+dx*lo,z+dz*lo,x+dx*hi,z+dz*hi);
      continue;
    }
    const band=(low,high)=>store.add(solid(offset.x+x+dx*m,offset.z+z+dz*m,
      Math.hypot(dx,dz)*(hi-lo)/2,.18,-Math.atan2(dz,dx),low,high,'wall'));
    let low=-Infinity;
    for(const cut of cuts){
      const sill=offset.y+cut.y-.05;
      if(sill>low)band(low,sill);
      low=Math.max(low,offset.y+cut.head);
    }
    if(top>low)band(low,top);
  }
  return true;
}

function installMoffitt(b,parent,ground,contact,signs){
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
      // ODAC lower entry. The two notices move with the right leaf.
      if(id==='moffitt-south-3'&&side===1){
        bars.push([center,1.4,.018,.195,.28,.012,0xeceada],
          [center,1.47,.026,.16,.055,.006,0x538ab8],
          [center-.23,1.4,.018,.19,.11,.012,metal]);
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
  // Vertical reveals in the cast piers and the blue receptacle in the east return.
  for(const dx of [-3.75,-1.25,1.25,3.75]){
    for(const t of [-.16,0,.16])
      fixed.push([main+dx+t,1.44,.344,.045,2.75,.044,0xded6c4]);
    fixed.push([main+dx,.065,.34,.42,.13,.08,0xa79f8f]);
  }
  const binX=main+4.52;
  fixed.push([binX,.54,.84,.84,1.09,.74,0x254779],
    [binX,1.11,.84,.88,.1,.78,0x375b96],
    [binX,.92,1.218,.65,.17,.03,0x202937],
    [binX,.79,1.25,.72,.065,.12,metal]);
  if(contact){
    const [px,pz]=at(binX,.84);
    contacts.push(contact(px,pz,.88,.82,angle,floor,floor+1.16));
  }
  for(let i=0;i<10;i++)for(let j=0;j<5;j++)
    fixed.push([main+(i-4.5)*1.12,.008,.54+j*1.08,1.108,.024,1.068,
      [0xbcb6a9,0xb6afa2,0xc3bcaf][(i+2*j)%3]]);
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
  const slope=Math.atan2(delta,3.5);
  fixed.push([54.95+.075*Math.sin(slope),rise+delta/2-.075*Math.cos(slope),terrace,Math.hypot(3.5,delta),.15,3,0xb9b7ab,slope]);
  if(contact){
    // Roof contacts provide the same landing while the room is streaming.
    function deck(x,z,w,d,y,h,tilt){
      const [a,b]=at(x,z);
      const q=contact(a,b,w,d,angle,y-h,y);
      q.kind='roof';
      if(x===main)q.stair=true;
      if(tilt){
        const base=q.top;
        q.sampleTop=(px,pz)=>base+tilt*Math.max(0,Math.min(1,((px-q.x)*q.c-(pz-q.z)*q.s)/w+.5));
        q.top+=Math.max(0,tilt);
        q.lo+=Math.min(0,tilt);
      }
    }
    deck(main,2.7,11.2,5.4,landing+.02,.19);
    deck(east+4,-28,8,30,floor+rise,.18);
    deck(54.95,terrace,3.5,3,floor+rise,.15,delta);
  }
  // FSM south patio, west of the lower doorway. Rise, paving and furniture
  // are estimates. Keep the centre approach clear of the three broad steps.
  function patio(x,z,w,d,base,h,tint,solid=true){
    fixed.push([x,base+h/2,z,w,h,d,tint]);
    if(contact&&solid){
      const [px,pz]=at(x,z);
      const q=contact(px,pz,w,d,angle,floor+base,floor+base+h);
      q.kind='roof';
    }
  }
  const paving=0xcac4b6,seat=0x996542;
  patio(-6.6,3,8,5.2,-.15,.60,0xa39c8f);
  for(let i=0;i<8;i++)for(let j=0;j<5;j++)
    patio(-10.1+i,.92+j*1.04,.985,1.025,.438,.015,[paving,0xc4bdad,0xd1cabc][(i+2*j)%3],false);
  for(let i=0;i<2;i++){
    const x=-2.4+.4*i,top=.30-.15*i;
    patio(x,3,.4,5.2,-.06,top+.06,paving);
    patio(x+.16,3,.06,5.18,top,.003,0xe4decf,false);
  }
  for(const [x,z,w,d] of [[-10.47,3,.26,5.2],[-6.5,5.47,7.7,.26]]){
    patio(x,z,w,d,.45,.39,0xaca599);
    patio(x,z,w+.06,d+.06,.84,.07,paving);
  }
  for(const x of [-8.75,-5.35]){
    patio(x,3,.16,.16,.45,.70,metal);
    patio(x,3,1.42,.78,1.15,.055,seat);
    for(const side of [-1,1]){
      const z=3+side*.88;
      for(const dx of [-.53,.53])patio(x+dx,z,.07,.34,.45,.39,metal);
      patio(x,z,1.46,.4,.84,.065,seat);
    }
  }
  render(root,fixed,paint);
  live.set(primary,{pairs,contacts,stamp:0});
}

function moffittContacts(door){return live.get(door)?.contacts??[]}

function moffittApproach(venue,px,pz,base,ground,feet){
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

// Moffitt Undergraduate Library. The reference elevation shows a deep
// canopy, pierced concrete guards and shaded study bands above a sloped path.
// https://capitalstrategies.berkeley.edu/moffitt-renovation
// Bay spacing and terrace levels are estimates. Keep the surveyed roof,
// southern cafe threshold and shop geometry in their original world frame.
function moffittFront(b,{i,ring,sign,ground,box,tri,quad,signs,parent,contact}){
  if(ring!==b.rim[0]||ring.length!==8||i<0||i>=8)return false;
  const [a,c]=ring[i],[h,k]=ring[(i+1)%ring.length];
  const length=Math.hypot(h-a,k-c),u=(h-a)/length,v=(k-c)/length;
  const nx=sign*v,nz=-sign*u,yaw=-Math.atan2(v,u);
  if(i===2)fsmTerraceDetail({a,c,u,v,nx,nz,yaw,ground,box,tri,quad});
  const top=b.eave;
  const stone='#b7b2a7',cap='#dfdcd1',edge='#8b8881',shadow='#4e514f',bronze='#373c3c';
  const block=(t,y,w,H,d,out,color,role)=>box(a+u*t+nx*out,y,c+v*t+nz*out,w,H,d,yaw,color,role);
  const grade=t=>ground(a+u*t,c+v*t);
  const gaps=[];
  for(const cut of moffittCuts(i,a,c,h,k,ground)){
    // Deep guards sit outward of the measured face. Clear the door head
    // and leave room at the turns for the actual bronze jamb returns.
    gaps.push({lo:cut.lo*length-.045,hi:cut.hi*length+.045,foot:cut.y-.25,head:cut.head+.06});
  }
  if(i===2)installMoffitt(b,parent,ground,contact,signs);
  // Eaves and floors stay level across the grade. Only the downhill
  // elevations expose the lower tiers. Clip each course at actual shops.
  function span(lo,hi,y,H,d,out,color,role){
    let left=lo;
    for(const g of gaps){
      if(y+H*.5<=(g.foot??-Infinity)||y-H*.5>=g.head||g.hi<=left||g.lo>=hi)continue;
      if(g.lo>left)block((left+g.lo)*.5,y,g.lo-left,H,d,out,color,role);
      left=g.hi;
    }
    if(hi>left)block((left+hi)*.5,y,hi-left,H,d,out,color,role);
  }
  gaps.sort((a,b)=>a.lo-b.lo);
  const corner=i===0||i===1||i===2||i===5;
  const end=i===0||i===1||i===4||i===7;
  const band=(y,H,depth,out,color)=>span(corner?-out-depth/2:0,length+(end?out+depth/2:0),y,H,depth,out,color);
  band(top-.22,.53,1.92,.91,stone);
  band(top+.06,.08,1.99,.93,cap);
  band(top-.54,.13,1.83,.88,shadow);
  const n=Math.max(1,Math.round(length/6)),pitch=length/n;
  const heights=Array.from({length:n+1},(_,j)=>grade(j*pitch));
  // Register the bands to the permanent F3 sill. The measured roof edge
  // is about .45 m higher than four nominal rises above the threshold.
  const sill=moffittDatum(ground);
  for(let row=1;row<=5;row++){
    const floor=sill+(4-row)*rise;
    if(floor+rise<Math.min(...heights))break;
    for(let j=0;j<n;j++){
      const lo=j*pitch,hi=lo+pitch;
      const bottom=Math.max(floor+.22,Math.min(heights[j],heights[j+1])+.13);
      const head=(row===1?top:floor+rise)-.54;
      if(head-bottom<.65)continue;
      // One sheet per clear span. The concrete piers and bronze divisions
      // remain separate, and span() keeps both accessible entries clear.
      span(lo,hi,(bottom+head)/2,head-bottom,.08,.087,bronze,'pane');
      const panes=Math.max(2,Math.round(pitch/1.52));
      for(let p=0;p<panes;p++){
        const start=lo+p*pitch/panes;
        span(start,start+.075,(bottom+head)/2,head-bottom,.14,.18,bronze);
      }
      span(lo,hi,head-.48,.08,.11,.18,bronze);
      // A ground-level threshold has neither a cantilever nor a guard.
      // Require space under the projecting fascia at both ends of the bay.
      if(floor-.34<=Math.max(heights[j],heights[j+1]))continue;
      const ledge=(y,h,d,out,tint)=>{
        const reach=out+d/2;
        span(lo-(!j&&corner?reach:0),hi+(j===n-1&&end?reach:0),y,h,d,out,tint);
      };
      ledge(floor-.03,.43,1.57,.75,edge);
      ledge(floor+.14,.17,1.62,.77,cap);
      ledge(floor-.29,.1,1.44,.7,shadow);
      // Small openings between the solid upstand and concrete rail.
      span(lo,hi,floor+.49,.64,.25,1.36,(j+row)%3?stone:'#afa99e');
      span(lo,hi,floor+1.16,.17,.32,1.36,cap);
      for(let p=0;p<3;p++){
        const t=lo+p*pitch/3;
        span(t,t+.18,floor+.94,.31,.24,1.36,cap);
      }
    }
  }
  // Cast concrete cores at the turns. A few reveals mark the formwork
  // without generating a separate material or mesh per panel.
  for(let j=0;j<n;j++){
    const t=j*pitch,core=(!j&&corner)||n>5&&j===Math.floor(n*.65);
    const w=core?2.55:.48,m=core?t+w*.5:t+.24;
    const base=heights[j]-.34,H=top-base;
    span(m-w*.5,m+w*.5,base+H*.5,H,core?1.92:.88,core?.91:.43,core?'#c9c3b9':stone);
    if(!core)continue;
    span(m-.02,m+.02,base+H*.5,H,.045,1.88,edge);
    for(let y=top-2;y>base;y-=2.02)span(m-w*.5,m+w*.5,y,.035,.045,1.88,edge);
  }
  return true;
}
return {moffittGrade,moffittCuts,moffittShell,moffittDatum,moffittContact,installMoffitt,moffittContacts,moffittApproach,moffittFront};
}

// FSM terrace, revision 1. Edge 2, metres east and outward from the cafe
// study threshold. Furniture only. No door, roof, light or route changes.
export function fsmTerraceDetail({a,c,u,v,nx,nz,yaw,ground,box,tri,quad}){
  // Keep the case and bollards beside the FSM approach, clear of
  // the main bank on the same survey segment.
  const origin=(-274.15-a)*u+(-27.4-c)*v;
  const X=(x,z)=>a+u*(origin+x)+nx*z;
  const Z=(x,z)=>c+v*(origin+x)+nz*z;
  const grade=(x,z)=>ground(X(x,z),Z(x,z));
  const point=(x,y,z)=>[X(x,z),y,Z(x,z)];
  const paint=['#cfc9ba','#cec8b9','#d2ccbd','#cdc8ba'];
  // Turned concrete with a recessed foot and eased rim. Sparse aggregate
  // flecks follow the faces of the casting, independent of sun direction.
  function drum(x,z,phase){
    const base=grade(x,z), n=24;
    const p=(j,r,h)=>point(x+r*Math.cos(j*2*Math.PI/n),base+h,z+r*Math.sin(j*2*Math.PI/n));
    const center=point(x,base+.46,z);
    for(let j=0;j<n;j++){
      const band=(r,y,R,Y,tint)=>quad(p(j,r,y),p(j,R,Y),p(j+1,R,Y),p(j+1,r,y),tint);
      const seed=(j*17+phase)%23;
      band(.505,-.09,.505,.035,'#aea99d');
      band(.505,.035,.54,.055,paint[1]);
      band(.54,.055,.54,.44,paint[seed%4]);
      band(.54,.44,.52,.46,'#d6d0c2');
      tri(center,p(j+1,.52,.46),p(j,.52,.46),'#d3cdbe');
      // Tangent plane at the chord, 1 mm above the surface.
      const angle=(j+.5)*2*Math.PI/n, co=Math.cos(angle), si=Math.sin(angle);
      const r=.54*Math.cos(Math.PI/n)+.001;
      const fleck=(t,h)=>point(x+r*co-t*si,base+h,z+r*si+t*co);
      const t=(seed-11)*.004, h=.095+(seed*7%19)*.016;
      tri(fleck(t-.008,h),fleck(t,h+.009),fleck(t+.012,h+.002),'#b5b1a6');
    }
  }
  drum(2.33,2.78,2);
  drum(4.05,2.82,11);

  // A capped, framed information case. The opaque insert is visible
  // through the frame. No speculative outer glass or readable notices.
  const x=3.18,z=3.94,base=grade(x,z);
  const part=(dx,h,dz,w,H,d,color)=>box(X(x+dx,z+dz),base+h,Z(x+dx,z+dz),w,H,d,yaw,color);
  const metal='#77776f', trim='#adaea4';
  part(0,.05,0,.53,.24,.35,metal);
  part(0,.97,0,.485,1.60,.265,'#b2b2a6');
  for(const side of [-1,1]){
    for(const face of [-1,1])part(side*.265,.97,face*.153,.045,1.6,.045,metal);
    part(side*.252,.97,0,.018,1.52,.25,'#dddace');
    part(0,.97,side*.14,.478,1.52,.014,'#e3dfd2');
    for(const h of [.19,1.75])part(0,h,side*.15,.485,.04,.035,trim);
  }
  // Muted print blocks, in metres on the front insert.
  part(-.05,1.58,.149,.30,.056,.003,'#80958d');
  part(.086,1.30,.149,.175,.29,.003,'#cdc3ae');
  for(let j=0;j<5;j++)part(-.12,1.43-j*.052,.149,j===4?.097:.153,.012,.003,'#aaa99f');
  part(0,.86,.149,.402,.058,.003,'#ba9675');
  part(0,.59,.149,.375,.35,.003,'#c9cec3');
  part(0,1.80,0,.42,.06,.25,metal);
  part(0,1.86,0,.69,.06,.48,trim);
  part(0,1.90,0,.62,.02,.42,'#c1c0b5');
}

// Lower floor survey and fittings
export function moffittBase(buildCirculation){
// UC Berkeley Library, August 2026 guide. Page coordinates below are diagram
// pixels at 100.8 dpi. Register on the paired lifts relative to F3's main
// south threshold, never the separate cafe entrance. Draft only, no live travel.
// map-ref: cal-moffitt-lower
// Official sheets inspected 2026-12-27. F3 p.3 main threshold (475,685),
// lift pair (573,433). No rotation. Estimated metres per pixel below.
const guide='https://www.lib.berkeley.edu/sites/default/files/moff-allfloors.pdf';
const building='campus-slot-29';
const frame={unit:'m',origin:'F3 south main entrance midpoint',xScale:1,
  west:'-x',north:'-z',width:61,depth:47,estimated:true,planOnly:true};
const round=n=>Math.round(n*100)/100;
function sheet(id,y,cx,cz,scale,draw){
  const page=Number(id);
  const meta={building,floor:id,source:guide+'#page='+id,page,
    estimated:true,planOnly:true,trainingEligible:false};
  const rooms=[],features=[];
  const x=u=>round(6.61+(u-cx)*.0675/scale);
  const z=v=>round(-20.41+(v-cz)*.081/scale);
  function room(key,name,left,top,right,bottom,kind='room',note=''){
    rooms.push({...meta,id:'f'+id+'-'+key,name,kind,x:x(left),z:z(top),
      w:round(x(right)-x(left)),d:round(z(bottom)-z(top)),note});
  }
  function mark(key,kind,name,u,v,note){
    features.push({...meta,id:'f'+id+'-'+key,kind,name,x:x(u),z:z(v),
      outdoors:false,to:[],note});
  }
  draw(room,mark);
  const lower=id==='1';
  // The guide shows east mouths and a west return. Snap the two symbols
  // to one well. Lane order, guard heights, risers and clearances inferred.
  const to=lower?'2':'1';
  const stop={...meta,id:'f'+id+'-central',kind:'stairs',name:'Central stairs · F1–F2',
    x:-11.37,z:lower?-18.3:-15.95,outdoors:false,to:[to],note:central,
    well:{x:-16.2,z:-19.7,w:4.83,d:5.15},inferred:true};
  if(lower)stop.flights=[{to,runs:[
    [-11.37,-18.3,-14.6,-18.3,2.1,2.02,12],
    [-14.6,-15.95,-11.37,-15.95,2.1,2.02,12]
  ],landing:{after:1,x:-16.2,z:-19.7,w:1.6,d:5.15,y:y+2.02}}];
  features.unshift(stop);
  // Keep both approaches clear. Walls are [centre x,z,width,depth,height].
  // Never span the east opening of the active lane with a guard.
  function hall(key,l,t,r,b,wallSegments=[]){
    rooms.push({...meta,id:'f'+id+'-'+key,name:'',kind:'hall',x:l,z:t,
      w:round(r-l),d:round(b-t),wallSegments,inferred:true});
  }
  const north=lower?z(438):z(434),south=lower?z(503):z(519);
  hall('north',lower?x(240):x(115),lower?z(421):z(412),lower?x(628):x(599),north,
    [[-13.785,-19.7,4.83,.1,1.12],[-16.2,-17.125,.1,5.15,1.12]]);
  hall('south',lower?x(240):x(115),south,lower?x(550):x(599),lower?z(520):z(536),
    [[-13.785,-14.55,4.83,.1,1.12]]);
  hall('approach',-11.37,north,lower?x(468):x(356),south,
    [[-11.37,lower?-15.95:-18.3,.1,2.3,1.12]]);
  if(lower)hall('west',x(331),north,-16.2,south);
  // F2 p.2 solid square in the study area. Extent and height estimated.
  if(!lower)hall('column-bay',x(391),z(536),x(432),z(662),
    [[x(411.5),z(584.5),2.39,2.86,4.04]]);
  return {...meta,id,y,revision:2,frame:{...frame},floorLabel:'F'+id+' · Moffitt',
    rooms,features,doors:[],furniture:[],excerpt:true};
}
const classroomAccess='Classrooms 101–106 require the separate entrance on F3. No connection from the F1 study area.';
const liftLimit='Lift symbol only. Stops, access and step-free continuity unverified.';
const stairLimit='Stair symbol only. Destinations and access unverified.';
const central='The guide identifies this stair between F1 and F2 only.';

const lowerPlans=[
  // F1 · UC Berkeley Library 08.2026, moff-allfloors.pdf#page=1
  // Testing, study and classroom wing. Paired lifts (687,430), scale 1.
  sheet('1',-8.08,687,430,1,(room,mark)=>{
    room('quiet','Quiet Study',226,268,442,421);
    room('quiet-ne','',443,388,628,421);
    room('quiet-w','',240,438,331,503);
    room('quiet-e','',468,438,628,503);
    room('quiet-s','',226,520,442,589);
    room('quiet-se','',442,520,550,550);
    room('quiet-sw','',337,589,442,632);
    room('175','Computer-Based Testing Facility 175',550,254,765,385,'room','Proctored exams.');
    room('151','Reflection Room 151',226,590,336,672);
    room('145','Classroom 145',550,553,766,689);
    // The guide groups 101–106 but shows no separate room 105.
    for(const [number,l,t,r,b] of [[106,819,336,902,421],[102,903,336,983,443],
      [104,789,440,879,498],[103,818,531,902,605],[101,903,488,983,605]]){
      room(number,'Classroom '+number,l,t,r,b,'room',classroomAccess);
    }
    mark('main','stairs','Main stairs',696,504,stairLimit);
    mark('east','stairs','East stairs',749,489,stairLimit);
    mark('wing','stairs','Classroom wing stairs',1011,470,classroomAccess+' '+stairLimit);
    mark('lifts','lift','Elevators',687,430,liftLimit);
    mark('wing-lift','lift','Classroom wing elevator',808,568,classroomAccess+' '+liftLimit);
  }),
  // F2 · UC Berkeley Library 08.2026, moff-allfloors.pdf#page=2
  // Studios, booths, column and F1 link. Lifts (638,428), scale 1.16.
  sheet('2',-4.04,638,428,1.16,(room,mark)=>{
    room('261','Maker Studio 261',115,239,225,409);
    room('265','Learning Studio 265',226,246,349,369);
    room('267','Discovery Hub 267',249,369,326,412);
    room('271','Scholar in Residence 271',474,380,523,411);
    room('273','Scholar in Residence 273',523,380,567,411);
    room('study','Study and Collaborate',115,536,391,662);
    room('study-east','',432,536,568,662);
    room('study-sw','',115,662,225,708);
    room('study-w','',148,434,245,519);
    room('study-e','',356,434,568,519);
    for(const [row,letters,left,top,pitch] of [['north','DCBA',353,381,30],
      ['south','KJIHGFEDCBA',278,695,27]]){
      [...letters].forEach((letter,i)=>{
        const u=left+i*pitch;
        room(row+'-'+letter,'Study booth '+letter,u,top,u+pitch,top+29);
      });
    }
    mark('main','stairs','Main stairs',644,512,stairLimit);
    mark('east','stairs','East stairs',705,495,stairLimit);
    mark('wing','stairs','East wing stairs',1007,473,stairLimit);
    mark('lifts','lift','Elevators',638,428,liftLimit);
    mark('wing-lift','lift','East wing elevator',772,585,liftLimit);
    mark('water','service','Water-refill station',579,390,'North of the elevators.');
    mark('wc-n','service','Women’s restroom',649,378,'North core.');
    mark('wc-s','service','Men’s restroom',661,557,'South core.');
    mark('wc-ne','service','Men’s restroom',780,463,'East core.');
    mark('wc-se','service','Women’s restroom',780,511,'East core.');
  })
];


// UC Berkeley Library, August 2026 moff-allfloors.pdf pp.1–2.
// F1 Quiet Study, F2 Study and Collaborate + south edge of Maker Studio 261.
// Only assemble under the main-library root. No side effects from loading maps.
// Render rows follow libraryWing. The caller owns batching and world transforms.
function buildMoffittLower({parts,sign,fullPlate=false}){
  const [one,two]=lowerPlans;
  const stop=f=>f.features.find(p=>p.id==='f'+f.id+'-central');
  const {well,flights:[flight]}=stop(one), {landing,runs}=flight;
  const {x:L,z:N}=well,R=round(L+well.w),S=round(N+well.d);
  const y1=one.y,y2=two.y,rise=y2-y1;
  const ink=0x243d47,oak=0xc99762,paper=0xeee8da,stone=0xbdb7aa;
  let serial=0;
  function box(key,x,y,z,w,h,d,color,kind='trim',rz=0){
    parts.push(['moffitt/lower/'+key+'/'+serial++,x,y,z,w,h,d,color,kind,false,0,rz]);
  }
  const wall=(key,x,y,z,w,h,d,c=paper)=>box(key,x,y+h/2,z,w,h,d,c,'solid');
  const get=(f,key)=>f.rooms.find(r=>r.id==='f'+f.id+'-'+key);
  const right=r=>round(r.x+r.w),bottom=r=>round(r.z+r.d);
  const maker=get(two,'261'),mx=maker.x+maker.w*41/110,mz=bottom(maker);
  // Only the short white opening near sheet pixel 156 is supported. Stop at
  // the sill. No studio interior, credential gate, classroom or lift route.
  const threshold={x:mx,z:mz,width:1.45,room:'261',estimated:true};
  const decks=[];
  function band(f,l,r,n,s){
    decks.push({floor:f.id,x:l,z:n,w:round(r-l),d:round(s-n),kind:'hall'});
  }
  for(const f of lowerPlans){
    const first=f===one,n=get(f,'north'),s=get(f,'south');
    const west=n.x,east=first?right(get(f,'quiet-e')):right(get(f,'study-e'));
    // Clip the entire shaft from both decks. The blue areas and the white
    // aisles share a single surface, without duplicate approach slabs.
    band(f,west,east,n.z,N);
    band(f,west,L,N,S);
    band(f,R,east,N,S);
    band(f,west,east,S,bottom(s));
    if(first){
      const q=get(f,'quiet'),se=get(f,'quiet-se'),sw=get(f,'quiet-sw');
      band(f,q.x,right(q),q.z,n.z);
      band(f,right(q),east,get(f,'quiet-ne').z,n.z);
      band(f,q.x,right(se),bottom(s),bottom(se));
      band(f,q.x,right(q),bottom(se),sw.z);
      band(f,sw.x,right(sw),sw.z,bottom(sw));
    }else{
      const a=get(f,'study'),b=get(f,'study-sw');
      band(f,west,east,bottom(s),bottom(a));
      band(f,west,right(b),bottom(a),bottom(b));
    }
  }
  // Temporary construction records only. Never publish these as map floors
  // or enable travel on the original plan-only records.
  const construction=lowerPlans.map(f=>({id:f.id,y:f.y,
    rooms:decks.filter(d=>d.floor===f.id),
    features:[{...stop(f),planOnly:false}]}));
  const circulation=buildCirculation(construction,{
    slab(x,y,z,w,d){
      const tread=w<.5;
      if(fullPlate&&!tread)return;
      box(tread?'tread':'deck',x,y-.09,z,w,.18,d,tread?stone:y===y1?0x849b9d:0xb6a58d,'walk');
    },
    wall:(x,y,z,w,h,d)=>wall('partition',x,y,z,w,h,d),
    trim(x,y,z,dx){box('nosing',x-Math.sign(dx)*.114,y+.003,z,.034,.006,2.08,ink)}
  });
  box('turn',landing.x+landing.w/2,landing.y-.09,landing.z+landing.d/2,
    landing.w,.18,landing.d,stone,'walk');
  // The two flights share an open west landing. Stop the spine at its edge.
  const spine=(runs[0][1]+runs[1][1])/2;
  for(const z of [N,S])wall('stringer',(L+R)/2,y1,z,well.w,rise+1.1,.1,ink);
  wall('west-return',L,y1,spine,.1,rise+1.1,well.d,ink);
  wall('spine',(landing.x+landing.w+R)/2,y1,spine,R-landing.x-landing.w,rise+1.1,.1,ink);
  for(const [i,[x,z,X,,width,h]] of runs.entries()){
    const base=i?landing.y:y1;
    for(const side of [-1,1]){
      for(const t of [.08,.5,.92])box('rail-post',x+(X-x)*t,base+t*h+.465,z+side*(width/2-.08),.05,.93,.05,ink);
      box('handrail',(x+X)/2,base+h/2+.93,z+side*(width/2-.08),
      Math.hypot(X-x,h),.075,.08,oak,'trim',Math.atan(h/(X-x)));
    }
    // Keep the opposite deck closed, leaving the lane mouth and headroom free.
    wall('mouth-guard',R,i?y1:y2,z,.1,i?rise-.45:1.1,2.25,ink);
    sign?.(i?'F1   ↓   QUIET STUDY':'F2   ↑   MAKER STUDIO',R+.07,(i?y2:y1)+2.55,z,Math.PI/2,2);
  }
  const [cx,cz,cw,cd,ch]=get(two,'column-bay').wallSegments[0];
  wall('column',cx,y2,cz,cw,ch-.2,cd,stone);
  // Close only exposed edges of the study excerpt. Subtract adjacent bands
  // so neither the corridors nor the stair mouths acquire a cross-wall.
  if(!fullPlate)for(const a of decks){
    const y=a.floor==='1'?y1:y2;
    for(const vertical of [true,false])for(const high of [true,false]){
      const lo=b=>vertical?b.z:b.x,hi=b=>vertical?bottom(b):right(b);
      const edge=(b,end)=>vertical?(end?right(b):b.x):(end?bottom(b):b.z);
      const k=edge(a,high);
      let spans=[[lo(a),hi(a)]];
      function omit(l,r){
        spans=spans.flatMap(([u,v])=>[[u,Math.min(l,v)],[Math.max(r,u),v]].filter(([p,q])=>q-p>.001));
      }
      for(const b of decks)if(a.floor===b.floor&&edge(b,!high)===k)omit(lo(b),hi(b));
      if(vertical&&(k===R||k===L))omit(N,S);
      if(!vertical&&(k===N||k===S))omit(L,R);
      if(y===y2&&!vertical&&k===get(two,'north').z)omit(mx-threshold.width/2,mx+threshold.width/2);
      for(const [l,r] of spans){
        const x=vertical?k:(l+r)/2,z=vertical?(l+r)/2:k,w=vertical ? .1:r-l,d=vertical?r-l:.1;
        wall('edge',x,y,z,w,rise-.18,d);
        box('base',x,y+.1,z,w+.025,.2,d+.025,ink);
      }
    }
  }
  const apron=get(two,'north').z-mz;
  // In the full building the studio and its door share the mapped bay.
  if(!fullPlate){
  box('sill',mx,y2-.045,mz+apron/2,threshold.width,.09,apron,oak,'walk');
  wall('studio-limit',mx,y2,mz-.05,threshold.width,rise-.18,.1,ink);
  for(const dx of [-1,1])wall('jamb',mx+dx*threshold.width/2,y2,mz+apron/2,.1,rise-.18,apron+.1,oak);
  box('lintel',mx,y2+3.16,mz+apron/2,1.54,1.4,apron,oak);
  sign?.('261   MAKER STUDIO',mx,y2+2.74,mz+apron+.02,0,1.9);
  // Capital Strategies renovation views web03–05 inform the pale ceiling,
  // warm worktops and colored upholstery. Layout and all finishes inferred.
  for(const d of decks)box('soffit',d.x+d.w/2,d.floor==='1'?y2-.24:-.24,
    d.z+d.d/2,d.w,.1,d.d,paper);
  box('well-cap',(L+R)/2,-.24,spine,well.w,.1,well.d,paper);
  }
  const furniture=[];
  function table(y,x,z,quiet){
    const w=quiet?1.65:2.5,d=quiet ? .85:1.05;
    const fabric=quiet?0x365967:0xab5843;
    furniture.push({floor:y===y1?'1':'2',x,z,w,d,estimated:true});
    wall('top',x,y+.69,z,w,.075,d,oak);
    for(const side of [-1,1]){
      wall('trestle',x+side*(w/2-.18),y,z,.075,.69,d-.18,ink);
      for(const dx of quiet?[0]:[-.64,.64]){
        const p=x+dx,q=z+side*(d/2+.41);
        wall('stool',p,y,q,.48,.46,.48,fabric);
        wall('back',p,y+.46,q+side*.2,.48,.46,.075,fabric);
      }
    }
    if(quiet)box('privacy',x,y+.97,z,w-.08,.41,.045,0x526d73);
    box('pendant',x,y+3.48,z,w,.09,.27,ink);
    box('diffuser',x,y+3.42,z,w-.08,.035,.23,0xffedca,'emitter');
  }
  for(const x of [-22,-18,-14])for(const z of [-30.7,-25.3])table(y1,x,z,true);
  for(const x of [-21,-4,0])table(y1,x,-17.15,true);
  for(const x of [-20,-6,0])table(y2,x,-17.1,false);
  for(const x of [-21,-15,-10,.1])table(y2,x,-9.45,false);
  if(!fullPlate)sign?.('F1   QUIET STUDY',-17,y1+2.4,get(one,'quiet').z+.07,0,3);
  if(!fullPlate)sign?.('F2   STUDY + COLLABORATE',-12,y2+2.4,bottom(get(two,'study'))-.07,Math.PI,3.8);
  function surface(x,z,feet){
    if(!Number.isFinite(feet))return;
    if(x>=L&&x<=right(landing)&&z>=N&&z<=S&&Math.abs(feet-landing.y)<1.5)return landing.y;
    if(Math.abs(x-mx)<=threshold.width/2&&z>=mz&&z<=mz+apron&&Math.abs(feet-y2)<1.5)return y2;
    return circulation.surface(x,z,feet);
  }
  return {surface,issues:circulation.issues,threshold,furniture,well,landing};
}
return {lowerPlans,buildMoffittLower};
}

// Five floor sheets and vertical routes
export function moffittMap(lowerPlans){
// South threshold centre, metres. Negative x west, negative z north.
const rise=survey.rise, entry=[0,0,2.4,0], portal=[0,-3.2,2.8,0];
const flights=[
 {from:3,x:4,start:-10,end:-18,width:2.4},
 {from:4,x:7,start:-18,end:-10,width:2.4}
];
const building='campus-slot-29';
const room=(name,x,z,w,d,kind='room')=>({name,x,z,w,d,kind});
const cafe=[room('Passage',-9.5,-3.2,12,3.2,'hall'),room('Café seating',-15.21,-10,10.71,6.8)];
const cafeTables=[...[-14.23,-11.1].flatMap(x=>[-4.65,-7.65].map(z=>[x,z,.92,.82])),[-5.53,-6.35,.92,.82]];
// map-ref: cal-moffitt-29
// UC Berkeley Library, August 2026. Inspected 2026-12-27.
// https://www.lib.berkeley.edu/sites/default/files/moff-allfloors.pdf#page=3
// North study strip on p3, west study and work lounges on pp4–5. Diagram
// spans measured on a 396x306 page. At an estimated .20 m per sample,
// 28 samples give 5.6 m of study depth and 34 give a 6.8 m west bay.
// Retain the 30.37 m south edge, FSM sill and aligned stair runs. These
// are excerpts. Offsets, rotation along the facade, aisles, doors through
// open zones and table locations are inferred, not a main-entry survey.
const northEdge=-30,westEdge=-13.5;
function expansion(n){
 const rooms=[],doors=[],tables=[];
 const bay=(name,x,z,w,d,kind='room')=>{
  const r={...room(name,x,z,w,d,kind),extension:true,estimated:true};
  rooms.push(r);
 };
 if(n===3){
  bay('Study and collaborate',-4.5,northEdge,20.5,5.6);
  bay('',-4.5,-24.4,20.5,2.4,'hall');
  doors.push([5.75,-24.4,20.5,0]);
  for(const x of [-1,5.75,12.5])tables.push([x,-27.2,3,1.25]);
 }else{
  // The open north cross-aisle connects both landings to the west bays.
  if(n===4){
   bay('',-4.5,northEdge,20.5,8,'hall');
   bay('',-6.7,northEdge,2.2,26.8,'hall');
   doors.push([-4.5,-16.6,0,26.8],[-6.7,-16.6,0,26.8]);
   bay('Collaborative study · West',westEdge,northEdge,6.8,26.8);
   for(const z of [-27,-22,-17,-12,-7])tables.push([-10.1,z,3,1.25]);
  }else{
   // August 2026 p5. Preserve the open galleries beside the glazing.
   bay('Haas-Herscher Study Gallery',westEdge,-45,6.8,42);
   bay('Work lounge',-6.7,-42,9,9);
   bay('Work lounge',-6.7,-13,6,9);
   // F5 carrels below replace the generic single-sided west desks.
  }
 }
 // F5 is open here. -22 was the old partial model boundary, not a door.
 if(n!==5)doors.push([5.75,-22,20.5,0]);
 return {rooms,doors,tables};
}
function level(n,title,rooms,tables,desk){
 const id=String(n),features=[],doors=n===3?[entry,[-7,-3.2,4.84,0],portal]:[];
 const extra=expansion(n);
 rooms.push(...extra.rooms);doors.push(...extra.doors);tables.push(...extra.tables);
 function mark(key,kind,name,x,z,to=[]){
  features.push({building,floor:id,id:key,kind,name,x,z,to,estimated:true,planOnly:false,outdoors:kind==='exit'});
 }
 if(n===3){
  mark('south','exit','Free Speech Movement Café · South',entry[0],entry[1]);
  mark('welcome','service','Welcome lobby',9.32,-4.6);
  mark('gallery','gallery','Koret Gallery',14.7,-7);
 }
 for(const r of extra.rooms)if(r.name)
  mark('study-'+id+'-'+r.z,'study',r.name,r.x+r.w*.72,r.z+r.d/2);
 if(desk)mark('desk'+id,'service',desk.name,desk.x,desk.z+1);
 if(n===5)mark('quiet','study','Quiet study',1.4,-12);
 for(const f of flights){
  const up=f.from===n;
  if(!up&&f.from+1!==n)continue;
  const z=up?f.start:f.end,target=String(n+(up?1:-1));
  doors.push([f.x,z,f.width,0]);
  mark('stairs'+id+target,'stairs',(up?'Up':'Down')+' to F'+target,f.x,z,[target]);
  features[features.length-1].connectionId='moffitt-'+f.from+'-'+(f.from+1);
 }
 return {building,id,y:(n-3)*rise,revision:4,excerpt:true,estimated:true,trainingEligible:false,
  floorLabel:'F'+id+' · '+title,rooms,features,doors,tables,desk,
  furniture:[...(n===3?cafeTables:[]),...tables,...(desk?[[desk.x,desk.z,3,.85]]:[])],
  frame:{unit:'m',origin:'public threshold',xScale:1},
  source:'https://www.lib.berkeley.edu/sites/default/files/moff-allfloors.pdf#page='+id};
}
const upperPlans=[
 // Sheet 3. The main and FSM doors lead to one level public lobby.
 level(3,'FSM Café · Welcome lobby',[...cafe,room('Welcome lobby',5.55,-10.1,8.35,10.1,'hall'),
  room('Koret Gallery',13.9,-10.1,2.1,6.9)],[]),
 // Sheet 4, west collaborative band and central tables. North rooms excluded.
 level(4,'Collaborative study',[room('Collaborative study',-4.5,-22,20.5,18.8)],
  [-1,12].flatMap(x=>[-19,-14,-9].map(z=>[x,z,3,1.25])),{name:'Technology help',x:12,z:-5.2}),
 // Sheet 5. Keep both car doors and their full approach clear.
 level(5,'Quiet study',[room('Quiet study commons',-.7,-22,13.6,18.8)],
  [0,2.8,10.5,13.4].flatMap(x=>(x===13.4?[-15,-11]:[-19,-15,-11,-7]).map(z=>[x,z,1.6,.82])))
];
// map-ref: cal-moffitt-29 · lower originals cal-moffitt-lower
// UC Berkeley Library, Aug 2026, reviewed 2026-12-27, moff-allfloors.pdf
// #page=1 Quiet Study, #page=2 Study and Collaborate, #page=3 Welcome Lobby.
// Translate the entire main-door frame into FSM metres, no rotation or
// lift correction. p3 (475,685) minus FSM (337,654) at .0675/.081 m/px.
// Check: west study edge u=175 projects to -10.93; the shell west edge
// is -15.19. The diagram isn't a survey. Keep the existing café geometry.
const offset={x:survey.main,z:2.51};
const shifted=p=>({...p,x:p.x+offset.x,z:p.z+offset.z});
const shiftRun=([x,z,X,Z,...rest])=>[x+offset.x,z+offset.z,X+offset.x,Z+offset.z,...rest];
// p2 main stair (644,512), p3 (578,519), both south of the paired
// elevators and open east. Connection inferred from matching wells.
// Lane order, 1.8 m clear bands, turn, approach and rise are estimates.
// This is distinct from the central p1–2 stair and classroom access.
const study=lowerPlans[1].rooms.find(r=>r.id==='f2-study-e');
const seam={west:13.9,turn:15.7,east:19.1,right:21.4,
 north:-13.7,south:-10.1,aisle:-16.2,join:study.x+study.w+offset.x};
const {west,turn,east,right,north,south,aisle,join}=seam;
const lane=(south-north)/2;
function mainStop(up){
 const id=up?'2':'3',to=up?'3':'2',z=up?north+lane/2:south-lane/2;
 const stop={building,floor:id,id:'f'+id+'-main',kind:'stairs',x:east,z,
  name:(up?'Up to F3 · Welcome lobby':'Down to F2 · Study and Collaborate'),
  to:[to],connectionId:'moffitt-2-3',outdoors:false,estimated:true,planOnly:false,
  well:{x:west,z:north,w:east-west,d:south-north}};
 if(up)stop.flights=[{to,runs:[[east,z,turn,z,lane,rise/2,12],
  [turn,south-lane/2,east,south-lane/2,lane,rise/2,12]],
  landing:{after:1,x:west,z:north,w:turn-west,d:south-north,y:-rise/2}}];
 return stop;
}
function connect(sheet){
 const up=sheet.id==='2',start=up?join:16,stop=mainStop(up);
 const hall=(x,z,w,d)=>({...room('',x,z,w,d,'hall'),extension:true,estimated:true});
 // Keep the well out of the gallery footprint on the player's map.
 const rooms=up?sheet.rooms:[...sheet.rooms,
  room('Service desk',5.55,-18.2,8.35,8.1,'hall'),
  room('',-4.5,-22,10.05,18.8,'hall'),
  room('',5.55,-22,10.45,3.8,'hall'),
  room('',west,-18.2,start-west,north+18.2,'hall')];
 return {...sheet,revision:5,
  rooms:[...rooms,hall(start,aisle,right-start,north-aisle),
   hall(east,north,right-east,south-north)],
  doors:[...sheet.doors,[start,(aisle+north)/2,0,north-aisle],
   [east,stop.z,0,lane],[(east+right)/2,north,right-east,0]],
  features:[...sheet.features.filter(p=>p.id!==stop.id),stop]};
}
function registerLower(sheet){
 const rooms=sheet.rooms.map(r=>{
  const live=(r.kind==='hall'&&r.id!=='f2-column-bay')||/^f[12]-(quiet|study)/.test(r.id);
  const q={...shifted(r),planOnly:!live};
  if(r.wallSegments)q.wallSegments=r.wallSegments.map(([x,z,...a])=>[x+offset.x,z+offset.z,...a]);
  if(sheet.id==='2'&&r.kind==='hall'&&q.x+q.w>join)q.w=join-q.x;
  return q;
 });
 const features=sheet.features.map(p=>{
  if(!p.well)return shifted(p);
  const q={...shifted(p),well:shifted(p.well),connectionId:'moffitt-1-2',planOnly:false};
  if(p.flights)q.flights=p.flights.map(f=>({...f,runs:f.runs.map(shiftRun),landing:shifted(f.landing)}));
  return q;
 });
 const stop=features.find(p=>p.well);
 return {...sheet,revision:5,planOnly:false,rooms,features,doors:[[stop.x,stop.z,0,2.1]],
  frame:{unit:'m',origin:'public threshold',xScale:1,estimated:true}};
}
const [one,two]=lowerPlans.map(registerLower);
const sourcePlans=[one,connect(two),connect(upperPlans[0]),...upperPlans.slice(1)];

// map-ref: cal-moffitt-29. UC Berkeley Library 08.2026 pp.1–5.
// Paired lift core and F3 south sill register the diagram to the OSM shell.
// Existing study excerpts retain their furniture. Bay depths and partitions
// between labelled areas are estimates. The terrace is east, not south.
const {eastWall,terraceDoor}=survey,terraceZ=-28;
const liftXs=[14.4,17.4],liftZ=-18.6;
const floorEdges=[
 [-15.2,-35,21.4,-1],[-15.2,-35,21.4,-1],[-15.2,-46,45.2,0],
 [-15.2,-46,45.2,0],[-15.2,-46,45.2,0]
];
function completePlan(source,press){
 const id=source.id,n=+id,features=source.features.filter(p=>p.id!=='f'+id+'-lifts').map(p=>({...p}));
 const rooms=source.rooms.slice(),doors=source.doors.slice(),furniture=source.furniture.slice();
 const [l,t,r,b]=floorEdges[n-1];
 function mark(key,kind,name,x,z){
  features.push({building,id:key,floor:id,kind,name,x,z,estimated:true,planOnly:false,to:[],outdoors:kind==='exit'});
 }
 for(const [i,x] of liftXs.entries()){
  mark('moffitt-lift-'+i,'lift','Elevator',x,liftZ);
  Object.assign(features.at(-1),{shaftClear:true,liftDir:1,to:['1','2','3','4','5'].filter(k=>k!==id)});
  doors.push([x,liftZ,1.56,0]);
 }
 function bay(name,x,z,w,d,kind='room',side=1){
  const q={...room(name,x,z,w,d,kind),estimated:true,fit:true,side};
  rooms.push(q);
  doors.push([x+w/2,z+(side>0?d:0),Math.min(1.65,w-.3),0]);
  if(kind==='restroom')mark('wc-'+id+'-'+x+'-'+z,kind,name,x+w/2,z+d/2);

 }
 // The classroom side is physically separate below F3. Keep the lift
 // independent of the study bank, with its own gate and two return runs.
 if(n<=3){
  for(let i=features.length-1;i>=0;i--)if(/^f[12]-(wing|wing-lift|wc-ne|wc-se)$/.test(features[i].id))features.splice(i,1);
  mark('class-lift','lift','Classroom elevator',25,-11);
  Object.assign(features.at(-1),{shaftClear:true,liftDir:1,to:['1','2','3'].filter(k=>k!==id)});
  doors.push([25,-11,1.56,0]);
  for(const [lower,start,end,z] of [[1,33,41,-18],[2,41,33,-15]]){
   if(n!==lower&&n!==lower+1)continue;
   const up=n===lower,other=String(up?n+1:n-1);
   mark('class-'+id+'-'+other,'stairs','Classroom stairs',up?start:end,z);
   Object.assign(features.at(-1),{to:[other],connectionId:'class-'+lower,wingRun:true});
   if(up)features.at(-1).flights=[{to:other,runs:[[start,z,end,z,2.2,rise,24]]}];
   doors.push([up?start:end,z,0,2.2]);
  }
  if(n<3){
   rooms.push({...room('',21.4,-29,23.8,27,'hall'),envelope:true,estimated:true});
   if(n===1){
    for(const [i,key] of ['106','102','104','103','101'].entries()){
     const q=source.rooms.find(a=>a.id==='f1-'+key);
     rooms.splice(rooms.indexOf(q),1);
     if(i<3)bay(q.name,23+i*7,-28,7,6);
     else bay(q.name,28+(i-3)*8,-9,8,6,'room',-1);
    }
   }else{
    bay('Men’s restroom',23,-27,4,4,'restroom');
    bay('Staff Meeting Room 251',34.9,-8.8,8.8,5.6,'room',-1);
    bay('Women’s restroom',28,-9,4,4,'restroom',-1);
   }
  }else mark('class-entry','service','To classrooms 101–106',25,-9);
 }
 if(n<=2){
  for(const q of source.rooms){
   if(!/^f1-(151|175|145)$|^f2-(261|265|267|27[13]|north-|south-)/.test(q.id))continue;
   rooms.splice(rooms.indexOf(q),1);
   // Leave a cross-aisle between Learning Studio and Discovery Hub.
   // The testing-centre door must open onto the aisle north of the lifts.
   const depth=q.id==='f2-265'?q.d-1.85:q.id==='f1-175'?q.d-1.8:q.d;
   bay(q.name,q.x,Math.min(q.z,-1.1-depth),q.w,depth,'room',q.id==='f1-145'||q.id==='f1-151'||q.id.startsWith('f2-south')?-1:1);
  }
  if(n===2){
   for(const key of ['f2-wc-n','f2-wc-s']){
    const p=features.find(q=>q.id===key);
    features.splice(features.indexOf(p),1);
    bay(p.name,p.x-1.75,key.endsWith('n')?-27:-7,3.5,3.2,'restroom',key.endsWith('n')?1:-1);
   }
  }
 }else{
  if(n===3){
   rooms.push(room('Study and collaborate',-14,-36,28,14));
   rooms.push({...room('Main (Gardner) Stacks',eastWall,survey.stacksZ-1.4,1,2.8,'hall'),estimated:true});
   doors.push([eastWall,survey.stacksZ,0,2.8]);
   mark('main-south','exit','Main Entrance',9.32,0);
   rooms.push({...room('Copy Center',-15.2,-3.2,5.7,3.2),estimated:true});
   doors.push([-9.5,-1.6,0,1.8]);
   mark('copy-center','service','Copy Center',-12.1,-1.6);
   mark('refill-3','water','Water refill',18,-36.45);
   for(const [i,key] of ['C','B','A'].entries())
    bay('Study booth '+key,-14.4+i*2.8,-13.95,2.65,3,'room',-1);
   mark('welcome-counter','service','Welcome Desk',10.55,-8.15);
   mark('west-counter','service','Service Desk',7.87,-14);
   furniture.push([10.55,-9.2,2.25,1.12],[6.65,-14,1.15,6.3]);
   doors.push([6.82,0,2.08,0],[9.32,0,2.08,0],[11.82,0,2.08,0]);
   bay('Public restroom',-4.42,-6.7,2.9,3.5,'restroom');
   bay('Snack Room 321',-14.6,-44,9,7);
   bay('Pan Family Lounge 325',31,-34,13,7);
   bay('Lactation Room',27,-6,3,4,'room',-1);
   for(let i=0;i<6;i++)bay('Study booth '+String.fromCharCode(65+i),30+i*2.4,-5,2.4,3,'room',-1);
   bay('Gender inclusive restroom',17,-44,8,7,'restroom');
  }else{
   if(n===4){
    rooms.push(room('Study and collaborate',21.5,-34,15,23));
    rooms.push(room('Study booths',1,-5,9,4));
    mark('east-terrace','exit','Sonsini Family Terrace',eastWall,terraceDoor);
    mark('refill-4','water','Water refill',26,-35.45);
    rooms.push(room('Sonsini Family Terrace',eastWall,terraceZ-15,8,30,'hall'));
    doors.push([eastWall,terraceDoor,0,3],[eastWall+8,terraceDoor,0,3]);
    if(press){
     mark('press','service','Café Press',eastWall+4.4,terraceZ+6);
     furniture.push([eastWall+2,terraceZ+6,3.6,7.2]);
     for(const x of [0,3.6]){
      furniture.push([eastWall+2,terraceZ-x,.9,.9]);
      for(const side of [-1,1])furniture.push([eastWall+2,terraceZ-x+side*.86,.48,.48]);
     }
    }
    bay('Gender inclusive restroom',25,-44,9,8,'restroom');
    bay('Van Houten Studio 415',-14,-45,6,8);
    bay('Mockingbird 417',-8,-45,6,8);
    for(const [i,name] of ['Quail 431','Tern 433','Warbler 435'].entries())bay(name,37,-34+i*5,5,3.3);
    for(const [i,name] of ['Kestrel 419','Hummingbird 421','Goldeneye 411','Egret 409','Condor 407'].entries())bay(name,-1+i*5,-35,4.6,3.2);
    bay('Library Instruction Room 405',-14,-3.2,8,3,'room',-1);
    bay('Staff Room 401',31.65,-6.5,10.7,5.4,'room',-1);
   }else{
    // Berkeley News, 2016-11-03, Brody carrel photograph. Location and
    // spacing are estimated within the 08.2026 quiet gallery, not a survey.
    // https://news.berkeley.edu/2016/11/03/the-new-moffitt-throws-open-its-doors/
    rooms.push(room('Tang Family Gallery',41,-39,4,34));
    rooms.push(room('Quiet study',22,-33,19,24));
    bay('Women’s restroom',25,-44,5,8,'restroom');
    bay('Men’s restroom',30,-44,5,8,'restroom');
    for(const [i,name] of ['Palm 517','Redwood 519','Tamarack 521'].entries())bay(name,10+i*4.5,-39,4.5,4);
    for(const [i,name] of ['Mesquite 513','Laurel 511','Juniper 509'].entries())bay(name,-6.7,-31+i*5.4,4.5,3.3);
    bay('Ironwood 505',14,-5,4.5,4,'room',-1);
    bay('Hemlock 503',18.5,-5,4.5,4,'room',-1);
    bay('Wellness Room 501',28,-7,9,6,'room',-1);
    mark('refill-5','water','Water refill',30,-35);
    mark('tang-5','gallery','Tang Family Gallery',41.6,-18);
   }
  }
 }
 rooms.push({...room('',l,t,r-l,b-t,'hall'),envelope:true,estimated:true});
 const fitted=rooms.filter(q=>q.fit);
 const plan={...source,revision:n===5||n===3?11:9,features,rooms:[...fitted,...rooms.filter(q=>!q.fit)],doors,furniture};
 if(n===5){
   // Same footprints as the rendered one-sided commons and study chairs.
   for(const [x,z,,d] of plan.tables)furniture.push([x,z-d/2-.34,.5,.48]);
   for(const q of fitted){
     if(q.w!==4.5||q.d<3.3||q.kind==='restroom')continue;
     const z=(q.side>0?q.z:q.z+q.d)+q.side*1.32;
     for(const dx of [-1.19,1.19])for(const dz of [-.38,.38])
       furniture.push([q.x+q.w/2+dx,z+dz,.48,.49]);
   }
   plan.carrels=[];
   for(const start of [-32.55,-22.25,-11.95])for(let i=0;i<4;i++){
     const x=-11.65,z=start+2.3*i;
     plan.carrels.push([x,z]);
     furniture.push([x,z,.64,.65],[x-.67,z-.12,.46,.72],
       [x-.26,z-.52,1.52,.06],[x+.47,z+.01,.06,1]);
   }
 }
 return plan;

}

// Export the same floor inventory used by a mounted library for map search.
// A room mount owns its furniture array and never mutates this catalog.
const moffittPlans=sourcePlans.map(f=>completePlan(f,true));
return {rise,entry,portal,flights,northEdge,westEdge,upperPlans,offset,seam,eastWall,terraceZ,terraceDoor,liftXs,liftZ,floorEdges,completePlan,moffittPlans};
}

// Café Press, terrace-side service. Local +Z looks out across the queue.
// Library owns the F4 deck, map registration and rotation of this assembly.
export function buildMoffittPress({T,group,parts,seats},{x=-6,y=4.04,z=3.8,floorId='4'}={}){
 const chalk=0xf4f2e9,steel=0x90989a,ink=0x202329,black=0x10151c;
 const revision='press-terrace-4', start=parts.length;
 function part(id,u,h,v,w,b,d,c=chalk,kind='trim',glass=false,shape){
  parts.push(['press/'+id+'/'+(parts.length-start),x+u,y+h,z+v,w,b,d,c,kind,glass,0,0,shape]);
 }
 function drum(id,u,h,v,w,b,c,kind){
  part(id,u,h,v,w,b,w,c,kind,false,'cylinder');
 }
 function texture(w,h,paint){
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  paint(canvas.getContext('2d'));
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
 }
 function face(id,mat,u,h,v,w,b,turn=0,tilt=0){
  const panel=new T.Mesh(new T.PlaneGeometry(w,b),mat);
  panel.position.set(x+u,y+h,z+v);panel.rotation.set(tilt,turn,0);
  panel.userData={id:'press/'+id,revision,floorId,glass:false,lightSource:!!mat.emissiveMap,detailTier:1};
  panel.receiveShadow=true;group.add(panel);
 }
 // Two bands of variable square apertures per metal panel. One mask
 // defines both the dark metal finish and the LEDs seen through it.
 const mask=texture(512,512,p=>{
  p.fillStyle='#000';p.fillRect(0,0,512,512);p.fillStyle='#fff';
  let seed=73;
  for(let j=3;j<61;j++)for(let i=1;i<64;i++){
   seed=seed*16807%2147483647;
   const density=1-Math.abs(j-31.5)/30;
   if(seed/2147483647>.28+.55*density)continue;
   const s=1+Math.round(density*3);
   p.fillRect(8*i-s/2,8*j-s/2,s,s);
  }
  p.fillRect(0,255,512,2);p.fillRect(0,508,512,4);
 });
 const skin=new T.MeshStandardMaterial({color:0x30323a,metalness:.46,roughness:.48,
  emissive:0xffda96,emissiveMap:mask,emissiveIntensity:.94});
 const cutout=texture(512,512,p=>{
  p.drawImage(mask.image,0,0);
  p.globalCompositeOperation='difference';p.fillStyle='#fff';p.fillRect(0,0,512,512);
 });
 const shade=new T.MeshStandardMaterial({color:steel,alphaMap:cutout,side:T.DoubleSide,roughness:.65,alphaTest:.5});
 // The shared wing releases each mesh material and its diffuse texture.
 // These two secondary maps are shared between several panels.
 function releaseMask(material,map){
  function release(){
   material.removeEventListener('dispose',release);
   map.dispose();
  }
  material.addEventListener('dispose',release);
 }
 releaseMask(skin,mask);
 releaseMask(shade,cutout);
 part('floor',0,.025,-1.8,7.2,.05,3.6,steel);
 part('roof',0,3.12,-1.8,7.2,.16,3.6,ink,'solid');
 part('rear',0,1.54,-3.53,7.2,3.08,.14,ink,'solid');
 for(const side of [-1,1]){
  const span=side<0?3.6:2.44;
  face('skin/end'+side,skin,side*3.603,1.6,-3.6+span/2,span,3.2,side*Math.PI/2);
  face('skin/rear'+side,skin,side*1.8,1.6,-3.604,3.595,3.2,Math.PI);
  part('jamb',side*3.51,1.52,-.12,.18,3.04,.24,steel,'solid');
  part('hinge',side*3.34,2.84,.03,.12,.32,.34,ink);
  part('rail',side*3.48,2.97,.98,.09,.13,2.1,steel);
  face('shade/'+side,shade,side*1.8,2.93,1,3.595,2,0,Math.PI/2);
 }
 part('nose',0,2.97,2,7.06,.12,.08,steel);
 part('spine',0,2.975,1,.06,.09,2,steel);
 part('west',-3.53,1.52,-1.8,.14,3.04,3.6,chalk,'solid');
 // Fixed staff leaf in the east return. The exterior screen stops
 // at this opening, leaving a translucent pane and a clear reveal.
 part('east',3.53,1.52,-2.38,.14,3.04,2.44,ink,'solid');
 part('lintel',3.53,2.66,-.7,.14,.76,.92,ink,'solid');
 part('staff',3.53,1.14,-.7,.044,2.28,.92,0xa1c3c8,'solid',true);
 for(const v of [-1.14,-.26])part('frame',3.53,1.14,v,.12,2.28,.06,ink);
 for(const h of [.09,2.22])part('frame',3.53,h,-.7,.12,.12,.91,ink);
 part('handle',3.45,1,-.7,.05,.045,.64,steel);
 part('fascia',0,2.77,-.18,6.84,.54,.36,chalk);
 // Jami Smith's opening-day view. The raised perforated shade bears
 // on the two end brackets. Keep the service aperture open to the deck.
 for(const side of [-1,1]){
  for(const h of [1.94,2.12])part('pivot/plate',side*3.386,h,-.06,.066,.14,.44,ink);
  part('pivot/link',side*3.365,2.417,.116,.072,.77,.078,black);
  part('pivot/arm',side*3.365,2.797,.313,.072,.078,.47,black);
  part('pivot/pin',side*3.365,2.075,.116,.124,.082,.075,steel);
  part('shade/rib',side*1.8,2.955,1,.038,.048,1.96,steel);
 }
 // Finish the recessed service bay around the tiled splashback.
 part('rear/soffit',-.765,2.79,-3.012,5.33,.49,.86,chalk);
 part('rear/shadow',-.765,2.535,-3.012,5.33,.02,.86,ink);
 part('rear/return',1.84,1.76,-3.012,.116,1.56,.86,chalk);
 part('rear/cabinet',2.68,2.36,-3.012,1.54,.38,.86,chalk);
 for(let i=0;i<5;i++){
  const a=-2.91+i*1.055;
  part('drawer',a,.705,-2.599,1.037,.305,.02,steel);
  part('door',a,.327,-2.599,1.037,.42,.02,steel);
  part('drawer/grip',a,.784,-2.557,.42,.027,.066,ink);
 }
 // The Library documents soft serve. Twin hopper configuration inferred.
 part('freezer/body',.991,1.562,-3.052,.79,1.162,.712,steel);
 part('freezer/control',.991,1.818,-2.686,.72,.378,.035,black);
 part('freezer/display',.991,1.916,-2.665,.27,.083,.012,0xa8d8cc,'emitter');
 part('freezer/drip',.991,1.059,-2.57,.73,.054,.252,ink);
 for(const u of [.8,.991,1.182]){
  drum('freezer/head',u,1.592,-2.621,.103,.136,ink);
  drum('freezer/nozzle',u,1.493,-2.621,.061,.065,steel);
  drum('freezer/lever',u,1.69,-2.533,.037,.227,steel);
  drum('freezer/grip',u,1.844,-2.533,.067,.119,ink);
 }
 const tile=texture(1536,640,p=>{
  p.fillStyle='#929498';p.fillRect(0,0,1536,640);
  for(let i=0;i<1536;i+=64)for(let j=0;j<640;j+=18){
   p.fillStyle=['#24272e','#20242b','#292b33'][(i/64+j/18)%3];
   p.fillRect(i,j,63,17);
  }
  p.fillStyle='#101012';p.fillRect(220,119,340,107);
  p.fillStyle='#eee8d6';p.font='900 100px sans-serif';p.fillText('PRESS',230,211,320);
 });
 face('counter/tile',new T.MeshStandardMaterial({map:tile}),0,1.53,-3.454,6.92,3.04);
 part('prep',-.76,.47,-3.02,5.34,.9,.82,chalk,'solid');
 part('worktop',-.76,.95,-3.02,5.34,.06,.86,steel);
 for(let i=0;i<2;i++){
  const a=2.26+i*.74;
  part('cold',a,1.09,-2.96,.73,2.16,.94,chalk,'solid');
  part('pull',a,1.15,-2.46,.53,.035,.045,steel);
  for(let j=0;j<4;j++)part('vent',a,1.93+j*.048,-2.48,.56,.012,.02,steel);
 }
 part('espresso',-.3,1.32,-2.99,1.03,.58,.52,ink);
 part('chrome',-.3,1.5,-2.7,1.06,.2,.12,steel);
 for(const u of [-.61,-.3,.01]){
  drum('brew',u,1.35,-2.68,.1,.13,steel);
  drum('cup',u,1.07,-2.7,.115,.16,chalk);
  drum('stack',u,1.73,-2.95,.12,.24,chalk);
 }
 // One local station per quarter of the worktop. Fixtures and baked
 // pools share the same centres, including the return next to the case.
 const ledgeX=-.575,ledgeW=5.81,spots=4;
 const station=j=>ledgeX+ledgeW*((j+.5)/spots-.5);
 for(let j=0;j<spots;j++){
  const a=station(j);
  part('spot/bracket',a,2.727,.056,.069,.08,.125,ink);
  drum('spot',a,2.653,.142,.16,.162,chalk);
  drum('lens',a,2.562,.142,.125,.02,0xffedca,'emitter');
 }
 // One shared service light for the four adjacent downlights.
 const light=new T.PointLight(0xffe4bd,5.4,4.5,2);
 light.position.set(x+ledgeX,y+2.55,z+.142);
 light.userData={id:'press/task',revision,floorId,glass:false,lightSource:true};
 group.add(light);
 // Low-cost spill for the four lenses on the public side and the
 // work surface. Stay inside the counter edge. No additional point lights.
 const pool=texture(1024,128,p=>{
  p.fillStyle='#151515';p.fillRect(0,0,1024,128);
  for(let j=0;j<spots;j++){
   const a=p.canvas.width*((station(j)-ledgeX)/ledgeW+.5);
   const g=p.createRadialGradient(a,122,0,a,122,p.canvas.width/(2*spots));
   g.addColorStop(0,'#faf2df');g.addColorStop(1,'rgba(230,211,182,0)');
   p.fillStyle=g;p.fillRect(0,0,1024,128);
  }
 });
 const work=new T.MeshStandardMaterial({color:chalk,roughness:.46,
  emissive:0xffdeb0,emissiveMap:pool,emissiveIntensity:.34});
 releaseMask(work,pool);
 const ledge=new T.Mesh(new T.BoxGeometry(ledgeW,.06,.89),work);
 ledge.position.set(x+ledgeX,y+1.017,z-.4);
 ledge.userData={id:'press/ledge',revision,floorId,glass:false,bakedLighting:true};
 ledge.receiveShadow=true;group.add(ledge);
 part('counter',-.56,.4935,-.4,5.78,.987,.8,chalk,'solid');
 // Recessed plinth and payment ledge return. The adjacent route stays
 // clear between this edge and the east guard. No public staff entrance.
 part('ledge/contact',ledgeX,1.017,-.4,ledgeW,.06,.89,chalk,'limit');
 part('riser/contact',.67,1.151,-.38,1.04,.208,.84,chalk,'limit');
 part('plinth',-.56,.038,.013,5.73,.076,.026,steel);
 part('riser',.67,1.145,-.38,1.04,.22,.84,0xb4cfcb);
 for(let i=0;i<3;i++){
  const a=-1.78+i*.315;
  drum('base',a,1.139,-.27,.26,.19,steel);
  const fill=[.25,.29,.265][i];
  part('urn/glass',a,1.391,-.27,.249,.314,.249,0xc3d6da,'trim',true,'cylinder');
  drum('juice',a,1.234+fill/2,-.27,.237,fill,[0x672d1a,0xe1c662,0x57251e][i]);
  drum('urn/rim',a,1.247,-.27,.255,.026,steel);
  drum('urn/knob',a,1.609,-.27,.072,.033,ink);
  drum('tap/spout',a,1.184,-.078,.034,.044,steel);
  part('tap/grate',a,1.061,-.073,.168,.028,.133,steel);
  for(let j=-2;j<=2;j++)part('tap/slot',a+.029*j,1.076,-.073,.014,.002,.096,ink);
  drum('lid',a,1.57,-.27,.27,.045,steel);
  part('tap',a,1.24,-.11,.045,.068,.11,black);
 }
 for(let i=0;i<5;i++)drum('cups',-2.94+i*.17,1.16,-.25,.113,.235,steel);
 for(const u of [-2.94,-2.77,-2.6,-2.43,-2.26]){
  drum('shaker/rim',u,1.282,-.25,.12,.017,chalk);
  drum('shaker/lid',u,1.298,-.25,.095,.015,steel);
 }
 part('napkin/base',-3.21,1.126,-.225,.248,.158,.224,ink);
 for(let i=0;i<4;i++)
  part('napkin/fold',-3.21,1.21+i*.012,-.225,.204,.012,.182,chalk);
 part('organizer',-.772,1.124,-.295,.275,.154,.201,ink);
 for(let i=0;i<8;i++){
  const h=.086+.018*(i%3);
  drum('stirrer',-.88+.031*i,1.201+h/2,-.27,.014,h,0xd5b584);
 }
 part('terminal',1.65,1.205,-.62,.075,.32,.07,ink);
 part('tablet',1.65,1.37,-.61,.39,.265,.05,black);
 part('tray',1.76,1.067,-.18,.73,.045,.37,ink);
 for(let i=0;i<5;i++)for(let j=0;j<2;j++)
  drum('muffin',1.5+i*.128,1.15,-.26+j*.16,.11,.12,[0xb57738,0x754531,0xdba650][(i+j)%3]);
 for(const side of [-1,1])
  part('cover/end',1.76+side*.36,1.157,-.1825,.01,.134,.355,0xd0e5e8,'solid',true);
 part('cover',1.76,1.23,-.18,.73,.012,.37,0xd0e5e8,'solid',true);
 part('cover',1.76,1.157,0,.73,.134,.01,0xd0e5e8,'solid',true);
 part('case/base',2.875,.136,-.42,1.09,.272,.84,steel,'solid');
 const caseBottom=.272,caseTop=1.08,caseH=caseTop-caseBottom;
 part('case/lid',2.875,caseTop+.03,-.42,1.09,.06,.84,chalk,'solid');
 part('case/pane',2.8775,caseBottom+caseH/2,-.0125,.985,caseH,.025,0xb7d3de,'solid',true);
 for(const a of [2.36,3.395])
  part('case/frame',a,caseBottom+caseH/2,-.42,.05,caseH,.84,steel,'solid');
 for(let i=0;i<2;i++){
  const h=caseBottom+.015+i*.39;
  part('case/shelf',2.8775,h,-.42,.985,.03,.73,chalk);
  for(let j=0;j<7;j++){
   const a=2.48+j*.135;
   drum('bottle',a,h+.135,-.22,.11,.24,[0xd88537,0x749267,0xeed475][(i+j)%3]);
   drum('label',a,h+.132,-.22,.112,.081,chalk);
   drum('cap',a,h+.269,-.22,.084,.028,chalk);
  }
 }
 for(let j=0;j<3;j++)part('rack',2.78,1.159+j*.19,-.38-j*.08,.55,.038,.31,ink);
 for(const a of [2.54,3.02])part('rack',a,1.35,-.48,.024,.41,.025,ink);
 for(let j=0;j<4;j++)drum('fruit',2.59+j*.12,1.6105,-.54,.112,.105,j%2?0xbb482e:0xd8b950);
 // The queue runs uninterrupted between the tables and the outer rail.
 const seatTop=.46,seatW=.48,pad=.06,leg=seatTop-pad;
 const line=-1.8;
 function chairPiece(id,u,h,v,w,b,d,tint){
  part('chair/'+id,u,h,v,w,b,d,tint);
  part('chair/'+id+'/contact',u,h,v,w,b,d,tint,'limit');
 }
 // Approximate the round edges with inscribed rectangles. A single square
 // would leave ~19 cm of invisible tabletop at the corners.
 function disk(id,u,h,diameter,b,tint){
  drum(id,u,h,line,diameter,b,tint);
  // Add the two narrow axial strips without an invisible square at corners.
  for(const j of [1,3,6,9,12,15,17]){
   const angle=j*Math.PI/36;
   part(id+'/contact',u,h,line,diameter*Math.cos(angle),b,diameter*Math.sin(angle),tint,'limit');
  }
 }
 for(const a of [6,9.6]){
  disk('table',a,.752,.9,.055,steel);
  disk('foot',a,.03,.49,.06,ink);
  drum('stand',a,.39225,line,.092,.6645,ink,'solid');
  drum('collar',a,.702,line,.22,.045,steel);
  for(const side of [-1,1]){
   const u=a+side*.86;
   part('stool/pad',u,seatTop-pad/2,line,seatW,pad,seatW,steel,'solid');
   const back=u+side*(seatW/2-.02);
   for(const v of [line-.2,line+.2]){
    for(const du of [-.18,.18])
     chairPiece('leg',u+du,leg/2,v,.03,leg,.03,ink);
    chairPiece('upright',back,seatTop+.113,v,.04,.226,.035,ink);
   }
   chairPiece('back',back,seatTop+.328,line,.04,.204,seatW,steel);
   seats.push({x:x+u,y,z:z+line,width:seatW,height:seatTop,yaw:-side*Math.PI/2});
  }
 }
}

// Occupied floor assembly and collision
export function moffittInterior(sheets,buildMoffittLower,installLifts,buildCirculation,G){
const {floorEdges,eastWall,terraceZ,terraceDoor,liftXs,liftZ,offset,seam,flights,portal,rise,upperPlans,moffittPlans,northEdge,westEdge}=sheets;
// Expose the custom upper runs without changing the shared registry.
function withRuns(sheet){
 const run=flights.find(f=>String(f.from)===sheet.id);
 if(!run)return {...sheet};
 const {x,start,end,width,from}=run,to=String(from+1);
 return {...sheet,features:sheet.features.map(p=>
  p.kind==='stairs'&&p.to?.includes(to)?
   {...p,flights:[{to,runs:[[x,start,x,end,width,rise,24]]}]}:p)};
}

// Feet arrive in world Y. The pilot wants the terrain-relative floor back.
function moffittLevels({group,T,parts,plans:shared,obstacles,angle,floor,seats,body,grade}){
 // A legacy host may pass only the café excerpt. Never let it hide F4/F5.
 // Use one registered plan for map, stair collision and the visible cut.
 const plans=(shared?.some(p=>p.id==='4'&&p.features?.some(q=>q.id==='press'))?shared:moffittPlans)
  .map(f=>({...withRuns(f),furniture:f.furniture.slice()}));
 const {west,turn,east,right,north,south,aisle,join}=seam;
 const [one,two]=plans,flight=two.features.find(p=>p.id==='f2-main').flights[0];
 const {landing,runs}=flight;
 const local=[];
 const lower=buildMoffittLower({parts:local,fullPlate:true,sign:(label,x,y,z,...a)=>sign(label,x+offset.x,y,z+offset.z,...a)});
 for(const [key,u,y,v,...style] of local)parts.push([key,u+offset.x,y,v+offset.z,...style]);
 for(const sheet of [one,two])sheet.furniture=lower.furniture.filter(p=>p.floor===sheet.id)
  .map(p=>[p.x+offset.x,p.z+offset.z,p.w,p.d]);
 const circulation=buildCirculation(plans,{
  covered:(sheet,p)=>!p.extension&&!p.wingRun&&p.id!=='f2-main',
  slab(x,y,z,w,d){
   parts.push(['moffitt/'+(w<.5?'tread':'hall')+'/'+parts.length,x,y-.09,z,w,.18,d,0x928f83,'walk',false]);
  },
  trim(x,y,z,dx){
   parts.push(['moffitt/nosing/'+parts.length,x-Math.sign(dx)*.12,y+.004,z,.035,.008,1.78,0x273d46,'trim',false]);
  },
  wall(x,y,z,w,h,d){
   parts.push(['moffitt/hallWall/'+parts.length,x,y+h/2,z,w,h,d,0xd4cec2,'solid',false]);
  }
 });
 circulation.issues.push(...lower.issues);
 // map-ref: cal-moffitt-29 · UC Berkeley Library, August 2026, sheets 1–5.
 // https://www.lib.berkeley.edu/sites/default/files/moff-allfloors.pdf#page=2
 // Sheets 2 and 3 show the well south of the lifts. Its switchback is inferred.
 // Use the registered runs for grade probes too. A 1.2 m sideways sample
 // crosses the spine of a 1.8 m lane and otherwise reads the opposite flight.
 const grades=[];
 for(const sheet of plans)for(const stop of sheet.features){
  for(const flight of stop.flights||[]){
   let y=sheet.y;
   for(const [x,z,X,Z,w,h] of flight.runs){
    grades.push({x,z,dx:X-x,dz:Z-z,half:w/2,y,h});
    y+=h;
   }
  }
 }
 const base=group.position.y,c=Math.cos(angle),s=Math.sin(angle);
 function stairProbe(x,z,feet){
  const p=G.player?.pos;
  if(!p||feet!==p.y)return;
  const dx=p.x-group.position.x,dz=p.z-group.position.z;
  const px=c*dx-s*dz,pz=s*dx+c*dz;
  const distance2=(x-px)**2+(z-pz)**2;
  // Only normalAt and slopeAt offsets. Never redirect a footstep or a landing.
  if(Math.abs(distance2-1.44)>1e-6&&Math.abs(distance2-2.25)>1e-6)return;
  for(const r of grades){
   const t=r.dx?(px-r.x)/r.dx:(pz-r.z)/r.dz;
   if(t<0||t>1||Math.abs(r.dx?pz-r.z:px-r.x)>r.half)continue;
   if(Math.abs(feet-base-r.y-t*r.h)>.45)continue;
   const sample=r.dx?(x-r.x)/r.dx:(z-r.z)/r.dz;
   return floor+r.y+r.h*Math.max(0,Math.min(1,sample));
  }
 }
 // Only the last metres of each approach follow local road grade. The
 // actual floor slab, kiosk, paired gates and player stay in the sill frame.
 const southRun=2.6,eastRun=3.5,rim=eastWall+8;
 const eastDelta=(grade(rim+eastRun,terraceDoor)??(floor+rise))-floor-rise;
 const levelAt=feet=>Math.max(0,Math.min(4,2+Math.round((feet-base)/rise)));
 function floorAt(u,v,feet=base){
  const x=-v,z=u,localY=feet-base;
  if(z>=0&&z<=southRun&&Math.abs(x-9.32)<3.75)return floor;
  if(x>rim&&Math.abs(z-terraceDoor)<1.55)return floor+rise+eastDelta*Math.min(1,(x-rim)/eastRun);
  const car=lifts.surface(x,z,null,localY);
  if(car!==undefined)return floor+car;
  const probe=stairProbe(x,z,feet);
  if(probe!==undefined)return probe;
  if(localY<1.5){
   if(x>=west&&x<=turn&&z>=north&&z<=south&&Math.abs(localY-landing.y)<1.5)
    return floor+landing.y;
   const y=circulation.surface(x,z,localY)??lower.surface(x-offset.x,z-offset.z,localY);
   if(Number.isFinite(y))return floor+y;
  }
  for(const {x,width,start,end,from} of flights){
   const t=(u-start)/(end-start);
   if(t<0||t>1||Math.abs(-v-x)>width/2)continue;
   const y=(from-3+t)*rise;
   if(Math.abs(localY-y)<rise*.75)return floor+y;
  }
  return floor+plans[levelAt(feet)].y;
 }
 const inRoom=(r,u,v)=>-v>=r.x-.1&&-v<=r.x+r.w+.1&&u>=r.z-.1&&u<=r.z+r.d+.1;
 const wells=[one.features.find(p=>p.well).well,two.features.find(p=>p.id==='f2-main').well];
 const bounds=[...wells,...plans.flatMap(f=>f.rooms.filter(r=>r.envelope||r.name==='Sonsini Family Terrace'))];
 const inLink=(u,v)=>-v>=eastWall&&-v<=eastWall+1.55&&Math.abs(u-survey.stacksZ)<=1.4;
 const boundary=(u,v)=>bounds.some(r=>inRoom(r,u,v))||inLink(u,v);
 const extendsRoom=(u,v)=>u>=0&&u<=southRun&&Math.abs(v+9.32)<3.75||
  -v>=rim&&-v<=rim+eastRun&&Math.abs(u-terraceDoor)<1.5;
 function exitLanding(X,Z,A,B){
  const x=c*(X-group.position.x)-s*(Z-group.position.z);
  const z=s*(X-group.position.x)+c*(Z-group.position.z);
  const dx=c*(A-X)-s*(B-Z),dz=s*(A-X)+c*(B-Z);
  return z>southRun-.45&&z+dz>=southRun&&Math.abs(x-9.32)<3.75||
    x>rim+eastRun-.45&&x+dx>=rim+eastRun&&Math.abs(z-terraceDoor)<1.5;
 }
 const activeFloor=(u,v,feet)=>plans[levelAt(feet)];
 const roomName=(u,v,feet=base)=>activeFloor(u,v,feet).rooms.find(r=>!r.planOnly&&inRoom(r,u,v))?.name||'Moffitt Library';
 function planAt(u,v,feet=base){
  return {id:lifts.ridingFrom(-v,u)?.id??activeFloor(u,v,feet).id,plans,liftStops:lifts.stops,obstacles,circulation,footY:feet-base,name:'Moffitt Library',x:-v,z:u,
   planAngle:-angle,orientation:'South entrance at bottom',room:roomName(u,v,feet)};
 }
 const ink=0x273d46,oak=0xc29360,stone=0xd4cec2;
 function sign(label,x,y,z,turn=0,width=2.3){
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=100;
  const p=canvas.getContext('2d');
  p.fillStyle='#183342';p.fillRect(0,0,640,100);
  p.fillStyle='#ffce64';p.fillRect(0,0,12,100);
  p.font='bold 49px sans-serif';p.textAlign='center';p.fillText(label,325,67,590);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(width,.36),new T.MeshBasicMaterial({map}));
  m.position.set(x,y,z);m.rotation.y=turn;m.userData={glass:false,lightSource:false,estimated:true};group.add(m);
 }
 // UC Berkeley Library, Aug 2026 moff-allfloors.pdf pp.2–3.
 // East mouths, west turn. The finishes and enclosure are inferred.
 const mid=(north+south)/2;
 function piece(key,x,y,z,w,h,d,c,kind='solid',rz=0){
  parts.push(['moffitt/main/'+key+'/'+parts.length,x,y,z,w,h,d,c,kind,false,0,rz]);
 }
 piece('turn',(west+turn)/2,landing.y-.09,mid,landing.w,.18,landing.d,stone,'walk');
 const partition=(x,z,w,d,lo,hi)=>piece('return',x,(lo+hi)/2,z,w,hi-lo,d,stone);
 partition(right,(aisle+south)/2,.12,south-aisle,-rise,rise);
 partition((east+right)/2,south,right-east,.12,-rise,rise);
 partition(west,mid,.12,south-north,-rise,rise);
 partition((west+east)/2,south,east-west,.12,-rise,rise);
 partition((west+east)/2,north,east-west,.12,-rise,rise);
 partition((join+west)/2,north,west-join,.12,-rise,0);
 partition((turn+east)/2,mid,east-turn,.1,-rise,1.12);
 // The guard above the lower mouth and closure under the upper mouth
 // stop short of the opposing slope even at the collision radius.
 partition(east,runs[0][1],.1,runs[0][4],0,1.12);
 partition(east,runs[1][1],.1,runs[1][4],-rise,-.5);
 for(const [i,[x,z,X,,w,h]] of runs.entries()){
  const y=i?landing.y:two.y;
  for(const side of [-1,1]){
   const q=z+side*(w/2-.09);
   piece('rail',(x+X)/2,y+h/2+.94,q,Math.hypot(X-x,h),.08,.08,oak,'trim',Math.atan(h/(X-x)));
   for(const t of [.08,.5,.92])piece('post',x+t*(X-x),y+t*h+.47,q,.055,.94,.055,ink,'trim');
  }
 }
 // The continuous F4 plate already supplies the soffit above this stair.
 for(const [y,start,label] of [[-rise,join,'↑  F3  ·  WELCOME LOBBY'],[0,16,'↓  F2 STUDY  ·  F1 VIA F2']]){
  partition((start+right)/2,aisle,right-start,.12,y,y+rise);
  const x=(east+right)/2,z=(aisle+north)/2;
  piece('housing',x,y+3.69,z,.36,.14,2.2,ink,'trim');
  piece('diffuser',x,y+3.6,z,.26,.04,2.08,0xffedca,'emitter');
  sign(label,right-.08,y+2.12,z,-Math.PI/2,2.25);
  sign(label,(start+right)/2,y+2.65,aisle+.09,0,2.45);
 }
 const limit=parts.findIndex(a=>a[0]==='approach/service limit');
 if(limit>=0)parts.splice(limit,1);
 for(const {id,y,tables,desk,rooms} of upperPlans){
  let serial=0;
  const add=(key,x,h,z,w,H,d,c,kind='trim',glass=false,rx=0)=>
   parts.push(['moffitt/'+id+'/'+key+'/'+serial++,x,y+h,z,w,H,d,c,kind,glass,rx]);
  const wall=(x,z,w,d,h=rise,c=stone)=>add('wall',x,h/2,z,w,h,d,c,'solid');
  const left=westEdge;
  for(const r of rooms){
   if(!r.extension||r.kind==='hall')continue;

   if(r.x===westEdge){
    // Leave the western sightline open between acoustic timber fins.
    for(let i=1;i<r.d-.6;i+=3.2){
     add('fin',left-.95,1.86,r.z+i,1.14,3.72,.09,oak,'solid');
     add('reveal',left-.36,1.86,r.z+i,.04,3.72,.09,ink);
    }
   }
  }
  const light=(x,z)=>{
   add('housing',x,3.77,z,3.5,.18,.38,ink);
   add('strip',x,3.66,z,3.36,.04,.28,0xffedd0,'emitter');
  };
  for(const x of [-1,5.75,12.5])light(x,-27.2);
  if(id!=='3')for(const z of [-27,-22,-17,-12,-7])light(-10.1,z);
  if(id==='3'){

   const [cx,z,w]=portal;
   wall((cx+w/2+5.55)/2,z,5.55-cx-w/2,.15);
   add('lintel',cx,3.37,z,w,1.34,.15,oak);
   // No cross-wall or stair on the sight line from the three public pairs.
   wall(5.55,-5.45,.16,4.5,3.73,ink);
   sign('KORET GALLERY',15.67,2.76,-6,-Math.PI/2,2);
   for(let i=0;i<5;i++){
    const az=-6-i*3.1;
    if(az+1.1>aisle&&az-1.1<south)continue;
    wall(16,az,.14,2.3);
    add('frame',15.88,1.65,az,.12,1.82,2.15,ink);
    add('mount',15.81,1.65,az,.04,1.68,2,0xfff5e6);
    for(let j=0;j<6;j++)add('print',15.78,1.66,az+(j-2.5)*.27,.02,.45+((i+j*3)%7)*.14,.24,[ink,oak,0x8d443b][(i+j)%3]);
   }
  }else{


  }

  for(const x of [0,11.8])for(const z of [-6,-12,-18]){
   if(id==='3'&&x>0&&z>-18)continue;
   add('housing',x,3.77,z,3.8,.18,.38,ink);
   add('strip',x,3.66,z,3.65,.04,.28,0xffedd0,'emitter');

  }
  if(desk){
   const {x,z,name}=desk;
   wall(x,z,3,.85,1,oak);
   add('counter',x,1.035,z,3.15,.07,.98,ink);
   sign(name.toUpperCase(),x,.62,z+.44);
  }
  for(const [x,z,w,d] of tables){
   add('table',x,.74,z,w,.08,d,oak);
   add('tableFootprint',x,.39,z,w,.78,d,oak,'limit');
   for(const side of [-1,1]){
    add('trestle',x+side*(w/2-.18),.35,z,.09,.7,d-.1,ink);
    if(id==='5'&&side===1)continue;
    for(const dx of id==='4'?[-.8,.8]:[0]){
     const cz=z+side*(d/2+.34),fabric=id==='4'?0x9b593d:0x355856;
     add('stool',x+dx,.22,cz,.5,.44,.48,fabric,'solid');
     add('back',x+dx,.68,cz+side*.21,.5,.5,.06,fabric);
    }
   }
   if(id==='5')add('screen',x,1,z+d/2-.04,w,.44,.08,0x546969);
  }
  for(const {from,x,start,end,width} of flights){
   if(from!==Number(id))continue;
   const run=end-start,mid=(start+end)/2,step=rise/24;
   for(let i=0;i<24;i++){
    const z=start+run*(i+.5)/24;
    add('tread',x,(i+.5)*step,z,width,step,Math.abs(run)/24,stone,'walk');
    add('edge',x,(i+1)*step+.003,z-run/54,width,.008,.035,ink);
   }
   // At 0.45 m from the end the slope is 0.22725 m below the landing.
   // Keep the visible closure but stop collision below the approaching feet.
   add('endFace',x,(rise-.2)/2,end,width,rise-.2,.1,stone);
   add('endStop',x,(rise-.4)/2,end,width,rise-.4,.1,stone,'limit');
   add('guard',x,rise+.56,start,width,1.12,.11,ink,'solid');
   for(const side of [-1,1]){
    const sx=x+side*width/2;
    // Keep the stair visible from the lobby and the F4 landing. The glazed
    // side has the same collision envelope as the former opaque partition.
    const length=Math.abs(run);
    wall(sx,mid,.12,length,.22,ink);
    add('sideGlass',sx,(rise+.22)/2,mid,.06,rise-.22,length,0x91b4b9,'solid',true);
    for(let i=0;i<=4;i++)add('mullion',sx,rise/2,start+run*i/4,.1,rise,.1,ink);
    add('transom',sx,rise,mid,.12,.1,length,ink);
    add('panel',sx,rise+.56,mid,.06,1.12,8,0x95b8be,'solid',true);
    for(let i=0;i<=4;i++)add('post',sx,rise+.56,start+run*i/4,.1,1.12,.1,ink);
    add('cap',sx,rise+1.16,mid,.14,.08,8,oak);
    add('rail',sx-side*.12,rise/2+.9,mid,.08,.09,Math.hypot(run,rise),oak,'trim',false,-Math.atan(rise/run));
   }
   const turn=run<0?0:Math.PI;
   for(const up of [true,false]){
    const z=up?start:end,h=(up?0:rise)+2.66;
    add('beam',x,h,z,width,.42,.14,ink);
    sign(up?(from===3?'↑  F4 STUDY  ·  F5 VIA F4':'↑  F5 QUIET STUDY'):(from===3?'↓  F3 LOBBY / EXIT':'↓  F4  ·  F3 VIA F4'),x,y+h,z+(up?-1:1)*Math.sign(run)*.08,up?turn:Math.PI-turn,2.2);
   }
  }
 }
 const lifts=completeBuilding({T,group,parts,seats,plans,base,body,sign});
 // A paired Stacks owner provides the continuing floor and passage.
 // Keep the visible stop and collision together if that owner is absent.
 const linkX=eastWall+1,linkZ=survey.stacksZ;
 const stacksEnd={x:group.position.x+c*linkX+s*linkZ,y:base,z:group.position.z-s*linkX+c*linkZ,nx:c,nz:-s};
 const stop=body(eastWall,0,linkZ,.12,2.85,2.8);
 const cap=new T.Mesh(new T.BoxGeometry(.12,2.85,2.8),new T.MeshStandardMaterial({color:stone}));
 cap.position.set(eastWall,1.425,linkZ);
 cap.userData={estimated:true,trainingEligible:false};
 group.add(cap);
 function stacksLink(open){
   cap.visible=!open;
   stop.lo=open?Infinity:base;
   stop.top=open?-Infinity:base+2.85;
 }
 return {stacksEnd,stacksLink,floorAt,boundary,extendsRoom,exitLanding,contains:boundary,planAt,mapAt:planAt,roomName,
  track(u,v,y,inside){lifts.tick(-v,u,y-base,inside)},disposeLifts:lifts.dispose,
  circulation,drop:-one.y,dimensions:{depth:46.2,half:30.3,opening:-15,drop:-one.y,ceiling:3*rise}};
}

// Complete the registered plates around the retained custom flights. Cut every
// landing from the finish and soffit before the shared renderer batches them.
function completeBuilding({T,group,parts,seats,plans,base,body,sign}){
 const stone=0xd4cec2,oak=0xc79963,ink=0x243a41;
 const put=(key,x,y,z,w,h,d,color,kind='trim',glass=false)=>{
  parts.push(['moffitt/'+key+'/'+parts.length,x,y,z,w,h,d,color,kind,glass]);
 };
 const wall=(x,y,z,w,h,d,color=stone)=>put('partition',x,y+h/2,z,w,h,d,color,'solid');
 const lifts=installLifts({T,root:group,base,plans,wall,zone(){},
  box:(...a)=>put('lift',...a),liftBanks:liftXs.map((x,i)=>({
   id:'moffitt-lift-'+i,xs:[x],z:liftZ,dir:1,levels:plans.map(p=>p.id)
  })).concat({id:'class-lift',xs:[25],z:-11,dir:1,levels:['1','2','3']})});
 lifts.bind((x,z)=>body(x,-2*rise,z,1.56,2.56,.12));
 // Remove the old temporary limits, retaining the furniture and stairs.
 for(let i=parts.length-1;i>=0;i--){
  const [key,x,y,z,w,h,,,kind]=parts[i];
  if(!key.startsWith('moffitt/')&&!key.startsWith('approach/'))continue;
  if(key==='approach/room.ceiling'||key==='approach/soffit'||
     (kind==='walk'&&Math.abs((y+h/2)/rise-Math.round((y+h/2)/rise))<.001&&!key.includes('tread'))){
   parts.splice(i,1);
   continue;
  }
  if(key.includes('/stool/')){
   const back=parts[i+1],side=Math.sign((back?.[3]??z)-z);
   seats.push({x,y:y-h/2,z,width:w,height:h,yaw:side>0?Math.PI:0});
  }
 }
 // The fixed facade owns the sheet, vertical divisions and cuts at all
 // three entrances. Only keep the indoor stop and the slab-edge lining
 // inside the 22 cm sill / 54 cm head bands of moffittFront.
 function perimeter(x,y,z,w,d){
  put('perimeter',x,y+rise/2,z,w,rise,d,stone,'limit');
  put('sill',x,y+.11,z,w,.22,d,stone);
  put('header',x,y+rise-.27,z,w,.54,d,stone);
 }
 // Room partitions are not exterior windows.
 function pane(x,y,z,w,d,height=rise,sharedLeft=false){
  const along=w>d;
  wall(x,y,z,w,.42,d,stone);
  put('glass',x,y+height/2,z,w,height-.84,d,0x95b9c0,'solid',true);
  wall(x,y+height-.42,z,w,.42,d,stone);
  const span=Math.max(w,d),count=Math.ceil(span/1.65);
  for(let i=0;i<=count;i++){
   // The preceding room supplies the common upright.
   if(sharedLeft&&i===0)continue;
   const u=span*(i/count-.5);
   put('mullion',x+(along?u:0),y+height/2,z+(along?0:u),along?.065:.17,height-.8,along?.17:.065,ink);
  }
 }
 function slab(y,l,t,r,b,color,holes){
  let faces=[[l,t,r,b]];
  for(const [x,z,X,Z] of holes){
   faces=faces.flatMap(([a,c,h,k])=>{
    const u=Math.max(x,a),v=Math.min(X,h),m=Math.max(z,c),n=Math.min(Z,k);
    if(u>=v||m>=n)return [[a,c,h,k]];
    return [[a,c,h,m],[a,n,h,k],[a,m,u,n],[v,m,h,n]];
   });
  }
  for(const [a,c,h,k] of faces)if(h-a>.001&&k-c>.001)
   put('plate',(a+h)/2,y-.09,(c+k)/2,h-a,.18,k-c,color,'walk');
 }
 for(const f of plans){
  const n=+f.id,y=f.y,[l,t,r,b]=floorEdges[n-1];
  const holes=[[12.9,liftZ-2.55,18.9,liftZ]];
  if(n<3){
   const wingHoles=[[23.5,-13.55,26.5,-11]];
   if(n===2)wingHoles.push([33,-19.1,41,-16.9]);
   slab(y,21.4,-29,45.2,-2,0xb6aa98,wingHoles);
   for(const z of [-29,-2])wall(33.3,y,z,23.8,rise,.14);
   wall(45.2,y,-15.5,.14,rise,27);
   for(const x of [26,34,42])for(const z of [-25,-12,-5]){
    put('tray',x,y+3.65,z,2.8,.14,.35,ink);
    put('lineLight',x,y+3.55,z,2.7,.045,.28,0xffeed5,'emitter');
   }
   const a=plans[0].features.find(p=>p.well).well;
   if(n===2)holes.push([a.x,a.z,a.x+a.w,a.z+a.d]);
  }
  if(n===3)holes.push([23.5,-13.55,26.5,-11],[33,-16.1,41,-13.9]);
  if(n<3){
   const z=n===1?-18:-15,start=n===1?33:41,end=n===1?41:33;
   for(const side of [-1,1]){
    const v=z+side*1.1;
    put('wingGlass',37,y+rise/2,v,8,rise,.08,0x93afb7,'solid',true);
    if(n===2){
     put('turnStop',37,y+rise+.55,v,8,1.1,.1,ink,'limit');
     put('turnSide',36.9775,y+rise+.51,v,7.955,1.02,.1,ink);
     put('turnCap',36.9775,y+rise+1.06,v,7.955,.08,.1,oak);
    }else wall(37,y+rise,v,8,1.1,.1,ink);
    for(let i=0;i<=4;i++)put('frame',33+i*2,y+rise/2,v,.07,rise,.12,ink);
   }
   if(n===2){
    // On F3 the westbound approach meets this dark end-on guard.
    // Keep its contact exactly. Turn the oak coping round the north
    // corner to show the open lane, without extending into the ramp.
    const top=y+rise;
    put('turnStop',start,top+.55,z,.09,1.1,2.2,ink,'limit');
    put('turnEnd',start,top+.51,z,.09,1.02,2.30,ink);
    put('turnCap',start,top+1.06,z,.09,.08,2.30,oak);
   }else wall(start,y+rise,z,.09,1.1,2.2,ink);
   wall(end,y,z,.09,rise-.42,2.2,stone);
  }
  if(n===3)holes.push([seam.west,seam.north,seam.east,seam.south]);
  for(const run of flights)if(run.from===n-1)holes.push([run.x-run.width/2,-18,run.x+run.width/2,-10]);
  slab(y,l,t,r,b,[0x879995,0xb7a990,0xc8c2b5,0x8c9293,0x78898b][n-1],holes);
  const cx=(l+r)/2,cz=(t+b)/2;
  if(n===5)slab(y+rise,l,t,r,b,stone,[]);
  if(n>=3)perimeter(cx,y,t,r-l,.09);
  else wall(cx,y,t,r-l,rise,.14);
  // South structural glass and bronze frames live in moffittFront.
  // Keep a physical indoor stop without a second sheet or opaque backing.
  const southStop=(a,h,z,d)=>put('southStop',(a+h)/2,y+rise/2,z,h-a,rise,d,stone,'limit');
  if(n===3){
   welcomeHall(T,group,put);
   // Keep the café seating return. Enter from the passage to the east.
   for(const z of [-2.85,-.35])wall(-9.5,y,z,.15,2.55,.7);
   wall(-9.5,y+2.55,-1.6,.15,rise-2.55,3.2);
   sign('Copy Center',-9.412,y+2.95,-1.6,Math.PI/2,1.64);
   // Two freestanding copier bodies, recessed paper exits and scanner beds.
   for(const x of [-13.85,-12.46]){
    wall(x,y,-2.62,.86,.69,.78,0xb0b6b5);
    for(const h of [.23,.46])put('drawerPull',x,y+h,-2.213,.42,.034,.034,ink);
    put('output',x,y+.705,-2.62,.84,.03,.76,ink);
    put('feed',x,y+.815,-2.83,.84,.19,.34,stone);
    put('scanBed',x,y+.945,-2.62,.88,.07,.8,ink);
    put('lid',x,y+1.02,-2.62,.82,.08,.74,0xeceae6);
    put('controls',x+.22,y+.938,-2.205,.32,.054,.03,0x466378);
    put('scanStop',x,y+.875,-2.62,.88,.37,.8,ink,'limit');
    f.furniture.push([x,-2.62,.88,.8]);
   }
   wall(-14.67,y,-1.23,.68,.78,1.74,0x657170);
   put('sortingTop',-14.67,y+.815,-1.23,.72,.07,1.78,oak);
   put('paper',-14.7,y+.885,-.89,.3,.07,.41,0xfbf7e9);
   f.furniture.push([-14.67,-1.23,.72,1.78]);
   put('copyTray',-12.2,y+3.8,-1.45,3.22,.12,.31,ink);
   put('copyLamp',-12.2,y+3.72,-1.45,3,.04,.25,0xffeed5,'emitter');
   perimeter(l,y,(t-10)/2,.09,-10-t);
   perimeter(-15.21,y,-6.6,.16,6.8);
   wall(l,y,-1.6,.13,rise,3.2);
   southStop(l,-1.2,-.095,.14);
   southStop(1.2,5.57,-.095,.14);
   southStop(13.07,r,-.095,.14);
   wall(0,y+2.85,-.095,2.4,rise-2.85,.14);
   wall(9.32,y+2.85,-.095,7.5,rise-2.85,.14);
  }else{
   if(n>=4)perimeter(l,y,cz,.09,b-t);
   else wall(l,y,cz,.12,rise,b-t);
   if(n>=4)southStop(l,r,b,.09);
   else wall(cx,y,b,r-l,rise,.15);
  }
  if(n===4){
   const a=terraceDoor-1.5,h=terraceDoor+1.5;
   perimeter(r,y,(t+a)/2,.09,a-t);perimeter(r,y,(h+b)/2,.09,b-h);
   wall(r,y+2.85,terraceDoor,.18,rise-2.85,3,ink);
   // The terrace slab lives on the permanent exterior.
   for(const z of [terraceZ-15,terraceZ+15])wall(r+4,y,z,8,1.13,.15);
   for(const [u,v] of [[terraceZ-15,a],[h,terraceZ+15]]){
    wall(r+8,y,(u+v)/2,.15,.56,v-u);
    wall(r+8,y+1.04,(u+v)/2,.19,.13,v-u);
    const count=Math.ceil((v-u)/1.5);
    for(let j=0;j<=count;j++)put('baluster',r+8,y+.8,u+(v-u)*j/count,.09,.5,.09,ink);
   }
  }else if(n===3){
   const z=survey.stacksZ,a=z-1.4,h=z+1.4;
   perimeter(r,y,(t+a)/2,.09,a-t);
   perimeter(r,y,(h+b)/2,.09,b-h);
   wall(r+.5,y+2.85,z,1,rise-2.85,3.12);
   for(const side of [-1,1])wall(r+.5,y,z+side*1.48,1,2.85,.16);
   put('stacksLanding',r+.5,y-.09,z,1,.18,2.8,stone,'walk');
   // Surface strip under the connector head, 2.83 m clear.
   put('linkLight',r+.5,y+2.84,z,.16,.02,2.36,0xffeed5,'emitter');
   sign('Main (Gardner) Stacks',r-.06,y+3.16,z,-Math.PI/2,2.55);
  }else if(n===5)perimeter(r,y,cz,.09,b-t);
  else wall(r,y,cz,.14,rise,b-t);
  for(let x=-10;x<r;x+=8)for(let z=-5;z>t;z-=8){
   if(n===3&&x===6&&(z===-5||z===-13)||x===14&&z===-21||x===6&&z===-13||n===3&&x<0&&z===-5||n<=3&&x===22&&z===-13)continue;
   // Shift the existing strip into the aisle outside the three new booths.
   const stripZ=n===3&&x===-10&&z===-13?-15:z;
   put('lightTray',x,y+3.64,stripZ,3.12,.14,.34,ink);
   put('lineLight',x,y+3.55,stripZ,3,.04,.26,0xffeed5,'emitter');
  }
  for(const q of f.rooms.filter(p=>p.fit))fit(f,q);
  if(n===5)quietFloor(f);
  if(n===3)for(const x of [-11,-5,2,9])for(const z of [-33,-23])table(f,x,z,2.6);
  if(n===4)for(const x of [2.5,5,7.5]){
   wall(x,y,-1.5,2.25,.48,.65,0x4b6b6d);
   wall(x,y,-1.18,2.25,1.1,.11,0x466061);
   wall(x,y+.7,-2.65,1.35,.075,.64,oak);
   wall(x,y,-2.65,.14,.7,.14,ink);
   seats.push({x,y,z:-1.5,yaw:Math.PI,width:2.25,height:.48});
   f.furniture.push([x,-2.65,1.35,.64]);
  }
  if(n>=3)for(const x of [24,31,38])for(const z of [-30,-23,-16,-10]){
   if(n===3&&(x===24&&z>=-16||x>=31&&z===-16))continue;
   if(f.rooms.some(q=>q.fit&&x>q.x-2&&x<q.x+q.w+2&&z>q.z-2&&z<q.z+q.d+2))continue;
   table(f,x,z,n===5?1.6:3);
  }
 }
 // F5. Areas and room order from the August plan, loose furniture estimated.
 // Seats, obstacles and map symbols share the same local footprint.
 function quietFloor(f){
  const y=f.y;
  for(const x of [-11.55,6,39])for(const z of [-42,-36])table(f,x,z,2.8);
  for(const x of [2,8,14,20])for(const z of [-29,-24])table(f,x,z,2.8);
  // Two west lounges and an open daylit reading bay by the stair arrival.
  for(const [x,z] of [[-3,-38],[-4,-8],[2,-2.2]]){
   wall(x,y+.43,z,1.25,.06,.6,oak);
   put('plinth',x,y+.215,z,.52,.43,.44,ink);
   f.furniture.push([x,z,1.25,.6]);
   for(const side of [-1,1]){
    const u=x+side*1.32;
    wall(u,y,z,.78,.45,2.1,0x3b6467);
    wall(u+side*.33,y+.45,z,.12,.59,2.1,0x284549);
    for(const dz of [-.51,.51]){
     put('pad',u+side*.22,y+.71,z+dz,.095,.44,.97,0x527c7b);
     seats.push({x:u,y,z:z+dz,width:.91,height:.45,yaw:-side*Math.PI/2});
    }
    f.furniture.push([u,z,.78,2.1]);
   }
  }
  // Haas-Herscher. Full-height west glass and fins stay with their
  // original owners. The chair looks west with an open south approach.
  // A single woven finish for both wings of every low acoustic return.
  if(f.carrels?.length){
   const weave=new Uint8Array(32*32*4);
   for(let j=0;j<32;j++)for(let i=0;i<32;i++){
    const c=171+((i+j)%2)*29+((i*3+j*5)%8)*4;
    weave.set([c,c,c,255],(j*32+i)*4);
   }
   const cloth=new T.DataTexture(weave,32,32,T.RGBAFormat);
   cloth.wrapS=cloth.wrapT=T.RepeatWrapping;cloth.repeat.set(5,4);
   cloth.colorSpace=T.SRGBColorSpace;cloth.generateMipmaps=true;
   cloth.minFilter=T.LinearMipmapLinearFilter;cloth.magFilter=T.LinearFilter;cloth.needsUpdate=true;
   const screen=new T.InstancedMesh(new T.BoxGeometry(),
    new T.MeshStandardMaterial({map:cloth,color:0x536166,roughness:.94}),2*f.carrels.length);
   screen.name='Moffitt F5 · study screens';
   screen.userData={detailTier:1,glass:false,lightSource:false,estimated:true};
   const m=new T.Matrix4();
   let index=0;
   function felt(a,b,w,d){
    screen.setMatrixAt(index++,m.makeScale(w,1.21,d).setPosition(a,y+.665,b));
    put('feltGuard',a,y+.665,b,w,1.21,d,ink,'limit');
   }
   for(const [x,z] of f.carrels){
    felt(x-.26,z-.52,1.52,.06);
    felt(x+.47,z+.01,.06,1);
    put('base',x,y+.185,z,.54,.37,.56,ink);
    put('pad',x,y+.415,z,.64,.09,.65,0x4c7779);
    put('padGuard',x,y+.23,z,.64,.46,.65,ink,'limit');
    wall(x+.28,y+.46,z,.1,.53,.65,0x3b595d);
    put('arm',x,y+.55,z-.36,.62,.24,.07,ink);
    put('pivot',x-.67,y+.353,z-.43,.07,.706,.07,ink);
    put('tray',x-.67,y+.733,z-.12,.46,.054,.72,0xe5e2d9);
    put('trayGuard',x-.67,y+.38,z-.12,.46,.76,.72,ink,'limit');
    put('taskStem',x-.86,y+.99675,z-.41,.035,.4735,.035,ink);
    put('taskBar',x-.86,y+1.25,z-.2,.072,.033,.49,ink);
    put('taskLamp',x-.86,y+1.226,z-.2,.05,.014,.44,0xffefcf,'emitter');
    seats.push({x,y,z,width:.65,height:.46,yaw:-Math.PI/2});
   }
   group.add(screen);
  }
  // Tang Gallery. Window desks face east. Keep the aisle on the room side.
  for(const z of [-36,-30,-24,-18,-12,-6]){
   wall(44.4,y+.71,z,.77,.065,3.1,0xe9e4d9);
   for(const side of [-1,1]){
    put('support',44.4,y+.355,z+side*1.41,.66,.71,.08,ink,'solid');
    const v=z+side*.75;
    wall(43.58,y,v,.47,.45,.48,0x30484d);
    put('back',43.37,y+.68,v,.055,.46,.47,ink);
    seats.push({x:43.58,y,z:v,width:.48,height:.45,yaw:Math.PI/2});
    f.furniture.push([43.58,v,.47,.48]);
   }
   f.furniture.push([44.4,z,.77,3.1]);
  }
  wall(30,y,-35.71,.69,.92,.47,0x8c9a9b);
  put('refill',30,y+1.23,-35.87,.69,.62,.16,ink);
  put('spout',30,y+1.43,-35.72,.08,.08,.16,0xcbd1c8);
  f.furniture.push([30,-35.71,.69,.47]);
 }
 function table(f,x,z,w){
  const y=f.y;
  wall(x,y+.7,z,w,.075,.84,oak);
  for(const side of [-1,1]){
   put('leg',x+side*(w/2-.15),y+.35,z,.07,.7,.76,ink);
   for(const dx of w>2.5?[-.75,.75]:[0]){
    const u=x+dx,v=z+side*.82;
    wall(u,y,v,.46,.45,.45,0x507378);
    if(f.id==='5')f.furniture.push([u,v,.46,.45]);
    put('seatBack',u,y+.69,v+side*.2,.46,.48,.055,0x436469);
    seats.push({x:u,y,z:v,width:.46,height:.45,yaw:side>0?Math.PI:0});
   }
  }
  f.furniture.push([x,z,w,.84]);
 }
 function fit(f,q){
  const {x,z,w,d,side,name}=q,y=f.y,u=x+w/2,v=z+d/2,face=v+side*d/2,back=v-side*d/2;
  const wc=q.kind==='restroom',gap=Math.min(1.65,w-.3),edge=(w-gap)/2;
  wall(u,y,back,w,rise,.09);
  for(const s of [-1,1]){
   // Adjacent group rooms share one jamb and wall, never two coincident faces.
   const shared=f.id==='5'&&s===-1&&f.rooms.some(r=>r.fit&&r.z===z&&r.d===d&&Math.abs(r.x+r.w-x)<.001);
   if(!shared)
    wall(u+s*w/2,y,v,.08,rise,d);
   const a=u+s*(w-edge)/2;
   if(!wc&&edge>1)pane(a,y,face,edge,.07,rise,shared);
   else wall(a,y,face,edge,rise,.09);
  }
  wall(u,y+2.48,face,gap,rise-2.48,.11,ink);
  // Use only posted room names from the August sheet on entrance headers.
  if(!name.startsWith('Study booth'))sign(name,u,y+2.75,face+side*.065,side>0?0:Math.PI,Math.min(2.8,w-.12));
  if(wc){
   if(name==='Gender inclusive restroom'&&(f.id==='3'||f.id==='4')){
    // On the study side of the solid WC return, clear of its entry.
    const X=x+1,Z=face+.28;
    wall(X,y,Z,.69,.92,.47,0x8c9a9b);
    put('refill',X,y+1.23,Z-.15,.69,.62,.16,ink);
    put('spout',X,y+1.43,Z,.08,.08,.16,0xcbd1c8);
    f.furniture.push([X,Z,.69,.47]);
   }
   const k=back+side*.52;
   wall(x+.65,y,k,.5,.43,.7,0xf1eee6);
   wall(x+.65,y+.43,back+side*.16,.52,.48,.23,0xf1eee6);
   wall(x+1.26,y,k,.065,2,1.1,0xa8b0ad);
   wall(x+w-.48,y+.75,k,.76,.14,.55,0xf5f1ea);
   put('tap',x+w-.48,y+.95,back+side*.34,.06,.27,.07,ink);
   put('mirror',x+w-.48,y+1.56,back+side*.07,.78,.87,.04,0x92aeb4);
  }else if(name==='Staff Meeting Room 251'||name==='Staff Room 401'){
   // The north door leads to a clear aisle between the table pairs.
   for(const dx of [-2.05,2.05]){
    table(f,u+dx,v,2.8);
    for(const i of [-.75,.75])for(const j of [-.82,.82])
     f.furniture.push([u+dx+i,v+j,.46,.45]);
   }
   put('board',u,y+1.55,back-.08,4.6,1.3,.07,0xeaece6);
   put('boardLedge',u,y+.862,back-.128,4.65,.076,.16,oak);
   put('meetingTray',u,y+3.76,v,3.5,.2,.35,ink);
   put('meetingLamp',u,y+3.64,v,3.32,.04,.29,0xffeed5,'emitter');
  }else if(name==='Reflection Room 151'||name==='Wellness Room 501'){
   for(const edge of [x+1.25,x+w-1.25]){
    wall(edge,y,back+side*1.25,1.5,.44,1,0x436a70);
    wall(edge,y+.44,back+side*.8,1.5,.58,.15,0x3c5557);
    seats.push({x:edge,y,z:back+side*1.25,width:1.5,height:.44,yaw:side>0?0:Math.PI});
    f.furniture.push([edge,back+side*1.25,1.5,1]);
   }
   put('weave',u,y+.012,v,w-2,.02,2.2,0xafa38a);
  }else if(f.id==='5'&&w===4.5&&d>=3.3){
   // Group study. Opposed chairs leave the centre of the glazed entry clear.
   const z0=back+side*1.32;
   put('writingPanel',u,y+1.59,back+side*.078,3.45,1.37,.045,0xd56831);
   put('tray',u,y+.89,back+side*.11,3.48,.04,.11,ink);
   wall(u,y+.71,z0,1.56,.065,1.46,0xf3efe6);
   f.furniture.push([u,z0,1.56,1.46]);
   for(const dir of [-1,1]){
    put('endFrame',u+dir*.65,y+.355,z0,.06,.71,1.27,ink);
    const a=u+dir*1.19;
    for(const dz of [-.38,.38]){
     const c=z0+dz;
     put('frame',a,y+.205,c,.26,.41,.3,ink);
     put('cushion',a,y+.43,c,.48,.06,.49,0x333538);
     put('seatFootprint',a,y+.23,c,.48,.46,.49,ink,'limit');
     put('back',a+dir*.215,y+.69,c,.055,.46,.49,ink);
     seats.push({x:a,y,z:c,width:.49,height:.46,yaw:-dir*Math.PI/2});
    }
   }
  }else if(f.id==='4'&&w>=4.5&&w<=5&&d>=3.2&&d<=3.3){
   // Retain the corner chair and rear desk. Leave the front metre clear
   // for a turn through the 1.65 m open bay between the two sidelights.
   wall(x+.41,y,back+.55,.65,.45,.85,0xb96044);
   seats.push({x:x+.41,y,z:back+.55,width:.65,height:.45,yaw:0});
   wall(u,y+.72,back+.36,2,.075,.64,oak);
   f.furniture.push([x+.41,back+.55,.65,.85],[u,back+.36,2,.64]);
   put('board',u,y+1.65,back+.078,2.72,1.34,.045,0xf1e7db);
   put('boardLedge',u,y+.946,back+.118,2.78,.068,.14,ink);
   const z0=back+1.47;
   wall(u,y+.71,z0,1.44,.065,1.36,0xe7dfca);
   f.furniture.push([u,z0,1.44,1.36]);
   for(const dir of [-1,1]){
    put('endFrame',u+dir*.6,y+.33875,z0,.06,.6775,1.2,ink);
    const a=u+dir*1.16;
    for(const dz of [-.33,.33]){
     const c=z0+dz;
     put('chairPost',a,y+.2,c,.23,.4,.23,ink);
     put('pad',a,y+.43,c,.48,.06,.49,0x436469);
     put('padGuard',a,y+.23,c,.48,.46,.49,ink,'limit');
     put('back',a+dir*.21,y+.67,c,.055,.42,.47,0x284549);
     seats.push({x:a,y,z:c,width:.49,height:.46,yaw:-dir*Math.PI/2});
     f.furniture.push([a,c,.48,.49]);
    }
   }
   put('studyTray',u,y+3.8,z0,2.32,.12,.26,ink);
   put('studyLight',u,y+3.72,z0,2.17,.04,.2,0xffeed5,'emitter');
  }else if(w>=3.8&&d>=3){
   const cols=Math.max(1,Math.floor(w/4.5)),rows=Math.max(1,Math.floor(d/4.4));
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const a=x+(i+.5)*w/cols,c=back+side*(j+.45)*d/rows;
    if(Math.abs(a-u)<1.9&&Math.abs(c-face)<2.9){
     wall(a,y+.72,back+side*.36,Math.min(2,w-1),.075,.64,oak);
     continue;
    }
    table(f,a,c,Math.min(2.6,w/cols-.9));
    if(f.id==='1'&&name==='Computer-Based Testing Facility 175'){
     for(const dx of [-.75,.75])for(const dir of [-1,1]){
      const p=a+dx;
      put('examBase',p,y+.75,c+dir*.109,.32,.025,.18,ink);
      put('examStand',p,y+.84,c+dir*.08,.074,.155,.046,ink);
      put('monitor',p,y+1.1,c+dir*.08,.59,.365,.055,ink);
      put('screen',p,y+1.1,c+dir*.112,.535,.31,.009,0x465863);
      put('keyboard',p,y+.75,c+dir*.31,.42,.025,.15,0x526069);
      f.furniture.push([p,c+dir*.82,.46,.45]);
     }
     put('examTray',a,y+3.8,c,2.32,.12,.26,ink);
     put('examLamp',a,y+3.72,c,2.16,.04,.2,0xffeed5,'emitter');
    }
   }
   wall(x+.41,y,back+side*.55,.65,.45,.85,0xb96044);
   seats.push({x:x+.41,y,z:back+side*.55,width:.65,height:.45,yaw:side>0?0:Math.PI});
  }else{
   wall(u,y+.7,back+side*.29,w-.16,.08,.5,oak);
   wall(u,y,back+side*.92,.48,.45,.46,0x567278);
   if(f.id==='3'&&name.startsWith('Study booth')){
    f.furniture.push([u,back+side*.29,w-.16,.5],[u,back+side*.92,.48,.46]);
    put('boothTray',u,y+3.8,v,1.25,.12,.28,ink);
    put('boothLight',u,y+3.72,v,1.14,.04,.22,0xffeed5,'emitter');
   }
   seats.push({x:u,y,z:back+side*.92,width:.48,height:.45,yaw:side>0?Math.PI:0});
  }
 }
 // Stop buried wall and header caps at the underside of the 18 cm plate.
 // Use the finished rectangles after all shaft and stair cuts. Keep the
 // original contact via libraryWing's limit rows, independent of the finish.
 const plates=parts.filter(([id])=>id.startsWith('moffitt/plate/'));
 const limits=[];
 for(const row of parts){
  const [id,x,y,z,w,h,d,,kind,glass,rx,rz]=row;
  if(!id.startsWith('moffitt/')||glass||rx||rz||h<=.18||
     (kind!=='solid'&&kind!=='trim'))continue;
  let covered=0;
  for(const [,u,v,q,W,H,D] of plates){
   if(Math.abs(y+h/2-v-H/2)>.00001)continue;
   const dx=Math.min(x+w/2,u+W/2)-Math.max(x-w/2,u-W/2);
   const dz=Math.min(z+d/2,q+D/2)-Math.max(z-d/2,q-D/2);
   if(dx>0&&dz>0)covered+=dx*dz;
  }
  if(covered<w*d-1e-7)continue;
  if(kind==='solid'){
   if(Math.max(w,h,d)>.25)limits.push([id+'/contact',x,y,z,w,h,d,0,'limit']);
   row[8]='trim';
  }
  row[2]=y-.09;
  row[5]=h-.18;
 }
 parts.push(...limits);
 const patio=new T.Group(),rows=[],chairs=[];
 patio.rotation.y=Math.PI/2;patio.position.set(eastWall,0,terraceZ);group.add(patio);
 buildMoffittPress({T,group:patio,parts:rows,seats:chairs},{x:-6,z:3.8,y:rise,yaw:0,floorId:'4'});
 for(const [key,x,y,z,w,h,d,...style] of rows)parts.push([key,eastWall+z,y,terraceZ-x,d,h,w,...style]);
 for(const q of chairs)seats.push({...q,x:eastWall+q.z,z:terraceZ-q.x,yaw:q.yaw+Math.PI/2});
 return lifts;
}


// UC Capital Strategies lobby perspective and August 2026 F3 plan.
// The staff work surfaces and joinery are estimates. Keep two clear
// monitored lanes between the Welcome Desk and north-south service run.
function welcomeHall(T,group,put){
 const canvas=document.createElement('canvas');
 canvas.width=256;canvas.height=256;
 const pen=canvas.getContext('2d');
 pen.fillStyle='#c69365';pen.fillRect(0,0,256,256);
 for(let j=0;j<320;j++){
  pen.strokeStyle=j%3?'rgba(92,43,16,.12)':'rgba(255,232,177,.26)';
  pen.lineWidth=.3+j%4*.23;
  pen.beginPath();
  for(let i=0;i<=32;i++){
   const t=i*Math.PI/16;
   pen.lineTo(j*97%256+Math.sin(t+j)*1.3+Math.cos(t*2+j*.15)*.65,i*8);
  }
  pen.stroke();
 }
 const grain=new T.CanvasTexture(canvas);
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.colorSpace=T.SRGBColorSpace;
 grain.repeat.set(1.7,1);
 const oak=new T.MeshStandardMaterial({map:grain,roughness:.56});
 const rim=new T.MeshStandardMaterial({color:0x958776,roughness:.41});
 const black=0x29292b;
 function desk(x,z,w,d,h){
  put('counterBounds',x,h/2,z,w,h,d,black,'limit');
  put('plinth',x,.05,z,w-.19,.1,d-.19,0x75503b);
  for(const top of [false,true]){
   const a=w/2-(top?0:.025),b=d/2-(top?0:.025),r=.16;
   const shape=new T.Shape();
   shape.moveTo(-a+r,-b);shape.lineTo(a-r,-b);
   shape.quadraticCurveTo(a,-b,a,-b+r);shape.lineTo(a,b-r);
   shape.quadraticCurveTo(a,b,a-r,b);shape.lineTo(-a+r,b);
   shape.quadraticCurveTo(-a,b,-a,b-r);shape.lineTo(-a,-b+r);
   shape.quadraticCurveTo(-a,-b,-a+r,-b);
   const geo=new T.ExtrudeGeometry(shape,{depth:top ? .055 : h-.145,bevelEnabled:false,curveSegments:6});
   const mesh=new T.Mesh(geo,top?rim:oak);
   mesh.rotation.x=-Math.PI/2;mesh.position.set(x,top?h-.055:.09,z);
   mesh.name=top?'Honed counter edge':'Oak veneer';
   group.add(mesh);
  }
 }
 desk(10.55,-9.2,2.25,1.12,.89);
 desk(6.65,-14,1.15,6.3,.94);
 for(const [x,z,h,side] of [[11.13,-9.21,.89,false],[6.68,-11.72,.94,true],[6.68,-14.15,.94,true],[6.68,-16.32,.94,true]]){
  const part=(id,u,y,v,w,H,d,c)=>put(id,x+(side?v:u),h+y,z+(side?-u:v),side?d:w,H,side?w:d,c);
  part('stand',0,.018,0,.32,.036,.25,0xddd9d0);
  part('neck',0,.17,0,.084,.32,.06,0xb1ada4);
  part('monitor',0,.363,0,.55,.328,.054,black);
  part('screen',0,.363,-.029,.51,.29,.008,0x42566a);
  part('keyboard',0,.014,-.32,.412,.028,.153,0x474345);
 }
 // Open security portals. The black uprights frame two walkable lanes.
 for(const x of [7.11,8.25,9.39]){
  put('gateFoot',x,.21,-9.38,.103,.42,.46,black,'solid');
  for(const z of [-9.565,-9.195])put('gate',x,1.08,z,.064,1.55,.08,black,'solid');
  for(const y of [.72,1.825])put('crosspiece',x,y,-9.38,.072,.08,.46,black);
 }
 for(let i=0;i<54;i++)put('oakBatten',5.66,1.72,-3.25-i*.083,.07,3.44,.071,
  [0xc59465,0xc69872,0xd6a57b,0xbf8e67][i%4]);
 const letters=document.createElement('canvas');letters.width=768;letters.height=96;
 const p=letters.getContext('2d');
 p.fillStyle='#403c38';p.font='52px sans-serif';p.textAlign='center';
 p.fillText('MOFFITT LIBRARY',384,66);
 const label=new T.CanvasTexture(letters);label.colorSpace=T.SRGBColorSpace;
 const name=new T.Mesh(new T.PlaneGeometry(3.5,.4375),
  new T.MeshStandardMaterial({map:label,alphaTest:.4,roughness:.6}));
 name.position.set(5.701,1.84,-5.45);name.rotation.y=Math.PI/2;
 group.add(name);
 put('beam',10.7,3.56,-7.76,10.7,.56,.44,0xbeb4a5);
 for(const x of [5.56,15.84])put('pier',x,1.67,-7.76,.46,3.34,.46,0xbcb3a7,'solid');
 for(const x of [6.86,9.32,11.78])for(const [z,d] of [[-3.89,6.8],[-10.98,5.58]]){
  put('lightReveal',x,3.794,z,.132,.07,d+.075,0x756e65);
  put('lineLight',x,3.75,z,.09,.024,d,0xfff2dc,'emitter');
 }
}
return moffittLevels;
}

// The existing wing table invokes this once when loaded.
export function moffittCafeRows(){
 return [["approach/passage",-3.5,-0.09,-1.6,12,0.18,3.2,8420983,"walk",false,0,0,""],
["approach/room.slate",-7,-0.09,-6.6,5,0.18,6.8,7697524,"walk",false,0,0,""],
["approach/soffit",-3.5,3.42,-1.6,12,0.42,3.2,11972256,"trim",false,0,0,""],
["approach/east limit",2.5,1.6,-1.6,0.16,3.2,3.2,11972256,"solid",false,0,0,""],
["approach/service limit",-1,1.6,-3.2,7,3.2,0.15,11972256,"solid",false,0,0,""],
["approach/room.end",-7,1.6,-10,5,3.2,0.14,3158584,"solid",false,0,0,""],
["approach/room.east",-4.5,1.6,-6.6,0.15,3.2,6.8,3158584,"solid",false,0,0,""],
["approach/room.west",-9.5,1.6,-1.6,0.15,3.2,3.2,11972256,"solid",false,0,0,""],
["approach/room.sill",-9.5,0.32,-6.6,0.16,0.64,6.8,11972256,"solid",false,0,0,""],
["approach/room.shade",-9.5,2.69,-6.6,0.15,1.02,6.8,3158584,"solid",false,0,0,""],
["approach/room.daylight",-9.5,1.41,-6.6,0.05,1.54,6.8,10929867,"solid",true,0,0,""],
["approach/room.ceiling",-7,3.3,-6.6,5,0.2,6.8,3158584,"trim",false,0,0,""],
["approach/room.lightwell",-7,3.18,-6.6,1.75,0.04,6.8,16774622,"trim",false,0,0,""],
["approach/room.post-8.2",-9.5,1.4,-8.2,0.13,1.6,0.09,3158584,"solid",false,0,0,""],
["approach/room.post-6.6",-9.5,1.4,-6.6,0.13,1.6,0.09,3158584,"solid",false,0,0,""],
["approach/room.post-5",-9.5,1.4,-5,0.13,1.6,0.09,3158584,"solid",false,0,0,""],
["approach/room.window top",-8.52,0.75,-4.65,0.92,0.055,0.82,14465155,"solid",false,0,0,""],
["approach/room.window foot",-8.52,0.36,-4.65,0.16,0.72,0.16,3158584,"solid",false,0,0,""],
["approach/room.window-1 seat",-8.52,0.45,-5.34,0.46,0.05,0.43,14465155,"solid",false,0,0,""],
["approach/room.window-1 back",-8.52,0.73,-5.54,0.44,0.33,0.045,14465155,"solid",false,0,0,""],
["approach/room.window-1 leg-1",-8.7,0.22,-5.36,0.035,0.44,0.35,3158584,"solid",false,0,0,""],
["approach/room.window-1 leg1",-8.34,0.22,-5.36,0.035,0.44,0.35,3158584,"solid",false,0,0,""],
["approach/room.window1 seat",-8.52,0.45,-3.9600000000000004,0.46,0.05,0.43,14465155,"solid",false,0,0,""],
["approach/room.window1 back",-8.52,0.73,-3.7600000000000002,0.44,0.33,0.045,14465155,"solid",false,0,0,""],
["approach/room.window1 leg-1",-8.7,0.22,-3.9400000000000004,0.035,0.44,0.35,3158584,"solid",false,0,0,""],
["approach/room.window1 leg1",-8.34,0.22,-3.9400000000000004,0.035,0.44,0.35,3158584,"solid",false,0,0,""],
["approach/room.rear top",-8.52,0.75,-7.65,0.92,0.055,0.82,14465155,"solid",false,0,0,""],
["approach/room.rear foot",-8.52,0.36,-7.65,0.16,0.72,0.16,3158584,"solid",false,0,0,""],
["approach/room.rear-1 seat",-8.52,0.45,-8.34,0.46,0.05,0.43,14465155,"solid",false,0,0,""],
["approach/room.rear-1 back",-8.52,0.73,-8.540000000000001,0.44,0.33,0.045,14465155,"solid",false,0,0,""],
["approach/room.rear-1 leg-1",-8.7,0.22,-8.36,0.035,0.44,0.35,3158584,"solid",false,0,0,""],
["approach/room.rear-1 leg1",-8.34,0.22,-8.36,0.035,0.44,0.35,3158584,"solid",false,0,0,""],
["approach/room.rear1 seat",-8.52,0.45,-6.960000000000001,0.46,0.05,0.43,14465155,"solid",false,0,0,""],
["approach/room.rear1 back",-8.52,0.73,-6.760000000000001,0.44,0.33,0.045,14465155,"solid",false,0,0,""],
["approach/room.rear1 leg-1",-8.7,0.22,-6.94,0.035,0.44,0.35,3158584,"solid",false,0,0,""],
["approach/room.rear1 leg1",-8.34,0.22,-6.94,0.035,0.44,0.35,3158584,"solid",false,0,0,""],
["approach/room.archive top",-5.53,0.75,-6.35,0.92,0.055,0.82,14465155,"solid",false,0,0,""],
["approach/room.archive foot",-5.53,0.36,-6.35,0.16,0.72,0.16,3158584,"solid",false,0,0,""],
["approach/room.archive-1 seat",-5.53,0.45,-7.039999999999999,0.46,0.05,0.43,14465155,"solid",false,0,0,""],
["approach/room.archive-1 back",-5.53,0.73,-7.239999999999999,0.44,0.33,0.045,14465155,"solid",false,0,0,""],
["approach/room.archive-1 leg-1",-5.71,0.22,-7.06,0.035,0.44,0.35,3158584,"solid",false,0,0,""],
["approach/room.archive-1 leg1",-5.3500000000000005,0.22,-7.06,0.035,0.44,0.35,3158584,"solid",false,0,0,""],
["approach/room.archive1 seat",-5.53,0.45,-5.66,0.46,0.05,0.43,14465155,"solid",false,0,0,""],
["approach/room.archive1 back",-5.53,0.73,-5.46,0.44,0.33,0.045,14465155,"solid",false,0,0,""],
["approach/room.archive1 leg-1",-5.71,0.22,-5.64,0.035,0.44,0.35,3158584,"solid",false,0,0,""],
["approach/room.archive1 leg1",-5.3500000000000005,0.22,-5.64,0.035,0.44,0.35,3158584,"solid",false,0,0,""],
["cafe/beam0",-7,3.09,-4,1.8,0.04,0.09,"#fce9ad","solid",false,0,0,""],
["cafe/beam1",-7,3.09,-5.3,1.8,0.04,0.09,"#fce9ad","solid",false,0,0,""],
["cafe/beam2",-7,3.09,-6.6,1.8,0.04,0.09,"#fce9ad","solid",false,0,0,""],
["cafe/beam3",-7,3.09,-7.9,1.8,0.04,0.09,"#fce9ad","solid",false,0,0,""],
["cafe/beam4",-7,3.09,-9.2,1.8,0.04,0.09,"#fce9ad","solid",false,0,0,""],
["detail/slat0",-8.8,1.6,-9.89,0.16,2.87,0.062,"#6c6057","solid",false,0,0,""],
["detail/slat1",-8.440000000000001,1.6,-9.89,0.16,2.87,0.062,"#5b5042","solid",false,0,0,""],
["detail/slat2",-8.08,1.6,-9.89,0.16,2.87,0.062,"#6c6057","solid",false,0,0,""],
["detail/slat3",-7.720000000000001,1.6,-9.89,0.16,2.87,0.062,"#5b5042","solid",false,0,0,""],
["detail/slat4",-7.360000000000001,1.6,-9.89,0.16,2.87,0.062,"#6c6057","solid",false,0,0,""],
["detail/slat5",-7.000000000000001,1.6,-9.89,0.16,2.87,0.062,"#5b5042","solid",false,0,0,""],
["detail/slat6",-6.640000000000001,1.6,-9.89,0.16,2.87,0.062,"#6c6057","solid",false,0,0,""],
["detail/slat7",-6.280000000000001,1.6,-9.89,0.16,2.87,0.062,"#5b5042","solid",false,0,0,""],
["detail/slat8",-5.920000000000001,1.6,-9.89,0.16,2.87,0.062,"#6c6057","solid",false,0,0,""],
["detail/slat9",-5.5600000000000005,1.6,-9.89,0.16,2.87,0.062,"#5b5042","solid",false,0,0,""],
["detail/slat10",-5.200000000000001,1.6,-9.89,0.16,2.87,0.062,"#6c6057","solid",false,0,0,""]];
}

// F3 cafe. The shell cuts and glazes the west elevation once. The room
// supplies seating and the physical perimeter stop lives in moffittLevels.
export function moffittCafe(rows){
 const parts=[];
 const west=-15.21,shift=west+9.5;
 for(const raw of rows){
  const a=raw.slice(),id=a[0];
  if(id==='approach/room.west'||id==='approach/east limit'||/^approach\/room\.(daylight|sill|shade|post)/.test(id))continue;
  if(/^approach\/room\.(slate|end|ceiling)$/.test(id)){
   a[1]+=shift/2;a[4]-=shift;
  }else if(/^approach\/room\.(window|rear)/.test(id))a[1]+=shift;
  else if(id==='approach/room.lightwell'||id.startsWith('cafe/beam'))a[1]=-9.75;
  parts.push(a);
 }
 // No walk-through from the seating into the adjacent copy centre.
 parts.push(['cafe/return',-12.355,1.6,-3.2,5.71,3.2,.15,0xb9ac95,'solid']);
 for(const x of [-12.28,-7.19])for(const z of [-4.65,-7.65]){
  parts.push(['cafe/spot/'+x+'/'+z,x,3.14,z,.18,.06,.18,0xffecd8,'emitter']);
 }
 for(const z of [-4.65,-7.65]){
  for(const raw of rows){
   if(!raw[0].startsWith('approach/room.window'))continue;
   const a=raw.slice();
   a[0]='centre/'+z+'/'+a[0];a[1]+=-11.1+8.52;a[3]+=z+4.65;
   parts.push(a);
  }
 }
 return {parts};
}


 // One active task light follows the nearest actual diffuser. The shader
 // supplies the remaining low-cost room spill. No shadow maps per fixture.
export function moffittLight(group,T,parts,moffitt){
  const lights=parts.filter(row=>row[8]==='emitter'&&!row[0].startsWith('press/'))
   .map(([id,x,y,z])=>({id,x,y,z,floorId:String(3+Math.floor(y/survey.rise)),kind:'panel',
    color:0xffeed5,control:'room',groupId:'moffitt',lightSource:true}));
  Object.assign(group.userData,{lights,revision:'moffitt-8'});
  const light=new T.PointLight(0xffeed5,0,5.5,2);
  light.userData={lightSource:true,glass:false,detailTier:1};
  group.add(light);
  const tick=moffitt.track;
  moffitt.track=(u,v,y,inside)=>{
   tick(u,v,y,inside);
   const local=y-group.position.y;
   let current=null,best=42;
   if(inside)for(const lamp of lights){
    const h=lamp.y-local;
    if(h<1.8||h>3.94)continue;
    const distance=(lamp.x+v)**2+(lamp.z-u)**2;
    if(distance<best){best=distance;current=lamp}
   }
   if(current){
    light.position.set(current.x,current.y-.08,current.z);
    light.userData.id=current.id;
   }
   light.intensity=current?9*Math.max(0,1-best/42):0;
  };
 }

export const moffittSpill=`
   float storey=clamp(floor((a.y+.01)/4.04),-2.,2.);
   vec3 strip=vec3(clamp(floor((a.x+10.)/8.+.5),0.,storey<0.?3.:6.)*8.-10.,storey*4.04+3.55,
    clamp(floor((-a.z-5.)/8.+.5),0.,storey<0.?3.:4.)*(-8.)-5.)-a;
   strip.x-=clamp(strip.x,-1.45,1.45);
   vec3 ray=vec3(-9.75,3.09,-4.-1.3*clamp(floor((-a.z-4.)/1.3+.5),0.,4.))-a;
   vec3 sideLamp=vec3(a.x< -9.75?-12.28:-7.19,3.14,a.z< -6.15?-7.65:-4.65)-a;
   float lux=(1./(1.+.22*dot(ray,ray))+.55/(1.+.39*dot(sideLamp,sideLamp)))*smoothstep(3.1,3.6,-a.z);
   lux*=step(abs(storey),.1);
   lux+=1.55*smoothstep(.0,.42,strip.y)/(1.+.16*dot(strip,strip));
   ray.y=max(ray.y,strip.y);
   `;
export const moffittSign=[['←   FREE SPEECH MOVEMENT CAFÉ',-2.95,2.13,-3.107,0,2.85]];
