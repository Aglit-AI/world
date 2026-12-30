// map-ref: knmp-206834937-museum
// Accra, Prof. Atta Mills High Street. Survey 2026-12-28.
// OSM 206834937, main entrance and 238166446. © OpenStreetMap contributors.
// June 2022 redevelopment ESMP pp14–15 (site concept, not measured gallery plans).
// https://documents1.worldbank.org/curated/en/099705008082221944/pdf/P1642110a88ec70510abac08a61e893156d.pdf#page=14
// https://knmp.gov.gh/museum/  https://www.artenoir.org/post/sankofa-return-part-1
// Entrance, descent, gallery fixtures and exhibits are a reconstructed study.
// The separate tomb (316143864) and visitor reception retain their own owners.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='osm206834937',name='Kwame Nkrumah Memorial Park Museum'
const yaw=-2.479,c=Math.cos(yaw),s=Math.sin(yaw)
const left=-8.48,right=9.38,depth=17.16,mid=(right+left)/2,width=right-left
const rise=.16,steps=7,landing=steps*rise,start=1.68,run=.36,end=start+steps*run
const ivory='#f1eadf',lime='#ddd9ca',iron='#313338',oak='#74402a',bronze='#ac8848'
const sides=[-1,1],H=4.57
export function apply(data,frame,key,i,j){
  if(i!==8182||j!==7939)return
  const [ox,oz]=frame.position(5.5441075,-.2024859)
  const world=(x,z)=>[ox+c*x+s*z,oz+c*z-s*x]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)continue
    if(b.rim?.length!==1||Math.hypot(b.x-ox,b.z-oz)>14)continue
    const rim=b.rim[0].map(p=>local(...p))
    // OpenFreeMap z14 generalizes away the doorway and shifts the wall 38 cm.
    if(![left,right].every(x=>[0,-depth].every(z=>rim.some(([a,b])=>Math.hypot(a-x,b-z)<.92))))continue
    const art=gallery(world,local,ox,oz)
    Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:H+.16,
      levels:1,shape:'flat',pitched:false,unknown:false,colour:ivory,tile:lime,
      rim:[[world(left,0),world(left,-depth),world(right,-depth),world(right,0)]]})
    return
  }
}

