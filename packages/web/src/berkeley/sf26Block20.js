// 1651 Fourth Street, UCSF Weill Neurosciences Building.
// OpenStreetMap contributors via OpenFreeMap 20261220_080001_pt, 14/2621/6333.
// https://www.ucsf.edu/news/2021/10/421691/ucsf-weill-neurosciences-building-heralds-new-era-patients
// https://www.ucsf.edu/sites/default/files/2021-10/Weill-Neurosciences-Building-exterior-cropped.jpg
// Six floors per UCSF. Height, bronze reveals, screen pitch, trees and seats
// are estimates. Coordinates below are metres east and south of the anchor.
// Walk south wing to north wing so positive projection always faces the quad.
import {addBench} from '../worlds/earth/benches.js'
import {LANTERN} from '../characters/look/palette.js'

const front = [
  [104.98,9.35], [103.09,-17.55], [110.64,-18.03],
  [109.70,-34.54], [101.20,-34.07], [99.32,-62.86]
]
const id='sf26-20-weill-1651-fourth'

export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6333)return
  const [x,z]=frame.position(37.768,-122.392)
  const near=(p,q)=>Math.hypot(p[0]-x-q[0],p[1]-z-q[1])<.9
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.model||b.profile||b.part||b.lift||b.residence||!b.rim?.[0])continue
    if(Math.hypot(b.x-x-139,b.z-z+30)>18)continue
    const ring=b.rim[0], faces=new Map()
    for(let n=0;n<front.length-1;n++){
      const a=front[n],c=front[n+1]
      const index=ring.findIndex((p,k)=>{
        const q=ring[(k+1)%ring.length]
        return near(p,a)&&near(q,c)||near(p,c)&&near(q,a)
      })
      if(index>=0)faces.set(index,{n,reverse:!near(ring[index],a)})
    }
    if(faces.size!==5)continue
    if(b.unknown&&!b.levels)Object.assign(b,{height:27,levels:6,unknown:false})
    Object.assign(b,{pitched:false,shape:'flat'})
    b.campusArt={id,faces,streetEdges:new Set(faces.keys()),wall:weill,drawElevation:entryElevation}
    return
  }
}

// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/2621/6333.pbf
// 2026 tile checked against the six vertices above (high confidence).
// UCSF October 2021 frontal photo above: high confidence in recessed double
// height court and narrow sidelights. Center, clear width, sliding mechanism,
// level sill and glazing heights estimated, not a surveyed clinical plan.
function entryElevation(b,k){
  if(b.campusArt.faces.get(k.i)?.n!==2)return false
  weill(b,{...k,wall:k.top},true)
  return true
}

