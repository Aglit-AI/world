// Gran Museo de Chichén Itzá — © OpenStreetMap contributors. Masonry, contacts and circulation interpreted.
// https://www.openstreetmap.org/way/1534654181
// https://cloudfront-eu-central-1.images.arcpublishing.com/prisa/ZJQYUVY2RZEP7IKR3FRRFTN3KM.jpg
const id='w1534654181',name='Gran Museo de Chichén Itzá',origin=[20.6899621,-88.5691016],angle=0.256,height=7,radius=84
const anchors=[[-54.64,-53.97],[67.15,-22.12],[54.3,29.83],[-14.97,24.24],[-61.9,-29.39]],entry=[60,-12.3,6,1.5708]
export const atlasPlans=[{"id":"P","floorLabel":"Planta baja","y":0.13,"rooms":[{"id":"r0","name":"Vestíbulo","x":39,"z":-23,"w":21,"d":38,"kind":"hall"},{"id":"r1","name":"Sala multimedia","x":39,"z":-38,"w":21,"d":15,"kind":"hall"},{"id":"r2","name":"Talleres","x":-67,"z":-38,"w":13,"d":25.5,"kind":"hall"},{"id":"r3","name":"Depósito","x":-54,"z":-38,"w":12,"d":25.5,"kind":"hall"},{"id":"r4","name":"Administración","x":-42,"z":-38,"w":12,"d":25.5,"kind":"hall"},{"id":"r5","name":"Sanitarios","x":21,"z":3,"w":18,"d":12,"kind":"hall"},{"id":"r6","name":"Sala interactiva","x":-8,"z":15,"w":29,"d":13,"kind":"hall"},{"id":"r7","name":"Intercambio","x":-30.0,"z":-38.0,"w":17.25,"d":13.67,"kind":"hall"},{"id":"r8","name":"Cerámica","x":-12.75,"z":-38.0,"w":17.25,"d":13.67,"kind":"hall"},{"id":"r9","name":"Flora y fauna","x":4.5,"z":-38.0,"w":17.25,"d":13.67,"kind":"hall"},{"id":"r10","name":"Bienvenida","x":21.75,"z":-38.0,"w":17.25,"d":13.67,"kind":"hall"},{"id":"r11","name":"Cenote Sagrado","x":-30.0,"z":-24.33,"w":17.25,"d":13.67,"kind":"hall"},{"id":"r12","name":"Cosmovisión","x":-12.75,"z":-24.33,"w":17.25,"d":13.67,"kind":"hall"},{"id":"r13","name":"Escritura","x":4.5,"z":-24.33,"w":17.25,"d":13.67,"kind":"hall"},{"id":"r14","name":"Juego de Pelota","x":21.75,"z":-24.33,"w":17.25,"d":13.67,"kind":"hall"},{"id":"r15","name":"Astronomía","x":-30.0,"z":-10.66,"w":17.25,"d":13.67,"kind":"hall"},{"id":"r16","name":"Arquitectura","x":-12.75,"z":-10.66,"w":17.25,"d":13.67,"kind":"hall"},{"id":"r17","name":"Desarrollo urbano","x":4.5,"z":-10.66,"w":17.25,"d":13.67,"kind":"hall"},{"id":"r18","name":"Pintura mural","x":21.75,"z":-10.66,"w":17.25,"d":13.67,"kind":"hall"},{"id":"r19","name":"Producción","x":-30,"z":3,"w":22,"d":3.5,"kind":"hall"},{"id":"r20","name":"Galería sur","x":-8,"z":3,"w":29,"d":12,"kind":"hall"}],"doors":[[60,-12.3,6,1.5708],[49,-23,4,0],[-54,-22,3,1.57],[-42,-22,3,1.57],[-30,-22,3,1.57],[30,3,3,0],[6,15,5,0]]}]
import {G} from '../../../../core.js'
import {handmade,preserved} from '../handmade.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'
const {abs,hypot,cos,sin,PI}=Math,C=cos(angle),S=sin(angle)
export function apply(data,frame,key,i,j){
  if(i!==4161||j!==7229)return
  const [X,Z]=frame.position(...origin),k=frame.span/2288.32
  const world=(x,z)=>[X+k*(x*C-z*S),Z+k*(x*S+z*C)]
  const local=(x,z)=>[((x-X)*C+(z-Z)*S)/k,((z-Z)*C-(x-X)*S)/k]
  let owner
  for(const cell of data.cells.values()){
    if(cell.sites.some(t=>t.id===id))return
    for(const h of cell.houses){
      const r=h.rim?.[0]
      if(!anchors.length||!r||!anchors.every(([u,v])=>r.some(([x,z])=>hypot(x-X-u*k,z-Z-v*k)<.76)))continue
      if(owner||preserved(h)||h.authored||h.campusArt||h.profile||h.measured||h.model||h.lift||h.outlets?.length||h.residence||h.part)return
      owner={cell,h}
    }
  }
  
  if(!owner)return
  const {cell,h}=owner,state={surfaces:[]},[u,v,w,n]=entry,[x,z]=world(u,v)
  const door={id:id+'-P',x,z,width:w,length:w,normal:n-angle,primary:true}
  const plans=atlasPlans.map(p=>({...p,building:id,revision:1,windows:[],footprints:[],furniture:[],
    features:[{id:door.id,name,x:u,z:v,kind:'exit',publicEntry:true,outdoors:true,to:[]}]}))
  const art={id,door,plans,entryId:door.id,splitContact:()=>true,blockedAt:()=>false,wall(){},drawElevation(){return true},
    roof(b){if(Array.isArray(b.faces))b.faces.length=0
      return {clipped:true,height:()=>b.base-3,contactBounds:{underside:b.base-3.1,top:b.base-3}}},
    interior(b,{ground}){b.doors.push({...door,y:ground(x,z)+.12})},
    walkAt(a,b){
      if(!state.offset)return
      const [p,q]=local(a,b),y=(G.player?.pos?.y??0)-state.offset.y
      for(const [u,v,w,d,h] of state.surfaces)if(abs(u-p)<=w/2&&abs(v-q)<=d/2&&abs(y-h)<1.15)return h
    },
    mapAt(a,b,y){
      const [x,z]=local(a,b),plan=plans[0]
      if(y<-.55||y>height+2)return
      const room=plan.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(room)return {name,plans,id:plan.id,room:room.name,x,z,outline:true,planAngle:angle,obstacles:[]}
    }}
  Object.assign(h,handmade,{campusArt:art,name,height,levels:1,shape:'flat',pitched:false,fittings:null,unknown:false,colour:'#bcab90',tile:'#b7ac92'})
  cell.sites.push({...handmade,id,x:X,z:Z,kind:'monument',world,k,state,door,draw})
  const clear=(x,z)=>x>59.9&&x<81&&abs(z+12.3)<3.7||atlasPlans[0].rooms.some(r=>x>r.x-.3&&x<r.x+r.w+.3&&z>r.z-.3&&z<r.z+r.d+.3)
  const keep=([x,z,type,m])=>type==='mapped'||m?.id||m?.name||!clear(...local(x,z))
  for(const c of data.cells.values()){
    c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
  if(data.mask){
    const {grid,size}=data.mask,q=frame.span/size,x0=(i-frame.ox)*frame.span,z0=(j-frame.oz)*frame.span
    for(let a=Math.floor((X-radius-x0)/q);a<(X+radius-x0)/q;a++)for(let b=Math.floor((Z-radius-z0)/q);b<(Z+radius-z0)/q;b++)
      if(grid[b*size+a]!==9&&clear(...local(x0+(a+.5)*q,z0+(b+.5)*q)))grid[b*size+a]=11
  }
}
function draw({world,k,state,door},ground,{box,quad,tri},store,offset){
  const Y=ground(door.x,door.z)
  if(offset){state.offset=offset;state.surfaces.length=0}
  const P=(x,y,z)=>{const [u,v]=world(x,z);return [u,Y+y,v]}
  const slab=(x,y,z,w,h,d,t,turn=0)=>box(...P(x,y,z),w*k,h,d*k,-angle-turn,t)
  function hit(x,z,w,d,lo,hi,type='smooth',turn=0){
    if(!store||!offset)return
    const [u,v]=world(x,z)
    store.add(solid(offset.x+u,offset.z+v,w*k/2,d*k/2,-angle-turn,offset.y+Y+lo,offset.y+Y+hi,type,{noGrip:true,stair:type==='roof'}))
    if(type==='roof')state.surfaces.push([x,z,w+.01,d+.01,Y+hi])
  }
  const stone=['#b8aa8e','#cdc1a5','#ada18d','#c1ac8f','#a69983','#d4c4a5']
  let seed=Number(id.slice(1))
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=()=>stone[Math.floor(rand()*stone.length)]
  function floor(x,z,w,d,h,t){
    slab(x,h/2-.54,z,w,h+1.08,d,t)
    hit(x,z,w,d,-1,h,'roof')
  }
  // Exhibition themes https://sic.cultura.gob.mx/ficha.php?disciplina=&table=museo&table_id=2422
  const limestone='#e5d9c1',glass='#39504f',wood='#815137',coal='#302c2a',jade='#4a8178'
  function wall(x,z,w,d,h=6.5,t=limestone){
    slab(x,.13+h/2,z,w,h,d,t)
    hit(x,z,w,d,.13,.13+h)
  }
  function wing(x,z,w,d){
    floor(x,z,w,d,.13,'#cdbda5')
    slab(x,6.8,z,w,.42,d,limestone)
    hit(x,z,w,d,6.59,7.01)
    for(let i=2;i<w;i+=2)slab(x-w/2+i,.133,z,.013,.009,d,'#a89179')
    for(let i=2;i<d;i+=2)slab(x,.133,z-d/2+i,w,.009,.013,'#a89179')
    for(let i=4;i<w;i+=8){
      slab(x-w/2+i,7.29,z,2.6,.55,d-3,glass)
      slab(x-w/2+i,7.57,z,2.88,.18,d-2.8,'#f2e9db')
      slab(x-w/2+i,6.57,z,.32,.09,d-3,'#fff5cd')
    }
  }
  wing(-3.5,-25.25,127,25.5)
  wing(15,-3,90,19)
  wing(26,10.75,68,8.5)
  wing(6.5,21.5,29,13)
  for(const [x,z,w,d] of [[-3.5,-38,127,.44],[-67,-25.25,.44,25.5],[-48.5,-12.5,37,.44],[-30,-3,.44,19],[-19,6.5,22,.44],[-8,17.25,.44,21.5],[6.5,28,29,.44],[21,15.5,.44,25],[40.5,15,39,.44],[60,-26.65,.44,22.7],[60,2.85,.44,24.3],[39,9,.25,12]])
    wall(x,z,w,d)
  for(const [x,z,w,d] of [[49,-23,21,4],[30,3,18,3],[6.5,15,29,5]]){
    const side=(w-d)/2
    for(const f of [-1,1])wall(x+f*(side+d)/2,z,side,.22)
    slab(x,5,z,d,3.2,.22,limestone)
  }
  for(const x of [-54,-42,-30]){
    wall(x,-30.75,.24,14.5)
    wall(x,-16.5,.24,8)
    slab(x,5,-22,.24,3.2,3,limestone)
    for(let j=0;j<4;j++)wall(x-6,-35+j*3,7,1,x===-30?.86:2.1,wood)
  }
  for(let i=0;i<5;i++){
    const x=23+i*3.4
    wall(x,12,1.3,1,.62,'#fbf8ed')
    wall(x+1.6,12,.11,4,2.25,glass)
  }
  wall(51,-4,2,10,1.12,wood)
  slab(51,1.3,-4,2.2,.14,10.2,coal)
  for(const [x,z] of [[49,-37],[6,27]]){
    slab(x,3,z,14,4.8,.2,coal)
    slab(x,3,z+(z>0?-.12:.12),12,4.1,.08,jade)
    for(let j=0;j<3;j++)wall(x,z+(z>0?-1:1)*(4+j*2.5),10,1,.5,wood)
  }
  for(let i=0;i<12;i++){
    const x=-21.375+i%4*17.25,z=-31.165+Math.floor(i/4)*13.67
    wall(x,z-4,10,.4,4,i%3===0?jade:coal)
    for(let m=0;m<7;m++)slab(x-3,3.25-m*.19,z-3.78,2.4-m*.13,.066,.03,limestone)
    for(let j=0;j<3;j++){
      const u=x-4+j*4
      wall(u,z,2.3,1.7,.94,coal)
      for(let m=0;m<6;m++){
        const a=.64+.34*sin((m+i)*.83)
        slab(u,1.15+m*.15,z,a,.158,a,i%2?wood:limestone,m*.23)
      }
      for(const dx of [-1.13,1.13])for(const dz of [-.82,.82])slab(u+dx,1.81,z+dz,.034,1.5,.035,glass)
      slab(u,2.55,z,2.32,.055,1.74,glass)
    }
  }
  slab(65,-1.94,-10,10,4.12,50,'#dfceaf')
  hit(65,-10,10,50,-4,.12,'roof')
  // Offset the east apron to the native path with level, shallow treads.
  // The DEM descends beyond the portico. Follow the full 11 m approach
  // to keep both player contacts and visible limestone continuous.
  const end=ground(...world(81,-12.3))-Y+.068
  const steps=Math.max(26,Math.ceil(abs(end-.12)/.16)),run=11/steps
  for(let i=0;i<steps;i++){
    const x=70+(i+.5)*run
    const top=.12+(end-.12)*(i+1)/steps,base=Math.min(top-.44,ground(...world(x,-12.3))-Y-.3)
    const span=i<6?10:7
    slab(x,(top+base)/2,-12.3,run+.002,top-base,span,i%2?'#ddccb2':'#e5d5bc')
    hit(x,-12.3,run,span,base,top,'roof')
    for(const f of [-1,1]){
      slab(x,top+.01,-12.3+f*3.32,run,.025,.27,'#ae9275')
      if(i%6===1){
        const z=-12.3+f*3.88
        slab(x,top+.18,z,.43,.7,.46,'#ad996f')
        slab(x,top+.56,z,.41,.11,.44,'#fff5dc')
      }
    }
  }
  slab(64,6.29,-1.5,8,1.48,33,limestone)
  hit(64,-1.5,8,33,5.55,7.03)
  for(const z of [-17,-9,-1,7,14.6])wall(67.4,z,.7,.78,5.6)
  wall(64,-18,8,.5)
  for(let i=0;i<7;i++){
    slab(60.24,3,5-i*2,.11,5.5,1.94,glass)
    slab(60.32,3,6-i*2,.14,5.6,.11,coal)
  }
  slab(60,5.6,-12.3,.46,2,6,limestone)
  hit(60,-12.3,.46,6,4.6,6.6)
  for(let i=0;i<9;i++)slab(60.25,3.5,-35+i*1.7,.12,1.25,1.42,i%2?wood:coal)
  for(let j=0;j<4;j++){
    wall(66,-21-j*4,1.3,3.4,.48,wood)
    for(let i=0;i<9;i++)slab(65.6+rand()*.8,.85,-22.5-j*4+rand()*3,.28,.42+rand(),.28,i%2?jade:'#758243',rand())
  }
}
