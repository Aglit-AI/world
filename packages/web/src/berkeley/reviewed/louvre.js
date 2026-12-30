// Cour Napoléon, local east and south axes rotated to the palace.
// Dimensions and glazing: https://www.louvre.fr/decouvrir/le-palais/une-pyramide-pour-symbole
// Basin layout and alignment estimated from overhead geometry. West threshold, upper landing and partial receiving floor.
import * as T from 'three';
import {G} from '../../core.js';
import {addBench} from '../../worlds/earth/benches.js';
import {box} from '../../mechanics/climb/solids.js';

const pyramids=[[0,0,17.6,21.6,18],[0,-46,3.97,4.86,4],[45.8,0,3.97,4.86,4],[0,46,3.97,4.86,4]];
// Cour Napoléon. OSM ways 53815251–256 and 53815258, © OpenStreetMap
// contributors (ODbL). Fit the diagonals to the existing pyramid frame.
// Basin corners and the paving courses are estimates in local metres.
const pools=[
  [[18.25,-17.75],[18.25,17.75],[36,0]],
  ...[-1,1].flatMap(k=>[
    [[-37.4,37.4*k],[-1.1,37.4*k],[-19.25,19.25*k]],
    [[-17.75,18.25*k],[17.75,18.25*k],[0,36*k]],
    [[1.1,37.4*k],[37.4,37.4*k],[37.4,1.1*k]]
  ])
];
// https://www.openstreetmap.org/way/53815252 (2018-04-05) and five
// adjoining walls give 0.5 m. Infer the same on 53815255 by symmetry.
// Rounded granite seat, recessed toe, shallow freeboard and visitor use:
// https://www.ksl.com/article/46232504/the-louvre-museum-welcomed-81-million-visitors-in-2017
// https://www.santemagazine.fr/sante/dossiers/physiologie/comment-bien-supporter-la-chaleur-172308
// https://cdn.getyourguide.com/img/tour/648e03380586c.jpeg/148.jpg
// Capture dates unknown. Section widths and operating level estimated.
// Keep the palace fit of the existing paths (about 2 m off cadastral northing).
const paving=.065,lip=paving+.5,coping=.58,level=lip-.065;

// Only the three broad, paved outer runs facing the Denon approach.
// Stay clear of the mitres, diagonal walks and satellite pyramids.
// The seat registry searches within 4 m per axis, so divide the continuous
// stone into short spans. A replacement batch retires on every rebase.
function seatEdges(p,o,cx,cz,y){
  const state=entrances.get(p);
  if(!state)return;
  const {root}=state;
  if(!state.seats){
    root.addEventListener('removed',()=>state.seats.removeFromParent());
  }else state.seats.removeFromParent();
  const owner=state.seats=new T.Group();
  root.add(owner);
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
  const matrix=new T.Matrix4(),scale=new T.Vector3((3+.58)/2.78,(lip-paving)/.52,1);
  const seat=seat489;
  const pose=new T.Matrix4().makeRotationY(p.yaw);
  pose.scale(new T.Vector3(seat.w/2.78,seat.h/.52,1));
  pose.setPosition(cx+c*seat.x+s*seat.z,y+low464,cz+c*seat.z-s*seat.x);
  addBench(owner,pose,o);
  function edge([x,z],[a,b]){
    const length=Math.hypot(a-x,b-z),du=(a-x)/length,dv=(b-z)/length;
    matrix.makeRotationY(p.yaw+Math.atan2(-dv,du)).scale(scale);
    for(let i=0;i<10;i++){
      const t=length/2+(i-4.5)*3;
      const u=x+du*t+dv*.28,v=z+dv*t-du*.28;
      matrix.setPosition(cx+c*u+s*v,y+paving,cz+c*v-s*u);
      addBench(owner,matrix,o);
    }
  }
  for(const basin of p.pools){
    const [a,b,d]=basin;
    if(a[1]!==37.4||b[1]!==37.4)continue;
    edge(a,b);
    if(b[0]===d[0])edge(b,d);
  }
}
// Inner and outer edges satisfy |u| + |v| = 36 and 38.5 respectively.
// Clip the mitres at the axes. Never extend an end under a satellite.
const walks=[-1,1].flatMap(k=>[
  [[0,36*k],[36,0],[38.5,0],[0,38.5*k]],
  [[0,36*k],[-18,18*k],[-19.25,19.25*k],[0,38.5*k]]
]);
function rim(basin){
  const lengths=basin.map(([x,z],i)=>{
    const [a,b]=basin[(i+1)%3];
    return Math.hypot(a-x,b-z);
  });
  const perimeter=lengths.reduce((a,b)=>a+b,0);
  const [x,z]=basin.reduce(([u,v],[a,b],i)=>{
    const w=lengths[(i+1)%3]/perimeter;
    return [u+a*w,v+b*w];
  },[0,0]);
  const [[a,b],[c,d]]=basin,r=Math.abs((x-a)*(d-b)-(z-b)*(c-a))/lengths[0];
  return (inset,h)=>basin.map(([u,v])=>[u+(x-u)*inset/r,h,v+(z-v)*inset/r]);
}
// OSM 53815259–61, © OpenStreetMap contributors. Axial points,
// not faces, toward the central glass. Keep the reviewed centres.
const satelliteR=w=>w*Math.SQRT2;
const plan={yaw:-.361,pyramids,pools};
// The reviewed footprint uses district axes, not the rotated courtyard grid.
plan.footprint=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>{
  const c=Math.cos(plan.yaw),s=Math.sin(plan.yaw),w=pyramids[0][2];
  return [w*(u*c+v*s),w*(v*c-u*s)];
});
export default plan;

export function covers(b,x,z){
  const ring=b.rim?.[0];if(!ring?.length)return false;
  const c=Math.cos(plan.yaw),s=Math.sin(plan.yaw);
  let l=Infinity,r=-Infinity,t=Infinity,d=-Infinity;
  for(const [u,v] of ring){
    const a=(u-x)*c-(v-z)*s,h=(u-x)*s+(v-z)*c;
    l=Math.min(l,a);r=Math.max(r,a);t=Math.min(t,h);d=Math.max(d,h);
  }
  return pyramids.some(([a,h,w])=>{
    const tol=w>10?5:2.3;
    const extent=w>10?w:satelliteR(w);
    return Math.max(Math.abs((l+r)/2-a),Math.abs((t+d)/2-h))<tol&&
      Math.max(Math.abs((r-l)/2-extent),Math.abs((d-t)/2-extent))<tol;
  });
}

