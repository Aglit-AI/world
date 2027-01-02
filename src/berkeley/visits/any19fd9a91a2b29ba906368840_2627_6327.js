// Hillegass Ave. OSM contributors. Google satellite and March 2025 Street View
// B9NFQMkYX_VPECqvxngz-Q and UvHC9NTMtpQKe2K3ZYpgCg, facing west.
// Heights, rear/side bays, grades between samples and plant species inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819914697,37.863287,-122.256593,11.6,17.7,8.3],
 [819914766,37.862753,-122.256528,10.8,15.1,6.5]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,lat,lon,width,depth,height],dark)=>{
  const [cx,cz]=frame.position(lat,lon),hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   // Local east and south, ordered NE, SE, SW, NW.
   const ring=[[1,-1],[1,1],[-1,1],[-1,-1]].map(([e,s])=>
    h.rim[0].find(([x,z])=>Math.hypot(x-cx-e*depth*.498-s*width*.041,
     z-cz+e*depth*.041-s*width*.498)<1.15));
   if(ring.every(Boolean))hits.push({cell,h,ring});
  }
  if(hits.length!==1)return;
  const {cell,h,ring}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const walls=ring.map(([x,z],k)=>{
   const [a,b]=ring[(k+1)%4],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  const W=walls[0].l,D=walls[1].l,door=W*(dark?.188:.125),bay=W*.61;
  function blockedAt(x,z){
   return walls.some(({x:a,z:b,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.14||u>l+.14)return false;
    if(k)return Math.abs(d)<.16;
    return Math.hypot(u-W+.87,d-(dark?4.65:5.45))<.29||Math.abs(d)<.16&&Math.abs(u-door)>.86||
     d<0&&d> -1.2&&Math.abs(Math.abs(u-door)-.97)<.12||
     d>=0&&d<.75&&Math.abs(u-bay)<2.04;
   });
  }
  function draw(b,kit){
   const {ground,tri,quad,glassSheet}=kit,base=b.base,top=b.eave;
   const siding=dark?'#483630':'#aca99f',trim=dark?'#282423':'#eee7d2';
   const slate=dark?'#383739':'#5e6062';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {p,band:B}=face(walls[0]);
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   const landing=grade(door,1)+(dark?.34:1.19);
   // Cut the full wall thickness and every siding course at the same jambs.
   const opening=(u,y,w,h)=>[u-w/2,u+w/2,y-h/2,y+h/2];
   function wallPanel({band:F,p:at},left,right,low,high,d,cuts,coat=siding,thick=.23){
    const edges=[...new Set([left,right,...cuts.flatMap(c=>c.slice(0,2))])].sort((a,b)=>a-b);
    for(let i=1;i<edges.length;i++){
     const a=edges[i-1],z=edges[i],u=(a+z)/2;
     if(u<left||u>right)continue;
     let bottom=low;
     function strip(end){
      if(end<=bottom)return;
      F(u,(bottom+end)/2,d,z-a,end-bottom,thick,coat);
      if(coat===siding)for(let t=high-.25;t>bottom+.02;t-=dark?.24:.18)
       if(t<end-.02)F(u,t,d+thick/2+.005,z-a,.025,.034,dark?'#382923':'#918e86');
     }
     for(const [l,r,sill,head] of cuts.filter(c=>u>c[0]&&u<c[1]).sort((a,b)=>a[2]-b[2])){
      strip(Math.min(high,sill));bottom=Math.max(bottom,head);
     }
     strip(high);
    }
    for(const [l,r,sill,head,skip] of cuts){
     if(skip)continue;
     const u=(l+r)/2,w=r-l,h=head-sill;
     glassSheet(at(l,sill,d),at(r,sill,d),h);
     if(coat!==siding)continue;
     for(const x of [l-.037,r+.037])F(x,sill+h/2,d+.035,.074,h+.14,.24,trim);
     F(u,head+.04,d+.04,w+.15,.08,.24,trim);
     F(u,sill-.05,d+.07,w+.25,.1,.31,trim);
     F(u,sill+h*.66,d+.035,w,.052,.065,trim);
     for(const s of [-1,0,1])F(u+s*w/4,sill+h*.83,d+.025,.027,h*.34,.045,trim);
    }
   }
   const front=face(walls[0]),bayTop=base+(dark?3:4.7);
   const floor=base+(dark?3.19:4.62);
   for(const y of [landing-.11,floor,top-.16])
    B(W/2,y,-D/2,W-.19,.14,D-.24,'#aa947a');
   walls.forEach((wall,k)=>{
    const side=face(wall),F=side.band,L=wall.l,cuts=[];
    if(k){
     const count=k===2?3:5;
     for(let r=0;r<2;r++)for(let a=0;a<count;a++)
      cuts.push(opening(L*(a+.5)/count,base+(dark?1.68:2.5)+r*(dark?3:3.5),1.05,1.5));
    }else{
     cuts.push([door-1,door+1,base-2,landing+2.58,true],
      [bay-1.94,bay+1.94,base,bayTop,true],opening(door,top-1.55,1.2,1.28));
     for(const s of dark?[-.65,.65]:[-1.3,0,1.3])
      cuts.push(opening(bay+s,top-1.59,1.02,dark?1.34:1.84));
    }
    const [x,,z]=side.p(L/2,0,0);
    wallPanel(side,0,L,Math.min(base,ground(x,z))-.45,top,0,cuts);
    F(L/2,top-.1,0,L+.96,.23,.96,trim);
    F(L/2,top,.02,L+1.14,.12,1.14,slate);
    F(.05,(base+top)/2,.13,.15,top-base,.12,trim);
   });
   function hip(u,d,w,l,y,rise){
    const q=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,c])=>p(u+a*w/2,y,d+c*l/2));
    const a=p(u,y+rise,d+Math.max(0,l-w)/2),c=p(u,y+rise,d-Math.max(0,l-w)/2);
    tri(q[0],a,q[1],slate);tri(q[2],c,q[3],slate);
    for(const n of [1,3]){
     const v=n===1?a:c,t=n===1?c:a;
     tri(q[n],v,q[(n+1)%4],slate);
     if(l>w)tri(v,t,q[(n+1)%4],slate);
    }
   }
   hip(W/2,-D/2,W+1.12,D+1.12,top+.05,dark?1.52:2.34);
   B(W*.83,top+.9,-D*.55,.66,2.9,.8,'#8a5142');
   B(W*.83,top+2.37,-D*.55,.83,.17,.98,'#72463d');
   if(!dark){
    wallPanel(front,bay-1.425,bay+1.425,top,top+1.76,-1.2,
     [-1,1].map(s=>opening(bay+s*.59,top+1.23,.94,.72)));
    for(const s of [-1,1])B(bay+s*1.36,top+.88,-2.5,.13,1.76,2.6,siding);
    B(bay,top+.88,-3.8,2.85,1.76,.13,siding);
    hip(bay,-2.5,3.3,3.3,top+1.76,.57);
   }
   wallPanel(front,bay-2.025,bay+2.025,base-.28,bayTop,.68,
    [-1,0,1].map(s=>opening(bay+s*1.27,landing+1.54,1.09,dark?1.46:2.05)));
   for(const s of [-1,1])B(bay+s*1.97,(base+bayTop)/2,.35,.12,bayTop-base,.75,siding);
   for(const y of [landing-.11,bayTop-.07])B(bay,y,.34,4.04,.14,.85,trim);
   if(dark)hip(bay,.31,4.54,2.22,base+3,.94);
   else{
    B(bay,base+4.71,.45,4.51,.21,1.2,trim);
    for(let n=-8;n<=8;n++)B(bay+n*.24,base+5,.69,.085,.47,.085,trim);
    B(bay,base+5.26,.69,4.15,.09,.13,trim);
   }
   for(const s of [-1,1]){
    B(door+s*.98,landing+1.28,-.55,.14,2.58,1.2,trim);
    B(door+s*.79,landing+1.28,-1.15,.44,2.58,.16,siding);
   }
   B(door,landing+2.44,-1.15,1.16,.29,.16,trim);
   wallPanel(front,door-.59,door+.59,landing,landing+2.3,-1.34,
    [opening(door,landing+1.48,.61,1.05)],dark?'#272522':'#704533',.09);
   B(door,landing-.1,-.52,2,.2,1.6,'#94938c');
   if(!dark){
    for(let n=0;n<18;n++){
     const t=(n+.5)/18*2-1,h=.49*(1-Math.sqrt(1-t*t));
     B(door+t,landing+2.6-h/2,.09,.114,h+.06,.28,trim);
    }
    B(door,landing+3.2,.1,2.83,.18,.69,trim);
   }else{
    const tier=(w,y)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([s,t])=>p(door+s*w,y,.1+t*w*.71));
    let prev=tier(2,landing+2.62);
    for(const [w,y] of [[1.44,2.82],[1.05,3.16],[.88,3.66]]){
     const next=tier(w,landing+y);
     for(let n=0;n<4;n++){const m=(n+1)%4;quad(prev[n],next[n],next[m],prev[m],slate)}
     prev=next;
    }
    B(door,landing+3.66,.1,1.88,.12,1.39,slate);
   }
   const steps=dark?2:7,run=steps*.31+.24;
   for(let n=0;n<steps;n++){
    const d=.24+(n+.5)*.31,g=grade(door,d),h=Math.max(.08,(landing-g)*(1-n/steps));
    B(door,g+h/2-.04,d,2,h+.08,.33,'#a5a49e');
   }
   const end=dark?6.4:7.5;
   for(let n=0;n<12;n++){
    const d=run+(end-run)*(n+.5)/12,u=door+(dark?0:.33)*n/12;
    B(u,grade(u,d)+.018,d,1.59,.055,(end-run)/12+.03,'#c0b8a8');
   }
   for(let n=0;n<10;n++){
    const d=end*(n+.5)/10,u=(W+door+1.32)/2;
    B(u,grade(u,d)-.03,d,W-door-1.32,.09,end/10+.01,dark?'#786643':'#698242');
   }
   // Multi-stem garden trees at the south edges. Keep sidewalk and entries clear.
   const trunk=W-.87,dist=dark?4.65:5.45,y0=grade(trunk,dist);
   function limb(a,c,r,t){
    const point=(v,s,k)=>p(v[0]+s*Math.cos(k),v[1],v[2]+s*Math.sin(k));
    for(let n=0;n<7;n++){
     const v=n*2*Math.PI/7,w=(n+1)*2*Math.PI/7;
     quad(point(a,r,v),point(a,r,w),point(c,t,w),point(c,t,v),'#675748');
    }
   }
   const root=[trunk,y0-.18,dist],fork=[trunk-.21,y0+2.12,dist+.08];
   limb(root,fork,.26,.15);
   for(let n=0;n<6;n++){
    const a=n*2.4,dx=Math.cos(a),dz=Math.sin(a);
    limb([trunk,y0+.29,dist],[trunk+.68*dx,y0-.06,dist+.68*dz],.12,.045);
    const k=[fork[0]+dx*.9,y0+3+n*.31,dist+dz*.81];
    const tip=[k[0]+dx*.8,k[1]+1.22,k[2]+dz*.55];
    limb(fork,k,.126,.082);limb(k,tip,.084,.03);
    const [u,y,d]=tip;
    limb(k,[u-dz*.82,y-.43,d+dx*.81],.052,.016);
    const radius=dark?1.36:1.65;
    for(let m=0;m<9;m++){
     const v=m*2*Math.PI/9,w=(m+1)*2*Math.PI/9;
     const leaf=(q,r,h)=>p(u+radius*r*Math.cos(q),y+h,d+radius*r*Math.sin(q));
     const a=leaf(v,1,0),c=leaf(w,1,0),e=leaf(v,.68,.83),f=leaf(w,.68,.83);
     quad(a,c,f,e,n%2?'#536639':'#485b39');
     tri(e,f,p(u,y+1.28,d),n%2?'#73814b':'#667747');
     tri(c,a,p(u,y-.94,d),'#384b31');
    }
   }
   if(!dark){
    for(let n=0;n<8;n++){
     const d=.27+n*.31,y=landing+.85-n*.165;
     B(door+.97,y-.44,d,.048,.88,.048,'#494947');
     if(n<7)quad(p(door+.97,y,d),p(door+.97,y-.165,d+.31),p(door+.97,y-.23,d+.31),p(door+.97,y-.065,d),'#494947');
    }
   }
   // Tapered leaf clusters, with a denser hedge along Parker.
   function bush(u,d,r,h,n){
    const y=grade(u,d);
    for(let a=0;a<9;a++){
     const v=a*Math.PI*2/9,tip=p(u+r*.47*Math.cos(v),y+h*(.82+.16*Math.sin(a*5)),d+r*.47*Math.sin(v));
     const foot=t=>p(u+r*Math.cos(t),y-.07,d+r*Math.sin(t));
     const col=['#516735','#687f40','#3d5636','#829247'][(a+n)%4];
     tri(foot(v),tip,foot(v+.72),col);tri(foot(v+.72),tip,p(u,y+h,d),col);
    }
   }
   for(let n=0;n<9;n++)bush(.14,.85+n*.63,dark?.35:.72,dark?.57:1.63-n*.055,n);
   for(let n=0;n<(dark?24:5);n++){
    const u=dark?door+1.74+(n%6)*1.05:W-1.2+.47*Math.sin(n);
    bush(u,1.15+(dark?Math.floor(n/6)*1.29:n*.77),dark?.47:.91,dark?.46+.28*Math.sin(n*4):1.9,n);
   }
  }
  replaceDefault(cell,h,{id:'hillegass-'+way,height,draw,blockedAt});
 });
}
