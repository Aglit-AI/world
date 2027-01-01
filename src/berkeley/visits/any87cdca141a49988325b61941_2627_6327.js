// OSM contributors (ways below), Google aerial and Bowditch, Haste and Channing
// street views. Heights, setbacks behind foliage, rear openings and species inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [109192582,[[4130,1802],[4100,1807],[4102,1821],[4020,1834],[4027,1873],[4008,1876],[4012,1900],[4017,1899],[4026,1954],[4073,1946],[4069,1923],[4096,1918],[4099,1940],[4104,1971],[4167,1961],[4144,1817],[4132,1819]]],
 [410615366,[[4018,1993],[4095,1981],[4090,1948],[4013,1960]]]
];
const iron='#38383a',sand='#e7d9bf',glass='#63838a',clay='#965038';

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [id,pins] of sites){
  const apt=id===410615366, height=apt?12.4:17.8;
  const pts=pins.map(([u,v])=>[(i+u/4096-frame.ox)*frame.span,(j+v/4096-frame.oz)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const r=h.rim[0];
   if(r.length<pts.length-1||r.length>pts.length+1)continue;
   // The survey includes one collinear vertex on the east wing.
   const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.92;
   if(r.every(q=>pts.some(p=>near(p,q)))&&pts.every((p,n)=>
     (!apt&&n===12)||r.some(q=>near(p,q))))hits.push({cell,h});
  }
  if(hits.length!==1)continue;
  const {cell,h}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'hidden lift tiered part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const walls=pts.map(([a,c],k)=>{
   const [x,z]=pts[(k+1)%pts.length],L=Math.hypot(a-x,c-z);
   const door=apt?(k===0?L*.51:k===3?L*.59:null):(k===5||k===0?L*.5:null);
   return {x,z,L,dx:(a-x)/L,dz:(c-z)/L,k,door};
  });
  function blockedAt(x,z){
   return walls.some(({x:a,z:c,dx,dz,L,door})=>{
    const u=(x-a)*dx+(z-c)*dz,d=(x-a)*dz-(z-c)*dx;
    if(u<-.12||u>L+.12)return false;
    if(door!=null&&d>0&&d<1.4&&Math.abs(Math.abs(u-door)-1.17)<.08)return true;
    if(door!=null&&Math.abs(u-door)<1.32)return false;
    return Math.abs(d)<.17;
   });
  }
  function draw(b,kit){
   const {ground,tri,quad}=kit,base=b.base,top=b.eave,deck=apt?top:base+7.8;
   // Slice the concave plan at every change in wall direction.
   const cuts=[...new Set(pts.map(p=>p[1]))].sort((a,b)=>a-b);
   for(let n=1;n<cuts.length;n++){
    const z=cuts[n-1],v=cuts[n],mid=(z+v)/2;
    const xs=walls.filter(w=>(w.z>mid)!==(w.z+w.dz*w.L>mid))
     .map(w=>t=>w.x+(t-w.z)*w.dx/w.dz).sort((a,b)=>a(mid)-b(mid));
    for(let m=0;m+1<xs.length;m+=2){
     const l=xs[m],r=xs[m+1];
     quad([l(z),deck,z],[l(v),deck,v],[r(v),deck,v],[r(z),deck,z],'#b5b4ab');
    }
   }
   for(const {x,z,L,dx,dz,k,door} of walls){
    const {band,p}=surface(x,z,dx,dz,kit);
    const grade=(u,d=.35)=>{const [a,,c]=p(u,0,d);return ground(a,c)};
    const front=apt?(k===0||k===3):(k===3||k===5||k===7||k===0);
    const tint=apt?'#e3b497':'#eee5cc';
    const wall=(l,r,lo,hi,color)=>{if(r>l&&hi>lo)band((l+r)/2,(lo+hi)/2,-.1,r-l,hi-lo,.2,color)};
    const foot=Math.min(base,grade(0),grade(L))-1;
    const belt=base+(apt?3.65:.55);
    const span=(l,r)=>{wall(l,r,foot,belt,apt?'#967960':sand);wall(l,r,belt,deck,tint)};
    if(door==null)span(0,L);
    else{
     const g=grade(door),head=g+2.74;
     span(0,door-1.45);span(door+1.45,L);
     wall(door-1.45,door+1.45,head,deck,tint);
     for(const s of [-1,1]){
      band(door+s*1.4,g+1.37,-.52,.1,2.74,1.08,iron);
      band(door+s*1.28,g+1.3,-1,.18,2.6,.09,glass);
      band(door+s*1.17,g+1.2,.67,.045,.94,.045,iron);
      band(door+s*1.17,g+1.66,.67,.055,.055,1.35,iron);
     }
     band(door,head+.08,.2,3.32,.16,2.5,apt?sand:iron);
     band(door,g-.045,-.45,2.9,.09,1.35,'#b7b0a3');
     // Fit each approach to the sidewalk. Keep the middle clear of risers.
     const reach=apt?1.45:2.9;
     const walk=(u,d)=>p(u,grade(u,d)+.025,d);
     for(let j=0;j<6;j++){
      const a=j*reach/6,c=(j+1)*reach/6;
      quad(walk(door-1.15,a),walk(door-1.15,c),walk(door+1.15,c),walk(door+1.15,a),'#c4bdb1');
     }
     if(!apt&&k===5)for(const s of [-1,1]){
      for(let j=0;j<3;j++){
       const u=door+s*1.92,d=.25+j*.42;
       const y=grade(u,d);
       band(u,y+.05-j*.01,d,1.38,.16,.42,'#c6bba7');
      }
     }
    }
    band(L/2,deck+.13,0,L+.09,.26,.35,apt?clay:iron);
    if(L<2)continue;
    const count=apt?(k%2?6:12):Math.max(1,Math.round(L/2.5)),step=L/count;
    for(let n=0;n<count;n++){
     const u=(n+.5)*step,g=grade(u),clear=door==null||Math.abs(u-door)>1.55+step/2;
     if(apt){
      const corner=(k===0&&n===count-1)||(k===3&&n===0);
      if(corner)band(u,top+.8,-1.45,step,1.6,3,tint);
      if((n===count-2||n===0)&&!corner)band(u,base+9,.12,step,5.8,.3,'#f1ddc1');
      for(let f=0;f<3;f++){
       const y=base+3.95+f*3.1,w=step*.59;
       if(!f&&!clear&&g+2.75>y-1)continue;
       const arch=corner&&f===2;
       band(u,y,.14,w+.16,2.14,.34,'#b99779');
       band(u,y,.31,w,2,.09,'#45505a');
       band(u,y-.96,.36,w+.24,.1,.28,sand);
       band(u,y,.37,.06,2,.06,sand);
       band(u,y+.32,.37,w,.06,.06,iron);
       if(arch){
        for(let t=0;t<14;t++){
         const arc=(j,r)=>p(u+r*Math.cos(j*Math.PI/14),y+1+r*Math.sin(j*Math.PI/14),.37);
         const r=w/2;
         tri(p(u,y+1,.37),arc(t,r),arc(t+1,r),glass);
         quad(arc(t,r),arc(t,r+.12),arc(t+1,r+.12),arc(t+1,r),sand);
        }
        band(u,y-1,.72,step,.1,1.4,iron);
        band(u,y,1.38,step,.06,.06,iron);
        for(let j=0;j<=10;j++)band(u+step*(j/10-.5),y-.5,1.38,.035,1,.035,iron);
       }
      }
     }else if(clear){
      band(u,base+3.88,.04,step-.09,6.55,.1,n%3?'#77999a':'#59797e');
      band(u-step/2,base+3.88,.14,.105,6.7,.18,iron);
      for(const y of [2.8,4.6,6.1])band(u,base+y,.13,step,.08,.12,iron);
     }
     if(front&&clear){
      const d=apt?.72:1.45,H=apt?1.85:.7;
      band(u,g-.02,d,step,.15,d*1.7,'#775744');
      for(let j=0;j<5;j++){
       const a=u+(j-2)*.24,h=H*(.82+.17*Math.sin(j*.8+n));
       band(a,g+h/2,d,.34,h,.62+.22*Math.sin(j*.7),['#475534','#566739','#65713c'][(n+j)%3]);
       for(let s=0;s<4;s++)tri(p(a-.14,g+h*.8,d+.3),p(a+.11,g+h+.16,d+.45*s/4),p(a+.16,g+h*.8,d+.32),'#667538');
      }
     }
    }
    if(apt&&k===3){
     // Bowditch steel escape and ladder above the garage opening.
     const a=L*.64;
     for(const y of [base+6,base+9.1]){
      band(a,y,.81,2.65,.1,1.55,'#ab8467');
      band(a,y+.93,1.55,2.65,.05,.05,sand);
      for(let j=-6;j<=6;j++)band(a+j*.21,y+.46,1.55,.035,.92,.035,sand);
     }
     for(const s of [-1,1])band(a+s*.34,base+9.3,1.62,.055,6.65,.065,sand);
     for(let j=0;j<22;j++)band(a,base+6.16+j*.3,1.62,.68,.04,.06,sand);
    }
    if(!apt&&(k===3||k===7)){
     for(let j=0;j<Math.floor(L/1.5);j++){
      const u=(j+.5)*1.5,y=grade(u,2.48);
      band(u,y+.22,2.48,1.49,.45,.29,'#ccbaa0');
      band(u,y+.47,2.48,1.5,.07,.34,'#e7dbc4');
     }
     band(L/2,deck+.36,-10,L+.86,.26,22,'#aab4bd');
     for(let j=0;j<L;j+=.68)band(j,deck+.52,-10,.055,.07,22,'#d6dbdf');
    }
   }
   if(!apt){
    const {x,z,dx,dz,L}=walls[14],{band}=surface(x,z,dx,dz,kit);
    const H=top-deck,W=13.5;
    band(L/2,deck+H/2,-W/2,L,H,W,'#c39b69');
    for(const s of [0,-W])for(let n=0;n<24;n++){
     const u=(n+.5)*L/24;
     for(let j=0;j<3;j++)band(u,deck+H*(j+.5)/3,s,L/24-.24,H/3-.65,.15,glass);
    }
    for(const u of [0,L])for(let j=0;j<5;j++)band(u,deck+H/2,-2-j*1.15,.15,H-.5,1.06,'#839da2');
    band(L/2,top+.12,-W/2,L+.4,.24,W+.4,'#dad9cf');
    for(let j=0;j<6;j++)band(6+j*9,top+.63,-6,4,1,3,'#939493');
   }
  }
  replaceDefault(cell,h,{id:'bowditch-'+id,height,draw,blockedAt});
 }
}
