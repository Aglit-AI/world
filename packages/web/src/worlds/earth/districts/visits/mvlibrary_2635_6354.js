// map-ref: mvlibrary-pioneer
// Mountain View Public Library, 585 Franklin St. Checked 2026-12-28.
// © OpenStreetMap contributors, ODbL https://www.openstreetmap.org/way/148259758
// 2026-10-13. OpenFreeMap 20261220 tile 14/2635/6354 simplifies both sills.
// https://www.openstreetmap.org/node/5019134254 Pioneer Park (path 513459669)
// https://www.openstreetmap.org/node/8701153696 Franklin (path 939295438)
// https://library.mountainview.gov/visit/hours-location?locale=es explicitly
// directs visitors to Pioneer Park in lieu of Franklin during tree work.
// City project 18-60, 2017-06-27, approval only, no dimensioned sheet found:
// https://mountainview.legistar.com/LegislationDetail.aspx?GUID=B4A3A9C7-D27F-4F06-9AC0-FE94817E4F50&ID=3088528
// https://www.omvna.org/wordpress/wp-content/uploads/OMVNA-November-2017.pdf#page=5
// First-floor children's area expanded to meet the lobby. Seating confirmed
// https://content.govdelivery.com/accounts/CAMOUNTAINVIEW/bulletins/3e91b31 (2025-07-12).
// Photo references, dates unknown, entrance and desk views:
// https://library.mountainview.gov/home/showpublishedimage/3210/638169803197700000
// https://s3-media0.fl.yelpcdn.com/bphoto/a5oyUQGUtIWTYQC5qEfH3w/l.jpg
// https://s3-media0.fl.yelpcdn.com/bphoto/0LOlBj20VL1TkJvhHhYBSQ/l.jpg
// Glass, botanical decoration, timber desk, shelves and pergola from photo
// descriptions. Exact children's side, partition line, door travel, lighting,
// grade and fittings inferred. No Street View or as-built survey. Partial level
// only: no access inferred to shop, stacks beyond the entry, stairs or upstairs.
// Preserve park art and the separate MVCPA owner in this tile.
// 232 · https://library.mountainview.gov/visit/childrens-services
// https://s3-media0.fl.yelpcdn.com/bphoto/kCMf63oNzQOwFgMSy8UOqQ/l.jpg
// https://s8.localdatacdn.com/ca/mountain-view/8741299/original/U7diw9U2kY.jpg
// Undated photo descriptions support a round wooden puzzle table and green
// chairs. Fitted positions, colours and dimensions, not an as-built survey.
import {G} from '../../../../core.js'
import {bindVisitSlab} from '../terrain.js'
import {handmade} from '../handmade.js'
import {roomContains} from '../../../../maps/submaps/access.js'
import {addBench} from '../../benches.js'
import {doorLeaf} from '../../../../mechanics/climb/solids.js'
import {LANTERN} from '../../../../characters/look/palette.js'

