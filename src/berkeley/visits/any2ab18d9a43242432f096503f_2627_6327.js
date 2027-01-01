// Channing Way, OSM contributors, March 2025 street view and aerial.
// Inferred heights, rear windows, porch depths and planting. No inferred lettering.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const homes=[
 [515314938,2449,2099,7.45,'#c5bda9','#eee4cc','#535052',.48],
 [515314940,2421,2107,7.1,'#ba9277','#613935','#80604c',.54],
 [515314942,2392,2106,5.65,'#66786e','#f2eee1','#797d81',.24]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 homes.forEach(([way,u,v,height,paint,trim,roof,f],type)=>{
  const unit=frame.span/4096,X=(i-frame.ox)*frame.span+u*unit,Z=(j-frame.oz)*frame.span+v*unit;
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const ring=h.rim[0],xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
   if(Math.hypot((Math.min(...xs)+Math.max(...xs))/2-X,(Math.min(...zs)+Math.max(...zs))/2-Z)<2.3*unit)hits.push({cell,h,ring});
  }
  if(hits.length!==1)return;
  const {cell,h,ring}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const ax=.98744,az=-.158;
  const local=(x,z)=>[(x-X)*ax+(z-Z)*az,(x-X)*az-(z-Z)*ax];
  const pts=ring.map(p=>local(...p)),a=pts.map(p=>p[0]),d=pts.map(p=>p[1]);
  const lo=Math.min(...a),hi=Math.max(...a),front=Math.max(...d),back=Math.min(...d);
  const W=hi-lo,D=front-back;
  if(W<7||W>12||D<11||D>22)return;
  const entry=W*f,porch=type===2?.68:1.28;
  function blockedAt(x,z){
   const [s,t]=local(x,z),q=s-lo,r=front-t;
   if(q<-.14||q>W+.14||r<-.14||r>D+.14)return false;
   return Math.min(q,W-q,D-r)<.14||Math.abs(r-porch)<.14&&Math.abs(q-entry)>.94;
  }
  function draw(b,kit){
   const {p,band}=surface(X+lo*ax+front*az,Z+lo*az-front*ax,ax,az,kit);
   const y=b.base,e=b.eave,mid=y+height*.53,glass='#334653',wood='#523030';
   const wall=(x,w,bottom,top,r,t=paint)=>band(x,(bottom+top)/2,r,w,top-bottom,.16,t);
   const pane=(x,sill,r,w,H)=>{
    wall(x,w+.18,sill-.1,sill+H+.1,r,trim);
    wall(x,w,sill,sill+H,r+.04,glass);
    band(x,sill+H*.56,r+.14,w,.065,.045,trim);
    band(x,sill,r+.1,w+.29,.1,.28,trim);
   };
   for(const side of [0,W]){
    band(side,(e+y-.55)/2,-D/2,.18,e-y+.55,D,paint);
    for(let k=1;k<=4;k++)for(const floor of [y,mid]){
     const x=side+(side?.12:-.12);
     band(x,floor+1.6,-D*k/5,.1,1.48,1.1,trim);
     band(x+(side?.05:-.05),floor+1.6,-D*k/5,.08,1.32,.92,glass);
    }
   }
   wall(W/2,W,y-.55,e,-D);
   wall(W/2,W,mid,e,0);
   wall((entry-.99)/2,entry-.99,y-.55,mid,-porch);
   wall((W+entry+.99)/2,W-entry-.99,y-.55,mid,-porch);
   wall(entry,1.98,y+2.78,mid,-porch,wood);
   for(const x of [entry-.99,entry+.99])wall(x,.11,y,y+2.79,-porch+.09,trim);
   // East house projects at both sides. The center shingle facade has a paired sash.
   if(type===0){
    for(const x of [W*.2,W*.8]){
     band(x,(mid+e)/2,.26,2.68,e-mid,.54,paint);
     for(const t of [mid,e])band(x,t,.35,2.94,.18,.78,trim);
     for(const off of [-.58,.58])pane(x+off,mid+.56,.62,.91,1.66);
     for(const off of [-.68,0,.68])pane(x+off,y+1.48,-porch+.12,.54,1.36);
    }
    pane(entry,mid+.67,.12,.87,1.5);
   }else if(type===1){
    for(const x of [.29,.5,.84])pane(x*W,mid+.8,.12,.91,1.24);
    for(const x of [.18,.8])pane(x*W,y+1.29,-porch+.13,1.22,1.41);
   }else{
    for(const x of [.2,.73]){
     pane(x*W,mid+.45,.12,1.31,1.32);
     band(x*W,mid+.38,.28,1.64,.14,.48,trim);
    }
    pane(W*.68,y+1.02,-porch+.13,2.06,1.37);
   }
   for(let t=mid+.16;t<e;t+=.19)band(W/2,t,.09,W,.024,.035,paint);
   for(const x of [.19,W-.19,entry-1.23,entry+1.23]){
    wall(x,.21,y,mid,0,trim);wall(x,.37,y,y+.8,0,paint);
   }
   for(const t of [mid,e])band(W/2,t,-D/2,W+.48,.2,D+.56,trim);
   const peak=e+[2.25,2.05,4.15][type],inset=type===2?.3:W*.46;
   const A=p(-.35,e+.1,.35),B=p(W+.35,e+.1,.35),C=p(W+.35,e+.1,-D-.35),E=p(-.35,e+.1,-D-.35);
   const F=p(W/2,peak,-inset),R=p(W/2,peak,-D+inset);
   kit.tri(A,F,B,roof);kit.tri(C,R,E,roof);
   kit.quad(A,E,R,F,roof);kit.quad(B,F,R,C,roof);
   band(W/2,y+.76,-porch/2,W,.16,porch+.15,paint);
   if(type===2){
    wall(W*.53,2.35,e-.1,e+1.65,-1.16,paint);
    pane(W*.53,e+.17,-1.04,1.4,1.18);
    band(W*.53,e+1.7,-1.85,2.65,.16,1.92,roof);
   }
   const grade=(x,r)=>{const [xx,,zz]=p(x,0,r);return kit.ground(xx,zz)};
   for(let k=0;k<7;k++){
    const r=.16+k*.3,g=grade(entry,r),top=Math.max(g+.04,y+.84)*(1-k/7)+g*k/7;
    band(entry,(g+top)/2,r,2.16,top-g+.08,.32,wood);
    for(const x of [entry-1.09,entry+1.09]){
     band(x,top+.42,r,.075,.91,.085,trim);
     band(x,top+.87,r,.105,.13,.33,trim);
    }
   }
   for(let k=0;k<10;k++){
    const r=2.18+k*.24;
    band(entry,grade(entry,r),r,2,.065,.25,'#a09b90');
    // Split lawn and driveway strips follow the surveyed street grade.
    for(const [l,h] of [[0,entry-1.03],[entry+1.03,W]]){
     if(h<=l)continue;
     const center=(l+h)/2;
     band(center,grade(center,r)-.015,r,h-l,.07,.25,type===2&&l>0?'#aaa79d':'#68783c');
    }
    if(type===1)for(const x of [.4,1.91])band(x,grade(x,r)+.025,r,.56,.075,.25,'#c1bca9');
    for(const x of (type===0?[.48,1.34,2.19]:type===1?[entry-1.8,entry+1.8]:[W-.48])){
     if(type===2&&k>1)continue;
     const g=grade(x,r);
     band(x,g,r,.92,.09,.26,'#77834b');
     if(type===1&&k>3)continue;
     for(let l=0;l<9;l++){
      const s=x+.39*Math.sin(l*4+k);
      const height=(type===0?1.04:.64)+.13*Math.cos(l+k);
      const leaf=p(s,g+height,r+.07);
      kit.tri(p(s-.09,g+.1,r-.08),leaf,p(s+.08,g+.22,r+.19),l%2?'#344928':'#627d3d');
      kit.tri(p(s-.14,g+height*.71,r),p(s+.15,g+height*.86,r+.12),leaf,l%3?'#526832':'#88964a');
      kit.tri(p(s-.16,g,r),p(s+.1,g+.42+.37*Math.sin(l+k)**2,r+.1),p(s+.16,g,r+.2),['#435b32','#647838','#506936'][l%3]);
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'channing-'+way,height,draw,blockedAt});
 });
}
