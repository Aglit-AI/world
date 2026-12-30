import {round,box} from '../../../../mechanics/climb/solids.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// Same radial extents for the visible masonry and the walk around each foot.
// The inner plinth projects beyond the longer pedestal on the plaza side.
function pierCourses(p){
 const end=p.outer-p.col*2.08,deck=p.outer+p.col*.63;
 return [
  [p.inner-.30,end+.30,p.baseHalf*1.16,0,.67,'shade'],
  [p.inner-.24,end+.24,p.baseHalf*1.11,.66,.95,'stone'],
  [p.inner,deck,p.half+.275,0,p.shaft1-p.floor-.64,'wall'],
  [p.inner-.245,deck+.245,p.half+.465,0,.54,'shade'],
  [p.inner-.17,deck+.17,p.half+.355,.54,.79,'stone']
 ];
}
// R7 inner arcade, fitted to the existing survey. The engaged pair
// faces the rotunda floor. The red outboard pair starts above the plinth.
// https://4.bp.blogspot.com/-vnaHG_0p_6I/U7XMGNFoyiI/AAAAAAAAUGE/3qGQG7XPa34/s1600/11%2Bpalace%2Bof%2Bfine%2Barts%2Binterior%2Bdome.JPG
function arcade(p){
 const axis=p.inner+.04,offset=p.half-.74,radius=.95*p.col;
 const spring=Math.min(p.shaft2-.45,p.crown-(p.drum*Math.sin(Math.PI/p.n)-
   p.half*Math.cos(Math.PI/p.n)+.21)*.88)-p.floor;
 const bands=[
  [0,.16,radius,'shade'],[.16,.29,radius*.96,'stone'],
  [.29,.41,radius*.89,'cream'],[.41,spring-1.23,radius*.82,'shaft'],
  [spring-1.23,spring-1.03,radius*.9,'cream'],
  [spring-1.03,spring-.39,radius,'stone'],[spring-.39,spring,radius*1.09,'cream']
 ];
 return {axis,offset,radius,bands};
}
// Lagoon bay only. Raised returns and urns, NPS 51817f34 section 7,
 // Getty 86813409 and the ground approach in R7. Open through the arch.
function lagoon(p,courses,i){
 const sign=i===0?1:i===p.n-1?-1:0;
 if(!sign)return;
 const from=18.25,to=24.64,lip=4.85,blocks=[];
 // Clip each course against the stepped face, including the inner foot
 // which ends before the longer podium. Nothing laid across the paving.
 const split=courses[0][1],outer=courses[3][2];
 function course(l,r,lo,hi,edge,finish){
  const inside=Math.max(...courses.filter(([a,b,w,h,k])=>a<r&&b>l&&lo<k&&hi>h).map(c=>c[2]));
  blocks.push([sign*(inside+edge)/2,(l+r)/2,edge-inside,r-l,lo,hi,finish]);
 }
 for(const [lo,hi,edge,finish] of [
  [0,.54,lip,'shade'],[.54,.67,4.79,'stone'],[.67,.79,4.79,'stone'],
  [.79,.95,4.71,'wall'],[.95,3.62,4.71,'wall'],[3.62,3.76,4.77,'shade'],
  [3.76,3.94,lip,'stone'],[3.94,4.02,4.81,'cream']
 ]){
  if(lo<.95){
   const cut=lo>=.67?courses[1][1]:split;
   course(from,cut,lo,hi,edge,finish);course(cut,to,lo,hi,edge,finish);
  }else course(from,to,lo,hi,edge,finish);
 }
 const urns=[from+.81,to-.81].map(r=>[sign*4.22,r]);
 for(const [x,r] of urns)blocks.push([x,r,1.14,1.28,4.02,4.52,'stone']);
 // Stepped planting at the two red-column bases, not pedestrian stairs.
 const start=courses[3][1],t=sign*1.1,width=4.6,pitch=.58,count=6;
 const beds=Array.from({length:count},(_,j)=>[t,start+(j+.5)*pitch,width,pitch,(count-j)*.38]);
 // Close the back against the narrower upper mouldings.
 for(const [j,lo,hi] of [[4,.54,.79],[2,.79,beds[0][4]]]){
  const back=courses[j][1],span=Math.min(width,2*(courses[j][2]-Math.abs(t)));
  blocks.push([t,(back+start)/2,span,start-back,lo,hi,'wall']);
 }
 const bowl={x:sign*4.4,r:start+1.69,profile:[
  [0,0],[0,.59],[.13,.59],[.18,.51],[.26,.44],[.34,.44],[.4,.58],
  [.55,.72],[.83,.88],[.94,.91],[.98,.96],[1.08,.96],[1.12,.91],
  [1.12,.81],[1.04,.8],[1.04,0]]};
 const garden={t,width,end:start+count*pitch,beds,bowl};
 return {from,to,lip,sign,blocks,urns,garden};
}
// Height above pavement, radius. The lip and lid are part of the lathe.
const vessel=[[4.52,0],[4.52,.43],[4.59,.43],[4.64,.29],[4.77,.18],
 [4.83,.19],[4.88,.24],[4.96,.31],[5.11,.406],[5.32,.49],[5.59,.54],
 [5.63,.56],[5.67,.54],[5.94,.54],[5.98,.56],[6.02,.54],[6.24,.49],
 [6.43,.38],[6.53,.25],[6.59,.26],[6.62,.18],[6.68,.24],[6.74,.2],
 [6.8,.09],[6.88,.05],[6.9,0]];
