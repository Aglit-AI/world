// OSM contributors, ways 262514535 and 28595755. Google aerial and March 2025 Cedar panorama.
// Rear apartment elevations, heights, concealed returns and planting inferred.
import {installed,replaceDefault} from '../outline.js'
const plans=[
 [[1686,3139],[1712,3135],[1716,3159],[1690,3163]],
 [[1706,3168],[1728,3164],[1731,3185],[1737,3184],[1737,3187],[1739,3186],[1742,3207],[1734,3208],[1734,3211],[1724,3213],[1725,3218],[1715,3220],[1710,3189]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 plans.forEach((plan,cedar)=>{
  const points=plan.map(([u,v])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,(i+u/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length!==1||r.length!==points.length)continue
   const p=points.map(([x,z])=>r.find(([a,b])=>Math.hypot(x-a,z-b)<.85))
   if(p.every(Boolean)&&new Set(p).size===r.length)hits.push({cell,h,p})
  }
  if(hits.length!==1)return
  const [{cell,h,p}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewed||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.campusArt||h.reconstruction||[h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4))return
  const edges=p.map(([x,z],n)=>{
   const [X,Z]=p[(n+1)%p.length],L=Math.hypot(X-x,Z-z),a=(X-x)/L,b=(Z-z)/L
   return {x,z,L,a,b,at:(s,y,d=0)=>[x+a*s+b*d,y,z+b*s-a*d],door:cedar?n===10?L-.85:n===8?L/2:null:n===2?L/2:null}
  })
  const blockedAt=(x,z)=>edges.some(({x:u,z:v,L,a,b,door})=>{
   const s=(x-u)*a+(z-v)*b
   return s>-.1&&s<L+.1&&Math.abs((x-u)*b-(z-v)*a)<.15&&(door===null||Math.abs(s-door)>.62)
  })
  const height=cedar?8.9:7.4
  function draw(B,{box,tri,T}){
   const base=B.base,wall=cedar?'#b8b9b5':'#e4d5bd',trim='#edece1',glass='#475861',roof=cedar?'#796c61':'#894e40'
   const cap=(ring,y,color)=>{
    const poly=ring.map(([x,z])=>new T.Vector2(x,z))
    for(const face of T.ShapeUtils.triangulateShape(poly,[]))tri(...face.reverse().map(k=>[ring[k][0],base+y,ring[k][1]]),color,true)
   }
   cap(p,.025,'#928779')
   const main=cedar?p.map(([x,z],n)=>n===10?p[9]:n===11?edges[8].at(edges[8].L+edges[10].L,0).filter((_,k)=>k!==1):[x,z]).filter((_,n)=>n!==10):p
   cap(main,height,roof)
   const peak=[(p[0][0]+p[2][0])/2,B.eave+2,(p[0][1]+p[2][1])/2]
   edges.forEach(({at,L,a,b,door},n)=>{
    if(cedar&&n===11){const old=at;const cut=2.52;box(...old(cut/2,base+1,0),cut,4,.18,Math.atan2(-b,a),wall);at=(s,y,d)=>old(s+cut,y,d);L-=cut}
    const block=(s,y,d,w,h,t,c)=>box(...at(s,base+y+h/2,d),w,h,t,Math.atan2(-b,a),c)
    const shop=cedar&&n===10,low=cedar&&(n===9||shop),H=low?3.05:height
    const segment=(l,r,y,h)=>{if(r-l>.01)block((l+r)/2,y,0,r-l,h,.18,wall)}
    if(door===null)segment(0,L,-1,H+1)
    else{
     segment(0,door-.66,-1,H+1);segment(door+.66,L,-1,H+1);segment(door-.66,door+.66,cedar&&n===8?4.3:2.35,H-(cedar&&n===8?4.3:2.35))
     for(const side of [-1,1])block(door+.68*side,cedar&&n===8?1.94:0,-.14,.1,2.4,.55,'#473931')
     block(door,cedar&&n===8?4.3:2.35,-.14,1.46,.13,.55,trim)
    }
    block(L/2,H-.14,0,L+.22,.19,.45,trim)
    if(!cedar)tri(at(L,base+H),at(0,base+H),peak,roof,true)
    if(shop){
     const w=door-.83
     block(w/2+.08,.35,.13,w,2.12,.08,'#283339')
     for(let k=0;k<=5;k++)block(.08+w*k/5,.33,.2,.064,2.18,.09,'#292727')
     for(let k=0;k<8;k++)block(L/2,2.96-k*.055,k*.14,L+.2,.095,.17,'#647583')
     block(L/2,2.42,1.02,L+.2,.2,.12,'#506071')
     block(L/2,3,-1.19,L,.14,2.6,'#91897e')
     block(L/2,3.06,-2.47,L,height-3.06,.18,wall)
     for(const s of [L*.26,L*.74])for(const y of [3.48,6.35]){
      block(s,y,-2.35,1.43,1.57,.12,trim)
      block(s,y+.09,-2.27,1.25,1.39,.06,glass)
      block(s,y+.09,-2.22,.052,1.39,.045,trim)
      block(s,y,-2.17,1.54,.08,.32,trim)
     }
     return
    }
    if(low||L<1.95)return
    const count=Math.max(1,Math.round(L/2.85))
    for(let f=0;f<(cedar?3:2);f++)for(let k=0;k<count;k++){
     const s=L*(k+.5)/count,y=.78+f*(cedar?2.82:3.36)
     if(door!==null&&Math.abs(s-door)<1.4&&(!f||cedar))continue
     block(s,y,.1,1.4,1.56,.09,trim);block(s,y+.08,.16,1.22,1.38,.05,glass)
     block(s,y+.08,.2,.055,1.38,.05,trim);block(s,y-.04,.18,1.52,.1,.25,trim)
    }
    if(cedar&&n===8){
     const m=L/2
     for(let k=0;k<12;k++){
      const h=(12-k)*1.94/13,d=1.45+k*.25
      block(m,0,d,2.55,h,.251,'#a34434')
      block(m-1.22,h,d,.045,.88,.045,'#303230')
      const rail=(side,t,y)=>at(m-1.22+side,base+h+.87-t*1.94/13+y,d+t*.25)
      for(const side of [-.033,.033]){
       const A=rail(side,-.5,0),B=rail(side,.5,0),C=rail(side,.5,.065),D=rail(side,-.5,.065)
       tri(A,B,C,'#303230',true);tri(A,C,D,'#303230',true)
      }
      const a0=rail(-.033,-.5,.065),a1=rail(.033,-.5,.065),a2=rail(.033,.5,.065),a3=rail(-.033,.5,.065)
      tri(a0,a1,a2,'#303230',true);tri(a0,a2,a3,'#303230',true)
     }
     for(const y of [1.94,5.2]){
      block(m,y-.16,.6,3.4,.16,1.45,wall)
      for(const sign of [-1,1])block(m+sign*1.46,y,1.2,.48,3.18,.32,wall)
      for(let k=-12;k<=12;k++){
       const rise=.38*Math.sqrt(1-(k/12)**2)
       block(m+k*.1,y+2.32+rise,1.2,.11,.9-rise,.32,wall)
      }
     }
     tri(at(m+2,base+8.45,1.4),at(m-2,base+8.45,1.4),at(m,base+9.61,1.4),wall,true)
     for(let k=0;k<6;k++)block(-.5,.05,.4+k*.53,.13,.76,.09,'#705943')
     for(const y of [.22,.63])block(-.5,y,1.71,.1,.12,3,'#705943')
     block(-1.42,0,1.7,1.55,.18,3.1,'#74634c')
     for(let k=0;k<9;k++){
      const x=-1.45+.36*Math.sin(k*4),d=.46+k*.31
      block(x,.16,d,.65,.53+.23*Math.sin(k),.63,k%2?'#64753e':'#485e33')
     }
    }
   })
   if(cedar){
    const front=edges[8],back=edges[0]
    const r=[p[0],p[1],front.at(-4,0),front.at(front.L+4.6,0)].map(q=>[q[0],q.at(-1)])
    const apex=back.at(back.L/2,B.eave+2.2,-12)
    r.forEach(([x,z],n)=>{const [u,v]=r[(n+1)%4];tri([u,B.eave,v],[x,B.eave,z],apex,roof,true)})
   }
  }
  replaceDefault(cell,h,{id:cedar?'cedar2109':'cedarRear262514535',height,draw,blockedAt})
 })
}
