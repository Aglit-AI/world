// Kyoto National Museum · Meiji Kotokan. Exterior only, reviewed 2026-12-28.
// https://www.kyohaku.go.jp/eng/about/facilities/ closed since 2015 for seismic work.
// https://www.kyohaku.go.jp/eng/events/event/20260314_meijikotokan/ one-day exception.
// https://www.kyohaku.go.jp/eng/assets/about/facilities/map.png west garden axis
// https://www.kyohaku.go.jp/jp/announcements/post_261104.html garden access Dec 1–20.
// https://into-the-world.com/wp-content/uploads/2024/04/kyoto-national-museum-meiji-kotokan-hall_4.jpg
// https://blog-imgs-98.fc2.com/a/r/c/archwindow/6862_convert_20161114.jpg
// 2024 and 2016 URL dates, capture dates unknown. Barrier arrangement varies.
// Use continuous iron hurdles from the earlier view. Heights, glazing tint,
// stone relief and tread dimensions estimated. No current measured section.
// OSM contributors ODbL 457378534, paths 576731408, 457378547, 576731410.
// OpenFreeMap 20261220 z14/14371/6490. Leave both wings, road, path, garden,
// Heisei and its South Gate alone. No public portal or indoor map.
import {handmade} from '../handmade.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'

export function apply(data,frame,key,i,j){
  if(i!==14371||j!==6490)return
  const [ox,oz]=frame.position(34.9895,135.772)
  const points=[[87.46,-62.04],[125.13,-60.08],[124.15,-42.47],[85.01,-44.43],
    [85.01,-45.41],[79.63,-45.9],[80.12,-61.06],[85.99,-60.57],[85.99,-62.04]]
  let hall,face
  for(const cell of data.cells.values())for(const b of cell.houses){
    const ring=b.rim?.[0]
    if(!ring||ring.length!==9||b.rim.length!==1||Math.hypot(b.x-ox-102,b.z-oz+53)>26)continue
    const indexes=points.map(([a,d])=>ring.findIndex(([x,z])=>Math.hypot(x-ox-a,z-oz-d)<.7))
    if(indexes.includes(-1)||new Set(indexes).size!==9)continue
    if(hall||b.authored||b.protected||b.campusArt||b.model||b.profile||b.residence||
       b.entryId||b.tiered||b.draw||b.part||b.lift||b.outlets?.length)return
    hall=b
    face=indexes[5]
    if((face+1)%9!==indexes[6])face=indexes[6]
  }
  if(!hall)return
  const ring=hall.rim[0],a=ring[face],b=ring[(face+1)%9]
  const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2
  const angle=-Math.PI/2-Math.atan2(.49,15.16),c=Math.cos(angle),s=Math.sin(angle)
  const world=(u,v)=>[mx+c*u+s*v,mz-s*u+c*v]
  const [x,z]=world(0,4.32)
  const ash='#b6a68b',edge='#dac9aa',shadow='#81735f',brick='#ad6450'
  const iron='#434641',granite='#86817a',slate='#46515a',sides=[-1,1]
  // Datum at the barrier, not at the elevated centre of the roof parcel.
  const art={id:'kyohaku-meiji-west',
    // No interior slab. Solid plinth ends at +1.26, cap .10 to landing +1.36.
    // Apron foot +.17. No new pavement over existing path. Roof datum +9.98.
    wall(h,{i,box,quad,tri,store,offset}){
      if(i!==face)return
      const y=h.base
      function pt(u,t,v){
        const [x,z]=world(u,v)
        return [x,y+t,z]
      }
      function piece(u,v,w,d,lo,hi,color,stop=false){
        const [x,z]=world(u,v)
        box(x,y+(lo+hi)/2,z,w,hi-lo,d,angle,color)
        if(stop&&store)store.add(solid(x+offset.x,z+offset.z,w/2,d/2,angle,
          y+offset.y+lo,y+offset.y+hi,'smooth',{noGrip:true}))
      }
      // Each tread owns just its run, behind the posted closure.
      piece(0,.875,11.3,1.75,-1,1.36,granite,true)
      for(let k=1;k<8;k++)
        piece(0,1.575+.35*k,11.3,.35,-1,1.36-.17*k,k%2?'#8f8982':granite,true)
      for(const sign of sides){
        piece(sign*6.6,2.1,1.9,4.2,-1,1.26,'#a29e96',true)
        piece(sign*6.6,2.1,1.9,4.2,1.26,1.36,ash,true)
      }
      for(const t of [.16,.51,.86])piece(0,4.3775,11.3,.045,t,t+.044,iron)
      for(let n=-6;n<=6;n++){
        const u=n*11.3/12
        piece(u,4.32,.045,.07,-.16,.94,iron)
        if(n%2===0)piece(u,4.32,.1,.42,-.05,.05,iron)
      }
      piece(0,4.4175,.64,.035,.39,.83,'#e6dec9')
      if(store)store.add(solid(x+offset.x,z+offset.z,5.65,.055,angle,
        y+offset.y-.18,y+offset.y+.94,'smooth',{noGrip:true}))

      // The intact survey wall is the back of three recessed, closed bays.
      for(const u of [-4.15,0,4.15]){
        piece(u,.0925,2.6,.185,1.36,4.87,slate,true)
        piece(u,.21,2.58,.05,4.09,4.18,'#989c97')
        piece(u,.21,.035,.05,1.36,4.09,iron)
        for(const sign of sides){
          piece(u+sign*.095,.225,.03,.08,2.19,2.83,'#ccc7b6')
          piece(u+sign*1.375,.315,.15,.63,1.36,4.78,ash,true)
          piece(u+sign*1.435,.345,.27,.69,4.78,4.87,edge)
        }
        for(let k=0;k<16;k++){
          const p=(n,r,v)=>pt(u+r*Math.cos(n*Math.PI/16),4.87+r*Math.sin(n*Math.PI/16),v)
          tri(pt(u,4.87,.185),p(k,1.3,.185),p(k+1,1.3,.185),slate)
          quad(p(k,1.3,.63),p(k,1.53,.63),p(k+1,1.53,.63),p(k+1,1.3,.63),k%2?edge:ash)
          quad(p(k,1.3,.185),p(k,1.3,.63),p(k+1,1.3,.63),p(k+1,1.3,.185),shadow)
        }
        piece(u,.69,.23,.12,6.16,6.52,edge)
        piece(u,.135,2.87,.27,6.54,7.44,ash)
        piece(u,.29,2.61,.04,6.65,7.33,shadow)
      }
      for(const sign of sides)for(const at of [2.075,6.23,7.18]){
        const u=sign*at
        piece(u,.45,.59,.9,1.36,7.79,ash,true)
        for(const [lo,hi,w] of [[1.36,1.61,.87],[2.38,2.52,.86],[7.38,7.69,.79]])
          piece(u,.97,w,.14,lo,hi,edge)
      }
      piece(0,.475,15.32,.95,7.79,8.05,edge)
      piece(0,.355,15.1,.71,8.05,9.38,ash)
      piece(0,.765,8,.11,8.29,9.15,edge)
      piece(0,.52,15.65,1.04,9.38,9.76,shadow)
      for(let k=-15;k<=15;k++)piece(k*.49,1.115,.24,.15,9.41,9.72,edge)
      piece(0,.67,15.9,1.34,9.76,9.98,edge)
      const left=pt(-7.95,9.98,1),right=pt(7.95,9.98,1),peak=pt(0,12.54,1)
      tri(left,right,peak,ash)
      tri(pt(0,12.54,0),pt(7.95,9.98,0),pt(-7.95,9.98,0),ash)
      for(const sign of sides){
        const e=sign*7.95
        const side=[pt(e,9.98,1),peak,pt(0,12.54,0),pt(e,9.98,0)]
        if(sign>0)side.reverse()
        quad(...side,slate)
      }
    }}
  Object.assign(hall,handmade,{name:'Meiji Kotokan',anchor:{x,z},campusArt:art,
    height:9.98,levels:1,shape:'flat',pitched:false,unknown:false,colour:brick,tile:slate})
  const fits=data.treeFits
  if(fits)data.treeFits=(px,pz,r=0)=>{
    const dx=px-mx,dz=pz-mz,u=c*dx-s*dz,v=s*dx+c*dz
    return !(Math.abs(u)<7.55+r&&v>=-r&&v<4.55+r)&&fits(px,pz,r)
  }
}
