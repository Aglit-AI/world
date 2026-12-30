// map-ref: q836531-hawa-f1
// Hawa Mahal, Jaipur. Research 2026-12-28. OSM contributors via
// OpenFreeMap 20261220_080001_pt 14/11642/6918, feature 14602073.
// https://www.aayojan.edu.in/jaipur/wp-content/uploads/2024/08/Best-Practice-1.pdf
// PDF 68 ground plan, 69 roof, 70–71 sections 22/44/55/77 and ramp.
// Registered to both court voids, west ticket gate and east street edge.
// Local x east along entry, z south. Open bays, rises and glass palette
// estimated. No access inferred to shops, offices or upper ramp landings.
// https://art-facts.com/wp-content/uploads/2022/01/Hawa-Mahal-courtyard.jpg.webp
// https://www.traveladventures.org/countries/india/images/hawa-mahal05.jpg
// https://cdn.shopify.com/s/files/1/1194/1498/files/Hawa_Mahal_015.jpg?v=1674332587
// https://commons.wikimedia.org/wiki/File:Hawa_Mahal_east_facade_(14-07-2022).jpg
// https://i0.wp.com/somanytraveltales.com/wp-content/uploads/2023/11/Hawa-Mahal-illuminated-scaled.jpg
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='q836531-hawa',name='Hawa Mahal',yaw=-Math.atan(.25)
const c=Math.cos(yaw),s=Math.sin(yaw)
const rose='#c66c51',red='#984b3c',ivory='#ffebc8',ochre='#dca765',sand='#edcc90'
const timber='#583427',green='#265751',rise=.52,H=4.2
export function apply(data,frame,key,i,j){
  if(i!==11642||j!==6918)return
  const [X,Z]=frame.position(26.92394,75.82672)
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[c*(x-X)-s*(z-Z),s*(x-X)+c*(z-Z)]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.protected||b.model||b.part||b.lift||b.profile||b.residence||b.tiered)continue
    if(b.rim?.length!==3)continue
    const rings=b.rim.map(r=>r.map(p=>local(...p)))
    const hit=(r,x,z)=>r.some(([a,d])=>Math.hypot(a-x,d-z)<1.35)
    if(![[18,-28],[17.5,46],[-37,-11.6],[-38,82]].every(p=>hit(rings[0],...p)))continue
    if(!rings.slice(1).some(r=>hit(r,-33.6,-2.6)&&hit(r,-18.7,17.8))||
       !rings.slice(1).some(r=>hit(r,-10.9,-8.3)&&hit(r,6.3,12.1)))continue
    const outer=rings[0]
    // Start at the west jamb. Stitch both holes into the outer boundary
    // through the surveyed gate cuts. Otherwise the generic inner rings
    // draw opaque walls and contacts even with a custom outer elevation.
    const start=outer.findIndex(([x,z])=>Math.hypot(x+37,z+11.6)<1.35)
    const outline=outer.slice(start).concat(outer.slice(0,start))
    if(outline[1][1]>20)outline.splice(1,outline.length-1,...outline.slice(1).reverse())
    const gate=-37.24
    const rim=[[gate,6.7],...outline,[gate,9.3],[-33.5,9.3],[-33.5,18],[-18.7,18],
      [-18.7,3.25],[-10.8,3.25],[-10.8,12],[6.4,12],[6.4,-8.2],[-10.8,-8.2],
      [-10.8,.75],[-18.7,.75],[-18.7,-2.5],[-33.5,-2.5],[-33.5,6.7]]
    const art=palace(world,local,gate,outline)
    Object.assign(b,handmade,{name,rim:[rim.map(p=>world(...p))],height:H+rise,levels:1,
      anchor:art.door,shape:'flat',pitched:false,unknown:false,colour:rose,tile:sand,campusArt:art})
    return
  }
}