// One simple ground silhouette per pier. Empty bays stay open on both maps.
function arcadeRing(p,a,courses,{axis,offset,radius},bay){
 const [r0,r1,w]=courses[0],[,end,b]=courses[3];
 const u=Math.cos(a),v=Math.sin(a),ring=[];
 const point=(t,r)=>ring.push([r*u+t*v,r*v-t*u]);
 point(-w,r0);
 const arc=Math.acos((axis-r0)/radius);
 for(const x of [-offset,offset])for(let j=-6;j<=6;j++){
  const t=arc*j/6;
  point(x+radius*Math.sin(t),axis-radius*Math.cos(t));
 }
 const edge=[[w,r0],[w,r1],[b,r1],[b,end]];
 const side=k=>bay?.sign===k?[[w,r0],[w,bay.from],[bay.lip,bay.from],
  [bay.lip,bay.to],[b,bay.to],[b,end]]:edge;
 for(const [t,r] of side(1))point(t,r);
 if(bay){
  const {t,width,end:tip}=bay.garden;
  point(t+width/2,end);point(t+width/2,tip);
  point(t-width/2,tip);point(t-width/2,end);
 }
 for(const [t,r] of side(-1).slice(1).reverse())point(-t,r);
 return ring;
}
// Landward fit to 74715373. These are overlapping kernels of one apron,
 // never stacked visible disks. The original centre and three levels stay.
const apron=[
 [0,0,31.9],[-16,0,31.7],[-19,11,26],[-19,18,21.8],[-29,23,10.9],
 [-27,-14,17.5],[-30,-24,9.5],[-25,-31,8.1],[-21,-31,5.1],[-10,-13,18],
 [-3,-12,19.6],[12,-16,21.3],[21,-18,16.7],[26,-21,11],[23,-6,21.9],
 [24,3,21.9],[18,12,23.3],[14,19,15.7],[4,13,21.9],[-9,12,25.4],
 [-19,30,12.4],[-16,36,8.5],[-13,41,4.9],[-8,34,5.8],[21,28,8],
 [26,28,7.1],[30,26,7],[35,22,5.8],[40,-5,7.6],[33,-19,6.3],
 [25,-30,5.2],[21,-33,5.4],[13,-31,9.4],[4,-30,5.3],[-29,-28,7.6],
 [-30,0,17.9],[-30,12,15.6],[-31,-14,13.9],[-30,-20,11.9],[-25,28,10.4],
 [25,-32,3.7],[34,-21,4.4],[38,-14,5],[9,-33,5.5],[17,-34,6.4],
 [29,-26,5.4],[-1,-27,5.6],[-12,-29,2.7],[-19,-32,3],[-15,-30,2.8],
 [1,-30,3.6],[-16,-28,5],[-18,-29,5.1],[-20,-31,4.4],[23,-32,4.9],
 [21,-30,7.8],[24,-31,5.1],[-10,38,4.8],
 // North fork, 4612916582. Stop within the original plate envelope.
 [-21.65,-36.4,2.73],[-21.3,-38.5,2.39],[-20.98,-40.35,2.06],
 [-20.54,-41.65,1.52],[-22.8,-39.15,2.1],[-20.75,-41.1,1.74],
 // Dry turn beside 2616087520. Leave the colonnade and the next reach
 // outside this model. Same upper surface, side courses and solid profile.
 [-20.41,-42.52,1.39]
];
const levels=[[.46,-1.6,-.48,0xaf8664],[.22,-.48,-.23,0xeac896],[0,-.23,0,0xedd9bb]];
// A ray from the rotunda can cross water before reaching the north path.
 // Follow only exposed arcs of the actual support disks, including the
 // re-entrant bank. Cache the three outlines, never meshes or scene handles.
