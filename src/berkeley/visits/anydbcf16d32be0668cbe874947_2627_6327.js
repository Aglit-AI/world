// OSM ways (contributors, ODbL), Esri World Imagery, 37.86505 -122.2614.
// Dwight Way front: April 2025 Street View, 37.8647473,-122.261318.
// Side and rear openings, recess depths, rear height and species inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [669459343,[[3046,2258],[3049,2281],[3031,2283],[3028,2261]]],
 [669459350,[[3100,2356],[3071,2361],[3061,2299],[3078,2296],[3080,2308],[3092,2306]]]
];

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [way,pins] of sites){
  const apt=way===669459350;
  const points=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pins.length)continue;
   const r=points.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(x-a,z-b)<.88));
   if(r.every(Boolean)&&new Set(r).size===r.length)hits.push({cell,h,r});
  }
  if(hits.length!==1)continue;
  const {cell,h,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const edges=r.map(([x,z],k)=>{
   const [a,b]=r[(k+1)%r.length],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  const width=edges[0].l,mid=width*.5;
  function blockedAt(x,z){
   return edges.some(({x:a,z:b,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.1||u>l+.1)return false;
    if(k)return Math.abs(d)<.15;
    const dist=Math.abs(u-mid);
    return Math.abs(d)<.15&&dist>.92||d<0&&d>-.96&&Math.abs(dist-.92)<.09||
     Math.abs(d+.91)<.08&&dist>=.49&&dist<.91||apt&&Math.abs(d-2.48)<.09&&dist>1.02;
   });
  }
  function draw(b,kit){
   const {tri,quad,ground,glassSheet}=kit,y=b.base,t=b.eave;
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {band,p}=face(edges[0]);
   const wall=apt?'#b6ad9c':'#b4aaa0',trim='#ede7da',red='#773232';
   // Slabs follow the notch, with separate floor and soffit faces.
   const facets=apt?[[0,1,4],[0,4,5],[1,2,4],[2,3,4]]:[[0,1,2],[0,2,3]];
   for(const level of apt?[y,y+3.18,t]:[y,t]){
    const at=(i,h)=>[r[i][0],h,r[i][1]];
    for(const [i,j,l] of facets){
     tri(at(i,level),at(l,level),at(j,level),'#a48c74');
     tri(at(i,level-.12),at(j,level-.12),at(l,level-.12),'#ddd5c6');
    }
    for(let i=0;i<r.length;i++){
     const j=(i+1)%r.length;
     quad(at(i,level),at(j,level),at(j,level-.12),at(i,level-.12),wall);
    }
   }
   edges.forEach((edge,k)=>{
    const {band:B,p:P}=face(edge),L=edge.l;
    const low=Math.min(y,ground(edge.x,edge.z),ground(...r[(k+1)%r.length]))-.24;
    function strip(a,c,bottom,top){
     if(c>a&&top>bottom)B((a+c)/2,(bottom+top)/2,-.09,c-a,top-bottom,.18,wall);
    }
    // April 2025 Dwight panorama. Other elevations and reveal depths inferred.
    for(let f=0;f<(apt?2:1);f++){
     const base=y+f*3.18,top=apt&&!f?y+3.18:t;
     const bottom=f?base:low,holes=[];
     if(!k&&!f)holes.push([mid,1.84,0,true]);
     if(!k&&apt){
      for(const sign of [-1,1]){
       holes.push([mid+sign*L*.27,f?2.35:2.54,f?3:2]);
       if(f)holes.push([mid+sign*.63,.87,1]);
      }
     }else{
      const n=Math.max(1,Math.round(L/2.85));
      for(let m=0;m<n;m++){
       const u=L*(m+.5)/n;
       if(k||Math.abs(u-mid)>1.83)holes.push([u,1.46,2]);
      }
     }
     let last=0;
     for(const [u,w,cols,door] of holes.sort((a,b)=>a[0]-b[0])){
      const a=u-w/2,c=u+w/2;
      strip(last,a,bottom,top);last=c;
      const tall=apt&&!k&&!f,sill=base+(tall?.54:.85),head=base+(tall?2.63:2.39);
      if(door){
       strip(a,c,y+2.44,top);
       for(const sign of [-1,1]){
        B(mid+sign*.92,y+1.22,-.5,.13,2.44,1,trim);
        glassSheet(P(mid+sign*.49,y+.04,-.91),P(mid+sign*.86,y+.04,-.91),2.22);
        B(mid+sign*.49,y+1.13,-.88,.07,2.26,.08,red);
       }
       B(mid,y+2.42,-.48,1.84,.13,.98,trim);
       B(mid,y+2.3,-.92,1.84,.24,.1,red);
       continue;
      }
      strip(a,c,bottom,sill);strip(a,c,head,top);
      glassSheet(P(a,sill,-.094),P(c,sill,-.094),head-sill);
      for(let m=0;m<=cols;m++)B(a+w*m/cols,(sill+head)/2,-.04,.074,head-sill,.16,trim);
      for(const v of [sill,head])B(u,v,-.02,w+.13,.078,.22,trim);
      if(!k&&apt&&f)for(let m=1;m<4;m++)B(u,sill+(head-sill)*m/4,-.07,w,.026,.036,trim);
     }
     strip(last,L,bottom,top);
    }
    B(L/2,t-.11,0,L+.22,.22,.34,trim);
    B(L/2,t+.025,.12,L+.27,.12,.14,apt?red:'#45474a');
   });
   if(apt){
    // Curved projecting hood around the open entry and shallow stucco
    // segmental heads above the ground-floor paired casements.
    function hood(u,w,spring,rise,depth,color){
     const point=(j,v,d)=>p(u+w*Math.cos(j*Math.PI/18),spring+rise*Math.sin(j*Math.PI/18)+v,d);
     for(let j=0;j<18;j++){
      const span=(a,d,b,z,tint)=>quad(point(j,a,d),point(j+1,a,d),point(j+1,b,z),point(j,b,z),tint);
      span(0,depth,.13,depth,color);
      span(.13,depth,.13,-.01,color);
      span(0,-.01,0,depth,'#654944');
      if(depth<.3)quad(point(j,0,.015),point(j+1,0,.015),
       point(j+1,-rise*Math.sin((j+1)*Math.PI/18),.015),point(j,-rise*Math.sin(j*Math.PI/18),.015),'#928c80');
     }
    }
    hood(mid,1.42,y+2.42,.59,1.05,red);
    for(const sign of [-1,1]){
     const u=mid+sign*width*.27;
     hood(u,1.31,y+2.67,.43,.105,'#887e70');
     band(mid+sign*1.4,y+2.42,.52,.34,.13,1.13,red);
     // Curtains hang inside the outer edges, leaving the centre unobstructed.
     for(const side of [-1,1])for(let j=0;j<6;j++)
      band(u+side*(1.18-j*.055),y+1.565,-.36-.045*(j%2),.062,2,.025,'#e0dcd4');
    }
   }
   // Hip planes run into a lower rear wing at the apartment notch.
   const corners=r.map(([x,z])=>[x,t+.07,z]);
   const depth=edges[1].l,rise=apt?1.85:1.08;
   const A=p(mid,t+rise,-mid*.83),B=p(mid,t+rise,-depth+mid*.83);
   const [a,c,d,e,f,g]=corners;
   tri(a,A,c,'#77716d');
   quad(c,A,B,d,'#686461');
   tri(d,B,e,'#827b75');
   if(apt){
    tri(e,B,f,'#79736e');
    const C=p(width*.23,t+1.02,-depth+width*.68);
    tri(f,B,C,'#67635f');tri(f,C,g,'#827c76');
    tri(g,C,a,'#726e6c');tri(a,C,A,'#736f6d');tri(A,C,B,'#706d69');
   }else quad(e,B,A,a,'#635f5c');
   if(!apt)return;
   // Brick walk follows the local grade. Keep the east driveway clear.
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   for(let n=0;n<14;n++){
    const d=.14+n*.28;
    band(mid,grade(mid,d)-.01,d,1.85,.07,.278,n%3?'#aa7765':'#a26f5c');
    for(const s of [-1,1]){
     const u=mid+s*3.42;
     band(u,grade(u,d)-.025,d,4.91,.075,.284,s>0?'#88804f':'#676b40');
    }
   }
   for(const s of [-1,1]){
    const run=mid-1.22,iron='#736e5f';
    for(let n=0;n<=32;n++){
     const u=mid+s*(1.04+run*n/32),g=grade(u,2.48);
     const post=n%8===0?.065:.028;
     band(u,g+.72,2.48,post,1.44,post,iron);
     if(n%8===0)band(u,g+1.46,2.48,.09,.07,.09,iron);
     if(n<32)for(const v of [.22,1.28])
      band(u+s*run/64,g+v,2.48,run/32+.01,.04,.046,iron);
    }
    // Clipped hedges along the pavement, broken at the footpath.
    for(let n=0;n<24;n++){
     const u=mid+s*(1.12+run*(n+.5)/24),g=grade(u,3.24),h=1.04+.036*Math.cos(n*2);
     band(u,g+h*.46,3.24,run/24+.016,h*.94,.84,'#52632c');
     for(let j=0;j<18;j++){
      const a=j*2.4+n,d=3.24+.438*Math.sin(a),x=u+.12*Math.cos(a);
      const v=g+h*(.6+.37*Math.cos(j*1.82+n));
      tri(p(x-.105,v-.14,d),p(x+.095,v-.08,d+.04),p(x,v+.12,d+.065),
       ['#596c2a','#637933','#465925'][j%3]);
      if(j%3===0)band(x,g+h-.04,3.24+.31*Math.sin(a),.18,.14,.23,j%2?'#77853b':'#697c32');
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'dwight-'+way,height:apt?6.38:3.46,draw,blockedAt});
 }
}
