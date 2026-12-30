// map-ref: stli-240411-gift-pavilion
// NPS Exhibit D sheet 2. Sales, rest room wing and office limits,
// two pairs on each return. Fit to OFM 20261220 way 279394296.
// https://www.nps.gov/stli/planyourvisit/images/Gift-Pavilion-Ramp.jpg
// https://www.nps.gov/teachers/classrooms/liberty-grounds-tour.htm
// Door actuation, rise, rail spans, fittings and lights estimated.
// No private access. Restroom fixture layout and threshold unresolved.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {t} from '../../i18n.js'
import {addBench} from '../../worlds/earth/benches.js'
const id='stli-240411-gift-pavilion',name='Liberty Island Gift Pavilion'
const source='https://www.nps.gov/subjects/concessions/upload/STLI004-24-Exhibit-D-Assigned-Land-and-Real-Prop.pdf#page=4'
const white='#eeeae3',steel='#98a5a6',dark='#465156',oak='#a87a56',deck='#88674f'
const signs=[-1,1],clamp=x=>Math.max(0,Math.min(1,x))
const target=[[-34.94,61.86],[-17.73,50.54],[-15.01,55.07],[-6.86,49.64],[4.46,66.85],[-13.65,78.62],[-15.92,75],[-23.62,79.98]]
export function apply(data,frame,key,i,j){
  if(i!==4822||j!==6161)return
  const [X,Z]=frame.position(40.6902,-74.046)
  let host,front
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||h.rim[0].length!==8)continue
    const r=h.rim[0]
    if(!target.every(([u,v])=>r.some(([x,z])=>Math.hypot(x-X-u,z-Z-v)<.85)))continue
    if(host||h.model||h.campusArt||h.authored||h.protected||h.part||h.tiered||h.lift||h.profile||h.residence)return
    host=h
    front=r.findIndex(([x,z])=>Math.hypot(x-X+34.94,z-Z-61.86)<.85)
  }
  if(!host||front<0)return
  const ring=host.rim[0],at=i=>ring[(front+i)%8]
  const [a,b]=at(0),[u,v]=at(1),len=Math.hypot(a-u,b-v)
  if(Math.abs(len-20.59)>.8||Math.hypot(at(2)[0]-X+15.01,at(2)[1]-Z-55.07)>.85)return
  const c=(a-u)/len,s=(v-b)/len,yaw=Math.atan2(s,c)
  const ox=u+2.7*c,oz=v-2.7*s
  const world=(x,z)=>[ox+c*x+s*z,oz+c*z-s*x]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const art=visit(world,local,yaw,front,len-2.7)
  Object.assign(host,handmade,{name,anchor:art.door,campusArt:art,levels:1,
    height:6,shape:'flat',unknown:false,pitched:false,colour:white,tile:'#deded9'})
  if(data.mask){
    const previous=data.mask.paving
    data.mask.paving=(x,z)=>previous?.call(data.mask,x,z)||art.paved(...local(x,z))
  }
}