const outlines=new Map();
function apronShape(extra){
 if(outlines.has(extra))return outlines.get(extra);
 const arcs=[],tau=2*Math.PI;
 for(const [x,z,r] of apron){
  const R=r+extra;
  let spans=[[0,tau]];
  for(const [a,b,q] of apron){
   const dx=a-x,dz=b-z,d=Math.hypot(dx,dz),S=q+extra;
   if(!d||d>=R+S||d+S<=R)continue;
   if(d+R<=S){spans=[];break;}
   const c=Math.atan2(dz,dx),half=Math.acos(Math.max(-1,Math.min(1,(R*R+d*d-S*S)/(2*R*d))));
   for(const shift of [0,tau]){
    const lo=c+shift-half,hi=c+shift+half;
    if(hi<=0||lo>=tau)continue;
    const rest=[];
    for(const [l,h] of spans){
     if(l<lo)rest.push([l,Math.min(h,lo)]);
     if(h>hi)rest.push([Math.max(l,hi),h]);
    }
    spans=rest;
   }
  }
  const at=a=>new T.Vector2(x+R*Math.cos(a),-z-R*Math.sin(a));
  for(const [lo,hi] of spans){
   if(hi-lo<1e-8)continue;
   const n=Math.ceil((hi-lo)*Math.sqrt(R/.032));
   const points=Array.from({length:n},(_,i)=>at(lo+(hi-lo)*i/n));
   arcs.push({points,end:at(hi)});
  }
 }
 const ring=[];
 let arc=arcs.pop();
 while(arc){
  ring.push(...arc.points);
  if(!arcs.length)break;
  let next=0;
  for(let j=1;j<arcs.length;j++)
   if(arc.end.distanceToSquared(arcs[j].points[0])<arc.end.distanceToSquared(arcs[next].points[0]))next=j;
  arc=arcs.splice(next,1)[0];
 }
 const outline=new T.Shape(ring);
 outlines.set(extra,outline);
 return outline;
}
// Continue the promenade west from the north fork. The small inland
// adjustment beside the bend avoids extending the paving over the bank.
const shoreWalk=[[41.9,5.4],[42.4,-6.4],[35.3,-23],[25.9,-33.8],[22.6,-35.7],
 [13.6,-37.1],[1.8,-32.9],[-1.9,-29.1],[-4.3,-28.6],[-7.6,-28.1],
 [-11.8,-28.6],[-17.8,-31],[-21.7,-34.3],[-20.3,-43.2]];