// Cour Napoléon west entrance. Two rows of the actual diamond grid
// determine the rake and head. One descent to the receiving floor.
// https://www.louvre.fr/decouvrir/le-palais/une-pyramide-pour-symbole
// October 2025 photographs and fit assumptions in reviews/louvre-pyramid.md.
const bay=17.6/18,gate=-16*bay,half=4*bay,side=6*bay,deck=.16,stop=-6;
const jamb=1.02,head=2.34,travel=1.055;
// Louvre visitor guide, May 2021, pp. 8–9 and 16. One representative
// upper checkpoint only. Position and clearances fitted to this deck.
// https://api-www.louvre.fr/sites/default/files/2021-05/Venir_au_Louvre_en_metro_0.pdf
// Upper screening and descent, Louvre visitor guide pp. 8–9, 16.
// https://api-www.louvre.fr/sites/default/files/2025-08/2025-09-01_Plan_Louvre_FR_0.pdf
// RDC to -2 only. Estimated local fit of one stationary stepped lane and
// its lower receiving apron. No intermediate exit or full gallery implied.
const count464=40,step464=.32,rise464=.18,axis464=-2.5,radius464=.98;
const low464=deck-count464*rise464,toe464=stop+count464*step464;
const end464=toe464+6,left464=axis464-radius464,right464=axis464+radius464;
// West information point, Hall Napoléon. One of the two covered
// counters opened in 2016. Fit relative to the existing stair, not a survey.
// https://presse.louvre.fr/the-pyramid-project/?lang=en
// https://api-www.louvre.fr/sites/default/files/2021-02/point-d-information.jpg
const west489=-25,passL489=-.92,passR489=4.74,soffit489=low464+5.05;
const seat489={x:-13,z:-4.48,w:2.78,d:.82,h:.47};
const fixtures489=[];
const hits489=[];
function fit489(x,z,y,w,d,h,tint,kind){
  fixtures489.push([x,z,low464+y,w,d,h,tint]);
  if(kind)hits489.push([x,low464+y,z,w,h,d,kind]);
}
// Smoked oak seating in the hall, Le Parisien 6 July 2016.
// Same seat contact, surface and prompt dimensions after each rebase.
{
  const {x,z,w,d,h}=seat489;
  fit489(x,z,0,w-.22,d-.20,.09,0x332721);
  fit489(x,z,.09,w,d,h-.09,0x634934);
  for(let j=0;j<5;j++)
    fit489(x,z-d/2+(j+.5)*d/5,h,w,d/5-.006,.003,j%2?0x78563d:0x715139);
  hits489.push([x,low464,z,w,h,d,'furniture']);
}
const chalk489=0xd9cbbc,bronze489=0x493634;
for(const k of [-1,1]){
  // Pier cheeks and recessed dark case. Keep the west slice closed
  // to the unmodelled desk back-of-house.
  fit489(-24.18,k*(side-.16+3.05)/2,0,1.64,side-.16-3.05,5.05,chalk489,'partition');
  fit489((stop+west489)/2,k*(side-.08),0,stop-west489,.16,5.05,0xc6b8a5,'partition');
  fit489(-23.98,k*1.39,1.04,.12,.78,.47,0x262829);
  fit489(-23.97,k*1.39,.94,.18,.18,.12,0x252426);
  fit489(-23.48,k*1.29,.98,.33,.56,.065,0xede9db);
  fit489(-23.47,k*1.29,1.045,.31,.54,.026,0xa5babb);
}
// Public desk, bronze toe, stepped worktop and the recessed face.
fit489(-24.95,0,0,.10,6.10,5.05,bronze489,'partition');
fit489(-24.14,0,0,1.52,6.10,.82,bronze489);
fit489(-23.96,0,.82,1.14,6.08,.12,0x362726);
fit489(-23.89,0,.94,1.20,6.08,.04,0x684735);
fit489(-23.39,0,.035,.035,6.04,.046,0xb19b77);
fit489(-24.1,0,3.31,1.60,6.1,1.74,chalk489);
fit489(-23.28,0,3.31,.17,6.84,.51,0xeee2ca);
fit489(-23.29,0,4.13,.035,5.6,.10,0x726055);
hits489.push([-24.095,low464,0,1.61,.98,6.10,'furniture']);
// Low returns at the stairs stay solid to either side of the passage.
for(const [a,b] of [[-side,passL489],[passR489,side]]){
  hits489.push([stop-.04,low464,(a+b)/2,.08,soffit489-low464,b-a,'partition']);
}
function reception489(root,frame,quad){
  function block(x,z,y,w,d,h,color){
    const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2;
    const p=[a,y,l],q=[b,y,l],s=[b,y,r],t=[a,y,r];
    const P=[a,y+h,l],Q=[b,y+h,l],S=[b,y+h,r],T0=[a,y+h,r];
    quad(frame,p,P,Q,q,color);quad(frame,q,Q,S,s,color);
    quad(frame,s,S,T0,t,color);quad(frame,t,T0,P,p,color);
    quad(frame,P,T0,S,Q,color);quad(frame,p,q,s,t,color);
  }
  for(const row of fixtures489)block(...row);
  // Back face of the stair abutment, visible only from the west.
  quad(frame,[stop-.08,low464,-side],[stop-.08,soffit489,-side],
    [stop-.08,soffit489,passL489],[stop-.08,low464,passL489],chalk489);
  quad(frame,[stop-.08,low464,passR489],[stop-.08,soffit489,passR489],
    [stop-.08,soffit489,side],[stop-.08,low464,side],chalk489);
  // Frusta are open to the floor. Four sloping returns to a light well.
  const dx=(stop-west489)/8,dz=side/3;
  for(let i=0;i<8;i++)for(let j=0;j<6;j++){
    const x=west489+(i+.5)*dx,z=-side+(j+.5)*dz;
    const rim=(k,h)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>
      [x+a*dx*k,h,z+b*dz*k]);
    const a=rim(.5,soffit489),b=rim(.19,soffit489+.32);
    for(let k=0;k<4;k++)quad(frame,a[k],a[(k+1)%4],b[(k+1)%4],b[k],k%2?0xcdbfa9:0xeadfc9);
    quad(frame,...b,0xf4e3bc);
    block(x,z,soffit489+.27,.32,.30,.045,0xfff9df);
  }
  // Opaque stems and two opal counter lights.
  const bulb=new T.SphereGeometry(.092,12,8),opal=new T.MeshBasicMaterial({color:0xfff6e7});
  for(const k of [-1,1]){
    block(-23.78,k*2.18,low464+.98,.032,.032,.55,0xab9173);
    const light=new T.Mesh(bulb,opal);
    light.position.set(-23.78,low464+1.59,k*2.18);root.add(light);
  }
  const c=document.createElement('canvas');c.width=1024;c.height=256;
  const ctx=c.getContext('2d');
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='#eee2ca';ctx.fillRect(0,0,1024,128);
  ctx.fillStyle='#2d2827';ctx.font='bold 53px sans-serif';
  ctx.fillText('M U S É E   D U   L O U V R E',512,64);
  ctx.fillStyle='#493634';ctx.fillRect(0,128,1024,128);
  ctx.fillStyle='#f8ebd2';ctx.font='64px serif';ctx.fillText('Information',512,192);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshLambertMaterial({map:tex});
  for(const [x,y,w,h,v] of [[-23.188,3.56,6.60,.48,.5],[-24.89,2.30,3.8,.49,0]]){
    const geo=new T.PlaneGeometry(w,h),uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setY(i,v+uv.getY(i)*.5);
    const sign=new T.Mesh(geo,mat);
    sign.rotation.y=Math.PI/2;sign.position.set(x,low464+y,0);root.add(sign);
  }
  for(const x of [-20.9,-11.1]){
    const lamp=new T.PointLight(0xffefd3,27,10,2);
    lamp.position.set(x,soffit489-.32,0);root.add(lamp);
  }
}
const bands464=[[west489,end464,-side,side]];
function below489(p){
  const state=entrances.get(p);
  return !!state?.origin&&G.player?.pos?.y-state.origin.y-state.root.position.y<soffit489;
}
function tread464(x){
  const n=Math.min(count464,Math.max(0,Math.floor((x-stop)/step464)+1));
  return deck-n*rise464;
}
function base464(x,z){
  if(x>=stop&&x<=end464&&Math.abs(z)<=side)
    return x<toe464&&z>=left464&&z<=right464?tread464(x):low464;
}
export function surface464(p,dx,dz){
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
  const x=dx*c-dz*s,z=dx*s+dz*c;
  if(x>=west489&&x<stop&&Math.abs(z)<=side&&below489(p))return low464;
  return base464(x,z);
}
function flight464(frame,glass,bar,quad){
  const steel=0x8d9292,black=0x383939;
  const strip=(a,b,l,r,y,color)=>quad(frame,[a,y,l],[a,y,r],[b,y,r],[b,y,l],color);
  for(const [a,b] of [[-side,left464],[right464,side]]){
    quad(glass,[stop,deck,a],[stop,deck,b],[stop,1.23,b],[stop,1.23,a],0xb4d3d8);
    bar([stop,1.23,a],[stop,1.23,b],.066,steel);
    const spans=Math.ceil((b-a)/1.4);
    for(let i=0;i<=spans;i++){
      const v=a+(b-a)*i/spans;
      bar([stop,deck,v],[stop,1.23,v],.042,steel);
    }
  }
  for(let i=0;i<count464;i++){
    const a=stop+i*step464,b=a+step464,y=tread464((a+b)/2);
    strip(a,b,left464,right464,y+.001,steel);
    strip(b-.026,b,left464+.045,right464-.045,y+.002,0xe1c889);
    quad(frame,[a,y,left464],[a,y,right464],[a,y+rise464,right464],[a,y+rise464,left464],0x5b6061);
    for(let k=1;k<5;k++)strip(a+k*.05,a+k*.05+.009,left464+.04,right464-.04,y+.002,0x62686a);
  }
  // Reveal the actual cut faces below the rim. Only the stair mouth
  // interrupts the west edge of the receiving apron.
  function reveal(x,z,u,v){
    const a=[x,deck,z],b=[u,deck,v];
    quad(frame,[x,low464,z],[u,low464,v],b,a,0xc9bfae);
    bar(a,b,.085,steel);
    bar([x,low464+.09,z],[u,low464+.09,v],.12,0x827968);
  }
  for(const v of [left464,right464]){
    for(let i=0;i<count464;i++){
      const a=stop+i*step464,b=a+step464,y=tread464((a+b)/2);
      quad(frame,[a,low464,v],[b,low464,v],[b,y,v],[a,y,v],0x999995);
    }
    const z=v+(v===left464?.072:-.072);
    quad(glass,[stop,deck,z],[toe464,low464,z],[toe464,low464+1,z],[stop,deck+1,z],0xa2c2c9);
    bar([stop,deck+1,z],[toe464,low464+1,z],.092,black);
    bar([stop,deck,z],[toe464,low464,z],.096,steel);
  }
  reveal(stop,-side,stop,left464);
  reveal(stop,right464,stop,passL489);
  reveal(stop,passR489,stop,side);
  quad(frame,[stop,soffit489,passL489],[stop,soffit489,passR489],
    [stop,deck,passR489],[stop,deck,passL489],0xc9bfae);
  bar([stop,deck,passL489],[stop,deck,passR489],.085,steel);
  for(const k of [-side,side])reveal(stop,k,end464,k);
  reveal(end464,-side,end464,side);
  strip(toe464,toe464+.48,left464,right464,low464+.003,steel);
}
export const well464=bands464;
const front455=gate-.12,scan455=-11,pass455=.77;
function checkpoint455(){
  const pieces=[];
  const hits=[],ink=0x41464b,steel=0x8a9092,paint=0xd7d7ce;
  // Sizes in local metres above the landing. No per-roller meshes.
  function block(x,z,y,w,d,h,color,solid=false){
    pieces.push([x,z,y,w,d,h,color]);
    if(solid)hits.push([x,deck+y,z,w,h,d]);
  }
  const x=scan455;
  for(const k of [-1,1]){
    const z=k*(pass455+.055);
    block(x,z,0,.61,.11,2.19,paint,true);
    block(x-.309,z,.05,.008,.086,2.08,steel);
    block(x,z,.005,.62,.12,.09,ink);
  }
  block(x,0,2.19,.61,2*pass455+.22,.045,paint,true);
  block(x-.312,0,2.20,.015,.52,.025,ink);
  // Bag conveyor, pale housing, two dark flexible tunnel curtains.
  const belt=-1.63;
  block(x,belt,0,1.44,1.12,.72,steel,true);
  block(x,belt,.72,3.92,1.08,.105,ink,true);
  for(const k of [-1,1]){
    block(x,belt+k*.493,.825,1.44,.134,.72,paint,true);
    block(x,belt+k*.517,.78,3.93,.046,.11,steel);
    for(const m of [-1,1]){
      block(x+k*1.78,belt+m*.443,0,.06,.06,.72,steel,true);
      block(x+k*1.78,belt+m*.443,0,.095,.095,.042,ink);
    }
    for(let j=0;j<11;j++)
      block(x+k*(.774+j*.11),belt,.825,.084,.965,.024,steel);
    block(x+k*.67,belt,.843,.035,.846,.702,ink);
    for(let i=-4;i<=4;i++)block(x+k*.691,belt+i*.092,.85,.008,.012,.69,0x26282a);
  }
  block(x,belt,1.545,1.44,1.12,.24,paint,true);
  block(x-.73,belt,1.6,.022,.54,.1,steel);
  // Mat and sill sit above the tile, within the walkable tolerance.
  block(front455+1.2,0,0,2.26,2.58,.008,0x666968);
  block(front455,0,0,.135,2*jamb,.012,steel);
  return {pieces,hits};
}
const screen455=checkpoint455();
function screening455(quad,group){
  for(const [x,z,y,w,d,h,color] of screen455.pieces){
    const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,t=deck+y,u=t+h;
    const p=[l,t,a],q=[r,t,a],s=[r,t,b],v=[l,t,b];
    const P=[l,u,a],Q=[r,u,a],S=[r,u,b],V=[l,u,b];
    quad(group,p,P,Q,q,color);quad(group,q,Q,S,s,color);
    quad(group,s,S,V,v,color);quad(group,v,V,P,p,color);
    quad(group,P,V,S,Q,color);
    if(y>0)quad(group,p,q,s,v,color);
  }
}

