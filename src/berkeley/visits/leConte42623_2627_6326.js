// Le Conte Ave. OFM 20261227, Esri World Imagery, Google 0y3Khndt64h1jTMqHD2U5Q (171/226).
// Estimated heights, roof ridges, unseen elevations, entries and planting sizes.
import {installed,replaceDefault} from '../outline.js'
const plans=[
 [[3481,3583],[3488,3627],[3470,3629],[3469,3619],[3460,3620],[3455,3587]],
 [[3529,3578],[3532,3592],[3523,3593],[3524,3600],[3514,3602],[3517,3628],[3503,3630],[3498,3615],[3497,3603],[3494,3604],[3491,3583],[3499,3582],[3500,3591],[3509,3589],[3507,3581]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 plans.forEach((ring,k)=>{
  const project=([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180)
  const p=ring.map(project),hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length===1&&r.length===p.length&&p.every(([x,z])=>r.some(([u,v])=>Math.hypot(x-u,z-v)<.45)))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const id=k?'leConteOchre42623':'leConteLoggia42623',height=k?14:9.2
  const edges=p.map(([x,z],n)=>{
   const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
   const point=(s,d)=>[x+a*s+b*d,z+b*s-a*d]
   const door=n===1||n===5
   return {x,z,L,a,b,point,door,n}
  })
  function blockedAt(x,z){
   return edges.some(({x:u,z:v,a,b,L,door})=>{
    const s=(x-u)*a+(z-v)*b
    return s>-.08&&s<L+.08&&Math.abs((x-u)*b-(z-v)*a)<.16&&(!door||Math.abs(s-L/2)>.91)
   })
  }
  function draw(B,{box,ground,tri,T}){
   const base=B.base,top=B.eave-(k?1.55:2.3),wall=k?'#ddc48f':'#c99e7e',trim=k?'#55443b':'#efe7d7',roof=k?'#934e3d':'#474b50'
   for(const {point,L,a,b,n,door} of edges){
    const yaw=Math.atan2(-b,a),m=L/2,front=k?n===14:n===5
    function put(s,d,y,w,H,t,c){
     if(Math.min(w,H,t)<=0)return
     const [x,z]=point(s,d)
     box(x,y+H/2,z,w,H,t,yaw,c)
    }
    const low=Math.min(base,ground(...point(0,0)),ground(...point(L,0)))-.32
    const porch=front&&!k,opening=porch?3.6:2.1
    if(door){
     const lintel=base+(porch?6.1:2.68)
     for(const side of [-1,1]){
      put(m+side*(L+opening)/4,0,low,m-opening/2,lintel-low,.19,wall)
      put(m+side*opening/2,-.62,low,.14,lintel-low,1.35,wall)
      put(m+side*(opening+1.84)/4,-1.27,base,(opening-1.84)/2,2.68,.12,trim)
     }
     put(m,-1.27,base+2.35,opening,lintel-base-2.35,.14,wall)
     put(m,0,lintel,L,top-lintel,.2,wall)
     if(porch){
      put(m,-.5,base+3.06,4.1,.24,1.95,trim)
      put(m,.41,base+4.22,4,.075,.07,'#322e2e')
      for(let q=-11;q<=11;q++)put(m+q*.17,.41,base+3.3,.032,.94,.04,'#322e2e')
      for(const side of [-1,1])put(m+side*1.74,.29,base,.23,3.08,.24,trim)
      put(m,-1.15,base+3.3,1.7,2.28,.1,'#423e39')
     }
    }else put(m,0,low,L+.06,top-low,.2,wall)
    put(m,0,top-.21,L+.35,.22,.48,k?'#785549':'#bca98f')
    if(L<1.85)continue
    function pane(s,y,w,H){
     put(s,.115,y,w,H,.1,trim)
     put(s,.176,y+.08,w-.15,H-.16,.045,k?'#465052':'#829399')
     put(s,.21,y,.044,H,.045,trim)
     for(let q=1;q<(k?4:2);q++)put(s,.21,y+H*q/(k?4:2),w,.044,.05,trim)
     put(s,.2,y-.08,w+.19,.1,.26,trim)
    }
    for(let f=0;f<(k?3:2);f++){
     const y=base+(k?2.38:1.01)+f*(k?3.66:3.14)
     if(porch){
      for(const side of [-1,1])for(let q=-1;q<=1;q++)pane(m+side*L*.318+q*1.02,y,1.01,1.61)
     }else if(k&&n===10&&f<2){
      if(!f)for(const q of [.12,.41,.59,.88]){
       pane(q*L,base+.28,.52,.76)
       pane(q*L,y,.53,2.02)
      }
      else for(const q of [.22,.78])for(const side of [-1,1])pane(q*L+side*.29,y,.58,1.6)
     }else if(k&&n===10&&f===2){
      for(const q of [.04,.25,.75,.96])put(L*q,.16,y-.8,.14,2.87,.15,'#eee4ce')
      put(m,.2,y-.87,L,.2,.32,trim)
     }else{
      if(front&&!f){
       for(let q=0;q<3;q++){
        const s=L*(q+.5)/3
        const arch=t=>{
         const [x,z]=point(s+.75*Math.cos(t),.118)
         return [x,y+2.16+.75*Math.sin(t),z]
        }
        for(let i=1;i<12;i++)tri(arch(0),arch(i*Math.PI/12),arch((i+1)*Math.PI/12),'#efe5cd',true)
       }
      }
      const count=front?3:Math.max(1,Math.round(L/2.85))
      for(let c=0;c<count;c++){
       const s=L*(c+.5)/count
       if(door&&!f&&Math.abs(s-m)<1.82)continue
       const group=front&&f===1?2:front&&f===2&&c===0?3:1
       for(let q=0;q<group;q++)pane(s+(q-(group-1)/2)*.94,y,group>1?.93:front?1.48:1.06,front&&!f?2.18:1.52)
      }
     }
    }
    if(k&&n===14){
     for(let q=0;q<2;q++){
      const y=base+5.25+q*3.66
      put(1.45,.62,y,2.85,.11,1.12,'#534c43')
      put(1.45,1.16,y+.98,2.85,.055,.06,trim)
      for(let l=0;l<16;l++)put(.12+l*.18,1.16,y,.026,.98,.035,trim)
      for(let l=0;l<17;l++)put(.24+l*.14,1.41,y-l*.214,.18,.063,.62,trim)
     }
    }
    if(front){
     function vertex(s,d,y){
      const [x,z]=point(s,d)
      return [x,y,z]
     }
     function limb(start,end,r,t){
      const A=new T.Vector3(...start),B=new T.Vector3(...end)
      const dir=B.clone().sub(A).normalize()
      const u=new T.Vector3(1,0,0).cross(dir).normalize(),v=dir.clone().cross(u)
      function rim(P,size,i){
       const angle=i*Math.PI/3
       return P.clone().addScaledVector(u,size*Math.cos(angle)).addScaledVector(v,size*Math.sin(angle)).toArray()
      }
      for(let i=0;i<6;i++){
       const a=rim(A,r,i),b=rim(A,r,i+1),c=rim(B,t,i+1),d=rim(B,t,i)
       const bark=['#66503d','#795f48','#604c3e'][i%3]
       tri(a,b,c,bark,true)
       tri(a,c,d,bark,true)
      }
     }
     function spray(s,d,y,size,seed){
      for(let j=0;j<9;j++){
       const angle=seed+j*2.4,dx=Math.cos(angle)*size,dz=Math.sin(angle)*size
       const c=vertex(s,d,y+.08*(j%3)),tip=vertex(s+dx,d+dz,y+.17*Math.sin(j))
       const col=['#42583b','#698350','#536e44','#78935b'][j%4]
       for(const side of [-1,1])tri(c,vertex(s+dx*.55+side*dz*.33,d+dz*.55-side*dx*.33,y+.14),tip,col,true)
      }
     }
     const end=k?-8:0
     const bed=(s,d)=>ground(...point(s,d))
     if(k){
      for(let s=end;s<L;s+=.16)put(s,2.05,bed(s,2.05),.055,1.05,.06,'#eeeae2')
      for(let s=end;s<L;s+=.75)put(s,2.05,bed(s,2.05)+1,.79,.078,.085,'#faf7ef')
     }else put(m,1,bed(m,1)+.016,1.85,.05,2.05,'#b7afa2')
     for(const s of k?[-6.6,-1.3,L-.9]:[1.6,L-1.5]){
      const y=bed(s,1)
      put(s,1,y,2.4,.065,1.46,'#736247')
      for(let q=0;q<17;q++){
       const v=q*2.4,r=Math.sqrt(q/17)
       spray(s+Math.sin(v)*.94*r,1+Math.cos(v)*.48*r,y+.3+(1-r)*.61,.39,v)
      }
      if(!k)continue
      const crown=s>0,pruned=s<-4
      const h=crown?2.55:pruned?1.12:1.85
      const V=(u,v,t)=>vertex(s+u,1+v,y+t)
      const root=V(0,0,-.06),bend=V(.045,0,.36),fork=V(-.09,.03,h)
      limb(root,bend,.19,.11)
      limb(bend,fork,.11,.078)
      for(let l=0;l<6;l++){
       const v=l*2.4,dx=Math.cos(v),dz=Math.sin(v)*.58
       const r=pruned?.52:crown?1.63:1.05
       const rise=(pruned?.55:1.1)+l*.095
       const joint=V(dx*r*.48,dz*r*.48,h+rise*.54)
       limb(l%2?fork:V(-.075,.025,h*.86),joint,.063,.046)
       for(const side of [-1,1]){
        const u=dx*r+side*dz*.36,d=dz*r-side*dx*.26,t=h+rise+side*.18
        const end=V(u,d,t)
        limb(joint,end,.045,pruned?.026:.015)
        if(!pruned)for(let i=0;i<3;i++){
         const a=v+i*2.1
         const x=u+.35*Math.cos(a),z=d+.25*Math.sin(a),top=t+.27+i*.15
         limb(end,V(x,z,top),.018,.006)
         if(crown||i===0)spray(s+x,1+z,y+top,crown?.69:.32,a)
        }
       }
      }
     }
    }
   }
   const at=([x,z],y=top)=>[x,y,z]
   for(const ix of T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]))
    tri(...ix.map(i=>at(p[i])),k?'#d3c4ac':roof,true)
   function hip(corners,r1,r2){
    const [a,b,c,d]=corners.map(v=>at(project(v))),u=at(project(r1),B.eave),v=at(project(r2),B.eave)
    for(const face of [[a,b,u],[b,c,v],[b,v,u],[c,d,v],[d,a,u],[d,u,v]])tri(...face,roof,true)
   }
   if(k){
    hip([[3509,3595],[3507,3581],[3529,3578],[3532,3592]],[3514,3586],[3523,3585])
    hip([[3497,3603],[3514,3602],[3517,3628],[3503,3630]],[3506,3610],[3509,3622])
   }else hip([ring[5],ring[0],[3486,3616],ring[4]],[3470,3597],[3471,3606])
   const e=edges[k?14:5],mid=k?2.85:e.L/2,w=k?2.57:2.01
   const g=(s,d,h)=>at(e.point(s,d),top+h)
   const a=g(mid-w,.24,0),b=g(mid+w,.24,0),c=g(mid,.24,k?1.26:1.67),d=g(mid-w,-3.9,0),f=g(mid+w,-3.9,0),r=g(mid,-3.9,k?1.26:1.67)
   tri(a,b,c,wall,true)
   for(const face of [[a,c,r],[a,r,d],[b,c,r],[b,r,f]])tri(...face,roof,true)
  }
  replaceDefault(cell,h,{id,height,draw,blockedAt})
 })
}
