import * as T from 'three';
import {sculpture,reliefFinish} from './artGeometry.js';

// Sculptural studies in World metres. See balticaArt for artwork, artist,
// material and location sources. Relief and fine detail are interpretive.
// Each model remains local to its own loaded cell.
const tau=2*Math.PI;
const {cos,sin,PI}=Math;

const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const vec=p=>new T.Vector3(...p);

// One indexed mesh per work. A shared local frame keeps rotated details,
// ground contacts and the world collision shapes on the same axes.
export function baltica({id,x,z,work},ground,{parent},store,offset){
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
      const [letter,mark]=label[j].normalize('NFD');
      for(const pair of (dict[letter]||'').split(' '))if(pair)bar(p(+pair[0]),p(+pair[1]),.083*h,.052*h,c);
      if(mark){
        // Keep diacritics in the carved inscription as well as the card.
        const at=(u,v)=>add(p(1),[h*u,h*v,0]);
        if(mark==='\u0304')block(...at(0,.157),h*.43,h*.073,h*.052,c);
        if(mark==='\u0308')for(const k of sides)block(...at(k*.134,.166),h*.097,h*.091,h*.052,c);
        if(mark==='\u030c')for(const k of sides)bar(at(0,.099),at(k*.191,.24),h*.071,h*.052,c);
      }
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
  switch(id){

    case 'baltica-2279290839':{
      const t=.298,c='#adaba0',d='#35373b',h='#795839';
      frame(0,0,t);
      bed(0,0,1.321,.852,.164,slate);
      quarry(0,0,.136,1.326,.993,.771,c,.987,.123);
      quarry(.037,-.034,1.106,1.178,1.69,.691,c,.871,.144);
      for(let j=0;j<8;j++){
        const y=.277+j*.196;
        for(let k=0;k<2;k++)block(.041+.196*(k-.5),y,.334,.192,.191,.174,(k+j)%2?d:ice);
      }
      const a=[.066,2.219,.42];
      oval(.064,1.959,.395,.327,.173,.172,low,0,0,12);
      portrait(a,.773,h,low,.376);
      swept(a,.798,low);
      for(let k of sides){
        tube([add(a,[k*.26,.11,.19]),add(a,[k*.123,.098,.34]),add(a,[k*.039,.067,.35])],.027,low,false,5,9);
        chip(add(a,[k*.291,.149,-.011]),add(a,[k*.286,-.161,.031]),.066,low,.032);
      }
      block(.047,1.767,.427,.794,.161,.058,d);
      glyphs('MIHAILS TĀLS',.047,1.774,.461,.076,brassEdge);
      side(t,PI,0);plaque(0,.634,.393,.463,.292,slate,lightStone);
      contact(0,0,1.408,.842,1.129);
      contact(0,0,1.266,.842,2.792);
      break;
    }
    case 'baltica-2264719930':{
      const t=.264,c='#b8b8ae',d='#888780',l='#d4d1c5';
      frame(0,0,t);
      slab(0,0,1.771,1.46,.151,grey);
      stone(.151,1.464,1.233,.622,lightStone,.036);
      glyphs('KRIŠJĀNIS BARONS',0,.493,.602,.099,soot);
      profiles([[.769,.627,.478],[2.197,.611,.461],[3.226,.638,.486],[3.993,.565,.487],[4.217,.432,.393],[4.293,.271,.283]],c,12);
      const h=[.008,3.654,.202];
      portrait(h,1.183,c,d,.389);
      for(let k of sides){
        chip([.457*k,3.584,.422],[.552*k,2.582,.222],.096,l,.035);
        chip([.063*k,3.397,.728],[.371*k,3.217,.577],.082,l,.053);
        for(let j=0;j<6;j++){
          const u=j/5;
          chip([k*(.011+.398*u),3.296+.168*u,.632-.156*u],[k*(.046+.244*u),1.778+.722*u,.412],.086,j===3?d:c,.036);
        }
      }
      if(store)around(49,(a,j)=>{
        const x=1.18*sin(a),z=1.032*cos(a),y=grade(x,z);
        chip([x,y-.059,z],[x,y+.197,z+.05],.042,oxide,.017);
        facet([x,y+.22,z+.05],.059,.071,.057,j%3?gilt:cream);
      });
      contact(0,0,1.464,1.233,.773);
      contact(0,0,1.376,1.296,4.3);
      break;
    }
    case 'baltica-961412974':{
      const t=.736,c='#a66a59',d='#784f43';
      frame(0,0,t);
      paving(6.03,4.375,.162,grey);
      block(0,.25,0,5.729,.18,3.999,slate);
      glyphs('RAINIS',-2.16,.253,2.006,.107,cream);
      quarry(0,-.188,.342,3.384,1.643,2.563,c,.76,.208);
      quarry(.177,-.358,1.624,2.479,.833,1.926,c,.821,.151);
      const a=[.134,2.463,-.331];
      for(let k of sides){
        const knee=[.673*k,2.222+.328*k,.876+.166*k];
        const f=[.679*k,.577,.987+.161*k];
        trousers(add(a,[.342*k,0,.175]),knee,f,.414,c,d);
        chip([1.35*k,.374,-.563],[.441*k,3.843,-.436],.404,c,.273);
        chip([.912*k,.441,.42],[.773*k,2.105,.528],.373,c,.215);
      }
      const p=torso(a,.688,c,d,-.169,.394,[[-1.154,.471,.987,.231,.321,2.113],[1.376,.646,.636,.464,.407,2.019]],true,false);
      lapels(p(-.082,1.512,.223),.768,c,d);
      const h=p(-.169,3.038,.41);
      beard(h,.658,d,.794,.278);
      for(let k of sides)oval(...add(h,[k*.218,.038,-.075]),.082,.169,.206,d,0,-.171,9);
      contact(0,0,3.196,2.986,2.142);post(0,-.181,.858,4.966);
      break;
    }

    case 'baltica-989913434':{
      const c='#ddccb0',d='#aa9371',l='#f0e4cb';
      frame(0,0,-2.432);
      bed(0,0,2.033,2.033,.14,grey);
      for(let [y,h,r,b,col] of [[.14,.212,1.047,.892,shade],[.352,.324,.891,.883,lightStone],[.676,.233,.797,.619,cream],[.909,1.541,.636,.571,c],[2.45,.251,.592,.843,cream],[2.701,.152,.896,.878,aged],[2.853,.147,.823,.771,c]])disk(0,0,y,h,r,col,b,8);
      around(8,a=>{
        const p=radial(a,.574,1.694);
        beam(add(p,[0,-.813,0]),add(p,[0,.762,0]),.077,cream,.056,7);
        facet(add(p,[0,.688,0]),.083,.135,.083,d);
      });
      post(0,0,.978,.84);post(0,0,.779,6.19);
      for(let k of sides){
        const f=[.218*k,2.994,-.106*k];
        stance([k*.146,4.557,0],[k*.203,3.809,.073-.101*k],f,.195,c);
        boot(k*.143,d,...f,1.39);
        oval(.205*k,3.822,.182-.106*k,.157,.157,.087,l,0,0,9);
        beam([.215*k,3.194,-.106*k],[.204*k,3.747,.059-.106*k],.103,c,.147,10);
      }
      profiles([[3.048,.573,.199,.083,-.41],[4.589,.467,.21,.082,-.28],[5.462,.46,.21,0,-.099]],c,21,.091);
      folds([0,4.226,.013],.391,.477,.303,c,d,7);
      const p=torso([0,4.536,0],.431,c,d,0,-.026,[[-1.455,.599,.286,-1.21,1.128,1.072],[1.379,1.081,.081,1.384,.083,.704]],true);
      const h=p(.016,3.038,-.033);
      disk(0,0,5.964,.093,.226,d,.222,16);
      around(8,a=>facet(add(h,radial(a,.189,.243)),.061,.106,.061,l));
      tube([p(-.936,2.171,.115),p(0,1.817,.773),p(.894,2.146,.107)],.037,d,false,7,10);
      disk(0,.004,4.618,.107,.347,d,.342,14);
      const v=p(-1.21,1.128,1.072);
      joint(add(v,[0,-.192,0]),add(v,[0,.222,0]),.038,d);
      joint(add(v,[-.198,.137,0]),add(v,[.198,.137,0]),.032,c);
      beam(add(v,[0,.173,0]),add(v,[0,1.249,0]),.056,l,.009,5);
      const z=.336;
      plate([[.281,4.603,z],[.813,4.634,z],[.862,3.624,z],[.529,3.162,z],[.263,3.598,z]],[0,.008,.096],c,d);
      for(let k of sides){
        const x=.556+k*.149;
        block(x,3.991,z+.122,.099,.462,.055,l);
        facet([x,4.273,z+.132],.108,.115,.045,d);
        chip([.561,4.232,z+.13],[.561+k*.156,4.482,z+.131],.019,d);
      }
      block(.558,3.829,z+.126,.261,.134,.055,l);
      break;
    }
    case 'baltica-2506501899':{
      const c='#564634',d='#302d27',h='#c69356';
      frame(0,0,2.263);
      slab(0,0,.993,1.242,.271,bluestone);
      plaque(0,.138,.628,.538,.169,d,h,4);
      for(let k of sides){
        plate([[k*.22,.271,.334],[k*.421,.271,.33],[k*.366,2.963,.331],[k*.203,2.906,.331]],[0,0,-.087],d,c);
        bar([k*.216,.275,.349],[k*.202,2.903,.346],.021,.011,c);
      }
      // Narrow profiles through the slot, with bright contact wear on noses.
      function animal(y,s,j){
        const p=(x,v,z)=>[x*s,y+v*s,s*(z-.041)+.059*j];
        // A long equine muzzle, a hound's folded ears and a short,
        // triangular feline face need distinct outlines through the bars.
        const ear=j===0?.399:j===1?.113:.167;
        const nose=[.764,.729,.65][j],tip=j===2?.889:.825;
        oval(...p(0,.571,-.136),s*.174,s*.194,s*.449,c,0,.076,13);
        oval(...p(0,.62,-.446),s*.167,s*.194,s*.181,c,0,0,10);
        beam(p(0,.566,.164),p(0,.896,.431),s*.143,c,.097*s,10);
        oval(...p(0,.912,.493),s*.142,s*.139,s*.163,c,0,.087,11);
        beam(p(0,.924,.55),p(0,tip,nose),s*.109,c,(j===2?.038:.079)*s,8);
        oval(...p(0,tip,nose),(j===2?.05:.102)*s,(j===2?.042:.091)*s,(j===2?.055:.107)*s,h,0,0,8);
        if(j===0){
          for(let n=0;n<6;n++){
            const a=n/6;
            chip(p(0,.71+.26*a,.093+.285*a),p(0,.816+.227*a,.036+.274*a),s*.069,d,s*.021);
          }
        }
        for(let k of sides){
          const a=p(.105*k,.992,.474);
          if(j===1){
            oval(...p(.139*k,.928,.466),.063*s,.153*s,.075*s,d,.188*k,.32,8);
          }else if(j===2){
            const apex=p(.172*k,1.177,.47);
            face([a,apex,p(k*.017,1.018,.62)],c);
            face([a,apex,p(k*.019,1.039,.388)],d);
            face([p(k*.019,1.039,.388),apex,p(k*.017,1.018,.62)],c);
            for(let m=-1;m<=1;m++)beam(p(.036*k,.878,.671),p(.226*k,.88+.049*m,.706),.004*s,d,.001*s,4);
          }else{
            const apex=p(.169*k,1.008+ear,.403);
            beam(a,apex,.048*s,c,.014*s,7);
            face([p(.077*k,1.091,.506),p(.172*k,1.363,.431),p(.145*k,1.071,.51)],d);
          }
          facet(p(.126*k,.944,.572),.02*s,.019*s,.021*s,d);
          facet(p(.033*k,tip+.025,nose+(j===2?.04:.091)),.012*s,.013*s,.01*s,d);
          for(let f of sides){
            const m=f<0?-.425:.174,foot=p(k*.109,.027,m+.055*k);
            const joint=p(.116*k,.304,m+.041*f);
            beam(p(.079*k,.604,m),joint,.077*s,c,.054*s,8);
            beam(joint,foot,.055*s,c,.033*s,7);
            oval(...joint,.058*s,.073*s,.057*s,c,0,0,6);
            oval(...foot,.055*s,.048*s,.077*s,j?d:h,0,0,8);
          }
        }
        tube([p(0,.659,-.559),p(.043,.606+.136*j,-.731),p(.068,.19+.362*j,-.787)],.029*s,d,false,6,8);
      }
      animal(.267,1.21,0);animal(1.155,.863,1);animal(1.796,.589,2);
      for(let k of sides)joint([.046*k,2.213,.057],[.055*k,2.436,.01],.022,c);
      oval(0,2.491,.022,.097,.142,.218,c,0,-.281,11);
      beam([0,2.487,.128],[0,2.747,.215],.096,c,.067,9);
      oval(0,2.748,.216,.086,.088,.098,c,0,0,9);
      chip([0,2.746,.29],[0,2.723,.421],.052,h,.004);
      for(let j=0;j<4;j++){
        facet([0,2.841,.173+j*.034],.021,.053,.038,h);
        tube([[0,2.567,-.093],[0,2.701+j*.031,-.226],[0,2.472+j*.066,-.357]],.024,c,false,5,7);
      }
      contact(0,0,.86,1.143,3);
      // The donkey projects past the stone at both ends. Keep the corners clear.
      post(0,.875,.13,1.38);
      post(0,-.589,.22,1.26);
      contact(.065,-.893,.112,.286,1.08);
      break;
    }
    case 'baltica-5058728632':{
      const t=-1.094,c='#272a30',d='#13181b',l='#abb6bd';
      frame(0,0,t);
      bed(0,0,8.09,4.592,.199,d);
      loft([rect(.198,8.1,4.6),[[-4.05,.76,-2.3],[4.05,.51,-2.3],[4.05,.316,2.3],[-4.05,.56,2.3]]],c,[d,c,c,d]);
      for(let j=0;j<5;j++){
        const x=-2.71+.591*j;
        bar([x,.572,2.14],[x,.769,-2.188],.013,.011,slate);
      }
      glyphs('OSKARAM KALPAKAM',-1.91,.313,2.312,.166,salt);
      const pts=[[-2.015,.511,.019],[2.997,.412,.019],[-.729,3.199,.019]];
      plate(pts,[0,0,-.206],l,slate);
      for(let i=0;i<3;i++)bar(pts[i],pts[(i+1)%3],.031,.023,aluminium);
      // Etched half tones are represented as broken contours in the steel.
      const line=(p,w=.026,ink=darkSteel)=>{for(let j=1;j<p.length;j++)bar([...p[j-1],.034],[...p[j],.034],w,.012,ink)};
      line([[-.762,1.07],[-.588,1.342],[-.624,1.716],[-.709,1.928],[-.697,2.149],[-.498,2.236],[-.172,2.184],[-.077,2.026],[-.112,1.802],[-.014,1.684],[-.116,1.643],[-.149,1.417],[-.322,1.312],[-.335,1.098],[.36,.863]],.031);
      for(let j=0;j<8;j++){
        const a=j*.033;
        line([[-.687+a,1.861],[-.668+a,2.064],[-.51+a,2.171],[-.223+a*.44,2.105]],.021);
        line([[-.714-a,.797],[-.52-a*.43,1.155],[-.322,1.036],[-.081+a,.814]],.018);
      }
      line([[-.361,1.841],[-.22,1.873],[-.131,1.838]],.057);
      line([[-.293,1.577],[-.206,1.605],[-.083,1.531]],.059);
      line([[-.462,1.336],[-.332,1.318],[-.274,1.347]],.023);
      contact(0,0,8.1,4.6,.611);contact(.334,0,4.596,.269,3.149);
      break;
    }

    case 'baltica-85385179':{
      // The three greatcoats share an angular core. From the river side
      // the first man's forearms meet, two other profiles turn away.
      const t=-.613,c='#92625a',d='#653e37',l='#ac7967';
      frame(0,0,t);
      slab(0,0,3.461,3.808,.162,slate);
      stone(.162,3.311,3.722,5.814,c,.083);
      glyphs('LATVIEŠU',0,1.974,1.84,.217,paleRock);
      glyphs('STRĒLNIEKI',0,1.653,1.843,.215,paleRock);
      glyphs('1915 1920',0,1.181,1.853,.168,paleRock);
      contact(0,0,3.331,3.776,6.02);
      for(let j=0;j<3;j++){
        const y=j===0?12.305:j===1?12.012:12.122;
        side(t+j*2.094,0,.724);
        loft([oct(5.944,1.125,.864,.301),oct(7.163,1.183,.892,.291),oct(9.549,1.053,.766,.269),oct(y-1.036,1.166,.781,.311),oct(y-.587,.565,.532,.144)],c);
        for(let k of sides){
          chip([k*.627,5.987,.806],[k*.268,9.919,.726],.196,k<0?l:c,.096);
          chip([k*.977,y-1.091,.424],[k*.083,y-2.079,.871],.201,l,.052);
          const e=[k*1.058,y-2.512,.633],v=[k*.102,y-(j===0?1.992:j===1?3.116:2.611),1.024];
          beam([k*.997,y-1.218,.124],e,.344,c,.319,6);
          beam(e,v,.318,c,.198,6);
          facet(v,.198,.249,.193,l);
        }
        const h=[0,y,.171];
        head(...h,1.124,c,d,d,-.032+j*.062);
        if(j===2)beard(h,1.041,d,.57,.306);
        loft([oct(y+.294,.502,.467,.183,0,.126),oct(y+.581,.529,.499,.156,0,.194),oct(y+.691,.462,.48,.179,0,.219)],c);
        oval(0,y+.306,.59,.489,.073,.311,d,0,.151,11);
        aster([0,y+.496,.71],.171,l);
      }
      break;
    }
    case 'baltica-87182656':{
      const t=-.716,c='#a87a70',d='#80554d',g='#99948b',f='#706e64',top='#588577',deep='#355e54';
      frame(0,0,t);
      const h=Math.min(-.095,...path(20,u=>grade(13.915*sin(u*tau),13.915*cos(u*tau))-.16));
      disk(0,0,h,.109-h,14.12,shade,14.12,60);
      disk(0,0,.109,.108,13.886,c,13.886,60);
      const b=Math.min(-.084,grade(-7.4,20.648)-.168,grade(7.4,20.648)-.168);
      block(0,(b+.214)/2,16.226,14.912,.214-b,9.551,c);
      post(0,0,14.1,.109);
      post(0,0,13.867,.217);
      contact(0,16.226,14.912,9.551,.214);
      for(let j=0;j<10;j++){
        const w=18.217-j*.719;
        trim(.217+j*.161,w/2,w/2,.823,.163,j%2?c:redRock);
        contact(0,0,w,w,.380+j*.161);
      }
      // Granite courses, corner recesses, then four higher grey groups.
      block(0,3.525,0,11,3.51,9.2,c);
      trim(5.28,5,4.25,1.662,3.501,c);
      block(0,11.739,0,7.496,6,5.982,lightStone);
      contact(0,0,10.971,9.191,8.741);
      // The two long reliefs face the front at the edges of the steps.
      for(let k of sides){
        block(k*7.462,1.067,3.89,3,1.702,4.511,cream);
        contact(k*7.462,3.89,3,4.511,1.918);
        for(let j=0;j<7;j++){
          const x=k*7.471+(j-3)*.396,y=1.525+.134*cos(j*2.67);
          facet([x,y,6.205],.167,.201,.094,aged);
          chip([x,.327,6.206],[x+.057,y-.175,6.208],.226,aged,.146);
          chip([x,y-.323,6.251],[x+.147*k,y+.061,6.279],.071,shade,.024);
        }
      }
      block(0,6.961,4.278,5.235,3.114,.232,cream);
      glyphs('TĒVZEMEI',0,7.38,4.41,.426,soot);
      glyphs('UN BRĪVĪBAI',0,6.608,4.41,.397,soot);
      for(let k of sides)for(let m of sides){
        turn(t,4.254*k,3.461*m,Math.atan2(.657*k,m));
        for(let j=-1;j<=1;j++){
          const h=j===0?3.76:k===1&&m===1?2.405:2.971;
          crowd([j*.928,5.276,.29-.19*Math.abs(j)],h,redRock,ore,[[-.092,.012],[.101,.112]],[[-.172,.632,.102,-.131,.777,.219],[.213,.573,.081,.029,.573,.192]],m>0);
        }
      }
      for(let j=0;j<4;j++){
        const r=j%2?3.76:3.036;
        side(t,j*PI/2,r);
        for(let k of (j===0?[0]:[-1,0,1])){
          const a=k*1.321,b=k?.047:.333,h=k?4.857:5.782;
          crowd([a,8.776,b],h,g,f,[[-.087,-.051],[.041,.137]],[[-.246,.618,.058,-.173,.782,.157],[.19,.592,.035,.082,.387,.129]],false);
          profiles([[8.764,.71,.421,a,b],[10.903,.621,.435,a,b],[11.987,.497,.366,a,b]],g,9,.06);
        }
        if(j===0){
          ovalShield([.866,10.331,1.156],1.143,g,f);
          beam([-1,9,.943],[-1,13.601,.991],.059,g,.036,7);
          facet([-1,13.652,.99],.121,.378,.096,g);
        }
      }
      frame(0,0,t);
      for(let j=0;j<19;j++){
        const w=1-j*.0064;
        stone(14.7+j,3*w,2.5*w,1.003,j%4===1?'#d6c7ae':cream,.009);
      }
      for(let k of sides)bar([0,14.74,k*1.256],[0,33.701,k*1.117],.169,.035,slate);
      // Copper figure with raised arms and three faceted gilded stars.
      folds([0,33.682,.011],1.159,3.533,.861,top,deep,11);
      const p=torso([0,36.983,0],.911,top,deep,0,.079,[[-1.649,3.038,.103,-1.508,4.448,.101],[1.649,3.038,.103,1.508,4.448,.101]],false,false);
      for(let k of sides){
        hand(p(1.508*k,4.448,.101),.927,k,top);
        chip(p(k*.69,1.926,-.046),p(k*.782,-3.423,-.321),.302,deep,.224);
        tube([p(.266*k,3.461,.027),p(.412*k,3.183,.082),p(.561*k,2.473,-.056),p(.652*k,1.524,-.161)],.129,deep,false,6,10);
        aster([k*1.236,41.358,.119],.841,gilt);
      }
      oval(0,40.091,.033,.372,.238,.411,top,0,0,11);
      aster([0,41.868,.118],.832,gilt);
      joint([-1.122,41.29,.086],[0,41.804,.085],.063,brass);
      joint([1.122,41.29,.086],[0,41.804,.085],.063,brass);
      break;
    }

    case 'baltica-618451610':{
      const t=1.264,glass='#c9ddd0',rim='#a8c2b9',edge='#eef7e6',smoke='#76938b';
      frame(0,0,t);
      paving(8.661,6.68,.142,bluestone);
      contact(0,0,8.661,6.68,.142);
      for(let j=0;j<4;j++){
        const y=.218+j*.151,w=7.842-j*.833,d=6.15-j*.633;
        block(0,y,0,w,.152,d,j%2?slate:grey);
        contact(0,0,w,d,y+.076);
      }
      block(0,1.014,0,4.366,.54,3.866,slate);
      contact(0,0,4.366,3.866,1.284);
      block(0,8.897,0,2.857,15.276,2.233,rim);
      contact(0,0,3.04,2.461,16.43);
      for(let j=0;j<4;j++){
        side(t,j*PI/2);
        const z=j%2?1.428:1.116,w=j%2?2.314:2.952;
        for(let i=0;i<17;i++)for(let k of sides){
          const y=1.742+i*.904;
          block(k*w*.25,y,z,w*.5-.025,.878,.105,(i+j)%4===1?'#d4e5d8':glass);
          block(k*w*.25,y+.417,z+.057,w*.5-.071,.022,.016,edge);
        }
      }
      frame(0,0,t);
      const o=[0,19.181,0];
      for(let j=0;j<4;j++){
        const u=j*PI/2,p=(x,y,z)=>[x*cos(u)+y*sin(u),o[1]+y*cos(u)-x*sin(u),z];
        const outline=[[-.82,.328],[-1.012,2.231],[-1.597,3.706],[-1.597,4.319],[1.597,4.319],[1.597,3.706],[1.012,2.231],[.82,.328]];
        plate(outline.map(([x,y])=>p(x,y,-.955)),[0,0,1.91],glass,rim);
        for(let k of sides){
          for(let i=0;i<3;i++){
            const a=outline[i],b=outline[i+1];
            bar(p(a[0]*k,a[1],.987),p(b[0]*k,b[1],.987),.079,.052,edge);
          }
        }
        for(let [y,r] of [[2.231,1.012],[3.706,1.597],[4.247,1.597]])bar(p(-r,y,.981),p(r,y,.981),.039,.021,rim);
        bar(p(0,1,.981),p(0,4.229,.981),.04,.021,rim);
      }
      for(let k of sides){
        side(t,k<0?PI:0);
        const p=(x,y,z=1.17)=>[x,19.181+y,z];
        beam(p(0,0,.744),p(0,0,1.089),1.282,rim,1.282,36);
        hoop(...p(0,0,1.074),1.227,.072,edge);
        hoop(...p(0,0,1.104),1.063,.046,smoke);
        glyphs('E',-.101,19.153,1.122,1.448,edge);
        tube([p(-.731,-.438),p(.357,-.592),p(.512,-.311),p(.4,.116)],.14,smoke,false,7,9);
        bar(p(.4,.094),p(.371,.919),.087,.112,smoke);
        bar(p(.137,.288),p(.655,.277),.081,.106,smoke);
        facet(p(.403,.129),.141,.159,.117,smoke);
      }
      break;
    }
    case 'baltica-60696082':{
      const t=1.333,c='#bd9783',d='#8d675a',l='#d6ad92';
      frame(0,0,t);
      paving(8.719,3.449,.163,grey);
      block(0,.227,0,8.561,.135,3.156,shade);
      contact(0,0,8.719,3.449,.163);
      contact(0,0,8.561,3.156,.2945);
      for(let k of sides){
        turn(t,0,0,-k*.137);
        bed(k*2.063,0,4.128,.721,4.989,c);
        for(let j=0;j<5;j++)block(k*2.061,.767+.933*j,.371,4.083,.917,.041,j%2?c:'#ba9582');
        block(k*.043,2.627,.396,.067,4.66,.097,d);
        if(k>0){
          // Relief silhouette in profile, cropped below the collar.
          const silhouette=[[.69,2.118],[1.047,2.658],[1.629,2.854],[1.577,3.004],[1.352,3.09],[1.447,3.259],[1.312,3.401],[1.401,3.561],[1.226,3.652],[1.536,3.988],[1.61,4.278],[1.991,4.559],[2.536,4.542],[2.921,4.304],[3.021,3.884],[2.81,3.474],[2.796,3.093],[3.183,2.703],[3.418,2.292]];
          plate(silhouette.map(([x,y])=>[x,y,.378]),[0,0,.114],oxide,low);
          oval(2.221,3.794,.499,.633,.691,.1,green,.15,0,13);
          oval(2.421,3.609,.59,.151,.201,.037,oxide,.05,0,8);
          chip([1.61,3.984,.562],[1.976,3.959,.611],.068,low,.046);
          chip([1.387,3.522,.555],[1.998,3.311,.627],.099,low,.073);
          bar([1.784,2.886,.498],[2.457,2.364,.537],.096,.058,green);
          glyphs('EDUARD VILDE',2.051,1.855,.431,.218,soot);
          print([2.025,1.14,.409],2.446,d,6);
        }else{
          for(let j=0;j<3;j++){
            const y=.434+j*1.442;
            block(-2.065,y+.018,.432,3.883,.06,.066,d);
            for(let i=0;i<7;i++){
              const x=-3.713+.541*i,h=.964+.191*cos(j*2.376+i*.98);
              const ink=i%3?l:c;
              chip([x,y+.054,.437],[x+.093,y+h-.14,.454],.254,ink,.189);
              facet([x+.076,y+h,.478],.137,.162,.069,ink);
              chip([x+.049,y+h*.771,.52],[x+.364,y+h*.533+.16*j,.518],.071,ink,.034);
              if(i%2===j%2)bar([x-.167,y+.149,.522],[x+.108,y+1.263,.544],.031,.026,d);
            }
          }
        }
      }
      break;
    }
    case 'baltica-3265945320':{
      const t=.793,blue='#305473',ink='#24272a';
      frame(0,0,t);
      slab(0,0,4.881,3.488,.171,grey);
      pedestal([[.171,4.582,3.158,.18,shade],[.351,4.238,2.819,.169,grey],[.52,3.891,2.45,.24,ink]]);
      contact(0,0,4.244,2.98,.764);
      block(-.892,6.76,0,.819,12,.813,lightStone);
      disk(.891,0,.76,12,.447,blue,.447,24);
      for(let j=0;j<14;j++){
        block(-.892,1.127+j*.76,0,.831,.748,.826,j%2?ice:salt);
        disk(.891,0,1.123+j*.76,.024,.453,darkSteel,.453,22);
      }
      for(let k of sides){
        const a=.891*k;
        post(a,0,.5,12.76);
        for(let i of sides){
          block(a,12.028,i*.401,1.106,.729,.193,ink);
          for(let n=0;n<6;n++)for(let j=0;j<(k<0?1:2);j++){
            const x=a-.413+.166*n,y=12.019+(k<0?0:.14-.272*j),z=i*.506;
            for(let m of sides){
              block(x+.039*m,y,z,.017,.167,.01,'#9d7658');
              block(x,y+.081*m,z,.089,.014,.01,'#ad7652');
            }
            if(n%2===1)block(x,y,z,.087,.021,.01,'#8a5b44');
          }
        }
      }
      break;
    }

    case 'baltica-10720712362':{
      const t=2.367,c='#888982',d='#60635f',l='#a3a49c';
      frame(0,0,t);
      bed(0,0,9.437,3.071,.299,slate);
      glyphs('KONSTANTIN PÄTS',0,.166,1.542,.142,salt);
      loft([[.277,.701,.724,.293,.284],[.619,.888,1.027,.373,.067],[1.09,1.035,1.159,.382,-.047],[1.58,1.087,1.199,.386,-.106],[2.082,1.039,1.163,.437,-.099],[2.533,.843,.92,.41,-.062],[2.782,.408,.588,.26,-.072]].map(([y,w,r,a,b])=>oct(y,w,r,a,0,b)),c,[c,c,l,c,d,c,c,l]);
      for(let k of sides){
        const v=(x,h,z)=>[x*k,h,z];
        facet(v(1.043,1.284,-.081),.189,.319,.248,c);
        chip(v(1.159,1.483,.064),v(1.111,1.088,.096),.058,d,.034);
        plate([v(.068,1.669,1.103),v(.307,1.792,1.091),v(.753,1.639,.998),v(.715,1.557,1.044),v(.162,1.612,1.139)],[0,0,.114],l,c);
        chip(v(.143,1.532,1.189),v(.567,1.492,1.104),.048,d,.039);
        facet(v(.372,1.526,1.149),.058,.044,.03,graphite);
        plate([v(.103,1.302,1.107),v(.667,1.43,1.076),v(.91,1.261,.894),v(.553,.807,1.082),v(.351,1.017,1.188)],[0,0,.062],c,d);
        chip(v(.128,1.169,1.329),v(.542,.684,1.082),.056,d,.018);
        facet(v(.136,1.074,1.363),.122,.066,.121,d);
        for(let j=0;j<6;j++)chip(v(.653+.045*j,2.369-.062*j,.571),v(1.022,1.633,.297-.055*j),.057,d,.032);
      }
      prism([[-.08,1.747,1.062],[.08,1.747,1.062],[0,1.769,1.184]],[[-.191,1.096,1.291],[.191,1.096,1.291],[0,1.037,1.539]],l);
      tube([[-.344,.741,1.173],[-.104,.814,1.227],[.106,.814,1.227],[.344,.741,1.173]],.032,d,false,5,9);
      facet([0,.52,1.078],.433,.203,.113,c);
      contact(0,0,2.244,2.601,2.79);
      break;
    }
    case 'baltica-746289352':{
      const t=1.666,c='#634b37',d='#362f27',l='#a07853';
      frame(0,0,t);
      const footing=k=>grade(.131*k,.264*k)+.012;
      for(let k of sides){
        const f=[.131*k,footing(k),.264*k];
        boot(.061*k,d,...f,1.071);
        trousers([.104*k,.926,0],[.137*k,.512,.199*k+.074],add(f,[0,.099,0]),.116,c,d);
      }
      const p=torso([0,.93,0],.249,c,d,-.034,.011,[[-1.469,.619,.342,-.61,1.407,1.196],[1.378,.793,-.176,1.359,-.274,-.377]],true,false);
      oval(0,1.187,.068,.212,.29,.145,c,0,0,14);
      for(let k of sides){
        for(let j=0;j<5;j++)oval(.066*k,1.042+.097*j,.174+.04*sin(j*.897),.024,.024,.02,brassEdge,0,0,8);
        oval(...p(.143*k,2.858,.381),.036,.021,.021,d,.317*k,0,8);
      }
      tube([p(-.205,2.784,.368),p(-.036,2.737,.419),p(.228,2.814,.372)],.008,l,false,5,8);
      disk(-.012,0,1.741,.031,.183,d,.185,21);
      disk(-.012,0,1.771,.176,.133,d,.157,19);
      disk(-.012,0,1.788,.041,.142,c,.143,19);
      const broom=[-.40,1.689,-.331];
      joint(p(-.61,1.407,1.196),broom,.026,c);
      for(let n=0;n<5;n++)chip(add(broom,[-.087,.034*n,.025]),add(broom,[.101,.041*n,-.021]),.024,d);
      for(let j=0;j<3;j++)hoop(-.353,1.283,-.226-j*.019,.279-j*.033,.014,d,0,.371,19);
      joint([-.331,1.548,-.231],[-.251,1.487,-.066],.024,d);
      for(let j=0;j<4;j++){
        const a=j%2?.127:-.127,b=-.71-.37*j;
        oval(a,grade(a,b)+.011,b,.062,.015,.123,l,0,0,9);
      }
      post(0,0,.326,1.95);
      break;
    }
    case 'baltica-775254092':{
      const c='#536651',d='#334435',h='#857354';
      frame(0,0,-.184);
      slab(0,0,.818,1.554,.12,grey);
      stone(.12,.702,1.421,.842,lightStone,.016);
      block(0,.983,0,.645,.043,1.269,d);
      oval(0,1.563,-.016,.137,.167,.373,c,0,.061,12);
      oval(0,1.573,-.291,.156,.159,.159,c,0,0,11);
      oval(0,1.567,.224,.114,.183,.162,c,0,0,12);
      for(let k of sides){
        const a=[.088*k,1.599,-.297],b=[.107*k,1.421,-.181+.046*k],e=[.083*k,1.275,-.371+.049*k],f=[.082*k,1.044,-.286+.076*k];
        beam(a,b,.089,c,.048,8);beam(b,e,.061,c,.026,7);beam(e,f,.026,c,.017,7);
        const g=[.077*k,1.318,.215+.069*k],v=[.081*k,1.038,.259+.138*k];
        beam([.073*k,1.601,.218],g,.052,c,.024,8);beam(g,v,.024,c,.014,7);
        for(let b of [v,f])beam(b,add(b,[0,-.038,.018]),.019,d,.039,7);
      }
      chip([0,1.642,-.399],[0,1.599,-.506],.052,d,.013);
      beam([0,1.639,.228],[-.018,1.931,.375],.105,c,.062,11);
      oval(-.012,1.941,.42,.084,.086,.124,c,0,.282,11);
      beam([0,1.94,.451],[.035,1.871,.629],.069,c,.042,9);
      oval(.034,1.873,.627,.041,.032,.04,h,0,0,10);
      for(let k of sides){
        oval(k*.084,2.042,.35,.042,.118,.026,c,-k*.51,-.203,9);
        chip([.041*k,1.984,.386],[.131*k,2.114,.338],.026,d,.005);
        facet([.076*k,1.953,.484],.013,.016,.013,d);
      }
      // Keep the stone rim below the bronze body and raised head.
      contact(0,0,.702,1.421,.962);
      contact(0,0,.645,1.269,1.0045);
      contact(0,-.03,.312,.84,1.74);
      contact(0,.366,.252,.204,2.14);
      contact(.018,.567,.132,.2,1.94);
      break;
    }
    case 'baltica-3116991450':{
      const c='#555347',d='#333833',l='#82735c';
      frame(0,0,-.569);
      slab(0,0,4.462,2.067,.149,'#856c61');
      glyphs('A H TAMMSAARE',-.085,.081,1.042,.098,cream);
      for(let k of sides)block(k*1.257,.452,-.308,.322,.621,.697,d);
      block(0,.814,-.318,3.491,.149,.866,c);
      block(0,1.264,-.678,3.421,.841,.118,c,0,0,-.075);
      for(let j=0;j<4;j++)block(0,1.049+j*.166,-.606,3.317,.023,.024,d);
      for(let k of sides){
        const f=[-.233+.263*k,.297,.643-.126*k];
        trousers([-.233+.16*k,1.043,-.211],[-.174+.244*k,1.027,.429],f,.203,c,d);
        boot(.207*k,d,f[0],.148,f[2],1.646);
        profiles([[.376,.146,.257,-.231+k*.425,.177],[1.059,.174,.395,-.176+k*.298,.051],[1.64,.126,.236,-.226+k*.267,-.095]],c,9,.061);
      }
      const p=torso([-.196,1.068,-.21],.376,c,d,.078,.512,[[-1.082,.617,.849,.709,.49,1.317],[1.153,.609,.642,-.741,.661,1.178]],true,false);
      lapels(p(.037,1.621,.221),.365,c,d);
      const a=p(.061,3.041,.526);
      swept(a,.371,c);
      for(let k of sides){
        hoop(...add(a,[.067*k,-.011,.154]),.053,.009,d,.16,.086*k,15);
        chip(add(a,[.009*k,-.077,.164]),add(a,[.096*k,-.116,.139]),.023,l,.006);
      }
      contact(0,-.344,3.461,.922,1.731);contact(-.211,.281,1.24,1.221,2.419);
      break;
    }

    case 'baltica-325090882':{
      const t=-1.254,c='#897f7c',d='#5c5554',l='#a69891';
      frame(0,0,t);
      slab(0,0,3.193,2.021,.57,slate);
      glyphs('ADOMAS MICKEVIČIUS',0,.327,1.018,.154,salt);
      const col='#7c706e';
      disk(-.904,.285,.566,1.276,.457,col,.457,20);
      disk(-.904,.285,1.833,.071,.427,d,.427,20);
      disk(-.932,.285,1.893,1.234,.458,col,.458,20);
      post(-.921,.285,.464,3.121);
      profiles([[.569,.844,.737,.454,-.169],[1.27,.886,.728,.424,-.131],[2.681,.734,.622,.328,-.101],[3.944,.651,.483,.249,-.053],[4.32,.431,.297,.057,-.106]],c,22,.05);
      for(let j=0;j<10;j++){
        const u=j/9;
        chip([-.412+1.593*u,.606,.207+.387*sin(PI*u)],[-.155+.911*u,3.683,.176+.248*sin(PI*u)],.097,j%4===2?d:l,.036);
      }
      const p=torso([.287,2.756,-.048],.624,c,d,-.578,.214,[[-1.756,.483,.361,-1.829,.631,.681],[.816,.766,.968,-1.728,.764,.741]],false,false);
      const h=p(-.578,3.042,.236);
      swept(h,.676,c,-1);
      curls(h,.663,d,11);
      for(let k of sides){
        tube([add(h,[k*.178,.244,-.041]),add(h,[k*.293,.115,.083]),add(h,[k*.277,-.148,.031]),add(h,[k*.214,-.333,-.164])],.074,c,false,6,11);
        chip(p(k*.766-.364,2.169,.333),p(-.447,1.133,.772),.149,l,.047);
      }
      palm(p(-1.759,.733,.764),.226,l);
      for(let j=0;j<4;j++)tube([p(.318,2.349,.199),p(.402,.849,.974+j*.071),p(.926,-.322,.613-j*.051)],.081,j===1?d:c,false,6,9);
      contact(.37,-.081,1.722,1.487,4.798);
      break;
    }
    case 'baltica-325083016':{
      const t=-1.395,l='#f7f7ed',c='#e3e5df',d='#c0c5bd';
      frame(0,0,t);
      // Splayed bases follow the ridge independently below the shared cap.
      for(let k=-1;k<=1;k++){
        turn(t,k*3.273,-.361*k*k,.179*k);
        const h=k?10.876:12;
        bed(0,0,3.388,2.474,1.415,c);
        stone(1.415,3.388,2.474,.562,c,.147);
        loft([oct(1.977,1.443,1.047,.114),oct(2.719,1.36,.981,.129),oct(3.091,1.091,.769,.117),oct(4.121,.652,.577,.053),oct(h-3.373,.428,.417,.054),oct(h-.17,.427,.418,.046),oct(h,.416,.412,.049)],c,[l,c,l,c,c,d,c,c]);
        const y=h-2.238;
        for(let j of sides){
          const p=(x,v)=>[k===0?j*x:.904*j*x,y+v,-.378];
          plate([p(.211,-.988),p(.487,-.633),p(.851,-.464),p(1.953,-.399),p(1.953,.406),p(.743,.427),p(.471,.652),p(.211,1.073)],[0,0,.756],l,c);
          block(k===0?j*1.921:j*1.741,y,0,.093,.823,.782,c);
        }
        contact(0,0,2.51,1.947,3.35);
      }
      frame(0,0,t);
      bed(0,1.321,4.236,.811,1.538,c);
      stone(1.538,4.204,3.41,.319,c,.126);
      print([0,.881,1.734],2.417,d,4);
      break;
    }
    case 'baltica-1756187176':{
      const t=2.786,c='#665045',d='#493933',l='#8d6b52';
      frame(0,0,t);
      slab(0,0,1.514,1.314,.178,grey);
      profiles([[.152,.569,.462],[.538,.471,.386,-.115,.031],[1.532,.288,.314,-.102,0],[2.524,.336,.283,.057,.014],[3.291,.236,.208,.149,-.054]],d,7);
      // Petal-like planes close up into a narrow profile seen from the side.
      for(let j=0;j<7;j++){
        const u=j/6,a=-.099+.271*u,b=.149+j*.43,w=[.695,.843,.789,.737,1.024,.913,.511][j];
        for(let k of sides){
          const p=(x,v,z)=>[a+x*k,b+v,z+.104*k*sin(j)];
          const shape=[p(.031,.057,.051),p(w*.59,.178,.274),p(w,.529+.192*k,.106),p(w*.663,.742,-.199),p(.094,.639,-.233)];
          const peak=p(.293,.399,.517-.213*u);
          for(let n=0;n<5;n++)face([shape[n],shape[(n+1)%5],peak],n===1?l:n===3?d:c);
          plate(shape,[0,.011,-.141],d,c);
        }
      }
      for(let j=-2;j<=2;j++){
        const a=.144*j+.187;
        prism([[.086,3.132,.187],[.312,3.14,.057],[.147,3.139,-.205]],[[a-.047,3.781-.112*Math.abs(j),.113],[a+.047,3.787-.111*Math.abs(j),.079],[a,3.717-.119*Math.abs(j),-.136]],j%2?c:l);
      }
      contact(0,0,1.367,1.038,3.737);
      break;
    }

    case 'baltica-3914381874':{
      const t=-2.359,c='#6f5744',d='#47382e',l='#ad8150';
      frame(0,0,t);
      bed(0,0,1.934,1.349,.181,bluestone);
      block(0,.224,0,1.905,.086,1.327,grey);
      plaque(0,.152,.681,.419,.161,d,brassEdge,3);
      // Calf muscles and hocks sit aft of the knees. Only the pup looks up.
      for(let [x,z,turnBy,s,reach,nod] of [[-.486,-.129,-.247,.991,-1,-.067],[.427,-.029,.117,1.048,1,.067],[-.061,.239,.361,.631,-1,.316]]){
        turn(t,x,z,turnBy);
        const at=(a,y,b)=>[a*s,.264+y*s,b*s];
        const faceAt=(a,y,b)=>at(a,.719+y*cos(nod)+b*sin(nod),.314+b*cos(nod)-y*sin(nod));
        oval(...at(0,.471,-.022),s*.139,s*.164,s*.309,c,0,-.046,11);
        oval(...at(0,.488,-.258),s*.135,s*.132,s*.144,c,0,0,10);
        oval(...at(0,.479,.165),s*.123,s*.187,s*.142,c,0,0,10);
        beam(at(0,.544,.179),faceAt(0,0,.021),s*.126,c,s*.078,9);
        oval(...faceAt(0,.016,.043),s*.104,s*.104,s*.132,c,0,nod,11);
        beam(faceAt(0,.011,.097),faceAt(0,-.01,.236),s*.085,c,s*.054,8);
        oval(...faceAt(0,.006,.248),s*.053,s*.036,s*.046,l,0,0,9);
        for(let k of sides){
          oval(...faceAt(.106*k,-.034,.018),.035*s,.146*s,.076*s,d,k*.116,-.324,9);
          facet(faceAt(.079*k,.046,.123),.016*s,.015*s,.021*s,d);
          const bend=reach*k,e=at(k*.088,.241,.136+.083*bend),w=at(k*.089,.051,.177+.147*bend);
          beam(at(.062*k,.481,.169),e,.057*s,c,.031*s,9);
          beam(e,w,.032*s,c,.021*s,7);
          const knee=at(k*.101,.312,-.148-.014*bend),hock=at(k*.093,.177,-.323-.091*bend),heel=at(k*.101,.049,-.283-.129*bend);
          beam(at(k*.061,.49,-.23),knee,.097*s,c,.061*s,8);
          beam(knee,hock,.069*s,c,.032*s,8);beam(hock,heel,.033*s,c,.022*s,7);
          for(let v of [w,heel])oval(...add(v,[0,-.019*s,.03*s]),s*.039,s*.034,s*.066,c,0,0,8);
        }
        tube([at(0,.533,-.317),at(.047,.587,-.482),at(.124,.692,-.563),at(.169,.793,-.592)],.019*s,c,false,6,10);
      }
      contact(0,0,1.839,1.241,1.139);
      break;
    }
    case 'baltica-89501116':{
      const t=-1.537,c='#716a63',d='#4c4945',l='#928781';
      frame(0,0,t);
      const y=Math.min(-.137,...path(16,u=>grade(3.481*sin(tau*u),3.481*cos(tau*u))-.122));
      disk(0,0,y,.165-y,3.49,shade,3.49,64);
      disk(0,0,.164,.045,3.371,grey,3.371,64);
      for(let r of [2.676,3.138,3.329])hoop(0,.207,0,r,.018,slate,PI/2,0,64);
      around(96,(u,j)=>{
        const a=j%8===0?2.613:j%4===0?2.796:2.984;
        bar(radial(u,a,.211),radial(u,3.131,.211),j%8===0?.042:.017,.016,slate);
        if(j%8===0)facet(radial(u,3.221,.228),.057,.041,.061,d);
      });
      const ramp=[[-1.911,.22,-1.823],[1.911,.22,-1.823],[1.929,.22,2.309],[-1.929,.22,2.309]];
      prism(ramp,ramp.map(([x,y,z])=>[x*.89,z<0?1.112:.343,z*.97]),lightStone);
      block(0,.744,-.131,2.574,.667,2.694,c);
      glyphs('MINDAUGAS',0,.879,1.231,.133,salt);
      contact(0,0,3.525,3.826,1.105);
      block(0,2.174,-.812,2.149,2.193,.592,d);
      block(0,1.669,-.171,2.179,1.199,1.438,c);
      for(let k of sides){
        block(k*.928,2.102,-.244,.272,1.947,1.425,d);
        block(k*.933,3.092,-.23,.34,.076,1.503,c);
        boot(.184*k,d,.381*k,1.073,.806,1.773);
      }
      folds([0,1.165,.394],.906,1.439,.583,c,d,11);
      const p=torso([0,2.461,-.124],.54,c,d,.011,-.04,[[-1.46,.636,.177,-1.414,1.521,1.133],[1.511,.876,.021,1.284,.673,1.241]],true,false);
      beard(p(.011,3.039,-.04),.551,d,1.047,.39);
      disk(0,-.156,4.187,.241,.294,c,.34,13);
      around(10,u=>facet(add([0,4.422,-.156],radial(u,.301,0)),.058,.15,.061,l));
      for(let k of sides){
        tube([p(.468*k,2.38,.431),p(.616*k,1.529,.633),p(.488*k,.538,.736),p(.952*k,.018,1.272)],.052,l,false,6,11);
        chip(p(.823*k,2.175,.06),p(1.58*k,-2.434,.365),.218,c,.117);
      }
      const orb=p(1.284,.973,1.241);
      oval(...orb,.214,.215,.21,l,0,0,12);
      joint(add(orb,[0,.163,0]),add(orb,[0,.379,0]),.021,d);
      joint(add(orb,[-.086,.311,0]),add(orb,[.086,.311,0]),.019,d);
      joint(p(-1.414,.097,1.133),p(-1.414,3.027,1.133),.042,l);
      facet(p(-1.414,3.139,1.133),.131,.226,.121,c);
      contact(0,-.162,2.271,2.069,4.352);
      break;
    }

    case 'baltica-1616746326':{
      const t=-1.617,c='#756350',d='#4b4037',l='#ae8a57';
      frame(0,0,t);
      const g=Math.min(-.117,...path(12,u=>grade(1.52*sin(tau*u),1.52*cos(tau*u))-.103));
      for(let [y,y2,w,r,col] of [[g,.176,1.615,1.615,grey],[.176,.357,1.392,1.392,lightStone],[.357,.51,1.198,1.191,grey],[.51,.796,.846,.741,shade],[.796,1.213,.673,.673,lightStone],[1.213,1.397,.71,.603,gneiss],[1.397,7.981,.536,.397,'#dad3bf'],[7.981,8.106,.472,.53,grey],[8.106,8.267,.557,.597,lightStone],[8.267,8.506,.588,.454,shade]])disk(0,0,y,y2-y,w,col,r,32);
      post(0,0,1.412,.529);post(0,0,.667,8.529);
      for(let j=0;j<7;j++)disk(0,0,1.5+.919*j,.017,.543-.019*j,shade,.543-.019*j,28);
      plaque(0,.993,.686,.574,.222,oxide,brassEdge,3);
      oval(0,8.899,0,.601,.597,.604,'#cf9944',0,0,21);
      const right=[.042,9.483,.017],left=[-.179,9.802,-.641];
      stance([.119,10.85,-.013],[.129,10.217,.107],right,.166,c);
      stance([-.109,10.86,-.086],[-.186,10.309,-.019],left,.171,c);
      const p=torso([0,10.771,-.053],.426,c,d,.138,.266,[[-1.223,1.739,.606,.019,2.871,1.241],[1.031,1.776,1.038,.129,3.107,1.952]],true);
      folds([0,10.543,-.071],.321,.692,.284,c,d,7);
      const mouth=p(.135,2.803,.661),horn=add(mouth,[.021,.456,1.597]);
      beam(mouth,mix(mouth,horn,.798),.029,l,.046,11);
      beam(mix(mouth,horn,.785),horn,.042,l,.229,15);
      beam(horn,add(horn,[.001,.009,.022]),.202,d,.202,15);
      for(let k of sides){
        const root=p(k*.641,2.091,-.387);
        const arch=u=>add(root,[k*(1.293*u+.143*sin(PI*u)),.869*u+.169*sin(PI*u),-1.149*u]);
        tube(path(15,u=>arch(15*u/14)),.081,c,false,6,15);
        for(let j=0;j<12;j++){
          const u=(j+1)/12,a=arch(u-.078),b=arch(u),tip=add(b,[.281*k,-1.114+.705*u,-.114-.609*u]);
          const m=add(mix(a,tip,.56),[.124*k,-.044,-.078]);
          plate([a,b,m,tip,add(m,[k*-.145,.017,.064])],[0,-.021,-.023],j%3?c:l,d);
          joint(mix(a,b,.5),tip,.017,l);
        }
      }
      break;
    }
    case 'baltica-60464945':{
      const t=-1.706,c='#413b37',d='#292929',l='#6e6254',plinth='#934e41';
      frame(0,0,t);
      slab(0,0,5.254,3.609,.227,ore);
      stone(.227,4.886,3.264,4.597,plinth,.084);
      block(0,4.906,0,4.814,.183,3.138,c);
      contact(0,0,4.894,3.25,4.997);
      glyphs('GEDIMINAS',0,1.948,1.61,.286,'#b89778');
      print([0,1.343,1.623],1.703,'#b78967');
      // Heraldic wolf, modelled in shallow planes above the dedication.
      const wolf=pts=>plate(pts.map(([x,y])=>[x,y,1.591]),[0,0,.119],ore,d);
      wolf([[-1.54,3.783],[-1.313,3.604],[-.403,3.724],[.698,3.518],[1.143,3.868],[.956,3.361],[.129,3.242],[-.563,3.037],[-1.105,3.157]]);
      wolf([[-1.441,3.596],[-1.626,4.21],[-1.108,3.964],[-.842,4.221],[-.961,3.508],[-1.137,3.148]]);
      for(let k of sides)for(let j of sides){
        const a=.721*k+.157*j;
        chip([a,3.406,1.649],[a+.194*k,2.72+.131*j,1.656],.105,ore,.053);
      }
      for(let k of sides){
        side(t,k*PI/2,2.397);
        for(let j of sides){
          const y=2.611+j*.796;
          oval(0,y,0,.581,.612,.107,ore,0,0,15);
          hoop(0,y,.076,.548,.042,redRock,0,0,24);
          facet([0,y,.119],.257,.389,.114,plinth);
          chip([-.133,y+.098,.214],[-.321,y-.083,.216],.062,redRock,.031);
        }
      }
      turn(t,-.413,-.619,1.455);
      const horse=mount(4.981,3.045,c,d,0,.193);
      reins(horse,3.045,d);
      turn(t,-.579,.537);
      for(let k of sides){
        const f=[k*.381,5.005,k*.207];
        stance([k*.183,7.183,-.034],[k*.299,6.235,.182+k*.177],f,.287,c);
        boot(k*.198,d,...f,2.329);
        beam(add(f,[0,.181,0]),add(f,[0,.953,.066]),.164,d,.222,9);
      }
      profiles([[5.139,.72,.269,.154,-.457],[5.939,.691,.279,.124,-.289],[7.753,.638,.374,.058,-.235],[8.531,.609,.3,-.137,-.133]],c,13,.084);
      folds([0,6.466,-.023],.587,1.019,.411,c,d,8);
      const p=torso([0,7.22,.025],.638,c,d,-.267,.446,[[-1.743,1.846,1.261,-2.257,1.614,2.579],[1.166,.856,.349,1.278,.553,.847]],true,false);
      const h=p(-.261,3.029,.451);
      beard(h,.657,d,.931,.381);
      beam(add(h,[0,.068,0]),add(h,[0,.554,.017]),.331,c,.051,12);
      disk(h[0],h[2],h[1]+.051,.108,.361,l,.346,18);
      for(let k of sides){
        chip(p(k*.822-.19,2.211,.31),p(-.169,1.403,.994),.152,l,.074);
        oval(...p(.916*k-.176,2.194,.164),.253,.094,.356,c,.18*k,0,10);
      }
      disk(0,.061,7.428,.174,.46,d,.456,18);
      const a=p(1.278,.553,.847),tip=add(a,[1.407,-2.151,.211]);
      joint(add(a,[-.172,.317,0]),a,.072,l);
      bar(add(a,[-.374,-.407,0]),add(a,[.507,.114,0]),.09,.114,l);
      beam(a,tip,.112,c,.034,5);
      facet(tip,.048,.086,.046,d);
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
