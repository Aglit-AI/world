// 1950 LeConte Annex. OSM way 874446647 places the west entrance at
// node 4301518133. The three glazed portals and square screen follow
// the entrance photograph in KQED's 2020 LeConte renaming coverage.
// Bay spacing and stone courses are approximations in local metres.
import {box as solid} from '../../../mechanics/climb/solids.js';

const stone=0xd0c8b7, pale=0xe6ddc9, ash=0xb6ab99, granite=0x948d82;
const bronze=0x514d45, dark=0x303940, brick=0xa45842;

// Outer ring runs south along the west elevation. The roof and shell
// contacts belong to the combined building. Close each wall against
// its exact perimeter samples, including the lower east return.
function elevation(b,{box,quad,ground,compactGraphics,wall,glaze},i,bays,left=0,right=0){
  const ring=b.rim[0], [x,z]=ring[i], [u,v]=ring[(i+1)%ring.length];
  const length=Math.hypot(u-x,v-z), dx=(u-x)/length,dz=(v-z)/length;
  const yaw=Math.atan2(-dz,dx),nx=-dz,nz=dx;
  const at=(s,y,out)=>[x+s*dx+out*nx,y,z+s*dz+out*nz];
  function piece(s,y,out,w,h,depth,c){
    const [a,,k]=at(s,y,out);
    box(a,y,k,w,h,depth,yaw,c);
  }
  function panel(s,y,out,w,h,c){
    const a=s-w/2,k=s+w/2,lo=y-h/2,hi=y+h/2;
    quad(at(a,lo,out),at(k,lo,out),at(k,hi,out),at(a,hi,out),c);
  }
  const start=b.segments.slice(0,i).reduce((a,n)=>a+n,0);
  const end=b.segments.reduce((a,n)=>a+n,0);
  const point=j=>b.points.slice(j*3,j*3+3);
  const bottom=b.base-9;
  let top=Infinity;
  for(let j=start;j<start+b.segments[i];j++){
    const a=point(j),c=point((j+1)%end);
    wall(a,c,bottom,stone);
    top=Math.min(top,a[1],c[1]);
  }
  const mid=length/2;
  piece(mid,top-.43,.06,length,.52,.32,pale);
  piece(mid,top-.82,.04,length,.12,.19,granite);
  const pitch=(length-left-right)/bays;
  const w=Math.min(2.85,pitch*.72),h=2.94;
  for(let j=0;j<bays;j++){
    const s=left+(j+.5)*pitch;
    const grade=ground(x+s*dx,z+s*dz);
    for(let row=0;row<3;row++){
      const y=b.base+2.94+row*5.42;
      if(y+h/2>top-1 || y-h/2<grade+.18)continue;
      glaze(at,s,y-h/2,w,h,.125);
      for(const dir of [-1,1]){
        panel(s+dir*(w/2+.055),y,.034,.11,h+.22,granite);
        panel(s,y+dir*(h/2+.055),.034,w,.11,granite);
      }
      piece(s,y-h/2-.09,.12,w+.39,.16,.38,pale);
      panel(s,y+.68,.15,w+.04,.074,bronze);
      panel(s,y,.147,.083,h,bronze);
      if(!compactGraphics && w>2.3)for(const dir of [-1,1])
        panel(s+dir*w*.25,y,.14,.042,h,bronze);
    }
    if(j && !compactGraphics)panel(s-pitch/2,(top+grade)/2,.012,.027,top-grade-.55,ash);
  }
  for(const y of [b.base+.48,b.base+5.66,b.base+11.08]){
    if((i===2||i===3)&&y===b.base+.48&&b.physicsDoors){
      const center=i===2?mid-.63:mid+.63;
      panel(center,y,.018,length-1.26,.054,ash);
      piece(center,y-.22,.02,length-1.26,.36,.24,ash);
      continue;
    }
    panel(mid,y,.018,length,.054,ash);
    if(y===b.base+.48)piece(mid,y-.22,.02,length,.36,.24,ash);
  }
  return {at,piece,nx,nz,yaw,top,panel};
}

