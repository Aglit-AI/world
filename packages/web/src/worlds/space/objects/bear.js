import {dress} from '../../../pets/plush.js';
import {outfit} from '../../../pets/outfits.js';
import {expression,headShape} from '../../../pets/expression.js';
import {batch,oval,loft,cream,ink} from '../../../pets/sculpt.js';
import {part} from '../../../rendering/toon.js';
import {sweep} from '../../../pets/wear.js';
import {exhaustJet} from '../flight/exhaust.js';
import * as T from 'three';

const gold='#ffbd4c',navy='#293957',sides=[-1,1];
function ring(color,x,y,z,radius,width,ry=0,rx=0){
  return part(new T.TorusGeometry(radius,width,16,72),color,{x,y,z,ry,rx});
}
function star(color,x,y,z,r){
  const shape=new T.Shape();
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,l=i%2?r*.36:r;
    shape[i?'lineTo':'moveTo'](l*Math.sin(a),l*Math.cos(a));
  }
  shape.closePath();
  return part(new T.ShapeGeometry(shape),color,{x,y,z});
}

function galacticBear(style){
  const bear=new T.Group(),head=new T.Group(),wings=[];
  bear.add(head);head.position.y=.262;head.scale.setScalar(.578);
  const {body:fur,trim:suit}=style;
  const face=[headShape(style,false),oval(cream,0,-.148,.446,.209,.139,.065),
    oval(ink,0,-.085,.507,.077,.048,.032),oval('#fffada',-.022,-.068,.536,.023,.009,.005)];
  const uniform=[
    loft([[0,-.434,0,0,0],[0,-.406,0,.195,.17],[0,-.325,0,.24,.206],
      [0,-.12,0,.248,.214],[0,-.04,0,.236,.207],[0,.018,0,0,0]],suit),
    ring(gold,0,-.014,0,.266,.033,0,Math.PI/2),
    ring(navy,0,-.056,0,.249,.024,0,Math.PI/2),
    ring(cream,0,-.318,0,.228,.024,0,Math.PI/2),
    oval(navy,0,-.179,.197,.106,.102,.028),
    ring(gold,0,-.179,.221,.076,.009),star(cream,0,-.179,.231,.057)];
  for(const s of sides){
    face.push(oval(fur,s*.411,.316,0,.193,.19,.158),
      oval('#7c403c',s*.428,.329,.079,.134,.129,.092),
      oval('#ffaf83',s*.422,.328,.112,.11,.104,.068),
      sweep([[0,-.132,.512,.011],[s*.052,-.176,.516,.012],[s*.104,-.143,.502,.003]],ink),
      oval(navy,s*.573,-.037,0,.101,.211,.209),
      oval(suit,s*.63,-.037,0,.086,.17,.164),
      ring(gold,s*.699,-.037,0,.092,.014,s*Math.PI/2),
      oval(cream,s*.715,-.037,0,.017,.058,.058));
    // Headset enamel, inner ear curl and a star-shaped tuning dial.
    face.push(star(navy,0,0,0,.043).rotateY(s*Math.PI/2).translate(s*.734,-.037,0),
      sweep([[s*.373,.359,.157,.014],[s*.427,.396,.166,.023],[s*.484,.361,.159,.003]],cream));
    uniform.push(oval(navy,s*.152,-.406,.064,.117,.107,.147),
      oval(suit,.268*s,-.16,.04,.103,.185,.117,.54*s),
      oval(cream,.314*s,-.225,.075,.103,.059,.116,.54*s),
      oval(gold,.327*s,-.279,.102,.091,.096,.096),
      oval(gold,.288*s,-.251,.169,.045));
    const wing=new T.Group();bear.add(wing);wings.push(wing);
    wing.position.set(s*.19,-.085,-.146);
    const feathers=[];
    for(let i=0;i<4;i++){
      const a=.764-i*.397,l=.73-i*.063;
      const x=s*l*Math.cos(a),y=l*Math.sin(a);
      feathers.push(sweep([[0,0,0,.036],[x*.456,y*.38,.019*i,.097],
        [x*.779,y*.674,.023*i,.078],[x,y+.075,.028*i,.002]],
        k=>k>.8?cream:[navy,suit,'#ffad46','#eb6549'][i],{steps:32,sides:18,squash:.59}));
    }
    batch(wing,feathers,.005);
  }
  if(style.hat==='none'){
    for(const s of sides)face.push(sweep([[s*.19,.34,.129,.062],[s*.123,.459,.191,.076],
      [s*.045,.423,.278,.052],[-s*.027,.34,.371,.002]],fur));
  }
  batch(bear,uniform,.005);batch(head,face,.01);
  const eyes=expression(head,'galactic_bear',style);
  dress(head,style,.505,-.478,1.21);
  // Clear at the centre, sky blue at the rim so the eyes remain legible.
  const visor=new T.Mesh(new T.SphereGeometry(.708,80,52),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying float edge;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        edge=1.-max(0.,dot(normalize(normalMatrix*normal),normalize(-mv.xyz)));
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`varying float edge;
      void main(){
        gl_FragColor=vec4(.48,.91,1.,.035+.79*pow(edge,3.));
        #include <colorspace_fragment>
      }`
  }));
  head.add(visor);
  batch(head,[oval('#ffffff',-.296,.419,.484,.033,.117,.023,-.53,-.52,-.58),
    oval('#fffefa',-.183,.534,.433,.028)],0);
  bear.userData.animate=time=>{
    wings.forEach((w,i)=>w.rotation.y=sides[i]*(.34+Math.sin(time*6)*.46));
    head.rotation.x=.053*Math.sin(time*2.1-.7);
    head.rotation.z=.09*Math.sin(time*1.5);head.rotation.y=.18*Math.sin(time*.9);
    eyes.scale.y=Math.min(1,.08+Math.abs(time%4-3.85)*12);
    eyes.position.z=.024*(1-eyes.scale.y);
  };
  return bear;
}

