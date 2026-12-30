// map-ref: q10333798-mar-pilotis
// MAR, Praça Mauá. Ground-floor study 2026-12-28. Escola do Olhar pilotis,
// not the adjacent Palacete Dom João VI (49657400) or service wing 433273659.
// https://api.openstreetmap.org/api/0.6/way/49657406/full.json v8 2025-12-31
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/6226/9262.pbf
// In school coordinates, decoded corners (0,.2),(.2,14.8),(-49.1,14.9),(-49.2,.3).
// Separate palace starts at x=8.5. Service front (-36,-3.5) to (3.6,-5.8).
// Walk 0570940199 reached the generic service elevation, not the shop.
// The ochre joint marks the left turn. Keep M outdoors up to the glass.
// Praça Mauá: x=4.25 from z=21 to -1.55, then toward x=-22 at fixed z.
// Direct start -22.89662406,-43.18203276 facing -22.89678620,-43.18209802.
// Axial aisle >=1.45 m per side until the 1.425 m framed opening.
// Minimum overhead 2.5 m at lintel. Level return by same path, no stair.
// Architect ground plan (2010 drawing file, uploaded 2015), 1/3 open, 4 enclosed.
// 2013 publication and larger drawing, side door faces the sculpture court:
// https://www.archdaily.com.br/br/01-108254/mar-museu-de-arte-do-rio-bernardes-jacobsen-arquitetura
// https://images.divisare.com/images/f_auto%2Cq_auto%2Cw_auto/v1/project_images/3804114/MAR-02-GROUND-FLOOR/jacobsen-arquitetura-bernardes-arquitetura-leonardo-finotti-mar-art-museum-of-rio.jpg
// 2022 museum plan p13 and current services, consulted 2026-12-28:
// https://museudeartedorio.org.br/wp-content/uploads/2023/06/MAR-PLANO-MUSEOLOGICO-WEB.pdf#page=13
// https://museudeartedorio.org.br/visite/servicos/
// https://museudeartedorio.org.br/visite/horarios-e-ingresso/
// Plaza June 2025, oblique entrance, lift front:
// https://p2.trrsf.com.br/image/fget/cf/478/481/smart/images.terra.com/2025/06/24/1147435201-01-mar.jpg
// https://mir-s3-cdn-cf.behance.net/project_modules/max_1200_webp/25fc1e186702131.6579f26ec0227.jpg
// https://mir-s3-cdn-cf.behance.net/project_modules/max_1200_webp/ff711c160507995.63b5a1a9775b9.jpg
// Estimated heights, columns, glazing, sliding operation, fixtures and shop depth.
// Fit the retail bay short of the mapped service wing. No access claim beyond
// the lift fronts, staff core or exhibition exit. No cafe tenancy assumed.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='Q10333798',name='Museu de Arte do Rio',shop='Loja Parceria Carioca'
const source='https://jacobsenarquitetura.com/content/uploads/2015/10/2010_mar_plantas_terreo.png'
const white='#f4f2ea',steel='#829097',wood='#ae7650',ink='#304042',pi=Math.PI
const signs=[-1,1]
export function apply(data,frame,key,i,j){
  if(i!==6226||j!==9262)return
  const [ox,oz]=frame.position(-22.8966647,-43.182033)
  const [sx,sz]=frame.position(-22.8970779,-43.1821993)
  const yaw=Math.atan2(sz-oz,ox-sx),c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,z)=>[ox+c*x+s*z,oz+c*z-s*x]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const candidates=new Set()
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.rim?.[0])continue
    const outer=b.rim[0].map(p=>local(...p))
    if(![[0,0],[0,15],[-49,15],[-49,0]].every(([x,z])=>
      outer.some(([a,d])=>Math.hypot(x-a,z-d)<1.65)))continue
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.residence||b.tiered)return
    candidates.add(b)
  }
  if(candidates.size!==1)return
  const [b]=candidates,holes=b.rim.slice(1).map(r=>r.map(p=>local(...p)))
  const art=pilotis(world,local,yaw,holes)
  const previous=data.mask.paving,trees=data.treeFits
  data.mask.paving=(x,z)=>art.paved(x,z)||!!previous?.(x,z)
  data.treeFits=(x,z,r)=>!art.paved(x,z,r)&&trees(x,z,r)
  Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:24,
    levels:6,shape:'flat',pitched:false,unknown:false,colour:white,tile:white})
}

