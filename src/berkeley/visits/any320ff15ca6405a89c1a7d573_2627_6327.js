import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';
// 2308 and 2312 Derby. Google aerial and Aug 2022 street photos.
// Pitch, side windows, backyard and planting dimensions inferred.
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 [819914948,819915565].forEach((way,m)=>{
 const hits=[],cx=(i-frame.ox+(2990+23*m)/4096)*frame.span,cz=(j-frame.oz+(3309-5*m)/4096)*frame.span;
 for(const cell of data.cells.values())for(const h of cell.houses){
  if(h.rim?.length!==1||h.rim[0].length!==4)continue;
  const r=h.rim[0],x=r.reduce((s,p)=>s+p[0]/4,0),z=r.reduce((s,p)=>s+p[1]/4,0);
  if(+h.id===way||Math.hypot(x-cx,z-cz)<3.2)hits.push({cell,h,r});
 }
 if(hits.length!==1)return;
 const {cell,h,r}=hits[0];
 if(installed(h)||h.doors?.length||h.outlets?.length||[h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4)||
 'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
 const [a,b,c,d]=[...r].sort((p,q)=>p[1]-q[1]),[[x,z],[X,Z]]=[a,b].sort((p,q)=>p[0]-q[0]);
 const W=Math.hypot(X-x,Z-z),dx=(X-x)/W,dz=(Z-z)/W,D=((c[1]+d[1]-2*z)*dx-(c[0]+d[0]-2*x)*dz)/2;
 if(W<6||W>12||D<9||D>21||dx<.9)return;
 const door=W*(m?.77:.67);
 function blockedAt(A,C){
  const u=(A-x)*dx+(C-z)*dz,v=(C-z)*dx-(A-x)*dz,q=Math.abs(u-door);
  // Keep a clear approach to the recessed threshold. The rear of the
  // closed door and the unsurveyed shell have no public interior.
  if(m&&Math.abs(v+3.5)<.18&&u>=0&&u<=door-1.24)return true;
  if(v<0&&v>-2.7&&Math.abs(q-1.04)<.19)return true;
  return u>-.09&&u<W+.09&&v>-.09&&v<D+.09&&(v>.81||q>.64);
 }
 function draw(B,kit){
  const {p,band:F}=surface(x,z,dx,dz,kit),{tri,ground}=kit;
  const t=B.eave,wall=m?'#e4d386':'#efc996',trim=m?'#374939':'#fff0cc',wood='#733f2d',glass='#45606b',roof=m?'#616571':'#a65940';
  const g=(u,v)=>{const [a,,b]=p(u,0,v);return ground(a,b)};
  const floor=g(door,0)+.86,lo=Math.min(B.base,g(0,0),g(W,0),g(0,-D),g(W,-D))-.35;
  const panel=(l,r,y,v)=>F((l+r)/2,(t+y)/2,v,r-l,t-y,.17,wall);
  panel(0,door-.72,lo,-.09);panel(door+.72,W,lo,-.09);panel(door-.72,door+.72,floor+2.31,-.09);panel(0,W,lo,-D+.08);
  for(const u of [.08,W-.08]){
   F(u,(t+lo)/2,-D/2,.17,t-lo,D,wall);
   for(let k=1;k<=4;k++){
    const v=-D*k/5,s=u<W/2?-.02:W+.02;
    F(s,floor+1.46,v,.09,1.37,1.22,trim);
    F(s+(s<0?-.06:.06),floor+1.46,v,.05,1.22,1.07,glass);
   }
  }
  for(const v of [0,-D]){
   tri(p(0,t,v),p(W/2,t+1.44,v),p(W,t,v),wall);
   F(W/2,t,v,W+.48,.17,.32,trim);
   for(const u of v?[W*.23,W*.68]:[W*.29]){
    const w=v?1.65:W*.36;
    F(u,floor+1.31,v,w,1.7,.22,trim);
    for(let k=-1;k<2;k++)F(u+k*w/3,floor+1.31,v+(v?-.13:.13),w/3-.08,1.5,.055,glass);
    F(u,floor+1.68,v,w,.055,.36,trim);
    F(u,floor+.46,v,w+.19,.11,.42,trim);
   }
  }
  for(const side of [-1,1]){
   const P=(s,v,y)=>p(W/2+side*s,t+1.48-s*2.95/W+y,v);
   function sheet(a,b,l,r,y,color){
    const A=P(a,l,y),C=P(b,l,y),E=P(b,r,y),H=P(a,r,y);
    tri(A,C,E,color);tri(A,E,H,color);
   }
   sheet(0,W/2+.38,-D-.38,.43,0,roof);
   for(let k=1;k<12;k++)sheet(.01,W/2+.3,-D*k/12,-D*k/12+.025,.025,m?'#4c5259':'#874c36');
   if(!m)for(let k=0;k<6;k++)sheet(.6,side<0?3.45:1.97,-D*.85+k*D*.095,-D*.76+k*D*.095,.085,'#243954');
  }
  for(const s of [-1,1]){
   F(door+s*.69,floor+1.15,-.41,.1,2.3,.82,trim);
   F(door+s*1.09,floor+.37,.57,.26,.82,1.26,wall);
   F(door+s*1.09,floor+.8,.57,.33,.085,1.34,trim);
   F(door+s*.94,floor+1.51,.99,.18,1.48,.2,trim);
  }
  F(door,floor+1.1,-.86,1.39,2.2,.09,wood);
  for(let k=0;k<3;k++)for(const s of [-1,1])F(door+s*.25,floor+1.08+k*.35,-.8,.39,.28,.05,glass);
  F(door,floor+2.38,.55,2.79,.2,1.66,trim);
  F(door,(lo+floor)/2,.16,2.17,floor-lo,2.03,wall);
  for(let k=0;k<6;k++){
   const v=1.29+k*.26,y=floor-k*.143;
   F(door,(y+lo)/2,v,1.99,y-lo,.27,wood);
   for(const s of [-1,1]){
    F(door+s*1.04,(lo+y+.39)/2,v,.21,y+.39-lo,.27,wall);
    F(door+s*.92,y+.41,v,.042,.82,.042,'#49443e');
    F(door+s*.92,y+.82,v,.065,.065,.32,'#49443e');
   }
  }
  for(let k=0;k<6;k++){const v=3+k*.53;F(door,g(door,v)+.02,v,1.94,.065,.52,'#b6aa98')}
  for(let k=0;k<15;k++){
   const u=.28+(door-1.82)*k/14,v=2+.39*Math.sin(k*2),y=g(u,v);
   if(m)F(u,g(u,3.5)+.39,3.5,.12,.78,.09,'#675139');
   for(let l=0;l<16;l++){
    const a=l*2.4,h=(m?.83:.43)+.19*Math.cos(k+l);
    tri(p(u-.18,y,v),p(u+.19,y,v+.15),p(u+.44*Math.cos(a),y+h,v+.45*Math.sin(a)),['#53703b','#769549','#425936','#9baf65'][l%4]);
   }
  }
  if(m)F((door-1.24)/2,g(1,3.5)+.49,3.5,door-1.24,.09,.08,'#65543d');
 }
 replaceDefault(cell,h,{id:'derby-'+way,height:m?4.04:4.18,draw,blockedAt});
 });
}
