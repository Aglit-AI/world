// 200 Lafayette at Broome. Original geometry estimated from Eden, Janine and
// Jim, 28 Dec 2023, CC BY 2.0. No image pixels are embedded.
// https://commons.wikimedia.org/wiki/File:200_Lafayette_Street_(53429052612).jpg
// https://creativecommons.org/licenses/by/2.0/
// Seven existing storeys, NYC CPC block 482 lot 37:
// https://a860-gpp.nyc.gov/downloads/cv43nx74k?locale=en
import {streetfront} from '../worlds/earth/streets/streetfront.js';

// Only the two public faces of the OpenFreeMap 14/4824/6159 outline.
// The rear light well, roof, solid, venue slots and floor heights stay intact.
export function identifyLafayette(b,frame){
  if(b.model||b.lift||b.authored||b.inferred||b.stepped||b.tiered||
     b.height<27||b.height>33||b.size<1100||b.size>1320)return;
  const [lat,lon]=frame.coords(b.x,b.z);
  if(Math.abs(lat-40.72147)>.0002||Math.abs(lon+73.998286)>.00025)return;
  const corner=frame.position(40.721198,-73.998249);
  const north=frame.position(40.721512,-73.997988);
  const west=frame.position(40.721332,-73.998569);
  const near=([x,z],[u,v])=>Math.hypot(x-u,z-v)<2;
  const ring=b.rim[0];
  let lafayette,broome;
  for(let i=0;i<ring.length;i++){
    const a=ring[i],c=ring[(i+1)%ring.length];
    const end=near(a,corner)?c:near(c,corner)?a:null;
    if(end&&near(end,north))lafayette=i;
    if(end&&near(end,west))broome=i;
  }
  if(lafayette===undefined||broome===undefined)return;
  b.lafayette={lafayette,broome};
  b.authored=true;
}

export function lafayetteWall(b,{x,z,u,v,l,sign,wall,base,box,quad,tri,ground,yaw,levels,coat}){
  const i=b.edgeIndex;
  if(i!==b.lafayette.lafayette&&i!==b.lafayette.broome)return false;
  const dx=(u-x)/l,dz=(v-z)/l,nx=sign*dz,nz=-sign*dx;
  const point=(s,y,q)=>[x+s*dx+q*nx,y,z+s*dz+q*nz];
  const at=(s,y,w,h,q,d,t)=>box(x+s*dx+q*nx,y,z+s*dz+q*nz,w,h,d,yaw,t);
  const face=(s,y,w,h,q,t)=>quad(point(s-w/2,y-h/2,q),point(s-w/2,y+h/2,q),
    point(s+w/2,y+h/2,q),point(s+w/2,y-h/2,q),t);
  const brick='#c7885c',gold='#d9a662',buff='#e0b783',iron='#28272a';
  const ashlar='#675447',wood='#81482c',glass='#394753',canvas='#eee6cd';
  const n=i===b.lafayette.lafayette?7:5,pitch=l/n,mid=l/2;
  const floor=(wall-base-.8)/7,second=base+floor,third=base+floor*2;
  // Keep the regular streetfront's exact door location and width. Only the
  // entrance edge runs this calculation, once at block construction.
  let door;
  if(i===b.entryEdge){
    const before=b.doors.length;
    streetfront(b,{x,z,u,v,l,sign,wall,base,levels,ground,yaw,coat,
      box:()=>{},sheet:{v:[],uv:[],c:[]}});
    if(b.doors.length>before)door=b.doors[before];
  }
  face(mid,(third+wall)/2,l,wall-third,.035,brick);
  face(mid,base+floor-1,l,2*floor+2,.04,ashlar);
  for(let k=1;k<16;k++)face(mid,base+floor*k/8,l,.043,.053,'#493c35');
  for(const y of [second,third,third+floor,wall-floor-.8])
    at(mid,y,l+.08,.21,.15,.37,y<=third?'#927862':buff);
  at(mid,wall-.66,l+.32,.26,.2,.54,ashlar);
  at(mid,wall-.27,l+.8,.46,.37,.94,'#584737');
  for(let k=0;k<n;k++){
    const s=(k+.5)*pitch,w=pitch*.77;
    {
      const y=ground(x+s*dx,z+s*dz),top=second-.26;
      if(top>y+.6){
        face(s,(y+top)/2,w,top-y,.08,wood);
        face(s,(y+top)/2,w-.35,top-y-.52,.11,glass);
        for(const side of [-1,1])face(s+side*w/6,(y+top)/2,.12,top-y,.13,wood);
        quad(point(s-w/2,top,.15),point(s+w/2,top,.15),
             point(s+w/2,top-.53,1.23),point(s-w/2,top-.53,1.23),canvas);
        at(s,top-.63,w,.21,1.23,.06,canvas);
      }
    }
    for(let row=1;row<=6;row++){
      const y=base+(row+.5)*floor,arch=row===2||row===6;
      const width=w/3-.18,r=width/2,lo=y-floor*.34,hi=y+floor*.34;
      const head=arch?hi-r:hi;
      for(const col of [-1,0,1]){
        const d=s+col*w/3;
        face(d,(lo+head)/2,width,head-lo,.09,glass);
        face(d,y+.2,width,.085,.12,iron);
        if(arch){
          for(let j=0;j<6;j++){
            const p=j*Math.PI/6,q=(j+1)*Math.PI/6;
            tri(point(d,head,.09),point(d+r*Math.cos(q),head+r*Math.sin(q),.09),
              point(d+r*Math.cos(p),head+r*Math.sin(p),.09),glass);
          }
        }
      }
      at(s,lo-.065,w+.23,.13,.12,.29,row===1?'#a18970':buff);
      if(row>=3&&row<=4){
        face(s,y+floor/2,w,.84,.08,gold);
        for(const col of [-1,0,1])face(s+col*w/3,y+floor/2,w*.27,.56,.1,'#ab663c');
      }
    }
  }
  if(door){
    const d=(door.x-x)*dx+(door.z-z)*dz,y=ground(door.x,door.z);
    at(d,y+1.38,door.length+.32,2.76,.18,.1,wood);
    face(d,y+1.39,door.length,2.53,.25,iron);
    face(d,y+1.63,door.length-.16,1.72,.27,glass);
    door.glazedEntry=true;
  }
  // Thin steel landings and alternating flights, batched with the wall.
  const s=mid,w=3.15;
  for(let row=1;row<=6;row++){
    const y=base+(row+.16)*floor;
    at(s,y,w,.105,.72,1.17,iron);
    at(s,y+1,w,.058,1.28,.065,iron);
    for(let j=-5;j<=5;j++)at(s+j*w/10,y+.5,.04,1,1.28,.045,iron);
    if(row===6)continue;
    const run=(row%2?1:-1)*2.68;
    for(const side of [.52,1.09]){
      const a=s-run/2,c=s+run/2;
      quad(point(a,y,side),point(a,y+.14,side),point(c,y+floor+.14,side),point(c,y+floor,side),iron);
    }
    for(let j=1;j<16;j++)at(s+run*(j/16-.5),y+floor*j/16,.21,.055,.81,.62,iron);
  }
  return true;
}
