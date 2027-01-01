// Reflecting Absence, outdoor memorial plaza. Dimensions in metres.
// https://www.911memorial.org/visit/memorial/about-memorial
// OSM ways 697722178 and 697722181 (OpenFreeMap 14/4823/6160).
// Centroids rounded to 1e-7 degree. The common water edge is fitted to
// the eight corners. Bronze slopes, paving joints and finishes estimated.
import * as T from 'three'
import {t} from '../../../../i18n.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'

const yaw=-.51, c=Math.cos(yaw), s=Math.sin(yaw)
const edge=27.15, well=5.9, drop=9.144, depth=drop+6.096
const pools=[
  ['north',40.7121393,-74.0131760,'9/11 Memorial · North Pool'],
  ['south',40.7110302,-74.0130807,'9/11 Memorial · South Pool']
]

// Map and walking surface use the same rectangles in North Pool axes.
// Paving follows ways 697619409/412, 427/428/429 and 667/668 between
// the museum's west wall and the garden strips. The south landing
// follows the projected South Pool rather than a rounded tile offset.
const inner=edge+.82, outer=inner+10*.3048, half=4*1.524, landing=inner+20*.3048+2*.0762
function plaza(frame){
  const [[x,z],[sx,sz]]=pools.map(([,lat,lon])=>frame.position(lat,lon))
  const u=c*(sx-x)-s*(sz-z), v=s*(sx-x)+c*(sz-z)
  const lanes=[
    [-14.57,-11.522,-36.5,-outer],
    [-half,32.8,landing,37.7],
    [30.6,32.8,37.7,47.1],
    [26.15,32.8,47.1,50.4],
    [26.15,29,50.4,60.6],
    [26.15,u+2.48,60.6,63.65],
    [u+1.31,u+2.48,63.65,66.85],
    [u-4.6,u+2.48,66.85,v-landing]
  ]
  // Cover only the stone footprint. A plaza finish runs after the
  // generic pedestrian paint, clipped to each owning pavement cell.
  const mask=new Path2D()
  for(const [l,r,a,b] of lanes)mask.rect(l,a,r-l,b-a)
  for(const [a,b,side] of [[0,0,1],[u,v,-1]]){
    mask.rect(a-outer,b-outer,2*outer,2*outer)
    mask.rect(a-half,b+(side===1?inner:-landing),2*half,landing-inner)
  }
  function finish(ctx){
    ctx.save()
    ctx.translate(x,z)
    ctx.rotate(-yaw)
    ctx.globalCompositeOperation='destination-out'
    ctx.fillStyle='#000'
    ctx.fill(mask)
    ctx.restore()
  }
  const map={
    walkBounds:[Math.floor(x)-55,Math.floor(z)-52,134,235],
    walkMap(ctx){
      ctx.save()
      ctx.translate(x,z)
      ctx.rotate(-yaw)
      ctx.fillStyle='#c8c0ad'
      ctx.fill(mask)
      for(const [a,b] of [[0,0],[u,v]]){
        ctx.fillStyle='#355760'
        ctx.fillRect(a-inner,b-inner,2*inner,2*inner)
        ctx.fillStyle='#739aa3'
        ctx.fillRect(a-edge,b-edge,2*edge,2*edge)
        ctx.fillStyle='#192f36'
        ctx.fillRect(a-well,b-well,2*well,2*well)
      }
      // Keep the Survivor Tree as a single landmark at minimap scale.
      ctx.fillStyle='#527747'
      for(const [h,d] of [[-3.37,32.84],[3.08,32.68],[68.47,71.01]])
        ctx.fillRect(h-.8,d-.8,1.6,1.6)
      ctx.beginPath()
      ctx.arc(21.90,104.84,2.2,0,Math.PI*2)
      ctx.fill()
      ctx.restore()
    }
  }
  return {lanes,map,finish}
}

