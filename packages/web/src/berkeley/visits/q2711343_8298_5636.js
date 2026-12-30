// Théâtre du Vieux-Colombier, Paris. OSM 63382022, entrance 805759738.
// Comédie-Française, Plans de salles et tarifs 2026–27, left diagram.
// Mirco, Les trois salles. Commons: Théâtre du Vieux-Colombier, 21 rue
// du Vieux-Colombier, Paris 6e (2018), P1130332. Acceslibre 29 Jan 2025.
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='Q2711343',name='Théâtre du Vieux-Colombier'
const yaw=Math.atan2(.448,-.894),c=Math.cos(yaw),s=Math.sin(yaw)
const stone='#ddc8a8',cream='#f5e7cd',sand='#b9a183',iron='#252329',gold='#deb65f'
const red='#a01e32',velvet='#6e1427',oak='#ac643b',umber='#693922',sides=[-1,1]
const portals=[5.66,8.18],opening=1.88
const lightPoints=[[3.16,2.97,.32],[5.66,2.97,.32],[8.18,2.97,.32],
  ...[-5,-1,3,7].flatMap(x=>[-5.4,-12.9].map(z=>[x,5.05,z]))]
const letters='ABCDEFGHIJKLMNPQRSTVW'
const rows=Array.from(letters,(letter,n)=>({
  letter,x:7.62-n*.77,count:[14,14,14,14,14,14,14,14,14,14,14,13,13,13,10,11,10,9,9,7,9][n],
  height:n<=14?.025*n:.35+.148*(n-14)
}))
const rowAt=x=>rows[Math.min(20,Math.max(0,Math.round((7.62-x)/.77)))]
// Carry the foyer across the full P opening before stepping to Q.
const landingY=rows[14].height,landingEnd=-4.9
const onLanding=x=>Math.abs(x-rows[14].x)<1.155
const foyerHeight=x=>Math.min(.35,Math.max(0,(2.7-x)*.35/4.93))
const surface=(x,z)=>z> -3.8?foyerHeight(x):
  z>landingEnd&&onLanding(x)?landingY:rowAt(x).height

export function apply(data,frame,key,i,j){
  if(i!==8298||j!==5636)return
  const [ox,oz]=frame.position(48.8517768,2.3303001)
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const near=(p,x,z)=>Math.hypot(p[0]-x,p[1]-z)<.82
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt||b.authored||b.protected||b.model||b.part||b.lift||b.profile||b.residence||b.tiered)continue
    if(b.rim?.length!==1||b.size<427||b.size>485)continue
    const ring=b.rim[0].map(p=>local(...p))
    if(![[-8.1,0],[11.2,0],[4.69,-14.8],[-4.66,-14.92],[-13.08,-23.9],[12.86,-25.49]]
      .every(([x,z])=>ring.some(p=>near(p,x,z))))continue
    const edge=ring.findIndex((p,n)=>near(p,11.2,0)&&near(ring[(n+1)%ring.length],-8.1,0))
    if(edge<0)return
    const art=theatre(world,local,edge)
    Object.assign(b,handmade,{name,campusArt:art,anchor:art.door,colour:stone,tile:'#565a65',
      shape:'flat',height:26,levels:7,unknown:false,pitched:false})
    return
  }
}

