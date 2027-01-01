// Rear court between Walnut and Oxford. OSM ways and Google aerial at
// 37.877416,-122.26737. Walnut panorama June 2025 screens both buildings.
// Inferred openings, finishes, floor count, pitch and planting behind frontage.
import {installed,replaceDefault} from '../outline.js'
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 for(const [id,lat,lon,w,l,yaw] of [
  ['1355013754',37.87753525,-122.26739265,12.1,6,.052],
  ['440425599',37.8773578,-122.2673396,13.5,5.5,-1.47]]){
 const apt=id==='440425599'
 const [X,Z]=frame.position(lat,lon),c=Math.cos(yaw),s=Math.sin(yaw)
 const uv=([x,z])=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
 const hits=[]
 for(const cell of data.cells.values())for(const h of cell.houses){
  if(h.rim?.length!==1)continue
  const p=h.rim[0].map(uv),a=p.map(v=>v[0]),b=p.map(v=>v[1])
  const left=Math.min(...a),right=Math.max(...a),back=Math.min(...b),front=Math.max(...b)
  if(Math.abs(left+right)<2.6&&Math.abs(front+back)<2.6&&Math.abs(right-left-w)<2.4&&Math.abs(front-back-l)<3)
   hits.push({cell,h,left,right,front,back})
 }
 if(hits.length!==1)continue
 const [{cell,h,left,right,front,back}]=hits
 if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue

 const R=(right-left)/2,L=front-back,M=(left+right)/2
 const floors=apt?2:1,H=floors*2.98,door=apt?-R*.46:0
 const pos=(u,d)=>[X+c*(M+u)+s*(front-d),Z-s*(M+u)+c*(front-d)]
 function blockedAt(x,z){
  const [a,b]=uv([x,z]),u=a-M,d=front-b
  return Math.abs(u)<R&&d>=0&&d<L&&!(Math.abs(u-door)<.65&&d<.81)
 }
 function draw(B,{box,tri,ground}){
  const wall=apt?'#d6c6af':'#d9d7c9',trim='#eee8d9',iron='#494847'
  const pt=(u,d,y)=>{const [x,z]=pos(u,d);return [x,B.base+y,z]}
  const slab=(u,d,y,w,l,h,col)=>box(...pt(u,d,y+h/2),w,h,l,yaw,col)
  for(const side of [-1,1]){
   slab(side*(R-.08),L/2,-1,.16,L,H+1,wall)
   const edge=door+side*.68
   slab((edge+side*R)/2,.08,-1,R-side*edge,.16,H+1,wall)
   slab(edge,.42,0,.09,.85,2.32,trim)
  }
  slab(0,L-.08,-1,2*R,.16,H+1,wall)
  slab(door,.08,2.28,1.36,.16,H-2.28,wall)
  slab(door,.86,0,1.36,.1,2.32,iron)
  slab(door,.796,.04,1.04,.06,2.11,'#735441')
  slab(door,.75,1.05,.78,.04,.92,'#56707a')
  slab(door,.38,-.12,1.35,.92,.14,'#aba598')
  slab(door,-.19,2.3,1.78,.8,.12,iron)
  for(let f=0;f<floors;f++){
   const y=f*2.98+.84
   function windowAt(u,d,side,face){
    const piece=(a,z,t,w,h,color)=>slab(u+(side?face*z:a),d+(side?a:face*z),y+t,side?.065:w,side?w:.065,h,color)
    piece(0,.02,0,1.53,1.54,trim)
    piece(0,.06,.09,1.35,1.34,'#526571')
    piece(0,.1,.09,.055,1.34,iron)
    piece(0,.1,.98,1.38,.045,iron)
    piece(0,.12,-.06,1.62,.1,trim)
   }
   for(const face of [-1,1]){
    for(let k=-2;k<=2;k++){
     const u=k*R*.39
     if(face===1||f||Math.abs(u-door)>1.55)windowAt(u,face===1?L:0,false,face)
    }
    for(const d of [.29*L,.71*L])windowAt(face*R,d,true,face)
   }
   slab(0,L/2,y-.94,2*R,L,.1,'#aaa69b')
  }
  slab(0,L/2,H-.16,2*R+.32,L+.32,.18,trim)
  if(apt){
   slab(0,L/2,H,2*R,L,.07,'#bcbab2')
   for(const t of [-1,1]){
    slab(t*(R-.08),L/2,H,.16,L,.26,trim)
    slab(0,t<0?.08:L-.08,H,2*R,.16,.26,trim)
    slab(t*R*.54,L*.44,H+.07,.36,.38,.21,'#928f89')
   }
  }else{
   const a=R+.24,b=L+.24,q=R-L*.43
   const A=pt(-a,-.24,H),C=pt(a,-.24,H),D=pt(a,b,H),E=pt(-a,b,H)
   const F=pt(q,L/2,H+1.43),G=pt(-q,L/2,H+1.43)
   for(const face of [[A,C,F],[C,D,F],[D,E,G],[D,G,F],[E,A,G],[A,F,G]])tri(...face,'#666963',true)
   slab(0,L/2,H+1.39,2*q,.16,.09,'#555850')
  }
  for(let k=0;k<5;k++){
   const d=-.18-k*.34,g=ground(...pos(door,d))-B.base
   slab(door,d,g-.12,1.36,.337,.14,'#b6ada0')
  }
  if(!apt)for(let k=0;k<9;k++){
   const u=-R+.4+k*.47,d=-.62-.09*Math.sin(k),g=ground(...pos(u,d))-B.base
   slab(u,d,g-.05,.49,.68,.11,'#695642')
   for(let n=0;n<3;n++)slab(u+.14*Math.cos(n*2),d+.16*Math.sin(n*2),g,.32,.34,.36+.18*Math.cos(k+n),['#516539','#738249','#62763c'][n])
  }
 }
 replaceDefault(cell,h,{id,height:H+(apt?.26:1.48),draw,blockedAt})
 }
}