// © OpenStreetMap contributors, ODbL. Centimetres in North Pool axes.
// Individual Quercus bicolor points and stone bench nodes, not a grid.
// Source https://www.openstreetmap.org/copyright
const oaks=[
  11987,15386,11329,15385,10801,15392,11308,14837,10816,14839,10322,14830,9921,15400,9597,14856,
  9362,15364,8651,15402,8657,14860,8002,14844,7466,15387,7279,14857,6265,15378,5675,15384,
  6238,14867,5419,14880,4713,15380,3928,15402,4120,14876,2944,14872,2356,14875,1132,14888,
  -2321,14174,-2529,13681,75,14893,-504,14895,-1128,14910,-973,14169,423,14196,1310,14209,
  1933,14193,2880,14183,3619,14177,4452,14171,5121,14173,7089,14168,7709,14169,8505,14161,
  9109,14157,10547,14137,11659,14138,11630,13605,10742,13623,10059,13039,10642,13027,11464,13025,
  10090,12435,11194,12455,9879,13628,9193,13617,8059,13636,6829,13639,5878,13633,5239,13643,
  4082,13643,3407,13664,2415,13671,1651,13642,858,13650,280,13662,-1216,13664,-405,13666,
  -2995,12506,-2292,12505,-2795,13084,-2104,13061,-1527,13062,-502,13073,103,13084,3382,13065,
  2670,13071,1178,13086,1904,13082,3363,12486,2707,12496,1478,12483,919,12491,-308,12517,
  -998,12501,-1515,12479,-3951,10269,-3203,10262,-3593,11158,-2882,11136,-3212,11920,-2453,11916,
  -1891,11901,-1125,11920,-405,11902,3376,11892,2329,11894,1640,11896,10067,11864,11889,11843,
  11253,11865,10666,11846,11711,11084,11036,11088,10512,11091,10061,11102,3376,11117,2723,11126,
  1703,11122,-695,11122,-1271,11120,-1503,10508,-932,10479,3374,10483,2850,10485,1508,10473,
  10073,10444,11571,10446,10845,10440,10386,10446,10079,9268,11261,9248,10544,9277,3348,9298,
  2554,9301,1435,9304,640,9303,-4298,9342,-3544,9334,-1166,9314,-1907,9327,10038,7670,
  10371,7664,10068,8454,11049,8435,10513,8438,3338,7699,2571,7703,3364,8482,2829,8493,
  1881,8479,2081,7706,1317,7698,610,7715,1217,8480,-215,7716,-918,7716,-1618,7729,
  -2210,7732,-388,8509,-1133,8498,-2157,8500,-2829,8497,-3511,8512,-3948,8513,-4611,8508,
  -4972,7731,-4308,7743,-4512,7156,-5180,7144,-5376,6580,-4766,6569,-5973,4615,-5724,5281,
  -4934,6002,-5607,5999,10681,7053,9805,7080,9204,7078,8682,7082,7418,7089,6847,7101,
  5855,7111,5237,7114,3967,7114,3447,7119,1371,7127,735,7136,-2431,7133,-1914,7136,
  -730,7148,1,7141,10596,6495,10007,6501,9492,6497,8307,6524,7764,6513,7129,6525,
  5836,6532,5237,6533,4703,6530,4227,6531,3151,6542,2429,6538,1707,6557,57,6558,
  -1181,6547,-1643,6553,-2689,6555,9692,2638,9848,3227,9998,3850,10123,4536,10294,5202,
  10451,5922,9719,5929,8743,5923,7492,5952,6649,5935,6042,5949,4752,5956,3939,5959,
  2003,5956,1121,5980,454,5958,-741,5977,-1379,5984,-2607,5981,-2930,5267,-2358,5270,
  -1826,5271,-725,5246,-39,5238,596,5220,1727,5213,2482,5225,3075,5224,-3097,4569,
  -2755,4572,-1707,4586,-793,4574,152,4571,999,4566,2928,4545,2245,4563,3449,3883,
  2666,3897,2037,3895,1433,3912,830,3918,254,3930,-996,3926,-1780,3933,-2704,3950,
  -2694,3315,-2104,3297,-955,3293,-337,3284,308,3268,959,3279,1625,3299,2408,3286,
  3921,3266,3131,3273,3351,2681,3980,2692,6164,2663,5465,2659,6561,1993,5996,2002,
  4671,2010,3895,2019,3345,2022,8683,1250,7708,1251,7021,1250,6264,1248,5461,1248,
  4079,1275,3342,1268,8603,359,7734,351,6763,354,6019,351,4676,367,3846,361,
  3334,375,3334,-559,3863,-546,4816,-558,6687,-563,7747,-563,8349,-559,8146,-1409,
  7396,-1394,6632,-1398,5986,-1399,4711,-1390,3970,-1388,3330,-1389,3317,-2102,3935,-2111,
  5435,-2119,6612,-2123,7244,-2107,7826,-2108,7000,-2693,6256,-2685,4642,-2690,3853,-2680,
  3324,-2688,-5218,5276,-5400,4590,-5679,3929,-3568,3941,-4451,3939,-3336,3302,-5864,3316,
  -4989,3297,-4314,3286,-3351,2695,-3932,2700,-4790,2696,-6076,2702,-6263,2067,-5183,2057,
  -4090,2071,-3340,2053,-3345,1304,-4943,1309,-5431,1313,-6177,1300,-6512,411,-5701,395,
  -5001,400,-4337,394,-3341,401,-3350,-530,-4216,-519,-5450,-523,-6628,-509,-6256,3934,
  -6482,3312,-6707,2683,-6941,2067,-7196,1303,-7473,414,-7828,-486,7398,-3279,7213,-3795,
  6641,-3799,6191,-3804,6861,-3260,5613,-3279,5478,-3819,4535,-3275,4729,-3779,4131,-3783,
  3899,-3264,2603,-3258,3169,-3266,3580,-3782,2966,-3773,2476,-3774,1758,-3274,1110,-3279,
  1471,-3769,896,-3778,406,-3777,328,-3269,-122,-3766,-841,-3776,-525,-3252,-1025,-3271,
  -1800,-3242,-1578,-3772,-2217,-3767,-2658,-3767,-3104,-3748,-3564,-3740,-2531,-3255,-3270,-3244,
  -3723,-3237,-4093,-3759,-4558,-3735,-4544,-3198,-5106,-3199,-5641,-3217,-5152,-3740,-5659,-3720,
  -6204,-3709,-6685,-3722,-7142,-3723,-7604,-3714,-7335,-3210,-7812,-2642,-7198,-2641,-6556,-2634,
  -5938,-2659,-4741,-2657,-4121,-2650,-3371,-2666,-3359,-2075,-3892,-2086,-7249,-2052,-5866,-2050,
  -5306,-2056,-4740,-2064,-6934,-1339,-5964,-1361,-4936,-1355,-3855,-1355,-3341,-1358,
]
const seats=[
  9629,14088,9825,14091,10024,14078,10233,14080,11239,13633,11430,13628,8057,14178,8238,14174,
  6188,6530,6388,6521,6573,6525,6767,6530,10461,12466,10637,12455,10838,12467,11687,14866,
  8701,6523,8934,6515,9072,6526,8982,5946,9169,5934,5184,5957,5364,5960,5571,5959,
  5790,5947,1818,7129,2017,7123,2377,7113,2185,7119,900,6522,1096,6524,1281,6523,
  1482,6524,2214,8482,2578,8466,2393,8474,1624,9304,1827,9303,2003,9303,2196,9302,
  2388,9302,2119,11088,2304,11077,2480,11068,6610,14159,6416,14158,6238,14157,6045,14163,
]

