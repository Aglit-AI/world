// 2307 Derby St. OSM way 819914779, Google aerial and Aug 2022 Street View.
// Raised entry, dark rails, pale walls and dense shrubs visible. Heights, bays,
// hip pitch, rear addition and planting species inferred. 2305 obscured: retain stock.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const pins=[[2978,3234],[2960,3238],[2954,3206],[2964,3204],[2962,3195],[2971,3193]];
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return;
  const targets=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||h.rim[0].length!==6)continue;
    const ring=targets.map(([x,z])=>h.rim[0].find(([a,c])=>Math.hypot(a-x,c-z)<.94));
    if(ring.every(Boolean)&&new Set(ring).size===6)matches.push({cell,h,ring});
  }
  if(matches.length!==1)return;
  const {cell,h,ring}=matches[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const edges=ring.map(([x,z],k)=>{
    const [a,c]=ring[(k+1)%6],w=Math.hypot(a-x,c-z);
    return {x,z,w,dx:(a-x)/w,dz:(c-z)/w};
  });
  const W=edges[0].w,door=W*.55;
  function blockedAt(x,z){
    return edges.some(({x:a,z:c,w,dx,dz},k)=>{
      const u=(x-a)*dx+(z-c)*dz,d=(x-a)*dz-(z-c)*dx;
      if(u<-.09||u>w+.09)return false;
      const r=Math.abs(u-door);
      if(!k&&d>0&&d<2.95&&Math.abs(r-1.01)<.11)return true;
      if(!k&&d<0&&d>-1.05&&Math.abs(r-.77)<.09)return true;
      return Math.abs(d)<.13&&(k!==0||r>.77);
    });
  }
  function draw(b,kit){
    const {ground,tri}=kit,y=b.base,t=b.eave;
    const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
    const {p,band:B}=face(edges[0]);
    const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
    const trim='#eeeae0',wall='#c8c8b9',rail='#292e30',floor=y+1.08;
    edges.forEach((edge,k)=>{
      const {band}=face(edge),w=edge.w;
      function panel(a,c){
        band((a+c)/2,(t+y-.8)/2,-.1,c-a,t-y+.8,.2,wall);
        band((a+c)/2,floor-.18,.015,c-a,.15,.09,trim);
      }
      if(k)panel(0,w);
      else{
        panel(0,door-.77);panel(door+.77,w);
        B(door,t-.28,-.1,1.54,.56,.2,wall);
        for(const s of [-1,1]){
          B(door+s*.77,(t+floor)/2,-.52,.12,t-floor,1.04,trim);
          B(door+s*.64,floor+1.1,-1,.26,2.2,.08,'#52605d');
        }
        B(door,floor+2.38,-1,1.54,.36,.12,trim);
        B(door+.48,floor+1.08,-1.48,.08,2.16,.96,'#593f31');
        B(door,floor-.08,-.5,1.54,.16,1.02,'#99938b');
      }
      band(w/2,t-.08,0,w+.16,.2,.44,'#52565a');
      band(w/2,t-.24,.035,w,.1,.23,trim);
      const count=Math.max(1,Math.floor(w/3.3));
      for(let n=0;n<count;n++){
        const u=k?w*(n+.5)/count:w*(n?.81:.21),span=k?1.38:2.07;
        if(!k&&n>1)break;
        band(u,floor+1.34,.045,span+.2,1.65,.11,trim);
        band(u,floor+1.34,.112,span,1.47,.04,'#405158');
        for(const s of [-1,1])band(u+s*span/6,floor+1.34,.15,.055,1.48,.06,trim);
        band(u,floor+1.66,.15,span,.058,.06,trim);
        band(u,floor+.52,.12,span+.28,.1,.29,trim);
      }
    });
    // Hip over the main rectangle. Lower shed over the narrow rear wing.
    const R=ring.map(([x,z])=>[x,t,z]),D=edges[1].w;
    const east=[R[0][0]+(R[5][0]-R[0][0])*D/edges[5].w,t,R[0][2]+(R[5][2]-R[0][2])*D/edges[5].w];
    const a=p(W/2,t+1.32,-3),c=p(W/2,t+1.32,3-D);
    const roof=(u,v,w,color)=>{
      if((v[2]-u[2])*(w[0]-u[0])<(v[0]-u[0])*(w[2]-u[2]))tri(u,w,v,color);
      else tri(u,v,w,color);
    };
    roof(R[0],R[1],a,'#62666c');
    roof(R[1],R[2],a,'#505660');roof(R[2],c,a,'#505660');
    roof(R[2],east,c,'#636970');
    roof(east,R[0],a,'#808183');roof(east,a,c,'#808183');
    roof(R[3],R[4],R[5],'#73787c');roof(R[3],R[5],east,'#73787c');
    B(.92,t+.57,-2.25,.58,1.92,.72,'#655a51');
    B(.92,t+1.55,-2.25,.69,.14,.81,'#484443');
    for(let n=0;n<7;n++){
      const d=.84+n*.32,g=grade(door,d),top=floor+(g-floor)*n/7;
      B(door,(top+g)/2-.08,d,2.04,top-g+.16,.34,'#888682');
      for(const s of [-1,1]){
        B(door+s*1.01,top+.44,d,.045,.88,.045,rail);
        B(door+s*1.01,top+.88,d,.065,.06,.35,rail);
      }
    }
    B(door,floor-.12,.33,2.04,.24,.68,'#908e88');
    for(let n=0;n<8;n++){
      const d=3.15+n*.55;
      B(door,grade(door,d)-.04,d,1.8,.1,.545,'#aaa59b');
    }
    for(let n=0;n<12;n++){
      const u=n<6?1.04+n*.44:door+1.58+(n-6)*.35,d=1.36+.43*Math.cos(n*3),g=grade(u,d);
      B(u,g-.05,d,.54,.13,1.55,'#675142');
      for(let m=0;m<36;m++){
        const l=m*2.4,r=.71*Math.sqrt((m+.5)/36),x=u+r*Math.cos(l),z=d+r*Math.sin(l);
        const top=g+(n<3?1.12:2.38)*(1-r*r)+.14*Math.sin(m);
        tri(p(x-.22,g,z),p(x+.22,g,z+.12),p(x,top,z-.19),['#31482b','#496033','#657746'][m%3]);
      }
    }
  }
  replaceDefault(cell,h,{id:'derby-819914779',height:4.27,draw,blockedAt});
}
