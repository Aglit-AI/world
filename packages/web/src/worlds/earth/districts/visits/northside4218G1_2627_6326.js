// EFTO-4261. Esri World Imagery and March 2025 Street View at 1799 and 1777 Euclid.
// Inferred heights, rear bays, roof pitches, setback depths and side passage alignment.
import {installed,replaceDefault} from '../outline.js'
const rings=[
 [[3288,3765],[3289,3763],[3296,3768],[3298,3765],[3302,3768],[3306,3768],[3304,3761],[3332,3756],[3333,3764],[3340,3763],[3340,3761],[3351,3759],[3354,3779],[3283,3791],[3276,3785],[3265,3718],[3290,3714],[3297,3757],[3287,3759]],
 [[3263,3711],[3260,3694],[3284,3690],[3284,3693],[3330,3685],[3332,3697],[3305,3702],[3307,3712],[3292,3715],[3290,3706]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 rings.forEach((r,k)=>{
  const pts=r.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(6326+y/4096)/16384)))*180/Math.PI,(2627+x/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const a=h.rim?.[0]
   if(h.rim?.length===1&&a.length===pts.length&&pts.every(([x,z])=>a.some(([u,v])=>Math.hypot(x-u,z-v)<.55)))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const height=k?9.9:11.9,id=k?'euclid1777':'euclidRidgeCourt'
  const edges=pts.map(([x,z],n)=>{
   const [u,v]=pts[(n+1)%pts.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
   const at=(s,d=0)=>[x+a*s+b*d,z+b*s-a*d]
   const count=k&&n===0?3:Math.max(1,Math.round(L/2.6))
   const bays=Array.from({length:count},(_,q)=>{
    const door=k?(n===0&&q===2)||(n===9&&q===0):(n===14&&(q===count-4||q===count-2))||(n===16&&q===3)||(n===12&&q===5)
    const pitch=L/count
    return {s:(q+.5)*pitch,w:door?Math.min(2.45,pitch-.22):Math.min(1.95,pitch*(q%4===1?.42:.64)),door,q}
   })
   return {x,z,a,b,L,at,bays,n}
  })
  function blockedAt(x,z){
   return edges.some(e=>{
    const dx=x-e.x,dz=z-e.z,s=dx*e.a+dz*e.b
    return s>=-.14&&s<=e.L+.14&&Math.abs(dx*e.b-dz*e.a)<.19&&!e.bays.some(o=>o.door&&Math.abs(s-o.s)<o.w/2-.1)
   })
  }
  function draw(B,{box,tri,ground,T,parent}){
   const base=B.base,top=B.eave,wall=k?'#d5bf79':'#e6d7b9',iron='#333a3d',glass=[]
   const roof=top-(k?2.35:.34)
   for(const ix of T.ShapeUtils.triangulateShape(pts.map(([x,z])=>new T.Vector2(x,z)),[])){
    tri(...ix.reverse().map(i=>[pts[i][0],top,pts[i][1]]),'#dadad4',true)
   }
   for(const {x,z,a,b,L,at,bays,n} of edges){
    const yaw=Math.atan2(-b,a)
    function put(s,d,y,w,h,t,c){
     if(w<=0||h<=0)return
     const [u,v]=at(s,d)
     box(u,y+h/2,v,w,h,t,yaw,c)
    }
    const low=Math.min(base,ground(x,z),ground(...at(L)))-.25
    const street=n===(k?0:14)
    const cap=street&&k?roof:top
    const strip=(l,r,y,h)=>put((l+r)/2,0,y,r-l,h,.18,wall)
    if(L<1.85)strip(0,L,low,cap-low)
    else for(const {s,w,door,q} of bays){
     const pitch=L/bays.length
     strip(s-pitch/2,s-w/2,low,cap-low)
     strip(s+w/2,s+pitch/2,low,cap-low)
     let bottom=low
     for(let floor=0;floor<(k&&street?2:3);floor++){
      const arch=!k&&street&&[1,2,bays.length-4].includes(q)
      const y=base+(k?1.34:1.72)+floor*(k?3.12:3.24)
      const high=y+(arch?1.96:1.48)
      if(door&&!floor){
       for(const sign of [-1,1])put(s+sign*(w/2-.04),-.45,low,.09,high-low,.94,wall)
       put(s,-.45,high,w,.12,.95,wall)
       const [u,v]=at(s,-.88)
       B.doors?.push({x:u,z:v,y:base,length:w-.12,normal:Math.atan2(b,-a),primary:street})
      }else{
       strip(s-w/2,s+w/2,bottom,y-bottom)
       const panel=(l,r,h)=>{
        const p=(s,y)=>{const [x,z]=at(s,-.025);return [x,y,z]}
        glass.push(...p(l,y),...p(r,y),...p(r,h),...p(l,y),...p(r,h),...p(l,h))
        strip(l,r,h,high-h)
       }
       const N=arch?10:1
       for(let j=0;j<N;j++){
        const l=s-w/2+j*w/N
        panel(l,l+w/N,high-(arch?.58*(1-Math.sqrt(1-((j+.5)*2/N-1)**2)):0))
       }
       put(s,.05,y-.065,w+.14,.085,.29,iron)
       put(s,.015,y,w>.95?.058:.036,high-y,.075,iron)
       put(s,.02,y+.84,w,.055,.08,iron)
       if(arch){
        put(s,.29,y+.42,w+.18,.07,.1,iron)
        for(let m=-3;m<=3;m++)put(s+m*w/6,.29,y-.04,.045,.49,.05,iron)
       }
      }
      bottom=high
     }
     strip(s-w/2,s+w/2,bottom,cap-bottom)
    }
    put(L/2,0,cap-.09,L,.15,.33,k?'#eee0be':'#d4c5ac')
    // Euclid planting strips. Inferred species and dimensions from street photos.
    if(street){
     const leaf=new T.IcosahedronGeometry(1,0)
     const palette=[0x495b33,0x647642,0x83904c,0x693f4a,0x435530].map(color=>new T.MeshStandardMaterial({color,flatShading:true}))
     const bush=(s,d,y,r,h,c)=>{
      const [x,z]=at(s,d),m=new T.Mesh(leaf,palette[c])
      m.position.set(x,y,z);m.scale.set(r,h,r*.85);m.rotation.y=s*4;parent.add(m)
     }
     const grade=(s,d)=>ground(...at(s,d))
     for(const {s,door,q,w} of bays){
      const g=grade(s,1.35),width=L/bays.length-.12
      if(door){
       for(let j=0;j<6;j++)put(s,.25+j*.5,grade(s,.25+j*.5)-.04,w,.06,.51,'#b1aba1')
       continue
      }
      put(s,1.28,g-.09,width,k?.32:.14,1.94,k?'#77814a':'#795d46')
      if(k||q<4)put(s,2.25,g-.08,width,k?.42:.23,.16,k?'#bcb7a5':'#926352')
      for(let j=0;j<5;j++){
       const t=s+(j-2)*width/5,d=1.22+.37*Math.sin(q+j*4)
       const h=k?.21:q%3===0?.46:.3
       bush(t,d,grade(t,d)+h+(k?.21:0),width*.15,h,(j+q)%5)
      }
     }
     // A forked deciduous street tree with open winter branches.
     const s=k?L*.48:L*.54,d=k?1.9:2.05
     const bark=new T.MeshStandardMaterial({color:0x574b42})
     const trunk=(p,q,r,t)=>{
      const vec=q.clone().sub(p)
      const m=new T.Mesh(new T.CylinderGeometry(t,r,vec.length(),7),bark)
      m.position.copy(p).lerp(q,.5)
      m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),vec.normalize())
      parent.add(m)
     }
     const point=(u,v,y)=>{const [x,z]=at(u,v);return new T.Vector3(x,grade(s,d)+y,z)}
     const fork=point(s+.13,d,3.4)
     trunk(point(s,d,-.12),fork,.32,.23)
     for(let j=0;j<6;j++){
      const a=j*2.4,u=Math.cos(a),v=Math.sin(a)
      const elbow=point(s+1.4*u,d+v,5.5+j*.35)
      trunk(fork,elbow,.145,.09)
      for(let p=-1;p<=1;p++){
       const end=point(s+3*u+p*v,d+1.8*v-p*u,8.5+j*.43+p)
       trunk(elbow,end,.079,.023)
       for(let n=1;n<=3;n++){
        const tip=end.clone().add(new T.Vector3(.65*Math.sin(n+j),.5+n*.28,.63*Math.cos(n+p)))
        trunk(end,tip,.023,.008)
        if((j+p+n)%3===0)bush(s+3*u+p*v,d+1.8*v-p*u,tip.y,.63,.47,(j+n)%3)
       }
      }
     }
    }
    if(k&&street){
     for(let m=0;m<14;m++)put(L/2,-m*.12,roof+m*(top-roof)/14,L,.19,.21,'#646266')
     for(const {s} of bays){
      put(s,-.58,roof,1.34,2.24,1.32,wall)
      put(s,.1,roof+.12,1.1,1.95,.07,'#425367')
      put(s,.16,roof+1.12,1.1,.07,.08,iron)
      put(s,-.54,top-.12,1.56,.18,1.62,'#f1e6cb')
     }
    }
    if((k&&n===3)||(!k&&n===12)){
     for(let m=0;m<8;m++)put(L*.5+(m-3.5)*1.34,-3.1,top+.09,1.28,.12,1.95,'#364862')
    }
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(glass,3))
   geo.computeVertexNormals()
   parent.add(new T.Mesh(geo,new T.MeshStandardMaterial({color:'#42576d',roughness:.22,transparent:true,opacity:.79,side:T.DoubleSide})))
  }
  replaceDefault(cell,h,{id,height,draw,blockedAt})
 })
}
