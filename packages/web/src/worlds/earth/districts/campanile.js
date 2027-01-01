import * as T from 'three';
import {lincolnBust} from './campanileLincoln.js';
import {miniature} from './miniatures.js';
import {towerFit} from '../regions/us/berkeley/campusVisitFit.js';
import {box as solid,round} from '../../../mechanics/climb/solids.js';

export const campanileStone={granite:'#d6d2c9',light:'#e7e2d8'};

// The real bronze numerals sit on the granite itself. Only the figures and
// hands need a texture, shared across all four 17-foot dials. No timer runs
// while the tower isn't being drawn.
function clocks(parent,faces){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const clock=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hourCycle:'h23',hour:'2-digit',minute:'2-digit'});
  let stamp=-1;
  function refresh(){
    const now=Date.now(),minute=Math.floor(now/60000);
    if(stamp===minute)return;
    stamp=minute;
    const [hr,min]=clock.format(now).split(':').map(Number);
    ctx.setTransform(1,0,0,1,128,128);ctx.clearRect(-128,-128,256,256);
    ctx.fillStyle='#343227';ctx.font='bold 24px Georgia, serif';
    ctx.textAlign='center';ctx.textBaseline='middle';
    for(const numeral of ['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']){
      ctx.fillText(numeral,0,-113,46);
      ctx.rotate(Math.PI/6);
    }
    function hand(angle,length,width){
      ctx.save();ctx.rotate(angle*2*Math.PI);
      ctx.fillStyle='#12413d';ctx.beginPath();
      ctx.moveTo(-width*.68,26);ctx.lineTo(-width,-length*.79);
      ctx.lineTo(-width*1.39,-length*.86);ctx.lineTo(0,-length);
      ctx.lineTo(width*1.39,-length*.86);ctx.lineTo(width,-length*.79);
      ctx.lineTo(width*.68,26);ctx.closePath();ctx.fill();
      ctx.beginPath();ctx.arc(0,25,width*1.65,0,Math.PI*2);ctx.fill();ctx.restore();
    }
    hand((hr+min/60)/12,82,6);hand(min/60,117,4);
    ctx.beginPath();ctx.arc(0,0,9,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#a8aa7c';ctx.beginPath();ctx.arc(0,0,3,0,Math.PI*2);ctx.fill();
    map.needsUpdate=true;
  }
  const pos=[],uv=[],index=[],r=17*.3048*.5;
  for(const point of faces){
    const i=pos.length/3;
    for(const [x,y] of [[0,0],[1,0],[1,1],[0,1]]){
      pos.push(...point((2*x-1)*r,56+(2*y-1)*r,.065));uv.push(x,y);
    }
    index.push(i,i+1,i+2,i,i+2,i+3);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);
  const material=new T.MeshBasicMaterial({map,alphaTest:.18});
  const mesh=new T.Mesh(geo,material);mesh.name='Sather Tower · Pacific time';
  refresh();mesh.onBeforeRender=refresh;parent.add(mesh);
  geo.addEventListener('dispose',()=>{material.dispose();map.dispose()});
}

// Fit the four planes to the survey. One side of the mapped rectangle is
// split at several collinear points, so it cannot be treated as seven bays.
function footprint(rim){
  let largest=0,yaw=0;
  for(let i=0;i<rim.length;i++){
    const [x,z]=rim[i],[u,v]=rim[(i+1)%rim.length],d=(x-u)**2+(z-v)**2;
    if(d>largest){largest=d;yaw=Math.atan2(z-v,u-x)}
  }
  // Keep +Z toward the Lincoln bust even if the longest survey edge
  // reverses or the ordering changes. The visitor path ends on the north
  // face at OSM 3166077062. Do not infer this entrance from road frontage.
  yaw-=Math.round(yaw/(Math.PI/2))*Math.PI/2;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const xs=rim.map(([u,v])=>u*c-v*s),zs=rim.map(([u,v])=>u*s+v*c);
  const w=(Math.max(...xs)-Math.min(...xs))/2,d=(Math.max(...zs)-Math.min(...zs))/2;
  const a=Math.min(...xs)+w,b=Math.min(...zs)+d;
  return {x:a*c+b*s,z:b*c-a*s,w,d,yaw,c,s};
}

// Keep the bells and carved details high above the street in a single
// frustum-cullable batch. Share vertices within each planar quad only:
// adjacent stone and bronze faces retain their sharp edges.
function crownDetails(parent,material,faceColors,compactGraphics){
  const positions=[],colors=[],indices=[],color=new T.Color();
  function quad(a,b,c,d,tint){
    const i=positions.length/3;
    positions.push(...a,...b,...c,...d);
    color.set(tint);
    for(let j=0;j<4;j++)colors.push(color.r,color.g,color.b);
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  function finish(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',faceColors(colors));
    geo.setAttribute('roofFace',new T.BufferAttribute(new Uint8Array(positions.length/3),1));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    if(compactGraphics){
      const normals=geo.attributes.normal.array,packed=new Int16Array(normals.length);
      for(let i=0;i<packed.length;i++)packed[i]=Math.round(normals[i]*32767);
      geo.setAttribute('normal',new T.BufferAttribute(packed,3,true));
    }
    geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,material);
    mesh.name='Sather Tower · belfry details';
    mesh.castShadow=mesh.receiveShadow=true;
    parent.add(mesh);
  }
  return {quad,finish};
}

