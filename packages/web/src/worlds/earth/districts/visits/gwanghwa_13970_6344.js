// Gwanghwamun 광화문, public ground passages only. 2026-12-28 review.
// https://royal.khs.go.kr/ROYAL/contents/R701000000.do
// https://royal.khs.go.kr/afile/previewThumbnail/23101048063hheEg
// KHS visitor plan 2023-10-10, Heungnyemun forecourt and east tickets.
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/13970/6344.pbf
// Building 193619820 under the elevated gatehouse, paths 3819569282,
// 3819569370, 3819569322 and connectors 3819569142/9242. Ticket 6098714942.
// https://image.fnnews.com/resource/media/image/2026/02/27/202602271457064121_e.jpg
// https://shaunchng.com/photos/_data/i/upload/2023/03/29/20230329230022-585d53be-la.jpg
// https://i0.wp.com/mytravelnote.com/wp-content/uploads/2023/02/IMG_7361.webp
// Archive dates, capture dates uncertain. High confidence in axes and layout.
// Estimate voussoir radii, ceiling ornament, wall returns and ticket bays.
// Daytime open state only. Access can vary for ceremonies. No upper floor,
// ticket staff space, paid gate entry or assumption of a surveyed Woldae rise.
import {handmade} from '../handmade.js'

import {LANTERN} from '../../../../characters/look/palette.js'

const id='gwanghwamun-193619820'
const pale='#d7cfc1',dark='#444546',red='#8c392d',jade='#396b5c'
const yaw=-.025,c=Math.cos(yaw),s=Math.sin(yaw)
const bays=[[-11.91,1.88],[-3.14,2.31],[5.13,1.88]]

export function apply(data,frame,key,i,j){
  if(i!==13970||j!==6344)return
  const [ox,oz]=frame.position(37.57588,126.97687)
  const matches=(b,points)=>b.rim?.[0]&&points.every(([u,v])=>
    b.rim[0].some(([x,z])=>Math.hypot(x-ox-u,z-oz-v)<.85))
  let gate,tickets
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.lift||b.residence||b.part)continue
    if(matches(b,[[-19.01,-11.31],[9.86,-10.36],[9.39,.52],[-19.48,.05]]))gate=b
    if(matches(b,[[48.2,-59.59],[56.72,-59.12],[55.77,-37.82],[47.25,-38.29]]))tickets=b
  }
  if(!gate)return
  const art=passages(ox,oz)
  const office=tickets&&ticketOffice(tickets,ox,oz)
  Object.assign(gate,handmade,{name:'Gwanghwamun · 광화문',anchor:art.door,
    campusArt:art,height:7,shape:'flat',pitched:false,unknown:false,colour:pale,tile:dark})
  const fits=data.treeFits,old=data.mask?.paving
  if(fits)data.treeFits=(x,z,r)=>!art.paved(x,z,r)&&!office?.paved(x,z,r)&&fits(x,z,r)
  if(data.mask)data.mask.paving=(x,z)=>art.paved(x,z)||!!office?.paved(x,z)||!!old?.(x,z)
}

