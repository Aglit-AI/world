// Match only divided, one-way motorway and trunk carriageways. Work once per
// decoded tile rather than scanning scenery every physics frame.
const bin=x=>Math.floor(x/20);
const id=(i,j)=>i+','+j;
const eligible=s=>(s.road?.freeway||s.road?.roadClass==='trunk'&&!s.road.ramp)&&s.road.oneway&&s.road.surface!=='unpaved'&&!s[7]&&!s.deck;
function distance(s,x,z){
  const dx=x-s[0],dz=z-s[1],u=s[2],v=s[3];
  const t=Math.max(-.5,Math.min(.5,(dx*u+dz*v)/(u*u+v*v||1)));
  return Math.hypot(dx-u*t,dz-v*t);
}
export function* roadDividers(cells,mapped,owns,at,mappedOnly=false){
  const candidates=[];
  let work=0;
  if(!mappedOnly)for(const {roads} of cells.values()){
    for(const s of roads)if(eligible(s))candidates.push(s);
    if((work+=roads.length)>=2048){work=0;yield}
  }
  if(!candidates.length&&!mapped?.length)return;
  const index=new Map();
  function insert(s){
    if(s[7]||s.deck)return;
    const key=id(bin(s[0]),bin(s[1]));
    if(!index.has(key))index.set(key,[]);
    index.get(key).push(s);
  }
  for(const {roads,rails} of cells.values()){
    for(const s of roads)insert(s);
    for(const s of rails)insert(s);
    if((work+=roads.length+rails.length)>=2048){work=0;yield}
  }
  function near(x,z,r,visit){
    for(let i=bin(x-r);i<=bin(x+r);i++)for(let j=bin(z-r);j<=bin(z+r);j++){
      const rows=index.get(id(i,j));
      if(rows)for(const s of rows)if(Math.abs(x-s[0])<r&&Math.abs(z-s[1])<r)visit(s);
    }
  }
  // The base tile often has both centerlines but no lane count. Fit an
  // unmeasured carriageway only when a sustained opposing run confirms it.
  // A single close approach at a ramp must never narrow an entire street.
  const widths=new Map();
  for(const s of candidates){
    const road=s.road;
    if(!road.drivable||road.surveyed)continue;
    if(++work>=100){work=0;yield}
    const [x,z,a,b,w]=s,len=Math.hypot(a,b);
    if(len<.08)continue;
    const dir=(road.reverse?-1:1)*(road.left?-1:1);
    const u=a/len,v=b/len;
    let width=Infinity;
    near(x,z,23,q=>{
      if(!eligible(q)||q.road===road||q.road.roadClass!==road.roadClass||
         road.left!==q.road.left||road.layer!==q.road.layer)return;
      const l=Math.hypot(q[2],q[3]);
      if(!l||(u*q[2]+v*q[3])*(road.reverse===q.road.reverse?1:-1)>-.98*l)return;
      const dx=q[0]-x,dz=q[1]-z;
      if(Math.abs(dx*u+dz*v)>l*.5+1.4)return;
      const across=dir*(dx*v-dz*u);
      const room=q.road.surveyed?2*(across-1.4)-q[4]:across-1.4;
      if(room>=5.6&&room<w)width=Math.min(width,room);
    });
    if(!widths.has(road))widths.set(road,{length:0,weights:new Map()});
    const row=widths.get(road);
    row.length+=len;
    if(width===Infinity)continue;
    const fit=Math.max(5.6,Math.floor(width*2)/2);
    row.weights.set(fit,(row.weights.get(fit)||0)+len);
  }
  for(const row of widths.values()){
    let length=0;
    for(const [w,metres] of [...row.weights].sort(([a],[b])=>b-a)){
      length+=metres;
      if(length>=Math.max(18,row.length*.65)){row.width=w;break}
    }
  }
  for(const s of candidates){
    const w=widths.get(s.road)?.width;
    if(w)s[4]=Math.min(w,s[4]);
  }
  function publish(a,b,c,d,metal=false){
    const x=(a+c)*.5,z=(b+d)*.5;
    if(owns(x,z))at(x,z).sites.push({kind:'roadDivider',x,z,a,b,c,d,metal});
  }
  // Georeferenced rails take priority over inferred dividers. Skip an
  // incompatible simplified road rather than fencing across its lanes.
  for(const {a,b,x,z,kind} of mapped||[]){
    const n=Math.ceil(Math.hypot(x-a,z-b)/2.8);
    for(let i=0;i<n;i++){
      const u=(x-a)/n,v=(z-b)/n,m=a+u*(i+.5),p=b+v*(i+.5);
      let safe=true;
      const track=kind==='cycle_barrier',reserve=[];
      near(m,p,16,s=>{
        if(!s.road?.drivable){
          if(mappedOnly&&distance(s,m,p)<s[4]/2+1) safe=false;
          return;
        }
        const l=Math.hypot(s[2],s[3]),span=Math.hypot(u,v);
        if(track&&s.road.oneway&&!s.road.ramp&&Math.abs(s[2]*u+s[3]*v)>.96*l*span){
          // Keep the original graph nodes. Move paint, vehicle lanes and
          // the race line together into the part left for motor traffic.
          const d=((m-s[0])*s[3]-(p-s[1])*s[2])/l;
          if(Math.abs(d)>1.2&&Math.abs(d)<s[4]/2&&distance(s,m,p)<5){
            reserve.push([s,Math.sign(d)*(s[4]/2-Math.abs(d)+.36)]);
            return;
          }
        }
        if(distance(s,m,p)<s[4]/2+(mappedOnly?.45:-.3))safe=false;
      });
      if(safe&&(!track||reserve.length)){
        for(const [s,r] of reserve)if(Math.abs(r)>Math.abs(s.reserve||0))s.reserve=r;
        publish(m-u/2,p-v/2,m+u/2,p+v/2,kind==='guard_rail');
      }
    }
  }
  if(!candidates.length)return;
  const runs=[],ends=new Map(),key=(x,z)=>Math.round(100*x)+','+Math.round(100*z);
  for(const s of candidates){
    if(++work>=80){work=0;yield}
    const [x,z,dx,dz,w]=s,len=Math.hypot(dx,dz),sign=s.road.reverse?-1:1;
    if(len<.08)continue;
    const u=sign*dx/len,v=sign*dz/len;
    // One owner per pair, irrespective of traffic handedness.
    if(u<0||u===0&&v<0)continue;
    const left=s.road.left?-1:1,nx=left*v,nz=-left*u;
    let other,gap=Infinity;
    near(x,z,32,q=>{
      if(!eligible(q)||q.road===s.road||q.road.roadClass!==s.road.roadClass||q.road.layer!==s.road.layer||q.road.left!==s.road.left)return;
      const l=Math.hypot(q[2],q[3]),dir=q.road.reverse?-1:1;
      if(!l||dir*(u*q[2]+v*q[3])>-.975*l)return;
      const a=q[0]-x,b=q[1]-z;
      if(Math.abs(a*u+b*v)>l/2+1.5)return;
      const separation=a*nx+b*nz-(q[4]+w)*.5;
      if(separation<.95||separation>9||separation>=gap)return;
      gap=separation;other=q;
    });
    if(!other)continue;
    const offset=(w+gap)/2,m=x+nx*offset,p=z+nz*offset;
    let clear=true;
    // Require a clear segment, including the approach to ramp gores,
    // intersecting paths, railways and maintenance openings.
    near(m,p,18,q=>{
      if(q===s||q===other)return;
      const allowance=eligible(q) ? .34 : 2.8;
      if(distance(q,m,p)<q[4]/2+allowance)clear=false;
    });
    if(!clear)continue;
    function end(t){
      const a=x+dx*t,b=z+dz*t,k=key(a,b);
      const q={x:a+nx*offset,z:b+nz*offset};
      const old=ends.get(k);
      if(old&&Math.hypot(q.x-old.x,q.z-old.z)<1.6){
        old.x=(old.x+q.x)/2;old.z=(old.z+q.z)/2;
        return old;
      }
      ends.set(k,q);return q;
    }
    runs.push([end(-.5),end(.5)]);
  }
  // Components shorter than two car lengths are isolated hazards.
  const links=new Map();
  for(const pair of runs)for(const p of pair){
    if(!links.has(p))links.set(p,[]);
    links.get(p).push(pair);
  }
  const seen=new Set();
  for(const pair of runs){
    if(seen.has(pair))continue;
    let length=0;
    const connected=[pair];seen.add(pair);
    for(const edge of connected){
      const [a,b]=edge;
      length+=Math.hypot(a.x-b.x,a.z-b.z);
      for(const p of edge)for(const next of links.get(p))if(!seen.has(next)){
        seen.add(next);connected.push(next);
      }
    }
    if(length>=10)for(const [a,b] of connected){
      const l=Math.hypot(a.x-b.x,a.z-b.z);
      if(l>.05&&l<4.6)publish(a.x,a.z,b.x,b.z);
    }
  }
}