function palace(world,local,gate,outline){
  const [gx,gz]=world(gate,8)
  const door={x:gx,z:gz,normal:yaw-Math.PI/2,primary:true,length:2.6}
  const pieces=[],blocks=[],panes=[],lamps=[],seats=[],rooms=[],doors=[],features=[]
  const part=(x,z,w,d,lo,hi,color,turn=0)=>pieces.push([x,z,w,d,lo,hi,color,turn])
  function solid(x,z,w,d,lo,hi,color,turn=0){
    blocks.push([x,z,w,d,lo,hi,turn])
    part(x,z,w,d,lo,hi,color,turn)
  }
  function room(title,x,z,w,d,kind='hall'){
    rooms.push({id:id+'-'+rooms.length,name:title,x,z,w,d,kind})
  }
  function marker(x,z,title,kind){
    features.push({id:id+'-'+features.length,name:title,x,z,kind,to:[],outdoors:kind==='exit',publicEntry:kind==='exit'})
  }
  // Shell follows the mapped wings including the offset southern tail.
  // The east gallery has an independent pierced screen below its upper bays.
  const boundary=[[gate,6.7],...outline,[gate,9.3]]
  for(let k=1;k<boundary.length;k++){
    const [x,z]=boundary[k-1],[u,v]=boundary[k]
    if(x>17&&u>17)continue
    solid((x+u)/2,(z+v)/2,Math.hypot(u-x,v-z),.34,-1,H,ochre,-Math.atan2(v-z,u-x))
  }
  function wall(x,a,b,col=sand){solid(x,(a+b)/2,.34,b-a,0,H,col)}
  function cross(z,a,b,col=sand){solid((a+b)/2,z,b-a,.34,0,H,col)}
  function arch(x,z,width,across=false,col=ivory){
    // A scalloped intrados above a clear opening. Only the lintel is solid.
    const run=(q,w,bottom,top,color)=>part(x+(across?q:0),z+(across?0:q),
      across?w:.43,across ? .43 : w,bottom,top,color)
    solid(x,z,across?width:.39,across ? .39 : width,3.54,H,col)
    for(let k=-7;k<=7;k++){
      const u=k/7.5,h=2.51+.94*Math.sqrt(1-u*u)+.07*Math.cos(5*Math.PI*u)
      run(u*width/2,width/15,h,3.55,col)
      run(u*width/2,width/15,h-.08,h,ochre)
    }
  }
  function portal(x,z,w,leaf=false){
    doors.push([x,z,0,w])
    arch(x,z,w)
    for(const k of [-1,1]){
      part(x,z+k*(w/2+.12),.55,.23,0,3.6,ivory)
      if(!leaf)continue
      // Parked open against the two ticket passage reveals.
      solid(x+.69,z+k*(w/2-.08),1.3,.13,0,2.48,timber)
      for(const h of [.32,1.18,2.17])part(x+.69,z+k*(w/2-.16),1.25,.04,h,h+.085,'#bc9047')
    }
  }
  // People's Court, ticket passage and covered south verandah.
  room('Hawa Mahal',gate,6.7,-33.5-gate,2.6)
  room("People’s Court",-33.5,-2.5,14.8,20.5,'court')
  room('Verandah',-33.5,18,14.8,5.6)
  marker(gate,8,name,'exit')
  for(const x of [gate,-33.5]){
    portal(x,8,2.6,x===gate)
    if(x!==gate){wall(x,-2.5,6.7);wall(x,9.3,23.6)}
  }
  // Paired stone jambs, red canopy and low crenellated screen at the
  // ticket gate, estimated from the entrance sketch on sheet 70.
  for(const side of [-1,1]){
    const z=8+side*1.84
    solid(gate-.16,z,.73,.64,-rise,H,rose)
    for(const y of [.18,.46,2.77,3.5])part(gate-.16,z,.88,.83,y,y+.12,ivory)
    for(let i=0;i<4;i++)part(gate-.16,z,.85-.16*i,.85-.16*i,H+.13*i,H+.13*(i+1),ochre)
  }
  part(gate-.12,8,1.43,4.85,3.64,3.8,red)
  part(gate-.12,8,1.48,4.88,3.8,3.88,ivory)
  for(let i=-3;i<=3;i++)part(gate,8+i*.54,.34,.42,H,H+.26,rose)
  cross(6.7,gate,-33.5);cross(9.3,gate,-33.5)
  cross(-2.5,-33.5,-18.7);cross(23.6,-33.5,-18.7)
  wall(-18.7,-2.5,.75);wall(-18.7,3.25,23.6)
  function arcade(x,z,length,n,across=false){
    const gap=length/n
    for(let i=0;i<=n;i++){
      const a=x+(across?gap*i:0),b=z+(across?0:gap*i)
      solid(a,b,.38,.38,0,3.54,ivory)
      for(const h of [0,.28,2.32,2.48])part(a,b,.5,.5,h,h+.13,ochre)
      if(i<n)arch(a+(across?gap/2:0),b+(across?0:gap/2),gap,across)
    }
  }
  arcade(-33.5,18,14.8,5,true)
  // Passage between the two courts. Keep the sightline off the west gate axis.
  room('Hawa Mahal',-18.7,.75,6.1,2.5)
  portal(-18.7,2,2.5);portal(-12.6,2,2.5)
  for(const z of [.75,3.25])cross(z,-18.7,-12.6)
  for(const x of [-12.6,8]){
    wall(x,-8.2,.75);wall(x,3.25,12)
  }
  for(const z of [-8.2,12])cross(z,-12.6,8)
  arcade(-10.8,-8.2,20.2,9);arcade(6.4,-8.2,20.2,9)
  room('Verandah',-12.6,-8.2,1.8,20.2)
  room('King’s Court',-10.8,-8.2,17.2,20.2,'court')
  room('Verandah',6.4,-8.2,1.6,20.2)
  // Fountain curb and basin. Water stays inside the rim.
  solid(-2,2,6.5,6.5,0,.16,'#c2a987')
  part(-2,2,5.92,5.92,.16,.21,'#618989')
  for(const k of [-1,1]){
    solid(-2+k*3.1,2,.3,6.5,.16,.44,ivory)
    solid(-2,2+k*3.1,5.9,.3,.16,.44,ivory)
  }
  solid(-2,2,.48,.48,.16,.87,ochre)
  part(-2,2,1,1,.87,.98,ivory)
  // Stone seats on the covered court edge, away from all three thresholds.
  for(const [x,z] of [[-30,22.9],[-22,22.9],[10,6]]){
    seats.push([x,z])
    solid(x,z,2.78,.52,0,.52,ochre)
    part(x,z,2.8,.54,.46,.52,ivory)
  }
  // Sharad Mandir. The survey shows a central room and a perpendicular
  // gallery at the projecting window bank. Leave service spaces enclosed.
  portal(8,2,2.5)
  room('Sharad Mandir',8,-2.5,5,9,'room')
  room('Sharad Mandir',13,-2.5,4.9,9,'hall')
  for(const z of [-2.5,6.5])cross(z,8,17.9)
  arcade(13,-2.5,9,3)
  const glass=['#d6432b','#1c9980','#f2ba25','#3855b0']
  wall(17.94,-28.13,-2.5,rose);wall(17.7,6.5,46,rose)
  for(let j=0;j<3;j++){
    const z=-1+3*j,x=17.9
    solid(x,z,.42,3,0,.94,rose)
    solid(x,z,.42,3,3.3,H,rose)
    for(const k of [-1,1]){
      solid(x,z+k*1.31,.42,.38,.94,3.3,rose)
      part(x-.24,z+k*1.18,.09,.09,.94,3.34,ivory)
      part(x-.36,z+k*.95,.32,.08,1,1.91,green)
    }
    blocks.push([x,z,.06,2.24,.94,3.3,0])
    for(let u=0;u<5;u++)for(let v=0;v<5;v++){
      const a=z+(u-2)*.448,h=.94+v*.472
      if(v===4&&(u===0||u===4))part(x,a,.25,.448,h,h+.472,ivory)
      else panes.push([x,a,h+.236,v<2?'#aecaca':glass[(u+3*v+j)%4]])
      part(x,a-.21,.13,.03,h,h+.472,ivory)
      part(x,a,.13,.448,h,h+.034,ivory)
    }
    part(x,z,1.32,3.1,3.39,3.54,ivory)
  }
  // The pale, recessed courtyard arcade is distinct from the pink street
  // front. Closed niches at the two ends are not extra entrances.
  for(const z of [-8.2,12]){
    const line=z<0?z+.19:z-.19
    for(let k=0;k<9;k++){
      const x=-9.85+k*1.96
      part(x,line,1.62,.055,.25,2.86,ivory)
      part(x,line+(z<0 ? .05 : -.05),1.4,.055,.4,2.64,'#d9ba83')
    }
    part(-2,line,20.8,.65,3.59,3.75,ivory)
  }
  // Stepped street elevation from sections 44 and 77. Shallow projecting
  // niches and white lime outlines, no inferred public upper floor routes.
  for(let level=0;level<4;level++){
    const n=[15,13,9,5][level],y=H+level*3.55
    solid(15.3,2,5.2,n*2.42,y,y+3.55,rose)
    solid(15.3,2,5.6,n*2.42+.3,y+3.55,y+3.68,ivory)
    for(let j=0;j<n;j++){
      const z=2+(j-(n-1)/2)*2.42
      const front=18.12+(j%2)*.22
      part(front,z,.7,2.13,y+.27,y+2.76,rose)
      part(front,z,.93,2.29,y+.2,y+.36,ivory)
      for(const k of [-1,0,1]){
        const p=z+k*.62
        part(front+.37,p,.09,.55,y+.73,y+2.03,ivory)
        part(front+.43,p,.055,.43,y+.84,y+1.94,red)
        for(let t=0;t<3;t++)part(front+.47,p,.04,.34,y+.95+t*.33,y+1.16+t*.33,
          level===0?glass[(j+t)%4]:timber)
      }
      for(const k of [-1,1])part(front+.38,z+k*.99,.14,.13,y+.35,y+2.7,ivory)
      part(front,z,1.28,2.35,y+2.58,y+2.72,ivory)
      for(let k=0;k<5;k++)part(front,z,1.08-.13*k,2.24-.32*k,y+2.72+.15*k,y+2.87+.15*k,k===3?ivory:rose)
      part(front,z,.14,.14,y+3.47,y+3.84,'#cca04e')
      // Court-side blind bays. Night photo confirms illuminated cornices,
      // lamp locations and intensity are estimates, not glowing windows.
      part(12.66,z,.11,1.6,y+.4,y+2.76,ochre)
      part(12.59,z,.08,1.23,y+.48,y+2.4,green)
      if(level===0&&j%3===1){
        part(front+.62,z,.2,.45,y+.32,y+.52,timber)
        lamps.push([front+.62,y+.54,z])
      }
    }
  }
  // One small night-controlled batch for the five uplights.
  const components=lamps.map((position,i)=>({id:id+'-spot-'+i,lightSource:true,glass:false,
    light:{kind:'lamp',position,floorId:'1',color:'#ffd095',control:'dusk',groupId:id}}))
  const floorBlocks=blocks.filter(([, , , ,lo,hi])=>lo<2.15&&hi>0)
  const furniture=floorBlocks.filter(([x,z,,, , ,a])=>!a&&x>=gate&&x<=18&&z>=-8.2&&z<=23.6)
    .map(p=>p.slice(0,4))
  const footprints=furniture.map(([x,z,w,d])=>({kind:'partition',points:[
    [x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]}))
  const plan={building:id,id:'1',revision:2,estimated:true,trainingEligible:false,footprints,floorLabel:'F1',y:rise,rooms,doors,features,furniture,
    windows:[-1,2,5].map(z=>[17.9,z,0,2.24])}
  const plans=[plan]
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  let base,ground,origin,obstacles
  const steps=4,run=.42
  function approach(x,z){
    if(x<gate-steps*run-3||x>gate||Math.abs(z-8)>2.35)return
    if(x>=gate-steps*run)return base+rise*(steps-Math.ceil((gate-x)/run))/steps
    return base+(ground(...world(x,z))-base)*Math.min(1,(gate-steps*run-x)/3)
  }
  return {id,door,plans,entryId:id+'-west',approach:8,pitch:-.12,components,
    wall(){},splitContact:()=>true,
    mapAt(px,pz,y){
      if(base==null)return
      const [x,z]=local(px,pz),r=locate(x,z)
      if(!r||y<-.35||y>=rise+H-.21)return
      return {name,plans,obstacles,id:'1',room:r.name,x,z,planAngle:-yaw,outline:true}
    },
    walkAt(px,pz){
      if(base==null)return
      const [x,z]=local(px,pz)
      return locate(x,z)?base+rise:approach(x,z)
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(x<gate-2||x>20||z< -30||z>83)return false
      return floorBlocks.some(([a,b,w,d,,,t])=>{
        const u=x-a,v=z-b
        return Math.abs(u*Math.cos(t)-v*Math.sin(t))<w/2&&Math.abs(u*Math.sin(t)+v*Math.cos(t))<d/2
      })
    },
    interior(host,kit){
      base=host.base;origin=kit.offset;ground=kit.ground
      host.doors.push({...door,y:base+rise})
      if(!kit.store)return
      function contact(x,z,w,d,lo,hi,turn=0){
        const [a,b]=world(x,z),y=origin.y+base+rise
        kit.store.add(kit.solid(origin.x+a,origin.z+b,w/2,d/2,yaw+turn,y+lo,y+hi,'wall'))
      }
      for(const p of blocks)contact(...p)
      // The access grid consumes axis-aligned boxes in plan metres. The
      // site's yaw cancels out. Only the perimeter strips turn locally.
      // Split these along their length so diagonal walls cannot fill rooms.
      obstacles=[]
      for(const [x,z,w,d,lo,hi,t] of floorBlocks){
        const c=Math.cos(t),s=Math.sin(t),u=Math.abs(c),v=Math.abs(s)
        const n=Math.max(1,Math.ceil(w*Math.min(u,v)/.08)),step=w/n
        for(let i=0;i<n;i++){
          const k=(i+.5)*step-w/2
          obstacles.push([x+c*k,rise+lo,z-s*k,u*step+v*d,hi-lo,v*step+u*d])
        }
      }
      for(const r of rooms){
        contact(r.x+r.w/2,r.z+r.d/2,r.w,r.d,-rise-.35,0)
        if(r.kind!=='court')contact(r.x+r.w/2,r.z+r.d/2,r.w,r.d,H-.22,H)
      }
      for(let k=0;k<steps;k++)contact(gate-(k+.5)*run,8,run,4.7,-rise-.35,-rise*(k+1)/steps)
    },
    drawElevation(b,{i,T,box,tri,parent,base:datum,night}){
      if(i)return true
      const floor=datum+rise
      const draw=(x,z,w,d,lo,hi,col,t=0)=>{
        const [a,b]=world(x,z)
        box(a,floor+(lo+hi)/2,b,w,hi-lo,d,yaw+t,col)
      }
      for(const r of rooms){
        const x=r.x+r.w/2,z=r.z+r.d/2
        draw(x,z,r.w,r.d,-rise-.35,0,r.kind==='court'?'#d6bba0':'#f0dab9')
        // Roof cuts over the two gates were only made for the wall hook.
        if(r.x===gate||r.x===-18.7)draw(x,z,r.w,r.d,H-.22,H,ochre)
      }
      for(let k=0;k<steps;k++)draw(gate-(k+.5)*run,8,run,4.7,-rise-.35,-rise*(k+1)/steps,rose)
      if(ground){
        const at=(k,z)=>{
          const x=gate-steps*run-k*.5,[a,b]=world(x,z)
          return [a,approach(x,z)+.008,b]
        }
        for(let k=0;k<6;k++){
          const a=at(k,5.65),b=at(k,10.35),d=at(k+1,5.65),e=at(k+1,10.35)
          tri(a,d,b,rose);tri(b,d,e,rose)
        }
      }
      for(const p of pieces)draw(...p)
      for(const [x,z] of seats){
        const [a,b]=world(x,z)
        if(origin)addBench(parent,new T.Matrix4().makeRotationY(yaw+Math.PI).setPosition(a,floor,b),origin)
      }
      const material=new T.MeshPhongMaterial({transparent:true,opacity:.69,depthWrite:false,side:T.DoubleSide})
      const glass=new T.InstancedMesh(new T.BoxGeometry(.04,.44,.42),material,panes.length)
      panes.forEach(([x,z,y,tint],i)=>{
        const [a,b]=world(x,z)
        glass.setMatrixAt(i,new T.Matrix4().makeRotationY(yaw).setPosition(a,floor+y,b))
        glass.setColorAt(i,new T.Color(tint))
      })
      glass.userData.lightSource=false
      glass.addEventListener('dispose',()=>{glass.geometry.dispose();material.dispose()})
      parent.add(glass)
      const emitter=new T.MeshBasicMaterial({color:'#ffcf93'})
      const bulbs=new T.InstancedMesh(new T.BoxGeometry(.14,.05,.34),emitter,lamps.length)
      const lights=[]
      lamps.forEach(([x,y,z],i)=>{
        const [a,b]=world(x,z)
        bulbs.setMatrixAt(i,new T.Matrix4().makeRotationY(yaw).setPosition(a,floor+y,b))
        if(i===1||i===3){
          const light=new T.PointLight(0xffbc74,0,6,2)
          light.position.set(a+.32*c,floor+y+.36,b-.32*s)
          lights.push(light);parent.add(light)
        }
      })
      bulbs.userData.lightSource=true
      bulbs.onBeforeRender=()=>{
        const n=night?.value??0
        emitter.color.set('#ffcf93').multiplyScalar(.36+2*n)
        for(const light of lights)light.intensity=11*n
      }
      // The whole group is detached before disposal. Keep its child list stable during traversal.
      bulbs.addEventListener('dispose',()=>{bulbs.geometry.dispose();emitter.dispose()})
      parent.add(bulbs)
      return true
    }}
}
