import {drawCentral} from './zhonghedian.js';
import {terraceStone} from './terraceStone.js';
import {taiheSightline,taihePaving} from './taihedian.js';
// Reviewed regional designs. Parts store dimensions and material choices in metres.
import {taiheBays,taiheBronzes,taiheFrieze} from '../timberHall.js';
import {opera} from './opera.js';
import * as T from 'three';
const tau=2*Math.PI,PI=Math.PI;
const ink=(value,f=1)=>new T.Color(value).multiplyScalar(f);
const tint=a=>new T.Color('rgb('+a.join(',')+')');
// Palace Museum 236465 · equatorial dial on the upper east terrace.
// The instrument follows true north, independently of the masonry axes.
export function taiheDial(p,deck,{T,emit,box},u=17.25,v=53.4){
  const {c,s}=p.taihe,hits=[]
  const stone='#d8d1c1',edge='#ece6d8',shadow='#aea799',patina='#534938'
  function block(x,z,w,d,a,b,color,hit=true){
    box(u+x,deck+(a+b)/2,v+z,w,b-a,d,color)
    if(hit)hits.push([x*c-z*s,x*s+z*c,w,d,a,b])
  }
  function course(w,a,b,t){block(0,0,w,w,a,b,t)}
  course(2.32,0,.18,shadow)
  course(2.24,.18,.24,edge)
  course(2.12,.24,.35,stone)
  course(1.98,.35,.43,shadow)
  course(2.04,.43,.49,edge)
  for(const i of [-1,1])for(const j of [-1,1]){
    const x=i*.76,z=j*.76
    block(x,z,.43,.43,.49,.58,shadow)
    block(x,z,.37,.37,.58,.64,edge)
    block(x,z,.31,.31,.64,1.04,stone)
    block(x,z,.38,.38,1.04,1.11,shadow)
    block(x,z,.45,.45,1.11,1.18,edge)
    for(const side of [-1,1]){
      block(x+.091*side,z+.158*j,.023,.018,.67,1.01,edge,false)
      block(x+.158*i,z+.091*side,.018,.023,.67,1.01,edge,false)
    }
  }
  course(2.06,1.18,1.27,stone)
  course(2.12,1.27,1.31,shadow)
  course(2.18,1.31,1.42,edge)
  course(1.48,1.42,1.51,stone)
  block(0,-.31,1.17,.82,1.51,1.63,shadow)
  block(0,-.38,.94,.56,1.63,1.78,stone)
  const tilt=(39.9158956-90)*PI/180
  function dial(g,t){
    emit(g.rotateX(tilt).rotateY(p.parts[0].b[4]),t,u,deck+2.36,v)
  }
  // A solid rim with two separately tessellated marble faces. Worn
  // bands follow the stone across the centre rather than a radial UV.
  dial(new T.CylinderGeometry(.81,.81,.15,96,1,true),'#c4bdad')
  for(const side of [-1,1]){
    const layers=[[],[],[],[],[]]
    function point(i,j){
      const a=tau*i/96,r=.81*j/22
      return [r*Math.cos(a),side*.075,r*Math.sin(a)]
    }
    for(let j=0;j<22;j++)for(let i=0;i<96;i++){
      const a=point(i,j),b=point(i+1,j),d=point(i,j+1),e=point(i+1,j+1)
      const grain=Math.sin(26*d[0]+9*d[2]+1.6*Math.sin(12*d[2]))+.48*Math.cos(73*d[0]-23*d[2])
      const band=layers[Math.round(2+1.28*grain)]
      if(j)band.push(...a,...(side>0?b:d),...(side>0?d:b))
      band.push(...b,...(side>0?e:d),...(side>0?d:e))
    }
    layers.forEach((verts,i)=>{
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
      dial(g,['#cfc8b6','#d6d0c0','#dbd5c6','#dfdacb','#e3dfd0'][i])
    })
    for(const r of [.596,.62,.786])
      dial(new T.TorusGeometry(r,.005,4,96).rotateX(PI/2).translate(0,side*.076,0),shadow)
    for(let i=0;i<96;i++){
      const major=i%8===0,len=major ? .18:i%4===0 ? .144:i%2===0 ? .093:.049
      dial(new T.BoxGeometry(major ? .018:.009,.007,len)
        .translate(0,side*.077,.782-len/2).rotateY(i*tau/96),major?patina:'#928777')
    }
    dial(new T.CylinderGeometry(.065,.065,.022,16).translate(0,side*.086,0),patina)
  }
  dial(new T.CylinderGeometry(.021,.021,2.18,16),patina)
  hits.push([0,0,1.62,1.2,1.78,3.07])
  p.taihe.dial={u,v,x:u*c-v*s,z:u*s+v*c,hits}
}