function pilotis(world,local,yaw,holes){
  const edge=-15,west=-34,depth=3.1,mid=-depth/2,half=.735,H=3.35
  const [dx,dz]=world(edge,mid),[ox,oz]=world(0,0)
  const door={x:dx,z:dz,length:2*half,normal:yaw+pi/2,primary:true}
  const plan={building:id,id:'T',floorLabel:'T',revision:4,estimated:true,partial:true,y:0,source,
    rooms:[{id:'loja',name:shop,kind:'room',x:west,z:-depth,w:edge-west,d:depth}],
    features:[{id:id+'-saida',name:'Pilotis',kind:'exit',x:edge-.65,z:mid,to:[],outdoors:true,publicEntry:true},
      {id:id+'-balcao',name:'Balcão',kind:'service',x:-29.65,z:mid,to:[]}],
    doors:[[edge,mid,0,2*half]],links:[],footprints:[],furniture:[],mapOrigin:'generated-collision'}
  const blocks=[],parts=[],seats=[],lights=[],glass=[]
  const put=(x,z,y,w,d,h,col)=>parts.push({x,z,y,w,d,h,col})
  function fix(x,z,w,d,h,col,y=0){
    blocks.push({x,z,w,d,h,y})
    if(col)put(x,z,y+h/2,w,d,h,col)
  }
  function gap(x,z){
    return holes.some(r=>{
      let inside=false
      for(let i=0,j=r.length-1;i<r.length;j=i++){
        const [a,b]=r[i],[u,v]=r[j]
        if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inside=!inside
      }
      return inside
    })
  }
  // Public gate between the two buildings, X 0.45..8.1. No shop map here.
  // Individually seat the fence panels on the varying public edge.
  for(let x=-49;x<0;x+=1.75){
    fix(x+.875,15,1.75,.08,2.12,null)
    glass.push([x+.875,1.06,15,1.75,2.12,0])
  }
  for(let x=-49;x<=0;x+=1.75)put(x,15,1.05,.055,.06,2.1,steel)
  fix(-48.9,7.5,.2,15,5.3,white)
  for(let i=0;i<=11;i++)for(const z of [.55,7.5,14.45]){
    const x=-44.6+i*4.02
    if((z<1&&x>-34&&x<-12)||gap(x,z))continue
    fix(x,z,.48,.48,5.3,white)
  }
  // Four lift bays face the open foyer. No fictitious floor selector.
  fix(-22.5,2.4,20,4.8,5.3,white)
  for(let i=0;i<4;i++){
    const x=-14-i*2.63
    put(x,4.84,1.29,1.62,.09,2.58,steel)
    for(const k of signs)put(x+k*.358,4.9,1.2,.701,.055,2.4,'#bec5c2')
    put(x,4.91,2.85,.25,.06,.12,ink)
    put(x+.95,4.85,1.2,.12,.06,.28,steel)
  }
  for(const x of [-7,-4.9]){
    fix(x,8,.64,.58,1.48,white)
    put(x,8.31,1.14,.49,.05,.53,ink)
    put(x,8.34,1.27,.36,.018,.06,LANTERN)
  }
  for(const x of [-38,-29,-19]){
    seats.push([x,10.2])
    fix(x,10.2,2.78,.64,.52,null)
  }
  // QA 66a0596d12: the grade climbs toward the pilotis. Keep the shop
  // ceiling fixed and seat the adjoining canopy above the entire passage.
  const thickness=.24,fixture=.085,drop=.08,paver=.008,headroom=2.5
  fix((west+edge)/2,mid,edge-west,depth,thickness,white,H)
  const canopy={x:edge/2,z:mid,w:-edge,d:depth,h:thickness,y:H}
  const fascia={x:edge+.035,z:mid,w:.07,d:depth,h:thickness,y:H-thickness}
  blocks.push(canopy,fascia)
  if(!holes.length)fix(-24.5,7.5,49,15,.23,null,5.235)
  fix(west,mid,.14,depth,H,white)
  fix((west+edge)/2,-depth,edge-west,.13,H,white)
  fix((west+edge)/2,0,edge-west,.12,H,white)
  for(const k of signs){
    const d=depth/2-half,z=mid+k*(half+d/2)
    fix(edge,z,.07,d,2.5,null)
    glass.push([edge,1.25,z,d,2.5,pi/2])
    put(edge,mid+k*half,1.25,.08,.045,2.5,steel)
    put(edge,mid+k*(depth/2-.04),1.25,.09,.07,2.5,steel)
  }
  fix(edge,mid,.14,depth,H-2.5,white,2.5)
  // Ground-floor concession 9881/2024, Praça Mauá 5. One public room.
  // https://oei.int/pt/escritorios/brasil/contratacoes/concorrencia-no-9881-2024/
  // Retail joinery is interpretive. Give each bay one finished envelope
  // shared by the plan and solids, including the worktop and shelf fronts.
  const back=-depth+.12
  function casework(x,w,d,h){
    const z=back+d/2
    fix(x,z,w,d,h,null)
    plan.furniture.push([x,z,w,d])
    return z
  }
  // Two counter heights, with the low end facing arriving visitors.
  for(const [x,w,h] of [[-31.65,2.7,1.03],[-29.65,1.3,.78]]){
    const z=casework(x,w,.78,h)
    put(x,z,h-.03,w,.78,.06,white)
    put(x,z,.06,w-.12,.58,.12,ink)
    put(x,z,(h+.06)/2,w-.04,.65,h-.18,wood)
    for(let j=0;j<Math.floor(w/.1);j++)
      put(x-w/2+.06+j*.1,z+.335,(h+.06)/2,.035,.02,h-.18,'#885839')
  }
  const inks=[ink,'#ae533b','#dabc85','#277f80','#c08663']
  for(const x of [-25,-19]){
    const z=casework(x,4,.5,1.9)
    put(x,back+.024,.95,4,.048,1.9,wood)
    for(const off of [-1.975,0,1.975])put(x+off,z,.95,.05,.5,1.9,wood)
    for(let j=0;j<5;j++){
      const y=.12+j*.44
      put(x,z,y,3.95,.5,.045,white)
      if(j===4)break
      for(const k of signs)for(let n=0;n<5;n++){
        const a=x+k*(.235+n*.376),col=inks[(n+j+(k+1))%5]
        if((n+j)%3===0){
          for(let i=0;i<3;i++){
            put(a,z+.045,y+.049+i*.053,.3,.26,.052,i===1?white:col)
          }
        }else{
          const h=.235+.034*((n+j)%4)
          put(a,z+.072,y+.023+h/2,.259,.082,h,col)
          put(a,z+.115,y+h*.74,.18,.004,.023,white)
          put(a,z+.115,y+h*.58,.12,.004,.009,white)
        }
      }
    }
  }
  // Continue the soffit lighting down to the display faces. Keep the
  // opposite side open along the entire aisle, including the turning end.
  for(const x of [-25,-19]){
    put(x,-2.48,2.64,3.86,.15,.09,steel)
    put(x,-2.48,2.588,3.79,.107,.014,LANTERN)
    lights.push([x,2.56,-2.48])
  }
  for(const x of [-32,-28,-24,-20,-16,-11,-6,-2])lights.push([x,H-.08,mid])
  for(const x of [-41,-33,-25,-17,-9,-2])for(const z of [6.2,12.5])lights.push([x,5.16,z])
  // Metadata, emitting strips and the box contacts use the same fitted height.
  const outside=lights.filter(([x,,z])=>z===mid&&x>edge)
  function fitCanopy(){
    let high=base
    for(let x=edge;x<=0;x+=.5)for(const z of [-depth,-2.5,-2,mid,-1,-.5,0]){
      if(gap(x,z))continue
      const y=grade(x,z)
      if(Number.isFinite(y))high=Math.max(high,y)
    }
    // Clear the same opening as the shop lintel even under the fixture.
    canopy.y=Math.max(H,high-base+headroom+drop+fixture/2)
    fascia.h=canopy.y-fascia.y
    for(const pos of outside)pos[1]=canopy.y-drop
    canopyRow[1]=canopy.y
    fasciaRow[4]=fascia.h
  }
  // Recessed floor bands and vertical translucent channel glazing.
  for(let i=0;i<5;i++){
    const y=5.3+i*3.65
    for(const z of [.05,14.95]){
      put(-24.5,z,y,49.3,.58,.29,white)
      glass.push([-24.5,y+1.84,z,49,3.42,0])
      for(let j=0;j<98;j++)put(-48.75+j*.5,z+(z>7 ? .12 : -.12),y+1.84,.13,.07,3.4,
        j%13<3?'#416267':'#add1c9')
    }
    for(const x of [-49,0]){
      put(x,7.5,y,.55,15,.29,white)
      glass.push([x,y+1.84,7.5,15,3.42,pi/2])
    }
  }
  const moving=signs.map(k=>({k,z:mid+k*half/2}))
  let ground,base,offset,last=0,slide=0
  const track=edge+.1
  function align(l){
    l.row[2]=l.z
    if(l.group)l.group.position.z=l.z
    if(l.hit){
      const [x,z]=world(track,l.z)
      l.hit.x=offset.x+x;l.hit.z=offset.z+z
    }
  }
  function tick(){
    const p=G.player?.pos,now=performance.now()
    if(!p||!offset||now-last<5)return
    const [x,z]=local(p.x-offset.x,p.z-offset.z)
    const open=Math.abs(x-edge)<3&&Math.abs(z-mid)<2&&Math.abs(p.y-offset.y-base)<2.5
    const delta=Math.min(.12,(now-last)/1000)*4
    last=now
    slide=Math.max(0,Math.min(1,slide+(open?delta:-delta)))
    for(const l of moving){
      l.z=mid+l.k*(half/2+(half+.035)*slide)
      align(l)
    }
  }

  const low=blocks.filter(p=>p.y<1.95)
  const canopyRow=[canopy.x,canopy.y,mid,canopy.w,thickness,depth]
  const fasciaRow=[fascia.x,fascia.y,mid,fascia.w,thickness,depth]
  const obstacles=blocks.filter(p=>p!==canopy&&p!==fascia&&p.x+p.w/2>=west&&p.x-p.w/2<=edge+.2&&p.z-p.d/2<=0)
    .map(p=>[p.x,p.y,p.z,p.w,p.h,p.d])
  // Both the live and open-door obstacle sets retain these fitted rows.
  obstacles.push(canopyRow,fasciaRow)
  const opened=obstacles.concat(signs.map(k=>[track,0,mid+k*(1.5*half+.035),.07,2.5,half]))
  for(const l of moving)obstacles.push(l.row=[track,0,l.z,.07,2.5,half])
  const reviewObstacles=()=>moving.every(l=>l.hit&&l.group)?opened:obstacles
  // The rear building starts at z=-4.7 or farther behind the shop approach.
  // Give the open passage a continuous margin before reaching its wall.
  const rear=x=>x<west?0:x<edge?-depth:-4.4
  const paved=(x,z,r=0)=>!gap(x,z)&&x>=-49-r&&x<=8+r&&
    z>=rear(x+r)-r&&z<=(x< -r?15:21)+r
  // Same vertex datum for the rendered tiles and walking triangles.
  // Keep the rear transition outside the full width of the first bay.
  const apron=edge+1
  const vertices=new Map()
  function finish(x,z){
    const key=x*1000+Math.round(z*10)
    if(vertices.has(key))return vertices.get(key)
    const soil=ground(...world(x,z))
    let y
    if(x>=west&&x<=apron&&z>=-depth&&z<=0)y=base+paver
    else{
      const run=Math.max(0,x-apron,west-x,z)
      const fade=Math.min(1,run/(-apron))
      const rearFit=x>=edge?Math.max(0,Math.min(1,(z+4.4)/(4.4-depth))):1
      const margin=Math.max(0,Math.min(1,(8-x)/2,(21-z)/3,(x+49)/2,
        rearFit,x<west?Math.max(1-(west-x)/2,z/3):1))
      y=soil+margin*(paver+Math.max(.085,(base-soil)*(1-fade)))
    }
    vertices.set(key,y)
    return y
  }
  function grade(x,z){
    if(base==null)return ground(...world(x,z))
    // Non-unit back rows are [-4.4,-depth] and [-depth,-2].
    // district.quad(a,b,c,d) uses diagonal a-c. Both halves agree at u=v.
    const i=Math.min(7,Math.floor(x)),u=x-i
    const j=z< -depth?-4.4:z< -2?-depth:Math.min(20,Math.floor(z))
    const end=j===-4.4?-depth:j===-depth?-2:j+1
    const v=(z-j)/(end-j)
    const a=finish(i,j),c=finish(i+1,end)
    return v>=u?(1-v)*a+(v-u)*finish(i,end)+u*c:
      (1-u)*a+(u-v)*finish(i+1,j)+v*c
  }
  // Rigid casework, seats and kiosks move with their footing. Stretch the
  // posts down to the court while leaving the ceiling in its own datum.
  function support(x,z,y,h){
    if(!ground||y>=5||z<0)return [0,h]
    const post=h===5.3
    if(!post&&y>2.9)return [0,h]
    if(x>=-32.5&&x<=-12.5&&z>=2.4&&z<5){
      const dy=grade(-22.5,2.4)-base
      return [dy,post?Math.max(.1,h-dy):h]
    }
    const foot=z>7.9&&z<8.5?8:z
    const delta=grade(x,foot)-base
    return [delta,post?Math.max(.1,h-delta):h]
  }
  const plans=[plan]
  // QA cb33ddb9a9: the former 9 m approach projected to (-6,mid),
  // directly under the canopy [edge,0] x [-depth,0]. Start on the ochre
  // turn between its end and the Palacete (nearest mapped x=8.5).
  // Door normal is local +X. Approach probes at mid +/- .5 stay in the court.
  const courtX=4.25
  return {id,door,entryId:id+'-loja',approach:courtX-edge,pitch:-.05,
    wall(){},roof(){return true},splitContact:()=>true,tickEntry:tick,
    components:[{id:'vitrine',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'luz-'+i,glass:false,lightSource:true,light:{kind:'lamp',position,
        floorId:position[0]<edge&&position[2]<0?'T':null,color:'#fff0d6',control:'always',groupId:id}}))],
    paved(px,pz,pad=0){
      const [x,z]=local(px,pz)
      return paved(x,z,pad)
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      tick()
      return !gap(x,z)&&(low.some(p=>Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.d/2)||
        moving.some(l=>Math.abs(x-track)<.035&&Math.abs(z-l.z)<=half/2))
    },
    // QA c833287afa. https://www.openstreetmap.org/way/173419300 passes
    // under the gate on layer -1. OpenFreeMap 20261220_080001_pt 14/6226/9262
    // transportation_name retains the primary road name without its layer.
    // Only claim the outdoor court at foot level. The shop owns its own map.
    outdoorTitleAt(px,pz,feet){
      if(base==null||!Number.isFinite(feet))return
      const [x,z]=local(px,pz)
      if(!paved(x,z)||(x>=west&&x<=edge&&z<0))return
      const height=feet-grade(x,z)
      if(height>=-.35&&height<=.8)return name
    },
    walkAt(px,pz){
      if(base==null)return
      const [x,z]=local(px,pz)
      if(!paved(x,z))return
      tick()
      return grade(x,z)
    },
    mapAt(px,pz,y){
      if(base==null)return
      const [x,z]=local(px,pz),feet=y+ground(dx,dz)-base
      if(x>=edge||x<=west||z<=-depth||z>=0||feet<-.32||feet>=H||gap(x,z))return
      return {name,plans,id:'T',room:shop,x,z,planAngle:-yaw,obstacles,reviewObstacles,outline:true}
    },
    interior(b,ctx){
      ground=ctx.ground;offset=ctx.offset
      let high=ground(dx,dz)
      // Include the entire first paving bay outside the glass, both
      // jambs and the sliding track in the high-water sample.
      for(let x=west;x<=apron;x+=.5)for(const z of [-depth,-2.5,-2,mid,-1,-.5,0]){
        if(!paved(x,z))continue
        const y=ground(...world(x,z))
        if(Number.isFinite(y))high=Math.max(high,y)
      }
      vertices.clear()
      base=high+.085
      fitCanopy()
      if(!ctx.store)return
      for(const p of blocks){
        const [delta,h]=support(p.x,p.z,p.y,p.h)
        const [x,z]=world(p.x,p.z),y=base+offset.y+p.y+delta
        ctx.store.add(ctx.solid(x+offset.x,z+offset.z,p.w/2,p.d/2,yaw,y,y+h,'wall'))
      }
      for(const l of moving){
        const [x,z]=world(track,mid+l.k*half/2),y=base+offset.y
        l.hit=ctx.store.add(ctx.solid(x+offset.x,z+offset.z,.035,half/2,yaw,y,y+2.5,
          'smooth',{sweepRadius:1.65,noGrip:true}))
        align(l)
      }
    },
    drawElevation(b,{i,box,quad,T,parent}){
      if(i!==0)return true
      const y0=base??b.base
      b.doors.push({...door,y:y0})
      const emit=(x,z,y,w,d,h,col)=>{
        const [u,v]=world(x,z)
        box(u,y0+y,v,w,h,d,yaw,col)
      }
      for(const p of [canopy,fascia]){
        emit(p.x,p.z,p.y+p.h/2,p.w,p.d,p.h,white)
      }
      for(const [x,y,z] of lights)if(z!==-2.48&&!gap(x,z))emit(x,z,y,1.5,.21,fixture,LANTERN)
      for(const p of parts){
        const [delta,h]=support(p.x,p.z,p.y-p.h/2,p.h)
        emit(p.x,p.z,p.y+delta+(h-p.h)/2,p.w,p.d,h,p.col)
      }
      const vertex=(x,z,y)=>{
        const [u,v]=world(x,z)
        return [u,y,v]
      }
      const tile=(x,z)=>vertex(x,z,ground?finish(x,z):y0+paver)
      for(let x=-49;x<8;x++){
        const rows=x<west?[0]:x<edge?[-depth,-2,-1,0]:[-4.4,-depth,-2,-1,0]
        for(let j=1;j<=(x<0?15:21);j++)rows.push(j)
        for(let j=1;j<rows.length;j++){
          const z=rows[j-1],end=rows[j]
          if(gap(x+.5,(z+end)/2))continue
          const joint=(x===4&&z>=-2&&z<15)||(x>=edge&&x<=4&&z===-2)
          const colours=x<edge&&z<0?['#c0a17e','#c6a883']:['#ccc9c2','#d1cfc9']
          quad(tile(x,z),tile(x,end),tile(x+1,end),tile(x+1,z),
            joint?'#b48c60':colours[Math.abs(x+end)%2])
        }
      }
      // The mapped school has a single outer ring. Retain any later open court
      // at both soffit and cap instead of spanning the void with a whole slab.
      const step=holes.length?1:49
      for(let x=-49;x<0;x+=step)for(let z=0;z<15;z+=step){
        const d=Math.min(15-z,step)
        if(gap(x+step/2,z+d/2))continue
        emit(x+step/2,z+d/2,5.35,step,d,.23,white)
        emit(x+step/2,z+d/2,23.61,step,d,.26,white)
      }
      const root=new T.Group()
      root.position.set(ox,y0,oz);root.rotation.y=yaw;parent.add(root)
      const pane=new T.PlaneGeometry(),cube=new T.BoxGeometry()
      const clear=new T.MeshStandardMaterial({color:0xb2d6db,roughness:.19,
        transparent:true,opacity:.19,side:T.DoubleSide,depthWrite:false})
      const trim=new T.MeshStandardMaterial({color:steel,roughness:.36})
      pane.addEventListener('dispose',function release(){
        pane.removeEventListener('dispose',release)
        clear.dispose();trim.dispose()
      })
      function sheet(group,x,y,z,w,h,a){
        const mesh=new T.Mesh(pane,clear)
        mesh.position.set(x,y,z);mesh.rotation.y=a;mesh.scale.set(w,h,1)
        mesh.onBeforeRender=tick;group.add(mesh)
      }
      for(const [x,y,z,w,h,a] of glass){
        const [delta]=support(x,z,y-h/2,h)
        sheet(root,x,y+delta,z,w,h,a)
      }
      for(const l of moving){
        const group=l.group=new T.Group()
        group.position.set(track,0,l.z);root.add(group)
        sheet(group,0,1.25,0,half-.036,2.42,pi/2)
        for(const k of signs)for(const [z,y,d,h] of [[k*(half-.018)/2,1.25,.018,2.5],[0,1.25+k*1.23,half,.04]]){
          const bar=new T.Mesh(cube,trim)
          bar.position.set(0,y,z);bar.scale.set(.055,h,d);group.add(bar)
        }
      }
      if(offset)for(const [x,z] of seats){
        const [u,v]=world(x,z)
        addBench(parent,new T.Matrix4().makeRotationY(yaw).setPosition(u,ground?grade(x,z):y0,v),offset)
      }
      for(const [x,y,z] of [[-28,3.12,mid],[-25,2.56,-2.48],[-19,2.56,-2.48],[-17,5,6.2],[-2,5,12.5]]){
        const lamp=new T.PointLight(0xfff0d6,y>4?28:14,y>4?10:7,2)
        lamp.position.set(x,y,z);root.add(lamp)
      }
      return true
    }
  }
}
