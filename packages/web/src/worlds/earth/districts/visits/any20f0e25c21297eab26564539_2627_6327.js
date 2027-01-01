// EFTO-4412. OSM 183687973 and 431330576, Overture z14 2627/6327.
// Esri World Imagery, Dwight/Dana Street View, BSC Fenwick courtyard,
// Town and Gown Club entrance. Heights, rear bays, Fenwick street bays,
// planting depths and roof pitch inferred. Keep surveyed tree instances.
import {installed,replaceDefault} from '../outline.js'

const sites=[
 ['overture-f3a8c41d-0464-4366-8147-67f73a56ba50',183687973,38,0],
 ['overture-d2c65a96-c779-4d30-8851-3deb98cfb69e',431330576,18,1]
]

// Slice at every vertex so the roof follows both sides of the narrow
// connector and never bridges the open courts of the cooperative.
function deck(ring,y,quad,color){
 const zs=[...new Set(ring.map(p=>p[1]))].sort((a,b)=>a-b)
 for(let i=1;i<zs.length;i++){
  const lo=zs[i-1],hi=zs[i],mid=(lo+hi)/2,edges=[]
  ring.forEach(([x,z],k)=>{
   const [X,Z]=ring[(k+1)%ring.length]
   if((z>mid)!==(Z>mid))edges.push(t=>x+(X-x)*(t-z)/(Z-z))
  })
  edges.sort((a,b)=>a(mid)-b(mid))
  for(let j=1;j<edges.length;j+=2){
   const l=edges[j-1],r=edges[j]
   quad([l(lo),y,lo],[l(hi),y,hi],[r(hi),y,hi],[r(lo),y,lo],color)
  }
 }
}

