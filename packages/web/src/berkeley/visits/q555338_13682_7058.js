import {installLifts} from '../libraryLifts.js'
import {G} from '../../core.js'
import {handmade,preserved} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'
// map-ref: q555338 outdoor plaza at the main south-east facade.
// NTT Technical Specifications, Outdoor Plaza-Area, sheet 1. Local metres
// relative to the centre of the long frontage, positive Z toward Huilai Rd.
// Scale from the 10 m grid. Contours sampled from the two closed CAD curves.
// Positions are drawing estimates. No claim about surveyed water depth.
export const apron=[
  [15.226,18.479],[16.113,18.535],[17.014,18.632],[17.902,18.757],[19.173,18.981],[20.463,19.277],
  [21.765,19.644],[23.069,20.079],[24.37,20.582],[25.659,21.149],[26.929,21.779],[28.172,22.47],
  [29.38,23.221],[30.547,24.029],[31.664,24.892],[32.723,25.809],[33.718,26.778],[34.64,27.797],
  [35.483,28.863],[36.237,29.976],[36.897,31.133],[37.453,32.332],[37.703,33.011],[37.925,33.691],
  [38.188,34.967],[38.299,36.175],[38.266,37.313],[38.098,38.381],[37.803,39.379],[37.391,40.307],
  [36.868,41.164],[36.245,41.95],[35.528,42.665],[34.728,43.307],[33.851,43.878],[32.907,44.376],
  [31.905,44.801],[30.852,45.153],[29.757,45.432],[28.628,45.637],[27.475,45.768],[26.305,45.824],
  [25.445,45.824],[24.558,45.796],[23.656,45.741],[22.769,45.657],[21.477,45.47],[20.167,45.209],
  [18.846,44.878],[17.521,44.478],[16.199,44.01],[14.888,43.477],[13.594,42.88],[12.326,42.222],
  [11.09,41.503],[9.894,40.726],[8.745,39.892],[7.649,39.004],[6.615,38.062],[5.65,37.07],
  [4.761,36.027],[3.955,34.938],[3.239,33.802],[2.621,32.623],[2.33,31.944],[2.066,31.264],
  [1.719,30.01],[1.521,28.814],[1.466,27.676],[1.545,26.598],[1.752,25.581],[2.079,24.627],
  [2.517,23.736],[3.061,22.91],[3.703,22.151],[4.434,21.458],[5.248,20.834],[6.137,20.28],
  [7.094,19.797],[8.111,19.387],[9.181,19.05],[10.296,18.788],[11.449,18.602],[12.633,18.493],
  [13.478,18.452],[14.338,18.452]
]
export const pool=[
  [16.155,23.18],[17.111,23.208],[18.054,23.291],[19.011,23.402],[19.978,23.565],[20.958,23.774],
  [21.946,24.029],[22.937,24.328],[23.925,24.672],[24.905,25.06],[25.874,25.491],[26.824,25.965],
  [27.752,26.482],[28.653,27.04],[29.52,27.639],[30.35,28.279],[31.137,28.959],[31.876,29.678],
  [32.562,30.437],[33.189,31.234],[33.754,32.069],[34.25,32.942],[34.583,33.677],[34.847,34.398],
  [35.106,35.424],[35.238,36.404],[35.247,37.336],[35.143,38.219],[34.931,39.053],[34.619,39.836],
  [34.215,40.567],[33.726,41.246],[33.158,41.87],[32.519,42.44],[31.817,42.953],[31.058,43.41],
  [30.25,43.809],[29.4,44.148],[28.515,44.428],[27.602,44.646],[26.669,44.802],[25.722,44.895],
  [24.821,44.95],[23.878,44.964],[22.935,44.923],[21.979,44.853],[21.002,44.734],[20.009,44.566],
  [19.007,44.349],[17.998,44.085],[16.99,43.775],[15.987,43.42],[14.993,43.019],[14.014,42.574],
  [13.056,42.087],[12.123,41.557],[11.22,40.986],[10.352,40.374],[9.524,39.722],[8.742,39.031],
  [8.011,38.302],[7.335,37.536],[6.72,36.734],[6.171,35.896],[5.796,35.188],[5.464,34.467],
  [5.118,33.466],[4.896,32.5],[4.793,31.572],[4.803,30.682],[4.919,29.834],[5.136,29.028],
  [5.448,28.266],[5.848,27.551],[6.332,26.883],[6.892,26.266],[7.523,25.7],[8.218,25.187],
  [8.973,24.73],[9.781,24.329],[10.636,23.987],[11.532,23.706],[12.463,23.487],[13.423,23.333],
  [14.31,23.235],[15.226,23.194]
]
export const nozzles=[
  [16.155,23.527],[17.07,23.554],[17.971,23.624],[18.872,23.735],[19.774,23.887],[20.661,24.067],
  [21.549,24.289],[22.422,24.539],[23.296,24.816],[24.142,25.135],[24.988,25.482],[25.82,25.856],
  [26.638,26.258],[27.428,26.702],[28.205,27.174],[28.967,27.687],[29.702,28.214],[30.409,28.796],
  [31.089,29.392],[31.74,30.044],[32.337,30.723],[32.905,31.431],[33.418,32.179],[33.876,32.97],
  [34.264,33.802],[34.555,34.661],[34.777,35.535],[34.888,36.436],[34.902,37.352],[34.763,38.253],
  [34.514,39.126],[34.153,39.958],[33.668,40.735],[33.099,41.442],[32.434,42.066],[31.713,42.621],
  [30.936,43.078],[30.118,43.48],[29.258,43.813],[28.399,44.091],[27.511,44.299],[26.61,44.451],
  [25.709,44.548],[24.793,44.604],[23.892,44.618],[22.977,44.576],[22.076,44.507],[21.16,44.396],
  [20.259,44.257],[19.372,44.077],[18.484,43.855],[17.611,43.605],[16.751,43.314],[15.891,43.009],
  [15.045,42.662],[14.227,42.288],[13.409,41.886],[12.605,41.442],[11.828,40.971],[11.08,40.458],
  [10.345,39.917],[9.637,39.348],[8.958,38.738],[8.306,38.1],[7.696,37.421],[7.141,36.714],
  [6.628,35.951],[6.171,35.161],[5.783,34.343],[5.477,33.483],[5.269,32.595],[5.145,31.694],
  [5.145,30.793],[5.283,29.891],[5.533,29.018],[5.893,28.172],[6.365,27.409],[6.947,26.702],
  [7.599,26.078],[8.334,25.523],[9.11,25.052],[9.929,24.664],[10.774,24.331],[11.648,24.054],
  [12.535,23.846],[13.423,23.693],[14.338,23.582],[15.239,23.541]
]

// Registration points at opposite ends of the SE edge, OpenFreeMap
// 20261227 z14 13682/7058. Maintain the same frame for each floor.
export function theaterFrame(frame){
  const [a,b]=frame.position(24.16228949148487,120.64049899578094)
  const [u,v]=frame.position(24.16321943167199,120.64113736152649)
  const x=(a+u)/2,z=(b+v)/2,L=Math.hypot(u-a,v-b),c=(u-a)/L,s=(b-v)/L
  const world=(i,j)=>[x+i*c+j*s,z-i*s+j*c]
  const local=(i,j)=>[(i-x)*c-(j-z)*s,(i-x)*s+(j-z)*c]
  return {world,local,angle:Math.atan2(s,c),L}
}
// Entrance 1 from NTT Outdoor Plaza-Area. PDF points x 587.94 through
// 631.56, y 518.96 and 532.46, scale 4.327 pt/m. Clearances approximate.
// Two stagger-free walking lanes between three fixed modules. Sliding leaf
// motion inferred from the photographs, not an access control simulation.
const portals=[.18,4.25],rows=[0,-3.12],half=.96
const fixed=[[-2.82,-.78],[1.14,3.29],[5.21,7.27]]
function vestibule(k,world,angle,base){
  const {T,parent,offset,store}=k
  const root=new T.Group(),[a,b]=world(0,0)
  root.position.set(a,base,b);root.rotation.y=angle
  parent.add(root)
  const glass=new T.MeshStandardMaterial({color:0x92b6bc,transparent:true,opacity:.23,depthWrite:false,roughness:.16})
  const metal=new T.MeshStandardMaterial({color:0x3a474a,roughness:.42,metalness:.54})
  const safety=new T.MeshStandardMaterial({color:0xdedbd0,roughness:.6})
  const cube=new T.BoxGeometry(),lanes=[]
  function pane(parent,x,y,z,w,h,d,m){
    const obj=new T.Mesh(cube,m)
    obj.position.set(x,y,z);obj.scale.set(w,h,d);parent.add(obj)
  }
  for(const plane of rows){
    const recess=plane===0?-.11:.11
    for(const [l,r] of fixed){
      pane(root,(l+r)/2,1.97,plane+recess,r-l,3.94,.026,glass)
      for(const x of [l+.026,r-.026])pane(root,x,1.97,plane+recess,.052,3.94,.072,metal)
      pane(root,(l+r)/2,1.05,plane+recess,r-l,.045,.032,safety)
    }
    for(const x of portals){
      pane(root,x,3.55,plane+recess,2*half,.9,.026,glass)
      pane(root,x,3.04,plane,2*half,.12,.2,metal)
    }
  }
  for(const x of [-2.82,7.27])pane(root,x,1.97,-1.56,.034,3.94,3.12,glass)
  for(const x of portals){
    const leaves=[]
    for(const plane of rows)for(const side of [-1,1]){
      const group=new T.Group()
      root.add(group)
      pane(group,0,1.48,0,.955,2.94,.025,glass)
      pane(group,0,1.05,0,.96,.045,.034,safety)
      for(const y of [.055,2.91])pane(group,0,y,0,.96,.084,.055,metal)
      pane(group,-side*.458,1.48,0,.04,2.92,.056,metal)
      const [u,v]=world(x+side*half/2,plane)
      const lo=base+offset.y
      const q=store.add(k.solid(offset.x+u,offset.z+v,half/2,.035,angle,lo,lo+2.98,'smooth',
        {noGrip:true,sweepRadius:1.51}))
      leaves.push({group,q,plane,side})
    }
    let fraction=0,hold=0
    function place(t){
      fraction=t
      for(const {side,plane,q,group} of leaves){
        const p=x+side*(.48+t*.985),[u,v]=world(p,plane)
        group.position.set(p,0,plane)
        q.x=u+offset.x;q.z=v+offset.z
      }
    }
    place(0)
    lanes.push({
      tick(u,v,y,dt,r){
        const across=Math.abs(u-x)
        const close=y> -1.65&&y<3&&across<1.8+r&&v<3.2&&v> -6.32
        hold=close ? .85 : Math.max(0,hold-dt)
        const next=hold?Math.min(1,fraction+dt*3.2):Math.max(0,fraction-dt*1.65)
        if(next===fraction)return
        const delta=t=>Math.abs(across-.48-.985*t)
        if(y> -1.65&&y<3&&rows.some(z=>Math.abs(v-z)<r+.04)&&
          delta(next)<.48+r&&delta(next)<delta(fraction))return
        place(next)
      },
      blocks(u,v,y){
        return y> -1.65&&y<2.98&&rows.some(z=>Math.abs(v-z)<=.035)&&
          Math.abs(Math.abs(u-x)-.48-fraction*.985)<=.480001
      }
    })
  }
  // The bilingual name sits on top of the canopy, facing the plaza.
  // Reference: Taichung Travel attraction photo 24377. No event banners.
  const canvas=document.createElement('canvas')
  canvas.width=2048;canvas.height=128
  const ctx=canvas.getContext('2d')
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='600 90px "PingFang TC","Noto Sans TC",sans-serif'
  ctx.fillStyle='#f1ebdc'
  for(const [i,ch] of Array.from('臺中國家歌劇院').entries())ctx.fillText(ch,80+113*i,64)
  ctx.font='94px Georgia,serif'
  ctx.fillText('National Taichung Theater',1432,67,1164)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const lettering=new T.MeshBasicMaterial({map,alphaTest:.35,side:T.FrontSide})
  const plate=new T.PlaneGeometry(16.64,1.04)
  const sign=new T.Mesh(plate,lettering)
  sign.position.set(3,4.91,1.95);root.add(sign)
  pane(root,3,4.47,1.875,16.46,.14,.1,metal)
  for(let j=-7;j<=7;j++)pane(root,3+j*1.08,4.55,1.88,.043,.24,.075,metal)
  let frame=-1
  function tick(x,z,y){
    if(frame===G.time.frame)return
    frame=G.time.frame
    for(const lane of lanes)lane.tick(x,z,y,Math.min(.06,G.time.dt||0),G.player?.shape?.r||.4)
  }
  function dispose(){
    parent.removeEventListener('removed',dispose)
    for(const o of [cube,glass,metal,safety,map,lettering,plate])o.dispose()
  }
  parent.addEventListener('removed',dispose)
  return {tick,blocks:(x,z,y)=>lanes.some(l=>l.blocks(x,z,y))}
}

