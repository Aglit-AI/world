import {kaesongRoof,drawKaesongRoof} from './kpKaesong.js';
// Only use architectural evidence attached to this footprint. A generic
// historic designation, a language or an address says little about its roof.
const tag=s=>String(s||'').toLowerCase().replace(/[ -]/g,'_');
export function heritage(b){
  if(b.model||b.lift||b.stepped||b.profile||b.size<14||b.size>20000)return;
  const m=b.metadata||{},style=tag(m.architecture||m['building:architecture']||m.architectural_style);
  const shape=tag(b.shape||m.roofShape),historic=tag(m.historic);
  const beams=/half_timber|fachwerk|timber_fram|tudor|colombage/.test(style+' '+tag(m['building:material']));
  const court=/mediterranean|andalusian|spanish_colonial|renaissance|romanesque|moorish/.test(style);
  const clay=/terracotta|clay_tile|pantile|barrel_tile/.test(tag(m.roofMaterial));
  const wall=beams?'frame':court||/^(cloister|monastery)$/.test(historic)?'arcade':
    /^(fort|castle|city_gate)$/.test(historic)?'ashlar':null;
  let roof=/^(onion|onion_dome)$/.test(shape)?'onion':/^(dome|domed|hemispherical)$/.test(shape)?'dome':
    shape==='mansard'||!shape&&/second_empire|haussmann/.test(style)?'mansard':
    /stepped_gable|crow_step|stair_step/.test(shape+' '+style)&&shape!=='flat'?'stepped':
    /^(hipped|pyramidal|gabled)$/.test(shape)?'pitch':(clay||court)&&!shape?'tile':null;
  if(!roof&&!wall)return;
  const tile=roof==='mansard'?'#475466':roof==='tile'?'#aa5441':roof==='dome'||roof==='onion'?'#427679':null;
  const r=b.rim[0];
  let dx=1,dz=0,len=0;
  for(let i=0;i<r.length;i++){
    const [x,z]=r[i],[a,c]=r[(i+1)%r.length],l=Math.hypot(a-x,c-z);
    if(l>len){len=l;dx=(a-x)/l;dz=(c-z)/l}
  }
  const U=r.map(([x,z])=>x*dx+z*dz),V=r.map(([x,z])=>z*dx-x*dz);
  let w=(Math.max(...U)-Math.min(...U))/2,d=(Math.max(...V)-Math.min(...V))/2;
  const u=Math.min(...U)+w,v=Math.min(...V)+d,x=u*dx-v*dz,z=u*dz+v*dx;
  if(d>w){[w,d]=[d,w];[dx,dz]=[-dz,dx]}
  const round=roof==='dome'||roof==='onion';
  if(b.rim.length>1||d<1.4||b.size<(round?2.75:3.66)*w*d)roof=null;
  if(round&&roof){
    // Fit the drum within every surrounding wall.
    let radius=d;
    for(let i=0;i<r.length;i++){
      const [a,c]=r[i],[j,k]=r[(i+1)%r.length],l=Math.hypot(j-a,k-c);
      if(l>.01)radius=Math.min(radius,Math.abs((x-a)*(k-c)-(z-c)*(j-a))/l);
    }
    w=d=radius;
    if(radius<1.1)roof=null;
  }
  // Explicit pitches can come from a street survey without a material tag.
  // Follow the building's own colour and preserve the same ridge for climbing.
  const pitch=round?(roof==='onion'?1.55:1.06):(roof==='tile'||roof==='pitch')?.36:.76;
  const budget=Math.min(b.height-2.65,Number.isFinite(b.roofHeight)?b.roofHeight:Math.min(b.height*(round?.52:.36),d*pitch));
  if(budget<.48)roof=null;
  if(roof||wall)return {roof,wall,budget,tile:roof==='pitch'&&(clay||court)?'#aa5441':tile,x,z,w,d,dx,dz,shape};
}

