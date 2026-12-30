// Day 1, 2121 Seventh Avenue. OpenFreeMap 20261227, OSM parts 488727640–2.
// https://downtownseattle.org/files/advocacy/DSA-GroundFloor-Study_Final_2019.01.08.pdf
// Block 19, proposal 3013153, sheet 55 (2012), revised 3015022 sheet 9 (2013).
// Reception is the documented limit. Beyond it is a fictional playable
// interior, with no implication of real visitor access or tenant locations.
// https://www.skyscrapercenter.com/building/day-one-tower/17084
import {installLifts} from '../libraryLifts.js'
// https://www.aboutamazon.com/news/amazon-offices/amazon-headquarters-seattle-photo-tour
// Day 1 variant of the original tower and seattleFronts foyer. Retain the
// four registrations, door projection, material rhythm and roof ownership.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {G,on} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {t} from '../../i18n.js'

export function apply(data,frame,key,i,j){
  if(i!==2624||j!==5721)return
  tower(data,frame,'Amazon Day 1',[
    [[-80.7,-29.7],[-38.8,-76.4],[-59.7,-11.2]],
    [[-75,-17.3],[-71.4,-21.3],[-20.2,-55.1]],
    [[-70.6,-48.2],[-44.8,-77.2],[-67,-45]],
    [[-50.5,-6],[-15.8,-44.6],[-46,-2.4]]
  ],['#ccd7d9','#73909c','#344555','#a2b3bc','#36424c'])
}

function tower(data,frame,name,parts,fins){
  const [cx,cz]=frame.position(47.6157,-122.3395)
  const scale=frame.span/1648.9
  const hosts=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.authored||h.protected||h.model||h.campusArt||h.lift||!h.rim)continue
    const n=parts.findIndex(points=>points.every(([a,b])=>h.rim[0].some(([x,z])=>
      Math.hypot(x-cx-a*scale,z-cz-b*scale)<.95)))
    if(n<0)continue
    const id='day1-'+n
    const rows=n===0?36:Math.max(1,Math.round((h.height-8)/4.1))
    Object.assign(h,handmade,{name,shape:'flat',pitched:false,tile:'#65747d',levels:rows+1,
      campusArt:{id,edgeHall:true,wall(){},components:[{id:id+'-curtain',glass:true,lightSource:false},
        {id:id+'-fins',glass:false,lightSource:false}],
        drawElevation(b,{x,z,u,v,l,base,top,box,i,T,parent,sill}){
          const yaw=-Math.atan2(v-z,u-x),dx=(u-x)/l,dz=(v-z)/l
          const bar=(a,y,w,t,d,color,out=0)=>box(x+a*dx+out*dz,base+y,z+a*dz-out*dx,w,t,d,yaw,color,
            Math.min(w,t,d)<.2&&Math.max(w,t)>1.5?'windowFrame':undefined)
          const height=top-base,step=(height-8)/rows
          // Keep the spandrel and shade mesh. One double-sided sheet per
          // opening, with no opaque wall behind the glazing.
          const panes=[],low=sill==null?-6:sill-base+4.8
          const lite=(a,y0,y1,w)=>{if(y1>y0&&w>0)
            panes.push([x+a*dx,base+(y0+y1)/2,z+a*dz,w,y1-y0,yaw])}
          const podium=step>.7?7.305:height
          if(sill==null)bar(l/2,-5.25,l,1.5,.20,'#273e49')
          if(podium>low)lite(l/2,Math.max(low,-4.5),podium,l)
          const bays=Math.max(1,Math.round(l/3.2)),w=l/bays
          for(let j=0;j<bays;j++){
            const a=(j+.5)*w,seed=j*37+i*13+n*7
            if(step>.7)for(let f=0;f<rows;f++){
              const y=7.6+f*step
              lite(a,Math.max(low,y+.355),y+step-.295,w-.105)
            }
            bar(j*w,height/2,.105,height,.34,'#253744')
            bar(a,2,w*.092,Math.min(11,height+4),.44,'#b3c1c3')
            if(l<7||step<=.7)continue
            // Day 1's plaza elevation is crossed by short, staggered
            // silver sunshades. Doppler has long anodic color bands.
            if(l>18){
              for(let f=0;f<rows;f+=2){
                const start=(seed+f)%3
                if(j%3===start%2&&j+2<=bays)
                  bar(a+w*.5,8.9+f*step,w*1.94,.155,.49,fins[(f+j)%fins.length],.28)
              }
              continue
            }
            for(let f=0;f<rows;){
              const count=Math.min(rows-f,3+(seed+f*11)%6)
              if((seed+f)%4!==0)bar(a-w*.26,7.6+(f+count/2)*step,.24,count*step,.36,
                fins[(seed+f)%fins.length],.28)
              f+=count
            }
          }
          if(step>.7)for(let k=0;k<=rows;k++){
            const y=7.6+k*step
            bar(l/2,y,l,.59,.32,k%4?'#243947':'#71858a')
            // Shallow interior slab returns give window reveals without
            // implying a tenant partition or duplicating the roof.
            if((!hosts[3]?.campusArt.trimRun||n!==0)&&l>3)bar(l/2,y-.04,l-1.6,.19,1.18,'#b4b4ac',-.75)
            bar(l/2,y+.31,l,.09,.4,'#c4ced0')
          }
          bar(l/2,5.8,l,.32,1.45,'#9eafb4',.54)
          glaze(T,parent,panes,.48)
          return true
        }
      }})
    hosts[n]=h
  }
  if(hosts[3])foyer(hosts[3],cx,cz,scale,hosts)
}

function glaze(T,parent,panes,opacity){
  if(!panes.length)return
  const geo=new T.PlaneGeometry(),mat=new T.MeshStandardMaterial({
    color:opacity>.35?0x61899f:0x9ec5cd,roughness:.21,metalness:.13,
    transparent:true,opacity,depthWrite:false,side:T.DoubleSide})
  const mesh=new T.InstancedMesh(geo,mat,panes.length),m=new T.Matrix4(),paneScale=new T.Vector3()
  panes.forEach(([x,y,z,w,h,yaw],i)=>mesh.setMatrixAt(i,
    m.makeRotationY(yaw).scale(paneScale.set(w,h,1)).setPosition(x,y,z)))
  mesh.userData.glazing={kind:'clear',collision:'fixed',transmission:1-opacity}
  mesh.userData.lightSource=false
  parent.add(mesh)
  parent.addEventListener('removed',function release(){
    parent.removeEventListener('removed',release)
    mesh.dispose();geo.dispose();mat.dispose()
  })
}

