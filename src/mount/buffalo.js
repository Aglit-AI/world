// A saddle buffalo with a deep shoulder mantle, curled horns and two banks of
// flight feathers. One shared geometry per moving part across all riders.
import * as T from 'three';
import {addOutline} from '../toon.js';
import {paintMat,solid} from '../wildlife/body.js';
import {mass,tube,eyes,feather,move,mirror,lock,marks} from '../wildlife/forms.js';

const fur='#643c39',dark='#352338',rust='#ab6040',chin='#f6c994',cream='#fff4dc';
const gold='#ffc56a',blue='#287c97',leather='#432834';
const both=l=>[...l,...mirror(l)];
let kit;
function sculpt(){
  const oval=(p,r,c,n=8,m=12)=>mass(p,r,c,{n,m});
  const tuft=(points,w,c)=>lock(points,w,c,{n:6,m:7});
  const body=[
    ...tube([[0,0,-.95,.19,.24],[0,.01,-.65,.43,.44],[0,-.04,-.18,.45,.43],
      [0,.02,.31,.52,.56],[0,.13,.58,.5,.54],[0,.2,.83,.34,.36]],fur,{n:20,m:22}),
    ...oval([0,.1,.5],[.54,.59,.51],dark,12,16),
    ...oval([0,.35,-.15],[.474,.14,.45],blue),
    ...oval([0,.45,-.14],[.33,.098,.36],leather),
    ...both(oval([.462,.237,-.12],[.031,.068,.067],gold))
  ];
  for(let i=-4;i<=4;i++){
    const a=i*.34,x=.45*Math.sin(a),z=.51+.4*Math.cos(a);
    body.push(...tuft([[x,.23,z],[x*1.18,-.12,z],[x*1.1,-.47+.12*Math.abs(a),z-.1]],.155,i%2?fur:'#875044'));
  }
  const horn=tube([[.215,.15,0,.13],[.38,.13,.01,.102],[.54,.21,.04,.074],
    [.59,.34,.075,.047],[.54,.47,.105,.003]],cream,{side:[0,0,1],n:15,m:11});
  const head=[
    ...oval([0,0,0],[.374,.385,.363],fur,14,20),
    ...both(marks(horn,[[(x,y)=>y-.36,gold],[x=>.38-x,'#b68459']])),
    ...both(oval([.37,.018,-.015],[.169,.073,.096],rust)),
    ...both(oval([.396,.012,.037],[.101,.044,.06],'#efab8d')),
    ...oval([0,-.147,.298],[.281,.18,.171],chin,10,16),
    ...oval([0,-.11,.407],[.19,.111,.092],dark),
    ...both(oval([.094,-.119,.489],[.032,.02,.015],'#140f22',5,8)),
    ...tuft([[0,-.2,.18],[0,-.36,.185],[0,-.52,.12]],.16,dark),
    ...oval([0,-.39,.28],[.067,.078,.04],gold),
    ...oval([0,-.39,.308],[.039,.046,.025],blue)
  ];
  for(let i=-2;i<=2;i++){
    const x=i*.11;
    head.push(...tuft([[x,.22,.02],[x,.344,.18],[x-.044,.148+.011*i,.322-.018*i*i]],.109,i%2?rust:'#c1794e'));
  }
  const eye=eyes({x:.186,y:.045,z:.315,yaw:.48,r:.062,tall:1.16,open:.82,lid:fur,iris:'#84431e',glow:gold});
  const leg=[
    ...tube([[0,.14,0,.177],[0,-.18,.025,.145],[0,-.39,-.042,.112],[0,-.68,.012,.086]],fur,{n:11,m:12}),
    ...oval([0,-.59,-.01],[.117,.13,.109],rust),
    ...oval([0,-.736,.042],[.133,.109,.157],dark),
    ...oval([0,-.663,.024],[.121,.026,.134],gold,5,11)
  ];
  const tail=[...tube([[0,0,0,.046],[0,-.18,-.18,.032],[0,-.44,-.24,.024]],fur,{n:9,m:8}),
    ...tuft([[0,-.38,-.234],[0,-.51,-.25],[0,-.67,-.27]],.08,dark)];
  const wing=[];
  for(let row=0;row<2;row++)for(let i=0;i<9;i++){
    const f=i/8,len=(row?.58:1.08)*(1-.25*f);
    const vane=feather(len,row?.114:.138,row?cream:i%2?'#a8e3e8':'#6bbad3',{bend:.11,point:.48,n:8});
    wing.push(...move(vane,{x:.49*(1-f),y:.092+.045*row,z:.005-.36*f,ry:1.53+f*.94}));
  }
  wing.push(...tube([[0,0,0,.117],[.34,.094,.031,.11],[.751,.121,.001,.045]],gold,{side:[0,1,0],n:9,m:8}));
  return {body:solid(body),head:solid(head),eyes:solid(eye.open),lids:solid(eye.shut),leg:solid(leg),tail:solid(tail),wing:solid(wing)};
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
  const body=part('body',root,0,1,0,.021),head=part('head',body,0,.22,.957,.018);
  const eyes=part('eyes',head,0,0,0),lids=part('lids',head,0,0,0);
  const tail=part('tail',body,0,.116,-.855,.012);
  const legs=[0,1,2,3].map(i=>part('leg',root,i%2?-.25:.25,.845,i<2?.44:-.51,.014));
  const wings=[1,-1].map(side=>{
    const wing=part('wing',body,side*.38,.27,.114);
    wing.scale.x=side;wing.visible=false;return wing;
  });
  let t=Math.random()*3,step=0,run=0,air=0,blink=2+t;
  function tick(dt,st={}){
    const speed=st.speed||0,flying=st.air&&!st.swim;
    t+=dt;step+=dt*(5+Math.min(12,speed*1.37));
    run+=(Math.min(1,speed/6)-run)*(1-Math.exp(-9*dt));
    air+=((flying?1:0)-air)*(1-Math.exp(-13*dt));
    body.position.y=1+.012*Math.sin(t*2)+.054*run*Math.sin(step*2)+.027*air*Math.sin(t*8);
    body.rotation.set(-.11*air+.052*run*Math.sin(step),0,.025*run*Math.cos(step));
    head.rotation.set(-body.rotation.x*.8+.04*Math.sin(2*t),.18*Math.sin(t*.89)*(1-run),.038*Math.sin(t*1.27));
    tail.rotation.z=.32*Math.sin(3*t);tail.rotation.x=.19+.53*run+.12*Math.sin(4*t);
    for(let i=0;i<4;i++){
      const p=step+((i===0||i===3)?0:Math.PI);
      const a=legs[i].rotation.x=.6*run*Math.sin(p)*(1-air)+(i<2?-.84:.68)*air;
      legs[i].position.y=.845*Math.cos(a)+run*.19*Math.max(0,Math.cos(p))+.36*air;
    }
    for(let i=0;i<2;i++){
      const w=wings[i];w.visible=!!flying;
      if(flying){
        w.rotation.z=(i?-1:1)*(.25+.63*Math.sin(t*8));
        w.rotation.x=.16*Math.cos(t*8);
        w.scale.x=(i?-1:1)*(.25+.75*air);
      }
    }
    blink-=dt;if(blink<=0)blink=2.7+Math.random()*2.5;
    lids.visible=blink<.125;eyes.visible=!lids.visible;
  }
  tick(0);
  return {root,look:{...look,name:'Winged Buffalo',size:1},seatY:1.54,headY:1.83,tick,
    setDetail(level){for(const line of edges)line.visible=level===0},
    dispose(){root.removeFromParent()}};
}
