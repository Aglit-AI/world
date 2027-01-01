// 2601 and 2605 Durant Ave. OSM ways projected to z14. Google aerial
// 37.868385,-122.256597 and March 2025 panorama jOEUC2fQofAx8_-fBCwq8w.
// Heights, hidden entrances, side windows, planting and fence depths inferred.
import {replaceDefault,installed} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';


const sites=[
 [410353241,2601,2,[[3975,1552],[3949,1556],[3942,1509],[3963,1506],[3962,1500],[3972,1499],[3975,1522],[3970,1523]]],
 [410353248,2605,4,[[4007,1547],[3985,1550],[3979,1513],[4001,1509]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [way,num,floors,pins] of sites){
  const expected=pins.map(([a,b])=>[(i-frame.ox+a/4096)*frame.span,(j-frame.oz+b/4096)*frame.span]);
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pins.length)continue;
   const ring=expected.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(a-x,b-z)<frame.span*.00035));
   if(ring.every(Boolean)&&new Set(ring).size===pins.length)matches.push({cell,h,ring});
  }
  if(matches.length!==1)continue;
  const [{cell,h,ring}]=matches;
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4)||
   'hidden lift tiered part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const walls=ring.map(([x,z],k)=>{
   const [a,b]=ring[(k+1)%ring.length],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });

  const east=num===2605,L=walls[0].l,door=L*(east?.8:.36);
  const height=east?12.6:9.7,wall=east?'#eeeade':'#e2c7a6',trim='#faf3df',iron='#373637';
  const trees=east?[.24]:[.16,.76],fence=east?3.25:4.15;
  function blockedAt(x,z){
   return walls.some(({x:a,z:b,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.12||u>l+.12)return false;
    if(k)return Math.abs(d+.12)<.23;
    const r=Math.abs(u-door);
    return (r>1.05&&(Math.abs(d+.12)<.25||Math.abs(d-fence)<.18))||
      (Math.abs(r-1.1)<.12&&d>=-1&&d<=0)||
      trees.some(t=>Math.hypot(u-t*L,d-fence+.8)<.3);
   });
  }
  function draw(b,kit){
   const {tri,T,ground}=kit,top=b.eave,base=b.base;
   const cap=ring.map(([x,z])=>[x,top,z]);
   for(const [a,c,d] of T.ShapeUtils.triangulateShape(ring.map(([x,z])=>new T.Vector2(x,z)),[]))
    tri(cap[a],cap[d],cap[c],east?'#bdbbb8':'#eee9da');
   walls.forEach(({x,z,l,dx,dz},k)=>{
    const {p,band:B}=surface(x,z,dx,dz,kit);
    const level=(u,d=0)=>{const [a,,c]=p(u,0,d);return ground(a,c)};
    const foot=Math.min(base,level(0),level(l))-.55;
    const panel=(a,c,y)=>B((a+c)/2,(top+y)/2,-.13,c-a,top-y,.26,wall);
    const g=level(door),head=g+2.65;
    if(k)panel(0,l,foot);
    else{
     panel(0,door-1.15,foot);panel(door+1.15,l,foot);panel(door-1.15,door+1.15,head);
     for(const sign of [-1,1]){
      B(door+sign*1.12,g+1.32,-.48,.13,2.7,1,trim);
      B(door+sign*1.02,g+1.3,-.95,.09,2.6,.1,iron);
     }
     B(door,head,-.41,2.35,.16,1.25,trim);
     B(door,head+.24,.28,2.78,.19,.86,trim);
    }
    B(l/2,top+.14,-.1,l,.32,.23,wall);
    B(l/2,top+.32,-.08,l+.08,.09,.39,trim);
    B(l/2,top-.54,.06,l,.24,.36,trim);
    const bays=k?Math.floor(l/3.15):3;
    for(let i=0;i<bays;i++){
     const u=l*(i+.5)/bays;
     for(let f=0;f<floors;f++){
      if(!k&&!f&&Math.abs(u-door)<2.15)continue;
      const y=base+(f+.51)*height/floors,w=Math.min(1.68,l/bays*.56),h=east?1.7:2.7;
      const bay=!k&&east&&i===1&&f>0?.43:0;
      B(u,y,bay/2+.04,w+.25,h+.27,bay+.13,trim);
      B(u,y,bay+.12,w,h,.055,f%2?'#45575a':'#35444a');
      B(u,y,bay+.17,.07,h,.07,trim);
      B(u,y+h*.22,bay+.17,w,.08,.07,trim);
      B(u,y-h/2-.11,bay+.12,w+.37,.13,.32,trim);
     }
    }
    if(k)return;
    for(let u=.12;u<L;u+=.24){
     if(Math.abs(u-door)<1.19)continue;
     const y=level(u,fence);
     B(u,y+.82,fence,.037,1.66,.04,iron);
     B(u,y+1.61,fence,.25,.07,.08,iron);
     B(u,y+.22,fence,.25,.07,.08,iron);
     if(!east)B(u,y+.52,fence,.25,1.13,.26,wall);
     B(u,level(u,fence/2)-.035,fence/2,.24,.1,fence-.2,'#69763e');
    }
    for(let n=0;n<12;n++){
     const d=(n+.5)*fence/12,y=level(door,d);
     B(door,y-.035,d,2.2,.11,fence/12,'#b7aa96');
    }
    for(const t of trees){
     const u=t*L,d=fence-.8,y=level(u,d);
     B(u,y+1.72,d,.28,3.65,.29,'#685039');
     for(let n=0;n<14;n++){
      const a=n*2.4,r=1.42*(1-n/20),v=u+r*Math.cos(a),z=d+r*Math.sin(a),h=y+2.6+n*.29;
      const tip=p(v,h,z),root=p(u,y+1.8+n*.1,d);
      tri(root,tip,p(u+.15,y+1.6+n*.1,d),'#624c33');
      tri(tip,root,p(u-.13,y+1.7+n*.1,d),'#654c35');
      const size=!east&&t<.2?.38:1.16;
      const edge=q=>p(v+size*Math.cos(q),h,z+size*Math.sin(q));
      for(let j=0;j<8;j++){
       const a=edge(j*Math.PI/4),b=edge((j+1)*Math.PI/4);
       tri(a,b,p(v,h+size,z),n%2?'#65743d':'#778046');
       tri(b,a,p(v,h-size*.82,z),'#455633');
      }
     }
    }
   });
  }
  replaceDefault(cell,h,{id:'durant-'+way,height,draw,blockedAt});
 }
}
