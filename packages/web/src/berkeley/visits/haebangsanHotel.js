// Haebangsan Hotel on Sungni Street. OSM 1105285186. Meter coordinates
// from Mansu Hill. Map-aligned plan, proportions based on Uri Tours (2014),
// David Clayton Ellsworth (2018) and Koryo Tours. Rear returns estimated.
export const anchor=[-206,2075];
const yaw=Math.atan2(-.218,.976),C=Math.cos(yaw),S=Math.sin(yaw);
function world(x,z){return [anchor[0]+C*x+S*z,anchor[1]+C*z-S*x]}
const plan=[[-62.04,66.83,-7.44,7.22],[-62.04,-51.97,-13.23,-7.44],
  [50.58,66.83,-26.5,-7.44],[-42.86,23,-37.55,-22.88],[-42.86,-33.58,-22.88,-7.44],
  [-6.34,5.52,-9.28,-7.44]];
function site(e,n,paved){
  const dx=e-anchor[0],dz=n-anchor[1],x=C*dx-S*dz,z=S*dx+C*dz;
  if(paved&&x> -63.7&&x<68&&z>7&&z<16.4)return true;
  for(const [a,b,c,d] of plan)if(x>a-.43&&x<b+.43&&z>c-.43&&z<d+.43)return true;
  return false;
}
export function covers(e,n){return site(e,n,false)}
export function hardscape(e,n){return site(e,n,true)}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[];
  root.name='Haebangsan Hotel';
  root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;
  const cream=0xeee7cf,ivory=0xfff8e7,ochre=0xd9c3a0,stone=0xc1b5a7,slate=0x84796c,
    roof=0x897c70,glass=0x455661,reveal=0x4f4942,gold=0xba8b45,metal=0x76482c;
  const sides=[-1,1];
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

  function mass(l,r,a,b,bottom,top,color){
    const x=(l+r)/2,z=(a+b)/2,w=r-l,d=b-a;
    box(x,(top+bottom)/2,z,w,top-bottom,d,color);
    solid(x,z,w,d,bottom<0?-Infinity:bottom,top);
  }
  for(const [l,r,a,b] of plan){
    rings.push([[l,a],[r,a],[r,b],[l,b]].map(([u,v])=>world(u,v)));
    if(l===-62.04&&r===66.83){
      // The closed exterior entrance and landing share the same threshold.
      mass(l,-6.34,a,b,-2,17.8,cream);
      mass(5.52,r,a,b,-2,17.8,cream);
      mass(-6.34,5.52,a,b,4.41,17.8,cream);
      mass(-6.34,5.52,a,b,-2,.62,stone);
      mass(-6.34,5.52,a,6.969,.62,4.41,cream);
    }else mass(l,r,a,b,-2,17.8,cream);
    const x=(l+r)/2,z=(a+b)/2,w=r-l,d=b-a;
    box(x,17.814,z,w-.13,.028,d-.13,roof);
    for(const [dy,over,h,c] of [[.09,.37,.18,ivory],[.27,.26,.166,ochre],[.44,.19,.13,ivory],[.73,.077,.43,ochre]]){
      box(x,17.8-dy,z,w+over*2,h,d+over*2,c);
    }
  }
  function bay(x,z,dir,y,w,h,tint){
    const k=Math.sign(dir),side=Math.abs(dir)===2;
    function piece(u,v,b,W,H,D,col,gain=1){
      box(x+(side?k*b:u),y+v,z+(side?u:k*b),side?D:W,H,side?W:D,col,gain);
    }
    piece(0,0,.03,w+.23,h+.22,.112,ivory);
    piece(0,0,.101,w+.056,h+.042,.066,reveal);
    piece(0,0,.143,w-.05,h-.05,.035,glass,tint);
    for(const i of sides)piece(i*w*.176,0,.178,.054,h,.066,cream);
    piece(0,.249*h,.185,w,.063,.065,ivory);
    piece(0,-h/2-.046,.164,w+.365,.118,.369,ivory);
  }
  function range(x,z,dir,n,w){
    const side=Math.abs(dir)===2;
    for(let j=0;j<n;j++){
      const offset=w*((j+.5)/n-.5);
      for(let i=0;i<5;i++){
        bay(x+(side?0:offset),z+(side?offset:0),dir,i?3.01+i*3.12:2.52,
          i?1.59:2.08,i?1.836:2.48,.891+.178*Math.sin(j*38+i*13));
      }
    }
  }
  range(-34.2,7.22,1,17,54.83);
  range(36.12,7.22,1,19,60.7);
  range(-57,-13.23,-1,3,9.71);
  range(-47.4,-7.44,-1,3,8.83);
  range(28.05,-7.44,-1,14,44.59);
  range(-.41,-9.28,-1,3,11.25);
  range(-19.96,-7.44,-1,8,26.53);
  range(-9.95,-37.55,-1,20,65);
  range(-5.28,-22.88,1,17,55.95);
  range(23,-30.22,2,4,14.41);
  range(-42.86,-22.5,-2,9,29.6);
  range(-33.58,-15.1,2,4,14.87);
  range(-62.04,-3,-2,6,19.95);
  range(66.83,-9.61,2,10,33.22);
  range(58.7,-26.5,-1,5,15.95);
  range(50.58,-17,-2,5,18.5);

  // Pale folded metal hip on the street range. Standing seams, the dark
  // panel banks on its southern slope and the curved rear roof follow
  // the overhead reference. The two eastern returns hide their end walls.
  function quad(a,b,c,d,color){
    const A=new T.Vector3(...a),B=new T.Vector3(...b),D=new T.Vector3(...d);
    const N=B.sub(A).cross(D.sub(A)).normalize();
    if(N.y<0)N.negate();
    face(a,b,c,d,N.toArray(),color,1);
  }
  const zinc=0xb4b7b4;
  for(const s of sides){
    function slope(x,t,offset=0){return [2.4+x*(64.79-7.66*t),17.84+2.91*t+offset,s*7.76*(1-t)-.1]}
    for(let i=0;i<108;i++){
      const l=i/54-1,r=(i+1)/54-1;
      quad(slope(l,0),slope(r,0),slope(r,1),slope(l,1),i%3===0?0xaeb0ae:zinc);
      quad(slope(l,0,.019),slope(l+.0011,0,.019),slope(l+.0011,1,.019),slope(l,1,.019),0x959999);
    }
    quad(slope(s,0),slope(s,1),[2.4+s*57.13,20.75,-.1],[2.4+s*64.79,17.84,-s*7.76-.1],0xa4a9a7);
    for(let i=0;i<12;i++)for(let j=0;j<3;j++){
      const x=s*29.6+2.04*(i-5.5),z=2.33+1.52*j;
      const tile=(u,v)=>[x+u,20.84-(z+v+.1)*2.91/7.76,z+v];
      quad(tile(-.98,-.727),tile(.98,-.727),tile(.98,.727),tile(-.98,.727),i%2?0x38454e:0x394855);
    }
    for(let j=0;j<5;j++){
      const t=j/5;
      solid(2.4,s*(7.76*(1-t)-.78)-.1,129.58-15.32*t,1.56,17.8,17.84+2.91*(t+.2));
    }
  }
  box(2.4,20.77,-.1,114.63,.18,.29,slate);
  const back=(x,t)=>[x,17.85+2.16*Math.sin(Math.PI*t),-37.73+t*15.03];
  for(let i=0;i<14;i++){
    const a=i/14,b=(i+1)/14;
    quad(back(-43,a),back(23.2,a),back(23.2,b),back(-43,b),i%2?0xa7aaa7:0xa0a5a4);
    for(const x of [-43,23.2]){
      const A=back(x,a),B=back(x,b);
      quad(A,B,[x,17.79,B[2]],[x,17.79,A[2]],cream);
    }
    solid(-9.9,back(0,(a+b)/2)[2],66.2,15.03/14,17.8,back(0,(a+b)/2)[1]);
  }
  box(-38.21,17.88,-15.1,9.52,.134,15.23,zinc);
  box(-57,17.88,-10.47,10.19,.134,5.83,zinc);
  box(58.66,17.89,-17.05,16.51,.16,19.4,zinc);
  box(62.9,17.99,-11.43,7.76,.054,7.21,0xc78e82);
  // Cut the entry below the three arched window stacks. Long string
  // courses and shallow reveals hold the pale 2018 facade together.
  const mid=-.41;
  for(const [l,r] of [[-62,-6.34],[5.52,66.82]]){
    const x=(l+r)/2,w=r-l;
    box(x,.404,7.298,w,.929,.234,stone);
    box(x,1.102,7.32,w,.139,.326,ivory);
    for(const y of [4.042,4.185,13.93,16.76]){
      box(x,y,7.372,w+.05,.124,.371,y===4.042?ochre:ivory);
    }
    for(let i=0;i<Math.round(w/.583);i++){
      box(l+.29+i*.583,17.04,7.45,.194,.286,.28,cream);
    }
    for(const a of [l+.22,r-.22]){
      box(a,10.46,7.34,.46,12.63,.324,ivory);
      box(a,16.73,7.421,.646,.253,.524,ivory);
    }
  }
  for(const k of sides){
    for(let i=0;i<3;i++)box(mid+k*(4.7+i*.396),10.86,7.515,.305,12.74,.702,i%2?ochre:ivory);
    mass(mid+k*5.47-.46,mid+k*5.47+.46,7.22,10.74,0,4.23,cream);
    for(const z of [7.82,10.28])for(const [y,h,w,c] of [[.76,.43,1.09,stone],[3.88,.39,1.11,ivory]]){
      box(mid+k*5.47,y,z,w,h,w,c);
    }
  }
  for(let i=-1;i<=1;i++){
    const x=mid+i*2.97;
    for(let j=0;j<3;j++)bay(x,7.22,1,6.14+j*3.12,2.02,2.054,.71);
    box(x,15.146,7.349,2.06,1.83,.341,glass);
    for(let j=0;j<16;j++){
      const arch=(a,r)=>[x+Math.cos(a*Math.PI/16)*r,16.05+Math.sin(a*Math.PI/16)*r,7.545];
      quad(arch(j,1.03),arch(j+1,1.03),arch(j+1,.02),arch(j,.02),glass);
      quad(arch(j,1.03),arch(j,1.23),arch(j+1,1.23),arch(j+1,1.03),ivory);
    }
    for(const a of [-1,0,1])box(x+a*1.066,15.15,7.565,a?.158:.088,1.92,.083,ivory);
    box(x,16.05,7.565,2.1,.078,.085,ivory);
    for(const y of [4.865,7.99,11.11,14.05]){
      box(x,y,7.49,2.94,.184,.601,ivory);
      for(let n=-4;n<=4;n++)box(x+.254*n,y-.245,7.484,.11,.344,.214,ochre);
      box(x,y-.42,7.423,2.9,.092,.41,ivory);
    }
  }
  // Closed door pair set into the dark glazed frontage.
  mass(-6.34,5.52,7.22,10.93,4.034,4.6,cream);
  box(mid,4.51,9.185,12.25,.235,4.02,ivory);
  box(mid,4.204,11.008,11.84,.215,.148,ochre);
  box(mid,3.028,7.034,10.13,.113,.166,gold);
  for(const k of sides){
    for(let i=0;i<3;i++){
      const x=mid+k*(1.29+(i+.5)*1.241);
      box(x,2.29,7.045,1.239,3.45,.093,0x333b3e);
      box(x,2.27,7.115,.048,3.34,.084,gold);
      box(x,1.48,7.126,1.234,.198,.09,metal);
      box(x,2.29,7.049,1.266,.161,.144,metal);
    }
    solid(mid+k*3.6,7.05,4.64,.282,.62,4.41);
    for(let j=0;j<=3;j++)box(mid+k*(1.29+j*1.241),2.247,7.08,.13,3.436,.164,metal);

    const x=mid+k*.641;
    box(x,1.842,7.073,1.27,2.404,.134,glass);
    for(const u of [-.589,.589])box(x+u,1.843,7.162,.077,2.43,.094,metal);
    for(const y of [.768,1.467,2.982])box(x,y,7.166,1.27,.145,.095,gold);
    box(mid+k*.158,1.79,7.253,.062,.496,.058,gold);
    solid(x,7.127,1.292,.237,.62,3.1);
  }
  mass(mid-1.32,mid+1.32,7,7.137,3.055,4.19,0x333b3e);
  box(mid,3.52,7.18,.072,.96,.078,gold);
  for(let i=0;i<4;i++){
    const y=.155*(i+1),z=12.254-.43*i;
    mass(mid-4.86,mid+4.86,z-.215,z+.215,-.1,y,stone);
    box(mid,y-.028,z+.208,9.77,.041,.053,ivory);
  }
  mass(-6.34,5.52,7.22,10.749,-.15,.62,stone);
  box(2.36,-.224,11.76,127.61,.539,8.97,0xafa89b);

  const g=new T.BufferGeometry();
  for(const [key,values] of [['position',pos],['normal',norm],['color',colors]])g.setAttribute(key,new T.Float32BufferAttribute(values,3));
  g.setIndex(ix);
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
  return {root,blocks,rings};
}
