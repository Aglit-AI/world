// Shattuck between Berkeley Way and University. OSM contributors, OpenFreeMap
// 20261227 z14, Google Maps aerial and Tony Tran's April 2025 street views.
// Heights, unseen courts and elevations, rooftop equipment, tree species and
// exact recess depths inferred. The Modera vector tile merges features by height.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';
import {miniature} from '../miniatures.js';
import {sheet} from '../glazing.js';

const sites=[
 [28595724,44,[[1771,440],[1850,427],[1860,512],[1779,525]]],
 [848222807,22,[[1779,527],[1857,514],[1860,534],[1859,534],[1860,542],[1851,544],[1858,589],[1785,600]]]
];
const dark='#293842',cream='#f5e5cc',sand='#c7a781',slate='#59616c',white='#f3f3eb';
function sides(r){
 return r.map(([x,z],i)=>{
  const [u,v]=r[(i+1)%r.length],L=Math.hypot(u-x,v-z);
  return {x,z,L,dx:(u-x)/L,dz:(v-z)/L};
 });
}
function shell(id,height,r){
 const ace=id===28595724,edges=sides(r),west=edges.length-1,W=edges[west].L;
 // Coordinates run from the NW corner south and east in fractions of the lot.
 function pt(s,e){
  const lerp=(a,b,t)=>a.map((x,k)=>x+(b[k]-x)*t);
  return lerp(lerp(r[0],r[west],s),lerp(r[1],r[west-1],s),e);
 }
 const doors=ace?[.12,.393,.645,.88]:[.12,.32,.62,.86];
 function blockedAt(x,z){
  return edges.some(({x:u,z:v,L,dx,dz},i)=>{
   const t=(x-u)*dx+(z-v)*dz,d=(x-u)*dz-(z-v)*dx;
   if(t<-.12||t>L+.12||d< -1.1||d>.17)return false;
   const gap=i===west?Math.min(...doors.map(f=>Math.abs(t-(1-f)*W))):Infinity;
   return Math.abs(d)<.17?gap>.99:gap>.99&&gap<1.21;
  });
 }
 function draw(b,kit){
  const {base,eave}=b,{quad,ground,parent}=kit,glass=miniature(),panes=[];
  const belt=Math.max(base+(ace?5.15:5.4),...doors.map(t=>ground(...pt(t,0))+4.35));
  const roof=(poly,y,color)=>{
   const zs=[...new Set(poly.map(p=>p[1]))].sort((a,b)=>a-b);
   for(let j=1;j<zs.length;j++){
    const a=zs[j-1],c=zs[j],m=(a+c)/2,lines=[];
    poly.forEach(([x,z],i)=>{
     const [u,v]=poly[(i+1)%poly.length];
     if((z>m)!==(v>m))lines.push(t=>x+(u-x)*(t-z)/(v-z));
    });
    lines.sort((f,g)=>f(m)-g(m));
    for(let i=0;i<lines.length;i+=2){
     const l=lines[i],h=lines[i+1];
     quad([l(a),y,a],[l(c),y,c],[h(c),y,c],[h(a),y,a],color);
    }
   }
  };
  roof(b.rim[0],belt,'#8e8174');
  const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
  const pane=(p,a,w,lo,hi,d)=>{
   panes.push({first:panes.length*6,count:6,glass:true,kind:'clear',estimated:true});
   glass.surface(1,1,(s,t)=>[...p(a+(s-.5)*w,lo+t*(hi-lo),d),0x83a9bb],false);
  };
  // Shopfronts have open recessed thresholds. No wall or collider across doors.
  edges.forEach((edge,i)=>{
   const {L,x,z,dx,dz}=edge,{band,p,glazedArch}=face(edge);
   const front=i===west,street=front||i===(ace?0:west-1);
   const mat=ace?slate:cream,low=Math.min(base,ground(x,z),ground(x+L*dx,z+L*dz))-1;
   if(!street){band(L/2,(belt+low)/2,-.11,L,belt-low,.22,mat);return}
   const cuts=front?doors.map(t=>(1-t)*W).reverse():[];
   const lintel=belt-(ace?.32:1.45);
   band(L/2,(belt+lintel)/2,-.06,L,belt-lintel,.34,mat);
   function shop(a,c){
    const count=Math.ceil((c-a)/5.9),step=(c-a)/count;
    for(let j=0;j<count;j++){
     const mid=a+(j+.5)*step,foot=ground(x+mid*dx,z+mid*dz)+.64;
     band(mid,(foot+low)/2,-.07,step,foot-low,.34,ace?'#525964':'#354847');
     pane(p,mid,step,foot,lintel,-.19);
     const n=Math.ceil(step/1.45);
     for(let k=0;k<=n;k++)band(mid-step/2+k*step/n,(foot+lintel)/2,-.07,k===0?.21:.06,lintel-foot,.25,dark);
     band(mid,lintel-.6,-.06,step,.08,.24,dark);
    }
   }
   let last=0;
   for(const a of cuts){
    shop(last,a-1.12);last=a+1.12;
    for(const side of [-1,1])band(a+side*1.12,(lintel+low)/2,-.49,.18,lintel-low,1.18,mat);
    band(a,lintel-.12,-.48,2.22,.24,1.13,dark);
    band(a,lintel-.65,-.91,2.05,.75,.12,ace?'#dfb139':'#39484b');
   }
   shop(last,L);
   if(!ace){
    const n=Math.round(L/1.12);
    for(let j=0;j<n;j++)glazedArch((j+.5)*L/n,lintel+.08,lintel+.72,.45,.09,.15,'#76909a',false,cream);
    for(const h of [belt-.08,belt+.45])band(L/2,h,.19,L,.14,.57,white);
    for(let a=.2;a<L;a+=.39)band(a,belt+.2,.29,.14,.5,.19,cream);
   }
   // Jointed pavement follows grade. Existing street and sidewalk routes stay clear.
   const n=Math.ceil(L/1.7),depth=front?5.35:2.8;
   const pavement=(a,d)=>{const [u,,v]=p(a,0,d);return [u,ground(u,v)+.045,v]};
   for(let j=0;j<n;j++){
    const a=L*j/n,c=L*(j+1)/n;
    quad(pavement(a,0),pavement(c,0),pavement(c,depth),pavement(a,depth),j%3?'#bbb9b3':'#bdbdb8');
   }
  });
  function volume(coords,lo,hi,floors,style){
   const poly=coords.map(q=>pt(...q)),classic=style==='stucco',pod=style==='brick',corner=style==='glass';
   const paint=classic?cream:pod?slate:corner?dark:white;
   roof(poly,hi,classic?'#958678':'#d9d7ce');
   sides(poly).forEach((edge,i)=>{
    const {L}=edge,{band,p,arch}=face(edge),front=i===poly.length-1;
    const n=classic&&front?4:Math.max(1,Math.round(L/(pod?4.25:classic?3.6:3.24)));
    const step=L/n,H=(hi-lo)/floors;
    band(L/2,hi+.19,-.08,L,.4,.19,paint);
    band(L/2,hi+.42,-.06,L,.09,.34,classic?sand:dark);
    if(classic){
     for(const dy of [-3.1,-2.87,-.38,-.08])band(L/2,hi+dy,.08,L,.16,.52,sand);
    }
    for(let k=0;k<floors;k++){
     const y=lo+H*k;
     if(corner)band(L/2,y,.38,L+.28,.2,1.1,dark);
     for(let j=0;j<n;j++){
      const a=(j+.5)*step,outer=j===0||j===n-1;
      const balcony=front&&((pod&&j===0)||(style==='tower'&&(j===0||j===n-3)));
      if(balcony){
       band(a,y+H/2,-1.18,step,H,.16,'#843b31');
       for(const sign of [-1,1])band(a+sign*(step/2-.1),y+H/2,-.53,.2,H,1.23,paint);
       band(a,y+.07,-.5,step,.14,1.34,paint);
       band(a,y+.59,.02,step-.3,.94,.08,'#899da9');
       band(a,y+1.09,.02,step,.065,.12,dark);continue;
      }
      const d=classic&&outer?.38:0,w=step*(classic?.48:corner?.95:pod?.78:.69);
      const sill=y+H*(classic?.24:corner?.06:.19),top=y+H*(classic?.75:.89);
      // Masonry surrounds recessed glass on all four sides.
      band(a,(sill+y)/2,d-.16,step,sill-y,.32,paint);
      band(a,(top+y+H)/2,d-.16,step,y+H-top,.32,paint);
      for(const sign of [-1,1]){
       band(a+sign*(w+step)/4,(top+sill)/2,d-.16,(step-w)/2,top-sill,.32,paint);
       band(a+sign*w/2,(top+sill)/2,d-.06,.065,top-sill,.14,dark);
      }
      pane(p,a,w,sill,top,d-.175);
      band(a,sill,d-.035,w,.085,.26,classic?sand:dark);
      if(classic){
       for(const t of [-.25,0,.25])band(a+w*t,(top+sill)/2,d-.11,.034,top-sill,.09,dark);
       for(const t of [.33,.66])band(a,sill+t*(top-sill),d-.11,w,.04,.09,dark);
       if(outer&&k===floors-2)arch(a,top,top,w/2,.12,d+.07,dark,false,false);
       if(outer&&k>0&&k<floors-1){
        band(a,y,d+.04,w,.91,.12,sand);band(a,y,d+.12,w-.23,.68,.08,white);
       }
      }else{
       band(a+w*(j%2?.18:-.18),(top+sill)/2,d-.11,.07,top-sill,.12,dark);
       if(pod)band(a+w*(j%2?.32:-.32),(top+sill)/2,-.09,w*.25,top-sill,.12,'#969da1');
      }
     }
    }
    if(pod&&front)for(let j=1;j<n;j+=2)band(j*step,(lo+hi)/2,.1,.28,hi-lo,.4,slate);
    if(classic&&front)for(const a of [step/2,L-step/2]){
     for(const sign of [-1,1])band(a+sign*1.38,hi+1.36,0,1.06,2.68,.56,cream);
     arch(a,hi+.48,hi+1.32,.86,.21,.28,sand,true,true);
     band(a,hi+2.5,0,4.08,.59,.68,cream);
     for(const dy of [2.85,3.06])band(a,hi+dy,0,4.48,.18,1.1,sand);
    }
   });
  }
  const rect=(s,t,a,c)=>[[s,a],[s,c],[t,c],[t,a]];
  if(ace){
   const podium=belt+19.8;
   volume(rect(0,.18,0,.36),belt,belt+13.2,4,'glass');
   volume(rect(.18,1,0,.36),belt,podium,6,'brick');
   volume([[0,.36],[0,.99],[.57,.99],[.57,.63],[1,.63],[1,.36]],belt,podium,6,'tower');
   volume([[.035,.185],[.035,.98],[.555,.98],[.555,.62],[.98,.62],[.98,.185]],podium,eave,5,'tower');
   const {band}=face(edges[west]);
   band(W*.815,belt+3,.24,.91,5.86,.27,'#e9ba38');
   band(W*.065,belt-.92,.22,4.55,1.52,.24,'#e9ba38');
   for(const t of [.25,.51]){
    const a=W*(1-t),[u,,v]=face(edges[west]).p(a,0,4.38),y=ground(u,v);
    band(a,y+.075,4.38,2.6,.12,1.23,'#604536');
    for(const q of [-.96,-.67,.63,.94])band(a+q,y+.23,4.38,.42,.32,.69,'#526442');
   }
  }else{
   volume(rect(0,.425,0,.84),belt,eave,5,'stucco');
   volume(rect(.565,1,0,.84),belt,eave,5,'stucco');
   volume(rect(.425,.565,.47,.84),belt,eave,5,'stucco');
   const {band,arch}=face(edges[west]);
   arch(W*.505,belt,belt+1,.07*W,.26,.05,cream,true,true);
   band(W*.505,belt+3.65,-.4,.14*W,.5,.9,cream);
   for(const t of [.09,.9])band(W*t,eave+.1,-18,2,.21,13,'#637453');
  }
  const {band}=face(edges[west]);
  for(let i=0;i<6;i++){
   const a=W*(.14+.047*i),d=ace?-18:-13;
   band(a,eave+.51,d,1.3,1.02,3.3,'#bdbdb8');
   band(a,eave+1.04,d,1.09,.08,2.93,'#78818a');
  }
  for(const t of [.19,.76])band(W*t,eave+1.2,-13,5.1,2.4,4.2,'#d4cec2');
  if(panes.length&&parent)sheet(glass,parent,panes);
 }
 return {id:'shattuck-'+id,height,draw,blockedAt};
}
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [id,height,outline] of sites){
  const pts=outline.map(([x,z])=>[(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span]);
  const hits=new Map();
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pts.length)continue;
   const ring=pts.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(u-x,v-z)<.22));
   if(ring.every(Boolean)&&new Set(ring).size===pts.length)hits.set(h,{cell,ring});
  }
  if(hits.size!==1)continue;
  const [[h,{cell,ring}]]=hits;
  if(installed(h)||h.hidden||h.part||h.lift||h.tiered||h.planOnly||h.model||h.profile||h.draw||
    h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
    h.entryId||h.mappedEntry||h.doors?.length||h.outlets?.length||h.anchor||h.reconstruction||
    (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue;
  replaceDefault(cell,h,shell(id,height,ring));
  if(id===28595724){
   const {x,z,L,dx,dz}=sides(ring)[3];
   for(const t of [.25,.51]){
    const u=x+(1-t)*L*dx+4.38*dz,v=z+(1-t)*L*dz-4.38*dx;
    if([...data.cells.values()].some(c=>c.trees?.some(([a,b])=>Math.hypot(u-a,v-b)<3)))continue;
    const owner=data.cells.get(Math.floor(u/128)+','+Math.floor(v/128))||cell;
    owner.trees.push([u,v,'street',{kind:'tree_round_b',height:4.2,spread:.49,rise:.47,spray:'tooth',evergreen:false,tint:'#6e863c'}]);
   }
  }
 }
}
