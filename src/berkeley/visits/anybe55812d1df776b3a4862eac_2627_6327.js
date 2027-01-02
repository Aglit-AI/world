// Derby Street. OSM contributors, Esri aerial and March 2025 Google Street View.
// Heights, side lights, rear extension roof, plant species and entry depths inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const lots=[
 [819914708,[[3098,3218],[3077,3221],[3073,3189],[3093,3186]]],
 [819915658,[[3120,3213],[3102,3215],[3098,3186],[3108,3184],[3106,3172],[3115,3170]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 lots.forEach(([way,pins],upper)=>{
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pins.length)continue;
   const ring=pins.map(([u,v])=>h.rim[0].find(([x,z])=>
    Math.hypot(x-(i-frame.ox+u/4096)*frame.span,z-(j-frame.oz+v/4096)*frame.span)<.92));
   if(ring.every(Boolean)&&new Set(ring).size===pins.length)hits.push({cell,h,ring});
  }
  if(hits.length!==1)return;
  const {cell,h,ring}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const edges=ring.map(([x,z],k)=>{
   const [a,c]=ring[(k+1)%ring.length],l=Math.hypot(a-x,c-z);
   return {x,z,l,dx:(a-x)/l,dz:(c-z)/l};
  });
  const W=edges[0].l,D=edges[1].l,door=upper?W-1.28:W*.24;
  function blockedAt(x,z){
   return edges.some(({x:a,z:c,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-c)*dz,d=(x-a)*dz-(z-c)*dx;
    if(u<-.08||u>l+.08)return false;
    const off=Math.abs(u-door);
    return Math.abs(d)<.13&&(k!==0||off>.77)||k===0&&(
     off<.86&&off>.72&&d>-.81&&d<0||
     !upper&&(Math.abs(d-4.45)<.09&&off>.94||Math.abs(d-1.53)<.19&&Math.abs(off-1.46)<.19));
   });
  }
  function draw(b,kit){
   const {tri,ground,glassSheet}=kit,y=b.base,t=b.eave;
   const wall=upper?'#e2dab8':'#534f42',trim=upper?'#52644c':'#eee5cf',roof='#514e46';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {p,band:B}=face(edges[0]);
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   // Thin floor plates retain the L-shaped rear wing and leave the rooms empty.
   const faces=upper?[[0,1,3],[1,2,3],[0,3,5],[3,4,5]]:[[0,1,2],[0,2,3]];
   for(const level of [y+.5,...(upper?[y+3.5]:[]),t-.06]){
    const pts=ring.map(([x,z])=>[x,level,z]);
    for(const [a,c,d] of faces){
     if(level<t-.06)tri(pts[a],pts[d],pts[c],'#a68b69');
     if(level>y+.5)tri(pts[a],pts[c],pts[d],'#ded6c3');
    }
   }
   edges.forEach((e,k)=>{
    const {band:A,p:point}=face(e),L=e.l;
    A(L/2,t,.11,L+.36,.18,.52,upper?'#81846a':trim);
    for(let floor=0;floor<=upper;floor++){
     const bottom=floor?y+3.5:y-.85,top=upper&&!floor?y+3.5:t;
     const holes=[];
     function light(u,v,w,h){
      const a=u-w/2,c=u+w/2,lo=v-h/2,hi=v+h/2;
      holes.push({a,c,lo,hi});
      glassSheet(point(a,lo,-.105),point(c,lo,-.105),h);
      for(const x of [a-.036,c+.036])A(x,v,-.035,.072,h+.14,.18,trim);
      A(u,hi+.035,-.035,w,.07,.18,trim);
      A(u,lo-.045,.004,w+.22,.09,.245,trim);
      A(u,v+h*.15,-.071,w,.048,.054,trim);
      // The cream house has a broad central light flanked by narrow sashes.
      if(!k&&!floor&&upper){
       for(const s of [-1,1])A(u+s*w*.245,v,-.07,.075,h,.07,trim);
      }else{
       const n=Math.round(w/.85);
       for(let m=1;m<n;m++)A(a+w*m/n,v,-.07,.047,h,.06,trim);
      }
     }
     if(k){
      const count=Math.floor(L/3);
      for(let m=1;m<=count;m++)light(L*m/(count+1),y+1.91+3.12*floor,1.12,1.32);
     }else if(floor){
      for(let m=0;m<4;m++)light(W*(.11+.166*m),y+5.05,.94,1.47);
     }else{
      holes.push({a:door-.78,c:door+.78,lo:bottom,hi:y+2.95});
      light(W*(upper?.36:.7),y+1.95,W*.39,1.36);
     }
     function strip(a,c,lo,hi){
      if(c<=a||hi<=lo)return;
      A((a+c)/2,(lo+hi)/2,-.1,c-a,hi-lo,.2,wall);
      if(!upper)for(let v=bottom+.18;v<hi-.008;v+=.17)
       if(v>lo+.008)A((a+c)/2,v,.006,c-a,.015,.016,'#39382f');
     }
     let edge=0;
     for(const {a,c,lo,hi} of holes.sort((a,b)=>a.a-b.a)){
      strip(edge,a,bottom,top);
      strip(a,c,bottom,lo);
      strip(a,c,hi,top);
      edge=c;
     }
     strip(edge,L,bottom,top);
    }
   });
   for(const s of [-1,1])B(door+s*.78,y+1.42,-.4,.1,3.04,.82,wall);
   B(door,y+2.94,-.4,1.56,.12,.82,wall);
   // A partly open leaf leaves a continuous central passage.
   B(door+.59,y+1.64,-.68,.32,2.55,.09,upper?'#9d3029':'#684a35');
   if(upper){
    const r=ring.map(([x,z])=>[x,t,z]);
    for(const [a,c,d] of [[0,1,3],[1,2,3],[0,3,5],[3,4,5]])tri(r[a],r[d],r[c],'#918d7c');
    B(door,y+3.06,.54,2.42,.19,1.32,wall);
    for(let m=0;m<10;m++){
     const arc=a=>p(door+.78*Math.cos(a),y+2.53+.42*Math.sin(a),.04);
     const a=m*Math.PI/10,c=a+Math.PI/10;
     const top=v=>p(door+.78*Math.cos(v),y+3,.04);
     tri(arc(a),top(a),arc(c),wall);tri(top(a),top(c),arc(c),wall);
    }
   }else{
    function gable(u,w,v,rise,d,end){
     const peak=q=>p(u,v+rise,q);
     for(const s of [-1,1]){
      const edge=q=>p(u+w*s,v,q);
      const slope=(a,c,e)=>s>0?tri(a,c,e,roof):tri(a,e,c,roof);
      slope(edge(d),peak(d),peak(end));slope(edge(d),peak(end),edge(end));
      for(let m=0;m<16;m++)B(u+s*w*(m+.5)/16,v+rise*(1-(m+.5)/16),d,w/16+.02,.14,.14,trim);
     }
     tri(p(u+w,v,d),p(u-w,v,d),peak(d),wall);
     tri(p(u-w,v,end),p(u+w,v,end),peak(end),wall);
    }
    gable(W/2,W/2+.39,t,1.48,.46,-D-.48);
    gable(door,1.94,y+3.05,.63,1.88,-.12);
    for(const s of [-1,1]){
     B(door+s*1.46,y+.57,1.53,.49,1.44,.5,'#ad9e7b');
     B(door+s*1.46,y+2.19,1.53,.2,1.92,.2,wall);
    }
    for(let u=.1;u<W;u+=.165)if(Math.abs(u-door)>.94)
     B(u,grade(u,4.45)+.7,4.45,.148,1.43+.05*Math.sin(u*28),.1,'#766454');
   }
   for(let m=0;m<6;m++){
    const d=2.55-m*.29,g=grade(door,d),h=Math.max(.04,(y+.5-g)*(m+1)/6);
    B(door,g+h/2-.04,d,1.66,h+.08,.31,upper?'#859479':'#afa48f');
   }
   B(door,y+.42,.44,1.68,.16,1.13,'#938c7b');
   // Iron rail profile inferred behind the bungalow fence.
   if(!upper)for(const side of [-1,1]){
    const u=door+side*.83,foot=grade(door,2.55);
    for(let m=0;m<=6;m++){
     const d=2.55-m*.29,v=foot+(y+.5-foot)*Math.min(1,(m+1)/6);
     if(m%3===0)B(u,v+.41,d,.047,.86,.047,'#32372f');
     B(u,v+.84,d,.054,.055,.31,'#32372f');
     if(m<5)B(u,v+.84+(y+.5-foot)/12,d-.145,.054,Math.abs(y+.5-foot)/6+.045,.052,'#32372f');
    }
   }
   for(let d=2.8;d<5;d+=.4)B(door,grade(door,d)+.012,d,1.62,.04,.41,'#b9ae99');
   for(let u=.56;u<W-.35;u+=.73){
    if(Math.abs(u-door)<1.48)continue;
    const d=upper?1.08:3.18+.34*Math.cos(u),g=grade(u,d);
    B(u,g+.01,d,.74,.06,upper?1.5:2,'#725942');
    for(let m=0;m<15;m++){
     const a=m*2.4,h=(upper?.43:1.36)*(.76+.26*Math.sin(m+u));
     tri(p(u-.14,g,d),p(u+.46*Math.cos(a),g+h,d+.48*Math.sin(a)),p(u+.16,g,d+.14),['#435330','#72834b','#586939'][m%3]);
    }
   }
  }
  replaceDefault(cell,h,{id:'derby-'+way,height:upper?6.87:3.64,draw,blockedAt});
 });
}
