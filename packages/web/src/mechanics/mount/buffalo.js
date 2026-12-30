// A mountain buffalo with a wool mantle and two articulated fans of feathers.
// All mounts share the sculpt, including the dyed blanket and harness.
import * as T from 'three';
import {addOutline} from '../../rendering/toon.js';
import {paintMat,solid} from '../../worlds/dwamptopia/creatures/wildlife/body.js';
import {mass,tube,eyes,feather,move,mirror,lock,marks,plate} from '../../wildlife/forms.js';

const fur='#784433',dark='#39273a',chestnut='#a85c35',honey='#e6974d',cream='#fff2ce';
const brass='#cb7734',gold='#ffd16d',jade='#168986',mint='#67e2c8',indigo='#233557',leather='#562f32';
const both=l=>[...l,...mirror(l)];
const oval=(p,r,c,n=6,m=10)=>mass(p,r,c,{n,m});
const tuft=(points,w,c,side)=>lock(points,w,c,{n:5,m:6,side});
const cord=(path,c,side=[0,0,1])=>tube(path,c,{side,n:8,m:6});
const gem=(x,y,z,r,c)=>move(plate([[0,r],[r*.69,0],[0,-r],[-r*.69,0]],c,
  {t:.012,dome:.014,rim:brass}),{x,y,z,rx:z<0?-Math.PI/2:Math.PI/2});

function saddle(){
  const seat=[
    ...oval([0,.406,-.135],[.436,.128,.45],leather),
    ...oval([0,.481,-.155],[.333,.073,.325],'#9b5033'),
    ...cord([[-.365,.397,-.34,.054],[-.26,.49,-.43,.067],[0,.539,-.45,.074],[.26,.49,-.43,.067],[.365,.397,-.34,.054]],leather),
    ...cord([[-.35,.423,-.393,.016],[0,.578,-.514,.017],[.35,.423,-.393,.016]],gold)
  ];
  // Rounded wool saddlecloth with an inset woven border around the rump.
  const pad=tube([[0,.217,-.924,.219,.091],[0,.231,-.79,.409,.176],
    [0,.23,-.56,.47,.221],[0,.228,-.16,.487,.245],[0,.235,.155,.493,.234]],
    indigo,{n:17,m:24,round:[.07,.08]});
  seat.push(...marks(pad,[
    [(x,y,z)=>z+.876-.15*Math.abs(x),gold],
    [(x,y,z)=>z+.85-.15*Math.abs(x),jade],
    [(x,y,z)=>z+.749-.16*Math.abs(x),indigo]
  ]));
  // A short bedroll, twin cinches and a hanging enamel clasp.
  const roll=cord([[-.39,.451,-.611,.101],[-.32,.461,-.61,.111],[0,.465,-.61,.109],[.32,.461,-.61,.111],[.39,.451,-.611,.101]],'#258582');
  seat.push(...marks(roll,[
    [x=>Math.abs(x)-.316,mint],[x=>.046-Math.abs(Math.abs(x)-.229),gold],
    [x=>.034-Math.abs(Math.abs(x)-.229),leather]
  ]));
  for(const side of [-1,1]){
    seat.push(...cord([[side*.29,.329,-.814,.018],[side*.207,.234,-.927,.018],[0,.113,-1.003,.017]],gold,[0,1,0]));
    seat.push(...oval([side*.233,.459,-.719],[.032,.031,.013],gold,4,7));
  }
  seat.push(...gem(0,.127,-1.009,.11,gold),...gem(0,.127,-1.035,.067,mint));
  return seat;
}

