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
    const {glassSheet}=kit, holes=[];
    // Split both faces and every siding course at the actual reveal.
    function panel(a,c,low=base-1.3){
     const cuts=[a,c];
     for(const h of holes)for(const x of [h.left,h.right])if(x>a&&x<c)cuts.push(x);
     cuts.sort((u,v)=>u-v);
     for(let i=1;i<cuts.length;i++){
      const left=cuts[i-1],right=cuts[i],mid=(left+right)/2;
      if(right-left<.001)continue;
      let y=low;
      function fill(top){
       if(top<=y)return;
       B(mid,(y+top)/2,-.1,right-left,top-y,.2,wall);
       if(!n)for(let v=base;v<top-.01;v+=.2)if(v>y+.01)B(mid,v,.006,right-left,.014,.016,'#979998');
      }
      for(const h of holes.filter(h=>mid>h.left&&mid<h.right).sort((a,b)=>a.sill-b.sill)){
       fill(h.sill);
       y=Math.max(y,h.head);
      }
      fill(t);
     }
    }
    if(door!==null){
     for(const s of [-1,1])B(door+s*.64,floor+1.17,-.28,.09,2.34,.56,trim);
     B(door,floor+2.32,-.26,1.3,.09,.56,trim);
     for(const side of [-1,1]){B(door-.49+side*.125,floor+1.14,-.49,.04,2.28,.09,trim);B(door-.49,floor+1.37+side*.58,-.49,.22,.06,.09,trim)} glassSheet(p(door-.595,floor+.82,-.49),p(door-.385,floor+.82,-.49),1.1); B(door-.49,floor+.41,-.49,.22,.82,.09,timber); B(door-.49,floor+2.10,-.49,.22,.36,.09,timber);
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
     const left=u-w/2,right=u+w/2,sill=y-.805,head=y+.805;
     holes.push({left,right,sill,head});
     glassSheet(p(left,sill,d-.095),p(right,sill,d-.095),head-sill);
     for(const s of [-1,1]){
      B(u+s*(w/2+.04),y,d-.065,.08,1.77,.26,trim);
      B(u,y+s*.85,d-.065,w,.09,.26,trim);
     }
     B(u,y,d-.036,w,.047,.055,trim);
     if(corner||w>1.34)B(u,y,d-.036,.044,1.61,.055,trim);
     B(u,y-.88,d+.06,w+.19,.09,.29,trim);
     if(d>0){
      for(const s of [-1,1]){
       B(u+s*(w/2+.045),y,d/2-.1,.09,1.61,d+.2,wall);
       B(u,y+s*.86,d/2-.1,w+.16,.11,d+.2,wall);
      }
     }
    }
    if(!k&&!corner){
     windowBay(L*.23,t-1.69,1.19);windowBay(L*.68,t-1.69,1.23);
     if(!n){
      for(const s of [-1,0,1])windowBay(L*.69+s*1.24,floor+1.45,s?.8:1.2,.55);
     }else windowBay(L*.72,floor+1.42,1.9);
    }else{
     const count=Math.floor(L/2.55);
     for(let l=0;l<count;l++){
      const u=L*(l+.5)/count;
      const bay=corner&&k===0&&l===2;
      if(bay){
       // Inferred projection and spacing from the Haste Street photo.
       for(const y of [t-1.56,t-4.63]){
        for(const side of [-1,1])windowBay(u+side*.555,y,.94,.62);
       }
       B(u,t-3.095,.28,2.22,1.36,.68,wall);
       B(u,t-.36,.28,2.22,.69,.68,wall);
       B(u,t-.05,.34,2.42,.15,.88,trim);
       B(u,t-5.64,.28,2.22,.28,.68,trim);
       continue;
      }
      windowBay(u,t-1.56,1.13);
      if(door===null||Math.abs(u-door)>1.93)windowBay(u,t-4.63,1.16);
     }
    }
    if(door===null)panel(0,L);
    else{
     panel(0,door-.64);panel(door+.64,L);
     panel(door-.64,door+.64,floor+2.34);
    }
   });
   // Follow the concave return instead of spanning the yard.
   const tiles=corner?[[0,1,10],[0,10,11],[1,2,10],[2,9,10],[2,3,9],[3,4,9],[4,8,9],[4,5,8],[5,6,8],[6,7,8]]:[[0,1,2],[0,2,3]];
   for(const [i,j,k] of tiles){
    for(const y of [base+(corner?1.59:.87),t-3.17,t-.28]){
     const pt=q=>[points[q][0],y,points[q][1]];
     tri(pt(i),pt(k),pt(j),'#ad9377');
     tri(pt(i),pt(j),pt(k),'#e4d9c6');
    }
   }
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
   const dp=faces[corner?11:0].p;
   for(const s of [-1,1]){
    dormer(mid+s*.97,t+.76,-1.7,.15,1.51,1.54,wall);
    dormer(mid+s*.84,t+1.04,-.95,.19,.59,.14,trim);
   }
   dormer(mid,t+.39,-.95,1.8,.78,.14,wall);
   dormer(mid,t+1.37,-.95,1.8,.2,.14,trim);
   dormer(mid,t+1.51,-1.7,2.49,.15,1.91,roof);
   kit.glassSheet(dp(mid-.75,t+.78,-.99),dp(mid+.75,t+.78,-.99),.49);
   for(const q of [-1,1])dormer(mid+q*.24,t+1.025,-.91,.055,.49,.07,trim);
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
