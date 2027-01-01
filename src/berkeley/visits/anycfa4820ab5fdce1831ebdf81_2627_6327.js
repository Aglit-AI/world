// Berkeley Way at Henry. OpenStreetMap contributors, Google aerial and Street View
// (July 2024 apartments, March 2020 station). Rear openings, Henry entry,
// scaffolded bays, planting species and vertical dimensions are inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [227618089,11.6,5,[[1448,390],[1469,387],[1480,453],[1472,454],[1472,458],[1463,459],[1462,455],[1459,455]]],
 [227618090,7.4,1,[[1485,436],[1508,432],[1512,459],[1489,462]]],
 [227634068,7.8,8,[[1562,431],[1554,378],[1540,380],[1538,367],[1565,363],[1567,376],[1618,368],[1627,427],[1585,434],[1586,441],[1572,443],[1570,430]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,height,door,pins],index)=>{
  const points=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pins.length)continue;
   const ring=points.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(a-x,b-z)<.84));
   if(ring.every(Boolean)&&new Set(ring).size===pins.length)hits.push({cell,h,ring});
  }
  if(hits.length!==1)return;
  const {cell,h,ring}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const station=index===2,tall=index===0;
  const sides=ring.map(([x,z],k)=>{
   const [a,b]=ring[(k+1)%ring.length],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  const entry=sides[door].l*.5;
  function blockedAt(x,z){
   return sides.some(({x:a,z:b,dx,dz,l},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(k===door&&Math.abs(u-entry)<.82){
     const jamb=Math.abs(u-entry)>.71&&d<.02&&d>-.7;
     const leaf=Math.abs(u-entry+.65)<.055&&d<-.07&&d>-1.29;
     return jamb||leaf;
    }
    if(tall&&k===2&&u>0&&u<l&&Math.abs(d-1.2)<.09)return true;
    return u>-.08&&u<l+.08&&Math.abs(d)<.15;
   });
  }
  function draw(b,kit){
   const {tri,ground}=kit,base=b.base,top=b.eave;
   const wall=['#d4b492','#e4daca','#e4e7e6'][index],trim=tall?'#ac8969':'#f4f1e9';
   const metal='#495153';
   const roof=ring.map(([x,z])=>[x,top,z]);
   const faces=[[[7,0,1],[7,1,2],[7,2,3],[3,4,5],[3,5,6],[7,3,6]],[[3,0,1],[3,1,2]],[[11,0,1],[1,2,3],[1,3,4],[11,1,4],[11,4,5],[11,5,6],[11,6,7],[11,7,8],[11,8,9],[11,9,10]]][index];
   for(const [a,c,d] of faces){
    tri(roof[a],roof[d],roof[c],'#deddd6');
    tri(roof[a],roof[c],roof[d],'#ccc6bc');
   }
   sides.forEach(({x,z,dx,dz,l},k)=>{
    const {band:B,p}=surface(x,z,dx,dz,kit);
    const g=(u,d)=>{const [a,,c]=p(u,0,d);return ground(a,c)};
    const panel=(a,c,y,t,color=wall)=>{if(c>a&&t>y)B((a+c)/2,(t+y)/2,-.1,c-a,t-y,.2,color)};
    const foot=Math.min(base,g(0,0),g(l,0))-.35;
    const holes=[];
    function buildWall(){
     const cuts=[...new Set([0,l,...holes.flatMap(h=>h.slice(0,2))])].sort((a,b)=>a-b);
     for(let i=1;i<cuts.length;i++){
      const a=cuts[i-1],c=cuts[i];
      let y=foot;
      for(const [,,low,high] of holes.filter(([left,right])=>left<c&&right>a).sort((a,b)=>a[2]-b[2])){
       panel(a,c,y,low);
       y=Math.max(y,high);
      }
      panel(a,c,y,top);
     }
    }
    function windowAt(u,y,w,H,pair=false){
     const a=u-w/2,c=u+w/2,low=y-H/2,high=y+H/2;
     holes.push([a,c,low,high]);
     kit.glassSheet(p(a,low,-.1),p(c,low,-.1),H);
     const frameColor=station?metal:trim;
     for(const x of [a,c])B(x,y,-.055,.075,H,.16,frameColor);
     for(const h of [low,high])B(u,h,-.055,w+.08,.075,.16,frameColor);
     if(pair)B(u,y,-.05,.085,H,.13,frameColor);
     if(!station){
      const split=y+H*.16;
      B(u,split,-.055,w,.045,.105,trim);
      if(!tall)for(const offset of pair?[-.25,.25]:[0])
       B(u+w*offset,(split+high)/2,-.055,.033,high-split,.1,trim);
      B(u,low-.045,.04,w+.16,.09,.23,trim);
     }
    }
    B(l/2,top+.12,-.08,l+.08,.26,.21,wall);
    B(l/2,top+.27,-.08,l+.14,.06,.3,trim);
    if(station&&k===7){
     const span=l/4;
     for(let n=0;n<4;n++){
      const u=(n+.5)*span,H=n?4.85:3.55,w=span-.54;
      holes.push([u-w/2,u+w/2,foot,base+H]);
      B(u,(base+H+foot)/2,-.24,w,base+H-foot,.09,'#878a83');
      for(let v=.18;v<H;v+=.2)B(u,base+v,-.18,w,.022,.035,'#717773');
      if(n)windowAt(u,base+6.1,w,1.27,true);
      else windowAt(u,base+5.9,.54,1.5);
      // Follow the apron across the slope. Paint shares the paving's grade.
      const edge=n*span;
      for(let row=0;row<4;row++){
       const point=(a,d,lift)=>p(a,g(a,d)+lift,d);
       const strip=(a,c,lift,color)=>{
        const A=point(a,row,lift),B=point(c,row,lift);
        const C=point(c,row+1,lift),D=point(a,row+1,lift);
        tri(A,B,C,color);tri(A,C,D,color);
       };
       for(let col=0;col<5;col++)
        strip(edge+col*span/5,edge+(col+1)*span/5,.018,'#bdb5a8');
       strip(edge+.045,edge+.115,.026,'#d79c4d');
      }
     }
     for(let a=0;a<3;a++)for(let m=0;m<6;m++)
      B((a+.55)*span,top+.08,-3-m*3.85,1.02,.19,1.49,'#87949a');
     return buildWall();
    }
    if(k===door){
     const y=g(entry,.05),head=y+2.45;
     holes.push([entry-.82,entry+.82,foot,head]);
     for(const s of [-1,1])B(entry+s*.77,y+1.22,-.34,.11,2.45,.7,metal);
     B(entry,head+.05,.1,2.04,.13,1.44,trim);
     B(entry,y-.035,-.22,1.55,.075,1.12,'#a69e90');
     B(entry-.65,y+1.13,-.68,.09,2.26,1.22,'#73543d');
    }
    if(station&&k===9){
     windowAt(l*.5,base+2.32,l*.67,1.65,true);
     for(const f of [.21,.79])windowAt(l*f,base+6.5,l*.22,.7);
    }else if(!station){
     const count=Math.max(1,Math.round(l/(tall?3.22:3.65)));
     for(let n=0;n<count;n++){
      const u=(n+.5)*l/count;
      if(l/count<1.75)continue;
      for(let level=0;level<(tall?3:2);level++){
       if(k===door&&!level&&Math.abs(u-entry)<1.75)continue;
       const y=base+(tall?3.55+level*3:2.32+level*3.25);
       const wide=!tall&&n%2===1;
       windowAt(u,y,Math.min(l/count-.42,wide?2.46:1.24),tall?1.77:wide?1.49:1.04,wide);
       if(tall&&[2,5].includes(k)){
        B(u,y-.51,.26,1.47,.05,.06,metal);
        for(let a=-.66;a<.7;a+=.14)B(u+a,y-.75,.26,.022,.49,.024,metal);
       }
      }
     }
    }else if(k===0||k===6||k===5){
     for(let u=2;u<l-1;u+=3.9)windowAt(u,base+5.91,1.68,.89,true);
    }
    buildWall();
    if(tall&&k===2){
     for(let a=.07;a<l;a+=.15)B(a,g(a,1.2)+.93,1.2,.14,1.86,.08,'#b7764c');
    }
    if((!index&&k===7)||(index===1&&k===2)||(station&&k===0)){
     const length=station?l:Math.min(l,3);
     for(let u=.35;u<length;u+=.46){
      const y=g(u,.47);
      B(u,y,.47,.48,.07,.74,'#806b50');
      for(let n=0;n<9;n++){
       const a=n*2.4,r=.24+.1*Math.sin(3*u+n),d=.47+r*Math.sin(a);
       tri(p(u-.16,y,d),p(u+r*Math.cos(a),y+.49+.21*Math.sin(n+u),d+.17),p(u+.16,y,d+.03),['#64753e','#465c36','#819052'][n%3]);
      }
     }
    }
   });
  }
  replaceDefault(cell,h,{id:'henry-berkeley-'+way,height,draw,blockedAt});
 });
}
