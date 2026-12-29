// Kaeson Youth Park, OSM way 262248373 and ride nodes (14/13915/6258).
// Static silhouettes in the local park grades. No ride controller or riders.
// Inertia Airplane Car envelope from RCDB 9205. Curves and car detail inferred.
export const anchor=[394,-1748];
export const probes=[anchor,[294,-1721],[328,-1695],[341,-1742],[479,-1827],[545,-1810],[270,-1684],[449,-1779]];
const yaw=.475,tau=2*Math.PI,cos=Math.cos,sin=Math.sin;
const main=[[270.4,-1684.3],[380.3,-1743.2],[394,-1748],[405.4,-1756.7],[508.8,-1809.1],[517.2,-1815.6],[550,-1829]];
export function hardscape(e,n){
  if(e<259||e>575||n<-1850||n>-1668)return false;
  if(Math.abs(n+1684+(e-270)*.527)<8)return true;
  return probes.some(([x,z],i)=>Math.hypot(x-e,z-n)<[18,18,17,16,16,28,6,5][i]);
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

  const white=0xe8e6d5,red=0xc73933,blue=0x2775aa,gold=0xf2ba29,rose=0xca5662,
    green=0x418966,steel=0xa1acaa,stone=0xbebbb3,black=0x424d54,cream=0xffe8a1;
  let X,Z,H,C,S;
  function base(x,z,y,w,d,top,a=yaw){
    X=x;Z=z;H=y-31;C=cos(a);S=sin(a);
    blocks.push([x,z,w,d,a,H-.8,H+top]);
  }
  function p(x,y,z){return [X+x*C+z*S,H+y,Z-x*S+z*C]}
  const pol=(a,r,h)=>p(r*cos(a),h,r*sin(a));
  function box(x,y,z,w,h,d,col){
    function q(i,k){return p(x+(i<2?-1:1)*w/2,y+k*h,z+(i===1||i===2?1:-1)*d/2)}
    quad(q(0,1),q(1,1),q(2,1),q(3,1),col);
    quad(q(3,0),q(2,0),q(1,0),q(0,0),col);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      quad(q(i,0),q(j,0),q(j,1),q(i,1),col);
    }
  }
  function bar(a,b,r,col){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],d=Math.hypot(dx,dy,dz);
    if(d<.00001)return;
    const f=Math.hypot(dx,dz),u=f?dz/f:1,v=f?-dx/f:0;
    function q(t,i){
      const l=i<2?r:-r,m=(i===1||i===2?r:-r)/d;
      return [t[0]+u*l+v*dy*m,t[1]+(u*dz-v*dx)*m,t[2]+v*l-u*dy*m];
    }
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      quad(q(a,i),q(b,i),q(b,j),q(a,j),col);
    }
  }
  function band(h,r,H,R,col,n=32){
    for(let i=0;i<n;i++){
      const a=i*tau/n,b=(i+1)*tau/n;
      quad(pol(a,r,h),pol(a,R,H),pol(b,R,H),pol(b,r,h),Array.isArray(col)?col[i%col.length]:col);
    }
  }
  function disk(h,r,t,col){
    band(h-t,r,h,r,col);band(h,r,h,.001,col);
  }
  function chairs(h,r,n,chain){
    for(let i=0;i<n;i++){
      const a=i*tau/n,col=[blue,red,green,gold][i%4],b=.25/r;
      const f=(k,y,l)=>pol(a+k*b,r+l,h+y);
      for(const k of [-1,1]){
        if(chain)bar(f(k,.22,0),f(k,chain,0),.019,steel);
        bar(f(k,0,0),f(k,.52,-.24),.041,col);
      }
      quad(f(-1,0,-.14),f(1,0,-.14),f(1,0,.39),f(-1,0,.39),col);
      quad(f(-1,0,-.14),f(-1,.58,-.26),f(1,.58,-.26),f(1,0,-.14),col);
    }
  }
  // Lattice drop tower inside the mapped circulation ring.
  base(394.8,-1747.9,31,13,13,48);
  disk(.19,10,.86,stone);disk(.45,7.8,.26,blue);
  for(let j=0;j<18;j++){
    const h=.45+2.5*j;
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2,b=a+Math.PI/2;
      bar(pol(a,1.6,h),pol(a,1.6,h+2.5),.158,white);
      bar(pol(a,1.6,h),pol(b,1.6,h),.082,steel);
      bar(pol(a,1.6,h),pol(b,1.6,h+2.5),.081,white);
      if(!coarse)bar(pol(a,1.6,h+2.5),pol(b,1.6,h),.052,white);
    }
  }
  for(let j=0;j<8;j++)band(45.45+j*.32,2.38,45.77+j*.32,2.38,j%2?blue:red,12);
  disk(48.1,2.45,.17,white);disk(1.2,3.14,.65,red);chairs(1.34,2.55,20,0);
  // Triple-deck carousel, striped canopy and banded cornices.
  base(341,-1742,29,15.6,15.6,13.8);
  disk(.22,11,.9,stone);
  for(let k=0;k<3;k++){
    const h=.54+3.16*k,r=8.4-k*.56;
    disk(h,r,.33,rose);disk(h+.074,r,.09,cream);disk(h+3.13,2.55,3.06,[white,rose,cream,blue]);
    for(let j=0;j<24;j++){
      const a=j*tau/24;
      bar(pol(a,r-.4,h),pol(a,r-.4,h+3.15),.064,gold);
      bar(pol(a,r,h+.8),pol(a+tau/24,r,h+.8),.043,white);
      if(j%2===0){
        bar(pol(a,r-1.8,h),pol(a,r-1.8,h+3.1),.041,steel);
        bar(pol(a-.11,r-1.8,h+.83),pol(a+.11,r-1.8,h+.83),.24,j%4?blue:rose);
      }
    }
  }
  band(9.7,8.4,10.58,8.4,[rose,cream,blue,cream]);
  band(10.58,8.4,13.6,.11,[red,white,rose,cream]);
  // Circular swing with paired chains.
  base(479,-1827,34,15,15,12);
  band(-.8,12,.25,12,0xa56852,8);band(.25,12,.25,.1,0xbc775f,8);
  band(.27,9.95,.27,9.4,white);
  for(let j=0;j<5;j++)bar(pol(j*tau/5,1,.7),pol(j*tau/5,9,.44),.163,white);disk(.53,8,.32,blue);
  band(.53,2.6,4.4,1.27,[red,cream]);band(4.4,1.27,8.56,2.93,[blue,white]);
  band(8.31,8.32,9.84,8.68,[rose,cream,blue,gold]);
  band(9.84,8.68,12.03,.05,[red,white,rose,cream]);
  for(let i=0;i<24;i++)bar(pol(i*tau/24,1.6,8.28),pol(i*tau/24,8.32,8.47),.09,cream);
  chairs(1.22,7.56,32,7.28);chairs(1.31,5.95,24,7.19);

  // Orbiting disk in its curved steel trough.
  base(294,-1721,27.5,27,11,7);
  box(0,-.55,0,28,.82,11.5,stone);
  for(const z of [-2.4,2.4]){
    const rail=x=>p(x,1.38+.028*x*x,z);
    for(let x=-13;x<13;x++){
      bar(rail(x),rail(x+1),.144,gold);
      if(x%2===0)bar(p(x,.21,z),rail(x),.11,blue);
    }
  }
  disk(2.05,5.6,.58,red);disk(2.14,5.72,.13,gold);chairs(2.31,4.9,24,0);
  // Faceted pool outline around the swing boat. The ship hangs at rest.
  base(328.3,-1695.8,27.5,24,13.3,14);
  const pool=[[-13,-2],[-9,-6.3],[9,-6.3],[13,-2],[13,2],[9,6.3],[-9,6.3],[-13,2]];
  for(let j=0;j<pool.length;j++){
    const [a,b]=pool[j],[x,z]=pool[(j+1)%8];
    quad(p(a,.19,b),p(x,.19,z),p(0,.19,.01),p(0,.19,0),0x599997);
    bar(p(a,.22,b),p(x,.22,z),.23,white);
  }
  for(const k of [-1,1]){
    for(const j of [-1,1]){
      bar(p(0,13.8,k*2.8),p(j*7,.1,k*5.54),.245,red);
      bar(p(0,13.5,k*2.3),p(j*5,2.5,k*2.3),.14,gold);
    }
    for(let i=-9;i<9;i++){
      const q=(u,l)=>p(u,1.16+Math.pow(u/9,4)*1.92+l,k*(2+.26*l));
      quad(q(i,0),q(i,1.55),q(i+1,1.55),q(i+1,0),0x904538);
      bar(q(i,1.55),q(i+1,1.55),.09,cream);
      bar(q(i,.42),q(i+1,.42),.092,blue);
    }
  }
  bar(p(0,13.56,-3.13),p(0,13.56,3.13),.32,steel);
  for(let x=-8;x<=8;x++)box(x,1,0,1,1.45+Math.pow(x/9,4)*1.92,4.2,0xa97549);
  // Twin helices and raised returns fit the 48.3 x 25 m red frame.
  base(545,-1810,38,48.3,25,15.25,.454);
  box(0,-.93,0,48.3,1.18,25,stone);
  box(0,.25,10.42,47,1.39,3.99,0xdccba8);
  for(const k of [-1,1])for(let i=0;i<16;i++){
    const a=i*tau/16,top=i%2?10.5:13.1;
    const q=(u,h)=>p(k*13.7+10*cos(u),h,9.8*sin(u)-.91);
    bar(q(a,.25),q(a,top),.134,red);
    if(!coarse)bar(q(a,2),q(a+tau/16,9),.057,red);
  }
  for(let x=-13;x<=13;x+=6.5)for(const z of [-9.8,-3,3,8.45]){
    bar(p(x,.25,z),p(x,13.1,z),.146,red);
    bar(p(x,13,z),p(x,13,z+3),.114,red);
  }
  function track(points){
    const curve=new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q)),true);
    let prev;
    const count=coarse?182:322;
    for(let j=0;j<=count;j++){
      const t=j/count,q=curve.getPoint(t),v=curve.getTangent(t),a=Math.atan2(v.z,v.x);
      const rail=k=>p(q.x-k*sin(a),q.y,q.z+k*cos(a));
      const next=[rail(-.57),rail(.57)];
      if(prev)for(let k=0;k<2;k++)bar(prev[k],next[k],.095,gold);
      bar(...next,.082,gold);
      if(j%7===0)bar(rail(0),p(q.x,.21,q.z),.105,red);
      prev=next;
    }
  }
  const trackPoints=[[-13,3.8,7.4],[13,3.8,7.4]];
  for(let j=1;j<=32;j++){
    const a=Math.PI/2-j*tau/13;
    trackPoints.push([13.6+8.65*cos(a),3.8+j*.351,8.65*sin(a)-.92]);
  }
  trackPoints.push([0,14.8,-8.1],[-14,11.6,-9.48],[-22,10.4,-3],[-18,9.9,4],
    [0,9.6,2.65],[13,10.1,-4.4],[18,8.58,-.8],[12,7.46,3.1],[0,6,-2.65],
    [-13,6.44,-6],[-20,5.87,-1],[-19,4.6,5]);
  track(trackPoints);
  return {root:finish('Kaeson · six ride exteriors'),blocks,rings:[]};
}
export function garden(T,ground){
  const {quad,finish}=batch(T);
  const height=(x,z)=>ground(x,z),tau=2*Math.PI;
  function pave(a,b,w){
    const [x,z]=a,[e,n]=b,dx=e-x,dz=n-z,d=Math.hypot(dx,dz),m=Math.ceil(d/1.44);
    function q(i,l,h){
      const X=x+(dx*i/m+dz*l/d),Z=z+(dz*i/m-dx*l/d);
      return [X,height(X,Z)+h,Z];
    }
    for(let j=0;j<m;j++){
      for(let i=-3;i<3;i++){
        const u=i*w/3,v=(i+1)*w/3;
        quad(q(j,u,.104),q(j,v,.104),q(j+1,v,.104),q(j+1,u,.104),j%6?0xd3cec3:0xc3bfb6);
      }
      for(const k of [-1,1])quad(q(j,k*w,.118),q(j,k*(w+.2),.118),q(j+1,k*(w+.2),.118),q(j+1,k*w,.118),0xaa9991);
    }
  }
  for(let i=1;i<main.length;i++)if(i!==2&&i!==3)pave(main[i-1],main[i],4.48);
  for(const [x,z,X,Z,w] of [[301,-1701,296,-1715,2],[313,-1707,321,-1701,2.7],[343,-1723,342,-1734,2.5],[493,-1801,484,-1819,2.7],[509,-1809,522,-1782,1.85],[522,-1782,551,-1794,1.85]])pave([x,z],[X,Z],w);
  for(let j=0;j<54;j++){
    const f=(k,r)=>[394+r*cos(k*tau/54),-1748+r*sin(k*tau/54)];
    const q=(k,r)=>{const [x,z]=f(k,r);return [x,height(x,z)+.132,z]};
    for(let r=9;r<19;r+=2)quad(q(j,r),q(j+1,r),q(j+1,r+2),q(j,r+2),r===11?0xbb9180:0xd5d0c5);
  }
  let seed=262248;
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

  for(const [x,z,e,n,N] of [[277,-1696,285,-1701,7],[310,-1713,326,-1721,10],[347,-1717,375,-1732,15],[361,-1742,374,-1749,9],[414,-1753,428,-1760,8],[432,-1778,442,-1783,7],[450,-1786,488,-1806,19],[460,-1776,467,-1780,6]]){
    for(let i=0;i<N;i++){
      const t=(i+.5)/N;
      shrub(x+(e-x)*t,z+(n-z)*t,.67+.41*rand());
    }
  }
  return finish('Kaeson · diagonal avenue');
}