function theatre(world,local,edge){
  const doors=portals.map((u,n)=>{
    const [x,z]=world(u,0)
    return {x,z,normal:yaw,primary:n===0,length:opening-.14}
  })
  const door=doors[0]
  // map-ref: q2711343-paris-f1. One shared public floor. The operator's
  // plan documents seat counts and P bays, not the hall's absolute bearing,
  // aisle slope, WC position or circulation. Keep upper homes out of F1.
  const seats=[],parts=[],barriers=[]
  const piece=(x,y,z,w,h,d,color)=>parts.push([x,y,z,w,h,d,color])
  function wall(x,z,w,d,h,color,base=0){
    piece(x,base+h/2,z,w,h,d,color)
    barriers.push([x,z,w,d,h,base])
  }
  function bank(start,end,z,h,color){
    if(end>start)wall((start+end)/2,z,end-start,.21,h,color)
  }
  // Preserve the independent no. 21 door. The theatre occupies the next
  // three bays to its right. Park the two glass pairs against their jambs.
  bank(-8.13,1.93,0,3.48,stone)
  bank(9.46,11.25,0,3.48,stone)
  barriers.push([3.14,0,2.42,.16,3.25,0])
  for(const x of portals){
    for(const k of sides){
      wall(x+k*1.095,0,.31,.28,3.26,red)
      barriers.push([x+k*.89,-.46,.095,.98,2.65,0])
      barriers.push([x+k*.8,-.76,.048,.05,.53,.865])
    }
    barriers.push([x,0,1.88,.19,.8,2.64])
  }
  // Level reception, rising route to row P, separate audience and stage.
  bank(-8.55,-4.12,-3.8,4.08,umber)
  bank(-2.23,10.42,-3.8,4.08,umber)
  piece(-3.175,3.53,-3.8,1.89,1.1,.21,umber)
  wall(-8.12,-1.9,.21,3.8,4.08,stone)
  wall(10.47,-1.9,.19,3.8,4.08,stone)
  wall(-8.52,-9.1,.27,10.6,4.5,umber)
  wall(10.47,-9.1,.27,10.6,4.5,iron)
  wall(.97,-14.39,19.25,.25,4.5,oak)
  wall(9.24,-9.1,2.2,9.96,.66,iron)
  wall(7.43,-2.84,3.35,.68,.93,umber)
  piece(7.43,.98,-2.84,3.52,.095,.81,cream)
  wall(-7.68,-1.9,.18,3.8,3.65,cream)
  for(const z of [-.59,-3.21])wall(-5.09,z,.18,1.18,3.65,cream)
  piece(-5.09,3.27,-1.9,.18,1.1,1.44,cream)
  wall(-7.25,-2.93,.56,.79,.47,cream,.35)
  wall(-6.95,-.47,.8,.5,.85,cream,.35)
  piece(-7.41,1.1,-2.94,.16,.66,.54,cream)
  piece(-7.39,1.2,-2.42,.07,.07,.88,iron)
  piece(-6.93,1.87,-.17,.81,.97,.05,'#92a9ad')
  for(const {letter,x,height,count} of rows){
    for(let n=0;n<count;n++){
      const z=-9.1+(n-(count-1)/2)*.51
      seats.push({letter,x,z,height})
    }
    barriers.push([x-.18,-9.1,.095,count*.51,.88,height])
  }
  for(const x of [2.53,3.64])barriers.push([x,.47,.43,.08,.92,0])
  barriers.push([3.08,.7,.54,.54,.82,0],[1.72,.48,.48,.48,.8,0],[9.69,.48,.48,.48,.8,0])
  // N's folded seat faces along the aisle, clear of the return to the foyer.
  barriers.push([-2.11,-4.19,.2,.47,1.075,landingY],[-1.855,-4.14,.31,.33,4.46,0])
  const rooms=[
    ['foyer',-5.09,-3.8,15.56,3.8,'Foyer','hall'],
    ['wc',-7.68,-3.8,2.59,3.8,'Toilettes','restroom'],
    ['audience',-8.52,-14.39,16.66,10.59,name,'hall'],
    ['stage',8.14,-14.39,2.33,10.59,'Scène','stage']
  ].map(([id,x,z,w,d,name,kind])=>({id,x,z,w,d,name,kind}))
  const plan={building:id,id:'1',revision:2,y:0,rooms,
    doors:[...portals.map(x=>[x,0,opening-.14,0]),[-3.175,-3.8,1.89,0],[-5.09,-1.9,0,1.44]],
    features:[...portals.map((x,i)=>({id:'exit'+i,kind:'exit',name,x,z:0,outdoors:true,to:[]})),
      {id:'toilettes',kind:'restroom',name:'Toilettes',x:-6.35,z:-1.85},
      ...sides.map(k=>({id:'p'+k,name:'P',kind:'seat',x:rows[14].x,z:-9.1+k*3.21}))],
    furniture:barriers.filter(p=>p[5]<2).map(p=>p.slice(0,4))}
  function at(x,z){return rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d+.0001)}
  let base,origin
  return {id,entryId:id,door,approach:4.1,pitch:-.1,wall(){},
    components:lightPoints.map((position,n)=>({id:id+'/lamp/'+n,glass:false,lightSource:true,
      light:{position,kind:'lamp',color:'#ffda99',floorId:'1',control:'room',groupId:id}})),
    mapAt(u,v,y){
      const [x,z]=local(u,v),room=at(x,z)
      if(room&&y>=-1&&y<4.1)return {name,plans:[plan],id:'1',room:room.name,x,z,planAngle:-yaw,outline:true}
    },
    walkAt(u,v){
      const [x,z]=local(u,v)
      if(base==null)return
      if(at(x,z))return base+surface(x,z)
      if(z>=0&&z<1.85&&x>1.9&&x<9.47)return base+.025
    },
    blockedAt(u,v){
      const [x,z]=local(u,v)
      if(x< -14||x>14||z>1||z< -26)return false
      return barriers.some(([a,b,w,d,,lo])=>lo<2&&Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
    },
    splitContact(n){return n===edge},
    interior(b,{store,offset,solid}){
      base=b.base
      origin=offset
      if(!store)return
      for(const [x,z,w,d,h,y] of barriers){
        const [u,v]=world(x,z),bottom=base+y+offset.y
        store.add(solid(offset.x+u,offset.z+v,w/2,d/2,yaw,bottom,bottom+h,'wall'))
      }
    },
    drawElevation(b,k){
      if(k.i!==edge){
        k.box((k.u+k.x)/2,k.base+13,(k.z+k.v)/2,k.l,26,.22,-Math.atan2(k.v-k.z,k.u-k.x),stone)
      }else{
        b.doors.push(...doors)
        draw(k,world,b.base,origin,parts,seats)
      }
      return true
    }
  }
}

