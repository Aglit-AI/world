import {installed,replaceDefault} from '../outline.js'

// Blake rear courts. Aerial: narrow brown roof west, pale membrane east.
// Street trees and front houses hide the rear elevations. Storeys, openings,
// timber finishes and garden edges are inferred. No street garages or signs.
const sites=[
  [819915566,37.863365,-122.2622017,37.863383,-122.2620597,7.5],
  [819915634,37.8634174,-122.2620343,37.8634339,-122.2618884,9.16]
]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  for(const [id,lat,lon,endLat,endLon,depth] of sites){
    const start=frame.position(lat,lon),end=frame.position(endLat,endLon)
    const near=([x,z],[u,v])=>Math.hypot(x-u,z-v)<1.15
    const matches=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1)continue
      const r=h.rim[0]
      if(r.length!==4)continue
      const a=r.findIndex(p=>near(p,start)),b=r.findIndex(p=>near(p,end))
      if(a<0||b<0||Math.abs(a-b)%2!==1)continue
      const dir=(b-a+4)%4
      const corners=[0,1,2,3].map(n=>r[(a+n*dir)%4])
      const [x,z]=corners[0],[u,v]=corners[1],w=Math.hypot(u-x,v-z)
      if(!corners.slice(2).every(([X,Z],k)=>near([X,Z],
        [corners[1-k][0]-(v-z)*depth/w,corners[1-k][1]+(u-x)*depth/w])))continue
      matches.push({cell,h,corners})
    }
    if(matches.length!==1)continue
    const [{cell,h,corners}]=matches
    if(installed(h)||h.entry||h.entryId||h.arrivalDoor||h.doors?.length||h.plan||
      h.steps||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||
      h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.lift||h.tiered||
      h.hidden||h.residence||h.protected||h.authored||h.reconstruction||h.campusArt||
      [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4))continue
    install(cell,h,corners,id)
  }
}

function install(cell,h,r,id){
  const east=id===819915634,levels=east?2:1,H=levels*3.05+.32
  const walls=r.map(([x,z],k)=>{
    const [u,v]=r[(k+1)%4],L=Math.hypot(u-x,v-z)
    return {x,z,L,c:(u-x)/L,s:(v-z)/L,yaw:Math.atan2(z-v,u-x)}
  })
  const door=walls[0].L*(east ? .27 : .73)
  function blockedAt(X,Z){
    return walls.some(({x,z,c,s,L},k)=>{
      const a=(X-x)*c+(Z-z)*s,d=(Z-z)*c-(X-x)*s
      if(k===0&&Math.abs(a-door)<.69)return false
      if(k===0&&Math.abs(Math.abs(a-door)-.78)<.12&&d>-.1&&d<.68)return true
      return a>=-.1&&a<=L+.1&&Math.abs(d)<.12
    })
  }
  function draw(b,{box,tri,ground}){
    const wood=east?'#d6c8af':'#956550',trim=east?'#ede6d6':'#d7b894'
    const edge='#493e39',roof=east?'#b6b6b2':'#825545'
    function slab(y,color){
      const p=r.map(([x,z])=>[x,b.base+y,z])
      for(const k of [1,2]){
        tri(p[0],p[k],p[k+1],color)
        tri(p[k+1],p[k],p[0],color)
      }
    }
    slab(0,'#98836c')
    slab(H-.19,roof)
    walls.forEach(({x,z,c,s,L,yaw},k)=>{
      function part(a,y,d,w,t,l,color){
        box(x+c*a-s*d,b.base+y,z+s*a+c*d,w,t,l,yaw,color)
      }
      const front=k===0
      function wall(a,w,y,t){
        part(a,y,0,w,t,.17,wood)
      }
      if(front){
        wall((door-.78)/2,door-.78,H/2,H)
        wall((L+door+.78)/2,L-door-.78,H/2,H)
        wall(door,1.56,2.32+(H-2.32)/2,H-2.32)
        for(const side of [-1,1])part(door+side*.78,1.16,.26,.13,2.32,.72,edge)
        part(door,2.34,.06,1.86,.12,1.22,edge)
        part(door,.025,.32,1.55,.05,.84,'#aa9983')
        part(door-.61,1.06,1.12,.08,2.12,1.02,'#734637')
      }else wall(L/2,L,H/2,H)
      part(L/2,-.4,0,L,.8,.18,'#81776d')
      part(L/2,H-.11,0,L+.11,.24,.25,edge)
      part(L/2,H+.025,0,L+.18,.055,.32,trim)
      for(let f=0;f<levels;f++){
        const y=f*3.05
        if(f)part(L/2,y,0,L,.16,.24,trim)
        for(const q of (front?[.105,.27,.5,.73,.895]:k===2?[.18,.5,.82]:[.28,.72])){
          const a=q*L
          if(front&&!f&&Math.abs(a-door)<1.58)continue
          const w=k%2 ? .93 : 1.39
          part(a,y+1.64,-.105,w+.16,1.51,.09,trim)
          part(a,y+1.64,-.16,w,1.35,.04,'#43565a')
          part(a,y+1.64,-.2,.045,1.36,.055,trim)
          part(a,y+1.85,-.2,w,.05,.055,trim)
          part(a,y+.87,-.18,w+.26,.085,.28,edge)
        }
      }
      if(!front)return
      for(const q of (east?[.33,.66]:[.17,.39,.61,.83])){
        part(q*L,H-.055,2.2,.27,.29,.29,'#746b62')
        part(q*L,H+.1,2.2,.38,.045,.39,'#beb6a9')
      }
      if(!east)part(L/2,H-.12,4.7,L-.5,.16,.23,'#b28a71')
      const grade=(a,d)=>ground(x+c*a-s*d,z+s*a+c*d)-b.base
      for(let m=0;m<4;m++){
        const d=-.34-m*.64
        part(door,grade(door,d)+.018,d,1.46,.045,.61,'#a59c89')
      }
      for(const q of [.11,.89]){
        const a=q*L,y=grade(a,-.62)
        part(a,y+.06,-.62,2.23,.15,.86,'#614b39')
        for(let n=-2;n<=2;n++){
          const height=.42+.21*Math.cos(n*3+id)
          part(a+n*.39,y+.14+height/2,-.63+.09*Math.sin(n),.49,height,.61,
            n%2?'#496040':'#657542')
        }
      }
    })
  }
  replaceDefault(cell,h,{id:'blake-rear-'+id,height:H,draw,blockedAt})
}
