// Foundry Square IV, 500 Howard Street. Original exterior on the streamed
// OpenStreetMap outline. Public references for height, occupancy and glazing:
// https://www.openstreetmap.org/way/113505811
// https://www.costar.com/article/390354131/how-anthropic-is-growing-its-office-empire-in-downtown-san-francisco
// https://500howard.buildingengines.com/geofire/BDPW?conid=2520978593&id_client_site_rel=0&id_site=145755250
// https://www.theeastcut.org/open-space/
import {surface} from './campusMasonry.js';
import {winding} from './shops.js';

export function anthropicOffice(data,frame,missionBay=false){
  const [cx,cz]=missionBay?frame.position(37.7691,-122.389):frame.position(37.78849,-122.39674);
  const [px,pz]=missionBay?frame.position(37.768722,-122.389464):frame.position(37.78857,-122.39625);
  let best=Infinity,house,edge,anchor,reverse;
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.part||h.lift||h.model||h.campusArt||h.size<1200||h.size>(missionBay?12500:5300)||
       Math.hypot(h.x-cx,h.z-cz)>(missionBay?52:23))continue;
    const ring=h.rim[0],s=winding(ring);
    // Pick a usable bay facing the First & Howard plaza, independent of
    // vertex order and of tenant labels supplied by the map.
    ring.forEach(([x,z],i)=>{
      const [u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-x,v-z);
      if(l<9)return;
      const a=(x+u)/2,c=(z+v)/2;
      const facing=s*((px-a)*(v-z)-(pz-c)*(u-x))/l;
      const score=Math.hypot(px-a,pz-c)-.4*facing;
      if(facing<=0||score>=best)return;
      best=score;house=h;edge=i;anchor={x:a,z:c};reverse=s<0;
    });
  }
  if(!house)return;
  // Reuse the same glazing system on the broader, lower Mission Bay facade.
  const name=missionBay?'OpenAI · 1515 Third':'Anthropic · 500 Howard';
  const levels=missionBay?Math.min(8,Math.max(4,house.levels||5)):10;
  Object.assign(house,{name,anchor,height:missionBay?levels*4.2+2:46,levels,unknown:false,shape:'flat',
    pitched:false,tiered:true,colour:missionBay?'#849fa9':'#6191a5',tile:'#617382',
    metadata:{...house.metadata,'building:material':'glass'},
    campusArt:{wall:curtain,reverse,edge,missionBay,entryId:missionBay?'sf-third-1515':'sf-foundry-iv',approach:17,pitch:-.42}});
  if(!data.names.some(([n])=>n===name))data.names.push([name,anchor.x,anchor.z,true]);
}

const ink='#253e55',metal='#bcd1d5',light='#fff0cf';
function curtain(b,kit){
  const {l,i,wall,base,signs,courtyard}=kit;
  if(courtyard||l<.6)return;
  let {x,z,u,v}=kit;
  if(b.campusArt.reverse){[x,u]=[u,x];[z,v]=[v,z]}
  const dx=(u-x)/l,dz=(v-z)/l,m=l/2;
  const {p,band}=surface(x,z,dx,dz,kit);
  // The shell itself is the blue glass. Single faces add spandrels and
  // cel highlights without building a second skin or a box per window.
  const strip=(a,c,y,h,d,t)=>kit.quad(p(a,y,d),p(a,y+h,d),p(c,y+h,d),p(c,y,d),t);
  const third=b.campusArt.missionBay,rows=b.levels-1;
  const lobby=base+6.4,step=(wall-lobby)/rows;
  const bays=Math.max(1,Math.round(l/2.05)),w=l/bays;
  band(m,wall-.32,.14,l,.64,.38,metal);
  if(l<2)return;
  for(let row=0;row<rows;row++){
    const y=lobby+row*step;
    strip(0,l,y-.38,.76,.055,third?'#e3e2d8':ink);
    strip(0,l,y+.38,.13,.055,metal);
    // A stepped skyline reflection, interrupted by occasional warm blinds.
    const start=(row*3+i)%bays;
    const end=Math.min(bays,start+Math.ceil(bays*.28));
    strip(start*w,end*w,y+.51,step-1,.055,row>5?'#a7d9df':'#47768c');
    if(row%3===1&&start>0)strip((start-1)*w,start*w,y+.51,1.65,.055,'#ffdaaa');
  }
  for(let j=0;j<bays;j++){
    const a=j*w;
    strip(a,a+.11,lobby-.38,wall-lobby-.03,.11,third?'#f7f7ea':j%4?metal:ink);
  }
  band(m,lobby-.36,.22,l,.24,.55,metal);
  const front=i===b.campusArt.edge;
  for(let j=0;j<bays;j+=2){
    const a=j*w+.2;
    if(!front||Math.abs(a-m)>3.7)band(a,base+2.8,.18,.37,6.2,.47,'#ddd6cb');
  }
  if(!front)return;
  // Projecting steel canopy, amber soffit and twin pairs of glass doors.
  band(m,base+4.25,1.15,8.4,.27,2.55,ink);
  band(m,base+4.12,2.14,8,.09,.27,light);
  band(m,base+4.45,2.36,8.4,.24,.16,metal);
  strip(m-2.6,m+2.6,base,4,.14,'#24475c');
  for(let k=-2;k<=2;k++)band(m+k*1.28,base+2,.21,.105,4,.18,metal);
  for(const s of [-1,1])for(const t of [-1,1])
    band(m+s*1.28+t*.19,base+1.23,.37,.055,.84,.09,light);
  const plaque=base+5.33;
  band(m,plaque,.26,8.4,1.25,.57,ink);
  signs.push({name:third?'1515 THIRD':'500 HOWARD',engraved:true,theme:{tint:ink},plaque,
    letterHeight:.84,projection:.58,front:{a:b.anchor.x,c:b.anchor.z,nx:dz,nz:-dx,l:8}});
  b.doors.push({...b.anchor,normal:Math.atan2(dz,-dx),length:5.2,primary:true});
}
