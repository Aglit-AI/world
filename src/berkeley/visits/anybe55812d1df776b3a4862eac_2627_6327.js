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
   const {tri,ground}=kit,y=b.base,t=b.eave;
   const wall=upper?'#e2dab8':'#534f42',trim=upper?'#52644c':'#eee5cf',roof='#514e46';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {p,band:B}=face(edges[0]);
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   edges.forEach((e,k)=>{
    const {band:A}=face(e),L=e.l;
    function panel(a,c,lo=y-.85){
     A((a+c)/2,(lo+t)/2,-.1,c-a,t-lo,.2,wall);
     if(!upper)for(let v=lo+.18;v<t;v+=.17)A((a+c)/2,v,.006,c-a,.015,.016,'#39382f');
    }
    if(k)panel(0,L);
    else {panel(0,door-.78);panel(door+.78,L);panel(door-.78,door+.78,y+2.95)}
    A(L/2,t,.11,L+.36,.18,.52,upper?'#81846a':trim);
    function pane(u,v,w,h){
     A(u,v,.036,w+.15,h+.16,.1,trim);
     A(u,v,.096,w,h,.036,'#445355');
     A(u,v+h*.15,.124,w,.056,.045,trim);
     A(u,v-h*.52,.113,w+.24,.085,.2,trim);
     for(let a=1;a<Math.round(w/.85);a++)A(u-w/2+w*a/Math.round(w/.85),v,.13,.066,h,.06,trim);
    }
    if(!k){
     pane(W*(upper?.36:.7),y+1.95,W*.39,1.36);
     if(upper)for(let m=0;m<4;m++)pane(W*(.11+.166*m),y+5.05,.94,1.47);
    }else for(let m=1;m<=Math.floor(L/3);m++)for(let f=0;f<=upper;f++)
     pane(L*m/(Math.floor(L/3)+1),y+1.91+3.12*f,1.12,1.32);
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
