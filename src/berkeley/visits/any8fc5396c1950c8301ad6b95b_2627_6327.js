// Regent Street. OSM way corners, Google satellite and March 2025 westward
// panoramas o8btWHlDQezOaJI-12dNXQ and jicW0-dKV3rkjlK1OEinFA.
// Heights, side and rear openings, planting depths and obscured 2536 entry inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819914776,[[8014,8553],[7196,8485],[7127,9834],[7945,9902]]],
 [819914963,[[1352,7778],[558,7703],[467,9260],[1261,9335]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([id,coords],shingle)=>{
  const corners=coords.map(([a,b])=>frame.position(37.863+a/1e7,-122.257-b/1e7));
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const ring=corners.map(([a,b])=>h.rim[0].find(([x,z])=>Math.hypot(x-a,z-b)<1.05));
   if(ring.every(Boolean))matches.push({cell,h,ring});
  }
  if(matches.length!==1)return;
  const {cell,h,ring}=matches[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const walls=ring.map(([x,z],k)=>{
   const [a,b]=ring[(k+1)%4],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  const W=walls[0].l,D=walls[1].l,m=W/2,door=W*.315,bay=W*.735;
  function blockedAt(x,z){
   return walls.some(({x:a,z:b,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(!k&&!shingle&&Math.abs(u-W+.1)<.12&&d>.26&&d<6.76)return true;
    if(u<-.12||u>l+.12)return false;
    if(k)return Math.abs(d)<.15;
    return Math.abs(d)<.15&&Math.abs(u-door)>.78||
     Math.abs(Math.abs(u-door)-.91)<.11&&d>-.65&&d<(shingle?2.88:2.1)||
     shingle&&Math.abs(u-bay)<1.73&&d>0&&d<.8-Math.max(0,Math.abs(u-bay)-.89)*.78;
   });
  }
  function draw(b,kit){
   const {tri,quad,ground,glassSheet}=kit,top=b.eave;
   const skin=shingle?'#69675d':'#d5d6cf',trim='#efe8d6',roof=shingle?'#62534c':'#555861';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {band:B,p}=face(walls[0]);
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   const floor=grade(door,1)+(shingle?1.16:.54);
   // A single opening schedule cuts both the wall and its weatherboards.
   // Clear residential glazing, no invented blinds or interior fittings.
   function envelope({band:F,p:P},L,lo,hi,lights,voids=[]){
    const holes=[...voids];
    for(const [u,y,w,h] of lights){
     const a=u-w/2,c=u+w/2,sill=y-h/2,head=y+h/2;
     holes.push([a,c,sill,head]);
     glassSheet(P(a,sill,-.028),P(c,sill,-.028),h);
     for(const sign of [-1,1]){
      F(u+sign*(w+.072)/2,y,.034,.072,h+.14,.24,trim);
      F(u,y+sign*(h+.07)/2,.034,w,.07,.24,trim);
     }
     F(u,y,.01,w,.052,.081,trim);
     F(u,sill-.082,.113,w+.18,.064,.19,trim);
    }
    const levels=[...new Set([lo,hi,...holes.flatMap(q=>q.slice(2))])].sort((a,b)=>a-b);
    function fill(a,c,bottom,head){
     if(c-a<.001||head-bottom<.001)return;
     const mid=(a+c)/2;
     F(mid,(bottom+head)/2,0,c-a,head-bottom,.24,skin);
     for(let y=hi-.22;y>bottom+.011;y-=shingle?.23:.16)
      if(y<head-.011)F(mid,y,.124,c-a,.021,.03,shingle?'#524f46':'#b6bbb8');
    }
    holes.sort((a,b)=>a[0]-b[0]);
    for(let j=1;j<levels.length;j++){
     const bottom=levels[j-1],head=levels[j];
     if(bottom<lo||head>hi)continue;
     let start=0;
     for(const [a,c,sill,lintel] of holes){
      if(sill>=head||lintel<=bottom)continue;
      fill(start,a,bottom,head);
      start=Math.max(start,c);
     }
     fill(start,L,bottom,head);
    }
   }
   // Thin decks with undersides leave both storeys empty.
   const split=floor+3.09;
   for(const y of [floor,split,top-.04])
    B(m,y-.069,-D/2,W-.14,.138,D-.14,'#b09a80');
   walls.forEach((wall,k)=>{
    const local=face(wall),{band:F,p:P}=local,L=wall.l;
    const [x,,z]=P(L/2,0,0),lo=Math.min(ground(x,z),b.base)-.42;
    const lights=[],voids=[];
    if(k){
     const count=k===2?3:4;
     for(let n=0;n<count;n++)
      for(const y of [floor+1.5,top-1.55])lights.push([(n+.5)*L/count,y,1.04,1.48]);
    }else{
     voids.push([door-.83,door+.83,lo,floor+2.36]);
     for(const u of [W*.32,W*.68])lights.push([u,top-1.53,shingle?1.05:1.48,1.62]);
     if(shingle){
      voids.push([bay-1.73,bay+1.73,floor,floor+2.73]);
      lights.push([1.23,floor+1.67,1.14,.78]);
     }else lights.push([bay,floor+1.4,1.86,1.45]);
    }
    envelope(local,L,lo,top,lights,voids);
    F(L/2,top-.13,.18,L+.48,.24,.32,trim);
    F(L/2,top,.3,L+.95,.13,.64,trim);
    for(let u=.2;u<L;u+=.65)F(u,top-.24,.32,.09,.12,.53,trim);
   });
   const ridge=top+1.63,A=p(m,ridge,-m),C=p(m,ridge,m-D);
   const a=p(-.52,top,.52),c=p(W+.52,top,.52),e=p(W+.52,top,-D-.52),f=p(-.52,top,-D-.52);
   tri(a,A,c,roof);quad(c,A,C,e,roof);tri(e,C,f,roof);quad(f,C,A,a,roof);
   const [dx,,dz]=p(m-1.1,0,.1);
   envelope(surface(dx,dz,walls[0].dx,walls[0].dz,kit),2.2,top,top+1.1,
    [[.65,top+.63,.73,.48],[1.55,top+.63,.73,.48]]);
   for(const s of [-1,1])B(m+s*1.04,top+.55,-.86,.12,1.1,1.92,skin);
   B(m,top+1.12,-.86,2.65,.15,2.36,trim);
   const cap=p(m,top+1.55,-.9);
   const rim=[[-1.4,.4],[1.4,.4],[1.4,-2.2],[-1.4,-2.2]].map(([u,d])=>p(m+u,top+1.2,d));
   rim.forEach((v,n)=>tri(v,cap,rim[(n+1)%4],roof));
   if(shingle){
    // Three actual bay planes. The side lights follow the angled returns.
    const side=[[-1.73,.12],[-.89,.78],[.89,.78],[1.73,.12]];
    for(let j=0;j<3;j++){
     const [u,d]=side[j],[v,t]=side[j+1],len=Math.hypot(v-u,t-d);
     const [x,,z]=p(bay+u,0,d),[xx,,zz]=p(bay+v,0,t);
     const local=surface(x,z,(xx-x)/len,(zz-z)/len,kit);
     const lo=Math.min(grade(bay+u,d),grade(bay+v,t))-.15;
     envelope(local,len,lo,floor+2.73,[[len/2,floor+1.26,j===1?1.54:.64,1.85]]);
     local.band(len/2,floor+.14,.09,len+.05,.11,.15,trim);
    }
    const deck=(u,d)=>p(bay+u,floor,d);
    quad(deck(-1.73,0),deck(1.73,0),deck(.89,.78),deck(-.89,.78),'#b09a80');
   }
   B(m,floor+2.83,.69,W+.36,.21,1.61,trim);
   B(m,floor+2.99,.69,W+.46,.13,1.76,roof);
   for(const s of [-1,1]){
    B(door+s*.88,floor+1.19,-.31,.12,2.4,.76,'#68594c');
    B(door+s*.91,floor+1.35,1.08,.18,2.7,.18,trim);
   }
   // Narrow stiles and a transom leave the recessed passage open.
   for(const s of [-1,1])B(door+s*.79,floor+1.13,-.52,.09,2.26,.14,trim);
   B(door,floor+2.28,-.52,1.66,.14,.14,trim);
   B(door,floor-.1,.26,1.85,.2,1.64,'#80766b');
   const steps=shingle?7:4;
   for(let n=0;n<steps;n++){
    const d=1.18+.26*n,y=grade(door,d),rise=Math.max(.03,(floor-y)*(steps-n)/(steps+1));
    B(door,y+rise/2-.05,d,1.74,rise+.1,.28,'#796d63');
    for(const s of [-1,1]){
     B(door+s*.91,y+rise+.38,d,.04,.77,.04,'#373435');
     B(door+s*.91,y+rise+.78,d,.075,.08,.29,'#373435');
    }
   }
   // Sample each corner so the paving follows the approach to the sidewalk.
   function strip(a,c,from,to,color){
    for(let d=from;d<to;d+=.45){
     const end=Math.min(to,d+.45),q=(u,v)=>p(u,grade(u,v)+.035,v);
     quad(q(a,d),q(c,d),q(c,end),q(a,end),color);
    }
   }
   const walkEnd=shingle?5.6:7;
   strip(door-.83,door+.83,1.06+.26*steps,walkEnd,'#aaa59b');
   strip(door+.83,W-.11,shingle?.93:.24,walkEnd,shingle?'#82904b':'#686966');
   strip(.06,door-.83,1.12,walkEnd,shingle?'#697e41':'#828e52');
   if(!shingle){
    // Short timber fence along the southern edge of the parking pad.
    for(let n=0;n<34;n++){
     const d=.37+n*.19,y=grade(W-.08,d);
     B(W-.08,y+.72,d,.085,1.5,.18,n%3?'#806555':'#735747');
     if(n%8===0)B(W-.15,y+.76,d,.13,1.58,.13,'#624b41');
    }
   }
   if(shingle)for(let n=0;n<12;n++){
    const d=1.44+.35*n,y=grade(.58,d),h=2.42+.17*Math.sin(n);
    for(let t=0;t<3;t++){
     const u=.58+.21*Math.sin(n+t*3),r=.66-t*.09;
     for(let k=0;k<9;k++){
      const pt=v=>p(u+r*Math.cos(v),y+t*.75-.06,d+r*Math.sin(v));
      tri(pt(k*.7),pt(k*.7+.71),p(u+.12,y+h-1.15+t*.64,d),['#52612a','#768039','#42592b'][(k+n+t)%3]);
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'regent-'+id,height:shingle?7.45:6.95,draw,blockedAt});
 });
}
