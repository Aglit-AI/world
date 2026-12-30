// West bank of the Taedong, OSM 14/13915/6260. Shore relation 2364383,
// riverside street 5064826, piers 979388165 and 979304925. Datum estimated
// 10.5 m ASL on the quay, 6.8 m on the two decks, water near 4.1 m.
const yaw=-Math.atan(.225),c=Math.cos(yaw),s=Math.sin(yaw),tau=Math.PI*2;
function at(u,v){return [271.7+c*u+s*v,1551.9-s*u+c*v]}
export const anchor=at(-16,310);
export const probes=[anchor,at(-42,204),at(-89,205),at(-63,269),at(-109,300),at(-32,325)];
// First cross-section joins the existing apron in taedongmunPark.js.
// Distance downriver, outer shoulder of roadway, outer line of revetment.
const sections=[
  [0,-7.26,0],[60,-7.44,-.61],[68.5,-7.44,-.68],[68.5,-12.72,-.68],
  [155.62,-13.06,-1.48],[155.62,-13.06,.37],[163.8,-13.1,.24],[163.8,-18.43,.24],
  [171.54,-18.5,.12],[171.54,-18.5,-9.74],[249,-19.21,-10.08],[343.5,-18.85,-10.52],
  [353.96,-18.65,-10.54],[353.96,-18.65,-13.98],[359.57,-18.55,-13.63],
  [359.57,-18.55,-10.31],[428.76,-17.27,-11.34],[428.76,-17.27,-8.13],
  [430.17,-17.23,-6.74],[510.46,-15.79,-6.31],[510.46,-15.79,-10.6],
  [575.06,-14.57,-8.37],[609,-13.91,-9.18]
];
const ramps=[[91.85,94.19,-.99,8.88],[114.18,117.58,-1.21,8.88],
  [138.5,140.89,-1.43,8.88],[415.55,417.91,-11.14,-.94]];