const name='Mountain View Public Library',id='mvlibrary'
const half=1.2,head=2.76,H=4.4,split=4,east=13,back=-11
const cream='#f2e7ce',stone='#cfb795',teal='#215c60',oak='#b67a42',fern='#639355'
function axis(x,z,a){
  const c=Math.cos(a),s=Math.sin(a)
  return {x,z,a,at:(u,v)=>[x+c*u+s*v,z-s*u+c*v],
    local:(X,Z)=>[c*(X-x)-s*(Z-z),s*(X-x)+c*(Z-z)]}
}
export function apply(data,frame,key,i,j){
  if(i!==2635||j!==6354)return
  const [cx,cz]=frame.position(37.3903045,-122.0834382)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.detailTier===1||b.campusArt||b.model||b.profile||
       b.part||b.lift||b.residence||b.tiered||!b.rim?.[0])continue
    const r=b.rim[0]
    function index(x,z){return r.findIndex(([u,v])=>Math.hypot(u-cx-x,v-cz-z)<1.45)}
    if(index(-42,29.6)<0||index(42.4,-18.3)<0||index(27,18.7)<0)continue
    // Order each frontage so local +z faces out. Retain original ring indices.
    function entrance(tag,l,h,lat,lon,run){
      const k=index(...l),n=index(...h)
      if(k<0||n<0)return
      const edge=(k+1)%r.length===n?k:(n+1)%r.length===k?n:-1
      if(edge<0)return
      const [x,z]=r[k],[u,v]=r[n],a=Math.atan2(z-v,u-x)
      const ref=axis(x,z,a),[mid]=ref.local(...frame.position(lat,lon))
      const end=Math.hypot(x-u,z-v)-mid
      if(Math.min(mid,end)<2.3)return
      return {...axis(...ref.at(mid,0),a),edge,tag,run,lo:-mid,hi:end,
        leaves:[-1,1].map(sign=>({sign,rect:[0,0,0,0,head,0]})),open:0}
    }
    const park=entrance('pioneer-park',[1.6,3.52],[18.68,12.54],37.3902511,-122.083365,5.4)
    const street=entrance('franklin',[-1.73,-41.08],[-16.43,-6.91],37.3904084,-122.0836026,10)
    if(!park||!street||park.lo> -4||park.hi<east)continue
    const art=library(park,street)
    if(data.mask){
      const prev=data.mask.paving
      data.mask.paving=(x,z)=>{
        for(const e of [park,street]){
          const [u,v]=e.local(x,z)
          if(Math.abs(u)<=1.8&&v>=0&&v<=e.run)return true
        }
        return !!prev?.(x,z)
      }
    }
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,levels:2,height:10.4,
      shape:'flat',unknown:false,pitched:false,colour:stone,tile:'#526958'})
    return
  }
}