function cellAt(data,k){
  if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
  return data.cells.get(k)
}

function landscape(data,frame,key){
  const [x,z]=frame.position(pools[0][1],pools[0][2])
  const at=(u,v)=>[x+(c*u+s*v)/100,z+(c*v-s*u)/100]
  // Use the native planted-tree checks, stems, season and distance batching.
  // Crown spread, limb height and colour vary within the planted cohort.
  for(let i=0;i<oaks.length;i+=2){
    const [a,b]=at(oaks[i],oaks[i+1]), k=(i*.309017)%1
    const part=cellAt(data,key(a,b))
    part.trees.push([a,b,'mapped',{kind:'tree_twisted_b',visual:'Quercus bicolor',
      spray:'oak',evergreen:false,spread:.37+.065*k,rise:.615+.093*k,
      tint:['#65804a','#749053','#597948'][(i/2)%3],footwayRadius:.55}])
  }
  // OSM 2790550835. The Survivor Tree stands west of the South Pool.
  const [px,pz]=frame.position(40.7112213,-74.0135561)
  const part=cellAt(data,key(px,pz))
  part.trees.push([px,pz,'mapped',{kind:'tree_round_b',visual:'Pyrus calleryana',
    spray:'tooth',evergreen:false,spread:1.14,rise:1.08,tint:'#64833c',footwayRadius:.65}])
  data.names.push([t('atlas.nySurvivorTree','Survivor Tree'),px,pz,true])
  for(let i=0;i<seats.length;i+=2){
    const [a,b]=at(seats[i],seats[i+1]), owner=cellAt(data,key(a,b))
    let width=1.72
    for(let j=0;j<seats.length;j+=2)if(i!==j&&Math.abs(seats[i+1]-seats[j+1])<45)
      width=Math.min(width,Math.abs(seats[i]-seats[j])/100-.06)
    owner.sites.push({...handmade,kind:'monument',type:'bench',x:a,z:b,width,
      memorialSeat:true,draw:stoneSeat})
  }
}

