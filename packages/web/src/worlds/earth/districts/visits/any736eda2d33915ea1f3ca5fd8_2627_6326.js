// OSM contributors, ways below. Google Maps aerial and May 2022 Delaware panoramas.
// Rear elevations, side doors, grade transitions and planting depths inferred.
import {installed,replaceDefault} from '../outline.js'
const plans=[
 [309530878,[[1853,4057],[1849,4012],[1878,4010],[1882,4055]],9.25,'#dedfd6'],
 [309530891,[[1794,4062],[1791,4028],[1813,4025],[1816,4060]],7.65,'#dfd4bf'],
 [309530892,[[1824,4061],[1817,3988],[1843,3986],[1849,4058]],9.65,'#e7c78d']
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 for(const [k,[way,points,height,wall]] of plans.entries()){
  const corners=points.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue
   const p=corners.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(x-u,z-v)<1.1))
   if(p.every(Boolean)&&new Set(p).size===4)hits.push({cell,h,p})
  }
  if(hits.length!==1)continue
  const [{cell,h,p}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  const edges=p.map(([x,z],n)=>{
   const [u,v]=p[(n+1)%4],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
   const door=n===(k===1?3:0)?(k===1?.69*L:2.1):null
   return {x,z,L,a,b,door,at:(s,d)=>[x+s*a+d*b,z+s*b-d*a]}
  })
  function blockedAt(x,z){
   return edges.some(({x:u,z:v,a,b,L,door})=>{
    const s=(x-u)*a+(z-v)*b
    return s>-.1&&s<L+.1&&Math.abs((x-u)*b-(z-v)*a)<.17&&(door===null||Math.abs(s-door)>.62)
   })
  }
  function draw(B,{box,tri,ground,glassSheet}){
   const top=B.eave,white='#f7f0db',dark='#393e3b'
   const roof=p.map(([x,z])=>[x,top-.1,z])
   tri(roof[0],roof[1],roof[2],'#dad8cd',true)
   tri(roof[2],roof[3],roof[0],'#dad8cd',true)
   // Full-depth floor plates. No window backing or occupied core.
   for(const y of [B.base-.01,top-3.65,...(k===1?[]:[top-6.55])]){
    const floor=p.map(([x,z])=>[x,y,z])
    tri(floor[0],floor[1],floor[2],'#bdb3a0',true)
    tri(floor[2],floor[3],floor[0],'#bdb3a0',true)
   }
   edges.forEach(({L,a,b,door,at},n)=>{
    function put(s,d,y,w,h,t,c){
     const [x,z]=at(s,d)
     if(w>0&&h>0)box(x,y+h/2,z,w,h,t,Math.atan2(-b,a),c)
    }
    const g=s=>ground(...at(s,0)),low=Math.min(B.base,g(0),g(L))-.3,m=L/2
    put(m,0,top-.24,L+.55,.24,.64,white)
    put(m,0,top-.34,L+.38,.1,.42,'#918979')
    const holes=[]
    if(door!==null){
     const y=g(door),r=k===1?1.22:.68
     holes.push([door-r,door+r,low,y+2.25+(k===1?r:0)])
     for(const sign of [-1,1])put(door+sign*(r+.04),-.22,y,.14,2.25,.66,white)
     if(k===1){
      const pt=(s,h)=>{const [x,z]=at(door+s,.12);return [x,y+2.25+h,z]}
      for(let j=0;j<16;j++){
       const u=r*(j/8-1),v=u+r/8,H=x=>Math.sqrt(Math.max(0,r*r-x*x))
       tri(pt(u,H(u)),pt(v,H(v)),pt(v,r),wall,true)
       tri(pt(u,H(u)),pt(v,r),pt(u,r),wall,true)
      }
     }
     for(let t=0;t<5;t++)put(door,.25+t*.5,ground(...at(door,.25+t*.5))-.05,1.44,.075,.51,'#bdb5a7')
    }
    function windowBay(s,y,w,h){
     const l=s-w/2,r=s+w/2
     if(holes.some(([a,b,c,d])=>l<b&&r>a&&y<d&&y+h>c))return
     holes.push([l,r,y,y+h])
     for(const side of [l+.04,r-.04])put(side,.01,y,.08,h,.2,white)
     for(const rail of [y,y+h-.08])put(s,.01,rail,w-.16,.08,.2,white)
     const sill=u=>{const [x,z]=at(u,-.035);return [x,y+.08,z]}
     glassSheet(sill(l+.08),sill(r-.08),h-.16)
     put(s,.015,y+h*.48,w-.16,.043,.09,white)
     put(s,.11,y-.06,w+.12,.075,.23,white)
    }
    if(k===2&&n===3){
     put(m,.14,g(m),L*.65,2.42,.08,dark)
     for(let t=-13;t<=13;t++)put(m+t*L*.024,.2,g(m),.04,2.4,.05,'#858277')
     windowBay(m,top-3.5,.93,2.62)
     for(let t=0;t<26;t++)put((t%2?.19:.81)*L+Math.sin(t*7)*.89,.12,top-.7-t*.24,.39,.18,.04,t%3?'#b19879':'#95795d')
    }else{
     const count=k===1&&n===3?2:Math.max(2,Math.floor(L/3.3))
     // Delaware elevation of 1798 Walnut: small grouped lights above garages.
     // Rightmost bay is cropped in the May 2022 view. Spacing estimated.
     if(k===0&&n===3){
      for(const s of [.46,.59,.72,.945])windowBay(s*L,top-1.92,.88,1.05)
      for(const s of [.43,.56,.94])windowBay(s*L,top-4.86,.85,.98)
      put(m,.18,top-3.16,L+.16,.23,.49,wall)
     }else for(let t=0;t<count;t++){
      const s=(t+.5)*L/count
      for(let f=0;f<2;f++){
       if(k===1&&f&&door!==null&&Math.abs(s-door)<1.6)continue
       windowBay(s,top-2.55-f*(k===1?3.56:2.97),k===1?1.72:1.12,k===1?1.64:1.32)
      }
     }
     if(k!==1&&(n===3||(!k&&n===2))){
      const w=Math.min(3.15,L/4)
      for(let t=-1;t<=1;t++){
       const s=m+t*w
       put(s,.14,g(s),w-.12,2.29,.08,'#c2c1b6')
       for(let q=1;q<5;q++)put(s,.2,g(s)+q*.45,w-.14,.026,.03,'#999991')
      }
     }
    }
    // Slice the envelope at every jamb, then fill only the solid spans.
    const cuts=[...new Set([-.06,L+.06,...holes.flatMap(([l,r])=>[l,r])])].sort((x,y)=>x-y)
    for(let j=1;j<cuts.length;j++){
     const l=cuts[j-1],r=cuts[j],s=(l+r)/2
     let y=low
     for(const [,,bottom,head] of holes.filter(([a,b])=>a<s&&s<b).sort((a,b)=>a[2]-b[2])){
      put(s,0,y,r-l,bottom-y,.22,wall)
      y=Math.max(y,head)
     }
     put(s,0,y,r-l,top-y,.22,wall)
    }
    if(k===1&&n===3){
     const y=top-3.65
     put(door,.8,y,3.8,.19,1.83,white)
     for(let t=0;t<3;t++)put(door,1.67,y+.4+t*.33,3.85,.11,.11,white)
     for(let t=-1;t<=1;t++)put(door+t*1.81,1.67,y,.12,1.17,.12,white)
     put(door,.62,top-.98,3.24,.16,1.34,'#287760')
     put(door,1.24,top-1.34,3.24,.39,.12,'#215c49')
    }
    if(n!==3||!k)return
    // Low flowering borders either side of the walk or garage.
    for(let t=0;t<12;t++){
     const s=(t+.5)*L/12
     if(door!==null?Math.abs(s-door)<1.28:Math.abs(s-m)<.34*L)continue
     const d=1.2+.18*Math.sin(t),y=ground(...at(s,d))
     put(s,d,y-.05,L/12,.1,.88,'#76553e')
     for(let q=0;q<14;q++){
      const a=q*2.4+t,r=.22+.18*Math.sin(q),[x,z]=at(s+r*Math.cos(a),d+r*Math.sin(a))
      const h=y+.43+.33*Math.cos(q*7)+.19*Math.sin(t)
      tri([x-.16,y,z],[x+.16,y,z+.14],[x+.23*Math.sin(a),h,z+.2*Math.cos(a)],q%2?'#597436':'#778d46',true)
      if(q%4===0)box(x,h,z,.1,.09,.12,a,k===1?'#ad8dcc':'#dd7775')
     }
    }
   })
  }
  replaceDefault(cell,h,{id:'walnutDelaware'+way,height,draw,blockedAt})
 }
}
