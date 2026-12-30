// Piazza della Cisterna. OSM contributors, OpenFreeMap La Cisterna POI.
// Commons Piazza_della_cisterna.jpg and San_Gimignano_-_Piazza_della_Cisterna_da_torre_grossa.JPG.
// Octagonal stair, travertine wellhead and hoist. Proportions fitted from photographs.
import {handmade} from '../handmade.js'
const id='q1014472',name='Piazza della Cisterna'
const tau=2*Math.PI,A=tau/8,reach=3.6,turn=.24
const edges=Array.from({length:8},(_,i)=>[Math.cos(i*A+turn),Math.sin(i*A+turn)])
function radius(x,z){return Math.max(...edges.map(([c,s])=>x*c+z*s))}
const ring=r=>edges.map(([c,s])=>[r*(c-s*Math.tan(A/2)),r*(s+c*Math.tan(A/2))])
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const [a,b]=frame.position(43.4678131,11.04293975)
  const X=a+70.13610825,Z=b+41.66817855
  const world=(x,z)=>[X+x,Z+z]
  const cellKey=Math.floor(X/128)+','+Math.floor(Z/128)
  for(const c of data.cells.values())for(const h of c.houses){
    if(h.campusArt?.id===id||h.rim?.[0]?.some(([x,z])=>radius(x-X,z-Z)<reach+.1))return
  }
  const cell=data.cells.get(cellKey)??{houses:[],roads:[],rails:[],trees:[],sites:[]}
  const outline=ring(reach),rim=outline.map(p=>world(...p))
  const doors=edges.map(([c,s],n)=>({x:X+reach*c,z:Z+reach*s,width:2.52,length:2.52,
    normal:Math.PI/2-turn-n*A,thresholdDepth:.12,primary:n===4}))
  const plan={id:'PT',floorLabel:'PT',building:id,revision:2,y:0,trainingEligible:false,
    rooms:[{id:id+'-scala',name:'Gradini della cisterna',kind:'hall',x:-reach,z:-reach,w:reach*2,d:reach*2,polygon:outline}],
    doors:doors.map(d=>[d.x-X,d.z-Z,d.width,d.normal]),windows:[],links:[],furniture:[],
    features:doors.map((d,n)=>({id:id+'-'+n,kind:'exit',name,x:d.x-X,z:d.z-Z,publicEntry:true,outdoors:true,to:[]})),
    footprints:[{kind:'partition',points:ring(1.13)},
      ...[-1,1].map(s=>({kind:'partition',points:[[-.285,-.325],[.285,-.325],[.285,.325],[-.285,.325]].map(([x,z])=>[1.05*s+x,z])}))]}
  let terrain,top
  // Blend out the natural grade by the top tread. All edge samples use
  // the same level function, including the physical surface underfoot.
  function level(x,z,n){
    const y=terrain(X+x,Z+z)
    return n===0?y+.045:y+.045+(top-y-.045)*n/4
  }
  function surface(x,z){
    const r=radius(x,z)
    // Blend over each tread, keeping the landing flat.
    return level(x,z,Math.max(0,Math.min(4,(3.62-r)/.39)))
  }
  const art={...handmade,id,door:doors[4],plans:[plan],entryId:id+'-4',approach:9,
    wall(){},splitContact:()=>true,
    roof(h){
      if(h.faces)h.faces.length=0
      const y=h.base-50
      return {clipped:true,height:()=>y,contactBounds:{underside:y-.3,top:y}}
    },
    blockedAt(u,v){return radius(u-X,v-Z)<1.15||(Math.abs(Math.abs(u-X)-1.05)<.285&&Math.abs(v-Z)<.325)},
    walkAt(u,v){if(terrain&&radius(u-X,v-Z)<reach+.02)return surface(u-X,v-Z)},
    mapAt(u,v,y){
      const x=u-X,z=v-Z,r=radius(x,z)
      if(!terrain||r>reach||art.blockedAt(u,v)||Math.abs(y+terrain(doors[4].x,doors[4].z)-surface(x,z))>1.2)return
      return {name,id:'PT',room:plan.rooms[0].name,plans:[plan],obstacles:[[0,0,0,2.22,1.6,2.22],...[-1,1].map(s=>[s*1.05,0,0,.57,3.4,.65])],x,z,planAngle:0,outline:true}
    },
    interior(h,{ground,offset,store,solid}){
      terrain=ground
      top=ground(X,Z)+.73
      for(const d of doors)h.doors.push({...d,y:ground(d.x,d.z)+.045})
      if(!offset||!store)return
      for(const sign of [-1,1]){
        const x=offset.x+X+1.05*sign,z=offset.z+Z,y=offset.y+top
        store.add(solid(x,z,.285,.325,0,y,y+.485,'smooth',{noGrip:true}))
        store.add(solid(x,z,.201,.225,0,y+.485,y+3.4,'smooth',{noGrip:true}))
      }
      // Sample under the feet. Separate boxes project the avatar radius
      // onto the next two risers and can block a single legal step.
      const cx=offset.x+X,cz=offset.z+Z,bound=reach/Math.cos(A/2)
      store.add(solid(cx,cz,bound,bound,0,offset.y+top-2,offset.y+top,'smooth',{
        stair:true,noGrip:true,footprint:(u,v)=>radius(u-cx,v-cz)<=reach,
        sampleTop:(u,v)=>offset.y+surface(u-cx,v-cz)}))
      for(const [i,[c,s]] of edges.entries()){
        const angle=-turn-i*A
        store.add(solid(offset.x+X+c*.96,offset.z+Z+s*.96,.19,.48,angle,offset.y+top-.07,
          offset.y+top+1.11,'smooth',{noGrip:true}))
      }
    },
    drawElevation(h,{i,T,parent}){
      if(i!==0||!terrain)return true
      const root=new T.Group()
      root.name=id
      root.position.set(X,0,Z)
      buildModel(T,root,level,top)
      parent.add(root)
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        root.traverse(m=>{
          if(!m.isMesh)return
          if(m.isInstancedMesh)m.dispose()
          m.geometry.dispose()
          m.material.dispose()
        })
      })
      return true
    }}
  if(!data.cells.has(cellKey))data.cells.set(cellKey,cell)
  cell.houses.push({...handmade,name,x:X,z:Z,rim:[rim],size:43,height:5.12,radius:3.92,
    anchor:art.door,lift:0,shape:'flat',levels:1,pitched:false,unknown:false,
    colour:'#bbae97',tile:'#a59c8a',campusArt:art,doors:[]})
}
function buildModel(T,root,level,top){
  const vertices=[],colors=[],p=new T.Object3D(),boxes=[]
  let seed=1287
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const chalk=[0xc1b598,0xcabda0,0xb7aa90,0xb3a692]
  const worn=[0x968b76,0xa99d86,0xa3967d,0x918977]
  function tri(a,b,c,t){
    vertices.push(...a,...b,...c)
    const color=new T.Color(t)
    for(let j=0;j<3;j++)colors.push(color.r,color.g,color.b)
  }
  function quad(a,b,c,d,t){tri(a,b,c,t);tri(c,d,a,t)}
  function box(x,y,z,w,h,d,color,roll=0){
    p.position.set(x,y,z)
    p.rotation.z=roll
    p.scale.set(w,h,d)
    p.updateMatrix()
    boxes.push([p.matrix.clone(),color])
  }
  // Each stone is a trapezoid cut between octagonal rings.
  function course(outer,inner,hi,lo,segments,palette){
    for(const [c,s] of edges){
      function pt(r,t,f){
        const j=r*Math.tan(A/2)*t,x=r*c-s*j,z=r*s+c*j
        return [x,f(x,z),z]
      }
      for(let n=0;n<segments;n++){
        const a=n*2/segments-1,b=(n+1)*2/segments-1
        const L=pt(outer,a,hi),R=pt(outer,b,hi),P=pt(inner,a,hi),Q=pt(inner,b,hi)
        const tint=pick(palette)
        quad(L,R,Q,P,tint)
        quad(L,pt(outer,a,lo),pt(outer,b,lo),R,pick(palette))
        if(inner>0)quad(Q,pt(inner,b,lo),pt(inner,a,lo),P,tint)
        const seam=t=>[t[0],t[1]+.002,t[2]]
        quad(seam(L),seam(pt(outer,a+.008,hi)),seam(pt(inner,a+.008,hi)),seam(P),0x6e6454)
      }
    }
  }
  for(let n=1;n<=4;n++){
    const r=3.46-(n-1)*.39
    course(r,n===4?0:r-.39,(x,z)=>level(x,z,n),(x,z)=>level(x,z,n-1)-.14,n===4?3:5,worn)
  }
  for(const [r,base,h] of [[1.16,0,.15],[1.04,.15,.39],[1.04,.54,.42],[1.13,.96,.075],[1.19,1.035,.12]]){
    course(r,.77,()=>top+base+h,()=>top+base,2,base===.54?chalk:worn)
  }
  // Dark inset cover, iron grille and limestone upright blocks.
  course(.78,0,()=>top+.82,()=>top+.8,1,[0x332e2a])
  for(let j=-5;j<=5;j++)box(j*.129,top+1.012,0,.022,.025,2*Math.sqrt(.76**2-(j*.129)**2),0x46443c)
  for(const s of [-1,1]){
    const x=1.05*s
    box(x,top+.2,0,.51,.4,.6,0xb2a48b)
    box(x,top+.43,0,.57,.11,.65,0xc1b794)
    for(let n=0;n<5;n++)box(x,top+.485+(n+.5)*.583,0,.402,.583,.45,pick(chalk))
    box(x,top+3.49,0,.57,.18,.61,0x90866e)
    box(x,top+3.65,0,.52,.19,.52,0xb9ac91)
    box(s*.78,top+3.34,0,.42,.27,.43,0xa29984)
    // Dark mineral veins on weather-exposed faces.
    for(let j=0;j<62;j++)box(x+rnd()*.36-.18,top+.57+rnd()*2.82,(rnd()<.5?1:-1)*.231,
      .02+rnd()*.065,.02+rnd()*.07,.016,pick(worn),rnd()-.5)
  }
  box(0,top+3.91,0,2.57,.41,.57,0x938971)
  for(let i=0;i<8;i++)box((i-3.5)*.32,top+4.129,0,.319,.063,.566,pick(worn))
  for(const s of [-1,1])box(s*.16,top+4.25,0,.51,.17,.35,0xaba489,-s*.42)
  for(const s of [-1,1])box(s*.095,top+3.55,0,.039,.34,.096,0x433d33)
  const pulley=new T.Mesh(new T.TorusGeometry(.155,.034,8,28),new T.MeshStandardMaterial({color:0x3e3932,metalness:.43}))
  pulley.position.set(0,top+3.37,0)
  root.add(pulley)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  root.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.95})))
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.97}),boxes.length)
  boxes.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
