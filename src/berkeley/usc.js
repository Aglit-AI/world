// University Park, Alumni Park axis. Tier 1 exterior studies, Dec 2026.
// OSM contributors: way 406923885 and relation 6095470 (outer 406923848).
// The mapped heights include the tower / clerestory. Wing heights, colours,
// returns and opening dimensions are estimated from the USC front photographs.
import {handmade,preserved} from './handmade.js';
import {parkedEntry} from './uscDoor.js';
import {referenceShell} from './dohenyReferenceShell.js';
import {leavey} from './uscLeavey.js';
import {winding} from './shops.js';

const sites=[
  {id:'usc-bovard',name:'Bovard Administration Building',lat:34.020895,lon:-118.285362,
   side:1,width:12.4,depth:13,wing:14.8,top:34.1,brick:'#ae6551'},
  {id:'usc-doheny',name:'Doheny Memorial Library',lat:34.020277,lon:-118.283969,
   side:-1,width:10,depth:25,wing:17.5,top:22.8,brick:'#b77c65'}
];
const stone='#ead4af',ivory='#f6e6cd',glass='#344452',shadow='#493537',door='#402923';
const c=.884,s=.467;

// Match a point on the front AND two points inside the same footprint.
// Some streamed polygons have lost their way tag or merged the entry edges.
export function universityPark(houses,frame,inside){
  const [ax,az]=frame.position(34.020535,-118.28454);
  if(Math.abs(ax)>6000||Math.abs(az)>6000)return houses;
  return houses.map(h=>{
    if(h.part||h.lift||h.authored||h.campusArt||preserved(h)||h.model?.observed||h.tiered||h.size<900)return h;
    const library=leavey(h,frame);
    if(library)return library;
    for(const site of sites){
      const [x,z]=frame.position(site.lat,site.lon),nx=c*site.side,nz=s*site.side;
      if(Math.hypot(h.x-x,h.z-z)>85)continue;
      const contains=(a,d)=>inside(x-nz*a-nx*d,z+nx*a-nz*d,h.rim[0]);
      if(!contains(0,5)||!contains(0,11)||contains(0,-3)||!contains(4,5)||!contains(-4,5))continue;
      const tower=site.side===1,depth=tower?12:17,back=tower?0:6,width=tower?12.4:23;
      const yaw=Math.atan2(nx,nz);
      const crown={x:x-nx*(back+depth/2),z:z-nz*(back+depth/2),width,depth,yaw};
      const reference=tower?null:referenceShell(h.rim[0],x,z,nx,nz);
      const campusArt={id:site.id,entryId:site.id+'-front',approach:tower?16:10,
        uscCrown:{...crown,top:site.top},
        drawElevation:(b,k)=>{
          if(reference?.drawElevation(b,k))return true;
          // The OSM centre line has a vertex inside the door. Trim both
          // adjoining spans in the same local frame as the two moving leaves.
          const along=(a,c)=>(a-x)*Math.cos(yaw)-(c-z)*Math.sin(yaw);
          const out=(a,c)=>(a-x)*Math.sin(yaw)+(c-z)*Math.cos(yaw);
          const left=along(k.x,k.z),right=along(k.u,k.v);
          const lo=Math.min(left,right),hi=Math.max(left,right);
          if(hi-lo<.01||hi<=-1.2||lo>=1.2||Math.max(Math.abs(out(k.x,k.z)),Math.abs(out(k.u,k.v)))>.45||
             !Number.isFinite(k.top)||k.top-k.base<=2.76)return false;
          if(k.i===0)campusArt.wall(b,k);
          const strip=(a,c,bottom,top)=>{
            if(c<=a)return;
            const f=((a+c)/2-left)/(right-left);
            k.box(k.x+(k.u-k.x)*f,(top+bottom)/2,k.z+(k.v-k.z)*f,
              (c-a)*k.l/(hi-lo),top-bottom,.16,-Math.atan2(k.v-k.z,k.u-k.x),site.brick);
          };
          strip(lo,hi,k.base-9,k.base);
          strip(lo,hi,k.base+2.76,k.top);
          strip(lo,-1.2,k.base,k.base+2.76);
          strip(1.2,hi,k.base,k.base+2.76);
          return true;
        },
        wall(b,edge){
          const {i,courtyard,box,base}=edge;
          if(!courtyard&&i===0){
            const entry={id:site.id+'-front',x,z,normal:yaw,length:2.4,
              primary:true,estimated:true,reference:reference?.ready,uscSill:base};
            b.doors.push(entry);
            parkedEntry(edge.parent,entry,base,false);
            box(crown.x,base+(site.wing+site.top)/2,crown.z,width,site.top-site.wing,depth,yaw,site.brick);
            for(const [dy,over,height,col] of [[.96,.18,.34,stone],[.36,.42,.24,ivory],[.1,.5,.2,'#854936']])
              box(crown.x,base+site.top-dy,crown.z,width+over,height,depth+over,yaw,col);
            front(edge,x,z,nx,nz,site);
          }
          if(courtyard)return;
          const dx=(edge.x+edge.u)/2-x,dz=(edge.z+edge.v)/2-z;
          const along=dx*nz-dz*nx,out=dx*nx+dz*nz;
          if(Math.abs(out)<1.9&&Math.abs(along)<site.width/2+.6)return;
          wing(edge,winding(b.rim[0]),site);
        }};
      // Sample the library base at its public threshold, not at the
      // footprint centroid. Use that datum for the interior and exterior.
      return {...h,...handmade,anchor:{x,z},campusArt,name:site.name,height:site.wing,shape:'flat',
        model:null,profile:null,roofHeight:0,colour:site.brick,tile:'#965442',fittings:null};
    }
    return h;
  });
}

