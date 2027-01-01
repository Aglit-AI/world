// Byparken, Bergen. OpenStreetMap contributors, way 4344370 and bench
// nodes below (wood, backrest=yes, checked 2022-07-28). T3 estimates
// for joinery, dimensions and finish. Both rows face across the path.
import * as T from 'three'
import {box as solid} from '../../../../mechanics/climb/solids.js'
import {handmade} from '../handmade.js'

const rows = [
  [3976398393,60.3916429,5.3247491,-1],
  [3976398402,60.3916663,5.3247749,-1],
  [3976398408,60.3916897,5.3248006,-1],
  [3976398418,60.3917785,5.3248983,1],
  [3976398435,60.3918848,5.3250151,1],
  [3976398441,60.3919061,5.3250386,1],
  [3976398443,60.3919273,5.3250620,1]
]

export function apply(data,frame,key,i,j){
  if(i!==8434 || j!==4722)return
  const [a,b]=frame.position(60.3915597,5.3247065)
  const [u,v]=frame.position(60.3919365,5.3251232)
  const angle=Math.atan2(b-v,u-a)
  for(const [node,lat,lon,side] of rows){
    const [x,z]=frame.position(lat,lon), k=key(x,z)
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
    const {sites}=data.cells.get(k)
    const id='byparken-'+node
    if(sites.some(p=>p.id===id || Math.hypot(p.x-x,p.z-z)<1.2))continue
    sites.push({...handmade,id,kind:'monument',type:'bench',coverageTier:3,
      memorialSeat:true,x,z,yaw:angle+(side<0?Math.PI:0),draw})
  }
}

function draw({x,z,yaw},ground,{box,parent,addBench},store,offset){
  const c=Math.cos(yaw), s=Math.sin(yaw), y=ground(x,z)+.045
  const iron='#29443f', boards=['#98613d','#ad7548','#a56a40']
  function part(a,h,d,w,r,t,color){
    box(x+c*a+s*d,y+h,z-s*a+c*d,w,r,t,yaw,color)
  }
  // Open joints, a lipped front edge and a stepped rake on the back.
  for(let i=0;i<5;i++)part(0,.436,.208-i*.104,1.92,.048,.093,boards[i%3])
  part(0,.401,.226,1.92,.026,.055,boards[0])
  for(let i=0;i<3;i++)part(0,.572+i*.131,-.265-i*.014,1.92,.112,.041,boards[i])
  for(const a of [-.736,.736]){
    part(a,.383,0,.072,.058,.51,iron)
    for(const d of [-.19,.19]){
      part(a,.166,d,.061,.39,.065,iron)
      part(a,.023,d,.116,.046,.128,iron)
    }
    part(a,.374,-.253,.063,.13,.129,iron)
    part(a,.642,-.315,.063,.492,.065,iron)
    part(a,.538,.151,.043,.19,.046,iron)
    part(a,.646,-.021,.071,.041,.465,iron)
    part(a,.674,-.021,.081,.023,.466,boards[0])
  }
  part(0,.241,-.19,1.47,.043,.047,iron)
  if(!store)return
  const pose=new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(1.92/2.78,.46/.52,1))
  addBench(parent,pose.setPosition(x,y,z),offset)
  store.add(solid(x+offset.x,z+offset.z,.96,.26,yaw,y+offset.y-.12,y+offset.y+.46,'thing'))
}
