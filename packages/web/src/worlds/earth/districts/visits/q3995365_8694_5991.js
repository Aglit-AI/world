// OSM contributors w182529610. Commons San_gimignano_torri_06 and
// Torre_dei_cugnanesi_and_via_san_giovanni. North slit and inset roof.
// The base is concealed in distant views. Threshold and rooms inferred.
import {mount} from '../tuscanVisit.js'
const site={
  id:'q3995365',name:'Torre dei Cugnanesi',height:39.2,
  source:'https://www.openstreetmap.org/way/182529610',
  origin:[43.4678131,11.04293975,.9486833,.3162278],shift:[1.225,85.225],
  anchors:[[5.56,83.27],[3.39,89.34],[-3.11,87.18],[-.94,81.11]]
}
export function apply(data,frame,key,i,j){
  if(i===8694&&j===5991)mount(data,frame,site,layout,buildModel)
}
function layout({room,block,entry}){
  entry(0,3.22,2.1)
  room('Androne',0,1.66,6.3,3.18)
  room('Dispensa',-1.57,-1.45,3.14,3.12)
  room('Studio di famiglia',1.57,-1.45,3.14,3.12)
  block(0,-3.01,6.8,.42)
  block(0,-1.46,.16,2.99,3.8)
  block(0,.06,1.5,.18,3.8)
  for(const s of [-1,1]){
    block(s*3.18,0,.44,6.4)
    block(s*2.22,3,2.34,.44)
    block(s*2.67,.06,.84,.18,3.8)
    block(s*1.72,-2.43,1.85,.63,1)
  }
}
export function buildModel(T,root){
  const parts=[],p=new T.Object3D()
  let seed=610
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const stone=[0xa79d89,0xb6af9e,0xbfb6a5,0x9d978a,0xaba596,0xc3bba9]
  function box(x,y,z,w,h,d,tint,yaw=0,roll=0){
    p.position.set(x,y,z)
    p.rotation.set(0,yaw,roll)
    p.scale.set(w,h,d)
    p.updateMatrix()
    parts.push([p.matrix.clone(),tint])
  }
  for(let side=0;side<4;side++){
    const a=side*Math.PI/2,c=Math.cos(a),s=Math.sin(a)
    const hw=side%2?3.21:3.39,r=side%2?3.39:3.21
    function stonework(x,y,z,w,h,d,tint){
      box(x*c+z*s,y,z*c-x*s,w,h,d,tint,a)
    }
    function row(l,b,y,h){
      stonework((l+b)/2,y,r-.23,b-l,h+.003,.44,0x807966)
      while(l<b-.02){
        let w=.44+rand()*.85
        if(l+w+.28>b)w=b-l
        stonework(l+w/2,y,r-.009,w-.013,h-.016,.051+rand()*.032,stone[Math.floor(rand()*6)])
        l+=w
      }
    }
    for(let j=0;j<100;j++){
      const y=.39*(j+.5)
      if(side===0&&j<8){
        const dx=j<6?1.05:Math.sqrt(1.05**2-(y-2.12)**2)
        row(-hw,-dx,y,.39)
        row(dx,hw,y,.39)
      }else if(side===2&&j>=55&&j<59){
        row(-hw,-.19,y,.39)
        row(.19,hw,y,.39)
      }else row(-hw,hw,y,.39)
    }
    const run=side%2?hw-.685:hw+.045
    for(let i=0;i<9;i++)stonework((i-4)*run/4.5,39.1,r-.32,run/4.5-.01,.2,.73,0xd3cdbb)
    for(let j=0;j<23;j++){
      const x=(rand()-.5)*(hw*2-.8)
      stonework(x,38.9-rand()*1.42,r+.036,.08+.32*rand(),.06+rand()*.2,.014,0x807d65)
    }
  }
  box(0,38.96,0,5.92,.08,5.65,0xa79f88)
  box(0,39.02,0,2.53,.11,2.1,0x474640)
  for(let k=0;k<17;k++){
    const a=(k+.5)*Math.PI/17
    box(1.19*Math.cos(a),2.12+1.19*Math.sin(a),3.225,.32,.222,.2,0xc9b89b,0,a)
  }
  for(const s of [-1,1]){
    for(let k=0;k<7;k++)box(1.19*s,.15+k*.303,3.19,.29,.295,.31,0xc0b299)
    box(1.19*s,2.1,3.21,.45,.12,.41,0x948467)
    box(2.67*s,1.87,.06,.84,3.74,.18,0xb49977)
    box(1.5*s,2.99,.06,1.5,1.5,.18,0xb49977)
    box(1.5*s,2.25,.06,1.69,.14,.26,0x64452e)
    for(const x of [.78,2.22])box(x*s,1.1,.06,.1,2.2,.23,0x79573c)
    for(const z of [-2.66,-2.21])for(const x of [.96,2.48])
      box(x*s,.41,z,.09,.82,.09,0x6b472d)
    box(s*1.72,.85,-2.43,1.85,.1,.63,0x865c38)
  }
  box(0,1.87,-1.46,.16,3.74,2.99,0xb49977)
  box(0,1.87,.06,1.5,3.74,.18,0xb49977)
  for(let k=0;k<5;k++){
    box(-1.72,1.2+k*.47,-2.43,1.85,.061,.54,0x795137)
    for(let i=0;i<3;i++)box(-2.35+i*.59,1.39+k*.47,-2.45,.41,.32,.4,0xa67046)
  }
  for(const x of [-2.59,-.85])box(x,1.95,-2.43,.08,2.18,.52,0x66462b)
  for(let k=0;k<4;k++)box(1.4,.92+k*.044,-2.41,.51,.038,.34,k===3?0xa57e50:0xd8c39c,.06*k)
  for(let k=0;k<8;k++)box(0,3.55,-2.62+.75*k,6.1,.25,.2,0x614730)
  box(0,3.78,0,6.3,.22,6,0x856344)
  for(let j=0;j<16;j++)for(let i=0;i<10;i++)
    box((i-4.5)*.6,.001,(j-7.5)*.405,.594,.018,.398,
      j<8?(rand()<.5?0xaa684c:0xb87659):stone[Math.floor(rand()*6)])
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.96}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
