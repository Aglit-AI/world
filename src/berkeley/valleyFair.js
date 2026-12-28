// Forest Avenue Level 1 draft. Reference views of the north canopy and glass:
// https://www.sanjose.org/listings/westfield-valley-fair
// https://www.flickr.com/photos/57343525@N04/11768214543
// Dimensions, finishes and light response are estimates. No implied lift,
// stair, shop access, or traversable route beyond the two mapped branch limits.
import * as T from 'three';
import {valleyHall,valleyStudy,ceilingHeight as ceiling} from './valleyHall.js';
import {coverDepth} from './valleyExtent.js';
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';
import {box as solid} from '../climb/solids.js';
import {surface} from './campusMasonry.js';

// OSM way 24221344 v35 (ODbL), also Overture 2026-12-16.0.
// The source tile rounds the total to 15 m. Both roof pieces use
// the same inclusive mapped height. Interior clearances are estimates.
const mappedHeight=14.09;
// 2026 review of https://www.westfield.com/en/united-states/valleyfair/maps
// and https://www.openstreetmap.org/node/8200015526 (high confidence approach,
// schematic Level 1 only). One level edge shared by the apron and lobby.
const thresholdRise=.102;
const frameColor='#525558',stone='#ded7c9';
export function valleyFair(data,frame){
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.part||h.lift||h.model||h.campusArt||h.rim.length!==1||(h.height!==15&&h.height!==mappedHeight)||
       h.rim[0].length!==113||Math.abs(h.size-77875)>450)continue;
    const hall=valleyHall(frame,h.rim[0]);
    if(!hall||hall.area<674||hall.area>684)continue;
    const {first,anchor,outer,roof,area}=hall;
    const art={...valleyStudy(hall),walkAt:(x,z)=>hall.heightAt?.(x,z),width:hall.width,id:'valley-north',entryId:'valley-north',first,
      approach:Math.hypot(hall.door[0]-hall.approach[0],hall.door[1]-hall.approach[1]),
      streetEdges:new Set(Array.from({length:roof.length-1},(_,k)=>first+k)),wall};
    // Replace only this volume. Keep a solid roof over the carved T and
    // use the district's ordinary perimeter contacts on the remaining shell.
    Object.assign(h,{rim:[outer],anchor,height:mappedHeight,levels:2,size:h.size-area,tiered:true,pitched:false,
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
  // The street surface is at ground + .082. Keep the authored walk
  // slightly above it and ease into the interior over the first 2.5 m.
  const thresholdY=ground(hall.anchor.x,hall.anchor.z)+thresholdRise;
  const at=([x,z],y)=>{
    const blend=Math.min(1,Math.max(0,(z-z0)/2.5));
    const level=Math.abs(z-z0)<.04&&Math.abs(x-x0)<2.1;
    return [x,y??(level?thresholdY:ground(x,z)+thresholdRise-.067*blend),z];
  };
  let outside=0;
  const top=ground(hall.anchor.x,hall.anchor.z)+ceiling-.01;
  const mix=([x,z],[u,v],s)=>[x+s*(u-x),z+s*(v-z)];
  function tile(a,b,c){
    for(const [x,y,z] of [a,b,c]){
      positions.push(x,y,z);
      metres.push((x-x0)*alongZ-(z-z0)*alongX,(x-x0)*alongX+(z-z0)*alongZ,outside);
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
  // End the sidewalk on the same threshold edge as the hall. Only
  // the final canopy-depth section widens to the facade returns.
  const [,az]=hall.approach;
  const run=z0-az;
  const under=mix(hall.door,hall.approach,coverDepth/run);
  const side=1.15;
  const west=([x,z])=>[x-side,z],east=([x,z])=>[x+side,z];
  outside=1;
  strip(west(hall.approach),east(hall.approach),west(under),east(under),9);
  strip(west(under),east(under),p[0],p[16],2);
  const sidewalkCount=positions.length/3;
  outside=0;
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
  polishedFloor(parent,positions,metres,sidewalkCount);
  for(const face of [[0,16,15,1],[3,2,5,4],[14,13,8,7],[13,12,9,8],[12,11,10,9]])
    quad(...face.map(i=>at(p[i],top)),'#f7f4ed');
  const core=[1,2,5,6,7,14,15];
  core.forEach((k,i)=>tri(at(hall.junction,top),at(p[core[(i+1)%core.length]],top),
    at(p[k],top),'#f7f4ed'));
  hall.heightAt=(x,z)=>{
    if(x<hall.west[0]||x>hall.east[0]||z<az-.05||z>hall.maxZ)return;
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
function polishedFloor(parent,positions,metres,sidewalkCount){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('paving',new T.Float32BufferAttribute(metres,3));
  geo.computeVertexNormals();
  const paint=new T.MeshPhongMaterial({color:'#dfd7ca',specular:'#494743',shininess:44});
  paint.customProgramCacheKey=()=> 'valley-paving-2';
  paint.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 paving; varying vec3 floorMetres;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloorMetres=paving;');
    shader.fragmentShader='varying vec3 floorMetres;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
        vec2 slab=floorMetres.xy/vec2(1.0,1.25);
        vec2 edge=abs(fract(slab+0.5)-0.5)/max(fwidth(slab),vec2(0.0001));
        float joint=1.0-smoothstep(0.0,0.82,min(edge.x,edge.y));
        float grain=sin(dot(slab,vec2(21.0,13.0))+1.8*sin(slab.y*6.0));
        float tone=sin(dot(floor(slab),vec2(4.1,8.7)));
        vec3 stoneColor=diffuseColor.rgb*(0.98+0.025*tone+0.013*grain-0.17*joint);
        float grit=fract(sin(dot(floor(floorMetres.xy*36.0),vec2(12.9898,78.233)))*43758.5453);
        float fade=1.0-smoothstep(.01,.05,length(fwidth(floorMetres.xy)));
        vec3 asphalt=vec3(.22,.215,.206)+vec3(.038*(grit-.5)*fade);
        diffuseColor.rgb=mix(stoneColor,asphalt,floorMetres.z);`)
      .replace('#include <specularmap_fragment>',`#include <specularmap_fragment>
        specularStrength*=1.0-.9*floorMetres.z;`);
  };
  const mesh=new T.Mesh(geo,paint);
  mesh.name='Valley Fair · Forest Avenue sidewalk and Level 1';
  mesh.receiveShadow=true;
  Object.assign(mesh.userData,{componentId:'valley-north/paving',components:[
    {id:'valley-north/sidewalk',first:0,count:sidewalkCount,glass:false,lightSource:false},
    {id:'valley-north/paving',first:sidewalkCount,count:positions.length/3-sidewalkCount,glass:false,lightSource:false}],
    sourceRevision:'valley-paving-2',
    glass:false,lightSource:false});
  parent.add(mesh);
}

// In-game guidance, not a reproduction of the mall's signs. Use the
// existing sign atlas and keep all wayfinding flush or above head height.
function guide(kit,name,x,z,nx,nz,y,width,projection=.11){
  kit.signs.push({name,engraved:true,plaque:y,letterHeight:.39,projection,
    front:{a:x,c:z,nx,nz,l:width},theme:{tint:'#153e42'},
    paint(ctx){
      ctx.fillStyle='#fff9e5';
      ctx.font='600 38px system-ui, sans-serif';
      ctx.fillText(name,256,32,480);
    }});
}

// Forest Avenue, Level 1. Westfield map and store 50984, east side on entry.
// https://www.westfield.com/en/united-states/valleyfair/retailers/prada/50984
// https://www.sanjose.org/listings/westfield-valley-fair (corner display)
// The hall-side display is an estimate. No tenant entrance or interior route.
function pradaWindow(kit,front){
  const {x,z,u,v,l,base,parent,store,offset}=kit;
  const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx);
  const {p}=surface(x,z,dx,dz,kit);
  // Edge 15 runs toward the sill. The plan runs away from it.
  const mid=l*(1-front.stop),span=l*front.span,depth=front.depth;
  const revision='valley-prada-1',prefix='valley-north/prada-',id=prefix+'glass';
  const root=new T.Group();
  parent.add(root);
  const block=new T.BoxGeometry(1,1,1);
  const stone=new T.MeshStandardMaterial({color:0x25252a,roughness:.34});
  const metal=new T.MeshStandardMaterial({color:0xb79b71,metalness:.58,roughness:.32});
  const linen=new T.MeshStandardMaterial({color:0xe2cfad,roughness:.74});
  function part(name,a,y,d,w,h,t,material){
    const mesh=new T.Mesh(block,material);
    mesh.position.set(...p(mid+a,base+y,d));
    mesh.rotation.y=yaw;
    mesh.scale.set(w,h,t);
    Object.assign(mesh.userData,{componentId:prefix+name,sourceRevision:revision,glass:false,lightSource:false});
    root.add(mesh);
  }
  // Veined stone fascia, separate from the transparent display and its lining.
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=96;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#252529';ctx.fillRect(0,0,512,96);
  for(let i=0;i<36;i++){
    const a=i*19-90;
    ctx.strokeStyle=i%5?'#55525a44':'#c5bcaa66';
    ctx.beginPath();ctx.moveTo(a,96);ctx.lineTo(a+36+i%7,49);
    ctx.lineTo(a+46,42);ctx.lineTo(a+78+i%9,0);ctx.stroke();
  }
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  part('fascia',0,3.56,.21,span,1,.30,new T.MeshStandardMaterial({map:texture,roughness:.38}));
  part('sill',0,.12,.21,span,.32,.30,stone);
  part('lining',0,1.67,.11,span-.18,2.78,.035,linen);
  for(const s of [-1,1]){
    part('jamb'+s,s*(span/2-.065),1.67,.21,.13,2.78,.30,stone);
    part('mullion'+s,s*span/6,1.67,depth-.025,.044,2.78,.05,metal);
    part('rail'+s,0,1.67+s*1.38,depth-.025,span,.04,.05,metal);
    part('plinth'+s,s*span/3,.53,.22,span*.21,.5,.17,stone);
  }
  const panes=miniature();
  panes.surface(1,1,(i,j)=>[...p(mid+(i-.5)*(span-.26),base+.28+j*2.78,depth-.018),0xaccad2],false);
  const pane=sheet(panes,root,[{id,first:0,count:6,glass:true,lightSource:false,
    kind:'tinted',visibility:.885,transmission:null,estimated:true,collision:'solid'}]);
  Object.assign(pane.userData.glazing,{revision,lightSource:false,evidence:'Forest Avenue corner display'});
  const [px,,pz]=p(mid,base,depth/2);
  if(store)store.add(solid(offset.x+px,offset.z+pz,span/2,depth/2,yaw,
    offset.y+base-.2,offset.y+base+4.06,'smooth',{id,noGrip:true}));
  const [a,,c]=p(mid,base,depth);
  kit.signs.push({name:'PRADA',engraved:true,plaque:base+3.56,letterHeight:.48,projection:.016,
    front:{a,c,nx:dz,nz:-dx,l:3.35},theme:{tint:'#252529'},
    componentId:prefix+'letters',glass:false,lightSource:null,
    paint(ctx){
      ctx.fillStyle='#fff4d9';ctx.font='bold 49px Georgia, serif';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('P R A D A',256,32,470);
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
  if(k===15&&b.campusArt.frontage)pradaWindow(kit,b.campusArt.frontage);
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
  // At eye level the roof hides a transom label on approach. Put
  // the game sign on the leading edge above the clear opening.
  const projection=coverDepth,signHeight=.39;
  const [sx,,sz]=p(l/2,base,projection);
  guide(kit,'Level 1 · North hall',sx,sz,dz,-dx,base+head+.18+signHeight/2,3.4,.006);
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
  // https://www.instagram.com/reel/Dct120jAUSj/ (2026 review, capture
  // undated). Medium confidence dark recessed glass below the pale tower.
  // Low confidence estimated shoe, gasket and jamb sections. Keep the
  // entire center span clear on both faces, including the solid contacts.
  const shoe=.115,gasket=.018,jamb=.065;
  for(const [name,start] of [['west',0],['east',l-side]]){
    const mid=start+side/2,foot=base+thresholdRise;
    band(mid,foot+shoe/2,0,side,shoe,.145,frameColor);
    band(mid,foot+shoe+gasket/2,0,side,gasket,.095,'#24292c');
    const lo=thresholdRise+shoe+gasket;
    for(const a of [start+jamb/2,start+side-jamb/2]){
      band(a,base+(lo+head)/2,0,jamb,head-lo,.12,frameColor);
      if(store){
        const [px,,pz]=p(a,base,0);
        store.add(solid(offset.x+px,offset.z+pz,jamb/2,.06,-Math.atan2(dz,dx),
          offset.y+base+lo,offset.y+base+head,'smooth',{id:'valley-north/'+name+(a<mid?'-left':'-right'),noGrip:true}));
      }
    }
    pane(name,start+jamb,start+side-jamb,lo,head);
    if(store){
      const [px,,pz]=p(mid,foot,0);
      store.add(solid(offset.x+px,offset.z+pz,side/2,.0725,-Math.atan2(dz,dx),
        offset.y+foot,offset.y+foot+shoe+gasket,'smooth',{id:'valley-north/'+name+'-shoe',noGrip:true}));
    }
  }
  pane('transom',0,l,head,ceiling);
  const glass=sheet(panes,parent,components);
  Object.assign(glass.userData.glazing,{revision:'valley-north-2',lightSource:false,
    evidence:'Forest Avenue canopy, San Jose and Flickr oblique views'});
  for(const a of [side-.035,l-side+.035]){

    band(a,base+(head+ceiling)/2,0,.045,ceiling-head,.08,frameColor);
  }
  // Keep the rib undersides at the modeled clear head. The canopy
  // projects north from the transom, with no backing across the panes.
  const canopy=[],yaw=-Math.atan2(dz,dx);
  function member(name,a,lo,d,w,h,depth,tint){
    const id='valley-north/canopy-'+name;
    const center=p(a,base+lo+h/2,d);
    const part={id,center,yaw,size:[w,h,depth],estimated:true,
      glass:false,lightSource:false,collision:'solid'};
    canopy.push(part);
    band(a,center[1],d,w,h,depth,tint);
    if(store)store.add(solid(offset.x+center[0],offset.z+center[2],w/2,depth/2,yaw,
      offset.y+base+lo,offset.y+base+lo+h,'smooth',{id,noGrip:true}));
  }
  member('cover',l/2,head+.07,projection/2,l+.5,.11,projection,frameColor);
  member('guide-board',l/2,head+.18,projection-.025,3.4,signHeight,.05,frameColor);
  for(let j=0;j<=4;j++)member('rib-'+j,j*l/4,head,.88,.06,.07,1.76,stone);
  member('fascia',l/2,head,1.805,l+.5,.07,.09,frameColor);
  b.campusArt.canopy={revision:'forest-canopy-3',components:canopy};
}
