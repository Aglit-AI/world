// OpenStreetMap contributors. Virginia St, Google aerial and March 2025 Street View.
// Rear courtyard elevations inferred from the street wing. Heights, access and side bays inferred.
import {installed,replaceDefault} from '../outline.js'
const plans=[
 [[14.6,-3.8],[13.7,-3.7],[14.5,1.3],[4.7,2.9],[3.8,-2.1],[2.6,-1.9],[1.1,-11.6],[5,-12.2],[5.6,-8.8],[9.8,-9.5],[9.2,-12.9],[13,-13.5]],
 [[-3.9,-27],[.8,1.6],[-11.9,3.7],[-16.9,-25.7],[-12,-26.5],[-11.9,-25.7]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 plans.forEach((plan,k)=>{
  const points=plan.map(([x,z])=>frame.position(37.8776-z/111200,-122.25945+x/88000))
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
  const height=k?11.6:10.8
  const edges=p.map(([x,z],n)=>{
   const [u,v]=p[(n+1)%p.length],l=Math.hypot(u-x,v-z),a=(u-x)/l,b=(v-z)/l
   const opening=k?(n===5?[3.45,7.05]:null):(n===8?[1.35,2.75]:null)
   return {l,a,b,opening,at:(s,d)=>[x+a*s+b*d,z+b*s-a*d],local:(X,Z)=>[(X-x)*a+(Z-z)*b,(X-x)*b-(Z-z)*a]}
  })
  function blockedAt(x,z){
   return edges.some(({l,local,opening},n)=>{
    const [s,d]=local(x,z)
    // The balcony rail is overhead. Keep the garage approach passable.
    return s>-.1&&s<l+.1&&Math.abs(d)<.16&&(!opening||s<opening[0]||s>opening[1])
   })
  }
  function draw(B,{box,tri,ground,T}){
   const y=B.base,top=y+height,red='#994e40',cream='#e0d6c2',iron='#393735',tile='#ad6041'
   const shape=p.map(([x,z])=>new T.Vector2(x,z))
   for(const ids of T.ShapeUtils.triangulateShape(shape,[])){
    for(const level of [y,top])tri(...ids.map(i=>[p[i][0],level,p[i][1]]),level===y?'#908579':k?'#d8d4c9':tile,true)
   }
   edges.forEach(({l,a,b,at,opening},n)=>{
    const m=l/2,low=Math.min(y,ground(...at(0,0)),ground(...at(l,0)))-.32
    function put(s,d,h,w,H,t,c){
     if(w<=0||H<=0)return
     const [x,z]=at(s,d)
     box(x,h+H/2,z,w,H,t,Math.atan2(-b,a),c)
    }
    const front=k&&(n===3||n===5),paint=front?red:cream
    const wall=(s,w,h)=>put(s,0,h,w,top-h,.21,paint)
    if(opening){
     const [L,R]=opening
     wall(L/2,L,low);wall((l+R)/2,l-R,low);wall((L+R)/2,R-L,y+2.33)
     for(const s of opening)put(s,-.46,y,.12,2.35,.95,iron)
     put((L+R)/2,-.5,y+2.29,R-L,.08,1,iron)
    }else wall(m,l,low)
    put(m,.06,top-.22,l+.18,.24,.49,k?red:tile)
    if(k)put(m,0,top,l,.28,.16,cream)
    if(front){
     for(let h=2.55;h<height-.25;h+=.18)put(m,.11,y+h,l,.014,.018,'#773d35')
     put(m,.26,top-.31,l+.36,.12,.86,cream)
    }
    function windowBay(s,h,w,H,d){
     put(s,d,h,w,H,.12,front?cream:'#eee6d4')
     put(s,d+.073,h+.07,w-.15,H-.15,.045,'#53636b')
     put(s,d+.11,h+H*.34,w,.045,.04,iron)
     put(s,d+.11,h,.05,H,.04,cream)
     put(s,d+.12,h-.06,w+.14,.09,.22,front?red:'#b49474')
    }
    for(let floor=0;floor<3;floor++){
     const h=y+2.65+floor*(k?2.89:2.66)
     if(k&&n===3){
      put(m,.19,h-.28,3.16,2.91,.45,red)
      for(const s of [1.13,2.59])windowBay(s,h-.12,1.39,2.59,.45)
     }else if(k&&n===5){
      for(const s of [1.15,3.27,5.39])windowBay(s,h+.17,1.07,1.89,.17)
      put(3.24,.24,h-.26,6.35,.24,.51,red)
     }else if(l>2.9){
      const count=Math.max(1,Math.floor(l/3.2))
      for(let i=0;i<count;i++)windowBay((i+.5)*l/count,h+.25,1.49,1.53,.15)
     }
    }
    if(k&&n===5){
     put(m,.5,y+2.3,l,.18,1.22,cream)
     for(let s=.1;s<l;s+=.42)put(s,1.05,y+2.47,.034,.96,.034,iron)
     for(let h of [2.61,3,3.43])put(m,1.05,y+h,l,.044,.055,iron)
     put(l-1.6,-1.6,top,3.1,1.36,3.25,red)
     put(l-1.6,-1.6,top+1.36,3.19,.09,3.4,'#706862')
     for(let i=0;i<18;i++){
      const s=7.37+i*.14,d=1.4+.23*Math.sin(i*4)
      put(s,d,ground(...at(s,d))-.1,.48,1.42+.18*Math.cos(i),.78,i%2?'#425334':'#526239')
     }
     for(let i=0;i<8;i++){
      const d=1.3+i*.36
      put(5.24,d,ground(...at(5.24,d))-.06,3.5,.085,.38,'#978f83')
     }
    }
    if(k&&n===3){
     // Low planting below the projecting west bay, clear of the drive.
     for(let i=0;i<16;i++){
      const s=.26+(i%8)*.35,d=.74+Math.floor(i/8)*.46
      put(s,d,ground(...at(s,d))-.09,.44,.32+.11*Math.cos(i*3),.52,i%3?'#526039':'#364831')
     }
    }
    if(k&&n===5){
     // Recessed pedestrian passage beside the vehicle opening.
     put(3.57,-.53,y,.08,2.2,1.1,iron)
     // Raised grille leaves the full walkable opening clear.
     for(let i=0;i<5;i++)put(5.86,-.34,y+2.11+i*.04,2.18,.025,.045,iron)
    }
    if(!k&&n===8){
     // The long light strip on the aerial sits behind the courtyard notch.
     put(m,-2.25,top,9.1,.26,2.72,'#8c5542')
     put(m,-2.25,top+.26,8.75,.09,2.51,'#b7b9b0')
     for(let i=-5;i<=5;i++)put(m+i*.85,-2.25,top+.35,.055,.06,2.54,'#79756c')
     for(const s of [.45,l-.45]){
      put(s,.45,ground(...at(s,.45)),.65,.45,.61,'#98593e')
      put(s,.45,ground(...at(s,.45))+.4,.7,.52,.68,'#51603a')
     }
    }
    if(!k&&[2,6,10].includes(n)){
     const depth=n===2?4.9:3.2
     const V=(s,d,h)=>[...at(s,d).slice(0,1),top+h,at(s,d)[1]]
     const A=V(-.16,.16,0),C=V(l+.16,.16,0),D=V(l+.16,-depth,0),E=V(-.16,-depth,0)
     const U=V(depth*.36,-depth/2,.83),W=V(l-depth*.36,-depth/2,.83)
     for(const face of [[A,C,W],[A,W,U],[C,D,W],[D,E,U],[D,U,W],[E,A,U]])tri(...face,tile,true)
    }
   })
  }
  replaceDefault(cell,h,{id:k?'virginia826209212':'virginia826209208',height,draw,blockedAt})
 })
}
