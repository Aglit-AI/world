// Gradient Canopy, Mountain View. Simplified outline and west entrance
// © OpenStreetMap contributors, ODbL https://www.openstreetmap.org/way/741753434
// https://visit.withgoogle.com/plan-your-visit/
// https://big.dk/projects/google-gradient-canopy-16167
// https://www.adamson-associates.com/project/google-gradient-canopy/
// Original interpretation of the silver solar scales, timber and glazing.
// Bay spacing, roof curvature and heights are artistic estimates.
import {surface} from './campusMasonry.js';

const silver='#e5eef0',wood='#e1ad76',ink='#273e51';
const scales=['#7596ad','#92adbd','#afc6ce','#65859e'];

// The four z14 buffers can clip the same building differently. Only the
// centre tile owns the continuous shell. Leave neighbouring offices alone.
export function googleOffice(data,frame,key,owner){
  const [x,z]=frame.position(37.421969,-122.079598);
  const west=[[37.4209855,-122.0803373],[37.4211827,-122.0804612],
    [37.4215534,-122.0806572],[37.4219362,-122.0807763],
    [37.4223358,-122.0808235]].map(([a,b])=>frame.position(a,b));
  const ring=[];
  let side=west;
  for(let i=0;i<4;i++){
    ring.push(...side);
    side=side.map(([a,b])=>[x+z-b,z+a-x]);
  }
  for(const cell of data.cells.values()){
    cell.houses=cell.houses.filter(h=>{
      if(h.part||h.lift||h.size<450||Math.hypot(h.x-x,h.z-z)>139)return true;
      // A clipped portion retains at least one of the surveyed corners
      // or a stretch of the curved perimeter.
      return !h.rim[0].some(([a,b])=>ring.some(([u,v])=>Math.hypot(a-u,b-v)<2));
    });
  }
  if(!owner)return;
  const k=key(x,z);
  if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]});
  const [a,c]=frame.position(37.4217445,-122.0807166);
  // OSM node 6943795162 (2022, high confidence public west entry).
  // https://www.openstreetmap.org/node/6943795162
  // Overture buildings 2026-12-16 cites the same way 741753434 v5 (2025).
  const [wx,wz]=ring[2],[ex,ez]=ring[3],length=Math.hypot(ex-wx,ez-wz);
  const dx=(ex-wx)/length,dz=(ez-wz)/length;
  const center=(a-wx)*dx+(c-wz)*dz;
  const at=t=>[wx+dx*(center+t),wz+dz*(center+t)];
  const [ax,az]=at(0);
  const size=ring.reduce((s,[u,v],i)=>{
    const [p,q]=ring[(i+1)%ring.length];
    return s+(u-x)*(q-z)-(v-z)*(p-x);
  },0)/2;
  data.cells.get(k).houses.push({x,z,rim:[ring],size,height:9.6,levels:3,lift:0,
    name:'Google Gradient Canopy',colour:'#41647a',tile:ink,shape:'flat',
    tiered:true,unknown:false,pitched:false,anchor:{x:ax,z:az},
    campusArt:{wall,roof,drawElevation,
      splitContact(i,add){
        if(i!==2)return false;
        add(wx,wz,...at(-half));
        add(...at(half),ex,ez);
        return true;
      },
      // The district's shell hook keeps roof contact at the roof instead
      // of filling the footprint to grade. Only supply the exterior header.
      interior(b,{store,offset,solid}){
        if(!store||!offset)return;
        store.add(solid(offset.x+ax,offset.z+az,half,.18,-Math.atan2(dz,dx),
          offset.y+b.base+clear,offset.y+b.eave,'wall'));
      },
      entryId:'google-gradient-west',approach:30,pitch:-.21}});
}

// One continuous grid. The first and last half-bays meet at each corner.
const rise=t=>.48+6.8*Math.sin(Math.PI*t)**2;
function roof(b,cap,{quad}){
  const r=b.rim[0],n=40;
  function edge(s,t){
    const k=Math.min(4,Math.floor(t)),f=t-k;
    const [x,z]=r[s*5+k],[u,v]=r[(s*5+k+1)%20];
    return [x+f*(u-x),z+f*(v-z)];
  }
  function point(i,j){
    const a=i/n,c=j/n;
    const west=edge(0,5*c),east=edge(2,5-5*c),north=edge(1,5*a),south=edge(3,5-5*a);
    const coord=k=>(1-a)*(west[k]-(1-c)*r[0][k]-c*r[5][k])+
      a*(east[k]-(1-c)*r[15][k]-c*r[10][k])+(1-c)*south[k]+c*north[k];
    return [coord(0),cap+rise(5*a)+rise(5*c)-.48,coord(1)];
  }
  let row=Array.from({length:n+1},(_,i)=>point(i,0));
  for(let j=1;j<=n;j++){
    const next=Array.from({length:n+1},(_,i)=>point(i,j));
    for(let i=0;i<n;i++){
      const tone=(i+2*j+Math.floor(i/4))%4;
      quad(row[i],row[i+1],next[i+1],next[i],scales[tone]);
    }
    row=next;
  }
  return true;
}

