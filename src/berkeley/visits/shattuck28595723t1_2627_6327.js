// EFTO-4346. OSM footprints, Esri aerial, Berkeley Espresso, Dough Zone and Triple Rock photos.
// Inferred upper bays, finishes, heights, service sides, canopy spacing and tree dimensions.
// Adapted from adjacent 1930 block guards, storefront framing and street tree.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const lots=[
 [28595723,11.8,3,[[1652,265],[1653,268],[1693,262],[1695,285],[1697,285],[1698,293],[1657,300],[1656,290],[1637,293],[1634,274],[1644,273],[1644,267]]],
 [227634061,12.1,3,[[1700,300],[1702,326],[1646,335],[1643,309]]],
 [28594161,5.9,1,[[1646,335],[1702,326],[1704,350],[1650,359]]]];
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

  const cafe=way===28595723, retail=levels===1;
  const bays=e=>e===front?(cafe?3:4):0;
  const door=(e,k)=>cafe?k!==1:k===(retail?1:2);
  function blockedAt(x,z){
   return walls.some(e=>{
    if(dist(e,x,z)>.18)return false;
    const w=e.l/(bays(e)||1),u=pos(e,x,z),k=Math.floor(u/w);
    return !bays(e)||!door(e,k)||Math.abs(u-(k+.5)*w)>.86;
   });
  }
  function draw(b,kit){
   const {T,tri,ground}=kit,top=b.eave,B=b.base;
   const wall=cafe?'#b6a284':retail?'#994f3a':'#cbc6b5',trim='#302f30',glass='#385561';
   for(const face of T.ShapeUtils.triangulateShape(ring.map(v=>new T.Vector2(...v)),[])){
    tri(...face.reverse().map(k=>[ring[k][0],top,ring[k][1]]),'#bcbab0');
   }
   for(const e of walls){
    const {x,z,l,dx,dz}=e,{band,p}=surface(x,z,dx,dz,kit);
    const panel=(a,w,y,Y,d,t,c)=>{if(w>0&&Y>y)band(a,(y+Y)/2,d,w,Y-y,t,c)};
    const strip=(y,Y,d,t,c)=>panel(l/2,l,y,Y,d,t,c);
    const foot=Math.min(B,ground(x,z),ground(x+dx*l,z+dz*l))-.16;
    const n=bays(e);
    strip(n?B+3.22:foot,top+.24,-.12,.25,wall);
    strip(top+.24,top+.38,0,.38,trim);
    strip(top-.42,top-.26,.06,.21,retail?'#602e23':'#decfb4');
    // The cafe frontage steps forward at its southern bay. Continue the
    // shop glazing around that step without adding another door.
    if(cafe&&!n&&dz>.94&&l>2.4){
     panel(l/2,l-.4,B+.46,B+3.28,.04,.1,trim);
     for(const k of [1,3])panel(k*l/4,l/2-.31,B+.56,B+2.7,.11,.06,glass);
     panel(l/2,l-.55,B+2.81,B+3.19,.12,.05,glass);
     strip(B+3.4,B+3.51,.72,1.5,'#9e3630');
     for(const y of [4.5,7.85]){
      panel(l/2,l*.61,B+y,B+y+2,.04,.14,trim);
      for(const k of [-1,1])panel(l/2+k*l*.14,l*.25,B+y+.1,B+y+1.9,.13,.04,glass);
      panel(l/2,l*.66,B+y-.09,B+y+.04,.15,.35,'#dac9ae');
     }
    }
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
      if(!retail&&!cafe&&!open){
       for(const y of [1.27,2.03])panel(a,w-.36,B+y,B+y+.07,.012,.12,trim);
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
     if(cafe){
      strip(B+3.4,B+3.51,.72,1.5,'#9e3630');
      for(let k=0;k<=n;k++)panel(k*l/n,.055,B+3.5,B+3.9,.74,.06,trim);
     }else if(retail){
      strip(B+3.45,B+4.22,-.01,.15,glass);
      strip(B+4.22,B+4.35,.06,.3,trim);
      for(let k=0;k<=8;k++)panel(k*l/8,.08,B+3.43,B+4.24,.05,.14,trim);
      // Projecting green blade, flared top and foot, with red inset.
      for(const y of [3.05,5.48])panel(l-.6,.22,B+y,B+y+.36,.91,1.67,'#175638');
      for(let j=0;j<6;j++)strip(B+4.48+j*.13,B+4.495+j*.13,.02,.035,'#b5745a');
      panel(l-.6,.18,B+3,B+5.7,.89,1.25,'#155342');
      for(const y of [3.15,5.55])panel(l-.6,.2,B+y,B+y+.12,.89,1.33,'#dfae65');
      panel(l-.6,.21,B+3.48,B+5.43,.9,.29,'#bd4236');
     }
     if(!retail&&!cafe){
      strip(B+3.44,B+3.95,.04,.16,'#47392f');
      for(let j=0;j<26;j++)panel((j+.5)*l/26,.065,B+3.46,B+3.94,.16,.14,'#936341');
     }
     tree(kit,p,l*(retail?.81:cafe?.36:.24),3.1,retail?1.21:.91);
    }
    if(levels>1 && (n||Math.abs(dx)>.93||dx<.25&&dz<-.94) && l>3){
     const count=Math.max(1,Math.round(l/(cafe?3.3:4)));
     for(let f=0;f<2;f++){
      const y=B+4.5+f*3.35;
      for(let k=0;k<count;k++){
       const a=l*(k+.5)/count,w=l/count*(cafe?.57:.7);
       panel(a,w,y,y+2,.04,.14,trim);
       for(const side of [-1,1])panel(a+side*w*.24,w*.43,y+.09,y+1.91,.13,.05,glass);
       panel(a,w+.16,y-.09,y+.04,.15,.35,'#dac9ae');
       panel(a,w,y+1.38,y+1.45,.16,.07,trim);
      }
     }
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


