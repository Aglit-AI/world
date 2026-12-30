// map-ref: thrive-warriors-plaza
// Plaza and upper shop. Q-SYS pp 1–2, Shawmut and YaniMade constrain
// materials and fixture families. Rear display limits are estimates.
// Internal circulation inferred. Keep existing West Plaza hosts.
// Golden State Shop (OSM Warriors Shop 9247776174). 2026-12-28 partial.
// https://sfocii.org/files/2026-06/Item%202%20-%20Arena%20Entertainment%20Zone.pdf#page=17
// https://commissions.sfplanning.org/cpcpackets/2014-002701OFA.pdf#page=96
// Site context and North Tower only. No surveyed fit-out or entry node.
// https://www.shawmut.com/project/fanatics-warriors-shop (court wood, pendants, curved soffit)
// https://www.yanimade.com/chase-center-team-store-1 (open glass entrance)
// https://www.chasecenter.com/vendor/golden-state-shop/ (racks and concrete)
// https://www.qsys.com/resource-files/casestudies/q_cs_warriorsshop.pdf
// OpenFreeMap 20261220_080001_pt z14 2621/6333, five corners in metres
// from the shop POI. Also decoded 2622/6333: same part, centre west of seam.
// 4 m is tile rendering height only. Door station, swing, display boundaries,
// finishes and fixtures estimated. Second level location inferred. Keep
// sfMissionBay's arena, seating, towers, adjacent podium and plaza intact.
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
const id='thrive-warriors',name='Golden State Shop · Warriors Shop'
const blue='#123663',yellow='#ffc43d',black='#202631',white='#eeeae3'
export function apply(data,frame,key,i,j){
  if(i!==2621||j!==6333)return
  const [cx,cz]=frame.position(37.76855,-122.38792)
  const marks=[[-9,-18.64],[9.86,-20.06],[11.27,-4.48],[1.36,1.18],[-7.14,7.32]]
  const matches=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.tiered||b.residence||
      b.rim.length!==1||b.rim[0].length!==5||Math.hypot(b.x-cx,b.z-cz)>23)continue
    const ring=b.rim[0]
    const ix=marks.map(([a,d])=>ring.findIndex(([x,z])=>Math.hypot(x-cx-a,z-cz-d)<.85))
    if(ix.every((n,k)=>n>=0&&n===(ix[0]+k)%5))matches.push([b,ix[3]])
  }
  if(matches.length!==1)return
  const [b,edge]=matches[0],ring=b.rim[0]
  const [u,v]=ring[edge],[a,d]=ring[(edge+1)%5],len=Math.hypot(u-a,v-d)
  const c=(u-a)/len,s=(d-v)/len,angle=Math.atan2(s,c)
  const ox=u-3.8*c,oz=v+3.8*s
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const door={x:ox,z:oz,normal:angle,length:2.2,primary:true,side:'Thrive City'}
  const outline=[[-2.9,0],[3.6,0],[3.6,-8.4],[-1.2,-8.4],[-1.2,-5.5],[-2.9,-5.5]]
  const room={id:'sales',name:'Plaza sales floor',kind:'room',x:-2.9,z:-8.4,w:6.5,d:8.4,visitRings:[outline]}
  const inRoom=(x,z)=>x>=(z< -5.5?-1.2:-2.9)&&x<=3.6&&z>=room.z&&z<=0
  const inShell=(x,z)=>{
    let yes=false
    for(let k=0,m=4;k<5;m=k++){
      const [p,q]=ring[k],[r,t]=ring[m]
      if((q>z)!==(t>z)&&x<p+(z-q)*(r-p)/(t-q))yes=!yes
    }
    return yes
  }
  if(!outline.slice(2).every(([x,z])=>inShell(...world(x,z))))return
  const plan={building:id,id:'P',floorLabel:'Plaza',revision:2,y:0,estimated:true,partial:true,
    source:'https://www.shawmut.com/project/fanatics-warriors-shop',
    rooms:[room],doors:[[0,0,2.2,0]],glazingLines:[],footprints:[],furniture:[],
    features:[{id:id+'-plaza',name:'Thrive City',x:0,z:0,kind:'exit',outdoors:true,publicEntry:true,to:[]}]}
  const plans=[plan],pieces=[],panes=[],blocks=[],lights=[],obstacles=[]
  const box=(x,y,z,w,h,t,color,yaw=0)=>pieces.push({x,y,z,w,h,t,color,yaw})
  function contact(x,z,w,t,h,kind='partition'){
    blocks.push({x,z,w,t,h})
    const l=Math.max(-2.9,x-w/2),r=Math.min(3.6,x+w/2)
    const f=Math.min(0,z+t/2),g=Math.max(room.z,z-t/2)
    if(l>=r||f<=g)return
    obstacles.push([(l+r)/2,0,(f+g)/2,r-l,h,f-g])
    plan.footprints.push({kind,points:[[l,g],[r,g],[r,f],[l,f]]})
  }
  const ends=[3.8-len,3.8]
  for(const k of [-1,1]){
    const end=k<0?ends[0]:ends[1],w=Math.abs(end)-1.1,x=(end+1.1*k)/2
    contact(x,0,w,.11,3.05)
    const n=Math.ceil(w/1.55)
    for(let j=0;j<n;j++){
      const at=k*(1.1+(j+.5)*w/n)
      panes.push([at,1.5,0,w/n-.055,2.82])
      box(at+k*(w/n)/2,1.5,0,.055,2.82,.11,black)
    }
    const l=Math.max(x-w/2,-2.9),r=Math.min(x+w/2,3.6)
    plan.glazingLines.push([l,0,r,0])
    box(x,.045,0,w,.09,.13,black)
    box(1.1*k,1.48,0,.065,2.96,.14,black)
  }
  panes.push([0,2.76,0,2.135,.3])
  box(0,2.575,0,2.2,.07,.13,black)
  const mid=(ends[0]+ends[1])/2
  box(mid,3.46,0,len,1,.2,blue)
  box(mid,2.935,0,len,.05,.13,black)
  box(mid,3.01,.11,len,.055,.045,yellow)
  // Public slice stops at perimeter display walls. No implied back rooms.
  for(const [x,z,w,t] of [[-2.9,-2.75,.12,5.5],[3.6,-5.15,.12,6.5],[-2.05,-5.5,1.58,.12],[-1.2,-6.92,.12,2.96],[1.2,-8.4,4.68,.12]]){
    box(x,1.795,z,w,3.59,t,blue)
    contact(x,z,w,t,3.59)
  }
  box((ends[0]-2.96)/2,-.065,-.2,-2.96-ends[0],.13,.4,black)
  for(let j=0;j<3;j++){
    // Estimated rear-mounted display hardware inside the existing case.
    const x=-3.55-j,cloth=[white,yellow,blue][j],trim=j===2?yellow:blue
    box(x,2.32,-.3225,.7,.035,.085,'#737a80')
    box(x,1.58,-.28,.76,1.15,.07,cloth)
    for(const k of [-1,1]){
      box(x+k*.27,2.26,-.28,.18,.21,.07,cloth)
      box(x+k*.197,2.26,-.241,.034,.21,.008,trim)
      box(x+k*.355,1.58,-.241,.05,1.15,.008,trim)
    }
    box(x,2.13,-.241,.36,.05,.008,trim)
    box(x,1.07,-.241,.66,.035,.008,trim)
  }
  // Glazed display return on the short side beyond the sales slice.
  box((ends[0]-2.96)/2,1.55,-.41,-2.96-ends[0],3.1,.09,black)
  const slabs=[[.35,-2.75,6.5,5.5],[1.2,-6.95,4.8,2.9]]
  for(const [x,z,w,d] of slabs){
    box(x,3.65,z,w,.12,d,white)
    box(x,-.082,z,w,.156,d,'#908e87')
  }
  box(.35,-.002,-.75,6.5,.004,1.5,'#adaea9')
  // Freestanding jersey rails. Keep a continuous aisle to the cap display.
  for(const x of [-1.93,2.48]){
    // 58 cm jerseys plus 8 cm each side. Keep the real plinth,
    // access raster and mounted collision on the same envelope.
    const rackWidth=.74
    contact(x,-2.94,rackWidth,2.05,1.665,'furniture')
    box(x,.09,-2.94,rackWidth,.18,2.05,black)
    for(const z of [-3.9,-1.98])box(x,.8975,z,.045,1.435,.045,black)
    box(x,1.64,-2.94,.05,.05,1.98,black)
    for(let n=0;n<11;n++){
      const z=-3.8+n*.17,color=[yellow,blue,white][(n+(x<0?0:1))%3]
      const trim=color===blue?yellow:blue
      box(x,1.04,z,.58,.88,.089,color)
      // Connect the shoulder bar to the underside of the rail.
      box(x,1.565,z,.38,.018,.02,'#af895d')
      box(x,1.5945,z,.016,.041,.016,'#737a80')
      for(const k of [-1,1])box(x+k*.21,1.5375,z,.13,.115,.089,color)
      box(x,.69,z,.59,.045,.094,trim)
      if(n===10){
        box(x,1.455,z+.0485,.29,.05,.008,trim)
        for(const k of [-1,1])box(x+k*.265,1.04,z+.0485,.035,.88,.008,trim)
      }
    }
  }
  // Folded apparel table to the right of the clear through aisle.
  contact(2.46,-5.91,1.36,1.68,1.18,'furniture')
  box(2.46,.835,-5.91,1.36,.07,1.68,'#c38b56')
  for(const x of [1.88,3.04])for(const z of [-6.65,-5.17])box(x,.4,z,.055,.8,.055,black)
  for(let j=0;j<6;j++){
    const x=2.18+.56*(j%2),z=-6.44+.53*Math.floor(j/2)
    for(let i=0;i<5-j%3;i++){
      box(x,.901+i*.062,z,.43,.06,.4,[blue,yellow,white,'#9880c3',black,blue][j])
      box(x,.901+i*.062,z+.201,.13,.014,.006,j===2?blue:white)
    }
  }
  contact(1.2,-8.08,4.56,.52,2.35,'furniture')
  box(1.2,1.175,-8.304,4.56,2.35,.072,black)
  for(let n=0;n<4;n++){
    const y=.55+.49*n
    box(1.2,y,-8.055,4.56,.05,.42,white)
    for(let j=0;j<10;j++){
      const x=-.825+j*.45
      box(x,y+.12,-8.07,.26,.18,.23,[yellow,black,white][(j+n)%3])
      box(x,y+.044,-7.906,.27,.033,.16,blue)
    }
  }
  for(let n=-8;n<=8;n++){
    const t=n*.14
    box(.35+2.82*Math.sin(t),3.32,-3.5+2.82*Math.cos(t),.407,.3,.27,white,t)
  }
  for(const x of [-1.75,.35,2.45])for(const z of [-1.7,-4.1,-6.9]){
    if(z===-6.9&&x<0)continue
    lights.push([x,2.88,z])
    box(x,3.31,z,.025,.58,.025,black)
    box(x,2.99,z,.32,.19,.32,black)
  }
  // Existing tenant only. Two levels documented by Shawmut and Q-SYS.
  // East return, room distribution and staircase are inferred game geometry.
  const up=3.81,head=-9.2,toe=-2.6,ax=4.7,run=.3
  const wing=(x,z)=>x>=3.6&&x<=13&&z>=-11.6&&z<=0
  const flight=(x,z)=>x>=3.6&&x<=5.8&&z>=head&&z<=toe
  const stepY=z=>Math.min(22,Math.max(1,1+Math.floor((toe-z)/run)))*up/22
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  const topPlan={building:id,id:'U',floorLabel:'2',revision:1,y:up,source:plan.source,
    rooms:[],doors:[],features:[],glazingLines:[],windows:[],footprints:[],furniture:[]}
  plans.push(topPlan)
  plan.revision=3
  plan.doors.push([3.6,-1,0,1.8])
  const decks=[[8.3,-5.8,9.4,11.6,0],[8.3,-1.3,9.4,2.6,up],
    [9.4,-5.9,7.2,6.6,up],[8.3,-10.4,9.4,2.4,up]]
  for(const [x,z,w,d,y] of decks)box(x,y-.112,z,w,.216,d,'#a9a69e')
  box(8.3,7.26,-5.8,9.4,.16,11.6,white)
  const steps=[],seats=[]
  function part(k,x,z,w,d,h,color,kind='partition',offset=0){
    const y=k*up+offset
    if(color)box(x,y+h/2,z,w,h,d,color)
    blocks.push({x,z,w,t:d,h,y})
    obstacles.push([x,y,z,w,h,d])
    const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2
    plans[k].footprints.push({kind,points:[[l,a],[r,a],[r,b],[l,b]]})
  }
  for(let n=0;n<22;n++){
    const z=toe-(n+.5)*run,y=(n+1)*up/22
    steps.push({z,y})
    box(ax,y/2,z,2.08,y,run,stoneColor(n))
    box(ax,y-.024,z+.141,2.08,.035,.02,yellow)
    part(0,5.8,z,.082,run,1.04,blue,'partition',y)
    box(5.8,y+1.055,z,.1,.03,run,'#ca9354')
  }
  function stoneColor(n){return n%2?'#5b626a':'#535b62'}
  // Close only the low end of the upper void. The landing remains open.
  part(1,ax,toe+.05,2.12,.1,1.05,blue)
  for(const k of [0,1]){
    const p=plans[k],y=k*up,h=k?3.37:3.59
    const names=k?['Team apparel','Fitting room','Team office','Packing room']:
      ['Checkout','Restroom','Staff room','Stockroom']
    p.confidence={layout:'inferred',levels:'documented',fixtures:'inferred'}
    p.features.push({id:'shop-stair',kind:'stairs',connectionId:'shop-stair',
      name:k?'Plaza':'Team apparel',x:ax,z:k?-10.1:-1.68,to:[k?'P':'U']})
    const ring=[[3.6,0],[13,0],[13,-3.2],[9.5,-3.2],[9.5,-11.6],[3.6,-11.6]]
    ring.push([3.6,head],[5.8,head],[5.8,toe],[3.6,toe])
    p.rooms.push({id:k?'team':'checkout',name:names[0],kind:'room',x:3.6,z:-11.6,
      w:9.4,d:11.6,visitRings:[ring],labelAt:[7.6,-5.8]})
    p.rooms.push({id:'flight',kind:'stairs',name:'Stairs',x:3.6,z:head,w:2.2,d:6.6})
    part(k,13,-5.8,.12,11.6,h,blue)
    part(k,8.3,-11.6,9.28,.12,h,blue)
    if(k)part(k,3.6,-5.8,.12,11.6,h,white)
    else part(k,3.6,-10,.12,3.2,h,white)
    part(k,11.25,-3.2,3.4,.1,h,white)
    for(let j=0;j<3;j++){
      const z=-4.6-2.8*j
      p.rooms.push({id:'suite-'+j,name:names[j+1],kind:'room',x:9.5,z:z-1.4,w:3.5,d:2.8})
      p.doors.push([9.5,z,0,1.4])
      for(const sign of [-1,1])part(k,9.5,z+sign*1.05,.1,.7,h,white)
      if(j<2)part(k,11.25,z-1.4,3.4,.1,h,white)
      box(9.5,y+(h+2.38)/2,z,.1,h-2.38,1.4,white)
      if(j===2){
        part(k,12.49,z,.72,2.46,2.13,black,'furniture')
        for(let n=0;n<4;n++)for(let m=0;m<3;m++)
          box(12.12,y+.32+.48*n,z-.75+.75*m,.08,.38,.68,n%2?'#b38959':'#d2b48b')
      }else if(!k&&!j){
        part(k,12.5,z-.47,.78,.62,.46,white,'furniture')
        box(12.79,.68,z-.47,.22,.44,.61,white)
        part(k,12.57,z+.72,.71,.78,.85,'#83888a','furniture')
        box(12.57,.89,z+.72,.69,.08,.76,white)
        box(12.8,1.03,z+.72,.05,.22,.05,black)
      }else{
        part(k,11.55,z-.94,1.65,.55,.46,'#af7847','furniture')
        seats.push([11.55,z-.94,y])
        if(j===1){
          part(k,12.54,z+.44,.71,1.46,.76,'#805837','furniture')
          box(12.54,y+.94,z+.44,.08,.36,.56,black)
        }else box(12.925,y+1.32,z,.022,1.92,1.05,'#aabec6')
      }
      lights.push([11.3,y+2.91,z])
      box(11.3,y+(h+2.93)/2,z,.04,h-2.93,.04,black)
    }
    part(k,8.3,-.06,9.28,.12,h,null)
    p.glazingLines.push([3.8,0,12.94,0])
    for(let n=0;n<6;n++){
      const x=3.8+(n+.5)*1.52
      panes.push([x,y+h/2,-.06,1.46,h-.24])
      box(x-.76,y+h/2,-.06,.06,h,.13,black)
    }
    for(const dy of [.06,h-.06])box(8.36,y+dy,-.06,9.12,.12,.13,black)
    box(3.72,y+h/2,-.06,.14,h,.12,blue)
    box(12.92,y+h/2,-.06,.06,h,.13,black)
    for(const z of [-1.45,-5.9,-10.3]){
      lights.push([7.65,y+2.91,z])
      box(7.65,y+(h+2.93)/2,z,.04,h-2.93,.04,black)
    }
    part(k,10.75,-1.93,3.14,.85,.94,'#a47144','furniture')
    box(10.75,y+.96,-1.93,3.22,.04,.91,white)
    for(let j=0;j<5;j++){
      const x=9.57+j*.59
      if(k)for(let n=0;n<4;n++)box(x,y+1.01+.06*n,-1.93,.49,.058,.51,[blue,white,yellow,'#9071b3',black][j])
      else if(j%3===1)box(x,y+1.14,-1.93,.37,.32,.11,black)
    }
    for(let j=0;j<6;j++){
      const x=6.26+j*.54
      part(k,x,-11.36,.51,.3,2.4,black,'furniture')
      box(x,y+1.51,-11.16,.46,.81,.09,[white,yellow,blue,'#9878bc'][j%4])
      for(const sign of [-1,1])box(x+sign*.164,y+1.97,-11.16,.1,.11,.09,white)
    }
  }
  part(0,ax,head+.06,2.08,.12,3.24,null)
  box(3.6,2.995,-1,.12,1.19,1.8,blue)
  box(mid,5.82,0,len,3.72,.2,blue)
  box(8.35,3.7,-.065,9.1,.22,.13,blue)
  box(8.35,7.43,-.065,9.1,.5,.13,blue)
  const leaves=[-1,1].map(k=>({k,x:k*.55,z:0,turn:0}))
  // A pair is published only once the entire sill and both parking
  // pockets are clear. No panel or spatial index entry before then.
  const pairs=[]
  for(const y of [0,up])for(const center of [-4.6,-7.4,-10.2]){
    pairs.push({y,center,t:0,parts:[-1,1].map(k=>({k}))})
  }
  // Test both radial segments and the arc between them, in either direction.
  function gateBusy(body,start,end){
    if(body.y>=2.54||body.y+body.height<=0)return false
    const r=body.r+.078,low=Math.min(start,end),high=Math.max(start,end)
    for(const k of [-1,1]){
      const u=1.1-k*body.x,v=body.z
      const a=Math.max(low,Math.min(high,Math.atan2(v,u)))
      const c=Math.cos(a),s=Math.sin(a),d=Math.max(0,Math.min(1.1,u*c+v*s))
      if(Math.hypot(u-c*d,v-s*d)<=r)return true
    }
    return false
  }
  let mount
  const panelZ=(pair,k,t)=>pair.center+k*(.35+.7*t)
  function occupied(pair,body,from,to){
    if(body.y>=pair.y+2.36||body.y+body.height<=pair.y)return false
    const dx=Math.max(0,Math.abs(body.x-9.39)-.033)
    if(dx>body.r)return false
    for(const q of pair.parts){
      const a=panelZ(pair,q.k,from),b=panelZ(pair,q.k,to)
      const dz=Math.max(0,Math.min(a,b)-.35-body.z,body.z-Math.max(a,b)-.35)
      if(dx*dx+dz*dz<=body.r*body.r)return true
    }
    return false
  }
  function clearSliders(owner){
    if(!owner||owner!==mount)return
    mount=null
    for(const q of leaves){
      q.group?.removeFromParent()
      q.group=q.hit=null
    }
    for(const pair of pairs){
      pair.live=false
      for(const q of pair.parts){
        q.panel?.removeFromParent()
        q.panel=q.hit=null
      }
    }
  }
  function slide(body,dt){
    if(!mount?.make||![body.x,body.z,body.y].every(Number.isFinite))return
    for(const pair of pairs){
      const near=Math.abs(body.y-pair.y)<1.3&&Math.abs(body.x-9.39)<2.45&&Math.abs(body.z-pair.center)<1.52
      if(!pair.live){
        if(occupied(pair,body,0,1))continue
        pair.t=near?1:0
        for(const q of pair.parts){
          q.z=panelZ(pair,q.k,pair.t)
          q.hit=mount.add(9.39,q.z,.066,.7,pair.y,pair.y+2.36,'smooth',{noGrip:true,sweepRadius:1.2})
          q.panel=mount.make(pair,q)
        }
        pair.live=true
        continue
      }
      // A body at the side can prevent opening just as a body at the
      // sill prevents closing. Recompute the target on every tick, so
      // reversal never uses an old destination or skips a swept strip.
      let target=near?1:0
      if(occupied(pair,body,pair.t,target)){
        target=1-target
        if(occupied(pair,body,pair.t,target))continue
      }
      const next=Math.max(0,Math.min(1,pair.t+(target?1:-1)*dt*4))
      if(next===pair.t||occupied(pair,body,pair.t,next))continue
      pair.t=next
      for(const q of pair.parts){
        q.z=panelZ(pair,q.k,next)
        q.panel.position.z=q.z
        const [X,Z]=world(9.39,q.z)
        q.hit.x=origin.x+X;q.hit.z=origin.z+Z
      }
    }
  }
  function sliderRows(){
    const rows=[]
    for(const pair of pairs)if(pair.live)for(const q of pair.parts)
      rows.push([9.39,pair.y,q.z,.066,2.36,.7])
    return rows
  }
  let floor,ground,origin,last=0,swing=0
  function update(){
    const p=G.player?.pos
    if(!p||!origin)return
    const now=performance.now(),dt=Math.min(.1,(now-last)*.001)
    if(dt<.003)return
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const shape=G.player?.shape
    const body={x,z,y:p.y-origin.y-floor,r:Math.max(.4,shape?.r||0)+.01,
      height:Math.max(1.85,shape?.h||0,shape?.height||0)}
    if(!mount?.makeGate||![x,z,body.y].every(Number.isFinite))return
    slide(body,dt)
    const open=Math.abs(x)<2.35&&Math.abs(z)<3.5&&Math.abs(body.y)<2
    const target=open?Math.PI/2:0
    if(!leaves[0].hit){
      if(gateBusy(body,0,Math.PI/2))return
      swing=target
    }else{
      const next=Math.min(Math.PI/2,Math.max(0,swing+(open?1:-1)*dt*3.8))
      if(next===swing||gateBusy(body,swing,next))return
      swing=next
    }
    for(const leaf of leaves){
      const {k}=leaf
      leaf.turn=k*swing
      leaf.x=k*(1.1-.55*Math.cos(swing))
      leaf.z=.55*Math.sin(swing)
      if(!leaf.hit){
        leaf.hit=mount.add(leaf.x,leaf.z,1.1,.064,0,2.54,'smooth',{noGrip:true,sweepRadius:2.4})
        mount.makeGate(leaf)
      }
      const {group,hit}=leaf
      group.rotation.y=leaf.turn
      if(hit){
        const [px,pz]=world(leaf.x,leaf.z)
        hit.x=origin.x+px;hit.z=origin.z+pz
        hit.c=Math.cos(angle+leaf.turn);hit.s=Math.sin(angle+leaf.turn)
      }
    }
  }

  // Plaza footway crosses at local z ~4.1 (OFM 20261227, 2621/6333).
  // Continue to the recessed glass, within this tenant frontage.
  // Keep the established path near z=4 clear of the movable seat bank.
  const left=-6,right=10,rows=11,dx=1.2,dz=.5
  // Same a-c diagonal as the paving mesh. Interpolate the sampled grade
  // rather than following unsampled terrain inside a paved triangle.
  // Landscape Forms / SWA planter bench. The placement is inferred.
  const bx=7.2,bz=2.14
  let pad=null
  function courtPad(){
    const [X,Z]=world(bx,1.78)
    for(const cell of data.cells.values()){
      if(cell.trees?.some(([x,z])=>Math.hypot(x-X,z-Z)<3.6)||
         cell.sites?.some(q=>q.kind!=='plaza'&&Math.hypot(q.x-X,q.z-Z)<2.6))return null
    }
    let level=floor
    for(const x of [6,7.2,8.4])for(const z of [1,1.5,2,2.5]){
      const h=ground(...world(x,z))
      if(!Number.isFinite(h)||Math.abs(h-floor)>.16)return null
      level=Math.max(level,h+.018)
    }
    return level
  }
  function grade(x,z,base){
    if(pad!=null&&Math.abs(x-bx)<1.21&&z>=1&&z<=2.5)return pad
    const [u,v]=world(x,z)
    const surface=ground(u,v)
    const rise=.074*Math.min(1,(rows*dz-z)/1.0,(x-left*dx)/dx,(right*dx-x)/dx)
    return base+(surface+Math.max(0,rise)-base)*Math.min(1,z/4)
  }
  function apron(x,z){
    const i=Math.min(right-1,Math.max(left,Math.floor(x/dx))),j=Math.min(rows-1,Math.floor(z/dz))
    const a=i*1.2,b=j*.5,f=x/1.2-i,g=2*z-j
    return grade(a,b,floor)*(1-Math.max(f,g))+grade(a+1.2,b+.5,floor)*Math.min(f,g)+
      (f>g?grade(a+1.2,b,floor):grade(a,b+.5,floor))*Math.abs(f-g)
  }
  const art={id,entryId:id+'-entry',door,approach:5,pitch:-.1,
    components:[{id:id+'-glass',glass:true,lightSource:false},...lights.map((position,n)=>({
      id:id+'-pendant-'+n,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:position[1]>up?'U':'P',color:'#fff1da',control:'always',groupId:id}}))],
    tickEntry:update,
    splitContact(n,wall){
      if(n===(edge+4)%5){
        // The return folds to the glazed jamb, not the old oblique chord.
        wall(...ring[n],...world(13,0))
        return true
      }
      return n===edge
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>28||Math.abs(z)>28)return false
      update()
      const h=feet()
      if(Math.abs(x-9.39)<.033&&pairs.some(pair=>pair.live&&h<pair.y+2.36&&h+1.85>pair.y&&
          pair.parts.some(q=>Math.abs(z-q.z)<.35)))return true
      if(blocks.some(q=>h<(q.y||0)+q.h-.075&&h+1.76>(q.y||0)&&Math.abs(x-q.x)<q.w/2&&Math.abs(z-q.z)<q.t/2))return true
      for(const q of leaves)if(q.hit){
        const X=x-q.x,Z=z-q.z,C=Math.cos(q.turn),S=Math.sin(q.turn)
        if(Math.abs(X*C-Z*S)<.55&&Math.abs(X*S+Z*C)<.035)return true
      }
      if(flight(x,z))return Math.abs(h-stepY(z))>.74
      if(wing(x,z))return false
      if(pad!=null&&Math.abs(x-bx)<1.14&&z>1.08&&z<2.42&&h<(pad-floor)+(z<1.86?.78:.48)-.06)return true
      if(z>0&&x>=3.8&&x<=13)return false
      return (h>up-.75||!inRoom(x,z))&&inShell(px,pz)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(Math.abs(x)>14||Math.abs(z)>12)return
      update()
      if(flight(x,z))return floor+stepY(z)
      if(wing(x,z))return floor+(feet()>up-.68?up:0)
      if(inRoom(x,z))return floor
      if(z>0&&z<=rows*dz&&x>=left*dx&&x<=right*dx)return apron(x,z)
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),feet=y+ground(ox,oz)-floor
      const k=feet>=up/2?1:0
      if(z>=0||feet<-.42||feet>7.2||(!wing(x,z)&&(k||!inRoom(x,z))))return
      const current=flight(x,z)?'Stairs':!wing(x,z)?room.name:
        plans[k].rooms.find(q=>q.id.startsWith('suite-')&&x>=q.x&&z>=q.z&&z<=q.z+q.d)?.name||
        (k?'Team apparel':'Checkout')
      update()
      // Access raster accepts only axial boxes. Trace each leaf in short
      // slices instead of filling the entire swept quadrant.
      const moving=[]
      for(const q of leaves)if(q.hit){
        const C=Math.cos(q.turn),S=Math.sin(q.turn)
        for(let j=0;j<10;j++){
          const a=(j-4.5)*.11
          moving.push([q.x+a*C,0,q.z-a*S,.11*C+.064*Math.abs(S),2.54,.11*Math.abs(S)+.064*C])
        }
      }
      return {name,building:id,plans,id:plans[k].id,room:current,x,z,planAngle:-angle,outline:true,obstacles:obstacles.concat(moving,sliderRows())}
    },
    interior(host,kit){
      clearSliders(mount)
      ground=kit.ground;origin=kit.offset;floor=host.base+.085
      pad=courtPad()
      const {store,solid}=kit
      if(!store||!origin)return
      const y=origin.y+floor
      function add(x,z,w,t,lo,hi,kind,more){
        const [X,Z]=world(x,z)
        return store.add(solid(origin.x+X,origin.z+Z,w/2,t/2,angle,y+lo,y+hi,kind,more))
      }
      for(const [x,z,w,d] of slabs){
        add(x,z,w,d,-.16,0,'floor')
        add(x,z,w,d,3.59,3.71,'smooth',{noGrip:true,crossbar:true})
      }
      for(const [x,z,w,d,h] of decks)add(x,z,w,d,h-.22,h,'floor')
      for(const t of steps)add(ax,t.z,2.08,run,Math.max(0,t.y-.2),t.y,'floor',{stair:true,noGrip:true})
      add(8.3,-5.8,9.4,11.6,7.18,7.34,'smooth',{noGrip:true,crossbar:true})
      add(3.6,-1,.12,1.8,2.4,3.59,'smooth',{noGrip:true,crossbar:true})
      for(const h of [0,up])for(let j=0;j<3;j++)
        add(9.5,-4.6-2.8*j,.1,1.4,h+2.38,h+(h?3.37:3.59),'smooth',{noGrip:true,crossbar:true})
      add(0,0,2.2,.12,2.54,3.91,'smooth',{noGrip:true})
      for(const q of blocks)add(q.x,q.z,q.w,q.t,q.y||0,(q.y||0)+q.h,'smooth',{noGrip:true,crossbar:true})
      if(pad!=null){
        // add() offsets both limits from the shop floor, not the apron.
        const rise=pad-floor
        add(bx,1.47,2.28,.78,rise,rise+.78,'thing',{noGrip:true})
        add(bx,bz,2.28,.56,rise,rise+.48,'thing',{noGrip:true})
      }
      mount={parent:kit.parent,add}

    },
    wall(host,{x,z,u,v,base,wall,quad}){
      quad([x,base-.45,z],[x,wall,z],[u,wall,v],[u,base-.45,v],black)
    },
    drawElevation(host,kit){
      const {i,T,parent,signs,quad}=kit
      const base=floor??host.base+.085
      if(i!==edge){
        const {x,z,u,v,l}=kit
        const hi=Math.max(base+7.68,kit.top),lo=base-.4
        if(i===(edge+4)%5){
          // Fold back to the end jamb, leaving a single glazed boundary.
          const [A,B]=world(13,0)
          const span=Math.hypot(A-x,B-z)
          kit.box((x+A)/2,(hi+lo)/2,(z+B)/2,span,hi-lo,.09,-Math.atan2(B-z,A-x),'#4b5862')
        }else kit.box((x+u)/2,(hi+lo)/2,(z+v)/2,l,hi-lo,.09,-Math.atan2(v-z,u-x),'#4b5862')
        return true
      }
      host.doors.push({...door,y:base})
      signs.push({name:'WARRIORS SHOP',theme:{tint:blue},plate:true,eave:base+3.88,
        front:{nx:s,nz:c,a:ox+.13*s,c:oz+.13*c,l:6.25}})
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        kit.box(x,base+p.y,z,p.w,p.h,p.t,angle+p.yaw,p.color)
      }
      const root=new T.Group()
      root.position.set(ox,base,oz);root.rotation.y=angle
      parent.add(root)
      // Shaw & Sons, chasecenter project. Estimated joint spacing,
      // pale concrete with granite and occasional amber aggregate.
      let paving
      if(ground){
        const positions=[],uvs=[],indices=[],stride=right-left+1
        for(let j=0;j<=rows;j++)for(let i=left;i<=right;i++){
          const x=i*dx,z=j*dz
          positions.push(x,grade(x,z,base)-base,z)
          uvs.push(x/2.4,z/2)
          if(i===right||j===rows)continue
          const a=j*stride+i-left,b=a+stride
          indices.push(a,b,b+1,a,b+1,a+1)
        }
        const geo=new T.BufferGeometry()
        geo.setIndex(indices)
        geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
        geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
        geo.computeVertexNormals()
        const data=new Uint8Array(256*256*4)
        let seed=26216333
        for(let v=0;v<256;v++)for(let u=0;u<256;u++){
          seed=(Math.imul(seed,1664525)+1013904223)>>>0
          const i=(v*256+u)*4,chip=seed>>>24
          const joint=u%128===0||v%128===0
          const value=joint?145:chip<9?230:195+((seed>>>16)&15)
          const amber=!joint&&chip===255
          data[i]=amber?172:value
          data[i+1]=amber?119:value-3
          data[i+2]=amber?65:value-10
          data[i+3]=255
        }
        paving=new T.DataTexture(data,256,256)
        paving.colorSpace=T.SRGBColorSpace
        paving.wrapS=paving.wrapT=T.RepeatWrapping
        paving.magFilter=T.LinearFilter;paving.minFilter=T.LinearMipmapLinearFilter
        paving.generateMipmaps=true;paving.needsUpdate=true
        const finish=new T.MeshStandardMaterial({map:paving,roughness:.84})
        const path=new T.Mesh(geo,finish)
        path.receiveShadow=true
        root.add(path)
        geo.addEventListener('dispose',function cleanPath(){
          geo.removeEventListener('dispose',cleanPath)
          finish.dispose();paving.dispose()
        })
      }
      // Real-world UV pitch for the two adjoining court sections. Offset
      // the back run by its actual origin so the boards meet at the seam.
      const bytes=new Uint8Array(256*128*4)
      for(let row=0;row<128;row++)for(let col=0;col<256;col++){
        const i=4*(row*256+col),board=row>>4
        const grain=4*Math.sin(row*2+Math.sin(col*Math.PI/64+row*.12))
        const joint=row%16===0||(col+board*53)%128===0
        const v=joint?-39:grain+(board*17%23)-11
        bytes[i]=204+v;bytes[i+1]=153+v;bytes[i+2]=96+v;bytes[i+3]=255
      }
      const maple=new T.DataTexture(bytes,256,128)
      maple.colorSpace=T.SRGBColorSpace
      maple.wrapS=maple.wrapT=T.RepeatWrapping
      maple.magFilter=T.LinearFilter;maple.minFilter=T.LinearMipmapLinearFilter
      maple.generateMipmaps=true;maple.needsUpdate=true
      const wood=new T.MeshStandardMaterial({map:maple,roughness:.49})
      for(const [x,z,w,d,h=0] of [[.35,-3.5,6.5,4],slabs[1],...decks]){
        const geo=new T.PlaneGeometry(w,d)
        const uv=geo.attributes.uv
        for(let i=0;i<uv.count;i++)uv.setXY(i,(x+w*(uv.getX(i)-.5))/3.2,(-z+d*(uv.getY(i)-.5))/1.28)
        const deck=new T.Mesh(geo,wood)
        deck.rotation.x=-Math.PI/2;deck.position.set(x,h,z);root.add(deck)
      }
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,[...slabs.map(([x,z,w,t])=>({x,z,w,t,bottom:-.16,top:3.71})),
        {x:8.3,z:-5.8,w:9.4,t:11.6,bottom:-.22,top:7.34}])
      const release=ground&&bindVisitSlab(ground,parent,[ox,oz,c,s],[[3.6,13,0,11.6]])
      if(origin&&parent.userData.climb)for(const [x,z,h] of seats){
        const [X,Z]=world(x,z)
        const m=new T.Matrix4().makeRotationY(angle)
        m.scale(new T.Vector3(1.65/2.78,.46/.52,1))
        m.setPosition(X,base+h,Z)
        addBench(parent,m,origin,{get inside(){
          const p=G.player?.pos
          if(!p||Math.abs(feet()-h)>.6)return false
          const [a,d]=local(p.x-origin.x,p.z-origin.z)
          if(G.player.seat&&Math.abs(a-x)<.58&&Math.abs(d-z)<.12)return true
          return Math.abs(a-x)<.79&&d-z>.30+Math.max(.4,G.player.shape?.r||0)&&d-z<1.48
        }})
      }
      if(pad!=null){
        const piece=(x,y,z,w,h,d,color,turn=0)=>{
          const [X,Z]=world(x,z)
          kit.box(X,pad+y,Z,w,h,d,angle+turn,color)
        }
        // Inset stainless sides around soil, with a slatted ipe seat.
        const steel='#9da6a7'
        piece(bx,.34,1.47,2.22,.68,.72,'#55524a')
        for(const sign of [-1,1]){
          piece(bx,.39,1.47+sign*.375,2.28,.78,.03,steel)
          piece(bx+sign*1.125,.39,1.47,.03,.78,.72,steel)
          piece(bx+sign*.84,.21,bz,.08,.42,.49,steel)
        }
        for(let i=0;i<6;i++)piece(bx,.45,1.91+i*.092,2.28,.06,.084,
          ['#9e6141','#915539','#b5754c'][i%3])
        for(let j=0;j<13;j++){
          const x=bx+(j%7-3)*.294+(j>6?.14:0),z=j<7?1.32:1.62
          for(let k=0;k<3;k++){
            const h=.27+.09*Math.sin(j*1.3+k)+k*.034
            piece(x,.68+h/2,z,.28,h,.052,['#506642','#718650','#8a9958'][k],j+k*1.04)
          }
        }
        if(mount?.parent===parent){
          const bankOwner=mount,bankOrigin=origin,bankBase=pad
          const [X,Z]=world(bx,bz),m=new T.Matrix4().makeRotationY(angle)
          m.scale(new T.Vector3(2.28/2.78,.48/.52,1)).setPosition(X,bankBase,Z)
          addBench(parent,m,bankOrigin,{get inside(){
            const p=G.player?.pos
            if(!p||bankOwner!==mount)return false
            const [a,d]=local(p.x-bankOrigin.x,p.z-bankOrigin.z)
            const dy=Math.abs(p.y-bankOrigin.y-bankBase)
            // Let nearbyBench reattach along the full seating line using
            // its native 1.05 m vertical and 20 cm horizontal bounds.
            if(G.player.seat?.bench)return dy<=1.05&&Math.abs(a-bx)<1.05&&Math.abs(d-bz)<.2
            if(dy>.62)return false
            return Math.abs(a-bx)<1.03&&d-bz>.31+Math.max(.4,G.player.shape?.r||0)&&d-bz<1.44
          }})
        }
      }
      const cube=new T.BoxGeometry()
      const glass=new T.MeshStandardMaterial({color:0xb3d6e9,roughness:.14,transparent:true,opacity:.22,depthWrite:false})
      const metal=new T.MeshStandardMaterial({color:0x465264,metalness:.42})
      const lamp=new T.MeshStandardMaterial({color:0xffeed3,emissive:0xffe9c7,emissiveIntensity:1.7})
      cube.addEventListener('dispose',function cleanup(){
        cube.removeEventListener('dispose',cleanup)
        glass.dispose();metal.dispose();lamp.dispose();wood.dispose();maple.dispose();covers.delete(root);release?.()
      })
      function mesh(parent,mat,x,y,z,w,h,t){
        const m=new T.Mesh(cube,mat)
        m.scale.set(w,h,t);m.position.set(x,y,z)
        m.userData.glass=mat===glass;m.userData.lightSource=mat===lamp
        parent.add(m)
        return m
      }
      for(const [x,y,z,w,h] of panes)mesh(root,glass,x,y,z,w,h,.023)
      function makeGate(q){
        const g=q.group=new T.Group(),k=q.k
        g.position.x=k*1.1;g.rotation.y=q.turn;root.add(g)
        mesh(g,glass,-k*.55,1.27,0,1.04,2.42,.025).onBeforeRender=update
        for(const x of [.017,1.083])mesh(g,metal,-k*x,1.27,0,.034,2.54,.064)
        for(const y of [.035,2.505])mesh(g,metal,-k*.55,y,0,1.06,.07,.064)
        for(const side of [-1,1])mesh(g,metal,-k*.95,1.2,side*.044,.035,.65,.065)
      }
      const owner=mount?.parent===parent?mount:null
      if(owner){
        owner.makeGate=makeGate
        owner.make=(pair,q)=>{
          const panel=new T.Group()
          panel.position.set(9.39,pair.y,q.z)
          mesh(panel,wood,0,1.18,0,.05,2.36,.696)
          for(const side of [-1,1])mesh(panel,metal,side*.029,1.1,-q.k*.26,.008,.47,.04)
          root.add(panel)
          return panel
        }
        cube.addEventListener('dispose',function retirePanels(){
          cube.removeEventListener('dispose',retirePanels)
          clearSliders(owner)
        })
        last=-Infinity
        update()
      }
      lights.forEach(([x,y,z],n)=>{
        mesh(root,lamp,x,y,z,.29,.025,.29).name=id+'-pendant-'+n
        if(n===2||n===4||n===12||n===18){
          const light=new T.PointLight(0xffeedb,12,5.6,2)
          light.position.set(x,y-.06,z);root.add(light)
        }
      })
      return true
    }}
  if(Number.isFinite(b.base))b.eave=b.base+7.765
  Object.assign(b,handmade,{height:7.765,name,anchor:door,campusArt:art,shape:'flat',
    pitched:false,unknown:false,colour:black,tile:'#666e7b'})
}
