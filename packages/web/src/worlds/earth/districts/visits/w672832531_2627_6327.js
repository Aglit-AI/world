// © OpenStreetMap contributors, ODbL. Dana Street, March 2025 Street View
// (220° and 263°) and Esri World Imagery. Heights and rear fenestration inferred.
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'

const stock=h=>h.unknown&&!h.levels&&!preserved(h)&&!h.doors?.length&&
  [h.detailTier,h.coverageTier].every(t=>t==null||t===4)&&
  !'authored model campusArt draw claimed owner reserved hidden part plan edited planOnly colonnade mappedCanopy mappedPost reconstruction profile surveyHeight tiered lift roofHeight shape entryId reviewedShell residence entry arrivalDoor'.split(' ').some(k=>h[k])

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const cells=[...data.cells.values()]
  const houses=[...new Set(cells.flatMap(c=>c.houses))]
  for(const [way,a,b,c,d] of [[672832531,-4984,-22231,-5700,-22093],[672832532,-6673,-21861,-7186,-21762]]){
    const north=way===672832531,id='dana/residential/'+way
    const pos=(p,q)=>frame.position(37.867+p/1e7,-122.259+q/1e7)
    const [x,z]=pos(a,b),[u,v]=pos(c,d),W=Math.hypot(u-x,v-z)
    const C=(u-x)/W,S=(v-z)/W
    // Local X south along Dana, local Z west into the lot.
    const local=([p,q])=>[(p-x)*C+(q-z)*S,(q-z)*C-(p-x)*S]
    const matches=houses.filter(h=>h.rim?.length===1&&h.rim[0].some((p,k,r)=>{
      const [m,n]=local(p),[s,t]=local(r[(k+1)%r.length])
      return Math.abs(n)<.55&&Math.abs(t)<.55&&Math.min(Math.abs(m)+Math.abs(s-W),Math.abs(s)+Math.abs(m-W))<1
    }))
    if(matches.length!==1||!stock(matches[0])||cells.some(c=>c.sites?.some(s=>s.id===id)))continue
    const h=matches[0],cell=cells.find(c=>c.houses.includes(h))
    if(h.id!=null&&String(h.id)!==String(way))continue
    const ring=h.rim[0].map(local),height=north?8.5:6.15
    const door=north?3.05:-1.45,front=north?0:7.52
    function blockedAt(px,pz){
      const [m,n]=local([px,pz])
      if(Math.abs(m-door)<.88&&n<front+1.6)return false
      if(!north&&Math.abs(m-W/2)<2.22&&n<1.5)return false
      return ring.some(([p,q],k)=>{
        const [s,t]=ring[(k+1)%ring.length],dx=s-p,dz=t-q
        const f=Math.max(0,Math.min(1,((m-p)*dx+(n-q)*dz)/(dx*dx+dz*dz)))
        return Math.hypot(m-p-dx*f,n-q-dz*f)<.15
      })
    }
    function draw(B,{box,quad}){
      const Y=B.base,H=B.eave-Y,angle=-Math.atan2(S,C)
      const pt=(m,n,y)=>[x+C*m-S*n,Y+y,z+S*m+C*n]
      const slab=(m,n,y,w,l,r,color,turn=0)=>box(...pt(m,n,y),w,r,l,angle+turn,color)
      const white='#eee6d2',ink='#363435',glass='#45535b',roof='#53545a'
      const wall=north?'#96959d':'#905e43',base=north?'#85828a':'#beafa0'
      const face=(a,b,c,d,col)=>quad(pt(...a),pt(...b),pt(...c),pt(...d),col)
      function gable(m,n,w,l,y,rise,side=false,col=roof){
        const p=(s,t,h)=>side?[m-t,n+s,h]:[m+s,n+t,h]
        for(const sign of [-1,1]){
          const edge=sign*w/2
          face(p(edge,-l/2,y),p(edge,l/2,y),p(0,l/2,y+rise),p(0,-l/2,y+rise),col)
          const end=sign*l/2
          face(p(-w/2,end,y),p(w/2,end,y),p(0,end,y+rise),p(0,end,y+rise),wall)
          for(const s of [-1,1])face(p(s*w/2,end,y),p(0,end,y+rise),p(0,end,y+rise-.18),p(s*w/2,end,y-.18),white)
        }
      }
      for(let k=0;k<ring.length;k++){
        const [p,q]=ring[k],[s,t]=ring[(k+1)%ring.length]
        const len=Math.hypot(s-p,t-q),A=(s-p)/len,D=(t-q)/len
        const piece=(a,b,y,w,l,r,col)=>slab(p+A*a+D*b,q+D*a-A*b,y,w,l,r,col,-Math.atan2(D,A))
        const band=(y,r,col,depth=.16)=>piece(len/2,0,y,len+.04,depth,r,col)
        const street=Math.abs(q)<.25&&Math.abs(t)<.25
        const entry=north?street:Math.abs(q-front)<.25&&Math.abs(t-front)<.25
        if(entry||street){
          const mid=((entry?door:W/2)-p)/A,half=entry ? .94 : 2.29
          for(const [lo,hi] of [[0,mid-half],[mid+half,len]])if(hi>lo)piece((lo+hi)/2,0,1.5,hi-lo,.19,3,base)
          for(const sign of [-1,1])piece(mid+sign*half,-.63,1.5,.12,1.25,3,white)
          piece(mid,-1.27,1.5,half*2,.12,3,entry?ink:'#c4bfb5')
          if(entry){
            piece(mid,-1.18,1.72,1.18,.09,2.56,'#665449')
            piece(mid,-1.12,2.17,.85,.04,1.05,glass)
          }else for(let y=.38;y<3;y+=.39)piece(mid,-1.18,y,4.48,.055,.035,'#87837a')
        }else band(1.5,3,base)
        band((3+H)/2,H-3,wall)
        band(H-.12,.24,white,.46)
        band(north?4.65:3.04,.18,north?white:ink,.27)
        if(north)band(1.14,.12,white,.23)
        const count=Math.max(1,Math.round(len/2.55))
        for(const y of north?[2.91,6.51]:[1.55,4.62]){
          if(len<1.8||y<3&&(street||entry&&!north))continue
          const panes=north&&street?[1.05,3.04,5.12,7.04]:Array.from({length:count},(_,i)=>len*(i+.5)/count)
          for(const a of panes){
            const w=north?1.03:Math.min(1.63,len/count-.35),r=north?2.03:1.34
            piece(a,.115,y,w+.22,.11,r+.21,white)
            piece(a,.184,y,w,.045,r,glass)
            piece(a,.22,y+.17,w,.05,.065,white)
            piece(a,.22,y,.055,.05,r,white)
            piece(a,.19,y-r/2-.1,w+.34,.25,.12,white)
          }
        }
      }
      if(north){
        gable(W/2,7.68,W+.54,16.1,H,3.72)
        gable(1.3,8.82,5.12,6.16,H,2.35,true)
        gable(6.52,7.47,5.06,5.68,H,2.3,true)
        slab(6.5,10.4,H+1.25,.65,.85,3.45,'#80594b')
        slab(6.5,10.4,H+3,.79,.99,.16,ink)
        slab(4,-.415,H+1.24,1.26,.13,2.16,white)
        slab(4,-.49,H+1.22,1.03,.05,1.91,glass)
        slab(4,-.52,H+1.25,1.05,.04,.09,white)
        // Raised veranda and the two projecting sash bays.
        for(const m of [1.02,6.93]){
          slab(m,-.48,2.9,1.82,1.12,3.32,wall)
          slab(m,-1.06,2.94,1.46,.16,2.32,white)
          slab(m,-1.16,2.94,1.23,.05,2.08,glass)
          slab(m,-1.2,3.39,1.24,.04,.08,white)
          slab(m,-1.21,2.94,.07,.04,2.09,white)
        }
        slab(3.95,-.68,1.16,4.12,1.72,.2,'#635f5a')
        slab(4,-.75,4.6,7.93,1.75,.25,white)
        for(const m of [1.96,4.3,5.94]){
          slab(m,-1.4,2.88,.16,.17,3.4,white)
          slab(m,-1.4,4.32,.35,.35,.23,white)
        }
        for(let i=0;i<7;i++)slab(door,-1.64-i*.28,(7-i)*.09,2.07,.29,(7-i)*.18,ink)
        for(const y of [4.83,8.68]){
          slab(4,-.99,y,3.72,1.18,.11,'#bdb8aa')
          slab(4,-1.54,y+.91,3.75,.05,.06,white)
          for(let i=0;i<=14;i++)slab(2.18+.26*i,-1.54,y+.47,.034,.04,.92,white)
        }
        for(const m of [3.64,4.33])slab(m,-1.63,6.78,.048,.05,3.92,white)
        for(let i=0;i<14;i++)slab(4,-1.64,4.96+i*.275,.72,.044,.044,white)
        // Open porch spandrels and exterior flight on the Channing side.
        for(const m of [1.96,4.3,5.94])for(const side of [-1,1]){
          for(let k=0;k<6;k++){
            const t=k*Math.PI/12,u=(k+1)*Math.PI/12
            const arc=(a,r)=>[m+side*(.73-r*Math.cos(a)),-1.5,3.7+r*Math.sin(a)]
            face(arc(t,.65),arc(u,.65),arc(u,.75),arc(t,.75),white)
          }
        }
        for(let k=0;k<18;k++){
          const n=.35+k*.267,y=1.26+k*.19
          slab(-.66,n,y,1.21,.28,.12,ink)
          slab(-1.24,n,y+.47,.055,.055,.97,white)
          slab(-1.24,n,y+.97,.085,.32,.085,white)
        }
        slab(-.66,5.52,4.62,1.33,1.42,.17,white)
        for(const m of [2,4.12]){
          slab(m,-3.21,.56,.32,.36,1.11,wall)
          slab(m,-3.21,1.15,.4,.44,.12,white)
        }
        slab(door,-4.68,.025,2.1,2.58,.05,'#a39a90')
        for(const m of [.55,5.98,7.24]){
          slab(m,-3.18,.08,1.3,2.24,.15,'#594737')
          for(let k=0;k<7;k++)slab(m+.4*Math.sin(k*2),-4+k*.27,.27,.48,.41,.38+.16*Math.cos(k),'#496038',k)
        }
      }else{
        slab(2.88,11.77,H,5.99,23.73,.18,'#d9d6cf')
        slab(-2.6,13.4,H,5.45,11.97,.18,'#d9d6cf')
        for(const [m,n,l] of [[2.88,2.93,6.18],[-2.59,10.71,6.61],[2.88,21,5.39]])
          gable(m,n,6.04,l,H+.13,1.08,false,'#695751')
        for(let i=0;i<18;i++)slab(2.88,-.095,3.21+i*.153,5.76,.054,.041,i%2?'#774832':'#82553d')
        slab(-1.45,3.61,.032,1.92,7.71,.06,'#ada294')
        slab(2.88,-2.01,.025,5.46,4,.05,'#99938f')
        for(const n of [.6,2.2,3.8,5.4,7])slab(-4.94,n,.52,.11,.11,1.04,'#77543e')
        slab(-4.94,3.8,.92,.09,6.5,.1,'#77543e')
        for(let k=0;k<8;k++)slab(-4.28,k*.82,.31,.91,.84,.57+.17*Math.sin(k),'#56683f',k)
      }
    }
    const installed=replaceDefault(cell,h,{id,height,draw,blockedAt})
    installed.levels=2
    installed.pitched=false
    // Canopies visible on Dana and along the north walk. Keep mapped trees
    // and leave the porch, garage apron and side entry clear.
    for(const [m,n,size] of north?[[7.64,-4.5,10.6],[-2.6,4.5,7.6],[-2.9,13.4,9.1]]:[[-.64,-3.85,12.3],[-4.22,5.69,8.1]]){
      const X=x+C*m-S*n,Z=z+S*m+C*n
      const target=data.cells.get(Math.floor(X/128)+','+Math.floor(Z/128))??cell
      if(!target.trees||cells.some(c=>c.trees?.some(([a,b])=>Math.hypot(a-X,b-Z)<3.3)))continue
      target.trees=[...target.trees,[X,Z,'mapped',{kind:'tree_round_a',height:size,evergreen:false}]]
    }
  }
}
