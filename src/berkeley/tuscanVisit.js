import {handmade} from './handmade.js'

// Coordinates in each survey are metres relative to the model threshold.
export function mount(data,frame,site,layout,build){
  const {id,name,origin,anchors,shift=[0,0],height,source,rise=0}=site
  const [lat,lon,c,s]=origin,[a,b]=frame.position(lat,lon)
  let host
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(!h.rim?.[0]||!anchors.every(([u,v])=>h.rim[0].some(([x,z])=>Math.hypot(x-a-u,z-b-v)<1.1)))continue
    if(host||h.lift||h.part||h.authored||h.protected||h.campusArt||h.model||h.profile||h.residence||h.tiered)return
    host=h
  }
  if(!host)return
  const X=a+shift[0],Z=b+shift[1],angle=-Math.atan2(s,c)
  const world=(x,z)=>[X+c*x-s*z,Z+s*x+c*z]
  const local=(x,z)=>[c*(x-X)+s*(z-Z),c*(z-Z)-s*(x-X)]
  const rooms=[],blocks=[],slabs=[],entries=[]
  function slab(x,z,w,d,y){slabs.push({x,z,w,d,y})}
  function room(name,x,z,w,d,y=0){
    rooms.push({id:id+'-r'+rooms.length,name,kind:'hall',x:x-w/2,z:z-d/2,w,d})
    slab(x,z,w,d,y)
  }
  function block(x,z,w,d,h=height){blocks.push({x,z,w,d,h})}
  function entry(x,z,width,reverse=false){
    const [u,v]=world(x,z)
    entries.push({x,z,width,door:{x:u,z:v,width,length:width,normal:angle+(reverse?Math.PI:0),thresholdDepth:.15,primary:!entries.length}})
  }
  layout({room,block,slab,entry})
  const door=entries[0].door
  const plans=[{id:'PT',building:id,revision:1,floorLabel:'PT',y:0,rooms,estimated:true,partial:true,
    trainingEligible:false,source,doors:entries.map(e=>[e.x,e.z,e.width,0]),windows:[],furniture:[],
    features:entries.map(({x,z},i)=>({id:id+'-'+i,kind:'exit',name,x,z,publicEntry:true,outdoors:true,to:[]})),
    footprints:blocks.map(({x,z,w,d,h})=>({kind:h>1.8?'partition':'furniture',
      points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]}))}]
  const obstacles=blocks.map(({x,z,w,d,h})=>[x,0,z,w,h,d])
  const inside=(r,x,z)=>Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2
  slabs.sort((a,b)=>b.y-a.y)
  let floor,terrain
  const art={id,door,entryId:id+'-0',approach:14,plans,
    wall(){},
    roof(h,cap){
      // footprint() triangulates a fresh generic deck for each streamed shell.
      // The model supplies the roof. Keep the ring and its collision sampler.
      if(Array.isArray(h.faces))h.faces.length=0
      return {clipped:true,height:()=>cap}
    },
    splitContact:()=>true,
    blockedAt(p,q){const [x,z]=local(p,q);return blocks.some(r=>inside(r,x,z))},
    walkAt(p,q){
      if(floor==null)return
      const [x,z]=local(p,q),r=slabs.find(r=>inside(r,x,z))
      if(r)return floor+r.y
    },
    mapAt(p,q,y){
      if(floor==null)return
      const [x,z]=local(p,q),feet=y+terrain(door.x,door.z)-floor
      if(feet<-.55||feet>3.45)return
      const room=rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(room)return {name,plans,obstacles,id:'PT',room:room.name,x,z,planAngle:-angle,outline:true}
    },
    interior(h,{ground,offset,store,solid}){
      terrain=ground
      floor=ground(...world(entries[0].x,entries[0].z+(rise?8.86:0)))+.05+rise
      for(const e of entries)h.doors.push({...e.door,y:floor})
      if(!store||!offset)return
      function contact({x,z,w,d},lo,hi,kind,stair=false){
        const [u,v]=world(x,z)
        store.add(solid(offset.x+u,offset.z+v,w/2,d/2,angle,offset.y+floor+lo,offset.y+floor+hi,kind,{noGrip:true,stair}))
      }
      for(const r of blocks)contact(r,-rise-.3,r.h,'smooth')
      for(const r of slabs)contact(r,-rise-1,r.y,'roof',r.y!==0)
    },
    drawElevation(h,{i,T,parent}){
      if(i!==0)return true
      const root=new T.Group()
      root.name=id
      root.rotation.y=angle
      root.position.set(X,floor??h.base+rise,Z)
      build(T,root)
      parent.add(root)
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        const owned=new Set()
        root.traverse(m=>{
          if(m.isInstancedMesh)owned.add(m)
          if(m.geometry)owned.add(m.geometry)
          for(const mat of [m.material].flat())if(mat){
            owned.add(mat)
            for(const t of Object.values(mat))if(t?.isTexture)owned.add(t)
          }
        })
        for(const resource of owned)resource.dispose()
      })
      return true
    }}
  Object.assign(host,handmade,{name,campusArt:art,anchor:door,height,levels:1,shape:'flat',
    pitched:false,unknown:false,colour:'#ac987c',tile:'#975941'})
}
