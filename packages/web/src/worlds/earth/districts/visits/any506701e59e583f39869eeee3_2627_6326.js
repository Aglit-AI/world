// Hilgard Avenue. OSM 826243045/46, Google Maps aerial 37.87896,-122.26034
// March 2025 street views facing north. Rear bays, grading, heights and planting inferred.
import {installed,replaceDefault} from "../outline.js"
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 for(const apt of [false,true]){
  const id=apt?"826243046":"826243045"
  const [X,Z]=apt?frame.position(37.8788838,-122.2603886):frame.position(37.87883145,-122.260107)
  const yaw=apt?.157:.126,c=Math.cos(yaw),s=Math.sin(yaw)
  const local=([x,z])=>[(x-X)*c-(z-Z)*s,(X-x)*s+(Z-z)*c]
  const world=(u,v)=>[X+c*u-s*v,Z-s*u-c*v]
  const r=apt?11.1:4.8,L=apt?13.3:9.6,H=apt?9.1:5.9
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||!h.rim[0].length)continue
   const pts=h.rim[0].map(local),u=pts.map(p=>p[0]),v=pts.map(p=>p[1])
   if(Math.abs(Math.min(...u)+(apt?11:8))<2.3&&Math.abs(Math.max(...u)-r)<1.8&&
      Math.abs(Math.min(...v))<1.6&&Math.abs(Math.max(...v)-(apt?19:23))<2.3)hits.push({cell,h})
  }
  if(hits.length!==1)continue
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
    h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
    h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||
    h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||
    (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  const left=apt?3:-8,right=apt?9.7:3.6,end=apt?19:22.7
  const walls=[[-r,r,0,L],[left,right,L,end]]
  function blockedAt(x,z){
   const [u,v]=local([x,z])
   if(apt&&v>-.15&&v<5&&u>-.6&&u<5.1)return false
   if(!apt&&u>r-.2&&u<r+.2&&Math.abs(v-6)<.65)return false
   return walls.some(([a,b,f,e])=>u>a-.1&&u<b+.1&&v>f-.1&&v<e+.1)
  }
  function draw(B,{box,tri,ground,T,parent}){
   const cream="#f5f1e6",wall=apt?"#d8bea5":"#e3e6e3",metal="#805b48",glass="#435969"
   function put(u,v,y,w,d,t,col){
    const [x,z]=world(u,v)
    box(x,B.base+y+t/2,z,w,t,d,yaw,col)
   }
   function pane(u,v,y,w){
    put(u,v,y,w,.15,1.43,cream)
    put(u,v-.08,y+.09,w-.18,.06,1.26,glass)
    put(u,v-.13,y,.065,.06,1.43,cream)
    put(u,v-.12,y-.05,w+.14,.21,.08,cream)
   }
   function hip(a,b,f,e,y){
    const p=(u,v,t)=>{const [x,z]=world(u,v);return [x,B.base+t,z]}
    const A=p(a,f,y),C=p(b,f,y),D=p(b,e,y),E=p(a,e,y)
    const F=p((a+b)/2,f+3,y+1.4),G=p((a+b)/2,e-3,y+1.4)
    for(const face of [[A,C,F],[C,D,F],[D,G,F],[D,E,G],[E,A,G],[A,F,G]])tri(...face,"#706866",true)
   }
   for(const [a,b,f,e] of walls){
    const top=f&&!apt?8.3:H,m=(a+b)/2,n=(f+e)/2
    put(m,n,2.55,b-a,e-f,top-2.55,wall)
    if(f)put(m,n,-1,b-a,e-f,3.55,wall)
    put(m,n,top,b-a+.5,e-f+.5,.18,cream)
    if(!apt)hip(a-.3,b+.3,f-.3,e+.3,top+.18)
    else put(m,n,top+.18,b-a-.35,e-f-.35,.06,"#a89e93")
    for(const side of [a,b])for(let v=f+2;v<e-1;v+=3.45)
     for(let y=3.3;y<top-1.3;y+=2.9){
      put(side,v,y,.16,1.55,1.42,cream)
      put(side+(side===a?-.1:.1),v,y+.09,.07,1.35,1.24,glass)
     }
   }
   if(apt){
    for(const [a,b] of [[-r,-.6],[5.1,r]])put((a+b)/2,L/2,-1,b-a,L,3.55,"#985e49")
    put(2.25,(L+5)/2,-1,5.7,L-5,3.55,"#503d35")
    put(2.25,4.94,0,1.1,.08,2.2,"#342e2a")
    for(const y of [3.2,6.15]){
     for(const u of [-9,-2.4,1.1,4.4,8.6])pane(u,0,y,1.88)
     for(const [a,b] of [[-11,-6.2],[-.9,10.9]]){
      const m=(a+b)/2
      put(m,-.88,y-.6,b-a,1.8,.23,wall)
      put(m,-1.72,y-.4,b-a,.16,.85,wall)
      for(const k of [.48,.68,.87])put(m,-1.73,y+k,b-a,.055,.045,metal)
      for(let u=a;u<=b;u+=1.15)put(u,-1.72,y+.4,.045,.05,.5,metal)
      for(const u of [a,b])put(u,-.85,y-.4,.15,1.7,.85,wall)
     }
    }
    put(-5.2,-.42,-.5,1.85,1.08,11.6,wall)
    put(-5.2,-.42,11.1,2,1.22,.15,metal)
   }else{
    put(-.5,L/2,-1,8.6,L,3.55,wall)
    for(const [a,b] of [[0,5.35],[6.65,L]])put(4.3,(a+b)/2,-1,1,b-a,3.55,wall)
    put(3.85,6,0,.12,1.3,2.45,metal)
    for(let k=0;k<3;k++){
     const u=(k-1)*3
     put(u,-.06,-.4,2.85,.15,2.98,cream)
     for(let l=-4;l<=4;l++)put(u+l*.3,-.15,0,.018,.035,2.48,"#bbb9af")
     put(u,-.18,.96,.07,.06,.22,metal)
    }
    for(let y=2.62;y<5.9;y+=.2)put(0,-.025,y,9.6,.065,.035,"#bec5c5")
    pane(-3.35,-.1,3.28,2.1);pane(2.6,-.38,3.72,1.65)
    put(2.6,-.22,3,1.65,.46,.8,wall)
    for(const u of [-3.5,-.9])put(u,6.5,6, .83,.84,2.48,"#965d48")
    for(let k=0;k<16;k++){
     put(5.42,k*.33,k*.15-.35,1.2,.34,.45,"#a69682")
     put(6,k*.33,k*.15+.85,.1,.36,.12,metal)
     if(k%3===0)put(6,k*.33,k*.15,.08,.08,.9,metal)
    }
   }
   const drive=apt?2.25:0,w=apt?5.7:9
   for(let k=0;k<12;k++){
    const v=-.25-k*.5,[x,z]=world(drive,v)
    const y=ground(x,z)-B.base
    put(drive,v,y-.08,w,.51,.11,"#bcad97")
    for(const side of [-1,1]){
     const u=drive+side*(w/2+.6)
     if(!apt&&side===1)continue
     const [px,pz]=world(u,v),base=ground(px,pz)
     put(u,v,base-B.base-.22,1.15,.52,.32,"#836449")
     put(u-side*.56,v,base-B.base-.2,.11,.54,.5,apt?"#ae785d":cream)
     if(k%2===0){
      const bush=new T.Mesh(new T.DodecahedronGeometry(.68,1),new T.MeshLambertMaterial({color:k%4?"#627435":"#788443"}))
      bush.position.set(px,base+.49,pz);bush.scale.set(.9,1+k*.045,1.13);parent.add(bush)
     }
    }
   }
  }
  replaceDefault(cell,h,{id:"hilgard"+id,height:apt?11.25:9.88,draw,blockedAt})
 }
}
