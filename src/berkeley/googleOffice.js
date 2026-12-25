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
  const size=ring.reduce((s,[u,v],i)=>{
    const [p,q]=ring[(i+1)%ring.length];
    return s+(u-x)*(q-z)-(v-z)*(p-x);
  },0)/2;
  data.cells.get(k).houses.push({x,z,rim:[ring],size,height:9.6,levels:3,lift:0,
    name:'Google Gradient Canopy',colour:'#41647a',tile:ink,shape:'flat',
    tiered:true,unknown:false,pitched:false,anchor:{x:a,z:c},
    campusArt:{wall,roof,entryId:'google-gradient-west',approach:30,pitch:-.21}});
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
  const {i,x,z,u,v,l,base,wall:cap,signs,quad}=kit;
  const dx=(u-x)/l,dz=(v-z)/l,c=l/2;
  const {p,band}=surface(x,z,dx,dz,kit);
  const face=(a,d,h,k,depth,t)=>quad(p(a,h,depth),p(d,k,depth),p(d,k-.32,depth),p(a,h-.32,depth),t);
  for(let j=0;j<8;j++){
    const a=l*j/8,d=l*(j+1)/8,h=cap+rise(j/8),k=cap+rise((j+1)/8);
    quad(p(a,cap,0),p(a,h,0),p(d,k,0),p(d,cap,0),j<4?'#8dbac6':'#739db5');
    face(a,d,h,k,.08,silver);
    face(a,d,h-.33,k-.33,.07,wood);
    const top=h-.64;
    band(a,(base+top)/2,.08,.15,top-base,.2,j%4?ink:wood);
    if(j%3===1)quad(p(a+.2,base+5,.04),p(a+.2,cap-.2,.04),
      p(d-.2,cap-.2,.04),p(d-.2,base+6,.04),'#6694a9');
  }
  for(const y of [base+3.5,base+4.8,cap-.1])band(c,y,.13,l,.18,.3,silver);
  if(i!==2)return;
  b.doors.push({x:(x+u)/2,z:(z+v)/2,normal:Math.atan2(dz,-dx),length:6,primary:true});
  band(c,base+4,.98,13,.24,2.8,wood);
  band(c,base+4.2,2.32,13,.32,.22,silver);
  band(c,base+3.44,.4,10,.87,.3,silver);
  for(const offset of [-3,-1.5,0,1.5,3])band(c+offset,base+1.5,.24,.1,3,.19,silver);
  for(const offset of [-1.35,-.15,.15,1.35])band(c+offset,base+1.22,.33,.06,.68,.09,wood);
  signs.push({name:'Google Visitor Experience',engraved:true,theme:{tint:silver},
    plaque:base+3.44,letterHeight:.61,projection:.58,
    front:{a:(x+u)/2,c:(z+v)/2,nx:dz,nz:-dx,l:9.7}});
}