function build(cell,h,way,front){
 const club=way===431330576,ring=h.rim[0],levels=club?2:3
 const top=club?7.1:9.65,height=top+(club?1.85:.33)
 const trim=club?'#29433c':'#513e35',roof=club?'#59534b':'#dad7c9'
 const edges=ring.map(([x,z],i)=>{
  const [X,Z]=ring[(i+1)%ring.length],w=Math.hypot(X-x,Z-z)
  const c=(X-x)/w,s=(Z-z)/w
  return {x,z,w,c,s,yaw:-Math.atan2(s,c),door:i===(club?front:35)}
 })
 // Dwight faces south. The east corner drops one level to a fenced terrace.
 const street=edges[0],cut=street.w*.414,depth=4.3
 const at=(u,v)=>[street.x+street.c*u-street.s*v,street.z+street.s*u+street.c*v]
 const east=edges.at(-1)
 const corner=[east.x+east.c*(east.w-depth),east.z+east.s*(east.w-depth)]
 const upper=club?ring:[corner,at(cut,depth),at(cut,0),...ring.slice(1)]
 if(!club){
  const [x,z]=at(cut,0)
  edges[0]={...street,w:cut,low:true}
  edges.push({...street,x,z,w:street.w-cut,high:true})
  east.w-=depth
  edges.push({...east,x:corner[0],z:corner[1],w:depth,low:true})
 }
 const gap=club?.88:1.03
 function blockedAt(x,z){
  if(!club){
   const u=(x-street.x)*street.c+(z-street.z)*street.s
   const v=(z-street.z)*street.c-(x-street.x)*street.s
   if(Math.abs(v+6.2)<.11&&u>=-1&&u<=street.w+.45)return true
  }
  return edges.some(({x:a,z:b,w,c,s,door})=>{
   const u=(x-a)*c+(z-b)*s,v=(z-b)*c-(x-a)*s,d=Math.abs(u-w/2)
   if(door&&d>gap&&d<gap+.17&&v>=0&&v<1.05)return true
   if(door&&club&&v<0&&v>-2.82&&Math.abs(d-1.37)<.105)return true
   return u>=-.09&&u<=w+.09&&Math.abs(v)<.115&&(!door||d>=gap)
  })
 }
 function draw(b,{box,quad,tri}){
  const base=b.base
  deck(upper,base+top,quad,roof)
  if(!club){
   const P=(u,v,y)=>{const [x,z]=at(u,v);return [x,base+y,z]}
   const bar=(u,v,y,w,d,t,col)=>box(...P(u,v,y),w,t,d,street.yaw,col)
   deck([ring[0],at(cut,0),at(cut,depth),corner],base+6.48,quad,roof)
   bar(cut/2,depth,8.05,cut+.22,.17,3.2,'#815948')
   bar(cut,depth/2,8.05,.17,depth,3.2,'#735140')
   for(const [a,b,y] of [[0,cut,6.5],[cut,street.w,top]]){
    bar((a+b)/2,0,y+1,b-a,.06,.075,'#acaba2')
    for(let i=0;i<=Math.ceil((b-a)/.24);i++)
     bar(a+i*(b-a)/Math.ceil((b-a)/.24),0,y+.52,.033,.04,.99,'#98978b')
   }
   bar(0,depth/2,7.5,.06,depth,.07,'#999990')
   for(let j=0;j<18;j++)bar(0,j*.24,7.02,.035,.035,.99,'#98978b')
   const length=street.w+1.45,n=Math.ceil(length/.21)
   for(let i=0;i<n;i++)bar(-1+(i+.5)*length/n,-6.2,.99,length/n-.005,.105,2.14,i%4?'#a14f41':'#974739')
   bar(length/2-1,-6.2,2.08,length,.15,.075,'#773d36')
   for(const u of [.3,3.7,street.w-1.2]){
    bar(u,-6.62,.24,1.15,.69,.5,'#495331')
    bar(u+.08,-6.59,.57,.77,.55,.32,'#687044')
   }
   bar(cut+.24,-.18,3.21,.092,.11,6.42,'#898983')
  }
  for(const {x,z,w,c,s,yaw,door,low,high} of edges){
   const top=low?6.48:club?7.1:9.65
   const p=(u,v,y)=>[x+c*u-s*v,base+y,z+s*u+c*v]
   const block=(u,v,y,a,d,t,color)=>box(...p(u,v,y),a,t,d,yaw,color)
   const m=w/2,wood=club?'#59372b':high?'#70594d':low?'#96694d':'#754c3d'
   const spans=door?[[0,m-gap],[m+gap,w]]:[[0,w]]
   for(const [a,end] of spans){
    const l=end-a,mid=a+l/2
    block(mid,0,(top-.48)/2,l+.015,.18,top+.48,wood)
    block(mid,-.025,.16,l,.21,.32,'#78695d')
    if(l>1.8)for(let k=1;k<top/.32;k++){
     block(mid,-.095,k*.32,l,.029,.033,k%3?'#51352c':'#624337')
    }
   }
   block(m,0,top-.08,w+.12,.28,.21,trim)
   block(m,-.08,top+.08,w+.14,club?.88:.27,.16,roof)
   if(!club)block(m,0,top+.24,w+.04,.18,.18,'#f0ebdd')
   if(door){
    block(m,0,(top+2.48)/2,gap*2,.18,top-2.48,wood)
    block(m,.52,2.46,gap*2,1.06,.1,trim)
    for(const side of [-1,1]){
     block(m+side*(gap+.07),.52,1.21,.14,1.05,2.5,trim)
     block(m+side*(gap-.12),1.04,1.15,.21,.075,2.3,trim)
     block(m+side*(gap-.12),.99,1.45,.15,.035,1.24,'#75817a')
    }
    block(m,1.03,2.26,gap*2,.12,.32,trim)
    for(const side of [-1,1]){
     block(m+side*1.37,-.87,1.39,.21,.23,2.78,trim)
     if(club){
      for(let j=0;j<4;j++){
       block(m+side*1.37,-1.1-j*.49,.99-j*.085,.052,.53,.06,'#565c57')
      }
      block(m+side*1.37,-2.57,.38,.055,.055,.76,'#565c57')
     }
    }
    block(m,-.6,2.78,3.52,1.54,.22,trim)
    block(m,-.67,2.94,3.69,1.67,.11,roof)
    const depth=club?4.45:3.1
    block(m,-depth/2,.012,2.61,depth,.045,club?'#a7644b':'#afa59a')
    for(let j=0;j<3;j++)block(m,-1.22-j*.36,.048-j*.011,2.61,.34,.062,'#ac7159')
    for(const side of [-1,1]){
     const count=club?8:6
     for(let j=0;j<count;j++){
      const u=m+side*(1.75+j*.55),v=-depth+.45
      block(u,v,.23,.56,.71,.56,'#435527')
      block(u,v,.54,.54,.66,.24+.045*Math.sin(j*3),j%2?'#607534':'#586f2d')
     }
    }
   }
   if(low||high){
    const u=high?w*.28:w*.37,y=high?8.39:4.96,width=high?2.42:1.46
    block(u,-.135,y,width+.13,.125,1.09,'#493c36')
    block(u,-.21,y,width,.042,.96,high?'#697680':'#b2a797')
    block(u,-.24,y,.052,.04,.96,trim)
    block(u,-.19,y-.56,width+.22,.31,.073,'#988371')
    if(high)block(u,-.2,5.5,width,.18,.1,'#927a65')
    continue
   }
   const n=Math.floor(w/(club?2.55:2.8))
   for(let k=0;k<n;k++){
    const u=(k+.5)*w/n,ww=Math.min(w/n-.57,club?1.53:2.04)
    for(let floor=0;floor<levels;floor++){
     if(door&&((!floor&&Math.abs(u-m)<gap+ww/2+.12)||club&&floor))continue
     const y=1.74+floor*(club?3.42:3.1),wh=club?1.84:1.21
     block(u,-.126,y,ww+.16,.116,wh+.18,trim)
     block(u,-.195,y,ww,.038,wh,k%3?'#495859':'#66726e')
     for(let j=1;j<3;j++)block(u+ww*(j/3-.5),-.226,y,.05,.052,wh,trim)
     block(u,-.224,y+wh*.23,ww,.05,.05,trim)
     block(u,-.19,y-wh/2-.08,ww+.25,.31,.085,club?trim:'#b2997d')
    }
   }
   if(club&&door){
    // Receding shingled front bay beneath the broad main roof.
    block(m,-.23,5.93,w+.91,1.16,.15,roof)
    const point=(u,v,t)=>p(u,v,top+t)
    const A=point(-7,-.65,.16),B=point(6.5,-.65,.16)
    const C=point(6.5,21,.16),D=point(-7,21,.16)
    const E=point(-.25,4,1.85),F=point(-.25,16.35,1.85)
    tri(A,E,B,roof);quad(B,E,F,C,roof);tri(C,F,D,roof);quad(D,F,E,A,roof)
   }
   if(!club&&w>12){
    for(let k=0;k<4;k++)block(m+(k-1.5)*1.28,1.6,top+.15,1.22,1.88,.085,'#59666a')
   }
  }
 }
 const shell=replaceDefault(cell,h,{id:'dwight/'+way,height,draw,blockedAt})
 Object.assign(shell,{levels,pitched:club,shape:club?'hipped':'flat',roofHeight:height-top})
}

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [id,way,count,front] of sites){
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.id===id)matches.push([cell,h])
  if(matches.length!==1)continue
  const [cell,h]=matches[0]
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
     h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
     h.entryId||h.entry||h.plan||h.doors?.length||h.claimed||h.reserved||h.owner||h.reconstruction||
     h.arrivalDoor||h.fittings?.length||h.anchor||h.mappedEntry||
     (h.detailTier!=null&&h.detailTier!==4)||(h.coverageTier!=null&&h.coverageTier!==4)||
     h.rim?.length!==1||h.rim[0].length!==count)continue
  const [x,z]=h.rim[0][front],[X,Z]=h.rim[0][front+1]
  if(x-X<3.9||Math.abs(Z-z)>2.6)continue
  build(cell,h,way,front)
 }
}
