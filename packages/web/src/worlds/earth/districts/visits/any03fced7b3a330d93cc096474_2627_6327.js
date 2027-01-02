// Derby rear lots. OSM contributors, Google satellite and Aug 2022 Derby panorama.
// Roof axes and yard layout from overhead. Heights, siding, doors, lights and planting inferred.
import {box as solid,createStore} from '../../../../mechanics/climb/solids.js';
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../../../buildings/architecture/masonry.js';

const sites=[
 [1436568813,[[2967.24,3157.17],[2968.66,3166.99],[2957.1,3168.67],[2955.69,3158.84]]],
 [822312225,[[2982.49,3191.05],[2974.03,3192.42],[2972.07,3180.35],[2980.52,3178.96]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,pins],south)=>{
  const hits=[];
  const pts=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const r=pts.map(([x,z])=>h.rim[0].find(([a,c])=>Math.hypot(x-a,z-c)<.83));
   if(r.every(Boolean)&&new Set(r).size===4)hits.push({cell,h,r});
  }
  if(hits.length!==1)return;
  const [{cell,h,r}]=hits;
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const sides=r.map(([x,z],k)=>{
   const [a,b]=r[(k+1)%4],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  const half=south?1.24:.57, rise=south?.78:.61;
  function blockedAt(x,z){
   return sides.some(({x:a,z:b,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    return u>-.08&&u<l+.08&&Math.abs(d)<.12&&(k!==0||Math.abs(u-l/2)>half);
   });
  }
  function draw(b,kit){
   const {tri,quad,glassSheet,ground,parent,offset,visualOnly}=kit,t=b.eave;
   const contacts=offset&&!visualOnly&&(parent.userData.climb??=createStore());
   const paint=south?'#939fa0':'#c7bc9e',trim='#f1ead9';
   const faces=sides.map(({x,z,dx,dz})=>surface(x,z,dx,dz,kit));
   // Inferred slab follows the yard grade at the open threshold.
   const slab=(u,v)=>{
    const a=faces[0].p(u*sides[0].l,0,0),b=faces[2].p((1-u)*sides[2].l,0,0);
    const x=a[0]+v*(b[0]-a[0]),z=a[2]+v*(b[2]-a[2]);
    return [x,ground(x,z)+.032,z];
   };
   for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    const u=i/6,v=j/6,w=(i+1)/6,q=(j+1)/6;
    quad(slab(u,v),slab(u,q),slab(w,q),slab(w,v),"#aaa59d");
   }
   sides.forEach(({l},k)=>{
    const {p,band:B}=faces[k],m=l/2;
    const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
    const low=Math.min(grade(0,0),grade(l,0),b.base)-.18;
    function wall(a,c,bottom,top){
     if(top<=bottom||c<=a)return;
     // Use the actual wall spans for camera probes, including the open door.
     if(contacts){
      const [x,,z]=p((a+c)/2,0,0);
      const {dx,dz}=sides[k];
      contacts.add(solid(x+offset.x,z+offset.z,(c-a)/2,.08,-Math.atan2(dz,dx),
       bottom+offset.y,top+offset.y,'wall'));
     }
     B((a+c)/2,(bottom+top)/2,0,c-a,top-bottom,.145,paint);
     for(let y=t-.19;y>bottom+.025;y-=.19)if(y<top)B((a+c)/2,y,.077,c-a,.018,.019,south?'#7d898b':'#ada189');
    }
    const window=k===(south?3:1),gap=k?(window?.75:0):half;
    const lintel=k?t-.42:t-.24;
    if(gap){
     wall(0,m-gap,low,t);wall(m+gap,l,low,t);wall(m-gap,m+gap,lintel,t);
     const sill=window?lintel-.78:grade(m,0)-.04;
     if(window){
      wall(m-gap,m+gap,low,sill);
      glassSheet(p(m-gap,sill,-.028),p(m+gap,sill,-.028),lintel-sill);
      B(m,sill+.39,.035,.05,.78,.085,trim);
      B(m,sill,.07,gap*2+.18,.075,.21,trim);
     }else{
      // A raised sectional panel above the clear driveway or garden entrance.
      B(m,lintel+.035,-half,2*gap,.06,2*half,'#a49e91');
      for(let n=0;n<5;n++){
       const d=.25+n*.48;
       B(m,grade(m,d)+.012,d,2*half+.12,.042,.46,south?'#b6aaa0':'#c3ad90');
      }
     }
     for(const sign of [-1,1])B(m+sign*(gap+.04),(lintel+sill)/2,.034,.09,lintel-sill,.21,trim);
     B(m,lintel+.045,.06,2*gap+.24,.105,.19,trim);
    }else wall(0,l,low,t);
    for(const u of [.06,l-.06])B(u,(t+low)/2,.08,.105,t-low,.065,trim);
    if(k%2===0){
     tri(p(0,t,0),p(m,t+rise,0),p(l,t,0),paint);
     for(let n=0;n<3;n++)B(m,t+.13+n*.075,.032,.49-n*.065,.045,.065,'#68665d');
    }else B(m,t-.055,.14,l+.38,.145,.14,trim);
    if(k===(south?3:1)){
     for(let n=0;n<7;n++){
      const u=.34+n*(l-.68)/6,d=.48,y=grade(u,d);
      B(u,y+.024,d,l/7,.075,.72,'#715b45');
      for(let a=0;a<6;a++){
       const angle=a*2.4+n,h=.26+.33*Math.abs(Math.cos(angle));
       const tip=p(u+.28*Math.sin(angle),y+h,d+.24*Math.cos(angle));
       tri(p(u-.095,y+.04,d),tip,p(u+.095,y+.04,d),a%2?'#647944':'#829455');
       tri(p(u,y+.04,d-.085),tip,p(u,y+.04,d+.085),'#536b3d');
      }
     }
    }
   });
   const end=(k,u)=>faces[k].p(sides[k].l*u,t+rise*(1-2*Math.abs(u-.5)),.185);
   for(const u of [0,1]){
    const e=end(0,u),f=end(2,1-u),a=end(0,.5),c=end(2,.5);
    const mix=(p,q,s)=>p.map((v,j)=>v+(q[j]-v)*s);
    for(let n=0;n<12;n++){
     const s=n/12,v=(n+1)/12;
     quad(mix(e,a,s),mix(f,c,s),mix(f,c,v),mix(e,a,v),['#a8aaac','#b2b3b1','#afb0ae'][n%3]);
    }
    for(const [x,y] of [[e,a],[f,c]])quad(x,y,[y[0],y[1]-.105,y[2]],[x[0],x[1]-.105,x[2]],trim);
   }
  }
  replaceDefault(cell,h,{id:'derby-yard-'+way,height:south?2.56:2.43,draw,blockedAt});
 });
}
