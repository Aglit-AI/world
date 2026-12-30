// Reviewed ten-storey survey fit. Geometry in metres, with analytic contacts
// for each external wall, roof tier and entrance stair. Reuse district batches.
import * as T from 'three';
import {wallDetail} from '../../../buildings/architecture/wallDetail.js';
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';
import {box as solid,doorLeaf} from '../../../mechanics/climb/solids.js';
const plan={"x0":-20.19,"x1":19.92,"z0":-27.57,"z1":28.39,"eave":42.56,"tiers":[[-12.71,12.78,11.44,21.61,47.89],[-13.39,12.78,-20.79,-10.61,47.92],[-14.75,-11.69,-5.52,-2.47,45.61],[-14.41,-11.69,0.58,3.63,45.65]],"tierParts":[[-12.71,-4.22,11.44,21.61,47.89],[-4.22,4.28,12.79,20.59,47.89],[4.28,12.78,11.44,21.61,47.89],[-13.39,-5.58,-20.79,-10.61,47.92],[-5.58,0.2,-19.43,-12.31,47.92],[0.2,2.24,-13.32,-12.31,47.92],[0.2,2.24,-19.77,-16.04,47.92],[2.24,4.62,-13.32,-11.97,47.92],[2.24,4.62,-19.77,-18.41,47.92],[4.62,12.78,-20.79,-10.61,47.92],[-14.75,-11.69,-5.52,-2.47,45.61],[-14.41,-11.69,0.58,3.63,45.65]],"court":[-6.94,6.66,-8.91,5.67,34.55],"placement":{"lat":37.8736296,"lon":-122.2578643,"base":103.29,"rotation":[[0.96177,0.273857],[-0.273857,0.96177]]},"storeys":10,"floorSpacing":4.049,"first":3.449,"wall":[184,189,187],"glass":[69,76,95],"top":[233,230,223],"contrast":4,"faces":[[1.79,[[-1.33,-1.06,1],[0.0,0.4,1],[-1.33,0.33,1],[0.33,0.33,1],[-1.4,-0.05,1],[-0.33,-0.33,1],[-1.4,-0.29,1]]],[1.65,[[-1.4,-1.4,1],[-0.33,-0.33,1],[-1.4,-0.06,1],[-0.33,-0.33,1],[-1.4,0.13,1],[0.0,0.0,1],[-1.33,0.29,1],[0.33,0.33,1],[-1.0,0.34,1]]],[1.65,[[-1.4,-1.4,1],[-0.33,-0.02,1],[-1.4,-0.14,0],[-0.33,0.02,1],[-1.33,0.11,1],[0.0,0.0,1],[-1.33,-0.03,1]]],[1.48,[[-1.4,-1.4,1],[0.0,0.0,1],[-1.33,0.08,1],[0.0,0.0,1],[-1.4,0.01,1],[-0.33,-0.33,1],[-1.4,-0.02,1],[-0.33,-0.33,1],[-1.4,-0.03,1]]]],"drops":[0.0,0.0,1.31,0.0],"skirt":5.3,"parts":5388,"label":"Evans Hall"};
// Inner masonry in the mounted west-sill frame. Use the same reveal
// depth, structural grid and axis as expand(), including compact mode.
function revealDepth(p){
 return Math.min(p.x1-p.x0,p.z1-p.z0)*.04+.6;
}
export function evansFaces(){
 const [axis,plane]=approaches[3],back=revealDepth(plan);
 const bay=(plan.z1-plan.z0)/plan.faces[3][1].length;
 const pitch=(plan.x1-plan.x0)/plan.faces[0][1].length;
 const centre=(plan.x1+plan.x0)/2-plane;
 return {west:plan.x0+back-plane,east:plan.x1-back-plane,side:axis-plan.z0-back,bay,
   northReveal:back+plan.faces[2][1][3][0],wing:[centre-pitch/2,centre+pitch/2,pitch]};
}
// The low west threshold sits two levels below the first surveyed windows.
// Register the tower to its closest window band after the split-level
// podium, independent of the terrain datum used by the streamed district.
export function evansLevels(sill){
 const pitch=plan.floorSpacing;
 // Anchor the entry deck to the surveyed podium, independently of the
 // low west stair. The second level uses the first tower window band.
 const first=Math.max(3.55,.12-sill);
 const podium=Math.max(first+3.55,plan.first+pitch-1.65-sill);
 return [0,first,...Array.from({length:9},(_,i)=>podium+i*pitch)];
}
function fittedCourt(){
 const court=plan.court.slice();
 court[0]=Math.max(court[0],approaches[3][1]+12+.15);
 return court;
}
// Inside face of the west light-well wall in the mounted floor's frame.
// Leave the corner returns intact. The shell owns the panes and masonry.
export function westCourtFace(){
 const [axis,plane]=approaches[3], [west,,south,north]=fittedCourt();
 return {left:axis-north+.11,right:axis-south-.11,z:west-plane-.11};
}
// ODAC Evans-Entrance-Back and Back3 show dark rails, two lights and
// recessed pulls. Fit that joinery to the stair pair. The slide behind
// the outer face of the canopy is estimated, not a surveyed mechanism.
// Keep live objects off the serializable campus door records.
const westPairs=new WeakMap(),upperPairs=new WeakMap();
// F1 in the west frame. x north, z east. ODAC confirms the north and
// east entries. South follows the game marker. Leaf travel estimated.
export function upperEntries(){
 const [axis,west]=approaches[3];
 return approaches.slice(0,3).map(([u,plane],face)=>({
  face,x:face===1?0:axis-plane,z:(face===1?plane:u)-west,
  turn:(face-3)*Math.PI/2
 }));
}
export function upperMotion(root,face,t,local){
 const pair=westPairs.get(upperPairs.get(root)?.[face]);
 for(let i=0;i<2;i++){
  const v=(i?1:-1)*(.6+1.23*t);
  pair?.[i](.13,v);
  local?.[i](.13,v);
 }
}
function westPair(door,parent,store,offset){
 const yaw=door.normal-Math.PI/2,c=Math.cos(yaw),s=Math.sin(yaw);
 // drawHall stages contacts with Array.push. doorLeaf needs the solid.
 const staged=store&&{add(q){store.add(q);return q}};
 const pair=[-1,1].map(side=>{
  const id=door.evansWest?'campus-slot-5-west/'+(side<0?'south':'north'):'campus-slot-5-'+door.evansSide+'/'+side;
  const trim=miniature(),lites=miniature(),components=[];
  const bronze=0x302b2b;
  for(const j of [-1,1])trim.box(bronze,0,1.38,j*.542,.094,2.72,.106);
  for(const [lo,hi] of [[.02,.34],[1.06,1.23],[2.57,2.74]])
   trim.box(bronze,0,(lo+hi)/2,0,.094,hi-lo,.978);
  for(const [lo,hi] of [[.34,1.06],[1.23,2.57]]){
   components.push({id:id+'/'+(lo<1?'lower':'upper'),first:components.length*6,count:6,collision:'solid'});
   lites.surface(1,1,(u,v)=>[0,lo+v*(hi-lo),.978*(u-.5),0x86a6b4],false);
  }
  for(const face of [-1,1]){
   trim.box(0x181718,face*.049,.925,-side*.542,.006,.245,.062);
   trim.box(0x695e54,face*.056,.925,-side*.528,.008,.218,.018);
  }
  const leaf=trim.mesh(parent);
  leaf.name=id;
  leaf.rotation.y=yaw;
  const glass=sheet(lites,leaf,components);
  glass.userData.glazing.evidence=!door.evansWest?'Evans level one, leaf construction estimated.':'Evans Hall west entrance, ODAC. Tint estimated.';
  const contact=staged&&doorLeaf(staged,offset.x+door.x,offset.y+door.y,offset.z+door.z,yaw);
  return (u,v)=>{
   leaf.position.set(door.x+c*u+s*v,door.y,door.z-s*u+c*v);
   contact?.(u,v);
  };
 });
 westPairs.set(door,pair);
 moveWestPair(door,0);
}

