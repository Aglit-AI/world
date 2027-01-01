// OSM ways, Esri World Imagery and March 2025 Street View. Rear bays,
// heights, recessed entries and planting depths are inferred. No shop signs.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [185773040,[[4070,2666],[4033,2669],[4031,2647],[4076,2643],[4077,2657],[4070,2657]]],
 [473222304,[[4031,2531],[4030,2523],[4028,2524],[4027,2515],[4047,2514],[4046,2503],[4107,2499],[4109,2527],[4034,2532],[4034,2530]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,pins],apt)=>{
  const m=frame.span/4096;
  const world=([u,v])=>[(i-frame.ox)*frame.span+u*m,(j-frame.oz)*frame.span+v*m];
  const points=pins.map(world),hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0];
   if(h.rim?.length!==1||r.length<4)continue;
   const near=([x,z],list)=>list.some(([a,c])=>Math.hypot(a-x,c-z)<1.1);
   if(points.every(p=>near(p,r))&&r.every(p=>near(p,points)))hits.push({cell,h});
  }
  if(hits.length!==1)return;
  const [{cell,h}]=hits;
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const ring=h.rim[0].slice();
  const area=ring.reduce((a,[x,z],n)=>{const [u,v]=ring[(n+1)%ring.length];return a+x*v-z*u},0);
  if(area<0)ring.reverse();
  function side([x,z],[a,c]){
   const L=Math.hypot(a-x,c-z);
   return {x,z,L,dx:(a-x)/L,dz:(c-z)/L};
  }
  const edges=ring.map((p,n)=>side(p,ring[(n+1)%ring.length])).filter(e=>e.L>.05);
  const front=side(points[0],points[apt?3:1]);
  const local=({x,z,dx,dz},a,c)=>[(a-x)*dx+(c-z)*dz,(a-x)*dz-(c-z)*dx];
  const isFront=e=>Math.abs(local(front,e.x,e.z)[1])<1.45&&e.dx*front.dx+e.dz*front.dz>.8;
  const entry=edges.filter(isFront).sort((a,b)=>b.L-a.L)[0];
  if(!entry||entry.L<3)return;
  const door=entry.L*.5,gap=apt?.98:.87;
  const W=front.L,height=apt?11.4:6.9;
  function blockedAt(x,z){
   return edges.some(e=>{
    const [u,d]=local(e,x,z);
    if(u<-.09||u>e.L+.09)return false;
    const off=Math.abs(u-door);
    if(e===entry&&off<gap+.09)return Math.abs(off-gap)<.1&&d>=-1.05&&d<.1;
    return Math.abs(d)<.135;
   });
  }
  function draw(b,kit){
   const {tri,quad,ground}=kit,y=b.base,t=b.eave;
   const cream='#eee6d5',paint=apt?'#c68470':'#854f37',dark='#493934',glass='#415660';
   const face=e=>surface(e.x,e.z,e.dx,e.dz,kit);
   const {band:B,p}=face(front);
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   for(const e of edges){
    const {band:F}=face(e),L=e.L;
    function wall(a,c,base){
     F((a+c)/2,(base+t)/2,-.095,c-a,t-base,.19,paint);
     if(!apt)for(let v=Math.max(y,base)+.12;v<t;v+=.21)
      F((a+c)/2,v,.01,c-a,.024,.035,'#673e2f');
    }
    if(e===entry){
     wall(0,door-gap,y-1);wall(door+gap,L,y-1);wall(door-gap,door+gap,y+2.4);
     for(const s of [-1,1]){
      F(door+s*gap,y+1.17,-.48,.13,2.5,1.07,dark);
      F(door+s*gap,y+1.21,.04,.15,2.46,.12,cream);
     }
     F(door,y+2.4,-.45,2*gap+.25,.16,1.2,cream);
     F(door,y-.06,-.45,gap*2,.12,1.1,'#a9a399');
    }else wall(0,L,y-1);
    F(L/2,t-.09,0,L+.06,.19,.3,apt?cream:dark);
    const n=Math.floor(L/(apt?3.15:3.45));
    for(let k=0;k<n;k++)for(let floor=0;floor<(apt?3:2);floor++){
     const u=(k+.5)*L/n,v=y+(apt?3.56:1.62)+floor*(apt?2.93:3.12);
     if(e===entry&&!apt&&!floor&&Math.abs(u-door)<gap+1.15)continue;
     const w=apt&&isFront(e)?2.54:1.53;
     F(u,v,.045,w+.2,1.83,.1,cream);F(u,v,.111,w,1.64,.052,glass);
     F(u,v,.15,.064,1.7,.055,cream);F(u,v+.47,.15,w,.065,.06,cream);
     F(u,v-.89,.14,w+.28,.1,.24,apt?cream:dark);
    }
   }
   // Clip horizontal roof strips at each vertex, including the rear offsets.
   const uv=ring.map(([x,z])=>local(front,x,z));
   const cuts=[...new Set(uv.map(q=>q[1]))].sort((a,b)=>a-b);
   const depth=-cuts[0],ridge=-depth/2;
   if(!apt)cuts.push(ridge);
   cuts.sort((a,b)=>a-b);
   const roof=(u,d)=>p(u,t+(apt?0:Math.max(0,2.15*(1-Math.abs(d-ridge)/-ridge))),d);
   for(let k=1;k<cuts.length;k++){
    const a=cuts[k-1],c=cuts[k],mid=(a+c)/2;
    if(c-a<.00001)continue;
    const lines=[];
    uv.forEach(([u,d],n)=>{
     const [v,f]=uv[(n+1)%uv.length];
     if((d>mid)!==(f>mid))lines.push(h=>u+(v-u)*(h-d)/(f-d));
    });
    lines.sort((l,r)=>l(mid)-r(mid));
    for(let n=1;n<lines.length;n+=2){
     const l=lines[n-1],r=lines[n];
     quad(roof(l(a),a),roof(l(c),c),roof(r(c),c),roof(r(a),a),apt?'#b7b3a7':'#524e4b');
     if(!apt)for(const line of [l,r])quad(p(line(a),t,a),roof(line(a),a),roof(line(c),c),p(line(c),t,c),paint);
    }
   }
   function rail(a,c,v,d){
    B((a+c)/2,v+1,d,c-a,.067,.08,cream);
    for(let u=a;u<c;u+=.16)B(u,v+.5,d,.034,1,.04,cream);
   }
   if(apt){
    for(let f=0;f<3;f++){
     const v=y+2.54+2.93*f;
     B(W/2,v,1,W+.23,.19,2.68,cream);rail(0,W,v,2.29);
    }
    const s=W*.52;
    for(let k=-3;k<=3;k++)B(s+k*.32,y+7.45,2.39,.074,10.1,.14,cream);
    for(let k=0;k<18;k++)for(let j=-3;j<3;j++)
     B(s+(j+.5)*.32,y+2.6+k*.54+(j%2?.22:0),2.4,.33,.063,.15,cream);
    B(s,t+.51,1.08,2.21,1.02,2.5,paint);
    B(s,t+1.05,1.08,2.32,.11,2.6,cream);
    for(const u of [.14,W-.14])B(u,y+5.5,2.15,.23,11,.24,paint);
   }else{
    B(W/2,t+2.14,ridge,W+.32,.18,.25,dark);
    B(W/2,t+.4,-1.4,3.4,.18,2.3,'#686664');
    rail(W/2-1.7,W/2+1.7,t+.5,-.29);
    for(let n=0;n<13;n++)B(W/2+1.55+n*.19,t+.47-n*.17,-.19,.23,.07,.79,'#888782');
   }
   const center=local(front,entry.x,entry.z)[0]+door;
   for(let step=0;step<4;step++){
    const d=.18+step*.32,g=grade(center,d),v=y+(g-y)*(step+1)/4;
    if(y>g+.08)B(center,(v+g)/2-.04,d,gap*2,Math.max(.08,v-g+.08),.33,'#aaa69c');
   }
   for(let n=0;n<9;n++){
    const d=1.62+n*.31;
    B(center,grade(center,d)+.008,d,2*gap,.048,.33,'#afa79a');
   }
   // Understory only. Leave existing street trees and sight lines intact.
   for(let n=0;n<W/.62;n++){
    const u=.3+n*.62;
    if(Math.abs(u-center)<gap+.49)continue;
    const d=apt?3.05:1.98,g=grade(u,d),hgt=apt?.54:1.05+.38*Math.sin(n);
    B(u,g-.016,d,.64,.095,1.32,apt?'#748349':'#554738');
    for(let j=0;j<16;j++){
     const a=j*2.4,x=u+.42*Math.cos(a),z=d+.55*Math.sin(a);
     tri(p(u-.13,g,d),p(u+.15,g,d+.12),p(x,g+hgt*(.78+.21*Math.cos(3*a)),z),['#526738','#71834c','#344d33'][j%3]);
    }
   }
  }
  replaceDefault(cell,h,{id:'hillegass-parker-'+way,height,draw,blockedAt});
 });
}
