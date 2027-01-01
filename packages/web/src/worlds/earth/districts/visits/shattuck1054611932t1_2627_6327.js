// Identity Logan Park. OSM contributors (ODbL), 1054611932 and 1569892561.
// Maps aerial 37.86624,-122.26804, March 2025 Street View looking 262 degrees.
// Inferred heights, reveals, rear windows, roof plant, tree species and bed depths.
// Retain street-layer median, paths and mature trees. Add the young frontage trees.
import {installed,replaceDefault} from '../outline.js'

const phases=[
 [1054611932,37.8665455,-122.267961,37.8662766,-122.2679193,37.8660904,-122.2688379],
 [1569892561,37.8662447,-122.2679338,37.8658422,-122.2678616,37.8658115,-122.26827]
]
const white='#efece4',copper='#bc704d',slate='#445260',grey='#625f5b',glass='#455e68',metal='#c1c6c2'
function bounds(r){
 const x=r.map(p=>p[0]),z=r.map(p=>p[1])
 return [Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z)]
}
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,lat,lon,end,east,south,west] of phases){
  const north=way===1054611932,H=north?26.2:26.6
  const [x,z]=frame.position(lat,lon),[u,v]=frame.position(end,east)
  const W=Math.hypot(u-x,v-z),c=(u-x)/W,s=(v-z)/W
  const toLocal=([X,Z])=>[(X-x)*c+(Z-z)*s,(Z-z)*c-(X-x)*s]
  const at=(a,d)=>[x+c*a-s*d,z+s*a+c*d]
  const limits=bounds([frame.position(lat,west),frame.position(south,east)])
  const candidates=new Map()
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.[0]?.length&&bounds(h.rim[0]).every((n,k)=>Math.abs(n-limits[k])<2.1))candidates.set(h,cell)
  }
  if(candidates.size!==1)continue
  const [[h,cell]]=candidates
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.plan||h.model||
   h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
   h.mappedPost||h.entryId||h.claimed||h.owner||h.reserved||h.hold||h.doors?.length||
   (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  // The Dev vector layer includes a separate low vestibule at 17.7–20.8 m.
  // Keep the inferred middle door and its clear approach north of that footprint.
  const doors=(north?[.17,.513,.888]:[.062,.336,.631,.928]).map(t=>W*t)
  const edges=[]
  for(const ring of h.rim){
   const pts=ring.map(toLocal)
   for(let k=0;k<pts.length;k++){
    const [a,d]=pts[k],[b,e]=pts[(k+1)%pts.length],L=Math.hypot(b-a,e-d)
    if(L<.04||Math.max(d,e)<2.25)continue
    edges.push({a,d,b,e,L})
   }
  }
  function blockedAt(X,Z){
   const [p,q]=toLocal([X,Z])
   if(p>=0&&p<=W){
    if(Math.abs(q)<.17&&!doors.some(t=>Math.abs(t-p)<1.04))return true
    if(q>=-.17&&q<=1.32&&doors.some(t=>Math.abs(Math.abs(t-p)-1.06)<.09||
       q>1.13&&Math.abs(t-p)>.82&&Math.abs(t-p)<1.06))return true
   }
   return edges.some(({a,b,d,e,L})=>{
    const t=Math.max(0,Math.min(1,((p-a)*(b-a)+(q-d)*(e-d))/(L*L)))
    return Math.hypot(p-a-t*(b-a),q-d-t*(e-d))<.17
   })
  }
  function draw(b,{box,quad,tri,ground}){
   const y=b.base,top=b.eave??y+H,yaw=-Math.atan2(s,c)
   function put(a,h,d,w,l,t,col,rot=0){
    const [X,Z]=at(a,d)
    box(X,y+h,Z,w,l,t,yaw+rot,col)
   }
   // Sweep all rings together so roof openings are never capped.
   const levels=[...new Set(b.rim.flat().map(p=>p[1]))].sort((a,b)=>a-b)
   for(let k=1;k<levels.length;k++){
    const lo=levels[k-1],hi=levels[k],mid=(lo+hi)/2,spans=[]
    for(const ring of b.rim)ring.forEach(([X,Z],i)=>{
     const [U,V]=ring[(i+1)%ring.length]
     if((Z>mid)!==(V>mid))spans.push([lo,hi].map(q=>X+(q-Z)*(U-X)/(V-Z)))
    })
    spans.sort((a,b)=>a[0]+a[1]-b[0]-b[1])
    for(let m=1;m<spans.length;m+=2){
     const [A,B]=spans[m-1],[C,D]=spans[m]
     quad([A,top,lo],[B,top,hi],[D,top,hi],[C,top,lo],'#dedbd2')
    }
   }
   for(const {a,b:end,d,e,L} of edges){
    const angle=-Math.atan2(e-d,end-a),mid=(a+end)/2,q=(d+e)/2
    put(mid,H/2-.28,q,L+.04,H+1.2,.27,L>18?white:grey,angle)
    put(mid,H+.35,q,L+.06,.12,.34,metal,angle)
    const bays=Math.floor(L/3.65)
    for(let k=0;k<bays;k++){
     const t=(k+.5)/bays
     for(let f=0;f<7;f++)put(a+(end-a)*t,5.68+3.08*f,d+(e-d)*t,1.65,1.65,.32,glass,angle)
    }
   }
   // Retail piers, divided storefronts and through openings with deep returns.
   let left=0
   for(const door of [...doors,W+1.06]){
    const right=door-1.06,w=right-left,n=Math.max(1,Math.round(w/2.25))
    if(w>.01){
     put(left+w/2,1.45,0,w,4.4,.21,glass)
     for(let k=0;k<=n;k++)put(left+w*k/n,1.8,-.13,.12,3.8,.18,metal)
     put(left+w/2,2.87,-.13,w,.1,.12,metal)
     put(left+w/2,.05,-.12,w,.54,.18,grey)
    }
    if(door<W){
     for(const side of [-1,1]){
      put(door+side*1.06,1.7,.6,.15,4.1,1.3,white)
      put(door+side*.94,1.42,1.21,.23,2.84,.14,metal)
     }
     put(door,3.2,.62,2.12,.84,1.32,grey)
     put(door,3.64,-.52,3.35,.13,1.16,north?white:copper)
    }
    left=door+1.06
   }
   const panels=north?[[0,.326,copper,3],[.326,.54,grey,2],[.54,.7,'#504e49',2],[.7,1,grey,3]]:
    [[0,.214,white,2],[.214,.37,slate,2],[.37,.637,white,3],[.637,.806,slate,2],[.806,1,white,2]]
   put(W/2,3.91,0,W,.69,.45,north?white:grey)
   for(const [lo,hi,col,n] of panels){
    const w=W*(hi-lo),a=W*lo,bal=!north&&(lo===0||hi===1)
    const depth=bal?.91:col===white?.52:col===slate?.09:.31
    put(a+w/2,H-.28,-depth/2,w,.62,depth+.3,col)
    put(a+w/2,H+.13,-depth/2,w+.09,.21,depth+(bal?1.7:.44),bal?copper:col)
    for(let f=0;f<7;f++){
     const base=4.23+f*(H-4.23)/7,step=(H-4.23)/7
     const paint=north&&(f===0||lo>0&&f<5&&lo!==.54)?white:!north&&lo===.37&&f===6?slate:col
     for(let k=0;k<n;k++){
      const p=a+w*(k+.5)/n,L=w/n,deck=bal&&(lo===0?k===0:k===1)
      const face=deck?.06:depth,center=base+step/2
      put(p,center,-face/2,L+.014,step+.01,face+.19,paint)
      const size=deck?L*.85:lo===0&&north&&k===2?1.08:Math.min(2.1,L*.68)
      put(p,center,-face-.12,size+.17,deck?2.72:1.96,.12,white)
      put(p,center,-face-.2,size,deck?2.53:1.79,.07,(k+f)%4?glass:'#71848a')
      put(p,center,-face-.25,.066,1.81,.06,metal)
      put(p,center+.43,-face-.25,size,.064,.06,metal)
      if(deck){
       put(p,base,-.64,L,.17,1.62,white)
       put(p,base+.61,-1.37,L,1.06,.08,'#adbbb7')
       put(p,base+1.17,-1.37,L,.075,.12,metal)
      }
     }
    }
    if(col===copper||bal)for(let k=0;k<12;k++)
     put(a+w*(k+.5)/12,H/2+2,-depth-.1,.039,H-4,.052,copper)
   }
   // Rooftop arrays and service housings within the east wing.
   for(let k=0;k<6;k++)put(W*.5,H+.28,7+k*1.38,W*.56,.21,1.16,north?'#485562':'#a4a9a6')
   put(W*.78,H+.71,6,3.1,1.42,4.8,'#c6c5bf')
   // Narrow beds at the bank corner and in the lobby setback.
   for(const p of north?[2.25,W*.736]:[W*.204,W*.755]){
    const [X,Z]=at(p,-1.02),base=ground(X,Z)-y
    put(p,base+.18,-1.02,2.45,.36,.84,'#969187')
    for(let k=0;k<15;k++){
     const t=k*2.4,dx=1.08*Math.sin(t),dz=.3*Math.cos(t)
     put(p+dx,base+.47,-1.02+dz,.29,.29+.22*Math.sin(k)**2,.27,k%2?'#687441':'#858c56',t)
    }
    if(north)continue
    const pt=(a,h,d)=>{const [X,Z]=at(p+a,-1.02+d);return [X,y+base+h,Z]}
    function limb(A,B,r){
     for(let k=0;k<5;k++){
      const dot=(P,k,R)=>[P[0]+R*Math.cos(k*1.257),P[1],P[2]+R*Math.sin(k*1.257)]
      quad(dot(A,k,r),dot(B,k,r*.53),dot(B,k+1,r*.53),dot(A,k+1,r),'#715039')
     }
    }
    limb(pt(0,.3,0),pt(.06,2.25,0),.093)
    for(let k=0;k<9;k++){
     const t=k*2.4,A=.56*Math.sin(t),D=.47*Math.cos(t),l=2.58+.13*k
     const tip=pt(A,l,D)
     limb(pt(.05,1.72+.06*k,0),tip,.032)
     for(let m=0;m<8;m++){
      const a=A+.22*Math.sin(4*m),d=D+.19*Math.cos(4*m),h=l+.054*m
      limb(tip,pt(a,h+.04,d),.011)
      tri(pt(a-.14,h,d),pt(a+.11,h+.24,d+.15),pt(a+.07,h-.1,d-.13),m%2?'#697d41':'#879953')
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'shattuck/'+way,height:H,draw,blockedAt})
 }
}