function library(P,F){
  const entries=[P,F],obstacles=[],glass=[],seats=[
    {x:-11,z:-9.55,a:0},{x:-17,z:-9.55,a:0},{x:9,z:-1.32,a:Math.PI}
  ]
  const table={x:8.15,z:-4.7,r:.68,h:.69}
  for(const sign of [-1,1])seats.push({x:table.x+sign*2.15,z:table.z,
    a:-sign*Math.PI/2,w:.54,h:.43,sign})
  const lamps=[[-22,-6],[-13,-6],[-4,-6],[1,-4],[table.x,table.z]]
  const relative=(e,u,v)=>P.local(...e.at(u,v))
  const [fx,fz]=relative(F,0,0)
  const [du,dv]=relative(F,1,0)
  const west=z=>fx+(du-fx)*(z-fz)/(dv-fz)
  const front=-2.1,elbow=-4
  const polygon=[[west(back),back],[split,back],[split,0],[elbow,0],[elbow,front],[west(front),front]]
  const minX=Math.min(west(back),west(front))
  const rooms=[
    {id:'lobby',name:'Lobby',kind:'room',x:minX,z:back,w:split-minX,d:-back,visitRings:[polygon]},
    {id:'children',name:'Children’s Services',kind:'room',x:split,z:back,w:east-split,d:-back}
  ]
  const features=entries.map(e=>{
    const [x,z]=relative(e,0,0)
    return {id:id+'-'+e.tag,kind:'exit',name:e===P?'Pioneer Park':'Franklin Street',
      x,z,publicEntry:true,outdoors:true,to:[]}
  })
  const plan={id:'1',building:id,revision:2,floorLabel:'1',y:0,rooms,features,links:[],
    partial:true,estimated:true,trainingEligible:false,
    source:'https://www.omvna.org/wordpress/wp-content/uploads/OMVNA-November-2017.pdf#page=5',
    furniture:[],footprints:[],doors:[[0,0,2*half,0],[fx,fz,0,2*half],[split,-5.5,0,3.4]]}
  const plans=[plan],locate=(x,z)=>rooms.find(r=>roomContains(r,x,z))
  let floor,terrain,origin,last=performance.now()
  function move(e,leaf){
    const k=leaf.sign,a=k*e.open*Math.PI/2
    if(leaf.g)leaf.g.rotation.y=a
    leaf.move?.(0,0,a)
    const [x,z]=relative(e,k*(half-.6*Math.cos(a)),k*.6*Math.sin(a))
    const c=Math.abs(Math.cos(e.a-P.a+a)),s=Math.abs(Math.sin(e.a-P.a+a))
    const r=leaf.rect
    r[0]=x;r[2]=z;r[3]=half*c+.12*s;r[5]=half*s+.12*c
  }
  // Each walk meets its own terrain and shares its rendered triangle heights.
  function apron(e,u,v){
    const n=e.rows.length-1,i=Math.min(5,Math.max(0,Math.floor((u+1.8)/.6)))
    const j=Math.min(n-1,Math.max(0,Math.floor(v*n/e.run)))
    const a=(u+1.8)/.6-i,b=v*n/e.run-j
    const r=e.rows[j],s=e.rows[j+1]
    return (1-Math.max(a,b))*r[i]+Math.min(a,b)*s[i+1]+Math.abs(a-b)*(a>b?r[i+1]:s[i])
  }
  return {id,door:{x:P.x,z:P.z},entryId:features[0].id,approach:4.9,pitch:-.1,
    roof(){return false}, // retain the district's flat roof over the registered polygon
    wall(b,{x,z,u,v,l,box,wall,courtyard}){
      if(courtyard||l<1)return
      box((x+u)/2,wall-.3,(z+v)/2,l,.3,.32,-Math.atan2(v-z,u-x),cream)
    },
    splitContact(i){return entries.some(e=>e.edge===i)},
    tickEntry(X,Z){
      const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now
      for(const e of entries){
        const [u,v]=e.local(X,Z),target=Math.abs(u)<2.8&&Math.abs(v)<4.5?1:0
        if(target===e.open)continue
        e.open+=Math.sign(target-e.open)*Math.min(Math.abs(target-e.open),dt*3.6)
        for(const leaf of e.leaves)move(e,leaf)
      }
    },
    walkAt(X,Z){
      if(floor==null)return
      for(const e of entries){
        const [u,v]=e.local(X,Z)
        if(Math.abs(u)<=1.8&&v>=0&&v<=e.run)return apron(e,u,v)
      }
      if(locate(...P.local(X,Z)))return floor
    },
    mapAt(X,Z,y){
      if(floor==null||Math.abs(y+terrain(P.x,P.z)-floor)>.65)return
      const [x,z]=P.local(X,Z),r=locate(x,z)
      if(!r||z>=0||F.local(X,Z)[1]>=0)return
      return {name,id:'1',room:r.name,plans,x,z,planAngle:-P.a,obstacles,outline:true}
    },
    interior(b,{box,tri,ground,offset,store,solid,parent}){
      origin=offset;terrain=ground
      obstacles.length=glass.length=plan.furniture.length=plan.footprints.length=0
      floor=b.base+.09
      for(let x=Math.floor(minX);x<=east;x+=.5)for(let z=back;z<=0;z+=.5)
        if(locate(x,z))floor=Math.max(floor,ground(...P.at(x,z))+.09)
      for(const e of entries)for(let i=-3;i<=3;i++)
        floor=Math.max(floor,ground(...e.at(i*.6,0))+.09)
      // Keep the plane of each mask in its own frontage frame. Cover only
      // the supported interior rectangles, leaving the oblique return alone.
      const axes=e=>[e.x,e.z,Math.cos(e.a),Math.sin(e.a)]
      bindVisitSlab(ground,parent,axes(P),[[elbow,east,0,-back],
        [Math.max(west(back),west(front)),elbow,-front,-back]])
      function point(A,x,z,h){
        const [X,Z]=A.at(x,z)
        return [X,h,Z]
      }
      function quad(a,b,c,d,color){tri(a,b,c,color);tri(a,c,d,color)}
      function put(x,z,w,d,y,h,color,a=0){
        box(...point(P,x,z,floor+y+h/2),w,h,d,P.a+a,color)
      }
      function hit(x,z,w,d,y,h,a=0,extra={}){
        if(!store||!offset)return
        const [X,Z]=P.at(x,z)
        store.add(solid(offset.x+X,offset.z+Z,w/2,d/2,P.a+a,
          offset.y+floor+y,offset.y+floor+y+h,'smooth',{noGrip:true,...extra}))
      }
      function furniture(x,z,w,d,h,color,cushion=0){
        put(x,z,w,d,0,h-cushion,color)
        hit(x,z,w,d,0,h)
        obstacles.push([x,0,z,w,h,d])
        plan.furniture.push([x,z,w,d])
      }
      function wall([x,z],[u,v],window=false){
        const w=Math.hypot(u-x,v-z),a=Math.atan2(z-v,u-x)
        const X=(x+u)/2,Z=(z+v)/2,dx=.09*Math.sin(a),dz=.09*Math.cos(a)
        hit(X,Z,w,.18,-.35,H+.35,a)
        plan.footprints.push({kind:'partition',points:[[x-dx,z-dz],[u-dx,v-dz],[u+dx,v+dz],[x+dx,z+dz]]})
        const n=Math.ceil(w/.36)
        for(let i=0;i<n;i++){
          const f=(i+.5)/n
          obstacles.push([x+f*(u-x),0,z+f*(v-z),Math.abs(u-x)/n+2*Math.abs(dx),H,Math.abs(v-z)/n+2*Math.abs(dz)])
        }
        if(!window){
          put(X,Z,w,.18,.18,H-.18,cream,a)
          put(X,Z,w,.18,0,.18,oak,a)
          return
        }
        put(X,Z,w,.18,-.35,.53,stone,a)
        put(X,Z,w,.18,3.4,H-3.4,cream,a)
        const bays=Math.ceil(w/1.65)
        for(let j=0;j<=bays;j++){
          const t=(j/bays-.5)*(w-.1)
          put(X+t*Math.cos(a),Z-t*Math.sin(a),.1,.18,.18,3.22,teal,a)
          if(j===bays)continue
          const pitch=(w-.1)/bays,m=t+pitch/2
          const U=X+m*Math.cos(a),V=Z-m*Math.sin(a)
          put(U,V,pitch-.1,.18,head,.09,teal,a)
          glass.push([U,V,pitch-.1,.18,head-.18,a],[U,V,pitch-.1,head+.09,3.4-head-.09,a])
        }
      }
      // Both landings finish at floor (max sampled surface + .09).
      // Floor underside -.24. Walls end at the soffit H=4.40 below the
      // .23 upper slab, whose top is +4.63. Door heads +2.76. No stairs
      // in this route. The two exterior grid strips stop at their own sills.
      // Abutting trapezoid and rectangle, no overlapping floor faces.
      const bay=[[west(back),back],[west(front),front],[elbow,front],[elbow,back]]
      const main=[[elbow,back],[elbow,0],[east,0],[east,back]]
      for(const shape of [bay,main]){
        quad(...shape.map(([x,z])=>point(P,x,z,floor)),'#e5d5b8')
        quad(...shape.slice().reverse().map(([x,z])=>point(P,x,z,floor+H)),cream)
      }
      const mask=(X,Z)=>!!locate(...P.local(X-offset.x,Z-offset.z))
      hit(-7,-5,48,48,-.24,.24,0,{footprint:mask})
      hit(-7,-5,48,48,H,.23,0,{footprint:mask})
      wall([west(back)+.09,back],[east,back])
      wall([west(front)+.09,front],[elbow,front])
      wall([elbow,front+.09],[elbow,-.09])
      wall([east,back+.09],[east,-.09])
      wall([split,back+.09],[split,-7.2],true)
      wall([split,-3.8],[split,-.09],true)
      put(split,-5.5,.18,3.4,head,H-head,cream)
      hit(split,-5.5,.18,3.4,head,H-head)
      // Glazed partition with an unobstructed central passage. Flower stems
      // on the fixed panels only, original motifs rather than reproduced art.
      for(const z of [-10,-8.5,-2.9,-1.15]){
        put(split-.04,z,.02,.028,.18,1.3,fern)
        for(let j=0;j<6;j++){
          const a=j*Math.PI/3
          put(split-.045,z+.14*Math.cos(a),.02,.13,1.42+.14*Math.sin(a),.13,j%2?'#ed9548':'#f4c248')
        }
      }
      for(const e of entries){
        const a=e.a-P.a
        const lo=e===P?elbow:(back-fz)/(dv-fz),hi=e===P?east:(front-fz)/(dv-fz)
        for(const [l,r] of [[lo,-half],[half,hi]])wall(relative(e,l,0),relative(e,r,0),true)
        for(const [l,r] of [[e.lo,lo],[hi,e.hi]]){
          if(r-l<.001)continue
          const [x,z]=relative(e,(l+r)/2,0)
          put(x,z,r-l,.22,-5,H+5,stone,a)
          hit(x,z,r-l,.22,-5,H+5,a)
        }
        const [x,z]=relative(e,0,0)
        put(x,z,2*half,.2,head,H-head,teal,a)
        hit(x,z,2*half,.2,head,H-head,a)
        const [X,Z]=relative(e,(e.lo+e.hi)/2,0),w=e.hi-e.lo
        put(X,Z,w,.24,H,1.45,stone,a)
        put(X,Z,w,.24,H+3.45,b.eave-floor-H-3.45,stone,a)
        hit(X,Z,w,.24,H,b.eave-floor-H,a)
        put(X,Z,w,.24,H+1.45,2,'#628083',a)
        for(const leaf of e.leaves){
          const [U,V]=e.at(leaf.sign*half,0)
          if(store&&offset)leaf.move=doorLeaf(store,offset.x+U,offset.y+floor,offset.z+V,
            e.a+Math.PI/2,-leaf.sign*.6)
          move(e,leaf)
          obstacles.push(leaf.rect)
        }
        const n=Math.ceil(e.run/.5)
        e.rows=Array.from({length:n+1},(_,j)=>Array.from({length:7},(_,i)=>{
          const g=ground(...e.at((i-3)*.6,j*e.run/n))
          return Math.max(g+.025,floor+(g+.025-floor)*j/n)
        }))
        const vertex=(i,j)=>point(e,(i-3)*.6,j*e.run/n,e.rows[j][i])
        for(let j=0;j<n;j++)for(let i=0;i<6;i++)
          quad(vertex(i,j),vertex(i,j+1),vertex(i+1,j+1),vertex(i+1,j),(i+j)%2?'#c9b89e':'#cebea7')
        // Solid queries share the two triangles per cell used by walkAt.
        bindVisitSlab(ground,parent,axes(e),[[-1.8,1.8,-e.run,0]])
        if(store&&offset){
          const [X,Z]=e.at(0,e.run/2),ys=e.rows.flat()
          store.add(solid(offset.x+X,offset.z+Z,1.8,e.run/2,e.a,
            offset.y+Math.min(...ys)-.22,offset.y+Math.max(...ys),'roof',{
              noGrip:true,sampleTop:(x,z)=>apron(e,...e.local(x-offset.x,z-offset.z))+offset.y}))
        }
        if(e===F){
          for(const s of [-1,1]){
            const [u,v]=relative(e,2.22*s,2.7)
            put(u,v,.37,.37,-1,4.18,cream,a)
            hit(u,v,.37,.37,-1,4.18,a)
            const [X,Z]=relative(e,2.22*s,1.72)
            put(X,Z,.22,3.26,3.18,.2,teal,a)
            hit(X,Z,.22,3.26,3.18,.2,a)
          }
          for(let j=0;j<10;j++){
            const [u,v]=relative(e,0,.18+j*.34)
            put(u,v,5.2,.14,3.38,.21,teal,a)
            hit(u,v,5.2,.14,3.38,.21,a)
          }
        }
      }
      // Fitted service desk, low shelving and perimeter reading benches.
      // Keep the central Pioneer sightline open to the glazed partition.
      // The short shelf stays on the elbow side of both swinging leaves.
      for(const [x,z,n] of [[-21,-2.76,22],[-14,-2.76,22],[-7,-2.76,22],[-2.88,-1.04,10]]){
        const w=n*.16+.08
        put(x,z,w,.75,0,1.27,oak)
        for(let j=0;j<n;j++)for(const y of [.14,.7])
          put(x+(j-(n-1)/2)*.16,z-.405,.135,.06,y,.32+.04*(j%4),[teal,fern,'#dc7546','#d3ab50'][j%4])
        hit(x,z-.03,w,.81,0,1.27)
        obstacles.push([x,0,z-.03,w,1.27,.81])
        plan.furniture.push([x,z-.03,w,.81])
      }
      put(7.45,-8.3,3.7,1.12,0,.96,oak)
      put(7.45,-8.3,3.78,1.19,.96,.065,teal)
      hit(7.45,-8.3,3.78,1.19,0,1.025)
      obstacles.push([7.45,0,-8.3,3.78,1.025,1.19])
      plan.furniture.push([7.45,-8.3,3.78,1.19])
      put(8.25,-8.3,.09,.12,1.025,.24,teal)
      put(8.25,-8.3,.61,.08,1.265,.37,teal)
      put(12.25,-6,.76,6,0,1.46,oak)
      hit(12.215,-6,.83,6,0,1.46)
      obstacles.push([12.215,0,-6,.83,1.46,6])
      plan.furniture.push([12.215,-6,.83,6])
      for(let i=0;i<34;i++)for(const y of [.12,.57,1.02])
        put(11.835,-8.8+i*.17,.07,.14,y,.34,[fern,'#d7ac48','#5381a3','#be6146'][i%4])
      // Radial table contact and a plan outline sampled on the same rim.
      const {x:tx,z:tz,r,h:top}=table
      hit(tx,tz,2*r,2*r,0,top,0,{r})
      const ring=[]
      for(let i=0;i<32;i++){
        const a=i*Math.PI/16
        ring.push([tx+r*Math.cos(a),tz+r*Math.sin(a)])
      }
      plan.footprints.push({kind:'furniture',points:ring})
      for(let i=-8;i<8;i++){
        const z=(i+.5)*r/8
        obstacles.push([tx,0,tz+z,2*Math.sqrt(r*r-z*z),top,r/8])
      }
      // Low puzzle tray and coloured wooden pieces, clear of the rim.
      put(tx,tz,.66,.46,top,.018,cream)
      for(let i=0;i<6;i++)
        put(tx+(i%3-1)*.2,tz+(i<3?-.1:.1),.17,.16,top+.018,.024,[fern,teal,'#df8b41'][i%3])
      for(const {x,z,sign,w=2.78,h=.52} of seats){
        if(!sign){
          furniture(x,z,w,.72,h,oak,.06)
          put(x,z,w,.72,h-.06,.06,z===-1.32?fern:teal)
          continue
        }
        for(const i of [-1,1])for(const j of [-1,1])
          put(x+i*.19,z+j*.2,.055,.055,0,h-.075,oak)
        put(x,z,.52,w,h-.075,.075,fern)
        hit(x,z,.52,w,0,h)
        obstacles.push([x,0,z,.52,h,w])
        // Extend rear stretcher from pan to backrest, outside the sit point.
        put(x+sign*.37,z,.22,.46,h-.075,.075,fern)
        put(x+sign*.45,z,.06,.46,h,.39,fern)
        hit(x+sign*.37,z,.22,.46,h-.075,.465)
        obstacles.push([x+sign*.37,h-.075,z,.22,.465,.46])
        plan.furniture.push([x+sign*.11,z,.74,w])
      }
      for(const [x,z] of lamps){
        put(x,z,2,.54,H-.15,.15,teal)
        put(x,z,1.88,.45,H-.17,.02,LANTERN)
      }
    },
    drawElevation(b,{i,parent,T}){
      const entry=entries.find(e=>e.edge===i)
      if(!entry)return false
      const y=floor??b.base
      b.doors.push({id:features[entries.indexOf(entry)].id,x:entry.x,z:entry.z,y,
        primary:entry===P,length:2*half,normal:entry.a})
      if(entry!==P||!origin)return true
      const root=new T.Group()
      root.position.set(P.x,y,P.z)
      root.rotation.y=P.a
      parent.add(root)
      const cube=new T.BoxGeometry()
      const pane=new T.MeshStandardMaterial({color:'#94bfcb',transparent:true,opacity:.26,
        depthWrite:false,roughness:.2,side:T.DoubleSide})
      const frame=new T.MeshStandardMaterial({color:teal})
      function mesh(g,x,h,z,w,t,d,m,a=0){
        const p=new T.Mesh(cube,m)
        p.position.set(x,h,z);p.rotation.y=a;p.scale.set(w,t,d)
        g.add(p)
      }
      for(const [x,z,w,lo,h,a] of glass)mesh(root,x,lo+h/2,z,w,h,.028,pane,a)
      for(const e of entries){
        const g=new T.Group(),[x,z]=relative(e,0,0)
        g.position.set(x,0,z);g.rotation.y=e.a-P.a;root.add(g)
        for(const leaf of e.leaves){
          const pivot=leaf.g=new T.Group(),s=leaf.sign
          pivot.position.x=s*half
          g.add(pivot)
          mesh(pivot,-s*.6,head/2,0,half-.12,head-.18,.035,pane)
          for(const k of [-1,1]){
            mesh(pivot,-s*.6+k*.57,head/2,0,.06,head,.12,frame)
            mesh(pivot,-s*.6,head/2+k*(head/2-.045),0,1.08,.09,.12,frame)
          }
          move(e,leaf)
        }
      }
      for(const [x,z] of lamps){
        const light=new T.PointLight(0xffe5be,14,8,2)
        light.position.set(x,H-.21,z);root.add(light)
      }
      const round=new T.CylinderGeometry(1,1,1,32)
      const timber=new T.MeshStandardMaterial({color:oak,roughness:.55})
      function drum(radius,lo,hi){
        const m=new T.Mesh(round,timber)
        m.position.set(table.x,(lo+hi)/2,table.z)
        m.scale.set(radius,hi-lo,radius)
        root.add(m)
      }
      drum(.38,0,.055)
      drum(.12,.055,table.h-.07)
      drum(table.r,table.h-.07,table.h)
      for(const {x,z,a,sign,w=2.78,h=.52} of seats){
        const [u,v]=P.at(x,z),room=locate(x,z)
        // Only the clear strip in front of this seat can interact. The
        // table pedestal and the glass partition are beyond these strips.
        const gate={get inside(){
          const p=G.player?.pos
          if(!p||!room||Math.abs(p.y-origin.y-y)>.2)return false
          const [X,Z]=P.local(p.x-origin.x,p.z-origin.z)
          if(locate(X,Z)!==room)return false
          const dx=X-x,dz=Z-z,along=dx*Math.cos(a)-dz*Math.sin(a)
          const forward=dx*Math.sin(a)+dz*Math.cos(a)
          return Math.abs(along)<=w/2&&forward>=(sign ? .659 : .759)&&forward<=(sign ? .99 : 1.22)
        }}
        addBench(parent,new T.Matrix4().makeRotationY(P.a+a)
          .scale(new T.Vector3(w/2.78,h/.52,1)).setPosition(u,y,v),origin,gate)
      }
      cube.addEventListener('dispose',function release(){
        cube.removeEventListener('dispose',release)
        round.dispose();timber.dispose();pane.dispose();frame.dispose()
        for(const e of entries)for(const leaf of e.leaves)
          if(leaf.g?.parent?.parent===root)leaf.g=null
      })
      return true
    }
  }
}
