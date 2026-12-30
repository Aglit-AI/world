// Umekita Square, outdoor event court only. OSM way 549066320,
// © OpenStreetMap contributors, ODbL, OpenFreeMap 20261227 at z14.
// https://www.openstreetmap.org/way/549066320
// https://www.grandfront-osaka.jp/project/urban/ — stone border and inlay
// https://www.pref.osaka.lg.jp/documents/2332/viewpanfu1-english.pdf#page=9
// Movable seating positions, dimensions and joint spacing are estimates.
// Paving medians adapted from 地理院タイル GSI Japan, excluding tents and shade:
// https://cyberjapandata.gsi.go.jp/xyz/nendophoto2017/18/229736/104097.png
import * as T from 'three'
import {pave} from '../pavement.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'

const ring=[[2103,403],[2110,414],[2114,430],[2113,447],[2108,464],
  [2099,486],[2088,502],[2074,517],[2059,526],[2046,526],[2035,522],
  [2029,518],[2032,444],[2039,432],[2049,421],[2062,409],[2076,403],[2090,401]]
const id='umekita-event-court'
export function apply(data,frame,key,i,j){
  if(i!==14358||j!==6506)return
  const unit=frame.span/4096
  const [x,z]=frame.position(34.70346477086406,135.49444913864136)
  const cell=data.cells.get(Math.floor(x/128)+','+Math.floor(z/128))
  if(!cell||cell.sites.some(s=>s.id===id))return
  cell.sites.push({kind:'monument',id,x,z,unit,draw})
}

function draw({x,z,unit},ground,{tri,box,parent,addBench},store,offset){
  // Use the same clipped paving as the Agora walk. No rigid plane across
  // the sloping promenade, and no displacement of adjacent water masks.
  function stone(points,lift,color){
    pave(points.map(([u,v])=>[u,ground(u,v)+lift,v]),lift,color,ground,tri)
  }
  const inside=ring.map(([u,v])=>[x+(u-2060)*unit,z+(v-460)*unit])
  const edge=inside.map(([u,v])=>[x+(u-x)*.965,z+(v-z)*.965])
  for(let n=0;n<ring.length;n++){
    const k=(n+1)%ring.length
    stone([[x,z],edge[k],edge[n]],.064,ring[n][1]<460?'#999092':'#9d9594')
    stone([edge[n],edge[k],inside[k],inside[n]],.064,'#c9c4bd')
  }
  // Twin dark paving strips, broken at the central crossing.
  const point=(u,v)=>[x+.86*u-.51*v,z+.51*u+.86*v]
  for(const side of [-1,1])for(const axis of [0,1]){
    const a=side*1.36
    for(let n=-6;n<6;n++){
      if(n===-1||n===0)continue
      const b=n*1.64,tile=[[a,b],[a,b+1.56],[a+.24,b+1.56],[a+.24,b]]
      stone(tile.map(([u,v])=>axis?point(v,-u):point(u,v)),.073,'#756f70')
    }
  }
  // Keep the central diagonal and both station approaches walkable.
  for(const [u,v,yaw,tint] of [[10,-9,1.42,'#cd412f'],[10.4,-5.9,1.91,'#e65a30'],
    [8.9,-3.1,1.17,'#e79031'],[-8,10,.1,'#d94035'],[-4.9,10.1,-.19,'#ea7833']]){
    const a=x+u,b=z+v,y=ground(a,b)+.064
    if(!Number.isFinite(y))continue
    box(a,y+.18,b,1.75,.38,.44,yaw,'#484341')
    box(a,y+.4,b,2.38,.16,.74,yaw,tint)
    if(!offset)continue
    store?.add(solid(a+offset.x,b+offset.z,1.19,.37,yaw,y+offset.y-.04,y+offset.y+.48,'thing'))
    const m=new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(2.38/2.78,.48/.52,1))
    m.setPosition(a,y,b)
    addBench(parent,m,offset)
  }
}
