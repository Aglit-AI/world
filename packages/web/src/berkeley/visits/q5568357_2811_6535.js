// Davitt Administration. OpenStreetMap contributors via OpenFreeMap.
// Axes follow the projecting entrance bay. Distances are in metres.
import {handmade,preserved} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'
import {locale} from '../../i18n.js'
const id='q5568357',name='Glendale Community College · Verdugo Campus'
const lat=34.16748158410642,lon=-118.22877130524043,angle=2.25894129194
const axis=-2.2,toe=2
const C=Math.cos(angle),S=Math.sin(angle)
const marks=[[1157,2800],[1197,2750],[1228,2775],[1109,2921],[1078,2895],[1120,2845],[1114,2840],[1151,2795]]
const source='https://www.glendale.edu/about-gcc/maps-parking/_documents/gcc-campus-map.pdf'
const tr=(en,es)=>locale.startsWith('es')?es:en
export function apply(data,frame,key,i,j){
  if(i!==2811||j!==6535)return
  const points=marks.map(([x,z])=>[(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span])
  const matches=new Map()
  for(const cell of data.cells.values())for(const b of cell.houses){
    const ring=b.rim?.[0]
    if(!ring||b.rim.length!==1||ring.length!==8)continue
    const indices=points.map(([x,z])=>ring.findIndex(([a,d])=>Math.hypot(a-x,d-z)<.6))
    if(indices.some(n=>n<0)||new Set(indices).size!==8)continue
    const edge=indices[6],end=indices[7]
    if((edge+1)%8===end||(end+1)%8===edge)matches.set(b,(edge+1)%8===end?edge:end)
  }
  if(matches.size!==1)return
  const [[b,edge]]=matches
  if(preserved(b)||b.authored||b.campusArt||b.model||b.profile||b.lift||b.part||b.tiered)return
  const [ox,oz]=frame.position(lat,lon)
  const world=(x,z)=>[ox+x*C-z*S,oz+x*S+z*C]
  const local=(X,Z)=>[(X-ox)*C+(Z-oz)*S,(Z-oz)*C-(X-ox)*S]
  // Davitt west lawn: individual crown positions in the entrance frame.
  // Supply the ordinary planted-cell pass, not a second set of tree meshes.
  // Surface, route, parcel and ground tests still decide each placement.
  const existing=[]
  for(const cell of data.cells.values())for(const row of cell.trees||[]){
    if(row[2]!=='mapped')continue
    const [u,v]=local(row[0],row[1])
    if(Math.abs(u)<70&&v>-10&&v<70)existing.push([u,v])
  }
  function specimenAt(u,v,plant,space){
    if(existing.some(([a,b])=>(a-u)**2+(b-v)**2<space*space))return
    const [X,Z]=world(u,v)
    const group=data.cells.get(key(X,Z))
    if(!group?.trees)return
    group.trees.push([X,Z,'mapped',plant])
    existing.push([u,v])
  }
  // Six palm crowns, flanking the two arches. Set stems outside the
  // two-metre pedestrian arms and keep the approach to both doors open.
  for(const [x,z,height,spread] of [
    [-14.9,11.9,10.2,.94],[-8.86,11.8,11.1,1],[-4.45,14.24,10.75,.9],
    [4.46,13.8,11.25,.96],[9.26,11.84,10.8,.95],[14.95,11.76,10.3,.88]
  ])specimenAt(x,z,{kind:'palm',height,spread},3.5)
  // Street-facing lawn. Two trimmed runs stop short of the stairs
  // and the bridge apron. Do not reserve the drive or its verge.
  for(const [start,end,z,rise] of [[-18.4,-5.6,32.5,-.4],[4.6,24.1,32.12,-.62]]){
    const count=Math.ceil((end-start)/1.45)
    for(let n=0;n<count;n++){
      const t=(n+.5)/count
      specimenAt(start+t*(end-start),z+t*rise,{kind:'shrub',hedge:true,height:1.09},1.23)
    }
  }
  // Individually visible crowns on the two grass shoulders.
  // No species assignment or generic infill between them.
  for(const [u,v,h] of [[-4.94,37.05,5.5],[-5.13,44.65,5.1],[-5.24,51.78,4.9],
      [3.86,36.46,5.6],[4.12,44.91,5.3],[4.37,51.56,4.8]]){
    specimenAt(u,v,{kind:'tree_round_a',height:h},3.6)
  }
  // Street-side border of the triangular south lawn. Keep the cut at
  // the red curb and turn the hedge back before the service lane.
  const border=[[34.8,23.44],[42.3,26.18],[51.6,29.46],[53.6,29.67],
    [55.1,29.15],[56.46,28.08],[57.38,26.53],[57.8,24.72]]
  for(let i=1;i<border.length;i++){
    const [x,z]=border[i-1],[u,v]=border[i]
    const count=Math.max(1,Math.round(Math.hypot(u-x,v-z)/1.38))
    for(let n=0;n<count;n++){
      const t=(n+.5)/count
      specimenAt(x+(u-x)*t,z+(v-z)*t,{kind:'shrub',hedge:true,height:.94},1.08)
    }
  }
  // South wing crown groups and the isolated lawn shade tree. Heights
  // are estimates. Reuse mapped stems and the terrain-aware plant pass.
  for(const [x,z,height] of [[21.85,9.3,7.1],[25.35,13.94,7.7],
      [29.7,9.54,8.2],[33.32,6.28,7.6],[37.35,10.14,8.3],
      [41.96,6.7,7.8],[46.86,4.1,7.2],[42.28,22.27,5.8]]){
    specimenAt(x,z,{kind:'tree_round_a',height},3.55)
  }
  const [dx,dz]=world(axis,toe)
  const doors=[axis,-axis].map((x,n)=>{
    const [u,v]=world(x,toe)
    return {id:id+'-arch-'+n,...(n?{x:u,z:v,normal:-angle}:{x:dx,z:dz,normal:-angle}),length:2.2,side:'1500 N Verdugo Rd',primary:!n}
  })
  const H=9.6,F=4.8,back=-21.3,wing=-1.7,W=46.35,A=14.4
  const stone='#e8cdb0',trim='#fff1d6',tile='#ac503b',iron='#254748',wood='#75482f'
  const parts=[],hits=[],slabs=[],panes=[],arches=[]
  const box=(x,y,z,w,h,d,col)=>parts.push([x,y,z,w,h,d,col])
  function block(x,y,z,w,h,d,col){
    hits.push([x,y,z,w,h,d])
    if(col)box(x,y+h/2,z,w,h,d,col)
  }
  const front=x=>Math.abs(x)<A?toe:wing
  const inside=(x,z)=>Math.abs(x)<=W&&z>=back&&z<=front(x)
  // One-on-one tutoring in AD 232. Inferred furniture and door positions.
  const seats=[],tutorDoors=[-28,-16].map((x,n)=>({
    id:'ad232-'+n,x,z:-12.3,w:2,y:F,h:2.55
  }))
  const plans=[0,F].map((y,k)=>{
    const rooms=[],features=[],openings=[],windows=[],furniture=[]
    const room=(key,title,x,z,w,d)=>rooms.push({id:key,name:title,kind:'room',x,z,w,d,labelAt:[x+w/2,z+d/2]})
    function slab(x1,x2,z1,z2){
      slabs.push([(x1+x2)/2,y,(z1+z2)/2,x2-x1,z2-z1,false])
      box((x1+x2)/2,y-.12,(z1+z2)/2,x2-x1,.24,z2-z1,k?'#b79473':'#d1bda3')
    }
    if(k){
      slab(-W,W,back,-14);slab(-W,W,-11,wing)
      slab(-W,-6,-14,-11);slab(6,W,-14,-11)
    }else slab(-W,W,back,wing)
    slab(-A,A,wing,toe)
    if(!k)slab(-4.4,4.4,toe,toe+1)
    for(const s of [-1,1]){
      block(s*(W-.14),y,(back+wing)/2,.28,F,wing-back,stone)
      block(s*A,y,(wing+toe)/2,.26,F,toe-wing,stone)
    }
    function bays(left,right,z,count){
      const step=(right-left)/count
      for(let n=0;n<count;n++){
        const x=left+(n+.5)*step,w=step*.63
        block(x,y,z,step,1.03,.3,stone)
        block(x,y+3.6,z,step,F-3.6,.3,stone)
        for(const s of [-1,1])block(x+s*(step+w)/4,y+1.03,z,(step-w)/2,2.57,.3,stone)
        block(x,y+1.03,z,w,2.57,.08)
        panes.push([x,y+2.315,z,w,2.57,.05])
        windows.push([x,z,w,0])
        for(const q of [-.48,0,.48])box(x+q*w,y+2.315,z,.065,2.57,.13,iron)
        for(const q of [1.06,1.91,2.75,3.57])box(x,y+q,z,w,.065,.13,iron)
        box(x,y+.96,z,w+.32,.14,.52,trim)
      }
      box((left+right)/2,y+F-.18,z,right-left,.28,.5,trim)
    }
    bays(-W,W,back,28)
    bays(-W,-A,wing,10);bays(A,W,wing,10)
    if(k)bays(-A,A,toe,9)
    else{
      bays(-A,-4.4,toe,3);bays(4.4,A,toe,3)
      for(const x of [axis,-axis]){
        openings.push([x,toe,2.2,0])
        features.push({id:doors[x===axis?0:1].id,kind:'exit',name:'Verdugo',x,z:toe,outdoors:true,publicEntry:true,to:[]})
        for(const s of [-1,1])block(x+s*1.65,0,toe,1.1,3,.32,stone)
        block(x,4.1,toe,4.4,.7,.32,stone)
        for(let n=0;n<24;n++){
          const u=(n+.5)*2.2/24-1.1,h=Math.sqrt(1.21-u*u)
          box(x+u,3.55+h/2,toe,2.2/24,1.1-h,.32,stone)
        }
        for(const s of [-1,1])box(x+s*1.27,1.5,toe+.18,.34,3,.23,trim)
        for(let j=0;j<16;j++){
          const u=(j+.5)*2.2/16-1.1,h=Math.sqrt(1.21-u*u)
          panes.push([x+u,3+h/2,toe-.26,2.2/16,h,.05])
        }
        box(x,3,toe-.21,2.24,.08,.12,wood)
        arches.push(x)
      }
      for(const x of [-4.4,0,4.4]){
        box(x,2.46,toe+.29,.36,.6,.26,iron)
        box(x,2.46,toe+.43,.21,.42,.04,'#c9b68d')
      }
    }
    const titles=k?[tr('Learning Center','Centro de aprendizaje')+' · AD 232',tr('Athletics','Deportes')]:
      [tr('Human Resources','Recursos humanos'),tr('Instructional Services','Servicios académicos')+' · AD 145']
    for(const s of [-1,1]){
      const x=s*28
      room('wing'+s,titles[s<0?0:1],s<0?-W:10,back,W-10,9)
      const tutoring=k===1&&s<0
      if(tutoring){
        let start=-W
        for(const door of tutorDoors){
          const {x,z,w,h}=door,end=x-w/2
          block((start+end)/2,y,z,end-start,F,.16,stone)
          block(x,y+h,z,w,F-h,.16,stone)
          for(const side of [-1,1])box(x+side*(w/2+.05),y+h/2,z,.1,h,.24,iron)
          box(x,y+h+.06,z,w+.2,.12,.24,iron)
          openings.push([x,z,w,0])
          start=x+w/2
        }
        block((start-10)/2,y,-12.3,-10-start,F,.16,stone)
      }else for(const [l,r] of [[10,27],[29,W]])block(s*(l+r)/2,y,-12.3,r-l,F,.16,stone)
      block(s*10,y,-16.8,.18,F,9,stone)
      if(!tutoring)openings.push([x,-12.3,2,0])
      room('corridor'+s,tr('Corridor','Pasillo'),s<0?-W:10,-12.3,W-10,10.6)
      if(tutoring){
        // Keep a continuous east-west aisle between the doors and paired chairs.
        for(const u of [-42,-37,-32,-23,-19,-13]){
          const v=-17.5
          block(u,y,v,1.65,.75,.86,wood)
          box(u,y+.77,v,1.72,.05,.91,'#cdab75')
          furniture.push([u,v,1.72,.91,0])
          box(u-.36,y+.812,v,.32,.025,.25,'#f6f3df')
          box(u+.36,y+.812,v,.32,.025,.25,'#e2e5d7')
          for(const side of [-1,1]){
            const z=v+side*1.18
            seats.push({x:u,z,side})
            block(u,y,z,.6,.46,.56)
            box(u,y+.41,z,.6,.1,.56,'#486e65')
            box(u,y+.73,z+side*.25,.57,.54,.06,'#486e65')
            for(const a of [-.23,.23])for(const b of [-.21,.21])
              box(u+a,y+.18,z+b,.045,.36,.045,iron)
            furniture.push([u,z,.6,.56,0])
          }
        }
        box(-10.14,y+1.64,-17, .09,1.48,4.8,'#e2e8df')
        box(-10.24,y+.88,-17,.24,.08,4.86,iron)
        block(-45.67,y,-17,.68,1.78,5.2,wood)
        furniture.push([-45.67,-17,.68,5.2,0])
        for(let n=0;n<4;n++)box(-45.31,y+.36+n*.4,-17,.07,.065,5.2,trim)
      }else for(let n=-2;n<=2;n++){
        const u=x+n*5
        block(u,y,-17,2.4,.77,1.1,wood)
        box(u,y+.99,-17,.62,.42,.11,iron)
        block(u,y,-18.2,.58,.48,.56,'#577267')
        furniture.push([u,-17,2.4,1.1,0])
      }
      for(let n=0;n<5;n++){
        const u=s*(14+n*6)
        if(tutoring&&tutorDoors.some(d=>Math.abs(d.x-u)<3.1))continue
        box(u,y+2.22,-12.16,2.2,1.55,.09,wood)
        box(u,y+2.22,-12.1,2,1.36,.04,['#996744','#477674','#a88748'][n%3])
      }
    }
    room('hall',tr('Davitt Hall','Vestíbulo Davitt'),-10,back,20,wing-back)
    room('entry',tr('Lobby','Vestíbulo'),-A,wing,A*2,toe-wing)
    features.push({id:'ad-stair',connectionId:'ad-stair',kind:'stairs',x:k?7:-7,z:-12.5,to:[k?'F1':'F2'],name:k?'F1':'F2'})
    return {building:id,id:k?'F2':'F1',floorLabel:k?'F2':'F1',revision:2,source,estimated:true,partial:true,y,rooms,features,doors:openings,windows,furniture,footprints:[]}
  })
  for(let n=0;n<30;n++){
    const x=-5.8+.4*n,h=F*(n+1)/30
    slabs.push([x,h,-12.5,.4,3,true])
    box(x,h-.1,-12.5,.4,.2,3,wood)
    for(const z of [-14,-11]){
      box(x,h+.49,z,.052,1,.052,iron)
      block(x,h+.95,z,.4,.09,.09,wood)
    }
  }
  for(const z of [-14,-11])block(0,F,z,12,1.08,.09,iron)
  const portals=[...arches.map((x,n)=>({id:doors[n].id,x,z:toe,w:2.2,y:0,h:3})),...tutorDoors]
  const leaves=portals.flatMap(d=>[-1,1].map(s=>({
    ...d,s,u:d.x+s*d.w/4,z:d.z-(d.y ? .18:.26),width:d.w/2
  })))
  let base,origin,ground,last=0
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-base:0
  function tick(){
    if(!origin||!G.player?.pos)return
    const t=performance.now(),dt=Math.min(.08,(t-last)/1000)
    last=t
    const [x,z]=local(G.player.pos.x-origin.x,G.player.pos.z-origin.z)
    for(const l of leaves){
      const gap=Math.abs(x-l.x)<2.52&&Math.abs(z-l.z)<3.4&&Math.abs(feet()-l.y)<2
      const target=l.x+l.s*(l.width/2+(gap?l.width+(l.y===0&&l.s*l.x<0?0:.03):0))
      l.u+=Math.sign(target-l.u)*Math.min(Math.abs(target-l.u),dt*3.4)
      if(l.mesh)l.mesh.position.x=l.u
      if(l.hit){
        const [u,v]=world(l.u,l.z)
        l.hit.x=origin.x+u;l.hit.z=origin.z+v
      }
    }
  }
  function floor(x,z,y){
    if(x>=-6&&x<6&&z>-14&&z< -11){
      const tread=F*(Math.floor((x+6)/.4)+1)/30
      return y<.5&&tread>2.25?0:tread
    }
    return y>F/2?F:0
  }
  // West approach, in the same frame as the Davitt arches. Respect the
  // loaded grade, including a new survey on a subsequent mount.
  let approach=[]
  const centreRails=[]
  function westApproach(draw,add,k){
    approach=[]
    const grade=(x,z)=>ground(...world(x,z))-base
    function piece(x,z,w,d,h,t,color){
      const [u,v]=world(x,z)
      draw(u,base+h-t/2,v,w,t,d,-angle,color)
    }
    function tread(x,z,w,d,h,color,depth=.17){
      piece(x,z,w,d,h,depth,color)
      add(x,h-.12,z,w,.12,d,'floor',{stair:true})
      approach.push({x,z,w,d,h})
    }
    // Brick headers and pale inset panels on the existing level pad.
    for(const z of [2.15,2.84]){
      piece(0,z,8.76,.14,.006,.013,'#924633')
      for(let n=-18;n<=18;n++)piece(n*.23,z,.012,.138,.009,.01,'#dcb693')
    }
    for(const x of [-4.32,-.08,.08,4.32])piece(x,2.495,.12,.55,.006,.013,'#a4553c')
    // The photograph shows three brick risers across both portals.
    // Keep the existing one-metre level pad and stop before the spawn.
    let previous=0
    for(let n=0;n<3;n++){
      const z=3.24+n*.48
      const gradeTop=Math.max(...[-4.4,0,4.4].map(x=>grade(x,z-.24)))
      const h=Math.max(gradeTop+.014,previous-.14,Math.min(0,grade(0,4.44)+.025)*(n+1)/3)
      if(!Number.isFinite(h)||h>previous+.025)break
      tread(0,z,8.8,.48,h,['#a85941','#994632','#ab523b'][n])
      piece(0,z+.216,8.8,.045,h+.004,.016,'#daab86')
      for(let j=-14;j<=14;j++)piece(j*.30+(n%2)*.15,z,.009,.42,h+.003,.009,'#ce9978')
      previous=h
    }
    // The southern walk crosses Circle Drive at grade. Do not bridge
    // the carriageway. Beyond the crossing the lawn falls to Verdugo.
    // Read all elevations before emitting a run. On incompatible terrain
    // leave the native path entirely intact instead of a partial staircase.
    function walk(x,w,bands,retained){
      const flight=[]
      let last
      for(const [start,end,count] of bands){
        const d=(end-start)/count
        for(let n=0;n<count;n++){
          const a=start+n*d,z=a+d/2
          // Check the leading edge and centre as well as the trailing corners.
          const samples=[a,z,a+d].flatMap(v=>[grade(x-w/2,v),grade(x,v),grade(x+w/2,v)])
          const h=Math.max(...samples)+.024
          if(!Number.isFinite(h)||last!=null&&Math.abs(h-last)>.145)return
          if(h-Math.min(...samples)>.21)return
          flight.push({z,d,h,n,count})
          last=h
        }
      }
      // Verdugo stair divider. Join post centres with a pitched handrail,
      // leaving all of each landing available for a change of side.
      if(retained){
        const finish='#457568'
        for(const q of flight){
          if(q.d>=.6)continue
          if(q.n===0||q.n===q.count-1)
            piece(x,q.z,.056,.056,q.h+.92,.94,finish)
          const start=q.n===0?q.z:q.z-q.d/2
          const end=q.n===q.count-1?q.z:q.z+q.d/2
          centreRails.push([x,start,end,q.h])
          add(x,q.h,(start+end)/2,.064,1,end-start)
        }
        function rim(q){
          return [[-.032,0],[.032,0],[.032,.064],[-.032,.064]].map(([dx,dy])=>{
            const [u,v]=world(x+dx,q.z)
            return [u,base+q.h+.89+dy,v]
          })
        }
        function quad(a,b,c,d){
          k.tri(a,b,c,finish);k.tri(a,c,d,finish)
        }
        for(let i=0;i<flight.length;i++){
          const q=flight[i]
          if(q.d>=.6||!q.n)continue
          const a=rim(flight[i-1]),b=rim(q)
          if(q.n===1)quad(a[3],a[2],a[1],a[0])
          if(q.n===q.count-1)quad(...b)
          for(let j=0;j<4;j++){
            const l=(j+1)%4
            quad(a[j],a[l],b[l],b[j])
          }
        }
      }
      for(const {z,d,h,n,count} of flight){
        const step=d<.6
        tread(x,z,w,d,h,step?'#bfae97':n%2?'#d8c7ad':'#d5c3a8',.23)
        piece(x,z+d/2-.023,w,.045,h+.003,.012,step?'#eadaba':'#ad9e88')
        if(!retained){
          for(const side of [-1,1]){
            piece(x+side*(w/2-.16),z,.27,d,h+.004,.013,'#ae634c')
            piece(x+side*(w/2-.34),z,.043,d,h+.003,.012,'#efdbb9')
          }
          continue
        }
        for(const side of [-1,1]){
          const u=x+side*(w/2+.11)
          const foot=Math.min(grade(u,z-d/2),grade(u,z+d/2),h)-.08
          const crest=h+.18
          piece(u,z,.22,d,crest,crest-foot,'#ad9677')
          piece(u,z,.26,d,crest+.045,.045,'#ebd9ba')
          add(u,foot,z,.24,crest+.045-foot,d)
          if(!step)continue
          const post=u-side*.09
          if(n===0||n===count-1||n%3===0)
            piece(post,z,.055,.055,h+.92,.72,'#374e47')
          piece(post,z,.065,d,h+.95,.065,'#374e47')
          add(post,h+.225,z,.07,.725,d)
        }
      }
    }
    walk(0,6.1,[[4.44,10.44,6],[10.44,15.84,6]],false)
    // Palm walk follows the cross axis in the aerial, on the building
    // side of the trunks. Each run starts flush against the centre path.
    // Use existing tread heights at the tie-in and taper to native grade.
    for(const side of [-1,1]){
      const lane=approach.filter(q=>q.w===6.1&&q.z>8.44&&q.z<10.44)
      if(lane.length!==2)continue
      const count=side<0?12:11
      const panels=[]
      for(let n=0;n<count;n++){
        const x=side*(3.05+n+.5)
        for(const q of lane){
          const samples=[-.49,0,.49].flatMap(dx=>[-.49,.49].map(dz=>grade(x+dx,q.z+dz)))
          const h=Math.max(...samples)+.022
          if(!Number.isFinite(h)||h-Math.min(...samples)>.18||
             Math.abs(h-(n?panels[panels.length-2].h:q.h))>.12)break
          panels.push({x,z:q.z,h})
        }
        if(panels.length!==2*(n+1))break
      }
      if(panels.length!==2*count)continue
      for(const {x,z,h} of panels){
        tread(x,z,1,1,h,'#d8c8ad',.2)
        piece(x,z+.483,.998,.032,h+.003,.01,'#b29e81')
        piece(x+side*.482,z,.033,1,h+.004,.012,'#b29e81')
        if(z<9)piece(x,z-.392,.998,.2,h+.006,.012,'#a75a43')
      }
    }
    walk(-.55,4.5,[[31,33.4,5],[33.4,38.2,4],[38.2,40.6,5],
      [40.6,47.8,6],[47.8,50.2,5],[50.2,53.8,3],[53.8,56.2,5]],true)
  }
  // Davitt to the bridge. Cross sections in the entrance frame follow
  // the return between the palm walk and the science center planting bed.
  let returnFaces=[],southFaces=[],returnEdges=[]
  function heightOnReturn(x,z){
    if(z<3||z>33||x< -41||x>61||(x> -15&&x<14))return
    const faces=x>0?southFaces:returnFaces
    for(const [a,b,c,det] of faces){
      const u=((x-a[0])*(c[1]-a[1])-(z-a[1])*(c[0]-a[0]))/det
      const v=((b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]))/det
      if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)return a[2]+u*(b[2]-a[2])+v*(c[2]-a[2])
    }
  }
  function bridgeReturn(k,south=false){
    const tie=approach.filter(p=>p.w===1&&Math.abs(p.x-(south?13.55:-14.55))<.001)
    if(tie.length!==2)return
    // South arm bends around the end palm, inside the parking hedge.
    // The cross section runs in the opposite direction at this seam.
    const points=south?[
      [14.05,9.44,1],[15.65,9.44,.99],[16.86,10.02,.98],
      [17.8,11.36,1],[18.65,13.13,1.04],[19.76,14.52,1.03],
      [21.38,15.58,1.02],[23.2,16.46,1.03],
      [24.51,17.66,1.04],[25.56,19.1,1.04],
      // Flare on the campus side of the parking cut. Leave the diagonal
      // access stripes and the carriageway to the street renderer.
      [26.8,20.42,1.24],[28.18,21.17,1.44],[29.52,21.49,1.57],
      [30.91,21.56,1.55],[32.24,21.31,1.31],[33.65,20.91,1.19],
      // Follow the pale diagonal across the triangular lawn. Stop at the
      // edge of the lane, with the last section meeting native ground.
      [35.4,20.41,1.14],[37.34,19.82,1.14],[39.31,19.24,1.14],
      [41.27,18.66,1.14],[43.21,18.06,1.14],[45.14,17.48,1.14],
      [47.09,16.9,1.14],[49.03,16.31,1.14],[50.98,15.73,1.14],
      [52.92,15.15,1.14],[54.85,14.56,1.14],[56.78,13.98,1.14],
      [58.6,13.43,1.14]
    ]:[[-15.05,9.44,1],[-16.4,9.44,1.1],[-17.8,9.8,1.24],
      [-19.4,10.8,1.32],[-21.3,11.98,1.39],[-23.1,12.2,1.44],
      [-24.8,11.44,1.45],[-26.2,9.8,1.45],[-27.7,7.7,1.46],
      [-29.2,6.54,1.48],[-31,6.13,1.52],[-32.7,6.41,1.59],
      [-34.2,7.13,1.65],[-35.37,8.45,1.71],[-35.6,10,1.8],
      [-34.98,11.84,1.96],[-33.76,13.74,2.04],[-32.6,15.8,2.08],
      [-31.7,17.85,2.12],[-30.66,19.95,2.18],[-29.56,21.5,2.21]]
    const pad=(x,z)=>k.ground(...world(x,z))
    const vertex=([x,z,h])=>{const [X,Z]=world(x,z);return [X,h,Z]}
    const sections=points.map(([x,z,w],i)=>{
      const [a,b]=points[Math.max(0,i-1)],[c,d]=points[Math.min(i+1,points.length-1)]
      const length=Math.hypot(c-a,d-b),nx=(b-d)/length,nz=(c-a)/length
      return [-w,-w+.16,-.018,.018,w-.16,w].map(q=>{
        const u=x+nx*q,v=z+nz*q
        const h=i?pad(u,v)+(south&&i===points.length-1 ? .008:.037):base+(tie[0].h+tie[1].h)/2+(south?-q:q)*(tie[0].h-tie[1].h)/2
        return [u,v,h]
      })
    })
    // Painted no-parking fan at the landward end of the overpass.
    // Interpolate its two unequal sides separately. Stop at the deck seam.
    const fan=sections.length-1
    const edgeA=sections[fan][0],edgeB=sections[fan][5]
    const rowAt=f=>{
      const left=[edgeA[0]+(-20.38-edgeA[0])*f,edgeA[1]+(27.95-edgeA[1])*f]
      const right=[edgeB[0]+(-24.96-edgeB[0])*f,edgeB[1]+(29.35-edgeB[1])*f]
      return [0,.04,.49,.51,.96,1].map(t=>{
        const x=left[0]+t*(right[0]-left[0]),z=left[1]+t*(right[1]-left[1])
        return [x,z,pad(x,z)+.037*(1-f)+.012*f]
      })
    }
    const stripes=new Set()
    if(!south)for(let n=0;n<7;n++){
      sections.push(rowAt((n+.4)/7))
      stripes.add(sections.length)
      sections.push(rowAt((n+.51)/7))
    }
    if(!south)sections.push(rowAt(1))
    // Only lay pavers on a gentle, continuous sampled grade.
    for(const [i,row] of sections.entries())for(const [j,p] of row.entries()){
      if(!Number.isFinite(p[2]))return
      if(i){
        const q=sections[i-1][j]
        if(Math.abs(p[2]-q[2])>.16+.17*Math.hypot(p[0]-q[0],p[1]-q[1]))return
      }
    }
    function face(a,b,c,color){
      const det=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
      if(Math.abs(det)<1e-7)return
      if(det>0){face(a,c,b,color);return}
      const faces=south?southFaces:returnFaces
      faces.push([a,b,c,det])
      k.tri(vertex(a),vertex(b),vertex(c),color)
    }
    for(let i=1;i<sections.length;i++){
      const L=sections[i-1],R=sections[i]
      for(let j=0;j<5;j++){
        const color=south&&i>=10&&i<=15?
          (j===4?'#ae5c4b':i===12||i===14?'#dbbca1':'#e6c9ac'):
          south&&i>15?(j===2?'#b3aa99':i%2?'#d7cbb5':'#e0d2bb'):i>fan?(stripes.has(i)||j===0||j===4?'#f4d386':'#caa688'):
          j===0||j===4?'#ad7254':j===2?'#a79980':(i+j)%2?'#e2c9ac':'#dfc3a1'
        face(L[j],R[j],R[j+1],color)
        face(L[j],R[j+1],L[j+1],color)
      }
    }
    // One surveyed ribbon for walking and climbing. Absolute bounding
    // boxes stay small; the footprint predicate rejects the planted island.
    const {x:ox0,y:oy0,z:oz0}=k.offset
    function support(X,Z){
      const [x,z]=local(X-ox0,Z-oz0)
      return heightOnReturn(x,z)
    }
    for(let i=1;i<sections.length;i++){
      const pair=sections[i-1].concat(sections[i]).map(vertex)
      const bounds=j=>[Math.min(...pair.map(p=>p[j])),Math.max(...pair.map(p=>p[j]))]
      const [l,r]=bounds(0),[lo,hi]=bounds(1),[a,b]=bounds(2)
      k.store.add(k.solid(ox0+(l+r)/2,oz0+(a+b)/2,(r-l)/2+.01,(b-a)/2+.01,0,
        oy0+lo-.09,oy0+hi,'floor',{noGrip:true,fixedDeck:true,
          footprint:(X,Z)=>support(X,Z)!=null,
          sampleTop:(X,Z)=>oy0+(support(X,Z)??lo)}))
    }
    if(south)return
    // Curved cream coping over the inner retaining edge. Stop before
    // the plaza fork and leave both ends free for a full-width turn.
    for(let i=3;i<=10;i++){
      const [a,b,h]=sections[i-1][0],[c,d,t]=sections[i][0]
      const length=Math.hypot(c-a,d-b),yaw=-angle-Math.atan2(d-b,c-a)
      const x=(a+c)/2+.13*(d-b)/length,z=(b+d)/2-.13*(c-a)/length
      const [X,Z]=world(x,z),low=Math.min(h,t,pad(x,z))-.12
      const high=(h+t)/2+.48
      k.box(X,(low+high)/2,Z,length+.05,high-low,.26,yaw,'#ab8868')
      k.box(X,high+.045,Z,length+.08,.09,.39,yaw,'#e9dbbf')
      k.box(X,high-.095,Z,length+.05,.055,.29,yaw,'#78543e')
      k.store.add(k.solid(ox0+X,oz0+Z,length/2+.04,.195,yaw,
        oy0+low,oy0+high+.09,'smooth',{noGrip:true}))
      returnEdges.push([x,z,(c-a)/length,(d-b)/length,length/2+.04])
    }
  }
  const prior=data.mask.paving
  data.mask.paving=(X,Z)=>inside(...local(X,Z))||heightOnReturn(...local(X,Z))!=null||!!prior?.(X,Z)
  const art={id,entryId:doors[0].id,door:doors[0],approach:5,pitch:-.1,streetEdges:new Set(b.rim[0].keys()),
    components:[...leaves.filter(l=>!l.y).flatMap(l=>[
      {id:l.id+'-'+(l.s<0?'left':'right')+'-lights',glass:true,lightSource:false},
      {id:l.id+'-'+(l.s<0?'left':'right')+'-rails',glass:false,lightSource:false}
    ]),...doors.flatMap(d=>[
      {id:d.id+'-pendant-frame',glass:false,lightSource:false},
      {id:d.id+'-pendant-diffuser',glass:null,lightSource:null},
      {id:d.id+'-ceramics',glass:false,lightSource:false}
    ]),{id:id+'-verdugo-rail',glass:false,lightSource:false},{id:id+'-south-tiles',glass:false,lightSource:false},{id:id+'-windows',glass:true,lightSource:false},{id:id+'-stucco',glass:false,lightSource:false},{id:id+'-sconces',glass:false,lightSource:null}],
    wall(){},splitContact:()=>true,tickEntry:tick,
    roof(host,cap,{tri}){const top=(base??host.base)+H
      const ridge=(back+wing)/2,half=(wing-back)/2
      const point=(x,z,h=0)=>{const [u,v]=world(x,z);return [u,top+h,v]}
      const L=point(-W,back),R=point(W,back),P=point(W,wing),Q=point(-W,wing)
      const l=point(-W+half,ridge,2.8),r=point(W-half,ridge,2.8)
      const surface=(a,b,c)=>tri(a,b,c,tile,true)
      surface(L,l,r);surface(L,r,R);surface(R,r,P);surface(P,r,l);surface(P,l,Q);surface(Q,l,L)
      const a=point(-A,wing),d=point(A,wing),u=point(-A,toe),v=point(A,toe)
      const m=point(-A,wing,1.06),n=point(A,wing,1.06)
      surface(m,u,v);surface(m,v,n);surface(a,u,m);surface(d,n,v)
      surface(a,m,n);surface(a,n,d)
      return {ownsDeck:true,clipped:true,height:(X,Z)=>{
        const [x,z]=local(X,Z)
        if(z>wing&&Math.abs(x)<A)return top+1.06*(toe-z)/(toe-wing)
        return top+2.8*Math.max(0,Math.min(W-Math.abs(x),z-back,wing-z))/half
      },contactBounds:{underside:top-.2,top:top+2.8}}
    },
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      if(z>=31&&z<=56.2&&Math.abs(x+.55)<.24){
        const y=feet()
        for(const [u,start,end,h] of centreRails)
          if(Math.abs(x-u)<.2&&z>=start-.16&&z<=end+.16&&y<h+1&&y+1.72>h)return true
      }
      if(x< -15&&z>3&&z<31&&feet()<1){
        for(const [a,b,u,v,r] of returnEdges)
          if(Math.abs((x-a)*u+(z-b)*v)<=r&&Math.abs((z-b)*u-(x-a)*v)<=.195)return true
      }
      if(Math.abs(x)>W+1||z>toe+1||z<back-1)return false
      tick()
      const y=feet()
      return hits.some(([u,l,v,w,h,d])=>y<l+h-.055&&y+1.72>l&&Math.abs(x-u)<w/2&&Math.abs(z-v)<d/2)||
        leaves.some(l=>y<l.y+l.h&&y+1.72>l.y&&Math.abs(z-l.z)<.07&&Math.abs(l.u-x)<l.width/2)
    },
    walkAt(X,Z){
      if(base==null||feet()>H-.3)return
      const [x,z]=local(X,Z)
      if(inside(x,z))return base+floor(x,z,feet())
      const elevation=heightOnReturn(x,z)
      if(elevation!=null)return elevation
      if(z>=3&&z<57&&(Math.abs(x)<4.5||z>=8.44&&z<=10.44&&Math.abs(x)<15.1)){
        for(const q of approach)if(Math.abs(x-q.x)<=q.w/2+1e-6&&Math.abs(z-q.z)<=q.d/2+1e-6)return base+q.h
        if(z>=4.44&&approach.length)return
      }
      if(z>toe&&z<toe+3&&Math.abs(x)<4.4)return base+(ground(X,Z)-base)*Math.max(0,z-toe-1)/2
    },
    mapAt(X,Z,Y){
      if(base==null)return
      const [x,z]=local(X,Z),y=Y+ground(dx,dz)-base
      if(!inside(x,z)||y<-.7||y>=H)return
      const p=plans[+(floor(x,z,y)>F/2)]
      const room=p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)?.name??name
      const obstacles=hits.filter(q=>q[1]<p.y+1.7&&q[1]+q[4]>p.y+.05)
      for(const l of leaves)if(l.y===p.y)obstacles.push([l.u,l.y,l.z,l.width,l.h,.12])
      return {building:id,name,plans,id:p.id,room,x,z,planAngle:angle,outline:true,obstacles}
    },
    interior(host,k){
      ground=k.ground;origin=k.offset;base=ground(dx,dz)+.045
      approach=[]
      centreRails.length=0
      returnFaces=[];southFaces=[];returnEdges=[]
      if(!origin||!k.store)return
      function add(x,y,z,w,h,d,kind='smooth',extra={}){
        const [u,v]=world(x,z),lo=origin.y+base+y
        return k.store.add(k.solid(origin.x+u,origin.z+v,w/2,d/2,-angle,lo,lo+h,kind,{noGrip:true,...extra}))
      }
      westApproach(k.box,add,k)
      bridgeReturn(k)
      bridgeReturn(k,true)
      for(const [x,y,z,w,d,stair] of slabs)add(x,y-.2,z,w,.2,d,'floor',{stair})
      for(const hit of hits)add(...hit)
      for(const l of leaves)l.hit=add(l.u,l.y,l.z,l.width,l.h,.12,'smooth',{sweepRadius:2})
    },
    drawElevation(host,{i,box:draw,T,parent}){
      if(i!==edge)return true
      const y=base??host.base
      for(const door of doors)host.doors.push({...door,y})
      for(const [x,h,z,w,t,d,color] of parts){
        const [u,v]=world(x,z)
        draw(u,y+h,v,w,t,d,-angle,color)
      }
      const root=new T.Group()
      root.position.set(ox,y,oz);root.rotation.y=-angle;parent.add(root)
      const resources=[]
      function keep(obj){resources.push(obj);return obj}
      const geo=keep(new T.BoxGeometry()),mat=color=>keep(new T.MeshStandardMaterial({color}))
      const glass=keep(new T.MeshStandardMaterial({color:0x45686d,transparent:true,opacity:.48,depthWrite:false}))
      const windows=new T.InstancedMesh(geo,glass,panes.length)
      panes.forEach(([x,h,z,w,t,d],n)=>windows.setMatrixAt(n,new T.Matrix4().makeScale(w,t,d).setPosition(x,h,z)))
      root.add(windows)
      const arch=keep(new T.TorusGeometry(1.26,.16,8,32,Math.PI)),ivory=mat(trim),oak=mat(wood)
      for(const x of arches){
        const m=new T.Mesh(arch,ivory);m.position.set(x,3,toe+.18);root.add(m)
      }
      // Davitt portal: paired cable mouldings, incised bands and capitals.
      const brass=mat('#aa803e'),shadow=mat('#bfa888')
      const casts=[]
      function relief(g,m,points,owner=root){
        const batch=new T.InstancedMesh(g,m,points.length)
        const q=new T.Object3D()
        points.forEach(([x,h,z,w,t,d,r=0],i)=>{
          q.position.set(x,h,z);q.rotation.z=r;q.scale.set(w,t,d);q.updateMatrix()
          batch.setMatrixAt(i,q.matrix)
        })
        owner.add(batch);casts.push(batch)
      }
      // Davitt: a hanging lantern above each paired door, and the
      // patterned tile lintel behind it. Both clear the sliding leaf plane.
      const blackened=mat('#342b24'),cages=[],shades=[],tilesBlue=[],tilesGold=[],bands=[]
      for(const x of arches){
        const z=toe+.035
        cages.push([x,3.98,z,.028,.31,.028],[x,3.83,z,.13,.068,.13],
          [x,3.77,z,.31,.046,.31],[x,3.35,z,.31,.05,.31],
          [x,3.3,z,.115,.061,.115])
        for(const a of [-1,1])for(const b of [-1,1])
          cages.push([x+a*.134,3.56,z+b*.134,.022,.4,.022])
        shades.push([x,3.56,z,.246,.39,.246])
        bands.push([x,3.134,toe-.159,2.16,.222,.048])
        for(let j=0;j<12;j++){
          const u=x+(j-5.5)*.178
          tilesBlue.push([u,3.134,toe-.127,.163,.164,.018])
          tilesGold.push([u,3.134,toe-.111,.084,.084,.016,Math.PI/4])
          tilesBlue.push([u,3.134,toe-.098,.039,.039,.012])
        }
      }
      relief(geo,blackened,cages)
      relief(geo,mat('#e4d2ad'),shades)
      relief(geo,ivory,bands)
      relief(geo,mat('#244b64'),tilesBlue)
      relief(geo,brass,tilesGold)
      const rope=[],flutes=[],caps=[],studs=[]
      for(const x of arches){
        for(const [r,size] of [[1.125,.022],[1.395,.036],[1.49,.028]]){
          const ring=new T.Mesh(keep(new T.TorusGeometry(r,size,6,48,Math.PI)),ivory)
          ring.position.set(x,3,toe+.27);root.add(ring)
          for(const side of [-1,1])flutes.push([x+side*r,1.55,toe+.285,size*2,2.9,size*2])
        }
        for(let i=0;i<44;i++){
          const t=Math.PI*(i+.5)/44
          rope.push([x+1.26*Math.cos(t),3+1.26*Math.sin(t),toe+.334,.19,.016,.025,t+.46])
        }
        for(const side of [-1,1]){
          const u=x+side*1.27
          for(let j=0;j<24;j++)rope.push([u,.34+j*.1,toe+.31,.18,.014,.025,.48*side])
          caps.push([u,.14,toe+.18,.39,.28,.33],[u,2.93,toe+.19,.41,.12,.36],[u,2.78,toe+.18,.37,.15,.32])
        }
      }
      for(const x of [-4.4,0,4.4])for(let i=0;i<8;i++){
        const a=i*Math.PI/4
        studs.push([x+.31*Math.cos(a),2.46+.31*Math.sin(a),toe+.195,.045,.26,.065,a])
      }
      relief(geo,shadow,rope);relief(geo,ivory,flutes.concat(caps));relief(geo,brass,studs)
      // Wings on either side of the projecting bay. Keep all window
      // lights on the original planes and the spandrels outside the glass.
      const cornice=[],brackets=[],ribs=[],muntins=[],capsRed=[]
      for(const side of [-1,1]){
        const span=W-A,mid=side*(A+span/2),step=span/10
        cornice.push([mid,H-.16,wing+.25,span,.19,.53],
          [mid,H-.35,wing+.19,span,.12,.37],
          [mid,F-.06,wing+.2,span,.11,.32],
          [mid,.36,wing+.16,span,.48,.18])
        for(let i=0;i<10;i++){
          const x=side*(A+(i+.5)*step),w=step*.63
          for(const level of [0,F]){
            for(const q of [-.24,.24])muntins.push([x+q*w,level+2.315,wing+.048,.031,2.5,.037])
            for(const q of [-1,1])ribs.push([x+q*(w/2+.06),level+2.315,wing+.17,.105,2.58,.095])
            ribs.push([x,level+3.66,wing+.17,w+.22,.12,.12])
          }
          const u=x-side*step/2
          brackets.push([u,H-.55,wing+.2,.32,.32,.26],
            [u,H-.75,wing+.17,.2,.11,.17],
            [u,F-.28,wing+.24,.37,.19,.24])
        }
        for(let i=0;i<98;i++){
          const x=side*(A+(i+.5)*span/98)
          capsRed.push([x,H-.015,wing+.17,.26,.14,.56])
        }
      }
      // Match the projecting second-storey pier rhythm above the inscription.
      for(let i=-4;i<=4;i++){
        const x=i*2*A/9
        ribs.push([x,F+3.68,toe+.17,2.3,.16,.15])
        for(const q of [-1,1]){
          const u=x+q*1.14
          ribs.push([u,F+2.315,toe+.18,.19,2.55,.16])
          brackets.push([u,F+.91,toe+.24,.28,.16,.26],[u,F+.76,toe+.21,.21,.14,.18])
        }
      }
      relief(geo,ivory,cornice.concat(ribs));relief(geo,shadow,brackets)
      relief(geo,mat(iron),muntins)
      relief(keep(new T.CylinderGeometry(.5,.5,1,8).rotateX(Math.PI/2)),mat('#a54f38'),capsRed)
      // Continue the existing south eave tiles up to the two hip lines.
      // Clip all three pitches on the same planes as roof(), in local metres.
      {
        const half=(wing-back)/2,ridge=wing-half,runs=[]
        function course(x,z,u,v,r=.055){
          const point=(a,b)=>new T.Vector3(a,H+2.8*Math.min(W-a,wing-b,b-back)/half,b)
          const start=point(x,z),end=point(u,v),dir=end.clone().sub(start)
          const scale=new T.Vector3(r,dir.length(),r)
          const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
          runs.push(new T.Matrix4().compose(start.lerp(end,.5),q,scale))
        }
        for(let i=0;i<98;i++){
          const x=A+(i+.5)*(W-A)/98,d=Math.min(W-x,half)
          if(d>.16)course(x,wing-.11,x,wing-d)
          course(x,back,x,back+d)
        }
        for(let i=0;i<60;i++){
          const z=back+(i+.5)*(wing-back)/60
          course(W,z,W-Math.min(wing-z,z-back),z)
        }
        for(const z of [wing,back])course(W,z,W-half,ridge,.104)
        course(A,ridge,W-half,ridge,.104)
        const rolls=new T.InstancedMesh(keep(new T.CylinderGeometry(1,1,1,8)),mat('#b95e42'),runs.length)
        runs.forEach((m,i)=>rolls.setMatrixAt(i,m))
        root.add(rolls);casts.push(rolls)
      }
      for(const l of leaves){
        // The Davitt doors have a diamond lower panel and nine lights.
        // All inserts share the same sliding transform and existing contact.
        let m
        if(l.y){
          m=new T.Mesh(geo,oak)
          m.scale.set(l.width,l.h,.12);m.position.set(l.u,l.y+l.h/2,l.z)
        }else{
          m=new T.Group();m.position.set(l.u,0,l.z)
          const half=l.width/2,clear=l.width-.24
          const timber=[[0,.665,0,l.width,1.33,.12],[0,2.875,0,l.width,.25,.12]]
          for(const side of [-1,1]){
            timber.push([side*(half-.06),2.04,0,.12,1.42,.12],
              [side*clear/6,2.04,0,.045,1.42,.10])
            for(const sign of [-1,1]){
              timber.push([sign*.205,.665+side*.205,.065,.575,.047,.033,-side*sign*Math.PI/4])
            }
          }
          const lights=[]
          for(let j=0;j<3;j++){
            if(j)timber.push([0,1.33+j*1.42/3,0,clear,.044,.1])
            for(let i=-1;i<=1;i++)lights.push([i*clear/3,1.33+(j+.5)*1.42/3,0,clear/3,1.42/3,.038])
          }
          relief(geo,oak,timber,m)
          relief(geo,glass,lights,m)
          const grip=-l.s*(half-.092)
          relief(geo,brass,[[grip,1.17,.089,.031,.31,.044],
            [grip,1.035,.071,.056,.045,.035],[grip,1.305,.071,.056,.045,.035]],m)
        }
        root.add(m);l.mesh=m
      }
      const sign=document.createElement('canvas')
      sign.width=1024;sign.height=96
      const ctx=sign.getContext('2d')
      ctx.textAlign='center';ctx.font='bold 55px sans-serif'
      ctx.fillStyle='#744819';ctx.fillText('GLENDALE COMMUNITY COLLEGE',512,69,1000)
      const map=keep(new T.CanvasTexture(sign))
      map.colorSpace=T.SRGBColorSpace
      const inscription=new T.Mesh(keep(new T.PlaneGeometry(7.2,.675)),keep(new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})))
      inscription.position.set(0,4.91,toe+.33);root.add(inscription)
      const legend=document.createElement('canvas')
      legend.width=512;legend.height=192
      const ink=legend.getContext('2d')
      ink.textAlign='center';ink.fillStyle='#78542d';ink.font='bold 57px sans-serif'
      ink.fillText('JOHN A. DAVITT',256,74,502)
      ink.fillText('ADMINISTRATION',256,149,502)
      const lettering=keep(new T.CanvasTexture(legend))
      lettering.colorSpace=T.SRGBColorSpace
      const title=new T.Mesh(keep(new T.PlaneGeometry(1.59,.596)),keep(new T.MeshBasicMaterial({map:lettering,transparent:true,depthWrite:false})))
      title.position.set(0,3.81,toe+.19);root.add(title)
      const plaque=document.createElement('canvas')
      plaque.width=512;plaque.height=128
      const pen=plaque.getContext('2d')
      pen.fillStyle=iron;pen.fillRect(0,0,512,128)
      pen.fillStyle=trim;pen.font='bold 90px sans-serif';pen.textAlign='center'
      pen.fillText('AD 232',256,96)
      const texture=keep(new T.CanvasTexture(plaque))
      texture.colorSpace=T.SRGBColorSpace
      const panel=keep(new T.PlaneGeometry(1.64,.41))
      const face=keep(new T.MeshBasicMaterial({map:texture}))
      for(const door of tutorDoors){
        const marker=new T.Mesh(panel,face)
        marker.position.set(door.x,door.y+door.h+.45,door.z+.1)
        root.add(marker)
      }
      if(origin)for(const seat of seats){
        const [X,Z]=world(seat.x,seat.z)
        const matrix=new T.Matrix4().makeRotationY(-angle+(seat.side>0?Math.PI:0))
        matrix.scale(new T.Vector3(.6/2.78,.46/.52,1)).setPosition(X,y+F,Z)
        addBench(parent,matrix,origin,{get inside(){
          const p=G.player?.pos
          if(!p||Math.abs(feet()-F)>.5)return false
          const [u,v]=local(p.x-origin.x,p.z-origin.z)
          // Side access only. The native indoor Stand action restores this point.
          return Math.abs(u-seat.x)<1.35&&Math.abs(v-seat.z)<.65
        }})
      }
      const release=ground&&bindVisitSlab(ground,parent,[ox,oz,C,-S],[[-W,W,-wing,-back],[-A,A,-toe,-wing]])
      parent.addEventListener('removed',function retire(){
        parent.removeEventListener('removed',retire);release?.()
        windows.dispose()
        for(const mesh of casts)mesh.dispose()
        for(const q of resources)q.dispose()
        for(const l of leaves)if(l.mesh?.parent===root)l.mesh=null
      })
      return true
    }}
  Object.assign(b,handmade,{name,anchor:doors[0],campusArt:art,shape:'flat',height:H,levels:2,
    pitched:false,unknown:false,colour:stone,tile})
}