function draw({T,parent,night,signs},world,floor,origin,parts,seats){
  const batches=new Map()
  function put(kind,...args){
    if(!batches.has(kind))batches.set(kind,[])
    batches.get(kind).push(args)
  }
  const box=(...args)=>put('solid',...args)
  const clear=(...args)=>put('clear',...args)
  const tinted=(...args)=>put('tinted',...args)
  for(const part of parts)box(...part)
  function seat(x,y,z,turn){
    if(!origin)return
    const [u,v]=world(x,z)
    const m=new T.Matrix4().makeRotationY(turn+yaw)
    m.scale(new T.Vector3(.18,.92,.18)).setPosition(u,floor+y,v)
    addBench(parent,m,origin)
  }
  // Street stonework, no decal or opaque wall behind the clear entry bays.
  for(let j=0;j<4;j++)for(let i=0;i<12;i++)
    box(2.22+i*.63,-.048,.23+j*.46,.622,.14,.451,(i+j)%3?sand:stone)
  for(const x of [1.72,9.69]){
    box(x,.37,.48,.48,.78,.48,'#777469')
    for(let n=0;n<6;n++)
      put('orb',x+.13*Math.sin(n*2),.88+n*.071,.48+.13*Math.cos(n*2),.38,.5,.41,n%2?'#506136':'#6a794c')
  }
  const [a,f]=world(5.66,1.12)
  signs.push({name:'THÉÂTRE DU VIEUX-COLOMBIER',engraved:true,theme:{tint:gold},
    plaque:floor+3.56,letterHeight:.285,projection:.05,front:{a,c:f,nx:s,nz:c,l:6.42}})
  box(5.66,3.26,.52,7.95,.16,1.45,iron)
  box(5.66,3.55,1.07,6.73,.47,.07,iron)
  for(const x of [1.91,4.41,6.91,9.41]){
    box(x,1.62,.05,.12,3.24,.23,iron)
    box(x,3.16,.64,.085,.22,1.48,iron)
  }
  for(const x of [3.16,...portals]){
    tinted(x,2.92,0,2.3,.56,.064,'#725258')
    box(x,2.63,0,2.4,.095,.14,iron)
    if(x===3.16){
      clear(x,1.33,0,2.35,2.6,.05,'#cededc')
      box(x,1.33,0,.075,2.6,.12,iron)
      for(const k of sides)box(x+k*1.02,1.3,0,.24,2.58,.16,red)
    }else{
      for(const k of sides){
        const u=x+k*.89
        clear(u,1.34,-.45,.045,2.54,.89,'#c1d5d8')
        for(const y of [.095,2.57])box(u,y,-.45,.09,.11,.94,iron)
        for(const z of [0,-.92])box(u,1.34,z,.095,2.62,.06,iron)
        box(u-k*.09,1.13,-.76,.048,.53,.05,gold)
      }
      box(x,.016,0,1.82,.03,.48,sand)
    }
  }
  for(const k of sides){
    box(k*.61,1.46,.13,1.19,2.92,.1,umber)
    box(k*.61,1.4,.2,.86,1.95,.067,'#492e25')
    box(k*1.32,1.52,.22,.18,3.05,.25,sand)
    box(k*.13,1.22,.28,.075,.42,.14,gold)
  }
  box(0,3.03,.17,2.92,.22,.39,cream)
  const [ax,az]=world(0,.18)
  signs.push({name:'21',engraved:true,theme:{tint:cream},plaque:floor+3.32,letterHeight:.18,
    projection:.05,front:{a:ax,c:az,nx:s,nz:c,l:.4}})
  // Individual upper openings with recessed shadows and separate ironwork.
  const width=19.38,pitch=width/7
  box(5.68,3.33,0,7.53,.3,.22,stone)
  for(let n=0;n<6;n++){
    const base=3.48+n*3.56
    box(1.56,base+.33,0,width,.66,.24,stone)
    box(1.56,base+3.25,0,width,.62,.24,stone)
    box(1.56,base+.09,.22,width+.15,.17,.47,cream)
    for(let j=0;j<7;j++){
      const x=-8.13+pitch*(j+.5)
      for(const k of sides){
        box(x+k*(pitch+1.26)/4,base+1.8,0,(pitch-1.26)/2,2.28,.24,stone)
        box(x+k*.675,base+1.8,.16,.106,2.51,.19,cream)
      }
      tinted(x,base+1.8,-.04,1.26,2.28,.048,'#94acbb')
      put('shadow',x,base+1.8,-.51,1.67,2.68,.065,j%3?'#4b4141':'#665445')
      box(x,base+1.8,.05,.062,2.28,.1,cream)
      box(x,base+2.51,.05,1.26,.064,.1,cream)
      box(x,base+3.01,.16,1.54,.15,.24,cream)
      box(x,base+1.28,.36,1.42,.065,.09,iron)
      for(let p=-4;p<=4;p++)box(x+p*.158,base+.95,.36,.029,.6,.034,iron)
    }
  }
  box(1.56,25.42,0,width,1.16,.24,sand)
  box(1.56,25.9,.14,width+.28,.24,.58,cream)
  // Single slope to row P. WC platform, reception and hall agree at the sills.
  box(-5.185,.25,-1.9,5.91,.2,3.8,'#977255')
  box(6.6,-.1,-1.9,7.8,.2,3.8,'#977255')
  const slope=Math.atan(.35/4.93)
  box(.235-.1*Math.sin(slope),.175-.1*Math.cos(slope),-1.9,
    Math.hypot(4.93,.35),.2,3.8,'#977255',-slope)
  box(1.36,3.86,-1.93,18.49,.19,3.8,umber)
  for(const x of [-6.4,-3.2,.2,3.1,7.2])box(x,3.74,-2.22,1.09,.065,.24,cream)
  // Pavement café furniture on the display side, outside the walking line.
  for(const x of [2.53,3.64]){
    box(x,.47,.62,.43,.083,.44,oak)
    box(x,.76,.42,.44,.47,.074,oak)
    for(const k of sides)box(x+k*.17,.24,.62,.045,.46,.33,iron)
    seat(x,.025,.62,0)
  }
  put('shaft',3.08,.78,.7,.58,.074,.58,umber)
  put('shaft',3.08,.39,.7,.077,.78,.077,iron)
  for(const {x,height:y} of rows){
    const end=onLanding(x)?landingEnd:-3.8
    box(x,y-.095,(end-14.27)/2,.77,.19,end+14.27,'#54232a')
    box(x+.349,y+.008,-13.46,.057,.018,1.28,sand)
    if(end===landingEnd)box(x+.349,y+.008,-5.18,.057,.018,.56,sand)
    else box(x+.349,y+.008,-4.74,.057,.018,1.28,sand)
  }
  const px=rows[14].x
  box(px,landingY-.095,(landingEnd-3.8)/2,2.31,.19,-3.8-landingEnd,'#54232a')
  // Contrast the Q riser and the two reveals without a raised sill.
  box(rows[15].x,landingY+.074,landingEnd+.006,.77,.148,.012,sand)
  for(const x of [-4.17,-2.18])box(x,1.665,-3.8,.1,2.63,.33,oak)
  for(const {x,z,height:y} of seats){
    box(x,y+.45,z,.43,.125,.476,red)
    box(x-.18,y+.695,z,.095,.49,.473,velvet)
    box(x-.17,y+.94,z,.116,.068,.46,red)
    box(x,y+.23,z,.16,.46,.19,iron)
    box(x,y+.635,z+.234,.42,.062,.058,umber)
    seat(x,y,z,Math.PI/2)
  }
  // Folded lateral strapontins keep the aisle clear.
  for(const {x,height:y,letter} of rows.slice(1,14)){
    for(const k of letter==='K'||letter==='F'||'LMN'.includes(letter)?sides:[-1]){
      if(letter==='N'&&k===1){
        box(-2.065,landingY+.72,-4.19,.11,.71,.47,velvet)
        box(-2.165,landingY+.48,-4.19,.088,.42,.43,red)
        continue
      }
      box(x,y+.72,-9.1+k*4.97,.47,.71,.11,velvet)
      box(x,y+.48,-9.1+k*4.88,.43,.42,.088,red)
    }
  }
  // Mirco view: concrete piers, wood strips, curved laminations, black bars.
  for(const k of sides){
    const z=-9.1+k*5.13
    for(let n=0;n<14;n++)if(k<0||.177+n*.326>3.16){
      box(.97,.177+n*.326,z,18.8,.317,.11,n%4?oak:'#945331')
    }else{
      box(-6.28,.177+n*.326,z,4.26,.317,.11,oak)
      box(4.12,.177+n*.326,z,12.5,.317,.11,oak)
    }
    for(const x of [-7.7,-5,k>0?-1.855:-1.94,.4,3.1,5.8,8.5])
      box(x,2.23,z-k*.17,.31,4.46,.33,sand)
    box(8.35,2.65,-9.1+k*4.31,.35,5.28,1.32,iron)
    for(let n=0;n<7;n++)box(8.1,2.67,-9.1+k*(3.7+n*.17),.19,5.3,.13,n%2?iron:'#19151d')
  }
  box(8.33,5.02,-9.1,.51,1.44,9.83,iron)
  box(9.39,.68,-9.1,2.47,.09,9.65,'#44404a')
  for(let n=0;n<18;n++){
    const a=(n+.5)*Math.PI/18,z=-9.1+5.1*Math.cos(a),y=4.34+2.68*Math.sin(a)
    const tilt=-Math.atan2(2.68*Math.cos(a),5.1*Math.sin(a))
    const len=.175*Math.hypot(2.68*Math.cos(a),5.1*Math.sin(a))
    put('arch',.91,y,z,19.2,.14,len+.03,umber,-tilt)
    for(const x of [-7.7,-5,-2.3,.4,3.1,5.8,8.5])
      put('arch',x,y-.16,z,.31,.31,len+.026,oak,-tilt)
  }
  for(const x of [-5,-1,3,7])box(x,6.23,-9.1,.15,.19,6.53,iron)
  for(const [x,y,z] of lightPoints){
    box(x,y+.143,z,.37,.28,.39,iron)
    if(z<0)box(x,y+.52,z,.045,.71,.045,iron)
    put('lamp',x,y,z,.32,.067,.34,'#ffde9d')
  }
  for(const [kind,rows] of batches){
    const glass=kind==='clear'||kind==='tinted',lit=kind==='lamp'
    const geometry=kind==='shaft'?new T.CylinderGeometry(.47,.5,1,16):
      lit||kind==='orb'?new T.SphereGeometry(.5,10,7):new T.BoxGeometry()
    const mat=glass?new T.MeshPhongMaterial({transparent:true,opacity:kind==='clear' ? .19 : .48,depthWrite:false,shininess:80}):
      lit?new T.MeshBasicMaterial():new T.MeshLambertMaterial()
    if(lit)mat.onBeforeRender=()=>mat.color.setScalar(.87+(night?.value??0)*1.8)
    if(!lit&&!glass){
      mat.customProgramCacheKey=()=> 'colombier-timber-v1'
      mat.onBeforeCompile=shader=>{
        shader.uniforms.dusk=night
        shader.uniforms.candles={value:lightPoints.map(p=>new T.Vector3(...p))}
        shader.vertexShader='varying vec3 sitePos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nsitePos=(instanceMatrix*vec4(position,1.)).xyz;')
        shader.fragmentShader='varying vec3 sitePos; uniform vec3 candles[11]; uniform float dusk;\n'+shader.fragmentShader
          .replace('#include <color_fragment>',`#include <color_fragment>
            float vein=sitePos.x+sitePos.z*.49+sin(sitePos.y*7.)*.11;
            diffuseColor.rgb*=1.+.035*sin(vein*27.)+.018*cos(vein*51.);
            float joint=abs(fract(sitePos.y*2.1)-.5);
            diffuseColor.rgb*=.91+.09*smoothstep(0.,.025+fwidth(joint),joint);`)
          .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
            for(int i=0;i<11;i++){
              vec3 delta=sitePos-candles[i];
              float r=dot(delta,delta);
              reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.64,.28)
                *(i<3?mix(.55,3.,dusk):mix(2.3,7.5,dusk))*max(0.,1.-r/(i<3?19.:70.))/(1.+r);
            }`)
      }
    }
    const mesh=new T.InstancedMesh(geometry,mat,rows.length),pose=new T.Object3D()
    const [u,v]=world(0,0)
    mesh.position.set(u,floor,v)
    mesh.rotation.y=yaw
    mesh.userData.components=rows.map(([x,y,z,w,h,d,tint,roll=0,turn=0],n)=>{
      pose.position.set(x,y,z)
      if(kind==='arch')pose.rotation.set(roll,0,0)
      else pose.rotation.set(0,turn,roll)
      pose.scale.set(w,h,d)
      pose.updateMatrix()
      mesh.setMatrixAt(n,pose.matrix)
      mesh.setColorAt(n,new T.Color(tint))
      return {id:id+'/1/'+kind+'/'+n,glass,finish:kind,lightSource:lit,revision:2}
    })
    mesh.addEventListener('dispose',()=>{geometry.dispose();mat.dispose()})
    parent.add(mesh)
  }
}