// The 61 bells use one indexed surface batch shared with the visitor stairs.
// The large mouths are readable from below, the treble ranks use fewer
// sides. Color bands model the dark throat, polished lip and green patina.
function carillon({box,rod,bead,surface}){
  const beam=0x975937,strap=0x5e3725,edge=0xc28658;
  function cast(x,z,h,r,n,variant){
    const shade=variant%3===0?0x54756b:variant%3===1?0x466560:0x625f4f;
    const wall=n>10?[
      [.05,1.39,strap],[.36,1.39,shade],[.54,1.23,shade],[.57,1.15,0x91a28b],
      [.57,1.09,shade],[.65,.53,shade],[.74,.32,0x6c8a7a],[.91,.14,shade],
      [1,.058,0x91a48e],[1,0,0xaab5a1],[.952,-.017,0x998763],[.89,.065,0x3a4741],
      [.71,.22,0x2d3835],[.54,.53,0x202823],[.45,1.03,0x131b19],[.08,1.21,0x171713]
    ]:[[.04,1.28,strap],[.5,1.19,shade],[.62,.37,shade],[1,.07,0x80a196],
      [1,0,0x99805a],[.9,0,0x393a30],[.3,.78,0x151d19],[.05,.85,0x171815]];
    surface(n,wall.length-1,(u,v)=>{
      const [a,b,col]=wall[Math.round(v*(wall.length-1))];
      const angle=-u*2*Math.PI;
      return [x+r*a*Math.cos(angle),h+r*b,z+r*a*Math.sin(angle),col];
    });
    rod(0x653b24,[x,h+r*1.36,z],[x,h-r*.21,z],.042*r);
    bead(0x985431,x,h-r*.127,z,r*.122,r*.137,r*.122);
    if(n>10){
      box(strap,x,h+r*1.42,z,.57*r,.11,.44*r);
      rod(0x966145,[x,h-.11*r,z],[x,h-.28*r,z],r*.033);
      for(const s of [-1,1]){
        box(edge,x+s*.2*r,h+1.46*r,z,.059,.23,.24*r);
        rod(0x413b34,[x,h-.15*r,z],[x*.64,64.25,z*.64],.009);
      }
    }
  }
  for(let side=0;side<4;side++){
    const c=Math.cos(side*Math.PI/2),s=Math.sin(side*Math.PI/2);
    const p=(a,y,b)=>[a*c+b*s,y,b*c-a*s];
    const bar=(a,y,b,w,h,d,col)=>box(col,...p(a,y,b),w,h,d,0,side*Math.PI/2);
    for(const j of [-1,1]){
      bar(1.54*j,66.02,2.21,.16,3.58,.23,beam);
      bar(1.54*j,64.32,2.21,.245,.18,.312,strap);
      rod(beam,p(j*1.5,64.46,2.2),p(j*1.5,65.88,3.49),.089);
      bar(j*1.55,66.02,2.98,.18,.18,1.57,beam);
      for(const y of [65.9,67.39]){
        bar(j*1.55,y,3.54,.225,.19,.11,strap);
        bead(edge,...p(j*1.55,y,3.61),.042);
      }
    }
    bar(0,67.56,3.46,6.82,.22,.25,beam);
    bar(0,65.94,3.39,5.99,.19,.21,beam);
    bar(0,64.31,2.21,3.24,.14,.27,beam);
    bar(0,64.23,2.21,3.32,.054,.34,edge);
    // Three bass bells and two smaller bells on each face.
    for(let i=-1;i<=1;i++){
      const radius=i===0?(side%2?.91:1.04):.59;
      const [x,,z]=p(i*2.18,0,3.25);
      cast(x,z,65.85-1.44*radius,radius,i?14:20,side+2*i);
    }
    for(const i of [-1,1]){
      const [x,,z]=p(i*1.04,0,3.43);
      cast(x,z,66.71,.51,12,side);
    }
  }
  // Four rows of eight treble bells and a central row of nine.
  for(let i=-2;i<=2;i++){
    const count=i?8:9;
    const z=i*.835;
    box(beam,0,67.43,z,5.82,.13,.126);
    for(let j=0;j<count;j++){
      const x=(j-(count-1)/2)*.615,r=.281-i*.021-j*.012;
      cast(x,z,67.37-1.35*r,r,7,j);
      rod(0x654a35,[x,67.27-1.52*r,z],[x*.26,64.26,z*.31],.009);
    }
  }
}