function stoneSeat({x,z,width},ground,{box,parent,addBench},store,offset){
  const y=ground(x,z)+.082
  box(x,y+.175,z,width-.25,.37,.43,yaw,'#625f59')
  box(x,y+.417,z,width,.114,.56,yaw,'#aaa59b')
  if(!store)return
  const pose=new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(width/2.78,.474/.52,1))
  addBench(parent,pose.setPosition(x,y,z),offset)
  store.add(solid(x+offset.x,z+offset.z,width/2,.28,yaw,
    y+offset.y-.12,y+offset.y+.474,'thing'))
}

export function apply(data,frame,key,i,j){
  if(i!==4823||j!==6160)return
  plazaFrontages(data,frame)
  const {lanes,map,finish}=plaza(frame)
  const [left,top,width,height]=map.walkBounds
  for(const part of data.cells.values()){
    for(const p of part.sites){
      if(!p.plaza||p.x1<left||p.x0>left+width||p.z1<top||p.z0>top+height)continue
      if(p.plaza.finish)continue
      // The shared plaza may straddle cells. Do not replace an existing finish.
      p.plaza.finish=finish
    }
  }
  for(const [side,lat,lon,label] of pools){
    const id='ny-ground-zero-'+side, name=t('atlas.'+side+'Pool',label)
    const [x,z]=frame.position(lat,lon), k=key(x,z)
    const cell=cellAt(data,k)
    if(cell.sites.some(p=>p.id===id))continue
    if(side==='north')landscape(data,frame,key)
    cell.sites.push({...handmade,kind:'monument',type:'reflecting-absence',id,x,z,name,draw,
      plazaMap:map,lanes:side==='north'?lanes:[]})
    // Name markers belong on the walk, never in the void.
    const d=side==='north'?34:-34
    data.names.push([name,x+s*d,z+c*d,true])
    for(const part of data.cells.values()){
      part.trees=part.trees.filter(([u,v,kind])=>{
        const a=u-x,b=v-z
        const h=a*c-b*s,k=a*s+b*c
        if(kind!=='mapped'){
          if(Math.abs(h)<half+.45&&Math.abs(k)<landing+.45&&k*(side==='north'?1:-1)>0)return false
          if(side==='north'&&lanes.some(([l,r,n,f])=>h>l-.45&&h<r+.45&&k>n-.45&&k<f+.45))return false
        }
        return Math.max(Math.abs(h),Math.abs(k))>outer
      })
    }
  }
}

