// EFTO-4301. OFM 20261227, Esri World Imagery, Google March 2025 WLLJ7cnMX7e902P515hlkw.
// Estimates: heights, rear and side openings, parapets, recesses and planting dimensions.
import {installed,replaceDefault} from '../outline.js'
const plans=[
 [[3469,3487],[3471,3498],[3467,3499],[3471,3522],[3475,3522],[3477,3537],[3470,3538],[3462,3539],[3462,3538],[3447,3540],[3446,3535],[3444,3536],[3441,3518],[3455,3516],[3455,3513],[3447,3514],[3442,3491],[3453,3488],[3455,3489],[3457,3487]],
 [[3501,3503],[3504,3524],[3497,3525],[3498,3527],[3480,3530],[3476,3507]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 plans.forEach((plan,k)=>{
  const points=plan.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==plan.length)continue
   const r=points.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(x-u,z-v)<.32))
   if(r.every(Boolean)&&new Set(r).size===r.length)hits.push({cell,h,r})
  }
  if(hits.length!==1)return
  const [{cell,h,r}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||
   h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||
   h.interiorMap||h.rooms?.length||h.front?.entrance!=null||h.doors?.length||h.reconstruction||h.residence||
   h.mappedEntry||h.outlets?.length||h.anchor||h.measured||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const id='leConte42625-'+plan[0].join('-'),height=k?9.55:11.8
  const edges=r.map(([x,z],n)=>{
   const [u,v]=r[(n+1)%r.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
   const pt=(s,d)=>[x+a*s+b*d,z+b*s-a*d]
   return {n,x,z,a,b,L,pt,door:n===(k?1:8)}
  })
  function blockedAt(x,z){
   return edges.some(e=>{
    const s=(x-e.x)*e.a+(z-e.z)*e.b,d=(x-e.x)*e.b-(z-e.z)*e.a
    if(s<-.12||s>e.L+.12)return false
    if(e.door&&Math.abs(s-1.52)<.96)return false
    return Math.abs(d)<.18||(e.door&&d<0&&d>-1.15&&Math.abs(Math.abs(s-1.52)-1.08)<.15)
   })
  }
  function draw(B,{box,ground,tri,T}){
   const base=B.base,top=B.eave-(k?1.58:.38),wall=k?'#e4d6bf':'#b9aca3',trim=k?'#555953':'#f3eadc'
   const tile='#a25139',glass=k?'#435259':'#788691'
   const face=(a,b,c,d,color)=>{tri(a,b,c,color,true);tri(c,d,a,color,true)}
   for(const {n,L,pt,a,b,door} of edges){
    const yaw=Math.atan2(-b,a),m=L/2
    const v=(s,d,y)=>{const [x,z]=pt(s,d);return [x,y,z]}
    function put(s,d,y,w,h,t,c){
     if(Math.min(w,h,t)<=0)return
     const [x,z]=pt(s,d)
     box(x,y+h/2,z,w,h,t,yaw,c)
    }
    function windowBay(s,y,w,h,d=0,count=3){
     put(s,d+.06,y,w+.19,h+.2,.19,trim)
     put(s,d+.17,y+.08,w,h,.05,glass)
     put(s,d+.21,y-.06,w+.32,.11,.28,trim)
     for(let j=1;j<count;j++)put(s-w/2+w*j/count,d+.21,y+.07,.065,h,.06,trim)
     if(!k){
      for(let j=1;j<4;j++)put(s,d+.21,y+.08+h*j/4,w,.035,.05,trim)
      for(let j=0;j<count;j++)put(s-w/2+w*(j+.5)/count,d+.21,y+.07,.026,h,.045,trim)
     }
    }
    const low=Math.min(base,ground(...pt(0,0)),ground(...pt(L,0)))-.4
    if(door){
     const lintel=base+(k?3.15:3.7)
     put(.22,0,low,.44,top-low,.2,wall)
     put((L+2.6)/2,0,low,L-2.6,top-low,.2,wall)
     put(1.52,0,lintel,2.17,top-lintel,.2,wall)
     for(const side of [-1,1]){
      put(1.52+side*1.08,-.54,low,.14,lintel-low,1.15,trim)
      put(1.52+side*1.17,.12,low,.21,lintel-low-(k?0:1.05),.23,trim)
      put(1.52+side*.8,-1.08,base,.49,2.53,.09,'#504236')
     }
     put(1.52,-.52,lintel-.06,2.18,.1,1.18,trim)
     if(!k){
      for(let j=0;j<16;j++){
       const arc=(u,R)=>v(1.52+R*Math.cos(u*Math.PI/16),.19,lintel-1.08+R*Math.sin(u*Math.PI/16))
       face(arc(j,1.04),arc(j+1,1.04),arc(j+1,1.3),arc(j,1.3),trim)
       face(arc(j,1.04),arc(j+1,1.04),v(1.52+1.04*Math.cos((j+1)*Math.PI/16),.19,lintel),v(1.52+1.04*Math.cos(j*Math.PI/16),.19,lintel),trim)
      }
      for(const y of [base+3.92,base+7.22]){
       put(1.52,.62,y,3,.19,1.52,trim)
       put(1.52,1.3,y+.94,3,.15,.22,trim)
       for(let j=0;j<=5;j++)put(.1+j*.565,1.3,y+.18,.13,.8,.17,trim)
       windowBay(1.52,y+.18,1.62,2.35,0,2)
      }
     }else{
      put(1.52,.42,lintel,2.5,.17,1.26,tile)
      windowBay(m,base+5.94,1.4,1.24,0,2)
     }
    }else put(m,0,low,L+.08,top-low,.2,wall)
    put(m,0,top-.15,L+.12,.21,.36,k?tile:trim)
    if(!k){
     put(m,0,top,L+.07,.38,.17,wall)
     put(m,0,top+.36,L+.14,.1,.26,trim)
    }
    if(k&&n===3){
     const w=L*.69,c=L-w/2-.12
     put(c,.55,low,w,base+5.72-low,1.12,wall)
     for(const side of [-1,1]){
      const s=c+side*w*.234
      put(s,1.13,base,w*.44,2.35,.12,trim)
      put(s,1.22,base,w*.41,2.23,.05,'#c3c3bf')
      for(let j=1;j<5;j++)put(s,1.26,base+j*.44,w*.41,.024,.03,'#a8aaa8')
      const chimney=side<0?.69:L-.42
      put(chimney,-3.92,top-.2,.54,2.29,.62,wall)
      put(chimney,-3.92,top+2.08,.68,.13,.73,trim)
     }
     windowBay(c,base+3.23,2.45,1.53,1.12)
     windowBay(1.1,base+3,1.4,1.54,0,2)
     for(const s of [1.1,m,L-1.18])windowBay(s,base+5.97,1.12,1.13,0,2)
     const y=base+5.7
     tri(v(c-w/2,1.13,y),v(c+w/2,1.13,y),v(c,1.13,y+1.21),wall,true)
     for(const sign of [-1,1]){
      const s=c+sign*(w/2+.12)
      face(v(s,1.36,y),v(c,1.36,y+1.24),v(c,-.16,y+1.24),v(s,-.16,y),tile)
     }
     for(let j=0;j<10;j++){
      const d=1.1+(j+.5)*.51
      put(c,d,ground(...pt(c,d))-.055,w,.09,.54,'#b3aaa1')
     }
    }else if(!k&&[5,6,8].includes(n)){
     if(n===5){
      // Both short edges form one broad facade. Center the bay across their join.
      const c=L-.37
      windowBay(c,base+1.27,3.04,1.7)
      for(const y of [base+4.55,base+7.85]){
       put(c,.36,y-.66,2.46,3.28,.76,wall)
       put(c,.33,y-.75,2.84,.18,1,trim)
       put(c,.33,y-.52,2.65,.14,.96,trim)
       put(c,.36,y+2.16,2.84,.14,1,trim)
       windowBay(c,y,2.06,1.95,.72)
       for(const side of [-1,1]){
        const [x,z]=pt(c+side*1.34,.4)
        const angle=yaw+side*.85
        box(x,y+.97,z,.94,2.08,.15,angle,trim)
        box(x-Math.sin(angle)*.09,y+.97,z-Math.cos(angle)*.09,.79,1.88,.06,angle,glass)
       }
      }
      for(let j=0;j<8;j++)put(c-1.26+j*.36,.39,top+.23,.23,.49,.23,trim)
      put(c,.14,base+.24,.88,.55,.08,glass)
      for(let j=-2;j<=2;j++)put(c+j*.14,.2,base+.21,.04,.6,.04,trim)
     }else if(n===8){
      for(const y of [base+1.27,base+4.55,base+7.85])windowBay(5.12,y,2.67,1.77)
     }
    }else if(!door&&L>2.45){
     const count=Math.max(1,Math.floor(L/3.05))
     for(let j=0;j<count;j++)for(let floor=0;floor<3;floor++)
      windowBay(L*(j+.5)/count,base+(k?.64:1.05)+floor*(k?2.58:3.25),1.25,k?1.18:1.68,0,2)
    }
    if(door){
     for(let j=0;j<8;j++){
      const d=.2+j*.43,y=ground(...pt(1.52,d))
      put(1.52,d,y-.06,1.98,.11,.45,'#bfb3a3')
      for(const s of [.56,2.48]){
       put(s,d,y+.8,.045,.055,.46,trim)
       if(j%3===0)put(s,d,y,.045,.83,.045,trim)
      }
     }
    }
    // Rear garden canopy seen beyond the side passage. Keep the passage clear.
    if(k&&n===5){
     const s=L-1.7,d=2.15,y=ground(...pt(s,d))
     const p=(x,z,h)=>v(s+x,d+z,y+h)
     function wood(A,B,r,t){
      const point=(o,i,R)=>p(o[0]+R*Math.cos(i*Math.PI/3),o[1]+R*Math.sin(i*Math.PI/3),o[2])
      for(let i=0;i<6;i++)face(point(A,i,r),point(A,i+1,r),point(B,i+1,t),point(B,i,t),i%2?'#695441':'#564938')
     }
     wood([0,0,-.16],[.07,.03,.38],.27,.155)
     wood([.07,.03,.38],[.23,.08,3.8],.155,.056)
     for(let j=0;j<9;j++){
      const a=j*2.4,u=Math.sin(a),w=Math.cos(a),h=1.62+j*.24
      const joint=[.78*u+.16,.78*w,h+.86]
      wood([.07+.16*(h-.38)/3.42,.03+.05*(h-.38)/3.42,h],joint,.07,.042)
      for(let l=-1;l<2;l++){
       const x=joint[0]+u*.53+w*l*.49,z=joint[1]+w*.53-u*l*.49,b=h+1.64+.26*l
       wood(joint,[x,z,b],.042,.012)
       for(let m=0;m<23;m++){
        const angle=m*2.4+j,R=.24+.54*Math.abs(Math.sin(m*4)),X=x+Math.cos(angle)*R,Z=z+Math.sin(angle)*R,Y=b+.63*Math.sin(m*2)
        tri(p(x,z,b),p(X,Z,Y),p(X-.22*Math.sin(angle),Z+.22*Math.cos(angle),Y+.15),['#495a33','#64753b','#526232','#768348'][m%4],true)
       }
      }
     }
    }
    function bed(c,d,w,depth,h){
     const y=ground(...pt(c,d))
     put(c,d,y-.06,w,.22,depth,'#80684d')
     put(c,d+depth/2,y-.09,w,.35,.15,k?'#e4dace':'#ae9d86')
     const columns=Math.max(1,Math.round(w*1.7)),rows=Math.ceil(depth/1.25)
     for(let j=0;j<columns*rows;j++){
      const s=c-w/2+(j%columns+.5)*w/columns,z=d-depth/2+(Math.floor(j/columns)+.5)*depth/rows+.13*Math.sin(j*4)
      if(k&&j%3===0){
       const foot=ground(...pt(s,z))
       for(let b=0;b<5;b++){
        const u=s+.25*Math.sin(2.4*b),v0=z+.23*Math.cos(2.4*b),y=foot+.4+h*(.25+.27*Math.sin(4*b))
        for(let t=0;t<14;t++){
         const a=t*2.4+b,r=.15+.27*Math.abs(Math.sin(t*7)),x=u+r*Math.sin(a),q=v0+r*Math.cos(a)
         tri(v(u,v0,y-.22),v(x,q,y+.24*Math.sin(t)),v(x+.19*Math.cos(a),q-.19*Math.sin(a),y+.16),['#41552d','#526737','#758042'][t%3],true)
        }
       }
      }
      const root=ground(...pt(s,z))+.12
      for(let t=0;t<19;t++){
       const a=t*2.4+j,l=.19+.32*Math.abs(Math.cos(t*17)),u=Math.cos(a),b=Math.sin(a)
       const tip=v(s+l*u,z+l*b,root+h*(.45+.55*Math.sin(t*3)**2))
       tri(v(s,z,root),v(s+.26*u-.12*b,z+.26*b+.12*u,root+h*.44),tip,['#677443','#556638','#808348','#415835'][t%4],true)
       if(t===8&&j%2===0)tri(tip,v(s+l*u+.09,z+l*b,tip[1]+.14),v(s+l*u-.1,z+l*b+.07,tip[1]+.08),'#d27e39',true)
      }
     }
    }
    if(!k&&n===8)bed(4.98,1.09,4.25,1.72,.64)
    if(!k&&n===6)bed(m,1.17,L,1.8,.72)
    if(!k&&n===5)bed(m,1.14,L,1.7,.82)
    if(k&&n===3){bed(1.12,2.69,2.14,4.8,1.23);bed(L+.46,2.63,.85,4,.83)}
   }
   const at=([x,z],y=top)=>[x,y,z]
   for(const ix of T.ShapeUtils.triangulateShape(r.map(([x,z])=>new T.Vector2(x,z)),[]))
    tri(...ix.map(i=>at(r[i])),k?'#7c4738':'#e1ded5',true)
   if(k){
    const ridge=(i,j)=>[(r[i][0]+r[j][0])/2,B.eave,(r[i][1]+r[j][1])/2]
    const l=ridge(4,5),u=ridge(0,1)
    face(at(r[5]),at(r[0]),u,l,'#823f33')
    face(at(r[4]),at(r[1]),u,l,tile)
    tri(at(r[0]),at(r[1]),u,wall,true)
    tri(at(r[4]),at(r[5]),l,wall,true)
    tri(at(r[4]),at(r[3]),at(r[1]),tile,true)
   }
  }
  replaceDefault(cell,h,{id,height,draw,blockedAt})
 })
}