// World and visit contacts occupy separate stores. Apply the same eased
// progress to both. Park outside the fixed jambs, clear of their glazing.
export function moveWestPair(door,t,local){
 const pair=westPairs.get(door);
 for(let i=0;i<2;i++){
  const v=(i?1:-1)*(.6+1.23*t);
  pair?.[i](.27,v);
  local?.[i](.27,v);
 }
}

// The shared trim shader only grains narrow posts. Batch the broad concrete
// spandrels and window returns together, in the same axes as the survey.
function castPanels(parent,panels,X,Y,Z,angle){
 const mat=new T.MeshToonMaterial();
 mat.onBeforeCompile=shader=>{
  shader.uniforms.evansCast={value:wallDetail()};
  shader.vertexShader='varying vec2 evansUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
   evansUV=(abs(normal.y)>.5?p.xz:abs(normal.x)>.5?p.zy:p.xy)/5.6;
  `);
  shader.fragmentShader='varying vec2 evansUV; uniform sampler2D evansCast;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   diffuseColor.rgb*=.73+.54*texture2D(evansCast,evansUV).b;
  `);
 };
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),mat,panels.length);
 const pose=new T.Matrix4(),tint=new T.Color();
 panels.forEach(([x,y,z,w,h,d,paint],i)=>{
  mesh.setMatrixAt(i,pose.makeScale(w,h,d).setPosition(x,y,z));
  mesh.setColorAt(i,tint.setHex(paint));
 });
 mesh.position.set(X,Y,Z);mesh.rotation.y=angle;
 mesh.name='Evans Hall · cast concrete';
 mesh.castShadow=mesh.receiveShadow=true;
 mesh.userData={districtShell:true,glass:false,lightSource:false};
 parent.add(mesh);
}

