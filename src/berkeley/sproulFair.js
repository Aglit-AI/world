import * as T from 'three';
import {G} from '../core.js';
import {box,createStore} from '../climb/solids.js';
import {miniature} from './miniatures.js';

// East edge of the surveyed walk from Sather Gate to Ludwig's Fountain.
// Face the tables across the walk and leave the centre free for pedestrians.
const yaw=Math.atan2(-29.9,5.3),c=Math.cos(yaw),s=Math.sin(yaw);
const X=-136,Z=247.1;
const site=(u,v)=>[X+c*u+s*v,Z-s*u+c*v];
const clubs=[
  ['Dance Club','OPEN REHEARSAL','#653c95','#ffbdce','Jin','short','M',
    'Come try the last eight counts!','We’re warming up here on Sproul. When it gets crowded we take the steps down to Lower Sproul and find Florian.'],
  ['Taishoken Club','NOODLE NIGHT','#a33835','#ffda76','Suki','bun','F',
    'Hungry? Grab a noodle night flyer!','We meet here between Sather Gate and the fountain. My first time I poured all the dipping broth over my noodles. I’m still hearing about it.'],
  ['Sketch Club','CAMPUS SKETCH WALK','#15687c','#adeadc','Eli','messy','M',
    'Want to borrow a pencil?','Try drawing Sproul Hall without looking at the page. My last attempt had nine doors and no stairs.'],
  ['Outdoor Club','WEEKEND HIKES','#276445','#ffcc7c','Wren','braid','G',
    'Walk with us this weekend!','We gather by Ludwig’s Fountain before we head uphill. It’s a good place to fill up your sketchbook, too.']
];
const table=i=>(i-1.5)*3.6;
const cream='#fff2cf',ink='#1c2b46';

// One atlas for the cloth signs, front panels and paper handouts. All of the
// printed faces share a single mesh, even the copies in the little stacks.
function printShop(){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=256*clubs.length;
  const ctx=canvas.getContext('2d'),vertices=[],uv=[];
  clubs.forEach(([name,tag,base,accent],i)=>{
    ctx.save();ctx.translate(0,i*256);
    ctx.fillStyle=base;ctx.fillRect(0,0,1024,256);
    ctx.strokeStyle=cream;ctx.lineWidth=4;ctx.strokeRect(14,14,996,228);
    ctx.fillStyle=accent;ctx.beginPath();ctx.arc(134,128,93,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=base;ctx.fillStyle=base;ctx.lineWidth=11;ctx.lineCap='round';ctx.lineJoin='round';
    const line=(...p)=>{ctx.beginPath();for(let j=0;j<p.length;j+=2)ctx.lineTo(p[j],p[j+1]);ctx.stroke()};
    const dot=(x,y,r)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()};
    if(i===0){
      line(109,166,109,95,175,79,175,149);line(109,111,175,95);
      dot(96,168,18);dot(162,151,18);
    }else if(i===1){
      ctx.beginPath();ctx.arc(134,125,60,0,Math.PI);ctx.fill();
      line(75,123,193,123);line(117,183,151,183);
      line(132,124,165,63);line(150,124,191,78);line(95,104,101,91,96,78);
    }else if(i===2){
      ctx.translate(134,128);ctx.rotate(.68);ctx.fillRect(-19,-62,38,89);
      line(-14,44,0,66,14,44);ctx.resetTransform();ctx.translate(0,i*256);
    }else{
      line(67,166,113,95,158,166,67,166);line(143,139,169,103,201,166,155,166);dot(155,76,15);
    }
    ctx.fillStyle=cream;ctx.font='bold 100px Georgia, serif';ctx.fillText(name,250,132,720);
    ctx.fillStyle=accent;ctx.font='bold 44px sans-serif';ctx.fillText(tag,254,203,680);
    ctx.restore();
  });
  function face(i,x,y,z,w,h,flat=false){
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
      vertices.push(x+(u-.5)*w,y+(flat?0:(v-.5)*h),z-(flat?(v-.5)*h:0));
      uv.push(.003+.994*u,1-(i+.99-.98*v)/clubs.length);
    }
  }
  function finish(group){
    const g=new T.BufferGeometry(),map=new T.CanvasTexture(canvas);
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    group.add(new T.Mesh(g,new T.MeshBasicMaterial({map,toneMapped:false})));
  }
  return {face,finish};
}

