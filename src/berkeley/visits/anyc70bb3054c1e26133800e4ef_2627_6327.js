// 2333 Fulton. OSM contributors, Google aerial and August 2022 Street View.
// Rear walls, annex use/height, porch depth, plant species and side windows inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const group=[
 [515314954,9.65,[[2286,1996],[2283,1978],[2296,1976],[2296,1973],[2304,1972],[2304,1975],[2320,1973],[2323,1992],[2313,1994],[2313,1995],[2297,1998],[2297,1994]]],
 [822312284,3.45,[[2331,1995],[2328,1976],[2341,1974],[2344,1993]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 group.forEach(([way,height,pins],rear)=>{
  const pts=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const ring=h.rim[0];
   const near=([x,z],list)=>list.some(([a,b])=>Math.hypot(a-x,b-z)<1.2);
   if(pts.every(p=>near(p,ring))&&ring.every(p=>near(p,pts)))hits.push({cell,h});
  }
  if(hits.length!==1)return;
  const {cell,h}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const ring=h.rim[0],idx=ring.findIndex(([a,b])=>Math.hypot(a-pts[0][0],b-pts[0][1])<1.2);
  const step=ring[(idx+1)%ring.length][1]<ring[idx][1]-3?1:-1;
  const r=ring.map((_,k)=>ring[(idx+step*k+ring.length)%ring.length]);
  const sides=r.map(([x,z],k)=>{
   const [u,v]=r[(k+1)%r.length],l=Math.hypot(u-x,v-z);
   return {x,z,l,dx:(u-x)/l,dz:(v-z)/l};
  });
  if(sides.some(s=>s.l<.05)||sides[0].dz>-.9)return;
  const W=sides[0].l,door=rear?W*.5:2.45;
  const local=({x,z,dx,dz},a,b)=>[(a-x)*dx+(b-z)*dz,(a-x)*dz-(b-z)*dx];
  const D=Math.max(...r.map(p=>-local(sides[0],...p)[1]));
  function blockedAt(x,z){
   const [u,d]=local(sides[0],x,z);
   if(!rear&&((Math.abs(d-5.5)<.1&&u>1.65&&u<W+.6)||
    (d>0&&d<2&&Math.abs(u-4.52)<.09)||(Math.abs(d-2)<.09&&u>1.74&&u<4.52)))return true;
   if(d<0&&d>-1&&Math.abs(Math.abs(u-door)-.8)<.09)return true;
   return sides.some((s,k)=>{
    const [a,b]=local(s,x,z);
    return a>=-.08&&a<=s.l+.08&&Math.abs(b)<.13&&(k!==0||Math.abs(a-door)>.8);
   });
  }
  function draw(b,kit){
   const {tri,ground}=kit,y=b.base,t=b.eave;
   const cream='#eee7d4',sage='#a3afa3',gold='#ae8059',ink='#373846',glass='#526679',roof='#544b49';
   const face=s=>surface(s.x,s.z,s.dx,s.dz,kit);
   const {band:B,p}=face(sides[0]);
   function sash(F,a,h,d,w=1,H=1.85){
    F(a,h,d,w+.2,H+.22,.13,cream);
    F(a,h,d+.08,w,H,.07,glass);
    F(a,h+.15,d+.13,w,.065,.07,cream);
    F(a,h-H/2-.08,d+.08,w+.32,.12,.24,cream);
   }
   sides.forEach((s,k)=>{
    const {band:F}=face(s),L=s.l;
    function siding(a,c,lo,hi){
     F((a+c)/2,(lo+hi)/2,0,c-a,hi-lo,.16,sage);
     for(let h=lo+.18;h<hi;h+=.19)F((a+c)/2,h,.086,c-a,.018,.026,'#818f85');
    }
    if(k===0){
     siding(0,door-.8,y-.65,t);siding(door+.8,L,y-.65,t);
     siding(door-.8,door+.8,y+(rear?2.48:5.28),t);
     for(const a of [door-.8,door+.8])F(a,y+(rear?1.2:2.57),-.5,.14,rear?2.5:5.32,1,cream);
     F(door,y+(rear?1.24:2.65),-1.02,1.6,rear?2.5:5.32,.1,'#534137');
     sash(F,door,y+(rear?1.6:4.15),-.9,1.18,1.25);
     if(!rear)sash(F,2.45,y+7.67,.15,1.08,2.08);
    }else{
     siding(0,L,y-.65,t);
     const count=Math.floor(L/3.1);
     for(let n=0;n<count;n++)for(const h of rear?[1.85]:[1.32,4.27,7.64])
      sash(F,L*(n+.5)/count,y+h,.14,1,h<2?1.18:1.83);
    }
    F(0,(t+y)/2,.1,.15,t-y,.15,cream);
    F(L/2,t-.3,.11,L,.42,.21,rear?cream:gold);
    F(L/2,t,.14,L+.38,.16,.42,cream);
    const v=p(W/2,t+(rear?0:2),-D/2);
    tri([s.x,t,s.z],[r[(k+1)%r.length][0],t,r[(k+1)%r.length][1]],v,rear?'#777676':roof);
   });
   if(rear)return;
   const bay=(W+4.1)/2;
   for(const h of [y+4.22,y+7.63]){
    B(bay,h,.43,3.13,3.18,.88,sage);
    for(const a of [bay-.65,bay+.65])sash(B,a,h,.94,1.06,2.18);
    for(const sign of [-1,1]){
     const [x,,z]=p(bay+sign*1.53,h,.91),{dx,dz}=sides[0];
     const F=surface(x,z, .7071*dx-sign*.7071*dz,.7071*dz+sign*.7071*dx,kit).band;
     F(sign*.59,h,0,1.24,3.22,.15,sage);
     sash(F,sign*.59,h,.11,.8,2.14);
    }
    B(bay,h-1.43,.56,3.42,.54,1,ink);
    for(let n=-1;n<=1;n++)B(bay+n,h-1.43,1.08,.87,.36,.06,gold);
   }
   for(const a of [bay-.74,bay+.74])sash(B,a,y+1.32,.15,1,1.25);
   const peak=p(bay,t+1.91,1.38);
   tri(p(bay-2.57,t,1.38),peak,p(bay+2.57,t,1.38),'#52576a');
   for(const s of [-1,1]){
    const e=p(bay+s*2.67,t,1.42),f=p(bay+s*2.67,t,-5),g=p(bay,t+1.91,-5);
    tri(e,peak,g,roof);tri(e,g,f,roof);
    for(let m=0;m<26;m++)B(bay+s*m*.102,t+1.91-m*.073,1.44,.16,.16,.2,cream);
   }
   const deck=y+2.78;
   B(2.25,deck-.17,1,4.6,.34,2.2,ink);
   B(2.25,y+5.92,1,4.96,.22,2.49,roof);
   for(const a of [.08,1.72,3.14,4.5]){
    B(a,y+4.3,1.92,.16,3.1,.16,cream);
    for(const h of [3.62,5.37,5.66])B(a,y+h,1.92,.27,.13,.27,gold);
   }
   for(let a=1.8;a<4.5;a+=.16)B(a,deck+.48,2,.047,.96,.06,ink);
   B(3.12,deck+.98,2,2.8,.1,.13,ink);
   const grade=(a,d)=>{const [x,,z]=p(a,0,d);return ground(x,z)};
   const bottom=grade(.86,5.38);
   for(let n=0;n<16;n++){
    const d=2.12+n*.215,h=deck-(deck-bottom)*n/16;
    B(.86,h-.09,d,1.58,.18,.24,'#80716a');
    for(const a of [.09,1.63]){
     B(a,h+.46,d,.055,.97,.055,ink);
     B(a,h+.97,d,.09,.15,.27,cream);
    }
   }
   for(let a=1.88;a<W+.5;a+=.46){
    const G=grade(a,5.5);
    for(let n=0;n<9;n++)B(a,G+.18+n*.14,5.5,.47,.105,.09,'#766352');
    if(Math.round((a-1.88)/.46)%4===0)B(a,G+.7,5.45,.12,1.4,.13,ink);
   }
   for(let n=0;n<6;n++)B(.86,grade(.86,5.53+n*.27)+.02,5.53+n*.27,1.48,.045,.28,'#bcb3a4');
   for(const [a,d,H,R] of [[2.1,5.96,.69,.39],[3.39,6,1.53,.86],[4.85,6,.84,.44],[7.36,5.94,4.4,1.31],[1.84,3,5.63,.69],[2.77,4,2.58,.53]]){
    const G=grade(a,d);
    B(a,G+H*.4-.05,d,.12,H*.8+.16,.13,'#675041');
    for(let m=0;m<20;m++){
     const q=m*2.4,l=R*(.6+.39*Math.sin(3*q)**2),u=a+Math.cos(q)*l,v=d+Math.sin(q)*l;
     const top=G+H-.33*R+.31*R*Math.sin(q*7);
     tri(p(a-.18,G+H-R*1.5,d),p(u,top,v),p(a+.24,G+H-R*.88,d+.16),
       (d<5?['#703f32','#9a633f','#583929']:['#647437','#485933','#819047'])[m%3]);
    }
   }
  }
  replaceDefault(cell,h,{id:'fulton-'+way,height,draw,blockedAt});
 });
}
