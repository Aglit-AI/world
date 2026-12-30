// Sultan I. Ahmed Türbesi, Q114749. Site review 2026-12-28.
// https://www.openstreetmap.org/way/103953125 (entrance 41.0070559,28.9772482)
// OpenStreetMap contributors, OpenFreeMap 20261220_080001_pt 14/9510/6142.
// https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/196555/304344
// https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/196555/304345
// https://www.archnet.org/publications/1521 complex plan, mausoleum 3. No measured interior plan.
// Ministry (undated) confirms chamfered square, three porch bays, west iwan and 36 burials.
// https://kvmgm.ktb.gov.tr/tr-44099/istanbul-turbeler-muze-mudurlugu.html
// Gate, marble step, portico and door alignment, then rail, carpet and hanging lamps:
// https://www.turkiyenintarihieserleri.com/foto_y/2021/04/b/1619273105.jpg
// https://life-globe.com/image/cache/catalog/asia/istanbul/mavzolej-sultana-ahmeda/sultan-ahmet-tgrbesi-1-915x497.jpg
// https://www.nextleveloftravel.com/data/blog/5290/visit-the-sultan-ahmed-tomb-in-istanbul-23.jpg
// https://www.turkiyenintarihieserleri.com/foto_y/2021/04/b/1619272639.jpg
// https://cdn.4travel.jp/img/thumbnails/imk/tips_pict/18/56/53/650x450_18565300.jpg?updated_at=1700296219
// Estimated dimensions, finishes, sightlines and cenotaph groups. Outer gate held open. Inner hinge travel estimated.
// Karaca, Sultan I. Ahmed Türbesi, photos 1–6, pp. 221–223. East mahfil inferred from photo 6, stair route a game reconstruction. No access behind the rail or to annexes.
// No survey date for photos, no Street View or current opening schedule confirmed.
import {G} from '../../../../core.js'
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {LANTERN} from '../../../../characters/look/palette.js'

const id='q114749',name='Sultan I. Ahmed Türbesi',entryId=id+'-revak'
const marble='#ece1cd',sand='#cbbba2',iron='#34383a',oak='#623827',blue='#193e65'
const gold='#c6a258',lead='#69747e',carpet='#88243a',signs=[-1,1]
export function apply(data,frame,key,i,j){
  if(i!==9510||j!==6142)return
  const pt=(x,z)=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+z/4096)/16384)))*180/Math.PI,
    (i+x/4096)*360/16384-180)
  const gate=frame.position(41.0070559,28.9772482)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||
       b.residence||b.tiered||b.edited||b.detailTier===1||b.rim?.length!==1)continue
    const r=b.rim[0],index=p=>r.findIndex(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<.85)
    const a=index(pt(3242,1500)),e=index(pt(3205,1471))
    if(a<0||e<0||index(pt(3180,1523))<0||index(pt(3200,1554))<0)continue
    const next=n=>(n+1)%r.length,front=next(a)===e?a:next(e)===a?e:-1
    if(front<0)continue
    const yaw=Math.atan2(r[a][1]-r[e][1],r[e][0]-r[a][0]),c=Math.cos(yaw),s=Math.sin(yaw)
    const u=(gate[0]-r[a][0])*c-(gate[1]-r[a][1])*s
    const ox=r[a][0]+u*c-6*s,oz=r[a][1]-u*s-6*c
    const at=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
    const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
    // Retain the irregular rear shell. End the generic roof at the inner
    // threshold so it cannot span the open strip behind the street gate.
    const ring=r.slice()
    for(const n of [a,e]){
      const q=n===front?r[(n+r.length-1)%r.length]:r[next(n)]
      const [x,z]=local(...r[n]),[v,w]=local(...q)
      if(w>=-10)return
      ring[n]=at(x+(v-x)*z/(z-w),0)
    }
    const left=local(...ring[a])[0],right=local(...ring[e])[0]
    if(left> -9||right<9)return
    const art=build(at,local,yaw,front,left,right)
    Object.assign(b,handmade,{rim:[ring],name,anchor:art.door,campusArt:art,colour:sand,
      tile:lead,height:10,unknown:false,shape:'flat',pitched:false})
    // Keep the gate approach paved out to the near edge of the lawn.
    // World Imagery 19/196555/304344–5 and Haklai, 14 April 2023.
    const paved=(x,z)=>{
      const [p,q]=local(x,z)
      return p>=left&&p<=right&&q>=-18&&q<=6||Math.abs(p)<=5&&q>6&&q<=24
    }
    if(data.mask){
      const old=data.mask.paving
      data.mask.paving=(x,z)=>paved(x,z)||!!old?.(x,z)
    }
    // Crown centroids, not surveyed tree tags. Native planting owns
    // ground sampling, collision, seasonal appearance and route checks.
    const stems=[]
    for(const block of data.cells.values())if(block.trees){
      block.trees=block.trees.filter(([x,z])=>!paved(x,z))
      for(const row of block.trees)if(Math.abs(row[0]-ox)<42&&Math.abs(row[1]-oz)<42)stems.push(row)
    }
    for(const [x,z,h,kind] of [[3.33,31.19,5.7,'tree_round_a'],[-2.77,30.72,7,'tree_round_c'],
      [23.04,-5.99,10.8,'tree_round_b'],[21.42,-12.41,9.9,'tree_round_b']]){
      const [u,v]=at(x,z)
      if(stems.some(([a,b,,kind])=>(kind?.kind??kind)!=='shrub'&&(a-u)**2+(b-v)**2<16))continue
      const block=data.cells.get(Math.floor(u/128)+','+Math.floor(v/128))
      if(!block?.trees)continue
      const row=[u,v,'park',{kind,height:h,estimated:true,confidence:'low',
        source:'World Imagery 19/196555/304344–5'}]
      block.trees.push(row);stems.push(row)
    }

    return
  }
}

