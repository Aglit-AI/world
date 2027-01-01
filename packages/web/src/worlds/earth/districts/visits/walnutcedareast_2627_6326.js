// Walnut south of Cedar. Overture tile 14/2627/6326, Google Maps aerial
// and July 2025 panorama at 37.8783025,-122.2679967. Roof pitches,
// side openings, tree species and obscured entry details inferred.
import {installed,replaceDefault} from '../outline.js'

const sites=[
 ['0efdb834-bed0-4f28-9a2f-9109d78c8c2e',[[1867,3266],[1865,3266],[1863,3246],[1865,3246],[1864,3237],[1920,3233],[1920,3228],[1926,3228],[1926,3224],[1962,3221],[1962,3219],[1976,3218],[1981,3254],[1931,3258],[1931,3262],[1923,3263],[1923,3271],[1867,3275]]],
 ['eec24693-2b79-4d0a-93d6-ac29f88bf72e',[[1897,3287],[1897,3295],[1904,3295],[1905,3305],[1898,3305],[1899,3312],[1872,3314],[1870,3289]]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 sites.forEach(([id,ring],house)=>{
  const pts=ring.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const a=h.rim?.[0]
   if(h.rim?.length===1&&a.length===pts.length&&pts.every(([x,z])=>a.some(([u,v])=>Math.hypot(u-x,v-z)<.32)))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const edges=pts.map(([x,z],n)=>{
   const [u,v]=pts[(n+1)%pts.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
   return {L,yaw:Math.atan2(-b,a),at:(s,d)=>[x+a*s+b*d,z+b*s-a*d],local:(u,v)=>[(u-x)*a+(v-z)*b-L/2,(u-x)*b-(v-z)*a]}
  })
  const front=edges[house?6:1],door=house?1.55:2.5,tree=house?[-4.25,4.7]:[-6.65,3.2]
  function blockedAt(x,z){
   const [s,d]=front.local(x,z)
   if(Math.hypot(s-tree[0],d-tree[1])<.45)return true
   if(!house&&Math.abs(d-2.4)<.31&&[1.64,3.65].some(k=>Math.abs(Math.abs(s)-k)<.26))return true
   if(Math.abs(Math.abs(s)-(house?1.24:3.9))<.1&&d>0&&d<(house?3.3:5.4))return true
   return edges.some(e=>{
    const [t,r]=e.local(x,z)
    return Math.abs(t)<e.L/2+.1&&Math.abs(r)<.17&&(e!==front||Math.abs(t)>door/2-.08)
   })
  }
  const height=house?10.3:11.4
  function draw(B,{box,tri,ground,T,parent}){
   const base=B.base,top=B.eave,cap=base+(house?7.85:5.75)
   const wall=house?'#d2d3d1':'#eadbc2',trim=house?'#37404b':'#33272a',glass='#435566',roof=house?'#767a83':'#684e49',stone='#bfb6a8'
   const point=(s,d,y)=>{const [x,z]=front.at(front.L/2+s,d);return [x,y,z]}
   function place(e){return (s,d,y,w,h,t,c)=>{
    const [x,z]=e.at(e.L/2+s,d)
    if(w>0&&h>0&&t>0)box(x,y+h/2,z,w,h,t,e.yaw,c)
   }}
   const put=place(front)
   for(const face of T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(...p)),[])){
    tri(...face.reverse().map(n=>[pts[n][0],cap,pts[n][1]]),house?roof:'#c7c4ba',true)
   }
   function windowBay(P,s,d,y,w,h){
    P(s,d,y,w+.15,h+.16,.19,trim)
    P(s,d+.11,y+.08,w,h,.05,glass)
    P(s,d+.15,y+h*.62,w,.055,.06,trim)
    P(s,d+.16,y-.04,w+.28,.1,.29,wall)
    if(w>1.15)P(s,d+.15,y+.08,.065,h,.06,trim)
   }
   for(const e of edges){
    const P=place(e),L=e.L,low=Math.min(base,ground(...e.at(0,0)),ground(...e.at(L,0)))-.3
    if(e===front){
     for(const side of [-1,1])P(side*(L+door)/4,0,low,(L-door)/2,cap-low,.22,wall)
     P(0,0,base+4,door,cap-base-4,.22,wall)
     for(const side of [-1,1]){
      P(side*door/2,-.45,low,.16,base+4-low,1,trim)
      P(side*(door/2-.12),-.57,base+1.3,.09,2.65,.88,trim)
     }
     P(0,-.48,base+3.95,door,.16,1,trim)
     continue
    }
    P(0,0,low,L+.05,cap-low,.22,wall)
    P(0,.08,cap-.15,L+.12,.23,.3,house?trim:stone)
    const count=Math.floor(L/(house?2.9:3.4))
    for(let m=0;m<count;m++){
     const s=L*((m+.5)/count-.5)
     windowBay(P,s,.12,base+(house?2:1.65),house?1.2:1.52,house?1.64:2.55)
     if(house)windowBay(P,s,.12,base+5.22,1.14,1.68)
    }
   }
   const face=(a,b,c)=>tri(point(...a),point(...b),point(...c),roof,true)
   const plane=(a,b,c,d)=>{face(a,b,c);face(a,c,d)}
   if(house){
    for(const k of [-1,1]){
     if(k===1)face([k*6.45,.65,cap],[-k*6.45,.65,cap],[0,-5.6,top])
     plane([k*6.45,.65,cap],[k*6.45,-13.7,cap],[0,-8.2,top],[0,-5.6,top])
     put(k*3.28,.37,base+1.35,3.65,3.15,.9,wall)
     for(let n=-1;n<=1;n++)windowBay(put,k*3.28+n*1.06,.86,base+1.98,.93,2.09)
     windowBay(put,k*3.28,.14,base+5.1,1.97,1.92)
     windowBay(put,k*3.28,.12,base+.36,1.11,.54)
     put(k*3.28,.44,base+4.48,3.9,.18,1.15,trim)
     for(let n=0;n<20;n++)put(k*3.32,.119,base+4.72+n*.15,5,.021,.03,'#b4b7b6')
    }
    face([-6.45,-13.7,cap],[6.45,-13.7,cap],[0,-8.2,top])
    put(0,0,cap-.18,12.65,.22,.61,trim)
    put(3.8,-6,cap,.65,2.27,.83,'#88665b')
    windowBay(put,0,.14,base+5.28,1.08,1.52)
   }else{
    for(const k of [-1,1]){
     plane([k*5.42,.84,base+8.05],[k*5.42,-24,base+8.05],[0,-24,top],[0,.84,top])
     put(k*4.91,-11.8,cap,.24,2.33,23.6,wall)
     if(k===1)for(const d of [0,-23.6]){
      put(0,d,cap,10,2.32,.2,wall)
      tri(point(-5,d,base+8.05),point(5,d,base+8.05),point(0,d,top),wall,true)
     }
     for(const s of [1.64,3.65]){
      put(k*s,2.4,base+1.23,.43,3.18,.48,wall)
      for(const y of [1.23,4.18])put(k*s,2.4,base+y,.61,.24,.64,stone)
     }
     put(k*2.94,.16,base+1.34,3.18,2.86,.21,trim)
     windowBay(put,k*2.94,.33,base+1.58,2.49,2.32)
    }
    for(let n=-2;n<=2;n++)windowBay(put,n*.96,.17,base+5.19,.78,3.04-Math.abs(n)*.46)
    put(0,1.38,base+4.39,9.04,.35,3.21,trim)
    for(let n=-7;n<=7;n++)put(n*.6,1.65,base+4.73,.17,.23,3.48,trim)
    put(0,-42,cap,11,.18,21,'#e1ded4')
   }
   const width=house?2.48:7.8,landing=house?1:2.72,stairs=house?8:9
   const level=base+1.25,end=landing+stairs*.29
   const approach=d=>ground(...front.at(front.L/2,d))
   const foot=Math.min(base,approach(landing),approach(0))-.22
   put(0,(landing-1)/2,foot,width,level-foot,landing+1,stone)
   // Inferred open timber leaves, set against the reveals. Leave the centre clear.
   for(const side of [-1,1]){
    const leaf=side*(door/2-.18)
    put(leaf,-.58,level+.13,.055,1.98,.77,'#654435')
    put(leaf-side*.04,-.58,level+1.08,.045,.89,.61,glass)
    put(leaf-side*.06,-.3,level+.9,.075,.17,.045,'#b89a61')
    const s=side*width/2
    put(s,landing/2,level+.83,.075,.085,landing+.06,trim)
    for(let d=.08;d<landing;d+=.29)put(s,d,level,.05,.86,.05,trim)
   }
   put(0,-.74,level+2.25,door-.19,.37,.08,glass)
   put(0,-.7,level+2.18,door,.09,.14,trim)
   const rise=(level-approach(end))/stairs
   for(let n=0;n<stairs;n++){
    const d=landing+.29*(n+.5),g=approach(d),y=level-rise*n
    put(0,d,g-.19,width,y-g+.19,.31,house?'#794541':stone)
    put(0,d+.14,y-.045,width,.05,.055,house?'#513232':'#d4cebf')
    for(const side of [-1,1]){
     const s=side*width/2
     put(s,d,y,.05,.86,.05,trim)
     // Short overlapping sections follow the stair slope continuously.
     for(let m=0;m<5;m++)put(s,d+(m-2)*.058,y+.83-rise*m/5,.075,.085,.081,trim)
    }
   }
   for(const side of [-1,1])for(let m=0;m<7;m++){
    const s=side*(width/2+.89),d=1+m*.85,g=ground(...front.at(front.L/2+s,d))
    put(s,d,g-.08,1.44,.15,.91,'#655340')
    put(s,d,g+.04,1.13,.56+.12*Math.cos(m),.89,m%2?'#4c6239':'#405734')
   }
   for(let d=end;d<9;d+=.5){
    const g=ground(...front.at(front.L/2,d+.25))
    put(0,d+.25,g-.075,width,.11,.53,'#c7beb1')
   }
   const [x,z]=front.at(front.L/2+tree[0],tree[1]),y=ground(x,z)
   const group=new T.Group()
   parent.add(group)
   const bark=new T.MeshStandardMaterial({color:0x57453a})
   function limb(a,b,r,t){
    const v=b.clone().sub(a),mesh=new T.Mesh(new T.CylinderGeometry(t,r,v.length,7),bark)
    mesh.position.copy(a).lerp(b,.5)
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
    group.add(mesh)
   }
   const trunk=new T.Vector3(x,y-.16,z),fork=trunk.clone().add(new T.Vector3(.12,3.1,.06))
   limb(trunk,fork,.46,.26)
   const leaves=[0x354d32,0x49623b,0x5a7045].map(color=>new T.MeshStandardMaterial({color}))
   const spray=new T.IcosahedronGeometry(1,1)
   for(let n=0;n<12;n++){
    const a=n*2.4,u=Math.cos(a),v=Math.sin(a),r=2.13-.07*n
    if(n<6)limb(trunk.clone().setY(y+.62),new T.Vector3(x+u,ground(x+u,z+v)-.09,z+v),.27,.065)
    const p=fork.clone().lerp(trunk,n%4*.091),q=p.clone().add(new T.Vector3(u*r,2.05+n*.37,v*r))
    limb(p,q,.16,.055)
    for(let m=-1;m<=1;m++){
     const tip=q.clone().add(new T.Vector3(-v*m*.84,.73+.23*m,u*m*.84))
     limb(q,tip,.062,.018)
     const tuft=new T.Mesh(spray,leaves[(n+m+1)%3])
     tuft.position.copy(tip)
     tuft.scale.set(1.2+.23*u,1.14+.32*v,1.28)
     tuft.rotation.y=a
     group.add(tuft)
    }
   }
  }
  replaceDefault(cell,h,{id,height,draw,blockedAt})
 })
}
