// map-ref: scaleai-f1 through F6, 650 Townsend, San Francisco.
// 2018 lease Exhibit A pp176–177 (west wing, 5/6), TMG portfolio p71,
// Maven ground plan p5, Brereton / AD 2020. Upper tenant layouts,
// stairs, furniture, heights and checkpoint are interpretive.
import {parcel,inlay} from '../officeCourt.js'
import {handmade} from '../handmade.js'
import {roomContains} from '../../../../maps/submaps/access.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
import {addBench} from '../../benches.js'
import {t} from '../../../../i18n.js'

const id='scaleai',name='Scale AI',source='https://s205.q4cdn.com/296879096/files/doc_financials/2018/18-ar.pdf#page=176'
const rise=3.96,cap=23.76,run=6.6,stairsZ=-26.6
const white=0xf5f3ed,oak=0xc68a5b,steel=0x465866,cream=0xe2d7c1,brick=0xa44f39
const opening=[[-20.9,-28.12],[20.9,-28.12],[21,-41],[21,-46],[9,-58],[-9,-58],[-21,-46],[-21,-41]]
const rect=(x,z,w,d)=>[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]
const clamp=n=>Math.max(0,Math.min(1,n))

export function apply(data,frame,key,i,j){
  if(i!==2621)return
  if(j===6333){
    const match=parcel(data,frame,[[1090,4193],[1070,4194],[1253,4032]])
    if(match)match.cell.houses.splice(match.cell.houses.indexOf(match.b),1)
    return
  }
  if(j!==6332)return
  const match=parcel(data,frame,[[1156,3878],[1280,4005],[1124,4160],[1036,4160]])
  if(!match)return
  const {b,index,project}=match,edge=index[1],rim=b.rim[0]
  rim.splice(index[2],2,...[[1090,4193],[1080,4196],[1070,4194]].map(project))
  const [a,h]=rim[edge],[u,v]=rim[edge+1],L=Math.hypot(a-u,v-h)
  const ox=(a+u)/2,oz=(v+h)/2,c=(a-u)/L,s=(v-h)/L,yaw=Math.atan2(s,c)
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const outline=rim.map(p=>local(...p))
  // 650 Townsend. Two pairs of clear doors inside one recessed portal.
  const entries=[.94,-.94].map((x,i)=>{
    const [X,Z]=world(x,0)
    return {id:i?'scaleai-townsend-west':'scaleai-townsend',x:X,z:Z,normal:yaw,length:1.72,primary:!i,side:'650 Townsend',offsetX:x}
  })
  const door=entries[0]
  const shell={x:-75,z:-90,w:150,d:90.01,visitRings:[outline]}
  const inside=(x,z)=>roomContains(shell,x,z)||(Math.abs(x)<1.8&&Math.abs(z)<.04)
  const prior=data.mask.paving
  data.mask.paving=(x,z)=>inside(...local(x,z))||!!prior?.(x,z)
  const plans=[],flights=[],barriers=[],doors=[],seats=[],diningSeats=[],components=[]
  const batches=new Map(),slabs=[]
  function part(kind,x,y,z,w,H,d,color,angle=0,roll=0,pitch=0){
    if(!batches.has(kind))batches.set(kind,[])
    batches.get(kind).push([x,y,z,w,H,d,color,angle,roll,pitch])
  }
  const box=(...p)=>part('finish',...p)
  const glass=(...p)=>part('glass',...p)
  const frit=(...p)=>part('frit',...p)
  const light=(...p)=>part('light',...p)
  const cylinder=(...p)=>part('round',...p)
  function barrier(x,z,w,d,lo,H,angle=0){
    const q={x,z,w,d,lo,H,angle,C:Math.cos(angle),S:Math.sin(angle)}
    barriers.push(q)
    const f=plans[Math.round(lo/rise)]
    if(f&&lo<cap&&H>.28)f.footprints.push({kind:'partition',points:rect(-w/2,-d/2,w,d).map(([i,j])=>[x+i*q.C+j*q.S,z-i*q.S+j*q.C])})
    return q
  }
  function solid(x,y,z,w,H,d,color,angle=0){
    box(x,y+H/2,z,w,H,d,color,angle)
    barrier(x,z,w,d,y,H,angle)
  }
  // Exterior and all landings share one datum. The upper slabs have two
  // independent holes: the light well and the flight arriving on that level.
  for(let n=0;n<6;n++){
    const y=n*rise,code='F'+(n+1),rings=[outline]
    if(n)rings.push(opening,rect(-21+(n-1)*8.8,stairsZ-1.5,run,3))
    const title=n?t('townsend.offices','Offices'):t('townsend.atrium','Atrium')
    const room={...shell,visitRings:rings,id:code+'-hall',name:title,labelAt:n?[0,-65]:[0,-43],kind:'room'}
    plans.push({building:id,id:code,y,floorLabel:code,revision:4,source,estimated:true,partial:true,
      rooms:[room],footprints:[],windows:[],doors:[],features:[],furniture:[],cuts:[]})
    slabs.push({rings,y})
  }
  const lobby=plans[0]
  for(const e of entries){
    lobby.features.push({id:e.primary?'townsend':'townsend-west',kind:'exit',name:e.side,x:e.offsetX,z:0,publicEntry:true,outdoors:true,to:[]})
    lobby.doors.push([e.offsetX,0,e.length,0])
  }
  lobby.features.push({id:'security',kind:'service',name:t('townsend.security','Security'),x:-5.5,z:-8.5,to:[]})
  // Long recessed curtain walls with blue spandrels between brick piers.
  for(let i=0;i<outline.length;i++){
    const [x,z]=outline[i],[X,Z]=outline[(i+1)%outline.length]
    const l=Math.hypot(X-x,Z-z),angle=Math.atan2(z-Z,X-x)
    function wall(fn,p,y,out,w,H,d,tint){
      fn(x+(X-x)*p/l-Math.sin(angle)*out,y,z+(Z-z)*p/l-Math.cos(angle)*out,w,H,d,tint,angle)
    }
    wall(box,l/2,cap-.45,.02,l+.09,.9,.56,brick)
    wall(box,l/2,cap-.14,.06,l+.16,.28,.65,cream)
    if(l<12){
      wall(box,l/2,2.5,0,l+.12,5,.48,brick)
      wall(box,l/2,4.66,.25,l+.07,.16,.15,cream)
      wall(box,l/2,3.81,.24,l+.07,.13,.15,cream)
      if(i===edge+1||i===edge+2){
        // The chamfer has a dark recessed secondary frontage, not a second
        // public passage. Keep the mapped wall contact along the return.
        const left=i===edge+1,center=left?l-1.22:1.22
        wall(box,center,1.48,.255,2.44,3,.08,0x24262a)
        wall(box,left?l-2.85:2.85,1.55,.35,.82,3.1,.32,cream)
        wall(box,center,3.25,.36,3.16,.47,.34,cream)
        wall(box,center,2.96,.42,2.44,.14,.28,steel)
        wall(box,center,2.85,.44,.46,.07,.09,0xf3cf8d)
      }
      wall(glass,l/2,14,-.17,l,18,.04,0x7195a9)
      for(let j=0;j<Math.ceil(l/.59);j++)wall(box,(j+.5)*l/Math.ceil(l/.59),14,.12,.14,18,.42,brick)
      for(let j=0;j<=24;j++)wall(box,l/2,5+j*.75,.16,l+.07,.11,.32,0xc36b4d)
      continue
    }
    const count=i===edge?15:Math.round(l/8.5),bay=l/count
    for(let j=0;j<count;j++){
      const p=(j+.5)*bay,entry=i===edge&&j===7
      wall(box,p-bay/2,11.35,0,1.28,23.6,.72,brick)
      wall(box,p-bay/2,14,.39,.21,17.9,.14,cream)
      wall(box,p-bay/2,22.47,.5,.7,.86,.58,cream)
      // CBRE frontage and 2025 Scale entrance. Fit only the photographed
      // five bays to the measured wall pitch. Retain the original flanks.
      const street=i===edge&&Math.abs(j-7)<=2
      if(street&&!entry){
        const clear=bay-2.32
        for(const k of [-1,1]){
          wall(box,p+k*(bay/2-.90),2.22,.015,.52,4.44,.63,brick)
          wall(box,p+k*(clear/2-.06),1.11,.13,.12,2.22,.28,cream)
        }
        wall(box,p,.13,.08,clear-.24,.26,.32,cream)
        wall(box,p,2.34,.08,clear,.46,.46,brick)
        wall(box,p,2.08,.14,clear-.24,.06,.32,cream)
        wall(box,p,4.88,.065,bay-.04,.88,.59,cream)
        wall(box,p,4.45,.31,bay-.04,.09,.18,0x947c67)
        for(const [lo,hi,w,shade,out] of [[.26,2.05,clear-.24,j===6?0x98bac3:0x537081,-.16],
            [2.57,4.44,clear,0x294759,-.11],[5.32,7.92,bay-1.28,0x7493a1,-.095]]){
          const y=(lo+hi)/2
          wall(lo<5?frit:glass,p,y,out,w,hi-lo,.044,shade)
          for(let k=-1;k<=1;k++)wall(box,p+k*w/4,y,out+.045,.073,hi-lo,.097,0x263941)
          for(const h of [lo+.037,hi-.037])wall(box,p,h,out+.045,w,.074,.097,steel)
        }
      }else if(!street)wall(box,p,4.1,.04,bay,.28,.64,cream)
      for(let n=street?2:0;n<6;n++){
        const low=n*rise
        if(!entry||n){
          wall(glass,p,low+1.98,-.095,bay-1.26,3.96,.038,0x79a5bc)
          wall(box,p,low+.16,-.04,bay-1.24,.36,.22,steel)
          for(let k=1;k<5;k++)wall(box,p+(k/5-.5)*(bay-1.26),low+1.98,-.04,.065,3.96,.12,steel)
          wall(box,p,low+2.58,-.04,bay-1.26,.065,.12,steel)
          if(n)wall(box,p,low+.45,-.06,bay-1.25,.5,.09,0x62899c)
        }
      }
    }
    wall(box,l,11.4,0,1.25,23.6,.72,brick)
  }
  // Glass entrance and automatic checkpoint lanes. The same panel positions
  // drive the scene, narrow phase, map obstacles and broad-phase contacts.
  function slider(x,z,w,H,reach){
    if(H<2)z+=.095
    const group={x,z,w,H,reach,open:0,leaves:[]}
    const tracks=H<2?2:1
    const width=w/(2*tracks)
    for(const k of [-1,1])for(let j=0;j<tracks;j++){
      const start=(j+.5)*width,end=w/2+width/2
      group.leaves.push({k,start,end,x:x+k*start,z:z+j*.092,w:width,H,d:.075,lo:0,C:1,S:0,angle:0})
    }
    doors.push(group)
  }
  for(const e of entries)slider(e.offsetX,0,e.length,2.25,3.8)
  solid(0,0,0,.16,2.25,.15,steel)
  for(const k of [-1,1]){
    glass(k*2.40,1.125,0,1.2,2.25,.055,0xb5d4db)
    barrier(k*(L/2+1.8)/2,0,L/2-1.8,.15,0,cap)
    box(k*1.84,1.125,.035,.08,2.25,.12,steel)
    box(k*3.03,3.96,.025,.10,7.92,.18,steel)
    box(k*((L/30-.64)+3.08)/2,3.96,0,(L/30-.64)-3.08,7.92,.61,brick)
    // Pale stone cycad tubs, outside the full width of the apron.
    const X=k*4.24
    box(X,.33,1.08,2.38,.94,2.04,0xb2afa4)
    barrier(X,1.08,2.38,2.04,-.14,.94)
    box(X,.81,1.08,2.17,.04,1.83,0x463d33)
    cylinder(X,1.15,1.08,.32,.71,.32,0x76553d)
    for(let i=0;i<18;i++){
      const a=i*2.4
      part('leaf',X+.47*Math.sin(a),1.55+.10*(i%3),1.08+.47*Math.cos(a),.22,.16,1.34,i%2?0x47572a:0x63783b,a,0,-.23*(i%3))
    }
    box(k*3.34,3.42,1.35,.115,.13,3.33,steel,0,0,-.62)
    light(k*2.72,4.17,1.18,.16,.05,1.68,0xffeada)
  }
  frit(0,3.06,0,6,1.62,.055,0x1d4147)
  box(0,2.29,.015,6,.08,.17,steel)
  frit(0,5.895,0,6,4.05,.055,0x6ec0c8)
  for(let i=-2;i<=2;i++)box(i,5.895,.05,.041,4.05,.082,0x8cb5b9)
  for(const y of [3.89,5.24,6.58,7.89])box(0,y,.055,6,.06,.09,steel)
  glass(0,4.41,1.44,12.3,.08,2.78,0x84bfca)
  box(0,4.34,2.84,12.34,.28,.18,0x819a9f)
  for(let i=-6;i<=6;i++)box(i,4.32,1.42,.064,.11,2.74,steel)
  for(const x of [-3,0,3]){
    slider(x,-10,1.98,1.16,3.1)
    const lane=doors[doors.length-1]
    lobby.doors.push([lane.x,lane.z,lane.w,0])
  }
  for(const x of [-4.5,-1.5,1.5,4.5]){
    solid(x,0,-10,1.02,.94,1.76,0x9ca8ae)
    box(x,.98,-10,1.03,.08,1.8,steel)
    light(x,1.029,-9.43,.22,.018,.25,0x6ef4bf)
  }
  for(const k of [-1,1]){
    glass(k*8.4,1.68,-10,6.8,3.36,.05,0xa6c9cc)
    barrier(k*8.4,-10,6.8,.09,0,3.4)
    solid(k*11.8,0,-10,.24,3.96,20,white)
    inlay(box,k,k*11.64,1.83,-7.46,'ridge',k+1)
    for(let z=-2;z>=-18;z-=4)light(k*3,3.63,z,2.4,.05,.24,0xffedcb)
  }
  solid(-7.4,0,-7,5.2,1.03,1.4,oak)
  box(-7.4,1.08,-7,5.35,.1,1.54,cream)
  for(let i=0;i<38;i++)box(-9.91+i*.136,.52,-6.27,.044,1,.06,0x804e36)
  for(const x of [-8.7,-6.4]){
    box(x,1.28,-7,.09,.33,.11,steel)
    box(x,1.56,-7,.84,.46,.07,0x243440)
  }
  for(let n=0;n<6;n++){
    const y=n*rise,f=plans[n]
    for(let j=0;j<opening.length&&n;j++){
      if(j===0){
        // Break the front fascia where the stair reaches this landing.
        const start=-21+(n-1)*8.8
        for(const [a,b] of [[-20.9,start],[start+run,20.9]]){
          if(b-a<.1)continue
          const x=(a+b)/2,w=b-a
          box(x,y-.2,-28.12,w,.42,.12,white)
          glass(x,y+.54,-28.12,w,1.1,.035,0xc9e0e4)
          box(x,y+1.11,-28.12,w,.07,.1,white)
          barrier(x,-28.12,w,.12,y,1.11)
          for(let t=a;t<b;t+=1.6)box(t,y+.56,-28.12,.045,1.1,.07,white)
        }
        continue
      }
      const [x,z]=opening[j],[X,Z]=opening[(j+1)%opening.length]
      const d=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x),u=(x+X)/2,v=(z+Z)/2
      box(u,y-.23,v,d+.13,.5,.25,white,a)
      light(u,y-.38,v,d,.05,.29,0xffe8bd,a)
      glass(u,y+.55,v,d,1.1,.038,0xcbe6ec,a)
      box(u,y+1.1,v,d+.04,.085,.11,oak,a)
      barrier(u,v,d,.12,y,1.14,a)
      const steps=Math.ceil(d/(j>=5?.21:1.68))
      for(let l=0;l<steps;l++){
        const m=l/steps,screen=j>=5
        box(x+(X-x)*m,y+(screen?.74:.55),z+(Z-z)*m,.055,screen?2.05:1.09,screen?.12:.055,screen?oak:white,a)
      }
    }
    // Clear-fronted offices. Leave the central portals open on each floor.
    for(const z of [-20,-64]){
      for(const k of [-1,1]){
        const start=n||z===-64?2:5
        const w=32-start
        const x=k*(start+w/2)
        glass(x,y+1.84,z,w,3.68,.05,0xb6d8df)
        barrier(x,z,w,.11,y,3.7)
        f.windows.push([x,z,w,0])
        for(let j=start;j<=32;j+=2)box(k*j,y+1.86,z,.075,3.72,.13,white)
        box(x,y+3.2,z,w,.1,.14,oak)
        box(k*start,y+1.8,z,.22,3.6,.3,oak)
      }
      f.doors.push([0,z,n||z===-64?4:10,0])
    }
    for(const k of [-1,1]){
      for(const z of [-33,-53]){
        glass(k*27,y+1.84,z,.06,3.68,16,0xaed8e3)
        barrier(k*27,z,.11,16,y,3.7)
        f.windows.push([k*27,z,0,16])
        for(let j=-8;j<=8;j+=2)box(k*27,y+1.86,z+j,.12,3.72,.085,white)
      }
      f.doors.push([k*27,-43,0,4])
      for(const z of [-6,-17,-30,-43,-56,-68,-77]){
        for(const x of [24,43,60]){
          cylinder(k*x,y+1.98,z,.69,3.96,.69,white)
          barrier(k*x,z,.62,.62,y,3.96)
        }
      }
      // Perimeter worktables, chairs and monitor stands behind the glazing.
      for(const x of [8,18,34,47,59])for(const z of [-6,-14,-70,-78]){
        if(n===0&&x===8)continue
        const X=k*x
        box(X,y+.75,z,5,.095,1.48,oak)
        for(const side of [-1,1]){
          box(X+side*2.27,y+.35,z,.095,.7,1.35,steel)
          box(X+side*1.2,y+.96,z,.075,.38,.08,steel)
          box(X+side*1.2,y+1.2,z,.96,.51,.07,0x213445)
          box(X+side*1.2,y+.46,z+1.16,.6,.13,.59,0x436379)
          box(X+side*1.2,y+.73,z+1.44,.6,.64,.1,0x436379)
          cylinder(X+side*1.2,y+.21,z+1.16,.11,.42,.11,steel)
        }
        barrier(X,z+.38,5,2.25,y,1.17)
        light(X,y+3.48,z,3,.048,.13,0xfff5db)
      }
      for(const z of [-33,-51]){
        const X=k*34
        solid(X,y,z,4.6,.76,1.68,oak)
        for(const p of [-1,1]){
          solid(X,y,z+p*2.5,4.6,.48,.96,n%2?0xb16c56:0x518486)
          box(X,y+.78,z+p*2.91,4.6,.67,.16,0x40666c)
          // Keep the special F3 west booths and F4 east lounge out of the repeated fit.
          if(!(n===2&&k<0||n===3&&k>0))
            diningSeats.push([X,z+p*2.5,y,p>0?Math.PI:0,4.6,.48,false])
        }
        light(X,y+3.4,z,3.9,.065,.22,0xffdfab)
      }
      for(let z=-28;z>=-58;z-=10){
        solid(k*51,y,z,.22,3.83,8,cream)
        if(n&&z===-28)inlay(box,k,k*50.85,y+1.83,z,'ridge',n+(k>0?1:0))
        solid(k*56,y,z,5.5,.79,1.48,oak)
        light(k*56,y+3.36,z,4,.065,.2,0xfff0df)
      }
    }
  }
  // Framed meeting rooms and corner banquettes along the north gallery.
  for(let n=1;n<6;n++){
    const y=n*rise
    for(const k of [-1,1])for(const x of [8,18]){
      const X=k*x
      for(const dx of [-3.9,3.9]){
        box(X+dx,y+1.8,-64,.22,3.6,.32,oak)
        glass(X+dx,y+1.78,-68,.04,3.56,7.86,0xb7ddee)
        barrier(X+dx,-68,.08,7.86,y,3.53)
      }
      box(X,y+3.36,-64,8,.22,.34,oak)
      box(X,y+3.22,-63.77,7.4,.09,.15,white)
      for(const p of [-1,1]){
        cylinder(X+p*1.36,y+3.28,-67,.025,1.22,.025,steel)
        cylinder(X+p*1.36,y+2.66,-67,.54,.38,.54,0x364245)
        light(X+p*1.36,y+2.465,-67,.33,.04,.33,0xffdda6)
      }
      const hue=[0xd6ab6a,0x617e7c,0xb85b4d,0x418492,0x6c7f8c][n-1]
      solid(X,y,-61.7,3.4,.43,1.16,hue)
      box(X,y+.76,-62.17,3.4,.72,.24,hue)
      for(const p of [-1,1])box(X+p*1.52,y+.63,-61.68,.31,.46,1.17,oak)
      cylinder(X,y+.42,-60.17,1.34,.065,1.34,oak)
      cylinder(X,y+.2,-60.17,.12,.4,.12,steel)
      barrier(X,-60.17,1.29,1.29,y,.46)
    }
  }
  // Interpretations of the former Airbnb dining booths and screen lounge.
  // Keep the cross-gallery paths at z=-43 open on both floors.
  const dining=plans[2],lounge=plans[3]
  dining.features.push({id:'booths',kind:'service',name:t('townsend.booths','Dining booths'),x:-38,z:-43,to:[]})
  lounge.features.push({id:'lounge',kind:'service',name:t('townsend.lounge','Lounge'),x:37,z:-43,to:[]})
  for(const k of [-1,1])for(let j=0;j<3;j++){
    const x=-32-j*6.4,y=dining.y,z=-43+k*4.45
    const fabric=[0x267e92,0xd26341,0xe5a937,0x64854b,0xa74869,0x3460a3][j*2+(k+1)/2]
    box(x,y+3.35,z,5.52,.14,3.78,oak)
    for(let i=-14;i<=14;i++){
      box(x+i*.183,y+1.65,z+k*(1.78+.07*(i%2)),.19,3.3,.12,fabric,i%2?.34:-.34)
      box(x+i*.183,y+3.24,z,.13,.1,3.6,fabric)
    }
    barrier(x,z+k*1.78,5.36,.25,y,3.3)
    for(const side of [-1,1]){
      const X=x+side*1.68
      solid(X,y,z,.97,.48,2.8,fabric)
      solid(X+side*.48,y,z,.21,1.2,2.85,fabric)
      for(let i=-4;i<=4;i++)box(X+side*.34,y+.88,z+.3*i,.13,.53,.276,cream)
      box(X+side*.93,y+1.65,z,.095,3.3,3.6,oak)
      barrier(X+side*.93,z,.1,3.6,y,3.3)
      for(const dz of [-.61,.61])cylinder(x+side*.39,y+.794,z+dz,.35,.028,.35,white)
    }
    box(x,y+.74,z,1.42,.08,2.64,oak)
    barrier(x,z,1.42,2.64,y,.78)
    for(const dz of [-.85,.85])cylinder(x,y+.36,z+dz,.18,.72,.18,steel)
    cylinder(x,y+2.98,z,.033,.51,.033,steel)
    cylinder(x,y+2.6,z,.63,.3,.63,cream)
    light(x,y+2.44,z,.45,.04,.45,0xffd87d)
  }
  for(const k of [-1,1]){
    const y=lounge.y,z=-43+3.5*k
    box(37,y+.014,z,8.8,.022,4.6,0x958775)
    for(let j=-3;j<=3;j++){
      const x=37+j*1.08
      solid(x,y,z+k,1.06,.48,1.12,0x40777b)
      solid(x,y,z+k*1.48,1.06,1.03,.24,0x315458)
      box(x,y+.76,z+k*1.14,.59,.6,.23,j%2?0xe4a153:0xd66a4e,0,.14*j)
    }
    for(const x of [34.7,37,39.3]){
      cylinder(x,y+.21,z-.69*k,.41,.42,.41,steel)
      cylinder(x,y+.46,z-.69*k,1.55,.09,1.55,oak)
      barrier(x,z-.69*k,1.34,1.34,y,.49)
      light(x,y+3.31,z,.72,.075,.72,0xffedc2)
    }
    for(let i=0;i<8;i++)for(let j=0;j<7;j++){
      const x=37+(i-3.5)*.97,h=y+.232+.46*j
      box(x,h,z+k*1.87,.976,.096,.24,cream)
      box(x,h,z+k*1.87,.105,.54,.24,cream,0,(i+j)%2?.55:-.55)
    }
    barrier(37,z+k*1.87,7.8,.24,y,3.23)
  }
  // Successive straight flights with open landings at each floor.
  for(let i=0;i<5;i++){
    const x=-21+i*8.8,z=stairsZ,y=i*rise,w=3,steps=24
    const a=plans[i],b=plans[i+1],feature={id:'townsend-flight-'+i,kind:'stairs',estimated:true,name:''}
    a.features.push({...feature,x,z,to:[b.id],flights:[{to:b.id,runs:[[x,z,x+run,z,w,rise,steps]]}]})
    b.features.push({...feature,x:x+run,z,to:[a.id]})
    b.cuts.push([x,z-w/2,run,w])
    flights.push({x,y,z,w})
    for(let j=0;j<steps;j++){
      const X=x+run*(j+.5)/steps,Y=y+rise*(j+1)/steps
      box(X,Y-.095,z,run/steps+.01,.19,w,cream)
      box(X-run/steps*.47,Y-.018,z,.03,.036,w,oak)
    }
    const slope=Math.atan2(rise,run),length=Math.hypot(run,rise)
    box(x+run/2,y+rise/2-.24,z,length,.28,w,white,0,slope)
    for(const k of [-1,1]){
      const Z=z+1.46*k
      for(let p=0;p<8;p++){
        const m=(p+.5)/8
        // Pale translucent stair screens in the public atrium, AD 2020.
        frit(x+m*run,y+m*rise+.54,Z,length/8,1.04,.051,0xfafffc,0,slope)
        box(x+m*run,y+m*rise+.53,Z,.045,1.33,.08,white)
      }
      box(x+run/2,y+rise/2+1.17,Z,length,.085,.105,white,0,slope)
      barrier(x+run/2,Z,run,.1,y,rise+1.17)
    }
  }
  // Faceted daylight roof with deep transverse ribs and smaller glazing bars.
  for(let j=0;j<10;j++){
    const Z=-62+j*3.7,angle=(4.5-j)*.105
    const Y=cap+3.7*(Math.cos((j-4.5)*.105)-Math.cos(.525))/.105
    part('roof',0,Y,Z+1.85,48,.068,3.71/Math.cos(angle),0xdcf3ff,0,0,-angle)
    box(0,Y-.24,Z+1.85,48,.33,.16,white)
    for(let i=-24;i<=24;i+=4)box(i,Y-.21,Z+1.85,.15,.39,3.75/Math.cos(angle),white,0,0,-angle)
    for(const k of [-1,1])glass(k*24,(Y+cap)/2,Z+1.85,.09,Y-cap+.9,3.7,0xc2ddea)
  }
  // Dining islands and stepped seating face the lower stair.
  for(const k of [-1,1]){
    for(const z of [-35,-42,-49]){
      const x=k*13
      cylinder(x,.75,z,1.72,.09,1.72,oak)
      cylinder(x,.36,z,.21,.72,.21,steel)
      barrier(x,z,1.7,1.7,0,.8)
      for(let j=0;j<4;j++){
        const a=j*Math.PI/2,X=x+1.4*Math.sin(a),Z=z+1.4*Math.cos(a)
        cylinder(X,.47,Z,.59,.1,.59,j%2?0x994837:0x314d50)
        cylinder(X,.22,Z,.135,.44,.135,steel)
        barrier(X,Z,.49,.49,0,.52)
        diningSeats.push([X,Z,0,a+Math.PI,.58,.52,true])
      }
    }
    for(const z of [-36,-52]){
      const x=k*18
      cylinder(x,.46,z,2.2,.92,2.2,0x988a7b)
      cylinder(x,2.63,z,.28,4.4,.28,0x826549)
      barrier(x,z,2,2,0,1)
      for(let j=0;j<22;j++){
        const a=j*2.4,r=1.05+.44*Math.sin(j*4)
        part('leaf',x+r*Math.sin(a),4.62+.6*Math.cos(j),z+r*Math.cos(a),.5,.22,3.4,j%2?0x457c46:0x35613e,a,0,.4*Math.sin(j))
      }
    }
    for(const z of [-36,-46,-56]){
      const x=k*8
      solid(x,0,z,2.78,.49,.88,oak)
      box(x,.51,z,2.78,.05,.9,0x457071)
      seats.push([x,z])
    }
  }
  // Three broad gathering tiers. Each tread has a matching top contact.
  const tiers=[]
  for(let i=0;i<3;i++){
    const w=13-i*1.8,h=(i+1)*.165,z=-34+i*1.16
    tiers.push({w,h,z})
    box(0,h/2,z,w,h,1.16,cream)
    box(0,h-.026,z-.58,w,.045,.012,oak)
  }
  // Charcoal dining islands follow the pale central walk. Low tables,
  // curved cafe edges and two umbrella canopies echo the renovation photos.
  for(const k of [-1,1]){
    cylinder(k*14,.009,-43,20,.018,27,0x454d51)
    for(let n=0;n<4;n++){
      const x=k*(5.2+n*4.25)
      cylinder(x,.009,-57,4.2,.018,4.2,0xb6aaa0)
      cylinder(x,.68,-57,1.6,.09,1.6,0x9d5736)
      cylinder(x,.34,-57,.2,.68,.2,steel)
      barrier(x,-57,1.6,1.6,0,.72)
      for(const j of [-1,1]){
        cylinder(x,.45,-57+j*1.21,.65,.1,.65,0x903f39)
        cylinder(x,.22,-57+j*1.21,.1,.44,.1,steel)
        barrier(x,-57+j*1.21,.6,.6,0,.48)
        diningSeats.push([x,-57+j*1.21,0,j>0?Math.PI:0,.58,.50,true])
      }
    }
    cylinder(k*13,1.55,-42,.065,3.1,.065,steel)
    part('canopy',k*13,3.2,-42,4.4,.76,4.4,0xfaf4e8)
    for(let n=0;n<4;n++){
      const x=k*(3.4+n*1.36)
      cylinder(x,.97,-31.66,.78,.08,.78,n%2?0x9d5539:0x7b4534)
      cylinder(x,.71,-31.66,.2,.51,.2,oak)
      barrier(x,-31.66,.75,.72,0,1)
    }
    for(let n=0;n<5;n++){
      const x=k*(5+n*3.62)
      for(let j=0;j<5;j++)box(x+j*.13,11.5,-63.72,.074,21.75,.2,oak)
    }
    for(let j=0;j<28;j++){
      box(k*(5.1+j*.225),3.78,-9.8,.08,.26,19.55,oak)
    }
    for(let i=0;i<2;i++){
      const x=k*9.6,z=-3.6-i*11.9
      cylinder(x,.47,z,1.37,.93,1.37,0x767875)
      barrier(x,z,1.3,1.3,0,1)
      for(let j=0;j<25;j++){
        const theta=j*2.4,r=.44*Math.sin(j)
        part('leaf',x+r*Math.sin(theta),1.4+.25*Math.cos(j),z+r*Math.cos(theta),
          .26,1.49,.19,j%2?0x396837:0x6c984b,theta,0,.61*Math.sin(j))
      }
    }
  }
  for(let x=-11;x<=11;x++)box(x, .005,-10,.015,.01,20,0x8e897f)
  for(let z=-1;z>-20;z--)box(0,.005,z,23.5,.01,.015,0x8e897f)
  let origin,base,ground,previous=0
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-base:0
  function positionLeaf(q,g,open){
    if(g.H>2){
      // Swing around the fixed outer jamb. The checkpoint still telescopes.
      const a=open*Math.PI/2
      q.angle=-q.k*a
      q.C=Math.cos(q.angle);q.S=Math.sin(q.angle)
      q.x=g.x+q.k*(g.w/2-q.w/2*q.C)
      q.z=g.z-q.w/2*Math.sin(a)
    }else q.x=g.x+q.k*(q.start+open*(q.end-q.start))
    return q
  }
  function tick(){
    if(!origin||!G.player?.pos)return
    const now=performance.now(),dt=Math.min(.12,(now-previous)*.001)
    if(dt<.003)return
    previous=now
    const p=G.player.pos,[x,z]=local(p.x-origin.x,p.z-origin.z)
    for(const g of doors){
      const near=Math.abs(feet())<2&&Math.abs(z-g.z)<g.reach&&Math.abs(x-g.x)<g.w/2+.46
      const next=clamp(g.open+(near?1:-1)*dt*3.9)
      if(next===g.open)continue
      g.open=next
      for(const q of g.leaves){
        positionLeaf(q,g,g.open)
        if(q.mesh){
          q.mesh.position.set(q.x,0,q.z)
          q.mesh.rotation.y=q.angle
        }
        if(q.hit){
          const [X,Z]=world(q.x,q.z)
          q.hit.x=origin.x+X;q.hit.z=origin.z+Z
          if(g.H>2){q.hit.c=Math.cos(yaw+q.angle);q.hit.s=Math.sin(yaw+q.angle)}
        }
      }
    }
  }
  const panels=doors.flatMap(g=>g.leaves)
  const all=barriers.concat(panels)
  const ramp=(x,z,y)=>flights.find(q=>Math.abs(z-q.z)<=1.5&&x>=q.x&&x<=q.x+run&&Math.abs(y-q.y-rise*(x-q.x)/run)<.85)
  const onFlight=(q,x)=>q.y+rise*(x-q.x)/run
  const landing=(x,z)=>base+clamp((z-1)/3)*(ground(...world(x,z))-base)
  // Continuous spine above the daylit court and angular glass endwalls.
  for(let j=0;j<=10;j++){
    const z=-62+3.7*j,y=cap+3.7*(Math.cos((j-5)*.105)-Math.cos(.525))/.105
    box(0,y-.2,z,48,.42,.16,white)
    for(const k of [-1,1])box(k*24,(y+cap)/2,z,.18,y-cap+.28,.18,white)
  }
  const aperture=rect(-24,-62,48,37)
  for(const [kind,rows] of batches){
    const entry={id:id+'-'+kind,glass:['glass','roof','frit'].includes(kind),lightSource:kind==='light',count:rows.length}
    if(!entry.lightSource)components.push(entry)
    else rows.forEach(([x,y,z],n)=>components.push({...entry,id:entry.id+'-'+n,count:1,
      light:{position:[x,y,z],kind:'panel',floorId:'F'+(1+Math.floor(y/rise)),color:'#ffedd1',control:'room',groupId:id}}))
  }
  const art={id,entryId:door.id,door,components,streetEdges:new Set(rim.keys()),approach:4,pitch:-.13,
    floorMapBounds:{minX:Math.min(...rim.map(p=>p[0]))-.06,maxX:Math.max(...rim.map(p=>p[0]))+.06,
      minZ:Math.min(...rim.map(p=>p[1]))-.06,maxZ:Math.max(...rim.map(p=>p[1]))+.06},
    tickEntry:tick,splitContact:n=>n===edge,
    roof(host,top){
      return {clipped:true,height:(X,Z)=>{
        const [x,z]=local(X,Z)
        return Math.abs(x)<24&&z<=-25&&z>=-62?top+.085+3.7*(Math.cos((z+43.5)*.105/3.7)-Math.cos(.525))/.105:top
      },contactBounds:{underside:top-.22,top:top+5}}
    },
    wall(){},
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      if(Math.abs(x)>76||z>2.12||z< -90)return false
      const y=feet()
      if(y>=cap)return false
      for(const q of all){
        if(y<q.lo-.04||y>=q.lo+q.H-.025)continue
        const dx=x-q.x,dz=z-q.z
        if(Math.abs(dx*q.C-dz*q.S)<q.w/2&&Math.abs(dx*q.S+dz*q.C)<q.d/2)return true
      }
      return false
    },
    walkAt(X,Z){
      if(base==null)return
      const [x,z]=local(X,Z)
      if(z>0&&z<4&&Math.abs(x)<2.6)return landing(x,z)
      if(inside(x,z)){
        const y=feet(),q=ramp(x,z,y)
        if(q)return base+onFlight(q,x)
        if(Math.abs(y)<1&&Math.abs(z+32.84)<1.75){
          for(const t of tiers)if(Math.abs(z-t.z)<=.58&&Math.abs(x)<=t.w/2)return base+t.h
        }
        const f=plans[Math.round(y/rise)]
        if(f&&Math.abs(f.y-y)<1&&roomContains(f.rooms[0],x,z))return base+f.y
        return base
      }
    },
    mapAt(X,Z,Y){
      if(base==null)return
      const [x,z]=local(X,Z),y=Y+ground(door.x,door.z)-base
      if(!inside(x,z)||y<-.6||y>=cap)return
      const q=ramp(x,z,y),n=Math.min(5,Math.max(0,q?Math.round(onFlight(q,x)/rise):Math.floor((y+.38)/rise)))
      const f=plans[n]
      if(!q&&!roomContains(f.rooms[0],x,z))return
      const bounds=q=>[q.x,q.lo,q.z,Math.abs(q.w*q.C)+Math.abs(q.d*q.S),q.H,Math.abs(q.d*q.C)+Math.abs(q.w*q.S)]
      const obstacles=all.filter(q=>q.lo<=f.y+.05&&q.lo+q.H>f.y+.05).map(bounds)
      // Only Dev's route report requests this pose. Navigation uses current contacts.
      const reviewObstacles=n?undefined:()=>obstacles.slice(0,-panels.length).concat(
        doors.flatMap(g=>g.leaves.map(q=>bounds(positionLeaf({...q},g,1)))))
      return {building:id,name,plans,id:f.id,room:f.rooms[0].name,x,z,planAngle:-yaw,outline:true,obstacles,reviewObstacles}
    },
    interior(host,k){
      ground=k.ground;origin=k.offset;base=host.base+.085
      if(!origin||!k.store)return
      const y=origin.y+base
      const add=(x,z,w,d,lo,hi,a=0,kind='smooth',extra={})=>{
        const [X,Z]=world(x,z)
        return k.store.add(k.solid(origin.x+X,origin.z+Z,w/2,d/2,yaw+a,y+lo,y+hi,kind,{noGrip:true,...extra}))
      }
      for(const f of plans){
        const room=f.rooms[0]
        add(0,-42,174,174,f.y-.24,f.y,-yaw,'floor',{
          footprint:(x,z)=>roomContains(room,...local(x-origin.x,z-origin.z))})
      }
      add(0,2,5.2,4,-.48,.34,0,'floor',{sampleTop:(x,z)=>origin.y+landing(...local(x-origin.x,z-origin.z))})
      add(0,0,3.6,.15,2.25,cap)
      for(const t of tiers)add(0,t.z,t.w,1.16,0,t.h,0,'floor',{stair:true})
      for(const q of barriers)add(q.x,q.z,q.w,q.d,q.lo,q.lo+q.H,q.angle)
      for(const q of panels)q.hit=add(q.x,q.z,q.w,q.d,0,q.H,0,'smooth',{sweepRadius:3.9})
      for(const q of flights)add(q.x+run/2,q.z,q.w,run,q.y-.27,q.y,Math.PI/2,'floor',
        {tilt:rise,thick:.36,stair:true})
    },
    drawElevation(host,k){
      if(k.i!==edge)return true
      const {T,parent}=k
      const floor=base??host.base+.085
      for(const e of entries)host.doors.push({...e,y:floor})
      for(const [label,h,w,high,projection,tint] of [['650',4.34,1.12,.28,2.94,'#819a9f'],['scale',3,2,.57,.068,'#1d4147']]){
        k.signs.push({name:label,engraved:true,plaque:floor+h,projection,letterHeight:high,theme:{tint},
          front:{nx:s,nz:c,a:ox,c:oz,l:w},paint(ctx){
            ctx.fillStyle='#fafbf7';ctx.font='600 54px system-ui, sans-serif'
            ctx.fillText(label,256,32,482)
          }})
      }
      const root=new T.Group()
      root.name='650 Townsend'
      root.position.set(ox,floor,oz);root.rotation.y=yaw;parent.add(root)
      const dispose=new Set()
      const use=m=>{dispose.add(m);return m}
      const cube=use(new T.BoxGeometry())
      const paint=use(new T.MeshStandardMaterial({roughness:.61}))
      const windowMat=use(new T.MeshStandardMaterial({roughness:.12,color:0xc5e6fc,transparent:true,opacity:.31,depthWrite:false}))
      const clear=use(new T.MeshStandardMaterial({color:0xdbf3ff,roughness:.12,transparent:true,opacity:.2,depthWrite:false}))
      const screened=use(new T.MeshStandardMaterial({color:0xffffff,roughness:.48,transparent:true,opacity:.74,depthWrite:false}))
      const glow=use(new T.MeshBasicMaterial())
      const pose=new T.Object3D(),color=new T.Color()
      for(const [kind,items] of batches){
        const geo=kind==='canopy'?use(new T.ConeGeometry(.5,1,10)):kind==='round'?use(new T.CylinderGeometry(.5,.5,1,16)):kind==='leaf'?use(new T.IcosahedronGeometry(.5,1)):cube
        const mat=kind==='light'?glow:kind==='glass'?windowMat:kind==='roof'?clear:kind==='frit'?screened:paint
        const batch=use(new T.InstancedMesh(geo,mat,items.length))
        batch.name=id+'-'+kind
        batch.userData.glass=mat===windowMat||mat===clear||mat===screened
        batch.userData.lightSource=mat===glow
        items.forEach(([x,y,z,w,h,d,tint,angle,roll,pitch],n)=>{
          pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(pitch,angle,roll,'YXZ')
          pose.updateMatrix();batch.setMatrixAt(n,pose.matrix);batch.setColorAt(n,color.setHex(tint))
        })
        batch.receiveShadow=!batch.userData.glass
        root.add(batch)
      }
      const stone=use(new T.MeshStandardMaterial({color:0xe6e1d8,roughness:.46,side:T.DoubleSide}))
      const roofMat=use(new T.MeshStandardMaterial({color:0xbebeb7,side:T.DoubleSide}))
      for(const {rings,y} of [...slabs,{rings:[outline,aperture],y:cap-.085}]){
        const pts=rings.map(r=>r.map(([x,z])=>new T.Vector2(x,z)))
        const indices=T.ShapeUtils.triangulateShape(pts[0],pts.slice(1))
        const geom=use(new T.BufferGeometry())
        geom.setAttribute('position',new T.Float32BufferAttribute(pts.flat().flatMap(p=>[p.x,0,p.y]),3))
        geom.setIndex(indices.flatMap(([a,b,c])=>[a,c,b]));geom.computeVertexNormals()
        const top=new T.Mesh(geom,y>22?roofMat:stone)
        top.position.y=y;top.receiveShadow=true;root.add(top)
        if(y>0){
          const soffit=new T.Mesh(geom,stone)
          soffit.position.y=y-.24;root.add(soffit)
        }
      }
      if(ground){
        const pt=(x,z)=>{const [X,Z]=world(x,z);return [X,landing(x,z),Z]}
        for(let j=0;j<4;j++)k.quad(pt(-2.6,j),pt(-2.6,j+1),pt(2.6,j+1),pt(2.6,j),'#bebdb7')
      }
      const rail=use(new T.MeshStandardMaterial({color:0x445864,metalness:.35}))
      const pull=use(new T.MeshStandardMaterial({color:0xd1d5d4,metalness:.24,roughness:.4}))
      panels.forEach((q,i)=>{
        const leaf=q.mesh=new T.Group()
        leaf.name=id+'-slider-'+i
        leaf.position.set(q.x,0,q.z);leaf.rotation.y=q.angle;root.add(leaf)
        const swing=q.H>2
        for(const [y,h,mat] of [[q.H/2,q.H,windowMat],[q.H-.05,.05,rail],...(swing?[]:[[.07,.055,rail],[q.H*.65,.025,rail]])]){
          const part=new T.Mesh(cube,mat)
          part.scale.set(q.w,h,mat===rail?.075:.042);part.position.y=y
          part.userData.glass=mat===windowMat;part.userData.lightSource=false
          leaf.add(part)
        }
        if(swing){
          for(const [X,Y,Z,w,h,d] of [[0,.118,0,q.w,.236,.075],[-q.k*.285,1.04,.085,.032,.58,.035],[-q.k*.154,.765,.085,.29,.033,.035]]){
            const trim=new T.Mesh(cube,pull)
            trim.position.set(X,Y,Z);trim.scale.set(w,h,d);leaf.add(trim)
          }
        }
      })
      const courtLight=use(new T.PointLight(0xfff5dd,154,33,1.6))
      courtLight.position.set(0,12.8,-42);root.add(courtLight)
      const deskLight=use(new T.PointLight(0xffedcf,62,13,1.75))
      deskLight.position.set(-3,3.52,-9);root.add(deskLight)
      if(origin&&ground){
        bindVisitSlab(ground,parent,[ox,oz,c,s],[[-62,62,.01,82],[-69,69,7,74]])
        // Seats face their tables. Approach stools from outside the ring,
        // backed benches from the free strip between cushion and table.
        const seatPose=new T.Matrix4(),seatScale=new T.Vector3()
        for(const [x,z,y,a,w,h,stool] of diningSeats){
          const [X,Z]=world(x,z),turn=yaw+a,sn=Math.sin(turn),cs=Math.cos(turn)
          const sx=X+origin.x,sz=Z+origin.z,sy=floor+y+origin.y
          seatPose.makeRotationY(turn).scale(seatScale.set(w/2.78,h/.52,1)).setPosition(X,floor+y,Z)
          addBench(parent,seatPose,origin,{get inside(){
            const player=G.player,p=player?.pos
            if(!p||Math.abs(p.y-sy)>.18||!parent.parent||root.parent!==parent)return false
            const dx=p.x-sx,dz=p.z-sz,across=Math.abs(dx*cs-dz*sn),front=dx*sn+dz*cs
            if(across>(stool ? .51 : w/2-.18))return false
            if(player.seat?.bench&&Math.abs(front)<.08)return true
            return stool?front<=-.5&&front>=-1.35:front>=.85&&front<=1.26
          }})
        }
        for(const [x,z] of seats){
          const [X,Z]=world(x,z)
          addBench(parent,new T.Matrix4().makeRotationY(yaw).setPosition(X,floor,Z),origin,{get inside(){
            const p=G.player?.pos
            return !!p&&Math.abs(feet())<.85&&inside(...local(p.x-origin.x,p.z-origin.z))
          }})
        }
      }
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        for(const resource of dispose)resource.dispose()
      })
      return true
    }}
  Object.assign(b,handmade,{name,anchor:{...door,x:ox,z:oz},campusArt:art,shape:'flat',height:cap,levels:6,pitched:false,unknown:false,colour:'#a44f39'})
}
