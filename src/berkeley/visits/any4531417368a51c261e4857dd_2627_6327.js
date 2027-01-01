// Derby St. OSM contributors, Esri World Imagery 20/404979/168175,
// Street View rSMd-bq50Jt1U2CQ-Awjeg and 2UBfeR0bGBlpiwrEADaFBA.
// Rear elevations, foundation heights, species and concealed porch depths inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819914932,[[9400,15882],[9537,14793],[8102,14504],[8035,15042],[7598,14954],[7528,15505]]],
 [819915539,[[9569,14572],[9699,13520],[8256,13234],[8126,14287]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([id,coords],east)=>{
  const pins=coords.map(([a,b])=>frame.position(37.86+a/1e7,-122.26-b/1e7));
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pins.length)continue;
   const ring=pins.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(x-u,z-v)<.88));
   if(ring.every(Boolean)&&new Set(ring).size===pins.length)matches.push({cell,h,ring});
  }
  if(matches.length!==1)return;
  const {cell,h,ring}=matches[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const edges=ring.map(([x,z],n)=>{
   const [a,b]=ring[(n+1)%ring.length],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  const W=edges[0].l,D=edges[1].l,door=W*(east?.76:.73),height=east?4.1:4.35;
  function blockedAt(x,z){
   return edges.some(({x:a,z:b,dx,dz,l},n)=>{
    const u=(x-a)*dx+(z-b)*dz,v=(x-a)*dz-(z-b)*dx;
    if(n)return u>=-.08&&u<=l+.08&&Math.abs(v)<.12;
    const r=Math.abs(u-door);
    return (u>=0&&u<=W&&Math.abs(v)<.14&&r>.66)||
      (v<0&&v>-.62&&Math.abs(r-.68)<.09)||
      (v>0&&v<3.35&&Math.abs(r-1.12)<.15)||
      (Math.abs(v-1.32)<.27&&Math.abs(r-1.57)<.25);
   });
  }
  function draw(b,kit){
   const {tri,ground}=kit,y=b.base,t=b.eave,f=y+(east?1.06:1.23);
   const wall=east?'#dbb779':'#768064',trim=east?'#f0d49f':'#a2a784',ink=east?'#455e62':'#364d40';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {p,band:B}=face(edges[0]);
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   edges.forEach((edge,n)=>{
    const {band:A}=face(edge),L=edge.l;
    function panel(a,c){
     A((a+c)/2,(t+y-.85)/2,-.088,c-a,t-y+.85,.176,wall);
     A((a+c)/2,f-.14,.012,c-a,.23,.06,trim);
     A((a+c)/2,t-.13,.035,c-a,.19,.11,ink);
     if(!east)for(let h=f+.12;h<t-.2;h+=.17)A((a+c)/2,h,.009,c-a,.012,.017,'#68745c');
    }
    if(n)panel(0,L);
    else{
     panel(0,door-.68);panel(door+.68,L);
     A(door,(t+f+2.16)/2,-.1,1.36,t-f-2.16,.2,wall);
     for(const s of [-1,1])A(door+s*.68,f+1.08,-.32,.09,2.16,.64,trim);
     // Glazed sidelights flank the clear entry.
     for(const s of [-1,1]){
      const u=door+s*.84;
      A(u,f+1.08,.052,.32,2.16,.12,east?'#863e30':'#55342b');
      for(let k=0;k<3;k++)A(u,f+.63+k*.54,.128,.17,.46,.04,'#9baca9');
      A(door+s*1.04,f+1.09,.08,.1,2.18,.17,trim);
     }
     A(door,f+2.16,.09,2.22,.12,.22,trim);
     // Open leaf along the return.
     A(door+.58,f+1.04,-.57,.085,2.08,1.1,east?'#853f32':'#66392b');
     A(door,f-.06,-.32,1.4,.12,.66,trim);
    }
    const count=n?Math.floor(L/3.3):1;
    for(let k=0;k<count;k++){
     const u=n?L*(k+.5)/count:W*.285,w=n?1.28:3.42,m=n?2:3;
     A(u,f+1.37,.055,w+.24,1.65,.1,ink);
     for(let c=0;c<m;c++){
      const q=u+w*((c+.5)/m-.5);
      A(q,f+1.37,.118,w/m-.06,1.45,.045,c%2?'#61767a':'#52676b');
      A(q,f+1.88,.15,w/m-.06,.36,.04,'#92a3a0');
      A(q,f+1.68,.18,w/m,.052,.04,trim);
      A(q,f+1.88,.18,.042,.39,.04,trim);
      if(!n){
       for(const s of [-1,1])A(q+s*(w/m-.08)/2,f+1.37,.19,.072,1.54,.074,trim);
       A(q,f+.94,.16,w/m-.13,.49,.042,c===1?'#758783':'#82918b');
       A(q,f+1.21,.193,w/m,.045,.062,trim);
       A(q,f+2.14,.16,w/m+.02,.11,.15,trim);
      }
     }
     A(u,f+.54,.13,w+.34,.11,.28,trim);
    }
   });
   function gable(u,w,front,rear,e,rise){
    const a=u-w/2,c=u+w/2;
    for(const d of [front,rear]){
     const v=[p(a,e,d),p(u,e+rise,d),p(c,e,d)];
     if(d===rear)v.reverse();
     tri(...v,wall);
    }
    for(const s of [-1,1]){
     const x=u+s*(w/2+.35),low=e-.1;
     const a=p(x,low,front+.36),b=p(u,e+rise,front+.36),c=p(u,e+rise,rear-.32),d=p(x,low,rear-.32);
     const color=s<0?'#776d60':'#635e55';
     const corners=s<0?[a,b,c,d]:[d,c,b,a];
     tri(corners[0],corners[1],corners[2],color);tri(corners[0],corners[2],corners[3],color);
     B(x,low-.075,(rear+front)/2,.14,.19,front-rear+.68,ink);
     const down=q=>[q[0],q[1]-.15,q[2]];
     tri(a,b,down(b),ink);tri(a,down(b),down(a),ink);
    }
   }
   gable(W/2,W,0,-D,t,east?1.27:1.54);
   if(!east)gable(W*.25,W*.5,-D+.04,-edges[5].l,t-.48,.69);
   for(let k=-4;k<=4;k++)B(W/2+k*.12,t+.32,.05,.064,.46-.045*Math.abs(k),.075,ink);
   B(.91,t+.35,-D*.54,.55,2.2,.64,'#a18b72');
   B(.91,t+1.48,-D*.54,.72,.16,.78,'#625952');
   gable(door,3.6,1.58,-.22,f+2.34,.64);
   B(door,f+2.27,1.41,3.62,.22,.26,ink);
   B(door,(f+y-.48)/2,.79,3.55,f-y+.48,1.59,wall);
   for(const s of [-1,1]){
    const u=door+s*1.57;
    B(u,f+.43,1.32,.53,.86,.53,trim);
    B(u,f+.89,1.32,.62,.1,.63,trim);
    B(u,f+1.56,1.32,.33,1.32,.33,trim);
    B(u,f+2.16,1.32,.52,.14,.55,ink);
    B(u,f+.34,.66,.28,.68,1.23,wall);
   }
   const g=grade(door,3.44);
   for(let k=0;k<7;k++){
    const d=1.73+k*.263,v=f+(g-f)*k/7;
    B(door,v+.012,d+.126,2.04,.035,.06,'#d0ccc0');
    B(door,(v+g-.28)/2,d,2.04,v-g+.28,.28,'#aaa9a0');
    for(const s of [-1,1]){
     B(door+s*1.12,(v+g+.22)/2,d,.23,v-g+.78,.28,wall);
     B(door+s*1.12,v+.52,d,.3,.08,.29,trim);
    }
   }
   for(let d=3.72;d<6.1;d+=.56)B(door,grade(door,d)+.013,d,1.78,.045,.55,east?'#a78272':'#aaa69e');
   for(let k=0;k<15;k++){
    const u=.55+(k%5)*.95,d=1.04+Math.floor(k/5)*1.57+.18*Math.sin(k*4),v=grade(u,d);
    const H=(k<5?1.46:.64)+.18*Math.cos(k);
    B(u,v,d,.96,.076,1.44,'#73563d');
    // Stagger low evergreen cushions around the taller foundation hedge.
    const palette=k===11?['#623741','#824756','#a56167']:
      k%3?['#334a2e','#496337','#678447']:['#4a5b32','#68783e','#899551'];
    for(let j=0;j<3;j++){
     const cx=u+.26*Math.cos(j*2.1+k),cz=d+.31*Math.sin(j*2.1+k);
     const height=H*(1+.16*Math.cos(k*3+j*2)),r=.39+.072*Math.sin(j+k);
     const at=(m,h,radius)=>p(cx+radius*Math.cos(m*Math.PI/3),v+h*height,cz+radius*Math.sin(m*Math.PI/3));
     for(let m=0;m<6;m++){
      const a=at(m,.12,r*.79),b=at(m+1,.12,r*.79);
      const c=at(m,.69,r),e=at(m+1,.69,r);
      tri(a,b,c,palette[0]);tri(c,b,e,palette[1]);
      tri(c,e,at(0,1,0),palette[m%3?2:1]);
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'derby-'+id,height,draw,blockedAt});
 });
}