const entrances=new WeakMap();
function entrance(root,p,bar,quad,tri,frame,glass){
  const dark=0x394147,trim=0x879197,clear=0xb4d3d8;
  const front=front455;
  screening455(quad,frame);
  // The inclined edges return to the recessed glazed screen.
  for(const s of [-1,1]){
    const a=[-17.6,.22,s*side],b=[gate,2.62,s*half],c=[gate,deck,s*half];
    tri(glass,a,b,c,clear);
    tri(glass,a,c,[-17.6,deck,s*side],clear);
    bar(a,b,.132,dark);
    bar(c,b,.09,dark);
    const wing=(z,y)=>[gate,y,s*z];
    for(const [l,r] of [[jamb,2.04],[2.04,3.06],[3.06,half]]){
      quad(glass,wing(l,deck),wing(l,head),wing(r,head),wing(r,deck),clear);
      bar(wing(l,deck),wing(l,head),.058,dark);
    }
    bar(wing(jamb,deck+.06),wing(half,deck+.06),.09,trim);
    // Return the glass balustrade around the supported top landing.
    const u=gate+.1,v=s*side;
    quad(glass,[u,deck,v],[stop,deck,v],[stop,1.23,v],[u,1.23,v],clear);
    bar([u,1.23,v],[stop,1.23,v],.064,trim);
    quad(glass,[gate,deck,s*half],[u,deck,v],[u,1.23,v],[gate,1.23,s*half],clear);
    bar([gate,1.23,s*half],[u,1.23,v],.064,trim);
    for(let i=0;i<=6;i++){
      const x=u+(stop-u)*i/6;
      bar([x,deck,v],[x,1.23,v],.035,trim);
    }
  }
  flight464(frame,glass,bar,quad);
  reception489(root,frame,quad);
  // The fascia itself carries the photographed museum lettering.
  const canvas=document.createElement('canvas');
  canvas.width=1536;canvas.height=64;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#303540';ctx.fillRect(0,0,1536,64);
  ctx.fillStyle='#ece6d9';ctx.font='bold 48px sans-serif';ctx.textAlign='center';
  Array.from('MUSÉE DU LOUVRE').forEach((ch,i)=>ctx.fillText(ch,768+(i-7)*74,51));
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const lintel=new T.Mesh(new T.BoxGeometry(.2,.28,half*2),new T.MeshLambertMaterial({map}));
  lintel.position.set(gate-.05,2.48,0);
  root.add(lintel);

  // The paired door motion is a fit. One transform drives the glazing,
  // metalwork and registered swept contacts, including after a rebase.
  const state={root,shift:0,contacts:[]};
  entrances.set(p,state);
  const metal=new T.MeshStandardMaterial({color:0x666d70,metalness:.43,roughness:.35});
  const pane=new T.MeshPhongMaterial({color:0xbad5db,transparent:true,opacity:.27,
    side:T.DoubleSide,depthWrite:false,forceSinglePass:true});
  const leaves=[-1,1].map(s=>{
    const leaf=new T.Group();
    leaf.name='Louvre · Pyramide · '+(s<0?'nord':'sud');
    const panel=new T.Mesh(new T.PlaneGeometry(jamb-.084,head-deck-.15),pane);
    panel.rotation.y=-Math.PI/2;panel.position.y=(head+deck)/2;
    panel.userData.glass=true;leaf.add(panel);
    function rail(y,z,w,h,d){
      const part=new T.Mesh(new T.BoxGeometry(w,h,d),metal);
      part.position.set(0,y,z);leaf.add(part);
    }
    for(const sign of [-1,1]){
      rail((head+deck)/2,sign*(jamb/2-.022),.065,head-deck,.042);
      rail(sign>0?head-.038:deck+.038,0,.064,.076,jamb-.086);
    }
    root.add(leaf);
    leaf.position.set(front,0,s*jamb/2);
    return leaf;
  });
  let phase=0,last=0,held=false;
  // The physical leaf plane, not the fixed sidelights, is the threshold.
  const landing={id:'controle',name:'Contrôle de sécurité',kind:'hall',
    x:front,z:-side,w:stop-front,d:2*side,labelAt:[-8.5,0]};
  const fixed=screen455.hits.filter(([,y])=>y-deck<2);
  const footprints=fixed.map(([x,,z,w,,d])=>({kind:'furniture',points:[
    [x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]}));
  // The recessed entrance is narrower than the landing.
  for(const k of [-1,1]){
    fixed.push([gate,deck,k*(half+jamb)/2,.1,2.62-deck,half-jamb]);
    fixed.push([gate+.05,deck,k*(side+half)/2,.11,1.23-deck,side-half]);
    footprints.push({kind:'partition',points:[[front,k*jamb],[gate+.105,k*jamb],
      [gate+.105,k*side],[front,k*side]]});
  }
  const liveLeaves=shift=>[-1,1].map(k=>[front,deck,k*(jamb/2+shift),.068,head-deck,jamb]);
  const reviewObstacles=()=>fixed.concat(liveLeaves(travel));
  const plans=[{building:'louvre-pyramide',id:'1',revision:2,floorLabel:'RDC',y:deck,
    source:'https://api-www.louvre.fr/sites/default/files/2021-05/Venir_au_Louvre_en_metro_0.pdf#page=8',
    partial:true,excerpt:true,estimated:true,trainingEligible:false,mapOrigin:'generated-collision',
    rooms:[landing],doors:[[front,0,0,2*jamb]],furniture:[],footprints,
    features:[{kind:'exit',id:'west',name:'Cour Napoléon',publicEntry:true,
      x:front,z:0,outdoors:true,to:[]}]}];
  const upper=plans[0],mid=(stop+toe464)/2,link='pyramide-hall';
  upper.revision=3;
  const lower={building:upper.building,id:'-2',revision:3,floorLabel:'Niveau −2',y:low464,
    partial:true,excerpt:true,estimated:true,trainingEligible:false,mapOrigin:'generated-collision',
    source:'https://api-www.louvre.fr/sites/default/files/2025-08/2025-09-01_Plan_Louvre_FR_0.pdf',
    rooms:[{id:'hall',kind:'hall',name:'Hall Napoléon',x:toe464,z:-side,w:end464-toe464,d:2*side,
      labelAt:[toe464+3,1]}],features:[],doors:[],furniture:[],footprints:[]};
  plans.push(lower);
  const downHits=[];
  for(const [a,b] of [[-side,left464],[right464,side]]){
    lower.rooms.push({kind:'hall',x:stop,z:a,w:toe464-stop,d:b-a,name:''});
    fixed.push([stop,deck,(a+b)/2,.08,1.07,b-a]);
  }
  for(const v of [left464,right464]){
    const z=v+(v===left464?.072:-.072);
    downHits.push([mid,low464,z,toe464-stop,deck-low464+1,.095]);
    fixed.push([mid,deck,z,toe464-stop,1,.095]);
  }
  lower.footprints.push({kind:'partition',points:[[stop,left464],[mid,left464],[mid,right464],[stop,right464]]});
  downHits.push([(stop+mid)/2,low464,axis464,mid-stop,deck-low464,2*radius464]);
  lower.revision=4;
  lower.rooms.push({id:'information',kind:'hall',name:'Information',x:west489,z:-side,
    w:stop-west489,d:2*side,labelAt:[-18,0]});
  lower.doors.push([stop,(passL489+passR489)/2,0,passR489-passL489]);
  for(const [x,y,z,w,h,d,kind] of hits489){
    downHits.push([x,y,z,w,h,d]);
    const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2;
    lower.footprints.push({kind,points:[[a,l],[b,l],[b,r],[a,r]]});
  }
  const reviewLower=()=>downHits;
  for(const f of plans){
    const top=f===upper;
    f.rooms.push({kind:'stairs',x:top?stop:mid,z:left464,w:mid-stop,d:2*radius464,name:''});
    f.features.push({kind:'stairs',connectionId:link,id:link+'-'+f.id,to:[top?lower.id:upper.id],
      x:top?stop-.65:toe464+.65,z:axis464,name:top?'Hall Napoléon':'Pyramide · Sortie'});
  }
  root.userData.mapAt=(dx,dz,y)=>{
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw),x=dx*c-dz*s,z=dx*s+dz*c;
    if(x>=west489&&x<stop&&Math.abs(z)<side&&Math.abs(y-low464)<=.9)
      return {building:upper.building,name:'Pyramide du Louvre',room:'Information',
        plans,id:lower.id,x,z,planAngle:-p.yaw,outline:true,reviewObstacles:reviewLower,obstacles:downHits};
    if(x<=front||x>end464||Math.abs(z)>=side||x<gate+.105&&Math.abs(z)>=jamb)return;
    const flight=x>=stop&&x<toe464&&z>=left464&&z<=right464;
    const support=x<stop?deck:base464(x,z);
    if(support==null||Math.abs(y-support)>.9)return;
    const up=x<stop||flight&&x<mid;
    return {building:upper.building,name:'Pyramide du Louvre',room:flight?'Escalier':up?landing.name:'Hall Napoléon',
      plans,id:up?upper.id:lower.id,x,z,planAngle:-p.yaw,outline:true,
      reviewObstacles:up?reviewObstacles:reviewLower,obstacles:up?fixed.concat(liveLeaves(state.shift)):downHits};
  };
  root.userData.animateHall=(x,z)=>{
    const dx=x-root.position.x,dz=z-root.position.z;
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
    const normal=below489(p)?Infinity:Math.abs(dx*c-dz*s-front),lateral=Math.abs(dx*s+dz*c);
    held=normal<(held?3.6:3.1)&&lateral<(held?2.56:1.65);
    const now=performance.now(),dt=Math.min(.075,(now-last)*.001);last=now;
    const next=Math.max(0,Math.min(1,phase+dt*(held?2.05:-1.42)));
    if(next===phase)return;
    const proposed=travel*next*next*(3-2*next);
    // A stationary visitor can be alongside the sliding panel. Permit
    // retreat, but never sweep an outer stile into an occupied pocket.
    const oldEdge=jamb+state.shift,newEdge=jamb+proposed;
    if(normal<.45&&proposed>state.shift&&lateral>=oldEdge&&lateral<newEdge+.41)return;
    if(normal<.45&&proposed<state.shift&&lateral<=state.shift&&lateral>proposed-.41)return;
    phase=next;state.shift=proposed;
    leaves.forEach((leaf,i)=>{
      leaf.position.z=(i?1:-1)*(jamb/2+state.shift);
      state.contacts[i]?.(leaf.position.z);
    });
  };
}