export function fittedHall(b,{parent,box,store,offset,ground,compactGraphics}){
 const p=plan.placement,R=p.rotation;
 const angle=Math.atan2(R[0][1],R[0][0]),cs=Math.cos(angle),sn=Math.sin(angle);
 const X=(p.lon+122.257832)*87990,Z=(37.87206-p.lat)*110995,Y=p.base-96;
 const site=(x,z)=>[X+cs*x+sn*z,Z+cs*z-sn*x];
 const {x0,x1,z0,z1,eave:H}=plan;
 // The tenth floor west corridor ends 12 m inside the sill. Fit only
 // the inner edge of the well to this return, keeping the roof outline.
 const court=fittedCourt();
 let depth=plan.skirt;
 for(const ring of b.rim)for(const [x,z] of ring){
  const h=ground(x,z);if(Number.isFinite(h))depth=Math.max(depth,Y-h+.6)
 }
 const contact=(x,z,w,d,lo,top,kind)=>{
  if(!store)return;
  const [u,v]=site(x,z);
  store.add(solid(offset.x+u,offset.z+v,w/2,d/2,angle,offset.y+Y+lo,offset.y+Y+top,kind))
 };
 // Contacts follow the exterior perimeter. The old four full-height
 // solids occupied the room volumes all the way down to the ground.
 const plate=(x,u,z,v,lo,h,kind='wall')=>contact((x+u)/2,(z+v)/2,u-x,v-z,lo,h,kind);
 const [l,r,f,t,h]=court;
 const [axis,plane]=approaches[3];
 const [wx,wz]=site(plane,axis);
 const westAngle=angle+3*Math.PI/2;
 const westY=ground(wx+5.64*Math.sin(westAngle),wz+5.64*Math.cos(westAngle))+.978;
 const sill=westY-Y;
 const east=sill+evansLevels(sill)[1],doorPlane=approaches[1][1];
 for(const face of [0,2]){
  const [mid,edge]=approaches[face];
  const a=face===0?z1-.24:edge,b=face===0?edge:z0+.24;
  plate(x0,mid-1.2,a,b,-Infinity,H);
  plate(mid+1.2,x1,a,b,-Infinity,H);
  plate(mid-1.2,mid+1.2,a,b,-Infinity,east);
  plate(mid-1.2,mid+1.2,a,b,east+2.76,H);
 }
 plate(x1-.24,x1,z0,axis-1.2,-Infinity,H);
 plate(doorPlane-.14,doorPlane,axis-3.1,axis-1.2,east,east+2.76);
 plate(doorPlane-.14,doorPlane,axis+1.2,axis+3.1,east,east+2.76);
 plate(x1-.24,x1,axis+1.2,z1,-Infinity,H);
 plate(x1-.24,x1,axis-1.2,axis+1.2,-Infinity,east);
 plate(x1-.24,x1,axis-1.2,axis+1.2,east+2.76,H);
 plate(doorPlane-.14,doorPlane,axis-1.2,axis+1.2,east+2.76,east+3.1);
 for(const side of [-1,1]){
  const edge=axis+side*2.53,jamb=axis+side*1.2;
  plate(x0,x0+.24,side<0?z0:edge,side<0?edge:z1,-Infinity,H);
  plate(plane-.14,plane,Math.min(edge,jamb),Math.max(edge,jamb),-Infinity,H);
 }
 plate(plane-.14,plane,axis-1.2,axis+1.2,sill+2.76,H);
 plate(x0,x1,z0,f,H-.48,H,'roof');plate(x0,x1,t,z1,H-.48,H,'roof');
 plate(x0,l,f,t,H-.48,H,'roof');plate(r,x1,f,t,H-.48,H,'roof');
 plate(l,r,f,t,h-.22,h,'roof');
 for(const x of [l,r])plate(x-.11,x+.11,f,t,h,H);
 for(const z of [f,t])plate(l,r,z-.11,z+.11,h,H);
 for(const [x,u,z,v,top] of plan.tierParts)plate(x,u,z,v,H-.2,top+.09);
 b.ridges=[];
 for(const [face,[u,plane,width]] of approaches.entries()){
  const [a,c]=face%2?site(plane,u):site(u,plane);
  b.doors.push({x:a,z:c,primary:face===3,normal:angle+face*Math.PI/2,length:2.4,
    ...(face!==3?{y:Y+east,evansSide:['south','east','north'][face],evansEast:face===1,openShell:true,doorType:'sliding'}:{}),
    ...(face===3?{y:westY,glazedEntry:true,evansWest:true,interiorRoot:true,openShell:true,doorType:'sliding'}:{})});
  if(parent)westPair(b.doors.at(-1),parent,store,offset);
 }
 const root=b.doors.at(-1);
 const upper=b.doors.slice(-4,-1);
 upperPairs.set(root,upper);
 Object.defineProperty(root,'evansLandings',{value:upper});
 for(let face=0;face<3;face++)upperMotion(root,face,0);
 const rgb=(red,green,blue)=>(Math.round(red)<<16)|(Math.round(green)<<8)|Math.round(blue);
 // One double-sided batch for both faces of each real opening. The
 // staging parent is committed only after this entire hall succeeds.
 const panes=miniature(),components=[],panels=[];
 function pane(id,x,z,dx,dz,y,h){
  components.push({id:'campus-slot-5/'+id,first:components.length*6,count:6,collision:'solid'});
  panes.surface(1,1,(u,v)=>{
   const [a,b]=site(x+(2*u-1)*dx,z+(2*u-1)*dz);
   return [a,Y+y+(v-.5)*h,b,0x657379];
  },false);
 }
 for(const side of [-1,1]){
  const at=axis+side*1.875;
  pane('west/lobby/side/'+side,plane-.1,at,0,.615,sill+1.44,2.64);
 }
 pane('west/lobby/transom',plane-.1,axis,0,2.49,sill+2.925,.21);
 for(const [x,y,z,w,height,d,red,green,blue,role] of expand({...plan,court,depth,sill},compactGraphics,pane)){
  const [u,v]=site(x,z);
  const paint=rgb(red,green,blue);
  if(parent&&role==='concrete')panels.push([x,y,z,w,height,d,paint]);
  else box(u,Y+y,v,w,height,d,angle,paint,role);
  if(y>1&&y<5&&Math.abs(height-.29)<.001)contact(x,z,w,d,y-height/2,y+height/2,'roof')
 }
 if(parent){
  if(panels.length)castPanels(parent,panels,X,Y,Z,angle);
  const glass=sheet(panes,parent,components);
  // Mild neutral absorption. Bright blinds and deep reveals vary by bay.
  glass.material.opacity=.18;
  glass.userData.glazing.visibility=.82;
  glass.name='Evans Hall · exterior glass';
  glass.userData.glazing.evidence='Evans Hall fitted survey and west entrance reference, glazing tint estimated';
 }
}
// Material variation is deterministic so two viewers see the same building.
function expand(plan,coarse,pane) {
 const {x0:a,x1:c,z0:l,z1:r,eave:H,wall:stone,storeys,floorSpacing,first,faces}=plan;
 const boxes=[];
 const mul=(v,w)=>v.map((s,i)=>Math.min(255,s*(Array.isArray(w)?w[i]:w)));
 const light=mul(stone,1.115),shadow=mul(stone,[.64,.66,.7]),metal=[72,73,78],deep=[42,44,53],brass=[175,138,86];
 let seed=58;
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const box=(x,y,z,w,h,d,col,role)=>{if(Math.min(w,h,d)>.001)boxes.push([x,y,z,w,h,d,...col,role])};
 function area(x,X,z,Z,b,t,color){box((x+X)/2,(b+t)/2,(z+Z)/2,X-x,t-b,Z-z,color)}
 function rim(x,X,z,Z,y,h,s,color){
  for(const j of [z,Z])box((x+X)/2,y,j,X-x+s,h,s,color);
  for(const j of [x,X])box(j,y,(z+Z)/2,s,h,Z-z,color);
 }
 const roof=plan.top||mul(stone,.8),ins=revealDepth(plan)-.6;
 const base=-Math.max(.26,plan.depth||0,...(plan.drops||[]))-.16;
 function slab(x,X,z,Z){area(x,X,z,Z,H-.48,H,roof)}
 if(plan.court){
  const [x,X,z,Z,y]=plan.court;
  slab(a,x,l,r);slab(X,c,l,r);slab(x,X,l,z);slab(x,X,Z,r);
  // Open light well above the eighth floor. Stop its walls at the deck,
  // never down through the cross passage on lower floors.
  area(x,X,z,Z,y-.22,y,metal);rim(x,X,z,Z,H+.15,.54,.29,light);
  // Follow the mounted tenth landing even where the roof survey leaves
  // an extra band of wall above the occupied floors.
  const eye=Math.max(y+1.04,Math.min(H-2,plan.sill+evansLevels(plan.sill).at(-1)+1.65));
  for(const along of [true,false])for(const sign of [-1,1]){
   const side=along?(sign<0?z:Z):(sign<0?x:X);
   const min=along?x:z,max=along?X:Z;
   function band(lo,hi,low,high){
    if(along)area(lo,hi,side-.11,side+.11,low,high,stone);
    else area(side-.11,side+.11,lo,hi,low,high,stone);
   }
   band(min,max,y,eye-.84);band(min,max,eye+.84,H-.48);
   let from=min;
   for(let i=min+1.5,n=0;i<max-1;i+=3,n++){
    band(from,i-.66,eye-.84,eye+.84);
    const id='court/'+(along?'z':'x')+sign+'/'+n;
    if(along)pane(id,i,side,.66,0,eye,1.68);
    else pane(id,side,i,0,.66,eye,1.68);
    from=i+.66;
   }
   band(from,max,eye-.84,eye+.84);
  }
 }else slab(a,c,l,r);
 for(const [x,X,z,Z,top] of plan.tierParts||plan.tiers){
  area(x,X,z,Z,H-.26,top,mul(stone,.89));
  rim(x,X,z,Z,top-.03,.22,.21,light);
  area(x-.06,X+.06,z-.06,Z+.06,top,top+.09,stone);
  const long=X-x>=Z-z;
  if(!coarse&&top-H>2){
   for(let i=(long?x:z)+1.45;i<(long?X:Z)-.9;i+=3.1){
    for(const j of long?[z,Z]:[x,X]){
     const vent=(y,w,h,d,color)=>long?box(i,y,j,w,h,d,color):box(j,y,i,d,h,w,color);
     vent(top-1.15,1.9,1.18,.12,metal);
     for(let m=0;m<4;m++)vent(top-.72-.22*m,1.82,.061,.17,shadow);
    }
   }
  }
  if(Math.min(X-x,Z-z)>2)for(const xx of [x+.22,X-.22])box(xx,(top+H)/2,(z+Z)/2,.37,top-H+.08,Z-z+.15,light);
 }
 const walls=[[2,1,r,a,c],[0,1,c,l,r],[2,-1,l,a,c],[0,-1,a,l,r]];
 for(let f=0;f<4;f++){
  const [k,s,plane,lo,hi]=walls[f], [opening,segments]=faces[f];
  const n=segments.length,bay=(hi-lo)/n;
  function at(u,y,v,w,h,d,color,role){
   if(k===2)box(u,y,plane+s*v,w,h,d,color,role);else box(plane+s*v,y,u,d,h,w,color,role);
  }
  function glazing(id,u,y,v,w,h){
   const outer=plane+s*v;
   if(k===2)pane(id,u,outer,s*w/2,0,y,h);
   else pane(id,outer,u,0,-s*w/2,y,h);
  }
  for(let j=0;j<n;j++){
   const [v,edge,paired]=segments[j],start=lo+j*bay,u=start+.5*bay;
   let back=f===3&&Math.abs(j-4)===1?-1.39:-ins-.6;
   const westDoor=f===3&&j===4;
   const podium=f===3&&Math.abs(j-4)>=1&&Math.abs(j-4)<=2;
   const upperDoor=f!==3&&j===Math.floor(n/2);
   const bottom=westDoor?plan.sill+3.03:base;
   const tone=mul(stone,.972+.025*random()),spread=bay*(paired?.65:.52);
   const label=['south','east','north','west'][f]+'/bay-'+(j+1);
   // Cut physical openings into the bay rather than stacking pane decals
   // above full-depth concrete. Full and compact use identical apertures.
   const fill=(lo,hi)=>{if(hi>lo)at(u,(lo+hi)/2,(back+v)/2,bay,hi-lo,v-back,tone,'concrete')};
   const jambs=(lo,hi,w)=>{
    const width=(bay-w)/2;
    for(const side of [-1,1])at(u+side*(bay-width)/2,(lo+hi)/2,(back+v)/2,width,hi-lo,v-back,tone,'concrete');
   };
   let bottomOfWall=bottom;
   const sill=Math.max(2.6,first+opening*.7);
   if(upperDoor){
    const floor=plan.sill+evansLevels(plan.sill)[1];
    // The lobby tile owns the finish. Keep solid backing under the
    // doorway even while the interior loads, clear of the tile surface.
    const backing=floor-.04;
    fill(base,backing);
    jambs(backing,floor+2.76,2.4);
    bottomOfWall=floor+2.76;
    for(const sign of [-1,1])
     at(u+sign*1.24,floor+1.38,v,.08,2.76,.15,deep,'windowFrame');
    at(u,floor+2.8,v,2.56,.08,.15,deep,'windowFrame');
   }else if(!westDoor){
    if(podium){
     // ODAC lists west classrooms 03, 05, 07 and 09 with windows.
     // https://odac.berkeley.edu/wayfinding/campus-buildings/evans-hall
     // https://www.math.uh.edu/~dblecher/image/IMG_7706.jpg
     // https://odac.berkeley.edu/sites/default/files/styles/openberkeley_widgets_spotlight_full/public/buildings-1_0/buildings-1/Evans-Building.jpg?itok=aKWZISuM
     // https://odac.berkeley.edu/sites/default/files/styles/openberkeley_widgets_spotlight_full/public/buildings-1_0/buildings-1/Evans-Entrance-Back.jpg?itok=jeDYn8qh
     // Inspected 2026-12-28, capture dates unknown. Narrow west slots,
     // paired upper lights and lobby transom. Slot offsets, glass depth
     // and clear heights estimated from the ribs, not a measured section.
     // Replace the apron and the buried shell with one deep masonry wall.
     // Coordinates along the face increase south. Distances normal to
     // the face are measured from x0, not from the projecting stair sill.
     const axis=approaches[3][0],out=a-approaches[3][1]+3.26;
     const inner=-ins-.6,top=plan.sill+3.31;
     const low=plan.sill+1.23,high=plan.sill+2.94;
     const centres=(Math.abs(j-4)===1?[5.44,7.53]:[11.52,13.53])
       .map(x=>axis+Math.sign(j-4)*x).sort((a,b)=>a-b);
     const pier=(p,q,lo,hi)=>at((p+q)/2,(lo+hi)/2,(inner+out)/2,q-p,hi-lo,out-inner,tone,'concrete');
     pier(start,start+bay,bottom,low);
     pier(start,start+bay,high,top);
     let end=start;
     for(const [index,x] of centres.entries()){
      const half=.48,frame=.055,clear=2*(half-frame),mid=(low+high)/2,depth=out-.24;
      pier(end,x-half,low,high);
      end=x+half;
      for(const sign of [-1,1]){
       at(x+sign*(half-frame/2),mid,depth,frame,high-low,.105,deep,'windowFrame');
       at(x,mid+sign*(high-low-frame)/2,depth,clear,frame,.105,deep,'windowFrame');
      }
      glazing(label+'/ground/'+index,x,mid,depth,clear,high-low-2*frame);
     }
     pier(end,start+bay,low,high);
     fill(top,.09);
    }else fill(bottom,.09);
    jambs(.09,sill-.62,bay*.74);
    glazing(label+'/lower',u,(sill-.53)/2,v,bay*.74,sill-.71);
    bottomOfWall=sill-.62;
   }
   // The lobby projection only shortens the lowest reveal. Return the
   // upper wall to the slab edge around the paired west windows.
   back=-ins-.6;
   for(let i=1;i<storeys;i++){
    const y=first+i*floorSpacing;
    fill(bottomOfWall,y-opening/2);
    jambs(y-opening/2,y+opening/2,spread);
    bottomOfWall=y+opening/2;
   }
   fill(bottomOfWall,H);
   at(u,H-.3,v+.06,bay,.62,.36,shadow);
   at(u,H+.04,v+.19,bay+.04,.28,.52,light);
   at(u,H-.76,v+.07,bay,.12,.26,light);
   // Solid stepped fin. The old painted strips intersected the shaft
   // within 1.2 mm of its sides. Keep the full profile in the structure
   // batch so no sliver vanishes at the fine-trim distance cutoff.
   const span=bay*.135;
   if(coarse){
    at(start,(H+base)/2,edge-.146,span,H-base,.728,shadow);
    at(start,(H+base)/2,edge+.324,bay*.109,H-base,.212,stone);
   }else{
    const shoulder=.22,offset=(span-shoulder)/2;
    at(start-offset,(H+base)/2,edge-.085,shoulder,H-base,.85,mul(stone,1.035));
    at(start,(H+base)/2,edge-.04,span-2*shoulder,H-base,.94,stone);
    at(start+offset,(H+base)/2,edge-.085,shoulder,H-base,.85,mul(stone,.85));
   }
   at(start,H-.08,edge+.19,bay*.15,.39,.93,light);
   if(j===n-1)at(hi,(H+base)/2,v-.08,.65,H-base,.8,stone);
   for(let i=1;i<storeys;i++){
    const y=first+i*floorSpacing;
    if(!coarse){
     at(u,y+opening*.5+.24,v+.045,bay*.87,.074,.14,shadow);
     at(u,y-opening*.5-.44,v+.02,bay*.89,.045,.08,mul(stone,.82));
    }
    // Recess the glazing in a slim metal reveal, with no opaque backing.
    for(const side of [-1,1]){
     at(u+side*(spread+.09)/2,y,v+.07,.09,opening,.22,deep,'windowFrame');
     at(u,y+side*(opening+.07)/2,v+.07,spread+.18,.07,.22,deep,'windowFrame');
    }
    const divider=paired?.21:0,ww=paired?(spread-divider)/2:spread;
    for(let m=0;m<(paired?2:1);m++){
     const uu=paired?u+(m-.5)*(ww+divider):u;
     glazing(label+'/floor-'+(i+1)+'/'+m,uu,y,v,ww,opening);
     if(!coarse){
      at(uu,y+.265*opening,v+.03,ww,.068,.065,metal,'windowFrame');
      at(uu+.22*ww,y,v+.03,.05,opening,.055,metal,'windowFrame');
     }
    }
    at(u,y-opening/2-.13,v+.23,spread+.46,.155,.52,light,'windowFrame');
    if(!coarse)at(u,y+opening/2+.105,v+.2,spread+.45,.165,.47,stone);
    // Each half-bay office ends on the divider. Return the divider
    // through the reveal so a diagonal view cannot bypass the partition.
    // One sheet per light remains at v. The inner frame butts against
    // concrete inside the opening and never spans the clear sightline.
    if(paired)at(u,y,(back+v+.175)/2,divider,opening,v+.175-back,mul(stone,.88),'concrete');
    for(const side of [-1,1]){
     at(u+side*(spread-.05)/2,y,back+.04,.05,opening,.08,deep,'windowFrame');
     for(const sign of paired?[-1,1]:[0])
      at(u+sign*(ww+divider)/2-sign*.025,y+side*(opening-.05)/2,back+.04,
        ww-(paired?.05:.1),.05,.08,deep,'windowFrame');
    }
   }
   if(westDoor||upperDoor)continue;
   at(u,sill-.07,v+.38,bay,.33,.84,light);
   at(u,sill-.39,v+.22,bay,.28,.47,metal);
   for(const dx of [-.37,-.18,0,.18,.37])at(u+dx*bay,(sill-1)/2,v+.06,.12,sill-.12,.21,metal);
   at(u,sill-1.53,v+.06,bay*.74,.12,.22,brass);
   const skirtBase=podium?plan.sill+3.31:base;
   at(u,(skirtBase+.09)/2,v+.26,bay*.85,.09-skirtBase,.51,mul(stone,.91));
   at(start,(skirtBase+sill)/2,v+.17,.99,sill-skirtBase,.94,stone);
   for(let h=Math.max(-2.8,skirtBase+.5);h<-.95;h+=1.06){
    at(u,h,v+.206,bay*.82,.94,.16,mul(stone,.745));
    at(u,h,v+.294,.032,.93,.033,shadow);
   }
   if(j===Math.floor(n/2)){
    at(u,sill-.34,v+1.47,bay,.29,3.02,stone);
    at(u,sill-.51,v+2.92,bay,.12,.16,brass);
    for(const side of [-1,1]){
     at(u+side*bay*.46,(sill-.4+base)*.5,v+2.55,.28,sill-.4-base,.28,metal);
     at(u+side*bay*.44,2.2,v+2.6,.12,1.15,.24,[255,226,151]);
    }
   }
  }
 }
 return boxes;
}
// Columns are measured bay centre, wall plane, clear span and local grade change.
// Elevation relief in the game differs from the scan. Solve the last tread
// against the active terrain so the stairs still meet the path after streaming.
const approaches=[[-.135,plan.z1+plan.faces[0][1][3][0],12.4,.30],[.41,plan.x1+plan.faces[1][1][4][0],5.53,0],[-.135,plan.z0-plan.faces[2][1][3][0],15.3,1.50],[.41,-18.79,5.53,.28]];
// The lower west lobby has its own threshold below the main floor. The
// apron, concrete cheeks and stairs all reference the grade at the last step.
function westLobby({point,grade,angle,slab,top,store,offset,signs,compact}){
 const concrete=0xb8b8b1,cap=0xd2d0c5,seam=0x858782,iron=0x42484a;
 const part=(a,d,w,l,h,t,tone)=>slab(a,d,w,l,top+h+t,top+h,tone);
 const block=(a,d,w,l,lo,hi,tone)=>{
  part(a,d,w,l,lo,hi-lo,tone);
  if(store){
   const [x,z]=point(a,d);
   store.add(solid(offset.x+x,offset.z+z,w/2,l/2,angle,offset.y+top+lo,offset.y+top+hi,'wall'));
  }
 };
 // The exterior owns the clear opening, fixed sidelights and transom.
 for(const side of [-1,1]){
  part(side*1.23,.1,.06,.16,0,2.76,iron);
  part(side*2.51,.1,.04,.16,0,3.03,iron);
  part(side*1.875,.1,1.23,.17,0,.12,iron);
 }
 part(0,.1,5.06,.16,2.76,.06,iron);
 part(0,.1,5.06,.16,3.03,.04,iron);
 part(0,1.36,6.05,3.65,3.05,.48,concrete);
 part(0,3.11,6.2,.28,3.51,1.16,cap);
 for(const s of [-1,1]){
  block(s*2.79,1.33,.52,3.18,-.55,3.4,concrete);
  part(s*1.24,3.26,.078,.028,3.79,.8,seam);
 }
 // Leave the west inscription on the flat wall, clear of the door jamb.
 const plaqueX=-4.22,plaqueWidth=1.94;
 const [a,c]=point(plaqueX,3.25);
 signs.push({name:'E V A N S   H A L L',engraved:true,theme:{tint:'#b8b8b1'},plaque:top+2.22,
   projection:.04,letterHeight:.26,front:{a,c,nx:Math.sin(angle),nz:Math.cos(angle),l:plaqueWidth}});
 // Terracotta landing with thin flush mortar joints.
 if(!compact){
  for(let j=1;j<16;j++)part(0,j*.22,5.38,.012,.001,.004,0xcca598);
  for(let j=-4;j<=4;j++)part(j*.58,1.84,.011,3.36,.001,.004,0xb48577);
 }
 for(const s of [-1,1]){
  const span=s<0?12:17,mid=s*(3+span/2);
  // The four classroom bays are built through to this apron face by
  // expand(). Keep the original continuous outdoor contact behind glass.
  const {bay}=evansFaces(),end=3+span;
  for(const [l,r] of [[3,bay/2],[2.5*bay,end]])if(r>l)
   part(s*(l+r)/2,1.53,r-l,3.46,-2.2,5.51,concrete);
  if(store){
   const width=Math.max(end,2.5*bay)-3;
   const [x,z]=point(s*(3+width/2),1.53);
   store.add(solid(offset.x+x,offset.z+z,width/2,1.73,angle,offset.y+top-2.2,offset.y+top+3.31,'wall'));
  }
  part(mid,3.28,span,.18,3.26,.21,seam);
  part(mid,3.34,span,.31,3.44,.46,concrete);
  part(mid,3.32,span,.36,4.57,.11,cap);
  for(let j=0;j<span;j++){
   part(s*(3.5+j),3.33,.927,.29,3.89,.71,cap);
   const rib=s*(3.5+j);
   if(j%2===1&&Math.abs(rib-plaqueX)>plaqueWidth/2+.185)
    part(rib,3.38,.37,.36,-1.85,5.14,concrete);
   if(j%4===1){
    part(s*(3.5+j),2.25,3.14,1.4,7.7,1.13,cap);
    part(s*(3.5+j),2.18,3.14,1.42,7.62,.09,iron);
   }
  }
  // Allen's west entrance photo (date unknown): raised planting beds
  // beside the full flight. Keep their solids clear of the walking strips.
  const bed=approaches[3][2]/2+1.75/2;
  block(s*bed,4.57,1.75,2.81,-1.44,.22,concrete);
  part(s*bed,4.57,1.53,2.55,.22,.037,0x55443a);
  for(let j=0;j<4;j++)part(s*(3.36+.31*(j%2)),3.74+j*.53,.98,.68,.25,.37+.18*(j%3),[0x526a43,0x667944,0x394f3e,0x506438][j]);
 }
 // Bicycle hoops along the south wing. Leave the foot of the steps clear.
 for(let i=0;i<9;i++){
  const a=5.45+1.43*i,d=5.34,h=grade(a,d)-top;
  for(const side of [-1,1])part(a,d+side*.352,.056,.056,h-.12,.93,0x797e7e);
  part(a,d,.057,.76,h+.8,.057,0x878d8f);
 }
 // Align the left lamp with the next rib, outside the inscription sightline.
 for(const a of [-6.5,5.17]){
  const d=6.46,h=grade(a,d)-top;
  part(a,d,.12,.12,h,2.88,iron);
  part(a,d,.235,.235,h,.48,iron);
  part(a,d,.34,.34,h+2.84,.41,0xf2e4c5);
  part(a,d,.48,.48,h+3.25,.087,iron);
  part(a,d,.28,.28,h+3.33,.086,iron);
  part(a,d,.07,.07,h+3.4,.11,iron);
 }
}
export function hallApproaches(ground,group,box,quad,store,offset,signs,compact){
 const p=plan.placement,R=p.rotation;
 const yaw=Math.atan2(R[0][1],R[0][0]),cs=Math.cos(yaw),sn=Math.sin(yaw);
 const X=(p.lon+122.257832)*87990,Z=(37.87206-p.lat)*110995;
 const routes=[];
 const [axis,plane]=approaches[3],foot=plane-5.64;
 const westY=ground(X+cs*foot+sn*axis,Z+cs*axis-sn*foot)+.978;
 const eastY=westY+evansLevels(westY-(p.base-96))[1];
 group(X,Z);
 for(const [face,[u,plane,width,drop]] of approaches.entries()){
  const px=face%2?plane:u,pz=face%2?u:plane;
  const mx=X+cs*px+sn*pz,mz=Z+cs*pz-sn*px,angle=yaw+face*Math.PI/2;
  const nx=Math.sin(angle),nz=Math.cos(angle);
  const point=(a,d)=>[mx+a*nz+d*nx,mz-a*nx+d*nz];
  const grade=(a,d)=>ground(...point(a,d));
  const west=face===3,front=face===0;
  const Y=west?westY:eastY;
  const outer=Y-grade(0,4.8);
  if(!Number.isFinite(outer))continue;
  const split=outer>5.6,apron=west?3.6:front?4.35:split?5.2:2.95,half=width/2;
  const slab=(a,d,w,l,high,low,tone)=>{
   const [x,z]=point(a,d);
   if(high-low>.005)box(x,(high+low)/2,z,w,high-low,l,angle,tone)
  };
  const stone=front?'#999991':'#a9adb0',edge=front?'#babbb5':'#dedbd2',slate='#5b6268',metal='#46505b';
  const landing=Y-Math.min(12,Math.max(1,outer+1));
  slab(0,(apron-.16)/2,width,apron+.16,Y-.09,landing,stone);
  // The mounted west lobby slab begins exactly at d=0. Keep the buried
  // overlap for support, but end the flush finish at the same seam.
  slab(0,apron/2,width+.08,apron,Y,Y-.09,west?0xa86c58:edge);
  if(front){
   // Connect the flights to a continuous, heavy podium. Leave the centre
   // clear from the southern walk all the way to the upper landing.
   for(const s of [-1,1]){
    const w=19.88-half,mid=s*(half+w/2);
    slab(mid,1.78,w,5.14,Y,landing-1.4,stone);
    slab(mid,4.39,w,.45,Y+.49,Y-.12,edge);
    slab(mid,4.39,w,.51,Y+1.16,Y+1.04,edge);
    for(let i=0;i<9;i++){
     const a=s*(half+w*(i+.5)/9);
     slab(a,4.39,w/9-.082,.38,Y+1.06,Y+.45,edge);
     if(i%2===0)slab(a,4.42,.45,.46,Y-.16,landing-1.2,stone);
    }
    slab(s*(half+.34),2.25,.67,4.5,Y+.86,Y-.16,stone);
   }
   routes.push({mx,mz,nx,nz,half:19.88,start:-.16,end:4.35,top:Y});
  }
  if(west)westLobby({point,grade,angle,slab,top:Y,store,offset,signs,compact});
  routes.push({mx,mz,nx,nz,half,start:-.16,end:apron,top:Y});
  for(const dir of split?[-1,1]:[1]){
   const depth=split?apron-.64:width;
   const at=(u,v)=>split?[dir*(half+v),apron/2+u]:[u,apron+v];
   let count=Math.max(1,Math.round(Math.max(drop,outer)/.168));
   if(west)count=6;
   for(let j=0;!west&&j<4;j++){
    const run=count*.34+Math.floor((count-1)/13)*.86;
    count=Math.min(57,Math.max(1,Math.round((Y-grade(...at(0,run)))/.17)))
   }
   const run=count*.34+Math.floor((count-1)/13)*.86;
   const rise=(Y-grade(...at(0,run)))/count;
   if(!(rise>0&&rise<.26))continue;
   const row=(a,d,w,l,top,low,col)=>slab(...at(a,d),split?l:w,split?w:l,top,low,col);
   // Follow the crossfall across the lower flight, not just at its centre.
   // Sample the path once and share the piecewise linear profile between
   // the stonework and the walk/foot queries. Keep the upper courses level.
   const slices=2*Math.ceil(depth/1.4),pitch=depth/slices;
   const pathY=Y-count*rise;
   const difference=Array.from({length:slices+1},(_,k)=>grade(...at(k*pitch-depth/2,run))-pathY);
   const spread=Math.max(...difference.map(Math.abs));
   const taper=Math.min(count,Math.max(1,Math.ceil(spread/.045)));
   const level=(step,u)=>{
    const h=Y-step*rise;
    if(step<=count-taper)return h;
    const k=Math.max(0,Math.min(slices,(u+depth/2)/pitch)),i=Math.min(slices-1,Math.floor(k));
    return h+(difference[i]+(difference[i+1]-difference[i])*(k-i))*(step-count+taper)/taper;
   };
   const vertex=(u,v,y)=>{
    const [x,z]=point(...at(u,v));
    return [x,y,z];
   };
   const ends=[];
   let start=0;
   for(let j=0;j<count;j++){
    const len=.34+(j>0&&j%13===0?.86:0),end=start+len;
    const step=j+1,d=start+len/2,top=Y-rise*step;
    const bottom=Math.min(top-spread-.22,grade(...at(0,d))-.87);
    if(step<=count-taper){
     row(0,d,depth,len+.009,top-.051,bottom,stone);
     row(0,d,depth+.055,len+.033,top,top-.052,edge);
    }else{
     // A separate top and riser for each strip keeps the walking surface
     // level along each tread while its width gradually meets the path.
     for(let k=0;k<slices;k++){
      const a=k*pitch-depth/2,b=a+pitch;
      const h=level(step,a),g=level(step,b);
      const A=vertex(a,start,h),B=vertex(b,start,g),C=vertex(b,end,g),D=vertex(a,end,h);
      if(split&&dir>0)quad(A,B,C,D,edge);else quad(A,D,C,B,edge);
      const E=vertex(a,end,h-.052),F=vertex(b,end,g-.052);
      quad(D,C,F,E,edge);
      quad(E,F,vertex(b,end,bottom),vertex(a,end,bottom),stone);
      if(!k)quad(A,D,vertex(a,end,bottom),vertex(a,start,bottom),stone);
      if(k===slices-1)quad(C,B,vertex(b,start,bottom),vertex(b,end,bottom),stone);
     }
    }
    if(front)for(const dir of [-1,1]){
     const k=dir*(depth/2+.33),h=level(step,dir*depth/2);
     row(k,d,.64,len+.012,h+.76,Math.min(h-.33,grade(...at(k,d))-.33),stone);
     row(k,d,.73,len+.023,h+.85,h+.744,edge);
    }
    for(const rail of (west?[0]:front?[-1,0,1]:[-1,1])){
     const k=rail*(depth/2-.105),hi=level(j,k),low=level(step,k);
     if(j===0||j===count-1||j%4===0)row(k,d,.079,.08,low+.91,low-.045,metal);
     if(west){
      // One central metal grip, with depth from either side and a
      // continuous top. Keep every upright seated on its own tread.
      const section=(v,y)=>[vertex(k-.033,v,y+.94),vertex(k+.033,v,y+.94),
        vertex(k+.033,v,y+.87),vertex(k-.033,v,y+.87)];
      const a=section(start,hi),b=section(end,low);
      for(let q=0;q<4;q++){
       const next=(q+1)%4;
       quad(a[q],b[q],b[next],a[next],q?metal:0x929897);
      }
      if(!j)row(k,-.14,.066,.28,hi+.94,hi+.87,metal);
      if(j===count-1)row(k,end+.14,.066,.28,low+.94,low+.87,metal);
     }else quad(vertex(k,start,hi+.94),vertex(k,end,low+.94),vertex(k,end,low+.85),vertex(k,start,hi+.85),slate);
     if(!west&&!front)row(rail*(depth/2+.07),d,.21,len+.012,low+.13,low-.29,stone);
    }
    ends.push(end);
    start=end;
   }
   routes.push({mx,mz,nx,nz,half:depth/2,dir,split,side:half,apron,ends,level});
  }
 }
 return (x,z,y,treads)=>{
  if(Math.abs(x-X)>55||Math.abs(z-Z)>55)return y;
  for(const r of routes){
   const dx=x-r.mx,dz=z-r.mz,a=dx*r.nz-dz*r.nx,d=dx*r.nx+dz*r.nz;
   if(!r.ends){
    if(Math.abs(a)<=r.half&&d>=r.start&&d<=r.end)return Math.max(y,r.top);
    continue;
   }
   const u=r.split?d-r.apron/2:a,v=r.split?r.dir*a-r.side:d-r.apron;
   if(Math.abs(u)>r.half||v<0||v>r.ends[r.ends.length-1])continue;
   let i=0,last=r.ends.length-1;
   while(i<last){
    const middle=(i+last)>>1;
    if(v>r.ends[middle])i=middle+1;else last=middle;
   }
   const bottom=r.level(i+1,u);
   if(treads)return Math.max(y,bottom);
   const top=r.level(i,u),start=i?r.ends[i-1]:0;
   return Math.max(y,top+(bottom-top)*(v-start)/(r.ends[i]-start));
  }
  return y;
 }
}

// Keep existing visitor modules compatible during a rolling Dev reload.
export function eastDepth(){return upperEntries()[1].z}
export function eastMotion(root,t,local){
  upperMotion(root,1,t,local?.map(move=>(u,v)=>move(-u,-v)));
}