function weill(b,k,cut=false){
  if(k.courtyard)return
  const face=b.campusArt.faces.get(k.i)
  if(!face)return
  const {n,reverse}=face,{l,box,base,wall}=k
  const [x,z,u,v]=reverse?[k.u,k.v,k.x,k.z]:[k.x,k.z,k.u,k.v]
  const dx=(u-x)/l,dz=(v-z)/l,angle=-Math.atan2(dz,dx)
  const put=(s,y,d,w,h,t,color)=>box(x+s*dx+d*dz,base+y,z+s*dz-d*dx,w,h,t,angle,color)
  const H=wall-base,m=l/2,r=H/6,soffit=2*r
  const wing=n===0||n===4, lobby=n===2
  const metal='#b9b4aa',bronze='#76604a',shadow='#34434a',light='#eee2cb'
  const bays=wing?10:lobby?6:3
  const pitch=l/bays
  const bottom=cut?r:0
  put(m,(H+bottom)/2,.055,l,H-bottom,.10,shadow)
  // Two-storey transparent base. The bridge sits one floor below the wings.
  const top=lobby?5:6
  for(let floor=cut?1:0;floor<top;floor++){
    const y=(floor+.5)*r
    for(let a=0;a<bays;a++){
      const s=(a+.5)*pitch
      const glass=floor<2?(lobby||a%4===1?'#d4a66a':'#617475'):
        ['#8695a3','#9caab5','#81939e','#a6adb4'][(a+floor*3)%4]
      put(s,y,.125,pitch-.085,r-.25,.065,glass)
      put(s,y+r*.25,.18,pitch,.065,.07,bronze)
    }
    put(m,(floor+1)*r-.12,.21,l,.24,.22,floor<2?bronze:metal)
  }
  if(wing){
    // Fine projecting solar veil with deeper ribs at the structural bays.
    for(let a=0;a<=bays*4;a++){
      const major=a%4===0
      put(a*pitch/4,4*r,.44,major?.13:.055,4*r,major?.69:.38,major?light:metal)
    }
    for(let a=0;a<=8;a++)put(m,soffit+a*r/2,.66,l,.085,.19,metal)
    put(m,soffit-.15,.56,l,.31,1.08,light)
    for(let a=1;a<bays;a+=3)put(a*pitch,r,.54,.32,soffit,.38,metal)
    // Two planting strips outside each colonnade, clear of the entry court.
    for(const s of [l*.23,l*.77]){
      put(s,.22,3.2,3.6,.44,1.24,'#ada99e')
      put(s,.46,3.2,3.31,.07,1,'#52493d')
      const seatDepth=3.81, width=3.73, seatTop=.55
      put(s,seatTop-.06,seatDepth,width,.12,.42,'#966847')
      // Outdoor bench kit faces +Z. Reverse the rail so stand-up faces the street.
      if(k.offset&&k.store){
        const matrix=k.parent.matrix.clone().makeRotationY(angle+Math.PI)
        matrix.scale({x:width/2.78,y:seatTop/.52,z:1})
        matrix.setPosition(x+s*dx+seatDepth*dz,base,z+s*dz-seatDepth*dx)
        addBench(k.parent,matrix,k.offset)
      }
      put(s,2.05,3.12,.19,3.3,.18,'#655044')
      put(s,4.1,3.12,2.36,1.81,2.08,'#647d53')
      put(s-.32,5.18,3.12,1.53,.92,1.48,'#889958')
    }
  }else if(lobby){
    // The engine supplies the moving leaf and interior from the same sill.
    // Never paint a second pair on the fallback shell.
    const clear=1.2, head=2.75
    if(cut){
      b.doors.push({x:(x+u)/2,z:(z+v)/2,y:base,normal:Math.atan2(dz,-dx),
        primary:true,length:l,estimated:true,doorType:'sliding',glazedEntry:true})
      const {T,parent}=k
      const panes=new T.InstancedMesh(new T.BoxGeometry(1,1,1),
        new T.MeshPhongMaterial({color:0x93b6bf,transparent:true,opacity:.32,
          depthWrite:false,shininess:72}),11)
      const panel=new T.Object3D()
      let index=0
      const pane=(s,y,w,h)=>{
        panel.position.set(x+s*dx+.08*dz,base+y,z+s*dz-.08*dx)
        panel.rotation.y=angle
        panel.scale.set(w,h,.032)
        panel.updateMatrix()
        panes.setMatrixAt(index++,panel.matrix)
      }
      pane(m,(head+r)/2,2*clear,r-head)
      for(const side of [-1,1]){
        const span=(m-clear)/5
        for(let j=0;j<5;j++){
          const s=m+side*(clear+(j+.5)*span)
          pane(s,(r+.14)/2,span-.055,r-.14)
          put(s,(head+.05),.15,span,.075,.12,shadow)
        }
        for(let j=0;j<=5;j++){
          const s=m+side*(clear+.045+j*(span-.018))
          put(s,r/2,.14,.09,r,.18,shadow)
        }
        // Low stone shoes stop at each jamb. Leave the terrain at the sill.
        put(m+side*(m+clear)/2,.07,.12,m-clear,.14,.28,metal)
        put(m+side*(clear+.11),1.36,.29,.22,2.72,.34,bronze)
      }
      parent.add(panes)
      put(m,head+.08,.27,2*clear+.44,.16,.48,bronze)
      put(m,r-.12,.18,l,.24,.28,metal)
    }
    put(m,5.5*r,.18,l,r,.12,'#65747d')
    for(let a=0;a<=2*bays;a++)put(a*pitch/2,3*r,.27,.068,4*r,.18,shadow)
    // Deep overhead bridge and recessed downlights over the open forecourt.
    put(m,soffit-.18,3.64,l,.36,7.28,metal)
    for(let j=0;j<12;j++)put((j+.5)*l/12,soffit-.39,3.64,l/12-.03,.06,7.21,bronze)
    for(const d of [1.6,5.8])for(const a of [1,3,5])
      put(a*pitch,soffit-.45,d,.24,.06,.24,LANTERN)
    for(const side of [-1,1])put(m+side*(m-.38),soffit/2,6.92,.48,soffit,.48,metal)
  }else{
    for(let a=0;a<12;a++)put((a+.5)*l/12,4*r,.3,.09,4*r,.34,metal)
  }
}