function passages(ox,oz){
  // x is easting at the midplane. z runs south from that plane.
  const world=(x,z)=>[ox-4.8+(x+4.8)*c+z*s,oz-5.28+z*c-(x+4.8)*s]
  const local=(x,z)=>[(x-ox+4.8)*c-(z-oz+5.28)*s-4.8,
    (z-oz+5.28)*c+(x-ox+4.8)*s]
  const entries=[]
  const pieces=[],blocks=[]
  function put(x,y,z,w,h,d,color,hit=false){
    const p={x,y,z,w,h,d,color}
    pieces.push(p)
    if(hit)blocks.push(p)
  }
  let edge=-19.25
  for(const [x,r] of [...bays,[9.65,0]]){
    const width=x-r-edge,mid=edge+width/2
    put(mid,3.15,0,width,7.7,11.05,'#afa89d',true)
    // Stagger the granite joints and continue courses into the reveals.
    for(let row=0;row<11;row++){
      const n=Math.ceil(width/1.45)+row%2
      for(const side of [-1,1])for(let k=0;k<n;k++)
        put(edge+(k+.5)*width/n,(row+.5)*7/11,side*5.55,width/n-.018,7/11-.017,.09,
          [pale,'#d1c8ba','#dcd6ca'][(k+row*2)%3])
    }
    if(!r)break
    edge=x+r
    for(const side of [-1,1]){
      const [dx,dz]=world(x,side*5.53)
      entries.push({x:dx,z:dz,length:r*2-.36,normal:yaw+(side<0?Math.PI:0),
        primary:x===5.13&&side>0})
      for(let row=0;row<8;row++)for(let k=0;k<6;k++)
        put(x+side*r,(row+.5)*.65,(k-2.5)*1.8,.045,.632,1.78,
          (row+k)%3?'#b7ac98':'#c9bda7')
      // Recessed leaves stand open against the jambs, including their contacts.
      const u=x+side*(r-.105)
      put(u,2.18,-.7,.15,4.3,2*r,red,true)
      for(let k=0;k<5;k++){
        put(u-side*.082,.34+k*.87,-.7,.025,.076,2*r,dark)
        for(let j=0;j<9;j++)put(u-side*.11,.34+k*.87,-.7+r*(j-4)/4.5,
          .055,.067,.067,'#272625')
      }
    }
    put(x,6.26,0,2*r,1.48,9.2,jade,true)
    // Two stone arches. The flat painted ceiling between them is higher.
    for(let k=0;k<24;k++){
      const w=2*r/24,t=(k+.5)*w-r,h=2.92+Math.sqrt(r*r-t*t)
      for(const side of [-1,1])put(x+t,(7+h)/2,side*5.05,w,7-h,1,
        k%4?'#cdc2af':pale,true)
    }
    for(const side of [-1,1]){
      put(x+side*(r-.18),5.44,0,.32,.16,9.1,red)
      put(x+side*(r-.38),5.48,0,.08,.08,9.1,'#ddad65')
    }
    for(const z of [-2.22,2.22])for(let k=0;k<12;k++){
      const a=k*Math.PI/6
      put(x+Math.cos(a)*.95,5.49,z+Math.sin(a)*.95,.32,.07,.32,k%2?'#d79e53':red)
      put(x+Math.cos(a)*.59,5.49,z+Math.sin(a)*.59,.21,.07,.21,'#78ae9b')
    }
  }
  // Restored Woldae, south of the arches. Seoul City, October 2023
  // https://mediahub.seoul.go.kr/archives/2009341
  // OFM 13506962842, 1701994840, 2385412500. Fit the reported width,
  // centre path and front rise to the mapped platform and axial approach.
  // Tread run, post spacing and transition to the gate apron are estimates.
  const axis=-3.95,half=14.85,royal=3.5,start=10.6,lip=48.1,end=55.5
  const railStart=12.5,railX=half-.2
  let terrain,floor
  const faces=[],stones=[],runs=[]
  const point=(x,y,z)=>{const [u,v]=world(x,z);return [u,y,v]}
  function woldae(){
    faces.length=stones.length=runs.length=0
    const stone=(x,y,z,w,h,d,color)=>stones.push({x,y,z,w,h,d,color})
    const deck=(x,z)=>at(x,z)+.015+.685*Math.min(1,(z-start)/(lip-start))
    // Same a-c diagonal as district.quad. Store all corners in district metres.
    function strip(l,h,z,t,f,g,color,front=0){
      const a=point(l,f(l),z),b=point(l,g(l),t),c=point(h,g(h),t),d=point(h,f(h),z)
      faces.push([a,b,c,d,color])
      runs.push({l,h,z,t,a:a[1],b:b[1],c:c[1],d:d[1]})
      if(front)faces.push([b,point(l,b[1]-front,t),point(h,c[1]-front,t),c,'#b8ad9b'])
      for(const [x,p,q] of [[l,a,b],[h,d,c]]){
        if(Math.abs(x-axis)<half-.001&&!(!front&&z>=lip&&Math.abs(Math.abs(x-axis)-royal)<.001))continue
        const side=[p,q,point(x,at(x,t)-.18,t),point(x,at(x,z)-.18,z)]
        faces.push([...(x<axis?side.reverse():side),'#b9ac98'])
      }
    }
    // Earth lanes and flush granite edging, split at each gate paving vertex.
    const cuts=[-half,-royal,-royal+.24,0,royal-.24,royal,half].map(k=>axis+k)
    for(const [u,r] of bays)for(let k=0;k<=4;k++)cuts.push(u-r+k*r/2)
    cuts.sort((a,b)=>a-b)
    for(let j=1;j<cuts.length;j++){
      const l=cuts[j-1],h=cuts[j],r=Math.abs((l+h)/2-axis),inner=r<royal
      const trim=inner&&r>royal-.24
      const color=trim?pale:inner?'#ddc5a3':'#dcc09a'
      for(let i=0;i<20;i++){
        const z=start+(lip-start)*i/20,t=start+(lip-start)*(i+1)/20
        strip(l,h,z,t,x=>deck(x,z),x=>deck(x,t),color,(!inner&&i===19) ? .19 : 0)
      }
      if(inner){
        for(let i=0;i<6;i++){
          const z=lip+(end-lip)*i/6,t=lip+(end-lip)*(i+1)/6
          const slope=(x,v)=>at(x,v)+.015+.685*(end-v)/(end-lip)
          strip(l,h,z,t,x=>slope(x,z),x=>slope(x,t),trim?pale:'#d9bf9d')
        }
      }else{
        // Four equal drops, including the last onto the square itself.
        for(let i=1;i<=3;i++){
          const z=lip+(i-1)*.46,t=lip+i*.46
          const tread=(x,v)=>at(x,v)+.015+.685*(1-i/4)
          strip(l,h,z,t,x=>tread(x,z),x=>tread(x,t),i===2?'#cdc4b4':pale,.23)
        }
      }
    }
    // Paired stone balustrades. Seat each shaft independently on its strip.
    for(const sign of [-1,1]){
      const x=axis+railX*sign,n=16,pitch=(lip-.18-railStart)/n
      for(let k=0;k<=n;k++){
        const z=railStart+k*pitch,y=surface(x,z)
        stone(x,y+.5,z,.28,1.06,.28,pale)
        stone(x,y+.94,z,.35,.095,.35,'#e6dfd0')
        stone(x,y+1.085,z,.22,.13,.22,pale)
        stone(x,y+1.18,z,.125,.07,.125,pale)
        if(k===n)break
        const m=z+pitch/2,base=surface(x,m)
        stone(x,base+.08,m,.34,.22,pitch,'#bfb5a5')
        stone(x,base+.74,m,.19,.145,pitch-.24,'#e0d8c9')
        for(const u of [z+pitch/3,z+2*pitch/3]){
          stone(x,base+.43,u,.16,.5,.16,pale)
          stone(x,base+.608,u,.22,.12,.23,'#cec5b4')
        }
      }
    }
  }
  function surface(x,z){
    if(z<start||z>end||Math.abs(x-axis)>half)return
    for(const r of runs){
      if(z<r.z-1e-8||z>r.t+1e-8||x<r.l||x>r.h)continue
      const u=(x-r.l)/(r.h-r.l),v=(z-r.z)/(r.t-r.z)
      return r.a+Math.min(u,v)*(r.c-r.a)+(u>v?(u-v)*(r.d-r.a):(v-u)*(r.b-r.a))
    }
  }
  const door=entries.find(e=>e.primary)
  const at=(x,z)=>terrain(...world(x,z))
  const level=(x,z)=>{
    const ground=at(x,z)
    return ground+Math.max(.025,floor-ground)*Math.min(1,Math.max(0,(10.6-Math.abs(z))/5))
  }
  const near=(x,z,r=0)=>Math.abs(x+4.5)<14.4+r&&Math.abs(z)<10.6+r
  const contains=(p,x,z)=>Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.d/2
  // Short tile-capped returns beyond the existing wing masonry. Stop
  // short of adjacent buildings and the circulation inside the enclosure.
  for(const [x,z] of [[-38.5,-3.12],[29,-3.12]]){
    put(x,1.43,z,18.5,4.24,1.27,pale,true)
    put(x,3.62,z,18.6,.16,1.58,dark)
    put(x,3.8,z,18.6,.22,.65,'#5b5b5e')
    for(let k=0;k<23;k++)put(x-8.8+k*.8,3.76,z,.091,.15,1.6,'#626368')
  }
  return {
    id,door,entryId:id+'-east',approach:8,pitch:-.04,
    wall(){},roof(){return false},splitContact:()=>true,
    // Registered for grade sampling only. All passages open to the court.
    mapAt(){return undefined},
    paved(px,pz,r=0){
      const [x,z]=local(px,pz)
      return near(x,z,r)||(z>0&&z<lip+1.38+r&&Math.abs(x-axis)<half+r)||
        (z>=lip&&z<end+r&&Math.abs(x-axis)<royal+r)||
        (z<0&&z> -104-r&&Math.abs(x+3+.03*z)<4+r)||
        (z< -32&&z> -57&&x>40-r&&x<47+r)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(z>=start)return surface(x,z)
      if(near(x,z)&&bays.some(([u,r])=>Math.abs(x-u)<r))return level(x,z)+.015
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>55||Math.abs(z)>60)return false
      if(z>=railStart-.14&&z<=lip&&Math.abs(Math.abs(x-axis)-railX)<=.17)return true
      return blocks.some(p=>p.y-p.h/2<2&&contains(p,x,z))
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground
      floor=b.base
      for(const [u,r] of bays)for(const side of [-1,0,1])for(const z of [-5,0,5])
        floor=Math.max(floor,at(u+side*r,z))
      floor+=.045
      woldae()
      if(!store)return
      for(const side of [-1,1])for(let k=0;k<16;k++){
        const x=axis+side*railX,d=(lip-.18-railStart)/16,z=railStart+(k+.5)*d
        const [u,v]=world(x,z),y=offset.y+surface(x,z)
        store.add(solid(u+offset.x,v+offset.z,.17,d/2+.14,yaw,y-.9,y+1.21,'wall',{noGrip:true}))
      }
      for(const p of blocks){
        const [x,z]=world(p.x,p.z),y=offset.y+b.base+p.y
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.d/2,yaw,y-p.h/2,y+p.h/2,'wall'))
      }
    },
    drawElevation(b,{i,box,quad}){
      if(i)return true
      for(const [n,e] of entries.entries())b.doors.push({...e,id:e.primary?id+'-east':id+'-'+n,y:(floor??b.base)+.015})
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,b.base+p.y,z,p.w,p.h,p.d,yaw,p.color)
      }
      if(!terrain)return true
      for(const q of faces)quad(...q)
      for(const p of stones){
        const [u,v]=world(p.x,p.z)
        box(u,p.y,v,p.w,p.h,p.d,yaw,p.color)
      }
      const pt=(x,z)=>{const [u,v]=world(x,z);return [u,level(x,z)+.015,v]}
      for(const [x,r] of bays)for(let n=0;n<26;n++)for(let k=0;k<4;k++){
        const l=x-r+k*r/2,h=l+r/2,z=-10.6+n*21.2/26,t=z+21.2/26
        quad(pt(l,z),pt(l,t),pt(h,t),pt(h,z),(n+k)%2?'#b6ada1':'#bcb4a9')
      }
      return true
    }
  }
}