// Only the four Day 1 banks share this handoff. A successful street
// replacement removes the old parent and adds its successor synchronously.
// No room, scene parent, contact store or drawing callback lives in the rig.
let dayFleet
function dayRig(T,bank,plans,step,letter,labels,range,clock,datum){
  const group=new T.Group(),rows=[]
  const code=n=>n===0?'G':n<0?'P'+(-n):String(n+1)
      bank.labels=labels
      bank.name='Day 1 · '+letter+' · '+range
      bank.rideStatus=(y,from,to,label)=>{
        const nearest=y<0?Math.round(y/3.65):y<3.8?0:1+Math.round((y-7.6)/step)
        return 'Day 1 · '+letter+'   '+code(nearest)+(from.y<to.y?' ↑ ':' ↓ ')+label
      }
  const car=installLifts({G:clock,T,root:group,base:datum,plans,liftBanks:[bank],
    zone(){},wall(...args){rows.push(['wall',args])},box(...args){rows.push(['box',args])},
    plaque(...args){rows.push(['plaque',args])},
    brass:0xd2ba8a,iron:0x243339,stone:0xbdb9ae,oak:0x956d46})
  return {car,group,rows}
}
function retireFleet(fleet){
  if(fleet.owner||fleet.retired)return
  if(dayFleet===fleet)dayFleet=null
  fleet.retired=true
  for(const {car,group} of fleet.rigs){
    car.dispose()
    for(const m of group.children){m.dispose?.();m.geometry?.dispose();m.material?.dispose()}
  }
}
function foyer(h,cx,cz,scale,hosts){
  const art=h.campusArt,id=art.id,ring=h.rim[0]
  const east=-35,south=-15.3,W=10,D=4.8,wood='#b09168',accent='#496875'
  const px=cx+east*scale,pz=cz+south*scale
  const edge=ring.findIndex(([x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-x,v-z)
    const a=((px-x)*(u-x)+(pz-z)*(v-z))/l
    return a>W&&a<l-W&&Math.abs((px-x)*(v-z)-(pz-z)*(u-x))<l*.85
  })
  if(edge<0)return
  const [a,b]=ring[edge],[u,v]=ring[(edge+1)%ring.length]
  const yaw=Math.atan2(v-b,a-u),c=Math.cos(yaw),s=Math.sin(yaw)
  const right=(a-px)*c-(b-pz)*s,left=Math.hypot(a-u,v-b)-right
  const ox=a-c*right,oz=b+s*right
  const world=(x,z)=>[ox+x*c+z*s,oz-x*s+z*c]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const door={id:id+'-street',x:ox,z:oz,normal:yaw,primary:true,width:3,length:3,thresholdDepth:2.95}
  const lobby=t('sea45.foyer','Foyer'),pieces=[],obstacles=[]
  const plans=[{building:id,id:'G',floorLabel:'G',revision:3,y:0,partial:true,estimated:true,trainingEligible:false,
    source:'https://www.seattle.gov/dpd/AppDocs/GroupMeetings/DRProposal3015022AgendaID4582.pdf#page=9',
    mapOrigin:'generated-collision',rooms:[{id:'foyer',kind:'hall',name:lobby,x:-W,z:-D,w:2*W,d:D}],
    doors:[[0,0,3,0]],windows:[],glazingLines:[[-W,-.16,-1.5,-.16],[1.5,-.16,W,-.16]],links:[],footprints:[],furniture:[],
    features:[{id:door.id,kind:'exit',name:h.name,x:0,z:0,outdoors:true,publicEntry:true,to:[]}]}]
  const dark='#27383c',pale='#e4dfd5'
  // Interior fit, finish, ceiling height and seating positions are estimates.
  const L=3,R=6.4,C=(L+R)/2
  const spans=(part,i,depth)=>{
    const r=hosts[part]?.rim[0]
    if(!r||!r[i])return false
    const [a,b]=local(...r[i]),[u,v]=local(...r[(i+1)%r.length])
    return Math.min(a,u)<L-1&&Math.max(a,u)>R+1&&Math.abs(b-depth)<1&&Math.abs(v-depth)<1
  }
  const linked=edge===2&&hosts[0]?.height>155&&spans(0,2,-15.8)&&spans(1,2,-15.8)&&
    spans(1,4,-5.5)&&spans(3,0,-5.5)
  const roofAt=y=>Number.isFinite(hosts[0]?.base)?hosts[0].base+hosts[0].height-y:159
  const rear=(x,w)=>{
    if(!linked||x+w/2<=L||x-w/2>=R)return [[x,w]]
    const a=x-w/2,b=x+w/2
    return [...(a<L?[[.5*(a+L),L-a]]:[]),...(b>R?[[.5*(b+R),b-R]]:[])]
  }
  const plan=plans[0],panes=[],seats=[],walls=[]
  function piece(x,z,w,d,y,H,color,hit='wall'){
    const p={x,z,w,d,y,H,color,hit}
    pieces.push(p)
    if(hit!=='wall'||y>=1.9)return
    walls.push(p)
    const l=Math.max(-W,x-w/2),r=Math.min(W,x+w/2)
    const a=Math.max(-D,z-d/2),b=Math.min(0,z+d/2)
    if(l>=r||a>=b)return
    obstacles.push([(l+r)/2,y,(a+b)/2,r-l,H,b-a])
    plan.footprints.push({kind:H>=2?'partition':'furniture',points:[[l,a],[r,a],[r,b],[l,b]]})
  }
  // Ground slab ends at the actual sliding track. Side panes and jambs
  // are recessed behind the leaves even when fully stacked.
  piece(0,-D/2,2*W,D,-.19,.19,pale,'roof')
  piece(0,-D/2,2*W,D,4.8,.19,pale,'roof')
  for(const [x,w] of rear(0,2*W))piece(x,-D+.10,w,.20,0,4.8,dark)
  for(let j=-30;j<30;j++)
    for(const [x,w] of rear((j+.5)/3,.28))piece(x,.26-D,w,.12,0,4.55,Math.abs(j)%5?wood:accent,false)
  for(let j=-9;j<=9;j++)piece(j,-D/2,.013,D,.001,.002,'#ada89e',false)
  for(let j=1;j<5;j++)piece(0,-j*.96,2*W,.013,.003,.001,'#ada89e',false)
  for(const side of [-1,1]){
    const limit=side>0?right:left,w=limit-1.5,x=side*(1.5+w/2)
    piece(x,-.16,w,.13,-5,5.13,dark)
    piece(x,-.16,w,.15,.13,4.67,null)
    const bays=Math.ceil(w/2.1),span=w/bays
    for(let j=0;j<bays;j++){
      const u=side*(1.5+j*span)
      piece(u+side*.045,-.16,.09,.15,.13,4.67,dark,false)
      panes.push([u+side*(span+.09)/2,2.465,-.16,span-.09,4.67,0])
    }
    piece(x,-.16,w,.12,3.23,.1,dark,false)
    piece(x,-.16,w,.12,4.71,.09,dark,false)
    piece(side*(W-.09),-D/2-.0175,.18,D-.435,0,4.8,pale)
    const seat=side*(W-2.3)
    seats.push(seat)
    piece(seat,-D*.52,2.7,.75,0,.45,accent)
    piece(seat,-D*.52-.32,2.7,.16,.45,.48,accent)
    for(const k of [-1,1])piece(seat+k*1.29,-D*.52,.12,.76,.45,.2,wood)
    piece(side*(W-.56),-.8,.66,.66,0,.78,wood)
    for(let j=-3;j<4;j++)piece(side*(W-.56)+j*.085,-.8+(j%2)*.13,.105,.11,.78,1.26-Math.abs(j)*.25,j%2?'#51815d':'#436852',false)
  }
  piece(0,0,3,.14,3.23,.1,dark)
  piece(0,0,3,.06,3.33,1.47,null)
  panes.push([0,4.065,0,3,1.47,0])
  piece(0,1.18,7,2.25,3.55,.16,accent)
  piece(0,-D+.98,4,.77,0,1,wood)
  piece(0,-D+.98,4.08,.83,1,.075,pale)
  for(let j=-11;j<=11;j++)piece(j*.167,-D+1.376,.022,.022,.08,.87,'#836747',false)
  for(let j=-1;j<=1;j++){
    piece(j*1.15,-D+.91,.45,.08,1.075,.33,dark,false)
    piece(j*1.15,-D+.955,.39,.01,1.12,.24,accent,false)
  }
  // Pale fluted reception backdrop and staggered vertical baffles.
  for(let j=-11;j<=11;j++)
    piece(j*.21,-D+.35,.145,.06,1.55,1.61+.12*Math.cos(j*.55),j%3?'#e6e3d9':'#cbc8c2',false)
  for(let j=-19;j<=19;j++)piece(j*.5,-D/2,.045,D-.55,4.675,.125,'#c4b7a5',false)
  const zSeat=-D*.52+.08
  art.components.push({id:id+'-reception-light',glass:false,lightSource:true,
    light:{kind:'lamp',floorId:'G',position:[0,3.75,-D*.55],color:'#ffebcb',control:'always',groupId:id}})
  let base,origin,ground,last=0,open=0
  const leaves=[-1,1].map(k=>{
    const shape=[k*.75,0,0,1.5,3.23,.1]
    obstacles.push(shape)
    return {k,shape}
  })
  const apron=(x,z)=>base+(ground(...world(x,z))+.018-base)*z/2.4
  function update(){
    const p=G.player?.pos
    if(!origin||!p)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z),now=performance.now()
    const near=Math.abs(x)<2.55&&Math.abs(z)<3.6&&Math.abs(p.y-origin.y-base)<3
    const inSill=near&&Math.abs(z)<.12+Math.max(.4,G.player.shape?.r||0)
    open=inSill?1:Math.max(0,Math.min(1,open+Math.min(100,now-last)*(near ? .004 : -.002)))
    last=now
    for(const leaf of leaves){
      const x=leaf.k*(.75+open*1.55),[a,b]=world(x,0)
      leaf.shape[0]=x
      if(leaf.mesh)leaf.mesh.position.set(x,0,0)
      if(leaf.hit)Object.assign(leaf.hit,{x:a+origin.x,z:b+origin.z})
    }
  }


  const seedPlan=JSON.stringify(plan)
  function fit({T,parent,solid,store,offset,Y}){
    const root=new T.Group()
    root.position.set(ox,Y-offset.y,oz);root.rotation.y=yaw;parent.add(root)
    const stone=0xc6c3b9,ink=0x374951,oak=0xb88c60,snow=0xf3f0e7
    const X=-18.5,U=42.5,A=-42.95,B=-16.5,front=-26,back=-32.6,end=-34.6
    const first=-7,last=36,cap=roofAt(base)-.8,step=(cap-7.2)/36
    const floor=n=>n<=0?n*3.65:7.6+(n-1)*step
    const code=n=>n===0?'G':n<0?'P'+(-n):String(n+1)
    const by=new Map(),items=[],lamps=[],mats=[],gates=[],cars=[]
    const unit=new T.BoxGeometry(),pose=new T.Matrix4()
    const block=(x,y,z,w,h,d,col)=>items.push([x,y,z,w,h,d,col])
    function hit(x,y,z,w,h,d,kind='smooth',options={}){
      const [a,b]=world(x,z)
      return store.add(solid(a+offset.x,b+offset.z,w/2,d/2,yaw,Y+y,Y+y+h,kind,{noGrip:true,...options}))
    }
    function wall(x,y,z,w,h,d,col=stone){
      block(x,y+h/2,z,w,h,d,col)
      return hit(x,y,z,w,h,d)
    }
    function plate(l,r,a,b,y,col){
      if(r<=l||b<=a)return
      block((l+r)/2,y-.11,(a+b)/2,r-l,.22,b-a,col)
      hit((l+r)/2,y-.22,(a+b)/2,r-l,.22,b-a,'roof')
    }
    const rectangle=(l,r,a,b)=>[[l,a],[r,a],[r,b],[l,b]]
    const outline=(f,l,r,a,b,kind='partition')=>f.footprints.push({kind,points:rectangle(l,r,a,b)})
    const zone=(id,name,x,z,w,d,kind='hall')=>({id,name,x,z,w,d,kind})
    const primary=JSON.parse(seedPlan)
    primary.revision=4
    primary.rooms.push(zone('link','Living wall',L,B,R-L,-D-B))
    primary.doors.push([C,-D,R-L,0],[C,B,R-L,0])
    const plans=[]
    for(let n=first;n<=last;n++){
      const idn=code(n),name=n<0?'Parking':n===0?'Lift hall':n===1?'Coffee lounge':n===15?'Breakout space':'Workspace'
      const f=n===0?primary:{building:id,id:idn,floorLabel:idn,revision:4,y:floor(n),partial:true,
        estimated:true,trainingEligible:false,mapOrigin:'generated-collision',features:[],links:[],rooms:[],
        doors:[],windows:[],footprints:[],furniture:[],glazingLines:n>0?[[X,A,U,A],[U,A,U,B],[X,B,U,B],[X,A,X,B]]:[]}
      f.rooms.push(zone('main',name,X,A,U-X,B-A))
      by.set(n,{n,f,name,hits:n===0?obstacles.slice():[]})
      plans.push(f)
    }
    // Slabs have through-openings for the four zoned cars and paired flights.
    const banks=[[-6,first,-1],[-2,1,12],[2,13,24],[6,25,36]].map(([x,a,b])=>{
      const levels=['G']
      for(let i=a;i<=b;i++)levels.push(code(i))
      return {xs:[x],z:-27,dir:1,id:id+'-car-'+x,name:h.name,levels,lo:Math.min(0,a),hi:Math.max(0,b)}
    })
    const accent=[0x477c78,0x506d86,0xb36544,0x767c55]
    const stairName=t('sea45.stair','Stairs'),wc='Restroom'
    const seats=[],rooms=[],signs=[],leaves3D=[],shoal=[]
    // Amazon staff photo tour, July 2023. G lounge and adjacent reading room,
    // orange window seating, games and planted wall are photographed.
    // Orientation, clearances and furniture counts are game design choices.
    function areaLabel(f,n,id,name,x,z,w,d){
      const r=zone(id,name,x,z,w,d)
      f.rooms.push(r);rooms.push({...r,n})
    }
    function sofa(x,y,z,color){
      block(x,y+.225,z,2.6,.45,.76,color)
      block(x,y+.68,z-.31,2.6,.46,.14,color)
      seats.push([x,y,z+.08])
    }
    for(const {n,f,hits} of by.values()){
      const y=f.y,next=n===last?cap:floor(n+1),H=next-y-.22
      const col=accent[(n+8)%4],tile=n<0?0x898b89:n%2?0xd4cec0:0xd9d6cf
      const deck=(l,r,a,b)=>plate(l,r,a,b,y,tile)
      deck(X,U,A,end);deck(X,U,front,B)
      deck(14,U,end,front);deck(X,10,end,-29.55);deck(X,10,-27,front)
      let cursor=X
      for(const bank of banks){
        const x=bank.xs[0]
        if(n<bank.lo||n>bank.hi)continue
        deck(cursor,x-1.5,-29.55,-27);cursor=x+1.5
        outline(f,x-1.5,x+1.5,-29.55,-27,'shaft')
        if(bank.levels.includes(f.id)){
          f.features.push({kind:'lift',name:'Lift '+('ABCD'[banks.indexOf(bank)]),id:bank.id,x,z:-27,liftDir:1,shaftClear:true,
            estimated:true,to:bank.levels.filter(i=>i!==f.id)})
          f.doors.push([x,-27,1.56,0])
        }else hit(x,y,-27,1.56,H,.14)
      }
      deck(cursor,10,-29.55,-27)
      if(n===first)deck(10,12,back,front)
      if(n===last){deck(10,12,back,front);deck(10,14,end,back)}
      if(n===first)deck(12,14,back,front)
      f.rooms.push(zone('stair',stairName,10,end,4,front-end,'stairs'))
      f.features.push({id:id+'-steps',kind:'stairs',name:stairName,x:n===last?13:11,z:front+.65,
        to:[n-1,n+1].filter(i=>by.has(i)).map(code),estimated:true})
      if(n<last){
        const rise=next-y,N=Math.ceil(rise/.36),dz=(front-back)/N,r=rise/(2*N)
        plate(10,14,end,back,y+rise/2,stone)
        for(let j=0;j<N;j++)for(const k of [0,1]){
          const z=k?back+(j+.5)*dz:front-(j+.5)*dz
          const top=y+(k*N+j+1)*r
          block(11+2*k,top-.125,z,2,.25,dz,j%2?0xada799:0xb7b1a3)
          block(11+2*k,top+.002,z+(k?-1:1)*(dz/2-.02),1.96,.004,.04,ink)
        }
        // Two swept sloped contacts support the matching stepped surface.
        hit(11,y-.25,(front+back)/2,2,.25+rise/2,front-back,'roof',{tilt:-rise/2,thick:.25})
        hit(13,y+rise/2-.25,(front+back)/2,2,.25,front-back,'roof',{tilt:rise/2,thick:.25})
      }
      const furnishing=(x,z,w,d,height,kind='furniture')=>{
        outline(f,x-w/2,x+w/2,z-d/2,z+d/2,kind)
        hits.push([x,0,z,w,height,d]);hit(x,y,z,w,height,d,'smooth',{crossbar:true})
      }
      for(const x of [-12,20,36])for(const z of [-37,-22]){
        block(x,y+H/2,z,.56,H,.56,stone)
        furnishing(x,z,.56,.56,H,'partition')
      }
      for(const x of [-14,-5,4,18,27,38])for(const z of [-39,-24,-19])
        lamps.push([x,y+H-.075,z,4.8,.12,.22,0xfff1d5])
      // Support rooms behind the lift bank. Interior positions/uses are
      // inferred for play from the available plate, not surveyed tenant data.
      // Leave the aisle at the shaft back continuous to both ends.
      const rearWall=(x,z,w,d)=>{
        block(x,y+H/2,z,w,H,d,snow)
        furnishing(x,z,w,d,H,'partition')
      }
      rearWall(0,-34.58,8.12,.12)
      for(const x of [-4,0,4])rearWall(x,-32.94,.12,3.16)
      for(const x of [-2,2]){
        const role=x<0?'staff':'service'
        areaLabel(f,n,role,x<0?'Staff room':'Supply room',x-2,-34.58,4,3.28)
        Object.assign(f.rooms.at(-1),{estimated:true,trainingEligible:false})
        for(const side of [-1,1])rearWall(x+side*1.38,-31.30,1.24,.12)
        f.doors.push([x,-31.30,1.52,0])
        block(x,y+2.4+(H-2.4)/2,-31.30,1.52,H-2.4,.12,col)
        lamps.push([x,y+2.36,-31.30,1.5,.08,.12,0xffe7bd])
        lamps.push([x,y+H-.09,-32.96,1.55,.12,.21,0xfff4d9])
        if(x<0){
          sofa(x,y,-34.04,col)
          furnishing(x,-34.04,2.6,.76,.91,'seat')
          block(x-1.6,y+.44,-32.64,.5,.88,1.22,oak)
          block(x-1.6,y+.92,-32.64,.54,.08,1.27,snow)
          furnishing(x-1.6,-32.64,.54,1.27,.96)
        }else{
          for(const j of [-1,0,1]){
            const u=x+j*1.09
            block(u,y+1,-34.21,1.07,2,.52,n<0?ink:stone)
            block(u,y+1,-33.94,.024,1.94,.025,oak)
            block(u+.12,y+1,-33.91,.14,.042,.048,ink)
          }
          furnishing(x,-34.21,3.25,.52,2)
        }
      }
      // A recessed washroom with a clear turning space and sliding leaf.
      if(n>=0){
        f.rooms.push(zone('wc',wc,18,-34,4.8,4.5,'restroom'))
        f.features.push({kind:'restroom',name:wc,id:id+'-wc',x:20,z:-31,to:[],estimated:true})
        f.doors.push([19.5,-29.5,1.4,0])
        for(const [x,z,w,d] of [[18.07,-31.75,.14,4.5],[22.73,-31.75,.14,4.5],
          [20.4,-33.93,4.52,.14],[18.47,-29.57,.66,.14],[21.43,-29.57,2.46,.14]]){
          block(x,y+H/2,z,w,H,d,snow);furnishing(x,z,w,d,H,'partition')
        }
        block(19.5,y+(H+2.4)/2,-29.57,1.4,H-2.4,.14,oak)
        gates.push({y,hit:hit(19.5,y,-29.4,1.4,2.4,.08,'smooth',{sweepRadius:2.4}),open:0})
        block(19,y+.215,-33.25,.65,.43,.83,snow)
        block(19,y+.68,-33.68,.65,.5,.29,snow)
        block(19,y+.442,-33.18,.39,.024,.48,0x80a2ad)
        furnishing(19,-33.34,.65,1,.93)
        block(22.29,y+.43,-31.45,.72,.86,1.1,oak)
        block(22.29,y+.89,-31.45,.72,.06,1.1,snow)
        block(22.62,y+1.6,-31.45,.04,1,1,0x83a6ac)
        furnishing(22.29,-31.45,.72,1.1,.92)
      }
      if(n<0){
        for(const z of [-39,-20])for(let i=0;i<19;i++){
          const x=-16+3*i
          block(x,y+.006,z,.09,.012,5,snow)
          if((i-n)%3===0){
            block(x+1.5,y+.13,z+(z<-30?-2:2),1.8,.26,.21,col)
            furnishing(x+1.5,z+(z<-30?-2:2),1.8,.21,.26)
          }
        }
        continue
      }
      const lounge=n===1||n===15||n===0||n===last
      for(const x of [-13,-5,4,25,34]){
        const z=-40+(n+8)%3*.42
        sofa(x,y,z,col);furnishing(x,z,2.6,.76,.91,'seat')
        block(x,y+.35,z+2.5,2.65,.7,.91,oak)
        block(x,y+.735,z+2.5,2.7,.07,1,snow)
        furnishing(x,z+2.5,2.7,1,.77)
        if(!lounge)for(const side of [-1,1]){
          block(x+side*.61,y+.95,z+2.5,.07,.36,.07,ink)
          block(x+side*.61,y+1.23,z+2.5,.85,.48,.08,ink)
        }
      }
      // Fabric bucket chairs on metal pedestals at the windows.
      if(n===1||n===0||n===last){
        for(const x of [26,28.4,32.4,34.8]){
          const z=-18.4
          block(x,y+.04,z,.77,.08,.61,ink)
          block(x,y+.24,z,.12,.32,.12,stone)
          block(x,y+.425,z,.84,.13,.76,0xbf542d)
          block(x,y+.86,z-.34,.84,.74,.12,0xb34a26)
          for(const k of [-1,1])block(x+k*.38,y+.58,z,.08,.23,.67,0xca5f36)
          seats.push([x,y,z+.055]);furnishing(x,z,.84,.8,1.23,'seat')
        }
        for(const x of [27.2,33.6]){
          block(x,y+.35,-18.32,.12,.7,.12,ink)
          block(x,y+.72,-18.32,.83,.06,.79,snow)
          furnishing(x,-18.32,.83,.79,.75)
        }
      }
      if(n===0){
        areaLabel(f,n,'living','Living room',23.8,-33.4,8.8,9)
        areaLabel(f,n,'reading','Reading room',32.6,-33.4,8.8,9)
        areaLabel(f,n,'coffee','Coffee',-10,-22,8,4.7)
        // Two open mouths to the lift aisle and a shared 2.6 m opening.
        for(const [x,z,w,d] of [[32.6,-33.4,17.76,.16],[23.8,-28.9,.16,8.84],
          [41.4,-28.9,.16,8.84],[32.6,-31.74,.16,3.16],[32.6,-25.98,.16,3.16]]){
          block(x,H/2,z,w,H,d,ink);furnishing(x,z,w,d,H,'partition')
        }
        f.doors.push([32.6,-28.86,0,2.6])
        for(const x of [26,30,35,39]){
          const color=x<32?0x728fa8:0xad8646
          const z=-31.35
          block(x,.225,z,1.26,.45,.89,color)
          block(x,.965,z-.39,1.26,1.03,.15,color)
          for(const side of [-1,1])block(x+side*.55,1,z-.16,.16,.94,.36,0xb2a481)
          for(let j=0;j<5;j++)block(x,.59+j*.17,z-.305,.79,.055,.035,j%2?stone:snow)
          seats.push([x,0,z+.08]);furnishing(x,z,1.26,.93,1.48,'seat')
          block(x,.35,-29.28,.09,.7,.09,stone)
          block(x,.73,-29.28,1.22,.06,.78,snow)
          furnishing(x,-29.28,1.22,.78,.76)
        }
        // Recycled folded paperback relief. No external artwork texture or pin.
        block(37,1.86,-33.27,6.1,2.45,.1,oak)
        for(let j=0;j<12;j++)for(let k=0;k<32;k++){
          const x=34.07+k*.188,y=.8+j*.193,hue=[0xd5b778,0xcfa565,0xf6e3b0,0xf5cc85][(k*7+j*j)%4]
          leaves3D.push([x,y,-33.18,.19,.21,.12,hue],[x,y,-33.12,.097,.104,.027,0x754d2b])
        }
        for(let j=-25;j<=25;j++)block(37+j*.095,1.5+j*j*.0009,-33.075,.102,.117,.05,ink)
        for(let j=0;j<3;j++)block(39.31-j*.06,2.22-j*.148,-33.072,.18,.13,.057,ink)
        for(let j=0;j<4;j++){
          block(25.2+j*2,2.24,-33.25,1.26,1.64,.09,snow)
          block(25.2+j*2,2.24,-33.19,1,1.38,.04,accent[j])
        }
        for(let j=-9;j<=9;j++)block(-6+j*.45,3.77,-20,.13,.26,4.85,oak)
        for(const x of [-9,-6,-3]){
          block(x,5.625,-20,.055,3.45,.055,ink)
          lamps.push([x,3.57,-20,1.75,.12,.28,0xffedbe])
        }
      }
      // Text calls games top-floor. The same photo caption says 16.
      // Use two different game tables, never two copies of the room.
      if(n===last||n===15){
        const high=n===last,x=high?29:26,z=high?-28:-33
        if(high)areaLabel(f,n,'games','Games',22,-34,18,10)
        const w=high?2.48:1.6,d=high?1.34:.84
        for(const k of [-1,1])for(const j of [-1,1])
          block(x+k*(w/2-.15),y+.38,z+j*(d/2-.12),.11,.76,.11,ink)
        block(x,y+.77,z,w,.14,d,0x639527)
        block(x,y+.85,z,w-.12,.02,d-.12,0x23634d)
        for(const k of [-1,1]){
          block(x,y+.9,z+k*(d/2-.035),w,.12,.07,oak)
          block(x+k*(w/2-.035),y+.9,z,.07,.12,d-.14,oak)
        }
        if(high){
          for(let i=0;i<7;i++)leaves3D.push([x-.65+i*.17,y+.901,z+.13*Math.sin(i),.078,.078,.078,accent[i%4]])
          block(x+.1,y+.978,z-.43,1.46,.026,.025,oak)
          for(const a of [24,34]){
            block(a,y+H/2,-31,.18,H,.18,0x71a625)
            furnishing(a,-31,.18,.18,H,'partition')
          }
          block(29,y+H-.17,-31,9.82,.31,.18,0x71a625)
          for(let i=-1;i<=1;i++){
            block(x+i*.74,y+H-.41,z,.021,.82,.021,ink)
            leaves3D.push([x+i*.74,y+H-.92,z,.31,.31,.31,snow])
          }
        }else for(let j=0;j<8;j++){
          const a=x+(j-3.5)*.176
          block(a,y+.966,z,.021,.021,1.36,stone)
          for(let k=-1;k<=1;k++)block(a,y+.974,z+k*.2,.061,.18,.055,j%2?ink:0xf6bc33)
          block(a,y+.966,z+(j%2?-.59:.59),.052,.052,.23,oak)
        }
        furnishing(x,z,w,high?d:1.36,1.07)
      }
      for(const x of [-14,26,34]){
        if(x>0&&(n===0||n===last))continue
        const z=-26-(n+7)%3
        if(lounge){
          sofa(x,y,z,col);furnishing(x,z,2.6,.76,.91,'seat')
        }else{
          for(const dz of [-2,2]){
            block(x,y+.355,z+dz,3.4,.71,1.2,oak)
            block(x,y+.75,z+dz,3.52,.08,1.3,snow)
            block(x,y+1,z+dz,3.34,.42,.09,col)
            furnishing(x,z+dz,3.52,1.3,1.21)
            sofa(x,y,z+dz-1.87,col);furnishing(x,z+dz-1.87,2.6,.76,.91,'seat')
          }
        }
      }
      if(n===1||n===0){
        block(-6,y+.52,-20,7,1.04,1,oak)
        block(-6,y+1.08,-20,7.2,.08,1.1,snow)
        furnishing(-6,-20,7.2,1.1,1.12)
        for(let i=0;i<4;i++)block(-8+i,y+1.35,-20,.48,.46,.46,ink)
      }
      if(n===15){
        block(30,y+1.44,-17.25,9,2.88,.18,ink)
        block(30,y+1.5,-17.35,7,2.1,.025,snow)
        furnishing(30,-17.25,9,.18,2.88,'partition')
      }
    }
    const low=floor(first),high=cap-.22
    // Keep the centre divider out of both turning landings.
    outline(primary,L,L+.15,B,-D)
    outline(primary,R-.15,R,B,-D)
    for(const {f} of by.values()){
      for(const x of [10,14])outline(f,x-.07,x+.07,end,front)
      outline(f,11.94,12.06,back,front)
      outline(f,10,14,end-.075,end+.075)
    }
    plate(X,U,A,B,cap,stone)
    for(const x of [10,14])wall(x,low,(front+end)/2,.14,high-low,front-end)
    wall(12,low,(back+front)/2,.12,high-low,front-back,oak)
    wall(12,low,end,4,high-low,.15)
    wall(13,low,front-.07,2,1.1,.14,ink)
    wall(11,floor(last),front-.07,2,1.1,.14,ink)
    // Structural plinth below grade. Clear full-height views above it.
    for(const [x,z,w,d] of [[X,(A+B)/2,.18,B-A],[U,(A+B)/2,.18,B-A],[(X+U)/2,A,U-X,.18]]){
      wall(x,low,z,w,-low-.22,d)
      for(let i=0;i<=last;i++)wall(x,floor(i),z,w,.24,d,ink)
    }
    wall((X+U)/2,low,B,U-X,-low-.22,.18)
    for(const [a,b] of [[X,L],[R,U]])wall((a+b)/2,0,B,b-a,.24,.18,ink)
    for(let i=1;i<=last;i++)wall((X+U)/2,floor(i),B,U-X,.24,.18,ink)
    plate(L,R,B,-D,0,stone)
    plate(L,R,B,-D,5.02,snow)
    for(const x of [L+.075,R-.075])wall(x,0,(B-D)/2,.15,4.8,-D-B,oak)
    for(const z of [-6,-9,-12,-15]){
      lamps.push([C,4.72,z,2.3,.12,.32,0xffedd7])
      block(R-.16,1.72,z,.02,1.9,2,accent[-z%4])
    }
    // Day 1, beyond reception. A long blue planted water band and a
    // separate humid terrestrial bed. Divisions and species are estimates.
    const moss=[0x45652a,0x809b45,0x567a37,0x374c2e,0x97ae51,0x638b56]
    const glass=[]
    const bed=L+.16,center=-10.8
    block(bed+.34,.39,center,.68,.78,7.9,0x473c35)
    block(bed+.034,1.224,center,.068,.888,7.9,0x133c63)
    block(bed+.06,2.884,center,.12,2.432,7.9,0x384825)
    for(let k=-2;k<=2;k++){
      const z=center+k*1.955
      block(bed+.34,1.219,z,.68,.878,.045,ink)
      if(k<2){
        glass.push([bed+.661,1.218,z+.9775,.021,.876,1.91,0x83dcff])
        block(bed+.34,.823,z+.9775,.53,.086,1.91,0xa58e65)
        glass.push([bed+.36,1.566,z+.9775,.57,.012,1.91,0x69d9ec])
        lamps.push([bed+.642,1.564,z+.9775,.008,.013,1.91,0x89c4cd])
        lamps.push([bed+.345,1.624,z+.9775,.56,.028,1.91,0x94ebff])
      }
    }
    block(bed+.345,1.681,center,.69,.042,7.9,ink)
    // Two terrarium cases set into the planting above the aquarium.
    for(const z of [center-2.3,center+2.3]){
      glass.push([bed+.632,2.18,z,.014,.94,1.45,0xd5efc8])
      for(const side of [-1,1])block(bed+.37,2.18,z+side*.74,.55,.96,.035,ink)
      block(bed+.37,2.66,z,.55,.035,1.52,ink)
    }
    for(let i=0;i<38;i++){
      const z=center+(i-18.5)*.203
      for(let j=0;j<11;j++){
        const r=.5+.5*Math.sin(i*123+j*51.33)
        leaves3D.push([bed+.19+.09*r,1.84+j*.206,z,.31+r*.22,.29+.15*r,.31,moss[(j*j+i*7+j*i)%6]])
      }
      const r=.1+.36*Math.pow(Math.cos(i*.39),2)
      leaves3D.push([bed+.22,.855+r*.47,z,.27,r,.25,moss[i%6]])
      if(i%5===0)leaves3D.push([bed+.42,.916,z,.23,.17,.38,0x706e63])
    }
    for(let j=0;j<16;j++){
      const z=center+(Math.floor(j/4)-1.5)*1.955
      shoal.push([bed+.48+.032*(j%4),1.17+.265*Math.cos(j*17),z,.06,.078,.187,j%2?0xffb644:0xc7ebed])
    }
    hit(bed+.35,0,center,.7,4.1,7.9)
    by.get(0).hits.push([bed+.35,0,center,.7,4.1,7.9])
    outline(primary,bed,bed+.7,center-3.95,center+3.95,'furniture')
    primary.glazingLines.push([bed+.661,center-3.91,bed+.661,center+3.91])
    for(let j=-3;j<=3;j++){
      block(L+.87,4.47,center+j*1.08,.24,.36,.25,ink)
      lamps.push([L+.87,4.277,center+j*1.08,.2,.026,.21,0xffffd7])
    }
    // Bridge is a real clearance through the shared face of each part.
    for(const [part,indices] of [[0,[2]],[1,[2,4]],[3,[0]]]){
      const r=hosts[part].rim[0]
      for(const i of indices){
        const [a,b]=local(...r[i]),[c,d]=local(...r[(i+1)%r.length])
        const z=b+(d-b)*(C-a)/(c-a)
        hit(C,4.8,z,R-L+.08,hosts[part].height-4.8,.24)
      }
    }
    // Game wayfinding. The public photo tour does not establish a cab
    // manufacturer, exact finishes, indicator model or button layout.
    // installLifts accepts a game context. Only Day 1 has this private
    // step clock. Keep the real player, controls and modes inherited.
    const signature=JSON.stringify([id,Math.round(scale*1e6),Math.round(yaw*1e6),banks.map(b=>[b.id,b.xs,b.z,b.dir,b.levels]),
      plans.map(f=>[f.id,Math.round(f.y*1e6)])])
    const fleet=dayFleet?.signature===signature?dayFleet:{
      signature,rigs:[],datum:{y:Y,valueOf(){return this.y}},clock:Object.create(G)}
    const liftGame=fleet.clock
    if(!fleet.rigs.length)liftGame.time=Object.create(G.time)
    // Static shaft geometry and gate records belong to the candidate.
    // A failed build must never bind the surviving controller to them.
    const stopsById=plans.map(({id,y})=>({id,y}))
    let attached=false
    function removeCars(){
      parent.removeEventListener('added',attachCars)
      parent.removeEventListener('removed',removeCars)
      if(fleet.owner===parent){
        fleet.owner=null
        fleet.wc=current>=0?[current,gates[current].open]:null
        for(const {car,group} of cars){
          group.removeFromParent()
          car.bind(()=>({}))
        }
        // Keep the trip and visible picker through a same-turn handoff.
        queueMicrotask(()=>retireFleet(fleet))
      }else if(fleet!==dayFleet)retireFleet(fleet)
    }
    parent.addEventListener('removed',removeCars)
    for(const bank of banks){
      const k=banks.indexOf(bank),letter='ABCD'[k],range=['P1–P7','2–13','14–25','26–37'][k]
      const labels={'G':'G · Day 1'}
      for(const i of bank.levels)if(i!=='G'){
        const name=({2:'Coffee lounge',16:'Breakout',37:'Games'})[i]
        labels[i]=i+(name?' · '+name:i.startsWith('P')?' · Parking':'')
      }
      function plaque(_,x,y,z){
        const id=bank.levels.find(i=>Math.abs(plans.find(p=>p.id===i).y+2.9-y)<.01)
        signs.push([x,y,z,letter+'   '+(id==='G'?range:id+'   ·   G')])
      }
      const rig=fleet.rigs[k]??=dayRig(T,bank,stopsById,step,letter,labels,range,liftGame,fleet.datum)
      for(const [kind,args] of rig.rows){
        if(kind==='wall')wall(...args)
        else if(kind==='box')block(...args)
        else plaque(...args)
      }
      // Day 1 uses one front pair per bank, nominal .12 m gate planes.
      const gate=()=>hit(bank.xs[0],0,bank.z,1.56,2.56,.12)
      cars.push({...rig,bank,pair:[gate(),gate()]})
      // Close off the part of a low-rise shaft between its last stop and
      // the next full slab. Landing skins stop 3.65 m above that stop.
      if(bank.hi<last){
        const y=floor(bank.hi)+3.65
        wall(bank.xs[0],y,-28.275,3,floor(bank.hi+1)-.22-y,2.55)
      }
    }
    let mounted=[]
    const stops=()=>fleet.owner===parent?mounted:[]
    function attachCars(){
      if(attached||parent.userData.climb!==store)return
      parent.removeEventListener('added',attachCars)
      attached=true
      const p=G.player?.pos,delta=Y-fleet.datum.y
      if(p&&delta){
        const [x,z]=local(p.x-offset.x,p.z-offset.z),feet=p.y-fleet.datum.y
        for(const {car} of cars){
          const deck=car.surface(x,z,null,feet)
          if(deck!=null&&Math.abs(feet-deck)<=.08){p.y+=delta;break}
        }
      }
      fleet.owner=parent;dayFleet=fleet;fleet.datum.y=Y
      for(const {car,group,pair} of cars){
        let i=0
        car.bind(()=>pair[i++])
        root.add(group)
      }
      mounted=cars.flatMap(c=>c.car.stops())
      if(fleet.wc){
        current=fleet.wc[0]
        slide(current,true,fleet.wc[1])
      }
      core=service
      art.plans=plans
      resetClock()
    }
    const batches=[]
    function batch(parts,glow=false,shape=unit){
      const mat=glow?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.7})
      mats.push(mat)
      const mesh=new T.InstancedMesh(shape,mat,parts.length),palette=new Map()
      parts.forEach(([x,y,z,w,h,d,col],i)=>{
        mesh.setMatrixAt(i,pose.makeScale(w,h,d).setPosition(x,y,z))
        // setColorAt copies RGB into this instance immediately.
        if(typeof col==='number'){
          let paint=palette.get(col)
          if(!paint){paint=new T.Color(col);palette.set(col,paint)}
          mesh.setColorAt(i,paint)
        }else mesh.setColorAt(i,new T.Color(col))
      })
      mesh.userData.lightSource=glow
      root.add(mesh);batches.push(mesh)
      return mesh
    }
    batch(items);batch(lamps,true)
    const rounded=new T.SphereGeometry(.5,8,6)
    batch(leaves3D,false,rounded)
    const fish=batch([...shoal,...shoal.map(([x,y,z,w,h,d,col])=>[x,y,z-.1,.022,.083,.055,col])],true,rounded)
    fish.computeBoundingSphere();fish.boundingSphere.radius+=1
    const pane=batch(glass)
    Object.assign(pane.material,{transparent:true,opacity:.19,depthWrite:false,roughness:.18,side:T.DoubleSide})
    pane.userData.glazing={kind:'clear',collision:'fixed',transmission:.81}
    // One atlas and one indexed face batch, laid on the shared plaque mounts.
    const canvas=document.createElement('canvas')
    canvas.width=1024;canvas.height=1024
    const ctx=canvas.getContext('2d'),xyz=[],uv=[],idx=[]
    ctx.fillStyle='#253338';ctx.fillRect(0,0,1024,1024)
    ctx.font='bold 39px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
    signs.forEach(([x,y,z,text],i)=>{
      const u=i%4*256,v=Math.floor(i/4)*64,a=4*i
      ctx.fillStyle='#ffbd53';ctx.fillRect(u+4,v+8,6,48)
      ctx.fillStyle='#fffbdf';ctx.fillText(text,u+130,v+32,224)
      for(const [dx,dy] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        xyz.push(x+dx*.94,y+dy*.207,z)
        uv.push((u+128+dx*127)/1024,1-(v+32-dy*31)/1024)
      }
      idx.push(a,a+1,a+2,a,a+2,a+3)
    })
    const sheet=new T.CanvasTexture(canvas),signGeo=new T.BufferGeometry()
    sheet.colorSpace=T.SRGBColorSpace
    signGeo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    signGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    signGeo.setIndex(idx)
    const signMat=new T.MeshBasicMaterial({map:sheet})
    root.add(new T.Mesh(signGeo,signMat));mats.push(signMat)
    let seconds=0
    const doors=batch(gates.map(g=>[19.5,g.y+1.2,-29.4,1.4,2.4,.08,oak]))
    doors.computeBoundingSphere();doors.boundingSphere.radius+=2
    const active=new T.PointLight(0xffedd6,45,14,1.7)
    root.add(active);active.visible=false
    const room={get inside(){
      const p=G.player?.pos
      if(!p)return false
      const x=p.x-offset.x-ox,z=p.z-offset.z-oz
      return x*c-z*s>X&&x*c-z*s<U&&x*s+z*c>A&&x*s+z*c<B
    }}
    for(const [x,y,z] of seats){
      const [u,v]=world(x,z)
      addBench(parent,new T.Matrix4().makeRotationY(yaw)
        .scale(new T.Vector3(2.15/2.78,.45/.52,1)).setPosition(u,Y-offset.y+y,v),offset,room)
    }
    const release=bindVisitSlab(ground,parent,[ox,oz,c,s],[[L,R,D,-B],[X,U,-B,-A]])
    const rain=G.sys.rainCovers??=new Map()
    rain.set(root,[{x:C,z:(B-D)/2,w:R-L,t:-D-B,bottom:-.22,top:5.02},
      {x:(X+U)/2,z:(A+B)/2,w:U-X,t:B-A,bottom:low-.22,top:cap}])
    const main=(x,z)=>x>=X&&x<=U&&z>=A&&z<=B
    const link=(x,z)=>x>=L&&x<=R&&z>=B&&z<=-D
    const stair=(x,z)=>x>=10&&x<=14&&z>=end&&z<front
    const level=y=>Math.min(last,Math.max(first,y<7.1?Math.min(0,Math.floor((y+.5)/3.65)):1+Math.floor((y-7.6+.5)/step)))
    // Inspect only adjacent flights, including the return flight below a landing.
    function tread(x,z,y){
      const n=level(y)
      let best=Infinity,height
      for(let i=Math.max(n-1,first);i<=Math.min(n+1,last-1);i++){
        const rise=floor(i+1)-floor(i),N=Math.ceil(rise/.36)
        const u=z<=back?N:x<12?Math.ceil(N*(front-z)/(front-back)):N+Math.ceil(N*(z-back)/(front-back))
        const t=floor(i)+rise*u/(2*N)
        if(Math.abs(y-t)<best){height=t;best=Math.abs(y-t)}
      }
      return best<1.15?height:floor(n)
    }
    const area=(x,z,y)=>main(x,z)&&y>=low-.6&&y<cap-.22
    let current=-1
    function slide(i,near,restore){
      const g=gates[i],amount=restore??Math.min(1,Math.max(0,g.open+(near?1:-1)*Math.min(.1,G.time.dt||0)*2.8))
      if(amount===g.open)return
      g.open=amount
      const x=19.5+amount*1.48,[u,v]=world(x,-29.4)
      g.hit.x=u+offset.x;g.hit.z=v+offset.z
      doors.setMatrixAt(i,pose.makeScale(1.4,2.4,.08).setPosition(x,g.y+1.2,-29.4))
      doors.instanceMatrix.needsUpdate=true
    }
    let lastLiftFrame=-1
    const resetClock=()=>{lastLiftFrame=-1}
    const offLiftMode=on('mode:changed',resetClock)
    document.addEventListener('visibilitychange',resetClock)
    function advanceCars(x,z,y){
      // Repeated roads.follow calls, suspended maps and hidden tabs must
      // never accumulate a travel debt. Consume only adjacent active frames.
      if(document.hidden||G.mode!=='play'||G.menu||G.uiHold||G.dialogue?.active){
        resetClock()
        return y
      }
      const {frame,fallDt,dt}=G.time
      const prior=lastLiftFrame
      if(frame===prior)return y
      lastLiftFrame=frame
      if(prior<0||frame!==prior+1)return y
      const elapsed=Math.min(.2,Number.isFinite(fallDt)?fallDt:dt)
      if(!(elapsed>0))return y
      // Four 50 ms maximum steps at the existing 2.25 m/s. Every step
      // rechecks gates and boarding and updates the platform AND rider.
      const count=Math.min(4,Math.ceil(elapsed/.05))
      const inside=area(x,z,y)
      for(const {car,bank} of cars){
        const near=inside&&Math.abs(x-bank.xs[0])<2&&Math.abs(z+27)<3
        const steps=near?count:1
        liftGame.time.dt=near?elapsed/count:Math.min(.05,elapsed)
        for(let i=0;i<steps;i++){
          car.tick(x,z,y,near)
          if(near)y=G.player.pos.y-Y
        }
      }
      return y
    }
    const service={stops,plans,groundHits:by.get(0).hits,
      tick(x,z,y){
        if(Math.abs(y)<5&&Math.abs(x-C)<10&&Math.abs(z-center)<15){
          seconds+=Math.min(.1,G.time.dt||0)
          shoal.forEach(([a,b,c,w,h,d],i)=>{
            const t=seconds*(.49+.054*(i%4))+i*2.43
            const depth=c+.69*Math.sin(t),up=b+.042*Math.sin(t*2),dir=Math.tanh(7*Math.cos(t))
            fish.setMatrixAt(i,pose.makeScale(w,h,d).setPosition(a,up,depth))
            fish.setMatrixAt(i+shoal.length,pose.makeScale(.025,.085,.06).setPosition(
              a+.018*Math.sin(t*14),up,depth-.104*dir))
          })
          fish.instanceMatrix.needsUpdate=true
        }
        y=advanceCars(x,z,y)
        const inside=area(x,z,y),n=level(y)
        const near=inside&&n>=0&&Math.abs(x-19.5)<1.55&&Math.abs(z+29.4)<2.25&&Math.abs(y-floor(n))<1.3
        if(current>=0&&(!near||current!==n)){
          slide(current,false)
          if(!gates[current].open)current=-1
        }
        if(near){
          const threshold=Math.abs(z+29.4)<.12+Math.max(.4,G.player.shape?.r||0)
          slide(n,true,threshold?1:undefined);current=n
        }
        active.visible=inside
        if(inside)active.position.set(4,floor(n)+2.9,-23)
      },
      walk(x,z,y){
        if(link(x,z)&&Math.abs(y)<1.5)return Y-offset.y
        if(!area(x,z,y))return
        const n=level(y)
        if(z< -27&&z> -29.55)for(const {car,bank} of cars){
          if(n<bank.lo||n>bank.hi||Math.abs(x-bank.xs[0])>=1.5)continue
          // No slab in an express well. Feet-aware surface also rejects
          // an empty car moving past the player. Keep the true plates
          // before the first cut and above the last one.
          const up=car.surface(x,z,undefined,y)
          return up==null?undefined:Y-offset.y+up
        }
        return Y-offset.y+(stair(x,z)?tread(x,z,y):floor(n))
      },
      block(x,z,y){
        if(link(x,z)&&Math.abs(y)<1.6)return x<L+.15||x>R-.15
        if(!area(x,z,y))return false
        const n=level(y),g=gates[n]
        if(g&&Math.abs(z+29.4)<.04&&Math.abs(x-19.5-1.48*g.open)<.7)return true
        return by.get(n).hits.some(([a,,b,w,,d])=>Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
      },
      map(x,z,y){
        const bridge=link(x,z)&&y>=-.5&&y<4.8
        if(!bridge&&!area(x,z,y))return
        let ride
        if(z< -27&&z> -29.55)for(const {car} of cars){
          ride=car.ridingFrom(x,z)
          if(ride)break
        }
        const n=bridge?0:level(ride?.y??y),{f,name,hits}=by.get(n)
        const space=rooms.find(r=>n===r.n&&x>=r.x&&x<r.x+r.w&&z>=r.z&&z<r.z+r.d)
        const label=ride?'Lift':bridge?'Living wall':space?space.name:stair(x,z)?stairName:n>=0&&x>18&&x<22.8&&z>-34&&z< -29.5?wc:name
        return {building:id,name:h.name,id:f.id,room:label,x,z,plans,planAngle:-yaw,obstacles:hits,
          liftStops:stops,outline:true,partial:true,estimated:true,trainingEligible:false}
      }
    }
    parent.addEventListener('removed',function dispose(){
      parent.removeEventListener('removed',dispose)
      offLiftMode()
      document.removeEventListener('visibilitychange',resetClock)
      if(core===service)core=null
      for(const m of batches)m.dispose()
      for(const m of mats)m.dispose()
      rounded.dispose();signGeo.dispose();sheet.dispose();release?.();rain.delete(root);unit.dispose()
    })
    // All callbacks and local bindings now exist, including service.
    if(parent.parent)attachCars()
    else parent.addEventListener('added',attachCars)
    return service
  }
  let core,liveParent
  // Each interface is a clipped run in the existing registered edge. Keep
  // both jambs and the entire elevation above the pedestrian passage.
  if(linked)for(const [part,indices] of [[0,[2]],[1,[2,4]],[3,[0]]]){
    const shell=hosts[part],owner=shell.campusArt,face=owner.drawElevation
    const ranges=new Map()
    for(const i of indices){
      const r=shell.rim[0],a=r[i],b=r[(i+1)%r.length]
      const u=local(...a)[0],v=local(...b)[0]
      const point=x=>a.map((val,j)=>val+(b[j]-val)*(x-u)/(v-u))
      ranges.set(i,[a,point(u<v?L:R),point(u<v?R:L),b])
    }
    const clip=(i,wall)=>{
      const run=ranges.get(i)
      if(!run)return false
      const [a,b,c,d]=run
      wall(...a,...b);wall(...c,...d)
      return true
    }
    if(part===3)art.trimRun=clip
    else{
      owner.splitContact=clip
      owner.blockedAt=()=>false
      // Also keeps the default roof contact at its actual underside.
      owner.interior=(b,{ground})=>{if(!liveParent)base=ground(ox,oz)+.08}
    }
    owner.drawElevation=(b,k)=>{
      const run=ranges.get(k.i)
      const datum=base??k.base
      const panel=(kit)=>{
        if(part!==0)return face(b,kit)
        return face(b,{...kit,base:datum,top:datum+roofAt(datum)})
      }
      if(!run)return panel(k)
      for(let j=0;j<3;j++){
        const [x,z]=run[j],[u,v]=run[j+1],l=Math.hypot(u-x,v-z)
        const kit={...k,x,z,u,v,l}
        if(j===1){
          kit.sill=datum
          kit.box=(x,y,z,w,h,...rest)=>{
            const lo=Math.max(datum+4.8,y-h/2),hi=y+h/2
            if(hi>lo)k.box(x,(lo+hi)/2,z,w,hi-lo,...rest)
          }
        }
        panel(kit)
      }
      return true
    }
  }
  const draw=art.drawElevation
  Object.assign(art,{door,entryId:door.id,tickEntry(u,v){
      update()
      if(core&&G.player?.pos)core.tick(...local(u,v),G.player.pos.y-origin.y-base)
    },plans,splitContact:(n,wall)=>n===edge||!!art.trimRun?.(n,wall),
    blockedAt(u,v){
      const [x,z]=local(u,v)
      if(core&&z<=-D)return core.block(x,z,(G.player?.pos?.y??origin.y+base)-origin.y-base)
      if(z>.05||z< -D||x< -left||x>right)return false
      update()
      return Math.abs(x)>W||walls.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)||
        Math.abs(z)<.05&&leaves.some(l=>Math.abs(x-l.shape[0])<=.75)
    },
    walkAt(u,v){
      const [x,z]=local(u,v)
      if(core&&z<=-D)return core.walk(x,z,(G.player?.pos?.y??origin.y+base)-origin.y-base)
      if(Math.abs(x)<=W&&z<=0&&z>=-D)return base
      if(ground&&Math.abs(x)<=1.5&&z>0&&z<=2.4)return apron(x,z)
    },
    mapAt(u,v,y){
      const [x,z]=local(u,v)
      if(core&&z<=-D)return core.map(x,z,y+ground(ox,oz)-base)
      if(base==null||Math.abs(x)>W||z>=0||z< -D)return
      const feet=y+ground(ox,oz)-base
      if(feet<-.45||feet>4.8)return
      return {building:id,name:h.name,liftStops:core?.stops,id:'G',room:lobby,x,z,plans:core?.plans??plans,planAngle:-yaw,obstacles:core?.groundHits??obstacles,outline:true,
        partial:true,estimated:true,trainingEligible:false}
    },
    interior(b,{ground:sample,offset,store,solid,parent,T}){
      let before={base,origin,ground,last,open,liveParent,
        leaves:leaves.map(l=>[l.mesh,l.hit,l.shape[0]])}
      let committed=false
      function publish(){
        parent.removeEventListener('added',publish)
        committed=true;liveParent=parent;before=null
      }
      parent.addEventListener('removed',function unmount(){
        parent.removeEventListener('removed',unmount)
        parent.removeEventListener('added',publish)
        if(!committed&&liveParent&&liveParent===before.liveParent){
          base=before.base;origin=before.origin;ground=before.ground
          last=before.last;open=before.open
          leaves.forEach((l,i)=>{
            const [mesh,hit,x]=before.leaves[i]
            l.mesh=mesh;l.hit=hit;l.shape[0]=x
          })
        }else if(liveParent===parent)liveParent=null
      })
      if(parent.parent)publish()
      else parent.addEventListener('added',publish)
      ground=sample;base=sample(ox,oz)+.08
      const prior=b.doors.find(d=>d.id===door.id)
      if(prior)prior.y=base
      else b.doors.push({...door,y:base})
      if(!store)return
      origin=offset
      const Y=base+offset.y
      if(linked)fit({T,parent,solid,store,offset,Y})
      const room={get inside(){
        const p=G.player?.pos
        if(!p)return false
        const [a,b]=local(p.x-offset.x,p.z-offset.z)
        return Math.abs(a)<W&&b<0&&b>-D&&Math.abs(p.y-Y)<1.1
      }}
      for(const x of seats){
        const [a,b]=world(x,zSeat)
        addBench(parent,new T.Matrix4().makeRotationY(yaw)
          .scale(new T.Vector3(1.98/2.78,.45/.52,1)).setPosition(a,base,b),offset,room)
      }
      const [wx,wz]=world((right-left)/2,0)
      const top=b.base+b.height
      if(top>base+4.8)store.add(solid(wx+offset.x,wz+offset.z,(left+right)/2,.07,yaw,Y+4.8,offset.y+top,'smooth',{noGrip:true}))
      for(const p of pieces)if(p.hit){
        const [x,z]=world(p.x,p.z)
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.d/2,yaw,Y+p.y,Y+p.y+p.H,p.hit,{noGrip:true}))
      }
      for(const leaf of leaves){
        const [x,z]=world(leaf.shape[0],0)
        leaf.mesh=null
        leaf.hit=store.add(solid(x+offset.x,z+offset.z,.75,.05,yaw,Y,Y+3.23,'smooth',{noGrip:true,sweepRadius:3}))
      }
      update()
    },
    drawElevation(b,kit){
      if(kit.i!==edge)return draw(b,kit)
      const {T,parent,box}=kit,Y=base??b.base
      // Trim the podium bays at the lobby head, retaining every upper floor.
      draw(b,{...kit,sill:Y,box:(x,y,z,w,h,...args)=>{
        const low=Math.max(Y+4.8,y-h/2),high=y+h/2
        if(high>low)box(x,(low+high)/2,z,w,high-low,...args)
      }})
      for(const p of pieces)if(p.color){
        const [x,z]=world(p.x,p.z)
        box(x,Y+p.y+p.H/2,z,p.w,p.H,p.d,yaw,p.color,
          p.hit&&Math.min(p.w,p.H,p.d)<.2&&Math.max(p.w,p.H)>1.5?'windowFrame':undefined)
      }
      const root=new T.Group()
      root.position.set(ox,Y,oz);root.rotation.y=yaw;parent.add(root)
      glaze(T,root,panes,.22)
      if(ground){
        const pt=(x,z)=>{const [a,b]=world(x,z);return [a,apron(x,z),b]}
        for(let i=0;i<6;i++)for(let j=0;j<4;j++){
          const x=i*.5-1.5,z=j*.6
          kit.quad(pt(x,z),pt(x,z+.6),pt(x+.5,z+.6),pt(x+.5,z),(i+j)%3?'#bfb8aa':'#c6c0b6')
        }
      }
      const release=ground&&bindVisitSlab(ground,parent,[ox,oz,c,s],[[-W,W,0,D]])
      const rain=G.sys.rainCovers??=new Map()
      rain.set(root,[{x:0,z:-D/2,w:2*W,t:D,bottom:-.2,top:4.9}])
      const geo=new T.BoxGeometry(),metal=new T.MeshStandardMaterial({color:0x9eafb4})
      const glass=new T.MeshStandardMaterial({color:0x8cafbd,transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide})
      const glow=new T.MeshBasicMaterial({color:0xffedd3})
      function mesh(g,m,x,y,z,w,H,d){
        const obj=new T.Mesh(geo,m)
        obj.scale.set(w,H,d);obj.position.set(x,y,z);g.add(obj);return obj
      }
      for(const leaf of leaves){
        const group=leaf.mesh=new T.Group()
        root.add(group)
        const pane=mesh(group,glass,0,1.615,0,1.42,3.07,.04)
        pane.userData.glazing={kind:'clear',collision:'moving',transmission:.78}
        pane.onBeforeRender=update
        for(const k of [-1,1]){
          mesh(group,metal,k*.73,1.615,0,.04,3.23,.1)
          mesh(group,metal,0,1.615+k*1.575,0,1.42,.08,.1)
        }
      }
      update()
      for(let i=-W+1;i<W;i+=2)mesh(root,glow,i+.25,4.755,-D/2,.14,.09,D-.9)
      const lamp=new T.PointLight(0xffebcb,58,15,1.65)
      lamp.position.set(0,3.75,-D*.55);root.add(lamp)
      parent.addEventListener('removed',function remove(){
        parent.removeEventListener('removed',remove)
        rain.delete(root);release?.();geo.dispose();metal.dispose();glass.dispose();glow.dispose()
      })
      return true
    }
  })
}