// Inferred display fit only. The cabinet is closed to visitors.
function playingCabin(kit,parent,piece,x,y,z,yaw){
  const [u,v,w,d]=towerFit.playingCabin;
  const base=towerFit.deck,h=2.32,frame=0x293235,oak=0x996039;
  const block=(color,a,b,c,width,height,depth)=>
    kit.box(color,u+a,base+b,v+c,width,height,depth);
  piece(u,v,w,d,base,base+h);
  for(const sign of [-1,1]){
    for(const side of [-1,1])
      block(frame,sign*(w/2-.03),h/2,side*(d/2-.03),.06,h,.06);
    block(frame,sign*(w/2-.02),h/2,0,.04,h,.035);
    for(const t of [-.76,.76])
      block(frame,t,h/2,sign*(d/2-.02),.035,h,.04);
  }
  block(frame,0,.035,0,w,.07,d);
  block(frame,0,h-.045,0,w,.09,d);
  // Transparent shell. Opaque trim, instrument and seat stay batched.
  const glass=new T.Mesh(new T.BoxGeometry(w-.04,h-.16,d-.04),
    new T.MeshStandardMaterial({color:0xd9ecee,roughness:.17,transparent:true,
      opacity:.16,depthWrite:false,side:T.DoubleSide}));
  glass.name='sather-cabin-r1.glazing';
  glass.userData={glass:true,lightSource:false,estimated:true};
  glass.rotation.y=yaw;
  glass.position.set(u,base+.07+(h-.16)/2,v).applyAxisAngle(new T.Vector3(0,1,0),yaw);
  glass.position.add(new T.Vector3(x,y,z));
  parent.add(glass);
  for(const sign of [-1,1]){
    block(oak,sign*.86,.66,.43,.095,1.18,.48);
    block(oak,sign*.48,.32,-.31,.085,.5,.27);
  }
  block(0x563721,0,.59,-.31,1.17,.1,.31);
  block(oak,0,1.18,.54,1.81,.35,.16);
  block(0x513724,0,1.39,.56,1.84,.07,.24);
  // Five octaves plus top C. Pedal compass is illustrative.
  for(let i=0,n=0;i<=60;i++){
    const raised=[1,3,6,8,10].includes(i%12);
    const a=(n-17.5-(raised ? .5:0))*.043;
    if(!raised)n++;
    const b=raised?1.18:1.055;
    kit.rod(raised?0x754328:0xe1b778,[u+a,base+b,v+(raised ? .19:.065)],
      [u+a,base+b,v+.48],.013);
    if(i<25)block(raised?0x603822:0xc99358,a*1.55+.70,raised ? .225:.16,
      raised ? .31:.2,.042,.055,raised ? .28:.5);
  }
}

