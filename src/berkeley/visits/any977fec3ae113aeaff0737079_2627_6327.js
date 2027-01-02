// Derby St. OSM contributors, Google satellite and July 2009 panorama.
// 2210 obscured: facade, bay rhythm and entry inferred. Heights, rear walls
// and planting species estimated for both. No commercial uses assumed.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const plots=[
 [819914627,[[2562,3361],[2583,3357],[2589,3393],[2569,3397]]],
 [819914628,[[2585,3359],[2604,3356],[2610,3395],[2591,3398]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 plots.forEach(([way,pins],east)=>{
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const ring=pins.map(([u,v])=>h.rim[0].find(([x,z])=>
    Math.hypot(x-(i-frame.ox+u/4096)*frame.span,z-(j-frame.oz+v/4096)*frame.span)<.86));
   if(ring.every(Boolean)&&new Set(ring).size===4)hits.push({cell,h,ring});
  }
  if(hits.length!==1)return;
  const {cell,h,ring}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const edges=ring.map(([x,z],k)=>{
   const [a,b]=ring[(k+1)%4],l=Math.hypot(a-x,b-z);
   return {x,z,l,c:(a-x)/l,s:(b-z)/l};
  });
  const w=edges[0].l,door=w*(east?.77:.49),height=east?5.9:4.3;
  function blockedAt(x,z){
   return edges.some(({x:a,z:b,l,c,s},k)=>{
    const u=(x-a)*c+(z-b)*s,d=(x-a)*s-(z-b)*c;
    if(u<-.1||u>l+.1)return false;
    const off=Math.abs(u-door);
    return Math.abs(d)<.13&&(k!==0||off>.68)||
     k===0&&((d<0&&d>-.94&&Math.abs(off-.68)<.08)||
      (d>0&&d<2.5&&Math.abs(off-1)<.08));
   });
  }
  function draw(b,kit){
   const {tri,ground}=kit,y=b.base,t=b.eave;
   const wall=east?'#b6a58c':'#818c93',trim='#eee9db';
   const face=({x,z,c,s})=>surface(x,z,c,s,kit);
   const {band:B,p}=face(edges[0]);
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   const {glassSheet}=kit;
   // One rectangle drives the reveal, sheet and perimeter trim.
   function pane({band:F,p:point},u,sill,width,high,d=0){
    const half=width/2,mid=sill+high/2;
    glassSheet(point(u-half,sill,d-.085),point(u+half,sill,d-.085),high);
    for(const side of [-1,1]){
     F(u+side*(half+.034),mid,d-.058,.068,high+.14,.25,trim);
     F(u,mid+side*(high/2+.035),d-.058,width,.07,.25,trim);
    }
    F(u,mid+.16*high,d-.052,width,.04,.05,trim);
    F(u,mid,d-.052,.038,high,.05,trim);
    F(u,sill-.055,d+.065,width+.24,.08,.19,trim);
   }
   edges.forEach((e,k)=>{
    const side=face(e),F=side.band;
    function panel(a,r,lo,hi){
     if(r-a<.001||hi-lo<.001)return;
     F((a+r)/2,(hi+lo)/2,-.09,r-a,hi-lo,.18,wall);
     for(let v=y-.67;v<hi-.008;v+=.23)
      if(v>lo+.008)F((a+r)/2,v,.002,r-a,.014,.012,east?'#998970':'#69757d');
    }
    const count=k%2?6:4;
    const cuts=[];
    if(!k)cuts.push([door-.68,door+.68,y-.85,y+3.1]);
    for(let n=0;n<count;n++)for(let level=0;level<=east;level++){
     const u=e.l*(n+.5)/count,sill=y+(east?1.155:1.575)+level*2.65;
     if(!k&&!level&&Math.abs(u-door)<1.32)continue;
     cuts.push([u-.535,u+.535,sill,sill+1.35]);
     pane(side,u,sill,1.07,1.35);
    }
    const xs=[0,e.l,...cuts.flatMap(c=>c.slice(0,2))].sort((a,b)=>a-b);
    for(let n=1;n<xs.length;n++){
     const a=xs[n-1],r=xs[n];
     let lo=y-.85;
     for(const [left,right,sill,head] of cuts){
      if(left>=r||right<=a)continue;
      panel(a,r,lo,sill);
      lo=head;
     }
     panel(a,r,lo,t);
    }
    F(e.l/2,t,.05,e.l+.2,.2,.24,trim);
   });
   // Follow the four measured corners without filling the room volume.
   for(const v of [y,t,...(east?[y+3.15]:[])]){
    const slab=ring.map(([x,z])=>[x,v,z]);
    for(const [a,c,d] of [[0,2,1],[0,3,2]]){
     if(v!==t)tri(slab[a],slab[c],slab[d],'#94775d');
     if(v!==y)tri(slab[d],slab[c],slab[a],'#e5dccb');
    }
   }
   const peak=east?1.55:2.16,roof=east?'#756e65':'#96989d';
   const corners=ring.map(([x,z])=>[x,t,z]);
   const mid=(k,f)=>face(edges[k]).p(edges[k].l/2,t+peak,-f);
   const a=mid(0,east?1:3),r=mid(2,2);
   for(const [i,j,q] of [[0,1,a],[1,2,a],[2,3,r],[3,0,r]])tri(corners[i],q,corners[j],roof);
   tri(corners[1],a,r,roof);tri(corners[3],r,a,'#64666a');
   if(!east){
    B(door,t+1.36,-1.13,2.82,.14,2.3,roof);
    B(door,t+.185,-.3,2.53,.37,.18,wall);
    B(door,t+1.23,-.3,2.53,.12,.18,wall);
    for(const s of [-1,1]){
     B(door+s*1.155,t+.645,-1.22,.22,1.29,2.02,wall);
     B(door+s*.37,t+.77,-.3,.13,.8,.18,trim);
    }
    for(const offset of [-.74,0,.74])pane(face(edges[0]),door+offset,t+.37,.61,.8,-.21);
   }
   const landing=y+(east?.53:.95);
   B(door,landing-.08,.1,2.08,.16,2.1,'#777778');
   for(const s of [-1,1]){
    B(door+s*.68,landing+1,-.44,.12,2.2,.92,trim);
    B(door+s*1,landing+1.13,.95,.14,2.26,.14,trim);
   }
   B(door-.55,landing+1,-.9,.24,2,.09,'#924731');
   B(door,landing+2.18,.46,3.3,.17,2.2,trim);
   const g=landing+2.27;
   // July 2009: west porch peak overlaps the dormer.
   const porchPeak=g+(east?1.18:1.76);
   tri(p(door-1.67,g,1.6),p(door,porchPeak-.08,1.6),p(door+1.67,g,1.6),wall);
   for(const s of [-1,1]){
    const u=door+s*1.75;
    const v=p(u,g,1.68),q=p(door,porchPeak,1.68),m=p(door,porchPeak,-1.4),n=p(u,g,-1.4);
    if(s>0){tri(v,q,m,roof);tri(v,m,n,roof)}
    else{tri(v,m,q,roof);tri(v,n,m,roof)}
   }
   const low=grade(door,2.55),steps=Math.max(3,Math.ceil((landing-low)/.18));
   for(let k=0;k<steps;k++){
    const d=1.15+1.4*(k+.5)/steps,v=landing-(landing-low)*(k+1)/(steps+1);
    B(door,v-.11,d,2,.22,1.42/steps,'#747a7d');
    for(const s of [-1,1]){
     B(door+s,v+.43,d,.045,.88,.045,'#343a39');
     B(door+s,v+.87,d,.073,.075,1.5/steps,'#343a39');
    }
   }
   B(door,grade(door,3.15),3.15,1.96,.07,1.2,'#c3bbaa');
   function crown(u,d,v,size){
    for(let k=0;k<8;k++){
     const point=j=>p(u+size*Math.cos(j*Math.PI/4),v,d+size*Math.sin(j*Math.PI/4));
     tri(point(k),p(u,v+size*.86,d),point(k+1),k%2?'#526936':'#637847');
     tri(point(k+1),p(u,v-size*.55,d),point(k),'#394f31');
    }
   }
   function cluster(u,d,v,r){
    crown(u,d,v,r*.74);
    for(let k=0;k<7;k++){
     const a=k*2.4;
     crown(u+r*.54*Math.sin(a),d+r*.48*Math.cos(a),v+r*(.31*Math.cos(3*a)+.11),r*(.49+.09*Math.sin(4*a)));
    }
   }
   for(const u of [1.1,2.35,w-2.3,w-1]){
    if(Math.abs(u-door)<1.82)continue;
    const v=grade(u,1.54);
    B(u,v,1.54,1.43,.07,2.24,'#736044');
    cluster(u,1.54,v+.4,.8);cluster(u+.24,1.47,v+.72,.5);
   }
   const u=east?1.8:w-2.15,d=2.62,v=grade(u,d);
   B(u,v+1.51,d,.22,3.18,.22,'#655346');
   for(const s of [-1,1]){
    tri(p(u-.12,v+1.4,d),p(u+s*.94,v+3,d),p(u+.12,v+1.4,d),'#695645');
    cluster(u+s*.71,d,v+3.11+s*.32,1.32);
   }
   cluster(u,d+.1,v+4.14,1.15);
  }
  replaceDefault(cell,h,{id:'derby-'+way,height,draw,blockedAt});
 });
}