// Subtract the west threshold from the oval shell, plinth and fins before
// uploading the static mesh. Each input triangle has one face colour.
function cutOvalEntrance(v,c,q){
 const along=([x,y,z])=>(x-q.x)*q.nz-(z-q.z)*q.nx;
 const planes=[p=>along(p)-1.2,p=>-along(p)-1.2,p=>p[1]-q.y-2.76,
   p=>q.y-p[1],([x,y,z])=>-4-(x-q.x)*q.nx-(z-q.z)*q.nz];
 const input=v.slice(),colors=c.slice();
 v.length=0;c.length=0;
 for(let i=0;i<input.length;i+=9){
  let polygon=[input.slice(i,i+3),input.slice(i+3,i+6),input.slice(i+6,i+9)];
  for(const distance of planes){
   const outside=[],inside=[];
   for(let j=0;j<polygon.length;j++){
    const a=polygon[j],b=polygon[(j+1)%polygon.length],u=distance(a),w=distance(b);
    (u>0?outside:inside).push(a);
    if((u>0)!==(w>0)){
     const p=a.map((n,k)=>n+(b[k]-n)*u/(u-w));
     outside.push(p);inside.push(p);
    }
   }
   for(let j=2;j<outside.length;j++){
    v.push(...outside[0],...outside[j-1],...outside[j]);
    c.push(...colors.slice(i,i+9));
   }
   polygon=inside;
   if(polygon.length<3)break;
  }
 }
}
export function sculpt(p,coarse=false,bare=false){
 const root=new T.Group(), v=[],c=[],tmp=new T.Vector3(),col=new T.Color(),origin=new T.Group();
 let frame=origin;
 function emit(g,paint,x=0,y=0,z=0,a=0,b=0,r=0){
  const pm=new T.Matrix4().makeRotationFromEuler(new T.Euler(a,b,r,'YXZ')).setPosition(x,y,z);
  frame.updateMatrix();pm.premultiply(frame.matrix);
  col.set(paint);
  const pos=g.attributes.position;
  for(let j=0;j<(g.index?.count||pos.count);j++){
   tmp.fromBufferAttribute(pos,g.index?g.index.getX(j):j).applyMatrix4(pm);
   v.push(tmp.x,tmp.y,tmp.z);c.push(col.r,col.g,col.b)
  }
  g.dispose();
 }
 function box(x,y,z,w,h,d,t,angle=0){if(Math.min(w,h,d)>.001)emit(new T.BoxGeometry(w,h,d),t,x,y,z,0,angle)}
 function drum(x,z,lo,hi,r,u,t,n=20){if(hi>lo)emit(new T.CylinderGeometry(u,r,hi-lo,n),t,x,(lo+hi)/2,z)}
 function line(a,b,r,t){
  const d=new T.Vector3().subVectors(b,a),L=d.length();if(L<.0001)return;
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
  const g=new T.CylinderGeometry(r,r,L,coarse?4:6).applyQuaternion(q);
  emit(g,t,(a.x+b.x)*.5,(a.y+b.y)*.5,(a.z+b.z)*.5)
 }
 function prism(rings,lo,hi,t){
  if(hi-lo<.002)return;
  const draw=r=>r.map(([x,z])=>new T.Vector2(x,-z));
  const outline=new T.Shape(draw(rings[0]));outline.holes=rings.slice(1).map(a=>new T.Path(draw(a)));
  emit(new T.ExtrudeGeometry(outline,{depth:hi-lo,bevelEnabled:false}),t,0,lo,0,-PI/2)
 }
 function oriented(b){frame=new T.Group();frame.position.set(b[0],0,b[1]);frame.rotation.y=-b[4]}
 function sides(w,d,cb){
  const saved=frame;
  for(let i=0;i<4;i++){
   const a=i*PI/2,rad=(i%2?w:d)*.5;
   frame=new T.Group();frame.position.set(0,0,rad).applyAxisAngle(new T.Vector3(0,1,0),saved.rotation.y+a).add(saved.position);frame.rotation.y=saved.rotation.y+a;
   cb(i%2?d:w,i)
  }
  frame=saved;
 }
 const stone='#e5d2ae',cream='#ffe6bb',brass='#e6ad52',shade='#99765b',iron='#405057';
 function hall(b,bot,top,wall,temple){
  const [,,w,d]=b,h=top-bot;
  if(h<1.65)return;
  sides(w,d,(l,i)=>{
   const n=Math.max(1,Math.round(l/(temple?4.6:5.5))),gap=l/n;
   const col=temple?wall:stone;
   box(0,top-.25,0,l+.4,.43,.68,temple?'#2f564b':cream);
   if(coarse&&!temple)return;
   box(0,bot+.12,.11,l,.3,.53,temple?'#885037':shade);
   for(let j=0;j<n;j++){
    const x=(j+.5)*gap-l/2,ww=gap*.67;
    box(x,bot+h*.49,.052,ww,h*.68,.13,temple?'#3c3532':iron);
    if(temple){
     box(x,bot+h*.24,.17,ww,h*.24,.12,ink(wall,.78));
     if(!coarse)for(let a=-3;a<4;a++)box(x+a*ww/7,bot+h*.59,.16,.046,h*.5,.09,brass);
     if(!coarse)for(let k=0;k<3;k++)box(x,bot+h*(.38+k*.21),.15,ww,.089,.14,wall)
     if(!coarse)drum(x-gap*.5,.2,bot,top,.32,.26,wall,10);
     box(x-gap*.5,top-.58,.31,.92,.46,.85,'#47847c')
    }else{
     box(x,bot+h*.49,.14,.11,h*.68,.12,brass);
     box(x,bot+h*.49,.14,ww,.12,.14,brass);
     drum(x-gap*.5,.32,bot+.32,top-.38,.42,.33,col,10);
     box(x-gap*.5,top-.61,.35,1.05,.38,1.08,cream)
    }
   }
  })
 }
 function eaves(w,d,lo,hi,paint,gable,hollow,seat){
  const A=w/2,B=d/2,h=hi-lo;
  // The west/east skirt and long slopes share the same
  // upper wall. Carry its actual corners into the current roof frame.
  // The upper hip has a slightly different centre and yaw from the skirt.
  const core=seat?.core||(p.taihe&&p.parts[3].b);
  const bearing=seat?.bearing||(core&&(hollow?p.parts[1].b:core));
  const axis=new T.Vector3(0,1,0);
  function wallEdge(rect,q,t,y){
   const [x,z,width,depth,angle]=rect;
   const u=(q%2?depth:width)/2,v=(q%2?width:depth)/2;
   const point=new T.Vector3(t*u,y,v).applyAxisAngle(axis,q*PI/2-angle);
   point.x+=x-frame.position.x;
   point.z+=z-frame.position.z;
   return point.applyAxisAngle(axis,-frame.rotation.y);
  }
  const a=hollow?A*.79:Math.max(A-B*.85,gable?A*.67:0),b=hollow?B*.72:0;
  const bend=Math.min(h*.29,B*.136),sides=[[A,B,a,b],[B,A,b,a]];
  for(let q=0;q<4;q++){
   const [u,vv,U,V]=sides[q%2];
   function sample(s,r){
    const x=s*T.MathUtils.lerp(u,U,r);
    const z=T.MathUtils.lerp(vv,V,r),y=lo+h*(.5*r+.50*r*r)+bend*(s**6)*(1-r);
    if(core&&hollow){
     // Replace the generic 72% throat with the measured upper wall line.
     // Interpolate from the original drip edge, keeping the corner lift.
     const edge=new T.Vector3(s*u,y,vv).applyAxisAngle(axis,q*PI/2);
     return edge.lerp(wallEdge(core,q,s,y),r)
    }
    return new T.Vector3(x,y,z).applyAxisAngle(axis,q*PI/2)
   }
   const n=coarse?8:Math.min(96,Math.ceil(u*3.1)),k=coarse?3:6;
   const points=[];
   for(let i=0;i<n;i++)for(let j=0;j<k;j++){
    const a=2*i/n-1,b=a+2/n,l=j/k,r=(j+1)/k;
    const p=sample(a,l),q0=sample(b,l),e=sample(a,r),f=sample(b,r);
    points.push(...p.toArray(),...q0.toArray(),...e.toArray(),...q0.toArray(),...f.toArray(),...e.toArray())
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));emit(g,paint);
   if(bearing){
    // Close the overhang back to the head beam, never across the hall.
    // The existing rounded tile edge conceals the outer board joint.
    const underside=[];
    for(let i=0;i<n;i++){
     const l=2*i/n-1,r=2*(i+1)/n-1;
     const a=sample(l,0),b=sample(r,0);
     const c=wallEdge(bearing,q,l,lo-.075),d=wallEdge(bearing,q,r,lo-.075);
     const e=a.clone(),f=b.clone();
     e.y-=.24;f.y-=.24;
     for(const t of [a,e,b,b,e,f,e,c,f,f,c,d])underside.push(t.x,t.y,t.z)
    }
    const soffit=new T.BufferGeometry();
    soffit.setAttribute('position',new T.Float32BufferAttribute(underside,3));
    emit(soffit,'#693628');
   }
   for(let i=0;i<10;i++)line(sample(i*.2-1,0),sample(i*.2-.8,0),.21,ink(paint,.72));
   for(let j=0;j<k;j++)line(sample(-1,j/k),sample(-1,(j+1)/k),.22,ink(paint,1.3));
   if(!coarse)for(let i=1;i<n;i+=2)for(let j=0;j<4;j++)line(sample(i*2/n-1,j/4),sample(i*2/n-1,(j+1)/4),.068,ink(paint,1.28))
  }
  if(p.taihe&&!hollow){
   for(const sign of [-1,1]){
    const x=sign*a;
    drum(x,0,hi-.25,hi+.7,.52,.33,'#b97528',10);
    line(new T.Vector3(x,hi+.3,0),new T.Vector3(x+sign*.52,hi+1.27,0),.25,'#efae43');
   }
  }
  if(!hollow)line(new T.Vector3(-a-.38,hi,0),new T.Vector3(a+.38,hi,0),.32,ink(paint,1.19));
 }
 if(p.pavilion){
  const [x,z,w,d,yaw]=p.pavilion;
  oriented(p.pavilion);
  box(0,.24,0,w,1.12,d,'#b6ac9b');
  box(0,.84,0,w*.96,.29,d*.96,'#ded1b8');
  box(0,4.42,0,w*.88,7.02,d*.82,'#a04231');
  hall([0,0,w*.88,d*.82],.99,8.1,'#9a3825',true);
  eaves(w,d,7.9,11,'#cb842e',true,true);
  box(0,10.48,0,w*.79,2.88,d*.71,'#77382c');
  box(0,11.53,0,w*.81,.48,d*.74,'#387367');
  eaves(w*.85,d*.81,11.7,17.7,'#e69f3b',true,false);
  for(const s of [-1,1])for(let i=0;i<5;i++)box(0,.09+.18*i,s*(d/2+1.52-.37*i),w*.19,.18,.48,'#d4cabb');
  frame=origin
 }else if(p.kind==='parts'){
  if(!bare && p.parts.filter(q=>q.s==='dome'&&q.m==='copper').length>=3 && p.parts.some(q=>q.s==='gabled') && p.parts.some(q=>q.p&&q.m==='metal'&&!q.s))return opera(T,p,coarse);
  const temple=p.parts.some(v=>v.s==='hipped-and-gabled'||v.m==='roof_tiles');
  const stoneY=Math.max(0,...p.parts.filter(v=>v.m==='stone'&&!v.s).map(v=>v.y[1]));
  const paint=p.parts.find(v=>v.w)?.w||stone;
  const skins=p.parts.filter(v=>v.s==='skillion');
  const material=t=>t==='firebrick'?'#a53a26':t;
  const classic=!temple&&p.parts.some(v=>v.s==='dome'&&v.m==='copper')&&new Set(p.parts.map(v=>v.y[1])).size>2;
  // Thin recessed panels and arch stones share the building's existing draw call.
  // Only capitals and the most prominent shafts need complete solids.
  function arcade(L,lo,hi,grand){
   const H=hi-lo,n=Math.max(1,Math.round(L/(grand?5:6.3))),bay=L/n;
   const sill=lo+.345*H,cap=lo+.786*H,attic=lo+.903*H;
   const paint=new Map(),shadow='#705b4b',recess='#25323a',gilt='#d5a54f';
   function face(t,a,b,d,e){
    if(!paint.has(t))paint.set(t,[]);
    const data=paint.get(t);data.push(...a,...b,...d);if(e)data.push(...a,...d,...e)
   }
   function rect(x,w,y,Y,z,t){
    const a=x-w/2,b=x+w/2;
    face(t,[a,y,z],[b,y,z],[b,Y,z],[a,Y,z])
   }
   function lip(y,h,z,t){
    rect(0,L,y-h*.9,y,.037,shadow);
    rect(0,L,y,y+h,z,t);
    for(const Y of [y,y+h])face(Y===y?shade:cream,[-L/2,Y,0],[L/2,Y,0],[L/2,Y,z],[-L/2,Y,z])
   }
   const depth=grand?1.38:.89;
   lip(lo+.12,.48,.5,shade);lip(sill-.19,.62,depth,cream);lip(cap-.35,.62,depth,cream);
   rect(0,L,cap+.27,attic,.022,'#b99869');
   lip(attic-.45,.45,depth+.14,cream);
   lip(hi-.4,.42,.7,'#ebd7b4');
   if(!coarse||grand){
    lip(sill-.76,.2,depth*.76,stone);lip(cap+.55,.19,.63,gilt);
    lip(hi-1.05,.19,.58,shade)
   }
   for(let i=0;i<n;i++){
    const x=-L/2+bay*(i+.5),r=Math.min(.34*bay,.1*H),spring=sill-1.3-r;
    rect(x,2*r,lo+.62,spring,.055,recess);
    const cuts=coarse?5:10;
    const pt=(a,r,z)=>[x+Math.cos(a)*r,spring+Math.sin(a)*r,z];
    for(let k=0;k<cuts;k++){
     const a=PI*k/cuts,b=PI*(k+1)/cuts;
     face(recess,[x,spring,.055],pt(a,r,.055),pt(b,r,.055));
     if(!coarse||grand)face(k%2?cream:'#f1d9b5',pt(a,r,.21),pt(a,r+.4,.21),pt(b,r+.4,.21),pt(b,r,.21))
    }
    rect(x,.8*bay,sill+.43,cap-.35,.046,shadow);
    rect(x,.69*bay,sill+.61,cap-1,.068,iron);
    rect(x,.6*bay,sill+1,cap-1.54,.092,recess);
    rect(x,.57*bay,attic+.3,hi-1.13,.048,iron);
    if(!coarse||grand){
     rect(x,.145,lo+.62,spring,.16,brass);
     rect(x,.54*bay,spring-.23,spring,.17,shade);
     rect(x,.14,sill+1,cap-1.54,.14,gilt);
     rect(x,.6*bay,cap-3.1,cap-2.93,.147,brass);
     rect(x,.74*bay,sill+.48,sill+1.15,.83,stone);
     rect(x,.76*bay,sill+1.15,sill+1.38,.85,cream);
     rect(x,.48,spring+r-.1,spring+r+.62,.27,cream);
     rect(x,bay*.72,cap+1,attic-.85,.09,stone)
    }
    if(!coarse){
     for(let m=-2;m<=2;m++)rect(x+m*bay*.13,.19,attic-.52,attic-.26,depth+.18,cream);
     for(let m=-2;m<=2;m++)rect(x+m*bay*.115,.17,sill+.48,sill+1.15,.86,shade)
    }
   }
   for(let i=0;i<=n;i++){
    const x=bay*(i-n*.5);
    rect(x,.72,lo+.6,sill-.3,.17,'#ecdaba');
    const paired=grand&&i>0&&i<n;
    for(const u of paired?[x-.45,x+.45]:[x]){
     if(grand&&!coarse)drum(u,.71,sill+.86,cap-.87,.4,.326,'#f1dfc5',8);
     else{
      rect(u,.7,sill+.6,cap-.74,.54,stone);rect(u-.12,.25,sill+.6,cap-.74,.56,cream);
      face(shade,[u+.35,sill+.6,.54],[u+.35,sill+.6,0],[u+.35,cap-.74,0],[u+.35,cap-.74,.54])
     }
     rect(u,.92,cap-.94,cap-.33,depth-.12,cream);
     rect(u,.92,sill+.4,sill+.97,depth-.12,cream);
     if(!coarse&&grand)box(u,cap-.6,.72,.98,.3,1.08,brass)
    }
    if(grand&&i%2===0){
     box(x,hi+.27,.04,1.1,.59,1.26,stone);
     drum(x,.04,hi+.56,hi+1.52,.46,.14,gilt,6)
    }
   }
   for(const [t,data] of paint){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(data,3));emit(g,t)
   }
  }
  if(bare==='parts'){
   // Placement + tagged colour only. Roof surfaces are labelled, no guessed window grid.
   for(const item of p.parts){
    const [x,z,w,d,a]=item.b,[lo,hi]=item.y;
    const color=material(item.r||item.w||(item.m==='copper'?'#6d988c':'#c3b9a5'));
    if(item.p){frame=origin;prism([item.p],lo,hi,color)}
    else {oriented(item.b);box(0,(hi+lo)/2,0,w,hi-lo,d,color)}
   }
  }else if(bare){
   prism([p.footprint],0,Math.max(...p.parts.map(q=>q.y[1])),'#c7c1ac')
  }else{
   for(const v of p.parts){
    if(v.s==='skillion'&&skins.length===4)continue;
    // Each tagged assembly is drawn once in the common plinth frame.
    if(p.taihe&&(v.carving||v.central))continue;
    const [x,z,w,d,a]=v.b,[lo,top]=v.y,h=top-lo;
    const wall=material(v.w||((temple&&v.m!=='stone')?paint:stone)),roof=v.r||(v.m==='copper'?'#549688':'#687981');
    let rh=v.h??(v.s==='mansard'?h:0);
    if(v.m==='metal'&&!v.s)rh=0;
    const e=top-rh;
    oriented(v.b);
    if(p.seoul&&v.seoulStone&&v.roundShaft){drum(0,0,lo,top,w/2,w/2,wall,16);continue}
    if(v.taiheMember||v.seoulStone){
     box(0,(lo+top)/2,0,w,top-lo,d,wall);
     continue
    }
    const lower=temple&&Math.max(w,d)<3&&top>stoneY&&lo<stoneY?stoneY:lo;
    if(Math.max(w,d)<1){drum(0,0,lo,top,w*.54,w*.50,wall,10);continue}
    if(v.p){
     frame=origin;
     prism([v.p],lo,e,wall);if(!classic&&e>lo+.5){prism([v.p],e-.46,e-.09,shade);prism([v.p],e-.07,e+.06,cream)}
     if(classic&&e-lo>10){
      const ring=v.p.slice();
      if(T.ShapeUtils.area(ring.map(([x,y])=>new T.Vector2(x,y)))>0)ring.reverse();
      for(let i=0;i<ring.length;i++){
       const [x,z]=ring[i],[X,Z]=ring[(i+1)%ring.length],L=Math.hypot(X-x,Z-z);
       if(L<9)continue;
       oriented([(x+X)/2,(z+Z)/2,0,0,Math.atan2(Z-z,X-x)]);
       arcade(L,lo,e,v.m==='metal'&&L>18&&L<Math.max(w,d)*.65)
      }
     }else if(e-lo>10){
      for(let j=0;j<v.p.length;j++){
       const [x,z]=v.p[j],[X,Z]=v.p[(j+1)%v.p.length],L=Math.hypot(X-x,Z-z);
       if(L<9)continue;
       // The same rhythm adapts to both street and courtyard sides.
       const count=Math.max(1,Math.round(L/5)),a=-Math.atan2(Z-z,X-x);
       for(let i=0;i<count;i++){
        const t=(i+.5)/count,U=x+t*(X-x),V=z+t*(Z-z);
        for(let k=0;k<3;k++){
         const y=lo+(e-lo)*(.20+k*.31),h=(e-lo)*.193;
         box(U,y,V,L/count*.54,h,.54,iron,a);if(coarse)continue;box(U,y,V,.14,h+.08,.63,brass,a);
         box(U,y-h*.50,V,L/count*.68,.35,.87,cream,a);box(U,y+h*.5,V,L/count*.7,.42,.87,cream,a)
        }
        const u=x+(i/count)*(X-x),v0=z+(i/count)*(Z-z);
        box(u,(lo+e)*.5,v0,.9,e-lo,1.25,cream,a)
       }
      }
     }
     oriented(v.b)
    }else if(e>lo+.015){
     const foot=Math.min(e,Math.max(lo,lower));
     if(v.taiheStone&&v.stair){
      // Keep the marble edge flush, including on the descent.
      box(0,(foot+e-.065)/2,0,w,e-foot-.065,d,wall);
      const joint=Math.round(e*5)%2 ? .38 : -.38;
      for(const side of [-1,1]){
       const width=w/2-side*joint-.009;
       box(side*(w-width)/2,e-.0325,0,width,.065,d,side<0?'#ede5d3':'#e6dece')
      }
      box(joint,e-.0325,0,.018,.065,d,'#a59d91')
     }else if(v.taiheStone&&w>60){
      // Flat upper apron and the exposed front strips on lower tiers.
      // The far edge of each strip meets the next tier eight metres back.
      const band=e===stoneY?d:Math.min(8,d);
      box(0,(foot+e-.012)/2,0,w,e-foot-.012,d,wall);
      if(d>band)box(0,e-.006,-band/2,w,.012,d-band,wall);
      taihePaving(w,band,e,{T,emit:(g,t)=>emit(g,t,0,0,(d-band)/2)})
     }else box(0,(foot+e)/2,0,w,e-foot,d,wall);
     // A projecting wall cornice on each stair would reach 11 cm beyond
     // the collision face and cut into descending feet.
     if(!v.taiheStone&&e-lo>.42)box(0,e-.14,0,w+.22,.21,d+.22,v.m==='stone'?cream:ink(wall,1.12));
     if(v.m==='stone'&&h>=2){
      for(let j=0;j<3;j++)box(0,(j+.87)*h/3,0,w+.91,.33,d+.91,cream);
      // The shared terrace now continues around the north face too.
      for(const s of (p.taihe?[]:[-1,1]))for(let j=0;j<15;j++)box(0,h*(1-j/15)*.5,s*(d*.5+.42+j*.7),w*.22+.11*j,h*(1-j/15),.77,stone)
     }else if(p.taihe&&v===p.parts[1]){
      taiheBays(w,d,stoneY,e,{sides,box,drum,pass:p.taihe.viewing.passage});
      taiheSightline(p.taihe.viewing,{box,drum,T,emit});
     }else if(p.taihe&&v===p.parts[3]){
      taiheFrieze(w,d,e,{sides,box});
      const canvas=document.createElement('canvas');
      canvas.width=192;canvas.height=384;
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#f3ce72';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='bold 106px serif';
      [...'太和殿'].forEach((glyph,i)=>ctx.fillText(glyph,96,65+126*i));
      const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
      const label=new T.Mesh(new T.PlaneGeometry(1.4,2.7),
        new T.MeshStandardMaterial({map,alphaTest:.4,roughness:.77}));
      label.position.set(0,e-1.55,d/2+1.02).applyQuaternion(frame.quaternion).add(frame.position);
      label.quaternion.copy(frame.quaternion);
      root.add(label);
     }else if(temple&&e>stoneY&&w>10&&h>2)hall(v.b,Math.max(lo,stoneY,e-Math.min(9,h)),e,wall,true);
    }
    if(v.s==='dome'){
     const r=(w+d)*.25;
     emit(new T.SphereGeometry(1,coarse?18:44,coarse?6:14,0,tau,0,PI/2).scale(r,rh,r),roof,0,e,0);
     drum(0,0,e-.14,e+.28,r+.14,r+.14,brass,40);
     if(classic){
      drum(0,0,e-.64,e-.21,r+.78,r+.92,cream,24);
      drum(0,0,e-.21,e+.12,r+.93,r+.69,shade,24);
      drum(0,0,top-.37,top+.06,r*.24,r*.21,brass,16);
      const ribs=coarse?10:20,bands=coarse?6:14;
      const points=[];
      for(let i=0;i<ribs;i++){
       const angle=tau*i/ribs;
       const pt=(j,s)=>{
        const a=j*PI/(2*bands),b=angle+s*.012;
        return [(r+.16)*Math.cos(a)*Math.cos(b),e+(rh+.11)*Math.sin(a),(r+.16)*Math.cos(a)*Math.sin(b)]
       };
       for(let j=0;j<bands-1;j++)points.push(...pt(j,-1),...pt(j+1,-1),...pt(j,1),...pt(j,1),...pt(j+1,-1),...pt(j+1,1))
      }
      const rib=new T.BufferGeometry();rib.setAttribute('position',new T.Float32BufferAttribute(points,3));emit(rib,ink(roof,1.65));
     }else if(!coarse)for(let k=0;k<18;k++){
      const point=t=>new T.Vector3((r+.1)*Math.cos(t),e+rh*Math.sin(t),0).applyAxisAngle(new T.Vector3(0,1,0),tau*k/18);
      for(let j=0;j<9;j++)line(point(j*PI/18),point((j+1)*PI/18),.097,ink(roof,1.39))
     }
    }else if(v.s==='gabled'){
     if(classic){
      box(0,top+.14,0,w+.87,.46,.55,brass);
      sides(w,d,L=>{
       box(0,e-.76,0,L+.46,.45,.63,shade);box(0,e-.31,0,L+.72,.43,.98,cream);
       const n=Math.max(1,Math.round(L/5.7));
       for(let j=0;j<n;j++){
        const a=L*((j+.5)/n-.5);
        box(a,e-6.2,.04,L/n*.51,6.2,.17,iron);
        box(a,e-9.42,.12,L/n*.71,.46,.64,cream);
        if(!coarse)box(a,e-6.2,.15,.21,6.2,.16,brass)
       }
      })
     }
     for(const sign of [-1,1])emit(new T.BoxGeometry(w+.25,.36,Math.hypot(rh,d*.5)+.2),roof,0,e+rh*.5,sign*d*.25,sign*Math.atan2(rh,d*.5));
     const tri=new T.Shape([new T.Vector2(-d*.5,0),new T.Vector2(0,rh),new T.Vector2(d*.5,0)]);
     emit(new T.ExtrudeGeometry(tri,{depth:w,bevelEnabled:false}),wall,-w*.5,e,0,0,PI/2)
    }else if(rh>.1&&temple){
     const seat=p.seoul&&v.seat;
     eaves(w,d,e,seat?seat.top:top,roof,v.s==='hipped-and-gabled',v.s==='mansard',seat);
    }
    else if(v.s==='pyramidal'||v.s==='cone')drum(0,0,e,top,(w+d)*.25,.10,roof,v.s==='cone'?12:4);
    else if(v.s==='skillion'&&rh>0){
     const a=(v.a||0)*PI/180-v.b[4];
     emit(new T.BoxGeometry(w,.23,d),roof,0,(top+e)*.5,0,-Math.atan2(rh*Math.cos(a),d),0,-Math.atan2(rh*Math.sin(a),w))
    }else if(v.s==='hipped')drum(0,0,e,top,d*.62,.05,roof,4)
   }
   if(p.taihe){
    frame=origin;
    taiheBronzes(p.taihe.vessels,stoneY,{drum,box});
    oriented(p.parts[0].b);
    taiheDial(p,stoneY,{T,emit,box});
    terraceStone(p,{T,emit});
    drawCentral(p.taihe.central,{root,T,emit,box,drum,paving:taihePaving});
    p.taihe.viewing.mount?.(root,T);
   }
   if(skins.length===4){
    const layer=skins[0],L=p.parts[0].b;
    oriented(L);eaves(L[2],L[3],layer.y[0],layer.y[1],layer.r,false,true)
   }
  }
 }else if(p.kind==='oval'){
  oriented([...p.c,0,0,p.angle]);
  const [x,z]=p.r,t=ink(tint(p.wall),1.15),h=p.H;
  const tier=(a,b,s,col)=>emit(new T.CylinderGeometry(1,1,b-a,coarse?32:72).scale(x*s,1,z*s),col,0,(a+b)/2,0);
  tier(-Math.max(1.2,p.depth||0),h-.29,.954,t);tier(h-.86,h-.58,1.004,iron);tier(h-.58,h-.101,1.032,cream);tier(h-(p.placement?.lat===37.8734195&&p.placement.lon===-122.2560318 ? .102 : .1),h,1.027,tint(p.top));
  tier(.15,.44,.981,stone);
  const n=Math.round(PI*(x+z)/1.5);
  for(let i=0;i<n;i++){
   const a=tau*i/n;box(Math.cos(a)*x*.955,(h-.85)*.5,Math.sin(a)*z*.955,.28,h-.85,.148,ink(t,1.3),-a)
  }

 }
 if(p.kind==='oval'&&p.portal)cutOvalEntrance(v,c,p.portal);
 if(!v.length||!v.every(Number.isFinite))throw Error('Incomplete landmark');
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.computeVertexNormals();geo.computeBoundingSphere();
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide}));
 mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
 return root
}
