import * as T from 'three';
import {sculpture,reliefFinish} from './artGeometry.js';

// Sculptural studies in World metres. See italiaArt for artwork, artist,
// material and location sources. Relief and fine detail are interpretive.
// Each model remains local to its own loaded cell.
const tau=2*Math.PI;
const {cos,sin,PI}=Math;

const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const vec=p=>new T.Vector3(...p);

// One indexed mesh per work. A shared local frame keeps rotated details,
// ground contacts and the world collision shapes on the same axes.
export function italia({id,x,z,work},ground,{parent},store,offset){
  const {base,vertices,rgb,indices,frame,grade,contact,post,shape,face,grid,block,oval,beam,disk,tube,hoop,path,vertex,ink:setInk}=sculpture(x,z,ground,store,offset);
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
  const black='#2c2a27',oxide='#3a3732';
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
    const dict={A:'60 02 28 35',D:'06 01 15 57 76',1:'31 17 68',2:'02 25 53 36 68',3:'02 28 86 45',9:'02 25 53 30 58 86',5:'20 03 35 58 86',7:'02 27',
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
  const roundel=(x,y,z,r,bg,fg)=>{
    beam([x,y,z],[x,y,z+.079],r,bg,r,16);
    facet([x,y+r*.22,z+.1],r*.296,r*.403,.115,fg);
    chip([x-r*.077,y+r*.35,z+.157],[x+r*.285,y+.094*r,z+.18],.073*r,fg);
    chip([x,y-.137*r,z+.098],[x,y-.62*r,z+.094],.236*r,fg,.536*r);
  };
  function colonnette(a,b,h,t,r,ink,crown,n=12){
    disk(a,b,h,t*.088,r*1.19,crown,r,12);
    disk(a,b,h+t*.079,t*.782,r,ink,r*.839,n);
    disk(a,b,h+t*.85,t*.117,r*.861,crown,r*1.295,10);
    block(a,h+.979*t,b,r*2.67,t*.045,r*2.67,crown);
    around(6,u=>chip([a+.873*r*sin(u),h+.868*t,b+.873*r*cos(u)],[a+1.29*r*sin(u),h+.957*t,b+1.29*r*cos(u)],.188*r,crown,.301*r));
  }
  // True open arch under the lintel. Segment the archivolts so the
  // blocks of stone and their joints follow the curve of the intrados.
  function vault(x,spring,r,breadth,top,trimWidth,c,d,n=16){
    const a=(ang,r,z)=>[x+r*cos(ang),spring+r*sin(ang),z];
    for(let j=0;j<n;j++){
      const v=PI*j/n,w=PI*(j+1)/n,l=a(v,r,-breadth),p=a(w,r,-breadth);
      plate([l,p,[p[0],top,-breadth],[l[0],top,-breadth]],[0,0,2*breadth],c,d);
      for(let s of sides){
        const z=s*(breadth+.011),col=j%2?c:d;
        plate([a(v,r,z),a(w,r,z),a(w,r+trimWidth,z),a(v,r+trimWidth,z)],[0,0,s*.106],col,d);
      }
    }
  }
  function needle(t,y,h,r,c,cap,rows=19){
    frame(0,0,t);
    const top=y+h-1.224*r;
    prism(rect(y,r*2,r*2),rect(top,r*1.303,r*1.303),c);
    prism(rect(top,r*1.303,r*1.303),rect(y+h,.026,.026),cap);
    // Subdued strokes evoke the rhythm of incised hieroglyphs at distance.
    around(4,u=>{
      side(t,u);
      for(let j=0;j<rows;j++){
        const f=(j+.48)/rows,w=r*(1-.3485*f),z=w+.013,H=y+f*(top-y),d=.35*(top-y)/rows,p=(a,v)=>[a*w,H+d*v,z-.3485*r*v*d/(top-y)];
        for(let l=-1;l<2;l++){
          const a=l*.546;
          const kind=(j+7*l+26)%4,v=[[0,1],[.127,-.62],[.105,.38],[0,.513]][kind];
          face([p(a-.163,-.656),p(a+.123,-.616),p(a+v[0],v[1]),p(a-.117,.521)],'#8d6357');
          face([p(a-.166,.682),p(a+.184,.682),p(a+.184,.772),p(a-.166,.772)],'#b98b77');
        }
      }
    });
    frame(0,0,t);
  }
  function cross(y,h){
    disk(0,0,y,h*.269,h*.136,brass,h*.069,8);
    block(0,y+h*.606,0,h*.078,h*.788,h*.084,brass);
    block(0,y+h*.725,0,h*.608,h*.074,h*.069,brass);
  }
  function waterJet(p,q,lift,r=.023){
    const arc=u=>add(mix(p,q,u),[0,lift*4*u*(1-u),0]);
    grid(10,5,(s,t)=>add(arc(s),[r*cos(t*tau),r*sin(t*tau),0]),jet);
    for(let i=0;i<2;i++)grid(13,1,(u,v)=>add(q,radial(tau*u,r*(3.7+5*i+.638*v+.483*sin(tau*3*u)),.008)),jet);
  }
  function basin(t,w,d,y,r=.28,scallop=0,petals=4,c=tuff,n=48,extendFooting=false){
    frame(0,0,t);
    const at=(u,b,Y)=>{const a=u*tau,l=1+scallop*cos(petals*a);return [sin(a)*(w*l-b),Y,cos(a)*(d*l-b)]};
    const levels=[[-.196,.038],[.1*y,0],[.24*y,.044],[y-.085,.044],[y,0],[y+.085,r*.32],[y+.087,r-.024],[y-.009,r],[y-.133,r]];
    // Both piazzas slope beneath the outer basin.
    // Extend only the footing so the rim and water stay level.
    if(id==='italia-159395911'||extendFooting){
      for(let i=0;i<n;i++){
        const [x,,z]=at(i/n,levels[0][1],0);
        levels[0][0]=Math.min(levels[0][0],grade(x,z)-.12);
      }
    }
    for(let i=1;i<levels.length;i++)grid(n,1,(u,v)=>{const [h,a]=levels[i-1+v];return at(u,a,h)},i===3?wash:c);
    grid(n,1,(u,v)=>v?at(u,r-.031,y-.121):[0,y-.121,0],pool);
    for(let i=0;i<2;i++)grid(n,1,(u,v)=>at(u,r+.092+.183*i+v*.034,y-.114),'#84bcac');
    if(id==='italia-159395911'){
      // Opposite edges of the eight-sided rim form four inscribed strips.
      // Use the shorter radius to keep all corners inside the stone.
      const radius=Math.min(w,d);
      for(let j=0;j<4;j++){
        contact(0,0,2*radius*cos(PI/8),2*radius*sin(PI/8),y+.087,(j+.5)*PI/4);
      }
      return;
    }
    if(id==='italia-99368270'){
      // Piazza Mattei's octagon is stretched. Run each strip inward
      // from its own marble edge, keeping the corners off the paving.
      for(let j=0;j<n;j++){
        const [x,,z]=at(j/n,0,0),[u,,v]=at((j+1)/n,0,0);
        const angle=Math.atan2(z-v,u-x);
        contact((x+u)/2-sin(angle),(z+v)/2-cos(angle),Math.hypot(u-x,v-z),2,y+.087,angle);
      }
      return;
    }
    if(id==='italia-52332687'){
      // Inscribed circles tangent to the ellipse at z = d*u. Their
      // centres lie on the long axis. Keep both shoulders off the paving.
      for(let i=-4;i<=4;i++){
        const u=i/4, e2=1-w*w/(d*d);
        post(0,d*e2*u,w*Math.sqrt(1-e2*u*u),y+.087);
      }
      return;
    }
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
      if(id==='italia-262032514'||id==='italia-2676800498')
        bent(at(.852*k,2.087,0),e,hand,s*.326,c,.47,true);
      else limb(at(.904*k,2.087,0),e,hand,s*.307,c);
      if(fingers)palm(hand,.293*s,c);
    }
    return p;
  }
  function dolphin(o,s,c,d){
    const p=(x,h,z)=>add(o,[x*s,h*s,z*s]);
    beam(p(0,.221,.103),p(0,.484,-.125),.216*s,c,.132*s,7);
    beam(p(0,.471,-.12),p(0,.986,-.105),s*.144,c,s*.05,7);
    oval(...p(0,.144,.216),s*.207,s*.224,s*.277,c,0,.292,8);
    for(let k of sides){
      facet(p(.123*k,.22,.39),.033*s,.053*s,.074*s,d);
      chip(p(k*.116,.273,.058),p(k*.324,.612,.025),s*.108,c,s*.018);
      chip(p(0,.926,-.106),p(k*.321,1.118,-.179),s*.109,c,s*.027);
    }
    beam(p(0,.117,.383),p(0,.051,.619),s*.124,c,s*.081,8);
    facet(p(0,.042,.641),s*.074,s*.067,s*.023,d);
    return p(0,.047,.655);
  }
  function bee(p,r,c,d){
    const at=(x,h,z)=>add(p,[x*r,h*r,z*r]);
    oval(...p,.273*r,.489*r,.271*r,c,0,.09,9);
    oval(...at(0,-.438,.066),.199*r,.184*r,.226*r,c,0,0,8);
    for(let k of sides){
      oval(...at(k*.382,.134,.112),.153*r,.461*r,.083*r,d,-k*.646,0,9);
      for(let j=-1;j<=1;j++)chip(at(k*.213,j*.161,.057),at(k*.421,j*.146-.109,.021),r*.039,c,r*.021);
    }
  }

  function lion(x,y,z,s,c,d,eyes){
    const p=(a,b,h)=>[x+s*a,y+s*b,z+s*h];
    oval(...p(0,.143,0),.586*s,.661*s,.549*s,c,0,0,10);
    for(let k of sides){
      oval(...p(k*.501,.432,.052),.129*s,.134*s,.081*s,d,0,0,7);
      oval(...p(k*.17,-.08,.436),.228*s,.163*s,.186*s,c,0,0,9);
      const l=p(k*.239,.201,.471);
      facet(l,.083*s,.063*s,.056*s,eyes);
      chip(p(k*.039,.23,.54),p(k*.314,.32,.456),s*.041,c,s*.079);
    }
    facet(p(0,.021,.575),.131*s,.083*s,.109*s,d);
    around(13,u=>chip(p(.546*sin(u),.134+.627*cos(u),.016),p(.798*sin(u),.854*cos(u),-.176),s*.157,d,s*.052));
    return p(0,-.21,.557);
  }
  // Piazza Navona. Locate the four projecting lobes and four diagonal
  // seats from the same scalloped ellipse used by basin(). Local +Z looks
  // into the lower pool. All carving stays in the existing indexed batch.
  function seat(t,u,w,d,scallop,inset){
    const q=1+scallop*cos(8*u);
    const a=(w*q-inset)*sin(u),b=(d*q-inset)*cos(u);
    frame(a*cos(t)+b*sin(t),b*cos(t)-a*sin(t),t+u);
  }
  function shellFan(x,y,z,r,ink){
    const point=(u,v)=>{
      const a=(u-.5)*2.51,f=v*r*(1+.048*cos(9*tau*u));
      return [x+sin(a)*f,y-cos(a)*f,z+v*.15+.062*v*cos(9*tau*u)];
    };
    grid(36,2,point,ink);
    for(let j=1;j<9;j++)beam(point(j/9,0),point(j/9,1),.013,white,.02,5);
  }
  // Preserve a clear shaft through the fingers of a clenched hand.
  function hold(p,shaft,side){
    const d=vec(shaft).normalize(),across=d.clone().cross(new T.Vector3(0,0,1)).normalize().multiplyScalar(side);
    const at=(x,y,z)=>vec(p).addScaledVector(across,x).addScaledVector(d,y).add(new T.Vector3(0,0,z)).toArray();
    oval(...at(.054,0,-.038),.102,.125,.077,white,0,0,9);
    for(let j=-1.5;j<=1.5;j++){
      const y=j*.048;
      tube([at(.104,y,0),at(.058,y,.066),at(-.045,y,.063),at(-.068,y,-.014)],
        .026,white,false,5,5);
    }
    beam(at(-.023,-.082,-.061),at(-.07,.031,.006),.038,marble,.027,6);
  }
  function locks(p,r,count,lean){
    for(let j=0;j<count;j++){
      const f=j/(count-1)-.5;
      const at=(a,b,c)=>add(p,[a*r,b*r,c*r]);
      tube([at(f*.62,0,.28),at(f*.77,-.28,.48),at(.46*f+lean,-.52+.29*Math.abs(f),.43),
        at(.43*f+lean+.03,-.61+.36*Math.abs(f)+.055*sin(j*3),.32)],.067*r,j%2?cream:marble,false,5,6);
    }
  }
  function grasp(p,s,dir,spread){
    oval(...p,.117*s,.133*s,.075*s,white,-dir*.28,0,8);
    for(let j=0;j<4;j++){
      const u=(j-1.5)*.052;
      const tip=spread?[u*1.79,.282-.038*Math.abs(j-1),.071]:[u,.04,.16];
      tube([[u,.042,.013],[u*1.17,.137,.081],tip].map(q=>add(p,q.map(v=>s*v))),.028*s,white,false,5,4);
    }
    beam(add(p,[-dir*.07*s,0,.027*s]),add(p,[-dir*.183*s,.122*s,.057*s]),.041*s,marble,.029*s,6);
  }
  // Pleated sash over the hips. Each end turns back into its stone seat.
  function mantle(a,b,c,r,ink){
    grid(13,17,(u,v)=>{
      const p=mix(mix(a,b,u),mix(b,c,u),u);
      const f=r*(.38+.62*sin(PI*u)),h=(v-.5)*f;
      return add(p,[h*.17,h,.086*sin(PI*u)+.056*cos(4*tau*v+u*2)*f-h*h]);
    },ink);
  }

  // Model hair as swept, overlapping locks rather than radial points.
  function waves(p,s,fall,part){
    oval(...add(p,[0,.315*s,-.065*s]),.438*s,.279*s,.455*s,marble,0,0,11);
    for(let j=0;j<8;j++){
      const a=j*tau/8,tip=.292-(1-cos(a))*fall;
      const at=(angle,h,r)=>add(p,[r*s*sin(angle),s*h,s*r*cos(angle)]);
      tube([at(a-part,.495,.166),at(a,.445,.352),at(a+.201,tip+.14,.419),
        at(a+.327,tip,.422),at(a+.174,tip-.032,.406)],s*(.079+.013*cos(3*a)),j%3?marble:cream,false,4,6);
    }
  }
  // Navona only. Share the wrap index as well as the two poles so
  // computeVertexNormals sees one surface through the inside of a bend.
  function skin(start,rows,end,n,ink){
    const first=vertices.length/3;
    setInk(ink);
    vertex(...start);
    for(const row of rows){
      const base=vertices.length/3;
      for(let i=0;i<n;i++){
        const a=base+i,b=base+(i+1)%n;
        vertex(...row(tau*i/n));
        if(base===first+1)indices.push(first,b,a);
        else indices.push(a-n,b-n,a,b-n,b,a);
      }
    }
    const tip=vertices.length/3;
    vertex(...end);
    for(let i=0;i<n;i++)indices.push(tip-n+i,tip-n+(i+1)%n,tip);
  }
  function section(p,u,v,r){
    return t=>p.clone().addScaledVector(u,r*cos(t)).addScaledVector(v,r*sin(t)).toArray();
  }
  function bent(a,b,c,r,ink,end=.45,hand=false){
    const upper=vec(b).sub(vec(a)),lower=vec(c).sub(vec(b));
    const span=Math.min(upper.length(),lower.length());
    upper.normalize();lower.normalize();
    const axis=upper.clone().cross(lower);
    if(axis.lengthSq()<1e-6)axis.crossVectors(upper,Math.abs(upper.y)<.9?new T.Vector3(0,1,0):new T.Vector3(1,0,0));
    axis.normalize();
    const mid=upper.clone().add(lower);
    const along=(p,d,f)=>vec(p).addScaledVector(d,r*f);
    const ring=(p,d,w)=>section(p,axis,d.clone().cross(axis),r*w);
    // Keep the bony point of the joint close to the pose anchor. Cut
    // back each straight run to make room for the inside of the fold.
    const halfTan=upper.distanceTo(lower)/Math.max(.001,mid.length());
    mid.normalize();
    const cut=Math.min(.46*span,r*(.48+.85*halfTan));
    const inB=vec(b).addScaledVector(upper,-cut),outB=vec(b).addScaledVector(lower,cut);
    const rows=[
      ring(along(a,upper,-.62),upper,.72),ring(vec(a),upper,1.02),
      ring(vec(a).lerp(inB,.48),upper,.95),ring(inB,upper,.73),
      ring(vec(b).lerp(inB.clone().lerp(outB,.5),.35),mid,.71),
      ring(outB,lower,.74),ring(outB.clone().lerp(vec(c),.27),lower,.79),
      ring(outB.clone().lerp(vec(c),.72),lower,.39+.44*end),
      ring(vec(c),lower,end)
    ];
    rows.push(hand ? ring(along(c,lower,.27),lower,.46) : ring(along(c,lower,end*.53),lower,end*.72));
    skin(along(a,upper,-.91).toArray(),rows,along(c,lower,hand ? .58:end*.76).toArray(),10,ink);
  }
  function coiled(points,r,ink,n,count){
    const curve=new T.CatmullRomCurve3(points.map(vec));
    const {normals,binormals}=curve.computeFrenetFrames(count,false);
    const rows=[];
    for(let i=0;i<count;i++){
      const f=i/count,w=(1-.24*f)*Math.sqrt(1-f**5);
      rows.push(section(curve.getPointAt(f),normals[i],binormals[i],r*w));
    }
    skin(vec(points[0]).addScaledVector(curve.getTangent(0),-.56*r).toArray(),rows,points[points.length-1],n,ink);
  }
  function crag(x,y,z,w,h,d,c){
    const phase=x*3+z*2+y;
    const ledge=(level,width,depth,dx,dz)=>a=>{
      const t=a+.15*sin(phase)+.16*level;
      const scale=1+.086*sin(3*t+phase);
      return [x+w*(dx+width*scale*sin(t)),y+h*(level+.061*cos(2*t+phase)),z+d*(dz+depth*scale*cos(t))];
    };
    skin([x-.14*w,y-.51*h,z],[
      ledge(-.403,.73,.76,-.112,0),ledge(-.126,.97,.96,0,0),
      ledge(.206,.816,.809,.093,-.078),ledge(.384,.496,.549,.065,-.154)
    ],[x+.014*w,y+.469*h,z-.126*d],6,c);
  }
  function lipBands(w,d,lobes,y){
    const stoneBands=[[-.305,.052],[-.239,-.034],[-.179,-.047],[-.132,.024],[-.065,.029],[-.02,-.019],[.042,-.032],[.081,.04]];
    grid(96,stoneBands.length-1,(u,v)=>{
      const a=u*tau,f=1+lobes*cos(8*a);
      const [h,inset]=stoneBands[Math.round(v*(stoneBands.length-1))];
      return [(w*f-inset+.025)*sin(a),y+h,(d*f-inset+.025)*cos(a)];
    },'#c7a894');
  }

  function trident(a,b,s,c){
    beam(a,b,.034*s,c,.043*s,8);
    const d=vec(b).sub(vec(a)).normalize(),r=new T.Vector3(d.y,-d.x,.051).normalize();
    const p=(u,v)=>vec(b).addScaledVector(d,v*s).addScaledVector(r,u*s).toArray();
    for(let j of [-1,0,1]){
      const e=p(.269*j,.579-.09*Math.abs(j));
      if(j)tube([p(0,-.125),p(.237*j,.026),p(.269*j,.196),e],.027*s,c,false,5,8);
      else beam(b,e,.036*s,c,.035*s,7);
      chip(e,p(.269*j,.761-.068*Math.abs(j)),.068*s,c,.003);
    }
  }

  // Patella, heel, calf and a tapered ankle. Keep the relaxed knee
  // separate from the bearing leg, even on small groups.
  function stance(hip,knee,foot,r,c){
    const ankle=add(foot,[0,r*.619,0]);
    if(id==='italia-262032514'||id==='italia-2676800498'){
      bent(hip,knee,add(foot,[0,.29*r,.032*r]),r,c,.39);
      toes(foot[0],foot[1],foot[2]+r*.156,2.329*r,c);
      return;
    }
    beam(hip,knee,r,c,.612*r,11);
    oval(...knee,r*.659,r*.692,r*.68,c,0,0,9);
    beam(knee,mix(knee,ankle,.382),.613*r,c,.652*r,10);
    beam(mix(knee,ankle,.365),ankle,.651*r,c,.339*r,10);
    // Blend the ankle into the instep down to the heel, even on an angled shin.
    const instep=add(foot,[0,.237*r,.032*r]);
    beam(mix(knee,ankle,.978),instep,.344*r,c,.369*r,10);
    oval(...instep,r*.326,r*.268,r*.389,c,0,0,9);
    toes(foot[0],foot[1],foot[2]+r*.156,2.329*r,c);
  }
  function seaHorse(a,h,z,r,c,d){
    const p=(x,y,b)=>[a+x*r,h+y*r,z+b*r];
    beam(p(0,0,0),p(0,.857,.158),r*.316,c,r*.148,8);
    oval(...p(.008,.838,.236),r*.195,r*.226,r*.264,c,0,.557,8);
    beam(p(0,.891,.266),p(0,.676,.613),r*.179,c,r*.125,8);
    for(let k of sides){
      chip(p(k*.087,.97,.168),p(k*.13,1.237,.129),r*.064,c,r*.012);
      chip(p(k*.109,.881,.383),p(k*.156,.873,.387),.047*r,d,.037*r);
      chip(p(k*.211,.068,.197),p(k*.302,.274,.552),r*.107,c,r*.073);
      chip(p(k*.302,.274,.552),p(k*.331,-.039,.41),r*.076,c,r*.05);
    }
    for(let j=0;j<4;j++)chip(p(0,.98-.144*j,.091),p(.076,.948-.158*j,-.274),r*.096,d,r*.009);
  }
  function reins(p,s,c){
    for(let k of sides){
      tube([p(.101*k,1.079,.851),p(.181*k,.973,.503),p(.095*k,1.166,.229)],s*.012,c,false,5,11);
      tube([p(.106*k,.687,-.252),p(.224*k,.446,-.008),p(.213*k,.706,.153)],s*.016,c,false,5,7);
    }
  }

  function railing(w,d,h,count,corner=0){
    for(let k of sides)for(let axis=0;axis<2;axis++){
      const p=(j,y)=>axis?[k*w,y,d*(2*j/count-1)]:[w*(2*j/count-1),y,k*d];
      for(let j=0;j<count;j++){
        block(...p(j,.55*h),.138,h*.956,.138,shade);
        block(...p(j,1.069*h),.168,.057,.168,cream);
        const a=p(j,.89*h),b=p(j+1,.89*h);
        if(corner)beam(a,b,.024,oxide,.024,6);
        else tube([a,add(mix(a,b,.5),[0,-.259*h,0]),b],.022,oxide,false,4,7);
      }
    }
  }
  switch(id){

    case 'italia-23590989':{
      const t=-.225,c='#d4c1a4',h='#e6d9c2',s='#b7a58e';
      frame(0,0,t);
      for(let k of sides){
        for(let [u,w] of [[4.37,2.24],[10.87,4.16]]){
          const a=k*u;
          slab(a,0,w,7.4,14.48,c);
          block(a,5.45,0,w+.073,.215,7.58,h);
          for(let j=0;j<9;j++)block(a,1.53+1.35*j,0,w+.018,.031,7.414,s);
        }
        vault(k*7.14,5.61,1.65,3.7,14.48,.42,c,h,9);
      }
      vault(0,8.2,3.25,3.7,14.48,.546,c,h,16);
      pedestal([[14.46,25.9,7.4,.31,s],[14.77,25.9,7.76,.45,h],[15.22,25.9,7.4,5.27,c],[20.49,25.9,7.73,.29,s],[20.78,25.9,7.8,.22,h]]);
      around(2,u=>{
        side(t,u);
        block(0,17.974,3.763,7.64,3.946,.145,h);
        marks(0,18.185,3.845,6.679,2.421,8,wash);
        for(let k of sides){
          for(let x of [4.41,10.418]){
            const a=k*x;
            block(a,1.43,4.238,1.742,2.86,1.255,h);
            block(a,2.801,4.221,1.956,.213,1.52,s);
            colonnette(a,4.139,2.906,10.242,.536,'#d2ad73',h);
            block(a,14.266,4.021,1.77,2.302,1.288,h);
            block(a,15.419,4.142,2.036,.247,1.249,s);
            contact(a,4.206,1.793,1.403,13.26);
            crowd([a,15.53,3.864],3.307,s,c,[[-.092,.09],[.062,.019]],[[-.149,.558,.067,.02,.58,.163],[.133,.568,.104,-.051,.643,.128]],true);
          }
          for(let j=0;j<2;j++){
            const x=k*(6.125+j*2.219);
            roundel(x,10.73,3.745,.963,'#a98c74',h);
            block(x,17.885,3.753,2.1,3.55,.155,s);
            for(let d=-1;d<=1;d++)facet([x+d*.537,17.876,3.917],.311,1.282-.233*Math.abs(d),.228,d?c:h);
          }
          block(k*7.37,8.666,3.831,5.351,.638,.304,h);
          for(let i=0;i<14;i++)facet([k*(5+i*.368),8.661,4],.103,.277,.087,s);
          chip([k*2.9,10.688,3.802],[k*1.47,12.582,3.802],.075,h,.426);
        }
      });
      break;
    }
    case 'italia-201735339':{
      const t=.29,c='#d1c1a7';
      frame(0,0,t);
      slab(0,0,6.17,6.17,.8,aged);
      pedestal([[.8,5.91,5.91,.47,tuff],[1.27,5.55,5.55,5.1,c],[6.37,5.96,5.96,.6,cream],[6.97,4.12,4.12,.28,wash]]);
      contact(0,0,5.55,5.55,6.9);
      around(4,u=>{
        side(t,u);
        block(0,4.092,2.808,3.862,2.741,.129,cream);
        marks(0,4.1,2.88,3.421,2.191,7,ash);
      });
      frame(0,0,t);
      post(0,0,1.836,35.86);
      disk(0,0,7.25,.76,1.934,c,1.808,28);
      disk(0,0,8.01,27.85,1.834,'#ae9d84',1.618,32);
      const at=(v,l=0,d=0)=>radial(v*tau,1.846-.218*v/20+d,8.05+27.71*(v+l)/20);
      grid(576,1,(u,v)=>at(u*20,v*.069,.061),cream);
      // Alternating bands of standards, shield bosses and processions.
      for(let j=0;j<360;j++){
        const u=j/18;
        face([at(u,.132),at(u+.04,.162),at(u+.034,.437,.108),at(u+.019,.751,.107),at(u,.592,.063)],j%4?c:wash);
        face([at(u+.007,.694,.108),at(u+.028,.711,.091),at(u+.026,.888,.096),at(u+.011,.863,.091)],cream);
        if(j%4===0)face([at(u+.042,.222,.05),at(u+.049,.24,.087),at(u+.047,.988,.066),at(u+.042,.938,.059)],cream);
      }
      disk(0,0,35.86,.621,1.64,cream,2.096);
      block(0,36.652,0,4.185,.35,4.185,c);
      around(32,u=>{const p=radial(u,1.913,36.803);chip(p,add(p,[0,.684,0]),.023,iron)});
      hoop(0,37.465,0,1.91,.036,iron,PI/2,0,32);
      disk(0,0,36.815,1.079,1.124,c,1.032,24);
      profiles([[37.87,.732,.549],[39.43,.495,.482],[40.183,.505,.352],[40.966,.641,.431],[41.1,.318,.3]],patina,30,.124);
      head(0,41.54,0,.617,patina,iron,iron);
      chip([0,41.49,.266],[.035,40.941,.272],.218,patina,.062);
      limb([-.411,40.78,0],[-.709,40.13,.036],[-.66,40.181,.621],.232,patina);
      limb([.456,40.83,0],[.563,40.22,.029],[.241,40.55,.492],.223,patina);
      block(.263,40.33,.412,.446,.704,.21,verdigris);
      beam([-.664,40.267,.604],[-.553,38.04,.658],.072,patina,.051,7);
      break;
    }
    case 'italia-1340656195':{
      const t=-1.46;
      frame(0,0,t);
      slab(0,0,2.182,3.426,.183);
      pedestal([[.182,2.011,3.172,.156,white],[.338,1.92,3.115,.176,tuff],[.514,1.746,2.952,1.258,marble],[1.772,1.938,3.202,.215,tuff],[1.987,2.037,3.362,.162,white]]);
      contact(0,0,1.883,3.131,2.112);
      for(let k of sides){
        side(t,k*PI/2);
        block(0,1.181,.885,2.312,.99,.081,cream);
        marks(0,1.185,.93,1.87,.796,6,ash);
      }
      frame(0,0,t);
      oval(0,3.619,-.109,.773,.841,1.332,marble);
      for(let k of sides){
        for(let b of [-.914,.789]){
          const p=[.392*k,3.45,b],v=[k*.47,2.268,b+.122*k];
          beam(p,v,.337,marble,.225,11);
          oval(...v,.249,.164,.292,white,0,0,10);
          for(let j=-1;j<=1;j++)facet(add(v,[.123*j,-.029,.253-.02*Math.abs(j)]),.051,.073,.046,tuff);
        }
        oval(.483*k,3.852,1.031,.235,.58,.472,tuff,-k*.338,-.193,12);
        oval(.521*k,3.83,1.117,.202,.529,.409,marble,-k*.337,-.214,11);
        const p=(a,b,z)=>[k*a,b,z];
        beam(p(.225,3.479,1.492),p(.282,3.322,1.902),.083,white,.051,9);
        beam(p(.282,3.322,1.902),p(.314,3.499,2.174),.054,white,.008,9);
        oval(.296*k,3.931,1.581,.048,.043,.051,ash,0,0,8);
        for(let j=-3;j<=3;j++)chip(p(.803,3.18,j*.194),p(.809,2.874,j*.194),.038,tuff,.078);
        side(t,k*PI/2);
        block(0,3.701,.775,1.443,1.133,.083,tuff);
        block(0,3.711,.824,1.327,.979,.032,white);
        wreath(0,3.72,.874,.31,cream,12);
        frame(0,0,t);
      }
      oval(0,3.892,1.319,.476,.581,.531,marble);
      tube([[0,3.971,1.655],[0,3.32,1.757],[-.26,2.91,1.849],[-.739,2.95,1.839],[-.895,3.339,1.601],[-.705,3.409,1.462]],.126,marble,false,9,25);
      tube([[0,3.79,-1.319],[.166,3.081,-1.428],[.493,2.882,-1.32],[.585,2.532,-1.087]],.061,tuff);
      pedestal([[4.287,1.356,1.726,.178,cream],[4.465,1.261,1.464,.785,marble],[5.25,1.336,1.473,.211,tuff],[5.461,1.112,1.112,.154,ash]]);
      needle(t,5.614,5.5,.492,'#bd8d7c',rose,11);
      cross(11.114,.886);
      break;
    }
    case 'italia-662011220':{
      const t=-2.267;
      frame(0,0,t);
      slab(0,0,3.408,3.408,.227);
      for(let j=0;j<3;j++){
        const y=.227+.296*j,w=3.301-j*.249;
        stone(y,w,w,.296,j===1?ash:shade,.052);
        contact(0,0,w,w,y+.296);
      }
      pedestal([[1.115,2.461,2.461,1.637,'#a29385'],[2.752,2.626,2.626,.252,shade],[3.004,2.369,2.369,1.526,'#93877c'],[4.53,2.678,2.678,.339,shade],[4.869,2.081,2.081,.496,ash],[5.365,1.76,1.76,.135,patina]]);
      contact(0,0,2.581,2.581,5.5);
      around(4,(u,i)=>{
        side(t,u);
        for(let k of sides){
          roundel(.487*k,3.818,1.193,.391,oxide,verdigris);
          wreath(.487*k,3.824,1.306,.411,patina,14);
        }
        if(!i)plaque(0,1.956,1.24,1.948,.992,iron,aged);
        else{
          block(0,1.978,1.246,1.879,1.108,.027,oxide);
          for(let j=-2;j<=2;j++)facet([.331*j,1.833+.061*j,1.29],.154,.321,.059,verdigris);
        }
      });
      frame(0,0,t);
      profiles([[5.509,.592,.378,0,-.043],[6.082,.502,.29],[6.895,.354,.262],[7.347,.44,.303],[7.857,.475,.234],[8.18,.223,.175]],patina,34,.099);
      for(let k of sides){
        shoe([k*.185,5.5,.27-.09*k],1.54,oxide);
        limb([k*.395,7.713,0],[k*.45,7.131,.169],[-k*.134,7.11+k*.069,.447],.171,patina);
        palm([-k*.139,7.11+k*.065,.473],.142,verdigris);
        chip([k*.363,7.94,.177],[.103*k,7.369,.289],.11,verdigris,.052);
      }
      block(0,6.809,.375,.64,.552,.116,oxide);
      block(0,6.809,.379,.601,.525,.118,verdigris);
      portrait([0,8.152,.124],.42,patina,iron);
      grid(22,12,(u,v)=>{
        const a=(u-.5)*(4.286+v*2.166),r=.344*(1-.781*v**4);
        return [sin(a)*r,7.753+v*.748,cos(a)*r+.022+.203*v];
      },patina);
      tube([[-.26,7.891,.223],[-.259,8.298,.359],[0,8.481,.392],[.259,8.294,.354],[.26,7.891,.222]],.049,verdigris,false,7,18);
      break;
    }

    case 'italia-1326896537':{
      frame(0,0,-.35);
      for(let j=-2;j<=2;j++){
        const h=.653+.424*(2-Math.abs(j));
        const a=.496*j;
        profiles([[-.132,.497,.618,a,-.317],[.347,.526,.58,a,-.374],[h,.316,.5,a,-.571],[h+.174,.23,.327,a,-.579]],wash,7);
      }
      const scallop=(u,v,b)=>{
        const a=(u-.5)*2.943,r=v*(1+.059*cos(18*PI*u)),x=1.36*r*sin(a),h=(.509+1.661*cos(a))*r,y=.62+.061*(1-v);
        return b?[x,y+h,-.312-.381*r+.337*r*r+.045*r*cos(18*PI*u)]:[x,y-.244*sin(v*PI)+.084*v,h*.746-.287];
      };
      for(let b of [0,1]){
        grid(54,10,(u,v)=>scallop(u,v,b),cream);
        grid(54,1,(u,v)=>add(scallop(u,1,b),b?[0,0,-.109]:[0,-.101,0]),tuff);
        for(let j=0;j<10;j++){
          const p=u=>scallop(j/9,u,b);
          tube([p(.131),p(.51),p(.854),p(1)],b?.038:.044,white,false,6,11);
        }
      }
      grid(38,1,(u,v)=>{const [a,,z]=scallop(u,v*.902,0);return [a,.608,z]},pool);
      for(let i=0;i<6;i++){
        const y=1.338+i*.122;
        for(let j=0;j<8;j++)block((j-3.5)*.169,y,-.347,.122,.023,.099,ash);
      }
      for(let j=-1;j<=1;j++){
        bee([j*.416,.992,-.179],.319,cream,tuff);
        waterJet([j*.416,.819,-.09],[j*.46,.613,.623],.086,.014);
      }
      contact(0,.004,2.646,1.673,1.55);
      // The lower shell projects past the stone backing.
      post(0,.29,1.18,.748);
      break;
    }
    case 'italia-662008076':{
      const t=.728;
      basin(t,3.421,6.474,.265,.272,0,4,marble,60);
      const hull=(k,u,v,lip=0)=>{
        const a=2*u-1,f=Math.abs(a);
        return [k*((.863+v*.519)*(1-a*a*.779)+lip),.164+v*(.286+.826*f**3+.123*cos(a*2*PI)),a*(4.387+v*.379)];
      };
      for(let k of sides){
        grid(42,4,(u,v)=>hull(k,u,v),tuff);
        grid(42,1,(u,v)=>hull(k,u,1,-v*.182),white);
        grid(42,1,(u,v)=>hull(k,u,v,-.173),cream);
        grid(42,1,(u,v)=>[hull(k,u,1)[0]*v,.423,hull(k,u,1)[2]],'#64a49e');
        for(let j=0;j<12;j++)waterJet([k*1.361,.476,.111*(j-6)],[k*1.514,.149,.12*(j-6)],.018,.017);
      }
      around(2,u=>{
        side(t,u);
        block(0,.79,4.465,1.111,.819,.441,marble);
        roundel(0,.942,4.68,.395,cream,tuff);
        for(let j of [-1,0,1])bee([j*.163,1.047-.211*(1-Math.abs(j)),4.892],.126,cream,wash);
        for(let k of sides){
          beam([.531*k,.677,4.108],[.573*k,.707,4.598],.14,tuff,.138,9);
          beam([.573*k,.707,4.598],[.574*k,.709,4.613],.089,ash,.088,9);
          waterJet([.573*k,.709,4.613],[.718*k,.147,5.64],.118,.022);
        }
        around(12,a=>chip([.148*sin(a),.916+.148*cos(a),4.212],[.389*sin(a),.916+.376*cos(a),4.212],.054,white,.013));
        oval(0,.916,4.193,.21,.216,.068,cream);
        waterJet([0,.904,4.129],[0,.432,2.723],.186,.033);
      });
      disk(0,0,.426,.186,.244,tuff,.244);
      disk(0,0,.605,.177,.314,white,.676);
      disk(0,0,.783,.018,.548,pool);
      break;
    }
    case 'italia-662063745':{
      const t=-1.963;
      basin(t,4.716,4.728,.461,.314,.049,4,cream,48,true);
      around(4,u=>{
        side(t,u);
        const p=dolphin([0,.674,.915],1.943,cream,wash);
        waterJet(p,[0,.351,3.18],.089,.048);
        for(let k of sides)chip([0,2.377,.745],[.857*k,3.086,.216],.211,marble,.085);
        side(t,u+PI/4);
        facet([0,1.823,.698],.592,.689,.133,tuff);
        for(let j of [-1,0,1])bee([.204*j,1.694+.219*Math.abs(j),.862],.223,white,cream);
      });
      frame(0,0,t);
      for(let k of sides){
        const fan=(u,v)=>{
          const a=(u-.5)*PI,r=v*(1+.06*cos(14*PI*u));
          return [k*1.921*r*cos(a),2.743+.476*v*v+.08*cos(14*PI*u)*r,1.584*r*sin(a)];
        };
        grid(28,6,fan,marble);
        for(let j=0;j<=7;j++)tube([fan(j/7,.043),fan(j/7,.517),fan(j/7,1)],.083,cream,false,6,8);
        limb([k*.289,3.655,.031],[k*.646,3.259,.584],[k*.396,3.022,-.294],.249,marble);
      }
      torso([0,3.614,0],.507,white,tuff,.022,-.277,[[-1.548,2.517,.49,-.224,3.667,.721],[1.58,2.451,.675,.236,3.551,.739]],true);
      beam([0,5.071,.072],[0,5.936,.517],.078,marble,.269,12);
      for(let j=0;j<5;j++)oval(0,5.438+.132*j,.314+.055*j,.162+j*.033,.167,.148+j*.035,cream,0,.163,10);
      disk(0,.524,6.016,.144,.246,marble,.355,14);
      post(0,0,1.568,3.346);
      for(let j=-2;j<=2;j++)tube([[0,6.15,.529],[j*.043,6.892,.498],[j*.167,7.023-.048*j*j,.478],[j*.336,6.558,.408]],.026,jet,false,5,11);
      break;
    }
    case 'italia-99368270':{
      const t=-.173;
      basin(t,2.579,2.774,.293,.168,0,4,marble,8);
      post(0,0,1.168,3.114);
      profiles([[.166,1.174,1.174],[.573,.987,.987],[.849,.759,.759],[1.926,.266,.266],[2.668,.398,.398],[2.921,1.058,1.058],[3.067,1.136,1.136]],'#c5a792',16);
      disk(0,0,3.067,.028,1.039,pool);
      around(4,u=>{
        side(t,u);
        oval(0,.539,1.575,.769,.276,.728,cream,0,0,10);
        oval(0,.757,1.582,.554,.07,.529,pool,0,0,10);
        const p=dolphin([0,.884,1.031],.752,patina,oxide);
        waterJet(p,[0,.823,1.977],.052);
        const a=[.38,1.77,.826];
        for(let k of sides){
          const knee=k<0?[.087,1.644,1.326]:[.784,1.286,.932],b=k<0?[.068,1.135,1.221]:[.853,.732,.476];
          chip(a,knee,.145,patina,.107);chip(knee,b,.109,patina,.049);chip(b,add(b,[0,-.047,.186]),.065,patina,.056);
        }
        beam(a,[.396,2.326,.83],.114,patina,.225,8);
        oval(.434,2.529,.841,.107,.165,.138,patina,0,-.341,8);
        chip([.39,2.439,.937],[.411,2.555,1],.047,verdigris,.018);
        chip([.145,2.268,.918],[.009,1.826,1.089],.077,patina,.036);
        chip([.562,2.278,.827],[.812,2.577,1.072],.078,patina,.056);
        chip([.812,2.577,1.072],[.491,3.025,1.069],.054,patina,.036);
        side(t,u+.432);
        oval(0,3.094,1.143,.123,.103,.193,patina,0,.312,9);
        oval(0,3.173,.961,.055,.057,.066,verdigris,0,0,7);
        for(let k of sides)for(let j of sides)chip([k*.063,3.106,1.143+j*.066],[k*.152,3.071,1.131+j*.126],.038,verdigris,.014);
      });
      frame(0,0,t);
      disk(0,0,3.082,.215,.142,cream,.077);
      disk(0,0,3.297,.216,.021,jet,.011,8);
      break;
    }
    case 'italia-128740184':{
      const t=.128;
      frame(0,0,t);
      // The piazza falls south. Keep all three treads level and extend
      // only the lowest riser beneath the paving.
      let bottom=-.046;
      around(8,u=>{bottom=Math.min(bottom,grade(5.04*sin(u),5.04*cos(u))-.12)});
      for(let j=0;j<3;j++){
        const y=j===0?bottom:.182*j-.046,top=.182*j+.186,r=5.04-j*.303;
        disk(0,0,y,top-y,r,j===1?shade:tuff,5.016-j*.298,8);
        // Opposite octagon edges bound each strip of the walkable tread.
        for(let k=0;k<4;k++)contact(0,0,2*r*cos(PI/8),2*r*sin(PI/8),top,(k+.5)*PI/4);
      }
      disk(0,0,.521,.652,3.129,wash,3.566,8);
      basin(t,3.82,3.82,1.426,.26,.036,4,cream,16);
      disk(0,0,1.33,.012,3.409,pool,3.409,16);
      contact(0,0,2.326,2.326,5.302);
      around(12,(u,i)=>facet(radial(u,1.261,1.612),.812,.87+.427*random(),.762,i%3?cream:tuff));
      pedestal([[1.579,2.347,2.347,.716,tuff],[2.295,2.446,2.446,.371,white],[2.666,1.91,1.91,2.163,cream],[4.829,2.207,2.207,.233,tuff],[5.062,1.898,1.898,.293,white],[5.355,1.633,1.633,.444,ash]]);
      around(4,(u,i)=>{
        side(t,u+PI/4);
        dolphin([0,2.486,1.55],1.491,marble,wash);
        side(t,u);
        if(i%2)marks(0,3.743,.967,1.342,1.444,7,ash);
        else wreath(0,3.791,.982,.561,white);
        oval(0,1.92,2.714,.511,.629,.432,tuff,0,-.057,10);
        for(let k of sides){
          oval(.198*k,2.052,3.079,.106,.061,.055,ash,0,0,7);
          tube([[k*.224,2.27,2.961],[k*.621,2.195,2.749],[k*.79,1.716,2.689],[k*1.212,1.569,2.649]],.171,cream,false,6,9);
        }
        hoop(0,1.812,3.145,.114,.043,marble,0,0,10);
        waterJet([0,1.811,3.147],[0,1.339,3.409],.053,.019);
      });
      needle(t,5.799,6.05,.596,'#b2776d',rose,11);
      cross(11.849,1.121);
      break;
    }
    case 'italia-429078984':{
      frame(0,0,-2.13);
      profiles([[-.136,1.222,2.441],[.181,1.222,2.441],[.319,1.136,2.299],[.584,.947,2.079],[1.331,.931,2.066],[1.473,1.131,2.215],[1.592,1.068,2.159]],cream,24);
      contact(0,0,1.965,4.152,1.63);
      marks(0,.981,2.061,.794,.476,6,ash);
      const s=2.806,c='#9e8052',d='#705637',p=mount(1.586,s,c,d,0,.964);
      for(let k of sides){
        limb(p(k*.096,.927,-.103),p(k*.262,.731,.184),p(k*.276,.47,.016),.239,c,.581);
        shoe(p(k*.277,.403,.039),1.11,d);
        tube([p(k*.124,1.16,-.098),p(k*.254,.843,-.196),p(k*.36,.605,-.393)],.107,d,false,7,9);
      }
      const a=p(.002,1.024,-.048);
      torso(a,.394,c,d,.104,.118,[[-1.809,2.063,1.39,-2.511,2.298,3.012],[1.375,.977,.152,.914,.944,1.84]],true);
      oval(...add(a,[.023,1.081,.149]),.131,.115,.089,d,0,.361,10);
      for(let j=0;j<4;j++)tube([add(a,[-.372,.824-.038*j,.044]),add(a,[0,.588-.094*j,.291]),add(a,[.401,.852-.04*j,.069])],.037,d,false,5,11);
      block(0,4.194,-.406,.716,.468,.428,d);
      break;
    }

    case 'italia-52332687':{
      const t=.067;
      const w=7.942,d=9.46;
      basin(t,w,d,.716,.372,0,4,marble);
      // Follow the lower rim down to the sloping plaza.
      grid(48,1,(u,v)=>{
        const x=(w-.038)*sin(tau*u),z=(d-.038)*cos(tau*u);
        return [x,v?-.196:Math.min(-.216,grade(x,z)-.084),z];
      },marble);
      // Turismo Roma, P.za-Navonaturisti-e-font.4-fiumi-3561-f.F.Q.jpg
      // and fontana_fiumi_piazza_navona.jpg. Estimate the apron and
      // bollard spacing from the elevated view, retaining the mapped oval.
      const bays=32,step=tau/bays,rail=1.45;
      const paving=(a,r)=>{
        const x=(w+r)*sin(a),z=(d+r)*cos(a);
        return [x,grade(x,z)+.018,z];
      };
      const feet=Array.from({length:bays},(_,i)=>paving(i*step,rail));
      around(bays,(a,i)=>{
        // Stone panels with dark borders, cut into the same surface.
        const panel=(u,v,r,s,c)=>grid(2,1,(p,q)=>
          paving(a+step*(u+p*(v-u)),q?s:r),c);
        const border='#877e73';
        for(const [u,v] of [[0,.075],[.075,.925],[.925,1]]){
          panel(u,v,-.1,.16,border);
          panel(u,v,.16,rail-.12,u===.075?'#dfd6c6':border);
          panel(u,v,rail-.12,rail+.16,border);
        }
        const [x,y,z]=feet[i],[X,Y,Z]=feet[(i+1)%bays];
        disk(x,z,y-.08,.79,.185,'#9c9185',.185,10);
        oval(x,y+.71,z,.185,.17,.185,'#b5a99b',0,0,10);
        post(x,z,.185,y+.88);
        const dx=X-x,dz=Z-z,len=Math.hypot(dx,dz);
        beam([x,y+.53,z],[X,Y+.53,Z],.026,graphite,.026,6);
        contact((x+X)/2,(z+Z)/2,len,.052,Math.max(y,Y)+.556,
          Math.atan2(-dz,dx),Math.min(y,Y)-.08);
        for(const k of sides){
          const curl=(r,h)=>{
            const u=k<0?r/len:1-r/len;
            return [x+u*dx,y+u*(Y-y)+h,z+u*dz];
          };
          tube([curl(.16,.14),curl(.38,.22),curl(.49,.44),
            curl(.37,.51),curl(.32,.41)],.016,graphite,false,4,7);
        }
      });
      post(0,0,4.626,7.88);
      const rocks=['#bcac97','#b5a692','#cbb9a3','#d4c5ac'];
      // Each pier rises separately, leaving daylight across both axes.
      around(4,(u,i)=>{
        side(t,u+PI/4);
        const rock=crag;
        rock(0,1.781,3.459,1.917,2.815,2.124,rocks[i]);
        rock(.04,4.039,3.007,1.462,4.836,1.571,rocks[(i+1)%4]);
        rock(.091,5.502,2.42,2.271,3.732,1.743,rocks[i]);
        for(let j=0;j<7;j++){
          const x=(j-3)*.531;
          rock(x,1.103+.214*cos(j+i),4.586+.22*sin(j+i),.631,.811,.711,rocks[j%4]);
        }
        // A carved spillway behind the falling water on each pier.
        rock(0,1.371,4.599,.939,.891,.798,rocks[(i+1)%4]);
        for(let j=-2;j<3;j++)waterJet([j*.237,1.594,4.881],[j*.375,.606,6.53],.108,.054);
        // Local coordinates face each corner. The foreshortened knees,
        // drapery and reach of each arm are independent of the rock piers.
        const [lean,turn,hips,knees,feet,arms]=[
          [.21,-.27,3.13,[[-.42,3.43,5.011],[.503,2.671,4.925]],
            [[.043,2.474,5.852],[.73,1.602,5.267]],
            [[[-.741,3.878,4.259],[-.522,3.319,4.764]],[[1.026,4.213,4.451],[.711,4.823,4.956]]]],
          [-.416,-.16,3.079,[[-.967,3.224,4.71],[.157,2.415,5.049]],
            [[-1.232,2.226,5.336],[.018,1.348,5.588]],
            [[[-1.024,3.758,4.172],[-1.226,3.055,4.57]],[[.003,4.389,4.853],[-.987,4.931,4.822]]]],
          [-.483,-.42,3.288,[[-.903,3.224,4.89],[.512,2.536,5.126]],
            [[-.237,2.386,5.775],[.887,1.325,5.444]],
            [[[-1.193,3.771,4.284],[-1.64,3.296,4.632]],[[.517,5.055,4.727],[.136,5.681,5.246]]]],
          [.426,.315,3.118,[[-.923,3.007,4.764],[.32,2.552,5.11]],
            [[-1.576,2.203,5.27],[.735,1.535,5.396]],
            [[[-.864,4.339,3.948],[-1.278,4.869,3.511]],[[.557,4.107,4.842],[-.358,4.441,4.966]]]]
        ][i];
        const p=[0,hips,4.287];
        const spine=(v,r,d)=>[hips+v,r,d,lean*v*.76,4.287+turn*v*.43];
        profiles([spine(-.34,.409,.36),spine(.02,.553,.407),spine(.547,.399,.353),
          spine(.962,.524,.392),spine(1.267,.659,.375),spine(1.476,.48,.281),spine(1.624,.201,.161)],white,16);
        rock(0,hips-.71,4.219,1.087,1.024,1.08,rocks[(i+2)%4]);
        for(let j=0;j<2;j++){
          const k=sides[j],foot=feet[j],knee=knees[j];
          bent(add(p,[k*.268,0,.021]),knee,foot,.33,white,.49);
          const toe=add(foot,[.149*k,-.168,.293]);
          beam(foot,toe,.139,marble,.124,9);
          for(let n=-2;n<=2;n++)oval(...add(toe,[.047*n,-.024,.062-.011*k*n]),.033,.051,.074,white,0,0,6);
          const shoulder=[lean+.557*k,hips+1.245+.067*k,4.287+.49*turn];
          bent(shoulder,...arms[j],.224,white,.51);
          if(i===0&&j===1)hold(arms[j][1],[1.527,3.082,-.858],1);
          else grasp(arms[j][1],1.228,k,i===3||(i>0&&j===1));
          oval(lean*.826+k*.244,hips+1.124,4.555+.487*turn,.289,.186,.141,white,k*.141,0,9);
        }
        mantle(add(p,[-.662,.198,.073]),[turn,hips-.205,5.293],add(p,[.74,.277,.026]),.719,cream);
        const h=[lean*1.37,hips+1.917,4.282+turn*.517];
        if(i===1){
          beam(add(h,[0,-.79,-.04]),h,.207,cream,.301,12);
          // Closed crown and pulled corner of Fancelli's veil.
          grid(32,14,(u,v)=>{
            const angle=tau*u,f=Math.sqrt(1-v*v),flute=.038*cos(angle*11+v);
            return add(h,[f*(.507+flute)*sin(angle),-.61+v*1.139,
              (.496+flute)*f*cos(angle)+.082]);
          },cream);
          for(let n=0;n<5;n++)tube([add(h,[.39,.188-.059*n,.214]),
            add(h,[.091,.15-.077*n,.541]),add(arms[1][1],[0,.032*n,0])],.033,marble,false,6,10);
          beam([-1.336,2.131,3.419],[-2.036,6.861,2.525],.244,tuff,.142,8);
          around(9,v=>chip([-2.036,6.806,2.525],add([-2.036,6.806,2.525],radial(v,1.813,.498*cos(4*v))),.251,cream,.036));
        }else{
          // Turn each face about its own neck, restoring the river frame
          // before adding extended attributes.
          const yaw=t+u+PI/4;
          frame(h[0]*cos(yaw)+h[2]*sin(yaw),h[2]*cos(yaw)-h[0]*sin(yaw),yaw+turn*1.87);
          const skull=[0,h[1],0];
          head(...skull,.714,white,cream,wash,i===2 ? .207 : -.057);
          waves(skull,.713,i===2 ? .097 : .24,turn);
          oval(0,h[1]+.26,-.064,.291,.202,.327,marble,0,0,10);
          if(i!==2)locks(add(skull,[0,-.114,0]),i===0 ? .986 : .76,9,turn*.26);
          side(t,u+PI/4);
        }
        if(i===0){
          const grip=arms[1][1],blade=[-.816,1.741,5.814];
          beam(mix(blade,grip,1.142),blade,.096,cream,.084,10);
          chip(blade,[-1.275,.824,6.074],.108,cream,.236);
          tube([[-.361,2.677,4.679],[-.46,2.549,5.463],[-.869,2.571,5.864],
            [-1.041,2.817,5.81],[-.866,2.873,5.722]],.089,marble,false,7,15);
        }else if(i===2){
          mantle([-.467,3.334,4.358],[1.659,3.517,4.446],arms[1][0],1.4,marble);
          rock(-1.109,2.477,4.201,.73,1.045,.61,rocks[2]);
          for(let n=0;n<6;n++)disk(-1.27+.096*n,4.407+.127*sin(n),2.87+.015*n,.054,.143,cream,.143,10);
        }else if(i===3){
          const crest=add(arms[0][1],[-.084,.428,-.183]);
          beam(add(crest,[0,-.54,-.793]),crest,.323,cream,.227,8);
          oval(...crest,.506,.635,.16,marble,.18,0,12);
          for(const k of sides)tube([add(crest,[0,-.641,0]),add(crest,[.456*k,-.17,.073]),
            add(crest,[.523*k,.467,0]),add(crest,[.275*k,.55,.08])],.07,cream,false,6,9);
        }
      });
      frame(0,0,t);
      profiles([[5.662,2.452,2.462],[6.695,3.356,3.22],[7.814,2.579,2.215],[8.458,1.996,2.291]],tuff,9);
      pedestal([[8.035,4.115,4.115,.5,cream],[8.535,3.525,3.525,2.512,white],[11.047,3.774,3.774,.436,cream],[11.483,2.56,2.56,.589,tuff]]);
      around(2,u=>{side(t,u+PI/2);wreath(0,8.919,1.852,.973,cream);facet([0,8.951,1.891],.782,.913,.388,marble)});
      needle(t,12.072,16.53,1.035,rose,'#936354',20);
      disk(0,0,28.598,.66,.303,brass,.365,9);
      oval(0,29.514,0,.519,.315,.397,brass,0,.276,9);
      oval(.432,29.933,.036,.219,.237,.136,brass,0,0,8);
      chip([.554,29.96,0],[.963,29.91,0],.104,brass,.023);
      for(let k of sides)chip([-.181,29.406,.13*k],[-.85,29.964,.695*k],.229,brass,.057);
      break;
    }
    case 'italia-2676800498':{
      const t=.072;
      basin(t,7.195,8.27,.419,.29,.039,8,cream,56,true);
      basin(t,5.239,6.014,1.167,.312,.051,8,'#d1ad94',48);
      post(0,0,1.627,1.993);
      around(12,(u,j)=>{
        const [x,,z]=radial(u,1.187,0);
        const height=.587+.19*cos(j*2);
        crag(x,.97+height*.51,z,.636,height,.566,j%2?marble:tuff);
      });
      frame(0,0,t);
      lipBands(5.239,6.014,.051,1.167);
      // The left leg bears the weight. The opposite knee rises above
      // the coils. Follow a single diagonal from the raised fist to the fork.
      profiles([[1.008,1.124,1.036],[1.584,1.256,.87],[1.834,.899,.714,-.206],
        [2.342,.436,.41,-.719,.152]],tuff,11,.105);
      const knee=[-.622,3.234,.385],ankle=[-.724,2.377,.316];
      bent([-.241,3.277,.032],knee,ankle,.33,white,.47);
      toes(-.724,2.29,.394,.916,white);
      stance([.26,3.314,-.051],[.683,2.598,.137],[.969,1.631,.169],.319,marble);
      const upper=[-.917,5.382,.265],lower=[-.574,4.421,.408];
      const end=[.112,2.499,.694];
      trident(add(upper,[-.086,.24,-.036]),end,.791,'#59736d');
      torso([0,3.32,.01],.513,white,tuff,-.48,.254,
        [[-2.08,3.216,.346,-1.787,4.02,.497],[.617,1.58,1.201,-1.119,2.146,.776]],false,false);
      waves([-.247,4.88,.146],.544,.221,.36);
      const shaft=upper.map((v,j)=>v-end[j]);
      hold(upper,shaft,-1);hold(lower,shaft,1);
      locks([-.247,4.843,.148],.583,8,-.082);
      oval(-.256,5.021,.091,.248,.182,.257,marble,0,0,11);
      for(const k of sides)for(let j=0;j<4;j++)
        tube([[-.244+k*.131,5.037,.226-j*.085],[-.249+k*.243,4.952,.198-j*.094],
          [-.271+k*.186,4.791,.132-j*.092]],.042,cream,false,5,7);
      oval(.056,2.162,.538,.396,.53,.384,marble,0,.35,12);
      for(const k of sides)oval(.056+k*.239,2.435,.809,.066,.065,.072,wash,0,0,8);
      // Eight different paths. Two coil around the raised knee and
      // planted thigh. The foreground arm turns its suckers outwards.
      const arms=[
        [[-.404,2.572,.743],[-.764,2.983,.658],[-.781,3.265,.302],[-.491,3.174,.162]],
        [[.554,2.325,.577],[.728,2.705,.317],[.48,2.832,.14],[.394,2.71,.146]],
        [[-.238,2.367,.984],[-.477,2.144,1.124],[-.333,1.852,1.174],[.092,1.609,1.416]],
        [[.352,1.997,.951],[.732,1.683,1.172],[1.157,1.356,.93],[1.322,1.471,.679]],
        [[-.582,1.911,.623],[-1.176,1.62,.459],[-1.426,1.31,.118],[-1.298,1.254,-.308]],
        [[.656,2.093,.154],[1.138,1.763,-.131],[1.41,1.413,-.159],[1.289,1.298,.27]],
        [[.172,1.65,.054],[.518,1.496,-.643],[.061,1.343,-1.38],[-.233,1.438,-1.314]],
        [[-.367,1.695,-.103],[-.721,1.536,-.664],[-1.214,1.219,-.674],[-1.37,1.273,-.493]]
      ];
      arms.forEach((nodes,i)=>{
        const curve=new T.CatmullRomCurve3([[.045,2.182,.641],...nodes].map(vec));
        const axis=new T.Vector3();
        const ring=[];
        for(let j=0;j<=19;j++){
          const f=j/19,dir=curve.getTangent(f);
          if(!j)axis.set(0,0,1);
          axis.addScaledVector(dir,-axis.dot(dir)).normalize();
          ring.push([curve.getPoint(f),axis.clone(),dir.clone().cross(axis),.172-.144*f]);
        }
        skin([.045,2.182,.641],ring.slice(1,-1).map(row=>section(...row)),nodes[3],7,marble);
        if(i<4)for(let j=4;j<17;j+=2){
          const [p,a,,r]=ring[j],q=p.clone().addScaledVector(a,r*.96);
          beam(q.toArray(),q.addScaledVector(a,.043).toArray(),r*.28,cream,r*.395,7);
        }
      });
      around(4,(u,i)=>{
        seat(t,u,5.239,6.014,.051,.84);
        const k=i<2?1:-1;
        if(i%2===0){
          // Rearing sea horses. Knees are folded over the water.
          const tilt=i===0 ? .217 : -.26;
          const rider=[-.298*k,1.644,-.446];
          torso(rider,.238,marble,cream,.629*k,.46,
            [[-.776,1.82,1.088,.212,1.53,1.375],[1.285,1.821,.664,1.297,1.45,1.166]],false);
          bent(rider,[-.538*k,1.535,-.096],[-.572*k,1.264,.007],.097,marble,.62);
          oval(0,1.625,-.137,.393,.563,.593,white,k*.16,.42,12);
          oval(0,1.272,-.278,.461,.24,.591,marble,0,0,10);
          profiles([[1.53,.341,.394],[1.933,.296,.317,0,.073],
            [2.244,.232,.286,tilt*.4,.121],[2.482,.173,.182,tilt,.138]],white,12);
          oval(tilt,2.454,.222,.188,.226,.282,white,0,.43,11);
          beam([tilt,2.438,.279],[tilt*1.62,2.28,.654],.165,marble,.109,10);
          for(const s of sides){
            oval(tilt+s*.139,2.473,.349,.04,.037,.03,wash,0,0,7);
            chip([tilt+s*.118,2.567,.127],[tilt+s*.192,2.811,.027],.064,cream,.026);
            const start=[s*.211,1.827,.157],joint=[s*.392,1.896+s*k*.181,.667];
            const hoof=[s*.467,1.555+s*k*.149,.964];
            bent(start,joint,hoof,.116,white,.65);
            beam(hoof,add(hoof,[.044*s,-.092,.019]),.074,cream,.102,8);
            oval(tilt*1.62+s*.069,2.305,.641,.031,.026,.055,wash,0,0,7);
          }
          for(let j=0;j<6;j++)chip([tilt*(1-j/6),2.57-j*.12,-.043],
            [tilt-.18*k,2.68-j*.133,-.266-.035*j],.111,cream,.024);
          coiled([[0,1.641,-.371],[k*.46,1.37,-.662],[k*.71,1.39,-.46],[k*.688,1.573,-.322]],.137,marble,8,12);
          waterJet([tilt*1.62,2.236,.688],[tilt*1.53,.298,1.612],.071);
        }else{
          const hip=[0,1.491,0];
          // Nereid turning toward the sea creature cradled in her lap.
          torso(hip,.354,white,cream,.31*k,.32,
            [[-1.369,1.152,.427,-1.172,.37,1.123],[1.406,1.361,.598,.719,.449,1.126]],true,false);
          waves([.109*k,2.568,.116],.331,.32,.34*k);
          oval(.109*k,2.664,.043,.173,.127,.172,cream,0,0,10);
          oval(.233*k,2.627,-.052,.101,.094,.105,marble,0,0,8);
          for(const s of sides){
            coiled([[s*.127,1.56,.011],[s*.329,1.358,.188],[s*.433,1.296,-.14],[s*.535,1.449,-.532]],.166,white,8,11);
            mantle([s*.171,1.658,.224],[s*.446,1.429,.504],[s*.58,1.187,-.139],.315,cream);
          }
          tube([[.272,1.631,.395],[0,1.519,.445],[-.362,1.527,.394],[-.526,1.729,.521]],.119,marble,false,8,11);
          oval(-.536,1.739,.571,.131,.12,.171,white,0,0,8);
          waterJet([-.535,1.711,.72],[-.708,.298,1.714],.113);
        }
        seat(t,u+PI/4,5.239,6.014,.051,.191);
        // Putti lean over a gaping fish or drape themselves over a mask.
        const seatY=1.558+.056*sin(i*2);
        const sideX=[-.36,.442,.25,-.265][i];
        oval(0,1.431,0,.471,.293,.337,cream,0,0,10);
        if(i%2){
          head(0,1.461,.167,.579,marble,wash,ash);
          locks([0,1.42,.173],.539,6,.054);
        }else{
          oval(.063,1.396,.14,.308,.251,.342,marble,0,0,10);
          for(const s of sides){
            oval(.065+s*.164,1.493,.356,.051,.055,.043,wash,0,0,7);
            shellFan(.35*s,1.542,.196,.258,marble);
          }
        }
        oval(0,1.312,.429,.106,.066,.044,wash,0,0,8);
        waterJet([0,1.313,.46],[.11*k,.298,1.511],.084);
        const p=[sideX,seatY,-.055],turn=-sideX*.57;
        torso(p,.223,white,cream,turn*3,.58,
          [[-1.12,1.817,1.21,turn*4-.864,.826,1.477],[1.424,1.12,.184,turn*3+.41,.478,1.152]],false,false);
        waves(add(p,[turn*.223,.676,.132]),.226,.173,.23);
        for(const s of sides)bent(add(p,[s*.095,0,0]),add(p,[s*.151,.056*s*k,.202]),
          [sideX*1.65+.087*s,1.281+.071*s*k,.215],.084,white,.68);
      });
      break;
    }
    case 'italia-262032514':{
      const t=-3.074;
      basin(t,7.026,8.051,.358,.275,.069,8,cream,64,true);
      basin(t,4.953,5.794,1.286,.37,.087,8,'#c59885',48);
      post(0,0,1.558,1.728);
      profiles([[1.071,1.508,1.36],[1.446,1.711,1.629],[1.712,1.33,1.221]],tuff,24,.118);
      lipBands(4.953,5.794,.087,1.286);
      // The tail is held across the chest. The head hangs between
      // the legs with its chin above the inward-facing stream.
      profiles([[1.49,.72,.64],[1.83,.61,.57],[2.24,.377,.415,-.13,-.119],
        [2.49,.294,.352,-.17,-.119]],marble,14,.083);
      const fish=[[-.063,2.454,.459],[.047,2.883,.24],[.459,3.163,-.214],
        [.63,3.554,-.034],[.561,3.673,.363],[.222,3.661,.513]];
      tube(fish,.166,cream,false,9,20);
      oval(-.067,2.432,.565,.249,.291,.282,marble,0,.19,11);
      for(const k of sides){
        oval(-.067+k*.166,2.474,.748,.044,.042,.045,wash,0,0,7);
        chip(fish[5],[.049+k*.169,3.862,.638],.087,marble,.134);
      }
      oval(-.067,2.32,.821,.102,.082,.03,wash,0,0,9);
      waterJet([-.067,2.32,.843],[.03,1.171,4.044],.054,.051);
      stance([-.246,3.261,.034],[-.71,2.627,.262],[-.765,1.683,.132],.323,marble);
      stance([.184,3.215,0],[.543,2.362,.024],[.996,1.633,-.408],.339,marble);
      torso([0,3.294,-.017],.527,white,tuff,.29,-.18,[[-.82,1.54,.74,.34,.69,1.014],
        [1.483,1.191,.181,.966,.763,.803]],false,false);
      grasp([.179,3.658,.517],.86,-1,false);
      grasp([.509,3.696,.406],.87,1,false);
      locks([.152,4.836,-.122],.49,6,.051);
      for(let j=0;j<10;j++){
        const p=radial(j*tau/10,1.155,1.546);
        oval(...p,.437,.255+.05*cos(j*3),.448,marble,.21*sin(j),0,8);
      }
      waves([.153,4.894,-.105],.51,.16,.27);
      // Hair pulled into ridges, distinct from the bearded rim figures.
      for(let j=-3;j<=3;j++){
        const x=.157+j*.049;
        tube([[x,5.01,.031],[x,5.159-.013*Math.abs(j),-.094],
          [x+.017,5.032,-.302],[x-.032,4.868,-.313]],.044,marble,false,5,7);
      }
      around(4,(u,i)=>{
        seat(t,u,4.953,5.794,.087,.72);
        // Paired horns, two hands and two streams. Vary the arch of
        // the back, flare of the elbows and the curl of the split tail.
        const [lean,turn,h,reach]=[[.09,-.081,2.67,.55],[.17,.065,2.55,.61],
          [.051,.006,2.72,.525],[.2,-.095,2.585,.637]][i];
        const mouth=h-.108;
        // Shell seat extends below the water and joins the inner rim.
        oval(0,1.213,-.021,.552,.158,.473,tuff,0,0,10);
        profiles([[1.16,.411,.332],[1.545,.33,.278],[1.83,.252,.208,0,-.039],
          [h-.475,.366,.224,turn*.5,.049],[h-.344,.397,.206,turn*.7,.076],
          [h-.239,.142,.125,turn,lean]],white,14);
        head(turn,h,lean,.463,white,cream,wash,.085);
        waves([turn,h,lean],.446,.226,turn*4);
        locks([turn,h-.052,lean],.405,5,turn);
        shellFan(0,1.47,.291,.31,cream);
        if(i===0||i===3){
          // Fish-skin headdress with the muzzle over the brow.
          oval(turn,h+.159,lean-.023,.224,.117,.236,marble,0,.09,10);
          for(const k of sides)oval(turn+k*.109,h+.209,lean+.155,.028,.026,.031,wash,0,0,6);
        }
        for(const k of sides){
          const curl=.65+.067*cos(i*2+k);
          const tail=[[.163*k,1.6,0],[.389*k,1.467,.182],[curl*k,1.366,-.037],
            [k*(curl+.049),1.568,-.231],[k*.525,1.726,-.261],[k*.418,1.575,-.286]];
          coiled(tail,.135,marble,8,16);
          oval(.366*k,1.488,.11,.201,.244,.224,marble,k*.65,0,9);
          for(let j=0;j<4;j++)chip(tail[5],[k*(.252+.091*j),1.782+.061*sin(j),-.492],.068,cream,.017);
          const grip=[turn+.178*k,mouth-.042,lean+.443];
          bent([turn*.6+.31*k,h-.395,.063],[k*(reach+.048*k*i/3),h-.57+.043*k,.342],grip,.135,white,.51);
          const start=[turn+.047*k,mouth,lean+.182],end=[turn+.162*k,mouth-.126+.026*k,lean+.758];
          const axis=vec(end).sub(vec(start)).normalize();
          const cross=axis.clone().cross(new T.Vector3(0,1,0)).normalize();
          const up=cross.clone().cross(axis);
          const rim=(a,r,d)=>vec(end).addScaledVector(cross,r*cos(a)).addScaledVector(up,r*sin(a)).addScaledVector(axis,d).toArray();
          const length=vec(end).distanceTo(vec(start));
          grid(14,6,(p,q)=>rim(p*tau,.048+.091*q*q+.007*sin(6*tau*p)*q,length*(q-1)),cream);
          grid(14,2,(p,q)=>rim(p*tau,.136-.109*q,-.176*q),'#947e68');
          beam(rim(0,0,-.181),rim(0,0,-.172),.031,wash,.031,9);
          tube(path(14,p=>rim(p*tau,.136,0)),.019,marble,true,5,16);
          for(let j=0;j<4;j++){
            const m=add(grip,[0,.029*j-.039,.038*j]);
            tube([add(m,[k*.049,0,0]),add(m,[-k*.039,.071,0]),add(m,[-k*.127,.064,0])],.021,white,false,5,4);
          }
          waterJet(rim(0,0,-.051),[end[0]+.097*k,.24,1.652+.147*sin(i+k)],.102,.018);
        }

        seat(t,u+PI/4,4.953,5.794,.087,.165);
        // Scroll crowns over carved brows, a scallop below each mouth.
        const [brow,jaw,crest,spread]=[[.17,.306,.18,.99],[-.25,.262,.28,.87],
          [.31,.291,.12,1.08],[-.12,.339,.22,.95]][i];
        const y=1.774;
        if(i%2===0){
          for(let j=-3;j<=3;j++){
            const root=[j*.053,1.986,.163];
            chip(root,[j*.088,2.165+.036*cos(j*1.4),.077],.047,cream,.019);
          }
        }else{
          locks([0,1.572,.082],.415,7,i===1 ? .099 : -.071);
        }
        profiles([[1.267,.537,.207],[1.49,jaw,.214],[y,.306,.264],
          [1.979,.326,.212],[2.09,.255,.166]],marble,14);
        shellFan(0,1.6,.212,.408,cream);
        for(const k of sides){
          oval(.142*k,y-.047,.202,.117,.098,.102,white,brow*k,0,8);
          oval(.121*k,y+.047,.248,.056,.028,.024,wash,brow*k,0,8);
          oval(.137*k,y+.099,.238,.137,.043,.058,white,brow*k,0,9);
          tube([[.015*k,2.03,.194],[.185*k,2.012+crest,.157],[.356*k,2.089,.084],
            [.309*k,1.956,.162],[.253*k,2.01,.185]],.043,cream,false,6,10);
          tube([[0,1.688,.289],[k*.097,1.685,.307],[k*.191,1.605+.056*sin(i),.246]],.033,white,false,6,7);
          // Paired winged dragons curl back from the edge of each mask.
          const q=(x,h,z)=>[x*k*spread,h,z];
          const end=q(.415,1.87+.072*cos(i),.162);
          coiled([end,q(.395,1.588,.056),q(.682,1.475,.012),q(.954,1.441,-.111),
            q(1.052,1.585,-.134),q(.92,1.609,-.111)],.113,marble,7,15);
          oval(...end,.102,.112,.152,white,0,.176,8);
          chip(end,add(end,[k*.068,.222,-.089]),.056,cream,.005);
          oval(...add(end,[k*.053,.026,.115]),.021,.019,.022,wash,0,0,6);
          for(const f of [.22,.48,.72,.92]){
            const tip=q(.455+.52*f,1.821+.157*sin(f*PI),.082-.155*f);
            tube([q(.503,1.563,.089),mix(tip,q(.516,1.772,.101),.44),tip],.021,white,false,5,5);
          }
          chip(end,q(.396,1.813,.371),.062,white,.034);
          grid(10,6,(a,b)=>q(.455+.52*a,1.51+.131*a+b*(.318+.157*sin(a*PI)-.15*a),
            .057-.155*a+.029*cos(8*PI*a)),cream);
        }
        facet([0,y,.255],.074,.154,.112,white);
        oval(0,1.589,.247,.107,.069,.042,wash,0,0,9);
        waterJet([0,1.589,.285],[.046*sin(i),.24,1.451],.106,.029);
      });
      break;
    }
    case 'italia-103363773':{
      const t=.302;
      frame(0,0,t);
      slab(0,0,8.751,8.751,.222,grey);
      for(let j=0;j<6;j++)stone(.221+j*.249,8.57-.689*j,8.57-.689*j,.249,j%2?cream:shade,.036);
      pedestal([[1.715,4.591,4.591,.67,tuff],[2.385,4.286,4.286,4.635,cream],[7.02,4.75,4.75,.417,tuff],[7.437,3.529,3.529,.624,shade],[8.061,2.943,2.943,.762,tuff]]);
      contact(0,0,5.333,5.333,7.263);
      around(4,u=>{
        side(t,u);
        marks(0,4.692,2.151,3.218,2.128,7,ash);
        side(t,u+PI/4);
        block(0,1.175,4.465,1.733,2.344,2.631,cream);
        block(0,2.36,4.415,1.897,.212,2.693,tuff);
        oval(0,2.793,4.525,.516,.379,1.102,marble,0,0,10);
        const p=lion(0,3.098,5.216,.715,white,tuff,ash);
        for(let k of sides)oval(.303*k,2.571,5.304,.17,.151,.607,cream,0,0,8);
        disk(0,6.968,-.108,.79,1.352,shade,1.591,24);
        disk(0,6.968,.68,.19,1.67,cream,1.719,24);
        disk(0,6.968,.863,.017,1.517,pool,1.517,24);
        for(let j=-2;j<=2;j++)waterJet(p,[.414*j,.885,7.278-.099*Math.abs(j)],.24,.029);
        post(0,6.968,1.692,.906);contact(0,4.459,1.746,2.654,3.72);
      });
      needle(t,8.823,25.9,1.178,'#b57e69',rose,26);
      cross(34.723,1.777);
      break;
    }

    case 'italia-1280727034':{
      // Piazza della Signoria copy. The red inset panels and rough stone
      // under the feet belong to this installation, not the original in the Accademia.
      const t=-1.316,stone='#d7cfc1',vein='#986963';
      frame(0,0,t);
      slab(0,0,2.04,1.95,.102,tuff);
      pedestal([[.102,1.827,1.75,.055,stone],[.157,1.745,1.67,.067,cream],
        [.224,1.596,1.524,.888,marble],[1.112,1.632,1.562,.037,stone],
        [1.149,1.682,1.61,.046,cream],[1.195,1.73,1.65,.033,stone],
        [1.228,1.795,1.705,.065,white],[1.293,1.566,1.446,.162,marble],
        [1.455,1.644,1.506,.043,white]]);
      for(const k of sides){
        block(0,.67,k*.766,1.02,.566,.012,'#77544e');
        block(0,.67,k*.775,.987,.532,.009,vein);
        block(k*.802,.67,0,.012,.566,.944,'#77544e');
        block(k*.811,.67,0,.009,.532,.913,vein);
        for(let i=0;i<5;i++){
          const u=i*.163-.36;
          chip([u,.916,k*.78],[u+.145,.43,k*.78],.009,'#bb8e81',.002);
        }
      }
      profiles([[1.493,.794,.68],[1.563,.787,.669],[1.636,.736,.614,.025,.028],
        [1.682,.743,.59,.044,.041]],stone,17,.038);
      contact(0,0,1.795,1.705,1.496);
      post(.03,.025,.66,1.682,1.496);
      post(-.38,-.09,.19,3.16,1.682);
      post(.54,.09,.14,3.16,1.682);
      // Forked support runs into the back of the weight-bearing calf.
      profiles([[1.63,.224,.214,-.365,-.256],[2.02,.165,.158,-.42,-.238],
        [2.535,.124,.145,-.441,-.195],[2.998,.105,.132,-.419,-.138],
        [3.127,.08,.092,-.423,-.132]],marble,12,.047);
      beam([-.432,2.06,-.231],[-.64,2.35,-.212],.102,stone,.073,9);
      for(let i=-2;i<=2;i++)tube([[-.32+i*.067,1.672,-.107],[-.42+i*.053,2.06,-.106],
        [-.43+i*.039,2.52,-.08]],.017,cream,false,5,6);

      // Heel, Achilles, calf, kneecap and thigh are one changing section.
      // The relaxed knee comes towards the viewer and the foot turns out.
      profiles([[1.705,.109,.141,-.308,-.026],[1.923,.119,.128,-.32,-.057],
        [2.154,.113,.122,-.35,-.078],[2.45,.162,.179,-.386,-.068],
        [2.651,.187,.192,-.408,-.049],[2.86,.16,.164,-.404,.004],
        [3.01,.17,.192,-.395,.047],[3.168,.188,.189,-.394,.048],
        [3.446,.228,.261,-.387,.038],[3.814,.277,.309,-.366,.012],
        [4.078,.268,.29,-.319,-.009],[4.246,.202,.205,-.293,-.033]],white,16);
      profiles([[1.714,.114,.134,.55,.071],[1.929,.115,.124,.514,.075],
        [2.098,.103,.132,.46,.082],[2.436,.157,.17,.391,.096],
        [2.593,.17,.2,.345,.13],[2.866,.151,.165,.277,.235],
        [3.01,.171,.192,.222,.311],[3.138,.195,.192,.181,.308],
        [3.43,.223,.241,.111,.241],[3.8,.261,.297,.113,.132],
        [4.053,.254,.289,.139,.066],[4.206,.191,.202,.133,.02]],white,16);
      for(const k of sides){
        const relaxed=k>0,x=relaxed ? .55 : -.31,z=relaxed ? .057 : -.055;
        const angle=relaxed?.78:-.32;
        const foot=(u,h,v)=>[x+u*cos(angle)+v*sin(angle),h,z+v*cos(angle)-u*sin(angle)];
        oval(...foot(0,1.765,0),.123,.113,.143,white,0,0,10);
        beam(foot(0,1.839,.01),foot(0,1.751,.236),.105,white,.083);
        oval(...foot(0,1.746,.205),.127,.079,.128,white,0,0,11);
        for(let j=0;j<5;j++){
          const u=k*(j-2)*.047;
          beam(foot(u,1.748,.238),foot(u,1.713,.386-.016*j),.033-j*.002,white,.026-j*.002,7);
        }
      }
      // Twist through the waist. Sculpt the rib cage and abdominal planes
      // directly into the surface so they merge at the sides and sternum.
      const trunk=[[3.859,.188,.193,-.105,.035],[4.02,.421,.314,-.117,.024],
        [4.206,.489,.347,-.123,.005],[4.426,.453,.309,-.11,.018],
        [4.66,.408,.294,-.092,.053],[4.88,.427,.321,-.077,.047],
        [5.09,.468,.331,-.066,.043],[5.226,.506,.351,-.058,.036],
        [5.364,.552,.36,-.036,.027],[5.526,.565,.314,-.022,.025],
        [5.649,.458,.231,.012,.033],[5.744,.212,.182,.036,.026]];
      face(path(24,u=>[-.105+.188*sin(-tau*u),3.859,.035+.193*cos(-tau*u)]),white);
      const bell=x=>Math.exp(-x*x);
      grid(36,42,(u,v)=>{
        const a=tau*u,h=3.859+1.885*v;
        const i=Math.max(1,trunk.findIndex(row=>row[0]>=h-1e-7));
        const lo=trunk[i-1],hi=trunk[i];
        const [,w,d,x,z]=mix(lo,hi,(h-lo[0])/(hi[0]-lo[0]));
        const q=w*sin(a),y=h+q*(.148*bell((h-5.51)/.49)-.126*bell((h-4.24)/.29));
        const pec=.065*bell((Math.abs(q)-.218)/.17)*bell((h-5.356)/.141);
        const abs=.026*bell((Math.abs(q)-.109)/.098)*(.71+cos((h-4.91)*29)*.29)*bell((h-4.877)/.371);
        return [x+q,y,z+d*cos(a)+Math.max(0,cos(a))*(pec+abs-.024*bell(q/.038)*bell((h-4.667)/.046))];
      },white);
      for(const k of sides){
        oval(-.021+k*.525,5.508+.077*k,.017,.19,.231,.204,white,0,0,12);
        tube([[.033,5.538,.275],[.179*k,5.596+.031*k,.245],[.448*k,5.575+.067*k,.116]],.029,white,false,6,7);
      }
      profiles([[5.573,.232,.172,.017,.032],[5.836,.17,.164,.04,.03],
        [6.037,.187,.16,.058,.026]],white,18);
      limb([-.559,5.44,.019],[-.722,4.747,.135],[-.76,4.055,.239],.183,white,.595);
      oval(-.718,3.963,.255,.133,.191,.102,white,.339,0,11);
      for(let j=0;j<4;j++){
        const x=-.813+.059*j,y=3.749-.038*sin(j*PI/3);
        tube([[x,3.925,.271],[x+.034,y,.298],[x+.096,y-.034,.244],[x+.108,y+.013,.199]],
          .033,white,false,7,8);
      }
      beam([-.661,4.027,.305],[-.548,3.868,.349],.057,white,.04);
      // Keep the elbow's projected outline. The forearm doubles back
      // toward the collarbone and the fingers close around the folded sling.
      limb([.59,5.615,.023],[.885,5.088,.331],[.604,5.901,.334],.197,white,.524);
      oval(.487,5.898,.357,.163,.121,.114,white,-.361,0,11);
      tube([[.447,5.962,.333],[.395,5.821,.156],[.387,5.756,-.142],
        [.236,5.549,-.284],[-.147,5.023,-.305],[-.493,4.541,-.177],
        [-.608,4.128,.029],[-.658,3.877,.223]],.052,stone,false,8,24);
      for(let j=0;j<4;j++){
        const y=5.844+j*.047;
        tube([[.479,y,.398],[.396,y+.016,.425],[.352,y+.018,.371],[.378,y+.011,.311]],
          .03,white,false,6,7);
      }
      beam([.552,5.934,.377],[.383,6.035,.401],.055,white,.04);
      frame(.081*cos(t)+.074*sin(t),.074*cos(t)-.081*sin(t),t+.858);
      portrait([0,6.193,0],.716,white,wash,.392,.142);
      for(const k of sides){
        tube([[.024*k,6.223,.307],[.098*k,6.269,.305],[.187*k,6.279,.24]],
          .024,marble,false,6,8);
      }
      // The nape descends behind the ear line. Keep the bottom locks
      // embedded in the marble even where the jaw narrows.
      oval(0,6.247,-.183,.272,.268,.192,marble,0,0,13);
      oval(-.016,6.421,-.079,.319,.195,.341,marble,0,0,15);
      // Layered locks, with a high forehead and longer curls at the nape.
      for(let row=0;row<2;row++)around(row?12:16,(a,i)=>{
        const r=row?.207:.267;
        const x=r*sin(a),y=(row?6.503:6.265)+(row?.04:.166)*cos(a)+.032*sin(5*a);
        const z=(r+.038)*cos(a)-.048;
        oval(x,y,z,.092,.108,.099,i%3?white:marble,.46*sin(a),.27,8);
        tube(path(10,u=>{
          const b=7.63*u+i*.97,d=.082*(1-.74*u);
          return [x+d*cos(b)*cos(a)+.088*sin(a),y+d*sin(b),z-d*cos(b)*sin(a)+.088*cos(a)];
        }),.019,white,false,5,10);
      });
      break;
    }
    case 'italia-3659169577':{
      const t=-1.331;
      frame(0,0,t);
      slab(0,0,2.299,2.095,.321,cream);
      pedestal([[.321,2.08,1.958,.198,tuff],[.519,1.944,1.802,.864,marble],[1.383,2.133,1.969,.33,cream]]);
      contact(0,0,2.08,1.958,.519,0,.321);
      contact(0,0,1.944,1.802,1.383,0,.519);
      contact(0,0,2.133,1.969,1.713,0,1.383);
      around(4,u=>{side(t,u);lion(0,.94,.944,.344,marble,cream,wash)});
      frame(0,0,t);
      stance([-.541,4.218,-.318],[-.698,3.124,-.294],[-.798,1.706,-.36],.391,cream);
      stance([.107,4.253,-.192],[.178,3.093,-.402],[.331,1.696,-.531],.394,cream);
      torso([-.181,4.309,-.286],.654,marble,tuff,-.229,.099,[[-1.449,.726,.066,-1.203,-.482,.812],[1.461,.936,.082,1.112,-.386,.963]],true);
      chip([-.32,6.189,.021],[-.342,5.818,.124],.197,cream,.128);
      beam([-.96,3.987,.269],[-.986,2.277,.313],.076,tuff,.167,9);
      // Cacus curls laterally in front of the upright figure.
      const c='#ddd2bf';
      limb([.124,2.209,.51],[-.372,1.972,.867],[-.796,1.809,.493],.273,c);
      limb([.241,2.209,.486],[.698,2.556,.811],[.916,1.843,.483],.284,c);
      torso([.088,2.295,.411],.466,c,wash,.988,.244,[[-1.074,1.162,.441,-1.408,-.606,.766],[1.777,1.187,.035,1.93,-.649,.223]],true);
      tube([[.942,1.94,.54],[.795,2.587,.941],[.391,2.292,.912],[-.354,2.122,.838]],.091,cream,false,8,13);
      break;
    }
    case 'italia-3659169569':{
      frame(0,0,-1.306);
      slab(0,0,1.183,1.081,.127,tuff);
      pedestal([[.127,1.114,1.018,.123,marble],[.25,.976,.918,1.04,cream],[1.29,1.102,1.015,.156,tuff],[1.446,1.138,1.063,.111,grey]]);
      for(let k of sides){
        chip([k*.398,.281,.416],[k*.411,1.284,.429],.077,tuff,.084);
        wreath(k*.229,.968,.473,.158,tuff,9);
      }
      contact(0,0,1.017,.985,1.571);
      const c='#656458',d='#4f5048';
      oval(.072,2.044,-.094,.326,.501,.335,c,-.157,.313,12);
      for(let k of sides){
        oval(.276*k,1.792,-.133,.218,.261,.283,c,0,.314,10);
        oval(.294*k,1.625,.231,.143,.086,.189,d,0,0,9);
      }
      beam([.279,2.271,.106],[.308,1.713,.305],.117,c,.089,9);
      beam([-.161,2.281,.094],[-.196,2.154,.432],.122,c,.094,9);
      oval(-.185,2.188,.448,.179,.084,.121,d,0,0,9);
      lion(.063,2.489,.148,.501,c,d,black);
      tube([[.3,1.707,-.21],[.543,1.665,.09],[.381,1.847,.112],[.393,2.063,-.157]],.041,c);
      plate([[-.48,2.161,.483],[.041,2.161,.483],[.011,1.789,.527],[-.219,1.611,.534],[-.452,1.757,.527]],[0,0,-.073],c,d);
      chip([-.217,1.767,.552],[-.221,2.08,.524],.024,aged,.044);
      for(let k of sides)tube([[-.221,1.781,.555],[-.22+.047*k,1.962,.549],[-.22+.13*k,1.993,.547],[-.218+.136*k,1.91,.551]],.023,aged);
      block(-.22,1.83,.556,.168,.028,.023,aged);
      break;
    }
    case 'italia-1715110002':{
      // Horse and inscribed short end face out across the piazza.
      // Approximate the westward normal of the palace front (281.5 degrees).
      const t=-1.771;
      frame(0,0,t);
      slab(0,0,3.092,5.267,.291,grey);
      pedestal([[.291,2.914,5.089,.251,shade],[.542,2.613,4.879,.54,marble],[1.082,2.393,4.461,2.696,cream],[3.778,2.654,4.866,.285,marble],[4.063,2.961,5.091,.281,shade],[4.344,2.272,4.731,.173,patina]]);
      contact(0,0,2.658,4.779,4.441);
      around(4,(u,i)=>{
        side(t,u,i%2?1.205:2.239);
        const w=i%2?3.74:1.893;
        plaque(0,2.467,0,w,1.729,patina,bronzeLight,4);
        if(i!==0)for(let j=-3;j<=3;j++){
          const x=j*w*.113;
          facet([x,2.327+.181*sin(j),.094],w*.071,.439,.127,verdigris);
          facet([x,2.891+.181*sin(j),.102],w*.026,.15,.113,verdigris);
        }
      });
      frame(0,0,t);
      const s=2.921,p=mount(4.516,s,patina,oxide,0,.607);
      reins(p,s,oxide);
      for(let k of sides){
        limb(p(.098*k,.938,-.045),p(.279*k,.711,.091),p(.261*k,.416,.112),.222,patina,.501);
        shoe(p(.26*k,.369,.122),1.212,oxide);
        for(let j=0;j<4;j++)chip(p(.168*k,.926-j*.039,-.167),p(.254*k,.904-j*.039,.069),.083,verdigris,.074);
        oval(...p(.167*k,1.269,-.064),.158,.148,.212,patina,0,.113,10);
      }
      const a=p(0,1.018,-.103);
      torso(a,.394,patina,oxide,-.09,.182,[[-1.57,.933,-.031,-1.362,.611,1.568],[1.331,1.002,.304,.625,1.071,2.519]],true);
      chip(add(a,[0,1.146,.238]),add(a,[.017,.929,.265]),.101,oxide,.053);
      beam(add(a,[-.519,.134,.064]),add(a,[-.581,.342,.897]),.044,verdigris,.054,8);
      for(let j=0;j<4;j++)tube([p(-.128,.893-j*.047,-.482),p(-.213,.809-j*.051,-.306),p(-.243,.882-j*.053,.016)],.046,verdigris,false,5,8);
      break;
    }
    case 'italia-159395911':{
      const t=-1.354;
      basin(t,4.789,4.771,.799,.266,0,4,marble,8);
      post(0,0,1.722,2.174);
      profiles([[.52,1.416,1.426],[1.876,1.771,1.758],[2.126,1.265,1.264]],tuff,20,.162);
      for(let j=0;j<4;j++){
        const a=(j-1.5)*.64;
        side(t,a);
        seaHorse(0,1.085,2.225,1.223,j%2?cream:'#c99783',shade);
        waterJet([0,1.892,2.941],[.035,.685,4.085],.104,.028);
      }
      around(4,(u,i)=>{
        side(t,u+.302);
        oval(0,.914,4.256,.719,.238,.516,patina,0,0,8);
        const k=i%2?1:-1;
        beam([0,1.083,4.138],[.337*k,1.918,4.012],.154,patina,.259,8);
        oval(.387*k,2.174,4.044,.161,.209,.178,verdigris,0,0,8);
        for(let b of sides){
          const e=[.439*b,1.38,4.19+.119*b];
          chip([.338*k+.157*b,1.82,4.051],e,.135,patina,.083);
          chip(e,[.648*b,1.067,4.241],.087,patina,.069);
          chip([0,1.147,4.119],[b*.773,1.054,4.026],.178,patina,.121);
          chip([b*.773,1.054,4.026],[b*1.087,.817,3.77],.12,patina,.071);
        }
        waterJet([.562,1.034,3.964],[.514,.69,2.714],.448);
      });
      frame(0,0,t);
      stance([-.306,4.707,-.083],[-.611,3.621,.205],[-.764,2.103,-.226],.391,white);
      stance([.329,4.712,.037],[.478,3.471,.286],[.671,2.099,.349],.395,white);
      torso([.073,4.722,-.046],.704,white,tuff,.054,-.092,[[-1.326,.915,.279,-1.291,-.525,.494],[1.424,.838,-.274,1.212,-.309,.542]],true);
      for(let j=-2;j<=2;j++)chip([j*.071,6.913,.181],[j*.087,6.391+.097*Math.abs(j),.24],.087,cream,.044);
      for(let j=-1;j<=1;j++)tube([[1.003,4.529,.254+j*.06],[.61,3.379,1.255+j*.097],[-.394,2.673,1.089+j*.118]],.041,cream,false,6,9);
      break;
    }
    case 'italia-662908307':{
      const t=-2.116;
      frame(0,0,t);
      // Santa Croce slopes away under the north corner of the plinth.
      const half=2.255;
      const bottom=Math.min(0,...sides.flatMap(i=>sides.map(j=>grade(i*half,j*half))))-.12;
      block(0,(.231+bottom)/2,0,2*half,.231-bottom,2*half,shade);
      contact(0,0,2*half,2*half,.231);
      pedestal([[.231,4.062,4.062,.286,cream],[.517,3.619,3.619,.392,white],[.909,3.302,3.302,.563,tuff],[1.472,2.428,2.428,2.798,white],[4.27,2.671,2.671,.286,cream],[4.556,2.886,2.886,.321,marble],[4.877,2.221,2.221,.358,white]]);
      contact(0,0,3.517,3.517,4.913);
      contact(0,0,2.587,2.587,5.235);
      glyphs('A DANTE',0,3.323,1.229,.279,ash);
      glyphs('ALIGHIERI',0,2.952,1.229,.257,ash);
      glyphs('ITALIA',0,2.579,1.229,.188,ash);
      around(4,u=>{
        side(t,u);
        for(let i=-2;i<=2;i++)facet([i*.554,1.167,1.693],.166,.194,.06,marble);
        side(t,u+PI/4);
        oval(0,1.872,1.769,.315,.539,.336,white,0,0,8);
        lion(0,2.347,1.862,.464,marble,cream,wash);
        for(let k of sides)chip([.149*k,2.083,1.923],[.221*k,1.409,2.161],.097,white,.093);
      });
      frame(0,0,t);
      profiles([[5.257,.864,.536,-.133,-.037],[5.71,.753,.536,-.128,-.027],[6.821,.621,.522,-.147,.054],[7.604,.516,.412,-.133,.079],[8.625,.77,.54,-.088,.032],[8.93,.359,.286,-.106,.038]],white,33,.108);
      for(let j=0;j<6;j++)tube([[-.74,8.514-.101*j,.109],[-.162,8.134-.131*j,.563],[.661,8.454-.069*j,.253]],.056,marble,false,5,8);
      limb([-.683,8.461,.046],[-.933,7.847,.121],[-.382,8.074,.571],.234,white);
      limb([.522,8.407,.012],[.722,7.717,.101],[.683,7.178,.347],.214,marble);
      block(.664,7.024,.333,.214,.694,.447,cream,0,.108);
      portrait([-.116,9.273,.097],.676,white,ash);
      oval(-.121,9.582,.041,.332,.206,.357,marble,0,.166,11);
      around(16,u=>chip(add([-.119,9.487,.098],radial(u,.337,0)),add([-.119,9.59,.098],radial(u+.386,.344,.051)),.072,tuff,.017));
      oval(.791,5.811,.243,.311,.561,.38,marble);
      oval(.849,6.369,.312,.191,.207,.237,white);
      chip([.849,6.339,.455],[.871,6.268,.795],.119,tuff,.032);
      for(let j=0;j<6;j++)chip([.878,6.042-j*.039,.132],[1.321-.087*j,5.238,.011*j],.135,cream,.047);
      break;
    }

    case 'italia-138802520':{
      const t=-.491;
      frame(0,0,t);
      // The Campo slopes away beneath the west corner of the rotated plinth.
      const half=2.509;
      const bottom=Math.min(0,...sides.flatMap(i=>sides.map(j=>grade(i*half,j*half))))-.12;
      block(0,(.144+bottom)/2,0,2*half,.144-bottom,2*half,slate);
      contact(0,0,2*half,2*half,.144);
      stone(.144,4.729,4.729,.514,grey,.691);
      stone(.658,3.377,3.377,.399,shade,.442);
      pedestal([[1.057,2.582,2.582,.284,slate],[1.341,2.236,2.236,.265,grey],[1.606,1.924,1.924,1.787,'#908f8c'],[3.393,2.08,2.08,.218,slate],[3.611,2.104,2.104,.226,shade],[3.837,1.502,1.502,.075,patina]]);
      railing(2.247,2.247,.809,5,1);
      contact(0,0,4.511,4.511,.957);
      glyphs('CARLO',0,2.779,.976,.197,oxide);
      glyphs('GOLDONI',0,2.44,.976,.206,oxide);
      for(let k of sides){
        const a=[.159*k,5.169,-.046],b=[k*.219,4.583,.24*k+.056],c=[.274*k,4.034,.322*k-.013];
        beam(a,b,.169,patina,.114,9);
        beam(b,c,.093,verdigris,.055,9);
        shoe([c[0],3.906,c[2]],1.045,oxide);
        disk(b[0],b[2],4.551,.077,.133,oxide,.127,10);
      }
      const s=[0,3.903,.011];
      coat(s,2.376,patina,oxide,.27,.033);
      profiles([[4.671,.263,.218],[5.098,.252,.255],[5.713,.253,.212]],verdigris,14);
      for(let j=0;j<7;j++)oval(.031,5.134+j*.076,.262-.003*j,.022,.023,.016,oxide,0,0,7);
      limb([-.264,5.72,.042],[-.481,5.337,.097],[-.469,5.066,.413],.109,patina);
      beam([-.463,5.124,.426],[-.569,3.923,.597],.024,iron,.017,7);
      palm([-.477,5.124,.409],.124,patina);
      limb([.25,5.724,.045],[.486,5.283,-.145],[.092,5.211,-.268],.115,patina);
      for(let k of sides)hand([.104+.034*k,5.144,-.276],.319,k,verdigris,false);
      block(.259,5.017,.153,.131,.238,.051,verdigris,.174,-.289);
      portrait([0,6.031,.108],.362,patina,iron);
      for(let k of sides)for(let j=0;j<3;j++)oval(k*.149,6.034-.047*j,.085,.052,.029,.092,verdigris,0,0,9);
      const hatRing=(r,h)=>path(3,u=>add([0,h,.116],radial(tau*u,r,0)));
      loft([hatRing(.383,6.137),hatRing(.331,6.229)],oxide,patina);
      oval(0,6.197,.079,.171,.112,.166,oxide);
      break;
    }
    case 'italia-138802347':{
      const t=-1.962;
      frame(0,0,t);
      // Keep the deck level and bury the downhill corner of the footing.
      const half=4.317,rail=4.068;
      let bottom=-.12;
      for(const i of sides)for(const j of sides)bottom=Math.min(bottom,grade(i*half,j*half)-.12);
      block(0,(.112+bottom)/2,0,2*half,.112-bottom,2*half,slate);
      contact(0,0,2*half,2*half,.112);
      railing(rail,rail,.779,5);
      for(const k of sides){
        contact(k*rail,0,.138,2*rail+.138,.861);
        contact(0,k*rail,2*rail+.138,.138,.861);
      }
      for(let j=0;j<4;j++)stone(.111+.213*j,6.461-.663*j,6.461-.663*j,.213,j%2?shade:grey,.045);
      pedestal([[.963,3.466,3.466,.359,tuff],[1.322,2.872,2.872,.384,shade],[1.706,2.476,2.476,2.441,'#a69887'],[4.147,2.802,2.802,.396,cream],[4.543,2.256,2.256,.238,shade],[4.781,1.674,1.674,.093,patina]]);
      contact(0,0,5.486,5.486,1.29);
      oval(0,1.386,2.055,.715,.622,.746,patina);
      lion(.085,1.677,2.429,.892,patina,verdigris,oxide);
      for(let k of sides){
        oval(.392*k,.971,2.512,.189,.174,.704,patina,0,.202,10);
        for(let j=0;j<11;j++){
          const h=j*.124,v=2.63-.034*j;
          const p=(a,b,z)=>[a*k,b,z];
          const root=p(.327+ .019*j,1.29+.028*j,1.818),b=p(1.552,1.482+h,1.905-.049*j),tip=p(v+.27*sin(.355*j),1.19+1.47*h,1.866-.038*j);
          chip(root,b,.171,j%2?patina:verdigris,.155);
          chip(b,tip,.168,j%2?patina:verdigris,.031);
        }
        trousers([.174*k,6.391,.046],[.202*k,5.651,.132-.061*k],[k*.278,5.036,.18*k],.173,patina,oxide);
      }
      coat([0,4.856,0],2.931,patina,oxide,.296);
      bar([-.281,6.552,.205],[.243,7.127,.169],.138,.048,verdigris);
      limb([-.293,7.061,0],[-.466,6.578,.041],[-.465,6.078,.146],.132,patina,.612);
      limb([.301,7.059,.008],[.469,6.606,.117],[.054,6.753,.227],.136,patina);
      block(-.451,5.886,.139,.28,.52,.046,verdigris,0,-.152);
      portrait([-.019,7.529,.041],.448,patina,iron);
      swept([-.023,7.513,.038],.459,verdigris,-1);
      chip([0,7.385,.234],[-.028,7.132,.174],.132,patina,.058);
      break;
    }
    case 'italia-555645445':{
      const t=-1.885;
      frame(0,0,t);
      // Seat the downhill edge and keep the chain enclosure solid without the duplicate building.
      const bottom=Math.min(0,...sides.flatMap(i=>sides.map(j=>grade(i*4.2925,j*4.9705))))-.12;
      block(0,(.132+bottom)/2,0,8.585,.132-bottom,9.941,grey);
      contact(0,0,8.585,9.941,.132);
      contact(0,0,8.44,9.79,.722);
      railing(4.151,4.826,.722,6);
      for(let j=0;j<4;j++)stone(.132+j*.215,5.18-.413*j,7.28-.483*j,.215,shade,.031);
      pedestal([[.992,3.719,5.73,.477,tuff],[1.469,3.382,5.41,.363,marble],[1.832,2.598,4.612,3.096,'#b9977e'],[4.928,3.57,5.78,.361,cream],[5.289,3.737,5.924,.338,tuff],[5.627,3.868,5.993,.241,marble],[5.868,2.449,4.603,.382,shade]]);
      contact(0,0,4.076,6.17,5.734);
      around(4,(u,j)=>{
        side(t,u,j%2?1.36:2.426);
        for(let k of sides)colonnette(k*(j%2?2.287:1.238),0,1.821,3.107,.259,marble,cream);
        if(j%2)for(let k of sides)colonnette(k*.823,0,1.821,3.107,.241,white,cream);
        wreath(0,3.366,.083,.613,tuff,14);
        roundel(0,3.371,.061,.436,shade,cream);
        for(let i=-2;i<=2;i++)facet([.344*i,5.444,.579],.099,.11,.101,cream);
      });
      frame(0,0,t);
      const c='#49564b',d='#2d3933',s=2.416,p=mount(6.25,s,c,d,0,.967);
      reins(p,s,d);
      for(let k of sides){
        const hip=p(k*.101,1.003,-.035),knee=p(k*.223,.752,.138),boot=p(k*.238,.378,.231);
        beam(hip,knee,.197,c,.162,9);
        beam(knee,boot,.158,c,.08,9);
        oval(...knee,.156,.135,.19,verdigris,0,0,9);
        shoe(add(boot,[0,-.125,0]),1.218,d);
        tube([p(.213*k,.832,.099),add(boot,[0,-.098,.127]),p(.207*k,.704,.226)],.031,verdigris,false,5,8);
        for(let j=0;j<4;j++)chip(p(.192*k,.988-.043*j,.153),p(.239*k,.936-.046*j,-.21),.105,c,.123);
      }
      const a=p(0,1.081,-.039);
      torso(a,.336,c,d,.355,-.186,[[-1.667,.964,.204,-1.482,.789,1.334],[1.451,1.229,.222,.744,.606,1.632]],false,false);
      for(let k of sides)oval(...add(a,[k*.338,.737,-.022]),.156,.153,.253,verdigris,0,0,9);
      oval(...add(a,[.116,1.148,-.091]),.192,.183,.192,c);
      block(...add(a,[.116,1.089,.028]),.38,.059,.291,d,0,0,-.207);
      beam(add(a,[-.522,.187,.061]),add(a,[-.423,.329,.795]),.052,d,.047,9);
      break;
    }
    case 'italia-561636974':{
      const t=.209;
      frame(0,0,t);
      for(let j=0;j<3;j++)trim(-.13+.209*j,4.05-.16*j,4.05-.16*j,.66,.221,j===1?shade:tuff);
      trim(.497,3.686,3.686,.562,.483,marble);
      trim(.981,3.759,3.759,.633,.113,tuff);
      trim(1.094,3.48,3.48,.523,.012,pool);
      contact(0,0,7.496,7.496,1.067);
      pedestal([[1.062,3.215,3.215,.437,'#b27b6b'],[1.499,2.36,2.36,1.235,marble],[2.734,2.604,2.604,.284,'#b17966'],[3.018,2.166,2.166,1.309,cream],[4.327,2.452,2.452,.312,white],[4.639,1.823,1.823,.292,verdigris],[4.931,1.701,1.701,.119,patina]]);
      around(4,u=>{
        side(t,u);
        plaque(0,2.174,1.182,1.499,.784,patina,tuff,5);
        facet([0,3.72,1.123],.531,.624,.212,patina);
        wreath(0,3.719,1.212,.419,verdigris,10);
        side(t,u+PI/4);
        const o=[0,1.442,2.116];
        beam(o,[0,2.253,2.211],.285,patina,.327,8);
        oval(0,2.516,2.109,.211,.219,.219,patina,0,-.206,9);
        curls([0,2.5,2.098],.473,verdigris,6);
        for(let k of sides){
          chip(o,[k*.828,1.261,2.344],.274,patina,.201);
          chip([k*.826,1.261,2.34],[k*1.25,1.61,2.115],.209,verdigris,.029);
          chip([.246*k,2.174,2.206],[k*.45,1.901,2.189],.097,patina,.081);
          chip([k*.45,1.901,2.189],[k*.161,2.079,2.483],.081,patina,.073);
          waterJet([k*.167,2.126,2.497],[k*.487,1.116,3.586],.246,.017);
        }
        const p=dolphin([0,3.062,1.577],.884,patina,verdigris);
        waterJet(p,[0,1.129,3.711],.109);
        crowd([.209,3.067,1.399],.967,patina,oxide,[[-.248,.325],[.226,.051]],[[-.29,.63,.129,-.489,.914,.019],[.31,.613,.24,.29,.352,.409]]);
      });
      frame(0,0,t);
      stance([-.19,6.918,-.239],[-.316,6.133,.028],[-.375,5.049,-.109],.226,patina);
      stance([.237,6.937,.013],[.388,6.27,.244],[.518,5.049,.405],.235,patina);
      torso([0,6.848,-.023],.46,patina,oxide,.295,.061,[[-1.214,.444,-.054,-1.601,.099,.419],[2.052,2.291,1.427,2.553,2.258,2.861]],true);
      chip([.156,8.236,.211],[.106,7.977,.305],.141,verdigris,.074);
      trident([-.586,5.051,.062],[-.865,8.31,.294],.906,oxide);
      break;
    }

    case 'italia-1854461221':{
      const t=-.138;
      frame(0,0,t);
      slab(0,0,2.096,2.08,.155,shade);
      pedestal([[.155,1.875,1.875,.286,marble],[.441,1.59,1.59,.24,tuff],[.681,1.417,1.417,1.916,white],[2.597,1.672,1.672,.179,cream],[2.776,1.921,1.921,.201,white],[2.977,1.611,1.611,.254,marble]]);
      contact(0,0,1.776,1.788,2.761);
      around(4,(u,i)=>{
        side(t,u);
        block(0,1.75,.721,1.114,1.373,.037,cream);
        if(i%2){
          wreath(0,1.773,.791,.387,marble,13);
          marks(0,1.788,.808,.475,.46,5,ash);
        }else{
          profiles([[.137,.571,.479,0,1.032],[.551,.392,.417,0,1.106],[.834,.772,.639,0,1.107],[.966,.769,.647,0,1.109]],marble,14);
          disk(0,1.166,.965,.021,.531,pool,.537,16);
          oval(0,1.756,.863,.286,.339,.213,white,0,0,9);
          for(let k of sides){
            chip([.127*k,1.807,1.039],[.528*k,1.447,.844],.079,marble,.184);
            facet([.098*k,1.798,1.068],.072,.046,.033,ash);
          }
          waterJet([0,1.651,1.056],[0,.991,1.453],.072,.019);
          dolphin([-.198,1.994,.774],.648,marble,wash);
          post(0,1.179,.62,.98);
        }
      });
      frame(0,0,t);
      profiles([[3.191,1.054,.932],[3.442,.901,.798],[3.661,.666,.552]],cream,10);
      // Three separate centres of gravity spiral around the double arms.
      for(let i=0;i<3;i++){
        const yaw=[-1.19,1.074,3.024][i];
        side(t,yaw,.591);
        const h=[4.072,4.393,4.705][i],k=i===1?-1:1;
        oval(.016,h,.082,.325,.483,.278,white,.304*k,0,9);
        head(-.141*k,h+.576,.139,.441,white,wash,ash,-.168);
        curls([-.141*k,h+.576,.139],.462,cream,8);
        for(let b of sides){
          const knee=[b*.225,h-.476+b*.121,.329],e=[b*.487,h+.294+b*.159,.156];
          beam([.115*b,h-.249,.042],knee,.148,marble,.136,7);
          beam(knee,[k*.297+b*.16,h-.76,.017],.137,marble,.074,7);
          beam([b*.236,h+.246,.041],e,.104,white,.074,8);
          beam(e,[b*.62,h+.633,.044],.091,white,.058,7);
          for(let j=0;j<3;j++)chip([b*.164,h+.225,-.132],[b*(.623-.063*j),h+.791-.185*j,-.352],.113,marble,.036);
        }
      }
      around(2,u=>{
        side(t,u);
        plate([[-.385,4.859,.756],[.328,5.008,.767],[.536,4.335,.848],[.184,3.948,.897],[-.304,4.108,.827]],[0,0,-.256],white,tuff);
        bar([-.274,4.471,.917],[.365,4.581,.915],.083,.071,cream);
        bar([.116,4.153,.927],[.006,4.82,.908],.083,.072,cream);
      });
      break;
    }
    case 'italia-5056843523':{
      frame(0,0,-1.502);
      const c='#596858',l='#758374',d='#313e38',rust='#706445';
      // Sculpted along the ground axis. The raised scapula turns into a
      // blade of feathers, the lower one disappears into the turf.
      const section=(x,h,z,y,w,roll)=>path(20,u=>{
        const a=tau*u,v=y*cos(a),b=w*sin(a);
        return [x,h+v*cos(roll)-b*sin(roll),z+v*sin(roll)+b*cos(roll)];
      });
      loft([section(-2.28,.338,.136,.471,.723,-.413),section(-2.045,.416,.139,.54,.753,-.361),
        section(-1.592,.344,.118,.491,.627,-.331),section(-.966,.417,.078,.544,.764,-.193),
        section(-.491,.477,.012,.653,.928,-.092),section(.133,.478,-.019,.671,1.104,.112),
        section(.546,.491,-.037,.619,1.184,.191),section(.843,.488,-.147,.502,.692,.326),
        section(1.157,.416,-.137,.33,.426,.459)],c);
      for(let k of sides){
        oval(.263,.812,.406*k,.722,.384,.441,k<0?c:l,.068,.219*k,15);
        oval(.608,.517,.893*k,.384,.397,.315,c,.254,.289*k,12);
        oval(-1.912,.532,.463*k,.769,.511,.418,c,.146,.201*k,13);
      }
      tube([[-2.352,.862,.152],[-1.38,.889,.074],[-.524,1.119,-.051],[.292,1.16,-.008],[.743,1.006,-.026]],.034,d,false,6,23);
      // The irregular broken openings are closed back into the shell.
      for(let s of [-1,1]){
        const cut=[[-.911,1.108,.156],[-.736,.939,.613],[-.418,.832,.826],[-.336,.379,.868],[-.139,.291,.902]];
        for(let j=0;j<4;j++){
          const p=([x,h,z])=>[x+s*.028,h,z*s];
          bar(p(cut[j]),p(cut[j+1]),.038,.032,d);
        }
      }
      plate([[.65,.676,-.611],[.643,1.933,-.882],[.162,2.572,-.857],[-.828,2.411,-.673],[-1.725,1.905,-.526],[-1.18,1.31,-.504],[-.166,.947,-.352]],[.021,-.068,-.222],c,d);
      for(let j=0;j<10;j++){
        const u=j/9,a=[.548-.147*u,.963+.934*u,-.435-.31*u],b=[-.364-.582*u,1.591+.694*u,-.504-.151*u],e=[-1.901+.881*u,1.632+.811*u,-.566-.065*u];
        chip(a,b,.157,j%2?c:l,.12);
        chip(b,e,.125,j%3?c:rust,.023);
      }
      for(let j=0;j<7;j++){
        const a=[.547,.732,.697],b=[-.205-.274*j,.128,.947+.101*j];
        chip(a,b,.216,j%2?c:l,.082);
      }
      const mask=[.189,1.721,-.321];
      oval(...mask,.202,.269,.126,c,.074,.134,12);
      const v=(a,b,h)=>add(mask,[a,b,h]);
      for(let k of sides)chip(v(.027*k,.021,.122),v(.138*k,.052,.101),.016,d,.025);
      facet(v(0,-.044,.128),.029,.076,.037,rust);
      chip(v(-.061,-.141,.104),v(.061,-.141,.104),.014,d,.014);
      contact(-.632,0,3.815,1.741,1.031);
      contact(-.689,-.661,2.39,.389,2.375);
      break;
    }
    case 'italia-202121644':{
      const t=-1.445;
      frame(0,0,t);
      for(let j=0;j<4;j++)disk(0,0,j*.191-.109,.292,5.16-.479*j,j%2?tuff:cream,5.145-.479*j,8);
      post(0,0,4.539,1.01);
      post(0,0,2.9,7.862);
      trim(.759,2.771,2.771,.934,.722,marble);
      trim(1.481,2.554,2.554,.822,.519,wash);
      trim(2,2.226,2.226,.482,4.331,marble);
      trim(6.331,2.526,2.526,.582,.597,cream);
      trim(6.928,1.972,1.972,.393,.93,white);
      around(4,(u,i)=>{
        side(t,u);
        block(0,4.06,2.235,2.42,2.891,.077,tuff);
        for(let j=0;j<3;j++)facet([(j-1)*.622,4.116+.164*sin(i+j),2.319],.42,1.261-.211*Math.abs(j-1),.277,marble);
        marks(0,2.417,2.239,1.881,.453,4,ash);
        side(t,u+PI/4,2.927);
        block(0,1.405,0,1.49,1.494,1.511,white);
        profiles([[2.153,.669,.638],[3.291,.575,.491],[4.283,.485,.426],[4.579,.277,.341]],white,16,.103);
        head(.063*(i-1.5),4.91,.064,.553,marble,wash,ash);
        for(let k of sides)chip([k*.48,4.269,0],[k*.416,3.672,.519],.166,marble,.124);
        block(.268,3.766,.57,.446,.709,.168,tuff,0,.176*i);
      });
      frame(0,0,t);
      disk(0,0,7.853,.423,1.589,marble,1.106);
      disk(0,0,8.276,.512,1.226,cream,.785);
      disk(0,0,8.788,12,.762,'#aaa998',.719,30);
      around(16,(u,i)=>{
        chip(radial(u,.783,8.796),radial(u,.816,12.749),.023,patina);
        tube(path(9,v=>radial(u+.058*sin(26*v+u),.766-.038*v,8.794+12*v*1.119)),.014,i%2?ash:cream,false,4,13);
      });
      for(let j=0;j<8;j++)hoop(0,8.904+j*.54,0,.806,.027,patina,PI/2,0,22);
      disk(0,0,20.788,.949,.754,marble,1.292);
      disk(0,0,21.737,1.546,1.21,cream,1.059);
      around(4,u=>{
        side(t,u);
        facet([0,22.527,1.185],.437,.673,.249,marble);
        for(let k of sides)chip([0,22.582,1.157],[k*.757,23.147,1.166],.166,tuff,.055);
      });
      frame(0,0,t);
      oval(0,24.094,0,.946,.955,.946,patina);
      profiles([[24.908,.597,.571],[25.611,.721,.611,.224,-.147],[26.838,.437,.384,.098,.076],[27.919,.654,.399,-.101,.042],[28.175,.298,.247,-.116,.019]],patina,30,.11);
      head(-.117,28.529,.133,.591,patina,iron,iron,.216);
      oval(-.095,28.598,-.046,.347,.379,.308,verdigris);
      for(let k of sides){
        limb([k*.427,27.964,.112],[k*.821,27.316,.136],[k*1.172,26.924,.411],.166,patina,.624);
        hand([k*1.165,26.904,.419],.416,k,patina,false);
        chip([0,24.736,.281],[k*.834,25.314,.339],.174,verdigris,.04);
      }
      break;
    }

    case 'italia-2960914895':{
      const t=-2.414;
      frame(0,0,t);
      slab(0,0,12.408,2.534,.326,shade);
      const edge=(u,h,d=0)=>{
        const x=11.862*(u-.5);
        return [x,h,1.516+.79*Math.exp(-x*x*.295)+d];
      };
      grid(38,1,(u,v)=>edge(u,.121+v*.722),marble);
      grid(38,1,(u,v)=>edge(u,.843,-.231*v),white);
      grid(38,1,(u,v)=>v?edge(u,.726,-.229):[11.862*(u-.5),.726,.602],pool);
      contact(0,1.161,11.82,1.091,.86);
      contact(0,1.725,4.691,1.201,.883);
      // Four smooth engaged shafts just in front of the true arches.
      for(let k of sides){
        for(let a of [2.149,4.989]){
          block(a*k,2.78,0,.998,5.419,1.126,marble);
          block(a*k,.804,.44,1.123,1.551,1.149,white);
          disk(a*k,.808,1.544,.171,.389,shade,.286,11);
          disk(a*k,.808,1.715,3.46,.274,white,.261,13);
          disk(a*k,.808,5.175,.234,.276,marble,.405,11);
          block(a*k,5.429,.794,.871,.112,.873,white);
        }
        vault(k*3.573,3.479,.914,.554,5.491,.244,white,shade,10);
        block(k*3.622,1.035,.075,1.737,.972,.707,tuff);
        crowd([k*3.616,1.473,.222],1.625,cream,wash,[[-.219,.13],[.148,.197]],[[-.265,.557,.097,-.308,.391,.257],[.237,.482,.102,.114,.553,.364]]);
        oval(3.571*k,1.967,.593,.393,.219,.477,marble,0,.111,8);
        chip([k*3.4,1.951,.571],[k*3.032,2.257,.274],.191,marble,.044);
        waterJet([3.565*k,1.916,.935],[3.534*k,.734,1.408],.054,.032);
        const a=5.817*k;
        block(a,.757,.106,.953,1.482,.931,white);
        profiles([[1.465,.516,.464,a,.123],[2.733,.288,.304,a,.097],[3.44,.385,.285,a,.12],[4.161,.343,.306,a,.08]],white,14,.129);
        head(a,4.499,.093,.489,white,wash,ash);
        for(let j of sides)chip([a+.317*j,3.892,.03],[a+.332*j,4.624,.232],.113,marble,.107);
        disk(a,.111,4.807,.583,.256,marble,.563,11);
        dolphin([.516*k,.936,.152],1.274,white,tuff);
      }
      vault(0,3.337,1.661,.556,5.491,.244,white,shade,13);
      pedestal([[5.491,11.472,1.376,.169,slate],[5.66,11.84,1.346,.449,marble],[6.109,12.196,1.476,.144,shade]]);
      disk(0,.266,.721,1.378,.349,tuff,.262,12);
      disk(0,.266,2.099,.382,.566,white,1.341,22);
      disk(0,.266,2.481,.112,1.391,cream,1.366,24);
      disk(0,.266,2.591,.014,1.244,pool,1.244,24);
      for(let k of sides)waterJet([.873*k,2.572,1.219],[1.058*k,.733,1.778],.007);
      for(let j of [-1,0,1]){
        const h=j?.977:1.429,x=3.545*j;
        facet([x,6.222+h*.543,.064],h*.776,h*.841,.356,marble);
        roundel(x,6.224+h*.543,.335,h*.446,shade,white);
        for(let k of sides)chip([x+h*.658*k,6.771,.163],[x+h*.865*k,6.793+h*.525,.195],.204,cream,.066);
        disk(x,0,6.253+h*1.172,.369,.319,marble,.483,9);
        for(let k=-2;k<=2;k++)facet([x+.165*k,6.257+h*1.482,.041],.094,.117,.079,tuff);
      }
      break;
    }
    case 'italia-248001418':{
      const t=-1.908;
      frame(0,0,t);
      disk(0,0,-.195,.37,7.541,shade,7.487);
      basin(t,5.795,5.795,.977,.351,0,4,marble,44);
      post(0,0,6.538,.869);
      around(4,(u,i)=>{
        side(t,u);
        for(let j=0;j<4;j++)block(0,.155+.184*j,6.558-.214*j,2.79,.299,1.694-.303*j,j%2?marble:tuff);
        // Arcuated rails stop where the stairs meet the pool.
        const p=(a,r,h)=>radial(.249+1.073*a,r,h);
        for(let y of [.425,1.236]){
          grid(12,1,(a,b)=>p(a,6.217+b*.34,y),cream);
          grid(12,1,(a,b)=>p(a,6.557,y-b*.159),tuff);
        }
        for(let j=0;j<=11;j++){
          const [a,,b]=p(j/11,6.377,0);
          disk(a,b,.271,.978,.099,j%3?slate:shade,.077,7);
          disk(a,b,.629,.366,.16,shade,.09,7);
          if(j%11===0)oval(a,1.422,b,.189,.191,.189,white,0,0,8);
        }
        side(t,u+PI/4);
        block(0,1.261,5.112,1.366,.732,1.062,cream);
        oval(0,1.977,5.233,.623,.367,.431,white,0,0,9);
        lion(-.031,2.107,4.893,.612,marble,cream,wash);
        waterJet([0,1.943,4.419],[0,.868,3.198],.147,.038);
        facet([0,1.735,5.629],.472,.577,.093,tuff);
        side(t,u);
        dolphin([0,1.079,2.736],1.234,white,tuff);
        waterJet([0,1.126,3.531],[0,.868,4.697],.217);
        facet([0,1.492,1.941],1.181,.931,1.247,shade);
        side(t,u+PI/4);
        const k=i%2?1:-1;
        crowd([0,1.726,1.056],1.531,marble,tuff,[[-.083,.103],[.187,.236]],[[-.242,.843,.068,-.177,1.043,-.087],[.286,.863,.092,.217,1.056,-.098]]);
        chip([0,2.419,1.034],[.57*k,1.781,1.429],.234,white,.077);
      });
      frame(0,0,t);
      post(0,0,1.982,3.77);
      disk(0,0,1.024,2.183,1.215,tuff,.787,14);
      disk(0,0,3.196,.479,1.189,marble,1.967,32);
      disk(0,0,3.675,.098,2.013,cream,2.04,32);
      disk(0,0,3.771,.023,1.968,pool);
      profiles([[3.78,1.028,.902],[4.181,.754,.731],[4.383,.638,.582]],tuff,10,.167);
      for(let k of sides)limb([k*.173,5.935,.005],[k*.311,5.26,-.19*k],[k*.503,4.356,.231*k],.252,marble,.583);
      torso([0,5.891,0],.431,white,tuff,-.294,.136,[[-1.263,1.176,.312,-1.949,.581,.714],[1.783,2.484,.437,1.85,2.396,1.006]],true);
      trident([.875,4.24,.523],[.786,7.098,.476],.974,tuff);
      for(let k of sides)waterJet([1.741*k,3.77,1.01],[2.682*k,.866,2.226],.117);
      break;
    }
    case 'italia-261256738':{
      const t=.388;
      frame(0,0,t);
      disk(0,0,-.184,.27,7.766,'#98918a',7.751,48);
      for(let j=0;j<2;j++)hoop(0,.38+.703*j,0,7.39,.027,iron,PI/2,0,56);
      around(88,(u,i)=>{
        const a=radial(u,7.389,.077),b=radial(u,7.389,i%11?1.132:1.274);
        chip(a,b,i%11?.026:.075,iron);
        if(i%11===0)facet(b,.094,.148,.097,brass);
      });
      post(0,0,7.408,1.147);
      for(let j=0;j<5;j++)trim(.066+j*.181,4.378-j*.307,4.378-j*.307,1.278,.203,j%2?shade:marble);
      post(0,0,3.205,7.496);
      trim(.982,3.221,3.221,1.184,.523,cream);
      trim(1.505,2.916,2.916,.995,2.481,tuff);
      trim(3.986,3.284,3.284,1.069,.415,white);
      trim(4.401,2.012,2.012,.535,3.408,marble);
      trim(7.809,2.317,2.317,.817,.397,cream);
      prism(oct(8.206,1.962,1.962,.67),oct(12.747,1.551,1.551,.592),marble);
      trim(12.747,1.872,1.872,.668,.333,white);
      prism(oct(13.08,1.469,1.469,.398),oct(17.306,.752,.752,.22),cream);
      around(4,u=>{
        side(t,u);
        block(0,2.799,2.937,2.613,1.866,.215,marble);
        marks(0,2.846,3.067,1.927,1.176,6,ash);
        block(0,6.046,2.044,2.431,2.27,.114,tuff);
        for(let j=-2;j<=2;j++)facet([.422*j,6.041+.222*sin(j),2.218],.258,.805,.136,white);
        roundel(0,10.454,1.832,.861,tuff,white);
        wreath(0,10.454,1.996,1.006,cream,16);
        for(let k of sides){
          tube([[k*1.356,4.467,2.384],[k*1.501,5.036,2.362],[k*1.249,5.211,2.239],[k*.909,4.794,2.201],[0,4.616,2.178]],.111,white,false,5,11);
          chip([k*1.036,13.069,.876],[k*.499,17.163,.569],.231,white,.071);
        }
        side(t,u+PI/4);
        disk(0,2.851,4.317,.473,.673,white,.756,10);
        profiles([[4.736,.537,.489,0,2.898],[6.268,.367,.394,0,2.867],[6.79,.47,.348,0,2.808],[6.999,.248,.226,0,2.817]],white,11,.068);
        head(0,7.238,2.851,.39,marble,wash,ash);
        chip([-.339,6.734,2.91],[-.618,6.013,3.116],.179,white,.136);
        chip([.261,6.724,2.896],[.086,6.389,3.187],.186,marble,.163);
        for(let k of sides)chip([0,13.421,1.541],[k*.536,14.363,1.815],.257,white,.04);
        facet([0,13.507,1.675],.224,.302,.249,white);
      });
      frame(0,0,t);
      profiles([[17.234,.945,.945],[17.543,1.061,1.061],[17.904,.613,.613],[18.357,.926,.926],[18.69,.449,.449]],white,14);
      const copper='#4e7469';
      oval(0,18.732,0,.604,.57,.604,copper);
      profiles([[19.089,.585,.381,.044,-.017],[19.536,.667,.467,-.129,-.106],[20.541,.369,.276,.041,.014],[21.033,.42,.261,.065,.061],[21.252,.263,.229,.089,.068]],copper,24,.092);
      head(.066,21.497,.094,.447,copper,iron,iron,.155);
      oval(.072,21.576,-.058,.253,.268,.249,patina,0,0,8);
      for(let k of sides){
        chip([.358*k,21.046,.067],[.461*k,20.53,.193],.121,copper,.095);
        chip([.461*k,20.53,.193],[.057*k,20.917,.391],.092,copper,.068);
      }
      around(12,u=>facet([.063+.428*sin(u),21.533+.431*cos(u),-.069],.044,.044,.036,brass));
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
