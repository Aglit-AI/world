// OSM contributors, Google aerial and March 2025 Street View, Hilgard Ave.
// Inferred heights, rear bays, side access and planting behind fence.
import {installed,replaceDefault} from '../outline.js'
const plans=[
 [[.6,4.9],[3.2,22.1],[-9.5,24],[-11.3,11.7],[-6.6,11],[-7.6,4.1],[-8.8,4.3],[-10,-3],[-7.7,-3.4],[-8.4,-7.7],[-1.9,-8.6],[-1.4,-5.6],[-.7,-5.7],[.9,4.9]],
 [[13.1,-13.3],[16.6,7.4],[9.3,8.6],[9,6.8],[5.4,7.4],[2.5,-9.7],[6.2,-10.3],[5.9,-12.1]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 plans.forEach((plan,k)=>{
  const points=plan.map(([x,z])=>frame.position(37.87808-z/111200,-122.26365+x/87900))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length!==1||r.length!==points.length)continue
   const p=points.map(([x,z])=>r.filter(([u,v])=>Math.hypot(x-u,z-v)<.82).sort(([a,b],[c,d])=>Math.hypot(x-a,z-b)-Math.hypot(x-c,z-d))[0])
   if(p.every(Boolean)&&new Set(p).size===r.length)matches.push({cell,h,p})
  }
  if(matches.length!==1)return
  const [{cell,h,p}]=matches
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.front?.entrance!=null||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const front=k?7:9,door=k?4:6
  const edges=p.map(([x,z],n)=>{
   const [u,v]=p[(n+1)%p.length],l=Math.hypot(u-x,v-z),a=(u-x)/l,b=(v-z)/l
   return {l,a,b,at:(s,d)=>[x+a*s+b*d,z+b*s-a*d],local:(X,Z)=>[(X-x)*a+(Z-z)*b,(X-x)*b-(Z-z)*a]}
  })
  const blockedAt=(x,z)=>edges.some(({local,l},n)=>{
   const [s,d]=local(x,z)
   if(n===front&&s>=0&&s<=l&&Math.abs(d-3.3)<.19&&(k||s>1.35))return true
   return s>-.12&&s<l+.12&&Math.abs(d)<.18&&(n!==door||Math.abs(s-l/2)>.61)
  })
  function draw(B,{box,tri,ground,T}){
   const y=B.base,top=y+6.65,trim=k?'#533e35':'#eee2cc',iron='#434446'
   const vertex=([x,z],h)=>[x,h,z]
   const shape=p.map(([x,z])=>new T.Vector2(x,z))
   for(const ids of T.ShapeUtils.triangulateShape(shape,[])){
    for(const level of [y,top])tri(...ids.map(i=>vertex(p[i],level)),level===y?'#968c7f':k?'#764739':'#b4b3ae',true)
   }
   edges.forEach(({l,a,b,at},n)=>{
    const m=l/2,low=Math.min(y,ground(...at(0,0)),ground(...at(l,0)))-.32
    function put(s,d,h,w,H,t,c){
     const [x,z]=at(s,d)
     box(x,h+H/2,z,w,H,t,Math.atan2(-b,a),c)
    }
    const wall=k?'#805943':'#d9c6a1'
    if(n===door){
     for(const sign of [-1,1]){
      put(m+sign*(m+.65)/2,0,low,m-.65,top-low,.2,wall)
      put(m+sign*.68,-.14,y,.09,2.35,.55,trim)
     }
     put(m,0,y+2.35,1.31,top-y-2.35,.2,wall)
     put(m,0,low,1.31,y-low,.24,wall)
     put(m,.32,y+2.35,1.9,.14,1.24,trim)
     const rise=Math.max(0,y-ground(...at(m,.9)))
     const steps=Math.ceil(rise/.16)
     for(let q=0;q<steps;q++){
      const d=.16+q*.28,h=y-q*rise/steps
      put(m,d,y-rise-.1,1.46,h-y+rise+.1,.29,'#aaa396')
      if(steps>1)for(const side of [-1,1]){
       const u=m+side*.69
       put(u,d,h-.03,.043,.94,.043,iron)
       const rail=(off,H)=>vertex(at(u,d+off),h+.91-off*rise/(steps*.28)+H)
       tri(rail(-.14,0),rail(.14,0),rail(.14,.055),iron,true)
       tri(rail(-.14,0),rail(.14,.055),rail(-.14,.055),iron,true)
      }
     }
    }else put(m,0,low,l+.05,top-low,.2,wall)
    if(k){
     put(m,.13,y+3.2,l+.22,3.4,.38,'#72665d')
     for(let q=0;q<21;q++)put(m,.33,y+3.2+q*.16,l+.12,.036,.04,q%3?'#544d49':'#897c70')
    }
    put(m,0,top-.12,l+.45,.16,.48,trim)
    const bays=n===front?3:Math.floor(l/2.65)
    for(let floor=0;floor<2;floor++)for(let q=0;q<bays;q++){
     const s=n===front?m+(q-1)*1.06:(q+.5)*l/bays
     if(n===door&&!floor&&Math.abs(s-m)<1.4)continue
     const H=y+1.14+floor*3.08,d=k&&floor?.38:.13
     put(s,d,H,1.06,1.51,.09,trim)
     put(s,d+.06,H+.07,.93,1.36,.05,k?'#484648':'#788083')
     put(s,d+.1,H+.88,.96,.055,.045,trim)
     put(s,d+.09,H,1.11,.075,.18,trim)
    }
    if(n!==front)return
    const point=(s,d,h)=>vertex(at(s,d),h)
    const rise=k?1.55:.87,depth=k?18:11
    if(k){
     // Hipped roof over the wider central block, stepping back at each end.
     const ridgeA=point(m-1.75,-5.4,top+rise),ridgeB=point(m-1.75,-15.5,top+rise)
     const corner=i=>vertex(p[i],top+.05)
     for(let i=0;i<p.length;i++){
      const end=i<5?ridgeB:ridgeA
      tri(corner(i),corner((i+1)%p.length),end,['#763e32','#935446','#854738','#7b4439','#995748','#864536','#864536','#a25c4b'][i],true)
     }
     tri(corner(0),ridgeA,ridgeB,'#763e32',true)
     tri(corner(5),ridgeB,ridgeA,'#995748',true)
     put(m-1.8,-10,top+1.42,.22,.16,10.3,'#713b34')
    }else{
    for(const d of [0,-depth])tri(point(0,d,top),point(l,d,top),point(m,d,top+rise),wall,true)
    for(const s of [-.36,l+.36]){
     const A=point(s,.44,top),B=point(m,.44,top+rise),C=point(m,-depth,top+rise),D=point(s,-depth,top)
     const color=k?(s<0?'#914e3b':'#763e32'):(s<0?'#737d7b':'#606b6c')
     tri(A,B,C,color,true);tri(A,C,D,color,true)
    }
    }
    const start=k?0:1.35
    for(let s=start;s<l;s+=k?.15:.14){
     const g=ground(...at(s,3.3))
     put(s,3.3,g-.12,k?.145:.035,k?1.85:1.48,.06,k?'#835e48':iron)
    }
    for(const h of [.12,1.27])put((start+l)/2,3.3,ground(...at(m,3.3))+h,l-start,.07,.09,k?trim:iron)
    for(let q=0;q<12;q++){
     const s=k?.25+q*.37:l-3.2+q*.24,d=k?2.4:3
     put(s,d,ground(...at(s,d))-.05,.52,(k?.8:1.34)+.1*Math.sin(q*4),.68,['#435339','#526143','#344833'][q%3])
    }
    if(!k)put(.64,1.7,ground(...at(.64,1.7))-.05,1.25,.07,3.3,'#b2a894')
   })
  }
  replaceDefault(cell,h,{id:k?'hilgard826243158':'hilgard826243155',height:k?8.2:7.52,draw,blockedAt})
 })
}
