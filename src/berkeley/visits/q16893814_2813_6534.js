// La Cañada High School, Building A. Local metres east and south.
// DPR 523, Building A, September 2020, pp. 21–22. Approx. 235 by 100 feet.
import {handmade} from '../handmade.js'

const id='q16893814',name='La Cañada High School'
const L=35.814,W=15.24,H=3.86
const chalk='#f1efe7',stone='#d1cfc5',shadow='#99968c',sand='#c4b79d'
const steel='#828889',glass='#40555b',red='#9c3943'

export function apply(data,frame,key,i,j){
  if(i!==2813||j!==6534)return
  const [east,z]=frame.position(34.19307494,-118.17859590)
  const x=east-L
  // Never cover a subsequently surveyed or authored building.
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.campusArt?.id===id||Math.abs(h.x-x)<L&&Math.abs(h.z-z)<W)return
    if(h.rim?.[0]?.some(([a,b])=>Math.abs(a-x)<L-.2&&Math.abs(b-z)<W-.2))return
  }
  const k=key(x,z)
  if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
  const door={x:east-2.86,z:z+4.1,normal:Math.PI/2,length:1.8,primary:true}
  const rim=[[x-L,z-W],[x+L,z-W],[x+L,z+W],[x-L,z+W]]
  const art=building(x,z,door)
  data.cells.get(k).houses.push({...handmade,name,x,z,rim:[rim],size:4*W*L,
    height:H*3,levels:3,shape:'flat',pitched:false,lift:0,unknown:false,
    colour:chalk,tile:stone,anchor:door,campusArt:art})
}

function building(X,Z,door){
  const boxes=[],contacts=[]
  const part=(x,y,z,w,h,d,color,t=0)=>boxes.push([X+x,y,Z+z,w,h,d,t,color])
  function solid(x,y,z,w,h,d,color){
    part(x,y,z,w,h,d,color)
    contacts.push([X+x,Z+z,w/2,d/2,y-h/2,y+h/2])
  }
  const span=L-3,depth=W-3
  // Recess the enclosed volume on every side, leaving the colonnade open.
  solid(0,1.49,0,2*span,4.02,2*depth,sand)
  for(let n=0;n<3;n++){
    const y=n*H
    if(n)solid(0,y+H/2,0,span*2,H,depth*2,stone)
    solid(0,y+H-.14,0,2*L,.28,2*W,chalk)
    for(const s of [-1,1]){
      for(let k=-5;k<=5;k++){
        const a=k*6.48
        if(!n)solid(a,H/2,s*14.62,.44,H,.51,chalk)
        else{
          part(a,y+H/2,s*14.62,.44,H,.51,chalk)
          part(a+Math.sign(-a)*.01,y+.52,s*14.64,6.47,1.04,.17,chalk)
          part(a,y+H-.39,s*14.64,6.47,.5,.23,stone)
        }
        part(a,y+1.92,s*(depth+.03),5.75,1.88,.055,glass)
        for(const u of [-1.92,-.96,0,.96,1.92])
          part(a+u,y+1.92,s*(depth+.08),.052,1.91,.075,steel)
        part(a,y+.94,s*(depth+.12),5.87,.1,.25,stone)
      }
      for(const b of [-10.8,-3.6,3.6,10.8]){
        if(!n)solid(s*34.55,H/2,b,.55,H,.46,chalk)
        else part(s*34.55,y+H/2,b,.55,H,.46,chalk)
      }
      for(const b of [-4.1,4.1]){
        part(s*(span+.04),y+1.26,b,.08,2.52,2.18,steel)
        for(const u of [-.49,.49]){
          part(s*(span+.10),y+1.2,b+u,.06,2.31,.9,red)
          part(s*(span+.14),y+1.61,b+u,.03,.91,.73,glass)
          part(s*(span+.17),y+1,b+u,.04,.09,.81,stone)
        }
      }
      if(n){
        part(s*35,y+.48,0,.16,.95,22,stone)
        for(const end of [-1,1]){
          const b=end*13.05
          for(const h of [.05,1.08])part(s*35,y+h,b,.08,.07,4.21,chalk)
          for(let a=-9;a<=9;a++){
            part(s*35,y+.55,b+a*.22,.055,1.05,.035,stone)
          }
        }
      }
    }
  }
  for(const s of [-1,1]){
    for(const b of [-7.2,0,7.2]){
      part(s*35.21,7.27,b,.34,7.15,5.88,chalk)
      part(s*35.4,4.55,b,.06,1.63,5.84,'#e8e5dc')
    }
    // Exposed ribs under the projecting slab.
    for(let a=-14;a<=14;a++)part(s*34.3,3.5,a,2.97,.18,.09,stone)
    for(let a=0;a<3;a++)part(s*(33+a),3.5,0,.09,.18,30,stone)
  }
  for(const b of [-2.1,2.1]){
    solid(L+6,4.4,b,.1,9.4,.1,steel)
    part(L+6,9.14,b,.17,.17,.17,'#b89957')
  }
  return {id,door,wall(){},splitContact:()=>true,
    blockedAt(x,z){return contacts.some(([a,b,w,d,lo])=>lo<2&&Math.abs(x-a)<w&&Math.abs(z-b)<d)},
    interior(host,kit){
      if(!kit.store)return
      const o=kit.offset,y=o.y+host.base
      for(const [x,z,w,d,lo,hi] of contacts)
        kit.store.add(kit.solid(o.x+x,o.z+z,w,d,0,y+lo,y+hi,'wall'))
    },
    drawElevation(h,{i,T,box,parent,base}){
      if(i)return true
      for(const [x,y,z,w,height,d,t,color] of boxes)box(x,base+y,z,w,height,d,t,color)
      const canvas=document.createElement('canvas')
      canvas.width=1536
      canvas.height=432
      const ctx=canvas.getContext('2d')
      ctx.font='bold 165px Georgia'
      ctx.textAlign='center'
      ctx.lineWidth=5
      for(const [label,y] of [['LA CAÑADA',184],['HIGH SCHOOL',360]]){
        ctx.strokeStyle=shadow
        ctx.strokeText(label,768,y,1400)
        ctx.fillStyle=chalk
        ctx.fillText(label,766,y-3,1400)
      }
      const map=new T.CanvasTexture(canvas)
      map.colorSpace=T.SRGBColorSpace
      const sign=new T.Mesh(new T.PlaneGeometry(5.78,1.6),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
      sign.position.set(X+35.445,base+4.55,Z)
      sign.rotation.y=Math.PI/2
      sign.userData.lightSource=false
      sign.addEventListener('dispose',()=>{map.dispose();sign.material.dispose();sign.geometry.dispose()})
      parent.add(sign)
      return true
    }}
}

