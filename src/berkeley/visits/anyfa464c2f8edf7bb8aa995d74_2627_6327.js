// University Avenue. OSM 43179493 and entrance roof 452354087.
// Street View July 2024 and March 2025, Google satellite, Commons UC_Theatre,Berkeley.jpg.
// Heights, flank finishes, clerestory depth and mechanical sizes inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 const X=(i-frame.ox+1493.066/4096)*frame.span,Z=(j-frame.oz+713.186/4096)*frame.span;
 const hits=[];
 for(const cell of data.cells.values())for(const h of cell.houses){
  if(h.rim?.length!==1)continue;
  const r=[[-38.8,6.2],[4.7,-.7],[8.6,42.5],[-34.9,49.3]].map(([a,c])=>
    h.rim[0].find(([x,z])=>Math.hypot(x-X-a,z-Z-c)<1.25));
  if(r.every(Boolean))hits.push({cell,h,r});
 }
 if(hits.length!==1)return;
 const {cell,h,r}=hits[0];
 if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
 const sides=r.map(([x,z],k)=>{
  const [a,c]=r[(k+1)%4],l=Math.hypot(a-x,c-z);
  return {x,z,l,dx:(a-x)/l,dz:(c-z)/l};
 });
 const W=sides[0].l,F=W-9.6,M=F+4.8;
 const shops=[0,.15,.30,.44,.54,.69,.84,1].map(f=>F*f);
 const doors=shops.slice(1).map((u,k)=>[(shops[k]+u)/2,.75]);
 doors.push([M,2.96]);
 function blockedAt(x,z){
  return sides.some(({x:a,z:c,dx,dz,l},k)=>{
   const u=(x-a)*dx+(z-c)*dz,d=(x-a)*dz-(z-c)*dx;
   if(u<-.1||u>l+.1)return false;
   if(k)return Math.abs(d)<.15;
   const gap=doors.find(([v,w])=>Math.abs(v-u)<w+.09);
   if(!gap)return Math.abs(d)<.15;
   const off=Math.abs(u-gap[0]);
   return d<.1&&d>-1.2&&off>gap[1]-.07||
     Math.abs(d+1.1)<.1&&gap[0]===M&&off<.48;
  });
 }
 function draw(b,kit){
  const {ground,tri,quad,signs}=kit;
  const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
  const {band:B,p}=face(sides[0]),{dx,dz}=sides[0];
  const black='#242429',gold='#d2a157',brick='#a46647',cream='#e0cdb0',glass='#526471';
  const grade=u=>{const [x,,z]=p(u,0,0);return ground(x,z)};
  const y=grade(M),top=Math.max(b.eave,y+10.8),roof=top-2;
  const sign=(u,v,d,l,name,tint=black)=>{
   const [a,,c]=p(u,0,0);
   signs.push({name,engraved:true,light:true,theme:{tint},projection:d,
    plaque:v,letterHeight:.28,front:{a,c,nx:dz,nz:-dx,l}});
  };
  // The rear hall rises above the strip of two-storey shops.
  const cross=(t,v)=>[0,1].map(k=>{
   const [x,z]=r[k],[a,c]=r[3-k];return [x+(a-x)*t,v,z+(c-z)*t];
  });
  function deck(t,u,v,w,color){
   const [a,c]=cross(t,v),[e,f]=cross(u,w);
   quad(a,e,f,c,color);
  }
  deck(0,.33,roof,roof,'#aaa9a4');
  deck(.33,.33,roof,top,'#827876');
  deck(.33,.66,top,top+.85,'#969599');
  deck(.66,1,top+.85,top,'#bab9b7');
  for(let k=1;k<4;k++){
   const s=sides[k],{band,p:q}=face(s),lo=b.base-2;
   const wall=(a,c,v)=>band((a+c)/2,(lo+v)/2,-.09,c-a,v-lo,.18,'#aa8773');
   if(k===2)wall(0,s.l,top);
   else{
    const split=s.l*(k===1?.33:.67);
    wall(0,split,k===1?roof:top);wall(split,s.l,k===1?top:roof);
    tri(q(k===1?split:0,top,0),q(s.l*(k===1?.66:.34),top+.85,0),q(k===1?s.l:split,top,0),'#aa8773');
   }
  }
  for(let n=0;n<6;n++){
   B(5+6*n,roof+.22,-2,1.35,.45,1.1,'#d4d1c5');
   B(5+6*n,top+1,-28,1.22,.46,1.56,'#737782');
  }
  for(const u of [27,33])B(u,top+.62,-19,1.2,1.15,6,'#858991');
  const lintel=y+4.15;
  B(F/2,(lintel+roof+.48)/2,-.12,F,roof+.48-lintel,.24,brick);
  for(let v=lintel+.11;v<roof+.42;v+=.16)B(F/2,v,.01,F,.014,.025,'#c08a68');
  for(const v of [roof-.48,roof-.13]){
   B(F/2,v,.08,F,.13,.26,black);B(F/2,v+.09,.13,F,.075,.32,cream);
  }
  for(let n=0;n<20;n++){
   const u=(n+.5)*F/20,v=lintel+1.96;
   B(u,v,.047,.94,2.18,.1,black);B(u,v,.113,.79,2,.05,n%3?glass:'#889899');
   for(const h of [-1.06,.61,.97])B(u,v+h,.16,.95,.061,.12,cream);
  }
  B(M,(top+.45+y+3)/2,-.15,9.6,top+.45-y-3,.3,cream);
  B(M,roof+.98,-.24,9.6,2,.32,cream);
  B(M,top+.44,0,9.7,.11,.41,black);
  for(const v of [top-.62,top-1.5])B(M,v,.08,9.62,.1,.24,black);
  for(let n=0;n<10;n++){
   const u=F+.48+n*.96;
   B(u,top-1,.18,.39,.68,.24,gold);
   tri(p(u-.19,top-1.34,.31),p(u+.19,top-1.34,.31),p(u,top-1.49,.31),gold);
  }
  B(M,y+6.15,.04,6.3,2.08,.16,gold);
  for(let n=-2;n<=2;n++){
   B(M+n*1.17,y+6.1,.17,1.17,1.74,.14,'#792f36');
   B(M+n*1.17,y+6.1,.26,1.05,1.51,.06,glass);
  }
  B(M,y+7.65,.15,1.32,.91,.32,black);
  sign(M,y+7.65,.33,1.15,'UC');
  doors.forEach(([u,w],k)=>{
   const main=k===7,left=main?F:shops[k],right=main?W:shops[k+1];
   const g=grade(u),v=main?y+3:lintel,head=Math.min(g+2.64,v-.11);
   const tint=main||k>=4?black:k===1?'#25544d':'#886d59';
   B(u,(head+v)/2,-.11,right-left,v-head,.23,tint);
   B(u,head,-.53,2*w,.12,1.18,black);
   for(const side of [-1,1]){
    const width=(right-left)/2-w,c=u+side*(w+width/2);
    B(c,(head+g-.7)/2,-.12,width,head-g+.7,.24,main?'#c19864':brick);
    B(c,g+1.45,.04,width-.17,main?1.8:2.34,.1,main?cream:black);
    B(c,g+1.45,.105,width-.3,main?1.62:2.14,.055,glass);
    B(c,g+1.45,.15,.05,1.65,.06,black);
    if(main)for(let m=-1;m<=1;m++)B(c,g+1.45+m*.49,.17,.88,.35,.05,['#994337','#333647','#a99260'][m+1]);
    B(u+side*w,g+1.27,-.55,.12,2.8,1.12,tint);
    B(u+side*(w-.08),g+1.27,-1.09,.08,2.66,.09,gold);
   }
   if(main)B(u,g+1.24,-1.08,.94,2.68,.24,black);
   if(k===1)for(let n=0;n<6;n++)B(u,g+3.96-n*.13,.11+n*.17,right-left,.18,.21,tint);
   if(k===0||k===2)sign(u,g+3.52,.09,right-left-.4,k?'FAST IMAGING':'Stone Room',tint);
  });
  B(F-1.9,lintel+.77,.49,3.5,.12,1,black);
  B(F-1.9,lintel+1.62,.93,3.5,.06,.06,black);
  for(let n=0;n<=19;n++)B(F-3.6+n*.18,lintel+1.2,.93,.032,.84,.032,black);
  // Tapered marquee over the open lobby. No event listings.
  for(const v of [3.18,5.56])quad(p(M-3.5,y+v,0),p(M-1.23,y+v,3.46),p(M+1.23,y+v,3.46),p(M+3.5,y+v,0),black);
  for(const side of [-1,1]){
   const [x,,z]=p(M+side*3.5,0,0),[a,,c]=p(M+side*1.23,0,3.46),l=Math.hypot(a-x,c-z);
   const {band}=surface(x,z,(a-x)/l,(c-z)/l,kit);
   band(l/2,y+4.37,0,l,2.38,.15,black);
   for(const v of [3.23,5.51])band(l/2,y+v,0,l,.1,.23,'#535967');
  }
  B(M,y+4.37,3.46,2.53,2.4,.16,black);
  sign(M,y+4.79,3.56,2.42,'THE UC THEATRE');
  B(M,y+4.45,3.56,2.42,.07,.04,gold);
  sign(M,y+4.14,3.56,2.41,'TAUBE FAMILY MUSIC HALL');
  for(let n=-5;n<=5;n++)B(M+n*.51,y+2.87,.09,.37,.08,.08,gold);
 }
 replaceDefault(cell,h,{id:'uc-theatre-43179493',height:10.8,draw,blockedAt});
}
