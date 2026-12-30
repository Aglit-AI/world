// Cenote Sagrado — © OpenStreetMap contributors. Masonry, contacts and circulation interpreted.
// https://www.openstreetmap.org/way/49475768
// https://en-yucatan.com.mx/fotos/cenotes/cenote-sagrado/cenote-sagrando-hero.jpg
const id='q2597058',name='Cenote Sagrado',origin=[20.6877252,-88.5677175],angle=0,height=1.18,radius=38
const anchors=[],entry=[0,31,8,0]
export const atlasPlans=[{"id":"P","floorLabel":"Mirador","y":0.12,"rooms":[{"id":"r0","name":"Mirador del cenote","x":-5,"z":23,"w":10,"d":8,"kind":"hall"}],"doors":[[0,31,8,0]]}]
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
  {
    const [x,z]=world(0,27)
    const cell=data.cells.get(Math.floor(x/128)+','+Math.floor(z/128))
    if(!cell)return
    const ring=[world(-5,23),world(5,23),world(5,31),world(-5,31)]
    const h={x,z,rim:[ring],size:80,lift:0,part:false}
    cell.houses.push(h)
    owner={cell,h}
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
  // OFM outline of the native lake. Keep its swim surface and bank elevation.
  const shore=[[7.37,-28.12],[18.55,-22.54],[26.37,-12.48],[29.16,-.19],[25.81,12.1],[17.99,22.15],[6.26,27.18],[3.46,19.92],[-7.15,22.15],[-17.21,21.6],[-28.94,13.22],[-33.41,-4.1],[-27.26,-16.95],[-16.09,-25.33],[-4.92,-28.12]]
  for(let i=0;i<shore.length;i++){
    const [x,z]=shore[i],[u,v]=shore[(i+1)%shore.length],dx=u-x,dz=v-z
    const a=Math.atan2(dz,dx),len=hypot(dx,dz),n=Math.ceil(len/2.1)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,b=x+dx*t,c=z+dz*t
      if(c>17&&abs(b)<6)continue
      const base=ground(...world(b,c))-Y,h=.62+rand()*1.26
      for(let m=0;m<4;m++){
        const w=.94+rand()*.64
        slab(b,base+h*(m/4-.12),c,len/n+.17,h*.29,w,m===0?'#4d5145':pick(),a)
      }
      if(rand()<.72)for(let m=0;m<4;m++)
        slab(b+rand()-.5,base+h*.67,c+rand()-.5,.24,.47+rand(),.18,m%2?'#668049':'#3e612c',a)
    }
  }
  // Evergreen scrub of the cenote escarpment. Clustered, lobed crowns
  // follow the shore and leave the approach to the southern lookout open.
  const greens=['#3e673c','#506f35','#6d8a43','#61814a','#798f40']
  function crown(x,y,z,r){
    const top=P(x,y+r*.94,z),bottom=P(x,y-r*.56,z)
    const m=7,c=greens[Math.floor(rand()*greens.length)]
    const ring=Array.from({length:m},(_,i)=>{
      const a=i*2*PI/m,d=r*(.78+rand()*.34)
      return P(x+cos(a)*d,y+rand()*r*.28,z+sin(a)*d)
    })
    for(let i=0;i<m;i++){
      const p=ring[i],q=ring[(i+1)%m]
      tri(top,q,p,c)
      tri(bottom,p,q,'#385c37')
    }
  }
  function trunk(x,y,z,r,h){
    for(let i=0;i<6;i++){
      const side=(j,d,u)=>P(x+cos(j*PI/3)*d,y+u,z+sin(j*PI/3)*d)
      quad(side(i,r,0),side(i,r*.59,h),side(i+1,r*.59,h),side(i+1,r,0),i%2?'#676049':'#5e5039')
    }
  }
  for(let i=0;i<shore.length;i++){
    const [x,z]=shore[i],[u,v]=shore[(i+1)%shore.length],n=Math.ceil(hypot(x-u,z-v)/3.2)
    for(let j=0;j<n;j++){
      const t=j/n,b=x+(u-x)*t,c=z+(v-z)*t
      if(abs(b)<6&&c>15)continue
      for(let m=0;m<4;m++){
        const X=b+rand()*2-1,Z=c+rand()*2-1,Y0=ground(...world(X,Z))-Y
        crown(X,Y0+.8+rand(),Z,1.3+rand())
      }
      const p=b*1.14,q=c*1.14,h=4+rand()*5,base=ground(...world(p,q))-Y
      trunk(p,base-.5,q,.29,h+.45)
      crown(p,base+h,q,2.95)
      for(let l=0;l<5;l++){
        const a=l*2*PI/5
        crown(p+cos(a)*2,base+h-1.47+rand()*2,q+sin(a)*2,1.6+rand())
      }
    }
  }
  floor(0,27,10,8,.12,'#b6a383')
  for(let i=0;i<10;i++)for(let j=0;j<8;j++)slab(i-4.5,.12,23.5+j,.985,.022,.987,pick())
  function rail(x,z,len,a){
    const n=Math.ceil(len/2.5)
    for(let i=0;i<=n;i++){
      const p=(i/n-.5)*len
      slab(x+cos(a)*p,.64,z+sin(a)*p,.077,1.04,.077,'#474943')
    }
    for(const y of [.47,.81,1.15])slab(x,y,z,len,.05,.065,'#636764',a)
    hit(x,z,len,.09,.12,1.15,'smooth',a)
  }
  rail(0,23,10,0)
  for(const f of [-1,1]){
    rail(f*5,25,4,PI/2)
    for(let m=0;m<8;m++){
      const x=f*(5.3+rand()*.46),z=23+m*.51
      for(let a=0;a<6;a++){
        const b=a*PI/3,at=(d,y)=>P(x+cos(b)*d,y,z+sin(b)*d)
        tri(at(.01,.12),at(.3,.63+rand()*.59),at(.18,.17),a%2?'#819240':'#536c36')
      }
    }
  }
}
