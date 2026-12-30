import * as T from 'three';
import {hold,holding,release} from '../../../characters/hold/index.js';
import {miniature} from './miniatures.js';

const blue='#183566',gold='#f7b538',cream='#fff3d2',ink='#29263b';
const fabrics=[blue,'#c84350','#217e79',gold,'#7457a4','#3782bd'];
const umbrellaShapes=[];
let umbrellaMaterial;
// The grip sits forward of the left shoulder. Tip the canopy back over the
// head, leaving the shaft outside the cheek and the right hand free to wave.
const umbrellaGrip={r:.018,arm:{h:[.18,-.31,.64],d:[-.12,1,-.15],e:[.58,-1,-.36]}};
function umbrellaShape(variant){
  const cloth=fabrics[variant],trim=variant===0?gold:cream;
  const vertices=[],colors=[],indices=[],tint=new T.Color();
  // One indexed mesh from the bottom of the handle to the cap. The eight
  // fabric panels bow out between rib tips, with a narrow contrast hem.
  function surface(steps,profile){
    for(let i=0;i<steps;i++){
      const angle=i*2*Math.PI/steps,s=Math.sin(angle),c=Math.cos(angle);
      for(const [radius,y,color,scallop=0] of profile){
        const r=radius+(i%2)*scallop;
        vertices.push(s*r,y+(i%2)*scallop,c*r);
        tint.set(color);
        const light=color===cloth&&i%2 ? 1.18 : 1;
        colors.push(tint.r*light,tint.g*light,tint.b*light);
      }
    }
    const n=profile.length,base=vertices.length/3-steps*n;
    for(let i=0;i<steps;i++)for(let j=0;j<n-1;j++){
      const a=base+i*n+j,b=base+(i+1)%steps*n+j;
      indices.push(a,b,a+1,b,b+1,a+1);
    }
  }
  surface(6,[[0,-.115,ink],[.022,-.11,ink],[.02,.068,ink],[.02,.08,trim],
    [.009,.08,ink],[.009,.885,ink],[0,.899,ink]]);
  surface(16,[[.55,.59,trim,.021],[.54,.61,trim,.021],[.538,.614,cloth,.021],
    [.43,.747,cloth,.014],[.265,.822,cloth,.008],[.008,.86,cloth]]);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  return geometry;
}
export function carryUmbrella(h,wet,index){
  if(wet&&!h.gest){
    if(holding(h,'left'))return;
    if(!h.umbrella){
      const variant=index%fabrics.length;
      umbrellaShapes[variant]??=umbrellaShape(variant);
      umbrellaMaterial??=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
      h.umbrella=new T.Mesh(umbrellaShapes[variant],umbrellaMaterial);
    }
    hold(h,'left','shaft',h.umbrella,umbrellaGrip);
    h.umbrellaOpen=true;
  }else if(h.umbrellaOpen){
    if(holding(h,'left')==='shaft')release(h,'left');
    h.umbrellaOpen=false;
  }
}

