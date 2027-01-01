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
  function draw(B,{box,tri,glassSheet,ground,T,parent}){
   const base=B.base,top=B.eave,cap=base+(house?7.85:5.75)
   const wall=house?'#d2d3d1':'#eadbc2',trim=house?'#37404b':'#33272a',roof=house?'#767a83':'#684e49',stone='#bfb6a8'
   const point=(s,d,y)=>{const [x,z]=front.at(front.L/2+s,d);return [x,y,z]}
   function place(e){return (s,d,y,w,h,t,c)=>{
    const [x,z]=e.at(e.L/2+s,d)
    if(w>0&&h>0&&t>0)box(x,y+h/2,z,w,h,t,e.yaw,c)
   }}
   const put=place(front)
   for(const face of T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(...p)),[])){
    const slab=(y,color)=>tri(...face.map(n=>[pts[n][0],y,pts[n][1]]),color,true)
    face.reverse()
    slab(cap,house?roof:'#c7c4ba')
    slab(cap-.065,'#e3ddd0')
    for(const y of house?[base+.03,base+1.25,base+4.58]:[base+1.25]){
     slab(y,'#aa8867')
     slab(y-.1,'#e1dccc')
    }
   }
   // Each opening removes the full wall thickness. The same jamb coordinates
   // bound the reveal and its clear sheet, including the projecting bays.
   function panel(e,mid,width,bottom,head,depth,holes,color=wall){
    const P=place(e)
    const rows=[...new Set([bottom,head,...holes.flatMap(o=>[o.y,o.y+o.h])])].sort((a,b)=>a-b)
    holes.sort((a,b)=>a.s-b.s)
    for(let n=1;n<rows.length;n++){
     const lo=rows[n-1],hi=rows[n],y=(lo+hi)/2
     let left=mid-width/2
     function fill(right){
      if(right-left<.0001)return
      P((left+right)/2,depth,lo,right-left,hi-lo,.22,color)
      if(house&&e===front&&depth===0){
       for(let j=0;j<20;j++){
        const line=base+4.72+j*.15
        if(line>=lo&&line<hi)P((left+right)/2,.116,line,right-left,.017,.022,'#b4b7b6')
       }
      }
     }
     for(const o of holes)if(y>o.y&&y<o.y+o.h){
      fill(o.s-o.w/2)
      left=o.s+o.w/2
     }
     fill(mid+width/2)
    }
    for(const {s,y,w,h,open} of holes){
     if(open)continue
     const corner=t=>{
      const [x,z]=e.at(e.L/2+s+t*(w/2-.055),depth-.025)
      return [x,y+.055,z]
     }
     glassSheet(corner(-1),corner(1),h-.11)
     for(const k of [-1,1]){
      P(s+k*(w/2-.03),depth,y,.06,h,.155,trim)
      P(s,depth,y+(k>0?h-.06:0),w,.06,.155,trim)
     }
     P(s,depth+.02,y+h*.61,w,.043,.085,trim)
     P(s,depth+.065,y-.065,w+.11,.075,.25,wall)
     if(w>1.24)P(s,depth+.025,y,.057,h,.09,trim)
    }
   }
   for(const e of edges){
    const P=place(e),L=e.L,low=Math.min(base,ground(...e.at(0,0)),ground(...e.at(L,0)))-.3
    const holes=[]
    if(e===front){
     holes.push({s:0,w:door,y:low,h:base+4-low,open:true})
     for(const side of [-1,1]){
      P(side*door/2,-.45,low,.16,base+4-low,1,trim)
      if(house){
       const s=side*3.28
       holes.push({s,y:base+.36,w:1.11,h:.54},{s,y:base+5.1,w:2.04,h:1.98},
        {s,y:base+1.35,w:3.45,h:3.13,open:true})
       for(const k of [-1,1])P(s+k*1.76,.4,base+1.35,.15,3.13,.84,wall)
       P(s,.42,base+1.25,3.65,.1,.94,wall)
       panel(e,s,3.65,base+1.35,base+4.48,.82,[-1,0,1].map(k=>({
        s:s+k*1.06,y:base+1.98,w:1.01,h:2.17
       })))
      }else holes.push({s:side*2.94,y:base+1.58,w:2.55,h:2.42})
     }
     if(house)holes.push({s:0,y:base+5.28,w:1.14,h:1.6})
     else for(let n=-2;n<=2;n++)holes.push({s:n*.96,y:cap+.13,w:.88,h:2.12-Math.abs(n)*.32})
     P(0,-.48,base+3.95,door,.16,1,trim)
     panel(e,0,L,low,house?cap:base+8.05,0,holes)
     continue
    }
    const count=Math.floor(L/(house?2.9:3.4))
    for(let m=0;m<count;m++){
     const s=L*((m+.5)/count-.5)
     holes.push({s,y:base+(house?2:1.65),w:house?1.27:1.6,h:house?1.72:2.63})
     if(house)holes.push({s,y:base+5.22,w:1.21,h:1.76})
    }
    panel(e,0,L+.05,low,cap,0,holes)
    P(0,.08,cap-.15,L+.12,.23,.3,house?trim:stone)
   }
   const face=(a,b,c)=>tri(point(...a),point(...b),point(...c),roof,true)
   const plane=(a,b,c,d)=>{face(a,b,c);face(a,c,d)}
   if(house){
    for(const k of [-1,1]){
     if(k===1)face([k*6.45,.65,cap],[-k*6.45,.65,cap],[0,-5.6,top])
     plane([k*6.45,.65,cap],[k*6.45,-13.7,cap],[0,-8.2,top],[0,-5.6,top])
     put(k*3.28,.44,base+4.48,3.9,.18,1.15,trim)
    }
    face([-6.45,-13.7,cap],[6.45,-13.7,cap],[0,-8.2,top])
    put(0,0,cap-.18,12.65,.22,.61,trim)
    put(3.8,-6,cap,.65,2.27,.83,'#88665b')
   }else{
    for(const k of [-1,1]){
     plane([k*5.42,.84,base+8.05],[k*5.42,-24,base+8.05],[0,-24,top],[0,.84,top])
     put(k*4.91,-11.8,cap,.24,2.33,23.6,wall)
     if(k===1)for(const d of [0,-23.6]){
      if(d!==0)put(0,d,cap,10,2.32,.2,wall)
      tri(point(-5,d,base+8.05),point(5,d,base+8.05),point(0,d,top),wall,true)
     }
     for(const s of [1.64,3.65]){
      put(k*s,2.4,base+1.23,.43,3.18,.48,wall)
      for(const y of [1.23,4.18])put(k*s,2.4,base+y,.61,.24,.64,stone)
     }
    }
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
    put(leaf,-.58,level+.13,.055,.95,.77,'#654435')
    for(const d of [-.925,-.235])put(leaf,d,level+1.08,.055,.89,.08,trim)
    put(leaf,-.58,level+1.97,.055,.14,.77,trim)
    glassSheet(point(leaf,-.885,level+1.08),point(leaf,-.275,level+1.08),.89)
    put(leaf-side*.06,-.3,level+.9,.075,.17,.045,'#b89a61')
    const s=side*width/2
    put(s,landing/2,level+.83,.075,.085,landing+.06,trim)
    for(let d=.08;d<landing;d+=.29)put(s,d,level,.05,.86,.05,trim)
   }
   glassSheet(point(-door/2+.08,-.74,level+2.25),point(door/2-.08,-.74,level+2.25),.37)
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
