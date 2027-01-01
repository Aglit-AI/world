// Hillegass Ave. OSM contributors, Esri imagery 19/84095/202485,
// 2601 Realtor.com and 2607 Zillow street photos. Side/rear glazing,
// heights, porch depth, tree species and obscured paths are inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819915041,[[4054,2746],[4053,2724],[4063,2723],[4062,2718],[4076,2717],[4076,2722],[4090,2721],[4091,2744],[4076,2745],[4077,2751],[4067,2752],[4067,2745]]],
 [819915656,[[4053,2783],[4052,2761],[4082,2759],[4083,2781]]]
];

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,pins],south)=>{
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pins.length)continue;
   const r=pins.map(([u,v])=>h.rim[0].find(([x,z])=>
    Math.hypot(x-(i-frame.ox+u/4096)*frame.span,z-(j-frame.oz+v/4096)*frame.span)<.85));
   if(r.every(Boolean)&&new Set(r).size===pins.length)hits.push({cell,h,r});
  }
  if(hits.length!==1)return;
  const {cell,h,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const edges=r.map(([x,z],k)=>{
   const [a,c]=r[(k+1)%r.length],l=Math.hypot(a-x,c-z);
   return {x,z,l,dx:(a-x)/l,dz:(c-z)/l};
  });
  const width=edges[0].l,door=width*(south?.16:.5),gap=south?.95:1.22;
  function blockedAt(x,z){
   return edges.some(({x:a,z:b,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.09||u>l+.09)return false;
    if(k)return Math.abs(d)<.12;
    const f=Math.abs(u-door);
    return Math.abs(d)<.12&&f>gap||f<gap&&Math.abs(d+1.24)<.1||
     Math.abs(f-gap)<.09&&d>-1.3&&d<(south?.1:2.1);
   });
  }
  function draw(b,kit){
   const {tri,ground}=kit,y=b.base,t=b.eave;
   const wall=south?'#84958a':'#b8bcb1',trim=south?'#592d32':'#f6efda';
   const roof=south?'#78584a':'#868781',glass='#344854';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {band:B,p}=face(edges[0]);
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   const floor=y+(south?.32:.83);
   edges.forEach((e,k)=>{
    const {band:A}=face(e),L=e.l;
    function section(a,c,lo,hi){
     if(c>a)A((a+c)/2,(lo+hi)/2,-.095,c-a,hi-lo,.19,wall);
    }
    if(k)section(0,L,y-1,t);
    else{
     section(0,door-gap,y-1,t);section(door+gap,L,y-1,t);
     section(door-gap,door+gap,floor+2.38,t);
     A(door,floor+1.19,-1.29,2*gap,2.38,.13,trim);
     A(door,floor+1.47,-1.2,.74,1.18,.04,glass);
     for(const s of [-1,1])A(door+s*gap,floor+1.19,-.65,.12,2.38,1.3,wall);
    }
    A(L/2,t-.12,.05,L+.44,.24,.39,trim);
    A(L/2,y+.12,.01,L,.34,.08,'#827e74');
    A(L/2,floor+2.68,.04,L,.15,.16,trim);
    for(let row=0;row<2;row++){
     const bays=k?Array.from({length:Math.floor(L/2.8)},(_,n)=>(n+.5)*L/Math.floor(L/2.8)):
      south?(row?[.26,.73]:[.43,.78]).map(v=>v*L):[.18,.81].map(v=>v*L);
     for(const u of bays){
      const mid=floor+1.44+row*2.94,w=k?1.22:south&&!row?2.16:1.56;
      A(u,mid,.045,w+.24,1.79,.12,trim);
      A(u,mid,.12,w,1.55,.045,glass);
      A(u,mid+.21,.16,w,.065,.05,trim);
      A(u,mid,.16,.06,1.55,.055,trim);
      A(u,mid-.89,.15,w+.34,.095,.28,trim);
     }
    }
   });
   const at=(n,h=t)=>[r[n][0],h,r[n][1]];
   const mid=(a,b,h)=>a.map((v,k)=>k===1?h:(v+b[k])/2);
   const end=south?2:6,back=end+1;
   const peak=d=>p(width/2,t+(south?2.18:1.86),-d);
   const depth=Math.hypot(r[end][0]-r[1][0],r[end][1]-r[1][1]);
   const f=peak(width*.44),g=peak(depth-width*.44);
   tri(at(0),at(1),f,roof);tri(at(end),at(back),g,roof);
   for(const [a,c] of [[1,end],[0,back]]){
    tri(at(a),at(c),g,roof);tri(at(a),g,f,roof);
   }
   if(!south)for(const n of [2,8]){
    const apex=mid(at(n),at(n+3),t+1.18);
    for(let k=n;k<n+3;k++)tri(at(k),at(k+1),apex,roof);
    tri(at(n),at(n+3),apex,roof);
   }
   if(south){
    B(width/2,t+1.32,-2.48,1.71,.76,1.42,trim);
    B(width/2,t+1.35,-1.75,1.3,.4,.06,glass);
    B(width/2,t+1.76,-2.48,2,.15,1.73,roof);
   }
   const landing=south?.4:1.66,steps=south?3:6,walk=landing+steps*.3;
   B(door,floor-.13,(landing-1.3)/2,gap*2,.26,landing+1.3,'#95867a');
   const low=grade(door,walk);
   for(let k=0;k<steps;k++){
    const top=floor+(low-floor)*k/steps;
    B(door,(top+low-.18)/2,landing+.15+k*.3,2*gap,top-low+.18,.32,'#a49380');
   }
   if(!south){
    B(door,floor+2.54,.94,3.46,.27,2.18,trim);
    for(const s of [-1,1]){
     B(door+s*gap,floor+1.21,1.48,.24,2.42,.24,trim);
     B(door+s*gap,floor+.91,.72,.13,.13,1.5,trim);
     for(let n=0;n<8;n++)B(door+s*gap,floor+.45,n*.18,.062,.9,.062,trim);
    }
   }
   for(let d=.25;d<9;d+=.5){
    for(const [a,c] of [[0,door-gap],[door+gap,width]]){
     const u=(a+c)/2;
     B(u,grade(u,d)-.03,d,c-a,.085,.51,south?'#788945':'#6d5941');
    }
    if(d>=walk)B(door,grade(door,d)-.016,d,2*gap,.09,.51,south?'#ac7759':'#b4ac98');
   }
   function plant(u,d,H,R){
    const base=grade(u,d),wood='#604736';
    const point=(x,h,z)=>p(u+x,base+h,d+z);
    const stem=(a,b,w)=>{
     for(let k=0;k<6;k++){
      const edge=(q,n,r)=>[q[0]+r*Math.cos(n*Math.PI/3),q[1],q[2]+r*Math.sin(n*Math.PI/3)];
      const l=edge(a,k,w),m=edge(a,k+1,w),n=edge(b,k,w*.55),o=edge(b,k+1,w*.55);
      tri(l,m,n,wood);tri(m,o,n,wood);
     }
    };
    stem(point(0,-.14,0),point(.12,H*.64,0),H*.026);
    for(let k=0;k<11;k++){
     const angle=k*2.4,x=Math.cos(angle)*R,z=Math.sin(angle)*R;
     const h=H*(.52+k*.036),a=point(x*.64,h,z*.64);
     stem(point(.08,h*.64,0),a,H*.011);
     for(let j=0;j<6;j++){
      const dx=Math.cos(j*1.047)*R,dz=Math.sin(j*1.047)*R;
      const tip=point(x*.73+dx*.43,h+R*.29,z*.73+dz*.43);
      stem(a,tip,H*.004);
      for(let m=0;m<4;m++){
       const v=m*1.57+j,w=R*.27;
       tri([tip[0]+Math.cos(v)*w,tip[1]-.18*w,tip[2]+Math.sin(v)*w],
        [tip[0]-Math.sin(v)*w,tip[1]-.12*w,tip[2]+Math.cos(v)*w],
        [tip[0],tip[1]+w,tip[2]],['#405a30','#63783b','#748848','#526934'][(k+j+m)%4]);
      }
     }
    }
   }
   if(south)plant(width*.63,5.4,3.7,.96);
   else{
    plant(1.55,5.7,8.3,3.1);plant(width-.94,4.8,10,3.9);
    for(const u of [1,2.55,width-2.6,width-1])plant(u,1.48,1.08,.77);
   }
  }
  replaceDefault(cell,h,{id:'hillegass-'+way,height:south?6.43:7.06,draw,blockedAt});
 });
}
