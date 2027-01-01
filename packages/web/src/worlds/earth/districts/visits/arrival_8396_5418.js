// Nieuwe Leuvebrug, bridge keeper's house. OSM 255340128, BAG 0599100000050250.
// 3DBAG horizontal roof 11.83 m NAP, ground 6.07. West and north elevations:
// July 2018 Street View and Wikimedia Commons photo 27962865 (July 2013).
import {handmade,preserved} from '../handmade.js'

const id='w255340128',name='Nieuwe Leuvebrug'
const brick='#473933', enamel='#ebe6d7', aluminium='#b4b6b1', seam='#777972'
const marks=[[134,1502],[137,1522],[152,1520],[148,1500]]

export function apply(data,frame,key,i,j){
  if(i!==8396||j!==5418)return
  const targets=marks.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span])
  let match
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(r?.length!==4)continue
    const corners=targets.map(([x,z])=>r.findIndex(([a,b])=>Math.hypot(a-x,b-z)<.22))
    if(corners.includes(-1)||new Set(corners).size!==4)continue
    if(match||h.rim.length!==1||preserved(h)||h.authored||h.campusArt||h.edited||
      h.model||h.profile||h.part||h.lift||h.tiered||h.reviewedShell||h.surveyHeight||
      h.openings?.length||h.interior||h.anchor||h.arrivalDoor||h.design||h.styleInfo?.spec||
      h.metadata?.historic||h.name||h.height>6||data.authoredSpans?.some(s=>s.matchesSpan?.(h)))return
    match={h,r,corners}
  }
  if(!match)return
  const {h,r,corners}=match
  const edges=corners.map((a,k)=>(a+1)%4===corners[(k+1)%4]?a:corners[(k+1)%4])
  const points=corners.map(n=>r[n])
  const art=bridgeHouse(points,edges)
  if(!art)return
  Object.assign(h,handmade,{name,campusArt:art,anchor:art.door,levels:2,height:5.76,
    unknown:false,shape:'flat',pitched:false,colour:brick,tile:'#686b69'})
}

