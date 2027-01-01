// © OpenStreetMap contributors, Durant ways 308184300 and 308184303.
// Esri World Imagery 37.86627,-122.26030. FPCB Plaza1-1920, Plaza2-scaled.
// Street and rear openings, roof heights and inaccessible lower floors inferred.
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const cells=[...data.cells.values()]
  const houses=[...new Set(cells.flatMap(c=>c.houses))]
  const [X,Z]=frame.position(37.8665504,-122.2607911)
  const [U,V]=frame.position(37.8665959,-122.2604164)
  const yaw=Math.atan2(Z-V,U-X),C=Math.cos(yaw),S=Math.sin(yaw)
  const local=([x,z])=>[(x-X)*C-(z-Z)*S,(x-X)*S+(z-Z)*C]
  for(const way of [308184300,308184303]){
    const hall=way===308184303,id='southside/first-pres/'+way
    // Runtime vector tiles can omit the OSM ID and simplify short edges.
    const coords=hall?[-7356,-11818,-6976,-8706,-8112,-8485,-8491,-11597]:
      [-6169,-7182,-5147,-7381,-5120,-7156,-3162,-7538,-3736,-12261,-3507,-12306,-3643,-13430,-3872,-13385,-3968,-14178,-4041,-14164,-4496,-17911,-7404,-17344,-6948,-13598,-5927,-13797,-5884,-13445,-7262,-13176,-7407,-14377,-9089,-14050,-9370,-16361,-8855,-16461,-8738,-15501,-7824,-15679,-8203,-18798,-11495,-18156,-10689,-11520,-7144,-12211,-6360,-12364,-6424,-12888,-6060,-12959,-5991,-12436,-5767,-12480,-5463,-12539,-5077,-9365,-6515,-9085,-6481,-8803,-6725,-8755,-6612,-7830,-6368,-7878,-6281,-7160]
    const ring=[]
    for(let k=0;k<coords.length;k+=2)
      ring.push(local(frame.position(37.867+coords[k]/1e7,-122.259+coords[k+1]/1e7)))
    const fits=(r,s)=>r.every(([x,z])=>s.some(([a,b],i)=>{
      const [u,v]=s[(i+1)%s.length],dx=u-a,dz=v-b
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
      return Math.hypot(x-a-t*dx,z-b-t*dz)<1.35
    }))
    const matches=houses.filter(h=>{
      if(h.rim?.length!==1||!h.rim[0].length||Math.abs(h.x-X)>130||Math.abs(h.z-Z)>130)return false
      const r=h.rim[0].map(local)
      return fits(r,ring)&&fits(ring,r)
    })
    if(matches.length!==1)continue
    const h=matches[0],cell=cells.find(c=>c.houses.includes(h))
    if(h.hold||preserved(h)||
      ![4,undefined,null].includes(h.detailTier)||![4,undefined,null].includes(h.coverageTier)||
      h.authored||h.campusArt||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||
      h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
      h.entryId||h.entry||h.arrivalDoor||h.doors?.length||h.claimed||h.reserved||h.owner||
      h.hidden||h.lift||h.tiered||h.reconstruction||h.plan)continue
    if(!hall)ring.reverse()
    const edges=ring.map(([x,z],k)=>{
      const [u,v]=ring[(k+1)%ring.length],w=Math.hypot(u-x,v-z)
      const c=(u-x)/w,s=(v-z)/w
      const north=hall&&z<40&&w>24
      const arcade=!hall&&Math.abs(z-17.8)<.6&&w>26
      const east=!hall&&Math.abs(x-73.2)<.7&&w>15&&w<17
      const nave=!hall&&x<1&&u<1&&w>30&&z<34&&v<34
      const westWalk=!hall&&Math.abs(x-45)<.25&&Math.abs(u-45)<.25&&Math.abs(w-8.8)<.3
      const door=westWalk||north||arcade||east||nave||(!hall&&z>75&&w>50)
      return {x,z,w,c,s,north,arcade,east,nave,door}
    })
    const height=hall?10.8:12.6
    function blockedAt(x,z){
      const [a,b]=local([x,z])
      for(const e of edges){
        const t=(a-e.x)*e.c+(b-e.z)*e.s,d=(b-e.z)*e.c-(a-e.x)*e.s
        if(d>-.18&&d<.24&&t>-.07&&t<e.w+.07&&
           !(e.door&&Math.abs(t-e.w/2)<1.46))return true
      }
      return false
    }
    function draw(b,{box,quad}){
      const H=b.eave-b.base
      const p=(x,z,y)=>[X+C*x+S*z,b.base+y,Z-S*x+C*z]
      function slab(x,z,y,w,d,h,color,r=0){box(...p(x,z,y),w,h,d,yaw+r,color)}
      const plaster='#ba6d58',ivory='#e5d9bb',roof='#eeeae0',glass='#344953',bronze='#543b31'
      const wall=hall?'#805035':plaster,slate='#434343'
      for(const {x,z,w,c,s,north,arcade,east,nave,door} of edges){
        function band(t,d,y,width,depth,h,col){
          slab(x+c*t-s*d,z+s*t+c*d,y,width,depth,h,col,-Math.atan2(s,c))
        }
        const mid=w/2
        if(door){
          for(const side of [-1,1]){
            band(mid+side*(w+3.1)/4,.1,H/2,(w-3.1)/2,.2,H,wall)
            band(mid+side*1.54,.68,1.6,.12,1.36,3.2,bronze)
          }
          band(mid,.1,(H+3.2)/2,3.1,.2,H-3.2,wall)
          band(mid,.63,3.18,3.1,1.32,.16,ivory)
          band(mid,-.85,3.43,nave?10:4,2,.2,bronze)
        }else band(mid,.1,H/2,w+.02,.2,H,wall)
        band(mid,0,H-.41,w,.29,.77,hall?bronze:ivory)
        band(mid,0,H,w+.1,.62,.14,hall?slate:roof)
        if(w<3)continue
        const count=east?5:arcade?7:nave?9:Math.max(1,Math.floor(w/(hall?4:4.4)))
        const pitch=w/count
        for(let k=0;k<count;k++){
          const t=pitch*(k+.5),wide=pitch*(nave?.28:hall?.69:.62)
          for(let f=0;f<(nave?1:3);f++){
            if(door&&!f&&Math.abs(t-mid)<1.6+wide*.5)continue
            const y=nave?6.5:hall?1.45+f*3.54:1.88+f*3.84
            const high=nave?7.2:hall?1.88:2.56
            band(t,-.04,y,wide+.19,.1,high+.18,hall?ivory:bronze)
            band(t,-.105,y,wide,.04,high,glass)
            band(t,-.14,y+high*.24,wide,.055,.075,hall?ivory:bronze)
            if(!nave)band(t,-.15,y,.085,.07,high,hall?ivory:bronze)
            if((arcade&&k>=2&&k<=5||east&&k>0&&k<4)&&f){
              band(t,-.42,y-1.57,wide+.38,.9,.62,ivory)
              band(t,-.83,y-.39,wide+.36,.08,.075,slate)
              for(let m=-4;m<=4;m++)band(t+m*wide/9,-.83,y-.85,.04,.05,.9,slate)
            }
          }
        }
        if(arcade){
          band(mid,-1.2,3.73,w,2.6,.62,plaster)
          for(let k=0;k<=count;k++){
            band(k*pitch,-2.15,1.75,.47,.52,3.5,plaster)
            band(k*pitch,-2.15,.43,.51,.56,.86,ivory)
          }
        }
      }
      if(hall){
        // Projecting shingled cross gable and sheltered plaza entry.
        const center=61.85
        const face=(x,y)=>p(x,38.85,y)
        const L=face(center-4.8,10.6),R=face(center+4.8,10.6),T=face(center,13.85)
        quad(L,R,T,T,'#805035')
        slab(center,39.1,8.28,9.6,.52,4.7,'#75422b')
        for(let i=-2;i<=2;i++){
          const x=center+i*1.47
          slab(x,38.8,8.45,1.38,.13,2.39,ivory)
          slab(x,38.71,8.45,1.18,.09,2.19,glass)
          for(const y of [7.98,8.94])slab(x,38.63,y,1.19,.07,.068,ivory)
        }
        for(const side of [-1,1]){
          const x=center+side*4.99
          quad(p(x,38.46,10.44),p(center,38.46,13.99),p(center,45.95,14.15),p(x,39.6,10.8),slate)
          quad(p(x,38.45,10.44),p(center,38.45,13.99),p(center,38.45,13.74),p(x,38.45,10.19),ivory)
          quad(p(center+side*2.28,36.58,3.65),p(center,36.58,4.94),p(center,39.67,4.94),p(center+side*2.28,39.67,3.65),slate)
          slab(center+side*1.79,36.96,1.82,.19,.21,3.64,ivory)
        }
        const a=47.6,b=76.1,n=39.15,s=52.7,m=45.95
        for(const z of [n,s]){
          quad(p(a,z,H),p(a,m,H+3.35),p(b,m,H+3.35),p(b,z,H),slate)
        }
        for(const x of [48,75.7])quad(p(x,n,H),p(x,m,H+3.35),p(x,s,H),p(x,s,H),wall)
        slab(61.85,m,H+3.35,28.6,.26,.2,bronze)
        for(const side of [-1,1]){
          slab(61.85+side*1.77,38.18,1.58,.16,.17,3.16,ivory)
          for(let j=0;j<6;j++)slab(61.85+side*1.61,36.95+j*.39,.07*(j+1),.35,.4,.14*(j+1),ivory)
        }
        return
      }
      // Exact concave roof cut at each pair of footprint crossings.
      const cuts=[...new Set(ring.map(p=>p[1]))].sort((a,b)=>a-b)
      for(let k=1;k<cuts.length;k++){
        const lo=cuts[k-1],hi=cuts[k],mid=(lo+hi)/2
        const lines=edges.filter(e=>(e.z>mid)!==(e.z+e.s*e.w>mid))
          .map(e=>z=>e.x+(z-e.z)*e.c/e.s).sort((a,b)=>a(mid)-b(mid))
        for(let n=0;n+1<lines.length;n+=2){
          const l=lines[n],r=lines[n+1]
          quad(p(l(lo),lo,H),p(l(hi),hi,H),p(r(hi),hi,H),p(r(lo),lo,H),roof)
        }
      }
      const rim=[[-.4,-.4],[-.4,33.1],[33.7,33.1],[33.7,-.4]]
      const inner=[[5,5],[5,27.7],[28.3,27.7],[28.3,5]]
      for(let k=0;k<4;k++){
        const j=(k+1)%4
        quad(p(...rim[k],H),p(...rim[j],H),p(...inner[j],H+4.3),p(...inner[k],H+4.3),'#ac7964')
      }
      slab(16.65,16.35,H+4.98,23.3,22.7,1.42,'#8d9590')
      slab(16.65,16.35,H+5.74,23.65,23,.19,roof)
      slab(45.3,7.1,H+1.05,8.2,18.3,2.1,ivory)
      slab(45.3,7.1,H+2.17,8.6,18.7,.16,roof)
      for(const [x,z,w,rows] of [[35.6,56.3,10,16],[9.6,70.3,27,3],[14.7,61,17,4],[-5,57,10,12]]){
        for(let j=0;j<rows;j++)slab(x,z+(j-(rows-1)/2)*1.85,H+.24,w,1.64,.23,'#495759')
      }
      slab(59,28.5,.025,27.8,21,.05,'#b9a48c')
      for(const x of [47,51,55,63,67,71]){
        slab(x,20.8,.39,.92,.92,.78,'#ae775a')
        for(let k=0;k<5;k++)slab(x+.31*Math.sin(k*2.51),20.8+.31*Math.cos(k*2.51),1.01+(k%2)*.15,.46,.5,.58,'#647043',k)
      }
      for(const x of [49,71]){
        slab(x,36,.38,3.7,1.1,.76,ivory)
        slab(x,36,.94,3.5,1,.48,'#576f40')
      }
    }
    const result=replaceDefault(cell,h,{id,height,draw,blockedAt})
    result.pitched=false
  }
}
