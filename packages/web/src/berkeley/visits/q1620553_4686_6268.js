// map-ref: Q1620553 | Hirshhorn Museum and Sculpture Garden | Independence Ave SW
// NCPC 7940, approved Jan 2018. A103 visitor entrance SE, ADA NE, visitor
// services west. 2018 and 2025 evidence only, not the proposed redesign.
// https://www.ncpc.gov/docs/actions/2018January/7940_Revolving_Door_Sign_Staff_Report_Jan2018.pdf#page=11
// https://planning.dc.gov/sites/default/files/dc/sites/op/publication/attachments/Hirshhorn%20Museum%20and%20Garden%20Nomination.pdf#page=6
// https://hirshhorn.si.edu/faq
// https://hirshhorn.si.edu/wp-content/uploads/2013/04/Hirshhorn-Social-Narrative_Final-2025-embedded.pdf#page=6
// 231 ft drum, 115 ft open court, 14 ft soffit. Chords, entries, fixtures,
// grade and door mechanics interpreted. Partial Second Level escalator bay only.
import {G} from '../../core.js'
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='Q1620553',name='Hirshhorn Museum and Sculpture Garden'
const sides=[-1,1],pi=Math.PI,cos=Math.cos,sin=Math.sin
// Tangential offset from the axle to the traversable pocket.
const lane=.85,body=.40,bladeCells=16
const bronze='#624936',pink='#c8b5a6',milk='#eeeae0',dark='#363333',oak='#966441'
const turn=(x,z,a,u,v)=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]
function inside(poly,x,z){
  let hit=false
  for(let j=poly.length-1,i=0;i<poly.length;j=i++){
    const [a,b]=poly[j],[c,d]=poly[i]
    if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))hit=!hit
  }
  return hit
}
export function apply(data,frame,key,i,j){
  if(i!==4686||j!==6268)return
  const [mx,mz]=frame.position(38.88816,-77.02297)
  const houses=[...data.cells.values()].flatMap(c=>c.houses)
  const candidates=[]
  for(const h of houses){
    const r=h.rim?.[0]
    if(!r||r.length<12||Math.hypot(h.x-mx,h.z-mz)>24)continue
    const xs=r.map(p=>p[0]),zs=r.map(p=>p[1])
    const x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2
    if(Math.hypot(x-mx,z-mz)>19||r.some(([u,v])=>Math.abs(Math.hypot(u-x,v-z)-35.2)>1.8))continue
    candidates.push({h,x,z})
  }
  // Match only the known seven-piece assembly in relative tile units.
  const replaced=new Set()
  if(candidates.length===2){
    const ring=candidates.find(c=>c.h.rim.length===2)
    if(!ring)return
    const [a,b]=ring.h.rim[0][0]
    const signature=r=>r.map(([x,z])=>[Math.round((x-a)*4096/frame.span),Math.round((z-b)*4096/frame.span)].join(',')).join(' ')
    const expected=new Set([
      '127,63 123,65 112,78 101,64 103,63 108,63 105,65 112,74 123,63 114,57 111,59 112,55 114,53',
      '113,-32 115,-28 128,-16 115,-6 113,-8 113,-13 116,-10 124,-17 114,-28 107,-19 109,-16 105,-17 103,-18',
      '34,76 32,73 19,61 33,51 34,53 34,58 32,55 23,61 34,73 40,64 38,61 42,61 44,63',
      '21,-18 25,-20 36,-33 46,-20 45,-18 40,-18 42,-20 36,-29 25,-18 34,-12 36,-14 36,-9 34,-8',
      '44,63 49,57 60,62 72,64 85,62 95,57 112,78 96,86 73,90 51,86 34,76',
      '0,0 11,-22 28,-39 50,-49 77,-52 89,-50 105,-45 121,-34 134,-20 143,-3 147,16 147,34 143,52 134,68 122,81 107,91 91,97 74,100 57,99 41,93 23,82 8,65 -1,45 -4,24',
    ])
    if(!expected.has(signature(ring.h.rim[0]))||ring.h.rim[0].length!==24)return
    if(signature(ring.h.rim[1])!=='110,30 110,14 107,5 102,-2 94,-9 85,-14 75,-16 64,-16 54,-12 45,-5 39,3 35,13 34,24 35,34 40,43 46,51 54,56 63,60 73,61 83,59 92,56 104,44'||ring.h.height!==26||ring.h.lift!==5)return
    for(const h of houses){
      if(h===ring.h||h.rim?.length!==1||!expected.delete(signature(h.rim[0])))continue
      const n=h.rim[0].length
      if(h.name||h.metadata||h.campusArt||h.authored||h.protected||h.detailTier<=1||h.coverageTier<=1||
        h.model||h.part||h.tiered||h.profile||h.residence||h.inferred||h.anchor||
        h.lift!==(n===24?5:0)||h.height!==(n===24?25:n===11?7.25:5))return
      replaced.add(h)
    }
    if(expected.size||!candidates.some(c=>replaced.has(c.h)))return
    candidates.splice(0,2,ring)
  }
  if(candidates.length!==1)return
  const [{h:host,x:cx,z:cz}]=candidates
  if(host.campusArt||host.authored||host.protected||host.detailTier<=1||host.coverageTier<=1||host.model||
    host.part||host.tiered||host.profile||host.residence||host.inferred||host.rim.length>2||
    host.lift>5||!(host.height>=10))return
  const [outer,hole]=host.rim
  const named=v=>typeof v==='string'&&/^hirshhorn museum\b/i.test(v)
  const labelled=named(host.name)||data.names?.some(([label,x,z,,kind,,paths])=>named(label)&&
    (kind==='building'?paths?.includes(outer):kind==='poi'&&inside(outer,x,z)))
  if(hole){
    if(hole.length<10||!inside(hole,cx,cz)||hole.some(([x,z])=>Math.abs(Math.hypot(x-cx,z-cz)-17.53)>2))return
  }else if(!labelled)return
  // A second ground building or modeled lobby needs its own reconciliation.
  if(houses.some(h=>h!==host&&!replaced.has(h)&&h.rim?.[0]&&(inside(h.rim[0],cx,cz+25)||
    h.rim[0].some(([x,z])=>Math.hypot(x-cx,z-cz)<36&&Math.hypot(x-cx,z-cz)>13))))return
  // Only an explicitly named solid disk can receive the documented void.
  const court=hole||outer.map(([x,z])=>[cx+(x-cx)*115/231,cz+(z-cz)*115/231]).reverse()
  if([...outer,...court].some(([x,z])=>!Number.isFinite(x+z)))return
  const H=4.2672
  const north=[[-11.4,15.2],[-5,18.35],[0,19],[5,18.35],[11.4,15.2]]
  const south=[[-19,24.5],[-16,26.55],[-9,29.65],[-5,30.6],[0,31],[5,30.6],[9,29.65],[16,26.55],[19,24.5]]
  const outline=north.concat(south.slice().reverse())
  const plan={building:id,id:'1',floorLabel:'First Level',revision:3,y:0,partial:true,estimated:true,
    source:'https://www.ncpc.gov/docs/actions/2018January/7940_Revolving_Door_Sign_Staff_Report_Jan2018.pdf#page=11',
    rooms:[{id:'lobby',name:'Lobby',kind:'hall',x:-19,z:15.2,w:38,d:15.8,visitRings:[outline]}],
    doors:[],features:[],windows:[],footprints:[],furniture:[]}
  const plans=[plan],blocks=[],pieces=[],obstacles=[],entries=[],motors=[],lights=[],seats=[]
  function box(x,z,y,w,h,d,color,a=0,solid=false,map=true){
    const p={x,z,y,w,h,d,color,a}
    if(color)pieces.push(p)
    if(!solid)return
    blocks.push(p)
    if(!map||y-h/2>=2||y+h/2<=0)return
    const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>turn(x,z,a,u*w/2,v*d/2))
    plan.footprints.push({kind:h>2?'partition':'furniture',points})
    const n=Math.max(1,Math.ceil(Math.abs(sin(2*a))*w/.65))
    for(let k=0;k<n;k++){
      const [u,v]=turn(x,z,a,w*((k+.5)/n-.5),0)
      obstacles.push([u,y-h/2,v,Math.abs(cos(a))*w/n+Math.abs(sin(a))*d,h,Math.abs(sin(a))*w/n+Math.abs(cos(a))*d])
    }
  }
  function span([x,z],[u,v]){
    return [(x+u)/2,(z+v)/2,Math.hypot(u-x,v-z),Math.atan2(z-v,u-x)]
  }
  function glazing(x,z,w,a,h=H,y=h/2){
    box(x,z,y,w,h,.035,'glass',a,true)
    const n=Math.ceil(w/1.55)
    for(let i=0;i<n;i++){
      const [u,v]=turn(x,z,a,w*(i/n-.5)+.025,0)
      box(u,v,y,.05,h,.07,bronze,a)
    }
    for(const k of sides)box(x,z,y+k*(h/2-.045),w,.09,.07,bronze,a)
  }
  function entrance(x,z,a,r,key,label){
    const main=key==='se',drum=key!=='ne'
    const m={x,z,a,r,drum,blades:[],angle:0}
    motors.push(m)
    const d={id:id+'-'+key,x:cx+x,z:cz+z,normal:a,length:2*r,width:2*r,
      primary:main,glazedEntry:true,thresholdDepth:drum?5.5:3}
    entries.push(d)
    const [fx,fz]=turn(x,z,a,drum?lane:0,0)
    plan.features.push({id:d.id,name:label,kind:'exit',x:fx,z:fz,outdoors:true,publicEntry:true,to:[]})
    // The minimap snaps the exit to this segment centre. Match the
    // mounted revolving pocket and keep the full accessible opening.
    const spanWidth=2*(drum?lane:r)
    plan.doors.push([fx,fz,spanWidth*cos(a),-spanWidth*sin(a)])
    box(x,z,3.05,2*r,.3,.22,bronze,a,true)
    for(const k of sides){
      const [u,v]=turn(x,z,a,k*r,0)
      box(u,v,1.45,.07,2.9,.085,bronze,a,true)
    }
    glazing(x,z,2*r,a,H-3.2,(H+3.2)/2)
    if(drum){
      box(x,z,1.45,.12,2.9,.12,bronze,a,true)
      for(const side of sides)for(let n=-3;n<3;n++){
        const pt=j=>turn(x,z,a,side*r*cos(j*pi/12),r*sin(j*pi/12))
        const [u,v,w,t]=span(pt(n),pt(n+1))
        glazing(u,v,w,t,2.9)
        box(u,v,3.04,w,.28,.12,bronze,t,true)
      }
    }
    for(const k of drum?[0,1,2]:sides){
      // Keep the rotating tips inside the chordal glass and the opposed
      // swing leaves off each other and the fixed jambs.
      const start=drum? .13:.09,tip=r-(drum? .135:.045)
      const blade={k,rows:[],start,w:tip-start}
      const size=blade.w/bladeCells+.014
      for(let n=0;n<bladeCells;n++){
        const row=[x,0,z,size,2.88,size]
        blade.rows.push(row);obstacles.push(row)
      }
      m.blades.push(blade)
    }
    return d
  }
  for(const path of [north,south])for(let i=1;i<path.length;i++){
    const [x,z,w,a]=span(path[i-1],path[i])
    const drum=path===south&&Math.abs(x)===12.5,accessible=path===north&&i===4
    const r=drum?1.9:accessible?1.35:0
    if(!r){glazing(x,z,w,a);continue}
    for(const k of sides){
      const [u,v]=turn(x,z,a,k*(w/2+r)/2,0)
      glazing(u,v,w/2-r,a)
    }
    entrance(x,z,accessible?a+pi:a,r,accessible?'ne':x>0?'se':'sw',
      accessible?'Inner Plaza · Accessible entrance':x>0?'Independence Avenue':'South exit')
  }
  // A103 and the museum FAQ locate the mobility entrance on the
  // northeast court. Keep the visitor entrance on Independence Avenue.
  const plaza=motors.find(m=>!m.drum)
  const localPlaza=(x,z)=>turn(0,0,-plaza.a,x-plaza.x,z-plaza.z)
  const primary=entries.find(d=>d.primary)
  const [ax,az]=turn(primary.x,primary.z,primary.normal,lane,0)
  const door={...primary,x:ax,z:az,length:2*lane,width:2*lane}
  for(const k of sides){
    const [x,z,w,a]=span([k*11.4,15.2],[k*19,24.5])
    box(x,z,H/2,w,H,.24,pink,a,true)
    for(const j of sides){
      const t=Math.atan2(k,j)
      box(k*19,j*19,H/2,6,H,11,pink,t,true,false)
    }
  }
  // Security frame just inside the southeast entry. Clear lane on its east.
  for(const x of [10.2,12.3])box(x,24.2,1.12,.14,2.24,.68,dark,0,true)
  box(11.25,24.2,2.34,2.24,.2,.68,dark,0,true)
  // West visitor services, folded guides and lobby communal table.
  box(-11.4,21.4,.46,1.15,.92,4.1,bronze,0,true)
  box(-11.4,21.4,.97,1.25,.1,4.2,milk,0,true)
  for(let n=0;n<4;n++)box(-11.15,20.25+n*.34,1.06,.31,.08,.22,n%2?milk:'#be6539')
  plan.furniture.push([-11.4,21.4,1.25,4.2])
  plan.features.push({id:id+'-welcome',kind:'service',name:'Welcome Desk',x:-9.6,z:21.4,to:[]})
  const table=[0,28.8]
  box(...table,.385,1.65,.77,1.12,null,0,true)
  plan.furniture.push([...table,1.65,1.12])
  // NCPC 7889 existing second floor p15 and Smithsonian visitor guide p5.
  // South bay only. Based on the pre-revitalization scheme. Both combs
  // are walkable, with fixed treads and no imposed rider velocity.
  const rise=H+.18,end=7.32,run=2*end,steps=40,going=run/steps
  const inWell=(x,z)=>Math.abs(x)<end&&z>22&&z<26
  const pitch=x=>rise*Math.max(0,Math.min(1,(x+end)/run))
  const source2='https://www.ncpc.gov/files/projects/2020/7889_Hirshhorn_Museum_and_Sculpture_Garden_-_Exterior_Building_Repairs_Submission_Materials_Apr2020.pdf#page=15'
  const upper={building:id,id:'2',floorLabel:'Second Level',revision:1,y:rise,partial:true,estimated:true,
    source:source2,doors:[],windows:[],features:[],footprints:[],furniture:[],
    rooms:[{id:'bay',name:'Escalator Lobby',kind:'hall',x:-10.8,z:19.65,w:21.6,d:10.35,
      visitRings:[[[-10.8,19.65],[10.8,19.65],[10.8,30],[-10.8,30]],
        [[-end,22],[-end,26],[end,26],[end,22]]] }]}
  plans.push(upper)
  // Serviceable landings are outside the well on both maps.
  for(const z of [23,25]){
    const link=id+'-flight-'+z
    plan.features.push({id:link,connectionId:link,kind:'stairs',name:'Escalator to Second Level',
      x:-end-.76,z,to:['2'],flights:[{to:'2',runs:[[-end,z,end,z,1.84,rise,steps]]}]})
    upper.features.push({id:link,connectionId:link,kind:'stairs',name:'Escalator to First Level',
      x:end+.76,z,to:['1']})
    for(let i=0;i<steps;i++){
      const x=-end+(i+.5)*going,y=pitch(x)
      box(x,z,y/2,going+.001,y,1.86,'#686967')
      box(x-going/2+.015,z,y+.003,.029,.006,1.83,'#c2ac69')
    }
  }
  // One continuous analytic ramp carries both lanes. The vertical skirts
  // and divider are closed below the handrail, open only at their ends.
  for(const z of [22,24,26]){
    for(let i=0;i<steps;i++){
      const x=-end+(i+.5)*going,y=pitch(x)
      box(x,z,(y+1)/2,going+.002,y+1,.14,'#747672')
      box(x,z,y+1.02,going+.002,.08,.17,dark)
    }
    box(0,z,.51,run,1.02,.14,null,0,true)
  }
  // Close the undercroft at the high comb. The top face is flush.
  box(end-.055,24,rise/2,.11,rise,4,dark,0,true)
  // Actual bay walls and guards also supply the upper plan and its
  // collision evidence. No implied routes through unfinished galleries.
  function upstairs(x,z,w,d,h,color){
    box(x,z,rise+h/2,w,h,d,color,0,true)
    obstacles.push([x,rise,z,w,h,d])
    upper.footprints.push({kind:h>1.8?'partition':'furniture',
      points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  for(const side of sides){
    upstairs(side*10.8,24.825,.16,10.51,3.65,milk)
    const z=24+2*side
    upstairs(0,z,run,.1,1.08,'glass')
    box(0,z,rise+1.08,run,.065,.12,dark)
    for(let i=-4;i<=4;i++)box(i*1.76,z,rise+.52,.048,1.04,.08,bronze)
  }
  upstairs(-end,24,.1,4,1.08,bronze)
  box(-end,24,rise+1.08,.13,.065,4,dark)
  upstairs(0,19.65,21.6,.16,3.65,'#eeeae3')
  upstairs(0,30,21.6,.16,3.65,'#e8e5df')
  // Pale gallery bench on the quiet side facing the escalator.
  upstairs(0,28.96,3.3,.66,.47,oak)
  upper.furniture.push([0,28.96,3.3,.66])
  box(0,28.96,rise+.495,3.3,.05,.68,milk)
  seats.push([0,28.96,rise])
  box(0,24.825,rise+3.72,21.76,.14,10.51,milk,0,true)
  for(const z of [20.8,27.4])for(const x of [-8,-4,0,4,8]){
    box(x,z,rise+3.56,3.86,.09,.095,dark)
    if(x!==0)box(x,z,rise+3.49,2.7,.06,.12,milk)
  }
  for(const x of [-5,5]){
    const z=27.1
    seats.push([x,z])
    box(x,z,.46,2.78,.12,.62,milk)
    for(const k of sides)box(x+k*1.06,z,.2,.15,.4,.52,dark)
    box(x,z,.26,2.78,.52,.62,null,0,true)
    plan.furniture.push([x,z,2.78,.62])
  }
  for(const x of [-12,-6,0,6,12])for(const z of x===0?[20.6,28.6]:Math.abs(x)>9?[22]:[20.6,27.8])lights.push([x,3.9,z])
  let floor,ground,origin
  const grid=[],z0=9,z1=40,rowsCount=z1-z0
  const apron=(x,z)=>Math.abs(x)<=22&&z>=z0&&z<=z1
  function grade(x,z,rows=grid){
    // Edge contact probes can extend just beyond the support rectangle.
    x=Math.max(-22,Math.min(22,x));z=Math.max(z0,Math.min(z1,z))
    const i=Math.min(43,Math.floor(x+22)),j=Math.min(rowsCount-1,Math.floor(z-z0))
    const u=x+22-i,v=z-z0-j,p=rows[j],q=rows[j+1]
    return (1-Math.max(u,v))*p[i]+Math.min(u,v)*q[i+1]+(u>v?(u-v)*p[i+1]:(v-u)*q[i])
  }
  const old=data.mask?.paving
  if(data.mask)data.mask.paving=(x,z)=>old?.(x,z)||apron(x-cx,z-cz)
  function update(m,angle){
    m.angle=angle
    for(const b of m.blades){
      // Three radial wings rotate together. The accessible pair swings
      // outward from opposite jambs. Local +Z always points outside.
      const a=m.drum?m.a+angle+2*pi*b.k/3-pi/2:m.a+b.k*angle
      const [x,z]=turn(m.x,m.z,m.a,m.drum?0:b.k*m.r,0)
      const dir=m.drum?1:-b.k
      const pt=t=>turn(x,z,a,dir*(b.start+b.w*t),0)
      const [u,v]=pt(.5)
      if(b.group){b.group.position.set(u,0,v);b.group.rotation.y=a}
      b.rows.forEach((r,n)=>{
        const [x,z]=pt((n+.5)/b.rows.length)
        r[0]=x;r[2]=z
        const hit=b.hits?.[n]
        if(hit){hit.x=origin.x+cx+x;hit.z=origin.z+cz+z}
      })
    }
  }
  // The blade's contact squares fit inside a capsule about its radial
  // centreline. Minimise distance to the entire angular sector, including
  // both endpoints. A blocked request leaves meshes, map and hits together.
  function occupied(m,u,v,wanted){
    for(const b of m.blades){
      const x=u-(m.drum?0:b.k*m.r)
      const phase=m.drum?2*pi*b.k/3:-b.k*pi/2
      const sign=m.drum?1:b.k
      const mid=phase+sign*(wanted+m.angle)/2
      const delta=Math.atan2(x,v)-mid
      const gap=Math.max(0,Math.abs(Math.atan2(sin(delta),cos(delta)))-Math.abs(wanted-m.angle)/2)
      const d=Math.hypot(x,v)
      const along=d*cos(gap)
      const nearest=Math.max(b.start,Math.min(b.start+b.w,along))
      const pad=body+Math.SQRT1_2*b.rows[0][3]
      if(Math.hypot(d*sin(gap),along-nearest)<=pad)return true
    }
    return false
  }
  function tickEntry(px,pz){
    for(const m of motors){
      const [u,v]=turn(0,0,-m.a,px-cx-m.x,pz-cz-m.z)
      // Follow the occupied east half of the drum in either direction.
      // Hold at rest outside the sensor. No player displacement.
      const far=Math.abs(u)>4||Math.abs(v)>6
      if(far&&m.drum)continue
      // Measure the approach to the full opening, including off-axis
      // travel. Hold both leaves open across a turn or reverse at the sill.
      const clearance=Math.hypot(Math.max(0,Math.abs(u)-m.r),v)
      const angle=m.drum?Math.atan2(lane,v)-pi/3:
        Math.max(0,Math.min(1,(4.5-clearance)/2))*pi/2
      if(angle!==m.angle&&!occupied(m,u,v,angle))update(m,angle)
    }
  }
  for(const m of motors)update(m,m.drum?-pi/3:0)
  const near=(x,z,p)=>Math.abs((x-p.x)*cos(p.a)-(z-p.z)*sin(p.a))<p.w/2&&
    Math.abs((x-p.x)*sin(p.a)+(z-p.z)*cos(p.a))<p.d/2
  const solidParts=blocks.filter(p=>p.y-p.h/2<2)
  function mount(b,k){
    const {T,parent,offset,store,ground:g}=k
    origin=offset;ground=g
    floor=g(door.x,door.z)
    for(let x=-20;x<=20;x++)for(let z=14;z<=33;z++)floor=Math.max(floor,g(cx+x,cz+z))
    // Include the full swing and turning landing in the level lobby
    // datum. The return from the court must meet the same floor.
    for(let x=3;x<=12;x++)floor=Math.max(floor,g(cx+x,cz+13))
    floor+=.115
    const root=new T.Group()
    root.position.set(cx,floor,cz);parent.add(root)
    const rain=G.sys.rainCovers??=new Map()
    // One oriented prism per court-facing chord. Clip the near face to
    // the maximum projection of the actual void, including off-axis rims.
    // Inscribe the far corners under the outer drum, not the open plaza.
    let limit=Infinity
    outer.forEach(([x,z],n)=>{
      const [u,v]=outer[(n+1)%outer.length],dx=u-x,dz=v-z
      const f=Math.max(0,Math.min(1,((cx-x)*dx+(cz-z)*dz)/(dx*dx+dz*dz||1)))
      limit=Math.min(limit,Math.hypot(x+f*dx-cx,z+f*dz-cz))
    })
    const covers=[]
    for(let n=1;n<north.length;n++){
      const [x,z,,a]=span(north[n-1],north[n])
      const normal=(u,v)=>u*sin(a)+v*cos(a)
      let near=normal(x,z)
      for(const [u,v] of court)near=Math.max(near,normal(u-cx,v-cz)+.015)
      const half=n===1||n===4?6.45:5.5
      const far=Math.min(31.1,Math.sqrt(Math.max(0,limit*limit-half*half))-.035)
      if(far<=near)continue
      const axis=new T.Group()
      axis.rotation.y=a;root.add(axis)
      rain.set(axis,[{x:0,z:(near+far)/2,w:2*half,t:far-near,bottom:-.3,top:H}])
      covers.push(axis)
    }
    const retire=()=>{for(const axis of covers)rain.delete(axis)}
    function hit(x,z,w,d,a,lo,hi,kind='smooth',opts={noGrip:true}){
      if(!store||!offset)return
      return store.add(k.solid(offset.x+cx+x,offset.z+cz+z,w/2,d/2,a,
        offset.y+floor+lo,offset.y+floor+hi,kind,opts))
    }
    const plane=new T.PlaneGeometry(),cube=new T.BoxGeometry()
    const glass=new T.MeshStandardMaterial({color:'#bbd5d7',roughness:.12,transparent:true,
      opacity:.19,depthWrite:false,side:T.DoubleSide})
    const disc=new T.CylinderGeometry(.5,.5,1,24)
    const timber=new T.MeshStandardMaterial({color:oak,roughness:.8})
    const metal=new T.MeshStandardMaterial({color:bronze,metalness:.46,roughness:.37})
    const lit=new T.MeshStandardMaterial({color:milk,emissive:'#ffddae',emissiveIntensity:1.6})
    function mesh(group,geo,mat,x,y,z,w,h,d=1,a=0){
      const q=new T.Mesh(geo,mat)
      q.scale.set(w,h,d);q.rotation.y=a;q.position.set(x,y,z);group.add(q)
      return q
    }
    mesh(root,disc,glass,table[0],.745,table[1],1.65,.05,1.12)
    for(const k of sides)mesh(root,disc,timber,table[0]+k*.34,.36,table[1],.53,.72,.68,k*.23)
    // One ground surface drives both the approach and interior support.
    for(let j=0;j<=rowsCount;j++)grid[j]=Array.from({length:45},(_,i)=>{
      const x=i-22,z=z0+j
      // Feather the former 85 mm north lip down to the sampled court.
      // Keep the side and street blends. No separate collision ramp.
      const h=g(cx+x,cz+z)+.085*Math.min(1,j/4)
      const landing=13+Math.min(1,Math.max(0,3-x,x-12))
      const t=Math.max(0,(Math.abs(x)-20)/2,(landing-z)/(landing-z0),(z-33)/7)
      return Math.max(h,floor+(h-floor)*t)
    })
    const pt=(i,j)=>[cx+i-22,grid[j][i],cz+j+z0]
    for(let j=0;j<rowsCount;j++)for(let i=0;i<44;i++){
      const a=pt(i,j),u=pt(i+1,j),v=pt(i+1,j+1),w=pt(i,j+1)
      // Estimate a flush charcoal entry mat from the visitor photographs.
      // Shade the walking triangles themselves so there is no raised sill.
      const [across,out]=localPlaza(i-21.5,z0+j+.5)
      const mat=Math.abs(across)<1.4&&out<0&&out>-1.9
      const tile=mat?'#494845':inside(outline,i-21.5,z0+j+.5)?(i+j)%2?'#dfdbce':'#e3e0d7':(i+j)%2?'#b6aaa1':'#bcaea4'
      k.tri(a,w,v,tile);k.tri(a,v,u,tile)
    }
    // Both contacts and walkAt sample the very triangles sent to tri().
    // Keep this bake's grid and offset even while a successor streams in.
    const surface=grid.slice()
    let low=Infinity,high=-Infinity
    for(const row of surface)for(const y of row){low=Math.min(low,y);high=Math.max(high,y)}
    if(offset)hit(0,(z0+z1)/2,44,z1-z0,0,low-floor-.28,high-floor,'roof',{
      footprint:(x,z)=>apron(x-offset.x-cx,z-offset.z-cz),
      sampleTop:(x,z)=>offset.y+grade(x-offset.x-cx,z-offset.z-cz,surface)
    })
    // Extend only the four piers below grade, keeping the soffit fixed.
    const drops=new Map()
    for(const p of pieces){
      if(p.w===6&&p.d===11&&p.h===H){
        let drop=0
        for(let i=-3;i<=3;i+=.5)for(let j=-5.5;j<=5.5;j+=.5){
          const [x,z]=turn(p.x,p.z,p.a,i,j)
          drop=Math.max(drop,floor-g(cx+x,cz+z)+.04)
        }
        drops.set(p,drop)
        k.box(cx+p.x,floor+p.y-drop/2,cz+p.z,p.w,p.h+drop,p.d,p.a,p.color)
        continue
      }
      if(p.color==='glass')mesh(root,plane,glass,p.x,p.y,p.z,p.w,p.h,1,p.a)
      else k.box(cx+p.x,floor+p.y,cz+p.z,p.w,p.h,p.d,p.a,p.color)
    }
    for(const p of blocks)hit(p.x,p.z,p.w,p.d,p.a,p.y-p.h/2-(drops.get(p)||0),p.y+p.h/2)
    for(const m of motors){
      for(const b of m.blades){
        const group=b.group=new T.Group()
        root.add(group)
        mesh(group,plane,glass,0,1.44,0,b.w-.06,2.74)
        for(const side of sides){
          mesh(group,cube,metal,side*(b.w/2-.015),1.44,0,.03,2.74,.056)
          mesh(group,cube,metal,0,1.44+side*1.405,0,b.w,.07,.06)
        }
        mesh(group,cube,metal,0,.95,0,b.w,.06,.06)
        // Oak contrast strip against the dark push rail on the glass pair.
        // Parent it to the moving leaf and stay inside its contact depth.
        if(!m.drum)for(const side of sides)
          mesh(group,cube,timber,0,.95,side*.031,b.w-.09,.034,.002)
        b.hits=b.rows.map(r=>hit(r[0],r[2],r[3],r[5],0,0,r[4],'smooth',{noGrip:true,sweepRadius:4}))
      }
      update(m,m.angle)
    }
    for(const d of entries){
      // The public approach follows the moving pocket, not the axle.
      if(d===primary)b.doors.push({...door,y:floor})
      else if(d.id===id+'-sw'){
        const [x,z]=turn(d.x,d.z,d.normal,lane,0)
        b.doors.push({...d,x,z,y:floor,length:2*lane,width:2*lane})
      }else b.doors.push({...d,y:floor})
    }
    // The overhead annulus follows both actual rings, including the void.
    const band=(X,Z)=>inside(outer,X-offset.x,Z-offset.z)&&!inside(court,X-offset.x,Z-offset.z)&&
      !inWell(X-offset.x-cx,Z-offset.z-cz)
    hit(0,24,run,4,0,-.1,rise,'roof',{noGrip:true,stair:true,
      sampleTop:X=>offset.y+floor+pitch(X-offset.x-cx)})
    for(const z of [22,24,26]){
      hit(0,z,run,.14,0,0,rise+1.06,'smooth',{noGrip:true,
        sampleTop:X=>offset.y+floor+pitch(X-offset.x-cx)+1.06})
    }
    // Terrazzo surface around the well, with one shared slot for both
    // lanes. The annulus contact supports this finish at the same height.
    for(const [x,z,w,d] of [[0,20.825,21.6,2.35],[0,28,21.6,4],
      [-9.06,24,3.48,4],[9.06,24,3.48,4]])
      k.box(cx+x,floor+rise-.045,cz+z,w,.09,d,0,'#c6c4bd')
    hit(0,0,76,76,0,H,H+.18,'roof',{footprint:band})
    const vec=r=>r.map(([x,z])=>new T.Vector2(x,z))
    const border=vec(outer),voidRing=vec(court)
    const slot=vec([[-end,22],[end,22],[end,26],[-end,26]].map(([x,z])=>[cx+x,cz+z]))
    const faces=T.ShapeUtils.triangulateShape(border,[voidRing,slot]),vertices=border.concat(voidRing,slot)
    const under=n=>[vertices[n].x,floor+H,vertices[n].y]
    for(const [a,u,v] of faces)k.tri(under(a),under(u),under(v),'#d6cbbb')
    const cap=b.eave
    // Edge contacts start at the soffit. Leave the exterior underpass open.
    for(const ring of [outer,court])ring.forEach((p,i)=>{
      const [x,z,w,a]=span(p,ring[(i+1)%ring.length])
      hit(x-cx,z-cz,w,.22,a,H,cap-floor)
    })
    for(let i=-6;i<=6;i++){
      // Split soffit ribs at the shaft. Also leave the near landing
      // clear at head height for the last uphill steps.
      const a=i*.105
      if(Math.abs(i)<=3){
        for(const [from,to] of [[17.5,21.8/cos(a)],[26.2/cos(a),33.5]]){
          const radius=(from+to)/2
          k.box(cx+sin(a)*radius,floor+H-.09,cz+cos(a)*radius,.17,.18,to-from,a,milk)
          hit(sin(a)*radius,cos(a)*radius,.17,to-from,a,H-.18,H)
        }
        continue
      }
      k.box(cx+sin(a)*25.5,floor+H-.09,cz+cos(a)*25.5,.17,.18,16,a,milk)
      hit(sin(a)*25.5,cos(a)*25.5,.17,16,a,H-.18,H)
    }
    lights.forEach(([x,h,z],n)=>{
      mesh(root,cube,lit,x,h,z,.42,.08,.24)
      mesh(root,cube,metal,x,(h+H+.04)/2,z,.08,H-h-.04,.08)
      hit(x,z,.42,.24,0,h-.04,H)
      if(x===0||x===-12){
        const l=new T.PointLight('#fff1dc',25,11,2)
        l.position.set(x,h-.15,z);l.userData.componentId=id+'-lamp-'+n;root.add(l)
      }
    })
    for(const z of [20.8,27.4]){
      mesh(root,cube,lit,0,rise+3.49,z,2.7,.06,.12)
      const light=new T.PointLight('#fff1dc',28,12,2)
      light.position.set(0,rise+3.35,z)
      light.userData.componentId=id+'-bay-'+z
      root.add(light)
    }
    if(offset)for(const [x,z,level=0] of seats){
      const y=floor+level
      addBench(parent,new T.Matrix4().makeRotationY(level?pi:0).setPosition(cx+x,y,cz+z),offset,{get inside(){
        const player=G.player,p=player?.pos
        if(!p||root.parent!==parent||origin!==offset||Math.abs(p.y-offset.y-y)>.16)return false
        const u=p.x-offset.x-cx,v=p.z-offset.z-cz
        if(level)return Math.abs(u-x)<=1.08&&
          (player.seat?.bench&&Math.abs(v-z)<.2||z-v>=.78&&z-v<=1.24)
        if(!inside(outline,u,v)||Math.abs(u-x)>1.08)return false
        return player.seat?.bench&&Math.abs(v-z)<.2||v-z>=.69&&v-z<=1.24
      }})
    }
    plane.addEventListener('dispose',retire)
    root.addEventListener('removed',()=>{
      retire()
      for(const m of motors)for(const b of m.blades)if(b.group?.parent===root){b.group=null;b.hits=null}
      for(const resource of [plane,cube,metal,glass,lit,disc,timber])resource.dispose()
    })
  }
  function elevation(inner){
    return {splitContact:()=>true,drawElevation(b,{x,z,u,v,box,top,signs,i}){
      const [a,c,w,t]=span([x,z],[u,v])
      const foot=(floor??b.base)+H,h=top-foot
      if(!(h>0))return false
      box(a,foot+h/2,c,w,h,.22,t,inner?'#55616a':pink)
      if(inner){
        const n=Math.ceil(w/2)
        for(let j=0;j<n;j++){
          const f=(j+.5)/n
          box(x+(u-x)*f,foot+h/2,z+(v-z)*f,.095,h,.32,t,bronze)
        }
        for(const amount of [.04,.49,.96])box(a,foot+h*amount,c,w,.35,.33,t,milk)
      }else{
        box(x,foot+h/2,z,.046,h,.24,t,'#a38d81')
        box(a,foot+.1,c,w,.2,.25,t,'#957c70')
        if(i===0&&signs&&floor!=null){
          const [x,z]=turn(primary.x,primary.z,primary.normal,0,.13)
          signs.push({name:'HIRSHHORN',engraved:true,theme:{tint:milk},plaque:floor+3.05,
            letterHeight:.22,projection:.015,front:{a:x,c:z,nx:sin(door.normal),nz:cos(door.normal),l:3.5}})
        }
      }
      return true
    }}
  }
  const art={id,name,door,entryId:door.id,approach:7,pitch:-.1,tickEntry,interior:mount,
    ...elevation(false),innerRingArt:elevation(true),wall(){},roof(){return false},
    streetEdges:new Set(outer.map((_,i)=>i)),fixtures:true,
    components:[{id:id+'-glass',glass:true,lightSource:false},...[20.8,27.4].map(z=>({
      id:id+'-bay-'+z,glass:false,lightSource:true,
      light:{kind:'lamp',position:[0,rise+3.35,z],floorId:'2',color:'#fff1dc',control:'always',groupId:id}
    })),...lights.map((position,n)=>({
      id:id+'-lamp-'+n,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'1',color:'#fff1dc',control:'always',groupId:id}}))],
    blockedAt(X,Z){
      const x=X-cx,z=Z-cz
      if(Math.abs(x)>38||Math.abs(z)>38)return false
      return solidParts.some(p=>near(x,z,p))||motors.some(m=>m.blades.some(b=>
        b.rows.some(r=>Math.abs(x-r[0])<r[3]/2&&Math.abs(z-r[2])<r[5]/2)))
    },
    walkAt(X,Z){
      const x=X-cx,z=Z-cz
      if(floor!=null&&apron(x,z))return grade(x,z)
    },
    mapAt(X,Z,y){
      const x=X-cx,z=Z-cz
      if(floor==null)return
      const feet=y+ground(door.x,door.z)-floor
      const flight=inWell(x,z)&&Math.abs(feet-pitch(x))<1.45
      const bay=Math.abs(x)<=10.8&&z>=19.65&&z<=30&&!inWell(x,z)
      if((flight&&feet>=rise/2)||(bay&&feet>=rise-.38&&feet<rise+3.6))
        return {name,id:'2',room:flight?'Escalator':'Escalator Lobby',plans,x,z,obstacles,planAngle:0,outline:true}
      if(!inside(outline,x,z))return
      if(feet<-.45||feet>H-.08)return
      return {name,id:'1',room:flight?'Escalator':'Lobby',plans,x,z,obstacles,planAngle:0,outline:true}
    }}
  if(replaced.size)for(const cell of data.cells.values())cell.houses=cell.houses.filter(h=>!replaced.has(h))
  Object.assign(host,handmade,{name,anchor:door,campusArt:art,rim:[outer,court],
    lift:0,shape:'flat',pitched:false,colour:pink})
}
