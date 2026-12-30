// Open archaeological floors. Terrain-conforming paving and contacts share
// each site's local metres. The seating and surviving masonry are obstacles;
// worn thresholds, drain covers and foundation traces are traversable.
import {handmade} from '../handmade.js'
import {pave} from '../pavement.js'

export function excavate(data,frame,site,build){
  const {id,name,origin,ring,rooms,gate,source,seed}=site
  const [lat,lon,angle]=origin,[X,Z]=frame.position(lat,lon)
  const c=Math.cos(angle),s=Math.sin(angle)
  const world=(x,z)=>[X+x*c+z*s,Z-x*s+z*c]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(z-Z)*c+(x-X)*s]
  const rim=ring.map(p=>world(...p))
  const x=rim.reduce((v,p)=>v+p[0],0)/rim.length,z=rim.reduce((v,p)=>v+p[1],0)/rim.length
  const size=Math.abs(rim.reduce((v,[a,b],i)=>{
    const [u,w]=rim[(i+1)%rim.length]
    return v+(a-X)*(w-Z)-(b-Z)*(u-X)
  },0))/2
  function inside(u,v){
    let on=false
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i],[d,e]=ring[j]
      if((b>v)!==(e>v)&&u<(d-a)*(v-b)/(e-b)+a)on=!on
    }
    return on
  }
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.campusArt?.id===id||(!h.lift&&inside(...local(h.x,h.z))))return
  }
  const [gx,gz,width,yaw]=gate,[dx,dz]=world(gx,gz)
  const door={x:dx,z:dz,width,length:width,normal:angle+yaw,primary:true,thresholdDepth:.22}
  const blocks=[],floors=[],drums=[],hits=[]
  let state=seed
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  const pick=items=>items[Math.floor(random()*items.length)]
  const limestone=['#c4aa89','#e4ceae','#ceb48f','#ad947a','#e0c7a0']
  const marble=['#e0d9c8','#ccc4b2','#eee4ce','#c6bbaa','#d4cabe']
  function block(a,b,w,d,lo,h,color,solid=false){
    blocks.push([a,b,w,d,lo,h,color])
    if(solid)hits.push([a,b,w,d,h+lo])
  }
  function floor(a,b,w,d,color,level=.054){floors.push([a,b,w,d,color,level])}
  function course(a,b,w,d,h,palette=limestone){
    const along=w>d,l=along?w:d,n=Math.ceil(l/1.13)
    const courses=Math.max(1,Math.ceil(h/.38))
    for(let j=0;j<courses;j++){
      let t=-l/2
      for(let m=1;m<=n;m++){
        const end=m===n?l/2:l*(m/n-.5)+(.5-random())*.29
        const u=(end+t)/2,rise=h/courses
        const lift=j*rise,high=rise*(j===courses-1?.7+.3*random():1)
        block(a+(along?u:0),b+(along?0:u),along?end-t-.014:w,along?d:end-t-.014,
          lift-(j===0?.19:0),high+(j===0?.19:0)-.007,pick(palette))
        t=end
      }
    }
    if(h>.32)hits.push([a,b,w,d,h])
  }
  function drum(a,b,r,h,color=pick(marble)){
    drums.push([a,b,r,h,color])
    if(h>.32)hits.push([a,b,r*1.82,r*1.82,h])
  }
  function slabs(a,b,w,d,span=.93,palette=marble){
    const nx=Math.ceil(w/span),nz=Math.ceil(d/span),u=w/nx,v=d/nz
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
      floor(a-w/2+u*(i+.5),b-d/2+v*(j+.5),u-.016,v-.016,pick(palette),.067)
  }
  build({block,floor,course,drum,slabs,pick,random,limestone,marble})
  const plans=[{id:'G',building:id,revision:1,floorLabel:'G',y:0,source,estimated:true,
    trainingEligible:false,rooms:rooms.map(([x,z,w,d,name],i)=>({id:id+'-'+i,x,z,w,d,name,kind:'hall'})),
    doors:[[gx,gz,width,yaw]],windows:[],furniture:[],
    footprints:hits.map(([x,z,w,d])=>({kind:'partition',points:[
      [x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})),
    features:[{id:id+'-entry',name,kind:'exit',x:gx,z:gz,publicEntry:true,outdoors:true,to:[]}]}]
  const obstacles=hits.map(([x,z,w,d,h])=>[x,0,z,w,h,d])
  let terrain
  const east=rim.map(p=>p[0]),south=rim.map(p=>p[1])
  const floorMapBounds={minX:Math.min(...east),maxX:Math.max(...east),
    minZ:Math.min(...south),maxZ:Math.max(...south)}
  const art={id,door,plans,floorMapBounds,entryId:id+'-entry',approach:8,wall(){},splitContact:()=>true,
    roof(h,cap){
      h.faces.length=0
      const grade=(x,z)=>terrain?terrain(x,z)+.055:cap
      return {clipped:true,height:grade,contactBounds:{underside:h.base-12,top:h.base+12}}
    },
    blockedAt(p,q){
      const [a,b]=local(p,q)
      return inside(a,b)&&hits.some(([x,z,w,d])=>Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
    },
    walkAt(p,q){if(terrain&&inside(...local(p,q)))return terrain(p,q)+.055},
    mapAt(p,q,y){
      if(!terrain)return
      const [x,z]=local(p,q)
      if(!inside(x,z))return
      const height=y+terrain(dx,dz)-terrain(p,q)
      if(height<-.65||height>4)return
      const room=plans[0].rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      return {name,plans,obstacles,id:'G',room:room?.name||name,x,z,planAngle:-angle,outline:true}
    },
    interior(h,{ground,offset,store,solid}){
      terrain=ground
      h.doors.push({...door,y:ground(dx,dz)+.055})
      if(!store||!offset)return
      for(const [x,z,w,d,high] of hits){
        const [u,v]=world(x,z),bottom=ground(u,v)+offset.y
        store.add(solid(offset.x+u,offset.z+v,w/2,d/2,angle,bottom-.2,bottom+high,'smooth',{noGrip:true}))
      }
    },
    drawElevation(h,{i,tri,quad,box}){
      if(i!==0)return true
      const ground=terrain??(()=>h.base)
      for(const [a,b,w,d,color,rise] of floors){
        const point=(x,z)=>{const [u,v]=world(x,z);return [u,ground(u,v)+rise,v]}
        pave([point(a-w/2,b-d/2),point(a-w/2,b+d/2),point(a+w/2,b+d/2),point(a+w/2,b-d/2)],rise,color,ground,tri)
      }
      for(const [x,z,w,d,lo,height,color] of blocks){
        const [u,v]=world(x,z)
        box(u,ground(u,v)+lo+height/2,v,w,height,d,angle,color)
      }
      for(const [x,z,r,height,color] of drums){
        const [u,v]=world(x,z),y=ground(u,v)
        const point=(i,h)=>[u+r*Math.sin(i*Math.PI/10),y+h,v+r*Math.cos(i*Math.PI/10)]
        for(let n=0;n<20;n++){
          quad(point(n,-.2),point(n+1,-.2),point(n+1,height),point(n,height),color)
          tri([u,y+height,v],point(n,height),point(n+1,height),color)
        }
      }
      return true
    }}
  const cellKey=Math.floor(x/128)+','+Math.floor(z/128)
  if(!data.cells.has(cellKey))data.cells.set(cellKey,{houses:[],roads:[],rails:[],trees:[],sites:[]})
  const part=data.cells.get(cellKey)
  part.houses.push({...handmade,x,z,size,name,height:1,levels:1,lift:0,rim:[rim],unknown:false,
    shape:'flat',pitched:false,fittings:null,anchor:door,campusArt:art,colour:'#d5b793',tile:'#ab9578'})
  const inSite=(u,v)=>Math.abs(u-X)<96&&Math.abs(v-Z)<40&&inside(...local(u,v))
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(u,v,...args)=>inSite(u,v)||prior?.(u,v,...args)
  }
  ;(part.artTreeChecks??=[]).push(([u,v,kind])=>kind==='mapped'||!inSite(u,v))
}
