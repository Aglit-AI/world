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
   const {glassSheet}=kit;
   const facets=rose?[[0,2,1],[0,3,2]]:[[0,2,1],[0,5,2],[2,5,4],[2,4,3]];
   // Follow the footprint, including the setback at 2537. Leave the rooms empty.
   for(const level of [y,y+2.8,y+5.69,y+8.58,t]){
    const slab=r.map(([x,z])=>[x,level,z]);
    const underside=r.map(([x,z])=>[x,level-.12,z]);
    for(const [a,c,d] of facets){
     kit.tri(slab[a],slab[c],slab[d],level===t?'#d7d3c7':'#ad9882');
     kit.tri(underside[a],underside[d],underside[c],cream);
    }
   }
   edges.forEach((e,k)=>{
    const {band:B,p:point}=face(e),L=e.L,rows=[];
    function wall(a,c,lo,hi,color){
     if(c>a&&hi>lo)B((a+c)/2,(lo+hi)/2,-.1,c-a,hi-lo,.2,color);
    }
    if(k)wall(0,L,y-1,y+2.8,cream);
    else{
     wall(0,door-1.05,y-1,y+2.8,rose?red:cream);
     wall(door+1.05,L,y-1,y+2.8,rose?red:cream);
     for(const s of [-1,1]){
      B(door+s*1.05,y+1.15,-.65,.13,3.3,1.3,lip);
      const x=door+s*.84;
      glassSheet(point(x-.16,y+.09,-1.23),point(x+.16,y+.09,-1.23),2.29);
      for(const edge of [-1,1])B(x+edge*.18,y+1.21,-1.23,.04,2.42,.08,metal);
      for(const level of [.045,2.4])B(x,y+level,-1.23,.33,.09,.08,metal);
     }
     B(door,y+2.54,-.59,2.14,.24,1.38,lip);
    }
    B(L/2,t+.14,0,L+.09,.31,.21,cream);
    B(L/2,t+.32,0,L+.13,.07,.29,lip);
    function pane(a,h,w,H){
     const left=a-w/2,right=a+w/2,sill=h-H/2,head=h+H/2;
     rows[rows.length-1].cuts.push([left,right,sill,head]);
     glassSheet(point(left,sill,-.115),point(right,sill,-.115),H);
     for(const x of [left,right])B(x,h,-.09,.06,H,.14,metal);
     if(w>1)B(a,h,-.09,.045,H,.08,metal);
     for(const z of [sill,head])B(a,z,-.09,w,.055,.14,metal);
     B(a,sill-.035,.018,w+.12,.07,.16,lip);
    }
    for(let f=0;f<3;f++){
     const h=y+2.8+f*2.89;
     rows.push({base:h,top:f===2?t:h+2.89,cuts:[]});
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
       for(const side of [-1,1])pane(door+side*.94,h+1.43,.61,2.49);
       B(door,h+1.43,.37,1.13,2.89,.51,cream);
      }else{
       pane(5.93,h+1.42,.59,1.51);
       pane(1.38,h+1.42,2.34,2.48);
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
    for(const {cuts,base,top} of rows){
     let end=0;
     for(const [left,right,sill,head] of cuts.sort((x,z)=>x[0]-z[0])){
      wall(end,left,base,top,cream);
      wall(left,right,base,sill,cream);
      wall(left,right,head,top,cream);
      end=right;
     }
     wall(end,L,base,top,cream);
    }
    if(!rose&&k===2)B(L/2,y+1.12,.02,L-.38,2.44,.08,metal);
   });
   const {p,band:B}=face(edges[0]);
   const grade=(a,d)=>{const [x,,z]=p(a,0,d);return kit.ground(x,z)};
   const stair=rose?door:4.55;
   B(stair,t+.58,-1.38,rose?2.6:3.65,1.19,2.86,cream);
   B(stair,t+1.2,-1.38,rose?2.8:3.82,.11,3.05,lip);
   if(!rose){
    // 2537 reads left to right looking east. Keep the opening clear below.
    B(door,y+2.64,.15,2.51,.31,.35,'#ded0b5');
    ['abged','afgcd','abgcd','abc'].forEach((segments,index)=>{
     const u=door+(.3-index*.2),v=y+2.64;
     for(const [id,x,z] of [['a',0,1],['b',-1,.5],['c',-1,-.5],['d',0,-1],['e',1,-.5],['f',1,.5],['g',0,0]])
      if(segments.includes(id))B(u+x*.055,v+z*.098,.34,x?.023:.128,x?.108:.023,.025,metal);
    });
    for(let n=0;n<4;n++)B(4.55,y+2.85+n*2.89,.331,3.61,.07,.066,'#d6cbb5');
   }else{
    for(const side of [-1,1]){
     for(let n=0;n<7;n++)B(door+side*(.76+n*.095),y+1.34,.065,.036,2.66,.06,metal);
     for(let f=0;f<3;f++){
      const v=y+3.78+f*2.89;
      B(door+side*.94,v,.46,.74,.055,.075,metal);
      for(let n=0;n<5;n++)B(door+side*(.64+n*.14),v-.47,.46,.039,.95,.05,'#858078');
     }
    }
   }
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
    if(rose){
     for(let m=0;m<5;m++){
      const f=.65+.07*m,x=U+X*2.36*f,z=D+Z*2.36*f,h=Y+1.7+(H-1.7)*f;
      const q=A+1.23*Math.sin(m*4+n);
      limb(x,h,z,x+1.39*Math.cos(q),h+1.15+.4*Math.sin(m),z+1.39*Math.sin(q),.034);
     }
    }else{
     const x=U+X*1.32,z=D+Z*1.32,h=Y+H-.58;
     const pt=(m,s)=>{
      const q=m*Math.PI/4+.22*n,R=(s?1.02:1.56)+.16*Math.cos(m*4+n);
      return p(x+R*Math.cos(q),h+s*.93+.15*Math.sin(q*3+n),z+R*Math.sin(q));
     };
     for(let m=0;m<8;m++)for(const s of [-1,1]){
      const color=s>0?['#798d43','#697f39','#627938'][n%3]:'#485e34';
      kit.tri(pt(m,0),pt(m+s,0),pt(m,s),color);
      kit.tri(pt(m,s),pt(m+s,0),pt(m+s,s),color);
      kit.tri(pt(m,s),pt(m+s,s),p(x,h+s*1.29,z),s>0?'#879646':'#3c5432');
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'regent-'+way,height:11.51,draw,blockedAt});
 });
}
