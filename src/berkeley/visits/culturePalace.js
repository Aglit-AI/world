// People's Palace of Culture. Local +Z follows the ceremonial approach.
// OpenStreetMap 26381638. Architectural reference: Baek Sung-won (VOA,
// 2012-04-27); Christophe95 (2018-10-10), Jan Engelhardt (2019-07-15),
// Wikimedia Commons. Side elevations and heights are estimates.
export const anchor=[-1268,735];
const C=.6,S=.8,yaw=Math.atan2(S,C);
function world(x,z){return [anchor[0]+C*x+S*z,anchor[1]+C*z-S*x]}
// Union of survey rectangles. The upper apron and stairs are walkable.
const plan=[
  [-43.2,30.3,-58.9,46.4],[-32.7,21.7,-64.5,-58.9],[30.3,38,-55.5,-42.4],
  [-82.4,-43.2,-59.2,11.6],[-87.3,-82.4,-50,2.1],[30.3,102.6,-21.5,36.1],
  [102.6,111.2,-7.7,36.1],[111.2,119.5,3.7,22.1],[30.3,95,36.1,49],
  [74.8,95,49,54.8],[-57.3,-33.4,46.4,68.8],[-33.4,22.8,46.4,62.3],
  [22.8,44.3,46.4,71]
];
export function covers(e,n){
  const dx=e-anchor[0],dz=n-anchor[1],x=C*dx-S*dz,z=S*dx+C*dz;
  for(const [l,r,a,b] of plan)if(x>l-1&&x<r+1&&z>a-1&&z<b+1)return true;
  return false;
}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[];
  root.name="People's Palace of Culture";
  root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;
  const stone=0xb6a999,ivory=0xe9e1cf,shade=0x817569,clad=0xdbd2bf,edge=0xf6eddb;
  const teal=0x344d53,ridge=0x62777c,glass=0x36484c,bronze=0x75654c,sides=[-1,1];
  const pos=[],norm=[],colors=[],ix=[],tint=new T.Color();
  // Direct indexed batches keep the fluting and window grilles inexpensive.
  function face(a,b,c,d,n,col,gain){
    const i=pos.length/3;tint.set(col).multiplyScalar(gain);
    pos.push(...a,...b,...c,...d);ix.push(i,i+1,i+2,i+2,i+3,i);
    for(let k=0;k<4;k++){
      norm.push(...n);colors.push(tint.r,tint.g,tint.b);
    }
  }
  function box(x,y,z,w,h,d,col,gain=1){
    const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+d/2,a=z-d/2;
    face([l,b,f],[r,b,f],[r,t,f],[l,t,f],[0,0,1],col,gain);
    face([r,b,a],[l,b,a],[l,t,a],[r,t,a],[0,0,-1],col,gain);
    face([l,b,a],[l,b,f],[l,t,f],[l,t,a],[-1,0,0],col,gain);
    face([r,b,f],[r,b,a],[r,t,a],[r,t,f],[1,0,0],col,gain);
    face([l,t,f],[r,t,f],[r,t,a],[l,t,a],[0,1,0],col,gain);
    face([l,b,a],[r,b,a],[r,b,f],[l,b,f],[0,-1,0],col,gain);
  }
  function solid(x,z,w,d,lo,hi){blocks.push([...world(x,z),w,d,yaw,lo,hi])}

  function course(l,r,a,b,h,y,c){
    box((l+r)/2,y-h/2,(a+b)/2,r-l,h,b-a,c);
  }
  function plane(a,b,c,d,col,gain=1){
    const A=new T.Vector3(...a),B=new T.Vector3(...b),D=new T.Vector3(...d);
    const N=B.sub(A).cross(D.sub(A)).normalize();
    if(N.y<0)N.negate();
    face(a,b,c,d,N.toArray(),col,gain);
  }
  // Four flared hip planes. Each tile course has a narrow proud roll and
  // a contrasting longitudinal edge, continued around the short ends.
  function roof(x,z,w,d,y,h){
    const along=w>=d,X=Math.max(w,d)/2,Z=Math.min(w,d)/2,R=X-Z*.79;
    const local=(i,j,k)=>along?[x+i,j,z+k]:[x-k,j,z+i];
    for(const short of [true,false])for(const side of sides){
      function pt(u,t,dy=0){
        const m=short?side*(X-(X-R)*t):u*(X-(X-R)*t);
        const n=short?u*Z*(1-t):side*Z*(1-t);
        const a=y+h*(.3*t+.7*t*t)+Math.pow(u,6)*(1.62-1.12*t)*(short?1-t:1)+(short?t*(1.62-1.12*t):0)+dy;
        return local(m,a,n);
      }
      const count=Math.ceil((short?Z:X)/(coarse?.64:.36)),segments=coarse?5:8;
      for(let i=0;i<count;i++){
        const u=2*i/count-1,v=u+2/count;
        plane(pt(u,0),pt(v,0),pt(v,0,-.48),pt(u,0,-.48),teal);
        plane(pt(u,0,-.48),pt(v,0,-.48),pt(v,0,-.68),pt(u,0,-.68),ivory);
        plane(pt(u,0,-.68),pt(v,0,-.68),pt(v,.43,-2.15),pt(u,.43,-2.15),shade);
        for(let j=0;j<segments;j++){
          const a=j/segments,b=(j+1)/segments;
          plane(pt(u,a),pt(v,a),pt(v,b),pt(u,b),teal,.96+.055*Math.sin(i*48));
          const hip=i===0||i===count-1;
          const q=hip?v:u+(v-u)*.19;
          plane(pt(u,a,.036),pt(q,a,.036),pt(q,b,.036),pt(u,b,.036),ridge,hip?1:.85);
        }
      }
    }
    for(let i=0;i<18;i++){
      const u=(i-8.5)/9;
      box(x+(along?u*R:0),y+h+.13+.57*u**6,z+(along?0:u*R),along?R/9+.025:.72,.61,along?.72:R/9+.025,ridge);
    }
    for(let j=0;j<5;j++){
      const t=j/5;
      solid(x,z,along?2*(R+(X-R)*(1-t)):d*(1-t),along?d*(1-t):2*(R+(X-R)*(1-t)),y-1,y+h*(t+.2)**1.68+.4);
    }
  }

  const terrace=4.72;
  for(const [l,r,a,b] of plan){
    rings.push([[l,a],[r,a],[r,b],[l,b]].map(p=>world(...p)));
    if(l===-33.4)continue;
    course(l,r,a,b,terrace+2,terrace,stone);
    course(l-.14,r+.14,a-.14,b+.14,.29,terrace+.002,ivory);
    solid((l+r)/2,(a+b)/2,r-l,b-a,-Infinity,terrace);
  }
  function rail(x,z,length,along=false){
    const n=Math.ceil(length/4),w=length/n;
    const post=(t,y,a,h,c)=>box(x+(along?0:t),terrace+y,z+(along?t:0),a,h,a,c);
    for(const y of [.15,1.12]){
      box(x,terrace+y,z,along?.34:length,.177,along?length:.34,ivory);
      solid(x,z,along?.34:length,along?length:.34,terrace,terrace+1.21);
    }
    for(let i=0;i<=n;i++){
      const t=i*w-length/2;
      post(t,.6,.404,1.24,clad);post(t,1.28,.491,.16,edge);
      if(i<n)for(let j=1;j<=7;j++)post(t+w*j/8,.65,.137,.91,ivory);
    }
  }
  // Central 28-riser flight opens directly onto the driveway. Masonry
  // cheek walls rise with it, leaving both the landing and portico open.
  const rise=terrace/28;
  for(let i=0;i<28;i++){
    const y=(i+1)*rise,z=62.3-(i+.5)*.413;
    box(-5.3,y/2-.11,z,56.2,y+.22,.414,clad,1-.03*(i%2));
    solid(-5.3,z,56.2,.414,-Infinity,y);
    for(const side of sides){
      const x=-5.3+side*27.46;
      box(x,(y+.44)/2,z,1.28,y+.44,.418,stone);
      box(x,y+.51,z,1.32,.184,.423,ivory);
      solid(x,z,1.32,.414,-Infinity,y+.602);
    }
  }
  course(-33.4,22.8,46.4,50.736,terrace+1,terrace,clad);
  solid(-5.3,48.568,56.2,4.336,-Infinity,terrace);
  for(let i=1;i<28;i++)box(-33.4+i*2,terrace+.003,48.572,.022,.01,4.31,stone);
  // Paired returns below the raised principal facade.
  for(const [x,z] of [[-45.35,57.6],[33.55,59.4]]){
    rail(x,z+10.55,20.1);
    rail(x+(x<0?-11:10),z,19.6,true);
    for(let i=-2;i<=2;i++){
      box(x+i*4.05,2.2,z+11.23,3.27,2.92,.19,shade);
      box(x+i*4.05,2.23,z+11.37,2.94,2.71,.13,stone);
    }
  }
  // Tall, deeply recessed windows, white mullions and narrow bronze doors.
  function bay(x,z,w,y,h,dir,door=false){
    const sign=dir>0?1:-1,side=Math.abs(dir)===2;
    function slab(t,v,a,b,c,col,r=.21){
      const u=r*sign;
      box(x+(side?u:t),y+v,z+(side?t:u),side?c:a,b,side?a:c,col);
    }
    slab(0,h/2,w,h,.18,shade,.094);
    slab(0,h/2,w-.24,h-.26,.084,glass,.205);
    const panes=Math.max(2,Math.round(w/1.16));
    for(let k=0;k<=panes;k++)slab((k/panes-.5)*(w-.17),h/2,.089,h,.16,door?bronze:clad,.277);
    for(let j=1;j<h/1.58;j++)slab(0,1.58*j,w,.088,.151,door?bronze:ivory,.279);
    slab(0,.035,w+.17,.18,.423,ivory,.237);
    if(door)for(const k of sides)slab(.199*k,1.1,.057,.65,.174,edge,.404);
  }
  function hall(x,z,w,d,top,hip,bays,main=false){
    const ht=top-terrace;
    box(x,terrace+ht/2,z,w,ht,d,clad);
    solid(x,z,w,d,terrace,top);
    for(const [dy,over,h,c] of [[1.42,.25,.26,shade],[1.08,.63,.51,ivory],[.49,1.16,.5,edge],[.15,1.32,.194,shade]]){
      box(x,top-dy,z,w+over*2,h,d+over*2,c);
    }
    for(const k of sides){
      const front=z+k*d/2,n=Math.max(2,Math.floor(d/5.8));
      for(let j=0;j<n;j++)bay(x+k*w/2,z+d*((j+.5)/n-.5),d/n*.65,terrace+1.2,ht-3.34,k*2);
      const span=main?w-10:w-3,pitch=span/bays;
      for(let i=0;i<bays;i++){
        const a=x+pitch*((i+.5)-bays/2);
        if(main&&k===1){
          bay(a,front,pitch-.38,terrace+.12,3.31,k,true);
          bay(a,front,pitch-.38,terrace+3.94,ht-5.73,k);
          box(a,terrace+3.662,front+.395,pitch,.362,.81,ivory);
        }else bay(a,front,pitch-.68,terrace+.84,ht-2.87,k);
      }
      if(main&&k===1){
        for(let i=0;i<=bays;i++){
          const a=x+pitch*(i-bays/2);
          box(a,terrace+ht/2,front+1.88,.84,ht,1.01,ivory);
          box(a,terrace+.27,front+1.88,.98,.54,1.15,stone);
          box(a,top-1.16,front+1.88,1.18,.87,1.32,edge);
          solid(a,front+1.88,.91,1.09,terrace,top);
        }
        box(x,top-.79,front+1.28,w+.93,1.38,3.4,ivory);
        box(x,top-1.48,front+1.28,w+.76,.17,3.22,shade);
        for(let i=0;i<56;i++)box(x+w*((i+.5)/56-.5),top-.58,front+2.97,.47,.57,.18,clad);
      }
    }
    if(hip)roof(x,z,w+5.44,d+5.44,top+.11,hip);
  }
  // North-west auditorium and its two tiled flanks, then the eastern
  // flat-topped range and parallel gallery behind the entrance terraces.
  hall(-39,-24,70,53,22.4,0,12);
  for(let j=0;j<68;j++)box(-72.5+j,22.48,-24,.068,.16,53,ridge);
  hall(-79.4,-23.7,10.9,47,18.7,3.9,3);
  hall(6,-27,17,49,19.3,4.5,4);
  hall(-6,-57.9,48,10,16,3.4,9);
  hall(-29,-2.5,54,20,15.7,4.38,10);
  hall(65,2.8,54.8,24.2,16.5,0,10);
  hall(26,-5.1,19.1,27.4,18.9,5,4);
  hall(100.1,11.8,16.6,30.5,15.67,4.41,3);
  hall(57.5,38.3,61,12.4,13.2,4.1,11);
  hall(-6,20.9,47.6,34.9,22.1,7.28,9,true);
  for(const x of [-40.2,33.8]){
    hall(x,55,10,10.3,10.8,3,2);
    const q=x<0?-1:1;
    box(x+q*1.93,6.2,46.4,.72,3.1,9.2,clad);
    solid(x+q*1.93,46.4,.72,9.2,terrace,7.75);
    roof(x+q*1.93,46.4,2.04,10.1,7.87,.76);
  }
  rail(-42.7,27.9,31.7,true);
  rail(59.4,48.4,29.6);
  rail(-63,10.93,38.2);


  const g=new T.BufferGeometry();
  for(const [key,values] of [['position',pos],['normal',norm],['color',colors]])g.setAttribute(key,new T.Float32BufferAttribute(values,3));
  g.setIndex(ix);
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
  return {root,blocks,rings};
}
