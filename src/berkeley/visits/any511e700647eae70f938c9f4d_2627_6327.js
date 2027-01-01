// Rochdale, OSM ways / Esri World Imagery / BSC 2019-03/rochdale-profile.jpg.
// Courtyard shingle, galleries and grass observed. Bay rhythm, entries,
// grades between samples, penthouse heights and understory inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';
const wings=[
 [183688276,3277,2137,3432,2191,0,1],
 [183688471,3298,2197,3368,2235,0,-1],
 [183688472,3246,2163,3295,2242,1,0]
];
const cedar=['#866047','#977357','#a38363','#90694d'],iron='#344344';
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [way,l,t,r,b,nx,nz] of wings){
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length<6)continue;
   const xs=[],zs=[];
   for(const [x,z] of h.rim[0]){
    xs.push((x/frame.span+frame.ox-i)*4096);
    zs.push((z/frame.span+frame.oz-j)*4096);
   }
   if(Math.max(Math.abs(Math.min(...xs)-l),Math.abs(Math.max(...xs)-r),
      Math.abs(Math.min(...zs)-t),Math.abs(Math.max(...zs)-b))<3)matches.push({cell,h});
  }
  if(matches.length!==1)continue;
  const [{cell,h}]=matches;
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const ring=h.rim[0].slice();
  if(ring.reduce((s,[x,z],k)=>{const [a,c]=ring[(k+1)%ring.length];return s+x*c-a*z},0)<0)ring.reverse();
  const sides=ring.map(([x,z],k)=>{
   const [a,c]=ring[(k+1)%ring.length],L=Math.hypot(a-x,c-z);
   const dx=(a-x)/L,dz=(c-z)/L;
   return {x,z,L,dx,dz,court:dz*nx-dx*nz>.85};
  });
  if(sides.some(s=>s.L<.01))continue;
  const front=sides.filter(s=>s.court&&s.L>4).sort((a,b)=>b.L-a.L)[0];
  if(!front)continue;
  const blockedAt=(x,z)=>sides.some(s=>{
   const a=x-s.x,c=z-s.z,u=a*s.dx+c*s.dz,d=a*s.dz-c*s.dx;
   if(u<-.1||u>s.L+.1)return false;
   const offset=Math.abs(u-s.L/2);
   if(s===front&&offset<.94)return false;
   return Math.abs(d)<.15||s===front&&offset<1.1&&d<0&&d>-.85;
  });
  function draw(build,kit){
   const {T,tri,ground}=kit,Y=build.base,H=build.eave;
   const roof=ring.map(([x,z])=>[x,H,z]);
   for(const [a,b,c] of T.ShapeUtils.triangulateShape(ring.map(([x,z])=>new T.Vector2(x,z)),[]))
    tri(roof[a],roof[c],roof[b],way===183688276?'#bab7aa':'#d4ccba');
   for(const [k,s] of sides.entries()){
    const {x,z,L,dx,dz,court}=s,{band:B,p}=surface(x,z,dx,dz,kit);
    const grade=(u,d)=>{const [a,,c]=p(u,0,d);return ground(a,c)};
    const mid=L/2,base=Math.min(Y,grade(0,0),grade(L,0))-.32;
    function wall(a,b,low){
     if(b<=a)return;
     B((a+b)/2,(H+low)/2,-.11,b-a,H-low,.22,cedar[k%4]);
     for(let y=Y+.12;y<H;y+=.24)if(y>low)
      {
       B((a+b)/2,y,.008,b-a,.032,.032,cedar[(k+1)%4]);
       if(court&&y<Y+5.9){
        const row=Math.round((y-Y)/.24);
        for(let j=0;j<(b-a)/.34;j++){
         const left=a+j*.34+.16*(row%2),right=Math.min(b,left+.33);
         if(right<=left||((j+row*3)%5)>1)continue;
         const tint=['#a98460','#78553e','#bc956d'][(j+row)%3];
         const A=p(left,y+.02,.025),C=p(right,y+.02,.025);
         const D=p(right,y+.22,.013),E=p(left,y+.22,.013);
         tri(A,D,C,tint);tri(A,E,D,tint);
        }
       }
      }
    }
    if(s===front){
     const g=grade(mid,0);
     wall(0,mid-1.05,base);wall(mid+1.05,L,base);wall(mid-1.05,mid+1.05,g+2.43);
     for(const sign of [-1,1]){
      B(mid+sign*1.01,g+1.22,-.42,.1,2.44,.84,iron);
      B(mid+sign*.84,g+1.16,-.78,.3,2.32,.07,'#506269');
     }
     B(mid,g+2.44,.08,2.34,.13,1.95,iron);
     for(let q=0;q<6;q++)B(mid,grade(mid,.2+q*.42)+.018,.2+q*.42,1.95,.058,.43,'#b6ae9c');
    }else wall(0,L,base);
    B(mid,H+.13,-.09,L+.04,.27,.22,'#ddd8ca');
    B(mid,H+.28,-.09,L+.08,.052,.29,iron);
    if(L<2.3)continue;
    const count=Math.max(1,Math.round(L/3.25)),w=L/count;
    for(let m=0;m<count;m++){
     const u=(m+.5)*w;
     for(let floor=0;floor<3;floor++){
      if(s===front&&!floor&&Math.abs(u-mid)<1.05+w*.5)continue;
      const y=Y+floor*3.02,deck=court&&floor===1&&w>2.65;
      const sill=y+(deck?.16:.89),high=y+2.39;
      B(u,(sill+high)/2,.056,w*.69,high-sill,.09,iron);
      for(const sign of [-1,1])B(u+sign*w*.164,(sill+high)/2,.115,w*.305,high-sill-.14,.04,
        (k+m+floor)%3?'#52666c':'#89928c');
      B(u,sill,.12,w*.73,.08,.24,'#c0b09a');
      if(deck){
       B(u,y+.03,.58,w,.17,1.22,'#82634c');
       B(u,y+1.11,1.15,w,.065,.07,iron);
       for(let v=.07;v<w;v+=.155)B(u-w/2+v,y+.59,1.15,.031,1.03,.035,iron);
       for(const sign of [-1,1])B(u+sign*(w/2-.05),y+1.47,.59,.11,2.91,1.17,cedar[k%4]);
      }
     }
     if(s===front&&Math.abs(u-mid)>w*.5+1.1){
      B(u,grade(u,1.4)+.005,1.4,w-.04,.05,2.24,'#73844b');
      for(let q=0;q<4;q++){
       const a=u+(q-1.5)*.39,d=.65+.2*(q%2);
       const foot=grade(a,d),top=foot+.54+.11*((q+m)%3);
       B(a,foot+.15,d,.065,.32,.065,'#604832');
       for(let layer=0;layer<2;layer++){
        const radius=layer?.26:.38,level=top-.34+layer*.19;
        const tip=p(a+.08*layer,level+.26,d);
        const edge=j=>p(a+radius*Math.cos(j*.785398),level+.046*(j%2),d+radius*Math.sin(j*.785398));
        for(let j=0;j<8;j++){
         const tint=['#567338','#6b873f','#82954c','#486533'][(q+layer+j)%4];
         tri(edge(j+1),edge(j),tip,tint);
         tri(edge(j),edge(j+1),p(a,foot+.05,d),'#394e2b');
        }
       }
      }
     }
    }
    if(L>9&&!court){
     const width=Math.min(4.1,L*.32);
     B(mid,H+.48,-width*.5-.45,L*.83,.96,width,'#77736a');
     B(mid,H+1,-width*.5-.45,L*.85,.12,width+.17,'#494f4c');
    }
   }
  }
  replaceDefault(cell,h,{id:'rochdale-'+way,height:9.25,draw,blockedAt});
 }
}