export function heritageRoof(b,y,rise,tint,{tri,quad,box}){
  const {roof,x,z,w,d,dx,dz,shape}=b.heritage;
  const yaw=-Math.atan2(dz,dx),point=(u,h,v)=>[x+dx*u-dz*v,y+rise*h,z+dz*u+dx*v];
  const trim='#c3a477',stone=b.colour||'#d8c9af';
  let sample;
  if(roof==='dome'||roof==='onion'){
    const sectors=20,arc=2*Math.PI/sectors;
    const bands=roof==='onion'?[[.69,0],[.69,.12],[.8,.15],[1,.32],[.98,.43],[.84,.57],[.49,.74],[.16,.87],[.045,.95],[0,1]]:
      [[1,0],[1,.13],[.985,.17],[.95,.42],[.83,.64],[.64,.8],[.4,.93],[.19,.98],[0,1]];
    function at(i,j){
      const [r,h]=bands[j];
      return point(w*r*Math.cos(i*arc),h,d*r*Math.sin(i*arc));
    }
    for(let i=0;i<sectors;i++)for(let j=1;j<bands.length;j++){
      const color=j===1?stone:j===2||j===bands.length-1?trim:tint;
      if(j===bands.length-1)tri(at(i,j-1),at(i+1,j-1),at(i,j),color);
      else quad(at(i,j-1),at(i+1,j-1),at(i+1,j),at(i,j),color);
    }
    sample=(u,v)=>{
      const a=Math.atan2(v,u),angle=a-(Math.floor(a/arc)+.5)*arc;
      const radius=Math.hypot(u,v)*Math.cos(angle)/(w*Math.cos(arc*.5));
      for(let j=bands.length-1;j>0;j--){
        const [r,h]=bands[j],[s,k]=bands[j-1];
        if(s>r&&radius<=s)return h+(k-h)*(radius-r)/(s-r);
      }
      return 0;
    };
  }else{
    const step=roof==='stepped',mansard=roof==='mansard';
    const hip=step||shape==='gabled'?0:shape==='pyramidal'?w:Math.min(d,w);
    const corners=t=>[[-w+hip*t,-d+d*t],[w-hip*t,-d+d*t],[w-hip*t,d-d*t],[-w+hip*t,d-d*t]];
    const high=t=>mansard?Math.min(2.8*t,.6+.4*t):t;
    const bands=mansard?[0,.25,1]:[0,1];
    for(let j=1;j<bands.length;j++){
      const a=bands[j-1],c=bands[j];
      const ends=t=>corners(t).map(([u,v])=>point(u,high(t),v));
      const lower=ends(a),upper=ends(c);
      for(let i=0;i<4;i++){
        const k=(i+1)%4;
        quad(lower[i],lower[k],upper[k],upper[i],!hip&&i%2?stone:tint);
      }
    }
    if(mansard){
      for(const sign of [-1,1]){
        box(...point(0,.7,sign*d*.75),2*w-hip*.5,.095,.115,yaw,trim);
        const count=Math.min(7,Math.floor((w-hip*.25)/1.7));
        for(let j=0;j<count;j++){
          const u=(2*(j+.5)/count-1)*(w-hip*.25);
          box(...point(u,.32,sign*d*.87),.95,rise*.55,d*.21,yaw,stone);
          box(...point(u,.32,sign*d*.98),.7,rise*.42,.055,yaw,b.glass||'#384862','pane');
          box(...point(u,.61,sign*d*.87),1.09,.12,d*.25,yaw,tint);
        }
      }
    }
    if((roof==='tile'||roof==='pitch')&&w>hip+.2)box(...point(0,1-.06/rise,0),2*(w-hip),.12,.23,yaw,tint);
    const stairs=Math.max(3,Math.min(8,Math.round(d/.58)));
    if(step)for(const side of [-1,1])for(let j=-stairs;j<stairs;j++){
      const h=1-(Math.abs(j+.5)-.5)/stairs,v=d*(j+.5)/stairs;
      box(...point(side*(w-.105),h*.5,v),.21,rise*h,d/stairs,yaw,stone);
      box(...point(side*(w-.105),h-.04/rise,v),.26,.08,d/stairs,yaw,trim);
    }
    sample=(u,v)=>{
      const t=Math.max(0,1-Math.abs(v)/d);
      if(step&&Math.abs(u)>w-.21)return Math.ceil(t*stairs)/stairs;
      return high(hip?Math.min(t,Math.max(0,(w-Math.abs(u))/hip)):t);
    };
  }
  return {x,z,w,d,yaw,top:y+rise,height(a,c){
    return y+rise*sample((a-x)*dx+(c-z)*dz,(c-z)*dx-(a-x)*dz);
  }};
}

