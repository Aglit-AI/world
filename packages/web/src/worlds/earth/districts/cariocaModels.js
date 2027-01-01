import * as T from 'three';
import {G} from '../../../core.js';
import {addBench} from '../benches.js';
import {sculpture,reliefFinish} from './artGeometry.js';

// Sculptural studies in World metres. See cariocaArt for artwork, artist,
// material and location sources. Relief and fine detail are interpretive.
// Each model remains local to its own loaded cell.
const tau=2*Math.PI;
// Passeio Público, Rio. Rectified inside OSM 1072074978, approaches
// 1072074976/7. One keyed paving mask for the resident garden batch.
const passeio={yaw:-2.168,left:-17.8,right:20.7,back:-19.88,front:-7.65,toe:-3,axes:[-7.62,10.72],half:2.4};
carioca.pavingOutline=id=>{
  if(id!=='carioca-368659554')return;
  const {yaw,left,right,back,front,toe,axes:[a,b],half:w}=passeio;
  return [[left,back],[right,back],[right,front],[b+w,front],[b+w,toe],[b-w,toe],
    [b-w,-2.7],[a+w,-2.7],
    [a+w,toe],[a-w,toe],[a-w,front],[left,front]]
    .map(([u,v])=>[u*cos(yaw)+v*sin(yaw),v*cos(yaw)-u*sin(yaw)]);
};

const {cos,sin,PI}=Math;

const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const vec=p=>new T.Vector3(...p);

