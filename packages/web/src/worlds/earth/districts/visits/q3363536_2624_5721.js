// Seattle Paramount Theatre, 911 Pine St. OFM 20261220_080001_pt way 115042486.
// https://www.stgpresents.org/wp-content/uploads/2024/05/paramount-1stFloorPlan-2023.pdf p1
// https://npgallery.nps.gov/GetAsset/1e7a12e5-3a53-42f2-a5a1-e9324780acf0/ section 7
// https://www.stgpresents.org/theatres/accessibility-services/
// Pine entry excerpt only. Widths from plan, shell from OFM. Heights, window
// rhythm, propped leaves, decoration and furniture poses are interpretations.
import {G} from '../../../../core.js'
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'

const id='Q3363536',name='Paramount Theatre'
const pins=[[-33.9,-26.34],[-2.9,-46.06],[25.28,-.57],[22.06,1.44],
  [34.13,21.57],[32.52,33.24],[11.59,46.53],[6.36,38.88]]
export function apply(data,frame,key,i,j){
  if(i!==2624||j!==5721)return
  const [cx,cz]=frame.position(47.61325,-122.3314)
  const near=([x,z],[a,b])=>Math.hypot(x-cx-a,z-cz-b)<1
  const hosts=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length===1&&pins.every(t=>h.rim[0].some(p=>near(p,t))))hosts.add(h)
  }
  if(hosts.size!==1)return
  const [h]=hosts
  if(h.authored||h.campusArt||h.model||h.lift||h.part||h.protected||h.profile||h.residence||h.tiered||h.detailTier===1)return
  const ring=h.rim[0]
  function edge(a,b){
    return ring.findIndex((p,i)=>{
      const q=ring[(i+1)%ring.length]
      return near(p,pins[a])&&near(q,pins[b])||near(p,pins[b])&&near(q,pins[a])
    })
  }
  const pine=edge(0,1),ninth=edge(0,7)
  if(pine<0||ninth<0)return
  const [a,b]=ring.find(p=>near(p,pins[0])),[u,v]=ring.find(p=>near(p,pins[1]))
  const len=Math.hypot(a-u,b-v),c=(a-u)/len,s=(v-b)/len,yaw=Math.atan2(s,c)
  // Local +X towards Ninth. Box office 7 m from the Pine corner.
  const ox=a-7*c,oz=b+7*s
  const world=(x,z)=>[ox+c*x+s*(z+1),oz-s*x+c*(z+1)]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c-1]
  const gold='#ba8c44',cream='#e4cfac',iron='#332927',brick='#814638',oak='#73452f'
  const rooms=[],doors=[],entries=[],parts=[],panes=[],blocks=[],obstacles=[],lamps=[]
  const plan={id:'G',building:id,floorLabel:'G',revision:1,estimated:true,partial:true,
    source:'https://www.stgpresents.org/wp-content/uploads/2024/05/paramount-1stFloorPlan-2023.pdf',
    y:0,rooms,doors,features:[],furniture:[],windows:[],glazingLines:[],footprints:[]}
  const plans=[plan]
  function part(x,z,y,w,t,d,color,solid=false){
    const p={x,z,y,w,t,d,color}
    if(color==='glass')panes.push(p)
    else if(color)parts.push(p)
    if(!solid)return
    blocks.push(p)
    if(y+t/2<=0||y-t/2>=2||z>0)return
    obstacles.push([x,y-t/2,z,w,t,d])
    plan.footprints.push({kind:t>=2?'partition':'furniture',points:
      [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  function room(key,label,x,r,z,f,height){
    rooms.push({id:key,name:label,kind:'hall',x,z,w:r-x,d:f-z})
    part((x+r)/2,(z+f)/2,-.14,r-x,.28,f-z,null,true)
    part((x+r)/2,(z+f)/2,height+.1,r-x,.2,f-z,cream,true)
  }
  room('entry','Box Office',-6.3,4.5,-4.82,-1,3.65)
  room('foyer','Foyer',-6.85,6.85,-12.42,-4.82,10.6)
  room('arch','Archway',-3.8,3.8,-15.32,-12.42,4.1)
  room('retail','Retail Sales',-3.8,4.1,-22.65,-15.32,7.4)
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z-1e-8&&z<=r.z+r.d+1e-8)
  const wall=(x,z,w,d,t=4.1)=>part(x,z,t/2,w,t,d,cream,true)
  for(const k of [-1,1]){
    const x=k<0?-6.36:4.56
    wall(x,-2.91,.12,3.82)
    wall(k*6.85,-8.62,.14,7.6,10.6)
    wall(k*5.325,-12.42,3.05,.16,10.6)
    wall(k*3.86,-13.87,.12,2.9)
  }
  wall(-3.86,-18.98,.12,7.32,7.4)
  wall(4.16,-18.98,.12,7.32,7.4)
  wall(.15,-22.65,7.9,.16,7.4)
  part(0,-12.42,7.35,7.6,6.5,.18,cream,true)
  part(0,-15.32,5.75,7.6,3.3,.18,cream,true)
  // Ticket window and central island. Separate public lanes either side.
  part(0,-1.67,.54,1.9,1.34,1.06,oak,true)
  part(0,-1.67,1.95,1.9,1.48,1.06,null,true)
  part(0,-1.67,3.16,1.9,.94,1.06,iron,true)
  for(const k of [-1,1]){
    part(0,-1.67+k*.52,1.95,1.9,1.48,.03,'glass')
    part(k*.93,-1.67,1.95,.03,1.48,1.03,'glass')
    for(const j of [-1,1])part(k*.9,-1.67+j*.52,1.95,.055,1.5,.055,gold)
  }
  part(0,-1.64,1.18,2.02,.08,1.24,gold,true)
  plan.furniture.push([0,-1.67,2,1.2])
  function bank(l,r,n,open,z){
    const pitch=(r-l)/n
    for(let j=0;j<n;j++){
      const x=l+(j+.5)*pitch,w=pitch-.1,held=open.includes(j)
      for(const k of [-1,1]){
        const px=x+k*(held?w/2-.035:w/4),pz=z+(held?w/4:0)
        const width=w/2
        const bar=(along,y,length,height,color)=>{
          part(px+(held?0:along),pz+(held?along:0),y,held ? .066:length,height,held?length:.066,color)
        }
        part(px,pz,1.23,held ? .07:width,2.46,held?width:.07,null,true)
        part(px,pz,1.29,held ? .025:width-.09,2.21,held?width-.09:.025,'glass')
        for(const t of [-1,1])bar(t*(width/2-.022),1.23,.044,2.46,iron)
        bar(0,.09,width,.18,gold);bar(0,2.43,width,.06,iron)
        bar(0,1,width,.045,gold);bar(0,1.94,width,.03,iron)
      }
      for(const k of [-1,1])part(x+k*(pitch/2-.024),z,1.24,.048,2.48,.14,iron,true)
      part(x,z,2.97,w,.92,.028,'glass')
      part(x,z,2.49,pitch,.05,.14,gold,true)
      part(x,z,3.55,pitch,.24,.16,iron,true)
      if(!held){plan.glazingLines.push([x-w/2,z,x+w/2,z]);continue}
      doors.push([x,z,w-.14,0])
      if(z===-1){
        const [a,b]=world(x,z),key=id+'-pine-'+entries.length
        entries.push({id:key,x:a,z:b,normal:yaw,width:w-.14,length:w-.14,primary:!entries.length,glazedEntry:true})
        plan.features.push({id:key,kind:'exit',name:'Pine Street',x,z,publicEntry:true,outdoors:true,to:[]})
      }
    }
  }
  // Event configuration with two propped routes. No motor or hidden sweep.
  bank(-6.3,-.95,3,[1],-1)
  bank(.95,4.5,2,[1],-1)
  bank(-6.3,4.5,6,[1,5],-4.82)
  wall(-6.575,-4.82,.55,.14,3.65);wall(5.675,-4.82,2.35,.14,3.65)
  part(0,-4.82,7.15,13.7,7,.18,cream,true)
  function counter(x,z,w,d,title,key){
    part(x,z,.49,w,.98,d,oak,true)
    part(x,z,1.02,w+.06,.08,d+.06,iron,true)
    for(let j=-2;j<=2;j++)part(x+j*w*.185,z+d/2+.012,.49,.025,.92,.024,gold)
    plan.furniture.push([x,z,w+.06,d+.06])
    plan.features.push({id:id+'-'+key,name:title,kind:'service',x,z:z+d/2+.82,to:[]})
  }
  counter(-4.18,-8.73,1.07,.92,'Greeter','welcome')
  counter(0,-12.13,5.65,.48,'Concessions','refreshments')
  for(const k of [-1,1])doors.push([k*3.33,-12.42,.94,0])
  doors.push([0,-15.32,7.6,0])
  counter(1.83,-20.36,.78,3.2,'Retail Sales','retail')
  // Visible lower runs of the split stairs terminate at the upper return.
  // No claim of a mezzanine route. Keep the arch approaches free.
  for(const k of [-1,1]){
    const x=k*5.83
    for(let n=0;n<14;n++){
      const z=-11.94+n*.303,h=(n+1)*.165
      part(x,z,h/2,1.9,h,.303,'#793934',true)
      part(x,z-.145,h-.014,1.86,.025,.018,gold)
      part(k*4.92,z,h+.46,.05,.92,.05,iron)
      part(k*4.92,z,h+.94,.085,.08,.31,oak)
    }
    part(k*4.92,-9.97,1.61,.09,3.22,4.24,null,true)
    // Limit the upper return to the modeled flight.
    for(let n=0;n<9;n++)part(x+(n-4)*.206,-7.74,2.86,.035,1.03,.04,iron)
    part(x,-7.74,3.39,1.9,.085,.095,oak)
    part(x,-7.74,2.86,1.9,1.1,.08,null,true)
    wall(x,-7.79,1.9,.14,2.35)
    part(x,-6.31,2.28,1.9,.14,2.94,oak,true)
    for(let j=0;j<7;j++)part(k*6.76,-5.4-j*1.06,1.94,.08,3.73,.94,j%2?'#cab08d':'#453831')
    for(const z of [-7.25,-11.6,-15.65,-22.2]){
      const px=k*(z< -15?3.52:4.55),t=z< -15?7.2:9.95
      part(px,z,t/2,.39,t,.39,'#d7bca0',true)
      for(const y of [.24,t-.35])part(px,z,y,.55,.45,.55,gold,true)
    }
  }
  for(const z of [-13,-13.85,-14.7])part(0,z,4.04,7.6,.12,.15,gold)
  for(const k of [-1,1])for(const y of [3.6,6.4,9.8])part(k*6.68,-8.6,y,.28,.23,7.45,gold)
  for(let i=-3;i<=3;i++)part(i*1.79,-8.62,10.48,.11,.24,7.55,gold)
  for(const [x,z,y,cap] of [[0,-8.5,5,10.6],[0,-13.9,3.14,4.1],[0,-18.9,4.75,7.4],[-3,-2.96,3.26,3.65],[3,-2.96,3.26,3.65]]){
    lamps.push([x,y,z])
    part(x,z,(cap+y)/2,.048,cap-y,.048,gold)
    const radius=y>4 ? .86:.35
    part(x,z,y-.12,radius*2,.85,radius*2,null,true)
    for(let n=0;n<12;n++){
      const t=n*Math.PI/6
      part(x+Math.cos(t)*radius,z+Math.sin(t)*radius,y,.06,.38,.06,gold)
    }
  }
  let floor,ground,offset
  const end=2,approach=(x,z)=>x>=-6.3&&x<=4.5&&z>=-1&&z<=end
  const grid=[]
  function height(x,z){
    const a=Math.max(0,Math.min(12,(x+6.3)/.9)),b=Math.max(0,Math.min(6,(z+1)*2))
    const i=Math.min(11,Math.floor(a)),j=Math.min(5,Math.floor(b)),u=a-i,v=b-j
    return grid[j][i]*(1-Math.max(u,v))+grid[j+1][i+1]*Math.min(u,v)+
      (u>v?grid[j][i+1]*(u-v):grid[j+1][i]*(v-u))
  }
  const door=entries[0]
  // Mark the ticket window on the public side, clear of its sill.
  plan.features.push({id:id+'-tickets',kind:'service',name:'Box Office',x:0,z:-2.97,to:[]})
  plan.doorIds=doors.map((_,i)=>entries[i]?.id??id+'-inside-'+i)
  // Mark approach only on the rendered apron, never the adjoining tenant.
  if(data.mask){
    const previous=data.mask.paving
    data.mask.paving=(x,z)=>{
      if(previous?.(x,z))return true
      if(Math.abs(x-ox)>25||Math.abs(z-oz)>25)return false
      const [u,v]=local(x,z)
      return approach(u,v)||!!locate(u,v)
    }
  }
  const art={id,door,entryId:door.id,approach:3,pitch:-.1,wall(){},
    components:[{id:id+'-glass',glass:true,lightSource:false},...lamps.map((position,i)=>({
      id:id+'-light-'+i,glass:false,lightSource:true,light:{kind:'lamp',position,floorId:'G',color:'#ffe4ae',control:'always',groupId:id}}))],
    splitContact(i){return i===pine},
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(z>0||z< -100||Math.abs(x)>50)return false
      if(blocks.some(p=>p.y+p.t/2>0&&p.y-p.t/2<2&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2))return true
      if(locate(x,z))return false
      let inside=false
      for(let i=0,j=ring.length-1;i<ring.length;j=i++){
        const [a,b]=ring[i],[u,v]=ring[j]
        if((b>pz)!==(v>pz)&&px<a+(pz-b)*(u-a)/(v-b))inside=!inside
      }
      return inside
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(approach(x,z))return height(x,z)
      if(locate(x,z)){
        if(Math.abs(x)>4.97&&Math.abs(x)<6.79&&z>=-12.091&&z< -7.849)
          return floor+.165*(1+Math.min(13,Math.floor((z+12.091)/.303)))
        return floor
      }
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),r=locate(x,z),feet=y+ground(door.x,door.z)-floor
      if(!r||z>=-1.08||feet<-.45||feet>2.6)return
      return {name,plans,id:'G',room:r.name,x,z,planAngle:-yaw,obstacles,outline:true}
    },
    interior(b,k){
      ground=k.ground;offset=k.offset
      floor=b.base+.07
      for(let i=0;i<=12;i++)floor=Math.max(floor,ground(...world(-6.3+i*.9,-1))+.05)
      for(let j=0;j<=6;j++)grid[j]=Array.from({length:13},(_,i)=>{
        const x=-6.3+i*.9
        return j?Math.max(ground(...world(x,j*.5-1))+.026,floor+(ground(...world(x,end))+.026-floor)*j/6):floor
      })
      if(!offset||!k.store)return
      function solid(x,z,y,w,t,d,kind){
        const [a,b]=world(x,z),h=offset.y+floor+y
        k.store.add(k.solid(offset.x+a,offset.z+b,w/2,d/2,yaw,h-t/2,h+t/2,kind,{noGrip:true}))
      }
      for(const p of blocks)solid(p.x,p.z,p.y,p.w,p.t,p.d,p.y<=0?'roof':'smooth')
      for(const [l,r] of [[7-len,-6.3],[4.5,7]])solid((l+r)/2,-1,15,r-l,36,.2,'smooth')
      solid(-.9,-1,18.4,10.8,29.5,.16,'smooth')
      solid(-.9,-1,-.7,10.8,1.4,.14,'smooth')
    },
    drawElevation(b,{i,T,parent,box,tri,signs,x,z,u,v,l,base,top}){
      if(i!==pine&&i!==ninth)return false
      const root=new T.Group(),y=floor??base
      root.position.set(ox,y,oz);root.rotation.y=yaw;parent.add(root)
      const sheet=new T.MeshStandardMaterial({color:0x96bbc3,transparent:true,opacity:.28,
        depthWrite:false,roughness:.14,side:T.DoubleSide})
      // One batch per elevation, with a single surface at each reveal.
      const panel=new T.BufferGeometry(),vertices=[]
      function glass(x,z,h,w,t,angle=0){
        const a=Math.cos(angle)*w/2,b=Math.sin(angle)*w/2
        for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])
          vertices.push(x+i*a,h+j*t/2,z+1-i*b)
      }
      function finishGlass(){
        panel.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
        panel.computeVertexNormals()
        root.add(new T.Mesh(panel,sheet))
      }
      function bar(x,z,h,w,t,d,color){
        const [a,b]=world(x,z)
        box(a,y+h,b,w,t,d,yaw,color)
      }
      // Wall bands stop at every opening. No glass laid on a solid facade.
      function elevation(left,right,draw,window,n){
        const w=(right-left)/n,m=(right+left)/2
        const high=top-y,step=(high-11.5)/5
        for(let j=0;j<5;j++){
          const low=11.5+j*step
          draw(m,low+step*.19,right-left,step*.38,.28,brick)
          for(let q=0;q<n;q++){
            const x=left+(q+.5)*w,h=low+step*.69
            window(x,h,w*.59,step*.62)
            for(const k of [-1,1])draw(x+k*.3975*w,h,w*.205,step*.62,.28,brick)
            draw(x,h,.065,step*.62,.16,cream)
            draw(x,h+.4,w*.59,.065,.16,cream)
            draw(x,h-step*.31,w*.68,.13,.45,cream)
          }
        }
        for(const h of [11.48,high-1,high-.2])draw(m,h,right-left,.27,.54,cream)
      }
      if(i===ninth){
        const turn=-Math.atan2(v-z,u-x),C=(u-x)/l,S=(z-v)/l
        function post(a,h,w,t,d,color){box(x+a*C,y+h,z-a*S,w,t,d,turn,color)}
        function pane(a,h,w,t){glass(...local(x+a*C,z-a*S),h,w,t,turn-yaw)}
        const start=Math.hypot(x-a,z-b)<1?0:l-21
        elevation(start,start+21,post,pane,6)
        post(start?start/2:(21+l)/2,(top-y+11.5)/2,l-21,top-y-11.5,.25,brick)
        // DAHP survey p161 shows blind stone arches, not lobby windows.
        post(start?start/2:(21+l)/2,4.5,l-21,14,.28,brick)
        post(start+10.5,4.5,21,14,.28,cream)
        post(start+10.5,10.98,21,.32,.6,gold)
        for(let j=0;j<3;j++){
          const m=start+(start?3.1+j*4.7:17.9-j*4.7)
          for(const k of [-1,1])post(m+k*1.28,3.55,.14,7.1,.44,'#b49874')
          for(let n=0;n<14;n++){
            const t=Math.PI*(n+.5)/14
            post(m+1.28*Math.cos(t),7.1+1.28*Math.sin(t),.28,.26,.44,'#b49874')
          }
        }
        finishGlass()
        root.addEventListener('removed',()=>{panel.dispose();sheet.dispose()})
        return true
      }
      const post=(x,h,w,t,d,color)=>bar(x,-1,h,w,t,d,color)
      elevation(7-len,7,post,(x,h,w,t)=>glass(x,-1,h,w,t),18)
      for(const [a,b] of [[7-len,-7],[-7,-6.3],[4.5,7]]){
        if(b-a<3){post((a+b)/2,.83,b-a,6.1,.23,cream);continue}
        const pitch=(b-a)/6
        post((a+b)/2,-.8,b-a,3.4,.24,cream)
        for(let n=0;n<6;n++){
          const x=a+(n+.5)*pitch
          glass(x,-1,2.39,pitch-.42,2.98)
          for(const k of [-1,1])post(x+k*(pitch-.21)/2,2.39,.21,2.98,.24,cream)
          post(x,2.39,.064,2.98,.13,iron)
        }
      }
      post(-.9,-1.28,10.8,2.56,.2,cream)
      post(.0,-.6,1.9,1.2,.22,cream)
      post(0,4.19,14,1.02,.3,cream)
      for(let j=0;j<2;j++){
        const w=(len-14)/11,h=3.88+(j+.5)*3.81
        post(-len/2,h-1.17,len-14,1.47,.28,brick)
        for(let n=0;n<11;n++){
          const m=-7-(n+.5)*w
          glass(m,-1,h+.735,w*.56,2.34)
          for(const k of [-1,1])post(m+k*w*.39,h+.735,w*.22,2.34,.28,brick)
          post(m,h+.735,.06,2.34,.16,cream)
        }
      }
      // Three semicircular openings. Stone infill terminates on the arch.
      for(const x of [-4.6,0,4.6]){
        const r=1.87
        glass(x,-1,6.87,r*2,4.34)
        for(let j=-2;j<=2;j++)post(x+j*.62,6.87,.055,4.34,.16,iron)
        for(let j=1;j<=4;j++)post(x,4.7+j*.86,r*2,.055,.16,iron)
        post(x,9.04,r*2,.1,.22,cream)
        for(const k of [-1,1])post(x+k*2.085,8.1,.43,6.8,.35,cream)
        for(let j=0;j<16;j++){
          const dx=2*r/16,a=-r+(j+.5)*dx,h=Math.sqrt(r*r-a*a)
          glass(x+a,-1,9.04+h/2,dx,h)
          post(x+a,9.04+(h+2.46)/2,dx,2.46-h,.27,cream)
          post(x+a,9.04+h,dx,.15,.38,gold)
        }
      }
      for(const k of [-1,1])post(k*6.95,8.1,.1,6.8,.38,cream)
      function word(label,x,z,h,width,height,turn=0,tint='#ffd78b'){
        if(!signs)return
        const [a,c]=world(x,z)
        signs.push({name:label,engraved:true,theme:{tint},plaque:y+h,letterHeight:height,
          projection:.012,front:{a,c,nx:Math.sin(yaw+turn),nz:Math.cos(yaw+turn),l:width}})
      }
      for(const k of [-1,1]){
        const run=Math.hypot(6.8,3.6),turn=k*Math.atan2(3.6,6.8)
        const [a,b]=world(k*3.4,.8)
        for(const [h,t,color] of [[5.42,.94,'#194572'],[4.33,1.24,cream],[3.69,.09,gold],[5.93,.08,gold]])
          box(a,y+h,b,run,t,.22,yaw+turn,color)
        for(let j=0;j<6;j++)box(a+.119*Math.sin(yaw+turn),y+3.84+j*.19,b+.119*Math.cos(yaw+turn),run,.018,.014,yaw+turn,'#bca776')
        word('PARAMOUNT',k*3.4+.06*k,.91,5.52,run-.16,.58,turn)
      }
      for(let j=0;j<24;j++){
        const d=(j+.5)*.15
        bar(0,d-1,3.75,13.6*(1-d/3.6),.12,.15,cream)
      }
      bar(6.64,.19,18,.63,22.8,2.36,'#183962')
      for(const k of [-1,1]){
        bar(6.64+k*.325,.19,18,.035,22,2.14,cream)
        for(const [j,letter] of [...'PARAMOUNT'].entries())
          word(letter,6.64+k*.35,.19,27.13-j*2.26,1.96,1.64,k*Math.PI/2,'#183962')
      }
      for(const d of entries)b.doors.push({...d,y,thresholdDepth:3})
      for(const p of parts)bar(p.x,p.z,p.y,p.w,p.t,p.d,p.color)
      for(const p of panes)glass(p.x,p.z,p.y,Math.max(p.w,p.d),p.t,p.d>p.w?Math.PI/2:0)
      finishGlass()
      if(grid.length){
        function pt(i,j){
          const [a,b]=world(i*.9-6.3,j*.5-1)
          return [a,grid[j][i],b]
        }
        for(let j=0;j<6;j++)for(let i=0;i<12;i++){
          const a=pt(i,j),b=pt(i,j+1),c=pt(i+1,j+1),d=pt(i+1,j)
          tri(a,b,c,cream);tri(a,c,d,cream)
        }
      }
      const carpet=document.createElement('canvas')
      carpet.width=carpet.height=128
      const ctx=carpet.getContext('2d')
      ctx.fillStyle='#75312d';ctx.fillRect(0,0,128,128)
      ctx.translate(64,64)
      for(let i=0;i<8;i++){
        ctx.rotate(Math.PI/4)
        ctx.strokeStyle='#bf8951';ctx.beginPath();ctx.ellipse(0,26,8,22,0,0,Math.PI*2);ctx.stroke()
        ctx.fillStyle='#3f495a';ctx.fillRect(-3,48,6,6)
      }
      const texture=new T.CanvasTexture(carpet)
      texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping
      const mat=new T.MeshStandardMaterial({map:texture,roughness:.96})
      const marble=new T.MeshStandardMaterial({color:0xcdb69a,roughness:.42})
      const weather=G.sys.rainCovers??=new Map()
      weather.set(root,rooms.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2+1,w:r.w,t:r.d,bottom:-.28,
        top:r.id==='entry'?3.85:r.id==='arch'?4.3:r.id==='retail'?7.6:10.8})))
      const geos=[]
      for(const r of rooms){
        const g=new T.PlaneGeometry(r.w,r.d)
        const uv=g.attributes.uv
        for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*r.w/1.3,uv.getY(j)*r.d/1.3)
        geos.push(g)
        const m=new T.Mesh(g,r.id==='entry'?marble:mat)
        m.rotation.x=-Math.PI/2;m.position.set(r.x+r.w/2,0,r.z+r.d/2+1);root.add(m)
      }
      const shade=new T.MeshStandardMaterial({color:0xffefd6,emissive:0xffda92,emissiveIntensity:2})
      const prism=new T.OctahedronGeometry(1)
      lamps.forEach(([x,h,z],j)=>{
        const r=h>4 ? .86:.35
        for(let n=0;n<=12;n++){
          const a=n*Math.PI/6,d=n===12?0:r
          const m=new T.Mesh(prism,shade)
          m.position.set(x+d*Math.cos(a),h-(d ? .17:.33),z+1+d*Math.sin(a))
          m.scale.set(d ? .075:.18,.23,d ? .075:.18)
          m.userData={lightSource:true,componentId:id+'-light-'+j}
          root.add(m)
        }
        if(j!==1&&j!==4){
          const lamp=new T.PointLight(0xffdfac,j<3?65:24,13,2)
          lamp.position.set(x,h-.58,z+1);root.add(lamp)
        }
      })
      const release=ground&&bindVisitSlab(ground,root,[ox,oz,c,s],[[-6.3,4.5,0,11.42],[-3.8,3.8,11.42,21.65]])
      const retire=()=>{weather.delete(root);release?.()}
      panel.addEventListener('dispose',retire)
      root.addEventListener('removed',()=>{
        retire()
        for(const v of [panel,sheet,...geos,mat,texture,marble,shade,prism])v.dispose()
      })
      return true
    }}
  Object.assign(h,handmade,{name,campusArt:art,anchor:door,levels:8,height:33,
    pitched:false,shape:'flat',colour:brick,tile:'#54463e',unknown:false,fittings:null})
}
