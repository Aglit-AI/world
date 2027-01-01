// Arch St 1532–34 and 1530. OSM ways, Google aerial and March 2025 Street View.
// Side entries, concealed elevations, heights and planting depths inferred.
// Matching guards and tree construction adapted from the neighboring Spruce visit.
import {installed,replaceDefault} from '../outline.js'
const sites=[
 [826280119,[[2425,2989],[2430,3020],[2374,3029],[2369,2998]]],
 [826280268,[[2370,2965],[2373,2964],[2371,2955],[2417,2948],[2420,2972],[2400,2975],[2399,2969],[2395,2970],[2396,2976],[2375,2979],[2374,2973],[2371,2973]]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 sites.forEach(([id,ring],green)=>{
  const target=ring.map(([x,z])=>[(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span])
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length!==1||r.length!==ring.length)continue
   const p=target.map(([x,z])=>r.find(([u,v])=>Math.hypot(x-u,z-v)<.85))
   if(!p.includes(undefined)&&new Set(p).size===r.length)hits.push({cell,h,p})
  }
  if(hits.length!==1)return
  const [{cell,h,p}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
     h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
     h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||
     h.residence||h.front?.entrance!=null||h.heritage||h.reconstruction||
     (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const edges=p.map(([x,z],n)=>{
   const [u,v]=p[(n+1)%p.length],w=Math.hypot(u-x,v-z),a=(u-x)/w,b=(v-z)/w
   return {w,yaw:Math.atan2(-b,a),at:(s,d)=>[x+s*a-d*b,z+s*b+d*a],
    local:(u,v)=>[(u-x)*a+(v-z)*b,(v-z)*a-(u-x)*b]}
  })

  const front=green?3:0,F=edges[front],W=F.w,H=green?6.65:7.8
  // Street runs north to south. Positive normal of the edge helper points inside.
  const L=edges[front+1].w,entry=green?4:3,door=green?3:5
  const trees=green?[W*.84]:[W*.12,W*.81],reach=green?5.3:4.6
  function blockedAt(x,z){
   const [u,v]=F.local(x,z)
   if(trees.some(t=>Math.hypot(t-u,v+reach)<.22))return true
   if(green&&Math.abs(u-W*.66)<.79&&v>-.47&&v<0)return true
   return edges.some((e,n)=>{
    const [a,b]=e.local(x,z)
    return a>-.08&&a<e.w+.08&&Math.abs(b)<.15&&(n!==entry||Math.abs(a-door)>.79)
   })
  }
  function draw(build,{box,tri,ground}){
   const Y=build.base,wall=green?'#d6ccb4':'#f1eadb',trim=green?'#364b42':'#fff9e9'
   function slab(e,s,y,d,w,h,l,c){
    const [x,z]=e.at(s,-d)
    box(x,Y+y,z,w,h,l,e.yaw,c)
   }
   const block=(...args)=>slab(F,...args)
   const point=(s,y,d)=>{const [x,z]=F.at(s,-d);return [x,Y+y,z]}
   const grade=(s,d)=>ground(...F.at(s,-d))-Y
   edges.forEach((e,n)=>{
    const w=e.w,base=Math.min(-.25,...[0,w].map(t=>ground(...e.at(t,0))-Y-.22))
    const panel=(a,b,l,h)=>slab(e,(a+b)/2,(l+h)/2,0,b-a,h-l,.2,wall)
    if(n===entry){
     panel(0,door-.84,base,H);panel(door+.84,w,base,H);panel(door-.84,door+.84,2.5,H)
     for(const k of [-1,1])slab(e,door+k*.84,1.25,-.27,.1,2.5,.65,trim)
     slab(e,door,2.52,-.26,1.82,.14,.7,trim)
     slab(e,door,2.69,.44,2.2,.13,1.1,'#776656')
    }else panel(0,w,base,H)
    slab(e,w/2,H-.08,0,w+.12,.18,.37,trim)
    if(w<3)return
    const street=n===front,count=Math.max(1,Math.floor(w/3.55))
    const bays=street?(green?[.2,.32,.52,.86]:[.135,.397,.603,.865]):Array.from({length:count},(_,k)=>(k+.5)/count)
    for(const [k,f] of bays.entries()){
     const t=f*w,wide=street&&!green&&(k===0||k===3),width=wide?2.84:green?.91:1.68
     for(let floor=0;floor<2;floor++){
      if(!floor&&n===entry&&Math.abs(t-door)<2)continue
      const y=(green?1.85:2.59)+floor*(green?3.21:3.12)
      const pane=(x,h,a,b,d,c)=>slab(e,x,h,d,a,b,.055,c)
      pane(t,y,width+.14,1.56,.12,trim)
      pane(t,y,width,1.42,.154,floor?'#617374':'#465c54')
      for(const m of wide?[-.245,.245]:[0])pane(t+m*width,y,.046,1.43,.19,trim)
      if(green)for(const dy of [0,.39])pane(t,y+dy,width,.043,.19,trim)
      slab(e,t,y-.79,.14,width+.24,.09,.26,trim)
     }
     if(street&&!green)slab(e,t,.56,.11,.29,.37,.06,'#776e65')
    }
   })
   if(green){
    const a=point(-.45,H,.45),b=point(W+.45,H,.45),c=point(W+.45,H,-L-.45),d=point(-.45,H,-L-.45)
    const r=point(W/2,H+2,-W/2),q=point(W/2,H+2,-L+W/2)
    for(const [u,v,t,color] of [[a,b,r,'#666460'],[b,c,q,'#514e4b'],[b,q,r,'#514e4b'],[c,d,q,'#615e59'],[d,a,r,'#706b66'],[d,r,q,'#706b66']])tri(u,v,t,color,true)
    block(W*.66,4,.17,1.48,8,.58,'#994e38')
    for(let k=0;k<65;k++)block(W*.66,.12*k+.1,.466,1.49,.013,.018,'#bf8a6d')
    block(W*.66,8,.17,1.62,.16,.72,'#855141')
   }else{
    block(W/2,H-.39,-L/2,W,.18,L,'#d1ceca')
    block(W*.71,H-.25,-L*.72,4.5,.14,9,'#874e3c')
    block(W*.55,H+.76,-L*.39,3.1,2.15,3.6,wall)
    block(W*.55,H+1.88,-L*.39,3.35,.15,3.8,'#d1cdc0')
    for(let k=0;k<7;k++)block(W*.52,H+.04,-L*.48-k*.42,2.1,.16,.17,'#5a5246')
    for(let k=0;k<42;k++)block(W*.29+k*W*.01,H+.09,.08,W*.011,.18,.68,k%3?'#b35e41':'#9b4e38')
    block(W/2,H-.17,.16,W*.45,.13,.46,wall)
   }
   function spray(s,y,d,r,seed){
    for(let k=0;k<13;k++){
     const a=k*2.4+seed,u=r*Math.cos(a),v=r*Math.sin(a),h=y+r*(k/13-.38)
     const tip=point(s+u,h,d+v),base=point(s,y-.42*r,d)
     const c=['#495e33','#758343','#606e37','#93964d'][(seed+k)%4]
     for(const side of [-1,1])tri(base,point(s+u*.45+v*.47*side,h+r*.44,d+v*.45-u*.47*side),tip,c)
    }
   }
   
   for(let u=.1;u<W-.45;u+=.45){
    for(let d=.15;d<3;d+=.48){
     const patch=(x,z)=>point(x,grade(x,z)+.034,z)
     const a=patch(u,d),b=patch(u+.45,d),c=patch(u+.45,d+.48),q=patch(u,d+.48)
     const color=green&&u<W*.81?'#66543f':'#708143'
     tri(a,b,c,color,true);tri(a,c,q,color,true)
    }
    if(green&&u<W*.78||!green&&Math.abs(u-W*.46)<.8){
     const d=green?1.4+.54*Math.sin(u*7):.74
     const height=green?1.2+Math.sin(u*.71):2.6
     for(let j=0;j<height;j+=.45)spray(u,grade(u,d)+j+.35,d,.78,Math.floor(u*9)+Math.floor(j*4))
    }
   }
   for(const tree of trees){
   const g=grade(tree,reach),P=(x,y,z)=>point(tree+x,g+y,reach+z)
   function limb(a,b,r,t){
    const ring=(p,k,w)=>[p[0]+w*Math.cos(k*Math.PI/3),p[1],p[2]+w*Math.sin(k*Math.PI/3)]
    for(let k=0;k<6;k++){
     const u=ring(a,k,r),v=ring(a,k+1,r),w=ring(b,k+1,t),q=ring(b,k,t)
     tri(u,v,w,'#62523f');tri(u,w,q,'#62523f')
    }
   }
   const R=green?.12:.16
   limb(P(0,-.19,0),P(0,.48,0),R*1.8,R)
   limb(P(0,.48,0),P(.12,3.7,0),R,R*.47)
   for(let k=0;k<9;k++){
    const u=Math.cos(k*2.4),v=Math.sin(k*2.4),y=2+k*.2
    const mid=P(u*.85,y+1,v*.7),end=P(u*1.57,y+2.25,v*1.26)
    limb(P(.08,y,0),mid,R*.55,.053);limb(mid,end,.053,.021)
    for(let m=0;m<4;m++){
     const x=u*1.95+v*(m-1.5)*.43,z=v*1.45-u*(m-1.5)*.43,h=y+2.63+.31*m
     limb(end,P(x,h,z),.022,.006)
     if(m%2===0)spray(tree+x,g+h,reach+z,0.42+.09*(k%4),m+k)
    }
   }
  }

  }
  replaceDefault(cell,h,{id:'arch-west-'+id,height:H,draw,blockedAt})
 })
}
