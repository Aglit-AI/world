// Doppler, 2021 Seventh Avenue. OpenFreeMap 20261220, OSM parts 488577254–6.
// https://www.outokumpu.com/en/expertise/2022/case-amazons-doppler-building
// Colored stainless returns and offsets estimated from exterior photographs.
import {installLifts} from '../libraryLifts.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {foyer} from '../../worlds/earth/regions/us/seattle/seattleFronts.js'
import {handmade} from '../handmade.js'

export function apply(data,frame,key,i,j){
  if(i!==2624||j!==5721)return
  tower(data,frame,'Amazon Doppler',[
    [[77.6,111],[54.7,97.3],[112.3,71.2]],
    [[103.8,64],[50.3,86.1],[91.8,38.6]],
    [[92.2,123.9],[77.6,111],[105.9,108.6]]
  ],['#cdad4d','#bc823e','#9fa04e','#e6c26f','#967149','#486674','#79617c'])
}

// Both office towers retain the individual surveyed setbacks and roof contacts.
export function tower(data,frame,name,parts,fins){
  const [cx,cz]=frame.position(47.6157,-122.3395)
  const scale=frame.span/1648.9,hosts=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.authored||h.protected||h.model||h.campusArt||h.lift||!h.rim)continue
    const n=parts.findIndex(points=>points.every(([a,b])=>h.rim[0].some(([x,z])=>
      Math.hypot(x-cx-a*scale,z-cz-b*scale)<.95)))
    if(n<0)continue
    const id=(name==='Amazon Doppler'?'doppler':'day1')+'-'+n
    const doppler=name==='Amazon Doppler'
    const rows=n===0?36:Math.round((h.height-8)/4.1)
    Object.assign(h,handmade,{name,shape:'flat',pitched:false,tile:'#65747d',levels:rows+1,
      campusArt:{id,wall(){},components:[{id:id+'-curtain',glass:true,lightSource:false},
        {id:id+'-fins',glass:false,lightSource:false}],
        drawElevation(b,{x,z,u,v,l,base,top,box,i}){
          const yaw=-Math.atan2(v-z,u-x),dx=(u-x)/l,dz=(v-z)/l
          const bar=(a,y,w,t,d,color,out=0)=>box(x+a*dx+out*dz,base+y,z+a*dz-out*dx,w,t,d,yaw,color)
          const height=top-base,step=(height-8)/rows
          bar(l/2,.8,l,13.6,.26,'#273e49')
          const bays=Math.max(1,Math.round(l/3.2)),w=l/bays
          for(let j=0;j<bays;j++){
            const a=(j+.5)*w,seed=j*37+i*13+n*7
            bar(a,7.6+(height-8)/2,w,height-8,.22,['#466574','#507585','#375865','#5a7b88'][seed%4])
            bar(j*w,height/2,.105,height,.34,'#253744')
            bar(a,3,w*.092,9,.44,'#b3c1c3')
            if(l<7)continue
            // Day 1's plaza elevation is crossed by short, staggered
            // silver sunshades. Doppler has long anodic color bands.
            if(!doppler&&l>18){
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
                doppler&&f+count>rows-4?'#995140':fins[(seed+f)%fins.length],.28)
              f+=count
            }
          }
          for(let k=0;k<=rows;k++){
            const y=7.6+k*step
            bar(l/2,y,l,.59,.32,k%4?'#243947':'#71858a')
            bar(l/2,y+.31,l,.09,.4,'#c4ced0')
          }
          bar(l/2,5.8,l,.32,1.45,'#9eafb4',.54)
          return true
        }
      }})
    if(doppler){hosts[n]=h;finishDoppler(h,n,rows,fins,cx,cz,scale)}
    else foyer(h,cx,cz,scale)
  }
  if(hosts[0]&&hosts[1]?.campusArt?.door)connectDoppler(hosts[0],hosts[1])
}

