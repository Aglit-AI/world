// Dwight Way, OSM contributors and Google aerial / Oct 2025 Street View.
// Entrance positions, side and rear bays, roof heights and plant species inferred.
import {installed,replaceDefault} from '../outline.js';
const plans=[
 [[3515,2275],[3515,2279],[3503,2280],[3504,2288],[3496,2289],[3495,2282],[3494,2278],[3493,2278],[3486,2235],[3505,2232],[3507,2244],[3504,2244],[3505,2246],[3510,2245],[3511,2253],[3512,2252],[3516,2274]],
 [[3456,2269],[3460,2296],[3401,2305],[3397,2279],[3440,2272],[3438,2263],[3414,2267],[3408,2228],[3435,2224],[3436,2231],[3449,2229],[3454,2261],[3459,2260],[3460,2269]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 plans.forEach((pins,school)=>{
  const points=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const r=h.rim[0];
   if([points,r].every((a,k)=>a.every(([x,z])=>(k?points:r).some(([u,v])=>Math.hypot(x-u,z-v)<1.25))))hits.push({cell,h});
  }
  if(hits.length!==1)return;
  const {cell,h}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(n=>n!=null&&n!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const r=h.rim[0].slice();
  if(r.reduce((s,[x,z],k)=>s+x*r[(k+1)%r.length][1]-z*r[(k+1)%r.length][0],0)<0)r.reverse();
  const edges=r.map(([x,z],k)=>{
   const [u,v]=r[(k+1)%r.length],L=Math.hypot(u-x,v-z);
   return {x,z,L,a:(u-x)/L,c:(v-z)/L};
  }).filter(e=>e.L>.03);
  const front=edges.filter(e=>e.a<-.85).sort((a,b)=>b.z-a.z)[0];
  if(!front||front.L<(school?24:3))return;
  const door=front.L*(school ? .18 : .5),gap=school?1.35:.76;
  function blockedAt(x,z){
   return edges.some(e=>{
    const u=(x-e.x)*e.a+(z-e.z)*e.c,d=(x-e.x)*e.c-(z-e.z)*e.a;
    if(u<-.09||u>e.L+.09)return false;
    if(e!==front)return Math.abs(d)<.13;
    const q=Math.abs(u-door);
    return Math.abs(d)<.13&&q>gap||d<0&&d>-1.05&&Math.abs(q-gap)<.08;
   });
  }
  function draw(b,{box,tri,ground}){
   const y=b.base,t=b.eave,trim=school?'#eee9d5':'#f9edd2',wall=school?'#ccbea3':'#ebd695';
   for(const e of edges){
    const {x,z,L,a,c}=e;
    const p=(u,v,d)=>[x+a*u+c*d,v,z+c*u-a*d];
    const band=(u,v,d,w,H,D,color)=>box(...p(u,v,d),w,H,D,-Math.atan2(c,a),color);
    const grade=(u,d)=>{const [X,,Z]=p(u,0,d);return ground(X,Z)};
    const panel=(l,r)=>{
     if(r<=l)return;
     band((l+r)/2,(t+y-1)/2,-.1,r-l,t-y+1,.2,wall);
     if(!school)for(let v=y+.18;v<t;v+=.21)band((l+r)/2,v,.008,r-l,.015,.018,'#c4aa70');
    };
    if(e===front){
     panel(0,door-gap);panel(door+gap,L);
     band(door,(t+y+2.4)/2,-.1,gap*2,t-y-2.4,.2,wall);
     for(const s of [-1,1]){
      band(door+s*gap,y+1.16,-.51,.11,2.5,1.06,trim);
      if(school)for(let n=0;n<17;n++)band(door+s*(gap-.27),y+.09+n*.135,-.06,.54,.112,.09,'#a76a41');
     }
     band(door,y+2.46,.45,2*gap+.5,.12,1.26,trim);
     for(let n=0;n<5;n++){
      const d=.38+n*.75;
      band(door,grade(door,d)+.012,d,2*gap,.045,.76,'#c9bca8');
     }
    }else panel(0,L);
    band(L/2,t-.11,0,L+.09,.22,.48,school?trim:'#903e30');
    band(L/2,t+.045,0,L+.15,.09,.54,trim);
    const count=Math.floor(L/(school?3.6:3.15));
    for(let n=0;n<count;n++){
     const u=L*(n+.5)/count;
     if(e===front&&Math.abs(u-door)<gap+1.35)continue;
     for(let floor=0;floor<(school?1:2);floor++){
      const high=school&&e===front&&u<L*.37;
      const v=y+(high?1.95:1.56)+floor*2.82,w=school?2.25:1.28,H=high ? .55 : 1.48;
      if(school&&e===front&&!high)band(u,y+1.57,.001,L/count,2.96,.025,'#bbc09d');
      band(u,v,.035,w+.18,H+.18,.1,school?'#434341':trim);
      band(u,v,.098,w,H,.045,school?'#90a69e':'#62757a');
      band(u,v,.135,.063,H,.06,school?'#3f4745':trim);
      band(u,v-H/2-.08,.11,w+.25,.09,.24,trim);
     }
    }
    if(school&&e===front){
     band(.55*L,t+.5,-1.5,.69*L,1.12,3.25,'#b5bd91');
     band(.55*L,t+1.12,-1.5,.7*L,.14,3.65,trim);
     for(let k=0;k<7;k++)band((.29+k*.087)*L,t+.49,.15,.078*L,.67,.07,'#435054');
     for(let k=0;k<10;k++)band(.58*L,t-.32+k*.16,.54,.29*L,.068,.13,'#54493d');
     for(let n=0;n<21;n++){
      const u=(n+.5)*L/21,d=2.16;
      if(Math.abs(u-door)<gap+.7)continue;
      const g=grade(u,d);
      band(u,g,d,L/21,.06,1.3,'#8d7150');
      for(let m=0;m<13;m++){
       const U=u+.45*Math.sin(m*2.4),D=d+.4*Math.cos(m*2.4);
       tri(p(U-.15,g,D),p(u,g+.39+.2*Math.sin(n+m),d),p(U+.16,g,D+.1),['#818345','#556334','#965f36'][m%3]);
      }
     }
    }
   }
   // Pair edge crossings per row to leave the courtyard open.
   const rows=[...new Set(r.map(q=>q[1]))].sort((a,b)=>a-b);
   for(let k=1;k<rows.length;k++){
    const lo=rows[k-1],hi=rows[k],mid=(lo+hi)/2;
    const spans=edges.filter(e=>(e.z>mid)!==(e.z+e.L*e.c>mid))
     .map(e=>z=>e.x+(z-e.z)*e.a/e.c).sort((l,r)=>l(mid)-r(mid));
    for(let n=0;n+1<spans.length;n+=2){
     const l=spans[n],r=spans[n+1],color=school?'#eeece0':'#949491';
     const A=[l(lo),t,lo],B=[r(lo),t,lo],C=[r(hi),t,hi],D=[l(hi),t,hi];
     tri(A,D,C,color);tri(A,C,B,color);
    }
   }
  }
  replaceDefault(cell,h,{id:'dwight-'+(school?671192885:671192883),height:school?3.35:6.15,draw,blockedAt});
 });
}
