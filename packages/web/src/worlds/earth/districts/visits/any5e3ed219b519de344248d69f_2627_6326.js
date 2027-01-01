// Arch St, OSM 826280120. March 2025 Google panorama FTP5AAHI4ZL9yX30nrfJNQ
// and aerial 37.87928,-122.26502. Side openings, heights and plants inferred.
// 826280112 behind the drive is screened from view: retain the original.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 const [X,Z]=frame.position(37.8793283,-122.2648259)
 const yaw=.145,c=Math.cos(yaw),s=Math.sin(yaw)
 const world=(u,d)=>[X-s*u-c*d,Z-c*u+s*d]
 const local=([x,z])=>[(X-x)*s+(Z-z)*c,(X-x)*c-(Z-z)*s]
 const matches=[]
 for(const cell of data.cells.values())for(const h of cell.houses){
  if(h.rim?.length!==1||!h.rim[0].length)continue
  const p=h.rim[0].map(local),u=p.map(q=>q[0]),d=p.map(q=>q[1])
  if(Math.abs(Math.max(...u)-4.9)<1.3&&Math.abs(Math.min(...u)+6.1)<1.3&&
     Math.abs(Math.min(...d))<1.1&&Math.abs(Math.max(...d)-18.35)<1.5)matches.push({cell,h})
 }
 if(matches.length!==1)return
 const [{cell,h}]=matches
 if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||
    h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||
    h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||
    h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||
    h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return

 const height=6.65,iron='#383d42',white='#eeeae0',trim='#fffaf0',glass='#526370'
 // South wall steps inward behind the front rooms, then out by the drive.
 const spans=[[0,4.24,-4.91],[4.24,10.42,-3.78],[10.42,18.35,-6.12]]
 function blockedAt(x,z){
  const [u,d]=local([x,z])
  if(d<-.1||d>18.45||u>5)return false
  if(Math.abs(d-7.3)<.78&&u< -3.12)return false
  return spans.some(([a,b,l])=>d>=a-.1&&d<=b+.1&&u>=l-.1)
 }
 function draw(B,{box,ground,parent,T}){
  function slab(u,d,y,w,t,hue,color){
   const [x,z]=world(u,d)
   box(x,B.base+y+hue/2,z,t,hue,w,yaw,color)
  }
  const wall=(a,b,d,y=-.75,H=height)=>slab((a+b)/2,d,y,b-a,.2,H-y,white)
  for(const [a,b,l] of spans){
   for(const u of [l,4.9]){
    if(u!==-3.78)slab(u,(a+b)/2,-.75,.2,b-a,height+.75,white)
    else{
     // Driveway entry, Zillow 1546 Arch St, listing 2078630128.
     for(const [p,q] of [[a,6.45],[8.15,b]])slab(u,(p+q)/2,-.75,.2,q-p,height+.75,white)
     slab(u,7.3,3.03,.2,1.7,height-3.03,white)
     slab(-3.03,7.3,.48,.12,1.7,2.58,'#694538')
     slab(-3.11,7.3,1.52,.05,1.15,1.25,glass)
     for(const k of [-1,1])slab(-3.41,7.3+.85*k,0,.79,.1,3.04,trim)
     slab(-4.22,7.3,2.98,2.4,2.57,.2,trim)
     slab(-4.27,7.3,.43,2.51,2.35,.18,'#b8b3a9')
     for(let n=0;n<4;n++){
      const d=4.48+n*.34,y=ground(...world(-4.95,d))-B.base
      slab(-4.95,d,y-.18,1.59,.35,.18+(.52-y)*(n+1)/4,'#b8b3a9')
     }
     slab(-4.95,5.97,.39,1.59,.65,.13,'#b8b3a9')
     for(let n=0;n<17;n++)slab(-5.57,5.82+n*.16,.48,.04,.04,.9,iron)
     slab(-5.57,7.1,1.37,.06,2.67,.06,iron)
    }
   }
   slab((4.9+l)/2,(a+b)/2,height-.35,4.9-l,b-a,.18,'#c8c5be')
   for(const u of [l,4.9])slab(u,(a+b)/2,height,.26,b-a,.09,trim)
  }
  wall(-4.91,-3.78,4.24)
  wall(-6.12,-3.78,10.42)
  wall(-6.12,4.9,18.35)
  for(const [l,r] of [[-4.91,-3.68],[-2,-.75],[.75,4.9]])wall(l,r,0)
  slab(0,0,height,9.99,.28,.09,trim)
  // Two recessed arches. The middle bay has an iron guard.
  for(const [u,r] of [[-2.84,.84],[0,.75]]){
   for(let n=0;n<32;n++){
    const t=(n+.5)/16-1,y=2.06+r*Math.sqrt(1-t*t)
    slab(u+r*t,0,y,r/16+.001,.2,height-y,white)
    slab(u+r*t,-.125,y-.045,r/16+.003,.09,.12,trim)
   }
   for(const k of [-1,1]){
    slab(u+k*r,.39,-.5,.12,.87,2.6,white)
    slab(u+k*r,-.13,0,.1,.09,2.1,trim)
   }
   slab(u,.87,-.45,2*r,.1,3.45,white)
   slab(u,.39,2.91,2*r,.9,.11,white)

    for(let k=-5;k<=5;k++)slab(u+k*.137,-.19,.19,.027,.035,.97,iron)
    for(const y of [.19,1.15])slab(u,-.19,y,1.56,.055,.052,iron)

  }
  function pane(u,d,y,w,side=0){
   function part(dx,out,dy,width,th,ht,color){
    if(side)slab(u+side*out,d+dx,y+dy,th,width,ht,color)
    else slab(u+dx,d-out,y+dy,width,th,ht,color)
   }
   part(0,.13,0,w,.09,1.5,trim)
   part(0,.19,.08,w-.14,.045,1.34,glass)
   for(const k of [-1,1])part(k*w*.25,.23,.05,.05,.04,1.4,trim)
   part(0,.22,-.07,w+.13,.2,.09,'#d4cfc5')
  }
  for(const y of [1.2,4.16]){
   pane(2.72,0,y,2.84)
   for(const [a,b,l] of spans)for(let d=a+1.9;d<b-1;d+=3.3){
    if(l!==-3.78||y>3) pane(l,d,y,1.66,-1)
    pane(4.9,d,y,1.66,1)
   }
  }
  pane(-.28,0,4.16,1.43)
  pane(-3.01,0,4.16,1.75)
  slab(-1.89,.65,5.64,1.2,1.33,2.17,white)
  for(const u of [-2.15,-1.65])slab(u,.63,7.81,.18,.18,.79,'#afa99e')
  for(const d of [6,12,15])slab(1,d,6.48,.48,.49,.27,'#99948a')
  const grade=(u,d)=>ground(...world(u,d))-B.base
  for(let n=0;n<10;n++){
   const d=-.24-n*.48
   slab(-5.97,d,grade(-5.97,d)-.08,1.98,.49,.11,'#bcb6aa')
   slab(1.36,d,grade(1.36,d)-.12,6.1,.49,.14,'#84694f')
  }
  const geo=new T.IcosahedronGeometry(1,1)
  const mats=['#526633','#728338','#40552f','#939b48','#715638'].map(color=>new T.MeshLambertMaterial({color}))
  function oval(u,d,y,w,t,h,k){
   const [x,z]=world(u,d),m=new T.Mesh(geo,mats[k])
   m.position.set(x,B.base+y,z)
   m.scale.set(w,h,t)
   parent.add(m)
  }
  for(let n=0;n<20;n++){
   const u=-1.3+(n%7)*.86,d=-.63-Math.floor(n/7)*1.37-.32*Math.sin(n)
   oval(u,d,grade(u,d)+.25,.45,.41,.27+.19*(n%3),n%4)
  }
  for(const [u,d] of [[.45,-3.88],[3.35,-3.87]]){
   const g=grade(u,d)
   for(let k=0;k<24;k++)oval(u+.89*Math.cos(k*Math.PI/12),d+.71*Math.sin(k*Math.PI/12),g+.045,.13,.13,.073,3)
   oval(u,d,g+.31,.49,.48,.43,1)
  }
  const g=grade(-1.49,-1.63)
  slab(-1.49,-1.63,g-.12,.22,.21,3.38,'#715638')
  for(let k=0;k<11;k++)oval(-1.49+.82*Math.cos(k*2.4),-1.63+.83*Math.sin(k*2.4),g+2.63+.24*k,.97,.86,1.21,k%3)
 }
 replaceDefault(cell,h,{id:'826280120',height,draw,blockedAt})
}
