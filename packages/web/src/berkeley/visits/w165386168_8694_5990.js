// Chiesa di San Girolamo. OSM w165386168. Commons SanGimignanoGirolamo1–5 and Sangerolamosangi.
// Visit Tuscany: single nave, Tamagni panel (1522), memorial bust of Sr Fidamonte Malenotti.
// Placement of furnishings, chapter and service spaces inferred. Monastery is a separate host.
import {mount} from '../tuscanVisit.js'
const s=.225,c=-Math.sqrt(1-s*s)
const site={id:'w165386168',name:'Chiesa di San Girolamo',origin:[43.4678131,11.04293975,c,s],
 shift:[149.88,-275.58],height:14.8,anchors:[[138.61,-272.98],[161.15,-278.18],[165.05,-263.88],[167.65,-264.31],[167.65,-264.74],[172.42,-264.74],[172.85,-261.28],[169.82,-261.28],[170.25,-259.54],[166.78,-258.68],[168.52,-252.61],[152.92,-250.88],[153.78,-247.84],[150.31,-247.41],[148.58,-254.34],[147.28,-253.91],[144.25,-266.04],[140.78,-265.61]],
 source:'https://viafrancigena.visittuscany.com/site/it/interesse-religioso/chiesa-di-san-girolamo-a-san-gimignano/'}
const areas=[[-11.6,-5,12,5],[-11.6,-15,12,10],[-11.6,-20,12,5],[-12,-25,12.4,5],[0.4,-8,10.9,8],[0.4,-20,7,12],[0.4,-25,5.4,5],[-16,-20,4.4,5],[-19,-18.5,3,3],[2.6,-27.4,3.2,2.4]],names=["Portale ogivale","Navata","Altare di Vincenzo Tamagni","Coro delle monache","Ingresso della foresteria","Sala del capitolo","Sagrestia","Cappella laterale","Deposito","Guardaroba"]
const walls=[[-9.24,-.2,4.72,.4],[.2,-.2,9.44,.4],[9.36,-.2,4.48,.4],
 [-11.52,-7.55,.43,15.1],[-11.52,-22.25,.4,5.5],[-6,-24.86,12.4,.35],
 [-13.8,-15,4.5,.35],[-13.8,-19.9,4.5,.35],[-17.5,-18.44,3,.3],[-17.5,-15.53,3,.3],[-18.86,-17,.28,3],
 [.4,-7,.34,14],[.4,-20.65,.34,8.7],[11.33,-4,.45,8],[9.33,-7.84,4,.32],[7.27,-14,.31,12],[6.52,-19.84,1.8,.32],[5.64,-23.6,.33,7.6],[4.1,-27.26,3.2,.28],[2.72,-26.2,.28,2.4],[1.54,-24.85,2.4,.28],
 [.89,-20,.98,.3],[4.74,-20,1.95,.3],[-5.6,-20,7.6,.24]]
