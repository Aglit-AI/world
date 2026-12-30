// Golden Eagle, south promenade and west-facing bookstore. Partial F1.
import {handmade,preserved} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'
import {supportGrid} from '../../mechanics/climb/solids.js'

const id='csula-golden-eagle',name='University Bookstore',entry=id+'-bookstore-west'
const outline=[[102,702],[123,679],[133,694],[144,718],[152,752],[151,781],
 [146,805],[145,809],[139,808],[132,831],[114,861],[100,831],[95,816],
 [93,803],[71,803],[71,824],[57,828],[37,830],[38,824],[14,820],[15,689],[91,690],[91,718]]

// Packed 2814/6541 includes this negative ring in the northeast wing.
const courtyard=[[133,715],[129,706],[123,694],[110,715],[136,722]]

export function apply(data,frame,key,i,j){
  if(i!==2814||j!==6541)return
  const scale=frame.span/4096,cx=(i-frame.ox)*frame.span+82*scale,cz=(j-frame.oz)*frame.span+803*scale
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1&&h.rim?.length!==2)continue
    const [outer,hole]=h.rim
    if(outer?.length!==outline.length)continue
    if(h.rim.length===2&&(hole?.length!==courtyard.length||
      !courtyard.every(([u,v],k)=>Math.hypot(hole[k][0]-cx-(u-82)*scale,hole[k][1]-cz-(v-803)*scale)<1e-5)))continue
    if(outline.every(([u,v],k)=>Math.hypot(outer[k][0]-cx-(u-82)*scale,outer[k][1]-cz-(v-803)*scale)<.08))matches.push(h)
  }
  if(matches.length!==1)return
  const h=matches[0]
  if(preserved(h)||h.model||h.part||h.tiered||h.campusArt||h.profile||h.lift||h.residence)return
  const ring=h.rim[0].map(([x,z])=>[x-cx,z-cz])
  const east=11*scale,west=-east,end=-17,right=19,front=-2,d=-8,half=1.2
  const door={id:entry,x:cx+east,z:cz+d,length:2*half,normal:-Math.PI/2,primary:true,glazedEntry:true}
  const dining='Golden Eagle Food Court',foodKey=id+'-food-court-east',back=-22
  const foodDoor={...door,id:foodKey,x:cx+west,normal:Math.PI/2,primary:false}
  const stacks=[10.5,14,17.5].flatMap(x=>[-12.7,-4.9].map(z=>[x,z,.86,3.2,1.48]))
  const bays=[-9.2,-13.7,-18.2]
  const commons='Food Court · North seating',pass=-11.45,opening=.82,far=-32
  const extraSeats=bays.flatMap(x=>[-30.96,-24.68].map(z=>[x,z,2.78,.58,.93]))
  const seats=[...extraSeats,[9,-16.36,2.78,.58,.93],...bays.map(x=>[x,-16.36,2.78,.58,.93])]
  const tables=bays.flatMap(x=>[-14.29,-28.89,-22.61].map(z=>[x,z,2.15,.94,.78]))
  const counters=bays.map(x=>[x,-4.38,3.68,.94,1.03])
  // Two outward-facing course book cases inside the north display windows.
  const displays=[-14.78,-12.18].map(z=>[east+.66,z,.58,2.26,1.34])
  const sales='University Bookstore · Supplies',aisle=12.25,clear=1.15
  const islands=[8.7,15.9].flatMap(x=>[-21.1,-26.2].map(z=>[x,z,1.54,2.66,.91]))
  const racks=[8.1,12.25,16.4].map(x=>[x,far+.52,3.18,.72,2.04])
  // The south return follows tile vertices 13, 12, 11. Continue the
  // existing bookstore aisle through the partition, not through the glass.
  const south=ring[11][1],bend=ring[12][1],corner=ring[11][0]
  const bayName='University Bookstore · South gallery'
  const bayEdge=z=>{
    if(z<=0)return east
    const [[x,a],[u,b]]=z<=bend?[ring[13],ring[12]]:[ring[12],ring[11]]
    return x+(u-x)*(z-a)/(b-a)
  }
  const bay=(x,z)=>z>front&&z<=south&&x>=bayEdge(z)&&x<=right
  const lowCases=[1.35,5.65,9.95].map(z=>[bayEdge(z+1.45)+.7,z,1.02,2.7,1.14])
  const southRacks=[1.6,6.25,10.9].map(z=>[16.4,z,1.24,3.1,1.48])
  const fittings=[...lowCases,...southRacks,...islands,...racks,...tables,...counters,...displays,...stacks,...seats,[7.28,-4.42,.82,2.82,1.04]]
  const plan={id:'1',floorLabel:'F1',building:id,revision:5,y:0,partial:true,estimated:true,trainingEligible:false,
    rooms:[{name,kind:'room',x:east,z:end,w:right-east,d:front-end},
      {name:bayName,kind:'room',x:east,z:front,w:right-east,d:south-front,
        visitRings:[[[east,front],[right,front],[right,south],ring[11],ring[12],ring[13]]]},
      {name:sales,kind:'room',x:east,z:far,w:right-east,d:end-far},
      {name:commons,kind:'room',x:back,z:far,w:west-back,d:end-far},
      {name:dining,kind:'room',x:back,z:end,w:west-back,d:front-end}],
    doors:[[east,d,0,2*half],[west,d,0,2*half],[pass,end,2*opening,0],[aisle,end,2*clear,0],[aisle,front,2*clear,0]],doorIds:[entry,foodKey,id+'-north-seating',id+'-supplies',id+'-south-gallery'],windows:[],
    glazingLines:[west,east].flatMap(x=>Array.from({length:10},(_,i)=>[x,far+1.5*i,x,far+1.5*(i+1)]))
      .concat([[...ring[13],...ring[12]],[...ring[12],...ring[11]]]),links:[],
    features:[{id:entry,name:'Golden Eagle promenade',kind:'exit',x:east,z:d,publicEntry:true,outdoors:true,to:[]},
      {id:foodKey,name:'Golden Eagle promenade',kind:'exit',x:west,z:d,publicEntry:true,outdoors:true,to:[]},
      {id:id+'-dining',name:'Food counters',kind:'service',x:-13.7,z:-4.38},
      {id:id+'-sales',kind:'service',name:'Checkout',x:7.28,z:-4.42}],
    furniture:fittings.map(([x,z,w,t])=>[x,z,w,t]),
    obstacles:fittings.map(([x,z,w,t,a])=>[x,0,z,w,a,t]),
    footprints:fittings.map(([x,z,w,t])=>({kind:'furniture',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*t/2])}))}
  const plans=[plan]
  let live
  const voidRing=h.rim[1]?.map(([x,z])=>[x-cx,z-cz])
  function contains(ring,x,z){
    let yes=false
    for(let k=0,n=ring.length-1;k<ring.length;n=k++){
      const [a,b]=ring[k],[u,v]=ring[n]
      if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))yes=!yes
    }
    return yes
  }
  const inside=(x,z)=>contains(ring,x,z)&&!(voidRing&&contains(voidRing,x,z))
  const north=-34
  // The open north walk falls between the union return (tile x 77)
  // and the east pier (91). Keep the exact edge slope at both jambs.
  const left=-3*scale,rail=7*scale,landing=-60
  const throat=(x,z)=>x>=left&&x<=rail&&z>=landing&&z<=north
  const lip=x=>ring[20][1]+(x-ring[20][0])*(ring[21][1]-ring[20][1])/(ring[21][0]-ring[20][0])
  const rim=h.rim[0].slice()
  rim.splice(21,0,...[left,rail].map(x=>[cx+x,cz+lip(x)]))
  const mouth=(left+rail)/2,width=rail-left
  // South bend of footway 1279770362. Leave existing tree positions
  // untouched and omit both bands together if a trunk occupies the walk.
  const strideBend=width/5
  const bendBands=[[11,5,32,4],[14,6,37,5]]
  let clearBend=true
  for(const cell of data.cells.values()){
    for(const [tx,tz] of cell.trees||[]){
      const x=tx-cx,z=tz-cz
      if(z<27.4||z>37.6||x<8||x>20)continue
      if(bendBands.some(([start,cols,v,rows])=>
        x>=left+start*strideBend-.6&&x<=left+(start+cols)*strideBend+.6&&z>=v-rows-.6&&z<=v+.6)){
        clearBend=false
        break
      }
    }
    if(!clearBend)break
  }
  const hall=(x,z)=>x>=west&&x<=east&&z>=north&&z<=0
  const shop=(x,z)=>x>=east&&x<=right&&z>=far&&z<=front
  const court=(x,z)=>x>=back&&x<=west&&z>=far&&z<=front
  const ramp=(x,z)=>x>=west&&x<=east&&z>=0&&z<=4
  const art={id,door,entryId:entry,approach:4.5,pitch:-.06,plans,streetEdges:new Set([11,12,13,21]),wall(){},
    splitContact:k=>k===13||k===21,
    drawElevation(b,{i,x,z,u,v,top,box,T,parent}){
      // Closed display bays. The rear skin remains solid. Neither these
      // shallow cavities nor the upper galleries create another entry.
      if(i===9||i===10||(i>=14&&i<=16)){
        const y=b.doors?.find(p=>p.id===entry)?.y??b.base
        const L=Math.hypot(u-x,v-z),a=(u-x)/L,c=(v-z)/L,r=-Math.atan2(c,a)
        const n=Math.max(1,Math.round(L/3)),pitch=L/n
        const part=(t,h,w,H,D,d,color)=>box(x+t*a+c*d,y+h,z+t*c-a*d,w,H,D,r,color)
        const metal='#96a5a5',cream='#d9cbae',dark='#415256'
        part(L/2,(top-y+3.74)/2,L,top-y-3.74,.25,0,'#9c5141')
        part(L/2,-4.23,L,9.54,.25,0,'#9c5141')
        part(L/2,2.14,L,3.22,.12,-.18,'#9c5141')
        for(let k=0;k<=n;k++){
          const end=k===0||k===n
          part(k===0?.115:k===n?L-.115:k*pitch,2.14,end ? .23 : .46,3.2,.34,-.045,'#9c5141')
        }
        for(const h of [.595,3.68])part(L/2,h,L,.12,.34,-.045,cream)
        part(L/2,.27,L,.54,.32,0,'#af9782')
        const glass=new T.PlaneGeometry(pitch-.46,2.94)
        const mat=new T.MeshStandardMaterial({color:'#8bb8c1',roughness:.19,
          transparent:true,opacity:.44,depthWrite:false,side:T.DoubleSide})
        const windows=new T.InstancedMesh(glass,mat,n),pose=new T.Object3D()
        windows.userData.components=[]
        for(let k=0;k<n;k++){
          const t=(k+.5)*pitch,w=pitch-.46
          part(t,2.14,w,2.94,.045,-.087,dark)
          for(const side of [-1,1]){
            part(t+side*w/2,2.14,.09,3,.21,-.01,metal)
            part(t,2.14+side*1.47,w+.1,.1,.24,-.01,cream)
          }
          part(t,2.14,.065,2.94,.075,.085,metal)
          part(t,2.93,w,.074,.075,.085,metal)
          pose.rotation.y=r
          pose.position.set(x+t*a+c*.045,y+2.14,z+t*c-a*.045)
          pose.updateMatrix();windows.setMatrixAt(k,pose.matrix)
          windows.userData.components.push({id:id+'/return/'+i+'/'+k,glass:true,lightSource:false})
        }
        windows.name='Golden Eagle · Fixed south bays'
        parent.add(windows)
        parent.addEventListener('dispose',()=>{windows.dispose();glass.dispose();mat.dispose()})
        if(i>=14){
          // Continue the bridge levels around the dining wing. Recess
          // each end behind the corner so adjacent decks cannot cross.
          const span=L-.52
          for(const h of [4.4,8.8]){
            if(h+3.7>top-y)continue
            part(L/2,h+1.94,span,3.48,.09,.16,'#394e56')
            part(L/2,h,span,.31,1.49,.82,cream)
            part(L/2,h+3.63,span,.17,1.54,.85,metal)
            for(let k=0;k<=2*n;k++){
              const t=.33+(span-.14)*k/(2*n)
              part(t,h+1.86,.092,3.45,.12,.27,metal)
              part(t,h+.75,.06,1.2,.06,1.46,dark)
              if(k%2===0)part(t,h+1.86,.12,3.45,.14,1.24,metal)
            }
            for(let k=1;k<=6;k++){
              const Y=h+.15+k*.2
              part(L/2,Y,span-.14,k===6?.075:.035,.055,1.46,dark)
              for(const t of [.33,L-.33])part(t,Y,.055,.04,1.18,.87,dark)
            }
          }
          return true
        }
      }
      // South point. Carry the silver solar screen up the return above
      // the existing shop windows. All offsets follow the surveyed chords.
      if(i>=9&&i<=12){
        const y=b.doors?.find(p=>p.id===entry)?.y??b.base
        const L=Math.hypot(u-x,v-z),a=(u-x)/L,c=(v-z)/L,r=-Math.atan2(c,a)
        const part=(t,h,w,H,D,d,color)=>box(x+t*a+c*d,y+h,z+t*c-a*d,w,H,D,r,color)
        const steel='#4b595e',silver='#bac4c4'
        const n=Math.max(1,Math.round(L/2.92)),pitch=L/n
        // A ventilated gap between a dark spandrel and two banks of
        // blades. The lower head stays above the shop lintel and its ribs.
        const high=Math.min(top-y-.62,13.1)
        if(high>7){
          for(const h of [4.64,8.86]){
            const H=Math.min(3.96,high-h)
            if(H<2)continue
            part(L/2,h+H/2,L-.08,H,.09,.16,'#364950')
            part(L/2,h,L,.18,.8,.45,'#d6c8ad')
            for(let k=0;k<n;k++){
              const t=(k+.5)*pitch
              part(t,h+H/2,pitch-.09,H-.26,.055,.23,k%2?'#536e76':'#607e85')
              part(t,h+H/2,.054,H,.08,.29,silver)
            }
            for(let k=0;k<=n;k++){
              const t=.08+(L-.16)*k/n
              part(t,h+H/2,.115,H,.14,.68,steel)
              part(t,h+H-.12,.11,.14,.61,.45,steel)
            }
            for(let k=1;k<=9;k++)part(L/2,h+(H-.16)*k/9,L-.08,.088,.28,.8,silver)
          }
        }
        if(i<11)return true
      }
      if(i===11||i===12){
        // Two real boundary chords, continuous fixed glazing. Keep the
        // perimeter contact: this is the display return, never a second exit.
        const base=b.doors?.find(p=>p.id===entry)?.y??b.base
        const length=Math.hypot(u-x,v-z),ux=(u-x)/length,uz=(v-z)/length
        const angle=-Math.atan2(uz,ux),count=Math.round(length/1.39),pitch=length/count
        const band=(t,y,w,h,depth,color,shift=0)=>box(x+ux*t+uz*shift,base+y,
          z+uz*t-ux*shift,w,h,depth,angle,color)
        const metal='#818e90',trim='#bdc4bd',brick='#9c5141'
        band(length/2,-4.32,length,9.36,.27,brick)
        band(length/2,.40,length,.08,.35,trim)
        band(length/2,(top-base+3.47)/2,length,top-base-3.47,.25,brick)
        const glass=new T.PlaneGeometry(pitch-.07,3.04)
        const tint=new T.MeshStandardMaterial({color:'#82aaad',transparent:true,
          opacity:.37,roughness:.24,depthWrite:false,side:T.DoubleSide})
        const panes=new T.InstancedMesh(glass,tint,count)
        const pose=new T.Object3D()
        panes.userData.components=[]
        for(let k=0;k<=count;k++){
          const t=k*pitch
          band(t,1.96,.085,3.13,.19,metal)
          band(t,1.96,.04,3.13,.026,trim,.104)
          if(k===count)break
          pose.rotation.y=angle
          pose.position.set(x+ux*(t+pitch/2),base+1.955,z+uz*(t+pitch/2))
          pose.updateMatrix();panes.setMatrixAt(k,pose.matrix)
          panes.userData.components.push({id:entry+'/south-window/'+i+'/'+k,glass:true,lightSource:false})
        }
        for(const h of [1.07,2.64,3.45])band(length/2,h,length,.07,.14,metal)
        // Projecting lintel, narrow recessed ribs and vertical return fins.
        band(length/2,3.57,length,.16,.54,trim,.12)
        for(let k=0;k<4;k++)band(length/2,4.16+k*.094,length,.055,.12,metal,.16)
        for(let k=0;k<count;k++){
          const w=(k+.5)*pitch
          band(w,3.91,.084,.54,.39,metal,.17)
        }
        panes.name='University Bookstore · South windows'
        parent.add(panes)
        parent.addEventListener('dispose',()=>{panes.dispose();glass.dispose();tint.dispose()})
        return true
      }
      if(i===21){
        const base=b.doors?.find(p=>p.id===entry)?.y??b.base
        const surface=b.campusArt.northHead?.get(b)??base+4.4
        const length=Math.hypot(u-x,v-z),angle=-Math.atan2(v-z,u-x)
        box((u+x)/2,(surface+top)/2,(v+z)/2,length,top-surface,.26,angle,'#994f42')
        for(const h of [.12,.39])box((u+x)/2,surface+h,(v+z)/2,length,.135,.48,angle,'#ded6bd')
        return true
      }
      if(i!==13)return false
      const y=b.doors?.find(p=>p.id===entry)?.y??b.base
      // Promenade section. Keep the continuous floor and the 4.4 m
      // opening below the two silver-edged bridge fronts. The setbacks
      // stop at the existing roof and do not create upper-level exits.
      const cap=top-y,width=2*east,cream='#e1d6b9',steel='#515f64'
      const bay=(a,h,r,w,t,l,c,yaw=0)=>box(cx+a,y+h,cz+r,w,t,l,yaw,c)
      const back=-1.36
      bay(0,(cap+4.4)/2,back,width,cap-4.4,.20,'#974d40')
      for(const side of [-1,1]){
        bay(side*(east-.09),(cap+4.4)/2,-.65,.18,cap-4.4,1.38,'#a85445')
        bay(side*(east-.22),(cap+4.4)/2,-1.12,.28,cap-4.4,.28,'#c2b19c')
      }
      for(const [a,r] of [[4.4,.14],[8.8,-.44]]){
        if(a+2.1>cap)continue
        const depth=r-back
        bay(0,a+.42,back+depth/2,width,.84,depth,cream)
        for(let k=1;k<8;k++)bay(width*(k/8-.5),a+.42,r+.008,.018,.79,.014,'#ae9e85')
        for(let k=0;k<4;k++)bay(0,a+.85+.056*k,r,width,.045,.12,'#94a1a1')
        for(let k=0;k<=8;k++)bay((width-.16)*(k/8-.5),a+1.53,r-.085,.055,1.02,.055,steel)
        for(let k=0;k<=5;k++)bay(0,a+1.14+.18*k,r-.085,width-.12,k===5?.065:.029,.05,steel)
      }
      // White perimeter chords, ribbed underside and paired diagonals.
      const roof=cap-.16
      bay(0,roof,-.24,width,.18,2.50,'#ccd0c8')
      for(const z of [-1.36,-.18,.96])bay(0,roof-.15,z,width,.22,.12,cream)
      const step=width/4,run=2.25
      for(let k=0;k<=4;k++){
        const a=west+k*step
        bay(a,roof-.14,-.18,.13,.19,2.39,cream)
        if(k<4)for(const side of [-1,1])
          bay(a+step/2,roof-.21,-.18,Math.hypot(step,run),.105,.10,cream,side*Math.atan2(run,step))
      }
      return true
    },
    northHead:new WeakMap(),
    tickEntry(X,Z){live?.move(X-cx,Z-cz)},
    walkAt(X,Z){
      if(!live)return
      const x=X-cx,z=Z-cz
      if(throat(x,z))return live.northGrade(x,z)
      if(z<landing)return live.apronHeight(x,z)
      if(ramp(x,z))return live.grade(x,z)
      if(hall(x,z)||shop(x,z)||court(x,z)||bay(x,z))return live.level
      if(z>4&&z<=37)return live.apronHeight(x,z)
    },
    blockedAt(X,Z){
      const x=X-cx,z=Z-cz
      if(z< -63)return live?.outsideHit(x,z)??false
      if(x< -36||x>37||z>30)return false
      if(z<north+.5&&z>=lip(mouth)-.28&&x>left+.48&&x<rail-.48)return false
      if(throat(x,z)&&z>=lip(mouth))return true
      if(bay(x,z)||(shop(x,z)&&z>=front-.5)){
        if(x<bayEdge(z)+.52||x>right-.5||z>south-.5)return true
        if(Math.abs(z-front)<.5&&Math.abs(x-aisle)>clear-.4)return true
        return fittings.some(([a,b,w,t])=>Math.hypot(Math.max(0,Math.abs(x-a)-w/2),Math.max(0,Math.abs(z-b)-t/2))<.4)
      }
      if(!hall(x,z)&&!shop(x,z)&&!court(x,z))return inside(x,z)
      if(z<end+.5&&shop(x,z)){
        if(x<east+.5||x>right-.5||z<far+.5)return true
        if(Math.abs(z-end)<.5&&Math.abs(x-aisle)>clear-.4)return true
        return fittings.some(([a,b,w,t])=>Math.hypot(Math.max(0,Math.abs(x-a)-w/2),Math.max(0,Math.abs(z-b)-t/2))<.4)
      }
      if(z<end+.5&&x<=west&&court(x,z)){
        if(x<back+.5||x>west-.5||z<far+.5)return true
        if(Math.abs(z-end)<.5&&Math.abs(x-pass)>opening-.4)return true
        return fittings.some(([a,b,w,t])=>Math.hypot(Math.max(0,Math.abs(x-a)-w/2),Math.max(0,Math.abs(z-b)-t/2))<.4)
      }
      if(z<end+.5&&hall(x,z))return x<west+.52||x>east-.52||z<north+.48
      if(x<back+.5||z<end+.5||x>right-.5||Math.abs(x)>east&&z>front-.5)return true
      if(Math.abs(Math.abs(x)-east)<.5&&Math.abs(z-d)>half-.4)return true
      if(live?.blocked(x,z))return true
      return fittings.some(([a,b,w,t])=>Math.hypot(Math.max(0,Math.abs(x-a)-w/2),Math.max(0,Math.abs(z-b)-t/2))<.4)
    },
    mapAt(X,Z,height){
      const x=X-cx,z=Z-cz
      const food=court(x,z)
      if(!live||(!food&&!shop(x,z)&&!bay(x,z))||Math.abs(height+live.ground(door.x,door.z)-live.level)>1.7)return
      return {building:id,name,id:'1',room:bay(x,z)?bayName:food?(z<end?commons:dining):(z<end?sales:name),x,z,plans,planAngle:0,obstacles:plan.obstacles,outline:true}
    },
    interior(b,{T,parent,offset,store,solid,box,tri,ground:surface}){
      const level=surface(cx,cz+.3)+.06
      const grade=(x,z)=>level+(surface(cx+x,cz+4)+.025-level)*z/4
      const X=cx+(offset?.x??0),Z=cz+(offset?.z??0),H=level+(offset?.y??0)
      const brick='#9f5344',metal='#455457',wood='#a06b45',ivory='#efe5cc'
      const piece=(x,y,z,w,a,t,color)=>box(cx+x,level+y,cz+z,w,a,t,0,color)
      function fixed(x,z,w,t,a,c){
        piece(x,a/2,z,w,a,t,c)
        store?.add(solid(X+x,Z+z,w/2,t/2,0,H,H+a,'smooth',{noGrip:true}))
      }
      for(const [x,u,z,v,c] of [[west,east,north,0,'#d4b59a'],[east,right,far,front,'#e2cfb0'],[back,west,far,front,'#cdc5b0']]){
        if(x===west){
          // Continuous promenade slab. Flush paving panels, with paired
          // border courses along each glazed storefront and a clear cross aisle.
          piece(0,-.08,(z+v)/2,u-x,.135,v-z,'#8e8070')
          const xs=[west,west+.54,west+1.03,-2.62,-1.31,0,1.31,2.62,east-1.03,east-.54,east]
          for(let k=0;k+1<xs.length;k++)for(let row=0;row< -north;row++){
            const a=xs[k],b=xs[k+1],band=Math.min(k,9-k)
            const hue=band===0?'#b6a68d':band===1?'#937e6a':
              row===6||row===7||row===25||row===26?'#dfcfaf':['#cbbda3','#cfbea2','#c8b89f'][(row+k)%3]
            piece((a+b)/2,-.0075,north+row+.5,b-a-.012,.015,.988,hue)
          }
        }else piece((x+u)/2,-.07,(z+v)/2,u-x,.14,v-z,c)
        piece((x+u)/2,4.48,(z+v)/2,u-x,.16,v-z,ivory)
        store?.add(solid(X+(x+u)/2,Z+(z+v)/2,(u-x)/2,(v-z)/2,0,H-.14,H,'roof'))
      }
      // Two rows of flush downlights beneath the transverse bridge soffits.
      // The metal reveals stay dark. Only the recessed lenses emit.
      const lightPos=[]
      for(const z of [-3.35,-12.65,-20.65,-30.5]){
        piece(0,4.346,z,2*east,.104,2.14,'#d4c6a8')
        for(const side of [-1,1]){
          piece(0,4.281,z+side*1.025,2*east,.04,.075,'#89928f')
          piece(0,4.31,z+side*.83,2*east,.045,.024,metal)
        }
        for(let j=-3;j<=3;j++){
          const x=j*1.43
          piece(x,4.282,z,.255,.028,.255,metal)
          lightPos.push([x,4.262,z])
        }
      }
      const lens=new T.CylinderGeometry(.092,.092,.018,16)
      const warm=new T.MeshLambertMaterial({color:'#fff4d2',emissive:'#ffe1aa'})
      const lights=new T.InstancedMesh(lens,warm,lightPos.length)
      lights.userData.components=lightPos.map(([x,y,z],k)=>{
        lights.setMatrixAt(k,new T.Matrix4().makeTranslation(cx+x,level+y,cz+z))
        return {id:entry+'/soffit/'+k,glass:false,lightSource:true,
          light:{kind:'downlight',position:[x,y,z],outdoor:true,color:'#ffe1aa',control:'always',groupId:entry}}
      })
      parent.add(lights)
      parent.addEventListener('dispose',()=>{lights.dispose();lens.dispose();warm.dispose()})
      for(let k=0;k<12;k++){
        const a=west+k*east/6,u=a+east/6
        const pt=(v,z)=>[cx+v,grade(v,z),cz+z]
        const c=k%2?'#cda98c':'#d5b195'
        tri(pt(a,0),pt(a,4),pt(u,4),c)
        tri(pt(a,0),pt(u,4),pt(u,0),c)
      }
      // Golden Eagle food court. Keep the outside arcade in the same datum.
      fixed(west,-1,.22,2,4.4,brick)
      fixed(back,(far+front)/2,.2,front-far,4.4,brick)
      for(const z of [front,far])fixed((back+west)/2,z,west-back,.2,4.4,ivory)
      // Open connection between seat banks, no additional street entrance.
      for(const [a,v] of [[back,pass-opening],[pass+opening,west]]){
        fixed((a+v)/2,end,v-a,.2,4.4,ivory)
        piece((a+v)/2,1.14,end-.115,v-a,.12,.06,wood)
      }
      piece(pass,3.65,end,opening*2,1.5,.2,ivory)
      store?.add(solid(X+pass,Z+end,opening,.1,0,H+2.9,H+4.4,'wall',{crossbar:true}))
      for(const z of [-28.89,-22.61])for(const x of bays){
        piece(x,3.21,z,2.52,.22,1.1,wood)
        for(const side of [-1,1])piece(x+side*.9,3.85,z,.038,1.1,.038,metal)
        piece(x,3.08,z,2.24,.05,.91,ivory)
      }
      for(const [x,z,w,t,h] of tables){
        piece(x,h-.045,z,w,.09,t,wood)
        for(const side of [-1,1]){
          piece(x+side*.67,.35,z,.105,.70,.105,metal)
          piece(x+side*.67,.035,z,.16,.07,.76,metal)
        }
        store?.add(solid(X+x,Z+z,w/2,t/2,0,H,H+h,'smooth',{noGrip:true}))
      }
      for(const [x,z,w,t,h] of counters){
        fixed(x,z,w,t,h,wood)
        piece(x,h+.045,z,w+.06,.09,t+.08,ivory)
        piece(x,1.265,z,.44,.32,.24,metal)
        piece(x,2.84,front-.43,w,.86,.36,metal)
        for(let k=-1;k<=1;k++){
          const a=x+1.16*k
          piece(a,2.83,front-.63,1.08,.72,.06,['#6d3635','#48695f','#95673c'][k+1])
          for(let j=0;j<4;j++)piece(a-.09,3.03-j*.13,front-.67,.59-j*.054,.031,.016,ivory)
        }
        piece(x,3.62,z,w,.21,t+1.82,brick)
        for(const side of [-1,1])piece(x+side*1.58,3.98,z,.05,.83,.05,metal)
      }
      // Keep the entrance aisle aligned between the original two stacks.
      for(const [a,b] of [[east,aisle-clear],[aisle+clear,right]])
        fixed((a+b)/2,end,b-a,.2,4.4,brick)
      piece(aisle,3.7,end,clear*2,1.4,.2,brick)
      store?.add(solid(X+aisle,Z+end,clear,.1,0,H+3,H+4.4,'wall',{crossbar:true}))
      fixed((east+right)/2,far,right-east,.20,4.4,ivory)
      fixed(right,(far+end)/2,.20,end-far,4.4,ivory)
      for(const [x,z,w,t,h] of islands){
        piece(x,.43,z,w-.23,.86,t-.21,wood)
        piece(x,h-.045,z,w,.09,t,ivory)
        for(let i=0;i<2;i++)for(let j=0;j<5;j++){
          const u=x+(i-.5)*.68,v=z+(j-2)*.48
          piece(u,h+.057,v,.54,.114,.375,'#dcd5bb')
          piece(u,h+.122,v,.55,.018,.385,['#1e4148','#cc8a31','#643f4b'][(2*i+j)%3])
          piece(u-.21,h+.137,v,.036,.014,.39,metal)
        }
        store?.add(solid(X+x,Z+z,w/2,t/2,0,H,H+h+.14,'smooth',{noGrip:true}))
      }
      for(const [x,z,w,t,h] of racks){
        piece(x,h/2,z-.30,w,h,.12,wood)
        for(let k=0;k<4;k++)piece(x+(k-1.5)*1.03,h/2,z,.075,h,t,metal)
        for(let k=0;k<5;k++){
          piece(x,.1+k*.398,z,w,.064,t,wood)
          for(let j=0;j<3;j++)piece(x+(j-1)*1.03,.29+k*.398,z,.88,.295,.50,
            ['#426468','#b28255','#e6c27b','#864f3c'][(k+j)%4])
        }
        store?.add(solid(X+x,Z+z,w/2,t/2,0,H,H+h,'smooth',{noGrip:true}))
      }
      // North arcade continues under the same shell between the two wings.
      const mid=(north+end)/2,run=end-north
      fixed(east,(north+far)/2,.20,far-north,4.4,brick)
      piece(east,3.6,(far+end)/2,.24,1.6,end-far,brick)
      store?.add(solid(X+east,Z+(far+end)/2,.1,(end-far)/2,0,H,H+4.4,'wall'))
      fixed(west,(north+far)/2,.20,far-north,4.4,brick)
      piece(west,3.6,(far+end)/2,.24,1.6,end-far,brick)
      store?.add(solid(X+west,Z+(far+end)/2,.1,(end-far)/2,0,H,H+4.4,'wall'))
      for(const [a,b] of [[west,left],[rail,east]])fixed((a+b)/2,north,b-a,.20,4.4,brick)
      // Surface and climbing strips use the same four-metre-plus lead-out.
      // Across the width, interpolate the five sampled terrace intervals.
      const step=width/5,edge=Array.from({length:6},(_,i)=>surface(cx+left+i*step,cz+landing)+.025)
      const northGrade=(x,z)=>{
        const u=Math.min(5,Math.max(0,(x-left)/step)),k=Math.min(4,Math.floor(u))
        const t=u-k,v=north-z,row=Math.floor(v)
        // Match the supportGrid diagonal in every one-metre panel.
        return level+((edge[k]-level)*v+(edge[k+1]-edge[k])*(t*row+Math.min(t,v-row)))/(north-landing)
      }
      const topAt=z=>Math.max(northGrade(left,z),northGrade(rail,z))+4.4
      const head=topAt(lip(mouth))
      art.northHead.set(b,head)
      if(store&&offset&&h.height>head-level)store.add(solid(X+mouth,Z+lip(mouth),width/2,.13,
        -Math.atan2(lip(rail)-lip(left),width),head+offset.y,H+h.height,'wall',{crossbar:true}))
      for(let k=0;k<5;k++){
        const a=left+k*step,b=a+step
        const point=(x,z)=>[cx+x,northGrade(x,z),cz+z]
        const color=k===0||k===4?'#a58368':'#d0c1a8'

        for(let r=landing;r<north;r++){
          const A=point(a,r),B=point(a,r+1),C=point(b,r+1),D=point(b,r)
          const c=r%5===0?'#bba68f':color
          tri(A,B,D,c);tri(B,C,D,c)
        }
      }
      const grid=[]
      for(let z=north;z>=landing;z--)for(let i=0;i<=5;i++){
        const x=left+i*step
        grid.push(cx+x,northGrade(x,z),cz+z)
      }
      supportGrid(store,offset,grid,5,north-landing)
      // North plaza dogleg. Shift the upper run east before the Union's
      // projecting corner. Do not terrace the grove or touch its trees.
      const apronBands=[]
      function apronStrip(start,cols,z0,rows){
        const x0=left+start*step,s=cols+1,points=[]
        for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
          const x=x0+i*step,z=z0-j
          const y=z===landing&&start+i<=5?edge[start+i]:surface(cx+x,cz+z)+.025
          points.push(cx+x,y,cz+z)
        }
        const point=k=>points.slice(3*k,3*k+3)
        for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
          const k=j*s+i,P=point(k),Q=point(k+1),R=point(k+s+1),S=point(k+s)
          const border=i===0||i===cols-1
          const warm=j%4===3?'#bb9a82':'#caa88f'
          // Transition from the warm landing to the pale Union forecourt.
          // Keep the long paving joints aligned across adjacent survey bands.
          const panel=(start+i+72)%3===0||(-z0+j)%4===0
          const red=start===7||start===10||start===11
          const color=z0>0?(border?'#ae826f':j===rows-1?'#bd917d':(i+j)%2?'#d4b398':'#cfaa90'):
            red&&x0+(i+.5)*step>8.65+.23*(z0-j+84)?
            (panel?'#ac8070':['#bd9280','#c49a88','#bb8e80'][(i+2*j)%3]):z0<=-77?(panel?'#bcb4a5':['#d1c8b8','#ccc5ba','#cdc1b4'][(start+i+j+72)%3]):
            border?'#ab907d':z0-j<=-71?warm:
            ['#c6bba9','#c9beac','#cfc3b1'][(i+2*j)%3]
          tri(P,Q,R,color);tri(P,R,S,color)
        }
        supportGrid(store,offset,points,cols,rows)
        apronBands.push({bounds:[x0,x0+cols*step,z0-rows,z0],sample(x,z){
          const u=Math.min(cols,Math.max(0,(x-x0)/step)),v=Math.min(rows,Math.max(0,z0-z))
          const i=Math.min(cols-1,Math.floor(u)),j=Math.min(rows-1,Math.floor(v))
          const k=3*(j*s+i)+1,t=u-i,r=v-j
          return points[k]*(1-Math.max(t,r))+points[k+3*(s+1)]*Math.min(t,r)+
            (t>r?points[k+3]*(t-r):points[k+3*s]*(r-t))
        }})
      }
      apronStrip(0,7,landing,4)
      apronStrip(2,5,landing-4,13)
      // Skirt the Union return at tile (80,670). Follow the west side of
      // the tree island, never the straight chord across the planting bed.
      for(const strip of [[2,5,-77,6],[-1,8,-83,4],[-5,10,-87,4],
        [-9,11,-91,4],[-13,11,-95,5],[-17,11,-100,5],[-21,11,-105,5],[-21,6,-110,7]])
        apronStrip(...strip)
      // Return east of the grove. The buff connection meets the broad
      // terracotta walk below the first row of yellow shade umbrellas.
      apronStrip(7,14,-78,4)
      apronStrip(11,8,-82,5)
      apronStrip(10,8,-87,6)
      apronStrip(10,7,-93,5)
      // South approach along OSM 1279770362. Follow the change of bearing
      // near (8.8,21.1), staying outside the sloping bookstore return.
      // Each new strip shares its whole landing row with the terrain sampler.
      for(const [start,z] of [[3,10],[5,16],[7,22],[9,28]])apronStrip(start,4,z,6)
      if(clearBend)for(const band of bendBands)apronStrip(...band)
      function apronHeight(x,z){
        for(const {bounds:[a,b,c,d],sample} of apronBands)
          if(x>=a&&x<=b&&z>=c&&z<=d)return sample(x,z)
      }
      // Esri 660 x 792 crop, two groups of three. Sample the base of
      // each mast, including those just off the authored red walk.
      const shadeBases=[]
      for(const [px,py] of [[242,511],[259,501],[279,491],[271,450],[250,418],[230,390]]){
        const x=(px-194.416)*.1398,z=(py-1192.72)*.14056
        const y=apronHeight(x,z)??surface(cx+x,cz+z)
        const crown=y+2.85
        shadeBases.push([x,z])
        box(cx+x,y+1.395,cz+z,.076,2.91,.076,0,'#675846')
        box(cx+x,y+.04,cz+z,.52,.12,.52,0,'#665e52')
        store?.add(solid(X+x,Z+z,.18,.18,0,y+offset.y-.1,crown+offset.y,'smooth',{noGrip:true}))
        const point=(i,r,h)=>{
          const a=i*Math.PI/6
          return [cx+x+r*Math.cos(a),crown+h,cz+z+r*Math.sin(a)]
        }
        for(let i=0;i<12;i++){
          const a=point(i,1.10,-.43),b=point(i+1,1.10,-.43)
          const tip=point(i,0,0),u=point(i,1.10,-.53),v=point(i+1,1.10,-.53)
          tri(tip,b,a,i%2?'#f1c45c':'#f4ce70')
          tri(tip,a,b,'#c69b4d')
          tri(a,b,v,'#ddac48');tri(a,v,u,'#ddac48')
        }
      }
      for(const x of [left,rail]){
        const toe=lip(x),dy=northGrade(x,toe)-level
        const a=[cx+x,level+dy-.16,cz+toe],v=[cx+x,head,cz+toe]
        const w=[cx+x,level+4.4,cz+north],q=[cx+x,level-.16,cz+north]
        if(x===left){tri(a,v,w,brick);tri(a,w,q,brick)}
        else{tri(a,w,v,brick);tri(a,q,w,brick)}
        store?.add(solid(X+x,Z+(toe+north)/2,.08,(north-toe)/2,0,H+Math.min(0,dy)-.16,Math.max(H+4.4,head+(offset?.y??0)),'wall'))
        for(let k=0;k<6;k++){
          const t=k/5,y=dy*t
          piece(x,y+2.2,north+t*(toe-north),.19,4.4,.21,'#b5b9b2')
        }
      }
      // Pale steel trusswork follows the northern grade rather than the
      // flat bookstore datum. Members meet the existing six column pairs.
      const members=[],fixtures=[]
      const rod=(a,b,r)=>{
        const origin=new T.Vector3(...a),axis=new T.Vector3(...b).sub(origin)
        const length=axis.length()
        const rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize())
        members.push(new T.Matrix4().compose(origin.addScaledVector(axis,length/2),rot,new T.Vector3(r,length,r)))
      }
      const joint=(x,k,under)=>[cx+x,level+4.4+(head-level-4.4)*k/5-under,cz+north+(lip(x)-north)*k/5]
      for(let k=0;k<=5;k++){
        rod(joint(left,k,.31),joint(rail,k,.31),.072)
        if(k===5)break
        for(const x of [left,rail]){
          const other=x===left?rail:left
          rod(joint(x,k,.31),joint(x,k+1,.31),.068)
          rod(joint(x,k,.31),joint(other,k+1,.31),.045)
          rod(joint(x,k,1.34),joint(x===left?left+.91:rail-.91,k,.31),.078)
          const side=x===left?1:-1
          for(const h of [1.06,1.17,1.28])
            rod(joint(x+side*.063,k,h),joint(x+side*.063,k+1,h),.026)
        }
        const [a,b,c]=joint(mouth,k+.5,.31)
        fixtures.push([a,b-.105,c])
        box(a,b-.038,c,.41,.12,.41,0,metal)
      }
      // U-SU Plaza Stage. Local +v faces the paved audience area.
      // References: campus rentals gallery, Appendix 1 and the aerial roof corners.
      const yaw=-Math.atan2(84,58),c=Math.cos(yaw),s=Math.sin(yaw)
      const sx=-9.57,sz=-118.02
      const stagePoint=(u,y,v)=>[cx+sx+c*u+s*v,y,cz+sz-s*u+c*v]
      function stageGrade(u,v){
        const [x,,z]=stagePoint(u,0,v)
        return apronHeight(x-cx,z-cz)??surface(x,z)
      }
      const samples=[]
      for(let j=0;j<=8;j++)for(let k=0;k<=12;k++)samples.push(stageGrade((k-6)*.96,j-5.4))
      const deck=Math.max(...samples)+.49,base=Math.min(...samples)-.12
      function stageBox(u,v,w,t,lo,hi,tint,kind){
        const [x,,z]=stagePoint(u,0,v)
        box(x,(lo+hi)/2,z,w,hi-lo,t,yaw,tint)
        if(kind&&store&&offset)store.add(solid(x+offset.x,z+offset.z,w/2,t/2,yaw,
          lo+offset.y,hi+offset.y,kind,{noGrip:true}))
      }
      stageBox(0,-1.4,11.52,8,base,deck-.085,'#b2a999','smooth')
      stageBox(0,-1.4,11.56,8.04,deck-.085,deck,'#dad0bb','roof')
      for(let k=-5;k<=5;k++)
        stageBox(k,2.607,.018,.014,base,deck-.09,'#8c847b')
      stageBox(0,-5.22,11.5,.25,deck,deck+3.44,'#d0bfa7','wall')
      for(const side of [-1,1]){
        stageBox(5.20*side,-5.01,1.02,.18,deck,deck+3.43,'#784b3a','wall')
        for(let i=0;i<6;i++)stageBox(side*5.20+(i-2.5)*.147,-4.89,.065,.075,deck,deck+3.43,'#ab7253')
      }
      // Keep temporary performance equipment and event signage out.
      const canopyY=v=>deck+4.05+1.55*(1-((v-5.7)/12)**2)
      const roofSamples=[]
      for(let j=0;j<=8;j++){
        const v=6.3-j*1.575,y=canopyY(v)
        for(let k=0;k<=8;k++)roofSamples.push(...stagePoint((k-4)*1.8,y,v))
        rod(stagePoint(-7.2,y-.075,v),stagePoint(7.2,y-.075,v),j===0||j===8?.12:.055)
      }
      const panel=(k)=>roofSamples.slice(k*3,k*3+3)
      for(let j=0;j<8;j++)for(let k=0;k<8;k++){
        const n=j*9+k,p=panel(n),q=panel(n+1),r=panel(n+10),a=panel(n+9)
        const paint=(j+k)%2?'#e6e5dc':'#dadbd6'
        tri(p,q,r,paint);tri(p,r,a,paint)
        tri(p,r,q,'#d0d4d3');tri(p,a,r,'#d0d4d3')
        rod([p[0],p[1]-.084,p[2]],[a[0],a[1]-.084,a[2]],.084)
        if(k===7)rod([q[0],q[1]-.084,q[2]],[r[0],r[1]-.084,r[2]],.084)
      }
      supportGrid(store,offset,roofSamples,8,8)
      const legs=[]
      for(const v of [-5.86,4.55]){
        const top=canopyY(v)-.13
        stageBox(0,v,13.6,.26,top-.34,top,'#c5c8c6')
        for(const side of [-1,1]){
          const u=side*6.53,foot=stageGrade(u,v)
          legs.push([u,v])
          stageBox(u,v,.31,.30,foot-.15,top,'#d5d9d6','wall')
          rod(stagePoint(u,top-1.54,v),stagePoint(u,top-.06,v+(v>0?-1.55:1.55)),.086)
        }
      }
      function stageBlocked(x,z){
        if(Math.abs(x-sx)>11||Math.abs(z-sz)>11)return false
        const u=c*(x-sx)-s*(z-sz),v=s*(x-sx)+c*(z-sz)
        return (Math.abs(u)<6.15&&v> -5.76&&v< -4.46)||
          legs.some(([a,b])=>Math.hypot(a-u,b-v)<.57)
      }
      const tube=new T.CylinderGeometry(1,1,1,8)
      const enamel=new T.MeshLambertMaterial({color:'#eae3cc'})
      const braces=new T.InstancedMesh(tube,enamel,members.length)
      braces.userData.components=members.map((m,k)=>{
        braces.setMatrixAt(k,m)
        return {id:entry+'/north-steel/'+k,glass:false,lightSource:false}
      })
      const spots=new T.InstancedMesh(lens,warm,fixtures.length)
      spots.userData.components=fixtures.map(([x,y,z],i)=>{
        spots.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y,z))
        return {id:entry+'/north-spot/'+i,glass:false,lightSource:true,
          light:{kind:'downlight',position:[x-cx,y-level,z-cz],outdoor:true,color:'#ffe1aa',control:'always',groupId:entry}}
      })
      parent.add(braces,spots)
      parent.addEventListener('dispose',()=>{braces.dispose();spots.dispose();tube.dispose();enamel.dispose()})
      const overhead=(x,z)=>[cx+x,level+4.4+(head-level-4.4)*(north-z)/(north-lip(mouth)),cz+z]
      const A=overhead(left,north),B=overhead(left,lip(left)),C=overhead(rail,lip(rail)),D=overhead(rail,north)
      tri(A,B,C,ivory);tri(A,C,D,ivory)
      for(let n=1;n<=5;n++){
        const z=north+n*(lip(mouth)-north)/6
        piece(mouth,overhead(mouth,z)[1]-level-.11,z,width,.22,.18,'#b7bcb8')
      }
      for(const side of [-1,1]){
        const x=side*(east-.105)
        piece(x,.26,mid,.085,.52,run,'#805549')
        for(let k=0;k<4;k++)piece(x,3.16+.08*k,mid,.13,.05,run,'#9aa5a4')
        for(let k=0;k<6;k++){
          const z=end-.15-k*(run-.30)/5
          piece(x,2.2,z,.18,4.4,.19,'#acb5ae')
          piece(x,3.82,z,.36,1.08,.24,ivory)
        }
      }
      // Exposed pale steel X bracing between the two transverse soffits.
      for(let k=0;k<3;k++){
        const z=-23.05-k*2.5
        for(const side of [-1,1]){
          piece(side*2.2,4.26,z,.125,.26,2.50,ivory)
          box(cx,level+4.21,cz+z,Math.hypot(4.4,2.5),.11,.105,
            side*Math.atan2(2.5,4.4),'#eee7cf')
        }
        piece(0,4.29,z+1.25,4.52,.2,.12,ivory)
      }
      fixed(right,-9.5,.2,15,4.4,ivory)
      for(const [a,b] of [[east,aisle-clear],[aisle+clear,right]])
        fixed((a+b)/2,front,b-a,.2,4.4,ivory)
      piece(aisle,3.7,front,2*clear,1.4,.2,ivory)
      store?.add(solid(X+aisle,Z+front,clear,.10,0,H+3,H+4.4,'wall',{crossbar:true}))
      fixed(right,(south+front)/2,.20,south-front,4.4,ivory)
      fixed((right+corner)/2,south,right-corner,.20,4.4,wood)
      for(const [a,b] of [[front,0],[0,bend],[bend,south]]){
        const strip=y=>[[bayEdge(a),a],[bayEdge(b),b],[right,b],[right,a]].map(([x,z])=>[cx+x,level+y,cz+z])
        const [A,B,C,D]=strip(0),[E,F,J,K]=strip(4.4)
        tri(A,B,C,'#dfceb0');tri(A,C,D,'#dfceb0')
        tri(E,J,F,ivory);tri(E,K,J,ivory)
        const min=bayEdge(a)
        store?.add(solid(X+(right+min)/2,Z+(a+b)/2,(right-min)/2,(b-a)/2,0,H-.15,H,'roof',
          {footprint:(x,z)=>x-X>=bayEdge(z-Z)}))
      }
      for(const [x,z,w,t,h] of southRacks){
        fixed(x,z,w-.12,t,h,wood)
        for(let k=0;k<4;k++){
          piece(x,.1+.35*k,z,w,.06,t,ivory)
          for(let j=0;j<12;j++)piece(x,.27+.35*k,z+(j-5.5)*.244,w-.03,.26,.215,
            ['#9d583e','#245159','#bd9643','#4f637a','#ded2aa'][(j+k*2)%5])
        }
      }
      for(const [x,z,w,t,h] of lowCases){
        fixed(x,z,w,t,h,wood)
        piece(x,h+.025,z,w+.035,.05,t+.03,ivory)
        for(let j=-2;j<=2;j++){
          piece(x,h+.095,z+j*.48,.55,.09,.39,'#d5caac')
          piece(x,h+.151,z+j*.48,.575,.022,.40,j%2?'#29525b':'#b06839')
        }
      }
      fixed(east,-1,.2,2,4.4,brick)
      const glass=new T.MeshStandardMaterial({color:'#98c6cb',transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide})
      const pane=new T.PlaneGeometry(1,1).rotateY(Math.PI/2)
      function windowPane(g,x,z,w,key){
        const m=new T.Mesh(pane,glass)
        m.position.set(x,level+1.39,z);m.scale.set(1,2.68,w)
        m.userData={id:entry+'/'+key,glass:true,lightSource:false};g.add(m)
      }
      // Fitted silver grid and transom from the university entrance photo.
      const courtTrim='#c4c3b6'
      for(let k=0;k<10;k++){
        const z=far+.75+k*1.5
        windowPane(parent,cx+east,cz+z,1.44,'north-supplies-'+k)
        piece(east,1.4,z-.75,.15,2.8,.062,courtTrim)
        for(const y of [.11,.98,2.04,2.77])piece(east,y,z,.125,.066,1.5,courtTrim)
        windowPane(parent,cx+west,cz+z,1.44,'north-dining-'+k)
        piece(west,1.4,z-.75,.15,2.8,.062,courtTrim)
        for(const y of [.11,.98,2.04,2.77])piece(west,y,z,.125,.066,1.5,courtTrim)
      }
      for(const [a,v] of [[end,d-half],[d+half,front]]){
        const count=Math.ceil((v-a)/1.54),step=(v-a)/count
        for(let k=0;k<count;k++){
          const z=a+(k+.5)*step
          fixed(west,z-step/2,.14,.062,2.8,courtTrim)
          windowPane(parent,cx+west,cz+z,step-.052,'court-'+a+'-'+k)
          for(const y of [.11,.98,2.04])piece(west,y,z,.125,.066,step,courtTrim)
        }
        store?.add(solid(X+west,Z+(a+v)/2,.08,(v-a)/2,0,H,H+2.8,'wall'))
      }
      for(const side of [-1,1])fixed(west,d+side*half,.2,.085,2.8,courtTrim)
      piece(west,3.6,-9.5,.26,1.6,15,brick)
      piece(west,2.81,-9.5,.34,.14,15,courtTrim)
      piece(west+.16,2.79,d,.16,.14,5.02,courtTrim)
      piece(west+.265,2.77,d,.06,.08,.36,metal)
      piece(west+.24,3.12,d,.27,.095,4.1,courtTrim)
      for(const [a,v] of [[end,d-half],[d+half,front]]){
        const n=Math.ceil((v-a)/1.44),w=(v-a)/n
        for(let k=0;k<n;k++){
          const z=a+w*(k+.5)
          fixed(east,z-w/2,.16,.08,2.8,metal)
          windowPane(parent,cx+east,cz+z,w-.06,'bay-'+a+'-'+k)
          piece(east,.88,z,.13,.065,w,metal)
          piece(east,2.18,z,.13,.062,w,'#a2aaa5')
          piece(east,.095,z,.14,.19,w,'#657574')
          piece(east-.067,1.53,z-w/2,.036,2.45,.036,'#c9d0bf')
        }
        store?.add(solid(X+east,Z+(a+v)/2,.08,(v-a)/2,0,H,H+2.8,'wall'))
      }
      piece(east,3.6,-9.5,.26,1.6,15,brick)
      piece(east,2.81,-9.5,.34,.14,15,metal)
      for(const side of [-1,1])fixed(east,d+side*half,.2,.085,2.8,metal)
      // MORE Group, Golden Eagle promenade view 4. West-facing raised
      // bookstore lettering, projecting sill and curved campus pennants.
      const silver='#bbc3c0',apron=east-.14
      piece(apron-.115,3.13,d,.28,.09,6.26,silver)
      for(let j=0;j<11;j++)piece(apron,2.94+j*.135,-9.5,.024,.012,14.98,'#bf7862')
      function letters(text,side,w,key){
      const canvas=document.createElement('canvas')
      canvas.width=1536;canvas.height=128
      const ink=canvas.getContext('2d')
      if(ink){
        ink.textAlign='center';ink.textBaseline='middle'
        ink.font='600 104px sans-serif'
        ink.fillStyle='#452a26';ink.fillText(text,774,72,1480)
        ink.fillStyle='#f2eee2';ink.fillText(text,768,65,1480)
        const map=new T.CanvasTexture(canvas)
        map.colorSpace=T.SRGBColorSpace
        const face=new T.PlaneGeometry(w,.52)
        const finish=new T.MeshLambertMaterial({map,alphaTest:.4})
        const sign=new T.Mesh(face,finish)
        sign.position.set(cx+side*(apron-.10),level+3.45,cz+d)
        sign.rotation.y=-side*Math.PI/2
        sign.userData={id:key+'/letters',glass:false,lightSource:false}
        parent.add(sign)
        parent.addEventListener('dispose',()=>{face.dispose();finish.dispose();map.dispose()})
      }
      }
      letters('UNIVERSITY BOOKSTORE',1,6.02,entry)
      letters('FOOD COURT',-1,5.55,foodKey)
      for(const z of [d-4.1,d+4.1]){
        piece(apron-.05,3.64,z,.065,1.44,.065,metal)
        piece(apron-.51,4.31,z,1.02,.055,.055,silver)
        const edge=t=>apron-.06-.95*Math.sin(1.37*t)
        for(let k=0;k<10;k++){
          const a=k/10,v=(k+1)/10,y=2.98+1.30*a,h=2.98+1.30*v
          const p=(x,b)=>[cx+x,level+b,cz+z]
          const A=p(apron-.055,y),B=p(edge(a),y),C=p(edge(v),h),D=p(apron-.055,h)
          const dye=k===6?'#c99a44':k>6?'#542935':'#842b36'
          tri(A,B,C,dye);tri(A,C,D,dye);tri(C,B,A,dye);tri(D,C,A,dye)
        }
      }
      // Deep reveals and outward covers sit behind the existing fixed glass.
      // Keep both moving leaf pockets and the aisle to Checkout unobstructed.
      piece(east-.16,2.79,d,.16,.14,5.02,silver)
      piece(east-.265,2.77,d,.06,.08,.36,metal)
      for(const [x,z,w,t,h] of displays){
        piece(x+.23,h/2,z,.12,h,t,wood)
        store?.add(solid(X+x,Z+z,w/2,t/2,0,H,H+h,'smooth',{noGrip:true}))
        for(const side of [-1,1])piece(x,h/2,z+side*(t/2-.04),w,h,.08,wood)
        for(let r=0;r<3;r++){
          const y=.12+r*.40
          piece(x,y,z,w,.064,t,wood)
          for(let j=0;j<7;j++){
            const q=z+(j-3)*.29,u=x-.17+.072*r
            const tone=['#384858','#c89a41','#86604b','#507e75','#8b3438'][(j+r*3)%5]
            piece(u,y+.195,q,.074,.32,.239,tone)
            piece(u-.039,y+.252,q,.009,.043,.19,ivory)
            piece(u-.039,y+.133,q,.009,.016,.112,ivory)
          }
        }
        piece(x,h-.025,z,w,.05,t,wood)
      }
      for(const [x,z,w,t,a] of stacks){
        fixed(x,z,w-.16,t,a,wood)
        for(let r=0;r<4;r++){
          piece(x,.1+r*.35,z,w,.045,t,ivory)
          for(let k=0;k<18;k++)piece(x,.255+r*.35,z-1.48+k*.173,w-.05,.26+(k%3)*.021,.158,
            ['#244855','#c28a38','#934035','#62705d','#e3cfab'][(k*3+r)%5])
        }
      }
      fixed(7.28,-4.42,.82,2.82,1.04,wood)
      piece(7.28,1.07,-4.42,.89,.06,2.9,ivory)
      piece(7.28,1.28,-4.85,.09,.37,.5,metal)
      for(const [x,z,w,t] of seats){
        fixed(x,z,w,t,.46,wood)
        piece(x,.69,z-.25,w,.46,.08,wood)
        piece(x,.48,z,w,.07,t,'#406864')
        if(offset)addBench(parent,new T.Matrix4().setPosition(cx+x,level,cz+z),offset,{get inside(){
          const p=G.player?.pos
          return !!p&&Math.abs(p.y-H)<.4&&Math.abs(p.x-X-x)<1.55&&p.z-Z>z-.1&&p.z-Z<z+1.6
        }})
      }
      b.doors.push({...door,y:level,thresholdDepth:.2})
      b.doors.push({...foodDoor,y:level,thresholdDepth:.2})
      function slider(direction,key){
      const plane=direction*(east-.145),sill=direction*east
      const leaves=[-1,1].map(side=>{
        const g=new T.Group()
        windowPane(g,0,0,1.14,(direction===1?'leaf-':'court-leaf-')+side)
        const trim=new T.Mesh(new T.BoxGeometry(.065,2.78,.052),new T.MeshLambertMaterial({color:metal}))
        trim.position.set(0,level+1.39,-side*.57);g.add(trim);parent.add(g)
        return {side,g,trim}
      })
      const player=G.player?.pos
      let open=live?.doors[key]?.open??(player&&Math.abs(player.x-X-sill)<1&&Math.abs(player.z-Z-d)<1.5?1:0),last=performance.now()
      function sync(){
        for(const l of leaves){
          l.z=d+l.side*(.6+open*1.25)
          l.g.position.set(cx+plane,0,cz+l.z)
          if(l.hit)l.hit.z=Z+l.z
          else if(store)l.hit=store.add(solid(X+plane,Z+l.z,.04,.60,0,H,H+2.8,'smooth',{noGrip:true,sweepRadius:2.6}))
        }
      }
      sync()
      return {leaves,get open(){return open},
        resume(){
          open=live?.doors[key]?.open??open
          last=performance.now()
          sync()
        },
        blocked:(x,z)=>Math.abs(x-plane)<.45&&leaves.some(l=>Math.abs(z-l.z)<1),
        move(x,z){
          const now=performance.now(),dt=Math.min(.2,(now-last)/380);last=now
          const aim=Math.abs(x-sill)<2.65&&Math.abs(z-d)<2.95&&Math.abs((G.player?.pos?.y??H)-H)<2.8?1:0
          if(aim===open)return
          const next=open+Math.sign(aim-open)*Math.min(dt,Math.abs(aim-open))
          if(Math.abs(x-plane)<.46&&leaves.some(l=>{
            const dist=Math.abs(z-d-l.side*(.6+next*1.25))
            return dist<1.02&&dist<=Math.abs(z-l.z)
          }))return
          open=next;sync()
        }}
      }
      const doors={[entry]:slider(1,entry),[foodKey]:slider(-1,foodKey)}
      const pair=Object.values(doors)
      const state={level,ground:surface,grade,northGrade,apronHeight,doors,
        outsideHit:(x,z)=>stageBlocked(x,z)||x>=3&&x<=14&&z< -92&&z> -116&&shadeBases.some(([a,b])=>Math.hypot(x-a,z-b)<.63),
        move(x,z){for(const p of pair)p.move(x,z)},
        blocked:(x,z)=>pair.some(p=>p.blocked(x,z))}
      // A candidate can be baked and discarded while the visible pair moves.
      let releaseSlab,releaseNorth,releaseDining,releaseSouth
      const apronCuts=[]
      const returnCuts=[]
      function mount(){
        if(!parent.parent||!store||parent.userData.climb!==store||live===state)return
        for(const p of pair)p.resume()
        releaseSlab=bindVisitSlab(surface,parent,[cx,cz,1,0],[[west,east,north,3.98],[back,right,end,front]])
        releaseDining=bindVisitSlab(surface,parent,[cx,cz,1,0],[[back,west,far,end],[east,right,far,end]])
        releaseSouth=bindVisitSlab(surface,parent,[cx,cz,1,0],[[east,right,front,0],[corner,right,0,south]])
        // Narrow rotated bands follow the two angled window sills. Stop
        // the lower corners at the facade so the outside walk keeps its grade.
        for(const [a,b] of [[0,bend],[bend,south]]){
          const x=bayEdge(a),dx=bayEdge(b)-x,dz=b-a,len=Math.hypot(dx,dz)
          const c=dz/len,s=dx/len
          returnCuts.push(bindVisitSlab(surface,parent,[cx+x,cz+a,c,s],[[0,c*dx+.06,0,len]]))
        }
        releaseNorth=bindVisitSlab(surface,parent,[cx,cz,1,0],[[left,rail,landing+.015,north],[bayEdge(bend),corner,0,bend]])
        for(let k=0;k<apronBands.length;k+=2)
          apronCuts.push(bindVisitSlab(surface,parent,[cx,cz,1,0],apronBands.slice(k,k+2).map(p=>p.bounds)))
        live=state
      }
      function retire(){
        if(live===state)live=undefined
        for(const release of apronCuts.splice(0))release?.()
        releaseDining?.();releaseDining=undefined
        for(const release of returnCuts.splice(0))release?.()
        releaseSouth?.();releaseSouth=undefined
        releaseNorth?.();releaseNorth=undefined
        releaseSlab?.()
        releaseSlab=undefined
      }
      parent.addEventListener('added',mount)
      parent.addEventListener('removed',retire)
      parent.addEventListener('dispose',()=>{
        parent.removeEventListener('added',mount)
        parent.removeEventListener('removed',retire)
        retire()
        glass.dispose();pane.dispose()
        for(const p of pair)for(const l of p.leaves){l.trim.geometry.dispose();l.trim.material.dispose()}
      })
    }}
  Object.assign(h,handmade,{rim:[rim,...h.rim.slice(1)],name:'The Golden Eagle',anchor:door,campusArt:art,shape:'flat',pitched:false,unknown:false,colour:'#9f5344'})
}
