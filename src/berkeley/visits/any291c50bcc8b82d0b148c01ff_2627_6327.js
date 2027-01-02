import {replaceDefault,installed} from "../outline.js";

// OSM way vertices, March 2025 Street View from Chilton and Parker.
// Heights, concealed elevations and recessed side entrances are inferred.
const sites=[
 [819915183,[[3426,2698],[3442,2696],[3441,2694],[3456,2691],[3459,2711],[3437,2715],[3437,2711],[3428,2713]]],
 [819915589,[[3428,2718],[3459,2712],[3463,2731],[3431,2737]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 const unit=frame.span/4096;
 for(const [way,pins] of sites){
  const park=way===819915589;
  const points=pins.map(([u,v])=>[(i-frame.ox)*frame.span+u*unit,(j-frame.oz)*frame.span+v*unit]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0];
   if(h.rim?.length!==1||!r||r.length<4)continue;
   const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<unit*1.85;
   if(points.every(p=>r.some(q=>near(p,q)))&&r.every(p=>points.some(q=>near(p,q))))hits.push([cell,h]);
  }
  if(hits.length!==1)continue;
  const [[cell,h]]=hits;
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||
     h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||
     (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue;
  const [x,z]=points[0], yaw=Math.atan2(park?6:5,park?31:30),c=Math.cos(yaw),s=Math.sin(yaw);
  const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  const local=([a,b])=>[(a-x)*c-(b-z)*s,(a-x)*s+(b-z)*c];
  const ring=h.rim[0].map(local);
  const w=(park?31.6:30.4)*unit,d=(park?19.4:15.3)*unit;
  const height=park?6.8:3.65;
  const walls=[];
  for(let n=0;n<ring.length;n++){
   const [a,b]=ring[n],[e,f]=ring[(n+1)%ring.length],l=Math.hypot(e-a,f-b);
   if(l<.05)continue;
   const dx=(e-a)/l,dz=(f-b)/l;
   const west=Math.max(a,e)<1, south=Math.min(b,f)>d-.8;
   const door=west&&l>4?l*(dz>0?.81:.19):null;
   walls.push({a,b,l,dx,dz,west,south,door});
  }
  if(!walls.some(t=>t.door))continue;
  function blockedAt(X,Z){
   const [u,v]=local([X,Z]);
   return walls.some(({a,b,l,dx,dz,door})=>{
    const t=(u-a)*dx+(v-b)*dz;
    return t>-.1&&t<l+.1&&Math.abs((u-a)*dz-(v-b)*dx)<.14&&(!door||Math.abs(t-door)>.58);
   });
  }
  function draw(B,{box,quad,tri,ground,glassSheet}){
   const base=B.base,top=base+height,paint=park?"#e1dcd0":"#e8e4d4",trim=park?"#faf3db":"#47595b",roof=park?"#817c73":"#944e40";
   const p=(u,y,v)=>{const [a,b]=at(u,v);return [a,y,b]};
   const block=(u,y,v,W,H,D,col,angle=0)=>box(...p(u,y,v),W,H,D,yaw+angle,col);
   // Follow the surveyed steps in the plan without coplanar overlapping panels.
   const cross=([a,b],[e,f],[u,v])=>(e-a)*(v-b)-(f-b)*(u-a);
   const boundary=ring.slice();
   if(boundary.reduce((sum,A,k)=>sum+cross([0,0],A,ring[(k+1)%ring.length]),0)<0)boundary.reverse();
   const faces=[];
   while(boundary.length>2){
    const n=boundary.length;
    const k=boundary.findIndex((B,i)=>{
     const A=boundary[(i+n-1)%n],C=boundary[(i+1)%n];
     return cross(A,B,C)>1e-7&&!boundary.some(P=>P!==A&&P!==B&&P!==C&&
      cross(A,B,P)>=0&&cross(B,C,P)>=0&&cross(C,A,P)>=0);
    });
    if(k<0)break;
    faces.push([boundary[(k+n-1)%n],boundary[k],boundary[(k+1)%n]]);
    boundary.splice(k,1);
   }
   function deck(y,hue){
    const pt=([u,v],h)=>p(u,h,v);
    for(const [A,B,C] of faces){
     tri(pt(A,y),pt(C,y),pt(B,y),hue);
     tri(pt(A,y-.14),pt(B,y-.14),pt(C,y-.14),paint);
    }
    ring.forEach((A,i)=>{
     const B=ring[(i+1)%ring.length];
     quad(pt(A,y),pt(B,y),pt(B,y-.14),pt(A,y-.14),hue);
    });
   }
   deck(base,"#94765a");
   if(park)deck(base+3.4,"#94765a");
   deck(top,paint);
   for(const {a,b,l,dx,dz,west,south,door} of walls){
    const point=(t,y,r=0)=>p(a+t*dx+r*dz,y,b+t*dz-r*dx);
    function strip(t,y,W,H,D,col,r=0){
     if(W>.001&&H>.001)box(...point(t,y,r),W,H,D,yaw-Math.atan2(dz,dx),col);
    }
    for(let k=0,N=Math.ceil(l);k<N;k++){
     const t=l*(k+.5)/N;
     const low=Math.min(base-.2,...[-.5,0,.5].map(q=>ground(...at(a+(t+q*l/N)*dx,b+(t+q*l/N)*dz))-.22));
     strip(t,(low+base)/2,l/N+.01,base-low,.23,"#928d81");
    }
    for(let row=0;row<(park?2:1);row++){
     const y=base+row*height/2,H=height/(park?2:1);
     const openings=[];
     if(!row&&door)openings.push([door,1.2,0,2.4]);
     const bays=park&&south?(row?[.1,.43,.5,.57,.7,.89]:[.1,.39,.59,.73,.86]):
       west?(park?[.24,.52]:[.27,.56]):Array.from({length:Math.floor(l/3)},(_,k)=>(k+.5)/Math.floor(l/3));
     for(const t of bays){
      const m=l*((west?dz:dx||dz)<0?1-t:t),W=park&&south&&row?.86:1.14;
      if(m<W/2+.15||l-m<W/2+.15||openings.some(([v,w])=>Math.abs(m-v)<(w+W)/2+.1))continue;
      const vent=park&&south&&!row&&t<.45;
      openings.push([m,W,vent?1.85:1,vent?2.36:2.48]);
     }
     let end=0;
     for(const [m,W,lo,hi] of openings.sort((a,b)=>a[0]-b[0])){
      const left=m-W/2;
      strip((end+left)/2,y+H/2,left-end,H,.2,paint);
      strip(m,y+lo/2,W,lo,.2,paint);
      strip(m,y+(hi+H)/2,W,H-hi,.2,paint);
      for(const t of [left,left+W])strip(t,y+(hi+lo)/2,.09,hi-lo,.29,trim);
      strip(m,y+hi,W+.2,.11,.29,trim);
      if(lo){
       glassSheet(point(left,y+lo),point(left+W,y+lo),hi-lo);
       strip(m,y+lo,W+.24,.1,.34,trim);
       strip(m,y+(lo+hi)/2,W,.045,.11,trim);
      }else{
       const v=b+dz*m;
       for(let k=0;k<4;k++){
        const u=-.21-k*.32,low=ground(...at(u,v))-.1;
        const high=base+(low+.1-base)*k/4;
        if(high>low)block(u,(low+high)/2,v,.34,high-low,1.52,"#afa99b");
       }
       for(const side of [-.78,.78]){
        block(-.6,base+.85,v+side,1.45,.065,.07,trim);
        for(const u of [-1.22,-.1])block(u,base+.32,v+side,.075,1.1,.075,trim);
       }
      }
      end=left+W/2;
     }
     strip((end+l)/2,y+H/2,l-end,H,.2,paint);
    }
   }
   function gable(start,end,mid,radius,rise,turn=false){
    const q=(u,y,v)=>turn?p(v,y,u):p(u,y,v);
    for(const side of [-1,1]){
     const edge=mid+side*radius;
     const A=q(start,top,edge),C=q(end,top,edge),R=q(start,top+rise,mid),S=q(end,top+rise,mid);
     for(const t of [[A,C,S],[A,S,R]])tri(...t,roof,true);
     quad(A,C,q(end,top-.15,edge),q(start,top-.15,edge),trim);
    }
    for(const u of [start+.23,end-.23])tri(q(u,top,mid-radius),q(u,top,mid+radius),q(u,top+rise,mid),paint);
   }
   if(park)gable(-.38,w+.36,d/2,d/2+.4,2);
   else{
    gable(-.46,4.7,d/2,d/2+.46,1.87);
    gable(4.44,w+.36,d/2,d/2+1.49,1.91);
    for(let k=-2;k<=2;k++)block(-.29,top+1.7-Math.abs(k)*.8,d/2+k*1.73,.56,.18,.14,trim);
   }
   if(park){
    gable(d/2,d+.6,w*.5,3.05,2.05,true);
    for(const [y,H,W] of [[1.15,2.3,1.55],[5.6,6.6,.75],[8.94,.16,.9]])
     block(w*.23,base+y,d+.24,W,H,.62,"#a25c43");
    for(let k=0;k<67;k++){
     const width=k<17?1.55:.75,y=base+.066+k*.132;
     block(w*.23,y,d+.556,width,.016,.014,"#d3ad93");
     for(let j=-2;j<=2;j++){
      const x=(j+(k%2)*.5)*.34;
      if(Math.abs(x)<width/2-.012)block(w*.23+x,y+.066,d+.556,.015,.116,.014,"#cc9c82");
     }
    }
    for(const x of [-1.73,0,1.73])block(w*.5+x,top+1.78-Math.abs(x)*.67,d+.32,.18,.21,.75,"#a9a285");
    block(w*.74,base+2.77,d+.95,5.61,.15,.1,trim);
    for(let j=0;j<5;j++)block(w*.74,base+2.93+j*.062,d+.82-j*.18,5.57,.08,.23,roof);
    block(w*.74,base+2.84,d+.42,5.55,.16,1.03,roof);
    block(-.82,base+3.23,d/2,1.65,.18,4.3,"#644d40");
    for(let k=-10;k<=10;k++)block(-1.59,base+3.79,d/2+k*.2,.055,1.05,.055,"#423e38");
    block(-1.59,base+4.31,d/2,.1,.1,4.28,"#423e38");
   }else{
    for(let k=0;k<6;k++)block(-.2,top+.44+k*.09,d/2, .12,.054,1.18,trim);
    block(-.58,base+2.86,d*.81,1.8,.15,2.1,trim);
   }
   // Ground-following lawn and access path. Keep the public sidewalk clear.
   const terrain=(u,v,up)=>{const [X,Z]=at(u,v);return [X,ground(X,Z)+up,Z]};
   function patch(u,v,U,V,y,color){
    quad(terrain(u,v,y),terrain(u,V,y),terrain(U,V,y),terrain(U,v,y),color);
   }
   const entry=walls.find(t=>t.door),path=entry.b+entry.dz*entry.door;
   for(let k=0;k<6;k++){
    const u=-1.45-k*.49;
    patch(u-.46,path-.52,u,path+.52,.055,"#b3ad9b");
   }
   if(park){
    for(let k=0;k<15;k++)patch(k*w/15,d+.35,(k+1)*w/15,d+2.27,.033,"#829545");
    for(let k=0;k<8;k++)patch(-3.2,k*d/8,-1.42,(k+1)*d/8,.025,"#647937");
   }else patch(-4.42,.1,-.45,path-.72,.035,"#776448");
   // Tapered limbs with radial root flare and staggered sprays.
   function tree(u,v,H,conifer){
    const foot=terrain(u,v,-.09);
    function limb(a,b,r,R){
     const axis=b.map((t,k)=>t-a[k]),len=Math.hypot(...axis);
     if(!len)return;
     const [X,Y,Z]=axis.map(t=>t/len),m=Math.hypot(X,Y)||1;
     const edge=(o,t,r)=>o.map((x,i)=>x+r*(Math.cos(t)*[Y/m,-X/m,0][i]+Math.sin(t)*[Z*X/m,Z*Y/m,-m][i]));
     for(let n=0;n<6;n++){
      const t=n*Math.PI/3,T=t+Math.PI/3;
      quad(edge(a,t,r),edge(b,t,R),edge(b,T,R),edge(a,T,r),n%2?"#66523d":"#574738");
     }
    }
    const tip=[foot[0]+.08,foot[1]+H,foot[2]-.12];
    limb(foot,tip,H*.033,.022);
    for(let n=0;n<5;n++)limb([foot[0],foot[1]+.43,foot[2]],terrain(u+.56*Math.cos(1.26*n),v+.56*Math.sin(1.26*n),-.01),H*.021,.02);
    for(let k=0;k<23;k++){
     const t=k*2.4,f=k/23,h=conifer?.19+.76*f:.36+.48*f;
     const a=foot.map((x,i)=>x+h*(tip[i]-x));
     const reach=H*(conifer?.3*(1-f*.82):.31*Math.sin(.53+2.42*f));
     const b=[a[0]+reach*Math.cos(t),a[1]+H*.09,a[2]+reach*Math.sin(t)];
     limb(a,b,.012*H,.017);
     for(let j=-1;j<=1;j++){
      const angle=t+j*.76;
      const end=[b[0]+.09*H*Math.cos(angle),b[1]+H*(.09+.035*j),b[2]+.09*H*Math.sin(angle)];
      limb(b,end,.021,.004);
      for(let n=0;n<7;n++){
       const theta=n*2.4,r=H*(.062+.018*Math.sin(k+n));
       const leaf=(th,y)=>[end[0]+r*Math.cos(th),end[1]+r*y,end[2]+r*Math.sin(th)];
       quad(b,leaf(theta-.49,-.19),leaf(theta,1.32),leaf(theta+.49,.2),
        (conifer?["#374c29","#506535","#667940"]:["#708839","#819339","#a1ab50"])[(j+n+1)%3]);
      }
     }
    }
   }
   if(park)tree(-3.44,d*.42,8.4,true);
   else{
    tree(-3.31,d*.24,3.18,false);
    tree(-3.42,d*.54,1.65,false);
    tree(-2.05,d*.12,1.36,false);
   }
   // Low mixed planting and narrow paths. Keep the side approach open.
   for(let k=0;k<36;k++){
    const u=park?w*(k+.5)/36:-1.8-2*Math.sin(k*9)**2,v=park?d+1+Math.sin(k*7)*.52:d*.64*(k+.5)/36;
    const y=ground(...at(u,v)),r=park?.12+.13*Math.sin(k*5)**2:.33+.37*Math.sin(k*5)**2;
    for(let j=0;j<8;j++){
     const t=j*2.4;
     tri(p(u-.1,y-.03,v),p(u+.1,y-.03,v+.08),p(u+r*Math.cos(t),y+r*(j%3+1)*.64,v+r*Math.sin(t)),["#687d39","#95a759","#526626"][j%3]);
    }
   }
   if(park)for(let k=0;k<18;k++){
    const u=w-1.8+k*.16,v=d+1.96;
    block(u,ground(...at(u,v))+.82,v,.15,1.69,.09,k%2?"#95674f":"#855a43");
   }
  }
  replaceDefault(cell,h,{id:"berkeley-"+way,height,draw,blockedAt});
 }
}
