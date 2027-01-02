import {bookSpines} from './bookSpines.js';
import {buildCirculation} from '../../../maps/submaps/buildCirculation.js'
import {G as localGame} from '../../../core.js'
import {gladeBays,doeScale} from './doePlan.js'
import {glazing} from './glazing.js'
import {illuminateStacks} from './stacksLighting.js'
import {installLifts} from './libraryLifts.js'
import {gardnerSteps} from './gardner.js'
import {plans,washrooms,fountains,physicalLiftBanks,rise,shaft,stairRecess,northDoors,heynsDoor,innerDoor,studyDoors,referenceBanks} from './libraryPlans.js'
// Cross-version mounts require the host's running game, including its clock.
export const roomAPI=3;
// Doe Memorial Library, inferred public circulation and furnishings.
// Anchor the interior to the actual Glade landing. Keep the exterior,
// apron, nine stairs and moving threshold under their existing owners.
// Preserve synchronous callers. Street previews build the same room in slices.
export function doeReadingRoom(...args){
 const steps=buildRoom(...args)
 if(args[4].assemble)return args[4].assemble(steps)
 let part
 do{part=steps.next()}while(!part.done)
 return part.value
}
function* buildRoom(origin,floor,site,yaw,{G=localGame,T,box:obstacle,createStore,createSolids,prepareWindows}){
 const root=new T.Group(),rev='doe-north-dev-28',blocks=[],batches=new Map()
 const [X,Z]=site(0),base=origin.y+floor, inset=1.22, width=doeScale
 root.position.set(origin.x+X,base,origin.z+Z)
 root.rotation.y=yaw-Math.PI/2
 root.scale.x=width
 root.name='Doe Memorial Library · Morrison and North Reading Rooms'
 root.userData={entrance:"cal-doe-main",detailTier:1,estimated:true,trainingEligible:false,revision:rev}
 const cream=0xeadbc1,stone=0xcabca6,brass=0x876039,iron=0x393633,oak=0xb57339,dark=0x503226,light={emitter:true,tint:0xffdf96}
 const cube=new T.BoxGeometry(), round=new T.CylinderGeometry(.5,.5,1,16),bell=new T.CylinderGeometry(.22,.5,1,16),ball=new T.SphereGeometry(.5,10,7)
 // Tiled finishes in metres. Reuse the same small maps across the instanced
 // geometry, with UV repeats scaled by the dimensions of each box face.
 const maps=new Map(),honey=0xd69a55,walnut=0x744027,velvet=0xa32d24,claret=0x7e2120,linen=0xcda970
 function finish(kind){
  if(maps.has(kind))return maps.get(kind)
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const ctx=canvas.getContext('2d')
  let seed=157
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  ctx.fillStyle='#faf7ee';ctx.fillRect(0,0,256,256)
  function line(color,x,y,w,h){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  if(kind==='readingWood'){
   // Long grain runs down the 5.55 m tables and up the chair stiles.
   // The sinusoidal offsets close at the repeat and vary across the boards.
   for(let i=0;i<256;i+=32){
    line('rgba(117,56,16,'+(.035+rand()*.1)+')',i,0,32,256)
    for(let n=0;n<46;n++){
     const x=i+rand()*32,phase=x*.07
     ctx.beginPath()
     for(let y=0;y<=256;y+=4){
      const a=y*Math.PI/128
      ctx.lineTo(x+Math.sin(a+phase)*2.2+Math.sin(3*a+phase)*.76,y)
     }
     ctx.strokeStyle=n%4?'rgba(80,32,7,.105)':'rgba(255,237,183,.55)'
     ctx.lineWidth=.3+rand()*.8;ctx.stroke()
    }
   }
  }else if(kind==='boards'||kind==='grain'){
   for(let j=0;j<256;j+=32){
    line('rgba(80,40,20,'+rand()*.17+')',0,j,256,32)
    for(let n=0;n<40;n++){
     const start=rand()*32+j
     ctx.beginPath()
     for(let i=0;i<=256;i+=4)ctx.lineTo(i,start+Math.sin(i*Math.PI/64+start)*1.25+rand()*.5)
     ctx.lineWidth=rand()+.3;ctx.strokeStyle='rgba(86,40,8,.13)';ctx.stroke()
    }
    if(kind==='boards'){line('#8b7059',0,j,256,1);line('#9a7f66',(j*3)%256,j,1,32)}
   }
  }else if(kind==='fabric'){
   for(let i=0;i<256;i+=4){line('#c1ab98',i,0,1,256);line('#cdbfa9',0,i,256,1)}
   for(let i=0;i<256;i+=32)line('#aa8469',i,0,3,256)
  }else{
   for(let i=0;i<5000;i++)line('rgba(120,95,66,.13)',rand()*256,rand()*256,rand()*3,rand()*2)
   if(kind!=='matte')for(let j=0;j<256;j+=64){
    line('#bbaa97',0,j,256,1.6);line('#fffdf4',0,j+2,256,1)
    for(let i=kind==='tile'?0:j%128;i<256;i+=kind==='tile'?64:128)line('#b9a590',i,j,1.6,64)
   }
  }
  const map=new T.CanvasTexture(canvas)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4;maps.set(kind,map)
  return map
 }
 function material(kind,pane,glow){
  const bindingsMap=kind==='spines'||kind==='volume'
  const map=kind&&!bindingsMap?finish(kind):null
  const mat=new T.MeshStandardMaterial({map,transparent:pane,opacity:pane?.24:1,depthWrite:!pane,
   roughness:pane?.2:kind==='fabric'?.95:kind==='boards'?.48:kind==='readingWood'?.39:.72,
   emissive:glow?0xffbc61:pane?0x98b8c9:0x231e19,emissiveMap:map})
  if(map){
   mat.customProgramCacheKey=()=>'doe-metric-v1'
   mat.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
     #include <uv_vertex>
     vec3 extent = vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
     vec2 faceSize = abs(normal.y)>.5 ? extent.xz : abs(normal.x)>.5 ? extent.zy : extent.xy;
     vMapUv=uv*faceSize/2.4;
     vEmissiveMapUv=vMapUv;
    `)
   }
  }
  if(bindingsMap)bookSpines(mat,kind==='volume')
  return mat
 }
 // Level A overlaps the outdoor switchback in plan. Gate contacts only.
 const entranceZone='Circulation and Gardner entrance'
 const below=()=>section===entranceZone||section.startsWith('Main Stacks ')||section==='Gardner stair'
 let section='north stairs',part=0,entranceStart=-1,entranceEnd=-1
 function zone(name){
  if(section===entranceZone)entranceEnd=blocks.length
  if(name===entranceZone)entranceStart=blocks.length
  section=name;part=0
 }
 // Cache a repeated tint once per build, including Three's color-space conversion.
 const tints=new Map()
 const pose=new T.Object3D()
 function spine(x,y,z,w,h,d,color,alongZ=false){
  // Rotate the local spine axis with the shelf, keeping its world bounds.
  box(x,y,z,alongZ?d:w,h,alongZ?w:d,color,cube,0,0,alongZ?Math.PI/2:0,true)
 }
 function box(x,y,z,w,h,d,color,g=cube,rx=0,rz=0,ry=0,book=false){
  const pane=color.glass===true, glow=color.emitter===true
  const index=part++,id=color.componentId??(rev+'/'+section+'/'+index)
  const strip=color.strip===true,readingLamp=glow&&!!color.componentId&&!strip
  color=color.tint??color
  // The static infill above each lift stops just inside the next
  // slab. Leave the moving cabin, landing and door gates untouched.
  if(w===1.56&&d===.15&&h>2&&plans.some(p=>Math.abs(p.y-y-h/2)<.0001)){
   y-=.06;h-=.12
  }
  const m=pose
  if(!rx&&!ry&&!rz){
   m.matrix.makeScale(w,h,d).setPosition(x,y,z+inset)
  }else{
   m.position.set(x,y,z+inset);m.rotation.set(rx,ry,rz,"YXZ");m.scale.set(w,h,d);m.updateMatrix()
  }
  const kind=g!==cube||pane||glow?'':book?'volume':color===0xb99571?'boards':
    section.startsWith('desks/')&&(color===oak||color===walnut||color===honey)?'readingWood':
    color===velvet||color===claret||color===0x475746?'fabric':
    color===walnut||color===oak||color===dark?'grain':
    section.startsWith('Main Stacks ')&&h>=.32&&h<.39&&bindings.includes(color)?'spines':
    Math.max(w,h,d)<.5||color===iron||color===brass?'':color===stone&&h<=.24?'tile':
    (color===cream||color===stone)&&Math.max(w,h,d)>=1.4?'ashlar':'matte'
  // Raised north eave at 12.12, landing ~= -5.1.
  // Compress only the high vault and clerestory above the bookshelves.
  // Transform the complete vertical basis, including rotated coffer tiles.
  if(section==='North Reading Room'||section==='vault'){
   const e=m.matrix.elements,halfY=(Math.abs(e[1])+Math.abs(e[5])+Math.abs(e[9]))*.5
   const fit=h=>h<=9?h:9+(h-9)*.70
   const bottom=fit(y-halfY),top=fit(y+halfY),scale=halfY?(top-bottom)/(2*halfY):1
   e[13]=(bottom+top)*.5
   for(const i of [1,5,9])e[i]*=scale
  }
  // Separate the buried collection floors from the circulation wing.
  // The stair, light well, lift doors and landing remain in view.
  const stacks=section.startsWith('Main Stacks ')
  const key=(stacks?'stacks/':below()?'below/':'')+g.uuid+':'+(strip?'stack-strip':readingLamp?'reading-lamp':pane?'glass':glow?'lit':kind||'solid')
  if(!batches.has(key))batches.set(key,{g,mat:material(kind,pane,glow),items:[],books:[],stacks,buriedBatch:below(),strip,readingLamp,glow,pane})
  const b=batches.get(key)
  // Keep shelf solids in the base draw. Individual bindings occupy a
  // suffix of the same instance buffer, with their picking IDs alongside.
  const list=book?b.books:b.items
  // Keep the fitted transform, including vault corrections, without a
  // Matrix4 object per piece. Copy it straight into the instance buffer.
  const matrix=m.matrix.toArray()
  list.push([matrix,color,id])
  return matrix
 }
 function wall(x,y,z,w,h,d,c=cream){
  // The top of the Morrison walnut wall used to share the Reference
  // Hall tile plane. End the visible wall inside the slab, retaining
  // the original collision and floor support through the entire joint.
  const visible=h>.2&&plans.some(p=>Math.abs(p.y-y-h)<.0001)?h-.12:h
  box(x,y+visible/2,z,w,visible,d,c)
  blocks.push([x,y,z,w,h,d])
 }
 // Record level slabs as they are built. A room outline may span a stair void.
 const readerDecks=[],cameraDecks=[]
 function slab(x,y,z,w,d,c=stone){
  // The split stair has 5 mm of overlap between successive risers.
  // Its last tread instead abuts the landing at exactly x = ±10.
  const tread=y===6&&z===30&&w<1&&d===3.98
  box(x,y-.1,z,tread?w-.005:w,.2,d,c)
  cameraDecks.push({buried:below(),x,y:y-.2,z,w:w/2+.18/width,d:d/2+.18})
  if(plans.some(p=>p.y===y)&&w>1&&d>1)readerDecks.push([x,y,z,w,d])
 }
 const both=[-1,1],seats=[]
 function seat(x,y,z,angle,w,h){
  seats.push({x,y,z:z+inset,yaw:angle,width:w,height:h})
 }
 function shelf(x,y,z,w,h,d,c){
  box(x,y+h/2,z,w,h,d,c)
  blocks.push([x,y,z,w,h+.1,d,true])
 }

 for(const s of both){
  box(s*2.18,3,24,.32,5.9,.54,stone)
  box(s*1.52,2.08,26,.09,.09,4.48,dark,cube,-.464)
  for(let i=0;i<12;i++)box(s*1.52,.56+i/6,24.16+i/3,.076,1.05,.08,brass,round)
  box(s*5,7,25.76,9.8,1.95,.22,stone)
  box(s*5,8,25.65,9.8,.12,.28,brass)
 }

 // World glazing coordinates include the reveal between the survey and lining.
 // Cut only occupied panes. Leave the surrounding facade and piers intact.
 const dims=new T.Vector4(inset,0,0,0)
 // The bronze perimeter in campusFronts uses an outward offset.
 const sash=-.13
 const windows=glazing(root,`
   // Clear landscape within the permanent stair lining while looking
   // through the glass. Keep contacts, floor selection and rooms separate.
   vec2 well=p.xz-vec2(${shaft[0]},dims.x+(${shaft[1]}));
   if(p.y>-${(3*rise).toFixed(3)} && p.y<4. &&
      (length(well*vec2(${doeScale},1.))<3.98 ||
       (p.y<0. && length(well)<5.48)))discard;
   if(dims.w>.5){
     // The original survey can have a lower roof than a newer room
     // when the Dev client loads the room independently. Remove only
     // exterior fragments inside the two upper ceiling volumes.
     if(p.y>11.8 && abs(p.x)<34.03 && p.z>dims.x && p.z<dims.x+18. &&
        p.y<9.3+.70*sqrt(max(0.,135.73-pow(abs(p.z-dims.x-9.),2.))))discard;
     if(p.x>17.65 && p.x<31.34 && p.z>26.+dims.x && p.z<64.25+dims.x &&
        p.y>10. && p.y<15.67)discard;
     float x=abs(p.x), z=p.z-dims.x;
     if(dims.y>.5 && p.y>-.1 && p.y<3.84 &&
       ((p.x>29.95 && p.x<51.1 && z>5.7 && z<11.7) ||
        (p.x>51. && p.x<71. && z>-.04 && z<13. &&
         (p.x>${stairRecess.x} || z>${stairRecess.z})) ||
        (p.x>52.68 && p.x<64.69 && z>-20.37 && z< -8.36) ||
        (abs(p.x-${shaft[0]})<2. && z> -8.38 && z<.04)))discard;
     if(dims.y>.5 && p.y<0. && p.y>-16. &&
        ((p.x>34. && p.x<78. && z>-30. && z<12.)||
        (p.x>-36. && p.x<=34. && z>-28. && z< -4.)))discard;
      if(dims.z>.5 && p.x< -35.96 && p.x> -75.4 &&
         ((p.x>= -43.5 && abs(z+16.)<1.4)||
          (p.x>= -43.5 && p.x<= -40.5 && z>= -23.89 && z<= -17.39)||
          (p.x>= -46. && p.x< -43.5 && z>= -23.89 && z<= -23.88+(p.x+46.)*.992)||
          (p.x<= -40.5 && abs(z+25.28)<1.4))){
        float passage=-10.4-2.4495*clamp((-p.x-46.)/25.,0.,1.);
        if(p.y>passage-.05 && p.y<passage+2.85)discard;
      }
      float bay=floor(x/5.);
     if(p.z>-.72 && z<.24 && p.y>9. && p.y<13.9 &&
       (x<4.275 || (bay>=1. && bay<=5. && abs(x-5.*bay-2.5)<1.78)))discard;
     float t=abs(z-9.);
     if(x>33.65 && x<39. && t<3.97 && p.y>9.01 &&
       p.y<9.+.70*(6.+sqrt(max(0.,16.-t*t))))discard;
     if(p.x>30.99 && p.x<35. && z>28.06 && z<63.34 &&
       abs(mod(z-28.06,2.94)-1.47)<1.21 && p.y>9.1 && p.y<14.5)discard;
     if(p.z>-.75 && p.z<.96 && x<1.22 && p.y>2.92 && p.y<4.84)discard;
     if(p.z>-.77 && z<.86 && (
       ${gladeBays.map(b=>`(abs(p.x-(${b.x.toFixed(3)}))<${(b.width/2).toFixed(3)} && p.y>${b.sill} && p.y<${b.head})`).join(' || ')}
     ))discard;
   }
 `,dims)
 windows.limit([-39,-17,-31],[79,18,66])
 windows.limit([-76,-13,-26],[-35,-7,-13])
 yield;
 prepareWindows?.(windows)
 yield;
 const [,innerZ,span]=innerDoor
 windows.pane('vestibule',0,2.92,4.36,innerZ+inset,span)
 windows.pane('glade-center',0,9,13.9,sash,8.55)
 for(const s of both){
  for(let j=0;j<5;j++)windows.pane('glade-'+s+'-'+j,s*(7.5+5*j),9,13.9,sash,3.56)
  windows.surface('arch-'+s,40,1,(u,v)=>{
   const t=8*u-4
   return [s*34,9+v*.70*(6+Math.sqrt(Math.max(0,16-t*t))),9+t+inset,0xa6d4e3]
  },false)
 }
 for(let i=0;i<12;i++)windows.pane('heyns-'+i,31.18,9.1,14.5,29.53+i*2.94+inset,2.43,true)
 windows.frame.box('#78502f',0,2.91,innerZ+inset,span+.06,.09,.15)
 yield;
 zone('Glade vestibule')
 // The permanent exterior carries the centre strip to this exact seam.
 const jamb=1.2/width
 for(const side of both)slab(side*(4+jamb)/2,0,-inset/2,4-jamb,inset)
 readerDecks.push([0,0,-inset/2,jamb*2,inset])
 cameraDecks.push({buried:false,x:0,y:-.2,z:-inset/2,w:jamb+.18/width,d:inset/2+.18})
 for(const s of both){
  wall(s*4,0,-inset/2,.35,6,inset)
  wall(s*2.625,0,-.55,2.75,6,.32)
  wall(s*(2+span/4),0,innerZ,4-span/2,5.8,.25)
  for(const x of [1.44,3.6])box(s*x,1.5,-.34,.12,3,.13,brass)
 }
 wall(0,2.76,-.55,2.5,.16,.32)
 wall(0,4.84,-.55,2.5,1.16,.32)
 windows.pane('entrance-transom',0,2.92,4.84,sash,2.44)
 for(const x of [-.61,0,.61])box(x,3.88,sash-inset,.07,1.92,.05,iron)
 box(0,3.88,sash-inset,2.44,.075,.05,iron)
 slab(0,6,-inset/2,8,inset)
 box(0,4.22,23.8,4.7,.32,.54,stone)
 box(0,5.2,23.8,.78,.36,.78,light,ball)
 slab(0,0,10,8,20);slab(0,0,22,58,4)
 // The inner transom stays open below the glazing.
 box(0,5.08,innerZ,span+.04,1.44,.3,cream)
 wall(3,0,11,1.55,1,3.8,dark);box(3,1.04,11,1.7,.1,4,oak)
 for(let i=0;i<5;i++){
  box(0,5.4,2+i*4.4,1,.42,1,light,ball)
  for(const s of both)if(i!==1)box(3.76*s,2.8,2+i*4.35,.42,5.6,.7,stone)
 }
 // UC Berkeley Law, Guide to Peaceful Campus Spots p. 2. First right off
 // Memorial Glade. Room bounds and furnishing positions are inferred.
 yield;
 zone('Morrison doorway')
 wall(4,0,3,.34,6,6)
 wall(4,0,14.5,.34,6,11)
 wall(4,3.35,7.5,.34,2.65,3)
 wall(-4,0,3,.34,6,6)
 wall(-4,0,14.5,.34,6,11)
 wall(-4,3.35,7.5,.34,2.65,3)
 const [mx,mz,,opening]=studyDoors[0]
 for(const s of both){
  const z=mz+s*(opening+.23)/2
  wall(mx,0,z,.54,3.36,.23,walnut)
  box(mx+.3,1.66,z,.06,3.32,.07,brass)
 }
 box(-4,3.43,7.5,.64,.22,3.55,walnut)
 for(const side of both){
  for(const [z,d] of [[3,6],[14.5,11]]){
   box(side*3.79,.68,z,.11,1.36,d,walnut)
   for(const y of [.11,1.35,5.56])box(side*3.69,y,z,.19,.13,d,y===5.56?stone:brass)
  }
 }
 // Recessed bronze nameplates face the approach and the corridor.
 const signs=[],plaqueMaps=new Map()
 // Identical lettering uses the same pixels at every physical sign size.
 function plaqueMap(text){
  if(plaqueMaps.has(text))return plaqueMaps.get(text)
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=120
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#2e2520';ctx.fillRect(0,0,768,120)
  ctx.strokeStyle='#b18c52';ctx.lineWidth=5;ctx.strokeRect(6,6,756,108)
  ctx.fillStyle='#ffe5ac';ctx.font='bold 56px Georgia,serif';ctx.textAlign='center'
  ctx.fillText(text,384,80,726)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  plaqueMaps.set(text,map)
  return map
 }
 function plaque(text,x,y,z,angle,w){
  const map=plaqueMap(text)
  const sign=new T.Mesh(new T.PlaneGeometry(w,w/6.4),new T.MeshBasicMaterial({map}))
  sign.position.set(x,y,z+inset);sign.rotation.y=angle
  Object.assign(sign.userData,{detailTier:1,estimated:true,glass:false,lightSource:false})
  root.add(sign);signs.push(sign)
 }
 for(const [x,z] of studyDoors){
  yield;
  const side=Math.sign(x)
  plaque(side<0?'MORRISON LIBRARY':'190   STUDY SPACE',x-side*.185,3.86,z,-side*Math.PI/2,3.2)
  plaque(side<0?'← GLADE   •   BROWN GALLERY →':'← BROWN GALLERY   •   GLADE →',
   x+side*.185,3.86,z,side*Math.PI/2,3.2)
 }

 // https://www.lib.berkeley.edu/sites/default/files/doe-floorplan-allfloors.pdf
 // Room 190 faces Morrison. Furniture and finishes are inferred.
 yield;
 zone('190 study space')
 slab(17,0,10,26,19,0xb99571)
 slab(17,5.8,10,26,19,cream)
 wall(30,0,3.75,.28,6,6.5)
 wall(30,0,14.75,.28,6,9.5)
 wall(30,3.5,8.5,.28,2.5,3)
 wall(17,0,19.5,26,6,.3)
 // Cut the lining, glass and exterior from the very same floor-one bays.
 // Window heads leave room for the upstairs slab. Shelves stay between bays.
 function gladeWall(side){
  const timber=side<0?walnut:cream
  // The glass and bars share one plane just inside the measured facade.
  const paneZ=sash-inset,lining=paneZ+.54
  slab(side*17,0,(lining+.5)/2,26,.5-lining,0xb99571)
  slab(side*17,5.8,(lining+.5)/2,26,.5-lining,cream)
  wall(side*30,0,(lining+.5)/2,.28,5.8,.5-lining,timber)
  let end=4
  for(const {id,x,width:w,sill,head,side:s} of gladeBays){
   if(s!==side)continue
   const left=Math.abs(x)-w/2
   wall(side*(end+left)/2,0,lining,left-end,5.8,.32,timber)
   wall(x,0,lining,w,sill,.32,walnut)
   wall(x,head,lining,w,5.8-head,.32,timber)
   blocks.push([x,sill,paneZ,w,head-sill,.045])
   end=left+w
   windows.pane(id,x,sill,head,paneZ+inset,w)
   const h=head-sill,mid=(head+sill)/2
   for(const t of both){
    // The bronze perimeter is already on the facade. Return the wall
    // to that edge without a second sash visible at oblique angles.
    box(x+t*(w/2+.035),mid,paneZ+.29,.07,h,.61,timber)
    box(x,mid+t*(h/2+.035),paneZ+.29,w,.07,.61,stone)
    box(x+t*w/4,mid,paneZ,.036,h,.036,iron)
   }
   box(x,mid,paneZ,.062,h,.045,iron)
   box(x,mid,paneZ,w+.04,.064,.045,iron)
   box(x,sill,lining+.27,w+.54,.14,.6,oak)
   if(side<0){
    for(const t of both){
     for(let j=0;j<5;j++)box(x+t*(1.52+j*.088),2.74,lining+.43+.052*(j%2),.105,4.4,.18,j%2?claret:velvet)
     box(x+t*1.71,1.81,lining+.46,.52,.12,.26,giltTrim)
    }
    box(x,4.99,lining+.45,4.11,.09,.09,giltTrim)
    for(let j=0;j<3;j++)box(x,.19+j*.28,lining+.32,w,.045,.52,oak)
    for(let j=-6;j<=6;j++)spine(x+j*.19,.56,lining+.43,.122,.59,.23,bindings[(j+6)%6])
   }
  }
  wall(side*(end+30)/2,0,lining,30-end,5.8,.32,timber)
 }
 const giltTrim=0xc59960
 gladeWall(1)

 for(let i=0;i<5;i++){
  const x=7.5+i*5

  for(const z of [4,11,16]){
   box(x,5.57,z,2.25,.12,.4,light)
   box(x,.79,z,3.28,.09,1.28,oak)
   blocks.push([x,0,z,3.28,.9,1.28])
   for(const s of both)for(const t of both){
    box(x+1.45*s,.38,z+.47*t,.09,.76,.09,iron)
    seat(x+.85*s,0,z+.91*t,t>0?Math.PI:0,.53,.51)
    box(x+.85*s,.45,z+.91*t,.53,.12,.52,0x475746)
    box(x+.85*s,.22,z+.91*t,.15,.44,.15,iron)
    box(x+.85*s,.69,z+1.17*t,.53,.55,.09,0x475746)
   }
   box(x+.69,.85,z,.46,.022,.34,linen)
  }
 }
 yield;
 zone('gallery directions')
 plaque('↑  REFERENCE HALL   •   HEYNS  ←',0,4.55,31.95,Math.PI,3.65)
 // Plaques use mounted coordinates. The North Room wall above 9 m
 // compresses vertically with the vault, while Canvas planes do not.
 for(const [x,z,w] of northDoors){
  yield;
  plaque('NORTH READING ROOM',x,10.89,z+.238,0,w===4?3.7:2.5)
  if(x)plaque('REFERENCE HALL',x,10.89,z-.238,Math.PI,2.5)
 }
 plaque('HEYNS   •   MONMOUTH  →',20.79,8.29,22,-Math.PI/2,4.6)
 // The opposite stair returns have no header to carry signs.
 for(const s of both)plaque('REFERENCE HALL',s*12,9.16,18.238,0,3.65)
 yield;
 zone('Morrison lounge')
 slab(-17,0,10,26,19,0xb99571)
 blocks.push([-17,5.7,10,26,.1,19])
 wall(-30,0,10,.28,6,19,walnut)
 wall(-17,0,19.5,26,6,.3,walnut)
 // Line the recessed cases with pilasters, brass rails and a continuous cornice.
 const bindings=[0x533028,0x784837,0x37443a,0xb27943,0x3e3435,0x6a2421]
 gladeWall(-1)
 for(const side of [1]){
  const z=10+side*9.15
  for(let i=0;i<8;i++){
   yield;
   const x=-5.75-3.18*i
   box(x,2.9,z,3.16,5.8,.43,dark)
   if(side===1&&i===3)continue
   // Bookcase lip and the ceiling above it stop a climb at the cornice.
   blocks.push([x,0,z-side*.38,3.16,4.2,.78,true])
   box(x,4.15,z-side*.38,3.16,.1,.78,oak)
   for(let j=0;j<9;j++){
    box(x,.46+j*.46,z-side*.27,3.16,.07,.48,oak)
    for(let k=0;k<17;k++){
     const h=.27+((j*7+k*3+i)%5)*.03
     const u=x-1.4+k*.175
     spine(u,.49+j*.46+h/2,z-side*.39,.157,h,.21,bindings[(i+j*3+k*5)%6])
     if(k%3===0)box(u,.59+j*.46,z-side*.507,.15,.022,.02,linen)
    }
   }
   for(let j=-6;j<=6;j++)box(x+j*.22,4.69,z-side*.49,.054,.7,.07,oak)
   box(x,5.04,z-side*.48,3.18,.08,.14,brass)
  }
  for(let j=0;j<=8;j++){
   const x=-4.18-j*3.18
   box(x,2.9,z-side*.43,.32,5.8,.38,walnut)
   for(const y of [.21,4.22,5.58])box(x,y,z-side*.43,.48,.16,.49,oak)
  }
  wall(-17,0,z-side*.25,25.4,.43,.76,walnut)
  box(-17,5.66,z-side*.34,25.6,.3,.9,oak)
 }
 // Fireplace on the bookcase wall.
 wall(-15.29,0,18.63,3.1,4.26,.95,walnut)
 box(-15.29,1.34,18.05,2.72,2.68,.38,stone)
 box(-15.29,1.04,17.84,1.94,2.08,.06,0x251e1a)
 box(-15.29,2.71,17.96,3.35,.18,.65,oak)
 for(let j=0;j<12;j++)box(-16.14+j*.155,.31,17.76,.04,.62,.06,iron)
 for(let i=0;i<8;i++)for(let j=0;j<6;j++){
  const x=-5.72-i*3.2,z=2.05+j*3.15
  box(x,5.75,z,3.15,.11,3.1,linen)
  box(x,5.68,z,2.83,.065,2.78,cream)
  box(x,5.63,z,.58,.08,.58,brass)
 }
 function chair(x,z,dir,col,w=1.22){
  seat(x,0,z-dir*.1,dir>0?Math.PI:0,w-.38,.59)
  blocks.push([x,0,z,w,1.02,1.16])
  box(x,.24,z,w,.29,1.05,walnut)
  box(x,.48,z,w-.1,.27,1.07,col)
  box(x,.83,z+.46*dir,w,.88,.29,col,cube,dir*.12)
  for(const s of both){
   box(x+s*(w/2-.1),.58,z,.22,.52,1.08,col)
   box(x+s*(w/2-.1),.83,z,.26,1.12,.22,col,round,Math.PI/2)
   for(const d of both)box(x+s*(w/2-.16),.1,z+d*.4,.1,.2,.1,dark)
  }
 }
 for(const x of [-10,-19,-26]){
  box(x,.014,11,6,.026,8,claret)
  for(const s of both){
   box(x+s*2.74,.031,11,.12,.012,7.6,linen)
   box(x,.031,11+s*3.73,5.52,.012,.12,linen)
   for(let k=-5;k<=5;k++)box(x+s*2.48,.032,11+k*.62,.22,.014,.22,0xc39859)
   chair(x+s*1.4,9,-1,s>0?velvet:claret)
   const a=x+s*2.38
   box(a,.11,13,.51,.13,.51,brass,round)
   box(a,1.03,13,.064,2,.064,brass,round)
   box(a,1.84,13,.82,.53,.82,light,bell)
  }
  chair(x,13.24,1,x===-19?0x475746:velvet,2.9)
  wall(x,0,11,2,.48,1,walnut)
  box(x,.49,11,2.2,.09,1.14,oak)
  box(x+.35,.57,11,.44,.07,.31,cream)
  box(x,4.96,10,.075,1.7,.075,brass,round)
  box(x,4.08,10,1.15,.19,1.15,brass,round)
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,u=x+.56*Math.cos(a),v=10+.56*Math.sin(a)
   box(u,4.24,v,.065,.36,.065,brass,round)
   box(u,4.5,v,.16,.28,.16,light,ball)
  }
 }
 // Brown Gallery. Inferred case spacing and original studies inspired by
 // Berkeley's 2026 exhibition The Etruscans Uncovered.
 // https://update.lib.berkeley.edu/2026/02/18/brown-gallery-exhibit-the-etruscans-uncovered-the-phoebe-a-hearst-collection-at-uc-berkeley/
 yield;
 zone('Bernice Layne Brown Gallery')
 const oxide=0xa34c2e,bronze=0x47746a,gilt=0xc69853,ink=0x292829
 const posters=new Map()
 function poster(i){
  if(posters.has(i))return posters.get(i)
  const canvas=document.createElement('canvas')
  canvas.width=640;canvas.height=800
  const c=canvas.getContext('2d'),colors=['#c46343','#537d75','#a98446','#834533']
  c.fillStyle='#212525';c.fillRect(0,0,640,800)
  c.fillStyle=colors[i%4];c.fillRect(28,28,584,556)
  c.save();c.translate(320,302);c.rotate(i%2?-.11:.07)
  c.strokeStyle=c.fillStyle='#f1d29b';c.lineWidth=6
  for(let j=0;j<3;j++){
   c.beginPath();c.arc(0,0,218+j*9,0,Math.PI*2);c.stroke()
  }
  for(let j=0;j<40;j++){
   c.rotate(Math.PI/20);c.fillRect(199,-3,14,6)
  }
  c.fillStyle='#242327'
  if(i%2){
   // A leaping deer and olive branch
   const deer=new Path2D('M-130 -40 Q-35 -8 41 -60 L96 -129 L94 -154 L114 -134 L164 -111 L150 -98 L112 -102 L79 -12 L153 47 L148 96 L130 55 L43 22 L85 101 L33 44 L10 13 L-52 24 L-157 90 L-89 15 L-164 37 L-115 -7 L-155 -65 Z')
   c.fill(deer);c.fillStyle='#ead69a';c.fillRect(115,-124,6,6)
   for(let j=-4;j<=4;j++){c.beginPath();c.ellipse(j*23,132-Math.abs(j)*8,18,7,j%2?.6:-.6,0,7);c.fill()}
  }else{
   c.fill(new Path2D('M-71 -154 L71 -154 L44 -130 L44 -82 C188 -66 108 79 37 127 L68 150 L-68 150 L-37 127 C-108 79 -188 -66 -44 -82 L-44 -130 Z'))
   for(const s of both){
    c.strokeStyle='#242327';c.lineWidth=15;c.beginPath();c.ellipse(s*84,-57,43,58,s*.4,0,7);c.stroke()
   }
   c.fillStyle='#dfab66'
   for(const a of [-41,-28,27,40])c.fillRect(-98,a,196,5)
   for(let j=-3;j<=3;j++){c.beginPath();c.ellipse(j*26,0,8,17,.52,0,7);c.fill()}
  }
  c.restore()
  c.fillStyle='#ffedce';c.textAlign='center';c.font='34px Georgia'
  c.fillText(['Clay and fire','Tomb painting','Bronze vessels','Animals in art'][i%4],320,666)
  c.font='19px Georgia';c.fillText('T H E   E T R U S C A N S   U N C O V E R E D',320,731)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  posters.set(i,map)
  return map
 }
 function study(x,y,z,angle,i){
  const map=poster(i%4)
  const panel=new T.Mesh(new T.PlaneGeometry(1.65,2.06),new T.MeshBasicMaterial({map}))
  panel.position.set(x,y,z+inset);panel.rotation.y=angle
  root.add(panel);signs.push(panel)
 }
 plaque('BERNICE LAYNE BROWN GALLERY',0,4.96,19.68,Math.PI,6.1)
 box(0,4.96,19.8,6.34,1.14,.22,walnut)
 plaque('↑   REFERENCE HALL',0,4.2,23.48,Math.PI,3.95)
 for(const s of both){
  // Side bays step back into the exhibit wall, leaving a continuous aisle.
  slab(s*22,0,25.25,14,2.5)
  // The Heyns boards begin at x=17.7, z=26. Terminate both
  // east tile returns at that seam instead of painting over the wood.
  if(s>0){
   slab(25,6,23,8,6,cream)
   slab(16.35,6,26.25,2.7,.5,cream)
  }else slab(-18,6,26.25,6,.5,cream)
  wall(s*15,0,25.25,.24,5.8,2.5)
  if(s>0)wall(22,0,26.5,14,5.8,.28)
  else {
   for(const x of [-26.2,-17.8])wall(x,0,26.5,5.6,5.8,.28)
   wall(-25.05,6,19.97,8.1,5.95,.22)
   wall(-26.2,6,26.5,5.6,6,.28)
   wall(-20.8,6,26.5,.4,6,.28)
   slab(-25,12,25.75,8,11.5,cream)
  }
  wall(s*29,0,23.25,.3,5.8,6.5)
  for(const z of [20.21,23.77])box(s*14.5,.012,z,29,.023,.08,brass)
  for(const x of [4.35,9.5,14.63,19.6,24.1,28.55]){
   box(s*x,2.89,20.22,.51,5.78,.42,stone)
   for(const y of [.23,5.45])box(s*x,y,20.24,.77,.43,.64,cream)
   box(s*x,5.68,22,.42,.26,4.1,cream)
   box(s*x,5.22,22,.07,.81,.07,brass,round)
   box(s*x,4.81,22,.87,.17,.87,gilt,round)
   box(s*x,4.65,22,.71,.27,.71,light,ball)
  }
  for(const k of [0,1,2,3,4]){
    yield;
   const x=s*[4.97,11.34,17.7,22,26.35][k],rear=k<2?23.84:26.34
   if(s<0&&k===3)continue // public elevator approach
   const id='brown-'+s+'-'+k
   box(x,2.71,rear-.07,3.67,4.33,.13,walnut)
   box(x,2.73,rear-.15,3.5,4.08,.07,ink)
   study(x,3.15,rear-.2,Math.PI,k+(s<0?1:0))
   wall(x,0,rear-.55,3.49,.83,1.01,walnut)
   blocks.push([x,.83,rear-.55,3.49,1.1,1.01])
   for(const y of [.84,1.93]){
    for(const d of [.12,1.06])box(x,y,rear-d,3.52,.057,.064,gilt)
    for(const t of both)box(x+t*1.73,y,rear-.59,.06,.057,.96,gilt)
   }
   for(const t of both){
    box(x+t*1.73,1.38,rear-1.06,.054,1.1,.054,gilt)
    windows.pane(id+'-side-'+t,x+t*1.73,.84,1.93,rear-.59+inset,.94,true)
   }
   windows.pane(id+'-front',x,.84,1.93,rear-1.06+inset,3.46)
   windows.surface(id+'-lid',1,1,(u,v)=>[x+(u-.5)*3.46,1.93,rear-1.06+inset+v*.94,0xaddce2],false)
   box(x,.88,rear-.58,3.4,.05,.86,linen)
   for(const t of [-1,0,1]){
    const X=x+t*1.06,Z=rear-.55,c=[bronze,oxide,ink,gilt][(k+t+1)%4]
    const h=t===0?.52:.33
    box(X,.93,Z,.44,.08,.44,c,round)
    box(X,.98+h*.5,Z,.54,h,.54,c,ball)
    box(X,.98+h,Z,.22,.22,.22,c,round)
    box(X,1.08+h,Z,.28,.046,.28,gilt,round)
    for(const r of [-1,1])box(X,.98+h*.5+r*.054,Z,.539,.025,.539,gilt,round)
    box(X,.97,Z-.32,.38,.021,.15,linen,cube,-.42)
   }
   box(x,4.66,rear-.31,3.45,.085,.31,light)
   study(s*(k*4.7+6.9),2.78,20.16,0,k+(s>0?1:0))
  }
  // Only the east bay has a continuous wall. Fit between the case
  // top (4.875) and wall head (5.8), 1 cm in front of the plaster.
  if(s>0)plaque('THE ETRUSCANS UNCOVERED',22,5.33,26.35,Math.PI,5.6)
  for(const d of [18.3,25.7]){
   seat(s*d,0,20.83,0,2.7,.56)
   wall(s*d,0,20.83,2.7,.44,.68,walnut)
   box(s*d,.49,20.83,2.8,.14,.74,0x475746)
  }
  for(const z of [14,18]){
   const x=s*3.57
   box(x,2.76,z,.16,2.33,1.98,brass)
   study(x-s*.1,2.76,z,-s*Math.PI/2,z===14?1:2)
  }
 }
 yield;
 zone('Brown Gallery and split stair')
 wall(-3.5,0,32.2,35,12,.4)
 for(const side of both){
  box(side*6,2.98,26,7.98,5.96,3.99,stone)
  box(side*12,2.88,25.98,4,5.76,3.96,stone)
  box(side*6,4,27.96,8,.32,.27,brass,cube,0,side*.464)
 }
 for(const s of both){wall(s*2.15,0,26,.26,5.7,4);wall(s*14,0,29,.32,6,6);wall(s*16.5,0,19.97,25,5.8,.28)}
 for(const s of both){
  wall(s*8.3,0,24,13.4,5.8,.25)

  slab(s*12,6,29,4,6)
  wall(s*14,6,29,.24,6,6)
  wall(s*5,6,26,10,6,.24)
 }
 const circulation=buildCirculation(plans,{
  slab,wall,
  covered:(f,r)=>r.kind==='stairs'?r.id!=='doe-split':!r.wallSegments&&!(f.id==='2'&&r.x===-29),
  trim(x,y,z,dx){
   if(!dx)return
   box(x,y+.53,z-1.88,.07,1,.07,brass)
   box(x,y+1,z-1.88,.42,.09,.12,dark,cube,0,Math.sign(dx)*.464)
  }
 })
 slab(0,2,30,4,4)
 slab(0,6,22,42,8);slab(0,12,25,42,14,cream)
 for(const s of both){
  if(s>0)wall(21,6,22,.28,6,8)
  else for(const z of [19.75,25.25])wall(-21,6,z,.28,6,z<22?3.5:1.5)
  if(s<0)wall(-17.5,6,26,7,6,.3)
  else wall(15.85,6,26,3.7,6,.3)
  for(let j=0;j<4;j++){
   const x=s*(3+j*5)
   box(x,11.36,22,1.2,.52,1.2,light,ball)
   box(x,11.84,22,.35,.32,8,stone)
  }
 }
 yield;
 zone('Reference Hall equipment')
 // Sheet 2 inset. Paired scanners, four dark displays and two printers.
 // Profiles, oak counters and hardware finishes are estimated.
 for(const [,kind,x] of referenceBanks){
  const z=21.55
  blocks.push([x,6,z,1.24,kind==='scanner'?1.04:1.48,2.7])
  box(x,6.78,z,1.24,.09,2.7,oak)
  box(x,6.39,z,.16,.78,2.53,walnut)
  for(const side of both){
   const d=z+side*.67
   box(x,6.37,z+side*1.24,1.12,.74,.1,walnut)
   if(kind==='scanner'){
    box(x+.24,6.9,d,.57,.15,.83,iron)
    box(x+.24,7,d,.55,.055,.8,cream)
    box(x+.5,6.94,d,.08,.04,.22,dark)
   }else if(kind==='computer'){
    for(const s of both){
     box(x+s*.13,7.02,d,.08,.39,.09,iron)
     box(x+s*.16,7.26,d,.06,.39,.65,iron)
     box(x+s*.195,7.26,d,.014,.33,.59,0x253236)
     box(x+s*.43,6.847,d,.18,.04,.48,dark)
    }
   }else{
    box(x+.21,7.1,d,.66,.55,.75,cream)
    box(x+.545,7.13,d,.02,.16,.58,iron)
    box(x+.5,7.05,d,.23,.025,.46,linen)
    box(x+.18,7.4,d,.58,.065,.69,stone)
   }
  }
 }
 // Close the gap above the split stairs and the vault spring lines.
 for(const s of both){
  wall(s*12,10.5,26,4,1.5,.24)
  box(0,14.14,9+s*8.85,68,.6,.44,cream)
 }
 // Second floor east wing. Door and furnishings are inferred from the
 // library's directions and https://life.berkeley.edu/library-crawl/
 // Keep the center aisle facing the existing Monmouth artwork at (-116.8,3.4).
 yield;
 zone('Heyns Reading Room')
 const east=24.5
 slab(east,6,45.1,13.6,38.2,0xb99571)
 slab(east,15.6,45.1,13.6,38.2,walnut)
 wall(17.7,6,45.1,.28,9.6,38.2)
 blocks.push([31.3,6,45.1,.28,9.6,38.2])
 wall(31.3,6,45.1,.28,3.1,38.2)
 wall(31.3,14.5,45.1,.28,1.1,38.2)
 for(const z of [27,63.77])wall(31.3,9.1,z,.28,5.4,z<30?2.12:.86)
 wall(east,6,64.2,13.6,9.6,.28)
 wall(25.9,6,26,10.8,9.6,.28)
 const [hx,hz,hw]=heynsDoor
 wall(hx,9.45,hz,2.8,6.15,.28,walnut)
 plaque('HEYNS READING ROOM',hx,9.98,hz-.155,Math.PI,3.1)
 for(const s of both)wall(hx+s*(hw/2+.09),6,hz,.18,3.46,.43,walnut)
 for(const side of both){
  const x=east+side*6.35
  shelf(x,6,45.7,.83,2.65,35.4,dark)
  box(x,8.69,45.7,.89,.14,35.4,oak)
  for(let i=0;i<12;i++){
   yield;
   const z=29.53+i*2.94
   box(x,7.34,z-1.47,.84,2.68,.13,oak)
   for(let j=0;j<5;j++){
    box(x,6.18+.48*j,z,.83,.06,2.9,oak)
    for(let k=0;k<14;k++){
     const h=.28+.032*((i*7+j+k)%5)
     spine(x-side*.39,6.21+.48*j+h/2,z-1.29+.198*k,.16,h,.17,bindings[(i+2*j+k)%6],true)
    }
   }
   if(side>0){
    // Carry the stone lining between the glass and the surveyed east
    // facade. The window head hides the underside of the exterior cornice.
    for(const s of both){
     box(31.79,11.8+s*2.72,z,1.35,.12,2.54,stone)
     box(31.79,11.8,z+s*1.24,1.35,5.44,.08,stone)
    }
    box(31.07,14.54,z,.24,.16,2.81,walnut)
    box(31.07,9.08,z,.36,.16,2.81,walnut)
    for(const s of both)box(31.3,11.8,z+s*1.345,.28,5.4,.26,cream)
    for(const t of [-1,0,1]){
     box(x+.07,11.8,z+t*.72,.14,5.5,.055,iron)
     box(x+.07,11.8+t*1.41,z,.14,.055,2.47,iron)
    }
   }
   box(x,14.98,z,.91,.42,2.96,walnut)
  }
  for(let i=0;i<5;i++){
   const z=33+i*5.7,u=east+side*3.54
   blocks.push([u,6,z,2.6,1,2.6])
   box(u,6.4,z,.34,.8,.34,walnut,round)
   box(u,6.81,z,2.14,.12,2.14,oak,round)
   box(u,7.13,z,.07,.57,.07,brass,round)
   box(u,7.45,z,.52,.25,.52,light,bell)
   for(const t of both){
    seat(u,6,z+t*1.27,t>0?Math.PI:0,.56,.52)
    box(u,6.26,z+t*1.27,.56,.52,.54,walnut)
    box(u,6.87,z+t*1.51,.57,.8,.1,oak)
   }
   box(u,14.1,z,.052,2.6,.052,brass,round)
   box(u,12.78,z,.91,.33,.91,brass,bell)
   box(u,12.64,z,.65,.18,.65,light,ball)
  }
 }
 for(let i=0;i<13;i++){
  const z=27.5+i*2.91
  box(east,15.27,z,13.6,.32,.23,dark)
  for(let j=-2;j<=2;j++)box(east+j*2.6,15.25,z+1.24,2.36,.34,2.11,oak)
 }
 shelf(east,6,63.38,13.2,2.65,.82,walnut)
 box(east,8.7,63.38,13.2,.16,1.06,oak)
 // Glade reveals follow the upper lining rather than cutting off at
 // the glass. Dimensions here are already in fitted room metres.
 yield;
 zone('Glade window reveals')
 // Span from the exterior bronze sash into the room jamb at z=0.
 const front=sash-inset-.05,back=.07,mid=(front+back)/2,depth=back-front
 for(let i=-5;i<=5;i++){
  const x=i===0?0:Math.sign(i)*(Math.abs(i)*5+2.5),w=i===0?8.52:3.54
  for(const s of both){
   box(x,11.45+s*2.46,mid,w,.13,depth,stone)
   box(x+s*w/2,11.45,mid,.09,4.93,depth,cream)
  }
 }
 yield;
 zone('North Reading Room')
 slab(0,6,9,68,18,0xb99571)
 let west=-34
 for(const [x,z,w] of northDoors){
  yield;
  const edge=x-w/2
  wall((west+edge)/2,6,z,edge-west,10,.45)
  west=x+w/2
  // Keep the entire trim on the solid side of each jamb.
  for(const s of both)box(x+s*(w/2+.2),8.65,z-.35,.4,5.3,.49,stone)
  box(x,11.1,z-.36,w+1,.42,.64,stone)
  wall(x,11,z,w,5,.45)
 }
 wall((west+34)/2,6,18,34-west,10,.45)
 wall(0,6,0,68,3,.42)
 for(let i=-6;i<=6;i++){
  if(!i)continue
  const cx=i*5
  wall(cx,9,0,1.46,7,.68)
  box(cx,12.5,-.63,.94,7,.94,cream,round)
  for(const y of [9,15.7])box(cx,y,-.63,1.26,.48,1.26,stone,round)
  for(const z of [.38,17.71]){
   box(cx,12.4,z,.64,6.3,.08,brass)
   box(cx,12.4,z,.53,6.11,.1,cream)
   for(const y of [9.68,15.15])box(cx,y,z+(z<1?.09:-.09),.4,.4,.06,brass,ball)
  }
 }
 for(const s of both){
  wall(32.85*s,9,0,2.3,7,.5)
  for(let i=0;i<5;i++){
   const x=s*(7.5+5*i)

   for(const j of [-1,1])box(x+j*.59,12.5,sash-inset,.067,7,.05,iron)
   for(const y of [11.3,13.64])box(x,y,sash-inset,3.6,.08,.05,iron)
  }
  box(1.7*s,12.5,0,.35,7,.6,cream,round)
  // Both end arches: campusFronts places the outer stone arch at
  // 34.52 + .38 metres. Only the room has horizontal scale applied.
  // Join the inner arch to the inside of that trim, including the sill.
  const outside=(34.52+.38-.18)/width
  const reach=outside-34, center=s*(34+reach/2)
  box(center,8.92,9,reach,.14,8.12,stone)
  for(const side of both)box(center,12,9+side*4.04,reach,6.04,.12,cream)
  wall(s*34,6,9,.5,3,18)
  for(const z of [2.5,15.5])wall(s*34,9,z,.5,7,5)
  for(const z of [2.5,15.5]){
   box(s*34,18.5,z,.52,5,5.02,cream)
   for(const dz of [-1.72,1.72])box(s*33.66,12.45,z+dz,.19,6,.16,brass)
   for(const y of [9.48,15.42])box(s*33.66,y,z,.19,.16,3.55,brass)
  }
  for(let i=0;i<40;i++){
   const z=-3.9+i*.2,top=15+Math.sqrt(16-z*z)

   box(s*34,(top+21)/2,z+9,.43,21-top,.205,cream)
   box(center,top+.12,z+9,reach,.26,.205,cream)
  }
  for(let j=-2;j<=2;j++)box(34*s,13.7,9+j*1.5,.23,9.4,.074,iron)
  for(let j=1;j<=4;j++)box(34*s,9+j*1.6,9,.25,.08,8,iron)
  blocks.push([34*s,6,9,.45,10,18])
 }

 for(let j=-2;j<=2;j++)box(j*1.42,12.5,sash-inset,.08,7,.05,iron)
 for(const y of [11.3,13.64])box(0,y,sash-inset,8.6,.08,.05,iron)
 blocks.push([0,6,0,68,10,.4])
 for(const z of [0,18])for(let i=0;i<4;i++)box(0,15.55+i*.16,z,68,.15,.66+i*.18,i%2?brass:dark)
 // Painted clock surround facing the long desks
 for(let i=0;i<23;i++){
  const a=Math.PI*i/22
  box(1.88*Math.cos(a),11.25+1.88*Math.sin(a),17.6,.21,.31,.42,0x827563,cube,0,a)
 }
 box(0,12.15,17.54,1.36,.21,1.36,brass,round,Math.PI/2)
 box(0,12.15,17.4,1.15,.12,1.15,cream,round,Math.PI/2)
 box(.18,12.24,17.3,.51,.045,.05,iron,cube,0,.48);box(-.09,12.31,17.3,.06,.45,.05,iron,cube,0,.58)

 yield;
 zone('vault')
 // Three shallow segmental vaults. Tile tangent follows dz/dy.
 for(let k=-10;k<=10;k++){
    yield;
  const a=k*.085, y=9+11.65*Math.cos(a),z=9+11.65*Math.sin(a)
  const tile=(x,r,w,h,d,c)=>box(x,y+r*Math.cos(a),z+r*Math.sin(a),w,h,d,c,cube,a)
  for(const center of [-22,0,22]){
   for(let j=-10;j<=10;j++){
    const x=center+j, lantern=Math.abs(k)<=2&&Math.abs(j)<=4
    tile(x,0,1.01,.18,1.02,cream)
    tile(x,-.1,.82,.06,.82,lantern?brass:0xad9574)
    tile(x,-.14,.75,.035,.75,lantern?light:cream)
    if(!lantern){
     tile(x,-.18,.26,.05,.26,brass)
     tile(x,-.21,.13,.04,.13,dark)
    }
   }
  }
  for(const x of [-33.3,-11,11,33.3])tile(x,-.06,1.61,.63,1.04,cream)
 }
 yield;
 zone('reference shelves')
 const spines=[0x883c30,0x2d5348,0x3c5266,0x815c39,0xb29158,0x542b26]
 for(const s of both){
  shelf(s*33.52,6,9,.78,2.7,17.6,dark)
  for(let j=0;j<6;j++){
   yield;
   box(s*33.45,6.1+j*.43,9,.74,.052,17.6,oak)
   for(let n=0;n<102;n++)spine(s*33.18,6.3+j*.43,.41+n*.17,.15,.32,.153,spines[(n*7+j*j)%6],true)
  }
 }
 for(const z of [.57,17.45])for(let i=-16;i<=16;i++){
  if(z>9&&(Math.abs(i)<=1||Math.abs(i)===9))continue
  yield;
  const x=i*2,dir=z<9?1:-1
  shelf(x,6,z,2,2.62,.72,dark)
  box(x,8.66,z,2,.12,.87,brass)
  for(let j=0;j<6;j++){
   box(x,6.09+j*.416,z,2,.056,.72,oak)
   for(let b=0;b<12;b++){
    const h=.28+.035*((j+b)%3)
    spine(x-.866+b*.157,6.12+j*.416+h/2,z+dir*.335,.14,h,.094,spines[Math.abs(i*7+b*5+j*j)%6])
   }
  }
 }
 for(const s of both)for(let j=-7;j<=7;j++){
  const x=j*4,z=9+s*3.8
  yield;
  zone('desks/'+s+'/'+j)
  // Leave sightlines and a cross aisle below each entrance.
  if(!j)continue
  blocks.push([x,6,z,2.65,1.15,5.65])
  // Berkeley Life, Library Crawl (10 Oct 2024), North Room foreground.
  // Stepped edge, framed legs and open-backed chairs. Keep the top at 6.855.
  box(x,6.82,z,1.57,.07,5.55,honey)
  box(x,6.765,z,1.52,.04,5.5,walnut)
  box(x,6.73,z,1.555,.03,5.53,oak)
  box(x,6.685,z,1.46,.06,5.43,oak)
  for(const t of both){
   for(const u of both){
    box(x+u*.56,6.388,z+t*2.43,.17,.444,.17,oak)
    box(x+u*.56,6.6325,z+t*2.43,.205,.045,.205,walnut)
    box(x+u*.56,6.09,z+t*2.43,.23,.18,.23,dark)
   }
   for(let n=-2;n<=2;n++){
    const X=x+t*1.04,Z=z+n
    seat(X,6,Z,-t*Math.PI/2,.52,.51)
    box(X,6.47,Z,.49,.077,.52,oak)
    for(const v of both){
     box(X-t*.19,6.216,Z+v*.2,.051,.432,.051,oak)
     box(X+t*.19,6.216,Z+v*.2,.056,.432,.051,oak)
     box(X,6.18,Z+v*.2,.34,.035,.03,walnut)
     box(X+t*.22,6.698,Z+v*.2,.047,.395,.052,oak,cube,0,-t*.15)
    }
    box(X+t*.22,6.698,Z,.044,.395,.14,honey,cube,0,-t*.15)
    box(X+t*.25,6.94,Z,.076,.112,.55,honey)
   }
  }
  for(const d of [-1.74,0,1.74]){
   // Paired reading lamps in Berkeley Life's North Room photo. The
   // source is the disc below each shade, never the warm brass itself.
   const fixture='cal-doe-main/north/desk/'+s+'/'+j+'/'+d+'/'
   const partColor=(name,tint,emitter=false)=>({componentId:fixture+name,tint,emitter})
   box(x,6.91,z+d,.28,.11,.28,partColor('foot',iron),round)
   box(x,7.2,z+d,.052,.58,.052,partColor('stem',brass),round)
   box(x,7.46,z+d,.62,.046,.052,partColor('arm',brass))
   box(x,7.52,z+d,.09,.14,.09,partColor('cap',brass),ball)
   box(x,6.991,z+d,.104,.052,.104,partColor('socket',brass),round)
   box(x,7.407,z+d,.089,.062,.089,partColor('neck',brass),round)
   for(const t of both){
    box(x+t*.275,7.49,z+d,.086,.088,.086,partColor('finial/'+t,brass),ball)
    box(x+t*.275,7.35,z+d,.26,.21,.26,partColor('shade/'+t,brass),bell)
    box(x+t*.275,7.249,z+d,.272,.013,.272,partColor('rim/'+t,brass),round)
    box(x+t*.275,7.232,z+d,.235,.031,.235,partColor('diffuser/'+t,light.tint,true),round)
   }
  }
  // Jami Smith / UC Berkeley Library, North Room, published 28 Mar 2022.
  // Alternate occupied work surfaces, clear of lamp feet and the seat line.
  const side=(j<0?-s:s)
  if(j%2){
   const X=x+side*.46,Z=z+(j%4===1?-1:1)
   box(X,6.86,Z,.33,.01,.474,j<0?0x475746:claret)
   for(const t of both){
    box(X,6.879,Z+t*.115,.318,.028,.226,0xe3cd9f)
    box(X,6.9,Z+t*.115,.319,.006,.225,0xfff2d8,cube,-t*.09)
   }
  }
  if(j%3===0){
   const X=x-side*.51,Z=z-1
   box(X,6.869,Z,.32,.028,.4,iron)
   box(X-side*.042,6.884,Z,.147,.004,.34,0x222326)
   box(X+side*.083,6.884,Z,.077,.004,.12,0x696866)
   box(X-side*.184,7.017,Z,.021,.28,.4,iron,cube,0,side*.2)
   box(X-side*.172,7.015,Z,.005,.249,.37,0x526270,cube,0,side*.2)
  }
 }
 yield;
 // Gardner C to Moffitt F3. See the reciprocal library sheets in libraryPlans.
 // Anchored at the eastern end of Moffitt's one-metre reveal. Distances and
 // switchback are inferred. A 24 m continuous run drops 2.4495 m to F3.
 const seamX=-75.36637,seamZ=-25.28,cFloor=-2*rise,low=-17.9135-floor
 const [seamA,seamB]=site(-seamZ-inset,seamX*width)
 const linkFit=Math.hypot(seamA+233.79575936,seamB+55.00389941)<.04&&Math.abs(floor+5.064)<.04
 let linkCap,linkOpen=false
 const bendLength=Math.hypot(2.5*width,2.48)
 const gradeX=x=>cFloor+(low-cFloor)*Math.max(0,Math.min(1,(-x-46)/25))
 function westLink(y){
  const linkZone='Main Stacks C'
  zone(linkZone+' west link')
  linkCap=new T.Mesh(new T.BoxGeometry(.10,2.85,2.80),new T.MeshStandardMaterial({color:0x406360,roughness:.54}))
  linkCap.position.set(-36,y+1.425,-16+inset)
  linkCap.userData={glass:false,lightSource:false,estimated:true}
  root.add(linkCap)
  // Floors and soffits butt together. Sloped pieces use the same endpoints
  // as the collision sampler. The short return is flat at C height.
  function run(x,z,w,d,h){
   slab(x,h,z,w,d)
   slab(x,h+3.05,z,w,d,cream)
  }
  run(-39.75,-16,7.5,2.8,y)
  run(-42,-19.4,3,4,y)
  run(-43.25,-24.04,5.5,5.28,y)
  const angle=Math.atan2(y-low,25),length=Math.hypot(25,y-low)
  // Shear the two spans instead of rotating their square ends into
  // the landings. Matrix column zero is the local X axis of a unit cube.
  for(const [h,tone] of [[-.1,stone],[2.95,cream]]){
   const span=box(-58.5,(y+low)/2+h,seamZ,25,.2,2.8,tone)
   span[1]=y-low
  }
  // Narrow expansion joint accommodates the one-degree difference between
  // the two surveyed axes. No duplicate same-height floor spans the join.
  run((seamX+.07-71)/2,seamZ,-71-seamX-.07,2.8,low)
  for(const h of [-.05,2.91])box(seamX,low+h,seamZ,.18,.116,2.8,iron)
  const edge=(a,b,z)=>wall((a+b)/2,gradeX(a),z,b-a,2.98+gradeX(b)-gradeX(a),.16)
  edge(-43.58,-36,-14.52)
  edge(-40.5,-36,-17.48)
  wall(-43.58,y,-18,.16,2.98,6.8)
  // Give an early turn a chamfered shoulder instead of a square hook.
  // A matched swept contact follows the oblique face, including X scale.
  const bend=box(-44.75,y+1.49,-22.64,1,2.98,1,cream)
  bend[0]=2.50; bend[2]=2.48
  bend[8]=-.16*2.48/(bendLength*width);bend[10]=.16*2.5*width/bendLength
  wall(-40.42,y,-22.04,.16,2.98,9.28)
  for(const z of [seamZ-1.48,seamZ+1.48]){
   edge(seamX,-71,z)
   for(let j=0;j<10;j++)edge(-71+2.5*j,-68.5+2.5*j,z)
   if(z<seamZ)edge(-46,-40.5,z)
   const side=Math.sign(z-seamZ)
   box(-58.5,(y+low)/2+.94,z-side*.16,length,.078,.084,oak,cube,0,angle)
   for(let i=0;i<=10;i++){
    const x=-71+2.5*i
    box(x,gradeX(x)+.94,z-side*.07,.06,.06,.13,brass)
   }
  }
  const strip={strip:true,emitter:true,tint:0xfff4da}
  for(const x of [-73.2,-68,-63,-58,-53,-48,-43])
   box(x,gradeX(x)+2.78,seamZ,.23,.095,1.86,strip)
  for(const [x,z] of [[-38,-16],[-42,-16],[-42,-20.5]])
   box(x,y+2.78,z,1.56,.095,.23,strip)
  zone(linkZone+' after link')
 }
 function inLink(x,z){
  return linkOpen&&annex.level===2&&(
   x>=-43.5&&x<=-35.95&&Math.abs(z+16)<=1.4||
   x>=-43.5&&x<=-40.5&&z>=-23.89&&z<=-17.39||
   x>=-46&&x< -43.5&&z>=-23.89&&z<=-23.88+(x+46)*.992||
   x>=seamX-.62&&x<=-40.5&&Math.abs(z-seamZ)<=1.4)
 }
 yield;
 const annex=yield* gardnerSteps({westLink:linkFit?westLink:null,box,wall,slab,shelf,seat,plaque,zone,blocks,round,cube,ball,bindings,light,oak,cream,iron,stone,brass,dark,windows,inset})
 // Fitted plumbing fixtures and pocket leaves. Static components use
 // the room batches. Moving leaves and water share their mount lifetime.
 const panels=[],taps=[]
 const ceramic=0xf5f4e9,nickel=0x909b9d,porcelain=0xd2dfdc,tealTile=0x476961
 function tap(x,y,z,dir,drinking){
  const points=drinking?[[0,0],[.09,.106],[.185,.087],[.265,-.11]]:[[0,0],[0,-.085],[0,-.17],[0,-.25]]
  const path=new T.CatmullRomCurve3(points.map(([d,h])=>new T.Vector3(0,h,dir*d)))
  const flow=new T.Mesh(new T.TubeGeometry(path,10,.011,5,false),new T.MeshBasicMaterial({color:0x8bcbe6}))
  flow.position.set(x,y,z+inset)
  flow.visible=false
  root.add(flow)
  taps.push({x,y,z,dir,flow})
 }
 for(const {f,x,z} of fountains){
  yield;
  const y=f.y
  zone(f.y?'Main Stacks '+f.id+' water':'Brown Gallery water')
  // A shallow service return under the study-room side of the aisle.
  if(y)wall(x,y,z-.12,1.8,2.14,.24,stone)
  box(x,y+.89,z+.032,.71,1.19,.062,nickel)
  box(x,y+.57,z+.245,.6,.49,.47,iron)
  box(x,y+.79,z+.29,.71,.16,.57,nickel)
  box(x,y+.874,z+.29,.58,.012,.445,porcelain)
  box(x,y+.884,z+.405,.085,.012,.085,iron,round)
  box(x,y+.924,z+.14,.074,.112,.075,nickel,round)
  box(x,y+.72,z+.586,.35,.066,.024,brass)
  blocks.push([x,y,z+.3,.74,1.5,.60])
  tap(x,y+.982,z+.14,1,true)
 }
 for(const {f,room:r,door,slide} of washrooms){
  yield;
  const y=f.y,l=r.x,right=l+r.w,n=r.z,b=n+r.d,h=y?3.08:3.34
  zone(y?'Main Stacks '+f.id+' washroom '+l:'West washroom')
  if(!y){
   // Continue the existing lift landing west. Keep its car and door clear.
   slab(-26.2,0,27.575,5.6,2.15)
   slab((l+right)/2,0,(n+b)/2,r.w,r.d)
   wall(l,0,27.575,.16,h,2.15)
   wall((l+right)/2,0,b,r.w,h,.16)
   box(-26.2,h+.075,27.575,5.6,.15,2.15,cream)
   box(-26.25,h-.055,27.56,1.05,.095,.35,light)
  }
  // The adjacent rooms share the center wall and the existing south lining.
  if(!y||slide<0)wall(l,y,(b+n)/2,.16,h,r.d,cream)
  wall(right,y,(b+n)/2,.16,h,r.d,cream)
  for(const [a,c] of [[l,door-.73],[door+.73,right]])
   wall((a+c)/2,y,n,c-a,h,.16,cream)
  wall(door,y+2.33,n,1.46,h-2.33,.16,cream)
  // Guard the full travel pocket between wall and cover, even when closed.
  const pocket=door+1.5*slide
  wall(pocket,y,n-.226,1.54,2.37,.072,tealTile)
  blocks.push([pocket,y,n-.136,1.54,2.37,.112])
  box(door,y+2.4,n-.131,1.46,.14,.116,nickel)
  box((l+right)/2,y+h+.075,(n+b)/2,r.w,.15,r.d,cream)
  box((l+right)/2,y+h-.047,(n+b)/2,1.43,.087,.46,light)
  const leaf=new T.Mesh(new T.BoxGeometry(1.456,2.305,.065),new T.MeshLambertMaterial({color:tealTile}))
  leaf.position.set(door,y+1.16,n-.136+inset)
  root.add(leaf)
  panels.push({leaf,door,slide,y,z:n-.136,row:[door,y+.0075,n-.136,1.456,2.305,.065]})
  // Rear wet wall. The cubicle return leaves the front and center clear.
  const wc=l+1.02,sink=right-.92
  box((l+right)/2,y+.72,b-.105,r.w-.16,1.44,.05,porcelain)
  box((l+right)/2,y+1.46,b-.105,r.w-.16,.055,.054,tealTile)
  for(let k=1;k<r.w-.2;k+=.4)box(l+k,y+.72,b-.132,.007,1.42,.005,nickel)
  wall(l+1.92,y,b-.99,.085,1.91,1.72,tealTile)
  box(wc,y+.64,b-.27,.51,.59,.255,ceramic)
  box(wc,y+.95,b-.27,.54,.05,.28,porcelain)
  box(wc,y+.984,b-.27,.077,.024,.077,nickel,round)
  box(wc,y+.225,b-.648,.42,.45,.58,ceramic,round)
  box(wc,y+.385,b-.653,.58,.21,.76,ceramic,ball)
  box(wc,y+.477,b-.653,.36,.025,.49,tealTile,round)
  blocks.push([wc,y,b-.585,.6,1,.96])
  box(sink,y+.758,b-.431,1.04,.146,.6,ceramic)
  box(sink,y+.836,b-.47,.66,.014,.36,porcelain,round)
  box(sink,y+.428,b-.365,.17,.68,.17,nickel,round)
  box(sink,y+.962,b-.23,.055,.268,.055,nickel)
  box(sink,y+1.088,b-.35,.055,.05,.286,nickel)
  box(sink,y+1.67,b-.157,.86,.93,.05,nickel)
  box(sink,y+1.67,b-.188,.79,.86,.021,0xadbfc2)
  blocks.push([sink,y,b-.43,1.04,1.12,.61])
  tap(sink,y+1.087,b-.47,-1,false)
 }

 yield;
 zone('Lift fittings')
 const lifts=installLifts({G,plans,liftBanks:physicalLiftBanks(),T,root,wall,box,zone,plaque,inset,brass,iron,oak,stone,base})
 const stackMeshes=[]
 for(const p of panels)if(p.y<0){p.leaf.visible=false;stackMeshes.push(p.leaf)}
 function showStacks(visible){
  for(const mesh of stackMeshes)mesh.visible=visible
 }
 for(const {g,mat,items,books,stacks,buriedBatch,strip,readingLamp,glow,pane} of batches.values()){
  yield;
  const baseCount=items.length,total=baseCount+books.length
  // Every matrix below is overwritten before attachment. Avoid synchronous
  // initialization of thousands of identity matrices on the entrance frame.
  const mesh=new T.InstancedMesh(g,mat,0)
  mesh.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(total*16),16)
  mesh.count=total
  if(stacks){stackMeshes.push(mesh);mesh.visible=false}
  // Spread first-render instance bounds and color uploads across the same work slices.
  const sphere=new T.Sphere(),ids=[]
  if(!g.boundingSphere)g.computeBoundingSphere()
  mesh.boundingSphere=new T.Sphere()
  for(let i=0;i<total;i++){
   if(i&&i%128===0)yield;
   const [m,c,id]=i<baseCount?items[i]:books[i-baseCount]
   if(!tints.has(c))tints.set(c,new T.Color().set(c))
   mesh.instanceMatrix.array.set(m,i*16);mesh.setColorAt(i,tints.get(c));ids.push(id)
   mesh.getMatrixAt(i,pose.matrix)
   mesh.boundingSphere.union(sphere.copy(g.boundingSphere).applyMatrix4(pose.matrix))
  }
  items.length=books.length=0
  mesh.userData.ids=ids;mesh.userData.detailTier=1;mesh.receiveShadow=true;root.add(mesh)
  mesh.userData.glass=pane
  mesh.userData.lightSource=strip||readingLamp?true:glow?null:false
  const night=()=>T.MathUtils.clamp(G.env.night,0,1)
  if(strip){
   mesh.userData.lightGroup='cal-doe-main/stacks'
   mat.emissive.setHex(0xfff5dd)
   mesh.onBeforeRender=()=>{mat.emissiveIntensity=.85+.65*night()}
  }else if(buriedBatch&&!pane&&!glow){
   mesh.onBeforeRender=illuminateStacks(mat,inset,night)
  }else if(readingLamp){
   mesh.userData.lightGroup='cal-doe-main/north/desks'
   // One shared material. Remain lit by day, brighten smoothly at dusk.
   mesh.onBeforeRender=()=>{mat.emissiveIntensity=.55+1.05*T.MathUtils.clamp(G.env.night,0,1)}
  }
 }

 yield;
 windows.install()
 for(const child of root.children){
  const glazing=child.userData.glazing
  if(!glazing)continue
  child.userData.glass=glazing.glass
  child.userData.lightSource=false
  for(const item of glazing.components||[])item.lightSource=false
 }
 const store=createStore(),entranceStore=createStore()
 // Keep the static inventory for floor maps. Only query the connector's
 // contacts on the indoor route, including swept moves.
 let inStacks=false
 const [gateX,gateZ]=site(16-inset,-36*width)
 const capContact=linkCap&&obstacle(origin.x+gateX,origin.z+gateZ,1.4,.05*width,yaw,
   base+cFloor,base+cFloor+2.85,'smooth',{noGrip:true})
 if(linkCap){
  const [bx,bz]=site(22.64-inset,-44.75*width)
  store.add(obstacle(origin.x+bx,origin.z+bz,bendLength/2,.08,
    yaw-Math.PI/2-Math.atan2(2.48,2.5*width),base+cFloor,base+cFloor+2.98,'smooth',{noGrip:true}))
 }
 const near=store.near
 store.near=(x,z,r,visit)=>{
  near(x,z,r,visit)
  if(capContact&&!linkOpen&&Math.abs(x-capContact.x)<r+1.5&&Math.abs(z-capContact.z)<r+1.5)visit(capContact)
  if(inStacks)entranceStore.near(x,z,r,visit)
 }
 const obstacles=[]
 function solid(x,y,z,w,h,d,grip=false,target=store){
  obstacles.push([x,y,z,w,h,d])
  const [a,b]=site(-z-inset,x*width)
  const q=target.add(obstacle(origin.x+a,origin.z+b,d/2,w*width/2,yaw,base+y,base+y+h,grip?'thing':'smooth',{noGrip:!grip}))
  if(target===entranceStore)store.all.push(q)
 }
 for(let i=0;i<blocks.length;i++){
  if(i%100===0)yield;
  const [x,y,z,w,h,d,grip]=blocks[i]
  solid(x,y,z,w,h,d,grip,i>=entranceStart&&i<entranceEnd?entranceStore:store)
 }
 lifts.bind((x,z)=>{
  const [a,b]=site(-z-inset,x*width)
  return store.add(obstacle(origin.x+a,origin.z+b,.07,.81*width,yaw,base,base+3,'smooth',{noGrip:true}))
 })
 // Separate the two side flights from the first run and the upper gallery.
 for(const s of both){
  solid(s*6,0,28,8,7,.24)
  solid(s*12,0,26,4,5.75,.2)
  solid(s*14,0,27,.2,12,2)
  // Keep the side landings separate from the lower flight at the turn.
  solid(s*10,0,27,.18,7.2,2)
 }
 // The moving panel parks inside a guarded pocket. Its map row, visible
 // panel and oriented contact all use the same center, including remount.
 const fixedCount=obstacles.length
 for(const p of panels){
  const open=p.door+1.5*p.slide
  p.open=open
  p.row[0]=p.leaf.position.x=open
  const [a,b]=site(-p.z-inset,open*width)
  p.hit=store.add(obstacle(origin.x+a,origin.z+b,.0325,.728*width,yaw,
   base+p.row[1],base+p.row[1]+p.row[4],'smooth',{noGrip:true,sweepRadius:2.65}))
  obstacles.push(p.row)
 }
 function reviewObstacles(){
  const rows=obstacles.slice()
  panels.forEach((p,i)=>{
   const row=rows[fixedCount+i]=p.row.slice()
   row[0]=p.hit&&p.leaf.parent===root&&root.parent?p.open:p.door
  })
  return rows
 }
 function washTick(x,z,y,inside){
  const dt=Math.min(.1,G.time.dt||0),r=Math.max(.4,G.player?.shape?.r||0)
  for(const p of panels){
   const dz=Math.abs(z-p.z)
   const overlap=y<p.y+2.32&&y+1.86>p.y
   const near=overlap&&dz<2.3&&Math.abs(x-p.door)*width<1.61
   const a=p.row[0],b=near?p.open:p.door
   if(a===b)continue
   // Minkowski sum over the complete horizontal travel. A body
   // inside the projected rectangle keeps the leaf stationary.
   const dx=Math.max(0,Math.min(a,b)-.728-x,x-Math.max(a,b)-.728)
   if(overlap&&Math.hypot(width*dx,Math.max(0,dz-.0325))<=r+.008)continue
   const step=dt*4.7
   const u=p.row[0]=p.leaf.position.x=a+Math.max(-step,Math.min(step,b-a))
   const [i,j]=site(-p.z-inset,u*width)
   p.hit.x=origin.x+i;p.hit.z=origin.z+j
  }
  for(const t of taps){
   const distance=(z-t.z)*t.dir
   t.flow.visible=inside&&Math.abs(y-t.y+1)<.68&&Math.abs(x-t.x)*width<.6&&distance>.42&&distance<1.36
  }
 }

 // The landing owns both leaves. The local collision source indexes the
 // very same contacts when it takes over from the outdoor district.
 let pair,localTravel=0,nearDoor=false
 function setEntranceProgress(t){
  pair?.move(t)
 }
 function stacksLink(open,ingress=false,moffittFloor,end){
  if(!linkCap)return false
  if(open&&(!Number.isFinite(moffittFloor)||Math.abs(moffittFloor+17.9135)>.04||
    !end||!(Math.hypot(end.x-origin.x-seamA,end.z-origin.z-seamB,end.y-origin.y-moffittFloor)<.04)))return false
  linkOpen=open
  dims.z=open?1:0
  linkCap.visible=!open
  if(open)showStacks(true)
  if(ingress&&open){
   annex.arrive('C',{stacks:true})
   inStacks=true
  }
  return true
 }
 const stacksNear=(u,v)=>!!linkCap&&annex.level===2&&v/width< -20&&
  (Math.abs(16-u-inset)<7||v/width< -35)
 function park(){
  stacksLink(false)
  inStacks=false
  annex.arrive('1',{stacks:true})
  for(const t of taps)t.flow.visible=false
  showStacks(false)
  nearDoor=false;localTravel=0
  setEntranceProgress(0)
 }
 function approach(u,v,y,inside,travel){
  if(!inside){localTravel=travel;nearDoor=travel>0;return}
  const distance=Math.hypot(u+pair.recess,v)
  nearDoor=Math.abs(y-base)<2.65&&distance<(nearDoor?4.6:3.65)
  const step=Math.min(.08,G.time.dt||0)/.35
  localTravel=T.MathUtils.clamp(localTravel+(nearDoor?step:-step),0,1)
  setEntranceProgress(localTravel*localTravel*(3-2*localTravel))
 }
 // The first flight rises two metres, then turns either way to the stacks.
 // Resolve the overlapping floors from the player's current height.
 // Keep the underground ceiling out of the Glade. Enter the well
 // through Circulation only, so the same XZ on the lawn stays outdoors.
 const extendsRoom=(u,v)=>inStacks&&(annex.extendsRoom(v/width,-u-inset)||inLink(v/width,-u-inset))
 function track(u,v,y,inside){
  if(!pair&&this.venue?.threshold?.gladePair){
   pair=this.venue.threshold.gladePair
   for(const contact of pair.contacts)store.add(contact)
   if(this.open)pair.move(this.travel*this.travel*(3-2*this.travel))
  }
  if(pair&&this.open)approach(u,v,y,inside,this.travel)
  const x=v/width,z=-u-inset
  inStacks=inside&&(annex.level>0||x>26&&y<base+5&&(inStacks||z>0&&z<14))
  // Reveal well before reaching circulation or descending by lift.
  // Never gate the floor surfaces, contacts or route selection.
  showStacks(inStacks||y<base-1||x>18&&z<22)
  if(inStacks)annex.tick(x,z,y-base)
  washTick(x,z,y-base,inside)
  lifts.tick(x,z,y-base,inside,inStacks,annex)
 }
 // Match readers to this particular mounted room, even with a street preview.
 // Keep live scene references out of serializable floor plans.
 Object.defineProperty(root,'readerFloor',{value:{
  obstacles,reviewObstacles,stairVisible:true,stairInset:inset,stairElevation:annex.elevation,
  supports(x,y,z){
   if(y<0&&!inStacks)return false
   if(Math.abs(floorAt(-z-inset,x*width,base+y)-floor-y)>.02)return false
   if(!readerDecks.some(([a,b,c,w,d])=>b===y&&Math.abs(x-a)+.38/width<w/2&&Math.abs(z-c)+.38<d/2))return false
   return !seats.some(s=>s.y===y&&Math.abs((x-s.x)*width)<s.width/2+.4&&Math.abs(z+inset-s.z)<.75)
  }
 }})
 function mapAt(u,v,y){
  const x=v/width,z=-u-inset
  const id=lifts.ridingFrom?.(x,z)?.id??(annex.level?plans[annex.level+1].id:y>=base+4.8?'2':'1')
  return {id,plans,x,z,obstacles,reviewObstacles,liftStops:lifts.stops,circulation,name:'Doe · Main Stacks',room:roomName(u,v,y)}
 }
 function roomName(u,v,y){
  const z=-u-inset,x=v/width
  const from=lifts.ridingFrom?.(x,z)
  if(from)y=base+from.y
  for(const {f,room:r,label} of washrooms){
   if(Math.abs(y-base-f.y)<1.65&&x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
    return (f.y?'Main Stacks · Level '+f.id+' · ':'')+label
  }
  if(inLink(x,z))return 'Main Stacks · Moffitt passage'
  if(annex.level){
   const deck=plans[annex.level+1]
   const study=deck.rooms.find(r=>r.kind==='studio'&&x>r.x&&x<r.x+r.w&&z>r.z&&z<r.z+r.d)
   const wing=study?.name||(x<34?'West':Math.abs(x-shaft[0])<6&&Math.abs(z-shaft[1])<6?'Spiral stairs':'East')
   return 'Main Stacks · Level '+deck.id+' · '+wing
  }
  if(y<base+4.8&&annex.extendsRoom(x,z)){
   if(z<0)return 'Main Stacks · Level A · Spiral stairs'
   return x>=51?'Main Stacks · Level A · Circulation':'Room 190 ↔ Main Stacks'
  }
  if(x>15&&z>=10&&z<19.5&&y<base+5)return 'UC Berkeley Library Makerspace'
  if(z>=26&&x>16&&y>=base+5)return 'Heyns Reading Room'
  if(z>=24&&z<=32&&Math.abs(x)<=14&&(z>=26||y<base+4.8))return 'Brown Gallery ↔ Reference Hall'
  if(y>=base+4.8)return z<18?'North Reading Room':'Reference Hall'
  if(z>=20)return 'Bernice Layne Brown Gallery'
  return x<-4?'Morrison Library':x>4?'Room 190 · Study Space':'Doe Memorial Library'
 }
 function floorAt(u,v,y){
  const z=-u-inset,x=Math.abs(v/width)
  const car=lifts.surface(v/width,z,inStacks,y-base)
  if(car!=null)return floor+car
  if(inStacks&&inLink(v/width,z))return floor+gradeX(v/width)
  if(extendsRoom(u,v))return floor+annex.elevation(v/width,z,y-base)
  const step=circulation.surface(v/width,z,y-base)
  if(step!=null)return floor+step
  if(v/width < -14 && z>=24 && z<32.55)return floor+(y>=base+4.8?6:0)
  if(v/width>16 && z>=26 && y>base+4)return floor+6
  if(z>=28)return floor+Math.min(6,2+Math.max(0,x-2)*.5)
  if(y>base+5.4)return floor+6
  return x>14?floor:floor+Math.max(0,z-24)*.5
 }
 // The narrow east wing continues past the stairwell. Do not replace the
 // exterior collision of neighbouring buildings with a large bounding box.
 function contains(u,v){
  const x=v/width,z=-u-inset
  if(annex.level)return false
  return z<=32.55 ? Math.abs(x)<=34.6 : x>=17.3&&x<=31.7&&z<=64.6
 }
 // Intersect the view ray with actual slab undersides, leaving stair voids open.
 function cameraLimit(u,v,y,du,dv,dy,dist){
  const x=v/width,z=-u-inset,car=lifts.surface(x,z,inStacks)
  if(car!=null&&Math.abs(y-base-car)<2.6)dist=Math.min(dist,.72)
  if(dy<=0)return dist
  for(const q of cameraDecks){
   if(q.buried&&!inStacks)continue
   const gap=base+q.y-y
   if(gap<=0||gap>dy*dist+.18)continue
   const t=gap/dy
   if(Math.abs(x+dv*t/width-q.x)<=q.w&&Math.abs(z-du*t-q.z)<=q.d)
    dist=Math.min(dist,Math.max(.35,(gap-.18)/dy))
  }
  return dist
 }
 return {group:root,floor,seats,windows,stacksLink,stacksNear,track,setEntranceProgress,park,cameraLimit,extendsRoom,mapAt,drop:rise*3,showWindows(visible){dims.w=visible?1:0},update(inside){dims.y=inside?1:0},store,solids:createSolids([store]),floorAt,contains,roomName,
  dimensions:{depth:66.1},indoorArt:'berkeley-monmouth',
  dispose(){
   lifts.dispose()
   park()
   root.removeFromParent()
   const textures=new Set()
   for(const sign of signs){sign.removeFromParent();sign.geometry.dispose();textures.add(sign.material.map);sign.material.dispose()}
   // These canvases belong to this room alone. Release their backing
   // stores even when a previous render list still references the maps.
   for(const texture of textures){
    texture.dispose()
    texture.image.width=0
   }
   plaqueMaps.clear()
   posters.clear()
   // InstancedMesh.dispose releases its instance attributes only. Include
   // the elevator's private box as well as the shared room primitives.
   const geometries=new Set([cube,round,bell,ball])
   for(const child of root.children){
    child.dispose?.()
    if(child.geometry)geometries.add(child.geometry)
    child.material.dispose()
   }
   for(const geo of geometries)geo.dispose()
   for(const map of maps.values())map.dispose()
   entranceStore.clear()
   store.clear()
  }}
}
