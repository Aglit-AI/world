// Telegraph west side. OSM contributors (ODbL), Google aerial and March 2025
// Street View at 2464. Rear finishes, heights, door positions and roof plant inferred.
import {installed,replaceDefault} from '../outline.js'

// North and south ends of the street wall, then opposite corners.
// Offsets in ten-millionths of a degree from 37.865, -122.259.
const sites=[
  [37060781,8.1,[[8641,2747],[6982,3098],[6542,-248],[8901,-498]],'#725142',4],
  [37060784,10.4,[[6982,3098],[5664,3515],[5206,34],[6542,-248]],'#d5ae69',2],
  [37060777,14,[[5664,3515],[4683,3651],[4236,234],[5206,34]],'#dcc7b0',1]
]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  for(const [way,height,points,wall,bays] of sites){
    const anchors=points.map(([a,b])=>frame.position(37.865+a/1e7,-122.259+b/1e7))
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length===1&&anchors.every(([x,z])=>h.rim[0].some(([u,v])=>Math.hypot(x-u,z-v)<1.1)))hits.push({cell,h})
    }
    if(hits.length!==1)continue
    const [{cell,h}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
      h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
      h.entryId||h.entry||h.doors?.length||h.physicsDoors?.length||h.arrivalDoor||h.front?.entrance!=null||
      h.claimed||h.reserved||h.reconstruction||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const ring=h.rim[0],wood=bays===4,books=bays===1
    const nearest=([x,z])=>ring.reduce((p,q)=>Math.hypot(q[0]-x,q[1]-z)<Math.hypot(p[0]-x,p[1]-z)?q:p)
    const [start,end]=anchors.map(nearest)
    function edge([x,z],[u,v]){
      const L=Math.hypot(u-x,v-z),c=(u-x)/L,s=(v-z)/L
      return {x,z,c,s,L,along:(X,Z)=>(X-x)*c+(Z-z)*s,out:(X,Z)=>(X-x)*s-(Z-z)*c}
    }
    const front=edge(start,end)
    if(front.s<.9||front.L<9)continue
    const edges=[front]
    for(let n=0;n<ring.length;n++){
      const p=ring[n],q=ring[(n+1)%ring.length]
      if(Math.abs(front.out(...p))<1.55&&Math.abs(front.out(...q))<1.55&&
        [p,q].every(v=>front.along(...v)>-.5&&front.along(...v)<front.L+.5))continue
      if(Math.hypot(p[0]-q[0],p[1]-q[1])>.01)edges.push(edge(p,q))
    }
    const pitch=front.L/bays
    const doors=wood?[pitch*.5]:books?[pitch*.69]:[pitch*.5,pitch*1.5]
    function blockedAt(x,z){
      const t=front.along(x,z),d=front.out(x,z)
      if(wood&&Math.abs(d-1.55)<.39&&[pitch*1.1,pitch*3.35].some(a=>Math.abs(t-a)<.53))return true
      if(d<.1&&d>-.85&&doors.some(a=>Math.abs(Math.abs(t-a)-1.08)<.1))return true
      return edges.some(e=>Math.abs(e.out(x,z))<.14&&e.along(x,z)>=-.1&&e.along(x,z)<=e.L+.1&&
        (e!==front||!doors.some(a=>Math.abs(t-a)<1)))
    }
    function draw(b,{box,tri,ground,T}){
      const base=b.base??ground(b.x,b.z),H=(b.eave??base+height)-base
      const dark='#392f30',glass='#425568',cap='#aea79b',red='#9e3534'
      const outline=b.rim[0],faces=T.ShapeUtils.triangulateShape(outline.map(([x,z])=>new T.Vector2(x,z)),[])
      for(const f of faces)for(const y of [H,.012]){
        const [a,c,d]=f.map(k=>[outline[k][0],base+y,outline[k][1]])
        tri(a,d,c,y===H?(books?'#e7e3db':'#bcbcb7'):'#85776a')
      }
      for(const e of edges){
        const {x,z,L,c,s}=e
        const put=(t,y,d,w,h,depth,color)=>box(x+c*t+s*d,base+y,z+s*t-c*d,w,h,depth,-Math.atan2(s,c),color)
        put(L/2,H+.14,0,L,.28,.21,wall)
        put(L/2,H+.31,0,L,.07,.28,cap)
        if(e!==front){
          put(L/2,H/2-.6,0,L+.03,H+1.2,.18,'#afa293')
          continue
        }
        const top=wood?3.6:books?4.5:3.8
        put(L/2,(H+top)/2,-.09,L,H-top,.18,wall)
        let left=0
        for(const right of [...doors.map(a=>a-1.08),L]){
          const w=right-left,t=left+w/2
          if(w>0){
            put(t,-.32,0,w,1.48,.16,cap)
            put(t,top/2+.21,0,w,top-.42,.12,glass)
            const count=Math.ceil(w/1.3)
            for(let k=0;k<=count;k++)put(left+w*k/count,top/2,.085,.08,top,.1,dark)
          }
          left=right+2.16
        }
        for(const a of doors){
          put(a,(top+2.65)/2,0,2.16,top-2.65,.15,glass)
          for(const side of [-1,1])put(a+side*1.08,1.34,-.38,.14,2.68,.92,dark)
          put(a,2.67,-.36,2.25,.12,.95,dark)
        }
        put(L/2,top,.1,L,.24,.36,dark)
        if(wood){
          put(L/2,5.45,.04,L-.3,3.2,.12,glass)
          put(L/2,3.77,.55,L,.35,1.44,wall)
          for(let k=0;k<=bays;k++){
            const t=k*pitch
            for(let n=-2;n<=2;n++)put(t+n*.115,1.91,.14,.11,3.36,.16,n%2?wall:'#624638')
            put(t,5.58,1.12,.17,3.8,.18,wall)
          }
          for(let k=0;k<28;k++){
            const t=(k+.5)*L/28
            put(t,7.46,.65,.11,.19,1.96,wall)
            put(t,4.44,1.2,.055,1,.065,dark)
            put(t,4.38+.17*Math.sin(k*2),1.23,.28,.36,.065,['#51847b','#647f96','#ab9468'][k%3])
          }
          for(const y of [4,4.94,7.35])put(L/2,y,1.19,L,.1,.16,dark)
          for(const t of [pitch*1.1,pitch*3.35]){
            const y=ground(x+c*t+s*1.55,z+s*t-c*1.55)-base
            put(t,y+.33,1.55,1,.66,.72,'#a28b76')
            for(let k=0;k<7;k++)put(t+.35*Math.sin(k),y+.72+.09*Math.cos(k),1.55+.21*Math.cos(k),.32,.32,.33,k%2?'#687549':'#526139')
          }
        }else if(books){
          for(const side of [.14,.86])put(L*side,H/2+2,.12,1.12,H-4,.46,red)
          for(let k=0;k<3;k++){
            const y=5.86+k*3.05
            put(L/2,y,.06,L*.53,1.8,.16,glass)
            for(let m=-2;m<=2;m++)put(L/2+m*L*.132,y,.17,.095,1.86,.09,dark)
            put(L/2,y-.96,.18,L*.56,.15,.4,red)
          }
          for(let k=0;k<22;k++)put((k+.5)*L/22,3.18,.66,L/22,.18,1.45,k%2?red:'#eee1ce')
        }else{
          for(const y of [5.28,8.77]){
            put(L/2,y,.04,L-.65,2.62,.14,glass)
            for(let k=0;k<=8;k++)put(.32+k*(L-.64)/8,y,.14,.09,2.7,.14,dark)
            put(L/2,y,.13,L-.6,.08,.12,dark)
          }
        }
        for(let k=0;k<(books?1:3);k++){
          const t=L*(.3+.18*k)
          put(t,H+.31,-9-3*k,1.6,.62,2.1,cap)
          put(t,H+.64,-9-3*k,1.28,.08,1.72,'#76797a')
        }
      }
    }
    replaceDefault(cell,h,{id:'telegraph/west/'+way,height,draw,blockedAt})
  }
}
