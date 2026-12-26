// Derived from the MLIT Project PLATEAU Minato LOD2 section plan.
// Truss subdivision, finishes, window ribbons and support arches are illustrative.
export function buildTower(T,plan,coarse=false){
 const g=new T.Group(), V=(...v)=>new T.Vector3(...v), up=V(0,1,0)
 g.position.set(plan.home[0],0,plan.home[1]);g.rotation.y=-plan.yaw
 const red=0xe34820, white=0xfff2d9, dark=0x284354, blue=0x528099, iron=0xa92f19
 const boxes=[],rounds=[]
 function box(x,y,z,w,h,d,c){
  boxes.push([V(x,y,z),new T.Quaternion(),V(w,h,d),c])
 }
 function bar(a,b,w,c){
  const v=b.clone().sub(a), h=v.length()
  if(h>.001) boxes.push([a.clone().lerp(b,.5),new T.Quaternion().setFromUnitVectors(up,v.normalize()),V(w,h+.08,w),c])
 }
 function slab(y,h,r,c,circular){
  if(!circular) box(0,y,0,2*r,h,2*r,c)
  else rounds.push([V(0,y,0),new T.Quaternion(),V(r,h,r),c])
 }
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
 const ring=(h,r)=>corners.map(([x,z])=>V(x*r,h,z*r))
 const mix=(a,b,t)=>a+(b-a)*t
 const legs=plan.legs
 for(let k=1;k<legs.length;k++){
  const [a,w]=legs[k-1],[b,r]=legs[k]
  const n=Math.max(1,Math.round((b-a)/(coarse?18:10)))
  for(let j=0;j<n;j++){
   const y=mix(a,b,j/n), yy=mix(a,b,(j+1)/n), u=mix(w,r,j/n), v=mix(w,r,(j+1)/n)
   const p=ring(y,u), q=ring(yy,v)
   const c=(k===2||k===5&&j/n>.27&&j/n<.69||k>=8&&Math.floor(y/12)%2)?white:red
   const f=Math.max(.19,Math.min(2.1,.22+u*.055))
   for(let i=0;i<4;i++){
    const l=(i+1)%4
    bar(p[i],q[i],f*1.45,c)
    if(k<=2){
     const t=k===1?.17:.235
     for(const [i0,i1] of [[i,l],[l,i]]){
      const d=p[i0].clone().lerp(p[i1],t),e=q[i0].clone().lerp(q[i1],t)
      bar(d,e,f*.76,c);bar(p[i0],d,f*.5,c);bar(p[i0],e,f*.43,c)
      if(!coarse)bar(d,q[i0],f*.4,c)
     }
     if(k===1)continue
    }
    bar(p[i],p[l],f*.8,c)
    if(k>1){
     const panels=u>12?2:1
     for(let m=0;m<panels;m++){
      const lo=t=>p[i].clone().lerp(p[l],t/panels)
      const hi=t=>q[i].clone().lerp(q[l],t/panels)
      bar(lo(m),hi(m+1),f*.58,c)
      if(!coarse)bar(lo(m+1),hi(m),f*.58,c)
     }
    }
   }
  }
 }
 const [base,h,r]=plan.pavilion
 box(0,base/2,0,2*r+6,base,2*r+6,0xaaa398)
 box(0,(h+base)/2,0,2*r,h-base,2*r,white)
 for(let i=1;i<=4;i++)slab(mix(base,h,i/4)-1.5,1.7,r+.16,blue,false)
 const [level,width]=legs[1]
 for(let i=0;i<4;i++){
  const p=ring(level,width),a=p[i],b=p[(i+1)%4]
  function arch(t){
   const v=a.clone().lerp(b,t);v.y-=2+Math.pow(2*t-1,2)*13;return v
  }
  for(let j=0;j<10;j++){
   bar(arch(j/10),arch((j+1)/10),1.35,red)
   if(!coarse)bar(arch(j/10),a.clone().lerp(b,j/10),.6,red)
  }
 }
 for(const [a,b,r,s,round] of plan.decks){
  const h=b-a
  slab((a+b)/2,h,(r+s)/2,dark,round)
  for(const [t,f,col] of [[.05,.11,red],[.17,.13,white],[.48,.07,white],[.82,.07,white],[.93,.15,red]]){
   slab(a+t*h,f*h,Math.max(r,s)+.24,col,round)
  }
  if(!coarse&&!round)for(let i=-6;i<=6;i++)for(const sign of [-1,1]){
   box(i*r/6.1,a+h/2,sign*(r+s)/2,.2,.78*h,.24,white)
   box(sign*(r+s)/2,a+h/2,i*r/6.1,.24,.78*h,.2,white)
  }
 }
 for(const [x,z] of corners)box(x*legs[0][1],base/2,z*legs[0][1],8,base,8,0xaaa398)
 slab((plan.height+legs[7][0])/2,plan.height-legs[7][0],.45,iron,true)
 function batch(rows,geo){
  const mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),rows.length)
  rows.forEach(([p,q,s,c],i)=>{
   mesh.setMatrixAt(i,new T.Matrix4().compose(p,q,s));mesh.setColorAt(i,new T.Color(c))
  })
  g.add(mesh)
 }
 batch(boxes,new T.BoxGeometry(1,1,1));batch(rounds,new T.CylinderGeometry(1,1,1,coarse?10:20))
 return g
}
