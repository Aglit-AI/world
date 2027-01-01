// EFTO-4345. OSM/OpenFreeMap, Esri imagery, Morgan restoration photos and LoopNet.
// Inferred: heights, 1930 facade, party walls, service windows, tree species and door spacing.
// Reuse adjacent 2000 block's stock guards, ring matching and procedural street tree.

import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const lots=[
 [28594170,5,1,[[1658,410],[1633,414],[1629,388],[1706,376],[1709,401]]],
 [28594168,8.35,2,[[1661,436],[1658,410],[1709,401],[1711,422],[1707,429]]],
 [28594192,5.35,1,[[1638,476],[1711,464],[1714,503],[1644,514]]]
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

  const m=levels===2, retail=way===28594192;
  const corner=e=>m&&e.dx<-.3&&e.dz>.4;
  const bays=e=>e===front?(retail?4:3):corner(e)?1:0;
  function door(e,k){return corner(e)||(!m&&(retail?k===1||k===3:k!==1));}
  function blockedAt(x,z){
   return walls.some(e=>{
    if(dist(e,x,z)>.18)return false;
    const w=e.l/(bays(e)||1),u=pos(e,x,z),k=Math.floor(u/w);
    return !bays(e)||!door(e,k)||Math.abs(u-(k+.5)*w)>.86;
   });
  }
  function draw(b,kit){
   const {T,tri,ground}=kit,top=b.eave,B=b.base;
   const wall=m?'#a14f42':retail?'#b79c70':'#e0d3b6',trim=m?'#343436':'#514b42',glass='#34505b';
   for(const face of T.ShapeUtils.triangulateShape(ring.map(v=>new T.Vector2(...v)),[])){
    tri(...face.reverse().map(k=>[ring[k][0],top,ring[k][1]]),'#bcbab0');
   }
   for(const e of walls){
    const {x,z,l,dx,dz}=e,{band,p}=surface(x,z,dx,dz,kit);
    const panel=(a,w,y,Y,d,t,c)=>{if(w>0&&Y>y)band(a,(y+Y)/2,d,w,Y-y,t,c)};
    const strip=(y,Y,d,t,c)=>panel(l/2,l,y,Y,d,t,c);
    const foot=Math.min(B,ground(x,z),ground(x+dx*l,z+dz*l))-.16;
    const n=bays(e),side=m&&dx<-.9, cap=corner(e);
    strip(n?B+3.22:foot,top+.24,-.12,.25,wall);
    strip(top+.24,top+.38,0,.38,trim);
    strip(top-.42,top-.26,.06,.21,m?'#502e2a':'#decfb4');
    if(n){
     const w=l/n;
     for(let k=0;k<n;k++){
      const a=(k+.5)*w,open=door(e,k);
      for(const s of [-1,1]){
       panel(a+s*(w/2-.11),.22,foot,B+3.25,0,.4,wall);
       if(open){
        panel(a+s*.94,.14,foot,B+2.8,-.45,1.05,trim);
        panel(a+s*(w/2+1)/2,w/2-1,foot,B+2.8,-.12,.1,glass);
       }
      }
      if(!open){
       panel(a,w-.4,foot,B+.49,-.07,.22,wall);
       panel(a,w-.4,B+.49,B+2.82,-.12,.1,glass);
       panel(a,.065,B+.49,B+2.82,0,.13,trim);
      }
      panel(a,w-.4,B+2.8,B+3.24,-.08,.14,glass);
      panel(a,w,B+2.72,B+2.82,0,.22,trim);
     }
     strip(B+3.22,B+3.45,.06,.46,trim);
     if(retail)strip(B+3.45,B+4.13,.03,.23,'#746e61');
    }
    if(m&&(side||n)){
     strip(B+3.96,B+4.15,.05,.32,trim);
     const count=side?6:cap?1:3;
     for(let k=0;k<count;k++){
      const a=(k+.5)*l/count,w=l/count*.61;
      panel(a,w,B+4.84,B+7.15,.08,.21,trim);
      for(const s of [-1,1])panel(a+s*w*.235,w*.41,B+5,B+7,.2,.06,glass);
      panel(a,w+.18,B+4.75,B+4.9,.15,.42,trim);
      panel(a,w,B+6.38,B+6.46,.25,.1,trim);
     }
     if(cap)for(let j=0;j<9;j++)panel(l/2,l*Math.sqrt(1-(j/9)**2),top+.38+j*.09,top+.48+j*.09,-.45,1.3,'#b99a54');
     if(side){
      panel(l*.67,1.75,B,B+3.1,.03,.14,trim);
      for(let j=0;j<4;j++)panel(l*(.13+j*.14),1.2,B+2.3,B+3.3,.04,.14,glass);
     }
    }
    if(e===front){
     for(const u of retail?[.2,.66]:m?[]:[.34])tree(kit,p,l*u,3.1,retail?1.32:1.08);
    }
   }
  }

  replaceDefault(cell,h,{id:'shattuck-west-'+way,height,draw,blockedAt});
 }
}

// Three visible crowns on Shattuck. Keep the walk between tree wells and shops.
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