export function hardscape(e,n){
  if(n<1548||n>2148||e<68||e>292)return false;
  const u=(e-271.7)*c-(n-1551.9)*s,v=(e-271.7)*s+(n-1551.9)*c;
  if(v>=0&&v<=609&&u>=-24)return true;
  return u>=-126&&u< -24&&v>162&&v<336;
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
// The two floating outlines grouped in OFM feature 316470110 are
// vessels. The larger matches the published 120 x 25 m Mujigae and
// the stepped roof seen from above. May 2021 KFA gallery, Pyongyang
// p. 142. Small launch identity, windows and deck levels estimated.
export function covers(e,n){
  if(n<1590||n>1985||e<160||e>309)return false;
  const x=(e-271.7)*c-(n-1551.9)*s,z=(e-271.7)*s+(n-1551.9)*c;
  return x>15.5&&x<42.3&&z>55&&z<177||x>2.7&&x<10&&z>399&&z<430;
}
function vessels(point,quad,contact,coarse){
  const chalk=0xf4f1e6,pearl=0xd5d7d2,glass=0x304d61,teal=0x26696c,
    bronze=0xae8d68,lead=0x515967,cream=0xe8dfc6;
  // Local stations along the bank. Heights above the water (4.1 m).
  function tier(x,z,w,d,lo,hi,r,col,cap,panes=0,scale=1){
    const ring=[];
    const steps=coarse?4:8;
    for(let i=0;i<4;i++){
      const a=(i===0||i===3?1:-1)*(w/2-r),b=(i<2?1:-1)*(d/2-r);
      for(let j=0;j<=steps;j++){
        const t=(i+j/steps)*Math.PI*.5;
        ring.push([a+r*Math.cos(t),b+r*Math.sin(t)]);
      }
    }
    const p=([u,v],h,k=1)=>point(x+u*k,z+v*k,h-6.4);
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length];
      if(Math.hypot(a[0]-b[0],a[1]-b[1])<.0001)continue;
      const A=p(a,hi),B=p(b,hi);
      quad(p(a,lo,scale),p(b,lo,scale),B,A,col);
      if(cap)quad(A,B,p([0,0],hi),p([0,0],hi),cap);
      if(panes){
        const count=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/panes);
        for(let j=0;j<count;j++){
          const q=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
          const l=q(j/count),r=q((j+.065)/count);
          quad(p(l,lo,1.002),p(r,lo,1.002),p(r,hi,1.002),p(l,hi,1.002),j%5===0?pearl:lead);
        }
      }
    }
  }
  const main=(...a)=>tier(28.7,116,...a);
  main(24.7,120,-1.05,1.86,12.3,lead,null,0,.92);
  main(25,120,1.86,2.21,12.46,bronze);
  main(25,120,2.21,2.7,12.46,chalk,pearl);
  for(let j=0;j<2;j++){
    const y=2.7+3.67*j,l=108-j*5;
    main(21.5,l,y,y+.62,9.1,cream);
    main(21.5,l,y+.62,y+2.93,9.1,glass,null,2.18);
    main(21.5,l,y+2.93,y+3.18,9.1,chalk);
    main(24.94,l+6,y+3.18,y+3.57,10,pearl,lead);
    main(25,l+6,y+3.57,y+3.67,10,bronze);
  }
  // Open top dining terrace, rails, roof overhang and central skylight.
  for(const sign of [-1,1]){
    const x=28.7+sign*10.1;
    for(let i=-8;i<=8;i++){
      const z=116+i*5.65;
      const side=(v,y)=>point(x,v,y-6.4);
      quad(side(z-.21,10),side(z+.21,10),side(z+.77,13.2),side(z+.31,13.2),chalk);
      quad(point(x-.18,z,3.6),point(x+.18,z,3.6),point(x+.18,z+.54,6.8),point(x-.18,z+.54,6.8),pearl);
    }
    for(const y of [10.32,10.96]){
      const rail=(z,h)=>point(x+sign*.6,z,h-6.4);
      quad(rail(71,y),rail(161,y),rail(161,y+.09),rail(71,y+.09),chalk);
    }
    for(const z of [87,145]){
      const side=(v,h)=>point(x+sign*2.1,v,h-6.4);
      quad(side(z-2,2.67),side(z-.52,2.67),side(z+2,9.86),side(z+.52,9.86),chalk);
    }
  }
  main(13,68,10,13.3,6.4,glass,null,2.55);
  main(22.7,99,13.2,13.63,10.7,chalk,lead);
  main(14,36,13.63,17.25,6.93,glass,null,2.08);
  main(15,37,17.25,17.72,7.46,chalk,pearl);
  main(14.2,14.2,17.72,18.1,7.1,cream,chalk);
  main(4.78,32,18.1,18.36,2.39,pearl,glass);
  contact(16.2,41.2,67,165,-7.3,7.24);
  // Second berth, green bow, pale cabin roof and dark windscreen.
  const launch=(...a)=>tier(6.22,414.12,...a);
  launch(5.48,28.6,-.65,1.75,2.73,teal,teal,0,.75);
  launch(5.57,28.57,1.75,2.03,2.78,pearl,chalk);
  launch(4.62,22.8,2.03,2.65,2,chalk);
  launch(4.62,22.8,2.65,4.54,2,glass,null,1.34);
  launch(5.1,23.6,4.54,4.84,2.4,chalk,cream);
  tier(6.22,407.7,3.7,5.6,4.84,5.92,1.4,glass,null,1.4);
  tier(6.22,407.7,4.1,6.1,5.92,6.17,1.7,chalk,chalk);
  contact(3.48,8.96,402,426,-7.2,-1.56);
}
export function build(T,coarse){
  const {quad,finish}=batch(T),blocks=[];
  const point=(u,v,h)=>{const [x,z]=at(u,v);return [x,h,z]};

  const slate=0x928d85,limestone=0xccc6ba,white=0xe2dfd5,iron=0x777d7b;
  function top(l,r,L,R,a,b,h,col){
    quad(point(l,a,h),point(L,b,h),point(R,b,h),point(r,a,h),col);
  }
  function wall(u,a,v,b,h,H,col){
    quad(point(u,a,h),point(v,b,h),point(v,b,H),point(u,a,H),col);
  }
  function contact(l,r,a,b,h,H){
    if(r>l&&b>a)blocks.push([...at((l+r)/2,(a+b)/2),r-l,b-a+.018,yaw,h,H]);
  }
  const deck=-3.7,level=.078,ledge=-.103;
  // Every landing uses the same blocks as the visible stone slabs.
  // Clip the lower ledge at each gangway so no curb cuts across a stair.
  const cuts=ramps.flatMap(([a,b])=>[a,b]);
  for(let i=1;i<sections.length;i++){
    const [a,l,r]=sections[i-1],[b,L,R]=sections[i];
    if(b===a){
      if(r!==R)wall(r-.19,a,R-.19,b,level,-7.12,slate);
      continue;
    }
    const n=Math.ceil((b-a)/2.07),breaks=Array.from({length:n+1},(_,k)=>a+(b-a)*k/n);
    breaks.push(...cuts.filter(t=>t>a&&t<b));breaks.sort((x,y)=>x-y);
    const along=t=>l+(L-l)*(t-a)/(b-a),edge=t=>r+(R-r)*(t-a)/(b-a);
    for(let j=1;j<breaks.length;j++){
      const v=breaks[j-1],V=breaks[j],t=(v+V)/2;
      const open=ramps.some(([x,y])=>t>x&&t<y),lip=open?.19:1.12;
      const left=along(v),right=edge(v)-lip,A=along(V),B=edge(V)-lip;
      const k=Math.ceil((r-l-1)/1.77);
      for(let m=0;m<k;m++){
        const x=left+(right-left)*m/k,X=A+(B-A)*m/k;
        const tint=[0xd2ccc0,0xd1cbbf,0xccc7bb,0xd5cfc5,0xd3cec4][(m*3+j*7+i)%5];
        top(x,x+(right-left)/k,X,X+(B-A)/k,v,V,level,tint);
        if(!coarse&&m)top(x,x+.023,X,X+.023,v,V,level+.003,0xb4afa6);
      }
      top(left,left+.24,A,A+.24,v,V,.116,0xb8b2a8);
      top(right-.29,right,B-.29,B,v,V,.099,0xe1dbcf);
      wall(right,v,B,V,.099,open?-7.1:ledge-.02,0x9e988c);
      if(!coarse&&V-v>.046)top(left,right,left,right,v,v+.024,.085,0xb5afa4);
      contact(along(t),edge(t)-lip,v,V,-2.37,level);
      if(open)continue;
      const o=edge(v)-.19,O=edge(V)-.19;
      top(right,o,B,O,v,V,ledge,j%2?limestone:0xc7c1b6);
      contact(edge(t)-lip,edge(t)-.19,v,V,-2.44,ledge);
      for(const [h,H,col] of [[ledge,-.54,0xb7b2a9],[-.54,-3.46,0x918c82],[-3.46,-7.1,0x79776e]]){
        wall(o,v,O,V,h,H,j%3?col:col-0x030302);
      }
    }
  }
  function slab(l,r,a,b,h,H,color){
    top(l,r,l,r,a,b,H,color);
    wall(l,a,r,a,h,H,slate);wall(r,b,l,b,h,H,slate);
    wall(l,b,l,a,h,H,iron);wall(r,a,r,b,h,H,iron);
    contact(l,r,a,b,h,H);
  }
  // Widths and spacing from the mapped northern comb pier and southern T.
  // View both moored vessels from the public quay.
  for(const [l,r,a,b] of [[8.88,15.53,85.24,147.5],[-.94,1.85,404.35,434.34]]){
    slab(l,r,a,b,deck-.81,deck,0xbdb8ad);
    for(let v=a+.73;v<b;v+=1.45)top(l,r,l,r,v,v+.026,deck+.008,slate);
    for(let v=a+1.18;v<b;v+=6.42){
      for(const x of [l+.31,r-.31])slab(x-.2,x+.2,v-.21,v+.21,-7.4,deck-.81,iron);
      wall(r+.04,v-.22,r+.04,v+.22,deck-.09,deck-1.44,0x423f3d);
    }
  }
  for(const [a,b,l,r] of ramps){
    const count=23,start=l-.23;
    for(let j=0;j<count;j++){
      const x=start+(r-start)*j/count,X=start+(r-start)*(j+1)/count;
      const h=level+(deck-level)*(j+1)/count;
      slab(x,X,a,b,h-.29,h,j%2?limestone:0xc0b9ab);
      top(X-.052,X,X-.052,X,a,b,h+.007,white);
    }
    // Short open side rails on the stair runs only.
    for(const z of [a+.065,b-.065]){
      const Y=t=>level+t*(deck-level),X=t=>start+t*(r-start);
      for(let j=0;j<=6;j++){
        const t=j/6,x=X(t),y=Y(t);
        wall(x-.036,z,x+.036,z,y-.2,y+.91,iron);
        wall(x,z-.035,x,z+.035,y-.2,y+.91,iron);
      }
      for(const h of [.45,.89]){
        quad(point(start,z,level+h),point(r,z,deck+h),point(r,z,deck+h+.059),point(start,z,level+h+.059),iron);
        quad(point(start,z-.04,level+h+.059),point(r,z-.04,deck+h+.059),point(r,z+.04,deck+h+.059),point(start,z+.04,level+h+.059),white);
      }
    }
  }
  vessels(point,quad,contact,coarse);
  return {root:finish('Taedong · west promenade and berths'),blocks,rings:[]};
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

  // Narrow beds and hillside walk mapped beside the Sunrise historic site.
  // Leave the identified object at (-58.51,292.99) and the pitch unobstructed.
  function path(a,b,x,X,w,col,h){
    const n=Math.ceil((b-a)/1.28),m=Math.ceil(w/1.48);
    const q=(i,k)=>p(x+(X-x)*i/n+w*(k/m-.5),a+(b-a)*i/n,h);
    for(let j=0;j<n;j++)for(let k=0;k<m;k++){
      quad(q(j,k),q(j+1,k),q(j+1,k+1),q(j,k+1),col);
    }
  }
  for(const [x,X,w] of [[-72.51,-73.69,2.23],[-63.9,-66.04,2.31],
    [-55.3,-56.97,2.32],[-50.1,-52.27,2.28]]){
    path(249.85,300.72,x,X,w,0xd3ccbf,.109);
  }
  path(300.78,307.9,-63,-63,23.28,0xc6bfb3,.119);
  path(308,321.44,-70.49,-70.66,2.68,0xcfc9bc,.114);
  for(const [a,b,x,X,w] of [[267.2,296.65,-68.75,-69.9,4.23],[250.12,288.3,-59.7,-61.2,4.92]]){
    path(a,b,x,X,w,0x72824a,.088);
    for(const k of [-1,1])path(a,b,x+k*w/2,X+k*w/2,.146,0xaba597,.153);
  }
  let seed=979304;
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

  for(const [a,b,x,X,n] of [[268,295,-68.75,-69.9,9],[251,286,-59.7,-61.2,11]]){
    for(let j=0;j<n;j++){
      const t=j/(n-1);
      shrub(...at(x+(X-x)*t,a+(b-a)*t),.72+rand()*.19);
    }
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
  // Winter form only. The species and individual counts are unknown.
  for(let j=0;j<16;j++){
    tree(-29.4+rand()*.54,171+j*10.62+(j>7?4.1:0));
  }
  for(let j=0;j<21;j++){
    const v=171+j*7.22;
    tree(-96-(v-171)*.087+rand()*3,v);
    if(j%2===0)tree(-101-(v-171)*.088+rand()*3,v+3.46);
  }
  for(const [u,v] of [[-35,183],[-36,192],[-34,218],[-39,226],[-37,242],[-42,266],
    [-39,271],[-44,288],[-36,304],[-42,317],[-38,320],[-82,268],[-87,293],[-84,303]]){
    shrub(...at(u,v),2.04+rand()*.8);
    shrub(...at(u-1.75,v-1.04),1.13+rand()*.75);
  }
  return finish('Taedong · west bank garden');
}
