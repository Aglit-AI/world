// Forest Avenue Level 1 draft. Reference views of the north canopy and glass:
// https://www.sanjose.org/listings/westfield-valley-fair
// https://www.flickr.com/photos/57343525@N04/11768214543
// Dimensions, finishes and light response are estimates. No implied lift,
// stair, shop access, or traversable route beyond the two mapped branch limits.
import * as T from 'three';
import {valleyHall,valleyStudy,ceilingHeight as ceiling} from './valleyHall.js';
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';
import {box as solid} from '../climb/solids.js';
import {surface} from './campusMasonry.js';

const frameColor='#525558',stone='#ded7c9';
export function valleyFair(data,frame){
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.part||h.lift||h.model||h.campusArt||h.rim.length!==1||h.height!==15||
       h.rim[0].length!==113||Math.abs(h.size-77875)>450)continue;
    const hall=valleyHall(frame,h.rim[0]);
    if(!hall||hall.area<674||hall.area>684)continue;
    const {first,anchor,outer,roof,area}=hall;
    const art={...valleyStudy(hall),walkAt:(x,z)=>hall.heightAt?.(x,z),width:hall.width,id:'valley-north',entryId:'valley-north',approach:10.6,first,
      streetEdges:new Set(Array.from({length:roof.length-1},(_,k)=>first+k)),wall};
    // Replace only this volume. Keep a solid roof over the carved T and
    // use the district's ordinary perimeter contacts on the remaining shell.
    Object.assign(h,{rim:[outer],anchor,size:h.size-area,tiered:true,pitched:false,
      campusArt:art,name:'Westfield Valley Fair',shape:'flat'});
    cell.houses.push({...anchor,anchor,rim:[roof],size:area,height:h.height,lift:ceiling,
      tiered:true,part:'band',shape:'flat',colour:stone,tile:h.tile,campusArt:{wall(){}}});
    cell.sites.push({kind:'monument',...anchor,hall,draw:floor});
    return;
  }
}

// Keep the walk height on the actual painted triangles. This adapts
// to streamed terrain and does not establish a surveyed mall grade.
function floor({hall},ground,{quad,tri,parent}){
  const positions=[],metres=[];
  const [x0,z0]=hall.door,[x1,z1]=hall.junction;
  const length=Math.hypot(x1-x0,z1-z0),alongX=(x1-x0)/length,alongZ=(z1-z0)/length;
  const p=hall.roof.slice().reverse(),tiles=[];
  const at=([x,z],y)=>[x,y??ground(x,z)+.035,z];
  const top=ground(hall.anchor.x,hall.anchor.z)+ceiling-.01;
  const mix=([x,z],[u,v],s)=>[x+s*(u-x),z+s*(v-z)];
  function tile(a,b,c){
    for(const [x,y,z] of [a,b,c]){
      positions.push(x,y,z);
      metres.push((x-x0)*alongZ-(z-z0)*alongX,(x-x0)*alongX+(z-z0)*alongZ);
    }
    const dx=b[0]-a[0],dz=b[2]-a[2],ux=c[0]-a[0],uz=c[2]-a[2];
    const det=dx*uz-dz*ux;
    if(Math.abs(det)<1e-8)return;
    tiles.push({a,dx,dz,ux,uz,det,dy:b[1]-a[1],uy:c[1]-a[1],
      lo:Math.min(a[2],b[2],c[2]),hi:Math.max(a[2],b[2],c[2])});
  }
  function strip(a,b,c,d,n){
    let left=at(a),right=at(b);
    for(let i=1;i<=n;i++){
      const next=at(mix(a,c,i/n)),far=at(mix(b,d,i/n));
      tile(left,next,far);tile(left,far,right);
      left=next;right=far;
    }
  }
  strip(p[0],p[16],p[1],p[15],24);
  // Split the cross passage into short spans. All shared edges use
  // identical samples, including the two inside corners at the T.
  const south=(i,k)=>mix(p[i],p[6],(p[k][0]-p[i][0])/(p[6][0]-p[i][0]));
  const w=south(5,1),e=south(7,15);
  strip(p[4],p[3],p[5],p[2],30);
  strip(p[5],p[2],w,p[1],18);
  strip(e,p[15],p[7],p[14],4);
  for(let i=7;i<10;i++){
    const run=Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);
    strip(p[i],p[21-i],p[i+1],p[20-i],Math.ceil(run/1.3));
  }
  const center=[p[1],w,p[6],e,p[15]];
  for(let i=0;i<center.length;i++)
    tile(at(hall.junction),at(center[i]),at(center[(i+1)%center.length]));
  polishedFloor(parent,positions,metres);
  for(const face of [[0,16,15,1],[3,2,5,4],[14,13,8,7],[13,12,9,8],[12,11,10,9]])
    quad(...face.map(i=>at(p[i],top)),'#f7f4ed');
  const core=[1,2,5,6,7,14,15];
  core.forEach((k,i)=>tri(at(hall.junction,top),at(p[core[(i+1)%core.length]],top),
    at(p[k],top),'#f7f4ed'));
  hall.heightAt=(x,z)=>{
    if(x<hall.west[0]||x>hall.east[0]||z<hall.door[1]-.05||z>hall.maxZ)return;
    for(const q of tiles){
      if(z<q.lo||z>q.hi)continue;
      const X=x-q.a[0],Z=z-q.a[2];
      const u=(X*q.uz-Z*q.ux)/q.det,v=(Z*q.dx-X*q.dz)/q.det;
      if(u>=-1e-7&&v>=-1e-7&&u+v<=1.0000001)return q.a[1]+q.dy*u+q.uy*v;
    }
  };
}