// Both the geometry and the collision solid belong to the streamed
// block. Coordinates are local until the caller registers the solid.
export function drawDivider({a,b,c,d,metal},ground,quad,box,solid){
  const dx=c-a,dz=d-b,len=Math.hypot(dx,dz);
  if(len<.04)return;
  const x=(a+c)/2,z=(b+d)/2,ya=ground(a,b)+.06,yb=ground(c,d)+.06;
  if(!Number.isFinite(ya+yb)||Math.abs(ya-yb)>len*.45)return;
  const yaw=-Math.atan2(dz,dx),y=(ya+yb)/2,u=dx/len,v=dz/len;
  const point=(t,r,h)=>[a+dx*t+v*r,ya+(yb-ya)*t+h,b+dz*t-u*r];
  if(metal){
    box(x,y+.4,z,.13,.85,.13,yaw,'#737980');
    for(const h of [.49,.71])box(x,y+h,z,len+.05,.175,.145,yaw,'#c2c9ca');
  }else{
    // Battered concrete foot, chamfer, narrow crown and dark panel joints.
    const section=[[-.31,-.13],[-.31,.13],[-.154,.37],[-.108,.89],
      [.108,.89],[.154,.37],[.31,.13],[.31,-.13]];
    const tones=['#777b7d','#b3b2ab','#aaa9a4','#e4e0d4','#959795','#bdbbb3','#777b7d'];
    for(let i=0;i<tones.length;i++){
      const p=section[i],q=section[i+1];
      quad(point(0,...p),point(1,...p),point(1,...q),point(0,...q),tones[i]);
    }
    for(const t of [0,1])for(let i=0;i<3;i++)
      quad(point(t,...section[i]),point(t,...section[i+1]),point(t,...section[6-i]),point(t,...section[7-i]),'#777973');
    box(a,ya+.61,b,.035,.51,.294,yaw,'#838580');
    if(Math.floor((x+z*.73)/3)%3===0)box(x,y+.83,z,.16,.089,.264,yaw,'#ffc448');
  }
  solid?.(x,z,len/2+.025,metal?.09:.23,yaw,Math.min(ya,yb)-.1,Math.max(ya,yb)+(metal?.81:.89));
}
