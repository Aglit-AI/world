// Aumann Hall, OSM 1354991449 (OpenStreetMap contributors, ODbL).
// Google Maps aerial, Oct 2025 Telegraph panorama and Tagvenue Lighthaven.
// Rear bays, heights, roof intersections and planting depths are inferred.
// 819915744: courtyard obscured, retain stock pending a confirmed elevation.
import {replaceDefault,installed} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const plan=[[10478,5179],[8837,5494],[8687,4233],[8418,4284],[8329,3542],[8601,3490],
    [8579,3302],[8982,3231],[8961,3038],[10325,2777],[10395,3366],[10264,3391]]
    .map(([a,b])=>frame.position(37.859+a/1e7,-122.26+b/1e7))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(!r||r.length<12||r.length>14)continue
    const points=plan.map(([u,v])=>r.find(([x,z])=>Math.hypot(x-u,z-v)<.94))
    if(points.every(Boolean)&&new Set(points).size===12)matches.push({cell,h,points})
  }
  if(matches.length!==1)return
  const [{cell,h,points}]=matches
  if(installed(h)||h.detailTier!=null&&h.detailTier!==4||h.coverageTier!=null&&h.coverageTier!==4||
    ('hidden lift tiered part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId entry claimed reserved reconstruction').split(' ').some(k=>h[k]))return
  const edges=points.map(([x,z],n)=>{
    const [u,v]=points[(n+1)%points.length],L=Math.hypot(u-x,v-z)
    const c=(u-x)/L,s=(v-z)/L
    return {x,z,L,c,s,at:(t,d)=>[x+c*t+s*d,z+s*t-c*d]}
  })
  if(edges.some(e=>e.L<.6))return
  const W=edges[0].L,H=7.25
  function blockedAt(X,Z){
    return edges.some(({x,z,c,s,L},n)=>{
      const t=(X-x)*c+(Z-z)*s,d=(X-x)*s-(Z-z)*c
      if(!n&&Math.abs(d-4.5)<.46&&t>0&&t<W&&Math.abs(t-W/2)>1.45)return true
      return t>-.12&&t<L+.12&&Math.abs(d)<.18&&(n!==0||Math.abs(t-W/2)>1.12)
    })
  }
  function draw(b,{box,tri,ground,glassSheet}){
    const base=b.base??ground(b.x,b.z),cream='#d8bfaa',oak='#704542',roof='#94745c'
    // Slabs follow the surveyed notches, leaving both storeys hollow.
    const faces=[[0,1,2],[2,3,4],[2,4,5],[2,5,7],[5,6,7],[7,8,9],
      [9,10,11],[7,9,11],[7,11,0],[7,0,2]]
    for(const y of [0,3.65,H]){
      const v=points.map(([x,z])=>[x,base+y,z])
      for(const [a,b,c] of faces){
        if(y<H)tri(v[a],v[c],v[b],'#957559')
        if(y>0)tri(v[a],v[b],v[c],'#e3d9c9')
      }
    }
    edges.forEach(({L,c,s,at},n)=>{
      const yaw=-Math.atan2(s,c),mid=L/2
      function put(t,y,d,w,a,r,col){
        const [x,z]=at(t,d)
        box(x,base+y,z,w,a,r,yaw,col)
      }
      function pt(t,y,d){const [x,z]=at(t,d);return [x,base+y,z]}
      function face(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
      const foot=Math.min(-.35,...[0,mid,L].map(t=>ground(...at(t,0))-base-.18))
      const bays=n?Math.floor(L/3.25):3
      function strip(a,b,low,high){
        if(b>a)put((a+b)/2,(low+high)/2,0,b-a,high-low,.21,cream)
      }
      for(const [a,b] of n?[[0,L]]:[[0,mid-1.2],[mid+1.2,L]]){
        strip(a,b,foot,1.175)
        strip(a,b,2.905,3.56)
        put((a+b)/2,(foot+.48)/2,.035,b-a,.48-foot,.26,'#887669')
      }
      strip(0,L,3.56,4.695)
      strip(0,L,6.425,H)
      if(!n){
        for(let k=0;k<24;k++){
          const u=(k-11.5)/10,y=2.04+Math.sqrt(1.44-u*u)
          put(mid+u,(3.56+y)/2,0,.101,3.56-y,.21,cream)
          put(mid+u,y+.085,.12,.11,.18,.12,oak)
        }
        for(const a of [-1,1]){
          put(mid+a*1.22,1.03,-.47,.16,2.06,1.18,oak)
          put(mid+a*1.01,1.1,-.94,.35,2.2,.1,'#593a32')
        }
      }
      for(const y of [3.56,4.25,H])put(mid,y,.1,L+.12,.19,.22,oak)
      put(0,H/2,.1,.21,H,.22,oak)
      for(const y of [2.04,5.56]){
        const sill=y-.865,head=y+.865
        let start=0
        for(let k=0;k<bays;k++){
          const t=(k+.5)*L/bays
          if(!n&&k===1&&y<3){
            strip(start,mid-1.2,sill,head)
            start=mid+1.2
            continue
          }
          const count=n?2:3
          for(let q=0;q<count;q++){
            const a=t+(q-(count-1)/2)*.85,left=a-.345,right=a+.345
            strip(start,left,sill,head)
            start=right
            glassSheet(pt(left,sill,-.035),pt(right,sill,-.035),head-sill)
            for(const side of [-1,1]){
              put(a+side*.384,y,.03,.078,1.93,.29,oak)
              put(a,y+side*.915,.05,.69,.10,.26,oak)
            }
            put(a,y+.38,.015,.69,.052,.095,cream)
            put(a,y+.635,.015,.04,.46,.095,cream)
          }
          put(t,y-1,.14,count*.85+.24,.13,.32,oak)
        }
        strip(start,L,sill,head)
      }
      for(let k=0;k<bays;k++){
        const t=(k+.5)*L/bays
        if(!n){
          for(const a of [-1,1])put(t+a*1.56,5.55,.14,.2,3.1,.24,oak)
          for(let m=-2;m<=2;m++){
            const a=t+m*.57
            face(pt(a-.2,3.91,.15),pt(a,4.13,.15),pt(a+.2,3.91,.15),pt(a,3.69,.15),oak)
          }
        }
      }
      const [cx,cz]=edges[0].at(W/2,-10)
      tri(pt(0,H,0),[cx,base+H+3.5,cz],pt(L,H,0),n%2?roof:'#84644e')
      if(n)return
      for(const t of [W/6,5*W/6]){
        const peak=pt(t,H+3.35,.32)
        tri(pt(t-3.25,H,.32),peak,pt(t+3.25,H,.32),cream)
        for(const a of [-1,1]){
          const e=t+a*3.25
          face(pt(e,H,.47),pt(t,H+3.42,.47),pt(t,H+3.42,-8),pt(e,H,-8),roof)
          face(pt(e,H,.49),pt(t,H+3.42,.49),pt(t,H+3.13,.49),pt(e,H-.29,.49),oak)
        }
        for(let m=-2;m<=2;m++){
          const h=3.16-Math.abs(m)*.96
          put(t+m*.91,H+h/2,.36,.16,h,.14,oak)
        }
      }
      for(let k=0;k<26;k++){
        const t=(k+.5)*W/26
        if(Math.abs(t-mid)<1.72)continue
        const [x,z]=at(t,4.5),y=ground(x,z)-base
        put(t,y+.68,4.5,.77,1.39,.87,'#42502d')
        put(t,y+1.39+.09*Math.sin(k*4),4.5,.78,.48,.96,k%3?'#657439':'#56672e')
      }
      for(let k=0;k<10;k++){
        const d=.3+k*.6,[x,z]=at(mid,d)
        put(mid,ground(x,z)-base-.025,d,2.3,.08,.59,'#baa891')
      }
    })
  }
  replaceDefault(cell,h,{id:'aumann-1354991449',height:H,draw,blockedAt})
}
