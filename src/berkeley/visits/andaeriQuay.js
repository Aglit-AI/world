// Below Taedong Bridge. OSM 14/13915/6260 + 6261, shore 2364383,
// footways 5064795 and 17744187. Same axes and ground as Juche Park.
// u downstream, v riverwards, metres. 8 m estimated nominal lower grade.
const tau=2*Math.PI,yaw=Math.atan2(-.974,-.225),c=Math.cos(yaw),s=Math.sin(yaw);
function at(u,v){return [921.2+c*u+s*v,1618.5-s*u+c*v]}
export const anchor=at(1040,126);
export const probes=[anchor,at(720,95),at(753,126),at(847,98),at(1010,106),at(1171,111),at(1300,92)];
// Stations across outer paving and coping. Explicit returns at the small
// river projection. The upstream edge exactly meets the bridge apron.
const bank=[
  [716,138.2,153.75],[776,139.2,153.64],[785,139.27,153.58],
  [807.7,139.3,153.49],[807.7,139.3,158.41],[826,139.1,158.77],
  [849.27,127.1,159.21],[849.27,127.1,156.73],[856.5,124.72,153.33],
  [916.35,120.04,124.65],[1368,136.12,140.81]
];
const upper=[[716,94.9],[795.6,97.2],[840.6,96.3],[1006.8,104.6],[1238.2,113.1]];
function sample(line,u,k=1){
  for(let i=1;i<line.length;i++){
    const [l]=line[i-1],[r]=line[i];
    if(r>l&&r>=u)return line[i-1][k]+(line[i][k]-line[i-1][k])*(u-l)/(r-l);
  }
  return line[line.length-1][k];
}
export function hardscape(e,n){
  if(e<455||e>704||n<2270||n>2950)return false;
  const x=e-921.2,z=n-1618.5,u=x*c-z*s,v=x*s+z*c;
  if(u<716||u>1368||v<60)return false;
  if(v>sample(bank,u)-1.5||u<1240&&Math.abs(v-sample(upper,u))<3.35)return true;
  if(u>=792&&u<=862&&Math.abs(v-97.2-(u-795.6)*.504)<3.3)return true;
  return Math.abs(u-732)<4||Math.abs(u-1006.4)<3.25&&v>102;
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

  const stone=[0xc8c2b7,0xc6c1b7,0xcac5bc,0xc4bfb6,0xc9c3b9];
  function panel(u,U,l,r,L,R,y,color){
    quad(point(u,l,y),point(u,r,y),point(U,R,y),point(U,L,y),color);
  }
  function face(u,v,U,V,y,Y,col){
    quad(point(u,v,y),point(U,V,y),point(U,V,Y),point(u,v,Y),col);
  }
  function solid(a,b,l,r,h){
    blocks.push([...at((a+b)/2,(l+r)/2),b-a+.012,r-l,yaw,-2.6,h]);
  }
  for(let i=1;i<bank.length;i++){
    const [a,l,r]=bank[i-1],[b,L,R]=bank[i];
    if(a===b){
      face(a,r,b,R,0.210,-5.1,0x837e73);
      continue;
    }
    const N=Math.ceil((b-a)/(Math.abs(R-r)>4?.95:2.16));
    const count=Math.ceil((r-l+R-L)/3.32);
    for(let k=0;k<N;k++){
      const f=k/N,F=(k+1)/N,u=a+(b-a)*f,U=a+(b-a)*F;
      const near=l+(L-l)*f,far=r+(R-r)*f,Near=l+(L-l)*F,Far=r+(R-r)*F;
      const delta=(far-near-.54)/count,Delta=(Far-Near-.54)/count;
      for(let j=0;j<count;j++){
        const z=near+delta*j,Z=Near+Delta*j;
        panel(u,U,z,z+delta,Z,Z+Delta,0.210,stone[(i+j*3+k*7)%5]);
        if(!coarse&&j>0)panel(u,U,z,z+.022,Z,Z+.022,0.214,0xaba79d);
      }
      if(!coarse)panel(u,u+.022,near,far-.54,near,far-.54,0.215,0xadaaa1);
      panel(u,U,near,near+.22,Near,Near+.22,0.221,0xb3ad9f);
      panel(u,U,far-.54,far,Far-.54,Far,0.233,k%2?0xdbd6ca:0xd5d0c6);
      face(u,near,U,Near,0.214,-.78,0x999386);
      face(u,far,U,Far,0.233,-.31,0xbcb8ad);
      face(u,far,U,Far,-.31,-2.4,k%3?0x928d83:0x908b80);
      face(u,far,U,Far,-2.4,-5.14,k%2?0x827d71:0x7e796f);
      solid(u,U,(near+Near)/2,(far+Far)/2,0.210);
    }
  }
  return {root:finish('Taedong Bridge · lower east quay'),blocks,rings:[]};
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

  // Follow sampled grade rather than bridging between the upper and
  // lower paths with a horizontal slab. Shared ends use the same offsets.
  function walk(a,b,A,B,w,h,colour){
    const dx=A-a,dz=B-b,d=Math.hypot(dx,dz),n=Math.ceil(d/1.18);
    const q=(k,l,y)=>{
      const t=k/n;
      return p(a+dx*t-dz*l/d,b+dz*t+dx*l/d,y);
    };
    for(let j=0;j<n;j++){
      for(const side of [-1,1]){
        quad(q(j,0,h),q(j,w*side,h),q(j+1,w*side,h),q(j+1,0,h),colour);
        quad(q(j,w*side,h+.018),q(j,(w+.132)*side,h+.018),
          q(j+1,(w+.132)*side,h+.018),q(j+1,w*side,h+.018),0xada494);
      }
    }
  }
  for(let i=1;i<upper.length;i++)walk(...upper[i-1],...upper[i],1.8,.104,0xccc6b9);
  walk(734.2,96.6,731.5,139,1.8,.095,0xc7c0b2);
  walk(795.6,97.2,856.5,127.9,1.69,.083,0xd4cec4);
  // Narrow planting island flanked by the paired upper paths at the bridge.
  walk(730.4,91.3,731,69.2,1.1,.113,0xd4cfc6);
  walk(737.6,91.5,738.2,69.5,1.1,.113,0xd4cfc6);
  walk(730.4,91.3,737.6,91.5,1.14,.123,0xccc5b9);
  walk(731,69.2,738.2,69.5,1.14,.123,0xccc5b9);
  // Two circular beds on the inland side of the mid-height walk.
  for(const [u,v] of [[868,87],[895,88.3]]){
    const ring=(a,r,h)=>p(u+r*Math.cos(a),v+r*Math.sin(a),h);
    for(let j=0;j<32;j++){
      const a=tau*j/32,b=tau*(j+1)/32;
      for(const [r,R,h,col] of [[0,1.55,.176,0x687a44],[1.55,3.8,.172,0x778247],
        [3.8,4.05,.232,0xd5cbbb],[4.05,5.62,.091,0xc7c0ad]]){
        quad(ring(a,r,h),ring(b,r,h),ring(b,R,h),ring(a,R,h),col);
      }
      quad(ring(a,4.05,.232),ring(b,4.05,.232),ring(b,4.05,.068),ring(a,4.05,.068),0x998f81);
    }
  }
  // Each short spur runs down to an apron at the foot of the bank.
  for(let i=0;i<6;i++){
    const u=931+i*25,low=sample(bank,u),high=sample(upper,u);
    walk(u+.65,high+1.71,u,low-1.2,1.16,.094,0xd1cabc);
    function slice(j,k){
      const f=j/6,du=(1.22+4.14*f)*k;
      return p(u+du,low-5.41+5.6*f+.035*du,.113);
    }
    for(let j=0;j<6;j++)for(const k of [-1,1]){
      quad(slice(j,0),slice(j,k),slice(j+1,k),slice(j+1,0),j===5?0xafa799:0xccc6b9);
    }
  }
  let seed=177441;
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
  function branch(a,b,r,R,tint){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],d=Math.hypot(dx,dz);
    const x=d?dz/d:1,z=d?-dx/d:0;
    const pt=(v,w,j)=>{
      const l=j<2?w:-w,m=j===1||j===2?w:-w;
      return [v[0]+x*l-z*m,v[1],v[2]+z*l+x*m];
    };
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      quad(pt(a,r,j),pt(b,R,j),pt(b,R,k),pt(a,r,k),tint);
    }
  }
  function tree(u,v){
    const [x,z]=at(u,v),y=height(x,z),t=5+rand()*2.6;
    const tip=(q,h,d)=>[x+Math.cos(q)*d,y+t*h,z+Math.sin(q)*d];
    const bark=rand()<.5?0x74675c:0x675e52;
    branch([x,y-.4,z],tip(0,.88,.16),.177,.053,bark);
    const turn=rand()*tau;
    for(let i=0;i<6;i++){
      const a=turn+i*2.4,arm=1+rand()*1.07;
      const elbow=tip(a,.52+.056*i,arm);
      branch(tip(0,.25+.062*i,.1),elbow,.077,.046,bark);
      for(const k of [-1,1]){
        const twig=tip(a+k*.31,.71+.052*i,arm+.51+rand()*.51);
        branch(elbow,twig,.041,.018,bark);
        branch(twig,tip(a+k*.45,.89+.045*i,arm+1.43),.018,.003,0x685b51);
      }
    }
  }

  for(const [u,v] of [[868,87],[895,88.3]]){
    shrub(...at(u,v),1.44);
    for(let i=0;i<9;i++){
      const a=tau*i/9;
      shrub(...at(u+2.58*Math.cos(a),v+2.58*Math.sin(a)),.72);
    }
  }
  // Approximate winter canopy and spacing. Clear the two round beds.
  for(let i=0;i<32;i++){
    const u=749+i*9.24;
    tree(u,70+.049*(u-749)+2*rand());
    if(i%2&&(u<850||u>911))tree(u+2,76+.049*(u-749)+1.2*rand());
  }
  for(let u=1067;u<1367;u+=9.6){
    tree(u,sample(bank,u)-4.2+rand());
    if(u<1237){
      const v=sample(upper,u);
      tree(u,v-5.4-rand());
      tree(u+2,v+5.4+rand());
    }
  }
  return finish('Andaeri · upper walk and riverside planting');
}
