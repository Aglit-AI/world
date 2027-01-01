// West Oxford below Cedar. Overture 14/2627/6326, aerial and March 2025
// street view. Hidden elevations, grades, roof pitch and planting species inferred.
import {installed,replaceDefault} from '../outline.js'

const pair=[
 ['9d539ff0-f31f-4018-96c6-2a92545723ea',[[2017,3211],[2019,3229],[1998,3230],[1997,3212]]],
 ['f1277d75-92d5-4732-8678-d2c2a76d6d85',[[2021,3232],[2023,3253],[1997,3255],[1995,3234]]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 pair.forEach(([id,ring],south)=>{
  const p=ring.map(([x,z])=>[(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span])
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length===1&&r.length===4&&p.every(([x,z])=>r.some(([a,b])=>Math.hypot(x-a,z-b)<.31)))matches.push({cell,h})
  }
  if(matches.length!==1)return
  const [{cell,h}]=matches
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
   h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
   h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||
   h.residence||h.front?.entrance!=null||h.heritage||h.reconstruction||
   (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  // s runs south along Oxford, d runs out toward the sidewalk.
  const [[X,Z],[U,V]]=p,W=Math.hypot(U-X,V-Z),a=(U-X)/W,b=(V-Z)/W
  const at=(s,d)=>[X+a*s+b*d,Z+b*s-a*d],yaw=Math.atan2(-b,a)
  const local=([x,z])=>[(x-X)*a+(z-Z)*b,(x-X)*b-(z-Z)*a]
  const D=-(local(p[2])[1]+local(p[3])[1])/2
  const gate=W*(south?.245:.79),yard=south?4.5:5.1,tree=south?W*.86:W*.28
  const H=south?6.64:6.88,peak=south?8.46:8.24
  const walls=p.map(([x,z],n)=>{
   const [u,v]=p[(n+1)%4],w=Math.hypot(u-x,v-z)
   return {x,z,w,c:(u-x)/w,t:(v-z)/w}
  })
  function blockedAt(x,z){
   const [s,d]=local([x,z])
   if(Math.hypot(s-tree,d-yard+.95)<.32)return true
   if(!south&&s>=0&&s<=W&&Math.abs(d-yard)<.12&&Math.abs(s-gate)>.86)return true
   if(!south&&d>0&&d<1.28&&Math.abs(Math.abs(s-gate)-1.44)<.14)return true
   return walls.some(({x:u,z:v,w,c,t},n)=>{
    const q=(x-u)*c+(z-v)*t
    return q>-.1&&q<w+.1&&Math.abs((x-u)*t-(z-v)*c)<.15&&(n!==0||Math.abs(q-gate)>.76)
   })
  }
  function draw(B,{box,tri,ground,T,parent}){
   const base=B.base,trim=south?'#e7c98a':'#f6f4e9',wall=south?'#a13f40':'#bdc8c4'
   const upper=south?'#eee9dc':wall,glass='#465e68',roof=south?'#83888b':'#606565'
   const grade=(s,d)=>ground(...at(s,d))-base
   const P=(s,y,d)=>{const [x,z]=at(s,d);return [x,base+y,z]}
   const block=(s,y,d,w,h,l,color)=>box(...P(s,y,d),w,h,l,yaw,color)
   function pane(put,s,y,w,h,count){
    put(s,y,w+.19,h+.2,trim,.13,.09)
    put(s,y,w,h,glass,.19,.055)
    for(let k=1;k<count;k++)put(s+w*(k/count-.5),y,.052,h,trim,.237,.06)
    put(s,y+h*.18,w,.065,trim,.24,.055)
    put(s,y-h/2-.1,w+.32,.105,trim,.22,.28)
   }
   walls.forEach(({x,z,w,c,t},n)=>{
    const put=(s,y,width,height,color,out=0,depth=.18)=>{
     box(x+s*c+t*out,base+y,z+s*t-c*out,width,height,depth,Math.atan2(-t,c),color)
    }
    const low=Math.min(-.18,ground(x,z)-base-.22,ground(x+w*c,z+w*t)-base-.22)
    const strip=(m,width)=>{
     put(m,(3.65+low)/2,width,3.65-low,wall)
     put(m,(low+.65)/2,width,.65-low,'#807c75',.06,.12)
     if(!south)for(let y=.72;y<3.62;y+=.21)put(m,y,width,.025,'#a0afad',.1,.035)
    }
    if(n===0){
     strip((gate-.84)/2,gate-.84)
     strip((W+gate+.84)/2,W-gate-.84)
     put(gate,3.31,1.68,.68,wall)
     for(const k of [-1,1]){
      put(gate+k*.84,1.86,.14,2.35,trim,-.17,.62)
      put(gate+k*.78,1.85,.085,2.24,'#503933',-.73,1.38)
     }
     put(gate,.37,1.7,.74,'#868380',-.62,1.46)
     put(gate,2.93,1.84,.18,trim,.05,.48)
     pane(put,W*(south?.67:.32),2.03,south?3.12:3.6,1.61,4)
    }else{
     strip(w/2,w)
     for(let k=0;k<3;k++)pane(put,(k+.5)*w/3,2.05,1.25,1.46,2)
    }
    put(w/2,(H+3.65)/2,w,H-3.65,upper)
    if(!south)for(let y=3.75;y<H;y+=.21)put(w/2,y,w,.025,'#a1b1ae',.1,.035)
    put(w/2,3.64,w+.14,.16,trim,.1,.29)
    put(w/2,H-.05,w+.48,.18,trim,.11,.52)
    if(n===0&&south)pane(put,W*.51,5.18,2.68,2.23,3)
    else for(let k=0;k<3;k++)pane(put,(k+.5)*w/3,5.23,n?1.34:1.68,1.56,2)
   })
   // Upward-facing hip planes. The southern street gable meets the main ridge.
   const panel=(a,b,c,d,color)=>{tri(a,b,c,color,true);tri(a,c,d,color,true)}
   const l=-.42,r=W+.42,f=.44,rear=-D-.43,m=W/2
   const A=P(l,H,f),C=P(r,H,f),E=P(r,H,rear),F=P(l,H,rear)
   const L=P(m,peak,south?f:-D*.44),R=P(m,peak,-D*.59)
   panel(A,F,R,L,roof);panel(C,L,R,E,south?'#71777c':'#50595b')
   tri(F,E,R,roof,true)
   if(south){
    tri(P(W,H,0),P(m,peak,0),P(0,H,0),upper,false)
    block(m,peak,-D*.275,.18,.13,D*.59+.94,roof)
    block(m,4.05,.63,3.47,.19,1.42,'#836e54')
    for(let k=-6;k<=6;k++)block(m+k*.27,4.59,1.3,.055,1.01,.065,'#6b5843')
    block(m,5.12,1.3,3.46,.09,.11,trim)
    for(const side of [-1,1])block(m+side*1.62,5.12,.66,.09,.09,1.34,trim)
   }else tri(A,L,C,roof,true)
   const porch=south?.88:1.36
   block(gate,.36,porch/2,3.05,.73,porch,'#827d77')
   block(gate,3.46,porch/2,3.38,.18,porch+.42,roof)
   for(const sign of [-1,1]){
    const q=gate+sign*1.44
    block(q,2.03,porch,.2,2.76,.22,trim)
    block(q,1.12,porch,.39,.81,.39,south?wall:trim)
    block(q,3.29,porch,.42,.19,.42,trim)
    if(!south){
     block(q,2.24,porch/2,.08,1.98,porch,glass)
     pane((s,y,w,h,c,o,d)=>block(s,y,porch+o,w,h,d,c),gate+sign*1.1,2.13,.52,1.94,1)
    }
   }
   const bottom=grade(gate,porch+1.56),rise=(.73-bottom)/6
   for(let k=0;k<6;k++){
    const d=porch+(k+.5)*.26,y=bottom+rise*(6-k),lo=Math.min(bottom,grade(gate,d))-.12
    block(gate,(lo+y)/2,d,1.78,y-lo,.27,'#a39e94')
    if(k%2===0)for(const sign of [-1,1])block(gate+sign*.89,y+.43,d,.065,.89,.065,trim)
   }
   for(const side of [-1,1]){
    const q=gate+side*.89
    panel(P(q,1.55,porch),P(q,1.64,porch),P(q,bottom+.91,porch+1.56),P(q,bottom+.82,porch+1.56),trim)
   }
   for(let k=0;k<7;k++){
    const start=porch+1.56,len=(yard+.24-start)/7,d=start+(k+.5)*len
    block(gate,grade(gate,d)-.05,d,1.65,.132,len+.005,'#bfb6a6')
   }
   for(let k=0;k<32;k++){
    const s=(k+.5)*W/32
    if(Math.abs(s-gate)<.87)continue
    if(!south){
     const g=grade(s,yard)
     block(s,g+.48,yard,.142,.99,.067,trim)
     tri(P(s+.071,g+.97,yard+.035),P(s-.071,g+.97,yard+.035),P(s,g+1.1,yard+.035),trim,false)
     for(const y of [.26,.79])block(s,g+y,yard-.065,W/32+.01,.077,.068,trim)
    }
    for(let j=0;j<5;j++){
     const d=.45+(yard-.45)*(j+.5)/5
     block(s,grade(s,d)-.063,d,W/32+.01,.14,(yard-.45)/5+.01,j===4?'#62543b':'#798550')
    }
   }
   if(T&&parent)garden(T,parent,P,grade,W,tree,yard,gate,south)
  }
  replaceDefault(cell,h,{id:'oxford-'+id,height:H,draw,blockedAt})
 })
}

function garden(T,parent,P,grade,W,s,yard,gate,south){
 const foliage=new T.IcosahedronGeometry(1,1)
 const colors=[0x334d36,0x4a683c,0x71884c,0x859254,0x526e46].map(color=>new T.MeshStandardMaterial({color}))
 const wood=new T.MeshStandardMaterial({color:south?0x614834:0x726452})
 const vec=(q,h,d)=>new T.Vector3(...P(q,h,d))
 const spray=(pos,x,y,z,k)=>{
  const leaf=new T.Mesh(foliage,colors[k%colors.length])
  leaf.position.copy(pos);leaf.rotation.set(.13*Math.sin(k),k*2.399,.22*Math.cos(k))
  leaf.scale.set(x,y,z);parent.add(leaf)
 }
 for(let i=0;i<16;i++){
  const q=(i+.5)*W/16
  if(Math.abs(q-gate)<1.16)continue
  const d=yard-(south?.65:.44)-.2*Math.sin(i)
  const y=grade(q,d)
  for(let j=0;j<3;j++)spray(vec(q+.2*Math.cos(i+j),y+.23+.12*j,d+.24*Math.sin(i+j)),.42,.31+.08*Math.cos(i),.39,i+j)
  if(i%3===0)spray(vec(q,y+.51,1.08),.78,.65,.71,i)
 }
 const unit=new T.Vector3(0,1,0)
 function limb(p,q,r,t){
  const v=q.clone().sub(p),mesh=new T.Mesh(new T.CylinderGeometry(t,r,v.length(),7),wood)
  mesh.position.copy(p).lerp(q,.5);mesh.quaternion.setFromUnitVectors(unit,v.normalize())
  parent.add(mesh)
 }
 const d=yard-.95,y=grade(s,d),root=vec(s,y-.12,d),ankle=vec(s+.04,y+.43,d)
 limb(root,ankle,.42,.25)
 for(let k=0;k<6;k++){
  const q=s+.79*Math.sin(k*1.047),u=d+.8*Math.cos(k*1.047)
  limb(ankle,vec(q,grade(q,u)-.1,u),.17,.032)
 }
 const fork=vec(s-.17,y+2.08,d+.11),leader=vec(s+.21,y+(south?6.78:4.56),d+.28)
 limb(ankle,fork,.26,.21);limb(fork,leader,.21,.076)
 for(let i=0;i<10;i++){
  const angle=2.4*i,u=Math.cos(angle),v=Math.sin(angle),r=(south?1.76:2.41)*(1-i*.056)
  const start=fork.clone().lerp(leader,i*.105)
  const elbow=start.clone().add(new T.Vector3(u*r*.61,1.25+.36*Math.cos(i),v*r*.61))
  limb(start,elbow,.12-i*.006,.064)
  for(const sign of [-1,1]){
   const q=elbow.clone().add(new T.Vector3(u*r*.49-sign*v*.51,1.24+sign*.37,v*r*.49+sign*u*.51))
   limb(elbow,q,.068,.028)
   for(let j=0;j<3;j++){
    const twig=q.clone().add(new T.Vector3(u*.42-v*(j-1)*.66,.42+.31*Math.sin(i+j),v*.42+u*(j-1)*.66))
    limb(q,twig,.031,.009)
    spray(twig,.75+.16*u,south?.92:.44+.14*v,.63,i+j+(south?0:2))
   }
  }
 }
}
