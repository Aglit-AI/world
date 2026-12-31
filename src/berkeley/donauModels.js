import * as T from 'three';
import {sculpture,reliefFinish} from './artGeometry.js';

// Sculptural studies in World metres. See donauArt for artwork, artist,
// material and location sources. Relief and fine detail are interpretive.
// Each model remains local to its own loaded cell.
const tau=2*Math.PI;
const {cos,sin,PI}=Math;

const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const vec=p=>new T.Vector3(...p);

// One indexed mesh per work. A shared local frame keeps rotated details,
// ground contacts and the world collision shapes on the same axes.
export function donau({id,x,z,work},ground,{parent},store,offset){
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
    const dict={Z:'02 26 68',V:'07 72',H:'06 35 28',A:'60 02 28 35',D:'06 01 15 57 76',1:'31 17 68',2:'02 25 53 36 68',3:'02 28 86 45',9:'02 25 53 30 58 86',5:'20 03 35 58 86',7:'02 27',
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
  function mount(y,s,c,d,lift,brace){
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
      const ankle=p(.151*k,.682,.687);
      const fore=p(k*.158,.441+.083*k,.497+.097*k);
      limbAt(p(.119*k,.75,.382),ankle,.099,.049);
      limbAt(ankle,fore,.047,.025);
      for(let a of [back,fore])beam(a,add(a,[0,-.067*s,.017*s]),s*.045,d,s*.063,7);
      tube([p(k*.054,1.087,.847),p(k*.109,1.212,.676),p(k*.088,1.343,.624)],s*.012,d,false,4,6);
    }
    // The Eugen bronze bears on the tail as well as the hind hooves.
    // Karl has an open interval above the plinth, right to the tip.
    const tail=[p(0,.87,-.542),p(.019,.771,-.798),p(.063,.612,-.987),brace?[.083*s,y+.022*s,-.831*s]:p(.127,.577,-1.143)];
    for(let j=0;j<3;j++)beam(tail[j],tail[j+1],s*[.046,.079,.092][j],d,s*[.079,.092,brace?.053:.012][j],7);
    for(let j=0;j<4;j++)tube(tail.map((a,k)=>add(a,[.032*s*(j-1.5)*sin(k*.914),.03*s*sin(j*2.111)*sin(k),.072*s*cos(j*1.391)*sin(k*1.071)])),.02*s,c,false,5,8);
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
  function basin(t,w,d,y,r=.28,scallop=0,petals=4,c=tuff,n=48){
    frame(0,0,t);
    const at=(u,b,Y)=>{const a=u*tau,l=1+scallop*cos(petals*a);return [sin(a)*(w*l-b),Y,cos(a)*(d*l-b)]};
    const levels=[[-.196,.038],[.1*y,0],[.24*y,.044],[y-.085,.044],[y,0],[y+.085,r*.32],[y+.087,r-.024],[y-.009,r],[y-.133,r]];
    for(let i=1;i<levels.length;i++)grid(n,1,(u,v)=>{const [h,a]=levels[i-1+v];return at(u,a,h)},i===3?wash:c);
    grid(n,1,(u,v)=>v?at(u,r-.031,y-.121):[0,y-.121,0],pool);
    for(let i=0;i<2;i++)grid(n,1,(u,v)=>at(u,r+.092+.183*i+v*.034,y-.114),'#84bcac');
    // Keep the pavement clear all the way around the circular Bayer rim.
    if(w===d&&!scallop)return post(0,0,w,y+.08);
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
    beam(hip,knee,r,c,.612*r,11);
    oval(...knee,r*.659,r*.692,r*.68,c,0,0,9);
    beam(knee,mix(knee,ankle,.382),.613*r,c,.652*r,10);
    beam(mix(knee,ankle,.365),ankle,.651*r,c,.339*r,10);
    beam(ankle,add(foot,[0,.192*r,0]),r*.347,c,.303*r,9);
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


  const steel='#a4afb0',aluminium='#c9d2d5',cool='#657782',charcoal='#303941',pale='#edece1',gilt='#e7bd59';
  const turn=(t,a,b,u=0)=>frame(a*cos(t)+b*sin(t),b*cos(t)-a*sin(t),t+u);
  const gold='#daa140',honey='#ab742a';
  // Double-curved cast bands. Each station specifies the half-width and
  // the roll of the ribbon separately from its three-dimensional path.
  function ribbon(rows,c,d,n=49){
    const pts=rows.map(([x,h,z])=>new T.Vector3(x,h,z));
    const curve=new T.CatmullRomCurve3(pts,true),bins=curve.computeFrenetFrames(n,true);
    const edge=(u,v,b)=>{
      const a=u*rows.length,j=Math.floor(a)%rows.length,f=a%1,k=Math.round(n*u);
      const [,,,r,t]=mix(rows[j],rows[(j+1)%rows.length],f);
      return curve.getPoint(u).addScaledVector(bins.normals[k],r*(v*cos(t)-.186*b*sin(t)))
        .addScaledVector(bins.binormals[k],r*(v*sin(t)+.186*b*cos(t))).toArray();
    };
    for(let k of sides){
      grid(n,4,(u,v)=>edge(u,2*v-1,k*(1+.37*sin(v*PI))),k===1?c:steel);
      grid(n,1,(u,v)=>edge(u,k,2*v-1),d);
    }
  }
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
  function lyre(a,h,b,s,c){
    for(let k of sides)tube([[a,h,b],[a+.36*s*k,h+.19*s,b],[a+.27*s*k,h+.677*s,b],[a+.4*s*k,h+s,b]],s*.064,c,false,5,7);
    bar([a-.338*s,h+.802*s,b],[a+.338*s,h+.802*s,b],.068*s,.059*s,c);
    for(let j=-2;j<3;j++)bar([a+j*.069*s,h+.058*s,b],[a+j*.096*s,h+.8*s,b],.009*s,.018*s,c);
  }
  function folds(p,w,h,d,c,shade,n){
    const [a,y,b]=p;
    profiles([[y,w,d,a,b],[y+.273*h,w*.94,d*.982,a,b],[y+.689*h,w*.731,d*.79,a,b-.082*d],[y+h,w*.55,d*.624,a,b-.112*d]],c,27,.055);
    for(let i=0;i<n;i++){
      const u=(i/(n-1)-.5)*2.6,x=sin(u)*w,z=cos(u)*d;
      chip([a+x,y+.005,b+z],[a+.579*x,y+.862*h,b+z*.633-.083*d],w*.055,i%4===2?shade:c,w*.014);
    }
  }
  // The gold crown of a Trinity column. The globe and winged dove
  // sit on its axis. The cross tilts out over the edge of the cloud.
  function trinity(y,s){
    const p=(a,h,z)=>[s*a,y+s*h,s*z];
    oval(...p(0,.284,.238),.301*s,.297*s,.301*s,gold,0,0,11);
    for(let k of sides){
      const at=(x,h,z)=>p(k*x,h,z);
      const r=at(.474,.86,.053);
      head(...r,s*.307,gilt,honey,honey);
      facet(add(r,[0,-s*.094,s*.063]),s*.093,s*.144,s*.089,gold);
      chip(at(.457,.824,.037),at(.532,.262,.071),s*.134,gold,.244*s);
      for(let i=0;i<5;i++)chip(at(.421+i*.046,.491,.115),at(.239+i*.096,.039,.458),.076*s,i%2?gold:gilt,.045*s);
      chip(at(.606,.728,.057),at(.857,.492,.309),.091*s,gilt,.066*s);
      chip(at(.857,.492,.309),at(.898,.734,.419),.062*s,gilt,.044*s);
      chip(at(.392,.709,.051),at(.175,.563,.226),s*.071,gilt,s*.054);
      if(k<0){
        bar(at(.826,.106,.316),at(1.107,1.521,.446),.069*s,.071*s,gold);
        bar(at(.717,1.274,.405),at(1.33,1.147,.426),.062*s,.066*s,gilt);
      }else beam(at(.871,.417,.386),at(.958,1.026,.41),.029*s,gold,.02*s,6);
      chip(at(.015,1.266,.039),at(.313,1.391,.035),s*.097,pale,.023*s);
    }
    facet(p(0,1.278,.051),.076*s,.151*s,.099*s,pale);
    around(23,(u,i)=>chip(p(.163*sin(u),1.241+.163*cos(u),-.088),p(.503*sin(u),1.241+(.508+.114*(i%2))*cos(u),-.144),.043*s,gilt,.006*s));
  }
  function cloud(y,r,d,s,c,n=10){
    around(n,(u,i)=>{
      const q=s*(.71+.37*random());
      oval(r*sin(u),y+.25*s*sin(5*u),d*cos(u),q,q*(.652+random()*.359),q*.932,i%4===1?cream:c,0,0,6);
    });
  }
  // Quadrants taken from the two different Viennese fountain surveys.
  // Every edge gets an offset coping, a water line and a recessed face.
  function mappedPool(t,quadrant,h){
    frame(0,0,t);
    const points=[];
    for(let k of [1,-1]){
      for(let [a,b] of quadrant.slice(1))points.push([a*k,b*k]);
      for(let [a,b] of quadrant.slice(0,-1).reverse())points.push([a*k,-b*k]);
    }
    const rows=[[-.122,0],[.169,0],[.271,.293],[h-.076,.328],[h,.237],[h+.027,.71],[h-.108,.757],[h-.103,.816]];
    for(let j=0;j<points.length;j++){
      const place=(z,i)=>{
        const [a,b]=points[(j+z)%points.length],q=rows[i][1],m=1-q/Math.hypot(a,b);
        return [m*a,rows[i][0],m*b];
      };
      for(let i=1;i<rows.length;i++)face([place(0,i-1),place(1,i-1),place(1,i),place(0,i)],[0,slate,grey,aged,tuff,cream,grey,jet][i]);
      face([place(0,7),place(1,7),[0,h-.103,0]],pool);
    }
  }
  switch(id){

    case 'donau-566217414':{
      const t=-1.123;
      frame(0,0,t);
      around(3,u=>{
        side(t,u);
        const p=[0,-.071,2.946],m=[0,2.716,1.737];
        bar(p,m,.246,.224,black);
        bar(m,[0,.376,.714],.184,.173,charcoal);
        bar(p,[0,.272,.698],.211,.215,black);
        block(0,.089,2.771,.574,.196,.618,iron);
        contact(0,2.472,.4,1.211,2.471);
      });
      frame(0,0,t);
      const r=2.51,y=4.503;
      // Soft baked warm reflections on the gilt surface.
      const first=rgb.length;
      oval(0,y,0,r,r,r,'#e4a435',0,0,48);
      for(let i=first;i<rgb.length;i+=3){
        const h=(vertices[i+1]-y)/r,b=vertices[i]/r;
        const valley=.42+.212*cos(11*b+6*h);
        const v=h>-.165?.966+.201*h:h>-.41?valley:.618-.211*h;
        const sun=Math.exp(-19*((b+.5)**2+(h-.402)**2));
        rgb[i]=rgb[i]*v+sun*.222;
        rgb[i+1]=rgb[i+1]*v+.212*sun;
        rgb[i+2]=rgb[i+2]*v+.129*sun;
      }
      post(0,0,1.866,5.991);
      const cloth='#24282d',skin='#bd805a',hair='#38291e';
      for(let k of sides){
        trousers([.116*k,8.032,.021],[.133*k,7.613,-.023],[.165*k,7.12,.027],.116,cloth,black);
        limb([.248*k,8.618,.026],[.306*k,8.301,.017],[.309*k,8.026,.039],.086,pale,.651);
        hand([.309*k,7.944,.053],.246,k,skin,false);
        chip([k*.091,8.786,.097],[k*.151,8.578,.143],.052,cream,.018);
      }
      profiles([[7.975,.229,.155],[8.381,.214,.138],[8.626,.282,.151],[8.718,.112,.086]],pale,16,.019);
      for(let j=0;j<5;j++)facet([0,8.147+.111*j,.149],.009,.009,.008,shade);
      portrait([0,8.863,.029],.253,skin,darkBronze,.407);
      swept([0,8.865,.029],.268,hair);
      break;
    }
    case 'donau-4145021207':{
      const t=.766;
      const rows=[[-2.055,.07,1.58,-.112,.205,'#44804a'],[-1.026,-.072,1.775,.093,.222,'#477b37'],[.047,.075,1.405,-.109,.231,'#377537'],[1.079,.03,1.8,.065,.215,'#4b873c'],[2.039,-.038,1.631,.16,.221,'#37663d']];
      for(let i=0;i<rows.length;i++){
        const [x,z,H,lean,w,c]=rows[i];
        turn(t,x,z,i*.509);
        const at=(u,v)=>{
          const a=u*tau,r=w*(.978+.06*sin(5*a+v*4)+.034*cos(a*3+i)+.055*sin(9*v+i))*(1-v**12)**.555;
          return [r*sin(a)+lean*v*v+.039*sin(v*5+i),v*H,r*cos(a)+.043*sin(v*6+i)];
        };
        grid(18,21,at,c);
        for(let j=0;j<64;j++){
          const [a,b,d]=at(.57+j*.381966,.082+random()*.863),r=.009+.012*random();
          facet([a,b,d],r,r*.837,r,j%3?'#39733a':'#789d4c');
        }
        const a=at(0,.99995);
        chip(a,add(a,[.021,.017,.019]),.029,'#6c813b',.021);
        disk(0,0,-.138,.154,w*.945,c,w,14);
        // Local enclosing circles fitted to each leaning bronze, including its raised dots.
        const [u,v,r]=[[-.036,-.004,.294],[.022,-.001,.286],[-.015,-.005,.315],[.019,-.007,.288],[.055,-.004,.316]][i];
        post(u,v,r,H);
      }
      break;
    }
    case 'donau-2112494570':{
      const t=-.686;
      frame(0,0,t);
      // Section centres migrate through the height. The lips and brow of
      // each profile are revealed in the changing edges of the bronze.
      const rings=[
        [0,0,.01,1.283,1.058,.3],[.267,-.149,0,1.571,1.197,.319],
        [.568,-.337,.091,1.374,1.392,.86],[.886,.118,.147,1.513,1.461,.98],
        [1.239,.153,.351,1.485,1.288,1.474],[1.561,.184,.231,1.099,1.582,1.651],
        [1.737,.293,.192,1.653,1.356,1.735],[1.936,.026,.025,1.51,1.529,1.852],
        [2.056,-.211,-.118,1.526,1.491,2.112],[2.398,-.428,-.299,1.339,1.607,2.469],
        [2.687,-.318,-.491,1.765,1.528,2.88],[2.889,.013,-.339,1.481,1.646,3.139],
        [3.119,.303,-.155,1.733,1.579,3.546],[3.283,.408,.037,1.441,1.226,3.825],
        [3.409,.485,.218,1.667,1.141,3.985],[3.591,.266,.229,1.498,1.273,4.185],
        [3.987,.095,.231,1.612,1.135,4.664],[4.423,-.135,.18,1.384,1.232,4.985],
        [4.683,-.213,-.043,1.079,.894,5.139],[4.914,-.324,-.152,.712,.644,5.403],
        [4.999,-.375,-.156,.047,.081,5.671]];
      const at=(u,v)=>{
        const j=Math.min(19,Math.floor(v*20)),[y,a,b,w,d,s]=mix(rings[j],rings[j+1],v*20-j),t=tau*u;
        const wave=1+.119*cos(3*t+s)+.097*sin(2*t-1.7*s);
        return [a+w*sin(t)*wave,y+.128*sin(2*t+.86*s)*sin(PI*v),b+d*cos(t)*wave];
      };
      const start=rgb.length;
      grid(40,40,at,'#7e6f50');
      for(let i=start;i<rgb.length;i+=3){
        const h=vertices[i+1],s=.958+.13*cos(6*h+vertices[i]*2)+.089*sin(2*h);
        rgb[i]*=s;rgb[i+1]*=s;rgb[i+2]*=s+.155;
      }
      face(path(32,u=>at(u,1)),'#796444');
      post(0,0,1.61,4.661);
      // Follow the narrowing bronze crown above the broad body.
      post(-.324,-.152,.55,4.955,4.661);
      post(-.375,-.156,.08,4.999,4.955);
      break;
    }
    case 'donau-1849526053':{
      const t=-.719;
      // Keep each chair level while its legs follow the sloping riverbank.
      function leg(x,z,w,d,top){
        const foot=grade(x,z)-.06;
        block(x,(top+foot)/2,z,w,top-foot,d,steel);
      }
      frame(0,0,t);
      for(let k of sides)for(let j of sides){
        const z=k*.548,x=j*.549;
        leg(x,z,.105,.105,12.4275);
        block(x,12.375,0,.099,.107,1.173,aluminium);
        contact(x,z,.113,.113,12.384);
        if(k<0)block(x,13.623,z,.106,2.754,.106,steel);
      }
      for(let k of sides)block(0,12.363,.55*k,1.164,.112,.107,steel);
      block(0,14.94,-.553,1.194,.119,.104,steel);
      for(let k of sides)for(let j=0;j<4;j++){
        turn(t,k*(1.223+j%2*.998),j<2?-.692:.681);
        const y=grade(0,0);
        block(0,y+.482,0,.491,.048,.475,aluminium);
        block(0,y+.862,-.226,.497,.288,.036,steel);
        for(let a of sides){
          leg(a*.214,-.224,.039,.04,y+.9965);
          leg(a*.214,.221,.04,.041,y+.4765);
        }
        contact(0,0,.491,.475,y+.506);
        contact(0,-.226,.497,.036,y+1.006,0,y+.718);
      }
      break;
    }
    case 'donau-13050464408':{
      const t=-1.988;
      frame(0,0,t);
      for(let j=0;j<12;j++){
        const y=j*.076-.018,r=2.442-.084*j;
        disk(0,0,y,.093,2.448-.084*j,j%2?'#7e8182':'#999e9c',r,36);
        post(0,0,r,y+.093);
      }
      ribbon([[-1.11,.941,.421,.246,0],[-1.337,2.296,.216,.257,.455],[-.695,3.479,-.424,.321,.935],[.541,5.212,-.136,.226,1.493],[1.133,5.149,.28,.221,1.894],[1.164,4.154,.432,.188,2.478],[-.213,2.721,.695,.315,2.946],[-.654,1.393,.526,.288,3.104]],aluminium,cool);
      ribbon([[.824,.911,.54,.247,.286],[.114,1.873,.088,.353,.646],[-1.052,3.552,.183,.257,1.253],[-1.519,4.765,-.365,.194,1.527],[-.873,4.959,-.628,.201,1.941],[.123,3.659,-.909,.219,2.063],[.994,1.817,-.017,.293,2.697]],steel,cool);
      ribbon([[-.519,.936,-.782,.183,.563],[.046,1.885,-1.325,.193,.852],[.74,3.659,-1.391,.291,1.231],[1.542,4.135,-.036,.251,1.451],[.917,3.579,1.175,.316,1.949],[-.617,2.473,1.36,.25,2.491],[-1.007,1.452,.272,.261,3.09]],aluminium,grey);
      break;
    }
    case 'donau-1173117586':{
      const t=.654,crete='#7c8a92',letter='#3d515f';
      frame(0,0,t);
      // Three broad steps taper in from the recorded outline. Each pair
      // of trapezoids has a real angled return into the waist.
      for(let i=0;i<3;i++){
        const w=4.358-i*.546,d=5.041-i*.552,r=2.431-.529*i;
        for(let k of sides){
          const h=.55*i-.069,v=h+.619,c=i===0?cool:i===1?crete:'#8697a0';
          const rows=[[0,r],[1.381,3.321-.476*i],[1.427,w],[d,w]];
          for(let j=1;j<rows.length;j++){
            const [a,m]=rows[j-1],[b,n]=rows[j];
            plate([[-m,h,a*k],[m,h,a*k],[n,h,b*k],[-n,h,b*k]],[0,v-h,0],c,steel);
            contact(0,(a+b)*k/2,(m+n),b-a,v);
          }
        }
      }
      const word=(w,x,z,t,h)=>{
        const glyphs={A:'60 02 28 35',L:'06 68',O:'60 02 28 86',N:'60 08 82',E:'20 06 68 34'};
        for(let j=0;j<w.length;j++){
          const p=n=>{
            const a=(j-(w.length-1)*.5)*h*.869+(n%3-1)*h*.304,b=(Math.floor(n/3)-1)*h*.503;
            return [x+a*cos(t)-b*sin(t),1.662,z+a*sin(t)+b*cos(t)];
          };
          for(let pair of glyphs[w[j]].split(' '))bar(p(+pair[0]),p(+pair[1]),.017*h+.008,.039,letter);
        }
      };
      word('ALONE',0,0,0,.283);
      for(let j=1;j<=4;j++)for(let k of sides)for(let l of sides)word('ALL',l*j*.622,k*j*.857,k*l*.921,.325);
      break;
    }

    case 'donau-332340413':{
      const t=-.558,c='#c2beb2',shadow='#847f77';
      frame(0,0,t);
      slab(0,0,10.43,7.5,.165,grey);contact(0,0,10,7,3.8);
      pedestal([[.165,10,7,.146,c],[.311,9.88,6.88,3.323,shadow],[3.634,10,7,.166,c]]);
      for(let j=0;j<4;j++){
        side(t,j*PI/2,j%2?5:3.5);
        const w=j%2?7:10;
        for(let k of sides)block(k*(w/2-.065),1.971,-.043,.13,3.36,.119,marble);
        for(let r=0;r<8;r++){
          const y=.321+r*.413;
          block(0,y,-.031,w-.217,.048,.115,c);
          // Cast fore-edges in shallow relief. The vertical reveals are
          // open cuts between groups, not text painted onto a flat box.
          const n=Math.floor(w*13.4),u=(w-.268)/n;
          for(let m=0;m<n;m++){
            const a=(m+.5)*u-w/2+.134;
            if(j===1&&Math.abs(a)<1.17&&r<7)continue;
            const b=-.024+.022*random();
            const h=y+.345+random()*.04;
            face([[a-u*.44,y+.027,b],[a+u*.44,y+.027,b],[a+u*.44,h,b],[a-u*.44,h,b]],m%5===0?'#d2cbbf':m%3===0?'#beb9af':c);
          }
        }
        for(let m=-4;m<5;m++)for(let k=0;k<7;k++){
          const a=.097*w*m+.033*(k-3);
          face([[a-.013,.169,.106],[a+.013,.169,.106],[a+.013,.169,.17],[a-.013,.169,.17]],shadow);
        }
        if(j===1){
          block(0,1.693,.001,2.35,2.993,.11,c);
          for(let k of sides){
            block(k*.509,1.637,.061,.996,2.725,.077,'#b1ab9f');
            for(let [h,d] of [[.822,.73],[2.125,1.479]]){
              block(k*.509,h,.097,.807,d,.046,c);
              block(k*.509,h,.118,.745,d-.059,.046,shade);
            }
            block(k*1.095,1.677,.084,.14,2.85,.163,marble);
            oval(.094*k,1.457,.102,.042,.051,.021,shadow,0,0,6);
          }
          block(0,3.084,.082,2.409,.163,.158,marble);
        }
      }
      break;
    }
    case 'donau-293489784':{
      frame(0,0,-.871);
      slab(0,0,4.61,3.42,.165,slate);
      pedestal([[.165,4.19,3.04,.157,grey],[.322,3.38,2.54,.282,white],[.604,3.12,2.333,1.174,marble],[1.778,3.43,2.512,.225,white],[2.003,2.421,1.864,.157,shade]]);
      contact(0,0,3.38,2.54,2);contact(0,0,1.841,1.83,7.5);
      stone(2.16,2.2,1.705,2.246,marble,.169);
      stone(4.406,2.023,1.531,.194,white,.099);
      glyphs('MOZART',0,3.462,.775,.176,grey);
      block(0,1.184,1.183,2.763,.947,.067,shade);
      for(let i=-3;i<4;i++)putto(i*.361,.784,1.228,.662+.119*cos(i*2),marble,aged,i<0?-1:1);
      for(let k of sides){
        putto(1.321*k,2.021,.889,.957,white,tuff,k);
        putto(1.441*k,2.031,-.226,.875,cream,aged,-k);
      }
      wreath(.006,2.526,.853,.289,white);lyre(-.403,2.11,1.012,.483,white);
      block(.543,2.227,.978,.498,.038,.411,white,0,.165,.422);
      const c=white;
      for(let k of sides)trousers([.186*k,5.967,0],[.194*k,5.33,.107-.084*k],[.251*k,4.734,-.116*k],.159,c,tuff);
      coat([0,4.581,0],2.94,c,tuff,.336,-.031);
      for(let k of sides)bar([k*.228,6.831,.095],[k*.054,6.29,.25],.074,.061,marble);
      portrait([.004,7.263,-.045],.385,c,aged,.417);
      swept([0,7.264,-.049],.398,marble);curls([0,7.215,-.057],.443,marble,8);
      limb([-.283,6.772,-.008],[-.594,6.351,.27],[-.674,6.592,.568],.14,c);hand([-.674,6.609,.59],.267,-1,c);
      limb([.288,6.793,-.01],[.566,6.282,-.191],[.669,6.101,.171],.138,c);
      disk(.756,.092,4.603,.211,.224,tuff,.112);disk(.756,.092,4.814,1.177,.08,marble,.061);
      block(.73,6.016,.116,.604,.058,.503,tuff,0,-.062,.313);
      block(.731,6.056,.115,.48,.036,.448,white,0,-.065,.313);
      break;
    }
    case 'donau-262932599':{
      frame(0,0,-1.14);
      slab(0,-.41,6.793,2.752,.222,shade);
      slab(0,1.103,3.28,1.364,.164,marble);
      block(0,.427,-.406,6.496,.41,2.237,cream);
      contact(0,-.406,6.496,2.237,.632);
      for(let k of sides){
        block(2.581*k,1.655,-.844,1.131,2.213,1.411,marble);
        contact(2.58*k,-.844,1.13,1.424,4.4);
      }
      const arc=(a,r,z)=>[r*cos(a),2.821+r*sin(a),z];
      for(let i=0;i<36;i++){
        const u=PI*i/36,v=u+PI/36;
        plate([arc(u,2.021,-1.473),arc(v,2.021,-1.473),arc(v,3.311,-1.473),arc(u,3.311,-1.473)],[0,0,1.384],marble,i%4?cream:shade);
        for(let j=0;j<3;j++){
          const r=2.214+j*.418,a=u+.015*cos(i*2);
          chip(arc(a,r,-.042),arc(a+.147,r+.237,-.008),.204,j===1?tuff:white,.019);
        }
      }
      for(let k of sides){
        for(let j=0;j<3;j++){
          const a=(k<0?PI:0)+k*(.253*j-.081);
          const [x,h,z]=arc(a,2.72,.061);
          putto(x,h-1.334,z,1.117,white,tuff,k);
        }
        folds([2.793*k,.623,.011],.391,1.42,.274,cream,tuff,5);
        for(let j=0;j<4;j++)chip([2.281*k,1.38,.145],[k*(1.943-.222*j),3.477+.324*j,.049],.111,white,.027);
      }
      around(8,a=>chip([.112*sin(a),5.993+.074*cos(a),.013],[.483*sin(a),5.998+.521*cos(a),.064],.104,white,.034));
      pedestal([[.619,2.209,1.713,.21,white],[.829,1.837,1.566,1.211,marble],[2.04,1.953,1.737,.146,white]]);
      glyphs('JOHANN',0,1.62,.789,.123,honey);glyphs('STRAUSS',0,1.37,.789,.137,honey);
      contact(0,0,1.938,1.711,4.95);
      const c=gilt,d=honey;
      trousers([-.173,3.472,0],[-.176,2.91,-.047],[-.235,2.309,-.193],.133,c,gold);
      trousers([.151,3.457,.041],[.227,2.893,.247],[.347,2.31,.293],.146,c,gold);
      coat([0,2.17,0],2.733,c,d,.369,.035);
      plate([[-.275,3.98,-.121],[.272,3.991,-.127],[.367,3.006,-.265],[-.246,2.905,-.521]],[0,0,-.056],gold,d);
      portrait([.064,4.633,.129],.35,c,d);swept([.076,4.639,.126],.394,gold);curls([.056,4.633,.084],.417,gold,8);
      for(let k of sides)chip([.055,4.555,.273],[.14*k+.056,4.508,.275],.023,honey,.007);
      limb([-.287,4.196,.083],[-.639,3.929,.302],[-.376,4.204,.547],.126,gold);
      limb([.267,4.209,.1],[.426,3.908,.44],[.723,4.364,.391],.124,c);
      for(let [a,r] of [[.171,.16],[.401,.129]])oval(a,4.401,.367,r,.066,r*.924,gold,0,0,13);
      bar([.252,4.47,.372],[.942,4.415,.412],.059,.073,d);
      oval(.956,4.415,.412,.074,.047,.054,gilt);
      for(let j=-1;j<2;j++)bar([.067,4.493,.372+j*.021],[.893,4.453,.421+j*.011],.007,.011,gilt);
      bar([-.391,4.177,.561],[.759,4.782,.251],.027,.022,gold);
      bar([-.389,4.143,.561],[.753,4.742,.251],.014,.011,d);
      break;
    }

    case 'donau-526684627':{
      frame(0,0,.923);
      slab(0,0,6.168,3.514,.198,ash);
      pedestal([[.198,5.871,3.121,.205,aged],[.403,5.39,2.84,.263,slate],[.666,5.079,2.48,.917,grey],[1.583,5.298,2.621,.175,slate],[1.758,2.773,2.244,.224,ash],[1.982,2.566,2.139,2.146,grey],[4.128,2.826,2.286,.195,slate],[4.323,2.914,2.424,.181,ash]]);
      contact(0,0,5.871,3.121,.403);
      contact(0,0,5.418,2.84,2.003);contact(0,.166,2.816,2.482,7.48);
      glyphs('BEETHOVEN',0,3.521,1.083,.185,brass);
      const c=patina,d=iron;
      block(0,5.242,-.396,1.522,1.471,1.334,c);
      block(0,5.967,-.947,1.519,1.163,.421,d);
      for(let k of sides){
        trousers([.352*k,5.59,-.193],[.397*k,5.616,.654],[.398*k,4.649,.654+.183*k],.241,c,d);
        limb([.451*k,6.538,-.201],[.779*k,5.984,-.072],[.476*k,5.949,.738],.189,c);
        hand([.46*k,5.965,.761],.289,k,c,false);
      }
      coat([0,3.63,-.151],3.88,c,d,.409,-.023);
      portrait([-.074,7.107,-.109],.496,c,d,.432);swept([-.074,7.157,-.109],.502,verdigris);
      for(let i=0;i<11;i++)facet([-.078+.247*sin(i*2.38),7.188+.126*cos(i*2.38),-.168+.118*sin(i*3.2)],.113,.169,.101,verdigris);
      for(let j=-2;j<=2;j++)putto(j*.48,1.755,1.22,.796+.055*sin(j),patina,iron,j<0?-1:1);
      const k=torso([-1.981,2.157,.165],.333,c,d,.5,-.361,[[-1.35,1.781,.847,-1.932,.481,.531],[1.11,1.196,.804,.794,.244,.382]],false);
      for(let j of sides){
        chip(k(.436*j,0,0),k(.786*j,.132,1.178),.139,c,.081);
        chip(k(.786*j,.132,1.178),k(.709*j,-1.027,1.447),.095,c,.058);
      }
      for(let j=0;j<7;j++)hoop(-2.624,2.314-.086*j,.353,.066,.017,iron,0,j%2*.985,9);
      folds([2.031,1.754,.111],.445,1.115,.393,c,verdigris,9);
      torso([2.021,2.519,.109],.36,c,d,-.154,-.085,[[-1.069,2.776,.068,-1.422,3.749,.355],[1.34,1.443,.031,1.249,.234,.169]],false);
      wreath(1.574,4.203,.276,.324,verdigris,16);
      for(let k of sides)for(let i=0;i<8;i++)chip([2.035+.178*k,2.978+.061*i,-.061],[2.087+k*(.464+.052*i),3.256+i*.149,-.411],.164,i%2?c:verdigris,.028);
      break;
    }

    case 'donau-932339349':{
      frame(0,0,-2.371);
      // Ruled steel faces share a moving spine. The trough at the foot
      // links three tall lobes and turns back in a low horizontal wave.
      const wave=(a,b,m,h,k,t)=>{
        const f=(u,v,e)=>{
          const th=t+u*6.81,roll=sin(th+.49)*.41;
          const w=m*(.77+.184*cos(th)+.069*sin(th*1.5));
          return [a+.464*sin(th)+v*w*cos(roll)-e*sin(roll),-.085+(h-.203)*u+.22*v*sin(th)+e*.203,b+k*.561*cos(th)+v*w*sin(roll)+e*cos(roll)];
        };
        for(let j of sides){
          grid(39,3,(u,v)=>f(u,2*v-1,.154*j),j>0?steel:cool);
          grid(39,1,(u,v)=>f(u,j,(2*v-1)*.154),j>0?aluminium:cool);
          grid(39,1,(u,v)=>f(u,j*(.923+.076*v),.157),aluminium);
          grid(3,1,(u,v)=>f((j+1)/2,2*u-1,(2*v-1)*.154),aluminium);
        }
        contact(a,b,m*1.8,1.33,h);
      };
      wave(-1.648,.04,.909,4.37,1,-.828);
      wave(-.041,-.192,1.124,4.967,-1,.489);
      wave(1.736,.081,.918,4.66,1,1.816);
      const sill=(u,v,y)=>[(u-.5)*6.201,.447+.297*sin(u*8-v*.714)+y,.792+v*.705+.309*sin(u*10)];
      for(let k of sides){
        grid(31,5,(u,v)=>sill(u,2*v-1,.167*k),k>0?aluminium:cool);
        grid(31,1,(u,v)=>sill(u,k,.334*v-.167),steel);
        grid(7,1,(u,v)=>sill((k+1)/2,2*u-1,.334*v-.167),cool);
      }
      contact(0,.866,6.15,1.34,.774);
      break;
    }
    case 'donau-932339374':{
      const t=-2.843;
      // Five interlocking prisms. Each of the folded edges catches a
      // separate highlight and turns into a deep, dark return below.
      for(let j=0;j<5;j++){
        const a=(j-2)*1.018,b=.38*cos(j*1.238),u=(j-2)*.157,h=3.77-.306*j;
        turn(t,a,b,u);
        const p=(x,y,z)=>[x,y+.084*x,z-.249*y];
        const r=(y,w,d)=>[[w,d],[-w,d],[-w,-d],[w,-d]].map(([x,z])=>p(x,y,z));
        const w=.92,d=1.806;
        loft([r(-.213,w,d),r(h-.081,w,d),r(h,w-.073,d-.074)],pale,[j%2?steel:aluminium,cool,'#9ba6aa','#78888d']);
        for(let k of sides){
          bar(p(k*w,.028,d),p(k*w,h-.069,d),.033,.066,white);
          bar(p(k*w,h-.089,d),p(k*w,h-.089,-d),.071,.022,aluminium);
          bar(p(w*k,.112,-d),p(w*k,.112,d),.047,.148,cool);
        }
        bar(p(-w,h-.09,d+.007),p(w,h-.09,d+.007),.034,.038,white);
        contact(0,-.094,2*w,2*d,h);
      }
      break;
    }
    case 'donau-350853186':{
      basin(0,3.456,3.456,.324,.238,0,4,grey);
      const pipe=(a,b,r,h,v)=>{
        disk(a,b,.116,h-.147,r,steel,r,17);
        disk(a,b,h-.069,.064,r+.018,aluminium,r+.018,19);
        disk(a,b,h-.008,.012,r-.027,pool,r-.027,19);
        for(let i=0;i<4;i++){
          const u=v+.873*i;
          grid(2,4,(q,s)=>{
            const t=u+q*(i===1?.441:.194);
            const z=r+.01+.018*s+.018*sin(s*PI);
            return [a+sin(t)*z,.205+(h-.205)*s,b+cos(t)*z];
          },i===1?jet:'#8ab3bc');
        }
        grid(16,1,(u,q)=>[a+(r+.023+q*.066)*sin(tau*u),.216,b+(r+.023+q*.066)*cos(tau*u)],jet);
        post(a,b,r,h);
      };
      pipe(0,0,.446,2.81,1.27);
      for(let k of sides)for(let j=1;j<9;j++){
        const u=.206+k*(j<4?.49+(j-1)*1.048:.293+(j-4)*.623);
        const a=j<4?.872+j*.099:1.642+(j-4)*.204;
        pipe(a*sin(u),a*cos(u),.385-.014*j,2.81*Math.pow(.913,j)-.031*(1+k),u);
      }
      break;
    }
    case 'donau-3629667402':{
      const line=u=>{
        const a=-2.461+tau*(19.67*u+.198*sin(4.17*u));
        const r=.347+.947*u+.05*sin(a*2.063+.716);
        return [sin(a)*r+.042*sin(u*21),.035+3.271*u+.049*sin(a*1.083)*u,r*cos(a)+.068*sin(12.72*u)];
      };
      tube(path(420,u=>line(420*u/419)),.038,cool,false,6,444);
      // Walking checks the lowest post. Include the wire flare at torso height.
      for(let j=0;j<3;j++)post(0,0,[.90,.942,1.272][j],1.115*(j+1),j?1.115*j:-Infinity);
      break;
    }
    case 'donau-142974788':{
      const t=-.273;
      frame(0,0,t);
      const poly=(n,y,r)=>path(n,u=>radial(tau*u,r,y));
      for(let [y,r,h,c] of [[-.157,2.828,.392,slate],[.235,2.581,.18,shade],[.415,2.38,.193,cream],[.608,2.242,.927,marble],[1.535,2.344,.188,white]])prism(poly(6,y,r),poly(6,y+h,r),c);
      post(0,0,2.612,1.83);post(0,0,1.633,5.343);post(0,0,.824,19.93);
      around(12,(a,i)=>{
        const b=radial(a,2.635,.966),c=radial(a+PI/6,2.635,.966);
        const [x,,z]=b;
        disk(x,z,.207,.721,.098,slate,.078,7);
        tube([b,add(mix(b,c,.5),[0,-.289,0]),c],.018,iron,false,4,6);
        if(i%2===0)putto(...radial(a,1.971,1.718),.717,white,aged,i%4?-1:1);
      });
      loft([poly(3,1.659,1.951),poly(3,2.054,1.969),poly(3,2.308,1.663),poly(3,4.166,1.284),poly(3,4.373,1.716)],marble);
      around(3,(u,j)=>{
        side(t,u);
        roundel(0,3.093,1.457,.428,slate,brass);
        hoop(0,4.195,1.183,.405,.119,white,0,PI/2,12);
        folds([0,4.334,1.246],.393,1.224,.356,white,tuff,4);
        crowd([0,4.378,1.189],1.791,marble,aged,[[-.083,.114],[.101,.036]],[[-.208,.602,.134,-.194,.501,.165],[.174,.631,.089,.213,.843,.037]],j===1);
        if(j===2)bar([.384,4.356,1.202],[.381,6.527,1.271],.061,.071,gold);
      });
      frame(0,0,t);
      profiles([[4.359,1.183,1.183],[5.148,.861,.861],[14.793,.42,.42],[16.556,.825,.825]],cream,12);
      for(let j=0;j<13;j++)cloud(5.573+.929*j,.808-j*.021,.843-j*.023,.511+.175*cos(j*1.347),white,6);
      for(let j=0;j<5;j++){side(t,2.47*j,1.049);putto(0,6.104+j*2.093,.007,.872,marble,tuff,j%2?1:-1)}
      frame(0,0,t);cloud(16.261,.991,.961,.79,marble,9);
      trinity(16.618,1.81);
      break;
    }

    case 'donau-102156741':{
      const t=.071,c=patina,d=iron;
      frame(0,0,t);
      for(let j=0;j<2;j++)trim(j*.152-.112,3.876-.157*j,4.067-.157*j,1.611,.175,grey);
      for(let j=0;j<8;j++){
        const v=j*PI/4,w=j%2===0?(j%4===0?4.01:3.86):4.038;
        side(t,v,w);
        const width=1.648;
        block(0,.852,0,width*2,.047,.074,d);
        block(0,.321,0,width*2,.052,.066,d);
        for(let m=-8;m<9;m++){
          const a=m*width/8.5,h=m%4===0?1.058:.909;
          block(a,.542,0,.031,h-.122,.032,c);
          facet([a,h,0],.046,.086,.041,d);
          if(m%3===0)chip([a,.156,-.311],[a+.033,.392,-.34],.091,m%2?'#88476a':'#9f5f7b',.135);
        }
      }
      frame(0,0,.041);post(0,0,4.046,1.076);
      pedestal([[.209,2.48,2.491,.213,marble],[.422,2.121,2.156,.136,shade],[.558,1.884,1.89,1.987,white],[2.545,1.985,1.995,.177,shade],[2.722,2.182,2.182,.173,pale],[2.895,1.652,1.66,.121,iron]]);
      contact(0,0,1.994,1.949,5.91);
      glyphs('MOZART',0,2.031,.951,.221,d);
      for(let j=0;j<4;j++){
        side(.041,j*PI/2,.954);
        block(0,1.212,0,1.511,.913,.049,c);
        lyre(0,.866,.053,.623,verdigris);
        for(let k of sides)putto(.481*k,.826,.047,.639,verdigris,d,k);
      }
      frame(0,0,.041);
      for(let k of sides)trousers([.213*k,4.419,0],[.191*k,3.839,.124+k*.128],[.212*k,3.134,.126*k],.139,c,d);
      coat([0,2.987,0],2.927,c,d,.345,-.018);
      folds([.353,3.077,-.187],.392,2.277,.26,c,d,10);
      for(let i=0;i<4;i++)tube([[-.328,5.181-i*.052,.159],[.092,4.941-i*.117,.239],[.413,5.159-i*.084,.233]],.043,verdigris,false,5,7);
      portrait([.003,5.687,.03],.377,c,d);swept([0,5.716,.035],.398,c);curls([0,5.658,-.063],.442,d,7);
      limb([-.288,5.216,-.032],[-.491,4.796,.047],[-.212,4.742,.38],.132,c);
      limb([.274,5.233,-.071],[.531,4.819,.166],[.257,4.578,.377],.137,c);
      plate([[.148,4.271,.315],[.511,4.346,.311],[.432,4.648,.465],[.118,4.613,.49]],[.009,.015,-.031],verdigris,d);
      chip([-.093,4.605,.447],[-.415,5.094,.431],.019,bronzeLight,.039);
      break;
    }
    case 'donau-155037925':{
      basin(0,12.818,12.913,.714,.487,0,4,shade,62);
      profiles([[.52,5.154,4.942],[1.375,4.512,4.417],[2.084,2.616,2.4],[3.327,2.143,2.203],[3.75,1.251,1.274]],aged,17,.114);
      around(16,(u,j)=>facet(radial(u,3.827,1.474),.937,1.026+.381*sin(5*u),1.063,j%2?shade:tuff));
      around(4,(u,j)=>{
        side(.367,u,3.019);
        seaHorse(0,1.392,0,2.781,marble,grey);
        waterJet([0,3.268,1.707],[0,.596,6.519],.567,.071);
        for(let i=0;i<5;i++)chip([.189*i-.496,1.141,.441],[.233*i-.537,2.218,-.555],.196,white,.034);
      });
      const bowl=(y,r)=>{
        profiles([[y,.209*r,.209*r],[y+.337,.493*r,.493*r],[y+.794,.88*r,.88*r],[y+.984,r,r],[y+1.19,.993*r,.993*r]],marble,32);
        disk(0,0,y+1.193,.027,r*.929,pool,r*.926,35);
        hoop(0,y+1.127,0,r,.114,cream,PI/2,0,24);
        around(17,u=>chip(radial(u,.315*r,y+.086),radial(u,.917*r,y+.894),.188,white,.115));
      };
      around(3,(u,j)=>{
        side(.297,u,1.179);
        const p=torso([0,4.753,.283],.575,marble,ash,.338,-.512,[[-1.489,2.916,.061,-1.346,4.283,-.64],[1.908,2.911,-.349,1.426,4.38,-.737]],false,false);
        for(let k of sides){
          chip(p(k*.327,0,0),p(k*.79,-1.241,.914),.267,cream,.199);
          chip(p(k*.79,-1.241,.914),p(k*.617,-2.294,.17),.213,cream,.116);
        }
      });
      frame();bowl(6.766,3);
      around(3,u=>{side(.51,u,.952);dolphin([0,7.846,0],2.445,cream,ash)});
      frame();bowl(10.378,2.5);
      profiles([[11.414,1.475,1.245],[11.91,.834,.796],[12.71,.314,.315]],marble,12,.098);
      torso([0,12.544,0],.49,white,aged,.292,-.421,[[-1.157,2.679,.562,.208,2.965,.557],[1.477,2.279,.482,.524,3.656,.644]],false);
      beam([.133,13.951,.11],[.471,14.946,.447],.098,marble,.266,11);
      for(let i=0;i<5;i++)oval(.291+.031*i,14.269+i*.119,.349,.247,.119,.226,cream,-.277,0,7);
      waterJet([.474,14.938,.476],[.741,11.606,1.376],2.141,.047);
      around(6,u=>{side(0,u,0);waterJet([0,11.563,2.558],[0,7.992,2.852],.286,.042);waterJet([0,7.959,3.097],[0,.59,5.733],.132,.059)});
      break;
    }
    case 'donau-748361873':{
      frame(0,0,PI);
      for(let i=0;i<3;i++)trim(-.104+.166*i,1.976-.148*i,1.951-.148*i,.354,.173,i===0?grey:shade);
      contact(0,0,3.536,3.536,.449);post(0,0,1.041,12.8);
      pedestal([[.395,2.391,2.393,.271,rose],[.666,2.13,2.153,.963,'#bd8572'],[1.629,2.23,2.16,.196,tuff]]);
      around(4,(u,j)=>{
        side(PI,u);
        slab(0,1.321,1,1.112,.717,rose);
        disk(0,1.375,.717,.621,.436,rose,.396,8);
        disk(0,1.375,1.338,.142,.541,marble,.473,8);
        folds([0,1.489,1.385],.312,1.203,.246,marble,tuff,6);
        crowd([0,1.494,1.383],1.923,white,shade,[[-.066,.098],[.081,.099]],[[-.154,.606,.138,-.084,.723,.144],[.152,.648,.049,.171,.759,.125]],j!==2);
        if(j===1||j===3){beam([.329,1.483,1.598],[.337,3.498,1.64],.031,gold);hoop(.339,3.565,1.639,.087,.026,gold,0,0,10)}
        roundel(0,2.455,.743,.401,rose,white);
        post(0,1.362,.449,3.398);
      });
      frame(0,0,PI);
      profiles([[1.725,.881,.881],[2.383,.788,.788],[2.965,.69,.69],[3.292,.825,.825],[3.611,.543,.543],[9.219,.367,.367],[9.615,.521,.521],[10.103,.699,.699]],'#ba7765',24);
      for(let [h,r] of [[3.438,.712],[3.566,.619],[9.24,.404],[10.061,.682]])hoop(0,h,0,r,.077,tuff,PI/2,0,19);
      around(11,a=>chip(radial(a,.408,9.37),radial(a,.815,10.087),.126,marble,.134));
      disk(0,0,10.017,.221,.817,white,.698,11);
      folds([0,10.222,.006],.544,1.899,.427,marble,aged,10);
      torso([0,10.936,.041],.393,white,shade,-.158,.131,[[-1.098,1.55,.349,-.057,2.079,.858],[.819,1.372,.286,.078,2.061,.923]],false);
      tube([[-.697,10.781,.301],[-.396,10.298,.346],[0,10.222,.538],[.351,10.311,.412],[.721,10.775,.296]],.068,gilt,false,6,16);
      around(12,u=>facet([-.067+.548*sin(u),12.121+.577*cos(u),-.033],.067,.094,.058,gilt));
      break;
    }
    case 'donau-1237886555':{
      frame(-1.02,1.022,0);
      // Three open bore widths measured between the eight OSM roof
      // sections. Piers and lintels have separate contacts for passage.
      for(let k of sides){
        for(let [a,w,h] of [[7.431,1.711,10.216],[3.104,3.032,10.216]]){
          slab(k*a,0,w,3.893,h,cream);
          for(let y of [.34,1.183,4.671,8.953,9.913])block(k*a,y,0,w+.119,.204,4.116,marble);
          for(let j of sides){
            const x=k*a,z=j*2.068;
            colonnette(x,z,.924,8.268,.476,marble,tuff);
            block(x,.499,z,1.348,.944,1.426,shade);
            for(let i=0;i<6;i++)block(x,1.719+i*1.126,z,.996,.107,1.009,cream);
          }
        }
        vault(5.61*k,4.711,.996,1.937,10.199,.309,marble,tuff);
        contact(k*5.61,0,1.98,3.881,10.226,0,5.429);
        roundel(5.59*k,7.311,1.983,.732,shade,white);
        roundel(5.59*k-.218,7.311,2.114,.475,marble,white);
        frame(-1.02,1.022,PI);roundel(-5.59*k,7.311,1.983,.737,shade,white);
        frame(-1.02,1.022,0);
      }
      vault(.124,6.314,1.707,1.943,10.244,.397,marble,shade,18);
      contact(.119,0,3.377,3.881,10.211,0,7.61);
      pedestal([[9.682,16.93,4.865,.697,marble],[10.379,17.14,5.326,.483,tuff],[10.862,16.35,4.416,2.398,cream],[13.26,16.898,4.969,.447,white],[13.707,7.913,4.228,1.537,cream],[15.244,8.235,4.795,.403,marble]]);
      contact(0,0,16.65,4.53,13.6,0,10.16);contact(0,0,7.924,4.355,19.82,0,13.6);
      for(let k of sides){
        frame(-1.02,1.022,k===1?0:PI);
        block(0,12.064,2.248,7.178,1.773,.177,marble);
        marks(0,12.06,2.371,5.663,1.172,6,ash);
        for(let j of sides){
          const a=j*5.845;
          block(a,12.103,2.217,3.821,1.759,.12,shade);
          for(let i=0;i<4;i++)putto(a-.998+.642*i,11.326,2.393,1.221,cream,aged,j);
          plate([[3.841*j,13.648,.12],[7.914*j,13.648,.12],[4.011*j,15.289,.12]],[0,0,-.51],tuff,cream);
          folds([j*2.459,15.584,.272],.729,1.588,.483,marble,tuff,7);
          crowd([j*2.455,15.548,.233],2.481,marble,grey,[[-.101,.07],[.083,.116]],[[-.153,.613,.129,-.237,.799,.124],[.15,.643,.122,.162,.906,.068]]);
        }
        if(k>0){
          // The side arches carry paired portraits on the wedding face.
          roundel(0,16.551,.358,1.527,shade,marble);
          roundel(-.394,16.622,.547,1.173,marble,white);
          wreath(0,16.569,.723,1.485,cream,21);
          for(let i=0;i<9;i++)chip([0,17.263,.288],[.859*cos(PI*i/8),17.362+.852*sin(PI*i/8),.33],.161,cream,.04);
        }else{
          roundel(0,16.795,.358,1.721,shade,marble);
          wreath(0,16.825,.539,1.623,cream,21);
          for(let j of sides)tube([[0,18.21,.43],[j*1.023,17.777,.604],[j*1.714,16.754,.564],[j*1.448,15.426,.476]],.134,tuff,false,6,10);
        }
      }
      frame(-1.02,1.022,0);
      profiles([[18.084,.389,.311],[18.736,1.215,.678],[19.076,.952,.64],[19.47,.231,.176]],marble,10);
      cross(19.397,.602);
      break;
    }
    case 'donau-4770830073':{
      const copper='#885a42',glint='#bb8160';
      frame(0,0,.258);
      disk(0,0,-.144,.261,1.289,slate);
      disk(0,0,.117,1.165,1.184,copper,1.183,42);
      post(0,0,1.196,1.356);post(0,0,.262,7);
      for(let y of [.145,.994,1.268])hoop(0,y,0,1.191,.024,glint,PI/2);
      around(4,(u,j)=>{
        side(.258,u,1.181);
        plate([[-.444,.213,.034],[.492,.221,.035],[.543,.843,.032],[.119,.724,.039],[-.147,.934,.033],[-.509,.758,.035]],[0,0,-.068],'#789293',aluminium);
        marks(0,.485,.05,.744,.174,2,cream);
      });
      frame(0,0,.258);
      around(35,(u,j)=>chip(radial(u,.976,1.218),radial(u,.999,1.358+.327*random()),.122,j%2?steel:'#86a9a3',.009));
      for(let i=-3;i<=3;i++){
        const n=Math.abs(i),r=n*.793,k=Math.sign(i);
        const p=u=>{const a=4.926*u+i*.823;return [.117*cos(a),1.231+3.029*u,.117*sin(a)]};
        const q=p(1),j=k||1;
        tube([...path(12,u=>p(u)),q,[q[0]+j*r*.541,4.609+.419*(3-n),q[2]],[k*r,5.764+.226*(3-n),.021],[k*r,6.842,0]],.066,i%2?glint:copper,false,7,25);
        disk(k*r,0,6.776,.224,.104,gold,.154,12);
      }
      break;
    }

    case 'donau-122261332':{
      const t=.017,c=patina,d=iron;
      frame(0,0,t);
      for(let j=0;j<4;j++)trim(-.137+.177*j,7.741-.463*j,7.757-.463*j,5.617-j*.303,.192,j%2?shade:grey);
      post(0,0,6.061,.678);
      trim(.552,3.775,3.775,1.139,.596,grey);
      trim(1.148,3.477,3.477,.879,.31,aged);
      trim(1.458,2.738,2.738,.921,.745,shade);
      pedestal([[2.203,4.104,4.109,.219,grey],[2.422,3.714,3.714,.275,patina],[2.697,2.881,2.881,1.141,iron],[3.838,3.003,3.003,.139,patina],[3.977,3.264,3.264,.237,verdigris],[4.214,2.198,2.198,.183,slate],[4.397,1.851,1.851,.111,iron]]);
      contact(0,0,6.672,6.672,1.441);post(0,0,2.086,4.22);post(0,0,.773,7.61);
      around(4,(u,j)=>{
        side(t,u);
        plaque(0,3.247,1.464,2.091,.848,d,brass,4);
        for(let k of sides){
          const a=k*1.38;
          bar([a,2.614,1.377],[a,3.941,1.377],.328,.306,c);
          facet([a,3.357,1.518],.156,.287,.177,verdigris);
        }
        side(t,u+PI/4);
        block(0,1.135,4.008,2.651,1.012,1.514,grey);contact(0,4.312,2.708,1.829,2.811);
        block(0,1.597,4.229,2.767,.211,1.477,aged);
        const k=j%2?1:-1;
        folds([.082,1.514,4.476],.664,.951,.436,c,d,6);
        for(let l of sides){
          chip([.171*l,2.072,4.323],[.277*l,1.978,4.967],.186,c,.136);
          chip([.277*l,1.977,4.959],[.238*l+.215*k,1.357,4.988],.124,c,.074);
          chip([.238*l+.215*k,1.357,4.988],[.238*l+.215*k,1.279,5.214],.08,c,.052);
          const x=.855*l;
          facet([x,1.344,4.872],.174,.207,.143,c);
          waterJet([x,1.297,4.977],[x,.905,5.736],.123,.027);
        }
        crowd([.104*k,1.169,4.142],2.134,c,d,[[-.097,.013],[.096,.018]],[[-.179,.594,.107,-.179,.461,.304],[.173,.582,.147,.16,.486+.055*j,.189]]);
        oval(.102*k,3.067,4.164,.151,.186,.171,c,0,0,8);
        if(j===0)roundel(-.666,1.988,4.616,.313,iron,verdigris);
        turn(t+u+PI/4,0,5.448);
        profiles([[.591,1.579,1.026],[.972,1.619,1.114],[1.041,1.473,.971],[.89,1.423,.941]],shade,16);
        profiles([[.894,1.429,.943],[.908,1.426,.942]],pool,18);
      });
      frame(0,0,1.514);
      for(let k of sides){
        trousers([k*.173,6.033,.021],[k*.196,5.304,.154-k*.083],[k*.235,4.64,-.116*k],.158,c,d);
        limb([k*.306,6.884,.084],[k*.506,6.274,.124],k>0?[.348,6.132,.468]:[-.477,5.809,.204],.148,c);
      }
      coat([0,4.504,0],3.115,c,d,.28,.024);
      portrait([0,7.373,.064],.389,c,d,.42);swept([0,7.377,.063],.377,verdigris);
      for(let k of sides)tube([[.147*k,7.052,.201],[.119*k,6.819,.277],[.017*k,6.671,.285]],.013,brass,false,4,6);
      facet([0,6.637,.283],.042,.056,.036,bronzeLight);
      beam([.307,5.997,.494],[.494,6.286,.461],.059,verdigris,.056);
      break;
    }
    case 'donau-963179447':{
      frame(0,-.239,.464-PI);
      slab(0,0,6.163,5.641,.492,slate);
      const alloy='#7c8a91',light='#a8b1b3',recess='#505a63';
      // A true through-lattice with four corner legs, opposed wind
      // bracing and a cantilever branching out into the raised arm.
      const truss=(rows,s)=>{
        const rings=rows.map(([h,w,d,a,b])=>rect(h,w,d,a,b));
        for(let m=0;m<rings.length;m++){
          const ring=rings[m],prev=rings[m-1];
          for(let j=0;j<4;j++){
            const k=(j+1)%4;
            bar(ring[j],ring[k],s,.943*s,j===1?light:alloy);
            block(...ring[j],s*1.471,s*1.447,s*1.481,recess);
            if(!prev)continue;
            bar(ring[j],prev[j],1.151*s,s*1.247,alloy);
            bar(ring[j],prev[k],s*.502,s*.659,j<2?recess:light);
            bar(ring[k],prev[j],s*.441,s*.554,alloy);
          }
        }
      };
      truss([[.511,5.369,4.882],[4.546,5.062,4.735],[8.526,4.754,4.381],[12.426,4.427,4.032],[16.115,4.132,3.863],[19.737,3.843,3.686],[23.153,3.512,3.403],[26.429,3.439,3.278],[29.462,3.252,3.065],[32.292,2.812,2.71],[34.978,2.379,2.313]],.211);
      contact(0,0,5.199,4.664,34.932);
      truss([[22.273,2.311,2.301,-.846,.12],[25.064,2.213,2.225,-2.718,.421],[27.63,1.971,2.133,-4.224,.781],[30.799,1.873,1.968,-5.126,1.274],[34.176,1.768,1.852,-5.873,1.609],[37.411,1.64,1.682,-6.606,1.68],[40.78,1.501,1.451,-7.114,1.743],[43.667,1.361,1.293,-7.289,1.779]],.153);
      truss([[21.809,2.441,2.33,.819,.031],[23.614,2.117,2.081,3.056,1.311],[25.996,1.917,1.951,4.671,3.125],[27.209,1.673,1.716,4.831,4.277]],.144);
      for(let k of sides){
        for(let j=0;j<3;j++)bar([k*1.446,23.114+j*3.31,-1.428],[k*(4.71+j*.462),25.637+j*2.088,k<0?.546:2.709],.144,.171,alloy);
        bar([-7.261+.068*k,42.472,1.791],[-7.322+.065*k,45.904,1.937],.316,.322,recess);
      }
      block(-7.322,45.073,1.91,4.373,.398,.428,light);
      loft([rect(45.267,1.063,.441,-7.322,1.913),rect(52.012,.847,.311,-7.379,1.982),rect(54,.066,.071,-7.411,2.11)],light,[alloy,light,recess,light]);
      bar([-7.331,45.322,2.162],[-7.407,53.995,2.175],.091,.062,pale);
      oval(4.776,29.263,4.351,2.128,2.128,2.128,steel,0,0,21);
      for(let j=-2;j<3;j++)hoop(4.776,29.263,4.351,2.133,.048,light,0,j*PI/5,21);
      break;
    }
    case 'donau-957072044':{
      const t=1.223;
      frame(0,0,t);
      slab(0,0,3.647,2.932,.143,grey);
      pedestal([[.143,3.309,2.639,.183,marble],[.326,2.787,2.471,.214,tuff],[.54,2.606,2.229,1.881,marble],[2.421,2.752,2.343,.149,cream],[2.57,2.968,2.481,.145,white],[2.715,2.462,2.114,.116,shade]]);
      contact(0,0,3.309,2.639,.326);
      contact(0,0,2.793,2.43,2.821);contact(0,0,1.888,1.826,5.241);
      glyphs('SCHUBERT',0,2.069,1.126,.173,slate);
      for(let k of [0,-1,1]){
        side(t,k*PI/2,k?1.303:1.116);
        block(0,1.248,.017,1.803,1.004,.057,aged);
        if(k<0)lyre(0,.851,.072,.783,marble);
        else putto(0,.811,.077,.812,marble,tuff);
        for(let l of sides){
          putto(l*.554,.864,.067,.727,white,shade,l);
          if(!k)for(let j=0;j<4;j++)chip([l*.166,1.291,.171],[l*(.397-.047*j),1.446+.074*j,.112],.066,marble,.014);
        }
      }
      frame(0,0,t);
      block(0,3.325,-.336,1.377,1.002,1.005,tuff);
      block(0,3.777,-.453,1.483,.18,1.198,marble);
      for(let k of sides){
        trousers([.198*k,3.733,-.169],[.337*k,3.617,.465],[.357*k+.126,2.943,.412+.213*k],.172,marble,shade);
        limb([k*.396,4.51,-.048],[k*.551,4.01,.271],[.289*k,3.929+.084*k,.637],.152,white);
        plate([[0,3.836,.204],[k*.473,3.811,.257],[k*.493,3.969,.839],[0,3.911,.876]],[0,.041,0],white,tuff);
      }
      coat([0,2.124,-.229],3.062,white,aged,.481,.068);
      portrait([.08,5.016,.062],.367,white,aged,.421);
      swept([.088,5.014,.071],.409,tuff);curls([.089,5.013,.04],.413,cream,11);
      for(let k of sides)oval(.078+k*.14,4.96,.094,.036,.093,.064,aged,0,0,8);
      bar([-.371,4.115,.562],[-.125,3.955,.699],.017,.016,slate);
      break;
    }
    case 'donau-394053168':{
      const t=-.581;
      frame(0,0,t);
      for(let j=0;j<4;j++){
        const v=.189*j;
        slab(0,.549,9.372-j*.506,5.168-j*.456,v+.173,j%2?marble:shade);
      }
      pedestal([[.739,4.118,2.603,.174,white],[.913,3.193,2.299,.173,tuff],[1.086,2.673,1.983,1.478,marble],[2.564,2.914,2.138,.18,cream],[2.744,2.336,1.819,.115,pale]]);
      glyphs('ELISABETH',0,2.146,1.004,.136,brass);
      contact(0,0,3.219,2.184,2.845);contact(0,0,1.992,1.768,5.363);
      for(let k of sides){
        for(let j=0;j<6;j++){
          const u=(j+.5)*.184;
          turn(t,k*(.712+4.821*sin(u)),3.131-4.415*cos(u),-k*u);
          block(0,1.131,0,1.016,1.834,.801,cream);
          block(0,2.068,0,1.038,.153,.962,white);
          contact(0,0,1,.85,2.126);
        }
        const a=k*3.263;
        turn(t,a,.179);
        slab(0,0,1.975,1.763,.963,cream);
        profiles([[.96,.327,.327],[1.226,.582,.537],[1.348,.98,.782],[1.479,.999,.797]],white,22);
        profiles([[1.482,.894,.711],[1.497,.895,.717]],pool,22);
        disk(0,-.261,1.498,.439,.123,cream,.223);
        waterJet([0,1.942,-.195],[0,1.503,.428],.134,.026);
        contact(0,0,1.857,1.534,1.476);
      }
      frame(0,0,t);
      block(0,3.741,-.498,1.647,1.762,.673,marble);
      folds([0,2.86,.198],.897,1.388,.661,pale,shade,16);
      profiles([[3.738,.613,.554,0,.023],[4.054,.311,.227,0,.017],[4.526,.419,.286,0,0],[4.769,.368,.239,0,0],[4.86,.154,.139,0,.03]],white,19,.033);
      portrait([0,5.104,.05],.357,pale,aged,.382,.135,true);
      swept([0,5.151,.044],.371,marble);curls([0,5.061,-.044],.438,cream,10);
      for(let k of sides){
        limb([k*.361,4.674,.018],[k*.548,4.293,.267],[k*.034,4.103,.556+.061*k],.114,white);
        palm([k*.044,4.102,.579+.049*k],.153,pale);
        for(let j=0;j<4;j++)chip([k*.171,4.719,.205],[k*(.178+.059*j),4.027,.241],.037,marble,.023);
      }
      break;
    }

    case 'donau-107803504':{
      const t=.251;
      frame(0,0,t);
      // Three concave faces separating the corners of the Graben plan.
      const rim=(h,r)=>path(3,u=>tau*u).flatMap(a=>[[-.283,.961],[.281,.963],[.539,.586],[.572,.311],[.754,.121]].map(([x,z])=>[r*(x*cos(a)+z*sin(a)),h,r*(z*cos(a)-x*sin(a))]));
      for(let [y,r,h,v,c] of [[-.137,3.112,.338,3.113,grey],[.201,3.002,.281,2.849,marble],[.482,2.829,.361,2.676,tuff],[.843,2.632,2.258,2.446,cream],[3.101,2.591,.273,2.792,white],[3.374,2.791,.291,2.509,shade],[3.665,2.352,2.071,1.814,marble],[5.736,1.897,.391,2.239,white],[6.127,2.241,.313,1.736,tuff]])loft([rim(y,r),rim(y+h,v)],c);
      post(0,0,2.404,3.351);post(0,0,1.951,7.118);post(0,0,1.131,19.07);
      around(3,(u,j)=>{
        side(t,u);
        block(0,1.951,2.441,1.176,1.537,.227,shade);
        marks(0,1.95,2.572,.817,1.142,9,brass);
        roundel(0,4.701,2.037,.521,rose,gilt);
        for(let k of sides){
          chip([k*.62,3.531,2.212],[k*.753,5.779,1.513],.182,cream,.117);
          tube([[k*.733,4.476,2.07],[k*.767,5.441,1.963],[k*.656,5.516,2.135],[k*.545,5.151,2.232]],.071,gold,false,5,8);
        }
        side(t,u+PI/3,1.723);
        putto(.174,3.548,.104,.949,white,tuff,j%2?1:-1);
        cross(4.345,.607);
      });
      frame(0,0,t);
      const kn=torso([0,6.861,1.657],.449,cream,aged,-.186,.057,[[-1.002,1.307,.651,-.226,2.025,1.166],[.911,1.34,.692,-.111,2.114,1.118]],false);
      for(let k of sides){
        chip(kn(.311*k,.244,0),kn(.569*k,-.921,1.138),.236,marble,.181);
        chip(kn(.569*k,-.921,1.138),kn(.686*k,-1.183,-.548),.194,white,.093);
      }
      profiles([[6.224,.771,.456,0,1.332],[7.059,.498,.391,0,1.552]],tuff,11,.113);
      profiles([[6.269,1.524,1.552],[12.244,.875,.864],[16.787,.444,.424]],white,14);
      for(let i=0;i<12;i++){
        const r=1.465-.098*i;
        cloud(6.748+.929*i,r,r,.862-.024*i,marble,7);
      }
      for(let i=0;i<9;i++){
        const h=7.38+i*1.091;
        side(t,2.243*i+1.153,2.074-.09*i);
        putto(0,h,.018,1.049,white,tuff,i%2?1:-1);
        for(let k of sides)for(let j=0;j<3;j++)chip([.121*k,h+.7,0],[k*(.534+.111*j),h+1.325-.151*j,-.293],.107,j%2?marble:white,.025);
      }
      frame(0,0,t);cloud(16.976,1.164,1.046,.867,white,8);trinity(17.404,1.929);
      break;
    }
    case 'donau-309376128':{
      const t=1.347;
      mappedPool(t,[[0,6.602],[.872,6.519],[1.616,6.033],[2.158,5.436],[2.395,4.657],[5.311,4.652],[5.313,3.863],[6.768,3.561],[7.998,2.708],[8.963,1.379],[9.306,0]],.879);
      contact(0,0,10.628,9.314,.912);contact(0,0,4.36,10.82,.921);
      for(let k of sides)post(0,k*4.18,2.46,.921);
      for(let k of sides)post(k*5.345,0,3.854,.923);
      prism(oct(.762,3.948,2.626,.737),oct(1.109,3.779,2.454,.69),marble);
      trim(1.109,3.659,2.334,.615,.327,white);
      post(0,0,2.018,6.62);contact(0,0,7.263,4.453,1.679);
      for(let k of sides){
        turn(t,0,2.494*k,k<0?PI:0);
        profiles([[.877,2.197,1.411],[1.775,2.77,1.724],[1.938,2.848,1.803],[2.054,2.771,1.701]],white,22);
        profiles([[2.04,2.711,1.665],[2.066,2.699,1.653]],pool,22);
        for(let l of sides){
          const a=l*(k>0?1.913:1.594);
          const p=torso([a,2.417,.224],.38,marble,ash,k>0?l*1.108:-l*1.267,.092,[[-.974,1.218,.328,-1.721,.134,.795],[1.212,1.258,.491,1.911,.121,.711]],false,false);
          if(k>0&&l===-1)facet(p(l*1.104,2.705,.333),.153,.234,.128,aged);
          for(let j of sides){
            chip(p(.414*j,.014,0),p(-1.903*l,.292,.776*j),.164,marble,.117);
            chip(p(-1.903*l,.292,.776*j),p(-3.983*l,-.706,.76*j),.125,tuff,.083);
          }
          waterJet([l*1.217,1.932,1.571],[l*1.384,.778,2.341],.061,.035);
        }
        turn(t,1.865*k,0,k*.537);
        folds([0,1.413,.22],.802,1.632,.729,cream,aged,8);
        torso([0,2.414,.163],.42,white,shade,-.113*k,.114,[[-1.192,1.119,.311,-.662,.615,1.136],[1.214,1.121,.36,.223,.673,1.183]],false,false);
        block(0,2.691,.674,.706,.119,.603,tuff,0,.099,.231);
        turn(t,k*3.866,0,k*PI/2);dolphin([0,1.036,.142],1.537,marble,aged);
        waterJet([0,1.131,1.142],[0,.777,2.897],.417,.044);
      }
      frame(0,0,t);colonnette(0,0,1.374,5.106,1.061,marble,cream,21);
      for(let h of [2.118,4.972,5.631,6.131])hoop(0,h,0,h>4?.99:1.082,.062,gold,PI/2,0,21);
      folds([0,6.481,-.014],.946,3.527,.744,white,tuff,16);
      const p=torso([0,8.704,.121],.727,white,shade,.079,.071,[[-1.816,1.521,.554,-2.659,1.923,.995],[1.483,1.288,.18,1.739,2.354,.717]],false,false);
      for(let k of sides)chip(p(k*.942,2.294,.449),p(-.046,.654,.573),.127,gilt,.038);
      oval(...p(.111,3.395,-.061),.437,.318,.444,gold,0,0,12);
      block(...p(.075,3.407,.375),.744,.103,.384,gilt);
      for(let j=0;j<6;j++)chip(p(.094,3.673,-.167*j),p(.081,4.446-.074*j,-.159*j+.081),.091,gilt,.055);
      beam([1.217,6.481,.596],[1.282,11.438,.653],.058,gilt);
      facet([1.283,11.681,.654],.121,.279,.114,gold);
      const [a,h,b]=p(-2.659,1.923,.995);
      disk(a,b,h,.081,.246,gold,.267,10);
      crowd([a,h+.081,b],.911,gilt,honey,[[-.145,0],[.142,.141]],[[-.177,.83,.066,-.311,.943,.187],[.168,.698,.155,.259,.811,.217]]);
      for(let k of sides)for(let j=0;j<3;j++)chip([a+k*.087,h+.584,b],[a+k*(.344+.084*j),h+1.193-.063*j,b-.235],.089,gold,.026);
      break;
    }
    case 'donau-566224106':{
      const t=-.271,c=patina,d=iron;
      mappedPool(t,[[0,6.381],[.681,6.26],[1.573,5.919],[2.157,5.164],[2.514,4.179],[2.842,3.624],[3.368,3.141],[4.148,2.683],[4.155,0]],.887);
      // The outer stair stays low around the narrower raised basin.
      contact(0,0,8.118,5.471,.918);
      contact(0,0,5.506,7.36,.238);
      contact(0,0,5.216,7.06,.898);
      contact(0,0,5.028,8.36,.209);
      contact(0,0,4.66,8.42,.898);
      for(let k of sides){
        post(0,k*4.104,2.24,.232);
        post(0,k*4.068,2.05,.898);
        for(let l of sides){
          contact(l*1.645,k*5.064,.52,1.092,.898,-k*l*.658);
          contact(l*1.99,k*4.594,.4,1.018,.898,-k*l*.348);
        }
      }
      profiles([[.717,1.508,1.517],[1.053,1.314,1.314],[1.324,.958,.958],[1.478,.856,.856],[1.809,.754,.754],[2.317,.613,.613],[2.877,.838,.838],[3.056,.904,.904]],c,17,.044);
      post(0,0,1.236,4.71);
      for(let j=0;j<4;j++){
        const k=j%2===0?1:-1,l=j<2?1:-1;
        side(t,j*PI/2+PI/4,1.246);
        disk(0,0,.801,.548,.328,d,.373,10);
        putto(.002,1.318,0,.729,c,d,k);
        oval(0,1.486,.246,.143,.162,.278,verdigris,0,.297,7);
        waterJet([0,1.424,.489],[0,.786,1.876],.267,.026);
        turn(t,k*3.088,l*2.944,Math.atan2(-k,-l));
        if(!j){
          // Traun leans in over a bent leg. One foot stays outside.
          const p=torso([0,1.064,-.19],.357,c,d,-.334,2.043,[[-1.565,2.401,2.049,-1.657,2.192,3.228],[.829,1.298,2.713,.173,.713,3.495]],true);
          stance(p(-.287,0,0),[-.181,.603,-.44],[-.27,.014,-.741],.147,c);
          stance(p(.263,.09,-.016),[.689,1.062,.145],[.361,.843,-.076],.147,c);
          trident(p(-2.829,3.341,2.911),p(.127,.269,3.637),.627,verdigris);
        }else{
          const p=torso([0,1.066,0],.316,c,d,j===3?.78:-.392,.269,[[-1.201,1.401,.113,-1.553,1.189,1.048],[1.213,1.203,.871,.451,.476,1.109]],false);
          if(j===3){
            facet(p(.729,2.721,.524),.116,.166,.106,verdigris);
            beam([-.516,2.296,.282],[-.432,.798,.443],.038,d);
            chip([-.432,.94,.446],[-.401,.364,.56],.138,verdigris,.052);
          }else folds([.29*k,.829,0],.469,.537,.322,verdigris,c,7);
          for(let u of sides){
            const a=p(.293*u,0,.107),b=p(1.231*k+u*.641,.168,.723),e=p(2.598*k+u*.521,-.432,.427);
            chip(a,b,.132,c,.095);
            chip(b,j===3&&u===1?[b[0],.249,-.275]:e,.094,c,.072);
          }
        }
      }
      frame(0,0,t);
      folds([.181,2.777,.266],.635,.957,.443,c,verdigris,8);
      const a=torso([0,3.317,.071],.393,c,d,-.137,-.146,[[-1.289,1.353,.495,-1.341,.938,1.306],[1.281,1.661,.291,1.392,2.258,.696]],false);
      roundel(-.541,3.621,.597,.349,d,verdigris);
      tube([a(.86,1.498,.037),a(1.593,1.775,.536),a(1.284,2.179,.753),a(1.751,2.451,.936),a(1.316,2.819,.77)],.037,verdigris,false,6,14);
      break;
    }

    case 'donau-309323012':{
      const t=.698,c=patina,d=iron;
      frame(0,0,t);
      for(let j=0;j<4;j++){
        trim(-.13+j*.195,3.624-.309*j,5.185-.313*j,2.132-.235*j,.205,j%2?grey:ash);
      }
      contact(0,0,3.438,10.293,.65);contact(0,0,7.209,6.182,.65);
      trim(.655,2.246,3.784,1.142,.367,tuff);
      trim(1.022,2.053,3.479,.92,.187,marble);
      loft([oct(1.209,1.831,3.224,.751),oct(1.546,1.73,3.121,.681),oct(3.626,1.58,3.029,.586)],'#b6a193');
      trim(3.617,1.699,3.101,.644,.229,marble);
      trim(3.846,1.856,3.251,.757,.287,tuff);
      trim(4.133,1.664,3.042,.733,.179,d);
      contact(0,0,4.121,6.943,4.26);contact(0,0,1.663,4.638,9.563);
      for(let k of sides){
        side(t,k*PI/2);
        plaque(0,2.532,1.712,3.403,1.197,d,bronzeLight,4);
        for(let l of sides)wreath(l*1.887,2.437,1.754,.383,verdigris,12);
        side(t,k<0?PI:0);
        roundel(0,2.534,3.135,.556,d,bronzeLight);
        for(let j of sides)for(let l=0;l<6;l++)chip([j*.226,2.622,3.241],[j*(.782+.048*l),3.493-.179*l,3.167],.096,verdigris,.018);
      }
      turn(t,0,.63);
      const s=3.208,p=mount(4.295,s,c,d,.449,false);
      reins(p,s,verdigris);
      const hip=p(0,.939,-.035);
      const m=torso(hip,.532,c,d,-.378,.351,[[-1.611,1.876,.281,-1.836,2.931,.832],[1.253,1.331,.267,.657,1.131,1.862]],true,false);
      for(let k of sides){
        trousers(m(k*.484,.051,.067),p(.254*k,.762,.239),p(.261*k,.46,.136),.231,c,d);
        bar(m(k*.681,2.194,.436),m(-k*.161,.237,.409),.112,.083,verdigris);
        oval(...m(.854*k,2.273,.047),.192,.078,.239,verdigris,0,0,7);
      }
      oval(...m(-.411,3.426,.293),.541,.109,.317,d,0,0,12);
      loft([rect(hip[1]+1.796,1.112,.373,hip[0]-.219,hip[2]+.149),rect(hip[1]+2.052,.646,.216,hip[0]-.196,hip[2]+.112)],d);
      for(let i=0;i<9;i++)chip(m(-.814,3.747,.286),m(-.749+.073*i,4.523-.044*i,.341-.09*i),.073,c,.014);
      const hand=m(-1.836,2.931,.832),tip=add(hand,[-.962,1.945,.163]);
      beam(add(hand,[.872,-1.763,-.137]),tip,.053,d,.058);
      facet(tip,.123,.276,.104,verdigris);
      const flag=(u,v)=>add(tip,[.762*v-1.583*u-.292*sin(6.88*u)*cos(.383*v),-1.538*v-.028+.124*sin(8.17*u)-.073*u,-3.141*u-.128*v+.104*u*cos(v*PI)]);
      grid(27,10,flag,c);
      for(let j of [0,1])grid(23,1,(u,v)=>add(flag(u,Math.abs(j-v*.057)),[.009,.01,0]),verdigris);
      for(let i=0;i<5;i++)chip(add(flag(.478,.447),[.033,0,0]),add(flag(.286+.096*i,.232+.06*Math.abs(i-2)),[.041,0,0]),.093,d,.021);
      break;
    }
    case 'donau-309374238':{
      const t=-2.392,c='#55766a',d='#293e38';
      frame(0,0,t);
      // Follow each tread separately so the lower steps stay climbable.
      for(let j=0;j<3;j++){
        const h=-.084+.206*j,w=2.662-.153*j,d=4.334-.217*j,cut=1.226-.171*j;
        trim(h,w,d,cut,.211,j===0?grey:shade);
        contact(0,0,2*w,2*(d-cut),h+.211);
        contact(0,0,2*(w-cut),2*d,h+.211);
        // Rotated squares fill the four chamfers without crossing their edges.
        const edge=cut*Math.SQRT2;
        for(const a of sides)for(const b of sides)contact(a*(w-cut),b*(d-cut),edge,edge,h+.211,PI/4);
      }
      trim(.534,2.084,3.683,.813,.286,aged);
      loft([oct(.82,2.051,3.61,.843),oct(1.108,1.856,3.394,.755),oct(1.489,1.821,3.252,.733)],tuff);
      trim(1.489,1.644,3.143,.594,2.307,'#cfbdb0');
      trim(3.796,1.779,3.22,.592,.177,white);
      trim(3.973,1.968,3.394,.734,.243,tuff);
      trim(4.216,1.659,3.194,.657,.186,iron);
      contact(0,0,3.843,6.664,4.39);contact(0,0,1.806,4.712,9.841);
      for(let j=0;j<4;j++){
        side(t,j*PI/2,j%2===0?3.143:1.644);
        const w=j%2?3.291:1.668;
        plaque(0,3.126,.042,w,.809,d,bronzeLight,3);
        for(let k of sides){
          tube([[0,2.475,.016],[k*w*.361,2.106,.059],[k*w*.531,2.327,.087],[k*w*.546,3.471,.047]],.081,c,false,6,10);
          for(let i=0;i<4;i++)chip([k*w*.498,2.446+i*.198,.051],[k*(.149+w*.544),2.692+i*.232,.118],.102,c,.017);
        }
        roundel(0,2.242,.038,.379,d,verdigris);
      }
      turn(t,0,.539);
      const s=3.295,p=mount(4.391,s,c,d,.531,true);
      reins(p,s,d);
      const hip=p(0,.922,-.082);
      const m=torso(hip,.516,c,d,.098,.148,[[-1.571,2.003,-.13,-2.432,2.867,.712],[1.227,1.369,.087,.622,1.123,1.996]],true);
      for(let k of sides){
        trousers(m(k*.538,.081,.034),p(.264*k,.765,.213),p(.278*k,.47,.141),.217,c,d);
        for(let l=0;l<5;l++)facet(m(k*.413,3.436-.196*l,-.01),.112,.137,.129,verdigris);
        tube([m(.743*k,2.344,.343),m(.387*k,1.521,.526),m(-.449*k,.457,.518)],.044,verdigris,false,5,7);
      }
      const fold=(u,v)=>m((2*v-1)*(.826+.681*u)+1.646*u+.146*sin(9*u),2.338-3.221*u+.284*sin(v*7.076+u*6),-.294-u*3.416+.288*cos(11*v));
      grid(19,14,fold,patina);
      for(let j=0;j<6;j++)tube(path(9,u=>fold(1.12*u,j/5)),.037,verdigris,false,5,12);
      const a=m(-2.439,2.866,.713);
      beam(add(a,[.166,-.173,-.032]),add(a,[-.463,.486,.109]),.041,d,.046);
      break;
    }
    case 'donau-93891798':{
      const t=2.303,c=patina,d=iron;
      frame(0,0,t);
      // Bury the lowest course below the sloping plaza without moving its tread.
      let footing=-.168;
      for(const [x,,z] of oct(0,12.427,12.427,4.335))footing=Math.min(footing,grade(x,z)-.25);
      for(let j=0;j<5;j++){
        const r=12.427-.386*j,cut=4.335-.139*j,top=.046+.199*j,h=j?top-.214:footing;
        trim(h,r,r,cut,top-h,j===0?slate:j%2?grey:shade);
        // Match each octagonal step, including its four chamfers.
        contact(0,0,2*r,2*(r-cut),top);
        contact(0,0,2*(r-cut),2*r,top);
        const edge=cut*Math.SQRT2;
        for(const a of sides)for(const b of sides)contact(a*(r-cut),b*(r-cut),edge,edge,top,PI/4);
      }
      trim(.835,7.961,7.959,2.849,.473,grey);
      trim(1.308,7.593,7.593,2.977,.494,aged);
      trim(1.802,7.737,7.737,3.144,.313,shade);
      trim(2.115,5.384,5.384,1.881,1.091,grey);
      trim(3.206,5.521,5.521,1.837,.273,cream);
      trim(3.479,4.928,4.928,1.731,4.559,aged);
      trim(8.038,5.216,5.216,1.725,.461,tuff);
      trim(8.499,5.381,5.381,1.884,.586,marble);
      trim(9.085,4.753,4.753,1.737,.251,grey);
      trim(9.336,3.151,3.151,1.097,2.893,tuff);
      trim(12.229,3.51,3.51,1.279,.48,marble);
      trim(12.709,3.184,3.184,1.229,.462,grey);
      trim(13.171,2.44,2.438,.831,.189,iron);
      post(0,0,7.581,2.119);post(0,0,5.694,9.216);post(0,0,3.104,13.275);post(0,0,2.406,19.36);
      around(4,(u,j)=>{
        side(t,u);
        const k=j%2?1:-1;
        for(let l of sides){
          colonnette(l*3.202,5.279,3.381,4.745,.396,cream,marble,8);
          block(l*2.771,3.131,5.5,1.298,.631,1.441,shade);
        }
        block(0,5.461,4.976,5.653,4.022,.142,d);
        for(let i=-2;i<3;i++){
          const h=j===2&&i===1?1.336:2.237+.271*cos(i*2.173+j);
          const a=1.057*i,z=5.091;
          chip([a,3.627,z],[a,3.367+h*.777,z],h*.162,verdigris,h*.117);
          facet([a,3.347+h*.899,z+.062],h*.073,h*.116,h*.072,c);
          chip([a,3.491+h*.683,z+.087],[a+k*.438,3.309+h*.471,z+.239],.098,c,.046);
        }
        block(0,2.824,6.385,2.317,1.522,1.899,grey);
        block(0,3.628,6.385,2.464,.262,2.042,shade);
        crowd([0,3.756,6.043],3.156,c,d,[[-.119,-.058],[.093,.097]],[[-.19,.533,.108,-.116,.483,.134],[.179,.541,.079,.038,.609+.102*k,.114]],j===3);
        folds([.098,3.743,5.883],.494,1.712,.216,c,d,4);
        roundel(0,10.768,3.137,.767,shade,brass);
        side(t,u+PI/4);
        block(0,1.785,9.771,3.043,1.932,4.964,grey);
        block(0,2.872,9.771,3.181,.313,5.047,tuff);
        contact(0,9.772,3.135,5.012,5.414);
        // Four cavalry groups in economical relief around the stair.
        const p=(a,y,z)=>[a,3.038+y,9.738+z];
        oval(...p(0,1.912,0),.564,.683,1.423,c,0,-.069*k,7);
        chip(p(0,2.097,.693),p(0,3.36,1.344),.554,c,.273);
        chip(p(0,3.371,1.336),p(.096*k,2.913,2.029),.333,c,.174);
        for(let l of sides){
          chip(p(.157*l,3.467,1.481),p(.211*l,3.837,1.519),.085,c,.021);
          for(let n of sides){
            const h=n===k&&l===k?.47:0,a=p(.383*l,1.035+.21*h,n*1.091+.133*l),b=p(.313*l,.062+h,n*1.067-.094*l);
            chip(p(.248*l,1.933,n*.849),a,.277,c,.126);
            chip(a,b,.136,c,.086);
            facet(b,.136,.112,.145,d);
          }
          chip(p(.199*l,2.593,.012),p(.682*l,1.661,.347),.216,c,.117);
        }
        chip(p(0,2.341,-1.18),p(k*.17,.403,-1.464),.248,d,.108);
        chip(p(0,2.408,0),p(.042*k,3.479,-.017),.328,c,.367);
        facet(p(.069*k,3.729,.063),.187,.312,.217,c);
        chip(p(.221*k,3.394,.108),p(.128*k,3.029,1.011),.136,c,.098);
        chip(p(-.231*k,3.353,.104),p(-.649*k,3.013+.225*j,.902),.143,c,.093);
        side(t,u+PI/4,4.392);
        folds([0,9.296,0],.665,1.582,.628,c,d,5);
        crowd([0,9.184,0],2.686,c,d,[[-.093,.112],[.11,.002]],[[-.194,.607,.093,-.096,.613,.194],[.171,.664,.103,.197,.538+.064*j,.193]]);
      });
      frame(0,0,t);
      glyphs('MARIA THERESIA',0,8.787,5.387,.323,grey);
      block(0,15.576,-1.366,3.396,4.471,.763,d);
      block(0,14.321,-.14,3.469,1.908,2.517,c);
      for(let k of sides){
        block(1.429*k,15.997,-.06,.444,.608,2.528,verdigris);
        disk(1.421*k,.853,13.592,2.342,.205,c,.191,8);
      }
      folds([0,13.36,.433],1.918,3.273,1.331,patina,d,19);
      const p=torso([0,15.827,.176],.945,c,d,-.073,.148,[[-1.464,1.546,.375,-2.117,2.119,1.039],[1.431,.971,.558,1.284,.731,1.543]],true);
      for(let k of sides)for(let j=0;j<5;j++)chip(p(.474*k,2.629,.19),p(k*(1.133+.193*j),-.662,.684),.19,j%2===0?c:verdigris,.099);
      beam(p(1.28,.359,1.577),p(1.448,2.004,1.568),.039,bronzeLight,.048);
      facet(p(1.446,2.086,1.578),.095,.127,.097,brass);
      beam(p(1.219,.667,1.487),p(.492,.812,1.347),.123,verdigris,.119);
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