const fittings=[[-5.6,-17,3.7,1.44,1.2],[-10.85,-7,1.1,1.38,2.26],[4.8,-12,2.51,4.1,.92],[9.63,-4,1.41,4,.94],[-5.6,-23.58,7,.95,1.46],[4.71,-22,.74,3,1.7],[-17.9,-17,.61,2,1.29]]
function layout({room,entry,block}){
  entry(-5.7,0,2.36)
  entry(6,0,2.24)
  areas.forEach(([x,z,w,d],i)=>room(names[i],x+w/2,z+d/2,w,d))
  for(const w of [...walls,...fittings])block(...w)
  for(let j=0;j<7;j++)for(const d of [-1,1])block(-5.6+d*2.8,-4.7-j*1.31,3.23,.53,1.04)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5990)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.rim?.length===1&&h.rim[0].length===18)houses.add(h)
  let grade
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,(T,root)=>draw(T,root,grade))
  for(const h of houses){
    const art=h.campusArt
    if(art?.id!==site.id||art.aprons)continue
    art.aprons=true
    const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+site.shift[0],Z=b+site.shift[1]
    const at=(x,z)=>[X+c*x-s*z,Z+s*x+c*z]
    const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
    const walk=art.walkAt,interior=art.interior
    let floor
    art.walkAt=(u,v)=>{
      const y=grade?.(...local(u,v))
      return y==null?walk(u,v):floor+y
    }
    art.interior=(host,kit)=>{
      const {ground,solid,store,offset}=kit
      floor=Math.max(ground(...at(-5.7,0)),ground(...at(6,0)))+.18
      interior(host,{...kit,ground:()=>floor-.05})
      grade=(x,z)=>{
        if(z>=-.001&&z<=2.801&&Math.min(Math.abs(x+5.7),Math.abs(x-6))<2.07)
          return (ground(...at(x,2.8))+.04-floor)*z/2.8
      }
      if(!offset||!store)return
      for(const side of [-5.7,6])for(let j=0;j<14;j++)for(let k=-3;k<=3;k++){
        const x=side+k*.59,z=.1+j*.2
        const [u,v]=at(x,z),y=offset.y+floor+grade(x,z)
        store.add(solid(offset.x+u,offset.z+v,.295,.1,-Math.atan2(s,c),
          y-.27,y+.084,'smooth',{stair:true,noGrip:true,sampleTop:(m,n)=>{
            const h=grade(...local(m-offset.x,n-offset.z))
            return h==null?y:offset.y+floor+h
          }}))
      }
    }
  }
}
function draw(T,root,grade){

  let seed=957
  const parts=[],p=new T.Object3D()
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const tile=[0x955338,0x9f5e42,0xaf704f,0x965337],cream=0xdcc29c,stone=0xc3ae92,wood=0x613924
  function box(x,y,z,w,h,d,tint,roll=0,yaw=0,pitch=0){
    p.position.set(x,y,z);p.rotation.set(pitch,yaw,roll,'YXZ')
    p.scale.set(w,h,d);p.updateMatrix()
    parts.push([p.matrix.clone(),tint])
  }
  function arch(x,y,z,r,t,angle=0){
    for(let j=0;j<23;j++){
      const a=Math.PI*(j+.5)/23,u=(r+t/2)*Math.cos(a)
      box(x+u*Math.cos(angle),y+(r+t/2)*Math.sin(a),z-u*Math.sin(angle),t,(r+t/2)*.141,.371,cream,a,angle)
    }
  }
  const panes=[[-5.7,6.6,1.47,1.88],[5.65,8.17,1.65,2.3],[-1.34,10.53,.97,1.29],[-9.37,2.93,.72,1.02]]
  const glass=new T.MeshBasicMaterial({color:0xa5cada,opacity:.24,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  const masonry=[0x998e7e,0x908373,0xb8ac98,0xc6b7a2,0xada591,0x908978]
  for(const [x,z,w,d] of walls.slice(3))box(x,4.98,z,w,13.1,d,0xcab69c)
  for(let j=0;j<57;j++){
    const y=j*.26-1.68
    for(let x=-11.6;x<11.599;){
      const w=Math.min(.39+rnd()*.57,11.6-x),u=x+w/2
      if(y<13.12-Math.abs(u)*.176){
        let intervals=[[x,x+w]]
        for(const [v,h,b,d] of [...panes,[-5.7,1,2.37,6.88],[6,1,2.24,5.47]]){
          if(Math.abs(y-h)>d/2+.05)continue
          intervals=intervals.flatMap(([l,r])=>[[l,Math.min(r,v-b/2)],[Math.max(l,v+b/2),r]].filter(([l,r])=>r>l+.004))
        }
        for(const [l,r] of intervals)box((l+r)/2,y,-.21,r-l+.003,.264,.46+rnd()*.076,Math.abs(u)<.25?pick(tile):pick(masonry))
      }
      x+=w
    }
  }
  for(const [x,y,w,h] of panes){
    const m=new T.Mesh(new T.BoxGeometry(w,h,.041),glass)
    m.position.set(x,y,-.18);m.userData.glass=true;m.name='girolamo-'+x;root.add(m)
    for(const d of [-1,1]){
      box(x+d*w/2,y,-.19,.14,h+.18,.65,wood)
      box(x,y+d*h/2,-.19,w+.25,.19,.64,stone)
    }
    for(let j=-2;j<=2;j++)box(x+w*j/5,y,.07,.04,h,.044,0x322b26)
    for(let j=-3;j<=3;j++)box(x,y+h*j/7,.07,w,.041,.047,0x322b26)
  }
  for(const x of [-5.7,6]){
    const y=x<0?3.09:3.73
    for(const d of [-1,1]){
      box(x+d*1.24,y/2,-.15,.29,y,.79,x<0?0x9f8a71:0x766858)
      box(x+d*1.233,1.69,-1.01,.15,3.38,1.1,wood)
      for(let j=0;j<4;j++)box(x+d*1.144,.46+j*.81,-1.01,.08,.61,.85,0x864c30)
    }
    if(x<0){
      arch(x,3.09,.14,1.12,.28)
      for(let i=-8;i<=8;i++){
        const h=Math.sqrt(1.31-(i*.136)**2)
        box(x+i*.136,3.09+h/2,-.16,.136,h,.18,0x46332b)
        box(x+i*.136,3.09+h+(1.54-h)/2,-.16,.137,1.54-h,.46,stone)
      }
    }else box(x,y,-.13,2.85,.32,.76,0x65594a)
    for(let j=0;j<14;j++)for(let k=-3;k<=3;k++){
      const u=x+k*.59,z=.1+j*.2
      box(u,(grade?.(u,z)||0)-.105,z,.59,.21,.2,pick(masonry))
    }
  }
  for(const [i,[x,z,w,d]] of areas.entries()){
    box(x+w/2,-.14,z+d/2,w,.26,d,pick(tile))
    if(i>2)box(x+w/2,11.46,z+d/2,w,.22,d,pick(tile))
    const nx=Math.ceil(w/.68),nz=Math.ceil(d/.57)
    for(let j=0;j<nx;j++)for(let k=0;k<nz;k++)
      box(x+(j+.5)*w/nx,-.039,z+(k+.5)*d/nz,w/nx-.016,.078,d/nz-.016,j===1||j===nx-2?stone:pick(tile))
  }
  for(const d of [-1,1]){
    box(d*5.88,12.17,-4,12.15,.34,8.88,0x92523a,-d*.175)
    for(let k=0;k<34;k++)box(d*(.16+k*.349),13.39-k*.061,-4,.14,.15,8.9,pick(tile))
    box(-5.61+d*3.07,12.17,-16.43,6.62,.34,17.5,pick(tile),-d*.23)
    for(let j=0;j<7;j++){
      const z=-4.7-j*1.31,x=-5.6+d*2.8
      box(x,.49,z,3.23,.12,.52,wood)
      box(x,.79,z+.21,3.23,.5,.11,wood)
      for(const side of [-1,1])box(x+side*1.43,.22,z,.13,.44,.49,wood)
    }
  }
  // Close the rear wall up to the underside of the nave slopes.
  for(let i=-24;i<=24;i++){
    const h=12.17+(3.07-Math.abs(i*.24))*Math.tan(.23)-.17/Math.cos(.23)-11.5+.04
    if(h>0)box(-5.61+i*.24,11.5+h/2,-24.86,.241,h,.35,0xcab69c)
  }
  box(-5.6,11.36,-16.35,12.1,.21,17.6,wood)
  for(const d of [-1,1])box(-5.6+d*4.64,11.72,-16.4,3.3,.21,17.6,pick(tile),-d*.12)
  for(let j=0;j<6;j++){
    box(-5.61,10.9,-3-j*3.8,12,.23,.26,wood)
    arch(-5.6,5.15,-3-j*3.8,5.56,.34)
  }
  for(const [x,z,w,d,h] of fittings)box(x,h/2,z,w,h,d,x< -10||z===-17?stone:wood)
  // Carved portrait above the memorial plinth.
  box(-10.85,2.52,-7,.62,.64,.88,cream)
  box(-10.84,3.02,-7,.51,.61,.49,stone)
  box(-10.59,3,-7,.24,.42,.32,cream)
  box(-10.47,3,-7,.11,.1,.11,stone)
  box(-5.6,3.8,-19.76,5.63,6.6,.33,0xbc8737)
  box(-5.6,3.8,-19.54,5.18,6.19,.16,0x365770)
  for(let j=-2;j<=2;j++){
    const x=-5.6+j*.97,y=j?2.1:3.71
    box(x,y,-19.37,.85,2.16,.16,[0x962f23,0x47372a,0x314180,0xe1cc96,0x733733][j+2])
    box(x,y+1.37,-19.41,.63,.63,.1,0xeeb750,.72)
    box(x,y+1.36,-19.21,.414,.49,.16,0xce8959)
  }
  box(-5.31,4.15,-19.08,.39,.64,.18,cream,.36)
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