// Denon side to the west landing. Clip the paving at the 38.5 m
// mitre and stop before the southern glass point at v=40.39. Reuse these
// same polygons for foot contact. No slab crosses a basin or ramp.
const approach=[
  [[-40.5,37.4],[-1.1,37.4],[0,38.5],[-40.5,38.5]],
  [[0,38.5],[1.1,37.4],[40,37.4],[40,38.5]],
  [[-40.5,38.5],[40,38.5],[40,40],[-40.5,40]],
  [[-40.5,40],[-6,40],[-6,41.3],[-40.5,41.3]],
  [[-40.5,0],[-37.4,0],[-37.4,37.4],[-40.5,37.4]],
  [[-37.4,-side],[-21,-side],[-21,side],[-37.4,side]],
  [[37.4,1.1],[40,1.1],[40,37.4],[37.4,37.4]],
  [[38.5,0],[40,0],[40,1.1],[37.4,1.1]]
];

// East stone axis and SE setts, OSM 1311376500 / 592234708.
// 8 July 2016 view from Pavillon de l’Horloge. Trim the two aprons
// against the actual diamond feet. All points in the reviewed frame.
function apron394(distance,w,width,swap){
  const r=satelliteR(w);
  const section=(a,b,c,d)=>approach.push([a,b,c,d].map(([u,v])=>swap?[v,u]:[u,v]));
  section([40,0],[distance-r,0],[distance,r],[40,r]);
  section([distance+r,0],[52,0],[52,r],[distance,r]);
  section([40,r],[52,r],[52,width],[40,width]);
}
apron394(pyramids[2][0],pyramids[2][2],9.5,false);
apron394(pyramids[3][1],pyramids[3][2],6,true);
const southHalf=approach.slice(-3);
for(const section of southHalf)approach.push(section.map(([u,v])=>[-u,v]));
approach.push([[52,0],[78,0],[78,9.5],[52,9.5]]);
const court394=[
  [[40,9.5],[78,9.5],[78,57],[40,57]],
  [[6,40],[40,40],[40,57],[6,57]]
];

