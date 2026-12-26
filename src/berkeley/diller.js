// 1450 Third, UCSF Helen Diller Building. The two street elevations only.
// Photo reference, HaeB (July 2020), Wikimedia Commons CC BY-SA 4.0,
// File:UCSF Helen Diller Family Cancer Research Building (July 2020).jpg
// https://www.vinoly.com/works/university-of-california-san-francisco-helen-diller-family-cancer-research-building/
// https://www.sfgate.com/entertainment/article/UCSF-s-Diller-Building-better-inside-than-out-3296397.php
// The band extents, panel colours and bay widths are artist estimates.
// No photographs or captured textures embedded.
import {surface} from './campusMasonry.js';
import {winding} from './shops.js';

export const labFront={height:25,floor:5.15,pitch:4.8,wrap:14.6,stone:23.8,office:32.5};
export function diller(data,frame){
  const [cx,cz]=frame.position(37.7702165,-122.389857);
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.lift||b.part||b.model||b.authored||b.campusArt||b.rim.length!==1||
      b.rim[0].length!==4||Math.hypot(b.x-cx,b.z-cz)>6)continue;
    const r=b.rim[0],reverse=winding(r)<0;
    const side=(i)=>{
      let a=r[i],c=r[(i+1)%4];
      if(reverse)[a,c]=[c,a];
      return {i,a,c,dx:c[0]-a[0],dz:c[1]-a[1]};
    };
    const sides=r.map((_,i)=>side(i));
    const east=sides.find(s=>s.dz>81&&s.dz<86&&Math.abs(s.dx)<8);
    const south=sides.find(s=>s.dx< -38&&s.dx> -42&&Math.abs(s.dz)<5);
    if(!east||!south||east.c!==south.a)continue;
    const l=Math.hypot(east.dx,east.dz),dx=east.dx/l,dz=east.dz/l;
    const point=(back,out)=>[east.c[0]-dx*back+dz*out,east.c[1]-dz*back-dx*out];
    const [x,z]=point((labFront.stone+labFront.office)/2,0);
    Object.assign(b,{levels:5,height:labFront.height,shape:'flat',tiered:true,pitched:false,
      unknown:false,colour:'#d8cbba',tile:'#847f76',anchor:{x,z},entryEdge:east.i,
      campusArt:{wall:streetWall,reverse,east:east.i,streetEdges:new Set([east.i,south.i])}});
    return;
  }
}
function streetWall(b,kit){
  let {x,z,u,v,l,base,wall,quad}=kit;
  if(b.campusArt.reverse){[x,u]=[u,x];[z,v]=[v,z]}
  const east=kit.i===b.campusArt.east,dx=(u-x)/l,dz=(v-z)/l;
  const {p,band}=surface(x,z,dx,dz,kit);
  const {floor,pitch,wrap,stone,office}=labFront;
  const H=wall-base,ink='#374454',teal='#40636a',edge='#b5baba';
  const panel=(a,c,y,t,d,col)=>quad(p(a,base+y,d),p(a,base+t,d),p(c,base+t,d),p(c,base+y,d),col);
  const bar=(a,c,y,d,h,w,col)=>band((a+c)/2,base+y,d,c-a,h,w,col);
  const from=east?l-stone:0,to=l;
  panel(from,to,-.5,floor,.08,'#b69f83');
  for(let j=0;j<4;j++){
    const y=floor+j*pitch;
    panel(from,to,y,y+pitch,.085,j%2?'#eadcc7':'#dfd0ba');
    panel(from,to,y,y+.075,.096,'#958b80');
    const start=east?l-wrap:.06,end=east?l:l-.06;
    panel(start,end,y+.16,y+2.86,.13,ink);
    panel(start+.06,end-.06,y+.3,y+2.72,.15,j===3&&east?'#92928d':teal);
    if(east){
      panel(start+1.7,end-1.9,y+.23,y+2.03,.18,'#9b9c98');
      bar(start,end,y+2.06,.21,.075,.16,edge);
      for(const a of [start+1.68,end-1.89])band(a,base+y+1.51,.21,.1,2.58,.16,ink);
    }else{
      for(let a=1.48;a<l;a+=1.55)band(a,base+y+1.5,.18,.075,2.65,.14,ink);
      for(const d of [.37,.8,1.23])bar(start,end,y+2.91,d,.095,.32,edge);
      for(let a=.3;a<l;a+=3.1)band(a,base+y+2.82,.78,.095,.12,1.46,'#657379');
    }
  }
  for(let i=0;i<5;i++)bar(from,to,4+i*.16,.16,.075,.14,ink);
  bar(from,to,H-.15,.22,.25,.54,'#c5bfb1');
  if(!east){
    for(const a of [.36*l,.69*l]){
      panel(a-2,a+2,0,3.88,.16,'#565851');
      for(const s of [-1,1])band(a+s*1.86,base+1.95,.35,.32,3.9,.65,'#dfd7c5');
    }
    return;
  }
  const end=l-office,start=l-stone,mid=(start+end)/2;
  panel(0,end,-.5,H,.1,'#a5adb4');
  for(let j=0;j<4;j++){
    const y=floor+j*pitch;
    panel(.08,end,y+.2,y+2.89,.14,ink);
    panel(.12,end-.1,y+.35,y+2.74,.16,j%2?'#567989':'#537082');
    bar(0,end,y+2.1,.21,.125,.15,'#a2b0b1');
    bar(0,end,y+.17,.22,.18,.42,edge);
    for(let a=1.6;a<end;a+=1.6)band(a,base+y+1.5,.2,.079,2.56,.14,ink);
  }
  panel(0,start,-.4,floor,.135,'#344f58');
  panel(end,start,floor,H,.15,'#536368');
  band(start-.76,base+H/2+2.3,.36,1.52,H-1.7,.65,'#eeeade');
  for(let a=1.6;a<start-1.8;a+=4.8)band(a,base+floor/2,.31,.32,floor,.54,'#a39e95');
  bar(end,start,4.22,.94,.21,1.92,'#c0c6c4');
  for(const s of [-1,1]){
    const a=mid+s*.69;
    panel(a-.66,a+.66,0,3.13,.22,'#729394');
    band(mid+s*.12,base+1.33,.31,.06,.94,.12,edge);
  }
  b.doors.push({...b.anchor,normal:Math.atan2(dz,-dx),length:2.76,primary:true});
}