function build(root,ground,origin,store){
  const group=new T.Group(),props=miniature(),press=printShop();
  group.name='Sproul Plaza student tables';group.position.set(X,0,Z);group.rotation.y=yaw;
  const floor=(u,v)=>ground(...site(u,v));
  for(let i=0;i<clubs.length;i++){
    const [,,color,trim]=clubs[i],x=table(i),y=floor(x,0);
    const [px,pz]=site(x,0);
    store.add(box(origin.x+px,origin.z+pz,1.13,.4,yaw,origin.y+y-.18,origin.y+y+.79,'thing'));
    // The tabletop stays level. Each foot and signpost meets the slope.
    for(const j of [-1,1]){
      for(const k of [-1,1]){
        const u=x+j*.99,v=k*.31;
        props.rod(ink,[u,floor(u,v)-.03,v],[u,.76+y,-v],.029);
      }
      const u=x+j*1.15;
      props.rod(ink,[u,floor(u,-.4)-.03,-.4],[u,y+2.61,-.4],.034);
      props.bead(trim,u,y+2.65,-.4,.065);
    }
    props.box(color,x,y+.75,0,2.28,.08,.82);
    props.box(color,x,y+.47,.4,2.28,.53,.035);
    props.box(trim,x,y+.23,.4,2.29,.047,.043);
    props.box(trim,x,y+2.33,-.4,2.34,.62,.04);
    press.face(i,x,y+2.33,-.376,2.3,.575);
    press.face(i,x,y+.49,.421,1.52,.38);
    for(let j=0;j<3;j++){
      const u=x-.08+j*.29,v=.16-.06*(j%2),h=.014+j*.012;
      props.box(cream,u,y+.79+h/2,v,.22,h,.28);
      press.face(i,u,y+.793+h,v-.08,.21,.055,true);
      for(let k=0;k<3;k++)props.box(color,u,y+.792+h,v+k*.028,.15-.018*k,.003,.012);
    }
    // Pencil cup and colour-coded signup clipboard.
    props.rod(trim,[x+.88,y+.79,-.19],[x+.88,y+.95,-.19],.071);
    for(let j=-1;j<=1;j++)props.rod(j?ink:cream,[x+.88,y+.9,-.19],[x+.88+j*.08,y+1.07+j*.02,-.17],.009);
    props.box(ink,x+.86,y+.801,.16,.25,.016,.33);
    props.box(cream,x+.86,y+.813,.16,.225,.01,.31);
    props.box(trim,x+.86,y+.824,.021,.113,.014,.052);
    const u=x-.69;
    if(i===0){
      props.box(ink,u,y+.98,0,.52,.38,.22);
      for(const j of [-1,1])props.hoop(trim,u+j*.124,y+.97,.115,.084);
      props.box(trim,u,y+1.22,0,.28,.027,.035);
      for(const j of [-1,1])props.box(trim,u+j*.13,y+1.19,0,.02,.065,.035);
    }else if(i===1){
      props.rod(cream,[u,y+.96,0],[u,y+.79,0],.216,true);
      props.hoop(color,u,y+.96,0,.201,Math.PI/2);
      for(let j=0;j<4;j++)props.hoop(trim,u,y+.965,.035*j-.052,.115,Math.PI/2);
      for(const j of [-1,1])props.rod(ink,[u,y+.94,0],[u-.22+j*.04,y+1.28,.05],.011);
    }else if(i===2){
      props.box('#ac6738',u,y+1.04,0,.57,.5,.042);
      props.box(cream,u,y+1.04,.025,.53,.46,.015);
      props.box(ink,u,y+1.01,.037,.084,.29,.01);
      props.bead(trim,u,y+1.187,.048,.062,.076,.015);
      for(const j of [-1,1])props.bead(color,u+j*.13,y+.94,.04,.11,.08,.015);
    }else{
      for(const j of [-1,1]){
        const a=u+j*.13;
        props.rod(ink,[a,y+.79,.02],[a,y+.96,.02],.031);
        for(let k=0;k<3;k++)props.rod(k===2?trim:color,[a,y+.87+.105*k,.02],[a,y+1.04+.105*k,.02],.137-k*.033,true);
      }
    }
  }
  props.mesh(group);press.finish(group);root.add(group);
  return group;
}

export function sproulFair(root,ground,origin,student,stops,searchable){
  const name='Club fair · Sproul Plaza',store=createStore();
  stops.push([name,...site(0,8),X,Z]);
  searchable.push([name,X,Z,true]);
  clubs.forEach(([title,,top,,who,style,base,greeting,line],i)=>{
    const u=table(i),label=title+' · Sproul Plaza';
    stops.push([label,...site(u,4.2),...site(u,0)]);
    searchable.push([label,...site(u,0),false]);
    student(who,title,'meet',...site(u,-.74),yaw,top,style,i===2?['glasses']:[],[greeting,line],i*1.8,
      {base,key:'sproul',host:true});
  });
  for(const [u,who,style,base,top,height,line] of [
    [-8,'Emi','ponytail','F','#bc4977',1.65,'We start on the left foot. See that purple sign? Just follow my shoulders.'],
    [-9.8,'Leon','curly','M','#345fbd',1.8,'The plaza makes a great dance floor. Can you keep up for eight counts?']
  ])student(who,'Dance Club','dance',...site(u,.44),yaw,top,style,[],[line],0,{base,height,key:'sproul'});

  // Visitors stop to read one board, then return down the outer aisle.
  // Time is in metres travelled, so the normal student stride stays in sync.
  for(const [i,who,style,base,line] of [
    [0,'Joey','messy','M','I came to watch the dancers. Now I’m counting steps on the way to class.'],
    [1,'Rae','braid','G','The Taishoken table had me at noodles. I’m bringing my whole study group.'],
    [2,'Neve','bun','F','I’m going to sketch the dancers before the sun sets behind the student center.']
  ]){
    function route(out,d){
      const dest=table(i),t=(d%40+40)%40;
      const u=t<8+dest?t-8:t<12+dest?dest:t<20?t-12:t<22?8:t<38?30-t:-8;
      const v=t<20?1.38:t<22?1.38+t-20:t<38?3.38:3.38-(t-38);
      out.x=X+c*u+s*v;out.z=Z-s*u+c*v;
      out.browsing=t>=8+dest&&t<12+dest;
      out.yaw=yaw+(out.browsing||t>=38?Math.PI:t<20?Math.PI/2:t<22?0:-Math.PI/2);
    }
    student(who,'Club fair visitor','walk',...site(table(i),1.4),yaw+Math.PI,['#397f72','#db793b','#3a5090'][i],style,
      [i===1?'satchel':'backpack'],[line],-i*11-3,{route,base,key:'sproul'});
  }
  let group;
  return {
    follow(x,z){
      const near=(x-X)**2+(z-Z)**2<82**2;
      if(near&&!group)group=build(root,ground,origin,store);
      if(group)group.visible=near;
    },
    activate(){G.sys.climb.addSource(store)},
    deactivate(){
      const sources=G.sys.climb.solids.sources,i=sources.indexOf(store);
      if(i>=0)sources.splice(i,1);
    }
  };
}
