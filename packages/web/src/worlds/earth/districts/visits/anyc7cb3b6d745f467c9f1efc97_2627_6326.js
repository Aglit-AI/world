// OSM contributors 826242994 / 826242995. Cedar (March 2025), Scenic
// (April 2011), Google aerial. Rear windows, heights and grade inferred.
import {installed,replaceDefault} from "../outline.js"
const plans=[
 [[2674,3105],[2680,3146],[2691,3144],[2689,3128],[2692,3128],[2695,3144],[2706,3142],[2700,3102]],
 [[2736,3103],[2735,3093],[2707,3097],[2713,3134],[2741,3129],[2739,3119],[2733,3119],[2730,3104]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 plans.forEach((plan,scenic)=>{
  const points=plan.map(([x,z])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+z/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==8)continue
   const p=points.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(x-u,z-v)<.85))
   if(p.every(Boolean)&&new Set(p).size===8)matches.push({cell,h,p})
  }
  if(matches.length!==1)return
  const [{cell,h,p}]=matches
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
   h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||
   h.rooms?.length||h.doors?.length||h.front?.entrance!=null||h.reconstruction||h.residence||
   h.interiorMap||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const front=scenic?6:7
  const edges=p.map(([x,z],n)=>{
   const [u,v]=p[(n+1)%8],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
   return {L,a,b,x,z,at:(s,d)=>[x+a*s-b*d,z+b*s+a*d]}
  })
  const door=edges[front].L*(scenic?.84:.5)
  const trees=(scenic?[[.19,4.15,3.8],[.57,4,3.1]]:[[.14,2.55,8],[.84,2.25,7]]).map(([t,d,h])=>[edges[front].at(t*edges[front].L,d),h])
  if(scenic)trees.push([edges[1].at(edges[1].L-7.5,2.1),6.8],[edges[6].at(edges[6].L+1.1,4.2),6.3])
  function blockedAt(x,z){
   if(trees.some(([[u,v]])=>Math.hypot(x-u,z-v)<.32))return true
   return edges.some(({x:u,z:v,L,a,b},n)=>{
    const s=(x-u)*a+(z-v)*b
    return s>-.1&&s<L+.1&&Math.abs((z-v)*a-(x-u)*b)<.15&&(n!==front||Math.abs(s-door)>.58)
   })
  }
  function draw(B,{box,tri,ground}){
   for(const [point,height] of trees)gardenTree(point,height,height>5,ground,tri)
   const base=B.base,rise=scenic?1.55:3.3,top=B.eave-rise
   const trim=scenic?"#eee8d6":"#372e2a",coat=scenic?"#d5d1c2":"#e6decb"
   // Three hipped masses, leaving the Cedar rear slot open.
   function hip(corners,peak){
    const mid=(a,b,t)=>a.map((x,k)=>x+(b[k]-x)*t)
    const [a,b,c,d]=corners
    const ends=[mid(a,b,.5),mid(d,c,.5)]
    const vertex=([x,z],y)=>[x,y,z]
    const ridge=[.24,.76].map(t=>vertex(mid(...ends,t),peak))
    corners.forEach((q,n)=>{
     const A=vertex(q,top),D=vertex(corners[(n+1)%4],top)
     const color=(scenic?["#595e65","#474e59","#636972","#505660"]:["#805b4c","#684739","#916857","#735145"])[n]
     // Two rows on the west roof slope. Follow its actual pitch.
     if(scenic&&n===1&&peak===B.eave){
      const panel=(u,v)=>{
       const P=mid(mid(A,D,u),mid(...ridge,u),v)
       P[1]+=.045
       return P
      }
      for(let row=0;row<2;row++)for(let j=0;j<7;j++){
       const u=.24+j*.073,v=.115+row*.21
       const a=panel(u,v),b=panel(u+.068,v),c=panel(u+.068,v+.196),d=panel(u,v+.196)
       tri(a,b,c,"#26374a",true)
       tri(a,c,d,"#304459",true)
      }
     }
     const R=ridge[n<2?0:1]
     tri(A,D,R,color,true)
     if(n%2)tri(D,ridge[n===1?1:0],R,color,true)
    })
   }
   if(scenic){
    // Project the recess onto the north and south eaves.
    const inset=(n,t)=>edges[n].at(edges[n].L*t,0)
    hip([inset(1,.21),p[2],p[3],inset(3,.71)],B.eave)
    for(const n of [0,4]){
     const [a,b]=[p[n],p[n+1]]
     hip([a,b,...[b,a].map(([x,z])=>[x-6,z+.9])],B.eave-.22)
    }
   }else{
    const left=edges[0].at(edges[0].L*.59,0),right=edges[6].at(edges[6].L*.41,0)
    hip([p[0],p[7],right,left],B.eave)
    hip([left,p[3],p[2],p[1]],B.eave-.9)
    hip([p[4],right,p[6],p[5]],B.eave-.9)
    tri([left[0],top,left[1]],[p[3][0],top,p[3][1]],[right[0],top,right[1]],coat,true)
   }
   edges.forEach(({at,L,a,b},n)=>{
    const put=(s,d,y,w,r,t,c)=>{
     const [x,z]=at(s,d)
     box(x,y+r/2,z,w,r,t,Math.atan2(-b,a),c)
    }
    const low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.35
    const entry=n===front,garage=scenic&&n===1
    if(garage){
     const s=L-3.1,y=ground(...at(s,.2))
     put(s,.15,y,5.22,2.32,.14,"#867e73")
     for(let r=0;r<5;r++)for(let c=0;c<4;c++)
      put(s+(c-1.5)*1.25,.24,y+.035+r*.44,1.22,.414,.08,"#deded8")
     put(s,.25,y+2.27,5.5,.15,.22,trim)
     for(let k=0;k<7;k++){
      const d=.5+k*.72
      put(s,d,ground(...at(s,d))-.04,5.18,.06,.73,"#98938c")
     }
    }
    if(entry){
     put((door-.62)/2,0,low,door-.62,top-low,.2,coat)
     put((L+door+.62)/2,0,low,L-door-.62,top-low,.2,coat)
     put(door,0,base+2.25,1.24,top-base-2.25,.2,coat)
     for(const side of [-1,1])put(door+side*.65,.11,base,.13,2.35,.25,trim)
     put(door,.16,base+2.25,1.52,.15,.35,trim)
     const depth=scenic?3.1:1.2
     for(let k=0;k<5;k++){
      const d=depth+k*.31,y=ground(...at(door,d))
      put(door,d,y-.06,1.23,.09+Math.max(0,base-y)*(5-k)/5,.32,"#986956")
     }
     put(door,depth/2,base-.12,1.3,.12,depth,"#ac9079")
     if(scenic){
      put(L/2,.78,top-.19,L,.16,1.62,"#626870")
      for(const s of [.3,door-1,door+.85])put(s,1.46,base,.105,top-base,.105,trim)
     }
     for(let k=0;k<13;k++){
      const s=(k+.5)*L/13,d=depth+.45+.22*Math.sin(k)
      if(Math.abs(s-door)<1.15)continue
      const y=ground(...at(s,d))
      put(s,d,y-.02,.76,.45+.24*Math.cos(k),.85,k%2?"#586837":"#485832")
      if(scenic){
       // Lower outer hedge with irregular tips, leaving the entry clear.
       for(let j=-2;j<=2;j++){
        const u=s+j*.133,v=d+.47+.08*Math.sin(j+k)
        if(Math.abs(u-door)<1.06)continue
        put(u,v,ground(...at(u,v))-.035,.2,.41+.065*Math.cos(3*k+j),.38,j%2?"#617345":"#536739")
       }
      }
      for(let m=0;m<7;m++){
       const [x,z]=at(s,d),[u,v]=at(s+.48*Math.sin(m),d+.4*Math.cos(m))
       tri([x-.12,y,z],[x+.12,y,z+.12],[u,y+.74+.19*Math.sin(k+m),v],m%3?"#728344":"#794738",true)
      }
     }
    }else put(L/2,0,low,L,top-low,.2,coat)
    put(L/2,0,top-.1,L+.2,.14,.42,trim)
    if(!scenic){
     put(L/2,.12,base+3.05,L,.16,.1,trim)
     for(let s=.12;s<L;s+=1.48)put(s,.12,base+3.1,.115,top-base-3.1,.1,trim)
    }
    if(scenic){
     for(let y=base+.18;y<top-.15;y+=.21){
      if(entry||garage)continue
      put(L/2,.102,y,L,.014,.015,"#c2bdb1")
     }
     if(entry)for(const side of [-1,1]){
      const s=door+side*.71
      for(let k=0;k<=6;k++)put(s,1+k*.31,base,.042,.85,.042,trim)
      put(s,1.93,base+.83,.075,.065,1.96,trim)
     }
    }
    const count=Math.floor(L/2.85)
    for(let k=0;k<count;k++)for(let floor=0;floor<(scenic?1:2);floor++){
     const s=L*(k+.5)/count,y=base+.83+floor*3
     if(garage&&s>L-6.75)continue
     if(entry&&!floor&&Math.abs(s-door)<1.67)continue
     put(s,.14,y,1.84,1.56,.1,trim)
     for(let m=-1;m<=1;m++)put(s+m*.56,.2,y+.08,.5,1.38,.04,"#485960")
     put(s,.24,y+.92,1.76,.05,.06,trim)
     put(s,.18,y-.08,1.98,.1,.34,"#c7bfac")
    }
   })
  }
  replaceDefault(cell,h,{id:scenic?"scenic1604":"cedar2366",height:scenic?4.85:9.65,draw,blockedAt})
 })
}

