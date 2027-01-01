// Dana Street. OSM contributors, aerial and May 2025 street imagery.
// Inferred heights, rear openings, dormer depths, planting and porch grades.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819915666,[[3176,2493],[3179,2511],[3147,2517],[3144,2498]]],
 [819915710,[[3173,2474],[3176,2491],[3139,2496],[3137,2485],[3153,2482],[3152,2477]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,pins],bay)=>{
  const pts=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pts.length)continue;
   const ring=pts.map(([x,z])=>h.rim[0].find(([a,c])=>Math.hypot(a-x,c-z)<.84));
   if(ring.every(Boolean)&&new Set(ring).size===pts.length)hits.push({cell,h,ring});
  }
  if(hits.length!==1)return;
  const {cell,h,ring}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const edges=ring.map(([x,z],k)=>{
   const [a,c]=ring[(k+1)%ring.length],l=Math.hypot(a-x,c-z);
   return {x,z,l,dx:(a-x)/l,dz:(c-z)/l};
  });
  const {x,z,l:W,dx,dz}=edges[0],door=W*(bay?.74:.34),height=bay?6.95:3.32;
  const depth=([a,c])=>(c-z)*dx-(a-x)*dz,D=depth(ring[2]);
  function blockedAt(a,c){
   return edges.some(({x,z,dx,dz,l},k)=>{
    const u=(a-x)*dx+(c-z)*dz,d=(a-x)*dz-(c-z)*dx;
    if(u<-.12||u>l+.12)return false;
    if(k)return Math.abs(d)<.14;
    const t=Math.abs(u-door);
    return Math.abs(d)<.14&&t>.76||d<0&&d>-.58&&Math.abs(t-.76)<.1||
     !!bay&&(d>=0&&d<.57&&Math.abs(u-W*.245)<1.18||
      d>0&&d<2.25&&Math.abs(t-1.32)<.12);
   });
  }
  function draw(b,kit){
   const {tri,ground}=kit,{p,band:B}=surface(x,z,dx,dz,kit);
   const y=b.base,e=b.eave,wall=bay?'#b6a999':'#e4ca8c',trim='#f2e7d5',
    roof=bay?'#49484c':'#3e4442',dark='#393233',glass='#50616a';
   const grade=(u,d)=>{const [a,,c]=p(u,0,d);return ground(a,c)};
   const face=(a,b,c,d,color)=>{tri(a,b,c,color);tri(a,c,d,color)};
   function sash(A,u,v,w,h,d){
    A(u,v,d,w+.16,h+.18,.105,trim);
    A(u,v,d+.065,w,h,.05,dark);
    for(const s of [-1,1])A(u,v+s*h*.24,d+.1,w-.09,h*.45,.03,s>0?'#71818a':glass);
    A(u,v-h*.5-.07,d+.06,w+.25,.095,.2,trim);
   }
   edges.forEach(({x,z,dx,dz,l},k)=>{
    const {band:A}=surface(x,z,dx,dz,kit);
    const panel=(u,w)=>{
     A(u,y+height/2-.31,-.075,w,height+.62,.16,wall);
     A(u,y+.07,.014,w,.34,.13,'#85796b');
     if(!k)for(let v=.35;v<height-.12;v+=.18)A(u,y+v,.02,w,.019,.045,bay?'#978b80':'#c4aa70');
    };
    A(l/2,e,.02,l+.18,.18,.36,trim);
    A(.07,y+height/2,.03,.14,height,.095,trim);
    if(k){
     panel(l/2,l);
     const n=Math.floor(l/3.1);
     for(let a=0;a<n;a++)for(let f=0;f<=bay;f++)sash(A,l*(a+.5)/n,y+1.95+3.24*f,.86,1.44,.08);
    }else{
     panel((door-.76)/2,door-.76);
     panel((W+door+.76)/2,W-door-.76);
    }
   });
   const floor=y+(bay?.92:.27);
   B(door,(floor+2.18+e)/2,-.075,1.52,e-floor-2.18,.16,wall);
   for(const s of [-1,1]){
    B(door+s*.76,floor+1.09,-.26,.095,2.18,.62,trim);
    B(door+s*.62,floor+1.09,-.55,.18,2.18,.08,dark);
   }
   B(door,floor+2.18,-.26,1.55,.12,.65,trim);
   B(door,floor-.06,-.25,1.5,.11,.7,dark);
   const steps=bay?6:2,end=bay?2.13:.8;
   const rise=(floor-grade(door,end))/steps;
   for(let n=0;n<steps;n++){
    const h=(steps-n)*rise+.08;
    B(door,floor-rise*n-h/2,end*(n+.5)/steps,2.47,h,end/steps+.015,'#665852');
   }
   if(bay){
    const u=W*.245;
    B(u,y+3.43,.235,2.35,6.74,.54,wall);
    for(const f of [y+2.28,y+5.44]){
     sash(B,u,f,1,1.55,.55);
     for(const s of [-1,1]){
      const [a,,c]=p(u+s*.94,0,.33);
      const A=surface(a,c,dx*.8-dz*.6*s,dz*.8+dx*.6*s,kit).band;
      A(0,f,-.08,.77,2.88,.18,wall);
      sash(A,0,f,.52,1.53,.05);
     }
    }
    sash(B,door,y+5.45,1.05,1.55,.1);
    for(const s of [-1,1]){
     B(door+s*1.32,y+1.91,1.47,.19,3.8,.19,trim);
     B(door+s*1.32,y+.78,1.47,.38,1.56,.38,wall);
     for(let n=0;n<8;n++){
      const d=.19+n*.25;
      B(door+s*1.32,floor+.45-rise*d*steps/end,d,.055,.9,.055,dark);
      B(door+s*1.32,floor+.9-rise*d*steps/end,d,.095,.13,.28,dark);
     }
    }
    B(door,y+3.75,.83,3.6,.24,1.96,trim);
    const cap=p(door,y+4.48,.45);
    const corners=[[-1.84,0],[1.84,0],[1.84,1.85],[-1.84,1.85]].map(([u,d])=>p(door+u,y+3.88,d));
    corners.forEach((a,k)=>tri(a,cap,corners[(k+1)%4],roof));
    const ridge=p(W/2,e+1.42,-4.5),rear=p(W/2,e+1.32,-depth(ring[4])+.6);
    const r=ring.map(([a,c])=>[a,e,c]);
    tri(r[0],ridge,r[1],roof);
    face(r[1],ridge,rear,r[2],roof);
    tri(r[2],rear,r[3],roof);tri(r[3],rear,r[4],roof);
    tri(r[4],rear,r[5],roof);face(r[5],rear,ridge,r[0],roof);
    B(W/2,e+.42,-1.26,1.9,.88,1.54,wall);
    sash(B,W/2,e+.45,1.19,.42,-.42);
    B(W/2,e+.93,-1.26,2.2,.15,1.84,trim);
   }else{
    const peak=e+4.48;
    for(const d of [0,-D])tri(p(0,e,d),p(W/2,peak,d),p(W,e,d),wall);
    for(const s of [-1,1]){
     const edge=W/2+s*(W/2+.24);
     face(p(edge,e-.13,.32),p(W/2,peak+.16,.32),p(W/2,peak+.16,-D-.28),p(edge,e-.13,-D-.28),roof);
     face(p(edge,e-.13,.33),p(W/2,peak+.16,.33),p(W/2,peak-.06,.33),p(edge,e-.35,.33),trim);
     sash(B,W/2+s*.94,e+1.57,.43,1.25,.09);
     B(W/2+s*(W/2-.69),e+.98,-6,1.49,2.02,3.7,wall);
     B(W/2+s*(W/2-.69),e+2.08,-6,1.77,.19,4,roof);
    }
    sash(B,W/2,e+1.57,1.18,1.25,.09);
    for(const u of [.1,.63,.8])sash(B,W*u,y+1.67,.85,1.47,.09);
    for(let n=0;n<45;n++){
     const u=W*(.55+.42*((n*17)%45)/45),d=.42+.84*Math.sin(n*2.4)**2,g=grade(u,d);
     const h=1.45+2.12*Math.sin(n*1.77)**2;
     for(let k=0;k<6;k++){
      const a=k*1.047;
      tri(p(u-.36,g+.05,d),p(u+.23*Math.cos(a),g+h,d+.32*Math.sin(a)),p(u+.44,g+.18,d+.4*Math.cos(a)),['#374727','#556438','#637240'][k%3]);
     }
    }
   }
   for(let n=0;n<5;n++)for(let k=0;k<5;k++){
    const u=W*(n+.5)/5,d=.49+k*.98;
    if(!bay&&n>2&&k<2)continue;
    B(u,grade(u,d)-.043,d,W/5-.014,.11,.969,(n+k)%3?'#a59e92':'#afa89d');
   }
  }
  replaceDefault(cell,h,{id:'dana-'+way,height,draw,blockedAt});
 });
}
