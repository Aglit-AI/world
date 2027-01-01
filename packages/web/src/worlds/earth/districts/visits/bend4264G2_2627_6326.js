// March 2025 Google Street View, 2451 Le Conte and 2444 Virginia, plus Maps aerial.
// Inferred dimensions, rear and screened openings, planting and grade.
import {installed,replaceDefault} from '../outline.js'
const lots=[
 [[3026,3538],[3035,3588],[3038,3587],[3040,3602],[3008,3608],[3006,3593],[3009,3593],[3000,3543]],
 [[3020,3489],[3021,3489],[3022,3494],[3020,3495],[3024,3516],[2965,3526],[2963,3511],[2966,3510],[2958,3463],[2978,3459],[2986,3508],[2988,3507],[2987,3505],[2998,3503],[2998,3506],[3002,3505],[2994,3457],[3014,3454]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 lots.forEach((lot,k)=>{
  const pts=lot.map(([u,v])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,(i+u/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length===1&&r.length===pts.length&&pts.every(([x,z])=>r.some(([u,v])=>Math.hypot(u-x,v-z)<.48)))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const sides=pts.map(([x,z],n)=>{
   const [X,Z]=pts[(n+1)%pts.length],L=Math.hypot(X-x,Z-z),a=(X-x)/L,b=(Z-z)/L
   return {L,a,b,x,z,at:(s,d)=>[x+s*a+d*b,z+s*b-d*a]}
  })
  const height=k?4.2:12.25,front=sides[k?8:3]
  function door(n){
   if(!k&&n===3)return sides[n].L/2
   if(k&&n===9)return 2
   if(k&&n===15)return sides[n].L-2
   if(k&&n===12)return sides[n].L/2
  }
  function blockedAt(x,z){
   return sides.some(({x:X,z:Z,a,b,L},n)=>{
    const u=(x-X)*a+(z-Z)*b
    return u>=0&&u<=L&&Math.abs((x-X)*b-(z-Z)*a)<.13&&
     (door(n)==null||Math.abs(u-door(n))>(k?.72:1.05))
   })
  }
  function draw(B,{box,tri,ground,T}){
   const y=B.base,H=B.eave-y,wall=k?'#e7d6b8':'#b5b9ba',trim=k?'#516458':'#eeeae0',tile='#a35940',brick='#8b5041'
   const shape=pts.map(([x,z])=>new T.Vector2(x,z))
   for(const face of T.ShapeUtils.triangulateShape(shape,[])){
    const top=face.map(n=>[pts[n][0],y+H,pts[n][1]])
    tri(...top,k?'#e9e9df':'#d9cdb8',true)
   }
   sides.forEach((e,n)=>{
    const {L,at}=e,m=L/2,u=door(n),w=k?1.44:2.1,lintel=k?2.96:4.74
    function p(s,d,b,width,t,depth,c){
     if(width<=0||t<=0)return
     const [x,z]=at(s,d)
     box(x,y+b+t/2,z,width,t,depth,Math.atan2(-e.b,e.a),c)
    }
    function windowBay(s,b,width,t,d=.15){
     p(s,d,b-.08,width+.16,t+.16,.09,trim)
     p(s,d+.06,b,width,t,.05,k?'#414c48':'#536573')
     p(s,d+.1,b+t*.66,width,.045,.04,trim)
     if(k||width>1.2)p(s,d+.1,b,.045,t,.05,trim)
     p(s,d+.04,b-.12,width+.24,.09,.22,trim)
    }
    const base=Math.min(-.2,ground(...at(0,0))-y-.2,ground(...at(L,0))-y-.2)
    if(u==null)p(m,0,base,L+.08,H-base,.21,wall)
    else{
     p((u-w/2)/2,0,base,u-w/2,H-base,.21,wall)
     p((L+u+w/2)/2,0,base,L-u-w/2,H-base,.21,wall)
     p(u,0,lintel,w,H-lintel,.21,wall)
     for(const a of [-1,1]){
      p(u+a*w/2,-.48,base,.13,lintel-base,1.08,wall)
      p(u+a*(w/2-.18),-.96,0,.28,lintel,.09,k?'#315856':'#624333')
      for(let j=0;j<8;j++){
       const t=(j+.5)/8,h=w*.42*(1-Math.sqrt(1-t*t))
       p(u+a*t*w/2,0,lintel-h,w/16,h,.24,wall)
      }
     }
     p(u,-.95,lintel-.55,w,.55,.1,'#293236')
     p(u,-.5,lintel-.07,w,.08,1.2,wall)
    }
    p(m,0,H-.19,L+.09,.32,.35,wall)
    if(k&&[8,9,15,16,12].includes(n)||!k&&n===3){
     for(let j=0;j<5;j++)p(m,.25-j*.24,H-.22+j*.105,L+.25,.13,.28,j%2?tile:'#b36c50')
    }
    if(!k&&n===3){
     p(m,.11,H-2.6,L,.18,.2,'#535960')
     for(const a of [-1,1]){
      const s=m+a*3.12
      p(s,.14,base,3.65,2.12-base,.12,'#484443')
      for(let j=-2;j<=2;j++)p(s+j*.69,.22,.03,.65,1.99,.09,'#aaa6a0')
      for(let j=0;j<3;j++){
       const b=3.18+j*3.13
       windowBay(m+a*5.96,b,.89,1.58)
       if(j)p(s,.46,b-.77,3.32,3.17,.91,wall)
       windowBay(s,b,1.53,1.58,j?.98:.15)
       for(const q of [-1,1])windowBay(s+q*1.22,b,.53,1.58,j?.98:.15)
       if(j)p(s,1,b+1.99,.92,.3,.13,'#777c7b')
      }
      if(a===1){for(let j=0;j<2;j++){
       const b=5.62+j*3.13
       p(m,.6,b,2.52,.11,1.3,'#737878')
       p(m,1.22,b+.91,2.54,.055,.06,'#686e70')
       for(let i=-6;i<=6;i++)p(m+i*.2,1.22,b,.035,.91,.035,'#686e70')
       p(m,.12,b+.13,1.19,2,.04,'#333435')
      }
      for(let j=0;j<10;j++)p(m-.86+j*.18,1.36,5.78+j*.31,.24,.07,.51,'#777e7d')
      for(let j=0;j<2;j++)for(let i=-3;i<=3;i++)p(m+i*1.03,-3-j*13,H+.09,.99,.1,1.36,'#344255')}
     }
    }else if(k&&[8,16].includes(n)){
     const s=m+(n===8?1:-1)*1.25
     p(s,.38,base,1.02,4.1-base,.75,brick)
     p(s,.31,3.72,.67,1.66,.62,brick)
     p(s,.31,5.38,.84,.13,.82,'#655047')
     for(const j of [-1,1])windowBay(m+j*3,1.28,.94,1.45)
    }else if(L>2.7){
     const count=Math.max(1,Math.floor(L/3.45))
     for(let j=0;j<count;j++){
      const s=(j+.5)*L/count
      if(u!=null&&Math.abs(s-u)<1.65)continue
      for(let b=k?1.25:3.18;b<H-1.5;b+=3.13)windowBay(s,b,1.18,1.51)
     }
    }
   })
   const center=k?front.L+4.05:front.L/2
   function yard(s,d,b,w,h,l,c){
    const [x,z]=front.at(center+s,d)
    box(x,ground(x,z)+b+h/2,z,w,h,l,Math.atan2(-front.b,front.a),c)
   }
   for(let j=k?-22:0;j<8;j++)yard(0,j+.5,-.05,k?1.65:3.45,.08,1.02,'#b5a99a')
   for(let j=0;j<(k?4:10);j++)yard(0,(k?4:3)-j*.29,0,k?2:3,.16*(j+1),.31,brick)
   for(const a of [-1,1]){
    if(!k)yard(a*4.45,3.8,-.07,5.1,.09,7.6,'#a59e93')
    for(let j=0;j<(k?25:6);j++){
     const d=k?4-j:1+j,s=a*(k?2.22:6.95)
     yard(s,d,-.06,k?2.35:.54,.1,1.04,'#706148')
     if(k||j%3===0){
      yard(s,d,0,.84,.51+.15*Math.sin(j),.85,'#526339')
      yard(s+.16,d,.32,.54,.39,.61,j%4?'#708045':'#ad786b')
     }
    }
    for(let j=0;j<8;j++)yard(a*(k?1.08:1.82),j*.54,0,.05,1,.05,'#393e40')
    yard(a*(k?1.08:1.82),1.9,1,.06,.06,3.83,'#393e40')
   }
  }
  replaceDefault(cell,h,{id:'bend4264G2-'+k,height,draw,blockedAt})
 })
}