// The Cedar cypresses and garden trees are inferred from the two street views.
// Taper each fork to the next junction. Keep the ground flare below the soil.
function gardenTree([x,z],height,evergreen,ground,tri){
 const y=ground(x,z),scale=height/7
 const pt=(u,h,v)=>[x+u*scale,y+h*scale,z+v*scale]
 function limb(A,B,r,t){
  const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],len=Math.hypot(dx,dy,dz)
  const a=Math.atan2(dz,dx),c=Math.cos(a),s=Math.sin(a)
  function vertex(P,r,i){
   const u=r*scale*Math.cos(i*Math.PI/3),v=r*scale*Math.sin(i*Math.PI/3)
   return [P[0]-s*u+c*v*dy/len,P[1]-v*Math.hypot(dx,dz)/len,P[2]+c*u+s*v*dy/len]
  }
  for(let i=0;i<6;i++){
   const p=vertex(A,r,i),q=vertex(A,r,i+1),m=vertex(B,t,i),n=vertex(B,t,i+1)
   const bark=i%3?"#604b39":"#49372e"
   tri(p,q,m,bark,true);tri(q,n,m,bark,true)
  }
 }
 const stem=pt(.11,1.18,.02)
 limb(pt(0,-.16,0),pt(.03,.3,0),.37,.22)
 limb(pt(.03,.3,0),stem,.22,.185)
 for(let i=0;i<7;i++){
  const a=i*2.4,c=Math.cos(a),s=Math.sin(a),span=1.12+i%3*.43
  const fork=pt(c*span*.57,2+i*.18,s*span*.55)
  const tip=pt(c*span,3.45+i*.36,s*span)
  limb(stem,fork,.119,.083);limb(fork,tip,.083,.052)
  for(let k=-1;k<=1;k++){
   const b=a+k*.64,h=4+i*.34+(k===0?.42:0)
   const X=c*span+.68*Math.cos(b),Z=s*span+.68*Math.sin(b)
   const end=pt(X,h,Z)
   limb(tip,end,.045,.016)
   for(let j=0;j<8;j++){
    const d=b+j*2.4,r=.34+.09*(j%4),u=X+r*Math.cos(d),v=Z+r*Math.sin(d)
    const H=h-.5+j*.14,w=evergreen?.46:.68
    const base=pt(u,H-.42,v),peak=pt(u+.15*c,H+(evergreen?1.04:.54),v+.12*s)
    const colors=evergreen?["#284332","#405733","#536a3a"]:["#516335","#778343","#97a051"]
    for(let m=0;m<4;m++){
     const side=n=>pt(u+w*Math.cos(d+n*1.571),H+.09*Math.sin(n*3+d),v+w*Math.sin(d+n*1.571))
     tri(base,side(m),side(m+1),colors[0],true)
     tri(side(m),peak,side(m+1),colors[1+(m+j)%2],true)
    }
   }
  }
 }
}

