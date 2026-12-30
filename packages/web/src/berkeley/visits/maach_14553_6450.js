// mAAch ecute Kanda Manseibashi, reviewed 2026-12-28. 1F east excerpt.
// 2022 station 110th anniversary plan and current operator plan:
// https://www.ecute.jp/resouces/campaign/2441/pdf/f95d7dee3536cf97b65fa44a23de4351.pdf
// https://www.ecute.jp/maach/shop/floormap
// https://www.ecute.jp/resouces/station/maach/svg/18/f4d29ae1f6dba15a7cb2f89438156cf5.svg
// S1 to N3, east through N2 to Manseibashi Porch and open deck.
// https://files.tofugu.com/articles/travel/2019-02-05-maach-ecute/maach-ecute-first-impressions-3.jpg
// https://www.fashion-headline.com/images/migration/2013/09/1dd61a3781fab4220db4451932b7f18b.jpg
// https://svcstrg.cld.navitime.jp/travelguide/p13090005/p13090005_02.jpg
// https://svcstrg.cld.navitime.jp/travelguide/p13090005/p13090005_01.jpg
// https://cdn.4travel.jp/img/thumbnails/imk/travelogue_pict/31/63/56/650x_31635632.jpg?updated_at=1386508632
// Arch, corridor and deck views. Opening positions within bays, portal widths,
// hinge travel, vault, bench, grade, rail clearances and materials estimated.
// No tenant fitouts, western continuation, 1912/1935 stairs or upper access.
// Street View and current opening state unverified. OSM contributors via
// OpenFreeMap 20261220_080001_pt 14/14553/6450. Rail 287281100 and yard
// 1712251320. The separate narrow upper footprint stops 8 m west of S1.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {LANTERN} from '../../characters/look/palette.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='maach-east',name='mAAch ecute 神田万世橋'
const brick='#974e39',stone='#bbb2a5',wood='#93603b',iron='#34343a',tile='#815035'
const signs=[-1,1]
export function apply(data,frame,key,i,j){
  if(i!==14553||j!==6450)return
  const pt=(x,z)=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+z/4096)/16384)))*180/Math.PI,
    (i+x/4096)*360/16384-180)
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.protected||h.authored||h.campusArt||h.profile||h.model||h.part||h.lift||
      h.residence||h.tiered||h.edited||h.detailTier===1||h.rim?.length!==1)continue
    const r=h.rim[0],index=p=>r.findIndex(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<.85)
    const a=index(pt(268,3071)),b=index(pt(447,3210)),n=index(pt(496,3158))
    const w=index(pt(175,2917)),e=index(pt(477,3183))
    if([a,b,n,w,e].includes(-1))continue
    const next=k=>(k+1)%r.length
    if(!(next(a)===b||next(b)===a)||!(next(w)===n&&next(n)===e||next(e)===n&&next(n)===w))continue
    const yaw=Math.atan2(r[a][1]-r[b][1],r[b][0]-r[a][0]),c=Math.cos(yaw),s=Math.sin(yaw)
    const ox=r[b][0]-19*c,oz=r[b][1]+19*s
    const at=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
    const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
    // Restore the open porch in the generalized roof polygon.
    const [nx,nz]=local(...r[n]),[wx,wz]=local(...r[w]),[ex,ez]=local(...r[e])
    const end=14,back=nz+(wz-nz)*(end-nx)/(wx-nx),line=-25
    if(back> -33||back< -36||ez<line||nx<20)return
    // Rectify only the two north bays to the deck joint. Keep the western
    // river edge and both corners of the porch cut in either winding.
    const cut=[at(-4.4,back),at(end,back),at(end,line),at(nx+(ex-nx)*(line-nz)/(ez-nz),line)]
    if(next(n)===w)cut.reverse()
    const ring=[...r.slice(0,n),...cut,...r.slice(n+1)]
    const south=ring.indexOf(next(a)===b?r[a]:r[b]),east=n+1,river=n+(next(n)===w?2:0)
    const art=arcade(at,local,yaw,ring,south,east,back,end,river)
    Object.assign(h,handmade,{name,anchor:art.door,campusArt:art,rim:[ring],shape:'flat',
      height:5,unknown:false,pitched:false,colour:brick,tile:iron})
    const covers=(x,z)=>{
      const [u,v]=local(x,z)
      return u>=-4.4&&u<=22&&v>=back-2.4&&v<=0
    }
    const span={
      railFloor(ground,x,z){
        const [u,v]=local(x,z),gap=Math.max(0,-6-u,u-23,back-v,v)
        return gap>52?-Infinity:ground(ox,oz)+6.25-.12*gap
      },
      bearing(ground,x,z){return covers(x,z)?ground(ox,oz)+5.12:ground(x,z)-.5}
    }
    for(const block of data.cells.values()){
      for(const [x,z,,,,,,route] of block.rails){
        if(route?.kind==='rail'&&route.bridge&&!route.stationSpan&&covers(x,z))route.stationSpan=span
      }
      if(block.trees)block.trees=block.trees.filter(([x,z])=>!art.paved(x,z))
    }
    if(data.mask){
      const prior=data.mask.paving
      data.mask.paving=(x,z)=>art.paved(x,z)||!!prior?.(x,z)
    }
    return
  }
}

