import * as T from 'three';
import {G} from '../../../core.js'
import {sculpture} from './artGeometry.js';
import {box as handBox,round as handRound} from '../../../mechanics/climb/solids.js';

// Sculptural studies in World metres. See deccanArt for artwork, artist,
// material and location sources. Relief and fine detail are interpretive.
// Each model remains local to its own loaded cell.
const tau=2*Math.PI;
// Tower of Shadows: OSM 129782454 and footway 1135688300 (2023-01-27).
// Keep paving and vegetation exclusion in the same rotated survey frame.
// The south-west depression is outside the apron. Do not bridge to the hill.
const tower={yaw:-.039,ox:.171,oz:-.481,floor:.108,w:7.765,d:7.79};
const towerApron=(()=>{
  const {yaw,ox,oz,w,d}=tower,c=Math.cos(yaw),s=Math.sin(yaw);
  return [[-w,-1.5*d],[1.5*w,-1.5*d],[1.5*w,1.25*d],
    [1.75*w,1.25*d],[1.75*w,1.75*d],[.5*w,1.75*d],
    [.5*w,d],[-w,d]].map(([u,v])=>[ox+u*c+v*s,oz+v*c-u*s]);
})();
const {cos,sin,PI}=Math;

const white='#ecebe1';
const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const vec=p=>new T.Vector3(...p);

// Gibraltar Rock. OSM contributors, pier 211408794 and ferry 756469760.
// The DEM is flat lake level. All local heights below are from the court.
// Dock levels, stairs, setback of the south pontoon and ornament are estimates.
const rockPier=[[-21.7,-9.1],[-21.5,12.7],[-12.6,12.6],[-12.6,15],[12.8,14.8],
  [12.8,13.1],[33.1,11.9],[35,10.5],[44.1,10.5],[43.9,-10.1],[37.6,-10],
  [37.6,-7.5],[35.8,-7.5],[35.8,-11],[13,-10.9],[12.9,-14.1],[-13.3,-13.9],[-13.3,-9.2]];
function gibraltar({block,contact,post,disk,beam,oval,hoop,frame,face,base},outlineOnly,parent,x,z,name){
  // The loaded deck is also the arrival surface. An arrival using lake
  // height would land below the dock, inside the slab collider.
  const levels=[];
  const stone='#cabda7',cap='#eee3cc',dark='#796e61',steel='#768087',deck='#aa9280';
  function slab(a,b,w,d,h,col){
    levels.push([a-w/2-.0001,b-d/2-.0001,a+w/2+.0001,b+d/2+.0001,base+h]);
    block(a,(h-2.2)/2,b,w,h+2.2,d,col);
    contact(a,b,w,d,h);
  }
  slab(0,.45,26,28.9,0,stone);
  slab(24,-1.45,22,19.1,0,stone);
  slab(15.05,9.8,4.1,3.4,0,stone);
  slab(27.95,9.8,14.1,3.4,0,stone);
  // Lower berths. The south edge runs along the mapped ferry endpoint.
  slab(41.1,.2,5.8,20.6,-1.2,deck);
  slab(-19,1.8,5.2,21.8,-1.2,deck);
  slab(23.5,13.2,21,3.4,-1.2,deck);
  for(let j=0;j<8;j++){
    const h=-(j+1)*1.2/9;
    slab(35.2+j*.4,1,.4,6,h,cap);
    slab(-13.2125-j*.425,1,.425,5,h,cap);
    slab(19,8.3125+j*.425,3.8,.425,h,cap);
  }
  if(outlineOnly)return;
  parent.userData.gibraltarDeck={
    walkAt(X,Z){
      const u=X-x,v=Z-z;
      if(u< -22||u>45||v< -15||v>16)return;
      for(const [l,t,r,b,h] of levels)if(u>=l&&u<=r&&v>=t&&v<=b)return h;
    },
    outdoorTitleAt(X,Z,feet){
      const height=this.walkAt(X,Z);
      if(height!=null&&Math.abs(height-feet)<.45)return name;
    }
  };
  // Pale and ochre square paving occupies the mapped garden 756469762
  // in aerial views. Keep a continuous walking plane beneath the inlay.
  for(let i=0;i<14;i++)for(let j=0;j<13;j++){
    const a=15.8+i,b=-4.95+j;
    face([[a,.012,b],[a,.012,b+1],[a+1,.012,b+1],[a+1,.012,b]],(i+j)%2?'#9a805f':'#ead8ab');
  }
  function rail(a,b,c,d,y=0){
    const len=Math.hypot(c-a,d-b),n=Math.ceil(len/1.6),yaw=Math.atan2(b-d,c-a);
    for(const h of [.16,.52,1.02])block((a+c)/2,y+h,(b+d)/2,len+.12,.1,.14,cap,yaw);
    for(let i=0;i<=n;i++)block(a+(c-a)*i/n,y+.54,b+(d-b)*i/n,.16,1.08,.16,stone);
    contact((a+c)/2,(b+d)/2,len,.16,y+1.07,yaw);
  }
  for(const s of [-1,1]){
    const z=.45+s*14.22,v=.25+s*11;
    rail(-12.78,z,12.78,z);
    rail(-12.78,z,-12.78,1+s*2.6);
    rail(12.78,z,12.78,v);
    if(s===1){rail(13,v,17,v);rail(21,v,34.8,v)}
    else rail(13,v,34.8,v);
    rail(34.8,v,34.8,1+s*3.1);
    for(const u of [-10,-4,3,10,15,23,31]){
      const w=(u<13?z:v)-s*.86;
      disk(u,w,0,.61,.45,dark,.65,12);post(u,w,.6,.61);
      disk(u,w,.61,.08,.65,stone,.65,12);
      beam([u,.67,w],[u,1.57,w],.115,dark,.083,7);
      for(let i=0;i<9;i++){
        const t=tau*i/9,reach=i%2?.92:.66;
        const p=[u+reach*sin(t),1.58+(i%2?.09:.5),w+reach*cos(t)];
        beam([u,1.46,w],p,.076,'#527241',.18,5);
        beam(p,[u+reach*1.45*sin(t),p[1]-.45,w+reach*1.45*cos(t)],.18,'#749148',.012,5);
      }
    }

    for(const u of [-8.7,8.7]){
      const v=s*8.5;
      block(u,.22,v,.56,.44,.55,dark);contact(u,v,.56,.55,.5);
      block(u,.52,v,.52,.23,.42,steel);
      block(u,.657,v,.45,.046,.34,'#ffe2a5');
    }
  }
  for(let j=0;j<7;j++)hoop(43.99,-1.47,-8.6+j*2.9,.32,.09,'#38393b',0,PI/2,16);
  for(let i=0;i<8;i++)hoop(14.5+2.55*i,-1.46,14.91,.32,.095,'#38393b',0,0,16);
  // Square stepped masonry under a double lotus. Keep the four faces
  // distinct from the turned stone above it. Relief motifs are interpretive.
  for(const [y,h,w,k] of [[0,.42,14.6,dark],[.42,.42,14.1,stone],[.84,.19,14.35,cap],
    [1.03,1.83,13.62,stone],[2.86,.19,14,cap],[3.05,.24,13.58,dark],[3.29,.39,12.8,stone]]){
    block(0,y+h/2,0,w,h,w,k);contact(0,0,w,w,y+h);
  }
  for(let i=0;i<4;i++){
    frame(0,0,i*PI/2);
    for(let j=-4;j<=4;j++){
      const a=j*1.48;
      block(a,1.94,6.82,1.36,1.7,.06,'#b7aa95');
      block(a+.71,1.94,6.87,.09,1.81,.15,cap);
      if(j%2){
        hoop(a,1.94,6.91,.5,.055,cap,0,0,16);
        for(let k=0;k<8;k++)beam([a,1.94,6.91],[a+.47*sin(k*PI/4),1.94+.47*cos(k*PI/4),6.91],.034,stone,.034,5);
      }else{
        oval(a,2.32,6.94,.165,.205,.12,cap,0,0,7);
        oval(a,1.91,6.94,.27,.35,.155,stone,0,0,7);
        oval(a,1.61,6.98,.49,.14,.16,cap,0,0,7);
        block(a,1.38,6.97,1,.23,.32,stone);
      }
    }
    block(6.15,3.85,6.15,.48,.34,.49,stone);
    oval(6.15,4.2,6.15,.21,.27,.22,cap,0,0,7);
  }
  frame();
  disk(0,0,3.68,.58,4.65,stone,4.42,56);
  disk(0,0,4.26,.34,4.45,cap,4.57,56);
  for(let j=0;j<44;j++){
    const t=tau*j/44;
    frame(4.47*sin(t),4.47*cos(t),t);
    oval(0,4.18,0,.32,.4,.21,cap,0,.24,7);
  }
  frame();
  post(0,0,4.67,4.6);
}