function gallery(world,local,ox,oz){
  const door={x:ox,z:oz,length:2.2,normal:yaw,primary:true}
  const pieces=[],blocks=[],panes=[],lamps=[],seats=[],obstacles=[]
  const plan={id:'M',floorLabel:'Museum',building:id,y:0,revision:1,estimated:true,partial:true,
    source:'https://knmp.gov.gh/museum/',mapOrigin:'generated-collision',
    rooms:[],features:[],doors:[[0,0,door.length,0]],windows:[],links:[],footprints:[],furniture:[]}
  const plans=[plan]
  // One exhibition floor with a short entry flight, no separate upper gallery.
  function zone(key,x,z,w,d,label,kind='hall'){
    plan.rooms.push({id:key,x,z,w,d,name:label,kind})
  }
  zone('landing',-1.84,-start,3.68,start,'Museum entrance')
  zone('flight',-1.84,-end,3.68,end-start,'Entrance steps','stairs')
  zone('west',left,-end,-1.84-left,end,'Photographs','room')
  zone('east',1.84,-end,right-1.84,end,'Photographs','room')
  zone('museum',left,-depth,width,depth-end,'Museum','room')
  const feature=(key,x,z,kind,label)=>plan.features.push({id:id+'-'+key,x,z,kind,name:label,
    publicEntry:kind==='exit',outdoors:kind==='exit',to:[]})
  feature('park',0,0,'exit','Exit to Memorial Park')
  function box(x,z,y,w,t,h,color,hit=false){
    const p={x,z,y,w,t,h,color}
    if(color==='glass')panes.push(p)
    else pieces.push(p)
    if(hit)blocks.push(p)
  }
  const wall=(x,z,w,t,color=ivory)=>box(x,z,H/2,w,t,H,color,true)
  // Outer walls and clear north-west opening. The district owns the roof.
  for(const x of [left+.14,right-.14])wall(x,-depth/2,.28,depth)
  wall(mid,-depth+.14,width-.56,.28)
  for(const k of sides){
    const extent=(k<0?-left:right)-.28,w=extent-1.1
    wall(k*(1.1+w/2),-.14,w,.28)
    box(k*1.15,.08,landing+1.27,.1,.18,2.54,iron)
    // Shallow relief bands and abstract carved procession, not replicas.
    for(let n=0;n<7;n++){
      const a=k*(1.6+n*(extent-1.86)/6)
      box(a,.044,landing+1.72,.29,.088,.33,lime)
      box(a,.06,landing+1.17,.38,.12,.71,lime)
      for(const l of sides){
        box(a+l*.12,.049,landing+.49,.1,.098,.65,lime)
        box(a+l*.28,.035,landing+1.28+l*.12,.18,.07,.14,lime)
      }
    }
  }
  box(0,-.14,(H+landing+2.54)/2,2.2,.28,H-landing-2.54,ivory,true)
  box(0,.1,landing+2.61,2.46,.2,.14,iron)
  for(let n=0;n<44;n++)box(left+.24+n*(width-.48)/43,.053,H-.24,.19,.106,.17,lime)
  // Slate field and contrasting stone joints. Tile faces own the finish.
  const nx=18,nz=18,sx=width/nx,sz=depth/nz
  box(mid,-depth/2,H-.035,width-.56,depth-.56,.07,ivory)
  box(mid,-depth/2,-.21,width,depth,.36,'#363635')
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
    box(left+(i+.5)*sx,-(j+.5)*sz,-.015,sx-.013,sz-.013,.03,
      ['#6e6e68','#72716d','#686865','#76756f'][(i*7+j*3+i*j)%4])
  box(0,-start/2,landing/2,3.68,start,landing,lime)
  for(let n=0;n<steps-1;n++){
    const y=landing-rise*(n+1),z=-start-run*(n+.5)
    box(0,z,y/2,3.68,run,y,lime)
    box(0,z-run/2+.034,y+.005,3.68,.062,.01,'#e6b74d')
  }
  for(const k of sides){
    const x=k*1.84
    box(x,-(start+.58)/2,(landing+.92)/2,.12,start-.58,landing+.92,bronze,true)
    for(let n=0;n<steps;n++){
      const h=landing-rise*(n+1)+.91
      box(x,-start-run*(n+.5),h/2,.12,run,h,bronze,true)
    }
  }
  // Ochre, cobalt and vermilion bays, posts and transverse ceiling beams.
  const colors=['#c47724','#c49c32','#a3372b','#537795']
  for(let i=0;i<4;i++){
    const z=-.29-(i+.5)*(depth-.58)/4
    for(const k of sides){
      const x=k<0?left+.31:right-.31
      box(x,z,1.55,.06,(depth-.58)/4,3.1,colors[(i+(k>0?1:0))%4])
      for(const l of sides){
        const at=z+l*.94
        box(x-k*.058,at,1.66,.056,1.54,1.22,iron)
        box(x-k*.096,at,1.66,.02,1.43,1.11,ivory)
        // Interpretive monochrome silhouettes. No unsourced image assets.
        box(x-k*.119,at,1.66,.026,1.32,1,'#a39d8f')
        for(const u of [-.31,.15]){
          box(x-k*.14,at+u,1.87,.016,.18,.23,'#4c4641')
          box(x-k*.14,at+u,1.45,.016,.37,.58,'#3b3836')
        }
      }
    }
    box(mid,z,H-.25,width-.56,.3,.5,ivory)
    for(const x of [-5,0,5]){
      lamps.push([x,H-.54,z])
      box(x,z,H-.54,.39,.26,.08,LANTERN)
    }
  }
  box(mid,-depth+.32,1.55,width-.56,.08,3.1,'#587d99')
  for(const x of [-4.6,4.6])for(const z of [-5.8,-11.4])wall(x,z,.36,.36)
  // Transparent display covers surround, rather than fill, the exhibits.
  function vitrine(key,x,z,w,d,title){
    feature(key,x,z+d/2+.65,'art',title)
    box(x,z,.36,w,d,.72,'#726452')
    box(x,z,.75,w+.06,d+.06,.06,bronze)
    for(const k of sides){
      box(x+k*(w/2-.012),z,1.13,.024,d,.7,'glass')
      box(x,z+k*(d/2-.012),1.13,w-.048,.024,.7,'glass')
    }
    box(x,z,1.49,w,d,.02,'glass')
    blocks.push({x,z,y:.75,w,t:d,h:1.5})
    if(key==='books'){
      for(let j=0;j<5;j++)box(x+(j-2)*.36,z,.845,.29,.44,.13,[oak,iron,bronze][j%3])
    }else{
      box(x,z,.91,w*.74,d*.72,.26,oak)
      box(x,z,1.06,w*.76,d*.74,.04,bronze)
    }
  }
  vitrine('books',-3,-8,2.32,1.06,'Publications')
  vitrine('effects',3,-9.55,2.54,1.22,'Personal effects')
  feature('history',mid,-14.95,'art','Life of Kwame Nkrumah')
  for(const x of [-3.3,3.3]){
    seats.push([x,-13.65])
    box(x,-13.65,.46,2.78,.57,.12,oak)
    for(const k of sides)box(x+k*1.07,-13.65,.2,.12,.47,.4,iron)
    blocks.push({x,z:-13.65,y:.26,w:2.78,t:.57,h:.52})
  }
  // Raised porch edges follow the same gradient as the approach.
  const guards=[]
  for(const k of sides)for(let n=0;n<6;n++)guards.push({x:k*1.79,z:.75+n*1.5,w:.1,t:1.5})
  // Two glazed leaves run behind the opaque returns. Motion is estimated.
  let floor,ground,offset,last=0,slide=0
  const leafX=(k,fraction)=>k*(door.length/4+fraction*1.15)
  const leaves=sides.map(k=>({x:leafX(k,0),z:-.36,k,w:door.length/2,t:.068}))
  const contains=(p,x,z)=>Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.t/2
  for(const p of blocks){
    if(p.y-p.h/2>2)continue
    const a=p.x-p.w/2,b=p.x+p.w/2,u=p.z-p.t/2,v=p.z+p.t/2
    plan.footprints.push({kind:p.h>1.8?'partition':'furniture',points:[[a,u],[b,u],[b,v],[a,v]]})
    obstacles.push([p.x,p.y-p.h/2,p.z,p.w,p.h,p.t])
  }
  const fixedCount=obstacles.length
  for(const l of leaves){
    l.row=[l.x,landing,l.z,l.w,2.54,l.t]
    obstacles.push(l.row)
  }
  // The static route goes through this automatic pair on approach. Review
  // both leaves at the end of their real travel, even from the far gallery.
  // Never move the player's doors, their solids or the live obstacle rows.
  function reviewObstacles(){
    if(!leaves.every(l=>l.hit&&l.group))return obstacles
    const snapshot=obstacles.slice(0,fixedCount)
    for(const l of leaves){
      const row=l.row.slice()
      row[0]=leafX(l.k,1)
      snapshot.push(row)
    }
    return snapshot
  }
  function tick(){
    const pos=G.player?.pos
    if(!pos||!offset||floor==null)return
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    if(now-last<4)return
    last=now
    const [x,z]=local(pos.x-offset.x,pos.z-offset.z)
    const open=Math.abs(x)<2.78&&Math.abs(z+.36)<3.6&&Math.abs(pos.y-offset.y-floor-landing)<2.4
    slide=Math.max(0,Math.min(1,slide+(open?1:-1)*dt*3.8))
    for(const l of leaves){
      l.x=l.row[0]=leafX(l.k,slide)
      if(l.group)l.group.position.x=l.x
      if(l.hit){
        const [a,b]=world(l.x,l.z)
        l.hit.x=a+offset.x
        l.hit.z=b+offset.z
      }
    }
  }
  function level(x,z){
    if(Math.abs(x)>1.84||z<=-end)return 0
    return z>-start?landing:Math.max(0,landing-rise*(1+Math.floor((-z-start)/run)))
  }
  // The entrance slope meets the mapped path at its far edge.
  const approach=10.5
  function porch(x,z){
    const t=z/approach
    return (1-t)*(floor+landing)+t*(ground(...world(x,approach))+.082)
  }
  const inPlan=(x,z)=>x>=left&&x<=right&&z<=0&&z>=-depth
  const art={id,door,tickEntry:tick,entryId:id+'-park',approach,pitch:-.06,wall(){},
    components:[{id:'main-leaves',glass:true,lightSource:false},
      {id:'exhibit-covers',glass:true,lightSource:false},...lamps.map((position,n)=>({
        id:'lamp-'+n,glass:false,lightSource:true,
        light:{kind:'lamp',position,floorId:plan.id,color:'#ffe5bb',control:'always',groupId:id}}))],
    splitContact:()=>true,
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(z>0&&z<9)return guards.some(p=>contains(p,x,z))
      if(!inPlan(x,z))return false
      tick()
      return blocks.some(p=>p.y-p.h/2<2&&contains(p,x,z))||leaves.some(p=>contains(p,x,z))
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(z>0&&z<=approach&&Math.abs(x)<=1.84){tick();return porch(x,z)}
      if(!inPlan(x,z))return
      tick()
      return floor+level(x,z)
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(!inPlan(x,z)||z>-.16)return
      const feet=y+ground(ox,oz)-floor-level(x,z)
      if(feet<-.44||feet>2.2)return
      tick()
      const r=plan.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      return {name,id:plan.id,plans,x,z,planAngle:-yaw,room:r?.name||name,obstacles,reviewObstacles,outline:true}
    },
    interior(b,ctx){
      ground=ctx.ground
      offset=ctx.offset
      floor=b.base+.15
      if(!ctx.store||!offset)return
      function hit(x,z,w,t,low,high,kind='wall',meta){
        const [a,v]=world(x,z),y=offset.y+floor
        return ctx.store.add(ctx.solid(a+offset.x,v+offset.z,w/2,t/2,yaw,y+low,y+high,kind,meta))
      }
      for(const p of blocks)hit(p.x,p.z,p.w,p.t,p.y-p.h/2,p.y+p.h/2)
      for(const p of guards){
        const h=porch(p.x,p.z)-floor
        hit(p.x,p.z,p.w,p.t,h-.2,h+1)
      }
      hit(mid,-depth/2,width,depth,-.21,0)
      hit(0,-start/2,3.68,start,0,landing)
      for(let n=0;n<steps-1;n++)hit(0,-start-run*(n+.5),3.68,run,0,landing-rise*(n+1))
      for(const l of leaves)l.hit=hit(l.x,l.z,l.w,l.t,landing,landing+2.54,'smooth',{sweepRadius:2.5,noGrip:true})
    },
    drawElevation(b,{i,box:paint,quad,T,parent}){
      if(i!==0)return true
      const base=floor??b.base+.15
      b.doors.push({...door,y:base+landing})
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        paint(x,base+p.y,z,p.w,p.h,p.t,yaw,p.color)
      }
      if(ground){
        const pt=(x,z,y=porch(x,z))=>{const [a,v]=world(x,z);return [a,y,v]}
        for(const k of sides){
          const x=k*1.79
          for(let n=0;n<=6;n++){
            const z=n*1.5,[a,v]=world(x,z)
            paint(a,porch(x,z)+.49,v,.074,1,.074,yaw,iron)
            if(!n)continue
            for(const h of [.54,.96]){
              const point=(u,d)=>pt(u,d,porch(u,d)+h)
              quad(point(x-.05,z-1.5),point(x-.05,z),point(x+.05,z),point(x+.05,z-1.5),bronze)
              for(const l of sides){
                const u=x+l*.05
                quad(point(u,z-1.5),point(u,z),pt(u,z,porch(u,z)+h-.06),
                  pt(u,z-1.5,porch(u,z-1.5)+h-.06),bronze)
              }
            }
          }
        }
        for(let j=0;j<14;j++){
          const a=j*.75,b=a+.75
          for(let n=-2;n<2;n++){
            const x=n*.92
            quad(pt(x,a),pt(x,b),pt(x+.92,b),pt(x+.92,a),(n+j)%2?'#bdaf94':'#cfc3ac')
          }
          for(const k of sides){
            const x=k*1.84
            quad(pt(x,a),pt(x,b),pt(x,b,ground(...world(x,b))-.12),
              pt(x,a,ground(...world(x,a))-.12),lime)
          }
        }
      }
      const root=new T.Group()
      root.position.set(ox,base,oz)
      root.rotation.y=yaw
      parent.add(root)
      const geo=new T.BoxGeometry()
      const glass=new T.MeshStandardMaterial({color:0xb8d6dc,roughness:.14,transparent:true,opacity:.21,depthWrite:false})
      const frame=new T.MeshStandardMaterial({color:0x433a30})
      function cube(group,x,y,z,w,h,d,m){
        const mesh=new T.Mesh(geo,m)
        mesh.scale.set(w,h,d)
        mesh.position.set(x,y,z)
        group.add(mesh)
        return mesh
      }
      for(const p of panes)cube(root,p.x,p.y,p.z,p.w,p.h,p.t,glass)
      for(const l of leaves){
        const g=l.group=new T.Group()
        g.position.set(l.x,landing,l.z)
        root.add(g)
        for(const k of sides)cube(g,k*.514,1.27,0,.072,2.54,.068,frame)
        for(const y of [.1,1.13,2.44])cube(g,0,y,0,.956,.2,.068,frame)
        for(const [y,h] of [[.615,.83],[1.785,1.11]])cube(g,0,y,0,.956,h,.024,glass)
        for(const k of sides)cube(g,-l.k*.38,1.12,k*.054,.04,.39,.048,frame)
        g.children[0].onBeforeRender=tick
      }
      for(const n of [4,10]){
        const [x,y,z]=lamps[n],light=new T.PointLight(0xffe5bb,17,9,2)
        light.position.set(x,y-.11,z)
        root.add(light)
      }
      if(offset)for(const [x,z] of seats){
        const [u,v]=world(x,z)
        addBench(parent,new T.Matrix4().makeRotationY(yaw).setPosition(u,base,v),offset)
      }
      geo.addEventListener('dispose',()=>{glass.dispose();frame.dispose()})
      return true
    }}
  return art
}