// Eastern fountain groups and smaller single plumes. Positions fitted
// to the mapped triangles, not to the camera. Reference views:
// zeit.de/reisen/2013-09/fs-paris-luftbild-von-oben
// commons.wikimedia.org/wiki/File:Cour_Napoléon_du_Louvre_(228021559).jpg
function fountains(root,coarse,tri,frame){
  const positions=[],flows=[];
  const turn=2*Math.PI;
  function spray(u,v,large){
    const radius=large?2.32:.77;
    const at=i=>[u+radius*Math.cos(i*turn/32),level+.007,v+radius*Math.sin(i*turn/32)];
    for(let i=0;i<32;i++)tri(frame,[u,level+.007,v],at(i),at(i+1),0x496766);
    const jets=large?17:3, drops=coarse?28:84;
    for(let j=0;j<jets;j++){
      const angle=turn*j/(jets-1),r=j===0?0:large?(j%2?1.22:.65):.16;
      const height=(large?4.9:1.85)*(j===0?1:.85-.19*r+.09*Math.sin(7*j));
      for(let i=0;i<drops;i++){
        const phase=(i+j*.37)/drops,fan=angle+i*2.4;
        positions.push(u+r*Math.cos(angle),level+.011,v+r*Math.sin(angle));
        flows.push(phase,height,.37*Math.cos(fan),.37*Math.sin(fan));
      }
    }
  }
  for(const k of [-1,1]){
    spray(26.77,26.77*k,true);
    spray(-19.25,29.88*k,false);
    spray(0,25.6*k,false);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('flow',new T.Float32BufferAttribute(flows,4));
  g.computeBoundingSphere();g.boundingSphere.radius+=6;
  // Ballistic droplets share one draw. Water stays visual, leaving the
  // stone coping as the only raised contact around each pool.
  const time={value:0};
  const mat=new T.PointsMaterial({color:0xe8f7fb,size:coarse ? .39 : .26,
    transparent:true,opacity:.64,depthWrite:false});
  mat.customProgramCacheKey=()=> 'cour-napoleon-spray-v1';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.jetTime=time;
    shader.vertexShader='attribute vec4 flow; uniform float jetTime;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float progress=fract(flow.x+jetTime*sqrt(9.81/(8.*flow.y)));
        transformed.y+=4.*flow.y*progress*(1.-progress);
        transformed.xz+=flow.zw*progress*(.6+progress);
      `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      diffuseColor.a*=1.-smoothstep(.12,.5,length(gl_PointCoord-.5));
    `);
  };
  const mist=new T.Points(g,mat);
  mist.onBeforeRender=()=>{time.value=performance.now()*.001};
  root.add(mist);
  return time;
}

