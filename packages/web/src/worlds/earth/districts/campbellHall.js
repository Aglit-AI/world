// Campbell Hall, in metres from the northwest survey corner. The Mining
// Circle wing and the west solar screen are different elevations of the
// same building. See studios.com/uc-berkeley-campbell-hall.html and UCOP's
// Campbell Hall Replacement drawings for the section and materials.
import {box as solid,round} from '../../../mechanics/climb/solids.js';

import {scienceDoor,mountArrival} from './foyerVenues.js';
import {glazedBlocks} from '../../../buildings/architecture/glassOpenings.js';

export function campbellHall(b,{parent,box,tri,quad,glassSheet,signs,store,offset,ground,compactGraphics}){
  const [x0,z0]=b.rim[0][0], [x1,z1]=b.rim[0][8];
  const yaw=Math.atan2(z0-z1,x1-x0),c=Math.cos(yaw),s=Math.sin(yaw);
  const pos=(x,y,z)=>[x0+c*x+s*z,y,z0+c*z-s*x];
  const sand=0xe2d6be, cream=0xefe6d3, ash=0xbcafa0, stone=0xa49b90;
  const steel=0xb2bfbe, seam=0x828889, deep=0x3c4953, pane=0x49617a, sky=0x72949d;
  const clay=0xae5c42;
  b.ridges=[];
  function piece(x,y,z,w,h,d,col){
    const [a,,v]=pos(x,y,z);
    box(a,y,v,w,h,d,yaw,col);
  }
  const facade=glazedBlocks(pos,piece,quad,glassSheet);
  const [X,,Z]=pos(19.55,0,0),sill=ground(X,Z);
  const arrival=scienceDoor(b.name,'campus-slot-15-north',X,Z,yaw+Math.PI,sill);
  facade.opening(18.35,20.75,sill,sill+2.76,0);
  function surface(x,y,z,w,h,d,col){
    if(col===pane||col===sky)facade.pane(x,y,z,w,h,d);
    else if(h>.26&&Math.max(w,d)>.35&&Math.min(w,d)<=.22)facade.frame(x,y,z,w,h,d,col);
    else piece(x,y,z,w,h,d,col);
  }
  function contact(x,z,w,d,lo,top,kind='wall',more){
    if(!store)return;
    const [a,,v]=pos(x,0,z);
    store.add(solid(offset.x+a,offset.z+v,w/2,d/2,yaw,lo+offset.y,top+offset.y,kind,more));
  }
  function block(l,r,a,f,lo,top,col){
    const x=(l+r)/2,z=(a+f)/2;
    if(lo===0)facade.mass(l,r,a,f,lo,top,col);
    else piece(x,(lo+top)/2,z,r-l,top-lo,f-a,col);
    contact(x,z,r-l,f-a,lo===0?-Infinity:lo,top,lo===0?'wall':'roof');
  }
  // Joined rectangles follow the measured recesses at the west corners.
  facade.mass(0,28.9,0,10.1,0,33.66,sand);
  contact(9.175,.09,18.35,.18,-Infinity,33.66);
  contact(24.825,.09,8.15,.18,-Infinity,33.66);
  contact(19.55,.09,2.4,.18,-Infinity,sill);
  contact(19.55,.09,2.4,.18,sill+2.76,33.66);
  contact(14.45,5.05,28.9,10.1,33.41,33.66,'roof');
  for(const x of [.09,28.81])contact(x,5.05,.18,10.1,-Infinity,33.66);
  // One lower volume avoids a hidden wall at the old wing seam (x=17.9).
  facade.mass(.82,28.9,10.1,36.45,0,27.76,sand);
  facade.mass(17.9,28.9,10.1,36.45,27.76,31.15,sand);
  const link=15.74, southZ=36.45;
  const [sx,,sz]=pos(16.6,0,southZ), grade=ground(sx,sz);
  function envelope(l,r,a,f,lo,hi){
    if(hi>lo)contact((l+r)/2,(a+f)/2,r-l,f-a,lo,hi);
  }
  envelope(.82,14,10.1,southZ,-Infinity,27.76);
  envelope(19.2,28.9,10.1,southZ,-Infinity,31.15);
  envelope(14,19.2,10.1,30.45,-Infinity,27.76);
  envelope(17.9,19.2,10.1,southZ,27.76,31.15);
  // Retain solid spandrels, floors and fixed sidelights on both levels.
  let below=-Infinity;
  for(const y of [grade,link]){
    envelope(14,19.2,30.45,southZ,below,y);
    envelope(14,15.4,36.27,southZ,y,y+2.76);
    envelope(17.8,19.2,36.27,southZ,y,y+2.76);
    facade.opening(15.4,17.8,y,y+2.76,southZ);
    below=y+3.45;
  }
  envelope(14,19.2,30.45,southZ,below,27.76);
  block(-3.83,.82,10.1,30.62,0,28.72,deep);
  block(.82,17.9,10.1,28.6,27.76,30.88,ash);

  // Tile ridge at 35.7 m. The eaves overhang both gables and have a
  // walkable pitched top, with the matching solid extending to the hem.
  const left=-.52,right=29.42,mid=5.05,run=5.6,low=33.78,high=35.7;
  const ridge=(x,z)=>pos(x,high-Math.abs(z-mid)*(high-low)/run,z);
  for(const side of [-1,1]){
    const e=mid+side*run,L=side>0?left:right,R=side>0?right:left;
    const a=ridge(L,mid),d=ridge(R,mid),f=ridge(R,e),g=ridge(L,e);
    tri(a,g,f,clay,true);tri(a,f,d,clay,true);
    quad(g,pos(L,low-.23,e),pos(R,low-.23,e),f,ash);
    piece(14.45,low-.155,e,right-left,.125,.17,cream);
    if(!compactGraphics)for(let j=1;j<14;j++){
      const z=mid+side*run*j/14;
      piece(14.45,ridge(0,z)[1]+.008,z,29.92,.048,.09,j%3?0x9e503e:0xc67953);
    }
  }
  for(const x of [left,right]){
    const a=ridge(x,mid-run),d=ridge(x,mid+run),h=ridge(x,mid);
    if(x===left)tri(a,d,h,sand);else tri(d,a,h,sand);
    piece(x,low-.12,mid,.16,.24,run*2,cream);
  }
  piece(14.45,33.6,mid,29.94,.3,run*2,ash);
  piece(14.45,high,mid,30.1,.14,.27,0xc87c55);
  contact(14.45,mid,right-left,run*2,33.45,low,'roof',{ridge:'x',rise:high-low});

  // Penthouse and screened service returns above the lower east wing.
  function plant(l,r,a,f,base,y){
    block(l,r,a,f,base,y,steel);
    piece((l+r)/2,y-.055,(a+f)/2,r-l+.22,.12,f-a+.22,cream);
    for(let j=base+.3;j<y-.2;j+=.31){
      for(const z of [a,f])piece((l+r)/2,j,z,r-l-.38,.085,.11,seam);
      for(const x of [l,r])piece(x,j,(a+f)/2,.11,.085,f-a-.4,seam);
    }
  }
  plant(16.7,25.45,11.1,19.55,30.88,34.44);
  plant(14.8,26.1,24.4,28.6,30.88,32.62);
  plant(22.2,26.1,28.6,35.47,31.15,32.62);
  plant(4.15,7.8,21,23.5,30.88,32.5);

  // The nine north bays and eleven east bays share a 3.05 m module.
  const north=(x,y,w,h,v,d,col)=>surface(x,y,-v,w,h,d,col);
  const south=(x,y,w,h,v,d,col)=>surface(x,y,36.45+v,w,h,d,col);
  const east=(z,y,w,h,v,d,col)=>surface(28.9+v,y,z,d,h,w,col);
  const west=(z,y,w,h,v,d,col)=>surface(-v,y,z,d,h,w,col);
  const courses=[9.7,13.68,17.65,21.59,25.56,29.49];
  function windows(side,u,first,count,width=1.43,height=2.19){
    for(let i=first;i<count;i++){
      const y=courses[i],w=i?width:width+.34,h=i?height:2.58;
      side(u,y,w+.3,h+.29,.025,.15,i?ash:stone);
      side(u,y,w+.14,h+.14,.09,.13,deep);
      side(u,y,w,h,.16,.10,pane);
      side(u,y-h/2-.085,w+.32,.14,.17,.31,cream);
      if(!compactGraphics){
        side(u,y+h*.24,w,.058,.225,.08,steel);
        side(u-w*.19,y,.046,h,.22,.08,seam);
      }
    }
  }
  for(const [side,start,end] of [[north,0,28.9],[east,0,36.45],[south,.82,28.9],[west,0,10.1]]){
    const u=(start+end)/2,w=end-start;
    side(u,7.58,w,8.42,.03,.09,stone);
    for(const y of [11.85,15.79,19.75,23.71,27.66]){
      if(side===south&&y===15.79){
        for(const [l,r] of [[start,15.4],[17.8,end]])side((l+r)/2,y,r-l,.085,.056,.15,ash);
      }else side(u,y,w,.085,.056,.15,ash);
      if(y===11.85||y===27.66)side(u,y+.11,w,.16,.155,.39,cream);
    }
  }
  for(let j=0;j<9;j++)windows(north,1.64+j*3.05,j>=5&&j<=7?1:0,6,1.29,1.96);
  for(let j=0;j<11;j++)windows(east,3.08+j*3.05,0,6);
  for(let j=0;j<3;j++)windows(west,1.72+j*3.28,0,6,1.55);
  for(let j=0;j<4;j++)windows(south,19.55+j*2.62,j?0:1,6,1.3);
  for(let j=0;j<4;j++)windows(south,2.98+j*3.29,0,5,1.7);
  east(23.28,31.07,26.7,.23,.09,.55,cream);
  south(23.4,31.07,11.28,.23,.09,.55,cream);
  for(let i=0;i<8;i++){
    // Stop the bay strip above the moving leaf and its transom.
    const bottom=i===5?Math.max(8.82,sill+3.165):8.82;
    if(bottom<31.82)north(3.165+i*3.05,(bottom+31.82)/2,.037,31.82-bottom,.067,.041,ash);
  }
  north(14.45,31.37,28.98,.18,.16,.36,cream);
  for(let i=0;i<9;i++)north(1.64+i*3.05,32.38,2.61,.86,.02,.14,seam);

  // Panoramic glass stairs and the floating west brise soleil.
  const screen=(z,y,w,h,v,d,col)=>surface(-3.83-v,y,z,d,h,w,col);
  for(let i=0;i<5;i++){
    const y=courses[i];
    for(let j=0;j<13;j++){
      const z=10.9+j*1.563;
      screen(z,y,1.49,3.81,.03,.11,j<3?sky:pane);
      screen(z-.772,y,.089,3.97,.11,.19,steel);
    }
    screen(20.35,y-1.93,20.56,.17,.11,.36,cream);
    // Split flights remain legible through the light blue strips.
    if(!compactGraphics)for(let j=0;j<12;j++){
      const z=10.43+j*.343;
      screen(z,y-1.75+j*.31,.35,.15,.148,.073,steel);
    }
  }
  for(let j=0;j<=5;j++)screen(15.1+3.06*j,17.95,.16,20.38,.39,.81,ash);
  for(let i=0;i<35;i++)screen(22.76,8.5+i*.566,15.45,.165,.68,.67,i%4?steel:cream);
  screen(20.36,28.55,20.69,.33,.26,.83,cream);
  contact(-4.3,22.76,.94,15.45,8.21,28.72);
  for(const z of [10.1,30.62]){
    facade.pane(-1.52,17.91,z,4.56,20.53,.13);
    for(let j=0;j<4;j++)piece(-3.76+j*1.5,17.91,z,.097,20.57,.33,steel);
    for(const y of courses)piece(-1.52,y-1.96,z,4.62,.15,.32,cream);
  }

  // The north entrance looks onto Mining Circle. Follow the local grade at
  // each portal rather than extrapolating the higher east-side grade.
  function doors(side,u,px,pz,normal,primary){
    const [x,,z]=pos(px,0,pz),base=ground(x,z)-.05,y=base+1.55;
    if(primary){
      b.doors.push(arrival);
      mountArrival(arrival,parent,offset,store);
      for(const s of [-1,1])side(u+s*1.8,y,1.1,2.98,.23,.12,sky);
      side(u,sill+2.97,2.4,.39,.23,.12,sky);
    }else{
      southDoor('south',grade);
    }
    for(const k of [-1,1]){
      side(u+k*2.65,base+1.75,.45,3.65,.62,1.4,ash);
      contact(px+k*2.65,pz+(primary?-.62:.62),.45,1.4,-Infinity,base+3.55);
    }
    side(u,base+3.46,6.82,.58,.78,1.89,cream);
    side(u,base+3.79,6.94,.1,.78,1.97,seam);
    contact(px,pz+(primary?-.78:.78),6.94,1.97,base+3.17,base+3.84,'roof');
    if(primary)signs?.push({name:'C A M P B E L L   H A L L',engraved:true,
      theme:{tint:'#efe6d3'},front:{a:x,c:z,nx:-s,nz:-c,l:4.32},
      plaque:base+3.46,letterHeight:.47,projection:1.75});
  }
  function southDoor(key,y){
    const door=scienceDoor(b.name,'campus-slot-15-'+key,sx,sz,yaw,y);
    door.primary=false;
    door.side=key==='bridge'?'Physics South bridge':'South entrance';
    // Inferred academic landings, distinct from the surveyed north arrival.
    door.campusRoom={...door.campusRoom,half:2.6,depth:6,ceiling:3.45,
      async create(origin,floor,site,angle){
        const {inferredRoom}=await import('./inferredRoom.js');
        return inferredRoom(origin,floor,site,angle,b.name,{
          width:5.2,depth:6,ceiling:3.45,kind:'academic',shellGlass:true
        });
      }};
    b.doors.push(door);
    mountArrival(door,parent,offset,store);
    if(key==='south')for(const x of [14.8,18.4])south(x,y+1.38,1.08,2.76,.12,.1,sky);
    south(16.6,y+2.98,2.4,.4,.12,.1,sky);
    south(16.6,y+.009,2.4,.018,0,.26,0xeac441);
  }
  doors(north,19.55,19.55,0,yaw+Math.PI,true);
  doors(south,16.6,16.6,36.45,yaw,false);
  // Open-air third-floor connection to Physics South. The path underneath
  // stays unobstructed. The receiving building owns its own wall.
  southDoor('bridge',link);
  block(15.38,17.82,36.45,45.04,link-.31,link,steel);

  for(const x of [15.43,17.77]){
    piece(x,link+1.1,40.74,.095,.12,8.63,cream);
    piece(x,link+.5,40.74,.06,.12,8.63,seam);
    for(let j=0;j<9;j++)piece(x,link+.5,36.64+j*1.023,.09,1.1,.09,steel);
  }

  facade.finish();

  // Low southwest terrace, with its ribbed observatory shell. Panel colour
  // and the shutter slit are geometry, with no texture or extra draw call.
  for(const [x,z,w,d,n] of [[9.36,36.33,17.06,.083,12],[.96,33.44,.083,5.83,4]]){
    piece(x,28.91,z,w,.08,d,seam);
    for(let i=0;i<=n;i++)piece(x+w*(i/n-.5),28.31,z+d*(i/n-.5),.072,1.12,.072,steel);
  }
  const ox=5.68,oz=33.51,r=2.39,lip=28.62;
  const [dx,,dz]=pos(ox,0,oz);
  if(store)store.add(round(dx+offset.x,dz+offset.z,r,27.75+offset.y,lip+offset.y,'roof',{dome:r}));
  const n=compactGraphics?24:40,m=compactGraphics?6:10;
  const arc=(i,j)=>{
    const a=(i/n+.33)*Math.PI*2,t=j*Math.PI/(m*2);
    return pos(ox+r*Math.cos(a)*Math.cos(t),lip+r*Math.sin(t),oz+r*Math.sin(a)*Math.cos(t));
  };
  for(let i=0;i<n;i++){
    const a=arc(i,0),d=arc(i+1,0);
    quad(a,d,[d[0],27.74,d[2]],[a[0],27.74,a[2]],i%3?steel:seam);
    for(let j=0;j<m;j++){
      const shutter=i<Math.round(n*.095)&&j>0;
      const tone=shutter?deep:i%3===0?0xced8db:i%3===1?0xe8e8e2:0xdce0e1;
      const p=arc(i,j),q=arc(i,j+1),v=arc(i+1,j);
      if(j===m-1)tri(p,q,v,tone);
      else quad(p,q,arc(i+1,j+1),v,tone);
    }
  }
}