function mantle(){
  const body=[
    ...tube([[0,.01,-.986,.205,.248],[0,-.002,-.72,.431,.423],[0,-.05,-.28,.447,.438],
      [0,-.01,.11,.488,.479],[0,.113,.476,.579,.594],[0,.16,.78,.505,.533],[0,.18,.947,.312,.37]],fur,{n:22,m:22}),
    ...oval([0,.126,.544],[.588,.635,.531],dark,10,15),
    ...saddle()
  ];
  // Staggered shoulder curls and lighter guard hairs along the haunches.
  for(let i=0;i<10;i++){
    const a=.18+i*.292,x=.519*Math.sin(a),z=.55+.44*Math.cos(a);
    const h=.38+.118*Math.sin(a);
    body.push(...both(tuft([[x*.8,h,z],[x*1.09,.137,z],[x*1.12,-.19,z-.063],
      [x*1.01,-.46+.12*Math.cos(i*2.5),z-.17]],.158,i%3===0?'#573039':'#492938')));
    body.push(...both(tuft([[x*.54,.627,z],[x*.83,.5,z],[x*1.12,.273,z-.1],
      [x*1.19,.051+.092*Math.sin(i*3.6),z-.204]],.15,i%2?chestnut:'#904933')));
  }
  for(let i=0;i<6;i++){
    const a=.22+i*.24,x=.418*Math.sin(a),z=-.571-.36*Math.cos(a);
    body.push(...both(tuft([[x,.19,z+.04],[x*1.08,-.016,z-.026],
      [x*1.04,-.152-.063*(i%2),z+.007]],.094,i%2?fur:'#8e5036')));
  }
  return body;
}

function face(){
  const horn=tube([[.262,.211,-.073,.147],[.49,.157,-.079,.126],[.697,.184,-.031,.094],
    [.812,.331,.047,.066],[.791,.485,.133,.038],[.712,.574,.22,.001]],cream,{side:[0,0,1],n:22,m:11});
  const head=[
    ...oval([0,0,0],[.402,.404,.378],fur,12,18),
    ...both(marks(horn,[
      [(x,y,z,u)=>.43-u,'#d69854'],[(x,y,z,u)=>.34-u,dark],
      [(x,y,z,u)=>.023-Math.abs(u-.31),gold],[(x,y,z,u)=>.018-Math.abs(u-.232),gold],
      [(x,y,z,u)=>u-.87,honey]
    ])),
    ...both(tuft([[.27,.05,0],[.454,.015,.032],[.623,-.078,-.017]],.131,dark,[0,1,0])),
    ...both(tuft([[.349,.055,.087],[.451,.015,.101],[.562,-.046,.04]],.068,'#ea9469',[0,1,0])),
    ...both(tuft([[.25,.228,.195],[.413,.323,.125],[.566,.427,.086]],.073,honey,[0,1,0])),
    ...both(tuft([[.25,.202,.195],[.414,.26,.165],[.547,.291,.106]],.052,cream,[0,1,0])),
    ...both(oval([.471,-.064,.06],[.029,.042,.029],gold)),
    ...both(gem(.471,-.15,.06,.061,jade)),
    ...both(oval([.247,-.055,.302],[.049,.019,.019],'#ed996f',5,9)),
    ...oval([0,-.16,.288],[.305,.184,.184],'#e6aa70',10,16),
    ...oval([0,-.118,.409],[.208,.105,.095],'#412b39',8,14),
    ...both(oval([.098,-.106,.488],[.041,.024,.018],'#1f192b',5,8)),
    ...cord([[-.113,-.216,.44,.008],[0,-.239,.45,.009],[.113,-.216,.44,.008]],leather),
    ...tuft([[0,-.241,.162],[0,-.402,.186],[0,-.627,.082]],.206,dark),
    ...gem(0,-.406,.301,.102,gold),...gem(0,-.406,.325,.06,jade)
  ];
  for(let i=0;i<4;i++){
    const x=.243+.038*i;
    head.push(...both(tuft([[x,.119,.138],[x+.065,-.054,.219-i*.044],
      [x+.068,-.346+.039*i,.111-i*.073]],.104,i%2?chestnut:'#60313a')));
  }
  for(let i=-3;i<=3;i++){
    const x=i*.094,y=.435-.014*i*i;
    head.push(...tuft([[x*.8,.283,-.182],[x,y,.034],[x+.029,y-.07,.249-.014*i*i],
      [x-.047,.138+.023*Math.abs(i),.383-.017*i*i]],.106,i%2?chestnut:'#c57740'));
  }
  head.push(...tuft([[-.059,.313,.074],[-.068,.52,.139],[.09,.553,.105],[.149,.485,.045]],.095,honey));
  return head;
}

