// OSM contributors, Google satellite and March 2025 Derby Street panorama.
// Side and rear glazing, roof pitch, thresholds and planting depths inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819914797,[[3200.48,3256.62],[3218.29,3253.83],[3223.06,3284.22],[3205.27,3287.01]]],
 [819915496,[[3227.36,3246.70],[3253.84,3242.36],[3256.84,3260.66],[3230.37,3265]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,pins],east)=>{
  const targets=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||![4,5].includes(h.rim[0].length))continue;
   const r=targets.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(x-a,z-b)<.85));
   if(r.every(Boolean)&&new Set(r).size===4)matches.push({cell,h,r});
  }
  if(matches.length!==1)return;
  const [{cell,h,r}]=matches;
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const walls=r.map(([x,z],n)=>{
   const [a,b]=r[(n+1)%4],w=Math.hypot(a-x,b-z);
   return {x,z,w,c:(a-x)/w,s:(b-z)/w};
  });
  const W=walls[0].w,D=walls[1].w,door=W*(east?.59:.78),radius=east?.78:1;
  function blockedAt(x,z){
   return walls.some(({x:a,z:b,w,c,s},n)=>{
    const u=(x-a)*c+(z-b)*s,d=(x-a)*s-(z-b)*c;
    if(!n&&east&&Math.hypot(u-W*.72,d-4.2)<.22)return true;
    if(!n&&Math.abs(u-door)<radius)return (Math.abs(u-door)>radius-.12&&d>-.62&&d<.1)||
      (u>door+radius-.34&&d>-.69&&d<-.53);
    if(!n&&!east&&d>4.55&&d<4.74&&u>0&&u<W&&Math.abs(u-door)>1)return true;
    return u>-.08&&u<w+.08&&Math.abs(d)<.13;
   });
  }
  function draw(b,kit){
   const {quad,tri,ground,glassSheet}=kit,t=b.eave,paint=east?'#e5dec9':'#817e78',wood=east?'#48352c':'#e4d9c7';
   const faces=walls.map(({x,z,c,s})=>surface(x,z,c,s,kit));
   // A thin floor and ceiling leave the shell empty for future room layouts.
   const plane=y=>r.map(([x,z])=>[x,y,z]);
   quad(...plane(b.base+.015).reverse(),'#99816a');
   quad(...plane(t-.035),'#e6dfd1');
   faces.forEach(({p,band:B},n)=>{
    const w=walls[n].w;
    const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
    const bottom=Math.min(b.base,grade(0,0),grade(w,0))-.23;
    function panel(l,r,y,h){if(r>l&&h>y)B((l+r)/2,(y+h)/2,-.09,r-l,h-y,.18,paint)}
    const bays=n?[]:east?[[W*.25,3.14],[W*.81,2.25]]:[[W*.15,.94],[W*.49,1.07]];
    if(n)for(let a=1.6;a<w-1;a+=3.2)bays.push([a,1.16]);
    const sill=t-2.195,head=t-.725;
    function fenestration(left,right){
     let cursor=left;
     for(const [u,width] of bays){
      const a=u-width/2,c=u+width/2;
      if(a<left||c>right)continue;
      panel(cursor,a,bottom,t);
      panel(a,c,bottom,sill);
      panel(a,c,head,t);
      cursor=c;
      glassSheet(p(a,sill,-.094),p(c,sill,-.094),head-sill);
      for(const jamb of [a,c])B(jamb,(sill+head)/2,-.075,.085,head-sill+.12,.205,wood);
      for(const y of [sill,head])B(u,y,-.075,width,.08,.205,wood);
      for(const k of [-.26,.26])B(u+k*width,(sill+head)/2,-.064,.044,head-sill,.065,wood);
      B(u,head-.345,-.064,width,.045,.065,wood);
      B(u,sill-.075,-.01,width+.24,.09,.31,wood);
     }
     panel(cursor,right,bottom,t);
    }
    if(n)fenestration(0,w);
    else{
     const l=door-radius,r=door+radius,step=grade(door,0),spring=step+2.12;
     fenestration(0,l);fenestration(r,w);
     for(const u of [l,r])B(u,(step+spring)/2,-.33,.12,spring-step,.67,wood);
     for(let k=0;k<16;k++){
      const edge=q=>[door-radius*Math.cos(q*Math.PI/16),spring+(east?0:.59)*Math.sin(q*Math.PI/16)];
      const [a,y]=edge(k),[c,h]=edge(k+1);
      quad(p(a,y,0),p(c,h,0),p(c,t,0),p(a,t,0),paint);
      quad(p(c,h,-.18),p(a,y,-.18),p(a,t,-.18),p(c,t,-.18),paint);
      quad(p(a,y,0),p(a,y,-.68),p(c,h,-.68),p(c,h,0),wood);
     }
     B(door,step+.015,-.26,2*radius,.045,.86,'#978979');
     B(door+radius-.18,step+1,-.61,.27,2,.07,'#613e2d');
     B(door+.02,spring-.04,-.61,2*radius,.09,.1,wood);
    }
    B(w/2,t-.08,.03,w+.12,.16,.22,wood);
    if(n)return;
    if(!east){B(W*.32,t-1,.16,1.04,4.35,.59,paint);B(W*.32,t+1.18,.16,1.17,.14,.69,'#625c55')}
    if(east){
     // Bare March crown in the curb strip. Branch spread and grade inferred.
     const x=W*.72,z=4.2,y=grade(x,z);
     function limb(start,end,r,s){
      const ring=([a,b,c],w,k)=>p(x+a+w*Math.cos(k),y+b,z+c+w*Math.sin(k));
      for(let j=0;j<6;j++){
       const k=j*Math.PI/3,q=(j+1)*Math.PI/3;
       quad(ring(start,r,k),ring(start,r,q),ring(end,s,q),ring(end,s,k),j<3?'#867969':'#62584d');
      }
     }
     const fork=[.06,2.15,.08];
     limb([0,-.12,0],[0,.26,0],.29,.14);
     limb([0,.26,0],fork,.14,.116);
     for(let j=0;j<7;j++){
      const dx=Math.cos(j*2.4),dz=Math.sin(j*2.4),h=3.5+j*.32;
      const elbow=[dx*.79,h,dz*.79];
      limb(fork,elbow,.074,.041);
      for(const side of [-1,1]){
       const tip=[dx*1.61+side*dz*.54,h+1.28,dz*1.61-side*dx*.54];
       limb(elbow,tip,.043,.019);
       for(const sign of [-1,1])limb(tip,[tip[0]+.38*sign,h+2.06,tip[2]+dz*.44],.018,.005);
      }
     }
     for(let k=-5;k<=5;k++){
      const a=x+k*.39;
      B(a,grade(a,z)-.04,z,.4,.12,1.03,k%3?'#74853e':'#849345');
     }
     B(W*.12,t+.48,-2.8,.54,1.62,.57,'#ab9f88');
     B(W*.12,t+1.48,-2.8,.17,.4,.17,'#554b42');
     B(W*.12,t+1.7,-2.8,.32,.055,.32,'#433b31');
    }else for(const [a,c] of [[0,door-1],[door+1,W]]){
     const count=Math.ceil((c-a)/1.6);
     for(let j=0;j<=count;j++){
      const u=a+(c-a)*j/count,y=grade(u,4.64);
      B(u,y+.51,4.64,.17,1.02,.17,'#82563e');
      B(u,y+1.04,4.64,.21,.06,.21,'#b08661');
      if(j<count){
       const span=(c-a)/count,m=u+span/2;
       for(const v of [.17,.79])B(m,grade(m,4.64)+v,4.6,span,.072,.08,'#84553e');
      }
     }
    }
    for(let k=0;k<(east?6:12);k++){
     const d=.35+k*.45;
     B(door,grade(door,d)+.01,d,1.45,.04,.46,'#b2a99a');
    }
    if(!east)for(let u=.08;u<W;u+=.16){
     if(Math.abs(u-door)<1)continue;
     B(u,grade(u,4.64)+.43,4.64,.108,.88,.08,'#94674e');
    }
    for(let u=.35;u<W-.2;u+=.46){
     if(Math.abs(u-door)<1.15)continue;
     const d=east?1.12:3.85,y=grade(u,d),h=(east?1.55:.58)+.15*Math.sin(6*u);
     B(u,y+.09,d,.48,.2,1.15,'#516535');
     for(let a=0;a<3;a++)B(u+.07*Math.sin(u+a),y+h*(.26+a*.28),d,.59-a*.07,h*.46,.9-.1*a,['#283f29','#385330','#496437'][a]);
     if(east)B(u,y+h*.83,d+.38,.082,.085,.09,'#ad3544');
    }
   });
   const {p,band:B}=faces[0];
   function gable(a,c,front,back,rise){
    const m=(a+c)/2,roof=east?'#625d56':'#a49f90';
    for(const z of [front,back])tri(p(a,t,z),p(c,t,z),p(m,t+rise,z),east?'#503d32':paint);
    for(const [u,v,y,h] of [[a,m,t,t+rise],[m,c,t+rise,t]])
     quad(p(u,y,front),p(v,h,front),p(v,h,back),p(u,y,back),roof);
   }
   gable(-.22,W+.22,east?.15:0,-D-.22,east?1.12:.63);
   if(east){
    gable(-.38,W*.51,.68,-D*.47,1.24);
    for(let u=.1;u<W*.5;u+=.16){
     const h=Math.max(.04,1.13-Math.abs(u-W*.24)*.38);
     B(u,t+h/2,.695,.045,h,.047,'#362b25');
    }
    B(W*.79,t,.45,W*.46,.14,1.1,'#47392e');
   }else B(door,t+.18,.05,2.78,.54,.31,paint);
  }
  replaceDefault(cell,h,{id:'derby-'+way,height:east?3.72:3.46,draw,blockedAt});
 });
}
