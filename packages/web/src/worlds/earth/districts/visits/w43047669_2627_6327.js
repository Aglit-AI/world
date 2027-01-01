// Bear Basics, Durant / Telegraph. OSM contributors, durantBuildings.js.
// Google satellite 37.867585,-122.2592 and March 2025 Street View
// 2476 Durant, 2350 Telegraph. Heights, party opening and rear inferred.
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'

const ends=[[6344,-3881],[6608,-1766],[6750,-629]]
const backs=[[4956,-3603],[5219,-1489],[5361,-351]]
const dist=([x,z],[u,v])=>Math.hypot(x-u,z-v)
function stock(h){
  return !preserved(h)&&[h.detailTier,h.coverageTier].every(t=>t==null||t===4)&&
    !['hidden','lift','tiered','part','planOnly','model','profile','draw','edited',
      'reviewedShell','surveyHeight','colonnade','mappedCanopy','mappedPost','entryId',
      'authored','campusArt','claimed','owner','reserved','anchor','plan','residence',
      'reconstruction'].some(k=>h[k])&&!h.doors?.length&&h.rim?.length===1
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const project=([a,b])=>frame.position(37.867+a/1e7,-122.259+b/1e7)
  const jobs=[]
  for(const side of [0,1]){
    const pins=[ends[side],ends[side+1],backs[side+1],backs[side]].map(project)
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const ring=h.rim?.[0]
      if(!ring||ring.length<4||ring.length>6)continue
      const pts=pins.map(p=>ring.find(q=>dist(p,q)<1.25))
      if(pts.every(Boolean)&&new Set(pts).size===4)hits.push({cell,h,pts})
    }
    if(hits.length!==1||!stock(hits[0].h))return
    const {cell,h,pts}=hits[0]
    jobs.push([cell,h,shell(pts,side)])
  }
  if(jobs[0][1]===jobs[1][1])return
  for(const [cell,h,art] of jobs)replaceDefault(cell,h,art)
}

