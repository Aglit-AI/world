// Q6830388 · Michael Fowler Centre, 111 Wakefield Street · visit study 2026-12-28
// https://www.openstreetmap.org/way/190555300 · OpenFreeMap 20261220_080001_pt
// Hidden parent has the projecting entrance. Mount on the five-vertex south wing.
// https://www.wellingtonnz.com/venues-wellington/our-venues/michael-fowler-centre
// Yellow earthquake-prone notice, venue reports continued occupancy. Event mode
// after ticket checks. No auditorium, promenade, lift, WC or backstage access.
// 2018 venue sheet p2, Renouf 1+2 in open configuration. No surveyed stair plan.
// https://wellingtonnz.bynder.com/m/507b4970f2a6bcc1/original/Michael-Fowler-Centre-fact-sheet.pdf
// 2024 access guide pp2–3 confirms paired sliders, office, twin stairs and bar.
// https://www.songquest.nz/media/documents/LSQ_Grand_Final_Access_Guide_FINAL.pdf
// Interior parquet, banners and concrete piers / exterior glazing and bronze:
// https://wellingtonnz.bynder.com/transform/e139ca6d-8e6f-45be-8e0d-1c0c6439d89f/Orchestra-Wellington-Michael-Fowler-Centre-2024-62
// https://wam.studio/strapi/uploads/f_webp%2Cw_500%2Ch_500%2Cq_80/24_04_28_Wellington_101_71efe118fc.jpg
// https://cdn.shopify.com/s/files/1/0703/1671/products/MFC_site_map-01-01_1024x1024.png?v=1505270824
// High confidence in wing, street and route. Estimated track centres and widths,
// front desk, lift enclosure, flights, void, level heights and movable furniture.
// Original textile patterns, not facsimiles of Gordon Crook's banners.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='Q6830388',name='Michael Fowler Centre',angle=-Math.atan2(9,22)
const c=Math.cos(angle),s=Math.sin(angle),sides=[-1,1]
const stone='#c3b9ae',bronze='#473933',oak='#995533',brass='#c89b52',ash='#dfd6c6'
const H=4.8,top=11.6,front=8.25,end=18.45,mid=(front+end)/2
const span=2.8,track=-.14,axes=[-4.6,4.6],width=3.6
const apron=(x,z)=>z>=0&&z<=2&&axes.some(a=>Math.abs(x-a)<=span/2)

export function apply(data,frame,key,i,j){
  if(i!==16146||j!==10258)return
  const [X,Z]=frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+3009/4096)/16384)))*180/Math.PI,
    (i+1353/4096)/16384*360-180)
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  let host
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.rim?.[0]||Math.hypot(b.x-X,b.z-Z)>110)continue
    const r=b.rim[0].map(p=>local(...p))
    const has=(x,z)=>r.some(([a,t])=>Math.hypot(a-x,t-z)<.95)
    if(has(10.66,0)&&has(-10.66,0))return // a restored parent needs its own wall treatment
    if(!has(-22.9,-8.57)||!has(22.94,-7.93)||!has(-22.95,-26.48)||!has(22.71,-26.26))continue
    if(host||b.campusArt||b.authored||b.model||b.protected||b.profile||b.residence||b.lift||b.tiered)return
    host=b
  }
  if(!host)return
  const art=visitor(world,local)
  Object.assign(host,handmade,{name,campusArt:art,anchor:art.door,shape:'flat',
    pitched:false,unknown:false,height:15,levels:2,colour:stone,tile:bronze})
  if(data.mask){
    const old=data.mask.paving
    data.mask.paving=(x,z)=>apron(...local(x,z))||old?.(x,z)
  }
}

