// Halles universitaires CV08. © OpenStreetMap contributors, way 228150967,
// Galerie entrance 5034704672, OpenFreeMap 20261227 tile 14/8402/5508.
// UCLouvain aerial, street elevations, Sénat and Lehodey photographs.
// Inferred divisions and circulation relative to the pedestrian deck.
import {handmade,preserved} from '../handmade.js'
import {installLifts} from '../libraryLifts.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'

const source='https://uclouvain.be/fr/patrimoine/les-halles-universitaires'
const id='q56309804',name='UCLouvain · Halles universitaires'
const angle=-.6995,c=Math.cos(angle),s=Math.sin(angle),axis=37,H=3.8
const brick='#b88963',stone='#c3bbae',sand='#dfc8a7',bronze='#413936',wood='#946446'

export function apply(data,frame,key,i,j){
  if(i!==8402||j!==5508)return
  const [u,v]=frame.position(50.6698126,4.6154525)
  const world=(x,z)=>[u+x*c+z*s,v+z*c-x*s]
  const local=(x,z)=>[(x-u)*c-(z-v)*s,(x-u)*s+(z-v)*c]
  let hall,station,ring,base
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(preserved(b)||b.campusArt||b.model||b.rim?.length!==1||b.part||b.tiered)continue
    const r=b.rim[0].map(p=>local(...p))
    const fits=points=>points.every(([x,z])=>r.some(([a,d])=>Math.hypot(a-x,d-z)<1.25))
    if(fits([[60.8,14.5],[.2,14.1],[-2.6,12],[8,-30],[38,-44],[67,-8]])){
      hall=b;ring=r
    }else if(b.height===4&&fits([[-47,-51],[15.8,16.8],[15.9,-26],[-42,5.4],[-11.5,-88]])){
      station=b;base=r
    }
  }
  if(!hall)return
  const face=ring.findIndex(([x,z],i)=>x>59&&z>13&&ring[(i+1)%ring.length][0]<1)
  if(face<0)return
  // Preserve the adjoining station. Its low roof extends beneath the
  // pedestrian deck and otherwise occupies the ground floor twice.
  if(station){
    const near=(x,z)=>base.findIndex(([a,b])=>Math.hypot(x-a,z-b)<1)
    const first=near(15.5,-45.8),last=near(-41.8,5.4)
    if(first>=0&&last-first===12){
      const cut=[[18.1,-35.7],[3.3,-35.6],[1.6,-33.5],[1.6,-26.6],[7.5,-26.6],
        [7.5,-8.3],[-6.4,-8.3],[-6.4,4.3]]
      const r=station.rim[0]
      station.rim=[r.slice(0,first+1).concat(cut.map(p=>world(...p)),r.slice(last))]
    }
  }
  const [a,b]=ring[face],[d,e]=ring[(face+1)%ring.length]
  const art=hallArt(world,local,ring,face,b+(e-b)*(axis-a)/(d-a))
  Object.assign(hall,handmade,{name,lift:0,height:H*5,levels:5,shape:'flat',pitched:false,
    tile:stone,colour:brick,unknown:false,anchor:art.door,campusArt:art})
}

