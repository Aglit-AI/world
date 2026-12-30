// map-ref: osm455721904-sarvato-g. Reviewed 2026-12-28.
// https://citypalace.org/pdfs/Brochure.pdf#page=2 (PDF 2025-05-16)
// Visitor site diagram #2, Diwan-e-Khas, Gangajalis. Ground level only.
// https://commonwealthassociationofmuseums.org/wp-content/uploads/2020/07/AccessInMuseums-English-print.pdf
// 2016 CAM workshop, March 2016 museum Braille guide and pp 59–60:
// marble piers, 3 ft platform, four stepped approaches, lamps, pots.
// No orientation for the cleared palanquin ramp. Omitted ramps, roof
// cafe, corner interiors and any passage through adjoining court walls.
// https://imaginoso.com/files/styles/960x960/public/india/jaipur/2401-jaipur-city-palace-sarvato-bhadra-diwan-i-khas-119.jpg.webp?itok=Hhb7pm--
// https://reassuring-breeze-03b7dee7bc.media.strapiapp.com/1_9411ca186f.jpg
// https://i0.wp.com/somanytraveltales.com/wp-content/uploads/2023/10/Silver-Urns.jpg?resize=1024%2C715&ssl=1
// https://www.mapsofindia.com/maps/rajasthan/images/city-palace/Silver-urn-at-diwan-i-khas.jpg
// https://www.sbs.com.au/language/hindi/en/podcast-episode/worlds-largest-silver-urns-city-palace-jaipur/plmmayldw
// 5 ft 2 in vessels. Photo dates uncertain. Three-bay open faces, cases
// either side of the axial passage, paired planters and marble inlay.
// OSM contributors https://www.openstreetmap.org/way/455721904
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/11642/6918.pbf
// Group 21816100, POI 4557219042, walk 1701894100. Whole ring in tile.
// South court is the modeled approach from the Mubarak side. High confidence
// in footprint and central axes. Estimate case compass side, corner depth,
// six risers, lighting, pier grid and court finish. No unverified gate cut.
import {G} from '../../../../core.js'
import {handmade} from '../handmade.js'
import {LANTERN} from '../../../../characters/look/palette.js'

const id='osm455721904-sarvato',name='Sarvato Bhadra · Diwan-i-Khas'
const source='https://citypalace.org/pdfs/Brochure.pdf#page=2'
const angle=-Math.atan2(6.125,26.62),c=Math.cos(angle),s=Math.sin(angle)
const lime='#f5e5ce',rose='#c67b65',red='#a44d39',stone='#d5b995'
const gold='#bc894d',wood='#603b2f',ink='#483737'
const sides=[-1,1],edge=16.4,hall=13.5,H=.9144,n=6,run=.36,foot=edge+n*run
const rise=H/n,half=1.52,end=22.6
export function apply(data,frame,key,i,j){
  if(i!==11642||j!==6918)return
  const [x0,z0]=frame.position(26.9258,75.8237)
  const cx=x0+16.16,cz=z0-73.41
  const world=(x,z)=>[cx+x*c+z*s,cz+z*c-x*s]
  const local=(x,z)=>[(x-cx)*c-(z-cz)*s,(x-cx)*s+(z-cz)*c]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.campusArt||b.authored||b.profile||b.model||b.part||b.lift||b.residence)continue
    const ring=b.rim?.[0]
    if(!ring||![[6.31,-90.05],[32.93,-84.19],[26.01,-56.51],[-.61,-62.9]]
      .every(([u,v])=>ring.some(([x,z])=>Math.hypot(x-x0-u,z-z0-v)<.86)))continue
    const art=pavilion(world,local)
    const old=data.mask?.paving,fits=data.treeFits
    if(data.mask)data.mask.paving=(x,z)=>art.paved(x,z)||!!old?.(x,z)
    if(fits)data.treeFits=(x,z,r)=>!art.paved(x,z,r)&&fits(x,z,r)
    Object.assign(b,handmade,{name,height:8,levels:1,anchor:art.door,campusArt:art,
      colour:rose,tile:red,shape:'flat',pitched:false,unknown:false})
    return
  }
}

