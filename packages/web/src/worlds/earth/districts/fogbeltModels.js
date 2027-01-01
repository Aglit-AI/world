import * as T from 'three';
import {teaGarden,pagodaPlaza,gardenCanopy} from './teaGarden.js';
import {sculpture,reliefFinish} from './artGeometry.js';

// Sculptural studies in World metres. See fogbeltArt for artwork, artist,
// material and location sources. Relief and fine detail are interpretive.
// Each model remains local to its own loaded cell.
const tau=2*Math.PI;
const {cos,sin,PI}=Math;

const white='#ecebe1';
const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const vec=p=>new T.Vector3(...p);

// One indexed mesh per work. A shared local frame keeps rotated details,
// ground contacts and the world collision shapes on the same axes.
fogbelt.pagodaPlaza=pagodaPlaza;
fogbelt.gardenCanopy=gardenCanopy;
export function fogbelt({id,x,z,work,outlineOnly},ground,{parent,addBench},store,offset){
  const kit=sculpture(x,z,ground,store,offset);
  const {base,vertices,rgb,indices,frame,grade,contact,post,shape,face,grid,block,oval,beam,disk,tube,hoop,path}=kit;
  const sides=[-1,1],iron='#45515a';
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
  const alabaster='#e0dfd1',shade='#aea99e',slate='#6b7270',foam='#b1dce0';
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
  const brass='#cd9b46',pale='#f1e7ce',shadow='#6a6257',steel='#868d92',indigo='#35526e';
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
  const paleStone='#d1c9b8',red='#a84933';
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
    const dict={A:'60 02 28 35',D:'06 01 15 57 76',1:'31 17 68',9:'02 25 53 30 58 86',5:'20 03 35 58 86',7:'02 27',
      M:'60 04 42 28',C:'20 06 68',L:'06 68',X:'08 26',' ':'',E:'20 06 68 34',R:'60 02 25 53 48',O:'02 28 86 60',
      F:'60 02 34',J:'02 17 76 63',N:'60 08 82',U:'06 68 82',S:'20 03 35 58 86',T:'02 17',I:'02 17 68',G:'20 06 68 85 54',W:'06 64 48 82',K:'06 32 38',Y:'04 24 47',B:'06 02 28 86 35',P:'06 02 25 53'};
    for(let j=0;j<label.length;j++){
      const p=n=>[x+(j-(label.length-1)/2)*.792*h+(n%3-1)*h*.269,y+(.5-.5*Math.floor(n/3))*h,z];
      for(let pair of (dict[label[j]]||'').split(' '))if(pair)bar(p(+pair[0]),p(+pair[1]),.083*h,.052*h,c);
    }
  }
  let motion;
  switch(id){

    case 'fogbelt-6467168692':{
      frame(0,0,.087);
      disk(0,0,-.14,.41,1.219,shade);
      disk(0,0,.27,.112,1.17,paleStone,1.111);
      disk(0,0,.382,.232,1.071,alabaster,.981);
      disk(0,0,.614,1.885,.907,paleStone,.866);
      around(20,t=>{
        if(cos(t)>.693)return;
        bar(radial(t,.913,.583),radial(t,.872,2.526),.087,.107,alabaster,t);
      });
      plaque(0,1.564,.903,1.059,1.188,cast,brass,8);
      for(const [y,r,h,c] of [[2.489,.939,.114,shade],[2.603,1.009,.181,cream],[2.784,.946,.078,shade],[2.862,.77,.057,cast]])disk(0,0,y,h,r,c);
      post(0,0,1.115,5.352);
      trousers([-.148,4.104,0],[-.18,3.557,.129],[-.237,3.027,.108],.154,cast,oxide);
      trousers([.15,4.104,0],[.144,3.504,-.054],[.224,3.027,-.191],.152,cast,oxide);
      profiles([[3.882,.367,.246],[4.198,.31,.218],[4.459,.325,.217],[4.773,.387,.25],[4.861,.312,.191],[4.915,.136,.104]],cast,24,.023);
      lapels([0,4.544,.005],.369,glint,black);
      limb([-.302,4.758,.013],[-.449,4.351,.013],[-.39,4.047,.218],.127,cast,.573);
      beam([-.51,3.767,.056],[-.251,4.379,.389],.055,glint,.061,12);
      beam([-.251,4.379,.389],[-.243,4.399,.397],.039,black);
      limb([.32,4.767,0],[.462,4.395,-.064],[.251,4.295,.197],.127,cast,.528);
      portrait([-.028,5.151,.068],.361,cast,black,.386);
      swept([-.028,5.151,.068],.361,glint);
      for(const k of sides)bar([-.028,5.067,.224],[-.028+k*.057,5.05,.219],.019,.022,oxide);
      break;
    }
    case 'fogbelt-8893626619':{
      // Seven shallow chords retain the sweep without closing the forecourt.
      const t=-1.513,panels=7,width=1.745;
      for(let j=-(panels-1)/2;j<=(panels-1)/2;j++){
        const a=.097*j,u=17.97*sin(a),v=17.97*(1-cos(a));
        frame(u*cos(t)+v*sin(t),v*cos(t)-u*sin(t),t-a);
        block(0,1.426,0,width,3.244,.32,'#25282a');
        block(0,1.571,.167,width-.019,2.909,.018,'#363b3c');
        block(0,.047,0,width,.184,.591,slate);
        contact(0,0,width,.425,3.048);
        const fog='#a7aaa7',fog2='#797f7e';
        if(j===0||j===-3){
          marks(0,2.13,.184,1.33,.488,6,fog);
          marks(0,1.05,.184,1.39,.95,14,fog2);
        }else{
          for(let i=0;i<11;i++){
            const y=1.68+.084*i;
            const points=path(8,(u,k)=>[-.849+u*1.94,y+.079*sin(3*k+i*.07)+.034*random(),.183]);
            for(let k=1;k<points.length;k++)chip(points[k-1],points[k],.014,i%3?fog2:fog);
          }
          for(let k=-2;k<=2;k++){
            const x=k*.305,h=.521+random()*.584,b=.643+random()*.213;
            oval(x,b+h*.842,.191,.086,.113,.019,fog,.183,0,7);
            oval(x,b+h*.917,.199,.138,.061,.017,slate,.069,0,7);
            plate([[x-.128,b,.182],[x-.102,b+h*.717,.182],[x+.086,b+h*.754,.182],[x+.143,b,.182]],[0,0,.012],k%2?fog:fog2,slate);
            chip([x-.147,b+.061,.208],[x+.134,b+h*.889,.208],.022,slate);
          }
          marks(0,.39,.188,1.475,.231,4,fog);
        }
      }
      break;
    }
    case 'fogbelt-7221410486':{
      frame(0,0,-.382);
      slab(0,0,1.827,1.004,.223,shade);
      stone(.223,1.823,.998,.081,paleStone,.052);
      block(0,.336,0,1.616,.064,.887,oxide);
      contact(0,0,1.616,.887,.368);
      post(-.375,0,.472,2.544);
      post(.441,0,.409,1.987);
      trousers([-.488,1.433,.004],[-.516,.93,.074],[-.594,.469,.106],.142,patina,oxide);
      trousers([-.235,1.418,0],[-.215,.908,-.06],[-.147,.465,-.158],.136,patina,oxide);
      profiles([[1.147,.353,.243,-.367],[1.531,.299,.199,-.349],[1.937,.342,.211,-.284],[2.041,.289,.163,-.282],[2.097,.119,.092,-.277]],patina,22,.031);
      lapels([-.287,1.79,0],.328,verdigris,oxide);
      limb([-.562,1.981,0],[-.742,1.597,-.063],[-.558,1.382,.156],.128,patina,.551);
      limb([.002,1.979,0],[.164,1.652,.049],[.425,1.716,.137],.111,patina,.57);
      portrait([-.263,2.344,.042],.344,patina,graphite,.39);
      swept([-.263,2.344,.042],.387,verdigris,-1);
      for(let j=-5;j<=5;j++){
        const a=.023*j;
        tube([[-.263+a,2.294,.165],[-.276+a,2.162,.193],[-.268+a*.601,2.003+.021*Math.abs(j),.214]],.034,j%2?patina:verdigris,false,5,5);
      }
      disk(.438,0,.362,.097,.353,oxide,.327);
      disk(.438,0,.459,.648,.26,patina,.229);
      disk(.438,0,1.103,.379,.362,oxide);
      for(const y of [1.102,1.435])disk(.438,0,y,.032,.374,verdigris);
      block(.44,1.622,0,.473,.322,.488,patina);
      for(const y of [1.49,1.789])block(.44,y,0,.493,.045,.512,verdigris);
      beam([.44,1.655,.226],[.44,1.655,.379],.094,oxide,.114,16);
      beam([.44,1.655,.378],[.44,1.655,.389],.089,graphite);
      around(9,t=>{
        frame(.438*cos(-.382),-.438*sin(-.382),t-.382);
        const swing=.069*sin(t*2);
        chip([-.069,1.288,.363],[.069,1.303,.363],.041,verdigris);
        chip([.054,1.301,.363],[.098,1.367,.363],.022,verdigris);
        for(let k of sides)for(let m of sides)chip([k*.056,1.295,.369],[k*(.082+swing*m),1.201+.028*m,.367],.008,verdigris);
      });
      break;
    }
    case 'fogbelt-8893626637':{
      frame(0,0,.066);
      slab(0,0,1.709,.952,.198,paleStone);
      block(0,.224,0,1.55,.058,.832,oxide);
      post(-.248,0,.362,2.154);
      contact(.444,-.082,.591,.423,1.187);
      trousers([-.361,1.211,.026],[-.413,.798,.104],[-.463,.341,.151],.124,cast,black);
      trousers([-.139,1.218,0],[-.137,.782,-.058],[-.058,.344,-.131],.128,cast,black);
      profiles([[1.096,.251,.185,-.242],[1.454,.219,.157,-.241],[1.718,.287,.181,-.25],[1.809,.171,.107,-.252]],cast,20);
      lapels([-.249,1.531,.002],.256,glint,black);
      limb([-.476,1.718,0],[-.594,1.391,.122],[-.533,1.584,.383],.097,glint,.554);
      limb([-.022,1.727,0],[.086,1.384,.028],[.112,1.137,.212],.092,glint,.624);
      beam([.012,1.319,.105],[.265,.842,.347],.044,cast);
      beam([-.599,1.599,.383],[-.462,1.801,.393],.052,verdigris,.117,15);
      oval(-.462,1.799,.396,.121,.046,.117,patina,-.568,0,12);
      portrait([-.262,2.005,.078],.294,cast,black,.385);
      swept([-.262,2.005,.078],.324,oxide,-1);
      for(const k of sides)beam([.441+k*.194,.224,-.06],[.444+k*.175,.689,-.071],.051,oxide,.063);
      block(.449,.93,-.081,.61,.497,.403,cast);
      block(.436,.929,.126,.531,.416,.045,oxide);
      oval(.391,.928,.132,.199,.168,.073,verdigris);
      for(let j=0;j<11;j++)block(.449,.806+.026*j,-.286,.438,.014,.012,black);
      for(let k of sides){
        beam([.645,.915+.069*k,.141],[.645,.915+.069*k,.191],.041,glint);
        beam([.449+.213*k,.74,-.281],[.449+.213*k,.74,-.317],.034,oxide);
      }
      break;
    }

    case 'fogbelt-6453421870':{
      frame(0,0,1.625);
      const rose='#a36e5e',rock='#855d53';
      slab(0,0,.965,.978,.173,rock);
      stone(.173,.958,.969,.144,rose,.066);
      stone(.317,.8,.8,3.031,rock,.066);
      stone(3.348,.668,.668,.182,rose,.089);
      contact(0,0,.794,.794,3.53);
      for(let j=0;j<96;j++){
        const y=.391+2.86*random(),x=(random()-.5)*.636;
        chip([x,y,.407-.022*y],[x+.022,y+.012,.407-.022*y],.008,j%3?rose:shadow);
      }
      beam([0,2.726,.32],[0,2.726,.387],.292,patina,.292,28);
      hoop(0,2.726,.393,.275,.011,verdigris);
      oval(-.021,2.764,.398,.126,.155,.037,verdigris,.12);
      oval(.029,2.675,.419,.085,.097,.025,mint);
      facet([.119,2.725,.424],.035,.065,.022,mint);
      bar([.05,2.79,.436],[.105,2.782,.443],.018,.019,patina);
      plate([[-.161,2.551,.408],[.036,2.563,.408],[.043,2.714,.408],[-.089,2.738,.408]],[0,0,.024],verdigris,patina);
      marks(.019,2.184,.365,.589,.15,2,oxide);
      marks(.014,1.812,.377,.536,.315,7,shadow);
      break;
    }
    case 'fogbelt-258660872':{
      frame(0,0,1.072);
      disk(0,0,-.128,.37,1.698,grey,1.456,42);
      around(26,(t,j)=>{
        const p=(a,r,y)=>radial(a,r,y);
        const a=.118;
        prism([p(t-a,1.673,.056),p(t+a,1.673,.056),p(t+a,1.24,.056),p(t-a,1.24,.056)],
          [p(t-a,1.469,.262),p(t+a,1.469,.262),p(t+a,1.218,.262),p(t-a,1.218,.262)],j%3?slate:grey);
      });
      disk(0,0,.24,.071,.879,oxide);
      post(0,0,.823,3.351);
      trousers([-.134,1.807,0],[-.194,1.141,.159],[-.345,.451,.03],.192,patina,oxide);
      trousers([.234,1.766,-.016],[.302,1.114,-.099],[.335,.45,-.239],.188,patina,oxide);
      profiles([[1.47,.565,.363],[1.897,.481,.361,.037],[2.146,.481,.389,.061],[2.656,.512,.307,.051],[2.766,.437,.266],[2.838,.193,.139]],patina,23,.036);
      lapels([.032,2.391,.091],.499,verdigris,oxide);
      for(let k of sides)face([[k*.019,1.48,.369],[k*.131,1.471,.364],[0,2.171,.407]],oxide);
      limb([-.383,2.649,0],[-.934,2.567,.107],[-1.408,2.543,.282],.162,patina,.553);
      pointHand([-1.372,2.536,.281],[-1.685,2.586,.404],.322,verdigris);
      limb([.534,2.619,0],[.743,2.149,.071],[.565,2.383,.551],.163,patina,.528);
      hand([.541,2.437,.569],.486,1,verdigris);
      portrait([.049,3.096,.096],.464,patina,oxide,.432);
      swept([.049,3.09,.085],.467,verdigris,-1);
      break;
    }
    case 'fogbelt-1804670348':{
      frame(0,0,-PI/2);
      disk(0,0,-.126,.275,1.04,grey,.981);
      profiles([[.145,.903,.895],[1.871,.914,.873],[3.864,.851,.764],[4.37,.771,.699],[5.09,.603,.507],[5.537,.431,.351],[5.723,.241,.217],[5.791,.043,.046]],'#a6a198',32);
      post(0,0,.919,5.789);
      oval(0,4.808,.447,.519,.758,.265,slate);
      oval(0,4.783,.582,.405,.568,.221,paleStone);
      for(let k of sides){
        tube([[k*.067,4.866,.812],[k*.183,4.816,.798],[k*.292,4.878,.742]],.024,shadow);
        tube([[k*.018,5.41,.599],[k*.441,5.076,.536],[k*.546,4.504,.536],[k*.671,3.987,.481]],.052,shade);
      }
      facet([0,4.743,.791],.075,.151,.097,shade);
      bar([-.092,4.514,.795],[.092,4.514,.795],.041,.035,shadow);
      // The tesserae curve across the belly, separated by narrow grout lines.
      const ink=['#185567','#193f51','#468497','#224950'];
      for(let j=0;j<12;j++)for(let k=-6;k<=6;k++){
        const a=k*.125,h=.268+.099*j;
        block(.914*sin(a),h,.906*cos(a),.106,.091,.043,ink[(j+2*k+16)%4],a);
      }
      oval(0,.426,.912,.554,.258,.061,indigo);
      for(let k of sides){
        oval(.147*k,.921,.923,.223,.427,.065,k<0?cream:bronze);
        for(let i=0;i<2;i++)oval(k*.161,1.063-.17*i,.988,.081,.036,.016,k<0?iron:pale,0,0,9);
        for(let j=0;j<4;j++)bar([k*(.437+j*.067),.484,.917],[k*(.432+j*.059),.741-.032*j,.915],.052,.054,k<0?cream:bronze);
      }
      bar([-.101,.706,.984],[.103,.706,.984],.036,.021,red);
      break;
    }
    case 'fogbelt-10016178649':{
      frame(0,0,1.577);
      for(let j=-8;j<=8;j++){
        const x=j*1.023,w=1.518*Math.sqrt(1-(x/8.915)**2),y=.128+.189*(x/8.912)**2,g=Math.min(-.1,grade(x,0)-.082);
        block(x,(y+g)/2,0,1.024,y-g,w*2,j%3?shade:paleStone);
        contact(x,0,1.024,w*2,y);
        block(x,y+.046,0,1.012,.092,w*1.931,alabaster);
      }
      const hull=(u,v)=>[u*3.814,.264+.321*u*u+(1-.24*u*u)*v*v,1.413*v*Math.sqrt(1-.922*u*u)];
      for(let j=-9;j<=9;j++){
        const u=j/9;
        for(let k=-5;k<5;k++)bar(hull(u,k/5),hull(u,(k+1)/5),.071,.062,k%2?'#abb8bc':'#c1cdd1');
      }
      for(let k of [-1,-.511,0,.511,1])tube(path(21,t=>hull(t*2.1-1,k)),.044,iron,false,6,28);
      for(let k of sides){
        bar(hull(k,0),[k*4.132,1.496,0],.111,.136,steel);
        for(let s of sides)bar(hull(k,s),[k*4.132,1.496,0],.057,.071,steel);
      }
      contact(0,0,7.546,1.713,1.338);
      break;
    }
    case 'fogbelt-10708012493':{
      const t=-2.996;
      frame(0,0,t);
      slab(0,0,2.743,1.829,.241,grey);
      stone(.241,2.519,1.657,.188,shade,.088);
      pedestal([[.429,2.189,1.362,.245,paleStone],[.674,1.786,.937,3.433,slate],[4.107,1.853,.991,.16,grey]]);
      contact(0,0,1.786,.937,4.268);
      block(0,2.362,.478,1.435,3.064,.051,patina);
      for(const k of sides)block(k*.678,2.362,.511,.025,2.976,.02,verdigris);
      profiles([[1.056,.372,.081,-.043,.531],[1.687,.267,.085,.004,.541],[2.199,.183,.092,.039,.534],[2.506,.226,.118,.013,.531],[2.664,.247,.095,0,.536]],verdigris,20,.153);
      head(0,2.824,.569,.288,verdigris,patina,oxide);
      limb([-.196,2.595,.543],[-.374,2.325,.553],[-.492,2.521,.564],.071,verdigris);
      oval(-.488,2.663,.572,.118,.117,.071,glint);
      for(let k of sides)chip([-.481,2.853,.573],[-.48+.147*k,2.998,.571],.033,verdigris,.01);
      limb([.196,2.583,.547],[.33,2.313,.55],[.483,2.138,.567],.069,verdigris);
      bar([.487,1.067,.561],[.487,2.209,.561],.034,.037,verdigris);
      oval(-.371,3.225,.516,.179,.169,.024,glint);
      for(let j=-1;j<=1;j++){
        const x=.298+j*.153;
        bar([x,3.141,.544],[x,3.584-.073*Math.abs(j),.544],.014,.025,verdigris);
        for(let n=0;n<2;n++)block(x,3.256+n*.117,.559,.131,.084,.034,verdigris);
      }
      chip([.025,3.133,.544],[.585,3.132,.544],.058,verdigris);
      frame(0,0,t+PI);
      beam([0,2.936,.461],[0,2.936,.529],.538,patina,.541,32);
      hoop(0,2.936,.533,.511,.02,verdigris);
      oval(-.051,2.99,.53,.213,.303,.056,verdigris,.091);
      facet([.164,2.951,.56],.055,.091,.044,verdigris);
      oval(0,2.667,.536,.306,.104,.057,verdigris);
      plaque(0,1.621,.478,1.279,.93,patina,verdigris,7);
      break;
    }

    case 'fogbelt-1901905716':{
      frame(0,0,1.409);
      slab(0,0,1.791,2.057,.174,shade);
      stone(.174,1.777,2.018,.118,paleStone,.07);
      pedestal([[.292,1.555,1.852,.893,paleStone],[1.185,1.613,1.905,.104,shade],[1.289,1.461,1.702,.076,oxide]]);
      glyphs('LINCOLN',0,.951,.931,.149,shadow);
      marks(.074,.606,.934,.912,.354,6,grey);
      contact(0,0,1.555,1.852,3.329);
      block(0,2.244,-.536,1.154,1.418,.156,patina,0,0,-.085);
      block(0,1.989,-.147,1.183,.168,.813,patina);
      for(let k of sides){
        for(let z of [-.477,.193])bar([k*.531,1.352,z],[k*.531,2.365,z+.033],.104,.136,patina);
        block(k*.527,2.386,-.075,.163,.092,.852,verdigris);
        const foot=[k*.303,1.467,.503+.063*k],knee=[k*.263,2.121,.451+.036*k];
        trousers([k*.177,2.183,-.17],knee,foot,.148,patina,oxide);
      }
      profiles([[2.043,.368,.271,0,-.163],[2.287,.329,.234,0,-.144],[2.685,.403,.246,0,-.069],[2.796,.34,.163,0,-.049],[2.871,.164,.128]],patina,23,.025);
      lapels([0,2.525,-.029],.377,verdigris,oxide);
      limb([-.337,2.705,-.123],[-.543,2.482,-.127],[-.544,2.423,.284],.121,patina,.599);
      limb([.31,2.696,-.112],[.502,2.467,.104],[.296,2.282,.431],.117,patina,.534);
      portrait([-.031,3.098,.067],.371,patina,oxide,.342);
      swept([-.031,3.111,.067],.387,oxide);
      tube([[-.163,3.135,.131],[-.143,2.997,.178],[-.033,2.908,.189],[.082,2.997,.188],[.106,3.11,.136]],.042,oxide);
      break;
    }
    case 'fogbelt-4018889724':{
      frame(0,0,-2.978);
      disk(0,0,-.146,.33,.909,shade);
      disk(0,0,.184,.141,.856,paleStone,.741);
      disk(0,0,.325,.981,.729,paleStone,.689);
      disk(0,0,1.306,.127,.73,shade,.813);
      disk(0,0,1.433,.066,.696,cast);
      post(0,0,.755,3.86);
      marks(.046,.863,.736,.861,.414,5,shadow);
      trousers([-.148,2.652,0],[-.199,2.154,.118],[-.224,1.605,.169],.149,cast,oxide);
      trousers([.134,2.647,0],[.161,2.118,-.073],[.154,1.605,-.182],.15,cast,oxide);
      profiles([[2.071,.453,.299,0,-.084],[2.496,.385,.221,0,-.032],[2.869,.315,.214],[3.283,.389,.224],[3.377,.177,.145]],cast,21,.029);
      lapels([0,3.032,.037],.363,glint,black);
      limb([-.341,3.24,0],[-.449,2.817,.036],[-.166,2.653,.283],.128,cast,.56);
      limb([.322,3.244,.008],[.451,2.831,.127],[.386,2.961,.493],.13,cast,.551);
      for(const k of sides){
        block(.381+.116*k,3.061,.498,.238,.334,.054,oxide,-.205*k,0,-.341);
        block(.381+.116*k,3.072,.523,.219,.317,.034,glint,-.205*k,0,-.341);
      }
      glyphs('LEX',.276,3.067,.576,.055,black);
      portrait([-.014,3.648,.059],.382,cast,oxide);
      swept([-.014,3.642,.059],.367,glint);
      for(let k of sides)oval(k*.079,3.546,.214,.079,.033,.031,oxide,k*.263);
      break;
    }
    case 'fogbelt-6465902729':{
      frame(0,0,-.143);
      slab(0,0,1.961,1.537,.192,grey);
      pedestal([[.192,1.701,1.264,.171,paleStone],[.363,1.336,.998,1.446,shade],[1.809,1.588,1.136,.194,paleStone],[2.003,1.375,.952,.125,oxide]]);
      contact(0,0,1.701,1.264,.363);
      contact(0,0,1.411,1.044,4.571);
      plaque(0,1.042,.512,1.011,.681,patina,glint,6);
      for(let k of sides){
        for(let a of [-1,1]){
          const x=k*.54,y=1.032+a*.529;
          around(8,t=>oval(x+.057*sin(t),y+.057*cos(t),.524,.017,.034,.013,glint,-t,0,7));
        }
        const p=[.202*k,2.677,.11*k];
        limb([.146*k,3.206,.031],p,[.234*k,2.232,.192*k],.162,cast,.541);
        toes(.234*k,2.127,.181*k,.836,glint);
        for(let j=0;j<3;j++)disk(.231*k,.176*k,2.254+j*.061,.022,.104+j*.003,glint,.109,11);
      }
      profiles([[2.759,.438,.301],[2.897,.446,.292],[3.209,.36,.251],[3.575,.303,.205],[3.978,.433,.228],[4.103,.216,.144]],cast,27,.047);
      for(let y of [2.763,2.843,3.367,3.424]){
        const r=y<3?.435:.339;
        profiles([[y,r,.316*r/.44],[y+.036,r+.014,.326*r/.44]],glint,25);
      }
      for(let j=-6;j<=6;j++)chip([j*.056,2.851,.319-.003*j*j],[j*.056,2.739,.327-.003*j*j],.014,glint);
      limb([.343,3.974,0],[.491,3.589,.01],[.457,3.73,.349],.129,cast,.594);
      block(.461,3.878,.38,.312,.419,.098,glint,.169,-.119);
      marks(.477,3.862,.453,.217,.314,8,oxide);
      portrait([0,4.321,.068],.413,cast,black,.442);
      oval(0,4.282,-.023,.233,.276,.194,oxide);
      for(let k of sides)hoop(k*.199,4.214,.126,.041,.01,glint,0,0,12);
      for(let k=-3;k<=3;k++){
        const x=.042*k;
        tube([[x,4.224,.224],[x,4.066,.258],[x,3.916+.007*Math.abs(k),.249]],.024,glint,false,6,7);
        for(let i=0;i<4;i++)chip([x-.021,4.147-i*.054,.28],[x+.023,4.135-i*.054,.28],.008,oxide);
      }
      limb([-.355,3.993,0],[-.485,3.529,.039],[-.156,3.629,.442],.136,cast,.57);
      oval(-.327,3.792,.305,.177,.304,.154,glint,.246);
      head(-.394,4.031,.396,.235,glint,black);
      for(const k of sides){
        oval(-.381+k*.088,4.121,.393,.042,.039,.037,glint,0,0,8);
        limb([-.341+k*.089,3.862,.381],[-.335+k*.151,3.749,.502],[-.31+k*.181,3.61,.509],.047,glint,.73);
      }
      tube([[-.324,3.581,.293],[-.572,3.455,.267],[-.48,3.206,.211],[-.413,3.31,.261]],.021,cast);
      break;
    }
    case 'fogbelt-6498982997':{
      // SFAC 1997.5. One short transverse axle, two independent blades.
      // https://kiosk.sfartscommission.org/Media/images/1997.5_detail1.JPG
      const yaw=-.792,pivot=3.67;
      frame(0,0,yaw);
      const granite='#aaa69c';
      slab(0,0,.502,.502,.461,grey);
      block(0,1.02,0,.502,1.129,.502,granite);
      block(0,1.589,0,.494,.011,.494,slate);
      block(0,2.16,0,.502,1.132,.502,granite);
      plaque(.071,1.321,.236,.218,.159,darkBronze,'#ad976e',4);
      contact(0,0,.502,.502,2.726);
      disk(0,0,2.726,.043,.217,slate,.217,16);
      disk(0,0,2.769,.901,.096,steel,.094,16);
      post(0,0,.098,pivot,2.726);
      beam([0,pivot,-.366],[0,pivot,.366],.092,slate,.092,16);
      const slices=[];
      for(const k of sides){
        const z=.254*k;
        beam([0,pivot,z-.121],[0,pivot,z+.121],.121,iron,.121,16);
        beam([0,pivot,z-.124],[0,pivot,z+.124],.083,steel,.083,16);
        const start=vertices.length,angle=k<0?-.123:-1.267;
        const P=(x,y,d)=>[x*cos(angle)+y*sin(angle),pivot+y*cos(angle)-x*sin(angle),z+d];
        function skin(a,b,h,t,c){
          plate([P(a,h,.068),P(b,h,.068),P(b,t,.068),P(a,t,.068)],[0,0,-.136],c,'#838989');
          for(const d of sides)plate([P(a,h,.071*d),P(b,h,.071*d),P(b,h+.014,.071*d),P(a,h+.014,.071*d)],[0,0,-.004*d],white,steel);
        }
        skin(-.128,.128,-.128,5.3584,'#c0c2bb');
        skin(.128,2.0818,-.128,.128,'#b4b8b6');
        for(const d of sides){
          face([P(-.128,-.128,d*.07),P(-.108,-.108,d*.07),P(-.108,5.358,d*.07),P(-.128,5.358,d*.07)],white);
          face([P(.12,-.116,d*.071),P(2.082,-.116,d*.071),P(2.082,.113,d*.071)],'#c9ccc9');
        }
        slices.push([start,vertices.length,k]);
      }
      motion={slices,yaw,pivot};
      break;
    }
    case 'fogbelt-7191732933':{
      frame(0,0,1.417);
      slab(0,0,4.756,1.962,.417,shade);
      stone(.417,4.741,1.961,.098,paleStone,.039);
      contact(0,0,4.663,1.883,.515); // Flat top inside the stone bevel.
      block(0,.548,0,4.282,.067,1.596,oxide);
      contact(0,0,4.282,1.596,.5815);
      contact(0,0,4.137,1.48,1.536);
      // Height rings drift laterally. The neck leans into an offset shoulder,
      // while the highest knee folds over a much smaller load-bearing ankle.
      const castings=[
        [[.581,.204,.311,-1.73,-.219],[.747,.228,.326,-1.754,-.177],[1.012,.125,.21,-1.671,-.144],[1.291,.161,.234,-1.632,-.102],[1.523,.217,.204,-1.678,-.11],[1.68,.151,.153,-1.707,-.101],[1.753,.064,.053,-1.739,-.106]],
        [[.581,.416,.407,-.941,.06],[.672,.487,.491,-.956,.04],[.948,.494,.54,-.912,.055],[1.191,.387,.39,-1.011,.019],[1.399,.301,.227,-1.092,-.142],[1.509,.134,.144,-1.158,-.175],[1.54,.039,.068,-1.192,-.159]],
        [[.581,.498,.429,.207,-.019],[.691,.534,.566,.233,-.056],[.931,.496,.598,.284,-.091],[1.173,.399,.397,.371,-.09],[1.287,.233,.253,.482,-.084],[1.316,.087,.143,.446,-.081]],
        [[.581,.334,.512,1.637,.047],[.715,.384,.558,1.633,.067],[.984,.367,.462,1.477,.126],[1.279,.273,.329,1.292,.16],[1.704,.235,.267,1.176,.129],[2.083,.228,.21,1.113,.073],[2.277,.192,.182,1.072,.019],[2.357,.077,.084,1.049,-.012]]
      ];
      for(let rows of castings)profiles(rows,'#604e3e',34);
      oval(-.772,1.146,.271,.253,.178,.186,cast,-.423,.31);
      oval(.421,1.04,.359,.262,.19,.184,cast,.287);
      break;
    }
    case 'fogbelt-13111181571':{
      frame(0,0,-1.716);
      slab(0,0,2.032,.762,.352,graphite);
      glyphs('STILL I RISE',0,.201,.387,.117,grey);
      block(.034,1.549,0,1.773,2.326,.339,glint);
      for(let k of sides)block(0,1.559,k*.197,1.923,2.417,.069,cast);
      disk(-.897,0,.352,2.417,.229,cast,.229,24);
      for(let j=0;j<9;j++)bar([.925,.44,-.149+j*.035],[.925,2.661,-.149+j*.035],.009,.009,oxide);
      contact(0,0,1.956,.492,2.768);
      const dark='#372620',light='#b47d4c',copper='#8d6243';
      oval(.087,1.886,.234,.767,.767,.026,dark,0,0,22);
      for(let j=0;j<=23;j++){
        const a=j*PI/18-2.09;
        oval(.074+.643*sin(a),1.956+.573*cos(a),.252,.129,.124,.019,j%4?dark:oxide,0,0,8);
      }
      plate([[-.222,1.399,.247],[-.64,.932,.247],[-.917,.736,.247],[-.917,.386,.247],[.963,.386,.247],[.96,.763,.247],[.443,1.201,.247],[.462,1.53,.247]],[0,0,.026],copper,bronze);
      oval(.034,1.713,.274,.535,.706,.046,copper,-.145,0,24);
      oval(-.061,1.714,.307,.424,.593,.024,light,-.152,0,23);
      for(let k of sides){
        const x=-.097+.221*k,y=1.821+.024*k;
        tube([[x-.135,y,.344],[x-.036,y+.066,.345],[x+.138,y+.031,.341]],.025,dark);
        tube([[x-.105,y-.009,.342],[x+.017,y-.034,.349],[x+.113,y+.009,.342]],.012,dark);
        oval(x-.043,y+.001,.351,.033,.037,.014,dark);
        tube([[x-.116,y+.109,.343],[x-.004,y+.165,.346],[x+.137,y+.103,.339]],.026,dark);
      }
      tube([[-.113,1.808,.35],[-.203,1.561,.359],[-.106,1.528,.359],[-.047,1.571,.353]],.019,bronze);
      tube([[-.248,1.365,.344],[-.107,1.36,.353],[.044,1.395,.351],[.114,1.443,.344]],.03,dark);
      hoop(.563,1.374,.328,.154,.029,gold);
      for(let j=0;j<16;j++)bar([-.844+j*.041,.419,.279],[-.534+j*.016,.794,.279],.009,.012,glint);
      frame(0,0,-1.716+PI);
      marks(.046,1.704,.237,1.343,1.015,14,glint);
      break;
    }
    case 'fogbelt-605977669':{
      const yaw=1.403,dx=-.57;
      frame(dx,0,yaw);
      const basalt='#464e50',rock='#737978';
      for(let k of sides){
        const oct=y=>[[3.541,.988],[3.541,1.483],[1.469,3.55],[-1.469,3.55],[-3.541,1.483],[-3.541,.988]].map(([a,b])=>[a,y,b*k]);
        prism(oct(-.249),oct(.927),rock);
        prism(oct(.927),oct(.974),slate);
        block(0,.441,.985*k,6.973,.904,.038,basalt);
        for(let j=0;j<6;j++)block(0,.246+j*.091,.957*k,4.649+.571*sin(j),.021,.016,shade);
        // Follow the cut stone at the four chamfers beside the pools.
        if(store){
          const cx=x+offset.x+dx,cz=z+offset.z;
          const rim=oct(0).map(([a,,b])=>[cx+a*cos(yaw)+b*sin(yaw),cz+b*cos(yaw)-a*sin(yaw)]);
          const edges=rim.map(([u,v],i)=>{
            const [p,q]=rim[(i+1)%rim.length],du=p-u,dv=q-v,len=Math.hypot(du,dv);
            return {u,v,du,dv,nx:k*dv/len,nz:-k*du/len};
          });
          function project(px,pz,out,exit=false){
            let inside=true,best=Infinity;
            for(const {u,v,du,dv,nx,nz} of edges){
              const a=px-u,b=pz-v;
              if(a*nx+b*nz>0)inside=false;
              const t=Math.max(0,Math.min(1,(a*du+b*dv)/(du*du+dv*dv)));
              const d=(a-du*t)**2+(b-dv*t)**2;
              if(d>=best)continue;
              best=d;out.x=u+du*t;out.z=v+dv*t;
              if(exit){out.nx=nx;out.nz=nz}
            }
            if(exit)return out;
            if(inside){out.x=px;out.z=pz}
            out.u=out.x-cx;out.v=out.z-cz;
            return inside?0:Math.sqrt(best);
          }
          store.add({x:cx,z:cz,r:3.85,lo:-Infinity,top:base+offset.y+.974,kind:'thing',
            fixed:true,project,boundary:(u,v)=>project(u,v,{},true)});
          contact(0,.977*k,6.973,.022,.893);
        }
        const angle=(t,n)=>k*(PI*.5+(n+t-1.5)*.911);
        for(let j=0;j<3;j++){
          const h=.306-.042*j;
          for(let [r1,r2,y,c] of [[4.157,4.337,h+.077,grey],[4.337,7.851,h,'#496a74'],[7.851,8.06,h+.079,grey]]){
            grid(22,1,(u,v)=>radial(angle(u,j),r1+v*(r2-r1),y),c);
            for(let r of [r1,r2])grid(22,1,(u,v)=>radial(angle(u,j),r,v*y-.151*(1-v)),c===grey?slate:iron);
          }
          for(let m=0;m<4;m++){
            const a=angle((m+.5)/4,j),r=6.039;
            contact(r*sin(a),r*cos(a),1.383,3.715,h+.078,a);
            const l=angle(m/4,j);
            bar(radial(l,4.158,h+.024),radial(l,8.058,h+.024),m===0?.149:.023,.037,m===0?grey:iron);
          }
          for(let i=0;i<16;i++){
            const w=.04+.913*random(),r=4.47+random()*3.2;
            chip(radial(angle(w,j),r,h+.009),radial(angle(w+.028,j),r,h+.009),.011,i%3?slate:foam);
          }
        }
      }
      break;
    }

    case 'fogbelt-4149743879':{
      frame(0,0,-.226);
      profiles([[-.127,1.506,.996],[.184,1.503,.988],[.261,1.364,.889],[.437,1.359,.887],[.566,1.261,.81],[.621,1.221,.784]],grey,28);
      contact(0,0,2.79,1.601,.544);
      contact(0,0,1.911,1.215,1.867);
      // Turn the necks inwards independently, retaining the low flippers.
      const family=[[-1,.913,-.169,'#645443'],[1,.779,.02,'#705944'],[-1,.441,.431,'#836a4e']];
      for(let [k,s,z,c] of family){
        const p=(x,h,b)=>[k*s*x,.616+s*h,z+s*b];
        const baby=s<.5;
        profiles([[0,.641,.333,.689],[.153,.707,.383,.683],[.357,.548,.368,.663],[.54,.342,.293,.597],[.825,.212,.231,.539],[1.113,.187,.214,.39],[1.252,.151,.162,.259]].map(([y,w,d,x])=>[.615+y*s,w*s,d*s,k*x*s,z]),c,17);
        oval(...p(.233,1.281,.05),.246*s,.209*s,.202*s,c,.261*k,0,15);
        oval(...p(.073,1.236,.191),.133*s,.106*s,.136*s,glint,.154*k,0,11);
        oval(...p(-.017,1.28,.259),.047*s,.041*s,.059*s,oxide,0,0,9);
        oval(...p(.187,1.339,.242),.033*s,.029*s,.023*s,black,0,0,10);
        oval(...p(.377,1.298,.204),.027*s,.042*s,.044*s,c,-.319*k,0,8);
        for(let j=0;j<4;j++)chip(p(.011,1.231-j*.021,.297),p(.164+j*.033,1.191-j*.029,.355),.007,glint,.002);
        for(let m of sides){
          oval(...p(1.208,.087,.127*m),.229*s,.062*s,.117*s,c,.181*k,0,10);
          plate([p(.497,.421,.207*m),p(.638,.383,.231*m),p(.96,.076,.57*m),p(.819,.061,.589*m),p(.557,.172,.422*m)],[0,-.034*s,0],c,oxide);
        }
        if(baby)oval(...p(.066,1.21,.171),.072,.036,.053,bronze);
      }
      break;
    }
    case 'fogbelt-4110675636':{
      // Show only the original bronze in the journal miniature.
      if(store||outlineOnly)teaGarden(kit,outlineOnly,store&&parent&&offset?{parent,offset,x,z,addBench,id}:null);
      // SFAC 1948.1. The inventory separates the granite, lotus throne
      // and figure. The three sections overlap 1/2 inch at the seat.
      // https://kiosk.sfartscommission.org/Media/images/1948.1_overall.jpg
      frame(0,0,-1.769);
      const patina='#434039',verdigris='#60594b',oxide='#302f2c',glint='#a38b61';
      slab(0,0,2.4384,2.4384,.562,'#858279');
      block(0,.5985,0,2.407,.073,2.407,'#a09b8d');
      contact(0,0,2.407,2.407,.635);
      profiles([[.635,1.0668,1.0668],[.68,1.0668,1.0668],[.735,.987,.987],[.817,.958,.958],
        [.845,.999,.999],[.89,.982,.982],[.961,.736,.736],[1.078,.758,.758],[1.246,.834,.834],
        [1.31,.816,.816],[1.3335,.756,.756]],patina,32);
      post(0,0,1.0668,1.3335,.635);
      post(0,0,.736,2.42,1.3335);
      for(const k of sides){
        const at=k===1?1.13:.956;
        around(18,a=>{
          // Raised petals close to a point along the outside lip.
          const leaf=(u,v)=>{
            const h=at+k*.187*v,w=.169*(1-.831*v*v);
            return radial(a+.162*k+(2*u-1)*w,.773+.109*v+.073*sin(PI*u)*sin(PI*v),h);
          };
          grid(4,4,leaf,verdigris);
          tube([leaf(.5,.08),leaf(.5,.52),leaf(.5,.94)],.011,patina,false,4,3);
        });
      }
      // Openwork aureole, set behind the shoulders. The inner edge
      // clears the curls so sky and foliage remain visible in the gap.
      const cy=3.0492,H=(a,r,d=0)=>[r*sin(a),cy+r*cos(a),d-.267];
      for(const side of sides)grid(48,1,(u,v)=>H(u*tau,.536+.174*v,side*.028),patina);
      for(const r of [.536,.71])grid(48,1,(u,v)=>H(u*tau,r,.028-.056*v),oxide);
      for(const r of [.545,.573,.673,.698])hoop(0,cy,-.237,r,.01,verdigris,0,0,48);
      around(28,a=>{
        const motif=[H(a,.584,.029),H(a+.096,.624,.029),H(a,.667,.029),H(a-.096,.624,.029)];
        for(let j=0;j<4;j++)face([motif[j],motif[(j+1)%4],H(a,.626,.047)],j%2?verdigris:'#625b49');
      });
      for(const k of sides)bar([k*.183,2.17,-.215],[k*.222,2.51,-.267],.054,.032,patina);
      const seat=vertices.length;
      for(const k of sides)oval(k*.428,1.792,.007,.166,.158,.201,patina,0,0,12);
      for(let k of sides){
        oval(.397*k,.684,0,.372,.197,.387,patina,.178*k,.034,13);
        oval(k*.28,.675,.369,.421,.119,.163,verdigris,k*.26,0,12);
        oval(-k*.221,.803+.038*k,.358,.202,.081,.088,patina,k*.259,0,11);
      }
      profiles([[.627,.526,.411],[.994,.483,.367],[1.287,.411,.346],[1.551,.467,.353],[1.806,.526,.307],[1.943,.304,.216],[2.021,.169,.118]],patina,23,.025);
      for(let i=0;i<7;i++){
        const h=1.075+.103*i;
        tube([[-.481,h-.093,.041],[-.368,h-.077,.247],[.002,h-.164,.37],[.388,h+.082,.247],[.459,h+.188,.118]],.017,verdigris,false,6,11);
      }
      limb([-.461,1.806,.017],[-.592,1.254,.153],[-.453,1.548,.462],.162,patina,.433);
      hand([-.449,1.635,.473],.478,-1,verdigris);
      limb([.443,1.787,.002],[.617,1.271,.045],[.119,1.036,.421],.184,patina,.412);
      palm([.072,1.034,.421],.248,verdigris);
      portrait([0,2.297,.073],.701,verdigris,patina,.41,.245,true);
      oval(0,2.544,.028,.334,.219,.303,patina);
      oval(0,2.723,.021,.132,.079,.125,patina);
      for(let j=0;j<4;j++)around(13,a=>shape(new T.SphereGeometry(.05,6,4).translate(...radial(a+.128*j,.29-.008*j*j,2.462+.065*j)),oxide));
      oval(0,2.373,.378,.019,.019,.021,glint);
      for(let i=seat+1;i<vertices.length;i+=3)vertices[i]=1.3208+(vertices[i]-.497)*.776;
      break;
    }
    case 'fogbelt-4110675669':{
      // Peace Lantern, photographed in the garden's visitor guide, p.12.
      // Keep the lattice hollow. No transparent glass or invented light.
      frame(0,0,.366);
      const jade='#526d5c',lip='#748978',cast='#334c43',bronze='#44584c';
      function course(w,b,y,h,c){
        const corners=[[w,b],[b,w],[-b,w],[-w,b],[-w,-b],[-b,-w],[b,-w],[w,-b]];
        const top=corners.map(([x,z])=>[x,h,z]);
        face(top,c);
        for(let j=0;j<8;j++){
          const p=top[j],q=top[(j+1)%8];
          face([p,q,add(q,[0,y-h,0]),add(p,[0,y-h,0])],c);
        }
        contact(0,0,2*w,2*b,h);
        contact(0,0,2*b,2*w,h);
        // One short strip at each chamfer, kept inside the outline.
        for(const i of sides)for(const j of sides){
          const t=b+(w-b)*.25;
          contact(i*t,j*t,(w-b)*.7,(w-b)*.7,h,PI/4);
        }
      }
      course(.846,.623,Math.min(-.09,grade(0,0)-.09),.299,'#aaa18b');
      course(.851,.597,.299,.35,'#c0b79e');
      course(.637,.485,.35,1.021,'#cfc2a3');
      course(.645,.49,1.021,1.062,'#bbb094');
      plaque(0,.663,.618,.494,.408,'#7b786a','#b9af92',7);
      disk(0,0,1.062,.069,.476,cast,.474,8);
      disk(0,0,1.131,.148,.451,jade,.322,8);
      disk(0,0,1.279,.05,.356,lip,.342,8);
      disk(0,0,1.329,.067,.309,cast,.231,12);
      around(16,a=>tube([radial(a-.169,.414,1.176),radial(a,.357,1.266),radial(a+.169,.414,1.176)],.013,lip,false,5,5));
      profiles([[1.396,.243,.243],[1.451,.177,.177],[1.523,.155,.155],[2.224,.148,.148],[2.319,.176,.176],[2.391,.238,.238]],jade,16);
      post(0,0,.194,2.39,1.062);
      for(const y of [1.553,1.889,2.216]){
        disk(0,0,y-.039,.078,.17,cast,.17,16);
        for(const k of sides)disk(0,0,y+k*.029-.01,.02,.188,lip,.188,16);
      }
      for(const [y,h,r,t,ink] of [[2.39,.05,.26,.26,cast],[2.44,.084,.235,.354,jade],
        [2.524,.038,.371,.371,lip],[2.562,.087,.314,.335,cast],[2.649,.045,.347,.347,jade],
        [2.694,.045,.306,.288,cast],[3.136,.044,.289,.326,jade]])disk(0,0,y,h,r,ink,t,8);
      around(8,a=>{
        const p=radial(a,.274,2.716),q=radial(a+PI/4,.274,2.716);
        beam(p,add(p,[0,.448,0]),.022,bronze,.022,7);
        const cell=(u,v)=>add(mix(p,q,u),[0,v*.448,0]);
        for(const k of sides)for(let j=-1;j<4;j++){
          const lo=Math.max(0,-j),hi=Math.min(2,4-j);
          const at=t=>cell(k<0?1-t*.5:t*.5,(t+j)/4);
          if(lo<hi)beam(at(lo),at(hi),.0067,cast,.0067,4);
        }
        // Concave tiled roof with slightly lifted ends and rolled ribs.
        const roof=(u,v)=>{
          const r=.089+.469*v,y=3.536-.393*v+.066*v*v+.043*(2*u-1)**2*v**3;
          return mix(radial(a,r,y),radial(a+PI/4,r,y),u);
        };
        grid(6,5,roof,bronze);
        grid(6,1,(u,v)=>add(roof(u,1),[0,-.039*v,0]),jade);
        tube(path(6,t=>roof(0,t*1.2)),.014,lip,false,5,7);
        beam(roof(0,1),add(roof(0,1),[0,.046,0]),.023,cast,.01,6);
      });
      disk(0,0,3.511,.044,.114,cast,.112,8);
      disk(0,0,3.555,.057,.071,jade,.043,12);
      oval(0,3.667,0,.076,.079,.076,cast);
      break;
    }
    case 'fogbelt-4212477106':{
      frame(0,0,.086);
      slab(0,0,.637,.614,.16,slate);
      disk(0,0,.159,.155,.223,graphite,.116,18);
      disk(0,0,.309,1.926,.088,black,.066,16);
      post(0,0,.32,2.224);
      const gleam=['#e0ac34','#eabf50','#f0c647','#d4a12e'];
      for(let k=0;k<4;k++){
        const t=k*PI/4;
        const knot=a=>{
          const u=1.093*cos(a),v=.308*sin(a);
          return [u*cos(t)+v*sin(t),2.298+u*sin(t)-v*cos(t),.863*sin(a*2+k*PI/2)];
        };
        tube(path(28,a=>knot(a*tau)),.045,brass,true,5,32);
        around(29,(a,j)=>{
          const p=knot(a);
          shape(new T.SphereGeometry(.119,7,4).translate(...p),gleam[(j+k)%4]);
          if(p[2]>0)chip(add(p,[.013,.053,.095]),add(p,[-.031,.072,.082]),.018,'#fff4af');
        });
      }
      break;
    }

    case 'fogbelt-1350891714':{
      frame(0,0,-.094);
      slab(0,0,5.156,5.283,.102,grey);
      for(let j=0;j<4;j++){
        const w=4.461-.467*j,h=.154;
        block(0,.102+h*(j+.5),0,w,h,w,shade);
        contact(0,0,w,w,.102+h*(j+1));
      }
      block(0,.854,-.362,2.418,.271,2.321,paleStone);
      contact(0,-.362,2.418,2.321,.9895);
      block(0,1.096,-.362,2.147,.247,2.02,grey);
      prism(rect(1.213,1.856,1.664,0,-.36),rect(2.621,1.666,1.518,0,-.36),paleStone);
      block(0,2.637,-.36,1.816,.133,1.684,grey);
      block(0,2.736,-.36,1.616,.078,1.481,cast);
      glyphs('GARFIELD',0,2.381,.437,.17,shadow);
      contact(0,-.336,2.133,2.107,2.773);
      post(0,-.31,.591,5.081);
      contact(0,1.243,1.282,.91,2.308);
      figure(-.094,0,0,-.359,-.098);
      trousers([-.159,3.92,0],[-.181,3.412,.018],[-.23,2.878,-.164],.144,cast,oxide);
      trousers([.162,3.944,0],[.204,3.423,.095],[.246,2.881,.131],.148,cast,oxide);
      profiles([[3.37,.389,.267,0,-.044],[3.862,.337,.241],[4.153,.303,.233],[4.457,.371,.214],[4.578,.273,.163],[4.638,.168,.123]],cast,22,.021);
      lapels([0,4.279,.031],.343,glint,oxide);
      for(let k of sides)limb([k*.327,4.461,.041],[k*.411,4.117,.053],[-.097*k,4.118+.063*k,.318],.129,cast,.499);
      portrait([0,4.88,.031],.368,cast,oxide);
      oval(0,4.771,.16,.144,.126,.084,oxide);
      for(let k of sides)oval(.134*k,4.807,.092,.031,.098,.061,oxide);
      figure(-.094,0,0,1.017,.067);
      profiles([[.39,.571,.348,-.158,.577],[.476,.557,.314,-.12,.519],[.736,.437,.354,-.068,.438],[1.024,.302,.311,-.038,.325],[1.128,.309,.43,.019,.123],[1.397,.204,.181,.039,-.064],[1.683,.298,.158,.009,-.124],[1.772,.157,.115,-.064,-.063]],verdigris,29,.092);
      for(let j=-3;j<=3;j++)tube([[.092*j,1.397,.067],[.111*j,1.108,.476],[.124*j-.106,.767,.714],[.136*j-.178,.441,.841]],.026,patina,false,5,7);
      head(-.12,1.945,.027,.303,verdigris,patina,oxide,.317);
      oval(-.111,2.009,-.061,.172,.157,.148,patina);
      limb([-.214,1.656,-.04],[-.373,1.281,.078],[-.447,1.064,.474],.099,verdigris,.595);
      limb([.237,1.643,-.029],[.327,1.331,.16],[.451,1.128,.363],.091,verdigris,.581);
      hoop(.449,.92,.43,.228,.052,patina,.173,0,21);
      around(13,t=>oval(.449+.229*sin(t),.926+.231*cos(t),.466,.059,.028,.034,verdigris,-t,0,7));
      bar([-.446,1.203,.437],[-.479,.936,.512],.044,.039,oxide);
      bar([-.563,.961,.501],[-.371,.934,.506],.03,.044,cast);
      plate([[-.514,.923,.513],[-.444,.917,.516],[-.505,.629,.631],[-.569,.701,.623]],[0,0,.02],patina,oxide);
      break;
    }
    case 'fogbelt-6550507514':{
      frame(0,0,-2.88);
      slab(0,0,1.752,1.371,.168,shade);
      stone(.168,1.593,1.249,.177,paleStone,.116);
      // Follow the sloped granite reveal in eight narrow contact bands.
      for(let i=1;i<=8;i++){
        const inset=.116*i/8;
        contact(0,0,1.593-2*inset,1.249-2*inset,.168+.177*i/8);
      }
      stone(.345,1.24,1.008,.865,grey,.077);
      pedestal([[1.21,1.227,.942,.121,shade],[1.331,1.347,1.143,.089,paleStone],[1.42,1.252,1.024,.061,patina]]);
      contact(0,0,1.273,1.02,3.332);
      const cloth='#52675b';
      for(let k of sides){
        const p=[.153*k,2.369,.062*k],knee=[.232*k,1.981,.248*k],shoePos=[.298*k,1.492,.327*k];
        beam(p,knee,.138,cloth,.117);
        oval(...knee,.106,.143,.109,cloth);
        beam(knee,add(shoePos,[0,.057,0]),.081,patina,.057);
        for(let j=0;j<3;j++){
          const a=.182+j*.067;
          beam(mix(knee,shoePos,a),mix(knee,shoePos,a+.031),.081,verdigris,.081,10);
        }
        shoe(shoePos,.617,oxide);
      }
      profiles([[2.281,.231,.167],[2.436,.243,.197,.016],[2.566,.244,.196,.061],[2.868,.287,.167,.121],[2.961,.162,.102,.147]],cloth,20,.044);
      profiles([[2.349,.257,.197],[2.406,.263,.208]],oxide,18);
      bar([.13,2.889,.162],[.029,2.473,.217],.019,.021,patina);
      for(let j=0;j<4;j++)oval(.102-.019*j,2.822-j*.076,.201,.016,.018,.011,glint,0,0,7);
      limb([-.072,2.823,-.062],[-.367,2.665,-.246],[-.474,2.407,-.418],.099,patina,.527);
      limb([.32,2.847,.074],[.394,2.926,.293],[.518,3.084,.472],.091,patina,.521);
      beam([-.107,2.817,-.055],[-.29,2.698,-.193],.114,cloth,.094);
      beam([.322,2.84,.051],[.402,2.923,.269],.11,cloth,.091);
      oval(-.486,2.366,-.424,.054,.054,.054,glint);
      hand([.516,3.096,.481],.222,1,verdigris);
      portrait([.181,3.133,.112],.27,patina,oxide,.38);
      oval(.186,3.235,.111,.136,.097,.144,cloth,-.087,0,14);
      oval(.204,3.183,.236,.136,.018,.119,verdigris,.052,-.057,11);
      for(let k of sides)bar([.184,3.325,.112],[.181+k*.089,3.239,.223],.011,.012,verdigris);
      break;
    }
    case 'fogbelt-1155753228':{
      frame(0,0,PI/2);
      disk(0,0,-.238,.351,6.513,grey,6.513,52);
      disk(0,0,.113,.148,4.685,shade,4.624,42);
      post(0,0,4.652,.261);
      for(let j=0;j<7;j++){
        const d=5.828-.323*j;
        block(0,.262+.167*(j+.5),0,d,.167,d,j%3?paleStone:shade);
        contact(0,0,d,d,.262+.167*(j+1));
      }
      pedestal([[1.431,3.967,3.966,.305,shade],[1.736,3.422,3.416,.314,paleStone],[2.05,2.733,2.733,.684,paleStone],[2.734,2.352,2.352,.214,shade],[2.948,1.877,1.877,2.437,paleStone],[5.385,2.139,2.139,.193,shade],[5.578,1.926,1.926,.173,paleStone],[5.751,1.531,1.531,.072,patina]]);
      contact(0,0,3.405,3.405,2.114);
      contact(0,0,2.341,2.341,5.752);
      post(0,0,.881,10.385);
      glyphs('WILLIAM MCKINLEY',0,2.393,1.381,.151,shadow);
      beam([0,4.185,.936],[0,4.185,1.019],.647,verdigris,.652,30);
      hoop(0,4.185,1.016,.638,.044,patina);
      oval(-.085,4.284,1.044,.243,.352,.061,shade,-.103);
      oval(.049,4.107,1.069,.179,.181,.05,paleStone);
      facet([.175,4.225,1.076],.076,.107,.071,paleStone);
      oval(0,3.885,1.054,.349,.121,.069,shade);
      profiles([[5.822,.763,.529],[5.981,.769,.521],[6.738,.634,.397,-.034],[7.321,.507,.364,-.062],[7.667,.457,.341],[8.229,.368,.313],[8.641,.472,.338],[8.849,.441,.25],[8.963,.204,.146]],patina,29,.075);
      for(let j=-5;j<=5;j++){
        const a=.224*j;
        tube([[.361*sin(a),8.195,.326*cos(a)],[.456*sin(a+.113),7.362,.367*cos(a+.11)],[.59*sin(a)-.119,6.743,.42*cos(a)],[.705*sin(a-.146),5.849,.549*cos(a-.146)]],.035,verdigris,false,5,11);
      }
      tube([[-.474,8.817,.11],[-.271,8.463,.318],[.108,8.306,.352],[.451,8.081,.213]],.114,verdigris);
      portrait([0,9.246,.071],.491,verdigris,patina);
      swept([0,9.239,.062],.531,patina,-1);
      oval(.039,9.316,-.177,.225,.192,.121,patina);
      limb([.385,8.719,0],[.589,8.174,.113],[.661,7.702,.293],.172,verdigris,.548);
      bar([.676,7.927,.327],[.699,6.098,.374],.09,.077,patina);
      bar([.474,7.529,.325],[.891,7.536,.329],.041,.075,verdigris);
      limb([-.374,8.72,.047],[-.682,9.137,.097],[-.626,9.668,.123],.167,verdigris,.582);
      const frond=[[-.657,9.478,.132],[-.562,9.851,.165],[-.419,10.144,.177],[-.214,10.383,.153]];
      tube(frond,.024,patina);
      for(let j=0;j<13;j++){
        const u=j/13,p=[-.639+.342*u,9.605+.652*u,.17];
        for(let k of sides)chip(p,add(p,[.048+.19*k*sin(u*PI),.135,.022*k]),.031,verdigris,.004);
      }
      break;
    }
    case 'fogbelt-434700934':{
      frame(0,0,-.399);
      slab(0,0,1.446,1.446,.228,grey);
      stone(.228,1.231,1.231,.28,shade,.079);
      pedestal([[.508,1.016,1.016,.749,paleStone],[1.257,1.121,1.121,.153,shade],[1.41,.997,.997,1.738,paleStone],[3.148,1.131,1.131,.146,shade],[3.294,.933,.933,.069,oxide]]);
      contact(0,0,1.106,1.105,5.181);
      for(let j=0;j<4;j++){
        frame(0,0,-.399+j*PI/2);
        plaque(0,.911,.517,.671,.414,grey,paleStone,4);
      }
      stone(3.104,1.093,1.093,.052,shade,.023);
      frame(0,0,-.399);
      glyphs('FRANKLIN',0,2.622,.504,.094,grey);
      for(let k of sides){
        const knee=[.141*k,3.894,.068*k];
        beam([.122*k,4.229,0],knee,.128,slate,.116);
        oval(...knee,.111,.101,.113,slate);
        beam(knee,[.189*k,3.426,.102*k],.071,grey,.046);
        shoe([.189*k,3.352,.11*k],.666,slate);
      }
      profiles([[3.822,.346,.214,0,-.053],[4.136,.304,.204],[4.373,.266,.189],[4.771,.324,.167],[4.844,.136,.113]],slate,22,.036);
      lapels([0,4.584,.021],.291,grey,iron);
      limb([-.256,4.723,.019],[-.361,4.388,.029],[-.385,4.138,.152],.094,slate,.596);
      beam([-.42,4.216,.011],[-.363,4.022,.299],.033,shade,.036);
      limb([.263,4.748,.002],[.368,4.442,-.022],[.217,4.291,.28],.102,slate,.63);
      oval(.291,4.34,.334,.209,.041,.216,iron,.345);
      oval(.295,4.391,.32,.131,.109,.137,slate,.381);
      portrait([0,5.034,.028],.284,grey,iron,.421);
      for(let k of sides)for(let j=0;j<3;j++)oval(k*.119,4.952-.029*j,-.026,.032,.101,.091,slate,k*.211,0,9);
      break;
    }
    case 'fogbelt-6597733393':{
      frame(0,0,.189);
      const granite='#31383b',stoneGrey='#8d8c86';
      for(let j=0;j<24;j++){
        const a=j%12,b=Math.floor(j/12);
        oval(-1.264+.23*a,.026,-.262+.51*b,.162,.151+random()*.064,.228,random()>.5?slate:stoneGrey,.25*random(),0,8);
      }
      block(0,-.056,0,2.606,.291,.713,slate);
      prism(rect(.105,2.792,.914),rect(.608,2.429,.744,.007,-.002),stoneGrey);
      const slabFace=[[-.687,.588,.127],[-.696,1.738,.127],[-.622,2.277,.127],[-.376,2.415,.127],[.379,2.438,.127],[.621,2.329,.127],[.717,2.024,.127],[.71,.588,.127]];
      plate(slabFace,[0,0,-.237],granite,iron);
      contact(0,0,2.731,.88,.61);
      contact(0,0,1.382,.261,2.441);
      for(let i=0;i<10;i++){
        const h=2.182-i*.143;
        for(let j=0;j<4;j++){
          const p=[-.052+.052*(j%3),h+.037-.021*j,.134];
          chip(p,add(p,[.044-.029*(j%3),-.032+.046*random(),0]),.007,paleStone,.005);
        }
      }
      // Fine marks indicate the scale and vertical layout of the inscription.
      for(let j=0;j<14;j++)chip([-.409,1.662-.052*j,.135],[-.369,1.66-.052*j,.135],.006,shade);
      plaque(0,.398,.432,.804,.277,patina,brass,5);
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
  // Preserve the seated bronze’s eyelids and palm in the garden shade.
  if(id==='fogbelt-4110675636')reliefFinish(finish);
  const mesh=new T.Mesh(geometry,finish);
  geometry.addEventListener('dispose',()=>finish.dispose());
  mesh.name=work.name;
  mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  if(motion)balance(mesh,motion);
  parent.add(mesh);
}

// Phase comes from the render clock. No timer, scene traversal or work
// for a culled piece. Rotate only the two steel skins and their normals.
// Always start with the rest pose so re-entering a cell cannot add drift.
function balance(mesh,{slices,yaw,pivot}){
  const {position,normal}=mesh.geometry.attributes;
  const rest=position.array.slice(),directions=normal.array.slice();
  const c=cos(yaw),s=sin(yaw);
  const first=slices[0][0],count=slices.at(-1)[1]-first;
  mesh.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,pivot,0),5.45);
  let last=-1;
  function turn(src,dst,j,h,cs,sn){
    const x=src[j]*c-src[j+2]*s,y=src[j+1]-h;
    const dx=x*(cs-1)+y*sn;
    dst[j]=src[j]+dx*c;
    dst[j+1]=h+y*cs-x*sn;
    dst[j+2]=src[j+2]-dx*s;
  }
  mesh.onBeforeRender=()=>{
    const tick=Math.floor(performance.now()*.03);
    if(tick===last)return;
    last=tick;
    const t=tick/30;
    for(const [a,b,k] of slices){
      const drift=k<0?.17*sin(.39*t)+.085*sin(.73*t):.21*sin(.53*t)+.06*sin(.27*t);
      const cs=cos(drift),sn=sin(drift);
      for(let j=a;j<b;j+=3){
        turn(rest,position.array,j,pivot,cs,sn);
        turn(directions,normal.array,j,0,cs,sn);
      }
    }
    for(const attr of [position,normal]){
      attr.clearUpdateRanges();
      attr.addUpdateRange(first,count);
      attr.needsUpdate=true;
    }
  };
}