export function physicsNorth(b,ctx){
  // Interrupted west runs meet at the mapped entrance. Leave the
  // central 12 metres clear for the full-height screen and its piers.
  for(const [edge,count] of [[0,2],[1,4],[2,5],[4,4],[5,2],[6,1],[19,8]])
    elevation(b,ctx,edge,count,0,edge===2?6:0);
  const {at,piece,panel,nx,nz,yaw,top}=elevation(b,ctx,3,5,6);
  const {ground,store,offset,signs}=ctx;
  const [x,z]=b.rim[0][3],floor=b.base;
  const head=floor+4.2,cap=top-.86;
  const height=cap-head;
  // Jointed pale surround and a shadowed grid over the three entrances.
  ctx.glaze(at,0,head,10.8,height,.17);
  for(const side of [-1,1])piece(side*1.8,floor+2,.15,.32,4,.36,bronze);
  const rows=Math.max(1,Math.round(height/1.08));
  for(let j=0;j<=rows;j++)
    piece(0,head+j*height/rows,.255,10.96,.145,.27,pale);
  for(let j=-5;j<=5;j++)
    piece(j*1.08,head+height/2,.245,.145,height,.32,stone);
  for(const dir of [-1,1])
    piece(dir*5.65,(floor+cap)/2,.18,.62,cap-floor+.44,.64,pale);
  piece(0,head,.27,11.65,.38,.72,ash);
  piece(0,cap,.23,12,.32,.72,pale);
  for(const s of [-3.6,0,3.6]){
    if(s===0&&b.physicsDoors){
      ctx.glaze(at,0,floor+2.76,2.4,1.12,.385);
      piece(0,floor+3.94,.28,3.28,.12,.22,dark);
      for(const dir of [-1,1])piece(dir*1.5,floor+1.94,.28,.28,3.88,.22,dark);
      continue;
    }
    ctx.glaze(at,s,floor+.1,2.72,3.78,.385);
    piece(s,floor+3.94,.28,3.28,.12,.22,dark);
    piece(s,floor+1.52,.41,.075,2.84,.1,bronze);
    for(const dir of [-1,1]){
      piece(s+dir*1.5,floor+1.94,.28,.28,3.88,.22,dark);
      piece(s+dir*.15,floor+1.29,.51,.052,.59,.094,0xbaac8d);
    }
    piece(s,floor+2.99,.41,2.85,.1,.105,ash);
    piece(s,floor+.28,.43,2.72,.32,.08,bronze);
    const [a,,k]=at(s,floor,.45);
    b.doors.push({x:a,z:k,y:floor,normal:yaw,length:2.72,primary:s===0,interiorWing:s===0?'north':null,glazedEntry:true,shellGlass:true});
  }
  signs?.push({name:'PHYSICS NORTH',engraved:true,theme:{tint:'#e6ddc9'},
    front:{a:x,c:z,nx,nz,l:3.02},plaque:floor+3.47,letterHeight:.265,projection:.42});

  // Match the top landing and each brick tread to a climb contact.
  const rise=floor-ground(x+nx*5,z+nz*5);
  const count=Math.max(1,Math.min(16,Math.ceil(rise/.165)));
  for(let j=0;j<count;j++){
    const depth=j?.35:1.42, out=j?1.42+(j-.5)*depth:depth/2;
    const [a,,k]=at(0,0,out),y=floor-rise*j/count;
    const bottom=Math.min(y-.24,ground(a,k)-.55);
    piece(0,(y+bottom)/2,out,11.8,y-bottom,depth,j?brick:ash);
    piece(0,y-.035,out+depth/2,11.82,.07,.045,pale);
    if(store)store.add(solid(offset.x+a+nx*.01125,offset.z+k+nz*.01125,5.91,depth/2+.01125,yaw,-Infinity,offset.y+y,'roof'));
  }
}

// The connecting link may be drawn separately by the combined shell.
export function physicsConnector(b,ctx){
  elevation(b,ctx,7,3);
  elevation(b,ctx,17,1);
  elevation(b,ctx,18,2);
}
