// Arco dei Becci, Via San Giovanni. OSM contributors w182516433.
// Commons 3176SanGimignanoArcoDeiBecci and Arco_dei_becci_e_torre_dei_becci.
// Exterior and vaulted public passage. The adjoining tower has its own ring.
import {mount} from '../tuscanVisit.js'
const site={
  id:'q3621762',name:'Arco dei Becci',source:'https://www.openstreetmap.org/way/182516433',
  origin:[43.4678131,11.04293975,.955806,.294],height:10.65,shift:[32.24,74.56],
  anchors:[[31.56,72.44],[35.46,73.31],[34.16,77.21],[26.36,75.04]]
}
export function apply(data,frame,key,i,j){
  if(i===8694&&j===5991)mount(data,frame,site,layout,buildModel)
}
const axis=.64,radius=1.49,spring=4.24
function layout({room,block,entry}){
  room('Volta di San Giovanni',axis,0,2*radius,4)
  entry(axis,2,2*radius)
  entry(axis,-2,2*radius,true)
  block(2.4,0,.54,4)
  for(let i=0;i<10;i++){
    const w=.69+.405*i
    block(-.85-w/2,-1.8+.4*i,w,.4)
  }
}
export function buildModel(T,root){
  let seed=433
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const stones=[0x9e876d,0xb09a7e,0x977e63,0xb5a28c,0xa28d77,0x99846f]
  const pick=()=>stones[Math.floor(random()*stones.length)]
  const chunks=[],p=new T.Object3D()
  function box(x,y,z,w,h,d,color,roll=0,yaw=0){
    p.position.set(x,y,z)
    p.rotation.set(0,yaw,roll)
    p.scale.set(w,h,d)
    p.updateMatrix()
    chunks.push([p.matrix.clone(),color])
  }
  function course(l,r,y,z,h){
    if(r<=l)return
    box((r+l)/2,y,z,r-l,h+.003,.24,0x736251)
    while(l<r-.02){
      let w=.27+.43*random()
      if(l+w+.19>r)w=r-l
      box(l+w/2,y,z,w-.013,h-.016,.26+.04*random(),pick())
      l+=w
    }
  }
  function arch(x,y,z,r,thick,depth,n,tone){
    for(let i=0;i<n;i++){
      const a=Math.PI*(i+.5)/n,t=r+thick/2
      box(x+t*Math.cos(a),y+t*Math.sin(a),z,thick,2*t*Math.tan(Math.PI/(2*n))*1.02,depth,
        i===n>>1?0xe0cfad:tone||pick(),a)
    }
  }
  // Barrel, jambs and two projecting imposts. Keep the street open end to end.
  for(let k=0;k<7;k++)arch(axis,spring,-1.71+.57*k,radius,.39,.58,25)
  for(const s of [-1,1]){
    const x=axis+s*(radius+.22)
    box(x,spring/2,0,.44,spring,4,0x796752)
    for(let j=0;j<14;j++)for(let k=0;k<6;k++)
      box(x,(j+.5)*spring/14,(k-2.5)*.665,.46,spring/14-.012,.65,pick())
    box(x,spring-.09,0,.68,.15,4.2,0x887560)
    box(x,spring-.21,0,.55,.09,4.1,0xb29d81)
  }
  const glass=new T.MeshStandardMaterial({color:0x98b2b8,transparent:true,opacity:.28,roughness:.12,depthWrite:false,side:T.DoubleSide})
  for(const s of [-1,1]){
    const l=s>0?-5.38:-1.36,z=1.87*s
    arch(axis,spring,2*s,radius,.45,.18,29,0xc7b697)
    for(let j=0;j<48;j++){
      const y=(j+.5)*.22
      if(y<5.77){
        const dx=Math.sqrt(radius**2-Math.max(0,y-spring)**2)
        course(l,axis-dx,y,z,.22)
        course(axis+dx,2.68,y,z,.22)
      }else if(j>=30&&j<35){
        course(l,.03,y,z,.22)
        course(.87,2.68,y,z,.22)
      }else course(l,2.68,y,z,.22)
    }
    const pane=new T.Mesh(new T.BoxGeometry(.82,1.1,.025),glass)
    pane.position.set(.45,7.15,z)
    root.add(pane)
    for(const x of [.03,.45,.87])box(x,7.15,z,.056,1.11,.31,0x573627)
    for(const y of [6.6,7.7])box(.45,y,z,.99,.089,.39,0x745442)
    box(.45,6.54,z,1.09,.09,.52,0xbcab8b)
    box((l+2.68)/2,8.27,z,2.68-l,.095,.49,0xab9476)
    const bays=s>0?8:4
    for(let k=0;k<bays;k++){
      const x=l+.5+k
      arch(x,8.68,2.19*s,.39,.13,.4,11)
      box(x-.48,8.65,2.16*s,.19,.64,.44,pick())
      box(x-.48,8.39,2.06*s,.17,.21,.44,pick())
    }
    course(l,2.68,9.27,2.24*s,.24)
    box((l+2.68)/2,9.47,2.18*s,2.68-l,.14,.72,0x554134)
    for(let x=l;x<2.68;x+=.18)box(x,10.57,2.05*s,.16,.12,.66,random()<.5?0x975b42:0xb97950)
  }
  // Shuttered bay beside the glazed light on the broad southern face.
  for(let j=0;j<2;j++){
    const x=-2.72+.61*j
    box(x,7,2.05,.59,1.58,.09,0x402921)
    for(let k=0;k<21;k++)box(x,6.3+.07*k,2.107,.49,.043,.045,0x674437)
  }
  // Tapered west return and roof in short courses, preserving the neighboring wall.
  for(let j=0;j<20;j++){
    const z=-1.9+j*.2,l=-3.37-z
    box((l+2.68)/2,10.51,z,2.68-l,.14,.21,0xa56947)
    box((l+2.68)/2,6.08,z,2.68-l,.17,.21,0x6d5340)
    box(l+.14,5.24,z,.32,10.48,.24,0x93806c,0,Math.PI/4)
  }
  box(2.54,5.225,0,.25,10.45,4,0x9e8972)
  box(.38,6.18,.5,.98,.14,1.3,0x684b34)
  for(let i=0;i<14;i++)for(let k=0;k<5;k++)
    box(axis+(k-2)*.595,.001,(i-6.5)*.285,.585,.019,.278,random()<.5?0x948879:0x9c9081)
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.91}),chunks.length)
  chunks.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}

