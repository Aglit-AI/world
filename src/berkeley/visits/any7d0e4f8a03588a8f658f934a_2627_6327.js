// Parker Street. OSM contributors, Google aerial and March 2025 Street View.
// Inferred: heights, side entry, hidden windows, rear outbuilding use and finish.
// No below-grade access visible. Keep the shared side walk and parking court clear.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819915201,3.1,[[3076,2736],[3065,2738],[3062,2717],[3073,2716]]],
 [819915247,6.9,[[3047,2798],[3026,2801],[3024,2791],[3027,2790],[3024,2771],[3021,2772],[3019,2761],[3041,2758]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [way,height,pins] of sites){
  const pts=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pins.length)continue;
   const r=pts.map(([x,z])=>h.rim[0].find(([a,c])=>Math.hypot(a-x,c-z)<.88));
   if(r.every(Boolean)&&new Set(r).size===pins.length)hits.push({cell,h,r});
  }
  if(hits.length!==1)continue;
  const {cell,h,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const home=way===819915247;
  const walls=r.map(([x,z],k)=>{
   const [a,c]=r[(k+1)%r.length],L=Math.hypot(a-x,c-z);
   return {x,z,L,dx:(a-x)/L,dz:(c-z)/L};
  });
  const entry=home?3:1,half=home?.59:1.72;
  function blockedAt(x,z){
   return walls.some(({x:a,z:b,L,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.06||u>L+.06)return false;
    const offset=Math.abs(u-L/2);
    if(k===entry&&offset<half)return d>-.63&&d<0&&offset>half-.09;
    return Math.abs(d)<.15;
   });
  }
  function draw(b,kit){
   const y=b.base,t=b.eave,white='#eeeae1',trim='#faf7ee',metal='#666d70';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {band:B,p}=face(walls[0]),W=walls[0].L,D=walls.at(-1).L;
   walls.forEach((wall,k)=>{
    const {band}=face(wall),L=wall.L;
    function panel(a,c,top=t,bottom=y-.85){
     if(c>a&&top>bottom)band((a+c)/2,(bottom+top)/2,-.095,c-a,top-bottom,.19,home?white:'#d3d1bf');
    }
    if(k===entry){
     const u=L/2,H=home?2.24:2.52;
     panel(0,u-half);panel(u+half,L);panel(u-half,u+half,t,y+H);
     for(const s of [-1,1]){
      band(u+s*(half-.04),y+H/2,-.32,.08,H,.64,trim);
      band(u+s*(half+.045),y+H/2,.04,.09,H,.08,metal);
     }
     band(u,y+H,-.28,half*2,.09,.66,trim);
     band(u,y+H+.15,.29,half*2+.4,.11,.78,metal);
     band(u,y+.02,-.28,half*2,.06,.62,'#aaa69e');
     if(home)band(u-.51,y+1.03,-1.05,.075,2.06,.87,'#624534');
    }else if(home&&L>3){
     const n=k===0?3:Math.max(1,Math.floor(L/3.4));
     let left=0;
     for(let m=0;m<n;m++){
      const u=k===0?[.245,.55,.846][m]*L:(m+.5)*L/n;
      const w=k===0?[1.92,.93,1.42][m]:1.24;
      panel(left,u-w/2);
      let bottom=y-.85;
      for(let level=0;level<2;level++){
       const short=level===1&&k===0&&m!==0;
       const top=y+2.85+level*3.18,low=top-(short?1.02:1.54);
       panel(u-w/2,u+w/2,low,bottom);
       band(u,(top+low)/2,-.085,w,top-low,.04,level?'#455464':'#708184');
       for(const s of [-1,1]){
        band(u+s*w/2,(low+top)/2,0,.072,top-low,.14,metal);
        band(u,s<0?low:top,.02,w+.13,.077,.17,trim);
       }
       if(k===0){
        band(u,low-.052,.075,w+.23,.085,.24,'#b6b4ac');
        for(const s of [-1,1])band(u+s*(w/2+.067),(low+top)/2,.048,.086,top-low+.16,.116,'#d5d3cc');
       }
       band(u,top-.51,-.017,w,.04,.07,metal);
       if(w>1.6)band(u,(low+top)/2,0,.061,top-low,.1,metal);
       bottom=top;
      }
      panel(u-w/2,u+w/2,t,bottom);left=u+w/2;
     }
     panel(left,L);
    }else panel(0,L);
    band(L/2,t-.09,.11,L+.22,.18,.36,trim);
    band(L/2,t+.03,.23,L+.44,.085,.09,'#bdbcb2');
   });
   const roof=home?'#dcdad2':'#c1c4bb';
   // Offset middle roof at the west light well.
   const depth=([x,z])=>(x-r[0][0])*walls[0].dz-(z-r[0][1])*walls[0].dx;
   const cuts=home?[.27,depth(r[2]),depth(r[5]),-D-.27]:[.21,-D-.21];
   for(let k=1;k<cuts.length;k++){
    const inset=k===2?walls[2].L:0;
    B((W-inset)/2,t,(cuts[k-1]+cuts[k])/2,W-inset+.54,.15,cuts[k-1]-cuts[k]+.03,roof);
   }
   if(!home)return;
   B(W/2,t-.21,.28,W+.58,.09,.53,'#d6d3ca');
   for(const u of [.27,W-.27])B(u,y+height/2,.125,.085,height,.105,'#bdbab1');
   B(W*.72,t+.39,-D*.55,.44,.78,.52,white);
   B(W*.72,t+.8,-D*.55,.52,.08,.6,metal);
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return kit.ground(x,z)};
   function patch(a,c,s,e,color){
    const corner=(u,d)=>p(u,grade(u,d)+.035,d);
    kit.quad(corner(a,s),corner(c,s),corner(c,e),corner(a,e),color);
   }
   for(let n=0;n<8;n++)patch(n*W/8,(n+1)*W/8,0,3.8,n%2?'#849954':'#819550');
   for(let n=-9;n<4;n++)patch(W+.08,W+1.12,n,n+.98,'#bfb8a8');
   const u=W*.75,d=1.35,g=grade(u,d);
   B(u,g+.56,d,.135,1.12,.14,'#655343');
   for(let n=0;n<86;n++){
    const a=n*2.4,radius=Math.sqrt(n/86),x=u+1.38*radius*Math.cos(a),z=d+radius*Math.sin(a);
    const high=g+2.22-.43*radius*radius+.08*Math.sin(n);
    const color=['#68722c','#85903e','#4d6027','#9c9e47'][n%4];
    for(let s=0;s<5;s++){
     const edge=v=>p(x+.45*Math.cos(v),high-.42,z+.37*Math.sin(v));
     const a0=edge(s*1.257),a1=edge((s+1)*1.257);
     kit.tri(a0,p(x,high,z),a1,color);
     kit.tri(a1,p(x,high-1.12,z),a0,'#435526');
    }
   }
  }
  replaceDefault(cell,h,{id:'parker-'+way,height,draw,blockedAt});
 }
}
