// Juche Tower Park, local u along the bank (SSE), v toward the river.
// OSM 14/13915/6260. Winter state of the twin basins. Heights and
// planting are estimates. The tower, its stairs and sculpture are separate.
export const anchor=[921.2,1618.5];
const tau=Math.PI*2,yaw=Math.atan2(-.974,-.225), c=Math.cos(yaw),s=Math.sin(yaw);
function at(u,v){return [anchor[0]+c*u+s*v,anchor[1]-s*u+c*v]}
export const probes=[anchor,at(0,139),at(0,93),at(-173,123),at(173,125),at(-121,79),at(121,79)];
export function hardscape(e,n){
  const x=e-anchor[0],z=n-anchor[1],u=Math.abs(c*x-s*z),v=s*x+c*z;
  return u<=182&&v>=-72&&v<=152;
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
  function terrace(x,z,w,d){
    slab(x,z,w,d,.085,0xcfc8bd);
    if(!coarse){
      for(let i=x-w/2+2;i<x+w/2-.1;i+=2)slab(i,z,.026,d,.093,0xb3aea7);
      for(let j=z-d/2+1.3;j<z+d/2-.1;j+=1.3)slab(x,j,w,.023,.094,0xbab4ab);
    }
  }
  terrace(0,0,90,144);
  for(const sign of [-1,1]){
    terrace(sign*111,-5,132,58);
    terrace(sign*54.25,-40,18.5,12);
    terrace(sign*54.25,29,18.5,10);
    terrace(sign*69,-59.75,11,28.5);
    terrace(sign*69,48,11,48);
    terrace(sign*126,36.5,103,7);
    terrace(sign*174,56.25,7,31.5);
    terrace(sign*122.5,68.8,96,6.4);
    terrace(sign*174,-54,7,40);
    terrace(sign*122.5,-42.25,96,4);
    for(const i of [106,139])terrace(sign*i,28.5,8.5,9);
    // Bluish granite joint courses along both avenues, short of the artworks.
    for(const v of [-20,-13,11,19])slab(sign*110,v,130,.32,.113,0x9e9c96);
    for(const u of [32,41])slab(sign*u,0,.34,143.5,.119,0xa6a199);
    // Two tiered dry fountain beds, OSM 594906092 / 594906094.
    const X=sign>0?123.1:-123.6,Z=sign>0?55.05:54.23;
    slab(X,Z,76.5,21.42,.127,0xb7b2a8,.02);
    slab(X,Z,71.8,3.2,.135,0x96958d);
    function rim(w,d,t,h,tint){
      for(const k of [-1,1]){
        slab(X+k*(w-t)/2,Z,t,d,h,tint,.125);
        slab(X,Z+k*(d-t)/2,w-2*t,t,h,tint,.125);
      }
    }
    rim(76.5,21.42,.69,.54,0xd7d0c2);
    rim(73.9,18.6,.42,.344,0xc7bfb3);
    rim(72.7,4,.4,.247,0xddd6cb);
    for(let i=-11;i<=11;i++){
      slab(X+i*3.1,Z,.064,17.65,.152,0x89867c);
      for(const k of [-1,1]){
        slab(X+i*3.1,Z+k*7.96,.4,.38,.215,0x716f63,.125);
        if(!coarse)slab(X+i*3.1,Z+k*7.96,.16,.16,.267,0x464945,.215);
      }
    }
    blocks.push([...at(X,Z),76.5,21.42,yaw,-.25,.54]);
    // Clipped rectangular end beds and the quartered axial beds.
    function hedge(x,z,w,d,h){
      slab(x,z,w+.24,d+.24,.18,0xc5bfb0,0);
      slab(x,z,w,d,h-.08,0x43603c,.18);
      slab(x,z,w-.16,d-.14,h,0x57744a,h-.08);
    }
    for(const x of [79.65,166.25])for(let i=0;i<6;i++)hedge(sign*x,41.8+i*2.19,7.83,1.81,.51+i*.046);
    for(const k of [-1,1]){
      hedge(sign*54.4,k*65,11.5,11.65,.78);
      for(const x of [50.35,58.38])hedge(sign*x,k*51.8,5.62,11.1,.65);
    }
    // Six stepped cruciform parterres centered opposite the sculpture groups.
    for(const x of [90,122.9,155.9]){
      const u=sign*x-(sign<0?.68:0);
      slab(u,-.4,16,10.4,.146,0xb6ad96,.05);
      slab(u,-.4,10.4,16,.148,0xb6ad96,.05);
      hedge(u,-.4,9.6,9.6,.55);
      for(const k of [-1,1]){
        hedge(u+k*6.31,-.4,2.37,9.5,.47);
        hedge(u,-.4+k*6.31,9.5,2.37,.47);
      }
      slab(u,-.4,5.65,5.65,.83,0x37523a,.55);
    }
  }
  return {root:finish('Juche Tower Park · upper terraces'),blocks,rings:[]};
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
  function path(l,r,a,b,h=.1,col=0xc6c1b7){
    const n=Math.ceil((r-l)/2.5),m=Math.ceil((b-a)/1.55);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const u=l+i*(r-l)/n,v=u+(r-l)/n,z=a+j*(b-a)/m,w=z+(b-a)/m;
      quad(p(u,z,h),p(u,w,h),p(v,w,h),p(v,z,h),col);
    }
  }
  flight(-1,85,72,99,32);
  path(-43.5,41.5,99,107);
  path(-177,-43.5,98,104);
  flight(-1,85,107,128,43);
  for(const side of [-1,1]){
    for(const x of [69,174])path(side*x-3,side*x+3,72,104);
    path(side*71-11,side*71+11,130+2*side,145+2*side,.19,0xe0dcd1);
    flight(side*131,5.5,108,126,40);
  }
  // Trace both projecting quays, retaining the gently skewed waterline.
  const bank=[[-182,135.6],[-103,137.5],[-103.6,147.2],[-42.8,148.4],[-43,145.6],
    [40.9,148.1],[40.2,151.6],[100.6,151.4],[100.7,143.3],[182,145]];
  for(let i=1;i<bank.length;i++){
    const [x,z]=bank[i-1],[X,Z]=bank[i],dx=X-x,dz=Z-z,d=Math.hypot(dx,dz);
    const n=Math.ceil(d/2.28);
    for(let j=0;j<n;j++){
      const a=j/n,b=(j+1)/n;
      function q(t,k,h){return p(x+t*dx+k*dz/d,z+t*dz-k*dx/d,h)}
      if(dx>1){
        const base=u=>Math.abs(u)<42?128:124+.026*u;
        const row=(t,k)=>p(x+t*dx,base(x+t*dx)*(1-k)+(z+t*dz-.7)*k,.106);
        for(let k=0;k<12;k++)quad(row(a,k/12),row(a,(k+1)/12),row(b,(k+1)/12),row(b,k/12),0xd4cdc1);
      }
      quad(q(a,.89,.235),q(a,.15,.235),q(b,.15,.235),q(b,.89,.235),0xdad7cf);
      quad(q(a,.15,.235),q(a,.15,-5),q(b,.15,-5),q(b,.15,.235),j%2?0x938c80:0x979083);
      quad(q(a,.89,.235),q(a,.89,.018),q(b,.89,.018),q(b,.89,.235),0xaaa599);
    }
  }
  let seed=594906;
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

  for(const side of [-1,1]){
    // Seven square cuts west of each fountain. Keep the skyline clear
    // between the river steps and the bronze group.
    for(let k=0;k<7;k++){
      const u=side*(86.7+12*k),z=76.6;
      path(u-2.27,u+2.27,z-2.23,z+2.23,.4,0x51673a);
      for(let i=0;i<4;i++){
        const a=i<2?1:-1,b=i%2?1:-1;
        shrub(...at(u+a*1.08,z+b),1.26);
      }
    }
    for(const x of [86,109,134,158]){
      for(const offset of [-3,3]){
        const u=side*(x+offset),v=90+rand()*1.8;
        shrub(...at(u,v),2.64+rand()*.6);
        for(let k=0;k<5;k++)shrub(...at(u+2.18*Math.cos(k*1.257),v+2.18*Math.sin(k*1.257)),1.25+rand()*.4);
      }
    }
    for(let j=0;j<32;j++){
      const u=side*(79+2.81*j);
      shrub(...at(u,-57+rand()*6),1.9+rand()*1.21);
      shrub(...at(u,-65+rand()*2),1.51+rand()*.74);
    }
  }
  return finish('Juche Tower Park · Taedong embankment');
}
