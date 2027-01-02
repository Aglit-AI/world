// OSM contributors: Le Roy Avenue. Overture tile 14/2627/6326 rings and heights.
// June 2022 Street View and aerial. Screened bays, rear finishes, stair runs,
// pitches and tree species inferred. No interior, address signs or business claims.
import {installed,replaceDefault} from '../outline.js'
const homes=[
 [827135701,4.565,3,.46,4.3,'#777570','#916653',[[3316,2498],[3294,2499],[3294,2505],[3275,2506],[3274,2486],[3315,2483]]],
 [827135702,5.984,3,.27,7,'#646268','#47454a',[[3305,2528],[3298,2528],[3299,2537],[3283,2538],[3281,2512],[3303,2510]]],
 [827135703,5.421,5,.73,7.5,'#eadfcb','#a45139',[[3312,2559],[3304,2559],[3304,2561],[3296,2562],[3297,2568],[3285,2568],[3283,2545],[3311,2543]]],
 [827135704,5.455,9,.23,9,'#ded5bd','#974736',[[3297,2578],[3317,2577],[3318,2583],[3326,2583],[3327,2592],[3321,2593],[3321,2598],[3304,2599],[3304,2597],[3288,2598],[3287,2587],[3297,2586]]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 for(const [way,height,front,fraction,run,wall,tile,points] of homes){
  const wanted=points.map(([x,z])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+z/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==points.length)continue
   const ring=wanted.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(x-u,z-v)<.32))
   if(ring.every(Boolean)&&new Set(ring).size===points.length)matches.push({cell,h,ring})
  }
  if(matches.length!==1)continue
  const [{cell,h,ring}]=matches
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
   h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
   h.entryId||h.entry||h.arrivalDoor||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||
   h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  const n=way-827135701
  const edges=ring.map(([x,z],k)=>{
   const [u,v]=ring[(k+1)%ring.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
   return {L,yaw:Math.atan2(-b,a),at:(s,d)=>[x+a*s+b*d,z+b*s-a*d],local:(u,v)=>[(u-x)*a+(v-z)*b,(u-x)*b-(v-z)*a]}
  })
  const face=edges[front],door=fraction*face.L,garage=n===0?face.L-1.98:n===2?2:null
  function blockedAt(x,z){
   return edges.some(({local,L},k)=>{
    const [s,d]=local(x,z)
    if(k===front){
     if(garage!==null&&Math.abs(s-garage)<1.86&&d>run-2.7&&d<run)return true
     if(d>0&&d<run&&Math.abs(Math.abs(s-door)-.85)<.09)return true
     if(Math.abs(s-door)<.69)return false
    }
    return s>-.1&&s<L+.1&&Math.abs(d)<.16
   })
  }
  function draw(B,{box,tri,ground,T,glassSheet}){
   const base=B.base,top=B.eave-[.66,1.28,1.15,1.32][n],trim=n<2?'#e0d8cb':'#67483a'
   const axis=ring.map(p=>face.local(...p)[0]),lo=Math.min(...axis),hi=Math.max(...axis),mid=(lo+hi)/2
   const roofY=s=>top+(B.eave-top)*(1-Math.abs(s-mid)/(mid-lo))
   // Split each roof triangle at the ridge, retaining the actual reentrant corners.
   const lift=([x,z])=>[x,roofY(face.local(x,z)[0]),z]
   const mesh=T.ShapeUtils.triangulateShape(ring.map(([x,z])=>new T.Vector2(x,z)),[])
   for(const ids of mesh){
    const level=y=>ids.map(i=>[ring[i][0],y,ring[i][1]])
    tri(...level(base),'#967f69',true)
    tri(...level(top-.04),'#ded4c3',true)
   }
   for(const ids of mesh)for(const side of [-1,1]){
    const poly=[]
    ids.forEach((id,k)=>{
     const p=ring[id],q=ring[ids[(k+1)%3]],a=side*(axis[id]-mid),b=side*(axis[ids[(k+1)%3]]-mid)
     if(a>=0)poly.push(p)
     if(a*b<0)poly.push(p.map((x,m)=>x+(q[m]-x)*a/(a-b)))
    })
    for(let k=2;k<poly.length;k++)tri(lift(poly[0]),lift(poly[k-1]),lift(poly[k]),tile,true)
   }
   edges.forEach(({at,L,yaw},k)=>{
    const soil=(s,d)=>ground(...at(s,d)),floor=Math.min(base,soil(0,0),soil(L,0))-.22
    function put(s,d,y,w,h,t,color){
     if(w<=0||h<=0)return
     const [x,z]=at(s,d)
     box(x,y+h/2,z,w,h,t,yaw,color)
    }
    const a=axis[k],b=axis[(k+1)%axis.length],cuts=[0,L]
    if((a-mid)*(b-mid)<0)cuts.splice(1,0,L*(mid-a)/(b-a))
    for(let m=1;m<cuts.length;m++){
     const p=at(cuts[m-1],0),q=at(cuts[m],0),u=[p[0],top,p[1]],v=[q[0],top,q[1]]
     tri(u,v,lift(q),wall,true);tri(u,lift(q),lift(p),wall,true)
    }
    const street=k===front
    const spans=street?[[0,door-.72],[door+.72,L]]:[[0,L]]
    for(const [l,r] of spans){
     const sill=base+1.09,head=Math.min(base+2.38,top-.28)
     function panel(left,right,bottom,high){
      const center=(left+right)/2
      put(center,-.1,bottom,right-left,high-bottom,.2,wall)
      if(n<2)for(let y=base+.23;y+.024<high;y+=.21)
       if(y>=bottom)put(center,.014,y,right-left,.024,.03,'#514e4b')
     }
     put((l+r)/2,.01,floor,r-l,base-floor+.15,.12,'#908578')
     const count=head>sill+.5?Math.floor((r-l)/2.35):0
     let cursor=l
     for(let m=0;m<count;m++){
      const s=l+(m+.5)*(r-l)/count,w=Math.min(1.66,(r-l)/count-.72)
      const left=s-w/2,right=s+w/2
      if(street&&((!n&&Math.abs(s-door-.95)<w/2+.45)||
       (garage!==null&&Math.abs(s-garage)<w/2+1.86&&soil(garage,run)+2.53>sill)))continue
      panel(cursor,left,floor,top)
      panel(left,right,floor,sill)
      panel(left,right,head,top)
      cursor=right
      const corner=u=>{const [x,z]=at(u,-.09);return [x,sill,z]}
      glassSheet(corner(left),corner(right),head-sill)
      for(const sign of [-1,1])put(s+sign*(w/2+.04),-.02,sill-.08,.08,head-sill+.16,.18,trim)
      put(s,-.02,head,w,.08,.18,trim)
      put(s,.02,sill-.09,w+.32,.09,.32,trim)
      put(s,-.045,sill,.046,head-sill,.07,trim)
      put(s,-.045,sill+(head-sill)*.73,w,.046,.07,trim)
     }
     panel(cursor,r,floor,top)
    }
    put(L/2,0,top-.1,L+.13,.16,.43,tile)
    if(!street)return
    put(door,0,base+2.42,1.46,top-base-2.42,.26,wall)
    put(door,-.46,base-.12,1.5,.12,1.12,'#a69b88')
    put(door,.22,base+2.43,2.12,.15,1.23,tile)
    for(const sign of [-1,1]){
     put(door+sign*.73,-.4,base,.13,2.43,.98,trim)
     put(door+sign*.56,-.91,base,.23,2.26,.1,'#583f32')
    }
    const steps=Math.ceil(run/.34)
    for(let m=0;m<steps;m++){
     const d=(m+.5)*run/steps,y=soil(door,d),level=base+(soil(door,run)-base)*m/steps
     const bottom=Math.min(y-.16,level-.13)
     put(door,d,bottom,1.67,level-bottom,run/steps+.015,n===1?'#965d4a':'#b1a593')
     for(const sign of [-1,1]){
      const s=door+sign*.85
      if(m%3===0)put(s,d,level,.053,.9,.055,'#443e39')
      if(m===0){
       const rail=(dist,offset,y)=>{
        const [x,z]=at(s+offset,dist)
        return [x,y+.89,z]
       }
       const end=soil(door,run)
       const a=rail(0,-.04,base),b=rail(0,.04,base),c=rail(run,.04,end),e=rail(run,-.04,end)
       for(const [u,v] of [[a,b],[b,c],[c,e],[e,a]]){
        const down=p=>[p[0],p[1]-.075,p[2]]
        tri(u,v,down(v),'#443e39',true);tri(u,down(v),down(u),'#443e39',true)
       }
       tri(a,b,c,'#443e39',true);tri(a,c,e,'#443e39',true)
      }
     }
    }
    if(garage!==null){
     const y=soil(garage,run)
     const finish=n?'#d9cbb4':'#8d8378',paint=n?'#60443b':'#343138'
     for(const sign of [-1,1])put(garage+sign*1.68,run-1.35,y-.2,.36,2.73,2.7,finish)
     put(garage,run-1.35,y+2.15,3,.38,2.7,finish)
     put(garage,run-1.35,y-.2,3,.2,2.7,finish)
     put(garage,run-2.64,y,3,2.15,.12,finish)
     put(garage,run,y,3,n?2.15:1.75,.12,paint)
     for(let m=1;m<(n?6:5);m++)put(garage,run+.07,y+m*.35,3,.026,.04,'#342e2c')
     if(!n){
      put(garage,run,y+2.02,3,.13,.12,paint)
      for(const sign of [-1,1])put(garage+sign*1.4025,run,y+1.75,.195,.27,.12,paint)
      const point=s=>{const [x,z]=at(garage+s,run-.02);return [x,y+1.75,z]}
      glassSheet(point(-1.305),point(1.305),.27)
     }
    }
    if(!n)put(door+.95,-.32,base,.84,B.eave-base+.75,.89,'#8c5947')
    if(n===3)for(let m=0;m<15;m++)put(-.55,m*.25,soil(-.55,m*.25)-.12,.15,1.41,.21,'#665044')
    // Faceted foliage in staggered tiers around a terrain-anchored stem.
    function crown(s,d,y,r,h,color){
     const point=(j,t)=>{const a=j*Math.PI/4,[x,z]=at(s+r*Math.cos(a)*(1-.46*t),d+r*Math.sin(a)*(1-.46*t));return [x,y+h*(.36+.4*t+.055*Math.sin(j*3)),z]}
     const [x,z]=at(s,d)
     for(let j=0;j<8;j++){
      const a=point(j,0),b=point(j+1,0),c=point(j,1),e=point(j+1,1)
      tri([x,y,z],a,b,color,true);tri(a,b,c,color,true);tri(c,b,e,color,true);tri(c,e,[x,y+h,z],color,true)
     }
    }
    for(let m=0;m<Math.floor(L/.65);m++){
     const s=.33+m*.65,d=run-.57
     if(Math.abs(s-door)<1.4||garage!==null&&Math.abs(s-garage)<2.15)continue
     const y=soil(s,d)
     put(s,d,y-.15,.66,.33,.9,'#745e48')
     crown(s,d,y+.08,.55,(n===1?1.87:.74)+.23*Math.cos(m),m%3?'#466339':'#758246')
    }
    for(const s of [n===0?1.1:L-1.2,...(n===1?[1.2,4.85]:[])]){
     const d=run*.43,y=soil(s,d),size=n===1?2.05:1.67
     put(s,d,y-.24,.29,3.5,.28,'#66503d')
     const red=n===1&&s===4.85
     for(let m=0;m<9;m++){
      const angle=m*2.4,spread=size*(.64-.043*m),radius=size*(.8-.035*m)
      const h=y+1.3+.43*m
      crown(s+spread*Math.cos(angle),d+spread*Math.sin(angle),h,radius,2.64-.06*m,
       red?['#663a33','#88443d','#9c5541'][m%3]:['#304932','#49633c','#516e40'][m%3])
     }
     crown(s-.12,d,y+4.76,size*.65,1.96,red?'#994c38':'#607c46')
    }
    for(let m=0;m<26;m++){
     const s=.45+(m*.619%1)*(L-.9),d=1+(m*.377%1)*(run-2)
     if(Math.abs(s-door)<1.5||garage!==null&&Math.abs(s-garage)<2)continue
     const y=soil(s,d)
     crown(s,d,y-.06,.48+.23*Math.cos(m),.51+.19*Math.sin(m),['#748342','#687440','#929450','#596e42'][m%4])
    }
    if(n===3){
     // The north garden continues past the recessed return.
     for(let m=0;m<12;m++){
      const s=L+.5+m%4,d=1+Math.floor(m/4)*2
      crown(s,d,soil(s,d)-.09,.75,.77+.31*Math.sin(m),'#738147')
     }
    }
   })
  }
  replaceDefault(cell,h,{id:'leRoy'+way,height,draw,blockedAt})
 }
}
