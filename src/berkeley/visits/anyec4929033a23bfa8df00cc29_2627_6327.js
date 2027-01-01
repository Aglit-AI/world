// Regent Street east side. OSM ways, Google satellite and March 2025 Street View.
// Heights, side and rear openings, planting species and stair depths inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const groups=[
 [819915530,[[3780,2614],[3779,2599],[3789,2598],[3788,2585],[3876,2578],[3878,2607]]],
 [819915665,[[3786,2648],[3784,2618],[3855,2612],[3858,2642]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 groups.forEach(([way,pins],rose)=>{
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pins.length)continue;
   const r=pins.map(([a,b])=>h.rim[0].find(([x,z])=>
    Math.hypot(x-(i-frame.ox+a/4096)*frame.span,z-(j-frame.oz+b/4096)*frame.span)<.95));
   if(r.every(Boolean)&&new Set(r).size===pins.length)hits.push({cell,h,r});
  }
  if(hits.length!==1)return;
  const {cell,h,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const edges=r.map(([x,z],k)=>{
   const [a,b]=r[(k+1)%r.length],L=Math.hypot(a-x,b-z);
   return {x,z,L,u:(a-x)/L,v:(b-z)/L};
  });
  const W=edges[0].L,door=rose?W*.61:1.42;
  function blockedAt(x,z){
   return edges.some(({x:a,z:b,L,u,v},k)=>{
    const s=(x-a)*u+(z-b)*v,d=(x-a)*v-(z-b)*u;
    if(s<-.1||s>L+.1)return false;
    if(k)return Math.abs(d)<.14;
    const q=Math.abs(s-door);
    return (Math.abs(d)<.14&&q>1.05)||(Math.abs(q-1.05)<.1&&d<0&&d>-1.3)||
      (rose&&s>W-3.7&&d>0&&d<2.7)||(!rose&&s>3&&d>.3&&d<1.7);
   });
  }
  function draw(b,kit){
   const y=b.base,t=b.eave,cream='#f2e7cd',lip=rose?'#df9375':'#e4ddc6',metal='#393739',red='#a84542';
   const face=({x,z,u,v})=>surface(x,z,u,v,kit);
   const roof=r.map(([x,z])=>[x,t,z]);
   for(const [a,c,d] of rose?[[0,2,1],[0,3,2]]:[[0,2,1],[0,5,2],[2,5,4],[2,4,3]])
    kit.tri(roof[a],roof[c],roof[d],'#d7d3c7');
   edges.forEach((e,k)=>{
    const {band:B}=face(e),L=e.L;
    const wall=(a,c,lo,hi,color)=>B((a+c)/2,(lo+hi)/2,-.1,c-a,hi-lo,.2,color);
    if(k)wall(0,L,y-1,t,cream);
    else{
     wall(0,door-1.05,y-1,y+2.8,rose?red:cream);
     wall(door+1.05,L,y-1,y+2.8,rose?red:cream);
     wall(0,L,y+2.8,t,cream);
     for(const s of [-1,1]){
      B(door+s*1.05,y+1.15,-.65,.13,3.3,1.3,lip);
      B(door+s*.84,y+1.23,-1.23,.4,2.46,.08,rose?metal:'#77918e');
     }
     B(door,y+2.54,-.59,2.14,.24,1.38,lip);
    }
    B(L/2,t+.14,0,L+.09,.31,.21,cream);
    B(L/2,t+.32,0,L+.13,.07,.29,lip);
    const pane=(a,h,w,H)=>{
     B(a,h,.025,w+.12,H+.13,.06,'#faf4e4');
     B(a,h,.068,w,H,.04,'#465969');
     B(a,h,.106,.055,H,.055,cream);
     B(a,h-H/2,.11,w+.19,.085,.2,lip);
    };
    for(let f=0;f<3;f++){
     const h=y+2.8+f*2.89;
     function deck(a,w){
      pane(a,h+1.18,w-.45,2.18);
      B(a,h,.69,w,.25,1.55,lip);
      B(a,h+1.09,1.41,w,.067,.07,metal);
      for(let n=0;n<=22;n++)B(a+w*(n/22-.5),h+.58,1.41,.034,1,.04,metal);
      for(const s of [-1,1])B(a+s*(w/2-.066),h+1.44,1.35,.13,2.9,.15,lip);
      if(f===2)B(a,t,.72,w+.15,.24,1.6,lip);
     }
     if(!k){
      if(rose){
       deck(2.12,3.97);deck(L-2,3.83);
       B(door,h+1.43,.09,2.55,2.89,.12,metal);
       B(door,h+1.43,.37,1.13,2.89,.51,cream);
      }else{
       B(4.51,h+1.38,.15,3.53,2.89,.32,cream);
       B(5.93,h+1.42,.33,.59,1.51,.07,'#725438');
       B(1.38,h+1.42,.03,2.45,2.52,.08,'#927e65');
       B(1.38,h+.43,.31,2.61,.93,.62,cream);
       if(!f)for(let n=0;n<9;n++)for(let m=0;m<3;m++)
        B(.34+n*.26,h+.19+m*.251,.634,.14,.14,.03,'#837364');
      }
     }else if(!rose&&k===2)deck(L/2,L-.16);
     else if(rose||k!==1){
      const count=Math.floor(L/3.65);
      for(let n=0;n<count;n++)pane((n+.5)*L/count,h+1.47,1.74,1.46);
     }
    }
    if(!rose&&k===2)B(L/2,y+1.12,.02,L-.38,2.44,.08,metal);
   });
   const {p,band:B}=face(edges[0]);
   const grade=(a,d)=>{const [x,,z]=p(a,0,d);return kit.ground(x,z)};
   B(door,t+.58,-1.38,rose?2.6:3.2,1.19,2.86,cream);
   B(door,t+1.2,-1.38,rose?2.8:3.4,.11,3.05,lip);
   for(let n=0;n<9;n++){
    const d=.21+.42*n,H=grade(door,d);
    B(door,H-.055+Math.max(0,(rose?3:1)-n)*.105,d,rose?3.7:2.55,.19,.44,'#c6bcaa');
   }
   const a=rose?W-1.73:W-1.87,d=rose?1.65:1,G=grade(a,d);
   B(a,G+.04,d,3.43,.19,1.5,'#71503f');
   if(rose){
    B(a,G+.22,d+.8,3.58,.51,.12,red);
    for(const s of [-1,1])B(a+1.72*s,G+.22,d,.13,.51,1.68,red);
    for(let n=0;n<6;n++)B(a-1.87,G+.79,1+n*.29,.04,1.25,.04,metal);
    B(a-1.87,G+1.41,1.72,.055,.06,1.55,metal);
   }
   for(let n=0;n<5;n++)for(let m=0;m<23;m++){
    const u=a-1.31+n*.66,A=m*2.4,q=rose?.32:.65;
    kit.tri(p(u-.11,G+.1,d),p(u+.11,G+.1,d+.08),p(u+q*Math.cos(A),G+.27+q*(1+.35*Math.sin(m)),d+q*Math.sin(A)),['#68673a','#556138','#8c764d'][m%3]);
   }
   // Sidewalk trees. Winter branch silhouette opposite the southern balconies.
   const U=rose?3.1:W+2.65,D=rose?3.65:2.75,Y=grade(U,D),wood='#614b3b';
   B(U,Y+1.34,D,.32,2.96,.34,wood);
   for(let n=0;n<12;n++){
    const A=n*2.4,X=Math.cos(A),Z=Math.sin(A),H=3.8+n*.26;
    const limb=(x,h,z,v,k,w,radius)=>{
     for(const [dx,dz] of [[radius,0],[0,radius]]){
      const l=p(x-dx,h,z-dz),m=p(x+dx,h,z+dz),tip=p(v,k,w);
      kit.tri(l,m,tip,wood);kit.tri(m,l,tip,wood);
     }
    };
    limb(U,Y+.36,D,U+X*.56,Y-.04,D+Z*.56,.11);
    limb(U,Y+1.7,D,U+X*2.36,Y+H,D+Z*2.36,.16);
    for(const s of [-1,1]){
     const x=U+X*1.23,z=D+Z*1.23;
     limb(x,Y+1.7+(H-1.7)*.52,z,x+X+s*Z,Y+H+.39,z+Z-s*X,.068);
    }
    if(!rose)for(let m=0;m<8;m++){
     const x=U+X*1.5,z=D+Z*1.5,h=Y+H-.5;
     const pt=q=>p(x+1.26*Math.cos(q),h,z+1.26*Math.sin(q));
     for(const s of [-1,1])kit.tri(pt(m*.785),pt((m+1)*.785),p(x,h+s*1.57,z),s>0?'#718340':'#465d32');
    }
   }
  }
  replaceDefault(cell,h,{id:'regent-'+way,height:11.51,draw,blockedAt});
 });
}