function wall(b,kit){
  const {i,x,z,u,v,l,base,wall:cap,quad}=kit;
  const dx=(u-x)/l,dz=(v-z)/l,c=l/2;
  const {p,band}=surface(x,z,dx,dz,kit);
  const face=(a,d,h,k,depth,t)=>quad(p(a,h,depth),p(d,k,depth),p(d,k-.32,depth),p(a,h-.32,depth),t);
  for(let j=0;j<8;j++){
    const a=l*j/8,d=l*(j+1)/8,h=cap+rise(j/8),k=cap+rise((j+1)/8);
    quad(p(a,cap,0),p(a,h,0),p(d,k,0),p(d,cap,0),j<4?'#8dbac6':'#739db5');
    face(a,d,h,k,.08,silver);
    face(a,d,h-.33,k-.33,.07,wood);
    if(i===2)continue;
    const top=h-.64;
    band(a,(base+top)/2,.08,.15,top-base,.2,j%4?ink:wood);
    if(j%3===1)quad(p(a+.2,base+5,.04),p(a+.2,cap-.2,.04),
      p(d-.2,cap-.2,.04),p(d-.2,base+6,.04),'#6694a9');
  }
  for(const y of [base+3.5,base+4.8,cap-.1])band(c,y,.13,l,.18,.3,silver);
}

// https://visit.withgoogle.com/guide/map/ (2026 access, medium confidence)
// Store east of the public threshold, Cafe and Huddle to the south. Locator
// only. Use the mapped entry grade, not an inferred lobby floor or stair.
// https://media.big.dk/2023/10/Gradient-Canopy-23-09-BIG-THA-6241-2288.jpg
// BIG, 2023: sheltered glazed frontage and warm framing (medium). Estimated
// opening, reveal, bay spacing and tint. No measured optical coefficients.
const half=1.65,clear=3;
function drawElevation(b,kit){
  if(kit.i!==2)return false;
  const {x,z,u,v,l,base,top,parent,T}=kit;
  const dx=(u-x)/l,dz=(v-z)/l;
  const {p,band}=surface(x,z,dx,dz,kit);
  const {x:ax,z:az}=b.anchor;
  const c=(ax-x)*dx+(az-z)*dz,head=base+clear;
  wall(b,{...kit,wall:top});
  b.doors.push({x:ax,z:az,normal:Math.atan2(dz,-dx),length:2*half,primary:true});
  // A single two-sided glass mesh. No fixed leaf, decal or sill in the gap.
  const vertices=[];
  function pane(a,d,lo,hi){
    const A=p(a,lo,0),B=p(d,lo,0),C=p(d,hi,0),D=p(a,hi,0);
    vertices.push(...A,...B,...C,...A,...C,...D);
  }
  for(const side of [-1,1]){
    const jamb=c+side*half,end=side<0?0:l;
    const span=Math.abs(end-jamb),count=Math.ceil(span/2.6);
    const mid=(jamb+end)/2;
    band(mid,base-4.46,0,span,9.08,.18,ink);
    pane(Math.min(jamb,end),Math.max(jamb,end),base+.08,head);
    band(mid,head,.04,span,.11,.19,ink);
    for(let j=0;j<count;j++){
      const post=jamb+side*(j===0?.09:j*span/count);
      const height=top-base;
      band(post,base+height/2,.08,j===0?.18:.085,height,.21,ink);
      if(j%2===0&&Math.abs(post-c)<6.4)band(post,base+1.98,.29,.15,3.96,.26,wood);
    }
  }
  for(let j=0;j<8;j++){
    const h=rise(j/8)-.65;
    if(h>0)band(j*l/8,top+h/2,.08,.12,h,.2,j%4?ink:wood);
  }
  pane(0,l,head,top);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.computeVertexNormals();
  const glass=new T.Mesh(geometry,new T.MeshStandardMaterial({color:'#77a8b9',
    roughness:.23,transparent:true,opacity:.48,depthWrite:false,side:T.DoubleSide}));
  glass.name='Gradient Canopy west glazing';
  parent.add(glass);
  band(c,head+.1,.12,2*half,.2,.32,ink);
  band(c,base+4,.98,13,.24,2.8,wood);
  band(c,base+4.2,2.32,13,.32,.22,silver);
  for(const s of [-1,1]){
    band(c+s*5.7,base+1.94,1.95,.2,3.88,.2,ink);
    band(c+s*5.7,base+3.79,1.1,.22,.18,2.35,wood);
  }
  return true;
}
