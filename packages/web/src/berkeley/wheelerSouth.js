// Wheeler Hall, campus-slot-122. Reviewed 2026-12-28. Keep the registered
// centre bay of model.json edge 8, not a second building or north B entry.
// https://dac.berkeley.edu/node/2070 (south mezzanine to auditorium)
// https://dac.berkeley.edu/sites/default/files/2022_0126_wc_routes.pdf
// Campus wheelchair guide, Facilities Services GIS, August 2023.
// https://odac.berkeley.edu/sites/default/files/styles/openberkeley_widgets_spotlight_full/public/general/wheelerentrance.jpg?itok=qDs9Yt9P
// https://odac.berkeley.edu/sites/default/files/styles/openberkeley_widgets_spotlight_full/public/general/wheelerbuilding.jpg?itok=O0sfhee5
// https://classrooms.berkeley.edu/classroom-database/wheeler-auditorium-0150
// Wood leaves, six lights each, kick plates, panel braces and fanlight
// observed. Dimensions and swing estimated from the existing lobby plan.
// Centre pair represents a public route, not a claim about the exact
// push-plate bay, ADA routing or the outdoor stair profile.
import * as T from 'three'
import {wheelerPortal} from '../worlds/earth/regions/us/berkeley/campusMap.js'
const {half,head,edge,jamb}=wheelerPortal,hingeX=half-jamb
// entranceSteps sets the landing 1.02 m above the underlying DEM.
function sill(ring,landing){
  const [a,b]=ring[edge],[u,v]=ring[edge+1],length=Math.hypot(u-a,v-b)
  const x=(a+u)/2,z=(b+v)/2
  return {x,z,c:(u-a)/length,s:(b-v)/length,y:landing,length}
}

// Never let a nearby path select a second glazed door in a solid wall.
export function wheelerFront(ring){
  const {x,z,c,s,length}=sill(ring)
  return {i:edge,a:x,c:z,nx:s,nz:c,l:length,yaw:Math.atan2(s,c)}
}

// Edge 8 contains thirteen separate surveyed spans. Intersect each one
// with the opening instead of dropping the complete centre segment.
export function wheelerShell(i,a,b,bottom,color,quad,ring,landing){
  if(i!==edge)return false
  const {x,z,c,s,y}=sill(ring,landing)
  const start=(a[0]-x)*c-(a[2]-z)*s,run=(b[0]-a[0])*c-(b[2]-a[2])*s
  if(run<=0)return false
  const lo=Math.max(0,(-half-start)/run),hi=Math.min(1,(half-start)/run)
  if(hi<=lo)return false
  const at=t=>a.map((v,j)=>v+t*(b[j]-v))
  const down=(p,h)=>[p[0],h,p[2]]
  const l=at(lo),r=at(hi)
  if(lo>0)quad(a,l,down(l,bottom),down(a,bottom),color)
  quad(l,r,down(r,y+head),down(l,y+head),color)
  quad(down(l,y-.025),down(r,y-.025),down(r,bottom),down(l,bottom),color)
  if(hi<1)quad(r,b,down(b,bottom),down(r,bottom),color)
  return true
}

export function wheelerContact(i,ring,landing,wall,store,offset,solid,top){
  if(i!==edge)return false
  const {x,z,c,s,y,length}=sill(ring,landing)
  const band=(a,w,lo,hi)=>store.add(solid(offset.x+x+c*a,offset.z+z-s*a,w/2,.18,
    Math.atan2(s,c),lo,hi,'smooth',{noGrip:true}))
  for(const k of [-1,1]){
    wall(x+k*2*c,z-k*2*s,x+k*c*length/2,z-k*s*length/2)
    band(k*(half+2)/2,2-half,-Infinity,top)
  }
  band(0,2*half,-Infinity,offset.y+y-.025)
  band(0,2*half,offset.y+y+head,top)
  return true
}

export function wheelerPair(b,ring,parent,contact){
  const {x,z,c,s,y}=sill(ring,b.landing),normal=Math.atan2(s,c)
  const root=new T.Group(),contacts=[],moves=[]
  root.name='Wheeler · south mezzanine'
  root.position.set(x,y,z)
  root.rotation.y=normal
  parent.add(root)
  const cube=new T.BoxGeometry()
  const finish=new T.MeshStandardMaterial({roughness:.57})
  const glass=new T.MeshStandardMaterial({color:0xa4c3cf,transparent:true,opacity:.26,
    roughness:.15,depthWrite:false})
  const oak=0xb5723c,dark=0x694022,brass=0xbb955a
  function batch(group,rows,material){
    const mesh=new T.InstancedMesh(cube,material,rows.length),pose=new T.Object3D()
    rows.forEach(([a,h,d,w,t,r,color,roll=0],j)=>{
      pose.position.set(a,h,d)
      pose.scale.set(w,t,r)
      pose.rotation.z=roll
      pose.updateMatrix()
      mesh.setMatrixAt(j,pose.matrix)
      if(color)mesh.setColorAt(j,new T.Color(color))
    })
    mesh.userData={glass:material===glass,lightSource:false}
    mesh.receiveShadow=material!==glass
    group.add(mesh)
  }
  const frame=[[0,head-.07,.04,2*half,.14,.23,dark]]
  for(const k of [-1,1]){
    frame.push([k*(hingeX+jamb/2),1.31,.04,jamb,head-.14,.23,dark])
    const hinge=new T.Group(),w=hingeX-.006,m=-k*w/2
    hinge.position.set(k*hingeX,0,.045)
    root.add(hinge)
    const bars=[[m,.45,0,w,.86,.086,oak],[m,.123,.049,w,.21,.015,brass],
      [m,2.55,0,w,.12,.086,oak],[m,1.685,0,.047,1.61,.08,oak]]
    for(const side of [-1,1]){
      bars.push([m+side*.507,1.685,0,.10,1.61,.086,oak],
        [m,1.685+side*.267,0,.92,.042,.08,oak],
        [m,.55,.053,.96,.044,.02,dark,side*.51],
        [-k*.993,1.067,side*.069,.036,.31,.052,brass])
    }
    batch(hinge,bars,finish)
    batch(hinge,[[m,1.685,0,.92,1.61,.018]],glass)
    if(!contact)continue
    const q=contact(x+k*hingeX*c,z-k*hingeX*s,w,.13,normal,y,y+2.61,2.6)
    contacts.push(q)
    const hx=q.x+.045*s,hz=q.z+.045*c
    moves.push(t=>{
      const a=k*t*Math.PI/2
      hinge.rotation.y=a
      q.c=Math.cos(normal+a);q.s=Math.sin(normal+a)
      q.x=hx+m*q.c;q.z=hz-m*q.s
    })
    contacts.push(contact(x+k*(hingeX+jamb/2)*c,z-k*(hingeX+jamb/2)*s,jamb,.23,normal,y,y+head))
  }
  batch(root,frame,finish)
  if(contact)contacts.push(contact(x,z,2*hingeX,.23,normal,y+head-.14,y+head))
  const setEntranceProgress=t=>{for(const move of moves)move(t)}
  setEntranceProgress(0)
  const door={id:wheelerPortal.id,x,z,y,primary:true,normal,length:2*half,
    side:wheelerPortal.side,approach:b.entry.approach,doorType:'hinged',
    glazedEntry:true,openShell:true,floorId:wheelerPortal.floorId}
  // Live contacts belong to the mounted pair, never to cloned previews.
  if(contact)Object.defineProperties(door,{
    wheelerContacts:{value:contacts},setEntranceProgress:{value:setEntranceProgress}
  })
  b.doors.push(door)
}
