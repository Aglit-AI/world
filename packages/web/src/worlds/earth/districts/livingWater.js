// 2727 College. © OpenStreetMap contributors, way 38059507 v7 (ODbL).
// https://www.openstreetmap.org/copyright
// St John's facility tour and anniversary photographs. Public level only.
// Local X follows the north wall. Local Z points into the courtyard.
import * as T from 'three';
import {box as solid,doorLeaf} from '../../../mechanics/climb/solids.js';
import {handmade} from './handmade.js';

const revision='living-water-2', turn=Math.atan2(.243,.97);
const c=Math.cos(turn),s=Math.sin(turn);
const plan=[[0,0],[27.64,0.2],[27.66,11.35],[39.56,11.32],[39.54,4.09],[55.54,4.05],[55.59,24.14],[73.8,24.1],[73.86,49.86],[54.86,49.9],[54.88,59.92],[39.77,59.95],[39.38,21.28],[-0.6,21.77],[-0.61,18.28],[-3.53,15.85],[-4.55,11.07],[-0.63,7.53]];
const origin=[418.02,1200.27];
const world=(u,v)=>[origin[0]+c*u+s*v,origin[1]-s*u+c*v];
const local=(x,z)=>[(x-origin[0])*c-(z-origin[1])*s,(x-origin[0])*s+(z-origin[1])*c];
const tour="https://www.stjohnsberkeley.org/%E2%AD%90-facility-rentals/tour/";
const court='https://www.google.com/maps/@37.8610872,-122.252739,3a,83y,285h,91t/data=!3m3!1e1!3m1!1sCIHM0ogKEICAgID4mODwsgE';
export function coversChurch(x,z){
  if(x<416||x>502||z<1190||z>1249)return false;
  const [u,v]=local(x,z);
  let inside=false;
  for(let i=0,j=plan.length-1;i<plan.length;j=i++){
    const [a,b]=plan[i],[d,e]=plan[j];
    if((b>v)!==(e>v)&&u<a+(d-a)*(v-b)/(e-b))inside=!inside;
  }
  return inside;
}
export const approach=[[412,1212],[415.07,1220.6],[418.03,1225.01],[422.4,1225.98],[429.43,1225.25],[440.1,1222.57],[446.89,1220.87],[449.44,1218.69],[448.94,1216.7]];
const path=approach.map(p=>local(...p)).concat([[26,21.4]]);
function nearest(u,v){
  let d=Infinity,index=0,f=0;
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z;
    const t=T.MathUtils.clamp(((u-x)*dx+(v-z)*dz)/(dx*dx+dz*dz),0,1);
    const r=Math.hypot(u-x-t*dx,v-z-t*dz);
    if(r<d){d=r;index=i;f=t}
  }
  return {d,index,f};
}
export function reserveChurch(x,z){
  if(x<409||x>503||z<1189||z>1250)return false;
  return coversChurch(x,z)||nearest(...local(x,z)).d<2.8;
}
export const churchFootprint={rim:[plan.map(([u,v])=>world(u,v))]};
export const churchSite={...handmade,id:'way-38059507',kind:'monument',type:'living-water',
  x:446,z:1213,name:"St. John’s Presbyterian Church · Living Water",draw};