export const entrance1=[portals[0],0],approach=[-4,36]
export function plazaPose(frame){
  const {world}=theaterFrame(frame)
  const [x,z]=world(...approach),[u,v]=world(...entrance1)
  return {loc:frame.coords(x,z),yaw:Math.atan2(u-x,v-z),view:{pitch:-.23}}
}

// Clip grading to the mapped pedestrian surface (OpenFreeMap 20261227,
// OSM contributors, feature 6655694622). The short threshold extension
// bridges the gap to Entrance 1. Coordinates rounded to decimetres.
const boundary=[[-48.1,2.2],[-6,1.71],[-6,0],[12,0],[12,1.50],[46.9,1.1],
  [48,4.9],[52,8.2],[56.4,10],[62.1,9],[65.1,6.5],[71.5,12.7],
  [69.6,15.8],[69.6,22.9],[65.6,26.7],[59.7,24.6],[54.1,26.9],
  [49.2,32.5],[52.7,45.1],[58.4,56.3],[6.9,57.1],[.5,48.9],
  [-54.9,45.6],[-60.5,30.5],[-65.2,27.1],[-62.8,19.7],[-57.3,18.2]]
function inset(x,z){
  let inside=false,d2=100
  for(let i=0,j=boundary.length-1;i<boundary.length;j=i++){
    const [a,b]=boundary[j],[c,d]=boundary[i],u=c-a,v=d-b
    if((b>z)!==(d>z)&&x<a+u*(z-b)/v)inside=!inside
    const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
    d2=Math.min(d2,(x-a-t*u)**2+(z-b-t*v)**2)
  }
  return inside?Math.sqrt(d2):0
}
// Supply the unmodified terrain sampler once, before meshing. Reuse the
// returned height for paving, walking and collision. Datum is inferred.
export function plazaGrade(frame,terrain){
  const {world,local}=theaterFrame(frame)
  const level=terrain(...world(...entrance1))+.035
  function height(x,z){
    const [a,b]=local(x,z)
    if(a>=-4&&a<=10&&b>=-.001&&b<=2.001)return level
    if(a< -66||a>72||b<0||b>58)return terrain(x,z)
    const t=Math.min(1,inset(a,b)/8)
    if(t===1)return level
    const raw=terrain(x,z)+.035
    return raw+(level-raw)*t*t*(3-2*t)
  }
  return {height,level}
}

// A flush plaza fountain. All stones, nozzles and water share one datum.
export function drawFountain({T,parent,grade,frame,clock}){
  const {world}=theaterFrame(frame)
  const at=(pair,dy)=>{
    const [x,z]=world(...pair)
    return [x,grade.level+dy,z]
  }
  const geometry=new T.BufferGeometry(),vertices=[],colors=[]
  const color=new T.Color()
  function triangle(a,b,c,tint){
    color.set(tint)
    vertices.push(...a,...b,...c)
    for(let k=0;k<3;k++)colors.push(color.r,color.g,color.b)
  }
  // Subdivide the fans into radial paving bands.
  function disk(ring,dy,tones){
    const center=[20,34]
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length]
      let p=at(center,dy),q=p
      for(let k=1;k<=10;k++){
        const point=pt=>at(pt.map((u,j)=>center[j]+k*(u-center[j])/10),dy)
        const r=point(a),s=point(b),tone=tones[(i+3*k)%tones.length]
        triangle(p,s,r,tone)
        if(k>1)triangle(p,q,s,tone)
        p=r;q=s
      }
    }
  }
  disk(apron,.027,['#8b9fa9','#879da8','#8199a7'])
  disk(pool,.061,['#72a5b7','#77aabe','#78aabc'])
  for(const p of nozzles){
    const [x,y,z]=at(p,.082)
    for(let k=0;k<8;k++){
      const lip=t=>[x+.134*Math.cos(t),y,z+.134*Math.sin(t)]
      triangle([x,y,z],lip((k+1)*Math.PI/4),lip(k*Math.PI/4),'#43545b')
    }
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.48})
  const pavement=new T.Mesh(geometry,finish)
  pavement.name='NTT plaza fountain'
  parent.add(pavement)
  // One instanced stream per documented nozzle. Local operating minutes
  // come from the game. Motion and maximum height are visual estimates.
  const column=new T.CylinderGeometry(.027,.057,1,6)
  column.translate(0,.5,0)
  const spray=new T.MeshBasicMaterial({color:0xd6f5ff,transparent:true,opacity:.69,depthWrite:false})
  const jets=new T.InstancedMesh(column,spray,nozzles.length)
  jets.frustumCulled=false
  jets.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const matrix=new T.Matrix4(),points=nozzles.map(p=>at(p,.085))
  let last=-1
  function animate(){
    const {minutes,seconds,open}=clock()
    const elapsed=minutes-690
    const run=open&&elapsed>=0&&elapsed<495&&elapsed%60<15
    jets.visible=run
    if(!run||last===Math.floor(seconds*24))return
    last=Math.floor(seconds*24)
    const ramp=Math.min(1,(elapsed%60)*12,(15-elapsed%60)*12)
    for(let i=0;i<points.length;i++){
      const phase=i*2*Math.PI/points.length
      const height=.09+ramp*(.82+.43*Math.sin(phase*4+seconds*1.8)+.26*Math.sin(phase*2-seconds))
      matrix.makeScale(1,height,1).setPosition(...points[i])
      jets.setMatrixAt(i,matrix)
    }
    jets.instanceMatrix.needsUpdate=true
  }
  // Refresh even after a hidden period. Avoid a timer per fountain.
  pavement.onBeforeRender=animate
  animate()
  parent.add(jets)
  geometry.addEventListener('dispose',function cleanup(){
    geometry.removeEventListener('dispose',cleanup)
    pavement.onBeforeRender=()=>{}
    column.dispose()
    spray.dispose()
    finish.dispose()
  })
}

// Front elevation estimated from National_Taichung_Theater_aerial_view_2019.jpg.
// Heights and half-widths in metres. Ease into each constriction and flare.
export const openings=[[-33,[12.5,11.6,7,5.9,6,7.4,13.7,13.4,7.5,5.8]],
  [3,[12.7,11.8,6.4,5.1,5.3,7.1,13.5,13.2,7.6,6.2]],
  [36,[8,7.4,4,3.6,3.6,4.4,9.3,9.7,6.2,5.8]]]
const levels=[0,3,8,12,16,20,24,26,30,34]
export function widths(y){
  let i=0
  while(i<levels.length-2&&levels[i+1]<y)i++
  const t=(y-levels[i])/(levels[i+1]-levels[i]),u=t*t*(3-2*t)
  return openings.map(([x,r])=>[x,r[i]+u*(r[i+1]-r[i])])
}
const shell='#d9d9d3',rim='#f3f0e9',frameColor='#394f53'
export function elevation(face,box){
  // Surface normals point out towards the plaza. The east opening is
  // recessed, with a white waist separating its two window pockets.
  for(let k=0;k<68;k++){
    const a=k/2,b=a+.5,A=widths(a),B=widths(b)
    const height=y=>y<=4?y:4+(y-4)*23.9/30
    const strip=(l,r,L,R,z,color)=>face([l,height(a),z],[r,height(a),z],[R,height(b),z],[L,height(b),z],color)
    let left=-61,top=-61
    for(let i=0;i<3;i++){
      const [x,r]=A[i],R=B[i][1],east=i===2
      const depth=east?-2.5:-.45
      strip(left,x-r,top,x-R,0,shell)
      left=x+r;top=x+R
      for(const side of [-1,1]){
        const u=x+side*r,v=x+side*R
        strip(u-.19,u+.19,v-.19,v+.19,.045,rim)
        const q=[[u,height(a),0],[u,height(a),depth],[v,height(b),depth],[v,height(b),0]]
        if(side>0)q.reverse()
        face(...q,rim)
      }
      const opaque=east&&a>=7
      const tint=opaque?shell:k%6===0?frameColor:['#365156','#35565f','#3d6065'][Math.floor(k/6)%3]
      const edge=i===1&&a<4?1:0
      if(east&&a>=24&&b<=30){
        const span=h=>4.8*Math.sqrt(Math.max(0,1-((h-27)/3)**2))
        const l=span(a),m=span(b)
        strip(x-r,x-l,x-R,x-m,depth,shell)
        strip(x-l,x+l,x-m,x+m,depth,'#36494e')
        strip(x+l,x+r,x+m,x+R,depth,shell)
      }else if(edge){
        strip(x-r,-2.82,x-R,-2.82,depth,tint)
        strip(7.27,x+r,7.27,x+R,depth,tint)
      }else strip(x-r,x+r,x-R,x+R,depth,tint)
      if(!opaque)for(let n=-6;n<=6;n++){
        const m=n*2
        if(Math.abs(m)+.05>=Math.min(r,R)||(edge&&x+m>=-2.82&&x+m<=7.27))continue
        strip(x+m-.044,x+m+.044,x+m-.044,x+m+.044,depth+.032,frameColor)
      }
    }
    strip(left,61,top,61,0,shell)
  }
  box(3,4.24,.78,21.5,.32,3.1,frameColor)
  box(3,4.07,2.25,21.5,.07,.08,'#fcf0cf')
  for(const x of [-2.82,7.27])box(x,2,-.4,.16,4,.2,frameColor)
}

const id='q555338',name='臺中國家歌劇院',entryId=id+'-entrance-1'
export function apply(data,frame,key,i,j){
  if(i!==13682||j!==7058)return
  const {world,local,angle,L}=theaterFrame(frame)
  if(Math.abs(L-122)>1.8)return
  const [cx,cz]=world(0,-36),matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||Math.hypot(h.x-cx,h.z-cz)>2)continue
    const pts=h.rim[0].map(p=>local(...p))
    if(pts.every(([x,z])=>Math.abs(x)<62.3&&z<1.2&&z> -73.2)&&
      [-61,61].every(x=>[0,-72].every(z=>pts.some(([a,b])=>Math.hypot(a-x,b-z)<1.25))))matches.push(h)
  }
  if(matches.length!==1)return
  const h=matches[0]
  if(preserved(h)||h.authored||h.edited||h.model||h.profile||h.tiered||h.part||
     h.steps||h.lift||h.campusArt||h.reviewedShell||h.colonnade||h.residence)return
  const art=theater(frame,world,local,angle)
  Object.assign(h,handmade,{name,campusArt:art,anchor:art.door,colour:shell,tile:rim,
    height:32,levels:6,shape:'flat',unknown:false,pitched:false})
}

