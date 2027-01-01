import * as T from 'three';
import {carvedStone as sculpture,reliefFinish} from './carvedStone.js';

// Sculptural studies in World metres. See flandersArt for artwork, artist,
// material and location sources. Relief and fine detail are interpretive.
// Each model remains local to its own loaded cell.
const tau=2*Math.PI;
const {cos,sin,PI}=Math;

const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const vec=p=>new T.Vector3(...p);

// One indexed mesh per work. A shared local frame keeps rotated details,
// ground contacts and the world collision shapes on the same axes.
export function flanders({id,x,z,work},ground,{parent},store,offset){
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
    // The brow and bridge sit forward of the eye sockets. Shape the
    // forehead, cheekbones and undercut jaw with one shared surface.
    const levels=[[-.523,.101,.107,.156],[-.448,.239,.266,.126],
      [-.302,.313,.376,.068],[-.174,.354,.399,.026],[-.053,.404,.432,.009],
      [.053,.396,.427,.002],[.223,.403,.418,-.024],[.399,.297,.301,-.041],[.536,.018,.032,-.036]];
    grid(14,8,(u,v)=>{
      const [h,w,d,b]=levels[v*8];
      return p(sin(u*tau)*w,h,d*cos(u*tau)+b);
    },ink);
    beam(p(0,-.306,0),p(0,-.863,0),.201*s,ink,.267*s,9);
    for(const k of sides){
      oval(...p(k*.387,-.063,0),.061*s,.12*s,.081*s,ink,0,tilt,7);
      const q=(a,b,d)=>p(k*a,b,d);
      face([q(.044,.055,.441),q(.14,.104,.446),q(.308,.068,.306),q(.24,.036,.372),q(.103,.034,.444)],shadow);
      face([q(.054,.006,.431),q(.144,.024,.426),q(.244,.005,.365),q(.139,-.024,.419)],stare);
      face([q(.058,-.062,.423),q(.14,-.027,.419),q(.234,-.018,.372),q(.299,-.106,.298),q(.138,-.184,.409)],ink);
      face([q(0,.099,.437),q(.046,.068,.404),q(.075,-.153,.461),q(0,-.177,.558)],ink);
      face([q(0,-.177,.558),q(.075,-.153,.461),q(0,-.216,.451)],shadow);
      face([q(0,-.243,.465),q(.043,-.251,.461),q(.117,-.293,.424),q(0,-.279,.467)],ink);
      face([q(0,-.279,.467),q(.117,-.293,.424),q(.046,-.296,.453),q(0,-.297,.469)],shadow);
      face([q(0,-.297,.469),q(.046,-.296,.453),q(.077,-.338,.423),q(0,-.34,.441)],ink);
    }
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
    oval(...p,s*.571,s*.237,s*.591,col,0,0,8);
    const at=(x,y,z)=>add(p,[s*x,s*y,s*z]);
    for(let j=-1;j<=2;j++){
      const knuckle=at(j*.209,.032,.538);
      chip(at(j*.203,0,.217),knuckle,s*.112,col,s*.097);
      chip(knuckle,at(j*.227,.129,.949-.113*Math.abs(j)),s*.093,col,s*.071);
    }
    chip(at(-.319,.079,.007),at(-.539,.155,.479),s*.154,col,s*.098);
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
    const dict={0:'02 28 86 60',4:'03 35 28',6:'20 06 68 85 53',8:'02 28 86 60 35',Z:'02 26 68',V:'07 72',H:'06 35 28',A:'60 02 28 35',D:'06 01 15 57 76',1:'31 17 68',2:'02 25 53 36 68',3:'02 28 86 45',9:'02 25 53 30 58 86',5:'20 03 35 58 86',7:'02 27',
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
  function wreath(x,h,z,r,c,n=18){
    hoop(x,h,z,r,.094*r,c,0,0,n);
    around(n,a=>{
      const p=(v,r0)=>[x+sin(v)*r0,h+cos(v)*r0,z+.044*r];
      chip(p(a,r*.933),p(a+.208,r*1.19),.088*r,c,.013*r);
    });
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

  function coat(p,h,ink,dark,long=.394,lean=0){
    const level=(u,w,v,d)=>[p[1]+h*u,h*w,h*v,p[0],p[2]+h*d];
    profiles([level(long,.13,.089,-.013),level(.549,.104,.072,0),level(.627,.093,.069,lean*.21),level(.75,.13,.074,lean*.8),level(.801,.113,.054,lean),level(.836,.052,.048,lean)],ink,14,.029);
    lapels(add(p,[0,.695*h,lean*h*.584]),h*.121,ink,dark);
  }
  function curls(p,s,c,count=4){
    for(let i=0;i<count;i++){
      const a=i*tau/count;
      facet(add(p,[s*.417*sin(a),s*(.266+.087*cos(5*a)),s*.421*cos(a)]),s*.143,s*.201,s*.126,c);
    }
  }
  const white='#e8e3d7',tuff='#cbbca4',wash='#b5a58d',iron='#35362e',pool='#548d8c',jet='#b6dfdc',rose='#a36958';
  function waterJet(p,q,lift,r=.023){
    const arc=u=>add(mix(p,q,u),[0,lift*4*u*(1-u),0]);
    grid(8,3,(s,t)=>add(arc(s),[r*cos(t*tau),r*sin(t*tau),0]),jet);
    if(r<.024)return;
    for(let i=0;i<2;i++)grid(13,1,(u,v)=>add(q,radial(tau*u,r*(3.7+5*i+.638*v+.483*sin(tau*3*u)),.008)),jet);
  }
  function basin(t,w,d,y,r=.28,scallop=0,petals=4,c=tuff,n=48){
    frame(0,0,t);
    const at=(u,b,Y)=>{const a=u*tau,l=1+scallop*cos(petals*a);return [sin(a)*(w*l-b),Y,cos(a)*(d*l-b)]};
    const levels=[[-.196,.038],[.1*y,0],[.24*y,.044],[y-.085,.044],[y,0],[y+.085,r*.32],[y+.087,r-.024],[y-.009,r],[y-.133,r]];
    for(let i=1;i<levels.length;i++)grid(n,1,(u,v)=>{const [h,a]=levels[i-1+v];return at(u,a,h)},i===3?wash:c);
    grid(n,1,(u,v)=>v?at(u,r-.031,y-.121):[0,y-.121,0],pool);
    for(let i=0;i<2;i++)grid(n,1,(u,v)=>at(u,r+.092+.183*i+v*.034,y-.114),'#84bcac');
    // A few overlapping elliptical chords, to leave the surrounding
    // pavement passable and fit the long sides of oval basins.
    for(let j=-3;j<=3;j++){
      const a=Math.max(0,(Math.abs(j)-.33)/3.5);
      contact(0,d*j/3.5,1.945*w*Math.sqrt(1-a*a),d/3.45,y+.08);
    }
  }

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
  function putto(a,h,b,s,c,d,k=1){
    const p=(x,y,z)=>[a+k*x*s,h+y*s,b+z*s];
    oval(...p(0,.6,.013),.178*s,.24*s,.145*s,c,-.2*k,0,7);
    oval(...p(.036,.899,.047),.16*s,.175*s,.167*s,c,0,0,8);
    for(let j of sides){
      chip(p(.03+j*.084,.926,.175),p(.03+j*.037,.929,.204),s*.017,d);
      chip(p(.147*j,.691,0),p(.271*j,.695+.171*j,.051),s*.062,c,s*.046);
      chip(p(.267*j,.695+.171*j,.051),p(.287*j,.887+.229*j,.172),s*.047,c,s*.034);
      chip(p(.1*j,.433,.043),p(.136*j,.274,.235),s*.079,c,s*.064);
      chip(p(.136*j,.274,.235),p(.235*j,.034,.17-.111*j),s*.064,c,s*.04);
      facet(p(.134*j,.95,.053),s*.062,s*.086,s*.134,d);
    }
  }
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
  function wheel(p,r,n,c=steel,band=.044){
    hoop(...p,r,band,c,0,0,n*2);
    beam(add(p,[0,0,-.107]),add(p,[0,0,.116]),.166*r,c,.131*r,8);
    around(n,u=>bar(p,polar(p,u,r),band*.493,band*.648,c));
  }
  function boot(v,c,a,h,d,scale=1){
    const p=(u,y)=>[a+u*sin(v),h+y,d+u*cos(v)];
    beam(p(-.048*scale,.052*scale),p(.159*scale,.052*scale),.071*scale,c,.078*scale,9);
    oval(...p(.166*scale,.044*scale),.078*scale,.062*scale,.079*scale,c,0,0,9);
    beam(p(-.023*scale,.063*scale),p(0,.161*scale),.076*scale,c,.071*scale,9);
  }
  function bronzed(x,y,z,w,d,h,c=charcoalBronze){
    block(x,y+h*.462,z,w,h*.924,d,c);
    block(x,y+h*.941,z,w*1.038,h*.118,d*1.051,washed);
  }
  function collar(o,s,c){
    const p=(a,h,d)=>add(o,[s*a,s*h,s*d]);
    for(let k of sides)plate([p(k*.065,.786,.037),p(k*.037,.854,.015),p(k*.02,.791,.071),p(k*.023,.747,.093)],[0,s*.008,.009],c,c);
  }
  const gneiss='#a4a29e',lightStone='#c7c6be',salt='#d8d4cd',soot='#585050';
  function cutStone(w,d,h){
    slab(0,0,w,d,h*.798,gneiss);
    block(0,h*.841,0,w*.973,h*.096,d*.973,grey);
    stone(h*.889,w,d,h*.111,lightStone,.018);
    contact(0,0,w,d,h);
  }
  function arbalest(p,q,w,c){
    bar(p,q,w*.072,w*.086,c);
    const middle=mix(p,q,.867);
    const right=vec(q).sub(vec(p)).normalize().cross(new T.Vector3(0,0,1)).normalize();
    const bow=t=>vec(mix(middle,p,.173*t*t)).addScaledVector(right,t*w*.5).toArray();
    tube(path(17,u=>bow(2.125*u-1)),w*.029,c,false,6,19);
    for(let k of sides)bar(bow(k),mix(p,q,.457),w*.012,w*.012,c);
    chip(mix(p,q,.199),add(mix(p,q,.096),[0,0,.063*w]),.073*w,c,.041*w);
  }
  function ovalShield(p,r,c,d){
    const [x,y,z]=p;
    oval(x,y,z,r*.804,r,r*.153,c,0,0,15);
    tube(path(25,u=>[x+r*.743*sin(tau*u),y+r*.905*cos(tau*u),z+r*.072]),r*.037,d,true,6,25);
    facet(add(p,[0,0,r*.151]),r*.109,r*.112,r*.091,d);
  }
  // Register masonry once at plaza grade. Fit the bottom to all four
  // corners, then keep the joints and sculpture level above it.
  const green='#435c52',oxide='#37493e',bright='#748e7b',bluestone='#686f74',copper='#73563b',low='#322d29',warm='#9a7553';
  function socle(t,w,d,cap,ink=bluestone,band=grey){
    frame(0,0,t);
    slab(0,0,w,d,cap*.113,band);
    trim(cap*.113,w*.455,d*.455,.064,cap*.097,ink);
    stone(cap*.21,w*.834,d*.834,cap*.609,ink,w*.032);
    pedestal([[cap*.819,w*.794,d*.794,cap*.061,band],[cap*.88,w*.845,d*.845,cap*.082,ink],[cap*.962,w*.808,d*.808,cap*.038,band]]);
    contact(0,0,w*.846,d*.846,cap);
  }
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
  function cap(o,s,c,brim=.498){
    const [x,y,z]=o;
    oval(x,y+s*.332,z+s*.041,brim*s,s*.057,s*(brim+.074),c,.073,-.044,15);
    oval(x-.047*s,y+.454*s,z-.054*s,s*.448,s*.144,s*.421,c,.078,0,12);
  }
  function ruff(v,s,c){
    around(13,a=>facet(v(.479*sin(a),2.574+.056*sin(6*a),.478*cos(a)+.103),.185*s,.127*s,.182*s,c));
  }
  function print(o,s,c,n=3){
    const [x,y,z]=o;
    marks(x,y,z,s,s*.322,n,c);
  }
  function sockets(t,h,w,d,depth,ink){
    for(let j=0;j<4;j++){
      side(t,j*PI/2);
      block(0,h,j%2?w/2:d/2,j%2?d*.813:w*.813,depth,.019,ink);
    }
    frame(0,0,t);
  }
  switch(id){

    case 'flanders-4807654967':{
      // Reader under the arch. The books open towards the square.
      const t=1.507,c='#4c685b',d=oxide;
      side(t,0,.4);
      slab(0,0,1.6,1.4,.139,grey);
      stone(.139,1.514,1.335,.232,lightStone,.089);
      pedestal([[.371,1.293,1.124,1.177,shade],[1.548,1.409,1.262,.109,grey],[1.657,1.521,1.309,.143,lightStone]]);
      glyphs('CONSCIENCE',0,1.178,.567,.124,soot);
      print([0,.923,.568],.592,soot);
      contact(0,0,1.421,1.307,1.809);
      contact(0,-.136,.873,.727,3.622);
      block(0,2.373,-.256,.836,.087,.661,d);
      block(0,2.738,-.549,.839,.828,.107,c,0,0,-.055);
      for(const k of sides){
        for(const j of sides)beam([.369*k,1.794,-.247+j*.284],[.343*k,2.369,-.239+.254*j],.043,d,.052,8);
        block(k*.392,2.598,-.226,.071,.068,.658,d);
        beam([k*.389,2.374,.068],[k*.389,2.627,.068],.032,c,.051,8);
        const foot=[.154*k,1.891,.394+.101*k];
        trousers([.143*k,2.48,-.218],[.181*k,2.461,.291],foot,.124,c,d);
      }
      const p=torso([0,2.494,-.233],.329,c,d,.069,.284,[[-1.136,.476,.419,-.779,.846,1.607],[1.066,.526,.604,.733,.547,1.917]],true,false);
      lapels(p(.023,1.552,.207),.336,c,d);
      beard(p(.071,3.04,.289),.339,d,.968);
      for(const k of sides){
        oval(...p(.066+.348*k,3.109,.192),.044,.105,.119,d,0,0,9);
        plate([[0,2.627,.214],[k*.281,2.689,.247],[k*.306,2.632,.512],[0,2.571,.494]],[0,.036,.014],bright,d);
        for(let j=0;j<5;j++)bar([.048*k,2.665-.01*j,.266+.038*j],[.251*k,2.712-.01*j,.282+.038*j],.005,.007,c);
      }
      break;
    }
    case 'flanders-4818536672':{
      const c='#504c41',d='#322f2c';
      frame(0,0,-1.146);
      slab(0,0,.96,1,.091,grey);
      block(0,.401,0,.9,.619,.944,bluestone);
      block(0,.738,0,.783,.061,.866,d);
      contact(0,0,.91,.941,.769);post(0,0,.309,2.913);
      plaque(0,.397,.475,.446,.201,d,bronzeLight,4);
      for(let k of sides){
        const ankle=[.219*k,.828,.19*k];
        trousers([.112*k,1.806,.02],[.173*k,1.372,.029+.132*k],ankle,.113,c,d);
        beam([k*.109,1.755,0],[k*.131,1.498,.01+.089*k],.126,c,.097,10);
      }
      const p=torso([0,1.801,.027],.308,c,d,-.035,.062,[[-1.608,1.051,-.018,-.679,.234,.272],[1.628,1.071,.009,.687,.327,.231]],true,false);
      oval(...p(0,.208,.018),.247,.063,.172,d,0,0,11);
      for(let k of sides){
        beam(p(.934*k,2.079,.059),p(1.244*k,1.613,.043),.118,c,.101,11);
        bar(p(.204*k,2.401,.321),p(.013,1.774,.641),.057,.064,d);
        chip(p(.416*k,3.22,-.061),p(.573*k,2.382,-.413),.063,d,.098);
      }
      oval(...p(-.036,3.352,.071),.147,.091,.144,d,0,.142,13);
      oval(...p(-.047,3.232,.353),.14,.026,.079,bronzeLight,0,.132,11);
      plate([p(-.366,3.313,-.217),p(.381,3.311,-.217),p(.651,2.217,-.614),p(-.692,2.186,-.577)],[0,0,-.032],d,c);
      break;
    }
    case 'flanders-4850774348':{
      frame(0,0,-.575);
      const c='#edeae3',light='#faf6ef',grey='#c4c0bc',shade='#aaa6a0';
      // Lay every individual stone over a double swell, then let the
      // outer courses settle back into the grade of Handschoenmarkt.
      const near=grade(.04,.453);
      const drape=(u,v)=>{
        const x=(u-.5)*2.922,z=-1.063+1.397*v-.109*cos(4.37*u);
        const ridge=Math.pow(Math.max(0,sin(PI*u)),.75)*sin(v*1.793);
        const height=.573*ridge*(.872+.144*cos(12.42*u))+.046*sin(14*u+3*v)*ridge;
        return [x,near*ridge+grade(x,z)*(1-ridge)+height+.029,z];
      };
      for(let j=0;j<7;j++)for(let i=0;i<12;i++){
        const a=j%2?.026:0,edge=u=>Math.min(1,Math.max(0,u));
        const x0=edge(i/12-a+.002),x1=edge((i+1)/12-a-.002),z0=j/7+.003,z1=(j+1)/7-.003;
        const pts=[drape(x0,z0),drape(x1,z0),drape(x1,z1),drape(x0,z1)];
        plate(pts,[0,-.172,0],i%3?c:light,grey);
      }
      // Patrasche's long muzzle rests on his paws, with a folded ear
      // under Nello's cheek and his foreleg encircling the boy.
      const y=near;
      oval(.273,y+.305,.084,.619,.287,.503,c,0,0,18);
      oval(.313,y+.318,.456,.343,.289,.343,c,-.129,0,16);
      oval(.283,y+.212,.716,.237,.151,.237,c,0,.07,14);
      oval(.262,y+.212,.913,.109,.072,.062,grey,0,.085,11);
      for(let k of sides){
        oval(.316+.271*k,y+.293,.466,.136,.217,.119,grey,.27*k,.214,11);
        oval(.249+.272*k,y+.089,.754,.162,.098,.217,c,0,0,11);
        tube([[.31+.071*k,y+.392,.719],[.31+.129*k,y+.381,.724],[.31+.169*k,y+.406,.685]],.009,shade,false,5,6);
        for(let a=-1;a<=1;a++)oval(.263+.26*k+.054*a,y+.083,.91,.039,.054,.072,c,0,0,7);
      }
      oval(-.326,y+.378,.156,.409,.251,.312,c,.206,0,13);
      const skull=[-.125,y+.536,.437];
      portrait(skull,.398,c,grey,.409,.128,true);
      swept(skull,.397,c);curls(skull,.384,light,8);
      limb([-.637,y+.377,.244],[-.705,y+.174,.61],[-.109,y+.186,.754],.117,c,.636);
      palm([-.083,y+.178,.746],.134,c);
      limb([-.076,y+.434,.143],[.267,y+.531,.178],[.583,y+.353,.386],.089,c);
      contact(-.023,-.27,2.309,1.158,y+.427);contact(.046,.509,1.484,.826,y+.648);
      break;
    }
    case 'flanders-905456668':{
      const c='#4f5851',d='#303d36',t=-.059;
      frame(0,0,t);
      loft([oct(-.429,3.25,3.25,1.88),oct(.047,3.25,3.25,1.88),oct(.39,2.249,2.249,1.295)],grey);
      post(0,0,3.033,.336);
      trim(.39,1.86,1.86,.194,.231,bluestone);
      pedestal([[.621,3.236,3.236,.379,grey],[1,2.851,2.851,.227,bluestone],[1.227,2.546,2.546,2.536,bluestone],[3.763,2.836,2.836,.218,grey],[3.981,2.984,2.984,.228,bluestone],[4.209,2.603,2.603,.291,slate]]);
      sockets(t,2.484,2.557,2.557,2.181,marble);
      glyphs('PETRO PAULO',0,3.122,1.297,.172,soot);glyphs('RUBENS',0,2.824,1.297,.229,soot);
      print([0,2.19,1.297],1.328,soot,5);
      contact(0,0,2.951,2.951,4.503);post(0,0,.675,8.441);
      block(0,4.558,0,1.617,.119,1.37,d);
      for(let k of sides){
        const knee=[k*.257,5.498,.084+.196*k],ankle=[.26*k,4.747,.326*k];
        trousers([k*.201,6.418,0],knee,ankle,.203,c,d);
        beam(knee,ankle,.139,d,.109,11);
        beam(mix(knee,ankle,.111),mix(knee,ankle,.29),.166,c,.179,11);
      }
      folds([0,5.911,0],.563,.82,.479,c,d,9);
      const p=torso([0,6.48,-.017],.543,c,d,.083,.049,[[-1.389,1.139,.286,-1.632,.19,.741],[1.308,1.135,-.146,.73,.409,.362]],true,false);
      ruff(p,.536,bright);
      beard(p(.09,3.036,.066),.531,d,.612,.218);
      cap(p(.099,3.043,.069),.537,c,.732);
      folds([.37,4.703,-.289],.443,2.974,.394,d,c,11);
      joint([.513,6.793,.22],[1.022,5.253,-.488],.062,d);
      bar([.297,6.632,.197],[.764,6.765,.273],.059,.061,bright);
      oval(-.46,4.724,.207,.437,.092,.317,c,.15,.096,15);
      for(let n=0;n<3;n++)joint([-.664+.096*n,4.779,.411],[-.457+n*.067,4.848,-.252],.022,d);
      break;
    }

    case 'flanders-738825315':{
      frame(0,0,2.673);
      // A low hollow palm set obliquely across the pedestrian street.
      const c='#bfb9ac',d='#a39e97',t=grade(0,0);
      const palm=(u,v)=>{
        const a=u*2-1,z=1.72*(v-.5),r=.718+.154*cos(a*2.27)+.083*v;
        return [-.562+a*r,t+.213+.187*a*a+.231*sin(v*PI)+.103*sin(2*PI*v),z];
      };
      grid(18,13,palm,c);
      for(const k of sides)for(const side of sides)grid(14,1,(u,v)=>{
        const [x,y,z]=side===1?palm((k+1)/2,u):palm(u,(k+1)/2);
        return [x+v*.016,y*(1-v)+(grade(x,z)-.136)*v,z];
      },d);
      for(const [z,h,length,r] of [[-.588,.771,1.27,.193],[-.181,1.056,1.571,.219],[.247,.938,1.438,.202],[.61,.806,1.134,.177]]){
        const p=[-.196,t+.272,z],a=[length*.41,t+.349,z*.992],b=[length*.808,t+h*.642,z*1.058],q=[length*.817,t+h-.069,z*1.032];
        for(const [m,n,s] of [[p,a,1.16],[a,b,1],[b,q,.84]]){
          beam(m,n,r*s,c,r*s*.88,13);oval(...n,r*s*.944,r*s*.97,r*s*.93,c,0,0,11);
        }
        oval(q[0]+.149,q[1],q[2],.023,.095,.083,shade,0,0,11);
        contact(a[0],z,.778,z<-.5?.31:.394,t+h*.686);
      }
      limb([-.841,t+.343,.612],[-.463,t+.676,.951],[.059,t+.958,.894],.247,c,.674);
      oval(-1.123,t+.268,0,.566,.298,.692,c,0,.033,15);
      for(let j=0;j<2;j++)tube(path(9,v=>add(palm(.328+.264*v,.178+.677*v+.083*j),[0,.003,0])),.009,d,false,5,12);
      contact(-.677,0,1.788,1.762,t+.637);
      break;
    }
    case 'flanders-792295373':{
      frame(0,0,.112);
      slab(0,0,2.166,1.604,.343,grey);
      stone(.343,2.164,1.601,.177,lightStone,.042);
      contact(0,0,2.08,1.517,.52);
      block(0,.554,0,1.982,.067,1.376,oxide);
      glyphs('LANGE WAPPER',0,.236,.813,.113,soot);
      const c='#514d40',d='#332e28';
      for(let k of sides){
        const foot=[.804*k,.686,-.212];
        trousers([.213*k,2.061,-.326],[.584*k,1.39,-.101],foot,.141,c,d);
        boot(.47*k,d,foot[0],.591,foot[2],1.572);
        post(.666*k,-.141,.18,1.732);
      }
      const p=torso([0,2.048,-.344],.42,c,d,-.019,.589,[[-1.873,1.036,-.28,-.757,.223,.278],[1.887,1.125,-.176,.721,.269,.372]],true,false);
      for(let j=-2;j<=2;j++)chip(p(.107*j,2.796,1.024),p(.079*j,2.172,1.317),.054,d,.009);
      cap(p(0,3.052,.591),.39,c,.589);
      oval(...p(.003,1.039,.041),.237,.33,.248,c,0,.107,13);
      for(let j=0;j<6;j++)facet(p(0,.281+.288*j,.514+.042*j),.019,.018,.022,bronzeLight);
      contact(0,-.176,.666,.822,3.501);
      frame(.12,.353,-.597);
      crowd([-.312,.586,-.093],.929,bronzeLight,d,[[-.129,.074],[.116,.094]],[[-.133,.593,.189,-.137,.895,.13],[.221,.719,.049,.239,1.038,.09]],true);
      crowd([.247,.586,.067],.802,c,d,[[-.096,.092],[.139,-.096]],[[-.209,.679,.061,-.269,.588,.186],[.207,.554,.187,.206,.423,.213]],true);
      oval(.418,.885,.242,.084,.107,.079,c,0,0,10);
      beam([.418,.919,.242],[.408,1.018,.241],.055,c,.031);
      hoop(.471,.942,.245,.053,.014,d,0,0,10);
      break;
    }
    case 'flanders-5568694953':{
      const c='#e8e3d8',d='#b3aa97',t=-2.146;
      socle(t,2.15,2.18,2.633,grey,shade);
      block(0,1.266,.889,1.409,1.114,.046,tuff);
      glyphs('JACOB',0,1.543,.916,.133,soot);glyphs('JORDAENS',0,1.338,.916,.157,soot);print([0,1.071,.915],.811,soot,2);
      for(let k of sides){
        const x=k*.159;
        trousers([x,3.815,.019],[x,3.189,.084-.13*k],[x+.049*k,2.718,-.162*k],.131,c,lightStone);
        beam([x,3.614,.041],[x,3.274,.084-.128*k],.161,c,.144,11);
      }
      const p=torso([0,3.844,0],.372,c,d,-.062,.108,[[-1.187,1.062,-.14,-.926,.838,1.121],[1.161,1.252,.089,.651,1.426,1.251]],true);
      ruff(p,.396,c);beard(p(-.071,3.031,.124),.358,cream,.586,.218);
      folds([-.091,2.665,-.298],.468,2.041,.294,c,d,11);
      for(let k of sides)chip(p(.791*k,2.157,-.018),p(.841*k,.349,.086),.142,c,.107);
      oval(...p(.586,1.393,1.366),.266,.052,.187,cream,.283,.416,14);
      for(let j=0;j<3;j++)joint(p(-1.179,.336,1.093),p(-.526+.267*j,1.698,1.373),.014,aged);
      post(0,0,.44,5.123);
      break;
    }
    case 'flanders-1002007279':{
      const t=.258,c='#485e53',d=oxide,v=bright;
      frame(0,0,t);
      // Water falls straight onto the sloping cobbles. The footprint
      // fans to the west, leaving the steps of City Hall open.
      profiles([[-.327,3.253,4.02,-.733],[.296,3.332,3.591,-.714],[.882,2.67,3.003,-.553],[1.643,1.771,2.058,-.125],[2.123,1.198,1.277]],grey,21,.117);
      for(let j=0;j<3;j++)around(17,(a,i)=>{
        const r=3.21-.859*j+.177*sin(8*a);
        const x=r*sin(a)-.681+.264*j,z=r*cos(a)*1.171;
        const w=.634+.121*cos(i),h=.529+.188*sin(i*3);
        facet([x,.421+j*.536,z],w,h,.689,(i+j)%3?ash:shade);
        // The outer facets project past the core. At 19% above the
        // equator the diamond retains 81% of its width and depth.
        if(j===0)post(x,z,.805/Math.hypot(1/w,1/.689),.421+.19*h);
      });
      post(-.586,0,3.183,1.118);post(-.19,0,1.804,2.232);post(0,0,1.167,6.844);
      // Three mermaids brace the ship. Their scaly tails divide and
      // fold back individually over the rocks.
      around(3,(u,i)=>{
        side(t,u,.828);
        const p=torso([0,2.944,.022],.285,c,d,.187,.166,[[-1.28,3.067,-.056,-1.688,4.361,-.343],[1.511,2.883,.063,1.818,4.369,-.266]],false);
        const end=[.286,1.317,1.648];
        beam(p(0,.061,0),[.402,2.192,.65],.184,c,.298,9);
        beam([.402,2.192,.65],end,.307,c,.102,9);
        for(let k of sides)chip(end,[.316+k*.482,1.48,2.046],.154,c,.018);
        for(let j=0;j<7;j++)chip([.121+j*.024,1.624+j*.081,1.664-j*.086],[.576,1.619+j*.081,1.611-j*.081],.056,v,.019);
        side(t,u+.672,2.593);
        oval(0,1.249,.079,.514,.288,.662,c,0,.227,9);
        beam([0,1.248,.3],[0,1.767,.596],.174,c,.129,8);
        oval(0,1.737,.723,.177,.134,.212,d,0,.115,9);
        for(let k of sides)chip([k*.273,1.269,.206],[k*.641,1.095,.567],.124,c,.043);
        waterJet([0,1.733,.883],[0,.086,1.639],.153,.036);
      });
      frame(0,0,t);
      oval(-1.349,1.141,2.466,.981,.41,.437,c,.136,0,13);
      for(let k of sides)limb([-1.957,1.059,2.491+.196*k],[-2.647,.69,2.788+.221*k],[-3.052,.299,2.089+.276*k],.171,c);
      profiles([[4.121,.919,.827],[4.293,1.351,.929],[4.627,1.612,1.036],[4.742,1.636,1.062]],c,19,.036);
      for(let k of sides)chip([k*1.311,4.378,.052],[k*1.994,5.241,.051],.181,d,.074);
      profiles([[4.722,1.127,.996],[5.188,.991,.841],[5.398,.768,.769]],oxide,11,.147);
      block(0,5.712,0,1.478,.806,.838,c);
      for(let j=-1;j<=1;j++){
        const x=j*.711,y=j?6.302:6.641;
        disk(x,.056,5.248,y-5.248,.296,c,.239,10);
        disk(x,.056,y,.116,.289,v,.306,10);
        around(6,a=>block(x+.244*sin(a),y+.19,.05+.244*cos(a),.141,.188,.122,c,a));
        block(x,y-.357,.303,.117,.232,.029,d);
      }
      const p=torso([0,8.335,0],.476,c,d,.584,.089,[[-2.046,2.311,.127,-3.139,3.694,.163],[2.348,1.846,.407,3.683,1.921,1.022]],true);
      stance(p(-.264,.054,0),[-.367,7.589,.179],[.023,6.815,.055],.191,c);
      stance(p(.282,.029,.027),[.664,7.863,-.211],[1.145,8.207,-.729],.179,c);
      const handAt=p(-3.173,3.796,.159);
      oval(...handAt,.171,.235,.078,c,.584,0,9);
      for(let j=-2;j<=2;j++)chip(add(handAt,[j*.066,.114,0]),add(handAt,[j*.086-.156,.437-.044*Math.abs(j),-.061]),.042,c,.021);
      break;
    }

    case 'flanders-5132495098':{
      // Interwoven tracery. Alternating planes keep a clear view through
      // the windows, including when the visitor walks around the column.
      const t=.101,r=.081;
      frame(0,0,t);
      bed(0,0,.754,.667,.086,bluestone);
      const rise=(20-.164)/13;
      for(let j=0;j<13;j++){
        const y=.082+j*rise,rot=t+j*PI/2;
        frame(0,0,rot);
        const w=[.489,.437,.524,.463][j%4],h=rise+(j===12?0:.294);
        // Separate rounded sills from the two springing arches.
        const profile=[[-w*.769,.034],[-w,.224],[-w,h*.636],[-w*.884,h*.789],[-w*.532,h*.901],[0,h],[w*.532,h*.901],[w*.884,h*.789],[w,h*.636],[w,.224],[w*.769,.034],[0,0]];
        const pts=profile.map(([x,z])=>[x,y+z,0]);
        tube(pts,r,j%2?'#d2a23d':'#e3b64e',true,8,28);
        tube(pts.map(([x,z])=>[x,z+.021,.072]),.012,gilt,true,5,26);
        for(let k of sides){
          chip([k*w,y+.418,0],[k*w,y+.341,0],.113,honey,.096);
          chip([k*w,y+h*.62,0],[k*w,y+h*.696,0],.092,gilt,.111);
        }
      }
      frame(0,0,t);
      post(0,0,.523,20);
      break;
    }
    case 'flanders-5132495097':{
      const t=.316;
      frame(0,0,t);
      bed(0,0,.594,.561,.037,bluestone);
      block(0,9.5,0,.032,19,.368,cool);
      for(let k of sides){
        block(0,9.5,k*.187,.408,19,.036,k<0?slate:aluminium);
        block(.196*k,9.5,.206,.014,18.996,.006,white);
        for(let j of sides)block(k*.036,9.5,j*.153,.047,19,.031,steel,0,0,0);
      }
      // A cool burnished face catches the sky, warmer along the foot.
      const cols=['#756d5e','#b6afa0','#c3c7be','#879ba8','#bfccd2','#d8dfdf','#a1bdcd','#94b4cd'];
      const levels=[0,.326,1.617,1.754,2.715,5.132,8.684,14.283,19];
      for(let j=0;j<8;j++){
        const y=levels[j],z=levels[j+1];
        face([[-.187,y,.206],[.187,y,.206],[.187,z,.206],[-.187,z,.206]],cols[j]);
      }
      block(-.141,9.5,.209,.017,19,.003,pale);
      contact(0,0,.417,.415,19);
      break;
    }
    case 'flanders-659353169':{
      frame();
      const c='#476058',d='#31473f';
      basin(0,1.634,1.634,.253,.176,0,4,bluestone,36);
      post(0,0,1.634,.333);
      profiles([[.129,.819,.819],[.248,.844,.844],[.313,.698,.698],[.412,.608,.608],[1.211,.614,.614],[1.342,.753,.753],[1.477,1.042,1.042],[1.611,1.064,1.064]],grey,30);
      disk(0,0,1.61,.014,.926,pool,.926,35);
      post(0,0,1.057,1.633);
      around(5,u=>{
        side(0,u,.776);
        // Knees turned in to the water. Neck and shoulders fold
        // forward so the five heads appear to study their reflections.
        for(let k of sides){
          const hip=[.074*k,2.098,.057],knee=[.082*k,1.699,-.086],ankle=[.091*k,1.694,.238];
          beam(hip,knee,.089,c,.067,8);
          oval(...knee,.068,.083,.079,c,0,0,7);
          beam(knee,ankle,.076,c,.052,8);
          chip(ankle,[.099*k,1.629,.321],.061,c,.023);
          const elbow=[.169*k,2.296,-.093];
          chip([.167*k,2.561,-.104],elbow,.061,c,.048);
          chip(elbow,[-.121*k,2.492-.039*k,-.227],.055,c,.031);
        }
        profiles([[2.002,.144,.102,0,.043],[2.196,.117,.086,0,.017],[2.448,.171,.104,0,-.068],[2.581,.173,.105,0,-.119],[2.629,.081,.073,0,-.156]],c,9);
        beam([0,2.583,-.09],[0,2.721,-.184],.073,c,.06,8);
        oval(0,2.743,-.196,.107,.157,.126,c,0,-.514,10);
        facet([0,2.674,-.31],.021,.041,.032,d);
        post(0,0,.199,2.891);
      });
      break;
    }
    case 'flanders-6370992101':{
      const t=.733,c='#454a41',d='#312f2b';
      frame(0,0,t);
      slab(0,0,1.157,1.009,.129,slate);
      stone(.129,1.078,.954,.168,grey,.065);
      pedestal([[.297,.869,.806,.142,shade],[.439,.66,.598,.923,bluestone],[1.362,.744,.711,.094,grey],[1.456,.804,.739,.069,shade]]);
      for(let k of sides){
        block(.338*k,.914,0,.067,.944,.674,grey);
        for(let j=0;j<2;j++){
          const x=(.126+.123*j)*k,y=.846+.214*j;
          oval(x,y,.311,.072,.088,.035,shade,0,0,10);
          for(let m of sides)facet([x+m*.027,y+.011,.348],.019,.022,.011,soot);
          chip([x-.033,y-.036,.349],[x+.033,y-.037,.349],.013,soot);
        }
        bar([0,1.291,.318],[.102*k,.825,.318],.024,.023,lightStone);
      }
      oval(.022,1.091,.349,.091,.068,.019,lightStone,.36,0,10);
      glyphs('ENSOR',0,.706,.319,.084,marble);
      print([0,.561,.314],.457,marble,1);
      chip([-.261,.333,.428],[.081,.347,.421],.059,slate,.022);
      for(let k of sides)chip([.051,.347,.421],[.258,.356+.058*k,.423],.023,slate,.051);
      profiles([[1.523,.243,.179],[1.633,.342,.192],[1.771,.314,.174],[1.877,.152,.127]],c,19);
      const p=[.007,2.181,.061];
      portrait(p,.389,c,d,.397);
      swept(p,.383,c);beard(p,.402,grey,.809,.308);
      for(let k of sides){
        plate([[.119*k,1.923,.086],[.309*k,1.768,.106],[.179*k,1.748,.157],[.204*k,1.719,.153],[.024*k,1.583,.193]],[0,0,.021],c,d);
        chip([.017*k,2.092,.233],[.143*k,2.067,.219],.03,oxide,.015);
      }
      contact(0,0,.775,.692,1.637);post(0,0,.254,2.399);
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
