// 1641–47 La Loma, OSM 826209152. Hilgard Street View June 2015 and satellite.
// Rear windows, roof heights, stair rise and planting depths inferred.
// 826209153 is hidden under tree cover. Retain the stock building.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 const [X,Z]=frame.position(37.8792007,-122.2572001)
 const yaw=.157,c=Math.cos(yaw),s=Math.sin(yaw)
 const local=([x,z])=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
 const world=(u,v)=>[X+u*c+v*s,Z-u*s+v*c]
 const hits=[]
 for(const cell of data.cells.values())for(const h of cell.houses){
  if(h.rim?.length!==1||!h.rim[0].length)continue
  const p=h.rim[0].map(local),u=p.map(a=>a[0]),v=p.map(a=>a[1])
  if(Math.abs(Math.min(...u)+20.85)<1.35&&Math.abs(Math.max(...u))<1.2&&
   Math.abs(Math.min(...v)+13.15)<1.3&&Math.abs(Math.max(...v))<1.2)hits.push({cell,h})
 }
 if(hits.length!==1)return
 const [{cell,h}]=hits
 if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
  h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
  h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||
  h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||
  (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
 // Wall runs in metres along the surveyed axes. Split the south entry.
 const walls=[[-16.55,0,-13],[-20.8,-16.55,-12.8],[-20.8,-16.55,-5.7],
  [-16.55,-6.9,-4.2],[-6.9,-2.1,0],[-.75,0,0],
  [-12.8,-5.7,-20.8,1],[-13,-12.8,-16.55,1],[-5.7,-4.2,-16.55,1],
  [-4.2,0,-6.9,1],[-13,0,0,1]]
 function blockedAt(x,z){
  const [u,v]=local([x,z])
  return walls.some(([a,b,k,side])=>Math.abs((side?u:v)-k)<.12&&
   (side?v:u)>=a-.09&&(side?v:u)<=b+.09)
 }
 function draw(B,{box,tri,ground,parent,T}){
  const cream='#e2d5b9',tea='#41635c',chalk='#f6edd6',roof='#655653'
  const point=(u,v,y)=>{const [x,z]=world(u,v);return [x,B.base+y,z]}
  function part(u,v,y,w,d,t,color){
   box(...point(u,v,y+t/2),w,t,d,yaw,color)
  }
  const grade=(u,v)=>ground(...world(u,v))-B.base
  for(const [a,b,k,side] of walls){
   const m=(a+b)/2,u=side?k:m,v=side?m:k
   const bottom=Math.min(-.3,grade(u,v)-.45)
   part(u,v,bottom,side?.18:b-a,side?b-a:.18,7.6-bottom,cream)
   part(u,v,7.36,side?.32:b-a,side?b-a:.32,.22,tea)
  }
  part(-1.425,0,3.32,1.36,.18,4.28,cream)
  for(const u of [-2.1,-.75])part(u,-.34,1,.12,.75,2.35,chalk)
  part(-1.425,-.68,1,.13,.1,2.32,tea)
  part(-.99,-.64,1,.45,.08,2.32,tea)
  function bay(u,v,normal,side=false){
   for(const y of [1.9,5.02]){
    function layer(dx,dy,out,w,t,color){
     part(u+(side?normal*out:dx),v+(side?dx:normal*out),y+dy,side?.055:w,side?w:.055,t,color)
    }
    layer(0,0,.11,1.36,1.62,chalk)
    layer(0,.09,.15,1.18,1.44,'#48565a')
    layer(0,.09,.19,.055,1.44,chalk)
    layer(0,1.04,.19,1.22,.055,chalk)
    layer(0,-.05,.19,1.48,.1,cream)
   }
  }
  for(const u of [-15.4,-13.3,-10.6,-7.95])bay(u,-4.2,1)
  for(const u of [-5.45,-3.55])bay(u,0,1)
  for(const u of [-15,-12,-9,-6,-3])bay(u,-13,-1)
  for(const v of [-11,-8.2,-5.2,-2.3])bay(0,v,1,true)
  for(const v of [-11,-8])bay(-20.8,v,-1,true)
  bay(-18.8,-5.7,1)
  function gable(a,b,f,r,rise){
   const m=(a+b)/2
   part(m,(f+r)/2,7.48,b-a+.6,r-f+.6,.14,tea)
   for(const v of [f,r])tri(point(a,v,7.6),point(b,v,7.6),point(m,v,7.6+rise),cream,true)
   for(const u of [a-.32,b+.32]){
    const A=point(u,f-.34,7.6),D=point(u,r+.34,7.6)
    const C=point(m,r+.34,7.6+rise),E=point(m,f-.34,7.6+rise)
    tri(A,D,C,roof,true)
    tri(A,C,E,roof,true)
   }
   part(m,r+.1,7.97,.76,.08,.24,'#55473e')
  }
  gable(-20.8,-16.55,-12.8,-5.7,1.1)
  gable(-16.55,-6.9,-13,-4.2,2.05)
  gable(-6.9,0,-13,0,1.7)
  part(-7.42,-3.83,0,.89,.68,8.67,'#995f47')
  part(-7.42,-3.83,8.67,1.06,.84,.17,'#ad7960')
  for(let n=0;n<9;n++){
   const v=.16+n*.31,y=grade(-1.43,v),top=y+(1-y)*(9-n)/9
   part(-1.43,v,y-.12,1.63,.32,top-y+.13,'#bcb5a4')
   for(const u of [-2.23,-.63]){
    if(n%2===0)part(u,v,top,.05,.05,.87,tea)
    part(u,v,top+.84,.075,.34,.07,tea)
   }
  }
  const leaf=new T.IcosahedronGeometry(1,1)
  const greens=['#475935','#687c44','#859451'].map(color=>new T.MeshLambertMaterial({color}))
  for(let n=0;n<15;n++){
   const u=-19.9+n*1.11,v=u<-16.55?-4.6:u<-7?-2.9:1.18
   const y=grade(u,v)
   part(u,v,y-.07,1.13,1.22,.12,n%2?'#70844a':'#788c50')
   for(let k=0;k<5;k++){
    const bush=new T.Mesh(leaf,greens[(n+k)%3])
    bush.position.set(...point(u+.31*Math.sin(k*2.4),v+.25*Math.cos(k*2.4),y+.26+.085*k))
    bush.scale.set(.46,.35+.11*Math.cos(n),.42)
    parent.add(bush)
   }
  }
 }
 replaceDefault(cell,h,{id:'826209152',height:9.65,draw,blockedAt})
}