function build(at,local,yaw,front,left,right){
  const pivot=1.1,leafDepth=.10,sill=-.25,clear=2*pivot-leafDepth
  const [dx,dz]=at(0,sill),door={id:entryId,x:dx,z:dz,length:clear,normal:yaw,
    primary:true,doorType:'hinged',openShell:true}
  const room={id:id+'-view',name:'Ziyaret alanı',kind:'hall',x:-8,z:-3.6,w:16,d:3.6,estimated:true}
  const plan={building:id,id:'G',floorLabel:'G',revision:3,y:0,estimated:true,partial:true,
    source:'https://kvmgm.ktb.gov.tr/tr-44099/istanbul-turbeler-muze-mudurlugu.html',
    trainingEligible:false,mapOrigin:'generated-collision',rooms:[room],doorIds:[entryId],doors:[[0,sill,clear,0]],
    features:[{id:entryId,kind:'exit',name:'Revak',publicEntry:true,outdoors:true,x:0,z:sill,to:[]}],
    windows:[],footprints:[],furniture:[],stairs:[],lifts:[],cuts:[],screens:[]}
  room.labelAt=[1.8,-2.4]
  const pieces=[],hits=[],obstacles=[],lights=[],panes=[]
  // Store angles in the building frame. Local negative Z goes into the tomb.
  let leaves=[]
  let origin,progress=0,last,bind,attached=false
  let activeRows=[]
  const feet=()=>G.player?.pos&&origin?G.player.pos.y-origin.y-floor:0
  function clearance(x,z,t){
    const c=Math.cos(t*Math.PI/2),s=Math.sin(t*Math.PI/2)
    let gap=Infinity
    for(const k of signs){
      const u=(pivot-k*x)*c+(sill-z)*s,v=(pivot-k*x)*s-(sill-z)*c
      gap=Math.min(gap,Math.hypot(Math.max(0,-u,u-pivot),Math.max(0,Math.abs(v)-leafDepth/2)))
    }
    return gap
  }
  function retire(){
    for(const row of activeRows){
      const i=obstacles.indexOf(row)
      if(i>=0)obstacles.splice(i,1)
    }
    activeRows.length=0
    for(const l of leaves)l.hit=l.group=l.row=null
    attached=false;bind=null;last=undefined
  }
  function pose(l){
    const a=-l.k*progress*Math.PI/2
    l.c=Math.cos(a);l.s=Math.sin(a)
    l.x=l.k*pivot*(1-l.c/2);l.z=sill+l.k*pivot*l.s/2
    if(l.group)l.group.rotation.y=a
    if(l.row){
      const c=Math.abs(l.c),s=Math.abs(l.s)
      l.row.splice(0,6,l.x,0,l.z,c*pivot+s*leafDepth,3.06,s*pivot+c*leafDepth)
    }
    if(l.hit){
      const [x,z]=at(l.x,l.z)
      Object.assign(l.hit,{x:origin.x+x,z:origin.z+z,c:Math.cos(yaw+a),s:Math.sin(yaw+a)})
    }
  }
  function tickEntry(u,v){
    const now=performance.now(),dt=Math.min(.08,(now-(last??now))*.001)
    last=now
    if(!bind)return
    const q=G.player?.pos
    const [x,z]=q?local(q.x-origin.x,q.z-origin.z):local(u,v)
    if(!Number.isFinite(x+z))return
    const h=feet(),same=h>=-2.5&&h<=3.1
    const pad=same?Math.max(.4,G.player?.shape?.r||0)+.015:0
    const open=same&&((z<=0&&z>=-3.65&&Math.abs(x)<=8)||
      (Math.abs(x)<2.65&&Math.abs(z-sill)<(progress?4.4:3.9)))
    if(!attached){
      // No mesh, map row or contact until both leaves fit at once.
      const t=[progress,open?1:0,open?0:1,.5,.25,.75].find(a=>clearance(x,z,a)>=pad)
      if(t==null)return
      progress=t
      for(const l of leaves){
        l.row=[];activeRows.push(l.row);obstacles.push(l.row)
        pose(l);bind(l);pose(l)
      }
      attached=true
      return
    }
    const next=Math.max(0,Math.min(1,progress+(open?1:-1)*dt*2))
    if(next===progress)return
    // Five subarcs. Pad each midpoint by the largest possible corner
    // displacement in either half-arc, including both stiles.
    const delta=(next-progress)/5
    if(pad)for(let i=0;i<5;i++)
      if(clearance(x,z,progress+(i+.5)*delta)<pad+Math.abs(delta)*.87)return
    progress=next
    for(const l of leaves)pose(l)
  }
  function leafAt(x,z){
    return attached&&leaves.some(l=>Math.abs((x-l.x)*l.c-(z-l.z)*l.s)<pivot/2&&
      Math.abs((x-l.x)*l.s+(z-l.z)*l.c)<leafDepth/2)
  }
  function add(x,z,w,d,lo,hi,color,kind=''){
    if(color)pieces.push([x,z,w,d,lo,hi,color])
    if(!kind)return
    hits.push([x,z,w,d,lo,hi,kind])
    if(kind!=='wall'||lo>=2||hi<=0)return
    const a=Math.max(-8,x-w/2),b=Math.min(8,x+w/2),m=Math.max(-3.6,z-d/2),n=Math.min(0,z+d/2)
    if(a>=b||m>=n)return
    obstacles.push([(a+b)/2,lo,(m+n)/2,b-a,hi-lo,n-m])
    plan.footprints.push({kind:'partition',points:[[a,m],[b,m],[b,n],[a,n]]})
  }
  const wall=(x,z,w,d,h,color,lo=0)=>add(x,z,w,d,lo,h,color,'wall')
  add(0,-9,17,18,-.38,0,carpet,'roof')
  add((left+right)/2,1.8,right-left,3.6,-.48,0,marble,'roof')
  add((left+right)/2,4.8,right-left,2.4,-.48,-.15,sand,'roof')
  for(let k=1;k<6;k++)add(0,k*.6,16,.012,0,.003,sand)
  for(const k of signs){
    const edge=k<0?-left:right
    // Retain the four grilled bays. Carry wall load around each aperture.
    for(const [a,b] of [[pivot,2.55],[4.25,5.35],[7.05,edge]])
      wall(k*(a+b)/2,0,b-a,.4,10,marble)
    wall(k*(edge+1.4)/2,5.9,edge-1.4,.2,1,sand,-.15)
    wall(k*(edge+1.4)/2,5.9,edge-1.4,.23,3.6,marble,3)
    wall(k*(edge-.12),3,.24,6,3.6,sand,-.15)
    for(let x=1.5;x<edge;x+=.22)add(k*x,5.9,.035,.04,1,3,iron)
    for(let y=1.2;y<3;y+=.3)add(k*(edge+1.4)/2,5.9,edge-1.4,.04,y,y+.035,iron)
    for(let x=1.6;x<edge;x+=2.06)wall(k*x,5.9,.34,.36,3.55,marble,-.15)
    wall(k*1.34,5.17,.12,1.4,3.12,oak,-.15)
    for(const x of [2.7,8.1]){
      wall(k*x,3.24,.44,.44,5.35,marble)
      add(k*x,3.24,.7,.7,4.65,5.2,sand)
    }
    for(const x of [3.4,6.2]){
      wall(k*x,0,1.7,.4,.6,marble)
      wall(k*x,0,1.7,.4,10,marble,3.15)
      wall(k*x,0,1.7,.036,3.15,null,.6)
      panes.push(k*x)
      plan.windows.push([k*x,0,1.7,0])
      for(const side of signs){
        add(k*x+side*.81,0,.08,.15,.6,3.15,oak)
        add(k*x,0,1.54,.15,side<0?.6:3.07,side<0?.68:3.15,oak)
      }
      add(k*x,0,1.54,.09,1.91,1.97,oak)
      for(let t=-3;t<=3;t++)add(k*x+t*.21,.0925,.035,.035,.6,3.15,iron)
      for(let y=.7;y<3.14;y+=.26)add(k*x,.13,1.7,.04,y,y+.03,iron)
    }
    wall(k*8.12,-9,.24,18,9.8,marble)
    add(k*5,-.24,6,.06,3.24,3.85,blue)
    for(let z=-1;z> -17;z-=2){
      add(k*7.98,z,.06,1.25,.5,3.1,blue)
      for(let y=.75;y<3;y+=.45)add(k*7.94,z,.04,.29,y,y+.23,'#65a8ac')
      add(k*7.98,z,.06,1.2,4,6.5,'#95babb')
      for(let y=4;y<6.5;y+=.4)add(k*7.93,z,.05,1.2,y,y+.04,gold)
    }
  }
  wall(0,0,2.2,.4,10,marble,3.1)
  wall(0,5.9,2.8,.36,3.8,marble,3.15)
  // Street-facing moulded lintel, stone returns and framed lattice.
  // Preserve the folded leaves at +/-1.34 and the entire clear throat.
  add(0,5.9,3.42,.64,3.8,3.93,sand)
  add(0,5.9,3.64,.78,3.93,4.03,marble)
  add(0,5.9,3.38,.67,4.03,4.12,lead)
  for(const k of signs){
    const edge=k<0?-left:right
    add(k*1.56,6.155,.31,.15,-.32,3.8,marble,'wall')
    add(k*1.56,6.24,.35,.06,.06,.21,sand,'wall')
    add(k*1.56,6.24,.35,.06,3,3.12,sand)
    add(k*(edge+1.73)/2,6.08,edge-1.73,.16,3.4,3.51,sand)
    add(k*(edge+1.73)/2,6.08,edge-1.73,.24,3.51,3.6,marble)
    for(let t=2.63;t<edge-.86;t+=2.06){
      add(k*t,6.085,1.7,.17,.94,1.02,marble)
      add(k*t,5.922,.046,.044,1,3,iron)
    }
  }
  add(0,.25,2.5,.12,3.32,3.94,gold)
  add(0,.32,2.3,.05,3.42,3.84,blue)
  add(0,1.72,17.1,3.6,5.36,5.62,lead,'roof')
  for(const x of [-5.4,0,5.4])for(let n=-10;n<=10;n++){
    const y=3.95+1.35*Math.sqrt(1-(n/10.5)**2)
    add(x+n*.25,3.24,.251,.45,y,5.36,n%2?sand:marble,'wall')
  }
  wall(0,-17.88,16,.24,10,sand)
  // Continue the cobalt tile band around the room. Abstract floral border,
  // no imitation inscription or lettering.
  for(const y of [3.19,3.27,3.82,3.90]){
    const tint=y<3.25||y>3.85?'#317b84':gold
    add(0,-17.715,16,.03,y,y+.04,tint)
    for(const k of signs)add(k*7.955,-8.96,.03,17.48,y,y+.04,tint)
  }
  add(0,-17.74,16,.04,3.16,3.98,blue)
  for(const k of signs)add(k*7.98,-8.96,.04,17.48,3.16,3.98,blue)
  for(let j=-17;j<=17;j++){
    const x=j*.44
    for(const y of [3.40,3.58])add(x,-17.699,.038,.042,y,y+.12,'#53b0a7')
    add(x,-17.699,.28,.042,3.52,3.58,marble)
    add(x,-17.663,.106,.03,3.49,3.61,'#bb4835')
  }
  // Continuous low timber enclosure. The burial area is never a walkable room.
  wall(0,-3.54,16,.17,1.04,null)
  for(let i=-39;i<=39;i++)add(i*.2,-3.54,.048,.08,0,.96,oak)
  add(0,-3.54,16,.12,0,.14,oak)
  add(0,-3.54,16,.17,.96,1.04,iron)
  for(let n=-9;n<=9;n++)add(n*.83,-3.54,.12,.16,.9,1.16,gold)
  for(let row=0;row<4;row++)for(let n=-4;n<=4;n++){
    const x=n*1.58,z=-5.15-row*3.18,h=row===0?.62:1.12
    const cloth=n%2?'#235445':'#214040'
    wall(x,z,1.04,2.32,h,cloth)
    for(const k of signs)for(let j=0;j<9;j++)
      add(x,z+k*1.142,1.04-j*.115,.035,h+j*.046,h+(j+1)*.046,cloth)
    add(x,z+1,.29,.34,h+.37,h+.88,marble)
  }
  for(let n=0;n<16;n++){
    const t=n*Math.PI/8,x=5.8*Math.cos(t),z=-8+5.8*Math.sin(t)
    add(x,z,.024,.024,3.55,9.85,iron)
    add(x,z,.16,.16,3.28,3.55,LANTERN)
    if(n%4===0)lights.push([x,3.415,z])
  }
  let floor,ground,current
  const stages=new WeakMap()
  // Karaca photo 6, 25 Aug 2018, east projecting mahfil. The section,
  // floor extent and timber service stair are inferred, not visitor advice.
  const H=3.96,run=4.62,start=-1.83,end=start-run,axis=-2.55
  const link=id+'-mahfil'
  const upper={building:id,id:'M',floorLabel:'Mahfil',revision:3,y:H,estimated:true,
    confidence:'low',partial:true,trainingEligible:false,source:'Karaca, fotoğraf 6, 2018',
    rooms:[{id:link+'-room',name:'Mahfil',kind:'room',x:-7.91,z:-9.4,w:1.46,d:9.1,
      estimated:true,labelAt:[-7.18,-6]}],features:[],doors:[],windows:[],footprints:[],
    furniture:[],stairs:[],lifts:[],cuts:[],screens:[]}
  for(const [p,x,to,name] of [[plan,-1.07,'M','Mahfil'],[upper,-7.16,'G','Ziyaret alanı']])
    p.features.push({kind:'stairs',connectionId:link,id:link+p.id,x,z:axis,to:[to],name,estimated:true})
  const onFlight=(x,z)=>x<=start&&x>=end&&Math.abs(z-axis)<.69
  const onDeck=(x,z)=>x>=-7.91&&x<=end&&z>=-9.4&&z<=-.30
  const tread=x=>.18*Math.min(22,Math.max(1,Math.ceil((start-x)*22/run)))
  add(-7.18,-4.85,1.46,9.1,H-.22,H,oak,'roof')
  for(let i=0;i<22;i++){
    const x=start-(i+.5)*.21,y=(i+1)*.18
    add(x,axis,.21,1.38,y-.19,y,oak,'roof')
    add(x+.087,axis,.026,1.35,y,y+.003,gold)
    for(const k of signs){
      add(x,axis+k*.69,.21,.076,y+.88,y+.96,oak)
      add(x,axis+k*.69,.055,.055,y-.14,y+.88,oak)
      add(x,axis+k*.69,.21,.062,0,y,oak)
    }
  }
  for(const k of signs){
    const z=axis+k*.69
    // Closed stair stringers keep the lateral floor query off the flight.
    for(let i=0;i<22;i++)wall(start-(i+.5)*.21,z,.21,.076,.18*(i+1)+.96,null)

  }
  wall(end-.03,axis,.06,1.38,H-.22,oak)
  for(const [l,r] of [[-9.4,axis-.69],[axis+.69,-.3]]){
    wall(end,(l+r)/2,.09,r-l,H+1.04,null,H)
    for(const y of [H,H+.95])add(end,(l+r)/2,.11,r-l,y,y+.09,oak)
    for(let z=l+.09;z<r;z+=.17)add(end,z,.052,.055,H+.09,H+.95,oak)
    upper.footprints.push({kind:'partition',points:[[end-.05,l],[end,l],[end,r],[end-.05,r]]})
  }
  for(const z of [-9.35,-.35])wall(-7.18,z,1.46,.1,H+1.04,oak,H)
  for(const z of [-8.98,-5.86,-1.08]){
    for(let j=0;j<4;j++)add(-7.88+j*.16,z,.23+j*.32,.22,3.12+j*.155,3.275+j*.155,sand)
  }
  for(let j=-9;j<=9;j++){
    const z=-6.17+j*.304,y=6.32+1.92*(1-Math.pow(Math.abs(j)/10,1.55))
    add(end,z,.16,.304,y,8.42,marble)
    add(end,z,.17,.304,y-.085,y,blue)
  }
  for(const z of [-9.14,-3.2])wall(end,z,.16,.16,6.53,marble,H)
  // Left-side service storage under the porch, with a clear middle aisle.
  for(const k of [-1]){
    const x=k*2.14
    wall(x,.87,.96,.54,1.5,null)
    add(x,.65,.96,.08,0,1.5,oak)
    for(const j of [-1,0,1])add(x+j*.46,.87,.04,.54,0,1.5,oak)
    for(let j=0;j<=5;j++)add(x,.91,.96,.46,j*.294,j*.294+.03,sand)
  }
  for(const k of signs){
    for(const y of [.27,1.55,2.91])add(k*1.27,5.17,.018,1.24,y,y+.06,oak)
    for(const z of [4.63,5.71])add(k*1.27,z,.018,.07,.27,2.97,oak)
  }
  // Glazed tile panels and a carpet border facing the enclosure.
  for(const k of signs){
    for(const x of [1.84,4.8,7.49]){
      add(k*x,-.216,.76,.028,.24,3.12,blue)
      for(let j=0;j<6;j++){
        const y=.47+j*.44
        add(k*x,-.237,.29,.012,y-.05,y+.05,marble)
        add(k*x,-.238,.1,.014,y-.155,y+.155,'#63b5ad')
        add(k*x,-.249,.07,.01,y-.035,y+.035,'#c75936')
      }
    }
    for(let j=0;j<13;j++){
      const x=k*(.045+j*.091)
      add(x,.215,.039,.038,3.99,4.21+.6*Math.cos(j*.123),sand)
    }
  }
  for(const z of [-3.3,-3.08])add(2.98,z,9.52,.025,0,.005,gold)
  for(let i=0;i<32;i++){
    const x=-1.61+i*.295
    add(x,-3.19,.18,.097,0,.004,blue)
    add(x,-3.19,.065,.057,.004,.006,sand)
  }
  // Iron suspension ring and central tier under the dome.
  for(const [r,y] of [[1.1,4.46],[.68,4.91]]){
    for(let j=0;j<32;j+=4){
      const a=Math.PI*j/16
      add(r*Math.cos(a),-8+r*Math.sin(a),.11,.11,y-.22,y,LANTERN)
    }
  }
  add(0,-8,.052,.052,4.37,9.9,iron)
  const blocked=(x,z)=>leafAt(x,z)||hits.some(([a,b,w,d,lo,hi,kind])=>kind==='wall'&&lo<1.9&&hi>.05&&
    Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
  const level=z=>z>3.6?-.15:0
  // Local z increases toward the park. Match the accepted porch at
  // the first row and take the other elevations from this block's DEM.
  // All three consumers use the same diagonal, pitch and sample array.
  function makeWalk(sample,base){
    const y=new Float64Array(11*19)
    for(let j=0;j<=18;j++)for(let i=0;i<=10;i++){
      const v=sample(...at(i-5,j+6))
      if(!Number.isFinite(v))throw new Error("Missing türbe approach grade")
      const mix=Math.max(0,1-j*.5)
      y[j*11+i]=(base-.15)*mix+(v+.026)*(1-mix)
    }
    function height(x,z){
      const u=Math.max(0,Math.min(10,x+5)),v=Math.max(0,Math.min(18,z-6))
      const i=Math.min(9,Math.floor(u)),j=Math.min(17,Math.floor(v))
      const a=u-i,b=v-j,n=i+j*11
      return a+b<=1?y[n]*(1-a-b)+y[n+1]*a+y[n+11]*b:
        y[n+12]*(a+b-1)+y[n+1]*(1-b)+y[n+11]*(1-a)
    }
    return {height,y}
  }
  function pave(T,root,walk,base){
    const mesh=new T.PlaneGeometry(10,18,10,18)
    mesh.rotateX(-Math.PI/2)
    const pos=mesh.attributes.position
    for(let i=0;i<pos.count;i++)pos.setY(i,walk.y[i]-base)
    pos.needsUpdate=true
    mesh.computeVertexNormals()
    const canvas=document.createElement('canvas')
    canvas.width=512;canvas.height=1024
    const g=canvas.getContext('2d')
    g.fillStyle='#756e64';g.fillRect(0,0,512,1024)
    const stones=['#b4aa99','#bfb5a3','#b2ab9f','#b7afa3','#bfb7ac']
    for(let i=0;i<10;i++)for(let j=-1;j<10;j++){
      const x=i*51.2,z=(j+.5*(i%2))*102.4
      g.fillStyle=i===0||i===9?'#847e73':stones[(3*i+7*j+10)%5]
      g.fillRect(x+1,z+1,49.2,100.4)
      g.fillStyle='#fff7de55';g.fillRect(x+1,z+1,49,1.4)
    }
    for(let j=1;j<2600;j++){
      g.fillStyle=j%2?'#524d481f':'#fdf9ec27'
      g.fillRect((j*137.65)%512,(j*j*3.18)%1024,1+j%4,1.5)
    }
    const texture=new T.CanvasTexture(canvas)
    texture.colorSpace=T.SRGBColorSpace
    texture.wrapS=texture.wrapT=T.RepeatWrapping
    texture.repeat.set(5,4.5)
    const mat=new T.MeshStandardMaterial({map:texture,roughness:.87})
    mesh.addEventListener('dispose',()=>{texture.dispose();mat.dispose()})
    const apron=new T.Mesh(mesh,mat)
    apron.position.z=15;apron.receiveShadow=true;root.add(apron)
  }
  const plans=[plan,upper]
  return {id,door,entryId,plans,tickEntry,approach:11,pitch:-.08,wall(){},roof(){return false},
    components:lights.map((position,n)=>({id:id+'-lamp-'+n,glass:false,lightSource:true,
      light:{kind:'lamp',position:[at(position[0],position[2])[0],position[1],at(position[0],position[2])[1]],floorId:'G',color:'#ffe0ad',control:'always',groupId:id}})),
    splitContact:i=>i===front,
    blockedAt(u,v){
      const [x,z]=local(u,v)
      if(feet()>H-.38&&onDeck(x,z))return false
      return blocked(x,z)||(Math.abs(x)<8&&z< -3.6&&z>=-18)
    },
    walkAt(u,v){
      if(floor==null)return
      const [x,z]=local(u,v)
      if(current&&Math.abs(x)<=5&&z>6&&z<=24)return current.walk.height(x,z)
      if(onFlight(x,z))return floor+tread(x)
      if(feet()>H-.38&&onDeck(x,z))return floor+H
      if(z>=0&&z<=6&&x>=left&&x<=right)return floor+level(z)
      if(z<0&&z>=-3.6&&Math.abs(x)<=8)return floor
    },
    mapAt(u,v,y){
      if(floor==null||!Number.isFinite(y))return
      const [x,z]=local(u,v)
      const h=y+ground(dx,dz)-floor
      const stairs=onFlight(x,z)
      // Ground room covers the entire run. M begins at the actual deck.
      if(onDeck(x,z)&&h>=H-.38&&h<H+1.35)
        return {name,building:id,plans,id:'M',room:'Mahfil',x,z,planAngle:-yaw,obstacles,
          estimated:true,partial:true,outline:true,trainingEligible:false}
      if(z>=sill||z< -3.6||Math.abs(x)>8||blocked(x,z)||(stairs?Math.abs(h-tread(x))>1.1:Math.abs(h)>1.1))return
      return {name,building:id,plans,id:'G',room:room.name,x,z,planAngle:-yaw,obstacles,
        estimated:true,partial:true,outline:true,trainingEligible:false}
    },
    interior(b,ctx){
      const {store,offset,solid,parent,ground:sample}=ctx
      if(!store)return
      const stage={store,offset,solid,sample,host:b,doors:b.doors,
        leaves:signs.map(k=>({k,x:k*pivot/2,z:sill,c:1,s:0})),rows:[]}
      stages.set(parent,stage)
      // streets.disposeGroup also dispatches removed for rejected detached
      // candidates. It must never retire the previous accepted controller.
      parent.addEventListener('removed',function dispose(){
        parent.removeEventListener('removed',dispose)
        if(stage.activate)parent.removeEventListener('added',stage.activate)
        stages.delete(parent)
        if(current===stage){
          retire()
          current=null;origin=ground=floor=undefined
        }else if(current?.host===b&&b.doors===stage.doors){
          // district.buildings replaced this shared array before interior().
          b.doors=current.doors
        }
      })
      const base=stage.base=sample(...at(0,6))+.19
      const walk=stage.walk=makeWalk(sample,base)
      const [a,c]=at(0,15)
      store.add(solid(offset.x+a,offset.z+c,5,9,yaw,
        offset.y+Math.min(...walk.y)-.22,offset.y+Math.max(...walk.y),'roof',{
          noGrip:true,sampleTop:(u,v)=>offset.y+walk.height(...local(u-offset.x,v-offset.z))
        }))
      for(const [x,z,w,d,lo,hi,kind] of hits){
        const [p,q]=at(x,z),y=offset.y+base
        store.add(solid(offset.x+p,offset.z+q,w/2,d/2,yaw,y+lo,y+hi,kind,
          {noGrip:true,crossbar:kind==='wall'&&lo>=2}))
      }
    },
    drawElevation(b,{i,box,T,parent,top}){
      if(i!==front)return false
      const session=stages.get(parent)
      const base=session?.base??floor??b.base
      b.doors.push({...door,y:base})
      if(session)bindVisitSlab(session.sample,parent,[...at(0,0),Math.cos(yaw),Math.sin(yaw)],
        [[left+.02,right-.02,-5.99,0],[-8.45,8.45,0,17.98]])
      if(session)bindVisitSlab(session.sample,parent,[...at(0,0),Math.cos(yaw),Math.sin(yaw)],
        [[-4.995,4.995,-23.995,-5.99]])
      for(const [x,z,w,d,lo,hi,color] of pieces){
        const [u,v]=at(x,z)
        const end=hi===10?Math.max(hi,top-base):hi
        box(u,base+(lo+end)/2,v,w,end-lo,d,yaw,color)
      }
      const root=new T.Group(),geometry=new T.BoxGeometry()
      const [px,pz]=at(0,0)
      root.position.set(px,base,pz);root.rotation.y=yaw;parent.add(root)
      if(session)pave(T,root,session.walk,base)
      // The suspension hoops meet the drops at local y=3.74. Indexed
      // cord trim on the cloth, deliberately no pseudo-calligraphy.
      const ringMat=new T.MeshStandardMaterial({color:iron,roughness:.48})
      for(const [r,y] of [[5.8,3.74],[1.1,4.46],[.68,4.91]]){
        const hoop=new T.Mesh(new T.TorusGeometry(r,.025,6,64),ringMat)
        hoop.rotation.x=Math.PI/2;hoop.position.set(0,y,-8);root.add(hoop)
      }
      const cv=document.createElement('canvas')
      cv.width=128;cv.height=256
      const g=cv.getContext('2d')
      g.fillStyle='#17483e';g.fillRect(0,0,128,256)
      for(let i=-1;i<10;i++){
        g.beginPath();g.moveTo(0,i*32);g.lineTo(64,i*32+18);g.lineTo(128,i*32)
        g.strokeStyle='#947d41';g.lineWidth=7;g.stroke()
        g.strokeStyle='#d6bc75';g.lineWidth=1.8;g.stroke()
      }
      const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
      const cloth=new T.InstancedMesh(new T.PlaneGeometry(.68,2.32),
        new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.92}),72)
      const m=new T.Matrix4()
      let index=0
      for(let row=0;row<4;row++)for(let j=-4;j<=4;j++)for(const k of signs){
        m.makeRotationY(k*Math.atan2(.42,.525)).multiply(new T.Matrix4().makeRotationX(-Math.PI/2))
        m.setPosition(j*1.58+k*.2625,(row?1.12:.62)+.213,-5.15-row*3.18)
        cloth.setMatrixAt(index++,m)
      }
      cloth.addEventListener('dispose',()=>map.dispose())
      root.add(cloth)
      const pane=new T.MeshStandardMaterial({side:T.DoubleSide,color:0x9ccace,transparent:true,opacity:.22,
        roughness:.16,depthWrite:false})
      const ebony=new T.MeshStandardMaterial({color:0x3d2620,roughness:.58})
      const inlay=new T.MeshStandardMaterial({color:0xe9d8ae,roughness:.32})
      const bronze=new T.MeshStandardMaterial({color:0xbc9053,metalness:.34,roughness:.4})
      function mesh(host,material,x,y,z,w,h,d){
        const m=new T.Mesh(geometry,material)
        m.position.set(x,y,z);m.scale.set(w,h,d);host.add(m)
        return m
      }
      for(const x of panes)for(const y of [1.295,2.52])
        mesh(root,pane,x,y,0,1.54,y<2?1.23:1.1,.036)
      if(session){
        const {store,offset,solid}=session
        const attach=l=>{
        const [hx,hz]=at(l.x,l.z)
        l.hit=store.add(solid(offset.x+hx,offset.z+hz,pivot/2,leafDepth/2,
          yaw-l.k*progress*Math.PI/2,offset.y+base,offset.y+base+3.06,'smooth',
          {noGrip:true,sweepRadius:2.5}))
        const g=l.group=new T.Group(),x=-l.k*pivot/2
        g.position.set(l.k*pivot,0,sill);root.add(g)
        mesh(g,ebony,x,1.54,0,pivot,3.04,.08)
        for(const side of signs){
          for(const y of [.22,1.04,2.13,2.88])mesh(g,bronze,x,y,side*.045,1.04,.036,.01)
          for(const y of [.63,1.58,2.5])
            mesh(g,inlay,x,y,side*.045,.21,.21,.01).rotation.z=Math.PI/4
        }
        }
        // The block is built and validated off scene. Only the accepted
        // parent receives added. Re-read player coordinates at that instant.
        session.activate=()=>{
          if(!parent.parent||stages.get(parent)!==session||current===session)return
          parent.removeEventListener('added',session.activate)
          retire()
          current=session;origin=offset;ground=session.sample;floor=base
          leaves=session.leaves;activeRows=session.rows
          b.doors=session.doors
          bind=attach
          tickEntry(NaN,NaN)
        }
        parent.addEventListener('added',session.activate)
      }
      for(const [x,y,z] of lights){
        const [u,v]=at(x,z),lamp=new T.PointLight(0xffe0ad,18,10,2)
        lamp.position.set(u,base+y,v)
        parent.add(lamp)
      }
      const [u,v]=at(0,-9)
      const dome=new T.Mesh(new T.SphereGeometry(7.9,32,14,0,Math.PI*2,0,Math.PI/2),
        new T.MeshStandardMaterial({color:lead,roughness:.78}))
      dome.position.set(u,top,v)
      dome.scale.y=.84
      parent.add(dome)
      box(u,top+7,v,.15,1.28,.15,yaw,gold)
      if(parent.parent&&session)session.activate()
      return true
    }}
}
