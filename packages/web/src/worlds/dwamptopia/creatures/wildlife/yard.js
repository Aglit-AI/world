// Lamp Lane's flock, and three cousins with very different silhouettes.
import { mass, eyes, mirror, move } from '../../../../wildlife/forms.js';

function bird(q, type, coat, trim) {
  const oval = (at, r, c, turn) => {
    const mesh = mass(at, r, c, { n: Math.max(6, Math.round(12*q)), m: Math.max(8, Math.round(16*q)) });
    return turn ? move(mesh, turn) : mesh;
  };
  const pair = a => [...a, ...mirror(a)];
  const gold = '#f6a83f', blush = '#f68579', ink = '#48273f';
  const body = oval([0,.39,-.04], [.27,.265,.36], coat);
  body.push(...pair(oval([.23,.41,-.06], [.09,.156,.25], trim)));
  const head = oval([0,.04,0],[.205,.201,.188],coat);
  head.push(...oval([0,0,.18],[.09,.05,.105],gold), ...pair(oval([.142,-.02,.126],[.04,.021,.018],blush)));
  const face = eyes({x:.103,y:.08,z:.159,yaw:.45,pitch:.08,r:.042,tall:1.2,iris:'#794331',glow:gold,lid:ink,open:.97,slant:-.05});
  const leg = [...oval([0,-.07,0],[.027,.102,.026],gold), ...oval([0,-.166,.04],[.067,.035,.093],gold)];
  const tail = [];
  if (type === 'bunhen') {
    for (const [w,h,c,z] of [[.078,.224,trim,0],[.045,.17,blush,.046]])
      head.push(...pair(oval([0,0,0],[w,h,.065],c,{x:.11,y:.367,z,rz:-.22})));
    tail.push(...oval([0,.04,-.02],[.135,.135,.135],'#fff8ed'));
  } else if (type === 'axolay') {
    for (const a of [-.6,0,.6]) head.push(...pair(oval([0,0,0],[.148,.036,.046],trim,{x:.251,y:.06+a*.17,z:0,rz:a})));
    tail.push(...oval([0,.06,-.14],[.035,.17,.26],trim));
  } else {
    for (let i=-1;i<=1;i++) head.push(...oval([0,.231,.072*i],[.047,.088-.022*Math.abs(i),.058],'#e1393e'));
    head.push(...oval([0,-.083,.156],[.049,.069,.036],'#d32542'));
    if (type === 'squirrelhen') {
      tail.push(...oval([0,.18,-.13],[.155,.285,.16],trim),...oval([0,.4,-.045],[.15,.128,.195],trim),...oval([0,.375,.087],[.125,.114,.108],'#ffe9bb'));
      head.push(...pair(oval([.133,.204,0],[.06,.104,.044],trim)));
    } else for (let i=-1;i<=1;i++) tail.push(...oval([0,0,0],[.065,.178,.064],trim,{x:i*.065,y:.11,z:-.025,rx:-.65,rz:-i*.32}));
  }
  return { body, head, leg, tail, face:face.open, lids:face.shut };
}
export const YARD = [
  ['chicken','Chicken','#fff5dc','#d29152','Brush an adult chicken for a fresh egg.'],
  ['bunhen','Hopscotch Hen','#efcbad','#945430','A rabbit crossed with a hen. It sits on carrots.'],
  ['axolay','Axolay','#ffc7cd','#bb476e','A chicken with axolotl gills. It sings to puddles.'],
  ['squirrelhen','Acorn Clucker','#ffc56a','#aa4732','Half squirrel, half chicken. It buries eggs for winter.'],
].map(([id,name,coat,trim,line], i) => ({
  id,name,line,biome:'meadow',small:true,size:1.08,herd:i ? [2,3] : [3,3],herds:1,babies:0,
  ...(i ? {} : { anchors:()=>[{x:-6,z:349,r:1.6}],spot:(x,z)=>Math.hypot(x+6,z-349)<7,range:4 }),
  gait:i===1?'hop':'strut', speed:1, seg:7, temper:'curious', habits:['peck','scratch','look'],
  flee:{style:'zigzag',at:0,loud:4,speed:4,secs:2}, voice:{kind:'bellowcluck',f:380+i*42,len:.32,vol:.34},
  brush:true, lays:true, food:['meadow_wheat','sunberry'], fight:{level:1,hp:85,def:6,feeds:3},
  drop:{id:'wild_egg',name:'Speckled Egg',icon:'egg',tint:'#fff3d4',trim:'#ba7437'},
  model:q=>bird(q,id,coat,trim),headAt:[0,.62,.196],legsAt:[[.103,.2,0],[-.103,.2,0]],tailAt:[0,.47,-.32],shadow:.36,
}));