// +Z is forward. Keep the existing saddle and nozzle hardpoints.
export function bearRocket(raw){
  const style=outfit('galactic_bear',raw);
  const root=new T.Group(),pilot=galacticBear(style);
  root.add(pilot);pilot.position.set(0,1.18,.585);
  const {hull,bands,fins}=style;
  const pieces=[];
  function shell(color,profile){
    const points=profile.map(([z,r])=>new T.Vector2(r,z));
    pieces.push(part(new T.LatheGeometry(points,88),color,{y:.55,rx:Math.PI/2}));
  }
  shell(hull,[[-.942,0],[-.91,.235],[-.83,.298],[-.64,.342],[-.43,.371],
    [-.12,.386],[.28,.39],[.55,.379],[.76,.358],[.938,.314],[1.02,.28],[1.03,0]]);
  shell(bands,[[.752,.345],[.771,.36],[.875,.341],[.981,.311],[1.081,.272],[1.12,.23]]);
  shell(fins,[[1.057,.266],[1.092,.269],[1.197,.229],[1.301,.174],[1.382,.119],[1.436,.067],[1.458,.028],[1.461,0]]);
  shell(bands,[[-.914,.203],[-.899,.251],[-.827,.307],[-.704,.34],[-.664,.333]]);
  shell(navy,[[-1.17,0],[-1.224,.172],[-1.168,.234],[-1.03,.198],[-.933,.229],[-.864,.257]]);
  pieces.push(ring(gold,0,.55,.767,.355,.018),ring(gold,0,.55,1.078,.271,.017),
    ring(gold,0,.55,-.707,.335,.016),ring(gold,0,.55,-1.189,.224,.026),
    oval(navy,0,.901,-.146,.255,.049,.374),
    ring(navy,0,.905,.553,.258,.037,0,Math.PI/2));
  for(const s of sides){
    const fin=loft([[0,0,0,0,0],[0,.075,0,.069,.273],[0,.234,-.052,.083,.24],
      [0,.383,-.182,.058,.172],[0,.518,-.319,.029,.09],[0,.591,-.456,0,0]],
      k=>k>.83?cream:k>.72?gold:fins,44,7);
    fin.rotateZ(-s*1.36).translate(s*.245,.493,-.672);pieces.push(fin);
    for(const [z,x,r] of [[-.377,.373,.071],[-.097,.386,.088],[.199,.39,.071]]){
      pieces.push(ring(navy,s*x,.56,z,r+.008,.017,s*Math.PI/2),
        ring(gold,s*(x+.009),.56,z,r,.012,s*Math.PI/2),
        oval('#33638c',s*x,.56,z,.019,r,r),
        oval('#b4fcff',s*(x+.018),.58,z+.021,.006,.014,.023,0,0,.66));
    }
    // Enamel comet trails wrap along the hull below the portholes.
    for(const [h,color] of [[.438,bands],[.395,gold]]){
      pieces.push(sweep([[s*.289,h-.035,-.718,.002],[s*.358,h,-.395,.016],
        [s*.373,h,.075,.02],[s*.373,h+.024,.31,.015],[s*.357,.544,.548,.002]],
        color,{steps:36,sides:8}));
    }
    for(const [x,y,z,r] of [[.385,.551,.511,.109],[.356,.682,.383,.04],[.36,.477,.625,.031]]){
      pieces.push(star(gold,0,0,0,r).rotateY(s*Math.PI/2).translate(s*x,y,z));
    }
  }
  pieces.push(ring(gold,0,.55,-1.204,.172,.009),
    oval('#59e4ff',0,.55,-1.193,.115,.115,.028));
  batch(root,pieces,.006);
  const flame=exhaustJet([[0,0,.215,1.36]]);
  flame.position.set(0,.55,-1.24);flame.rotation.x=Math.PI/2;root.add(flame);
  root.userData.animate=(time,thrust=0)=>{
    pilot.userData.animate(time);
    flame.userData.burn(thrust,time);
  };
  root.userData.animate(0);
  return root;
}
