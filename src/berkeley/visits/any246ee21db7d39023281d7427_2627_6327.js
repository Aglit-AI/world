// Parker St. OSM ways, Google aerial and March 2025 street panoramas.
// Rear building levels and openings, side bays, planting and grades inferred.
import {installed,replaceDefault} from "../outline.js";
import {surface} from "../../worlds/earth/regions/us/berkeley/campusMasonry.js";

const sites=[
 [819914791,[[3930,2672],[3842,2678],[3840,2649],[3928,2642]]],
 [819915760,[[3931,2627],[3882,2631],[3881,2612],[3930,2608]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,pins],rear)=>{
  const points=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const r=points.map(([x,z])=>h.rim[0].find(([a,c])=>Math.hypot(a-x,c-z)<.93));
   if(r.every(Boolean)&&new Set(r).size===4)hits.push({cell,h,r});
  }
  if(hits.length!==1)return;
  const {cell,h,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    "part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor".split(" ").some(k=>h[k]))return;
  const edges=r.map(([x,z],n)=>{
   const [a,b]=r[(n+1)%4],L=Math.hypot(a-x,b-z);
   return {x,z,L,dx:(a-x)/L,dz:(b-z)/L};
  });
  const W=edges[0].L,M=W/2,g=rear?.85:1.38,R=rear?.68:2.1;
  const trees=rear?[]:[[2.25,2.4,4.3],[M-5.4,3.45,3.6],[W-2.5,2.2,4.65]];
  function blockedAt(x,z){
   const e=edges[0],a=x-e.x,c=z-e.z;
   if(trees.some(([u,d])=>Math.hypot(a*e.dx+c*e.dz-u,a*e.dz-c*e.dx-d)<.21))return true;
   return edges.some(({x:a,z:b,dx,dz,L},n)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.1||u>L+.1)return false;
    if(n)return Math.abs(d)<.13;
    const q=Math.abs(u-M);
    return Math.abs(d)<.13&&q>g||d<0&&d>-R&&Math.abs(q-g)<.11||
      Math.abs(d+R)<.12&&q<g&&q>.66;
   });
  }
  function draw(b,kit){
   const {ground,tri}=kit,y=b.base,t=b.eave;
   const iron="#282f33",blue="#4c6676",white="#efede4",plaster=rear?"#d9c7ac":"#d6d3cc";
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {band:B,p}=face(edges[0]);
   function grade(u,d){const [x,,z]=p(u,0,d);return ground(x,z)}
   const landing=Math.max(grade(M,2)+.16,y+(rear?.14:1.32));
   edges.forEach((edge,n)=>{
    const {band:A}=face(edge),L=edge.L;
    function panel(a,b,lo=y-2,hi=t,color=plaster){
     A((a+b)/2,(lo+hi)/2,-.09,b-a,hi-lo,.18,color);
    }
    if(n)panel(0,L);
    else{
     panel(0,M-g,y-2,t,rear?plaster:"#b9b6b1");
     panel(M+g,L,y-2,rear?t:t-.72,rear?plaster:"#e6e4dd");
     panel(M-g,M+g,rear?landing+2.35:t-.24);
     for(const s of [-1,1]){
      A(M+s*g,(t+y-2)/2,-R/2,.14,t-y+2,R,plaster);
      A(M+s*(g+.65)/2,landing+1.12,-R,g-.65,2.24,.12,iron);
      A(M+s*.65,landing+1.1,-R+.08,.08,2.2,.1,blue);
     }
     A(M,(t+landing+2.24)/2,-R,2*g,t-landing-2.24,.16,plaster);
     A(M,landing-.1,-R/2,2*g,.19,R,"#968e83");
    }
    if(!rear){
     if(n)A(L/2,t,.01,L,.16,.34,blue);
     else for(const s of [-1,1])A(M+s*(M+g)/2,t-(s>0?.72:0),.01,M-g,.17,.38,blue);
    }
    const count=n?Math.floor(L/3.65):rear?6:12;
    for(let k=0;k<count;k++){
     const u=L*(k+.5)/count;
     if(!n&&Math.abs(u-M)<g+1)continue;
     const terrace=!n&&!rear&&[1,2,9,10].includes(k);
     const w=!n&&!rear&&[3,8].includes(k)?1.06:rear?1.46:2.17;
     for(let f=0;f<(rear?2:3);f++){
      const tall=terrace&&!f,H=tall?2.12:1.48;
      const v=y+(rear?.87:2.98)+f*(rear?2.76:2.91)-(tall?.64:0);
      A(u,v+H/2,.035,w+.14,H+.14,.09,white);
      A(u,v+H/2,.095,w,H,.045,["#64777c","#495e66","#738482"][(k+f+n)%3]);
      for(const s of w>2?[-.29,.29]:[0])A(u+s*w,v+H/2,.135,.055,H,.055,white);
      A(u,v-.06,.11,w+.24,.09,.21,"#b1b5b1");
      if(tall){
       A(u,v-.14,.56,w+.54,.24,1.23,blue);
       for(let m=-8;m<=8;m++)A(u+m*.155,v+.48,1.13,.035,1,.035,iron);
       A(u,v+1,1.13,2.55,.065,.06,iron);
       for(const s of [-1,1])A(u+s*1.24,v+1,.56,.055,.065,1.14,iron);
      }
      if(terrace&&f===2)A(u,v+1.82,.69,w+.69,.14,1.52,blue);
     }
    }
   });
   const roof=r.map(([x,z])=>[x,t,z]);
   if(rear){
    const D=edges[1].L,a=p(D/2,t+1.76,-D/2),c=p(W-D/2,t+1.76,-D/2);
    for(const [i,j,v] of [[0,1,a],[1,2,c],[2,3,c],[3,0,a]])tri(roof[i],v,roof[j],i%2?"#815452":"#965d58");
    tri(roof[1],a,c,"#965d58");tri(roof[3],c,a,"#754d4c");
    B(M,t+1.76,-D/2,W-D,.12,.18,"#ac7567");
   }else{
    tri(roof[0],roof[2],roof[1],"#ccc8bf");tri(roof[0],roof[3],roof[2],"#ccc8bf");
    B(W*.74,t-.38,-.6,W*.47,.76,1.2,"#d1cfc5");
    B(W*.74,t,-.62,W*.48,.14,1.4,blue);
    for(const s of [-1,1]){
     const u=M+s*W*.29;
     B(u,y+.19,.04,8.6,3.72,.1,"#202327");
     for(let k=-25;k<=25;k++)B(u+k*.166,y+.22,.14,.045,3.65,.06,"#434848");
     for(const v of [.44,1.84])B(u,y+v,.14,8.6,.08,.1,iron);
     for(const side of [-1,1])B(u+side*4.35,y+.16,.14,.38,3.8,.52,plaster);
     for(let k=0;k<10;k++){
      const d=.24+k*.46;
      B(u,grade(u,d)-.042,d,7.7,.1,.48,"#898887");
     }
    }
   }
   // Parker yard evergreens. Positions inferred from the two garage ramps.
   for(const [u,d,H] of trees){
    const G=grade(u,d);
    B(u,G-.055,d,1.76,.13,1.64,"#785e47");
    function limb(x,y,z,a,b,c,r,s){
     const ring=(x,y,z,r,k)=>p(x+r*Math.cos(k),y,z+r*Math.sin(k));
     for(let i=0;i<6;i++){
      const k=i*Math.PI/3,l=(i+1)*Math.PI/3;
      const v=ring(x,y,z,r,k),w=ring(x,y,z,r,l),m=ring(a,b,c,s,k),n=ring(a,b,c,s,l);
      const tint=i<3?"#674839":"#50392e";
      tri(v,m,w,tint);tri(w,m,n,tint);
     }
    }
    limb(u,G-.14,d,u,G+.32,d,.26,.1);
    limb(u,G+.32,d,u+.05,G+H*.68,d-.06,.1,.044);
    for(let j=0;j<9;j++){
     const angle=j*2.4,dx=Math.cos(angle),dz=Math.sin(angle);
     const radius=H*(.24-j*.018),x=u+radius*dx,z=d+radius*dz;
     const level=G+H*(.42+.06*j);
     limb(u+.03,G+H*(.23+.05*j),d,x,level,z,.05,.017);
     for(let side of [-1,1]){
      const a=x+side*.32*dz,c=z-side*.32*dx;
      limb(x,level,z,a,level+.4,c,.021,.008);
      for(let k=0;k<12;k++){
       const dir=k*2.4+j,off=.12+.36*Math.sin(k*4);
       const X=a+off*Math.cos(dir),Z=c+off*Math.sin(dir),Y=level+.1+.49*Math.cos(k*1.8);
       const tint=["#354d2b","#50652f","#627942","#425b32"][(k+j)%4];
       const v=p(X-.24,Y,Z-.13),w=p(X+.23,Y+.16,Z+.16),m=p(a,level+.74,c);
       tri(v,w,m,tint);tri(m,w,v,tint);
      }
     }
    }
   }
   const steps=Math.max(1,Math.ceil((landing-grade(M,2))/.17));
   for(let k=0;k<5;k++){
    const d=steps*.31+.28+k*.53;
    if(d<4.9)B(M,grade(M,d)-.036,d,2*g,.096,.51,"#aba598");
   }
   for(let k=0;k<steps;k++)B(M,landing-.1-k*.17,.16+k*.31,g*2,.2,.32,"#aaa598");
   for(const s of [-1,1])for(let k=0;k<=steps;k++){
    const u=M+s*(g-.11),d=.13+k*.31;
    B(u,landing+.41-k*.17,d,.045,.92,.045,iron);
    B(u,landing+.86-k*.17,d,.07,.07,.34,blue);
   }
   for(const s of [-1,1])for(let k=0;k<(rear?4:9);k++){
    const u=M+s*(g+1.05+.73*(k%5)),d=1.1+Math.floor(k/5)*1.1,G=grade(u,d);
    B(u,G-.06,d,.76,.15,1.1,"#785e4c");
    for(let j=0;j<26;j++){
     const a=j*2.4,q=u+.48*Math.cos(a),z=d+.52*Math.sin(a);
     tri(p(q-.22,G,z),p(q+.23,G,z+.12),p((u+q)/2,G+.71+.2*Math.sin(j+k),d+.24*Math.sin(a)),["#53682e","#738339","#8c953f"][j%3]);
    }
   }
  }
  replaceDefault(cell,h,{id:"parker-"+way,height:rear?5.94:11.37,draw,blockedAt});
 });
}
