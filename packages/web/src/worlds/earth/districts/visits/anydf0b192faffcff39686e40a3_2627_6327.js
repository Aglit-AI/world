// Channing Way, 37060734. 43047365 held by EFTO-4274.
// 2401 Telegraph. https://www.rasputinmusic.com/ confirms store and media.
// https://www.corner.inc/place/pvksokU9w78p shows bins, lights and exposed joists.
// Floor allocation, stairs, checkout and washrooms inferred. No measured plans.
import {apply as shell} from './w37060734_2627_6327.js'
import {box as solid,createStore} from '../../../../mechanics/climb/solids.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  shell(data,frame,key,i,j)
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.campusArt?.id!=='channing-37060734'||h.detailTier!==1||
       h.campusArt.interior||h.entry||h.plan||h.hidden||typeof h.reconstruction!=='function')continue
    const vertex=(lat,lon)=>{
      const [a,b]=frame.position(lat,lon)
      return h.rim[0].find(([X,Z])=>Math.hypot(X-a,Z-b)<.85)
    }
    const [x,z]=vertex(37.8668362,-122.258676)??[]
    const [u,v]=vertex(37.8668688,-122.2584294)??[]
    const [rx,rz]=vertex(37.8665279,-122.2586109)??[]
    const length=Math.hypot(u-x,v-z)
    if(!(Math.abs(length-22)<1))return
    const yaw=Math.atan2(z-v,u-x),c=Math.cos(yaw),s=Math.sin(yaw)
    const depth=(rx-x)*s+(rz-z)*c
    if(!(depth>32&&depth<37))continue
    const exterior=h.reconstruction
    h.reconstruction=(b,k)=>{
      exterior(b,k)
      const {box,offset,parent,visualOnly}=k
      const store=offset&&!visualOnly?(parent.userData.climb??=createStore()):null
      function part(a,d,y,w,l,t,color,kind,step=false){
        const X=x+a*c+d*s,Z=z-a*s+d*c,Y=b.base+y
        box(X,Y+t/2,Z,w,t,l,yaw,color)
        if(!store||!kind)return
        const q=solid(offset.x+X,offset.z+Z,w/2,l/2,yaw,offset.y+Y,offset.y+Y+t,kind)
        if(step)q.stair=true
        store.add(q)
      }
      const oak='#a07550',tile='#c5c6b8',rail='#394d50',wall='#ddd1bc'
      // Upper sales floor. Leave a full flight opening along the east aisle.
      const deck=(a,r,d,e)=>part((a+r)/2,(d+e)/2,5.94,r-a,e-d,.18,oak,'roof')
      deck(.15,17,0.15,depth-.1)
      deck(17,length-.1,.15,5)
      deck(17,length-.1,16.52,depth-.1)
      deck(19.4,length-.1,5,16.52)
      for(let n=0;n<36;n++){
        const d=5+.32*(n+.5),y=.17*(n+1)
        part(18.2,d,0,2.4,.32,y,oak,'roof',true)
        part(18.2,d-.135,y,2.4,.042,.008,tile)
        for(const a of [17.05,19.35]){
          if(n%3===0)part(a,d,y,.06,.06,.96,rail)
          part(a,d,y+.94,.08,.33,.07,rail)
        }
      }
      for(const a of [16.96,19.44]){
        part(a,10.76,6.12,.08,11.52,1.04,rail,'wall')
        part(a,10.76,7.16,.13,11.52,.06,oak)
      }
      part(18.2,5,6.12,2.4,.1,1.06,rail,'wall')
      for(const y of [0,6.12]){
        // Rear washroom, screened entrance facing the cross aisle.
        part(4,27,y+.025,7,6,.025,tile)
        part(3.8,30,y,7.5,.14,3,wall,'wall')
        part(7.5,27,y,.14,6,3,wall,'wall')
        part(3,24,y,5.7,.14,3,wall,'wall')
        for(const a of [2,4.4]){
          part(a,29,y,.56,.78,.45,'#f6f3ea','wall')
          part(a,29.4,y+.45,.58,.2,.36,'#f6f3ea')
          part(a+1,28.5,y,.08,3,2,'#798d88','wall')
        }
        part(1,25.4,y,.7,1.9,.88,'#f6f3ea','wall')
        // Long parallel browsing aisles, with abstract sleeve faces.
        const sleeves=['#9d4935','#254553','#cfa549','#ded6ba','#464056','#49776e']
        for(const a of [2,5.2,8.4,11.6,14.8])for(const d of [6,13,20]){
          part(a,d,y,1.12,4.4,.85,rail,'wall')
          part(a,d,y+.85,1.2,4.46,.08,oak)
          for(let i=0;i<8;i++){
            const t=d-1.9+i*.54
            part(a,t,y+.93,1.08,.49,.22,'#b5ad98')
            for(const side of [-1,1])
              part(a+side*.545,t,y+.89,.025,.44,.36,sleeves[(i+Math.round(a)+d+side)%6])
          }
        }
        const ceiling=y?11.4:5.94
        for(let d=1;d<depth;d+=1.25)
          part(8.55,d,ceiling-.22,16.7,.11,.22,'#583e33')
        for(const a of [6.8,13.2])for(const d of [9.5,16.5,21.5]){
          part(a,d,y,.4,.4,ceiling-y,'#f3eddf','wall')
          part(a-1.6,d,ceiling-1.3,.035,.035,1.3,rail)
          part(a-1.6,d,ceiling-1.45,.57,.57,.18,'#fff4d4')
        }
        // Rear trade counter and display wall, clear of the stair landing.
        part(13,27,y,6,.85,1,oak,'wall')
        part(13,27,y+1,6.15,.96,.08,rail)
        part(14,27,y+1.08,.6,.4,.4,rail)
        part(12,depth-.4,y,8,.5,2.6,'#ac7627','wall')
        for(let row=0;row<4;row++)for(let j=0;j<14;j++)
          part(8.5+j*.54,depth-.13,y+.52+row*.51,.45,.04,.45,sleeves[(row+j)%6])
      }
    }
    h.detailTier=0
  }
}