// The interior view by Prada shows a light polished surface. Joint
// spacing and color are estimates. Keep one continuous material at the T.
function polishedFloor(parent,positions,metres){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('paving',new T.Float32BufferAttribute(metres,2));
  geo.computeVertexNormals();
  const paint=new T.MeshPhongMaterial({color:'#dfd7ca',specular:'#494743',shininess:44});
  paint.customProgramCacheKey=()=> 'valley-stone-1';
  paint.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec2 paving; varying vec2 floorMetres;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloorMetres=paving;');
    shader.fragmentShader='varying vec2 floorMetres;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
        vec2 slab=floorMetres/vec2(1.0,1.25);
        vec2 edge=abs(fract(slab+0.5)-0.5)/max(fwidth(slab),vec2(0.0001));
        float joint=1.0-smoothstep(0.0,0.82,min(edge.x,edge.y));
        float grain=sin(dot(slab,vec2(21.0,13.0))+1.8*sin(slab.y*6.0));
        float tone=sin(dot(floor(slab),vec2(4.1,8.7)));
        diffuseColor.rgb*=0.98+0.025*tone+0.013*grain-0.17*joint;`);
  };
  const mesh=new T.Mesh(geo,paint);
  mesh.name='Valley Fair · Level 1 stone';
  mesh.receiveShadow=true;
  Object.assign(mesh.userData,{componentId:'valley-north/paving',sourceRevision:'valley-stone-1',
    glass:false,lightSource:false});
  parent.add(mesh);
}

// In-game guidance, not a reproduction of the mall's signs. Use the
// existing sign atlas and keep all wayfinding flush or above head height.
function guide(kit,name,x,z,nx,nz,y,width){
  kit.signs.push({name,engraved:true,plaque:y,letterHeight:.39,projection:.11,
    front:{a:x,c:z,nx,nz,l:width},theme:{tint:'#153e42'},
    paint(ctx){
      ctx.fillStyle='#fff9e5';
      ctx.font='600 38px system-ui, sans-serif';
      ctx.fillText(name,256,32,480);
    }});
}

function wall(b,kit){
  const {i,x,z,u,v,l,base}=kit;
  const k=i-b.campusArt.first;
  const {band}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  // Dark stone side panels, pale ceiling trim. The end walls bound this draft.
  const long=k===0||k===15;
  band(l/2,base+2.46,.025,l,5.87,.05,long?'#454448':stone);
  band(l/2,base+.15,.055,l,.28,.06,'#706959');
  band(l/2,base+5.16,.08,l,.46,.18,'#f3efe6');
  if(long)for(let j=1;j<l/2;j++)band(j*2,base+2.5,.06,.025,4.9,.024,'#88817b');
  if(k===3||k===10)guide(kit,'Draft ends here',(x+u)/2,(z+v)/2,(v-z)/l,(x-u)/l,base+1.85,2.9);
  // From either outer span, the way back is through the T. Put these
  // on the south wall, clear of the turn and facing into the walk.
  if(k===4||k===7||k===9){
    const label=k===4?'← Forest Avenue via junction':'Forest Avenue via junction →';
    guide(kit,label,(x+u)/2,(z+v)/2,(v-z)/l,(x-u)/l,base+2.5,5.4);
  }
  if(k===0)portal(b,kit);
}

function portal(b,kit){
  const {parent,base,offset,store}=kit;
  const [x,z]=b.rim[0][kit.i],[u,v]=b.rim[0][kit.i+16];
  const l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l;
  const {p,band}=surface(x,z,dx,dz,kit);
  const width=b.campusArt.width,side=(l-width)/2,head=3.1;
  const [cx,,cz]=p(l/2,base,0);
  b.doors.push({x:cx,z:cz,length:width,normal:Math.atan2(dz,-dx),primary:true});
  // The glazed entrance faces north. Mount the return label facing
  // south toward the corridor, above the clear opening.
  guide(kit,'Forest Avenue exit',cx,cz,-dz,dx,base+3.47,3.4);
  guide(kit,'Level 1 · North hall',cx,cz,dz,-dx,base+3.47,3.4);
  const panes=miniature(),components=[];
  function pane(name,a,c,lo,hi){
    const id='valley-north/'+name;
    components.push({id,first:components.length*6,count:6,glass:true,kind:'tinted',
      visibility:.885,transmission:null,estimated:true,lightSource:false,collision:'solid'});
    panes.surface(1,1,(i,j)=>[...p(a+i*(c-a),base+lo+j*(hi-lo),0),0x94c5db],false);
    if(!store)return;
    const [px,,pz]=p((a+c)/2,base,0);
    store.add(solid(offset.x+px,offset.z+pz,(c-a)/2,.045,-Math.atan2(dz,dx),
      offset.y+base+lo,offset.y+base+hi,'smooth',{noGrip:true,id}));
  }
  pane('west',0,side,-.2,head);
  pane('east',l-side,l,-.2,head);
  pane('transom',0,l,head,ceiling);
  const glass=sheet(panes,parent,components);
  Object.assign(glass.userData.glazing,{revision:'valley-north-1',lightSource:false,
    evidence:'Forest Avenue canopy, San Jose and Flickr oblique views'});
  for(const a of [side-.035,l-side+.035]){
    band(a,base+head/2,0,.07,head,.1,frameColor);
    band(a,base+(head+ceiling)/2,0,.045,ceiling-head,.08,frameColor);
  }
  band(l/2,base+head+.055,.84,l+.5,.11,1.85,frameColor);
  for(let j=0;j<=4;j++)band(j*l/4,base+head-.035,.85,.06,.07,1.76,stone);
}
