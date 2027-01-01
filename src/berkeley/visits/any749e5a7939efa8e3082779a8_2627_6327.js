// Channing Way. OSM ways, Google aerial and March 2025 panorama M5Fv1Pcg4MzhFyn6iikURA.
// Heights, concealed returns, rear glazing and planting dimensions inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [[2562,2055],[2562,2057],[2578,2054],[2586,2094],[2558,2100],[2558,2097],[2564,2096],[2558,2064],[2549,2066],[2547,2058]],
 [[2517,2066],[2516,2062],[2537,2059],[2539,2074],[2529,2076],[2533,2100],[2510,2104],[2508,2090],[2505,2090],[2503,2080],[2505,2080],[2504,2069]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach((pins,index)=>{
  const west=index===1,way=515314947+index;
  const points=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const r=h.rim[0];
   const close=(a,b)=>a.every(([x,z])=>b.some(([u,v])=>Math.hypot(x-u,z-v)<1.25));
   if(close(points,r)&&close(r,points))matches.push({cell,h});
  }
  if(matches.length!==1)return;
  const {cell,h}=matches[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;

  const edges=points.map(([x,z],k)=>{
   const [a,b]=points[(k+1)%points.length],L=Math.hypot(a-x,b-z);
   return {x,z,L,dx:(a-x)/L,dz:(b-z)/L,k};
  });
  const entry=west?1:9,center=west?edges[1].L*.55:1.15;
  function blockedAt(x,z){
   return edges.some(({x:a,z:b,L,dx,dz,k})=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.12||u>L+.12||(!west&&k===7))return false;
    if(k!==entry)return Math.abs(d+.09)<.18;
    if(!west)return (u<.25||(u>2&&u<3.96))&&Math.abs(d)<.2;
    return Math.abs(u-center)>.91&&Math.abs(d+.09)<.18||
     Math.abs(Math.abs(u-center)-1)<.11&&d<0&&d>-.85;
   });
  }
  function draw(b,kit){
   const {T,tri,ground}=kit,top=b.eave,base=b.base;
   const paint=west?'#c89480':'#c2a17a',trim=west?'#ebc1aa':'#e2c296';
   const roof=points.map(([x,z])=>[x,top,z]);
   for(const [a,c,d] of T.ShapeUtils.triangulateShape(points.map(p=>new T.Vector2(...p)),[]))
    tri(roof[a],roof[d],roof[c],'#dddcd4');
   for(const {x,z,L,dx,dz,k} of edges){
    const {band,p}=surface(x,z,dx,dz,kit),m=L/2;
    const grade=u=>{const [a,,c]=p(u,0,0);return ground(a,c)};
    const y=grade(m),low=base-1.5;
    const wall=(a,w,bottom=low)=>band(a,(bottom+top)/2,-.1,w,top-bottom,.2,paint);
    band(m,top+.1,0,L+.08,.23,.32,trim);
    band(m,top+.24,0,L+.16,.075,.42,'#eee2cf');
    if(!west&&[7,9].includes(k)){
     band(m,top-.09,0,L+.2,.19,1.05,paint);
     if(k===7)continue;
     band(.14,(top+y)/2,0,.21,top-y,.23,trim);
     band(2.98,(top+y)/2,0,1.77,top-y,.26,'#998b78');
     for(const [u,v] of [[1.14,2.55],[4.75,1.18],[4.75,3.88]]){
      band(u,y+v,.2,1.73,1.1,.38,paint);
      band(u,y+v+.58,.2,1.79,.075,.42,trim);
     }
     for(let n=0;n<4;n++)band(center,y+.06+n*.12,1.05-n*.3,1.7,.14,.31,'#99978e');
     for(let n=0;n<6;n++)band(.32,y+.49+n*.075,1.12-n*.21,.045,.96,.045,'#bd9746');
    }else{
     if(k===entry){
      wall((center-1)/2,center-1);
      wall((center+1+L)/2,L-center-1);
      wall(center,2,y+2.42);
      for(const s of [-1,1])band(center+s,y+1.2,-.43,.14,2.4,.88,trim);
      band(center,y+1.22,-.86,2,.09,.15,'#664539');
      band(center,y+.025,.75,1.84,.05,1.6,'#aaa299');
     }else wall(m,L);
     if(west&&L>3){
      for(let u=.48;u<L;u+=1.25)band(u,top-.33,.035,.105,.65,.12,trim);
      if(k!==entry)for(let row=0;row<7;row++)
       band(m,y+.05+row*.102,.015,L,.092,.07,row%2?'#ad785e':'#bc8567');
     }
     const n=!west&&k===1?1:Math.floor(L/2.32);
     for(let t=0;t<n;t++){
      const u=!west&&k===1?L*.24:L*(t+.5)/n;
      if(k===entry&&Math.abs(u-center)<1.52)continue;
      const w=west?1.02:1.95,H=west?1.52:1.14;
      for(const level of [1.95,4.65]){
       band(u,base+level,.035,w+.14,H+.14,.1,trim);
       band(u,base+level,.097,w,H,.048,t%2?'#596371':'#718092');
       band(u,base+level,.135,west?w:.048,west?.052:H,.052,'#e5ded1');
       band(u,base+level-H/2,.1,w+.17,.08,.24,trim);
      }
     }
    }
    if(k===1||(!west&&k===9)){
     const start=k===entry?center+1.15:0;
     band((L+start)/2,y+.075,.64,L-start,.16,1.17,'#627242');
     band((L+start)/2,y+.115,1.22,L-start,.25,.13,'#786955');
     for(let u=start+.6;u<L-.3;u+=2.15)
      for(let s=-1;s<=1;s++)band(u+s*.18,grade(u)+.32,.66+s*.1,.34,.5-Math.abs(s)*.18,.42,s?'#536343':'#738451');
    }
   }
  }
  replaceDefault(cell,h,{id:'channing-'+way,height:west?6.85:6.45,draw,blockedAt});
 });
}