function plumes(){
  // Coverts hide the wrist seam. The outer fan trails behind the arm on each stroke.
  const arm=[],fan=[];
  arm.push(...tube([[0,0,0,.185],[.32,.117,.009,.163],[.702,.163,.071,.118],[.977,.131,.082,.083]],cream,{side:[0,0,1],n:10,m:8}));
  for(let i=0;i<9;i++){
    const u=i/8;
    arm.push(...move(feather(.82+.267*u,.165,i%2?'#8cd6d0':'#b9e7d8',{bend:.16,t:.037}),
      {x:u*.88,y:.054+.122*u,z:.05,ry:3.26-.723*u}));
    arm.push(...move(feather(.55+.12*u,.133,cream,{bend:.12,t:.046}),
      {x:u*.86,y:.12+.115*u,z:.092,ry:3.12-.63*u}));
  }
  for(let i=0;i<10;i++){
    const u=i/9,len=1.49-.59*u+.19*Math.sin(u*Math.PI);
    const f=feather(len,.18,i%2?cream:'#fff9e8',{bend:.245-.135*u,t:.032,point:.21,n:9});
    fan.push(...move(marks(f,[
      [(x,y,z,s)=>s-.6,'#97ddd6'],[(x,y,z,s)=>s-.758,i%2?'#248e9d':'#3aa8b1'],
      [(x,y,z,s)=>s-.928,indigo]
    ]),{x:.107*(1-u),y:.056-.014*i,z:-.025*i,ry:1.493+u*1.053}));
    fan.push(...move(feather(len*.55,.134,i%2?'#f5cf86':cream,{bend:.123,t:.036}),
      {x:.04,y:.099-.009*i,z:-.021*i,ry:1.485+u*1.053}));
  }
  arm.push(...cord([[0,.054,.104,.052],[.328,.196,.116,.049],[.665,.233,.158,.035],[.959,.203,.151,.022]],gold));
  return {arm,fan};
}

let kit;
function sculpt(){
  const eye=eyes({x:.196,y:.046,z:.329,yaw:.5,r:.085,tall:1.07,open:.95,lid:fur});
  const leg=[
    ...tube([[0,.21,0,.184],[0,-.115,.025,.169],[0,-.378,-.054,.102],[0,-.668,.011,.083]],fur,{n:10,m:10}),
    ...oval([0,-.555,-.018],[.124,.148,.123],dark),
    ...oval([0,-.73,.047],[.129,.112,.155],'#281f32'),
    ...oval([0,-.673,.023],[.121,.022,.134],gold,4,9)
  ];
  for(let i=0;i<5;i++){
    const a=i*1.257,x=.122*Math.sin(a),z=.122*Math.cos(a);
    leg.push(...tuft([[x,-.121,z],[x*1.25,-.212,z*1.25],[x*.92,-.376+.037*i,z*.92]],.071,i%2?fur:chestnut));
  }
  const tail=[...tube([[0,0,0,.049],[0,-.147,-.153,.039],[0,-.355,-.244,.03],[0,-.491,-.27,.04]],dark,{n:9,m:8}),
    ...oval([0,-.392,-.256],[.059,.04,.06],gold)];
  for(let i=-1;i<=1;i++)tail.push(...tuft([[0,-.393,-.26],[i*.062,-.552,-.304],
    [i*.087-.048,-.765+.088*Math.abs(i),-.351]],.092,i?dark:'#5b3135'));
  const {arm,fan}=plumes();
  return {body:solid(mantle()),head:solid(face()),eyes:solid(eye.open),lids:solid(eye.shut),
    leg:solid(leg),tail:solid(tail),arm:solid(arm),fan:solid(fan)};
}

