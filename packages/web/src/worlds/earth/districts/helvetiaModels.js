import * as T from 'three';
import {sculpture,reliefFinish} from './artGeometry.js';

// Sculptural studies in World metres. See helvetiaArt for artwork, artist,
// material and location sources. Relief and fine detail are interpretive.
// Each model remains local to its own loaded cell.
const tau=2*Math.PI;
const {cos,sin,PI}=Math;

const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const vec=p=>new T.Vector3(...p);

// One indexed mesh per work. A shared local frame keeps rotated details,
// ground contacts and the world collision shapes on the same axes.
export function helvetia({id,x,z,work},ground,{parent},store,offset){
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
    // Match the circular Jardin Anglais rim without blocking the walk along it.
    if(id==='helvetia-664910728')return post(0,0,w,y+.087);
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
  switch(id){

    case 'helvetia-2368669635':{
      // The head rolls forward and then back into the flattened handle.
      // A narrow edge bevel carries a bright line across each shoulder.
      frame(0,0,-2.918);
      const c='#8299a8',gleam='#d9e3e5';
      const stem=[[1.587,.641,.079,0,.176],[1.879,.656,.112,0,.107],[2.227,.575,.13,0,-.036],[2.49,.391,.133,0,-.122],[2.835,.257,.129,0,-.149],[3.413,.209,.112,0,-.08],[4.678,.227,.113,0,.072],[5.736,.28,.121,0,.159],[6.9,.366,.143,0,.203],[7.444,.409,.168,0,.199],[7.736,.384,.166,0,.181],[7.921,.26,.136,0,.167],[8,.067,.067,0,.153]];
      profiles(stem,c,26);
      const strip=(row,u)=>[(row[3]||0)+row[1]*sin(u),row[0],row[4]+row[2]*1.026*cos(u)];
      for(let [a,w,col] of [[-.912,.167,gleam],[-.637,.073,aluminium],[-.233,.349,steel],[.279,.274,cool],[.933,.061,gleam],[1.432,.083,white],[2.481,.302,steel],[3.848,.142,pale]])grid(3,stem.length-1,(u,v)=>strip(stem[Math.round(v*(stem.length-1))],a+u*w),col);
      for(let j=0;j<4;j++){
        const a=(j-1.5)*.366;
        const tines=[[-1.62,.031,.043,a*.971,-.136],[-.14,.074,.061,a,.058],[.613,.082,.071,a,.182],[1.203,.086,.075,a,.219],[1.467,.091,.079,a,.205],[1.557,.113,.079,a,.193],[1.608,.148,.076,a*.938,.169],[1.721,.16,.08,a*.824,.154]];
        profiles(tines,j%2?steel:c,13);
        for(let u of [-.639,.831])grid(1,7,(v,k)=>strip(tines[Math.round(k*7)],u+.296*v),gleam);
      }
      contact(0,.052,1.299,.362,2.477);contact(0,.032,.608,.414,7.977,0,2.019);
      break;
    }
    case 'helvetia-2995879219':{
      frame(0,0,.294);
      const c='#564237',d='#312c29',g='#936f4b';
      slab(0,0,1.082,.87,.104,ash);
      bronzed(0,.104,0,.861,.716,.068,c);post(0,0,.354,1.847);
      for(let k of sides){
        const x=.127*k;
        profiles([[.26,.104,.116,x,-.019],[.387,.107,.123,x,-.007],[.641,.112,.119,.094*k,.064],[.899,.113,.136,.099*k,.046],[1.057,.11,.121,.083*k,.003]],c,13,.073);
        boot(k*1.014,d,x,.19,-.037,1.031);
        chip([x,.32,.119],[k*.094,.821,.173],.021,g,.006);
      }
      coat([0,.162,0],1.632,c,d,.337,.018);collar([0,.162,0],1.632,washed);
      limb([-.156,1.383,.019],[-.268,1.141,-.048],[-.304,1.029,.189],.071,c,.543);
      limb([.143,1.394,.024],[.237,1.153,-.087],[.138,1.157,.127],.074,c,.489);
      tube([[-.378,.146,.248],[-.311,.782,.197],[-.305,1.036,.189],[-.348,1.093,.188],[-.424,1.077,.213],[-.428,1.026,.213]],.0165,g,false,7,26);
      portrait([.014,1.633,.075],.221,washed,d,.41);
      for(let k of sides){
        chip([.014,1.581,.169],[.014+.042*k,1.571,.161],.016,d,.011);
        for(let j=0;j<4;j++)oval(.014+.084*k,1.617-.019*j,.027+.017*j,.021,.035,.035,d,0,0,7);
      }
      block(.007,1.423,.125,.088,.034,.029,d,0,-.115);
      oval(.022,1.694,.06,.161,.019,.164,d,-.102,0,19);
      profiles([[1.688,.116,.119,.028,.055],[1.76,.11,.118,.031,.061],[1.813,.073,.087,.04,.06],[1.834,.027,.031,.04,.055]],c,17);
      oval(.024,1.723,.063,.122,.031,.127,d,-.067,0,14);
      break;
    }

    case 'helvetia-1226470695':{
      const t=-1.224,c=washed,d=charcoalBronze;
      frame(0,0,t);
      slab(0,0,1.657,1.033,.107,slate);
      bronzed(0,.107,0,1.552,.963,.064,c);
      contact(0,0,1.425,.761,.528);post(0,0,.326,2.569);
      for(let k of sides){
        const a=[k*.132,1.335,.032],b=[k*.379,.871,.096+.091*k],e=[k*.547,.318,-.119*k];
        limb(a,b,e,.157,c,.573);
        boot(.659*k,d,e[0],.181,e[2],1.344);
        bar(add(a,[.109*k,.018,.023]),add(b,[.094*k,0,.021]),.035,.046,sun);
        bar(add(b,[.094*k,0,.022]),add(e,[.084*k,.057,.026]),.039,.041,sun);
      }
      const p=torso([0,1.294,0],.304,c,d,-.073,-.279,[[-1.486,3.887,-.267,-1.693,5.689,-.473],[1.514,1.018,.169,1.729,-.14,.688]],false,false);
      swept(p(-.083,3.097,-.257),.286,d);
      for(let k of sides){
        chip(p(-.064,2.818,.169),p(-.06+k*.242,2.757,.11),.021,d,.014);
        plate([p(.714*k,.084,.268),p(.987*k,2.211,-.181),p(.405*k,2.482,.081),p(.28*k,.143,.598)],[0,0,-.186],bronzeLight,d);
        for(let j=0;j<5;j++)bar(p(.221*k,.393+j*.368,.561-.057*j),p(.784*k,.349+j*.399,.369-.048*j),.041,.034,sun);
      }
      const fist=p(-1.693,5.689,-.473);
      oval(...fist,.077,.113,.091,c);
      for(let j=0;j<4;j++)oval(...add(fist,[-.048+j*.032,.079,.057]),.023,.049,.033,sun,0,0,8);
      const grip=p(1.729,-.14,.688),tip=add(grip,[.431,-.752,.341]);
      beam(add(grip,[-.463,.801,-.363]),tip,.021,d);
      beam(add(grip,[-.466,.813,-.369]),add(grip,[-.363,.631,-.298]),.042,d,.033);
      oval(...add(grip,[-.477,.831,-.382]),.066,.074,.068,bronzeLight);
      break;
    }

    case 'helvetia-2819021173':{
      disk(0,0,-.122,.49,.69,gneiss,.69,34);
      disk(0,0,.368,.052,.65,lightStone,.659,34);
      post(0,0,.676,.429);post(0,0,.452,3.619);
      for(let j=0;j<9;j++){
        frame(0,0,-.294+PI*j/2);
        const section=[[1,.051],[.928,.093],[-.831,.098],[-1,.077],[-1,-.067],[-.869,-.094],[.872,-.098],[1,-.045]];
        const point=(a,k)=>{
          const [f,d]=section[k%8];
          return [(.392+f*.078)*sin(a),.74+.32*j+(.237+.083*f)*cos(a),d];
        };
        for(let k=0;k<8;k++)grid(27,1,(u,v)=>point(tau*u,k+v),[lightStone,j%2?lightStone:salt,gneiss,grey,ash,gneiss,lightStone,gneiss][k]);
        // Fine grey seams on the Calanca granite.
        for(let i=0;i<4;i++){
          const a=1.22*i+.246*j;
          grid(1,8,(u,v)=>{const p=point(a+u*.012,Math.round(v*8));p[2]*=1.024;return p},shade);
        }
      }
      break;
    }
    case 'helvetia-2819021177':{
      frame(0,0,.443);
      cutStone(1.26,.574,.62);
      const c='#49665c',d='#2b403c',g='#728478';
      for(let k of sides){
        const a=.222+.068*k,b=.062*k;
        beam([a,.636,b],[a-.009,.817,b],.029,c,.021);
        for(let j=-1;j<=1;j++)chip([a,.641,b],[a+.105,.629,b+j*.041],.024,c,.009);
      }
      oval(.088,.935,0,.326,.176,.163,c,.131,0,18);
      for(let k of sides){
        oval(.058,.936,.124*k,.214,.121,.041,g,.197,0,12);
        for(let j=0;j<6;j++)chip([.179,.899+.019*j,.144*k],[-.116+.014*j,.865+.029*j,.133*k],.019,c,.008);
      }
      tube([[.29,.917,0],[.357,1.034,0],[.373,1.147,0],[.352,1.246,0],[.379,1.321,0]],.073,c,false,12,16);
      oval(.412,1.333,0,.098,.067,.061,g,.18);
      chip([.474,1.346,0],[.567,1.401,0],.042,c,.006);
      for(let k of sides)oval(.446,1.356,k*.052,.012,.012,.009,d);
      for(let j=-2;j<3;j++)chip([.374,1.37,j*.008],[.317+.018*j,1.441+.009*cos(j),j*.018],.012,c,.021);
      for(let j=-6;j<=6;j++){
        const z=j*.022,a=-.551+.0041*j*j,h=.688+.029*cos(j*.73);
        tube([[-.034,1.005,z*.169],[-.221,.954,z*.469],[-.392,.833,z*.927],[a,h,z]],.031,j%2?c:g,false,5,9);
        oval(a,h,z,.049,.031,.028,d,.334,0,7);
        facet([a-.007,h+.024,z+.01],.022,.011,.022,washed);
      }
      // Follow the folded train and back below the raised head.
      contact(-.488,0,.204,.284,.838);
      contact(-.303,0,.166,.284,.964);
      contact(.035,0,.51,.314,1.106);
      contact(.365,0,.25,.142,1.424);
      contact(.53,0,.08,.064,1.399);
      break;
    }
    case 'helvetia-2819021182':{
      frame(0,0,-.668);
      cutStone(2,1.1,.25);
      const part=(loop,d,c)=>{
        const ring=(w,s)=>{
          const x=loop.reduce((a,p)=>a+p[0],0)/loop.length;
          const y=loop.reduce((a,p)=>a+p[1],0)/loop.length;
          return loop.map(([a,b])=>[x+(a-x)*s,.251+y+(b-y)*s,w]);
        };
        loft([ring(-d,.898),ring(-d+.045,1),ring(d-.042,1),ring(d,.898)],c,[grey,lightStone,shade,grey,gneiss]);
      };
      part([[-.787,.674],[-.669,.843],[-.404,.876],[-.346,.713],[-.438,.593],[-.383,.512],[-.584,.385],[-.724,.432]],.199,gneiss);
      part([[-.408,.887],[-.154,.935],[.064,.891],[.077,.655],[-.076,.562],[-.027,.372],[-.336,.384],[-.379,.522],[-.432,.593],[-.338,.721]],.234,lightStone);
      part([[.073,.897],[.243,.955],[.464,.873],[.451,.639],[.331,.537],[.391,.411],[.254,.327],[-.012,.377],[-.063,.548],[.095,.644]],.24,gneiss);
      part([[.468,.848],[.652,.71],[.613,.631],[.79,.576],[.819,.375],[.628,.343],[.487,.438],[.349,.542],[.462,.643]],.168,lightStone);
      part([[.667,.646],[.808,.848],[.778,.576]],.082,salt);
      for(let k of sides){
        for(let a of [-.589,.194]){
          const x=a+.063*k,b=.149*k;
          const leg=(h,w,u)=>rect(h,w,.151,x+u,b);
          loft([leg(.251,.227,.054),leg(.343,.213,.026),leg(.416,.16,-.016),leg(.714,.27,0)],k<0?grey:gneiss);
        }
        facet([.527,.937,k*.157],.018,.014,.017,soot);
        chip([.412,1.014,k*.081],[.388,1.157,k*.183],.063,grey,.022);
      }
      contact(0,0,1.529,.467,1.15);
      break;
    }
    case 'helvetia-2819021181':{
      frame(0,0,-2.369);
      disk(0,0,-.137,.339,.712,slate,.721);
      disk(0,0,.202,.052,.683,lightStone,.655);
      // Two separately oriented meridians meet along a low saddle.
      // Keep the circular caps planar and their cut edges sharp.
      for(let k of sides){
        const p=(u,v)=>{
          const a=u*tau,b=v*PI/2,x=.511*sin(b)*cos(a),h=.484*sin(b)*sin(a),z=.526*cos(b);
          return [k*(.074+z*.788+x*.352+h*.382),.742+h*.909-z*.084-k*.129*x,.974*x-k*.312*z+.074*h];
        };
        grid(32,15,p,k===1?grey:gneiss);
        face(path(32,u=>p(u,1)),lightStone);
        grid(32,1,(u,v)=>p(u,1-v*.027),salt);
      }
      post(0,0,.681,.256);post(0,0,.526,1.218);
      break;
    }
    case 'helvetia-375681338':{
      frame(0,0,-.316);
      // Rough stone beneath Tell contrasts with the polished marble.
      // Bury the downhill rim on the sloping promenade, keeping the cap level.
      const drop=store ? .14 : 0;
      disk(0,0,-.163-drop,.389+drop,1.391,slate,1.429,13);
      profiles([[.22,1.306,1.19],[.716,1.113,1.098],[1.261,.878,.821],[1.962,.706,.702],[2.387,.483,.426]],grey,11,.109);
      for(let i=0;i<3;i++)around(9,(a,j)=>facet(radial(a+.27*i,1.045-.243*i,.63+.645*i),.381,.492+.14*cos(a),.352,(j+i)%3?gneiss:ash));
      post(0,0,1.311,.761);post(0,0,.784,2.169);post(0,0,.407,4.53);
      const c=white,d=aged;
      for(let k of sides){
        stance([.123*k,3.301,0],[k*.131,2.904,.148+.044*k],[.153*k,2.398,.121*k],.119,c);
        beam([k*.13,2.863,.141+.044*k],[.153*k,2.499,.119*k],.077,tuff,.054,9);
      }
      folds([.014,2.886,0],.329,.622,.248,c,d,8);
      const p=torso([0,3.298,.018],.253,c,shade,.024,.062,[[-1.476,3.312,.103,-1.681,4.739,.48],[1.152,1.052,.08,1.42,.216,.533]],true);
      disk(0,.021,3.382,.073,.218,tuff,.218,15);
      block(.004,3.418,.234,.109,.07,.028,shade);
      for(let j=-2;j<=2;j++)chip(p(j*.102,2.836,.372),p(j*.134,2.213+.147*Math.abs(j),.329),.046,cream,.018);
      oval(...p(0,3.421,.064),.148,.053,.138,marble,0,-.071,12);
      for(let j=0;j<4;j++)chip(p(.274,3.474,.017),p(.664+j*.074,4.084-j*.119,-.029),.026,marble,.01);
      folds([.219,2.47,-.173],.298,1.141,.198,cream,aged,9);
      const h=p(-1.681,4.739,.48);
      beam(add(h,[-.037,-.443,-.028]),add(h,[.007,.071,.011]),.012,tuff);
      facet(add(h,[.013,.1,.01]),.028,.057,.029,shade);
      arbalest([.296,3.741,.066],[.423,2.753,.17],.587,marble);
      break;
    }
    case 'helvetia-9563258199':{
      frame(0,0,-1.239);
      // Carry the lower course below the downhill corner on the park slope.
      const w=1.497,d=1.5,h=.266,top=h*.798;
      const bottom=Math.min(0,...sides.flatMap(i=>sides.map(j=>grade(i*w/2,j*d/2))))-.12;
      block(0,(top+bottom)/2,0,w,top-bottom,d,gneiss);
      contact(0,0,w,d,top);
      block(0,h*.841,0,w*.973,h*.096,d*.973,grey);
      stone(h*.889,w,d,h*.111,lightStone,.018);
      contact(0,0,w,d,h);
      pedestal([[.265,1.391,1.387,.132,marble],[.397,1.186,1.173,1.748,lightStone],[2.145,1.312,1.302,.128,cream],[2.273,1.382,1.374,.132,marble]]);
      contact(0,0,1.236,1.171,2.389);contact(0,.019,.902,.889,3.681);
      block(0,2.689,-.206,.733,.564,.551,white);
      folds([0,2.423,.069],.496,.775,.493,pale,tuff,11);
      profiles([[2.919,.231,.194,0,-.183],[3.098,.201,.172,0,-.141],[3.262,.233,.149,0,-.047],[3.386,.254,.14,0,.025],[3.444,.108,.114,0,.098]],marble,19,.037);
      portrait([0,3.529,.24],.243,pale,aged,.369,.114,true);
      for(let k of sides){
        limb([.203*k,3.356,.053],[.198*k,3.094,.39],[.091*k,3.501,.293],.069,pale);
        hand([.093*k,3.498,.297],.14,k,pale,true);
        for(let i=0;i<6;i++)tube([[.063*k,3.611,.224],[.127*k,3.496,.176-i*.014],[.147*k,3.292,.163-i*.03],[.108*k,3.115,.18-.041*i]],.031,i%3?marble:cream,false,6,9);
        for(let j=0;j<5;j++)tube([[.043*j*k,3.113,.417],[.058*j*k,2.86,.544],[k*(.063*j+.043),2.617,.526],[k*(.069*j+.019),2.443,.556]],.035,j%2?white:marble,false,5,8);
      }
      oval(0,3.616,.191,.139,.084,.157,cream,0,.138,14);
      break;
    }

    case 'helvetia-4596271884':{
      const c='#544b41',d='#302b28',skin='#776450';
      frame(0,0,.435);
      // Seat the forward sole on the downhill side of the path.
      const rightHeight=store?Math.min(.131,grade(.176,.322)+.104):.131;
      const left=[-.239,.128,-.124],right=[.176,rightHeight,.248];
      trousers([-.142,1.064,0],[-.171,.63,.005],left,.167,c,d);
      trousers([.126,1.069,.022],[.147,.649,.283],right,.161,c,d);
      profiles([[.983,.298,.192,.013,.008],[1.271,.256,.183,.018,.035],[1.56,.329,.201,.039,.116],[1.864,.363,.224,.06,.187],[1.934,.25,.189,.073,.236]],c,17,.047);
      for(let k of sides){
        const a=[k*.283+.057,1.838+.034*k,.206],b=[k*.426+.038,1.395+.061*k,.171],e=[k*.419+.057,.964+.046*k,.298+.095*k];
        limb(a,b,e,.134,c,.537);hand(e,.318,k,skin,false);
        for(let j=1;j<5;j++)chip(add(mix(b,e,j/6),[-.069,0,.08]),add(mix(b,e,(j+.436)/6),[.064,.026,.05]),.019,d,.013);
        for(let j=0;j<4;j++)chip([k*.237+.022,1.722-j*.099,.282-j*.029],[k*.033+.047,1.692-j*.083,.376-j*.035],.017,washed,.009);
        tube([[k*.258+.061,1.866,.073],[.074+.237*k,2.061,.185],[k*.177+.062,1.979,.317],[k*.117+.047,1.748,.402]],.107,c,false,7,13);
        chip([.039+k*.009,1.801,.381],[k*.123,1.013,.171],.034,soot,.008);
      }
      oval(.057,1.893,.065,.319,.263,.21,d,0,.143,14);
      portrait([.097,2.213,.401],.349,skin,d,.463,.177);
      oval(.107,2.319,.344,.177,.081,.169,c,-.066,0,17);
      for(let i=0;i<15;i++){
        const x=.098+.152*cos(i*2.404);
        chip([x,2.357,.378],[x-.047,2.226+.048*sin(i*2.173),.411+.084*sin(i)],.026,d,.012);
      }
      const scar=[[.019,2.003,.548],[.083,2.141,.56],[.068,2.204,.558],[.127,2.291,.543],[.167,2.33,.498]];
      tube(scar,.006,d,false,4,9);
      for(let j=0;j<4;j++)for(let k=0;k<3;k++){
        const p=mix(scar[j],scar[j+1],k/3);
        bar(add(p,[-.012,.004,0]),add(p,[.017,-.01,0]),.006,.006,washed);
      }
      post(0,.061,.326,2.044);post(.074,.336,.204,2.399,1.894);
      break;
    }
    case 'helvetia-566200177':{
      const t=-1.091,c='#415448',d='#303d34';
      frame(0,0,t);
      // Extend the level base into the downhill side of Place de Neuve.
      let bottom=-.12;
      if(store)for(const u of [-2.976,0,2.976])for(const v of [-4.102,-2.051,0,2.051,4.102])
        bottom=Math.min(bottom,grade(u,v)-.12);
      block(0,(.178+bottom)/2,0,5.952,.178-bottom,8.204,grey);
      contact(0,0,5.952,8.204,.178);
      pedestal([[.178,5.32,7.65,.166,lightStone],[.344,4.777,7.112,.177,shade],[.521,4.212,6.589,.175,marble],[.696,3.536,5.749,.167,ash],[.863,3.097,5.131,.232,marble],[1.095,2.76,4.863,.311,shade]]);
      stone(1.406,2.547,4.644,2.392,cream,.106);
      pedestal([[3.798,2.539,4.609,.142,tuff],[3.94,2.776,4.781,.181,white],[4.121,1.813,4.369,.131,patina]]);
      contact(0,0,4.313,6.584,.864);contact(0,0,2.691,4.667,4.237);contact(0,0,1.226,3.289,7.418);
      glyphs('G H DUFOUR',0,2.993,2.265,.223,bronzeLight);
      marks(0,2.406,2.303,1.261,.394,3,bronzeLight);
      for(let k of sides){
        side(t,k*PI/2);
        wreath(0,2.644,1.234,.554,bronzeLight,21);
        for(let j of sides)bar([.243*j,1.912,1.275],[.961*j,3.124,1.249],.061,.046,bronzeLight);
      }
      frame(0,0,t);
      const s=2.047,p=mount(4.247,s,c,d,0,.487);
      reins(p,s,d);
      const hip=p(0,.918,-.031),v=torso(hip,.329,c,d,-.069,.105,[[-1.711,1.948,1.214,-2.661,1.984,2.424],[1.138,1.217,.378,.444,1.049,1.483]],true,false);
      for(let k of sides){
        trousers(v(.377*k,0,0),p(k*.239,.762,.168),p(k*.231,.463,.089),.152,c,d);
        bar(v(.092*k,2.464,.287),v(-.37*k,.529,.531),.063,.056,verdi);
        oval(...v(.882*k,2.241,.158),.109,.057,.122,bronzeLight,0,0,7);
        chip(v(.31*k,2.647,.093),v(1.086*k,.431,-1.619),.177,patina,.083);
      }
      around(8,u=>facet(v(.388*sin(u),3.096,.34*cos(u)-.09),.033,.068,.047,verdi));
      oval(...v(-.069,3.424,.134),.311,.036,.206,d,0,0,12);
      loft([rect(hip[1]+1.129,.638,.219,-.014,hip[2]+.047),rect(hip[1]+1.268,.362,.106,-.016,hip[2]+.044)],c);
      break;
    }
    case 'helvetia-664910728':{
      const t=.215,c='#477464',d='#345447',edge='#7a9a83';
      basin(t,5.696,5.696,.581,.293,0,4,cream,57);
      for(let j=0;j<2;j++){
        side(t,j*PI/2);
        block(0,.687,0,1.099,.421,3.402,shade);
        block(0,.912,0,1.298,.166,3.606,marble);
      }
      post(0,0,1.737,2.673);post(0,0,.789,6.47);
      frame(0,0,t);
      profiles([[.967,1.371,1.371],[1.716,1.146,1.146],[2.316,.603,.603],[2.914,.802,.802]],d,20,.055);
      around(4,(u,j)=>{
        const k=j%2?1:-1;
        side(t,u,1.257);
        folds([.026,1.033,.241],.401,.681,.254,c,d,5);
        const p=torso([0,1.533,.019],.264,c,d,.286*k,.037,[[-1.414,1.303,.158,-1.676,.631,.596],[1.382,1.437,.193,1.178,1.467+.276*k,.818]],false,false);
        for(let l of sides){
          chip(p(.436*l,.017,0),p(.524*l,.127,1.334),.106,c,.076);
          chip(p(.524*l,.127,1.334),p(.551*l+.488*k,-1.701,1.348),.074,c,.043);
          chip(p(.551*l+.488*k,-1.701,1.348),p(.563*l+.448*k,-1.678,1.916),.061,c,.049);
        }
        if(j===0){
          bar([.362,1.165,.231],[.299,2.426,.217],.052,.054,d);
          chip([.366,1.266,.227],[.422,.849,.246],.146,c,.081);
        }else if(j===2){
          bar([.316,1.174,.223],[.369,2.148,.271],.052,.061,edge);
          hoop(.372,2.164,.277,.114,.033,c,0,0,13);
          tube([[.011,1.38,.218],[.306,1.096,.231],[.692,1.282,.25]],.052,edge);
        }
        side(t,u+PI/4,1.312);
        oval(0,1.368,0,.224,.269,.168,c,0,0,9);
        for(let l of sides)chip([l*.041,1.372,.16],[l*.212,1.534,.141],.063,d,.023);
        beam([0,1.292,.104],[0,1.243,.237],.063,d,.102);
        waterJet([0,1.248,.239],[0,.456,2.494],.444,.036);
      });
      frame();
      const pan=(h,r)=>{
        profiles([[h-.46,.299*r,.299*r],[h-.231,.773*r,.773*r],[h-.129,.931*r,.931*r],[h-.037,r,r],[h+.042,r*.955,r*.955]],c,28);
        disk(0,0,h+.044,.018,.93*r,pool,.932*r,30);
        hoop(0,h,0,r,.044,edge,PI/2,0,33);
        around(24,u=>chip(radial(u,.421*r,h-.412),radial(u,.925*r,h-.128),.081,edge,.029));
      };
      pan(3.264,2.086);
      disk(0,0,3.296,1.479,.349,d,.264,12);
      around(4,u=>{side(t,u,.351);putto(0,3.327,0,1.161,c,d)});
      frame();pan(5.163,1.119);
      profiles([[5.204,.231,.231],[5.421,.121,.121],[5.879,.299,.299],[6.171,.144,.144],[6.332,.213,.213],[6.493,.093,.093]],c,15);
      around(25,u=>{
        side(0,u);
        waterJet([0,.459,5.214],[0,.451,2.913],1.003,.023);
        waterJet([0,.463,4.547],[0,3.347,1.892],1.678,.017);
        if(cos(u)>.474||sin(u)<-.614){
          waterJet([0,5.23,1.128],[0,3.344,1.647],.184,.017);
          waterJet([0,3.27,2.095],[0,.455,2.928],.107,.02);
        }
      });
      break;
    }
    case 'helvetia-664910729':{
      const t=2.811,c='#476154',d=iron;
      frame(0,0,t);
      for(let j=0;j<4;j++)trim(-.121+.213*j,2.776-.261*j,2.278-.226*j,.716-.097*j,.218,j%2?grey:shade);
      trim(.735,1.878,1.439,.229,.232,slate);
      trim(.967,1.697,1.282,.206,.158,lightStone);
      stone(1.125,3.013,2.181,1.811,gneiss,.009);
      pedestal([[2.936,3.121,2.301,.158,lightStone],[3.094,3.38,2.494,.162,grey],[3.256,2.672,1.858,.134,patina]]);
      glyphs('UNION',0,2.486,1.099,.221,d);marks(0,1.991,1.105,1.94,.517,6,d);
      contact(0,0,4.793,3.586,.713);contact(0,0,3.373,2.412,3.382);contact(0,0,2.067,.944,5.634);
      for(let k of sides){
        turn(t,k*.311,.029,-k*.115);
        folds([0,3.376,-.034],.387,1.477,.351,c,d,12);
        const out=[1.39,1.341,.326,1.61,.738,1.037],inside=[1.402,1.69,-.887,2.485,1.294,-.717];
        const limb=(p,s)=>p.map((x,i)=>i%3===0?s*x:x);
        const p=torso([0,4.354,-.024],.309,c,d,-.237*k,.024,k>0?[limb(inside,-1),out]:[limb(out,-1),inside],false);
        if(k<0){
          const [a,h,b]=p(.237,3.397,.084);
          disk(a,b,h,.127,.159,verdi,.167,12);
          around(8,u=>block(a+.154*sin(u),h+.139,b+.154*cos(u),.055,.052,.049,verdi,u));
          ovalShield(p(-1.692,-.359,1.291),.411,c,d);
          bar(p(-2.052,-2.633,.54),p(-1.612,1.041,1.034),.054,.063,verdi);
        }else{
          for(let i=0;i<13;i++){
            const a=tau*i/13;
            chip(p(-.237+.416*sin(a),3.243,.425*cos(a)),p(-.241+.575*sin(a+.185),3.491,.556*cos(a+.185)),.035,verdi,.006);
          }
          for(let j=0;j<4;j++)chip(p(.83,2.429,.164),p(1.147+j*.124,-2.803,-.724),.114,j%2?c:verdi,.062);
        }
      }
      break;
    }
    case 'helvetia-2637974911':{
      frame(0,0,2.747);
      const c=patina,d=iron;
      slab(0,0,2.196,1.765,.187,grey);
      const courses=[[.187,1.978,1.619,.236,marble],[.423,1.654,1.391,1.86,lightStone],[2.283,1.784,1.547,.198,marble],[2.481,2.081,1.692,.116,grey],[2.597,1.517,1.434,.121,c]];
      pedestal(courses);
      glyphs('ROUSSEAU',0,1.612,.704,.178,d);
      // Keep the projecting base and cornice out of the shaft contact.
      for(const [y,w,d,h] of courses)contact(0,0,w,d,y+h,0,y);
      contact(0,0,1.227,1.247,4.611);
      block(0,3.138,-.231,1.044,.816,.702,d);
      block(0,3.623,-.536,1.046,.898,.134,c);
      folds([0,2.786,.061],.559,.956,.479,c,d,11);
      const p=torso([0,3.461,-.121],.321,c,d,.229,.441,[[-1.128,1.419,.927,-.277,1.547,2.051],[1.354,1.211,.773,1.209,.923,2.086]],true);
      for(let k of sides){
        for(let i=0;i<6;i++)chip(p(-1.003,2.191,.315+.042*i),p(.996,.557+.121*i,.657),.068,i%2?verdi:c,.033);
        plate([[.132,3.856,.218],[.132+.334*k,3.941,.197],[.133+.338*k,3.68,.594],[.132,3.629,.615]],[0,-.047,0],verdi,d);
        toes(.236*k,2.722,.539,.431,c);
      }
      bar([-.144,4.136,.443],[.077,3.779,.462],.019,.016,sun);
      break;
    }

    case 'helvetia-11065686372':{
      frame(0,0,.297);
      const c=verdi,d=patina;
      cutStone(.57,1.123,.598);
      profiles([[.609,.187,.321,0,-.053],[.69,.136,.166,0,-.114]],d,15);
      const heel=[-.104,.725,-.071];
      limb([-.102,1.617,-.036],[-.074,1.189,.15],heel,.112,c,.428);
      limb([.093,1.613,-.062],[.114,1.418,.431],[.123,1.037,.119],.114,c,.437);
      oval(-.107,.686,.024,.076,.062,.177,d,0,-.061,12);
      oval(.126,.976,.086,.073,.062,.162,d,0,-.758,12);
      for(let j=0;j<4;j++)bar([-.148,.728,.076+.031*j],[-.074,.735,.064+.031*j],.014,.013,verdi);
      for(let k of sides)beam([.083*k,1.727,-.028],[.093*k,1.513,.043+.061*k],.113,d,.132);
      profiles([[1.626,.21,.147,0,-.022],[1.795,.147,.119,.018,.023],[1.964,.196,.138,.021,.09],[2.112,.213,.122,.023,.14],[2.185,.097,.096,.038,.167]],c,17,.047);
      for(let k of sides)bar([k*.167+.027,2.139,.214],[k*.117,1.684,.113],.048,.019,d);
      const b=[-.244,1.884,.236],f=[-.146,2.132,.399];
      limb([-.174,2.094,.14],b,f,.084,c,.621);
      limb([.212,2.103,.133],[.286,1.891,-.161],[.228,1.705,.043],.079,c,.63);
      for(let j=0;j<4;j++)oval(...add(f,[.009*j,.019*j,.019]),.039,.022,.036,d,0,0,7);
      portrait([.042,2.321,.234],.253,c,d,.382,.149,true);
      swept([.044,2.341,.229],.239,d);
      oval(.041,2.236,.339,.024,.014,.009,d,0,0,7);
      contact(0,.021,.476,.671,2.481);
      break;
    }
    case 'helvetia-11990179214':{
      frame(0,0,.047);
      // Contact the slope independently at the planted sole, rolling
      // ball and far player's hip. Keep the ball round on sloping ground.
      const plant=store?grade(-1.418,.081)-.008:0;
      const roll=store?grade(-.283,.325)-.006:0;
      const swing=Math.max(0,roll-plant);
      const upright=vertices.length;
      const pink='#f8a8ac',red='#d22f33',yellow='#f3c625',blue='#1b5dbc',grass='#3fa976',magenta='#cd3e7a',ochre='#ed8b2a',ink='#242232';
      const tones=[red,blue,yellow,grass,magenta,ochre];
      const tubeLimb=(points,widths,colors)=>{
        for(let i=0;i<points.length;i++){
          const p=points[i],r=widths[i],c=colors[i];
          oval(...p,r,r,r,c,0,0,9);
          if(i<points.length-1)beam(p,points[i+1],r,c,widths[i+1],9);
        }
      };
      // Kicker. The knee and outstretched boot stay clear of the ball.
      tubeLimb([[-1.52,.188,.028],[-1.36,.581,.031],[-1.242,1.043,-.027],[-1.152,1.317,0]],[.132,.17,.211,.246],[blue,ink,red,red]);
      oval(-1.406,.117,.081,.316,.119,.169,ink,.083,0,11);
      tubeLimb([[-.94,1.38,0],[-.592,1.008+swing*.45,.039],[-.24,.692+swing,.067]],[.243,.196,.122],[red,ink,blue]);
      oval(-.143,.587+swing,.084,.108,.236,.143,ink,.611,0,10);
      oval(-1.083,1.311,.011,.412,.313,.344,red,-.257,0,16);
      oval(-1.239,1.798,-.031,.421,.609,.399,pale,.313,0,18);
      for(let j=0;j<38;j++){
        const v=Math.acos(1-2*(j+.5)/38),u=j*2.399,x=.413*cos(u)*sin(v),y=.598*cos(v);
        oval(-1.24+x*cos(.313)-y*sin(.313),1.798+x*sin(.313)+y*cos(.313),-.033+.395*sin(u)*sin(v),.059,.061,.057,tones[j%6],0,0,7);
      }
      tubeLimb([[-1.527,1.967,.014],[-1.907,1.782,.004],[-2.23,1.739,.097]],[.177,.128,.091],[pale,ink,ink]);
      tubeLimb([[-.966,1.986,.061],[-.562,2.157,.039],[-.264,2.353,.071]],[.188,.119,.088],[pale,ink,ink]);
      oval(-1.421,2.337,.053,.185,.215,.196,ink,0,0,13);
      for(let i=upright+1;i<vertices.length;i+=3)vertices[i]+=plant;
      const sliding=vertices.length;
      // Sliding player. Alternating colours follow the curves around
      // the body, with a raised leg passing behind the kicking leg.
      oval(1.114,.481,-.184,.621,.398,.364,blue,.267,0,17);
      for(let j=0;j<14;j++){
        const a=tau*j/14;
        chip([1.173,.512,.179],[1.142+.514*cos(a),.461+.282*sin(a),.013],.086,tones[j%6],.12);
      }
      oval(.579,.53,-.109,.351,.292,.347,yellow,.196,0,12);
      tubeLimb([[.683,.435,-.085],[.265,.316,.004],[.184,.226,.264]],[.211,.159,.098],[yellow,pink,blue]);
      tubeLimb([[.481,.682,-.144],[.223,1.088,-.34],[.152,1.566,-.296]],[.21,.186,.123],[yellow,pink,red]);
      oval(.118,1.743,-.302,.167,.217,.144,blue,.393,0,10);
      tubeLimb([[1.429,.674,.011],[1.674,.317,.211],[2.065,.159,.294]],[.156,.122,.082],[yellow,pink,pink]);
      tubeLimb([[1.466,.662,-.337],[1.891,.609,-.39],[2.132,.837,-.363]],[.153,.114,.097],[yellow,pink,pink]);
      oval(1.755,.779,-.141,.192,.208,.187,pink,-.749,0,11);
      oval(1.851,.846,-.166,.144,.198,.181,magenta,-.56,0,10);
      const hip=store?grade(.976,-.184)-.071:0;
      // Rotate the second casting as a unit about the hip to put its
      // outstretched hand on the grass, without shearing the decoration.
      const pitch=store?Math.atan2(grade(2.065,.294)-.08-hip,1.089):0;
      const ct=cos(.047),st=sin(.047),cp=cos(pitch),sp=sin(pitch);
      if(store)for(let i=sliding;i<vertices.length;i+=3){
        const dx=vertices[i]*ct-vertices[i+2]*st-.976,dy=vertices[i+1]-.071;
        const shift=(cp-1)*dx-sp*dy;
        vertices[i]+=ct*shift;vertices[i+2]-=st*shift;
        vertices[i+1]=.071+hip+sp*dx+cp*dy;
      }
      oval(-.283,.231+roll,.325,.228,.228,.228,pale,0,0,15);
      around(5,(u,j)=>facet([-.283+.13*sin(u),.231+roll+.132*cos(u),.506],.072,.066,.031,tones[j]));
      contact(-1.281,.031,.676,.714,2.321+plant);contact(1.021,-.111,1.998,.822,.835+hip);
      post(.203-1.52*sp,-.274,.207,1.883+hip-.773*sp);
      post(-.283,.325,.207,.453+roll);
      break;
    }

    case 'helvetia-356298160':{
      const t=.16,c='#45594d',d='#293b35',raised='#567368';
      basin(t,4.427,4.201,.72,.295,0,4,gneiss,38);
      profiles([[.593,2.167,2.107],[.979,2.12,2.08],[1.197,1.845,1.828],[1.367,1.504,1.474]],grey,12);
      trim(1.367,1.288,1.287,.246,.249,lightStone);
      loft([oct(1.616,1.18,1.192,.23),oct(4.047,.973,.95,.162)],gneiss);
      trim(4.046,1.051,1.05,.167,.121,shade);
      trim(4.167,1.14,1.138,.203,.193,lightStone);
      trim(4.36,.854,.81,.13,.14,c);
      post(0,0,1.27,4.477);contact(0,0,1.237,.95,9.46);
      glyphs('ALFRED',0,3.673,1.001,.167,graphite);
      glyphs('ESCHER',0,3.386,1.03,.192,graphite);
      for(let k of sides){
        side(t,.983*k,1.773);
        oval(0,1.419,.071,.471,.378,.795,c,0,.083,9);
        beam([0,1.562,.449],[0,1.961,.915],.341,c,.211,9);
        oval(0,1.939,1.067,.226,.217,.393,c,0,.222,9);
        chip([0,1.863,.941],[0,1.703,1.436],.159,c,.089);
        for(let j of sides){
          facet([.175*j,2.01,1.186],.061,.052,.061,d);
          chip([j*.141,2.085,.94],[j*.281,2.343,.701],.091,c,.013);
          plate([[.263*j,1.462,.252],[j*.615,2.117,-.309],[.89*j,2.386,-.719],[.727*j,1.686,-.486],[.674*j,1.334,.354]],[.027*j,0,.013],c,d);
          for(let a=0;a<3;a++)chip([j*.287,1.473,.196],[j*(.844-.036*a),2.287-.327*a,-.659+.39*a],.044,raised,.018);
        }
        waterJet([0,1.801,1.407],[0,.61,1.919],.204,.029);
        putto(-.242*k,1.61,-.346,.968,raised,d,k);
        tube([[.038*k,2.669,-.19],[.311*k,2.038,.394],[.103*k,1.838,.8]],.029,d,false,5,7);
      }
      for(let k of sides){
        side(t,k<0?0:PI,1.601);
        crowd([0,1.076,0],1.926,c,d,[[-.167,.031],[.206,.211]],[[-.23,.645,.082,-.258,.612,.271],[.177,.923,.106,.146,1.052,.069]]);
        if(k<0)wreath(.266,3.358,.059,.247,raised,12);
        else {ovalShield([-.34,1.93,.504],.546,c,d);block(-.34,1.93,.592,.427,.11,.027,raised);block(-.34,1.93,.592,.11,.427,.027,raised)}
      }
      frame(0,0,t);
      for(let k of sides)trousers([k*.272,6.869,0],[k*.29,5.678,.148],[k*.355,4.661,.171*k],.227,c,d);
      coat([0,4.501,0],4.995,c,d,.296,.013);
      collar([0,4.501,0],4.995,raised);
      limb([-.508,8.233,.077],[-.767,7.486,.271],[-.194,7.749,.452],.202,c);
      limb([.501,8.244,.072],[.675,7.485,-.09],[.694,6.732,.148],.212,c);
      beam([.483,6.508,.301],[.941,6.956,.033],.082,raised,.079,9);
      const skull=[0,9.071,.083];
      portrait(skull,.782,c,d);
      swept(skull,.783,c);
      for(let k of sides)chip([.282*k,9.044,.238],[.203*k,8.722,.302],.083,d,.068);
      break;
    }
    case 'helvetia-1614556142':{
      const t=-.256,c='#546459',d='#354638';
      frame(0,0,t);
      // The riverbank falls away under the bridgehead. Keep the slab
      // level and carry its sides down to the lowest rotated edge.
      let bottom=-.12;
      if(store)for(const u of [-.845,0,.845])for(const v of [-1.9,-.95,0,.95,1.9])
        bottom=Math.min(bottom,grade(u,v)-.12);
      block(0,(.185+bottom)/2,0,1.69,.185-bottom,3.8,ash);
      contact(0,0,1.69,3.8,.185);
      stone(.185,1.564,3.659,.124,lightStone,.052);
      block(0,1.224,0,1.401,1.831,3.548,shade);
      block(0,2.192,0,1.058,.104,3.324,d);
      contact(0,0,1.401,3.547,2.243);
      contact(0,0,.956,2.535,4.276);
      side(t,-PI/2);
      glyphs('HANS WALDMANN',0,1.383,.704,.129,soot);
      marks(0,1.612,.703,.882,.109,1,soot);
      marks(0,1.169,.703,1.352,.074,1,soot);
      glyphs('1489',0,.95,.704,.103,soot);
      frame(0,0,t);
      const p=mount(2.24,1.862,c,d,.22);
      reins(p,1.862,d);
      const v=torso(p(0,.911,-.069),.329,c,d,-.053,-.095,[[-1.121,1.174,.229,-.521,1.137,1.277],[1.218,.922,.211,.851,.234,.712]],true,false);
      for(let k of sides){
        const knee=p(.241*k,.711,.146),ankle=p(k*.251,.443,.083);
        trousers(v(.31*k,0,0),knee,ankle,.146,c,d);
        beam(mix(knee,ankle,.172),ankle,.131,d,.074,9);
        tube([p(.245*k,.76,-.011),add(ankle,[.037*k,-.137,0]),p(.242*k,.732,.196)],.022,d,false,5,7);
        plate([v(k*.591,2.423,-.212),v(k*.711,.341,-.362),p(k*.182,.627,-.46),p(k*.121,.86,-.639)],[.038*k,0,0],patina,d);
        oval(...v(.849*k,2.126,-.111),.121,.121,.145,patina,0,0,9);
      }
      for(let j=0;j<4;j++)oval(...v(0,.281+.246*j,.012),.242,.064,.167,j%2?patina:c,0,0,10);
      bar(v(.674,.294,.684),p(.239,.749,-.541),.058,.043,d);
      bar(v(.41,.224,.571),v(1.042,.119,.807),.039,.037,d);
      oval(...v(-.111,3.33,-.148),.164,.098,.171,d,0,0,10);
      oval(...v(-.14,3.482,-.148),.204,.078,.158,c,.12,0,12);
      break;
    }
    case 'helvetia-2959847756':{
      const t=-1.232,c='#59685a',d='#334238';
      frame(0,0,t);
      slab(0,0,1.68,1.596,.219,grey);
      stone(.219,1.499,1.431,.239,shade,.107);
      block(0,.576,0,1.241,.237,1.164,lightStone);
      stone(.694,1.134,1.091,2.478,gneiss,.063);
      pedestal([[3.172,1.109,1.077,.142,shade],[3.314,1.331,1.164,.182,lightStone],[3.496,1.267,1.083,.084,d]]);
      contact(0,0,1.499,1.431,.458);
      contact(0,0,1.241,1.164,.6945);
      contact(0,0,1.134,1.091,3.172);
      contact(0,0,1.109,1.077,3.314,0,3.172);
      contact(0,0,1.331,1.164,3.496,0,3.314);
      contact(0,0,1.267,1.083,3.58,0,3.496);
      glyphs('PESTALOZZI',0,2.495,.509,.113,soot);
      marks(0,2.24,.511,.531,.071,1,soot);
      const o=[.228,3.58,-.032],s=2.446;
      for(let k of sides){
        const a=.228+.128*k;
        trousers([a,4.715,-.04],[a,4.202,.032+.139*k],[a+.022*k,3.666,.141*k],.116,c,d);
      }
      coat(o,s,c,d,.313,.074);
      collar(o,s,d);
      const skull=[.136,5.831,.172];
      portrait(skull,.316,c,d);
      for(let k of sides)for(let j=0;j<4;j++)chip(add(skull,[k*.101,.099,.061-.051*j]),add(skull,[k*(.141+.007*j),-.083,-.064-.018*j]),.045,d,.031);
      const joined=[-.107,4.823,.356];
      limb([-.033,5.404,.07],[-.223,5.109,.107],joined,.099,c);
      limb([.467,5.401,.088],[.549,5.051,-.148],[.329,4.713,-.163],.103,c);
      const boy=[-.397,4.302,.181];
      const p=torso(boy,.227,c,d,.283,-.078,[[-1.067,1.061,.142,-1.079,.117,.702],[1.381,1.447,.617,1.27,2.317,.754]],true);
      for(let k of sides){
        const a=-.397+.093*k;
        stance([a,4.274,.164],[a,3.951,.239+.163*k],[a+.041*k,3.598,.127+.166*k],.082,c);
        beam([a,4.294,.176],[a,4.014+.059*k,.183+.097*k],.089,c,.078,9);
        chip(p(.49*k,1.327,.316),p(.933*k,.191,.328),.057,d,.009);
      }
      break;
    }
    case 'helvetia-4100030173':{
      const t=.454,c='#4d7366',d='#375146';
      frame(0,0,t);
      // Carry the level plinth down the slope toward the Limmat.
      let bottom=-.12;
      if(store)for(const u of [-1.305,0,1.305])for(const v of [-1.363,0,1.363])
        bottom=Math.min(bottom,grade(u,v)-.12);
      block(0,(.196+bottom)/2,0,2.61,.196-bottom,2.726,grey);
      contact(0,0,2.61,2.726,.196);
      stone(.196,2.387,2.471,.222,shade,.081);
      pedestal([[.418,2.106,2.143,.396,lightStone],[.814,2.167,2.238,.126,grey]]);
      stone(.94,1.856,1.969,2.548,lightStone,.1);
      pedestal([[3.488,1.84,1.945,.168,shade],[3.656,2.072,2.116,.179,lightStone],[3.835,1.318,1.286,.137,d]]);
      glyphs('ZWINGLI',0,2.571,.928,.201,slate);
      marks(0,2.281,.935,.81,.117,1,soot);
      contact(0,0,2.038,2.109,3.977);contact(0,0,1.089,1.301,6.369);
      boot(-.18,c,-.219,3.971,-.217,1.828);boot(.206,c,.214,3.971,.483,1.679);
      folds([-.023,4.091,.021],.589,2.331,.509,c,d,15);
      profiles([[5.271,.456,.328],[5.721,.491,.341],[6.188,.517,.28,-.052],[6.427,.421,.222,-.065],[6.592,.269,.182,-.061]],c,21,.026);
      for(let k of sides)bar([.405*k,6.37,.121],[.068*k,5.474,.367],.12,.106,d);
      const skull=[-.08,6.704,.08];
      portrait(skull,.431,c,d);
      oval(-.09,6.882,.097,.402,.063,.359,d,.067,0,16);
      oval(-.077,6.951,.048,.302,.141,.279,c,.091,0,13);
      limb([-.471,6.191,0],[-.586,5.671,.181],[.144,5.868,.579],.184,c);
      limb([.413,6.214,0],[.528,5.692,.181],[-.302,5.799,.713],.181,c);
      block(.222,5.967,.463,.344,.458,.111,d,-.292,.098);
      block(.216,5.964,.481,.331,.409,.113,verdi,-.292,.098);
      block(.208,5.974,.541,.343,.447,.023,c,-.292,.098);
      bar([-.333,4.033,.583],[-.319,5.738,.718],.1,.069,d);
      bar([-.57,5.596,.712],[-.083,5.601,.712],.059,.065,c);
      oval(-.311,5.869,.719,.082,.094,.084,d,0,0,10);
      break;
    }

    case 'helvetia-2959851673':{
      frame(0,0,.173);
      // A 5:1 granite module. Only the real feet block movement below
      // the beams, including along the diagonal between the doorways.
      const u=.42,ink=['#535457','#515156','#47494c','#5b5859','#4b4d4f'];
      function ashlar(x,z,y,axis){
        const a=x*u,b=z*u,w=u*(axis===1?5:1),h=u*(axis===0?5:1),d=u*(axis===2?5:1);
        const top=y*u+h,pair=axis===0?2:0;
        const s=ink[Math.floor(random()*ink.length)],dim='#404144';
        loft([oct(y*u,w*.5-.008,d*.5-.008,.007,a,b),oct(y*u+.009,w*.5,d*.5,.007,a,b),
          oct(top-.01,w*.5,d*.5,.007,a,b),oct(top,w*.5-.009,d*.5-.009,.008,a,b)],s,[s,slate,s,dim,s,dim,s,grey]);
        contact(a,b,w,d,top,0,y?y*u:-Infinity);
        if(!y){
          const lo=Math.min(-.05,grade(a,b)-.038);
          block(a,lo/2,b,w-.063,-lo,d-.063,dim);
        }
        for(let j=0;j<2+pair;j++){
          const p=(u,v)=>[a+w*(u-.5)*.897,y*.42+h*(.1+.821*v),b+d*.5+.001];
          const f=random()*.89,g=random()*.9;
          bar(p(f,g),p(f+.03,g+.024),.004,.004,j%2?slate:dim);
        }
      }
      // Five groups of four uprights, successive transverse lintels
      // and low seat blocks. Each exposed granite joint is a bevel.
      for(const [x,z,y] of [[-22,-3,3],[-11,3,4],[0,-2,4],[11,3,4],[22,-3,3]]){
        for(let j of sides)for(let k of sides)ashlar(x+2*j,z+2*k,0,0);
        for(let i=0;i<y;i++)for(let k of sides){
          if((i+(x===0?1:0))%2)ashlar(x+k*2,z,5+i,2);
          else ashlar(x,z+k*2,5+i,1);
        }
      }
      for(let k of sides){
        ashlar(25*k,3,0,1);ashlar(16.5*k,-4,0,1);ashlar(6*k,3,0,2);
      }
      ashlar(0,5,0,1);
      break;
    }
    case 'helvetia-667718520':{
      const t=.264,c='#618878',d='#355847',v='#527364';
      frame(0,0,t);
      slab(0,0,2.708,.711,.968,gneiss);
      block(0,.979,0,2.682,.042,.693,lightStone);
      glyphs('GANYMED',0,.681,.359,.178,soot);
      block(0,1.031,0,2.381,.068,.634,d);
      post(.578,0,.29,3.201);post(-.651,0,.296,2.222);
      const p=torso([.554,2.013,.011],.267,c,d,-.243,.027,[[-1.831,1.651,.193,-3.105,1.161,.089],[1.417,3.214,-.198,1.839,4.724,-.202]],false);
      stance(p(-.374,-.043,0),[.271,1.539,.123],[.172,1.072,.025],.107,c);
      stance(p(.374,-.043,0),[.759,1.504,.083],[.846,1.072,-.069],.112,c);
      hand(p(1.84,4.881,-.202),.269,1,c);
      chip(p(1.861,5.141,-.182),p(1.947,5.826,-.163),.013,v,.011);
      palm(p(-3.139,1.179,.103),.073,c);
      // The eagle's eye and hooked bill face the lowered hand.
      oval(-.721,1.683,0,.312,.484,.237,c,-.495,0,13);
      beam([-.57,1.894,.019],[-.497,2.237,.004],.203,c,.108,10);
      oval(-.443,2.228,.009,.149,.109,.132,v,0,0,12);
      chip([-.365,2.247,.019],[-.201,2.28,.021],.067,c,.017);
      chip([-.216,2.285,.021],[-.206,2.21,.021],.031,d,.007);
      for(let k of sides){
        facet([-.394,2.258,.116*k],.022,.021,.014,d);
        const wing=[[-.517,1.902],[-.791,2.053],[-1.014,1.759],[-1.292,1.136],[-.848,1.383]];
        plate(wing.map(([a,b])=>[a,b,k*.169]),[.019,.011,k*.056],v,d);
        for(let j=0;j<9;j++)chip([-.647-.036*j,1.92-.009*j,k*.224],[-.882-.046*j,1.357-.026*j,k*.245],.037,j%3?c:v,.01);
        chip([-.631,1.518,.114*k],[-.576,1.119,.146*k],.068,v,.037);
        for(let i=-1;i<=1;i++)chip([-.579,1.122,.143*k],[-.413,1.074,.144*k+.053*i],.025,d,.009);
      }
      break;
    }
    case 'helvetia-268472148':{
      const c='#262b2e',d='#464a4b',h='#524236',t=-1.076;
      frame(0,0,t);
      slab(0,0,6.586,4.06,.211,grey);
      contact(.047,0,4.828,2.451,2.48);contact(-.821,.064,2.512,1.958,6.682);
      const spine=[[-2.571,.209,-1.365],[-2.332,.21,1.428],[-.958,7.025,-.627],[-.892,7.112,.474],[1.219,.211,-1.507],[1.333,.204,1.21],[2.789,.211,-1.114],[2.65,.211,1.009]];
      for(const [i,j] of [[0,2],[1,3],[2,3],[4,2],[5,3],[6,2],[7,3],[0,4],[1,5],[4,5],[6,7]])bar(spine[i],spine[j],.101,.119,c);
      for(let k of sides){
        for(let i=1;i<=5;i++){
          const a=mix(spine[k<0?0:1],spine[k<0?2:3],i/6),b=mix(spine[k<0?4:5],spine[k<0?2:3],i/6);
          bar(a,b,.089,.076,c);
          if(i<5)bar(a,mix(spine[k<0?4:5],spine[k<0?2:3],(i+1)/6),.043,.059,d);
        }
        block(-.912,.951,k*.947,3.285,.393,.216,c);
        bar([.626,.943,.947*k],[2.961,1.766,.947*k],.126,.091,c);
        bar([2.332,.213,.927*k],[2.816,3.501,.991*k],.102,.105,c);
      }
      const gears=[[-1.477,5.491,.911,1.117,12],[-.586,3.381,1.22,.883,11],[1.168,2.497,1.494,1.241,10],[-2.304,2.384,1.616,.901,9],[-.799,6.976,.626,.633,8],[2.543,3.831,.809,.526,7],[-.454,4.166,-1.31,1.417,12],[1.949,1.542,-1.21,.984,9]];
      for(let j=0;j<gears.length;j++){
        const [a,y,b,r,n]=gears[j],o=[a,y,b];
        beam([a,y,-1.613],[a,y,1.788],.044,d,.044,6);
        wheel(o,r,n,j===6?h:c,.046);
        bar(o,[a+.371*r,y+.573*r,b+.069],.098,.051,c);
        if(j===0||j===2||j===5){
          around(2*n,u=>bar(polar(o,u,r-.038),polar(o,u,r+.08),.065,.11,c));
        }
      }
      for(let [i,j] of [[0,3],[1,4],[1,2],[2,5],[6,7]]){
        const [a,h,b,r]=gears[i],[x,y,z,s]=gears[j],u=Math.atan2(y-h,x-a);
        for(let k of sides)bar(polar([a,h,b],u+k*PI/2,r),polar([x,y,z],u+k*PI/2,s),.028,.031,d);
      }
      for(let [a,h,b] of [[-2.41,4.279,.953],[.328,5.633,-.772],[2.824,2.964,-.421]]){
        tube([[a,.486,b],[a,h*.639,b],[a-.259,h*.868,b],[a+.167,h,b],[a+.343,h+.107,b-.042]],.107,c,false,7,14);
        beam([a+.12,h-.014,b],[a+.343,h+.107,b-.042],.153,d,.256,9);
      }
      // Dished pan, crank and the tangle of rods above the wheel tower.
      for(let k of sides)grid(24,6,(u,v)=>[1.084+.796*v*cos(tau*u),4.214+.638*v*sin(tau*u)+.33*v*v,-.333+.612*v*sin(tau*u)-.29*v*v+k*.029],k<0?graphite:d);
      bar([1.091,4.208,-.341],[.112,2.246,-.388],.069,.082,c);
      for(let j=0;j<7;j++){
        const a=[-.927,5.23+j*.236,-.15+j*.049],b=[-2.47+.465*j,7.789-.143*Math.abs(j-3),-.84+.19*j];
        chip(a,b,.047,c);chip(b,[b[0]+.326,b[1]-.274,b[2]+.417],.042,c);
      }
      break;
    }
    case 'helvetia-4581891760':{
      frame();
      slab(0,0,2.25,2.26,.21,shade);
      pedestal([[.21,1.064,1.112,.131,slate],[.341,.749,.741,.493,graphite],[.834,.845,.846,.137,slate]]);
      contact(0,0,1.583,1.714,2.289);
      plaque(0,.591,.378,.637,.324,black,gilt,4);
      const axis=47.358594*PI/180,ink='#785034',mid=1.48;
      const at=(a,r,l)=>[r*sin(a),mid-r*cos(a)*cos(axis)+l*sin(axis),-r*cos(a)*sin(axis)-l*cos(axis)];
      function belt(y,w,r,c){
        for(let k of sides){
          grid(56,1,(u,v)=>at(tau*u,r+.013*k,y+(v-.5)*w),c);
          grid(56,1,(u,v)=>at(tau*u,r+.013*(2*v-1),y+k*w/2),brass);
        }
      }
      belt(0,.187,.781,'#974a38');belt(-.32,.061,.675,ink);
      hoop(0,mid,0,.806,.033,ink,0,PI/2,48);
      beam(at(0,0,-1.004),at(0,0,1.083),.022,brass,.021,9);
      bar(at(0,.673,-.319),at(0,.78,.006),.043,.047,ink);
      for(let k of sides){
        const p=at(0,0,k*.806);
        facet(p,.049,.067,.051,brass);
        bar(p,at(k*PI/2,.781,0),.022,.027,brass);
      }
      around(48,(u,j)=>{
        const p=l=>at(u,.798,l);
        bar(p(-.084),p(j%2?-.042:-.009),.009,.012,gilt);
      });
      const hours=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
      for(let h=-8;h<=8;h++){
        const numeral=hours[(12+h)%12];
        for(let j=0;j<numeral.length;j++){
          const a=h*PI/12+.041*(j-(numeral.length-1)*.5),s=numeral[j];
          for(let k of sides){
            if(k>0&&s==='I')continue;
            const w=s==='I'?0:.012*k;
            bar(at(a+w,.798,.078),at(a+(s==='V'?0:-w),.798,.017),.007,.007,gilt);
          }
        }
      }
      tube(path(43,u=>at(.062*sin(2*tau*u),.768,.248*cos(tau*u))),.01,brass,true,5,44);
      break;
    }

    case 'helvetia-84594477':{
      const c='#252d31',d='#45545a',water='#2f515b',stream='#afd5dc',y=.163;
      frame();
      // OSM way 84594477. Keep the two straight corners and bevel the
      // opposite arcs, without flattening the grade of the surrounding plaza.
      const rim=[[-7.1,-6.1],[-10.2,7.4],[1,10.2],[3,9.691],[4.7,8.6],[6.4,6.896],[7.4,5],[10.1,-7],[-.8,-9.6],[-3.02,-9.44],[-5.1,-8.6],[-6.31,-7.54]];
      for(let i=0;i<rim.length;i++){
        const [x,z]=rim[i],[u,v]=rim[(i+1)%rim.length];
        const a=(u+x)/2,b=(v+z)/2,l=Math.hypot(u-x,v-z),yaw=Math.atan2(z-v,u-x);
        const lo=Math.min(-.181,grade(a,b)-.094);
        face([[0,y,0],[x,y,z],[u,y,v]],water);
        block(a,(.361+lo)/2,b,l+.053,.361-lo,.292,d,yaw);
        block(a,.384,b,l+.044,.071,.317,c,yaw);
        block(a,.421,b,l,.006,.021,slate,yaw);
        contact(a,b,l,.319,.42,yaw);
      }
      function ripple(x,z,r){
        grid(18,1,(u,v)=>add([x,y+.009,z],radial(tau*u,r+.027*v+.043*sin(tau*u*4),0)),'#688d92');
      }
      const splash=(a,b,l,r=.017)=>{waterJet(a,[b[0],y+.006,b[1]],l,r);ripple(b[0],b[1],.187)};
      function motor(a,b,t,h,r=.193){
        frame(a,b,t);
        block(0,y+.066,0,r*2.38,.148,.391,c);
        beam([0,y,0],[0,y+h,0],.046,c,.042,6);
        block(.069,y+.22,0,.243,.208,.266,d);
        post(0,0,r,y+h);
        ripple(0,0,.427);
      }
      // dr Schuufler. The shovel sits low over parallel slide rails.
      motor(3.61,7.17,PI,.977);
      for(let k of sides)bar([k*.146,.389,-.672],[k*.146,.389,.849],.046,.053,d);
      bar([0,.356,-.516],[0,1.213,.567],.092,.067,c);
      plate([[-.232,1.027,.357],[.232,1.027,.357],[.275,1.261,.714],[-.266,1.261,.714]],[0,.017,-.028],d,c);
      splash([0,1.271,.713],[.192,2.721],.485,.033);
      // s’Seechter. The shallow sieve throws a comb of fine jets.
      motor(-2.84,-5.58,-.53,1.237);
      disk(0,0,1.34,.19,.364,d,.566,13);
      for(let j=-3;j<=3;j++)waterJet([j*.117,1.514,.374],[j*.383,y+.004,2.973-.074*j*j],.338+.078*cos(2*j),.013);
      // dr Theaterkopf. A mould of a Muse from the old theatre.
      motor(1.54,-4.85,-.788,1.11,.456);
      const o=[0,1.103,0],ink='#555c58';
      head(...o,1.061,ink,c,c,-.164);
      for(let j=0;j<11;j++){
        const a=-1.826+j*.365;
        facet([.421*sin(a),1.071+.492*cos(a),.083],.133,.159,.262,d);
      }
      for(let k of sides){
        splash([k*.153,1.16,.437],[k*.677,2.796],.718,.026);
        chip([.327*k,1.483,.036],[.548*k,.694,-.063],.132,d,.051);
        bar([0,.861,.468],[k*.137,.898,.438],.034,.047,c);
      }
      // dr Spritzer.
      motor(6.53,-4.88,-.859,1.456);
      wheel([0,1.287,.086],.431,7,c,.032);
      for(let k of sides){
        bar([0,1.22,0],[k*.616,1.73,.19],.044,.047,d);
        splash([k*.616,1.73,.19],[k*1.926,3.536],.746,.019);
      }
      // dr Waggler. Offset counterweight and the long rocking bar.
      motor(4.76,-.45,-1.57,.873);
      bar([-1.121,.459,.046],[1.116,1.568,.036],.091,.094,c);
      block(-.98,.568,.038,.311,.243,.286,d,0,.428);
      splash([1.101,1.581,.038],[1.736,1.824],.717,.028);
      // dr Querpfyffer.
      motor(-6.75,4.92,2.36,1.553);
      for(let j=0;j<3;j++){
        const h=1.653-j*.103;
        beam([-.662,h,0],[.731,h,.051],.033,d,.047,6);
        splash([.719,h,.051],[.813+.357*j,2.177+.416*j],.641+.119*j);
      }
      // dr Wäädel.
      motor(-1.98,4.37,-.369,.892);
      for(let j=-3;j<=3;j++){
        const p=[.822*sin(j*.355),1.045+.822*cos(j*.355),0];
        bar([0,1.013,0],p,.063,.047,c);
        waterJet(p,[p[0]*1.923,y+.014,2.063],.63,.014);
      }
      // d’Spinne. Eight jointed limbs throw water in a circle.
      motor(-3.12,.41,0,.871,.624);
      around(8,u=>{
        const a=radial(u,.772,1.339),b=radial(u,1.042,.684);
        chip([0,1.035,0],a,.046,d);chip(a,b,.042,c);
        waterJet(b,radial(u,1.847,y),.386,.016);
      });
      // dr Suuser.
      motor(-.75,-2.48,.619,1.224);
      for(let k of sides){
        wheel([k*.317,1.341,k*.162],.442,6,c,.032);
        splash([k*.607,1.593,k*.184],[k*1.683,1.134],.384);
      }
      // d’Fontääne, the tallest member of the ensemble.
      motor(.81,1.5,.418,2.71,.408);
      for(let i=0;i<3;i++){
        const r=.483-i*.103,h=.674+.839*i;
        disk(0,0,h,.206,r*.42,c,r,12);
        for(let k of sides){
          bar([.143*k,h-.36,.01],[r*k,h+.184,.033],.036,.041,d);
          splash([r*k,h+.201,0],[k*(.94+.49*i),.21*i],.497,.023);
        }
      }
      waterJet([0,2.872,0],[.296,y,1.013],1.374,.029);
      break;
    }
    case 'helvetia-259669425':{
      frame(0,0,.045);
      // Opposed conical strips. The 54 mm edge has its own return. Each
      // collision segment follows the bowed plate near shoulder height.
      for(let k of sides)for(let i=0;i<2;i++){
        const chord=i?13:12.4,rise=i?1.965:1.836;
        const edge=i?1.575:.523,radius=(.25*chord*chord+rise*rise)/(2*rise);
        const half=Math.asin(chord*.5/radius);
        const pos=(u,v,w=0)=>{
          const a=(u*2-1)*half,R=radius+(.5-v)*(i?-.528:.528)+w*.027;
          // Embed the lower returns across the slight Theaterplatz grade.
          return [k*(edge+rise-radius+R*cos(a)),store&&v===0?-.08:3.7*v,R*sin(a)];
        };
        const tone=k<0?(i?'#804631':'#91583c'):(i?'#965439':'#744030');
        for(let j of sides){
          grid(32,1,(u,v)=>pos(u,v,j),tone);
          grid(32,1,(u,v)=>pos(u,(j+1)/2,v*2-1),'#bc7650');
          grid(1,1,(u,v)=>pos((j+1)/2,v,u*2-1),'#ca8a60');
          for(let m=0;m<21;m++){
            const a=.013+random()*.963,b=.315+.68*random(),w=.002+random()*.009;
            const ink=m%4?'#89492e':'#a66648';
            face([pos(a,b,j*1.069),pos(a+w,b,j*1.069),pos(a+w*.316,b-.069-.24*random(),j*1.069)],ink);
          }
          for(const y of [.031,.974])grid(32,1,(u,v)=>pos(u,y-.013*v,j*1.097),y>.9?'#b86f48':'#713d2f');
        }
        for(let n=0;n<16;n++){
          const [x,,z]=pos(n/16,.414),[a,,b]=pos((n+1)/16,.414);
          contact((a+x)/2,(b+z)/2,Math.hypot(a-x,b-z)+.014,.094,3.7,Math.atan2(z-b,a-x));
        }
      }
      break;
    }
    case 'helvetia-2315559372':{
      const t=-.939,c='#517266',d='#334e44',a='#608074';
      frame(0,0,t);
      slab(0,-.132,2.387,.609,1.041,grey);
      block(0,1.108,-.137,2.409,.139,.683,lightStone);
      contact(0,-.13,2.409,.691,1.179);
      // Helvetia faces downriver. Braid and trailing folds are visible
      // from the bridge behind her, the normal public approach.
      const o=[-.25,1.314,.073];
      const p=torso(o,.344,c,d,.281,.409,[[-1.424,1.107,.593,-1.086,-.248,.843],[1.176,.826,1.666,1.089,-.124,1.947]],true,false);
      for(let j=0;j<10;j++){
        const x=-.264+.049*j,v=.031*sin(2*j);
        tube([[x+.141,2.433,-.012],[x+.064,2.042,-.109+v],[x,1.621,-.152],[x-.092,1.257,-.263+v]],.036,j%3?c:a,false,5,9);
      }
      oval(...p(.269,3.236,.149),.156,.207,.165,d,.03,.086,13);
      for(let j=0;j<12;j++)oval(-.208+.03*sin(j*2.2),2.419-.036*j,-.017-j*.01,.069,.058,.071,j%2?a:c,0,0,7);
      for(let k of sides){
        const hip=add(o,[.137*k,0,0]),knee=[-.208+.177*k,1.226-.041*k,.657-.06*k],ankle=[-.196+.231*k,.557+.09*k,.602+.062*k];
        beam(hip,knee,.157,c,.127,11);
        beam(knee,ankle,.121,c,.058,11);
        oval(...knee,.141,.139,.137,c,0,0,10);
        beam(ankle,add(ankle,[.039,.015-.217,.073]),.063,c,.036,8);
        for(let j=-2;j<=2;j++)facet(add(ankle,[.044+.019*j,-.211+.009*j,.084]),.018,.054,.025,a);
      }
      post(-.219,.149,.401,2.609);
      // Folded mantle, case, shield and spear on the bridge side.
      // The roadway climbs behind the parapet. Bed the loose objects
      // together on a narrow stone ledge above its highest corner.
      let ledge=0;
      if(store){
        const levels=[];
        for(let x of [-1.165,-.58,0,.58,1.165])for(let z of [-1.203,-.79,-.432])levels.push(grade(x,z));
        ledge=Math.max(0,...levels)+.104;
        const bottom=Math.min(-.12,...levels)-.125;
        block(0,(ledge+bottom-.081)/2,-.8,2.341,ledge-bottom-.081,.756,grey);
        block(0,ledge-.041,-.809,2.389,.082,.789,lightStone);
        contact(0,-.809,2.389,.789,ledge);
      }
      turn(t,.488,-.683,PI+.21);
      block(0,ledge+.293,0,.852,.586,.264,d);
      contact(0,0,.852,.264,ledge+.598);
      block(0,ledge+.296,0,.818,.598,.277,c);
      for(let k of sides){
        block(k*.277,ledge+.308,.144,.056,.581,.033,d);
        block(k*.28,ledge+.489,.163,.077,.081,.027,a);
        for(let j of sides)block(k*.39,ledge+.293+.233*j,.151,.066,.088,.032,d);
      }
      tube([[-.133,ledge+.585,0],[-.111,ledge+.674,0],[.106,ledge+.674,0],[.137,ledge+.585,0]],.017,c,false,6,9);
      frame(0,0,t);
      profiles([[ledge+.001,.464,.279,.295,-.674],[.338+ledge*.73,.301,.241,.16,-.481],[.813+ledge*.32,.19,.141,.189,-.421],[1.164,.306,.144,.307,-.356],[1.267,.251,.198,.282,-.205]],c,24,.059);
      turn(t,-.447,-.706,PI-.29);
      ovalShield([0,ledge+.524,0],.524,c,d);
      block(0,ledge+.513,.082,.447,.133,.039,a);block(0,ledge+.513,.082,.133,.447,.039,a);
      contact(0,0,.834,.192,ledge+1.048);
      frame(0,0,t);
      const start=[-1.051,ledge+.024,-1.086],end=[.925,1.294+ledge*.436,store?-.574:.016];
      beam(start,end,.023,d,.026,10);
      chip(end,[1.212,1.476+ledge*.352,store?-.5:.166],.079,c,.005);
      break;
    }

    case 'helvetia-1485039642':{
      const t=-1.232,c='#c4b395',warm='#b6a68b',shadow='#786954',lit='#d7c5a7';
      frame(0,0,t);
      // The lion and two shields sit within a deep return in the cliff.
      // Irregular rings join the silhouette to the quarry's outer edges.
      const outline=[[-5.696,3.213],[-5.819,4.153],[-5.434,4.646],[-5.313,5.592],[-4.604,6.214],[-4.228,7.109],[-3.531,7.281],[-2.928,7.918],[-1.426,8.103],[-.506,8.337],[.493,8.249],[1.409,8.098],[2.684,8.013],[3.604,7.56],[4.751,6.871],[5.084,6.163],[5.741,5.804],[5.787,4.628],[5.332,3.211],[3.712,3.082],[1.423,3.023],[-1.042,3.104],[-2.344,3.007],[-4.302,3.114]];
      const boundary=[[-7.061,2.603],[-7.219,3.877],[-6.912,4.746],[-7.022,6.774],[-7.21,8.082],[-7.086,10.486],[-5.246,10.599],[-4.112,10.607],[-2.256,10.461],[-.88,10.749],[.811,10.63],[2.622,10.723],[4.037,10.401],[5.909,10.553],[7.134,10.348],[7.241,8.167],[7.193,6.24],[7.107,4.427],[7.242,2.483],[7.04,-.68],[2.666,-.814],[-2.459,-.829],[-4.436,-.795],[-6.939,-.738]];
      const surface=(i,x,y,z)=>[x,y,z+.077*sin(48*i)];
      const stoneTone=['#938977','#a6987f','#aa9d89','#918674','#9b8f7a'];
      const lines=[outline.map(([x,y])=>[x*.927,5.37+(y-5.37)*.946,-1.046]),
        outline.map(([x,y],j)=>surface(j,x*.961,5.36+(y-5.36)*.978,-.627)),
        outline.map(([x,y],j)=>surface(j,x,y,.237)),
        outline.map(([x,y],j)=>surface(j,x*1.031,5.35+(y-5.35)*1.058,.419)),
        boundary.map(([x,y],j)=>surface(j,x,y,.392)),
        boundary.map(([x,y])=>[x,y,-1.77])];
      for(let i=0;i<outline.length;i++){
        const j=(i+1)%outline.length;
        face([[0,5.114,-1.051],lines[0][i],lines[0][j]],'#62594b');
        face([[0,5.011,-1.77],lines[5][i],lines[5][j]],shade);
        for(let l=0;l<5;l++)face([lines[l][i],lines[l][j],lines[l+1][j],lines[l+1][i]],l===0?'#6b6353':l===1?shadow:stoneTone[(l+3*i)%5]);
      }
      for(let i=0;i<49;i++){
        const x=random()*13.731-6.81,y=.21+9.876*random();
        if(Math.abs(x)<5.861&&y>2.586&&y<9.71)continue;
        chip([x,y,.398],[Math.min(x+.272+random()*1.488,6.98),y+.012,.436],.053+random()*.107,stoneTone[i%5],.018);
      }
      contact(0,-.718,14.186,2.445,10.587);
      contact(0,.639,10.764,1.127,3.316);
      if(store){
        // Above the pond, the carving occupies one dressed panel of a
        // much wider quarry face. Keep this landscape out of the Journal.
        const carvingSeed=seed;
        const rock=['#948875','#837966','#a79982','#948972','#968974','#a5957b'];
        const leaf=['#3e5932','#607740','#516c3e','#36583b','#678143'];
        const cols=[-18.7,-17.2,-15.5,-14.4,-12.7,-11.1,-10.3,-9.2,-8.1,-7.34,-6.54,-6.07,-4.1,-2.81,-1.24,.36,2.09,3.95,5.97,6.55,7.43,8.47,9.81,11.73,12.69,13.83,15.31,16.11,17.84];
        const strata=[0,.94,1.87,2.41,3.52,4.79,5.17,6.42,7.99,8.51,9.77,10.36,11.11,12.58];
        const last=strata.length-1;
        const wall=cols.map((x,i)=>{
          const ax=Math.abs(x),flank=ax>6.3;
          const lip=flank?.973+1.466*Math.abs(sin(x*.419))+.212*sin(4*x):.704;
          const toe=Math.min(-.963,grade(x,lip)-.624,grade(x,-4.6)-.617);
          const cap=12.62+.682*sin(.769*x)+.425*cos(1.481*x)+.183*sin(3.46*x);
          const fade=Math.min(1,Math.max(.022,(x<0?18.91-ax:18.31-ax)/6.77));
          const top=cap*fade+(1-fade)*(toe+.817);
          return strata.map((level,j)=>{
            const rise=j===0?toe:j===last?top:level*top/12.58;
            const y=flank?rise+(j&&j<last?.124*sin(3*i+2*j)+.068*cos(i*.812+j):0):
              j===0?toe:j===last?top:j<last-1?level+.089*sin(i+3*j):level+.093*cos(i);
            const dx=j===0?0:.119*sin(8*i+j*2.59);
            const z=flank?lip+.234*cos(1.67*i+.54*j)-.163*(j%3)-.832*Number(j===last):
              j<11?-1.248:j===last?-.779+.313*cos(i):.928+.213*sin(i*3.167);
            return [x+dx,y,z];
          });
        });
        const rear=(i,top)=>[cols[i],wall[i][top?last:0][1]-(top?.513:0),-5.57+.499*cos(i*.845)];
        for(let i=1;i<cols.length;i++){
          const A=wall[i-1],B=wall[i],mid=(cols[i]+cols[i-1])/2;
          for(let j=1;j<=last;j++){
            const p=A[j-1],q=B[j-1],r=B[j],s=A[j];
            const col=rock[(j*3+Math.floor(random()*2.964))%6];
            face([p,q,r],col);face([s,p,r],random()<.733?col:rock[(i+j)%6]);
            if(j<last&&j>1&&(Math.abs(mid)>6.36||j>10)&&random()<.739){
              // Projecting beds, a shaded underside, and cracks that
              // die into the adjoining rock rather than regular mortar.
              const a=add(s,[0,.011,.018]),b=add(r,[0,.011,.018]);
              const l=add(mix(a,b,.108),[.029,-.069,.156]);
              const m=add(mix(a,b,.811),[0,-.024,.123]);
              face([a,b,m,l],j%3?stoneTone[2]:wash);
              face([l,m,add(mix(a,b,.357),[0,-.137,.028])],'#655c4e');
              if(i%3===0){
                const crack=add(mix(a,b,.363),[0,0,.017]);
                face([crack,add(crack,[.047,0,.001]),add(mix(crack,q,.665),[-.055,0,.143])],'#635a49');
              }
            }
          }
          const rb=rear(i,false),rt=rear(i,true),lb=rear(i-1,false),lt=rear(i-1,true);
          face([A[last],B[last],rt,lt],'#65704b');
          face([lb,lt,rt,rb],rock[i%6]);
          const width=cols[i]-cols[i-1],front=Math.max(A[1][2],B[1][2]);
          contact(mid,(front-5.57)/2,width+.053,front+5.57,(A[last][1]+B[last][1])/2);
        }
        for(const i of [0,cols.length-1]){
          const C=wall[i];
          for(let j=1;j<=last;j++)face([C[j-1],C[j],mix(rear(i,false),rear(i,true),j/last),mix(rear(i,false),rear(i,true),(j-1)/last)],rock[j%6]);
        }
        const tuft=(p,r,ink)=>{
          const [a,y,b]=p;
          const ring=path(7,u=>[a+r*cos(u*tau),y+r*(random()-.5)*.36,b+r*.71*sin(tau*u)]);
          for(let k=0;k<7;k++){
            const m=ring[k],n=ring[(k+1)%7];
            face([m,n,[a+r*.106,y+.682*r,b]],k%4?ink:leaf[1]);
            face([n,m,[a,y-.437*r,b]],k%2?leaf[3]:leaf[0]);
          }
        };
        // Deciduous trees behind the rim, and smaller roots taking
        // hold in the seams where the bank meets the water.
        for(let i of [3,6,9,12,16,19,23,26]){
          const P=wall[i][last],size=1.063+.459*random(),a=P[0],z=-3.49+random();
          const foot=[a,P[1]-.732,z],fork=[a+.253,P[1]+1.011*size,z-.106];
          chip(foot,fork,.29,'#534b39',.173);
          for(let k=0;k<4;k++){
            const tip=add(fork,[size*1.271*cos(k*2.35),size*(.924+1.191*random()),size*sin(k*2.35)]);
            chip(fork,tip,.157,'#594b39',.055);
            tuft(tip,(1.176+random()*.52)*size,leaf[(i+k)%5]);
          }
        }
        for(let i of [2,4,5,7,8,9,10,12,14,17,19,20,22,23,24,25,26]){
          const P=wall[i][last];
          tuft(add(P,[.174,.062,-.192]),.871+.772*random(),leaf[i%5]);
          if(Math.abs(P[0])<6.3)continue;
          const foot=wall[i][1];
          for(let j=0;j<3;j++){
            const x=foot[0]+random()*1.436-.713,z=foot[2]+random()*.64;
            const y=grade(x,z),r=.514+random()*.583;
            facet([x,y+.097,z],r,r*.612,r*.695,rock[(i+j)%6]);
            tuft([x,y+.563*r,z+.075],.463+random()*.559,leaf[(i+j)%5]);
          }
          const count=4+Math.floor(7*random());
          let from=add(P,[0,.014,1.123]);
          chip(P,from,.029,'#465632',.019);
          for(let j=0;j<count;j++){
            const to=add(from,[.181*sin(j*2.44+i),-.314,.099*(j<4?1:-.1)]);
            chip(from,to,.019,'#465632',.012);
            for(const k of sides){
              const l=add(to,[k*.227,-.073,.013]);
              face([from,l,add(to,[k*.083,-.144,.029]),to],leaf[(i+j+(k+1))%5]);
            }
            from=to;
          }
        }
        seed=carvingSeed;
      }
      block(0,9.368,.471,11.494,.857,.219,'#ac9c83');
      glyphs('HELVETIORUM FIDEI AC VIRTUTI',0,9.368,.587,.451,shadow);
      block(0,1.991,.463,10.637,1.829,.251,'#ab9d87');
      glyphs('MDCCXCII',0,2.559,.596,.276,shadow);
      for(let j=-2;j<=2;j++)marks(1.951*j,1.807,.596,1.544,.812,7,shadow);
      trim(3.011,5.447,1.173,.274,.31,warm);
      trim(3.321,5.118,1.104,.234,.152,c);
      // A lance and Swiss shield are set farther into the recess.
      ovalShield([-3.876,5.214,-.3],1.436,warm,c);
      block(-3.874,5.418,-.077,1.234,.383,.093,c);
      block(-3.875,5.427,-.075,.389,1.226,.091,c);
      beam([-5.307,3.531,-.29],[-2.969,7.18,-.247],.057,warm,.054,8);
      facet([-2.966,7.181,-.229],.112,.226,.105,c);
      // Bent flank, rib cage and tucked hindquarters. Sections are
      // taken across the spine so the belly narrows before the hip.
      const body=[[-2.373,5.398,.707,.566],[-1.532,5.413,1.271,.922],[-.864,5.373,1.137,1.011],[.246,5.284,1.044,.948],[1.242,5.218,.713,.736],[2.173,4.918,.926,.821],[3.039,4.858,1.132,.896],[3.889,4.618,.898,.758],[4.326,4.508,.325,.361]];
      grid(body.length-1,24,(u,v)=>{
        const [x,y,h,z]=body[Math.round((body.length-1)*u)];
        return [x,y+h*cos(tau*v),.094+z*sin(tau*v)];
      },c);
      oval(2.925,4.613,.568,1.258,.829,.588,warm,-.103,0,14);
      beam([2.291,4.551,.666],[4.012,3.786,.821],.494,c,.239,12);
      beam([4.064,3.795,.824],[1.513,3.688,.976],.233,c,.211,11);
      oval(1.268,3.715,1.037,.477,.236,.272,c,0,0,12);
      tube([[3.889,5.141,.324],[4.371,4.941,.454],[4.713,4.117,.773],[4.523,3.592,1.009],[3.229,3.548,1.242],[2.012,3.627,1.259]],.104,c,false,7,23);
      chip([2.179,3.61,1.219],[1.509,3.653,1.239],.174,warm,.042);
      beam([.252,5.903,.431],[.938,7.359,.194],.082,shadow,.073,9);
      chip([.898,7.217,.208],[.976,7.606,.131],.073,c,.012);
      // French shield beneath the head, with a raised fleur-de-lis.
      oval(-3.367,3.981,1.119,1.412,.651,.253,warm,.183,0,16);
      facet([-3.477,3.995,1.369],.124,.361,.057,lit);
      for(let k of sides){
        tube([[-3.489,3.824,1.381],[-3.494+.254*k,4.082,1.372],[-3.481+.337*k,3.913,1.374]],.039,lit,false,5,8);
        for(let j=0;j<4;j++)chip([-1.617+.14*j,5.718,.787],[-1.027+.241*j,4.592+.206*k,.998],.086,warm,.026);
      }
      block(-3.476,3.884,1.4,.442,.078,.038,lit);
      // Heavy forearm and the paw dropping below the stone shelf.
      beam([-1.24,5.06,.583],[-.95,3.993,1.027],.517,c,.304,12);
      beam([-.972,4.021,1.017],[-1.973,3.683,1.202],.329,c,.251,12);
      beam([-1.973,3.734,1.195],[-2.313,3.046,1.337],.289,c,.246,12);
      for(let j=0;j<4;j++)oval(-2.599+.161*j,2.992+.052*cos(j*2),1.367,.12,.193,.159,c,-.123,0,8);
      // Radiating locks of the mane frame the lowered brow.
      oval(-1.983,5.228,.435,1.267,1.426,.867,warm,.409,0,14);
      around(24,(a,j)=>{
        const p=[-2.237+.861*sin(a),5.156+.885*cos(a),.933-.122*cos(3*a)];
        const tip=add(p,[.266+.411*sin(a),-.273+.416*cos(a),-.597]);
        chip(p,tip,.266,j%3?c:warm,.048);
        chip(add(p,[0,.051,.077]),mix(p,tip,.723),.107,j%4?warm:lit,.02);
      });
      turn(t,-2.737,1.064,-.455);
      oval(0,5.083,0,.837,.858,.694,c,.221,0,14);
      oval(-.175,4.652,.501,.481,.368,.407,c,.176,0,11);
      for(let k of sides){
        oval(.613*k,5.607+.101*k,-.179,.221,.246,.173,warm,0,0,10);
        oval(-.138+.224*k,4.596,.708,.311,.221,.279,lit,.121,0,11);
        chip([-.06+.122*k,5.13,.647],[-.016+.562*k,5.184+.142*k,.541],.122,c,.052);
        tube([[-.073+.138*k,5.055,.691],[-.056+.296*k,5.056+.058*k,.69],[-.061+.473*k,5.052+.109*k,.608]],.036,shadow,false,5,7);
      }
      facet([-.17,4.816,.917],.252,.157,.143,shadow);
      beam([-.168,4.71,.947],[-.174,4.541,.945],.026,shadow,.021,6);
      break;
    }
    case 'helvetia-24977811':{
      const t=-125*PI/180,c='#49675b',d='#354e44',v='#618071',granite='#7f7670';
      // The mapped pin abuts the tower. All depth projects forward.
      side(t,0,1.815);
      slab(0,0,4.304,3.437,.177,grey);
      for(let j=0;j<4;j++){
        const w=4.094-.246*j,d=3.192-.271*j;
        block(0,.266+.172*j,0,w,.177,d,shade);
        contact(0,0,w,d,.352+.172*j);
      }
      pedestal([[.864,3.314,2.271,.289,granite],[1.153,3.392,2.317,.196,ash],[1.349,3.011,2.048,1.164,granite],[2.513,3.231,2.289,.18,grey]]);
      const arch=path(16,u=>[1.604*cos(u*PI*16/15),2.689+.511*sin(u*PI*16/15),-1.143]);
      plate(arch,[0,0,2.289],granite,ash);
      glyphs('1307',0,2.879,1.158,.193,brass);
      glyphs('WILHELM TELL',0,1.915,1.047,.266,brass);
      glyphs('1895',0,1.016,1.154,.152,brass);
      contact(0,0,3.297,2.276,2.986);
      profiles([[2.887,1.571,.986],[3.256,1.456,.941],[3.52,1.161,.764],[3.758,.732,.469]],d,13,.124);
      around(14,(a,j)=>facet(radial(a,1.007,3.336),.491,.302+.111*cos(a),.339,j%3?c:d));
      contact(0,0,2.627,1.823,3.628);
      post(-.37,.013,.364,6.944);post(.684,.212,.369,5.806);
      // Hooded Tell steps down over the rocks, Walter looks up and
      // clasps the hand that reaches over his far shoulder.
      const o=[-.343,5.251,.038];
      const p=torso(o,.456,c,d,.098,.094,[[-1.473,1.112,.308,-1.054,2.017,1.326],[1.856,1.047,-.011,3.103,.304,.769]],true,false);
      stance(p(-.347,-.036,.03),[-.746,4.354,.436],[-.781,3.539,.268],.199,c);
      stance(p(.366,-.028,0),[.017,4.587,.011],[.019,3.661,-.339],.191,c);
      for(let k of sides){
        const a=[k<0?-.768:.014,k<0?3.568:3.685,k<0?.257:-.349];
        boot(.177*k,d,...a,1.984);
        for(let i=0;i<5;i++)disk(a[0],a[2]+.037*i,a[1]+.219+.072*i,.055,.109+i*.006,d,.111+i*.006,9);
      }
      folds([-.372,4.468,.079],.634,1.384,.48,c,d,12);
      oval(-.306,5.441,.038,.456,.097,.327,d,0,0,15);
      block(-.301,5.444,.377,.163,.093,.057,v);
      for(let k of sides){
        chip(p(.281*k,3.233,.005),p(1.246*k,1.378,-.519),.149,d,.104);
        chip(p(.621*k,2.317,-.29),p(1.151*k,-1.271,-.812),.218,c,.109);
      }
      oval(-.292,6.711,.008,.266,.321,.229,d,0,-.144,15);
      for(let j=-3;j<=3;j++)chip(p(.106*j+.093,2.821,.451-.028*Math.abs(j)),p(.131*j+.121,2.142+.113*Math.abs(j),.563),.059,d,.019);
      arbalest([-.701,5.708,.982],[-1.043,7.157,-.466],1.203,d);
      const boy=torso([.691,4.608,.199],.307,c,d,-.391,.119,[[-1.036,.866,.554,-.682,.268,.763],[1.133,1.361,.92,1.031,2.391,.459]],true);
      for(let k of sides){
        const x=.683+.117*k;
        stance([x,4.586,.193],[x+.071*k,4.121,.312-.103*k],[x+.137*k,3.554,.174-.238*k],.137,c);
      }
      folds([.69,4.237,.166],.343,.773,.289,c,d,9);
      oval(...boy(-.41,3.356,.065),.206,.069,.156,v,.138,0,12);
      chip(boy(-.497,3.411,.018),boy(-.772,3.921,.011),.044,v,.008);
      break;
    }
    case 'helvetia-2584065289':{
      const t=-1.991,red='#a9332e',blue='#466679',mint='#50816c',sand='#ba9875',flesh='#d89970';
      frame(0,0,t);
      // Octagonal stone trough, with its own recessed water surface.
      const ring=(h,r)=>path(8,u=>radial((u+.0625)*tau,r,h));
      prism(ring(-.196,1.912),ring(.246,1.931),grey);
      prism(ring(.246,1.884),ring(.809,1.849),sand);
      prism(ring(.809,1.871),ring(.873,1.877),pool);
      around(8,u=>{
        const radius=1.781;
        side(t,u,radius);
        block(0,.926,0,1.469,.197,.209,tuff);
        block(0,.732,-.056,1.427,.085,.157,wash);
        block(0,.331,-.036,1.407,.067,.113,cream);
        for(let k of sides){
          chip([.076*k,.507,-.011],[.536*k,.622,.019],.068,wash,.033);
          chip([.526*k,.591,.018],[.178*k,.518,.014],.044,cream,.067);
        }
        facet([0,.522,.027],.127,.131,.056,tuff);
      });
      frame(0,0,t);post(0,0,1.814,1.022);post(0,0,.38,4.327);
      profiles([[.873,.501,.501],[1.219,.449,.449],[1.339,.53,.53],[1.639,.326,.326],[1.779,.301,.301],[1.83,.326,.326]],wash,12);
      for(let j=0;j<4;j++){
        side(t,j*PI/2);
        beam([0,1.539,.224],[0,1.497,.977],.038,brass,.042,8);
        chip([0,1.301,.366],[0,1.484,.863],.043,bronzeLight,.018);
        waterJet([0,1.498,.979],[0,.881,1.392],.134,.026);
      }
      frame(0,0,t);
      disk(0,0,1.822,1.318,.262,blue,.221,18);
      around(12,u=>chip(radial(u,.246,1.826),radial(u,.224,3.152),.044,mint,.031));
      for(let [a,h,r,c] of [[1.762,.073,.341,gilt],[1.843,.068,.308,red],[3.105,.134,.311,gilt],[3.211,.378,.387,blue],[3.599,.119,.488,red],[3.719,.089,.451,gilt],[3.808,.119,.482,tuff]])disk(0,0,a,h,r,c,r,12);
      around(8,(u,i)=>{
        side(t,u);
        chip([0,3.211,.217],[0,3.56,.471],.102,mint,.117);
        facet([0,3.439,.383],.096,.134,.094,i%2?gilt:flesh);
        hoop(0,3.519,.457,.081,.021,brass,0,0,10);
      });
      frame(0,0,t);
      const p=torso([0,4.829,0],.244,steel,graphite,.047,.036,[[-1.309,1.141,.096,-1.714,1.671,.983],[1.434,.942,-.148,.952,.112,.438]],false,false);
      for(let k of sides){
        const x=.198*k,ankle=[.221*k,4.029,.019+.019*k];
        beam([.093*k,4.813,-.013],[x,4.465,.031],.115,red,.092,8);
        for(let j=-1;j<=1;j++)chip([.116*k+.054*j,4.777,.092],[x+.046*j,4.503,.107],.023,blue,.016);
        oval(x,4.418,.043,.103,.117,.101,slate,0,0,9);
        beam([x,4.42,.035],ankle,.091,steel,.052,9);
        boot(.262*k,soot,ankle[0],3.936,ankle[2],1.064);
        oval(...p(.951*k,2.087,.058),.113,.092,.124,gilt,0,0,8);
      }
      for(let j=0;j<3;j++)oval(0,4.819+.081*j,.011,.229,.071,.168,j?slate:brass,0,0,11);
      head(.012,5.565,.033,.257,flesh,soot,graphite);
      oval(.012,5.663,.019,.177,.11,.167,blue,0,0,12);
      disk(.012,.022,5.648,.032,.197,gilt,.191,14);
      for(let j=0;j<4;j++)chip([.072,5.729,.029],[.296+.047*j,6.029-.071*j,-.037],.047,j%2?red:white,.008);
      // Guild colours and the bear with a firearm between the boots.
      beam([-.423,3.918,.236],[-.423,6.177,.236],.023,bronzeLight,.018,8);
      facet([-.423,6.177,.236],.052,.069,.051,gilt);
      const cloth=(u,v)=>[-.437-u*.788,6.071-v*.578+.086*sin(6*u),.232+.092*sin(8*u)+.046*v];
      grid(14,2,cloth,red);
      grid(14,2,(u,v)=>add(cloth(u,.029+.618*u+.313*v),[0,0,.007]),gilt);
      for(let j=0;j<4;j++)facet(add(cloth(.306+j*.111,.362+j*.085),[0,0,.018]),.073,.064,.031,black);
      oval(0,4.137,.269,.119,.172,.113,darkBronze,0,.284,9);
      oval(.016,4.294,.314,.099,.089,.086,black,0,0,9);
      oval(.063,4.272,.372,.063,.05,.049,darkBronze,0,0,8);
      for(let k of sides){
        facet([.019+.068*k,4.371,.318],.036,.031,.031,black);
        chip([.082*k,4.186,.302],[.121+.066*k,4.186-.021*k,.441],.047,darkBronze,.032);
      }
      bar([-.092,4.292,.337],[.224,4.147,.489],.068,.047,soot);
      beam([.104,4.241,.46],[.531,4.044,.681],.024,iron,.019,7);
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
