import {moffittCuts,installMoffitt,moffittDatum} from './moffittDoors.js';
import {fsmTerraceDetail} from './fsmTerraceDetail.js';
// Moffitt Undergraduate Library. The reference elevation shows a deep
// canopy, pierced concrete guards and shaded study bands above a sloped path.
// https://capitalstrategies.berkeley.edu/moffitt-renovation
// Bay spacing and terrace levels are estimates. Keep the surveyed roof,
// southern cafe threshold and shop geometry in their original world frame.
export function moffittFront(b,{i,ring,sign,ground,box,tri,quad,signs,parent,contact}){
  if(ring!==b.rim[0]||ring.length!==8||i<0||i>=8)return false;
  const [a,c]=ring[i],[h,k]=ring[(i+1)%ring.length];
  const length=Math.hypot(h-a,k-c),u=(h-a)/length,v=(k-c)/length;
  const nx=sign*v,nz=-sign*u,yaw=-Math.atan2(v,u);
  if(i===2)fsmTerraceDetail({a,c,u,v,nx,nz,yaw,ground,box,tri,quad});
  const top=b.eave;
  const stone='#b7b2a7',cap='#dfdcd1',edge='#8b8881',shadow='#4e514f',bronze='#373c3c';
  const block=(t,y,w,H,d,out,color,role)=>box(a+u*t+nx*out,y,c+v*t+nz*out,w,H,d,yaw,color,role);
  const grade=t=>ground(a+u*t,c+v*t);
  const gaps=[];
  for(const cut of moffittCuts(i,a,c,h,k,ground)){
    // Deep guards sit outward of the measured face. Clear the door head
    // and leave room at the turns for the actual bronze jamb returns.
    gaps.push({lo:cut.lo*length-.045,hi:cut.hi*length+.045,foot:cut.y-.25,head:cut.head+.06});
  }
  if(i===2)installMoffitt(b,parent,ground,contact,signs);
  // Eaves and floors stay level across the grade. Only the downhill
  // elevations expose the lower tiers. Clip each course at actual shops.
  function span(lo,hi,y,H,d,out,color,role){
    let left=lo;
    for(const g of gaps){
      if(y+H*.5<=(g.foot??-Infinity)||y-H*.5>=g.head||g.hi<=left||g.lo>=hi)continue;
      if(g.lo>left)block((left+g.lo)*.5,y,g.lo-left,H,d,out,color,role);
      left=g.hi;
    }
    if(hi>left)block((left+hi)*.5,y,hi-left,H,d,out,color,role);
  }
  gaps.sort((a,b)=>a.lo-b.lo);
  const corner=i===0||i===1||i===2||i===5;
  const end=i===0||i===1||i===4||i===7;
  const band=(y,H,depth,out,color)=>span(corner?-out-depth/2:0,length+(end?out+depth/2:0),y,H,depth,out,color);
  band(top-.22,.53,1.92,.91,stone);
  band(top+.06,.08,1.99,.93,cap);
  band(top-.54,.13,1.83,.88,shadow);
  const n=Math.max(1,Math.round(length/6)),pitch=length/n;
  const heights=Array.from({length:n+1},(_,j)=>grade(j*pitch));
  // Register the bands to the permanent F3 sill. The measured roof edge
  // is about .45 m higher than four nominal rises above the threshold.
  const rise=4.04,sill=moffittDatum(ground);
  for(let row=1;row<=5;row++){
    const floor=sill+(4-row)*rise;
    if(floor+rise<Math.min(...heights))break;
    for(let j=0;j<n;j++){
      const lo=j*pitch,hi=lo+pitch;
      const bottom=Math.max(floor+.22,Math.min(heights[j],heights[j+1])+.13);
      const head=(row===1?top:floor+rise)-.54;
      if(head-bottom<.65)continue;
      // One sheet per clear span. The concrete piers and bronze divisions
      // remain separate, and span() keeps both accessible entries clear.
      span(lo,hi,(bottom+head)/2,head-bottom,.08,.087,bronze,'pane');
      const panes=Math.max(2,Math.round(pitch/1.52));
      for(let p=0;p<panes;p++){
        const start=lo+p*pitch/panes;
        span(start,start+.075,(bottom+head)/2,head-bottom,.14,.18,bronze);
      }
      span(lo,hi,head-.48,.08,.11,.18,bronze);
      // A ground-level threshold has neither a cantilever nor a guard.
      // Require space under the projecting fascia at both ends of the bay.
      if(floor-.34<=Math.max(heights[j],heights[j+1]))continue;
      const ledge=(y,h,d,out,tint)=>{
        const reach=out+d/2;
        span(lo-(!j&&corner?reach:0),hi+(j===n-1&&end?reach:0),y,h,d,out,tint);
      };
      ledge(floor-.03,.43,1.57,.75,edge);
      ledge(floor+.14,.17,1.62,.77,cap);
      ledge(floor-.29,.1,1.44,.7,shadow);
      // Small openings between the solid upstand and concrete rail.
      span(lo,hi,floor+.49,.64,.25,1.36,(j+row)%3?stone:'#afa99e');
      span(lo,hi,floor+1.16,.17,.32,1.36,cap);
      for(let p=0;p<3;p++){
        const t=lo+p*pitch/3;
        span(t,t+.18,floor+.94,.31,.24,1.36,cap);
      }
    }
  }
  // Cast concrete cores at the turns. A few reveals mark the formwork
  // without generating a separate material or mesh per panel.
  for(let j=0;j<n;j++){
    const t=j*pitch,core=(!j&&corner)||n>5&&j===Math.floor(n*.65);
    const w=core?2.55:.48,m=core?t+w*.5:t+.24;
    const base=heights[j]-.34,H=top-base;
    span(m-w*.5,m+w*.5,base+H*.5,H,core?1.92:.88,core?.91:.43,core?'#c9c3b9':stone);
    if(!core)continue;
    span(m-.02,m+.02,base+H*.5,H,.045,1.88,edge);
    for(let y=top-2;y>base;y-=2.02)span(m-w*.5,m+w*.5,y,.035,.045,1.88,edge);
  }
  return true;
}