export function heritageWall(b,{x,z,u,v,l,sign,wall,base,levels,box,quad,tri,entry,courtyard,coat}){
  if(l<2.9||wall-base<2.45||wall-base>38)return false;
  const kind=b.heritage.wall,frame=kind==='frame',arc=kind==='arcade';
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx);
  const out=sign*(courtyard?-1:1),nx=out*dz,nz=-out*dx;
  const p=(t,y,q)=>[x+dx*t+nx*q,y,z+dz*t+nz*q];
  const at=(t,y,w,h,d,color,offset=.09,role)=>box(...p(t,y,offset),w,h,d,yaw,color,role);
  const trim=frame?'#543535':arc?'#e5cda6':'#a29385',glass=b.glass||'#43576a';
  const rows=Math.max(1,Math.min(8,levels||1,Math.floor((wall-base)/2.35)));
  const bays=Math.max(1,Math.min(11,Math.round(l/(frame?2.8:3.6))));
  const pitch=l/bays,step=(wall-base)/rows;
  at(l/2,wall-.14,l+.16,.26,.4,trim);
  at(l/2,base+.2,l,.4,.25,frame?'#877362':trim);
  for(let j=0;j<rows;j++){
    const low=base+j*step;
    if(j)at(l/2,low,l,.16,.28,trim);
    for(let i=0;i<bays;i++){
      const t=(i+.5)*pitch,door=!j&&entry&&i===Math.floor(bays/2);
      const width=Math.min(1.34,pitch*.53),h=Math.min(1.6,step*.51);
      if(frame){
        at(t-pitch/2+.075,low+step/2,.15,step,.19,trim);
        if(!door)for(const s of [-1,1]){
          const a=t+s*pitch*.46,c=t+s*width*.43;
          quad(p(a,low+.12,.145),p(a-s*.18,low+.12,.145),
            p(c-s*.13,low+step*.31,.145),p(c,low+step*.31,.145),trim);
        }
      }
      if(door)b.doors.push({x:x+dx*t,z:z+dz*t,primary:true,normal:Math.atan2(nx,nz),length:l});
      if(arc&&!j){
        const r=Math.min(pitch*.41,step*.31),spring=low+step*.57;
        const color=door?'#654637':courtyard?'#524844':glass;
        at(t,(spring+low)/2,2*r,spring-low,.06,color,.07,door||courtyard?undefined:'pane');
        const turn=(k,d)=>p(t+(r+d)*Math.cos(k*Math.PI/8),spring+(r+d)*Math.sin(k*Math.PI/8),.105);
        for(let n=0;n<8;n++){
          tri(p(t,spring,.105),turn(n,0),turn(n+1,0),color);
          quad(turn(n,0),turn(n,.16),turn(n+1,.16),turn(n+1,0),trim);
        }
        for(const side of [-1,1]){
          at(t+side*(r+.065),(spring+low)/2,.2,spring-low,.34,trim);
          at(t+side*(r+.065),spring,.32,.155,.41,coat);
        }
        continue;
      }
      const mid=low+(door?1.1:step*.56),w=door?1.36:kind==='ashlar'?width*.62:width;
      at(t,mid,w+.21,door?2.2:h+.18,.19,trim);
      at(t,mid,w,door?2.15:h,.09,door?'#583d38':glass,.185,door?undefined:'pane');
      if(!door){
        at(t,mid,.07,h,.055,trim,.24);
        at(t,mid-h*.5,w+.28,.095,.29,trim,.17);
      }
    }
  }
  return true;
}