// One indexed mesh per work. A shared local frame keeps rotated details,
// ground contacts and the world collision shapes on the same axes.
export function deccan({id,x,z,work,outlineOnly},ground,{parent},store,offset){
  const onRock=id==='deccan-1413283934';
  const kit=sculpture(x,z,onRock?(a,b)=>ground(a,b)+1.75:ground,store,offset);
  const {base,vertices,rgb,indices,frame,grade,contact,post,shape,face,grid,block,oval,beam,disk,tube,hoop,path}=kit;
  let releaseCover;
  const sides=[-1,1],iron='#45515a';
  const rust='#90442a',corten='#653626',lightRust='#b66135';
  const cream='#e1d4ba',grey='#92908b';
  const graphite='#35383b';
  let seed=197568;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const mix=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u);
  const add=(a,b)=>a.map((x,i)=>x+b[i]);
  function plate(points,d,col,rim,back=col){
    const q=points.map(p=>add(p,d));
    face(points,col);face(q.slice().reverse(),back);
    for(let i=0;i<q.length;i++){
      const j=(i+1)%q.length;
      face([points[i],points[j],q[j],q[i]],rim);
    }
  }
  function bar(p,q,w,d,col,twist=0){
    const a=vec(p),b=vec(q),delta=b.clone().sub(a),length=delta.length();
    if(length<.0001)return;
    const center=a.lerp(b,.5),turn=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
    shape(new T.BoxGeometry(w,length,d).rotateY(twist).applyQuaternion(turn).translate(center.x,center.y,center.z),col);
  }

  const darkBronze='#433228',bronze='#73513a',gold='#d9a452',patina='#385348',verdigris='#5b786b';
  const alabaster='#e0dfd1',shade='#aea99e',slate='#6b7270',water='#518898',foam='#b1dce0';
  const around=(n,fn)=>{for(let j=0;j<n;j++)fn(tau*j/n,j)};
  // Stacked cross sections for masonry and drapery. A level is
  // [height,xRadius,zRadius,xOffset,zOffset]. Stagger folds with height.
  function profiles(rows,ink,n=24,pleats=0){
    const at=(row,a)=>{
      const [h,w,d,x=0,z=0]=row,f=1+pleats*cos(13*a+.48*h);
      return [x+w*f*sin(a),h,z+d*f*cos(a)];
    };
    grid(n,rows.length-1,(u,v)=>at(rows[Math.round(v*(rows.length-1))],tau*u),ink);
    face(path(n,u=>at(rows.at(-1),u*tau)),ink);
    face(path(n,u=>at(rows[0],-u*tau)),ink);
  }
  function pedestal(levels){
    for(const [y,w,d,h,col] of levels)block(0,y+h/2,0,w,h,d,col);
  }
  // Indicate lettering as rows of shallow chisel marks. No transcribed
  // inscriptions, guessed names, text textures or imported photographs.
  function marks(x,y,z,w,h,n,col){
    for(let j=0;j<n;j++){
      const length=w*(.57+random()*.42);
      block(x-w/2+length/2,y+h*(.5-(j+.5)/n),z,length,.37*h/n,.008,col);
    }
  }
  function slab(a,b,w,d,h,ink=shade){
    const g=Math.min(-.12,grade(a,b)-.12);
    block(a,(h+g)/2,b,w,h-g,d,ink);
    contact(a,b,w,d,h);
  }
  function limb(a,b,c,r,tint,hand=.43){
    beam(a,b,r,tint,r*.73);
    oval(...b,r*.81,r*.808,r*.81,tint,0,0,10);
    beam(b,mix(b,c,.32),r*.735,tint,r*.809);
    beam(mix(b,c,.316),c,r*.805,tint,r*hand);
    oval(...c,r*hand*1.23,r*hand*1.35,r*hand*1.21,tint,0,0,9);
  }
  function facet([x,y,z],w,h,d,ink){
    const loop=[[x-w,y,z],[x,y,z+d],[x+w,y,z],[x,y,z-d]];
    for(let i=0;i<4;i++){
      const a=loop[i],b=loop[(i+1)%4];
      face([a,b,[x,y+h,z]],ink);face([b,a,[x,y-h,z]],ink);
    }
  }
  // Extrude a concave profile without filling in the intervening air.
  function relief(points,z,depth,tint,bevel=0){
    const outline=new T.Shape(points.map(([u,v])=>new T.Vector2(u,v)));
    const g=new T.ExtrudeGeometry(outline,{depth,bevelEnabled:!!bevel,bevelSegments:1,bevelThickness:bevel,bevelSize:bevel});
    shape(g.translate(0,0,z),tint);
  }
  // Low-facet face with an actual brow, cheeks, nose and chin.
  function head(x,y,z,s,ink,shadow=darkBronze,stare=graphite,tilt=0){
    const p=(a,h,d)=>[x+s*a,y+s*(h*cos(tilt)-d*sin(tilt)),z+s*(d*cos(tilt)+h*sin(tilt))];
    oval(x,y,z,.409*s,.538*s,.446*s,ink,0,tilt,11);
    oval(...p(0,-.236,.167),.32*s,.298*s,.281*s,ink,0,tilt,9);
    beam(p(0,-.306,0),p(0,-.863,0),.201*s,ink,.267*s,9);
    for(const k of sides){
      oval(...p(k*.398,-.031,0),.062*s,.116*s,.076*s,ink,0,0,7);
      bar(p(k*.043,.053,.431),p(k*.276,.063,.341),.061*s,.054*s,shadow);
      bar(p(k*.071,-.017,.436),p(k*.224,-.017,.393),.031*s,.026*s,stare);
    }
    facet(p(0,-.064,.431),.082*s,.179*s,.119*s,ink);
    bar(p(-.102,-.287,.446),p(.102,-.287,.446),.029*s,.036*s,shadow);
  }
  // A low-facet cross-section for small figurative details.
  const chip=(p,q,r,tint,end=r)=>{
    const d=vec(q).sub(vec(p)).normalize(),e=new T.Vector3(0,0,1);
    if(Math.abs(d.z)>.92)e.set(1,0,0);
    const a=d.clone().cross(e).normalize(),b=a.clone().cross(d);
    const ring=(c,w)=>sides.flatMap(k=>[add(c,a.clone().multiplyScalar(k*w).toArray()),add(c,b.clone().multiplyScalar(k*w).toArray())]);
    const l=ring(p,r),m=ring(q,end);
    face(l,tint);face(m.slice().reverse(),tint);
    for(let j=0;j<4;j++){
      const u=(j+1)%4;
      face([l[j],l[u],m[u],m[j]],tint);
    }
  };
  const blue='#1c4880', cobalt='#183767',orange='#ee7125',yellow='#ffd742';
  // Side-on sculptures use a cross section through XY. The open bands
  // model actual through-holes, keeping both faces visible from the walk.
  function band(a,h,b,w,r,th,depth,c,n=40,tilt=0){
    const point=(u,i)=>{
      const t=u*tau,x=(w-i*th)*cos(t),y=(r-i*th)*sin(t);
      return [a+x*cos(tilt)-y*sin(tilt),h+x*sin(tilt)+y*cos(tilt),b];
    };
    for(let i=0;i<n;i++)plate([point(i/n,0),point((i+1)/n,0),point((i+1)/n,1),point(i/n,1)],[0,0,depth],c,c);
  }
  const prism=(foot,top,c)=>{
    face(foot,c);face(top.slice().reverse(),c);
    for(let j=0;j<foot.length;j++){
      const next=(j+1)%foot.length;
      face([foot[j],foot[next],top[next],top[j]],c);
    }
  };
  function torso(hip,neck,r,col){
    const mid=mix(hip,neck,.59);
    beam(hip,mid,r*.79,col,r*.944,12);
    beam(mid,neck,r*.947,col,r*.638,12);
    oval(...hip,r*.889,r*.753,r*.734,col,0,0,10);
    oval(...mix(hip,neck,.818),r*1.181,r*.667,r*.678,col,0,0,10);
  }
  function palm(p,s,col){
    oval(...p,s*.624,s*.241,s*.667,col,0,0,8);
    for(let j=-1;j<=2;j++)bar(add(p,[s*j*.216,0,.009]),add(p,[s*j*.246,s*.131,s*(.784-.103*Math.abs(j))]),s*.152,s*.137,col);
  }
  const brass='#cd9b46',pale='#f1e7ce',shadow='#6a6257',sand='#c49978',teal='#387576',steel='#868d92',indigo='#35526e';
  // A filled wedge with vertices at independently chosen elevations.
  function ramp(a,b,w,d,low,high,c){
    const foot=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[a+u*w/2,-.145,b+v*d/2]);
    prism(foot,foot.map(([x,_,z],i)=>[x,i<2?low:high,z]),c);
    // Keep the collision levels close to the gentle grade.
    const steps=Math.max(1,Math.ceil(Math.abs(high-low)/.147));
    for(let j=0;j<steps;j++)contact(a,b+d*((j+.5)/steps-.5),w,d/steps,low+(high-low)*(j+.5)/steps);
  }
  // Portrait work uses head-height units. The rings narrow at the temples,
  // turn under the jaw and carry the nose, eyelids and lips in real relief.
  function portrait([x,y,z],s,ink,dark,round=.4,lobes=.14,shut=false){
    const p=(a,b,d)=>[x+a*s,y+b*s,z+d*s];
    const rows=[[-.496,.164,.192,.174],[-.438,.262,.277,.117],[-.283,.337,.366,.054],
      [-.142,.383,.411,.008],[-.026,round,.421,.003],[.081,round,.427,0],
      [.22,round*.977,.412,-.021],[.364,round*.799,.346,-.046],[.456,.207,.226,-.049],[.5,.06,.09,-.033]];
    profiles(rows.map(([b,w,d,v])=>[y+b*s,w*s,d*s,x,z+v*s]),ink,24);
    for(let k of sides){
      oval(...p(k*round,-.094,.015),.066*s,lobes*s,.075*s,ink,.069*k,0,10);
      oval(...p(k*round,-.085,.063),.027*s,.069*s,.021*s,dark,0,0,7);
      const lid=t=>p(k*(.047+.207*t),.003-.019*sin(t*PI)+.015*t,.423-.091*t);
      tube(path(7,t=>lid(7*t/6)),.012*s,dark,false,5,7);
      tube(path(7,t=>p(k*(.053+.226*t),.058+.032*sin(t*PI*1.171),.429-.11*t)),.023*s,ink,false,5,8);
      if(!shut)oval(...p(.126*k,.008,.397),.023*s,.017*s,.017*s,dark,0,0,7);
      oval(...p(k*.112,-.125,.352),.126*s,.079*s,.054*s,ink,k*.377,0,9);
      oval(...p(k*.058,-.188,.441),.037*s,.026*s,.044*s,ink,0,0,8);
    }
    prism([p(-.043,.079,.391),p(.043,.079,.391),p(0,.073,.444)],
      [p(-.073,-.183,.388),p(.074,-.183,.388),p(0,-.206,.546)],ink);
    oval(...p(0,-.321,.411),.091*s,.024*s,.023*s,ink,0,0,9);
    tube(path(9,u=>p(.25*(u-.453),-.304+.017*cos(2*PI*u),.427-.027*cos(tau*u))),.009*s,dark,false,5,9);
    beam(p(0,-.274,0),p(0,-.821,0),.193*s,ink,.28*s,14);
  }
  function toes(a,b,z,r,ink){
    oval(a,b+.066*r,z,.152*r,.078*r,.304*r,ink,0,0,12);
    for(let j=0;j<5;j++)oval(a+(j-2)*.051*r,b+.044*r,z+(.248-.01*j)*r,.028*r,.039*r,.058*r,ink,0,0,7);
  }
  function hand(p,s,k,ink,raised=true){
    const [a,h,b]=p,d=raised?1:-1;
    oval(a,h,b,.19*s,.216*s,.084*s,ink,0,0,10);
    for(let j=0;j<4;j++){
      const x=a+k*.079*s*(j-1.5);
      beam([x,h+.129*d*s,b],[x+(x-a)*.197,h+(.455-.037*Math.abs(1-j))*d*s,b+.043*s],.043*s,ink,.029*s,8);
    }
    beam([a-k*.117*s,h-.079*d*s,b],[a-k*.24*s,h+.177*d*s,b+.105*s],.057*s,ink,.043*s,8);
  }
  const Jaipur='#e0b360',jShade='#c28e40',marble='#f3f0dc',tick='#766653';
  // The bowls are set into the paving in Jaipur. Keep the complete mapped
  // rim, lowering the interior only to the surface available in the cell.
  function bowl(a,b,r,h,sectors,rot){
    const P=(t,v,extra=0)=>[a+v*r*sin(t),.071+(h-.071)*(1-Math.sqrt(Math.max(0,1-v*v)))+extra,b+v*r*cos(t)];
    // Only the two Kapali and two Jai Prakash bowls. On the 10 m
    // triangulation, a linear patch reaches its extrema at perimeter
    // vertices, triangle-edge cuts or an enclosed grid vertex. Retain
    // the level bowl, scales and crosshairs as a single rigid assembly.
    const first=vertices.length,R=r*1.076,X=x+a,Z=z+b;
    let low=grade(a,b),lift=low;
    const sample=(u,v)=>{
      const y=grade(a+u,b+v);
      low=Math.min(low,y);lift=Math.max(lift,y);
    };
    let u=0,v=R;
    for(let i=1;i<=28;i++){
      const U=R*sin(i*tau/28),V=R*cos(i*tau/28);
      sample(U,V);
      // Each side is shorter than one grid interval on all three axes.
      const cut=(start,end)=>{
        if(start===end)return;
        const t=(Math.ceil(Math.min(start,end)/10)*10-start)/(end-start);
        if(t>0&&t<1)sample(u+t*(U-u),v+t*(V-v));
      };
      cut(X+u,X+U);cut(Z+v,Z+V);cut(X+Z+u+v,X+Z+U+V);
      u=U;v=V;
    }
    const gx=Math.round(X/10)*10-X,gz=Math.round(Z/10)*10-Z;
    if(gx*gx+gz*gz<R*R)sample(gx,gz);
    const toe=low-lift-.188;
    disk(a,b,toe,.053-toe,R,slate,r*1.072,28);
    const n=sectors||1,da=tau/n,w=sectors?.519:1;
    for(let j=0;j<n;j++){
      const T=u=>rot+(j+u*w)*da;
      const segments=sectors?6:28;
      grid(segments,8,(u,v)=>P(T(u),sin(v*PI*.5)),marble);
      grid(segments,1,(u,v)=>[a+sin(T(u))*r,.045+v*(h-.045),b+cos(T(u))*r],Jaipur);
      for(let q of [.294,.519,.694,.843,.936,.985])grid(segments,1,(u,v)=>P(T(u),q+v*.006,.016),tick);
      const marks=sectors?2:16;
      for(let k=0;k<marks;k++)grid(1,8,(u,v)=>P(T((k+u*.039)/marks),sin(v*PI*.5),.017),tick);
      if(sectors)for(let k of [0,1])grid(7,1,(u,v)=>{
        const p=P(T(k),sin(u*PI*.5));p[1]*=v;return p;
      },jShade);
    }
    for(let k of [0,PI/2]){
      const p=P(k,1,.021),q=P(k+PI,1,.021);bar(p,q,.013,.013,slate);
    }
    disk(a,b,h+.016,.027,.062,graphite,.063,12);
    for(let i=first+1;i<vertices.length;i+=3)vertices[i]+=lift;
    post(a,b,r*1.072,lift+.053,-Infinity,'smooth');
    post(a,b,r,lift+h);
    return lift;
  }
  switch(id){
    case 'deccan-1431104888':{
      frame(0,0,handYaw);
      const brushed='#757d7c',seam='#555d5b',cast='#b0aba0';
      slab(0,0,handWidth,handDepth,.362,cast);
      // Prevent the small collider bands becoming artificial climbing holds.
      const baseY=base+(offset?.y??0),cs=cos(handYaw),sn=sin(handYaw);
      const fixed={fixed:true,noGrip:true};
      for(let k of sides){
        slab(k*2.236,-.752,.392,2.515,4.804,cast);
        // The inclined struts project into the viewing side of the base.
        // Follow the rendered cross section without sealing the side gaps.
        const a=[k*2.237,.328,.768],b=[k*.986,5.271,.763],w=.411,d=.646;
        bar(a,b,w,d,cast);
        const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
        const pad=(Math.abs(dx)*w+Math.abs(dz)*d)/(2*Math.hypot(dx,dy,dz));
        const count=12;
        for(let j=0;j<count;j++){
          const [u,y,v]=mix(a,b,(j+.5)/count);
          const half=dy/(2*count)+pad;
          if(store)store.add(handBox(x+offset.x+u*cs+v*sn,z+offset.z+v*cs-u*sn,
            (w+Math.abs(dx)/count)/2,(d+Math.abs(dz)/count+.00006)/2,handYaw,
            baseY+Math.max(.362,y-half),baseY+y+half,'smooth',fixed));
        }
      }
      block(0,4.902,-.153,5.578,.567,3.514,cast);
      contact(0,-.153,5.578,3.514,5.1855,0,4.6185);
      // A single cylinder used to clip through the foot and project well
      // beyond the narrowing shaft. Bands share the drawn cone's profile.
      const foot=.293,rise=11.874,lower=1.163,upper=.724,bands=16;
      disk(0,0,foot,rise,lower,cast,upper,22);
      if(store)for(let j=0;j<bands;j++){
        const lo=foot+rise*j/bands,hi=foot+rise*(j+1)/bands;
        const radius=lower+(upper-lower)*j/bands;
        store.add(handRound(x+offset.x,z+offset.z,radius,
          baseY+Math.max(.362,lo),baseY+hi,'smooth',fixed));
      }
      for(let j=0;j<4;j++){
        const lo=11.103+j*.258;
        disk(0,0,lo,.135,.836,seam,.836,18);
        if(store)store.add(handRound(x+offset.x,z+offset.z,.836,
          baseY+lo,baseY+lo+.135,'smooth',fixed));
      }
      // An upturned palm. The long splayed fingers and thumb read as the
      // two wings and head of a bird. A single section turns on the shaft.
      const profile=[[-1.244,12.01],[1.248,12.01],[1.937,14.537],[5.224,15.939],
        [7.841,18.714],[10.105,22.414],[11.136,24.572],[10.847,25.171],[9.818,24.489],
        [7.171,21.889],[8.882,25.456],[8.623,25.942],[7.779,25.53],[4.746,22.146],
        [5.881,25.389],[5.463,25.702],[4.793,25.25],[2.224,21.986],[2.604,24.665],
        [2.218,24.894],[1.671,24.403],[.004,21.442],[-1.959,20.692],[-4.272,20.828],
        [-7.574,22.692],[-9.957,23.737],[-11.968,23.555],[-12.526,23.066],
        [-10.247,22.339],[-9.824,21.929],[-10.956,21.366],[-8.649,20.789],
        [-6.746,18.169],[-5.013,16.323],[-2.269,14.932]];
      relief(profile,-.366,.732,brushed,.054);
      for(let k of sides){
        const line=(x,y,b,h,w=.048)=>bar([x,y,.424*k],[b,h,.424*k],w,.034,seam);
        for(let j=0;j<4;j++)line(-1.121+.71*j,14.214,2.348+2.379*j,22.644);
        line(-8.641,21.414,-2.994,17.546);line(-5.701,18.724,-.239,15.667);
        line(-3.219,19.739,2.137,17.667);line(-1.723,16.661,5.635,19.611);
        for(let x of [-.763,.744])line(x,12.051,x,15.127,.084);
      }
      break;
    }
    case 'deccan-5790192353':{
      const {yaw,ox,oz,w,d}=tower;
      frame(ox,oz,yaw);
      // The path is drawn .082 above grade. Refit the flat platform at
      // every bake, including the corners and full widths of the returns.
      let floor=tower.floor;
      for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)
        floor=Math.max(floor,grade(i*w/4,j*d/4)+.108);
      const lift=floor-tower.floor;
      // Inferred F1 from the mapped slab (OSM 129782454) and the open
      // north view (Commons: The Shadow Tower, Capitol Complex, Chandigarh,
      // 2016-09-04). Screen spacing and roof opening are estimates.
      const obstacles=[],footprints=[];
      function rect(a,b,w,d){
        footprints.push({kind:'partition',points:[[a-w/2,b-d/2],[a+w/2,b-d/2],
          [a+w/2,b+d/2],[a-w/2,b+d/2]]});
      }
      function screen(a,b,w,d,top,lo=0){
        contact(a,b,w,d,top,0,lo);
        obstacles.push([a,lo,b,w,top-lo,d]);
        rect(a,b,w,d);
      }
      const stone='#aaa598',side='#918f88',light='#bcb8ad';
      // 2016-09-04 Lillottama, north side: rose paving and low east return.
      // https://commons.wikimedia.org/wiki/File:The_Shadow_Tower,_Capitol_Complex,_Chandigarh.jpg
      // Side elevation, pale forecourt joints and soffit (Feb 2022 upload):
      // https://im.whatshot.in/img/2022/Feb/og-1643873656.jpg
      // https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/215025/373998
      // https://www.openstreetmap.org/way/1135688300
      // 2001-07-09 corner shows the raised south edge, not a level crossing:
      // https://commons.wikimedia.org/wiki/File:Chandigarh_Capitol_Complex_-_Le_Corbusier_-_Hall_of_Shadows.jpg
      // Bounds, joint pitch, east upstand and colours inferred. One apron
      // runs from the mapped path round the east end to the open north face.
      // Shared triangle heights for drawing and foot probes. The apron
      // meets the raised footpath surface at the perimeter.
      // Job 460/11, paved datum beside the tower. Carry the eastern
      // turn one paving bay into the esplanade, never over the sunken
      // lawn. The extent and joint spacing are a fit, not a survey.
      const dx=w/4,dz=d/4,rows=[];
      for(let j=-6;j<=7;j++){
        const row=[];
        for(let i=-4;i<=(j>=5?7:6);i++){
          const a=i*dx,b=j*dz;
          const blend=Math.min(1,Math.max(0,(i-4)/2,(-4-j)/2,(j-4)/(i===2?1:3)));
          const g=grade(a,b);
          const height=i===7?g+.094:blend?Math.max(g+.102,floor+(g+.102-floor)*blend):floor;
          row.push([a,height,b]);
        }
        rows.push(row);
      }
      const inside=(i,j)=>i>=-4&&i<(j>=5?7:6)&&j>=-6&&j<7&&(j<4||i>=2);
      const paver=(i,j)=>rows[j+6][i+4];
      // Share the A-C diagonal with the visible paving and ground probes.
      function deck(a,b){
        const i=Math.floor(a/dx),j=b===d&&a<2*dx?3:Math.floor(b/dz);
        if(!inside(i,j))return;
        const u=a/dx-i,v=b/dz-j;
        const A=paver(i,j)[1],C=paver(i+1,j+1)[1];
        return base+(u>v?(1-u)*A+(u-v)*paver(i+1,j)[1]+v*C:
          (1-v)*A+(v-u)*paver(i,j+1)[1]+u*C);
      }
      // Previously only the square under the screens had a store solid.
      // Use non-overlapping rectangles for the L-shaped outside floor.
      function apron(i,j,m,n){
        if(!store)return;
        const l=i*dx,r=m*dx,t=j*dz,h=n*dz;
        let high=-Infinity,low=Infinity;
        for(let u=i;u<=m;u++)for(let v=j;v<=n;v++){
          const y=paver(u,v)[1];
          high=Math.max(high,y);low=Math.min(low,y);
        }
        const c=cos(yaw),s=sin(yaw),X=x+offset.x+ox,Z=z+offset.z+oz,Y=offset.y;
        const U=(l+r)/2,V=(t+h)/2;
        store.add(handBox(X+U*c+V*s,Z+V*c-U*s,(r-l)/2,(h-t)/2,yaw,
          Y+base+low-.17,Y+base+high,'smooth',{fixed:true,noGrip:true,
            sampleTop(px,pz){
              const a=(px-X)*c-(pz-Z)*s,b=(px-X)*s+(pz-Z)*c;
              // The outer edge is a closed solid but cells are half-open.
              return Y+deck(Math.min(r-1e-7,Math.max(l+1e-7,a)),
                Math.min(h-1e-7,Math.max(t+1e-7,b)));
            }
          }));
      }
      apron(-4,-6,4,-4);
      apron(4,-6,6,4);
      apron(2,4,6,7);
      apron(6,5,7,7);
      const palette=['#c7bcaa','#bdb5a7','#c4bba9','#c8beae'];
      for(let j=-6;j<7;j++)for(let i=-4;i<7;i++){
        if(!inside(i,j))continue;
        const A=paver(i,j),B=paver(i+1,j),C=paver(i+1,j+1),D=paver(i,j+1);
        const hall=i<4&&j>=-4&&j<4;
        const tone=hall?['#a38072','#ac8b7c','#a98778'][(i+2*j+18)%3]:palette[(i*3+j*j+16)%4];
        face([A,D,C],tone);face([A,C,B],tone);
        const edge=(p,q,outer)=>{
          if(outer){
            const down=([a,h,b])=>[a,Math.min(h-.17,grade(a,b)-.12),b];
            face([p,q,down(q),down(p)],side);
          }else{
            const joint=([a,h,b],t)=>[a+(p[0]===q[0]?t:0),h+.006,b+(p[2]===q[2]?t:0)];
            face([joint(p,0),joint(q,0),joint(q,.018),joint(p,.018)],'#766c61');
          }
        };
        edge(A,B,!inside(i,j-1));edge(A,D,!inside(i-1,j));
        if(!inside(i+1,j))edge(B,C,true);
        if(!inside(i,j+1))edge(D,C,true);
      }
      contact(0,0,2*w,2*d,floor);
      // The low concrete return stops one bay short of the north corner.
      // Match its body to contact and plan, leaving a full passage beside it.
      const pitch=15.287/7,wallEnd=-7.6435+pitch;
      const wallLength=4*pitch,wallZ=wallEnd+wallLength/2;
      block(6.375,floor+.305,wallZ,.378,.61,wallLength,side);
      screen(6.375,wallZ,.378,wallLength,floor+.61,floor);
      // The open side faces north. The east and west fins shade a low
      // sun, horizontal blades break the higher sun on the south side.
      for(let k of sides)for(let j of sides){
        const a=4.231*k,b=4.231*j;
        const radius=.204,top=7.3245+lift;
        disk(a,b,floor,top-floor,radius,stone,radius,16);
        post(a,b,radius,top,floor);
        obstacles.push([a,floor,b,2*radius,top-floor,2*radius]);
        footprints.push({kind:'partition',points:Array.from({length:16},(_,j)=>
          [a+radius*sin(tau*j/16),b+radius*cos(tau*j/16)])});
      }
      for(let n=0;n<3;n++){
        const y=.163+lift+n*2.418;
        for(let k of sides){
          block(k*6.975,y+2.329,0,1.55,.166,15.5,light);
          contact(k*6.975,0,1.55,15.5,y+2.412,0,y+2.246);
          // ARCC 2012, p.239. East fins set at 45 degrees.
          // Southeast sightline inferred from the winter morning study.
          // Keep the two end returns and the existing west rhythm.
          const count=k===1?[7,9,13][n]:[9,7,11][n];
          for(let j=0;j<=count;j++){
            const z=(j/count-.5)*15.287;
            const bottom=n?y-.006:floor;
            const top=y+2.246;
            if(k<0||!j||j===count){
              block(k*6.975,(bottom+top)/2,z,1.578,top-bottom,.132,stone);
              if(!n)screen(k*6.975,z,1.578,.132,top,floor);
              else contact(k*6.975,z,1.578,.132,top,0,bottom);
              continue;
            }
            // Fit the entire rotated rectangle between the two slab edges.
            const mid=6.975,t=.132,span=1.55*Math.SQRT2-t,turn=-PI/4;
            block(mid,(bottom+top)/2,z,span,top-bottom,t,stone,turn);
            contact(mid,z,span,t,top,turn,bottom);
            if(n)continue;
            const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,l])=>[
              mid+(i*span-l*t)*Math.SQRT1_2/2,z+(i*span+l*t)*Math.SQRT1_2/2]);
            footprints.push({kind:'partition',points});
            // Bound each slice by both ends as well as the long edges.
            // Only route review uses AABBs. The actual solid is oriented.
            const step=1.55/12;
            for(let i=0;i<12;i++){
              const left=-.775+i*step,right=left+step;
              const lo=Math.max(left-t*Math.SQRT2,-span*Math.SQRT1_2-right,-.775);
              const hi=Math.min(right+t*Math.SQRT2,span*Math.SQRT1_2-left,.775);
              obstacles.push([mid+(left+right)/2,bottom,z+(lo+hi)/2,step,top-bottom,hi-lo]);
            }
          }
        }
        for(let h of [1.102,2.332]){
          block(0,y+h,6.969,12.429,.155,1.551,light);
          if(!n&&h===1.102)screen(0,6.969,12.429,1.551,y+h+.0775,y+h-.0775);
          else contact(0,6.969,12.429,1.551,y+h+.0775,0,y+h-.0775);
        }
        for(let j=-3;j<=3;j++){
          const bottom=n?y-.006:floor;
          block(j*2.041,(bottom+y+2.2545)/2,6.972,.151,y+2.2545-bottom,1.542,side);
          if(!n)screen(j*2.041,6.972,.151,1.542,y+2.2545,floor);
          else contact(j*2.041,6.972,.151,1.542,y+2.2545,0,bottom);
        }
      }
      // One shaded hall. Treat the deep side screens as exterior until
      // their inner edge. The open north edge has no door or threshold.
      if(store){
        const name=work.name,c=cos(yaw),s=sin(yaw);
        const plans=[{building:id,id:'1',revision:5,floorLabel:'F1',y:floor,
          rooms:[{x:-w,z:-d,w:2*w,d:2*d,name,kind:'hall'}],
          furniture:[],windows:[],footprints,doors:[[0,-d,12.372,0]],
          features:[{kind:'exit',id:'north',name,x:0,z:-d,outdoors:true,publicEntry:true,to:[]}]}];
        function local(X,Z){
          const a=X-x-ox,b=Z-z-oz;
          return [a*c-b*s,a*s+b*c];
        }
        parent.userData.shadowTowerFloor={
          door:{x,z}, // ground datum used by campusFloor, never an entry pin
          outdoorTitleAt(X,Z,feet){
            // Only the paved turn into the open north side, not the forecourt.
            const [a,b]=local(X,Z);
            if(Math.abs(a)>6.186||b> -d||b< -1.5*d)return;
            const deck=this.walkAt(X,Z);
            if(deck!=null&&Math.abs(feet-deck)<.4)return name;
          },
          walkAt(X,Z){
            if(Math.abs(X-x)>15||Math.abs(Z-z)>15)return;
            const [a,b]=local(X,Z);
            return deck(a,b);
          },
          mapAt(X,Z,Y){
            if(!(Math.abs(Y-floor)<1.25))return;
            const [a,b]=local(X,Z);
            if(Math.abs(a)>=6.186||b<=-d||b>=6.1935)return;
            return {name,room:name,id:'1',plans,x:a,z:b,planAngle:-yaw,obstacles,outline:true};
          }
        };
      }
      // A continuous roof over the perimeter only. From below, the
      // diagonal clerestory is visible through the middle (interior
      // photo https://im.whatshot.in/img/2022/Feb/vertical-1643873592.jpg).
      // Eight panels connect the square eaves to the rotated curb.
      const e=7.775,r=3.9*Math.SQRT2,low=7.3245+lift,high=7.6175+lift;
      // The square perimeter and higher diamond cap together shelter
      // the occupied floor. Do not cover the approach or open forecourt.
      if(store){
        const cover=new T.Group();
        cover.position.set(x+ox,base,z+oz);
        cover.rotation.y=yaw;
        parent.add(cover);
        const rain=G.sys.rainCovers??=new Map();
        const bounds=[{x:0,z:0,w:2*e,t:2*e,bottom:floor-.16,top:high}];
        const mount=()=>rain.set(cover,bounds);
        const remove=()=>rain.delete(cover);
        parent.addEventListener('added',mount);
        parent.addEventListener('removed',remove);
        if(parent.parent)mount();
        releaseCover=()=>{
          remove();
          parent.removeEventListener('added',mount);
          parent.removeEventListener('removed',remove);
        };
      }
      const edge=[[-e,-e],[0,-e],[e,-e],[e,0],[e,e],[0,e],[-e,e],[-e,0]];
      const at=([a,b],h)=>[a,h,b];
      for(let i=0;i<8;i++){
        const A=edge[i],B=edge[(i+1)%8];
        const inner=([a,b])=>[a*r/(Math.abs(a)+Math.abs(b)),b*r/(Math.abs(a)+Math.abs(b))];
        const C=inner(B),D=inner(A);
        const strip=[A,B,C,D];
        face(strip.map(p=>at(p,low)),side);
        face(strip.reverse().map(p=>at(p,high)),stone);
        for(const [p,q] of [[A,B],[C,D]])
          face([at(p,low),at(p,high),at(q,high),at(q,low)],stone);
      }
      frame(ox,oz,PI*.25+yaw);
      for(let k of sides){
        for(let j=-3;j<=3;j++){
          block(4.467*k,lift+9.665,j*1.605,1.079,4.143,.168,side);
          block(j*1.37,lift+9.664,4.475*k,.154,4.128,1.065,stone);
        }
        for(let j=0;j<3;j++){
          block(4.459*k,lift+8.679+1.052*j,0,1.103,.131,9.723,light);
          block(0,lift+8.678+1.052*j,4.475*k,8.28,.135,1.089,light);
        }
      }
      block(0,lift+11.808,0,10.219,.227,10.213,stone);
      break;
    }
    case 'deccan-5846373585':{
      frame(0,0,hillYaw);
      // SoC 2020 Annex B, job 460. The paving at the foot joins
      // the surrounding esplanade. Fit the existing grade at the edges.
      const edge=9.257;
      for(let i=-12;i<12;i++){
        const u=i*1.2;
        for(let j=0;j<3;j++){
          const b=edge+j;
          const corner=(x,z)=>[x,grade(x,z)+.094,z];
          const A=corner(u,b),B=corner(u+1.2,b),C=corner(u+1.2,b+1),D=corner(u,b+1);
          const tint=['#c3b9aa','#bfb6a8','#c8beae'][(i+12+j)%3];
          face([A,D,C],tint);face([A,C,B],tint);
          if(store){
            const C0=cos(hillYaw),S0=sin(hillYaw),Y=base+offset.y;
            const X=x+offset.x+(u+.6)*C0+(b+.5)*S0,Z=z+offset.z+(b+.5)*C0-(u+.6)*S0;
            store.add(handBox(X,Z,.6,.5,hillYaw,Y+Math.min(A[1],B[1],C[1],D[1])-.17,
              Y+Math.max(A[1],B[1],C[1],D[1]),'smooth',{fixed:true,noGrip:true,
                sampleTop(a,d){
                  const h=.5+((a-X)*C0-(d-Z)*S0)/1.2,k=.5+(a-X)*S0+(d-Z)*C0;
                  return Y+(h>k?(1-h)*A[1]+(h-k)*B[1]+k*C[1]:
                    (1-k)*A[1]+(k-h)*D[1]+h*C[1]);
                }
              }));
          }
        }
      }
      const turf='#798753',cast='#b9b09e',seam='#948f86';
      ramp(0,0,37.718,18.514,6.345,.096,cast);
      for(let i=0;i<4;i++){
        const b=-9.258+i*1.164;
        ramp(0,b+.587,37.949,1.181,6.397-i*.394,6.002-i*.394,turf);
      }
      const p=(a,b)=>[a,3.244-.33754*b,b];
      // 0.60 x 1.20 m shuttering module measured on the inclined face.
      for(let j=-15;j<=15;j++)bar(p(j*1.2,-4.567),p(j*1.2,9.132),.023,.036,seam);
      const spacing=.60/Math.hypot(1,.33754);
      for(let j=0;j<=24;j++)bar(p(-18.801,9.052-j*spacing),p(18.801,9.052-j*spacing),.023,.036,seam);
      const line=(u,v)=>{
        const a=u*2*PI;
        const [x,y,z]=p(-17.192+34.384*u,2.213+5.606*sin(a)+v*.419);
        return [x,y+.172,z];
      };
      grid(82,1,line,cream);
      for(let v of [0,1])grid(82,1,(u,t)=>add(line(u,v),[0,-t*.191,0]),shade);
      bar([-18.88,2.607,2.235],[18.88,2.607,2.235],.19,.196,alabaster);
      break;
    }
    case 'deccan-10593797001':{
      // Chandigarh 2020 SoC Annex C, wall and ramp plan and four
      // site views. Keep surveyed pin and existing approximate bounds.
      const angle=memorialYaw,cast='#bcb6a8',rim='#918a7c';
      frame(0,0,angle);
      const inner=6.846,outer=9.624,peak=3.6576,turn=peak/2;
      const sandstone=['#a66e57','#b37e63','#aa775e','#b68269'];
      // The three slopes used to overlap at the elbows. Rectangles
      // abut at their actual landing levels, including in the solid store.
      function walk(l,r,n,f,start,end,alongZ=false){
        const w=r-l,d=f-n,u=(l+r)/2,v=(n+f)/2;
        const h=(a,b)=>start+(end-start)*(alongZ?(b-n)/d:(a-l)/w);
        const pt=(a,b)=>[a,h(a,b),b];
        const corners=[[l,n],[r,n],[r,f],[l,f]];
        const bottom=Math.min(-.145,...corners.map(([a,b])=>grade(a,b)-.15));
        for(let i=0;i<4;i++){
          const [a,b]=corners[i],[c,e]=corners[(i+1)%4];
          // No transverse cheek between consecutive runs and landings.
          const internal=(n===-outer&&l===inner&&(i===2||i===3))||
            (f===outer&&n===inner&&l===inner&&(i===0||i===3))||
            (alongZ&&(i===0||i===2))||(l<inner&&i===1);
          if(!internal)face([[a,bottom,b],[c,bottom,e],pt(c,e),pt(a,b)],cast);
        }
        const nx=Math.max(1,Math.round(w/.72)),nz=Math.max(1,Math.round(d/.72));
        for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
          const a=l+w*i/nx,b=n+d*j/nz,c=l+w*(i+1)/nx,e=n+d*(j+1)/nz;
          const coping=alongZ?(i===0||i===nx-1):(j===0||j===nz-1);
          face([pt(a,b),pt(a,e),pt(c,e),pt(c,b)],coping?'#bda48e':sandstone[(i+3*j)%4]);
        }
        if(!store)return;
        const C=cos(angle),S=sin(angle);
        const X=x+offset.x+u*C+v*S,Z=z+offset.z+v*C-u*S,Y=base+offset.y;
        store.add(handBox(X,Z,w/2,d/2,angle,Y+bottom,Y+Math.max(start,end),'smooth',{
          fixed:true,noGrip:true,sampleTop(A,B){
            const dx=A-X,dz=B-Z;
            return Y+h(u+dx*C-dz*S,v+dx*S+dz*C);
          }
        }));
      }
      const toe=(u,v)=>grade(u,v)+.094;
      walk(-14.0875,inner,-outer,-inner,toe(-14.0875,-8.235),peak);
      walk(inner,outer,-outer,-inner,peak,peak);
      walk(inner,outer,-inner,inner,peak,turn,true);
      walk(inner,outer,inner,outer,turn,turn);
      walk(-9.595,inner,inner,outer,toe(-9.595,8.235),turn);
      // Low-relief wheel on the courtyard wall.
      const [cx,cy,cz]=[2.621,1.283,-6.85];
      band(cx,cy,cz,.829,.829,.091,.074,rim,36);
      around(24,t=>bar([cx,cy,cz],[cx+.789*sin(t),cy+.789*cos(t),cz],.033,.072,rim));
      beam([cx,cy,cz-.086],[cx,cy,cz+.093],.154,rim,.153,16);
      for(let j=0;j<4;j++){
        const a=-4.312+j*1.701,h=1.489+j*.262;
        block(a,h,-6.842,.028,h*1.894,.033,rim);
      }
      break;
    }
    case 'deccan-614681966':{
      // The visitor complex and two pedestrian terraces also carry building
      // tags. Trace their surveyed roof edges, keeping the footway at grade.
      // OSM 980067315, 979667347, 842382859, 651184068.
      const rim=[[24.75,4.05],[25.53,9.97],[28.82,35.3],[-.98,25.13],[-22.73,18.8],[-22.59,-25.95],[21.76,-18.13]];
      const terrace=[[-48.9,-1.4],[-30.6,-33.6],[2.3,-45.3],[23.3,-17.4],[73.2,-11.7],[76.8,18.6],[.5,54.5],[-23.9,21.5]];
      for(const [loop,h,col,edge] of [[terrace,.046,'#d8baa1','#97664e'],[rim,.57,'#c99c79','#aa7155']]){
        const at=([a,b])=>[a,h+(loop===rim?0:grade(a,b)),b];
        for(let n=0;n<loop.length;n++){
          const p=at(loop[n]),q=at(loop[(n+1)%loop.length]);
          face([[0,h,0],q,p],col);
          // The island drops away sharply at the southeast corner. Tuck
          // each length of cladding into the actual slope below both ends.
          const pieces=Math.ceil(Math.hypot(q[0]-p[0],q[2]-p[2])/2.5);
          const bottom=([a,y,b])=>[a,Math.min(y-2,grade(a,b)-1.3),b];
          for(let j=0;j<pieces;j++){
            const l=mix(p,q,j/pieces),r=mix(p,q,(j+1)/pieces);
            face([l,r,bottom(r),bottom(l)],edge);
          }
          bar(p,q,.28,.14,'#e4c8ae');
        }
      }
      frame(0,0,.804);
      const casting='#726254',fold='#827263',patinated='#635749',depth='#493d33';
      contact(0,0,43,23,.57);
      const cast=(rows,c,n=30,p=0)=>profiles(rows,c,n,p);
      for(let k of sides){
        const x=k*9.486,z=k*5.284;
        oval(x,1.35,z+2.87,5.61,1.024,11.423,depth);
        toes(x,1.813,z+2.183,31.735,casting);
        block(x,4.453,z+5.638,11.126,2.188,2.335,patinated);
        beam([x,4.216,z],[x*.998,28.513,z],4.262,casting,5.861,14);
        cast([[16.611,6.012,7.012,x,z],[22.724,8.254,9.714,x,z],[41.523,9.516,12.621,x,z*.663],
          [57.116,10.23,12.634,x*.918,z*.723],[68.452,10.415,11.867,x*.889,z*.404],[85,11,12,x*.77,0]],fold,30,.064);
        contact(x,z,11.981,20.235,9.645);
      }
      cast([[65.41,19.674,13.287],[83.911,21.331,15.46],[103,18.64,14.199],[114.9,17.776,13.035]],casting,40,.038);
      cast([[88.059,18.511,15.034],[109.543,19.049,15.26],[128.661,20.213,14.822],[144.613,21.954,13.999],[151.937,18.797,10.211],[156.16,8.681,8.914]],patinated,42,.012);
      for(let k of sides){
        const x=20.374*k;
        limb([x,143.694,-.645],[k*24.514,115.754,1.631],[k*23.074,94.52,4.911],6.264,casting,.578);
        hand([k*23.12,90.571,5.413],16.08,k,casting,false);
        for(let j=0;j<4;j++){
          const h=138.073-j*6.126;
          tube([[x-3.293*k,h+4.377,4.289],[x+k*1.634,h,6.118],[x+k*5.735,h+1.468,3.315]],.408,fold,false,6,12);
        }
      }
      for(let j=0;j<8;j++)oval(-.676,93.659+j*7.854,15.145-.094*j,.598,.648,.341,casting,0,0,7);
      tube([[-.543,88.025,15.034],[-.781,116.244,15.286],[-.791,144.562,14.119],[-1.116,151.35,10.842]],.427,depth);
      // The loose shoulder cloth, with a raised selvage and irregular hem.
      const scarf=(u,v)=>[7.524+11.267*u+2.128*sin(v*5),156.016-76.583*v-u*4+1.623*sin(17*u),
        7.628+6.687*Math.min(1,7*v)-6.94*u+1.021*sin(17*u+3*v)];
      grid(21,14,scarf,fold);
      for(let u of [0,.076,.943,1])tube(path(16,t=>scarf(u,t*16/15)),.324,casting,false,6,18);
      portrait([.131,168.581,.421],26.784,casting,depth,.394,.143);
      for(let k of sides){
        tube([[k*1.103,164.672,12.611],[k*2.949,162.18,11.24],[k*5.695,161.461,9.353]],.297,depth,false,6,10);
        tube([[k*7.663,175.31,-7.831],[k*10.224,171.64,-3.955],[k*10.114,168.386,-2.573]],.781,depth);
      }
      for(let h of [171.935,173.127])tube([[-6,h,9.119],[.116,h+.177,11.29],[6,h,9.119]],.113,depth);
      break;
    }
    case 'deccan-495656287':{
      frame(0,0,0);
      const ironBlack='#292a2c',locks='#202123',ink='#101417',moon='#e2ded0';
      // Broad, low shoulders. The head projects forward of the shoulder plane.
      profiles([[-.336,21.74,10.952,0,-2.339],[1.721,22.41,11.023,0,-2.5],
        [5.47,19.005,9.783,0,-2.525],[8.037,10.627,8.301,0,-1.335],[13.536,7.163,6.708,0,-1.44]],ironBlack,44);
      portrait([0,21.318,.231],20.437,ironBlack,ink,.416,.213,true);
      oval(0,25.183,-4.579,10.369,8.677,10.772,locks,0,0,21);
      for(let k of sides){
        for(let j=0;j<12;j++){
          const u=j/11;
          tube([[k*(.779+3*u),32.231-.437*j,-3.75+8*u],
            [k*(6.933+2.736*u),29.867-1.782*u,-8.142+11.131*u],
            [k*(8.874+2.737*u),22.862,-10.734+12.011*u],
            [k*(8.417+3.68*u),14.17,-11.344+10.75*u],
            [k*(13.794+3.51*u),6.346,-9.371+14.516*u],
            [k*(17.696+2.987*u),2.414,-7.224+10.263*u]],.766,j%2?locks:ironBlack,false,7,19);
        }
        band(8.531*k,15.137,1.467,1.727,2.639,.354,.477,steel,25,.166*k);
      }
      const arc=path(27,u=>[6.811+3.334*cos(1.64+PI*1.195*u),31.081+3.133*sin(1.64+PI*1.195*u)]);
      for(let j=26;j>=0;j--)arc.push([7.596+3.191*cos(1.71+PI*1.117*j/27),31.51+2.66*sin(1.71+PI*1.117*j/27)]);
      relief(arc,3.552,.496,moon,.041);
      facet([0,24.659,8.821],.446,1.261,.245,steel);
      for(let j=0;j<45;j++){
        const t=j/44*PI;
        oval(13.447*cos(t),6.895-5.052*sin(t),7.261*sin(t),.523,.602,.51,locks,0,0,7);
      }
      contact(0,-3,35.117,18.661,7.866);contact(0,-2,41.657,10.912,3.366);
      break;
    }
    case 'deccan-671796085':{
      frame(0,0,PI);
      const greyStone='#b7ab98',worn='#988e7e',paleStone='#c5b9a6';
      disk(0,0,-.204,.381,3.96,shade,3.826,32);post(0,0,3.587,.222);
      for(let k of sides){
        const x=k*1.027;
        toes(x,.154,.44,5.496,greyStone);
        profiles([[.648,.571,.603,x,0],[1.283,.515,.63,x,0],[3.144,.756,.837,x,-.06],[4.47,.68,.746,x,.105],
          [4.817,.71,.808,x,.12],[6.563,.944,.88,.924*x,0],[8.792,.964,1.112,.889*x,0]],greyStone,18);
        limb([k*2.059,13.142,-.068],[k*2.496,10.811,.017],[k*2.536,8.102,.168],.586,greyStone,.477);
        hand([2.494*k,7.753,.176],1.446,k,greyStone,false);
        facet([k*2.753,.97,-.361],.935,1.647,.773,worn);
        // The stone vines change direction as they pass the knees and elbows.
        tube(path(38,u=>[x+(.525+.453*u)*cos(20*u),.148+7.513*u,.856*sin(20*u)]),.112,worn,false,6,54);
        tube(path(29,u=>[k*2.534+.366*cos(16*u),6.668+4.331*u,.415*sin(16*u)]),.093,worn,false,6,35);
        for(let j=0;j<8;j++)facet([x+.652*cos(j*2.52),.884+j*.761,.776],.205,.137,.067,paleStone);
        for(let j=0;j<6;j++)facet([2.51*k+.321*cos(j*2.401),7.292+j*.628,.397],.186,.119,.056,greyStone);
        post(x,0,.994,9.406);
      }
      profiles([[7.91,1.632,1.082],[8.664,1.878,1.225],[9.873,1.59,1.152],[10.834,1.667,1.196],
        [12.719,2.225,1.268],[13.363,2.214,1.141],[13.828,1.427,.899],[14.193,.8,.672]],greyStone,28);
      portrait([0,15.719,.092],2.923,greyStone,worn,.407,.251,true);
      for(let j=0;j<3;j++)around(16,a=>{
        const r=1.053-j*.237;
        oval(r*sin(a),16.633+.238*j,r*cos(a)-.052,.173,.181,.169,worn,0,0,7);
      });
      break;
    }
    case 'deccan-1053621067':{
      frame(0,0,-2.55);
      const dark='#5a5856',slabGrey='#767370',rim='#8a8782',seam='#454544';
      slab(0,0,19.001,17.484,.516,dark);
      pedestal([[.51,18.67,17.074,.588,rim],[1.091,17.806,16.171,.774,slabGrey],
        [1.853,17.162,15.821,.49,rim],[2.334,16.321,14.691,7.425,dark],
        [9.746,17.327,15.566,.603,slabGrey],[10.344,18.048,16.011,.528,rim],
        [10.862,17.344,15.593,.721,dark]]);
      for(let k of sides){
        for(let j=-3;j<=3;j++){
          const x=2.501*j,z=k*7.504;
          block(x,6.09,z,.356,7.517,.544,slabGrey);
          block(x,9.237,z,.931,.865,.921,rim);
          block(8.256*k,6.098,j*2.222,.477,7.517,.376,slabGrey);
        }
        for(let j=0;j<11;j++)block(0,2.91+j*.622,k*7.356,16.323,.042,.031,slabGrey);
        toes(k*1.944,11.511,1.186,8.666,slabGrey);
      }
      contact(0,0,17.267,15.661,11.55);
      profiles([[12.73,3.542,2.619],[15.911,3.737,2.718],[21.018,3.381,2.779],[25.292,3.205,2.203],[26.224,3.142,2.192]],slabGrey,44,.112);
      profiles([[25.91,3.158,2.204],[27.093,2.748,1.993],[31.192,3.814,2.097],[32.869,3.702,1.832],[33.547,1.473,1.349]],slabGrey,28);
      for(let j=0;j<5;j++){
        const h=3.74*j;
        tube([[2.696,32.853,.621],[3.21,26.351-h*.167,1.688],[1.012,24.028-h*.204,2.697],[-3.068,24.885-h*.129,1.517]],.229,j%2?rim:dark,false,6,13);
      }
      limb([-3.462,32.046,0],[-4.516,28.163,.992],[-3.144,32.406,3.018],1.086,slabGrey);
      oval(-3.163,32.918,3.131,.764,.941,.488,slabGrey);
      for(let j=-1;j<=1;j++)beam([-3.162+.318*j,33.291,3.223],[-3.213+.54*j,34.54-.215*j*j,3.315],.199,slabGrey,.133,7);
      limb([3.429,32.126,0],[4.116,28.17,.718],[2.437,26.778,2.542],1.031,slabGrey);
      for(let j=0;j<4;j++)block(2.451,26.716+j*.214,2.715,3.328,.181,1.095,j%2?rim:dark,.325,.13);
      portrait([.035,36.282,.315],4.962,slabGrey,seam,.394,.183);
      profiles([[31.663,.307,.224,0,1.564],[33.115,1.263,.773,0,1.96],[34.916,1.784,.813,0,1.647]],dark,22,.104);
      oval(0,37.995,-.216,2.173,1.171,2.369,dark);
      for(let j=0;j<3;j++)disk(0,-.41,38.731+j*.578,.622,1.476-j*.162,dark,1.475-j*.321,18);
      break;
    }
    case 'deccan-178482041':{
      frame(0,0,2.663);
      const silver='#aab6bc',charcoal='#4f575b',pelt='#b7884b';
      disk(0,0,-.343,2.777,17.441,shade,16.789,38);
      disk(0,0,2.428,1.211,16.669,pelt,16.645,36);
      post(0,0,16.891,3.618);
      for(let k of sides){
        const knee=[k*12.65,6.495,3.327];
        limb([k*2.349,7.136,-1.479],knee,[-k*4.616,5.989,8.156],3.872,silver,.632);
        for(let j=0;j<8;j++)facet([k*(1.105+j*1.933),3.094,Math.sqrt(276-(1.105+j*1.933)**2)],.946,.453,.214,charcoal);
      }
      oval(0,9.176,0,8.463,5.096,5.88,pelt);
      torso([0,12.117,0],[0,23.643,.195],6.487,silver);
      portrait([0,28.167,.263],10.989,silver,charcoal,.405,.159,true);
      oval(0,31.087,-1.239,5.424,3.318,5.711,charcoal,0,0,16);
      for(let j=0;j<4;j++)disk(-.657,-1.46,33.37+j*.921,1.171,3.337-j*.422,charcoal,3.051-j*.396,19);
      for(let k of sides){
        band(k*4.711,25.92,.961,.833,1.425,.228,.369,brass,17);
        for(let j=0;j<4;j++)tube([[k*3.56,31.542,-2.737+j],[k*5.02,27.539,-3.53+j],[k*5.6,23.54,-2.539+j]],.477,charcoal,false,7,11);
      }
      tube(path(46,t=>[5.447*sin(t*tau),22.383-1.953*cos(t*tau),4.807*cos(t*tau)]),.655,verdigris,true,8,47);
      tube([[4.715,22.061,2.532],[5.439,24.632,1.638],[6.22,25.822,2.426]],.476,verdigris);
      oval(6.346,25.803,2.481,.724,1.101,.616,verdigris);
      for(let j=0;j<3;j++)block(0,29.791+j*.364,4.894,4.11,.204,.315,alabaster);
      facet([0,30.234,5.114],.296,1.153,.133,'#97362f');
      limb([-6.457,21.437,.968],[-8.914,14.767,2.357],[-9.147,20.211,6.057],2.462,silver,.563);
      hand([-9.247,21.469,6.212],6.751,-1,silver);
      limb([6.593,21.638,.804],[9.003,14.519,1.509],[11.979,9.523,4.957],2.36,silver,.671);
      bar([-13.087,3.14,-1.316],[-13.064,32.911,-1.292],.616,.623,brass);
      for(let k of sides){
        tube([[-13.057,28.841,-1.308],[-13.057+k*2.257,29.684,-1.308],[-13.057+k*2.517,33.017,-1.308]],.223,brass);
        chip([-13.057+k*2.517,33.01,-1.308],[-13.057+k*2.74,34.112,-1.308],.413,brass,.027);
        beam([10.167,12.214,3.177],[10.167+1.568*k,12.214,3.177],.51,bronze,1.226,13);
      }
      facet([-13.072,33.667,-1.291],.672,2.037,.367,brass);
      post(0,0,12.233,12.713);
      break;
    }
    case 'deccan-1413283934':{
      gibraltar(kit,outlineOnly,parent,x,z,work.name);
      frame(0,0,1.519);
      const stone='#beb6a5',robe='#aca596',fold='#d4cbb8';
      for(let k of sides)toes(.774*k,4.582,.669,4.55,stone);
      const sections=[[5.091,2.197,1.772],[6.676,2.186,1.773],[11.288,1.934,1.606],[13.579,1.826,1.454],
        [16.295,2.312,1.527],[17.732,2.318,1.332],[18.402,1.054,.883]];
      profiles(sections,robe,48,.012);
      // Fit the carved hems to the changing torso radius. A fixed depth
      // disappears inside the lower robe and floats above the chest.
      for(let j=0;j<22;j++){
        const points=path(17,(_,i)=>{
          const t=(i-8)/8,a=1.28*t,h=16.55-j*.514+.74*t*t-.33*t;
          const k=sections.findIndex(([y])=>y>=h);
          const [y,w,d]=sections[k-1],[top,W,D]=sections[k],f=(h-y)/(top-y);
          return [(w+(W-w)*f+.018)*sin(a),h,(d+(D-d)*f+.018)*cos(a)];
        });
        tube(points,.044,fold,false,5,24);
      }
      portrait([0,19.969,.123],3.337,stone,shade,.376,.267,true);
      oval(0,21.284,-.065,1.301,.665,1.386,robe);
      oval(0,21.96,-.121,.543,.331,.57,robe);
      limb([-2.056,17.401,0],[-2.783,14.373,.882],[-2.263,16.393,1.937],.572,stone);
      hand([-2.263,16.756,2.007],2.384,-1,stone);
      limb([2.119,17.343,0],[2.454,14.361,.277],[2.221,11.113,.687],.589,robe);
      hand([2.173,10.79,.709],1.807,1,stone,false);
      break;
    }
    case 'deccan-5967867552':{
      frame(0,0,1.787);
      const red='#9f5534',navy='#55473b',bronzed='#916847',light='#b68458';
      for(const [h,r,c] of [[.437,26,red],[.861,25.5,sand],[1.323,25,red],[3.78,24.57,sand],[4.393,24.71,red],[11.434,21.15,'#87563e'],[12.02,24.59,sand],[13.202,24.193,red],[14.209,16.404,sand],[15.24,11.206,red]]){
        const low=h===11.434?4.358:h===12.02?11.41:h===13.202?12:h===14.209?13.182:h===15.24?14.192:-.151;
        disk(0,0,low,h-low,r,c,r,48);
      }
      around(48,a=>{
        const x=23.473*sin(a),z=23.473*cos(a);
        disk(x,z,4.376,6.881,.393,cream,.329,7);
        disk(x,z,10.973,.468,.541,cream,.511,7);
        block(21.117*sin(a),7.889,21.117*cos(a),1.256,5.186,.296,shadow,a);
      });
      post(0,0,25.514,13.245);
      for(let k of sides){
        const x=k*2.312;
        oval(x,15.886,.618,1.316,.688,2.459,navy);
        profiles([[16.016,1.431,1.658,x],[18.116,1.294,1.377,x],[24.097,1.387,1.388,x*.817,.446*k],
          [28.645,1.889,1.909,x*.699],[33.272,2.084,2.132,x*.732]],navy,14,.046);
      }
      profiles([[30.72,4.259,3.161],[37.712,4.406,3.471],[42.747,4.776,3.357],[45.906,4.514,2.812],[46.711,2.464,1.788]],navy,23);
      for(let k of sides)plate([[.195*k,38.752,3.485],[3.451*k,44.346,2.098],[2.012*k,46.069,2.334]],[0,0,.247],bronzed,light);
      relief([[-.942,45.632],[.922,45.642],[.115,40.292]],3.213,.296,cream);
      block(.018,43.256,3.617,.497,5.279,.234,bronze);
      for(let j=0;j<4;j++)oval(.461,32.25+j*2.218,3.415,.119,.127,.136,light,0,0,7);
      portrait([0,50.149,0],5.974,bronzed,navy,.416);
      oval(0,52.033,-.522,2.619,1.261,2.89,navy);
      for(let k of sides){
        band(1.032*k,50.153,2.113,1.01,.671,.119,.368,graphite,20,k*.046);
        bar([1.871*k,50.293,2.193],[2.535*k,50.197,.168],.132,.174,graphite);
      }
      block(0,50.279,2.457,.532,.106,.192,graphite);
      limb([4.094,44.205,.096],[5.111,37.221,.951],[3.404,35.145,3.268],1.683,navy);
      block(4.314,38.838,3.081,4.125,6.289,1.536,bronze,-.424,-.142);
      block(4.034,38.847,3.832,3.462,5.711,.161,light,-.424,-.142);
      marks(3.781,39.158,3.912,1.742,1.104,3,bronze);
      limb([-4.113,44.443,0],[-8.113,43.759,4.248],[-11.364,47.119,6.363],1.761,navy,.539);
      oval(-11.942,47.954,6.633,1.049,1.25,.724,bronzed,-.361);
      beam([-12.411,48.507,6.804],[-13.431,50.761,7.662],.381,bronzed,.222);
      break;
    }
    case 'deccan-13043476521':{
      frame(0,0,.119);
      // A lifted lip increases continuously from the low side to the wick.
      const skin=(t,v)=>{
        const a=t*tau,p=.5+.5*sin(a),w=.628+.372*sin(v*PI*.49);
        return [43.2*w*sin(a),(.11+17.89*v)+8*v**3*p**4,30.1*w*cos(a)];
      };
      const blues=['#686958','#b0af93','#d5d3bf','#535c58','#8d938e','#d3dcd7','#e9ebe8','#a3adb2','#7791a6','#93adc0','#b8c9d0','#7e93a0'];
      for(let j=0;j<12;j++)grid(54,2,(u,v)=>skin(u,(j+v)/12),blues[j]);
      grid(54,1,(u,v)=>mix(skin(u,1),[0,17.622,0],v),steel);
      tube(path(55,u=>skin(u,1)),.344,alabaster,true,7,62);
      disk(0,0,-.207,2.092,26.145,graphite,26.067,32);
      for(let j=-4;j<=4;j++){
        const a=j*.211,x=26.883*sin(a);
        contact(x,0,6.332,37.927*cos(a),10.661);
      }
      // Ripples in the gold-coloured flame converge at its off-centre tip.
      const stations=[[22.627,4.031,32],[26.917,7.184,32.132],[30.971,7.769,32.783],[35.737,5.721,34.054],[39.408,3.408,34.293],[42.11,1.81,33.487],[45,.064,31.114]];
      grid(36,24,(u,v)=>{
        const t=v*6,j=Math.min(5,Math.floor(t)),[h,r,x]=mix(stations[j],stations[j+1],t-j);
        const w=r*(1+.158*sin(6*tau*u+2.009*v));
        return [x+w*sin(u*tau),h,.904*w*cos(u*tau)];
      },'#d99d47');
      break;
    }
    case 'deccan-9468082609':{
      frame(0,0,PI);
      const gild='#d7a94d',deep='#996520',lit='#edd18b';
      disk(0,0,-.207,2.114,43.888,slate,42.713,40);
      disk(0,0,1.905,13.049,40.213,sand,40.212,42);
      disk(0,0,14.812,1.648,43.121,pale,42.945,43);
      around(36,a=>{
        block(40.293*sin(a),8.161,40.293*cos(a),4.527,9.376,1.473,shadow,a);
        block(41.504*sin(a+.071),8.116,41.504*cos(a+.071),1.24,12.55,1.141,cream,a+.071);
        // Each elephant on the drum has a central brow, ears and curved trunk.
        const e=(dx,y,r)=>[dx*cos(a)+r*sin(a),y,r*cos(a)-dx*sin(a)];
        facet(e(0,20.844,29.331),1.448,2.149,1.381,gild);
        for(let k of sides)facet(e(k*1.306,21.117,29.491),.856,1.399,.857,deep);
        chip(e(0,21.118,30.14),e(0,17.829,31.127),.537,gild,.234);
        chip(e(0,17.849,31.124),e(-.631,17.74,31.506),.252,gild,.152);
      });
      disk(0,0,16.444,6.882,28.994,deep,29.028,44);
      disk(0,0,23.257,1.745,30.336,gild,28.996,44);
      disk(0,0,24.872,8.046,23.939,deep,18.548,48);
      for(let j=0;j<3;j++)around(36,(t,i)=>{
        const a=t+.078*j,h=24.3+2.218*j,r=23.147-j*1.763;
        const p=(u,b,d)=>[u*cos(a)+(r+d)*sin(a),h+b,(r+d)*cos(a)-u*sin(a)];
        const crease=p(0,2.09,2.153);
        const loop=[p(-2.134,1.496,.636),p(0,4.115,2.817),p(2.134,1.496,.636),p(0,-.207,.038)];
        for(let k=0;k<4;k++)face([loop[k],loop[(k+1)%4],crease],k===2?lit:gild);
      });
      for(let k of sides){
        oval(7.685*k,36.429,1.933,9.786,4.226,7.181,gild,.122*k,0,14);
        beam([13.713*k,35.394,4.411],[-5.631*k,37.678,8.061],3.231,gild,1.913,12);
      }
      torso([0,39.148,0],[0,52.741,0],7.012,gild);
      portrait([0,59.117,.32],13.327,gild,deep,.391,.156,true);
      for(let k of sides){
        limb([6.761*k,51.347,.262],[8.214*k,43.397,4.206],[1.302*k,48.021,7.309],2.529,gild,.43);
        oval(.611*k,49.56,7.709,.644,2.641,1.069,lit,.204*k);
        tube([[1.084*k,63.11,4.464],[.676*k,59.998,5.338],[.054*k,59.437,5.746]],.238,pale,false,6,8);
      }
      for(let j=0;j<3;j++)beam([-10.407+j*.512,16.452,.837],[-9.717+j*.509,63.082,2.877],.208,deep,.187,7);
      disk(-9.2,2.844,61.278,1.044,1.508,gild,1.414,12);
      post(0,0,43.846,15.997);
      break;
    }
    case 'deccan-102878289':{
      // Vrihat Samrat, Jaipur. Bei Xu's plan and opposing axonometrics:
      // https://www.jantarmantar.org/gallery/renderingsSamrat/ (1, 2, 4).
      // Bay sizes estimated in the existing 44.38 m run. Outdoor voids
      // only. The small dark opening below the fourth bay is unverified.
      // Xu plan: quadrant centreline about 5.4 m north of centre,
      // not against the north tip. Axis and original gnomon retained.
      // Dimensions of the webs, parapets and cheeks estimated. Exterior
      // only, no asserted access to internal chambers. Photos:
      // https://upload.wikimedia.org/wikipedia/commons/9/97/Jaipur-Jantar_Mantar-Brihat_Samrat_Yantra-20131016.jpg
      // https://upload.wikimedia.org/wikipedia/commons/2/2e/Perspective_view_of_samrat_yantra_at_jantar_mantar_%2CJaipur_1.jpg
      // https://redeemer.biz/images/blog2019/indien_jaipur-jantar-mantar-samrat-jantar_klein.jpg
      // Ground views above show streaked plaster, a flight between two
      // stepped shoulders and a red chhatri with a pair of finials. Xu 4
      // informs proportions only. Retain the registered run, 22.6 m top
      // and low scale axis. The last six stations support the level pavilion.
      const count=103,run=44.38,pitch=run/count,width=3.312,stair=1.78;
      const edge=i=>run/2-i*pitch;
      const summit=count-6;
      const slope=i=>.121+(22.6-.121)*Math.min(i,summit)/summit;
      const bays=[
        [17,[0]], [30,[0,1]], [43,[0,1,2]],
        [56,[1,2]], [69,[0,1,2,3]], [82,[0,1,2,3]]
      ];
      const lime='#e8be7c',stone='#ceb18c',drip='#ad804b',reveal='#bc8c52';
      const shell=width/2;
      // Piecewise pointed arch. Shared ordinate for mesh and clear span.
      const rise=t=>Math.sqrt(Math.max(0,1-Math.abs(t)))*(1+.19*Math.abs(t));
      // Extrude the elevation along X. Sink the lower reveals below
      // sampled ground so the court continues through without a sill.
      let sill=-.15;
      for(const [first] of bays)for(const i of [first,first+3,first+6])
        for(const a of [-width/2,0,width/2])sill=Math.min(sill,grade(a,edge(i))-.15);
      // A light ochre wash on the masonry's own vertices. Distances
      // follow the rake, so the colour ends at the actual arch reveals.
      function wash(start,top){
        for(let n=start;n<vertices.length;n+=3){
          const depth=top(vertices[n+2])-vertices[n+1];
          const tone=Math.max(0,1-depth/1.25);
          rgb[n]*=1-.071*tone;
          rgb[n+1]*=1-.094*tone;
          rgb[n+2]*=1-.112*tone;
        }
      }
      const wall=new T.Shape();
      wall.moveTo(edge(0),sill-.25);
      wall.lineTo(edge(count),sill-.25);
      wall.lineTo(edge(count),slope(count));
      wall.lineTo(edge(summit),slope(summit));
      wall.lineTo(edge(0),slope(0));
      wall.closePath();
      const cuts=Array.from({length:count},()=>[]);
      for(const [first,rows] of bays)for(const row of rows){
        const bottom=row===0?sill:[0,3.86,7.38,11.13][row];
        const head=Math.min(slope(first)-.62,[3.31,7.02,10.73,14.91][row]);
        const spring=head-Math.min(.79,(head-bottom)*.36);
        const arch=t=>spring+(head-spring)*rise(t/3-1);
        const opening=new T.Path();
        opening.moveTo(edge(first),bottom);
        for(let i=0;i<=24;i++){
          const u=i/4;
          const t=u<1?u*u:u>5?6-(6-u)**2:u;
          opening.lineTo(edge(first+t),arch(t));
        }
        opening.lineTo(edge(first+6),bottom);
        opening.closePath();
        wall.holes.push(opening);
        for(let i=0;i<6;i++)cuts[first+i].push([bottom,Math.min(arch(i),arch(i+1))]);
        // A narrow sill and its drip shadow, without filling the void.
        if(row){
          const z=edge(first+3);
          for(const k of sides){
            block(k*shell,bottom-.056,z,.14,.112,6*pitch+.09,stone);
            block(k*shell,bottom-.136,z,.057,.048,6*pitch,drip);
          }
        }
      }
      const startWall=vertices.length;
      shape(new T.ExtrudeGeometry(wall,{depth:width,bevelEnabled:false})
        .rotateY(-PI/2).translate(shell,0,0),lime);
      wash(startWall,z=>slope((run/2-z)/pitch));

      // The same ramp supports the strips of marble and the inset flight.
      // Avoid a stone cap crossing the pavilion columns at the north end.
      const landingZ=edge(summit+3);
      // Clear the local court at the toe. Blend the tread finish back
      // before the first arch, leaving the instrument axis unchanged.
      const toe=Math.max(0,...[-stair/2,0,stair/2].map(x=>grade(x,edge(0))+.16-slope(1)-.038));
      const coping=.358;
      for(const k of sides){
        const a=k*(shell-coping/2);
        bar([a,22.62,edge(summit)],[a,.141,edge(0)],coping,.146,marble);
        bar([k*(shell-.038),22.48,edge(summit)],[k*(shell-.038),.001,edge(0)],.099,.116,stone);
      }
      for(let j=0;j<count;j++){
        const z=edge(j+.5),bed=slope(j+.5),top=slope(j+1)+.038+toe*Math.max(0,1-j/16);
        let low=-Infinity;
        for(const [bottom,head] of cuts[j]){
          if(bottom>sill)contact(0,z,width,pitch,bottom,0,low);
          low=head;
        }
        contact(0,z,width,pitch,bed,0,low);
        if(j>=summit)continue;
        const dye=[stone,'#d0b793','#b89d7d','#c4ae92','#dac29d'][j%5];
        block(0,(top+slope(j))/2,z,stair,top-slope(j),pitch,dye);
        block(0,top-.025,z+pitch*.415,stair,.05,.073,cream);
        contact(0,z,stair,pitch,top,0,bed);
        for(const k of sides){
          const w=shell-stair/2-coping,a=k*(stair+w)/2;
          const shoulder=top+Math.min(.64,.17*j,.17*(summit-1-j));
          block(a,(shoulder+slope(j))/2,z,w,shoulder-slope(j),pitch,Jaipur);
          block(a,shoulder-.024,z,w+.01,.048,pitch,cream);
          contact(a,z,w,pitch,shoulder,0,bed);
        }
      }
      block(0,22.588,landingZ,width,.146,pitch*6,cream);
      contact(0,landingZ,width,pitch*6,22.661,0,22.6);

      const fenceGrade=Math.max(0,grade(-2.14,22.55),grade(2.14,22.55),grade(0,22.55));
      for(const k of sides){
        // Xu 4 shows a narrow scale between two stepped bands. Lower
        // centre z=-5.39 m. Higher end z=+2.5 m. Read forward along x.
        const radius=17.453,thick=.45,half=1.31;
        const p=(u,v,r=radius)=>{
          const t=u*PI/2,d=r*cos(t);
          return [k*(1.633+r*sin(t)),16.84-d*.891+.451*v,2.5-d*.452-.89*v];
        };
        const angleAt=a=>2*Math.asin(Math.min(1,(a-1.633)/(radius+thick)))/PI;
        const section=(a,v)=>p(angleAt(a),v,radius+thick);
        const slabs=28;
        for(let n=0;n<slabs;n++){
          const u=n/slabs;
          grid(3,1,(a,b)=>p(u+a/slabs,half*(2*b-1)),
            [marble,'#e5dfd0','#ece5d7','#f3eedf','#dad5cb'][n%5]);
          face([p(u,-half,radius-.009),p(u,half,radius-.009),
            p(u+.00049,half,radius-.009),p(u+.00049,-half,radius-.009)],shade);
        }
        grid(84,1,(u,v)=>p(u,half*(2*v-1),radius+thick),jShade);
        for(const t of sides){
          grid(84,1,(u,v)=>p(u,half*t,radius+thick*v),stone);
          grid(84,1,(u,v)=>p(u,t*(half-.065*v),radius-.009),alabaster);
        }
        for(const u of [0,1])grid(1,1,(a,b)=>p(u,half*(2*a-1),radius+thick*b),stone);
        // Incised lines on the curved face, not projecting black rails.
        // Visual spacing only, not a calibrated astronomical scale.
        for(let j=1;j<180;j++){
          const u=j/180,end=j%15===0?.94:j%5===0?-.21:-.83;
          face([p(u,-1.22,radius-.014),p(u,end,radius-.014),
            p(u+.00073,end,radius-.014),p(u+.00073,-1.22,radius-.014)],tick);
        }
        for(const v of [-1.21,-.84,.96])grid(84,1,(u,t)=>p(u,v+.018*t,radius-.015),tick);
        // The low tail of the dial overhangs its support. No ground
        // wall below this end. Upper contacts follow the scale itself.
        for(let i=0;i<40;i++){
          const a=i/40,b=(i+1)/40;
          for(let j=0;j<4;j++){
            const v=half*(j/2-1),w=v+half/2;
            const A=p(a,v),B=p(b,w),C=p(a,v,radius+thick),D=p(b,w,radius+thick);
            const lo=Math.min(A[2],B[2],C[2],D[2],p(a,w,radius+thick)[2]);
            const hi=p(b,v)[2];
            contact((A[0]+D[0])/2,(lo+hi)/2,Math.abs(D[0]-A[0]),hi-lo,B[1],0,C[1]);
          }
        }

        // A real through arcade under both quadrants. Build a continuous
        // soffit, with no intermediate cross-walls inside the openings.
        // Positions and arch rises estimated from opposite obliques.
        const abut=17.5,origin=4.35;
        const portals=[[7.16,.63,.51,.33],[10.76,.91,1.41,.49],[14.41,1.17,2.37,.72]];
        const nodes=[origin,abut];
        for(let j=1;j<42;j++)nodes.push(origin+(abut-origin)*j/42);
        for(const [a,r] of portals)for(let n=-10;n<=10;n++){
          const t=n/10;
          nodes.push(a+r*t*(2-Math.abs(t)));
        }
        nodes.sort((a,b)=>a-b);
        const underside=(a,y,t)=>[k*a,y,section(a,t*half)[2]];
        function jamb(a,y){
          face([underside(a,-.28,-1),underside(a,y,-1),
            underside(a,y,1),underside(a,-.28,1)],reveal);
        }
        for(const [a,r,h] of portals){jamb(a-r,h);jamb(a+r,h)}
        for(let j=1;j<nodes.length;j++){
          const a=nodes[j-1],b=nodes[j],m=(a+b)/2;
          const arc=portals.find(([c,r])=>Math.abs(m-c)<r);
          const head=x=>arc?arc[2]+arc[3]*rise((x-arc[0])/arc[1]):-.36;
          const y0=head(a),y1=head(b);
          for(const t of sides){
            const v=t*half,A=section(a,v),B=section(b,v);
            face([underside(a,y0,t),underside(b,y1,t),B,A],lime);
          }
          if(arc)face([underside(a,y0,-1),underside(a,y0,1),underside(b,y1,1),underside(b,y1,-1)],reveal);
          const z0=section(a,half)[2],z1=section(b,-half)[2];
          contact(k*m,(z0+z1)/2,b-a,z1-z0,section(b,half)[1],0,arc?Math.min(y0,y1):-Infinity);
        }
        for(const x of [origin,abut])face([underside(x,-.36,-1),underside(x,-.36,1),
          section(x,half),section(x,-half)],reveal);
        // Pairs of stepped bands above the web. The inner part of each
        // tread meets the scale and the outer edge folds over the cheek.
        for(const t of sides){
          const zAt=a=>section(a,t*half)[2];
          for(let j=0;j<34;j++){
            const a=origin+(abut-origin)*j/34,b=origin+(abut-origin)*(j+1)/34;
            const A=section(a,t*half),B=section(b,t*half);
            const h=B[1]+.18;
            const outer=(x,y,d)=>[k*x,y,zAt(x)-t*d];
            const r0=outer(a,h,0),r1=outer(b,h,0),r2=outer(b,h,.91),r3=outer(a,h,.91);
            face([r0,r1,r2,r3],j%2?cream:stone);
            face([r0,r3,outer(a,A[1]-.16,.91),outer(a,A[1]-.16,0)],reveal);
            face([r3,r2,outer(b,B[1]-.16,.91),outer(a,A[1]-.16,.91)],Jaipur);
            face([A,B,r1,r0],stone);
            face([outer(a,A[1]-.16,.91),outer(b,B[1]-.16,.91),
              outer(b,B[1]-.16,0),outer(a,A[1]-.16,0)],drip);
            contact(k*(a+b)/2,(zAt(a)+zAt(b))/2-t*.455,b-a,.91+zAt(b)-zAt(a),h,0,A[1]-.16);
          }
        }
        // Shashthamsa towers: transverse end walls, exterior stair cheeks,
        // paired recessed pointed niches. No invented access to the rooms.
        const ochre='#d9a55a',plaster='#ebc477'
        // The outer court face has a blind pointed recess, with a narrow
        // rectangular light beside it. Cut the opening through the screen
        // and set its masonry backing behind the jamb, not on the facade.
        for(const z of [-1.32,4.62]){
          const dir=Math.sign(z),x=k*18.85;
          const screen=new T.Shape();
          screen.moveTo(-1.35,-.4);screen.lineTo(1.35,-.4);
          screen.lineTo(1.35,16.6);screen.lineTo(-1.35,16.6);screen.closePath();
          const niche=new T.Path(),light=new T.Path();
          niche.moveTo(-.87,11.82);
          for(let i=-12;i<=12;i++){
            const t=i/12*(2-Math.abs(i/12));
            niche.lineTo(.87*t,14.78+.65*rise(t));
          }
          niche.lineTo(.87,11.82);niche.closePath();
          screen.holes.push(niche);
          const l=k*1.105;
          light.moveTo(l-.136,14.68);light.lineTo(l+.136,14.68);
          light.lineTo(l+.136,16.21);light.lineTo(l-.136,16.21);light.closePath();
          screen.holes.push(light);
          const startScreen=vertices.length;
          shape(new T.ExtrudeGeometry(screen,{depth:.64,bevelEnabled:false}).translate(x,0,z-.32),plaster);
          wash(startScreen,()=>16.6);
          block(x,13.636,z-dir*.205,1.826,3.716,.238,ochre);
          block(x,11.827,z+dir*.22,1.86,.095,.27,stone);
          // The light is narrower than an avatar. Keep the screen solid.
          contact(x,z,2.7,.64,16.6);
          block(x,16.73,z,2.76,.26,.72,cream);
          contact(x,z,2.76,.72,16.86,0,16.6);
        }
        // End bearing under the ascending quarter-cylinder. Narrow
        // sections keep the supporting core below, not through, the scale.
        for(let i=0;i<18;i++){
          const a=abut+(19.536-abut)*i/18,b=abut+(19.536-abut)*(i+1)/18;
          const h=section(a,-half)[1],z0=section(a,half)[2],z1=section(b,-half)[2];
          block(k*(a+b)/2,(8.1+h)/2,(z0+z1)/2,b-a,h-8.1,z1-z0,Jaipur);
          contact(k*(a+b)/2,(z0+z1)/2,b-a,z1-z0,h,0,8.1);
        }
        // Axial abutment remains solid behind both recessed panels.
        block(k*19.91,8.04,1.65,.58,16.88,5.3,Jaipur)
        contact(k*19.91,1.65,.58,5.3,16.48)
        block(k*18.85,3.89,1.65,1.54,8.58,5.3,jShade)
        contact(k*18.85,1.65,1.54,5.3,8.18)
        const cheek=(z,h)=>[k*21.42,h,z]
        face([cheek(-6.4,-.32),cheek(5,-.32),cheek(5,15.8),cheek(-6.4,2.08)],plaster)
        for(let j=0;j<64;j++){
          const z=-6.4+11.4*(j+.5)/64,h=2.08+13.72*(j+1)/64
          block(k*20.8,(h-.4)/2,z,1.2,h+.4,11.4/64,ochre)
          contact(k*20.8,z,1.2,11.4/64,h)
        }
        bar(cheek(-6.4,2.08),cheek(5,15.8),.28,.24,cream)
        // Plastered perimeter and marble coping. Keep the south foot and
        // the mapped east walk (x=23.11) clear. No overhead approach slab.
        for(const [x,z,w,d] of [[k*19.92,12.88,.48,15.76],
          [k*19.92,-14.2,.48,15.6],[k*11.3,21,17.72,.48]]){
          const bottom=Math.min(-.30,...[-1,0,1].flatMap(i=>[-1,0,1].map(j=>grade(x+i*w/2,z+j*d/2)-.15)))
          block(x,(.68+bottom)/2,z,w,.68-bottom,d,Jaipur)
          block(x,.73,z,w+.012,.1,d+.012,cream)
          contact(x,z,w,d,.78)
        }
        // Dark iron safety fence on the lower flight, seen from the plaza.
        for(let i=0;i<=9;i++){
          const z=18.5+i*.45
          disk(k*2.14,z,0,1.14+fenceGrade,.034,iron,.034,6)
        }
        for(const h of [.21,1.1])beam([k*2.14,h+fenceGrade,18.5],[k*2.14,h+fenceGrade,22.55],.038,iron)
        contact(k*2.14,20.525,.08,4.05,1.14+fenceGrade)
      }
      for(let i=-9;i<=9;i++)disk(i*2.14/9,22.55,0,1.14+fenceGrade,.029,iron,.029,6)
      for(const h of [.21,1.1])beam([-2.14,h+fenceGrade,22.55],[2.14,h+fenceGrade,22.55],.038,iron)
      contact(0,22.55,4.34,.08,1.14+fenceGrade)
      const northBase=Math.min(-.31,...Array.from({length:43},(_,i)=>grade((i-21)*.96,-22.18)-.18))
      block(0,(1.15+northBase)/2,-22.18,40.32,1.15-northBase,.36,Jaipur)
      block(0,1.22,-22.18,40.32,.14,.4,cream)
      contact(0,-22.18,40.32,.4,1.29)
      // Single bed of flush sandstone flags. Terrain and the mapped path
      // remain the walking datum. The flight begins at the protected fence.
      for(let i=0;i<20;i++)for(let j=0;j<25;j++){
        const a=-19.68+i*1.968,b=a+1.968,u=-22+j*1.71,v=u+1.71
        face([[a,u],[a,v],[b,v],[b,u]].map(([x,z])=>[x,Math.min(0,grade(x,z))+.018,z]),
          ['#bc8874','#c68f7c','#c39380','#c18c77'][(i*13+j*3+(i*j)%5)%4])
      }
      // Chhatri. The old front posts began above the last treads.
      // Flat stone seats, bracketed square shafts, broad chhajja,
      // pierced light drum and a low rounded red roof with two pinnacles.
      const cz=landingZ,seat=22.661;
      for(const k of sides)for(const t of sides){
        const x=k*1.21,z=cz+t*1.035;
        block(x,seat+.104,z,.49,.208,.464,stone);
        block(x,seat+1.355,z,.314,2.31,.307,lime);
        for(const [h,w] of [[.24,.41],[2.39,.40],[2.49,.49],[2.59,.58]])
          block(x,seat+h,z,w,.108,w,cream);
        contact(x,z,.355,.355,25.31,0,seat);
        for(const [dx,dz] of [[-k,0],[0,-t]]){
          const a=[x,24.86,z],b=[x+.545*dx,25.27,z+.545*dz];
          bar(a,b,.142,.161,stone);
        }
      }
      for(const t of sides){
        block(0,25.219,cz+t*1.035,2.76,.21,.316,lime);
        block(t*1.21,25.219,cz,.316,.21,2.36,lime);
      }
      block(0,25.344,cz,4.077,.105,3.942,stone);
      block(0,25.433,cz,4.19,.087,4.047,cream);
      block(0,25.532,cz,2.937,.126,2.736,marble);
      block(0,25.76,cz,2.67,.395,2.46,reveal);
      for(const k of sides){
        for(let j=-6;j<=6;j++){
          block(j*.227,25.75,cz+k*1.309,.114,.348,.105,cream);
          block(k*1.419,25.75,cz+j*.207,.099,.348,.1,marble);
        }
        block(0,25.755,cz+k*1.312,2.86,.054,.11,cream);
        block(k*1.418,25.755,cz,.107,.054,2.68,cream);
      }
      block(0,25.96,cz,2.995,.121,2.796,cream);
      contact(0,cz,4.19,4.047,25.47,0,25.12);
      contact(0,cz,2.99,2.8,26.57,0,25.47);
      const roof=(u,v)=>{
        const angle=u*tau,t=v*PI/2,r=cos(t)**.56;
        const quad=a=>Math.sign(a)*Math.abs(a)**.46;
        return [1.414*quad(cos(angle))*r,26.004+.588*sin(t),cz+1.322*quad(sin(angle))*r];
      };
      grid(40,8,roof,'#a4583f');
      for(const k of sides){
        const x=k*.294;
        disk(x,cz,26.55,.075,.222,stone,.176,12);
        disk(x,cz,26.615,.147,.107,darkBronze,.139,10);
        disk(x,cz,26.76,.251,.119,bronze,.024,10);
        oval(x,27.044,cz,.048,.052,.048,brass,0,0,8);
      }
      break;
    }
    case 'deccan-10891551241':{
      for(let k of sides){
        const a=-.046*k,b=k*4.521;
        const lift=bowl(a,b,2.667,1.484,6,k<0?0:PI/6);
        for(let j=0;j<6;j++){
          const t=j*tau/6+(k<0?0:PI/6)+.799;
          for(let n=0;n<5;n++){
            const r=1.823+.241*n;
            // Seat the lowest course on the disk. Keep every previous
            // tread top relative to its own rim, including the outer lip.
            const u=a+r*sin(t),v=b+r*cos(t),top=lift+.316+n*.206;
            const bottom=n?top-.21:lift+.053;
            block(u,(bottom+top)/2,v,.766,top-bottom,.248,shade,t);
            if(n>=3)contact(u,v,.766,.248,top,t,bottom);
          }
        }
      }
      break;
    }
    case 'deccan-10891527698':{
      for(let x of [3.409,-4.354])bowl(x,.013,1.677,.919,0,0);
      for(let k of sides){
        const x=.706*k;
        slab(x,0,.949,1.772,.439,Jaipur);
        for(let j of sides){
          block(x,1.067,.724*j,.09,1.246,.109,iron);
          block(x,1.681,.724*j,.207,.181,.241,tick);
        }
        beam([x,1.701,-.809],[x,1.701,.796],.037,graphite);
        hoop(x,1.702,0,1.173,.052,bronze,0,.233*k,36);
        hoop(x,1.699,0,1.09,.026,brass,0,.233*k,36);
        for(let y of [1.701])bar([x-.236,.561,0],[x+.236,2.833,0],.057,.063,bronze);
        disk(x,0,1.608,.151,.154,brass,.154,12);
        contact(x,0,.227,1.63,2.211);
      }
      break;
    }
    case 'deccan-1172205346':{
      for(let k of sides){
        const dx=k*11.476,dz=k*.218,angle=k>0?.261799:0;
        frame(dx,dz,angle);
        const r=k>0?4.266:4.324,outer=r+.236,inner=r-.166;
        // The mesh origin is between the two instruments. Fit each level
        // masonry base independently on every terrain-driven block bake.
        // Sample the lip and inside the disk. Bury the toe below low grade.
        let low=grade(0,0),lift=low;
        around(72,a=>{
          for(const radius of [outer*.5,outer]){
            const y=grade(radius*sin(a),radius*cos(a));
            low=Math.min(low,y);lift=Math.max(lift,y);
          }
        });
        // A ten-metre terrain vertex can also fall inside this disk.
        const gx=Math.round((x+dx)/10)*10,gz=Math.round((z+dz)/10)*10;
        if(Math.hypot(gx-x-dx,gz-z-dz)<outer){
          const y=ground(gx,gz)-base;
          low=Math.min(low,y);lift=Math.max(lift,y);
        }
        const first=vertices.length,toe=low-lift-.186;
        disk(0,0,toe,.08-toe,outer,jShade,r+.226,36);
        disk(0,0,.074,r,.271,Jaipur,.264,16);
        post(0,0,.278,lift+.074+r);
        if(store){
          const X=x+offset.x+dx,Z=z+offset.z+dz,Y=offset.y+base+lift;
          // Twelve raised marble sectors, alternating with open strips of
          // the lower disk. The .342 m step stays below the .45 m walk limit.
          const period=tau/12;
          store.add(handRound(X,Z,r+.226,-Infinity,Y+.422,'smooth',{
            fixed:true,noGrip:true,stair:true,
            sampleTop(px,pz){
              if(Math.hypot(px-X,pz-Z)>inner)return Y+.08;
              const a=Math.atan2(px-X,pz-Z)-angle;
              return Y+(a-Math.floor(a/period)*period<.261799 ? .422 : .08);
            }
          }));
        }
        around(12,a=>{
          const p=(u,y,t)=>radial(a+u*.261799,t,y);
          grid(3,1,(u,v)=>p(u,.422,v*(r-.166)),marble);
          for(const side of [0,1])grid(1,1,(u,v)=>p(side,.08+.342*u,v*inner),cream);
          grid(3,1,(u,v)=>p(u,.422+v*(r-.319),r-.166),cream);
          grid(3,1,(u,v)=>p(u,.069+v*(r+.034),r+.171),Jaipur);
          grid(3,1,(u,v)=>p(u,r+.103,r-.166+.337*v),white);
          for(let j of [0,1])grid(1,1,(u,v)=>p(j,.073+u*(r+.033),r-.166+.337*v),jShade);
          for(let j=1;j<=6;j++){
            grid(3,1,(u,v)=>p(u,.433,.562*j+.024*v),tick);
            grid(3,1,(u,v)=>p(u,.563*j+.025*v,r-.179),tick);
          }
          contact(r*sin(a+.131),r*cos(a+.131),r*.262,.402,lift+r+.103,a+.131);
        });
        // Only this twin's mesh vertices. Contact heights above already
        // include its grade offset in the sculpture's shared frame.
        for(let i=first+1;i<vertices.length;i+=3)vertices[i]+=lift;
      }
      break;
    }
    case 'deccan-705888124':{
      // Shylaja, Sanjog et al., figs 1, 2a/b and tables 1, 4.
      // https://files.sciengine.com/pdfs/1440-2807/756168D023A844D0A30CE69641CBA33C.pdf
      // https://www.tracyanddale.com/India/Rajasthan/HTML/Jantar%20Mantar.pdf#page=58
      // Aries through Pisces. Estimated diagram centres adjusted for
      // mapped footways, dial radius, engraved azimuth and inclination.
      const instruments=[
        [7.23,-4.39,1.65,-(25+56.5/60),24+32/60],
        [8.73,5.16,1.24,-(21+17.5/60),14+25/60],
        [14.04,7.53,1.24,-12.1,6+36.5/60],
        [-.16,7.35,1.65,0,3+28.5/60],
        [-16.29,-1.34,1.24,12.25,6+26.5/60],
        [-9.56,5.25,1.24,21+17.5/60,14+25/60],
        [-8.36,-4.76,1.65,25+56.5/60,24+32/60],
        [-7.36,-11.37,1.24,25+36.75/60,35+33/60],
        [-16.14,-10.25,1.24,17+40/60,45.7],
        [.50,-10.56,1.65,0,50+22.5/60],
        [13.75,.92,1.24,-(17+40/60),45.7],
        [8.31,-11.10,1.24,-(25+36.75/60),35+33/60]
      ];
      // Clip convex pieces at all three families of edges in terrain.height.
      // Both pavement and bearing samples use the actual published triangles.
      function drape(poly,accept){
        let parts=[poly];
        for(const axis of [(u,v)=>x+u,(u,v)=>z+v,(u,v)=>x+z+u+v]){
          const values=poly.map(([u,v])=>axis(u,v));
          const limit=Math.max(...values);
          for(let edge=10*(1+Math.floor(Math.min(...values)/10));edge<limit;edge+=10){
            const next=[];
            for(const ring of parts){
              const left=[],right=[];
              let prev=ring.at(-1),d=axis(...prev)-edge;
              for(const cur of ring){
                const e=axis(...cur)-edge;
                if(d*e<0){
                  const cut=mix(prev,cur,d/(d-e));
                  left.push(cut);right.push(cut);
                }
                if(e<=0)left.push(cur);
                if(e>=0)right.push(cur);
                prev=cur;d=e;
              }
              if(left.length>=3)next.push(left);
              if(right.length>=3)next.push(right);
            }
            parts=next;
          }
        }
        for(const ring of parts)accept(ring.map(([u,v])=>[u,ground(x+u,z+v)-base,v]));
      }
      // The street texture draws every footway .082 m above grade.
      // Keep that route underneath a single continuous court, including
      // the east turn. Match its clipped triangles at every foot probe.
      const finish=.102;
      let high=-Infinity,low=Infinity;
      // Pale mottled paving visible in figs 2a/b. Estimated slab rhythm.
      // UVs live in the court frame across every clipped terrain seam.
      const paving=[],uv=[],faces=[];
      rashiCourt.forEach((corner,i)=>{
        const next=rashiCourt[(i+1)%rashiCourt.length];
        const dx=next[0]-corner[0],dz=next[1]-corner[1];
        const rim=([u,,v])=>Math.abs((u-corner[0])*dz-(v-corner[1])*dx)<1e-6;
        drape([[0,0],next,corner],ring=>{
          const first=paving.length/3;
          for(const [u,y,v] of ring){
            low=Math.min(low,y);high=Math.max(high,y);
            paving.push(u,y+finish,v);uv.push(u/6.4,v/6.4);
          }
          for(let j=2;j<ring.length;j++)faces.push(first,first+j-1,first+j);
          // Close the outer stone edge to grade only. Do not double
          // the internal cuts or average their normals into the top.
          for(let j=0;j<ring.length;j++){
            const A=ring[j],B=ring[(j+1)%ring.length];
            if(!rim(A)||!rim(B))continue;
            const n=paving.length/3;
            for(const [u,y,v] of [A,B]){
              paving.push(u,y+finish,v,u,y-.025,v);
              const t=Math.hypot(u-corner[0],v-corner[1])/6.4;
              uv.push(t,0,t,(finish+.025)/6.4);
            }
            faces.push(n,n+1,n+3,n,n+3,n+2);
          }
        });
      });
      if(store){
        const X=x+offset.x,Z=z+offset.z,Y=base+offset.y;
        // Freeze the same 10 m NE/SW planes as the rendered court.
        // A pending DEM revision must not move feet before its rebake.
        const west=Math.floor((x-20.49)/10)*10,north=Math.floor((z-17.30)/10)*10;
        const levels=new Float64Array(7*6);
        for(let j=0;j<6;j++)for(let i=0;i<7;i++)
          levels[j*7+i]=offset.y+ground(west+10*i,north+10*j)+finish;
        const bounds=rashiCourt.map(([u,v],i)=>{
          const [a,b]=rashiCourt[(i+1)%rashiCourt.length];
          return [u,v,a,b];
        });
        store.add(handBox(X,Z,20.49,17.30,0,Y+low-.025,Y+high+finish,'smooth',{
          fixed:true,noGrip:true,
          footprint(px,pz){
            const u=px-X,v=pz-Z;
            let inside=false;
            for(const [m,n,a,b] of bounds){
              if((n>v)!==(b>v)&&u<m+(a-m)*(v-n)/(b-n))inside=!inside;
            }
            return inside;
          },
          sampleTop(px,pz){
            const a=(x-west+(px-X))/10,b=(z-north+(pz-Z))/10;
            const i=Math.floor(a),j=Math.floor(b),k=i+7*j,u=a-i,v=b-j;
            const tip=u+v<=1?levels[k]*(1-u-v):levels[k+8]*(u+v-1);
            return tip+levels[k+1]*Math.min(u,1-v)+levels[k+7]*Math.min(v,1-u);
          }
        }));
      }
      // The offline map needs the paving mesh but has no DOM for textures.
      let map=null;
      if(!outlineOnly){
        const canvas=document.createElement('canvas');
        canvas.width=canvas.height=512;
        const pen=canvas.getContext('2d'),stone=pen.createImageData(512,512);
        const tones=Array.from({length:128},()=>random()*13-6);
        for(let j=0;j<512;j++){
          const phase=sin(j*tau/128);
          for(let i=0;i<512;i++){
            const row=j>>5,col=(i+(row%2)*32)%512;
            const seam=col%64===0||j%32===0;
            const fleck=sin(i*tau/64+phase*2)+cos(j*tau/32+i*tau/128);
            const value=tones[row*8+(col>>6)]+fleck*2+random()*9-4-(seam?29:0);
            const k=4*(512*j+i);
            stone.data[k]=204+value;stone.data[k+1]=195+value;
            stone.data[k+2]=179+value;stone.data[k+3]=255;
          }
        }
        pen.putImageData(stone,0,0);
        map=new T.CanvasTexture(canvas);
        map.colorSpace=T.SRGBColorSpace;
        map.wrapS=map.wrapT=T.RepeatWrapping;
      }
      const apron=new T.BufferGeometry();
      apron.setAttribute('position',new T.Float32BufferAttribute(paving,3));
      apron.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      apron.setIndex(faces);apron.computeVertexNormals();
      const pavingFinish=new T.MeshPhongMaterial({map,shininess:9,specular:0x161616});
      const floorMesh=new T.Mesh(apron,pavingFinish);
      floorMesh.position.set(x,base,z);floorMesh.receiveShadow=true;
      apron.addEventListener('dispose',()=>{map?.dispose();pavingFinish.dispose()});
      parent.add(floorMesh);
      for(const [cx,cz,R,az,alt] of instruments){
        const a=alt*PI/180,turn=-az*PI/180,c=cos(turn),s=sin(turn);
        frame(cx,cz,turn);
        const run=(R>1.5?4.78:4.12)*cos(a),half=run/2;
        const center=Math.max(R*cos(a)+.56,.31+half*Math.tan(a));
        // Three separated masonry elements. Estimate thicknesses and
        // support silhouettes from the elevated and eye-level views.
        function bearing(x0,x1,z0,z1){
          let lo=Infinity,hi=-Infinity;
          drape([[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(([u,v])=>
            [cx+c*u+s*v,cz+c*v-s*u]),ring=>{
              for(const [,y] of ring){lo=Math.min(lo,y);hi=Math.max(hi,y)}
            });
          return [lo-.10,hi+finish];
        }
        const [toe,crest]=bearing(-.34,.34,-half,half);
        const front=-R*sin(a)-.34,back=.34;
        const wings=sides.map(k=>bearing(k*.49,k*(R+.49),front,back));
        const lift=Math.max(crest,...wings.map(w=>w[1]));
        const H=v=>lift+center-v*Math.tan(a);
        const foot=[[-.34,toe,-half],[.34,toe,-half],[.34,toe,half],[-.34,toe,half]];
        const ridge=foot.map(([u,,v])=>[u,H(v),v]);
        prism(foot,ridge,Jaipur);
        prism(ridge,ridge.map(([u,y,v])=>[u,y+.054,v]),marble);
        function surface(u,v,w,d,top,height){
          if(!store)return;
          const X=x+offset.x+cx,Z=z+offset.z+cz,Y=base+offset.y;
          store.add(handBox(X+c*u+s*v,Z+c*v-s*u,w/2,d/2,turn,-Infinity,Y+top,'smooth',{
            fixed:true,noGrip:true,sampleTop(px,pz){
              return Y+height(c*(px-X)-s*(pz-Z),s*(px-X)+c*(pz-Z));
            }
          }));
        }
        surface(0,0,.68,run,H(-half)+.054,(_,v)=>H(v)+.054);
        // Each quadrant is perpendicular to its own gnomon. Preserve
        // the measured circular radius, without inventing scale values.
        for(const [j,k] of sides.entries()){
          const point=(t,v,extra=0)=>[k*(.49+R*sin(t)),
            lift+center-R*cos(t)*cos(a)+v*sin(a)+extra,-R*cos(t)*sin(a)-v*cos(a)];
          const bottom=wings[j][0];
          for(let i=0;i<16;i++){
            const t=i*PI/32,T=(i+1)*PI/32;
            const cap=[point(t,-.34),point(T,-.34),point(T,.34),point(t,.34)];
            const underside=cap.map(([u,y,v])=>[u,y-.07,v]);
            prism(underside,cap,marble);
            prism(underside.map(([u,,v])=>[u,bottom,v]),underside,i%4?Jaipur:jShade);
            const [u0,h0,v0]=point(t,0),[u1,h1,v1]=point(T,0);
            // Match each stone facet's plane. At the side silhouettes
            // the box is centred between its two end cross-sections.
            surface((u0+u1)/2,(v0+v1)/2,Math.abs(u1-u0),.68*cos(a),
              h1+.34*sin(a),(u,v)=>{
                const t=(u-u0)/(u1-u0);
                return h0+(h1-h0)*t+(v0+(v1-v0)*t-v)*Math.tan(a);
              });
            bar(point(t,-.34,.008),point(t,-.16,.008),.013,.012,tick);
          }
        }
      }
      break;
    }
    case 'deccan-1024427218':{
      // Approach from the Gate on Kartavya Path. The chhatri, like the
      // figure, can also be seen from the reverse on the memorial walk.
      frame(0,0,-PI/2);
      const buff='#cca37e',rose='#a75a45',stone='#303033',sheen='#414247',cut='#1d1b1d';
      for(let j=0;j<5;j++){
        const radius=6.096-.273*j,top=.149*(j+1);
        disk(0,0,j?.149*j:-.177,j?.149:.326,radius,j%2?rose:'#965343',radius,36);
        post(0,0,radius,top);
      }
      pedestal([[.745,4.574,4.104,.316,rose],[1.061,4.136,3.722,.297,buff],[1.358,3.674,3.433,1.962,rose],
        [3.32,3.78,3.49,.173,buff],[3.493,4.033,3.74,.194,rose],[3.687,3.483,3.278,.131,stone]]);
      block(0,2.331,1.727,2.51,.889,.056,'#87493c');
      marks(0,2.331,1.76,1.744,.414,3,buff);
      contact(0,0,4.02,3.704,12.35);
      for(let k of sides)for(let l of sides){
        const a=3.06*k,b=3.06*l;
        block(a,1.594,b,1.459,1.697,1.459,rose);
        block(a,2.543,b,1.58,.202,1.58,buff);
        for(let [y,r,h,top] of [[2.64,.74,.307,.639],[2.947,.64,.252,.488],[3.199,.503,8.357,.406],
          [11.556,.477,.221,.444],[11.777,.451,.511,.701],[12.288,.713,.173,.713]])
          disk(a,b,y,h,r,buff,top,14);
        block(a,12.648,b,1.566,.381,1.566,buff);
        contact(a,b,1.489,1.489,2.629);post(a,b,.493,12.842);
      }
      around(4,t=>{
        frame(0,0,t);
        const R=2.394;
        for(let k of sides){
          block(k*3.164,14.247,3.06,1.543,2.84,1.286,buff);
          for(let j=0;j<12;j++){
            const pts=[j,j+1].map(i=>[k*R*sin(i*PI/24),12.813+R*cos(i*PI/24),2.418]);
            plate([...pts,[pts[1][0],15.681,2.418],[pts[0][0],15.681,2.418]],[0,0,1.292],buff,'#ae8066');
          }
        }
        block(0,15.666,3.33,8.254,.328,1.594,rose);
        for(let j=-6;j<=6;j++)block(j*.614,15.371,3.814,.185,.258,.391,rose);
      });
      frame(0,0,-PI/2);
      profiles([[15.827,5.472,5.472],[16.055,5.494,5.494],[16.215,4.357,4.357],[16.713,4.174,4.174]],rose,48);
      profiles([[16.713,4.101,4.101],[17.657,4.026,4.026],[18.541,3.771,3.771],[19.493,3.122,3.122],
        [20.112,2.46,2.46],[20.529,1.514,1.514],[20.759,.497,.497]],buff,40);
      disk(0,0,20.759,.427,.499,rose,.214,14);oval(0,21.291,0,.237,.248,.237,buff);
      disk(0,0,21.514,.737,.083,brass,.011,9);
      // Tunic, leather gaiters, cap and round spectacles all carved in granite.
      const y0=3.818;
      for(let k of sides){
        const a=k*.586,b=-k*.236;
        oval(a,y0+.267,b+.201,.353,.263,.729,stone,0,0,12);
        disk(a,b,y0+.218,1.972,.267,stone,.372,13);
        disk(a,b,y0+2.036,.134,.392,sheen,.383,13);
        beam([a,y0+2.156,b],[k*.473,8.657,0],.379,stone,.591,14);
        bar([a,y0+2.263,b+.348],[k*.473,7.777,.492],.044,.067,sheen);
      }
      profiles([[7.343,1.157,.726],[7.644,1.088,.678],[8.648,.885,.579],[9.647,1.142,.706],[10.277,1.178,.628],[10.636,.411,.377]],stone,26);
      disk(0,0,10.352,.34,.478,stone,.433,14);
      profiles([[8.51,.954,.649],[8.742,.949,.653]],cut,20);
      block(0,8.633,.654,.33,.237,.071,sheen);
      for(let k of sides){
        block(k*.583,9.568,.604,.453,.506,.091,sheen,k*.313);
        facet([k*.583,9.66,.674],.23,.117,.049,stone);
        block(k*.686,8.007,.528,.413,.468,.141,sheen,k*.392);
        bar([k*.392,10.576,.237],[k*1.167,10.299,.139],.157,.293,sheen);
      }
      for(let j=0;j<5;j++)oval(0,8.933+j*.322,.681,.059,.055,.06,sheen,0,0,7);
      portrait([0,11.211,.054],1.439,stone,cut);
      profiles([[11.663,.566,.642],[11.831,.609,.681],[12.179,.558,.558,-.081,-.096],[12.3524,.448,.164,-.069,-.044]],stone,19);
      facet([0,12.017,.605],.089,.107,.046,sheen);
      for(let k of sides){
        hoop(k*.209,11.195,.669,.179,.024,sheen,0,k*.258,16);
        bar([k*.392,11.217,.621],[k*.609,11.164,.091],.021,.029,sheen);
      }
      block(0,11.226,.705,.141,.024,.028,sheen);
      limb([1.084,10.024,0],[1.255,8.81,.057],[1.271,7.851,.167],.378,stone,.57);
      hand([1.277,7.671,.172],.873,1,stone,false);
      limb([-1.008,10.061,.013],[-2.019,10.517,.326],[-.886,11.393,.429],.382,stone,.474);
      oval(-.657,11.483,.443,.316,.129,.162,stone,.358,0,10);
      for(let j=0;j<4;j++)chip([-.646,11.481,.316+.069*j],[-.283,11.681,.339+.079*j],.058,stone,.039);
      break;
    }
    case 'deccan-839844477':{
      frame(0,0,-PI/2);
      const ember='#e25d38',sienna='#a85c47',pink='#c88061',joint='#8d4735',bright='#e4bd71';
      // The visitor walks in the centre, with flush bands in the paving.
      // Keep the outer rings out of the circulation routes around the court.
      for(let j=0;j<6;j++){
        const a=14.714-j*.943;
        grid(72,1,(u,v)=>{
          const p=radial(u*tau,a-.149*v,.041);
          p[1]+=grade(p[0],p[2]);
          return p;
        },j%2?pink:joint);
      }
      for(let j=0;j<4;j++){
        const r=5.964-.405*j;
        disk(0,0,j?j*.129:-.212,j?.129:.341,r,j%2?pink:sienna,r,44);
        post(0,0,r,(j+1)*.129);
      }
      pedestal([[.516,5.699,4.49,.238,joint],[.754,5.473,4.279,.212,sienna],[.966,4.649,3.161,.372,pink]]);
      contact(0,0,5.699,4.49,1.338);
      const section=(y,r)=>[[-r,y,-r-.487],[r,y,-r-.487],[r,y,r-.487],[-r,y,r-.487]];
      for(let j=0;j<22;j++){
        const h=1.338+j*.546,r=1.194-.558*j/22;
        prism(section(h,r),section(h+.542,r-.0254),j%3===0?'#b0644a':sienna);
      }
      contact(0,-.487,2.329,2.329,15.5);
      block(0,13.439,-.487,1.442,.192,1.442,pink);
      // The emblem is read as a gilded crown at the top of the shaft.
      disk(0,-.487,13.535,.316,.509,brass,.657,16);
      disk(0,-.487,13.849,.267,.609,bright,.618,16);
      around(4,t=>{
        const p=(r,h)=>add(radial(t,r,h),[0,0,-.487]);
        beam(p(.192,14.116),p(.287,15.049),.224,brass,.308,7);
        oval(...p(.316,15.133),.274,.352,.285,bright,0,0,8);
        facet(p(.572,15.026),.124,.131,.139,brass);
      });
      hoop(0,6.626,.491,.64,.082,brass,0,0,29);
      around(20,t=>facet([.653*cos(t),6.626+.653*sin(t),.523],.107,.119,.064,bright));
      disk(0,2.764,.506,.206,.852,joint,.792,20);
      disk(0,2.764,.712,.392,.729,sienna,.589,20);
      disk(0,2.764,1.104,.171,.416,darkBronze,.617,20);
      disk(0,2.764,1.275,.086,.645,bronze,.655,20);
      post(0,2.764,.851,1.383);
      for(let k=0;k<5;k++){
        const t=tau*k/5;
        const p=add(radial(t,.161,1.366),[0,0,2.764]);
        profiles([[1.343,.134,.143,p[0],p[2]],[1.631,.143,.133,p[0]*.794,p[2]],[1.848,.07,.069,p[0],p[2]],
          [2.116+.134*sin(3*t),.001,.001,p[0]+.154,p[2]]],k%2?ember:orange,7);
      }
      break;
    }
    case 'deccan-4731890021':{
      // An arched neck and a knee raised clear of the plinth, with the
      // tail falling behind the long near hind leg.
      frame(0,0,.297);
      const body='#403530',low='#272221',shine='#57463b',bone='#e1d7c1';
      pedestal([[-.214,4.976,2.77,.462,slate],[.248,4.802,2.634,.331,shade],[.579,4.62,2.516,.197,cream],
        [.776,4.287,2.147,2.704,bone],[3.48,4.491,2.289,.115,shade],[3.595,4.718,2.453,.2,cream],
        [3.795,4.383,2.181,.177,body]]);
      contact(0,0,4.95,2.71,.579);contact(0,0,4.401,2.253,3.972);
      for(let k of sides){
        block(0,2.182,k*1.082,2.243,.731,.055,'#9a866f');
        block(0,2.186,k*1.119,2.096,.598,.037,body);
        marks(-.013,2.187,k*1.143,1.656,.347,2,brass);
      }
      // Different dorsal and ventral profiles define withers and belly.
      const sections=[[-1.619,5.687,.118,.09],[-1.518,5.711,.403,.327],[-1.277,5.704,.573,.467],
        [-.912,5.691,.616,.533],[-.617,5.641,.539,.486],[-.164,5.568,.606,.468],
        [.267,5.616,.633,.483],[.643,5.691,.679,.457],[.947,5.727,.601,.481],
        [1.112,5.72,.444,.385],[1.213,5.754,.206,.23],[1.218,5.751,.012,.021]];
      grid(sections.length-1,22,(u,v)=>{
        const [x,h,r,d]=sections[Math.round(u*(sections.length-1))];return [x,h+sin(v*tau)*r,d*cos(v*tau)];
      },body);
      profiles([[5.645,.543,.433,.703],[5.953,.624,.409,.722],[6.23,.611,.389,.755],
        [6.53,.466,.339,.942],[6.869,.376,.291,1.08],[7.138,.338,.248,1.225]],body,19);
      oval(1.361,6.966,0,.41,.362,.283,body,-.43);
      beam([1.446,7.012,0],[1.942,6.392,0],.273,body,.181,15);
      oval(1.941,6.398,0,.256,.167,.211,body,-.229,0,12);
      for(let k of sides){
        const d=k*.304;
        oval(.696,5.621,d,.318,.581,.216,body,.397,0,10);
        oval(-1.173,5.532,d,.394,.559,.21,body,-.139,0,10);
        const h=k>0;
        const chain=(start,knee,joint,pastern,hoof)=>{
          beam(start,knee,.228,body,.135);
          oval(...knee,.148,.177,.125,body,0,0,9);
          beam(knee,joint,.112,body,.081);
          oval(...joint,.106,.116,.098,body,0,0,8);
          beam(joint,pastern,.077,body,.099);
          beam(pastern,hoof,.101,low,.152,10);
        };
        chain([.832,5.584,d],h?[1.457,5.103,d]:[.811,4.953,d],h?[1.248,4.721,d]:[.696,4.279,d],
          h?[1.314,4.557,d]:[.766,4.098,d],h?[1.242,4.423,d]:[.788,3.961,d]);
        chain([-1.036,5.536,d],h?[-1.268,4.882,d]:[-1.447,4.928,d],h?[-.933,4.252,d]:[-1.565,4.271,d],
          h?[-.827,4.096,d]:[-1.521,4.086,d],h?[-.793,3.971,d]:[-1.49,3.97,d]);
        beam([1.227,7.169,k*.151],[1.261,7.62,k*.212],.125,body,.011,8);
        oval(1.533,7.026,k*.244,.063,.043,.031,low,.164,0,8);
        oval(2.032,6.436,k*.173,.066,.039,.028,low,0,0,8);
        tube([[1.084,7.244,k*.174],[1.419,6.901,k*.303],[1.815,6.424,k*.193],[1.957,6.623,k*.131]],.026,shine);
        tube([[1.807,6.438,k*.195],[1.48,5.861,k*.263],[1.107,6.016,k*.375],[.569,6.318,k*.229]],.022,low);
        hoop(1.81,6.409,k*.217,.071,.014,shine,0,0,13);
      }
      for(let j=-3;j<=3;j++){
        const d=j*.044;
        tube([[1.413,7.169,d],[.963,7.153,d],[.548,6.767,d*1.277],[.325,6.431,d*1.617],[.071,6.19,d*1.239]],.059,j%3?low:body,false,6,13);
        tube([[-1.335,6.036,d],[-1.834,5.713,d],[-1.945,5.155,d*1.246],[-2.118,4.638-d,d*1.47],[-2.214+d,4.502+d,d]],.062,j%2?low:body,false,6,13);
      }
      break;
    }
    case 'deccan-8457587103':{
      const basalt='#77716a',ash='#a29d91',paleIron='#989c8b',black='#414039';
      for(let j=0;j<6;j++){
        const r=6.515-.197*j;
        disk(0,0,j?j*.11:-.196,j?.11:.306,r,j%2?basalt:ash,r,8);
        post(0,0,r,(j+1)*.11);
      }
      profiles([[.66,5.437,5.437],[.842,5.381,5.381],[1.183,5.639,5.639],[1.281,5.635,5.635]],basalt,8);
      disk(0,0,1.281,.068,5.64,ash,5.64,8);
      disk(0,0,1.349,.013,5.359,water,5.359,8);
      post(0,0,5.476,1.349);
      profiles([[1.361,2.064,2.064],[1.656,1.704,1.704],[1.792,1.703,1.703],[2.024,1.394,1.394],
        [3.577,1.394,1.394],[3.784,1.676,1.676],[4.024,1.693,1.693]],basalt,8);
      around(8,a=>{
        frame(0,0,a+PI/8);
        // Marble panels with inset borders and abstract relief.
        block(0,2.836,1.302,.923,1.376,.116,black);
        block(0,2.832,1.365,.824,1.272,.045,cream);
        marks(0,3.326,1.391,.51,.097,2,basalt);
        for(let j=-1;j<=1;j++){
          facet([j*.232,2.738,1.395],.117,.331-.04*Math.abs(j),.08,alabaster);
          facet([j*.232,3.072-.04*Math.abs(j),1.423],.072,.089,.047,shade);
        }
        chip([.535,1.924,1.312],[.535,3.671,1.312],.095,ash);
        facet([0,3.982,1.803],.287,.289,.74,ash);
      });
      frame();
      // Two collecting trays. Their lips extend beyond the relief band.
      for(let [y,r] of [[4.262,3.327],[6.247,1.816]]){
        profiles([[y-.334,r*.39,r*.39],[y-.221,r*.7,r*.7],[y,r*.955,r*.955],[y+.166,r,r],[y+.226,r,r]],basalt,36);
        disk(0,0,y+.225,.081,r,ash,r,36);
        disk(0,0,y+.307,.014,r-.103,water,r-.103,32);
        around(24,t=>{
          const low=y>6?4.591:1.364;
          const p=u=>radial(t,r+.213*u+.098*sin(PI*u),y+.299-(y+.299-low)*u*u);
          tube(path(6,(_,j)=>p(j/5)),.021,foam,false,4,6);
          facet(p(1),.061,.051,.063,foam);
        });
      }
      profiles([[4.577,.916,.916],[4.839,.76,.76],[4.948,.41,.41],[5.579,.313,.313],[6.038,.848,.848]],paleIron,22);
      profiles([[6.548,.547,.547],[6.756,.251,.251],[7.416,.147,.147],[7.71,.029,.029]],paleIron,13);
      around(14,t=>{
        for(let [h,r] of [[4.887,1.371],[6.723,.696]]){
          const p=(v,k)=>radial(t+k*.153*sin(PI*v),r*(.249+.734*v),h+.961*r*v-.434*r*v*v);
          const c=p(.488,0);c[1]+=.128;
          for(let k of sides)face([p(0,0),p(.4,k),p(.711,k),p(1,0),c],k===1?paleIron:ash);
        }
      });
      break;
    }
    case 'deccan-54224946':{
      const limestone='#decfb8',cool='#c1b7a7',pearl='#efe3cd',warm='#e6d6b9',recess='#857a69';
      disk(0,0,-.211,.337,8.521,cool,8.495,44);
      disk(0,0,.125,.361,8.38,limestone,8.384,44);
      disk(0,0,.483,.093,8.436,pearl,8.434,44);
      disk(0,0,.577,.009,8.023,water,8.023,46);
      post(0,0,8.403,.586);
      // Four real openings between pairs of stone supports.
      around(4,t=>{
        frame(0,0,t);
        for(let k of sides){
          const a=1.234*k;
          profiles([[.566,.44,.44,a,1.468],[.804,.433,.433,a,1.468],[.945,.307,.307,a,1.468],
            [2.383,.291,.291,a,1.468],[2.614,.395,.395,a,1.468]],limestone,11);
          for(let j=0;j<7;j++){
            const p=i=>[.881*k*sin(PI*i/14),2.453+.881*cos(PI*i/14),.364];
            const v=p(j),w=p(j+1);
            plate([v,w,[w[0],3.583,.364],[v[0],3.583,.364]],[0,0,1.468],limestone,cool);
          }
          block(k*1.32,3.047,1.291,.948,1.118,1.084,limestone);
          chip([a,2.54,1.903],[a,3.496,2.091],.132,pearl,.067);
        }
        // A seated figure in the curved corner niche.
        frame(0,0,t+PI/4);
        profiles([[.518,.807,.807,0,2.232],[.973,.724,.724,0,2.232],[1.227,.581,.581,0,2.232],
          [1.841,.576,.576,0,2.232],[2.181,.782,.782,0,2.232],[2.294,.763,.763,0,2.232]],limestone,12);
        block(0,2.743,2.028,.979,.969,.761,cool);
        profiles([[2.298,.271,.211,.112,2.985],[2.923,.369,.389,.054,2.951],
          [3.173,.378,.662,0,2.592],[3.321,.296,.377,0,2.358],[3.712,.234,.194,-.024,2.341],
          [3.907,.297,.214,-.044,2.389],[4.173,.168,.18,-.077,2.415]],pearl,13,.047);
        oval(-.091,4.281,2.444,.166,.219,.184,pearl,0,.159,8);
        facet([-.091,4.247,2.619],.033,.074,.044,limestone);
        facet([-.119,4.432,2.341],.193,.136,.242,limestone);
        for(let k of sides){
          const p=[.351*k,3.562,2.615];
          beam([-.041+.221*k,3.948,2.392],p,.096,pearl,.091,6);
          beam(p,[.12*k,3.617-.131*k,2.779],.09,pearl,.056,6);
          for(let j=0;j<2;j++)chip([.053+.113*k*j,3.083,3.236],[.111+.112*k*j,2.311,3.186],.026,limestone);
        }
      });
      frame();
      block(0,3.698,0,3.716,.297,3.716,limestone);
      block(0,4.514,0,3.158,1.358,3.158,limestone);
      block(0,5.236,0,3.83,.249,3.83,warm);
      block(0,5.403,0,3.951,.134,3.951,cool);
      block(0,6.39,0,2.961,1.875,2.961,limestone);
      block(0,7.445,0,3.305,.218,3.305,pearl);
      around(4,t=>{
        frame(0,0,t);
        for(let k of sides){
          block(k*1.343,4.472,1.596,.167,1.158,.195,pearl);
          facet([k*.632,6.436,1.67],.289,.885,.637,cool);
        }
        // Pentagonal projecting bowl and a recessed shell below.
        profiles([[6.639,.526,.526,0,1.96],[7.12,1.271,1.271,0,1.96],[7.314,1.338,1.338,0,1.96]],pearl,5);
        disk(0,1.96,7.314,.061,1.355,cool,1.355,5);
        disk(0,1.96,7.375,.011,1.162,water,1.162,5);
        profiles([[3.978,.445,.445,0,1.729],[4.349,1.091,1.091,0,1.729],[4.496,1.118,1.118,0,1.729]],warm,13);
        for(let j=-3;j<=3;j++)chip([0,3.986,2.131],[.951*sin(j*.391),4.446,1.913+.971*cos(j*.391)],.048,pearl,.098);
        for(let j=-2;j<=2;j++){
          const a=j*.804;
          facet([a,5.196,1.989],.262,.334,.239,pearl);
          facet([a,5.213,2.164],.149,.174,.138,warm);
          for(let k of sides)facet([a+.082*k,5.253,2.262],.039,.021,.032,recess);
          const p=u=>[a+.37*a*u,5.102-4.493*u*u,2.221+1.861*u];
          tube(path(7,(_,j)=>p(j/6)),.018,foam,false,4,7);
          facet(p(1),.064,.054,.067,foam);
        }
        // Paired dolphin curves below the circular drum.
        for(let k of sides){
          const p=[k*.883,8.365,.763];
          beam([k*.667,7.674,1.548],p,.263,limestone,.148,8);
          chip(p,[k*.404,8.982,.681],.151,pearl,.069);
          facet([k*.667,7.679,1.706],.161,.078,.222,pearl);
        }
      });
      frame(0,0,PI);
      profiles([[7.553,1.112,1.112],[7.709,1.061,1.061],[7.919,.732,.732],[9.174,.665,.665],
        [9.299,.784,.784],[9.418,.789,.789]],limestone,20);
      profiles([[9.418,.451,.381],[9.739,.332,.311,.016],[10.299,.251,.262,-.041],[10.449,.26,.209,-.058],
        [10.732,.198,.161,-.047],[10.974,.278,.186],[11.136,.229,.126]],pearl,25,.057);
      head(0,11.332,0,.371,pearl,cool,shadow,.098);
      oval(-.012,11.46,-.057,.163,.122,.154,limestone,0,0,9);
      for(let k of sides){
        const q=[.326*k,10.78,.117];
        beam([.216*k,11.027,0],q,.082,pearl,.066,7);
        beam(q,[.183*k,10.66+.112*k,.293],.071,pearl,.046,7);
        for(let j=0;j<4;j++)facet([k*(.126+j*.047),10.689+j*.063+.107*k,.307],.065,.078,.052,warm);
      }
      break;
    }
    case 'deccan-310981471':{
      const turn=-1.405;
      frame(0,0,turn);
      const oxide='#463b35',flesh='#4b4038',crease='#2c2725',wrap='#39332e',edge='#5a4a3e';
      pedestal([[-.189,6.898,3.257,.387,slate],[.198,6.547,3.042,.181,shade],[.379,6.214,2.718,.968,'#975445'],
        [1.347,6.424,2.964,.132,'#b67959'],[1.479,6.63,3.082,.126,shade],[1.605,6.361,2.911,.119,oxide]]);
      contact(0,0,6.862,3.22,.198);contact(0,0,6.4,2.988,3.929);
      block(0,.885,1.381,1.737,.557,.068,graphite);
      marks(0,.889,1.421,1.403,.319,3,brass);
      // Fracture planes in the boulder and the ground beneath the men.
      for(let j=0;j<24;j++)facet([-2.874+j*.245,1.682,1.21-.196*random()],.323,.143+random()*.169,.298,oxide);
      const foot=[[1.884,1.673,-.569],[2.336,1.673,-.953],[3.023,1.673,-.751],[3.126,1.673,.497],
        [2.651,1.673,.978],[2.043,1.673,.787],[1.832,1.673,.428]];
      const tips=[[1.517,2.447,-.442],[1.914,2.696,-.683],[2.463,2.809,-.437],[2.79,2.689,.266],
        [2.491,2.735,.531],[1.889,2.446,.642],[1.483,2.379,.424]];
      prism(foot,tips,oxide);
      for(let j=0;j<7;j++)face([tips[j],tips[(j+1)%7],[2.13,2.884,.055]],j%2?flesh:edge);
      // One pair of workers to each bar. Grip positions are sampled on the
      // bar itself, even where the two upper bodies lean at different angles.
      const pole=(x,k)=>[x,1.876+(2.253-x)*(k>0?.304:.364),k*(.233+.029*(2.253-x))];
      for(let k of sides)beam(pole(-2.192,k),pole(2.474,k),.049,crease,.068,8);
      for(const [hip,baseNeck,legA,legB,grip,k] of [
        [[-2.156,2.84,.71],[-1.649,3.487,.621],[-3.016,-2.592,2.31],[-1.343,-1.659,2.259],-1.493,1],
        [[-1.318,2.932,-.749],[-.657,3.359,-.634],[-2.291,-1.911,2.394],[-.814,-.508,2.296],-.452,-1],
        [[-.413,2.647,.709],[.366,2.79,.65],[-.967,-.602,2.168],[.193,.106,2.291],.583,1],
        [[.442,2.614,-.691],[1.142,2.886,-.617],[-.202,.266,2.199],[1.291,1.138,2.234],1.299,-1]
      ]){
        const [x,y,z]=hip,[a,h,b]=baseNeck;
        const pit=mix(hip,baseNeck,.736);
        beam(hip,pit,.211,flesh,.309,10);
        beam(pit,baseNeck,.288,flesh,.138,9);
        oval(...hip,.283,.233,.284,wrap,0,0,9);
        beam(hip,mix(hip,baseNeck,.222),.278,wrap,.248,10);
        for(let l of sides){
          const [fx,kx,ky]=l*k>0?legA:legB;
          const A=[x,y,z+.139*l],K=[kx,ky,z+.192*l],F=[fx,1.806,z+.258*l];
          beam(A,mix(A,K,.37),.187,wrap,.193,8);
          beam(mix(A,K,.327),K,.187,flesh,.103,8);
          oval(...K,.109,.127,.099,flesh,0,0,7);
          const calve=mix(K,F,.449);
          beam(K,calve,.099,flesh,.123,8);beam(calve,F,.124,flesh,.063,7);
          oval(fx+.068,1.781,F[2],.178,.069,.096,oxide,-.146,0,7);
          const S=[pit[0]+.064,pit[1]+.062,pit[2]+.261*l],G=pole(grip+.193*l,k);
          const E=add(mix(S,G,.423),[-.139,-.067,.179*l]);
          oval(...S,.138,.149,.14,edge,0,0,7);
          beam(S,E,.121,flesh,.088,8);
          beam(E,mix(E,G,.337),.092,edge,.097,7);
          beam(mix(E,G,.327),G,.099,flesh,.057,7);
          oval(...G,.087,.088,.09,flesh,0,0,7);
          chip([x+.024,y+.152,z+.13*l],add(S,[-.102,.046,0]),.06,edge,.08);
        }
        const u=a+.106,v=h+.186;
        frame(u*cos(turn)+b*sin(turn),b*cos(turn)-u*sin(turn),turn+PI/2);
        head(0,v,0,.397,flesh,crease,crease,.519);
        oval(0,v+.102,.014,.18,.141,.19,wrap,0,.446,8);
        frame(0,0,turn);
      }
      break;
    }
    case 'deccan-310981548':{
      frame(0,0,-1.419);
      const cast='#463a34',silk='#51413a',light='#695142',hair='#2c2827',granite='#975846';
      pedestal([[-.179,2.688,2.147,.398,slate],[.219,2.389,1.986,.164,shade],[.383,2.025,1.681,.229,granite],
        [.612,1.896,1.524,1.337,granite],[1.949,2.123,1.739,.157,'#b16b56'],[2.106,2.273,1.894,.133,shade],
        [2.239,1.944,1.646,.196,cast]]);
      block(0,1.281,.773,1.164,.757,.054,graphite);
      marks(0,1.284,.806,.837,.519,5,brass);
      contact(0,0,2.641,2.135,.221);contact(0,0,2.09,1.657,2.435);
      for(let k of sides)oval(k*.213,2.511,.239+k*.077,.116,.071,.257,cast,0,0,12);
      profiles([[2.459,.468,.393,-.083],[2.594,.52,.423,-.094],[2.775,.487,.384,-.124],
        [3.351,.373,.303,-.103],[3.779,.337,.286,-.059],[3.982,.298,.237],
        [4.124,.256,.191],[4.383,.224,.174],[4.668,.317,.223],[4.825,.327,.163],[4.917,.113,.12]],silk,32,.052);
      for(let j=0;j<7;j++){
        const t=j/6-.5;
        tube([[-.126+.201*t,4.049,.156],[.015+.32*t,3.692,.306],[.047+.394*t,3.187,.366],
          [.194+.458*t,2.768,.384],[.214+.591*t,2.521,.32]],.017,j%2?cast:light,false,6,10);
      }
      // Folded sari end sweeping from her shoulder into the skirt.
      const seam=(u,v)=>[.309-.647*u+.159*v,4.839-.873*u-.147*v,.107+.183*sin(PI*u)+.027*v];
      grid(13,4,seam,cast);
      for(let k of [0,1])tube(path(13,(_,j)=>seam(j/12,k)),.021,light);
      for(let j=0;j<6;j++){
        const q=j*.046;
        tube([[-.163,4.22,.145],[-.425-q,3.993,.074],[-.748-q,3.796,-.219],[-.724-q,3.313,-.415],
          [-.506-q,3.229-.647*q,-.589]],.04,j%2?light:silk,false,5,12);
      }
      const shoulder=[.283,4.727,.017],elbow=[.748,4.685,.327],wrist=[1.104,4.811,.636];
      const ring=[-.736,4.909,.573],grip=[-.736,4.718,.565];
      // Her right hand presents the anklet, the left singles out the king.
      limb([-.291,4.714,.028],[-.594,4.343,.114],grip,.114,cast,.527);
      limb(shoulder,elbow,wrist,.116,cast,.513);
      beam(wrist,[1.221,4.835,.743],.064,cast,.053);
      beam([1.179,4.85,.728],[1.347,4.921,.883],.026,cast,.014,8);
      for(let k=0;k<3;k++)beam([1.179,4.829-.018*k,.699],[1.238,4.816-.021*k,.762],.021,cast,.017,6);
      for(let q=0;q<4;q++){
        for(let [A,B] of [[elbow,wrist],[[-.594,4.343,.114],grip]])
          beam(mix(A,B,.683+.059*q),mix(A,B,.713+.059*q),.095-.004*q,light,.091-.004*q,9);
      }
      hoop(...ring,.191,.031,light,0,0,29);
      around(13,t=>facet(add(ring,[.191*sin(t),.191*cos(t),.011]),.021,.027,.028,cast));
      portrait([0,5.164,.023],.528,cast,hair,.387);
      oval(-.013,5.301,-.065,.231,.182,.217,hair,.031,0,13);
      for(let k of sides){
        hoop(k*.223,5.019,.071,.057,.014,light,0,k*.737,12);
        for(let j=0;j<5;j++){
          const q=j*.044;
          tube([[.116*k,5.409,-.067],[k*(.28-q),5.131,-.098],[k*(.294-q),4.886,-.164],
            [k*(.28-q),4.626,-.219],[k*(.196-q)+.171,4.302+q,-.284],[.282-q,4.133+q,-.227]],.048,hair,false,6,13);
        }
      }
      tube([[-.159,4.877,.08],[0,4.679,.248],[.159,4.877,.08]],.014,light);
      break;
    }
    default:return;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const finish=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x373937,shininess:37});
  if(id==='deccan-614681966'){
    // Warm reflected light from the plaza. Keep the bronze folds readable
    // across the river without adding lights or rendering another pass.
    finish.color.setRGB(1.64,1.38,1.19);
    finish.emissive.setRGB(.034,.017,.007);
  }
  const mesh=new T.Mesh(geometry,finish);
  geometry.addEventListener('dispose',()=>{releaseCover?.();finish.dispose()});
  mesh.name=work.name;
  mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}