function uniform(h){
  const hat=miniature(true),y=0;
  hat.rod(blue,[0,y,0],[0,y+.21,0],.204);
  hat.rod(gold,[0,y+.018,0],[0,y+.045,0],.211);
  hat.rod(gold,[0,y+.19,0],[0,y+.21,0],.21);
  hat.bead(cream,0,y+.325,-.02,.071,.182,.082);
  hat.bead(gold,0,y+.102,.206,.042,.055,.02);
  hat.box(ink,0,y+.002,.189,.25,.016,.103,-.06);
  for(let j=0;j<12;j++){
    const cord=i=>[.171*Math.sin((i-6)*.19),y+.044+.00155*(i-6)**2,.212*Math.cos((i-6)*.137)];
    hat.rod(cream,cord(j),cord(j+1),.006);
  }
  hat.mesh(h.activity.hat);
}
function brass(h,large){
  uniform(h);
  const a=miniature();
  if(large){
    a.hoop(gold,.18,.25,0,.365);
    a.rod(gold,[.53,.28,.01],[.53,.65,.05],.051);
    a.rod(gold,[.53,.72,.37],[.53,.65,.05],.115,true);
    a.rod(gold,[.53,.77,.5],[.53,.72,.37],.21,true);
    a.hoop(cream,.53,.77,.51,.19);
    a.rod('#8c5222',[.53,.77,.51],[.53,.77,.52],.165);
    a.rod(gold,[.53,.37,0],[.14,.38,.21],.027);
  }else{
    a.rod(gold,[0,.37,.21],[0,.37,.71],.023);
    a.rod(gold,[0,.37,.82],[0,.37,.67],.093,true);
    a.rod('#79432a',[0,.37,.821],[0,.37,.826],.073);
    a.hoop(cream,0,.37,.822,.085);
    a.box(gold,0,.296,.464,.045,.026,.22);
    for(let i=0;i<3;i++)a.rod(cream,[0,.29,.4+i*.052],[0,.423,.4+i*.052],.016);
  }
  a.mesh(h.activity.gear);
}
function clarinet(h){
  uniform(h);
  const a=miniature(),ebony='#1c1b2a',silver='#d4e0ec',steel='#8495a9';
  // Build down the instrument's axis from the mouthpiece. One mesh keeps
  // the reed, barrel, keywork and flared bell together throughout the step.
  const bore=(color,start,end,radius,taper=false)=>a.rod(color,[0,0,start],[0,0,end],radius,taper);
  bore(ebony,.089,0,.021,true);
  a.box('#be8850',0,-.012,.033,.017,.004,.061,.1);
  bore(gold,.05,.061,.0215);
  bore(ink,.088,.151,.028);
  bore(ebony,.148,.592,.024);
  for(const v of [.087,.149,.337,.581])bore(silver,v-.004,v+.004,.029);
  bore(ink,.637,.582,.037,true);bore(ebony,.696,.633,.056,true);
  bore('#0e0e1b',.696,.698,.05);
  a.hoop(silver,0,0,.695,.053);
  for(const side of [-1,1]){
    const x=side*.024;
    a.rod(steel,[x,.011,.184],[x,.011,.543],.0036);
    for(const z of [.184,.317,.361,.543])a.bead(silver,x,.011,z,.005);
  }
  for(const [i,z] of [.21,.253,.296,.382,.425,.468,.51,.545].entries()){
    const side=i<3?1:-1;
    a.rod(silver,[side*.024,.011,z],[0,.027,z],.0034);
    a.rod(silver,[0,.023,z],[0,.031,z],.011);
    if(i<6)a.rod(ebony,[0,.031,z],[0,.032,z],.006);
  }
  const instrument=a.mesh(h.activity.gear);
  instrument.name='Clarinet';
  h.activity.reed=instrument;
  return t=>{
    const breath=Math.sin(t*2.12),angle=.76+.018*breath+.24*h.activity.lower;
    instrument.rotation.x=angle;
    h.head.rotation.set(.115,0,-.017*breath);
  };
}
function snare(h){
  uniform(h);
  const a=miniature();
  a.rod(blue,[0,.012,.325],[0,.21,.325],.21);
  for(const y of [.012,.21])a.rod(gold,[0,y-.016,.325],[0,y+.016,.325],.216);
  a.rod(cream,[0,.224,.325],[0,.23,.325],.202);
  for(let i=0;i<10;i++){
    const x=.21*Math.cos(i*.6283),z=.325+.21*Math.sin(i*.6283);
    a.rod(cream,[x,.02,z],[x,.21,z],.009);
  }
  a.mesh(h.activity.gear);
  return [-1,1].map(side=>{
    const b=miniature();
    b.rod('#e4ac67',[0,0,0],[-side*.17,0,.23],.012);
    const stick=b.mesh(h.activity.gear);stick.position.set(side*.23,.29,.163);return stick;
  });
}
function laptop(h){
  const a=miniature();
  a.box('#63687a',0,.108,.312,.426,.024,.25);
  a.box('#303649',0,.124,.3,.372,.01,.16);
  a.box('#4e566b',0,.235,.452,.426,.26,.022,.16);
  a.box('#7ed7d6',0,.236,.438,.39,.222,.006,.16);
  for(let i=0;i<6;i++)a.box('#1d4a5d',-.055+i%3*.025,.311-i*.028,.446-i*.0046,.21-i%2*.08,.011,.008,.16);
  a.bead(gold,0,.23,.468,.044,.049,.012);
  a.mesh(h.activity.gear);
  const stink=miniature();
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    const u=.24+i*.095,v=.42+i%2*.085;
    stink.rod('#98b556',[u+.024*Math.sin(j*2),v+j*.051,.015],[u+.024*Math.sin((j+1)*2),v+(j+1)*.051,.015],.012);
  }
  return stink.mesh(h.activity.gear);
}
function angler(h){
  const a=miniature();
  a.rod('#67413c',[-.18,.025,.22],[-.18,.25,.55],.027);
  a.rod('#d49049',[-.18,.25,.55],[-.18,.98,2.2],.02,true);
  a.rod('#d49049',[-.18,.98,2.2],[-.18,1.08,2.86],.012,true);
  a.hoop(gold,-.18,.1,.41,.062,0,Math.PI/2);
  const pole=a.mesh(h.root);h.activity.rod=pole;pole.position.y=.86;
  const b=miniature();
  b.rod(cream,[0,0,0],[0,-1,0],.006);
  const thread=b.mesh(h.root);
  const snack=new T.Group();h.root.add(snack);
  const dough=new T.Mesh(new T.TorusGeometry(.114,.053,8,18),new T.MeshLambertMaterial({color:'#cb7733'}));
  snack.add(dough);
  const icing=new T.Mesh(new T.TorusGeometry(.114,.055,7,18,Math.PI*1.22),new T.MeshLambertMaterial({color:'#ff87ae'}));
  icing.position.z=.008;snack.add(icing);
  const sugar=miniature();
  for(let i=0;i<14;i++)sugar.box([gold,cream,'#47e6cd'][i%3],.115*Math.cos(i*.25),.115*Math.sin(i*.25),.061,.025,.009,.009,0,0,i*2);
  sugar.mesh(snack);
  return t=>{
    const lift=T.MathUtils.smoothstep(Math.sin(t*.85),-.28,.8);
    const angle=pole.rotation.x=-.31*lift+.017*Math.sin(t*4);
    const y=.86+1.08*Math.cos(angle)-2.86*Math.sin(angle);
    const z=1.08*Math.sin(angle)+2.86*Math.cos(angle);
    thread.position.set(-.18,y,z);
    // Ludwig's pool sits .252 m above the plaza. Keep the pink icing
    // afloat at rest and preserve the original peak when the line lifts.
    const length=thread.scale.y=y-.39-1.27*lift;
    snack.position.set(-.18,y-length,z);
    snack.rotation.set(.8-lift,.58*Math.sin(t*1.9),t*.8);
  };
}
export function poseStudent(h,role,t){
  if(!h.torso)return;
  if(!h.campusKit){
    h.campusKit={};
    if(role==='fishing')h.campusKit.reel=angler(h);
    if(role==='study')h.campusKit.cloud=laptop(h);
    if(role==='snare')h.campusKit.sticks=snare(h);
    if(role==='clarinet')h.campusKit.play=clarinet(h);
    if(role==='tuba'||role==='trumpet')brass(h,role==='tuba');
  }
  const {sticks,reel,cloud,play}=h.campusKit;
  if(play){play(t);return}
  if(role==='run'||role==='walk')return;
  if(role==='dance'){
    const beat=t*5.4,step=Math.sin(beat),sway=Math.cos(beat*.5);
    h.torso.rotation.set(.06,.32*step,.19*sway);
    h.head.rotation.z=-.16*sway;
    h.body.position.y=h.hipY-.09*Math.abs(step);
    h.legL.rotation.x=-.14-.48*Math.max(step,0);
    h.legR.rotation.x=-.14-.48*Math.max(-step,0);
    h.shinL.rotation.x=.26+.44*Math.max(step,0);
    h.shinR.rotation.x=.26+.44*Math.max(-step,0);
    return;
  }
  if(role==='balance'){
    const sway=Math.sin(t*2.7)*.12+.055*Math.sin(t*5.4);
    h.torso.rotation.z=-sway;h.head.rotation.x=.24;
    // Draw both feet towards the narrow strap while transferring weight.
    h.legL.rotation.z=-.134;h.legR.rotation.z=.134;
    return;
  }
  if(sticks){
    for(let i=0;i<2;i++)sticks[i].rotation.x=.1+(i?1:-1)*.31*Math.sin(t*6.28);
  }else if(reel){
    reel(t);h.head.rotation.x=.23;
  }else if(cloud){
    h.head.rotation.x=.48+.08*Math.sin(t*2);
    cloud.position.y=.062*Math.sin(t*2.4);
    cloud.rotation.z=.076*Math.cos(t*2.4);
  }
}