function theater(frame,world,local,angle){
  const [dx,dz]=world(...entrance1)
  const door={id:entryId,x:dx,z:dz,normal:angle,length:2*half,primary:true}
  const plans=[],pieces=[],hits=[],obstacles=[],seats=[]
  const plan={id:'1F',building:id,floorLabel:'1F',revision:4,estimated:true,y:0,
    source:'https://www.npac-ntt.org/en/blog/c-zLZ2eQl09ki',rooms:[],features:[],
    footprints:[],doors:rows.flatMap(z=>portals.map(x=>[x,z,2*half,0])),windows:[],furniture:[]}
  plans.push(plan)
  function room(id,name,x,z,w,d){plan.rooms.push({id,name,x,z,w,d,kind:'hall'})}
  room('vestibule','門廳',-2.82,-3.12,10.09,3.12)
  room('foyer','大廳',-15,-28,29,28)
  room('corner','角落沙龍',43,-17,18,17)
  room('east','商店',14,-43,29,34)
  room('west','商店',-60,-25,45,25)
  room('tickets','售票處',-26,-47,12,19)
  room('service','服務台',-14,-42,10,14)
  room('rear','後廊',-61,-72,122,12)
  for(const x of portals)plan.features.push({id:x===portals[0]?entryId:entryId+'-east',kind:'exit',name:'1號門',x,z:0,outdoors:true,publicEntry:true,to:[]})
  const stone='#e2ded0',oak='#b38b61',charcoal='#435359'
  function part(x,y,z,w,h,d,color,kind){
    pieces.push([x,y,z,w,h,d,color])
    if(!kind)return
    const lo=y-h/2
    hits.push({x,z,w,d,lo,h})
    if(lo>=2||lo+h<=.05)return
    obstacles.push([x,lo,z,w,h,d,0])
    plan.footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2])})
  }
  function item(x,z,w,d,h,color){part(x,h/2,z,w,h,d,color,'furniture')}
  function seat(x,z,w){
    part(x,.46,z,w,.1,.55,oak,'furniture')
    for(const side of [-1,1])item(x+side*(w/2-.2),z,.16,.42,.41,charcoal)
    seats.push({x,z,w})
  }
  // Cut the west shaft through both the floor mesh and its contact.
  for(const [a,b,c,d] of [[-61,-49,-72,0],[-43,54.23,-72,0],[54.23,57.23,-72,-50.375],[54.23,57.23,-47.825,0],[57.23,61,-72,0],[-49,-43,-72,-37],[-49,-43,-28.6,0]])
    part((a+b)/2,-.1,(c+d)/2,b-a,.2,d-c,stone,'deck')
  for(const x of [-60.82,60.82])part(x,13.95,-36,.36,27.9,72,shell,'partition')
  part(0,13.95,-71.82,122,27.9,.36,shell,'partition')
  // 6F garden decks are cut around both stair openings below.
  for(const [x,w] of [[-31.91,58.18],[34.135,53.73]]){
    hits.push({x,z:-.23,w,d:.46,lo:0,h:27.9})
    obstacles.push([x,0,-.23,w,27.9,.46,0])
    plan.footprints.push({kind:'partition',points:[[x-w/2,0],[x+w/2,0],[x+w/2,-.46],[x-w/2,-.46]]})
  }
  hits.push({x:2.225,z:-.23,w:10.09,d:.46,lo:4,h:23.9})
  for(const z of rows){
    for(const [l,r] of fixed){
      const line=z===0?-.11:-3.01
      hits.push({x:(l+r)/2,z:line,w:r-l,d:.08,lo:0,h:4})
      obstacles.push([(l+r)/2,0,line,r-l,4,.08,0])
      plan.footprints.push({kind:'partition',points:[[l,line-.04],[r,line-.04],[r,line+.04],[l,line+.04]]})
    }
    for(const x of portals)hits.push({x,z,w:2*half,d:.2,lo:2.98,h:1.02})
  }
  for(const x of [-2.82,7.27]){
    hits.push({x,z:-1.56,w:.06,d:3.12,lo:0,h:4})
    obstacles.push([x,0,-1.56,.06,4,3.12,0])
    plan.footprints.push({kind:'partition',points:[[x-.03,0],[x+.03,0],[x+.03,-3.12],[x-.03,-3.12]]})
  }
  // Visitor map 1F. Positions inferred from the illustrated plan.
  for(const [x,z,w,d] of [[-50,-55,19,20],[-31,-62,14,7],[-32,-31,16,17],
    [-18,-17,4,8],[-9,-28,4,8],[9,-41,11,10],[31,-51,7,6],[52,-39,12,7]]){
    for(let n=0;n<10;n++){
      const t=(n+.5)/5-1
      part(x,3.35,z+t*d/2,w*Math.sqrt(1-t*t),6.7,d/10,rim,'partition')
    }
  }
  // Counters, terminals and narrow reading lamps.
  for(const [x,z] of [[-7,-20],[-20,-35],[-20,-41],[16,-16],[49,-10]]){
    item(x,z,4.2,1.15,1.02,oak)
    part(x,1.07,z,4.4,.1,1.25,rim)
    part(x,1.32,z,.12,.4,.12,charcoal)
    part(x,1.52,z,.68,.4,.09,charcoal)
    part(x,1.52,z+.05,.59,.31,.02,'#83bdbe')
  }
  for(const [x,z] of [[-11,-9],[11,-9],[48,-4],[-26,-8],[-43,-12],[1,-39]])seat(x,z,3.3)
  for(const x of [-52,-45,-38,23,30,37])for(const z of [-8,-15,-22]){
    item(x,z,3.6,1.25,.78,oak)
    for(let n=0;n<5;n++)part(x-1.35+n*.67,.92,z,.47,.28,.49,[stone,'#9f6051','#6c898a'][n%3])
  }
  // Foyer-Area sheet, (46,483) to (705,483) on the 760px preview.
  // Registration at the street edge. Seats and levels are estimates of the
  // lower bowls only, never an assertion of the venue's actual seat count.
  const high=6.8,upper={building:id,id:'2F',floorLabel:'2F',revision:1,estimated:true,y:high,
    source:'https://www.npac-ntt.org/venuehire/technical',rooms:[],features:[],
    footprints:[],doors:[],windows:[],furniture:[]}
  plans.push(upper)
  const topObstacles=[]
  function upperPart(x,z,lo,w,h,d,color,kind='',turn=0){
    pieces.push([x,high+lo+h/2,z,w,h,d,color,turn])
    if(!kind)return
    hits.push({x,z,w,d,lo:high+lo,h,turn,kind})
    if(kind==='deck'||kind==='step'||lo>=3.3)return
    const c=Math.cos(turn),s=Math.sin(turn)
    upper.footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
      [x+(u*w*c+v*d*s)/2,z+(v*d*c-u*w*s)/2])})
    topObstacles.push([x,lo,z,w,h,d,turn])
  }
  function slab(x0,x1,z0,z1){
    upperPart((x0+x1)/2,(z0+z1)/2,-.23,x1-x0,.23,z1-z0,'#ddd7ca','deck')
  }
  // Permanent opening over both flights, including the shared landing.
  slab(-61,-20,-72,0)
  slab(-14,54.23,-72,0)
  slab(54.23,57.23,-72,-50.375)
  slab(54.23,57.23,-47.825,0)
  slab(57.23,61,-72,0)
  slab(-20,-14,-72,-11.4)
  slab(-20,-14,-3,0)
  for(const floor of plans){
    floor.rooms.unshift({id:'stair',name:'樓梯',x:-20,z:-11.4,w:6,d:8.4,kind:'stairs'})
    floor.features.push({id:id+'-stairs-'+floor.id,kind:'stairs',name:'樓梯',
      x:floor===plan?-18.5:-15.5,z:-3,to:[floor===plan?'2F':'1F']})
  }
  upperPart(-17,-10.4,-3.6,6,.2,2,stone,'step')
  for(let n=0;n<20;n++)for(const side of [-1,1]){
    const x=-17+1.5*side,z=-3-(n+.5)*.32,y=side<0?(n+1)*.17:high-n*.17
    upperPart(x,z,y-high-.18,2.94,.18,.32,stone,'step')
    upperPart(x,z+.13,y-high,2.93,.006,.043,'#85786a')
    for(const rail of [-1,1]){
      upperPart(x+rail*1.41,z,y-high,.062,1,.32,'#807873','partition')
      upperPart(x+rail*1.41,z,y-high+.98,.11,.08,.34,oak)
    }
  }
  upperPart(-17,-11.4,0,6.1,1.1,.11,charcoal,'partition')
  // West side continues up from 2F. Keep the landing open.
  for(const x of [-20,-14])upperPart(x,-7.2,0,.11,1.08,8.4,charcoal,'partition')
  const bowls=[]
  function auditorium(code,title,cx,cz,turn,half,rows,banks,perBank,depth,tint){
    const c=Math.cos(turn),s=Math.sin(turn)
    const point=(x,z)=>[cx+c*x+s*z,cz-s*x+c*z]
    const inverse=(x,z)=>[(x-cx)*c-(z-cz)*s,(x-cx)*s+(z-cz)*c]
    const rowPitch=1.04,front=-6.5,last=front-rows*rowPitch,back=last-1.9
    const add=(x,z,y,w,h,d,color,kind)=>upperPart(...point(x,z),y,w,h,d,color,kind,turn)
    const corners=[point(-half,back),point(half,back),point(half,depth),point(-half,depth)]
    const left=Math.min(...corners.map(p=>p[0])),low=Math.min(...corners.map(p=>p[1]))
    upper.rooms.push({id:code,name:title,kind:'hall',x:left,z:low,w:Math.max(...corners.map(p=>p[0]))-left,
      d:Math.max(...corners.map(p=>p[1]))-low,points:corners})
    const rise=.15
    const bowl={inverse,title,half,depth,back,level(x,z){
      if(z>=0&&Math.abs(x)<half-2)return .9
      if(z>=-1.8&&z<0&&Math.abs(x)<1.25)return Math.min(6,Math.floor((z+1.8)/.3)+1)*.15
      if(z<front)return Math.min(rows,Math.floor((front-z)/rowPitch)+1)*rise
      return 0
    }}
    bowls.push(bowl)
    for(const side of [-1,1]){
      const x=side*half
      for(const [a,b] of [[back,-5.8],[-2.6,depth]])
        add(x,(a+b)/2,0,.32,11,b-a,tint,'partition')
      add(x,-4.2,3.4,.32,7.6,3.2,tint,'lintel')
      const [px,pz]=point(x,-4.2)
      upper.doors.push([px,pz,3.2,turn+Math.PI/2])
      upper.features.push({kind:'entrance',id:code+'-'+side,name:title,x:px,z:pz,to:[]})
      for(let k=0;k<rows;k+=2){
        const z=front-(k+.5)*rowPitch
        add(x-side*.24,z,rows*rise,.17,6.4,.29,oak)
      }
      add(side*(half-2.65),1,.9,1.28,8.1,1.5,'#352731','partition')
    }
    add(0,back,0,2*half,11,.32,tint,'partition')
    add(0,depth,0,2*half,11,.32,charcoal,'partition')
    add(0,depth/2,0,2*half-4,.9,depth,oak,'deck')
    add(0,depth-.3,.9,2*half-4,8,.19,'#222327','partition')
    add(0,1,9,2*half-4,1.6,.65,tint,'partition')
    for(let k=0;k<6;k++)add(0,-1.65+.3*k,k*.15,2.5,.15,.3,oak,'step')
    add(0,last-.95,rows*rise-.2,2*half,.2,1.9,tint,'deck')
    for(let k=0;k<rows;k++){
      const z=front-(k+.5)*rowPitch,y=(k+1)*rise
      add(0,z,y-.2,2*half,.2,rowPitch,tint,'step')
      for(let m=0;m<banks;m++){
        const x=(m-(banks-1)/2)*(perBank*.57+1.38)
        const w=perBank*.57
        add(x,z,y+.37,w,.15,.49,tint,'furniture')
        add(x,z-.24,y+.14,w,.88,.12,tint,'furniture')
        for(let i=0;i<=perBank;i++)add(x-w/2+i*.57,z,y+.52,.052,.14,.51,oak)
        const [u,v]=point(x,z)
        seats.push({x:u,z:v,w,turn,h:high+y})
      }
    }
  }
  auditorium('ph','中劇院',-35.3,-28.5,Math.PI,13,11,3,10,23,'#305c83')
  auditorium('gt','大劇院',27.9,-30.2,.903,16.5,23,4,10,22,'#912e39')
  upper.rooms.push({id:'foyer',name:'二樓前廳',kind:'hall',x:-61,z:-72,w:122,d:72})
  for(const [x,z] of [[-6,-13],[-10,-36],[-8,-56]]){
    upperPart(x,z,0,.9,1.1,.68,charcoal,'furniture')
    upperPart(x,z,1.1,.87,.09,.65,rim)
    upperPart(x,z-.26,1.19,.83,.38,.1,charcoal)
    upperPart(x,z+.07,1.2,.18,.12,.13,charcoal)
  }
  // NTT visitor B1/B2 maps, BB-Stage section, backstage and rehearsal sheets.
  // The parking deck continues under the plaza. The B1 link to the west
  // stair, stair dimensions, structural spacing and floor heights are inferred.
  
  function floorRecord(id,y){
    const plan={id,building:'q555338',floorLabel:id,revision:1,estimated:true,y,
      source:'https://www.npac-ntt.org/venuehire/technical',rooms:[],features:[],
      footprints:[],doors:[],windows:[],furniture:[]}
    const obstacles=[]
    const room=(id,name,x,z,w,d,kind='hall')=>plan.rooms.push({id,name,x,z,w,d,kind})
    function place(x,z,lo,w,h,d,color,kind){
      pieces.push([x,y+lo+h/2,z,w,h,d,color])
      if(!kind)return
      hits.push({x,z,w,d,lo:y+lo,h,kind})
      if(kind==='deck'||kind==='step'||lo>=2.1||lo+h<=0)return
      obstacles.push([x,lo,z,w,h,d,0])
      plan.footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w/2,z+v*d/2])})
    }
    const wall=(x,z,w,d,h,color=stone)=>place(x,z,0,w,h,d,color,'partition')
    const deck=(a,b,c,d,color=stone)=>place((a+b)/2,(c+d)/2,-.22,b-a,.22,d-c,color,'deck')
    function bench(x,z,w,turn=0){
      place(x,z,.42,w,.1,.53,oak,'furniture')
      for(const s of [-1,1])place(x+s*(w/2-.15),z,0,.14,.42,.46,charcoal,'furniture')
      seats.push({x,z,w,h:y,turn})
    }
    const record={plan,obstacles,room,place,wall,deck,bench}
    return record
  }
  const garage=floorRecord('B1',-3.4),basement=floorRecord('B2',-10.2)
  plans.unshift(basement.plan,garage.plan)
  // Upper and lower flights use the same stair void. West half starts at
  // the lower level, east half returns to the upper level.
  const shaft=[{from:basement,to:garage,n:20},{from:garage,to:{plan},n:10}]
  for(const {from,to,n} of shaft){
    const total=2*n*.17,mid=-28.6-n*.32
    const lower=from.plan.id,upper=to.plan.id
    for(const [floor,x,dest] of [[from.plan,-47.5,upper],[to.plan,-44.5,lower]]){
      floor.features.push({kind:'stairs',id:'q555338-'+floor.id+'-'+dest,name:'樓梯',x,z:-28.6,to:[dest]})
    }
    for(let k=0;k<n;k++)for(const side of [-1,1]){
      const z=-28.6-(k+.5)*.32,x=-46+side*1.5,h=side<0?(k+1)*.17:total-k*.17
      from.place(x,z,h-.17,2.98,.17,.32,stone,'step')
      from.place(x,z+.13,h,2.95,.008,.044,'#a59277')
      from.place(x-side*1.44,z,h,.08,1.02,.32,charcoal,'partition')
      from.place(x-side*1.44,z,h+1.02,.11,.07,.32,oak)
    }
    from.place(-46,(mid-37)/2,total/2-.2,6,.2,mid+37,stone,'step')
    for(const x of [-49,-43])from.wall(x,-32.8,.22,8.4,total)
    from.wall(-46,-37,6,.23,total)
  }
  for(const f of [plan,garage.plan,basement.plan])f.rooms.unshift({id:'west-stair',name:'西側樓梯',x:-49,z:-37,w:6,d:8.4,kind:'stairs'})
  for(const x of [-49,-43])part(x,.57,-32.8,.18,1.14,8.4,charcoal,'partition')
  part(-46,.57,-37,6,1.14,.18,charcoal,'partition')
  part(-47.5,.57,-28.6,3,1.14,.18,charcoal,'partition')
  garage.wall(-46,-28.6,.16,.14,1.1)
  // B1 public parking. Clear pedestrian spine between the two parking banks.
  {
    const {plan,wall,deck,place,room}=garage
    const concrete='#a2a29d',stripe='#eee9ca'
    deck(-49,-43,-28.6,-1,concrete)
    for(const x of [-49,-43])wall(x,-14.8,.23,27.6,3.2)
    deck(-61,61,-1,37,concrete)
    wall(-55,-1,12,.22,3.2)
    wall(9,-1,104,.22,3.2)
    wall(0,37,122,.22,3.2)
    for(const x of [-61,61])wall(x,18,.24,38,3.2)
    place(0,18,3.05,122,.18,38,stone,'deck')
    room('access','無障礙停車位',-1,3,9,5)
    room('family','親子停車位',-14,3,11,5)
    room('west-link','西側走廊',-49,-28.6,6,27.6)
    room('garage','停車場',-61,-1,122,38)
    for(const z of [5.5,17.5,22.5,34])for(const side of [-1,1]){
      for(let k=0;k<=18;k++){
        const x=side*(3+2.8*k)
        place(x,z,.008,.084,.008,4.93,stripe)
        if(k===18)continue
        const a=x+side*1.4
        if(z===5.5&&k<3)place(a,z,.005,2.7,.009,4.86,side>0?'#628cab':'#bc7e92')
        place(a,z+(z===5.5||z===22.5?-1.77:1.77),0,1.64,.115,.19,charcoal,'furniture')
      }
    }
    for(const x of [-53.4,-36.6,-19.8,-3,3,19.8,36.6,53.4])for(const z of [2.85,20,36.5]){
      wall(x,z,.56,.56,3.1,concrete)
      place(x,z,.8,.58,.33,.58,'#d4ae41')
    }
    for(const x of [-48,-32,-16,0,16,32,48])for(const z of [11.5,28.2])
      place(x,z,2.92,1.86,.075,.19,'#fff9dd')
    for(const x of [-1.56,1.56])place(x,19,.015,.12,.012,34,stripe)
    place(-1.25,12,0,.64,1.7,.6,charcoal,'furniture')
    place(-1.25,11.69,.94,.46,.42,.025,'#7fbac0')
  }
  {
    const {room,plan,wall,deck,bench,place}=basement
    deck(-61,54.23,-72,0)
    deck(54.23,57.23,-72,-50.375)
    deck(54.23,57.23,-47.825,0)
    deck(57.23,61,-72,0)
    for(const x of [-60.86,60.86])wall(x,-36,.28,72,9.98)
    wall(0,-71.86,122,.28,9.98)
    wall(0,-.14,122,.28,6.58)
    // Black Box: 17.7 m by 18.2 m, west opening to the outdoor stage
    // remains a closed panel until the exterior excavation is registered.
    const black='#252831'
    room('bb','小劇場',-60.7,-57.7,17.7,18.2)
    wall(-51.85,-57.7,17.7,.25,9.96,black)
    wall(-43,-48.6,.25,18.2,9.96,black)
    wall(-55.55,-39.5,10.3,.25,9.96,black)
    wall(-44.6,-39.5,3.2,.25,9.96,black)
    place(-48.3,-39.5,3.1,4.2,6.86,.25,black,'partition')
    plan.doors.push([-48.3,-39.5,4.2,0])
    place(-60.68,-48.6,0,.13,5.4,12,'#393d40','partition')
    place(-51.85,-48.6,0,17.7,.025,18.2,black)
    for(let k=0;k<8;k++){
      place(-59.4+k*2.1,-48.6,8.52,.12,.16,17.6,charcoal)
      place(-51.85,-56+k*2.1,8.35,17.4,.16,.12,charcoal)
    }
    for(const x of [-45.4,-46.65,-47.9,-49.15])for(const z of [-53.2,-48.6,-44]){
      place(x,z,.41,.54,.11,3.47,'#626571','furniture')
      place(x+.24,z,.12,.09,.91,3.47,black,'furniture')
      seats.push({x,z,w:3.47,h:-10.2,turn:-Math.PI/2})
    }
    room('reading','親子閱讀區',-60,-37,10,10)
    for(const z of [-34,-30])bench(-55,z,3)
    for(const z of [-35,-31,-27]){
      wall(-59.8,z,.57,2.85,1.5,oak)
      for(let j=0;j<4;j++)for(let k=0;k<7;k++)
        place(-59.48,z-1.16+k*.38,.08+j*.35,.1,.27,.33,[rim,'#8e5447','#608e88'][(k+j)%3])
    }
    // Rehearsal wing from sheet C2. North doors open to the cross aisle.
    // Rectangular approximations preserve published floor areas.
    for(const [n,x,w,area] of [[1,-32,14,237],[2,-3,17.5,303],[3,52,14,211]]){
      const d=area/w,z=-.38-d
      room('studio-'+n,'排練室 '+n,x-w/2,z,w,d)
      for(const s of [-1,1]){
        wall(x+s*w/2,z+d/2,.21,d,4.5)
        wall(x+s*(w+2.4)/4,z,(w-2.4)/2,.2,4.5)
      }
      place(x,z,2.6,2.4,1.9,.2,stone,'partition')
      plan.doors.push([x,z,2.4,0])
      place(x,z+d/2,4.5,w,.14,d,stone,'deck')
      place(x,z+d/2,0,w-.2,.03,d-.2,'#cdab7d')
      if(n!==3){
        place(x,-.39,.35,w-.6,2.72,.08,'#9eb2b5')
        place(x,-.73,1.04,w-.6,.068,.08,oak,'furniture')
        for(let i=1;i<w-1;i+=2)place(x-w/2+i,-.44,.36,.038,2.7,.04,charcoal)
      }
      for(let u=0;u<4;u++){
        place(x,z+2.4+u*3.1,4.27,w-1,.08,.08,charcoal)
        place(x,z+2.4+u*3.1,4.14,1.74,.08,.19,'#fff4cf')
      }
    }
    for(const [key,label,x,z,w,d] of [['work','布景修繕區',-30,-33,11,13],['paint','舞台繪景區',36,-52,8,10],['wardrobe','服裝修補暨洗衣房',56,-33,7,11]]){
      room(key,label,x-w/2,z-d/2,w,d)
      wall(x,z-d/2,w,.2,4.5)
      for(const side of [-1,1]){
        wall(x+side*w/2,z,.2,d,4.5)
        wall(x+side*(w+2.4)/4,z+d/2,(w-2.4)/2,.2,4.5)
        place(x+side*(w/2-1.15),z,0,1.55,.9,d*.64,oak,'furniture')
      }
      plan.doors.push([x,z+d/2,2.4,0])
      for(let j=-2;j<=2;j++)place(x-w/2+1,z+j*.89,.9,.62,.45,.64,key==='wardrobe'?rim:charcoal)
    }
  }
  function below(x,z,y){
    if(x> -49&&x< -43&&z<=-28.6&&z> -37){
      for(const {from,n} of shaft){
        const k=Math.min(n-1,Math.floor((-28.6-z)/.32))
        const dy=z<=-28.6-n*.32?n*.17:x< -46?(k+1)*.17:(2*n-k)*.17
        const h=from.plan.y+dy
        if(Math.abs(y-h)<1.12)return {h,room:'西側樓梯',lower:h< -6.8?basement:h< -1.7?garage:null}
      }
      if(y> -1.7)return
    }
    if(y< -6.8&&inside(x,z))return {h:-10.2,lower:basement}
    if(y< -1.7&&y> -6.8&&inGarage(x,z))return {h:-3.4,lower:garage}
  }
  function inGarage(x,z){
    return Math.abs(x)<=61&&z>=-1&&z<=37||x>=-49&&x<=-43&&z>=-37&&z< -1
  }
  // 5FL and 6FL structural levels 22.0 / 27.5 m. Finish datum on
  // the garden is 27.90 m (Tutu section 2019). Mezzanines inferred.
  const decks=[],gardenY=27.9
  function level(label,y){
    const record=floorRecord(label,y)
    plans.push(record.plan)
    record.plan.source='https://www.npac-ntt.org/en/blog/c-zLZ2eQl09ki'
    record.bounds=[]
    function slab(a,b,c,d,col){
      record.bounds.push([a,b,c,d])
      record.deck(a,b,c,d,col)
    }
    const mezz=y<22,left=mezz?-21.5:-61,right=mezz?-9:61
    const finish=y===gardenY?'#c7c3ad':stone
    slab(left,-20,-72,0,finish)
    slab(-20,-14,-72,-11.4,finish)
    slab(-20,-14,-3,0,finish)
    if(y!==gardenY)slab(-14,right,-72,0,finish)
    else{
      // Open well for the 5F spiral. Preserve both landings.
      slab(-14,-2.5,-72,0,finish)
      slab(-2.5,6.5,-72,-11,finish)
      slab(-2.5,6.5,-2,0,finish)
      slab(6.5,61,-72,0,finish)
    }
    record.room('stairs','樓梯',-20,-11.4,6,8.4,'stairs')
    decks.push(record)
    return record
  }
  const mezz1=level('3F',12),mezz2=level('4F',17),gallery=level('5F',22),garden=level('6F',gardenY)
  for(const floor of [mezz1,mezz2]){
    const {wall,place,room,bench}=floor
    wall(-21.5,-36,.14,72,1.17,charcoal)
    wall(-9,-33.25,.14,66.5,1.17,charcoal)
    wall(-9,-71,.14,2,1.17,charcoal)
    floor.plan.doors.push([-9,-68.25,3.5,Math.PI/2])
    room('landing','前廳',-21.5,-48,12.5,48)
    room('equipment','設備室',-21.5,-72,12.5,12)
    room('service','工作室',-21.5,-60,12.5,12)
    for(const z of [-60,-48]){
      for(const x of [-19,-11.5])wall(x,z,5,.18,4.75)
      place(-15.25,z,2.45,2.5,2.3,.18,rim,'partition')
      floor.plan.doors.push([-15.25,z,2.5,0])
    }
    for(const x of [-19.5,-11])for(const z of x===-11?[-64,-61.75]:[-64,-68])wall(x,z,1.6,2.1,2.3,charcoal)
    for(const z of [-20,-32,-45])bench(-18.6,z,3.3)
    for(const x of [-18.7,-11.7]){
      place(x,-55,0,2,.78,1.3,oak,'furniture')
      place(x,-55,.78,.85,.55,.11,charcoal)
    }
  }
  const wingRooms=[]
  const secondWing={plan:upper,place:upperPart,
    wall:(x,z,w,d,h,c)=>upperPart(x,z,0,w,h,d,c,'partition'),
    room:(id,name,x,z,w,d)=>wingRooms.push({id,name,x,z,w,d,kind:'hall'})}
  // NTT drawing 20-D-2, A3 1:100, stage right. Coordinates measured
  // from a 1120 px high rendering. EV-B and EV14 align between sheets.
  // Heights, furniture geometry and the link to the stair core inferred.
  for(const f of [secondWing,mezz1,mezz2]){
    const second=f===secondWing,third=f===mezz1,{place,room,wall,plan}=f
    const ox=second?967:third?775:706,oy=second?50:third?140:652,unit=.0375
    const X=u=>61+(u-ox)*unit,Z=v=>-65.3+(v-oy)*unit
    const left=X(third?112:152),end=Z(oy+398),plaster='#d6c8b8'
    plan.revision=2
    function extend(a,b,c,d){
      f.bounds.push([a,b,c,d])
      f.deck(a,b,c,d,'#a39787')
    }
    if(!second){
    extend(-9,36,-70,-66.5)
    extend(33,36,-66.5,end)
    extend(36,57.32,-66.5,end)
    extend(57.32,61,-66.5,-52.36)
    f.bounds.push([57.32,61,-52.36,-51.76])
    place(59.16,-52.06,-.18,3.68,.18,.6,stone,"step")
    // Left end of the service passage opens onto the original core.
    wall(13.5,-70,45,.14,3.7)
    wall(12,-66.5,42,.14,3.7)
    wall(33,(end-66.5)/2,.14,end+66.5,3.7)
    wall(42.07,end,18.14,.14,3.7)
    wall(48.5,-66.5,25,.14,3.7)
    wall(61,(end-66.5)/2,.14,end+66.5,3.7)
    room('staff-link','後台通道',-9,-70,45,3.5)
    room('staff-turn','後台通道',33,-66.5,left-33,end+66.5)
    }
    const h=(a,b,v)=>wall(X((a+b)/2),Z(v),(b-a)*unit,.115,3.55,plaster)
    const v=(u,a,b)=>wall(X(u),Z((a+b)/2),.115,(b-a)*unit,3.55,plaster)
    const tag=(key,name,a,b,c,d)=>room(key,name,X(a),Z(c),(b-a)*unit,(d-c)*unit)
    function door(u,t,span,side=false){
      const x=X(u),z=Z(t),w=span*unit
      plan.doors.push([x,z,w,side?Math.PI/2:0])
      place(x,z,2.27,side?.13:w,1.28,side?w:.13,plaster,'partition')
      for(const s of [-1,1])place(x+(side?0:s*w/2),z+(side?s*w/2:0),0,.09,2.27,.09,oak)
    }
    // Dressing tables, lit mirrors, padded chairs and rolling rails.
    function vanity(a,b,t,n){
      const z=Z(t)+.38
      for(let j=0;j<n;j++){
        const x=X(a+(b-a)*(j+.5)/n),w=(b-a)*unit/n-.04
        place(x,z,.72,w,.085,.63,oak,'furniture')
        for(const s of [-1,1])place(x+s*(w/2-.064),z,0,.08,.72,.52,charcoal)
        place(x,z-.26,.86,w-.15,1.02,.065,'#aec7c8')
        place(x,z-.16,1.92,w-.08,.065,.11,'#fff1c8')
        for(const s of [-1,1])place(x+s*(w/2-.07),z-.2,.91,.055,.91,.055,'#fff2d1')
        place(x,z+.82,.39,.51,.12,.48,'#783d47','furniture')
        place(x,z+1.035,.45,.51,.48,.07,'#783d47','furniture')
        place(x,z+.82,0,.095,.39,.095,charcoal)
        place(x,z+.82,0,.4,.04,.4,charcoal)
        seats.push({x,z:z+.82,w:.51,h:plan.y,turn:Math.PI,pad:.51})
      }
    }
    function rack(u,t){
      const x=X(u),z=Z(t)
      place(x,z,.07,.51,.09,1.39,charcoal,'furniture')
      place(x,z,1.58,.06,.053,1.32,rim)
      for(const s of [-1,1]){
        place(x,z+s*.635,.14,.05,1.45,.05,rim)
        for(const i of [-1,1])place(x+i*.19,z+s*.62,0,.09,.1,.08,charcoal)
      }
      place(x,z,.36,.51,1.11,1.04,'#465063','furniture')
      for(let i=0;i<5;i++)place(x,z-.44+i*.22,1.45,.48,.13,.046,oak)
    }
    function shower(u,t){
      const x=X(u),z=Z(t)
      place(x,z,0,.86,.036,.84,'#c5d0cb')
      place(x,z-.32,.82,.04,1.33,.04,rim)
      place(x,z-.22,2.14,.15,.04,.22,rim)
      place(x+.44,z,0,.05,1.97,.86,'#a2b5ba','partition')
      place(x,z, .036,.125,.006,.125,charcoal)
    }
    function mirror(u,t){
      const x=X(u),z=Z(t)
      place(x,z,.06,.08,1.95,.71,oak,'furniture')
      for(const i of [-1,1])place(x+i*.046,z,.14,.016,1.78,.62,'#aec7c8')
    }
    function screen(u,t){
      const x=X(u),z=Z(t)
      place(x,z,2.08,1.02,.61,.09,charcoal)
      place(x,z+.055,2.13,.91,.51,.016,'#283c46')
      place(x+.68,z,2.16,.18,.32,.16,'#272628')
    }
    function basin(u,t){
      const x=X(u),z=Z(t)
      place(x,z,0,.58,.81,.42,'#d7d2ca','furniture')
      place(x,z,.81,.61,.1,.46,'#edf0ec')
      place(x,z-.13,.9,.05,.16,.05,rim)
    }
    function wc(u,t){
      const x=X(u),z=Z(t)
      place(x,z,0,.43,.43,.62,'#e9e9e5','furniture')
      place(x,z-.26,.42,.46,.4,.14,'#f8f6ec','furniture')
      place(x,z+.02,.43,.34,.038,.4,'#afbabb')
    }
    if(second){
      // Grand Theater sheet 19-D-1, stage right. G8 is not on the plan.
      // Adjustment of door widths, wall chords and furnishings inferred.
      function chord(a,b,u,v){
        const dx=(u-a)*unit,dz=(v-b)*unit
        upperPart(X((a+u)/2),Z((b+v)/2),0,Math.hypot(dx,dz)+.045,3.55,.13,plaster,'partition',-Math.atan2(dz,dx))
      }
      const poly=(ps)=>ps.slice(1).forEach(([x,z],j)=>chord(...ps[j],x,z))
      h(190,957.4,50)
      h(190,204,159);h(235,335,159);door(219.5,159,31)
      v(190,50,159)
      tag('chair-store','座椅儲藏室',190,326,50,159)
      for(const u of [211,239,267,295])for(const t of [68,92]){
        const x=X(u),z=Z(t)
        place(x,z,0,.66,.14,.69,charcoal,'furniture')
        for(let k=0;k<4;k++)place(x,z,.2+.15*k,.52,.095,.53,'#645567','furniture')
        place(x,z-.25,.24,.52,.87,.055,'#645567','furniture')
      }
      // Outer return and two recessed double entrances.
      poly([[344,50],[341,117],[351,174],[371,221],[407,257],[448,280],[484,290],[529,299]])
      poly([[599,314],[675,317],[768,312]])
      poly([[840,303],[888,296],[957.4,283]])
      for(const [a,b,t] of [[529,599,286],[768,840,279]]){
        // Leave the actual door opening free. Wall above only.
        door((a+b)/2,t,b-a)
        v(a,t,316);v(b,t,316)
      }
      h(392,456,453);door(484,453,56);h(512,704,453);v(704,448,453)

      v(173,159,186);v(173,232,310);door(173,209,46,true)
      poly([[173,310],[233,321],[290,339],[337,367],[369,403],[392,453]])
      tag('service-hall','後台走廊',173,967,159,453)
      const edges=[344,483,564,645,726,806,886,967]
      for(let n=1;n<=7;n++){
        const a=edges[n-1],b=edges[n],left=n%2===1&&n!==7
        const outer=left?b:a,inner=outer+(left?-47:n===7?42:47)
        const low=Math.min(inner,outer),right=Math.max(inner,outer)
        if(n>1)v(a,50,231)
        // Private toilet and shower on the paired wet wall.
        h(low,right,159);h(low,right,231)
        v(inner,159,174);v(inner,204,231);door(inner,189,30,true)
        
        const wetX=outer+(left?-12:12)
        wc(wetX,172);basin(inner+(left?11:-11),168)
        shower(wetX-2,218)
        if(left)h(low,low+19,204)
        else h(right-19,right,204)
        tag('ensuite'+n,'衛浴 G'+n,low,right,159,231)
        tag('G'+n,'化妝室 G'+n,a,b,50,n===1||n===7?286:231)
        const start=n===1?354:a+4
        vanity(start,n===7?954:b-4,50,n===1?3:2)
        screen((a+b)/2,54)
        rack(outer+(left?-8:8),128)
        mirror(outer+(left?-3:3),82)
        if(n>1&&n<7){
          const entry=left?(a+inner)/2:(b+inner)/2
          door(entry,231,Math.abs(inner-(left?a:b)))
        }
      }
      v(483,231,233);v(483,264,290);door(483,248.5,31,true)
      v(886,231,233);v(886,264,296);door(886,248.5,31,true)
      // Upright in G1, per the venue equipment inventory. Silent prop.
      const px=X(365),pz=Z(147),black='#25212a',ivory='#ece4cc'
      function piano(dx,y,dz,w,h,d,c,kind){
        upperPart(px+dx,pz+dz,y,w,h,d,c,kind)
      }
      piano(0,0,0,.38,1.3,1.53,black,'furniture')
      piano(.31,.69,0,.34,.08,1.51,black,'furniture')
      piano(.195,.83,0,.047,.29,.75,'#463837')
      piano(.245,.826,0,.115,.028,.83,'#57444a')
      piano(.025,1.30,0,.47,.034,1.55,'#423b42')
      piano(.201,1.224,0,.032,.014,1.49,'#b5935b')
      piano(.198,.598,0,.031,.023,1.43,'#51444b')
      piano(.215,.011,0,.075,.046,1.51,'#413840')
      piano(.465,.718,0,.032,.044,1.34,'#46414a')
      for(const side of [-1,1]){
        piano(.212,0,side*.729,.08,1.3,.042,'#40353c')
        piano(.367,.061,side*.704,.097,.024,.097,'#c6a265')
      }
      for(const s of [-1,1]){
        piano(.36,0,.704*s,.09,.69,.093,black,'furniture')
        piano(.24,.755,.707*s,.45,.07,.103,black)
      }
      for(let i=0;i<52;i++){
        const z=(25.5-i)*.024
        piano(.365,.77,z,.206,.022,.023,ivory)
        if(i<51&&![1,4].includes(i%7))piano(.316,.792,z-.012,.11,.026,.014,black)
      }
      for(const z of [-.07,0,.07])piano(.243,.07,z,.105,.025,.04,'#c59b4a')
      piano(.96,.391,0,.39,.12,.69,black,'furniture')
      for(const s of [-1,1])piano(.96,0,.26*s,.33,.391,.056,black,'furniture')
      seats.push({x:px+.96,z:pz,w:.69,h:high,turn:-Math.PI/2,pad:.511})
      continue
    }
    h(third?112:152,ox,oy)
    if(third){
      // G9 through G12. Stepped segments approximate the curved wall.
      v(112,140,407);v(112,447,538);door(112,427,40,true)
      v(200,140,286);h(200,224,286);v(224,286,344)
      h(224,265,344);v(265,344,376);h(265,344,376)
      v(344,140,340);door(344,358,36,true)
      v(478,140,388);v(611,140,334);door(611,352,36,true)
      h(344,398,328);v(398,328,340);door(398,358,36,true)
      v(398,376,388);h(398,558,388);v(558,370,388)
      door(558,352,36,true);v(558,314,334);h(558,611,314)
      h(611,ox,370)
      for(const [i,a,b,u,t] of [[9,200,344,324,243],[10,344,478,459,273],[11,478,611,499,278],[12,611,775,752,268]]){
        tag('G'+i,'化妝室 G'+i,a,b,140,i===9?376:i===12?370:388)
        vanity(a+9,b-9,140,4);rack(u,t);screen((a+b)/2,144);mirror(i===9||i===11?a+3:b-3,209)
      }
      tag('wash','共用衛浴',152,344,382,494)
      h(152,344,382);v(152,382,494)
      v(344,376,494);h(152,278,494);h(316,344,494);door(297,494,38)
      for(const u of [166,189,212])wc(u,396)
      for(const u of [240,271,301])basin(u,395)
      v(250,404,438);h(251,294,438);shower(169,469);shower(202,469)
      tag('rear-aisle','後台走廊',344,ox,388,538)
    }else{
      v(152,652,1015);door(152,1033,36,true)
      v(302,652,904);v(518,652,895);v(409,652,761)
      h(152,252,904);door(277,904,50);h(518,518+3,895)
      door(543,895,44);h(565,706,895)
      v(378,761,792);v(441,761,792);h(302,343,761);h(476,518,761);v(409,761,792)
      v(378,792,835);v(378,877,917)
      v(441,792,835);v(441,877,917)
      door(378,856,42,true);door(441,856,42,true)
      h(302,374,792);h(445,518,792)
      door(391.5,792,35);door(427,792,36)
      door(360.5,761,35);door(458.5,761,35)
      h(302,378,917);h(441,518,917)
      for(const [i,a,b,u,t] of [[13,152,302,173,816],[14,302,409,314,735],[15,409,518,506,735],[16,518,706,682,811]]){
        tag('G'+i,'化妝室 G'+i,a,b,652,i===13?904:i===16?895:761)
        vanity(a+6,b-6,652,i===13||i===16?4:2);rack(u,t);screen((a+b)/2,656);mirror(i===13||i===14?a+3:b-3,712)
      }
      for(const [i,u] of [[14,302],[15,441]]){
        tag('bath'+i,'化妝室衛浴 G'+i,u,u+76,761,792)
        wc(u+(i===14?11:65),774)
        tag('shared'+i,'共用衛浴',u,u+76,792,917)
        wc(u+(i===14?12:64),834);basin(u+38,902);shower(u+37,806)
      }
      tag('rear-aisle','後台走廊',152,706,917,1050)
    }
    tag('lobby','後台',third?112:152,ox,oy,oy+398)
  }
  // Specific rooms take priority over broader circulation rectangles.
  upper.rooms.splice(1,0,...wingRooms.filter(p=>p.id.startsWith('ensuite')),
    ...wingRooms.filter(p=>!p.id.startsWith('ensuite')))
  // Stage-right core. Dressing Room sheets 19-D-1 and 20-D-2,
  // registered at the EV-B / EV14 wall. Tread count, landings, heights
  // and outer service wall are estimated. EV-B stays closed.
  const serviceFlights=[],serviceWest=57.32,serviceEast=60.64
  const stairEdge=-51.76,turnEdge=-47.6,endEdge=-46.04
  const staff=[secondWing,mezz1,mezz2],lanes=[58.15,59.81]
  for(const [i,f] of staff.entries()){
    const {plan:p,place,wall}=f,finish='#d4c7b6'
    p.revision=3
    const ceiling=i<2?staff[i+1].plan.y-p.y:22-p.y
    p.rooms.unshift({id:'east-stair',name:'後台樓梯',kind:'stairs',
      x:serviceWest,z:-53.5,w:serviceEast-serviceWest,d:endEdge+53.5})
    p.rooms.unshift({id:'east-lobby',name:'後台電梯廳',kind:'hall',
      x:51.14,z:-53.5,w:serviceWest-51.14,d:3.125})
    // Keep the west side of the upper landing closed up to the door.
    wall(serviceWest,(endEdge-53.5)/2,.14,endEdge+53.5,ceiling,finish)
    wall(58.98,endEdge,3.32,.14,ceiling,finish)
    wall(57.9,-53.5,1.16,.14,ceiling,finish)
    place(59.56,-53.5,2.4,2.16,ceiling-2.4,.14,finish,'partition')
    p.doors.push([59.56,-53.5,2.16,0])
    for(const x of [58.49,60.59])place(x,-53.5,0,.08,2.4,.18,rim,'partition')
    if(i===0||i===2){
      const x=lanes[i===0?0:1]
      wall(x,stairEdge,1.65,.12,1.05,charcoal)
      place(x,stairEdge,1.05,1.65,.065,.14,oak)
    }
    for(const [x,span,d] of [[52.67,3.06,3.73]]){
      const face=-50.375,w=1.1
      wall(x,face,span,.14,ceiling,finish)
      wall(x,face+d,span,.14,ceiling,finish)
      for(const s of [-1,1]){
        if(span>3)
          wall(x+s*(span/2-.06),face+d/2,.14,d,ceiling,finish)
        place(x+s*(w+.014)/4,face-.097,0,w/2-.014,2.1,.05,'#888f90')
        place(x+s*(w/2+.04),face-.117,0,.078,2.3,.095,charcoal)
      }
      place(x,face-.12,2.15,w+.15,.11,.085,charcoal)
      place(x,face-.093,2.46,.43,.17,.053,'#31383a')
      place(x+w/2+.24,face-.105,.98,.145,.31,.047,rim)
    }
    if(i===2)continue
    const target=staff[i+1],N=16,rise=(target.plan.y-p.y)/(2*N)
    const tread=(turnEdge-stairEdge)/N
    serviceFlights.push({start:f,target,from:p.y,to:target.plan.y,N,tread,rise})
    for(const [a,b,x] of [[p,target.plan,lanes[1]],[target.plan,p,lanes[0]]])
      a.features.push({id:id+'-east-'+a.id+'-'+b.id,kind:'stairs',
        name:'後台樓梯',x,z:stairEdge,to:[b.id]})
    place(58.98,(turnEdge+endEdge)/2,rise*N-.18,3.32,.18,endEdge-turnEdge,stone,'step')
    for(let k=0;k<N;k++)for(const [lane,x] of lanes.entries()){
      const z=stairEdge+(k+.5)*tread,y=(lane?k+1:2*N-k)*rise
      place(x,z,y-.18,1.66,.18,tread,stone,'step')
      place(x,z+(lane?-1:1)*(tread/2-.024),y+.002,1.57,.004,.038,'#795f47')
      // Contact volumes sit at tread elevation. Do not include sloping
      // rails as full-height map walls on the floor below.
      for(const side of [-1,1]){
        const u=x+side*.768
        pieces.push([u,p.y+y+.49,z,.046,.98,.049,charcoal])
        pieces.push([u,p.y+y+.99,z,.067,.068,tread+.005,oak])
        hits.push({x:u,z,w:.07,d:tread,lo:p.y+y,h:1.03,kind:'partition'})
      }
    }
    for(const level of [p,target.plan]){
      if(level.features.filter(t=>t.name==='後台樓梯').length>1)continue
      level.footprints.push({kind:'partition',points:[[58.88,stairEdge],[59.08,stairEdge],[59.08,turnEdge],[58.88,turnEdge]]})
    }
  }
  function serviceAt(x,z,y){
    for(const f of serviceFlights){
      const k=Math.min(f.N-1,Math.floor((z-stairEdge)/f.tread))
      const h=z>=turnEdge?(f.from+f.to)/2:x>58.98?f.from+(k+1)*f.rise:f.to-k*f.rise
      if(Math.abs(y-h)<.85){
        const current=h<(f.from+f.to)/2?f.start:f.target
        return {h,room:'後台樓梯',upper:true,lower:current===secondWing?null:current}
      }
    }
  }
  const flights=[]
  for(const [n,target] of decks.entries()){
    const start=n===0?{plan:upper}:decks[n-1]
    const from=start.plan.y,to=target.plan.y,N=Math.ceil((to-from)/.34)
    const tread=6.4/N,rise=(to-from)/(2*N)
    flights.push({from,to,N,tread,rise,start,target})
    for(const [p,q,x] of [[start.plan,target.plan,-18.5],[target.plan,start.plan,-15.5]])
      p.features.push({id:id+'-'+p.id+'-'+q.id,kind:'stairs',name:'樓梯',x,z:-3,to:[q.id]})
    const {place}=target
    place(-17,-10.4,(from-to)/2-.2,6,.2,2,stone,'step')
    for(let k=0;k<N;k++)for(const side of [-1,1]){
      const x=-17+1.5*side,z=-3-tread*(k+.5),v=side<0?from-to+(k+1)*rise:-k*rise
      place(x,z,v-.18,2.94,.18,tread,stone,'step')
      for(const s of [-1,1]){
        place(x+1.41*s,z,v,.065,1,tread,charcoal,'partition')
        place(x+1.41*s,z,v+1,.1,.058,tread,oak)
      }
    }
    for(const x of [-20,-14])place(x,-7.2,0,.13,1.1,8.4,charcoal,'partition')
    place(-17,-11.4,0,6.1,1.1,.12,charcoal,'partition')
  }
  garden.wall(-18.5,-3,3,.13,1.1,charcoal)
  const coils=36,arc=5*Math.PI/3,first=Math.PI/6
  const helix=(t,r)=>[2+r*Math.sin(t),-6.5+r*Math.cos(t)]
  const spun=(x,z,lo,w,h,d,color,turn,kind)=>{
    pieces.push([x,lo+h/2,z,w,h,d,color,turn])
    if(kind)hits.push({x,z,w,d,lo,h,kind,turn})
  }
  for(let n=0;n<coils;n++){
    const t=first+(n+.5)*arc/coils,h=22+5.9*(n+1)/coils
    // Wedge approximated by three overlapping strips in radial bands.
    for(const r of [2.03,2.81,3.59])spun(...helix(t,r),h-.175,r*arc/coils+.055,.175,.81,rim,t,'step')
    for(const r of [1.66,3.98]){
      spun(...helix(t,r),h,.055,1.04,.06,charcoal,t,'partition')
      spun(...helix(t,r),h+1.04,r*arc/coils+.04,.085,.105,oak,t,'partition')
    }
  }
  garden.place(.55,-3.08,-.18,2.05,.18,2.2,rim,'deck')
  for(const x of [-2.5,6.5])garden.wall(x,-6.5,.09,9,1.08,charcoal)
  garden.wall(2,-11,9,.1,1.08,charcoal)
  for(const x of [-1.5,4.04])garden.wall(x,-2,x<0?2.02:4.94,.1,1.08,charcoal)
  for(const f of [gallery,garden]){
    f.room('spiral','螺旋樓梯',-2.5,-11,9,9,'stairs')
    f.plan.features.push({id:id+'-spiral-'+f.plan.id,kind:'stairs',name:'螺旋樓梯',
      x:f===gallery?3.45:.55,z:-2,to:[f===gallery?'6F':'5F']})
  }
  const curved=[]
  function ring(x,z,rx,rz,y,profile,tint){
    const point=(a,[r,h])=>[x+rx*r*Math.cos(a),y+h,z+rz*r*Math.sin(a)]
    for(let k=0;k<36;k++){
      const a=k*Math.PI/18,b=(k+1)*Math.PI/18
      for(let i=1;i<profile.length;i++){
        const p=profile[i-1],q=profile[i]
        curved.push([point(a,p),point(a,q),point(b,q),point(b,p),tint])
      }
    }
  }
  {
    const {place,wall,room,bench}=gallery
    room('tutu','凸凸廳',-20,-58,22,42)
    room('caves','雙曲牆',23,-13,24,13)
    room('cafe','餐廳',-58,-24,35,24)
    room('shop','商店',7,-32,22,27)
    room('back','工作區',-61,-72,122,14)
    // Gallery edges taper at eye level and widen into the ceiling.
    for(const side of [-1,1])for(let n=0;n<21;n++){
      const z=-57+n*2,x=-9+side*(8.1+1.16*Math.cos(n*.46))
      if(n===16||n===17)continue
      wall(x,z,.41,2.11,5.68,rim)
      for(let k=0;k<4;k++)place(x-side*.14*k,z,4.15+.37*k,.52+.36*k,.38,2.13,shell)
    }
    for(const z of [-50,-38,-26]){
      bench(-9,z,3.6)
      for(const s of [-1,1])place(-9+s*5,z,0,1.32,1.05,1.32,stone,'furniture')
    }
    for(const x of [-51,-44,-37,-30])for(const z of [-17,-10,-4]){
      place(x,z,0,2.05,.78,1.1,oak,'furniture')
      for(const s of [-1,1])bench(x,z+s*1.09,1.9,s===1?Math.PI:0)
    }
    for(const x of [12,18,24])for(const z of [-24,-17,-10]){
      place(x,z,0,3.4,.82,1.3,oak,'furniture')
      for(let j=-2;j<=2;j++)place(x+j*.57,z,.82,.4,.32,.5,j%2?rim:charcoal)
    }
    for(const x of [30,42]){
      ring(x,-6,2.7,2.2,22,[[1,0],[.65,1.2],[.5,3],[.66,4.6],[1,5.68]],rim)
      wall(x,-6,1.9,1.5,5.66,rim)
    }
  }
  const beds=[]
  {
    const {wall,place,room,bench}=garden
    room('cafe','咖啡廳',7,-14,16,14)
    room('plant-west','機房',-46,-46,24,16)
    room('plant-east','機房',24,-42,21,20)
    room('sky','空中花園',-61,-72,122,72)
    for(const z of [-71.8,-.2])wall(0,z,122,.32,1.25,shell)
    for(const x of [-60.8,60.8])wall(x,-36,.32,72,1.25,shell)
    for(const [x,z,w,d] of [[-34,-38,24,16],[34.5,-32,21,20]]){
      for(const s of [-1,1])wall(x+s*w/2,z,.23,d,4.1,frameColor)
      wall(x,z-d/2,w,.24,4.1,frameColor)
      for(const s of [-1,1])wall(x+s*(w+2.2)/4,z+d/2,(w-2.2)/2,.24,4.1,frameColor)
      place(x,z+d/2,2.5,2.2,1.6,.24,frameColor,'partition')
      garden.plan.doors.push([x,z+d/2,2.2,0])
      place(x,z,3.86,w,.24,d,frameColor,'deck')
      for(const s of [-1,1])for(const t of [-1,1]){
        wall(x+s*5,z+t*3,3.1,2.3,2.22,charcoal)
        for(let k=0;k<7;k++)place(x+s*5,z+t*3+1.17,.4+k*.22,2.71,.08,.12,shell)
      }
    }
    // Plan-aligned planted islands and flared service cowls.
    for(const [x,z,w,d] of [[-32,-61,8,6],[1,-62,7,6],[29,-53,9,4],
      [-53,-38,4,7],[-50,-18,4,6],[-28,-7,6,4],[-18,-19,5,5],
      [-6,-43,4,6],[6,-24,5,3],[54,-30,4,6],[36,-7,5,3]]){
      beds.push([x,z,w,d])
      ring(x,z,w,d,gardenY,[[1,0],[1,.24],[.001,.24]],'#6e9252')
      ring(x,z,w*.59,d*.59,gardenY,[[1,.24],[.79,.65],[.64,1.22],[.51,2.54],[.49,3],[.45,3],[.45,2.85]],rim)
      ring(x,z,w*.59,d*.59,gardenY,[[.45,2.85],[.001,2.85]],charcoal)
      wall(x,z,w*.35,d*.35,2.7,frameColor)
    }
    for(const x of [10,15,20])for(const z of [-4,-10]){
      place(x,z,0,1.6,.76,1,oak,'furniture')
      bench(x,z+1.06,1.5,Math.PI)
    }
    for(const [x,z] of [[-33,-24],[-7,-18],[11,-39],[32,-16]])bench(x,z,3)
  }
  // A narrow threshold fans out into two roof walks. The path centrelines
  // are fitted to the 6F visitor diagram, not measured edge surveys.
  const walks=[[[.55,-4.1],[.55,-1.15],[-6,-1.15],[-6,-13],[.3,-17],[-1.4,-24],[.3,-33],[2,-47],[14,-49],[31,-47],[49,-44],[48,-20],[32,-13],[22,-16],[12,-19],[.3,-17]],
    [[.3,-33],[-10,-30],[-16,-29],[-22,-25],[-26,-21],[-40,-22],[-48,-28],[-48,-46],[-40,-52],[-18,-50],[-10,-53],[-3,-52],[2,-47]],
    [[-6,-1.15],[-15.5,-1.15],[-15.5,-3]]]
  const paths=[]
  for(const [j,line] of walks.entries()){
    const normal=([a,b],[x,z])=>{
      const length=Math.hypot(x-a,z-b)
      return [(b-z)/length,(x-a)/length]
    }
    const edges=line.map(([x,z],k)=>{
      const v=k?normal(line[k-1],line[k]):normal(line[0],line[1])
      const u=k<line.length-1?normal(line[k],line[k+1]):v
      const width=(z> -5 ? .64 : .88)/(1+u[0]*v[0]+u[1]*v[1])
      return [-1,1].map(s=>[x+s*width*(u[0]+v[0]),gardenY+.018+.003*j,z+s*width*(u[1]+v[1])])
    })
    for(let k=1;k<edges.length;k++){
      const [a,b]=edges[k-1],[c,d]=edges[k]
      curved.push([a,b,d,c,'#efe9d8'])
      paths.push([a,b,d,c])
    }
  }
  function pavedTop(x,z){
    for(const points of paths){
      let inside=false
      for(let i=0,j=3;i<4;j=i++){
        const [a,,b]=points[j],[c,,d]=points[i]
        if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))inside=!inside
      }
      if(inside)return points[0][1]
    }
    return gardenY
  }
  function climb(x,z,y){
    if(x> -20&&x< -14&&z<=-3&&z> -11.4){
      for(const f of flights){
        const n=Math.min(f.N-1,Math.floor((-3-z)/f.tread))
        const h=z<=-9.4?(f.from+f.to)/2:x< -17?f.from+(n+1)*f.rise:f.to-n*f.rise
        if(Math.abs(y-h)<1.16)return {h,room:'樓梯',upper:true,lower:h<(f.from+f.to)/2?(f.start.plan===upper?null:f.start):f.target}
      }
    }
    if(y>20&&x>=-2.5&&x<=6.5&&z>=-11&&z<=-2){
      const r=Math.hypot(x-2,z+6.5),t=(Math.atan2(x-2,z+6.5)+Math.PI*2)%(Math.PI*2)
      if(r>=1.63&&r<=4&&t>=first&&t<=first+arc){
        const h=22+5.9*Math.min(coils,Math.floor((t-first)*coils/arc)+1)/coils
        if(Math.abs(h-y)<1.12)return {h,room:'螺旋樓梯',lower:h<25?gallery:garden}
      }
      if(y>26.5&&x>=-.475&&x<=1.575&&z>=-4.18)return {h:pavedTop(x,z),lower:garden}
    }
    for(const f of decks){
      if(Math.abs(f.plan.y-y)>1.22||!f.bounds.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d))continue
      const planted=f===garden&&beds.some(([a,b,w,d])=>((x-a)/w)**2+((z-b)/d)**2<1)
      return {h:f===garden?(planted?gardenY+.24:pavedTop(x,z)):f.plan.y,lower:f}
    }
  }
  // NTT Grand Theater technical specifications, p.3 loading plan. EV14
  // opens toward the loading area at B2. The dressing-room plans show
  // the opposite face at 2F, 3F and 4F. No other stops are assumed.
  const carId='q555338-ev14',levels=[basement.plan,upper,mezz1.plan,mezz2.plan]
  const shaftX=55.73,faceZ=-50.375,rearZ=-47.825
  const inShaft=(x,z)=>Math.abs(x-shaftX)<1.5&&z>faceZ&&z<rearZ
  let car,trip
  for(const p of levels){
    const rear=p===basement.plan,z=rear?rearZ:faceZ
    p.features.push({id:carId,name:'EV14',kind:'lift',x:shaftX,z,liftDir:rear?1:-1,
      shaftClear:true,to:levels.filter(q=>p!==q).map(q=>q.id)})
    p.doors.push([shaftX,z,1.56,0])
    const list=rear?basement.obstacles:p===upper?topObstacles:p===mezz1.plan?mezz1.obstacles:mezz2.obstacles
    function mark(x,z,w,d){
      list.push([x,0,z,w,2.56,d,0])
      p.footprints.push({kind:'partition',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w/2,z+v*d/2])})
    }
    for(const s of [-1,1]){
      mark(shaftX+1.44*s,faceZ+1.275,.12,2.55)
      mark(shaftX+1.11*s,z,.66,.15)
    }
    mark(shaftX,rear?faceZ:rearZ,2.8,.12)
  }
  // B2 EV-B has a deeper car and a 1.10 m opening on the loading side.
  // Its interior remains sealed across the unserved interstitial levels.
  for(const x of [51.2,54.14])basement.wall(x,-48.51,.12,3.73,17,stone)
  for(const z of [faceZ,-46.645])basement.wall(52.67,z,3.06,.14,17,stone)
  for(const side of [-1,1]){
    basement.place(52.67+side*.278,-46.55,0,.543,2.1,.045,'#888f90')
    basement.place(52.67+side*.59,-46.53,0,.08,2.2,.095,charcoal)
  }
  basement.place(52.67,-46.53,2.15,1.26,.11,.085,charcoal)
  basement.place(shaftX,faceZ+1.275,-.39,3,.20,2.55,charcoal,'deck')
  mezz2.place(shaftX,faceZ+1.275,3.67,3,.15,2.55,stone,'deck')
  // Only the loading side is served at B2. Back the inactive landing
  // doors with a solid return. No shaft travel from the ground floor.
  basement.wall(shaftX,faceZ-.24,3,.14,2.65,stone)
  basement.place(shaftX,rearZ+.16,.002,1.55,.012,.31,rim)
  basement.room('ev14-loading','EV14 卸貨區',54.23,rearZ,3,3.2)
  for(const s of [-1,1])basement.wall(shaftX+s*1.44,faceZ-.125,.12,.25,2.65,stone)
  // A floor cut with no door must still be readable on the map.
  plan.footprints.push({kind:'partition',points:[[54.23,faceZ],[57.23,faceZ],[57.23,rearZ],[54.23,rearZ]]})
  obstacles.push([shaftX,0,faceZ+1.275,3,3.6,2.55,0])
  function mountEV14(k,datum){
    const {T,parent,offset,store}=k
    if(car?.parent===parent)return
    const root=new T.Group(),[a,b]=world(0,0),originY=offset.y+datum
    root.position.set(a,datum,b);root.rotation.y=angle
    const boxes=[],barriers=[]
    const box=(x,y,z,w,h,d,color)=>boxes.push({x,y,z,w,h,d,color})
    function solid(x,z,w,d,lo,hi){
      const [u,v]=world(x,z)
      const q=store.add(k.solid(offset.x+u,offset.z+v,w/2,d/2,angle,
        originY+lo,originY+hi,'smooth',{noGrip:true}))
      barriers.push({x,z,w,d,q})
      return q
    }
    function wall(x,y,z,w,h,d,color){
      box(x,y+h/2,z,w,h,d,color)
      solid(x,z,w,d,y,y+h)
    }
    const bank={id:carId,name:'EV14',levels:['2F','3F','4F','B2'],xs:[shaftX],
      labels:{'2F':'2','3F':'3','4F':'4',B2:'B2'},dir:-1,z:faceZ,zone:'EV14',
      singleTrip:car?.rig.singleTrip()??trip,
      rearGround:{z:rearZ,leaf(parts,c,f,s){
        parts.push({car:c,f,s,rear:true,x:shaftX,y:f.y+1.28,z:rearZ,w:.78,h:2.56,l:.065,color:0x979b98})
      }}}
    const rig=installLifts({G,T,root,wall,box,zone:()=>{},base:originY,
      plans,liftBanks:[bank],fittedJambs:true,iron:0x555c60,oak:0x666669,brass:0xb1a393})
    const fixedCount=barriers.length
    rig.bind((x,z,d)=>solid(x,z,1.56,d,-10.4,20.65))
    box(shaftX+1.09,-9,rearZ+.1,.18,.43,.08,0xb1a393)
    box(shaftX+1.09,-8.97,rearZ+.149,.08,.08,.024,0x393633)
    const skin=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.57}),boxes.length)
    const m=new T.Matrix4()
    boxes.forEach(({x,y,z,w,h,d,color},i)=>{
      skin.setMatrixAt(i,m.makeScale(w,h,d).setPosition(x,y,z))
      skin.setColorAt(i,new T.Color(color))
    })
    skin.computeBoundingSphere()
    root.add(skin)
    let stamp=-1
    const current={parent,rig,staticWalls:barriers.slice(0,fixedCount).map(({x,z,w,d,q})=>[x,q.lo-originY,z,w,q.top-q.lo,d]),tick(x,z,y){
      if(stamp===G.time.frame)return
      stamp=G.time.frame
      rig.tick(x,z,y,inside(x,z)&&!(y< -8.8&&z<faceZ))
    },blocked(x,z,y){
      return barriers.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2&&
        p.q.lo<originY+y+1.8&&p.q.top>originY+y+.2)
    }}
    function remove(){
      parent.removeEventListener('removed',remove)
      if(car===current){trip=rig.singleTrip();car=undefined}
      rig.dispose()
      root.traverse(o=>{if(o.isInstancedMesh){o.geometry.dispose();o.material.dispose()}})
    }
    parent.addEventListener('removed',remove)
    parent.add(root)
    car=current
    trip=undefined
  }
  function carFloor(x,z,y){
    const rig=car?.rig
    if(!rig)return
    const h=rig.surface(x,z,undefined,y)
    if(h===undefined){
      if(z>=rearZ-.021&&Math.abs(y+10.2)<.25&&Math.abs(x-shaftX)<.78)
        return {h:-10.2,lower:basement,room:'EV14'}
      return
    }
    const p=rig.ridingFrom(x,z)??levels.find(f=>Math.abs(f.y-h)<.06)
    if(!p)return
    const lower=p===upper?null:p===basement.plan?basement:p===mezz1.plan?mezz1:mezz2
    return {h,upper:p===upper,lower,room:'EV14'}
  }
  let origin
  const feet=()=>G.player?.pos&&origin?G.player.pos.y-origin.y-base:0
  function floorAt(x,z,y){
    if(y<20.7&&inShaft(x,z))return carFloor(x,z,y)
    if(y>5.6&&y<19&&x>serviceWest&&x<serviceEast&&z>=stairEdge&&z<endEdge){
      const step=serviceAt(x,z,y)
      if(step)return step
      if(y>high+.7)return
    }
    if(y>5.6){
      const level=climb(x,z,y)
      if(level)return level
    }
    if(y< -1.7||x> -49&&x< -43&&z<=-28.6&&z> -37)return below(x,z,y)
    if(x> -20&&x< -14&&z<=-3&&z> -11.4){
      const n=Math.min(19,Math.floor((-3-z)/.32))
      const h=z<=-9.4?3.4:x< -17?(n+1)*.17:high-n*.17
      if(Math.abs(y-h)<1.15)return {h,room:'樓梯',upper:h>=3.4}
      if(y<1.1)return {h:0,room:'大廳',upper:false}
      return
    }
    if(y<high/2)return {h:0,upper:false}
    for(const bowl of bowls){
      const [u,v]=bowl.inverse(x,z)
      if(Math.abs(u)<bowl.half&&v>=bowl.back&&v<=bowl.depth)
        return {h:high+bowl.level(u,v),room:bowl.title,upper:true}
    }
    return {h:high,upper:true}
  }
  let grade,ground,base,paved,doors
  const inside=(x,z)=>Math.abs(x)<=61&&z<=0&&z>=-72
  return {id,name,plans,door,entryId,approach:14,pitch:-.2,
    // Static approach obstacles in site coordinates. Gate status is
    // reported separately by the mounted car. Enclose rotated boxes.
    get obstacles(){
      const rows=hits.map(p=>{
        const c=Math.abs(Math.cos(p.turn||0)),s=Math.abs(Math.sin(p.turn||0))
        return [p.x,p.lo,p.z,p.w*c+p.d*s,p.h,p.d*c+p.w*s]
      })
      if(car)rows.push(...car.staticWalls)
      return rows
    },
    liftStops(){return (car?.rig.stops()??[]).map(t=>t.floor==='B2'?{...t,z:rearZ,dir:1}:t)},
    wall(){},splitContact(){return true},
    tickEntry(){
      if(!doors||!origin||!G.player?.pos)return
      const pos=G.player.pos
      const [x,z]=local(pos.x-origin.x,pos.z-origin.z)
      doors.tick(x,z,feet())
      car?.tick(x,z,feet())
    },
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      if(doors?.blocks(x,z,feet()))return true
      if(!inside(x,z)&&!(feet()< -1.7&&inGarage(x,z)))return false
      const y=feet()
      if(car?.blocked(x,z,y))return true
      if(y<20.7&&inShaft(x,z)&&!carFloor(x,z,y))return true
      return hits.some(p=>{
        if(p.kind==='deck'||p.kind==='step'||p.lo>=y+1.8||p.lo+p.h<=y+.2)return false
        const u=x-p.x,v=z-p.z,c=Math.cos(p.turn||0),s=Math.sin(p.turn||0)
        return Math.abs(u*c-v*s)<p.w/2&&Math.abs(u*s+v*c)<p.d/2
      })
    },
    walkAt(X,Z){
      if(!grade)return
      const [x,z]=local(X,Z)
      if(inside(x,z)||feet()< -1.7&&inGarage(x,z)){
        const f=floorAt(x,z,feet())
        if(f&&Math.abs(feet()-f.h)<1.25)return base+f.h
        return
      }
      if(z>=0&&z<=58&&x>=-66&&x<=72)return paved?.(x,z)
    },
    mapAt(X,Z,y){
      if(!grade)return
      const [x,z]=local(X,Z),level=y+ground(dx,dz)-base
      if(level< -1.7){
        if(!inside(x,z)&&!inGarage(x,z))return
      }else if(!inside(x,z)||z>-.45)return
      const f=floorAt(x,z,level)
      if(!f||Math.abs(level-f.h)>1.45)return
      const current=f.lower?.plan??(f.upper?upper:plan)
      const room=current.rooms.find(p=>x>=p.x&&x<=p.x+p.w&&z>=p.z&&z<=p.z+p.d)
      return {name,plans,id:current.id,room:f.room||room?.name||(f.lower?'走廊':f.upper?'二樓前廳':'大廳'),x,z,
        planAngle:-angle,obstacles:f.lower?.obstacles??(f.upper?topObstacles:obstacles),outline:true}
    },
    interior(b,k){
      origin=k.offset
      ground=k.ground
      grade=plazaGrade(frame,ground)
      base=grade.level
      const {T,parent,offset,store}=k
      paved=undefined
      if(T&&parent){
        paved=paving(T,parent,grade,world)
        drawFountain({T,parent,grade,frame,clock:()=>({
          minutes:G.time.hours*60,seconds:G.time.playSec,open:G.time.day%7!==1
        })})
      }
      if(!store)return
      doors=vestibule(k,world,angle,base)
      mountEV14(k,base)
      for(const p of hits){
        const [a,b]=world(p.x,p.z),y=offset.y+base+p.lo
        store.add(k.solid(offset.x+a,offset.z+b,p.w/2,p.d/2,angle+(p.turn||0),y,y+p.h,'smooth',{noGrip:true,stair:p.kind==='step'}))
      }
      for(const {x,z,w,h=0,turn=0,pad=.52} of seats){
        const [a,b]=world(x,z)
        const pose=new T.Matrix4().makeRotationY(angle+turn).scale(new T.Vector3(w/2.78,pad/.52,1)).setPosition(a,base+h,b)
        addBench(parent,pose,offset,{get inside(){
          const pos=G.player?.pos
          if(!pos||Math.abs(pos.y-offset.y-base-h)>.25)return false
          const [u,v]=local(pos.x-offset.x,pos.z-offset.z)
          const c=Math.cos(turn),s=Math.sin(turn)
          return Math.abs((u-x)*c-(v-z)*s)<=w/2&&Math.abs((u-x)*s+(v-z)*c)<(h ? .8 : 1.42)
        }})
      }
    },
    roof(b,cap,{box,quad}){
      const y=base??b.base
      function point([x,h,z]){
        const [u,v]=world(x,z)
        return [u,y+h,v]
      }
      function block(x,h,z,w,d,l,tint,turn=0){
        const [u,v]=world(x,z)
        box(u,y+h,v,w,d,l,angle+turn,tint)
      }
      for(const p of pieces)block(...p)
      elevation((a,b,c,d,color)=>quad(point(a),point(b),point(c),point(d),color),block)
      for(const [a,b,c,d,color] of curved)quad(point(a),point(b),point(c),point(d),color)
      return {clipped:true,height(X,Z){
        const [x,z]=local(X,Z)
        if(Math.abs(x+34)<=12&&Math.abs(z+38)<=8||Math.abs(x-34.5)<=10.5&&Math.abs(z+32)<=10)return y+32
        if((x> -20&&x< -14&&z> -11.4&&z< -3)||(x> -2.5&&x<6.5&&z> -11&&z< -2))return
        return y+gardenY
      },contactBounds:{underside:y+gardenY-.22,top:y+32}}
    },
    drawElevation(b,{i}){
      if(i===0)for(const x of portals){
        const key=x===portals[0]?entryId:entryId+'-east'
        if(b.doors.some(p=>p.id===key))continue
        const [u,v]=world(x,0)
        b.doors.push({...door,id:key,x:u,z:v,primary:key===entryId,y:base??b.base})
      }
      return true
    }}
}