export function sculpt(p,coarse){
  const root=new T.Group(),frame=[[],[]],glass=[[],[]],col=new T.Color();
  const silver=0x9caeb6,edge=0x5c727e,stone=0xd5c9b3;
  function tri(group,a,b,c,k){
    group[0].push(...a,...b,...c);col.set(k);
    for(let i=0;i<3;i++)group[1].push(col.r,col.g,col.b);
  }
  function quad(group,a,b,c,d,k){tri(group,a,b,c,k);tri(group,c,d,a,k)}
  function bar(a,b,width,k){
    const v=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
    const t=new T.Vector3(Math.abs(v.y)>.95?1:0,Math.abs(v.y)>.95?0:1,0).cross(v).normalize();
    const l=v.clone().cross(t);
    const sides=[t,l,t.clone().negate(),l.clone().negate()].map(n=>n.multiplyScalar(width*.68).toArray());
    const at=(a,i)=>a.map((e,j)=>e+sides[i%4][j]);
    for(let i=0;i<4;i++)quad(frame,at(a,i),at(a,i+1),at(b,i+1),at(b,i),k);
  }
  for(const [x,z,w,height,n] of p.pyramids){
    const base=.22;
    for(let f=0;f<4;f++){
      const [a,b]=[[-1,0],[0,1],[1,0],[0,-1]][f];
      const nx=n===18?a:(a-b)*Math.SQRT1_2,nz=n===18?b:(a+b)*Math.SQRT1_2;
      const door=n===18&&f===0;
      const at=(u,j,offset=0)=>{
        const q=w*(1-j/n)+offset;
        return [x+nx*q+nz*u*w/n,base+height*j/n,z+nz*q-nx*u*w/n];
      };
      // Diamond centres alternate by half a pane. The visible lattice is a
      // set of continuous diagonals, independent of pixel resolution.
      for(let i=-n+1;i<n;i+=2){
        if(door&&Math.abs(i)<6)continue;
        tri(glass,at(i-1,0),at(i+1,0),at(i,1),0x9bc4ca);
      }
      for(let j=1;j<n;j++)for(let u=-n+j+1;u<n-j;u+=2){
        const k=[0xa4c8ce,0xadced1,0x99bcc8,0xabc6d3][(f*3+j*5+u*3)&3];
        if(door&&j===1&&Math.abs(u)<=4)continue;
        if(door&&j===2&&Math.abs(u)<=3){
          tri(glass,at(u-1,j),at(u+1,j),at(u,j+1),k);
          continue;
        }
        quad(glass,at(u,j-1),at(u+1,j),at(u,j+1),at(u-1,j),k);
      }
      for(let i=0;i<n;i++)for(const sign of [-1,1]){
        const u=sign*(-n+2*i),end=n-i;
        const begin=door&&i>=7&&i<=11?(i===11?1:2):0;
        const point=(j,t)=>at(u+sign*j+t,j,.026);
        const a=i===0?.094:.043;
        quad(frame,point(begin,-a),point(begin,a),point(end,a),point(end,-a),i%3?edge:silver);
        if(n===18&&i%3===0)
          bar(at(u+sign*begin,begin,-.24),at(u+sign*end,end,-.24),.082,edge);
      }
      bar(at(-n,0),at(0,n),.14,silver);
      const foot=(j,h)=>{const a=at(j,0);a[1]=h;return a};
      for(const [l,r] of door?[[-n,-6],[6,n]]:[[-n,n]]){
        quad(frame,foot(l,-1.8),foot(r,-1.8),at(r,0),at(l,0),edge);
        bar(at(l,0),at(r,0),.17,silver);
      }
      if(door)entrance(root,p,bar,quad,tri,frame,glass);
    }
    const floor=(l,r,t,b)=>quad(frame,[l,deck,t],[l,deck,b],[r,deck,b],[r,deck,t],0x485564);
    if(n===18){
      floor(end464,w,-w,w);
      floor(stop,end464,-w,-side);floor(stop,end464,side,w);
      floor(-w,stop,-w,-side);floor(-w,stop,side,w);
    }else{
      const r=satelliteR(w);
      quad(frame,[x-r,deck,z],[x,deck,z+r],[x+r,deck,z],[x,deck,z-r],0x485564);
    }
  }
  // One opaque batch for the stone. UVs use metres so the paving rhythm
  // carries through the midpoint of a walk and the ends meet on a mitre.
  const vertices=[],uv=[],colors=[];
  function stoneFace(a,b,c,d,t,project){
    col.set(t);
    for(const v of [a,b,c,a,c,d]){
      vertices.push(...v);colors.push(col.r,col.g,col.b);
      uv.push(...project(v));
    }
  }
  stoneFace([west489,low464,-side],[west489,low464,side],[end464,low464,side],[end464,low464,-side],
    0xd5c9b3,([u,,v])=>[u,v]);
  stoneFace([-19,deck,-side],[-19,deck,side],[stop,deck,side],[stop,deck,-side],
    0xc3bcb1,([u,,v])=>[u,v]);
  // Feather the existing 16 cm plinth into the approach over two metres.
  stoneFace([-21,paving,-side],[-21,paving,side],[-19,deck,side],[-19,deck,-side],
    0xc3bcb1,([u,,v])=>[u,v]);
  for(const k of [-side,side]){
    quad(frame,[-21,0,k],[-21,paving,k],[-19,deck,k],[-19,0,k],stone);
    quad(frame,[-19,0,k],[-19,deck,k],[-p.pyramids[0][2],deck,k],[-p.pyramids[0][2],0,k],stone);
  }
  // Slab courses stay in the courtyard frame across every mitre.
  for(const section of approach){
    const surface=section.map(([u,v])=>[u,paving,v]);
    stoneFace(...surface,0xb6b0a6,([u,,v])=>[u,v]);
  }

  // Return the exposed west paving edge to grade in the existing stone batch.
  for(const section of approach){
    const [a,b]=section.filter(([u])=>u===-40.5);
    if(!b)continue;
    const lo=Math.min(a[1],b[1]),hi=Math.max(a[1],b[1]);
    stoneFace([-40.5,paving,lo],[-40.5,0,lo],[-40.5,0,hi],[-40.5,paving,hi],
      0xb6b0a6,([,h,v])=>[-40.5+h-paving,v]);
  }
  // Negative U range reserved for the sett field in the stone batch.
  for(const section of court394){
    stoneFace(...section.map(([u,v])=>[u,paving,v]),0xbeb4a3,([u,,v])=>[u-256,v]);
  }
  const clock=fountains(root,coarse,tri,frame),waterVertices=[];
  for(const walk of walks){
    const sign=Math.sign(walk[1][0]*walk[0][1]),scale=Math.SQRT1_2;
    const surface=walk.map(([u,v])=>[u,paving,v]);
    stoneFace(...surface,0xbeb9b1,([u,,v])=>[(u-sign*v)*scale,
      (Math.abs(u)+Math.abs(v)-36)*scale]);
    for(let i=0;i<4;i++){
      const a=surface[i],b=surface[(i+1)%4];
      quad(frame,a,b,[b[0],-.88,b[2]],[a[0],-.88,a[2]],0x756f68);
    }
  }
  for(const basin of p.pools){
    const ring=rim(basin),water=ring(coping,level);
    for(const point of water)waterVertices.push(...point);
    // Dark rolled nose, a lighter crown and a short reveal down to water.
    const profile=[
      [.078,-1.36],[.078,paving+.10],[.035,paving+.135],[.008,paving+.19],
      [0,lip-.19],[.014,lip-.117],[.056,lip-.056],[.117,lip-.014],
      [.19,lip],[coping-.035,lip],[coping,lip-.025],[coping,level]
    ];
    const rims=profile.map(([inset,h])=>ring(inset,h));
    for(let i=0;i<3;i++){
      const j=(i+1)%3,[x,z]=basin[i],[a,b]=basin[j],len=Math.hypot(a-x,b-z);
      const project=([u,h,v])=>[((u-x)*(a-x)+(v-z)*(b-z))/len,
        Math.abs((v-z)*(a-x)-(u-x)*(b-z))/len+h-.5];
      for(let k=1;k<rims.length;k++){
        const prev=rims[k-1],next=rims[k];
        stoneFace(prev[i],prev[j],next[j],next[i],k<4?0x292931:k===9?0x666670:k===11?0x383939:0x535461,project);
      }
      const near=ring(coping+.012,level+.002),far=ring(coping+.05,level+.002);
      quad(frame,near[i],near[j],far[j],far[i],0x92b4af);
    }
  }
  // All seven water surfaces share one draw and the spray clock. Small
  // wavelets break up the sky highlight without a reflection pass.
  const surface=new T.BufferGeometry();
  surface.setAttribute('position',new T.Float32BufferAttribute(waterVertices,3));
  surface.computeVertexNormals();
  const waterMat=new T.MeshPhongMaterial({color:0x839c92,side:T.DoubleSide,
    specular:0x899baf,shininess:67});
  waterMat.customProgramCacheKey=()=> 'cour-napoleon-water-1';
  waterMat.onBeforeCompile=shader=>{
    shader.uniforms.basinTime=clock;
    shader.vertexShader='varying vec2 basinUv;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n basinUv = position.xz;');
    shader.fragmentShader='varying vec2 basinUv; uniform float basinTime;\n'+
      shader.fragmentShader.replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec2 q=basinUv;
        float t=basinTime;
        float wave=sin(dot(q,vec2(4.,7.))-t*2.1);
        vec2 ripple=sin(vec2(dot(q,vec2(13.,-8.)),dot(q,vec2(6.,19.)))+
                        vec2(t*2.4,-t*3.)+wave);
        float detail=1.-smoothstep(.04,.2,length(fwidth(q)));
        normal=normalize(normal+mat3(viewMatrix)*vec3(ripple.x,0.,ripple.y)*.065*detail);
        float sky=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.44,.55,.61),sky*.72);
      `);
  };
  const sheet=new T.Mesh(surface,waterMat);
  sheet.receiveShadow=true;
  root.add(sheet);
  // Two longitudinal slab rows, tight cross joints and flecked coping.
  const geo=new T.BufferGeometry();
  for(const [key,data,n] of [['position',vertices,3],['color',colors,3],['uv',uv,2]])
    geo.setAttribute(key,new T.Float32BufferAttribute(data,n));
  geo.computeVertexNormals();
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.73});
  material.customProgramCacheKey=()=> 'cour-napoleon-stone-2';
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 courtUv;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n courtUv = uv;');
    shader.fragmentShader='varying vec2 courtUv;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 unit=courtUv / vec2(1.17,.88388);
      if(courtUv.x < -128.){
        vec2 p=courtUv+vec2(256.,0.);
        vec2 axes=vec2(p.x+p.y,p.x-p.y)*.70710678;
        vec2 cell=axes/vec2(.22,.145);
        vec2 joints=abs(fract(cell+.5)-.5)/max(fwidth(cell),vec2(.0001));
        float fine=1.-smoothstep(.25,1.2,max(fwidth(cell).x,fwidth(cell).y));
        diffuseColor.rgb*=1.-.24*fine*(1.-smoothstep(.0,.84,min(joints.x,joints.y)));
        unit=axes/4.8;
      }
      vec2 width=max(fwidth(unit),vec2(.0001));
      vec2 seams=abs(fract(unit+.5)-.5)/width;
      float joint=1.-smoothstep(.0,.84,min(seams.x,seams.y));
      float fade=1.-smoothstep(.08,.44,max(width.x,width.y));
      float variation=fract(sin(dot(floor(unit),vec2(13.87,87.53)))*317.5);
      float grain=fract(sin(dot(floor(courtUv*134.),vec2(18.53,9.42)))*781.73);
      diffuseColor.rgb*=1.+fade*((variation-.5)*.135-.35*joint)
        +(grain-.5)*.24*(1.-smoothstep(.003,.018,max(width.x,width.y)));
    `);
  };
  const pavingMesh=new T.Mesh(geo,material);
  pavingMesh.name='Cour Napoléon · basin coping and diagonal walks';
  pavingMesh.receiveShadow=true;root.add(pavingMesh);
  for(const data of [frame,glass]){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(data[0],3));
    g.setAttribute('color',new T.Float32BufferAttribute(data[1],3));
    g.computeVertexNormals();g.computeBoundingSphere();
    const mat=data===frame?new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}):
      new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,
        depthWrite:false,opacity:.59,specular:0x252c31,shininess:23,emissive:0x172532});
    mat.forceSinglePass=true;
    const mesh=new T.Mesh(g,mat);
    mesh.receiveShadow=data===frame;root.add(mesh);
  }
  root.rotation.y=p.yaw;return root;
}

