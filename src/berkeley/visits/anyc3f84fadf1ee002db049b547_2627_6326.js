// Cedar north of Walnut. Google March 2025 and z20 aerial. Heights, screened
// bays, rear openings, planting and pitch inferred from OSM bounds and photos.
import {installed,replaceDefault} from '../outline.js'
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 for(const [id,lat,lon,w,l,yard,color,upper,door] of [
 ['826280346',37.8787402,-122.26784095,9.3,9.6,5.4,'#d0bc97','#ceb993',2.4],
 ['826280343',37.8788421,-122.2676934,10,15.3,11,'#e0e1de','#d9dddb',-2.8],
 ['826280339',37.87881775,-122.26749415,9,14,6.6,'#d6dcdd','#ac6548',1.65],
 ['826280342',37.8788635,-122.26737945,9.4,22,6.2,'#e8e4da','#eeebe3',-2.4]]){
 const [X,Z]=frame.position(lat,lon),yaw=.137,c=Math.cos(yaw),s=Math.sin(yaw)
 const uv=([x,z])=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
 const hits=[]
 for(const cell of data.cells.values())for(const h of cell.houses){
  if(h.rim?.length!==1)continue
  const p=h.rim[0].map(uv),a=p.map(v=>v[0]),b=p.map(v=>v[1])
  const left=Math.min(...a),right=Math.max(...a),back=Math.min(...b),front=Math.max(...b)
  if(Math.abs(left+right)<3&&Math.abs(front+back)<3&&Math.abs(right-left-w)<2.4&&Math.abs(front-back-l)<3)
   hits.push({cell,h,left,right,front,back})
 }
 if(hits.length!==1)continue
 const [{cell,h,left,right,front,back}]=hits
 if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
 const r=(right-left)/2,L=front-back,m=(left+right)/2,H=id.endsWith('343')?6.5:7.1
 const pos=(u,d)=>[X+c*(m+u)+s*(front-d),Z-s*(m+u)+c*(front-d)]
 const cedar=id.endsWith('346'),red=id.endsWith('339'),tree=cedar?-3:door>0?-2.7:2.5
 function blockedAt(x,z){
  const [a,b]=uv([x,z]),u=a-m,d=front-b
  if(Math.hypot(u-tree,d+yard*.68)<.24)return true
  if(red&&Math.abs(d+yard)<.1&&Math.abs(u)<r&&Math.abs(u-door)>1)return true
  return Math.abs(u)<r&&d>=0&&d<L&&!(Math.abs(u-door)<.68&&d<.94)
 }
 function draw(B,{box,glassSheet,tri,ground,T,parent}){
  const trim='#f8f4e9',roof=cedar?'#786456':'#656974'
  const pt=(u,d,y)=>{const [x,z]=pos(u,d);return [x,B.base+y,z]}
  const slab=(u,d,y,W,D,t,col)=>box(...pt(u,d,y+t/2),W,t,D,yaw,col)
  const grade=(u,d)=>ground(...pos(u,d))-B.base
  // A shared set of jambs controls both wall faces, trim and inset panes.
  for(const y of [.72,H/2+.26])slab(0,L/2,y-.14,2*r-.18,L-.18,.14,'#b49c80')
  for(const [lo,hi,col] of [[-1,H/2,color],[H/2,H,upper]]){
   const sill=lo<0?1.2:lo+1.2,head=sill+1.56
   for(const face of [0,1,2,3]){
    const side=face>=2,fixed=side?(face===2?-r:r):face?L:0
    const piece=(a,b,y,z,paint=col,t=.2)=>{
     if(b<=a||z<=y)return
     const mid=(a+b)/2
     if(side)slab(fixed,mid,y,t,b-a,z-y,paint)
     else slab(mid,fixed,y,b-a,t,z-y,paint)
    }
    const end=side?L:r,holes=[]
    if(side){
     for(let d=2;d<L-1;d+=3.6)holes.push([d-.61,d+.61])
    }else{
     for(let n=0;n<4;n++){
      const u=(n-1.5)*r*.49
      if(face===0&&lo<0&&Math.abs(u-door)<1.55)continue
      holes.push([u-.71,u+.71])
     }
     if(!face&&lo<0)holes.push([door-.74,door+.74,true])
    }
    let edge=side?0:-r
    for(const [a,b,entry] of holes.sort((p,q)=>p[0]-q[0])){
     piece(edge,a,lo,hi)
     edge=b
     if(entry){piece(a,b,lo,.57);piece(a,b,3.07,hi);continue}
     piece(a,b,lo,sill);piece(a,b,head,hi)
     const corner=u=>side?pt(fixed,u,sill):pt(u,fixed,sill)
     glassSheet(corner(a),corner(b),head-sill)
     for(const u of [a,b])piece(u-.045,u+.045,sill,head,trim,.24)
     piece(a-.06,b+.06,sill-.07,sill,trim,.31)
     piece(a-.05,b+.05,head,head+.07,trim,.24)
     piece(a,b,sill+.88,sill+.925,trim,.12)
     if(!face)piece((a+b)/2-.023,(a+b)/2+.023,sill,head,trim,.12)
    }
    piece(edge,end,lo,hi)
   }
  }
  for(const k of [-1,1]){
   slab(door+k*.74,.48,.72,.14,1,2.35,trim)
   slab(door+k*.59,.98,1.55,.30,.15,1.24,'#443e38')
  }
  slab(door,.98,.72,1.48,.15,.83,'#443e38')
  slab(door,.98,2.79,1.48,.15,.29,'#443e38')
  glassSheet(pt(door-.44,.98,1.55),pt(door+.44,.98,1.55),1.24)
  slab(door,.4,.57,1.5,1.4,.15,trim)
  for(let y=3.12;y<H;y+=.19){
   if(y>H/2+1.16&&y<H/2+2.8)continue
   slab(0,-.1,y,2*r,.035,.025,red&&y>H/2?'#874931':'#babab1')
  }
  slab(0,L/2,H-.19,2*r+.74,L+.74,.22,trim)
  const A=pt(-r-.4,-.4,H),C=pt(r+.4,-.4,H),D=pt(r+.4,L+.4,H),E=pt(-r-.4,L+.4,H)
  const F=pt(0,Math.min(r,L/2),H+1.92),G=pt(0,Math.max(L-r,L/2),H+1.92)
  for(const face of [[A,C,F],[C,D,F],[D,G,F],[D,E,G],[E,A,G],[A,F,G]])tri(...face,roof,true)
  if(red){slab(0,2,H+.45,1.5,1.6,.8,trim);slab(0,2,H+1.25,1.8,1.8,.14,roof)}
  const steps=Math.min(14,Math.max(4,Math.ceil((.72-grade(door,-2))/.16)))
  for(let n=0;n<steps;n++){
   const d=-.3-n*.29,y=grade(door,d),top=.72+(grade(door,-steps*.29)-.72)*n/steps
   if(top>y-.1)slab(door,d,y-.12,1.74,.32,top-y+.12,'#aaa69b')
   for(const k of [-1,1]){
    slab(door+k*.83,d,top,.055,.07,.85,'#41463e')
    slab(door+k*.83,d,top+.83,.08,.32,.08,'#41463e')
   }
  }
  for(let d=steps*.29+.25;d<yard;d+=.4)slab(door,-d,grade(door,-d)-.04,1.62,.42,.075,'#bfb9aa')
  if(red||cedar){
   slab(door,-.95,3.2,3.45,2.15,.22,trim)
   for(const k of [-1,1])slab(door+k*1.38,-1.8,-.4,.19,.19,3.6,trim)
  }
  if(red)for(let u=-r;u<r;u+=.17)if(Math.abs(u-door)>1)slab(u,-yard,grade(u,-yard),.045,.045,1.04,'#343832')
  const geo=new T.IcosahedronGeometry(1,0),wood=new T.CylinderGeometry(.56,1,1,7),groups=new Map()
  function add(g,color,v,scale,end){
   const obj=new T.Object3D()
   obj.position.set(...v);obj.scale.set(...scale)
   if(end){
    const vec=new T.Vector3(...end).sub(obj.position)
    obj.position.addScaledVector(vec,.5);obj.scale.y=vec.length()
    obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),vec.normalize())
   }
   obj.updateMatrix()
   if(!groups.has(color))groups.set(color,{g,list:[]})
   groups.get(color).list.push(obj.matrix)
  }
  const leaf=(u,d,y,a,n)=>add(geo,['#415533','#63743d','#829055'][n%3],pt(u,d,y),[a,a*.86,a*.9])
  for(let n=0;n<23;n++){
   const u=(n%7-3)*.95,d=-yard*(.25+.17*Math.floor(n/7))
   if(Math.abs(u-door)>1.42)leaf(u,d,grade(u,d)+.38,.52+.16*Math.sin(n),n)
  }
  const v=-yard*.68,y=grade(tree,v),height=cedar?11:red?3.4:5.8
  const branch=(a,b,t)=>add(wood,'#625141',a,[t,1,t],b)
  branch(pt(tree,v,y-.16),pt(tree,v,y+height*.89),.24)
  for(let n=0;n<18;n++){
   const a=n*2.4,h0=height*(.28+n*.033),radius=height*(.22-n*.007)
   const tip=pt(tree+radius*Math.cos(a),v+radius*Math.sin(a),y+h0+.64)
   branch(pt(tree,v,y+h0),tip,.08)
   for(let k=-1;k<=1;k++){
    const u=tree+radius*Math.cos(a)+k*.42,d=v+radius*Math.sin(a+k*.3),h1=y+h0+1+.25*Math.sin(n+k)
    branch(tip,pt(u,d,h1),.03);leaf(u,d,h1,height*.115,n+k+1)
   }
  }
  for(const [color,{g,list}] of groups){
   const mesh=new T.InstancedMesh(g,new T.MeshLambertMaterial({color}),list.length)
   list.forEach((m,n)=>mesh.setMatrixAt(n,m));parent.add(mesh)
  }
 }
 replaceDefault(cell,h,{id,height:H+1.92,draw,blockedAt})
 }
}