function bridgeHouse(points,edges){
  // The west sill runs south. Positive local z points onto the pavement.
  const [[X,Z],[U,V]]=points
  const w=Math.hypot(U-X,V-Z),yaw=Math.atan2(Z-V,U-X)
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[c*(x-X)-s*(z-Z),s*(x-X)+c*(z-Z)]
  const depth=-local(...points[3])[1]
  if(w<6.7||w>8.1||depth<4.7||depth>5.8)return
  const half=.61, inset=.48, ends=.52, floorLift=.045
  const slots=[w*.275,w*.725]
  const doors=slots.map((x,k)=>{
    const [u,v]=world(x,-inset)
    return {id:id+'-west-'+k,x:u,z:v,normal:yaw,length:2*half,primary:k===0}
  })
  const obstacles=slots.map(x=>[x+half-.025,0,-inset-half,.048,2.06,2*half])
  const plans=[{id:'1',floorLabel:'1',building:id,revision:1,y:0,partial:true,estimated:true,
    trainingEligible:false,obstacles,features:doors.map((d,i)=>({id:d.id,kind:'exit',name,
      x:slots[i],z:-inset,publicEntry:true,outdoors:true})),
    doors:slots.map(x=>[x,-inset,half*2,0]),footprints:[],furniture:[],
    rooms:[{id:'base',kind:'hall',name,x:ends,z:inset-depth,w:w-2*ends,d:depth-2*inset}]}]
  let floor,ground
  function walkAt(u,v){
    if(floor==null)return
    const [x,z]=local(u,v)
    if(x<ends||x>w-ends||z< -depth+inset)return
    if(z<=-inset)return floor
    if(z<=0&&slots.some(m=>Math.abs(m-x)<=half))
      return floor+(ground(...world(x,0))-floor)*(1+z/inset)
  }
  function blockedAt(u,v){
    const [x,z]=local(u,v)
    return x>0&&x<w&&z<0&&z> -depth&&walkAt(u,v)==null
  }
  return {id,name,door:doors[0],entryId:doors[0].id,edgeHall:true,approach:2,
    walkAt,blockedAt,paved:(x,z)=>walkAt(x,z)!=null,
    plans,
    mapAt(u,v,y){
      if(floor==null||walkAt(u,v)==null)return
      const [x,z]=local(u,v)
      if(z> -inset||!Number.isFinite(y)||Math.abs(y+ground(doors[0].x,doors[0].z)-floor)>1.25)return
      return {name,building:id,plans,id:'1',x,z,room:name,obstacles,outline:true,
        planAngle:-yaw,partial:true,trainingEligible:false}
    },
    wall(){},roof(){return false},
    splitContact(i,wall){
      if(i!==edges[0])return false
      let prev=0
      for(const x of slots){
        wall(...world(prev,0),...world(x-half,0))
        prev=x+half
      }
      wall(...world(prev,0),U,V)
      return true
    },
    interior(b,{ground:g,store,offset,solid,box,tri}){
      ground=g
      floor=b.base+floorLift
      const [x,z]=world(w/2,-depth/2)
      box(x,floor-.09,z,w-2*ends,.18,depth-2*inset,yaw,'#827c71')
      if(store&&offset)store.add(solid(x+offset.x,z+offset.z,w/2-ends,depth/2-inset,
        yaw,offset.y+floor-.18,offset.y+floor,'roof'))
      if(store&&offset)for(const [a,y,b,l,h,d] of obstacles){
        const [u,v]=world(a,b)
        store.add(solid(u+offset.x,v+offset.z,l/2,d/2,yaw,offset.y+floor+y,offset.y+floor+y+h,'smooth'))
      }
      for(const center of slots){
        const corners=[]
        for(const a of [center-half,center+half]){
          const [u,v]=world(a,0),[p,q]=world(a,-inset)
          corners.push([u,g(u,v)+.006,v],[p,floor,q])
        }
        const [a,b,c,d]=corners
        tri(a,c,d,aluminium);tri(a,d,b,aluminium)
      }
    },
    drawElevation(b,{i,box,glassSheet,base,tri}){
      const side=edges.indexOf(i)
      if(side<0)return false
      const [a,f]=points[side],[u,v]=points[(side+1)%4]
      const length=Math.hypot(u-a,v-f),angle=Math.atan2(f-v,u-a)
      const C=Math.cos(angle),S=Math.sin(angle)
      const pt=(x,y,z)=>[a+C*x+S*z,base+y,f-S*x+C*z]
      const bar=(x,y,z,l,h,d,col)=>box(...pt(x,y,z),l,h,d,angle,col)
      const mid=length/2
      // A continuous projecting sill, enamel panels, recessed glass and stepped coping.
      bar(mid,2.35,-.17,length,.22,.44,enamel)
      bar(mid,2.82,-.065,length,.72,.14,enamel)
      bar(mid,3.18,0,length,.065,.13,aluminium)
      bar(mid,5.46,-.065,length,.46,.16,enamel)
      bar(mid,5.49,.019,length,.022,.025,seam)
      bar(mid,5.705,-.045,length+.1,.11,.2,aluminium)
      const count=side%2?5:7
      for(let n=0;n<=count;n++){
        const x=.045+(length-.09)*n/count
        bar(x,4.2,-.05,.064,2.08,.12,aluminium)
        bar(x,2.82,.01,.022,.67,.02,aluminium)
        if(n===count)break
        const next=.045+(length-.09)*(n+1)/count
        glassSheet(pt(x,3.2,-.075),pt(next,3.2,-.075),2.04)
        if(side===3&&(n===1||n===3))bar((x+next)/2,4.92,-.04,next-x,.055,.1,enamel)
      }
      if(side===0){
        for(const x of [length/4,3*length/4]){
          bar(x,5.17,.1,length/2-.04,.12,.25,seam)
          bar(x,4.94,.13,length/2-.08,.36,.035,'#174991')
          bar(x,4.76,.13,length/2-.06,.045,.05,'#102d61')
        }
        b.doors.push(...doors.map(d=>({...d,y:base+floorLift})))
        const [x,z]=world(w/2,-depth/2)
        box(x,base+2.33,z,w,.18,depth,yaw,enamel)
      }
      // Brick plinth with through-cut circular lights. The glass is behind
      // the annulus, never over an opaque wall.
      const start=side%2?inset:ends
      let cursor=start
      const wall=(l,r)=>{if(r>l)bar((l+r)/2,1.04,-inset-.08,r-l,2.42,.16,brick)}
      function light(x){
        const y=1.67,R=.32,r=.198
        wall(cursor,x-R)
        bar(x,(y-R-.17)/2,-inset-.08,2*R,y-R+.17,.16,brick)
        bar(x,(y+R+2.25)/2,-inset-.08,2*R,2.25-y-R,.16,brick)
        for(let k=0;k<24;k++){
          const rad=(j,border)=>{
            const t=j*Math.PI/12,A=Math.cos(t),B=Math.sin(t)
            const scale=border===0?R/Math.max(Math.abs(A),Math.abs(B)):border
            return pt(x+A*scale,y+B*scale,-inset+(border===r ? .025 : 0))
          }
          for(const [inner,outer,col] of [[r,R,enamel],[R,0,brick]]){
            const p=rad(k,inner),q=rad(k,outer),t=rad(k+1,outer),m=rad(k+1,inner)
            tri(p,q,t,col);tri(p,t,m,col)
          }
        }
        glassSheet(pt(x-r,y-r,-inset-.03),pt(x+r,y-r,-inset-.03),2*r)
        cursor=x+R
      }
      if(side===0){
        for(const x of slots){
          if(x>mid)light(mid)
          wall(cursor,x-half)
          bar(x,2.19,-inset-.08,half*2,.12,.16,enamel)
          for(const dir of [-1,1])bar(x+dir*(half+.035),1.08,-inset-.065,.07,2.16,.22,enamel)
          // Open leaf parked along the inner jamb, clear of the sill.
          bar(x+half-.025,1.08,-inset-half,.048,2.06,2*half,enamel)
          bar(x+half-.07,1.03,-inset-1.04,.06,.05,.16,seam)
          cursor=x+half
        }
      }else if(side!==2){
        light(mid-.79);light(mid+.79)
      }
      wall(cursor,length-start)
      return true
    }}
}
