// North side of Channing Way. OSM nodes projected to z14, Google aerial
// and May 2025 panorama CIABIhAXcjzptlkI1mKxrMObjJFc looking north.
// Rear windows, floor heights, flanking entries, planting species inferred.
import {replaceDefault,installed} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [306070915,2325,2,[[2891,1948],[2867,1952],[2858,1899],[2882,1896]]],
 [306070894,2329,4,[[2924,1945],[2899,1949],[2889,1885],[2899,1884],[2899,1887],[2915,1885]]],
 [306070899,2333,3,[[2960,1946],[2931,1951],[2919,1877],[2948,1873]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [way,num,floors,pins] of sites){
  const expected=pins.map(([a,b])=>[(i-frame.ox+a/4096)*frame.span,(j-frame.oz+b/4096)*frame.span]);
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pins.length)continue;
   const ring=expected.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(a-x,b-z)<frame.span*.00035));
   if(ring.every(Boolean)&&new Set(ring).size===pins.length)matches.push({cell,h,ring});
  }
  if(matches.length!==1)continue;
  const [{cell,h,ring}]=matches;
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4)||
   'hidden lift tiered part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const walls=ring.map(([x,z],k)=>{
   const [a,b]=ring[(k+1)%ring.length],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  const mid=num===2329,east=num===2333,L=walls[0].l;
  const door=L*(mid ? .633 : .5),height=floors*(mid?2.94:3.25);
  const wall=mid?'#d3c598':east?'#998981':'#c39e7c';
  const trim=mid?'#494344':'#f2e4ce',metal='#372f30';
  const plants=mid?[]:east?[1.6,L-1.65]:[1.2,2.6,L-2.7,L-1.4];
  function blockedAt(x,z){
   return walls.some(({x:a,z:b,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(!k&&plants.some(v=>Math.hypot(u-v,d-1.45)<.35))return true;
    if(u<-.12||u>l+.12)return false;
    if(k)return Math.abs(d)<.23;
    const r=Math.abs(u-door);
    return (r>1.08&&Math.abs(d)<.21)||(Math.abs(r-1.15)<.1&&d>=-1.12&&d<=0);
   });
  }
  function draw(b,kit){
   const {tri,T,ground,glassSheet}=kit,top=b.eave,base=b.base;
   // Horizontal slabs only. Keep every storey open for future interiors.
   const faces=T.ShapeUtils.triangulateShape(ring.map(([x,z])=>new T.Vector2(x,z)),[]);
   for(let f=0;f<=floors;f++){
    const y=f===floors?top:base+f*height/floors;
    const upper=ring.map(([x,z])=>[x,y,z]),lower=ring.map(([x,z])=>[x,y-.14,z]);
    for(const [a,c,d] of faces){
     tri(upper[a],upper[d],upper[c],f===floors?(east?'#c4c6c5':'#ddd9cf'):'#a58d75');
     tri(lower[a],lower[c],lower[d],'#e5dfd3');
    }
   }
   walls.forEach(({x,z,l,dx,dz},k)=>{
    const {p,band:B}=surface(x,z,dx,dz,kit);
    const level=(u,d=0)=>{const [a,,c]=p(u,0,d);return ground(a,c)};
    const panel=(a,c,y,t)=>B((a+c)/2,(y+t)/2,-.135,c-a,t-y,.27,wall);
    const foot=Math.min(base,level(0),level(l))-.5;
    const head=k?base+2.48:level(door)+2.48;
    const cuts=[];
    if(!k){
     cuts.push([door-1.18,door+1.18,foot,head]);
     for(const s of [-1,1]){
      B(door+s*1.16,head-1.28,-.58,.13,2.65,1.16,trim);
      B(door+s*1.04,head-1.22,-1.11,.09,2.44,.1,metal);
     }
     B(door,head,-.45,2.48,.14,1.55,trim);
     B(door,head-2.47,-.54,2.25,.07,1.1,'#aca396');
    }
    B(l/2,top+.14,0,l+.07,.31,.26,wall);
    B(l/2,top+.34,0,l+.16,.12,.44,trim);
    if(!mid)B(l/2,top-.09,.08,l,.18,.39,'#793f36');
    function pane(u,y,w,h){
     const a=u-w/2,c=u+w/2,s=y-h/2,t=y+h/2;
     cuts.push([a,c,s,t]);
     for(const edge of [a+.035,c-.035])B(edge,y,-.09,.07,h,.13,trim);
     B(u,t-.035,-.09,w,.07,.13,trim);
     B(u,s+.035,-.075,w,.07,.22,trim);
     B(u,y,-.095,.043,h-.14,.07,trim);
     glassSheet(p(a+.07,s+.07,-.115),p(c-.07,s+.07,-.115),h-.14);
    }
    if(!k&&mid){
     for(let f=1;f<4;f++){
      const y=base+(f+.5)*height/4;
      // Two opaque stucco panels and one clear slider in the street photograph.
      for(const side of [-1,1])B(l*.3,y+side*.705,.04,l*.59,.07,.11,trim);
      for(const v of [.008,.202,.396])B(l*v,y,.04,.065,1.41,.11,trim);
      pane(l*.496,y,l*.192,1.48);
     }
     const g=level(l*.23);
     B(l*.23,g+1.16,.04,l*.37,2.32,.18,'#332526');
     for(let n=0;n<=22;n++)B(l*(.05+n*.0164),g+1.14,.16,.044,2.25,.055,'#914f43');
     for(const y of [.14,2.14])B(l*.23,g+y,.16,l*.37,.08,.08,'#a45a49');
     // Channing Way, May 2025: rising garage brace and scored concrete apron.
     const brace=(a,b,c,d,color)=>{tri(a,b,c,color);tri(a,c,d,color)};
     brace(p(l*.41,g+.16,.21),p(l*.05,g+2.04,.21),
           p(l*.05,g+2.16,.21),p(l*.41,g+.28,.21),'#bd7760');
     const paving=(u,d)=>p(u,level(u,d)+.052,d);
     for(let i=0;i<6;i++)for(let j=0;j<3;j++){
      const a=i*l/6+.008,c=(i+1)*l/6-.008,d=j*1.35,e=d+1.336;
      brace(paving(a,d),paving(c,d),paving(c,e),paving(a,e),
            (i+j)%2?'#b3ada4':'#b8b2aa');
     }
     const u=l*.887;
     B(u,top+.79,-1.3,2.34,1.58,2.6,wall);
     for(const s of [-1,1])B(u+s*1.08,base+height/2,.19,.28,height,.54,wall);
     for(let f=0;f<4;f++){
      const y=base+f*height/4;
      B(u,y+1.45,.04,1.9,2.9,.12,metal);
      for(let n=0;n<12;n++)B(u+(f%2?-1:1)*(n-5.5)*.145,y+n*.244,.35,.17,.085,.53,'#84776a');
      B(u,y+.12,.4,2,.14,.84,trim);
      for(let n=0;n<13;n++)B(u+(n-6)*.15,y+.6,.78,.035,.95,.035,metal);
      B(u,y+1.08,.78,1.94,.05,.05,metal);
     }
    }else if(l>3){
     const bays=east&&!k?3:Math.max(1,Math.floor(l/3.3));
     for(let f=mid?1:0;f<floors;f++)for(let n=0;n<bays;n++){
      const u=(n+.5)*l/bays,y=base+(f+.54)*height/floors;
      if(!k&&!f&&Math.abs(u-door)<2.12)continue;
      pane(u,y,Math.min(l/bays*.57,east?1.32:1.84),1.55);
      if(f&&((east&&k===1&&n%3===0)||(!east&&!mid&&!k))){
       B(u,y-.87,.43,2.2,.18,.94,wall);
       B(u,y-.4,.86,2.2,.83,.15,east?wall:trim);
       for(const s of [-1,1])B(u+s*1.03,y-.4,.43,.12,.83,.86,wall);
      }
     }
    }
    // Sweep across the wall, omitting both faces at windows and the entry.
    const edges=[...new Set([0,l,...cuts.flatMap(([a,c])=>[a,c])])].sort((a,b)=>a-b);
    for(let j=1;j<edges.length;j++){
     const a=edges[j-1],c=edges[j];
     let low=foot;
     for(const [,,s,t] of cuts.filter(([x,z])=>x<c&&z>a).sort((m,n)=>m[2]-n[2])){
      if(s>low)panel(a,c,low,s);
      low=Math.max(low,t);
     }
     if(low<top)panel(a,c,low,top);
    }
    if(k)return;
    if(east)for(const u of [.35,l*.36,l*.64,l-.35])B(u,base+height/2,.16,.48,height,.43,trim);
    for(const u of plants){
     const y=level(u,1.45);
     B(u,y,1.45,1.38,.13,1.75,east?'#786151':'#869046');
     const H=east?2.7:.78;
     B(u,y+H*.32,1.45,.17,H*.72,.18,'#69503a');
     for(let n=0;n<7;n++){
      const a=n*2.4,r=east?.72:.35,m=u+Math.cos(a)*r,v=1.45+Math.sin(a)*r,t=y+H*(.57+n*.06);
      const edge=q=>p(m+1.23*r*Math.cos(q),t,v+r*Math.sin(q));
      for(let q=0;q<8;q++){
       const A=edge(q*Math.PI/4),C=edge((q+1)*Math.PI/4);
       tri(A,C,p(m,t+r,v),east?(n%2?'#813745':'#632c41'):'#637944');
       tri(C,A,p(m,t-r*.72,v),east?'#502837':'#445c38');
      }
     }
    }
   });
  }
  replaceDefault(cell,h,{id:'channing-'+way,height,draw,blockedAt});
 }
}
