// OSM footprints. Google aerial, Fulton Oct 2025 and Bancroft Feb 2016.
// Heights, rear finishes, doorway depths and curb planting positions inferred.
import {installed,replaceDefault} from "../outline.js"

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [id,lat,lon,A,W,D,H] of [
  [43155322,37.8674373,-122.266462,.159,37.4,51.4,14.6],
  [43160730,37.8676771,-122.2665145,.138,9.1,18.1,4.6],
  [43160731,37.8677046,-122.2663103,.159,19.47,26.2,5.35]
 ]){
  const [X,Z]=frame.position(lat,lon),c=Math.cos(A),s=Math.sin(A)
  const local=([x,z])=>[(x-X)*c-(z-Z)*s,(z-Z)*c+(x-X)*s]
  const world=(x,z)=>[X+c*x+s*z,Z+c*z-s*x]
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue
   const p=h.rim[0].map(local),x=p.map(v=>v[0]),z=p.map(v=>v[1])
   if(Math.max(Math.abs(Math.min(...x)),Math.abs(Math.min(...z)),
     Math.abs(Math.max(...x)-W),Math.abs(Math.max(...z)-D))<1.25)hits.push({cell,h})
  }
  if(hits.length!==1)continue
  const {cell,h}=hits[0]
  if(installed(h)||h.doors?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   "part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId entry hidden lift tiered reconstruction plan owner claimed reserved protected campusArt".split(" ").some(k=>h[k]))continue
  const tall=id===43155322,small=id===43160730
  // Rectangular runs follow the stepped court and the rear service wing.
  const strips=tall?[[0,22,0],[22,24.5,9.1],[24.5,32,20.6],[32,36,17],[36,D,10]]:
    small?[[0,D,0]]:[[0,14.6,0],[14.6,D,5.8]]
  const faces=[[0,0,0,W],[W,0,1,D],[W,D,2,W-strips.at(-1)[2]]]
  for(let k=0;k<strips.length;k++){
   const [a,b,x]=strips[k],next=strips[k+1]?.[2]??x
   faces.push([x,b,3,b-a])
   if(next!==x)faces.push([x,b,next>x?0:2,Math.abs(next-x)])
  }
  const front=tall?1:0,N=tall?8:small?2:4,L=faces[front][3],pitch=L/N
  const entry=pitch*(tall?2.5:small?1.5:2.5),r=1.04
  function blockedAt(a,b){
   const [x,z]=local([a,b]),u=tall?z:x,v=tall?W-x:z
   if(v>=0&&v<1&&Math.abs(u-entry)<r)return false
   if(!small&&!tall&&x<0&&x> -8.6&&z>=0&&z<.55)return x< -7.5
   return x<=W&&strips.some(([lo,hi,left])=>z>=lo&&z<=hi&&x>=left)
  }
  replaceDefault(cell,h,{id:"bancroft-fulton/"+id,height:H,blockedAt,draw}).pitched=false
  if(tall&&Array.isArray(cell.trees))for(const z of [5,16,27,38,47]){
   const [x,y]=world(W+4.1,z)
   if(![...data.cells.values()].some(o=>o.trees?.some(t=>Math.hypot(t[0]-x,t[1]-y)<5)))
    cell.trees.push([x,y,"street",{kind:"tree_round_b",height:z===27?7:8.6}])
  }
  function draw(b,{box,ground,signs}){
   const Y=b.base??ground(X,Z),ink="#222a33",glass="#51646a",blue="#404856",stone="#b5a693"
   const wall=tall?"#e1ded4":small?"#dbc9ae":"#a99b89"
   function block(x,z,y,w,d,height,color){
    const [a,f]=world(x,z)
    box(a,Y+y,f,w,height,d,A,color)
   }
   for(const [lo,hi,left] of strips){
    block((W+left)/2,(lo+hi)/2,H-.16,W-left,hi-lo,.32,tall?"#68656a":"#d5d1c5")
    block((W+left)/2,(lo+hi)/2,-.11,W-left,hi-lo,.19,stone)
   }
   block(W*.68,7,H+.49,W*.26,4,.98,"#aeafb0")
   for(const [index,[x,z,q,len]] of faces.entries()){
    const a=q*Math.PI/2,C=Math.cos(a),S=Math.sin(a)
    const pos=(u,v)=>world(x+C*u-S*v,z+S*u+C*v)
    function B(u,v,y,w,d,t,color){
     const [xx,zz]=pos(u,v)
     box(xx,Y+y,zz,w,t,d,A-a,color)
    }
    const main=index===front,n=main?N:Math.max(1,Math.round(len/5)),p=len/n
    const red=!tall&&!small&&main
    const skin=u=>red&&u<len/2?"#aa3937":wall
    for(let k=0;k<n;k++){
     const u=(k+.5)*p,w=p*.79,door=main&&Math.abs(u-entry)<.1
     const top=tall?3.5:3.7
     const [gx,gz]=pos(u,0),floor=ground(gx,gz)-Y
     const base=Math.min(-.5,floor-.28)
     if(door){
      for(const side of [-1,1]){
       B(u+side*(p/4+r/2),.09,(top+base)/2,p/2-r,.18,top-base,skin(u))
       B(u+side*r,.55,top/2,.09,1,top,ink)
      }
      B(u,.55,top-.06,2*r,1,.12,ink)
      B(u,.55,floor-.04,2*r,1,.08,stone)
     }else B(u,.1,(top+base)/2,p,.2,top-base,skin(u))
     B(u,.11,(H+top)/2,p,.22,H-top,skin(u))
     B(u,.11,H+.16,p,.28,.32,skin(u))
     B(u,.11,H+.35,p,.34,.07,blue)
     function pane(y,height,width,v,parts){
      B(u,v,y,width,.12,height,ink)
      const step=(width-.12)/parts
      for(let m=0;m<parts;m++)B(u+(m-(parts-1)/2)*step,v-.073,y,step-.056,.04,height-.15,glass)
      B(u,v-.106,y+height*.26,width,.05,.065,ink)
      B(u,v-.06,y-height/2,width+.09,.21,.095,ink)
     }
     if(main||index===1||tall&&index===2){
      if(red&&k===0)B(u,-.04,1.8,w,.12,3.55,"#45434a")
      else pane((top+floor)/2,top-floor-.12,door?2*r:w,door?1.05:-.06,door?2:4)
      if(door)B(u+.12,.89,1.12,.04,.08,.63,stone)
      if(!tall&&skin(u)===wall&&!small)for(let m=0;m<8;m++)
       B(u,-.03,3.85+m*.2,p,.085,.182,m%2?stone:"#9f9281")
     }
     if(tall&&p>2){
      for(let m=0;m<3;m++){
       const y=5.15+3.23*m,depth=m&&index<=2?.65:0
       if(depth)B(u,-depth/2,y,p*.82,depth,3.23,k%2?wall:blue)
       pane(y,1.57,p*.72,-depth-.08,4)
      }
      if(main&&k===6){
       B(u,-.18,3.32,w,.33,.47,wall)
       const [a,c]=pos(u,-.36)
       signs?.push({name:"GOLD BEAN CAFE",engraved:true,theme:{tint:"#554b3e"},plaque:Y+3.32,projection:.04,letterHeight:.22,front:{a,c,nx:Math.cos(A),nz:-Math.sin(A),l:w}})
      }
      if(main&&!door&&k%2){
       B(u-p*.39,-.36,.15,1,.65,.3,stone)
       for(let m=-1;m<=1;m++)B(u-p*.39+m*.27,-.36,.41,.31,.44,.33,m?"#566745":"#657947")
      }
     }
    }
   }
   if(!small&&!tall){
    block(-4.3,.26,4.22,8.6,.52,1.13,"#aa3937")
    block(-8.05,.26,1.76,1.1,.52,3.85,"#aa3937")
    block(-3.75,7,-.1,7.5,14,.16,"#787675")
   }
  }
 }
}