function draw(site,ground,{parent,addBench},store,offset){
  const root=new T.Group(),base=Math.max(...[[26,22],[1,1],[25,1],[27,11],[14,20]].map(p=>ground(...world(...p))))+.12;
  root.position.set(origin[0],base,origin[1]);root.rotation.y=turn;
  root.name=site.name;
  root.userData={...handmade,id:site.id,revision,footprint:plan.map(p=>world(...p))};
  parent.add(root);
  const ox=offset?.x||0,oz=offset?.z||0,oy=(offset?.y||0)+base;
  const materials=new Map(),batches=new Map(),glass=[],leaves=[];
  const concrete=0xaba394,cedar=0x864a34,dark=0x462a22,oak=0xb67946,brass=0xd6ad69;
  const timber=[0x874d38,0x91563e,0x794538,0x9d6046,0x80412c,0x905340];
  const copper=0x787b69;
  function material(kind){
    if(!materials.has(kind)){
      const clear=kind==='clear',jewel=kind==='colored';
      const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
        roughness:clear?.19:jewel?.35:kind==='metal'?.51:.84,metalness:kind==='metal'?.48:0,
        transparent:clear||jewel,depthWrite:!clear&&!jewel,opacity:clear?.19:jewel?.82:1});
      if(jewel||kind==='lamp'){m.emissive.set(jewel?0x44200e:0xffcb81);m.emissiveIntensity=.42}
      materials.set(kind,m);
    }
    return materials.get(kind);
  }
  function batch(kind='wood',owner=root){
    const key=owner.id+'-'+kind;
    if(!batches.has(key))batches.set(key,{owner,kind,p:[],colors:[],panes:[]});
    return batches.get(key);
  }
  function face(a,b,d,e,color,kind,owner){
    const q=batch(kind,owner),rgb=new T.Color(color);
    for(const p of [a,b,d,a,d,e]){q.p.push(...p);q.colors.push(rgb.r,rgb.g,rgb.b)}
  }
  function block(x,y,z,w,h,d,color,yaw=0,kind,owner){
    const p=[],a=Math.cos(yaw),b=Math.sin(yaw);
    for(const j of [-1,1])for(const k of [-1,1])for(const i of [-1,1])
      p.push([x+(i*w*a+k*d*b)/2,y+j*h/2,z+(k*d*a-i*w*b)/2]);
    for(const [i,j,k,l] of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]])
      face(p[i],p[j],p[k],p[l],color,kind,owner);
  }
  function wall(x,z,w,d,h,yaw=0,lo=0){
    const [a,b]=world(x,z);
    store?.add(solid(ox+a,oz+b,w/2,d/2,turn+yaw,oy+lo,oy+h,'wall'));
  }
  function pane(id,x,y,z,w,h,yaw=0,color=0x86afc0,owner=root){
    const kind=color===0x86afc0?'clear':'colored',q=batch(kind,owner);
    const rec={id,revision,first:q.p.length/3,count:6,glass:true,kind:kind==='clear'?'clear':'tinted',
      visibility:kind==='clear'?.81:.12,transmission:null,estimated:true,evidence:id.startsWith('court')?court:tour,training:false};
    glass.push(rec);q.panes.push(rec);
    const u=w*Math.cos(yaw)/2,v=-w*Math.sin(yaw)/2;
    face([x-u,y-h/2,z-v],[x+u,y-h/2,z+v],[x+u,y+h/2,z+v],[x-u,y+h/2,z-v],color,kind,owner);
  }
  function seat(x,z,w,yaw,y=0,pew=true){
    const a=Math.cos(yaw),b=Math.sin(yaw);
    const piece=(u,h,v,l,t,d,col)=>block(x+a*u+b*v,y+h,z-b*u+a*v,l,t,d,col,yaw);
    piece(0,.45,0,w,.12,.5,oak);
    if(pew){piece(0,.74,-.235,w,.51,.09,cedar);piece(0,1,-.235,w,.07,.12,oak)}
    for(const sign of [-1,1])piece(sign*(w/2-.09),pew?.45:.21,0,.12,pew?.9:.42,.52,cedar);
    wall(x,z,w,.51,y+(pew?1:.5),yaw,y);
    if(offset){
      const [a,b]=world(x,z),m=new T.Matrix4().makeRotationY(turn+yaw);
      addBench(parent,m.scale(new T.Vector3(w/2.78,1,1)).setPosition(a,base+y,b),offset);
    }
  }
  // High corner over the table, low corner by the narthex.
  const roof=(x,z)=>17.6-.31*x-.24*z+Math.min(0,x)*.89;
  function deck(x,z,u,v,y,tint,kind){
    face([x,y(x,z),z],[x,y(x,v),v],[u,y(u,v),v],[u,y(u,z),z],tint,kind);
  }
  const low=()=>3.8;
  function edge(a,b,top,from=0,to=1,bottom=0,cap=null,collide=true){
    const [x,z]=a,dx=b[0]-x,dz=b[1]-z,L=Math.hypot(dx,dz),yaw=Math.atan2(-dz,dx);
    const pt=(t,h)=>[x+t*dx,typeof h==='function'?h(x+t*dx,z+t*dz):h,z+t*dz];
    const n=Math.ceil((to-from)*L/.29);
    for(let i=0;i<n;i++){
      const l=from+(to-from)*i/n,r=from+(to-from)*(i+1)/n;
      face(pt(l,bottom),pt(r,bottom),pt(r,cap??top),pt(l,cap??top),timber[(i*7+Math.floor(i/4))%6]);
    }
    if(collide)wall(x+dx*(from+to)/2,z+dz*(from+to)/2,L*(to-from),.23,Math.max(top(...a),top(...b)),yaw,-3);
  }
  const south=x=>21.77-(x+.6)*.49/39.98;
  const corner=[27.66,south(27.66)];
  const shell=[plan[0],plan[1],corner,...plan.slice(13)];
  for(let i=0;i<shell.length;i++){
    const a=shell[i],b=shell[(i+1)%shell.length],x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
    const yaw=Math.atan2(a[1]-b[1],b[0]-a[0]),w=Math.hypot(a[0]-b[0],a[1]-b[1]);
    block(x,-1.55,z,w,3.1,.32,concrete,yaw,'stone');
    face([a[0],0,a[1]],[b[0],0,b[1]],[12,0,11],[12,0,11],0x856557,'stone');
    const e=p=>[p[0],roof(...p),p[1]];
    face(e(a),e(b),e([12,11]),e([12,11]),copper,'metal');
    // Fold the copper drip edge down around the perimeter.
    const [ax,ay,az]=e(a),[bx,by,bz]=e(b);
    face([ax,ay+.04,az],[bx,by+.04,bz],[bx,by-.12,bz],[ax,ay-.12,az],0x555642,'metal');
    if(i===shell.length-2){
      edge(a,b,roof,0,.79);
      strip(a,b,.79,.91,6.8,13.5,'west-lancet',2,true);
      edge(a,b,roof,.91,1);
    }else if(i>2)edge(a,b,roof);
  }
  function strip(a,b,l,r,lo,hi,id,count,stained=false){
    const dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz)*(r-l)/count,yaw=Math.atan2(-dz,dx);
    edge(a,b,roof,l,r,0,lo);edge(a,b,roof,l,r,hi,null,false);
    const hues=[0x315bb7,0xfcb932,0xc3522e,0x674597,0x76c4ce,0xffe595];
    for(let i=0;i<count;i++){
      const t=l+(r-l)*(i+.5)/count,x=a[0]+dx*t,z=a[1]+dz*t;
      const rows=stained?11:1;
      for(let j=0;j<rows;j++)pane(id+'-'+i+'-'+j,x,lo+(j+.5)*(hi-lo)/rows,z,w-.04,(hi-lo)/rows,yaw,stained?hues[(j*7+i*i+Math.floor(j/3)*i)%6]:undefined);
      block(x-w*.5*Math.cos(yaw),(hi+lo)/2,z+w*.5*Math.sin(yaw),.065,hi-lo,.115,dark,yaw);
    }
  }
  const A=plan[0],B=plan[1],D=plan[13];
  edge(A,B,roof,0,.06);strip(A,B,.06,.33,6,12.5,'rose',22,true);
  edge(A,B,roof,.33,.4);
  for(let i=0;i<3;i++){
    const f=.4+.19*i;strip(A,B,f,f+.15,.35,3.8,'garden-'+i,3);
    edge(A,B,roof,f+.15,f+.19);
  }
  edge(A,B,roof,.97,1);
  edge(B,corner,roof,0,.1);strip(B,corner,.1,.48,4.9,5.74,'east',10);
  edge(B,corner,roof,.48,.60);edge(B,corner,roof,.60,1,3.8,null,false);
  edge(D,corner,roof,0,.27);strip(D,corner,.27,.76,4.75,5.56,'south',16);
  edge(D,corner,roof,.76,.9);edge(D,corner,roof,.9,1,3.15,null,false);
  deck(6,21.1,22,22.93,roof,copper,'metal');
  deck(27.6,1.7,28.8,10.5,roof,copper,'metal');
  for(let i=0;i<25;i++){
    const x=1+i*1.05;
    deck(x,0,x+.045,21.45,(u,v)=>roof(u,v)+.04,0xa39a82,'metal');
    if(i%2===0)face([x,roof(x,0),0],[x,roof(x,21.45),21.45],[x,roof(x,21.45)-.33,21.45],[x,roof(x,0)-.33,0],dark);
  }
  // Public narthex and courtyard. Other wings remain closed shells.
  const east=[27.66,11.35],end=plan[12];
  deck(27.66,11.35,39.5,21.39,()=>0,0x827d74,'stone');
  deck(27.66,11.35,39.5,21.39,low,cedar);
  edge(east,plan[3],low);edge(plan[3],end,low);
  const wing=plan.slice(3,13),rise=()=>8.4;
  for(let i=0;i<wing.length-1;i++){
    const a=wing[i],b=wing[i+1];
    if(i===8){
      // Concrete frame and repeated upper lights facing the court.
      edge(a,b,rise,0,1,-5,4.95);
      edge(a,b,rise,0,1,7.24,null,false);
      const angle=Math.atan2(a[1]-b[1],b[0]-a[0]);
      for(let j=0;j<39;j++){
        const t=(j+.5)/39,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
        pane('court-upper-'+j,x,6.095,z,1,2.29,angle,0x354452);
        block(x,6.095,z,.13,2.3,.083,dark,angle);
      }
      block(39.55,4.83,40.61,.47,.36,38.7,concrete,angle-Math.PI/2);
    }else edge(a,b,rise,0,1,-5);
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/5);
    for(let j=0;j<n;j++)block(a[0]+(b[0]-a[0])*j/n,4,a[1]+(b[1]-a[1])*j/n,.39,9,.39,concrete,0,'stone');
  }
  const wingTop=wing;
  for(const [i,j,k] of T.ShapeUtils.triangulateShape(wingTop.map(p=>new T.Vector2(...p)),[])){
    const p=[i,j,k].map(n=>[wingTop[n][0],8.4,wingTop[n][1]]);
    face(...p,p[2],copper,'metal');
  }
  function ring(x,y,z,r,yaw){
    for(let i=0;i<24;i++){
      const t=i*Math.PI/12,dx=r*Math.sin(t),dy=r*Math.cos(t);
      const p=(a,b)=>[x+a*Math.cos(yaw),y+b,z-a*Math.sin(yaw)];
      const next=(q)=>p(q*Math.sin(t+Math.PI/12),q*Math.cos(t+Math.PI/12));
      face(p(dx,dy),next(r),next(.84*r),p(dx*.84,dy*.84),0x826e4c,'metal');
    }
  }
  for(let i=0;i<12;i++){
    const x=27.75+i*.965;
    block(x,.38,south(x),.97,.76,.14,cedar);
    pane('court-'+i,x,2.27,south(x),.96,3.02);
    block(x-.48,1.9,south(x),.09,3.8,.18,dark);
    block(x,2.89,south(x),.97,.1,.14,dark);
    ring(x,2,south(x)+.09,.36,0);
  }
  wall(33.2,21.35,11.9,.2,3.8);
  for(let i=0;i<22;i++)block(24+i*.72,3.5,22.82,.16,.23,3.4,dark);
  block(31.6,3.29,23.9,15.8,.27,.34,cedar);
  for(const x of [23.9,29.8,35.6,39.1]){
    block(x,1.61,23.9,.32,3.22,.32,concrete);wall(x,23.9,.32,.32,3.22);
  }
  // Each leaf rotates around its jamb. The same angle drives the narrow phase.
  function doors(id,x,z){
    const [a,b]=world(x,z);
    for(const sign of [-1,1]){
      const hinge=new T.Group();
      root.add(hinge);hinge.position.set(x+sign*1.2,0,z);
      const plank=(u,y,w,h,col)=>block(-sign*u,y,0,w,h,.1,col,0,'wood',hinge);
      plank(.6,.31,1.2,.62,cedar);plank(.6,2.68,1.2,.16,cedar);
      for(const u of [.055,1.145])plank(u,1.61,.11,1.98,cedar);
      pane(id+'-'+sign,-sign*.6,1.61,0,.99,1.98,0,undefined,hinge);
      block(-sign*1.08,1.15,0,.05,.42,.22,brass,0,'metal',hinge);
      const follow=store&&doorLeaf(store,a+ox,oy,b+oz,turn+Math.PI/2,-sign*.6);
      const move=t=>{
        const angle=sign*t*Math.PI/2;
        hinge.rotation.y=angle;
        follow?.(0,sign*1.2,angle);
      };
      move(0);leaves.push({a,b,move,t:0});
      block(x+sign*1.25,1.5,z,.1,3,.21,dark);
    }
    block(x,2.83,z,2.6,.14,.19,dark);
    pane(id+'-head',x,3.025,z,2.4,.25);
  }
  doors('court-door',26,south(26));
  block(27.46,1.58,21.43,.48,3.16,.19,dark);wall(27.46,21.43,.48,.19,3.16);
  // The internal lining stops at the cross aisle.
  for(const [x,w] of [[23.5,2.6],[27.42,.44]]){
    block(x,1.6,17.6,w,3.2,.18,cedar);wall(x,17.6,w,.18,3.2);
  }
  block(22.24,1.6,19.55,.16,3.2,3.9,cedar);wall(22.24,19.55,.16,3.9,3.2);
  block(27.6,1.7,15.2,.16,3.4,4.8,cedar);wall(27.6,15.2,.16,4.8,3.4);
  deck(22.15,17.5,27.74,21.5,()=>3.15,dark);
  doors('worship',26,17.6);
  block(27.62,1.95,11.95,.2,3.9,1.9,cedar);wall(27.62,11.95,.2,1.9,3.9);
  const high=roof(.71,.9);
  for(const [x,z,h] of [[.71,.9,high],[23.4,17.6,roof(23.4,17.6)]]){
    block(x,h/2,z,.61,h,.61,concrete);wall(x,z,.61,.61,h);
  }
  block(1.46,4,1.62,.2,4.3,.2,dark);block(1.46,5.08,1.62,2.5,.18,.16,dark,.78);
  ring(-.45,12.6,3.43,1.08,1.49);
  block(-.46,12.35,3.43,.15,2.94,.31,0x708574);
  block(-.46,12.6,3.43,.15,.29,2.59,0x708574);
  // Table and pulpit, organ ranks along the left return.
  block(3.7,.95,3.8,2.36,.15,1,oak,.77);wall(3.7,3.8,2.36,1,1,.77);
  for(const s of [-.55,.55])block(3.7+s,.45,3.8-s,.24,.9,.24,cedar);
  block(2.4,.61,6,.84,1.22,.64,oak);wall(2.4,6,.84,.64,1.22);
  block(-.1,3.4,11.75,1.15,6.8,5.9,dark);wall(-.1,11.75,1.15,5.9,6.8);
  for(const z of [8.97,10.78,12.68,14.6])block(.74,4.2,z,.29,5.2,.12,oak);
  for(const y of [1.95,4.22,6.76])block(.76,y,11.75,.26,.14,5.92,cedar);
  for(let j=0;j<30;j++){
    const h=2.45+Math.abs(j%10-4.5)*.38;
    block(.55,2+h/2,9+j*.19,.22,h,.142,0xcfb995,0,'metal');
  }
  // Two fanned banks. Leave a diagonal aisle from the narthex to the table.
  for(let row=0;row<10;row++){
    const dist=5.9+row*1.06;
    for(const side of [-1,1]){
      const w=Math.min(7.8,3.4+row*.71,side>0?19-row*1.48:12);
      const yaw=-2.19+side*.27;
      const r=side*(1.45+w/2);
      const x=3.6+.812*dist+.584*r,z=3.7+.584*dist-.812*r;
      seat(x,z,w,yaw);
    }
  }
  for(const x of [8,14,20])for(const z of [6,14]){
    const y=roof(x,z);
    block(x,y-1.1,z,.04,2.2,.04,dark);
    block(x,y-2.3,z,.53,.28,.53,0xffdfaa,0,'lamp');
  }
  // Blend to the existing sidewalk, then hold a level court and threshold.
  const groundAt=(u,v)=>ground(...world(u,v))-base;
  const heights=path.map(([u,v],i)=>i>=6?0:groundAt(u,v)+.045);
  const level=(u,v)=>{
    const {index:i,f}=nearest(u,v);
    return T.MathUtils.lerp(heights[i-1],heights[i],f);
  };
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i],d=Math.hypot(u-x,v-z),a=1.67*(v-z)/d,b=-1.67*(u-x)/d;
    const point=(j,k)=>[path[j][0]+a*k,heights[j],path[j][1]+b*k];
    face(point(i-1,1),point(i,1),point(i,-1),point(i-1,-1),0xc5b7a2,'stone');
    if(i>1){
      for(let j=0;j<12;j++){
        const p=t=>[x+1.67*Math.sin(t),heights[i-1]-.006,z+1.67*Math.cos(t)];
        face(p(j*.524),p((j+1)*.524),[x,heights[i-1]-.006,z],[x,heights[i-1]-.006,z],0xc5b7a2,'stone');
      }
    }
  }
  block(31.1,-.21,24.25,15.95,.404,5.8,0xbfae96,0,'stone');
  function shrub(x,y,z,r,i){
    const m=new T.IcosahedronGeometry(r,0),p=m.attributes.position;
    const point=j=>[x+p.getX(j),y+p.getY(j)*.77,z+p.getZ(j)];
    for(let j=0;j<p.count;j+=3)face(point(j),point(j+1),point(j+2),point(j+2),[0x547334,0x798b42,0x375f37,0x993f45][i%4],'leaves');
    m.dispose();
  }
  for(let i=0;i<17;i++){
    const x=.6+i*1.21,z=22.78+.29*Math.sin(i),y=groundAt(x,z);
    shrub(x,y+.43,z,.64+.25*Math.sin(i*3.7),i%5===3?2:i%3);
  }
  for(const [x,z] of [[9,31],[17,31.5],[-4,21]]){
    const y=groundAt(x,z);
    block(x,y+1.67,z,.27,3.5,.27,0x66513c);wall(x,z,.32,.32,y+3.4,0,y);
    for(let j=0;j<6;j++)shrub(x+Math.sin(j)*1.1,y+3.5+.47*Math.sin(j*4),z+Math.cos(j)*1.1,1.37,j%3);
    if(x===9)for(const sign of [-1,1])seat(x,z+sign*1.14,2.6,sign===1?0:Math.PI,y,false);
  }
  // Low evergreen skirt under the street-facing redwood.
  for(let i=0;i<17;i++){
    const z=.7+i*1.04,x=-1.1-Math.max(0,4.6-Math.abs(z-11.15)*.76)-.62;
    const y=groundAt(x,z);
    shrub(x,y+.45,z,.67+.16*Math.cos(i*2.4),i%3);
    shrub(x-.58,y+.19,z+.33,.36,i%2);
  }
  for(let i=0;i<13;i++){
    const x=2+i*1.65;
    shrub(x,groundAt(x,-1.69)+.68,-1.69,.96,i%3);
  }
  for(const x of [29,35]){
    block(x,.35,23,.94,.7,.94,cedar);wall(x,23,.94,.94,.7);shrub(x,.82,23,.55,2);
  }
  for(const {p,colors,kind,owner,panes} of batches.values()){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,material(kind));
    mesh.castShadow=!panes.length;mesh.receiveShadow=true;
    mesh.userData={...handmade,revision,kind};
    if(panes.length)mesh.userData.glazing={revision,glass:true,components:panes};
    owner.add(mesh);
  }
  parent.addEventListener('removed',()=>{for(const m of materials.values())m.dispose()});
  let last=performance.now();
  parent.userData.livingWater={glass,walkAt(x,z){
    if(Math.abs(x-438)>45||Math.abs(z-1212)>36)return;
    const [u,v]=local(x,z);
    if(u<39.4&&coversChurch(x,z)||u>=23.2&&u<39&&v>=21.3&&v<27.15)return base;
    if(nearest(u,v).d<1.68)return base+level(u,v);
  },tick(x,z){
    const now=performance.now(),dt=Math.min(.12,(now-last)/1000);last=now;
    for(const l of leaves){
      const distance=Math.hypot(x-l.a,z-l.b);
      const next=T.MathUtils.clamp(l.t+(distance<3.25?1:-1)*dt*2.7,0,1);
      if(next!==l.t)l.move(l.t=next);
    }
  }};
}
