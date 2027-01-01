import * as T from 'three';
import {box as solidBox} from '../../../mechanics/climb/solids.js';
import {sculpture,reliefFinish} from './artGeometry.js';

// Sculptural studies in World metres. See fjordArt for artwork, artist,
// material and location sources. Relief and fine detail are interpretive.
// Each model remains local to its own loaded cell.
const tau=2*Math.PI;
const {cos,sin,PI}=Math;

const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const vec=p=>new T.Vector3(...p);

// One indexed mesh per work. A shared local frame keeps rotated details,
// ground contacts and the world collision shapes on the same axes.
export function fjord({id,x,z,work},ground,{parent},store,offset){
  const {base,vertices,rgb,indices,frame,grade,contact,post,shape,face,grid,block,oval,beam,disk,tube,hoop,path}=sculpture(x,z,ground,store,offset);
  const sides=[-1,1];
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

  const darkBronze='#433228',patina='#385348',verdigris='#5b786b';
  const shade='#aea99e',slate='#6b7270';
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
  // Use short marks for the fine type on plaques. Selected short labels
  // have separate stroke geometry to remain legible in the street.
  function marks(x,y,z,w,h,n,col){
    for(let j=0;j<n;j++){
      const length=w*(.57+random()*.42);
      block(x-w/2+length/2,y+h*(.5-(j+.5)/n),z,length,.37*h/n,.008,col);
    }
  }
  function slab(a,b,w,d,h,ink=shade){
    const g=Math.min(-.12,grade(a,b)-.14,...sides.flatMap(j=>sides.map(k=>grade(a+j*w*.49,b+k*d*.49)-.14)));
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
  const prism=(foot,top,c)=>{
    face(foot,c);face(top.slice().reverse(),c);
    for(let j=0;j<foot.length;j++){
      const next=(j+1)%foot.length;
      face([foot[j],foot[next],top[next],top[j]],c);
    }
  };
  function palm(p,s,col){
    oval(...p,s*.624,s*.241,s*.667,col,0,0,8);
    for(let j=-1;j<=2;j++)bar(add(p,[s*j*.216,0,.009]),add(p,[s*j*.246,s*.131,s*(.784-.103*Math.abs(j))]),s*.152,s*.137,col);
  }
  const brass='#cd9b46';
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
    for(let j=0;j<5;j++)facet([a+(j-2)*.051*r,b+.044*r,z+(.248-.01*j)*r],.028*r,.039*r,.058*r,ink);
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

  function shoe([a,h,b],s,c){
    oval(a,h+.08*s,b+.083*s,.112*s,.091*s,.231*s,c,0,.077,10);
    block(a,h+.033*s,b+.087*s,.182*s,.041*s,.393*s,c);
  }
  function plaque(a,y,b,w,h,c=graphite,letters=brass,n=5){
    block(a,y,b,w,h,.052,c);
    for(let k of sides){
      block(a+k*.472*w,y,b+.028,.018,.931*h,.008,letters);
      block(a,y+k*.446*h,b+.028,.96*w,.013,.008,letters);
    }
    marks(a,y,b+.033,.723*w,.587*h,n,letters);
  }
  const black='#2c2a27';
  const rect=(y,w,d,a=0,b=0)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>[a+x*w/2,y,b+z*d/2]);

  // Clothing follows the gesture of the trunk. Buttons, lapels and hems
  // sit on the same local centreline as the weight-bearing leg.
  function lapels(p,s,c,d){
    const at=(x,y,z)=>add(p,[x*s,y*s,z*s]);
    face([at(-.37,.86,.338),at(.34,.88,.34),at(0,.055,.628)],d);
    for(const k of sides){
      const v=(x,y,z)=>at(k*x,y,z);
      face([v(.327,.94,.303),v(.774,.711,.424),v(.548,.557,.504),v(.681,.47,.479),v(.023,-.146,.686)],c);
      bar(v(.385,.924,.317),v(.037,-.091,.671),.046*s,.059*s,c);
    }
    bar(at(0,.725,.416),at(0,.104,.637),s*.118,s*.081,c);
    for(let j=0;j<3;j++)oval(...at(.016,-.125-j*.282,.624-.027*j),s*.045,s*.047,s*.043,d,0,0,7);
  }
  function trousers(hip,knee,ankle,r,c,d){
    limb(hip,knee,ankle,r,c,.647);
    shoe(add(ankle,[0,-r*.711,0]),r*5.3,d);
    for(let j=0;j<3;j++){
      const a=mix(knee,ankle,.791+j*.082);
      beam(add(a,[-.57*r,.13*r,r*.47]),add(a,[r*.55,-.12*r,r*.46]),.103*r,c,.069*r,7);
    }
  }
  function swept(p,s,c,k=1){
    const a=(x,y,z)=>add(p,[k*x*s,y*s,z*s]);
    oval(...a(.009,.33,-.049),s*.401,s*.224,s*.421,c,0,-.155,11);
    for(let j=0;j<5;j++){
      const d=.043*j;
      tube([a(-.373,.089,-.071+d),a(-.303,.33,.171+d*.7),a(.162,.441,.104+d),a(.375,.157,-.091+d)],.039*s,c,false,5,7);
    }
  }
  function stone(y,w,d,h,c,bevel){
    prism(rect(y,w,d),rect(y+h,w-2*bevel,d-2*bevel),c);
  }
  function glyphs(label,x,y,z,h,c){
    const dict={0:'02 28 86 60','Ø':'02 28 86 60 62',4:'03 35 28',6:'20 06 68 85 53',8:'02 28 86 60 35',Z:'02 26 68',V:'07 72',H:'06 35 28',A:'60 02 28 35',D:'06 01 15 57 76',1:'31 17 68',2:'02 25 53 36 68',3:'02 28 86 45',9:'02 25 53 30 58 86',5:'20 03 35 58 86',7:'02 27',
      M:'60 04 42 28',C:'20 06 68',L:'06 68',X:'08 26',' ':'',E:'20 06 68 34',R:'60 02 25 53 48',O:'02 28 86 60',
      F:'60 02 34',J:'02 17 76 63',N:'60 08 82',U:'06 68 82',S:'20 03 35 58 86',T:'02 17',I:'02 17 68',G:'20 06 68 85 54',W:'06 64 48 82',K:'06 32 38',Y:'04 24 47',B:'06 02 28 86 35',P:'06 02 25 53'};
    for(let j=0;j<label.length;j++){
      const p=n=>[x+(j-(label.length-1)/2)*.792*h+(n%3-1)*h*.269,y+(.5-.5*Math.floor(n/3))*h,z];
      for(let pair of (dict[label[j]]||'').split(' '))if(pair)bar(p(+pair[0]),p(+pair[1]),.083*h,.052*h,c);
    }
  }

  const marble='#e3dbce',ash='#89847e',aged='#b2a28f';
  // Local frames keep relief details square to each side, including
  // freestanding figures and ornament on angled fountain basins.
  function side(t,d,r=0){
    const a=t+d;
    frame(r*sin(a),r*cos(a),a);
  }
  // Low-poly figures for dense groups. Ankle, elbow and hand offsets are
  // given separately for both sides to preserve the gesture of each person.
  function crowd(p,h,ink,back,stance,arms,hat=false){
    const at=(x,y,z)=>add(p,[h*x,h*y,h*z]);
    const section=(y,w,d,z)=>[p[1]+h*y,h*w,h*d,p[0],p[2]+z*h];
    profiles([section(.352,.163,.096,-.016),section(.563,.112,.079,0),section(.764,.156,.079,.02),section(.829,.061,.062,.029)],ink,7);
    facet(at(0,.907,.044),h*.064,h*.084,h*.071,ink);
    chip(at(0,.792,.036),at(0,.891,.039),.039*h,ink);
    chip(at(0,.923,.097),at(0,.895,.12),.013*h,back);
    if(hat)chip(at(0,.958,.026),at(0,1.003,.026),.083*h,back,.071*h);
    for(let j=0;j<2;j++){
      const s=sides[j],a=stance[j],b=arms[j];
      const ankle=at(a[0],.034,a[1]),knee=at(.061*s+.361*a[0],.249,.028+.445*a[1]);
      chip(at(.072*s,.446,0),knee,.061*h,ink,.042*h);
      chip(knee,ankle,.048*h,ink,.034*h);
      chip(ankle,add(ankle,[0,0,.093*h]),.04*h,back,.029*h);
      const e=at(...b.slice(0,3)),v=at(...b.slice(3));
      chip(at(s*.114,.738,.025),e,.051*h,ink,.037*h);
      chip(e,v,.04*h,ink,.027*h);
      facet(v,.034*h,.04*h,.037*h,back);
    }
  }

  // Horse proportions in withers-height units. Lift rotates the upper
  // body around the haunch. Hocks, fetlocks and hooves articulate below.
  function mount(y,s,c,d,lift=0,step=0){
    const p=(x,h,z)=>[s*x,y+s*(.65+(h-.65)*cos(lift)+(z+.342)*sin(lift)),s*(-.342+(z+.342)*cos(lift)-(h-.65)*sin(lift))];
    const limbAt=(a,b,r,k)=>beam(a,b,s*r,c,s*k,7);
    const muscle=(a,w,h,l,t=0)=>oval(...a,s*w,s*h,s*l,c,0,t-lift,10);
    muscle(p(0,.687,-.009),.212,.249,.571);
    muscle(p(0,.746,-.414),.218,.229,.227);
    muscle(p(0,.773,.376),.195,.248,.216);
    limbAt(p(0,.812,.354),p(0,1.269,.624),.201,.095);
    muscle(p(0,1.219,.671),.103,.146,.157,.529);
    limbAt(p(0,1.246,.696),p(0,1.039,.886),.113,.066);
    muscle(p(0,1.034,.871),.082,.066,.073);
    for(let j=0;j<7;j++){
      const u=j/7;
      chip(p(-.042,1.323-.383*u,.56-.383*u),p(-.118,1.258-.369*u,.417-.389*u),s*.07,d,.014*s);
    }
    for(let k of sides){
      chip(p(.067*k,1.305,.645),p(.081*k,1.445,.652),.041*s,c,.003*s);
      facet(p(.097*k,1.238,.742),s*.018,s*.018,s*.017,d);
      facet(p(.058*k,1.054,.913),s*.021,s*.015,s*.023,d);
      const thigh=p(.117*k,.723,-.408),hock=[k*s*.147,y+s*.348,s*(-.553+.069*k)],knee=p(.157*k,.455,-.348);
      const back=[k*s*.135,y+.067*s,s*(-.438+.109*k-.263*lift)];
      limbAt(thigh,knee,.121,.079);limbAt(knee,hock,.081,.042);limbAt(hock,back,.043,.027);
      const bend=lift?1:k<0?step:0,ankle=p(.151*k,.447+.235*bend,.376+.311*bend);
      const fore=lift?p(k*.158,.441+.083*k,.497+.097*k):[.148*k*s,y+s*(.067+.284*bend),s*(.419+.092*k+.129*bend)];
      limbAt(p(.119*k,.75,.382),ankle,.099,.049);
      limbAt(ankle,fore,.047,.025);
      for(let a of [back,fore])beam(a,add(a,[0,-.067*s,.017*s]),s*.045,d,s*.063,7);
      if(!lift)tube([p(k*.054,1.087,.847),p(k*.109,1.212,.676),p(k*.088,1.343,.624)],s*.012,d,false,4,6);
    }
    const tail=[p(0,.87,-.542),p(.019,.733,-.742),p(.109,.398,-.741),p(.112,.219,-.674-.321*lift)];
    for(let j=0;j<3;j++)beam(tail[j],tail[j+1],s*[.046,.079,.092][j],d,s*[.079,.092,.012][j],7);
    return p;
  }
  const bronzeLight='#87694d';
  // Loft between polygon sections. Supply a consistent perimeter order
  // so each of the changes in slope remains a separate crease.
  function loft(rows,col,rim=col){
    const n=rows[0].length;
    face(rows[0],col);face(rows.at(-1).slice().reverse(),col);
    for(let i=0;i<rows.length-1;i++)for(let j=0;j<n;j++){
      const z=(j+1)%n;
      face([rows[i][j],rows[i][z],rows[i+1][z],rows[i+1][j]],Array.isArray(rim)?rim[j%rim.length]:rim);
    }
  }
  const oct=(h,w,d,cut,x=0,z=0)=>[[w,d-cut],[w-cut,d],[-w+cut,d],[-w,d-cut],[-w,-d+cut],[-w+cut,-d],[w-cut,-d],[w,-d+cut]].map(([a,b])=>[a+x,h,b+z]);
  function trim(h,w,d,cut,height,ink){
    prism(oct(h,w,d,cut),oct(h+height,w,d,cut),ink);
  }

  function curls(p,s,c,count=4){
    for(let i=0;i<count;i++){
      const a=i*tau/count;
      facet(add(p,[s*.417*sin(a),s*(.266+.087*cos(5*a)),s*.421*cos(a)]),s*.143,s*.201,s*.126,c);
    }
  }
  const white='#e8e3d7',tuff='#cbbca4',wash='#b5a58d',iron='#35362e',pool='#548d8c',jet='#b6dfdc',rose='#a36958';

  // A torso in head lengths. Shoulder, ribcage, hip and hand positions
  // are independently placed, including the lean of the centreline.
  function torso(o,s,c,d,bend,lean,elbows,fingers,hair=true){
    const p=(a,b,z)=>add(o,[s*a,s*b,s*z]);
    const at=(x,h,z)=>p(x+bend*h/3,h,z+lean*h/3);
    const section=(v,w,f)=>[o[1]+v*s,w*s,f*s,at(0,v,0)[0],at(0,v,0)[2]];
    profiles([section(-.255,.59,.395),section(.18,.729,.533),section(.862,.561,.477),section(1.43,.741,.549),section(1.951,.951,.614),section(2.279,.958,.51),section(2.54,.379,.266)],c,12);
    const pos=at(0,3.038,.012);
    head(...pos,s,c,d,d,.117*lean);
    if(hair){oval(...at(.017,3.335,-.071),s*.421,s*.277,s*.456,c,0,0,9);curls(pos,s,d,7)}
    for(let i=0;i<2;i++){
      const k=sides[i],e=p(...elbows[i].slice(0,3)),hand=p(...elbows[i].slice(3));
      oval(...at(k*.405,1.978,.424),s*.5,s*.318,s*.268,c,0,0,8);
      limb(at(.904*k,2.087,0),e,hand,s*.307,c);
      if(fingers)palm(hand,.293*s,c);
    }
    return p;
  }


  // Patella, heel, calf and a tapered ankle. Keep the relaxed knee
  // separate from the bearing leg, even on small groups.
  function stance(hip,knee,foot,r,c){
    const ankle=add(foot,[0,r*.619,0]);
    beam(hip,knee,r,c,.612*r,11);
    oval(...knee,r*.659,r*.692,r*.68,c,0,0,9);
    beam(knee,mix(knee,ankle,.382),.613*r,c,.652*r,10);
    beam(mix(knee,ankle,.365),ankle,.651*r,c,.339*r,10);
    beam(ankle,add(foot,[0,.192*r,0]),r*.347,c,.303*r,9);
    toes(foot[0],foot[1],foot[2]+r*.156,2.329*r,c);
  }
  function reins(p,s,c){
    for(let k of sides){
      tube([p(.101*k,1.079,.851),p(.181*k,.973,.503),p(.095*k,1.166,.229)],s*.012,c,false,5,11);
      tube([p(.106*k,.687,-.252),p(.224*k,.446,-.008),p(.213*k,.706,.153)],s*.016,c,false,5,7);
    }
  }


  const steel='#a4afb0',aluminium='#c9d2d5',cool='#657782',charcoal='#303941',pale='#edece1',gilt='#e7bd59';
  const turn=(t,a,b,u=0)=>frame(a*cos(t)+b*sin(t),b*cos(t)-a*sin(t),t+u);
  const gold='#daa140',honey='#ab742a';
  // Plinth reliefs are independent of the larger portraits. A contrasting
  // recess carries the figures even in silhouette or in oblique light.
  function folds(p,w,h,d,c,shade,n){
    const [a,y,b]=p;
    profiles([[y,w,d,a,b],[y+.273*h,w*.94,d*.982,a,b],[y+.689*h,w*.731,d*.79,a,b-.082*d],[y+h,w*.55,d*.624,a,b-.112*d]],c,27,.055);
    for(let i=0;i<n;i++){
      const u=(i/(n-1)-.5)*2.6,x=sin(u)*w,z=cos(u)*d;
      chip([a+x,y+.005,b+z],[a+.579*x,y+.862*h,b+z*.633-.083*d],w*.055,i%4===2?shade:c,w*.014);
    }
  }
  const charcoalBronze='#473b33',washed='#80694c',sun='#ac8a61',verdi='#59766c';
  const rust='#99543a',darkSteel='#374148',enamel='#bd382a',porcelain='#e3e1d8';
  const polar=(p,u,r,z=0)=>add(p,[r*cos(u),r*sin(u),z]);
  function boot(v,c,a,h,d,scale=1){
    const p=(u,y)=>[a+u*sin(v),h+y,d+u*cos(v)];
    beam(p(-.048*scale,.052*scale),p(.159*scale,.052*scale),.071*scale,c,.078*scale,9);
    oval(...p(.166*scale,.044*scale),.078*scale,.062*scale,.079*scale,c,0,0,9);
    beam(p(-.023*scale,.063*scale),p(0,.161*scale),.076*scale,c,.071*scale,9);
  }
  const gneiss='#a4a29e',lightStone='#c7c6be',salt='#d8d4cd',soot='#585050';
  function ovalShield(p,r,c,d){
    const [x,y,z]=p;
    oval(x,y,z,r*.804,r,r*.153,c,0,0,15);
    tube(path(25,u=>[x+r*.743*sin(tau*u),y+r*.905*cos(tau*u),z+r*.072]),r*.037,d,true,6,25);
    facet(add(p,[0,0,r*.151]),r*.109,r*.112,r*.091,d);
  }
  // Register masonry once at plaza grade. Fit the bottom to all four
  // corners, then keep the joints and sculpture level above it.
  const green='#435c52',oxide='#37493e',bright='#748e7b',bluestone='#686f74',copper='#73563b',low='#322d29',warm='#9a7553';
  // Ground contact on a small freestanding figure is tied to the
  // actual bearing foot rather than the centre of the streamed cell.
  function bed(x,z,w,d,top,ink){
    const y=Math.min(top-.07,...sides.flatMap(i=>sides.map(j=>grade(x+i*w*.49,z+j*d*.49)-.127)));
    block(x,(top+y)/2,z,w,top-y,d,ink);
    contact(x,z,w,d,top);
  }
  const joint=(a,b,r,c)=>beam(a,b,r,c,r,7);
  function beard(p,s,c,tip=.779,w=.341){
    for(let j=-3;j<=3;j++){
      const x=j*w/3;
      chip(add(p,[s*x,-s*(.195-.18*Math.abs(x)),s*(.414-.316*Math.abs(x))]),add(p,[s*x*.73,-s*(tip-.471*Math.abs(x)),s*.492]),s*.089,c,s*.019);
    }
  }
  function print(o,s,c,n=3){
    const [x,y,z]=o;
    marks(x,y,z,s,s*.322,n,c);
  }
  // Broken planes for reliefs in carved glacial erratics. The uneven
  // outline is sampled once and carried through each horizontal course.
  const redRock='#a17265',ore='#784f47',paleRock='#bf9584',dust='#bab7aa',ice='#e0ded1',moss='#66685b',brassEdge='#c79656';
  function quarry(x,z,y,w,h,d,c,taper=.923,cut=.163){
    const ring=(f,p)=>oct(y+p*h,.5*w*f,.5*d*f,Math.min(w,d)*cut*f,x,z)
      .map(([a,b,v],j)=>[a+sin(j*7.48+p*w)*w*.031,b,v+cos(8.09*j)*d*.034]);
    loft([ring(.899,0),ring(1,.105),ring(taper,.929),ring(taper*.875,1)],c);
  }
  function aster(o,r,tint){
    const p=j=>add(o,[(j%2?.414:1)*r*sin(PI*j/5),(j%2?.414:1)*r*cos(PI*j/5),0]);
    for(let i=0;i<10;i++){
      face([add(o,[0,0,r*.18]),p(i),p(i+1)],tint);
      face([add(o,[0,0,-r*.18]),p(i+1),p(i)],tint);
    }
  }
  function paving(w,d,h,c=grey){
    const floor=Math.min(-.118,...sides.flatMap(k=>sides.map(j=>grade(w*.495*j,d*.495*k)-.094)));
    block(0,(floor+h)/2,0,w,h-floor,d,c);
  }

  // Local tailoring units run from the pelvis to the crown in roughly
  // 3.6 head lengths. The hips, knees and hands are posed per sculpture.
  function sitter(o,s,ink,dark,bend,lean,stout=1,hem=-.5,lapel=true){
    const p=(a,b,v)=>add(o,[a*s,b*s,v*s]);
    const l=(a,b,v)=>p(a+bend*b/3,b,v+lean*b/3);
    const ring=(b,w,d,z=0)=>[o[1]+b*s,w*s*stout,d*s*stout,l(0,b,0)[0],l(0,b,z)[2]];
    profiles([ring(hem,.844-hem*.078,.585-hem*.069,-.065),ring(.13,.821,.584),ring(.799,.748,.511),
      ring(1.708,.949,.596),ring(2.101,1.035,.541),ring(2.374,.766,.414),ring(2.536,.409,.302)],ink,19);
    const h=l(0,3.035,.021);
    portrait(h,s,ink,dark);
    if(lapel){
      const a=(x,y,z)=>l(x*stout,y,z*stout);
      face([a(-.381,2.409,.342),a(.38,2.414,.344),a(0,1.181,.621)],dark);
      for(let k of sides){
        plate([a(k*.322,2.467,.349),a(k*.716,2.254,.402),a(k*.46,1.922,.539),a(.058*k,.976,.616)],[0,0,-.058*s],ink,dark);
        joint(a(.126*k,1.168,.607),a(.485*k,1.884,.554),s*.037,ink);
      }
      for(let i=0;i<4;i++)facet(a(.049,.851-.252*i,.554),s*.051,s*.055,s*.06,dark);
    }
    const arm=(k,e,v,width=.354,cuff=true)=>{
      const shoulder=l(.928*k*stout,2.09,0),elbow=p(...e),end=p(...v);
      beam(shoulder,elbow,s*width,ink,s*width*.806,10);
      oval(...shoulder,s*width,s*width*.912,s*width,ink,0,0,10);
      oval(...elbow,s*width*.829,s*width*.828,s*width*.819,ink,0,0,9);
      beam(elbow,end,s*width*.816,ink,s*width*.537,11);
      if(cuff)beam(mix(elbow,end,.774),mix(elbow,end,.883),s*width*.732,dark,s*width*.713,9);
      return end;
    };
    const legs=(left,right,r=.383,col=ink)=>{
      for(const [k,knee,ank] of [[-1,...left],[1,...right]])trousers(p(.386*k,0,0),p(...knee),p(...ank),s*r,col,dark);
    };
    return {p,l,h,arm,legs};
  }
  function cap(o,s,c,d,tilt=0){
    const [x,y,z]=o;
    oval(x,y+.289*s,z,s*.49,s*.146,s*.508,c,tilt,.035,11);
    oval(x,y+.187*s,z+.291*s,s*.385,s*.047,s*.382,d,tilt,.085,10);
    beam([x,y+.223*s,z],[x,y+.311*s,z],s*.436,d,s*.461,14);
  }
  function moustache(h,s,c){
    for(let k of sides)beam(add(h,[0,-s*.224,s*.434]),add(h,[s*.251*k,-s*.29,s*.356]),s*.068,c,s*.033,8);
  }
  switch(id){

    case 'fjord-436763190':{
      // The paving continues through the shadow beneath the higher end.
      const yaw=-.287;
      frame(0,0,yaw);
      bed(0,0,9.07,2.23,.084,slate);
      bed(-3.2,0,.637,2.36,.642,'#868580');
      bed(3.99,0,.693,2.07,.139,bluestone);
      const height=a=>.373-.061*a,point=(a,b,d)=>[a,height(a)+b,d];
      const colors=['#294b91','#34558d','#2e548f','#274785','#284b8f','#2b4c8d'];
      prism(rect(.37,8.97,2.11).map(([a,y,b])=>point(a,-.213,b)),rect(.37,8.97,2.11).map(([a,y,b])=>point(a,.481,b)),'#143367');
      for(let i=0;i<9;i++)for(let j=0;j<2;j++){
        const a=i-4,d=(j-.5)*1.08,ring=y=>rect(y,.997,1.076,a,d).map(([x,h,z])=>point(x,h,z));
        prism(ring(-.211),ring(.49),colors[Math.floor(random()*6)]);
        for(let k=0;k<7;k++){
          const x=a+random()*.66-.33,z=d+random()*.73-.36;
          face([point(x,.491,z),point(x+.118,.491,z+.036),point(x+.163,.491,z-.007)],k%2?'#47629a':'#1b427e');
        }
      }
      // Feet follow the same inclined plane as the blue facing tiles.
      if(store){
        const cx=x+offset.x,cz=z+offset.z,cy=base+offset.y,c=cos(yaw),s=sin(yaw);
        const sampleTop=(u,v)=>cy+height((u-cx)*c-(v-cz)*s)+.49;
        store.add(solidBox(cx,cz,4.5,1.08,yaw,-Infinity,cy+height(-4.5)+.49,'thing',{fixed:true,sampleTop}));
      }
      break;
    }

    case 'fjord-394226457':{
      const t=-.467;
      frame(0,0,t);
      bed(0,0,4.62,4.62,.384,bluestone);
      const courses=[[.384,4.54,4.54,.185,grey],[.569,4.23,4.23,.463,gneiss],[1.032,4.43,4.43,.152,lightStone],
        [1.184,3.38,3.38,3.313,'#9f998f'],[4.497,4.02,4.02,.228,ash],[4.725,4.32,4.32,.143,lightStone],
        [4.868,4.02,4.02,1.884,oxide],[6.752,4.23,4.23,.128,slate],[6.88,4.09,4.09,.12,gneiss]];
      pedestal(courses);
      for(const [y,w,d,h] of courses)contact(0,0,w,d,y+h,0,y);
      const gestures=[
        [-.164,.576,.102,-.089,.923,.142],[-.168,.479,.064,-.121,.443,.121],[-.233,.707,.083,-.231,.794,.061],
        [-.193,.639,.106,-.017,.655,.119],[-.174,.556,.069,.014,.528,.103],[-.217,.652,.049,-.28,.592,.17]];
      for(let m=0;m<4;m++){
        side(t,m*PI/2);
        for(let j=1;j<6;j++)block(0,1.19+j*.548,0,3.395,.015,3.395,slate);
        for(let j=0;j<3;j++){
          const a=(j-1)*1.285,h=2.48+.064*sin(m*7+j*4),g=gestures[(m*3+j+2)%6],b=gestures[(m*2+4+j)%6];
          const k=(m+j)%2?1:-1;
          block(a,1.252,1.958,1.101,.158,.89,oxide);
          crowd([a,1.327,1.995],h,green,oxide,[[-.11,.015+.063*k],[.094,.019-.039*k]],
            [g,b.map((n,i)=>i%3===0?-n:n)],m>0);
          const y=1.327+.905*h;
          oval(a,y,2.094,.154,.206,.168,green,0,0,7);
          for(let v of sides)chip([a+.014*v,y+.03,2.27],[a+.113*v,y+.048,2.226],.018,oxide);
          if(m===0){
            chip([a,y-.088,2.185],[a,y-.377,2.245],.162,oxide,.036);
            if(j===0)beam([a-.198,2.56,2.398],[a-.198,2.56,2.511],.484,bright,.475,14);
            if(j===2)chip([a+.452,1.32,2.311],[a+.452,4.33,2.289],.039,oxide);
          }else if(m===3){
            for(let v of sides)bar([a+v*.231,3.263,2.148],[a,2.944,2.278],.068,.035,bright);
          }else if(m===2&&j===1)tube(path(21,u=>[a+.347*sin(tau*u),2.543+.347*cos(tau*u),2.39]),.053,oxide,true,5,22);
        }
        for(let k of sides){
          block(1.98*k,5.807,2.025,.073,1.826,.069,bright);
          block(0,5.815+k*.86,2.024,3.95,.068,.069,bright);
        }
        const f=(a,y)=>[a,5.77+y,2.063];
        plate([f(-1.69,-.122),f(1.694,-.181),f(1.244,-.552),f(-1.189,-.542)],[0,0,-.085],green,bright);
        for(let j=0;j<8;j++)facet(f(-1.367+.391*j,-.311),.085,.079,.052,bright);
        if(m===3){
          block(.083,5.762,2.054,1.692,.354,.113,green);
          for(let k of sides)bar(f(k*.433,.063),f(k*.433-.078,.465),.227,.079,bright);
        }else{
          for(let j=0;j<m+1;j++){
            const a=j*.954-m*.477,w=.889-.229*m;
            bar(f(a,-.185),f(a,.744),.058,.079,bright);
            plate([f(a-w,.589),f(a+w,.543),f(a+w*.667,-.031),f(a-w*.832,.043)],[0,0,.059],bright,green);
          }
        }
        for(let i=0;i<15;i++)chip(f(-1.917+i*.251,-.675),f(-1.641+i*.251,-.674-.064*cos(4*i)),.053,bright,.022);
      }
      break;
    }
    case 'fjord-260884087':{
      const t=-2.963;
      frame(0,0,t);
      bed(0,0,2.11,2.11,.189,slate);
      const courses=[[.189,1.934,1.934,.287,gneiss],[.476,1.762,1.762,.209,lightStone],[.685,1.528,1.528,.17,ash],
        [.855,1.388,1.388,1.485,grey],[2.34,1.525,1.525,.134,ash],[2.474,1.714,1.714,.113,dust],[2.587,1.236,1.236,.138,green]];
      pedestal(courses);
      for(const [y,w,d,h] of courses)contact(0,0,w,d,y+h,0,y);
      glyphs('HOLBERG',0,1.889,.701,.156,slate);
      const rail='#739b89';
      for(let m=0;m<4;m++){
        side(t,m*PI/2);
        for(let y of [.195,.688,.859])block(0,y,1.507,3.045,.044,.043,rail);
        for(let i=0;i<12;i++){
          const a=-1.508+i*.2513,u=i%3===0;
          beam([a,grade(a,1.507)-.087,1.507],[a,u?1.034:.829,1.507],u?.034:.019,rail,u?.027:.015,6);
          if(u)facet([a,1.084,1.507],.063,.132,.058,green);
          tube([[a,.442,1.507],[a+.13,.664,1.507],[a+.251,.442,1.507],[a+.129,.198,1.507]],.016,rail,true,4,8);
        }
        contact(0,1.5,3.03,.104,.897);
      }
      frame(0,0,t);
      const s=.321,{p,h,legs,arm}=sitter([0,3.869,0],s,verdi,oxide,-.149,.07,1,-1.265);
      legs([[-.379,-1.87,.298],[-.413,-3.284,.255]],[[.386,-1.913,-.019],[.641,-3.284,-.228]]);
      for(let k of sides){
        beam(p(k*.406,-1.542,k*-.142),p(k*.421,-2.072,k*-.139),.125,green,.093);
        for(let i=0;i<6;i++){
          const a=add(h,[k*(.115+.007*i),.083-.053*i,.022-.011*i]);
          oval(...a,.053,.049,.128,bright,.12*k,.011*i,8);
        }
      }
      swept(h,s,bright);
      for(let i=0;i<5;i++)chip(p(-.089,2.384,.362),p(-.45+.17*i,1.791,.647),.048,bright,.021);
      const handL=arm(-1,[-1.319,.933,.186],[-.848,.606,.791]);
      hand(handL,.222,-1,green,false);
      const handR=arm(1,[1.318,.931,-.308],[.674,.409,-.567]);
      hand(handR,.228,1,green,false);
      beam(handL,[-.507,2.716,.462],.024,oxide,.018);
      oval(...add(handL,[0,.046,0]),.06,.049,.061,bright);
      break;
    }
    case 'fjord-1713219180':{
      const t=1.129;
      frame(0,0,t);
      bed(0,0,1.24,1.16,.153,slate);
      stone(.153,1.137,1.076,1.19,grey,.049);
      plaque(0,.799,.522,.609,.391,low,washed,6);
      block(0,1.407,0,1.101,.135,1.093,oxide);
      // Bound the tapered plinth at mid-width and keep the cap separate.
      contact(0,0,1.088,1.027,1.343,0,.153);
      contact(0,0,1.101,1.093,1.4745,0,1.3395);
      const s=.301,{p,arm,legs,h}=sitter([0,2.562,-.104],s,'#3d453d',low,.064,.189,1.127,-1.214);
      cap(h,s,green,low,-.073);
      legs([[-.566,-1.696,.248],[-.913,-3.329,-.029]],[[.612,-1.729,.389],[.908,-3.329,.125]]);
      for(let k of sides){
        for(let j=0;j<5;j++)facet(p(.387*k,1.324-j*.422,.61),.021,.018,.026,low);
        const end=arm(k,[k*1.264,.933,.541],[k*.976,.759,1.722],.392);
        hand(end,s*.921,k,green,false);
      }
      const c=[0,2.548,.423];
      beam([0,1.439,.337],c,.101,low,.062,10);
      beam(add(c,[0,0,-.128]),add(c,[0,0,.098]),.085,green,.085,12);
      around(8,a=>{beam(c,polar(c,a,.425),.019,green,.012,8);beam(polar(c,a,.374),polar(c,a,.444),.025,oxide,.024,7)});
      tube(path(42,u=>polar(c,tau*u,.365)),.028,green,true,6,42);
      break;
    }

    case 'fjord-2527030634':{
      // Each arc sweeps through 233.5 degrees. Stagger along the
      // normal to keep four open blades visible in every group.
      const t=-1.981;
      for(let j=0;j<3;j++)for(let k=0;k<4;k++){
        const a=t+j*tau/3+(k-1.5)*.045;
        side(0,a,-.073-.146*k);
        const h=1.736+.014*cos(1.6*k+j),mid=PI+(k-1.5)*.121+.14*cos(j*4),sweep=233.5*PI/180;
        const pt=(u,v,w)=>{const angle=mid+(u-.5)*sweep;return [v*cos(angle),h+v*sin(angle),w]};
        const hue=['#753e2b','#8c502f','#9d5935','#7d422c'][k],edge='#ac6b47';
        // Bound each blade in its own frame so walkers can approach the gaps.
        const right=Math.max(pt(0,1.746,0)[0],pt(1,1.746,0)[0]);
        contact((right-1.746)/2,0,right+1.746,.146,h+1.746);
        for(let v of [1.551,1.746])grid(36,1,(u,r)=>pt(u,v,r*.146-.073),hue);
        for(let w of [-.073,.073])grid(36,1,(u,r)=>pt(u,1.551+.195*r,w),w<0?ore:edge);
        for(let u of [0,1])face([pt(u,1.551,-.073),pt(u,1.746,-.073),pt(u,1.746,.073),pt(u,1.551,.073)],hue);
      }
      break;
    }
    case 'fjord-3848205869':{
      frame(0,0,-.328);
      bed(0,0,1.682,1.38,.379,ash);
      // Follow the coat's clipped corners and the narrower stone head above it.
      contact(0,0,1.488,.538,2.494,0,.379);
      contact(-.019,.004,.948,1.096,2.494,0,.379);
      contact(0,.105,.774,.592,3.423,0,2.494);
      glyphs('HENRIK IBSEN',0,.231,.697,.125,soot);
      const c='#96928b',lit='#bcb6a8',d='#67655f';
      loft([oct(.379,.485,.413,.143),oct(1.25,.744,.476,.207,0,-.027),
        oct(1.974,.704,.548,.23,-.019,.004),oct(2.494,.557,.365,.093,.007,.038),oct(2.616,.335,.303,.095,0,.031)],c,[ash,c,d,c]);
      for(let k of sides){
        const v=(a,y,b)=>[a*k,y,b];
        plate([v(.052,.421,.418),v(.714,1.274,.328),v(.612,2.176,.386),v(.026,2.486,.431)],[0,.015,-.224],k<0?gneiss:c,d);
        plate([v(.003,1.218,.554),v(.561,2.071,.448),v(.258,2.518,.472)],[0,0,-.223],lit,c);
        plate([v(.04,1.345,.527),v(.437,2.173,.517),v(.079,1.671,.585)],[0,0,-.06],d,d);
      }
      loft([oct(2.464,.193,.247,.105,0,.163),oct(2.87,.339,.297,.09,0,.13),
        oct(3.243,.387,.296,.084,0,.081),oct(3.423,.267,.198,.135,0,.043)],c);
      for(let k of sides){
        const v=(a,y,b)=>[a*k,y,b];
        for(let j=0;j<5;j++)chip(v(.292,3.169-j*.068,.134),v(.487+.028*j,3.522-j*.198,.037+.047*j),.141,lit,.058);
        chip(v(.314,2.932,.297),v(.195,2.574,.415),.14,lit,.068);
        tube(path(20,u=>polar(v(.186,2.979,.454),tau*u,.146)),.031,d,true,6,20);
        bar(v(.054,3.112,.437),v(.317,3.169,.39),.081,.085,lit);
        facet(v(.177,2.99,.431),.072,.039,.035,soot);
      }
      joint([-.054,3.002,.463],[.054,3.002,.463],.022,d);
      facet([0,2.885,.441],.092,.174,.13,lit);
      bar([-.135,2.701,.442],[.13,2.72,.439],.028,.041,d);
      break;
    }
    case 'fjord-3962005236':{
      frame(0,0,.737);
      bed(0,0,1.161,1.019,.159,gneiss);
      stone(.159,1.047,.967,.711,grey,.061);
      // Approximate the tapered stone at half height and include its bronze cap.
      contact(0,0,1.047-.061,.967-.061,.87,0,.159);
      contact(0,0,.904,.851,.9495,0,.8685);
      glyphs('AMALIE SKRAM',0,.565,.457,.081,soot);
      block(0,.909,0,.904,.081,.851,green);
      const s=.292,{p,l,arm,h}=sitter([0,2.049,-.028],s,verdi,oxide,-.128,-.067,.993,-.81,false);
      folds([0,.961,-.048],.456,1.294,.364,verdi,green,14);
      for(let k of sides){
        shoe([k*.115,.949,k*.102+.037],.697,green);
        oval(...l(.844*k,2.051,-.083),.151,.161,.14,bright,k*.16,0,11);
        tube([l(k*.636,2.318,.305),l(k*.479,1.581,.573),p(.209*k,.757,.617),p(.717*k,.101,.354)],.019,green);
      }
      hand(arm(-1,[-1.167,.865,.457],[-.129,1.664,.709],.334),s*.886,-1,bright);
      hand(arm(1,[1.153,1.106,-.074],[1.038,-.061,.094],.309),s*.931,1,verdi,false);
      swept(h,s,green,-1);
      oval(...add(h,[0,.049,-.137]),.096,.11,.103,green);
      tube([l(-.45,2.432,.316),l(0,2.257,.482),l(.451,2.411,.322)],.024,bright);
      facet(l(0,2.154,.564),.044,.057,.025,green);
      break;
    }
    case 'fjord-2527030644':{
      frame(0,0,-1.991);
      bed(0,0,1.34,1.14,.154,slate);
      contact(0,0,1.21,.82,1.488,0,.154);
      contact(0,0,.94,1.074,1.488,0,.154);
      contact(0,0,.914,.812,1.5915,0,1.4705);
      quarry(0,0,.137,1.269,1.351,1.118,ash,.831,.113);
      block(0,1.531,0,.914,.121,.812,green);
      block(0,.911,.54,.854,.224,.052,grey);
      glyphs('EDVARD GRIEG',0,.911,.572,.077,oxide);
      const s=.241,{p,h,arm,legs}=sitter([0,2.481,-.028],s,verdi,green,.019,-.134,1.044,-.899);
      legs([[-.414,-1.933,.32],[-.437,-3.407,.283]],[[.494,-1.847,-.126],[.581,-3.407,-.316]]);
      hand(arm(-1,[-1.21,.904,.083],[-.36,1.772,.61]),s*.853,-1,bright);
      hand(arm(1,[1.281,1.023,-.127],[.755,.151,.237]),s*.756,1,green,false);
      moustache(h,s,bright);
      for(let k of sides)for(let j=0;j<7;j++){
        const a=j*.457;
        const v=(x,y,z)=>add(h,[s*k*x,s*y,s*z]);
        tube([v(.144,.343,.123),v(.387+.057*sin(a),.511-.36*j/7,.221-.061*j),v(.555+.144*sin(a),.615-.128*j,-.138-.026*j)],s*.104,j%2?bright:verdi,false,5,6);
      }
      for(let k of sides)facet(p(k*.119,2.326,.34),.037,.033,.021,bright);
      break;
    }

    case 'fjord-14266017850':{
      frame(0,0,-1.119);
      const c='#d2b9ac',bronze='#775132',shine='#a87a46';
      for(let k of sides)bed(k*.998,0,.273,.76,.366,'#c7aea2');
      block(0,.405,0,2.96,.157,.8,c);
      contact(0,0,2.956,.795,.484);
      for(let i=0;i<12;i++){
        const v=(i-5.5)*.227;
        for(let j=0;j<3;j++)chip([v+.067*j,.484,-.377+j*.241],[v+.067*(j+1),.484,-.136+.241*j],.0025,i%2?paleRock:salt,.0011);
      }
      for(let j=0;j<10;j++)for(let k of sides){
        const a=(j-4.5)*.284+k*.063,b=.116*sin(3.448*j)+.021*k,angle=.13*sin(j*7.681)+k*.074;
        const col=j%3===0?bronze:darkBronze,r=.858+.104*cos(j*2.41);
        const p=(x,h,z)=>[a+r*x*cos(angle)+z*sin(angle),.481+h,b+z*cos(angle)-x*sin(angle)];
        const high=j===2||j===8?.182:.117+.011*sin(2*j);
        beam(p(0,.021,-.08),p(0,.021,.117),.048,col,.051,8);
        oval(...p(0,.046,.101),.054*r,.041,.069,col,0,.069,8);
        beam(p(0,.051,-.061),p(0,high,-.069),.057,col,.05,8);
        oval(...p(0,high+.003,-.069),.046,.014,.047,shine,0,0,8);
        oval(...p(0,high+.009,-.068),.037,.015,.039,black,0,0,8);
        for(let v=0;v<3;v++)chip(p(-.031,.103-.009*v,.019*v),p(.031,.1-.008*v,.019*v+.006),.005,shine);
      }
      break;
    }
    case 'fjord-416551095':{
      const t=-.464;
      frame(0,0,t);
      bed(0,0,1.547,1.41,.23,ash);
      contact(0,0,.94,.67,4.294,0,.23);
      contact(0,0,.81,.802,4.294,0,.23);
      loft([oct(.227,.529,.441,.082),oct(4.294,.471,.401,.064),oct(4.598,.356,.355,.045)],shade,[ash,grey,shade,lightStone]);
      for(let j=0;j<5;j++)bar([-.351+.171*j,.296,.445],[-.314+.154*j,4.291,.405],.027,.027,gneiss);
      const ribs=[[-1.86,6.068,.263],[-1.571,6.761,-.343],[-.917,7.174,.127],[-.664,7.749,-.021],[.121,8,-.041],[.798,7.531,-.317],[1.139,7.269,.206],[1.834,6.662,-.098],[2.18,5.81,.228]];
      ribs.forEach(([a,h,b],i)=>{
        const root=[.028*(i-4),4.472,.021*(i-4)],lip=[a,h,b];
        const chine=[a*.51+(i<4?-.224:.219),h*.73+1.009,b+.206],sail=[a*.43,4.551+(h-4.551)*.73,b-.253];
        plate([root,chine,lip],[0,0,-.055],i%2?aluminium:steel,cool);
        plate([root,lip,sail],[0,0,-.056],i%2?cool:porcelain,darkSteel);
        joint(root,lip,.022,white);
      });
      tube([[-1.21,5.083,.132],[-1.834,5.316,.537],[.24,6.191,.816],[1.66,6.566,.396],[1.86,5.876,.149]],.038,aluminium);
      for(let k of sides)plate([[0,4.391,-.273],[k*1.345,4.894,-.478],[k*2.018,5.841,-.177],[k*.283,5.151,.268]],[.029,0,-.042],steel,cool);
      break;
    }

    case 'fjord-260880772':{
      frame(0,0,2.484);
      bed(0,0,4.123,2.103,.169,slate);
      for(let j=0;j<3;j++)block(-.121*j,.187+.083*j,0,4.13-.29*j,.087,2.09-.13*j,j%2?charcoal:bluestone);
      // Follow the two steel supports up to the belly, leaving the projecting ends open.
      contact(-1.46,0,.55,1.48,1.24,0,.391);
      contact(-.43,0,.38,1.12,1.04,0,.39);
      contact(-1.12,0,.64,1.27,2.34,0,1.24);
      contact(.09,0,1.08,1.58,2.34,0,1.04);
      // Fold both flanks away from the centre crease. Open negative
      // spaces split the horse's forelegs, neck, rider and swept tail.
      const foil=(a,b,c,tone)=>plate([a,b,c],[.015,-.022,-.043],tone,cool,steel);
      for(let k of sides){
        const v=(a,b,z)=>[a,b,z*k],blade=(a,b,c,d)=>foil(v(...a),v(...b),v(...c),d);
        blade([-3.99,2.951,.142],[-1.042,1.743,.562],[-.591,2.729,.118],steel);
        blade([-3.635,1.649,.515],[-1.236,2.683,.111],[-2.231,2.119,.729],aluminium);
        blade([-1.772,.391,.871],[-.916,2.342,.592],[-.31,2.46,.188],pale);
        blade([-.463,.39,.602],[-.897,1.896,.491],[.832,2.939,.218],cool);
        blade([-1.906,2.487,.466],[1.779,3.543,.373],[.871,2.017,.846],aluminium);
        blade([-1.794,2.451,.508],[-.298,3.491,.014],[1.616,3.242,.662],steel);
        blade([.873,2.021,.819],[2.668,2.542,.781],[1.356,2.901,.516],pale);
        blade([2.669,2.537,.792],[2.343,2.061,.846],[3.787,1.027,.144],cool);
        blade([.933,2.207,.224],[1.554,4.822,.273],[2.369,3.572,.729],steel);
        blade([1.572,4.829,.337],[2.336,3.594,.743],[4.005,3.502,.242],aluminium);
        blade([1.297,4.077,.062],[1.782,5.147,.182],[1.988,4.063,.471],pale);
        blade([-.438,2.342,.211],[-1.061,4.473,.746],[.466,4.142,.235],aluminium);
        blade([-.702,4.37,.409],[.657,5.043,.061],[.616,3.016,.063],cool);
        blade([-.751,4.444,.407],[.942,3.881,.943],[1.576,4.462,.179],porcelain);
        blade([-.377,4.474,.293],[-.783,5.936,.353],[.187,5.336,.108],steel);
        blade([-.585,5.361,.28],[-.066,5.995,.142],[.468,5.042,.204],aluminium);
        blade([-.124,5.065,.132],[.681,5.713,.273],[.001,4.671,.287],pale);
        blade([-.886,2.879,.471],[.749,1.027,.983],[.361,2.568,.144],pale);
      }
      for(let [a,b,w] of [[-1.703,.41,.802],[.231,2.661,.577],[1.622,4.322,.417]])bar([a,b,-w],[a,b,w],.077,.079,cool);
      plaque(0,.257,1.043,1.217,.28,graphite,steel,3);
      break;
    }
    case 'fjord-3973690358':{
      const t=-.409;
      frame(0,0,t);
      for(let j=0;j<3;j++){
        const n=9-2*j;
        for(let i=0;i<n;i++){
          const a=tau*i/n+.29*j,r=1.914-.618*j+.211*sin(i*5);
          const x=r*sin(a),z=r*cos(a),y=j*.811-(j===0?.375:0),h=1.35+random()*.453;
          quarry(x,z,y,1.491,h,1.48,[slate,ash,grey,bluestone][(i+j*3)%4],.776,.122);
          if(!j)post(x,z,.671,h+y);
        }
      }
      post(0,0,1.516,3.27);
      quarry(0,0,2.794,1.979,.534,1.251,gneiss);
      block(0,3.359,0,1.319,.099,.917,oxide);
      glyphs('OLE BULL',0,3.054,.696,.143,green);
      const s=.334,{arm,legs,h,p}=sitter([0,4.641,-.029],s,green,oxide,-.146,.058,.974,-1.22);
      legs([[-.651,-1.797,.362],[-.916,-3.419,.273]],[[.512,-1.734,-.054],[.673,-3.419,-.271]]);
      swept(h,s,verdi);
      curls(h,s,green,11);
      const right=arm(1,[1.946,1.658,.407],[1.58,2.408,1.25]),left=arm(-1,[-1.157,1.417,.47],[-1.72,2.396,1.008]);
      for(let k of sides)hand(k<0?left:right,.217,k,bright,false);
      const v=(u,z=0)=>p(-.276-u,2.604-.057*u,.465+.341*u+z);
      for(let j=0;j<2;j++)oval(...v(.223+.623*j),.145-j*.029,.048,.12-.021*j,verdi,.01,.02,12);
      beam(v(.891),v(2.026),.035,oxide,.019);
      oval(...v(2.032),.041,.035,.033,verdi);
      beam(right,p(-1.405,2.797,.697),.019,bright,.012);
      beam(add(right,[0,-.038,0]),p(-1.394,2.687,.706),.008,patina,.006);
      // The second player is seated in front of the rock shelf.
      turn(t,.007,2.604,-.236);
      // Fossegrimen projects beyond the stone ring.
      contact(0,.074,.96,.596,1.72,0,.14);
      const n=.244;
      const at=torso([0,1.012,-.143],n,green,oxide,-.268,.394,[[-1.546,1.104,.672,-1.734,2.016,.927],[1.249,1.209,.581,1.059,2.283,.995]],true);
      for(let k of sides)stance(at(k*.482,.14,.055),at(k*1.128,-.569,1.493),at(k*1.57,-3.333,1.652),.122,green);
      const crown=at(-1.739,2.776,1.141),tail=at(-1.629,-.089,1.478),staff=at(1.067,2.332,1.001);
      tube([crown,at(-1.062,2.492,1.21),at(.113,2.776,1.05),staff],.033,bright,false,6,17);
      beam(tail,staff,.079,green,.035);
      beam(tail,crown,.045,verdi,.031);
      for(let j=1;j<11;j++){
        const u=j/11;
        const top=mix(crown,staff,u);
        top[1]+=.041*sin(u*tau+PI);
        joint(top,mix(tail,staff,u),.006,'#a2b9ab');
      }
      break;
    }
    case 'fjord-416554897':{
      frame(0,0,-2.555);
      bed(0,0,1.315,1.234,.129,slate);
      pedestal([[.129,1.163,1.161,.221,gneiss],[.35,1.034,1.037,2.035,shade],[2.385,1.087,1.077,.115,grey],[2.5,.9,.9,.115,green]]);
      contact(0,0,1.034,1.037,2.385,0,.35);
      glyphs('ALEXANDER',0,1.961,.523,.116,slate);
      glyphs('KIELLAND',0,1.751,.523,.124,slate);
      const s=.367,{p,h,legs,arm}=sitter([0,3.929,.001],s,green,oxide,.086,.142,1.099,-1.597);
      legs([[-.521,-1.914,.255],[-.637,-3.295,.312]],[[.463,-1.852,-.097],[.48,-3.295,-.315]]);
      const left=arm(-1,[-1.292,.792,.101],[-.019,1.349,.83],.384);
      const right=arm(1,[1.271,.915,.164],[.261,1.453,.811],.394);
      hand(left,.277,-1,verdi,false);hand(right,.273,1,verdi,false);
      beam(p(-.307,.977,.909),p(.649,1.88,.83),.045,green,.049);
      moustache(h,s,bright);
      beard(h,s,verdi,.619);
      const [a,y,b]=h;
      disk(a,b,y+.068,.033,.241,oxide,.244,28);
      disk(a,b,y+.099,.327,.158,green,.169,28);
      disk(a,b,y+.099,.062,.163,oxide,.166,27);
      break;
    }

    case 'fjord-444668358':{
      // Rearing gazelle, with the slender forelegs swept down and away
      // from the hind hooves. The horns return along the arched spine.
      frame(0,0,-.45);
      const c='#524434',d='#332e25',l='#7c6a52';
      bed(0,0,1.24,1.057,.111,bluestone);
      const courses=[[.111,1.086,.88,.743,'#42494c'],[.854,1.121,.921,.066,graphite]];
      pedestal(courses);
      for(const [y,w,d,h] of courses)contact(0,0,w,d,y+h,0,y);
      glyphs('1958',0,.64,.448,.086,ash);
      print([0,.418,.449],.678,gneiss,4);
      const a=[-.397,1.747,-.019],b=[.044,2.416,.005];
      oval(...a,.203,.276,.182,c,-.508,-.029,15);
      beam(a,b,.182,c,.213,16);
      oval(...b,.214,.341,.186,c,-.346,0,15);
      beam([.082,2.532,.006],[.386,2.887,-.027],.164,c,.077,15);
      oval(.461,2.915,-.019,.161,.103,.11,c,.143,0,14);
      beam([.51,2.914,-.017],[.699,2.863,-.009],.084,c,.051,10);
      oval(.702,2.859,0,.036,.048,.057,d,0,0,9);
      tube([[-.532,1.858,-.031],[-.674,2.043,-.016],[-.788,2.047,.011]],.042,d);
      for(let k of sides){
        const v=(x,y,z)=>[x,y,k*z-.021];
        const horn=[v(.423,2.974,.038),v(.268,3.053,.089),v(.081,3.066,.128),v(-.151,2.929,.17),v(-.258,2.941,.182)];
        for(let j=0;j<4;j++)beam(horn[j],horn[j+1],.039-.008*j,l,.032-.009*j,9);
        beam(v(.413,2.973,.06),v(.312,3.088,.209),.047,c,.009,8);
        oval(...v(.531,2.942,.094),.027,.019,.014,d,.181,0,9);
        const haunch=v(-.328,1.726,.126),hock=v(-.649+k*.09,1.398,.168),hoof=v(-.373+k*.096,.97,.182);
        beam(haunch,hock,.102,c,.043,11);
        beam(hock,hoof,.044,c,.023,9);
        chip(hoof,add(hoof,[.045,-.053,0]),.043,d,.026);
        const knee=v(.459+.031*k,2.119,.265),fetlock=v(.538+.123*k,1.764-.063*k,.419);
        beam(v(.059,2.452,.127),knee,.084,c,.04,10);
        beam(knee,fetlock,.041,c,.017,9);
        chip(fetlock,add(fetlock,[.047,-.078,.049*k]),.026,d,.018);
        tube([v(-.424,1.943,.129),v(-.177,2.171,.178),v(-.046,2.465,.152)],.014,l,false,5,8);
      }
      break;
    }
    case 'fjord-459518537':{
      frame(0,0,.283);
      const c='#625743',d='#352f29',e='#81715b';
      bed(0,0,1.208,1.257,.154,slate);
      const courses=[[.154,1.106,1.123,.838,'#8c8987'],[.992,.897,.968,.102,d]];
      pedestal(courses);
      for(const [y,w,d,h] of courses)contact(0,0,w,d,y+h,0,y);
      plaque(0,.543,.565,.761,.554,graphite,aged,6);
      const s=.329,{p,l,h,arm,legs}=sitter([0,2.271,.012],s,c,d,.029,.019,.976,-1.237);
      legs([[-.475,-1.814,.259],[-.527,-3.311,.339]],[[.477,-1.791,-.053],[.637,-3.311,-.341]]);
      for(let k of sides){
        for(let j=0;j<8;j++){
          const w=add(h,[s*k*(.378+.047*sin(4*j)),s*(.37-.178*j),s*(-.131+.125*cos(3*j))]);
          oval(...w,s*.176,s*.186,s*.28,e,k*.08,-.31,9);
        }
        beam(p(.521*k,-1.481,-k*.203),p(.569*k,-3.221,-k*.336),.135,c,.076,9);
        beam(p(.521*k,-1.481,-k*.203),p(.549*k,-1.774,-k*.211),.161,d,.146,9);
        for(let j=0;j<8;j++)facet(p(.416*k,1.495-.294*j,.54),.021,.02,.018,e);
      }
      swept(h,s,e,-1);
      for(let j=0;j<4;j++)facet(p(.014,2.272-.182*j,.519+.053*j),.086,.048,.043,washed);
      plate([l(-.682,2.37,.363),l(-.99,2.227,.297),p(.567,.01,.476),p(.823,.044,.334)],[0,.033,.042],e,d);
      const left=arm(-1,[-1.227,.974,.052],[-1.108,.312,.617]);
      const right=arm(1,[1.179,.967,.182],[.564,.483,.681]);
      hand(left,.221,-1,c,false);hand(right,.226,1,c,false);
      beam(p(.613,.83,.746),p(1.167,-2.976,-.582),.037,d,.021);
      bar(p(.357,.241,.694),p(1.139,.199,.606),.039,.036,e);
      oval(...p(-1.054,-.233,.594),.163,.197,.092,d,.127,.099);
      tube([p(-1.447,-.437,.734),p(-.893,.106,.987),p(-.483,-.539,.812),p(-.984,-.973,.515)],.032,c,true,6,12);
      break;
    }

    case 'fjord-405798564':{
      const t=1.34,c='#544736',d='#342e27',e='#746148';
      frame(0,0,t);
      post(0,0,.803,1.021);
      const a=grade(.214,.29);
      turn(t,.217,.294);
      const horse=mount(a,.753,c,d,0,.171);
      for(let k of sides){
        tube([horse(.074*k,1.104,.855),horse(.163*k,.725,.535),horse(.211*k,.716,.027)],.012,d);
        tube([horse(.073*k,.963,.198),horse(.222*k,.644,.201),horse(.048*k,.505,.235)],.018,d);
      }
      turn(t,.217,-.681);
      const ax=grade(0,0)+.231;
      block(0,ax+.113,0,.644,.077,.649,c);
      joint([-.427,ax,0],[.427,ax,0],.033,d);
      for(let k of sides){
        const rim=u=>[.379*k,ax+.224*cos(u),.224*sin(u)];
        tube(path(24,u=>rim(tau*u)),.024,d,true,6,25);
        around(10,u=>chip([.379*k,ax,0],rim(u),.011,e));
        block(.321*k,ax+.229,0,.044,.218,.654,c);
        block(0,ax+.229,k*.321,.641,.219,.044,e);
        bar([.286*k,ax+.117,.103],[.204*k,a+.476,1.008],.037,.037,d);
      }
      turn(t,.565,-.68,PI/2);
      glyphs('ALT FOR BARNA',0,ax+.235,.006,.056,e);
      turn(t,-.331,.049,-.907);
      const g=grade(0,0),s=.246,{p,arm,legs,h}=sitter([0,g+.914,.002],s,c,d,.044,.174,1.044,-1.101);
      legs([[-.546,-1.905,.122],[-.594,-3.437,.161]],[[.41,-1.828,-.228],[.632,-3.433,-.482]]);
      const l=arm(-1,[-1.285,.998,.181],[-1.161,.064,.459]);
      const r=arm(1,[1.237,1.186,.52],[1.839,.921,1.16]);
      hand(l,.191,-1,e,false);hand(r,.199,1,c,false);
      cap(h,s,e,d,.063);
      for(let k of sides)tube(path(16,u=>polar(add(h,[k*.041,.003,.103]),tau*u,.034)),.004,d,true,4,16);
      bar(add(h,[-.014,.004,.108]),add(h,[.014,.004,.108]),.009,.006,d);
      moustache(h,s,c);
      break;
    }
    case 'fjord-4848986624':{
      frame(0,0,-.939);
      const c='#56483c',d='#332c27',e='#78614b',oak='#54463d';
      // Feet clear the path, as recorded in the preservation survey.
      for(let k of sides){
        const x=k*.397;
        bed(x,-.182,.097,.638,.434,d);
        block(x,.492,-.177,.127,.117,.844,oak);
        bar([x,.456,-.476],[x,.949,-.601],.097,.074,d);
      }
      contact(0,-.163,.94,.901,.941);
      for(let j=0;j<5;j++)block(0,.52,-.416+j*.124,.94,.067,.113,c);
      for(let j=0;j<3;j++)block(0,.654+j*.121,-.517-j*.026,.94,.106,.064,c,0,0,-.149);
      const s=.182;
      const {arm,h,p}=sitter([.011,.634,-.125],s,c,d,-.033,.274,.959,-.344,false);
      swept(h,s,d);
      for(let k of sides){
        oval(...add(h,[k*.069,-.017,-.034]),.034,.069,.052,d,k*.12,0,9);
        tube([add(h,[k*.052,.049,.039]),add(h,[k*.078,.015,.006]),add(h,[k*.062,-.084,.013])],.011,e);
        const knee=[.011+k*.072,.527,.248],foot=[.011+k*.079,.153,.337];
        limb(p(k*.39,-.042,0),knee,foot,.086,c,.442);
        shoe(add(foot,[0,-.053,.02]),.643,d);
        beam(mix(knee,foot,.25),mix(knee,foot,.841),.057,e,.043);
        const f=arm(k,[1.179*k,.775,.876],[1.003*k,.889,1.639],.336,false);
        hand(f,.124,k,c,false);
      }
      loft([rect(.499,.392,.359,.011,.11),rect(.585,.383,.378,.011,.109),rect(.684,.279,.126,.011,-.071)],c);
      for(let j=0;j<8;j++)chip([-.167+.051*j,.512,.294],[-.109+.034*j,.61,.201],.009,d);
      block(.011,.821,.137,.374,.29,.124,d);
      block(.011,.821,.194,.344,.263,.027,c);
      glyphs('CISSI KLEIN',.011,.86,.209,.031,e);
      for(let k of sides)block(.011+k*.117,.779,.212,.014,.135,.009,e);
      tube([[-.055,.962,.136],[-.041,.989,.136],[.064,.989,.136],[.079,.962,.136]],.009,c);
      turn(-.939,.46,-.149,PI/2);
      plaque(0,.338,0,.289,.143,d,aged,5);
      break;
    }
    case 'fjord-8760558597':{
      frame(0,0,-1.385);
      const c='#674e3b',d='#3d3028',e='#8d694e';
      bed(0,0,.819,.664,.128,'#9e6e60');
      const s=.249,{p,l,h,arm}=sitter([0,.963,.009],s,c,d,.139,.377,1.169,-1.79,false);
      for(let k of sides){
        const x=k*.107,z=k*.046;
        beam(p(k*.501,-1.311,.063),[x,.229,z],.079,c,.046);
        boot(k*.189,d,x,.137,z,.856);
        const f=arm(k,[1.355*k,.871,.132],[.137*k,.479+.083*k,.853],.429);
        hand(f,.145,k,e,false);
      }
      for(let j=0;j<4;j++)facet(p(.283,.157-.471*j,.741),.018,.024,.022,d);
      swept(h,s,d,-1);
      oval(...add(h,[0,-.021,-.104]),.076,.061,.057,d);
      for(let k of sides)tube([l(k*.481,2.392,.39),l(k*.383,2.002,.611),l(.009,1.684,.737)],.024,e);
      {
        for(let j=0;j<12;j++){
          const u=tau*j/12;
          chip(p(.929*sin(u),-1.721,.676*cos(u)-.262),p(.684*sin(u),-.238,.553*cos(u)-.023),.011,c,.007);
        }
      }
      break;
    }

    case 'fjord-1832314558':{
      frame(0,0,-.167);
      bed(0,0,1.871,1.568,.209,ash);
      pedestal([[.209,1.657,1.399,.181,shade],[.39,1.516,1.317,.112,gneiss],[.502,1.382,1.18,1.244,grey],
        [1.746,1.514,1.338,.165,ash],[1.911,1.657,1.402,.189,gneiss],[2.1,1.13,1.051,.098,oxide]]);
      plaque(0,1.357,.601,.889,.343,oxide,aged,5);
      plaque(0,.866,.603,.781,.279,oxide,washed,4);
      const s=.35,{p,l,arm,h}=sitter([0,3.496,.007],s,verdi,oxide,-.117,-.044,1.13,-1.267,false);
      for(let k of sides){
        const knee=p(k*.546,-1.957,k*.457+.151),ankle=p(k*.604,-3.34,.379*k-.021);
        beam(p(k*.387,-.754,.056*k),knee,.144,verdi,.098);
        beam(knee,ankle,.121,green,.081);
        beam(knee,add(knee,[0,-.121,0]),.143,verdi,.14);
        boot(.219*k,green,ankle[0],2.209,ankle[2],1.33);
        for(let j=0;j<4;j++)tube([add(h,[.229*k*s,.079,.059-.039*j]),add(h,[.139*k,-.035,.004-.042*j]),p(k*(.456+.148*j),2.163,-.159)],.042,green);
      }
      swept(h,s,green);moustache(h,s,bright);
      const left=arm(-1,[-1.483,1.071,.451],[-1.191,.373,1.053],.289,false);
      const right=arm(1,[1.387,1.063,.174],[.971,.587,.702],.316,false);
      hand(left,.288,-1,verdi,false);hand(right,.279,1,bright,false);
      const tip=p(1.421,-3.419,-.02);
      beam(right,tip,.064,green,.024);
      joint(p(.404,.281,.841),p(1.524,.22,.586),.039,bright);
      beam(right,p(.926,.968,.816),.034,oxide,.047);
      facet(p(.926,.967,.816),.064,.069,.062,bright);
      plate([l(-1.021,2.163,.132),l(-.722,2.383,.343),p(.784,.062,.476),p(.539,-.114,.492)],[0,0,.034],green,oxide);
      grid(20,9,(u,v)=>{
        const angle=PI*(.454+1.087*u);
        return p((.832+.62*v)*sin(angle)-.186*v,2.326-5.366*v+.434*cos(PI*u)*v,(.424+.768*v)*cos(angle)-.519*v+.079*sin(u*12*PI));
      },green);
      for(let j=0;j<9;j++)chip(p(-.886+j*.221,-1.198,.542-.157*Math.abs(4-j)),p(-.739+j*.181,-.068,.494-.113*Math.abs(j-4)),.032,verdi,.014);
      break;
    }
    case 'fjord-3119353070':{
      const t=-.24,c='#655345',d='#41392e',e='#957955';
      frame(0,0,t);
      bed(0,0,.918,1.448,.077,d);
      for(let k of sides)boot(.347*k,c,k*.157,.073,-.483+.086*k,1.014);
      folds([.008,.201,-.423],.327,.803,.278,c,d,12);
      const s=.224,{p,l,arm,h}=sitter([0,.918,-.383],s,c,d,-.166,1.647,1.073,-.625,false);
      // Gather the headscarf into a knot at the nape.
      oval(...add(h,[.005,.051,-.033]),.109,.082,.109,d,0,.095,13);
      for(let k of sides)chip(add(h,[k*.073,.012,-.061]),add(h,[k*.093,-.143,-.134]),.049,c,.017);
      facet(add(h,[0,-.025,-.108]),.06,.056,.05,c);
      const b=.324;
      profiles([[.073,.299,.276,0,b],[.414,.355,.339,0,b],[.785,.308,.289,0,b]],d,22);
      around(19,u=>{const v=(r,y)=>[r*sin(u),y,b+r*cos(u)];bar(v(.29,.11),v(.354,.433),.031,.021,c);bar(v(.354,.433),v(.301,.807),.027,.021,c)});
      for(let y of [.16,.691])disk(0,b,y,.041,.334,c,.334,23);
      block(0,.817,b,.721,.071,.546,c);
      for(let k of sides){
        block(k*.351,.871,b,.043,.125,.549,d);
        block(0,.866,b+.266*k,.723,.111,.036,c);
      }
      for(let j=0;j<8;j++){
        const a=(j%2-.5)*.294,z=.151+.113*Math.floor(j/2);
        oval(a,.877,z,.108,.028,.039,j%2?e:c,0,0,8);
        facet([a-.117,.877,z],.029,.021,.049,c);
        facet([a+.077,.903,z],.011,.009,.011,d);
      }
      hand(arm(-1,[-1.446,.791,1.338],[-.986,.152,2.679],.317),.164,-1,e,false);
      hand(arm(1,[1.09,1.287,1.661],[.174,.386,2.901],.343),.157,1,c,false);
      tube([l(-.677,1.965,.486),l(.004,1.618,.681),l(.757,2.099,.41)],.017,e);
      break;
    }

    case 'fjord-78348':{
      const t=.179,c='#3f564d',d='#303f3b';
      frame(0,0,t);
      const bottom=Math.min(-.21,...path(12,u=>grade(3.09*sin(tau*u),3.09*cos(tau*u))-.15));
      const rows=[
        [bottom,.17,3.172,3.172,ash],[.17,.343,2.919,2.919,gneiss],[.343,.529,2.636,2.636,shade],
        [.529,.791,2.312,2.286,ash],[.791,1.027,1.976,1.959,grey],[1.027,1.19,1.718,1.687,slate],
        [1.19,2.616,1.529,1.493,grey],[2.616,2.748,1.597,1.596,ash],[2.748,2.933,1.526,1.386,gneiss],
        [2.933,3.172,1.238,1.128,slate],[3.172,3.354,1.139,1.038,grey],[3.354,3.474,1.033,1.028,ash],
        [13.414,13.696,.822,.826,ash],[13.696,13.971,.843,1.152,slate],[13.971,14.138,1.182,1.189,ash],
        [14.138,14.217,1.198,1.198,grey],[14.217,14.5,1.171,1.052,d]];
      for(let [a,b,r,w,col] of rows)disk(0,0,a,b-a,r,col,w,40);
      for(let j=0;j<9;j++){
        const y=3.474+j*9.94/9,r=1.028-j*.206/9;
        disk(0,0,y,9.94/9,r,j%3?shade:'#aaa79f',r-.206/9,40);
        disk(0,0,y,.022,r+.005,ash,r+.004,40);
      }
      post(0,0,1.617,14.52);
      // A shallow ring of water sends four runnels out to the hour marks.
      disk(0,0,.531,.011,2.586,pool,2.586,60);
      around(4,u=>{
        side(t,u);
        for(let [h,r] of [[.548,2.519],[.357,2.77],[.182,3.033]])
          block(0,h,r,.109,.017,.296,pool);
        bar([0,.54,2.629],[0,.352,2.656],.108,.02,pool);
        bar([0,.36,2.913],[0,.168,2.934],.108,.02,pool);
      });
      frame(0,0,t);
      const s=.463,{p,h,arm,legs}=sitter([0,16.212,-.048],s,c,d,.024,.023,1.127,-1.31,false);
      legs([[-.424,-1.962,.221],[-.557,-3.36,.271]],[[.517,-1.769,-.214],[.634,-3.36,-.322]],.413);
      for(let k of sides){
        beam(p(.493*k,-1.476,-k*.264),p(k*.587,-3.311,-k*.27),.184,c,.102);
        tube([p(.199*k,3.473,-.287),p(.424*k,3.005,-.209),p(.522*k,2.463,-.228)],.103,green);
        plate([p(k*.386,2.386,-.264),p(k*.99,2.261,-.087),p(k*1.628,-2.831,-.733),p(0,-3.424,-1.01)],[0,0,-.113],green,d);
      }
      disk(h[0],h[2],h[1]+.073,.083,.231,oxide,.234,21);
      disk(h[0],h[2],h[1]+.156,.149,.208,c,.066,21);
      moustache(h,s,verdi);
      const blade=arm(-1,[-1.26,.962,.183],[-1.241,.223,.705],.324);
      const orb=arm(1,[1.739,1.851,.786],[2.601,2.086,1.296],.309);
      for(let k of sides)hand(k<0?blade:orb,s*.79,k,verdi,k>0);
      beam(add(blade,[0,.191,0]),add(blade,[0,-.26,0]),.045,d,.046);
      bar(add(blade,[-.27,-.174,0]),add(blade,[.263,-.174,0]),.047,.063,bright);
      const tip=add(blade,[-.216,-1.733,.116]);
      plate([add(blade,[-.084,-.195,0]),add(blade,[.079,-.195,0]),tip],[0,0,.037],c,bright);
      const globus=add(orb,[.034,.23,.064]);
      oval(...globus,.171,.177,.176,green,0,0,14);
      joint(add(globus,[0,.146,0]),add(globus,[0,.389,0]),.019,bright);
      joint(add(globus,[-.106,.302,0]),add(globus,[.106,.302,0]),.019,bright);
      disk(0,-.048,16.112,.12,.434,d,.423,24);
      head(-.003,14.71,.365,.432,green,d,d,-.617);
      beard([0,14.679,.449],.417,d);
      break;
    }
    case 'fjord-1082847139':{
      frame(0,0,.225);
      const c='#464c40',d='#302f29',e='#686b59';
      bed(0,0,1.816,1.676,.207,slate);
      stone(.207,1.666,1.531,2.244,grey,.144);
      block(0,2.563,0,1.573,.225,1.397,ash);
      glyphs('DEN SISTE',0,1.813,.671,.137,soot);
      glyphs('VIKING',0,1.581,.686,.177,soot);
      block(0,2.758,0,1.376,.168,1.119,d);
      const s=.58,{p,h,legs,arm}=sitter([0,4.916,-.083],s,c,d,-.083,.261,1.123,-1.948,false);
      legs([[-.476,-1.829,.331],[-.603,-3.268,.363]],[[.564,-1.812,-.221],[.697,-3.268,-.124]],.436);
      for(let k of sides){
        const f=arm(k,[1.346*k,.833,.332],[k*.602-.127,.439+.287*k,.831],.437);
        hand(f,.39,k,e,false);
        tube([p(k*.541,2.286,.317),p(k*.373,1.914,.617),p(k*.138,.773,.67)],.043,d);
        for(let j=0;j<4;j++)chip(p(k*(.186+j*.226),-1.874,.712-.271*j/4),p(k*(.139+j*.157),.286,.547-.217*j/4),.038,c,.012);
      }
      oval(...add(h,[0,.134,-.053]),.287,.199,.298,c,0,0,16);
      oval(...add(h,[0,.057,-.092]),.427,.079,.515,d,0,-.238,16);
      moustache(h,s,e);
      beard(h,s,c,.727);
      const net=(u,v)=>p(-.779+1.428*u-.409*v,.261+.461*u-1.927*v-.348*sin(PI*u),.831+.247*sin(v*PI)+.087*cos(11*u));
      for(let j=0;j<11;j++)tube(path(9,u=>net(j/10,1.125*u)),.018,d,false,4,9);
      for(let j=0;j<9;j++)tube(path(10,u=>net(1.111*u,j/8)),j===0?.041:.015,j%3?e:d,false,4,10);
      break;
    }
    case 'fjord-2474150994':{
      const t=-1.216,c='#4d493b',d='#2e312b';
      frame(0,0,t);
      bed(0,0,4.435,1.434,.38,grey);
      block(0,.441,0,4.324,.131,1.337,d);
      glyphs('MANGE SKIP OG SJØFOLK KOM ALDRI I HAVN',0,.211,.721,.101,soot);
      for(let k of sides){
        const x=1.921*k;
        disk(x,.253,.501,.073,.2,d,.181,18);
        disk(x,.253,.574,.303,.113,c,.104,16);
        disk(x,.253,.873,.057,.152,d,.156,18);
      }
      turn(t,1.248,-.007,-.227);
      const s=.274,{p,arm,legs,h}=sitter([0,1.528,-.061],s,c,d,.072,.372,1.053,-1.314);
      cap(h,s,c,d);
      legs([[-.436,-1.999,.117],[-.455,-3.421,.256]],[[.596,-1.872,.108],[.616,-3.421,-.31]]);
      const f=arm(1,[1.311,.929,.307],[1.184,-.067,.393],.391);
      hand(f,.197,1,c,false);
      hand(arm(-1,[-1.344,.779,.294],[-.639,.653,.819]),.185,-1,c,false);
      block(.343,1.187,.09,.141,.364,.572,c);
      tube([[.344,1.362,-.027],[.348,1.456,.027],[.348,1.447,.144],[.348,1.344,.176]],.017,d);
      turn(t,.436,.071,.11);
      const q=torso([0,1.476,.051],.249,c,d,-.148,-.123,[[-1.178,.894,.368,-1.386,-.169,.639],[1.138,1.016,-.083,1.047,.061,-.348]],true);
      for(let k of sides)stance(q(.382*k,0,0),q(k*.548,-1.989,.034-.218*k),q(k*.632,-3.887,-k*.497),.098,c);
      break;
    }

    case 'fjord-7273111185':{
      const t=-2.089,c='#554235',d='#392d24',e='#83624c';
      frame(0,0,t);
      bed(-.258,0,1.168,1.733,.842,bluestone);
      block(-.258,.916,0,1.241,.164,1.779,'#66686b');
      bed(.832,-.261,.826,.434,1.347,'#686868');
      glyphs('GUNNERSIDE',.832,1.208,-.036,.077,ice);
      print([.832,.964,-.036],.618,salt,8);
      glyphs('FIELDFARE',.832,.681,-.036,.073,ice);
      print([.832,.471,-.036],.618,salt,6);
      glyphs('JOACHIM',-.258,.637,.874,.106,shade);
      glyphs('RØNNEBERG',-.258,.486,.874,.119,salt);
      print([-.258,.268,.876],.695,shade,3);
      turn(t,-.254,0,-.211);
      quarry(.011,.188,.987,.908,.406,1.199,c,.642,.149);
      quarry(-.056,-.422,.991,.677,.155,.638,d);
      const s=.291,{p,l,arm,h}=sitter([0,2.207,-.006],s,c,d,.138,.729,1.068,-.754);
      const knee=p(-.53,-1.083,1.579),back=p(.513,-1.821,-.397);
      trousers(p(-.421,-.281,.006),knee,[-.168,1.462,.39],.126,c,d);
      trousers(p(.369,-.321,-.179),back,[.154,1.179,-.702],.123,c,d);
      boot(-.287,d,-.16,1.377,.382,1.117);
      boot(.147,d,.154,1.103,-.722,1.068);
      oval(...add(h,[-.014,.082,-.006]),.159,.058,.157,d,-.247,.067);
      facet(add(h,[.04,.086,.121]),.022,.026,.014,e);
      const end=arm(1,[1.22,1.312,1.002],[.924,2.087,1.288],.371);
      hand(end,.224,1,e,false);
      hand(arm(-1,[-1.378,1.227,-.459],[-1.26,.284,.147],.381),.221,-1,c,false);
      block(...l(0,1.345,-.879),.567,.734,.298,d,0,0,.204);
      oval(...l(.018,2.337,-.956),.345,.104,.118,c);
      for(let k of sides){
        tube([l(.63*k,.463,-1.279),l(.63*k,2.344,-1.146),l(.61*k,2.484,.057),l(.59*k,1.618,.646),l(.789*k,.527,.29)],.025,e);
        block(...p(k*.699,.067,.472),.129,.147,.099,d);
        block(...l(k*.57,1.449,.54),.114,.122,.051,bronzeLight,0,0,.214);
        chip(p(.284*k,.161,-.59),p(.314*k,1.66,-.727),.017,e);
      }
      break;
    }
    case 'fjord-8712485301':{
      const t=-.032,c='#45524a',d='#303e35';
      frame(0,0,t);
      const bottom=Math.min(-.153,...path(10,u=>grade(1.22*sin(tau*u),1.22*cos(tau*u))-.14));
      disk(0,0,bottom,.145-bottom,1.28,slate,1.28,43);
      disk(0,0,.145,.143,1.018,grey,.949,40);
      disk(0,0,.288,.25,.741,ash,.637,36);
      disk(0,0,.538,2.121,.597,'#878987',.54,36);
      disk(0,0,2.659,.116,.631,slate,.631,36);
      disk(0,0,2.775,.114,.583,d,.551,32);
      post(0,0,.689,2.912);
      plaque(0,1.674,.582,.499,.568,oxide,shade,7);
      // Fold the two plates together into the narrow prow.
      for(let k of sides){
        plate([[-.373,2.825,.293*k],[.229,2.724,.083*k],[.963,3.192,.002*k],
          [-.757,3.054,.361*k]],[0,.059,-.042*k],c,d);
        joint([-.742,3.072,.355*k],[.961,3.209,0],.029,verdi);
      }
      turn(t,0,0,1.19);
      const s=.282,{p,h,arm}=sitter([0,4.136,-.011],s,c,d,-.072,.515,.948,-.882,false);
      stance(p(-.443,.043,.027),p(-.514,-1.479,1.741),[-.071,3.182,.532],.126,c);
      stance(p(.436,-.012,-.045),p(.452,-1.926,-.614),[.081,3.089,-.519],.129,c);
      swept(h,s,green);
      const v=arm(1,[1.347,2.581,1.099],[1.263,3.127,2.114],.276,false);
      hand(v,.199,1,bright);
      hand(arm(-1,[-1.548,1.073,-.483],[-1.657,.952,-1.737],.297,false),.194,-1,green,false);
      plate([p(-.302,2.347,-.107),p(-.726,2.189,-.26),p(-1.106,.596,-2.254),p(-.617,-.267,-1.882)],[.124,0,-.017],green,d);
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
  reliefFinish(finish);
  const mesh=new T.Mesh(geometry,finish);
  geometry.addEventListener('dispose',()=>finish.dispose());
  mesh.name=work.name;
  mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}