// outdoorModels.installCourt owns vegetation exclusion only. Flags and
// perimeter remain part of their respective resident meshes.
// Open Hand, OSM 1431104888. Mask only the concrete that is actually
// present in the at-grade study. The trench has no verified section here.
const hillYaw=2.509,memorialYaw=.643;
const rotatedWalk=(angle,ring)=>ring.map(([u,v])=>[
  u*cos(angle)+v*sin(angle),v*cos(angle)-u*sin(angle)]);
const hillFoot=rotatedWalk(hillYaw,[[-14.4,9.257],[14.4,9.257],[14.4,12.257],[-14.4,12.257]]);
const memorialWalk=rotatedWalk(memorialYaw,[[-14.0875,-9.624],[9.624,-9.624],
  [9.624,9.624],[-9.595,9.624],[-9.595,6.846],[6.846,6.846],
  [6.846,-6.846],[-14.0875,-6.846]]);
const handYaw=.642,handWidth=7.3,handDepth=5.251;
const handBase=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
  const u=i*handWidth/2,v=j*handDepth/2,c=cos(handYaw),s=sin(handYaw);
  return [u*c+v*s,v*c-u*s];
});
// OSM contributors, ODbL, way 705888124. Enclosure as pavement estimate.
const rashiCourt=[[-20.48,7.89],[-19.82,-16.62],[-.50,-16.89],[11.68,-17.04],
  [13.19,-17.07],[20.49,-17.30],[20.02,17.30]];
deccan.pavingOutline=id=>id==='deccan-1413283934'?rockPier:id==='deccan-705888124'?rashiCourt:id==='deccan-5846373585'?hillFoot:
  id==='deccan-10593797001'?memorialWalk:id==='deccan-1431104888'?handBase:
  id==='deccan-5790192353'?towerApron:id==='deccan-102878289'?
  [[-20.2,-22.4],[20.2,-22.4],[20.2,21.3],[2.2,21.3],[2.2,22.65],[-2.2,22.65],[-2.2,21.3],[-20.2,21.3]]:null;