// Two inward-facing approaches and continuous granite walks around both pools.
// PWP module sizes. Limits, bond, joint width and tones are estimates.
// https://www.pwpla.com/national-911-memorial/landscape-design/
function approach(x,z,side,ground,quad,lanes){
  // Rotate both axes together to retain upward winding on the south walk.
  const point=(u,v)=>{
    const px=x+side*(c*u+s*v), pz=z+side*(c*v-s*u)
    return [px,ground(px,pz)+.082,pz]
  }
  const stone=['#bbb9b2','#b4b3ad','#c4c2ba','#bdbcb6','#b8b8b3']
  const joint=.003
  let near=edge+.82
  function course(row,length,width,tones,leftEdge=-half,rightEdge=half,at=point){
    const far=near+width
    let left=leftEdge+joint
    let a=at(left,near+joint), b=at(left,far-joint)
    for(let col=0;left<rightEdge-joint-.001;col++){
      const end=Math.min(rightEdge,left-joint+(row%2&&col===0?length/2:length))
      const right=end-joint
      const d=at(right,near+joint), e=at(right,far-joint)
      quad(a,b,e,d,tones[(row*13+col*7+row*col)%tones.length])
      left=end+joint
      if(left>=rightEdge-joint-.001)break
      a=at(left,near+joint)
      b=at(left,far-joint)
    }
    near=far
  }
  // Leave open planting squares around the three surveyed stems.
  // In the South approach frame the oak is at (-1.18,32.82).
  const runs=side===1?[[-half,-4.2],[-2.54,2.25],[3.91,half]]:
    [[-half,-2.01],[-.35,half]]
  for(let row=0;row<20;row++){
    if(row<13||row>=19)course(row,1.524,.3048,stone)
    else for(const [l,r] of runs){
      near=inner+row*.3048
      course(row,1.524,.3048,stone,l,r)
    }
  }
  for(let row=0;row<2;row++)course(row,.381,.0762,['#949490','#999995','#8d8e8c'])
  // Staggered apron courses stop at the approach and own the corners.
  // Rotate the two flank runs to keep their joints parallel to the rim.
  for(const [l,r,start] of [[-outer,-half,inner],[half,outer,inner],[-outer,outer,-outer]]){
    near=start
    for(let row=0;row<10;row++)course(row,1.524,.3048,stone,l,r)
  }
  for(const sign of [-1,1]){
    const flank=(u,v)=>point(sign*v,-sign*u)
    near=inner
    for(let row=0;row<10;row++)course(row,1.524,.3048,stone,-inner,inner,flank)
  }
  if(side===1){
    for(const [left,right,start,end] of lanes){
      near=start
      for(let row=0;near<end-2*joint;row++){
        course(row,1.524,Math.min(.3048,end-near),stone,left,right)
      }
    }
  }
}