function shell([origin,end,back],corner){
  const W=dist(origin,end),D=dist(end,back),H=corner?8.75:12.65
  const C=(end[0]-origin[0])/W,S=(end[1]-origin[1])/W
  const world=(x,z)=>[origin[0]+C*x-S*z,origin[1]+S*x+C*z]
  const metal='#acaaa1',glass='#364957',brown='#583c35',tile='#432e2b'
  const parts=[],walls=[]
  // Use identical segments for the walking envelope and visible shell.
  function span(a,b,lo,hi,d,color,solid=false){
    const [x,z]=world(...a),[u,v]=world(...b),l=Math.hypot(u-x,v-z)
    if(l<.001)return
    parts.push([(x+u)/2,(lo+hi)/2,(z+v)/2,l,hi-lo,d,Math.atan2(z-v,u-x),color])
    if(solid)walls.push([x,z,(u-x)/l,(v-z)/l,l,d/2])
  }
  const block=(x,z,w,d,y,h,c)=>span([x-w/2,z],[x+w/2,z],y,y+h,d,c)
  function bay(a,b,open,first){
    const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
    span(a,b,-.55,.54,.3,tile,true)
    span(a,b,.54,4.62,.11,glass)
    span(a,b,4.62,5.14,.31,brown)
    span(a,b,5.14,8.52,.12,'#53636a')
    span(a,b,8.52,8.96,.34,brown)
    if(!open)span(a,b,8.96,12.25,.12,'#66757c')
    span(a,b,12.25,12.57,.28,brown)
    for(const y of [.54,4.59,5.13,8.5,8.98,12.22])span(a,b,y,y+.075,.36,metal)
    for(const t of [.18,.5,.82]){
      const [x,z]=at(t)
      block(x,z,.065,.065,.55,4.04,metal)
      block(x,z,.075,.075,5.13,3.38,metal)
      block(x,z,.07,.07,8.98,3.25,metal)
    }
    for(const t of [0,1]){
      if(!t&&!first)continue
      const [x,z]=at(t)
      block(x,z,.46,.46,-.25,1,tile)
      block(x,z,.4,.4,.75,6.42,'#a28c76')
      for(let k=0;k<4;k++)block(x,z,.48+k*.085,.48+k*.085,7.17+k*.2,.2,k%2?'#ae6038':'#c7924b')
      block(x,z,.91,.91,7.97,.14,'#30564b')
      block(x,z,.23,.26,8.11,4.9,metal)
    }
    // Shallow curved ribs taper into the window heads.
    for(const y of [7.49,9.08,11.48])for(let k=0;k<18;k++){
      const h=y+.62*Math.sin(Math.PI*(k+.5)/18)
      span(at(k/18),at((k+1)/18),h,h+.095,.22,metal)
    }
  }
  const r=W/2
  for(let k=0;k<(corner?0:4);k++)bay([k*W/4,0],[(k+1)*W/4,0],!!corner,k===0)
  if(corner){
    bay([0,0],[r,0],true,true)
    for(let k=1;k<3;k++)bay([W,k*D/3],[W,(k+1)*D/3],true,k===1)
    const arc=t=>[r+r*Math.sin(t*Math.PI/2),D/3*(1-Math.cos(t*Math.PI/2))]
    for(let k=0;k<12;k++){
      const a=arc(k/12),b=arc((k+1)/12)
      if(k<4||k>=8){
        span(a,b,-.45,.45,.25,tile,true)
        span(a,b,.45,3.46,.12,glass)
      }
      span(a,b,3.46,4.65,.28,'#202131')
      span(a,b,4.65,8.5,.13,'#415662')
      block(...a,.06,.06,4.65,3.85,metal)
    }
    for(const t of [4/12,8/12]){
      const a=arc(t),b=[a[0]-.84,a[1]+.84]
      span(a,b,-.3,3.46,.16,glass,true)
      block(...a,.15,.15,0,3.46,metal)
      block(...b,.15,.15,0,3.46,metal)
    }
    for(const [a,b] of [[[r,0],[W,0]],[[W,0],[W,D/3]]]){
      for(const y of [8.5,12.23])span(a,b,y,y+.34,.3,brown)
      const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
      block(x,z,.08,.08,8.84,3.4,metal)
    }
    block(W,0,.22,.22,8.5,4.12,metal)
    block(W-2.5,2.5,4.5,4.5,H,.28,'#82999d')
    for(let k=0;k<8;k++){
      const t=k*Math.PI/4
      span([W-2.5,2.5],[W-2.5+2.23*Math.cos(t),2.5+2.23*Math.sin(t)],H+.28,H+.38,.1,metal)
    }
  }else{
    span([0,0],[0,D],-.65,H,.24,brown,true)
    span([W,0],[W,D],8.75,H,.22,'#88685a')
    for(const [x,z] of [[.28,.28],[.43,.74],[.6,.74]]){
      block(W*x,D*z,2.45,2.85,H,.76,'#b7babc')
      block(W*x,D*z,1.44,1.44,H+.76,.08,'#42494d')
    }
  }
  span([0,D],[W,D],-.6,H,.24,brown,true)
  block(W/2,D/2,W,D,H-.24,.24,corner?'#735953':'#8d5744')
  for(const y of [4.85])block(W/2,D/2,W-.15,D-.15,y,.17,brown)
  if(!corner)block(W/2,D/2,W-.15,D-.15,8.56,.18,brown)
  return {id:'southside/telegraph/'+(43047669+corner),height:H,
    draw(b,{box}){
      for(const [x,y,z,w,h,d,yaw,c] of parts)box(x,b.base+y,z,w,h,d,yaw,c)
    },
    blockedAt(x,z){
      return walls.some(([a,b,c,s,l,r])=>{
        const u=x-a,v=z-b,t=Math.max(0,Math.min(l,u*c+v*s))
        return Math.hypot(u-t*c,v-t*s)<r+.08
      })
    }}
}
