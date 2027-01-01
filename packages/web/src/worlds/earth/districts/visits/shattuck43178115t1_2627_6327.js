// © OpenStreetMap contributors. West edges of ways in street order.
// March 2025 Street View https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=37.86883,-122.26785&heading=82&pitch=4&fov=110
// Esri World Imagery https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=-122.26805,37.86845,-122.2670,37.86922&bboxSR=4326&imageSR=3857&size=720,670&format=jpg&f=image
// Heights, recess depths, concealed southern bays and roof colour inferred.
// Retain sidewalk, terrain, street trees, contact perimeter and existing entries.
import {preserved} from '../handmade.js'
import {replaceDefault} from '../outline.js'
const edge=[[37.8689937,-122.267675],[37.8688874,-122.2676564],
 [37.8688165,-122.2676474],[37.8686253,-122.2676167]]
const ids=[43178115,43178117,43178137]
const stone=['#cec7b6','#bd9569','#bf804b']
const dark=['#6b6257','#593327','#663e36']
const glass='#39505a', metal='#302f30', pale='#ecd9b6'
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 const pts=edge.map(p=>frame.position(...p))
 const houses=new Map()
 for(const cell of data.cells.values())for(const b of cell.houses)houses.set(b,cell)
 const near=([x,z],[a,c])=>Math.hypot(x-a,z-c)<1.25
 ids.forEach((way,k)=>{
  const hits=[]
  for(const b of houses.keys()){
   const r=b.rim?.[0]
   if(r?.length!==4||b.rim.length!==1)continue
   r.forEach((p,n)=>{
    const q=r[(n+1)%r.length]
    if(near(p,pts[k])&&near(q,pts[k+1]))hits.push([b,n,p,q])
    else if(near(q,pts[k])&&near(p,pts[k+1]))hits.push([b,n,q,p])
   })
  }
  if(hits.length!==1)return
  const [[b,front,[x,z],[u,v]]]=hits
  if(preserved(b)||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||
     b.residence||b.tiered||b.anchor||b.doors?.length)return
  const w=Math.hypot(u-x,v-z),angle=Math.atan2(z-v,u-x)
  const c=Math.cos(angle),s=Math.sin(angle)
  const at=(a,d)=>[x+c*a+s*d,z-s*a+c*d]
  const id='shattuck-'+way
  const bays=[[0,.34,.68,1],[0,1],[0,.11,.38,.7,1]][k]
  const rim=b.rim[0]
  if(b.hidden||b.planOnly||b.draw||b.edited||b.reviewedShell||b.surveyHeight||b.colonnade||
    b.mappedCanopy||b.mappedPost||b.entryId||b.entry||b.steps||
    [b.detailTier,b.coverageTier].some(t=>t!=null&&t!==4))return
  const height=[6.8,7.9,12.4][k]
  const lanes=bays.slice(1).map((right,n)=>w*(right+bays[n])/2)
  // The stock footprints have no inner rings. Only walls obstruct a walk.
  function blockedAt(X,Z){
   for(let n=0;n<4;n++){
    const [a,d]=rim[n],[e,f]=rim[(n+1)%4],rx=e-a,rz=f-d
    const t=Math.min(1,Math.max(0,((X-a)*rx+(Z-d)*rz)/(rx*rx+rz*rz)))
    if(Math.hypot(X-a-t*rx,Z-d-t*rz)>.17)continue
    if(n!==front||!lanes.some(m=>Math.abs((X-x)*c-(Z-z)*s-m)<.62))return true
   }
   const depth=(X-x)*s+(Z-z)*c
   return depth<0&&depth>-.8&&lanes.some(m=>Math.abs(Math.abs((X-x)*c-(Z-z)*s-m)-.68)<.06)
  }
  // Aerial canopy centres and March street view. Sizes, deciduous habit,
  // curb offsets and bed widths are inferred. Keep the paved walk between
  // shops and wells clear. The median ends before the corner crossing.
  const planting=[
   [[.27,13.4,12,false],[.84,4.45,5.8,false]],
   [[.60,14.6,11,false]],
   [[.35,15.2,10.5,false],[.83,5.45,7.2,true]]
  ][k]
  const wells=[]
  for(const [fraction,setback,size,evergreen] of planting){
   const [X,Z]=at(w*fraction,setback)
   const cell=data.cells.get(Math.floor(X/128)+','+Math.floor(Z/128))
   if(!cell?.trees)continue
   let occupied=false
   for(const tile of data.cells.values()){
    if(tile.trees?.some(([a,d])=>Math.hypot(a-X,d-Z)<3.6)){occupied=true;break}
   }
   if(occupied)continue
   cell.trees.push([X,Z,'mapped',{kind:'tree_round_a',height:size,evergreen}])
   wells.push([X,Z,setback>10])
  }
  function draw(h,{box,quad,ground}){
    for(const [X,Z,median] of wells){
     const length=median?3.9:1.45,depth=median?1.72:1.22
     for(let j=0;j<5;j++){
      const along=(j-2)*length/5
      const A=X+c*along,B=Z-s*along,Y=ground(A,B)
      box(A,Y+.055,B,length/5+.01,.075,depth,angle,median?'#808048':'#67503b')
      for(const side of [-1,1]){
       const q=side*depth/2
       box(A+s*q,Y+.088,B+c*q,length/5+.01,.11,.09,angle,'#b0a592')
      }
     }
    }
    const H=h.eave-h.base
    const put=(a,b,l,t,color,d=0,depth=.18)=>{
     if(b<=a||t<=l)return
     const [X,Z]=at((a+b)/2,d)
     box(X,h.base+(l+t)/2,Z,b-a,t-l,depth,angle,color)
    }
    const wall=stone[k],trim=dark[k]
    // Independent display panes and recessed vestibules with side returns.
    for(let n=1;n<bays.length;n++){
     const a=w*bays[n-1],b=w*bays[n],mid=(a+b)/2
     const L=mid-.68,R=mid+.68
     put(a,a+.19,-.55,3.65,wall)
     put(b-.19,b,-.55,3.65,wall)
     for(const [l,r] of [[a+.19,L],[R,b-.19]]){
      put(l,r,-.55,.34,trim)
      put(l,r,.34,3.26,glass,-.08,.06)
      const count=Math.ceil((r-l)/1.38)
      for(let q=0;q<count;q++){
       const m=l+q*(r-l)/count
       put(m,m+.055,.34,3.26,metal)
      }
      put(l,r,2.47,2.55,metal)
     }
     for(const m of [L,R])put(m-.055,m+.055,0,3.26,trim,-.36,.85)
     put(L,R,-.25,.025,'#a59987',-.36,.85)
     put(L,R,2.56,3.26,glass,-.08,.05)
     put(L,R,2.48,2.56,trim,-.36,.85)
     const [dx,dz]=at(mid,0)
     h.doors.push({id:id+'-entry-'+n,x:dx,z:dz,y:h.base,normal:angle,length:1.25,primary:n===1})
     put(a,b,3.26,3.68,k===0?'#c26935':trim,.12,.42)
     if(k===2&&n===2)put(a,b,2.8,2.99,'#326560',.52,1.12)
    }
    if(!k){
     put(0,w,3.68,H,wall,-.13)
     for(let a=.14;a<w;a+=.31)put(a,a+.064,3.7,H-.14,'#eee6d5',.035,.19)
    }else{
     const rows=k===1?1:2,cols=k===1?3:12
     const pitch=w/cols
     for(let row=0;row<rows;row++){
      const lo=3.68+row*(H-4.48)/rows,hi=3.68+(row+1)*(H-4.48)/rows
      const sill=lo+.56,head=hi-.43
      put(0,w,lo,sill,wall)
      put(0,w,head,hi,wall)
      for(let j=0;j<cols;j++){
       const m=(j+.5)*pitch,half=pitch*(k===1?.405:.325)
       const l=m-half,r=m+half
       put(j*pitch,l,sill,head,wall)
       put(r,(j+1)*pitch,sill,head,wall)
       put(l,r,sill,head,glass,-.11,.055)
       for(const a of [l,r])put(a-.045,a+.045,sill,head,trim)
       put(l-.08,r+.08,sill-.11,sill,pale,.06,.29)
       put(l,r,head-.1,head,trim)
       if(k===2)put(l,r,(sill+head)/2,(sill+head)/2+.07,trim)
      }
     }
     put(0,w,H-.8,H,wall)
     put(0,w,H-.81,H-.6,trim,.12,.44)
     if(k===2)for(let a=.19;a<w;a+=.43)put(a,a+.18,H-.61,H-.36,pale,.15,.32)
    }
    put(0,w,H-.15,H+.09,k===1?'#984036':pale,.04,.43)
    // Full party and service walls. South return fenestration is inferred
    // from the exposed corner and street rhythm. Keep glass inside reveals.
    for(let n=0;n<4;n++){
     if(n===front)continue
     const [a,d]=rim[n],[e,f]=rim[(n+1)%4]
     const L=Math.hypot(e-a,f-d),yaw=Math.atan2(d-f,e-a)
     const side=(lo,hi,y1,y2,color,th=.19)=>{
      const t=(lo+hi)/(2*L)
      box(a+t*(e-a),h.base+(y1+y2)/2,d+t*(f-d),hi-lo,y2-y1,th,yaw,color)
     }
     const corner=k===2&&L>22&&Math.min(Math.hypot(a-u,d-v),Math.hypot(e-u,f-v))<.1
     if(!corner)side(0,L,-1.2,H,wall)
     else {
      side(0,L,-1.2,.65,wall)
      for(let level=0;level<3;level++){
       const bottom=[.65,4.65,8.45][level],head=[3.05,6.98,10.82][level]
       const N=level?10:7
       for(let j=0;j<N;j++){
        const l=L*j/N,r=L*(j+1)/N,gap=level?.5:.26
        side(l,l+gap,bottom,head,wall)
        side(l+gap,r-gap,bottom,head,glass,.055)
        side(r-gap,r,bottom,head,wall)
        side(l+gap,r-gap,head-.52,head-.46,trim)
       }
       side(0,L,head,[4.65,8.45,H][level],wall)
      }
      side(0,L,3.12,3.45,trim,.36)
      side(0,L,H-.78,H-.6,pale,.35)
     }
     side(0,L,H,H+.12,pale,.28)
    }
    // Double-sided flat membrane and floor follow the surveyed quadrilateral.
    for(const [y,color] of [[h.eave-.16,'#d5d1c5'],[h.base,'#988a76']]){
     const vertices=rim.map(([X,Z])=>[X,y,Z])
     quad(...vertices,color)
     quad(...vertices.reverse(),color)
    }
    if(k===2)for(const m of [.19,.42,.67,.79]){
     const [X,Z]=at(w*m,-15.5)
     box(X,h.eave+.22,Z,1.13,.76,1.58,angle,'#99978e')
     box(X,h.eave+.63,Z,.83,.075,1.06,angle,'#545951')
    }
  }
  replaceDefault(houses.get(b),b,{id,height,draw,blockedAt})
 })
}
