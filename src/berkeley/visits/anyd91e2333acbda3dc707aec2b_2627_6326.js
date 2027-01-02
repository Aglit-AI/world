// OSM contributors, metres east/south of 37.88071,-122.26130.
// Google aerial and Jan 2019 Buena Vista panorama. Heights, side bays,
// grades and roof breaks inferred. 827135762 hidden behind canopy: retain stock.
import {installed,replaceDefault} from '../outline.js'
const studio=[[-11.4,4.5],[-11.2,8.2],[-10.3,8.1],[-10.2,9.2],[-11,9.3],[-10.7,12.5],[-8.1,12.3],[-7.9,14.9],[-8.7,15],[-8.4,19],[-5.7,18.8],[-5.8,17.8],[-4.9,17.8],[-4.9,18.3],[-1.9,18.1],[-2.1,15.6],[1.2,15.3],[.7,8.3],[-.3,8.4],[-.4,7.6],[-3.1,7.8],[-3.4,3.9]]
const east=[[12.5,1.5],[15.1,8.3],[12.7,9.3],[13.4,11.2],[3.6,14.9],[1.3,9],[6.2,7.1],[5.1,4.3]]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const outline of [studio,east]){
    const west=outline===studio
    const project=([x,z])=>frame.position(37.88071-z/111100,-122.2613+x/87900)
    const corners=outline.map(project), hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1)continue
      const r=h.rim[0]
      // OpenFreeMap simplifies short returns on the studio from 22 to 18 points.
      // Compare both boundaries, including midpoints, independent of winding.
      if(r.length<4||Math.abs(r.length-corners.length)>5)continue
      const follows=(path,target)=>path.every(([x,z],k)=>{
        const [u,v]=path[(k+1)%path.length]
        return [0,.5].every(t=>{
          const px=x+t*(u-x),pz=z+t*(v-z)
          return target.some(([a,b],m)=>{
            const [c,d]=target[(m+1)%target.length],dx=c-a,dz=d-b
            const f=Math.min(1,Math.max(0,((px-a)*dx+(pz-b)*dz)/(dx*dx+dz*dz||1)))
            return Math.hypot(px-a-f*dx,pz-b-f*dz)<.96
          })
        })
      })
      if(follows(r,corners)&&follows(corners,r))hits.push({cell,h})
    }
    if(hits.length!==1)continue
    const [{cell,h}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||
      h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||
      h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||
      h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const edges=corners.map(([x,z],n)=>{
      const [u,v]=corners[(n+1)%corners.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
      const side=west?-1:1
      const at=(s,d)=>[x+a*s+side*b*d,z+b*s-side*a*d]
      const gate=n===(west?15:3)?(west?L/2:L-1.67):null
      return {x,z,L,a,b,at,gate}
    })
    function blockedAt(x,z){
      return edges.some(({x:u,z:v,L,a,b,gate})=>{
        const s=(x-u)*a+(z-v)*b
        return s>-.1&&s<L+.1&&Math.abs((x-u)*b-(z-v)*a)<.14&&(gate===null||Math.abs(s-gate)>.94)
      })
    }
    function draw(B,{box,tri,ground,T,glassSheet}){
      const top=B.eave-1.18,wall=west?'#cfbda4':'#dca46e',trim='#354f43',tile='#914e38'
      const vertex=([x,z],y)=>[x,y,z]
      const faces=T.ShapeUtils.triangulateShape(corners.map(([x,z])=>new T.Vector2(x,z)),[])
      for(const face of faces)tri(...face.map(k=>vertex(corners[k],top)),tile,true)
      // Inferred floor heights. Keep both rooms hollow.
      for(const face of faces)for(const y of [B.base,top-3.12,top-3,top-.05])
        tri(...face.map(k=>vertex(corners[k],y)),y===B.base||y===top-3?'#916e51':'#dbcdb9',true)
      // Long ridges and shorter intersecting wings, in survey coordinates.
      function ridge(x,z,X,Z,width,rise){
        const len=Math.hypot(X-x,Z-z),a=(X-x)/len,b=(Z-z)/len
        function roof(s,d){
          return vertex(project([x+a*s-b*d,z+b*s+a*d]),top+rise*(1-Math.abs(d)/width))
        }
        for(const s of [0,len])tri(roof(s,-width),roof(s,width),roof(s,0),wall,true)
        for(const side of [-1,1])for(let k=0;k<12;k++){
          const d=side*width*k/12,e=side*width*(k+1)/12
          const color=['#99523e','#ad6348','#a15940'][k%3]
          tri(roof(0,d),roof(len,d),roof(len,e),color,true)
          tri(roof(0,d),roof(len,e),roof(0,e),color,true)
        }
      }
      if(west){
        ridge(-7.6,3.8,-6.4,19.4,2.75,.74)
        ridge(-2.7,7.4,-1.9,18.6,2.12,.65)
        ridge(-11.7,8.3,-4.8,7.9,4.35,.72)
      }else{
        ridge(2.2,12,14.8,7.2,3.42,1.17)
        ridge(5.6,5.7,13.4,2.8,1.85,.72)
      }
      edges.forEach(({L,a,b,at,gate},n)=>{
        const yaw=Math.atan2(-b,a)
        function put(s,d,y,w,h,t,c){
          const [x,z]=at(s,d)
          if(h>0&&w>0)box(x,y+h/2,z,w,h,t,yaw,c)
        }
        const low=Math.min(B.base,ground(...at(0,0)),ground(...at(L,0)))-.4
        put(L/2,0,top-.17,L+.16,.18,.52,'#58372b')
        for(let s=.23;s<L;s+=.58)put(s,.19,top-.29,.1,.13,.47,trim)
        function light(s,y,w,h){
          const r=w/2
          glassSheet(vertex(at(s-r,-.025),y),vertex(at(s+r,-.025),y),h)
          for(const sign of [-1,1]){
            put(s+sign*(r-.032),0,y,.064,h,.14,trim)
            put(s,0,y+(sign>0?h-.065:0),w,.065,.14,trim)
          }
          put(s,.09,y-.075,w+.16,.09,.29,'#e6d4b5')
          if(w<.7)return
          for(const f of (west?[-.25,0,.25]:[0]))put(s+w*f,.018,y,.04,h,.055,trim)
          if(west)for(const f of [.46,.91])put(s,.018,y+f,w,.04,.055,trim)
          else for(const sign of [-1,1])for(let j=0;j<4;j++)
            put(s+sign*(r-.09-j*.045),-.21-.028*(j%2),y+.04,.05,h-.08,.045,'#c4bfae')
        }
        function bay(start,end){
          const w=end-start
          if(w<1.92)return put((start+end)/2,0,low,w+.035,top-low,.19,wall)
          const count=Math.max(1,Math.round(w/3.1)),span=w/count
          const width=Math.min(span-.72,west?1.38:1.66),pier=(span-width)/2
          for(let k=0;k<count;k++){
            const s=start+span*(k+.5)
            for(const sign of [-1,1])put(s+sign*(width+pier)/2,0,low,pier,top-low,.19,wall)
            let bottom=low
            for(const y of [top-4.84,top-1.98]){
              put(s,0,bottom,width,y-bottom,.19,wall)
              light(s,y,width,1.37)
              bottom=y+1.37
            }
            put(s,0,bottom,width,top-bottom,.19,wall)
          }
        }
        // Narrow beds follow the uphill footway. Rosettes and clustered low
        // shrubs leave both porches clear. Plant species and spacing inferred.
        if(gate!==null||(west&&[8,9,13].includes(n))){
          for(let i=0;i<Math.floor(L/.48);i++){
            const s=.24+i*.48
            if(gate!==null&&Math.abs(s-gate)<1.59)continue
            const d=.62+.13*Math.sin(i*3.8),[x,z]=at(s,d),y=ground(x,z)
            put(s,.63,y-.19,.5,.25,1.02,'#634734')
            put(s,1.12,ground(...at(s,1.12))-.11,.49,.19,.13,'#a08d72')
            const size=.44+.27*Math.sin(i*4.3+n)**2
            for(let j=0;j<21;j++){
              const angle=j*2.4+i,c=Math.cos(angle),sn=Math.sin(angle)
              const reach=size*(.3+.55*(j%5)/4),height=size*(1.35-.18*(j%5))
              const tip=[x+c*reach,y+height,z+sn*reach]
              const mid=[x+c*reach*.4,y+height*.78,z+sn*reach*.4]
              const w=i%3===1?.052:.14
              const left=[mid[0]-sn*w,mid[1],mid[2]+c*w],right=[mid[0]+sn*w,mid[1],mid[2]-c*w]
              tri([x,y,z],left,right,'#36512b',true)
              tri(left,tip,right,['#697c38','#44632e','#809251','#546c32'][j%4],true)
            }
          }
        }
        if(gate===null){bay(0,L);return}
        bay(0,gate-1);bay(gate+1,L)
        const grade=ground(...at(gate,2)),floor=Math.min(top-3.55,grade+.83)
        // Keep the passage at least 1.30 m clear between the open leaves.
        const landing=ground(...at(gate,0))
        put(gate,-.4,Math.min(landing,floor)-.2,1.98,Math.max(0,floor-landing)+.2,.88,'#b77556')
        for(let k=0;k<5;k++){
          const d=2.17+.31*k
          const y=ground(...at(gate,d))
          put(gate,d,y-.055,2.04,.09,.307,k%2?'#bf8c71':'#c99679')
        }
        for(let k=0;k<20;k++){
          const t=(k+.5)/10-1,y=floor+2.05+.45*Math.sqrt(1-t*t)
          put(gate+t,0,y,.102,top-1.98-y,.22,wall)
          put(gate+t,-.43,y,.103,.16,.83,'#674333')
        }
        for(const side of [-1,1]){
          put(gate+side,-.42,low,.15,floor+2.1-low,.86,wall)
          put(gate+side*.81,-.8,floor,.32,2.1,.11,'#593323')
          put(gate+side*.81,-.734,floor+.22,.22,1.6,.035,'#78472c')
          put(gate+side*.72,-.69,floor+1,.06,.14,.05,'#dfaf60')
          put(gate+side*1.18,1,grade-.2,.22,.68,2.12,wall)
        }
        for(let k=0;k<6;k++)put(gate,1.85-k*.34,grade-.38,2.08,.38+(floor-grade)*(k+1)/6,.35,'#b77556')
        for(const sign of [-1,1])put(gate+sign*.63,0,top-1.98,.74,1.98,.22,wall)
        put(gate,0,top-.72,.52,.72,.22,wall)
        light(gate,top-1.98,.52,1.26)
      })
    }
    replaceDefault(cell,h,{id:west?'maybeck463281477':'buena827135763',height:west?8.5:7.9,draw,blockedAt})
  }
}