function arcade(at,local,yaw,ring,south,east,back,end,river){
  const span=1.26,thickness=.08,clear=2*span-thickness
  const [dx,dz]=at(0,0),entryId=id+'-south',exitId=id+'-porch'
  const door={id:entryId,x:dx,z:dz,normal:yaw,length:clear,primary:true,doorType:'hinged',glazedEntry:true}
  const [px,pz]=at(end,-30)
  const porch={id:exitId,x:px,z:pz,normal:yaw+Math.PI/2,length:clear,doorType:'hinged',glazedEntry:true}
  const rooms=[],features=[],footprints=[],obstacles=[],pieces=[],hits=[],panes=[],lights=[]
  const plan={building:id,id:'1',floorLabel:'1F',revision:2,y:0,partial:true,estimated:true,
    source:'https://www.ecute.jp/maach/shop/floormap',trainingEligible:false,mapOrigin:'generated-collision',
    rooms,features,footprints,doors:[[0,0,clear,0],[0,-25,4.8,0],[4.4,-30,0,3],[end,-30,0,clear]],
    windows:[],stairs:[],lifts:[],screens:[],cuts:[],furniture:[]}
  const plans=[plan]
  function room(key,name,x,z,w,d){
    rooms.push({id:id+'-'+key,name,x,z,w,d,kind:'hall',estimated:true})
  }
  room('s1','S1',-2.4,-25,4.8,25)
  room('n3','N3',-4.4,back,8.8,-25-back)
  room('n2','N2',4.4,back,end-4.4,-25-back)
  for(const [key,x,z,label] of [[entryId,0,0,'South Corridor'],[exitId,end,-30,'Manseibashi Porch']])
    features.push({id:key,kind:'exit',publicEntry:true,outdoors:true,to:[],x,z,name:label})
  function add(x,z,w,d,lo,hi,color,kind=''){
    if(color==='glass')panes.push([x,z,w,d,lo,hi])
    else if(color)pieces.push([x,z,w,d,lo,hi,color])
    if(!kind)return
    hits.push([x,z,w,d,lo,hi,kind])
    if(kind!=='wall'||lo>1.9||hi<.1)return
    for(const r of rooms){
      const a=Math.max(x-w/2,r.x),b=Math.min(x+w/2,r.x+r.w)
      const m=Math.max(z-d/2,r.z),n=Math.min(z+d/2,r.z+r.d)
      if(b-a<.001||n-m<.001)continue
      obstacles.push([(a+b)/2,lo,(m+n)/2,b-a,hi-lo,n-m])
      footprints.push({kind:hi<1?'furniture':'partition',points:[[a,m],[b,m],[b,n],[a,n]]})
    }
  }
  const wall=(x,z,w,d,h,color,lo=0)=>add(x,z,w,d,lo,h,color,'wall')
  const slab=(a,b,m,n,color)=>{
    add((a+b)/2,(m+n)/2,b-a,n-m,-.38,0,color,'roof')
  }
  slab(-2.5,2.5,-25,0,wood)
  slab(-4.5,end,back,-25,wood)
  slab(end,22,back,-25,tile)
  slab(-4.5,22,back-2.4,back,tile)
  for(let k=1;k<20;k++)add(-2.5+k*.25,-12.5,.009,25,0,.003,tile)
  for(let z=back+.2;z< -25;z+=.22)add(8.75,z,26.5,.012,0,.003,iron)
  for(let n=1;n<12;n++)add(8.75,back-.2*n,26.5,.01,0,.003,iron)
  // Vault spring lines stop outside the 2.6 m centre opening.
  for(const k of signs){
    wall(k*2.48,-12.5,.16,25,4.8,stone)
    wall(k*3.4,-25,2,.18,4.8,brick)
    wall(k*2.95,0,1.1,.4,5,brick)
    for(let j=0;j<25;j++){
      add(k*2.95,.215,1.1,.034,j*.2,j*.2+.013,stone)
      add(k*(2.73+.4*(j%2)),.215,.014,.034,j*.2,j*.2+.19,stone)
    }
    wall(k*1.85,0,1.1,.05,2.7,'glass')
    // Fixed jambs. The four glazed panels have their own moving contacts.
    wall(k*1.28,0,.04,.08,2.65,iron)
    wall(end,-30+k*1.28,.08,.04,2.65,iron)
    plan.windows.push([k*1.85,0,1.1,0])
  }
  for(const x of [4.4,end]){
      const d=x===end?1.3:1.5
      for(const [m,n] of [[back,-30-d],[-30+d,-25]])wall(x,(m+n)/2,.24,n-m,4.85,stone)
      for(const k of signs)for(let j=0;j<8;j++){
        const low=2.92-.95*(j/8)**2
        wall(x,-30+k*d*(j+.5)/8,.3,d/8,4.85,iron,Math.max(2.68,low))
      }
  }
  for(let j=-12;j<=12;j++){
    const x=j*.192,h=2.75+1.57*Math.sqrt(1-(j/12.5)**2)
    wall(x,-12.5,.192,25,4.84,stone,h)
    wall(x,.08,.192,.29,5,brick,h+.18)
    add(x,.11,.192,.36,h,h+.18,stone)
    add(x,0,.192,.04,2.7,h,'glass')
  }
  wall(0,0,4.8,.14,2.76,iron,2.66)
  wall(0,.32,3.15,.75,3.08,iron,2.76)
  // Brick spandrels and stone reveals on the porch-facing bay.
  for(const k of signs)for(let n=0;n<20;n++){
    const y=n*.19,z=-30+k*2.08
    add(end+.135,z,.04,1.42,y,y+.18,n%3?brick:'#a45a44')
    add(end+.16,-30+k*(1.74+.58*(n%2)),.02,.016,y,y+.18,stone)
  }
  // JR East Design, p014. Window walls under the rail deck, not exits.
  // https://www.jred.co.jp/projects/p014_en.html
  // https://thegate12.com/tw/article/218
  for(const [west,limit] of [[-4.4,4.4],[4.4,end]]){
    const x=(west+limit)/2,width=limit-west,r=3.36
    for(const k of signs){
      const w=width/2-r,u=x+k*(r+w/2)
      wall(u,back,w,.36,5,brick)
      for(let i=1;i<25;i++)add(u,back-.187,w,.014,i*.2,i*.2+.012,stone)
    }
    wall(x,back,2*r,.24,.22,iron)
    plan.windows.push([x,back,2*r,0])
    for(let j=0;j<16;j++){
      const pitch=2*r/16,t=x-r+(j+.5)*pitch
      const top=2.16+1.96*Math.sqrt(1-((t-x)/r)**2)
      wall(t,back,pitch,.32,5,brick,top+.18)
      add(t,back,pitch,.37,top,top+.18,j%2?brick:'#ae6044')
      wall(t,back,pitch,.04,top,'glass',.22)
      if(j%2===0)add(t-pitch/2+.026,back,.052,.095,.22,top,iron)
    }
    for(const h of [1.03,2.08])add(x,back,2*r,.09,h,h+.065,iron)
    // Shallow displays on the river side leave the transverse aisle clear.
    // https://www.enjoytokyo.jp/article/111015/
    const v=back+1.04
    wall(x,v,2.28,.78,.87,null)
    add(x,v,2.28,.78,.79,.87,wood)
    for(const k of signs){
      add(x+k*.97,v,.085,.69,0,.79,iron)
      for(let j=-2;j<=2;j++){
        const u=x+j*.40,z=v+k*.18,h=.1+.045*((j+3+k)%3)
        add(u,z,.32,.28,.87,.87+h,j%2?stone:tile)
        add(u,z,.33,.29,.87+h,.89+h,k<0?wood:iron)
      }
    }
  }
  wall(-4.4,(back-25)/2,.2,-25-back,4.8,stone)
  wall(9.2,-25,9.6,.22,4.8,brick)
  add(4.8,(back-25)/2,18.4,-25-back,4.5,4.75,stone,'roof')
  wall(8.75,back-2.34,26.5,.06,1.18,'glass')
  add(8.75,back-2.34,26.5,.09,1.18,1.25,iron)
  for(let x=-4.4;x<22;x+=1.32)add(x,back-2.34,.06,.1,0,1.18,iron)
  wall(-4.44,back-1.2,.08,2.4,1.2,'glass')
  // Low timber seat against the south return of the porch.
  wall(18,-25.58,2.78,.52,.5,wood,.4)
  for(const x of [17,19])add(x,-25.58,.12,.38,0,.4,iron)
  for(const z of [-2,-7,-12,-17,-22])lights.push([0,3.5,z])
  for(const x of [0,9])lights.push([x,3.5,-30])
  for(const [x,y,z] of lights){
    add(x,z,.83,.22,y-.05,y+.05,LANTERN)
    add(x,z,.04,.04,y+.05,z===-30?4.5:4.32,iron)
  }
  let ground,floor,origin,last,toe
  const landing=1.35,run=3
  const approachY=z=>floor+(toe-floor)*Math.max(0,(z-landing)/(run-landing))
  // Approach independently at each existing portal. X runs along the sill,
  // Z points outside. The porch normal is 90 degrees from the street normal.
  const pairs=[{x:0,z:0,angle:0},{x:end,z:-30,angle:Math.PI/2}]
  // The map stores floor-local centre, bottom and full axis-aligned sizes.
  // Keep each registered row live even while a map is already open.
  function bounds(p,l,t,row){
    const a=l.k*t*Math.PI/2,theta=p.angle+a
    const c=Math.cos(theta),s=Math.sin(theta)
    row[0]=p.x+l.k*span*(Math.cos(p.angle)-c/2)
    row[2]=p.z+l.k*span*(s/2-Math.sin(p.angle))
    row[3]=span*Math.abs(c)+thickness*Math.abs(s)
    row[5]=span*Math.abs(s)+thickness*Math.abs(c)
    return a
  }
  const opened=obstacles.slice()
  for(const p of pairs){
    p.open=0
    p.leaves=signs.map(k=>{
      const l={k,bounds:[0,.02,0,0,2.63,0]}
      const folded=l.bounds.slice()
      bounds(p,l,1,folded)
      opened.push(folded)
      obstacles.push(l.bounds)
      return l
    })
  }
  // Diagnostics may check full passage only for installed moving pairs.
  // Live map and collision never substitute the review position.
  const reviewObstacles=()=>pairs.every(p=>p.leaves.every(l=>l.hit&&l.group?.parent))
    ?opened:obstacles
  function pose(p,l){
    const a=bounds(p,l,p.open,l.bounds),theta=p.angle+a
    l.c=Math.cos(theta);l.s=Math.sin(theta)
    l.x=l.bounds[0];l.z=l.bounds[2]
    if(l.group)l.group.rotation.y=a
    if(l.hit){
      const [u,v]=at(l.x,l.z)
      Object.assign(l.hit,{x:u+origin.x,z:v+origin.z,c:Math.cos(yaw+theta),s:Math.sin(yaw+theta)})
    }
  }
  for(const p of pairs)for(const l of p.leaves)pose(p,l)
  function tickEntry(u,v){
    const [x,z]=local(u,v),now=performance.now(),step=Math.min(.16,(now-(last??now))*.002)
    last=now
    for(const p of pairs){
      const across=p.angle?z-p.z:x,depth=p.angle?x-p.x:z
      const open=Math.abs(across)<2.75&&Math.abs(depth)<(p.open?4.4:3.9)
      const next=Math.max(0,Math.min(1,p.open+(open?step:-step)))
      if(next===p.open)continue
      p.open=next
      for(const l of p.leaves)pose(p,l)
    }
  }
  function leafAt(x,z){
    for(const p of pairs)for(const l of p.leaves){
      const a=x-l.x,b=z-l.z
      if(Math.abs(a*l.c-b*l.s)<=span/2+1e-8&&Math.abs(a*l.s+b*l.c)<thickness/2)return true
    }
    return false
  }
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  const outside=(x,z)=>x>=end&&x<=22&&z>=back&&z<=-25||x>=-4.5&&x<=22&&z>=back-2.4&&z<=back
  const blocked=(x,z)=>leafAt(x,z)||hits.some(([u,v,w,d,lo,hi,kind])=>kind==='wall'&&lo<1.9&&hi>.1&&
    Math.abs(x-u)<w/2&&Math.abs(z-v)<d/2)
  function flanks(i,draw){
    if(i!==south&&i!==east&&i!==river)return false
    const [a,b]=local(...ring[i]),[u,v]=local(...ring[(i+1)%ring.length])
    if(i===south){
      draw(a,b,Math.sign(a)*3.5,0)
      draw(Math.sign(u)*3.5,0,u,v)
    }
    return true
  }
  return {id,door,entryId,plans,tickEntry,approach:4,wall(){},roof(){return false},
    components:[{id:id+'-glass',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:id+'-lamp-'+i,lightSource:true,glass:false,light:{position,floorId:'1',kind:'lamp',
        groupId:id,control:'always',color:'#ffe2b6'}}))],
    paved(u,v){
      const [x,z]=local(u,v)
      return !!locate(x,z)||outside(x,z)||Math.abs(x)<3.5&&z>=0&&z<=5
    },
    splitContact(i,line){return flanks(i,(a,b,u,v)=>line(...at(a,b),...at(u,v)))},
    blockedAt(u,v){
      const [x,z]=local(u,v)
      if(blocked(x,z))return true
      if(locate(x,z)||outside(x,z)||Math.abs(x)<clear/2&&Math.abs(z)<1e-8)return false
      let yes=false
      for(let i=0,j=ring.length-1;i<ring.length;j=i++){
        const [a,b]=ring[i],[c,d]=ring[j]
        if((b>v)!==(d>v)&&u<a+(c-a)*(v-b)/(d-b))yes=!yes
      }
      return yes
    },
    walkAt(u,v){
      if(floor==null)return
      const [x,z]=local(u,v)
      if(locate(x,z)||outside(x,z))return floor
      if(z>=0&&z<=run&&Math.abs(x)<=2.4)return approachY(z)
    },
    mapAt(u,v,y){
      if(floor==null||!Number.isFinite(y))return
      const [x,z]=local(u,v),room=locate(x,z)
      if(!room||z>=0||x>=end||blocked(x,z)||Math.abs(y+ground(dx,dz)-floor)>1.15)return
      return {name,building:id,plans,id:'1',room:room.name,x,z,planAngle:-yaw,obstacles,reviewObstacles,
        partial:true,estimated:true,outline:true,trainingEligible:false}
    },
    interior(h,ctx){
      ground=ctx.ground
      floor=ground(dx,dz)+.1
      toe=ground(...at(0,run))+.012
      const {store,offset,solid}=ctx
      origin=offset
      for(const p of pairs)for(const l of p.leaves){
        l.hit=null
        if(!store)continue
        const [x,z]=at(l.x,l.z)
        l.hit=store.add(solid(offset.x+x,offset.z+z,span/2,thickness/2,yaw+p.angle,
          offset.y+floor+.02,offset.y+floor+2.65,'smooth',{noGrip:true,sweepRadius:2.7}))
        pose(p,l)
      }
      if(!store)return
      for(const [x,z,w,d,lo,hi,kind] of hits){
        const [a,b]=at(x,z),y=offset.y+floor
        store.add(solid(offset.x+a,offset.z+b,w/2,d/2,yaw,y+lo,y+hi,kind,
          {noGrip:true,crossbar:lo>=2&&kind==='wall'}))
      }
    },
    drawElevation(h,{i,box,quad,T,parent,top,base}){
      const y=floor??base
      const panel=(a,b,u,v)=>{
        const p=(x,z,t)=>{const [m,n]=at(x,z);return [m,t,n]}
        quad(p(a,b,top),p(u,v,top),p(u,v,base-6),p(a,b,base-6),brick)
      }
      if(!flanks(i,panel))return false
      if(i!==south)return true
      h.doors.push({...door,y},{...porch,y})
      if(floor!=null){
        const point=(x,z)=>{const [a,b]=at(x,z);return [a,approachY(z),b]}
        for(const [a,b] of [[0,landing],[landing,run]]){
          for(let k=-3;k<3;k++){
            const l=k*.8,r=(k+1)*.8
            quad(point(l,a),point(l,b),point(r,b),point(r,a),k%2?stone:'#ada699')
          }
        }
      }
      if(ground)bindVisitSlab(ground,parent,[dx,dz,Math.cos(yaw),Math.sin(yaw)],
        [[-2.46,2.46,.005,25],[-4.45,21.98,25,-back+2.38]])
      for(const [x,z,w,d,lo,hi,color] of pieces){
        const [u,v]=at(x,z)
        box(u,y+(lo+hi)/2,v,w,hi-lo,d,yaw,color)
      }
      const geo=new T.BoxGeometry(),glass=new T.MeshStandardMaterial({
        color:0xb8d0d3,transparent:true,opacity:.27,roughness:.16,depthWrite:false})
      const steel=new T.MeshStandardMaterial({color:iron,roughness:.4,metalness:.35})
      for(const p of pairs){
        const [u,v]=at(p.x,p.z),root=new T.Group()
        root.position.set(u,y,v);root.rotation.y=yaw+p.angle
        parent.add(root)
        for(const l of p.leaves){
          const leaf=l.group=new T.Group(),mid=-l.k*span/2
          leaf.position.x=l.k*span;root.add(leaf)
          function strip(x,h,w,t,d,material){
            const m=new T.Mesh(geo,material)
            m.scale.set(w,t,d);m.position.set(x,h,0);leaf.add(m)
          }
          strip(mid,1.335,span-.12,2.49,.028,glass)
          for(const k of signs){
            strip(mid+k*(span-.06)/2,1.335,.06,2.63,thickness,steel)
            strip(mid,1.335+k*1.28,span-.12,.07,thickness,steel)
          }
          pose(p,l)
        }
      }
      for(const [x,z,w,d,lo,hi] of panes){
        const [u,v]=at(x,z),m=new T.Mesh(geo,glass)
        m.position.set(u,y+(lo+hi)/2,v);m.scale.set(w,hi-lo,d);m.rotation.y=yaw
        parent.add(m)
      }
      for(const [x,h,z] of lights){
        const [u,v]=at(x,z),lamp=new T.PointLight(0xffe2b6,17,8,2)
        lamp.position.set(u,y+h,v);parent.add(lamp)
      }
      const [u,v]=at(18,-25.58)
      if(origin)addBench(parent,new T.Matrix4().makeRotationY(yaw+Math.PI).setPosition(u,y,v),origin)
      return true
    }}
}
