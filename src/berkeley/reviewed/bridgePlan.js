const plan={"route":"suspension","axis":[-0.09752692402296033,0.9952328868614722],"center":[-19.59380785651596,-20.716294112165038],"span":1279.6270503869687,"width":29.458452268077238,"top":[228.97999572753906,229.0],"cable":[0.00034460480273636396,0.0004388293161423664,86.14184690149179],"deck":[-1.6786448526809777e-05,0.0002695465581005619,81.69924983890506],"rail":[-14.112701178895804,13.321233618659175],"bars":[116.5,152.5,187.5,220.17455292658443],"hangerStep":15.215541621724189,"hangerPhase":-0.02625271559880677,"measuredWater":0.009999999776482582,"evidence":{"classifiedDeck":2021,"mainDeck":1019,"cableBins":94,"deckMAE50":0.06971300549227522,"cableMAE50":0.4034455226387337,"hangerReturns":2342,"hangerPeak":0.8265518005347715,"arcReturns":16379,"sourceCount":106528}};

// Match the projected centre and north tower used by sites.js. The survey
// axis is in a different frame. Keep the road visible beneath the minimap.
import {projection} from '../projection.js';
const frame=projection();
frame.center(37.81975427,-122.47854393);
const [x,z]=frame.position(37.825498105,-122.4792127566);
const length=Math.hypot(x,z);
const point=(s,u)=>[(s*x-u*z)/length,(s*z+u*x)/length];

