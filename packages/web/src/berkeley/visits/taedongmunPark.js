// Taedongmun Park (OSM 235118863) and east stair of Kim Il Sung Square.
// Local east/south metres from Mansu Hill. OpenFreeMap 14/13915/6260.
// OSM 473827543 apron, 2364383 river. 2018 David Clayton Ellsworth view
// from Juche Tower and later overhead imagery. Stair count and planting estimated.
export const anchor=[240.5,1456.7];
export const probes=[anchor,[316,1285],[288,1267],[292,1170],[340,1220],[291,1463],[373,1141]];
const yaw=-Math.atan2(.238,.971),c=Math.cos(yaw),s=Math.sin(yaw),tau=2*Math.PI;
function at(u,v){return [257.9+c*u+s*v,1440.4-s*u+c*v]}
const bank=[[37,-351.9],[41.3,-332],[47.3,-326.8],[48.5,-250.2],[36.2,-249.5],
  [37.1,-211.1],[38.5,-19.9],[41.8,-20.3],[43.3,60],[39.5,60],[39.95,105]];
const parkWalk=[[262.1,1410.7],[304.3,1281.7],[322.8,1286.8]];
export function hardscape(x,z){
  if(z<1090||z>1556||x<180||x>395)return false;
  const u=c*(x-257.9)-s*(z-1440.4),v=s*(x-257.9)+c*(z-1440.4);
  if(u>18&&u<49)return true;
  if(u>=-59&&u<=20&&v>=-29&&v<=70)return true;
  if(z>1281&&z<1411&&Math.abs(x-304.3+(z-1281.7)*.327)<2.6)return true;
  return Math.hypot((x-292)*.68,z-1173)<11;
}
function batch(T){
  const pos=[],rgb=[],indices=[],colour=new T.Color();
  function vertex([x,h,z],tint){
    colour.setHex(tint);
    pos.push(x,h,z);rgb.push(colour.r,colour.g,colour.b);return pos.length/3-1;
  }
  function quad(a,b,d,e,tint){
    const k=vertex(a,tint);vertex(b,tint);vertex(d,tint);vertex(e,tint);
    indices.push(k,k+1,k+2,k,k+2,k+3);
  }
  function finish(name){
    const root=new T.Group(),geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geo.setIndex(indices);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    mesh.receiveShadow=true;root.name=name;root.add(mesh);return root;
  }
  return {quad,finish};
}
export function build(T,coarse){
  const {quad,finish}=batch(T),blocks=[];
  const point=(u,v,h)=>{const [x,z]=at(u,v);return [x,h,z]};
  // The level apron and each shallow riser share a single collision datum.
  function step(l,r,a,b,y,tint){
    const A=point(l,a,y),B=point(l,b,y),C=point(r,b,y),D=point(r,a,y);
    const E=point(l,a,y-1.7),F=point(l,b,y-1.7),G=point(r,b,y-1.7),H=point(r,a,y-1.7);
    quad(A,B,C,D,tint);quad(C,G,H,D,0xb0a99c);
    quad(A,D,H,E,0xafa99e);quad(C,B,F,G,0xafa99e);
    const [x,z]=at((r+l)/2,(b+a)/2);
    blocks.push([x,z,r-l,b-a,yaw,y-1.71,y]);
    if(!coarse)for(let v=a+2.5;v<b;v+=2.5){
      quad(point(l,v,y+.004),point(l,v+.019,y+.004),point(r,v+.019,y+.004),point(r,v,y+.004),0xa19d94);
    }
  }
  step(-8,0,0,40.4,.115,0xd1ccc1);
  for(let j=0;j<50;j++){
    const l=j*.38,r=l+.38,h=.115-(j+1)*.17;
    step(l,r,0,40.4,h,j%3===0?0xe0dbd1:0xd8d4ca);
    quad(point(r-.044,0,h+.004),point(r-.044,40.4,h+.004),point(r,40.4,h+.004),point(r,0,h+.004),0xc1bbb1);
  }
  // Thin stone cheeks follow the treads, leaving both landings open.
  for(const a of [-.38,40.4])for(let j=0;j<25;j++){
    step(j*.76,(j+1)*.76,a,a+.38,.33-.34*j,0xd3cdc2);
  }
  // Continuous road-level walk above the DEM's rapid drop to the water.
  // The near edge follows the service lane; leave the cross streets open.
  for(let i=1;i<bank.length;i++){
    const [u,v]=bank[i-1],[U,V]=bank[i];
    if(V-v<2||v< -220)continue;
    const count=Math.ceil((V-v)/2);
    for(let j=0;j<count;j++){
      const f=(j+.5)/count,t=v+(V-v)*f;
      const left=31.5+.011*t,right=u+(U-u)*f-.37;
      const [x,z]=at((left+right)/2,t);
      blocks.push([x,z,right-left,(V-v)/count+.02,yaw,-10.6,-8.422]);
    }
  }
  return {root:finish('Ansae · east stair'),blocks,rings:[]};
}
export function garden(T,ground){
  const {quad,finish}=batch(T),samples=new Map();
  function height(x,z){
    const key=Math.round(x*50)*100000+Math.round(z*50);
    if(!samples.has(key))samples.set(key,ground(x,z));
    return samples.get(key);
  }
  function p(u,v,h){
    // Sample the landward shoulder instead of the water-clipped DEM
    // at the last metre of the quay. Keep the coping level across its width.
    const [x,z]=at(u,v),edge=Math.min(u,32+.011*v);
    const [px,pz]=at(edge,v);
    if(v>=-211.1&&v<=105)return [x,h+height(...anchor)-8.5,z];
    return [x,h+height(px,pz),z];
  }
  // Subdivide in both directions to keep the shoulders on the changing
  // bank and preserve the existing downhill road. Do not cover the river.
  function paving(a,b,low,high,n,width,origin){
    let prev;
    for(let j=0;j<=n;j++){
      const f=j/n,v=a+(b-a)*f,far=low+(high-low)*f,near=origin(v);
      const row=[];
      for(let k=0;k<=width;k++)row.push(p(near+(far-near)*k/width,v,.078));
      if(prev)for(let k=0;k<width;k++){
        quad(prev[k],row[k],row[k+1],prev[k+1],(k+2*j)%5===1?0xc9c4b9:0xd4cfc5);
      }
      prev=row;
    }
  }
  // Shoulder beside the mapped service road at the bottom of the stairs.
  const road=v=>31.5+.011*v;
  for(let i=1;i<bank.length;i++){
    const [u,v]=bank[i-1],[U,V]=bank[i];
    if(V-v>2)paving(v,V,u-1.05,U-1.05,Math.ceil((V-v)/1.44),Math.ceil(Math.max(U,u)-road(v)),road);
    const d=Math.hypot(U-u,V-v),N=Math.ceil(d/2.25);
    for(let j=0;j<N;j++){
      const a=j/N,b=(j+1)/N;
      const q=(t,l,h)=>p(u+(U-u)*t-l,v+(V-v)*t,h);
      const A=q(a,1.05,.14),B=q(b,1.05,.14),C=q(b,.37,.14),D=q(a,.37,.14);
      quad(A,B,C,D,j%2?0xc7c2b4:0xccc5bb);
      quad(D,C,q(b,.37,-5.7),q(a,.37,-5.7),0x98948b);
      quad(A,q(a,1.05,.034),q(b,1.05,.034),B,0xb1aa9d);
      // Low open riverside railing. Panels follow individual grade samples.
      if(Math.abs(V-v)<2)continue;
      for(const h of [.53,.99]){
        quad(q(a,.75,h),q(b,.75,h),q(b,.75,h+.055),q(a,.75,h+.055),0x8a928e);
        quad(q(a,.75,h+.055),q(b,.75,h+.055),q(b,.66,h+.055),q(a,.66,h+.055),0xb5b5ac);
      }
      quad(q(a,.77,.14),q(a+.062,.77,.14),q(a+.062,.77,1.07),q(a,.77,1.07),0xb8b7ae);
      quad(q(a,.77,.14),q(a,.64,.14),q(a,.64,1.07),q(a,.77,1.07),0x8e938f);
    }
  }

  // OSM 5064795 leads from the square's northern corner to the bank.
  function walk(line,w){
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[e,n]=line[i],u=e-x,v=n-z,d=Math.hypot(u,v),N=Math.ceil(d/1.36);
      const q=(j,l,h)=>{
        const X=x+u*j/N+l*v/d,Z=z+v*j/N-l*u/d;
        return [X,height(X,Z)+h,Z];
      };
      for(let j=0;j<N;j++){
        quad(q(j,-w,.087),q(j+1,-w,.087),q(j+1,w,.087),q(j,w,.087),0xd7d2c5);
        for(const k of [-1,1])quad(q(j,k*w,.104),q(j+1,k*w,.104),q(j+1,k*(w+.17),.104),q(j,k*(w+.17),.104),0xa89e8d);
      }
    }
  }
  walk(parkWalk,2.03);
  // Small oval in the northern forecourt, and paired narrow lawn borders.
  const X=292,Z=1173;
  const local=(u,v,h)=>{
    const x=X+c*u+s*v,z=Z-s*u+c*v;
    return [x,height(x,z)+h,z];
  };
  function oval(t,r,h){
    return local(10.7*Math.cos(t)*r,6.2*Math.sin(t)*r,h);
  }
  for(let j=0;j<64;j++){
    const a=tau*j/64,b=tau*(j+1)/64;
    for(const [r,R,h,tint] of [[0,.36,.12,0x709044],[.36,.66,.12,0x729347],
      [.66,.71,.171,0xbdb59e],[.71,1,.081,0xd6cdbb],[1,1.33,.078,0xc7c0b6]]){
      quad(oval(a,r,h),oval(b,r,h),oval(b,R,h),oval(a,R,h),tint);
    }
    quad(oval(a,.71,.171),oval(b,.71,.171),oval(b,.71,.069),oval(a,.71,.069),0xa39a88);
  }
  for(const side of [-1,1])for(let j=0;j<14;j++){
    const a=j-7,b=a+1;
    const q=(u,v,h)=>local(u,v*side,h);
    quad(q(a,10,.09),q(b,10,.09),q(b,12.5,.09),q(a,12.5,.09),0x6c8c48);
    for(const v of [9.86,12.5])quad(q(a,v,.16),q(b,v,.16),q(b,v+.16,.16),q(a,v+.16,.16),0xc2bba9);
  }
  // Low evergreen understorey, clear of the street trees and paths.
  let seed=235118;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function shrub(x,z,r){
    const y=height(x,z),h=r*(1.23+.36*rand()),turn=tau*rand();
    const tint=[0x335638,0x3f6043,0x476845,0x486341][Math.floor(rand()*4)];
    const point=(i,k)=>{
      const a=turn+tau*i/7,spread=r*(1+.09*Math.cos(3*a))*[.8,1,.52,.024][k];
      return [x+spread*Math.cos(a),y+h*[-.18,.27,.71,1][k],z+spread*Math.sin(a)];
    };
    for(let i=0;i<7;i++)for(let k=0;k<3;k++)quad(point(i,k),point(i+1,k),point(i+1,k+1),point(i,k+1),tint);
  }
  for(const [x,z,X,Z,N] of [
    [272,1153,265,1178,11],[258,1201,246,1241,15],[241,1268,225,1335,22],
    [223,1348,214,1387,14],[276,1313,253,1387,21],[309,1174,298,1223,16],
    [289,1296,282,1316,8],[237,1518,226,1550,11]
  ]){
    for(let j=0;j<N;j++){
      const t=(j+.5)/N;
      shrub(x+(X-x)*t+rand()-.5,z+(Z-z)*t+rand()-.5,.75+.78*rand());
    }
  }
  return finish('Taedongmun Park · 대동문공원');
}