// Local horizontal axis follows the facade. Semicircles use a fan and a
// concentric stone band, sharing the district's batched vertex buffers.
function facade({base,box,tri,quad},x,z,nx,nz){
  const yaw=Math.atan2(nx,nz);
  const p=(a,y,d)=>[x+nz*a+nx*d,base+y,z-nx*a+nz*d];
  const slab=(a,y,w,h,col,d=.12,t=.14)=>box(...p(a,y,d),w,h,t,yaw,col);
  function arch(a,y,w,h,col=glass,d=.14,border=.19,open=0){
    // The fallback tower's inner arch is wider than twice the
    // available head. Preserve the crown but flatten its fan so neither
    // the infill nor a negative-height backing slab crosses the door.
    const r=w/2,rise=open?Math.min(r,h-open):r,spring=y+h-rise;
    if(spring>y+open)slab(a,(y+open+spring)/2,w,spring-y-open,col,d,.08);
    if(open)for(const s of [-1,1])slab(a+s*(w+2.4)/4,y+open/2,(w-2.4)/2,open,col,d,.08);
    for(const side of [-1,1])slab(a+side*(r+border/2),(y+spring)/2,border,spring-y,stone,d+.04,.12);
    const at=(i,radius,depth)=>p(a+radius*Math.cos(i*Math.PI/12),spring+(rise+(radius-r))*Math.sin(i*Math.PI/12),depth);
    for(let i=0;i<12;i++){
      tri(p(a,spring,d+.04),at(i,r,d+.04),at(i+1,r,d+.04),col);
      quad(at(i,r,d+.1),at(i,r+border,d+.1),at(i+1,r+border,d+.1),at(i+1,r,d+.1),stone);
    }
  }
  return {slab,arch};
}
function front(edge,x,z,nx,nz,site){
  const {slab,arch}=facade(edge,x,z,nx,nz);
  if(site.side===1){
    for(const a of [-4.8,4.8]){
      slab(a,15.7,.8,31.4,'#98503f',.14,.44);
      slab(a,28.9,1.08,.36,stone,.42,.56);
      slab(a,30,.64,1.96,ivory,.43,.44);
    }
    arch(0,0,6.9,7.8,stone,.32,.36,2.76);
    arch(0,0,5.9,7.2,shadow,.46,.24,2.76);
    arch(0,0,4.8,6.6,door,.6,.28,2.76);
    for(const s of [-1,1])slab(s*1.27,1.38,.14,2.76,door,.31,.82);
    slab(0,2.83,2.68,.14,door,.31,.82);
    slab(0,8.55,5.1,1.08,'#574c44');
    for(const a of [-1.12,1.12])arch(a,10.2,1.78,4.3);
    arch(0,17,5.5,8.2,shadow);
    for(const a of [-1.17,1.17])arch(a,17,1.94,6.15,glass,.31);
    for(let i=-2;i<=2;i++)arch(i*1.34,27,1.08,3.6,glass,.15,.12);
    for(let i=-5;i<=5;i++)slab(i,32.25,.66,.64,stone);
  }else{
    // The outer stone, recessed arch and bronze surround all stop at
    // the same 2.4 x 2.76 m threshold. No central post across the route.
    slab(0,6.38,10,7.24,ivory,.16,.48);
    for(const s of [-1,1]){
      slab(s*3.1,1.38,3.8,2.76,ivory,.16,.48);
      slab(s*1.75,1.38,1.1,2.76,door,.78);
      slab(s*1.25,1.38,.1,2.76,door,.4,.92);
    }
    slab(0,10.3,7.2,.74,stone,.2,.54);
    arch(0,0,6.4,8.4,stone,.5,.35,2.76);
    arch(0,0,5.36,7.8,shadow,.64,.28,2.76);
    slab(0,3.58,4.6,1.64,door,.78);
    slab(0,3.58,.12,1.64,stone,.88);
    slab(0,2.83,2.4,.14,door,.4,.92);
    for(const a of [-4.1,4.1])arch(a,5,.96,2.9,shadow,.52,.12);
    for(const a of [-3.4,0,3.4])arch(a,12.4,1.92,3.4);
    for(let i=-4;i<=4;i++)arch(i*1.64,18,1.17,3.25,glass,-5.83);
  }
}
function wing(edge,sign,site){
  const {x,z,u,v,l}=edge;
  if(l<.8)return;
  const {slab,arch}=facade(edge,(x+u)/2,(z+v)/2,sign*(v-z)/l,sign*(x-u)/l);
  const bovard=site.side===1;
  for(const y of [1,site.wing-.5,bovard?11.9:10.85])slab(0,y,l,.32,stone,.09,.29);
  if(l<3)return;
  const bays=Math.max(1,Math.floor(l/4)),pitch=l/bays;
  for(let i=0;i<bays;i++){
    const a=(i+.5)*pitch-l/2;
    arch(a,bovard?.32:2,pitch*.62,bovard?4.6:5.8,bovard?shadow:glass);
    if(!bovard)slab(a,4.75,.17,5.5,ivory,.26);
    for(const side of [-1,1]){
      const q=a+side*pitch*.135;
      arch(q,bovard?6.2:12.45,pitch*.2,bovard?2.15:3.25,glass,.12,.12);
      slab(q,bovard?10.2:9.32,pitch*.2,1.55,glass);
    }
  }
}
