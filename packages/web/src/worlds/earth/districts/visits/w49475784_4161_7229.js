// Cenote Xtoloc · © OpenStreetMap contributors, way 49475784.
// https://www.openstreetmap.org/way/49475784
// https://mayanpeninsula.com/en/wp-content/uploads/2022/04/Xtoloc-Cenote-in-Chichen-Itza.jpg
// Evergreen rim, mottled limestone, exposed roots and broad leaves from photo.
// South sightline, trail finishes, trunk positions and bank heights interpreted.
const id='w49475784',name='Cenote Xtoloc',origin=[20.68034,-88.56908],angle=0,height=1.25,radius=44
const entry=[0,39,3.4,0]
export const atlasPlans=[{id:'P',floorLabel:'Ribera',y:0,rooms:[
  {id:'rim',name:'Mirador del agua',x:-3,z:26.5,w:6,d:5.5,kind:'hall'},
  {id:'trail',name:'Sendero de raíces',x:-1.7,z:32,w:3.4,d:7,kind:'hall'}],doors:[entry]}]
import {G} from '../../../../core.js'
import {handmade} from '../handmade.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'
const {abs,hypot,cos,sin,PI}=Math,C=cos(angle),S=sin(angle)
export function apply(data,frame,key,i,j){
  if(i!==4161||j!==7229)return
  const [X,Z]=frame.position(...origin),k=frame.span/2288.32
  const world=(x,z)=>[X+k*(x*C-z*S),Z+k*(x*S+z*C)]
  const local=(x,z)=>[((x-X)*C+(z-Z)*S)/k,((z-Z)*C-(x-X)*S)/k]
  const [cx,cz]=world(0,30)
  const cell=data.cells.get(Math.floor(cx/128)+','+Math.floor(cz/128))
  if(!cell||cell.sites.some(t=>t.id===id))return
  const ring=[world(-3,26.5),world(3,26.5),world(3,32),world(-3,32)]
  const h={x:cx,z:cz,rim:[ring],size:33,lift:0,part:false}
  cell.houses.push(h)
  const state={surfaces:[]},[u,v,w,n]=entry,[x,z]=world(u,v)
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
  const keep=([x,z,type,m])=>type==='mapped'||m?.name||m?.id||!clear(...local(x,z))
  for(const c of data.cells.values()){
    if(c.trees)c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
  ;(data.artFootprints??=[]).push((a,b)=>clear(...local(a,b)))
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
  const stone=['#746c56','#a59776','#807966','#9e9278','#706b54','#b5a483']
  let seed=Number(id.slice(1))
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=()=>stone[Math.floor(rand()*stone.length)]
  const shore=[[26.58,3.67],[22.27,-8.75],[12.36,-18.85],[.57,-25.26],[-13.21,-26.07],[-22.98,-18.33],[-27.38,-5.49],[-25.04,7.76],[-13.54,20.18],[.72,26.3],[13.68,24.47],[22.58,16.72]]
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

  const level=(x,z)=>ground(...world(x,z))-Y
  // Leaf blades folded along a lighter midrib, alternating shade.
  function cluster(x,z,size){
    const base=level(x,z)
    for(let j=0;j<7;j++){
      const a=j*2.4,r=size*(.55+.56*rand()),dx=cos(a),dz=sin(a)
      const p=(u,v,h)=>P(x+r*(dx*u-dz*v),base+h*r,z+r*(dz*u+dx*v))
      const foot=p(0,0,0),rib=p(.51,0,.82),tip=p(1,0,.53+rand()*.41)
      for(const s of [-1,1]){
        const edge=p(.57,.19*s,.71),color=s>0?'#4d8435':'#30652c'
        tri(foot,rib,edge,color);tri(rib,tip,edge,color)
        tri(edge,rib,foot,color);tri(edge,tip,rib,color)
      }
    }
  }
  for(let i=0;i<shore.length;i++){
    const [x,z]=shore[i],[u,v]=shore[(i+1)%shore.length],a=Math.atan2(v-z,u-x)
    const N=Math.ceil(hypot(u-x,v-z)/1.7)
    for(let j=0;j<N;j++){
      const f=(j+.5)/N,b=x+(u-x)*f,c=z+(v-z)*f
      if(c>16&&abs(b)<4)continue
      const base=level(b,c),h=.3+rand()*.92
      for(let m=0;m<3;m++)slab(b,base+h*(m*.31-.065),c,1.69+rand()*.41,h*.38,1.08+rand()*.67,m?pick():'#4f5540',a)
      if(j%2)cluster(b*1.06,c*1.06,1+rand())
      crown(b*1.09,base+.78,c*1.09,1.1+rand())
      if(j%3)continue
      const px=b*1.15,pz=c*1.15,g=level(px,pz),height=4+rand()*6,r=.18+rand()*.28
      trunk(px,g-.3,pz,r,height+.3)
      hit(px,pz,r*1.5,r*1.5,g-.3,g+height)
      for(let n=0;n<5;n++){
        const t=n*1.257,dx=cos(t),dz=sin(t),len=1.2+rand()
        const top=P(px,g+1.12,pz),end=P(px+len*dx,level(px+len*dx,pz+len*dz)+.035,pz+len*dz)
        for(const s of [-1,1]){
          const foot=P(px-s*dz*r,g-.12,pz+s*dx*r)
          tri(top,end,foot,'#665840');tri(top,foot,end,'#594d38')
        }
        crown(px+1.7*dx,g+height-.88+rand(),pz+1.7*dz,1.8+rand())
      }
      crown(px,g+height+.84,pz,2.48)
    }
  }
  // Follow native grade to the water without capping the swim surface.
  for(let i=0;i<16;i++){
    const z=i===0?26.7:26.6+i*.9,w=i<6?2.9:1.63
    for(let j=0;j<6;j++){
      const x=(j-2.5)*w/3
      slab(x,level(x,z)-.025,z,w/3+.006,.094,i===0?.706:.906,rand()<.5?'#aa9068':'#b19773')
      if(rand()<.65)slab(x,level(x,z)+.031,z,.08+rand()*.21,.033,.064,pick(),rand()*PI)
    }
    if(i%2===0)for(const s of [-1,1])cluster(s*(w+.5),z,.6+rand()*.43)
  }
}