function hallArt(world,local,ring,face,sill){
  const west=ring.findIndex(([x,z],i)=>x< -2&&Math.abs(z)<.6&&ring[(i+1)%ring.length][0]>12)
  const westSill=west<0?null:(()=>{
    const [x,z]=ring[west],[u,v]=ring[(west+1)%ring.length]
    return z-x*(v-z)/(u-x)
  })()
  const landing=.75
  const [dx,dz]=world(axis,sill)
  const door={id:id+'-galerie',x:dx,z:dz,length:3,normal:angle,primary:true}
  const parts=[],slabs=[],blocks=[],flights=[]
  // Level -1 (WC-131) https://uclouvain.be/en/sites/louvain-la-neuve/showers
  // Station platforms -2. Track axes from the tunnel layer. Room bounds,
  // lift placement, roof equipment and passage dimensions are inferred.
  const labels=[
    ['Gare de Louvain-la-Neuve'],['Galerie de liaison'],
    ['Galerie des Halles','Commerces','Guichets SNCB','Services'],
    ['Accueil UCLouvain','Inscriptions','Administration','Archives'],
    ['Salle de la Tapisserie','Salle Lehodey','Sénat académique','Secrétariat'],
    ['Rectorat','Vice-rectorats','Conseil','Bureaux'],
    ['Administration centrale','Archives','Services généraux','Locaux techniques'],['Toiture']
  ]
  const plans=labels.map((_,i)=>({
    building:id,id:String(i-2),floorLabel:i===2?'RDC':i===7?'Toiture':String(i-2),y:(i-2)*H,revision:7,
    source,estimated:true,partial:true,trainingEligible:false,mapOrigin:'generated-collision',
    rooms:[],doors:[],features:[],obstacles:[],footprints:[],windows:[],furniture:[]
  }))
  function part(x,z,w,d,y,h,color,solid=false){
    const row=[x,y,z,w,h,d]
    parts.push({row,color})
    if(!solid)return
    const f=plans[2+Math.floor((y+.01)/H)]
    blocks.push(row);f.obstacles.push(row)
    f.footprints.push({kind:h>2?'partition':'furniture',points:[
      [x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  const seats=[]
  function seat(x,z,w,d,y,h,color,facing,approach=facing){
    part(x,z,w,d,y,h,color,true)
    seats.push({x,z,w,y,h,facing,approach})
  }
  function slab(x,z,w,d,y,color){
    slabs.push([x+w/2,y-.22,z+d/2,w,.22,d])
    part(x+w/2,z+d/2,w,d,y-.22,.22,color)
  }
  const run=7.2,steps=24
  for(const [index,f] of plans.entries()){
    const n=index-2,y=f.y,titles=labels[index],tile=n===2?'#a99686':'#cec7ba'
    function room(key,title,x,z,w,d,kind='room'){
      f.rooms.push({id:key,name:title,x,z,w,d,kind,source,estimated:true,confidence:'low',trainingEligible:false})
    }
    room('stairs','Escalier',27,-run,5,run,'stairs')
    if(n<5)room('lift','Ascenseur',23,-6,3,2.6,'lift')
    if(n>=0&&n<5){
      room('hall',titles[0],8,-11,52,25.5,'hall')
      room('west','Hall',-2.6,.3,10.6,11.7,'hall')
      room('east','Aile est',60,-35,7,26.5)
      room('rear','Aile nord',38,-43.5,26,8.5)
      if(!n){
        f.doors.push([axis,sill,3,0])
        f.features.push({id:door.id,kind:'entrance',publicEntry:true,x:axis,z:sill})
        slab(axis-1.5,sill,3,landing,y,stone)
      }
      slab(8,0,52,sill,y,tile)
      slab(-2.5,.35,10.5,11.55,y,tile)
      slab(60,-35,7,26.5,y,tile)
      slab(38,-43.5,26,8.5,y,tile)
    }else if(n<0){
      room('concourse',titles[0],8,-11,52,25.3,'hall')
      slab(8,0,52,14.3,y,tile)
      for(const x of [8,60])part(x,-10.35,.24,49.3,y,H,stone,true)
      for(const z of [-35,14.3])part(34,z,52,.28,y,H,stone,true)
    }else{
      room('terrace',titles[0],8,-35,52,49.3,'hall')
      room('north','Toiture nord',38,-43.5,26,8.5)
      room('west','Toiture ouest',-2.5,.35,10.5,11.55)
      room('east','Toiture est',60,-35,7,26.5)
      for(const x of [27,29.5])part(x,-run/2,.16,run,y,2.85,brick,true)
      part(28.25,0,2.65,.16,y,2.85,brick,true)
      part(28.25,-3.6,3,7.65,y+2.85,.21,stone,true)
      for(const x of [16,44,52]){
        part(x,-22,4.4,7,y,1.65,stone,true)
        for(let k=0;k<9;k++)part(x,-22,4.5,7.08,y+.31+k*.14,.06,bronze)
      }
    }
    if(n<5){
      slab(8,-11,52,11-run,y,tile)
      slab(8,-run,15,run,y,tile)
      slab(23,-run,3,run-6,y,tile)
      slab(23,-3.4,3,3.4,y,tile)
      slab(26,-run,1,run,y,tile)
      slab(32,-run,28,run,y,tile)
    }
    for(let k=0;k<2;k++){
      const x=27+2.5*k
      if(n<5&&k===Math.abs(n%2)){
        flights.push({x,n})
        // Mirror the built treads and both landings in the indoor map.
        const cx=x+1.25,from=k?-run:0,to=k?0:-run
        const connectionId=id+'-stair-'+n,upper=plans[index+1]
        const link={kind:'stairs',id:connectionId,connectionId,x:cx,steps}
        f.features.push({...link,z:from+(k?-.65:.65),to:[upper.id],
          flights:[{to:upper.id,runs:[[cx,from,cx,to,2.5,H,steps]]}]})
        upper.features.push({...link,z:to+(k ? .65:-.65),to:[f.id]})
        for(let j=0;j<steps;j++){
          const z=-run*(k?steps-j:j+1)/steps
          slab(x,z,2.5,run/steps,y+(j+1)*H/steps,stone)
        }
      }else if(n===-2&&k===1)slab(x,-run,2.5,run,y,tile)
    }
    if(n===5)continue
    for(const x of [27,29.5,32])part(x,-run/2,.11,run,y,H,stone,true)
    if(n<0){
      slab(8,-35,52,24,y,tile)
      if(n===-2){
        room('quai1','Quai 1',8,-35,25,24)
        room('quai2','Quai 2',42,-35,9,24)
        room('voie','Voies',33,-35,9,24)
        room('service','Voie de service',51,-35,9,24)
        for(const x of [35.4,40.2,52.8]){
          part(x,-23,3.2,24,y,.02,'#514c49')
          for(let k=0;k<32;k++)part(x,-34.5+k*.74,2.5,.21,y+.02,.07,wood)
          for(const side of [-1,1])part(x+.72*side,-23,.09,24,y+.09,.09,'#83878a')
        }
        for(const x of [33,42.5,50.5])part(x,-23,.29,24,y,.03,'#e1c672')
        for(const x of [28,46])for(const z of [-15,-22,-29]){
          part(x,z,.58,.58,y,H,stone,true)
          seat(x-1.4,z,2,.6,y,.47,bronze,1)
          part(x,z,3,.27,y+3.35,.12,'#fff5ce')
        }
      }else{
        for(const [j,title] of ['Douches · WC-131','Vestiaires','Entretien','Réserves'].entries()){
          const x=8+13*j
          room('service'+j,title,x,-35,13,24)
          if(j)part(x,-23,.16,24,y,H,stone,true)
          f.doors.push([x+6.5,-11,2.2,0])
          for(const a of [2.7,10.3])part(x+a,-11,5.4,.2,y,H,stone,true)
          for(let k=0;k<6;k++)part(x+1.5+2*k,-32,.13,5,y,2.3,stone,true)
          seat(x+6.5,-24,6,.8,y,.54,wood,1)
          part(x+6.5,-18,.3,6,y+3.4,.1,'#ffefc4')
        }
      }
      continue
    }
    for(const [j,x,w] of [[0,8,17],[1,25,18],[2,43,17]]){
      const mid=x+w/2
      room('wing'+j,titles[j+1],x,-35,w,24)
      slab(x,-35,w,24,y,j===1?'#b99373':tile)
      f.doors.push([mid,-11,2.8,0])
      for(const side of [-1,1]){
        const l=w/2-1.4
        part(mid+side*(1.4+l/2),-11,l,.2,y,H,sand,true)
        part(mid+side*1.45,-11,.13,.28,y,2.7,bronze)
      }
      part(mid,-11,2.8,.22,y+2.7,H-2.7,wood)
      if(j)part(x,-23,.2,24,y,H,stone,true)
      if(!n&&j===1){
        // Inferred ticket office. Keep the centre aisle open to the
        // lower counter and a staff passage around both ends.
        for(const side of [-1,1]){
          const x=mid+side*4
          part(x,-24,5,.85,y,1.05,wood,true)
          part(x,-24,5,.85,y+1.05,.06,stone)
          for(const a of [-1,1]){
            part(x+a,-24,.58,.19,y+1.11,.39,bronze)
            part(x+a,-23.9,.49,.02,y+1.17,.26,'#aec7c8')
            seat(x+a,-25.75,.58,.58,y,.47,bronze,1,-1)
          }
          for(const z of [-15,-18]){
            seat(x,z,4,.63,y,.46,wood,-1)
            part(x,z+.26,4,.11,y+.46,.48,wood,true)
          }
          part(x,-24,4,.32,y+H-.38,.12,'#fff1c8')
        }
        part(mid,-24,3,.85,y,.76,wood,true)
        part(mid,-24,3,.85,y+.76,.06,stone)
        continue
      }
      if(n===2&&j<2){
        // Lehodey's open floor and the Senate's rows of chairs face the dais.
        part(mid,-32,w-2,4,y,.15,wood,true)
        part(mid,-31,4,.72,y+.15,.86,wood,true)
        for(let k=-6;k<=6;k++)part(mid+k,-34.6,.1,.24,y,H,wood,true)
        if(j===1)for(let r=0;r<5;r++)for(const side of [-1,1])for(let k=0;k<5;k++){
          const px=mid+side*(1.55+k*1.13),pz=-16-r*2.45
          seat(px,pz,.71,.68,y,.46,'#334551',-1)
          part(px,pz+.3,.71,.11,y+.46,.51,'#334551',true)
        }
        continue
      }
      for(let r=0;r<3;r++)for(const side of [-1,1]){
        const px=mid+side*4.4,pz=-16-r*6
        part(px,pz,4.8,1.45,y,.76,wood,true)
        part(px,pz,4.95,1.56,y+.76,.07,sand)
        for(const q of [-1,1]){
          seat(px+q,pz+2.05,.64,.61,y,.45,bronze,-1)
          part(px+q,pz+2.32,.64,.09,y+.45,.47,bronze,true)
        }
        part(px,pz,.18,2.6,y+H-.32,.07,'#ffe9c6')
      }
    }
    for(const x of [15,45,53]){
      part(x,5,5,1.2,y,.98,brick,true)
      part(x,5,5.2,1.4,y+.98,.08,wood)
      part(x,5,.22,3.5,y+H-.32,.08,'#ffe7ba')
    }
  }
  // The switchback follows mapped stair way 586589254. The raised
  // entrance is OSM node 2026970880, one storey above the shops.
  const outside=[],slope=[],plinths=[]
  // Keep stair tops fixed to their treads while the solid cheeks follow
  // the outer paving. Keep this above the station ceiling.
  function support(x,z,w,d,top){
    part(x,z,w,d,0,top,brick,true)
    plinths.push({row:parts.at(-1).row,top})
  }
  const westRuns=[[-4.7,2.9,-5.8,0],[0,-5.8,-.5,H/2]]
  if(west>=0){
    for(const f of [plans[2],plans[3]]){
      for(const [id,x,z,w,d] of [['place',-5.88,-5.8,2.36,8.7],['palier',-5.88,-8.1,7.06,2.3],['haut',-1.18,-5.8,2.36,6.15]]){
        const room={id,name:'Escalier de la place',kind:'stairs',x,z,w,d,estimated:true,source,trainingEligible:false}
        f.rooms.push(room)
        if(f===plans[2])outside.push(room)
      }
    }
    // The top step ends before the gate. Continue through the wall
    // to the existing west floor at z=.35 without a slot at the sill.
    slab(-1.18,-.5,2.36,.85,H,stone)
    plans[3].doors.push([0,westSill,2.4,0])
    plans[3].features.push({id:id+'-place',kind:'entrance',publicEntry:true,x:0,z:westSill})
    for(const [x,start,end,y] of westRuns){
      const step=(end-start)/14
      for(let j=0;j<14;j++){
        const z=start+j*step
        slab(x-1.18,Math.min(z,z+step),2.36,Math.abs(step),y+(j+1)*H/28,stone)
        for(const k of [-1,1])part(x+1.15*k,z+step/2,.12,Math.abs(step),y+(j+1)*H/28,1,brick,true)
        if(y)for(const k of [-1,1])support(x+1.04*k,z+step/2,.28,Math.abs(step),y+(j+1)*H/28-.22)
        if(!y)slope.push({t:(j+1)/14,rows:[slabs.at(-1),...parts.slice(-3).map(p=>p.row)]})
      }
    }
    part(-2.35,-8.1,7.2,.14,H/2,1,brick,true)
    for(const x of [-5.88,1.18])part(x,-6.95,.14,2.3,H/2,1,brick,true)
    part(-2.35,-5.8,2.34,.14,H/2,1,brick,true)
    slab(-5.88,-8.1,7.06,2.3,H/2,stone)
    support(-2.35,-6.95,7.06,2.3,H/2-.22)
    // Fourteen treads on the lower run. The sloped side walls carry
    // the exposed landing without entering the public passage.
    for(const side of [-1,1]){
      for(let j=2;j<14;j++){
        const top=(j+1)*H/28-.22
        support(-4.7+side*1.04,2.9-(j+.5)*8.7/14,.28,8.7/14,top)
        plinths.at(-1).t=(j+1)/14
      }
    }
    for(const x of [-1.35,1.35])part(x,.16,.25,.52,H,2.8,bronze,true)
    slabs.push([0,-.5,westSill,2.4,H+.5,.25],[0,H+2.75,westSill,2.4,4*H-2.75,.25])
    // Place de l’Université portal and four flagstaffs. Inferred
    // dimensions from the university’s oblique view across the square.
    const spring=H+2.15,r=1.52,crown=spring+r+.42
    for(const side of [-1,1]){
      support(side*1.78,-2.15,.52,.68,spring)
      part(side*1.78,-2.15,.52,.68,spring,crown-spring,brick,true)
      part(side*1.78,-2.15,.56,.72,spring-.12,.12,stone)
    }
    for(let j=0;j<24;j++){
      const x=r*((j+.5)/12-1),y=spring+Math.sqrt(r*r-x*x)
      part(x,-2.15,r/12+.002,.68,y,crown-y,j%3===1?'#b7835f':brick)
      slabs.push([x,y,-2.15,r/12,crown-y,.68])
      part(x,-2.51,r/12,.06,y,.13,j%2?'#975f45':'#a96f4e')
    }
    part(0,-1.08,4.12,2.94,crown,.18,stone,true)
    for(let j=0;j<4;j++)part(-1.5+j,-2.32,.055,.055,crown+.18,5,bronze)
  }
  // Only the three-metre opening is clear at street level.
  slabs.push([axis,2.8,sill,3,5*H-2.8,.32])
  let floor,offset,ground,lift,foot=0
  const leaves=[-1,1].map(side=>{
    const row=[axis+side*.75,0,sill+.18,1.5,2.8,.09]
    plans[2].obstacles.push(row)
    blocks.push(row)
    return {side,row}
  })
  let travel=0,last=0
  function tickEntry(){
    const p=G.player?.pos
    if(!p||!offset)return
    const [lx,lz]=local(p.x-offset.x,p.z-offset.z)
    lift?.tick(lx,lz,p.y-offset.y-floor,Math.abs(lx-24.5)<4&&Math.abs(lz+4)<6)
    const now=performance.now(),step=Math.min(.15,(now-last)/420)
    last=now
    const [x,z]=local(p.x-offset.x,p.z-offset.z)
    const near=Math.abs(x-axis)<3.3&&Math.abs(z-sill)<4.5&&Math.abs(p.y-offset.y-floor)<2.8
    travel=Math.max(0,Math.min(1,travel+(near?step:-step)))
    for(const leaf of leaves){
      const row=leaf.row
      row[0]=axis+leaf.side*(.75+travel*1.52)
      const [a,b]=world(row[0],row[2])
      leaf.group?.position.set(a,floor,b)
      if(leaf.hit)Object.assign(leaf.hit,{x:a+offset.x,z:b+offset.z})
    }
  }
  const feet=()=>offset&&G.player?.pos?G.player.pos.y-offset.y-floor:0
  function locate(x,z,h){
    if(west>=0&&x<1.2&&z<3&&h<H+1.5){
      const room=outside.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(room){
        const first=room.id==='place',y=first?foot+(H/2-foot)*(2.9-z)/8.7:
          room.id==='haut'?H/2*(1+Math.min(1,(z+5.8)/5.3)):H/2
        if(Math.abs(h-y)<1.4)return {room,y,f:plans[first?2:3]}
      }
    }
    let y=H*Math.max(-2,Math.min(5,Math.round(h/H)))
    if(z<=0&&z>=-run)for(const {x:a,n} of flights)if(x>=a&&x<=a+2.5){
      const t=n%2?1+z/run:-z/run
      const stair=H*(n+Math.min(steps,Math.floor(t*steps)+1)/steps)
      if(Math.abs(stair-h)<1.5)y=stair
    }
    const f=plans[2+Math.round(y/H)]
    const room=f.rooms.find(r=>x>=r.x&&z>=r.z&&x<=r.x+r.w&&z<=r.z+r.d)
    if(room&&Math.abs(h-y)<1.8)return {room,f,y}
  }
  return {id,door,tickEntry,entryId:door.id,approach:7.5,pitch:-.18,plans,
    wall(){},
    splitContact(i,wall){
      if(west>=0&&i===west){
        const [xWest,zWest]=ring[i],[uWest,vWest]=ring[(i+1)%ring.length]
        wall(...world(...ring[i]),...world(-1.2,westSill-1.2*(vWest-zWest)/(uWest-xWest)))
        wall(...world(1.2,westSill+1.2*(vWest-zWest)/(uWest-xWest)),...world(...ring[(i+1)%ring.length]))
        return true
      }
      if(i!==face)return false
      const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
      const edge=t=>world(t,z+(v-z)*(t-x)/(u-x))
      wall(...world(x,z),...edge(axis+1.5))
      wall(...edge(axis-1.5),...world(u,v))
      return true
    },
    roof(b,cap){return {clipped:true,deckOpening:[[27,-run],[29.5,-run],[29.5,0],[27,0]].map(p=>world(...p)),height:()=>cap,contactBounds:{underside:cap-.2,top:cap}}},
    blockedAt(px,pz){
      const [x,z]=local(px,pz),h=feet()
      return x>=-6&&x<=68&&z>=-44&&z<=15&&blocks.some(([a,y,b,w,l,d])=>
        h+1.7>y&&h+.15<y+l&&Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz),h=feet()
      const car=lift?.surface(x,z,null,h)
      if(car!=null)return floor+car
      if(Math.abs(x-axis)<1.65&&z>sill&&z<sill+3&&h<1.7)
        return floor+(ground(px,pz)-floor)*Math.max(0,z-sill-landing)/(3-landing)
      const at=locate(x,z,h)
      if(at)return floor+at.y
    },
    mapAt(px,pz,h){
      if(floor==null)return
      const [x,z]=local(px,pz),at=locate(x,z,h+ground(dx,dz)-floor)
      if(at)return {name,plans,id:at.f.id,x,z,room:at.room.name,planAngle:-angle,obstacles:blocks,outline:true}
    },
    interior(b,ctx){
      ground=ctx.ground;offset=ctx.offset;floor=ground(dx,dz)+.09
      // Refit the lower flight to the local pavement on every mount.
      foot=ground(...world(-4.7,2.9))+.015-floor
      for(const {t,rows} of slope){
        const y=foot+(H/2-foot)*t
        rows[0][1]=rows[1][1]=y-.22
        rows[2][1]=rows[3][1]=y
      }
      for(const {row,top,t} of plinths){
        const [x,,z,w,,d]=row
        const cap=t?top+foot*(1-t):top
        let base=Math.min(-.12,cap-.1)
        for(const a of [-w/2,w/2])for(const b of [-d/2,d/2])
          base=Math.min(base,ground(...world(x+a,z+b))-floor-.12)
        row[1]=Math.max(-1.4,base)
        row[4]=Math.max(.01,cap-row[1])
      }
      if(!ctx.store)return
      const {parent,T,store,solid}=ctx
      const root=new T.Group(),[cx,cz]=world(0,0),datum=offset.y+floor
      root.position.set(cx,floor,cz)
      root.rotation.y=angle
      parent.add(root)
      // Indoor seats belong to the streamed parent. Native Stand restores
      // the approach point. Stools face the counter but board from behind.
      const matrix=new T.Matrix4(),scale=new T.Vector3()
      for(const {x,z,w,y,h,facing,approach} of seats){
        const [a,b]=world(x,z)
        // addBench reserves .29 m at each end. Allow .45 for wider spans
        // and pin single chairs to their centres.
        matrix.makeRotationY(angle+(facing<0?Math.PI:0))
        matrix.scale(scale.set(Math.max(.58,w-.32)/2.78,h/.52,1))
        matrix.setPosition(a,floor+y,b)
        const ax=offset.x+a,az=offset.z+b
        addBench(parent,matrix,offset,{get inside(){
          const p=G.player?.pos
          if(!p)return false
          const side=((p.x-ax)*s+(p.z-az)*c)*approach
          return side>=.36||!!G.player?.seat?.bench&&Math.abs(side)<.2
        }})
      }
      parent.userData.forumCut=[...world(27.5,-3.6),c,s,4.5,3.6]
      function box(x,y,z,w,h,d,color){
        const [a,b]=world(x,z)
        ctx.box(a,floor+y,b,w,h,d,angle,color)
      }
      function contact(x,z,w,d,y,h){
        const [a,b]=world(x,z)
        return store.add(solid(offset.x+a,offset.z+b,w/2,d/2,angle,datum+y,datum+y+h,'wall',{noGrip:true}))
      }
      function wall(x,y,z,w,h,d,color){
        box(x,y+h/2,z,w,h,d,color)
        contact(x,z,w,d,y,h)
      }
      const car=installLifts({T,root,wall,box,zone(){},base:datum,plans,fittedJambs:true,
        liftBanks:[{id:'cv08',xs:[24.5],z:-3.4,dir:1,levels:['0','1','2','3','4','-1','-2'],labels:{'0':'RDC'}}]})
      car.bind((x,z,d)=>contact(x,z,1.56,d,-2*H,7*H))
      parent.addEventListener('added',()=>{lift=car})
      parent.addEventListener('removed',()=>{if(lift===car)lift=null;car.dispose()})
      for(const row of [...slabs,...blocks]){
        const [x,y,z,w,h,d]=row,leaf=leaves.find(p=>p.row===row)
        const [a,b]=world(x,z),lo=offset.y+floor+y
        const hit=ctx.store.add(ctx.solid(offset.x+a,offset.z+b,w/2,d/2,angle,lo,lo+h,'wall',{noGrip:true,sweepRadius:leaf?2.5:undefined}))
        if(leaf)leaf.hit=hit
      }
    },
    drawElevation(b,{i,box,base,top,signs,parent,T}){
      const datum=floor??base+.09
      const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
      const len=Math.hypot(u-x,v-z),turn=-Math.atan2(v-z,u-x)
      function panel(t,out,y,w,h,d,col){
        const [a,b]=world(x+(u-x)*t/len-Math.sin(turn)*out,z+(v-z)*t/len-Math.cos(turn)*out)
        box(a,datum+y+h/2,b,w,h,d,angle+turn,col)
      }
      const front=i===face
      // The doorway owns the floor datum. Only extend solid masonry
      // down to the lowest pavement under this span, never fill a portal.
      function footing(start,end,out=0){
        let bottom=-.35
        if(!ground)return bottom
        const count=Math.ceil((end-start)/3)
        for(let k=0;k<=count;k++){
          const t=(start+(end-start)*k/count)/len
          const p=world(x+(u-x)*t-Math.sin(turn)*out,z+(v-z)*t-Math.cos(turn)*out)
          bottom=Math.min(bottom,ground(...p)-datum-.16)
        }
        return bottom
      }
      function wing(start,end){
        const w=end-start
        if(w<=.01)return
        const bottom=footing(start,end)
        panel((start+end)/2,0,bottom,w,top-datum-bottom,.32,brick)
        if(w<2)return
        const count=Math.max(1,Math.round(w/5.6)),bay=w/count
        for(let j=0;j<count;j++){
          const t=start+(j+.5)*bay
          panel(t-bay/2+.18,.18,0,.36,18.95,.65,sand)
          for(let k=0;k<5;k++){
            const y=k*H+.52
            panel(t,.18,y,bay-.85,2.91,.11,bronze)
            panel(t,.25,y+.1,bay-1.03,2.68,.08,(k+j)%3?'#53707e':'#668590')
            panel(t,.34,y,.095,2.9,.13,bronze)
            panel(t,.34,y+2.12,bay-.84,.08,.14,bronze)
            panel(t,.34,y-.1,bay-.72,.12,.46,stone)
          }
        }
      }
      if(i===west){
        const mid=-x*len/(u-x)
        wing(0,mid-1.2);wing(mid+1.2,len)
        const bottom=footing(mid-1.2,mid+1.2)
        panel(mid,0,bottom,2.4,H-bottom,.3,brick)
        panel(mid,0,H+2.75,2.4,top-datum-H-2.75,.3,brick)
        const [a,bz]=world(0,westSill)
        b.doors.push({id:id+'-place',x:a,z:bz,normal:angle+Math.PI,length:2.4,y:datum+H})
        return true
      }
      if(!front){wing(0,len);return true}
      const at=(axis-x)*len/(u-x)
      wing(0,at-1.5);wing(at+1.5,len)
      panel(at,0,3.2,3,top-datum-3.2,.34,brick)
      panel(at,.23,2.8,3,.42,.62,bronze)
      b.doors.push({...door,y:datum})
      const geometry=new T.BoxGeometry(1,1,1)
      const metal=new T.MeshStandardMaterial({color:bronze})
      const glass=new T.MeshStandardMaterial({color:'#91b4be',transparent:true,opacity:.38,roughness:.2,depthWrite:false})
      for(const leaf of leaves){
        const group=leaf.group=new T.Group()
        const [a,b]=world(leaf.row[0],leaf.row[2])
        group.position.set(a,datum,b)
        group.rotation.y=angle
        parent.add(group)
        for(const [x,y,w,h,mat] of [[0,1.4,1.43,2.69,glass],[-.72,1.4,.06,2.8,metal],[.72,1.4,.06,2.8,metal],
          [0,.08,1.5,.16,metal],[0,2.75,1.5,.1,metal],[0,1.06,1.5,.06,metal]]){
          const mesh=new T.Mesh(geometry,mat)
          mesh.position.set(x,y,0)
          mesh.scale.set(w,h,mat===glass ? .035 : .09)
          group.add(mesh)
        }
      }
      parent.addEventListener('removed',()=>{geometry.dispose();metal.dispose();glass.dispose()})
      // Rue des Wallons, deep brick arch rings and a raised central bay.
      const left=at-6,right=at+6
      for(const [a,b] of [[0,left],[left,right],[right,len]]){
        const n=Math.max(1,Math.round((b-a)/12)),bay=(b-a)/n,r=bay/2-.62
        for(let j=0;j<n;j++){
          const t=a+(j+.5)*bay,high=a===left?17.9:14.1
          for(const k of [-1,1]){
            const pier=t+k*(r+.31),bottom=footing(pier-.315,pier+.315,1.56)
            panel(pier,.75,bottom,.63,high-bottom,1.62,brick)
          }
          for(let m=0;m<40;m++){
            const q=(m+.5)/20-1,y=high-.65-r+r*Math.sqrt(1-q*q)
            panel(t+q*r,.75,y,r/20+.006,high-y,1.62,brick)
            panel(t+q*r,1.59,y,r/20,.2,.1,sand)
          }
          panel(t,.76,high,bay,.19,1.7,stone)
        }
      }
      const [a,d]=world(axis,sill+.59)
      signs.push({name:'UCLouvain',engraved:true,theme:{tint:sand},plaque:datum+3.02,
        letterHeight:.25,projection:.02,front:{a,c:d,nx:s,nz:c,l:2.95}})
      for(const {row:[x,y,z,w,h,d],color} of parts){
        const [a,b]=world(x,z)
        box(a,datum+y+h/2,b,w,h,d,angle,color)
      }
      return true
    }
  }
}
