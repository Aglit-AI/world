// EFTO-4365. OSM ways, Google aerial, Red Oak 2576-78, LPAS Parker and Perspire storefront.
// Estimated heights, rear elevations, bay intervals, planting species and recess depths.
// Shared ring guard and branching tree adapted from shattuck28594170t1.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';


const lots=[
 [43046074,7.7,2,[[1864,2946],[1860,2925],[1929,2916],[1930,2936]]],
 [655106598,17.1,5,[[1864,2946],[1930,2936],[1933,2984],[1895,2987],[1895,2984],[1890,2984],[1890,2989],[1865,2994],[1863,2985],[1865,2985],[1865,2980],[1861,2957],[1858,2957],[1857,2947]]]
];
function available(h){
 return !installed(h)&&[h.detailTier,h.coverageTier].every(v=>v==null||v===4)&&
 !h.doors?.length&&!h.outlets?.length&&
 !['part','planOnly','model','profile','draw','edited','reviewedShell','surveyHeight',
 'colonnade','mappedCanopy','mappedPost','entryId','hidden','lift','tiered','mappedEntry',
 'booked','residence','reconstruction','anchor'].some(k=>h[k]);
}
function sides(r){
 return r.map(([x,z],i)=>{
  const [u,v]=r[(i+1)%r.length],l=Math.hypot(u-x,v-z);
  return {x,z,l,dx:(u-x)/l,dz:(v-z)/l};
 });
}
function pos(e,x,z){return (x-e.x)*e.dx+(z-e.z)*e.dz}
function dist(e,x,z){
 const d=Math.min(e.l,Math.max(0,pos(e,x,z)));
 return Math.hypot(x-e.x-e.dx*d,z-e.z-e.dz*d);
}
function fits(a,b){
 const edges=sides(b);
 return a.every(([x,z])=>edges.some(e=>dist(e,x,z)<.54));
}
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [way,height,levels,pins] of lots){
  const target=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const found=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const r=h.rim[0];
   if(r.length>=3&&Math.abs(r[0][0]-target[0][0])<42&&fits(r,target)&&fits(target,r))found.push([cell,h]);
  }
  if(found.length!==1||!available(found[0][1]))continue;
  const [cell,h]=found[0],ring=h.rim[0].slice();
  if(sides(ring).reduce((s,e)=>s+e.x*e.dz*e.l,0)<0)ring.reverse();
  const walls=sides(ring),front=walls.find(e=>e.dz>.94&&e.l>4);
  if(!front||walls.some(e=>!(e.l>.08)))continue;


  const brick=levels===2;
  const shops=e=>e===front?brick?4:6:!brick&&e.dx<-.9&&e.l>7?Math.round(e.l/3.6):0;
  const entry=(e,k)=>e===front?(brick?k===0||k===2:k===1||k===5):k===1;
  function blockedAt(x,z){
   return walls.some(e=>{
    if(dist(e,x,z)>.17)return false;
    const n=shops(e),u=pos(e,x,z),w=e.l/n,k=Math.floor(u/w);
    return !n||!entry(e,k)||Math.abs(u-(k+.5)*w)>(brick?.82:1.1);
   });
  }
  function draw(b,kit){
   const {T,tri,ground}=kit,top=b.eave,B=b.base;
   const wall=brick?'#994d3a':'#edeae2',trim=brick?'#343436':'#514b42',glass='#34505b';
   for(const face of T.ShapeUtils.triangulateShape(ring.map(v=>new T.Vector2(...v)),[])){
    tri(...face.reverse().map(k=>[ring[k][0],top,ring[k][1]]),'#bcbab0');
   }
   for(const e of walls){
    const {x,z,l,dx,dz}=e,{band,p}=surface(x,z,dx,dz,kit);
    const panel=(a,w,y,Y,d,t,c)=>{if(w>0&&Y>y)band(a,(y+Y)/2,d,w,Y-y,t,c)};
    const strip=(y,Y,d,t,c)=>panel(l/2,l,y,Y,d,t,c);
    const foot=Math.min(B,ground(x,z),ground(x+dx*l,z+dz*l))-.16;

    const n=shops(e),street=e===front,base=brick?'#984834':'#49484b';
    strip(n?B+3.6:foot,top,-.14,.28,wall);
    strip(top,top+.32,-.08,.32,wall);
    strip(top+.32,top+.4,-.05,.4,trim);
    if(n){
     const w=l/n;
     for(let k=0;k<n;k++){
      const a=(k+.5)*w,open=entry(e,k);
      for(const sign of [-1,1]){
       panel(a+sign*(w/2-.08),.16,foot,B+3.61,0,.32,base);
       if(open){
        panel(a+sign*(brick?.91:1.19),.14,foot,B+2.65,-.48,1.12,trim);
        const jamb=brick?.97:1.25;
        panel(a+sign*(w/2+jamb)/2,w/2-jamb,foot,B+2.65,-.13,.12,glass);
       }
      }
      if(!open){
       panel(a,w-.3,foot,B+.34,-.1,.25,base);
       panel(a,w-.3,B+.34,B+2.65,-.09,.1,brick?'#b7c6d1':glass);
       panel(a,.07,B+.34,B+2.65,0,.16,brick?'#237699':trim);
      }
      panel(a,w,B+2.65,B+3.61,-.1,.24,brick?'#e9e3d7':base);
      if(open&&!brick)panel(a,2.46,B+2.51,B+2.65,0,.29,"#efe9da");
      if(!brick)panel(a,w-.27,B+2.84,B+3.48,.04,.06,'#627b84');
     }
     strip(B+3.62,B+3.81,.26,brick?.66:1.22,brick?'#dedbd3':'#994927');
    }
    if(n||(!brick&&l>8&&dz<-.8)){
     const count=brick?2:Math.max(2,Math.round(l/3.15)),w=l/count;
     for(let k=0;k<count;k++){
      const a=(k+.5)*w,accent=!brick&&(k%5===1||k%5===2);
      const d=brick?0:accent?.06:.46;
      panel(a,w,B+3.84,top,d-.24,.52,accent?'#b65a30':wall);
      for(let f=1;f<levels;f++){
       const y=B+4.75+(f-1)*3.23,r=brick?2.24:w*.56;
       panel(a,r+.19,y-.1,y+1.69,d+.08,.16,trim);
       panel(a,r,y,y+1.58,d+.18,.06,glass);
       panel(a,.07,y,y+1.6,d+.24,.07,trim);
       panel(a,r+.28,y-.17,y-.04,d+.18,.3,brick?'#dfc4a2':'#c1bdb3');
       if(accent&&f>1){
        panel(a,w,y-.38,y-.24,.53,1.1,'#d2cdc1');
        panel(a,w,y+.56,y+.62,1.05,.07,trim);
        for(let t=0;t<10;t++)panel(a+w*(t/10-.45),.035,y-.24,y+.56,1.05,.04,trim);
       }
      }
     }
    }
    if(street){
     if(brick)tree(kit,p,l*.42,3.1,.93);
     else for(const u of [.13,.48,.79]){
      if(u!==.48)tree(kit,p,l*u,3.25,.56);
      const [X,,Z]=p(l*u,0,3.25),y=ground(X,Z);
      panel(l*u,2.45,y,y+.16,3.25,1.28,'#826451');
      for(let j=0;j<36;j++){
       const a=l*u+Math.sin(j*2.4)*1.05,d=3.25+.49*Math.cos(j*1.5);
       kit.tri(p(a-.15,y+.15,d),p(a+.14,y+.15,d+.12),p(a+.25,y+.49+.18*Math.sin(j),d+.23),j%2?'#708341':'#455b32');
      }
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'shattuck-west-'+way,height,draw,blockedAt});
 }
}
function tree({ground,quad},p,a,d,s){
 const [x,,z]=p(a,0,d),base=ground(x,z);
 const pt=(u,y,v)=>[x+s*u,base+s*y,z+s*v];
 quad(pt(-.64,.025,-.64),pt(-.64,.025,.64),pt(.64,.025,.64),pt(.64,.025,-.64),'#564935');
 function limb(A,B,r,R){
  const [u,v,w]=B.map((q,i)=>q-A[i]),L=Math.hypot(u,v,w),D=Math.hypot(u,v);
  function at(P,t,k){
   const c=t*s*Math.cos(k*Math.PI/3),b=t*s*Math.sin(k*Math.PI/3);
   return [P[0]+c*v/D+b*u*w/D/L,P[1]-c*u/D+b*v*w/D/L,P[2]-b*D/L];
  }
  for(let k=0;k<6;k++)quad(at(A,r,k),at(B,R,k),at(B,R,k+1),at(A,r,k+1),k%2?'#756854':'#635847');
 }
 const root=pt(.04,.34,0),fork=pt(-.08,2.55,.12);
 limb(pt(0,-.1,0),root,.31,.19);limb(root,fork,.19,.14);
 let last=fork;
 for(let j=0;j<10;j++){
  const t=j*2.4+a,c=Math.cos(t),v=Math.sin(t),r=2.85-j*.155,y=3.3+j*.33;
  const end=pt(.04*c,2.85+j*.3,.12+.05*v),elbow=pt(r*c*.57,y,r*v*.57);
  limb(last,end,.14-j*.011,.129-j*.011);limb(last,elbow,.095-j*.006,.048);
  last=end;
  for(const sign of [-1,1]){
   const tip=pt(r*c-sign*.54*v,y+.98,r*v+sign*.54*c);
   limb(elbow,tip,.046,.014);
   for(let n=0;n<18;n++){
    const h=n/17-.5,g=t+n*2.4,R=s*1.26*Math.sqrt(1-3*h*h);
    const u=tip[0]+R*Math.cos(g),b=tip[1]+h*2.14*s,w=tip[2]+R*Math.sin(g);
    const leaf=(q,y)=>[u+.59*s*Math.cos(q),b+y*s,w+.59*s*Math.sin(q)];
    for(let k=0;k<3;k++){
     const q=g+2.094*k;
     quad([u,b+.28*s,w],leaf(q-.76,.04),leaf(q,-.16),leaf(q+.76,.02),['#506d36','#718b46','#81974d','#3e602f'][(j+n+k)%4]);
    }
   }
  }
 }
}