// The visitor plan distinguishes the ticket office from palace admission.
// https://mediahub.seoul.go.kr/archives/2014433 (May 2025 exterior)
// https://www.dailygame.co.kr/view.php?ud=20260318165028568343da15d9d2_26
// https://www.inven.co.kr/webzine/news/?news=314504&site=ydgoh
// March 2026 replacement machines. Keep the staff door closed.
// The open front is a shelter, with no street door to animate.
function ticketOffice(b,ox,oz){
  const key=id+'-tickets',name='Gyeongbokgung · Tickets'
  const a=Math.atan2(-21.3,-.95),C=Math.cos(a),S=Math.sin(a)
  const X=ox+47.725,Z=oz-48.94
  // Looking east from the court, x runs south and positive z runs out.
  const world=(x,z)=>[X+x*C+z*S,Z+z*C-x*S]
  const local=(x,z)=>[(x-X)*C-(z-Z)*S,(x-X)*S+(z-Z)*C]
  const half=2.6,depth=3.42,span=10.66,back=8.49
  const door={x:X,z:Z,length:2*half,normal:a,primary:true}
  const ink='#282d32',bronze='#725041',white='#e8e6dc',blue='#325c8a'
  const pieces=[],glass=[],contacts=[],obstacles=[],features=[],footprints=[]
  const plan={building:key,id:'G',floorLabel:'1F',revision:2,y:0,partial:true,estimated:true,
    source:'https://royal.khs.go.kr/ROYAL/contents/R701000000.do',
    rooms:[{id:'machines',x:-half,z:-depth,w:2*half,d:depth,name:'Self-service tickets',kind:'hall'}],
    doors:[[0,0,2*half,0]],features,footprints,windows:[],furniture:[]}
  const plans=[plan]
  features.push({id:key+'-exit',x:0,z:0,kind:'exit',name:'Forecourt',outdoors:true,publicEntry:true,to:[]})
  const box=(x,y,z,w,h,d,col,solid=false)=>{
    const p={x,y,z,w,h,d,col}
    if(col==='glass')glass.push(p)
    else pieces.push(p)
    if(solid)contacts.push(p)
  }
  const barrier=(x,z,w,d,h)=>contacts.push({x,y:h/2,z,w,h,d})
  const lampPositions=[]
  const lamp=(x,z,h)=>{
    box(x,h+.025,z,.24,.05,.24,LANTERN)
    lampPositions.push([x,h,z])
  }
  // Fixed side windows. Each thin pane stops above a transfer slot.
  // The desks, not an opaque wall, sit behind the glass.
  for(const k of [-1,1]){
    const width=span-half-.18
    box(k*(half+.09),1.4,-depth/2,.18,2.8,depth,white,true)
    box(k*(span-.09),.6,-back/2,.18,4.4,back,bronze,true)
    const bay=(width-.18)/2
    for(let j=0;j<2;j++){
      const x=k*(half+.18+bay*(j+.5))
      box(x,-.36,-.11,bay,2.48,.22,bronze,true)
      box(x,.92,.03,bay,.08,.56,'#9a7151',true)
      box(x,1.57,-.07,bay-.12,.96,.026,'glass',true)
      box(x,1.07,-.07,bay-.12,.04,.055,ink)
      for(const t of [-1,1])box(x+t*(bay/2-.03),1.505,-.08,.06,1.09,.16,ink,true)
      box(x,2.425,-.09,bay,.75,.18,ink,true)
      box(x,.87,-.66,bay-.16,.08,.82,bronze)
      box(x,1.08,-.7,.085,.34,.09,ink)
      box(x,1.425,-.7,.62,.35,.09,ink)
      box(x,1.4,-3.1,bay,2.8,.12,white)
      box(x,1.82,-3.02,1.4,.53,.04,'#405058')
      for(let i=0;i<3;i++)box(x,1.97-.15*i,-2.993,1.08-.17*i,.026,.014,white)
      lamp(x,-1,2.75)
    }
    // Supports stay outside the kiosk sightline.
    for(const x of [half+.09,6.52,span-.09])
      box(k*x,.61,2.39,.14,3.62,.14,ink,true)
  }
  box(0,.6,-back+.09,2*span-.36,4.4,.18,bronze,true)
  box(0,1.4,-depth-.09,2*half+.36,2.8,.18,white,true)
  box(-.61,1.04,-depth+.024,.93,2.08,.048,'#393435',true)
  box(-.29,1,-depth+.077,.16,.034,.058,'#b4b5a9')
  box(-2.04,1.85,-depth+.02,.84,.56,.04,'#465456')
  // The single floor is flush with the apron. Back office stays private.
  box(0,-.8,-(back+.04)/2,2*span-.36,1.6,back-.40,'#696967')
  box(0,-.8,-.11,2*half+.36,1.6,.22,'#696967')
  box(0,2.89,-back/2,span*2,.18,back,white,true)
  box(0,2.61,1.3,span*2,.38,2.6,ink,true)
  box(0,2.61,2.62,span*2,.38,.04,'#252931')
  for(let i=-15;i<=15;i++)box(i*.68,2.825,1.3,.045,.05,2.6,'#505760')
  for(const x of [-8,-4,0,4,8])lamp(x,1.22,2.37)
  for(const x of [-1.6,0,1.6])lamp(x,-1.45,2.75)
  for(const x of [-2.12,-1.22,.32,1.2,2.08]){
    const z=-2.86
    box(x,.08,z,.7,.16,.68,blue)
    box(x,.61,z,.61,.9,.56,white)
    box(x,1.5,z,.61,.88,.44,white)
    box(x,1.5,z+.238,.54,.8,.036,ink)
    box(x,1.51,z+.262,.47,.70,.012,'#395167')
    box(x,1.42,z+.273,.14,.14,.01,'#97b5c0')
    box(x,.77,z+.3,.49,.15,.04,ink)
    box(x,.69,z+.37,.54,.04,.18,dark)
    for(const k of [-1,1])box(x+k*.15,.99,z+.295,.16,.055,.03,ink)
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)
      box(x+i*.039-.039,.875+j*.028,z+.293,.031,.019,.026,dark)
    barrier(x,z,.70,.68,1.94)
    contacts.push({x,y:.69,z:z+.40,w:.54,h:.04,d:.12})
    const l=x-.35,r=x+.35
    footprints.push({kind:'furniture',points:[[l,z-.34],[r,z-.34],[r,z+.34],[l,z+.34]]})
    obstacles.push([x,0,z,.70,1.94,.68],[x,.67,z+.40,.54,.04,.12])
  }
  features.push({id:key+'-service',x:.32,z:-1.60,kind:'service',name:'Ticket machines',to:[]})
  let ground,floor
  const at=(x,z)=>ground(...world(x,z))
  function apron(x,z){
    const t=Math.max(Math.min(1,z/5),Math.min(1,Math.max(0,(Math.abs(x)-span)/2)))
    return floor+(at(x,z)+.015-floor)*t
  }
  const inside=(x,z)=>Math.abs(x)<=half&&z<=0&&z>=-depth
  const art={id:key,entryId:key+'-west',door,approach:7,pitch:-.06,
    wall(){},roof(){return false},splitContact:()=>true,
    components:[{id:'windows',glass:true,lightSource:false},...lampPositions.map((position,i)=>({
      id:'spot-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'G',color:'#ffe4bf',control:'always',groupId:key}}))],
    paved(px,pz,r=0){
      const [x,z]=local(px,pz)
      return Math.abs(x)<span+2+r&&z>=-back-r&&z<5+r
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>span||z>2.6||z< -back)return false
      if(z<0&&!inside(x,z))return true
      return contacts.some(p=>p.y-p.h/2<2&&Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.d/2)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(inside(x,z))return floor
      if(z>=0&&z<5&&Math.abs(x)<=span+2)return apron(x,z)
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(z>=0||!inside(x,z)||Math.abs(y+ground(X,Z)-floor)>.65)return
      return {name,plans,id:'G',room:'Self-service tickets',x,z,planAngle:-a,obstacles,outline:true}
    },
    interior(host,{ground:sample,store,offset,solid}){
      ground=sample
      floor=sample(X,Z)+.11
      for(const x of [-span,-6,-half,0,half,6,span])for(const z of [0,1,2.5])
        floor=Math.max(floor,at(x,z)+.11)
      for(const x of [-half,0,half])floor=Math.max(floor,at(x,-depth)+.11)
      if(!store)return
      for(const p of contacts){
        const [x,z]=world(p.x,p.z),h=floor+offset.y+p.y
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.d/2,a,h-p.h/2,h+p.h/2,'wall',{noGrip:true}))
      }
    },
    drawElevation(host,{i,box:draw,quad,T,parent,signs}){
      if(i)return true
      const base=floor??host.base
      host.doors.push({...door,y:base})
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        draw(x,base+p.y,z,p.w,p.h,p.d,a,p.col)
      }
      // Close the plenum up to the original mounted roof on every build.
      const gap=(host.eave??host.base+host.height)-base-2.98
      if(gap>.001){
        const [u,v]=world(0,-back/2)
        draw(u,base+2.98+gap/2,v,2*span,gap,back,a,ink)
      }
      if(ground){
        const pt=(x,z)=>{const [u,v]=world(x,z);return [u,apron(x,z),v]}
        for(let j=-2;j<22;j++)for(let k=0;k<10;k++){
          const edge=n=>n<0?n-span:n>20?span+n-20:span*(n/10-1)
          const l=edge(j),r=edge(j+1),z=k/2
          quad(pt(l,z),pt(l,z+.5),pt(r,z+.5),pt(r,z),(j+k)%2?'#bbb29f':'#c1b8a7')
        }
      }
      const root=new T.Group()
      root.position.set(X,base,Z)
      root.rotation.y=a
      parent.add(root)
      const geo=new T.BoxGeometry(),mat=new T.MeshStandardMaterial({
        color:0xc4d8de,transparent:true,opacity:.28,depthWrite:false,roughness:.18})
      const panes=new T.InstancedMesh(geo,mat,glass.length)
      glass.forEach((p,n)=>panes.setMatrixAt(n,new T.Matrix4().makeScale(p.w,p.h,p.d).setPosition(p.x,p.y,p.z)))
      panes.addEventListener('dispose',()=>{geo.dispose();mat.dispose()})
      root.add(panes)
      for(const [x,y,z] of lampPositions)if(Math.abs(x)<.1){
        const light=new T.PointLight(0xffe4bf,11,6,2)
        light.position.set(x,y-.04,z)
        root.add(light)
      }
      for(const [x,title] of [[-6.52,'매표소 · Tickets'],[0,'무인발권기 · Ticket machines'],[6.52,'매표소 · Tickets']]){
        const [u,v]=world(x,2.645)
        signs.push({name:title,engraved:true,theme:{tint:'#fff1c4'},plaque:base+2.61,
          letterHeight:.18,projection:.012,front:{a:u,c:v,nx:S,nz:C,l:5}})
      }
      return true
    }}
  Object.assign(b,handmade,{name,campusArt:art,anchor:door,height:3.55,levels:1,
    shape:'flat',pitched:false,unknown:false,colour:bronze,tile:dark})
  return art
}
