// Plataforma de las Águilas y los Jaguares — © OpenStreetMap contributors. Masonry, contacts and circulation interpreted.
// https://www.openstreetmap.org/way/49475773
// https://upload.wikimedia.org/wikipedia/commons/b/b1/Relief_carving_Platform_of_the_Eagles_and_the_Jaguars_Chichen_Itza_03_2011_1442.jpg
const id='w49475773',name='Plataforma de las Águilas y los Jaguares',origin=[20.6840415,-88.5693274],angle=0.262,height=1.89,radius=14
const anchors=[[5.2,-2.99],[6.87,-0.19],[0.73,6.51],[-6.54,0.37]],entry=[0,6.17,3.2,0]
export const atlasPlans=[{"id":"P","floorLabel":"Plataforma","y":1.89,"rooms":[{"id":"r0","name":"Terraza","x":-4.35,"z":-4.32,"w":8.7,"d":8.64,"kind":"hall"},{"id":"r1","name":"Sur","x":-2.1,"z":4.32,"w":4.2,"d":1.85,"kind":"hall"},{"id":"r2","name":"Norte","x":-2.1,"z":-6.17,"w":4.2,"d":1.85,"kind":"hall"},{"id":"r3","name":"Este","x":4.35,"z":-2.1,"w":1.85,"d":4.2,"kind":"hall"},{"id":"r4","name":"Oeste","x":-6.199999999999999,"z":-2.1,"w":1.85,"d":4.2,"kind":"hall"}],"doors":[[0,6.17,3.2,0],[0,-6.17,3.2,3.14159],[6.199999999999999,0,3.2,1.5708],[-6.199999999999999,0,3.2,-1.5708]]}]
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
  const clear=(x,z)=>atlasPlans[0].rooms.some(r=>x>r.x-.3&&x<r.x+r.w+.3&&z>r.z-.3&&z<r.z+r.d+.3)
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
  const H=height,ink='#645849',edge='#92836b'
  function face(cx,cz,side){
    const a=side*PI/2,c=cos(a),s=sin(a)
    const at=(x,z)=>[cx+c*x-s*z,cz+s*x+c*z]
    function block(x,y,z,w,h,d,t,walk=false){
      const [u,v]=at(x,z)
      slab(u,y,v,w,h,d,t,a)
      if(walk)hit(u,v,side%2?d:w,side%2?w:d,y-h/2,y+h/2,'roof')
    }
    function flight(base,end,width,count){
      const dz=(end-base)/count
      for(let i=0;i<count;i++){
        const y=H*(1-i/count),z=base+(i+.5)*dz
        block(0,y/2-.35,z,width,y+.7,dz+.003,pick(),true)
        block(0,y-.055,z+dz/2,width,.092,.025,edge)
        for(const f of [-1,1])block(f*(width/2-.25),y+.12,z,.5,.3,dz+.01,pick())
      }
      for(const f of [-1,1]){
        const x=f*(width/2-.25)
        block(x,H+.34,base+.35,.62,.61,1,pick())
        block(x,H+.62,base+.89,.66,.34,.78,pick())
        block(x,H+.16,base+.9,.61,.2,.71,pick())
        block(x,H+.355,base+.88,.53,.18,.51,ink)
        block(x,H+.665,base+1.29,.29,.084,.035,ink)
        for(const b of [-1,1]){
          block(x+.335*b,H+.6,base+.69,.038,.11,.12,ink)
          block(x+.18*b,H+.4,base+1.18,.088,.17,.08,'#e2d1b0')
        }
      }
    }
    function panel(mid,span,z,style){
      const rows=style===0?3:1,m=Math.ceil(span/(style===0?1.03:1.45)),w=span/m
      block(mid,.21,z,span,.54,.34,edge)
      block(mid,H-.08,z,span,.17,.38,pick())
      block(mid,H*.67,z,span,.125,.3,edge)
      for(let j=0;j<m;j++){
        const x=mid-span/2+(j+.5)*w
        block(x,H/2+.1,z,w-.02,H-.44,.16,pick())
        if(!style){
          for(let i=0;i<rows;i++){
            const y=.64+i*.38
            for(let b of [-.215,.215]){
              block(x+b,y,z+.1,.32,.25,.071,pick())
              block(x+b+.05,y+.023,z+.14,.108,.092,.02,ink)
              block(x+b+.07,y-.14,z+.112,.2,.069,.06,edge)
            }
          }
        }else{
          block(x,H*.83,z+.099,w*.8,.26,.074,edge)
          for(const f of [-1,1]){
            block(x+f*w*.4,H*.45,z+.113,.13,H*.39,.12,pick())
            for(let b=0;b<4;b++)block(x+f*(.095+b*.083),H*.51-b*.07,z+.105,.071,.29,.079,edge)
          }
          if(style===2){
            block(x,H*.52,z+.16,.26,.26,.08,pick())
            block(x,H*.52,z+.21,.1,.1,.035,ink)
            block(x,H*.36,z+.16,.49,.078,.08,pick())
          }else{
            block(x,H*.49,z+.16,.33,.22,.09,pick())
            block(x+.1,H*.51,z+.211,.068,.06,.019,ink)
          }
        }
      }
    }
    return {panel,flight}
  }
  function deck(x,z,w,d){
    floor(x,z,w,d,H,'#938470')
    const n=Math.ceil(w/1.5),m=Math.ceil(d/1.4)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)slab(x+w*((i+.5)/n-.5),H,z+d*((j+.5)/m-.5),w/n-.016,.026,d/m-.016,pick())
  }
  const A=4.35,B=4.32,W=4.2,run=1.85,count=8,style=1
  deck(0,0,A*2,B*2)
  for(let n=0;n<4;n++){
    const {panel,flight}=face(0,0,n),w=n%2?B:A,d=n%2?A:B
    for(const f of [-1,1])panel(f*(w+W/2)/2,w-W/2,d,style)
    flight(d,d+run,W,count)
  }
}