function visitor(world,local){
  const [X,Z]=world(0,0)
  const doors=axes.map((a,i)=>{
    const [x,z]=world(a,0)
    return {x,z,length:span,width:span,normal:angle,primary:i===1,thresholdDepth:.24}
  })
  const door=doors[1]
  const plans=[0,H].map((y,i)=>({building:id,id:i?'1':'G',floorLabel:i?'1':'G',y,
    revision:2,partial:true,estimated:true,trainingEligible:false,mapOrigin:'generated-collision',
    rooms:[],features:[],doors:[],footprints:[],furniture:[]}))
  const [g,u]=plans
  const pieces=[],panes=[],blocks=[],decks=[],seats=[],lights=[],leaves=[],obstacles=[]
  function room(f,key,title,x,a,w,b,kind='hall'){
    f.rooms.push({id:key,name:title,x,z:-b,w,d:b-a,kind,estimated:true})
  }
  room(g,'entry','Entrance foyer',-10.66,0,21.32,front)
  room(u,'renouf','Renouf Foyer',-22.8,front,45.6,26.3)
  function ink(f,x,d,w,t){
    const l=x-w/2,r=x+w/2,a=-d-t/2,b=-d+t/2
    f.footprints.push({kind:'partition',points:[[l,a],[r,a],[r,b],[l,b]]})
  }
  // Void between flights. Each bottom half belongs to G, with the switch
  // on the level half landing. Upper side galleries continue to the glass.
  ink(u,0,(front+mid)/2,12.8,mid-front)
  ink(u,0,(mid+end)/2,5.6,end-mid)
  function box(x,d,y,w,h,t,color,block=false){
    const p={x,z:-d,y,w,h,t,color}
    if(color)(color==='glass'?panes:pieces).push(p)
    if(block){p.block=true;blocks.push(p)}
    return p
  }
  function deck(x,a,b,w,y,color,h=.24){
    decks.push(box(x,(a+b)/2,y-h/2,w,h,b-a,color))
  }
  deck(0,0,front,21.32,0,'#aea699')
  deck(0,0,front,21.32,H+.24,stone)
  deck(0,end,26.3,45.6,H,oak)
  // Retain the mapped 15 m mass above the lined ceiling.
  deck(0,front,26.3,45.6,15,bronze,15-top)
  for(let j=0;j<8;j++)box(0,front-.04,top+.2+j*.42,45.6,.13,.16,stone)
  deck(0,front,26.3,45.6,0,stone)
  box(0,26.3,top/2,45.6,top,.22,stone,true)
  box(0,front,H/2,5.6,H,.2,stone,true)
  box(0,end,H/2,12.8,H,.18,stone,true)
  // A closed through-lift faces the ticket counter. Separate trim from solid core.
  box(0,1.06,H/2,3,H,2.1,stone,true)
  box(0,2.13,1.35,2.1,2.7,.06,bronze)
  box(0,2.17,1.35,.04,2.7,.02,brass)
  function counter(f,x,d,w){
    box(x,d,f.y+.51,w,1.02,.88,oak,true)
    box(x,d,f.y+1.04,w+.1,.08,.98,bronze)
    for(let k=-w/2+.1;k<w/2;k+=.18)box(x+k,d-.45,f.y+.52,.035,.94,.025,brass)
    for(const k of sides)box(x+k*w*.27,d,f.y+1.23,.4,.3,.16,bronze)
    f.furniture.push([x,-d,w,.88])
  }
  counter(g,0,7.25,4.3)
  counter(u,0,24.55,8)
  g.features.push({id:'tickets',kind:'counter',name:'Box office',x:0,z:-6.35})
  u.features.push({id:'bar',kind:'counter',name:'Bar',x:0,z:-23.65})
  const run=.3,n=14,landing=front+n*run,resume=end-n*run
  function rise(d){
    if(d<front)return 0
    if(d>=end)return H
    if(d>=landing&&d<resume)return H/2
    const start=d<landing?front:resume
    return (d<landing?0:H/2)+Math.min(n,1+Math.floor((d-start)/run))*H/(2*n)
  }
  const flight=x=>Math.abs(Math.abs(x)-4.6)<=width/2+.001
  const stair=(x,d)=>flight(x)&&d>=front&&d<end
  function level(x,d){
    if(d<front)return Math.abs(x)<=10.66&&d>=0?0:null
    if(d>26.3||Math.abs(x)>22.8)return null
    if(d>=end||Math.abs(x)>=6.4)return H
    return flight(x)?rise(d):null
  }
  function glazing(x,d,w,h,t,y){
    box(x,d,y,w,h,t,'glass',true)
  }
  // Orchestra Wellington describes pre-concert talks here. Use the open
  // first-floor plan, not an additional room or another entrance.
  // https://orchestrawellington.co.nz/what-to-expect/ (checked 2026-12-28)
  // The portable lectern and three movable seating rows are an inferred
  // event layout. Row pitch 2.1 m leaves 1.52 m clear between seat edges.
  function bench(f,x,d,talk=false){
    const width=2.78,depth=.58,h=.51
    seats.push({x,d,f,width,depth,h})
    box(x,d,f.y+h/2,width,h,depth,null,true)
    for(let j=-2;j<=2;j++)box(x,d+j*.114,f.y+h-.05,width,.1,.106,oak)
    for(const sign of sides)box(x+sign,d,f.y+.205,.13,.41,.5,bronze)
    if(talk){
      box(x,d+.245,f.y+.72,width,.42,.08,'#75342f',true)
      box(x,d+.245,f.y+.955,width,.05,.08,oak)
    }
    f.furniture.push([x,-d,width,depth])
  }
  for(const d of [13,15.1,17.2])bench(u,-14,d,true)
  box(-14,10.2,H+.035,.8,.07,.6,bronze)
  box(-14,10.2,H+.56,.61,.98,.43,oak)
  box(-14,10.2,H+1.09,.8,.08,.6,bronze)
  box(-14,10.2,H+.565,.8,1.13,.6,null,true)
  box(-14,10.2,H+1.14,.42,.02,.3,ash)
  box(-14.31,10.2,H+1.27,.024,.28,.024,bronze)
  box(-14.31,10.2,H+1.41,.055,.055,.14,bronze)
  u.furniture.push([-14,-10.2,.8,.6])
  u.features.push({kind:'activity',id:'talk',name:'Pre-concert talk',x:-14,z:-11.5,to:[]})
  for(const k of sides){
    const a=k*4.6,key='flight-'+(k<0?'west':'east')
    g.features.push({kind:'exit',publicEntry:true,outdoors:true,id:key+'-door',
      name:'Wakefield Street',x:a,z:track,to:[]})
    g.doors.push([a,track,span,0])
    room(g,key,'',a-width/2,front,width,mid,'stairs')
    for(const f of plans)f.features.push({kind:'stairs',id:key,connectionId:id+'-'+key,
      name:k<0?'West stairs':'East stairs',to:[f===g?'1':'G'],x:a,z:f===g?-front:-end})
    for(const sign of sides)leaves.push({a,k:sign,open:0})
    glazing(k*1.6,0,3.2,H,.07,H/2)
    glazing(k*8.33,0,4.66,H,.07,H/2)
    glazing(a,0,span,H-2.9,.07,(H+2.9)/2)
    glazing(k*10.66,front/2,.08,H,front,H/2)
    for(const x of [3.16,6.04,8.4,10.6])box(k*x,0,H/2,.09,H,.17,bronze,true)
    for(let j=1;j<4;j++)box(k*10.66,front*j/4,H/2,.16,H,.09,bronze,true)
    box(a,0,2.99,3.04,.18,.24,bronze)
    box(k*8.53,front,H/2,4.26,H,.18,stone,true)
    box(k*16.73,front,H/2,12.14,H,.2,stone,true)
    box(k*22.8,17.275,H/2,.2,H,18.05,stone,true)
    deck(k*14.6,front,end,16.4,H,oak)
    glazing(k*22.8,17.275,.1,top-H,18.05,(top+H)/2)
    for(let j=0;j<=9;j++)box(k*22.8,front+j*2,(H+top)/2,.21,top-H,.12,bronze,true)
    // Solid cheeks below, guard above each stepped edge, open at both ends.
    for(const sign of sides){
      const x=a+sign*1.8
      box(x,(front+end)/2,2.95,.15,5.9,end-front,sign===k?'glass':stone,true)
      box(x,(front+end)/2,5.94,.18,.08,end-front,oak)
      for(const start of [front,resume])for(let j=0;j<n;j++){
        const d=start+(j+.5)*run
        box(x-sign*.11,d,rise(d)+.94,.09,.085,run,brass)
      }
      box(x-sign*.11,mid,H/2+.94,.09,.085,resume-landing,brass)
    }
    for(const start of [front,resume])for(let j=0;j<n;j++){
      const d=start+(j+.5)*run,y=rise(d)
      deck(a,d-run/2,d+run/2,width,y,'#775044',.19)
      box(a,d-run/2+.022,y+.002,width,.004,.044,brass)
    }
    deck(a,landing,resume,width,H/2,oak)
    bench(g,k*8.32,7.46)
    bench(u,k*15,25.4)
    if(k>0)bench(u,16,15.1)
    for(const x of [9,19]){
      box(k*x,18.9,(H+top)/2,.85,top-H,.85,stone,true)
      for(const d of [11.3,22]){
        box(k*x,d,H+.5,.23,1,.23,bronze)
        box(k*x,d,H+1,.97,.085,.97,ash)
        box(k*x,d,H+.55,.97,1.1,.97,null,true)
        u.furniture.push([k*x,-d,.97,.97])
      }
    }
  }
  box(0,end, H+.54,5.6,1.08,.14,'glass',true)
  box(0,end,H+1.1,5.6,.09,.18,oak)
  glazing(0,front,45.6,top-H,.1,(H+top)/2)
  for(let j=-10;j<=10;j++)box(2.24*j,front,(top+H)/2,.12,top-H,.24,bronze,true)
  box(0,front,9.55,45.6,.12,.24,bronze)
  box(0,0,4.27,21.32,.78,.29,bronze)
  for(let j=-17;j<=17;j++)box(j*.6,4.12,H-.06,.09,.12,8.2,oak)
  for(let j=-45;j<=45;j++)box(j*.5,17.275,top-.09,.14,.18,18,oak)
  // Alternating grain parquet panels on the occupied deck, clear of the well.
  for(let i=-19;i<19;i++)for(let j=0;j<15;j++){
    const x=(i+.5)*1.2,d=25.7-j*1.2
    if(d<19&&Math.abs(x)<7.2)continue
    const even=(i+j)%2===0
    box(x,d,H+.002,even?1.18:1.19,.004,even?1.19:1.18,even?'#ad663e':'#a45e38')
  }
  const dyes=['#963e33','#204e65','#d19a39','#623448']
  for(let i=0;i<10;i++){
    const x=(i-4.5)*4.2
    box(x,19.9,9.61,1.48,3.62,.04,ash)
    for(let j=0;j<6;j++)box(x+(j%2?1:-1)*.22,19.87,8.25+j*.53,.81,.4,.025,dyes[(i+j)%4])
  }
  for(const [d,y] of [[2.8,4.6],[6.3,4.6],[11,11.3],[17,11.3],[23,11.3]]){
    const n=y<H?2:5
    for(let i=-n;i<=n;i++){
      box(i*4,d,y,.36,.07,.36,LANTERN)
      lights.push([i*4,y,-d])
    }
  }
  for(const p of blocks){
    const low=p.y-p.h/2,high=p.y+p.h/2
    obstacles.push([p.x,low,p.z,p.w,p.h,p.t])
    for(const f of plans)if(low<f.y+1.85&&high>f.y+.13&&p.h>1.5){
      for(const r of f.rooms){
        const l=Math.max(p.x-p.w/2,r.x),m=Math.min(p.x+p.w/2,r.x+r.w)
        const a=Math.max(p.z-p.t/2,r.z),b=Math.min(p.z+p.t/2,r.z+r.d)
        if(m>l&&b>a)ink(f,(l+m)/2,-(a+b)/2,m-l,b-a)
      }
    }
  }
  const slider=(leaf,v=leaf.open)=>leaf.a+leaf.k*(span/4+v*span/2)
  const opened=obstacles.concat(leaves.map(l=>[slider(l,1),0,track,span/2,2.88,.086]))
  for(const l of leaves)obstacles.push(l.bounds=[slider(l),0,track,span/2,2.88,.086])
  const reviewObstacles=()=>leaves.every(l=>l.hit&&l.mesh?.parent)?opened:obstacles
  let floor,terrain,origin,last=0
  function sync(){
    for(const leaf of leaves){
      const x=slider(leaf)
      leaf.bounds[0]=x
      if(leaf.mesh)leaf.mesh.position.x=x
      if(leaf.hit){
        const [a,b]=world(x,track)
        leaf.hit.x=origin.x+a;leaf.hit.z=origin.z+b
      }
    }
  }
  function update(initial=false){
    const p=G.player?.pos
    if(!origin||!p||floor==null)return
    const now=performance.now(),dt=initial===true?1:Math.min(.1,(now-last)/1000)
    if(dt<.004)return
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    for(const l of leaves){
      const target=Math.abs(x-l.a)<2.6&&Math.abs(z-track)<4&&Math.abs(p.y-origin.y-floor)<3?1:0
      l.open+=Math.max(-dt*3,Math.min(dt*3,target-l.open))
    }
    sync()
  }
  const sill=ground=>Math.max(...axes.map(a=>ground(...world(a,0))))+.055
  function grade(x,z,ground=terrain,base=floor){
    const a=x<0?-4.6:4.6
    const blend=Math.max(0,Math.min(1,(x-a)/span+.5))
    const l=ground(...world(a-span/2,2)),r=ground(...world(a+span/2,2))
    const t=Math.max(0,Math.min(4,2*z)),j=Math.min(3,Math.floor(t))
    // Same diagonal as the quad from near left to far right.
    return base+(l+.017-base)*t/4+(r-l)*(j*blend+Math.min(blend,t-j))/4
  }
  return {id,door,entryId:id+'-main',edgeHall:true,approach:4,pitch:-.06,
    wall(){},roof(){return null},splitContact:()=>true,tickEntry:update,
    components:[{id:'main-glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'light-'+i,glass:false,lightSource:true,light:{kind:'panel',position,
        floorId:position[1]<H?'G':'1',color:'#ffe2bc',control:'always',groupId:id}}))],
    blockedAt(px,pz){
      const [x,z]=local(px,pz),y=level(x,-z)
      if(y==null&&!apron(x,z))return -z>=front&&-z<=26.3&&Math.abs(x)<=22.8
      update()
      return blocks.some(p=>p.y+p.h/2>(y??0)+.13&&p.y-p.h/2<(y??0)+1.85&&
        Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.t/2)||
        Math.abs(z-track)<.043&&leaves.some(l=>Math.abs(x-slider(l))<span/4)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz),y=level(x,-z)
      if(apron(x,z)){update();return grade(x,z)}
      if(y!=null){update();return floor+y}
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),h=level(x,-z)
      if(h==null||z>=track||Math.abs(y+terrain(door.x,door.z)-floor-h)>1.65)return
      const on=stair(x,-z),f=(on?-z<mid:h===0)?g:u
      return {name,building:id,plans,obstacles,reviewObstacles,outline:true,id:f.id,x,z,planAngle:-angle,
        room:on?(x<0?'West stairs':'East stairs'):f.rooms[0].name}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground;origin=offset
      floor=sill(ground)
      for(const d of doors)b.doors.push({...d,y:floor})
      if(!store)return
      const base=floor
      for(const a of axes){
        const [x,z]=world(a,1)
        const edges=[base,...sides.map(k=>grade(a+k*span/2,2,ground,base))]
        store.add(solid(offset.x+x,offset.z+z,span/2,1,angle,offset.y+Math.min(...edges)-.18,
          offset.y+Math.max(...edges),'floor',{noGrip:true,
          sampleTop(px,pz){return offset.y+grade(...local(px-offset.x,pz-offset.z),ground,base)}}))
      }
      for(const p of [...blocks,...decks]){
        const [x,z]=world(p.x,p.z),y=offset.y+floor+p.y
        store.add(solid(offset.x+x,offset.z+z,p.w/2,p.t/2,angle,y-p.h/2,y+p.h/2,
          !p.block?'roof':'smooth',{noGrip:true}))
      }
      for(const leaf of leaves){
        const [x,z]=world(slider(leaf),track)
        leaf.hit=store.add(solid(offset.x+x,offset.z+z,span/4,.043,angle,offset.y+floor,
          offset.y+floor+2.88,'smooth',{noGrip:true,sweepRadius:4}))
      }
      update(true)
      sync()
    },
    drawElevation(b,{i,box,quad,T,parent,signs,ground=terrain}){
      if(i!==0)return true
      const base=ground?sill(ground):b.base
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,base+p.y,z,p.w,p.h,p.t,angle,p.color)
      }
      if(ground){
        function pt(x,t){
          const [a,b]=world(x,t)
          return [a,grade(x,t,ground,base),b]
        }
        for(const a of axes)for(let j=0;j<4;j++){
          const l=a-span/2,r=a+span/2,t=j*.5
          quad(pt(l,t),pt(l,t+.5),pt(r,t+.5),pt(r,t),j===1?brass:stone)
        }
      }
      for(const [text,d,y,w] of [[name,-.15,4.27,11],['Box office',8.13,2.4,4],['Renouf Foyer',26.17,7.3,6]]){
        const [a,c]=world(0,-d)
        signs.push({name:text,engraved:true,theme:{tint:d<0?bronze:stone},plaque:base+y,
          projection:.055,letterHeight:.32,front:{a,c,nx:s,nz:Math.cos(angle),l:w}})
      }
      const root=new T.Group()
      root.position.set(X,base,Z);root.rotation.y=angle
      parent.add(root)
      const unit=new T.BoxGeometry(),glass=new T.MeshPhongMaterial({color:0x84b9bd,
        opacity:.25,transparent:true,side:T.DoubleSide,depthWrite:false,shininess:65})
      const fixed=new T.InstancedMesh(unit,glass,panes.length)
      panes.forEach((p,k)=>fixed.setMatrixAt(k,new T.Matrix4().makeScale(p.w,p.h,p.t).setPosition(p.x,p.y,p.z)))
      fixed.userData={componentId:id+'/main-glass',glass:true,lightSource:false}
      fixed.onBeforeRender=update
      root.add(fixed)
      const steel=new T.MeshStandardMaterial({color:ash,roughness:.37,metalness:.42})
      for(const leaf of leaves){
        const group=leaf.mesh=new T.Group()
        group.position.z=track
        root.add(group)
        function part(x,y,w,h,d,mat){
          const mesh=new T.Mesh(unit,mat)
          mesh.scale.set(w,h,d);mesh.position.set(x,y,0)
          mesh.userData={glass:mat===glass,lightSource:false}
          group.add(mesh)
        }
        part(0,1.44,span/2-.045,2.82,.038,glass)
        for(const k of sides){
          part(k*(span/4-.024),1.44,.048,2.88,.085,steel)
          part(0,1.44+k*1.4,span/2,.08,.085,steel)
        }
        part(0,1.06,span/2,.055,.048,steel)
      }
      sync()
      for(const {x,d,f,h,width,depth} of seats){
        const [a,c]=world(x,-d)
        const chair=new T.Matrix4().makeRotationY(angle)
        chair.scale(new T.Vector3(1,h/.52,1))
        chair.setPosition(a,base+f.y,c)
        addBench(parent,chair,origin,{get inside(){
          const p=G.player?.pos
          if(!origin||!p||Math.abs(p.y-origin.y-base-f.y)>.55)return false
          const [u,v]=local(p.x-origin.x,p.z-origin.z)
          // Keep the occupied centreline eligible when this bench streams back in.
          return level(u,-v)===f.y&&!stair(u,-v)&&Math.abs(u-x)<=width/2+.12&&
            (Math.abs(d+v)<=.01||(d+v>=depth/2&&d+v<1.48))
        }})
      }
      for(const [x,y,z] of [lights[2],lights[11],lights[23],lights[28],lights[37]]){
        const lamp=new T.PointLight(0xffe2bc,32,12,2)
        lamp.position.set(x,y-.16,z)
        lamp.userData.lightSource=true
        root.add(lamp)
      }
      const release=bindVisitSlab(ground,parent,[X,Z,c,s],[[-10.66,10.66,0,front],[-22.8,22.8,front,26.3]])
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,[{x:0,z:-front/2,w:21.32,t:front,bottom:-.24,top:H+.24},
        {x:0,z:-17.275,w:45.6,t:18.05,bottom:-.24,top:15}])
      parent.addEventListener('removed',function dispose(){
        parent.removeEventListener('removed',dispose)
        for(const l of leaves)if(l.mesh?.parent===root)l.mesh=null
        release?.()
        covers.delete(root)
        fixed.dispose();unit.dispose();glass.dispose();steel.dispose()
      })
      return true
    }
  }
}