// Public ascent from the top elevator stop. The stair count and the
// observation level are fixed. Tread dimensions and turn are reconstructed.
// Two continuous contact planes avoid camera bob at every riser.
function observationStairs(parent,store,offset,point,yaw,w,d){
  const kit=miniature(),{box:slab,rod}=kit;
  const {landing,mid,opening,lip,half,end,turn,cabX,cabZ}=towerFit;
  const [x,y,z]=point(0,0,0);
  const floor=offset.y+y;
  const piece=(u,v,width,depth,lo,hi,extra)=>{
    const [a,,b]=point(u,0,v);
    store.add(solid(offset.x+a,offset.z+b,width/2,depth/2,yaw,floor+lo,floor+hi,'smooth',{noGrip:true,...extra}));
  };
  // Cap the lift and switchback below the viewing deck. Above it only
  // the visible guardrails border the opening. The return landing has
  // 2.95 m headroom and the last covered tread still has over 2.4 m.
  const rail=0x415354,gold=0xe0af65;
  const trim=0xf4efdf,stone=0xd7d2c3,tile=0x9d5640,grout=0xc38a74;
  piece(0,0,2*w+.24,2*d+.24,-Infinity,landing,{noGrip:false,kind:'wall'});
  // Leave a real opening through the landing for the moving cab. The
  // continuous contact at this height also supports the closed lift stop
  // when the lobby detail has streamed out.
  const clear=1.035;
  function tileStrip(left,right,a,b){
    slab(tile,(left+right)/2,landing-.08,(a+b)/2,right-left,.16,b-a);
  }
  tileStrip(-w,w,-d,cabZ-clear);
  tileStrip(-w,w,cabZ+clear,d);
  tileStrip(-w,cabX-clear,cabZ-clear,cabZ+clear);
  tileStrip(cabX+clear,w,cabZ-clear,cabZ+clear);
  // The lift opens onto the first flight. Leave the lower storage floors closed.
  slab(0x395152,-1,landing+1.41,4.57,2.05,2.82,.07);
  for(const s of [-1,1]){
    slab(0x778987,-1+s*.44,landing+1.28,4.514,.853,2.56,.03);
    slab(trim,s*(half+.09),57.66,0,.18,6.44,9.16);
    slab(0x48706a,s*(half-.012),56.2,0,.035,3.34,9);
    slab(gold,s*(half-.036),57.86,0,.035,.042,9);
    piece(s*(half+.12),0,.24,9.25,landing,61);
    // The existing arcade grilles are solid to walkers, transparent to the view.
    piece(s*(w-.18),0,.36,d*2,61,68);
    piece(0,s*(d-.18),w*2,.36,61,68);
  }
  slab(stone,0,57.62,4.67,4.32,6.52,.25);
  slab(stone,0,59.30,-4.43,4.32,3.16,.22);
  piece(0,4.65,4.25,.3,landing,61);
  piece(0,-4.43,4.25,.22,mid,61);
  piece(0,0,.13,5.12,landing,61.07);
  piece(1.03,3.57,2.05,2.12,landing,61);
  slab(0x6c847b,.045,57.68,3.56,.14,6.54,2.19);
  // Frame a real opening over the flight, rather than a sealed shaft.
  function plate(u,v,width,depth){
    piece(u,v,width,depth,60.72,61);
    slab(tile,u,60.86,v,width,.28,depth);
    slab(trim,u,60.71,v,width,.04,depth);
    for(let i=.42;i<width;i+=.42)slab(grout,u-width/2+i,61.003,v,.013,.006,depth);
    for(let j=.42;j<depth;j+=.42)slab(grout,u,61.003,v-depth/2+j,width,.006,.013);
  }
  for(const s of [-1,1])plate(s*(opening+w)/2,0,w-opening,2*d);
  plate(0,(d+end)/2,opening*2,d-end);
  plate(0,(lip-d)/2,opening*2,d+lip);
  piece(0,-(end+turn)/2,half*2,turn-end,landing,mid);
  slab(tile,0,mid-.13,-(end+turn)/2,half*2,.26,turn-end);
  slab(stone,0,56.08,0,.13,3.4,5.05);
  // A brass return arrow on the landing and contrasting tread edges.
  const sign=mid+1.48;
  slab(rail,0,sign,-4.299,2.14,.7,.06);
  slab(gold,0,sign,-4.25,1.38,.083,.04);
  for(const s of [-1,1])slab(gold,.6,sign+.096*s,-4.24,.355,.074,.05,0,0,-s*.68);
  // Show the other direction on the back flight as well.
  const back=mid+1.48;
  slab(rail,1.37,back,-4.299,.44,.7,.06);
  slab(gold,1.37,back,-4.25,.05,.39,.04);
  for(const side of [-1,1])slab(gold,1.37+side*.063,back+.136,-4.24,.174,.051,.04,0,0,-side*.79);
  for(const side of [-1,1]){
    const base=side<0?landing:mid;
    const x=side*1.03;
    const route=(f,h=0)=>[x,base+3.23*f+h,side*(2*f-1)*end];
    const pos=point(x,0,0);
    const c=Math.cos(yaw),s=Math.sin(yaw);
    piece(x,0,2.04,end*2,landing-.2,base+3.23,{sampleTop:(a,b)=>{
      const v=(a-offset.x-pos[0])*s+(b-offset.z-pos[2])*c;
      return floor+base+3.23*Math.min(1,Math.max(0,.5+side*v/(2*end)));
    }});
    for(let j=0;j<19;j++){
      const [,h,v]=route((j+.5)/19);
      slab(j%2?0xdad4c9:0xddd8cd,x,h-.067,v,2.03,.223,.264);
      slab(0x8d7352,x,h+.045,v-side*.107,2.03,.013,.04);
      if(j%2===0){
        rod(rail,[x-side*.96,h,v],[x-side*.96,h+.93,v],.023);
        // The outer handrail now follows the inset edge of the deck.
        // A free-standing post avoids brackets protruding through the tile.
        rod(rail,[side*opening,h,v],[side*opening,h+.86,v],.023);
      }
    }
    for(const edge of [-side*.935,side*(opening-1.03)]){
      const endAt=(t,h)=>{const [a,b,c]=route(t,h);return [a+edge,b,c]};
      rod(rail,endAt(0,.86),endAt(1,.86),.048);
      rod(gold,endAt(0,.91),endAt(1,.91),.028);
    }
    // Light inserts in the upper wall reveal the turn from the elevator.
    for(let i=-1;i<=1;i++)slab(0xffefb6,side*1.996,59.73,i*2.8,.094,.22,.7);
  }
  function guard(x,z,u,v){
    piece((x+u)/2,(z+v)/2,Math.abs(x-u)+.104,Math.abs(z-v)+.104,60.96,62.072);
    for(let i=0;i<=8;i++){
      const a=x+(u-x)*i/8,b=z+(v-z)*i/8;
      rod(rail,[a,61,b],[a,62.02,b],.03);
    }
    for(const h of [61.21,61.47,61.72,62.02])
      rod(h>62?gold:rail,[x,h,z],[u,h,v],h>62?.052:.025);
  }
  for(const s of [-1,1])guard(s*opening,lip,s*opening,end);
  guard(-opening,lip,opening,lip);
  guard(-opening,end,0,end);
  carillon(kit);
  playingCabin(kit,parent,piece,x,y,z,yaw);
  const mesh=kit.mesh(parent);
  mesh.name='Sather Tower · elevator landing, 38 stairs and carillon';
  // Keep the shared kit’s lit vertex colours and World’s day/night exposure.
  mesh.position.set(x,y,z);
  mesh.rotation.y=yaw;
  const [a,,b]=point(cabX,0,cabZ);
  return {x:a,z:b,y:y+landing,yaw:yaw+Math.PI,base:y,cx:x,cz:z};
}

