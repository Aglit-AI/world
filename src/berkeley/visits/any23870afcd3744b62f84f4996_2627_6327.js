// OSM way corners, Google aerial and March 2025 Haste/Ellsworth panoramas.
// Rear fenestration, door depths, planting and heights are estimates.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const lots=[
 [515324713,[[2709,2267],[2713,2296],[2654,2305],[2649,2276]],9.55,0,'#bd9381'],
 [515324716,[[2701,2247],[2704,2261],[2675,2266],[2672,2252]],6.65,0,'#51443b'],
 [515324717,[[2651,2257],[2654,2269],[2622,2276],[2619,2263]],6.85,3,'#e1cdb4']
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [way,pins,height,front,paint] of lots){
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const r=pins.map(([u,v])=>h.rim[0].find(([x,z])=>
    Math.hypot(x-(i-frame.ox+u/4096)*frame.span,z-(j-frame.oz+v/4096)*frame.span)<.76));
   if(r.every(Boolean)&&new Set(r).size===4)hits.push({cell,h,r});
  }
  if(hits.length!==1)continue;
  const {cell,h,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const flat=way===515324713, cedar=way===515324716;
  const edges=r.map(([x,z],k)=>{
   const [a,b]=r[(k+1)%4],w=Math.hypot(a-x,b-z);
   return {x,z,w,dx:(a-x)/w,dz:(b-z)/w};
  });
  const door=edges[front].w*(cedar?.32:.5),gap=flat?1.06:.82;
  function blockedAt(x,z){
   return edges.some(({x:a,z:b,w,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.1||u>w+.1)return false;
    if(k!==front)return Math.abs(d)<.13;
    const q=Math.abs(u-door);
    if(flat&&Math.abs(d-3.6)<.1&&q>gap+.15)return true;
    return q>gap?Math.abs(d)<.13:q>gap-.11&&d>-.85&&d<.25;
   });
  }
  function draw(b,kit){
   const {tri,quad,ground}=kit,y=b.base,t=b.eave,trim=flat?'#d3b9a3':'#f6e8d2';
   const faces=edges.map(({x,z,dx,dz})=>surface(x,z,dx,dz,kit));
   edges.forEach(({w},k)=>{
    const {band,p}=faces[k],entry=k===front;
    const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
    function wall(a,c,low,high){
     band((a+c)/2,(low+high)/2,0,c-a,high-low,.19,paint);
     if(!flat)for(let v=low+.18;v<high;v+=.19)
      band((a+c)/2,v,.1,c-a,.021,.025,cedar?'#392f29':'#cbb59b');
    }
    if(entry){
     const g=grade(door,0);
     wall(0,door-gap,y-1,t);wall(door+gap,w,y-1,t);
     if(flat){
      // The inset circulation bay is visible from Ellsworth. Keep the passage open below.
      band(door,(g+2.42+t)/2,-1.12,2*gap,t-g-2.42,.14,'#785950');
      for(const s of [-1,1]){
       band(door+s*gap,(g+t)/2,-.51,.15,t-g,1.22,paint);
       band(door+s*(gap+.12),g+1.49,.32,.39,2.98,.62,'#904e3f');
       for(let m=1;m<26;m++)band(door+s*(gap+.12),g+m*.113,.637,.39,.016,.02,'#ba806d');
      }
      for(const level of [3.08,6.16]){
       const v=y+level;
       band(door,v,-.46,2*gap,.14,1.2,trim);
       band(door,v+.55,-1.01,1.34,1.01,.07,'#4a4c52');
       for(let m=-6;m<=6;m++)band(door+m*.15,v+.52,.09,.03,.98,.03,'#413839');
       band(door,v+1,.09,2*gap,.06,.07,'#413839');
      }
      band(door,g+3.02,.39,3.04,.17,1.25,trim);
     }else wall(door-gap,door+gap,g+2.42,t);
     for(const s of [-1,1]){
      band(door+s*(gap-.05),g+1.21,-.3,.11,2.42,1,flat?'#904d39':trim);
      band(door+s*gap,g+1.18,.17,.21,2.36,.21,flat?'#944d39':trim);
     }
     band(door,g+2.46,.18,gap*2+.48,.18,1.95,trim);
     band(door,g-.05,-.37,gap*2,.1,.96,'#948675');
     for(let n=0;n<8;n++)band(door,grade(door,.25+n*.5)+.012,.25+n*.5,2*gap,.04,.49,'#b7afa1');
     for(let u=.23;u<w;u+=.42){
      if(Math.abs(u-door)<gap+.24)continue;
      const g0=grade(u,flat?3.6:1.15);
      if(flat)for(const shift of [-.14,0,.14])
       band(u+shift,g0+.85,3.6,.135,1.7,.09,Math.sin(51*(u+shift))<0?'#876a53':'#99795e');
      const d=flat?2.85:1.15;
      band(u,grade(u,d)+.34,d,.48,.73+.15*Math.sin(4*u),.74,u%1<.5?'#526435':'#40572e');
     }
    }else wall(0,w,y-1,t);
    band(w/2,t-.09,.06,w+.22,.22,.43,trim);
    if(cedar&&k===3){
     band(w/2,y+3.29,.14,w,.065,.075,'#b8a58c');
     for(const u of [.034,.205,.79,.974]){
      band(w*u,(t+y)/2,.19,.092,t-y,.095,u===.79?'#aaa8a0':'#322823');
      for(const dy of [.6,3.1,5.8])band(w*u,y+dy,.19,.14,.041,.13,'#6d665a');
     }
     for(const u of [.29,.51,.81]){
      band(w*u,y+.41,.13,.55,.39,.1,trim);
      band(w*u,y+.41,.19,.44,.31,.04,'#26232a');
     }
     for(const s of [-1,1])band(w*.48+s*.85,y+.81,.33,.16,.38,.46,trim);
     band(w*.48,y+2.56,.39,2.73,.14,.76,trim);
     band(w*.48,y+2.67,.35,2.82,.11,.84,'#423b32');
    }
    if(!cedar&&!flat&&entry){
     for(const s of [-1,1]){
      band(door+s*1.13,y+1.31,.71,.17,2.62,.18,trim);
      for(let m=0;m<5;m++)band(door+s*(1.13-.055*m),y+2.12+.067*m,.71,.2,.085,.18,trim);
     }
     band(w/2,y+3.25,.14,w,.12,.16,trim);
    }
    const bays=flat?(k%2?8:3):k%2?5:2;
    for(let n=0;n<bays;n++)for(let level=0;level<(flat?3:2);level++){
     let u=(n+.5)*w/bays;
     if(cedar&&k===3)u=w*[.09,.31,.48,.66,.92][n];
     if(entry&&(flat||!level)&&Math.abs(u-door)<gap+1)continue;
     if(cedar&&k===3&&((!level&&n===1)||(level&&n===0)))continue;
     const bay=cedar&&k===3&&((!level&&n===2)||(level&&n===4));
     const v=y+1.73+level*3.08,l=flat?(k===0?3.04:n%2?1.12:2.05):bay?2.2:1.08;
     const d=bay?.53:.14;
     band(u,v,d/2,l+.17,1.58,d,trim);
     band(u,v,d+.02,l,1.39,.045,level?'#63707d':'#414e57');
     band(u,v-.79,d,l+.31,.085,.26,trim);
     band(u,v+.15,d+.06,l,.055,.04,trim);
     if(l>1.5)for(const s of [-1,1])band(u+s*l/5,v,d+.06,.053,1.4,.05,trim);
     if(flat&&!level&&entry)for(let a=-1.4;a<1.5;a+=.18)band(u+a,v,.26,.025,1.54,.03,'#433b36');
    }
   });
   const top=r.map(([x,z])=>[x,t,z]);
   quad(...top.slice().reverse(),flat?'#c2c2bc':'#695748');
   if(flat){
    edges.forEach(({w},k)=>faces[k].band(w/2,t+.16,0,w,.34,.18,'#ba9986'));
    for(const u of [5,12,21])faces[3].band(u,t+.21,-6,1.5,.45,1.24,'#e3dfd6');
   }else{
    const ridge=k=>faces[k].p(edges[k].w/2,t+(cedar?1.35:2.13),-2.4);
    const a=ridge(0),c=ridge(2),roof=cedar?'#484745':'#925d48';
    tri(top[1],top[0],a,roof);tri(top[3],top[2],c,roof);
    quad(top[2],top[1],a,c,roof);quad(top[0],top[3],c,a,roof);
    if(!cedar){
     const {p}=faces[3],u=edges[3].w*.63;
     tri(p(u-1.7,t,.19),p(u,t+1.68,.19),p(u+1.7,t,.19),trim);
     for(const s of [-1,1])tri(p(u+s*1.7,t,.19),p(u,t+1.68,.19),p(u,t+2.13,-3.1),roof);
    }
   }
  }
  replaceDefault(cell,h,{id:'haste-ellsworth-'+way,height,draw,blockedAt});
 }
}
