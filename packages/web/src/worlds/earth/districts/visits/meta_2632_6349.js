// 1 Hacker Way. Public outdoor photo spot only. Keep the office boundary,
// Willow Road signals, cycle paths, existing entrances and private drives.
// City EA-1, May 16 2012. San Mateo County Imagery2022 (ImageServer),
// Fotospot /attractions/california/meta-sign, 2023 and 2025 views.
// OFM 20261220_080001_pt, OSM contributors. Geometry fitted, not surveyed.
import * as T from 'three'
import {handmade} from '../handmade.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'
const id='meta-east-photo',name='Meta sign · 1 Hacker Way'
const yaw=-.4,c=Math.cos(yaw),s=Math.sin(yaw)
export function apply(data,frame,key,i,j){
  if(i!==2632||j!==6349||!data.mask||!data.names)return
  const [x,z]=frame.position(37.482406,-122.149897)
  const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
  const local=(a,b)=>[(a-x)*c-(b-z)*s,(a-x)*s+(b-z)*c]
  // Register against the 38-vertex office footprint across the parking
  // lanes. It is an anchor, never a source of public rooms or entries.
  const [ox,oz]=frame.position(37.4824,-122.1499)
  let hits=0
  for(const part of data.cells.values()){
    if(part.sites.some(t=>t.id===id||t.art?.id===id||Math.hypot(t.x-x,t.z-z)<5&&t.kind==='monument'))return
    for(const h of part.houses){
      if(Math.hypot(h.x-x,h.z-z)<8)return
      const ring=h.rim[0]
      if(ring.length===38&&[[-15.3,-88.3],[35.4,-74.1],[42.5,-83.1]].every(([u,v])=>
        ring.some(([a,b])=>Math.hypot(a-ox-u,b-oz-v)<1.2)))hits++
    }
  }
  if(hits!==1||data.names.some(([n,a,b])=>Math.hypot(a-x,b-z)<8&&/thumb|meta sign|facebook sign/i.test(n)))return
  const partAt=(a,b)=>{
    const k=key(a,b)
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
    return data.cells.get(k)
  }
  const edge=[[-3.46,1.13],[-6.21,2.45],[-6.56,3.86],[-6.49,5.33],[-5.79,6.84],
    [-4.84,7.83],[-2.62,8.67],[-1.28,8.7],[.02,8.31],[1.72,7.02],[5.12,.98],
    [5.05,.7],[1.67,1.18],[-1.8,1.25]]
  const ring=edge.map(p=>at(...p)),xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1])
  const left=Math.min(...xs),top=Math.min(...zs),right=Math.max(...xs),bottom=Math.max(...zs)
  function paved(a,b){
    if(a<left||a>right||b<top||b>bottom)return false
    let hit=false
    for(let j=0,k=ring.length-1;j<ring.length;k=j++){
      const [u,v]=ring[j],[m,n]=ring[k]
      if((v>b)!==(n>b)&&a<u+(m-u)*(b-v)/(n-v))hit=!hit
    }
    return hit
  }
  const plaza={paths:[ring],surface:'unpaved',finish(ctx){
    ctx.save();ctx.beginPath();ctx.moveTo(...ring[0])
    for(const p of ring.slice(1))ctx.lineTo(...p)
    ctx.closePath();ctx.clip()
    ctx.fillStyle='#d6c4a1';ctx.fillRect(left,top,right-left,bottom-top)
    for(let n=0;n<185;n++){
      ctx.fillStyle=n%2?'#c9b791':'#dfd0ae'
      ctx.fillRect(left+(n*73%191)/191*(right-left),top+(n*53%181)/181*(bottom-top),.13,.092)
    }
    ctx.restore()
  }}
  const old=data.mask.paving
  data.mask.paving=(a,b)=>paved(a,b)||!!old?.(a,b)
  const fits=([a,b,kind])=>{
    if(kind==='mapped')return true
    const [u,v]=local(a,b)
    return !paved(a,b)&&!(u> -4.5&&u<4.5&&v> -1.5&&v<7.9)
  }
  for(let a=Math.floor(left/128)*128;a<right;a+=128)
  for(let b=Math.floor(top/128)*128;b<bottom;b+=128){
    const part=partAt(a,b)
    part.sites.push({kind:'plaza',plaza,x0:Math.max(left,a),z0:Math.max(top,b),
      x1:Math.min(right,a+128),z1:Math.min(bottom,b+128)})
    ;(part.artTreeChecks??=[]).push(fits)
    part.trees=part.trees.filter(fits)
  }
  // Use the visitor's side of the kerb for search, never the road or the
  // centre of a solid. The compact map gets the physical sign footprint.
  data.names.push([name,...at(0,6.8),false,'poi',undefined,undefined,'attraction'])
  const outline=[[-2.77,-.23],[2.77,-.23],[2.77,.23],[-2.77,.23]].map(p=>at(...p))
  partAt(x,z).sites.push({...handmade,id,kind:'monument',type:'sign',name,x,z,ring:outline,draw})
  function draw(site,ground,{box,parent},store,offset){
    const base=ground(x,z)
    const assets=[]
    function block(u,v,w,h,t,y,tint,turn=0){
      const [a,b]=at(u,v)
      box(a,base+y+h/2,b,w,h,t,yaw+turn,tint)
      if(store&&offset)store.add(solid(offset.x+a,offset.z+b,w/2,t/2,yaw+turn,
        offset.y+base+y,offset.y+base+y+h,'wall'))
    }
    block(0,0,5.54,3.24,.46,.44,'#383938')
    block(.63,.27,8.14,.71,1.35,-.27,'#816650')
    block(-.8,1.13,5.54,.7,.2,-.28,'#d6c3a0')
    block(3.47,.92,3.1,.7,.2,-.28,'#d6c3a0',.14)
    block(-3.48,.33,.18,.7,1.65,-.28,'#d6c3a0')
    // Painted address plate and earlier Sun lettering. No luminous cards.
    for(const side of [-1,1]){
      const canvas=document.createElement('canvas')
      canvas.width=1024;canvas.height=600
      const g=canvas.getContext('2d')
      g.fillStyle=side>0?'#fafafa':'#aba599';g.fillRect(0,0,1024,600)
      g.fillStyle='#262b31';g.fillRect(0,462,1024,138)
      if(side>0){
        const loop=(x,y,w,h,weight,tone)=>{
          g.save();g.translate(x,y);g.scale(w,h);g.lineWidth=weight
          g.strokeStyle=tone;g.lineJoin='round';g.lineCap='round';g.beginPath()
          g.moveTo(0,0)
          g.bezierCurveTo(-.43,-.78,-.67,-.37,-.94,.27)
          g.bezierCurveTo(-1.13,.87,-.53,1.02,0,0)
          g.bezierCurveTo(.43,-.78,.67,-.37,.94,.27)
          g.bezierCurveTo(1.13,.87,.53,1.02,0,0)
          g.stroke();g.restore()
        }
        const blue=g.createLinearGradient(310,0,714,0)
        blue.addColorStop(0,'#1263ab');blue.addColorStop(.5,'#248bdc');blue.addColorStop(1,'#0863bc')
        loop(512,195,202,237,.173,blue)
        loop(89,519,37,44,.18,'white')
        g.fillStyle='white';g.font='500 67px sans-serif';g.fillText('Meta',142,553)
        g.textAlign='right';g.font='500 56px sans-serif';g.fillText('1 Hacker Way',983,552)
      }else{
        g.fillStyle='#4c463f';g.textAlign='center'
        g.font='italic bold 260px serif';g.fillText('Sun',530,284)
        g.font='66px sans-serif';g.fillText('microsystems',523,371)
      }
      const tex=new T.CanvasTexture(canvas)
      tex.colorSpace=T.SRGBColorSpace
      const geo=new T.PlaneGeometry(5.54,3.24)
      const paint=new T.MeshStandardMaterial({map:tex,roughness:.82})
      const m=new T.Mesh(geo,paint),[a,b]=at(0,.236*side)
      m.rotation.y=yaw+(side<0?Math.PI:0)
      m.position.set(a,base+2.06,b)
      parent.add(m);assets.push(tex,geo,paint)
    }
    // Low, irregular evergreen massing behind the sign and off the pad.
    // Existing mapped trees and all circulation keep their positions.
    const leaf=new T.IcosahedronGeometry(1,0)
    const mat=new T.MeshStandardMaterial({roughness:1,flatShading:true})
    const foliage=new T.InstancedMesh(leaf,mat,33)
    const m=new T.Object3D()
    let n=0
    for(const [u,v] of [[-5,-1.5],[-3.6,-2],[-1.5,-2.5],[.6,-2.7],[2.7,-2.3],[4.4,-1.5],
      [5.7,-1.8],[6.9,-1.6],[-8,1],[-8.2,3.1],[-7.9,5.5]]){
      const [a,b]=at(u,v),y=ground(a,b)
      for(let j=0;j<3;j++){
        m.position.set(a+.44*Math.sin(n*2),y+.34+j*.19,b+.4*Math.cos(n*2))
        m.rotation.set(n*.12,n*.77,.1)
        m.scale.set(1.14-.13*j,.72,.92)
        m.updateMatrix()
        foliage.setMatrixAt(n,m.matrix)
        foliage.setColorAt(n,new T.Color(['#425639','#617341','#596830'][n%3]));n++
      }
    }
    parent.add(foliage);assets.push(leaf,mat,foliage)
    const release=()=>{parent.removeEventListener('removed',release);for(const a of assets)a.dispose()}
    parent.addEventListener('removed',release)
  }
}