// Low-cost silhouettes for ordinary street buildings. No edits to the
// footprint or mapped shape. Irregular outlines retain the wing builder.
// Fit the regional slope to a compact convex footprint. Each plane owns
// the part of the ring where it is lowest. The same minimum supplies
// climb height, and fascia triangles close the cut ends at the wall.
function clippedPitch(r,x,z,dx,dz,w,d,kind,rise){
  const hip=kind==='hip';
  const planes=[[0,1,d],[0,-1,d]];
  if(hip)planes.push([1,0,w],[-1,0,w]);
  const sample=([a,b,c],u,v)=>a*u+b*v+c;
  const local=([a,c])=>[a,c,(a-x)*dx+(c-z)*dz,(c-z)*dx-(a-x)*dz];
  const ring=r.map(local);
  const height=(u,v)=>rise*Math.max(0,Math.min(d-Math.abs(v),hip?w-Math.abs(u):d))/d;
  const faces=[],sides=[];
  for(const plane of planes){
    let poly=ring;
    for(const other of planes){
      if(plane===other||!poly.length)continue;
      const diff=p=>sample(other,p[2],p[3])-sample(plane,p[2],p[3]);
      const out=[];
      let a=poly.at(-1),s=diff(a);
      for(const b of poly){
        const t=diff(b);
        if(s*t<0){
          const f=s/(s-t);
          out.push(a.map((v,k)=>v+f*(b[k]-v)));
        }
        if(t>=0)out.push(b);
        a=b;s=t;
      }
      poly=out;
    }
    const points=poly.map(([a,c,u,v])=>[a,height(u,v),c]);
    for(let i=2;i<points.length;i++){
      const a=points[0],b=points[i],c=points[i-1];
      if((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>1e-9)faces.push([a,b,c]);
    }
    // A plane cut lies inside the roof. Close only edges that also lie
    // on the mapped perimeter. Split there whenever the slope changes.
    for(let i=0;i<points.length;i++){
      const a=points[i],b=points[(i+1)%points.length];
      if(Math.max(a[1],b[1])<1e-6||Math.hypot(b[0]-a[0],b[2]-a[2])<1e-6)continue;
      const u=(a[0]+b[0])/2,v=(a[2]+b[2])/2;
      if(!r.some(([p,q],j)=>{
        const [m,n]=r[(j+1)%r.length];
        return Math.abs((u-p)*(n-q)-(v-q)*(m-p))<1e-7;
      }))continue;
      const low=[a[0],0,a[2]],end=[b[0],0,b[2]];
      if(b[1]>1e-6)sides.push([low,b,end]);
      if(a[1]>1e-6)sides.push([low,a,b]);
    }
  }
  return {faces,sides,height};
}

function compactRing(r){
  // Reject notches, self-intersections, duplicate edges and collinear
  // splits. In this projection a valid outer boundary winds clockwise.
  for(let i=0;i<r.length;i++){
    const [x,z]=r[i],[a,c]=r[(i+1)%r.length],u=a-x,v=c-z;
    if(u*u+v*v<.16)return false;
    for(let j=0;j<r.length;j++){
      if(j===i||j===(i+1)%r.length)continue;
      if(u*(r[j][1]-z)-v*(r[j][0]-x)<.000001)return false;
    }
  }
  return true;
}

export function streetRoof(b,mode,roofHint){
  if(b.partSlope&&b.lift>=2.4&&!b.model&&!b.profile&&!b.authored&&!b.part&&!b.campusArt&&
     !b.stepped&&!b.surveyHeight&&!b.heritage&&!b.protected&&b.rim.length===1&&b.faces?.length){
    const angle=b.partSlope.direction*Math.PI/180,dx=Math.cos(angle),dz=Math.sin(angle);
    let lo=Infinity,hi=-Infinity;
    for(const [x,z] of b.rim[0]){
      const v=(z-b.z)*dx-(x-b.x)*dz;
      lo=Math.min(lo,v);hi=Math.max(hi,v);
    }
    // OSM direction is downhill clockwise from north. The renderer has
    // south-positive Z. Keep a thin edge above the underside of the roof.
    const mid=(lo+hi)/2,rise=Math.min(b.partSlope.rise,b.height-b.lift-.08);
    if(hi-lo>.45&&rise>.12)return {x:b.x-dz*mid,z:b.z+dx*mid,dx,dz,w:0,d:(hi-lo)/2,
      rise,kind:'skillion',yaw:-angle,outline:b};
  }
  const m=b.metadata,shape=b.shape||m?.roofShape;
  if(b.rim.length!==1||b.rim[0].length>24||b.size<20||b.size>1250||
     b.height<3.6||b.height>32||b.model||b.lift||b.profile||b.part||b.campusArt||
     b.authored||b.stepped||b.tiered||b.surveyHeight||b.east||b.heritage||b.styleInfo||
     b.edited||b.protected||b.steps||b.colonnade||b.draw||b.entryId||b.residence||
     b.townsend||b.lafayette||b.rh||b.enclave||b.fittings?.length||
     m?.historic||m?.architecture||shape&&shape!=='gambrel'&&shape!=='skillion'||
     !shape&&(mode!=='simple'&&mode!=='guild'&&mode!=='flat'||
       b.kind&&!['residential','office','market','cafe','restaurant','hotel'].includes(b.kind)))return;
  // For simple detached houses, a low hipped roof is a regional
  // fallback only. The rectangular plan and clearance checks below
  // still apply. Keep explicit shapes and neighbouring evidence.
  const village=b.kp&&!shape&&!b.roofHeight&&!b.shared?.size&&b.height<=8.3&&
    b.size>=38&&b.size<=245&&!b.kind&&!b.outlets?.length&&!b.design?.includes('glass')&&
    !b.tile&&!b.nearTile&&!m?.roofMaterial&&!m?.year&&(!m?.use||/^(yes|house|residential|detached)$/.test(m.use));
  const ks=village&&b.kaesong&&!b.streetscape?.roof&&kaesongRoof(b);
  const town=b.kpTown;
  const ridge=town==='manpo'||town==='hyesan'||town==='samjiyon'||town==='nampo';
  const block=ridge&&!shape&&!b.roofHeight&&!b.shared?.size&&!b.tile&&!b.nearTile&&!m?.roofMaterial&&
    !b.outlets?.length&&b.height>8.3&&b.height<=16&&b.size<=600&&(!b.kind||b.kind==='residential')&&
    (!m?.use||/^(yes|apartments|residential)$/.test(m.use));
  const context=b.streetscape;
  const hint=!shape&&!b.shared?.size&&!b.roofHeight&&!b.kp&&!context?.roof&&
    !context?.flat&&!b.tile&&!b.roofEvidence&&roofHint;
  const local=context?.roof||ks?.kind||hint||
    (ridge&&(village||block)?(town==='nampo'||town==='samjiyon'?'hip':'gable'):village?'hip':undefined);
  if(shape&&!b.faces?.length)return;
  const levels=b.levels||b.estimate;
  const attached=!!b.shared?.size||m?.use==='terrace'||b.design==='rowhouse';
  const upper=!shape&&!local&&!Number.isFinite(b.roofHeight)&&b.height>=11&&b.height<=28&&
    b.size>=160&&(!levels||levels>=3)&&(b.kind==='office'||b.kind==='residential'||
      b.design==='urban'||b.design==='masonry')&&mode==='flat';
  const mid=b.height>13&&b.height<=22&&(hint==='hip'||hint==='gable');
  if(!shape&&!upper&&(mode==='flat'&&!local||b.height>16&&!mid||b.size>600))return;
  const r=b.rim[0];
  let longest=0,dx=0,dz=0;
  for(let i=0;i<r.length;i++){
    const p=r[i],q=r[(i+1)%r.length],u=q[0]-p[0],v=q[1]-p[1],n=u*u+v*v;
    if(n>longest){longest=n;dx=u;dz=v}
  }
  if(longest<4)return;
  const inv=1/Math.sqrt(longest);
  dx*=inv;dz*=inv;
  let a=Infinity,c=Infinity,e=-Infinity,f=-Infinity;
  for(const p of r){
    const u=p[0]*dx+p[1]*dz,v=p[1]*dx-p[0]*dz;
    a=Math.min(a,u);c=Math.min(c,v);e=Math.max(e,u);f=Math.max(f,v);
  }
  let w=(e-a)/2,d=(f-c)/2;
  if(Math.min(w,d)<1.6)return;
  let cut=false;
  if(!shape&&!upper){
    if(b.size<3.94*w*d)cut=true;
    // Reject clipped corners and bays that would leave an overhang.
    let corners=0;
    for(const p of r){
      const u=p[0]*dx+p[1]*dz,v=p[1]*dx-p[0]*dz;
      if(Math.min(u-a,e-u,v-c,f-v)>.14)cut=true;
      if(Math.min(u-a,e-u)<.18&&Math.min(v-c,f-v)<.18)
        corners|=1<<((u<a+w?0:1)+(v<c+d?0:2));
    }
    if(corners!==15)cut=true;
    if(cut&&(!(hint==='gable'||hint==='hip')||r.length>8||b.size<3.36*w*d||
       Math.max(w,d)>3.8*Math.min(w,d)||!compactRing(r)))return;
  }
  const x=(a+w)*dx-(c+d)*dz,z=(a+w)*dz+(c+d)*dx;
  if(d>w){const t=w;w=d;d=t;const n=dx;dx=-dz;dz=n}
  let kind=shape;
  if(!kind){
    if(upper&&d>=4.6&&w>=6.5)kind='setback';
    else if(mode==='flat'&&!local)return;
    else if(local==='flat')return b.roofHeight?undefined:{kind:'flat'};
    else if(local)kind=local;
    else if(attached||w>d*2.2)kind='gable';
    else if(w<d*1.13&&d<6.5)kind='pyramid';
    else kind='hip';
  }
  const setback=kind==='setback';
  const pitch=kind==='gambrel'?.68:kind==='skillion'?.24:
    (village||block)&&!context?.roof ? (ks?.pitch??(town==='samjiyon'?.46:ridge?.25:.29)) : context?.fabric==='canal'?.58:context?.fabric==='compact'?.32:kind==='gable'?.48:.4;
  const budget=setback?b.height/(levels||Math.round(b.height/3.45)):
    Number.isFinite(b.roofHeight)?b.roofHeight:Math.min(d*pitch,b.height*.27,3.65);
  // Reserve the occupied storeys before fitting a district ridge.
  const rows=levels||(mid?Math.round(b.height/3.15):1);
  const rise=Math.min(budget,b.height-Math.max(3.05,rows*(setback?0:mid&&!levels?2.65:hint?2.95:2.5)));
  if(rise<(shape?.2:.45)||setback&&(rise<2.6||rise>4.4))return;
  if(setback){
    w-=1.65;d-=1.65;
    // Each boundary segment must lie outside a common side of the
    // inset rectangle. Reject courtyards and re-entrant notches.
    let mask=0;
    for(let i=-1;i<r.length;i++){
      const p=i<0?r[r.length-1]:r[i],u=(p[0]-x)*dx+(p[1]-z)*dz,v=(p[1]-z)*dx-(p[0]-x)*dz;
      const side=(u< -w-.25?1:u>w+.25?2:0)|(v< -d-.25?4:v>d+.25?8:0);
      if(i>=0&&!(mask&side))return;
      mask=side;
    }
  }
  const slope=cut?clippedPitch(r,x,z,dx,dz,w,d,kind,rise):undefined;
  return {x,z,dx,dz,w,d,rise,kind,yaw:-Math.atan2(dz,dx),outline:shape?b:undefined,kaesong:ks?.traditional,slope,mid:!!mid};
}

export function drawStreetRoof(plan,y,tint,coat,glass,tri,box){
  if(plan.kaesong)return drawKaesongRoof(plan,y,tint,coat,tri,box);
  const {x,z,dx,dz,w,d,rise,kind,yaw}=plan;
  const point=(u,h,v)=>[x+dx*u-dz*v,y+h*rise,z+dz*u+dx*v];
  const top=y+rise;
  if(plan.slope){
    const {faces,sides,height}=plan.slope;
    const above=([a,h,c])=>[a,y+h,c];
    for(const [a,b,c] of faces)tri(above(a),above(b),above(c),tint,true);
    for(const [a,b,c] of sides)tri(above(a),above(b),above(c),coat);
    return {x,z,w,d,yaw,top,clipped:true,height:(a,c)=>y+height((a-x)*dx+(c-z)*dz,(c-z)*dx-(a-x)*dz)};
  }
  if(kind==='setback'){
    // One existing storey moves back. Keep the lower deck accessible.
    box(x,y+.15*rise,z,2*w,.3*rise,2*d,yaw,coat);
    box(x,y+.57*rise,z,2*w-.1,.54*rise,2*d-.1,yaw,glass||'#40576a');
    box(x,y+.92*rise,z,2*w,.16*rise,2*d,yaw,tint);
    return {x,z,w,d,yaw,top,solid:true};
  }
  const hip=kind==='pyramid'?w:kind==='hip'?(w-d<1e-7?w:d):0;
  const single=kind==='skillion',barn=kind==='gambrel';
  if(plan.outline){
    // Clip the actual triangulation at each change in pitch. This keeps
    // every corner and recess of a mapped gambrel or skillion roof.
    const {rim,faces}=plan.outline;
    const vertices=rim[0].map(([a,c])=>[a,(c-z)*dx-(a-x)*dz,c]);
    const clip=(polygon,k,sign)=>{
      const out=[];
      let p=polygon.at(-1);
      for(const q of polygon){
        if((p[1]-k)*(q[1]-k)<0){
          const t=(k-p[1])/(q[1]-p[1]);
          out.push([p[0]+t*(q[0]-p[0]),k,p[2]+t*(q[2]-p[2])]);
        }
        if((q[1]-k)*sign>=0)out.push(q);
        p=q;
      }
      return out;
    };
    const breaks=single?[-d,d]:[-d,-.65*d,0,.65*d,d];
    const project=p=>[p[0],height(p[0],p[2]),p[2]];
    for(let i=0;i<faces.length;i+=3){
      const face=[vertices[faces[i]],vertices[faces[i+1]],vertices[faces[i+2]]];
      for(let j=1;j<breaks.length;j++){
        const poly=single?face:clip(clip(face,breaks[j-1]-.000000001,1),breaks[j]+.000000001,-1);
        if(poly.length<3)continue;
        const a=project(poly[0]);
        for(let k=2;k<poly.length;k++){
          const b=project(poly[k-1]),c=project(poly[k]);
          if((b[2]-a[2])*(c[0]-a[0])>(b[0]-a[0])*(c[2]-a[2]))tri(a,b,c,tint,true);
          else tri(a,c,b,tint,true);
        }
      }
    }
    for(let i=0;i<vertices.length;i++){
      const a=vertices[i],c=vertices[(i+1)%vertices.length];
      const edge=a[1]<c[1]?breaks:breaks.slice().reverse();
      let p=project(a);
      for(let k=1;k<=edge.length;k++){
        const v=edge[k];
        if(k<edge.length&&(v-a[1])*(v-c[1])>=0)continue;
        const t=k===edge.length?1:(v-a[1])/(c[1]-a[1]);
        const q=project([a[0]+t*(c[0]-a[0]),0,a[2]+t*(c[2]-a[2])]);
        const l=[p[0],y,p[2]],r=[q[0],y,q[2]];
        if(q[1]>y+.00001)tri(l,r,q,coat);
        if(p[1]>y+.00001)tri(l,q,p,coat);
        p=q;
      }
    }
  }else{
    const base=[point(-w,0,-d),point(-w,0,d),point(w,0,d),point(w,0,-d)];
    const left=point(-w+hip,1,0),right=hip===w?left:point(w-hip,1,0);
    const ridge=[left,left,right,right];
    for(let i=0;i<4;i++){
      const j=(i+1)%4,slope=hip>0||i%2===1;
      tri(base[i],base[j],ridge[j],slope?tint:coat,slope);
      if(ridge[i]!==ridge[j])tri(base[i],ridge[j],ridge[i],tint,true);
    }
  }
  // Exact height of the same piecewise planes used above.
  function height(a,c){
    const v=(c-z)*dx-(a-x)*dz;
    if(single)return y+rise*Math.max(0,Math.min(1,(v/d+1)*.5));
    const t=Math.max(0,1-Math.abs(v)/d);
    if(barn)return y+rise*(t<=.35?2*t:.7+(t-.35)*(.3/.65));
    return y+rise*(hip?Math.min(t,Math.max(0,(w-Math.abs((a-x)*dx+(c-z)*dz))/hip)):t);
  }
  return {x,z,w,d,yaw,top,height,clipped:!!plan.outline};
}