function pavilion(world,local){
  const parts=[],hits=[],decks=[],lights=[],entries=[],obstacles=[]
  const plan={building:id,id:'G',floorLabel:'G',y:0,estimated:true,partial:true,revision:2,source,
    rooms:[{id:'hall',name:'Sarvato Bhadra',kind:'hall',x:-hall,z:-hall,w:2*hall,d:2*hall}],
    features:[],footprints:[],doors:[],windows:[],furniture:[],obstacles,mapOrigin:'generated-collision'}
  // The corners are closed rooms, not parts of the public hall.
  const a=6.6,h=hall
  plan.rooms[0].visitRings=[[[-a,-h],[a,-h],[a,-a],[h,-a],[h,a],[a,a],
    [a,h],[-a,h],[-a,a],[-h,a],[-h,-a],[-a,-a]]]
  const plans=[plan]
  // Box bottom and top relative to the marble surface. Identical spans
  // feed ground blockers, vertical contacts and the plan.
  function add(x,z,w,d,lo,hi,color,type){
    const p={x,z,w,d,lo,hi,color}
    if(color)parts.push(p)
    if(type==='deck')decks.push(p)
    if(type!=='solid')return
    hits.push(p)
    if(lo>=2.1||hi<=0)return
    const a=Math.max(-hall,x-w/2),b=Math.min(hall,x+w/2)
    const u=Math.max(-hall,z-d/2),v=Math.min(hall,z+d/2)
    if(a>=b||u>=v)return
    plan.footprints.push({kind:hi>3?'partition':'furniture',points:[[a,u],[b,u],[b,v],[a,v]]})
    obstacles.push([(a+b)/2,lo,(u+v)/2,b-a,hi-lo,v-u])
  }
  add(0,0,2*edge,2*edge,-H-.9,0,'#e8d8c4','deck')
  for(let k=-6;k<=6;k++){
    add(k*2.2,0,.018,26.8,0,.006,'#c3ae91')
    add(0,k*2.2,26.8,.018,0,.005,'#c3ae91')
  }
  const grid=[-6.6,-2.2,2.2,6.6]
  function pier(x,z){
    add(x,z,.96,.96,0,.23,stone)
    add(x,z,.8,.8,.23,.46,lime)
    add(x,z,.68,.68,.46,3.17,'#e9d5b7')
    // Base bounds also protect clearance at the first step onto marble.
    add(x,z,.96,.96,.225,.24,lime)
    add(x,z,.96,.96,0,.24,null,'solid')
    add(x,z,.8,.8,.24,.46,null,'solid')
    add(x,z,.68,.68,.46,3.16,null,'solid')
    for(const [y,w,t] of [[.5,.75,.12],[2.85,.76,.08],[3,.88,.16],[3.16,1.08,.18]])
      add(x,z,w,w,y,y+t,stone,y<3.16?'solid':undefined)
    // The camera probes above the no-grip shaft also meet the actual
    // projecting stone capital and the masonry above it.
    add(x,z,1.08,1.08,3.16,3.34,null,'solid')
    add(x,z,.72,.72,3.34,6.35,rose,'solid')
    add(x,z,.76,.76,3.4,3.49,lime)
  }
  for(const x of grid)for(const z of grid)if(Math.abs(x)<6||Math.abs(z)<6)pier(x,z)
  function face(swap,k){
    const point=(u,r)=>swap?[k*r,u]:[u,k*r]
    const put=(u,r,w,d,...rest)=>add(...point(u,r),swap?d:w,swap?w:d,...rest)
    const [x,z]=point(0,hall),[dx,dz]=world(x,z)
    const normal=angle+(swap?k*Math.PI/2:k>0?0:Math.PI)
    const key=id+'-'+entries.length
    entries.push({x:dx,z:dz,id:key,normal,length:3.44,primary:!swap&&k>0})
    plan.features.push({id:key,x,z,kind:'exit',name:'Courtyard',outdoors:true,publicEntry:true,to:[]})
    for(const u of [-4.4,0,4.4])plan.doors.push([...point(u,hall),swap?0:3.44,swap?3.44:0])
    for(let j=0;j<n;j++){
      const y=-j*rise
      put(0,edge+(j+.5)*run,half*2,run,-H-.85,y,lime,'deck')
      put(0,edge+(j+1)*run-.024,half*2,.048,y-.018,y+.002,stone)
    }
    for(const k of sides)put(k*(edge+half)/2,edge,edge-half,.035,-H,-.13,red)
    for(const u of grid)pier(...point(u,13.03))
    // Three cusped bays with a cream intrados. Repeat inside on the cross.
    for(const r of [13.03,6.6])for(const u of [-4.4,0,4.4]){
      const width=3.7/23
      for(let j=0;j<23;j++){
        const a=(j-11)/11.5
        const h=3.25+1.97*Math.sqrt(1-a*a)-.135*Math.abs(Math.sin(a*Math.PI*5))
        put(u+a*1.85,r,width,.58,h,6.35,rose)
        put(u+a*1.85,r,width,.62,h-.055,h+.055,lime)
      }
    }
    for(const side of sides){
      const u=side*10.05
      put(u,13.53,1.72,.1,0,2.62,wood)
      for(let j=-2;j<=2;j++)put(u+j*.29,13.6,.035,.04,.08,2.55,gold)
      for(const t of [-2.97,-1,1,2.97])put(u+t,13.53,.05,.06,.02,6.21,lime)
      for(const y of [.14,2.7,5.99])put(u,13.53,6.65,.06,y,y+.055,lime)
      put(u,13.6,1.92,.12,2.62,2.77,lime)
      put(side*3.22,15.18,1.16,1.16,0,.87,'#aa7960','solid')
      put(side*3.22,15.18,1.3,1.3,.78,.91,stone,'solid')
      put(side*3.22,15.18,1.16,1.16,.91,1.84,'#586b3a','solid')
      put(side*3.22,15.18,.87,.87,1.84,2.06,'#788348')
    }
    for(let j=-13;j<=13;j++)put(j,13.83,.18,.86,5.99,6.35,red)
    put(0,13.18,26.3,.078,.008,.016,'#976849')
    put(0,12.97,26.3,.034,.008,.016,'#976849')
  }
  for(const a of sides)for(const b of sides){
    add(10.05*a,10.05*b,6.9,6.9,0,6.35,rose,'solid')
    const x=15.48*a,z=15.48*b
    add(x,z,.71,.71,0,.45,red,'solid')
    add(x,z,.26,.26,.45,3.26,wood,'solid')
    for(const y of [.56,1,2.8,3.23,3.85])add(x,z,.49,.49,y,y+.1,red)
    add(x,z,.42,.42,3.33,3.85,LANTERN,'solid')
    add(x,z,.77,.77,3.92,4.09,wood,'solid')
    add(x,z,.34,.34,4.09,4.39,red,'solid')
  }
  for(const swap of [false,true])for(const k of [1,-1])face(swap,k)
  add(0,0,28.9,28.9,6.35,6.58,lime,'solid')
  add(0,0,28.25,28.25,6.58,6.8,red)
  add(0,0,27.6,27.6,6.8,7.28,rose)
  add(0,0,4.9,4.9,7.28,8.03,red)
  add(0,0,5.64,5.64,8.03,8.26,lime)
  // Keep each case midway between pier rows. Previously the 0.39 m
  // side gaps and the 0.77 m corner gap trapped the camera at the
  // south jambs. Leave 1.405 m to either row after the 0.48 m bases.
  // Keep the display in the same side bay but clear the view past
  // the inner shaft from the crossing. Seat the plinth against the
  // corner return (6.60 - 1.33) so no narrow blind slot remains.
  // https://commons.wikimedia.org/wiki/File:City_Palace_Jaipur_2022_July_--_silver_urn_of_Ganga_Jal.jpg
  const vessels=[-5.27,5.27],caseZ=(6.6+13.03)/2
  for(const x of vessels){
    add(x,caseZ,2.66,2.66,0,.16,'#842d34','solid')
    add(x,caseZ,2.66,2.66,2.38,2.46,ink,'solid')
    for(const a of sides)for(const b of sides)add(x+a*1.3,caseZ+b*1.3,.04,.04,.16,2.38,ink,'solid')
    // Four transparent faces between the rails. Match their outer
    // edges to the shell and keep the raised glass off the floor.
    for(const k of sides){
      add(x+k*1.295,caseZ,.02,2.61,.16,2.38,null,'solid')
      add(x,caseZ+k*1.295,2.57,.02,.16,2.38,null,'solid')
      add(x,caseZ+k*1.312,2.6,.016,.16,.21,wood)
      add(x+k*1.312,caseZ,.016,2.6,.16,.21,wood)
    }
    // Low wooden carriage, four supports, crimson cloth and
    // a brass information plate on the court side.
    for(const k of sides)for(const j of sides){
      add(x+k*.46,caseZ+j*.39,.12,.13,.16,.24,wood)
      add(x+k*.46,caseZ+j*.39,.17,.16,.24,.29,gold)
    }
    add(x,caseZ,1.23,1.12,.29,.35,wood)
    add(x,caseZ,1.26,1.15,.35,.37,'#ae3034')
    add(x,caseZ+1.02,.58,.31,.16,.22,wood)
    add(x,caseZ+1.02,.54,.27,.22,.228,gold)
    add(x,caseZ+1.02,.49,.22,.228,.231,ink)
    plan.features.push({id:id+'-urn-'+x,
      // Public viewing position, 0.94 m off the plinth on the centre aisle.
      x:x-Math.sign(x)*2.27,z:caseZ,kind:'exhibit',name:'Silver Gangajali',to:[]})
  }
  for(const z of [-9,0,9]){
    lights.push([0,4.43,z])
    add(0,z,.055,.055,5,6.35,gold)
    add(0,z,1.05,1.05,4.87,5,gold)
    for(let k=0;k<12;k++){
      const t=k*Math.PI/6
      add(.49*Math.cos(t),z+.49*Math.sin(t),.095,.095,4.48,4.87,LANTERN)
    }
    add(0,z,.31,.31,4.22,4.87,LANTERN)
    add(0,z,1.1,1.1,4.22,5,null,'solid')
  }
  const snapshots=new WeakMap()
  let floor,terrain
  const door=entries[0]
  const inside=(x,z)=>Math.max(Math.abs(x),Math.abs(z))<hall&&Math.min(Math.abs(x),Math.abs(z))<a
  function approach(x,z,sample=terrain,base=floor){
    const r=Math.max(Math.abs(x),Math.abs(z))
    return base-H+(sample(...world(x,z))+.012-base+H)*Math.max(0,Math.min(1,(r-foot)/(end-foot)))
  }
  return {id,door,plans,entryId:door.id,approach:9.5,pitch:-.06,
    wall(){},roof(){return true},splitContact:()=>true,
    components:[{id:id+'-cases',glass:true,lightSource:false},...lights.map((position,i)=>({id:id+'-pendant-'+i,lightSource:true,glass:false,
      light:{kind:'lamp',position,floorId:'G',color:'#ffe1b5',control:'always',groupId:id}}))],
    paved(px,pz,r=0){
      const [x,z]=local(px,pz)
      // The mesh ends in the open court, before the palace walls. Carry
      // the hard surface through the south arrival and the return path.
      // OSM group 21816100 bounds in this frame: south wall z=35,
      // west wall x=-39. Stay within this courtyard, away from Mubarak.
      return x>=-38-r&&x<=35+r&&z>=-29-r&&z<=35+r
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.max(Math.abs(x),Math.abs(z))>edge+.1)return false
      return hits.some(p=>p.lo<2&&Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz),r=Math.max(Math.abs(x),Math.abs(z))
      if(r<=edge)return floor
      if(r>end)return
      if(r<foot&&Math.min(Math.abs(x),Math.abs(z))<=half)
        return floor-rise*Math.min(n-1,Math.floor((r-edge)/run))
      return approach(x,z)
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(!inside(x,z)||Math.abs(y+terrain(door.x,door.z)-floor)>1.7)return
      return {name,plans,id:'G',x,z,room:'Sarvato Bhadra',planAngle:-angle,obstacles,outline:true}
    },
    interior(b,{store,offset,solid,ground}){
      terrain=ground
      floor=ground(door.x,door.z)+H+.035
      for(const k of sides)for(const p of [[0,k*foot],[k*foot,0]])
        floor=Math.max(floor,ground(...world(...p))+H+.025)
      snapshots.set(b,{base:floor,ground})
      if(!store)return
      function mount(p,deck){
        const [x,z]=world(p.x,p.z),y=offset.y+floor
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.d/2,angle,y+p.lo,y+p.hi,
          deck?'wall':'smooth',deck?{}:{noGrip:true}))
      }
      for(const p of decks)mount(p,true)
      for(const p of hits)mount(p,false)
    },
    drawElevation(b,{i,box,quad,parent,T}){
      if(i)return true
      const bake=snapshots.get(b),base=bake?.base??b.base+H
      for(const entry of entries)b.doors.push({...entry,y:base})
      for(const p of parts){
        const [x,z]=world(p.x,p.z)
        box(x,base+(p.lo+p.hi)/2,z,p.w,p.hi-p.lo,p.d,angle,p.color)
      }
      if(bake){
        function point(x,z){
          const [u,v]=world(x,z)
          return [u,approach(x,z,bake.ground,base),v]
        }
        // Four mitred runs around the plinth, no cap over the stair treads.
        for(let k=0;k<4;k++)for(let j=0;j<8;j++){
          // Split the paving exactly at the bottom riser.
          const r=j<3?edge+j*run*2:foot+(end-foot)*(j-3)/5
          const t=j<3?r+run*2:foot+(end-foot)*(j-2)/5
          const pt=(u,d)=>k===0?point(u,d):k===1?point(-d,u):k===2?point(-u,-d):point(d,-u)
          for(let m=-14;m<14;m++){
            const a=m/14,b=(m+1)/14
            quad(pt(a*r,r),pt(a*t,t),pt(b*t,t),pt(b*r,r),
              (j+m)%2?'#c79278':'#cf9a80')
          }
        }
      }
      const root=new T.Group(),[x,z]=world(0,0)
      root.position.set(x,base,z)
      root.rotation.y=angle
      parent.add(root)
      const rain=G.sys.rainCovers??=new Map()
      // Public cross alone. Leave the exposed marble skirt and court wet.
      const volumes=[{x:0,z:0,w:2*a,t:2*h,bottom:-.2,top:6.58},
        ...sides.map(k=>({x:k*(h+a)/2,z:0,w:h-a,t:2*a,bottom:-.2,top:6.58}))]
      const retire=()=>rain.delete(root)
      const mount=()=>{if(root.parent===parent&&parent.parent)rain.set(root,volumes)}
      parent.addEventListener('added',mount)
      parent.addEventListener('removed',retire)
      root.addEventListener('removed',retire)
      mount()
      const profile=[[0,0],[.46,0],[.49,.04],[.48,.09],[.62,.21],[.73,.5],
        [.77,.82],[.75,1.04],[.66,1.19],[.42,1.29],[.32,1.32],[.32,1.42],
        [.39,1.44],[.39,1.49],[.22,1.53],[.055,1.54],[.055,1.575],[0,1.575]]
      const urn=new T.LatheGeometry(profile.map(([u,v])=>new T.Vector2(u,v)),48)
      const silver=new T.MeshStandardMaterial({color:0xdedbce,metalness:.46,roughness:.23})
      const shell=new T.PlaneGeometry(2.61,2.22)
      const collar=new T.TorusGeometry(.335,.016,8,48)
      const baseRing=new T.TorusGeometry(.483,.014,8,48)
      const glass=new T.MeshStandardMaterial({color:0xb3cfce,transparent:true,opacity:.13,
        roughness:.12,depthWrite:false,side:T.DoubleSide})
      const loop=new T.TorusGeometry(.14,.023,8,20)
      for(const u of vessels){
        const pot=new T.Mesh(urn,silver)
        pot.position.set(u,.37,caseZ)
        root.add(pot)
        for(const [ring,y] of [[collar,1.39],[baseRing,.065]]){
          const band=new T.Mesh(ring,silver)
          band.rotation.x=Math.PI/2
          band.position.set(u,.37+y,caseZ)
          root.add(band)
        }
        for(const k of sides)for(const across of [false,true]){
          const cover=new T.Mesh(shell,glass)
          cover.rotation.y=across?Math.PI/2:0
          cover.position.set(u+(across?k*1.305:0),1.27,caseZ+(across?0:k*1.305))
          cover.userData.lightSource=false
          root.add(cover)
        }
        for(const side of sides){
          const handle=new T.Mesh(loop,silver)
          handle.position.set(u+side*.73,1.40,caseZ)
          root.add(handle)
        }
      }
      root.children[0].addEventListener('dispose',()=>{
        retire()
        parent.removeEventListener('added',mount)
        parent.removeEventListener('removed',retire)
        root.removeEventListener('removed',retire)
        for(const item of [urn,loop,shell,collar,baseRing,silver,glass])item.dispose()
      })
      for(const pos of lights){
        const lamp=new T.PointLight(0xffdfb4,19,9,2)
        lamp.position.set(...pos)
        root.add(lamp)
      }
      return true
    }}
}
