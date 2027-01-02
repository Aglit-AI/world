// OSM contributors, ways 1433636686 and 308194193. Berkeley News aerial,
// LMS courtyard proposal and Belur Math exterior. Heights, back elevations,
// planting, portal locations and wing junctions inferred. No tenant labels.
import {installed,replaceDefault} from '../outline.js'
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const [X,Z]=frame.position(37.866,-122.256)
  const yaw=.163,c=Math.cos(yaw),s=Math.sin(yaw)
  const local=([x,z])=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const world=(x,z)=>[X+x*c+z*s,Z-x*s+z*c]
  for(const temple of [true,false]){
    const id=temple?'bowditch/308194193':'peoples-park/1433636686'
    const matches=[]
    for(const cell of new Set(data.cells.values()))for(const h of cell.houses){
      if(h.rim?.length!==1||!h.rim[0].length||Math.abs(h.x-X)>160||Math.abs(h.z-Z)>110)continue
      const ring=h.rim[0].map(local),xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1])
      const bounds=[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)]
      const expected=temple?[-15,13,-29,1]:[-131,-41,-30,47]
      if(bounds.every((n,k)=>Math.abs(n-expected[k])<(temple?2.4:3.5)))matches.push({cell,h,ring})
    }
    if(matches.length!==1)continue
    const [{cell,h,ring}]=matches
    if(installed(h)||h.doors?.length||[h.detailTier,h.coverageTier].some(n=>n!=null&&n!==4)||
      'claimed reserved owner lift hidden tiered entry entryId arrivalDoor plan part planOnly model draw profile edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost reconstruction'.split(' ').some(k=>h[k]))continue
    const height=temple?6.8:37.8
    const edges=[]
    for(let k=0;k<ring.length;k++){
      const [x,z]=ring[k],[u,v]=ring[(k+1)%ring.length],len=Math.hypot(u-x,v-z)
      if(len<.05)continue
      const wing=!temple&&(z+v)/2>0
      const door=temple?x< -9&&u< -9&&len>14:len>22
      edges.push({x,z,len,a:(u-x)/len,b:(v-z)/len,wing,door})
    }
    function blockedAt(x,z){
      const [p,q]=local([x,z])
      return edges.some(e=>{
        const t=(p-e.x)*e.a+(q-e.z)*e.b,d=(q-e.z)*e.a-(p-e.x)*e.b
        return t>-.12&&t<e.len+.12&&Math.abs(d)<.24&&!(e.door&&Math.abs(t-e.len/2)<1.42)
      })
    }
    function draw(B,{box,quad,ground,glassSheet}){
      const base=B.base,H=B.eave-base,cream='#e8deca',tile='#995540',metal='#383d45'
      const point=(x,z,y)=>{const [u,v]=world(x,z);return [u,base+y,v]}
      const block=(x,z,y,w,d,h,color,r=0)=>box(...point(x,z,y),w,h,d,yaw+r,color)
      const grade=(x,z)=>ground(...world(x,z))-base
      for(const {x,z,len,a,b,wing,door} of edges){
        const top=wing?25.2:H,m=len/2,wall=temple?cream:wing?'#ac644f':'#dacabb'
        const band=(t,y,w,h,d,color,offset=0)=>block(x+a*t-b*offset,z+b*t+a*offset,y,w,d,h,color,-Math.atan2(b,a))
        const floor=grade(x+a*m,z+b*m),low=Math.min(-1,floor-1,grade(x,z)-.5,grade(x+a*len,z+b*len)-.5)
        const panel=(t,w,y0,y1)=>band(t,(y0+y1)/2,w,y1-y0,.24,wall)
        const n=Math.floor(len/(temple?4:3.2)),levels=temple?1:wing?8:12
        const span=(left,right,bottom,head)=>{
          if(right-left>.0001&&head>bottom)panel((left+right)/2,right-left,bottom,head)
        }
        const at=(t,y)=>point(x+a*t,z+b*t,y)
        const frame=temple?'#fff3d8':metal
        band(m,top,len+.14,.22,.47,temple?tile:metal)
        if(door){
          for(const sign of [-1,1])band(m+sign*1.62,floor+1.35,.19,2.7,.72,cream)
          band(m,floor+.03,3.15,.09,2.2,'#b8afa1')
        }
        for(let l=0;l<levels;l++){
          const bottom=l?l*3.15:low,head=l===levels-1?top:(l+1)*3.15
          const openings=[]
          if(door&&!l)openings.push({t:m,w:3.1,entry:true})
          for(let k=0;k<n;k++){
            const t=(k+.5)*len/n
            if(door&&Math.abs(t-m)<2.55&&l<2)continue
            openings.push({t,w:temple?1.45:1.67})
          }
          let cursor=0
          for(const {t,w,entry} of openings.sort((u,v)=>u.t-v.t)){
            const left=t-w/2,right=t+w/2
            span(cursor,left,bottom,head)
            cursor=right
            const sill=temple?Math.min(floor+1.47,head-3.55):l?bottom+.64:Math.min(floor+.64,head-2.2)
            const spring=entry?Math.min(floor+2.7,head-(temple?1.56:0)):sill+(temple?2.65:2.06)
            if(!entry){
              span(left,right,bottom,sill)
              glassSheet(at(left,sill),at(right,sill),spring-sill+(temple?w/2:0))
              for(const side of [left,right])band(side,(sill+spring)/2,.075,spring-sill,.2,frame)
              band(t,sill,w+.14,.09,.36,frame)
              band(t,(sill+spring)/2,.045,spring-sill,.08,frame)
              band(t,spring-.54,w,.055,.09,frame)
            }
            if(temple){
              const count=entry?32:16,step=w/count
              for(let k=0;k<count;k++){
                const u=(k+.5)*2/count-1,y=spring+w/2*Math.sqrt(1-u*u)
                panel(t+w*u/2,step,y,head)
                band(t+w*u/2,y+.05,step,.11,entry?.68:.29,entry?'#cab89e':frame)
              }
            }else{
              span(left,right,spring,head)
              if(!entry)band(t,spring,w,.075,.2,metal)
            }
          }
          span(cursor,len,bottom,head)
        }
      }
      // Roof decks follow concave edges, split at the low wing.
      const cuts=[...new Set([...ring.map(p=>p[1]),-5])].sort((a,b)=>a-b)
      for(let k=1;k<cuts.length;k++){
        const lo=cuts[k-1],hi=cuts[k],mid=(lo+hi)/2
        const at=edges.filter(e=>(e.z>mid)!==(e.z+e.b*e.len>mid))
          .map(e=>z=>e.x+(z-e.z)*e.a/e.b).sort((a,b)=>a(mid)-b(mid))
        const y=!temple&&mid> -5?25.2:H
        for(let t=1;t<at.length;t+=2){
          const L=at[t-1],R=at[t]
          for(let level=0;level<y-.1;level+=3.15){
            if(temple&&level>0)break
            const h=level||grade((L(mid)+R(mid))/2,mid)-.04
            quad(point(L(lo),lo,h),point(L(hi),hi,h),point(R(hi),hi,h),point(R(lo),lo,h),'#b9ab99')
          }
          quad(point(R(lo),lo,y-.04),point(R(hi),hi,y-.04),point(L(hi),hi,y-.04),point(L(lo),lo,y-.04),cream)
          quad(point(L(lo),lo,y),point(L(hi),hi,y),point(R(hi),hi,y),point(R(lo),lo,y),temple?tile:'#989694')
        }
      }
      if(temple){
        // Bowditch runs along the west edge. Face the gable and oculus west.
        for(const side of [-1,1]){
          const e=-19+side*10.65
          const roof=[point(-12.1,e,H),point(-.75,e,H),point(-.75,-19,H+2.3),point(-12.1,-19,H+2.3)]
          quad(...(side<0?roof.reverse():roof),tile)
          const x=side<0?-11.75:-1.05,apex=point(x,-19,H+2.3)
          if(side>0)quad(point(x,-29.55,H),point(x,-8.45,H),apex,apex,cream)
          else{
            // Round clerestory inferred from the west elevation.
            glassSheet(point(x,-19.55,H+.45),point(x,-18.45,H+.45),1.1)
            for(const sign of [-1,1]){
              const edge=-19+sign*.55
              quad(point(x,edge,H),point(x,-19+sign*10.55,H),point(x,edge,H+2.18),point(x,edge,H+2.18),cream)
            }
            for(let i=0;i<22;i++){
              const z=(i-10.5)*.05,r=Math.sqrt(.55*.55-z*z)
              block(x,-19+z,H+(1-r)/2,.18,.05,1-r,cream)
              const peak=2.3-.218*Math.abs(z)
              block(x,-19+z,H+(peak+1+r)/2,.18,.05,peak-1-r,cream)
            }
          }
        }
        block(-6.4,-19,H+2.3,11.4,.23,.18,"#713c30")
        for(const z of [-26,-12]){
          const y=grade(-13.3,z)
          block(-13.3,z,y+.16,1.2,3,.32,"#ad8064")
          for(let k=0;k<6;k++)block(-13.3,z-1.2+k*.48,y+.52,.82,.53,.62+.13*Math.sin(k),k%2?"#536839":"#637943")
        }
      }else{
        // Inferred court path and beds outside the entrance.
        for(let k=0;k<42;k++){
          const x=-121+k,z=3+Math.sin(k*.12)*1.3
          block(x,z,grade(x,z)+.06,1.03,2.8,.13,"#cdbea7")
          if(k%10<6){
            const y=grade(x,z+2)
            block(x,z+2,y+.17,1.02,1.1,.34,"#96674b")
            for(let j=-1;j<=1;j++)block(x+j*.3,z+2,y+.52,.42,.8,.54+.18*Math.sin(j+k),j?"#567338":"#78874a")
          }
        }
        block(-68,-5,31.5,18,.28,12.6,"#cbbba7")
        for(let x=-119;x< -47;x+=20)block(x,-18,H+.7,10,7,1.4,"#77797a")
      }
    }
    replaceDefault(cell,h,{id,height,draw,blockedAt})
  }
}