export function contacts(p,solids,o,cx,cz,y){
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
  for(const [u,v,w,h] of p.pyramids){
    const x=o.x+cx+u*c+v*s,z=o.z+cz+v*c-u*s,base=o.y+y+.22;
    const topAt=(a,b)=>{
      const X=(a-x)*c-(b-z)*s,Z=(a-x)*s+(b-z)*c;
      const radial=w===17.6?Math.max(Math.abs(X),Math.abs(Z)):(Math.abs(X)+Math.abs(Z))*Math.SQRT1_2;
      return base+h*Math.max(0,1-radial/w);
    };
    if(w!==17.6){
      // Keep the glass slope solid without offering a vertical grip at its square bounds.
      solids.add(box(x,z,w,w,p.yaw-Math.PI/4,base-2,base+h,'wall',{sampleTop:topAt,noGrip:true}));
      continue;
    }
    const add=(u,v,hx,hz,lo,hi,more)=>solids.add(box(x+u*c+v*s,z-u*s+v*c,
      hx,hz,p.yaw,o.y+y+lo,o.y+y+hi,'smooth',{noGrip:true,...more}));
    // Split the original volume at the landing. Only the inclined roof
    // remains above the walk, so its top cannot lift someone underneath.
    const volume=(l,r,t,b)=>add((l+r)/2,(t+b)/2,(r-l)/2,(b-t)/2,low464-.5,h+.22,{sampleTop:topAt});
    // Cut only the mounted, fully floored well. The covered plaza,
    // gate, fountains and the stair-free route into screening stay intact.
    volume(end464,w,-w,w);
    for(const k of [-1,1])volume(stop,end464,k<0?-w:side,k<0?-side:w);
    const center=(stop+end464)/2,length=(end464-stop)/2;
    add(center,0,length,side,low464-.42,low464);
    solids.add(box(x+center*c,z-center*s,length,side,p.yaw,o.y+y+2.4,base+h,
      'roof',{sampleTop:topAt,noGrip:true}));
    for(const [a,b] of [[-side,left464],[right464,side]])
      add(stop-.04,(a+b)/2,.04,(b-a)/2,soffit489,1.23);
    const centre489=(west489+stop)/2,length489=(stop-west489)/2;
    add(centre489,0,length489,side,low464-.42,low464);
    solids.add(box(x+centre489*c,z-centre489*s,length489,side,p.yaw,
      o.y+y+soffit489,o.y+y+soffit489+.34,'roof',{noGrip:true}));
    for(const [u,lo,v,width,height,depth] of hits489)
      add(u,v,width/2,depth/2,lo,lo+height);
    for(let i=0;i<count464-1;i++){
      const at=stop+(i+.5)*step464,top=tread464(at);
      add(at,axis464,step464/2,radius464,low464-.24,top);
    }
    for(const v of [left464,right464]){
      const rail=v+(v===left464?.072:-.072);
      add((stop+toe464)/2,rail,(toe464-stop)/2,.048,low464-.1,deck+1.06,{
        sampleTop:(a,b)=>o.y+y+deck+1.055-Math.max(0,Math.min(toe464-stop,(a-x)*c-(b-z)*s-stop))*rise464/step464
      });
    }
    for(const k of [-1,1]){
      volume(-w,stop,k<0?-w:side,k<0?-side:w);
      add(gate,k*(half+jamb)/2,.05,(half-jamb)/2,deck,2.62);
      add(gate+.05,k*(side+half)/2,.055,(side-half)/2,deck,1.23);
      // Glass return in plan, from the foot of the rake to the jamb.
      const a=(gate-w)/2,b=k*(side+half)/2;
      solids.add(box(x+a*c+b*s,z-a*s+b*c,Math.SQRT2*bay,.05,
        p.yaw+k*Math.PI/4,o.y+y+deck,o.y+y+2.62,'smooth',{noGrip:true}));
    }
    solids.add(box(x+(gate+stop)*c/2,z-(gate+stop)*s/2,(stop-gate)/2,side,
      p.yaw,o.y+y+2.4,base+h,'roof',{sampleTop:topAt,noGrip:true}));
    add((stop-19)/2,0,(stop+19)/2,side,-.42,deck);
    solids.add(box(x-20*c,z+20*s,side,1,p.yaw+Math.PI/2,o.y+y-.42,o.y+y+paving,
      'smooth',{tilt:deck-paving,thick:.42,noGrip:true}));
    add(gate-.05,0,.1,half,head,2.62);
    const state=entrances.get(p);
    for(const [u,lo,v,width,height,depth] of screen455.hits)
      add(u,v,width/2,depth/2,lo,lo+height);
    if(state)state.origin=o;
    if(state)state.contacts=[-1,1].map(k=>{
      const u=front455;
      const q=add(u,0,.034,jamb/2,deck,head,{sweepRadius:2.25});
      const place=v=>{q.x=x+u*c+v*s;q.z=z-u*s+v*c};
      place(k*(jamb/2+state.shift));
      return place;
    });
  }
  seatEdges(p,o,cx,cz,y);
  // These low contacts end at the visible edges. A rectangular collider
  // over the whole basin would also cover the neighbouring crossing.
  function patch(points,h){
    const ring=points.map(([u,v])=>[o.x+cx+c*u+s*v,o.z+cz+c*v-s*u]);
    const xs=ring.map(a=>a[0]),zs=ring.map(a=>a[1]);
    const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs);
    function footprint(x,z){
      let inside=false;
      for(let i=0,j=ring.length-1;i<ring.length;j=i++){
        const [a,d]=ring[i],[m,n]=ring[j];
        if((d>z)!==(n>z)&&x<(m-a)*(z-d)/(n-d)+a)inside=!inside;
      }
      return inside;
    }
    // If streamed terrain falls below an edge, resolve toward the actual
    // diagonal rather than ejecting the walker to a bounding-box side.
    const winding=Math.sign(ring.reduce((sum,[x,z],i)=>{
      const [u,v]=ring[(i+1)%ring.length];
      return sum+x*v-z*u;
    },0));
    function boundary(x,z){
      let best=Infinity,result;
      for(let i=0;i<ring.length;i++){
        const [a,d]=ring[i],[m,n]=ring[(i+1)%ring.length],dx=m-a,dz=n-d;
        const l=dx*dx+dz*dz;
        if(l<1e-8)continue;
        const k=Math.max(0,Math.min(1,((x-a)*dx+(z-d)*dz)/l));
        const px=a+k*dx,pz=d+k*dz,dist=(px-x)**2+(pz-z)**2;
        if(dist>=best)continue;
        const f=winding/Math.sqrt(l);
        result={x:px,z:pz,nx:dz*f,nz:-dx*f};best=dist;
      }
      return result;
    }
    solids.add(box((l+r)/2,(t+b)/2,(r-l)/2,(b-t)/2,0,o.y+y-.88,o.y+y+h,'smooth',{footprint,boundary,noGrip:true}));
  }
  for(const section of approach)patch(section,paving);
  for(const section of court394)patch(section,paving);
  for(const walk of walks)patch(walk,paving);
  for(const basin of p.pools){
    const inner=rim(basin)(coping,lip).map(([u,,v])=>[u,v]);
    for(let i=0;i<3;i++){
      const j=(i+1)%3;
      patch([basin[i],basin[j],inner[j],inner[i]],lip);
    }
  }
}