// Block 14, city DRB 14 Aug 2012 p13. Retain the mapped public bay only.
// https://www.terramai.com/project/amazon-seattle/
// https://cdn.geekwire.com/wp-content/uploads/2015/12/20151214_094923-630x354.jpg
// The measured parts and original fins determine the rhythm, not an office
// floor plan. Tints, spandrel depths and furniture finishes are estimates.
function finishDoppler(h,n,rows,fins,cx,cz,scale){
  const art=h.campusArt
  let sill,origin
  // Local street geometry is batched separately from the opaque kit. One
  // indexed surface per elevation, with both faces visible through the doors.
  function sheet({T,parent},dark){
    const vertices=[],indices=[],tones=[]
    const palette=(dark?[0x395f72,0x4f7383,0x527e90,0x416779]:[0x9ec1c8,0xabcbcf]).map(t=>new T.Color(t))
    function pane(x,z,yaw,w,lo,hi,seed){
      if(!(w>0&&hi>lo))return
      const u=Math.cos(yaw)*w/2,v=-Math.sin(yaw)*w/2,k=vertices.length/3
      vertices.push(x-u,lo,z-v,x+u,lo,z+v,x+u,hi,z+v,x-u,hi,z-v)
      indices.push(k,k+1,k+2,k,k+2,k+3)
      const {r,g,b}=palette[Math.abs(seed)%palette.length]
      for(let m=0;m<4;m++)tones.push(r,g,b)
    }
    function flush(){
      if(!indices.length)return
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(tones,3))
      geo.setIndex(indices);geo.computeVertexNormals()
      const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,
        opacity:dark ? .49 : .19,depthWrite:false,specular:0x98bfc7,shininess:72})
      mat.forceSinglePass=true
      const mesh=new T.Mesh(geo,mat)
      mesh.name=art.id+(dark?'-curtain':'-reception-glass')
      mesh.userData.glass=true
      mesh.userData.glazing={kind:'clear',collision:'fixed',transmission:1-mat.opacity}
      parent.add(mesh)
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        geo.dispose();mat.dispose()
      })
    }
    return {pane,flush}
  }
  // Replace only this tower's opaque bar infill. Keep Day 1's exported
  // drawing function untouched. The foyer still clips its own elevation.
  art.drawElevation=(b,kit)=>{
    const {x,z,u,v,l,base,top,box,i}=kit
    const dx=(u-x)/l,dz=(v-z)/l,yaw=-Math.atan2(dz,dx)
    const bar=(a,y,w,t,d,color,out=0)=>box(x+a*dx+out*dz,y,z+a*dz-out*dx,w,t,d,yaw,color,Math.min(w,t,d)<.2?'windowFrame':undefined)
    const lobby=art.door&&art.splitContact?.(i),bottom=lobby?(sill??base)+4.8:base
    const datum=base+7.6,step=(top-datum)/rows
    // Real horizontal returns inside the skin, no painted window rectangles
    // or per-storey offices. Reuse the shell triangulation including holes.
    if(i===0&&!art.cutDecks&&b.faces?.length){
      const {T,parent}=kit
      const geo=new T.BufferGeometry(),pos=[]
      for(const ring of b.rim)for(const [a,v] of ring)pos.push(a-b.x,0,v-b.z)
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      geo.setIndex(b.faces.slice());geo.computeVertexNormals()
      const mat=new T.MeshStandardMaterial({color:0x7f8a8b,side:T.DoubleSide,roughness:.88})
      const decks=new T.InstancedMesh(geo,mat,rows)
      decks.position.set(b.x,datum,b.z)
      const matrix=new T.Matrix4()
      for(let j=0;j<rows;j++)decks.setMatrixAt(j,matrix.makeTranslation(0,j*step,0))
      parent.add(decks)
      parent.addEventListener('removed',function retire(){
        parent.removeEventListener('removed',retire)
        decks.dispose();geo.dispose();mat.dispose()
      })
    }
    const bays=Math.max(1,Math.round(l/3.2)),w=l/bays,skin=sheet(kit,true)
    if(!lobby)bar(l/2,base-2.94,l,6.12,.2,'#273e49')
    for(let j=0;j<bays;j++){
      const a=(j+.5)*w,seed=j*37+i*13+n*7
      bar(j*w,(top+bottom)/2,.105,top-bottom,.26,'#253744')
      // The mullions carry the original color bands. The transparent pane
      // plane sits 35 mm inside the rim to separate opposing setback faces.
      const pane=(lo,hi,k)=>skin.pane(x+a*dx-.035*dz,z+a*dz+.035*dx,yaw,w-.096,lo,hi,k)
      pane(bottom,datum-.28,seed)
      for(let f=0;f<rows;f++)pane(datum+f*step+.34,datum+(f+1)*step-.28,seed+Math.floor(f/4))
      if(l<7)continue
      for(let f=0;f<rows;){
        const count=Math.min(rows-f,3+(seed+f*11)%6)
        if((seed+f)%4!==0)bar(a-w*.26,datum+(f+count/2)*step,.24,count*step,.36,
          f+count>rows-4?'#995140':fins[(seed+f)%fins.length],.28)
        f+=count
      }
    }
    for(let k=0;k<=rows;k++){
      const y=datum+k*step
      bar(l/2,y,l,.59,.32,k%4?'#243947':'#71858a')
      bar(l/2,y+.315,l,.08,.39,'#c4ced0')
      if(k<rows)bar(l/2,y,l,.16,.28,'#535e64',-.29)
    }
    bar(l/2,Math.max(bottom+.17,base+5.8),l,.32,1.45,'#9eafb4',.54)
    skin.flush()
    return true
  }
  if(n!==1)return
  // The established Seattle helper owns animated leaves, collision, terrain
  // binding, slab, lighting, furniture and rain. Do not create another room.
  foyer(h,cx,cz,scale)
  const {door,plans,interior,drawElevation,blockedAt,mapAt}=art
  if(!door)return
  const {x:ox,z:oz,normal:yaw}=door,c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,z)=>[ox+x*c+z*s,oz-x*s+z*c]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const plan=plans[0],room=plan.rooms[0],W=room.w/2,D=room.d
  plan.revision=5
  // The stock window shorthand assumes z=-1. The actual curtain is at z=0.
  plan.glazingLines=plan.windows.length?plan.windows.map(({x,width})=>[x-width/2,0,x+width/2,0]):
    [[-W,0,-1.61,0],[1.61,0,W,0]]
  if(plan.glazingLines.length)plan.windows=[]
  plan.doorIds=[door.id]
  art.interior=(b,kit)=>{
    const {solid}=kit
    interior(b,{...kit,solid:(a,v,w,d,angle,...rest)=>{
      if(w===.06&&d===.175)return solid(a-s*.12,v-c*.12,w,.125,angle,...rest)
      if(art.linked&&w===11&&d===.1){
        const [u,z]=world(-4,-10)
        return solid(u+kit.offset.x,z+kit.offset.z,7,.1,angle,...rest)
      }
      return solid(a,v,w,d,angle,...rest)
    }})
    sill=kit.ground(ox,oz)+.08
    origin=kit.offset
    if(!contacts)art.mapAt(...world(0,-1),.08)
  }
  // The source obstacles are already in plan coordinates. Clip them to
  // the public floor and exclude the overhead canopy and transom.
  let contacts
  art.mapAt=(a,b,y)=>{
    const result=mapAt(a,b,y)
    if(result&&!contacts){
      contacts=result.obstacles
      for(const o of contacts){
        if(o[3]===.12&&o[5]===.35){o[2]=0;o[5]=.25}
        if(art.linked&&o[3]===22&&o[5]===.2){o[0]=-4;o[3]=14}
      }
      for(const [x,bottom,z,w,height,t] of contacts){
        if(bottom>1.85||bottom+height<=.1)continue
        const l=Math.max(-W,x-w/2),r=Math.min(W,x+w/2),near=Math.min(0,z+t/2),far=Math.max(-D,z-t/2)
        if(l<r&&near>far)plan.footprints.push({kind:height>1.8?'partition':'furniture',
          points:[[l,far],[r,far],[r,near],[l,near]]})
      }
    }
    return result
  }
  // Keep the remainder of the irregular office shell closed, including
  // the mapped return beyond the back wall. Never extend it onto the walk.
  art.blockedAt=(a,b)=>{
    const [x,z]=local(a,b)
    if(z<=0&&z>=-D&&Math.abs(x)<=W){
      if(blockedAt(a,b))return true
      return !!contacts?.some(([u,y,v,w,t,d])=>y<1.85&&y+t>.12&&Math.abs(u-x)<w/2&&Math.abs(v-z)<d/2)
    }
    let inside=false
    for(const ring of h.rim)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [x0,z0]=ring[j],[x1,z1]=ring[i]
      if((z0>b)!==(z1>b)&&a<x0+(b-z0)*(x1-x0)/(z1-z0))inside=!inside
    }
    return inside
  }
  art.drawElevation=(b,kit)=>{
    if(!art.splitContact(kit.i))return drawElevation(b,kit)
    const {T,parent,box}=kit,Y=sill??b.base,front=sheet(kit,false)
    const trim=(x,y,z,w,t,d,color)=>{
      const [a,v]=world(x,z)
      box(a,Y+y,v,w,t,d,yaw,color,Math.max(w,t)>1.5?'windowFrame':undefined)
    }
    const steel='#23383f',honey='#d59643'
    trim(0,-2.51,0,3,5,.2,steel)
    // Preserve shared fixed panes. Open the remaining shoulders and heads. Keep
    // their collision extents, but leave a true void for the moving pair.
    drawElevation(b,{...kit,box:(x,y,z,w,t,d,angle,color,...rest)=>{
      if(art.linked&&w===22&&d===.2){
        trim(-4,2.4,-10,14,4.8,.2,color)
        return
      }
      if(art.linked&&d===.12&&w===.28&&local(x,z)[0]>3&&local(x,z)[0]<6)return
      if(w===.12&&d===.35&&t===3.25){
        box(x-s*.12,y,z-c*.12,w,t,.25,angle,color,'windowFrame')
        return
      }
      if(color==='#284451'&&d===.26&&t===9.8){
        const count=Math.ceil(w/2.1),pitch=w/count
        box(x,Y-2.44,z,w,5.12,.23,angle,steel)
        for(let j=0;j<count;j++){
          const u=(j+.5)*pitch-w/2
          const a=x+c*u,v=z-s*u
          front.pane(a,v,yaw,pitch-.07,Y+.12,Y+4.8,j)
          if(j)box(a-c*pitch/2,Y+2.45,v+s*pitch/2,.08,4.7,.17,yaw,steel,'windowFrame')
        }
        box(x,Y+3.23,z,w,.095,.16,yaw,steel)
        box(x,Y+4.76,z,w,.08,.17,yaw,steel)
        return
      }
      if(color==='#27383c'&&d===.19&&t===6)return
      if(color==='#284451'&&d===.26&&t===1.57){
        front.pane(x,z,yaw,w,Y+3.23,Y+4.8,0)
        box(x,Y+3.23,z,w,.095,.16,yaw,steel,'windowFrame')
        box(x,Y+4.76,z,w,.08,.17,yaw,steel,'windowFrame')
        const center=local(x,z)[0]
        for(let j=1;j<5;j++)trim(center-w/2+j*w/5,2.49,0,.073,4.62,.16,steel)
        trim(Math.sign(center)*(W-.045),4,0,.09,1.55,.16,steel)
        return
      }
      if(color==='#27383c'&&d===.29&&w===3){
        front.pane(x,z,yaw,3,Y+3.23,Y+4.8,0)
        for(const k of [-1,1])trim(k*1.5,4,0,.09,1.55,.16,steel)
        trim(0,3.27,0,3,.08,.17,steel)
        trim(0,4.76,0,3,.08,.17,steel)
        return
      }
      // Blue fabric and pinstripes in the 2018 visitor photograph.
      if(color==='#a95130'&&(w===2.7||w===.12))color=d===.16?'#263d50':'#19607b'
      box(x,y,z,w,t,d,angle,color,...rest)
    }})
    front.flush()
    // Slatted canopy soffit and inset luminous strips at the breezeway.
    for(let j=-18;j<=18;j++)trim(j*.185,3.521,1,.085,.058,2.18,j%8?honey:'#ffedbe')
    for(let j=-10;j<=10;j++)trim(j,.001,-5,.012,.002,9.96,'#bdbab0')
    for(let j=1;j<10;j++)trim(0,.0015,-j,21.8,.003,.012,'#bdbab0')
    // Tonal teak grain and counter shadow lines. No added staff routes.
    for(let j=-32;j<=33;j++){
      const x=(j-.5)/3,H=2.8+1.5*Math.sin(Math.abs(j-1)*.57)**2
      if(art.linked&&x>3&&x<6)continue
      trim(x+.068,H*.5,-D+.234,.013,H-.04,.007,j%3?'#8c4828':'#cb8855')
    }
    for(let j=-20;j<=20;j++)trim(j*.095,.5,-D+1.365,.035,.89,.022,j%4?'#874927':'#bb784b')
    trim(0,.1,-D+1.38,4,.09,.025,steel)
    for(let j=-1;j<=1;j++){
      trim(j*1.15,1.14,-D+.91,.075,.17,.07,steel)
      trim(j*1.15,1.085,-D+.91,.32,.02,.23,steel)
    }
    for(const side of [-1,1]){
      const x=side*(W-2.3),z=-D*.52
      for(const j of [-1,0,1])trim(x+j*.81,.485,z+.065,.796,.07,.56,'#29546a')
      for(let m=0;m<9;m++)trim(x,.491+m*.048,z-.235,2.43,.009,.012,'#4b8193')
      if(!origin)continue
      const [a,v]=world(x,z+.065)
      const access={get inside(){
        const p=G.player?.pos
        if(!p||Math.abs(p.y-origin.y-Y)>.78)return false
        const [u,q]=local(p.x-origin.x,p.z-origin.z)
        if(Math.abs(u-x)>1.16)return false
        if(G.player.seat?.bench)return Math.abs(q-z-.065)<.24
        return q-z>=.39+(G.player.shape?.r||.4)&&q-z<=1.47
      }}
      addBench(parent,new T.Matrix4().makeRotationY(yaw).scale(
        new T.Vector3(2.42/2.78,1,1)).setPosition(a,Y,v),origin,access)
    }
    return true
  }
}