export function buildBuffalo(look){
  kit??=sculpt();
  const root=new T.Group(),edges=[];
  root.name='Winged Buffalo';
  function part(key,parent,x,y,z,ink=0){
    const m=new T.Mesh(kit[key],paintMat());
    m.position.set(x,y,z);m.castShadow=ink>0;m.userData.sharedGeometry=true;
    if(ink)edges.push(addOutline(m,ink));
    parent.add(m);return m;
  }
  const body=part('body',root,0,1,0,.012),head=part('head',body,0,.227,1.014,.011);
  const eyes=part('eyes',head,0,0,0),lids=part('lids',head,0,0,0);
  const tail=part('tail',body,0,.035,-.916,.008);
  const legs=[0,1,2,3].map(i=>part('leg',root,i%2?-.259:.259,.842,i<2?.46:-.534,.009));
  const wings=[1,-1].map(side=>{
    const joint=new T.Group();joint.scale.x=side;body.add(joint);
    const arm=part('arm',joint,0,0,0),fan=part('fan',arm,.871,.129,.075);
    return {joint,arm,fan};
  });
  let t=Math.random()*3,step=0,run=0,air=0,beat=0,blink=2+t;
  function tick(dt,st={}){
    const speed=st.speed||0,flying=st.air&&!st.swim;
    t+=dt;step+=dt*(5+Math.min(12,speed*1.37));
    run+=(Math.min(1,speed/6)-run)*(1-Math.exp(-9*dt));
    air+=((flying?1:0)-air)*(1-Math.exp(-9*dt));
    const cruise=Math.min(1,speed/15),lift=T.MathUtils.clamp((st.vy||0)*.022,-.1,.22);
    beat+=dt*(5.2+lift*4-.62*cruise)*(1-.19*Math.cos(beat));
    const wave=Math.sin(beat),stride=run*(1-air),idle=Math.sin(t*2);
    body.position.y=1+.012*idle+.043*stride*Math.sin(step*2)-.061*air*Math.sin(beat-.58);
    body.rotation.set(-(.062+lift)*air+.04*stride*Math.sin(step),0,.021*stride*Math.cos(step));
    head.rotation.set(-body.rotation.x*.69+.032*idle,.178*Math.sin(t*.89)*(1-run),.038*Math.sin(t*1.27));
    tail.rotation.z=.38*Math.sin(2.45*t)+.093*Math.sin(5.7*t);
    tail.rotation.x=.12+.44*run+.56*air+.094*Math.sin(3*t);
    for(let i=0;i<4;i++){
      const p=step+((i===0||i===3)?0:Math.PI);
      const leg=legs[i],angle=.55*stride*Math.sin(p)+(i<2?-.73:.76)*air;
      leg.rotation.x=angle;
      leg.position.y=.842*Math.cos(angle)+stride*.177*Math.max(0,Math.cos(p))+.39*air;
    }
    for(const {joint,arm,fan} of wings){
      const folded=1-air;
      joint.position.set(joint.scale.x*(.42+.223*folded),.228+.019*idle,.372);
      const power=.537-.145*cruise+lift*.48;
      arm.rotation.set(-1.27*folded+.061*air*Math.cos(beat),1.46*folded+.065*air,
        -.182*folded+air*(.214+power*wave),'YZX');
      arm.scale.set(.576+.424*air,.91+.09*air,.52+.48*air);
      const recovery=Math.max(0,Math.cos(beat));
      fan.scale.x=1-.15*air*recovery;
      fan.rotation.set(.025+.18*air*Math.cos(beat-.41),.102*folded+air*(.106+.196*recovery),-.024*folded+.44*air*Math.sin(beat-.94),'YZX');
    }
    blink-=dt;if(blink<=0)blink=2.7+Math.random()*2.5;
    lids.visible=blink<.125;eyes.visible=!lids.visible;
  }
  tick(0);
  return {root,look:{...look,name:'Winged Buffalo',size:1},seatY:1.55,headY:1.94,tick,
    get saddleLift(){return body.position.y - 1},
    setDetail(level){for(const line of edges)line.visible=level===0},
    dispose(){root.removeFromParent()}};
}