// Keep the modeled pair on the tower for the entire visit. The pilot
// supplies eased travel in either direction. No animation clock in the lobby.
// This is the existing artistic treatment, not a survey of the modern door.
function northLeaves(parent,door,offset,store,patina){
  const {x,y,z,normal}=door,nx=Math.sin(normal),nz=Math.cos(normal);
  const contacts=[],leaves=[];
  const hinge=1.165;
  for(const k of [-1,1]){
    const kit=miniature(),cx=-k*.565,pull=k*(.18-hinge);
    // Fit the original three reliefs below the fixed 2.76 m head.
    // Leave the iron surround, fanlight and stone reveals in the wall.
    kit.box(patina,cx,1.38,0,1.13,2.72,.08);
    kit.box('#34383d',-k*1.144,1.38,0,.028,2.72,.065);
    for(const h of [.53,1.45,2.35]){
      kit.box('#283d42',cx,h,.05,.85,.76,.055);
      kit.box('#456261',cx,h,.085,.73,.63,.044);
    }
    kit.box('#ccad72',pull,1.36,.16,.07,.52,.12);
    const leaf=kit.mesh(parent);
    leaf.name=door.id+(k<0?'/left':'/right');
    // Independent high-detail fitting. Its entire bounding sphere ends
    // below the fanlight mask, outside the window cut in openThreshold.
    leaf.userData.detailTier=1;
    const px=x+nz*k*hinge+nx*.43,pz=z-nx*k*hinge+nz*.43;
    leaf.position.set(px,y,pz);
    const X=px+offset.x,Z=pz+offset.z,Y=y+offset.y;
    function attach(u,v,w,d,lo,hi){
      const q=solid(X,Z,w/2,d/2,normal,Y+lo,Y+hi,'smooth',
        {noGrip:true,sweepRadius:2.48});
      contacts.push(q);
      return (c,s)=>{
        q.c=c;q.s=s;
        q.x=X+c*u+s*v;
        q.z=Z-s*u+c*v;
      };
    }
    const plate=attach(-k*.579,0,1.158,.08,.02,2.74);
    const relief=attach(cx,.0735,.85,.067,.15,2.73);
    const handle=attach(pull,.16,.07,.12,1.1,1.62);
    leaves.push(t=>{
      const angle=normal+k*t*(88*Math.PI/180);
      leaf.rotation.y=angle;
      const c=Math.cos(angle),s=Math.sin(angle);
      plate(c,s);relief(c,s);handle(c,s);
    });
  }
  function setEntranceProgress(t){
    leaves[0](t);
    leaves[1](t);
  }
  setEntranceProgress(0);
  for(const q of contacts)store.add(q);
  Object.defineProperties(door,{
    setEntranceProgress:{value:setEntranceProgress},
    northContacts:{value:contacts}
  });
}

