// Addison at Milvia. OSM ways, Google Maps aerial, Berkeley Rep and Regus photos.
// Height, mechanical plant, rear elevations and tree species inferred.
import {replaceDefault,installed} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';
const sites=[
 [1194204928,23.6,[[1466,897],[1424,904],[1417,839],[1416,826],[1454,820],[1458,852],[1465,851],[1469,873],[1468,873],[1469,884],[1464,885]]],
 [43001991,12.3,[[1424,904],[1358,911],[1351,846],[1417,839]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [id,height,pins] of sites){
  const target=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const ring=h.rim[0],near=([x,z],[a,b])=>Math.hypot(x-a,z-b)<frame.span/8192;
   const corners=target.map(t=>ring.find(q=>near(t,q)));
   // OpenFreeMap simplifies the nearly straight shared wall on some releases.
   if(id===1194204928&&!corners[2])corners.splice(2,1);
   if(corners.every(Boolean)&&new Set(corners).size===corners.length&&ring.every(q=>target.some(t=>near(t,q))))hits.push({cell,h,corners});
  }
  if(hits.length!==1)continue;
  const {cell,h,corners}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const med=id===1194204928;
  const walls=corners.map(([x,z],k)=>{
   const [a,b]=corners[(k+1)%corners.length],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  const L=walls[0].l,door=med?L*.82:L*.5,gap=med?1.5:2.55;
  const trees=med?[]:[.1,.27,.7,.91];
  const pots=med?[.337,.664]:[];
  function blockedAt(x,z){
   return walls.some(({x:a,z:b,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(!k&&pots.some(t=>Math.abs(u-t*L)<.32&&Math.abs(d-.49)<.32))return true;
    if(!k&&trees.some(t=>Math.hypot(u-t*L,d-2.7)<.22))return true;
    if(u<-.1||u>l+.1)return false;
    if(k)return Math.abs(d)<.19;
    const r=Math.abs(u-door);
    return r>gap&&Math.abs(d)<.19||Math.abs(r-gap)<.13&&d>=-1.2&&d<=.12||r<gap&&r>.95&&Math.abs(d+1.1)<.13;
   });
  }
  function draw(b,kit){
   const {T,tri,ground}=kit,base=b.base,top=b.eave;
   const wall=med?'#eee4d8':'#c89b75',rim=med?'#d8cabe':'#975f49',ink='#343237',glass=med?'#455462':'#313844';
   const roof=corners.map(([x,z])=>[x,top,z]);
   for(const [a,c,d] of T.ShapeUtils.triangulateShape(corners.map(([x,z])=>new T.Vector2(x,z)),[]))tri(roof[a],roof[d],roof[c],'#aba9a2');
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {band:B,p}=face(walls[0]);
   function pane(A,u,y,w,h,d=0){
    A(u,y,d,w,h,.13,ink);
    A(u,y,d+.07,w-.17,h-.17,.04,glass);
    A(u,y,d+.11,.065,h,.05,ink);
    A(u,y+h*.27,d+.11,w,.065,.05,ink);
    A(u,y-h/2,d+.07,w+.12,.1,.25,rim);
   }
   walls.forEach((s,k)=>{
    const A=face(s).band,l=s.l;
    A(l/2,top+.17,0,l+.06,.38,.28,wall);
    A(l/2,top+.38,0,l+.09,.08,.36,rim);
    const foot=k?base-1.5:base+3.45;
    A(l/2,(top+foot)/2,-.16,l,top-foot,.32,wall);
    if(!med&&k!==3){
     for(let f=0;f<3;f++){
      A(l/2,base+4*f+3.92,.035,l,.18,.21,rim);
      for(let n=0;n<9;n++){
       if(!k&&!f&&n===4)continue;
       const u=(n+.5)*l/9;
       pane(A,u,base+f*4+2.05,l/12,2.27);
       A(u-l/18,base+f*4+1.95,.04,.23,3.7,.14,'#d9b08a');
      }
     }
    }
    if(med&&k===corners.length-8)for(let f=0;f<5;f++)for(let n=1;n<=4;n++)pane(A,n*l/5,base+9+3.16*f,2,2.1);
   });
   for(const [a,c] of [[0,door-gap],[door+gap,L]])B((a+c)/2,base+.93,-.16,c-a,5.04,.32,wall);
   const [x,,z]=p(door,0,0),y=ground(x,z),head=base+3.45;
   for(const side of [-1,1]){
    B(door+side*gap,(head+y)/2,-.55,.16,head-y,1.15,rim);
    pane(B,door+side*(gap+.95)/2,(head+y)/2,gap-.95,head-y,-1.1);
    B(door+side*.97,(head+y)/2,-1.1,.09,head-y,.14,ink);
   }
   B(door,head-.28,-1.1,1.94,.56,.15,ink);
   B(door,y-.055,-.55,gap*2,.11,1.1,'#aaa49b');
   if(med){
    for(let n=0;n<3;n++)pane(B,L*(n+.5)/3,base+5.16,L*.29,2.65);
    pane(B,L*.5,base+1.68,L*.28,3.28);
    // Berkeley Rep frontage photo. Pot size and foliage are estimates.
    for(const t of pots){
     const u=t*L,[a,,c]=p(u,0,.49),g=ground(a,c);
     B(u,g+.21,.49,.49,.47,.49,'#826047');
     B(u,g+.46,.49,.6,.11,.6,'#ad815c');
     B(u,g+.52,.49,.52,.025,.52,'#503a2c');
     for(let n=0;n<15;n++){
      const r=n*2.4,h=.77+.32*(n%4)/3;
      const stem=p(u,g+.52,.49),leaf=(s,v,y)=>p(u+Math.cos(r)*s-Math.sin(r)*v,g+y,.49+Math.sin(r)*s+Math.cos(r)*v);
      const left=leaf(.17,-.068,h-.13),right=leaf(.17,.068,h-.13),tip=leaf(.32,0,h);
      const tint=['#586c37','#71894b','#395939'][n%3];
      tri(stem,left,right,tint);
      tri(left,tip,right,tint);
     }
    }
    const orange='#ba4829';
    for(let n=0;n<6;n++)for(let f=0;f<5;f++){
     const u=L*(.025+(n+.5)*.29/6);
     B(u,base+.34+f*.68,.07,L*.29/6,.68,.14,orange);
     B(u,base+.34+f*.68,.15,L*.29/6-.1,.56,.04,'#64767b');
    }
    B(L/2,base+6.94,.1,L,.52,.42,'#e0d2bc');
    // Small raised capitals on the lintel, read from Berkeley Rep's front view.
    const letters={M:[17,27,21,17,17],E:[31,16,30,16,31],D:[30,17,17,17,30],A:[14,17,31,17,17],K:[17,18,28,18,17],C:[15,16,16,16,15],N:[17,25,21,19,17],T:[31,4,4,4,4],R:[30,17,30,18,17]};
    [...'MEDAK CENTER'].forEach((ch,index)=>letters[ch]?.forEach((row,line)=>{
     for(let col=0;col<5;col++)if(row&(16>>col))B(L/2+(5.5-index)*.39+(2-col)*.052,base+6.94+(2-line)*.058,.33,.053,.059,.055,ink);
    }));
    for(const t of [.13,.284,.49,.644,.88])for(let f=0;f<5;f++){
     const u=t*L,v=base+7.55+3.16*f;
     pane(B,u,v+1.29,2.36,2.58);
     B(u,v,.34,2.54,.16,.89,orange);
     B(u,v+1,.76,2.52,.07,.08,ink);
     for(let m=-5;m<=5;m++)B(u+m*.24,v+.5,.76,.036,.98,.04,ink);
     for(const side of [-1,1])B(u+side*1.22,v+1,.4,.06,.06,.72,ink);
    }
   }
   for(let n=0;n<3;n++){
    B(L*.36+n*2.4,top+.52,-L*.49,1.95,1.04,2.8,'#858580');
    B(L*.36+n*2.4,top+1.06,-L*.49,2.03,.09,2.88,'#d5d3ca');
   }
   for(const t of trees){
    const u=t*L,[a,,c]=p(u,0,2.7),g=ground(a,c);
    B(u,g+.012,2.7,1.32,.04,1.28,'#635244');
    const limb=(a,b,r,s)=>{
     const point=([x,y,z],radius,i)=>p(x+radius*Math.cos(i*Math.PI/3),y,z+radius*Math.sin(i*Math.PI/3));
     for(let i=0;i<6;i++)kit.quad(point(a,r,i),point(b,s,i),point(b,s,i+1),point(a,r,i+1),'#685442');
    };
    const root=[u,g+.32,2.7],fork=[u+.06,g+2.43,2.68];
    limb([u,g-.06,2.7],root,.29,.17);
    limb(root,fork,.17,.118);
    for(let n=0;n<9;n++){
     const r=n*2.4,v=u+Math.cos(r)*1.08,d=2.7+Math.sin(r)*1.02,h=g+3.45+n*.25;
     const joint=[u+(v-u)*.55,g+2.92+n*.12,2.7+(d-2.7)*.55];
     limb(fork,joint,.078,.046);
     limb(joint,[v,h,d],.046,.019);
     for(const side of [-1,1])limb([v,h,d],[v+side*.55,h+.56,d+side*.28],.024,.009);
     const point=k=>p(v+1.28*Math.cos(k*Math.PI/4),h,d+1.15*Math.sin(k*Math.PI/4));
     for(let k=0;k<8;k++){
      tri(point(k+1),point(k),p(v,h+1.32,d),['#71854c','#778e57','#597343'][n%3]);
      tri(point(k),point(k+1),p(v,h-.91,d),'#526840');
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'addison-'+id,height,draw,blockedAt});
 }
}
