// Delaware St, south side. OSM outlines, July 2024 street views and aerial.
// Inferred heights, obscured openings, back elevations and planting depths.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const lots=[
 [433096658,-11.6,10.5,7.8,17.4,7.4,'#8194aa','#855951'],
 [433096659,.8,8.3,12.3,16.3,7.7,'#efd8a0','#484957'],
 [433096660,22.4,10.6,13,32.8,9.2,'#e6dfcf','#bcbbb4']
];
const c=Math.cos(.158),s=Math.sin(.158);
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 const ox=(i-frame.ox+1525.24/4096)*frame.span,oz=(j-frame.oz+71.65/4096)*frame.span;
 for(const [id,X,Z,width,depth,height,paint,roof] of lots){
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||!h.rim[0].length)continue;
   const u=[],v=[];
   for(const [x,z] of h.rim[0]){
    const a=x-ox-X,b=z-oz-Z;
    u.push(a*c-b*s);v.push(a*s+b*c);
   }
   const l=Math.min(...u),r=Math.max(...u),f=Math.min(...v),b=Math.max(...v);
   if(Math.abs(l+r)<3&&Math.abs(f+b)<4&&Math.abs(r-l-width)<2&&Math.abs(b-f-depth)<3)
    hits.push({cell,h,l,f,W:r-l,D:b-f});
  }
  if(hits.length!==1)continue;
  const {cell,h,l,f,W,D}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const x=ox+X+l*c+f*s,z=oz+Z-l*s+f*c;
  const apt=id===433096660,blue=id===433096658;
  const door=W*(apt?.69:blue?.68:.32),gap=1.05,drive=apt?W*.41:0;
  function blockedAt(a,b){
   const u=(a-x)*c-(b-z)*s,v=(a-x)*s+(b-z)*c;
   if(u<-.12||u>W+.12)return false;
   const off=Math.abs(u-door);
   if(v<-.14)return !blue&&Math.abs(v+3.95)<.1&&u>drive&&off>1.25;
   if(v>D+.14)return false;
   return u<.14||W-u<.14||D-v<.14||v<.14&&u>drive&&off>gap||
    v<1.15&&Math.abs(off-gap)<.1||apt&&u<drive&&Math.abs(v-6)<.12;
  }
  function draw(b,kit){
   const {band:B,p}=surface(x,z,c,-s,kit),y=b.base,t=b.eave;
   const trim=blue?'#faf1db':apt?'#b58c60':'#cf9955',glass='#415364';
   const grade=(a,d)=>{const [u,,v]=p(a,0,d);return kit.ground(u,v)};
   function windowAt(A,u,v,w){
    A(u,v,.045,w+.19,1.67,.13,trim);
    A(u,v,.124,w,1.48,.054,glass);
    A(u,v+.14,.16,w,.055,.04,trim);
    A(u,v-.84,.13,w+.32,.1,.25,trim);
    if(w>1.3)A(u,v,.17,.06,1.5,.05,trim);
   }
   const sides=[[x,z,c,-s,W],[x+c*W,z-s*W,s,c,D],
    [x+c*W+s*D,z-s*W+c*D,-c,s,W],[x+s*D,z+c*D,-s,-c,D]];
   sides.forEach(([a,d,dx,dz,L],k)=>{
    const {band:A}=surface(a,d,dx,dz,kit);
    function panel(left,right,base,top,color){
     A((left+right)/2,(base+top)/2,-.1,right-left,top-base,.2,color);
    }
    if(k)panel(0,L,y-.85,t,paint);
    else{
     panel(drive,door-gap,y-.85,y+2.85,apt?trim:paint);
     panel(door+gap,W,y-.85,y+2.85,apt?trim:paint);
     panel(0,W,y+2.85,t,paint);
    }
    A(L/2,t-.08,0,L+.23,.22,.39,apt?paint:trim);
    if(!apt)for(let v=y+2.95;v<t-.15;v+=.19)A(L/2,v,.008,L,.015,.027,blue?'#697d91':'#d7bd87');
    if(apt&&!k)for(let u=.1;u<W;u+=.15)A(u,(t+y+2.85)/2,.03,.032,t-y-2.85,.07,'#d3cbbb');
    const bays=Math.max(2,Math.floor(L/2.9));
    for(let n=0;n<bays;n++){
     const u=L*(n+.5)/bays;
     for(let m=apt?1:0;m<(apt?3:2);m++){
      if(!k&&(apt&&u<W*.47||!m&&Math.abs(u-door)<1.95))continue;
      windowAt(A,u,y+(apt?1.35:2.28)+m*3.08,k?1.06:1.44);
     }
    }
    if(apt&&(k===3||!k))for(const v of [y+2.97,y+6.05]){
     const len=k?L:W*.48,start=L-len;
     A(start+len/2,v,.62,len,.18,1.46,paint);
     A(start+len/2,v+1,1.25,len,.075,.08,'#463e38');
     for(let q=start;q<L;q+=.19)A(q,v+.51,1.25,.036,1,.04,'#514741');
    }
   });
   for(const sign of [-1,1]){
    B(door+sign*gap,y+1.38,-.58,.14,2.95,1.16,trim);
    B(door+sign*(gap-.19),y+1.31,-1.12,.36,2.65,.1,'#543e32');
   }
   if(apt){
    // The July 2024 oblique view shows 2032 on the balcony fascia.
    const fascia=W*.76;
    B(fascia,y+2.87,1.31,W*.48,.32,.11,trim);
    const glyphs={2:'111001111100111',0:'111101101101111',3:'111001111001111'};
    [2,0,3,2].forEach((digit,k)=>{
     const bits=glyphs[digit];
     for(let j=0;j<15;j++)if(bits[j]==='1')
      B(fascia+(k-1.5)*.17+(j%3-1)*.04,y+2.87+(2-Math.floor(j/3))*.042,1.373,.041,.043,.018,'#403128');
    });
    // Follow the street grade across the driveway, including the open carport.
    const slab=(u,d)=>p(u,grade(u,d)+.018,d);
    for(let n=0;n<10;n++){
     const d=n-6;
     kit.quad(slab(.1,d),slab(drive,d),slab(drive,d+1),slab(.1,d+1),n%2?'#bdb5aa':'#c1b9ae');
    }
    B(drive/2,y+1.1,-6,drive,3.85,.2,'#695342');
    B(drive/2,y+2.85,-3,drive,.18,6,'#ab9679');
    B(W/2,t,-D/2,W+.18,.22,D+.18,roof);
    for(let n=0;n<4;n++)B(W*.63,t+.25,-6-n*5,.8,.4,1,'#93969a');
   }else{
    const a=p(-.28,t,.29),b1=p(W+.28,t,.29),e=p(W+.28,t,-D-.29),g=p(-.28,t,-D-.29);
    const peak=t+(blue?1.85:2.6),r=p(W/2,peak,-W*.42),q=p(W/2,peak,-D+W*.42);
    kit.tri(a,r,b1,roof);kit.tri(e,q,g,roof);
    kit.quad(a,g,q,r,roof);kit.quad(b1,r,q,e,roof);
    B(W/2,t+.42,-1.55,2.55,1.15,2.3,paint);
    B(W/2,t+.55,-.37,2.12,.55,.1,glass);
    B(W/2,t+1.05,-1.5,2.89,.15,2.65,roof);
    const span=blue?W:4;
    const mid=blue?W/2:door;
    B(mid,y+3.25,.79,span,.21,1.95,trim);
    for(const sign of [-1,1])B(mid+sign*(span/2-.16),y+1.59,1.51,.2,3.2,.2,trim);
    for(let n=0;n<5;n++)B(door,y+.68-.15*n,.29+n*.35,2.42,.26,.38,'#796556');
    // Two sloping rails follow the five risers. Keep the landing clear.
    for(const side of [-1,1]){
     const u=door+side*1.14;
     for(let n=0;n<6;n++)B(u,y+1.19-.15*n,.23+n*.35,.075,.94,.075,trim);
     const rail=(w,h,end)=>p(u+w,y+1.66+h-.75*end,.23+1.75*end);
     for(const w of [-.045,.045]){
      kit.quad(rail(w,0,0),rail(w,0,1),rail(w,.08,1),rail(w,.08,0),trim);
     }
     kit.quad(rail(-.045,.08,0),rail(-.045,.08,1),rail(.045,.08,1),rail(.045,.08,0),trim);
    }
   }
   for(let n=0;n<12;n++){
    const d=.2+n*.34;
    B(door,grade(door,d)-.027,d,2.47,.08,.35,'#c9beab');
   }
   for(let u=drive+.17;u<W-.14;u+=.21){
    if(Math.abs(u-door)<1.27)continue;
    const v=grade(u,3.95);
    if(!blue){
     B(u,v+.43,3.95,.085,.87,.085,'#d1aa78');
     B(u,v+.77,3.95,.215,.07,.1,'#bd905b');
    }
    B(u,grade(u,2.93)-.04,2.93,.22,.11,1.6,'#71653d');
    const h=.39+.24*Math.sin(3*u)+.55*(blue?1:.3);
    for(let n=0;n<7;n++){
     const d=2.45+n*.17,a=u+.19*Math.sin(n*4+u),base=grade(u,d);
     kit.tri(p(u-.21,base,d),p(u+.18,base,d+.1),p(a,base+h+.19*Math.cos(n),d+.24),['#465527','#687733','#829042'][n%3]);
     if(n===3)B(a,base+h-.15,d+.24,.095,.108,.09,blue?'#ea99ac':'#bd5043');
    }
   }
  }
  replaceDefault(cell,h,{id:'delaware-'+id,height,draw,blockedAt});
 }
}