export function campanile(b,{parent,preview=false,ground,offset,store,stoneFace,box,quad:sharedQuad,material,faceColors,compactGraphics}){
  const crown=material&&faceColors&&crownDetails(parent,material,faceColors,compactGraphics);
  const quad=crown?.quad??sharedQuad;
  const {x,z,w,d,yaw,c,s}=footprint(b.rim[0]),y=b.base;
  const {granite,light}=campanileStone,grey='#c4c0bb',shade='#9c9999';
  const marble='#ecece5',patina='#426463',bronze='#776247',iron='#34383d';
  const deck=towerFit.deck,spire=75,tip=307*.3048;
  const pitch=2.14,r=.84,spring=67.15,archEnd=pitch+r;
  // Use the fitted footprint and foundation, including the stepped hillside.
  // The hall builder moves finished geometry out of this temporary group.
  if(parent&&!preview)parent.userData.installedArt={id:'berkeley-campanile',points:[[x,z,Math.hypot(w,d)+1,y]]};
  const point=(u,h,v)=>[x+u*c+v*s,y+h,z+v*c-u*s];
  const band=(h,t,edge,color)=>{
    if(!store||preview||(h>1&&h<54)||h>61)return box(x,y+h,z,(w+edge)*2,t,(d+edge)*2,yaw,color);
    for(const a of [-1,1]){
      box(...point(a*(w+edge-.37),h,0),.74,t,(d+edge)*2,yaw,color);
      box(...point(0,h,a*(d+edge-.37)),(w+edge-.74)*2,t,.74,yaw,color);
    }
  };
  function collision(u,v,hw,hd,bottom,top,kind='wall',extra){
    if(!store)return;
    const [a,,r]=point(u,0,v);
    store.add(solid(a+offset.x,r+offset.z,hw,hd,yaw,y+offset.y+bottom,y+offset.y+top,kind,extra));
  }
  // Open observation floor between the shaft and the roof. The corner
  // piers and eight round columns leave actual passages between them.
  const stairs=store&&!preview&&observationStairs(parent,store,offset,point,yaw,w,d);
  if(!stairs)collision(0,0,w+.12,d+.12,-Infinity,deck);
  collision(0,0,w+.23,d+.23,67.8,72.45,'roof');
  const faces=[];
  for(let side=0;side<4;side++){
    const angle=yaw+side*Math.PI/2,nx=Math.sin(angle),nz=Math.cos(angle);
    const half=side%2?d:w,depth=side%2?w:d;
    const p=(u,h,r=0)=>[x+nz*u+nx*(depth+r),y+h,z-nx*u+nz*(depth+r)];
    const at=(u,h,r,width,height,thick,color)=>box(...p(u,h,r),width,height,thick,angle,color);
    const wall=(l,r,lo,hi,tint,v=0)=>stoneFace(p(l,hi,v),p(r,hi,v),p(r,lo,v),p(l,lo,v),tint);
    faces.push(p);
    wall(-half,half,-3,deck,granite);
    // Broad corner piers separated from the ashlar by a pair of cut reveals.
    for(const sign of [-1,1]){
      const border=half-3.46;
      wall(sign*3.46,sign*half,.94,59.23,light,.10);
      // Back the stone skin at .10 and return both edges to the shaft.
      at(sign*(half-border/2),30.05,-.002,border,58.32,.20,grey);
      for(const edge of [3.46,half])
        quad(p(sign*edge,.94),p(sign*edge,59.23),p(sign*edge,59.23,.10),p(sign*edge,.94,.10),grey);
      at(sign*3.36,30.05,.05,.085,58.32,.12,shade);
      at(sign*3.24,30.05,.065,.095,58.32,.14,light);
    }
    for(let level=0;level<6;level++){
      const h=10.6+7.93*level;
      at(0,h,.014,.39,1.94,.055,shade);
      at(0,h,.048,.25,1.82,.042,iron);
      at(0,h-.05,.075,.13,1.63,.034,'#637376');
      at(0,h-.98,.09,.52,.105,.22,light);
    }
    const entry=side===2;
    if(entry){
      const [a,,v]=p(0,0),floor=ground(a,v)-y;
      const door={id:'cal-sather-north',side:'North',x:a,z:v,y:y+floor,normal:angle,
        length:2*half,primary:true,stairs,doorType:'unknown',approach:4.65,
        glazing:{distance:d,radius:w,sill:2.47-floor}};
      b.doors.push(door);
      if(stairs)b.entry=door;
      // Patinated paired doors, deep jambs, fanlight and stepped lintel.
      at(0,floor+1.73,.19,2.65,3.6,.4,iron);
      if(stairs){
        door.doorType='hinged';
        northLeaves(parent,door,offset,store,patina);
      }
      for(const k of [-1,1]){
        if(!stairs){
          // Static builder preview has no visitor threshold or physics.
          at(k*.6,floor+1.54,.43,1.13,3.04,.08,patina);
          for(const h of [.53,1.54,2.54]){
            at(k*.6,floor+h,.48,.85,.76,.055,'#283d42');
            at(k*.6,floor+h,.515,.73,.63,.044,'#456261');
          }
          at(k*.18,floor+1.36,.59,.07,.52,.12,'#ccad72');
        }
        at(k*1.55,floor+1.86,.23,.46,3.8,.6,light);
        at(k*1.55,floor+.34,.3,.61,.68,.72,grey);
        at(k*1.55,floor+3.58,.31,.65,.29,.72,granite);
      }
      at(0,floor+3.27,.405,2.22,.26,.05,'#987953');
      for(const [h,width,t,col] of [[3.78,3.83,.22,shade],[4.11,3.64,.49,light],[4.43,4.04,.17,grey],[4.58,4.24,.16,light]]){
        at(0,floor+h,.25,width,t,.74,col);
      }
    }else if(side===0){
      const [a,,b]=p(0,0),base=ground(a+.41*nx,b+.41*nz);
      lincolnBust(parent,a,base,b,angle,preview||!store);
      collision(0,d+.34,.485,.34,base-y-.22,base-y+2.25,'wall');
      collision(0,d+.39,.42,.39,base-y+2.25,base-y+3.31,'wall');
    }else{
      at(0,3.4,.02,.34,1.86,.08,iron);
      at(0,2.43,.07,.61,.13,.18,light);
    }
    // The belt over the clock is a row of carved roundels. Bake the
    // shadow under each lip into the same static batch as the arches.
    const relief=(u,h,depth,r,inner)=>{
      const rim=(j,radius)=>p(u+radius*Math.cos(j*Math.PI/4),h+radius*Math.sin(j*Math.PI/4),depth);
      for(let j=0;j<8;j++){
        quad(rim(j,r),rim(j+1,r),rim(j+1,inner),rim(j,inner),j<4?light:'#817976');
      }
    };
    wall(-half,half,59.49,60.1,grey,.12);
    for(let k=-7;k<=7;k++)relief(k*half/7.5,59.8,.145,.302,.212);

    // Three deep round-headed arcades on each elevation. The dark part
    // inside the arch is its intrados, with daylight behind the bells.
    for(const sign of [-1,1]){
      const edge=half-archEnd;
      wall(sign*archEnd,sign*half,deck,69.18,granite);
      at(sign*(half-edge/2),65.08,-edge*.5-.01,edge,8.16,edge,grey);
      at(sign*(pitch+r+.19),65.08,.047,.17,7.92,.18,light);
      const u=sign*pitch*.5;
      for(let j=0;j<10;j++){
        const column=(n,h,r)=>p(u+r*Math.cos(n*Math.PI/5),h,-.29+r*Math.sin(n*Math.PI/5));
        quad(column(j,66.66,.2),column(j+1,66.66,.2),column(j+1,62,.245),column(j,62,.245),light);
      }
      for(const [h,size,t] of [[61.53,.63,1.06],[62.11,.62,.17],[66.69,.57,.2],[66.87,.7,.2],[67.06,.8,.19]]){
        at(u,h,-.29,size,t,size,granite);
      }
      if(store){
        const [a,,v]=p(u,0,-.29);
        store.add(round(a+offset.x,v+offset.z,.26,offset.y+y+deck,offset.y+y+68,'smooth',{noGrip:true}));
      }
    }
    for(const center of [-pitch,0,pitch]){
      const arc=(a,r,v)=>p(center+r*Math.cos(a),spring+r*Math.sin(a),v);
      for(let j=0;j<10;j++){
        const a=j*Math.PI/10,b=(j+1)*Math.PI/10;
        const left=center+pitch*.5*Math.cos(a),right=center+pitch*.5*Math.cos(b);
        quad(arc(a,r,.05),arc(b,r,.05),arc(b,pitch*.5,.05),arc(a,pitch*.5,.05),j%2?light:granite);
        quad(arc(a,r,.05),arc(b,r,.05),arc(b,r,-.7),arc(a,r,-.7),shade);
        quad(arc(a,pitch*.5,0),arc(b,pitch*.5,0),p(right,69.18),p(left,69.18),granite);
      }
      // Thin bronze grille, cut to the curve of each arch.
      for(let j=-4;j<=4;j++){
        const u=j*.18,h=spring+Math.sqrt(r*r-u*u);
        quad(p(center+u-.018,62.08,-.16),p(center+u+.018,62.08,-.16),
             p(center+u+.018,h,-.16),p(center+u-.018,h,-.16),'#364444');
      }
      for(const h of [63.9,65.5,67.1]){
        quad(p(center-r,h,-.18),p(center+r,h,-.18),p(center+r,h+.045,-.18),p(center-r,h+.045,-.18),iron);
      }
      at(center,62.02,-.26,pitch,.15,.63,light);
      for(let j=-2;j<=2;j++)at(center+j*.31,61.51,-.26,.15,.94,.24,grey);
    }
    // Paired openings and pierced stonework in the crown below the pyramid.
    for(const u of [-2.24,0,2.24]){
      wall(u-.98,u+.98,71.3,72.36,'#716f6c',-.12);
      for(const sign of [-1,1])relief(u+sign*.39,71.75,-.075,.43,.25);
      relief(u,72.07,-.05,.255,.145);
    }
    for(let j=-3;j<=3;j+=2)at(j*1.12,71.8,-.05,.26,1.18,.3,light);
    for(let j=-10;j<=10;j++)at(j*.46,70.22,.15,.22,.26,.26,light);
  }
  clocks(parent,faces);
  // Each projecting course meets a shadow line. Avoid stacking coplanar
  // caps on the shaft so the belt under the clock stays stable from below.
  for(const row of [
    [-.67,2.55,.19,grey],[.67,.16,.26,light],[.86,.22,.175,granite],
    [59.25,.24,.19,light],[59.44,.14,.24,shade],[60.18,.17,.22,grey],
    [60.38,.23,.39,light],[60.75,.5,.21,granite],
    [69.55,.85,.1,grey],[70.04,.15,.25,light],[70.42,.18,.22,shade],
    [70.74,.48,.45,granite],[71.1,.25,.56,light],[71.81,1.18,-.18,grey],[72.43,.16,-.04,light]
  ])band(...row);
  for(const i of [-1,1])for(const j of [-1,1]){
    // Match the inner faces of the arcade piers to the arch ends.
    const hw=(w-archEnd)/2,hd=(d-archEnd)/2;
    // Walking past the inside of a pier must not latch the player to
    // it. Preserve the two exterior climbing faces on each corner.
    const skin=.08;
    collision(i*(w-hw-skin),j*(d-hd-skin),hw-skin,hd-skin,deck,69.6,'smooth',{noGrip:true});
    collision(i*(w-skin),j*(d-hd),skin,hd,deck,69.6);
    collision(i*(w-hw-skin),j*(d-skin),hw-skin,skin,deck,69.6);
    // Small obelisk at each corner of the marble pavilion.
    const a=i*(w-.78),r=j*(d-.78);
    box(...point(a,72.61,r),1.58,.33,1.58,yaw,light);
    const tip=(t,h,m)=>point(a+Math.sign(Math.cos(t+.4))*m,h,r+Math.sign(Math.sin(t+.4))*m);
    for(let k=0;k<4;k++){
      const p=k*Math.PI*.5,q=p+Math.PI*.5;
      stoneFace(tip(p,75.4,.27),tip(q,75.4,.27),tip(q,72.76,.65),tip(p,72.76,.65),granite);
    }
    box(...point(a,75.56,r),.46,.36,.46,yaw,patina);
    for(let k=0;k<4;k++){
      const t=k*Math.PI*.5;
      quad(tip(t,75.73,.24),tip(t+Math.PI*.5,75.73,.24),
           tip(t+Math.PI*.5,76.24,.045),tip(t,76.24,.045),'#527971');
    }
    collision(a,r,.6,.6,72.43,75.75);
  }
  // Keep the reduced six silhouettes for the small Journal model.
  if(!stairs)for(const i of [-1,1]){
    box(...point(0,67.82,i*1.7),7.7,.26,.27,yaw,iron);
    for(const j of [-1,0,1]){
      const h=j?65.7:64.3,r=j?.63:.85;
      box(...point(j*2.28,(67.82+h)/2,i*1.7),.16,67.82-h,.16,yaw,iron);
      const bell=(n,a,b)=>point(j*2.28+r*a*Math.cos(n*Math.PI/5),h+r*b,i*1.7+r*a*Math.sin(n*Math.PI/5));
      const rings=[[.37,1.4],[.62,1.14],[.73,.4],[1,.1],[1,0]];
      for(let n=0;n<10;n++)for(let k=1;k<rings.length;k++){
        const a=rings[k-1],b=rings[k];
        quad(bell(n,...a),bell(n+1,...a),bell(n+1,...b),bell(n,...b),k===4?'#ae915b':bronze);
      }
      box(...point(j*2.28,h,i*1.7),.16,.52,.16,yaw,iron);
    }
  }
  const lower=3.68,upper=.63,peak=89.9;
  box(...point(0,73.65,0),7.93,2.38,7.93,yaw,marble);
  box(...point(0,74.83,0),8.16,.34,8.16,yaw,light);
  for(let k=0;k<4;k++){
    const a=k*Math.PI*.5;
    const vertex=(f,h,r)=>point(r*(Math.cos(a)*f+Math.sin(a)),h,r*(Math.cos(a)-Math.sin(a)*f));
    const cuts=[-1,-.78,-.75,.75,.78,1];
    for(let i=1;i<cuts.length;i++){
      const l=cuts[i-1],r=cuts[i];
      stoneFace(vertex(l,peak,upper),vertex(r,peak,upper),vertex(r,spire,lower),vertex(l,spire,lower),
        i%2?marble:'#b7bdb7');
    }
  }
  // Dark recesses between the green ribs of the small bronze lantern.
  for(const i of [-1,1])for(const j of [-1,1]){
    box(...point(i*.49,91.27,j*.49),.13,1.48,.13,yaw,'#618577');
    box(...point(i*.49,92.19,j*.49),.075,.61,.075,yaw,patina);
  }
  for(const [h,edge,t,col] of [[90,.81,.29,marble],[90.36,.68,.43,light],[91.15,.42,1.18,'#293d40'],
    [91.88,.69,.28,'#617e73'],[92.12,.44,.26,patina],[(tip+92.25)/2,.059,tip-92.25,bronze]]){
    box(...point(0,h,0),edge*2,t,edge*2,yaw,col);
  }
  crown?.finish();
  collision(0,0,4.02,4.02,72.42,spire,'roof');
  collision(0,0,lower,lower,spire-.05,peak,'roof',{sampleTop:(u,v)=>{
    const a=u-offset.x-x,b=v-offset.z-z,r=Math.max(Math.abs(a*c-b*s),Math.abs(a*s+b*c));
    return y+offset.y+spire+(peak-spire)*Math.min(1,(lower-r)/(lower-upper));
  }});
  collision(0,0,.6,.6,peak-.1,92.25);
}