// One indexed mesh per work. A shared local frame keeps rotated details,
// ground contacts and the world collision shapes on the same axes.
export function carioca({id,x,z,work,outlineOnly=false},ground,{parent},store,offset){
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

  const darkBronze='#433228',bronze='#73513a',patina='#385348',verdigris='#5b786b';
  const alabaster='#e0dfd1',shade='#aea99e',slate='#6b7270';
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

  // The stations below have their own stances and silhouettes. These
  // smaller details keep faces and hand poses readable from the pavement.
  function pointHand(p,q,s,ink){
    const d=vec(q).sub(vec(p)).normalize(),u=new T.Vector3(0,1,0);
    if(Math.abs(d.y)>.88)u.set(1,0,0);
    const t=d.clone().cross(u).normalize();
    const at=(a,b,c)=>vec(p).addScaledVector(d,a*s).addScaledVector(t,b*s).addScaledVector(u,c*s).toArray();
    beam(p,at(.517,0,0),s*.246,ink,s*.304,8);
    beam(at(.378,.113,.099),q,s*.134,ink,s*.077,7);
    for(let j=0;j<3;j++)beam(at(.482,.152-j*.133,-.067),at(.519,.168-j*.147,-.291),.085*s,ink,.078*s,6);
    beam(at(.11,.099,.096),at(.521,.053,.162),.103*s,ink,.075*s,7);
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
  // Origins for figures use ankle height rather than the absolute base.
  function figure(t,a,h,b,turn=0){
    frame(a*cos(t)+b*sin(t),b*cos(t)-a*sin(t),t+turn);
    return (x,y,z)=>[x,y+h,z];
  }
  const black='#2c2a27',cast='#58463b',glint='#795f4c',oxide='#3a3732',mint='#759488';
  const paleStone='#d1c9b8';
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
  // oblique bases along the long axis of the old Hippodrome.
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
  function flag(p,w,h,c,sway=.188){
    grid(11,4,(u,v)=>add(p,[w*u,-h*v-u*h*.148+.073*h*sin(8*u+v),sway*u*sin(8.16*u+1.41*v)]),c);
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
  function marshal(p,s,c,d,point=false,free=false,scroll=false){
    for(const k of sides){
      const knee=p(.232*k,.751,.123),boot=p(.221*k,.474,.031);
      chip(p(k*.071,.968,-.073),knee,.093*s,c,.076*s);
      beam(knee,boot,.079*s,d,.04*s,8);
      oval(...add(boot,[0,0,.052*s]),.048*s,.043*s,.115*s,d,0,0,8);
      if(!free)tube([p(.068*k,1.046,.883),p(.168*k,.913,.526),p(.105*k,1.201,.221)],s*.009,d,false,4,8);
    }
    const seat=add(p(0,.927,-.088),[0,free ? .291*s : 0,0]),at=(a,b,z)=>add(seat,[s*a,s*b,s*z]);
    beam(p(0,.919,-.088),at(0,.301,.019),.114*s,c,.135*s,12);
    oval(...at(0,.338,.019),.166*s,.099*s,.111*s,c,0,0,9);
    beam(at(0,.121,.012),at(0,.152,.012),.133*s,d,.132*s,10);
    head(...at(0,.499,.022),.153*s,c,d,d);
    if(!free)beam(at(0,.542,.017),at(0,.622,.019),.073*s,d,.066*s,10);
    for(let k of sides){
      const a=at(k*.137,.332,.019),b=point&&k<0?scroll?at(-.301,.492,.145):at(-.239,.348,.248):at(k*.173,.174,.049);
      const v=point&&k<0?scroll?at(-.463,.721,.201):at(-.341,.389,.455):free?at(.224*k,.086,.283):p(.105*k,1.201,.221);
      beam(a,b,.057*s,c,.046*s,8);beam(b,v,.045*s,c,.026*s,8);
      facet(v,.04*s,.034*s,.042*s,c);
      if(point&&k<0&&scroll)beam(at(-.537,.662,.176),at(-.375,.826,.246),.143,c,.128,9);
      if(point&&k<0&&!scroll)pointHand(v,at(-.392,.408,.586),s*.113,c);
    }
    return at;
  }

  const bronzeLight='#87694d',ironGrey='#56585c',bronzeDeep='#443b31';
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
  function glasses([x,y,z],r,c){
    for(let k of sides){
      hoop(x+k*.176*r,y-.026*r,z+.427*r,.138*r,.015*r,c,0,k*.19,13);
      bar([x+k*.304*r,y,z+.398*r],[x+k*.399*r,y,z-.006*r],.018*r,.021*r,c);
    }
    bar([x-.066*r,y,z+.459*r],[x+.066*r,y,z+.459*r],.024*r,.027*r,c);
  }
  function hat(p,s,c,d){
    const [x,y,z]=p;
    disk(x,z,y+s*.246,s*.066,s*.677,d,s*.673,16);
    disk(x,z,y+s*.304,s*.419,s*.46,c,s*.397,14);
    disk(x,z,y+s*.301,s*.101,s*.472,d,s*.45,14);
  }
  function curls(p,s,c,count=4){
    for(let i=0;i<count;i++){
      const a=i*tau/count;
      facet(add(p,[s*.417*sin(a),s*(.266+.087*cos(5*a)),s*.421*cos(a)]),s*.143,s*.201,s*.126,c);
    }
  }
  function folio(x,y,z,w,h,c,d){
    block(x,y,z,w,h,.049,d);
    block(x,y,z+.018,w*.947,h*.942,.032,c);
    marks(x+.022,y+.034,z+.037,w*.812,h*.76,6,d);
  }

  function handle([x,y,z],w,h,c){
    for(let k of sides)bar([x,y,z+k*w],[x,y+h,z+k*w],.022,.016,c);
    bar([x,y+h,z-w],[x,y+h,z+w],.027,.017,c);
  }
  function book(a,b,z,w,d,cover,paper,open=false){
    if(!open){
      block(a,b,z,w,.058,d,cover);
      block(a,b,z+.005,w*.972,.042,d*.992,paper);
      return;
    }
    for(let k of sides){
      const p=(x,u,up=0)=>[a+x*k*w,b+x*.098+.125*u*d+up,z+(u-.5)*d];
      plate([p(0,0),p(.5,0),p(.5,1),p(0,1)],[0,-.021,0],paper,cover);
      for(let j=0;j<7;j++)bar(p(.063,.11+.119*j,.002),p(.467-.039*random(),.11+.119*j,.002),.003,.003,cover);
    }
  }
  switch(id){

    case 'carioca-4919986733':{
      // The chapel is octagonal. The entrance on its uphill side faces
      // away from the eastern viewing terrace, behind the statue.
      const t=1.733,rock='#77736b',soap='#dadbd3',lit='#ebebe3',seam='#bcbfb6',soft='#c6ccc4';
      frame(0,0,t);
      // The plaza only belongs in the street. Keep it out of the miniature.
      if(store){
        const floor=0xb7b0a0,band=0x807b71,granite=0x928c80,cap=0xd4cdbb;
        disk(0,0,-.65,.714,11.22,granite,11.21,52);
        disk(0,0,.063,.018,10.99,floor,10.99,52);
        hoop(0,.083,0,9.91,.047,band,PI/2,0,68);
        hoop(0,.083,0,5.87,.037,band,PI/2,0,56);
        // Paving and tapered parapets follow the 41 m central footway.
        const rim=v=>v>41?5.23+(v-41)*.20:5.23;
        const deck=(a,b)=>face([[-rim(a),.094,a],[-rim(b),.094,b],[rim(b),.094,b],[rim(a),.094,a]],floor);
        deck(8,41);deck(41,51);
        for(let j=0;j<21;j++){
          const v=9+j*2;
          block(0,.096,v,2*rim(v),.006,.026,band);
        }
        function parapet(a,b){
          const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),u=(a[0]+b[0])/2,v=(a[1]+b[1])/2;
          const ang=Math.atan2(dx,dz);
          block(u,.103,v,.309,1.63,len+.024,granite,ang);
          block(u,.992,v,.404,.165,len+.093,cap,ang);
          contact(u,v,.32,len,1.08,ang);
          const count=Math.ceil(len/4);
          for(let j=0;j<count;j++){
            const x=a[0]+dx*j/count,z=a[1]+dz*j/count;
            block(x,.55,z,.45,.99,.38,band,ang);
            block(x,1.056,z,.5,.136,.44,cap,ang);
          }
        }
        for(const s of sides){
          block(3.82*s,.097,29.76,.28,.008,42.43,band);
          block(4.15*s,.097,29.76,.067,.008,42.43,band);
          parapet([s*rim(9.7),9.7],[s*rim(41),41]);
          parapet([s*rim(41),41],[s*rim(51),51]);
          for(let i=0;i<14;i++){
            if(i===4||i===5||i===10||i===11)continue;
            const corner=j=>[s*10.98*sin(.5+j*.188),10.98*cos(.5+j*.188)];
            parapet(corner(i),corner(i+1));
          }
        }
        parapet([-rim(51),51],[rim(51),51]);
      }
      trim(-.622,4.632,4.484,1.726,.937,grey);
      trim(.315,4.449,4.27,1.616,.273,rock);
      loft([oct(.588,4.366,4.218,1.671),oct(6.92,3.737,3.587,1.331)],rock,[ash,rock]);
      for(let j=0;j<8;j++){
        const u=j/8;
        trim(.619+u*6.284,4.379-.629*u,4.235-.631*u,1.671-.34*u,.047,'#676560');
      }
      trim(6.899,3.889,3.713,1.461,.291,shade);
      trim(7.19,4.009,3.864,1.456,.421,rock);
      trim(7.611,3.937,3.762,1.369,.389,grey);
      contact(0,0,8.131,8.105,8);
      contact(0,0,5.774,4.515,30.123,0,7.987);
      for(let k of sides){
        block(k*2.363,3.629,3.989,.188,6.058,.119,shade,0,0,-.101);
        block(k*2.172,3.534,3.99,.113,5.821,.133,ash,0,0,-.103);
      }
      plaque(0,3.378,4.191,2.697,1.59,ironGrey,aged,7);
      side(t,PI);
      block(0,2.211,4.168,2.227,3.632,.444,graphite);
      beam([0,4.013,3.802],[0,4.013,4.389],1.114,graphite,1.114,22);
      for(let k of sides)block(k*1.177,2.157,4.361,.231,3.714,.22,shade);
      for(let j=0;j<15;j++){
        const p=(a,r)=>[r*cos(a),4.013+r*sin(a),4.482],u=j*PI/15,v=(j+.995)*PI/15;
        plate([p(u,1.078),p(u,1.309),p(v,1.309),p(v,1.078)],[0,0,-.561],paleStone,shade);
      }
      for(let j=-4;j<=4;j++)block(.221*j,2.214,4.419,.032,3.632,.037,bronzeLight);
      frame(0,0,t);
      // A single flowing mantle with tapering, asymmetric folds.
      const tiers=[[8,3.161,2.697,-.13],[8.832,3.127,2.592,-.128],[11.606,3.066,2.482,-.132],[18.766,2.874,2.278,-.128],[23.443,2.651,2.21,-.091],[26.591,2.917,2.356,-.048],[30.857,3.019,2.233,0],[32.906,2.874,1.918,0],[33.971,1.457,1.309,.137]];
      const fold=(a,j)=>{
        const [y,w,d,z]=tiers[j],u=(y-8)/26,v=a+.105*(1-u)*cos(2*a),f=1+(.044-.021*u)*cos(14*v+.53*u)+.029*cos(7*v);
        return [sin(a)*w*f,y,cos(a)*d*f+z];
      };
      grid(70,tiers.length-1,(a,v)=>fold(a*tau,Math.round(v*(tiers.length-1))),soap);
      for(let k of sides){
        // Long triangular panels on the underarms run into the torso.
        const sleeve=[[1.875,32.948,22.006,2.071],[3.527,32.842,24.576,1.888],[6.873,32.761,26.289,1.477],[9.917,32.794,27.131,1.063],[11.527,32.852,27.441,.872]];
        const skin=([x,h,l,w],b)=>{
          const y=h+(l-h)*b;
          return [k*x,y,w*(.923+.079*cos(b*15.1-x*.313))];
        };
        loft(sleeve.map(row=>{
          const pts=Array.from({length:8},(_,j)=>skin(row,j/7));
          return pts.concat(pts.slice().reverse().map(([a,h,b])=>[a,h,-b]));
        }),soap,[lit,soap,soft,soap,soap,soft,soap,seam]);
        for(let j=1;j<5;j++){
          const pts=sleeve.map(r=>skin(r,.151*j));
          for(let n=0;n<4;n++)chip(pts[n],pts[n+1],.076,lit,.061);
        }
        const end=k<0?15:14.6,wrist=end-3.2;
        // Relief hands are open and upright. Each finger has its own
        // knuckle, taper and rounded end with a continuous web below.
        const p=(x,h,d)=>[k*(wrist+x),32.038+h,.118+d];
        beam(p(-.493,0,0),p(.553,0,0),.564,soft,.577,10);
        oval(...p(.959,.032,0),.962,.893,.459,soap,0,0,13);
        for(let j=0;j<4;j++){
          const y=.561-j*.356,n=[2.979,3.109,2.971,2.598][j];
          beam(p(1.067,y*.881,.064),p(2.074,y,.127),.234,soap,.19,8);
          beam(p(2.074,y,.127),p(n,y*1.142,.153),.193,soap,.111,8);
          facet(p(n,y*1.142,.153),.091,.115,.108,soap);
        }
        beam(p(.522,.34,.147),p(.944,1.08,.304),.297,soap,.208);
        beam(p(.944,1.08,.304),p(1.497,1.469,.229),.216,soap,.106);
        facet(p(1.17,.063,.457),.119,.148,.047,grey);
        const border=[ [1.03,33.683,1.23],[1.557,32.048,1.966],[1.918,28.296,1.87],[1.826,23.633,1.768],[1.728,17.408,1.94],[1.582,8.21,2.349] ];
        for(let i=0;i<border.length-1;i++)for(let j=0;j<3;j++){
          const edge=([x,h,z])=>[k*(x+.167*j),h,z-.094*j];
          chip(edge(border[i]),edge(border[i+1]),.132-.018*j,j===1?seam:lit);
        }
        for(let j=0;j<3;j++){
          const s=k*(.255+j*.407);
          chip([s*.661,25.206,2.248-j*.043],[s,8.186,2.649-j*.078],.061,lit,.137);
        }
        toes(k*.624,8.028,2.094,1.743,soft);
      }
      // Sacred Heart on the chest, framed by the radiating pleats.
      for(let j=0;j<17;j++){
        const a=tau*j/17;
        const p=r=>[r*sin(a),29.839+r*cos(a),2.305-.169*r*r*sin(a)**2];
        chip(p(.674),p(1.24+.464*(j%2)),.065,lit,.017);
      }
      for(let k of sides)oval(k*.269,30.056,2.301,.361,.358,.187,soft,0,0,10);
      facet([0,29.807,2.373],.59,.687,.156,soft);
      bar([0,30.116,2.353],[0,30.879,2.331],.117,.128,soft);
      block(0,30.688,2.329,.463,.104,.107,soft);
      // Projecting locks and beard cast planar shadows over the long,
      // downturned face. The head and hands have separate study sources.
      profiles([[33.493,1.15,1.052,0,.097],[34.823,1.213,1.183,0,.388],[36.206,1.473,1.443,0,.457],[37.194,1.369,1.294,0,.329],[37.869,.781,.741,0,.226],[38.03,.163,.157,0,.178]],soft,22);
      loft([oct(34.28,.447,.412,.223,0,1.461),oct(34.826,.901,.889,.421,0,1.069),oct(35.923,1.246,.878,.527,0,.981),oct(37.229,1.153,.714,.436,0,.948)],soap);
      for(let k of sides){
        const p=(x,y,z)=>[k*x,y,z];
        chip(p(.106,36.257,1.859),p(.982,36.214,1.612),.147,lit,.112);
        chip(p(.19,36.053,1.861),p(.896,36.023,1.685),.069,ash,.048);
        chip(p(.237,35.988,1.844),p(.934,35.977,1.635),.05,seam,.027);
        chip(p(.106,35.208,2.042),p(.63,34.946,1.909),.117,soft,.076);
        for(let j=0;j<4;j++){
          const a=.151*j;
          const hair=[p(.003,37.862,.955-a),p(.928,37.606,1.19-a),p(1.287+a*.466,36.688,.877-a),p(1.369+a*.537,34.543,.866-a),p(1.732+a*.365,33.49,.682-a)];
          for(let i=0;i<4;i++)chip(hair[i],hair[i+1],.238,j%2?seam:soft,.203);
        }
      }
      prism([[-.095,36.273,1.824],[.095,36.273,1.824],[0,36.301,1.974]],[[-.261,35.481,1.874],[.261,35.481,1.874],[0,35.407,2.317]],lit);
      bar([-.345,34.995,1.983],[.345,34.995,1.983],.066,.068,grey);
      for(let j=-4;j<=4;j++)chip([.203*j,34.919,1.924-.012*j*j],[j*.089,34.274+.013*j*j,1.701],.139,soft,.082);
      break;
    }

    case 'carioca-432943704':{
      const t=.914;
      frame(0,0,t);
      // Keep the fountain level and extend its stone footing into the plaza slope.
      let low=0,high=0;
      for(const u of [-3.081,0,3.081])for(const v of [-3.0835,0,3.0835]){
        const g=grade(u,v);
        low=Math.min(low,g);
        high=Math.max(high,g);
      }
      const bottom=low-high-.12;
      block(0,(bottom+.188)/2,0,6.162,.188-bottom,6.167,slate);
      contact(0,0,6.162,6.167,high+.188);
      pedestal([[.188,5.792,5.792,.202,grey],[.39,5.437,5.437,.137,shade],[.527,5.206,5.206,.201,grey],[.728,3.32,3.32,1.981,ash],[2.709,3.581,3.581,.135,aged],[2.844,3.717,3.717,.147,paleStone]]);
      contact(0,0,5.241,5.241,high+.739);
      contact(0,0,3.607,3.607,high+3.041);
      for(let j=0;j<4;j++){
        side(t,j*PI/2);
        disk(1.488,1.488,.693,2.029,.256,shade,.252,14);
        disk(1.488,1.488,.695,.197,.324,ash,.303,14);
        disk(1.488,1.488,2.549,.166,.278,ash,.328,14);
        block(0,1.743,1.699,2.173,1.626,.111,paleStone);
        block(0,1.734,1.765,1.877,1.362,.034,shade);
        beam([0,1.81,1.75],[0,1.81,1.894],.591,marble,.579,15);
        if(!j) {
          facet([0,1.828,1.912],.344,.398,.173,aged);
          for(let k of sides)chip([k*.374,1.533,1.943],[k*.512,2.174,1.939],.053,marble,.104);
        }else marks(.055,1.811,1.901,.851,.51,5,ash);
        block(0,.839,2.036,1.521,.233,.675,ash);
        block(0,.958,2.371,1.571,.176,.114,shade);
        beam([0,1.234,1.777],[0,1.234,2.124],.074,patina,.062);
        block(1.568,3.238,1.568,.364,.539,.364,ash);
        block(0,3.456,1.568,3.557,.117,.211,paleStone);
        for(let i=-4;i<=4;i++){
          const x=i*.301;
          disk(x,1.568,2.989,.212,.056,paleStone,.103,6);
          disk(x,1.568,3.201,.205,.103,shade,.052,6);
        }
        disk(1.568,1.568,3.523,.319,.148,marble,.051,9);
      }
      prism(rect(2.987,2.313,2.313),rect(5.042,.184,.184),alabaster);
      for(let a of [0,.927,2.352])hoop(0,5.316,0,.221,.021,bronze,0,a,14);
      hoop(0,5.31,0,.213,.021,brass,1.633,0,13);
      for(let i=1;i<vertices.length;i+=3)vertices[i]+=high;
      break;
    }
    case 'carioca-1190268864':{
      const t=PI+.371;
      frame(0,0,t);
      slab(0,0,4.982,4.892,.269,ash);
      pedestal([[.269,4.443,4.454,.234,grey],[.503,3.962,3.962,.216,shade],[.719,3.583,3.583,.142,ash],[.861,3.262,3.262,1.998,shade],[2.859,3.614,3.614,.187,ash],[3.046,3.499,3.499,.177,paleStone]]);
      stone(3.223,3.317,3.317,.331,grey,.347);
      contact(0,0,3.819,3.819,3.564);
      contact(0,0,2.428,2.428,18);
      const yy=[3.554,8.217,12.604,16.828,18],w=[2.391,2.034,1.688,1.318,.016];
      for(let j=0;j<4;j++)prism(rect(yy[j],w[j],w[j]),rect(yy[j+1],w[j+1],w[j+1]),j%2?shade:'#b1aca2');
      for(let j=0;j<4;j++){
        side(t,j*PI/2);
        if(!(j%2))plaque(0,1.901,1.654,1.909,1.228,graphite,aged,8);
        for(let k of sides){
          block(k*1.408,1.861,1.637,.213,1.902,.119,aged);
          block(0,1.861+k*.912,1.637,3.038,.153,.082,ash);
        }
      }
      break;
    }
    case 'carioca-4363729096':{
      frame(0,0,1.297);
      const rim='#b8871e',y='#efc032',back='#e0a832';
      const edge=[[-1.387,1.66,.036],[-.216,3.2,-1.179],[1.36,1.585,-.087],[.132,.02,1.15]];
      const hole=edge.map(v=>mix(v,[.044,1.531,.049],.273));
      // Seat the folded return on the slope without moving the aperture.
      const toe=edge[3],heel=[-1.201,.131,-1.168],bend=[-.99,.061,-.786];
      for(const foot of [toe,bend,heel]){
        foot[1]=Math.min(foot[1],grade(foot[0],foot[2])-.015);
      }
      for(let j=0;j<4;j++){
        const n=(j+1)%4;
        plate([edge[j],edge[n],hole[n],hole[j]],[.011,0,-.068],j%2?y:back,rim);
      }
      plate([toe,bend,heel,edge[0]],[-.048,.005,0],y,rim);
      contact(-.524,.037,1.956,.246,1.459,.531);
      const dx=toe[0]-heel[0],dz=toe[2]-heel[2];
      contact((toe[0]+heel[0])/2,(toe[2]+heel[2])/2,Math.hypot(dx,dz),.1,1.459,Math.atan2(-dz,dx));
      break;
    }
    case 'carioca-4483860013':{
      frame(0,0,.501);
      const paint='#c92921',rim='#791e19',hot='#e83d29';
      const points=[[-2.087,2.676,.559],[.202,5.89,-.584],[2.126,3.277,-2.394],[-.216,.008,-1.271]];
      const hinge=[[-2.084,2.676,.559],[.202,5.89,-.584],[1.386,3.231,1.247],[-.886,.019,2.399]];
      // Seat both folded corners and the connecting plate on the sloping verge.
      for(const foot of [points[3],hinge[3]]){
        foot[1]=Math.min(foot[1],grade(foot[0],foot[2])-.015);
      }
      for(let [ring,ns,tint] of [[points,[0,1,2,3],paint],[hinge,[1,2,3],hot]]){
        const h=ring.map(v=>mix(v,ring.reduce((a,b)=>a.map((x,i)=>x+.25*b[i]),[0,0,0]),.207));
        for(let i of ns){
          const j=(i+1)%4;
          plate([ring[i],ring[j],h[j],h[i]],[.062,-.015,-.059],tint,rim,paint);
        }
      }
      plate([points[3],hinge[3],[-.74,.379,2.08],[-.061,.451,-1.03]],[.113,0,.014],paint,rim);
      contact(-.516,.544,.311,3.69,.53,-.181);
      for(let [a,y,z]of[points[3],hinge[3]])post(a,z,.477,1.843);
      break;
    }
    case 'carioca-4575375006':{
      frame(0,0,.412);
      const inox='#bcc5c5',rim='#789196',bright='#eef2ed';
      // Keep the steel sun level and seat the full basin on the sloping plaza.
      let low=0,high=0;
      for(let i=0;i<38;i++){
        const a=tau*i/38,g=grade(3.634*sin(a),3.634*cos(a));
        low=Math.min(low,g);
        high=Math.max(high,g);
      }
      const bottom=low-high-.218;
      disk(0,0,bottom,.175-bottom,3.634,slate,3.634,38);
      disk(0,0,.175,.023,3.426,'#538088',3.426,38);
      hoop(0,.187,0,3.527,.102,shade,PI/2,0,36);
      post(0,0,3.616,high+.261);
      profiles([[.198,.777,.777],[.369,.749,.743],[.418,.457,.457],[3.859,.284,.291],[4.671,.46,.46]],rim,19);
      post(0,0,.733,high+4.667);
      hoop(0,5,0,1.04,.044,inox,0,0,34);
      beam([0,4.017,.019],[0,4.956,.538],.123,inox,.143);
      profiles([[4.812,.147,.147,0,.522],[4.945,.432,.432,0,.522],[5.122,.574,.574,0,.522],[5.146,.507,.507,0,.522],[5.047,.404,.404,0,.522]],inox,19);
      disk(0,.522,5.083,.015,.423,oxide,.423,20);
      around(28,(a,j)=>{
        const p=(u,v)=>[sin(a)*u,5+cos(a)*u,v],base=p(1.04,0);
        for(let i=0;i<6;i++){
          const r=a*3.5+i*PI/3;
          const blade=(l,z)=>p(1.04+l*cos(r)-z*sin(r),l*sin(r)+z*cos(r));
          const tip=blade(.482,0);
          bar(base,tip,.017,.019,rim);
          if(i%2)facet(tip,.077,.079,.076,j%3?inox:bright);
          else{
            const shape=path(7,t=>add(blade(.487+.082*sin(tau*t),0),[.075*cos(a)*cos(tau*t),-.075*sin(a)*cos(tau*t),0]));
            face(shape,j%5<2?bright:j%5===3?rim:inox);
          }
        }
      });
      for(let i=1;i<vertices.length;i+=3)vertices[i]+=high;
      break;
    }

    case 'carioca-1190057242':{
      const t=PI+.279253,c='#425a52',d='#2a443f';
      frame(0,0,t);
      // Keep the stone courses and rails level across the sloping plaza.
      const bottom=Math.min(-.293,...oct(0,5.587,5.587,2.481).map(([u,,v])=>grade(u,v)-.1));
      for(let [a,b,r,i]of [[bottom,.746-bottom,5.587,ash],[.746,.49,5.174,shade],[1.236,1.796,4.915,grey],[3.032,.268,5.05,ash]]){
        trim(a,r,r,2.481,b,i);post(0,0,r,a+b);
      }
      profiles([[3.3,3.337,3.337],[3.721,3.348,3.348],[4.118,2.876,2.876],[7.925,2.401,2.401],[8.038,2.614,2.614],[8.798,2.604,2.604],[8.926,2.911,2.911],[9.211,2.934,2.934],[9.366,2.59,2.59],[9.7,2.594,2.594]],c,16);
      post(0,0,2.912,9.7);
      for(let h of [3.584,4.19,7.941,8.864,9.143])hoop(0,h,0,h<4?3.313:h<7?2.859:h<8?2.596:2.843,.06,verdigris,PI/2,0,24);
      around(20,a=>{
        side(t,a);
        facet([0,8.381,2.603],.286,.372,.092,mint);
        facet([0,8.409,2.682],.191,.266,.057,d);
      });
      around(4,(u,j)=>{
        side(t,u);
        const k=j%2?1:-1,p=(x,y,z)=>[k*x,3.282+y,3.58+z];
        chip(p(-1.256,.256,.219),p(.414,.617,.219),.438,d,.58);
        chip(p(.302,.568,.226),p(.913,1.656,.192),.41,c,.581);
        facet(p(1.049,2.093,.228),.274,.403,.327,verdigris);
        chip(p(.847,1.554,.292),p(.23,.966,.911),.184,verdigris,.109);
        chip(p(1.251,1.479,.222),p(1.516,.408,.347),.197,c,.113);
        chip(p(.039,.488,.446),p(-.609,.957,.691),.284,c,.242);
        chip(p(-.609,.957,.691),p(-1.542,.279,.984),.232,c,.131);
        for(let i=-3;i<=3;i++)chip(p(-1.142,.207,-.017),p(-1.533+.4*i,1.82-.071*i*i,-.296),.118,patina,.024);
        facet(p(-.417,.511,1.016),.672,.327,.393,verdigris);
        facet(p(-1.062,.688,1.093),.318,.228,.271,mint);
        for(let k of sides)chip(p(-1.532,.637,1.056),p(-2.029,.649+k*.109,1.117),.113,c,.021);
        if(!j)wreath(0,6.81,2.66,.629,mint,14);
        else marks(0,6.553,2.621,2.68,.712,4,verdigris);
      });
      frame(0,0,t);
      const p=mount(9.7,2.798,c,d,.533);
      const at=marshal(p,2.798,c,d,true,true,true);
      for(let k of sides)chip(at(k*.074,.572,-.036),at(k*.177,.553,.093),.177,c,.061);
      plate([at(-.137,.387,-.021),at(.156,.361,-.059),at(.477,-.182,-.626),at(-.191,-.149,-.483)],[0,.081,-.128],patina,d);
      around(32,(u,j)=>{
        const a=radial(u,6.121,0),b=radial(u+tau/32,6.121,0);
        const foot=Math.min(0,grade(a[0],a[2])-.04);
        block(a[0],(1.425+foot)/2,a[2],.063,1.425-foot,.063,ironGrey);
        for(let h of [.21,1.163])bar(add(a,[0,h,0]),add(b,[0,h,0]),.041,.048,ironGrey);
        if(j%4===0)facet(add(a,[0,1.549,0]),.136,.234,.136,bronzeLight);
      });
      post(0,0,6.14,1.462);
      break;
    }
    case 'carioca-3896708585':{
      const t=-2.936,c='#45524a';
      frame(0,0,t);
      disk(0,0,-.238,.438,2.977,ash,2.961,28);
      disk(0,0,.2,.154,2.665,grey,2.667,28);
      disk(0,0,.354,.171,2.387,shade,2.397,28);
      post(0,0,2.697,.534);
      trim(.515,1.489,1.489,.512,.28,grey);
      trim(.795,1.267,1.267,.442,.956,ash);
      trim(1.751,1.391,1.391,.411,.165,paleStone);
      glyphs('MAUA',0,1.297,1.278,.298,oxide);
      profiles([[1.917,1.09,1.09],[2.137,1.059,1.059],[2.294,.877,.877],[2.469,.781,.781],[5.956,.627,.627],[6.093,.736,.736],[6.386,.899,.899],[6.563,.906,.906]],shade,24);
      around(18,a=>chip(radial(a,.782,2.446),radial(a,.631,5.949),.049,paleStone,.041));
      block(0,6.669,0,1.731,.228,1.731,ash);
      post(0,0,1.172,6.793);
      const a=figure(t,0,6.779,0);
      for(let k of sides)chip(a(k*.091,.86,0),a(k*.148,.044,.146*k),.109,c,.062);
      coat(a(0,0,0),1.735,c,oxide,.29);
      head(...a(0,1.583,.021),.224,c);
      limb(a(-.188,1.302,0),a(-.324,1.011,.062),a(-.152,.929,.107),.081,c);
      limb(a(.188,1.302,0),a(.236,1.031,.043),a(.268,.742,.061),.08,c);
      for(let k of sides)shoe(a(k*.149,0,.146*k),.724,c);
      break;
    }
    case 'carioca-1106862352':{
      frame(0,0,-1.946);
      const c='#574739',d='#362f29';
      // Seat the level plinth across the grade at the plaza edge.
      let low=0,high=0;
      for(const u of [-.9615,0,.9615])for(const v of [-1.164,0,1.164]){
        const g=grade(u,v);
        low=Math.min(low,g);
        high=Math.max(high,g);
      }
      const bottom=low-high-.12;
      block(0,(bottom+.164)/2,0,1.923,.164-bottom,2.328,grey);
      contact(0,0,1.923,2.328,high+.164);
      pedestal([[.164,1.694,2.13,.114,aged],[.278,1.376,1.993,.832,ash],[1.11,1.562,2.145,.114,shade]]);
      plaque(0,.738,1.001,1.112,.53,graphite,brass,4);
      contact(0,0,1.696,2.131,high+1.227);
      for(let k of sides){
        const v=k*.368;
        limb([k*.099,2.156,0],[k*.144,1.739,v*.558+.122],[k*.157,1.339,v],.101,c,.437);
        toes(k*.155,1.228,v+.046,.502,c);
      }
      profiles([[1.639,.239,.374,0,.088],[1.934,.251,.209],[2.269,.168,.143],[2.469,.144,.137,0,.053],[2.71,.222,.128,0,.117],[2.779,.099,.085,0,.164]],c,22,.097);
      for(let i=0;i<6;i++){
        const v=i*.051;
        tube([[-.188,2.761-v*.381,.071],[-.121,2.593-v,.225],[.124,2.489-v,.191],[.201,2.729-v,.142]],.028,glint,false,5,7);
      }
      portrait([.002,2.954,.198],.297,c,d,.391,.165);
      glasses([0,2.954,.198],.297,d);
      limb([-.181,2.707,.119],[-.254,2.415,.179],[-.311,2.658,.537],.071,c,.61);
      limb([.188,2.713,.118],[.249,2.341,.207],[.167,2.222,.357],.07,c,.511);
      beam([-.362,1.219,.771],[-.294,3.102,.458],.019,d,.022);
      for(let i=1;i<vertices.length;i+=3)vertices[i]+=high;
      break;
    }
    case 'carioca-9270800761':{
      frame(0,0,-.246);
      slab(0,0,1.072,.883,.186,grey);
      pedestal([[.186,.785,.648,1.347,shade],[1.533,.824,.715,.167,paleStone]]);
      contact(0,0,.838,.706,1.713);
      plaque(0,1.078,.339,.526,.354,oxide,aged);
      profiles([[1.699,.218,.144],[1.794,.334,.188],[1.898,.293,.153],[1.985,.115,.083]],cast,23);
      lapels([0,1.859,.033],.226,glint,oxide);
      portrait([.008,2.119,.031],.307,glint,oxide,.438,.134);
      curls([.008,2.119,.031],.281,bronzeDeep,13);
      oval(.006,2.218,-.003,.144,.083,.131,bronzeDeep,0,0,11);
      for(let k of sides)chip([.009,2.056,.168],[k*.103,2.024,.151],.023,oxide,.016);
      break;
    }
    case 'carioca-12747984948':{
      frame(0,0,-1.618);
      const c='#476858',d='#294438',l='#627e69';
      slab(0,0,3.331,3.028,.202,ash);
      pedestal([[.202,2.849,2.716,.304,shade],[.506,2.487,2.397,1.41,grey],[1.916,2.591,2.453,.184,ash],[2.1,2.221,1.973,.14,d]]);
      plaque(0,1.192,1.214,1.489,.691,oxide,aged);
      contact(0,0,2.846,2.742,2.221);
      profiles([[3.71,.298,.196],[4.048,.251,.187],[4.461,.361,.209],[4.718,.458,.255],[4.84,.327,.17],[4.977,.195,.122]],c,18);
      for(let k of sides){
        limb([k*.18,3.866,0],[k*.257,3.082,.082+.121*k],[k*.292,2.361,.164*k],.191,c,.499);
        toes(k*.291,2.239,.093+.162*k,.927,c);
        oval(.192*k,4.624,.191,.22,.151,.097,l,k*.081,0,9);
        limb([k*.364,4.713,0],[k*.481,4.231+.043*k,.254],[-k*.319,4.438+.124*k,.34],.151,c,.527);
        palm([-k*.296,4.433+.119*k,.32],.111,c);
      }
      profiles([[3.431,.387,.266],[3.771,.337,.221],[3.954,.308,.216]],d,21,.084);
      for(let j=-4;j<=4;j++)chip([.047*j,3.892,.185],[.071*j,3.319+.011*j*j,.254],.039,patina,.029);
      portrait([0,5.231,.087],.512,c,d,.416,.138);
      profiles([[4.883,.311,.134,0,-.121],[5.328,.283,.219,0,-.043],[5.479,.173,.187,0,.031],[5.542,.084,.088]],d,16,.057);
      for(let j=-4;j<=4;j++)chip([j*.043,5.387,.213],[j*.048,5.406-.013*j*j,.214],.049,d,.024);
      tube([[-.188,4.964,.048],[-.109,4.814,.286],[0,4.73,.311],[.109,4.814,.286],[.188,4.964,.048]],.024,l,false,6,14);
      break;
    }

    case 'carioca-5596398741':{
      frame(0,0,.41);
      const c='#684832',d='#443528',light='#9f744a';
      slab(0,0,1.014,.994,.161,marble);
      contact(0,0,.632,.659,1.788);
      // The saxophone bell projects beyond the torso and stone footing.
      post(-.109,.594,.113,1.211);
      trousers([-.099,.961,.016],[-.163,.586,.2],[-.201,.207,.248],.101,c,d);
      trousers([.091,.961,.016],[.109,.59,-.049],[.146,.208,-.196],.105,c,d);
      coat([0,.149,0],1.766,c,d,.387,.046);
      portrait([.015,1.749,.116],.248,c,d,.427);
      hat([.015,1.749,.116],.244,c,d);
      glasses([.015,1.749,.116],.248,d);
      limb([-.196,1.448,.045],[-.279,1.234,.209],[-.131,1.148,.348],.082,c);
      limb([.196,1.455,.069],[.301,1.217,.223],[-.024,1.385,.305],.083,c);
      tube([[.016,1.688,.209],[.021,1.664,.301],[-.079,1.447,.312],[-.166,1.083,.351],[-.196,.966,.421],[-.161,.917,.485],[-.103,.953,.517],[-.102,1.074,.557]],.041,light,false,8,18);
      beam([-.102,1.059,.553],[-.109,1.199,.594],.043,light,.113);
      beam([-.109,1.198,.595],[-.11,1.211,.601],.091,d,.105);
      for(let j=0;j<8;j++)facet([-.047-.014*j,1.423-.048*j,.369+.005*j],.023,.017,.018,bronzeLight);
      for(let j=0;j<3;j++)bar([-.161+.009*j,1.192-.024*j,.365],[-.061,1.204-.027*j,.379],.018,.017,glint);
      break;
    }
    case 'carioca-9270800759':{
      frame(0,0,1.247);
      const c='#46483d',d='#2e352e',l='#646553';
      // Carry the granite into the downhill grade without moving the plinth.
      const w=2.559,depth=2.141;
      const bottom=Math.min(0,...sides.flatMap(i=>sides.map(j=>grade(i*w/2,j*depth/2))))-.12;
      block(0,(.158+bottom)/2,0,w,.158-bottom,depth,grey);
      contact(0,0,w,depth,.158);
      pedestal([[.158,2.211,1.927,.14,ash],[.298,1.982,1.723,.935,shade],[1.233,2.021,1.776,.103,grey]]);
      glyphs('MACHADO DE ASSIS',0,.816,.885,.119,oxide);
      contact(0,0,2.22,1.887,1.35);
      block(0,1.865,-.143,1.087,.164,.776,c);
      block(0,2.298,-.486,1.031,.956,.107,c,0,0,-.081);
      for(let k of sides){
        block(.421*k,1.792,-.142,.121,.921,.551,d);
        block(.421*k,2.242,-.063,.197,.114,.764,c);
        trousers([k*.126,1.974,-.133],[k*.226,1.946,.417],[k*.236,1.417,.481+k*.104],.151,c,d);
      }
      profiles([[1.941,.287,.172,0,-.172],[2.158,.216,.172,0,-.167],[2.419,.277,.163,0,-.105],[2.681,.157,.142,0,-.082]],c,19,.023);
      lapels([0,2.424,-.084],.236,l,d);
      portrait([.027,2.834,-.041],.326,l,d);
      swept([.027,2.834,-.041],.326,c);
      glasses([.027,2.834,-.041],.326,d);
      profiles([[2.563,.067,.043,.017,.124],[2.683,.115,.084,.018,.081],[2.773,.111,.081,.026,.054]],c,17,.089);
      limb([-.266,2.528,-.103],[-.404,2.319,-.127],[-.406,2.296,.221],.094,c);
      palm([-.406,2.28,.219],.124,l);
      limb([.261,2.539,-.096],[.375,2.303,-.114],[.224,2.233,.263],.103,c);
      folio(.181,2.278,.253,.231,.351,d,l);
      break;
    }
    case 'carioca-10280256279':{
      frame(0,0,-2.243);
      const c='#896247',d='#583f30',l='#a88061';
      // Extend only the downhill crate legs. Keep the lid and figure level.
      for(let k of sides)for(let j of sides){
        const u=.358*k,v=.238*j;
        const foot=Math.min(-.0065,...sides.flatMap(i=>sides.map(h=>grade(u+.0305*i,v+.0325*h)-.012)));
        block(u,(.2725+foot)/2,v,.061,.2725-foot,.065,d);
      }
      for(let i=0;i<3;i++)for(let k of sides){
        block(0,.052+.086*i,.254*k,.809,.072,.036,c);
        block(.392*k,.052+.086*i,0,.034,.071,.472,c);
      }
      block(0,.29,0,.819,.066,.549,c);
      contact(0,0,.827,.564,1.927);
      for(let k of sides)trousers([k*.112,1.149,0],[k*.139,.743,.058],[k*.173,.389,k*.088],.094,c,d);
      profiles([[1.056,.196,.139],[1.177,.174,.131],[1.346,.139,.116],[1.548,.19,.136],[1.648,.166,.109],[1.704,.079,.082]],c,19,.038);
      portrait([-.021,1.897,.037],.237,l,d,.419);
      oval(-.031,1.949,-.046,.198,.163,.159,d,0,0,10);
      curls([-.033,1.839,-.045],.406,d,19);
      curls([-.027,1.945,-.031],.309,cast,14);
      for(let k of sides)hoop(-.022+.103*k,1.839,.079,.029,.006,l,0,0,10);
      limb([-.153,1.598,.015],[-.307,1.326,.11],[-.154,1.361,.212],.071,c,.582);
      beam([-.174,1.329,.204],[-.089,1.529,.232],.019,d,.023);
      facet([-.087,1.539,.226],.032,.042,.034,d);
      limb([.161,1.604,.016],[.297,1.864,.095],[.281,2.169,.137],.073,c,.543);
      oval(.281,2.217,.123,.061,.068,.047,l,0,0,9);
      for(let j=0;j<4;j++)chip([.231+j*.031,2.241,.16],[.246+.03*j,2.213,.174],.019,c,.013);
      chip([.223,2.198,.16],[.277,2.227,.173],.021,c,.016);
      break;
    }
    case 'carioca-11668350677':{
      frame(0,0,-.619);
      const c='#79573f',d='#44372b',l='#967054';
      block(0,.011,0,2.173,.346,1.847,grey);
      pedestal([[.184,1.991,1.669,.513,ash],[.697,2.094,1.758,.114,grey]]);
      plaque(0,.443,.844,1.195,.346,oxide,brass);
      contact(0,0,1.752,1.486,.654);
      profiles([[.819,.617,.496,-.102,-.125],[1.377,.523,.411,-.092,-.065],[1.972,.478,.372,.038,-.043],[2.354,.374,.291,.061,0],[2.571,.288,.207,.041,0],[3.071,.394,.251,.001,.024],[3.29,.366,.181,0,.009],[3.394,.147,.137]],c,32,.092);
      for(let j=0;j<9;j++){
        const u=j*PI/4.5;
        tube([[.067+.352*sin(u),2.32,.28*cos(u)],[.531*sin(u+.223),1.849,.383*cos(u+.223)],[-.111+.622*sin(u+.35),.858,-.111+.467*cos(u+.35)]],.039,l,false,5,7);
      }
      for(let k of sides){
        limb([k*.327,3.182,.007],[k*.678,2.788,.108],[k*.342+.064,2.433,.169],.12,c,.583);
        palm([k*.319+.071,2.412,.164],.174,l);
      }
      for(let i=0;i<4;i++)tube([[-.297,3.253,.106],[.044,2.988-.081*i,.276],[.319,3.202,.098]],.037,glint,false,6,8);
      portrait([-.031,3.632,.094],.449,l,d,.401);
      oval(-.049,3.822,.069,.211,.181,.223,c,.137,.199,10);
      for(let i=0;i<3;i++)hoop(-.037,3.787+.037*i,.071,.228-i*.019,.036,i===1?d:c,1.473+.099*i,0,17);
      // The site inventory measures the base and portrait together.
      for(let i=0;i<vertices.length;i++)vertices[i]*=.7994;
      break;
    }

    case 'carioca-557558222':{
      frame(0,0,-1.139);
      const c='#745544',d='#47372d',light='#91735a';
      post(0,0,.329,1.791);
      trousers([-.116,.884,0],[-.149,.49,.219],[-.167,.067,.278],.12,c,d);
      trousers([.114,.881,-.017],[.118,.467,-.104],[.153,.072,-.269],.121,c,d);
      profiles([[.781,.209,.171],[.979,.227,.197],[1.167,.234,.209],[1.413,.248,.177],[1.513,.173,.124],[1.544,.121,.105]],c,19,.037);
      for(let j=0;j<5;j++)facet([-.036,.923+j*.123,.193],.011,.013,.011,light);
      portrait([-.041,1.659,.026],.266,light,d,.448);
      for(let k of sides)oval(.1*k-.042,1.681,-.025,.033,.064,.071,d,0,0,8);
      limb([.218,1.426,.043],[.456,1.281,.135],[.542,1.628,.252],.083,c,.48);
      hand([.546,1.678,.248],.267,1,light);
      limb([-.219,1.412,.046],[-.32,1.157,.057],[-.367,.813,.071],.091,c,.506);
      // Hard case curves around the neck and expands over the two bouts.
      const outline=[[-.598,.634],[-.014,.636],[.058,.722],[.194,.717],[.297,.65],[.409,.716],[.581,.713],[.674,.614],[.697,.386],[.634,.276],[.498,.242],[.287,.336],[.129,.298],[.012,.391],[-.043,.481],[-.598,.492]];
      for(let j=0;j<outline.length;j++){
        const pt=([z,h],x)=>[x,h,z];
        const a=outline[j],b=outline[(j+1)%outline.length];
        face([pt(a,-.464),pt(b,-.464),pt(b,-.288),pt(a,-.288)],d);
        for(let x of [-.466,-.287])face([[x,.538,.14],pt(a,x),pt(b,x)],bronzeDeep);
        bar(pt(a,-.471),pt(b,-.471),.014,.017,glint);
      }
      handle([-.374,.653,.091],.119,.146,c);
      contact(-.369,.043,.203,1.243,.779,0,.243);
      break;
    }
    case 'carioca-1307380772':{
      frame(0,0,-1.861);
      const c='#66503c',d='#392f26',l='#946e47';
      block(0,.437,-.113,2.847,.127,.616,shade);
      for(let k of sides)block(k*1.07,.169,-.104,.228,.423,.439,grey);
      contact(0,-.113,2.844,.616,.497);
      post(-.302,.062,.346,1.386);
      for(let j=0;j<2;j++)bar([.268,.504,-.247+j*.072],[1.178-j*.241,.504,-.247+j*.072],.008,.014,ash);
      block(-.267,.558,-.039,.418,.161,.313,c);
      profiles([[.538,.166,.142,-.271,-.114],[.763,.145,.119,-.268,-.093],[1.032,.191,.121,-.254,-.019],[1.102,.089,.078,-.249,.021]],c,19);
      lapels([-.245,.942,-.038],.186,l,d);
      trousers([-.158,.604,-.038],[-.133,.533,.342],[-.133,.067,.397],.09,c,d);
      trousers([-.369,.604,-.042],[-.106,.678,.348],[.119,.213,.57],.091,c,d);
      limb([-.406,1.004,-.038],[-.463,.785,.106],[-.11,.801,.382],.072,c);
      limb([-.099,1.023,-.016],[-.023,.799,.151],[-.173,.806,.382],.07,c);
      book(-.161,.764,.339,.259,.232,d,bronzeLight);
      palm([-.153,.812,.381],.083,l);palm([-.114,.823,.349],.083,c);
      portrait([-.187,1.228,.114],.238,l,d,.354);
      glasses([-.188,1.229,.114],.239,d);
      oval(-.186,1.256,.065,.089,.086,.072,c,0,0,9);
      break;
    }
    case 'carioca-4226867597':{
      frame(0,0,.602);
      const c='#655340',d='#43382c',l='#8f714b';
      post(0,0,.301,1.856);
      trousers([-.127,.897,0],[-.132,.491,.153],[-.174,.064,.257],.109,c,d);
      trousers([.117,.912,.009],[.109,.467,-.067],[.17,.064,-.236],.106,c,d);
      profiles([[.883,.189,.121],[1.139,.16,.119],[1.39,.201,.129],[1.503,.221,.104],[1.56,.081,.069]],c,19,.043);
      face([[-.082,1.55,.087],[.077,1.559,.089],[.004,1.254,.151]],d);
      for(let k of sides)chip([k*.104,1.555,.088],[k*.061,1.409,.139],.029,l,.01);
      portrait([.014,1.686,.035],.241,l,d);
      swept([.014,1.686,.035],.251,d);
      limb([-.188,1.454,.041],[-.271,1.144,.14],[-.31,1.432,.253],.073,c,.512);
      limb([.189,1.464,.012],[.29,1.16,.031],[.269,.851,.097],.078,c,.461);
      for(let k of sides)beam([k*.184,1.472,.028],[k*.243,1.273,.062],.088,c,.083);
      // Full instrument, offset at the shoulder and tapered toward the nut.
      const p=(x,y,z)=>[-.398+x+.136*y,.724+y,.18+z-.043*y];
      const bout=[.029,.158,.19,.194,.18,.132,.119,.14,.153,.131,.061];
      for(let j=0;j<10;j++){
        const y=.058*j,a=bout[j],b=bout[j+1];
        plate([p(-a,y,.047),p(a,y,.047),p(b,y+.058,.047),p(-b,y+.058,.047)],[0,0,-.109],l,d);
      }
      beam(p(0,.391,.043),p(0,.391,.057),.069,d,.069,14);
      bar(p(0,.547,.019),p(0,1.104,.029),.077,.058,d);
      bar(p(0,1.107,.032),p(0,1.227,.027),.107,.044,c);
      for(let i=-1;i<=1;i++)bar(p(.022*i,.184,.064),p(.022*i,1.149,.072),.005,.005,brass);
      for(let k of sides)for(let j=0;j<3;j++)facet(p(.067*k,1.118+.039*j,.022),.023,.012,.009,bronzeLight);
      break;
    }
    case 'carioca-331385780':{
      frame(0,0,.461);
      const c='#46544c',l='#748576',d='#35433e';
      disk(0,0,-.126,.312,1.499,ash,1.477,23);
      disk(0,0,.186,.11,1.291,paleStone,1.276,23);
      disk(0,0,.296,.591,1.141,marble,1.112,23);
      disk(0,0,.887,.113,1.228,paleStone,1.218,23);
      post(0,0,1.217,1.001);
      plaque(0,.593,1.122,.816,.377);
      profiles([[1,.659,.711,0,-.216],[1.169,.639,.667,0,-.182],[1.788,.519,.418,0,-.082],[2.247,.308,.281],[2.436,.203,.157],[2.717,.252,.189],[2.914,.267,.162],[3.014,.102,.079]],c,34,.091);
      for(let j=-4;j<=4;j++){
        const a=j*.349;
        tube([[.214*sin(a),2.358,.184*cos(a)],[.507*sin(a+.179),1.825,-.068+.427*cos(a+.179)],[.631*sin(a),1.075,-.161+.689*cos(a)]],.029,l,false,5,8);
      }
      for(let k of sides)oval(k*.236,2.824,.036,.123,.159,.12,c,0,0,9);
      limb([-.257,2.891,.024],[-.456,2.539,.124],[-.673,2.52,.387],.094,c);
      palm([-.679,2.514,.394],.126,l);
      limb([.243,2.865,.036],[.351,2.567,.041],[.086,2.401,.224],.104,c);
      portrait([.014,3.258,.088],.356,l,d,.436);
      oval(.017,3.39,.031,.159,.108,.179,d,0,0,11);
      oval(.003,3.282,-.12,.104,.119,.113,c,0,0,9);
      tube([[-.127,2.982,.068],[.007,2.8,.2],[.161,2.967,.072]],.014,l,false,6,10);
      facet([0,2.799,.212],.043,.051,.016,l);
      break;
    }
    case 'carioca-9733722688':{
      frame(0,0,-2.877);
      const c='#805e3f',l='#ad8253',d='#533e2d';
      for(let j=-1;j<=1;j++){
        const y=j<0?.492:j>0?.309:.8;
        slab(j*.928,0,.913,1.093,y,j?grey:ash);
        glyphs(j<0?'2':j>0?'3':'1',.928*j,y*.548,.554,j?.188:.308,marble);
      }
      for(let k of sides){
        trousers([k*.11,1.617,0],[k*.156,1.243,.016],[k*.183,.866,k*.063],.117,c,d);
        bar([k*.181,.913,k*.061],[k*.181,1.484,.006],.023,.031,l);
      }
      profiles([[1.542,.193,.137],[1.738,.175,.124],[1.987,.197,.131],[2.167,.223,.107],[2.248,.118,.093]],c,16,.041);
      disk(0,0,1.722,.047,.181,d,.182,14);
      bar([0,1.694,.125],[0,2.202,.124],.015,.014,d);
      for(let k of sides){
        block(.104*k,2.119,.104,.132,.076,.018,l);
        block(.089*k,1.989,.124,.099,.047,.021,d);
      }
      portrait([-.018,2.389,.044],.248,l,d);
      swept([-.018,2.389,.044],.256,d);
      curls([-.018,2.403,.044],.196,d,11);
      limb([-.196,2.137,.037],[-.362,2.359,.057],[-.411,2.646,.049],.091,c,.484);
      limb([.189,2.124,.04],[.389,2.336,.041],[.546,2.584,.112],.091,c,.496);
      const cloth=(u,v)=>[-.41-.491*u+.126*v,2.658-.167*u-1.037*v,.062+.106*sin(8*u+3*v)];
      grid(12,9,cloth,bronzeDeep);
      face([[.514,.173],[.899,.471],[.534,.756],[.119,.428]].map(([u,v])=>add(cloth(u,v),[0,0,.079])),bronzeLight);
      beam([-.615,2.112,.111],[-.614,2.113,.128],.113,d,.111,15);
      break;
    }
    case 'carioca-9740292576':{
      frame(0,0,.948);
      const c='#77614e',d='#433a30',l='#9a7853';
      for(let j=-2;j<=2;j++){
        block(j*.517,.182,-.163+.034*j*j,.533,.49,.556,ash,-.132*j);
        block(j*.517,.467,-.164+.034*j*j,.545,.109,.637,shade,-.132*j);
        contact(j*.517,-.166+.034*j*j,.519,.619,.517,-.132*j);
      }
      post(-.253,.014,.371,1.397);
      figure(.948,-.276,0,-.039,.07);
      profiles([[.297,.157,.149,.063,.346],[.596,.206,.347,.039,.153],[.746,.179,.187,0,.039],[.917,.139,.124],[1.076,.193,.125],[1.131,.114,.079]],c,21,.046);
      for(let k of sides){
        beam([.067+.061*k,.479,.367],[.121+.061*k,.114,.481],.058,c,.044);
        shoe([.119+.067*k,.054,.496],.677,d);
        limb([k*.164,1.055,.045],[k*.218,.803,.127],[k*.123,.753,.349],.068,c);
      }
      book(.013,.731,.316,.328,.221,d,l,true);
      portrait([.038,1.244,.086],.227,l,d);
      oval(.034,1.303,.021,.117,.096,.119,d,0,0,10);
      for(let k of sides)for(let j=0;j<4;j++)tube([[.028,1.367,.126-.027*j],[.038+.109*k,1.308,.117-.028*j],[.037+.127*k,1.195,.078-.026*j],[.023+.137*k,1.068,.022-.027*j]],.014,c,false,5,8);
      figure(.948,.341,0,-.081,-.476);
      oval(0,.643,.011,.136,.15,.211,d,0,0,12);
      oval(.014,.837,.143,.121,.122,.126,c,0,0,10);
      oval(.012,.81,.232,.073,.063,.119,l,0,0,9);
      facet([.011,.837,.349],.034,.028,.034,oxide);
      for(let k of sides){
        oval(.134*k,.802,.113,.045,.123,.082,d,.161*k,0,9);
        beam([.081*k,.699,.089],[.079*k,.536,.244],.041,c,.033);
        oval(.069*k,.559,.243,.039,.022,.057,l,0,0,8);
        facet([.062*k,.864,.244],.012,.017,.012,black);
      }
      tube([[-.024,.661,-.144],[-.144,.646,-.207],[-.186,.772,-.196]],.024,c,false,5,9);
      break;
    }
    case 'carioca-10205645444':{
      frame(0,0,-.442);
      const c='#655340',l='#987653',d='#4a3a2c';
      slab(0,0,1.126,.99,.129,ash);
      contact(0,0,.636,.623,1.901);
      for(let k of sides)trousers([.109*k,.987,0],[.124*k,.558,.086-.112*k],[.131*k,.201,-.119*k],.097,c,d);
      coat([0,.135,0],1.808,c,d,.394);
      portrait([-.012,1.793,.028],.241,l,d,.431);
      swept([-.012,1.793,.028],.249,c,-1);
      limb([-.206,1.467,.043],[-.298,1.169,.091],[-.371,1.326,.371],.078,c,.446);
      pointHand([-.371,1.326,.371],[-.447,1.392,.479],.118,l);
      limb([.209,1.44,.032],[.272,1.136,.06],[.124,1.167,.191],.081,c);
      folio(.103,1.124,.203,.279,.371,l,d);
      glyphs('O GLOBO',.102,1.266,.251,.041,d);
      palm([.181,1.153,.246],.074,c);
      break;
    }

    case 'carioca-1072120928':{
      const t=-.788,c='#364f46',l='#577566',d='#2a3e39';
      frame(0,0,t);
      // Keep the pool level across the sloping plaza and seat its downhill edge.
      let low=0,high=0;
      for(let i=0;i<58;i++){
        const a=tau*i/58,g=grade(16.393*sin(a),16.393*cos(a));
        low=Math.min(low,g);
        high=Math.max(high,g);
      }
      const bottom=Math.min(-.299,low-high-.12);
      disk(0,0,bottom,.214-bottom,16.393,grey,16.378,58);
      disk(0,0,.213,.062,15.903,'#67878a',15.903,58);
      hoop(0,.269,0,16.129,.244,shade,PI/2,0,57);
      post(0,0,16.393,high+.513);
      for(let i=0;i<4;i++)disk(0,0,.253+i*.171,.183,4.558-i*.342,ash,4.558-i*.342,31);
      profiles([[.961,2.271,2.271],[1.211,2.139,2.139],[1.399,1.511,1.511],[2.023,1.181,1.181],[4.118,.897,.897],[4.511,1.519,1.519],[4.952,1.112,1.112],[6.711,.512,.512],[8.913,.383,.383],[9.612,.196,.196],[9.993,.107,.107]],d,16);
      for(let [y,r]of [[4.428,3.153],[6.683,2.313],[9.034,1.297]]){
        profiles([[y-.521,r*.388,r*.388],[y-.216,r*.753,r*.753],[y-.073,r,r],[y+.076,r,r],[y+.039,r*.932,r*.932]],l,29);
        around(18,a=>chip(radial(a,.419*r,y-.491),radial(a,.968*r,y-.103),.063,c,.038));
        disk(0,0,y+.026,.018,r*.918,'#537877',r*.918,28);
      }
      around(4,a=>{
        side(t,a);
        block(0,.852,3.557,1.076,1.169,1.582,shade);
        profiles([[1.434,.458,.377,0,3.549],[1.798,.289,.278,0,3.549],[2.062,.385,.368,0,3.549],[2.527,.167,.167,0,3.549]],ash,8);
        facet([0,2.729,3.561],.206,.291,.219,paleStone);
        for(let k of sides)chip([k*.19,2.377,3.61],[k*.462,2.888,3.341],.176,paleStone,.042);
        profiles([[1.202,.528,.431,0,1.624],[2.388,.366,.43,0,1.557],[2.722,.302,.241,0,1.541],[3.403,.468,.34,0,1.523]],c,9,.089);
        facet([0,3.747,1.532],.292,.398,.302,l);
        for(let k of sides){
          chip([k*.329,3.314,1.41],[k*.714,3.687,1.624],.197,c,.138);
          chip([k*.713,3.687,1.624],[k*.436,4.091,1.56],.151,l,.081);
          chip([0,4.617,.869],[k*.443,6.221,.89],.338,c,.191);
        }
        facet([0,5.646,1.071],.363,.557,.343,l);
        for(let j=-2;j<=2;j++)chip([.104*j,5.496,1.284],[.075*j,4.777+.058*j*j,1.172],.092,c,.039);
        crowd([0,6.711,.551],1.778,l,d,[[-.091,.039],[.114,.056]],[[-.123,.922,.071,-.19,1.113,.047],[.173,.965,.062,.19,1.128,.058]]);
      });
      for(let i=1;i<vertices.length;i+=3)vertices[i]+=high;
      break;
    }
    case 'carioca-677594843':{
      const t=-1.05,c='#40594f',d='#253c34',l='#74927d';
      frame(0,0,t);
      for(let i=0;i<3;i++)trim(i*.211-.169,2.361-i*.231,2.361-i*.231,.991-i*.088,.383,i===1?shade:grey);
      post(0,0,2.139,.642);
      trim(.638,1.61,1.61,.739,.381,c);
      trim(1.019,1.294,1.294,.623,1.496,shade);
      trim(2.515,1.351,1.351,.621,.262,ash);
      profiles([[2.771,1.076,1.076],[3.001,.997,.997],[3.465,.779,.779],[7.446,.604,.604],[8.049,.718,.718],[11.498,.398,.398],[11.803,.619,.619],[12.514,.446,.446],[13.301,.333,.333],[13.472,.437,.437]],ash,16);
      post(0,0,1.332,2.811);
      post(0,0,.78,13.4);
      for(const [h,r]of [[2.882,1.062],[3.382,.832],[7.408,.799],[7.842,.81],[11.641,.612],[12.168,.631],[13.274,.492]])disk(0,0,h,.198,r,c,r*1.056,16);
      around(6,a=>{
        side(t,a);
        const run=[[0,7.566,.64],[0,7.892,1.223],[0,7.986,2.015],[0,7.706,2.316],[0,7.431,2.262]];
        tube(run,.078,c,false,5,9);
        tube([[0,7.419,.738],[0,7.127,1.541],[0,7.627,1.754],[0,7.76,1.439],[0,7.487,1.415]],.051,d,false,5,9);
        chip([0,7.466,2.266],[0,7.212,2.266],.091,c,.183);
        oval(0,6.947,2.266,.258,.346,.258,cream,0,0,8);
        facet([0,6.598,2.266],.089,.13,.089,c);
        for(let j=0;j<6;j++){
          const p=(u,v)=>[u,3.571+.582*j+v,.819-.031*j];
          for(let k of sides)chip(p(0,0),p(.183*k,.592),.081,c,.018);
        }
      });
      around(4,a=>{
        side(t,a+.37);
        block(0,1.794,1.318,.858,.906,.094,c);
        bar([0,1.428,1.394],[0,2.207,1.394],.046,.024,l);
        for(let k of sides)face([[.026*k,1.688,1.411],[.376*k,1.733,1.411],[.026*k,2.136,1.411]],l);
        tube([[0,11.891,.541],[0,12.558,1.231],[0,12.771,1.844],[0,12.274,2.155]],.118,c,false,6,11);
        chip([.009,12.321,2.142],[.003,12.108,2.295],.177,l,.092);
        for(let k of sides)facet([.124*k,12.281,2.244],.034,.048,.041,d);
        chip([0,12.156,2.256],[0,11.784,2.259],.039,c,.154);
        oval(0,11.541,2.259,.246,.314,.246,cream,0,0,8);
        facet([0,11.249,2.259],.083,.138,.083,d);
      });
      for(let a of [0,.83,1.56,2.321])hoop(0,14.205,0,.753,.046,c,0,a,18);
      hoop(0,14.205,0,.759,.069,l,1.203,0,18);
      hoop(0,14.205,0,.759,.041,d,1.569,0,18);
      break;
    }
    case 'carioca-368659554':{
      const t=passeio.yaw,c='#425b4c',d='#2a4236',l='#658976';
      frame(0,0,t);
      // OSM 368659554, facing footway 1072002259. Estimated courses,
      // planted mound and ironwork from frontal and return views, including
      // https://f.i.uol.com.br/fotografia/2025/08/11/1754948472689a6378a9b83_1754948472_3x2_rt.jpg
      // Public belvedere, outside throughout. The long OSM lines include
      // the garden approaches. Only the last run climbs beside the bank.
      // https://ogimg.infoglobo.com.br/in/22103625-68a-a6a/FT1086A/420/passeio-publico.jpg
      // https://hpip.org/pt/Heritage/Details/845
      if(!outlineOnly){
        const {left,right,front,back,toe,axes,half}=passeio;
        const stone='#beb7a8',edge='#d7d1c4',metal='#36433f',ashlar='#948e83';
        const width=right-left,depth=front-back,m=(left+right)/2,n=(front+back)/2;
        let low=-.4,top=1.3;
        for(let i=0;i<=20;i++)for(let j=0;j<=7;j++){
          const h=grade(left+width*i/20,back+depth*j/7);
          top=Math.max(top,h+.12);low=Math.min(low,h-.24);
        }
        for(const a of axes){
          const start=grade(a,toe);
          top=Math.max(top,start+1.3);
          low=Math.min(low,start-.55);
        }
        function mass(a,b,w,d,h,ink){
          block(a,(low+h)/2,b,w,h-low,d,ink);
          contact(a,b,w,d,h,0,low,'roof');
        }
        // A single supported surface with stone inset panels. No doubled
        // road or second raised floor under the patterned walking field.
        block(m,(low+top-.045)/2,n,width,top-.045-low,depth,ashlar);
        block(m,top-.025,n,width,.04,depth,edge);
        for(const k of sides){
          block(m,top-.0025,n+k*(depth-.5)/2,width,.005,.5,stone);
          block(m+k*(width-.5)/2,top-.0025,n,.5,.005,depth-1,stone);
        }
        contact(m,n,width,depth,top,0,low,'roof');
        const dx=(width-1)/48,dz=(depth-1)/14;
        for(let i=0;i<48;i++)for(let j=0;j<14;j++){
          const a=left+.5+i*dx,b=back+.5+j*dz;
          face([[a,top,b],[a,top,b+dz],[a+dx,top,b+dz],[a+dx,top,b]],
            (i+j)%2?'#827f78':'#d1cabc');
        }
        for(const a of axes){
          const start=grade(a,toe),count=Math.max(8,Math.ceil((top-start)/.17));
          const run=(toe-front)/count,rise=(top-start)/count;
          for(let i=0;i<count;i++){
            const b=toe-run*(i+.5),h=start+rise*(i+1);
            mass(a,b,2*half,run,h,i%2?stone:'#b2aea5');
            block(a,h-.035,b+run/2+.004,2*half,.07,.008,edge);
            for(const k of sides){
              const u=a+k*(half-.15);
              block(u,h+.09,b,.3,.18,run,ashlar);
              const end=i===0||i===count-1;
              if(end){
                block(u,h+.54,b,.32,.74,.32,stone);
                block(u,h+.95,b,.39,.08,.39,edge);
              }else{
                disk(u,b,h+.18,.24,.104,edge,.06,8);
                disk(u,b,h+.42,.17,.06,stone,.114,8);
                disk(u,b,h+.59,.23,.114,edge,.057,8);
              }
              contact(u,b,.34,run,h+(end ? .99:.94),0,h);
            }
          }
          for(const k of sides){
            const u=a+k*(half-.15);
            bar([u,start+rise+.87,toe-run/2],[u,top+.87,front+run/2],.28,.14,edge);
          }
        }
        // Central masonry behind the fountain. The iron screen keeps the
        // ornamental bank separate from the through route above it.
        mass((axes[0]+axes[1])/2,(front-2.7)/2,axes[1]-axes[0]-2*half,-2.7-front,top,stone);
        function screen(a,b,w,side=false){
          const beam=(u,h,len,height,d,ink)=>block(a+(side?0:u),top+h,b+(side?u:0),
            side?d:len,height,side?len:d,ink);
          beam(0,.085,w,.17,.28,stone);
          for(const h of [.25,.91,1.02])beam(0,h,w,.045,.066,metal);
          const bays=Math.ceil(w/2.3);
          for(let i=0;i<=bays*9;i++){
            const pier=i%9===0;
            beam(w*(i/(bays*9)-.5),.61,pier ? .085:.027,pier ? .92:.81,pier ? .085:.027,metal);
          }
          contact(a,b,side?.28:w,side?w:.28,top+1.07,0,top);
        }
        screen(m,back+.15,width);
        for(const a of [left+.15,right-.15])screen(a,n,depth-.56,true);
        const [a,b]=axes;
        for(const [u,v] of [[left,a-half],[a+half,b-half],[b+half,right]])
          screen((u+v)/2,front-.15,v-u);
        for(const u of axes){
          const v=back+1.65;
          for(const k of sides)block(u+k*.93,top+.18,v,.31,.36,.52,ashlar);
          block(u,top+.44,v,2.78,.16,.64,edge);
          contact(u,v,2.78,.64,top+.52,0,top);
          if(store&&offset){
            const ct=cos(t),st=sin(t);
            const matrix=new T.Matrix4().makeRotationY(t).setPosition(x+u*ct+v*st,base+top,z+v*ct-u*st);
            addBench(parent,matrix,offset,{get inside(){
              const p=G.player?.pos;
              if(!p||Math.abs(p.y-offset.y-base-top)>.65)return false;
              const X=p.x-offset.x-x,Z=p.z-offset.z-z,f=X*st+Z*ct-v;
              return Math.abs(X*ct-Z*st-u)<=1.1&&((G.player.seat?.bench&&Math.abs(f)<.16)||(f>=.8&&f<=1.26));
            }});
          }
        }
      }
      const center=-1.824,panels=24,half=PI/(2*panels);
      const arc=(u,r,h)=>[r*sin((u-.5)*PI),h,r*cos((u-.5)*PI)+center];
      const toe=4.43,lip=4.298,inside=3.99,bed=.179,cap=.724;
      const stones=['#aba298','#9d968b','#b4aa9b','#a69b8e'];
      // One level tread around the curved basin. Bury its skirt in the
      // sampled garden grade instead of stretching a flat disc over a slope.
      const course=[
        [toe,.124],[4.29,.124],[4.26,.218],[4.19,.284],[4.18,.53],
        [4.23,.586],[lip,.608],[lip,cap],[inside,cap],[inside,bed]
      ];
      grid(panels,1,(u,v)=>arc(u,inside*v,bed),grey);
      function section(i){
        const u=i/panels,[a,,b]=arc(u,toe,0);
        return [[a,Math.min(-.12,grade(a,b)-.11),b],...course.map(([r,h])=>arc(u,r,h))];
      }
      // The same chords define masonry and tangent contacts. Full widths
      // are passed to contact(). Local +X rotates towards -Z.
      let prev=section(0);
      face(prev,ash);
      for(let i=0;i<panels;i++){
        const next=section(i+1);
        for(let j=1;j<next.length;j++){
          const ink=j===3||j===6?slate:j===8?shade:stones[(i*3+j)%4];
          face([prev[j-1],prev[j],next[j],next[j-1]],ink);
        }
        const u=(i+.5)/panels,a=(u-.5)*PI;
        for(const [inner,outer,h] of [[lip,toe,.124],[inside,lip,cap]]){
          const [x,,z]=arc(u,(inner+outer)*cos(half)/2,0);
          contact(x,z,2*outer*sin(half),(outer-inner)*cos(half),h,a);
        }
        prev=next;
      }
      face(prev,ash);
      // The dry floor ends beneath the coping. Keep its former rectangular
      // front corners away from the grass at (+/-2,2.20).
      for(let j=0;j<16;j++){
        const z=(j+.5)*inside/16;
        contact(0,center+z,2*Math.sqrt(inside*inside-z*z),inside/16,bed);
      }
      slab(0,-1.95025,8.754,1.4995,.389,ash);
      block(0,1.091,-1.94,3.8,1.477,1.134,aged);
      block(0,1.902,-1.94,3.84,.213,1.298,shade);
      contact(0,-1.94,3.84,1.34,2.009);
      block(0,2.403,-1.781,1.589,1.092,1.377,ash);
      block(0,2.947,-1.781,1.858,.163,1.611,paleStone);
      profiles([[3.022,.357,.357,0,-1.78],[3.219,.254,.254,0,-1.78],[3.614,.548,.548,0,-1.78],[3.91,.379,.379,0,-1.78],[4.024,.472,.472,0,-1.78],[4.121,.471,.471,0,-1.78]],shade,14);
      // Stone shoulders and iron panels beside the planted bank. Stop
      // short of the public paths. These are not additional walkable stairs.
      const iron='#404746';
      for(const k of sides){
        const point=(u,h,z)=>[k*(1.86+2.34*u),1.97-1.29*u+h,z];
        const front=-1.255,back=-2.55;
        for(const z of [front,back])
          face([point(0,0,z),point(1,0,z),[4.2*k,.18,z],[1.86*k,.18,z]],'#c8c1b1');
        face([point(0,0,front),point(1,0,front),point(1,0,back),point(0,0,back)],grey);
        face([point(1,0,front),point(1,0,back),[4.2*k,.18,back],[4.2*k,.18,front]],ash);
        for(const h of [.035,.17,.81])bar(point(0,h,front),point(1,h,front),.052,.062,iron);
        for(let i=0;i<=12;i++){
          const u=i/12;
          bar(point(u,0,front),point(u,.82,front),.028,.032,iron);
          if(i%3===0)facet(point(u,.84,front),.058,.076,.058,slate);
        }
        for(let i=0;i<6;i++){
          const [x,y,z]=point((i+.5)/6,.84,front);
          contact(x,z,.39,.1,y);
          contact(x,(front+back)/2,.39,front-back,y-.84);
        }
        block(k*1.81,1.49,-1.37,.29,2.18,.38,ash);
        block(k*1.81,2.59,-1.37,.38,.11,.44,shade);
        for(let i=0;i<6;i++){
          const w=1.18/6,u=(i+.5)/6,h=2.52+.35*(1-u)**3+.09*u**6;
          block(k*(.62+1.18*u),(h+1.96)/2,-1.9,w,h-1.96,1.36,aged);
          contact(k*(.62+1.18*u),-1.9,w,1.36,h);
        }
        for(const z of [-1.19,-2.61]){
          const scroll=u=>[k*(.62+1.18*u),2.52+.35*(1-u)**3+.09*u**6,z];
          tube(path(13,u=>scroll(u*13/12)),.066,shade,false,6,12);
        }
      }
      contact(0,-1.781,1.589,1.377,2.949);
      contact(0,-1.781,1.858,1.611,3.0285,0,2.8655);
      post(0,-1.78,.47,4.121,3.028);
      // Raised granite edging and the overlapping fan of purple foliage.
      // Leave the foreground silhouettes of both cast animals unobscured.
      const bank=(u,v,h)=>{
        const a=(u-.5)*PI;
        return [2.78*v*sin(a),h,-1.08+3.16*v*cos(a)];
      };
      grid(24,1,(u,v)=>bank(u,1,bed+.55*v),ash);
      grid(24,4,(u,v)=>bank(u,v,.729+.54*(1-v)**2),grey);
      for(let i=0;i<10;i++){
        const z=(i+.5)/10;
        contact(0,-1.08+3.16*z,5.56*Math.sqrt(1-z*z),.316,.73+.54*(1-z)**2);
      }
      for(let i=0;i<64;i++){
        const u=(i*.618034)%1,v=.12+.81*((i*37)%64)/64;
        const [a,y,b]=bank(u,v,.73+.54*(1-v)**2);
        if(b>.84||Math.abs(a)<1.64&&b>-.25)continue;
        const h=.18+.26*(1-v);
        for(let j=0;j<6;j++){
          const ang=j*tau/6+i,dx=.29*cos(ang),dz=.25*sin(ang);
          face([[a,y-.035,b],[a+dx*.55-dz*.27,y+h*.67,b+dz*.55+dx*.27],
            [a+dx,y+h,b+dz],[a+dx*.55+dz*.27,y+h*.67,b+dz*.55-dx*.27]],
            ['#553344','#793f55','#484632','#71374e'][(i+j)%4]);
        }
      }
      // Match the castings to the raised stone bank, including the
      // supporting pad under the projecting jaws.
      block(0,.697,1.64,1.59,.182,.61,shade);
      contact(0,1.64,1.59,.61,.788);
      for(const k of sides){
        contact(k*.35,1.75,.77,.38,1.37+.081*k,.788);
        for(const u of [.18,.32,.46,.6,.74]){
          const x=k*(.442+1.335*sin(u*4.571)-.188*u);
          post(x,1.564-2.489*u,.245,1.29+.249*sin(u*3.331)+.081*k+.35*u**3,.73);
        }
      }
      for(let k of sides){
        const spine=u=>[k*(.442+1.335*sin(u*4.571)-.188*u),1.076+.249*sin(u*3.331)+.081*k+.35*u**3,1.564-2.489*u];
        const w=u=>u<.21?.186+.18*u:.344*Math.max(0,1.039-u)**.561;
        grid(28,10,(u,v)=>add(spine(u),[w(u)*cos(tau*v),w(u)*sin(tau*v),.327*w(u)*cos(tau*v)*k]),c);
        const a=spine(.022);
        oval(...add(a,[-k*.263,.157,.226]),.437,.148,.208,c,k*.187,-.228,10);
        oval(...add(a,[-k*.242,-.088,.223]),.436,.097,.194,d,-k*.15,0,10);
        for(let j=0;j<6;j++)chip(add(a,[-k*(.086+j*.087),-.053,.393]),add(a,[-k*(.086+j*.087),.054,.397]),.026,aged,.004);
        facet(add(a,[0,.22,.296]),.071,.068,.074,l);
        for(let j=0;j<17;j++){
          const u=.131+.049*j;
          for(let i of sides)facet(add(spine(u),[i*.433*w(u),w(u)*.818,0]),.063,.085,.068,l);
        }
        for(let u of [.239,.501])for(let i of sides){
          const p=spine(u),b=add(p,[i*.53,-.114,.113]),f=add(p,[i*.491,-.316,.351]);
          chip(p,b,.149,c,.102);chip(b,f,.109,c,.062);
        }
      }
      break;
    }
    case 'carioca-2100402868':{
      frame(0,0,-1.712);
      const c='#79614b',d='#49382b',l='#ab895b';
      post(0,0,.378,1.896);
      for(let k of sides){
        trousers([k*.133,.827,.019],[k*.199,.439,.078],[k*.266,.067,.058*k],.136,c,d);
        for(let j=0;j<3;j++)bar([k*.291,.291-.056*j,.067*k],[k*.184,.291-.056*j,.111],.029,.029,l);
      }
      profiles([[.627,.271,.218],[.964,.256,.232],[1.167,.282,.206],[1.375,.241,.146],[1.441,.11,.077]],c,16,.037);
      portrait([0,1.557,.05],.26,l,d,.431);
      glasses([0,1.557,.05],.279,d);
      hat([0,1.55,.05],.341,c,d);
      disk(0,.05,1.761,.131,.147,c,.159,12);
      curls([0,1.444,-.038],.361,d,16);
      for(let j=-3;j<=3;j++)chip([j*.035,1.399,.111],[j*.075,1.275+.006*j*j,.207],.052,l,.061);
      limb([-.224,1.329,.074],[-.39,1.06,.118],[-.219,1.232,.316],.091,c,.591);
      beam([-.244,1.109,.343],[-.128,1.434,.231],.029,d,.027);
      oval(-.117,1.466,.222,.062,.064,.067,d,0,0,9);
      limb([.204,1.316,.023],[.327,1.112,.09],[.426,1.246,.237],.088,c,.592);
      beam([.411,1.368,.237],[.463,.814,.286],.031,l,.133,8);
      facet([.469,.804,.293],.129,.184,.087,l);
      facet([.487,.789,.374],.024,.024,.024,d);
      for(let k of sides)chip([.423,1.344,.247],[.447+.083*k,1.527,.255],.018,bronzeLight,.044);
      beam([.086,1.154,.194],[.157,1.167,.456],.029,c,.102);
      facet([.161,1.165,.466],.09,.081,.026,d);
      break;
    }

    case 'carioca-332517973':{
      const t=-.257,c='#384b41',l='#577568',d='#293835';
      frame(0,0,t);
      for(let i=0;i<4;i++){
        const a=4.136-i*.283;
        trim(-.171+.262*i,a,a,.583*a,.446,i%2?ash:shade);
      }
      post(0,0,4.082,1.073);
      trim(1.047,2.658,2.658,1.573,.354,aged);
      trim(1.401,2.312,2.312,1.354,2.344,paleStone);
      trim(3.745,2.538,2.538,1.484,.274,ash);
      post(0,0,2.359,4.051);
      profiles([[4.017,1.911,1.911],[4.256,1.893,1.893],[4.477,1.497,1.497],[8.357,1.276,1.276],[8.633,1.597,1.597],[8.887,1.618,1.618],[9.093,1.214,1.214]],marble,24);
      post(0,0,1.551,9.164);
      around(8,(u,j)=>{
        side(t,u);
        if(!j){
          block(0,2.528,2.362,1.817,1.216,.158,d);
          for(let i=-2;i<=2;i++){
            const x=i*.313,h=2.831-.221*(i%2);
            chip([x-.233,h-.239,2.417],[x+.266,h-.197,2.469],.121,l,.044);
            bar([x,h-.216,2.461],[x,h+.23,2.461],.033,.032,c);
          }
          glyphs('RIACHUELO',0,3.448,2.335,.205,d);
        }else{
          beam([0,2.639,2.278],[0,2.639,2.414],.509,c,.521,13);
          facet([0,2.691,2.427],.247,.341,.122,l);
          chip([-.31,2.414,2.454],[.286,2.383,2.476],.103,patina);
          marks(.04,1.888,2.326,.864,.191,2,c);
        }
      });
      for(let k of sides){
        side(t,k*PI/2,2.794);
        crowd([0,1.092,0],2.681,c,l,[[-.084,.048],[.073,-.064]],[[-.173,.613,.12,-.014,.494,.172],[.162,.803,.082,.129,.931,.116]]);
        for(let i of sides)for(let j=0;j<7;j++){
          const p=[.144*i,2.877,-.072];
          chip(p,[i*(1.127-.062*j),4.443-.216*j,-.187],.154,c,.031);
        }
      }
      frame(0,0,t);
      for(let k of sides)trousers([k*.147,10.694,0],[k*.232,9.943,.137*k],[k*.316,9.217,.231*k],.178,c,d);
      coat([0,9.089,0],3.161,c,d,.332);
      portrait([0,11.924,.07],.472,l,d);
      swept([0,11.924,.07],.46,c);
      for(let k of sides){
        oval(k*.337,11.53,.031,.178,.082,.169,l,0,0,8);
        chip([.146*k,11.846,.228],[.209*k,11.703,.231],.051,c,.027);
      }
      limb([-.318,11.449,.041],[-.746,11.924,.103],[-.962,12.616,.197],.141,c);
      limb([.313,11.431,.069],[.411,10.971,.083],[.296,10.428,.106],.139,c);
      oval(-1.05,12.747,.184,.467,.107,.319,d,.368,0,12);
      oval(-1.083,12.869,.133,.293,.211,.226,c,.321,0,10);
      break;
    }
    case 'carioca-1189899012':{
      const t=.227,c='#44594f',d='#293833',l='#698274';
      frame(0,0,t+PI/6);
      for(let i=0;i<3;i++)disk(0,0,i*.204-.197,.412,5.741-i*.42,i%2?ash:grey,5.741-i*.42,6);
      disk(0,0,.611,.399,4.448,shade,4.017,6);
      disk(0,0,1.01,2.433,3.77,paleStone,3.563,6);
      disk(0,0,3.443,.269,3.811,ash,3.949,6);
      disk(0,0,3.712,.288,3.929,shade,3.932,6);
      post(0,0,5.269,.639);
      post(0,0,3.819,3.997);
      around(6,(u,j)=>{
        side(t,u);
        if(j===1||j===5)glyphs(j===1?'1500':'1900',0,2.248,3.234,.469,d);
        else{
          block(0,2.211,3.228,2.338,1.311,.124,grey,0,0,-.063);
          marks(.208,2.244,3.328,1.874,.868,7,c);
        }
        facet([0,4.106,2.037],1.721,.549,1.286,c);
      });
      frame(0,0,t);
      const p=figure(t,0,4.426,.753);
      for(let k of sides){
        limb(p(k*.188,1.579,0),p(k*.235,.888,.111+.176*k),p(k*.336,.113,.176*k),.194,c,.548);
        shoe(p(k*.334,0,.176*k),1.274,d);
      }
      profiles([[5.663,.497,.389],[6.159,.363,.311],[6.533,.298,.242],[6.972,.487,.276],[7.22,.197,.153]],c,18,.095);
      head(...p(0,3.118,.047),.54,l,d);
      chip(p(0,3.068,.176),p(.011,2.668,.246),.152,d,.067);
      limb(p(-.437,2.511,.043),p(-.733,2.891,.178),p(-.852,3.318,.688),.163,c);
      limb(p(.407,2.517,.059),p(.577,1.966,.221),p(.478,1.424,.487),.169,c);
      oval(...p(.531,1.367,.525),.446,.162,.298,d,.339,0,10);
      beam(p(-.81,.021,.681),p(-.881,4.883,.685),.051,d,.044);
      flag(p(-.871,4.779,.682),-1.81,1.347,c,.258);
      facet(p(-.881,4.814,.68),.101,.125,.088,l);
      const monk=figure(t,-1.438,4.039,-.806,-1.087);
      profiles([[4.072,.562,.468],[4.944,.445,.402],[5.615,.348,.297],[6.17,.471,.261],[6.427,.178,.147]],c,18,.113);
      head(...monk(.029,2.67,.062),.442,l,d);
      for(let k of sides)limb(monk(k*.313,2.126,.033),monk(k*.43,1.612,.187),monk(k*.198,1.899,.496),.18,c);
      bar(monk(-.164,1.411,.543),monk(-.144,2.622,.529),.067,.059,d);
      bar(monk(-.464,2.361,.539),monk(.156,2.361,.532),.062,.072,d);
      figure(t,1.443,4.18,-.654,1.117);
      crowd([0,4.18,0],2.871,c,d,[[-.092,.079],[.148,-.049]],[[-.2,.528,.141,-.126,.654,.212],[.177,.619,.147,.113,.636,.213]],true);
      folio(0,6.047,.586,.642,.462,l,d);
      break;
    }
    case 'carioca-1189899030':{
      frame(0,0,2.257);
      const c='#dbd8ca',s='#bbb5a2',d='#918d82';
      slab(0,0,8.267,8.19,.396,shade);
      pedestal([[.396,6.997,6.923,.361,grey],[.757,5.312,5.411,.397,ash],[1.154,4.637,4.658,.288,shade]]);
      stone(1.441,4.258,4.191,4.286,ash,.665);
      block(0,5.898,0,3.196,.367,3.119,shade);
      contact(0,0,4.331,4.334,6.071);
      glyphs('SAO SEBASTIAO',0,2.266,1.987,.261,paleStone);
      profiles([[6.076,.493,.501,0,-.393],[8.464,.36,.374,-.233,-.398],[10.917,.447,.341,-.056,-.316],[13.056,.231,.306,.247,-.211]],d,11,.076);
      profiles([[8.768,.569,.392,.052,.173],[9.227,.481,.331,.094,.194],[9.661,.403,.286,.086,.198],[10.289,.531,.367,.024,.181],[10.801,.697,.395,-.083,.112],[11.108,.274,.212,-.112,.143]],c,18);
      for(let k of sides){
        const knee=[k*.395,7.642,.339-.217*k],foot=[k*.577,6.222,.171*k];
        limb([k*.294,8.879,.154],knee,foot,.332,c,.422);
        toes(foot[0],6.088,foot[2],1.545,c);
        oval(.344*k-.076,10.576,.446,.367,.214,.142,c,k*.141,0,9);
        limb([k*.514-.089,10.822,.102],[k*1.128,11.831,.032],[.164+.129*k,12.791,-.119],.237,c,.575);
        chip([.16+k*.168,12.699,-.098],[.276+k*.127,13.099,-.112],.121,c,.084);
      }
      profiles([[8.311,.632,.509,.047,.094],[8.933,.649,.471,.036,.151],[9.079,.503,.359,.048,.191]],s,23,.113);
      plate([[-.516,8.949,.431],[.552,8.817,.416],[-.362,7.963,.574]],[0,0,-.091],c,s);
      portrait([-.237,11.384,.354],.814,c,d,.368);
      swept([-.237,11.384,.354],.827,s);
      for(let i=0;i<3;i++)beam([.204,12.694+.067*i,-.169],[.227,12.764+.067*i,-.171],.364,s,.356,12);
      for(let [x,y,z,k]of [[.287,10.439,.448,1],[-.438,9.856,.332,-1],[.362,8.149,.262,1]]){
        const a=[x,y,z],b=[x+.727*k,y+.34,z+.792];
        beam(a,b,.021,d,.024,7);
        chip(b,add(b,[.156*k,.067,.169]),.058,d,.041);
      }
      break;
    }
    case 'carioca-1106862397':{
      frame(0,0,-1.318);
      const c='#517164',d='#30493f',l='#799785';
      slab(0,0,4.803,4.706,.269,grey);
      pedestal([[.269,4.286,4.171,.284,shade],[.553,3.866,3.868,.297,grey],[.85,3.49,3.45,.338,ash]]);
      stone(1.188,3.193,3.192,3.754,shade,.307);
      pedestal([[4.942,2.786,2.779,.249,ash],[5.191,2.966,2.949,.201,grey],[5.392,2.481,2.417,.184,d]]);
      contact(0,0,3.736,3.636,5.564);
      // Seat each line in the tapered granite face.
      for(let j=0;j<6;j++){
        const y=3.212+1.023*(.5-(j+.5)/6);
        marks(.186,y,1.596-.307*(y-1.188)/3.754,2.141,1.023/6,1,slate);
      }
      profiles([[5.562,.739,.657],[6.011,.693,.501,-.047,.071],[7.13,.481,.413,.063,.022],[7.986,.344,.313],[8.529,.469,.343],[8.837,.327,.238],[8.923,.161,.126]],c,23,.091);
      for(let j=-3;j<=3;j++)tube([[.107*j,7.943,.206],[.167*j,7.341,.369],[.219*j,6.289,.447],[.238*j,5.639,.493-.018*j*j]],.061,l,false,5,8);
      portrait([-.04,9.287,.103],.572,l,d);
      swept([-.04,9.287,.103],.598,c);
      curls([-.024,9.304,.087],.51,c,12);
      limb([-.414,8.613,.042],[-.698,8.071,.314],[-1.213,8.616,.636],.188,c);
      limb([.419,8.593,.061],[.699,8.045,.114],[.776,8.384,.511],.19,c);
      for(let k of sides){
        const x=.767+.419*k;
        beam([.613,6.057,.411],[x,9.312,.618],.045,d);
        grid(8,9,(u,v)=>[x+u*k*(.729-.167*v)+.157*sin(6*v),9.223-2.621*v-.473*u,.617+.287*sin(7*u+4*v)],k===1?c:l);
      }
      const stem=(u,x=0)=>[-1.213-.407*u+x,8.578+.918*u,.618];
      beam(stem(0),stem(1),.033,c,.013);
      for(let j=1;j<7;j++)for(let k of sides)chip(stem(.123*j),stem(.123*j+.187,.214*k),.051,c,.011);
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