function visit(world,local,yaw,front,right){
  // x right from the plaza, d inward, z=-d. Both doors share this datum.
  const side=-2.59,Y=.75,head=4.72
  const [dx,dz]=world(0,0)
  const [ex,ez]=world(1.01,0)
  const door={x:ex,z:ez,length:1.9,width:1.9,normal:yaw,primary:true}
  const pieces=[],blocks=[],panes=[],seats=[],lights=[],leaves=[],rods=[]
  const obstacles=[],footprints=[],windows=[],doors=[],features=[]
  const rooms=[{id:'sales',name:'Gift Pavilion',kind:'hall',x:side,z:-21.14,w:right-.16-side,d:21.14},
    {id:'return',name:'Visitor facilities corridor',kind:'hall',x:-5.24,z:-18.7,w:5.24+side,d:13.32}]
  const plan={id:'1',building:id,floorLabel:'1',y:0,revision:2,source,partial:true,estimated:true,
    rooms,features,footprints,windows,doors,furniture:[],links:[]}
  const plans=[plan]
  const locate=(x,d)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&d<=-r.z&&d>=-r.z-r.d-1e-6)
  const stairs=(x,d)=>Math.abs(x)<=4.25&&d>=-8.1&&d<=0
  const approach=(x,d)=>stairs(x,d)||x>=-7.92&&x<=-6.2&&d>=-10.1&&d<=1.5||
    x>=-7.92&&x<=side+.05&&d>=1.5&&d<=3.97||
    x>=-5.31&&x<=side+.05&&d>=-1.8&&d<=4.8
  // Open circulation between the sales area and facilities return, no door symbol.
  const paved=(x,z)=>!!locate(x,-z)||approach(x,-z)
  let base,terrain,origin,mount,last=0
  function add(x,d,w,t,y,h,color,solid=false){
    const p={x,d,w,t,y,h,color}
    pieces.push(p)
    if(solid)blocks.push(p)
    return p
  }
  function wall(x,d,w,t,y,h,color=white){return add(x,d,w,t,y,h,color,true)}
  function pane(x,d,w,t,y,h){
    const p={x,d,w,t,y,h}
    panes.push(p);blocks.push(p)
    return p
  }
  // Permanent glazed screen on both faces of the projecting entrance.
  for(const lateral of [false,true]){
    const mid=lateral?2.64:0
    const point=(a)=>lateral?[side,mid+a]:[a,0]
    function strip(a,w,t,y,h,color,solid=true){
      const [x,d]=point(a)
      return add(x,d,lateral?t:w,lateral?w:t,y,h,color,solid)
    }
    for(const [a,w] of [[-2.27,.62],[0,.12],[2.27,.62]])
      strip(a,w,.24,0,2.98,white).jamb=true
    strip(0,5.16,.26,2.98,.16,steel)
    strip(0,5.16,.31,4.23,head-4.23,white)
    const [x,d]=point(0)
    pane(x,d,lateral?.06:5.16,lateral?5.16:.06,3.14,1.09)
    for(const a of [-2.51,0,2.51])strip(a,.09,.12,3.14,1.09,steel,false)
    for(const sign of signs){
      const center=sign*1.01,[u,v]=point(center)
      doors.push([u,-v,lateral?0:1.9,lateral?1.9:0])
      for(const k of signs){
        const [hx,hd]=point(center+k*.95)
        leaves.push({hx,hz:-hd,k,lateral,open:0,width:.95})
      }
    }
    features.push({id:id+(lateral?'-ramp':'-main'),kind:'exit',publicEntry:true,outdoors:true,
      x:lateral?side:0,z:lateral?-2.64:0,get name(){return lateral?t('floor.ramp','Ramp'):t('floor.stairs','Stairs')},to:[]})
  }
  features[0].x=1.01
  features[1].z=-3.65
  // Carry the side opening across the actual angled return, including the corner.
  wall(-2.61,.045,.23,.21,0,head)
  wall(-2.58,5.23,.28,.2,0,head)
  // The black powered opener is on the right when entering the side doors.
  // Coordinates of its face and the deck reach zone use the same post.
  const plate={x:side-.12,d:.29,h:1.02}
  add(plate.x-.019,plate.d,.038,.19,plate.h-.115,.23,dark)
  blocks.push({x:plate.x-.03,d:plate.d,w:.06,t:.19,y:plate.h-.115,h:.23,jamb:true})
  add(plate.x-.041,plate.d,.006,.136,plate.h-.081,.162,steel)
  let holdUntil=0,button
  const extent=right-2.58,bay=extent/7
  for(let j=0;j<7;j++){
    const x=2.58+(j+.5)*bay
    wall(x,0,bay,.2,-.9,1.19,white)
    wall(x,0,bay,.2,4.21,head-4.21,white)
    wall(x-bay/2+.065,0,.13,.2,.29,3.92,white)
    pane(x+.065,0,bay-.13,.066,.29,3.92)
    add(x,0,bay,.13,3.29,.073,steel)
    windows.push([x+.065,0,bay-.13,0])
  }
  wall(right-.08,10.57,.16,21.14,0,head)
  wall((right-2.59)/2,21.22,right+2.59,.16,0,head)
  wall(-2.67,19.92,.16,2.44,0,head)
  wall(-3.915,18.78,2.65,.16,0,head)
  // Pale sidelights along the return, obscure glass at the service wing.
  for(let i=0;i<5;i++){
    const x=-12.29+(i+.5)*1.94
    wall(x,5.29,1.94,.2,-1,1.31)
    wall(x,5.29,1.94,.2,4.21,head-4.21)
    wall(x-.91,5.29,.12,.2,.31,3.9)
    const light=pane(x+.06,5.29,1.82,.07,.31,3.9)
    light.frosted=true
    if(i===4)windows.push([x+.06,-5.29,1.82,0])
    add(x,5.29,1.94,.12,3.31,.074,steel)
  }
  wall(-5.32,12.04,.16,13.32,0,head)
  // Exhibit D shows the block but no WC threshold or fountain position.
  // Keep the sales return walkable without targeting a blank partition.
  for(const r of rooms){
    const x=r.x+r.w/2,d=-r.z-r.d/2
    add(x,d,r.w,r.d,-.21,.21,'#b69776')
    const bearing=r.id==="sales" ? .08 : 0
    add(x+bearing/2,d,r.w+bearing,r.d,head,.18,white)
  }
  for(let row=0;row<16;row++)for(let col=0;col<15;col++)
    if((row+col)%2===0)add(-1.865+1.34*col,.68+1.32*row,1.33,1.31,0,.006,'#d2b78f')
  // Slender suspensions, clear canopies, raised deck and yellow nosings.
  pane(0,-.83,4.48,1.62,3.18,.06)
  pane(-3.31,2.64,1.42,4.46,3.18,.06)
  for(const k of signs){
    rods.push([[k*1.72,3.22,1.47],[k*1.72,4.18,0],.024])
    rods.push([[-3.94,3.22,-2.64+k*1.63],[side,4.18,-2.64+k*1.63],.024])
  }
  add(0,-.9,8.5,1.8,-1.04,1.04,deck)
  add((-7.92+side)/2,2.735,7.92+side,2.47,-1.04,1.04,deck)
  // NPS physical-mobility.htm and Gift-Pavilion-Ramp.jpg. The ramp
  // and the upper stair landing share the deck around the corner post.
  add(-3.95,.75,2.72,1.5,-1.04,1.04,deck)
  add(-4.78,-.9,1.06,1.8,-1.04,1.04,deck)
  for(let j=1;j<9;j++)add(-4.78,-.2*j,1.06,.012,0,.003,dark)
  for(let j=1;j<=7;j++)add(-3.95,.2*j,2.72,.012,0,.003,dark)
  add(-3.95,4.385,2.72,.83,-1.04,1.04,deck)
  for(let j=0;j<5;j++){
    const top=(j-4)*.15,d=-4.05+(j+.5)*.45
    wall(0,d,8.5,.45,-1.04,1.04+top,deck).step=true
    add(0,d-.211,8.5,.025,top-.02,.02,'#efc933')
  }
  for(let j=1;j<9;j++)add(0,-.2*j,8.5,.012,0,.003,dark)
  function rail(x,a,b,ya,yb,n){
    for(let j=0;j<=n;j++){
      if(j===0&&(a===-1.78||a===1.5))continue
      const d=a+(b-a)*j/n,y=ya+(yb-ya)*j/n
      wall(x,d,.068,.068,y-.09,1.1,white).rail=true
    }
    for(const h of [.42,.71,1]){
      rods.push([[x,ya+h,-a],[x,yb+h,-b],h===1?.036:.018])
      const count=Math.ceil((b-a)/.32)
      for(let j=0;j<count;j++){
        const t=(j+.5)/count
        blocks.push({x,d:a+t*(b-a),y:ya+t*(yb-ya)+h-.035,w:.065,t:(b-a)/count,h:.07,rail:true})
      }
    }
  }
  for(const x of [-4.18,-2.03,0,2.03,4.18])rail(x,-4.05,-1.78,-Y,0,2)
  for(const x of [-7.88,-6.24])rail(x,-8.1,1.5,-Y,0,7)
  rail(4.18,-1.78,-.11,0,0,1)
  rail(-5.26,-1.78,1.5,0,0,3)
  rail(-7.88,1.5,3.94,0,0,2)
  // Hold the outer edges of the raised return without a bar across
  // either access. Register the same lateral rails at torso height.
  for(const [d,l,r] of [[-1.78,-5.26,-4.18],[4.75,-5.26,side],[1.55,-6.24,-5.26],[3.92,-7.88,-5.26]]){
    for(const h of [.42,.71,1])wall((l+r)/2,d,r-l,.052,h-.026,.052,white).rail=true
    for(const x of [l+.05,r-.05])wall(x,d,.056,.056,0,1.02,white).rail=true
  }
  // Two broad through aisles and a cross aisle. Fixture placements fitted.
  for(const d of [4.9,9.1,13.3,17.5]){
    for(const x of [3.72,8.32,13.1]){
      add(x,d,1.06,2.14,.006,1.48,steel)
      blocks.push({x,d,w:1.31,t:2.18,y:.006,h:1.53})
      for(const k of signs){
        add(x+k*.534,d,.02,2.07,.1,1.32,dark)
        for(let n=0;n<3;n++){
          const h=.12+n*.44
          add(x+k*.59,d,.13,2.12,h,.044,oak)
          for(let j=0;j<6;j++)add(x+k*.58,d-.82+j*.326,.115,.205,h+.044,.265,
            ['#2f5769','#ab644c','#4e8481','#c9a964'][(n+j)%4])
        }
      }
      add(x,d,1.31,2.18,1.486,.05,oak)
    }
    add(7.64,d,20,.22,4.27,.45,white)
    add(7.64,d+.37,20,.1,4.18,.08,steel)
    for(const x of [1,6,10.5,15.6]){
      add(x,d+.37,.18,.19,4.04,.14,'#fff1ce')
      lights.push([x,4,-d-.37])
    }
  }
  wall(16.31,10.12,1.04,7,.006,1.03,oak)
  wall(16.31,10.12,1.18,7.14,1.036,.085,dark)
  for(const d of [8.45,11.76])add(16.2,d,.44,.63,1.121,.37,steel)
  features.push({id:id+'-counter',x:15.03,z:-10.12,get name(){return t('floor.checkout','Checkout')},kind:'service',to:[]})
  for(const x of [2.7,9.37]){
    seats.push(wall(x,20.18,2.48,.5,.39,.09,oak))
    for(const k of signs)wall(x+k*.98,20.18,.136,.45,.006,.384,dark)
  }
  const fixed=blocks.filter(p=>p.y<1.9&&p.y+p.h>-.85&&!p.step)
  for(const p of fixed){
    if(p.rail||p.x< -5.32)continue
    const {x,d,w,t,y,h}=p
    obstacles.push([x,y,-d,w,h,t])
    footprints.push({kind:h>1.8?'partition':'furniture',points:[
      [x-w/2,-d-t/2],[x+w/2,-d-t/2],[x+w/2,-d+t/2],[x-w/2,-d+t/2]]})
  }
  const count=obstacles.length
  function pose(l,f){
    const r=l.lateral?Math.PI/2-l.k*f*Math.PI/2:l.k*f*Math.PI/2
    const C=Math.cos(r),S=Math.sin(r)
    return {x:l.hx-l.k*l.width*C/2,z:l.hz+l.k*l.width*S/2,r,C,S}
  }
  function bounds(q){
    return [q.x,0,q.z,.95*Math.abs(q.C)+.12*Math.abs(q.S),2.98,.95*Math.abs(q.S)+.12*Math.abs(q.C)]
  }
  function sync(){
    obstacles.length=count
    for(const l of leaves){
      const q=pose(l,l.open)
      l.q=q;obstacles.push(bounds(q))
      if(l.group)l.group.rotation.y=q.r
      if(l.body){
        const [x,z]=world(q.x,q.z)
        Object.assign(l.body,{x:x+origin.x,z:z+origin.z,c:Math.cos(yaw+q.r),s:Math.sin(yaw+q.r)})
      }
    }
  }
  sync()
  const reviewObstacles=()=>obstacles.slice(0,count).concat(leaves.map(l=>bounds(pose(l,l.open<0?-1:1))))
  function tick(initial=false){
    const p=G.player?.pos
    if(!p||!origin)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z),h=p.y-origin.y-base
    const radius=G.player.shape?.r??.4,overlap=h+.16<2.98&&h+1.85>0
    if(overlap&&locate(x,-z))G.env.indoors=true
    const now=performance.now(),step=Math.max(0,Math.min(.08,(now-last)/1000))*4
    last=now
    // Proximity activation from the clear deck beside the sweep. No
    // required prompt. Never bypass the occupied-sector check below.
    const reach=plate.x-x
    const pressing=overlap&&Math.abs(h)<.2&&reach>=radius+.06&&reach<.94&&
      Math.abs(z+plate.d)<.49&&-z<.68-radius-.065
    if(pressing)holdUntil=now+4500
    const powered=now<holdUntil
    if(button)button.position.x=plate.x-(pressing ? .046 : .052)
    let changed=false
    for(const l of leaves){
      const u=l.lateral?l.k*(z-l.hz):l.k*(l.hx-x),v=l.lateral?l.hx-x:z-l.hz
      const near=overlap&&((l.lateral&&powered)||(Math.abs(v)<3.35&&Math.abs(u-.475)<2.48))
      const target=near?(l.open<0?-1:1):0
      if(initial&&overlap){
        for(const f of [target,l.open,1,-1,0]){
          const q=pose(l,f),a=x-q.x,b=z-q.z
          const dist=Math.hypot(Math.max(0,Math.abs(a*q.C-b*q.S)-.475),
            Math.max(0,Math.abs(a*q.S+b*q.C)-.06))
          if(dist>=radius-1e-7){l.open=f;changed=true;break}
        }
        continue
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
    if(changed||initial)sync()
  }
  function sample(ground){
    terrain=ground
    base=-Infinity
    function include(x,d,offset){
      base=Math.max(base,ground(...world(x,-d))+offset+.052)
    }
    for(const r of rooms)for(let i=0;i<=10;i++)for(let j=0;j<=10;j++)
      include(r.x+r.w*i/10,-r.z-r.d*j/10,0)
    for(let j=0;j<=20;j++)for(let i=0;i<=16;i++){
      const d=-8.1+j*.48
      include(-7.92+1.72*i/16,d,Y*(1-j/20))
      include(-5.31+2.72*i/16,-1.8+6.6*j/20,0)
      include(-4.25+8.5*i/16,Math.min(0,d),Y*clamp((-d-1.8)/2.25))
      include(-7.92+5.33*i/16,1.5+2.47*j/20,0)
    }
    for(const l of leaves)include(l.hx,-l.hz,0)
  }
  function top(x,d){
    if(locate(x,d))return base
    if(!approach(x,d))return
    if(x< -6){
      if(d< -8.1)return base-Y+(terrain(...world(x,-d))+.015-base+Y)*clamp((-8.1-d)/2)
      return base-Y*clamp((1.5-d)/9.6)
    }
    if(d>=-1.8)return base
    if(d>=-4.05)return base-.15*Math.max(0,4-Math.floor((d+4.05)/.45))
    const y=terrain(...world(x,-d))+.015
    return base-Y+(y-base+Y)*clamp((-d-4.05)/4.05)
  }
  return {id,door,paved,entryId:id+'-main',pitch:-.14,approach:7.8,
    splitContact:i=>i===front||i===(front+1)%8||i===(front+2)%8,wall(){},roof(){return false},tickEntry:()=>tick(),
    components:[{id:'screen',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'track-'+i,glass:false,lightSource:true,light:{kind:'lamp',position,floorId:'1',color:'#fff2d9',control:'always',groupId:id}}))],
    blockedAt(px,pz){
      const [x,z]=local(px,pz),d=-z
      if(x< -14||x>20||d< -11||d>27)return false
      tick()
      if(fixed.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(d-p.d)<p.t/2))return true
      if(leaves.some(({q})=>Math.abs((x-q.x)*q.C-(z-q.z)*q.S)<.475&&Math.abs((x-q.x)*q.S+(z-q.z)*q.C)<.06))return true
      if(paved(x,z))return false
      return x>=side&&x<=right&&d>0&&d<21.4||x>=-12.24&&x<=9.2&&d>=5.3&&d<25.7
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
      if(!r||z>=0||Math.abs(y+terrain(ex,ez)-base)>2.1)return
      return {name,id:'1',room:r.name,plans,obstacles,reviewObstacles,x,z,planAngle:-yaw,outline:true}
    },
    interior(b,{ground,store,offset,solid,parent}){
      sample(ground);origin=offset;mount=parent
      for(const l of leaves){l.body=null;l.group=null}
      tick(true)
      if(!store)return
      for(const p of blocks){
        const [x,z]=world(p.x,-p.d),y=origin.y+base+p.y
        store.add(solid(x+origin.x,z+origin.z,p.w/2,p.t/2,yaw,y,y+p.h,p.jamb||p.step?'smooth':'wall',
          p.step?{stair:true,noGrip:true}:p.jamb?{noGrip:true}:null))
      }
      for(const l of leaves){
        const [x,z]=world(l.q.x,l.q.z),y=origin.y+base
        const body=solid(x+origin.x,z+origin.z,.475,.06,yaw+l.q.r,y,y+2.98,'smooth',{sweepRadius:2,noGrip:true})
        const saved=store.add(body)
        l.body=saved&&Number.isFinite(saved.x)?saved:body
      }
    },
    drawElevation(b,{i,box,quad,T,parent}){
      if(i===(front+1)%8||i===(front+2)%8)return true
      if(i!==front)return false
      const mounted=mount===parent&&!!origin,y=base??b.base
      b.doors??=[]
      b.doors.push({...door,y})
      for(const [x,d,r] of [[-1.01,0,yaw],[side,1.63,yaw-Math.PI/2],[side,3.65,yaw-Math.PI/2]]){
        const [sx,sz]=world(x,-d)
        b.doors.push({x:sx,z:sz,y,length:1.9,width:1.9,normal:r,primary:false})
      }
      for(const p of pieces){
        const [x,z]=world(p.x,-p.d)
        box(x,y+p.y+p.h/2,z,p.w,p.h,p.t,yaw,p.color)
      }
      if(terrain){
        function point(x,d){
          const [u,v]=world(x,-d)
          return [u,top(x,d)??terrain(u,v),v]
        }
        function path(x,w,a,b,n,m,colors){
          for(let i=0;i<n;i++)for(let j=0;j<m;j++){
            const l=x+w*i/n,r=x+w*(i+1)/n,A=a+(b-a)*j/m,B=a+(b-a)*(j+1)/m
            quad(point(l,B),point(l,A),point(r,A),point(r,B),colors[(i+j)%colors.length])
          }
        }
        path(-4.25,8.5,-8.1,-4.05,17,16,['#995a48','#9e5e4d','#9a594b'])
        path(-7.92,1.72,-10.1,-8.1,4,6,[deck])
        path(-7.92,1.72,-8.1,1.5,1,48,[deck,'#956f52'])
      }
      const root=new T.Group()
      root.position.set(dx,y,dz);root.rotation.y=yaw;parent.add(root)
      const unit=new T.BoxGeometry(),metal=new T.MeshStandardMaterial({color:white,metalness:.28}),
        clear=new T.MeshStandardMaterial({color:'#8cb1b9',transparent:true,opacity:.32,roughness:.23,depthWrite:false})
      function panel(group,m,x,y,z,w,h,t){
        const p=new T.Mesh(unit,m)
        p.position.set(x,y,z);p.scale.set(w,h,t);group.add(p)
        return p
      }
      const frost=new T.MeshStandardMaterial({color:0x698385,roughness:.7,transparent:true,opacity:.88})
      const push=panel(root,metal,plate.x-.052,plate.h,-plate.d,.013,.099,.127)
      if(mounted)button=push
      for(const p of panes)panel(root,p.frosted?frost:clear,p.x,p.y+p.h/2,-p.d,p.w,p.h,p.t)
      const up=new T.Vector3(0,1,0)
      for(const [a,b,r] of rods){
        const mid=new T.Vector3(...a).lerp(new T.Vector3(...b),.5)
        const dir=new T.Vector3(...b).sub(new T.Vector3(...a))
        const rod=panel(root,metal,mid.x,mid.y,mid.z,r*2,dir.length(),r*2)
        rod.quaternion.setFromUnitVectors(up,dir.normalize())
      }
      for(const l of leaves){
        const group=new T.Group()
        group.position.set(l.hx,0,l.hz);group.rotation.y=l.q.r;root.add(group)
        if(mounted)l.group=group
        panel(group,clear,-l.k*.475,1.54,0,.79,2.66,.04)
        for(const u of [.04,.91])panel(group,metal,-l.k*u,1.49,0,.08,2.98,.08)
        panel(group,metal,-l.k*.475,.105,0,.79,.21,.08)
        panel(group,metal,-l.k*.475,2.925,0,.79,.11,.08)
        for(const k of signs)panel(group,metal,-l.k*.84,1.19,.043*k,.045,.55,.034)
      }
      if(mounted){
        const covers=G.sys.rainCovers??=new Map()
        covers.set(root,[...rooms.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.25,top:head+.18})),
          ...panes.filter(p=>p.y===3.18).map(p=>({x:p.x,z:-p.d,w:p.w,t:p.t,bottom:-.26,top:3.24}))])
        for(const i of [0,3,5,10,12,15]){
          const lamp=new T.PointLight(0xffefd7,26,9,2)
          lamp.position.set(...lights[i]);root.add(lamp)
        }
        for(const p of seats){
          const [x,z]=world(p.x,-p.d)
          const matrix=new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(p.w/2.78,.48/.52,1)).setPosition(x,y,z)
          addBench(parent,matrix,origin,{get inside(){
            const player=G.player,q=player?.pos
            if(!q||!origin||Math.abs(q.y-origin.y-y)>.14)return false
            const [a,b]=local(q.x-origin.x,q.z-origin.z),reach=b+p.d
            if(locate(a,-b)!==rooms[0]||Math.abs(a-p.x)>p.w/2-.29+.001)return false
            return player.seat?.bench?Math.abs(reach)<.2:reach>.66&&reach<=1.32
          }})
        }
        root.children[0].onBeforeRender=()=>tick()
        parent.addEventListener('removed',function release(){
          parent.removeEventListener('removed',release)
          covers.delete(root)
          for(const item of root.children)if(item.isLight)item.dispose?.()
          if(mount===parent){mount=origin=terrain=button=null;base=undefined;holdUntil=0}
        })
      }
      unit.addEventListener('dispose',()=>{metal.dispose();clear.dispose();frost.dispose()})
      return true
    }}
}
