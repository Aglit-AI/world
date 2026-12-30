import {handmade,preserved} from '../handmade.js'
// Jerusalem Citadel, north projection opposite Jaffa Gate.
// © OpenStreetMap contributors https://www.openstreetmap.org/relation/136164
// https://www.tod.org.il/wp-content/uploads/2023/10/MAP-ENG.pdf p2
// https://commons.wikimedia.org/wiki/File:Jaffa_gate_(Jerusalem,_Israël_2013)_(8683268934).jpg
// Paul Arps, 2013. Relative heights, courses and offsets estimated.
// Retain the tile's original inner ring, foundation and ground contacts.
const corners=[[-6.67,45.77],[-9.83,26.84],[4.77,23.11],[8.77,35.18]]
const limestone=['#d2c4a9','#c8b99e','#cec0a6','#d7c9b1','#c5b69d','#d1bfa2']
export function apply(data,frame,key,i,j){
  if(i!==9795||j!==6665)return
  const [X,Z]=frame.position(31.7766282,35.2275435)
  const [a,b]=frame.position(31.776657,35.2275798)
  const L=Math.hypot(a-X,b-Z),c=(a-X)/L,s=(Z-b)/L
  const point=(x,z)=>corners.findIndex(([u,v])=>
    Math.hypot(c*(x-X)-s*(z-Z)-u,s*(x-X)+c*(z-Z)-v)<1.35)
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(preserved(h)||h.campusArt||h.profile||h.model||h.lift||h.part||h.residence||h.tiered||!h.rim?.[1])continue
    const ring=h.rim[0].map(p=>point(...p))
    if(!corners.every((_,k)=>ring.includes(k)))continue
    Object.assign(h,handmade,{name:'Tower of David',shape:'flat',pitched:false,unknown:false,
      colour:'#b7a68c',tile:'#c5b597',height:12,levels:3,
      campusArt:{id:'jerusalem-citadel',wall(){},
      drawElevation(building,{i,box,quad}){
        if(i)return false
        const edge=building.rim[0],base=building.base,wall=base+building.height
        const sign=Math.sign(edge.reduce((sum,[x,z],k)=>{
          const [u,v]=edge[(k+1)%edge.length]
          return sum+x*v-u*z
        },0))
        for(let k=0;k<edge.length;k++){
          const [x,z]=edge[k],[u,v]=edge[(k+1)%edge.length]
          dress(x,z,u,v,Math.hypot(u-x,v-z))
        }
        return false
        function dress(x,z,u,v,l){
          if(l<1)return
          const start=point(x,z),end=point(u,v),face=Math.min(start,end)
          const tower=face>=0&&Math.abs(start-end)===1
          const yaw=-Math.atan2(v-z,u-x)
          function block(t,y,w,h,d,o,color){
            box(x+((u-x)*t+sign*(v-z)*o)/l,y,z+((v-z)*t-sign*(u-x)*o)/l,w,h,d,yaw,color)
          }
          const count=Math.max(1,Math.round(l/(tower?2.12:1.66)))
          for(let k=0;k<count;k++){
            const t=(k+.5)*l/count
            block(t,wall+.52,l/count*.71,1.05,.82,-.35,limestone[k%6])
            if(tower)block(t,wall+.54,.14,.47,.05,.09,'#51483c')
          }
          // Continue down the incline and around both shoulders. Flat stone
          // faces on the long curtains keep the mesh light away from the bay.
          if(!tower&&start<0&&end<0)return
          function surface(t,y){
            return [x+((u-x)*t+sign*(v-z)*.045)/l,y,z+((v-z)*t-sign*(u-x)*.045)/l]
          }
          const rows=Math.max(1,Math.round((wall-base)/.55)),dy=(wall-base)/rows
          for(let r=-5;r<rows;r++){
            let seed=(r+7)*353+Math.round(l*100)
            const sample=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
            const y=base+r*dy
            for(let t=0;t<l-.04;){
              const span=(t===0 ? .36:.78)+sample()*.81
              const w=l-t<span+.32?l-t:span
              const tone=limestone[Math.floor(sample()*limestone.length)]
              if(tower)block(t+w/2,y+dy/2,w-.028,dy-.025,.11,.017+.032*sample(),tone)
              else{
                const a=sign>0?t+w-.014:t+.014,b=2*t+w-a
                quad(surface(a,y+.012),surface(b,y+.012),surface(b,y+dy-.012),surface(a,y+dy-.012),tone)
              }
              t+=w
            }
          }
          if(face!==1)return
          const mid=l/2,y=wall-6.1
          block(mid,y,1.15,2,.24,.11,'#dfd1b5')
          block(mid,y,.85,1.68,.08,.245,'#282520')
          for(let k=-2;k<=2;k++)block(mid+k*.15,y,.037,1.7,.05,.31,'#514f47')
          for(let k=-4;k<=4;k++)block(mid,y+k*.18,.9,.038,.045,.34,'#696458')
          for(const t of [1.52,mid,l-1.52]){
            block(t,wall-.55,.27,.74,.08,.13,'#43392d')
            for(let k=-1;k<=1;k++){
              for(let step=0;step<3;step++)
                block(t+k*.72,wall-2.57+step*.19,.32,.21,.43+step*.23,.19+step*.11,['#93836b','#a6977c','#b9a88b'][step])
              block(t+k*.72,wall-1.68,.71,.91,1,.45,limestone[2+k])
            }
            block(t,wall-1.16,2.26,.16,1.13,.48,'#ddcdb1')
          }
        }
      }}})
    return
  }
}
