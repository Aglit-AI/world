// Forest Avenue Level 1 draft. Reference views of the north canopy and glass:
// https://www.sanjose.org/listings/westfield-valley-fair
// https://www.flickr.com/photos/57343525@N04/11768214543
// Dimensions, finishes and light response are estimates. No implied lift,
// stair, shop access beyond Burberry, or traversable route beyond the two mapped branch limits.
import {LANTERN} from '../anime/look/palette.js';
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
    if(!hall||hall.area<1715||hall.area>1728)continue;
    const {first,anchor,outer,roof,area}=hall;
    const art={arcade:hall.arcade,...valleyStudy(hall),walkAt:(x,z)=>hall.heightAt?.(x,z),width:hall.width,id:'valley-north',entryId:'valley-north',first,
      approach:Math.hypot(hall.door[0]-hall.approach[0],hall.door[1]-hall.approach[1]),
      streetEdges:new Set(Array.from({length:46},(_,k)=>first+k-3)),wall};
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
function floor({hall},ground,{quad,tri,parent,box,addBench},store,offset){
  const positions=[],metres=[];
  const [x0,z0]=hall.door,[x1,z1]=hall.junction;
  const length=Math.hypot(x1-x0,z1-z0),alongX=(x1-x0)/length,alongZ=(z1-z0)/length;
  const p=hall.cut,tiles=[];
  // The street surface is at ground + .082. Keep the authored walk
  // slightly above it and ease into the interior over the first 2.5 m.
  const thresholdY=ground(hall.anchor.x,hall.anchor.z)+thresholdRise;
  const at=([x,z],y)=>{
    const blend=Math.min(1,Math.max(0,(z-z0)/2.5));
    const level=Math.abs(z-z0)<.04&&Math.abs(x-x0)<2.1;
    // Blend the approach into one level west floor before the first tread.
    const weight=Math.max(0,Math.min(1,(x0-x-3)/4));
    const grade=ground(x,z)+thresholdRise-.067*blend;
    return [x,y??(level?thresholdY:grade+weight*(thresholdY-.067-grade)),z];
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
  // Share the passage's piecewise linear edge at both doorway corners.
  const shop=hall.boutique;
  function sill(q){
    const f=18*(q[0]-p[5][0])/(w[0]-p[5][0]),i=Math.floor(f);
    const y=n=>at(mix(p[5],w,n/18))[1];
    return at(q,y(i)+(f-i)*(y(i+1)-y(i)));
  }
  const [a,b,c,d,se,f,g,h]=shop.map((q,i)=>i===0||i===7?sill(q):at(q));
  tile(a,b,g);tile(a,g,h);
  // The room and throat share b and g even on sloping terrain.
  tile(c,d,b);tile(b,d,se);tile(b,se,g);tile(g,se,f);
  for(const face of [[0,7,6,1],[2,5,4,3]])
    quad(...face.map(i=>at(shop[i],top)),'#f7f4ed');
  const {spot}=hall.arcade;
  strip(spot(2,0),spot(37,0),spot(2,10),spot(37,10),5);
  quad(...[[2,0],[37,0],[37,10],[2,10]].map(([a,r])=>at(spot(a,r),top)),'#ede5d6');
  const {lo,hi,depth,front}=hall.arcade.garage;
  quad(...[front[0],front[1],spot(hi,depth),spot(lo,depth)].map(q=>at(q,top)),'#f0ece4');
  quad(...hall.arcade.journeys.cap.slice().reverse().map(q=>at(q,top)),'#f0ece4');
  quad(...hall.arcade.unit.unitCut.slice().reverse().map(q=>at(q,top)),'#f0ece4');
  westGallery(hall.arcade,thresholdY-.067,{box,parent,store,offset,addBench});
  polishedFloor(parent,positions,metres,sidewalkCount);
  for(const face of [[0,16,15,1],[3,2,5,4],[14,13,8,7],[13,12,9,8],[12,11,10,9]])
    quad(...face.map(i=>at(p[i],top)),'#f7f4ed');
  const core=[1,2,5,6,7,14,15];
  core.forEach((k,i)=>tri(at(hall.junction,top),at(p[core[(i+1)%core.length]],top),
    at(p[k],top),'#f7f4ed'));
  const sample=(x,z)=>{
    if(x<hall.west[0]||x>hall.east[0]||z<az-.05||z>hall.maxZ)return;
    for(const q of tiles){
      if(z<q.lo||z>q.hi)continue;
      const X=x-q.a[0],Z=z-q.a[2];
      const u=(X*q.uz-Z*q.ux)/q.det,v=(Z*q.dx-X*q.dz)/q.det;
      if(u>=-1e-7&&v>=-1e-7&&u+v<=1.0000001)return q.a[1]+q.dy*u+q.uy*v;
    }
  };
  parent.addEventListener('added',()=>{hall.heightAt=sample});
  parent.addEventListener('removed',()=>{if(hall.heightAt===sample)delete hall.heightAt});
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

// Forest Avenue elevation. San Jose listing and Wikimedia Commons 1585
// show the blue fin lantern between a stepped black return and Prada.
// Fit the panels to the actual changes of direction of the north shell.
// https://www.sanjose.org/listings/westfield-valley-fair
// https://www.domosdesign.com/en/westfield-valley-fair-santa-clara-california/
function forestSkin(b,kit,k){
  const {x,z,u,v,l,base}=kit,dx=(u-x)/l,dz=(v-z)/l;
  const {p,band}=surface(x,z,dx,dz,kit);
  const dark='#20232c',cream='#f4f0e9',bronze='#b79a72';
  const face=(a,y,w,h,c,d=.09,t=.06)=>band(a,base+y,d,w,h,t,c);
  function letters(text,a,y,w,d){
    const [X,,Z]=p(a,base,d);
    kit.signs.push({name:text,engraved:true,plaque:base+y,letterHeight:.62,projection:.015,
      front:{a:X,c:Z,nx:dz,nz:-dx,l:w},theme:{tint:dark},
      paint(ctx){
        ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff7df';
        ctx.font='500 48px Georgia, serif';ctx.fillText(text,256,32,476);
      }});
  }
  if(k<0||k>=16){
    const prada=k===17||k===18;
    face(l/2,6.85,l,14.42,cream,.042,.08);
    face(l/2,5.12,l,10.5,dark,.11,.09);
    face(l/2,10.42,l+.06,.28,dark,.23,.44);
    face(l/2,13.96,l+.04,.25,dark,.17,.32);
    if(l<2)return;
    const n=Math.max(1,Math.round(l/1.85)),w=l/n;
    for(let i=0;i<n;i++){
      const a=(i+.5)*w;
      for(let j=0;j<3;j++)face(a,4.95+2.09*j,w-.023,2.068,
        prada?['#373841','#414046','#393941'][(i+j)%3]:['#172534','#1e2b39','#233040'][j],.17,.035);
      if(!i||i===n-1)continue;
      face(a,1.98,w-.055,3.54,i%2?'#c3a17d':'#eddbb8',.18,.04);
      face(a,.46,w-.06,.47,'#393234',.23,.05);
      face(a,3.62,w-.08,.07,'#fff2c7',.24);
      for(const s of [-1,1]){
        face(a+s*w*.33,2,.038,3.39,bronze,.23);
        face(a+s*w*.20,.91,.41,.57,s<0?cream:dark,.25);
      }
    }
    face(l/2,3.87,l,.19,dark,.24,.23);
    if(k===18)letters('P R A D A',l/2,7,5.4,.21);
    return;
  }
  // Level 1 tenant positions projected from the OSM centre onto its
  // corridor edge. Display widths and finishes are interpretations.
  const tenant=({0:['SAINT LAURENT',.68,8.4],
    12:["DIN TAI FUNG",.19,8]})[k];
  if(tenant){
    const [name,fraction,w]=tenant,a=Math.max(w/2,Math.min(l-w/2,l*fraction));
    const timber=k===12,trim=timber?'#734329':k===4?'#b79156':dark;
    face(a,2.23,w,4.32,trim,.104,.07);
    for(const s of [-1,1]){
      const c=a+s*(w/4+.46),span=w/2-1.07;
      face(c,1.88,span,3.14,k===0?'#b5b6b4':'#ebd9bd',.16,.045);
      if(timber)for(let j=-7;j<=7;j++)face(c+j*.174,1.88,.084,3.14,trim,.22);
      else {
        face(c,.56,span-.13,.5,trim,.2);
        face(c,1.08,.72,.56,cream,.21);
        face(c,1.88,.046,3.12,bronze,.23);
      }
      face(a+s*.48,1.84,.91,3.33,'#283740',.17);
      face(a+s*.11,1.4,.036,.78,bronze,.225);
    }
    letters(name,a,3.91,Math.min(w-.2,5),.19);
  }
  if(k===0||k===15){
    // Lower ceiling over the entry approach opens into the tall court.
    if(k===0){
      const [X,Z]=b.rim[0][kit.i+40],[U,V]=b.rim[0][kit.i+39];
      kit.quad([x,base+5.33,z],[X,base+5.33,Z],[U,base+5.33,V],[u,base+5.33,v],cream);
      for(let j=1;j<=7;j++){
        const a=j*l/8;
        band(a,base+5.24,2.04,.13,.14,4.12,'#e1d9cb');
        band(a,base+5.15,2.04,.067,.035,3.68,'#ffefcb');
      }
    }
  }else{
    // Upper gallery glass and a continuous pale spandrel. The high
    // west–east volume shares the original walk and collision polygon.
    face(l/2,6.95,l,3.2,'#ccdadd',.08);
    face(l/2,5.22,l,.53,cream,.19,.35);
    face(l/2,6.42,l,.065,bronze,.19);
    face(l/2,8.29,l,.32,cream,.17,.32);
    const n=Math.ceil(l/2.6);
    for(let j=0;j<n;j++)face((j+.5)*l/n,6.92,.055,3.04,'#f5efe3',.16);
    if(k>=4&&k<=9){
      const runs=Math.ceil(l/4.2);
      for(let j=0;j<runs;j++){
        const a=(j+.5)*l/runs;
        band(a,base+8.34,3.46,.17,.22,6.92,cream);
        band(a,base+8.46,3.45,l/runs-.18,.05,2.96,'#d8eaf3');
      }
    }
  }
}

// Burberry, Level 1. The sales room opens directly off the west walk.
// https://www.westfield.com/en/united-states/valleyfair/retailers/burberry/55506
function salesRoom(kit,k){
  const {x,z,u,v,l,base}=kit,dx=(u-x)/l,dz=(v-z)/l;
  const {p,band}=surface(x,z,dx,dz,kit);
  const gold='#b1935e',oak='#a7805c',ivory='#ece3cf',charcoal='#2e2928';
  const fit=(a,y,w,h,t,c)=>band(a,base+y,t/2,w,h,t,c);
  if(k===5||k===13){
    const s=k===5?-1:1,a=s<0?l-1.72:1.72;
    fit(a,2,3.44,3.98,.11,ivory);
    fit(a,1.86,3.16,3.03,.14,'#65554b');
    for(const j of [-1,1]){
      fit(a+j*.73,.65,1.06,.68,.22,ivory);
      fit(a+j*.73,1.17,.52,.34,.24,j<0?oak:charcoal);
      fit(a+j*.73,1.32,.52,.04,.255,gold);
      fit(a+j*1.56,1.84,.052,3.1,.25,gold);
    }
    const panes=miniature();
    panes.surface(1,1,(i,j)=>[...p(a+3.05*(i-.5),base+.31+j*3.09,.266),0xa4bbc3],false);
    sheet(panes,kit.parent,[{id:'valley-burberry/display-'+k,first:0,count:6,glass:true,
      kind:'tinted',visibility:.9,estimated:true,collision:'solid',lightSource:false}]);
    if(kit.store){
      const [A,,C]=p(a,base,.135);
      kit.store.add(solid(kit.offset.x+A,kit.offset.z+C,1.72,.135,-Math.atan2(dz,dx),
        kit.offset.y+base,kit.offset.y+base+4,'smooth',{noGrip:true,id:'valley-burberry/display-'+k}));
    }
    if(k===5){
      const mid=l+1.4/dx;
      // One continuous lintel over the opening and the two displays.
      band(mid,base+4.26,0,9.76,1.04,.52,ivory);
      band(mid,base+3.78,.27,9.76,.05,.06,gold);
      const [A,,C]=p(mid,base,.28);
      guide(kit,'B U R B E R R Y',A,C,dz,-dx,base+4.28,4.18,.015);
      const [hx,,hz]=p(mid,base,0);
      if(kit.store)kit.store.add(solid(kit.offset.x+hx,kit.offset.z+hz,4.88,.27,-Math.atan2(dz,dx),
        kit.offset.y+base+3.74,kit.offset.y+base+4.78,'smooth',{id:'valley-burberry/head',noGrip:true}));
    }
    return;
  }
  fit(l/2,2.58,l,5.74,.09,k===9?oak:ivory);
  if(k===6||k===12){fit(l/2,1.9,l,3.8,.13,gold);return}
  if(k===7||k===11)return;
  for(let j=0;j<4;j++){
    const w=l/4,a=(j+.5)*w;
    fit(a,1.95,w-.14,3.08,.13,j%2?'#dbcbaf':'#baa385');
    for(let n=0;n<3;n++){
      const y=.72+n*.83;
      fit(a,y,w-.17,.065,.19,gold);
      for(let i=-1;i<=1;i++){
        const b=a+i*.52;
        fit(b,y+.18,.39,.28,.22,[charcoal,oak,ivory][(i+j+n+1)%3]);
        fit(b,y+.31,.4,.032,.23,gold);
      }
    }
  }
}

// Forest west arm. Plan and solids share an orthonormal shopfront frame.
// OSM positions, Westfield B1-L1/L2 and DOMOS Westfield 02/05/08.
// Estimated lease depths, internal fittings, flight positions and risers.
function westGallery({dx,dz,spot,deck,flights,bays,garage,journeys,unit},base,{box,parent,store,offset,addBench}){
  const yaw=-Math.atan2(dz,dx),cream='#efe7d9',brass='#b2986c',ink='#29282a',
    honey='#b78354',yellow='#ffcc28',panes=miniature(),parts=[];
  function block(a,r,y,w,d,h,tint,kind){
    const [x,z]=spot(a,r);
    box(x,base+y+h/2,z,w,h,d,yaw,tint);
    if(kind&&store)store.add(solid(offset.x+x,offset.z+z,w/2,d/2,yaw,
      offset.y+base+y,offset.y+base+y+h,kind,{noGrip:true,fixedDeck:true}));
  }
  function glass(a,b,r,y,h){
    const id='valley-west/glass-'+parts.length;
    parts.push({id,first:parts.length*6,count:6,glass:true,kind:'tinted',
      visibility:.91,transmission:null,estimated:true,lightSource:false,collision:'solid'});
    panes.surface(1,1,(i,j)=>{
      const [x,z]=spot(a+(b-a)*i,r);
      return [x,base+y+h*j,z,0xaecdd1];
    },false);
    const [x,z]=spot((a+b)/2,r);
    if(store)store.add(solid(offset.x+x,offset.z+z,(b-a)/2,.04,yaw,
      offset.y+base+y,offset.y+base+y+h,'smooth',{noGrip:true,id}));
  }
  function guard(a,b,r){
    glass(a,b,r,deck,1.09);
    block((a+b)/2,r,deck+1.06,b-a,.085,.07,brass);
    for(let i=0,n=Math.ceil((b-a)/2);i<=n;i++)block(a+(b-a)*i/n,r,deck,.05,.07,1.07,ink);
  }
  // Continuous upper walk with an open atrium edge. The two stairs
  // meet opposite ends of the same deck, so neither is a dead end.
  block((2+garage.hi)/2,-1.675,deck-.22,garage.hi-2,3.35,.22,cream,'floor');
  block(19.5,5,deck-.22,35,10,.22,cream,'floor');
  block(2,-1.675,deck,.09,3.35,1.13,brass,'smooth');
  for(const [a,b] of [[2,15],[18,41],[44,garage.hi]])guard(a,b,-3.34);
  guard(37,garage.lo,-.32);
  for(const [toe,head,far] of flights){
    const sign=Math.sign(head-toe),mid=(toe+head)/2,m=(head+far)/2;
    const [x,z]=spot(mid,-4.95);
    // Local +z points uphill. One inclined support follows the tread noses.
    if(store)store.add(solid(offset.x+x,offset.z+z,1.23,6,yaw+sign*Math.PI/2,
      offset.y+base-.24,offset.y+base,'floor',
      {tilt:deck,thick:.24,noGrip:true,stair:true,id:'valley-flight-'+toe}));
    block(m,-4.765,deck-.22,3,2.83,.22,cream,'floor');
    guard(Math.min(head,far),Math.max(head,far),-6.16);
    block(far,-4.765,deck,.09,2.83,1.12,brass,'smooth');
    block(head,-3.53,deck,.1,.37,1.1,brass,'smooth');
    for(let i=0;i<30;i++){
      const a=toe+sign*(i+.5)*.4,y=deck*(i+1)/30;
      block(a,-4.95,y-.32,.4,2.46,.32,'#d5cbbb');
      block(a-sign*.177,-4.95,y,.044,2.38,.009,i%10===0?yellow:brass);
      for(const r of [-6.14,-3.76]){
        block(a,r,y+.87,.42,.09,.095,honey);
        if(i%3===1)block(a,r,y-.12,.055,.065,1.06,brass);
      }
    }
    for(const r of [-6.14,-3.76]){
      for(let i=0;i<10;i++){
        const a=toe+sign*(i+.5)*1.2;
        glass(a-.6,a+.6,r,i*deck/10-.06,1.22);
      }
    }
    for(const [a,r,y] of [[toe-sign*.62,-4.95,0],[m,-3,deck]])
      block(a,r,y+.009,.72,.19,.015,yellow);
  }
  for(const [level,rows] of bays.entries()){
    const y=level*deck,h=level?3.48:deck-.22;
    const fit=(a,r,lo,w,d,height,c,kind)=>block(a,r,y+lo,w,d,height,c,kind);
    for(const [a,b,name] of rows){
      const m=(a+b)/2,w=b-a,lounge=name==='Lounge',wc=name==='Restrooms',
        watches=name==='Cartier',toys=name==='POP MART',tea=name==='Matcha Cafe Maiko';
      const trim=watches?brass:toys?'#b3292c':tea?'#506640':level?'#51413a':honey;
      fit(a,5,0,.16,10,h,cream,'smooth');
      fit(m,9.88,0,w,.22,h,trim,'smooth');
      fit(m,0,2.66,w,.24,h-2.66,trim,'smooth');
      fit(m,-.15,2.67,w-.12,.045,.043,LANTERN);
      fit(m,-.28,.01,2.78,.105,.012,yellow);
      for(const s of [-1,1]){
        const span=w/2-1.4,c=m+s*(span/2+1.4);
        if(wc)fit(c,0,0,span,.15,2.66,cream,'smooth');
        else glass(c-span/2,c+span/2,0,y,2.66);
        fit(m+s*1.4,0,0,.09,.22,2.66,trim,'smooth');
        fit(c,0,0,span,.15,.1,trim,'smooth');
        fit(c,5,h-.14,.16,7,.07,LANTERN);
      }
      if(wc){
        fit(m,5,0,3,.2,2.2,cream,'smooth');
        for(const s of [-1,1]){
          fit(m+s*1.45,8.7,0,.11,2.35,2.23,ink,'smooth');
          fit(m+s*2.2,8.96,0,.56,.79,.44,cream,'smooth');
          fit(m+s*2.2,9.35,.44,.6,.23,.5,cream);
          fit(m+s*2.99,2.5,0,.76,2.2,.86,cream,'smooth');
          fit(m+s*3.3,2.5,1.07,.09,2.2,1.24,'#a9c6c9');
        }
        continue;
      }
      for(const s of [-1,1]){
        const c=m+s*(lounge?2.4:w*.26);
        if(lounge){
          const [bx,bz]=spot(c,5);
          const seat=new T.Matrix4().makeRotationY(yaw-s*Math.PI/2);
          seat.scale(new T.Vector3(4/2.78,.53/.52,1)).setPosition(bx,base,bz);
          parent.addEventListener('added',()=>addBench(parent,seat,offset));
          fit(c,5,0,1,4,.45,'#787c69','thing');
          fit(c+s*.41,5,.45,.18,4,.42,'#656959','smooth');
          for(const r of [3.7,5,6.3])fit(c,r,.45,.76,1.26,.08,'#c0a680');
          continue;
        }
        fit(c,5,0,1,2.4,.83,trim,'smooth');
        fit(c,5,.83,1.04,2.42,.065,cream);
        for(let i=0;i<4;i++){
          const tint=toys?['#e98461','#73a9ad','#dfbf55','#a2bd83'][i]:watches?ink:tea?'#87a45b':i%2?cream:'#456079';
          fit(c,4.2+i*.51,.9,.4,.33,watches?.065:.29,tint);
          fit(c,9.44,.57+i*.55,w*.37,.58,.08,cream);
          for(let j=-2;j<=2;j++)fit(c+j*w*.059,9.43,.66+i*.55,w*.044,.34,.28,tint);
        }
      }
    }
    fitEnd(y,h);
  }
  function fitEnd(y,h){block(37,5,y,.16,10,h,cream,'smooth')}
  // Garage, Westfield Level 2 location 14535. Shell coordinates are
  // shared with the plan. Keep the passage below the new lease closed
  // on its original wall line, independent of the open Level 2 entry.
  const {lo,hi,depth,mid,half,front}=garage,width=hi-lo;
  const [lx,lz]=front[0],[ux,uz]=front[1],span=Math.hypot(ux-lx,uz-lz);
  const angle=-Math.atan2(uz-lz,ux-lx);
  box((lx+ux)/2,base+2.26,(lz+uz)/2,span,5.12,.16,angle,cream);
  if(store)store.add(solid(offset.x+(lx+ux)/2,offset.z+(lz+uz)/2,span/2,.08,
    angle,offset.y+base-.3,offset.y+base+deck-.22,'smooth',{id:'valley-below-garage',noGrip:true}));
  block(mid,depth/2,deck-.22,width,depth,.22,cream,'floor');
  const fit=(a,r,y,w,d,h,col,kind)=>block(a,r,deck+y,w,d,h,col,kind);
  const chalk='#e7e3de',steel='#4c5154',oak='#b99272';
  fit(mid,0,2.62,width,.23,.89,ink,'smooth');
  fit(mid,-.134,2.63,width,.026,.036,LANTERN);
  fit(mid,-.29,.008,2*half,.115,.012,yellow);
  fit(mid,.31,.008,2*half,.115,.012,yellow);
  for(const [a,b] of [[lo,mid-half],[mid+half,hi]]){
    glass(a,b,0,deck,2.62);
    fit((a+b)/2,0,0,b-a,.11,.085,steel,'smooth');
    for(const x of [a,b])fit(x,0,0,.06,.12,2.62,steel,'smooth');
  }
  // Natural oak floor joints, track lights and folded denim in the window.
  for(let j=1;j<16;j++)fit(lo+j*width/16,depth/2,.002,.009,depth,.003,oak);
  for(const s of [-1,1]){
    fit(mid+s*1.86,depth/2,3.34,.11,depth-.6,.13,steel);
    for(let i=0;i<5;i++)fit(mid+s*1.86,1+i*1.73,3.27,.165,.25,.08,LANTERN);
  }
  const denim=['#222e40','#425c78','#7593ac','#b0c3cd'];
  function stack(a,r,y,rows){
    for(let j=0;j<rows;j++){
      fit(a,r,y+j*.076,.42,.43,.074,denim[j%4]);
      fit(a-.105,r-.218,y+j*.076+.03,.105,.012,.037,oak);
    }
  }
  for(const s of [-1,1]){
    const c=mid+s*2.54;
    fit(c,.84,0,1.48,.76,.56,oak,'smooth');
    stack(c-.34,.84,.56,4);stack(c+.34,.84,.56,6);
  }
  // Circulate on either side of the display island to the rear bench.
  fit(mid,4.04,0,1.34,2.24,.75,steel,'smooth');
  fit(mid,4.04,.75,1.34,2.24,.065,oak);
  for(const s of [-1,1])for(let j=0;j<3;j++)stack(mid+s*.32,3.33+j*.69,.815,3+j);
  for(const s of [-1,1]){
    const x=mid+s*3.16;
    fit(x,4.65,0,.75,4.8,.21,oak,'smooth');
    fit(x,4.65,1.82,.055,4.8,.055,steel);
    if(store){
      const [cx,cz]=spot(x,4.65);
      store.add(solid(offset.x+cx,offset.z+cz,.32,2.4,yaw,offset.y+base+deck+.21,
        offset.y+base+deck+1.875,'smooth',{noGrip:true,id:'valley-garage/rail-'+s}));
    }
    for(const r of [2.27,7.03])fit(x,r,.21,.05,.05,1.64,steel);
    for(let j=0;j<15;j++){
      const r=2.57+j*.293,c=[chalk,'#915457',ink,'#536b87','#bca8a0'][Math.floor(j/3)];
      fit(x,r,1.56,.035,.027,.26,steel);
      fit(x,r, .73,.44,.11,.87,c);
      fit(x,r,1.36,.64,.12,.21,c);
      fit(x,r,1.56,.17,.12,.07,c);
    }
  }
  const seatZ=depth-1.03;
  fit(mid,seatZ,0,2.78,.83,.38,oak,'thing');
  fit(mid,seatZ,.38,2.78,.83,.14,'#877668');
  fit(mid,seatZ+.37,.52,2.78,.1,.39,'#877668','smooth');
  const [bx,bz]=spot(mid,seatZ);
  const seat=new T.Matrix4().makeRotationY(yaw+Math.PI).setPosition(bx,base+deck,bz);
  // Indoor stand uses the saved approach, preserving the elevated floor.
  const room={get inside(){return !!parent.parent}};
  parent.addEventListener('added',()=>addBench(parent,seat,offset,room));
  // Extend the same supported deck from the end of Garage. The ground
  // floor keeps its angled wall. The opening exists only upstairs.
  {
    const {westJ,eastJ,mid:j,cap,rear,door:sill,gap}=journeys;
    const [a,c]=cap[0],[u,v]=cap[3],length=Math.hypot(u-a,v-c);
    const angle=-Math.atan2(v-c,u-a),X=(a+u)/2,Z=(c+v)/2;
    box(X,base+2.11,Z,length,5.42,.15,angle,cream);
    if(store)store.add(solid(offset.x+X,offset.z+Z,length/2,.075,angle,
      offset.y+base-.6,offset.y+base+deck-.22,'smooth',{id:'valley-below-journeys',noGrip:true}));
    block((hi+eastJ)/2,-1.9,deck-.22,eastJ-hi,2.9,.22,cream,'floor');
    block(j,(rear-.45)/2,deck-.22,eastJ-westJ,rear+.45,.22,cream,'floor');
    guard(hi,eastJ,-3.34);
    for(const [ax,start] of [[westJ,unit.link],[eastJ,-3.35]]){
      const stop=sill-.32;
      fit(ax,(start+stop)/2,0,.095,stop-start,1.1,brass,'smooth');
    }
    // Segmented glass sidelights stop at the two door jambs. No pane,
    // sill contact or decorative rail extends across the central walk.
    const red='#962b30',alum='#43474b',sole='#f3eadd';
    fit(j,sill,2.65,eastJ-westJ,.23,.86,alum,'smooth');
    fit(j,sill-.135,2.68,5.2,.034,.05,LANTERN);
    for(const d of [-.29,.29])fit(j,sill+d,.007,2*gap,.11,.012,yellow);
    for(const side of [-1,1]){
      const edge=j+side*gap,end=j+side*4.5,centre=(edge+end)/2;
      glass(Math.min(edge,end),Math.max(edge,end),sill,deck,2.65);
      fit(centre,sill,0,4.5-gap,.16,.12,alum,'smooth');
      for(const q of [edge,end])fit(q,sill,0,.065,.17,2.65,alum,'smooth');
      fit(j+side*2.43,6.85,3.32,.12,6.9,.105,alum);
      for(let i=0;i<4;i++)fit(j+side*2.43,4.12+i*1.75,3.25,.21,.24,.08,LANTERN);
    }
    // Footwear silhouettes on staggered shelves and the try-on table.
    // Each pair has a low toe box and a raised heel collar.
    function shoe(x,z,y,colour,sign){
      fit(x,z,y,.345,.142,.045,sole);
      fit(x-sign*.036,z,y+.045,.258,.136,.083,colour);
      fit(x+sign*.114,z,y+.044,.105,.134,.052,colour);
      fit(x-sign*.104,z,y+.128,.117,.133,.046,colour);
      fit(x+sign*.008,z,y+.128,.045,.098,.01,sole);
    }
    const palette=[red,'#223243','#ce9963','#68786d',ink];
    for(const s of [-1,1]){
      const x=j+s*4.04;
      fit(x,7.42,0,.78,5.2,.33,alum,'smooth');
      fit(x+s*.33,7.42,.33,.11,5.2,2.39,oak,'smooth');
      for(let n=0;n<4;n++){
        const y=.61+n*.51;
        fit(x,7.42,y,.77,5.16,.052,steel,'smooth');
        for(let k=0;k<6;k++)shoe(x-s*.085,5.38+k*.81,y+.052,palette[(k+n)%5],-s);
      }
      fit(j+s*3,4,0,.98,.68,.71,red,'smooth');
      for(const pair of [-1,1])shoe(j+s*3,4+pair*.115,.71,ink,-s);
    }
    fit(j,6.12,0,1.36,2.04,.72,oak,'smooth');
    fit(j,6.12,.72,1.36,2.04,.06,alum);
    for(let k=0;k<3;k++)for(const s of [-1,1])shoe(j+s*.32,5.5+k*.62,.78,palette[k],s);
    for(let i=1;i<13;i++)fit(westJ+i*.69,6.82,.002,.009,7.5,.003,oak);
    fit(j,9.48,0,2.78,.82,.39,alum,'thing');
    fit(j,9.48,.39,2.78,.82,.13,red);
    fit(j,9.84,.52,2.78,.1,.34,red,'smooth');
    const [sx,sz]=spot(j,9.48);
    const tryOn=new T.Matrix4().makeRotationY(yaw+Math.PI).setPosition(sx,base+deck,sz);
    parent.addEventListener('added',()=>addBench(parent,tryOn,offset,room));
  }
  // Suite B-575. Keep the original Level 1 perimeter below the lease.
  {
    const {startA,endA,depthA,centerA:m,sillA:t,opening,link,unitCut}=unit;
    const [x,z]=unitCut[0],[u,v]=unitCut[3],len=Math.hypot(u-x,v-z);
    const bearing=-Math.atan2(v-z,u-x),X=(x+u)/2,Z=(z+v)/2;
    box(X,base+2.11,Z,len,5.42,.15,bearing,cream);
    if(store)store.add(solid(offset.x+X,offset.z+Z,len/2,.075,bearing,
      offset.y+base-.6,offset.y+base+deck-.22,'smooth',{id:'valley-below-b575',noGrip:true}));
    const w=endA-startA,join=journeys.westJ,wing=(w-opening)/2;
    block(m,(depthA-.45)/2,deck-.22,w,depthA+.45,.22,cream,'floor');
    block((endA+join)/2,(link-.45)/2,deck-.22,join-endA,link+.45,.22,cream,'floor');
    guard(hi,startA,-.46);
    guard(endA,join,link);
    fit(startA,-.16,0,.09,.58,1.09,brass,'smooth');
    fit(endA,(link+t)/2,0,.09,t-link,1.09,brass,'smooth');
    const plum='#564155',linen='#e1c9ba',rose='#bd7e76',sage='#6d958b';
    fit(m,t,2.61,w,.22,.9,plum,'smooth');
    fit(m,t-.123,2.62,w-.14,.04,.043,LANTERN);
    for(const r of [t-.29,t+.29])fit(m,r,.009,opening,.1,.012,yellow);
    // The two window displays leave a continuous clear centre.
    for(const s of [-1,1]){
      const jamb=m+s*opening/2,outer=m+s*w/2,c=(jamb+outer)/2;
      glass(Math.min(jamb,outer),Math.max(jamb,outer),t,deck,2.61);
      for(const a of [jamb,outer])fit(a,t,0,.056,.12,2.61,brass,'smooth');
      fit(c,t,0,wing,.14,.1,plum,'smooth');
      fit(c,3.52,0,1.1,.62,.74,oak,'smooth');
      // Suspended straps, coloured bags, and slim brass wall standards.
      const rack=m+s*2.85;
      fit(rack,6.47,0,.56,4.76,.36,linen,'smooth');
      fit(rack+s*.22,6.47,.36,.09,4.76,2.33,plum,'smooth');
      fit(rack,6.47,2.56,.47,4.76,.055,LANTERN);
      for(let i=0;i<6;i++){
        const r=4.52+i*.77;
        fit(rack, r,.36,.045,.033,2.2,brass);
        for(let j=0;j<2;j++){
          const y=.64+j*.91;
          fit(rack,r,y,.26,.49,.36,[rose,sage,ink,linen][(i+j)%4]);
          for(const d of [-.14,.14])fit(rack,r+d,y+.36,.033,.035,.21,brass);
          fit(rack,r,y+.55,.033,.31,.035,brass);
          fit(rack-s*.14,r,y+.22,.03,.095,.06,brass);
        }
      }
      const [rx,rz]=spot(rack,6.47);
      if(store)store.add(solid(offset.x+rx,offset.z+rz,.28,2.38,yaw,
        offset.y+base+deck+.36,offset.y+base+deck+2.62,'smooth',{id:'valley-b575/rack-'+s,noGrip:true}));
      fit(m+s*1.4,6.31,3.33,.095,6.31,.11,plum);
      for(const r of [3.65,5.28,6.91,8.54])fit(m+s*1.4,r,3.26,.21,.24,.08,LANTERN);
      for(let i=0;i<3;i++){
        const a=c+(i-1)*.31;
        fit(a,3.52,.74,.26,.28,.21+i*.11,[rose,plum,sage][i]);
        fit(a,3.52,.92+i*.11,.27,.29,.025,brass);
      }
    }
    // Jewellery tray island and a wall bench with an indoor stand return.
    fit(m,6.08,0,1.02,1.66,.86,oak,'smooth');
    fit(m,6.08,.86,1.02,1.66,.05,brass);
    for(const s of [-1,1])for(let j=0;j<4;j++){
      const a=m+s*.23,r=5.51+j*.38;
      fit(a,r,.91,.42,.34,.04,plum);
      for(const d of [-.08,.08])fit(a+d,r,.95,.046,.19,.02,j%2?brass:linen);
    }
    for(let i=0;i<8;i++)fit(m+(i-3.5)*.76,6.37,.002,.008,6.99,.003,oak);
    fit(m,8.88,0,2.78,.82,.39,plum,'thing');
    fit(m,8.88,.39,2.78,.82,.13,rose);
    fit(m,9.24,.52,2.78,.1,.42,rose,'smooth');
    const [sx,sz]=spot(m,8.88);
    const bench=new T.Matrix4().makeRotationY(yaw+Math.PI).setPosition(sx,base+deck,sz);
    parent.addEventListener('added',()=>addBench(parent,bench,offset,room));
  }
  sheet(panes,parent,parts);
}

function westSigns({spot,dx,dz,bays,flights,deck,garage,journeys,unit},kit){
  const [ax,az]=spot(unit.centerA,unit.sillA-.15);
  guide(kit,'B-575',ax,az,dz,-dx,kit.base+.035+deck+3.04,2.4,.02);
  const [jx,jz]=spot(journeys.mid,journeys.door-.15);
  guide(kit,'JOURNEYS',jx,jz,dz,-dx,kit.base+.035+deck+3.08,3.82,.02);
  const [gx,gz]=spot(garage.mid,-.15);
  guide(kit,'GARAGE',gx,gz,dz,-dx,kit.base+.035+deck+3.06,3.6,.02);
  for(const [level,rows] of bays.entries())for(const [a,b,name] of rows){
    const [x,z]=spot((a+b)/2,-.15);
    guide(kit,name,x,z,dz,-dx,kit.base+.035+level*deck+3.05,Math.min(5,b-a-.25),.023);
  }
  for(const [toe,head,far] of flights){
    const [x,z]=spot((head+far)/2,-3.34);
    guide(kit,'↑  2',x,z,-dz,dx,kit.base+deck-.11,1.2,.04);
  }
}

function wall(b,kit){
  const {i,x,z,u,v,l,base}=kit;
  const raw=i-b.campusArt.first;
  if(raw>=4&&raw<=8)return;
  // The district queues the structural return walls before this callback.
  if(raw>=18&&raw<=21)return;
  // Preserve the bare structural returns at both ends of the short bend.
  if(raw>=22&&raw<=30)return;
  const edge=raw>30?raw-16:raw>8?raw-4:raw;
  const k=edge>=13?edge-8:edge;
  if(edge>=6&&edge<=12)return salesRoom(kit,edge);
  if(edge===5||edge===13)salesRoom(kit,edge);
  const {band}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  if(k<0||k>=16)return forestSkin(b,kit,k);
  forestSkin(b,kit,k);
  // Dark stone side panels, pale ceiling trim. The end walls bound this draft.
  const long=k===0||k===15;
  band(l/2,base+2.46,.025,l,5.87,.05,long?'#454448':stone);
  band(l/2,base+.15,.055,l,.28,.06,'#706959');
  if(k===15&&b.campusArt.frontage)pradaWindow(kit,b.campusArt.frontage);
  band(l/2,base+5.16,.08,l,.46,.18,'#f3efe6');
  if(long)for(let j=1;j<l/2;j++)band(j*2,base+2.5,.06,.025,4.9,.024,'#88817b');
  if(k===3||k===10)guide(kit,k===3?'Forest Avenue →':'← Forest Avenue',(x+u)/2,(z+v)/2,(v-z)/l,(x-u)/l,base+1.85,2.9);
  // From either outer span, the way back is through the T. Put these
  // on the south wall, clear of the turn and facing into the walk.
  if(k===1){
    guide(kit,'Burberry ↓',(x+u)/2,(z+v)/2,(v-z)/l,(x-u)/l,base+2.95,3.2);
  }
  if(k===4||k===7||k===9){
    const label=k===4?'← Forest Avenue via junction':'Forest Avenue via junction →';
    guide(kit,label,(x+u)/2,(z+v)/2,(v-z)/l,(x-u)/l,base+2.5,5.4);
  }
  if(k===0){
    portal(b,kit);
    westSigns(b.campusArt.arcade,kit);
    const [U,V]=b.rim[0][kit.i+39];
    kit.quad([u,base+5.33,v],[U,base+5.33,V],[U,base+ceiling,V],[u,base+ceiling,v],'#f5f1e8');
  }
}

function portal(b,kit){
  const {parent,base,offset,store}=kit;
  const [x,z]=b.rim[0][kit.i],[u,v]=b.rim[0][kit.i+40];
  const l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l;
  const {p,band}=surface(x,z,dx,dz,kit);
  const width=b.campusArt.width,side=(l-width)/2,head=3.1;
  const [cx,,cz]=p(l/2,base,0);
  b.doors.push({id:b.campusArt.entryId,y:base+thresholdRise,x:cx,z:cz,length:width,normal:Math.atan2(dz,-dx),primary:true});
  // The glazed entrance faces north. Mount the return label facing
  // south toward the corridor, above the clear opening.
  guide(kit,'Forest Avenue exit',cx,cz,-dz,dx,base+3.47,3.4);
  // At eye level the roof hides a transom label on approach. Put
  // the game sign on the leading edge above the clear opening.
  const projection=coverDepth,signHeight=.39;
  const [sx,,sz]=p(l/2,base,projection);
  guide(kit,'Westfield  ·  Valley Fair',sx,sz,dz,-dx,base+head+.18+signHeight/2,3.4,.006);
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
  pane('transom',0,l,head,5.4);
  const glass=sheet(panes,parent,components);
  Object.assign(glass.userData.glazing,{revision:'valley-north-2',lightSource:false,
    evidence:'Forest Avenue canopy, San Jose and Flickr oblique views'});
  for(const a of [side-.035,l-side+.035]){

    band(a,base+(head+5.4)/2,0,.045,5.4-head,.08,frameColor);
  }
  // Close the space above the transom on the hall side as well.
  band(l/2,base+6.98,-.06,l,3.24,.10,'#ede8dc');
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
  // Vertical channel glass over the transom, dark coping and staggered
  // pale returns. Keep all opaque infill above the existing glazing.
  member('lantern-back',l/2,5.4,.09,l,8.64,.15,'#608997');
  for(let j=0;j<8;j++){
    const a=(j+.5)*l/8;
    member('channel-'+j,a,5.4,.20,l/8-.018,8.19,.085,
      ['#9cc5cc','#b4d4d5','#9bbec7','#8db3c0'][j%4]);
    member('fin-'+j,j*l/8,5.4,.29,.038,8.19,.15,'#739daa');
  }
  for(let j=0;j<3;j++)member('rail-'+j,l/2,6.6+j*2.28,.34,l,.049,.07,frameColor);
  member('coping',l/2,13.76,.22,l+.42,.33,.73,'#232631');
  // Park the pair of sliding glass leaves in the sidelight pockets.
  // Their contacts stay entirely outside the clear opening.
  for(const s of [-1,1]){
    const a=l/2+s*(width/2+.058);
    member('stile-'+s,a,.12,.11,.052,head-.12,.062,'#29272a');
    member('pull-'+s,a,1.02,.19,.041,.78,.064,'#c9af83');
    member('safety-'+s,a+s*.27,1.39,.083,.55,.055,.014,'#e9e2d7');
  }
  member('cover',l/2,head+.07,projection/2,l+.5,.11,projection,frameColor);
  member('guide-board',l/2,head+.18,projection-.025,3.4,signHeight,.05,frameColor);
  for(let j=0;j<=4;j++)member('rib-'+j,j*l/4,head,.88,.06,.07,1.76,stone);
  member('fascia',l/2,head,1.805,l+.5,.07,.09,frameColor);
  b.campusArt.canopy={revision:'forest-canopy-4',components:canopy};
}
