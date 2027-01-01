// OSM contributors, 43046072/73. Esri aerial, SF YIMBY existing facade,
// Yelp Berkeley Auto Repair sign. Heights, rear walls, garage openings,
// canopy sizes and entry recess depths inferred. Coordinates in 1e-7 degrees.
import {installed,replaceDefault} from '../outline.js'
const plans=[
 [[8914,8132],[9229,5632],[8164,5416],[8181,5283],[7626,5171],[7610,5296],[6508,5072],[6200,7597]],
 [[5064,4856],[4687,8530],[5260,8652],[5159,9410],[5958,9565],[6200,7597],[6508,5072],[6155,5333],[5497,5262],[5337,4916]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 plans.forEach((plan,g)=>{
  const pts=plan.map(([a,b])=>frame.position(37.862+a/1e7,-122.267-b/1e7))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(!r)continue
   const p=pts.map(([x,z])=>r.find(([u,v])=>Math.hypot(x-u,z-v)<.95))
   // The vector tile merges the two straight segments of the shared wall.
   // Keep the split in the working plan so exterior bay indices stay stable.
   if(g&&r.length===9&&!p[5]&&p[4]&&p[6]){
    const [a,b]=p[4],[u,v]=p[6],k=r.indexOf(p[4])
    if(r[(k+1)%9]===p[6]||r[(k+8)%9]===p[6]){
     const t=(pts[5][0]-a)/(u-a)
     if(t>0&&t<1)p[5]=[a+t*(u-a),b+t*(v-b)]
    }
   }
   if(p.every(Boolean))hits.push({cell,h,p})
  }
  if(hits.length!==1)return
  const [{cell,h,p}]=hits
  if(installed(h)||h.rim.length!==1||h.front?.entrance!=null||h.doors?.length||h.physicsDoors?.length||
    (h.detailTier??4)!==4||(h.coverageTier??4)!==4||
    'hidden lift tiered part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId entry claimed reserved reconstruction arrivalDoor'.split(' ').some(k=>h[k]))return
  if(new Set(p).size!==p.length)return
  const height=g?5.7:8.45
  const edges=p.map(([x,z],n)=>{
   const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),c=(u-x)/L,s=(v-z)/L
   const gap=g?n===7?3.9:n===9?1.45:0:n===3?2.35:0
   return {x,z,L,c,s,gap,n}
  })
  function blockedAt(X,Z){
   return edges.some(({x,z,c,s,L,gap})=>{
    const t=(X-x)*c+(Z-z)*s,d=(X-x)*s-(Z-z)*c,a=Math.abs(t-L/2)
    return t>-.1&&t<L+.1&&((Math.abs(d)<.17&&(!gap||a>gap/2))||
     gap&&d<0&&d>-.85&&Math.abs(a-gap/2)<.1)
   })
  }
  function draw(b,{box,tri,ground}){
   const base=b.base??ground(b.x,b.z),H=(b.eave??base+height)-base
   const plaster=g?'#dbd6c9':'#e2b891',terra='#c77f5c',glass='#293847',steel='#484347'
   // Triangulate the stepped roofs and floors with the same boundary as the walls.
   const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
   const ring=p.slice()
   while(ring.length>=3){
    const N=ring.length
    const k=ring.findIndex((q,k)=>{
     const a=ring[(k+N-1)%N],c=ring[(k+1)%N]
     return cross(a,q,c)>0&&!ring.some(v=>v!==a&&v!==q&&v!==c&&cross(a,q,v)>=0&&cross(q,c,v)>=0&&cross(c,a,v)>=0)
    })
    if(k<0)break
    for(const y of [0,H]){
     const v=m=>[ring[m][0],base+y,ring[m][1]]
     tri(v((k+N-1)%N),v((k+1)%N),v(k),y?g?'#514e49':'#eeeae0':'#a49d90')
    }
    ring.splice(k,1)
   }
   for(const {x,z,c,s,L,n,gap} of edges){
    const M=L/2,yaw=-Math.atan2(s,c)
    const put=(t,y,d,w,a,r,col)=>box(x+c*t+s*d,base+y,z+s*t-c*d,w,a,r,yaw,col)
    const band=(y,a,col,d=0,r=.23)=>put(M,y,d,L+.03,a,r,col)
    const wall=!g&&n>=2&&n<=4?terra:plaster
    band(H+.14,.32,wall)
    band(H+.33,.08,steel,0,.32)
    if(gap){
     const top=g&&n===7?3.95:2.95
     band((H+top)/2,H-top,wall)
     for(const side of [-1,1]){
      put(M+side*(L+gap)/4,(top-.6)/2,0,(L-gap)/2,top+.6,.24,wall)
      put(M+side*gap/2,top/2,-.41,.13,top,.86,steel)
     }
     put(M,top,-.4,gap,.13,.9,steel)
    }else band((H-.65)/2,H+.65,wall)
    if(!g&&(n===1||n===5)){
     const count=4
     for(let k=0;k<count;k++){
      const t=(k+.5)*L/count
      put(t,5.81,.14,1.84,1.9,.09,glass)
      put(t,5.79,.2,1.85,.055,.05,steel)
      put(t,1.65,.14,L/count-.16,2.92,.08,glass)
      put(t,1.65,.21,.066,2.93,.08,steel)
     }
     band(3.47,.45,'#a85b43',.51,1.16)
     band(3.76,.14,'#b87052',.32,.8)
    }
    if(!g&&n===3){
     const v=(t,y,d)=>[x+c*t+s*d,base+y,z+s*t-c*d]
     tri(v(0,H,.12),v(M,H+1.65,.12),v(L,H,.12),terra)
     for(let k=0;k<32;k++){
      const pt=a=>v(M+1.62*Math.cos(a),5.85+1.62*Math.sin(a),.16)
      tri(v(M,5.85,.16),pt(k*Math.PI/16),pt((k+1)*Math.PI/16),glass)
     }
     for(const dy of [-.96,0,.96])put(M,5.85+dy,.21,dy?2.63:3.25,.095,.07,'#aa4239')
     put(M,5.85,.21,.1,3.25,.07,'#aa4239')
     put(M,H+.04,-10,1.65,.08,16,'#b5a894')
    }
    if(g&&n===7){
     put(M,4.89,.15,6.7,1.17,.11,'#292932')
     for(const y of [4.18,5.58])band(y,.11,'#b5aea4',.15,.12)
     for(const d of [-9,-24])for(const t of [M-4,M,M+4])put(t,H+.12,d,1.59,.23,2.25,'#cbcfd0')
    }
    if(!g&&(n===0||n===1||n===5||n===7)){
     const trees=n===0?[2,7,13,19]:n===7?[3,8]:n===1?[1.5,10]:[4,10]
     for(const t of trees){
      const d=n===7?2.6:1.55,h=n===7?7.1:4.45
      const y=ground(x+c*t+s*d,z+s*t-c*d)-base
      put(t,y+h*.39,d,.22,h*.82,.22,'#70533a')
      for(let k=0;k<18;k++){
       const a=k*2.4,r=h*(.12+.16*Math.sin(k*.78)**2)
       put(t+r*Math.sin(a),y+h+.9*Math.sin(k*1.25),d+r*Math.cos(a),1.2,1.27,1.1,['#51723d','#688744','#879949'][k%3])
      }
     }
     if(n===0)for(let t=.5;t<L;t+=.7)put(t,.45,1,.78,.9,1.35,'#587737')
     if(n===1)for(let k=0;k<24;k++){
      const a=k*Math.PI/12,t=2+2.1*Math.sin(a),d=8+2.4*Math.cos(a)
      put(t,.17,d,.62,.34,.56,'#d4c792')
      put((t+2)/2,.42,(d+8)/2,.79,.75,.78,k%3?'#78884c':'#968553')
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'shattuck-'+(43046072+g),height,draw,blockedAt})
 })
}