// CTBUH Doppler Tower, Downtown Seattle Association ground-floor study p5:
// 37 above grade. Gameplay layout only beyond the reception area. No company
// floor plans, tenant identities, secure spaces or real access implied.
function connectDoppler(main,front){
  const art=front.campusArt,skin=main.campusArt,{door,plans}=art
  const {x:ox,z:oz,normal:yaw}=door,c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,d)=>[ox+x*c-d*s,oz-x*s-d*c]
  const local=(a,b)=>[(a-ox)*c-(b-oz)*s,-(a-ox)*s-(b-oz)*c]
  const edge=h=>h.rim[0].findIndex(([x,z],i,r)=>{
    const [u,a]=local(x,z),[v,b]=local(...r[(i+1)%r.length])
    return Math.min(u,v)<-22&&Math.max(u,v)>27&&Math.abs(a-13.75)<.65&&Math.abs(b-13.75)<.65
  })
  const back=edge(front),join=edge(main)
  if(back<0||join<0||Math.abs(main.height-160)>1)return
  main.anchor=front.anchor=door
  art.linked=skin.cutDecks=true
  const old={...art}
  art.splitContact=i=>i===back||old.splitContact(i)
  art.drawElevation=(b,k)=>k.i===back||old.drawElevation(b,k)
  // One exterior above the podium, no glazing or climb wall through the link.
  skin.splitContact=i=>i===join
  skin.interior=()=>{}
  const wall=skin.drawElevation
  skin.drawElevation=(b,k)=>{
    if(k.i!==join)return wall(b,k)
    const {T,parent,x,z,u,v,base,top,l,box}=k
    const bottom=base+front.height
    const mesh=new T.Mesh(new T.PlaneGeometry(l,top-bottom),
      new T.MeshPhongMaterial({color:0x507788,side:T.DoubleSide,transparent:true,opacity:.46,depthWrite:false}))
    mesh.position.set((x+u)/2,(bottom+top)/2,(z+v)/2)
    mesh.rotation.y=-Math.atan2(v-z,u-x);mesh.userData.glass=true;parent.add(mesh)
    for(let i=0;i<16;i++)box(x+(u-x)*i/16,(bottom+top)/2,z+(v-z)*i/16,.09,top-bottom,.16,mesh.rotation.y,'#253744','windowFrame')
    for(let i=1;i<=36;i++){
      const y=base+7.6+i*step
      if(y>bottom)box((x+u)/2,y,(z+v)/2,l,.42,.25,mesh.rotation.y,'#263f4b')
    }
    parent.addEventListener('removed',function release(){
      parent.removeEventListener('removed',release);mesh.geometry.dispose();mesh.material.dispose()
    })
    return true
  }
  const step=(main.height-7.6)/36,Y=i=>i===0?0:7.52+(i-1)*step
  const nearest=y=>y<3.76?0:Math.max(1,Math.min(36,1+Math.round((y-7.52)/step)))
  const count=i=>i?24:44,shaft='doppler-car',stair='doppler-stair'
  const inside=(x,d)=>x>=-22&&x<=28&&d>=14.4&&d<=36
  const link=(x,d)=>x>=3&&x<=6&&d>=9.89&&d<=14.4
  const flight=(x,d)=>x>=-5&&x<=-2&&d>=19&&d<31
  const cabin=(x,d)=>Math.abs(x-4.5)<1.5&&d>20&&d<22.55
  for(let i=1;i<37;i++)plans.push({...plans[0],id:String(i+1),floorLabel:String(i+1),y:Y(i),
    rooms:[],features:[],doors:[],doorIds:[],glazingLines:[],windows:[],footprints:[],furniture:[],links:[],
    source:'https://www.skyscrapercenter.com/building/doppler-tower/17083',trainingEligible:false})
  const g=plans[0]
  g.rooms.push({id:'passage',x:3,z:-14.4,w:3,d:4.4,name:'',kind:'hall'})
  g.doors.push([4.5,-10,3,0],[4.5,-14.4,3,0])
  const rows=[],anchors=[],walls=[],obs=[],ids=plans.map(p=>p.id)
  const metal=0x294454,wood=0xb57845,light=0xf7f2dc,slate=0x3d5968
  function part(x,d,y,w,h,t,color){rows.push([x,y,-d,w,h,t,color])}
  function block(i,x,d,w,t,h,color){
    const y=Y(i)
    part(x,d,y+h/2,w,h,t,color)
    walls.push([x,d,w,t,y,h])
    obs[i].push([x,y,-d,w,h,t])
    if(h<.14)return
    plans[i].footprints.push({kind:h>1.6?'partition':'furniture',
      points:[[x-w/2,-d-t/2],[x+w/2,-d-t/2],[x+w/2,-d+t/2],[x-w/2,-d+t/2]]})
  }
  for(let i=0;i<37;i++){
    const f=plans[i],y=f.y,H=Y(i+1)-y
    obs.push([])
    // VQEG Seattle visitor guide, March 2020 p1: reception on 2,
    // meeting destination on 4. The photographed counter is identifiable,
    // not surveyed. Its orientation, scale and finish colors are inferred.
    const title=i===1?'Reception':i===3?'Meeting lounge':i?'Work lounge':'Lift lobby'
    f.rooms.push({id:'commons',x:-22,z:-36,w:50,d:21.6,name:title,kind:'hall'})
    f.features.push({id:shaft,kind:'lift',liftDir:1,shaftClear:true,name:'Lift',x:4.5,z:-20,to:ids.filter(a=>a!==f.id)},
      {id:'wc-'+i,kind:'restroom',name:'Restroom',x:-16.5,z:-22,to:[]})
    f.doors.push([4.5,-20,1.56,0],[-16.5,-21,1.8,0])
    f.glazingLines.push([-22,-36,28,-36],[-22,-14.4,-22,-36],[28,-14.4,28,-36])
    if(i)f.glazingLines.push([-22,-14.4,28,-14.4])
    const runs=[],to=[]
    if(i)to.push(ids[i-1])
    if(i<36){
      to.push(ids[i+1])
      runs.push({to:ids[i+1],runs:[[-3.5,-19,-3.5,-31,2.84,H]]})
      const n=count(i)
      for(let j=0;j<n;j++){
        const d=19+12*(j+.5)/n,u=y+H*(j+1)/n
        part(-3.5,d,u-.105,3,.21,12/n,j%2?0x948c80:0x9b948a)
        part(-3.5,d-6/n+.023,u+.002,2.79,.004,.046,0xe5bb63)
        for(const x of [-4.85,-2.15])part(x,d,u+.91,.068,.086,12/n,wood)
      }
    }
    f.features.push({id:stair,connectionId:stair,kind:'stairs',name:'Stairs',x:-3.5,z:i===36?-31:-19,to,flights:runs})
    // The doors of the straight run are internal plan cuts only.
    if(i)f.doors.push([-3.5,-31,2.84,0])
    if(i<36)f.doors.push([-3.5,-19,2.84,0])
    for(const x of [-5,-2])block(i,x,25,.16,12,H,slate)
    if(!i)block(i,-3.5,31,3,.12,2.6,slate)
    if(i===36)block(i,-3.5,19,3,.12,2.6,slate)
    // Single-user washroom with a screened approach, basin and fittings.
    for(const x of [-19,-14])block(i,x,23.5,.14,5,3,light)
    block(i,-16.5,26,5,.14,3,light)
    for(const x of [-18.2,-14.8])block(i,x,21,1.6,.14,3,light)
    block(i,-17.3,23,3.4,.13,2.4,slate)
    block(i,-17.5,25, .64,1,.45,0xf1f4ef)
    part(-17.5,25.46,y+.64,.69,.5,.28,light)
    part(-17.5,24.91,y+.458,.41,.02,.57,slate)
    block(i,-18.55,22,.69,1.28,.84,wood)
    part(-18.55,22,y+.88,.78,.08,1.35,light)
    part(-18.5,22,y+.925,.44,.02,.75,0x819caa)
    part(-18.89,22,y+1.52,.06,.94,1.13,0xbfd8dc)
    part(-18.75,22,y+1,.035,.22,.035,metal)
    part(-18.63,22,y+1.1,.26,.04,.04,metal)
    part(-16.5,23.5,y+3.06,5.2,.12,5.2,light)
    // Open bays, two-sided tables and high backed window seats.
    const accent=[0x317581,0xae6439,0x47705b,0x57698b][i%4]
    for(const x of [-15,3,14,22]){
      const d=(i%3===1?29:28)+(x===3?1:0)
      block(i,x,d,4.3,1.52,.78,wood)
      part(x,d,y+.79,4.4,.052,1.59,0xdaab76)
      for(const q of [-1,1]){
        if(i%3!==2){
          part(x+q,d,y+1.1,.056,.55,1.05,metal)
          part(x+q,d,y+.88,.3,.16,.46,metal)
        }else for(let j=0;j<4;j++)part(x+q+.12*j,d,y+.965,.095,.3,.35,j%2?metal:accent)
      }
      const seat=34
      block(i,x,seat,2.78,.68,.52,accent)
      part(x,seat+.29,y+.79,2.78,.54,.1,accent)
      anchors.push([i,x,seat])
    }
    // Shared reading ledges, a print shelf and a window-facing worktable.
    // These are neutral game furnishings, not specific company teams.
    const sx=i%2?18:15
    if(i===1){
      // Amazon ACS PR Doppler 6990: green wall, stepped counter,
      // timber return, dark ceiling, three warm pendants and inset lightbox.
      f.features.push({id:'doppler-host',kind:'service',x:17,z:-19,name:'Reception desk'})
      block(i,18,20,7.2,1.02,1.03,0xaaa99b)
      block(i,18,23.75,8.6,.16,3.68,0x88912e)
      block(i,13.78,21.54,.16,4.26,3.68,wood)
      for(let j=0;j<25;j++)
        part(13.88,19.54+j*.166,y+1.84,.046,3.64,.16,[0x935a2f,0xac6d37,0xb77b44,0x9f6637][j%4])
      part(18,21.3,y+3.745,8.6,.13,5.08,0x373a39)
      for(let j=-5;j<=5;j++)part(18+j*.74,21.3,y+3.669,.018,.022,5.06,metal)
      for(let j=0;j<4;j++)part(14.35,19.55+j*1.19,y+3.64,.115,.043,.81,0xffefbd)
      for(let j=0;j<7;j++){
        part(18,19.47,y+.12+j*.134,7.18,.112,.045,j%2?0xcac5b6:0xc1bfb4)
        part(19.6+(j%3)*.47,19.44,y+.12+j*.134,1.62,.086,.024,0xa2a39d)
      }
      part(18,20,y+1.056,7.32,.052,1.1,0x544030)
      part(18,19.43,y+.044,7.08,.028,.028,0xffefbd)
      part(16.2,19.384,y+.91,2.84,.62,.12,wood)
      part(16.2,19.314,y+.91,2.7,.49,.029,0xffefbd)
      for(const x of [15.38,16.2,17.02]){
        part(x,20,y+3.088,.02,1.16,.02,metal)
        part(x,20,y+2.53,.125,.1,.125,wood)
        part(x,20,y+2.415,.14,.15,.14,0xffefbd)
      }
      for(const x of [16.52,19.75]){
        part(x,20,y+1.205,.085,.245,.075,metal)
        part(x,20,y+1.378,.59,.355,.074,0x1c282e)
        part(x,20.04,y+1.378,.55,.31,.012,0x88abb2)
      }
    }else{
    block(i,sx,20,5,.75,1.96,wood)
    for(let j=0;j<4;j++){
      part(sx,19.565,y+.31+j*.43,5,.05,.21,light)
      for(let k=0;k<12;k++)part(sx+(k-5.5)*.38,19.566,y+.5+j*.43,
        .33,.31-.03*((j+k)%3),.15,[slate,accent,0xb69b75,0xa7c5bf][(k+j+i)%4])
    }
    }
    if(!i){
      // Owner photo Z9A8166: Doppler paw wash, steel and small white tiles.
      // Ground placement is game staging. No aquarium confirmed in Doppler.
      f.features.push({id:'doppler-paws',kind:'service',name:'Paw wash',x:-13,z:-17.85})
      block(i,-13,19.3,2.56,.14,2.31,0x9a9f99)
      for(let r=0;r<11;r++)for(let j=0;j<12;j++)
        part(-14.155+j*.21,19.218,.105+r*.21,.205,.205,.022,(j+r)%4?0xebeae4:0xf7f7ef)
      block(i,-13,18.74,2.44,.94,.46,0x81939a)
      part(-13,18.74,.462,2.32,.01,.82,0x536872)
      for(const x of [-14.19,-11.81])part(x,18.74,.705,.06,.49,.94,0xb1c1c3)
      part(-13,19.18,.705,2.32,.49,.06,0xa7b8bc)
      part(-13,18.30,.541,2.32,.16,.06,0xa6b7b9)
      for(let j=-9;j<=9;j++)part(-13+j*.116,18.74,.49,.057,.035,.78,0x9caeb2)
      for(const x of [-13.75,-12.25]){
        part(x,19.13,1.21,.18,.16,.14,0x708289)
        part(x,19.02,1.22,.12,.08,.12,0xb2bfc3)
      }
      for(let j=0;j<=22;j++){
        const t=j/22
        part(-13.75+.74*t,19.01,1.23-1.36*t*(1-t),.04,.065,.04,0x354450)
      }
      part(-13,19.015,1.31,.062,.27,.062,metal)
      part(-13,18.96,1.46,.12,.078,.18,0xb8c4c4)
    }
    for(const x of [-10,10,25]){
      block(i,x,19.4,.6,.6,H,metal)
      block(i,x,32.4,.6,.6,H,metal)
    }
    part(-16.5,23, y+2.96,1.6,.05,.27,0xffefbd)
    for(const x of [-19,-8,1,10,19,25]){
      for(const d of [17,25,33])part(x,d,y+H-.28,.24,.08,4.2,0xffefbd)
      for(const d of [16,32])part(x,d,y+.003,5,.006,.028,wood)
    }
    // Continuous inner guards stay below the glazing sightline.
    for(const x of [-22,28])block(i,x,25.2,.14,21.6,.83,metal)
    block(i,3,36,50,.14,.83,metal)
    if(i)block(i,3,14.4,50,.14,.83,metal)
    else{
      block(0,-9.5,14.4,25,.16,4.8,metal)
      block(0,17,14.4,22,.16,4.8,metal)
    }
    for(const [x,d,w,t] of [[4.5,22.49,3,.12],[3.06,21.275,.12,2.55],[5.94,21.275,.12,2.55],
      [3.39,20,.78,.13],[5.61,20,.78,.13]]){
      obs[i].push([x,y,-d,w,3,t])
      f.footprints.push({kind:'partition',points:[[x-w/2,-d-t/2],[x+w/2,-d-t/2],[x+w/2,-d+t/2],[x-w/2,-d+t/2]]})
    }
  }
  block(0,8.5,10,5,.2,4.8,slate)
  for(const x of [3,6])block(0,x,12.2,.14,4.4,4.8,slate)
  part(4.5,12.2,-.11,3,.22,4.4,0xaaa59b)
  part(4.5,12.2,4.83,3,.06,4.4,light)
  part(4.5,12.2,4.72,.23,.08,3.8,0xffeaba)
  // Split slabs exactly at shaft and stair edges. One shared batch for
  // recurring geometry. No floor is swapped as the player changes height.
  for(let i=0;i<37;i++){
    const y=Y(i)
    function tile(l,r,a,b){part((l+r)/2,(a+b)/2,y-.13,r-l,.26,b-a,i%3===1?0xa9a69f:0xbab5a8)}
    tile(-22,28,14.4,19)
    tile(-22,28,31,36)
    tile(-22,-5,19,31);tile(-2,3,19,31);tile(6,28,19,31)
    tile(3,6,19,20);tile(3,6,22.55,31)
  }
  let base,offset,car,mounted,obstacles,indicate,retained,owner
  // Keep the moving group, controller and absolute reference together.
  // All libraryLifts base reads are numeric additions including rider Y.
  function makeBank(T,anchor,absolute){
    const root=new T.Group(),datum={y:absolute,valueOf(){return this.y}}
    const pos=G.player?.pos,foot=pos?pos.y-absolute:0
    // Cold alignment uses the real controller's opening path, before
    // indexing either gate. No global clock changes or selection UI.
    let aligning=false
    const game=Object.create(G,{
      time:{get:()=>aligning?{dt:.06}:G.time},
      mode:{get:()=>aligning?null:G.mode}
    })
    const pieces=[],shaftWalls=[],box=(x,y,z,w,h,t,color)=>pieces.push([x,y,z,w,h,t,color])
    const start=nearest(foot),levels=[ids[start],...ids.filter((id,i)=>i!==start)]
    // DRB p15 shows grouped banks. This remains a single gameplay car.
    // The display system, travel direction and finishes are interpretations,
    // not evidence of the real dispatch vendor or its stop assignments.
    const signs=[],screens=[]
    const labels={G:'G · Breezeway',2:'2 · Reception',4:'4 · Meetings'}
    const lift=installLifts({T,G:game,fittedJambs:true,root,box,base:datum,plans,zone(){},
      iron:0x243842,brass:0xc69958,stone:0xd5d0bf,oak:0xa56237,
      plaque(text,x,y,z){
        const code=ids[nearest(y-2.9)]
        signs.push([code,x-1.11,y-1.15,z-.074,.51,.32])
        screens.push([x,y,z,1.86,.38])
        for(const k of [-1,1]){
          box(x+k*1.418,y-1.56,z-.075,.037,2.64,.022,0xae7d45)
          box(x+k*.921,y-1.56,z-.075,.026,2.64,.022,0xb9935a)
        }
        // Recessed linear light in each lift reveal.
        box(x,y+.32,z-.08,2.79,.042,.125,0xffefbd)
      },
      wall(x,y,z,w,h,t,color){box(x,y+h/2,z,w,h,t,color);shaftWalls.push([x,-z,w,t,y,h])},
      liftBanks:[{id:shaft,xs:[4.5],z:-20,dir:1,name:'Doppler',levels,labels}]})
    lift.bind(()=>({}))
    function protect(anchor,absolute){
      const pos=G.player?.pos
      if(!pos)return
      const [x,d]=local(pos.x-anchor.x,pos.z-anchor.z)
      const shape=G.player.shape,pad=Math.max(.4,shape?.r||0)+.0175
      const foot=pos.y-absolute,level=Y(nearest(foot)),y=foot-level
      if(Math.abs(x-4.5)>=1.48||d<20-.06-pad||d>20+.14+pad||
        y>=2.56||y+Math.max(1.65,shape?.h||0)<=-.2)return
      // Probe at the car centre. Riding, moving, unaligned and already
      // open cars retain their exact controller state. An idle aligned car
      // with its threshold occupied must clear both skins before exposure.
      if(lift.ridingFrom(4.5,-21.25)||lift.surface(4.5,-21.25,null,level)!==level||
        lift.surface(4.5,-21.25,null,level+.2)!=null)return
      aligning=true
      try{
        for(let i=0;i<9;i++)lift.tick(x,-d,level,true)
      }finally{aligning=false}
    }
    return {lift,root,datum,pieces,shaftWalls,signs,screens,protect}
  }
  function valid(m){return m&&m.parent.userData.climb===m.store}
  function bindExisting(m){
    let i=0
    retained.lift.bind(()=>m.gates[i++])
  }
  function drop(m){
    if(owner!==m)return
    owner=null;car=null;mounted=null;indicate=null
    retained.lift.bind(()=>({}))
    retained.lift.dispose()
    retained.root.removeFromParent()
  }
  function accept(m){
    if(!valid(m)||owner===m)return
    if(owner)drop(owner)
    const {lift,datum,root}=retained
    const shift=m.base+m.offset.y-datum.y,pos=G.player?.pos
    if(pos&&shift){
      const [x,d]=local(pos.x-m.offset.x,pos.z-m.offset.z)
      const h=pos.y-datum.y
      const y=lift.surface(x,-d,null,h)
      if(y!=null&&Math.abs(y-h)<.08)pos.y+=shift
    }
    datum.y=m.base+m.offset.y
    retained.protect(m.offset,datum.y)
    bindExisting(m)
    m.root.add(root)
    owner=m;car=lift;mounted=m.root;indicate=m.indicate
    base=m.base;offset=m.offset;obstacles=m.obstacles
    indicate?.()
  }
  function hardware(){return valid(owner)?car:undefined}
  const feet=()=>offset&&G.player?.pos?G.player.pos.y-offset.y-base:0
  const stairAt=(d,y)=>{
    // The current flight or its immediate neighbor. Never scan the tower.
    const i=nearest(y)
    let best
    for(let j=Math.max(0,i-1);j<=Math.min(i,35);j++){
      const n=count(j),v=Y(j)+(Y(j+1)-Y(j))*Math.ceil((d-19)*n/12)/n
      if(!best||Math.abs(v-y)<Math.abs(best.v-y))best={i:j,v}
    }
    return best
  }
  function surface(x,d,y){
    if(link(x,d)&&Math.abs(y)<2.5)return 0
    if(!inside(x,d)||y< -1||y>Y(36)+3.1)return
    if(cabin(x,d))return hardware()?.surface(x,-d,null,y)
    const v=flight(x,d)?stairAt(d,y).v:Y(nearest(y))
    if(Math.abs(y-v)<2.45)return v
  }
  const polygon=main.rim[0]
  skin.blockedAt=(a,b)=>{
    const [x,d]=local(a,b)
    if(mounted&&(inside(x,d)||link(x,d)))return false
    let hit=false
    for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
      const [u,v]=polygon[i],[p,q]=polygon[j]
      if((v>b)!==(q>b)&&a<(p-u)*(b-v)/(q-v)+u)hit=!hit
    }
    return hit
  }
  art.tickEntry=(a,b)=>{
    old.tickEntry()
    const [x,d]=local(a,b)
    if(owner&&!valid(owner))drop(owner)
    car?.tick(x,-d,feet(),inside(x,d))
    indicate?.()
  }
  art.walkAt=(a,b)=>{
    const [x,d]=local(a,b)
    if(mounted&&(inside(x,d)||link(x,d))){
      const y=surface(x,d,feet())
      if(y!=null)return base+y
    }
    return old.walkAt(a,b)
  }
  art.blockedAt=(a,b)=>{
    const [x,d]=local(a,b)
    if(!mounted||!inside(x,d)&&!link(x,d))return old.blockedAt(a,b)
    const foot=feet(),y=surface(x,d,foot)
    if(y==null)return true
    if(cabin(x,d))return false
    return obs[nearest(y)].some(([u,v,z,w,h,t])=>v+h>y+.16&&v<y+1.8&&Math.abs(x-u)<w/2&&Math.abs(d+z)<t/2)
  }
  art.mapAt=(a,b,y)=>{
    const [x,d]=local(a,b)
    if(!mounted||!inside(x,d)&&!link(x,d)){
      const f=old.mapAt(a,b,y)
      if(f&&mounted)Object.assign(f,{obstacles,liftStops:()=>hardware()?.stops()||[]})
      return f
    }
    const foot=y-.08,riding=hardware()?.ridingFrom(x,-d)
    const h=surface(x,d,foot)
    if(!riding&&(h==null||foot-h<-.6||foot-h>2.3))return
    const f=riding||plans[nearest(h)]
    const room=cabin(x,d)?'Lift':flight(x,d)?'Stairs':x>-19&&x< -14&&d>21&&d<26?'Restroom':f===g?'Lift lobby':f.rooms[0].name
    return {name:front.name,building:art.id,id:f.id,room,plans,x,z:-d,planAngle:-yaw,outline:true,
      estimated:true,trainingEligible:false,partial:true,obstacles,liftStops:()=>hardware()?.stops()||[]}
  }
  art.interior=(b,kit)=>{
    old.interior(b,kit)
    const {T,ground,parent,solid,store}=kit
    if(!store||!kit.offset)return
    // Candidate-local coordinates until streets accepts the new group.
    const offset=kit.offset,base=ground(ox,oz)+.08
    let indicate
    const root=new T.Group()
    root.position.set(ox,base,oz);root.rotation.y=yaw;parent.add(root)
    const release=bindVisitSlab(ground,root,[ox,oz,c,s],[[-22,28,14.4,36],[3,6,10,14.4]])
    const rain=G.sys.rainCovers??=new Map()
    rain.set(root,[{x:3,z:-25.2,w:50,t:21.6,bottom:-.2,top:159.8},{x:4.5,z:-12.2,w:3,t:4.4,bottom:-.2,top:4.8}])
    const [a,v]=world(0,1)
    const groundPlan=old.mapAt(a,v,.08)
    const obstacles=[...(groundPlan?.obstacles||[]),...obs.flat()]
    const hit=(x,d,w,t,y,h,stair=false)=>{
      const [u,z]=world(x,d)
      return store.add(solid(u+offset.x,z+offset.z,w/2,t/2,yaw,offset.y+base+y,
        offset.y+base+y+h,'wall',stair?{stair:true}:{noGrip:true}))
    }
    for(const w of walls)hit(...w)
    // Keep jump and oblique probes inside the elevated glazed perimeter.
    for(const x of [-22,28])hit(x,25.2,.12,21.6,.83,158)
    hit(3,36,50,.12,.83,158)
    hit(3,14.4,50,.12,Y(1)+.83,151)
    hit(3,14.4,50,.12,4.8,Y(1)-4.8)
    for(let i=0;i<36;i++){
      const n=count(i),rise=(Y(i+1)-Y(i))/n
      for(let j=0;j<n;j++)hit(-3.5,19+12*(j+.5)/n,3,12/n,Y(i)+(j+1)*rise-.21,.21,true)
    }
    for(const [i,x,d] of anchors){
      const [u,z]=world(x,d),y=Y(i),anchor=offset
      const access={get inside(){
        const p=G.player?.pos
        if(!p||Math.abs(p.y-anchor.y-base-y)>.7)return false
        const [a,b]=local(p.x-anchor.x,p.z-anchor.z)
        if(Math.abs(a-x)>1.18)return false
        return G.player.seat?.bench?Math.abs(b-d)<.24:d-b>=.36+(G.player.shape?.r||.4)&&d-b<=1.47
      }}
      addBench(parent,new T.Matrix4().makeRotationY(yaw).setPosition(u,base+y,z),anchor,access)
    }
    const datum=base+offset.y
    const bank=retained??=makeBank(T,offset,datum)
    if(!owner)bank.protect(offset,datum)
    const {signs,screens,lift}=bank
    const pieces=rows.concat(bank.pieces)
    for(const args of bank.shaftWalls)hit(...args)
    // Index the fitted faces once per store. Until acceptance the live car
    // must still address the previous block, even on a failed candidate.
    const gates=[],previous=bank.datum.y
    try{
      bank.datum.y=datum
      lift.bind((x,z,depth)=>{
        const gate=hit(x,-z,1.56,depth,-.2,Y(36)+3.85)
        gates.push(gate)
        return gate
      })
    }finally{
      bank.datum.y=previous
      if(valid(owner))bindExisting(owner)
      else lift.bind(()=>({}))
    }
    const geo=new T.BoxGeometry(),mat=new T.MeshStandardMaterial({roughness:.73})
    const glow=new T.MeshBasicMaterial({toneMapped:false})
    const matrix=new T.Matrix4(),paint=new T.Color()
    function batch(items,material){
      const mesh=new T.InstancedMesh(geo,material,items.length)
      items.forEach(([x,y,z,w,h,t,col],i)=>{
        mesh.setMatrixAt(i,matrix.makeScale(w,h,t).setPosition(x,y,z))
        mesh.setColorAt(i,paint.set(col))
      })
      root.add(mesh)
      return mesh
    }
    const lit=p=>p[6]===0xffefbd||p[6]===0xffeaba
    const mesh=batch(pieces.filter(p=>!lit(p)),mat),lights=batch(pieces.filter(lit),glow)
    // Static wayfinding in one atlas and one batch. No per-level textures.
    const disposals=[]
    function paintSheet(w,h){
      const canvas=document.createElement('canvas')
      canvas.width=w;canvas.height=h
      const ctx=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas)
      texture.colorSpace=T.SRGBColorSpace
      const ink=new T.MeshBasicMaterial({map:texture,toneMapped:false})
      disposals.push(texture,ink)
      return {ctx,texture,ink}
    }
    function plates(material,rects){
      const p=[],uv=[],ix=[]
      for(const [x,y,z,w,h,u=0,v=0,r=1,t=1] of rects){
        const j=p.length/3
        p.push(x-w/2,y-h/2,z,x+w/2,y-h/2,z,x+w/2,y+h/2,z,x-w/2,y+h/2,z)
        uv.push(u,1-t,r,1-t,r,1-v,u,1-v)
        ix.push(j,j+1,j+2,j,j+2,j+3)
      }
      const g=new T.BufferGeometry()
      g.setIndex(ix)
      g.setAttribute('position',new T.Float32BufferAttribute(p,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      disposals.push(g)
      const obj=new T.Mesh(g,material);root.add(obj)
      return obj
    }
    const atlas=paintSheet(1024,768),labelPen=atlas.ctx
    if(labelPen){
      const faces=[]
      labelPen.fillStyle='#172933';labelPen.fillRect(0,0,1024,768)
      labelPen.textAlign='center';labelPen.textBaseline='middle'
      for(const [j,[code,x,y,z,w,h]] of signs.entries()){
        const l=j%8*128,t=Math.floor(j/8)*80
        labelPen.fillStyle='#ffe9b4';labelPen.font='bold 56px sans-serif';labelPen.fillText(code,l+64,t+40)
        faces.push([x,y,z,w,h,(l+1)/1024,(t+1)/768,(l+127)/1024,(t+79)/768])
      }
      labelPen.fillStyle='#ffefcd';labelPen.fillRect(0,400,1024,176)
      labelPen.fillStyle='#472c1b';labelPen.font='bold 95px sans-serif';labelPen.fillText('DOPPLER',512,490)
      faces.push([16.2,Y(1)+.91,-19.294,2.61,.451,.003,404/768,.997,572/768])
      labelPen.fillStyle='#88912e';labelPen.fillRect(0,576,512,192)
      labelPen.fillStyle='#262317';labelPen.font='bold 96px sans-serif';labelPen.fillText('amazon',256,650)
      labelPen.strokeStyle='#f4a134';labelPen.lineWidth=9;labelPen.beginPath();labelPen.moveTo(149,703)
      labelPen.quadraticCurveTo(261,764,373,703);labelPen.stroke()
      faces.push([18,Y(1)+2.18,-23.663,2.26,.84,.002,580/768,.498,.996])
      labelPen.fillStyle='#faead3';labelPen.font='bold 63px sans-serif';labelPen.fillText('PAW WASH',768,670)
      faces.push([-13,1.96,-19.198,1.37,.49,.502,580/768,.996,.996])
      atlas.texture.needsUpdate=true
      plates(atlas.ink,faces)
      const warm=new T.PointLight(0xffdc9e,43,7,1.8)
      warm.position.set(16.2,Y(1)+2.22,-20);root.add(warm)
    }
    // Actual cabin surface including empty return trips. The moving panel
    // sits on the rear inner wall above the rail, clear of the key plate.
    const live=paintSheet(384,80),ctx=live.ctx
    if(ctx){
      live.texture.generateMipmaps=false;live.texture.minFilter=T.LinearFilter
      plates(live.ink,screens)
      const cab=plates(live.ink,[[4.5,1.92,-22.331,1.27,.266]])
      let prev=lift.surface(4.5,-21.25),last=''
      indicate=()=>{
        const y=lift.surface(4.5,-21.25)
        if(!Number.isFinite(y))return
        cab.position.y=y
        const dir=Math.sign(y-prev),id=ids[nearest(y)],key=id+'/'+dir
        prev=y
        if(last===key)return
        last=key
        ctx.fillStyle='#10252a';ctx.fillRect(0,0,384,80)
        ctx.fillStyle='#f8f0db';ctx.font='bold 30px sans-serif'
        ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillText('DOPPLER',16,41)
        ctx.fillStyle='#ffd386';ctx.font='bold 55px sans-serif';ctx.textAlign='right'
        ctx.fillText((dir>0?'↑ ':dir<0?'↓ ':'')+id,364,41)
        live.texture.needsUpdate=true
      }
    }
    const candidate={parent,root,store,gates,offset,base,obstacles,indicate}
    function attach(){
      parent.removeEventListener('added',attach)
      accept(candidate)
    }
    parent.addEventListener('removed',function cleanup(){
      parent.removeEventListener('added',attach)
      parent.removeEventListener('removed',cleanup)
      drop(candidate)
      release?.();rain.delete(root);mesh.dispose();lights.dispose();glow.dispose();mat.dispose();geo.dispose()
      for(const resource of disposals)resource.dispose()
    })
    if(parent.parent)attach()
    else parent.addEventListener('added',attach)
  }
}