// One grid for visible paving and campusWalk. Limit to cells wholly
// inside the path and leave the narrow irregular perimeter to terrain.
function paving(T,parent,grade,world){
  const vertices=[],colors=[],nodes=new Map(),tiles=new Map()
  const tint=new T.Color()
  function node(x,z){
    const key=x+256*z
    if(nodes.has(key))return nodes.get(key)
    const [u,v]=world(x,z)
    const inside=inset(x,z)>.01||z===0&&x>=-5&&x<=11
    const p=inside?[u,grade.height(u,v),v]:null
    nodes.set(key,p)
    return p
  }
  for(let z=0;z<58;z+=2)for(let x=-66;x<72;x+=2){
    const a=node(x,z),b=node(x+2,z),c=node(x,z+2),d=node(x+2,z+2)
    if(!a||!b||!c||!d)continue
    tiles.set(x+256*z,[a[1],b[1],c[1],d[1]])
    tint.set((x+z)%4?'#d6ccc0':'#d2c8bc')
    for(const p of [a,c,b,b,c,d]){
      vertices.push(...p)
      colors.push(tint.r,tint.g,tint.b)
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.91}))
  mesh.name='NTT plaza'
  mesh.receiveShadow=true
  parent.add(mesh)
  return (x,z)=>{
    const i=2*Math.floor(x/2),j=2*Math.floor(z/2),t=tiles.get(i+256*j)
    if(!t)return
    const [a,b,c,d]=t,u=(x-i)/2,v=(z-j)/2
    return u+v<=1?a*(1-u-v)+b*u+c*v:d*(u+v-1)+b*(1-v)+c*(1-u)
  }
}