function draw({x,z,id,lanes},ground,{box,parent,quad,mountInset},store,offset){
  approach(x,z,id==='ny-ground-zero-north'?1:-1,ground,quad,lanes)
  const base=ground(x,z)
  const release=bindVisitSlab(ground,parent,[x,z,c,s],[[-edge,edge,-edge,edge]])
  if(release)mountInset?.(parent,(px,pz)=>{
    const dx=px-x,dz=pz-z
    if(Math.abs(dx)>40||Math.abs(dz)>40)return
    const r=Math.max(Math.abs(c*dx-s*dz),Math.abs(s*dx+c*dz))
    if(r<edge)return base-(r<well?depth:drop)
  })
  const dark='#182529', granite='#343b3d'
  box(x,base-depth-.1,z,well*2+.1,.2,well*2+.1,yaw,'#070f12')
  // A single animated material for all eight inward-facing cascades.
  const water=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{seconds:{value:0}},
    vertexShader:`varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float seconds;
      varying vec2 st;
      void main(){
        float stream=st.x*180.;
        float h=st.y+seconds*.73;
        float line=sin(stream*6.283+sin(h*9.+stream)*.42);
        float froth=1.-smoothstep(.0,.105,st.y);
        float spray=.5+.5*sin(47.*h+stream+sin(stream*4.));
        float f=.31+.14*line+.14*spray+.4*froth;
        gl_FragColor=vec4(mix(vec3(.023,.067,.076),vec3(.52,.71,.72),f),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const sheet=new T.PlaneGeometry()
  for(let n=0;n<4;n++){
    const angle=yaw+n*Math.PI/2, a=Math.cos(angle), b=Math.sin(angle)
    const point=(u,v)=>[x+a*u+b*v,z-b*u+a*v]
    function block(u,v,y,w,h,d,color){
      const [px,pz]=point(u,v)
      box(px,base+y,pz,w,h,d,angle,color)
    }
    // Each strip stops at the central opening. End strips own the corners.
    const span=n%2?2*well:2*edge
    block(0,(edge+well)/2,-drop-.1,span,.2,edge-well,'#24454b')
    for(const [r,top,bottom] of [[edge,0,-drop],[well,-drop,-depth]]){
      const [px,pz]=point(0,r-.03)
      const mesh=new T.Mesh(sheet,water)
      mesh.name=id+(r===edge?'-fall-':'-void-')+n
      mesh.scale.set(2*r,top-bottom,1)
      mesh.rotation.y=angle
      mesh.position.set(px,base+(top+bottom)/2,pz)
      mesh.onBeforeRender=()=>{water.uniforms.seconds.value=performance.now()*.001}
      parent.add(mesh)
      block(0,r-.28,bottom+.012,2*r-.1,.025,.48,r===edge?'#8eaca9':dark)
    }
    const width=2*edge+1.6
    block(0,edge+.4,.03,n%2?2*(edge+.4-.83/2):width,.34,.83,granite)
    block(0,edge+.4,.49,n%2?2*(edge+.4-.52/2):width,.68,.52,dark)
    // 19 bronze panels per side. Mitre the first and last panel
    // into the neighbouring run. The water lip rises above the hand edge.
    const panels=19, step=2*(edge+.4)/panels
    const at=(u,v,h)=>[x+a*u+b*v,base+h,z-b*u+a*v]
    for(let j=0;j<panels;j++){
      const left=j*step-edge-.4+.005, right=left+step-.01
      const cap=(v,h)=>[at(j?left:-v,v,h),at(j===panels-1?right:v,v,h)]
      const [il,ir]=cap(edge+.01,.97), [ol,or]=cap(edge+.79,.89)
      const [bl,br]=cap(edge+.79,.81), [fl,fr]=cap(edge+.01,.81)
      quad(il,ol,or,ir,j%3?'#51483f':'#584d42')
      quad(ol,bl,br,or,'#79644e')
      quad(ir,fr,fl,il,'#453c32')
      quad(fl,fr,br,bl,'#342e29')
      if(j)quad(il,fl,bl,ol,'#292624')
      if(j<panels-1)quad(or,br,fr,ir,'#292624')
    }
    const [px,pz]=point(0,edge+.4)
    if(store)store.add(solid(px+offset.x,pz+offset.z,width/2,.41,angle,
      base+(offset.y||0)-1,base+(offset.y||0)+.97,'wall'))
  }
}


// Retain the street-level owners and their doors. Only the mapped upper
// volumes are fitted here. Distances in North Pool axes, from z14 corners.
// https://rex-ny.com/project/perelman-wtc/concept/
// https://www.snohetta.com/projects/national-september-11-memorial-museum-pavilion
function plazaFrontages(data,frame){
  const [ax,az]=frame.position(pools[0][1],pools[0][2])
  const fits=(ring,anchors)=>anchors.every(([u,v])=>ring.some(([x,z])=>
    Math.hypot(x-ax-c*u-s*v,z-az+s*u-c*v)<1.5))
  for(const part of data.cells.values())for(const h of part.houses){
    if(h.authored||h.protected||h.campusArt||h.model||h.profile||h.reviewedShell||h.rim.length!==1)continue
    const r=h.rim[0]
    const pac=h.height===42&&h.lift===8&&fits(r,[[10,-99],[56,-112],[68,-66],[22,-54]])
    const pavilion=h.height===22&&h.lift===4&&fits(r,[[36,51],[59,36],[91,20],[99,56]])
    if(!pac&&!pavilion)continue
    const id=pac?'ny-perelman-marble':'ny-memorial-pavilion-upper'
    Object.assign(h,handmade,{unknown:false,pitched:false,shape:'flat',
      colour:pac?'#dfcfb7':'#aab6ba',tile:pac?'#94918c':'#879399',
      campusArt:{id,wall(){},drawElevation:pac?marble:folds}})
  }
}

// Book-matched marble grid. Alternate the direction of the mineral bands
// at each joint. Panel colours and joint depths are estimates.
function marble(b,{x,z,u,v,l,base,top,quad,box}){
  if(l<1||top<=base)return false
  const n=Math.round(l/1.52),rows=15,dy=(top-base)/rows
  const pt=(t,h)=>[x+(u-x)*t,base+h,z+(v-z)*t]
  const tones=['#dfcbb0','#e9d8bb','#d6c2a9','#efdfc9','#e1d1bd']
  for(let j=0;j<rows;j++)for(let k=0;k<n;k++){
    const a=k/n,d=(k+1)/n,y=j*dy
    const phase=(Math.floor(k/2)*7+Math.floor(j/2)*3)%tones.length
    const left=y+dy*((j+k)%2?.28:.64),right=y+dy*((j+k)%2?.64:.28)
    quad(pt(a,y+dy),pt(d,y+dy),pt(d,right),pt(a,left),tones[phase])
    quad(pt(a,left),pt(d,right),pt(d,y),pt(a,y),tones[(phase+1)%tones.length])
  }
  const yaw=Math.atan2(z-v,u-x)
  for(let j=0;j<=rows;j++)box(...pt(.5,j*dy),l,.039,.085,yaw,'#988c7e')
  for(let k=0;k<n;k++)box(...pt(k/n,(top-base)/2),.043,top-base,.084,yaw,'#9f9284')
  return true
}

// The pavilion's north face opens toward the plaza. Fit mullions to each
// mapped fold and carry the stainless courses around the gallery returns.
function folds(b,{x,z,u,v,l,base,top,quad,box,glassSheet}){
  if(!glassSheet||l<1||top<=base)return false
  const yaw=Math.atan2(z-v,u-x),n=Math.ceil(l/1.55),h=top-base
  const pt=(t,y)=>[x+(u-x)*t,base+y,z+(v-z)*t]
  const north=(u-x)*c-(v-z)*s>0
  const sill=north?.38:h*.46,head=h-.62
  const band=(a,d,low,hi,tone)=>quad(pt(a,hi),pt(d,hi),pt(d,low),pt(a,low),tone)
  if(north)band(0,1,0,sill,'#76878e')
  band(0,1,head,h,'#bfc9cb')
  glassSheet(pt(0,sill),pt(1,sill),head-sill)
  for(let k=0;k<=n;k++){
    box(...pt(k/n,(head+sill)/2),.075,head-sill,.16,yaw,'#54676e')
    if(k===n||north)continue
    for(let j=0;j<8;j++)band(k/n,(k+1)/n,j*sill/8,(j+1)*sill/8,
      ['#96a4aa','#b9c3c7','#abb6ba','#c3cccd'][(j*3+k)%4])
  }
  for(let y=sill;y<head;y+=2.6)box(...pt(.5,y),l,.09,.18,yaw,'#84989f')
  return true
}
