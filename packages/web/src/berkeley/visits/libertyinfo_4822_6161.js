// map-ref: stli-info-32965687 · 1 Liberty Island, New York
// HAER NY-138-A, sheets 2–4, 6. Historic service spaces, inferred fittings and circulation.
// https://www.nps.gov/thingstodo/liberty-info-center.htm
// https://www.nps.gov/common/uploads/cropped_image/secondary/E087C879-D56E-25E3-95BF20CEEA313FBE.jpg
// Ramp grading, stair rise, service fittings, lights and swing timing estimated.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {t} from '../../i18n.js'

const id='stli-info-32965687',name='Liberty Island Information Center'
const source='https://upload.wikimedia.org/wikipedia/commons/1/1b/Administration_First_Floor_Plan_-_Statue_of_Liberty%2C_Administration_Building%2C_Liberty_Island%2C_Manhattan%2C_New_York%2C_New_York_County%2C_NY_HAER_NY-138-A_%28sheet_3_of_6%29.tif'
const signs=[-1,1],clamp=x=>Math.max(0,Math.min(1,x))
const stone='#b6a998',cap='#d2c5b1',dark='#243735',bronze='#947145',metal='#9da6a6',oak='#98704d'
export function apply(data,frame,key,i,j){
  if(i!==4822||j!==6161)return
  const refs=[[246,1700],[226,1668],[259,1647],[280,1678]].map(([x,z])=>
    [(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span])
  let host,front,part
  for(const cell of data.cells.values())for(const b of cell.houses){
    const r=b.rim?.[0]
    if(!r||r.length!==4||b.rim.length!==1)continue
    const k=r.findIndex(([x,z])=>Math.hypot(x-refs[0][0],z-refs[0][1])<.62)
    if(k<0||!refs.every(([x,z],n)=>Math.hypot(r[(k+n)%4][0]-x,r[(k+n)%4][1]-z)<.62))continue
    if(host||b.model||b.authored||b.campusArt||b.protected||b.part||b.profile||b.tiered||b.lift||b.residence)return
    part=cell;host=b;front=(k+3)%4
  }
  if(!host)return
  const ring=host.rim[0],[a,b]=ring[(front+1)%4],[u,v]=ring[front]
  const length=Math.hypot(u-a,v-b),c=(u-a)/length,s=(b-v)/length,yaw=Math.atan2(s,c)
  if(length<17.8||length>19)return
  const ox=(a+u)/2,oz=(b+v)/2
  const world=(x,z)=>[ox+c*x+s*z,oz+c*z-s*x]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  // Each candidate owns its own doors, slab samples and controls.
  // Do not publish the candidate to the walking API before scene.add.
  const make=()=>visit(world,local,yaw,front,length/2,ring.map(p=>local(...p)))
  const seed=make(),pending=new WeakMap()
  let active
  const art={...seed,
    interior(b,kit){
      const parent=kit.parent,candidate=make()
      pending.set(parent,candidate)
      candidate.interior(b,kit)
      parent.addEventListener('added',function promote(){
        parent.removeEventListener('added',promote)
        active=candidate
        candidate.activate()
      })
      parent.addEventListener('removed',function drop(){
        parent.removeEventListener('removed',drop)
        if(active===candidate)active=undefined
        pending.delete(parent)
      })
    },
    drawElevation(b,kit){return (pending.get(kit.parent)||make()).drawElevation(b,kit)},
    tickEntry(){active?.tickEntry()},
    walkAt(...p){return active?.walkAt(...p)},
    mapAt(...p){return active?.mapAt(...p)},
    outdoorTitleAt(...p){return active?.outdoorTitleAt(...p)},
    blockedAt(...p){return active?.blockedAt(...p)??false}
  }
  // Keep the plaza seat with this host's mount and its existing outdoor
  // map layer. Only reserve the seat and the strip needed to stand up.
  part.sites.push(art.waitingSeat)
  const fits=data.treeFits
  if(fits)data.treeFits=(x,z,r=0)=>{
    if(!fits.call(data,x,z,r))return false
    const [a,b]=local(x,z)
    return !art.reserved(a,b,r)
  }
  Object.assign(host,handmade,{name,anchor:art.door,campusArt:art,height:6.78,levels:2,
    shape:'flat',pitched:false,unknown:false,colour:stone,tile:'#727674'})
  if(data.mask){
    const old=data.mask.paving
    data.mask.paving=(x,z)=>old?.call(data.mask,x,z)||art.paved(...local(x,z))
  }
}

function visit(world,local,yaw,front,H,ring){
  const [ex,ez]=world(0,0),door={x:ex,z:ez,length:1.9,width:1.9,normal:yaw,primary:true}
  const W=3.87,D=5.16,head=4.07,Y=.87,landing=1.85,toe=3.89,run=10.5
  const rooms=[{id:'info',name:'Visitor information',kind:'hall',x:-W,z:-D,w:2*W,d:D}]
  const X=8.42,R=16.22,low=-2.88,up=2.8
  const locate=(x,d)=>d>0&&d<=R&&Math.abs(x)<=X?rooms[0]:null
  const approach=(x,d)=>d<=0&&((Math.abs(x)<=3.93&&d>=-9.75)||(x>=3.93&&x<=17&&d>=-landing))
  // NPS 2024 existing conditions, sheet 5. Commons Liberty Island
  // Jul 2019 02, 03, 07: slatted seat on the right facing across the
  // entry court. Estimate position from stair, flower bed and brick band.
  const seat={x:5.29,z:5.91,length:2.04,height:.46}
  const [bx,bz]=world(seat.x,seat.z),seatYaw=yaw-Math.PI/2
  const pad=(x,z)=>x>=3.93&&x<=5.93&&z>=4.15&&z<=7.45
  const paved=(x,z)=>!!locate(x,-z)||approach(x,-z)||pad(x,z)
  const onBench=(x,z)=>Math.abs(x-seat.x-.05)<.31&&Math.abs(z-seat.z)<seat.length/2
  const planter=(x,z)=>Math.abs(x-5.32)<.61&&Math.abs(z-4.0)<.64
  // Flanking masonry beds, fitted inside the width of this host.
  // Retain the old planter at x 4.71..5.93 and its attached seat.
  const beds=[[-8.37,-4.71,2.19,4.64],[5.93,8.37,2.19,4.64],
    [4.71,5.93,2.19,3.36],[-4.71,-4.12,4.12,6.89]]
  const inBed=(x,z,r=0)=>beds.some(([a,b,c,d])=>x>=a-r&&x<=b+r&&z>=c-r&&z<=d+r)
  const reserved=(x,z,r)=>inBed(x,z,r)||Math.hypot(Math.max(0,Math.abs(x)-3.93),
    Math.max(0,Math.abs(z-4.875)-4.875))<r+.03||
    Math.hypot(Math.max(0,Math.abs(x-10.465)-6.535),Math.max(0,Math.abs(z-landing/2)-landing/2))<r+.03||
    Math.hypot(Math.max(0,Math.abs(x-4.9)-.81),
    Math.max(0,Math.abs(z-seat.z)-seat.length/2))<r+.045||planter(x,z)
  function padDatum(ground){
    let y=-Infinity
    for(let j=0;j<=5;j++)for(let k=0;k<=4;k++)
      y=Math.max(y,ground(...world(4.1+k*.383,4.32+j*.56))+.027)
    return y
  }
  let padY
  const waitingSeat={kind:'monument',type:'bench',x:bx,z:bz,yaw:seatYaw,
    ring:[[-.26,-1],[.36,-1],[.36,1],[-.26,1]].map(([x,k])=>world(seat.x+x,seat.z+k*seat.length/2)),
    draw(site,ground,{box}){
      const y=padDatum(ground)
      function block(x,z,level,width,height,length,color){
        const [u,v]=world(x,z)
        box(u,y+level,v,width,height,length,yaw,color)
      }
      // Low running bond wall, inset earth. Align the
      // adjoining courses with the old right-hand return, even on reload.
      for(const [a,b,c,d] of beds){
        const x=(a+b)/2,z=(c+d)/2,w=b-a,t=d-c
        let bottom=-.14
        for(const i of [a,x,b])for(const j of [c,z,d])
          bottom=Math.min(bottom,ground(...world(i,j))-y-.06)
        block(x,z,(bottom+.33)/2,w-.034,.33-bottom,t-.034,'#926e5d')
        const side=w<.8,back=d<4,span=side?t:w
        if(!back){
          const count=Math.round(span/.24)
          for(let row=0;row<5;row++)for(let i=0;i<count+row%2;i++){
            const l=span*clamp((i-row%2*.5)/count),r=span*clamp((i+1-row%2*.5)/count)
            const size=r-l-.009,mid=(l+r)/2
            block(side?b-.011:a+mid,side?c+mid:d-.011,.033+.066*row,
              side?.014:size,.057,side?size:.014,['#814b39','#744335','#885340'][(i+row)%3])
          }
          block(side?b-.115:x,side?z:d-.115,.383,side?.23:w,.106,side?t:.23,cap)
        }
        if(!side&&!back)block(a<0?b-.115:a+.115,z-.115,.383,.23,.106,t-.23,cap)
        const left=a+(!side&&!back&&a>0 ? .23 : .025)
        const right=b-(side||(!back&&a<0) ? .23 : .025)
        const end=d-(side||back ? .025 : .23)
        block((left+right)/2,(c+.025+end)/2,.346,right-left,.032,end-c-.025,'#5c4738')
      }
      // Five hardwood seat boards, open joints, three horizontal back
      // rails and steel runners. Seat centreline also drives addBench.
      const wood=['#99522e','#ad663c','#9b5834','#a5603a','#ad693d']
      for(let j=0;j<5;j++)block(seat.x+(j-2)*.105,seat.z,seat.height-.026,.097,.052,seat.length,wood[j])
      for(let j=0;j<3;j++)block(seat.x+.237+j*.027,seat.z,.569+j*.119,.043,.109,seat.length,wood[4-j])
      for(const k of signs){
        const z=seat.z+k*.764
        block(seat.x,z,.031,.52,.062,.097,dark)
        block(seat.x+.018,z,.219,.085,.314,.078,dark)
        block(seat.x,z,.392,.507,.032,.07,dark)
        block(seat.x+.334,z,.634,.052,.46,.064,dark)
        block(seat.x+.267,z,.391,.134,.047,.064,dark)
      }
      // Pale cap and running bond return adjoining the stair cheek.
      block(5.32,4.41,.124,1.19,.412,.425,'#97776a')
      for(let j=0;j<5;j++)for(let k=0;k<5+j%2;k++){
        const a=Math.max(0,k-(j%2)*.5),b=Math.min(5,k+1-(j%2)*.5)
        block(4.725+(a+b)*.119,4.629,.033+.066*j,(b-a)*.238-.009,.057,.014,
          ['#814b39','#744335','#885340'][(k+j)%3])
      }
      block(5.32,4.41,.383,1.22,.106,.46,cap)
      // Low clipped planting behind the masonry. Leave the ramp alone.
      block(5.32,3.77,.12,1.16,.34,.82,'#5c4738')
      for(let i=0;i<6;i++){
        const x=4.85+i*.188,h=[.31,.385,.32,.36,.345,.305][i]
        block(x,3.77,.29+h/2,.188,h,.75,i%2?'#485731':'#536434')
        block(x,3.79,.29+h+.048,.18,.096,.59,i%3?'#62723b':'#5d6e37')
        // Low yellow summer flowers inside the planter, Commons Jul 2019 03.
        for(let j=0;j<2;j++){
          const stem=.116+.026*((i+j)%4),z=3.68+j*.22
          block(x,z,.386+h+stem/2,.012,stem,.012,'#64703c')
          block(x,z,.399+h+stem,.084,.026,.073,'#dba73b')
          block(x,z,.416+h+stem,.035,.012,.03,'#74411c')
        }
      }
    }}

  const pieces=[],blocks=[],panes=[],lights=[],obstacles=[],footprints=[],glazingLines=[]
  const leaves=signs.map(k=>({k,hx:k*.95,hz:0,width:.95,open:0}))
  // https://www.nps.gov/thingstodo/liberty-info-center.htm (13 June 2023)
  // Stamp just inside the door. Desk loans Braille guides and wheelchairs.
  // Counter side, dimensions, sample sheet and motion are interpretive.
  const station={x:-1.98,d:1.09,w:1.06,t:.56,top:.83}
  const nearEdge=station.d+station.t/2
  let press
  const features=[{id:id+'-main',kind:'exit',x:0,z:0,name:'Liberty Island Plaza',outdoors:true,publicEntry:true,to:[]},
    {id:id+'-desk',kind:'service',x:-3.10,z:-2.87,get name(){return t('stli.info.loans','Information, Braille guides and wheelchair loans')},to:[],estimated:true},
    {id:id+'-stamp',kind:'service',x:station.x,z:-(nearEdge+.64),
      get name(){return t('stli.info.stamp','Passport stamp')},to:[],estimated:true}]
  const plans=[{id:'1',building:id,floorLabel:'1',revision:3,y:0,estimated:true,partial:true,source,
    rooms,features,doors:[[0,0,1.9,0]],footprints,glazingLines,windows:[],furniture:[]}]
  let terrain,base,origin,mount,last=0,holdUntil=0,button
  function add(x,d,w,t,y,h,color,hit=false){
    const p={x,d,w,t,y,h,color}
    ;(color==='glass'||color==='lamp'?panes:pieces).push(p)
    if(hit)blocks.push(p)
    return p
  }
  const wall=(...a)=>add(...a,true)
  // The room, returns and lintel meet the ceiling below the parapet.
  add(0,D/2,2*W,D,-.18,.18,'#898176')
  add(0,D/2,2*W,D,head,.16,'#f1e9db')
  for(const k of signs)
    wall(k*(W+.075),(.52+D)/2,.15,D-.52,0,head,'#e9dfcd')
  // HAER south facade, two narrow punched lights on either side. No
  // wall behind the panes. Outer bays belong to non-public rooms.
  const bays=[[-6.24,.94],[-2.86,.94],[0,1.9],[2.86,.94],[6.24,.94]]
  let end=-H
  for(const [x,w] of [...bays,[H,0]]){
    const right=x-w/2,width=right-end
    wall((right+end)/2,.26,width,.52,0,head,stone).jamb=true
    if(!w)break
    end=x+w/2
    if(x){
      wall(x,.26,w,.52,0,.18,stone)
      wall(x,.26,w,.52,3.51,head-3.51,stone)
      wall(x,.19,w,.045,.18,3.33,'glass')
      for(const k of signs)add(x+k*(w/2-.032),.19,.064,.135,.18,3.33,dark)
      for(const h of [.18,.91,1.74,2.59,3.44])add(x,.19,w,.14,h,.07,dark)
      for(const j of [-1,0,1])add(x+j*.22,.072,.03,.045,.2,.68,dark)
      glazingLines.push([x-w/2,-.19,x+w/2,-.19])
    }else{
      add(0,.19,w,.052,2.35,.57,'#853c26')
      add(0,.19,w,.042,2.92,.59,'glass')
      for(const h of [2.35,2.89,3.46])add(0,.19,w,.14,h,.06,dark)
      wall(0,.26,w,.52,3.52,head-3.52,stone)
    }
  }
  // Tactile island relief and fold-out guides, placed clear of the swing.
  wall(2.49,1.92,1.38,.89,0,.74,oak)
  wall(2.49,1.92,1.49,1,.74,.065,bronze)
  for(let j=-8;j<=8;j++){
    const h=.35*Math.sqrt(1-(j/8.5)**2)
    add(2.49+j*.075,1.92+.012*j,.075,2*h,.805,.018,'#56685c')
  }
  add(2.14,1.88,.21,.21,.823,.061,bronze)
  add(2.14,1.88,.06,.06,.884,.139,bronze)
  for(let j=0;j<6;j++)for(const k of signs)add(2.35+j*.068,1.92+k*.08,.027,.027,.823,.027,bronze)
  wall(-2.27,3.98,2.94,.84,0,.93,oak)
  wall(-2.27,3.98,3.05,.97,.93,.08,'#d7bc93')
  for(let j=0;j<15;j++)add(-3.62+.19*j,3.55,.016,.02,.13,.73,'#715036')
  for(let j=0;j<3;j++){
    add(-2.94+.3*j,3.78,.24,.31,1.01,.07,'#ddd6be')
    add(-2.94+.3*j,3.78,.24,.055,1.081,.005,['#37675c','#b26440','#476484'][j])
  }
  // Wide-format guide and embossed page at the ranger counter. Raised
  // rows indicate texture only and do not encode a Braille translation.
  add(-1.49,3.83,.53,.37,1.01,.032,'#34483e')
  add(-1.49,3.83,.51,.35,1.042,.014,'#ebe4cb')
  add(-1.49,3.83,.012,.35,1.056,.003,'#c2b995')
  for(const k of signs)for(let j=0;j<6;j++)
    add(-1.49+k*.125,3.73+j*.039,.181,.006,1.056,.002,'#d2c9ae')
  // Only the station's solid envelope participates in navigation. The
  // sample booklet faces the accessible standing position, toward -z.
  const {x:sx,d:sd,w:sw,t:st,top:sy}=station
  wall(sx,sd,sw,st,sy-.062,.062,oak).jamb=true
  for(const k of signs)wall(sx+k*(sw/2-.046),sd,.072,st-.06,0,sy-.062,dark).jamb=true
  add(sx,sd-st/2+.046,sw-.164,.036,sy-.209,.147,oak)
  add(sx,sd+.066,.52,.335,sy,.012,'#2a4754')
  add(sx,sd+.066,.504,.322,sy+.012,.014,'#f2e9d0')
  add(sx,sd+.066,.007,.322,sy+.026,.002,'#ae9875')
  add(sx+.382,sd+.065,.165,.136,sy,.022,dark)
  add(sx+.382,sd+.065,.142,.11,sy+.022,.006,'#413352')
  // Historic image frames and the visitor film screen. No copied imagery.
  for(const k of signs)for(const d of [1.36,2.69]){
    add(k*(W-.036),d,.072,1.04,1.27,.83,dark)
    add(k*(W-.077),d,.01,.92,1.33,.71,'#ded6c6')
    for(let i=0;i<9;i++)add(k*(W-.088),d+(i-4)*.086,.012,.086,1.45,.19+.14*Math.cos(i),i%2?'#686863':'#8a877d')
  }
  add(2.39,D-.055,2.17,.11,1.39,1.34,dark)
  add(2.39,D-.118,2.04,.016,1.46,1.2,'#465b6a')
  for(const x of [-2.55,0,2.55])for(const d of [1.31,3.74]){
    add(x,d,1.07,.35,head-.105,.105,metal)
    add(x,d,.98,.29,head-.117,.012,'lamp')
    lights.push([x,head-.24,-d])
  }
  // Six risers separated from the continuous right ramp at the cheek.
  add(.485,-landing/2,8.83,landing,-Y-.25,Y+.25,stone)
  for(let j=0;j<6;j++){
    const z=landing+(j+.5)*.34,h=-(j+1)*.145
    const p=wall(0,-z,7.86,.34,-Y-.24,h+Y+.24,stone)
    p.step=true
    add(0,-z-.163,7.86,.022,h-.041,.041,cap)
  }
  for(const k of signs){
    const p=wall(k*4.19,-(toe+landing)/2,.52,toe-landing,-Y-.23,Y+.59,stone)
    p.rail=true
    add(k*4.19,p.d,.57,p.t,.36,.075,cap)
    for(const z of [1.945,3.45]){
      const bottom=z<2?-.145:-.725
      add(k*1.39,-z,.044,.055,bottom,.88-.725*(z-1.93)/1.62-bottom,metal)
    }
    blocks.push({x:k*1.39,d:-2.73,w:.065,t:1.60,y:-.725,h:1.64,rail:true})
    // Continuous sloped grips drawn with the approach surface below.
  }
  wall(-4.19,-landing/2,.52,landing,-Y-.23,Y+.59,stone).rail=true
  // Right return. Keep the side passage clear across the door swing.
  for(let i=0;i<35;i++)for(const z of [.05,landing-.05]){
    const x=4.9+(i+.5)*.3
    add(x,-z,.3,.1,-Y*(i+1)/35,.15,cap)
    if(i%5===0||i===34)add(x,-z,.048,.046,-Y*(i+1)/35+.15,.772,metal)
  }
  for(const z of [.05,landing-.05])for(let i=0;i<7;i++){
    const x=4.9+(i+.5)*1.5
    blocks.push({x,d:-z,w:1.5,t:.1,y:-Y*(i+1)/7,h:1.04,rail:true})
  }
  // HAER NY-138-A. Depth positive into the building, -z on both maps.
  const main=plans[0]
  blocks.push({x:0,d:D/2,w:2*W,t:D,y:-.18,h:.18,deck:true,floor:main})
  function level(key,y){
    return {id:key,building:id,floorLabel:key,y,revision:3,estimated:true,partial:true,source,rooms:[],features:[],
      doors:[],footprints:[],glazingLines:[],windows:[],furniture:[]}
  }
  const cellar=level('B',low),plant=level('2',up)
  plans.unshift(cellar);plans.push(plant)
  const plaster='#e2dacb',mortar='#aaa49a',slate='#657278',green='#416357'
  const panels=[],chairs=[],internal=[],flights=[]
  let live=false,activateVisual=()=>{}
  const room=(f,title,a,b,c,d,kind='room')=>{
    const r={id:f.id+'-'+f.rooms.length,name:title,x:a,z:-d,w:b-a,d:d-c,kind}
    f.rooms.push(r)
    return r
  }
  function rect(f,x,d,w,t,y,h,color,kind='partition'){
    const p=wall(x,d,w,t,f.y+y,h,color)
    p.floor=f;p.jamb=true
    if(y<1.9&&kind){
      internal.push([x,p.y,-d,w,h,t])
      f.footprints.push({kind,points:[[x-w/2,-d-t/2],[x+w/2,-d-t/2],[x+w/2,-d+t/2],[x-w/2,-d+t/2]]})
    }
    return p
  }
  // Each cased passage is cut out of a single wall run. Pocket leaves
  // retract between separate skins, with a clear central chase.
  function divide(f,axis,line,a,b,h,holes=[]){
    const across=axis==='x'
    const span=(l,r,y,height,shift=0,t=.16)=>{
      if(r-l<.001)return
      const m=(l+r)/2
      rect(f,across?m:line+shift,across?line+shift:m,across?r-l:t,across?t:r-l,y,height,plaster)
    }
    const skin=holes.some(row=>row[2])
    let edge=a
    for(const [mid,width,moving] of holes){
      const l=mid-width/2,r=mid+width/2
      if(skin){
        for(const k of signs)span(edge,l,0,2.18,k*.063,.034)
        span(edge,l,2.18,h-2.18)
      }else span(edge,l,0,h)
      span(l,r,2.18,h-2.18)
      f.doors.push(across?[mid,-line,width,0]:[line,-mid,0,width])
      if(moving)panels.push({f,across,line,mid,width,q:0})
      edge=r
    }
    if(skin){
      for(const k of signs)span(edge,b,0,2.18,k*.063,.034)
      span(edge,b,2.18,h-2.18)
    }else span(edge,b,0,h)
  }
  function slab(f,a,b,c,d,color){
    const x=(a+b)/2,m=(c+d)/2
    const p=wall(x,m,b-a,d-c,f.y-.18,.18,color)
    p.floor=f;p.deck=true
    for(let j=1;j<Math.floor(d-c);j++)
      add(x,c+j,b-a,.012,f.y,.002,'#837e73')
  }
  // Exterior walls return to solid slab edges below grade. Clip the
  // shader at their centre, never through the adjacent flower bed.
  for(const k of signs){
    rect(cellar,k*(X+.1),R/2,.2,R,0,2.69,mortar)
    rect(main,k*(X+.1),(R+.52)/2,.2,R-.52,0,head,plaster)
  }
  for(const d of [-.1,R+.1])rect(cellar,0,d,2*X,.2,0,2.69,mortar)
  rect(main,0,R+.1,2*X,.2,0,head,plaster)
  slab(cellar,-X,X,0,R,'#98938b')
  for(const k of signs){
    const a=k<0?-X:W,b=k<0?-W:X
    slab(main,a,b,0,D,'#ad9a80')
    add((a+b)/2,D/2,b-a,D,head,.14,cap)
  }
  slab(main,-X,X,D,10,'#c2b4a2')
  slab(main,-X,-6.64,10,14.86,'#bea888')
  slab(main,-5.32,X,10,14.86,'#bea888')
  slab(main,-X,X,14.86,R,'#bea888')
  // Short upper mechanical level above the western service core.
  slab(plant,-X,-5.32,10,14.86,slate)
  slab(plant,-4,-3.82,10,14.86,slate)
  slab(plant,-X,-3.82,14.86,R,slate)
  add((-X-3.82)/2,13.11,X-3.82,6.22,up+2.32,.13,cap)
  add(0,(D+10)/2,2*X,10-D,head,.13,cap)
  add((X-3.82)/2,13.11,X+3.82,6.22,head,.13,cap)
  const wx=(...a)=>divide(main,'x',...a),wd=(...a)=>divide(main,'d',...a)
  room(main,'Security staff office',-X,-W,.52,D)
  room(main,'Security room',W,X,.52,D)
  room(main,'Cross hall',-5.6,5.55,D,6.7,'hall')
  room(main,'Security stores',-X,-5.6,D,8.73)
  room(main,'Stair approach',-X,-5.6,8.73,10,'hall')
  room(main,'West passage',-5.6,-4,6.7,10,'hall')
  room(main,'Supply room',-X,-6.64,10.1,13.03)
  room(main,'Lockup',-X,-6.64,13.03,R)
  room(main,'Stair landing',-6.64,-4,10,R,'stairs')
  room(main,'Ranger office',-1,3.92,6.7,12.56)
  room(main,'Records',-4,-1,6.7,9.58)
  room(main,'Ranger stores',-4,-1,9.58,12.56)
  room(main,'Senior ranger office west',-4,-.16,12.56,R)
  room(main,'Senior ranger office east',-.16,3.92,12.56,R)
  room(main,'East passage',3.92,5.55,6.7,13.18,'hall')
  room(main,'First aid',5.55,X,D,9.66)
  room(main,'Men’s restroom',5.55,X,9.66,11.42)
  room(main,'Women’s restroom',5.55,X,11.42,13.18)
  room(main,'Security staff office north',3.92,X,13.18,R)
  wx(D+.08,-X,X,head,[[-4.78,1.16,true],[0,1.62,true],[4.74,1.18,true]])
  wx(6.7,-4,3.92,head,[[0,1.45]])
  wd(-5.6,D+.16,8.73,head,[[7.5,1.14,true]])
  wx(10.1,-X,-6.72,2.62)
  wd(-6.64,10.18,R,2.62,[[15.52,1.12]])
  wx(13.03,-X,-6.72,2.62,[[-7.55,1.12]])
  wd(-4,6.78,10,head);wd(-4,10,R,2.62,[[15.52,1.12]])
  wd(-1,6.78,12.48,head,[[8.2,1.16],[11.15,1.16]])
  wx(9.58,-3.92,-1.08,head)
  wx(12.56,-3.92,3.84,head,[[.89,1.16]])
  wd(-.16,12.64,R,head,[[13.78,1.16]])
  wd(3.92,6.78,R,head)
  wd(5.55,D+.16,13.1,head,[[6.2,1.14],[10.54,1.12,true],[12.3,1.12,true]])
  for(const d of [9.66,11.42])wx(d,5.63,X,head)
  wx(13.18,4,X,head,[[4.74,1.16]])
  room(cellar,'Store room',-X,-3.94,11.1,R)
  room(cellar,'Men’s locker room',-X,-5.86,6.28,11.1)
  room(cellar,'Women’s locker room',-X,-5.86,3.75,6.28)
  room(cellar,'Locker passage',-5.86,-3.94,3.75,11.1,'hall')
  room(cellar,'Old boiler room',-3.94,3.62,6.28,12.5)
  room(cellar,'Plant passage',-3.94,0,12.5,R,'hall')
  room(cellar,'North mechanical room',0,3.62,12.5,R)
  room(cellar,'Workshop',3.62,X,0,R)
  room(cellar,'South mechanical room',-3.94,.08,3.75,6.28)
  room(cellar,'Store space',-X,3.62,0,3.75)

  room(cellar,'Workshop aisle',.08,3.62,3.75,6.28,'hall')
  const bxwall=(line,a,b,holes)=>divide(cellar,'x',line,a,b,2.69,holes)
  const bdwall=(line,a,b,holes)=>divide(cellar,'d',line,a,b,2.69,holes)
  bxwall(11.1,-X,-3.94,[[-4.88,1.2]])
  bdwall(-5.86,3.75,11.02,[[5.03,1.18],[7.24,1.18]])
  bxwall(6.28,-X,-5.94);bxwall(3.75,-X,-5.94)
  bdwall(-3.94,3.75,R,[[4.94,1.16],[9.24,1.16],[15.5,1.16]])
  bxwall(3.75,-3.86,.08);bdwall(.08,3.83,6.2)
  bxwall(6.28,-3.86,3.62)
  bdwall(3.62,6.36,R,[[10.98,1.16]])
  bdwall(0,12.5,R);bxwall(12.5,.08,3.54,[[1.18,1.14]])
  room(plant,'Mechanical room',-X,-5.32,10,R)
  room(plant,'Upper landing',-5.32,-3.82,10,R,'stairs')
  divide(plant,'d',-5.32,10,R,2.32,[[15.54,1.12]])
  for(const x of [-X,-3.82])rect(plant,x,13.11,.14,6.22,0,2.32,plaster)
  for(const d of [10,R])rect(plant,(-X-3.82)/2,d,X-3.96,.14,0,2.32,plaster)
  // B rises southwards. The parallel upper stair climbs northwards.
  // Leave the entire flight footprint open through its receiving slab.
  const flight=(x,start,end,from,to,key)=>{
    const width=1.32
    for(let j=0;j<17;j++){
      const d=start+(end-start)*(j+.5)/17
      const h=from.y+(to.y-from.y)*(j+1)/17
      const p=wall(x,d,width,.2858823529411765,h-.145,.145,'#ae9f89')
      p.step=true;p.floor=from
      add(x,d-Math.sign(end-start)*.12,1.29,.024,h,.003,bronze)
    }
    for(const [f,target,d] of [[from,to,start],[to,from,end]]){
      f.features.push({id:key+f.id,connectionId:key,kind:'stairs',name:'Service stairs',
        x,z:-(d===10?9.35:15.51),to:[target.id]})
      for(let j=0;j<9;j++){
        const m=10+j*.54
        f.footprints.push({kind:'stairs',points:[[x-.6,-m],[x+.6,-m],[x+.6,-m-.045],[x-.6,-m-.045]]})
      }
    }
    flights.push({x,start,end,from,to})
  }
  flight(-5.98,14.86,10,cellar,main,'lower')
  flight(-4.66,10,14.86,main,plant,'upper')
  // Hall widens at the foot of the upper stair.
  for(const [x,f,h] of [[-6.64,cellar,2.69],[-5.32,cellar,2.69],[-5.32,main,2.62]]){
    rect(f,x,12.43,.094,4.86,0,h,plaster)
  }
  add(-5.406,12.43,.078,4.86,.99,.068,oak)
  rect(main,-5.98,14.86,1.32,.1,0,1.04,dark)
  // Close the low end of the undercroft before headroom drops below
  // two metres. Keep the rear landing and high end at main-floor datum.
  rect(main,-4.66,13.92,1.18,.08,0,2.1,plaster)
  rect(cellar,-5.98,10.03,1.32,.06,0,2.69,plaster)

  // Each stair ends on its
  // seventeenth tread, not a separate landing riser.

  const flightAt=(x,d)=>d>=10&&d<=14.86?flights.find(a=>Math.abs(x-a.x)<=.66):null
  function height(x,d,feet){
    const f=flightAt(x,d)
    if(f){
      const n=Math.min(17,1+Math.floor(17*clamp((d-f.start)/(f.end-f.start))))
      const tread=f.from.y+(f.to.y-f.from.y)*n/17
      // Only climb one riser at a time. A jumping player can retain a
      // lower tread. The main floor below the upper run remains at zero.
      if(feet>=tread-.26&&feet<=tread+1.27)return tread
    }
    if(feet< -1.58)return low
    if(feet>2.06&&x< -3.82&&d>=10)return up
    return 0
  }
  const feet=()=>G.player?.pos&&origin?G.player.pos.y-origin.y-base:0
  function floorFor(x,d,y){
    const h=height(x,d,y)
    return h< -1.44?cellar:h>1.4?plant:main
  }
  function furnish(f,x,d,w,t,h,color){
    return rect(f,x,d,w,t,0,h,color,'furniture')
  }
  function desk(x,d){
    furnish(main,x,d,1.55,.63,.76,oak)
    add(x,d,1.59,.66,.76,.04,bronze)
    add(x,d,.12,.12,.8,.2,dark)
    add(x,d,.53,.055,.99,.31,slate)
    add(x,d-.18,.43,.13,.8,.025,dark)
    const chair=furnish(main,x,d-.91,.61,.45,.46,green)
    chairs.push(chair)
  }
  for(const x of [-6.35,6.54])desk(x,3.69)
  for(const x of [-2.08,1.95,6.1])desk(x,15.46)
  desk(2.63,10.93)
  for(const d of [10.54,12.3]){
    const label=d>11?'Women’s restroom':'Men’s restroom'
    main.features.push({id:id+'-wc'+d,kind:'restroom',name:label,x:6.44,z:-d,to:[]})
    furnish(main,7.94,d+.23,.63,.55,.43,'#f4f2e7')
    add(8.16,d+.23,.18,.54,.43,.44,cap)
    add(7.85,d+.23,.31,.32,.43,.012,slate)
    furnish(main,7.12,d-.59,.59,.38,.81,'#ecebe4')
    add(7.12,d-.56,.35,.22,.81,.012,slate)
    add(7.12,d-.72,.037,.043,.81,.19,metal)
    add(7.12,d-.616,.037,.23,.98,.032,metal)
    add(7.12,d-.78,.52,.022,1.12,.64,'glass')
  }
  furnish(main,7.76,7.67,.75,2.02,.55,green)
  add(7.76,7.67,.74,2,.55,.087,'#efefe6')
  add(7.76,8.39,.59,.39,.637,.105,cap)
  for(const [f,x,d,w,n] of [[main,-7.98,7.47,.63,5],[main,-8.17,11.55,.32,3],
    [main,-3.51,8.15,.59,3],[main,-3.51,11.1,.59,3],
    [cellar,-7.97,13.43,.56,5],[cellar,-6.62,1.41,.68,3],[cellar,1.77,1.19,.61,3]]){
    furnish(f,x,d,w,n*.58,1.8,oak)
    for(let i=0;i<n;i++)for(let k=0;k<4;k++)
      add(x+w/2+.01,d+(i-(n-1)/2)*.58,.02,.53,f.y+.11+k*.428,.345,(i+k)%2?cap:mortar)
  }
  for(const d of [4.52,8.99])for(let j=-1;j<=1;j++){
    furnish(cellar,-8,d+j*.58,.61,.565,1.83,green)
    add(-7.68,d+j*.58,.034,.075,low+.95,.17,bronze)
  }
  for(const [f,x,d] of [[cellar,-2.55,7.92],[cellar,2.34,8.81],[cellar,2.52,14.86],
    [cellar,-.81,5.12],[plant,-7.54,11.62],[plant,-7.54,14.48]]){
    furnish(f,x,d,1.03,1.4,1.56,slate)
    for(let j=0;j<6;j++)add(x,d-.714,.83,.026,f.y+.51+j*.11,.043,dark)
    add(x,d,.17,.17,f.y+1.56,.52,metal)
    add(x,d,.25,.25,f.y+2.08,.055,bronze)
  }
  furnish(cellar,7.76,9.4,.96,4.32,.87,oak)
  for(let j=0;j<4;j++)add(7.72,8.1+j*.84,.59,.57,low+.87,.36,slate)
  for(let i=0;i<4;i++)add(-8.31,15,.08,1.43,.4+i*.37,.055,metal)
  // Luminaire bodies hang from each room ceiling. A small subset emits
  // local light, while luminous lenses carry the rest of the fixtures.
  for(const f of plans)for(const r of f.rooms){
    if(r.id==='info'||r.kind==='stairs'||r.d<1)continue
    const x=r.x+r.w/2,d=-r.z-r.d/2
    if(x< -3.82&&d>10&&x> -6.7)continue
    const y=f===cellar?-.19:f===plant?up+2.32:x< -3.82&&d>=10?2.62:head
    const w=Math.min(.96,r.w*.58)
    add(x,d,w,.23,y-.093,.093,slate)
    add(x,d,w-.06,.19,y-.107,.014,'lamp')

  }
  const fixed=blocks.filter(p=>!p.floor&&p.y<1.9&&p.y+p.h>-.88&&!p.step)
  for(const p of fixed){
    if(p.rail||Math.abs(p.x)>X)continue
    const a=Math.max(-X,p.x-p.w/2),b=Math.min(X,p.x+p.w/2)
    const lo=Math.max(0,p.d-p.t/2),hi=Math.min(D,p.d+p.t/2)
    if(b<=a||hi<=lo)continue
    obstacles.push([(a+b)/2,p.y,-(lo+hi)/2,b-a,p.h,hi-lo])
    footprints.push({kind:p.h>1.8?'partition':'furniture',points:[[a,-lo],[b,-lo],[b,-hi],[a,-hi]]})
  }
  obstacles.push(...internal)
  const count=obstacles.length
  function pose(l,f){
    const r=l.k*f*Math.PI/2
    const C=Math.cos(r),S=Math.sin(r)
    return {x:l.hx-l.k*l.width*C/2,z:l.hz+l.k*l.width*S/2,r,C,S}
  }
  function bounds(q){
    return [q.x,0,q.z,.95*Math.abs(q.C)+.12*Math.abs(q.S),2.35,.95*Math.abs(q.S)+.12*Math.abs(q.C)]
  }
  function glide(q,x,d,h,initial,step){
    const along=(q.across?x:d)-q.mid,normal=(q.across?d:x)-q.line
    const near=h>q.f.y-1.9&&h<q.f.y+2.18&&Math.abs(normal)<2.4&&Math.abs(along)<q.width/2+.63
    const target=near?1:0
    q.q=initial?target:q.q+Math.max(-step,Math.min(step,target-q.q))
    for(const leaf of q.leaves){
      const n=q.mid+leaf.k*q.width*(.25+.5*q.q)
      const a=q.across?n:q.line,b=q.across?q.line:n
      leaf.x=a;leaf.d=b
      if(leaf.mesh)leaf.mesh.position.set(a,q.f.y+1.09,-b)
      if(leaf.hit){
        const [u,v]=world(a,-b)
        leaf.hit.x=origin.x+u;leaf.hit.z=origin.z+v
      }
    }
  }
  for(const q of panels){
    q.leaves=signs.map(k=>({k,w:q.across?q.width/2:.062,t:q.across?.062:q.width/2}))
    glide(q,0,0,99,true,0)
  }
  function sync(){
    obstacles.length=count
    for(const q of panels)for(const l of q.leaves)
      obstacles.push([l.x,q.f.y,-l.d,l.w,2.18,l.t])
    for(const l of leaves){
      const q=pose(l,l.open)
      l.q=q
      if(l.group)l.group.visible=!l.deferred
      if(!l.deferred)obstacles.push(bounds(q))
      if(l.group)l.group.rotation.y=q.r
      if(!l.deferred&&!l.body&&l.register)l.register()
      if(l.body){
        const [x,z]=world(q.x,q.z)
        Object.assign(l.body,{x:x+origin.x,z:z+origin.z,c:Math.cos(yaw+q.r),s:Math.sin(yaw+q.r)})
      }
    }
  }
  sync()
  function reviewObstacles(){
    if(!leaves.every(l=>l.body&&l.group&&!l.deferred))return obstacles
    // Only replace the final pair of swing contacts. Keep all pocket
    // rows in their live order and project bound leaves to the clear pose.
    const review=obstacles.slice(0,-leaves.length)
    let row=count
    for(const q of panels)for(const l of q.leaves){
      if(l.hit&&l.mesh){
        const n=q.mid+l.k*q.width*.75
        review[row]=[q.across?n:q.line,q.f.y,q.across?-q.line:-n,l.w,2.18,l.t]
      }
      row++
    }
    return review.concat(leaves.map(l=>bounds(pose(l,1))))
  }
  function tick(initial=false){
    const p=G.player?.pos
    if(!p||!origin||!live||!mount?.parent)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z),h=p.y-origin.y-base
    const radius=G.player.shape?.r??.4,overlap=h<2.35&&h+1.9>0
    if(h>=low-.3&&h<up+2.31&&locate(x,-z))G.env.indoors=true
    const now=performance.now(),step=Math.max(0,Math.min(.08,(now-last)/1000))*4
    last=now
    // Proximity activation from the clear deck beside the sweep. No
    // required prompt. Never bypass the occupied-sector check below.
    // Hold open on approach to the control beside the right jamb.
    const pressing=overlap&&x>1.16&&x<1.86&&z>.4&&z<1.12
    // Approach the inside edge and settle briefly. Walking the central
    // aisle or standing outside the entry never operates the stamp.
    press?.(x,-z,h,now)
    if(pressing)holdUntil=now+4500
    if(button)button.position.z=pressing ? .025 : .04
    const powered=now<holdUntil
    let changed=false
    for(const q of panels){
      const before=q.q
      glide(q,x,-z,h,initial,step)
      changed||=before!==q.q
    }
    for(const l of leaves){
      const u=l.k*(l.hx-x),v=z-l.hz
      const near=overlap&&h>-.68&&((powered)||(Math.abs(v)<3.35&&Math.abs(u-.475)<2.48))
      const target=near?1:0
      if(initial&&overlap){
        let found=false
        for(const f of [target,l.open,1,0]){
          const q=pose(l,f),a=x-q.x,b=z-q.z
          const dist=Math.hypot(Math.max(0,Math.abs(a*q.C-b*q.S)-.475),
            Math.max(0,Math.abs(a*q.S+b*q.C)-.06))
          if(dist>=radius-1e-7){l.open=f;changed=found=true;break}
        }
        if(!found){
          // The jamb cannot materialise inside a character. Remain open
          // on the safe side until the threshold clears.
          l.open=1;l.deferred=true;changed=true
        }
        continue
      }
      if(l.deferred){
        if(overlap&&Math.abs(z)<1.6&&Math.abs(x)<1.55)continue
        l.deferred=false;changed=true
      }
      if(target===l.open)continue
      // Entire swept sector, including tip, pull, reversal and largest update.
      if(overlap){
        const lo=Math.min(l.open,target)*Math.PI/2,hi=Math.max(l.open,target)*Math.PI/2
        const t=Math.max(lo,Math.min(hi,Math.atan2(v,u)))
        const dist=a=>{
          const C=Math.cos(a),S=Math.sin(a),r=Math.max(0,Math.min(l.width,u*C+v*S))
          return Math.hypot(u-r*C,v-r*S)
        }
        if(Math.min(dist(lo),dist(hi),dist(t))<=radius+.065)continue
      }
      l.open+=Math.max(-step,Math.min(step,target-l.open))
      changed=true
    }
    if(initial&&leaves.some(l=>l.deferred))for(const l of leaves){
      l.deferred=true
      l.open=1
    }
    if(changed||initial)sync()
  }
  function sample(ground){
    terrain=ground
    padY=padDatum(ground)
    base=-Infinity
    for(let j=0;j<=12;j++)for(let i=0;i<=12;i++){
      const x=W*(i/6-1)
      base=Math.max(base,ground(...world(x,-D*j/12))+.04,ground(...world(x,toe*j/12))+Y*clamp((toe*j/12-landing+.34)/2.04)+.04)
      base=Math.max(base,ground(...world(4.9+run*i/12,landing*j/12))+Y*i/12+.04)
    }
  }
  function top(x,d){
    if(locate(x,d))return base+height(x,d,feet())
    if(pad(x,-d)&&x>3.93){
      const z=-d
      // Share the stair-side seam exactly. Fade out to actual plaza
      // terrain on the free edges. Keep the seat and recovery strip flat.
      const street=terrain(...world(x,z))+.02
      const a=clamp((x-3.93)/.17)
      const b=clamp(Math.min((5.93-x)/.26,(z-4.15)/.17,(7.45-z)/.3))
      const seam=top(3.93,d)
      return (1-a)*seam+a*(street+(padY-street)*b)
    }
    if(!approach(x,d))return
    if(x>4.9){
      const u=clamp((x-4.9)/run)
      return base-Y*u+(terrain(...world(x,-d))+.02-base+Y)*clamp((x-4.9-run)/1.6)
    }
    if(d>=-landing)return base
    if(d>=-toe)return base-.145*Math.min(6,1+Math.floor((-d-landing)/.34))
    return base-Y+(terrain(...world(x,-d))+.02-base+Y)*clamp((-d-toe)/3.01)
  }
  return {id,door,paved,waitingSeat,reserved,entryId:id+'-main',pitch:-.14,approach:7.8,
    splitContact:i=>i===front,wall(){},roof(){return false},tickEntry:()=>tick(),
    components:[{id:'screen',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'track-'+i,glass:false,lightSource:true,light:{kind:'lamp',position,floorId:'1',color:'#fff2d9',control:'always',groupId:id}}))],
    activate(){
      live=true
      tick(true)
      sync()
      activateVisual()
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz),d=-z
      if(x< -12||x>18||d< -10||d>22)return false
      tick()
      if(onBench(x,z)||planter(x,z)||inBed(x,z))return true
      const y=feet()
      if(y> -1.86&&fixed.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(d-p.d)<p.t/2))return true
      if(internal.some(([a,b,c,w,h,t])=>b<y+1.81&&b+h>y+.05&&Math.abs(x-a)<w/2&&Math.abs(z-c)<t/2))return true
      if(panels.some(q=>y>q.f.y-1.8&&y<q.f.y+2.18&&q.leaves.some(l=>Math.abs(x-l.x)<l.w/2&&Math.abs(d-l.d)<l.t/2)))return true
      if(y> -1.85&&leaves.some(({q,deferred})=>!deferred&&Math.abs((x-q.x)*q.C-(z-q.z)*q.S)<.475&&Math.abs((x-q.x)*q.S+(z-q.z)*q.C)<.06))return true
      if(paved(x,z))return false
      let inside=false
      for(let i=0,j=3;i<4;j=i++){
        const [a,b]=ring[i],[u,v]=ring[j]
        if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inside=!inside
      }
      return inside
    },
    outdoorTitleAt(px,pz,feet){
      if(base==null)return
      const [x,z]=local(px,pz)
      if(!approach(x,-z)||z>4.05||Math.abs(top(x,-z)-feet)>.55)return
      return name
    },
    walkAt(px,pz){
      if(base==null)return
      const [x,z]=local(px,pz)
      if(!paved(x,z))return
      tick();return top(x,-z)
    },
    mapAt(px,pz,y){
      if(base==null)return
      const [x,z]=local(px,pz),r=locate(x,-z)
      const h=y+terrain(ex,ez)-base
      if(!r||z>=0||h<low-.55||h>up+2.32)return
      const f=floorFor(x,-z,h)
      const current=f.rooms.find(a=>x>=a.x&&x<=a.x+a.w&&z>=a.z&&z<=a.z+a.d)
      if(!current)return
      return {name,id:f.id,room:current.name,plans,obstacles,reviewObstacles,x,z,planAngle:-yaw,outline:true}
    },
    interior(b,{ground,store,offset,solid,parent}){
      sample(ground);origin=offset;mount=parent
      for(const l of leaves){l.body=null;l.group=null}
      const release=bindVisitSlab(ground,parent,[ex,ez,Math.cos(yaw),Math.sin(yaw)],[[-X-.08,X+.08,-.075,R+.075]])
      parent.addEventListener('removed',()=>{live=false;release?.()})
      if(!store)return
      for(const q of panels)for(const l of q.leaves){
        const [a,b]=world(l.x,-l.d),y=base+origin.y+q.f.y
        const body=solid(a+origin.x,b+origin.z,l.w/2,l.t/2,yaw,y,y+2.18,'smooth',{noGrip:true,sweepRadius:1.9})
        const result=store.add(body)
        l.hit=Number.isFinite(result?.x)?result:body
      }
      for(const [a,b,c,d] of beds){
        const x=(a+b)/2,z=(c+d)/2,w=b-a,t=d-c
        let bottom=-.14
        for(const i of [a,x,b])for(const j of [c,z,d])
          bottom=Math.min(bottom,ground(...world(i,j))-padY-.06)
        const hit=(i,j,width,depth,lo,hi)=>{
          const [u,v]=world(i,j)
          store.add(solid(u+offset.x,v+offset.z,width/2,depth/2,yaw,
            padY+offset.y+lo,padY+offset.y+hi,'smooth',{noGrip:true}))
        }
        hit(x,z,w,t,bottom,.362)
        if(w<.8)hit(b-.115,z,.23,t,.33,.436)
        else if(d>=4){
          hit(x,d-.115,w,.23,.33,.436)
          hit(a<0?b-.115:a+.115,z-.115,.23,t-.23,.33,.436)
        }
      }
      for(const [x,z,w,t,h] of [[seat.x,seat.z,.52,seat.length,seat.height],
        [seat.x+.29,seat.z,.14,seat.length,.865],[5.32,4.41,1.22,.46,.436],[5.32,3.77,1.16,.82,.73]]){
        const [u,v]=world(x,z)
        store.add(solid(u+offset.x,v+offset.z,w/2,t/2,yaw,padY+offset.y-.04,padY+offset.y+h,'smooth',{noGrip:true}))
      }
      for(const p of blocks){
        const [x,z]=world(p.x,-p.d),y=origin.y+base+p.y
        store.add(solid(x+origin.x,z+origin.z,p.w/2,p.t/2,yaw,y,y+p.h,p.deck?'roof':p.jamb||p.step?'smooth':'wall',
          p.step?{stair:true,noGrip:true}:p.jamb?{noGrip:true}:null))
      }
      for(const l of leaves){
        l.register=()=>{
        const [x,z]=world(l.q.x,l.q.z),y=origin.y+base
        const body=solid(x+origin.x,z+origin.z,.475,.06,yaw+l.q.r,y,y+2.35,'smooth',{sweepRadius:2,noGrip:true})
        const saved=store.add(body)
        l.body=saved&&Number.isFinite(saved.x)?saved:body
        }
      }
    },
    drawElevation(b,{i,box,quad,T,parent,top:roof}){
      if(i!==front)return false
      const mounted=mount===parent&&!!origin,y=base??b.base
      b.doors??=[]
      b.doors.push({...door,y})
      const depth=roof-y-head
      if(depth>0){
        for(let j=0;j<12;j++){
          const [x,z]=world(H*((j+.5)/6-1),-.26)
          box(x,y+head+depth/2,z,H/6,depth,.52,yaw,j%3?stone:'#b2a592')
          box(x,roof-.057,z,H/6,.114,.61,yaw,cap)
        }
      }
      if(y>b.base){
        const [x,z]=world(0,-.26)
        box(x,(y+b.base)/2,z,H*2,y-b.base,.52,yaw,stone)
      }
      for(const p of pieces){
        const [x,z]=world(p.x,-p.d)
        box(x,y+p.y+p.h/2,z,p.w,p.h,p.t,yaw,p.color)
      }
      if(terrain){
        const pt=(x,z)=>{
          const [u,v]=world(x,z)
          return [u,top(x,-z)??terrain(u,v),v]
        }
        // Metal rail runs meet the posts. Open air below the grip.
        function grip(x,z,h,u,v,k){
          const along=x!==u
          const ring=(a,b,y)=>[[-1,0],[1,0],[1,1],[-1,1]].map(([i,j])=>{
            const [p,q]=world(a+(along?0:i*.027),b+(along?-i*.027:0))
            return [p,base+y+j*.054,q]
          })
          const A=ring(x,z,h),B=ring(u,v,k)
          for(let i=0;i<4;i++){
            const j=(i+1)%4
            quad(A[i],A[j],B[j],B[i],metal)
          }
          quad(A[3],A[2],A[1],A[0],metal)
          quad(B[0],B[1],B[2],B[3],metal)
        }
        for(const k of signs)grip(k*1.39,1.93,.87,k*1.39,3.55,.145)
        for(const z of [.05,landing-.05])grip(4.9,z,.90,15.4,z,.03)
        // Match the bench extension to the apron vertices.
        const apron=[toe,4.15,4.32,...Array.from({length:12},(_,i)=>4.32+(i+1)*.215),7.15,7.45,7.66,7.87,8.08,8.29,8.5,8.71,8.92,9.13,9.34,9.55,9.75]
        const rows=apron.slice(1,17)
        const cols=[3.93,4.1,4.49,4.88,5.27,5.67,5.93]
        for(let j=0;j<rows.length-1;j++)for(let k=0;k<cols.length-1;k++){
          const a=cols[k],b=cols[k+1],z=rows[j],v=rows[j+1]
          quad(pt(a,z),pt(a,v),pt(b,v),pt(b,z),k===0?'#63504a':['#855850','#794e45','#81524b'][(k+j*2)%3])
        }
        for(let i=0;i<43;i++){
          const edge=n=>n<35?4.9+n*.3:15.4+(n-35)*.2
          const a=edge(i),b=edge(i+1)
          quad(pt(a,0),pt(a,landing),pt(b,landing),pt(b,0),i%4?stone:cap)
          for(const z of [0,landing]){
            const [x,h,v]=pt(a,z),[u,k,q]=pt(b,z)
            quad([x,h,v],[u,k,q],[u,terrain(u,q)-.05,q],[x,terrain(x,v)-.05,v],stone)
          }
        }
        // NPS CLI p5, Commons Jul 2019 02/03. Bond and band offsets estimated.
        for(let j=0;j<apron.length-1;j++){
          const z=apron[j],v=apron[j+1]
          for(const [left,right,count,band] of [[-3.93,-3.54,2,true],[-3.54,3.54,18,false],[3.54,3.93,2,true]]){
            const shift=!band&&j%2?.5:0
            const edge=i=>left+(right-left)*clamp((i-shift)/count)
            for(let i=0;i<count+shift;i++){
              const a=edge(i),b=edge(i+1)
              const c=band||j===0||j===16||j===26?['#593d39','#69483e'][(i+j)%2]:
                ['#995e4c','#895246','#94574a','#905345','#824b3f'][(i*7+j*3+i*j)%5]
              quad(pt(a,z),pt(a,v),pt(b,v),pt(b,z),c)
            }
          }
        }
      }
      const root=new T.Group()
      root.position.set(ex,y,ez);root.rotation.y=yaw;parent.add(root)
      const unit=new T.BoxGeometry()
      const clear=new T.MeshStandardMaterial({color:0x8ea8a7,transparent:true,depthWrite:false,opacity:.32,side:T.DoubleSide})
      const paint=new T.MeshStandardMaterial({color:0x233c39,roughness:.46})
      const trim=new T.MeshStandardMaterial({color:0xb49962,roughness:.39,metalness:.48})
      const lamp=new T.MeshStandardMaterial({color:0xfff1cf,emissive:0xffe3ad,emissiveIntensity:1.2})
      function panel(g,m,x,h,z,w,b,d){
        const p=new T.Mesh(unit,m)
        p.position.set(x,h,z);p.scale.set(w,b,d)
        if(m===clear)p.userData.glass=true
        g.add(p)
        return p
      }
      for(const p of panes)panel(root,p.color==='lamp'?lamp:clear,p.x,p.y+p.h/2,-p.d,p.w,p.h,p.t)
      for(const q of panels)for(const l of q.leaves){
        const mesh=panel(root,paint,l.x,q.f.y+1.09,-l.d,l.w,2.18,l.t)
        if(mounted)l.mesh=mesh
        for(const k of signs)panel(mesh,trim,q.across?-.31*l.k:k*.54,0,q.across?k*.54:.31*l.k,
          q.across?.06:.09,.17,q.across?.09:.06)
      }
      const plate=panel(root,trim,1.42,1.05,.04,.2,.19,.054)
      if(mounted)button=plate
      for(const l of leaves){
        const group=new T.Group()
        group.position.set(l.hx,0,0);group.rotation.y=l.q.r;root.add(group)
        if(mounted)l.group=group
        panel(group,clear,-l.k*.475,1.23,0,.79,2.06,.035)
        for(const u of [.04,.91])panel(group,paint,-l.k*u,1.175,0,.08,2.35,.08)
        panel(group,paint,-l.k*.475,.1,0,.79,.2,.08)
        panel(group,paint,-l.k*.475,2.305,0,.79,.09,.08)
        panel(group,paint,-l.k*.475,1.09,0,.79,.08,.08)
        for(const k of signs)panel(group,trim,-l.k*.821,1.13,.043*k,.041,.4,.034)
      }
      // Original lettering and staggered tile joints with box UVs.
      const textures=[],materials=[]
      function surface(x,h,z,w,b,d,W,H,draw){
        const c=document.createElement('canvas')
        c.width=W;c.height=H
        const ctx=c.getContext('2d')
        if(!ctx)return
        draw(ctx,W,H)
        const map=new T.CanvasTexture(c)
        map.colorSpace=T.SRGBColorSpace
        const material=new T.MeshStandardMaterial({map})
        textures.push(map);materials.push(material)
        return panel(root,material,x,h,z,w,b,d)
      }
      if(mounted){
        const ram=new T.Group()
        root.add(ram)
        ram.position.set(sx-.126,sy+.026,-sd-.066)
        const baseY=ram.position.y
        panel(ram,paint,0,.018,0,.176,.036,.157)
        panel(ram,trim,0,.066,0,.036,.06,.036)
        panel(ram,paint,0,.116,0,.111,.04,.064)
        // A local sample impression only. No account, inventory, system
        // clock or external stamp state. Keep the UVs readable from inside.
        const mark=surface(sx-.126,baseY+.001,-sd-.066,.173,.002,.154,256,228,(ctx,w,h)=>{
          ctx.fillStyle='#f2e9d0';ctx.fillRect(0,0,w,h)
          ctx.translate(w/2,h/2);ctx.rotate(Math.PI)
          ctx.strokeStyle=ctx.fillStyle='#554567';ctx.lineWidth=5
          for(const r of [91,103]){
            ctx.beginPath();ctx.arc(0,0,r,0,2*Math.PI);ctx.stroke()
          }
          ctx.textAlign='center';ctx.font='bold 28px serif'
          ctx.fillText('LIBERTY',0,-18);ctx.fillText('ISLAND',0,34)
          ctx.fillRect(-73,1,146,4)
        })
        if(mark)mark.visible=false
        const park=()=>{
          ram.position.set(sx+.382,sy+.028,-sd-.065)
        }
        let entered=null,started=null
        press=(x,d,h,now)=>{
          const range=d-nearEdge
          const at=Math.abs(h)<.14&&Math.abs(x-sx)<.43&&range>=.38&&range<=.93
          if(started===null){
            if(!at){entered=null;return}
            entered??=now
            if(now-entered<320)return
            started=now
          }
          const ms=now-started
          if(ms<1250){
            const f=clamp((ms-120)/315)*clamp((1130-ms)/315)
            const mix=f*f*(3-2*f)
            const lift=clamp(ms/120)*clamp((1250-ms)/120)
            const stroke=clamp((ms-435)/150)*clamp((815-ms)/150)
            ram.position.set(sx+.382-.508*mix,baseY+.002*(1-mix)+.16*(lift-stroke),-sd-.065-.001*mix)
          }else park()
          if(mark)mark.visible=ms>=585
          if(ms>1250&&!at&&(range>1.2||range<0||Math.abs(x-sx)>.74||Math.abs(h)>.4)){
            entered=started=null
            if(mark)mark.visible=false
          }
        }
        park()
      }
      surface(0,2.63,.008,1.84,.48,.018,512,128,(ctx,w,h)=>{
        ctx.fillStyle='#883f2d';ctx.fillRect(0,0,w,h)
        ctx.fillStyle='#fff5df';ctx.textAlign='center';ctx.font='bold 44px serif'
        ctx.fillText('Information Center',w/2,80)
      })
      surface(0,4.19,.009,7.8,.42,.022,1536,96,(ctx,w,h)=>{
        ctx.fillStyle=stone;ctx.fillRect(0,0,w,h)
        ctx.fillStyle='#574d42';ctx.textAlign='center';ctx.font='50px serif'
        ctx.fillText('N A T I O N A L    P A R K    S E R V I C E',w/2,64)
      })
      surface(0,.002,-D/2,W*2,.004,D,768,512,(ctx,w,h)=>{
        ctx.fillStyle='#a29786';ctx.fillRect(0,0,w,h)
        for(let i=0;i<12;i++)for(let j=0;j<8;j++){
          ctx.fillStyle=['#bdb4a6','#c4b9a9','#beb7ac'][(i*2+j)%3]
          ctx.fillRect(i*64,j*64,63,63)
        }
      })
      if(mounted){
        activateVisual=()=>{
        for(const chair of chairs){
          const [a,b]=world(chair.x,-chair.d)
          const matrix=new T.Matrix4().makeRotationY(yaw+Math.PI).scale(new T.Vector3(chair.w/2.78,.46/.52,1)).setPosition(a,y,b)
          addBench(parent,matrix,origin,{get inside(){
            const p=G.player?.pos
            if(!live||!origin||!p||Math.abs(p.y-origin.y-y)>.15)return false
            const [x,z]=local(p.x-origin.x,p.z-origin.z)
            const gap=z+chair.d
            return Math.abs(x-chair.x)<.30&&(G.player.seat?.bench?Math.abs(gap)<.18:gap>.68&&gap<1.03)
          }})
        }
        // Angle faces local -x. A constrained bench restores the exact
        // clear approach when standing. Accept the seat line on remount.
        const offset=origin,level=padY
        const matrix=new T.Matrix4().makeRotationY(seatYaw)
          .scale(new T.Vector3(seat.length/2.78,seat.height/.52,1)).setPosition(bx,level,bz)
        addBench(parent,matrix,offset,{get inside(){
          const player=G.player,p=player?.pos
          if(!p||Math.abs(p.y-offset.y-level)>.18)return false
          const [x,z]=local(p.x-offset.x,p.z-offset.z)
          if(Math.abs(z-seat.z)>seat.length/2-.29)return false
          const gap=seat.x-x
          if(player.seat?.bench)return Math.abs(gap)<.18
          return gap>=.30+(player.shape?.r??.4)&&gap<=1.15
        }})
        const covers=G.sys.rainCovers??=new Map()
        covers.set(root,[{x:0,z:-R/2,w:X*2,t:R,bottom:low-.14,top:head+.12},
          {x:-6.12,z:-13.11,w:4.6,t:6.22,bottom:up,top:up+2.45}])
        for(const pos of [[0,3.2,-7],[-5,2.19,-10],[5,3.3,-11],[0,-.55,-9],[-5,-.53,-15],[-7,4.7,-13]]){
          const lamp=new T.PointLight(0xffeed1,24,8,2)
          lamp.position.set(...pos);root.add(lamp)
        }
        for(const j of [1,4]){
          const light=new T.PointLight(0xffebc8,27,7,2)
          light.position.set(...lights[j]);root.add(light)
        }
        root.children[0].onBeforeRender=()=>tick()
        }
      }
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        G.sys.rainCovers?.delete(root)
        for(const p of root.children)if(p.isLight)p.dispose?.()
        for(const m of [unit,clear,paint,trim,lamp,...textures,...materials])m.dispose()
        if(mount===parent){mount=origin=terrain=button=press=null;base=undefined;holdUntil=0}
      })
      return true
    }}
}
