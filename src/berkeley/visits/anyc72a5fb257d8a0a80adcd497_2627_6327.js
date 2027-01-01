// Carleton Street, north side. OpenStreetMap contributors and March 2020 street views.
// Inferred heights, concealed entrances, side and rear windows, garden species and grades.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819915198,6.6,[[2704,3064],[2683,3067],[2678,3029],[2698,3026]]],
 [819915756,3.45,[[2722,3066],[2710,3068],[2702,3017],[2723,3014],[2730,3061],[2722,3062]]],
 [819914845,5.52,[[2759,3054],[2734,3057],[2728,3010],[2753,3007]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,height,pins],kind)=>{
  const pinsXZ=pins.map(([a,b])=>[(i-frame.ox+a/4096)*frame.span,(j-frame.oz+b/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pins.length)continue;
   const r=pinsXZ.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(x-a,z-b)<.78));
   if(r.every(Boolean)&&new Set(r).size===pins.length)hits.push({cell,h,r});
  }
  if(hits.length!==1)return;
  const {cell,h,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const sides=r.map(([x,z],k)=>{
   const [a,b]=r[(k+1)%r.length],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  const W=sides[0].l,door=W*[.17,.77,.1][kind],gap=.65;
  // Small yard trees only. Leave the public sidewalk and its surveyed trees untouched.
  const yard=kind===0?[[W*.77,3,3.6]]:kind===2?[[W*.37,3.5,6.3],[W*.89,3.1,5.7]]:[];
  function blockedAt(x,z){
   return sides.some(({x:a,z:b,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.07||u>l+.07)return false;
    if(k)return Math.abs(d)<.105;
    if(yard.some(([a,b])=>Math.hypot(u-a,d-b)<.17))return true;
    const off=Math.abs(u-door);
    return Math.abs(d)<.105&&off>gap||d<0&&d>-1&&Math.abs(off-gap)<.07||
     kind===2&&Math.abs(u-W*.52)<.56&&d>0&&d<.51;
   });
  }
  function draw(b,kit){
   const {ground,tri}=kit,base=b.base,top=b.eave;
   const wall=['#e4c99a','#597276','#995d3c'][kind],trim=['#fff1d4','#51372e','#888857'][kind];
   const roof=['#696849','#473a35','#685e51'][kind],floors=kind===1?1:2;
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {band:B,p}=face(sides[0]);
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   for(const [u,d,H] of yard){
    const g=grade(u,d),bark=kind?'#b6ae93':'#655441';
    const point=(x,y,z)=>p(u+x,g+y,d+z);
    function limb(a,b,r,t){
     const ring=(q,k,i)=>point(q[0]+k*Math.cos(i),q[1],q[2]+k*Math.sin(i));
     for(let j=0;j<5;j++){
      const l=j*1.25663706,m=(j+1)*1.25663706;
      const v=ring(a,r,l),w=ring(a,r,m),x=ring(b,t,l),y=ring(b,t,m);
      const c=j<2?'#786958':bark;
      tri(v,w,x,c);tri(x,w,y,c);
     }
    }
    const root=[0,-.1,0],neck=[.04,.32,0],fork=[-.09,H*.42,.04];
    limb(root,neck,.23,.117);limb(neck,fork,.117,.083);
    let start=fork;
    for(let j=0;j<6;j++){
     const angle=j*2.4+u,dx=Math.cos(angle),dz=Math.sin(angle);
     const end=[-.09+.035*j,H*(.51+.085*j),.04-.026*j];
     limb(start,end,.083-.011*j,.072-.011*j);
     const spread=1.06-.09*j;
     const elbow=[start[0]+dx*spread*.56,start[1]+.41,start[2]+dz*spread*.56];
     limb(start,elbow,.042,.024);
     for(const side of [-1,1]){
      const tip=[elbow[0]+.34*dx+side*.26*dz,elbow[1]+H*.12,elbow[2]+.34*dz-side*.26*dx];
      limb(elbow,tip,.024,.007);
      for(let k=0;k<10;k++){
       const a=k*2.4+j,x=tip[0]+.36*Math.sin(a),z=tip[2]+.32*Math.cos(a),y=tip[1]+.13*(k%4);
       const v=point(x,y,z),w=point(x+.17*dx,y+.19,z+.17*dz);
       tri(v,point(x-.15*dz,y+.09,z+.15*dx),w,k%2?'#829644':'#536d36');
       tri(w,point(x+.12*dz,y+.05,z-.12*dx),v,k%3?'#6d8839':'#99aa58');
      }
     }
     start=end;
    }
   }
   sides.forEach((side,k)=>{
    const {band}=face(side),w=side.l;
    const panel=(a,c,y,t,d=0)=>{
     if(c>a)band((a+c)/2,(y+t)/2,d-.075,c-a,t-y,.15,wall);
    };
    if(k)panel(0,w,base-.62,top);
    else{
     panel(0,door-gap,base-.62,top);
     panel(door+gap,w,base-.62,top);
     panel(door-gap,door+gap,base+2.45,top);
     for(const s of [-1,1])band(door+s*gap,base+1.16,-.5,.1,2.6,1,trim);
     band(door,base+2.4,-.5,1.4,.12,1,trim);
     band(door+.53,base+1.14,-.51,.07,2.22,.96,'#723e2a');
     band(door+.48,base+1.6,-.51,.04,.82,.63,'#34464a');
     band(door,base+.04,-.46,1.36,.1,1.15,'#927e67');
    }
    band(w/2,top-.11,0,w+.17,.2,.34,trim);
    band(w/2,base+.08,0,w,.26,.19,'#847663');
    if(kind)for(let y=base+.33;y<top-.2;y+=kind===1?.19:.25){
     const split=!k&&y<base+2.48;
     if(split){
      band((door-gap)/2,y,.01,door-gap,.023,.034,'#47352b');
      band((door+gap+w)/2,y,.01,w-door-gap,.023,.034,'#47352b');
     }else band(w/2,y,.01,w,.023,.034,kind===1?'#475f62':'#81492e');
    }
    for(let f=0;f<floors;f++){
     const centers=k?Array.from({length:Math.floor(w/3.55)},(_,n)=>(n+.5)*w/Math.floor(w/3.55)):
      (kind===0?(f?[.17,.31,.62,.81]:[.61,.81]):kind===1?[.19,.41]:[.32,.71,.82]).map(t=>w*t);
     for(const u of centers){
      const y=base+1.67+f*(height/floors),a=kind===2?.92:1.1,H=kind===2?1.05:1.44;
      const d=!k&&kind===2&&u>W*.6&&!f?.38:!k&&!kind&&u>W*.5?.24:.07;
      band(u,y,d/2,a+.21,H+.2,d+.05,trim);
      band(u,y,d+.04,a,H,.045,'#344749');
      band(u,y+.23,d+.073,a,.055,.04,trim);
      band(u,y,d+.073,.05,H,.04,trim);
      band(u,y-H/2-.08,d+.04,a+.32,.1,.23,trim);
      if(!k&&kind===2)for(let j=-1;j<=1;j++)band(u+j*.21,y+.38,d+.08,.025,.29,.04,trim);
     }
    }
   });
   // Roof planes use surveyed corners. The bungalow has a projecting front gable.
   const pt=(k,y)=>[r[k][0],y,r[k][1]];
   const mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
   const ridge=(a,b,c,d,h,gable)=>{
    const f=mix(a,b,.5),q=mix(d,c,.5),m=mix(f,q,gable?0:.22),n=mix(q,f,gable?0:.22);
    m[1]+=h;n[1]+=h;
    tri(a,b,m,gable?wall:roof);tri(c,d,n,gable?wall:roof);
    for(const [u,v,x,y] of [[b,c,n,m],[d,a,m,n]]){
     tri(u,v,x,roof);tri(u,x,y,roof);
    }
   };
   if(kind===1){
    ridge(pt(4,top),mix(pt(1,top),pt(2,top),.1),pt(2,top),pt(3,top),1.62,true);
    ridge(p(-.3,top,.44),p(W+.3,top,.44),p(W+.3,top,-4),p(-.3,top,-4),1.04,true);
    for(let j=-4;j<=4;j++)B(W/2+j*.145,top+.48,.46,.065,.39-.06*Math.abs(j),.06,trim);
   }else{
    ridge(...r.map((_,k)=>pt(k,top)),kind===2?2.16:1.83,false);
    if(kind===2){
     B(W*.52,base+3.52,.19,1.02,7.22,.7,'#844536');
     for(let n=0;n<42;n++)B(W*.52,base+n*.17,.55,1.04,.023,.03,'#ba8562');
     B(W*.52,base+7.14,.19,1.18,.19,.86,'#64483b');
     B(W*.765,base+2.45,.36,2.56,.18,1.06,roof);
    }else{
     B(W/2,top+.42,-1.3,1.65,.89,1.25,wall);
     B(W/2,top+.52,-.64,1.23,.41,.08,'#354345');
     B(W/2,top+.92,-1.3,1.99,.15,1.63,roof);
    }
   }
   const reach=kind===1?2.2:4.1;
   for(let j=0;j<12;j++){
    const d=(j+.5)*reach/12,g=grade(door,d);
    B(door,g-.024,d,1.59,.071,reach/12+.015,'#b7aa96');
   }
   const rise=Math.max(0,base+.08-grade(door,.8)),steps=Math.ceil(rise/.17);
   for(let j=0;j<steps;j++)B(door,base+.02-j*rise/steps,.16+j*.29,1.58,.16,.3,'#978474');
   if(steps>1)for(const s of [-1,1])for(let j=0;j<steps;j++){
    const y=base-j*rise/steps;
    B(door+s*.77,y+.46,.16+j*.29,.05,.94,.05,trim);
    B(door+s*.77,y+.91,.16+j*.29,.08,.08,.32,trim);
   }
   const lo=kind===1?.12:door+1,hi=kind===1?door-1:W-.12;
   for(let j=0;j<9;j++){
    const u=lo+(hi-lo)*(j+.5)/9;
    B(u,grade(u,reach/2)-.03,reach/2,(hi-lo)/9,.085,reach-.18,'#78834a');
    if(kind===1)B(u,grade(u,reach)+.17,reach,(hi-lo)/9,.34,.13,'#b58058');
    const d=.74+(j*1.61%(reach-1)),g=grade(u,d),h=.32+(j%4)*.19+(kind===1?.45:0);
    for(let n=0;n<18;n++){
     const a=n*2.4,x=u+.43*Math.cos(a),z=d+.41*Math.sin(a),y=g+h*(.6+.36*Math.sin(n*1.7));
     tri(p(u,g,z),p(x-.19,y,z),p(x+.21,y+.12,d),['#40592d','#607e38','#839651'][n%3]);
     if(n%4===0)B(x,y+.11,z,.085,.078,.09,kind===1?'#dc7163':'#efcf65');
    }
   }
  }
  replaceDefault(cell,h,{id:'carleton-'+way,height,draw,blockedAt});
 });
}
