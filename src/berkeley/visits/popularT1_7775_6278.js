import {installed,replaceDefault} from '../outline.js'

// Rua Garrett, west to east. July 2018 David Estrela panorama, July 2024 Street View.
// The metro stair is in the public square, outside these three envelopes.
const row=[
  ['5929bb16-e56c-444b-be7a-042ba2adcb20',6,5,'#e5cfaa','CASA HAVANEZA'],
  ['1f3c3064-48a9-464e-bcf6-d7eafbf8a6fb',3,4,'#f1e7d6','A BRASILEIRA'],
  ['c7061fbc-865c-46c3-a9c4-bf95ad1e9406',4,4,'#f2e5ce','RETROSARIA']
]
const stone='#efe2cc',iron='#242927',oak='#48312b'
function shell(h,[id,count,levels,paint,label],index){
  const rim=h.rim[0],height=4.6+(levels-1)*3.35
  const edges=rim.map(([x,z],i)=>{
    const [X,Z]=rim[(i+1)%rim.length],l=Math.hypot(X-x,Z-z)
    return {x,z,l,u:(X-x)/l,v:(Z-z)/l,south:(Z+z)/2}
  }).filter(e=>e.l>.01)
  const front=edges.filter(e=>e.l>7).sort((a,b)=>b.south-a.south)[0]
  if(!front||Math.abs(front.v)>.45)return
  const doors=index===0?3:index===1?1:3
  const entry=front.l*(index===0?.5:index===1?.5:1/6)
  function blockedAt(x,z){
    return edges.some(e=>{
      const dx=x-e.x,dz=z-e.z,t=dx*e.u+dz*e.v
      return t>-.16&&t<e.l+.16&&Math.abs(dx*e.v-dz*e.u)<.2&&
        !(e===front&&Math.abs(t-entry)<.79)
    })
  }
  function draw(b,{T,box,tri,glassSheet,signs}){
    const y=b.base,top=b.eave
    const contour=rim.map(([x,z])=>new T.Vector2(x,z))
    const faces=T.ShapeUtils.triangulateShape(contour,[])
    const point=(i,a)=>[rim[i][0],a,rim[i][1]]
    for(const [i,j,k] of faces){
      for(let f=0;f<levels;f++){
        const a=f?y+4.6+(f-1)*3.35:y
        tri(point(i,a),point(k,a),point(j,a),'#ad9077')
        if(f)tri(point(i,a-.06),point(j,a-.06),point(k,a-.06),stone)
      }
      tri(point(i,top),point(j,top),point(k,top),stone)
      tri(point(i,top),point(k,top),point(j,top),'#b86143',true)
    }
    for(const e of edges){
      const {x,z,u,v,l}=e,angle=-Math.atan2(v,u)
      const p=(s,a,d=0)=>[x+u*s+v*d,y+a,z+v*s-u*d]
      const bar=(s,a,w,H,D,c,d=0)=>box(...p(s,a,d),w,H,D,angle,c)
      const main=e===front
      const side=(index===0&&Math.abs(v)>.93&&l>30)
      if(!main&&!side){bar(l/2,height/2-.45,l,height+.9,.26,paint);continue}
      const n=main?count:Math.round(l/3)
      const baseN=main?doors:n
      bar(l/2,-.47,l,.94,.28,stone)
      for(let f=0;f<levels;f++){
        const a=f?4.6+(f-1)*3.35:0,H=f?3.35:4.6
        const N=f?n:baseN,w=l/N,bal=f===1||f===2
        const width=f?1.32:w-.58,lo=bal?.17:f?.85:0,hi=f?2.67:3.78
        const arch=main&&!f&&index!==0
        for(let j=0;j<N;j++){
          const s=(j+.5)*w,r=width/2,door=main&&!f&&Math.abs(s-entry)<.1
          for(const k of [-1,1]){
            bar(s+k*(w+width)/4,a+H/2,(w-width)/2,H,.28,f?paint:stone)
            bar(s+k*r,a+(lo+hi)/2,.105,hi-lo,.35,f?stone:oak)
          }
          if(lo)bar(s,a+lo/2,width,lo,.28,paint)
          bar(s,a+(hi+H)/2,width,H-hi,.28,f?paint:index===1?oak:stone)
          const foot=door?.82:0
          for(const k of [-1,1]){
            glassSheet(p(s+k*foot,a+lo,-.09),p(s+k*r,a+lo,-.09),hi-lo-(arch?1:0))
            bar(s+k*foot,a+(lo+hi-(arch?1:0))/2,.065,hi-lo-(arch?1:0),.1,f?stone:oak,-.06)
          }
          if(arch){
            for(let m=0;m<32;m++){
              const t=(m+.5)/16-1,hump=Math.sqrt(1-t*t),q=s+t*r
              bar(q,hi-(1-hump)/2,width/32+.002,1-hump,.3,stone)
              bar(q,hi-1+hump,width/32+.005,.15,.36,oak)
              glassSheet(p(q-r/32,hi-1,-.09),p(q+r/32,hi-1,-.09),hump)
            }
          }
          bar(s,a+hi-(arch?1:.54),width,.07,.13,f?stone:oak)
          bar(s,a+hi,width+.32,.14,.39,stone)
          if(bal){
            bar(s,a+.1,1.88,.16,.72,stone,.21)
            for(const h of [.29,1.08])bar(s,a+h,1.8,.055,.055,iron,.55)
            for(let k=-6;k<=6;k++)bar(s+k*.145,a+.67,.03,.84,.035,iron,.55)
            for(const k of [-1,1])bar(s+k*.88,a+1.08,.05,.05,.5,iron,.31)
          }
        }
      }
      bar(l/2,height-.16,l,.28,.64,stone)
      bar(l/2,4.48,l,.15,.46,stone)
      if(main){
        const s=index===0?l/6:l/2
        signs.push({name:label,engraved:true,light:index===1,theme:{tint:oak},
          plaque:y+4.13,projection:.18,letterHeight:.32,
          front:{a:x+u*s,c:z+v*s,nx:v,nz:-u,l:index===0?l/3-.5:l-.65}})
        // Tiled hip above the street range, set back from both party lines.
        const d=Math.min(4,l*.31),ridge=top-y+1.94
        const A=p(0,top-y),B=p(l,top-y),C=p(l,top-y,-2*d),D=p(0,top-y,-2*d)
        const E=p(d,ridge,-d),F=p(l-d,ridge,-d)
        for(const [a,b,c] of [[A,B,F],[A,F,E],[B,C,F],[C,D,E],[C,E,F],[D,A,E]])
          tri(a,b,c,'#bb654c',true)
      }
    }
  }
  return {id:'garrett-'+id,height,draw,blockedAt}
}

export function apply(data,frame,key,i,j){
  if(i!==7775||j!==6278)return
  for(const [index,spec] of row.entries()){
    const matches=[]
    for(const cell of data.cells.values())for(const h of cell.houses)
      if(h.id==='overture-'+spec[0])matches.push([cell,h])
    if(matches.length!==1)continue
    const [cell,h]=matches[0]
    if(installed(h)||h.rim?.length!==1||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
      h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||
      h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.hidden||
      h.lift||h.tiered||h.openings||h.reconstruction)continue
    const plan=shell(h,spec,index)
    if(plan)replaceDefault(cell,h,plan)
  }
}
