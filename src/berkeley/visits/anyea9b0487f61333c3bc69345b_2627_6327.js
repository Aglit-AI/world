// Dwight Way, May 2025 street panorama and Esri aerial. Heights, side windows,
// roof backs and yard depths inferred. Rear 515324730 remains stock.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

// Front edge starts at the southeast corner. OSM coordinates in tenths of microdegrees.
const sites=[
 [515324729,[[5133,207],[4943,1494],[6261,1769],[6451,562]]],
 [515324731,[[5263,1952],[5093,3088],[6586,3446],[6690,2752],[6841,2788],[6959,2001],[6543,1901],[6491,2247]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [id,coords] of sites){
  const pins=coords.map(([a,b])=>frame.position(37.864+a/1e7,-122.264-b/1e7));
  const near=([x,z],[a,c])=>Math.hypot(x-a,z-c)<.95;
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   const ring=h.rim?.[0];
   if(h.rim?.length===1&&ring.length&&pins.every(p=>ring.some(q=>near(p,q)))&&ring.every(p=>pins.some(q=>near(p,q))))hits.push({cell,h});
  }
  if(hits.length!==1)continue;
  const {cell,h}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const ring=pins.map(p=>h.rim[0].find(q=>near(p,q)));
  if(new Set(ring).size!==pins.length)continue;
  const walls=ring.map(([x,z],k)=>{
   const [a,c]=ring[(k+1)%ring.length],l=Math.hypot(a-x,c-z);
   return {x,z,l,dx:(a-x)/l,dz:(c-z)/l};
  });
  const old=id===515324731,m=walls[0].l/2,height=old?7.65:6.55;
  function blockedAt(x,z){
   return walls.some((w,k)=>{
    const u=(x-w.x)*w.dx+(z-w.z)*w.dz,d=(x-w.x)*w.dz-(z-w.z)*w.dx;
    if(u<-.12||u>w.l+.12)return false;
    if(k)return Math.abs(d)<.16;
    const r=Math.abs(u-m);
    return r>.96&&Math.abs(d)<.16||Math.abs(r-1)<.11&&d>-.85&&d<1.8;
   });
  }
  function draw(b,kit){
   const {ground,tri,box,glassSheet}=kit,E=b.eave;
   const trim='#eee3cb',sand=old?'#d4b48c':'#cfaf94',slate='#35423f',iron='#382e2c',red='#963f39';
   const face=w=>surface(w.x,w.z,w.dx,w.dz,kit);
   const {p,band}=face(walls[0]),[cx,,cz]=p(m,0,0),g=ground(cx,cz);
   const bar=(u,y,d,w,h,t,c)=>band(m+u,g+y,d,w,h,t,c);
   // Each opening defines the wall void, inset glass and casing together.
   walls.forEach((w,k)=>{
    const {band:f,p:at}=face(w),low=Math.min(b.base,ground(w.x,w.z),g)-.55;
    const holes=[];
    function pane(u,y,width,height){
     const a=u-width/2,r=u+width/2,sill=y-height/2,head=y+height/2;
     holes.push({a,r,sill,head});
     glassSheet(at(a,sill,-.115),at(r,sill,-.115),height);
     for(const x of [a,r])f(x,y,-.05,.055,height+.09,.17,trim);
     for(const v of [sill,head])f(u,v,-.05,width+.09,.055,.17,trim);
     f(u,sill-.045,.05,width+.14,.075,.18,trim);
     const broad=!k&&!old&&width>1.4;
     f(u,y+(broad ? .30 : .04)*height,-.08,width,.043,.05,trim);
     // May 2025: gathered pale curtains on the apartment frontage.
     // The unobserved interiors stay empty and the central glass stays clear.
     if(!k&&!old){
      const folds=broad?5:3;
      for(const sign of [-1,1])for(let j=0;j<folds;j++){
       const x=u+sign*(width/2-.038-j*.071);
       f(x,y,-.34-.035*(j%2),.074,height-.06,.035,j%2?'#c9beac':'#e5dacc');
      }
     }
     if(width>1.4)for(const sign of [-1,1])f(u+sign*width/6,y,-.08,.042,height,.05,trim);
    }
    if(k){
     for(let u=2;u<w.l-1.3;u+=3.3)for(const y of [E-1.48,E-4.55])pane(u,y,1.08,1.52);
    }else{
     holes.push({a:m-1,r:m+1,sill:low,head:g+(old?4.55:3.38)});
     if(old){
      for(const u of [1.98,3.03,-m+1.2]){
       pane(m+u,g+3.25,1,1.95);pane(m+u,g+6.35,.92,1.7);
       pane(m+u,g+.68,.76,.75);
      }
      pane(m-.94,g+6.17,.68,1.02);
     }else for(const sign of [-1,1]){
      for(const y of [2.06,5.08])pane(m+sign*(m-1.31),g+y,1.91,1.6);
      pane(m+sign*1.27,g+5.38,1.07,1);
     }
    }
    const levels=[...new Set([low,E,...holes.flatMap(h=>[h.sill,h.head])])].sort((a,b)=>a-b);
    for(let i=1;i<levels.length;i++){
     const bottom=levels[i-1],top=levels[i],mid=(bottom+top)/2;
     if(mid<low||mid>E)continue;
     let start=0;
     function fill(end){
      if(end>start+.001)f((start+end)/2,mid,-.1,end-start,top-bottom,.2,sand);
     }
     for(const h of holes.filter(h=>h.sill<mid&&h.head>mid).sort((a,b)=>a.a-b.a)){
      fill(h.a);start=Math.max(start,h.r);
     }
     fill(w.l);
    }
    f(w.l/2,E-.06,0,w.l+.16,.17,.39,old?trim:'#66564b');
   });
   // Cap the main rectangle and the narrower rear extension separately.
   const top=ring.map(([x,z])=>[x,E,z]);
   function cap(a,c,d){
    tri(top[a],top[d],top[c],old?slate:'#877563');
    const underside=i=>[ring[i][0],E-.055,ring[i][1]];
    tri(underside(a),underside(c),underside(d),'#e6d9c7');
    // Inferred floor levels, leaving the envelope clear for future rooms.
    for(const y of old?[g,g+1.55,g+4.66]:[g+.86,g+3.54]){
     const floor=i=>[ring[i][0],y,ring[i][1]];
     tri(floor(a),floor(d),floor(c),'#a68a70');
     const below=i=>[ring[i][0],y-.07,ring[i][1]];
     tri(below(a),below(c),below(d),'#e9ddcb');
    }
   }
   cap(0,1,2);
   if(old){
    cap(0,2,7);cap(2,3,7);cap(3,4,5);cap(3,5,6);cap(3,6,7);
    const point=(u,y,d)=>p(m+u,E+y,d);
    const A=point(-m,0,0),B=point(m,0,0),C=point(m,0,-15),D=point(-m,0,-15);
    const R=point(0,2.35,-4),S=point(0,2.35,-11);
    for(const t of [[A,R,B],[B,R,S],[B,S,C],[C,S,D],[D,S,R],[D,R,A]])tri(...t,slate);
    const L=point(.1,0,.24),H=point(2.6,2.65,.24),J=point(m+.2,0,.24),K=point(2.6,2.65,-4);
    tri(L,H,J,sand);tri(L,K,H,slate);tri(J,H,K,slate);
    // Rake boards follow the two roof planes. Return the fascia over the porch.
    for(const foot of [.1,m+.2]){
     const a=point(foot,-.08,.31),c=point(2.6,2.57,.31);
     const r=point(foot,.12,.31),t=point(2.6,2.77,.31);
     tri(a,c,r,trim);tri(c,t,r,trim);tri(r,c,a,trim);tri(r,t,c,trim);
    }
    const tip=point(-m+1.12,2.9,-1.12);
    band(1.12,E+.48,-1.12,2.24,.96,2.24,sand);
    const corners=[[-.16,.16],[2.4,.16],[2.4,-2.4],[-.16,-2.4]].map(([u,d])=>p(u,E+.96,d));
    corners.forEach((v,k)=>tri(v,tip,corners[(k+1)%4],slate));
    bar(0,4.74,.44,2*m-.18,.15,1.25,trim);
    for(let i=0;i<6;i++)bar(0,4.86+i*.085,.91-i*.16,2*m-.16-i*.19,.115,.22,i%2?slate:'#414d47');
    // Raised porch, square posts and a recessed transom.
    for(const s of [-1,1]){
     bar(s*1.16,3.06,.53,.19,3.21,.22,sand);
     bar(s*1.16,4.50,.53,.32,.23,.34,trim);
     bar(s*1.16,1.48,.53,.37,.36,.38,trim);
    }
    glassSheet(p(m-.865,g+3.73,-.72),p(m+.865,g+3.73,-.72),.34);
    bar(0,4.3,-.78,2,.46,.17,sand);
    bar(0,3.7,-.65,1.85,.075,.11,trim);
   }else{
    cap(0,2,3);
    for(const s of [-1,1]){
     const u=s*(m-2.57);
     bar(u,3.24,.06,.095,6.45,.14,'#ad8e72');
     bar(s*(m-1.31),3.56,.035,2.48,.09,.12,'#b59177');
    }
   }
   const rise=old?1.55:.86,n=old?9:5;
   const doorTop=old?3.7:3.38;
   bar(0,(rise+doorTop)/2,-.88,2,doorTop-rise,.16,iron);
   for(const s of [-1,1]){
    bar(s,rise+1.25,-.4,.12,2.6,.9,sand);
    bar(s*.91,rise+1.05,-.72,.14,2.1,.12,trim);
    bar(s*.5,rise+1,-.75,.72,1.93,.08,s===1?'#dbcbb6':'#632f29');
   }
   if(!old)bar(0,rise+2.48,.32,2.85,.17,1.15,trim);
   for(const s of [-1,1]){
    const rail=(d,h)=>p(m+s,g+rise+.84-(d-.44)*rise/(n*.295)+h,d);
    const a=rail(.27,0),b=rail(.27,.075),c=rail(.44+(n-1)*.295,0),e=rail(.44+(n-1)*.295,.075);
    tri(a,b,c,iron);tri(b,e,c,iron);tri(c,b,a,iron);tri(c,e,b,iron);
   }
   bar(0,rise/2,-.25,2.05,rise,1.15,red);
   for(let k=0;k<n;k++){
    const y=rise*(1-k/n),d=.44+k*.295;
    bar(0,y/2,d,2,y,.31,red);
    bar(0,y-.015,d+.146,2.02,.045,.05,old?'#b16a52':'#cf8372');
    for(const s of [-1,1]){
     bar(s,y+.4,d,.045,.86,.045,iron);
     bar(s,y+.84,d,.065,.085,.07,iron);
    }
   }
   const end=old?5.75:4.15;
   function yard(u,d,w,t,y,h,c){
    const [x,,z]=p(m+u,0,d);
    box(x,ground(x,z)+y,z,w,h,t,-Math.atan2(walls[0].dz,walls[0].dx),c);
   }
   for(let d=.25;d<end;d+=.5){
    yard(0,d,1.62,.51,.025,.05,old?'#c8b99f':'#ab6962');
    for(const s of [-1,1])yard(s*(m+.84)/2,d,m-.86,.51,.01,.04,old?'#748443':'#775538');
   }
   // Faceted foliage with lighter upper growth, clipped hedges and clusters of roses.
   function foliage(u,d,y,r,h,light,dark){
    const [x,,z]=p(m+u,0,d),v=ground(x,z)+y;
    const edge=(i,t)=>[x+r*t*Math.cos(i*Math.PI/4),v+(t===1?0:h*.68),z+r*t*Math.sin(i*Math.PI/4)];
    for(let i=0;i<8;i++){
     const a=edge(i,1),b=edge(i+1,1),c=edge(i,.78),e=edge(i+1,.78);
     tri(a,c,b,dark);tri(b,c,e,i%3?dark:light);
     tri(c,[x,v+h,z],e,light);tri(b,[x,v-h,z],a,dark);
    }
   }
   for(const s of [-1,1])for(let k=0;k<5;k++){
    const u=s*(1.48+k*.68),d=old?end-1.3-k*.52:end-.68;
    if(old&&k>1){
     foliage(u,d,.29,.3,.29,'#74813f','#455728');
     continue;
    }
    foliage(u,d,.46,.58,.5,'#657c34','#34471c');
    foliage(u+.19,d+.12,.68,.37,.31,'#78863e','#4b6225');
    if(!old&&s<0)for(let a=0;a<4;a++)
     foliage(u+.26*Math.sin(a*4),d+.27*Math.cos(a*4),.9+.17*Math.sin(k+a),.11,.1,'#cf4943','#9a2830');
   }
   if(!old){
    yard(3.68,1.48,.14,.14,.53,1.05,'#62432b');
    foliage(3.68,1.48,1.24,.95,.69,'#6e8338','#3c5328');
   }
  }
  replaceDefault(cell,h,{id:'dwight-'+id,height,draw,blockedAt});
 }
}
