import * as T from 'three';
import {isPremium} from './catalog.js';
import {part} from '../rendering/toon.js';
import {sweep} from './wear.js';
import {batch,cream,ink} from './sculpt.js';

const eyesPaint=new T.MeshBasicMaterial({vertexColors:true});
const cheek=y=>1-.115*y+.09*Math.exp(-((y+.16)**2)/.022);
const depth=y=>.5-.04*y;
function front(x,y){
  return depth(y)*Math.sqrt(Math.max(0,1-(x/(.55*cheek(y)))**2-(y/.47)**2));
}

// The wireframe and paint use the same cheek profile, including in side view.
export function headShape(style,cat){
  const g=part(new T.SphereGeometry(1,96,72),style.body,{sx:.55,sy:.47,sz:1});
  const {position:p,color:c}=g.attributes,base=new T.Color(style.body),tint=new T.Color(),bib=new T.Color(cream);
  for(let i=0;i<p.count;i++){
    const y=p.getY(i),x=p.getX(i)*cheek(y),z=p.getZ(i)*depth(y);
    p.setXYZ(i,x,y,z);
    const chin=y+.23-.08*Math.cos(x*6)*Math.max(0,z*2);
    tint.copy(base);
    if(cat)tint.lerp(bib,1-T.MathUtils.smoothstep(chin,-.018,.018));
    if(y>.19&&style.hat!=='none')tint.multiplyScalar(1-.32*Math.min(1,(y-.19)*6));
    c.setXYZ(i,tint.r,tint.g,tint.b);
  }
  g.computeVertexNormals();
  return g;
}

// Concentric rings give the painted shapes enough depth resolution to hug a curved face.
function spot(color,x,y,w,h,lift=.005,angle=0){
  const g=part(new T.RingGeometry(0,1,36,6),color,{x,y,sx:w,sy:h,rz:angle});
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setZ(i,front(p.getX(i),p.getY(i))+lift);
  return g;
}
function stroke(color,points,lift=.012){
  return sweep(points.map(([x,y,r])=>[x,y,front(x,y)+lift,r]),color,{steps:16,sides:8});
}
export function expression(head,id,style){
  const duck=id==='cat_horse',cat=id==='dolphin_cat',hare=id==='moon_hare';
  const eyes=[],marks=[];
  const bear=id==='galactic_bear',buffalo=id==='winged_buffalo';
  const iris=bear?'#484d9b':cat?'#137b9c':duck?'#865134':hare?'#664685':'#964033';
  const light=bear?'#78e6fb':cat?'#71f2ee':duck?'#ffc759':hare?'#b79dff':'#ff9754';
  for(const s of [-1,1]){
    const x=s*(cat?.225:.216),y=cat?.003:.018;
    const eye=(color,dx,dy,w,h,z)=>spot(color,x+dx,y+dy,w,h,z,-s*.08);
    eyes.push(eye(ink,0,0,.086,.112,.006),
      eye(iris,0,-.014,.072,.088,.009),
      eye(light,0,-.058,.055,.035,.012),
      eye('#281932',0,.021,.059,.082,.015),
      eye('#fffefa',-.028,.055,.030,.032,.019),
      eye('#fffcdf',.038,-.037,.012,.013,.021),
      eye('#fffaeb',.003,-.077,.015,.005,.022),
      stroke(ink,[[x-s*.078,y+.053,.002],[x-s*.016,y+.107,.012],[x+s*.056,y+.086,.014],[x+s*.106,y+.061,.001]],.016));
    marks.push(stroke(duck?'#905831':'#603744',[[x-s*.053,y+.156,.001],[x,y+.178,.012],[x+s*.053,y+.167,.001]]),
      spot('#fa8d82',s*.345,-.104,.08,.036));
    for(let j=-1;j<=1;j++){
      const a=s*.345+j*.032;
      marks.push(stroke('#ffd0a6',[[a-.008,-.114,.005],[a+.008,-.093,.004]]));
    }
    // Follow the cheek curve with paint so the markings never float in profile.
    if(cat){
      for(const [u,v,r] of [[.365,.12,.026],[.409,.077,.016],[.361,.056,.011]])
        marks.push(spot(cream,s*u,v,r,r*.91));
      for(const j of [0,1])marks.push(spot(style.trim,s*(.441-j*.03),.168+j*.068,.058,.017,.007,s*.64));
    }else if(duck||buffalo||bear){
      const shade=duck?'#fff4ce':bear?'#ffcd89':'#ffc287';
      for(const [u,v,r] of [[.34,-.034,.015],[.393,-.059,.012],[.38,-.012,.009]])
        marks.push(spot(shade,s*u,v,r,r));
    }
    if(cat||isPremium(id)){
      if(cat)for(const k of [-1,1])marks.push(sweep([[s*.322,-.158,.389,.006],[s*.465,-.152+k*.034,.346,.009],[s*.643,-.14+k*.087,.307,.001]],ink,{steps:22,sides:8}));
      marks.push(stroke(ink,[[0,-.106,.009],[s*.049,-.142,.009],[s*.097,-.117,.002]],.025));
    }
  }
  if(duck){
    marks.push(spot(cream,0,.227,.059,.121));
    for(const s of [-1,1])marks.push(spot(cream,s*.059,.258,.038,.048,.006));
  }
  if(cat){
    for(let j=-1;j<=1;j++)marks.push(spot(style.trim,j*.098,.316+.023*Math.abs(j),.031,.105,.007,j*.21));
  }
  if(cat||isPremium(id)){
    marks.push(spot('#9c3946',0,-.085,.042,.028,.018),spot('#ffb89a',-.01,-.076,.015,.008,.024));
  }
  batch(head,marks,0);
  return batch(head,eyes,0,eyesPaint);
}
