import * as T from 'three';
import {carvedStone as sculpture,reliefFinish} from './carvedStone.js';

// Sculptural studies in World metres. See vlaamsArt for artwork, artist,
// material and location sources. Relief and fine detail are interpretive.
// Each model remains local to its own loaded cell.
const tau=2*Math.PI;
const {cos,sin,PI}=Math;

const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const vec=p=>new T.Vector3(...p);

// One indexed mesh per work. A shared local frame keeps rotated details,
// ground contacts and the world collision shapes on the same axes.
export function vlaams({id,x,z,work},ground,{parent},store,offset){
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

    case 'vlaams-506206326':{
      // Four seated personifications above the two ranks of guild shields.
      const t=-.279,c=green,d=oxide,l=verdi;
      frame(0,0,t);
      slab(0,0,5.24,5.24,.21,bluestone);
      stone(.21,4.94,4.94,.347,lightStone,.178);
      trim(.557,2.264,2.264,.34,.354,cream);
      trim(.911,2.103,2.103,.357,.936,lightStone);
      trim(1.847,2.224,2.224,.354,.155,marble);
      trim(2.002,2.201,2.201,.364,.169,cream);
      stone(2.171,3.024,3.024,2.884,cream,.103);
      stone(5.055,2.966,2.966,.492,marble,-.145);
      pedestal([[5.547,3.344,3.344,.196,shade],[5.743,3.511,3.511,.204,cream],[5.947,2.926,2.926,.289,lightStone],[6.236,2.754,2.754,.139,marble],[6.375,2.376,2.376,.102,d]]);
      // Stone shoulder and the four straight faces of the chamfered ledge.
      contact(0,0,4.584,4.584,.557);
      contact(0,0,4.528,3.848,.911);
      contact(0,0,3.848,4.528,.911);
      contact(0,0,4.361,4.361,2.178);contact(0,0,2.9,2.9,6.474);
      for(let i=0;i<4;i++){
        side(t,i*PI/2);
        for(let j=0;j<13;j++){
          const top=j<7,x=((j%7)-(top?3:2.5))*.47,y=top?1.591:1.162;
          plate([[x-.178,y+.168,2.106],[x+.178,y+.168,2.106],[x+.134,y-.099,2.11],[x,y-.194,2.12],[x-.134,y-.099,2.11]],[0,0,.042],i%2?shade:aged,grey);
          bar([x-.063,y+.104,2.157],[x+.069,y-.067,2.153],.056,.02,cream);
        }
        if(i){
          block(0,3.584,1.458,1.914,1.42,.144,aged);
          for(let j=-3;j<=3;j++){
            const a=j*.248,h=3.962+.101*cos(j*1.734);
            facet([a,h,1.57],.095,.128,.063,cream);
            chip([a,2.915,1.565],[a+.032,h-.105,1.566],.143,cream,.102);
            chip([a,h-.169,1.62],[a+.239,h-.253+.08*j,1.64],.06,cream,.036);
          }
        }else{
          glyphs('JACOB',0,4.23,1.452,.214,bronzeLight);
          glyphs('VAN ARTEVELDE',0,3.912,1.463,.178,bronzeLight);
          wreath(0,3.139,1.537,.357,honey);
        }
        side(t,PI/4+i*PI/2,2.174);
        block(0,2.524,0,.87,.739,.72,marble);
        folds([0,2.151,.326],.489,1.006,.407,cream,shade,6);
        const a=torso([0,2.962,.009],.334,marble,aged,.13*cos(i*PI),-.087,[[-1.21,.647,.206,-.66,.45,1.069],[1.242,.737,.236,.518,.23,1.217]],false,false);
        cap(a(.13*cos(i*PI),3.029,-.069),.32,cream,.429);
        tube([a(-.909,2.11,0),a(-.16,1.444,.689),a(.882,2.121,.016)],.072,cream,false,6,9);
      }
      frame(0,0,t);
      for(let k of sides){
        const f=[.401*k,6.476,.226*k];
        stance([k*.239,8.704,.021],[k*.389,7.641,.236+.182*k],f,.33,c);
        boot(.212*k,d,...f,2.14);
      }
      folds([-.068,7.861,-.136],.703,1.103,.51,c,d,9);
      const a=torso([-.062,8.732,-.038],.621,c,d,-.073,.013,[[-2.152,2.32,.478,-3.595,2.815,1.213],[1.24,.754,.02,.977,.143,.634]],false);
      const h=a(-3.595,2.815,1.213);
      for(let j=0;j<4;j++)chip(add(h,[0,.011*j,.057*j-.064]),add(h,[-.309+.024*Math.abs(j-1),.096,.057*j+.042]),.039,c,.026);
      beard(a(-.073,3.033,.024),.624,d,.712);
      profiles([[6.484,.771,.243,.316,-.568],[7.811,.74,.321,.244,-.457],[9.489,.672,.35,.099,-.3],[10.141,.632,.32,-.047,-.134]],c,24,.076);
      for(let i=0;i<5;i++)chip([.082+.18*i,6.501,-.353],[.051+.102*i,9.839,-.065],.094,i===1?d:c,.041);
      tube([a(-1.016,2.173,.007),a(-.719,1.669,.824),a(.683,1.869,.758),a(.9,2.227,.129)],.105,l,false,6,14);
      disk(-.071,-.031,9.004,.117,.497,d,.481,20);
      facet(a(.082,.502,.779),.124,.09,.046,l);
      const sword=a(.977,.143,.634);
      beam(sword,add(sword,[.256,-2.136,.045]),.078,d,.048,8);
      joint(sword,add(sword,[-.019,.149,0]),.062,l);
      joint(add(sword,[-.311,-.177,0]),add(sword,[.309,-.193,0]),.06,c);
      break;
    }
    case 'vlaams-501209471':{
      // Concentric stairs, with two trains of worshippers ascending them.
      const t=.239,c='#466959',d='#344e43',l='#69927d';
      frame(0,0,t);
      const floor=Math.min(-.08,...path(16,u=>grade(3.941*sin(tau*u),2.615*cos(tau*u))-.132));
      for(let j=0;j<8;j++){
        const w=4.239-.317*j,r=2.796-.173*j,y=j*.161;
        const rim=b=>path(36,u=>[w*sin(tau*u),b,r*cos(tau*u)-.114*j]);
        prism(rim(j?y:floor),rim(y+.162),j%2?lightStone:shade);
      }
      contact(0,0,6.794,3.248,.398);contact(0,-.611,3.747,2.812,1.291);
      pedestal([[1.287,2.499,1.264,.126,lightStone],[1.413,2.218,1.12,.434,gneiss],[1.847,2.411,1.236,.123,salt]]);
      glyphs('HUBERTO ET JOHANNI',0,1.695,.57,.109,soot);
      glyphs('VAN EYCK',0,1.537,.57,.113,soot);
      block(0,2.606,-.761,2.496,2.64,.61,d);
      for(let k of sides){
        block(k*1.105,2.704,-.447,.156,2.811,.263,c);
        block(k*1.105,4.141,-.447,.225,.113,.288,l);
        block(k*.557,2.273,-.157,1.012,.721,.743,c);
        for(let j of sides)boot(.236*j,d,.551*k+j*.179,1.966,.378+j*.046,1.32);
        folds([.529*k,2.024,.296],.483,.858,.366,c,d,7);
        const p=torso([k*.528,2.667,-.125],.409,c,d,-.129*k,.184,[[-1.16,.611,.813,-.835,.651,1.441],[1.211,.814,.423,.393,.674,1.524]],false,false);
        const h=p(-.129*k,3.041,.197);
        if(k<0){
          cap(h,.419,c,.565);beard(h,.399,d,.927);
          for(let a of sides)plate([p(0,.607,1.481),p(.863*a,.745,1.377),p(.863*a,1.402,.973),p(0,1.32,1.046)],[0,.031,.031],l,d);
        }else{
          oval(...add(h,[.04,.162,0]),.26,.124,.23,c,-.167,0,11);
          tube([add(h,[-.142,.077,0]),add(h,[-.241,-.044,0]),add(h,[-.116,-.337,.204])],.067,d,false,6,9);
          oval(...p(-.032,.626,1.538),.397,.07,.277,l,0,.427,12);
          for(let j=-1;j<2;j++)joint(p(.372,.623,1.546),p(.488+j*.299,1.668,1.299),.011,d);
        }
        for(let j=0;j<5;j++){
          const a=1.548+j*.506,b=.206+.491*sin(j*.912),bottom=1.126-.177*j,size=1.953-.447*(j===2)-.251*(j===4);
          turn(t,k*a,b,-k*(.91+.108*j));
          block(0,bottom-.219,0,.469,.45,.451,lightStone);
          crowd([0,bottom,0],size,c,d,[[-.082,-.081],[.076,.122]],[[-.202,.583,.07,-.169,.674,.213],[.213,.641,.136,.116,.747,.213]],j%3===0);
          profiles([[bottom,.152*size,.135*size],[bottom+.403*size,.142*size,.097*size],[bottom+.642*size,.109*size,.08*size]],c,9,.067);
          if(j===0||j===3)oval(0,bottom+.871*size,-.048,.117,.224,.111,d,0,0,8);
          contact(0,0,.433,.464,bottom+size);
        }
        frame(0,0,t);
        const trail=path(35,u=>[k*(1.234+2.312*u),2.555-1.121*u-.203*sin(3.97*PI*u),.539+.469*sin(3.924*u)]);
        tube(trail,.048,d,false,5,34);
        trail.forEach((a,i)=>facet(a,.078,.088,.077,i%4?c:l));
      }
      break;
    }

    case 'vlaams-2451475514':{
      // White marble above a separate recessed roundel in the granite.
      const t=2.697,c='#e7dec9',v='#c2b29e',w='#f4ebdd',granite='#986d60';
      frame(0,0,t);
      slab(0,0,2.996,2.61,.19,grey);
      stone(.19,2.757,2.411,.262,shade,.122);
      pedestal([[.452,2.405,2.092,.245,granite],[.697,2.499,2.19,.137,aged]]);
      stone(.834,2.203,1.912,1.764,bluestone,.119);
      block(0,1.791,.894,1.293,1.43,.089,granite);
      pedestal([[2.598,2.064,1.823,.146,aged],[2.744,2.27,2.049,.179,lightStone],[2.923,2.133,1.929,.081,c]]);
      // The lower ledge projects beyond the shaft and upper cornice.
      contact(0,0,2.513,2.167,.452);
      contact(0,0,2.499,2.19,.834);
      contact(0,0,2.27,2.049,3.004);
      oval(0,1.891,.889,.538,.538,.075,v,0,0,17);
      hoop(0,1.891,.939,.495,.056,cream);
      oval(0,1.654,.949,.307,.182,.118,c,0,0,11);
      head(.029,1.984,.994,.476,c,aged,ash,.077);
      swept([.029,1.984,.988],.501,v);
      glyphs('WILLEMS',0,1.177,.95,.145,brass);
      for(let k of sides){
        const foot=[-.456+k*.24,3.002,k*.204];
        stance([-.404+k*.103,4.259,0],[-.403+.186*k,3.674,.171+.185*k],foot,.176,c);
        chip([-.465+k*.328,4.139,-.112],[-.47+k*.378,3.036,-.417],.138,c,.242);
      }
      folds([-.437,3.854,-.094],.391,.534,.33,c,v,7);
      const u=torso([-.436,4.244,-.042],.371,c,v,.266,.119,[[-1.148,1.079,.051,-.769,.502,.737],[1.712,2.427,-.347,2.286,2.636,.137]],true);
      const o=[.422,4.051,.068],p=torso(o,.351,w,v,-.251,.017,[[-1.111,.733,.188,-.516,1.364,.791],[1.159,.427,.108,.569,.049,.898]],true,false);
      folds([.463,3.002,.127],.525,1.278,.466,w,v,10);
      const a=u(2.286,2.636,.137);
      grid(14,9,(x,y)=>[a[0]+x*(.249+.257*y)+.092*sin(y*PI),a[1]+.109*sin(PI*x)-(.123+.489*x)*(1-y)-1.705*y,a[2]+.083*cos(17*x+3*y)-.277*y],c);
      for(let k of sides)tube([p(-.251,3.473,-.018),p(-.251+k*.398,3.189,-.067),p(-.137+k*.467,2.477,.29),p(.148+k*.494,1.498,.514)],.053,c,false,6,9);
      for(let j=0;j<4;j++)tube([p(-1.04,1.861-.194*j,.168),p(.071,1.336-j*.204,.735),p(.886,2.297-.115*j,.177)],.047,j===3?v:w,false,5,11);
      break;
    }
    case 'vlaams-5924247760':{
      const c='#57493d',d='#382f28',hl='#907257',t=-1.621;
      socle(t,1.846,1.594,1.148,'#777b7a',gneiss);
      glyphs('WILLEM I',0,.684,.637,.111,low);
      print([0,.452,.652],.6,low);
      oval(0,1.151,0,.558,.044,.472,d);
      for(let k of sides){
        const f=[k*.153,1.255,-.132*k];
        trousers([.111*k,2.386,.016],[k*.153,1.833,.063-.101*k],f,.132,c,d);
        beam(add(f,[0,-.014,0]),add(f,[0,.388,.012]),.087,d,.111,10);
        boot(k*.164,d,f[0],1.177,f[2],1.126);
      }
      const a=torso([0,2.368,0],.332,c,d,.012,.016,[[-1.162,1.057,-.248,-1.135,.027,.031],[1.222,.819,.317,.368,.648,.917]],true,false);
      swept(a(.006,3.074,.019),.343,d);
      disk(0,.011,3.139,.085,.14,d,.131,16);
      for(let k of sides){
        const b=a(.984*k,2.178,.018);
        oval(...b,.118,.063,.151,hl,0,0,11);
        for(let j=-3;j<=3;j++)chip(add(b,[.093*k,0,j*.032]),add(b,[.127*k,-.098,j*.031]),.014,c);
        for(let j=0;j<6;j++)facet(a(.224*k,1.919-.229*j,.642-.093*j/5),.017,.016,.014,hl);
        plate([a(.579*k,.438,-.241),a(.421*k,.314,-.512),a(.679*k,-1.416,-.787),a(.77*k,-1.311,-.411)],[0,.003,.033],c,d);
      }
      tube([a(.744,2.268,.146),a(.128,1.631,.675),a(-.623,.378,.367)],.056,hl,false,6,11);
      for(let j=0;j<4;j++)chip(a(.273,1.863,.677),a(.273+.123*sin(PI*j/2),1.863+.123*cos(PI*j/2),.703),.014,bronzeLight,.024);
      const hat=a(-1.135,.027,.031);
      oval(...add(hat,[0,-.139,0]),.109,.147,.226,d,0,.164,9);
      for(let k of sides)plate([[-.378+k*.079,2.366,-.305],[-.401+k*.079,2.406,.286],[-.39+k*.079,2.172,.167],[-.39+k*.079,2.107,-.019]],[.018,0,0],d,hl);
      post(0,0,.469,3.56);
      break;
    }

    case 'vlaams-5230719922':{
      const t=-.368,c='#e4ded1',d='#c8b9a9',l='#faf5e8',w='#6e7476';
      frame(0,0,t);
      slab(0,0,2.373,2.169,.152,lightStone);
      pedestal([[.152,2.142,1.965,.188,grey],[.34,1.931,1.73,.222,w]]);
      stone(.562,1.886,1.658,.123,grey,.139);
      stone(.685,1.536,1.352,1.402,w,.041);
      stone(2.087,1.558,1.335,.211,grey,-.098);
      pedestal([[2.298,1.835,1.566,.123,w],[2.421,1.478,1.214,.098,c]]);
      // Keep both lower treads below the narrower shaft and cornice.
      contact(0,0,2.142,1.965,.34);
      contact(0,0,1.931,1.73,.562);
      contact(0,0,1.886,1.658,.685);
      contact(0,0,1.835,1.566,2.421);
      contact(0,0,1.478,1.214,2.519);
      glyphs('MEMLING',0,1.701,.651,.155,lightStone);
      print([0,1.351,.67],.592,lightStone);
      for(let k of sides){
        const f=[k*.182,2.519,-k*.171];
        stance([.123*k,3.62,.014],[.16*k,3.071,.064-.104*k],f,.148,c);
        boot(.212*k,d,...f,1.05);
      }
      folds([.025,3.093,.027],.312,.701,.238,c,d,7);
      const p=torso([.01,3.638,.01],.312,l,d,.031,-.028,[[-1.105,.824,.003,-1.021,-.264,.459],[1.263,.756,.426,.792,.628,.769]],true,false);
      // The open cloak splits around the leading knee.
      for(let k of sides){
        grid(14,12,(u,v)=>{
          const a=(.531+.489*(1-v)+u*2.311),r=.466-.166*v+.027*cos(25*u+3*v);
          return [k*r*sin(a),2.643+1.664*v+.086*cos(6*u)*(1-v),-.104+.121*v+r*.851*cos(a)];
        },c);
        tube([p(.923*k,2.213,.064),p(.663*k,1.818,.615),p(.984*k,.631,.586),p(1.31*k,-2.944,.376)],.032,l,false,5,10);
        oval(...p(.358*k,2.874,-.137),.042,.154,.109,d,0,0,9);
      }
      tube([p(-.887,2.099,.21),p(.043,1.624,.744),p(.853,2.098,.219)],.019,d,false,5,9);
      facet(p(.015,1.624,.751),.038,.072,.025,c);
      cap(p(.036,3.045,-.027),.316,c,.566);
      block(.334,3.942,.166,.083,.469,.305,d,-.159,.12,-.13);
      block(.351,3.952,.179,.054,.433,.297,l,-.159,.12,-.13);
      block(.381,3.941,.164,.018,.472,.311,c,-.159,.12,-.13);
      break;
    }

    case 'vlaams-289174579':{
      const t=-1.362,c='#38564c',d='#273d38',l='#688373';
      frame(0,0,t);
      slab(0,0,2.958,2.654,.145,grey);
      pedestal([[.145,2.681,2.399,.157,lightStone],[.302,2.391,2.117,.163,grey],[.465,2.143,1.909,.211,bluestone]]);
      stone(.676,2.046,1.814,.219,grey,.104);
      stone(.895,1.776,1.598,1.832,'#8c9391',.079);
      stone(2.727,1.74,1.519,.183,bluestone,-.085);
      pedestal([[2.91,2.019,1.816,.122,grey],[3.032,1.887,1.728,.13,lightStone],[3.162,1.61,1.421,.081,d]]);
      // Keep each tread distinct from the narrower shaft and cornice.
      contact(0,0,2.681,2.399,.302);
      contact(0,0,2.391,2.117,.465);
      contact(0,0,2.143,1.909,.676);
      contact(0,0,2.046,1.814,.895);
      contact(0,0,2.019,1.816,3.243);
      glyphs('SIMON STEVIN',0,2.152,.758,.157,graphite);
      glyphs('SP',-.09,1.66,.774,.099,graphite);glyphs('B',.139,1.66,.774,.099,graphite);
      hoop(.044,1.661,.775,.045,.005,graphite,0,0,10);
      bar([.052,1.636,.776],[.094,1.593,.776],.009,.007,graphite);
      for(let k of sides){
        const f=[-.064+k*.214,3.241,.012-.119*k];
        stance([-.063+.114*k,4.597,0],[-.061+k*.154,3.949,.102-.071*k],f,.189,c);
        boot(.128*k,d,...f,1.34);
        oval(-.061+k*.137,4.396,.026,.217,.346,.209,c,0,-.111,11);
        for(let j=-2;j<3;j++)tube([[-.061+k*.121+.039*j,4.641,.125],[-.061+k*.132+.061*j,4.396,.236-.02*j*j],[-.061+.142*k+.032*j,4.122,.154]],.014,d,false,4,6);
      }
      profiles([[3.27,.443,.151,-.062,-.331],[4.279,.42,.183,-.078,-.232],[5.376,.386,.249,-.08,-.122]],c,21,.064);
      const p=torso([-.062,4.597,0],.361,c,d,-.077,.068,[[-1.344,.878,.104,-.606,.632,1.179],[1.336,.858,.01,1.355,-.065,.481]],true,false);
      ruff(p,.362,l);beard(p(-.077,3.039,.086),.354,d,.929);swept(p(-.077,3.039,.086),.358,c);
      disk(-.062,0,4.652,.079,.285,d,.276,14);
      const hinge=p(-.606,.632,1.179);
      for(let k of sides)beam(hinge,add(hinge,[k*.162,-.344,.086]),.026,l,.007,7);
      facet(hinge,.045,.046,.045,d);
      block(.454,3.747,-.055,.364,1.016,.389,d);
      block(.454,4.28,-.055,.403,.067,.417,c);
      block(.454,4.381,.158,.478,.378,.056,c);
      const route=[[.254,4.351,.202],[.363,4.521,.202],[.654,4.351,.202],[.574,4.252,.202],[.336,4.252,.202]];
      for(let i=0;i<5;i++){
        const a=route[i],b=route[(i+1)%5],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.065);
        joint(a,b,.009,d);
        for(let j=0;j<n;j++)facet(mix(a,b,j/n),.024,.024,.022,l);
      }
      break;
    }
    case 'vlaams-793769628':{
      const t=1.823,c='#48695b',d='#324d43',l='#749582',s=.508;
      frame(0,0,t);
      slab(0,0,2.986,2.741,.176,bluestone);
      pedestal([[.176,2.721,2.474,.211,grey],[.387,2.482,2.286,.297,slate]]);
      stone(.684,2.343,2.141,.204,bluestone,.139);
      stone(.888,2.076,1.889,2.297,slate,.11);
      stone(3.185,1.938,1.779,.252,bluestone,-.149);
      pedestal([[3.437,2.323,2.165,.147,grey],[3.584,2.214,2.01,.152,slate],[3.736,1.9,1.829,.095,d]]);
      contact(0,0,2.721,2.474,.387);
      contact(0,0,2.482,2.286,.684);
      contact(0,0,2.28,2.122,3.81);
      glyphs('JAN VAN EYCK',0,2.237,.889,.161,salt);
      for(let k of sides){
        const f=[k*.244,3.831,.047-.196*k];
        stance([k*.179,5.682,0],[k*.242,4.733,.133-.092*k],f,.232,c);
        boot(k*.156,d,...f,1.66);
      }
      folds([0,4.056,-.036],.553,1.859,.389,c,d,10);
      const p=torso([0,5.679,0],s,c,d,.053,-.033,[[-1.241,.679,.333,-.991,1.409,1.142],[1.118,.531,.42,.916,.067,.731]],true,false);
      profiles([[3.921,.626,.211,.067,-.427],[5.448,.479,.235,.146,-.341],[6.656,.492,.262,.093,-.167],[6.856,.411,.191,.039,-.09]],c,22,.093);
      for(let k of sides){
        tube([p(.311*k,2.572,.107),p(.72*k,2.113,.491),p(.616*k,1.148,.511),p(.641*k,.144,.493),p(.983*k,-3.129,.437)],.056,l,false,7,13);
        oval(...p(.359*k,2.992,-.172),.101,.292,.175,d,0,0,9);
      }
      const h=p(.054,3.031,-.033);
      oval(...add(h,[.019,.199,-.079]),.344,.166,.306,c,-.217,0,13);
      for(let j=0;j<3;j++)tube(path(21,u=>add(h,[.309*sin(tau*u),.119+.051*j+.068*sin(tau*u),.282*cos(tau*u)])),.038,c,true,6,21);
      tube([add(h,[.288,.218,-.029]),p(.873,2.752,-.292),p(.802,2.416,-.113),p(.735,1.914,.139)],.092,c,false,7,13);
      block(.578,5.867,.218,.748,.913,.064,d,.463,.135,.186);
      block(.575,5.868,.233,.684,.853,.058,c,.463,.135,.186);
      joint(p(-1.47,.665,1.174),p(-.561,2.074,1.129),.023,l);
      for(let j=0;j<4;j++)for(let k of sides)block(-.578+k*.129,3.889+.116*j,-.596,.249,.111,.381,j%2?d:c);
      oval(-.578,4.459,-.596,.162,.211,.171,l,0,0,11);
      tube([[-.577,4.576,-.594],[-.577,4.743,-.588],[-.372,4.793,-.647],[-.126,4.469,-.745]],.046,l,false,6,12);
      break;
    }

    case 'vlaams-2509807837':{
      const t=2.393,c='#425749',d='#324137',l='#788779';
      frame(0,0,t);
      slab(0,0,2.261,1.989,.138,grey);
      stone(.138,2.029,1.813,.184,lightStone,.139);
      stone(.322,1.738,1.521,1.382,shade,.161);
      pedestal([[1.704,1.521,1.262,.111,lightStone],[1.815,1.406,1.172,.097,d]]);
      glyphs('GUIDO GEZELLE',0,1.253,.663,.119,soot);
      // Bound the tapered stone at its foot and keep each cap ledge separate.
      contact(0,0,2.029,1.813,.322);
      contact(0,0,1.738,1.521,1.704);
      contact(0,0,1.521,1.262,1.815);
      contact(0,0,1.406,1.172,1.912);
      for(let k of sides)boot(.193*k,d,.163*k,1.909,.081-.09*k,1.23);
      profiles([[1.996,.429,.325,.028,.027],[2.486,.387,.296,0,.029],[2.988,.298,.249,-.021,0],[3.231,.271,.211,-.019,.013]],c,26,.052);
      const p=torso([-.012,3.053,.007],.359,c,d,.016,.087,[[-1.031,.597,.138,-.707,-.292,.428],[1.092,.792,.141,.687,.852,1.109]],true,false);
      const h=p(.02,3.041,.097);
      oval(...add(h,[0,-.069,.024]),.136,.106,.128,c,0,.045,11);
      for(let k of sides){
        oval(...add(h,[k*.127,.019,-.063]),.042,.117,.119,d,0,.122,9);
        tube([p(.311*k,2.524,.274),p(.189*k,2.173,.693),p(.804*k,1.692,.532),p(1.1*k,1.599,.039)],.047,d,false,5,10);
        for(let j=0;j<3;j++)chip([k*(.137+j*.083),2.01,.337-j*.056],[k*(.071+j*.046),3.101,.223-j*.026],.028,j===1?d:c,.014);
      }
      disk(-.006,.031,3.897,.057,.138,l,.138,15);
      for(let i=0;i<12;i++)facet([-.013,3.768-i*.131,.272-.006*i+.0039*i*i/5],.014,.016,.013,d);
      block(-.336,2.451,.064,.217,1.092,.262,d);
      for(let j=0;j<5;j++)chip([-.428+.04*j,2.979,.227],[-.409+.03*j,1.94,.263+.02*sin(3*j)],.035,c,.019);
      const a=p(.687,.852,1.109);
      for(let k of sides)plate([a,add(a,[.149*k,.069,-.004]),add(a,[.149*k,.189,-.144]),add(a,[0,.116,-.148])],[0,.021,0],l,d);
      break;
    }
    case 'vlaams-5084647521':{
      const t=1.854,c='#544a39',d='#352e26',l='#87704e';
      frame(0,0,t);
      slab(0,0,.881,.79,.121,bluestone);
      block(0,.238,0,.813,.241,.722,slate);
      contact(0,0,.813,.722,.238+.241/2);
      glyphs('PAPAGENO',0,.233,.365,.086,lightStone);
      oval(0,.367,.004,.351,.049,.309,d);
      for(let k of sides){
        const f=[k*.181,.394,.148*k];
        stance([.095*k,1.226,.037],[.171*k,.829,.163+.091*k],f,.114,c);
        boot(.264*k,d,...f,.942);
      }
      const p=torso([0,1.258,.032],.246,c,d,-.209,.037,[[-1.141,.806,.339,-.972,2.127,1.033],[1.602,1.173,.138,2.071,.713,.453]],true);
      folds([0,1.053,.032],.237,.347,.159,c,d,7);
      function feather(a,b,w,tint){
        const m=mix(a,b,.437);
        plate([a,add(m,[w,0,.009]),b,add(m,[-w,0,.012])],[0,.006,-.024],tint,d);
        joint(a,b,.006,l);
      }
      for(let k of sides){
        for(let j=0;j<8;j++){
          const u=j/7;
          feather(p(k*.467,2.144,-.307),p(k*(1.189+.881*u),-.464+3.718*u,-1.07-.312*sin(PI*u)),.072,j%2?l:c);
          feather(p(k*(.031+.723*u),.446,.559-.23*u*u),p(k*(.028+.944*u),-1.031+.124*cos(3*j),.693-.32*u*u),.038,j%3?c:l);
        }
      }
      function bird(a,s){
        oval(...a,.801*s,.56*s,1.297*s,c,0,-.119,9);
        oval(...add(a,[0,.512*s,.941*s]),.562*s,.495*s,.588*s,c,0,0,9);
        chip(add(a,[0,.492*s,1.325*s]),add(a,[0,.444*s,2.35*s]),.278*s,l,.018*s);
        for(let k of sides){
          facet(add(a,[k*.47*s,.644*s,1.159*s]),.082*s,.1*s,.083*s,d);
          chip(add(a,[0,-.018*s,-.643*s]),add(a,[k*.641*s,.707*s,-2.198*s]),.371*s,d,.078*s);
        }
      }
      bird(p(-.226,3.847,.107),.079);
      const a=p(2.071,.713,.453),b=add(a,[0,-.327,0]);
      for(let h of [-.194,.028,.107])disk(b[0],b[2],b[1]+h,.022,.181,d,.18,15);
      around(13,u=>tube([add(b,radial(u,.171,-.186)),add(b,radial(u,.171,.117)),add(b,radial(u,.088,.232)),a],.008,l,false,4,6));
      bird(add(b,[0,-.098,0]),.061);
      const pipes=p(-.972,2.127,1.033);
      for(let j=0;j<6;j++){
        const v=add(pipes,[.031*j,-.079+j*.014,0]);
        joint(v,add(pipes,[.031*j,.154,-.043]),.014,l);
      }
      post(0,0,.316,2.299);
      break;
    }
    case 'vlaams-2388675775':{
      const t=1.214,c='#4a6457',d='#34473d',l='#70907b',s=1.719;
      frame(0,0,t);
      slab(0,0,1.319,3.229,.156,bluestone);
      pedestal([[.156,1.216,3.018,.551,slate],[.707,1.191,3.001,.074,d]]);
      contact(0,0,1.216,3.018,.707);contact(0,0,1.191,3.001,.781);contact(0,0,.773,2.043,2.658);
      const h=mount(.781,s,c,d,0,.351);
      reins(h,s,d);
      oval(0,2.314,-.133,.453,.136,.498,d,0,0,11);
      const o=[0,2.344,-.126],p=torso(o,.324,c,d,-.079,.064,[[-1.125,.637,.32,-.497,1.016,1.586],[1.124,.427,.422,.539,.883,1.679]],true,false);
      for(let k of sides){
        const calf=h(.251*k,.402,.039);
        limb(h(.129*k,.912,-.035),h(.248*k,.751,.202),calf,.127,c);
        boot(.077*k,d,calf[0],calf[1]-.056,calf[2],1.11);
        grid(15,10,(u,v)=>{
          const a=.196+.255*v+.039*sin(29*u+4*v);
          return [k*a,2.517-.833*v-.174*sin(PI*u)*v,-.158+.384*u+v*(-.71+u*.911)];
        },c);
        for(let i=1;i<=5;i++){
          const u=i/6;
          chip([k*.437,1.71-.177*sin(PI*u),-.844+u*1.265],[k*.266,2.339,-.184+.38*u],.045,i%3?c:d,.019);
        }
        const a=p(k*.426,2.124,.044);
        tube([a,p(.722*k,1.63,-.551),p(.812*k,.866,-.491),p(.871*k,.423,-1.537)],.084,c,false,6,11);
        joint(p(.481*k,.982,1.595),h(.102*k,1.173,.227),.017,d);
      }
      const a=p(-.078,3.041,.066);
      oval(...add(a,[0,.029,-.096]),.146,.174,.151,d,0,0,10);
      disk(a[0],a[2],a[1]+.082,.062,.151,l,.152,16);
      for(let j=0;j<7;j++)facet(add(a,radial(j*tau/7,.129,.144)),.028,.071,.029,c);
      tube([p(-.651,2.079,.264),p(-.053,1.573,.731),p(.581,2.116,.261)],.018,l,false,5,10);
      side(t,PI/2,.609);glyphs('FLANDRIA NOSTRA',0,.49,0,.097,salt);
      print([0,.342,.005],.741,ash);
      break;
    }

    case 'vlaams-10124126763':{
      const t=-1.053,c='#45564c',d='#333f39',hl='#68796a';
      // Michiels's five long, wrapped silhouettes. Their benches are
      // separate obstacles, so the spaces between the women remain open.
      const sit=[
        [-2.47,.156,.631,.096,-.172,.241],
        [-1.316,-.541,.312,.256,.209,-.211],
        [-.154,.384,-.803,-.093,-.251,.154],
        [1.142,.051,-.256,.171,.115,.231],
        [2.392,-.604,2.351,-.086,-.062,.082]
      ];
      sit.forEach(([x,z,dir,lean,sway,offset],j)=>{
        turn(t,x,z,dir);
        const top=.659+(j===4?.039:0),ink=j%2?'#536056':c;
        bed(0,-.102,.866,.779,top,lightStone);
        block(0,top-.041,-.102,.907,.816*.11,.826,shade);
        contact(0,.107,.719,.886,1.98);
        const bottom=Math.max(grade(0,.617)+.022,-.087);
        const p=(a,y,z)=>[a+sway*(y-.773)*.434,y,z+lean*(y-.773)];
        for(let k of sides){
          const v=[k*.127+offset*.469,bottom,.574+.092*k];
          boot(.11*k,d,...v,1.296);
          joint(add(v,[0,.06,0]),[k*.159+offset*.343,top+.086,.442+.079*k],.074,ink);
          chip([k*.144,top+.126,-.115],[.179*k+offset*.319,top+.091,.483+.092*k],.165,ink,.131);
        }
        profiles([[bottom+.154,.327,.167,offset*.463,.567],[top+.118,.367,.218,offset*.311,.413],[top+.226,.309,.391,offset*.14,.204],[1.072,.267,.21,0,.03]],ink,13,.046);
        for(let k=-2;k<3;k++)chip([k*.113+offset*.46,bottom+.174,.743-.021*k*k],[.103*k+offset*.226,top+.156,.616-.013*k*k],.023,k===1?d:ink,.009);
        profiles([[top,.308,.262,0,-.029],[1.017,.246,.192,p(0,1.017,0)[0],p(0,1.017,0)[2]],[1.389,.296,.168,sway*.26,lean*.615],[1.552,.192,.104,sway*.33,lean*.773]],ink,10);
        const h=p(0,j===1?1.733:1.787,.035);
        head(...h,.332,ink,d,d,j===4?-.14:.095);
        oval(...add(h,[0,.088,-.042]),.158,.118,.176,d,.244*sway,.311,9);
        chip(add(h,[0,.082,-.084]),p(.022,1.391,-.147),.141,d,.198);
        for(let k of sides){
          const e=p(.299*k,1.033+.176*(k>0&&j===2),.121);
          const hand=j===2&&k>0?add(h,[.083,-.109,.147]):j===0&&k>0?p(.503,1.106,.315):p(.034*k+offset*.417,.895+.052*k,.521);
          beam(p(.244*k,1.425,.01),e,.108,ink,.082,6);
          beam(e,hand,.087,ink,.053,6);
          facet(hand,.068,.052,.076,hl);
          tube([add(h,[.129*k,.035,.038]),p(.187*k,1.472,.129),p(.013*k,1.276,.209)],.035,hl,false,5,7);
        }
      });
      break;
    }
    case 'vlaams-111134455':{
      const t=.343,c='#bbb4a8',d='#847e77',l='#d5cebf';
      frame(0,0,t);
      // The seaward end of each course is a semicircle, as on the
      // measured outline. Landward corners and the inscribed face stay flat.
      function section(y,r,front,back){
        const edge=path(21,u=>[r*cos(PI*1.05*u),y,back-r*sin(PI*1.05*u)]);
        return [[-r,y,front],[r,y,front],...edge];
      }
      const floor=Math.min(-.119,...section(0,4.166,5.29,-1.046).map(([a,y,b])=>grade(a,b)-.17));
      for(let j=0;j<4;j++){
        const r=4.197-.351*j,v=5.307-j*.356;
        prism(section(j?j*.167:floor,r,v,-1.076),section(j*.167+.171,r,v,-1.076),j%2?lightStone:grey);
      }
      contact(0,.941,7.726,8.141,.677);contact(0,-2.969,5.635,3.238,.524);
      prism(section(.668,2.591,2.994,-.972),section(1.161,2.521,2.941,-.972),c);
      prism(section(1.161,2.413,2.792,-.941),section(1.774,2.413,2.792,-.941),l);
      contact(0,-.179,4.97,6.009,1.77);
      for(let j=0;j<13;j++){
        const u=j/13,v=(j+1)/13;
        prism(section(1.774+u*8.477,1.656-u*.372,.861-u*.263,-.921),section(1.766+v*8.477,1.656-v*.372,.861-v*.263,-.921),j%3?c:'#b7afa2');
      }
      prism(section(10.244,1.328,.644,-.921),section(10.516,1.571,.94,-.921),l);
      prism(section(10.516,1.573,.941,-.921),section(10.797,1.573,.941,-.921),c);
      contact(0,-.819,3.06,3.374,10.789);
      glyphs('AAN ONZE',0,6.488,.732,.219,d);
      glyphs('ZEELIEDEN',0,6.039,.741,.241,d);
      for(let k of sides)for(let j=0;j<3;j++){
        const b=3.886*j/2;
        block(3.954*k,.427,b,.249,.544,.248,bluestone);
        post(3.954*k,b,.143,.689);
      }
      for(let i=0;i<7;i++){
        const a=(i+1)*PI/8;
        const x=3.976*cos(a),z=-1.076-3.976*sin(a);
        block(x,.427,z,.245,.544,.245,bluestone,a);
        post(x,z,.143,.694);
      }
      for(let upper of [true,false]){
        turn(t,0,upper?-.773:1.682,upper?PI:0);
        const y=upper?10.793:1.763,s=upper?.484:.423,hip=y+3.657*s;
        for(let k of sides){
          const f=[k*.579*s,y+.211*s,.34*s*k];
          trousers([k*.38*s,hip,0],[k*.525*s,y+1.89*s,.18*s],f,.498*s,c,d);
          boot(k*.223,d,f[0],y,f[2],s*6.52);
        }
        const h=upper?3.037:2.679,b=upper?.398:.653;
        const p=(x,u,z)=>[x*s,hip+u*s,z*s];
        profiles([[-.464,.918,.551,0],[.72,.724,.583,b*.237],[1.721,1.017,.627,b*.636],[2.304,1.059,.58,b*.778],[2.491,.476,.33,b]].map(([u,w,r,z])=>[hip+u*s,w*s,r*s,0,z*s]),c,12);
        head(...p(0,h,b),s,c,d,d,upper?-.117:.576);
        oval(...p(0,h+.407,b-.053),.526*s,.143*s,.541*s,l,0,upper?-.121:.45,13);
        oval(...p(0,h+.296,b+.042),.482*s,.079*s,.509*s,d,0,upper?-.122:.45,13);
        for(let k of sides){
          const hand=upper?p(-.861*k,1.398+.16*k,1.253):p(.082*k,.094,.981);
          const e=upper?p(1.044*k,.869+.107*k,.951):p(k*.967,.856,.495);
          limb(p(.856*k,2.081,b*.691),e,hand,.397*s,c,.494);
          beam(p(.906*k,2.326,b*.608),p(.019*k,1.482,b*.625+.669),.109*s,l,.071*s,7);
        }
      }
      break;
    }

    case 'vlaams-354948557':{
      const t=.432+PI,c='#447263',d='#314f45',l='#6d9984',stoneGrey='#828682';
      frame(0,0,t);
      slab(0,0,5.795,6.091,.167,bluestone);
      pedestal([[.167,5.384,5.741,.184,slate],[.351,4.933,5.197,.193,grey]]);
      trim(.544,2.209,2.311,.327,.266,bluestone);
      trim(.81,2.106,2.184,.331,.182,stoneGrey);
      loft([oct(.992,2.022,2.022,.281),oct(1.29,1.895,1.895,.246),oct(2.559,1.787,1.787,.241)],slate);
      trim(2.559,1.924,1.924,.262,.174,grey);
      trim(2.733,1.991,1.991,.288,.161,bluestone);
      loft([oct(2.894,1.867,1.867,.321),oct(3.29,1.667,1.667,.302),oct(4.912,1.536,1.536,.283),oct(5.348,1.631,1.631,.301)],stoneGrey);
      trim(5.348,1.721,1.721,.287,.197,bluestone);
      trim(5.545,1.812,1.812,.322,.202,grey);
      trim(5.747,1.701,1.701,.332,.224,slate);
      trim(5.971,1.559,1.559,.334,.155,d);
      contact(0,0,4.716,4.87,.574);contact(0,0,3.998,3.974,6.13);
      for(let j=0;j<4;j++){
        side(t,j*PI/2);
        block(0,1.904,1.856,2.966,1.089,.118,d);
        for(let k of sides){
          block(0,1.911+.556*k,1.936,3.143,.076,.094,grey);
          block(1.502*k,1.903,1.939,.077,1.101,.093,grey);
        }
        for(let k=-5;k<=5;k++){
          const a=.259*k,b=2.071+.122*sin(.851*k+1.72*j),stride=.068*cos(k+j),col=(k+j)%2?c:l;
          facet([a,b,1.959],.088,.102,.064,col);
          chip([a+stride,1.597,1.959],[a,b-.093,1.958],.125,col,.095);
          for(let i of sides){
            chip([a+stride,1.647,1.963],[a+.119*i+stride,1.421,1.968],.067,col,.031);
            chip([a,b-.153,1.999],[a+.167*i,b-.208+i*stride,2.007],.049,col,.023);
          }
          if((k+5+j)%3===1)chip([a+.095,b-.21,2.023],[a+.234,2.418,2.013],.016,l,.023);
        }
        side(t,j*PI/2+PI/4);
        const z=2.059;
        block(0,3.875,z,.346,1.921,.221,bluestone);
        for(let k of sides)beam([.144*k,2.977,z+.072],[.144*k,4.848,z+.072],.065,grey,.061,7);
        facet([0,4.968,z],.19,.384,.219,slate);
        ovalShield([0,3.451,z+.118],.298,c,d);
      }
      frame(0,0,t);
      glyphs('JAN BREYDEL',0,4.055,1.614,.177,low);
      glyphs('PIETER DE CONINCK',0,3.744,1.643,.166,low);
      wreath(0,4.648,1.585,.278,bronzeLight,14);
      const pole=[-.084,6.086,.549],tip=[.163,10.953,.592];
      beam(pole,tip,.059,d,.044,9);
      facet([.163,10.977,.592],.085,.214,.082,l);
      for(let k of sides){
        const a=k*.618,y=6.129,s=k<0?.476:.449,hip=y+3.712*s;
        for(let m of sides){
          const ankle=[a+.247*m+.06*k,y,.067-.184*k*m];
          stance([a+.121*m,hip,0],[a+.208*m,hip-.833,.13-.121*k*m],ankle,.226,c);
          boot(.176*m,d,...ankle,1.721);
        }
        folds([a,hip-.61,0],.459,.968,.332,c,d,7);
        const arms=k<0?[[-1.272,.906,.106,-1.129,.037,.741],[1.146,1.324,.836,1.419,1.748,1.207]]:[[-1.194,1.456,.594,-1.201,1.086,1.238],[1.212,.632,.017,.974,.244,.432]];
        const p=torso([a,hip,0],s,c,d,.041*k,.086,arms,true,false);
        const headAt=p(.041*k,3.057,.091);
        if(k<0){
          oval(...add(headAt,[0,.093,-.036]),.226,.202,.248,d,0,-.104,13);
          oval(...add(headAt,[0,.056,.004]),.251,.044,.269,l,0,0,12);
          const h=p(-1.129,.037,.741);
          bar(h,add(h,[-.26,-1.674,.284]),.103,.058,d);
          joint(add(h,[-.283,-.168,.029]),add(h,[.23,-.201,.031]),.038,l);
          joint(h,add(h,[.032,.218,-.021]),.047,d);
          beard(headAt,s,c,.717);
        }else{
          cap(headAt,s,c,.528);
          curls(headAt,s,d,7);
          profiles([[y,.517,.191,a+.193,-.397],[hip,.495,.238,a+.131,-.271],[hip+.988,.442,.288,a,-.104]],d,21,.087);
          tube([p(-.727,2.18,.089),p(.232,1.439,.687),p(.862,2.087,.176)],.058,l,false,6,11);
        }
        disk(a,0,hip+.115,.104,.381,d,.375,14);
        facet([a,hip+.151,.371],.069,.051,.021,l);
      }
      // Rolled hem follows the same wind and droop as the flag surface.
      const cloth=(u,v)=>[.151+.05*v-1.984*u,10.842-1.446*v-.987*u+.254*sin(6.4*u)-.29*u*v,.604-.714*u+.348*sin(9.8*u+v*1.363)*u];
      grid(29,12,cloth,c);
      for(let side of [0,1])tube(path(25,u=>cloth(u*25/24,side)),.027,l,false,5,28);
      break;
    }
    case 'vlaams-375921141':{
      const t=.955,d='#5c3024',c='#874732',l='#ac5c39';
      frame(0,0,t);
      bed(0,0,1.559,1.592,.264,grey);
      block(0,.276,0,1.464,.071,1.417,d);
      contact(0,0,1.614,1.671,2.607);
      // Swept steel plates. Each station in a curve gives centre, depth,
      // and half-width normal to its tangent in the principal plane.
      function curl(points,colour){
        const n=points.length-1;
        function sample(u){
          const i=Math.min(n-1,Math.floor(Math.max(0,u)*n)),v=Math.max(0,Math.min(1,u*n-i));
          return points[i].map((b,k)=>{
            const a=points[Math.max(0,i-1)][k],c=points[i+1][k],d=points[Math.min(n,i+2)][k];
            return b+.5*v*((c-a)+v*((2*a-5*b+4*c-d)+v*(3*b-3*c+d-a)));
          });
        }
        const rings=Array.from({length:n*6+1},(_,j)=>{
          const u=j/(n*6),p=sample(u-.002),q=sample(u+.002),[x,y,z,w]=sample(u),dx=q[0]-p[0],dy=q[1]-p[1],m=Math.hypot(dx,dy)||1;
          const f=Math.min(.164,.053+.398*w);
          return [[-1,-.7],[-.824,-1],[.824,-1],[1,-.7],[1,.7],[.824,1],[-.824,1],[-1,.7]].map(([a,b])=>[x-a*dy*w/m,y+a*dx*w/m,z+b*f]);
        });
        loft(rings,d,[d,colour,l,c,l,colour,d,d]);
      }
      curl([[-.33,.287,.077,.333],[-.287,1.631,.048,.391],[.472,2.967,.077,.228],[.884,4.259,.176,.397],[.708,5.297,.017,.14]],l);
      curl([[.34,.287,-.112,.314],[.181,1.681,-.107,.304],[-.914,3.124,-.134,.241],[-1.495,4.199,-.014,.397],[-1.297,5.199,-.052,.124]],c);
      oval(.686,5.545,.028,.291,.438,.196,c,.216,-.091,13);
      oval(-1.169,5.452,-.056,.256,.413,.186,c,-.297,.052,13);
      curl([[-1.573,4.171,-.024,.326],[-2.312,4.727,.014,.242],[-3.046,5.927,.114,.177],[-4.39,6.648,.111,.12],[-5.663,6.582,.117,.014]],c);
      curl([[.868,4.316,.197,.341],[1.907,4.564,.183,.246],[2.973,5.767,.118,.197],[4.588,6.686,.084,.103],[6.073,6.987,.097,.012]],l);
      curl([[-1.361,4.179,.061,.236],[-.443,4.53,.165,.157],[.363,4.418,.263,.132],[1.051,4.174,.179,.204]],c);
      curl([[-.017,1.383,-.02,.342],[-1.335,2.119,.057,.214],[-3.134,2.363,.211,.242],[-4.867,3.549,.247,.169],[-5.993,4.851,.25,.141],[-7.486,5.247,.149,.016]],l);
      curl([[.114,1.106,.044,.381],[1.722,2.258,.06,.259],[3.211,2.41,.131,.229],[5.092,3.553,.112,.214],[6.186,4.702,.113,.131],[7.491,5.588,.071,.014]],c);
      curl([[-.92,2.259,.114,.169],[-2.719,2.046,.128,.136],[-4.651,1.757,.104,.136],[-6.133,2.049,-.051,.106],[-7.047,2.831,-.076,.016]],c);
      curl([[2.69,2.362,.126,.162],[4.726,2.234,.11,.14],[6.507,2.645,.094,.097],[7.256,3.174,.102,.014]],l);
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
