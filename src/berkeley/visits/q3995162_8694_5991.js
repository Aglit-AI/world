// Torre Chigi, OSM contributors w182531425. Piazza del Duomo front and
// transition to brick after three stone floors: San_gimignano_piazza_duomo_03_torre.JPG.
import {mount} from '../tuscanVisit.js'
const site={
  id:'q3995162',name:'Torre Chigi',height:30,
  source:'https://www.openstreetmap.org/way/182531425',
  origin:[43.4678131,11.04293975,.5,.8660254],shift:[37.845,-15.975],
  anchors:[[34.16,-16.41],[39.36,-19.44],[41.53,-15.54],[36.33,-12.51]]
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  // The palace follows the same four corners around its recess. Only
  // the four-sided tower ring owns this model. Leave the block untouched.
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length===1&&h.rim[0].length===4)houses.add(h)
  }
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,buildModel)
}
function layout({entry,room,block}){
  entry(0,3,1.98)
  room('Ingresso',0,1.55,3.98,3)
  room('Archivio',0,-1.3,3.98,2.7)
  for(const s of [-1,1]){
    block(s*2.07,0,.34,6)
    block(s*1.61,2.82,1.24,.36)
    block(s*1.36,.05,1.16,.21,4.1)
    block(s*.78,.05,.13,.29,2.42)
  }
  block(0,-2.82,4.46,.36)
  block(0,-2.37,3.26,.49,2.25)
}
const lights=[[0,1.98,2.61],[5.1,1.94,2.27],[10.14,.35,1.68],[15,.63,2.03],[20.02,.63,2.03]]
export function buildModel(T,root){
  const parts=[],p=new T.Object3D()
  let seed=425
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const stone=[0xbaab95,0xc9bda7,0xa69a87,0xb8ab99,0xcebfab]
  const clay=[0xb57654,0xab714f,0xbf8768,0xba825d,0xa56f50]
  function box(x,y,z,w,h,d,color,roll=0,yaw=0){
    p.position.set(x,y,z)
    p.rotation.set(0,yaw,roll)
    p.scale.set(w,h,d)
    p.updateMatrix()
    parts.push([p.matrix.clone(),color])
  }
  for(let side=0;side<4;side++){
    const a=side*Math.PI/2,c=Math.cos(a),s=Math.sin(a)
    const r=side%2?2.23:3,w=side%2?3:2.23
    function band(l,b,y,h,palette){
      const x=(l+b)/2
      box(c*x+s*(r-.19),y,c*(r-.19)-s*x,b-l,h+.002,.32,0x87735d,0,a)
      while(l<b-.02){
        let d=palette===clay?.37+random()*.34:.48+random()*.45
        if(l+d+.22>b)d=b-l
        const m=l+d/2
        box(c*m+s*r,y,c*r-s*m,d-.012,h-.014,.09,palette[Math.floor(random()*5)],0,a)
        l+=d
      }
    }
    for(let k=0;k<114;k++){
      const h=k<42?.32:.23,y=k<42?(k+.5)*h:13.44+(k-41.5)*h
      const palette=k<42?stone:clay
      const light=side===0&&lights.find(([base,width,rise])=>y>=base&&y<base+rise+width/2)
      if(light){
        const [base,width,rise]=light
        const dx=Math.sqrt((width/2)**2-Math.max(0,y-base-rise)**2)
        band(-w,-dx,y,h,palette)
        band(dx,w,y,h,palette)
      }else band(-w,w,y,h,palette)
    }
  }
  // Match district facadeGlass on individual panes owned by this disposable group.
  const glass=new T.MeshBasicMaterial({color:0xa6d4e3,transparent:true,opacity:.115,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  for(const [base,width,rise] of lights){
    const r=width/2+.1
    for(let j=0;j<15;j++){
      const a=Math.PI*(j+.5)/15
      box(r*Math.cos(a),base+rise+r*Math.sin(a),3.05,.21,r*.216,.18,
        base>14?0x9a5b3c:0xb29b7b,a)
    }
    if(base===0)continue
    const pane=new T.Mesh(new T.BoxGeometry(width,rise+width/2,.021),glass)
    pane.position.set(0,base+rise/2+width/4,2.87)
    pane.name='chigi-'+base
    pane.userData.glass=true
    root.add(pane)
    box(0,base,2.91,width+.37,.11,.55,0xbba589)
    for(const s of [-1,1])box(s*width/2,base+rise/2,2.89,.053,rise,.12,0x563c30)
    if(base===5.1){
      for(const s of [-1,1])for(let j=0;j<5;j++)
        box(s*(.55+.19*j),base+1.06,3.13,.18,2.16,.08,0x563b2e,s*.003)
    }
  }
  for(const y of [4.65,9.45,13.35,18.75,23.55,26.2,28.7]){
    for(const x of [-1.74,-.59,.59,1.74]){
      box(x,y,3.064,.195,.225,.05,0x473e34)
      if(y<25){
        box(x,y-.26,3.18,.28,.28,.43,0x978570)
        box(x,y-.45,3.11,.25,.15,.28,0x867562)
      }
    }
  }
  box(0,29.96,0,4.56,.1,6.09,0xa57858)
  for(let i=0;i<6;i++){
    box(0,4.11,-2.4+i*.93,4.04,.31,.19,0x583d2a)
    box(0,.22+.37*i,-2.37,3.26,.06,.49,0x724831)
    for(let j=0;j<15;j++)box(-1.44+j*.205,.39+.37*i,-2.39,.18,.22+.08*random(),.31,
      [0x7e3d32,0x8e6b39,0x5a583f,0x794f38][Math.floor(random()*4)])
  }
  for(const s of [-1,1]){
    box(s*1.6,1.1,-2.37,.075,2.23,.5,0x5c402d)
    box(s*1.36,2,.05,1.16,4,.21,0xc7ab83)
    box(s*.78,1.21,.05,.13,2.42,.29,0x634231)
  }
  box(0,3.24,.05,1.58,1.6,.21,0xc7ab83)
  box(0,2.46,.05,1.82,.17,.32,0x634231)
  box(0,4.3,0,4,.16,5.63,0x886349)
  for(let j=0;j<16;j++)for(let i=0;i<8;i++)
    box((i-3.5)*.49,.001,(j-7.5)*.375,.48,.019,.365,clay[Math.floor(random()*5)])
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.95}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
