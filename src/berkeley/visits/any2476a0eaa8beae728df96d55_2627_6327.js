// Haste at Ellsworth. OSM contributors, Esri World Imagery, Google Street View.
// Rear window rhythm, roof pitches, planting and landing heights are inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const plans=[
 [515324745,7.15,[[2633,2214],[2615,2218],[2609,2185],[2628,2182]]],
 [515324746,7.35,[[2656,2213],[2639,2216],[2633,2186],[2651,2183]]],
 [515324747,8.1,[[2704,2205],[2680,2210],[2679,2206],[2661,2209],[2659,2198],[2656,2199],[2653,2184],[2662,2182],[2662,2186],[2678,2183],[2679,2187],[2699,2183]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 plans.forEach(([id,height,pins],n)=>{
  const targets=pins.map(([a,b])=>[(i-frame.ox+a/4096)*frame.span,(j-frame.oz+b/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0];
   if(h.rim?.length!==1||r.length!==pins.length)continue;
   const points=targets.map(([x,z])=>r.find(([a,b])=>Math.hypot(x-a,z-b)<.89));
   if(points.every(Boolean)&&new Set(points).size===pins.length)hits.push({h,cell,points});
  }
  if(hits.length!==1)return;
  const {h,cell,points}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const corner=n===2,wall=['#c4c3bf','#da9980','#e4c99a'][n],trim=n?'#f4ebd7':'#324548';
  const timber=['#874639','#a15a48','#583d35'][n],roof=n?'#68605d':'#455053';
  const edges=points.map(([x,z],k)=>{
   const [a,b]=points[(k+1)%points.length],L=Math.hypot(a-x,b-z);
   const door=k===0?L*(corner?.86:.217):corner&&k===11?L*.79:null;
   return {x,z,L,dx:(a-x)/L,dz:(b-z)/L,door};
  });
  function blockedAt(x,z){
   return edges.some(({x:a,z:b,L,dx,dz,door})=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.08||u>L+.08)return false;
    if(!n&&door!==null&&u>L-4.3&&Math.abs(d-2.46)<.09)return true;
    if(door===null)return Math.abs(d)<.16;
    const off=Math.abs(u-door);
    return Math.abs(d)<.16&&off>.64||d<0&&d>-.55&&Math.abs(off-.64)<.09||
     d>0&&d<(corner?3.95:2.7)&&Math.abs(off-1.17)<.08;
   });
  }
  function draw(b,kit){
   const t=b.eave,base=b.base,{tri,ground}=kit;
   const faces=edges.map(e=>surface(e.x,e.z,e.dx,e.dz,kit));
   edges.forEach(({L,door},k)=>{
    const {band:B,p}=faces[k];
    const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
    const floor=door===null?base+(corner?1.4:.86):grade(door,1)+(corner&&k===0?1.61:.89);
    function panel(a,c,low=base-1.3){
     B((a+c)/2,(low+t)/2,-.1,c-a,t-low,.2,wall);
     if(!n)for(let v=Math.max(low,base);v<t;v+=.2)B((a+c)/2,v,.006,c-a,.014,.016,'#979998');
    }
    if(door===null)panel(0,L);
    else{
     panel(0,door-.64);panel(door+.64,L);panel(door-.64,door+.64,floor+2.34);
     for(const s of [-1,1])B(door+s*.64,floor+1.17,-.28,.09,2.34,.56,trim);
     B(door,floor+2.32,-.26,1.3,.09,.56,trim);
     B(door-.49,floor+1.16,-.56,.31,2.32,.06,'#332c26');
     B(door-.49,floor+1.14,-.49,.29,2.28,.09,n===1?'#653732':'#ede5d5');
     B(door-.49,floor+1.37,-.43,.25,1.1,.04,'#485457');
     const steps=corner&&!k?9:5;
     B(door,floor-.09,.57,2.43,.18,1.57,timber);
     for(let q=0;q<steps;q++){
      const d=1.5+q*.3,g=grade(door,d),top=floor+(g-floor)*q/steps;
      B(door,(top+g)/2-.06,d,2.25,top-g+.12,.31,timber);
      for(const s of [-1,1]){
       B(door+s*1.17,top+.43,d,.067,.88,.067,timber);
       B(door+s*1.17,top+.88,d,.096,.08,.34,timber);
      }
     }
     for(const s of [-1,1]){
      const u=door+s*1.17;
      B(u,floor+.46,.68,.11,.92,1.32,timber);
      if(!corner||k){
       B(u,floor+1.39,1.18,.17,2.78,.17,trim);
       B(u,floor+.42,1.18,.36,.84,.36,wall);
      }
     }
     if(!corner||k){
      B(door,floor+2.78,.75,2.95,.24,1.76,timber);
      B(door,floor+2.95,.75,3.1,.12,1.86,roof);
     }
    }
    B(L/2,t-.14,0,L+.24,.21,.52,wall);
    B(L/2,t,.03,L+.55,.13,.74,trim);
    function windowBay(u,y,w,d=0){
     B(u,y,d+.04,w+.16,1.79,.12,trim);
     B(u,y,d+.12,w,1.61,.05,'#455765');
     B(u,y+.37,d+.154,w,.78,.025,'#82949c');
     B(u,y,d+.19,w,.064,.055,trim);
     if(corner||w>1.34)B(u,y,d+.19,.052,1.62,.055,trim);
     B(u,y-.88,d+.13,w+.29,.09,.29,trim);
    }
    if(!k&&!corner){
     windowBay(L*.23,t-1.69,1.19);windowBay(L*.68,t-1.69,1.23);
     if(!n){
      B(L*.69,floor+1.39,.25,3.86,3.01,.55,wall);
      for(const s of [-1,0,1])windowBay(L*.69+s*1.24,floor+1.45,s?.8:1.2,.55);
     }else windowBay(L*.72,floor+1.42,1.9);
    }else{
     const count=Math.floor(L/2.55);
     for(let l=0;l<count;l++){
      const u=L*(l+.5)/count;
      windowBay(u,t-1.56,1.13);
      if(door===null||Math.abs(u-door)>1.93)windowBay(u,t-4.63,1.16);
     }
    }
   });
   const {p,band:B}=faces[0],W=edges[0].L,D=edges.at(-1).L;
   const a=p(-.32,t, .32),c=p(W+.32,t,.32),d=p(W+.32,t,-D-.32),e=p(-.32,t,-D-.32);
   const rise=corner?1.85:1.64,m=Math.min(W,D)*.46;
   const r=p(W/2,t+rise,-m),s=p(W/2,t+rise,-D+m);
   tri(a,r,c,roof);tri(c,s,d,roof);tri(c,r,s,roof);
   tri(d,s,e,roof);tri(e,r,a,roof);tri(e,s,r,roof);
   if(corner){
    // Close the stepped west wing to its surveyed perimeter.
    const hub=faces[2].p(edges[2].L/2,t+.1,-4.6);
    const outline=points.slice(2,10).map(([x,z])=>[x,t,z]);
    outline.forEach((v,k)=>tri(hub,outline[(k+1)%outline.length],v,roof));
   }
   const dormer=corner?faces[11].band:B,mid=(corner?D:W)/2;
   dormer(mid,t+.76,-1.7,2.09,1.51,1.54,wall);
   dormer(mid,t+1.51,-1.7,2.49,.15,1.91,roof);
   dormer(mid,t+1.03,-.91,1.52,.58,.09,trim);
   for(const q of [-1,0,1])dormer(mid+q*.47,t+1.04,-.85,.4,.46,.04,'#38434b');
   if(!n){
    const g=u=>{const [x,,z]=p(u,0,2.46);return ground(x,z)};
    for(let q=0;q<=28;q++){
     const u=W-4.25+q*.15,w=q%14?.032:.11;
     B(u,g(u)+.6,2.46,w,1.24,w,timber);
    }
    for(const y of [.15,1.16])B(W-2.15,g(W-2.15)+y,2.46,4.26,.07,.07,timber);
   }
   for(let j=0;j<6;j++){
    const u=W*(corner?.13:.53)+j*.53,[x,,z]=p(u,0,1.24),g=ground(x,z);
    B(u,g-.015,1.24,.55,.09,2.38,n?'#78804b':'#66513a');
    for(let l=0;l<24;l++){
     const v=l*2.4,f=u+.39*Math.sin(v),o=1.24+.48*Math.cos(v);
     tri(p(f-.18,g,o),p(f+.16,g,o+.13),p(u+.25*Math.sin(v),g+.49+.23*Math.sin(l),1.24+.27*Math.cos(v)),['#506331','#75853d','#899654'][l%3]);
    }
   }
  }
  replaceDefault(cell,h,{id:'haste-ellsworth-'+id,height,draw,blockedAt});
 });
}
