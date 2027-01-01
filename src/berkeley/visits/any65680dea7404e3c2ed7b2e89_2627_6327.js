// Durant Avenue. OpenStreetMap contributors, March 2025 street views and aerial.
// Inferred heights, rear openings, side entry at 2236 and planting species.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const homes=[
 [311794176,9.25,[[2528,1850],[2552,1846],[2563,1917],[2567,1917],[2568,1923],[2539,1928]]],
 [311794178,8.05,[[2561,1850],[2588,1846],[2594,1885],[2568,1889]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 homes.forEach(([way,height,pins],green)=>{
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
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const walls=ring.map(([x,z],k)=>{
   const [a,c]=ring[(k+1)%ring.length],l=Math.hypot(a-x,c-z);
   return {x,z,l,dx:(a-x)/l,dz:(c-z)/l};
  });
  const entrance=green?3:0,door=green?walls[3].l-3:1.18;
  function blockedAt(x,z){
   return walls.some(({x:a,z:c,dx,dz,l},k)=>{
    const u=(x-a)*dx+(z-c)*dz,d=(x-a)*dz-(z-c)*dx;
    if(k===entrance&&Math.abs(u-door)<.86)
     return Math.abs(u-door)>.72&&d>-.85&&d<.15;
    return u>-.1&&u<l+.1&&Math.abs(d)<.15;
   });
  }
  function draw(b,kit){
   const {tri,ground}=kit,top=b.eave,base=b.base;
   const paint=green?'#91a49b':'#c6a78f',trim=green?'#ece6ce':'#a88c73',metal='#443f38';
   const roof=ring.map(([x,z])=>[x,top,z]);
   const face=(a,c,d)=>tri(roof[a],roof[c],roof[d],'#c9c6ba');
   if(green){face(0,3,2);face(0,2,1)}
   else{face(0,5,2);face(0,2,1);face(5,4,2);face(2,4,3)}
   walls.forEach(({x,z,dx,dz,l},k)=>{
    const {p,band}=surface(x,z,dx,dz,kit);
    const grade=(u,d)=>{const [a,,c]=p(u,0,d);return ground(a,c)};
    const bottom=Math.min(base,grade(0,0),grade(l,0))-.4;
    const wall=(a,c,y)=>band((a+c)/2,(top+y)/2,-.1,c-a+.02,top-y,.2,paint);
    if(k===entrance){
     const y=grade(door,0);
     wall(0,door-.82,bottom);wall(door+.82,l,bottom);wall(door-.82,door+.82,y+2.38);
     for(const s of [-1,1]){
      band(door+s*.79,y+1.19,-.39,.14,2.38,.84,metal);
      band(door+s*.88,y+1.22,.045,.11,2.48,.1,trim);
     }
     band(door,y+2.41,-.35,1.96,.16,1.16,trim);
     band(door,y+.01,-.3,1.52,.055,1.12,'#948779');
    }else wall(0,l,bottom);
    band(l/2,top+.16,-.07,l+.13,.32,.22,paint);
    band(l/2,top+.33,0,l+.29,.09,.39,trim);
    if(green)band(l/2,top-.04,.06,l+.44,.22,.49,trim);
    const floors=green?2:3,step=height/floors;
    for(let f=0;f<floors;f++){
     const y=base+step*(f+.56);
     if(f)band(l/2,base+step*f,.04,l,.09,.14,trim);
     const n=k?Math.floor(l/3.55):green?4:3;
     for(let m=0;m<n;m++){
      const u=k?l*(m+.5)/n:l*(green?[.105,.355,.63,.885]:[.125,.41,.83])[m];
      if(k===entrance&&Math.abs(u-door)<1.94&&(!f||green))continue;
      const wide=green&&!k&&(m===1||m===2),w=wide?2.44:green?1.12:1.78,H=green?1.91:1.23;
      const d=wide?.28:.04;
      if(wide)band(u,y-.25,.11,w+.55,step,.26,paint);
      band(u,y,d,w+.17,H+.16,.11,trim);
      band(u,y,d+.064,w,H,.035,(m+f)%2?'#50616a':'#627780');
      band(u,y-H/2-.06,d+.08,w+.26,.1,.23,trim);
      const count=wide?3:2;
      for(let a=1;a<count;a++)band(u-w/2+w*a/count,y,d+.1,.058,H,.055,trim);
      if(green)band(u,y+.29,d+.11,w,.045,.04,trim);
      if(!green&&!f&&!k)for(let a=-5;a<=5;a++)band(u+a*.16,y,.19,.022,H+.17,.03,metal);
     }
    }
    if(k)return;
    if(green)for(let a=0;a<6;a++)band(3+a*1.13,top+.21,-13,1.04,.14,2.85,'#415465');
    // Low beds follow the slope. Keep the shared drive and entry clear.
    for(let a=0;a<12;a++){
     const u=(a+.5)*l/12;
     if(!green&&u<2.5)continue;
     const depth=green?3.15:.76;
     band(u,grade(u,depth/2)+.02,depth/2,l/12,.07,depth,green?'#627245':'#705741');
    }
    for(const [u,v,H] of green?[[1,1,1.3],[3,1.6,.7],[6,1,1.9],[8,1.5,2.3],[11,1,1.5],[11.8,2.7,.8]]:[[3.6,.5,.8],[5,.48,1.8],[8.3,.55,2.5],[10.6,.5,3.7]]){
     const y=grade(u,v);
     band(u,y+H*.33,v,.095,H*.67,.1,'#594938');
     for(let r=0;r<23;r++){
      const a=r*2.4,q=.18+.12*(r%4),s=u+q*Math.cos(a),d=v+q*.7*Math.sin(a);
      const t=y+H*(.47+.41*(r%7)/6);
      tri(p(s-.32,t,d),p(s+.31,t+.06,d+.14),p(s,t+.23,d-.28),['#536733','#374e31','#728349'][r%3]);
     }
    }
   });
  }
  replaceDefault(cell,h,{id:'durant-'+way,height,draw,blockedAt});
 });
}
