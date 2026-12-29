// OFM 14/13915/6260 way 50647950, river 23643833. Nicor, View Pyongyang
// 04 (2012) for stepped bank and lights. Landings from overhead imagery.
// Heights, planting, repetitions and stone sizes are estimated.
const tau=Math.PI*2,yaw=Math.atan2(-.974,-.225),c=Math.cos(yaw),s=Math.sin(yaw);
function at(u,v){return [921.2+c*u+s*v,1618.5-s*u+c*v]}
export const anchor=at(410,140),probes=[anchor,at(183,130),at(275,72),at(548,89),at(694,144)];
export function hardscape(e,n){
  const x=e-921.2,z=n-1618.5,u=c*x-s*z,v=s*x+c*z;
  return u>=182&&u<=716&&v>=60&&v<164;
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

  function slab(x,z,w,d,h,col,low){
    const a=x-w/2,b=x+w/2,f=z-d/2,g=z+d/2;
    const A=point(a,f,h),B=point(a,g,h),C=point(b,g,h),D=point(b,f,h);
    quad(A,B,C,D,col);
    if(low==null)return;
    const E=point(a,f,low),F=point(a,g,low),G=point(b,g,low),H=point(b,f,low);
    quad(B,F,G,C,col);quad(A,E,F,B,col);quad(D,H,E,A,col);quad(C,G,H,D,col);
  }
  for(const [u,v] of [[258,150],[294,151],[390,153],[427,154]]){
    slab(u,v,.68,.68,.57,0x827d71,.1);
    slab(u,v,.26,.26,6.1,0xe0d8c7,.57);
    slab(u,v,3.5,.18,6.24,0xaba99d,6.06);
    for(let i=-2;i<=2;i++){
      slab(u+i*.76,v,.4,.4,6.66,0xfff7dc,6.24);
      slab(u+i*.76,v,.45,.45,6.72,0x8d8d84,6.66);
    }
  }
  return {root:finish('Taedong · landing lights'),blocks,rings:[]};
}
export function garden(T,ground){
  const {quad,finish}=batch(T),samples=new Map();
  function height(x,z){
    const key=Math.round(x*50)*100000+Math.round(z*50);
    if(!samples.has(key))samples.set(key,ground(x,z));
    return samples.get(key);
  }
  function p(u,v,h){
    const [x,z]=at(u,v);return [x,h+height(x,z),z];
  }

  // Treads are thin skins on the walkable grade. Sample the mesh at each
  // strip midpoint so the long nosings follow either bank after tile updates.
  function flight(x,w,start,end,n){
    const count=Math.ceil(w/4);
    for(let j=0;j<n;j++){
      const a=start+(end-start)*j/n,b=start+(end-start)*(j+1)/n;
      for(let i=0;i<count;i++){
        const u=x+w*(i/count-.5),v=u+w/count;
        function q(t,z,h){
          const [X,Z]=at(t,z);
          return [X,height(...at(t,(a+b)/2))+h,Z];
        }
        const A=q(u,a,.148),B=q(u,b,.148),C=q(v,b,.148),D=q(v,a,.148);
        quad(A,B,C,D,(i+j)%4?0xd3cec4:0xcec8bf);
        quad(B,q(u,b,-.23),q(v,b,-.23),C,0x928e86);
        quad(q(u,b-.042,.155),q(u,b,.155),q(v,b,.155),q(v,b-.042,.155),0xe5dfd3);
        if(!i)quad(A,q(u,a,-.24),q(u,b,-.23),B,0xaaa69b);
        if(i===count-1)quad(C,q(v,b,-.23),q(v,a,-.24),D,0xaaa69b);
      }
    }
  }
  let seed=594906;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function shrub(x,z,r,y){
    const h=r*(1.23+.36*rand()),turn=tau*rand();
    const tint=[0x335638,0x3f6043,0x476845,0x486341][Math.floor(rand()*4)];
    const point=(i,k)=>{
      const a=turn+tau*i/7,spread=r*(1+.09*Math.cos(3*a))*[.8,1,.52,.024][k];
      return [x+spread*Math.cos(a),y+h*[-.18,.27,.71,1][k],z+spread*Math.sin(a)];
    };
    for(let i=0;i<7;i++)for(let k=0;k<3;k++)quad(point(i,k),point(i+1,k),point(i+1,k+1),point(i,k+1),tint);
  }
  function walk(line,w,h=.115){
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[X,Z]=line[i],a=X-x,b=Z-z,d=Math.hypot(a,b),n=Math.ceil(d/1.75);
      const q=(j,k)=>p(x+j*a/n-b*k*w/d,z+j*b/n+a*k*w/d,h);
      for(let j=0;j<n;j++)quad(q(j,-.5),q(j,.5),q(j+1,.5),q(j+1,-.5),j%3?0xc6beb0:0xcac2b6);
    }
  }
  walk([[182,70],[275,71]],4);
  walk([[182,107.7],[480,115.3],[485,118],[492,124],[496,132],[498,140]],4.6);
  walk([[406,86.6],[716,94.9]],4.8);
  walk([[596,61.5],[700,64.5],[709,66.3]],4.2);
  for(const [u,start,mid,end,w] of [[275,51,107,129,8],[409,62,87,134,10],[548,63,90,137,6],[693,64,94,141,8]]){
    walk([[u,start],[u,70]],w);
    flight(u,w,70,mid,Math.ceil((mid-70)*1.55));
    flight(u,w,mid,end,Math.ceil((end-mid)*1.1));
  }
  flight(647,3,69,93,40);
  walk([[647,69],[693,70]],3,.13);
  // Cut-stone edge, two projecting light platforms and sloping revetment.
  const bank=[[182,145],[256,146],[256,152],[296,153],[296,148],[334,146.4],[388,149],[388,155],[429,156],[429,149.5],[716,154.6]];
  for(let i=1;i<bank.length;i++){
    const [x,z]=bank[i-1],[X,Z]=bank[i],n=Math.ceil(Math.hypot(X-x,Z-z)/2.5);
    function q(j,k,h){
      const u=x+(X-x)*j/n,v=z+(Z-z)*j/n;
      return p(u,v-k,h);
    }
    for(let j=0;j<n;j++){
      if(X>x){
        const row=(j,k)=>{const u=x+(X-x)*j/n;return p(u,(128.6+.016*(u-182))*(1-k)+(z+(Z-z)*j/n-.48)*k,.108)};
        for(let r=0;r<6;r++)quad(row(j,r/6),row(j,(r+1)/6),row(j+1,(r+1)/6),row(j+1,r/6),r===0?0xb1aa9d:j%3?0xd0c9bc:0xcbc4b9);
        quad(q(j,.55,.2),q(j,0,.2),q(j+1,0,.2),q(j+1,.55,.2),0xe3dbce);
      }
      const step=X>x&&z<152?.39:0;
      for(let r=0;r<8;r++){
        const h=.2-r*.68,k=-r*step;
        quad(q(j,k,h),q(j,k,h-.68),q(j+1,k,h-.68),q(j+1,k,h),j%2?0x989387:0x928e83);
        if(step)quad(q(j,k,h-.68),q(j,k-step,h-.68),q(j+1,k-step,h-.68),q(j+1,k,h-.68),0xb9b4a8);
      }
    }
  }
  for(let u=188;u<684;u+=7+rand()*6){
    if([275,409,548,647].some(x=>Math.abs(u-x)<9))continue;
    for(const v of [78,101,122]){
      if(v===101&&u<490||v===122&&u>466&&u<508||rand()<.16)continue;
      const [x,z]=at(u,v+rand()*4),r=2.3+rand()*1.7,H=2.7+rand()*2;
      const y=height(x,z);
      for(let i=0;i<5;i++){
        const a=i*tau/5,b=(i+1)*tau/5;
        const trunk=(t,h)=>[x+.19*Math.cos(t),y+h,z+.19*Math.sin(t)];
        quad(trunk(a,-.45),trunk(b,-.45),trunk(b,H+1),trunk(a,H+1),0x665242);
      }
      shrub(x,z,r,y+H);
      shrub(x+r*.55,z+.4,r*.78,y+H-.55);
      if(rand()<.5)shrub(x-1,z,.95,y);
    }
  }
  return finish('Juche south promenade · Taedong Bridge');
}
