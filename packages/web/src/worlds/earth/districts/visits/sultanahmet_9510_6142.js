// Sultan Ahmet Camii, visitor-side study, 2026-12-28. OSM contributors,
// OpenFreeMap 20261220_080001_pt tile 14/9510/6142. Gurlitt pl.30c
// (survey 1905/06, published 1912): west stair, door, four main piers.
// https://dome.mit.edu/bitstream/handle/1721.3/65840/158336_sv.jpg?isAllowed=y&sequence=2
// https://www.holidayhomesclub.ru/zlkfgdg/editor_files/Image/gol%20mech%20plan3.jpg
// https://www.archnet.org/sites/2026
// https://turkeytravelplanner.com/go/Istanbul/Sights/Sultanahmet/BlueMosque.html
// https://cdn-imgix.headout.com/media/images/78e7ea0c-4744-4aba-8fd8-d7d2e1c04efc-1763121261998-listingId%3D11584%26fileName%3DIstanbul_Blue-Mosque_Outside_2.jpg
// https://img.melhoresdestinos.com.br/image/upload/v1732752081/guia/cache/d1ccee34195bdfb0c08982602645dfa2.jpg
// Visitor-time pose only. Barrier, risers, colours, fixtures and clearances
// estimated. No visitor access inferred for prayer rows or upper galleries.
import {LANTERN} from '../../../../characters/look/palette.js'

