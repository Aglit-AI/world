// Durant Avenue, OSM contributors (ODbL). Edges from durantBuildings.js.
// Esri World Imagery 37.8682,-122.2584; LoopNet 2515 Durant, Yelp 2515 1/2,
// KTVU and USmenuguide 2517. Heights, rear elevations, bays and setbacks
// estimated. Historic colors only; no claim that former tenants still trade.
import {replaceDefault,installed} from '../outline.js'

import {durantBuildings} from '../durantBuildings.js'
const fronts=[
  [41746141,9780,4089,10023,5982,7.35],
  [41746134,11208,5737,11251,6118,4.85],
  [41746138,10068,6359,10299,8127,9.2]
]
function available(h){
  return !installed(h)&&[null,undefined,4].includes(h.detailTier)&&
    [null,undefined,4].includes(h.coverageTier)&&h.rim?.length===1&&
    !h.doors?.length&&!h.fittings?.length&&!h.styleInfo?.spec&&
    !['hidden','lift','tiered','part','planOnly','model','profile','draw','edited',
      'reviewedShell','surveyHeight','colonnade','mappedCanopy','mappedPost',
      'entryId','claimed','reserved','owner','mappedEntry','anchor','plan',
      'reconstruction','protected','residence'].some(k=>h[k])
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const point=(a,b)=>frame.position(37.867+a/1e7,-122.259+b/1e7)
  for(const [way,a,b,c,d,height] of fronts){
    const A=point(a,b),B=point(c,d)
    const near=([x,z],[u,v])=>Math.hypot(x-u,z-v)<.85
    const hits=[]
    for(const cell of new Set(data.cells.values()))for(const h of cell.houses){
      const ring=h.rim?.[0]
      if(!ring)continue
      const edge=ring.findIndex((p,k)=>{
        const q=ring[(k+1)%ring.length]
        return near(p,A)&&near(q,B)||near(p,B)&&near(q,A)
      })
      if(edge>=0)hits.push({cell,h,edge})
    }
    if(!hits.length){
      // Supplemental OSM ways normally arrive after visits. Only claim vacant parcels.
      const h=durantBuildings(frame).ways.find(s=>s.id===way)
      if(!h)continue
      const {x,z}=h,ring=h.rim[0]
      const cell=data.cells.get(Math.floor(x/128)+','+Math.floor(z/128))
      if(!cell)continue
      const inside=([u,v],r)=>r.reduce((odd,[a,b],k)=>{
        const [c,d]=r[(k+1)%r.length]
        return (b>v)!==(d>v)&&u<a+(c-a)*(v-b)/(d-b)?!odd:odd
      },false)
      const intersects=(a,b)=>inside([a.x,a.z],b.rim[0])||
        a.rim[0].some(([u,v])=>inside([u*.94+a.x*.06,v*.94+a.z*.06],b.rim[0]))
      if([...data.cells.values()].some(c=>c.houses.some(q=>q.id===way||
        q.rim?.[0]&&(intersects(h,q)||intersects(q,h)))))continue
      const edge=ring.findIndex((p,k)=>{
        const q=ring[(k+1)%ring.length]
        return near(p,A)&&near(q,B)||near(p,B)&&near(q,A)
      })
      if(edge>=0)hits.push({cell,h,edge,late:true})
    }
    if(hits.length!==1)continue
    const {cell,h,edge}=hits[0]
    if(!available(h))continue
    const ring=h.rim[0],p=ring[edge],q=ring[(edge+1)%ring.length]
    const [from,to]=near(p,A)?[p,q]:[q,p]
    const art=shell(way,ring,edge,from,to,height)
    if(!art)continue
    if(hits[0].late)cell.houses=[...cell.houses,h]
    const result=replaceDefault(cell,h,art)
    Object.assign(result,{levels:way===41746134?1:2,pitched:false,shape:'flat',roofHeight:0,unknown:false})
  }
}
function shell(way,ring,edge,[x,z],[u,v],height){
  const L=Math.hypot(u-x,v-z),C=(u-x)/L,S=(v-z)/L,yaw=-Math.atan2(S,C)
  const post=way===41746134,west=way===41746141
  const wall=post?'#984737':west?'#e3d2ac':'#a26148'
  const dark='#343239',glass='#42606b',cream='#eee4cc',blue='#244675',gold='#e4b544'
  const floor=post?height:west?3.85:4.05
  const local=([a,b])=>[(a-x)*C+(b-z)*S,(a-x)*S-(b-z)*C]
  const points=ring.map(local),depth=Math.max(...points.map(p=>p[1]))
  if(post?L<2.8||L>4.5: L<13||L>19)return
  if(depth<(post?13:west?11:30))return
  const split=L*.47
  const doors=post?[[L/2,1.85]]:west?[[split*.48,2.2],[split+1.65,1.52]]:[[2,1.65],[L*.57,2.35]]
  const sides=ring.flatMap(([a,b],k)=>{
    if(k===edge)return []
    const [e,f]=ring[(k+1)%ring.length],len=Math.hypot(e-a,f-b)
    return len<.01?[]:[{a,b,e,f,len,dx:(e-a)/len,dz:(f-b)/len}]
  })
  function blockedAt(X,Z){
    const [t,d]=local([X,Z])
    if(Math.abs(d)<.24&&t>=0&&t<=L&&!doors.some(([m,w])=>Math.abs(t-m)<w/2-.09))return true
    for(const [m,w] of doors)if(d>=0&&d<=.58&&Math.abs(Math.abs(t-m)-w/2)<.085)return true
    return sides.some(({a,b,len,dx,dz})=>{
      const r=(X-a)*dx+(Z-b)*dz
      return r>=-.1&&r<=len+.1&&Math.abs((X-a)*dz-(Z-b)*dx)<.2
    })
  }
  function draw(b,{box,tri}){
    const base=b.base
    const at=(t,d,r)=>[x+C*t+S*d,base+r,z+S*t-C*d]
    function part(t,d,r,w,h,th,color){
      box(...at(t,d,r),w,h,th,yaw,color)
    }
    const face=(a,b,c,color)=>{tri(a,b,c,color);tri(c,b,a,color)}
    // Edge-by-edge ground shell, including the post office's full rear width.
    for(const {a,b,e,f,len,dx,dz} of sides)
      box((a+e)/2,base+(floor-.42)/2,(b+f)/2,len+.025,floor+.42,.17,-Math.atan2(dz,dx),wall)
    const cap=ring.map(([a,b])=>[a,base+floor,b])
    const center=at(L/2,depth*.45,floor)
    for(let k=0;k<cap.length;k++)face(center,cap[k],cap[(k+1)%cap.length],post?'#938e81':'#b7b3a5')
    function windowBay(t,d,bottom,w,h,cols,rows,frame=dark){
      part(t,d,bottom+h/2,w,h,.075,glass)
      for(let i=0;i<=cols;i++)part(t+w*(i/cols-.5),d-.055,bottom+h/2,.052,h,.068,frame)
      for(let i=0;i<=rows;i++)part(t,d-.06,bottom+h*i/rows,w,.055,.075,frame)
    }
    function frontage(a,b,color){
      const w=b-a,t=(a+b)/2
      if(w<.01)return
      if(post||w<1.25){part(t,0,(floor-.4)/2,w,floor+.4,.22,color);return}
      part(t,0,.045,w,.89,.2,color)
      part(t,0,(floor+2.94)/2,w,floor-2.94,.22,color)
      for(const dir of [-1,1])part(t+dir*(w/2-.1),0,1.71,.2,2.46,.22,color)
      windowBay(t,0,.48,w-.4,2.47,Math.ceil((w-.4)/1.55),1)
      part(t,-.09,2.47,w-.4,.075,.1,cream)
    }
    let cursor=0
    for(const [m,w] of doors){
      frontage(cursor,m-w/2,west&&m>split?blue:wall)
      cursor=m+w/2
      for(const dir of [-1,1]){
        part(m+dir*w/2,.26,1.28,.11,2.56,.62,post?'#bdbcb4':dark)
        part(m+dir*(w/2+.07),-.07,1.29,.13,2.58,.16,west?gold:cream)
      }
      part(m,.21,2.57,w+.13,.12,.68,dark)
      windowBay(m,.22,2.63,w,.48,2,1)
      part(m,0,(floor+3.1)/2,w,floor-3.1,.24,wall)
    }
    frontage(cursor,L,west?blue:wall)
    if(post){
      part(L/2,-.16,3.87,L-.42,1.14,.18,cream)
      part(L/2,-.22,4.59,L,.2,.36,'#a04738')
      part(L/2,-.15,3.26,L-.28,.09,.28,dark)
      for(const t of [.16,L-.16])part(t,-.13,2.4,.27,4.8,.24,wall)
      return
    }
    // Upper mass over the eastern half of the market or behind the cafe deck.
    const left=west?split:0,right=L,mid=(left+right)/2,w=right-left
    const front=west ? .08 : 4.5,back=depth-.28,D=back-front
    const top=west?height:7.14,rise=top-floor
    for(const t of [left+.08,right-.08])part(t,(front+back)/2,floor+rise/2,.16,rise,D,wall)
    part(mid,back,floor+rise/2,w,rise,.16,wall)
    const count=west?2:4,bay=w/count,brick=west?'#bd7057':'#c59976'
    for(let i=0;i<count;i++){
      const t=left+bay*(i+.5)
      part(t,front,floor+.27,bay,.54,.17,brick)
      part(t,front,top-.4,bay,.8,.17,brick)
      for(const dir of [-1,1])part(t+dir*(bay/2-.11),front,floor+rise/2,.22,rise,.17,brick)
      windowBay(t,front,floor+.54,bay-.44,rise-1.34,west?5:3,west?4:2)
    }
    if(west){
      part(mid,(front+back)/2,top-.06,w,.12,D+.25,'#acaba1')
      part(mid,-.28,3.49,w,.66,.72,blue)
      part(split/2,-.26,3.48,split,.65,.65,gold)
      part(split/2,-.19,4.28,split,.88,.31,cream)
      part(mid,-.08,top-.05,w,.14,.32,'#965141')
    }else{
      const roof='#8d4e39',ridge=front+4
      const a=at(0,front,top),c=at(L,front,top),p=at(0,ridge,height),q=at(L,ridge,height)
      const e=at(0,ridge+4,top),f=at(L,ridge+4,top)
      face(a,c,p,roof);face(c,q,p,roof);face(p,q,e,roof);face(q,f,e,roof)
      face(a,p,e,brick);face(c,q,f,brick)
      part(mid,(ridge+4+back)/2,top-.06,L,.12,back-ridge-4,'#918c80')
      part(mid,-.12,floor-.35,L,.74,.45,'#d6ad55')
      for(let i=0;i<=36;i++)part(.1+(L-.2)*i/36,.12,floor+.53,.046,1.08,.05,dark)
      for(const y of [.15,1.07])part(mid,.12,floor+y,L,.066,.08,dark)
      for(const t of [.1,L-.1])part(t,front/2,floor+.55,.11,1.1,front,brick)
    }
  }
  return {id:'southside/durant-east/'+way,height,draw,blockedAt}
}