const northSpur=[shoreWalk[8],[-2.4,-20.6],[-2.5,-14.7]];
const returnSpur=[shoreWalk[12],[-27.4,-20.6],[-12.24,-8.7]];
export function sketch(p){
 const {floor:F,crown:H,inner:I,outer:O,drum:R,cap:C,eave:E,n:N,col:D,half:B,shaft1:L,shaft2:U,phase}=p,turn=2*Math.PI/N,base=new T.Group();
 base.position.set(p.c[0],0,p.c[1]);
 const materials=new Map();
 // Finish and mouldings are design choices. The scan supplies positions and proportions.
 const wall=0xe5b486,shade=0xd59168,shadow=0xa65f4a,stone=0xf7d6a6,cream=0xffe7bf,red=0xe49265,trim=0xb87048;
 function piece(g,m,color,x,y,z,rot=0){
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.86,side:T.DoubleSide}));
  const o=new T.Mesh(g,materials.get(color));o.position.set(x,y,z);o.rotation.y=rot;m.add(o);return o;
 }
 function box(g,x,r,yl,yh,w,d,col){return piece(new T.BoxGeometry(w,yh-yl,d),g,col,x,(yl+yh)/2,r)}
 function drum(yl,yh,rad,col,seg=96,x=0,r=0,g=base,top=rad){
   return piece(new T.CylinderGeometry(top,rad,yh-yl,seg),g,col,x,(yh+yl)*.5,r);
 }
 const finishes={shade,stone,wall,cream},courses=pierCourses(p),inner=arcade(p);
 // Fan each strap from a buried root to an arched taper. One batch per
 // foliage tone across both piers, with the same attributes as masonry.
 function leaves(g,x,y,r,size,seed){
  const xyz=[],uv=[],index=[];
  for(let j=0;j<11;j++){
   const a=seed+j*2.4,u=Math.cos(a),v=Math.sin(a),k=xyz.length/3;
   const height=size*(.78+.19*Math.cos(a*3)-.024*j);
   for(const [f,lift,w] of [[0,0,.024],[.28,.76,.066],[.66,1,.043],[1,.82,.003]]){
    const reach=f*size*(.28+.045*j);
    for(const sign of [-1,1]){
     const d=sign*w*size;
     xyz.push(u*reach-v*d,lift*height,v*reach+u*d);uv.push((sign+1)/2,f);
    }
   }
   for(let i=k;i<k+6;i+=2)index.push(i,i+1,i+2,i+2,i+1,i+3);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(index);geo.computeVertexNormals();
  piece(geo,g,seed%3?0x64723e:0x8b954e,x,F+y,r);
 }
 // Low grass on the water side only. Keep the rounded fork, both
 // shoulders and thin parts of the bank clear, even at maximum leaf reach.
 for(const j of [1,2,4,5,7,8,9,10,11]){
  const [x,z]=shoreWalk[j],[a,b]=shoreWalk[j+1];
  const dx=a-x,dz=b-z,len=Math.hypot(dx,dz);
  for(let n=0;n<5;n++){
   const seed=11*j+n,t=.24+.12*n,off=1.89+.085*Math.cos(seed);
   const X=x+t*dx-off*dz/len,Z=z+t*dz+off*dx/len;
   if(!apron.some(([u,v,r])=>Math.hypot(X-u,Z-v)<r-.32))continue;
   leaves(base,X,-.014,Z,.20+.055*Math.sin(seed),seed);
  }
 }
 // Follow the short water-side shoulder only where the roots and
 // the full spread of leaves fit on the upper surface.
 const [fx,fz]=shoreWalk[12],[nx,nz]=shoreWalk[13];
 const length=Math.hypot(nx-fx,nz-fz),ux=(nx-fx)/length,uz=(nz-fz)/length;
 for(let j=0;j<23;j++){
  const t=1.55+j*.27,off=j<19?1.57+.056*Math.cos(2.3*j):1.354+.022*Math.cos(j);
  const X=fx+t*ux-off*uz,Z=fz+t*uz+off*ux;
  const size=j<19 ? .155+.042*Math.sin(j*4):.113+.018*Math.cos(j*3);
  if(!apron.some(([a,b,r])=>Math.hypot(X-a,Z-b)<r-(j<19 ? .19:.11)))continue;
  leaves(base,X,-.012,Z,size,101+j);
 }
 const band=(E-H)*.14;
 for(const [offset,lo,hi,tint] of levels){
  const geo=new T.ExtrudeGeometry(apronShape(offset),{depth:hi-lo,bevelEnabled:false});
  geo.rotateX(-Math.PI/2);
  piece(geo,base,tint,0,F+lo,0);
 }
 // A profile solid follows the curve inferred from horizontal contours.
 const lathe=p.curve.slice().reverse().map(([y,r])=>new T.Vector2(r,y));
 piece(new T.LatheGeometry(lathe,112),base,0xf3d9b3,0,0,0);
 for(let i=1;i<p.curve.length;i++){
  const [y,r]=p.curve[i],prev=p.curve[i-1];if(Math.abs(prev[1]-r)>.35)continue;
  drum(y,y+.15,r+.075,trim);
 }
 const wallTop=E-band,wallBot=p.ledge;
 drum(H-0.15,wallTop,R,wall,8*N);
 drum(wallTop,E,C,stone);
 const s=R*Math.cos(turn*.5),span=R*Math.sin(turn*.5);
 for(const [y,delta,width,col] of [[H-.08,.55,.43,trim],[H+.32,.95,.22,cream],[H+.52,.48,.58,shade],[H+1.05,.78,.23,cream],[wallBot-.45,.38,.31,stone],[wallTop-1,.21,.23,shade],[wallTop-.78,.4,.24,cream],[wallTop-.55,.68,.58,stone],[wallTop,.84,.21,cream],[wallTop+.19,.10,.21,trim]]){
  drum(y,y+width,R+delta,col,N*6);
 }
 for(let i=0;i<N;i++){
  const a=phase+i*turn;
  const g=new T.Group();g.rotation.y=Math.PI/2-a;base.add(g);
  const end=O-D*2.08,front=O-D,depth=end-I,mean=(end+I)*.5;
  box(g,0,mean,F,H,2*B*.92,depth,wall);
  // Cut shallow channels in the shaft itself. No separate flute meshes
  // or stacked floor faces. Bands and contacts use one vertical profile.
  for(const x of [-inner.offset,inner.offset])for(const [lo,hi,r,kind] of inner.bands){
   const flute=kind==='shaft';
   const obj=drum(F+lo,F+hi,r,flute?wall:finishes[kind],flute?72:36,x,inner.axis,g);
   if(flute){
    const geo=obj.geometry,pos=geo.attributes.position;
    for(let j=0;j<pos.count;j++){
     const a=pos.getX(j),b=pos.getZ(j);
     const scale=1-.019*(1-Math.cos(18*Math.atan2(a,b)));
     pos.setXYZ(j,a*scale,pos.getY(j),b*scale);
    }
    geo.computeVertexNormals();
   }
  }
  const bay=lagoon(p,courses,i);
  if(bay){
   for(const [x,r,w,d,lo,hi,finish] of bay.blocks)
    box(g,x,r,F+lo,F+hi,w,d,finishes[finish]);
   const pot=bay.garden.bowl;
   const bowl=new T.LatheGeometry(pot.profile.map(([y,w])=>new T.Vector2(w,y)),64);
   const points=bowl.attributes.position;
   for(let j=0;j<points.count;j++){
    const h=points.getY(j);
    if(h<.41||h>.93)continue;
    const a=points.getX(j),b=points.getZ(j);
    const rib=.966+.034*Math.cos(16*Math.atan2(a,b));
    points.setXYZ(j,a*rib,h,b*rib);
   }
   bowl.computeVertexNormals();piece(bowl,g,stone,pot.x,F,pot.r);
   drum(F+1.04,F+1.064,.795,0x604633,32,pot.x,pot.r,g);
   leaves(g,pot.x,1.05,pot.r,.81,81);
   for(let j=0;j<9;j++){
    const angle=j*Math.PI*2/9;
    leaves(g,pot.x+.55*Math.sin(angle),1.05,pot.r+.55*Math.cos(angle),.51+.09*Math.sin(j*4),j);
   }
   for(const [x,r,w,d,h] of bay.garden.beds){
    box(g,x,r,F,F+h-.135,w,d,wall);
    box(g,x,r,F+h-.135,F+h-.105,w,d,shadow);
    // Inset soil sits inside four separate coping stones.
    for(const k of [-1,1]){
     box(g,x,r+k*(d-.092)/2,F+h-.105,F+h,w,.092,stone);
     box(g,x+k*(w-.12)/2,r,F+h-.105,F+h,.12,d-.184,stone);
    }
    box(g,x,r,F+h-.105,F+h-.045,w-.24,d-.184,0x604633);
    for(let j=-5;j<=5;j++){
     const seed=100+j+Math.round(h*100);
     leaves(g,x+j*.384,h-.06,r+.047*Math.cos(seed),.32+.08*Math.sin(seed),seed);
    }
   }
   for(const [x,r] of bay.urns){
    const profile=vessel.map(([h,radius])=>new T.Vector2(radius,h));
    const jar=new T.LatheGeometry(profile,48);
    const pos=jar.attributes.position;
    for(let j=0;j<pos.count;j++){
     const h=pos.getY(j),u=pos.getX(j),v=pos.getZ(j);
     if((h>4.9&&h<5.63)||(h>6.02&&h<6.53)){
      const k=1-.022*(1-Math.cos(24*Math.atan2(u,v)));
      pos.setXYZ(j,u*k,h,v*k);
     }
    }
    jar.computeVertexNormals();
    piece(jar,g,stone,x,F,r);
    for(const k of [-1,1]){
     const curve=new T.CatmullRomCurve3([new T.Vector3(0,6.23,k*.46),
       new T.Vector3(0,6.54,k*.52),new T.Vector3(0,6.62,k*.44),
       new T.Vector3(0,6.48,k*.32)]);
     piece(new T.TubeGeometry(curve,10,.043,6,false),g,stone,x,F,r);
    }
   }
  }
  const deck=O+D*.63;
  for(const [from,to,half,lo,hi,finish] of courses)
   box(g,0,(from+to)/2,F+lo,F+hi,2*half,to-from,finishes[finish]);
  box(g,0,(deck+I)/2,L-1.3,L-1.1,2*B+.7,deck-I+.26,shade);
  box(g,0,(deck+I)/2,L-1.1,L-.72,2*B+.97,deck-I+.55,stone);
  box(g,0,(deck+I)/2,L-.72,L-.55,2*B+1.16,deck-I+.8,cream);
  for(const y of [L-.7,U-.24,H-.53])box(g,0,mean,y,y+.35,B*2.18,depth+.46,stone);
  // A pair is used only if the outboard surface has two distinct peaks.
  for(const x of p.twin?[-p.spacing,p.spacing]:[0]){
   const b=1.32*D;
   box(g,x,front,L-.88,L-.34,2*b,2*b,shade);
   box(g,x,front,L-.34,L+.02,2.15*b,2.15*b,cream);
   drum(L,U,D,red,28,x,front,g,D*.85);
   for(let k=0;k<16;k++){
    const v=k*2*Math.PI/16,ds=D*.91;
    const shaft=drum(L+.6,U-.48,D*.057,0xf2b580,6,x+ds*Math.sin(v),front+ds*Math.cos(v),g);
    const lean=D*.07/(U-L);
    shaft.rotation.z=lean*Math.sin(v);shaft.rotation.x=-lean*Math.cos(v);
   }
   for(const [y,extra,thickness,color] of [[L,1.23,.26,stone],[L+.26,1.10,.22,cream],[U-.64,.99,.19,cream],[U-.42,1.10,.42,stone],[U,1.35,.6,cream]]){
     drum(y,y+thickness,D*extra,color,24,x,front,g);
   }
   box(g,x,front,U+.6,U+.94,2*b,2*b,stone);
  }
  box(g,0,(I+O)*.5,U+.94,H+.42,B*2.13,O-I,wall);
  box(g,0,(I+O)*.5,H-.06,H+.52,B*2.44,O-I+.5,cream);
  box(g,0,(R+O)*.5,H+.52,wallTop,2*B*.84,O-R+.25,shade);
  for(const y of [H+.61,wallBot-.54,wallTop-.87,wallTop-.33])box(g,0,(R+O)*.5,y,y+.32,B*2.07,O-R+.9,stone);
  // Derive the clear width of the arch from the gap between adjacent piers.
  const q=new T.Group();q.rotation.y=Math.PI/2-a-turn/2;base.add(q);
  const radius=span-B*Math.cos(turn*.5)+.21,spring=Math.min(U-.45,H-radius*.88),rise=H-.35-spring;
  const side=new T.Shape();side.moveTo(-span,H+.1);side.lineTo(-span,spring);
  for(let j=0;j<=36;j++){
   const theta=Math.PI*(1-j/36);side.lineTo(radius*Math.cos(theta),spring+rise*Math.sin(theta));
  }
  side.lineTo(span,spring);side.lineTo(span,H+.1);side.closePath();
  const depthArch=Math.max(.5,R-I);
  const ex=new T.ExtrudeGeometry(side,{depth:depthArch,bevelEnabled:false});
  piece(ex,q,wall,0,0,s-depthArch+.25);
  const rim=new T.Shape();
  for(let j=0;j<=36;j++){
   const a=j*Math.PI/36;rim[j?'lineTo':'moveTo'](radius*Math.cos(a),spring+rise*Math.sin(a));
  }
  for(let j=36;j>=0;j--){
   const a=j*Math.PI/36;rim.lineTo((radius+.47)*Math.cos(a),spring+(rise+.47)*Math.sin(a));
  }
  rim.closePath();piece(new T.ExtrudeGeometry(rim,{depth:.26,bevelEnabled:false}),q,stone,0,0,s+.24);
  const archC=(wallBot+wallTop-1)/2;
  // Generic façade mouldings and recessed stone panels
  box(q,0,R-.76,H+.12,wallBot-.19,span*1.55,1.44,wall);
  box(q,0,R-.28,wallBot-.83,wallBot-.47,span*1.58,1.39,trim);
  box(q,0,R-.28,wallBot-.47,wallBot-.17,span*1.65,1.69,cream);
  box(g,0,O,wallBot+.1,wallTop-1,B*1.48,.47,stone);
  box(g,0,O+.24,wallBot+.31,wallTop-1.27,B*1.30,.14,wall);
  box(g,0,O+.31,wallBot+.5,wallTop-1.48,B*1.16,.06,shade);
  for(const sign of [-1,1]){
    const x=sign*(B*.81);
    box(g,x,O+.26,wallBot+.23,wallTop-1,.32,.38,cream);
    box(g,x,O+.25,wallTop-1.04,wallTop-.53,.7,.63,stone);
    box(g,x,O+.26,wallBot+.15,wallBot+.47,.65,.56,stone);
  }
  for(const sign of [-1,1]){
    const x=sign*span*.68;
    box(q,x,R+.2,wallBot+.43,wallTop-.7,.21,.34,cream);
  }
  box(q,0,R-.45,wallBot+.02,wallTop-.82,span*1.43,1,shade);
  box(q,0,R+.08,wallBot+.27,wallTop-1.13,span*1.35,.18,stone);
  box(q,0,R+.20,wallBot+.52,wallTop-1.38,span*1.27,.10,wall);
  for(let k=-5;k<=5;k++)box(q,k*span*.124,R+.23,wallTop-1.55,wallTop-1.28,.26,.22,cream);
 }
 // Batch the repeated pieces by finish. No stand-alone mesh or imagery is exported.
 base.updateMatrixWorld(true);
 const groups=new Map(),root=new T.Group();
 root.userData.surveyRings=Array.from({length:N},(_,i)=>arcadeRing(p,phase+i*turn,courses,inner,lagoon(p,courses,i)));
 for(const i of [0,N-1]){
  const {x,r}=lagoon(p,courses,i).garden.bowl;
  const a=phase+i*turn,u=Math.cos(a),v=Math.sin(a);
  root.userData.surveyRings.push(Array.from({length:24},(_,j)=>{
   const angle=j*Math.PI/12;
   return [u*r+v*x+.96*Math.cos(angle),v*r-u*x+.96*Math.sin(angle)];
  }));
 }
 base.traverse(m=>{
  if(!m.isMesh)return;
  const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry;
  geo.applyMatrix4(m.matrixWorld);
  if(!groups.has(m.material))groups.set(m.material,[]);
  groups.get(m.material).push(geo);
 });
 // 4612916582 to the north spur of 89152510. Walk lies wholly on the
 // existing level plate. Project station and crossfall distance once per
 // pavement fragment so joints meet at the bends, with no decal geometry.
 // Separate traces at the fork. No diagonal across the intervening pier.
 const vec=(x,z)=>'vec2('+x.toFixed(5)+','+z.toFixed(5)+')';
 let station=0;
 const seams=[shoreWalk,northSpur,returnSpur].map(walk=>{
  station=0;
  return walk.slice(1).map(([x,z],j)=>{
  const [a,b]=walk[j],dx=x-a,dz=z-b,len=Math.hypot(dx,dz);
  const code=`{
    vec2 q=court-${vec(a,b)},dir=${vec(dx/len,dz/len)};
    float s=clamp(dot(q,dir),0.,${len.toFixed(5)});
    float d=length(q-s*dir);
    // Keep control cuts across the walk. A clamped station would paint
    // the entire end fan as a joint at the start of either return.
    float past=dot(q,dir)-s;
    if(d<edgeDist){
     edgeDist=d;chain=${station.toFixed(5)}+s;cutRun=past;
     verge=${walk===shoreWalk?'dot(q,vec2(-dir.y,dir.x))':'0.'};
    }
   }`;
  station+=len;
  return code;
  }).join('');
 }).join('');
 groups.forEach((arr,mat)=>{
  const geom=mergeGeometries(arr);
  const paving=mat===materials.get(0xedd9bb);
  mat.customProgramCacheKey=()=>paving?'rotunda909-walk':'rotunda909-masonry';
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 siteP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsiteP=position;');
    shader.fragmentShader='varying vec3 siteP;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 tile = siteP.xz*vec2(.64,.90);
    tile.x+=.5*mod(floor(tile.y),2.);
    vec2 lineDist=min(fract(tile),1.-fract(tile));
    vec2 rib=1.-smoothstep(vec2(.002),fwidth(tile)+.009,lineDist);
    float onFloor=1.-smoothstep(.03,.08,abs(siteP.y-${F.toFixed(4)}));
    float noise=fract(52.982*fract(dot(floor(tile),vec2(.06711,.00584))))-.5;
    // Circular paving joints in the central court, staggered apron outside.
    float radial=length(siteP.xz-vec2(${p.c[0].toFixed(4)},${p.c[1].toFixed(4)}));
    float seam=abs(fract(radial/1.56+.5)-.5)*1.56;
    float joint=smoothstep(.35,1.,radial)*(1.-smoothstep(.006,.018+fwidth(radial),seam));
    float stagger=onFloor*mix(-.14*joint,.061*noise-.15*max(rib.x,rib.y),
      smoothstep(14.6,14.8,radial));
    // Inlaid walk and flush transverse joint, no second floor plane.
    vec2 bayAxis=vec2(${Math.cos(phase-turn*.5).toFixed(7)},${Math.sin(phase-turn*.5).toFixed(7)});
    vec2 court=siteP.xz-vec2(${p.c[0].toFixed(4)},${p.c[1].toFixed(4)});
    float run=dot(court,bayAxis),side=abs(dot(court,vec2(-bayAxis.y,bayAxis.x)));
    float widthAA=max(.015,fwidth(side));
    float path=onFloor*smoothstep(14.7,14.78,run)*(1.-smoothstep(41.6,42.3,run));
    float inset=(1.-smoothstep(1.06,1.06+widthAA,side))*path;
    float sill=1.-smoothstep(.045,.06+fwidth(run),abs(run-15.));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.19,.175)+noise*.035,inset);
    stagger=stagger*(1.-inset)+path*.18*sill*(1.-smoothstep(2.2,2.25,side));
    ${paving?`
    float edgeDist=99.,chain=0.,verge=0.,cutRun=0.;
    ${seams}
    float aa=max(.008,fwidth(edgeDist));
    // Narrow the existing aggregate walk at the inlet. The contact
    // envelope and the face share grade F through the last full-width cap.
    float fork=smoothstep(34.35,36.4,-court.y)*(1.-smoothstep(1.55,3.,abs(court.x+21.)));
    float margin=1.36-.22*fork;
    float strip=onFloor*(1.-smoothstep(margin,margin+aa,edgeDist));
    float border=smoothstep(margin-.21,margin-.21+aa,edgeDist);
    float kerf=abs(fract((chain+cutRun)/1.68+.5)-.5)*1.68;
    float cut=min(kerf,abs(edgeDist-(margin-.21)));
    float grain=fract(52.982*fract(dot(floor(court*73.),vec2(.06711,.00584))))-.5;
    grain*=1.-smoothstep(.004,.021,length(fwidth(court)));
    vec3 aggregate=mix(vec3(.37,.318,.257),vec3(.535,.462,.363),border);
    diffuseColor.rgb=mix(diffuseColor.rgb,aggregate+grain*.099+noise*.026,strip);
    stagger=mix(stagger,-.28*(1.-smoothstep(.009,.012+aa,cut)),strip);
    // Flush headers where the two open passages meet the circular court.
    float header=min(length(court-vec2(-2.5,-14.7)),length(court-vec2(-12.24,-8.7)));
    float threshold=(1.-smoothstep(.07,.085+fwidth(radial),abs(radial-15.)))*(1.-smoothstep(1.31,1.4,header))*onFloor;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.53,.414)+grain*.055,threshold);
    stagger*=1.-threshold;
    // Soft verge. Keep pigment on the existing surface and fade at the
    // two ends of the shore segment before the adjoining owner's path.
    float grass=onFloor*smoothstep(margin+.02,margin+.10+aa,verge)*(1.-smoothstep(4.3,5.1,edgeDist))
      *smoothstep(3.,6.,chain)*(1.-smoothstep(104.15,105.45,chain));
    vec3 turf=mix(vec3(.095,.133,.043),vec3(.19,.22,.085),.5+.28*sin(court.x*2.4+court.y)+noise*.35);
    diffuseColor.rgb=mix(diffuseColor.rgb,turf+grain*.092,grass);
    stagger*=1.-grass;
    // Flush transverse control joint at the three-way split. Use local
    // coordinates rather than chainage to continue across the seam of
    // the two nearest segments. Keep the bank clear of the header.
    vec2 forkDelta=court-vec2(-21.7,-34.3);
    float stationN=dot(forkDelta,vec2(.15590,-.98777));
    float bar=(1.-smoothstep(.032,.047+aa,abs(stationN-.49)))*strip*
      (1.-smoothstep(1.33,1.44,length(forkDelta)));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.51,.416,.304)+grain*.065,bar);
    stagger*=1.-bar;
    // Finish the two edge bands on the level return. Align the last
    // flush joint perpendicular to the same axis used for the planting.
    vec2 endDelta=court-${vec(nx,nz)};
    vec2 travel=${vec(ux,uz)};
    float endRun=dot(endDelta,travel);
    float endSide=abs(dot(endDelta,vec2(-travel.y,travel.x)));
    float endJoint=(1.-smoothstep(.012,.019+fwidth(endRun),abs(endRun+.24)))*
      (1.-smoothstep(.91,.936+aa,endSide))*strip;
    stagger=mix(stagger,-.29,endJoint);
    `:''}
    float occ=1.-.22*exp(-max(0.,siteP.y-${F.toFixed(4)})*1.25)*(1.-onFloor);
    diffuseColor.rgb*=occ*(1.+stagger+.015*sin(dot(siteP,vec3(1.,3.,.3))));
    `);
  };
  const mesh=new T.Mesh(geom,mat);mesh.castShadow=mesh.receiveShadow=true;
  mesh.geometry.computeBoundingBox();mesh.userData.filled=mat;
  root.add(mesh);
  arr.forEach(g=>g.dispose());
 });
 return root;
}

export function contacts(p,solids,origin,cx,cz,floor){
  const turn=Math.PI*2/p.n,courses=pierCourses(p),inner=arcade(p);
    const x=cx+origin.x,z=cz+origin.z,y=floor+origin.y-p.floor;
    const F=y+p.floor,L=y+p.shaft1,U=y+p.shaft2,H=y+p.crown;
    solids.clear();
    for(const [offset,lo,hi] of levels)
      for(const [a,b,r] of apron)
        solids.add(round(x+a,z+b,r+offset,F-1.6,F+hi,'thing'));
    for(let i=0;i<p.n;i++){
      const a=p.phase+i*turn,u=Math.cos(a),v=Math.sin(a),yaw=Math.PI/2-a;
      const pier=(from,to,width,lo,hi)=>{
        const r=(from+to)/2;
        solids.add(box(x+u*r,z+v*r,width,(to-from)/2,yaw,lo,hi));
      };
      const bay=lagoon(p,courses,i);
      if(bay){
        for(const [t,r,w,d,lo,hi] of bay.blocks)
          solids.add(box(x+u*r+v*t,z+v*r-u*t,w/2,d/2,yaw,F+lo,F+hi));
        const pot=bay.garden.bowl;
        for(const [low,high,rad] of [[0,.4,.59],[.4,.55,.72],[.55,.94,.91],[.94,1.12,.96]])
          solids.add(round(x+u*pot.r+v*pot.x,z+v*pot.r-u*pot.x,rad,F+low,F+high,'wall'));
        for(const [t,r,w,d,h] of bay.garden.beds)
          solids.add(box(x+u*r+v*t,z+v*r-u*t,w/2,d/2,yaw,F,F+h));
        for(const [t,r] of bay.urns){
          const a=x+u*r+v*t,b=z+v*r-u*t;
          for(const [lo,hi,rad] of [[4.52,4.66,.43],[4.66,4.96,.31],[4.96,5.32,.49],
            [5.32,6.66,.57],[6.66,6.9,.24]])
            solids.add(round(a,b,rad,F+lo,F+hi,'wall'));
        }
      }
      for(const t of [-inner.offset,inner.offset]){
        const px=x+u*inner.axis+v*t,pz=z+v*inner.axis-u*t;
        for(const [lo,hi,r] of inner.bands)
          solids.add(round(px,pz,r,F+lo,F+hi,'wall'));
      }
      const deck=p.outer+p.col*.63,front=p.outer-p.col;
      for(const [from,to,half,lo,hi] of courses) pier(from,to,half,F+lo,F+hi);
      pier(p.inner-.4,deck+.4,p.half+.58,L-.72,L-.55);
      pier(p.inner,p.outer-p.col*2.08,p.half*.92,F,H);
      pier(p.inner,p.outer,p.half*1.065,U+.94,H+.52);
      pier(p.drum,p.outer,p.half*.84,H+.52,y+p.eave);
      for(const dx of p.twin?[-p.spacing,p.spacing]:[0]){
        const px=x+u*front+v*dx,pz=z+v*front-u*dx;
        solids.add(round(px,pz,p.col*.94,L-.55,U+.05));
        solids.add(box(px,pz,p.col*1.32,p.col*1.32,yaw,U-.42,U+.94));
      }
    }
    // Leave the central passage open up to the spring of the drum.
    solids.add(round(x,z,p.drum,H-.15,y+p.eave,'wall'));
    const curve=p.curve;
    solids.add(round(x,z,p.cap,y+p.eave-.1,y+p.top,'roof',{sampleTop:(a,b)=>{
      const r=Math.hypot(a-x,b-z);
      for(let j=1;j<curve.length;j++){
        const [b0,r0]=curve[j-1],[b1,r1]=curve[j];
        if(r<=r1&&r1>r0)return y+b0+(b1-b0)*(r-r0)/(r1-r0);
      }
      return y+p.eave;
    }}));
  }