const building='sultanahmet-visitor',name='Sultan Ahmed Mosque'
const stone='#d4c7af',ash='#a89983',blue='#244d70',wood='#693625',brass='#af8541'
const mid=7.3,clear=3,west=-5.2,start=west-6.4,limit=14
const span=(v,n,t=1.25)=>Math.abs(v-n)<t
export function apply(data,frame,key,i,j){
  if(i!==9510||j!==6142)return
  const [cx,cz]=frame.position(41.0054,28.9768)
  const nearby=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(Math.hypot(h.x-cx,h.z-cz)<90)nearby.push({h,cell})
  }
  // Match the four observed corners, independent of ring order and tile origin.
  function match(points){
    return nearby.find(({h})=>!h.lift&&h.rim.length===1&&h.rim[0].length===4&&
      points.every(([a,b])=>h.rim[0].some(([x,z])=>Math.hypot(x-cx-a,z-cz-b)<1.5)))
  }
  const core=match([[-32.03,19.52],[6.3,-21.52],[45.53,15.01],[7.2,56.04]])
  const base=match([[-36.09,21.32],[9.01,-26.03],[50.49,14.11],[6.3,62.36]])
  if(!core||!base)return
  const hall=core.h,r=hall.rim[0]
  const corner=(a,b)=>r.find(([x,z])=>Math.hypot(x-cx-a,z-cz-b)<1.5)
  const [ox,oz]=corner(-32.03,19.52),[ex,ez]=corner(6.3,-21.52)
  const W=Math.hypot(ex-ox,ez-oz),c=(ex-ox)/W,s=(ez-oz)/W
  const yaw=-Math.atan2(s,c)
  const at=(x,z)=>[ox+c*x-s*z,oz+s*x+c*z]
  const local=(u,v)=>[(u-ox)*c+(v-oz)*s,(v-oz)*c-(u-ox)*s]
  const D=local(...corner(7.2,56.04))[1]
  const bands=nearby.filter(({h})=>{
    if(h.lift||h.rim[0].length!==4)return false
    const pts=h.rim[0].map(p=>local(...p)),zs=pts.map(p=>p[1]),xs=pts.map(p=>p[0])
    return span(Math.min(...xs),0)&&span(Math.max(...xs),W)&&
      span(Math.max(...zs)-Math.min(...zs),2.6,.9)&&[10.5,41.2].some(z=>span(local(h.x,h.z)[1],z))
  })
  const supports=nearby.filter(({h})=>{
    const [x,z]=local(h.x,h.z)
    return !h.lift&&h.rim[0].length===8&&h.height>42&&
      (span(x,13,2)||span(x,44,2))&&(span(z,10.6,2)||span(z,41,2))
  })
  const owned=h=>h.campusArt||h.authored||h.protected||h.model||h.profile||h.residence
  if([core,base,...bands,...supports].some(({h})=>owned(h)))return
  const [px,pz]=at(0,mid)
  const door={id:building+'-sw',x:px,z:pz,normal:Math.atan2(-c,-s),length:clear,primary:true}
  const anchor={x:px,z:pz}
  // Two structural strips in the tile span the entire nave at grade.
  // Keep their upper beams; carry them on the surveyed piers below.
  for(const {h} of bands)Object.assign(h,{anchor,lift:15,protected:true,pitched:false,shape:'flat'})
  // Resolve the overlapping 8 m podium into four roofs around the hall.
  // The western portico has a real open side. Its posts and parapets are
  // part of the same mount as the visitor stair and carpet.
  const wings=[[west,0,0,D],[W,W+5,0,D],[west,W+5,-1.6,0],[west,W+5,D,D+3.4]]
  const original=base.h
  const common={anchor,protected:true,authored:true,unknown:false,pitched:false,shape:'flat',
    tiered:true,tile:'#999489',colour:stone,part:null,steps:null,colonnade:null}
  for(const [index,[a,b,n,f]] of wings.entries()){
    const [x,z]=at((a+b)/2,(n+f)/2)
    const h=index?{...original}:original
    Object.assign(h,common,{x,z,name:'',height:8,size:(b-a)*(f-n),
      rim:[[at(a,n),at(b,n),at(b,f),at(a,f)]],
      campusArt:{edgeHall:true,wall(){},interior(){},splitContact:()=>true,drawElevation:()=>true}})
    if(index)base.cell.houses.push(h)
    else h.campusArt.blockedAt=(u,v)=>{
      const [x,z]=local(u,v)
      return x>=west&&x<0&&z>=0&&z<=D&&(z>=limit||obstructed(x,z))
    }
  }
  Object.assign(hall,common,{name,height:30})
  const plan={building,id:'1',floorLabel:'G',revision:2,y:0,estimated:true,excerpt:true,
    source:'https://dome.mit.edu/bitstream/handle/1721.3/65840/158336_sv.jpg?isAllowed=y&sequence=2',
    trainingEligible:false,mapOrigin:'generated-collision',rooms:[],doors:[[0,mid,0,clear]],
    features:[{id:door.id,kind:'exit',publicEntry:true,outdoors:true,to:[],x:0,z:mid,name:'Southwest portico'}],
    footprints:[],furniture:[],stairs:[],lifts:[],cuts:[],screens:[]}
  const plans=[plan],obstacles=[]
  const room=(id,name,x,z,w,d)=>plan.rooms.push({id,name,x,z,w,d,kind:'hall',estimated:true})
  room('view','Visitor area',0,.4,W-.4,limit-.4)
  // Keep the exit on the actual sill. Anchor the shelf pin at the far
  // end of the second rack instead of the slot between the racks.
  const racks=[1.24,3.84]
  plan.features.push({id:building+'-shoes',kind:'service',name:'Shoe shelves',
    x:racks[1]+1,z:4.95,to:[]})
  let floor,low,steps,datum
  const tread=x=>Math.min(steps,1+Math.floor((x-start)*steps/(west-start)))
  const height=x=>low+(floor-low)*tread(x)/steps
  const obstructed=(x,z)=>obstacles.some(([a,y,b,w,h,d])=>y<2&&y+h>.15&&Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
  // Face the same opening from the broad exterior flight, clear of the
  // tree at the old 14 m approach. Leave the outdoor city pin alone.
  hall.campusArt={id:building,entryId:door.id,edgeHall:true,door:anchor,plans,approach:7.6,
    wall(){},drawElevation:()=>true,splitContact:()=>true,
    blockedAt(u,v){
      const [x,z]=local(u,v)
      return x>=west&&x<=W&&z>=0&&z<=D&&(z>=limit||obstructed(x,z))
    },
    walkAt(u,v){
      if(floor==null)return
      const [x,z]=local(u,v)
      if(x>=start&&x<west&&Math.abs(z-mid)<=4.5)return height(x)
      if(x>=west&&x<=W&&z>=0&&z<=D)return floor
    },
    mapAt(u,v,y){
      if(floor==null||!Number.isFinite(y)||Math.abs(y+datum-floor)>1.7)return
      const [x,z]=local(u,v)
      if(x<=.24||x>=W-.4||z<=.4||z>=limit||obstructed(x,z))return
      const room=plan.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(room)return {name,building,plans,obstacles,id:plan.id,room:room.name,x,z,planAngle:-yaw}
    },
    interior(host,{ground,box,tri,store,offset,solid}){
      datum=ground(px,pz)
      low=ground(...at(start,mid))+.02
      floor=Math.max(datum+.24,low+1.92)
      steps=Math.max(12,Math.ceil((floor-low)/.17))
      host.doors.push({...door,y:floor})
      obstacles.length=plan.footprints.length=0
      const xyz=(x,y,z)=>{const [u,v]=at(x,z);return [u,floor+y,v]}
      const piece=(x,y,z,w,h,d,tone,role)=>box(...xyz(x,y,z),w,h,d,yaw,tone,role)
      function mass(x,z,w,d,y,top,tone,kind='wall'){
        piece(x,(y+top)/2,z,w,top-y,d,tone)
        const [u,v]=at(x,z)
        if(store)store.add(solid(u+offset.x,v+offset.z,w/2,d/2,yaw,
          offset.y+floor+y,offset.y+floor+top,kind))
        if(kind==='wall'){
          obstacles.push([x,y,z,w,top-y,d])
          // Only the indoor drawing ends at the rail. Keep full solids
          // and access evidence above, including the outdoor gallery.
          if(y>=2||top<=.15||x+w/2<=0||x-w/2>=W||z+d/2<=0||z-d/2>=limit)return
          const left=Math.max(-.24,x-w/2),right=Math.min(W+.24,x+w/2)
          const near=Math.max(-.24,z-d/2),far=Math.min(limit+.07,z+d/2)
          plan.footprints.push({kind:'partition',points:[[left,near],[right,near],
            [right,far],[left,far]]})
        }
      }
      // Exterior flight is not an indoor floor or an inter-storey link.
      const run=(west-start)/steps
      for(let k=0;k<steps;k++){
        const x=start+(k+.5)*run
        mass(x,mid,run,9,low-floor-.3,height(x)-floor,stone,'roof')
      }
      mass(west/2,D/2,-west,D,low-floor-.5,0,blue,'roof')
      mass(W/2,D/2,W,D,-.32,0,'#9c3731','roof')
      const cornice=datum+8-floor,top=datum+30-floor
      for(const [a,b,n,f] of wings){
        piece((a+b)/2,cornice-.15,(n+f)/2,b-a,.26,f-n,ash)
        if(a!==west||b!==0)mass((a+b)/2,(n+f)/2,b-a,f-n,-3,cornice-.28,stone)
      }
      // Open gallery at the south stair, with a solid parapet away from the landing.
      for(const [a,b] of [[0,mid-4.5],[mid+4.5,D]])mass(west+.2,(a+b)/2,.4,b-a,0,.91,stone)
      for(let k=0;k<10;k++){
        const z=1.3+k*(D-2.6)/9
        if(Math.abs(z-mid)<4.5)continue
        mass(west+.4,z,.56,.56,0,cornice-.28,stone)
        piece(west+.4,cornice-.64,z,.85,.68,.85,ash)
      }
      for(const z of [mid-4.5,mid+4.5])mass(west+.4,z,.6,.6,0,cornice-.28,stone)
      for(let k=0;k<12;k++)piece(-2.5,cornice-.3,2+k*4.3,3.5,.04,.16,'#91392d')
      mass(west/2,limit,-west,.28,0,1.18,wood)
      // Through opening from portico into shoe bay. No switch or duplicate facade.
      for(const [a,b] of [[0,mid-clear/2],[mid+clear/2,D]])mass(0,(a+b)/2,.48,b-a,-3,top,stone)
      mass(0,mid,.48,clear,3.85,top,stone)
      for(const dir of [-1,1]){
        piece(0,1.92,mid+dir*(clear/2+.09),.68,3.84,.18,wood)
        // Folded-back door panels in the visiting-hours pose.
        mass(1.02,mid+dir*(clear/2+.05),1.5,.1,0,3.78,wood)
        for(let k=0;k<3;k++)piece(1.02,.72+k*1.14,mid+dir*1.49,1.24,.91,.035,'#945b39')
      }
      piece(0,3.98,mid,.78,.26,clear+.54,wood)
      mass(W,D/2,.48,D,-3,top,stone)
      for(const z of [0,D])mass(W/2,z,W,.48,-3,top,stone)
      // Courtyard portal is closed in this visitor route.
      piece(W/2,2,.28,3.6,4,.08,wood)
      for(const x of racks){
        mass(x,4.45,2.4,.56,0,1.42,wood)
        for(let k=0;k<6;k++)piece(x,.14+k*.22,4.74,2.28,.155,.03,'#39251e')
        for(let k=-2;k<=2;k++)piece(x+k*.4,.7,4.77,.035,1.36,.05,brass)
      }
      // Tall masonry piers on the four mapped load points. Lower visitor
      // barrier is continuous, with prayer rows visible beyond the rail.
      const piers=[[12.9,10.9],[43.9,10.6],[13.35,41.8],[44.3,40.7]].map(([x,z])=>{
        const found=supports.find(({h})=>{
          const [a,b]=local(h.x,h.z)
          return Math.hypot(a-x,b-z)<2
        })
        if(!found){
          mass(x,z,5,5,0,top,stone)
          return [x,z]
        }
        // Reuse the existing octagonal shaft and its district collision.
        const h=found.h,points=h.rim[0].map(p=>local(...p))
        const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
        const a=Math.min(...xs),b=Math.min(...zs),w=Math.max(...xs)-a,d=Math.max(...zs)-b
        if(b<limit)plan.footprints.push({kind:'partition',points})
        obstacles.push([a+w/2,0,b+d/2,w,top,d])
        return [a+w/2,b+d/2]
      })
      for(const [x,z] of piers){
        for(const y of [.24,6.6,7.5])piece(x,y,z,5.33,.13,5.33,brass)
        piece(x,7.05,z,5.31,.77,5.31,blue)
      }
      mass(W/2,limit,W,.14,0,1.16,wood)
      for(let k=0;k<=32;k++)piece(k*W/32,.64,limit,.115,1.28,.22,'#9e5c33')
      piece(W/2,1.13,limit,W,.1,.23,brass)
      for(let z=1;z<D;z+=1.38)piece(W/2,.006,z,W-.52,.012,.04,'#c67251')
      for(const x of [5.8,6, W-6,W-5.8])piece(x,.009,D/2,.08,.018,D-.5,'#dc9e62')
      for(let z=3;z<D-1;z+=4.1){
        if(Math.abs(z-mid)<2)continue
        for(const x of [-.26,.26,W-.26]){
          piece(x,2.42,z,.05,2.9,1.86,blue,'pane')
          for(let k=-2;k<=2;k++)piece(x+Math.sign(x)*.033,2.42,z+k*.35,.025,2.91,.035,wood)
        }
      }
      for(let k=0;k<11;k++){
        const x=3+k*(W-6)/10
        for(const y of [4,10,16]){
          piece(x,y,D-.28,2.4,4,.07,blue,'pane')
          for(let a=-2;a<=2;a++)piece(x+a*.43,y,D-.33,.16,3.7,.035,a%2?'#68a6ab':'#b49879')
          piece(x,y+2,D-.34,2.44,.14,.06,brass)
        }
      }
      // Suspended ring below the main dome. Batched bulbs use shared dusk light.
      const tau=2*Math.PI
      for(let k=0;k<36;k++){
        const a=tau*k/36,x=W/2+8*Math.cos(a),z=D/2+8*Math.sin(a)
        box(...xyz(x,4.4,z),1.42,.07,.075,yaw-a-Math.PI/2,wood)
        piece(x,4.19,z,.18,.26,.18,LANTERN)
        if(!(k%6))piece(x,(top+4.4)/2,z,.04,top-4.4,.04,wood)
      }
      // Painted voussoirs over the load axes, with an open span between piers.
      for(const [left,right] of [[0,1],[2,3],[0,2],[1,3]]){
        const [a,b]=piers[left],[u,v]=piers[right]
        function arc(i,r){
          const t=Math.PI*i/24,k=(1+r*Math.cos(t))/2
          return xyz(a+(u-a)*k,9+12*r*Math.sin(t),b+(v-b)*k)
        }
        for(let i=0;i<24;i++){
          const color=i%2?stone:'#974c3f'
          const p=arc(i,.85),q=arc(i+1,.85),m=arc(i+1,1),n=arc(i,1)
          tri(p,q,m,color);tri(p,m,n,color)
          tri(m,q,p,color);tri(n,m,p,color)
        }
      }
      // Underside of the high hall. Existing external dome stack stays in place.
      piece(W/2,top-.14,D/2,W,.24,D,stone)
    }
  }
}
