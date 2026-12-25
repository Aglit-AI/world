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
          box(...point(u,.32,sign*d*.98),.7,rise*.42,.055,yaw,b.glass||'#384862');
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
  const at=(t,y,w,h,d,color,offset=.09)=>box(...p(t,y,offset),w,h,d,yaw,color);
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
        at(t,(spring+low)/2,2*r,spring-low,.06,color,.07);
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
      at(t,mid,w,door?2.15:h,.09,door?'#583d38':glass,.185);
      if(!door){
        at(t,mid,.07,h,.055,trim,.24);
        at(t,mid-h*.5,w+.28,.095,.29,trim,.17);
      }
    }
  }
  return true;
}
