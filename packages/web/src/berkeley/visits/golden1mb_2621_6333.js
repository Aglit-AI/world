// map-ref: golden1mb-third
// UCSF Hearst Tower, 1560 Third Street. Public Golden 1 frontage only.
// https://campuslifeserviceshome.ucsf.edu/retail/bank
// https://www.golden1.com/discoverg1/press-releases/2018/new-branch-in-san-francisco
// https://campuslifeserviceshome.ucsf.edu/retail/news/golden-1-credit-union-people-helping-people
// OpenFreeMap 20261220_080001_pt 14/2621/6333, 55m render height.
// Same us-ca-sf/1560-third. UCSF CAAN 3038 (2019), 15 stories.
// Prior 5aee3bd3 registered packet, hand east windows and six crown openings.
// Door beside mapped bank point. Estimated placement, public room,
// fittings and ground paving. No access to residential or staff floors.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
// Existing registered decimetre elevations, reversed edge order from vector rim.
// Lower east glass is split explicitly around the new bank opening.
const windows={"0":[[46,55,16,16],[138,55,16,16],[184,55,16,16],[276,55,16,16],[323,55,16,16],[369,55,16,16],[415,55,16,16],[46,83,16,16],[138,83,16,16],[184,83,16,16],[230,83,16,16],[276,83,16,16],[323,83,16,16],[369,83,16,16],[415,83,16,16],[46,112,16,16],[138,112,16,16],[184,112,16,16],[230,112,16,16],[276,112,16,16],[369,112,16,16],[415,112,16,16],[46,140,16,16],[138,140,16,16],[184,140,16,16],[230,140,16,16],[276,140,16,16],[323,140,16,16],[369,140,16,16],[415,140,16,16],[46,168,16,16],[138,168,16,16],[184,168,16,16],[230,168,16,16],[276,168,16,16],[323,168,16,16],[369,168,16,16],[415,168,16,16],[46,196,16,16],[138,196,16,16],[184,196,16,16],[230,196,16,16],[276,196,16,16],[323,196,16,16],[369,196,16,16],[415,196,16,16],[46,225,16,16],[138,225,16,16],[184,225,16,16],[230,225,16,16],[276,225,16,16],[323,225,16,16],[369,225,16,16],[415,225,16,16],[46,253,16,16],[138,253,16,16],[184,253,16,16],[230,253,16,16],[276,253,16,16],[323,253,16,16],[369,253,16,16],[415,253,16,16],[46,281,16,16],[138,281,16,16],[184,281,16,16],[230,281,16,16],[276,281,16,16],[323,281,16,16],[369,281,16,16],[415,281,16,16],[46,310,16,16],[138,310,16,16],[184,310,16,16],[230,310,16,16],[276,310,16,16],[323,310,16,16],[369,310,16,16],[415,310,16,16],[46,338,16,16],[92,338,16,16],[138,338,16,16],[184,338,16,16],[230,338,16,16],[276,338,16,16],[323,338,16,16],[369,338,16,16],[415,338,16,16],[46,366,16,16],[138,366,16,16],[184,366,16,16],[276,366,16,16],[323,366,16,16],[369,366,16,16],[415,366,16,16],[46,394,16,16],[92,394,16,16],[138,394,16,16],[184,394,16,16],[230,394,16,16],[276,394,16,16],[323,394,16,16],[369,394,16,16],[415,394,16,16],[46,423,16,16],[138,423,16,16],[184,423,16,16],[230,423,16,16],[276,423,16,16],[323,423,16,16],[369,423,16,16],[415,423,16,16]],"1":[[39,308,12,8],[39,392,12,10],[39,214,17,10],[39,243,17,15],[39,111,12,8],[39,169,12,10],[39,282,12,6],[39,353,12,15],[11,363,12,16],[39,76,12,8],[11,192,12,12],[39,336,12,10],[11,392,12,9],[11,336,12,10],[71,69,13,9]],"2":[[12,405,12,10],[42,331,11,14],[12,144,12,14],[12,221,12,14],[42,76,9,12],[42,102,10,14]],"4":[[42,425,27,13],[127,425,15,14],[144,425,15,14],[161,425,15,14],[178,425,15,14],[237,425,15,14],[254,425,15,14],[271,425,15,14],[288,425,15,14],[347,425,15,14],[364,425,15,14],[381,425,15,14],[398,425,15,14],[42,397,27,13],[127,397,15,14],[144,397,15,14],[161,397,15,14],[178,397,15,14],[237,397,15,14],[254,397,15,14],[271,397,15,14],[288,397,15,14],[347,397,15,14],[364,397,15,14],[381,397,15,14],[398,397,15,14],[42,368,27,13],[127,368,15,14],[144,368,15,14],[161,368,15,14],[178,368,15,14],[237,368,15,14],[254,368,15,14],[271,368,15,14],[288,368,15,14],[347,368,15,14],[364,368,15,14],[381,368,15,14],[398,368,15,14],[42,340,27,13],[127,340,15,14],[144,340,15,14],[161,340,15,14],[178,340,15,14],[237,340,15,14],[254,340,15,14],[271,340,15,14],[288,340,15,14],[347,340,15,14],[364,340,15,14],[381,340,15,14],[398,340,15,14],[42,312,27,13],[127,312,15,14],[144,312,15,14],[161,312,15,14],[178,312,15,14],[237,312,15,14],[254,312,15,14],[271,312,15,14],[288,312,15,14],[347,312,15,14],[364,312,15,14],[381,312,15,14],[398,312,15,14],[42,284,27,13],[127,284,15,14],[144,284,15,14],[161,284,15,14],[178,284,15,14],[237,284,15,14],[254,284,15,14],[271,284,15,14],[288,284,15,14],[347,284,15,14],[364,284,15,14],[381,284,15,14],[398,284,15,14],[42,256,27,13],[127,256,15,14],[144,256,15,14],[161,256,15,14],[178,256,15,14],[237,256,15,14],[254,256,15,14],[271,256,15,14],[288,256,15,14],[347,256,15,14],[364,256,15,14],[381,256,15,14],[398,256,15,14],[42,228,27,13],[127,228,15,14],[144,228,15,14],[161,228,15,14],[178,228,15,14],[237,228,15,14],[254,228,15,14],[271,228,15,14],[288,228,15,14],[347,228,15,14],[364,228,15,14],[381,228,15,14],[398,228,15,14],[42,200,27,13],[127,200,15,14],[144,200,15,14],[161,200,15,14],[178,200,15,14],[237,200,15,14],[254,200,15,14],[271,200,15,14],[288,200,15,14],[347,200,15,14],[364,200,15,14],[381,200,15,14],[398,200,15,14],[42,172,27,13],[127,172,15,14],[144,172,15,14],[161,172,15,14],[178,172,15,14],[237,172,15,14],[254,172,15,14],[271,172,15,14],[288,172,15,14],[347,172,15,14],[364,172,15,14],[381,172,15,14],[398,172,15,14],[42,143,27,13],[127,143,15,14],[144,143,15,14],[161,143,15,14],[178,143,15,14],[237,143,15,14],[254,143,15,14],[271,143,15,14],[288,143,15,14],[347,143,15,14],[364,143,15,14],[381,143,15,14],[398,143,15,14],[42,115,27,13],[127,115,15,14],[144,115,15,14],[161,115,15,14],[178,115,15,14],[237,115,15,14],[254,115,15,14],[271,115,15,14],[288,115,15,14],[347,115,15,14],[364,115,15,14],[381,115,15,14],[398,115,15,14],[42,87,27,13],[127,87,15,14],[144,87,15,14],[161,87,15,14],[178,87,15,14],[237,87,15,14],[254,87,15,14],[271,87,15,14],[288,87,15,14],[347,87,15,14],[364,87,15,14],[381,87,15,14],[398,87,15,14]],"5":[[27,147,21,43],[27,189,20,42],[27,263,20,42],[45,356,16,27],[45,401,16,27]],"7":[[52,360,14,13],[52,418,14,13],[52,389,14,13],[52,276,11,13],[21,366,10,13],[2,260,9,15]]}
const id='golden1mb',name='Golden 1 Credit Union'
const blue='#143965',gold='#e8b33d',white='#eeeae3',black='#323b45',oak='#614433'
export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6333)return
  const [cx,cz]=frame.position(37.76903406,-122.38906443)
  const marks=[[-58.43,-49.26],[-49.46,-50.2],[-49.93,-53.03],[-43.32,-53.5],
    [-39.55,-2.52],[-46.63,-1.58],[-46.63,-6.30],[-55.13,-5.36]]
  const matches=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(Math.abs(b.height-55)>.5||b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.tiered||b.residence||
       b.rim?.length!==1||b.rim[0].length!==8||Math.hypot(b.x-cx+49,b.z-cz+27)>12)continue
    const ring=b.rim[0]
    const ix=marks.map(([a,d])=>ring.findIndex(([x,z])=>Math.hypot(x-cx-a,z-cz-d)<.95))
    if(ix.every((n,k)=>n>=0&&n===(ix[0]+k)%8))matches.push([b,ix[3]])
  }
  if(matches.length!==1)return
  const [b,edge]=matches[0],ring=b.rim[0]
  if(b.edited||b.entryId||b.draw||b.surveyHeight||b.measured||b.levels&&b.levels!==15)return
  const [u,v]=ring[edge],[a,d]=ring[(edge+1)%8],len=Math.hypot(u-a,v-d)
  const c=(u-a)/len,s=(d-v)/len,angle=Math.atan2(s,c)
  const station=29.25,ox=u-station*c,oz=v+station*s
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const door={id:id+'-entry',x:ox,z:oz,normal:angle,length:2.2,primary:true,side:'Third Street'}
  const room={id:'bank',name:'Member lobby',kind:'lobby',x:-5.6,z:-7.2,w:11.2,d:7.2}
  const inRoom=(x,z)=>Math.abs(x)<=5.6&&z>=-7.2&&z<=0
  const inShell=(x,z)=>{
    let yes=false
    for(let k=0,m=7;k<8;m=k++){
      const [p,q]=ring[k],[r,t]=ring[m]
      if((q>z)!==(t>z)&&x<p+(z-q)*(r-p)/(t-q))yes=!yes
    }
    return yes
  }

  if(![-5.6,5.6].every(x=>inShell(...world(x,-7.2))))return
  const plan={building:id,id:'1',floorLabel:'Ground floor',revision:1,y:0,estimated:true,partial:true,
    source:'https://campuslifeserviceshome.ucsf.edu/retail/bank',
    rooms:[room],doors:[[0,0,2.2,0]],windows:[],footprints:[],furniture:[],
    features:[{id:door.id,name:'Third Street',x:0,z:0,kind:'exit',outdoors:true,publicEntry:true,to:[]}]}
  const plans=[plan],pieces=[],panes=[],blocks=[],lights=[],obstacles=[]
  const box=(x,y,z,w,h,t,color,yaw=0)=>pieces.push({x,y,z,w,h,t,color,yaw})
  function contact(x,z,w,t,h,kind='partition'){
    blocks.push({x,z,w,t,h})
    obstacles.push([x,0,z,w,h,t])
    if(kind==='furniture')plan.furniture.push([x,z,w,t])
    else plan.footprints.push({kind,points:[[x-w/2,z-t/2],[x+w/2,z-t/2],[x+w/2,z+t/2],[x-w/2,z+t/2]]})
  }
  for(const k of [-1,1]){
    for(let j=0;j<3;j++){
      const x=k*(1.85+j*1.5)
      panes.push([x,1.58,0,1.425,2.96])
      box(x+k*.75,1.57,0,.075,3.1,.12,black)
    }
    box(k*1.1,1.56,0,.055,3.12,.14,black)
    box(k*3.35,.05,0,4.5,.1,.14,black)
    plan.windows.push([3.35*k,0,4.5,0])
    contact(3.35*k,0,4.5,.12,3.12)
    box(5.6*k,1.9,-3.6,.13,3.8,7.2,white)
    contact(5.6*k,-3.6,.13,7.2,3.8)
  }
  box(0,1.9,-7.2,11.2,3.8,.13,white)
  contact(0,-7.2,11.2,.13,3.8)
  box(0,3.45,0,11.2,.78,.25,blue)
  box(0,3.1,.14,11.2,.07,.035,gold)
  box(0,2.58,0,11.2,.08,.13,black)
  panes.push([0,2.84,0,2.12,.43])
  box(0,3.78,-3.6,11.2,.12,7.2,white)
  box(0,-.065,-3.6,11.2,.12,7.2,'#a79782')
  for(let i=0;i<12;i++)box(0,-.004,-.3-.6*i,11.2,.008,.594,i%2?'#d9ceba':'#dfd6c6')
  // UCSF branch photo: light counter fronts, dark wood bands, tiled video wall.
  for(const x of [-3,0,3]){
    contact(x,-5.08,2.4,.86,1.08,'furniture')
    box(x,.52,-5.08,2.34,1,.81,white)
    box(x,.15,-5.08,2.35,.27,.82,'#938e83')
    box(x,.88,-5.08,2.36,.22,.835,oak)
    box(x,1.04,-5.08,2.4,.08,.86,'#e5dcc7')
    box(x+.32,1.19,-5.21,.079,.25,.07,black)
    box(x+.32,1.46,-5.21,.61,.38,.06,black)
  }
  box(-1.77,2.26,-7.09,3.34,.73,.065,blue)
  for(let i=0;i<7;i++)box(-3.08+i*.42,2.25,-7.041,.29,i===6?.54:.34,.04,gold)
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    box(2.1+i*1.12,1.92+j*.65,-7.095,1.12,.65,.045,black)
    box(2.1+i*1.12,1.92+j*.65,-7.064,1.094,.625,.023,['#105793','#1478bc','#24539c','#2267b1'][2*i+j])
  }
  const seats=[[-4.96,-1.57],[-4.96,-2.45],[-4.96,-3.33]]
  for(const [x,z] of seats){
    contact(x,z,.69,.74,.96,'furniture')
    box(x,.2,z,.54,.4,.61,oak)
    box(x,.43,z,.69,.11,.74,blue)
    box(x-.29,.7,z,.095,.54,.74,blue)
  }
  // Stationery island beside the open centre approach.
  contact(4.92,-2.65,.72,2.2,1.06,'furniture')
  box(4.92,.51,-2.65,.65,1.02,2.13,oak)
  box(4.92,1.035,-2.65,.72,.05,2.2,white)
  for(let i=0;i<5;i++)box(4.98,1.115,-3.34+i*.32,.26,.11,.23,i%2?blue:gold)
  for(const x of [-3,0,3])for(const z of [-1.63,-4,-6.24]){
    box(x,3.68,z,1.28,.08,.29,'#a3a09c')
    lights.push([x,3.62,z])
  }
  // Preserve the earlier authored open roof frame above the fitted deck.
  // Distances along the eastern face run south to north in the packet.
  const crown=[],deck=44.18,south=station-len
  function beam(a,b,l,r,y,Y){
    crown.push([south+(a+b)/2,-(l+r)/2,b-a,r-l,y,Y])
  }
  const posts=[9.82,15.37,20.84,26.22,31.81,37.33,42.75]
  for(const a of posts)for(const t of [.81,6.88])beam(a-.31,a+.31,t-.35,t+.35,deck,47.01)
  for(const [a,b] of [[.45,9.5],[43.1,50]])beam(a,b,.49,7.05,deck,47.01)
  for(const t of [.81,6.88])beam(.45,50,t-.38,t+.38,47.01,47.63)
  for(const a of [...posts,4,46.65])beam(a-.33,a+.33,1.19,6.5,47.01,47.63)
  // Graded stone apron. Feather the sides as well as the street end.
  function apron(x,z,px,pz){
    const g=ground(px,pz)
    const blend=Math.max(0,Math.min(1,(3.6-Math.abs(x))/1.2))*(1-z/4)
    return g+(floor-g)*blend
  }
  // Thin metal sill and inlaid entrance mat, both flush with the route.
  box(0,.003,-.08,2.14,.006,.16,'#aaa9a2')
  box(0,.005,-.87,2.08,.01,1.4,'#384960')
  for(let n=-6;n<=6;n++)box(n*.15,.011,-.87,.017,.002,1.37,'#566372')
  const leaves=[-1,1].map(k=>({k,x:k*.55,z:0,turn:0}))
  let floor,ground,origin,last=0,swing=0
  function update(){
    const p=G.player?.pos
    if(!p||!origin)return
    const now=performance.now(),dt=Math.min(.1,(now-last)*.001)
    if(dt<.003)return
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const open=Math.abs(x)<2.35&&Math.abs(z)<4.8&&Math.abs(p.y-origin.y-floor)<2
    const target=Math.min(Math.PI/2,Math.max(0,swing+(open?1:-1)*dt*3.8))
    if(target===swing)return
    // Keep the current transform if a leaf would close on the player.
    if(Math.abs(p.y-origin.y-floor)<2&&Math.abs(z)<1.7&&Math.abs(x)<1.7){
      function gap(t,k){
        const dx=x-k*1.1,C=Math.cos(t),S=Math.sin(t)
        const along=Math.max(0,Math.min(1.1,-k*dx*C+z*S))
        return Math.hypot(dx+k*along*C,z-along*S)
      }
      for(const k of [-1,1])for(let j=1;j<=4;j++){
        const next=gap(swing+(target-swing)*j/4,k)
        if(next<.51&&next<gap(swing,k))return
      }
    }
    swing=target
    for(const leaf of leaves){
      const {k,group,hit}=leaf
      leaf.turn=k*swing
      leaf.x=k*(1.1-.55*Math.cos(swing))
      leaf.z=.55*Math.sin(swing)
      if(group)group.rotation.y=leaf.turn
      if(hit){
        const [px,pz]=world(leaf.x,leaf.z)
        hit.x=origin.x+px;hit.z=origin.z+pz
        hit.c=Math.cos(angle+leaf.turn);hit.s=Math.sin(angle+leaf.turn)
      }
    }
  }

  const art={id,entryId:id+'-entry',door,approach:3.5,pitch:-.1,
    components:[{id:id+'-glass',glass:true,lightSource:false},...lights.map((position,n)=>({
      id:id+'-light-'+n,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'1',color:'#fff1da',control:'always',groupId:id}}))],
    tickEntry:update,
    splitContact(n){return n===edge},
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>31||Math.abs(z)>18)return false
      update()
      if(blocks.some(q=>Math.abs(x-q.x)<q.w/2&&Math.abs(z-q.z)<q.t/2))return true
      for(const q of leaves){
        const X=x-q.x,Z=z-q.z,C=Math.cos(q.turn),S=Math.sin(q.turn)
        if(Math.abs(X*C-Z*S)<=.55+1e-9&&Math.abs(X*S+Z*C)<=.032)return true
      }
      return !inRoom(x,z)&&inShell(px,pz)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>6||Math.abs(z)>8)return
      update()
      if(inRoom(x,z))return floor
      if(z>0&&z<=4&&Math.abs(x)<=3.6)return apron(x,z,px,pz)
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),feet=y+ground(ox,oz)-floor
      if(!inRoom(x,z)||z>=0||feet<-.42||feet>3.48)return
      update()
      // Access raster accepts only axial boxes. Trace each leaf in short
      // slices instead of filling the entire swept quadrant.
      const moving=[]
      for(const q of leaves){
        const C=Math.cos(q.turn),S=Math.sin(q.turn)
        for(let j=0;j<10;j++){
          const a=(j-4.5)*.11
          moving.push([q.x+a*C,0,q.z-a*S,.11*C+.064*Math.abs(S),2.54,.11*Math.abs(S)+.064*C])
        }
      }
      return {name,plans,id:'1',room:room.name,x,z,planAngle:-angle,outline:true,obstacles:obstacles.concat(moving)}
    },
    interior(host,kit){
      ground=kit.ground;origin=kit.offset;floor=host.base+.085
      const {store,solid}=kit
      if(!store||!origin)return
      const y=origin.y+floor
      function add(x,z,w,t,lo,hi,kind,more){
        const [X,Z]=world(x,z)
        return store.add(solid(origin.x+X,origin.z+Z,w/2,t/2,angle,y+lo,y+hi,kind,more))
      }
      for(const [x,z,w,t,lo,hi] of crown)add(x,z,w,t,lo-.085,hi-.085,'roof')
      add(0,-3.6,11.2,7.2,-.16,0,'floor')
      add(0,-3.6,11.2,7.2,3.72,3.84,'roof')
      for(const [l,r] of [[station-len,-5.6],[5.6,station]])add((l+r)/2,0,r-l,.22,-1,host.height,'wall')
      add(0,0,11.2,.23,3.05,host.height,'wall')
      add(0,0,2.2,.12,2.54,3.91,'smooth',{noGrip:true})
      for(const q of blocks)add(q.x,q.z,q.w,q.t,0,q.h,'smooth',{noGrip:true})
      for(const q of leaves)q.hit=add(q.x,q.z,1.1,.064,0,2.54,'smooth',{noGrip:true,sweepRadius:2.4})
    },

    wall(host,{x,z,u,v,base,wall,quad}){
      quad([x,base-.45,z],[x,wall,z],[u,wall,v],[u,base-.45,v],'#cdc8bc')
    },
    drawElevation(host,kit){
      const {i,T,parent,signs,quad}=kit
      const base=floor??host.base+.085
      const {x,z,u,v,l,top}=kit
      const az=-Math.atan2(v-z,u-x),dx=(u-x)/l,dz=(v-z)/l
      function panel(along,y,out,w,h,depth,color){
        kit.box(x+dx*along+dz*out,base+y,z+dz*along-dx*out,w,h,depth,az,color)
      }
      // Retain the fitted exterior and all upper opening centres. Use the
      // CG wall plane as datum. Local lobby finish is 85 mm above it.
      const face=(edge-i+12)%8,upper=top-base-3.84
      const pale='#d3d4cf',silver='#adb7c4',ink='#344958'
      const finish=['#9fa8ad','#ede6d9','#bbbdbE',pale,silver,'#b2b4b6','#c1c4c8','#a9adaf'][face]
      panel(l/2,3.84+upper/2,-.109,l,upper,.215,finish)
      if(i!==edge)panel(l/2,1.52,-.109,l,4.64,.215,finish)
      else{
        for(const [lo,hi] of [[0,station-5.6],[station+5.6,l]]){
          panel((lo+hi)/2,1.52,-.109,hi-lo,4.64,.215,ink)
          for(let t=lo;t<hi;t+=2){
            const w=Math.min(2,hi-t)
            if(w>.19)panel(t+w/2,1.91,.015,w-.15,3.39,.036,'#526777')
            panel(t+.04,1.91,.062,.08,3.82,.124,black)
          }
          panel((lo+hi)/2,.11,.055,hi-lo,.22,.13,'#6e777d')
        }
        panel(l/2,4.96,.012,l,2.24,.032,'#5b6771')
        for(const [p,w] of [[1.15,2.13],[7.16,2.13],[44.78,2.75],[47.52,2.75]])
          panel(l-p,3.84+upper/2,.08,w,upper,.17,pale)
        for(const p of [9.25,20.4,32.25,43.08,47.02])
          panel(l-p,3.84+upper/2,.15,.27,upper,.16,'#687886')
        for(const y of [6.55,9.3,12.1,14.92,17.7,20.52,23.35,26.16,28.95,31.76,34.6,37.42,40.26,43.1])
          panel(l-26.16,y,.13,33.8,.11,.16,ink)
        panel(l/2,3.968,.115,l,.25,.34,'#c4ccd0')
      }
      for(const [u,h,w,t] of windows[face]||[]){
        const a=Math.max(.035,(u-w/2)/10),b=Math.min(l-.035,(u+w/2)/10)
        if(b<=a)continue
        const y=h/10-.085,mid=l-(a+b)/2
        panel(mid,y,.197,b-a,t/10,.055,'#516376')
        if(i===edge){
          panel(mid,y-t/20,.234,b-a,.059,.104,'#d1d4d6')
          panel(mid,y,.226,.05,t/10,.044,'#9daab4')
        }
      }
      if(i!==edge)return true
      for(const [x,z,w,t,lo,hi] of crown){
        const [X,Z]=world(x,z)
        kit.box(X,host.base+(hi+lo)/2,Z,w,hi-lo,t,angle,pale)
      }
      host.doors.push({...door,y:base})
      signs.push({name:'GOLDEN 1 CREDIT UNION',theme:{tint:blue},plate:true,eave:base+3.81,
        front:{nx:s,nz:c,a:ox+.16*s,c:oz+.16*c,l:6.65}})
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        kit.box(x,base+p.y,z,p.w,p.h,p.t,angle+p.yaw,p.color)
      }
      if(ground){
        const corner=(x,z)=>{
          const [u,v]=world(x,z)
          return [u,apron(x,z,u,v)+.006,v]
        }
        for(let i=-3;i<3;i++)for(let j=0;j<8;j++){
          const x=i*1.2,z=j*.5
          quad(corner(x,z),corner(x,z+.5),corner(x+1.2,z+.5),corner(x+1.2,z),j===0?'#a8a59c':(i+j)%3?'#bdbcb6':'#c2c1ba')
        }
      }

      if(origin){
        const chairRoom={get inside(){
          const p=G.player?.pos
          return !!p&&Math.abs(p.y-origin.y-base)<1.05&&inRoom(...local(p.x-origin.x,p.z-origin.z))
        }}
        for(const [x,z] of seats){
          const [X,Z]=world(x,z),m=new T.Matrix4().makeRotationY(angle+Math.PI/2)
          m.scale(new T.Vector3(.58/2.78,.485/.52,1));m.setPosition(X,base,Z)
          addBench(parent,m,origin,chairRoom)
        }
      }
      const root=new T.Group()
      root.position.set(ox,base,oz);root.rotation.y=angle
      parent.add(root)
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,[{x:-5.6,z:-7.2,w:11.2,t:7.2,bottom:-.1,top:3.72}])
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release);covers.delete(root)
      })
      const cube=new T.BoxGeometry()
      const glass=new T.MeshStandardMaterial({color:0xb3d6e9,roughness:.14,transparent:true,opacity:.22,depthWrite:false})
      const metal=new T.MeshStandardMaterial({color:0x465264,metalness:.42})
      const lamp=new T.MeshStandardMaterial({color:0xffeed3,emissive:0xffe9c7,emissiveIntensity:1.7})
      cube.addEventListener('dispose',function cleanup(){
        cube.removeEventListener('dispose',cleanup)
        glass.dispose();metal.dispose();lamp.dispose()
      })
      function mesh(parent,mat,x,y,z,w,h,t){
        const m=new T.Mesh(cube,mat)
        m.scale.set(w,h,t);m.position.set(x,y,z)
        m.userData.glass=mat===glass;m.userData.lightSource=mat===lamp
        parent.add(m)
        return m
      }
      for(const [x,y,z,w,h] of panes)mesh(root,glass,x,y,z,w,h,.023)
      for(const q of leaves){
        const g=q.group=new T.Group(),k=q.k
        g.position.x=k*1.1;g.rotation.y=q.turn;root.add(g)
        mesh(g,glass,-k*.55,1.27,0,1.04,2.42,.025).onBeforeRender=update
        for(const x of [.017,1.083])mesh(g,metal,-k*x,1.27,0,.034,2.54,.064)
        for(const y of [.035,2.505])mesh(g,metal,-k*.55,y,0,1.06,.07,.064)
        for(const side of [-1,1])mesh(g,metal,-k*.95,1.2,side*.044,.035,.65,.065)
      }
      lights.forEach(([x,y,z],n)=>{
        mesh(root,lamp,x,y,z,1.21,.025,.23).name=id+'-light-'+n
        if(n===1||n===7){
          const light=new T.PointLight(0xffeedb,15,5.6,2)
          light.position.set(x,y-.06,z);root.add(light)
        }
      })
      return true
    }}
  Object.assign(b,handmade,{name,anchor:door,campusArt:art,shape:'flat',height:deck,levels:15,
    pitched:false,unknown:false,colour:black,tile:'#666e7b'})
}
