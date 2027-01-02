// Parker St, south side. OSM contributors, Google aerial and March 2025 Street View.
// Heights, unseen windows, planting, grades and recess depths are estimates.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819914923,7.35,[[2940,2862],[2967,2859],[2972,2894],[2945,2898]]],
 [819915199,9.35,[[2971,2859],[2998,2855],[3003,2885],[2994,2886],[2996,2900],[3005,2898],[3009,2925],[2982,2929]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,height,pins],apt)=>{
  const pts=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pts.length)continue;
   const ring=pts.map(([x,z])=>h.rim[0].find(([a,c])=>Math.hypot(a-x,c-z)<.85));
   if(ring.every(Boolean)&&new Set(ring).size===pts.length)hits.push({cell,h,ring});
  }
  if(hits.length!==1)return;
  const {cell,h,ring}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor protected authored'.split(' ').some(k=>h[k]))return;
  const sides=ring.map(([x,z],k)=>{
   const [a,c]=ring[(k+1)%ring.length],l=Math.hypot(a-x,c-z);
   return {x,z,l,dx:(a-x)/l,dz:(c-z)/l};
  });
  const W=sides[0].l,C=W/2,D=sides.at(-1).l;
  const metal=apt?'#374049':'#625359',wall=apt?'#c4b9a1':'#e6dcca',trim='#efe8d8';
  const entry=apt?W*.205:C,half=apt?.68:1.38;
  function blockedAt(x,z){
   return sides.some(({x:a,z:c,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-c)*dz,d=(x-a)*dz-(z-c)*dx;
    if(u<-.1||u>l+.1)return false;
    if(k)return Math.abs(d)<.13;
    if(apt?Math.hypot(u-W*.37,d-2.65)<.2:
      Math.hypot(u-W*.88,d-2.51)<.31||Math.hypot(u-W*.17,d-2.23)<.26)return true;
    const f=Math.abs(u-entry);
    return Math.abs(d)<.13&&f>half||d<0&&d>-1.1&&Math.abs(f-half)<.1||
      Math.abs(d+1)<.1&&f<=half||!apt&&d>0&&d<2.9&&Math.abs(f-1.54)<.1;
   });
  }
  function draw(b,kit){
   const {ground,glassSheet,tri,quad}=kit;
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {band:B,p}=face(sides[0]);
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   const y=apt?Math.min(grade(entry,.12),grade(.68*W,.12))+.03:b.base,t=y+height;
   // Tapered members, in facade coordinates. Keep the rail continuous on slopes.
   function limb(start,end,r,s,paint){
    const [x,h,z]=start,[X,H,Z]=end,dx=X-x,dy=H-h,dz=Z-z;
    const len=Math.hypot(dx,dy,dz),run=Math.hypot(dx,dz);
    const a=run?dz/run:1,c=run?-dx/run:0;
    const corner=([u,v,w],radius,i)=>{
     const m=radius*Math.cos(i*Math.PI/3),n=radius*Math.sin(i*Math.PI/3);
     return p(u+a*m+c*dy*n/len,v+(dz*a-dx*c)*n/len,w+c*m-a*dy*n/len);
    };
    for(let i=0;i<6;i++)quad(corner(start,r,i),corner(start,r,i+1),corner(end,s,i+1),corner(end,s,i),paint);
   }
   const floors=apt?[0,3,6.12,height]:[0,4.1,height];
   // Split the roof and slabs at the courtyard on the east side.
   const local=ring.map(([x,z])=>{
    const s=sides[0],a=x-s.x,c=z-s.z;
    return [a*s.dx+c*s.dz,c*s.dx-a*s.dz];
   });
   const slabs=apt?[[0,local[2][1],W],[local[2][1],local[5][1],local[3][0]],[local[5][1],D,W]]:[[0,D,W]];
   for(const level of floors)for(const [a,c,w] of slabs)
    B(w/2,y+level-.085,-(a+c)/2,w,.17,c-a,level===height?'#aaa59d':'#c8bcaa');
   sides.forEach((s,k)=>{
    const {band:A,p:q}=face(s),L=s.l;
    const base=Math.min(y,...[0,L/2,L].map(u=>{const [x,,z]=q(u,0,0);return ground(x,z)}))-.35;
    A(L/2,(y+base)/2,0,L,y-base,.24,'#978e80');
    if(apt)A(L/2,t+.14,0,L,.28,.2,'#bcb5a8');
    for(let n=0;n<floors.length-1;n++){
     const lo=y+floors[n],hi=y+floors[n+1],holes=[];
     const cut=(u,w,a,c,type='window')=>holes.push({u,w,a:lo+a,c:lo+c,type});
     const inset=!k&&apt&&n?-1.26:0;
     if(k){
      const count=Math.floor(L/3.9);
      for(let m=0;m<count;m++)cut((m+.5)*L/count,1.44,1,2.42);
     }else if(!n){
      cut(entry,half*2,0,apt?2.45:3.18,'door');
      if(apt){
       cut(W*.68,W*.218,0,2.46,'garage');
       cut(W*.893,W*.17,.46,2.45,'grille');
      }else for(const u of [W*.2,W*.8])cut(u,2.95,1.27,3.28);
     }else if(apt){
      for(const f of [.165,.395,.62,.85])cut(W*f,2.24,.16,2.47);
     }else{
      for(const u of [W*.2,W*.8])cut(u,2.95,.73,2.63);
      cut(C,3.1,.45,2.99,'loggia');
     }
     const fill=(a,c,l,r,color=wall)=>{
      if(c>a&&r>l)A((a+c)/2,(l+r)/2,inset,c-a,r-l,.2,color);
     };
     let cursor=0;
     for(const {u,w,a,c,type} of holes.sort((a,b)=>a.u-b.u)){
      const left=u-w/2,right=u+w/2;
      fill(cursor,left,lo,hi);fill(left,right,lo,a);fill(left,right,c,hi);
      cursor=right;
      const glass=(x,width,bottom,top,d)=>{
       glassSheet(q(x-width/2,bottom,d),q(x+width/2,bottom,d),top-bottom);
       for(const f of [-.5,0,.5])A(x+width*f,(bottom+top)/2,d+.04,.065,top-bottom,.1,metal);
       for(const v of [bottom,top])A(x,v,d+.06,width+.14,.09,.15,metal);
      };
      if(type==='window')glass(u,w,a,c,inset);
      else if(type==='garage'){
       A(u,(a+c)/2,-.09,w,c-a,.1,'#c4bca7');
       for(let m=1;m<6;m++)A(u,a+m*.4,-.02,w,.027,.04,'#968e7c');
      }else if(type==='grille'){
       for(let m=0;m<=16;m++)A(left+w*m/16,(a+c)/2,0,.04,c-a,.05,metal);
      }else{
       for(const x of [left,right])A(x,(a+c)/2,-.5,.16,c-a,1,wall);
       A(u,c-.06,-.5,w,.12,1,wall);
       if(type==='door'){
        const rise=apt?0:.96;
        A(u,a+rise/2-.05,-.5,w,rise+.1,1,trim);
        A(u,(a+rise+c)/2,-1,w,c-a-rise,.12,'#56433a');
        for(const f of [-1,1]){
         A(u+f*w*.25,a+rise+1.55,-.91,w*.29,.48,.05,'#877465');
         A(u+f*.11,a+rise+.97,-.86,.05,.24,.07,'#bda66d');
        }
       }else{
        const arc=m=>q(u-w/2*Math.cos(m*Math.PI/18),c-.91+.91*Math.sin(m*Math.PI/18),.08);
        for(let m=0;m<18;m++){
         const l=arc(m),r=arc(m+1);
         quad(l,[l[0],c,l[2]],[r[0],c,r[2]],r,wall);
        }
        // Close the recessed back wall around the two narrow panes.
        A(u,a+.22,-1,w,.44,.16,wall);
        A(u,c-.5,-1,w,1,.16,wall);
        A(u,(a+c-.56)/2,-1,.89,c-a-1.44,.16,wall);
        for(const f of [-1,1]){
         A(u+f*(w/2+1.015)/2,(a+c-.56)/2,-1,w/2-1.015,c-a-1.44,.16,wall);
         glass(u+f*.73,.57,a+.44,c-1,-1);
        }
        A(u,a+.16,0,w,.32,.38,metal);
        A(u,a+.83,0,w+.2,.12,.34,metal);
        for(let m=0;m<14;m++)A(left+.1+m*.22,a+.51,0,.08,.56,.1,trim);
       }
      }
     }
     fill(cursor,L,lo,hi);
    }
   });
   if(apt){
    for(const level of [3,6.12]){
     const a=y+level;
     B(C,a-.09,-.58,W+.17,.19,1.53,trim);
     for(const u of [C])B(u,a+1.53,-.63,.14,3.1,1.45,wall);
     for(let m=0;m<=8;m++)B(W*m/8,a+.55,.09,.055,1.1,.06,metal);
     for(let m=0;m<=7;m++)B(C,a+.12+m*.14,.09,W,.035,.05,metal);
     for(const side of [.09,W-.09])B(side,a+1.53,-.63,.17,3.1,1.35,wall);
     for(const f of [.27,.74])for(let m=0;m<11;m++)
      B(W*f,a+.15+m*.255,-1.13,1.08,.23,.12,m%2?'#a08c71':'#958572');
    }
    B(C,t,-.6,W+.25,.22,1.66,trim);

    for(let m=0;m<8;m++){
     const d=.25+.5*m;
     B(entry,grade(entry,d)-.07,d,1.44,.19,.51,'#aba597');
     B(W*.68,grade(W*.68,d)+.012,d,3.1,.05,.51,'#8f9089');
    }
   }else{
    const roof='#eceae0',ridge=t+1.94;
    const l=p(-.52,t,.55),r=p(W+.52,t,.55),u=p(W+.52,t,-D-.55),v=p(-.52,t,-D-.55);
    const f=p(C,ridge,-C),g=p(C,ridge,C-D);
    tri(l,f,r,roof);quad(r,f,g,u,roof);tri(u,g,v,roof);quad(v,g,f,l,roof);
    B(C,t,.02,W+1.1,.2,1.08,trim);
    B(W*.77,t+.67,-D*.68,.61,2.31,.73,'#ad8667');
    B(C,y+4,.31,3.7,.23,1.12,metal);
    const low=grade(C,2.85);
    for(let m=0;m<8;m++){
     const top=low+(y+.96-low)*(8-m)/8;
     B(C,(top+low)/2-.21,.18+m*.35,3.04,top-low+.42,.36,'#a39b97');
     for(const s of [-1,1]){
      if(m%3===0)B(C+s*1.54,top+.43,.18+m*.35,.05,.9,.05,metal);
      if(m===0)limb([C+s*1.54,top+.87,.18],[C+s*1.54,low+.87,2.98],.043,.043,metal);
     }
    }
   }
   // The two broadleaf crowns flank the duplex. Branching and species inferred.
   function crown(u,d,h,r,red){
    const base=grade(u,d),wood='#594539';
    const palette=red?['#493538','#614345','#844b50','#ae6263']:['#263d2c','#345336','#536c3c','#73864b'];
    const fork=[u+.06,base+h*.29,d-.08];
    limb([u,base-.19,d],fork,.16*r,.085*r,wood);
    for(let j=0;j<6;j++){
     const a=j*2.4,ca=Math.cos(a),sa=Math.sin(a);
     limb([u,base+.27,d],[u+ca*r*.4,base-.07,d+sa*r*.35],.075*r,.014,wood);
     const tip=[u+r*.51*ca,base+h*(.47+.07*(j%3)),d+r*.42*sa];
     limb(fork,tip,r*.07,.038,wood);
     for(let k=0;k<3;k++){
      const angle=a+k*2.1,x=tip[0]+r*.34*Math.cos(angle),z=tip[2]+r*.27*Math.sin(angle);
      const v=tip[1]+h*(.09+.06*k);
      limb(tip,[x,v,z],.041,.012,wood);
      for(let n=0;n<15;n++){
       const phi=n*2.4+j,spread=r*.38*Math.sqrt(n/15);
       const U=x+spread*Math.cos(phi),V=v+.22*r*Math.sin(phi*3),D0=z+spread*Math.sin(phi);
       const l=r*(.13+.052*Math.cos(phi)),tint=palette[(j+k+n)%4];
       const top=p(U+.04,V+l,D0),bottom=p(U-.04,V-l,D0);
       const edge=m=>p(U+l*Math.cos(phi+m*2.094),V,D0+l*Math.sin(phi+m*2.094));
       for(let m=0;m<3;m++){
        tri(top,edge(m),edge(m+1),tint);
        tri(bottom,edge(m+1),edge(m),palette[(j+n)%2]);
       }
      }
     }
    }
   }
   if(apt)crown(W*.37,2.65,2.75,1.26,false);
   else{
    crown(W*.88,2.51,6.15,1.95,false);
    crown(W*.17,2.23,4.62,1.64,true);
   }
   // Planted front strips. Leave existing street trees and driveways clear.
   for(const u of (apt?[W*.39,W*.92]:[W*.18,W*.82])){
    for(let m=0;m<6;m++){
     const d=.4+m*.55;
     B(u,grade(u,d)-.09,d,apt?1.8:3.4,.22,.56,apt?'#637447':'#495e36');
    }
    for(let m=0;m<9;m++){
     const a=u+.62*Math.sin(m*2.4),d=1.33+.5*Math.cos(m*2.4),base=grade(a,d);
     for(let n=0;n<3;n++){
      const w=.7-.13*n;
      B(a,base+.27+n*.24+.12*Math.sin(m),d,w,.36,w,['#364d31','#4c6537','#687947'][n]);
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'parker-'+way,height,draw,blockedAt});
 });
}
