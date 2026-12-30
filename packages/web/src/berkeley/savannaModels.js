import * as T from 'three';
import {box as solid} from '../mechanics/climb/solids.js';
import {addBench} from '../worlds/earth/benches.js';
import {G} from '../core.js';
import {glazing} from './monumentGlazing.js';
import {sculpture} from './artGeometry.js';

// Sculptural studies in World metres. See savannaArt for artwork, artist,
// material and location sources. Relief and fine detail are interpretive.
// Each model remains local to its own loaded cell.
const tau=2*Math.PI;
const {cos,sin,PI}=Math;

const white='#ecebe1';
const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const vec=p=>new T.Vector3(...p);

// One indexed mesh per work. A shared local frame keeps rotated details,
// ground contacts and the world collision shapes on the same axes.
export function savanna({id,x,z,work,stand,outlineOnly=false},ground,{parent},store,offset){
  const {base,vertices,rgb,indices,frame,grade,contact,post,shape,face,grid,block,oval,beam,disk,tube,hoop,path}=sculpture(x,z,ground,store,offset);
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
  // Use shallow chisel marks on most text panels. The short date and motto
  // on Black Star Gate are drawn separately in relief.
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
  const black='#2c2a27',bark='#513c2c',cast='#58463b',glint='#795f4c',oxide='#3a3732',mint='#759488';
  const warm='#ceb38e',paleStone='#d1c9b8',red='#a84933';
  const rect=(y,w,d,a=0,b=0)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>[a+x*w/2,y,b+z*d/2]);
  function cap(p,s,c){
    const [x,y,z]=p;
    profiles([[y+.214*s,.383*s,.434*s,x,z],[y+.267*s,.434*s,.462*s,x,z],
      [y+.539*s,.402*s,.413*s,x-.038*s,z],[y+.622*s,.349*s,.356*s,x-.049*s,z]],c,13);
  }
  function star(x,y,z,r,c,th=.23,n=5){
    const p=j=>{const t=PI*j/n,w=j%2?.383*r:r;return [x+w*sin(t),y+w*cos(t),z]};
    for(let j=0;j<n*2;j++)plate([[x,y,z],p(j),p(j+1)],[0,0,th],c,c);
  }
  function glyphs(label,x,y,z,h,c){
    const dict={A:'60 02 28 35',D:'06 01 15 57 76',1:'31 17 68',9:'02 25 53 30 58 86',5:'20 03 35 58 86',7:'02 27',
      M:'60 04 42 28',C:'20 06 68',L:'06 68',X:'08 26',' ':'',E:'20 06 68 34',R:'60 02 25 53 48',O:'02 28 86 60',
      F:'60 02 34',J:'02 17 76 63',N:'60 08 82',U:'06 68 82',S:'20 03 35 58 86',T:'02 17',I:'02 17 68'};
    for(let j=0;j<label.length;j++){
      const p=n=>[x+(j-(label.length-1)/2)*.792*h+(n%3-1)*h*.269,y+(.5-.5*Math.floor(n/3))*h,z];
      for(let pair of (dict[label[j]]||'').split(' '))if(pair)bar(p(+pair[0]),p(+pair[1]),.083*h,.052*h,c);
    }
  }
  function clockFace(x,y,z,r,hour,minute){
    const v=(a,d)=>[x+r*d*sin(a),y+r*d*cos(a),z+.067*r];
    beam([x,y,z-.076*r],[x,y,z+.021*r],r,alabaster,r,32);
    hoop(x,y,z+.023*r,r,.068*r,graphite,0,0,30);
    around(12,(t,j)=>bar(v(t,.884),v(t,j%3?.729:.656),.057*r,.045*r,iron));
    bar(v(0,0),v(hour*PI/6,.532),.079*r,.058*r,black);
    bar(v(0,0),v(minute*PI/30,.713),.049*r,.071*r,black);
    facet(v(0,0),r*.098,r*.098,r*.064,graphite);
  }
  switch(id){
    case 'savanna-1507584919':{
      frame(0,0,-1.544);
      slab(0,0,4.293,3.538,.192,grey);
      pedestal([[.192,3.887,3.382,.314,shade],[.506,3.236,2.861,3.104,paleStone],[3.61,3.501,3.172,.232,shade],[3.842,3.232,2.832,.119,oxide]]);
      contact(0,0,3.293,2.93,7.5);plaque(0,2.241,1.441,1.843,.881,black,brass,6);
      block(0,4.456,-.491,1.674,1.018,1.393,cast);
      block(0,5.465,-1.02,1.681,2.027,.224,oxide,0,0,-.079);
      for(let k of sides){
        const a=k*.421;
        block(k*.765,5.236,-.399,.313,.693,1.398,cast);
        beam([k*.286,5.396,-.341],[a,5.231,.677],.368,cast,.307);
        beam([a,5.271,.667],[k*.488,4.168,.724],.313,cast,.196,14);
        oval(k*.486,4.092,.913,.218,.109,.496,oxide,0,0,12);
        toes(k*.487,4.101,.941,1.288,glint);
        beam([a,4.175,.974],[a,4.229,1.115],.211,cast,.204,11);
      }
      profiles([[5.107,.731,.61,0,-.149],[5.391,.681,.448,0,-.252],[6.102,.674,.413,0,-.373],
        [6.567,.69,.392,0,-.467],[6.761,.241,.274,0,-.477]],cast,26);
      // Robe falls across both knees and fans out at the seat.
      grid(27,12,(u,v)=>{
        const t=(u-.5)*2.424,w=1-v;return [sin(t)*(.914-.17*v),4.477+v*1.108+.067*sin(19*t),
          -.417+(1.443+.112*sin(v*PI)+.068*cos(t*17))*cos(t)+.022*w];
      },cast);
      for(let k of sides){
        plate([[.191*k,6.734,-.239],[.679*k,6.437,-.294],[.048*k,5.816,.128]],[.013,.019,.056],glint,cast);
        limb([k*.662,6.274,-.406],[k*.873,5.811,-.056],[k*.133,5.765-k*.069,.651],.238,cast,.541);
        oval(k*.103,5.744-.083*k,.747,.17,.125,.177,glint,0,0,10);
        for(let j=0;j<4;j++)chip([k*.147,5.782-.026*j-.068*k,.837],[0,5.759-.024*j-.068*k,.933],.029,glint);
      }
      for(let i=0;i<4;i++)oval(0,5.516+.137*i,.142,.036,.04,.028,glint,0,0,8);
      beam([0,3.964,.93],[0,5.841,.806],.041,oxide);
      portrait([0,7.076,-.461],.673,glint,oxide,.423);
      facet([0,6.818,-.179],.127,.155,.061,oxide);
      cap([0,7.076,-.461],.682,cast);
      around(17,t=>chip([.261*sin(t),7.278,-.461+.303*cos(t)],[.243*sin(t),7.441,-.461+.266*cos(t)],.019,glint));
      break;
    }
    case 'savanna-4992148929':{
      frame(0,0,-2.913);
      slab(0,0,2.156,1.642,.201,slate);
      pedestal([[.201,1.801,1.455,.269,shade],[.47,1.582,1.249,2.061,'#958677'],[2.531,1.719,1.442,.129,paleStone],
        [2.66,1.47,1.197,.083,oxide]]);
      contact(0,0,1.636,1.316,4.56);plaque(0,1.611,.637,.998,.816);
      for(let k of sides){
        const f=.161*k,b=.142*k;
        shoe([f,2.743,b],.75,black);
        beam([f,2.799,b],[.134*k,3.244,b*.76],.074,cast,.096,12);
        beam([.134*k,3.234,b*.76],[.093*k,3.644,0],.093,cast,.122,13);
        block(.195*k,3.513,.012,.089,.144,.167,glint,0,.112*k);
        block(.119*k,4.046,.136,.112,.107,.039,glint,k*.218);
        facet([.117*k,4.085,.158],.058,.028,.013,oxide);
      }
      profiles([[3.578,.224,.161],[3.81,.181,.127],[4.034,.237,.153],[4.192,.248,.143],[4.232,.097,.08]],cast,19);
      profiles([[3.778,.196,.148],[3.856,.2,.15]],oxide,17);
      block(0,3.82,.155,.097,.045,.008,glint);
      for(let j=0;j<4;j++)facet([0,3.897+.081*j,.149],.009,.011,.008,black);
      const A=[-.332,3.613,.163],B=[.336,3.661,.199];
      limb([-.217,4.107,0],[-.284,3.881,-.052],A,.086,cast,.624);
      limb([.207,4.127,0],[.303,3.864,.009],B,.092,cast,.61);
      bar([-.362,3.29,.015],[-.319,3.713,.201],.059,.086,oxide);
      bar([-.322,3.632,.17],[-.24,4.254,.469],.027,.027,black);
      chip([.33,3.661,.183],[.26,3.431,.408],.034,glint,.004);
      block(.334,3.603,.249,.123,.021,.028,oxide);
      portrait([0,4.423,0],.251,cast,black,.386);
      oval(0,4.488,-.031,.12,.085,.114,oxide,0,0,12);
      for(let j=0;j<19;j++){
        const t=-1.924+j*.211,x=.125*sin(t),b=-.117*cos(t);
        tube([[.5*x,4.546,.59*b],[x,4.439,b],[1.168*x,4.307,1.011*b],[1.337*x,4.163+.08*sin(7*t),b-.057]],.018,oxide,false,5,8);
      }
      break;
    }
    case 'savanna-3641043113':{
      frame(0,0,-.953);
      disk(0,0,-.21,.323,2.656,grey,2.671,36);
      post(0,0,2.582,2.079);
      around(64,(t,j)=>{
        const a=radial(t,2.582,.069),b=radial(t,2.582,2.058);
        chip(a,b,j%8?.019:.053,iron);
        if(j%8===0)facet(b,.067,.109,.067,iron);
      });
      for(let y of [.368,1.936])hoop(0,y,0,2.582,.031,iron,PI/2,0,48);
      pedestal([[.113,2.748,2.492,.285,slate],[.398,2.477,2.131,.249,shade],
        [.647,2.023,1.884,2.318,graphite],[2.965,2.261,2.076,.233,slate],[3.198,1.874,1.672,.081,cast]]);
      plaque(0,1.865,.953,1.49,1.179,black,warm,9);
      contact(0,0,2.056,1.888,6.391);
      for(let k of sides){
        shoe([.218*k,3.279,.171*k],1.269,oxide);
        beam([.214*k,3.414,.177*k],[.179*k,4.48,.066*k],.149,cast,.183,13);
      }
      profiles([[3.804,.714,.367,-.067],[4.181,.651,.327,-.084],[4.733,.593,.331],
        [5.299,.441,.3],[5.67,.481,.275],[5.779,.27,.234]],cast,37,.053);
      for(let k of sides)tube([[k*.149,5.819,.147],[k*.122,5.64,.279],[k*.036,5.294,.301]],.033,glint);
      // One long sleeve falls away from the raised forearm.
      plate([[-.294,5.687,-.206],[-.882,5.907,-.113],[-1.116,5.219,-.093],[-.413,4.771,-.227]],[0,0,.346],cast,glint);
      for(let i=0;i<6;i++)chip([-.363-i*.099,5.632+.043*i,.167],[-.416-i*.109,4.89+.063*i,.169],.021,glint);
      limb([-.344,5.581,.037],[-.833,5.662,.165],[-1.147,6.175,.38],.181,cast,.471);
      pointHand([-1.147,6.175,.38],[-1.383,6.427,.516],.304,glint);
      limb([.374,5.536,.016],[.647,5.009,-.116],[.631,4.642,.048],.218,cast,.423);
      hand([.641,4.582,.068],.312,1,glint,false);
      portrait([0,6.039,.016],.428,glint,oxide);
      cap([0,6.039,.016],.431,cast);
      break;
    }
    case 'savanna-11162002930':{
      frame(0,0,.857);
      slab(0,0,4.066,2.213,.19,grey);
      pedestal([[.19,3.817,1.986,.212,shade],[.402,3.653,1.831,.171,paleStone],
        [.573,3.466,1.643,.973,'#918776'],[1.546,3.731,1.888,.156,shade],[1.702,3.528,1.682,.048,oxide]]);
      contact(0,0,3.71,1.886,3.731);
      marks(0,1.126,.828,2.944,.535,6,black);
      for(let j=-1;j<=1;j++){
        const p=figure(.857,j*1.087,1.75,j===0?.203:-.044,j*.226),c=j===1?bark:cast;
        for(let k of sides){
          const a=k*.132,b=.07*(j*k+.334);
          oval(...p(a,.051,b),.083,.057,.161,c,0,0,8);
          beam(p(a,.05,b),p(k*.119,.537,.088),.056,c,.083,8);
          beam(p(k*.119,.5,.088),p(.107*k,1.042,0),.088,c,.127,8);
          if(j>=0)beam(p(.115*k,.623,.043),p(.115*k,.974,.011),.119,c,.145,8);
        }
        if(j<0)profiles([[2.251,.275,.193],[2.732,.196,.173],[2.874,.199,.144]],c,17,.045);
        profiles([[2.695,.233,.157],[2.969,.187,.139],[3.252,.27,.181],[3.361,.189,.136],[3.403,.088,.078]],c,16);
        for(let k of sides){
          const aim=j===0&&k<0?p(-.297,1.061,.176):j===1?p(k*.217,1.21,.236):p(k*.28,.909,.105);
          const mid=p(.334*k,1.232,-.064);
          beam(p(k*.223,1.517,0),mid,.087,c,.079,8);
          beam(mid,aim,.074,c,.048,7);
          oval(...aim,.054,.077,.052,c,0,0,7);
          if(j>=0){
            bar(p(.19*k,1.605,.096),p(.107*k,1.161,.131),.054,.049,glint);
            block(.143*k,2.952,.143,.128,.103,.084,oxide);
          }
        }
        head(...p(0,1.795,0),.295,c,oxide,black,j*.076);
        if(j>=0)cap(p(0,1.795,0),.311,oxide);
        else{
          oval(...p(0,1.882,-.036),.134,.084,.124,oxide,0,0,9);
          block(0,3.057,-.234,.554,.568,.297,bark);
          bar(p(-.227,1.55,.087),p(.196,1.127,.145),.057,.043,glint);
        }
        if(j===0){
          block(-.298,2.135,.169,.073,.743,.098,oxide);
          block(-.296,2.967,.179,.041,1.08,.051,black);
          profiles([[2.864,.226,.187],[2.943,.226,.179]],oxide,12);
        }
        if(j===1)block(0,3.029,.259,.691,.198,.231,oxide);
      }
      break;
    }
    case 'savanna-11162002931':{
      frame(0,0,-2.032);
      for(let j=0;j<4;j++){
        const w=3.504-j*.272;
        block(0,.084+j*.181,0,w,.187,w,j%2?graphite:slate);
        contact(0,0,w,w,(j+1)*.181);
      }
      pedestal([[.72,2.334,2.334,.244,iron],[.964,2.068,2.068,1.318,slate],[2.282,2.193,2.193,.148,shade],
        [2.43,1.876,1.876,.163,paleStone],[2.593,1.53,1.53,.315,shade]]);
      for(let j=0;j<9;j++){
        const w=1.347-.063*j,y=2.908+j*.69;
        prism(rect(y,w,w),rect(y+.688,w-.063,w-.063),j%2?paleStone:alabaster);
      }
      prism(rect(9.118,.78,.78),rect(9.743,.024,.024),alabaster);
      contact(0,0,2.183,2.183,9.742);
      around(4,t=>{
        frame(0,0,t-2.032);
        marks(0,1.609,1.039,1.326,.332,2,cream);
        block(0,2.794,.769,.725,.023,.009,grey);
      });
      break;
    }
    case 'savanna-8280330717':{
      frame(0,0,PI/2+.045);
      // The two legs of each arch stand on opposite verges. Offset the
      // crossings longitudinally so each tusk remains a continuous shell.
      for(let s of sides)for(let k of sides){
        const x=s*5.129+k*4.993,z=k*.966+s*.046;
        const side=u=>[x-k*(.334*u+6.139*u*u),.31+6.312*(1.358*u-.358*u*u),z];
        function shell(u,v,extra=0){
          const a=tau*v,r=.752*Math.pow(1-u,.756)+.014+extra;
          const tilt=k*Math.atan2(.334+12.278*u,6.312*(1.358-.716*u)),p=side(u);
          return add(p,[cos(tilt)*r*cos(a),sin(tilt)*r*cos(a),r*sin(a)]);
        }
        block(x,.147,z,1.772,.46,1.816,shade);
        disk(x,z,.377,.097,.794,slate,.793,16);
        grid(34,19,(u,v)=>shell(u,v),white);
        for(let j=1;j<=5;j++)grid(1,19,(u,v)=>shell(j*.158+u*.003,v,.009),'#c4c6c3');
        post(x,z,.722,2.07);
        for(let j=1;j<=6;j++){
          const u=.145*j,[a,y]=side(u),r=.759*Math.pow(1-u,.756)+.03;
          post(a,z,r,y+r,y-r-.268);
        }
      }
      break;
    }
    case 'savanna-1737903918':{
      const c='#a89e88',d='#867f70',rim='#b7ae98';
      frame(0,0,-.297);
      slab(0,0,3.051,1.962,.159,shade);
      block(0,.248,0,2.43,.179,1.643,d);
      post(0,0,.924,4.87);
      profiles([[.337,.904,.578],[1.047,.795,.492,-.077],[2.276,.706,.484,-.085],
        [2.63,.657,.501],[3.072,.437,.331],[3.413,.646,.455],[3.848,.804,.427],[4.095,.337,.301]],c,12);
      // Belt edges vary independently of the underlying carved taper.
      for(let j=0;j<7;j++){
        const r=1.003-j*.043,H=.484+j*.327;
        const P=(u,h,t)=>[r*(1+.043*t)*sin(tau*u)-.044,H+h+.102*sin(tau*u+j*3.1),.666*r*(1+t*.061)*cos(tau*u)];
        grid(17,1,(u,v)=>P(u,v*.269,1),j%2?d:c);
        grid(17,1,(u,v)=>P(u,.269,v),rim);
        grid(17,1,(u,v)=>P(u,.018,v),d);
      }
      head(0,4.213,-.034,.764,c,d,oxide,-.386);
      for(let k of sides){
        beam([k*.568,3.699,0],[k*.846,4.374,.131],.211,c,.173,8);
        beam([k*.846,4.374,.131],[k*.263,5.214,.096],.171,c,.123,8);
        oval(k*.221,5.239,.104,.159,.24,.128,c,.34*k,0,8);
        chip([k*.132,5.061,.041],[k*.27,4.833,.217],.096,c,.083);
        chip([k*.27,4.833,.217],[k*.164,4.742,.337],.079,c,.057);
        beam([k*.174,5.407,0],[k*.411,5.519,.021],.075,c,.056,8);
        beam([k*.411,5.519,.021],[k*.546,5.858,.063],.057,c,.04,8);
        hand([k*.546,5.873,.061],.256,k,c);
      }
      torso([0,4.989,.036],[0,5.454,0],.191,c);
      head(0,5.677,.046,.393,c,d,oxide,-.261);
      break;
    }
    case 'savanna-2694338788':{
      const t=3.088;
      frame(0,0,t);
      slab(0,0,4.646,2.541,.326,slate);
      pedestal([[.326,4.371,2.311,.163,shade],[.489,4.093,2.122,.796,'#8b6951'],[1.285,4.313,2.261,.139,shade],[1.424,4.119,2.163,.091,cast]]);
      contact(0,0,4.311,2.263,4.641);plaque(0,.873,1.073,1.453,.516);
      // The adults take different strides. Their inside hands meet the
      // shorter upward reach of the child a pace ahead.
      for(let k of sides){
        const p=figure(t,1.266*k,1.51,0),g=k>0?3.94:4.173;
        for(let l of sides){
          const b=l*.557;
          shoe(p(.236*l,0,b),1.237,cast);
          const K=p(.197*l,.792,.139+.307*l);
          beam(p(.233*l,.133,b),K,.109,cast,.161,10);
          beam(K,p(.193*l,1.582,0),.168,cast,.214,10);
        }
        if(k>0){
          profiles([[1.916,.523,.578,-.072,-.194],[2.404,.447,.437,0,-.076],
            [3.014,.343,.304],[3.33,.269,.209],[3.733,.343,.266,0,.08],[3.921,.258,.174,0,.119]],bark,23,.058);
          for(let j=0;j<6;j++)chip([-.211+j*.082,3.19,.187],[-.422+j*.151,1.944,.332],.027,glint);
        }else{
          torso(p(0,1.483,0),p(0,2.602,.088),.353,cast);
          profiles([[2.499,.429,.341],[2.853,.406,.32],[3.268,.319,.244]],bark,23,.037);
          for(let l of sides)oval(.179*l,3.828,.28,.201,.118,.094,glint,0,0,8);
        }
        const a=[0,g,.116],q=[-.693*k,3.229,.428];
        limb([-.311*k,g-.204,.091],[-.539*k,g-.599,.133],q,.123,cast,.526);
        limb([.294*k,g-.182,.106],[.513*k,g-.577,-.236],[.583*k,g-.992,-.279],.128,cast,.514);
        head(0,g+.237,.111,.435,cast,oxide,black,-.067);
        oval(0,g+.339,.045,.19,.148,.178,oxide,0,0,10);
        if(k>0)oval(0,g+.348,-.126,.17,.141,.133,oxide,0,0,10);
      }
      const p=figure(t,0,1.504,.408);
      torso(p(0,1.009,0),p(0,1.646,.037),.251,glint);
      for(let k of sides){
        const K=p(.133*k,.562,.216*k+.113);
        shoe(p(.141*k,.011,.34*k),.74,cast);
        beam(p(.146*k,.079,.344*k),K,.079,glint,.107);
        beam(K,p(.108*k,1.026,0),.123,cast,.148);
        limb(p(k*.222,1.498,0),p(k*.399,1.461,.018),[k*.573,3.226,.024],.084,glint);
      }
      head(0,3.349,.076,.337,glint,cast,oxide,-.145);
      oval(0,3.462,.046,.134,.091,.153,cast,0,0,9);
      break;
    }
    case 'savanna-273348341':{
      frame(0,0,-.416);
      const green='#435046',aqua='#59695d';
      slab(0,0,2.928,2.813,.169,grey);
      pedestal([[.169,2.634,2.495,.204,shade],[.373,2.301,2.296,.217,paleStone],[.59,1.911,1.954,1.831,warm],
        [2.421,2.109,2.106,.207,paleStone],[2.628,1.838,1.843,.243,shade],[2.871,1.539,1.652,.079,oxide]]);
      contact(0,0,2.224,2.236,5.334);
      around(4,(t,j)=>{
        frame(0,0,t-.416);
        const z=j%2?.963:.984;
        if(j%2){
          block(0,1.516,z,1.672,1.394,.047,green);
          for(let n=0;n<7;n++){
            const a=-.696+n*.224;
            facet([a,1.601,z+.072],.091,.299,.074,aqua);
            facet([a+.042,1.959,z+.061],.074,.096,.052,aqua);
            for(let k of sides)chip([a,1.394,z+.058],[a+k*.107,1.061,z+.069],.041,aqua);
            chip([a-.103,1.666,z+.083],[a+.123,1.997,z+.112],.019,glint);
          }
        }else plaque(0,1.467,z,1.308,1.013,green,warm,8);
      });
      frame(0,0,-.416);
      for(let k of sides){
        const b=.536*k;
        shoe([k*.167,2.952,b],.924,green);
        const knee=[k*.179,3.521,b*.636+.161],ankle=[.166*k,3.061,b];
        beam(ankle,knee,.087,green,.116,10);
        for(let j=0;j<6;j++)beam(mix(ankle,knee,j*.143),mix(ankle,knee,j*.143+.102),.096+j*.004,aqua,.1+j*.004,8);
        beam(knee,[k*.116,4.104,-.039],.142,green,.166,11);
        bar([k*.232,4.876,.267],[k*.156,4.302,.211],.079,.052,oxide);
        block(k*.144,4.319,.192,.21,.168,.146,aqua);
      }
      profiles([[3.981,.322,.233,0,-.084],[4.337,.288,.214,0,.018],
        [4.719,.339,.248,0,.141],[4.873,.232,.176,0,.196]],green,18);
      block(0,4.554,-.241,.516,.634,.289,oxide,0,0,.244);
      beam([-.308,4.842,-.197],[.308,4.842,-.197],.113,aqua);
      portrait([0,5.091,.311],.341,green,black);
      cap([0,5.091,.311],.378,green);
      limb([-.31,4.686,.141],[-.44,4.369,-.172],[-.241,4.388,.339],.126,green,.552);
      limb([.287,4.722,.121],[.398,4.338,.327],[.174,4.432,.849],.121,green,.561);
      bar([-.526,4.379,.011],[.317,4.461,1.023],.094,.106,oxide);
      beam([-.243,4.453,.345],[.671,4.542,1.456],.029,black);
      chip([.58,4.514,1.418],[.823,4.579,1.775],.037,aqua,.004);
      break;
    }
    case 'savanna-31571644':{
      const t=.238,rock='#9e9480',links='#655140';
      frame(0,0,t);
      slab(0,0,4.57,2.449,.083,rock);
      for(let k of sides){
        block(0,.302,1.18*k,4.661,.61,.183,shade);
        block(k*2.228,.302,0,.18,.61,2.343,shade);
        contact(0,k*1.18,4.664,.177,.611);contact(k*2.228,0,.183,2.398,.611);
      }
      for(let j=0;j<84;j++)facet([random()*4.264-2.132,.115,random()*2.127-1.062],.094,.071,.073,j%3?shade:slate);
      let last;
      for(let [j,a,b,h,d] of [[0,-1.567,.166,1.479,-.624],[1,-.863,-.375,1.694,.166],[2,-.079,.257,1.333,-.097],
        [3,.699,-.343,1.753,.506],[4,1.471,.15,1.555,.77]]){
        const c=j%2?'#948e82':'#ada494',s=h*.164;
        figure(t,a,0,b,d);
        profiles([[.083,.264,.206],[h*.382,.213,.163],[h*.577,.198,.164],[h*.736,.274,.193],[h*.823,.242,.136],[h*.848,.122,.096]],c,10,.021);
        for(let k of sides){
          const elbow=[k*.273,h*.551,-.021];
          beam([k*.231,h*.758,0],elbow,.078,c,.068,6);
          beam(elbow,[k*.207,h*.382,.136],.069,c,.054,6);
        }
        head(0,h-.53*s,.027,s,c,shadow,oxide,.192*cos(j*1.71));
        post(0,0,.289,h);
        if(j===2)continue;
        hoop(0,h*.848,0,.133,.019,links,PI/2,0,14);
        frame(0,0,t);
        const q=[a,h*.848,b+.077];
        if(last){
          const n=j===3?16:10;
          for(let k=0;k<=n;k++){
            const f=k/n,p=mix(last,q,f);p[1]-=.233*sin(PI*f);
            hoop(...p,.053,.009,links,k%2?PI/2:0,Math.atan2(last[2]-q[2],q[0]-last[0]),8);
          }
        }
        last=q;
      }
      break;
    }
    case 'savanna-7745601775':{
      // OSM 169866126 and parts. Local +z follows the service road.
      const turn=1.759,stone='#e7d6b8',joint='#b7a589',ink='#212427';
      frame(0,0,turn);
      for(const k of sides){
        slab(k*9.5,0,6,10,12.72,stone);
        for(const l of sides){
          // The intermediate piers are paired, with a gap between them.
          slab(k*4.95,l*4,.7,2,12.72,paleStone);
          for(const u of [4.95,7.52,11.53])hoop(k*u,11.3,l*5.045,.361,.061,ink,0,0,20);
          hoop(k*12.547,11.3,l*3.94,.361,.061,ink,0,PI/2,20);
          for(let j=1;j<13;j++){
            block(k*9.5,j,l*5.009,6,.019,.019,joint);
            block(k*12.509,j,l*2.5,.019,.019,5,joint);
            for(let m=0;m<2;m++)block(k*(7.54+m*2.3+j%2*.92),j-.5,l*5.009,.017,.98,.018,joint);
          }
        }
      }
      // Continuous soffit, recessed coffers and stepped cornice.
      block(0,16.36,0,25,7.28,10,stone);
      contact(0,0,25,10,20,0,12.72);
      for(let i=-3;i<=3;i++){
        block(i*1.39,12.58,0,.19,.28,10,cream);
        for(let j=-3;j<=3;j++){
          if(i<3)block(i*1.39+.695,12.58,j*1.45,1.2,.28,.19,cream);
          if(i<3&&j<3)block(i*1.39+.695,12.695,j*1.45+.725,.64,.05,.59,'#735440');
        }
      }
      for(const [y,w,h,d,c] of [[15.83,25.54,.34,10.54,joint],[16.11,26.17,.22,11.17,cream],[19.79,25.4,.22,10.4,paleStone]])
        block(0,y,0,w,h,d,c);
      for(const k of sides){
        frame(0,0,turn+(k<0?PI:0));
        glyphs('AD 1957',0,18.01,5.058,1.04,ink);
        glyphs('FREEDOM AND JUSTICE',0,14.29,5.06,1.02,ink);
        for(const l of sides){
          block(l*5,18.1,5.08,.21,3.76,.16,cream);
          block(0,18.1+l*1.44,5.08,9.79,.16,.16,cream);
        }
        // Four outward-facing stars around the light masonry core.
        frame(0,0,turn+k*PI/2);
        star(0,22.23,1.53,2.13,ink,.18);
      }
      frame(0,0,turn);
      disk(0,0,20,1,3.11,cream,3.05,32);
      block(0,22,0,3.06,2,3.06,cream);
      // Corner floodlight housings. Control and output are unverified.
      for(const a of [-11.9,11.9])for(const b of [-4.54,4.54]){
        block(a,20.15,b,.066,.3,.074,iron);
        block(a,20.41,b,.52,.24,.18,graphite);
        block(a,20.41,b+Math.sign(b)*.097,.433,.162,.014,alabaster);
      }
      for(const k of sides){
        frame(0,0,turn+(k<0?PI:0));
        star(0,22.23,1.53,2.13,ink,.18);
      }
      frame(0,0,turn);
      if(outlineOnly)break;
      // Roundabout basins, OSM 527627551/2. Keep the axial drive clear.
      for(const a of [-26,27]){
        const g=grade(a,0);
        disk(a,0,g-.29,.67,4,cream,4,32);
        disk(a,0,g+.38,.055,3.68,'#548c95',3.68,32);
        hoop(a,g+.46,0,3.84,.16,paleStone,PI/2,0,32);
        disk(a,0,g+.435,.73,.47,alabaster,.26,16);
        post(a,0,4,g+.54);
        for(const l of sides){
          const b=l*8.1;
          for(let j=-4;j<=4;j++){
            const u=a+j*1.67,h=grade(u,b);
            block(u,h+.5,b,.27,1.15,.31,white);
            if(j<4){
              const end=grade(u+1.67,b);
              bar([u,h+1.09,b],[u+1.67,end+1.09,b],.18,.35,white);
              for(let i=1;i<5;i++)block(u+i*.334,h+.48+(end-h)*i/5,b,.113,1.09,.16,cream);
              contact(u+.835,b,1.67,.35,Math.max(h,end)+1.18);
            }
          }
        }
      }
      break;
    }
    case 'savanna-169866122':{
      const turn=.201+PI,ivory='#f5efdf',sand='#dfc695',steel='#596166',ochre='#b69967';
      // Both inner returns frame the arrival. See accra378.md for image
      // provenance. Private reviewing levels have no invented approach.
      // Three western spectator roofs facing the open court.
      // Existing mapped yaw faces back into the court. Reuse the continuous
      // half-step aisles and bench contacts in that roof's own local frame.
      const westMiddle=stand?.way===169866121;
      // The northernmost roof completes the run along the western apron.
      // Preserve its own offset, court-facing yaw and red seating palette.
      const westNorth=stand?.way===169866125;
      const westApproach=stand?.way===169866124||westMiddle||westNorth;
      const shelter=(yaw,covers)=>{
        if(!store||!parent)return;
        const root=new T.Group();
        root.position.set(x,base,z);root.rotation.y=yaw;parent.add(root);
        const register=()=>{(G.sys.rainCovers??=new Map()).set(root,covers)};
        const retire=()=>G.sys.rainCovers?.delete(root);
        parent.addEventListener('added',register);
        parent.addEventListener('removed',retire);
        register();
      };
      if(stand?.way===169866129||stand?.way===169866130||westApproach){
        // OSM 169866129 / 169866130 / 169866124 / 169866121 / 169866125 alongside pedestrian way 11529315.
        // HACSA Independence Square, stands and canopy. Retain the prior
        // six bays and fifteen tiers as estimates. No enclosed rooms.
        const {yaw,width:w,depth:d}=stand,c=cos(yaw),s=sin(yaw);
        frame(0,0,yaw);
        const bay=(w-2)/6,end=3*bay,lip=d/2-.54,back=lip-12.6;
        const datum=grade(0,lip),rise=.174,top=datum+31*rise;
        // Both inner roofs at Independence Square. Open stands per HACSA.
        // Lanoo's under-canopy view shows the projecting pale rafters.
        // Keep the existing slope. Fit the beam to the underside of the sheet.
        const roof=datum+9.18,frames=[],pitch=.046;
        const soffit=v=>roof+v*Math.tan(pitch)-.17/cos(pitch);
        shelter(yaw,[{x:0,z:0,w,t:d,bottom:datum-1,top:roof-.17}]);
        function support(a,b,width,depth,lo,hi,stair=false,crossbar=false,dryStand=false){
          if(store)store.add(solid(x+offset.x+a*c+b*s,z+offset.z+b*c-a*s,
            width/2,depth/2,yaw,base+offset.y+lo,base+offset.y+hi,
            'smooth',{fixed:true,noGrip:true,stair,crossbar,dryStand}));
        }
        // Land on the terrain at the central aisle. Where the apron drops
        // away, split the first rise into short additional concrete steps.
        for(let n=-18;n<18;n++){
          const width=bay/6,u=(n+.5)*width,y=datum+rise;
          const count=Math.min(5,Math.max(1,Math.ceil((y-grade(u,lip))/.20)));
          const floor=grade(u,lip+(count-1)*.42);
          for(let j=1;j<count;j++){
            const b=lip+(count-j-.5)*.42,h=floor+(y-floor)*j/count;
            const low=Math.min(h-.22,grade(u,b)-.24);
            block(u,(h+low)/2,b,width,h-low,.42,paleStone);
            support(u,b,width,.42,-Infinity,h,true,false,true);
          }
        }
        const lowerPaint=westNorth?'#873c35':westMiddle?'#bc932f':'#596c59';
        const edgePaint=westNorth?'#bd6957':westMiddle?'#e0b84e':'#87937e';
        // A stepped soffit under the open rake. Each concrete slab owns
        // precisely one footprint. The outer 0.72 m is the half aisle.
        const slabAt=(l,r,b,y,ink,aisle,depth=.42)=>{
          const u=(l+r)/2,width=r-l,lo=b>lip-1.3?
            Math.min(y-.56,grade(u,b)-.24):y-.56;
          if(westNorth){
            // Same slab and footprint. Separate the sun-exposed tread,
            // narrow leading edge and riser without overlaying a second top.
            const near=b+depth/2,far=b-depth/2;
            const line=near-.028;
            const A=[l,y,near],B=[r,y,near],C=[r,y,far],D=[l,y,far];
            const E=[l,lo,near],F=[r,lo,near],H=[r,lo,far],J=[l,lo,far];
            const L=[l,y,line],R=[r,y,line];
            const concrete=aisle?'#a19989':ink;
            if(depth>.11){
              face([A,B,R,L],aisle?'#cbc2ae':edgePaint);
              face([L,R,C,D],ink);
            }else face([A,B,C,D],ink);
            face([E,F,B,A],concrete);
            face([F,H,C,B],concrete);
            face([H,J,D,C],concrete);
            face([J,E,A,D],concrete);
            face([J,H,F,E],paleStone);
          }else block(u,(lo+y)/2,b,width,y-lo,depth,ink);
          support(u,b,width,depth,lo,y,aisle,false,true);
        };
        for(let j=0;j<15;j++){
          const b=lip-.84*j-.21,h=datum+(2*j+1)*rise;
          slabAt(-end,end,b,h,j%2?'#a8a091':'#aba496',true);
          for(let i=-3;i<=3;i++){
            const u=i*bay,l=Math.max(-end,u-.72),r=Math.min(end,u+.72);
            slabAt(l,r,b-.42,h+rise,paleStone,true);
            if(i===3)continue;
            const a=u+bay/2,len=bay-1.44;
            // Keep the rear line, risers and
            // .84 pitch. Allow a standing footway at the seat face.
            // Estimated section, not a surveyed bench dimension.
            const inset=.10,seatZ=b-.42-inset/2,paint=b-.209-inset;
            slabAt(r,u+bay-.72,b-.21-inset/2,h,j%2?'#a8a091':'#aba496',true,inset);
            slabAt(r,u+bay-.72,seatZ,h+2*rise,j%3?stand.seat:lowerPaint,false,.42-inset);
            face([[r,h+.28,paint],[u+bay-.72,h+.28,paint],
              [u+bay-.72,h+.312,paint],[r,h+.312,paint]],edgePaint);
            if(store&&offset)frames.push(new T.Matrix4().makeRotationY(yaw)
              .scale(new T.Vector3(len/2.78,2*rise/.52,1))
              .setPosition(x+a*c+seatZ*s,base+h,z+seatZ*c-a*s));
          }
        }
        if(frames.length){
          let mounted=false;
          function attach(){
            if(mounted)return;
            mounted=true;
            for(const m of frames){
              // Only the tread directly in front or the active seat can
              // reattach. Approaches from the back and adjacent rows fail.
              const e=m.elements;
              addBench(parent,m,offset,{dryStand:true,get inside(){
                const player=G.player,p=player?.pos;
                if(!p||Math.abs(p.y-offset.y-e[13])>.21)return false;
                const u=p.x-offset.x-e[12],v=p.z-offset.z-e[14];
                const front=u*s+v*c,along=u*c-v*s;
                const radius=player.shape?.r||.4;
                if(Math.abs(along)>.5*(bay-1.44)-Math.max(.30,radius))return false;
                // The same standing spot is restored by benches.stand().
                // Keep this seat live through its interpolation and remount.
                if(player.seat?.bench)return Math.abs(front)<.69;
                return front>=.16+radius-1e-6&&front<=.68;
              }});
            }
          }
          parent.addEventListener('added',attach);
          parent.addEventListener('removed',()=>{mounted=false});
          attach();
        }
        // The original columns pierced the upper treads. Keep the whole
        // shaft behind the rake and carry the cantilever above head level.
        for(let i=-3;i<=3;i++){
          const u=i*bay,b=back-.91,h=grade(u,b)-.26;
          const cap=soffit(b),v=(b+lip)/2,len=lip-b,thick=.36/cos(pitch);
          block(u,(cap+h)/2,b,.48,cap-h,.54,cream);
          support(u,b,.48,.54,-Infinity,cap);
          // Tilted box and contact use the same rise. Bury the joint 5 mm
          // inside the roof to prevent a coincident exposed top face.
          block(u,soffit(v)-thick/2+.005,v,.34,.36,len/cos(pitch),ivory,0,0,-pitch);
          if(store)store.add(solid(x+offset.x+u*c+v*s,z+offset.z+v*c-u*s,
            .17,len/2,yaw,base+offset.y+cap+.005-thick,base+offset.y+cap+.005,
            'smooth',{fixed:true,noGrip:true,tilt:len*Math.tan(pitch),thick}));
          if(i===3)continue;
          const a=u+bay/2;
          for(const v of [back+.21,back+5.25]){
            const foot=grade(a,v)-.28,head=datum+(lip-v+.21)*rise/.42-.56;
            if(head<=foot)continue;
            block(a,(head+foot)/2,v,.43,head-foot,.4,cream);
            support(a,v,.43,.4,-Infinity,head);
          }
          // Match the rise of the stepped slabs. The old last contact
          // reached 178 mm above the footway in the middle of each bay.
          // Retain the two pier lines and bear into the .56 m slabs.
          const toe=lip-.42,heel=back+.21,span=toe-heel,mid=(toe+heel)/2;
          const beamTop=z=>datum+rise+(lip-z)*rise/.42-.41;
          const low=beamTop(toe),high=beamTop(heel),depth=.40;
          plate([[a-.17,low,toe],[a+.17,low,toe],
            [a+.17,high,heel],[a-.17,high,heel]],[0,-depth,0],sand,sand);
          // Local +z points downhill in this stand. Reverse both axes
          // so the sloped solid starts at the toe and rises to the rear.
          if(store)store.add(solid(x+offset.x+a*c+mid*s,z+offset.z+mid*c-a*s,
            .17,span/2,yaw+PI,base+offset.y+low-depth,base+offset.y+low,
            'smooth',{fixed:true,noGrip:true,tilt:high-low,thick:depth}));
        }
        // Continuous rails along both returns and across the rear edge.
        for(const k of sides){
          const u=k*(end+.045);
          for(let j=0;j<=15;j++){
            const b=lip-.84*j,y=datum+(1+2*j)*rise;
            block(u,y+.44,b,.08,1.22,.08,steel);
            if(j===15)continue;
            for(const t of [.53,1.04])beam([u,y+t,b],[u,y+t+2*rise,b-.84],.037,steel);
            {
              support(u,b,.08,.08,y-.17,y+1.05);
              for(const t of [.53,1.04])for(let q=0;q<3;q++){
                const h=y+t+2*rise*q/3;
                support(u,b-.14-.28*q,.074,.28,h-.037,h+2*rise/3+.037,false,true);
              }
            }
          }
        }
        for(const t of [.53,1.04])block(0,top+t,back-.045,2*end,.07,.07,steel);
        for(let n=-15;n<=15;n++)block(n*end/16,top+.43,back-.045,.065,1.22,.065,steel);
        {
          for(const k of sides)support(k*(end+.045),back,.08,.08,top-.17,top+1.05);
          for(let n=-15;n<=15;n++)support(n*end/16,back-.045,.065,.065,top-.18,top+1.04);
          for(const t of [.53,1.04])support(0,back-.045,2*end,.07,top+t-.035,top+t+.035,false,true);
        }
        block(0,roof,0,w,.34,d,ivory,0,0,-pitch);
        for(let j=0;j<3;j++)block(0,roof+.59-.22*j,d/2+.07,w,.22,.17,['#a93c33','#deb83f','#257455'][j]);
        star(0,roof+.37,d/2+.155,.31,black,.045);
        {
          if(store)store.add(solid(x+offset.x,z+offset.z,w/2,d*cos(pitch)/2,yaw,
            base+offset.y+roof-d*sin(pitch)/2-.17,base+offset.y+roof-d*sin(pitch)/2+.17,
            'smooth',{fixed:true,tilt:d*sin(pitch),thick:.34}));
          support(0,d/2+.07,w,.17,roof+.04,roof+.70);
        }
        break;
      }
      if(stand){
        // Six raked bays per roof. The lower half-steps are the aisles.
        const {yaw,width:w,depth:d}=stand;
        frame(0,0,yaw);
        const bay=(w-2)/6,front=d/2-.75;
        for(let i=-3;i<=3;i++){
          const u=i*bay,h=grade(u,-6),shaftTop=9.00; // Seat the inclined cap inside the sloping canopy.
          bar([u,h-.25,-6],[u,shaftTop,-3.6],.49,.62,cream);
          bar([u,5.25,-5.59],[u,9.29,front],.36,.46,ivory);
          bar([u,8.57,-d/2],[u,9.31,d/2],.34,.42,sand);
          for(let j=0;j<5;j++)contact(u,-6+.48*(j+.5),.5,1.1,h+(shaftTop-h)*(j+1)/5,0,j?h+(shaftTop-h)*j/5:-Infinity);
        }
        // Northeast centre aisle. Split the exposed first riser on the falling apron.
        if(stand.way===169866127){
          const lip=front+.42,run=.56;
          if(.32-grade(0,lip)>.4){
            const foot=grade(0,lip+3*run);
            for(let k=1;k<=3;k++){
              const b=lip+(3.5-k)*run,h=foot+(.32-foot)*k/4;
              const low=Math.min(foot,grade(0,b))-.18;
              block(0,(h+low)/2,b,1.12,h-low,run,paleStone);
              contact(0,b,1.12,run,h,0,-Infinity);
            }
          }
        }
        for(let j=0;j<15;j++){
          const b=front-j*.84,h=.32+j*.36;
          const low=j?h-.36:Math.min(-.14,grade(0,b)-.14);
          block(0,(h+low)/2,b,w-.6,h-low,.84,j%2?'#928879':'#a1998a');
          contact(0,b,w-.6,.84,h,0,j?h-.36:-Infinity);
          for(let i=-3;i<3;i++){
            const u=(i+.5)*bay;
            block(u,h+.091,b-.197,bay-1.38,.182,.412,stand.seat);
            const a=i*bay;
            block(a,h+.09,b-.21,1.12,.18,.42,paleStone);
            contact(a,b-.21,1.12,.42,h+.18,0,h);
            contact(u,b-.197,bay-1.38,.412,h+.182,0,h);
          }
        }
        for(let i=-3;i<3;i++){
          const u=(i+.5)*bay;
          bar([u,.02,front],[u,5.22,front-12],.39,.44,cream);
          block(u,2.49,front-11.94,.43,5.32,.43,cream);
          contact(u,front-11.94,.43,.43,5.15);
        }
        const roofTint=stand.way===169866123?'#e5c89e':ivory;
        block(0,9.18,0,w,.34,d,roofTint,0,0,-.046);
        for(let j=0;j<3;j++)block(0,9.77-.22*j,d/2+.07,w,.22,.17,['#a93c33','#deb83f','#257455'][j]);
        star(0,9.55,d/2+.155,.31,black,.045);
        // Match the eastern canopy slope and keep its tricolour edge separate.
        if(store){
          const pitch=.046,thick=.34/cos(pitch),low=base+offset.y+9.18-d*sin(pitch)/2+thick/2;
          store.add(solid(x+offset.x,z+offset.z,w/2,d*cos(pitch)/2,yaw,low-thick,low,
            "thing",{fixed:true,tilt:d*sin(pitch),thick}));
          contact(0,d/2+.07,w,.17,9.88,0,9.22);
        }
        break;
      }
      frame(0,0,turn);
      // Accra parade front: bare side masts and the curved reviewing
      // platform seen from the court. Positions and section estimated.
      // https://news.delta.com/spotlight/ghana
      // https://commons.wikimedia.org/wiki/File:Independence_Square_-_Accra,_Ghana1.jpg
      shelter(turn,[{x:0,z:0,w:34.6,t:12.76,bottom:-1,top:5.16},
        {x:0,z:9.36,w:8.54,t:5.96,bottom:-1,top:5.16},
        {x:0,z:10.75,w:8.28,t:8.28,bottom:5.98,top:10.66,oval:true}]);
      if(!outlineOnly)for(const k of sides){
        const a=k*34,b=11,g=grade(a,b)+.082;
        disk(a,b,g-.25,.52,.42,ivory,.34,16);
        disk(a,b,g+.27,.16,.24,steel,.24,16);
        disk(a,b,g+.43,20.72,.118,ivory,.066,12);
        oval(a,g+21.22,b,.103,.11,.103,ochre);
        post(a,b,.42,g+.27);post(a,b,.24,g+.43,g+.27);post(a,b,.118,g+21.33,g+.43);
      }
      // Paired arch webs. Sweep the four skins continuously without caps
      // between segments. Crown channels follow the curve on both elevations.
      const edge=(t,f)=>[(25.32-4.05*f)*t,(30-2.59*f)*(1-t*t)-.26*t*t];
      for(const k of sides){
        const pt=(u,f,b)=>[...edge(2*u-1,f),k*b];
        for(const b of [5.11,7.65])grid(80,1,(u,v)=>pt(u,v,b),b>6?ivory:cream);
        for(const f of [0,1])grid(80,1,(u,v)=>pt(u,f,5.11+2.54*v),f?shade:ivory);
        for(const f of [.43,.72])grid(48,1,(u,v)=>pt(.186+.628*u,f+v*.026,7.675),ochre);
        for(const l of sides)for(let j=0;j<12;j++){
          const lo=j*1.5,hi=lo+1.5;
          const outer=25.32*Math.sqrt((30-lo)/30.26),inner=21.27*Math.sqrt((27.41-hi)/27.67);
          contact(l*(outer+inner)/2,k*6.38,outer-inner,2.54,hi,0,j?lo:-Infinity);
        }
      }
      // Open ground arcade, not a plinth. The reviewing balcony projects
      // north of the main footprint. Its suspended shade is stayed above it.
      for(const u of [-16.6,-10.9,-3.32,3.32,10.9,16.6])
        for(const b of [-4.86,4.86])slab(u,b,1,1.31,5.16,sand);
      const deck=(a,y,b,w,h,d,c)=>{
        block(a,y+h/2,b,w,h,d,c);
        contact(a,b,w,d,y+h,0,y);
      };
      deck(0,5.16,0,34.6,.82,12.76,sand);
      deck(0,5.16,9.36,8.54,.82,5.96,sand);
      const nose=[[-4.27,12.34],[-2.5,14.25],[0,15],[2.5,14.25],[4.27,12.34]];
      plate(nose.map(([u,b])=>[u,5.16,b]),[0,.82,0],sand,sand);
      contact(0,13.29,6.73,1.9,5.98,0,5.16);
      contact(0,14.61,2.6,.74,5.98,0,5.16);
      for(let j=0;j<4;j++){
        deck(0,5.98,1.1-j*1.33,29,(j+1)*.42,1.33,'#69655d');
      }
      function rail(a,b,y,w){
        for(const dy of [.46,.98])block(a,y+dy,b,w,.054,.067,steel);
        const n=Math.ceil(w/1.46);
        for(let i=0;i<=n;i++)block(a+w*(i/n-.5),y+.49,b,.055,.98,.055,steel);
        contact(a,b,w,.07,y+1,0,y);
      }
      for(const k of sides){
        if(k<0)rail(0,-6.29,5.98,34);
        rail(k*10.7,6.29,5.98,12.55);
        rail(0,k*8.73,15.83,50.1);
        for(const l of sides)beam([k*4.1,5.97,l>0?12:9],[k*1.2,15.21,8.76],.066,steel);
      }
      // Follow the projecting balcony, including the angled end returns.
      // Keep the underside open. Crossbars are separate elevated contacts.
      const rim=[[-4.27,6.29],...nose,[4.27,6.29]];
      for(let i=1;i<rim.length;i++){
        const [a,b]=rim[i-1],[u,v]=rim[i],w=Math.hypot(u-a,v-b);
        const yaw=Math.atan2(b-v,u-a),n=Math.ceil(w/1.15);
        for(let j=0;j<n;j++){
          const p=a+(u-a)*j/n,q=b+(v-b)*j/n;
          block(p,6.485,q,.056,1.01,.056,steel);
          contact(p,q,.056,.056,6.99,0,5.98);
        }
        for(const h of [6.46,6.97]){
          block((a+u)/2,h,(b+v)/2,w+.02,.056,.06,steel,yaw);
          const angle=turn+yaw;
          if(store)store.add(solid(x+offset.x+(a+u)*.5*cos(turn)+(b+v)*.5*sin(turn),
            z+offset.z+(b+v)*.5*cos(turn)-(a+u)*.5*sin(turn),
            (w+.02)/2,.03,angle,offset.y+base+h-.028,offset.y+base+h+.028,
            'smooth',{fixed:true,crossbar:true}));
        }
        block((a+u)/2,5.84,(b+v)/2,w,.115,.074,ivory,yaw);
      }
      block(4.27,6.485,6.29,.056,1.01,.056,steel);
      contact(4.27,6.29,.056,.056,6.99,0,5.98);
      // Disc and tapered cap share one underside. The central fastening
      // and radial seams are visible on foot beneath the suspended shade.
      post(0,10.75,4.14,10.83,10.66);
      for(let i=0;i<6;i++)post(0,10.75,4.14-3.76*i/6,
        10.83+1.43*(i+1)/6,10.83+1.43*i/6);
      disk(0,10.75,10.58,.08,.32,steel,.32,24);
      around(24,t=>beam([.32*cos(t),10.653,10.75+.32*sin(t)],
        [4.11*cos(t),10.653,10.75+4.11*sin(t)],.019,shade,.019,5));
      disk(0,10.75,10.66,.17,4.14,ivory,4.14,32);
      disk(0,10.75,10.83,1.43,4.14,ivory,.38,32);
      // Deep upper bridge, cantilevered eaves and the offset window bank.
      deck(0,13.1,0,48.8,1.97,10.2,sand);
      deck(0,15.07,0,50.7,.76,17.66,ivory);
      deck(0,20.55,0,50.7,.72,17.66,ivory);
      for(const k of sides){
        block(0,21.46,k*8.68,50.5,.38,.27,sand);
        block(0,15.04,k*8.74,50.6,.12,.21,ochre);
        for(let i=-10;i<=10;i++)block(2.37*i,21.46,k*8.825,.061,.32,.035,ochre);
      }
      for(const a of [-3.55,0,3.55])beam([a,21.27,7.96],[a,25.54,7.96],.049,steel);
      const windows=glazing(parent);
      const panePoint=(a,h,b)=>[x+a*cos(turn)+b*sin(turn),base+h,z+b*cos(turn)-a*sin(turn)];
      for(const [a,w,b] of [[0,7.7,4.8],[10.1,6.3,2.8]]){
        for(const k of sides){
          deck(a,15.83,k*b,w,2.39,.22,cream);
          block(a,20.33,k*b,w,.44,.22,ivory);
          contact(a,k*b,w,.18,20.11,0,18.22);
          contact(a,k*b,w,.22,20.55,0,20.11);
          for(let i=0;i<=6;i++)block(a+w*(i/6-.5),19.165,k*b,.072,1.89,.18,steel);
          for(let i=0;i<6;i++)block(a+w*((i+.5)/6-.5),19.14,k*b,w/6-.072,.064,.18,steel);
          const p=(dx,y)=>panePoint(a+dx*w/2,y,k*b);
          windows.pane(p(-1,18.22),p(1,18.22),p(1,20.11),p(-1,20.11));
          deck(a+k*(w/2-.11),15.83,0,.22,4.72,2*b-.22,cream);
        }
      }
      windows.finish();
      // Small downlight housings on the underside of the cantilever.
      for(const u of [-19,-9,9,19]){
        disk(u,6.88,20.39,.16,.16,steel,.16,10);
        disk(u,6.88,20.362,.028,.12,alabaster,.12,10);
      }
      if(outlineOnly)break;
      // White parade alignment stripe on the square, following the street
      // grade. The public plaza itself remains with the terrain renderer.
      grid(42,1,(u,v)=>{
        const b=15.2+84*u,a=(v-.5)*.18;
        // Match pavement.js regional roadLift (.082) and paint (.012).
        return [a,grade(a,b)+.094,b];
      },white);
      // Open side fences and the two approaches beside the stand.
      for(const k of sides){
        for(let i=0;i<9;i++){
          const a=k*(26+i*1.72),b=-7.85,u=a+k*1.72;
          const g=grade(a,b),h=grade(u,b);
          block(a,g+.59,b,.095,1.35,.1,steel);
          for(const y of [.16,1.19])bar([a,g+y,b],[u,h+y,b],.06,.072,steel);
          for(let j=1;j<7;j++){
            const t=j/7;
            block(a+(u-a)*t,g+(h-g)*t+.674,b,.029,1.02,.029,steel);
          }
          contact((a+u)/2,b,1.72,.1,Math.max(g,h)+1.22);
          if(i===8)block(u,h+.59,b,.095,1.35,.1,steel);
        }
      }
      // Edge rails flank way 1443211749, leaving its entire centreline open.
      for(const k of sides){
        const p=t=>[20.8+13.3*t+.92*k,-9.5-8.9*t+1.38*k];
        for(let i=0;i<=10;i++){
          const [a,b]=p(i/10),g=grade(a,b);
          if(i<2&&k>0)continue;
          if(i<10){
            const [u,v]=p((i+1)/10);
            bar([a,g+.044,b],[u,grade(u,v)+.044,v],.154,.19,i%2?white:graphite);
          }
          block(a,g+.435,b,.083,1.03,.083,steel);
          post(a,b,.066,g+.95);
          if(i===10)continue;
          const [u,v]=p((i+1)/10);
          for(const h of [.43,.91])beam([a,g+h,b],[u,grade(u,v)+h,v],.036,steel,.036,6);
          contact((a+u)/2,(b+v)/2,1.61,.08,Math.max(g,grade(u,v))+.95,.59);
        }
      }
      break;
    }
    case 'savanna-316143864':{
      const stone='#a6a6a1',seam='#868a88';
      disk(0,0,-.178,.288,10.728,stone,10.728,48);
      disk(0,0,.11,.055,10.472,water,10.471,48);
      disk(0,0,.165,.127,7.913,stone,7.911,40);post(0,0,7.907,.292);
      // Four split, flared marble-clad blades. The intermediate horizontal
      // curves form open arches visible through the shell from the walk.
      around(4,t=>{
        frame(0,0,t+.682);
        const p=(a,b,c)=>{
          const v=Math.abs(a*2-1),q=1-b,w=(6.987*q*q+3.149*b+.623)*(.806+.181*v);
          return [(a*2-1)*w,.279+14.976*b+.521*v*q,6.653*q*q+2.741*b+v*.566-c*1.47];
        };
        for(let s of sides){
          const arch=(u,v,g)=>{
            const min=.254*Math.sqrt(1-u*u),b=min+v*(1-min);
            return p(.5+u*s*.5,b,g);
          };
          for(let g of [0,1])grid(13,22,(u,v)=>arch(u,v,g),g?seam:stone);
          grid(12,1,(u,v)=>arch(u,0,v),shade);
          grid(19,1,(u,v)=>arch(1,u,v),shade);
          grid(12,1,(u,v)=>arch(u,1,v),paleStone);
          for(let j=1;j<15;j++){
            grid(9,1,(u,v)=>p(.5+.5*s*u,Math.max(j/15+.0018*v,.254*Math.sqrt(1-u*u)),-.008),seam);
          }
          for(let j=1;j<5;j++)grid(1,19,(u,v)=>arch(.2*j+u*.008,v,-.009),seam);
          contact(6.388*s,6.223,2.312,2.756,4.593);
        }
        block(0,.213,8.583,2.415,.173,5.748,cream);
        contact(0,8.581,2.414,5.751,.299);
      });
      frame(0,0,-.137);
      disk(0,0,15.234,.199,4.486,stone,4.456,24);
      star(0,16.025,-.162,.846,graphite,.324);
      break;
    }
    case 'savanna-527598425':{
      frame(0,0,.195);
      for(let j=0;j<11;j++){
        const w=15.981-j*.753,d=19.881-j*.972;
        block(0,.08+.159*j,0,w,.162,d,j%2?paleStone:shade);contact(0,0,w,d,(j+1)*.159);
      }
      pedestal([[1.749,6.457,7.65,.332,slate],[2.081,5.737,6.932,.273,paleStone],
        [2.354,3.566,3.384,.482,shade],[2.836,3.127,2.964,4.63,'#9f9286'],[7.466,3.448,3.323,.324,shade],
        [7.79,2.273,2.316,.174,graphite]]);
      contact(0,0,3.549,3.378,10.706);
      plaque(0,4.918,1.504,2.271,1.559);
      for(let k of sides){
        plaque(k*1.417,2.219,3.493,1.466,.199,graphite,brass,2);
        shoe([k*.244,7.964,k*.114],1.277,cast);
        beam([k*.239,8.112,k*.112],[k*.182,9.364,0],.118,oxide,.184,10);
        beam([k*.237,8.104,k*.115],[k*.217,8.474,k*.1],.139,cast,.153,10);
        block(k*.174,9.953,.207,.173,.192,.07,cast);
      }
      profiles([[9.184,.383,.257],[9.507,.324,.192],[10.102,.356,.247],[10.233,.188,.131]],oxide,21);
      profiles([[9.468,.352,.219],[9.575,.35,.218]],cast,17);
      head(0,10.461,.034,.379,cast,oxide,black,-.172);
      oval(0,10.576,.013,.223,.112,.236,oxide,-.138);
      limb([-.326,10.029,0],[-.553,10.222,.154],[-.458,10.658,.255],.112,oxide,.6);
      oval(-.468,10.709,.271,.067,.073,.075,cast);
      limb([.307,10.038,0],[.469,9.682,-.014],[.256,9.814,.275],.113,oxide,.61);
      bar([-.212,9.198,.312],[.664,10.502,.086],.081,.077,black);
      break;
    }
    case 'savanna-1417550130':{
      const t=-.28,skin='#956247',lit='#aa7757',dark='#543428',cloth='#80503b',redRock='#8d7766';
      frame(0,0,t);
      // Rising out of the rock. Keep the walk around the summit open.
      const ring=[[-21,-3],[-16,-7],[-8,-9],[9,-8],[17,-3],[17,5],[12,7],[-14,7]];
      prism(ring.map(([a,b])=>[a,-.446,b]),ring.map(([a,b],j)=>[a,[1,4,6,4,3,1,2,1][j],b]),redRock);
      contact(-2,0,35.7,13.1,3.344);
      for(let [a,h,b,w] of [[-12,5,-1,6.8],[-5,4,0,6.1],[10,11,3,6.5],[2,3,3,4.8]]){
        facet([a,2,b],w,h,w*.786,'#756353');
        contact(a,b,w*1.44,w*1.27,h);
      }
      // Figure at the centre. An elevated knee shortens the line of
      // the left thigh. The chest twists back into the reaching arms.
      limb([-1.43,20.1,0],[-2.56,11.43,-1.47],[-3.23,3.06,-3.02],3.158,skin,.44);
      limb([4.41,20.16,.04],[8.71,18.36,7.24],[9.01,10.03,5.95],3.23,skin,.49);
      oval(9.131,10.19,7.483,1.648,1.08,3.13,skin);
      profiles([[15.311,5.89,4.61,.79,.84],[16.748,6.418,4.55,1.09,.607],[20.73,5.27,3.803,1.445],
        [21.821,4.74,3.663,1.304]],cloth,31,.067);
      profiles([[20.69,4.542,3.589,1.26],[24.32,3.929,3.223,1.062],[27.66,4.98,3.641,.981],
        [31.06,6.371,3.68,1.22],[33.461,6.211,3.076,1.486],[34.96,2.689,2.562,1.86]],skin,26);
      for(let k of sides){
        oval(1.164+k*2.58,30.741,2.851,2.851,1.78,1.123,lit,.065*k,0,11);
        for(let j=0;j<3;j++)oval(1.18+k*1.29,24.03+j*1.943,3.044,1.418,1.133,.598,skin,.046*k,0,8);
      }
      portrait([2.067,37.174,.476],5.676,skin,dark,.431);
      oval(1.697,39.136,-.164,2.481,1.263,2.438,dark,.06,0,13);
      limb([-3.697,32.04,-.268],[-9.551,30.518,-2.218],[-12.603,27.994,.283],2.331,skin,.617);
      limb([6.119,32.895,-.232],[11.331,36.86,.603],[14.591,42.161,2.577],2.27,skin,.59);
      // His hand cups the child's hip. The child's extended finger
      // continues the diagonal set up by the man's raised forearm.
      for(let j=0;j<4;j++)beam([13.853+j*.521,41.367,2.964],[14.632+j*.493,43.044,3.961],.229,lit,.16,7);
      torso([13.668,42.538,2.083],[15.393,47.878,2.363],2.185,lit);
      head(15.98,50.195,2.647,3.357,lit,skin,dark,-.106);
      oval(15.801,51.126,2.21,1.491,.902,1.411,dark,0,0,9);
      for(let k of sides){
        limb([13.82+k*1.06,42.852,2.432],[12.27+k*1.938,41.187,4.023],[11.834+k*2.78,38.971,3.957],1.136,lit,.5);
      }
      limb([14.081,47.106,2.415],[10.817,46.827,2.149],[8.697,45.112,.926],.853,lit,.624);
      limb([16.719,47.331,2.313],[19.946,48.037,3.233],[22.681,48.642,4.278],.873,lit,.592);
      pointHand([22.681,48.642,4.278],[25.346,49.361,5.024],2.378,lit);
      // A continuous pleated dress flares behind the walking woman.
      profiles([[3.498,5.737,4.572,-9.941,-1.451],[8.149,5.433,4.268,-9.31,-.987],
        [12.778,4.143,3.86,-8.71,.846],[17.298,4.419,3.373,-8.447,1.006],
        [20.649,2.891,2.284,-8.726,1.064],[24.316,3.077,2.543,-8.454,1.339],
        [26.479,3.437,2.282,-8.389,1.36],[28.397,1.711,1.549,-8.421,1.414]],cloth,38,.083);
      grid(32,14,(u,v)=>[-10.431-9.627*u+1.343*v,16.306-8.721*u+8.598*v+1.282*sin(7*u+v),1.169-2.836*u+1.223*sin(17*v+5*u)],cloth);
      for(let j=0;j<6;j++)chip([-10.084+.712*j,22.159,3.124],[-13.175+1.331*j,5.113,3.094],.183,lit,.344);
      head(-8.33,30.549,1.921,4.433,lit,cloth,dark,-.2);
      oval(-9.015,31.877,.933,2.164,1.601,2.313,dark,0,0,11);
      for(let j=0;j<7;j++)tube([[-8.451,32.102,.07+j*.36],[-12.758,31.572,.196+j*.247],[-15.713,28.93,.272+j*.297],[-19.366,28.76+j*.192,-.182]],.382,dark,false,6,9);
      limb([-5.572,26.617,1.313],[-4.203,30.592,.222],[-2.777,34.817,-.894],1.362,lit,.487);
      limb([-11.191,26.129,1.432],[-15.487,24.331,2.368],[-20.692,23.116,2.612],1.231,lit,.482);
      for(let j=0;j<4;j++)chip([-20.571,23.134,2.17+j*.307],[-23.114+.133*j,23.62,1.99+j*.426],.183,lit,.126);
      break;
    }
    case 'savanna-4010224992':{
      const t=-2.735;
      frame(0,0,t);
      slab(0,0,3.673,2.454,.261,slate);
      pedestal([[.261,3.404,2.073,.323,shade],[.584,3.121,1.944,.151,warm],[.735,2.831,1.648,1.84,paleStone],
        [2.575,3.189,1.908,.249,warm],[2.824,2.866,1.751,.161,oxide]]);
      contact(0,0,3.229,1.992,5.43);marks(0,1.462,.831,1.966,.577,5,oxide);
      for(let j=-2;j<=2;j++){
        beam([j*.53,2.142,.816],[j*.53,2.142,.856],.209,cast,.211,13);
        facet([j*.53,2.183,.883],.082,.121,.034,glint);
        facet([j*.53,2.032,.88],.143,.042,.046,glint);
      }
      for(let k of sides){
        const x=k*.395,b=k*.066;
        for(let j of sides){
          shoe([x+j*.148,2.981,b-k*j*.214],1.016,cast);
          const knee=[x+j*.143,3.568,b-k*j*.083];
          beam([x+j*.148,3.119,b-k*j*.214],knee,.097,oxide,.117,10);
          beam(knee,[x+j*.102,4.198,b],.152,cast,.181);
        }
        profiles([[k>0?4.011:3.632,.341,.239,x,b],[4.273,.253,.18,x,b],[4.755,.341,.215,x,b],[4.916,.24,.137,x,b]],cast,17,.023);
        for(let j of sides){
          bar([x+j*.188,4.873,b+.127],[x+j*.103,4.358,b+.196],.062,.045,oxide);
          block(x+j*.167,4.327,b+.202,.181,.148,.075,glint);
        }
        head(x,5.138,b,.366,cast,oxide,black,-.04);
        if(k<0){
          oval(x,5.26,b,.215,.121,.238,oxide);disk(x,b,5.207,.029,.27,oxide,.269,15);
          limb([x+.228,4.793,b],[.093,4.902,-.177],[.678,4.794,.101],.112,cast,.591);
          limb([x-.244,4.718,b],[-.781,4.305,.073],[-.877,4.297,.378],.107,cast,.574);
        }else{
          cap([x,5.138,b],.455,cast);
          limb([x+.233,4.761,b],[.836,4.426,-.034],[.731,4.376,.321],.113,cast,.566);
          limb([x-.244,4.726,b],[.111,4.299,.198],[.321,4.366,.343],.103,cast);
          bar([.877,3.021,.306],[.709,4.732,.323],.079,.096,oxide);
          beam([.741,4.498,.321],[.655,5.201,.33],.024,black);
        }
      }
      break;
    }
    case 'savanna-2330037647':{
      frame(0,0,-1.063);
      const drum='#9c402d',tawny='#d8993f';
      disk(0,0,-.136,.296,1.073,slate);
      profiles([[.16,.922,.922],[.411,1.015,1.015],[.992,.932,.932],[1.087,.976,.976]],drum,24);
      disk(0,0,1.087,.089,.994,bark);post(0,0,1.044,3.292);
      around(20,t=>{
        chip(radial(t,.966,.184),radial(t+.157,.979,1.076),.026,warm);
        chip(radial(t+.314,.966,.184),radial(t+.157,.979,1.076),.026,warm);
      });
      plaque(0,.659,1.023,.883,.556,graphite,brass,4);
      for(let k of sides){
        const a=.223*k,y=k<0?2.971:2.778;
        for(let j of sides)limb([a+.085*j,2.053,0],[a+.127*j,1.611,j*.146],[a+.161*j,1.241,j*.16],.117,oxide,.528);
        torso([a,2.022,0],[a*.884,y-.176,.017],.213,oxide);
        profiles([[k>0?1.634:1.883,.284,.237,a],[2.059,.247,.202,a],[2.144,.231,.192,a]],tawny,19,.056);
        head(.912*a,y,.074,.282,cast,oxide,black,k<0?-.333:.081);
        if(k>0){
          oval(a,y+.101,0,.166,.114,.164,tawny,0,0,9);
          limb([.389,2.481,.021],[.463,2.212,.199],[-.077,2.227,.228],.087,oxide,.533);
          limb([.044,2.548,-.042],[-.196,2.667,-.173],[-.429,2.617,-.072],.08,oxide,.546);
        }
      }
      for(let k of sides){
        const q=[-.198+.434*k,3.252,.242];
        limb([-.215+.179*k,2.681,.017],[-.195+.469*k,2.877,.178],q,.091,oxide,.552);
        for(let j=0;j<5;j++)hoop(q[0]-k*j*.067,3.266-.012*j*j,.26,.038,.009,cast,j%2?PI/2:0,0,10);
      }
      break;
    }
    case 'savanna-10769040405':{
      const bronze='#886140',light='#966f49',fold='#68492e',belt='#503824';
      frame(0,0,.276);
      profiles([[-.464,9.729,7.086],[.412,9.656,7.104],[.548,9.288,6.828],[2.673,8.493,6.131],[2.911,8.479,6.11]],graphite,32);
      post(0,0,8.774,2.911);
      facet([-3.049,2.734,3.448],3.58,3.278,3.12,bronze);
      oval(-3.016,5.072,3.593,2.313,.948,2.081,fold,0,0,9);
      limb([1.586,16.041,-.041],[2.218,9.838,-1.72],[2.512,3.863,-3.388],2.02,bronze,.373);
      limb([-1.598,16.247,.344],[-3.141,11.946,4.877],[-3.038,6.531,3.576],2.124,bronze,.387);
      toes(2.561,2.823,-2.4,6.253,bronze);toes(-3.021,5.687,4.274,5.928,bronze);
      profiles([[13.222,4.9,3.484,0,.769],[15.694,4.078,3.111,0,.411],[17.318,3.592,2.639],
        [19.387,2.625,1.771],[22.717,3.416,2.474,-.142,.204],[25.047,3.641,2.309,-.329,.413],
        [26.513,1.771,1.496,-.353,.452]],bronze,33,.038);
      for(let j=0;j<25;j++){
        const t=tau*j/25;
        chip([3.45*sin(t),17.232,2.479*cos(t)],[5.113*sin(t),12.983+.572*cos(7*t),3.631*cos(t)+.721],.141,fold,.328);
      }
      profiles([[17.836,3.436,2.419],[19.399,2.981,2.093]],belt,24);
      for(let j=-4;j<=4;j++)facet([3.044*sin(j*.291),18.663,2.364*cos(j*.291)],.383,.403,.183,light);
      for(let i=0;i<3;i++)tube([[-3.61,24.593-.473*i,.819],[-1.848,22.988-.456*i,2.462],
        [.749,21.931-.347*i,2.632],[3.04,20.756-.419*i,.878]],.167,fold,false,7,13);
      portrait([-.242,29.002,.86],4.374,bronze,belt,.406);
      oval(-.513,30.58,.146,1.941,1.698,1.934,fold,0,-.088,15);
      oval(-.613,31.692,-.317,1.431,1.22,1.342,belt,0,0,13);
      for(let j=-4;j<=4;j++)tube([[j*.341,30.084,2.382-.054*j*j],[j*.41,31.446,1.376-.044*j*j],
        [-.571+j*.308,32.621-.034*j*j,-.117],[-.617+j*.302,31.017,-1.67]],.153,belt,false,6,8);
      for(let k of sides)hoop(-.22+1.857*k,28.173,.917,.458,.092,light,0,.569*k,16);
      // Forearm rings and the sweeping blade are modelled in the round.
      const p=[-6.28,17.014,3.387],q=[6.046,18.114,2.118];
      for(let k of sides){
        const elbow=[k*5.18,20.853,-.243],end=k<0?p:q;
        limb([k*3.41,24.563,.343],elbow,end,1.346,bronze,.591);
        for(let j=0;j<5;j++)beam(mix(elbow,end,.549+.065*j),mix(elbow,end,.6+.065*j),1.037-.028*j,light,1.021-.029*j,11);
      }
      beam([-5.817,16.649,2.543],[-7.106,17.597,4.871],.201,belt);
      const sword=(u,v)=>[-6.93-6.841*u,17.411+2.016*u+3.323*u*u+v*1.104*(1-u*u),4.439+1.972*u];
      for(let j=0;j<12;j++)plate([sword(j/12,0),sword(j/12,1),sword((j+1)/12,1),sword((j+1)/12,0)],[0,0,.171],light,fold);
      bar([6.914,2.843,1.488],[6.041,18.186,2.194],.541,.761,fold);
      bar([6.612,8.478,1.71],[6.111,16.483,2.114],.697,.783,bronze);
      beam([6.241,15.551,2.376],[5.843,20.773,2.531],.176,belt);
      contact(6.863,1.582,.777,1.002,18.326);
      break;
    }
    case 'savanna-12552209950':{
      frame(0,0,.238);
      disk(0,0,-.206,.347,3.181,slate,3.171,36);
      disk(0,0,.141,.154,2.94,paleStone,2.941,36);
      post(0,0,3.09,.294);
      pedestal([[.294,3.796,3.796,.279,graphite],[.573,3.261,3.261,.178,'#554f4b'],[.751,2.883,2.883,.371,'#2c3035']]);
      contact(0,0,3.486,3.486,1.123);
      for(let j=0;j<17;j++){
        const a=2.564-j*.067,b=1.122+.731*j;
        prism(rect(b,a,a),rect(b+.725,a-.066,a-.066),j%3?'#2b3034':'#31363d');
        for(let k of sides)for(let l of sides)chip([k*a/2,b,l*a/2],[k*(a-.067)/2,b+.731,l*(a-.067)/2],.014,slate);
      }
      prism(rect(13.549,1.425,1.425),rect(15,.011,.011),'#deb650');
      for(let k of sides)for(let l of sides)chip([k*.711,13.55,l*.711],[0,15,0],.019,'#ffe690');
      contact(0,0,2.586,2.586,15);
      break;
    }
    case 'savanna-11033153032':{
      const horse='#714636',mane='#4d3026',robe='#885b42',copper='#9c6c48';
      frame(0,0,.243);
      slab(0,0,9.862,3.716,.294,slate);
      pedestal([[.294,9.421,3.428,.174,graphite],[.468,9.274,3.19,2.246,'#454037'],[2.714,9.588,3.436,.286,oxide]]);
      plaque(0,1.786,1.604,2.481,1.092);
      contact(0,0,9.557,3.394,4.21);
      // The line of the back climbs into the curved neck.
      const body=[[-3.347,5.521,.067,.089],[-2.986,5.741,.762,.654],[-2.385,5.79,1.011,.816],
        [-1.256,5.741,.938,.798],[-.213,5.83,1.034,.893],[.856,6.115,1.046,.774],[1.477,6.351,.891,.769],[1.952,6.509,.057,.084]];
      grid(7,20,(u,v)=>{
        const [a,h,r,d]=body[Math.round(u*7)];return [a,h+r*sin(v*tau),d*cos(v*tau)];
      },horse);
      profiles([[5.864,.753,.507,.724],[6.314,.951,.731,1.093],[6.961,1.028,.629,1.436],
        [7.453,.897,.511,1.71],[7.937,.624,.407,2.146],[8.376,.434,.297,2.458]],horse,17);
      oval(2.904,7.964,0,.732,.466,.433,horse,-.511);
      beam([2.913,8.011,0],[3.741,7.299,0],.42,horse,.281,12);
      oval(3.713,7.248,0,.416,.312,.303,horse,-.241);
      for(let k of sides){
        const b=k*.517;
        beam([2.481,8.168,b*.449],[2.634,8.853,b*.731],.18,horse,.021,7);
        oval(3.148,8.057,b*.746,.081,.061,.046,black,0,0,8);
        facet([3.873,7.278,b*.486],.088,.061,.041,mane);
        tube([[2.416,8.363,b*.45],[3.079,7.852,b*.863],[3.448,7.234,b*.541],[3.818,7.648,b*.327]],.046,copper);
        tube([[3.436,7.298,b*.545],[2.017,6.853,b*1.24],[.821,7.687,b*.913]],.048,mane);
        for(let j=0;j<4;j++)tube([[2.572,8.339,b*.17],[1.506,8.181,b*(.1+j*.16)],
          [.364,7.329+.074*j,b*(.237+j*.232)],[.038,7.014+j*.11,b*(.254+j*.216)]],.106,mane,false,6,9);
        // Bent front knees and rear hocks at different points in the stride.
        const A=[-2.276,5.485,b],K=[-2.108,4.975,b],H=[-2.687+k*.473,4.011,b],F=[-2.591+k*.837,3.197,b];
        oval(...A,.673,.956,.457,horse,-.29,0,10);
        beam(K,H,.335,horse,.189);beam(H,F,.181,horse,.114);
        beam(F,[F[0]+.161,3.011,b],.141,mane,.236,8);
        const a=[1.004,6.051,b*.836],v=[2.001+.288*k,5.338+.119*k,b],p=[2.017+.583*k,4.461+.377*k,b];
        beam(a,v,.446,horse,.212,10);beam(v,p,.217,horse,.121);
        beam(p,add(p,[-.106,-.248,0]),.133,mane,.214,8);
        // Rider's legs, boots and stirrups.
        limb([-.673,6.955,k*.297],[.119,6.374,k*.972],[-.059,5.471,k*1.098],.292,robe);
        oval(.083,5.429,k*1.089,.362,.143,.163,mane);
        hoop(.047,5.553,k*1.169,.253,.037,copper,0,0,13);
      }
      for(let j=-3;j<=3;j++)tube([[-2.913,6.093,j*.043],[-3.164,6.079,j*.083],[-3.976,5.698,j*.086],
        [-4.481,5.551+j*.111,j*.087],[-4.889,5.166+j*.128,j*.093]],.097,mane,false,5,10);
      profiles([[6.637,.659,.766,-.784],[7.241,.634,.537,-.743],[7.766,.473,.479,-.638],
        [8.444,.513,.718,-.451],[8.785,.269,.223,-.336]],robe,25,.087);
      for(let j=-3;j<=3;j++)tube([[-.756,8.542,j*.143],[-1.289,7.582,j*.196],[-2.408,7.311,j*.176],
        [-3.573,7.702+j*.09,j*.192]],.134,robe,false,6,11);
      limb([-.541,8.394,-.531],[.086,7.708,-.573],[.873,7.681,-.378],.236,robe);
      limb([-.466,8.467,.506],[-.814,7.851,.923],[-.214,8.331,1.146],.225,robe);
      beam([-3.576,7.296,1.174],[4.478,9.788,1.112],.053,mane);
      chip([4.274,9.731,1.11],[5.048,9.973,1.103],.149,copper,.009);
      figure(.243,-.296,0,0,PI/2);
      portrait([0,9.169,.074],.806,copper,mane);
      profiles([[9.39,.391,.388],[9.586,.443,.459],[9.761,.39,.383],[9.946,.223,.247]],robe,18,.043);
      for(let j=0;j<3;j++)hoop(0,9.441+.085*j,0,.423,.036,copper,PI/2,0,18);
      break;
    }
    case 'savanna-1709321768':{
      frame(0,0,-.254);
      // An open human silhouette in the middle pier. The side panels
      // are pierced, so the sky passes through every part of the screen.
      slab(0,0,18.045,10.709,.227,paleStone);
      block(0,.266,0,17.793,.076,10.372,water);
      block(0,.47,0,14.914,.432,3.847,shade);
      contact(0,0,14.9,3.863,.689);
      for(let k of sides){
        const edges=[[.678,1.456],[3.292,.883],[5.239,1.164],[7.066,.991],[8.921,1.751],
          [9.841,2.149],[11.446,2.891],[13.712,3.629],[14.132,3.267]];
        for(let j=0;j<8;j++){
          const [h,a]=edges[j],[y,b]=edges[j+1];
          plate([[k*a,h,-.794],[k*b,y,-.794],[k*4.606,y,-.794],[k*4.606,h,-.794]],[0,0,1.559],cream,shade);
        }
        const silhouette=[[10.813,.637,.637],[11.233,.562,1.866],[11.391,.514,1.942],
          [11.996,.923,2.235],[13.282,.958,2.857],[13.846,.427,3.129],[13.994,0,3.2],[14.132,0,3.267]];
        for(let j=0;j<silhouette.length-1;j++){
          const [h,a,b]=silhouette[j],[y,c,d]=silhouette[j+1];
          plate([[k*a,h,-.794],[k*c,y,-.794],[k*d,y,-.794],[k*b,h,-.794]],[0,0,1.559],cream,shade);
        }
        block(k*2.303,15.679,-.0145,4.606,3.094,1.559,cream);
        contact(k*3.142,0,2.924,1.546,17.226);
        for(let j=0;j<7;j++){
          const h=1.849+j*2.351,a=k*5.779;
          const p=(u,v)=>{
            const t=tau*u,r=.694+.054*cos(8*t),R=1.178/Math.max(Math.abs(cos(t)),Math.abs(sin(t)));
            return [a+((1-v)*r+R*v)*cos(t),h+((1-v)*r+R*v)*sin(t),-.708];
          };
          for(let l=0;l<24;l++)plate([p(l/24,0),p((l+1)/24,0),p((l+1)/24,1),p(l/24,1)],[0,0,1.429],paleStone,shade);
        }
        block(k*7.17,8.906,0,.438,16.613,1.596,cream);
        contact(k*6.031,0,2.739,1.46,17.226);
      }
      // Seated keeper of the flame, with a broad open vessel.
      frame(.682,2.658,-.254);
      block(0,.951,0,2.701,1.336,2.944,shade);
      block(0,1.916,-.211,1.618,.691,1.084,cast);
      profiles([[1.642,.861,.683,0,.472],[2.412,.711,.823,0,.265],[2.836,.492,.431,0,-.077],[3.805,.661,.487,0,-.041],[4.029,.364,.344]],cast,16,.071);
      for(let k of sides){
        beam([k*.338,2.627,.622],[k*.397,1.729,.988],.241,cast);
        limb([k*.531,3.681,.141],[k*.973,4.419,.198],[k*.761,5.357,.043],.203,cast,.578);
      }
      head(0,4.439,.141,.631,cast,oxide,black,-.23);
      profiles([[5.264,.427,.415],[5.442,.977,.957],[5.903,1.439,1.428],[6.071,1.474,1.458]],cast,24);
      disk(0,0,6.073,.01,1.308,black,1.318,24);
      contact(0,0,2.678,2.904,6.093);
      break;
    }
    case 'savanna-3746400791':{
      const t=-.642;
      frame(0,0,t);
      for(let j=0;j<4;j++){
        const w=14.32-j*.692,d=6.169-j*.586;
        block(0,.106+j*.203,0,w,.207,d,j%2?graphite:slate);contact(0,0,w,d,.203*(j+1));
      }
      block(0,1.259,0,11.697,.921,3.994,graphite);contact(0,0,11.696,3.991,1.735);
      // The three bodies are arrayed on an arc. Different shoulder widths,
      // coat lengths, profiles and hands give each chief his own silhouette.
      for(let [j,x,b,angle,width,hem,turn] of [[-1,-3.797,-.439,-.229,.893,3.597,.042],
        [0,0,.297,.013,.792,3.918,-.079],[1,3.79,-.434,.238,.958,3.372,.083]]){
        frame(0,0,t);
        marks(x,1.314,2.017,2.004,.334,2,brass);
        const p=figure(t,x,1.713,b,angle);
        contact(0,0,2.383,1.922,7.146);
        block(0,1.826,0,2.465,.224,1.843,cast);
        for(let k of sides){
          const a=k*(.381+.062*j),z=k*(.155-j*.224);
          shoe([a,1.931,z],2.079,oxide);
          beam([a,2.057,z],[k*.308,4.591,0],.246,cast,.329,12);
          bar([a,2.22,z+.246],[k*.297,3.861,.298],.047,.043,glint);
        }
        profiles([[hem,width+.119,.652],[4.371,width,.617],[5.239,width*.796,.481],[5.931,width*1.047,.527],
          [6.288,.42,.334]],cast,16);
        for(let k of sides){
          plate([[k*.265,6.257,.276],[k*.531,6.042,.442],[k*.286,5.878,.557],[0,5.211,.502]],[0,0,.036],glint,oxide);
          block(k*.483,4.821,.491,.429,.064,.151,glint,k*.36);
          const q=j<0?(k<0?[-1.063,4.059,.207]:[.644,4.297,.819]):j>0?(k<0?[-.276,5.267,.696]:[1.129,4.189,.028]):[k*.201,4.536,.791];
          const mid=[k*(width+.217),5.194,j*k*.067];
          beam([k*width*.798,5.927,.017],mid,.317,cast,.241,10);
          beam(mid,q,.247,cast,.173,10);oval(...q,.194,.237,.17,glint,0,0,8);
        }
        facet([0,5.891,.53],.092,.331,.046,oxide);
        if(j!==1)beam([j<0?.641:0,1.954,.891],[j<0?.641:0,4.647,.827],.044,oxide);
        for(let k=0;k<4;k++)facet([0,4.508+k*.223,.614-k*.027],.041,.049,.021,glint);
        head(0,6.732,.043,.692+(j*.023),glint,cast,black,turn);
        if(j!==1)oval(0,6.944,-.037,.269,.153,.33,oxide,0,0,9);
        if(j!==0)bar([-.143,6.562,.333],[.147,6.563,.331],.046,.048,oxide);
        if(j===0)facet([0,6.481,.264],.131,.134,.074,cast);
      }
      break;
    }
    case 'savanna-1104325375':{
      const alloy='#685341',shine='#8d7256',deep='#47372c';
      frame(0,0,-1.331);
      slab(0,0,2.747,1.339,.203,slate);
      for(let j=0;j<11;j++){
        const n=j%2?4:3,w=2.512/n;
        for(let l=0;l<n;l++)block(-1.256+w*(l+.5),.284+j*.162,0,w-.009,.154,1.187+.019*random(),['#ab8261','#916949','#b89574','#c39b77'][(j*3+l)%4]);
      }
      block(0,2.032,0,2.683,.133,1.297,grey);
      contact(0,0,2.572,1.26,3.468);plaque(0,1.113,.613,.973,.503);
      oval(-.174,3.092,0,.827,.347,.268,alloy,-.023,0,17);
      oval(-.713,3.062,0,.373,.376,.292,alloy,.121,0,13);
      beam([.272,3.092,0],[.747,3.695,.083],.291,alloy,.159,16);
      chip([.268,3.363,-.051],[.739,3.829,.025],.124,deep,.068);
      oval(.762,3.781,.062,.203,.193,.175,alloy,-.234);
      beam([.837,3.816,.068],[1.146,3.631,.179],.152,alloy,.091,13);
      oval(1.161,3.64,.173,.084,.071,.103,deep,0,0,9);
      tube([[-.948,3.219,0],[-1.149,3.04,0],[-1.18,2.687,-.074]],.049,alloy);
      facet([-1.174,2.637,-.079],.053,.094,.036,deep);
      for(let k of sides){
        const z=.188*k;
        const leg=(A,K,H,F)=>{
          beam(A,K,.128,alloy,.066);beam(K,H,.059,alloy,.036);beam(H,F,.042,alloy,.029);
          beam(F,add(F,[.036,-.091,0]),.036,deep,.062,7);
        };
        leg([.366,3.116,z],[.416+.078*k,2.722,z],[.454+.116*k,2.417,z],[.418+.169*k,2.174,z]);
        leg([-.786,3.173,z],[-.596+.139*k,2.831,z],[-.765+.13*k,2.561,z],[-.787+.172*k,2.177,z]);
        beam([.701,3.811,.068+z*.391],[.511,3.976,.042+z*1.848],.104,alloy,.018,10);
        oval(.854,3.816,.091+.719*z,.027,.034,.022,black,0,0,7);
        // Spiral horns widen, then taper to a fine swept-back point.
        const horn=u=>[.707-.41*u+.073*sin(u*PI*3.75),3.89+u*.697,.08+k*(.103+.176*u+.065*cos(u*PI*3.75))];
        for(let j=0;j<28;j++)beam(horn(j/28),horn((j+1)/28),.052*(1-j/29),j%4?deep:shine,.052*(1-(j+1)/29),7);
      }
      break;
    }
    case 'savanna-3688260052':{
      frame(0,0,-1.943);
      slab(0,0,3.662,3.228,.229,slate);
      for(let j=0;j<7;j++){
        const n=3+(j%2),d=(3.168-j*.117);
        for(let q=0;q<n;q++)block(d*((q+.5)/n-.5),.391+j*.322,.011*random(),d/n-.009,.319,d*.937+.057*random(),[sand,warm,'#bd9979'][(q+j)%3]);
      }
      block(0,2.551,0,2.739,.171,2.373,shade);
      contact(0,0,3.239,2.976,6.321);plaque(0,1.366,1.393,1.967,.779,oxide,warm,3);
      for(let k of sides){
        shoe([k*.281,2.638,k*.126],1.55,oxide);
        beam([k*.27,2.804,k*.126],[.18*k,4.349,0],.164,cast,.203,13);
        bar([k*.281,2.88,k*.126+.157],[.209*k,4.112,.203],.029,.027,glint);
      }
      profiles([[4.023,.521,.371],[4.461,.432,.331],[5.138,.529,.339],[5.427,.474,.293],[5.491,.18,.178]],cast,22);
      for(let k of sides){
        plate([[k*.121,5.482,.132],[k*.292,5.273,.286],[k*.176,5.182,.334],[0,4.803,.367]],[0,0,.032],glint,cast);
        block(k*.321,4.498,.244,.227,.043,.111,glint,k*.485);
      }
      facet([0,5.178,.352],.063,.263,.026,oxide);
      portrait([0,5.791,.024],.528,glint,oxide,.439);
      oval(0,5.947,-.032,.226,.131,.211,oxide,0,0,10);
      facet([0,5.577,.238],.134,.127,.064,oxide);
      limb([.479,5.283,.031],[.629,4.694,-.052],[.69,4.115,.077],.183,cast,.53);
      hand([.694,4.063,.082],.364,1,glint,false);
      limb([-.382,5.314,.042],[-.821,5.685,.123],[-.888,6.173,.289],.179,cast,.56);
      block(-.916,6.358,.286,.443,.595,.128,oxide,-.127,.143);
      block(-.914,6.362,.348,.409,.545,.041,bark,-.127,.143);
      marks(-.957,6.423,.416,.265,.125,3,brass);
      for(let j=0;j<4;j++)chip([-1.117,6.108+.033*j,.351],[-1.047,6.129+.033*j,.392],.021,glint);
      break;
    }
    case 'savanna-5071807125':{
      const t=-.944;
      frame(0,0,t);
      slab(0,0,4.69,3.602,.216,grey);
      pedestal([[.216,4.387,3.381,.206,shade],[.422,4.094,3.184,1.978,sand],[2.4,4.126,3.252,.138,warm],
        [2.538,3.601,2.752,.175,graphite]]);
      contact(0,0,4.154,3.271,5.81);
      block(0,1.434,1.598,3.661,1.608,.087,oxide);
      for(let j=-5;j<=5;j++){
        const x=j*.286,h=1.861+.082*cos(11*j);
        facet([x,h,1.677],.114,.132,.069,cast);
        chip([x,1.417,1.687],[x,h-.127,1.666],.117,cast,.092);
        for(let k of sides){
          chip([x,1.417,1.691],[x+k*.109,1.066,1.68],.052,cast);
          chip([x+.061*k,h-.139,1.679],[x+k*.151,h-.369,1.724],.037,glint);
        }
      }
      marks(0,.868,1.653,2.438,.124,1,brass);
      // The low dome beneath their feet is a Nama matjieshuis.
      profiles([[2.713,1.69,1.291],[3.107,1.648,1.31],[3.467,1.411,1.11],[3.73,.858,.673]],cast,26);
      around(17,a=>tube([[1.631*sin(a),2.763,1.28*cos(a)],[1.552*sin(a),3.222,1.229*cos(a)],
        [.869*sin(a),3.723,.719*cos(a)]],.038,glint,false,5,6));
      for(let k of sides){
        const a=.51*k,b=k*.091,h=k>0?6.553:6.713;
        for(let j of sides){
          const x=a+.213*j;
          shoe([x,3.674,b+.132*j],1.237,cast);
          beam([x,3.837,b+.131*j],[a+.144*j,5.291,b],.116,cast,.214,12);
        }
        if(k<0)torso([a,5.247,b],[a,6.364,b],.393,glint);
        else profiles([[4.506,.466,.373,a,b],[5.358,.382,.294,a,b],[5.651,.271,.244,a,b],
          [6.076,.356,.301,a,b],[6.267,.191,.139,a,b]],cast,23,.041);
        head(a,h,b,.473,glint,oxide,black,-.099);
        oval(a,h+.163,b-.039,.211,.111,.204,cast,0,0,11);
        limb([a-k*.263,h-.571,b],[-k*.054,h-.735,-.243],[-k*.601,h-.713,-.164],.142,glint,.483);
        const wrist=[1.449*k,7.308+.131*k,.07];
        limb([a+k*.312,h-.538,b],[k*1.282,6.663,.087],wrist,.153,glint,.617);
        oval(...wrist,.117,.146,.093,glint,0,0,8);
        hoop(wrist[0],wrist[1]-.102,wrist[2],.126,.027,oxide,PI/2,0,12);
        for(let i=0;i<5;i++)hoop(wrist[0]+k*(.116+i*.072),wrist[1]-.139-.112*i,.07,.069,.022,oxide,0,i%2?.911:0,11);
      }
      break;
    }
    case 'savanna-9685377857':{
      frame(0,0,-1.136);
      slab(0,0,3.127,2.991,.116,slate);
      pedestal([[.116,1.486,1.486,.182,grey],[.298,1.278,1.278,.147,shade],[.445,1.173,1.173,.479,paleStone],
        [.924,1.219,1.219,.119,shade],[1.043,1.031,1.031,.178,oxide]]);
      prism(rect(1.221,.854,.854),rect(3.137,.512,.512),iron);
      block(0,3.159,0,.598,.084,.598,oxide);
      contact(0,0,1.443,1.443,3.747);
      around(4,t=>{
        frame(0,0,t-1.136);
        block(0,.79,1.431,2.888,.054,.056,iron);
        block(0,.323,1.431,2.888,.048,.047,iron);
        for(let j=0;j<15;j++){
          const a=-1.434+j*.19;
          chip([a,.115,1.431],[a,.94,1.431],.023,iron);facet([a,.961,1.431],.053,.097,.053,iron);
        }
        contact(0,1.431,2.918,.082,.988);
        for(let j=0;j<11;j++)block(0,1.477+.113*j,.415-.01*j,.42-.014*j,.033,.022,warm);
      });
      frame(0,0,-1.136);
      oval(0,3.392,0,.107,.19,.124,brass,0,0,10);
      oval(-.029,3.593,0,.094,.092,.087,brass,0,0,9);
      chip([-.073,3.606,0],[-.197,3.566,.007],.041,gold,.008);
      for(let k of sides)for(let j=0;j<7;j++)chip([0,3.469,.004],[k*(.281+.061*j),3.279+j*.077,0],.095,brass,.022);
      break;
    }
    case 'savanna-1150426134':{
      frame(0,0,.368);
      slab(0,0,3.893,2.627,.267,slate);
      pedestal([[.267,3.541,2.438,.177,grey],[.444,3.299,2.218,1.539,sand],[1.983,3.419,2.392,.187,shade],
        [2.17,2.961,2.057,.129,oxide]]);
      contact(0,0,3.34,2.283,3.293);
      block(0,1.228,1.119,2.884,1.207,.047,cast);
      for(let j=0;j<9;j++){
        const x=-1.239+j*.31,h=1.564+.077*sin(7*j);
        facet([x,h,1.177],.094,.106,.068,glint);
        facet([x,1.253,1.18],.141,.247,.061,glint);
        for(let k of sides)chip([x,1.051,1.178],[x+.076*k,.787,1.163],.043,glint);
      }
      for(let k of sides){
        const f=[.733*k,2.423,k*.192],knee=[k*.559,3.151+k*.091,.11+k*.211];
        limb([.176*k,3.844,-.094],knee,f,.251,cast,.444);
        toes(f[0],2.297,f[2]+.094,.894,cast);
      }
      profiles([[3.559,.432,.279],[3.91,.376,.24],[4.006,.327,.239]],oxide,21,.048);
      torso([0,3.964,-.099],[0,4.931,-.019],.383,cast);
      portrait([0,5.163,-.027],.451,cast,oxide,.429);
      oval(0,5.306,-.073,.186,.103,.209,oxide,0,0,10);
      for(let k of sides){
        oval(k*.17,4.699,.177,.229,.133,.091,glint,.103*k,0,11);
        const q=[k*.783,5.837-k*.048,.141];
        limb([k*.366,4.756,-.041],[k*.916,5.086,.008],q,.176,cast,.621);
        oval(...q,.117,.137,.105,cast,0,0,9);
        hoop(k*.806,5.711,.143,.12,.033,oxide,PI/2,0,14);
        for(let j=0;j<5;j++)hoop(k*(.686-.127*j),5.701-.013*j*j,.146,.071,.024,oxide,j%2?1.276:0,0,12);
        for(let j=0;j<4;j++)hoop(k*(.941+j*.053),5.671-j*.116,.116,.068,.024,oxide,0,j%2?1.081:0,11);
      }
      break;
    }
    case 'savanna-487094418':{
      const cladding='#c4baa2',gilded='#dea456';
      for(let j=0;j<4;j++){
        const r=6.241-j*.344;
        disk(0,0,j*.166-.081,.249,r,j%2?grey:shade,r,36);post(0,0,r,(j+1)*.166);
      }
      around(4,t=>{
        frame(0,0,t+PI*.25);
        const p=(v,w,b)=>[b,.658+7.598*v,4.313-4.005*Math.pow(v,2.059)+w*(1.034+.313*v)];
        for(let j=0;j<17;j++){
          const a=j/17,b=(j+1)/17;
          plate([p(a,0,-.611),p(a,1,-.611),p(b,1,-.611),p(b,0,-.611)],[1.222,0,0],cladding,j%3?paleStone:alabaster);
        }
        contact(0,4.827,1.252,1.054,3.07);
        // Small relief of cultivation on the lower panels.
        frame(0,0,t);
        block(0,1.847,2.948,4.696,2.346,.294,cream);
        contact(0,2.949,4.719,.313,3.021);
        block(0,1.85,3.106,4.332,2.019,.052,'#968060');
        for(let k=0;k<5;k++){
          const a=-1.742+k*.789;
          const row=k%2?.164:0;
          chip([a,1.584,3.148],[a+.264,2.151+row,3.17],.173,patina,.123);
          facet([a+.331,2.322+row,3.143],.097,.113,.061,bark);
          for(let l of sides)chip([a,1.573,3.166],[a+.207*l,1.079,3.174],.081,bark);
          chip([a+.083,2.313,3.194],[a+.674,1.153,3.194],.031,sand);
          facet([a+.667,1.158,3.184],.117,.062,.047,oxide);
        }
      });
      frame();
      disk(0,0,8.106,.622,1.894,paleStone,1.877,16);
      disk(0,0,8.728,2.913,.813,cream,.273,16);
      disk(0,0,11.641,.443,.341,cast,.697,14);
      for(let k of sides)profiles([[12.084,.229,.316,.171*k],[12.598,.253,.274,.281*k],
        [13.021,.124,.157,.149*k],[k>0?13.534:13.244,.011,.011,k*.201]],k>0?gilded:lightRust,9);
      break;
    }
    case 'savanna-1391246851':{
      const stone=['#504e4a','#58544d','#675d57','#4b4b49'];
      frame(0,0,-.156);
      slab(0,0,3.881,3.886,.268,slate);
      pedestal([[.268,3.358,3.356,.327,grey],[.595,2.729,2.729,.245,paleStone]]);
      contact(0,0,2.738,2.738,9.563);
      prism(rect(.829,2.218,2.218),rect(7.166,1.729,1.729),slate);
      around(4,t=>{
        frame(0,0,t-.156);
        for(let j=0;j<20;j++){
          const n=j%2?4:5,w=2.275-.024*j;
          for(let i=0;i<n;i++)block(w*((i+.5)/n-.5),1.008+.316*j,w*.482,w/n-.019,.298,.142,stone[(j+j*i+i)%4]);
        }
        for(let k of sides)bar([k*1.141,.827,1.142],[k*.908,7.286,.908],.105,.105,paleStone);
        clockFace(0,8.266,1.139,.877,10.167,10);
      });
      pedestal([[7.165,2.472,2.472,.115,cream],[7.28,2.256,2.256,1.997,white],
        [9.277,2.477,2.477,.139,shade],[9.416,2.013,2.013,.217,cream]]);
      break;
    }
    case 'savanna-2501747953':{
      const t=1.118;
      frame(0,0,t);
      for(let j=0;j<14;j++){
        const w=18.731-j*.48,d=17.977-j*.396;
        block(0,.081+.153*j,0,w,.159,d,j%2?grey:paleStone);contact(0,0,w,d,.153*(j+1));
      }
      pedestal([[2.142,11.203,11.203,.896,shade],[3.038,9.858,9.858,5.621,cream],[8.659,9.996,9.996,.412,paleStone],
        [9.071,8.666,8.666,18.273,alabaster],[27.344,9.159,9.159,.493,grey],[27.837,8.715,8.715,1.126,cream],
        [28.963,9.227,9.227,.369,shade],[29.332,8.268,8.268,6.413,cream],[35.745,9.054,9.054,.519,paleStone],
        [41.822,9.094,9.094,.487,shade],[42.309,8.69,8.69,.635,cream]]);
      contact(0,0,10.223,10.223,43.802);
      around(4,a=>{
        frame(0,0,t+a);
        for(let k of sides){
          block(4.674*k,5.832,4.679,.91,5.741,.904,alabaster);
          block(k*3.926,18.194,3.919,1.139,18.359,1.139,cream);
          block(k*3.632,38.984,3.652,.773,5.78,.756,cream);
          block(k*2.454,38.984,3.663,.276,5.712,.433,paleStone);
          block(k*3.414,5.836,4.938,1.419,3.47,.128,slate);
          for(let j=0;j<6;j++)marks(k*3.412,4.496+.526*j,5.013,1.167,.343,4,alabaster);
        }
        block(0,5.013,4.946,3.116,4.114,.171,oxide);
        for(let j=0;j<8;j++)block(0,11.653+j*1.92,4.356,1.18,1.144,.112,slate);
        clockFace(0,32.466,4.159,2.287,8.416,25);
        for(let j=0;j<14;j++)block(j*.553-3.644,36.875,4.099,.071,1.204,.067,iron);
        block(0,37.49,4.113,7.964,.091,.087,iron);
      });
      beam([0,38.965,0],[0,41.865,0],.175,oxide);
      profiles([[37.867,1.293,1.293],[38.362,.931,.931],[39.808,.539,.539],[40.104,.223,.223]],cast,17);
      prism(rect(42.944,8.612,8.612),rect(45,.11,.11),graphite);
      break;
    }
    case 'savanna-3107459618':{
      frame(0,0,1.107);
      slab(0,0,4.179,3.078,.279,shade);
      pedestal([[.279,3.813,2.937,.201,slate],[.48,3.456,2.707,1.866,graphite],[2.346,3.653,2.816,.157,iron],
        [2.503,2.819,2.396,.149,cast]]);
      contact(0,0,3.536,2.797,5.966);
      for(let k of sides){
        marks(.809*k,1.429,1.359,1.321,1.224,12,warm);
        const x=k*.323;
        shoe([x,2.652,-k*.189],1.543,oxide);
        beam([x,2.786,-k*.189],[.211*k,4.341,0],.163,cast,.223,13);
        block(k*.289,4.679,.242,.239,.041,.083,glint,.471*k);
        bar([x,2.838,.171-k*.189],[k*.211,4.411,.228],.027,.034,glint);
      }
      profiles([[4.012,.536,.369],[4.506,.478,.314],[5.222,.539,.307],[5.523,.493,.267],[5.661,.202,.182]],cast,20);
      for(let k of sides)plate([[k*.169,5.622,.079],[k*.321,5.397,.245],[k*.291,5.292,.33],[0,4.741,.343]],[0,0,.029],glint,cast);
      facet([0,5.296,.341],.084,.276,.044,oxide);
      for(let j=0;j<4;j++)facet([0,4.524+.116*j,.338],.022,.023,.023,glint);
      portrait([0,5.934,.039],.484,glint,cast);
      for(let k of sides){
        hoop(.083*k,5.917,.247,.067,.01,oxide,0,k*.147,14);
        bar([.137*k,5.918,.244],[.201*k,5.934,.071],.013,.011,oxide);
      }
      limb([.467,5.381,.031],[.617,4.82,.037],[.767,4.593,.454],.184,cast,.571);
      beam([.788,2.623,.483],[.769,4.638,.464],.038,oxide);
      limb([-.434,5.424,.019],[-.876,5.875,.142],[-.928,6.387,.184],.177,cast,.55);
      beam([-.803,6.302,.194],[-1.259,6.825,.251],.047,bark);
      for(let j=0;j<17;j++){
        const x=j/16-.5;
        tube([[-1.25,6.808,.244],[-1.547+x*.269,6.919,.257+x*.144],[-1.829+x*.273,6.723+x*.189,.224+x*.32],
          [-1.863+x*.345,6.322+.098*cos(j*6.647),.219+x*.274]],.023,j%4?glint:cast,false,5,7);
      }
      break;
    }
    case 'savanna-1312145530':{
      const old='#436059',paleGreen='#60756b',dim='#34463d';
      frame(0,0,-1.566);
      for(let j=0;j<4;j++){
        const r=2.113-j*.148;
        disk(0,0,j*.142-.142,.281,r,j%2?slate:grey,r,32);
        post(0,0,r,(j+1)*.142);
      }
      disk(0,0,.568,.367,1.584,shade,1.584,28);
      disk(0,0,.935,.128,1.656,paleStone,1.649,28);post(0,0,1.643,1.063);
      block(0,1.461,-.252,1.201,.817,1.131,old);
      contact(0,-.23,1.307,1.241,2.778);
      for(let k of sides){
        shoe([k*.314,1.062,.756],1.23,dim);
        beam([k*.308,1.161,.721],[k*.364,1.986,.534],.159,old,.199);
        beam([k*.347,1.923,.548],[k*.172,1.982,-.188],.231,old,.267);
      }
      // Gathered blanket covers the shoulders and drapes over one knee.
      profiles([[1.567,.667,.716,0,.138],[1.913,.649,.77,0,.121],[2.065,.636,.713,0,.101],
        [2.26,.526,.417,.023,-.136],[2.716,.604,.398,0,-.171],[2.926,.341,.288,0,-.164]],old,27,.053);
      for(let j=0;j<8;j++){
        const h=j*.049;
        tube([[-.499,2.644+h*.17,-.007],[-.233,2.272+h,.281],[.206,2.364+h,.279],[.406,2.741+h*.16,.077]],.031,
          j%3?old:paleGreen,false,6,9);
      }
      for(let j=-2;j<=3;j++){
        const a=j*.144;
        chip([a,1.584,.883-.45*a*a],[a-.048,2.074,.894-.497*a*a],.044,paleGreen,.028);
      }
      portrait([0,3.206,-.106],.552,paleGreen,dim,.414);
      oval(0,3.375,-.151,.214,.112,.218,old,0,0,11);
      facet([0,3.011,.121],.134,.182,.069,dim);
      limb([-.463,2.716,-.146],[-.622,2.366,.218],[-.765,2.563,.621],.123,old,.59);
      limb([.464,2.724,-.165],[.647,2.299,.118],[.381,2.153,.714],.139,old,.563);
      beam([-.848,1.056,.829],[-.723,3.143,.549],.039,dim,.034,9);
      oval(-.723,3.146,.549,.065,.093,.067,old,0,0,9);
      for(let j=-9;j<=9;j++){
        const t=j*.113,a=2.644*sin(t),b=-2.644*cos(t);
        block(a,1.327,b,.318,2.803,.202,j%3?cream:paleStone,-t);
        for(let q=0;q<6;q++)block(a-.108*sin(t),.319+q*.387,b+.111*cos(t),.281,.358,.042,(j+q)%3===0?warm:shade,-t);
        contact(a,b,.343,.211,2.772,-t);
      }
      for(let k of sides){
        frame(0,0,-1.566-k*.643);
        plaque(0,1.701,-2.407,.867,1.136,graphite,cream,9);
      }
      break;
    }
    case 'savanna-10839459666':{
      frame(0,0,-.139);
      slab(0,0,7.957,2.266,.232,slate);
      pedestal([[.232,7.491,1.954,.176,shade],[.408,7.265,1.356,1.619,warm],[2.027,7.464,1.576,.187,paleStone]]);
      contact(0,0,7.352,1.643,2.214);
      for(let k=-3;k<=3;k++){
        const a=k*1.003;
        block(a,1.217,.689,.891,1.432,.064,graphite);
        marks(a,1.789,.733,.718,.112,2,cream);
        for(let j of sides)marks(a+j*.195,1.144,.733,.316,1.047,19,shade);
      }
      // Each cross-section describes the body width, height and tail bend.
      const rows=[[-2.929,.022,.027,.161],[-2.329,.097,.109,.398],[-1.807,.147,.119,.221],[-1.432,.186,.166,-.032],
        [-.996,.284,.241,-.185],[-.44,.431,.307,-.132],[.063,.506,.359,-.031],[.661,.438,.317,0],[.957,.316,.262,0],
        [1.339,.397,.236,0],[1.738,.316,.146,0],[2.493,.211,.129,0],[2.634,.044,.056,0]];
      grid(12,15,(u,v)=>{
        const [a,w,h,b]=rows[Math.round(12*u)];return [a,2.223+h*(1+cos(tau*v)),b+w*sin(tau*v)];
      },patina);
      for(let j=1;j<10;j++){
        const [a,w,h,b]=rows[j],[x,u,v,c]=rows[j+1];
        for(let k=0;k<3;k++){
          const t=k/3;
          for(let s of [-1,0,1])facet([a+t*(x-a),2.211+(h+t*(v-h))*(s?1.849:2),
            b+t*(c-b)+(w+t*(u-w))*s*.44],.084,.078,.066,verdigris);
        }
      }
      for(let k of sides){
        oval(1.369,2.674,.225*k,.107,.079,.087,verdigris,0,0,8);
        facet([1.423,2.684,.276*k],.042,.032,.03,black);
        bar([1.642,2.369,.331*k],[2.49,2.334,.201*k],.027,.029,oxide);
        for(let j of sides){
          const a=j*.863;
          const p=[a+.158,2.499,.301*k],q=[a-.147,2.357,.622*k],r=[a+.094,2.229,.644*k];
          beam(p,q,.091,patina,.074);beam(q,r,.078,patina,.046);
          for(let l=-1;l<=1;l++)chip(r,add(r,[.167,-.006,.073*l]),.034,verdigris,.017);
        }
      }
      break;
    }
    case 'savanna-2475797804':{
      const stone='#b1ada1',chisel='#918b81',faceStone='#c9c1ae',t=-1.335;
      frame(0,0,t);
      for(let j=0;j<6;j++){
        const r=5.656-j*.362;
        disk(0,0,j*.166-.113,.277,r,j%2?stone:grey,r,36);post(0,0,r,(j+1)*.166);
      }
      profiles([[.996,3.718,3.718],[1.352,3.516,3.516],[1.531,3.518,3.518],[1.692,3.182,3.182],
        [4.883,2.942,2.942],[5.179,3.093,3.093],[5.452,3.065,3.065],[5.671,2.518,2.518]],stone,40);
      post(0,0,3.449,6.283);
      // The four campaign reliefs project into the walkway. Alternate
      // standing and crouching poses across each granite register.
      around(4,(a,j)=>{
        frame(0,0,t+a);
        block(0,3.292,2.916,3.231,2.663,.438,chisel);
        for(let k=-2;k<=2;k++){
          const x=k*.602,h=3.929+.337*sin(j+k*2.313);
          facet([x+.059,h,3.249],.176,.216,.197,faceStone);
          chip([x-.136,h+.127,3.264],[x+.281,h+.113,3.246],.097,stone);
          chip([x-.038,2.846,3.164],[x,h-.186,3.186],.214,stone,.346);
          for(let l of sides){
            chip([x,2.976,3.283],[x+l*.217,2.276,3.282],.176,faceStone,.117);
            chip([x+l*.175,h-.307,3.264],[x+.146,3.168,3.487],.103,faceStone,.082);
          }
          chip([x-.224,2.924,3.527],[x+.198,h+.368,3.502],.05,chisel);
        }
        block(0,2.035,3.119,3.478,.129,.719,stone);
        block(0,4.698,2.937,3.464,.173,.736,stone);
        marks(0,1.739,3.236,2.097,.164,1,graphite);
      });
      frame(0,0,t);
      profiles([[5.634,1.991,1.552],[6.116,1.937,1.379],[8.852,1.298,.986],[9.961,1.353,.883],
        [10.933,.964,.684],[11.716,1.273,.811],[12.541,1.419,.758],[12.831,.584,.473]],faceStone,21,.047);
      for(let j=-4;j<=4;j++)chip([j*.247,10.817,.742-.043*Math.abs(j)],[j*.375,5.894,1.501-.161*Math.abs(j)],.128,stone,.238);
      portrait([0,13.609,0],1.563,faceStone,chisel,.407);
      oval(0,14.076,-.149,.681,.341,.617,stone,0,0,14);
      for(let k of sides)chip([k*.548,13.944,-.093],[k*.779,12.469,-.349],.284,stone,.419);
      limb([-1.132,12.237,-.029],[-1.627,10.917,.112],[-1.519,9.564,.74],.483,stone,.587);
      limb([1.114,12.272,.003],[1.551,11.082,.224],[1.021,10.765,.846],.458,stone,.596);
      bar([-1.515,9.813,.742],[-1.846,6.143,.962],.188,.134,stone);
      block(-1.534,9.318,.773,.791,.143,.187,chisel);
      plate([[.331,10.84,.953],[1.224,11.094,.953],[2.219,10.806,.953],[2.033,9.289,.953],
        [1.174,8.532,.953],[.474,9.318,.953]],[0,0,.375],stone,chisel,faceStone);
      facet([1.239,10.133,1.348],.521,.692,.128,stone);
      tube([[-1.996,5.788,.317],[-1.382,5.966,1.264],[-.487,5.827,1.849],[.832,5.914,1.707],
        [1.893,6.202,1.039],[1.944,6.729,.727],[1.681,6.956,1.014]],.173,chisel);
      oval(1.676,6.971,1.117,.253,.137,.293,stone);
      break;
    }
    case 'savanna-303576831':{
      // Main building traced in local metres from way 303576831. The base
      // projects to the west, so the tall shaft is offset from its centre.
      const plan=[[-30.04,-23],[-37.12,8.87],[-12.62,24.15],[-8.78,17.35],[-8.78,23.25],
        [-4.65,23.25],[-4.37,16.84],[-.54,22.44],[14.83,10.27],[15.41,4.96],[22.49,6.43],[23.97,1.42],
        [16.28,.02],[9.21,-22.11],[2.72,-17.69],[4.48,-23.59],[1.23,-25.36],[-.82,-19.83],[-2.89,-27.72]];
      const polished='#a89c90',joint='#847873',glaze='#4a5053';
      for(let j=0;j<plan.length;j++){
        const a=plan[j],b=plan[(j+1)%plan.length],dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz);
        const P=(v,h,r)=>[(a[0]+dx*v)*r,h,(a[1]+dz*v)*r];
        const lower=Math.min(-.344,grade(...a)-.173,grade(...b)-.173);
        for(let [u,v,r,q,c] of [[lower,1.963,1,1,grey],[1.963,2.437,1.006,1.006,paleStone],
          [2.437,5.718,.963,.963,glaze],[5.718,6.437,1.013,1.013,polished],[6.437,9.7,1.013,.618,sand]]){
          face([P(0,u,r),P(1,u,r),P(1,v,q),P(0,v,q)],c);
        }
        face([P(0,9.693,.618),P(1,9.693,.618),[0,9.694,0]],grey);
        for(let l=0;l<w/2.83;l++)bar(P(l*2.83/w,2.349,.974),P(l*2.83/w,5.726,.974),.28,.28,paleStone);
        contact((a[0]+b[0])*.5,(a[1]+b[1])*.5,w+.093,1.411,7.834,-Math.atan2(dz,dx));
      }
      // Ribbed array of pale stone planes, staggered in plan and height
      // to leave the pointed skyline legible from outside the forecourt.
      const t=-.421;
      frame(-3.233,-1.234,t);
      contact(0,0,28,28,111.455);
      prism(rect(7.776,24.829,24.93),rect(84.115,10.828,10.816),shade);
      prism(rect(84.115,10.828,10.816),rect(117.816,.559,.551),paleStone);
      around(4,(a,j)=>{
        frame(-3.233,-1.234,t+a);
        for(let k of sides){
          const high=[94.973,79.456,108.442,85.335][j]+k*2.431;
          const p=(b,h,z)=>[k*b,h,z];
          const lo=[p(2.035,8.374,16.163),p(7.039,8.374,14.842),p(9.069,8.374,8.687),p(2.037,8.374,9.147)];
          const mid=[p(1.356,52.436,10.856),p(4.267,52.436,9.466),p(6.331,52.436,5.513),p(1.332,52.436,4.831)];
          const hi=[p(.481,high,3.277),p(2.32,high-8.247,3.86),p(3.128,high-7.89,1.91),p(.529,high,.877)];
          prism(lo,mid,polished);prism(mid,hi,paleStone);
          for(let m=1;m<11;m++){
            const f=m/11;
            bar(mix(lo[0],mid[0],f),mix(lo[1],mid[1],f),.062,.071,joint);
            bar(mix(mid[0],hi[0],f),mix(mid[1],hi[1],f),.064,.077,grey);
          }
          bar(p(2.011,9.155,16.184),p(1.356,52.434,10.875),.222,.267,cream);
        }
        plate([[-1.898,9.99,15.541],[1.898,9.99,15.541],[1.077,52.616,9.731],[-1.077,52.616,9.731]],[0,0,.131],glaze,joint);
      });
      frame(-3.233,-1.234,t);
      prism(rect(95.731,4.843,5.031),rect(120,.166,.283,-.571,-.367),alabaster);
      block(0,20.518,15.714,9.787,9.786,1.328,joint);
      block(0,20.518,16.427,9.117,9.158,.219,polished);
      hoop(0,20.518,16.663,3.238,.194,brass,0,0,28);
      star(0,21.339,16.771,1.631,brass,.187);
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
  const mesh=new T.Mesh(geometry,finish);
  geometry.addEventListener('dispose',()=>finish.dispose());
  mesh.name=stand?'Accra grandstand '+stand.way:work.name;
  if(id==='savanna-169866122'&&!stand)mesh.userData.fixtures=[-19,-9,9,19].map(u=>({
    id:'accra-gallery-'+u,kind:'downlight',control:'unknown',lightSource:null,
    local:[-u*cos(.201)-6.88*sin(.201),20.362,u*sin(.201)-6.88*cos(.201)]
  }));
  if(id==='savanna-7745601775')mesh.userData.fixtures=[-1,1].flatMap(i=>[-1,1].map(j=>({
    id:'accra-gate-flood-'+i+'-'+j,kind:'flood',control:'unknown',lightSource:null,
    local:[i*11.9*cos(1.759)+j*4.637*sin(1.759),20.41,j*4.637*cos(1.759)-i*11.9*sin(1.759)]
  })));
  mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}
