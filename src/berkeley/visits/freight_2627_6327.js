// map-ref: freight-43155311-addison
// Q142 v10 owns the entire frontage and its .59 entrance anchor. OSM way
// 43155311, 2020 Addison St, south side despite streetPilot's "north" comment.
// https://wonglogan.com/the-freight-salvage-music-preservation-center
// https://www.livedesignonline.com/excellence-awards/freight-salvage
// 2009 conversion, 20 ft retained shop depth, trusses and reclaimed timber.
// Venue's published photo descriptions (PDF images unavailable here):
// https://thefreight.org/app/uploads/2023/03/FINAL-Impact-Report-2019-2021.pdf#page=5
// https://thefreight.org/app/uploads/2026/09/Freight_ImpactReport25_FINAL.pdf#page=3
// https://thefreight.org/about/rentals/
// https://thefreight.org/resources/
// https://olli.berkeley.edu/sites/default/files/files/docs/freight_seatingchart_hearingloop.pdf
// Published seating plan covers the hall only. Adjacent lobby and bar documented,
// counter offsets, seating, operable glass, graphic panels, heights and grade
// inferred. Auditorium, offices, teaching rooms and service areas excluded.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../benches.js'
import {bindVisitSlab} from '../terrain.js'
import {LANTERN} from '../../anime/look/palette.js'
const id='freight-43155311',name='Freight & Salvage'
const source='https://thefreight.org/about/rentals/'
const W=9,D=6.096,H=4.1,A=4
const oak='#a96037',fir='#c78951',coal='#352f2b',brick='#944731',cream='#ffe6ba'
function inside(x,z,ring){
  let yes=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[u,v]=ring[j]
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes
  }
  return yes
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const matches=[]
  for(const cell of data.cells.values())for(const b of cell.houses)
    if(b.campusArt?.site?.way===43155311)matches.push({cell,b})
  if(matches.length!==1)return
  const [{cell,b}]=matches
  const art=b.campusArt,{site,faces,streetEdges}=art
  if(b.part||b.hidden||b.model||b.authored||b.protected||b.profile||art.interior||art.drawElevation||!b.anchor)return
  const front=[...faces].find(([,p])=>p?.face===0)?.[0],span=faces.get(front)
  if(!span||span.face!==0||b.segments?.[front]>1)return
  const {a,c:end}=span,l=Math.hypot(end[0]-a[0],end[1]-a[1]),at=site.door*l
  if(l<29||l>33)return
  // Local +X west. Positive Z faces Addison. Never use the longest edge
  // recomputed by district.js after the original streetPilot fit.
  const c=(a[0]-end[0])/l,s=(end[1]-a[1])/l,angle=Math.atan2(s,c)
  const {x:X,z:Z}=b.anchor
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const rings=b.rim.map(r=>r.map(p=>local(...p)))
  const holes=rings.slice(1)
  const within=(x,z)=>inside(x,z,rings[0])&&!holes.some(r=>inside(x,z,r))
  for(const x of [-W,0,W])for(const z of [-.35,-D])if(!within(x,z))return
  const door={...b.anchor,id:id+'-addison',primary:true,normal:angle,length:1.7,thresholdDepth:A}
  const room={id:'lobby',name:'Lobby',kind:'hall',x:-W,z:-D,w:2*W,d:D}
  const features=[{kind:'exit',publicEntry:true,outdoors:true,name:'Addison Street',x:0,z:0,to:[]},
    {kind:'service',name:'Café / bar',x:-5,z:-3.6,to:[]},
    {kind:'service',name:'Box office',x:4.8,z:-3.6,to:[]}]
  const fixed=[],footprints=[],parts=[],blocks=[]
  // Read Q142's own split displays in facade coordinates. Only a full
  // light backed by this lobby can see through to the opposite side.
  const lights=[]
  site.paint({l,H:site.height,door:at,face:0,site,block(x,h,d,w,height){
    if(d===.15&&h===1.66&&height===2.38&&Math.abs(at-x)+w/2<W-.12)
      lights.push({a:x-w/2,b:x+w/2,x:at-x,w,h,height})
  }})
  lights.sort((a,b)=>a.a-b.a)
  const glazingLines=lights.map(p=>[p.x-p.w/2,0,p.x+p.w/2,0])
  const plans=[{id:'1',building:id,floorLabel:'1',y:0,estimated:true,partial:true,revision:3,source,
    rooms:[room],features,doors:[[0,0,1.7,0]],glazingLines,footprints,obstacles:fixed,furniture:[]}]
  function add(x,z,y,w,t,h,color,hit=false){
    const p={x,z,y,w,t,h,color}
    parts.push(p)
    if(hit)contactBox(x,z,y,w,t,h)
  }
  function contactBox(x,z,y,w,t,h){
    blocks.push({x,z,y,w,t,h})
    if(y-h/2>2.6||y+h/2<=.01)return
    const left=Math.max(-W,x-w/2),right=Math.min(W,x+w/2),near=Math.min(0,z+t/2),far=Math.max(-D,z-t/2)
    if(left>=right||near<=far)return
    fixed.push([(left+right)/2,y-h/2,(near+far)/2,right-left,h,near-far])
    footprints.push({kind:h>2?'partition':'furniture',points:[[left,far],[right,far],[right,near],[left,near]]})
  }
  add(0,-D/2,-.15,W*2,D,.3,'#b4987a',true)
  add(0,-D/2,H+.1,W*2,D,.2,oak,true)
  add(0,-D,H/2,W*2,.18,H,brick,true)
  const signs=[-1,1]
  for(const k of signs){
    add(k*W,-D/2,H/2,.18,D,H,brick,true)
    const edge=k<0?l-at:at
    // Non-grippable wall contact includes the fixed glass plane.
    add(k*(edge+.85)/2,0,H/2,edge-.85,.35,H,coal,true)
    add(k*.894,.13,1.35,.088,.31,2.7,site.trim)
  }
  add(0,0,(H+2.7)/2,1.7,.26,H-2.7,coal,true)
  add(0,.16,2.76,1.88,.32,.12,site.trim)
  for(let n=0;n<36;n++)add(-8.75+n*.5,-D/2,.002,.012,D,.004,'#876349')
  for(const x of [-8,-4,0,4,8]){
    add(x,-D/2,3.94,.22,D,.32,coal)
    add(x,-D/2,3.82,.26,D,.11,fir)
  }
  const lamps=[]
  for(const z of [-1.65,-4.47]){
    add(0,z,3.67,18,.19,.21,oak)
    for(const x of [-6,-2,2,6]){
      add(x,z,3.34,.025,.025,.59,coal)
      add(x,z,3,.44,.44,.22,'#994728')
      add(x,z,2.88,.39,.39,.045,LANTERN)
      lamps.push([x,2.81,z])
    }
  }
  // The upper bottle row reaches 2.215 m. Keep the entire cafe panel clear.
  const cafeY=2.72
  for(const [x,w] of [[-5.12,6.26],[4.86,4.66]]){
    add(x,-5.31,.52,w,1.38,1.04,oak,true)
    add(x,-5.31,1.08,w+.12,1.51,.085,coal,true)
    for(let n=.12;n<w;n+=.18)add(x-w/2+n,-4.59,.54,.09,.07,.96,fir)
    add(x,-5.05,1.32,.07,.11,.4,coal)
    add(x,-5.05,1.54,.51,.09,.32,coal)
    add(x,-5.97,x<0?cafeY:2.28,w,.09,.73,coal)
  }
  for(const y of [1.45,1.89]){
    add(-6.86,-5.82,y,2.74,.32,.055,fir)
    for(let n=0;n<12;n++){
      const x=-8.05+n*.21,col=['#486553','#984c29','#c79847'][n%3]
      add(x,-5.76,y+.14,.108,.11,.22,col)
      add(x,-5.76,y+.28,.055,.06,.09,col)
      add(x,-5.696,y+.15,.108,.014,.085,cream)
    }
  }
  for(const x of [-3.9,-3.56,-3.22]){
    add(x,-4.96,1.34,.05,.06,.44,'#b6aba3')
    add(x,-4.86,1.53,.06,.24,.074,'#b6aba3')
  }
  const seats=[[-6.82,-.77],[6.82,-.77]]
  for(const [x,z] of seats){
    add(x,z,.225,2.66,.66,.45,oak,true)
    add(x,z,.464,2.7,.68,.05,fir)
    for(let n=-5;n<=5;n++)add(x+.23*n,z,.493,.014,.62,.009,coal)
  }
  for(const k of signs)for(const z of [-2,-3.8]){
    add(k*8.85,z,1.78,.14,1.36,1.92,coal)
    add(k*8.76,z,1.78,.045,1.24,1.8,cream)
    for(let n=-5;n<=5;n++)add(k*8.726,z+.1*n,1.78,.03,.074,.84+.61*Math.cos(n*1.4+z),n%2?brick:oak)
  }
  // Owner: https://thefreight.org/the-nancy-owens-legacy-stage/
  // Temporary flat-floor lobby set, not a surveyed stage or a new room.
  // Movable chair palette after Wong Logan images 08 and 13. Keep the
  // existing floor, both queues, window benches and center aisle intact.
  const listening=[],iron='#322b29',colors=['#b74332','#d69a37','#974536']
  const seatZ=-1.15
  for(const k of signs)for(let i=0;i<3;i++){
    const x=k*(1.66+i*.64),tone=colors[k===1?i:2-i]
    listening.push([x,seatZ,Math.PI])
    for(const t of signs){
      for(const u of signs)add(x+t*.214,seatZ+u*.185,.202,.031,.033,.404,iron)
      add(x+t*.222,seatZ+.205,.632,.032,.036,.472,iron)
      add(x+t*.213,seatZ,.367,.044,.435,.046,iron)
    }
    add(x,seatZ,.429,.498,.451,.113,tone)
    contactBox(x,seatZ,.445,.5,.48,.89)
    add(x,seatZ+.196,.675,.48,.089,.413,tone)
    add(x,seatZ+.202,.875,.455,.09,.027,iron)
    for(const t of signs)add(x+t*.216,seatZ+.147,.676,.009,.007,.34,cream)
  }
  // One loose seat faces back into the room. No rise, wall or staff
  // passage inferred between the established service counters.
  const artistX=.1,artistZ=-5.38
  listening.push([artistX,artistZ,0])
  add(artistX,artistZ,.428,.5,.45,.114,colors[1])
  contactBox(artistX,artistZ,.447,.5,.48,.894)
  for(const t of signs)for(const k of signs)
    add(artistX+t*.205,artistZ+k*.176,.19,.037,.039,.38,iron)
  add(artistX,artistZ-.202,.68,.47,.075,.428,colors[1])
  for(const k of signs){
    const x=artistX+k*.94
    add(x,-5.29,.035,.33,.34,.07,iron)
    add(x,-5.29,.63,.028,.028,1.19,iron)
    contactBox(x,-5.29,.635,.34,.34,1.27)
    add(x,-5.29,1.2,.047,.047,.09,coal)
    add(x-.084*k,-5.29,1.24,.19,.046,.049,iron)
    add(x-.196*k,-5.29,1.24,.083,.066,.066,'#a29c91')
    add(x,-4.47,3.43,.064,.064,.39,iron)
    add(x,-4.47,3.21,.185,.185,.16,coal)
    add(x,-4.47,3.112,.15,.15,.036,LANTERN)
    lamps.push([x,3.05,-4.47])
  }
  features.push({id:'nancy-owens',kind:'service',name:'Nancy Owens Legacy Stage',
    x:artistX,z:-4.24,to:[]})
  const contacts=blocks.filter(p=>p.y+p.h/2>.01&&p.y-p.h/2<2.6)
  const leaves=signs.map(k=>({k,x:k*.425,z:.36,y:1.35,w:.85,t:.075,h:2.7,row:[k*.425,0,.36,.85,2.7,.075]}))
  const obstacles=fixed.slice()
  let terrain,origin,floor,last=0,mount
  const slide=(p,f)=>p.k*(.425+.94*f)
  function detach(){
    mount=null
    obstacles.length=fixed.length
    for(const p of leaves){
      p.node?.removeFromParent()
      p.node=p.hit=null
    }
  }
  function pose(p,f){
    p.f=f
    p.x=p.row[0]=slide(p,f)
    if(p.node)p.node.position.x=p.x
    if(p.hit){
      const [a,b]=world(p.x,p.z)
      p.hit.x=origin.x+a
      p.hit.z=origin.z+b
    }
  }
  // Use the same padded circle against the leaf at rest and its swept
  // footprint. A replacement store never inherits an unvalidated solid.
  function gap(p,a,b,x,z){
    const u=Math.max(0,Math.min(a,b)-x-p.w/2,x-Math.max(a,b)-p.w/2)
    return Math.hypot(u,Math.max(0,Math.abs(z-p.z)-p.t/2))
  }
  function attach(p,x,z,radius){
    if(!mount?.make||!mount.contact)return false
    // Prefer the last rendered fraction on rebuild. On a new adapter
    // prefer the farther endpoint while the player occupies the track.
    const closed=slide(p,0),open=slide(p,1)
    const f=p.f??(gap(p,closed,closed,x,z)<radius?1:0)
    const u=slide(p,f)
    if(gap(p,u,u,x,z)<radius)return false
    pose(p,f)
    p.hit=mount.contact(p,{sweepRadius:2.15})
    if(!p.hit)return false
    p.node=mount.make(p)
    obstacles.push(p.row)
    return true
  }
  function update(){
    const pos=G.player?.pos,now=performance.now()
    if(!origin||!pos||now-last<4)return
    const [x,z]=local(pos.x-origin.x,pos.z-origin.z)
    const target=Math.abs(x)<1.98&&Math.abs(z-.36)<3.15&&Math.abs(pos.y-origin.y-floor)<2.5?1:0
    const step=Number.isFinite(last)?Math.min(.1,(now-last)/1000)*3.8:0
    last=now
    const radius=Math.abs(pos.y-origin.y-floor)<2.75?Math.max(.4,G.player?.shape?.r||0)+.01:0
    for(const p of leaves){
      if(!p.hit){attach(p,x,z,radius);continue}
      if(p.f===target)continue
      const end=slide(p,target)
      // If already touching, allow travel only away from the body.
      const away=(end-p.x)*(p.x-x)>0
      if(!away&&gap(p,p.x,end,x,z)<radius)continue
      pose(p,p.f+Math.max(-step,Math.min(step,target-p.f)))
    }
  }
  const apron=(x,z)=>floor+(terrain(...world(x,z))+.072-floor)*z/A
  const lobby=(x,z)=>Math.abs(x)<=W&&z<=0&&z>=-D&&(z>=-.35||within(x,z))
  const lane=(x,z)=>Math.abs(x)<=1.28&&z>=0&&z<=A
  const path=[world(-1.28,0),world(1.28,0),world(1.28,A),world(-1.28,A)]
  const xs=path.map(p=>p[0]),zs=path.map(p=>p[1])
  cell.sites.push({kind:'plaza',plaza:{paths:[path],surface:'paved'},x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)})
  const previous=data.mask.paving
  data.mask.paving=(x,z)=>lane(...local(x,z))||previous?.(x,z)||false
  Object.assign(art,{id,door,entryId:door.id,approach:A,tickEntry:update,roof(){return false},
    components:[{id:'addison-glass',glass:true,lightSource:false},...lamps.map((position,n)=>({
      id:'pendant-'+n,lightSource:true,glass:false,light:{kind:'lamp',position,floorId:'1',groupId:id,color:'#ffddab',control:'always'}}))],
    splitContact:i=>streetEdges.has(i),
    blockedAt(a,b){
      const [x,z]=local(a,b)
      if(Math.abs(x)>58||Math.abs(z)>64)return false
      update()
      const hit=p=>Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.t/2
      if(contacts.some(hit)||leaves.some(p=>p.hit&&hit(p)))return true
      return z<0&&!lobby(x,z)&&within(x,z)
    },
    walkAt(a,b){
      if(floor==null)return
      const [x,z]=local(a,b)
      if(lane(x,z))return apron(x,z)
      if(lobby(x,z))return floor
    },
    mapAt(a,b,y){
      if(floor==null)return
      const [x,z]=local(a,b)
      if(!lobby(x,z)||z>=-.05||Math.abs(y+terrain(X,Z)-floor)>2.3)return
      return {name,building:id,plans,id:'1',room:room.name,x,z,planAngle:-angle,outline:true,obstacles,
        reviewObstacles:()=>leaves.every(p=>p.node&&p.hit)?fixed.concat(leaves.map(p=>[slide(p,1),0,p.z,.85,2.7,.075])):obstacles}
    },
    interior(b,{ground,store,offset,solid,parent}){
      terrain=ground
      origin=offset
      floor=ground(X,Z)+.18
      detach()
      last=-Infinity
      if(!store)return
      function contact(p,extra){
        const [a,v]=world(p.x,p.z),h=floor+offset.y+p.y
        return store.add(solid(a+offset.x,v+offset.z,p.w/2,p.t/2,angle,h-p.h/2,h+p.h/2,
          'smooth',{noGrip:true,...extra}))
      }
      for(const p of blocks)contact(p)
      mount={parent,contact}
    },
    drawElevation(b,{i,box,quad,tri,base,top,parent,T}){
      if(!streetEdges.has(i))return false
      if(i!==front)return true
      const y=floor??base+.18
      b.doors.push({...door,y})
      const put=(x,z,h,w,t,height,col)=>{
        const [a,v]=world(x,z)
        box(a,y+h,v,w,height,t,angle,col)
      }
      // Call the original Q142 painter once. Split only the backing or trim
      // that would seal the threshold. Keep all nine bays and canopy lamps.
      function block(x,h,d,w,height,t,col){
        const lo=x-w/2,hi=x+w/2,bottom=h-height/2,upper=h+height/2
        function strip(a,b,start,end){
          if(b<=a||end<=start)return
          function span(left,right,low,high){
            if(right-left>1e-6&&high>low)
              put(at-(left+right)/2,d,(low+high)/2,right-left,t,high-low,col)
          }
          // Cut the interior lining, facade field, trim backing and opaque
          // display infill together. Keep exterior rails and mullions.
          if(d<=.15)for(const p of lights){
            if(p.b<=a||p.a>=b)continue
            const left=Math.max(a,p.a),right=Math.min(b,p.b)
            span(a,left,start,end)
            span(left,right,start,Math.min(end,p.h-p.height/2))
            span(left,right,Math.max(start,p.h+p.height/2),end)
            a=right
          }
          span(a,b,start,end)
        }
        if(hi<=at-.85||lo>=at+.85||bottom>=2.7)return strip(lo,hi,bottom,upper)
        strip(lo,at-.85,bottom,upper)
        strip(at+.85,hi,bottom,upper)
        strip(Math.max(lo,at-.85),Math.min(hi,at+.85),2.7,upper)
      }
      site.paint({block,l,H:top-y,door:at,face:0,site})
      for(const p of parts){
        if(p.z===0&&p.t===.35&&p.h===H)block(at-p.x,p.y,-.085,p.w,p.h,.18,p.color)
        else put(p.x,p.z,p.y,p.w,p.t,p.h,p.color)
      }
      if(terrain){
        const point=(x,z)=>{
          const [a,b]=world(x,z)
          return [a,apron(x,z)+.006,b]
        }
        for(let n=0;n<8;n++)for(let j=0;j<4;j++){
          const z=n*.5,x=-1.28+j*.64
          quad(point(x,z),point(x,z+.5),point(x+.64,z+.5),point(x+.64,z),n%2?'#bcb4a8':'#c2bbae')
        }
      }
      const root=new T.Group()
      root.position.set(X,y,Z)
      root.rotation.y=angle
      parent.add(root)
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,[{x:0,z:-D/2,w:2*W,t:D,bottom:-.3,top:H+.2}])
      const release=terrain&&bindVisitSlab(terrain,parent,[X,Z,c,s],[[-W,W,0,D]])
      const geo=new T.BoxGeometry(),glass=new T.MeshPhongMaterial({color:0xb5d7de,opacity:.22,transparent:true,depthWrite:false})
      const trim=new T.MeshLambertMaterial({color:site.doorPaint}),labels=[]
      for(const p of lights){
        const pane=new T.Mesh(geo,glass)
        pane.position.set(p.x,p.h,.1625)
        pane.scale.set(p.w,p.height,.025)
        pane.userData.glass=true
        root.add(pane)
      }
      const owner=mount?.parent===parent?mount:null
      function makeLeaf(p){
        const node=new T.Group()
        node.position.set(p.x,0,p.z)
        root.add(node)
        function pane(x,h,w,height,m){
          const obj=new T.Mesh(geo,m)
          obj.position.set(x,h,0)
          obj.scale.set(w,height,m===glass?.025:.075)
          if(m===glass){obj.onBeforeRender=update;obj.userData.glass=true}
          node.add(obj)
        }
        pane(0,1.35,.85,2.7,glass)
        for(const k of signs){
          pane(k*.395,1.35,.06,2.7,trim)
          pane(0,1.35+k*1.29,.85,.12,trim)
        }
        pane(0,1.08,.85,.07,trim)
        return node
      }
      if(owner){
        owner.make=makeLeaf
        last=-Infinity
        update()
      }
      function label(text,x,h,z,w,height){
        const canvas=document.createElement('canvas')
        canvas.width=1024
        canvas.height=128
        const ctx=canvas.getContext('2d')
        ctx.fillStyle=coal
        ctx.fillRect(0,0,1024,128)
        ctx.fillStyle=cream
        ctx.textAlign='center'
        ctx.font='bold 86px sans-serif'
        ctx.fillText(text,512,95,990)
        const map=new T.CanvasTexture(canvas)
        map.colorSpace=T.SRGBColorSpace
        const m=new T.Mesh(new T.PlaneGeometry(w,height),new T.MeshBasicMaterial({map}))
        m.position.set(x,h,z)
        root.add(m)
        labels.push(m)
      }
      label('CAFÉ   /   BAR',-5.12,cafeY,-5.91,4.2,.54)
      label('BOX OFFICE',4.86,2.28,-5.91,4,.54)
      // Q142's 2.18 m lintel projects to .325. Seat the panel on it
      // between the 2.82 m door head and the 3.36 m canopy underside.
      put(0,.35,3.09,4.5,.05,.5,coal)
      label('FREIGHT & SALVAGE',0,3.09,.39,4.46,.48)
      for(const n of [1,6,8]){
        const light=new T.PointLight(0xffdbab,22,10,2)
        light.position.set(...lamps[n])
        root.add(light)
      }
      if(origin)for(const [x,z,yaw] of listening){
        const [a,v]=world(x,z)
        const matrix=new T.Matrix4().makeRotationY(angle+yaw)
        matrix.scale(new T.Vector3(.52/2.78,.486/.52,1)).setPosition(a,y,v)
        addBench(parent,matrix,origin,{get inside(){
          const p=G.player?.pos
          if(!p||Math.abs(p.y-origin.y-y)>.74)return false
          const [u,w]=local(p.x-origin.x,p.z-origin.z)
          if(G.player?.seat?.bench&&Math.hypot(u-x,w-z)<.15)return true
          const front=yaw?z-w:w-z
          return lobby(u,w)&&Math.abs(u-x)<.30&&front>.63&&front<1.36
        }})
      }
      if(origin)for(const [x,z] of seats){
        const [a,v]=world(x,z)
        const matrix=new T.Matrix4().makeRotationY(angle+Math.PI)
        matrix.scale(new T.Vector3(.96,.49/.52,1)).setPosition(a,y,v)
        addBench(parent,matrix,origin,{get inside(){
          const p=G.player?.pos
          return !!p&&Math.abs(p.y-origin.y-y)<1.3&&lobby(...local(p.x-origin.x,p.z-origin.z))
        }})
      }
      parent.addEventListener('removed',function dispose(){
        parent.removeEventListener('removed',dispose)
        if(owner&&mount===owner)detach()
        release?.()
        covers.delete(root)
        geo.dispose()
        glass.dispose()
        trim.dispose()
        for(const m of labels){
          m.material.map.dispose()
          m.material.dispose()
          m.geometry.dispose()
        }
      })
      return true
    }
  })
  Object.assign(b,handmade,{name})
}
