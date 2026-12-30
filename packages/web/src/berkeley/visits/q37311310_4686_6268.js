// map-ref: Q37311310 | OSM way 66418802 | 2 15th St NW
// https://www.nps.gov/wamo/planyourvisit/physical-mobility.htm
// East shop and independent end entrances. The west ticket window is exterior service.
// NPS Monument Lodge HSR II (2004), Fig 4.29, sections 4.1-4.3.
// https://irma.nps.gov/DataStore/FileSource/Get/2203446
// West concession removed 2005-06. Do not route to the historic addition.
import {t} from '../../i18n.js'
import {G} from '../../core.js'
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='Q37311310',name='Washington Monument Lodge',sides=[-1,1]
function within(r,x,z){
  let hit=false
  for(let j=r.length-1,i=0;i<r.length;j=i++){
    const [a,b]=r[i],[u,v]=r[j]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
  }
  return hit
}
export function apply(data,frame,key,i,j){
  if(i!==4686||j!==6268)return
  const [cx,cz]=frame.position(38.88947,-77.03339)
  const cells=[...data.cells.values()],houses=cells.flatMap(c=>c.houses)
  const hosts=houses.filter(h=>!h.lift&&h.rim?.[0]&&within(h.rim[0],cx,cz))
  if(hosts.length!==1)return
  const b=hosts[0],ring=b.rim[0]
  if(b.campusArt||b.authored||b.protected||b.detailTier===1||b.part||b.tiered||
    b.profile||b.model||b.residence||b.inferred||b.rim.length!==1||b.levels>1)return
  const minX=Math.min(...ring.map(p=>p[0])),maxX=Math.max(...ring.map(p=>p[0]))
  const south=Math.max(...ring.map(p=>p[1])),north=Math.min(...ring.map(p=>p[1]))
  const span=south-north,depth=maxX-minX
  if(span<13||span>31||depth<7||depth>19||span<=depth||
    Math.abs((north+south)/2-cz)>2||Math.abs((minX+maxX)/2-cx)>2)return
  const lodge=s=>/^(?:washington monument lodge|marble lodge|monument lodge)$/i.test(s?.trim?.())
  const named=lodge(b.name)||data.names?.some(([s,x,z,,kind,,paths])=>lodge(s)&&
    (kind==='building'?paths?.some(r=>r===ring||r.length===ring.length&&r.every(([a,c],i)=>
      a===ring[i][0]&&c===ring[i][1])):within(ring,x,z)))
  if(!named&&(b.name||Math.hypot((north+south)/2-cz,(minX+maxX)/2-cx)>1.3))return
  // Cardinal building. Locate the actual eastern and western limits along
  // the shop axis, splitting even a run made of several short segments.
  const oz=(north+south)/2
  function cuts(x){
    const out=[]
    ring.forEach(([a,h],n)=>{
      const [u,v]=ring[(n+1)%ring.length],z=oz-x
      if((h>z)!==(v>z))out.push(a+(u-a)*(z-h)/(v-h))
    })
    return out.sort((a,b)=>a-b)
  }
  const axis=cuts(0)
  if(axis.length!==2)return
  const [west,ox]=axis,yaw=Math.PI/2
  const world=(x,z)=>[ox+z,oz-x],local=(X,Z)=>[oz-Z,X-ox]
  const half=Math.min(3.55,span*.197),back=-Math.min(8,(ox-west)*.76),clear=.92
  const porch=1.9
  if(maxX-ox>.45||back> -5.1)return
  for(const x of [-half-.15,-porch,0,porch,half+.15]){
    const a=cuts(x)
    if(a.length!==2||a[0]>=ox+back-.2||a[1]<ox-.9||a[1]>ox+.45)return
  }
  let end=3.6
  for(const cell of cells)for(const seg of cell.roads){
    const [x,z,u,v,w,,,bridge]=seg
    if(bridge||!seg.road?.drivable||Math.abs(z-oz)>Math.abs(v)/2+w/2+porch)continue
    if(x+Math.abs(u)/2+w/2>ox)end=Math.min(end,x-Math.abs(u)/2-w/2-ox-.08)
  }
  if(end<1.3)return
  const conflict=(a,h,u,v)=>houses.some(q=>q!==b&&q.lift<4&&q.rim?.[0]&&
    ![p=>p[0]<a,p=>p[0]>u,p=>p[1]<h,p=>p[1]>v].some(f=>q.rim[0].every(f)))
  if(conflict(ox+back-.2,oz-half-.6,ox+end,oz+half+.6))return
  const [dx,dz]=world(0,-1)
  const door={id:id+'-east',x:dx,z:dz,normal:yaw,length:2*clear,width:2*clear,primary:true,glazedEntry:true}
  const inside=(x,z)=>Math.abs(x)<=half&&z>=back&&z< -1
  // NPS mobility guide, Aug 2025. Facing west, right is +x.
  // Keep the north return clear of traffic and the outer wall.
  const fx=porch+.65,fz=.92,side=5*porch/3,start=.5
  const pad=!conflict(ox+start,oz-side,ox+end,oz-porch)&&
    !cells.some(c=>c.roads.some(([x,z,u,v,w,,,bridge],n,roads)=>
      !bridge&&roads[n].road?.drivable&&Math.abs(z-oz)<=Math.abs(v)/2+w/2+side&&
      x+Math.abs(u)/2+w/2>=ox+start&&x-Math.abs(u)/2-w/2<=ox+end))
  // NPS 2025-08-28: both comfort stations require leaving the shop.
  // Complete only the south turn on the eastern approach. No inferred
  // WC thresholds or indoor through route. Keep the fountain independent.
  const southPad=end-start>=1.5&&!conflict(ox+start,oz+porch,ox+end,oz+side)&&
    !cells.some(c=>c.roads.some(seg=>{
      const [x,z,u,v,w,,,bridge]=seg
      return !bridge&&seg.road?.drivable&&z+Math.abs(v)/2+w/2>=oz+porch&&
        z-Math.abs(v)/2-w/2<=oz+side&&x+Math.abs(u)/2+w/2>=ox+start&&
        x-Math.abs(u)/2-w/2<=ox+end
    }))
  const apron=(x,z)=>z<=end&&((Math.abs(x)<=porch&&z>=-1)||
    (pad&&x>porch&&x<=side&&z>=start)||
    (southPad&&x< -porch&&x>=-side&&z>=start))
  const shop=t('monumentLodge.shop','Bookstore')
  const plan={building:id,id:'G',floorLabel:t('monumentLodge.ground','Ground floor'),revision:2,estimated:true,partial:true,y:0,
    source:'https://www.nps.gov/wamo/planyourvisit/physical-mobility.htm',
    rooms:[{id:'shop',name:shop,kind:'hall',x:-half,z:back,w:2*half,d:-1-back}],
    features:[{id:door.id,name:t('monumentLodge.east','15th Street NW · Water left on exit · Restrooms outside on both sides'),kind:'exit',publicEntry:true,outdoors:true,x:0,z:-1,to:[]},
      {id:id+'-desk',name:t('monumentLodge.desk','Information'),kind:'service',x:0,z:back+2.14,to:[]}],
    doors:[[0,-1,2*clear,0]],windows:[],furniture:[],footprints:[]}
  const plans=[plan],parts=[],blocks=[],obstacles=[]
  const oak='#ad794a',stone='#b9b3a6',cream='#ede2d1',metal='#373e40'
  function box(x,z,y,w,h,d,color,solid=false,indoor=true){
    const p={x,z,y,w,h,d,color}
    if(color)parts.push(p)
    if(!solid)return
    blocks.push(p)
    if(y-h/2>=2||y+h/2<=0)return
    obstacles.push([x,y-h/2,z,w,h,d])
    if(!indoor)return
    plan.footprints.push({kind:h>2?'partition':'furniture',points:
      [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }

  const deep=-1-back,mid=(back-1)/2,H=3.22,brass='#aa8450'
  box(0,mid,-.12,2*half,.24,deep,'#445978',true)
  box(0,mid,H+.08,2*half,.16,deep,cream,true)
  box(0,back-.08,H/2,2*half,H,.16,cream,true)
  for(const k of sides){
    box(k*(half+.08),mid,H/2,.16,H,deep,cream,true)
    box(k*(half+clear+.08)/2,-1,H/2,half-clear-.08,H,.14,oak,true)
    box(k*(clear+.125),-1,1.2,.09,2.4,.19,metal,true)
    box(k*(clear+.04),-1.076,1.2,.08,2.4,.026,brass,true)
    box(k*(porch+.06),-.43,1.5,.12,3,1.14,'#d3b482',true,false)
    box(k*1.53,-.04,1.47,.32,2.62,.32,cream,true,false)
    for(const y of [.08,2.86])box(k*1.53,-.04,y,.44,.16,.44,stone,true,false)
    for(let n=-2;n<=2;n++)box(k*1.53+n*.06,.128,1.8,.025,1.78,.016,stone)
    // The original raised-panel pair stands folded back inside the shop.
    box(k*1.12,-1.6,1.19,.075,2.38,.98,oak,true)
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)
      box(k*1.075,-1.92+j*.32,.32+i*.56,.015,.49,.26,'#845333')
    const len=deep-1.54
    box(k*(half-.2),mid,1,.4,2,len,oak,true)
    for(let i=0;i<4;i++){
      box(k*(half-.43),mid,.47+i*.41,.06,.04,len,brass,true)
      for(let n=0;n<10;n++)box(k*(half-.425),mid+(n-4.5)*len/10,.65+i*.41,.05,.31,len*.084,
        ['#9b4737','#3c556c','#ded2a7','#47665b'][(n+i)%4])
    }
  }
  box(0,-1,2.69,2*(clear+.08),.58,.03,'glass',true)
  for(let n=-2;n<=2;n++)box(n*.326,-1,2.69,.024,.58,.05,metal)
  for(const y of [2.4,2.69,2.98])box(0,-1,y,2*(clear+.08),.032,.05,metal)
  box(0,-1,3.1,2*(clear+.08),.24,.16,cream,true)
  box(0,-.44,3.08,2*porch,.28,1.12,'#d3b482',true,false)
  box(0,back+1.22,.46,1.96,.92,.66,oak,true)
  box(0,back+1.22,.96,2.08,.08,.76,stone,true)
  box(.51,back+1.2,1.12,.4,.24,.15,metal,true)
  box(.51,back+1.28,1.12,.36,.2,.01,'#618087')
  for(const k of sides)box(k*(half-1),back+.21,1.1,1.18,2.2,.42,oak,true)
  const rowZ=j=>j<=3?-1+j*.5:start+(j-3)*(end-start)/5
  const grid=[]
  const extra=j=>southPad&&j>=3?2:0
  function outY(x,z){
    const max=pad&&z>=start?8:6
    const a=Math.max(southPad&&z>=start?-2:0,Math.min(max,3*x/porch+3))
    const v=Math.max(0,Math.min(8,z<start?2*(z+1):3+5*(z-start)/(end-start)))
    const i=Math.min(max-1,Math.floor(a)),j=Math.min(7,Math.floor(v))
    const u=a-i,t=v-j,p=grid[j],q=grid[j+1]
    const l=i+extra(j),r=i+extra(j+1)
    return p[l]*(1-Math.max(u,t))+q[r+1]*Math.min(u,t)+(u>t?p[l+1]*(u-t):q[r]*(t-u))
  }
  if(!b.unknown&&b.height<3.9)return
  const edges=new Set(),walls=[]
  ring.forEach(([X,Z],n)=>{
    const [x,z]=local(X,Z),[u,v]=local(...ring[(n+1)%ring.length])
    const ts=[0,1]
    if(x!==u)for(const a of [-porch,porch]){
      const t=(a-x)/(u-x)
      if(t>0&&t<1)ts.push(t)
    }
    ts.sort((a,b)=>a-b)
    for(let m=1;m<ts.length;m++){
      const t=(ts[m]+ts[m-1])/2,w=Math.hypot(x-u,z-v)*(ts[m]-ts[m-1])
      if(w<.0001)continue
      const a=x+(u-x)*t,c=z+(v-z)*t,entry=Math.abs(a)<porch&&c>-.99
      if(entry)edges.add(n)
      walls.push({a,c,w,entry,turn:yaw+Math.atan2(z-v,u-x)})
    }
  })
  if(!edges.size||walls.some(w=>w.entry&&w.c<-.8))return
  // Swing the glazed pair outwards. Each short contact follows the same
  // pivot as its pane. Fully open before reaching either swept sector.
  const leaves=sides.map(k=>({k,rows:[],hits:[],group:null}))
  // HSR II §§4.4.2–3, NPS mobility guide 2025. Local x points north.
  // Reconstruct the western opening only on a continuous cardinal end wall.
  const wings=[],screens=[],outer=span/2,inner=half+.19
  const wingAt=(x,z)=>wings.find(q=>x*q.k>=inner&&x*q.k<=outer&&z>=q.lo&&z<=q.hi)
  const landing=(x,z)=>wings.find(q=>x*q.k>=outer&&x*q.k<=outer+2&&Math.abs(z-q.gate)<=.9)
  const ramp=(q,x)=>floor+(q.grade-floor)*(q.k*x-outer)/2
  function screen(x,z,k,width,external){
    plan.doors.push([x,z,0,width])
    // Cover the stacked return on its exposed face. The solid jamb
    // behind it and this liner keep the pocket out of the walking lane.
    const pocket=width/2+.04
    box(x-k*.198,z+width/2+pocket/2,1.075,.028,2.15,pocket,metal,true)
    for(let i=0;i<2;i++){
      const a=x-k*(.115+i*.044),d=width/2
      const row=[a,0,z+(i-.5)*d,.038,2.15,d]
      screens.push({a,z,d,i,row,external})
      obstacles.push(row)
    }
  }
  for(const k of sides){
    const X=k*outer
    const face=walls.find(p=>Math.abs(p.a-X)<.015&&Math.abs(Math.sin(p.turn-yaw))>.999999&&p.w>5.45)
    if(!face||outer-inner<4.05)continue
    const lo=face.c-face.w/2+.24,hi=face.c+face.w/2-.24
    const gate=lo+1.02,depthWC=hi-lo,midZ=(hi+lo)/2
    const [a,c]=world(X+k,gate)
    if(conflict(a-.91,c-1,a+.91,c+1)||cells.some(cell=>cell.roads.some(seg=>
      !seg[7]&&seg.road?.drivable&&Math.abs(a-seg[0])<Math.abs(seg[2])/2+seg[4]/2+.91&&
      Math.abs(c-seg[1])<Math.abs(seg[3])/2+seg[4]/2+1)))continue
    let fits=true
    for(let r=inner;r<outer-.09;r+=.25){
      const cut=cuts(k*r)
      if(cut.length!==2||cut[0]>ox+lo-.08||cut[1]<ox+hi+.08)fits=false
    }
    if(!fits)continue
    const tag=id+(k>0?'-north':'-south'),label=k>0?'Men’s restroom':'Women’s restroom'
    const m=k*(outer+inner-.08)/2,w=outer-inner-.08
    const q={k,gate,lo,hi,tag,label,m,w,midZ,depthWC}
    wings.push(q)
    walls.splice(walls.indexOf(face),1)
    const ends=[lo-.24,gate-.51,gate+.51,hi+.24]
    for(let i=0;i<3;i++)walls.push({...face,c:(ends[i]+ends[i+1])/2,w:ends[i+1]-ends[i],entry:i===1})
    plan.rooms.push({id:tag,name:label,kind:'room',x:m-w/2,z:lo,w,d:depthWC})
    plan.features.push({id:tag,name:label,kind:'exit',publicEntry:true,outdoors:true,x:X,z:gate,to:[]},
      {id:tag+'-wc',name:label,kind:'restroom',x:k*(inner+1.22),z:midZ,to:[]})
    screen(X,gate,k,1.02,true)
    box(X,gate,2.58,.16,.84,1.02,cream,true)
    box(m,midZ,-.09,w,.18,depthWC,'#c3beb4',true)
    // Finish only the cut jamb depth between the wing slab and the ramp.
    box(k*(outer-.04),gate,-.09,.08,.18,1.02,stone,true)
    box(m,midZ,H+.06,w,.12,depthWC,cream,true)
    for(const j of sides){
      const z=midZ+j*(depthWC/2+.04)
      box(m,z,H/2,w,H,.08,'#faf9f2',true)
      box(m,z-j*.047,1.81,w,.062,.014,metal)
    }
    for(let i=1;i*0.36<depthWC;i++)box(m,lo+i*.36,.001,w,.002,.009,'#928f86')
    // Finish the shared wall beyond the ends of the shop.
    for(const [l,r] of [[lo,Math.min(back,hi)],[Math.max(lo,-1),hi]])
      if(r>l)box(k*(half+.08),(l+r)/2,H/2,.16,H,r-l,cream,true)
    // Keep the entrance turn free. Nest two leaves behind each solid return.
    const front=k*(outer-1.78),run=depthWC-1.9,count=Math.floor((run-.25)/1.6)
    const start=lo+1.9
    for(let i=0;i<count;i++){
      const l=start+i*1.6,r=i===count-1?hi:l+1.6,z=l+.54
      const service=k===1&&i===0&&count>=2
      box(k*(outer-.935),l,1.06,1.69,2.12,.05,'#52616a',true)
      box(front,l+.035,1.06,.06,2.12,.07,metal,true)
      box(front,(l+1.01+r)/2,1.06,.06,2.12,r-l-1.01,'#52616a',true)
      screen(front,z,-k,.94,false)
      if(service){
        q.closet={l,r}
        plan.rooms.push({id:tag+'-utility',name:'Utility closet',kind:'service',x:outer-1.78,z:l,w:1.69,d:r-l})
        for(const h of [.5,1.1,1.7])box(outer-.3,(l+r)/2,h,.38,.04,r-l-.12,oak)
        box(outer-.3,(l+r)/2,.86,.38,1.72,r-l-.12,null,true)
        box(outer-.14,l+.4,2,.1,.4,.45,metal,true)
      }else{
        const x=k*(outer-.435)
        box(x,z,.22,.54,.44,.4,'#fafafa',true)
        box(x,z,.454,.55,.028,.42,metal,true)
        box(x+k*.22,z,.685,.14,.43,.41,cream,true)
        if(i===count-1)box(x,l+.08,.85,.83,.045,.045,metal,true)
      }
    }
    const basins=Math.min(k>0?3:2,Math.floor((depthWC-1.85)/.85))
    if(k>0)for(let i=0;i<4;i++){
      const z=hi-basins*.85-.44-i*.76
      if(z<lo+1.92)break
      const x=inner+.215
      box(x,z,.46,.43,.46,.38,cream,true)
      box(x-.15,z,.92,.11,.52,.4,cream,true)
      box(x+.03,z,.697,.28,.014,.25,'#afb9b7')
      box(x,z-.35,1.02,.43,1.28,.035,'#52616a',true)
    }
    for(let j=0;j<basins;j++){
      const z=hi-.5-j*.85,x=k*(inner+.265)
      box(x,z,.8,.53,.12,.74,'#f6f7f2',true)
      box(x,z,.865,.32,.01,.47,'#95a5ad')
      box(x-k*.19,z,.93,.06,.15,.055,metal,true)
      box(k*(inner+.02),z,1.51,.04,.9,.68,'#a0b0b4',true)
    }
  }
  plan.revision=3
  const opened=obstacles.slice()
  for(const leaf of screens){
    const i=opened.indexOf(leaf.row)
    opened[i]=[leaf.a,0,leaf.z+1.5*leaf.d+.015,.038,2.15,leaf.d]
  }
  for(const leaf of leaves)for(let n=0;n<10;n++){
    const row=[0,0,0,.108,2.39,.108]
    obstacles.push(row);leaf.rows.push(row)
    opened.push([leaf.k*clear,0,-1+(n+.5)*clear/10,.108,2.39,.108])
  }
  const reviewObstacles=()=>screens.every(s=>s.hit&&s.mesh?.parent)&&leaves.every(p=>p.hits.length===10&&p.hits.every(Boolean)&&p.group?.parent)?opened:obstacles
  const solid=blocks.filter(p=>p.y+p.h/2>0&&p.y-p.h/2<2)
  const lights=[[-1.27,mid-.93],[1.27,mid-.93],[-1.27,mid+.93],[1.27,mid+.93],[0,-.47]]
  let origin,floor,ground,angle
  function tickEntry(px,pz){
    const feet=G.player?.pos?.y
    const level=origin&&floor!=null&&Number.isFinite(feet)?feet-origin.y-floor:Infinity
    const [u,v]=local(px,pz)
    // HERO_HEIGHT 1.65, HERO_RADIUS .40. Include the whole body and
    // both panel tracks while crossing the sill or jumping in place.
    const overlaps=h=>level<=h+.02&&level>=-1.67
    const nearby=h=>level>=-.65&&overlaps(h)
    for(let n=0;n<screens.length;n+=2){
      const first=screens[n],second=screens[n+1],{z,d}=first
      const dist=Math.hypot(u-(first.a+second.a)/2,v-z)
      const at=(leaf,t)=>z+(leaf.i-.5)*d+t*((2-leaf.i)*d+.015)
      function sweeps(from,to){
        if(!overlaps(2.15))return false
        for(const leaf of [first,second]){
          const lo=at(leaf,Math.min(from,to))-d/2,hi=at(leaf,Math.max(from,to))+d/2
          if(Math.hypot(Math.max(0,Math.abs(u-leaf.a)-.019),Math.max(0,lo-v,v-hi))<=.402)return true
        }
        return false
      }
      const old=first.slide
      let f=nearby(2.15)?Math.max(0,Math.min(1,(1.48-dist)/.42)):0
      // Resolve a newly mounted doorway from the actual feet before
      // adding any hit. A body at the pocket takes precedence over approach.
      if(old==null||sweeps(old,old)){
        if(sweeps(f,f))f=sweeps(1,1)?0:1
      }else if(sweeps(old,f))f=old
      first.slide=f
      for(const leaf of [first,second]){
        const p=at(leaf,f)
        leaf.row[2]=p
        if(leaf.mesh)leaf.mesh.position.z=p
        if(leaf.hit)leaf.hit.x=origin.x+ox+p
      }
    }
    const dist=Math.hypot(px-dx,pz-dz)
    let a=nearby(2.39)?Math.max(0,Math.min(1,(3.9-dist)/1.9))*Math.PI/2:0
    // Both quarter arcs fit in a circle of radius sqrt(2)*clear.
    // Include half a contact diagonal and the full avatar footprint.
    if(overlaps(2.39)&&dist<Math.SQRT2*clear+.48){
      const touches=(t,pad=0)=>leaves.some(({k,rows})=>rows.some((_,n)=>{
        const d=(n+.5)*clear/10
        return Math.hypot(Math.max(0,Math.abs(u-k*(clear-d*Math.cos(t)))-.054),
          Math.max(0,Math.abs(v+1-d*Math.sin(t))-.054))<=.402+pad
      }))
      if(angle==null||touches(angle)){
        if(touches(a))a=touches(Math.PI/2)?0:Math.PI/2
      }else if(a!==angle){
        // Mid-arc samples dilated by half the arc length per step bound
        // the entire moving contact between consecutive orientations.
        const steps=Math.ceil(Math.abs(a-angle)*20),delta=(a-angle)/steps
        const padding=clear*Math.abs(delta)/2
        for(let j=0;j<steps;j++)if(touches(angle+(j+.5)*delta,padding)){
          a=angle
          break
        }
      }
    }
    angle=a
    for(const leaf of leaves){
      if(leaf.group)leaf.group.rotation.y=leaf.k*a
      leaf.rows.forEach((r,n)=>{
        const d=(n+.5)*clear/10
        r[0]=leaf.k*(clear-d*Math.cos(a));r[2]=-1+d*Math.sin(a)
        const hit=leaf.hits[n]
        if(hit){hit.x=origin.x+ox+r[2];hit.z=origin.z+oz-r[0]}
      })
    }
  }
  // Initialize from the mounted offset and slab inside interior().
  // Paired high sash to the outside-only comfort stations. These bays
  // have their own opaque lower lights and a short reveal behind the glass.
  const bays=[]
  for(const k of sides){
    const x=k*span*.332
    const pts=[x-.94,x,x+.94].map(u=>cuts(u).at(-1))
    if(pts.every(v=>Number.isFinite(v)&&Math.abs(v-pts[1])<.18))
      bays.push([x,pts[1]-ox])
  }
  const seatX=minX-1.26,seatZ=south+1.62
  const seatOK=!conflict(seatX-1.65,seatZ-1.5,seatX+.4,seatZ+1.5)&&
    !cells.some(c=>c.roads.some(([x,z,u,v,w])=>
      Math.abs(x-seatX)<Math.abs(u)/2+w/2+.36&&Math.abs(z-seatZ)<Math.abs(v)/2+w/2+1.2))
  const art={id,door,entryId:door.id,approach:end+.78,pitch:-.1,tickEntry,fixtures:true,
    streetEdges:edges,splitContact:()=>true,roof(){return false},wall(){},drawElevation(){return true},
    components:[{id:id+'-glass',glass:true,lightSource:false},...lights.map(([x,z],n)=>({
      id:id+'-lamp-'+n,glass:false,lightSource:true,
      light:{kind:'lamp',position:[x,n===4?2.87:3.16,z],floorId:'G',color:'#ffe9c4',control:'always',groupId:id}}))],
    outdoorTitleAt(px,pz,feet){
      const [x,z]=local(px,pz),q=landing(x,z)
      if(q&&q.grade!=null&&Math.abs(feet-ramp(q,x))<.48)return q.label
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(z-fz)<.24&&Math.abs(x-fx)<.55&&
        (Math.abs(x-fx)>=.11||Math.abs(z-fz)<.15))return true
      if(solid.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)||
        leaves.some(p=>p.rows.some(r=>Math.abs(x-r[0])<.054&&Math.abs(z-r[2])<.054)))return true
      if(screens.some(({row})=>Math.abs(x-row[0])<.019&&Math.abs(z-row[2])<row[5]/2))return true
      return !wingAt(x,z)&&!landing(x,z)&&!inside(x,z)&&!apron(x,z)&&within(ring,px,pz)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(inside(x,z)||wingAt(x,z))return floor
      const q=landing(x,z)
      if(q&&q.grade!=null)return ramp(q,x)
      if(apron(x,z))return outY(x,z)
    },
    mapAt(px,pz,y){
      const [x,z]=local(px,pz)
      const q=wingAt(x,z)
      if(floor==null||!q&&!inside(x,z))return
      const h=y+ground(dx,dz)-floor
      if(h>=-.45&&h<H)return {name,plans,id:'G',room:q?.closet&&x>outer-1.78&&z>q.closet.l&&z<q.closet.r?'Utility closet':q?.label??shop,x,z,planAngle:-yaw,obstacles,reviewObstacles,outline:true}
    },
    interior(host,k){
      const {parent,T,offset,store,box:put,tri}=k
      origin=offset;ground=k.ground
      let high=ground(dx,dz)
      for(let x=-half;x<=half+.4;x+=.4)for(let z=back;z<=-.6;z+=.4)
        high=Math.max(high,ground(...world(Math.min(half,x),z)))
      // Include both jambs and all seven sill samples at this bake.
      for(const x of [-clear,clear,...Array.from({length:7},(_,i)=>(i-3)*porch/3)])
        high=Math.max(high,ground(...world(x,-1)))
      for(const q of wings)for(let r=inner;r<=outer+.5;r+=.5)
        for(let z=q.lo;z<=q.hi+.5;z+=.5)
          high=Math.max(high,ground(...world(q.k*Math.min(outer,r),Math.min(z,q.hi))))
      floor=high+.11
      const y=floor,cap=host.eave-y
      for(let j=0;j<=8;j++){
        const z=rowZ(j),t=Math.max(0,z/end)
        grid[j]=Array.from({length:extra(j)+(pad&&j>=3?9:7)},(_,i)=>{
          const x=(i-3-extra(j))*porch/3
          return j?Math.max(ground(...world(x,z))+.08,y*(1-t)+(ground(...world(x,end))+.08)*t):y
        })
      }
      function contact(a,c,w,d,turn,lo,hi,kind='smooth',opts={}){
        if(!store||!offset)return
        return store.add(k.solid(offset.x+a,offset.z+c,w/2,d/2,turn,
          offset.y+y+lo,offset.y+y+hi,kind,opts))
      }
      for(const p of blocks)contact(...world(p.x,p.z),p.w,p.d,yaw,p.y-p.h/2,p.y+p.h/2,
        p.y<=0||p.y>H?'roof':'smooth',Math.abs(p.z+1)<.2?{noGrip:true}:{})
      for(const {a,c,w,entry,turn} of walls){
        const [x,z]=world(a,c),lo=entry?3:-1.2
        if(cap<=lo)continue
        contact(x,z,w,.16,turn,lo,cap,'wall')
        const rows=Math.ceil((cap-lo)/.52)
        for(let n=0;n<rows;n++){
          const h=(cap-lo)/rows
          put(x,y+lo+(n+.5)*h,z,w,h,.16,turn,[cream,'#ddd7ca','#e6dfd0',cream,'#d6d1c7'][n%5])
        }
        put(x,y+cap-.14,z,w,.21,.32,turn,stone)
        contact(x,z,w,.32,turn,cap-.245,cap-.035)
      }
      host.doors.push({...door,y,thresholdDepth:end+1})
      const root=new T.Group()
      root.position.set(ox,y,oz);root.rotation.y=yaw;parent.add(root)
      const weather=G.sys.rainCovers??=new Map()
      weather.set(root,[{x:0,z:mid,w:2*half,t:deep,bottom:-.24,top:H+.16},
        {x:0,z:-.44,w:2*porch,t:1.12,bottom:-.25,top:3.2},
        ...wings.map(q=>({x:q.m,z:q.midZ,w:q.w,t:q.depthWC,bottom:-.24,top:H+.12}))])
      const pane=new T.PlaneGeometry(),bar=new T.BoxGeometry()
      const glass=new T.MeshStandardMaterial({color:0xbdd9dc,transparent:true,opacity:.2,roughness:.14,depthWrite:false,side:T.DoubleSide})
      const trim=new T.MeshStandardMaterial({color:0x47443f})
      const glow=new T.MeshStandardMaterial({color:0xffedd3,emissive:0xffe0a5,emissiveIntensity:1.25})
      function mesh(host,geo,mat,x,h,z,w,r,d=1){
        const m=new T.Mesh(geo,mat)
        m.position.set(x,h,z);m.scale.set(w,r,d);host.add(m)
        return m
      }
      function slab(x,z,h,w,r,d,color){
        const [a,c]=world(x,z)
        put(a,y+h,c,w,r,d,yaw,color)
      }
      for(const p of parts){
        if(p.color==='glass')mesh(root,pane,glass,p.x,p.y,p.z,p.w,p.h)
        else slab(p.x,p.z,p.y,p.w,p.h,p.d,p.color)
      }

      const pos=G.player?.pos
      if(pos&&offset)tickEntry(pos.x-offset.x,pos.z-offset.z)
      else if(angle==null)tickEntry(Infinity,Infinity)
      for(const q of wings){
        const {k,gate,tag,m,midZ,w,depthWC}=q
        const X=k*outer
        const [x,z]=world(X,gate)
        host.doors.push({id:tag,x,z,y,normal:yaw+k*Math.PI/2,width:1.02,length:1.02,thresholdDepth:2})
        q.grade=Math.max(...[-.9,0,.9].map(t=>ground(...world(X+2*k,gate+t))))+.055
        const corner=(r,t)=>[x+t,r? q.grade:y,z-k*r]
        const a=corner(0,-.9),c=corner(2,-.9),d=corner(2,.9),e=corner(0,.9)
        if(k>0){tri(a,d,c,stone);tri(a,e,d,stone)}
        else{tri(a,c,d,stone);tri(a,d,e,stone)}
        contact(x,z-k,2,1.8,yaw,Math.min(0,q.grade-y)-.18,Math.max(0,q.grade-y),'roof',
          {sampleTop:(a,b)=>offset.y+ramp(q,oz-b+offset.z)})
        mesh(root,bar,glow,m,H-.05,midZ,.45,.09,1.06)
        const lamp=new T.PointLight(0xfff2dc,16,7,2)
        lamp.position.set(m,H-.18,midZ);root.add(lamp)
        // Small figure plaque beside each exterior entrance.
        const signX=X+k*.105,signZ=gate-.77
        slab(signX,signZ,1.55,.04,.36,.26,metal)
        const mark=(h,r,d,t=0)=>slab(signX+k*.023,signZ+t,h,.006,r,d,cream)
        mark(1.656,.047,.047);mark(1.57,.094,.066)
        if(k<0)mark(1.52,.048,.118)
        for(const t of sides)mark(1.468,.078,.021,t*.024)
      }
      for(const leaf of screens){
        const {a,row,d}=leaf
        const g=leaf.mesh=new T.Group()
        root.add(g);g.position.set(a,0,row[2])
        mesh(g,bar,trim,0,1.075,0,.038,2.15,d)
        leaf.hit=contact(...world(a,row[2]),.038,d,yaw,0,2.15,'smooth',{noGrip:true,sweepRadius:2.4})
      }
      for(const leaf of leaves){
        const g=leaf.group=new T.Group(),x=-leaf.k*clear/2
        g.position.set(leaf.k*clear,0,-1);g.rotation.y=leaf.k*angle;root.add(g)
        mesh(g,pane,glass,x,1.2,0,clear-.1,2.26)
        for(const k of sides){
          mesh(g,bar,trim,x+k*(clear/2-.025),1.2,0,.05,2.26,.052)
          mesh(g,bar,trim,x,1.2+k*1.16,0,clear,.06,.052)
        }
        mesh(g,bar,trim,x,1,0,clear,.054,.075)
        leaf.hits=leaf.rows.map(r=>contact(...world(r[0],r[2]),r[3],r[5],yaw,0,r[4],'smooth',{noGrip:true,sweepRadius:2.4}))
      }
      const vertex=(i,j)=>{
        const x=i*porch/3,z=rowZ(j),[a,c]=world(x,z)
        return [a,grid[j][i+3+extra(j)],c]
      }
      for(let n=southPad?-5:-3;n<(pad?5:3);n++)for(let j=n< -3||n>=3?3:0;j<8;j++){
        const a=vertex(n,j),b=vertex(n,j+1),c=vertex(n+1,j+1),d=vertex(n+1,j)
        const tile=j<2&&(n+j)%2?'#d1cbbc':stone
        tri(a,b,c,tile);tri(a,c,d,tile)
      }
      contact(...world(0,(end-1)/2),2*porch,end+1,yaw,Math.min(...grid.flat())-y-.2,
        Math.max(...grid.flat())-y,'roof',{sampleTop:(a,c)=>offset.y+outY(...local(a-offset.x,c-offset.z))})
      for(const sign of sides){
        if(!(sign<0?southPad:pad))continue
        const heights=grid.slice(3).flatMap(row=>sign<0?row.slice(0,3):row.slice(-3))
        contact(...world(sign*(porch+side)/2,(start+end)/2),side-porch,end-start,yaw,
          Math.min(...heights)-y-.2,Math.max(...heights)-y,'roof',
          {sampleTop:(a,c)=>offset.y+outY(...local(a-offset.x,c-offset.z))})
      }
      lights.forEach(([x,z],n)=>{
        const h=n===4?2.87:3.16,w=n===4?.19:.9,d=n===4?.19:.42
        const bulb=mesh(root,bar,glow,x,h,z,w,.12,d)
        bulb.userData={componentId:id+'-lamp-'+n,lightSource:true}
        contact(...world(x,z),w,d,yaw,h-.06,h+.06)
        const light=new T.PointLight(0xffe9c4,n===4?6:10,5,2)
        light.position.set(x,h-.11,z);root.add(light)
      })
      for(const [x,z] of bays){
        for(const k of sides){
          slab(x+k*.46,z+.136,1.61,.82,.74,.06,'#afbcc0')
          slab(x+k*.46,z+.116,2.42,.82,.78,.05,'#534f48')
          mesh(root,pane,glass,x+k*.46,2.42,z+.192,.82,.78)
        }
        for(const u of [-.92,0,.92])slab(x+u,z+.174,2.02,.1,1.72,.19,cream)
        for(const h of [1.18,2,2.86])slab(x,z+.176,h,1.74,.1,.18,cream)
        contact(...world(x,z+.174),1.94,.19,yaw,1.13,2.91)
      }
      // Two basin heights, north of the east porch.
      const baseAt=(x,z)=>(pad?outY(x,z):ground(...world(x,z)))-y
      const base=Math.min(...sides.flatMap(k=>sides.map(j=>baseAt(fx+k*.1,fz+j*.15))))-.03
      const level=baseAt(fx,fz)
      slab(fx,fz,(base+level+.78)/2,.22,level+.78-base,.3,metal)
      contact(...world(fx,fz),.22,.3,yaw,base,level+.78)
      for(const k of sides){
        const x=fx+k*.33,h=baseAt(x,fz)+(k===1?.84:.6858)
        slab(x,fz,h+.065,.44,.13,.48,'#979e9a')
        slab(x,fz,h+.14,.32,.02,.34,'#59676b')
        contact(...world(x,fz),.44,.48,yaw,h,h+.15)
        slab(x,fz-.15,h+.175,.065,.05,.065,metal)
        contact(...world(x,fz-.15),.065,.065,yaw,h+.15,h+.2)
      }
      // Exterior ticket service only. Face the monument, not the retail route.
      const ticket=west-ox-.11
      slab(0,ticket,1.51,1.88,1.18,.055,metal)
      slab(0,ticket-.043,1.56,1.71,.9,.03,'#536469')
      slab(0,ticket-.09,.96,2,.09,.24,stone)
      contact(...world(0,ticket-.09),2,.24,yaw,.915,1.01)
      if(seatOK&&offset&&store){
        const sy=ground(seatX,seatZ)
        if(sides.every(k=>Math.abs(ground(seatX,seatZ+k*1.18)-sy)<.09)){
          for(const k of sides)put(seatX,sy+.2,seatZ+k*.84,.46,.4,.18,0,stone)
          for(let n=-2;n<=2;n++)put(seatX+n*.108,sy+.44,seatZ,.1,.08,2.36,0,oak)
          contact(seatX,seatZ,.54,2.36,0,sy-y,sy-y+.48)
          const mat=new T.Matrix4().makeRotationY(-yaw).scale(new T.Vector3(2.36/2.78,.48/.52,1))
            .setPosition(seatX,sy,seatZ)
          addBench(parent,mat,offset,{get inside(){
            const p=G.player?.pos
            if(!p||origin!==offset||root.parent!==parent||Math.abs(p.y-offset.y-sy)>.17||
              Math.abs(p.z-offset.z-seatZ)>.87)return false
            const reach=seatX+offset.x-p.x
            return G.player.seat?.bench&&Math.abs(reach)<.2||reach>=.7&&reach<=1.2
          }})
        }
      }
      pane.addEventListener('dispose',()=>weather.delete(root))
      root.addEventListener('removed',()=>{
        weather.delete(root)
        for(const p of leaves)if(p.group?.parent===root){p.group=null;p.hits=[]}
        for(const s of screens)if(s.mesh?.parent===root){s.mesh=null;s.hit=null}
        for(const item of [glass,pane,trim,bar,glow])item.dispose()
      })
    }}
  const old=data.mask?.paving
  if(data.mask)data.mask.paving=(x,z)=>old?.(x,z)||!!wingAt(...local(x,z))||!!landing(...local(x,z))||inside(...local(x,z))||apron(...local(x,z))
  Object.assign(b,handmade,{name,anchor:door,campusArt:art,shape:'flat',pitched:false,height:b.unknown?4.65:b.height})
}