// East sidewalk only. OFM 20261227 transportation, z14 2617/6330
// and 2617/6329. Fit turns to the wider modeled tower legs. Keep
// the same sections for both map edges, the slab and its support.
import {box as railBox} from '../../climb/solids.js';
// Retain the authored distance and pitch. On this one registered
// approach project the sight line onto the walk, not the traffic lane.
// The original marker, other bearings and explicit headings stay intact.
export function eastBearing(chart,focus,px,pz){
 if(!Number.isFinite(focus?.[0])||!Number.isFinite(focus[1])||Math.abs(focus[0]-37.824732102)>1e-8||
    Math.abs(focus[1]+122.479070029)>1e-8)return;
 const [cx,cz]=chart.position(37.81975427,-122.47854393);
 const [sx,sz]=point(422,11.85);
 if(Math.hypot(px-cx-sx,pz-cz-sz)>.05)return;
 return Math.atan2(x,z);
}
const half=plan.span/2;
const knots=[
 [-1301.8,69],[-1276.6,52.4],[-1251.2,39.1],[-1226.6,28.5],
 [-1199.7,20.1],[-1176.1,15.2],[-1153,12.1],[-1130.2,10.9],
 [-978.7,11.6],[-half-17,11.8],[-half-7,22.7],[-half+7,22.7],
 [-half+14.7,11.85],[half-14.7,11.85],[half-7,22.7],[half+7,22.7],
 [half+17,11.8],[983.7,9.2]
];
const sections=[];
for(let i=1;i<knots.length;i++){
 const [a,u]=knots[i-1],[b,v]=knots[i],n=Math.ceil((b-a)/7.5);
 for(let k=0;k<n;k++)sections.push([a+(b-a)*k/n,u+(v-u)*k/n]);
}
sections.push(knots.at(-1));
const first=sections[0][0],last=sections.at(-1)[0];
// At the north dogleg the section is oblique to travel. Widen the
// two short transitions between the last hanger and tower leg.
// Keep both straight tie-ins and the surveyed center stations fixed.
const width=s=>{
 const d=s-half;
 if(d> -14.7+.001&&d<17-.001)return 1.53;
 return Math.abs(Math.abs(s)-half)<14.6?1.24:1.04;
};
const edge=k=>sections.map(([s,u])=>point(s,u+k*width(s)));
plan.rings=[edge(-1).concat(edge(1).reverse())];
plan.walkMap=(ctx,x,z)=>{
 ctx.save();ctx.translate(x,z);ctx.beginPath();
 plan.rings[0].forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));
 ctx.closePath();ctx.fillStyle='#efcea0';ctx.fill();
 ctx.lineWidth=.23;ctx.strokeStyle='#993e2a';ctx.stroke();ctx.restore();
};
const road=s=>(plan.deck[0]*s+plan.deck[1])*s+plan.deck[2];
plan.mountEast=(T,node,store,origin,district,cx,cz,dx,dz)=>{
 const previous=node.userData.eastWalk;
 const local=(s,u)=>[cx+s*dx-u*dz,cz+s*dz+u*dx];
 const grade=(s,u)=>{
  const [a,b]=local(s,u),g=district.ground(a,b);
  const paved=district.roadHeight(a,b);
  return origin.y+Math.max(g,Number.isFinite(paved)?paved:g)+.035;
 };
 const south=grade(...sections[0]),north=grade(...sections.at(-1));
 function height(s,u){
  if(Math.abs(s)<=half)return road(s)+.145;
  const sign=Math.sign(s),r=half*sign;
  const end=sign<0?first:last,t=(s-r)/(end-r);
  const h=road(r)+.145,delta=(sign<0?south:north)-h;
  // Preserve the surveyed tangent at the tower, easing toward the
  // measured endpoint. Never pull an intermediate span to bay water.
  const slope=(2*plan.deck[0]*r+plan.deck[1])*(end-r);
  const y=h+t*(slope+t*(delta-slope));
  return t>.8?Math.max(y,grade(s,u)):y;
 }
 const rows=sections.map(([s,u])=>[s,u,width(s),height(s,u)]);
 const key=[cx,cz,dx,dz,origin.x,origin.z,...rows.map(r=>r[3])];
 if(previous&&key.every((v,i)=>Math.abs(v-previous.userData.key[i])<.002)){
  for(const q of previous.userData.guards)store.add(q);
  return;
 }
 if(previous){previous.removeFromParent();previous.geometry.dispose();previous.material.dispose()}
 const guards=[],pos=[],rgb=[],ink=new T.Color();
 function face(a,b,c,d,col){
  ink.set(col);
  for(const p of [a,b,c,a,c,d]){pos.push(...p);rgb.push(ink.r,ink.g,ink.b)}
 }
 const pt=([s,u,w,h],k,y=0,d=0)=>[s,h+y,u+k*(w+d)];
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i];
  face(pt(a,-1),pt(a,1),pt(b,1),pt(b,-1),i%3===0?'#acaaa0':'#b4b1a6');
  face(pt(a,-1,-.28),pt(b,-1,-.28),pt(b,1,-.28),pt(a,1,-.28),'#713b31');
  // Transverse joints stay within the raised wearing surface.
  const joint=[a[0]+.033,a[1]+.033*(b[1]-a[1])/(b[0]-a[0]),
    a[2]+.033*(b[2]-a[2])/(b[0]-a[0]),a[3]+.033*(b[3]-a[3])/(b[0]-a[0])];
  face(pt(a,-1,.003),pt(a,1,.003),pt(joint,1,.003),pt(joint,-1,.003),'#70695e');
  for(const k of [-1,1]){
   const A=pt(a,k),B=pt(b,k);
   face(A,B,pt(b,k,-.28),pt(a,k,-.28),'#ad4029');
   if(Math.abs((a[0]+b[0])/2)>half-15){
    face(pt(a,k,-.28,-.14),pt(b,k,-.28,-.14),pt(b,k,-.88,-.14),pt(a,k,-.88,-.14),'#893421');
    face(pt(a,k,-.88,-.24),pt(b,k,-.88,-.24),pt(b,k,-.88,-.04),pt(a,k,-.88,-.04),'#b44629');
   }
   const [ax,az]=local(A[0],A[2]),[bx,bz]=local(B[0],B[2]);
   const top=k>0?1.22:1.02;
   const len=Math.hypot(bx-ax,bz-az);
   // The box retains conservative bounds for indexing. Its cap follows
   // the drawn top rail, including on the downhill return from the tower.
   const ox=origin.x+ax,oz=origin.z+az,ex=(bx-ax)/(len*len),ez=(bz-az)/(len*len);
   const low=A[1]+top,rise=B[1]-A[1];
   guards.push(railBox(ox+(bx-ax)/2,oz+(bz-az)/2,len/2+.025,.055,
    -Math.atan2(bz-az,bx-ax),Math.min(A[1],B[1])-.28,Math.max(A[1],B[1])+top,'wall',{
     noGrip:true,sampleTop(x,z){
      return low+rise*Math.max(0,Math.min(1,(x-ox)*ex+(z-oz)*ez));
     }
    }));
   for(const h of [.12,top-.08]){
    const p=pt(a,k,h,-.045),q=pt(b,k,h,-.045),r=pt(b,k,h,.045),t=pt(a,k,h,.045);
    const up=p=>[p[0],p[1]+.08,p[2]];
    face(p,q,up(q),up(p),'#b23b23');face(t,r,up(r),up(t),'#a43522');
    face(up(p),up(q),up(r),up(t),'#df603b');face(p,t,r,q,'#742b20');
   }
   const n=Math.ceil(len/(k>0?.29:1.8));
   for(let j=0;j<n;j++){
    const f=(j+.5)/n,s=A[0]+f*(B[0]-A[0]),y=A[1]+f*(B[1]-A[1]),u=A[2]+f*(B[2]-A[2]);
    const d=(B[2]-A[2])*.026/len,e=(B[0]-A[0])*.026/len;
    // A single flat picket disappears when looking along a bay.
    // Return the steel edges down to the knee rail and keep its faces clear.
    if(s<400||s>half+17){
     face([s-e,y,u-d],[s+e,y,u+d],[s+e,y+top-.08,u+d],[s-e,y+top-.08,u-d],'#a63622');
     continue;
    }
    const slant=(B[1]-A[1])*.026/len;
    const section=(v,h)=>[s+v*e,y+h+v*slant,u+v*d];
    for(const [bottom,end] of [[0,.12],[.20,top-.08]]){
     face(section(-1,bottom),section(1,bottom),section(1,end),section(-1,end),'#a63622');
     if(j%5===0||k<0)for(const v of [-1,1]){
      const lip=h=>[s+v*e,y+h+v*slant,u+v*d+k*.04];
      face(section(v,bottom),lip(bottom),lip(end),section(v,end),v<0?'#852d20':'#bf492a');
     }
    }
   }
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 geo.computeVertexNormals();geo.computeBoundingSphere();
 const walk=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.89,side:T.DoubleSide}));
 walk.receiveShadow=true;walk.name='East sidewalk';node.add(walk);
 walk.userData.key=key;walk.userData.guards=guards;
 for(const q of guards)store.add(q);
 node.userData.eastWalk=walk;
 node.userData.eastHeight=(s,u)=>{
  if(s<first||s>last)return;
  let lo=0,hi=rows.length-1;
  while(hi-lo>1){const m=(lo+hi)>>1;if(rows[m][0]<=s)lo=m;else hi=m}
  const a=rows[lo],b=rows[hi],t=(s-a[0])/(b[0]-a[0]);
  if(Math.abs(u-a[1]-t*(b[1]-a[1]))<=a[2]+t*(b[2]-a[2]))return a[3]+t*(b[3]-a[3]);
 };
};
export default plan;
