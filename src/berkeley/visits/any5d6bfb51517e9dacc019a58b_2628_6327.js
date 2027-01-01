// Benvenue Avenue. OSM ways, OpenFreeMap z14/2628/6327, Esri imagery
// 18/101242/42048 and Wayback 20365. Brown north roof partly obscured.
// March 2025 Street View 7x0_5hJFswoN3bjZnfcDCQ looking west.
// Inferred heights, hidden openings, step dimensions and shrub depths.
// Keep surveyed trees in the district layer. No verified lettering.
import {installed,replaceDefault} from '../outline.js'
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js'

const sites=[
  [473222291,[[106,2586],[124,2585],[126,2612],[108,2613],[107,2601],[100,2601],[99,2591],[107,2590]]],
  [473222292,[[98,2632],[134,2630],[136,2656],[100,2659]]]
]
const protectedKeys='part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ')
const trim='#eee3cd', shadow='#534438', pane='#516575'

export function apply(data,frame,key,i,j){
  if(i!==2628||j!==6327)return
  const unit=frame.span/4096
  for(const [id,outline] of sites){
    const pins=outline.map(([x,z])=>[(2628-frame.ox)*frame.span+x*unit,(6327-frame.oz)*frame.span+z*unit])
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1)continue
      const r=h.rim[0]
      if(r.length<pins.length||r.length>pins.length+1)continue
      const ring=pins.map(([x,z])=>r.find(([a,b])=>Math.hypot(a-x,b-z)<.72))
      if(ring.includes(undefined)||new Set(ring).size!==pins.length)continue
      if(!r.every(([x,z])=>ring.some(([a,b])=>Math.hypot(x-a,z-b)<.01)))continue
      hits.push({cell,h,ring})
    }
    if(hits.length!==1)continue
    const [{cell,h,ring}]=hits
    if(installed(h)||protectedKeys.some(k=>h[k])||h.doors?.length||h.outlets?.length||
      [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4))continue
    const north=id===473222291, paint=north?'#dededb':'#663f40'
    const roof=north?'#74645b':'#b49471',height=north?6.35:6.8
    const walls=ring.map(([x,z],k)=>{
      const [X,Z]=ring[(k+1)%ring.length],w=Math.hypot(X-x,Z-z)
      const dx=(X-x)/w,dz=(Z-z)/w
      return {x,z,w,dx,dz,u:(a,b)=>(a-x)*dx+(b-z)*dz,d:(a,b)=>(a-x)*dz-(b-z)*dx}
    })
    const entry=walls[1].w*(north?.64:.5)
    const bays=[.165,.835]
    function blockedAt(x,z){
      return walls.some(({u,d,w},k)=>{
        const a=u(x,z),v=d(x,z)
        if(k===1&&Math.abs(a-entry)<.87){
          if(Math.abs(a-entry)<.69)return false
          return v>-.85&&v<1.17
        }
        if(!north&&k===1&&v>0&&v<.75&&bays.some(t=>Math.abs(a-w*t)<1.62))return true
        return a>-.08&&a<w+.08&&Math.abs(v+.09)<.16
      })
    }
    function draw(b,kit){
      const {tri,quad,ground}=kit,{base,eave}=b
      const center=(a,c)=>a.map((v,k)=>(v+c[k])/2)
      function hip(corners,rise,tint){
        const mid=center(corners[0],corners[2])
        const [A,B,C,D]=corners.map(([x,z])=>[x+(x-mid[0])*.045,eave,z+(z-mid[1])*.045])
        const [l,r]=north?[center(A,B),center(D,C)]:[center(A,D),center(B,C)]
        const peak=q=>[q[0]*.32+(l[0]+r[0])*.34,eave+rise,q[2]*.32+(l[2]+r[2])*.34]
        const L=peak(l),R=peak(r)
        const [a,b,c,d]=north?[B,C,D,A]:[A,B,C,D]
        quad(a,L,R,b,tint)
        quad(d,c,R,L,tint)
        tri(a,d,L,tint)
        tri(b,R,c,tint)
      }
      hip(ring.slice(0,4),north?1.88:2.45,roof)
      if(north){
        const [a,c,d,f]=ring.slice(4).map(([x,z])=>[x,eave,z])
        const m=center(c,d),n=center(a,f)
        m[1]+=1.03;n[1]+=1.03
        quad(c,a,n,m,roof);quad(m,n,f,d,roof);tri(c,m,d,paint)
      }
      walls.forEach(({x,z,dx,dz,w},k)=>{
        const {p,band}=surface(x,z,dx,dz,kit)
        const grade=(a,v)=>{const [X,,Z]=p(a,0,v);return ground(X,Z)}
        const floor=k===1?grade(entry,0)+.34:base
        const bottom=Math.min(base,grade(0,0),grade(w,0))-.24
        function panel(a,c,lo,hi){
          if(c<=a||hi<=lo)return
          band((a+c)/2,(lo+hi)/2,-.095,c-a,hi-lo,.19,paint)
          for(let y=lo+.23;y<hi;y+=.24)
            band((a+c)/2,y,.005,c-a,.017,.022,north?'#c2c2bd':'#553336')
        }
        if(k===1){
          panel(0,entry-.8,bottom,eave);panel(entry+.8,w,bottom,eave)
          panel(entry-.8,entry+.8,floor+2.44,eave)
          panel(entry-.8,entry+.8,bottom,floor)
          band(entry,floor+1.21,-.78,1.6,2.42,.08,shadow)
          band(entry,floor+1.65,-.72,.84,.84,.045,pane)
          band(entry,floor+2.42,-.35,1.6,.08,.83,trim)
          band(entry,floor-.05,-.35,1.6,.1,.84,trim)
          for(let t=0;t<3;t++){
            const v=.2+t*.38,y=floor-t*.112,g=grade(entry,v)-.12
            band(entry,(g+y)/2,v,1.68,Math.max(.06,y-g),.39,'#a89f90')
          }
          for(const s of [-1,1]){
            const at=entry+s*.8
            band(at,floor+1.22,-.37,.14,2.44,.82,trim)
            for(let t=0;t<=4;t++)band(at,floor+.4-.06*t,.26*t,.055,.83,.055,shadow)
            for(let t=0;t<=8;t++)band(at,floor+.81-.03*t,.13*t,.09,.075,.16,shadow)
          }
        }else panel(0,w,bottom,eave)
        band(w/2,eave-.08,.05,w+.12,.22,.39,trim)
        band(w/2,eave-.24,.025,w,.08,.17,shadow)
        band(w/2,base+height/2,.02,w,.12,.12,trim)
        if(k===1&&north){
          band(w/2,eave+.69,-1.26,1.95,1.4,1.68,paint)
          band(w/2,eave+1.42,-1.25,2.25,.14,2,roof)
          for(const s of [-1,1])band(w/2+s*.38,eave+.93,-.4,.63,.66,.06,pane)
          band(entry,floor+2.57,.58,2.55,.19,1.48,roof)
        }
        if(k===1&&!north){
          for(const t of bays){
            const u=w*t
            band(u,(bottom+eave)/2,.33,3.16,eave-bottom,.68,paint)
            for(const y of [eave-.13,eave-height/2])band(u,y,.43,3.36,.22,.91,trim)
            for(const y of [eave-1.54,eave-1.54-height/2]){
              band(u,y,.7,2.17,1.77,.09,trim)
              band(u,y,.76,1.98,1.57,.04,pane)
              band(u,y+.44,.8,2,.06,.04,trim)
              for(const s of [-1,1]){
                band(u+s*1.34,y,.7,.46,1.77,.1,trim)
                band(u+s*1.34,y,.77,.35,1.56,.04,pane)
              }
            }
          }
          band(entry,floor+2.7,.68,3.75,.24,1.62,trim)
          for(const s of [-1,1])band(entry+s*1.49,floor+1.1,1.19,.22,3,.22,trim)
        }
        const count=Math.floor(w/(north?2.5:3.15))
        for(let t=0;t<count;t++){
          const u=w*(t+.5)/count
          if(k===1&&!north&&bays.some(t=>Math.abs(u-w*t)<2.28))continue
          for(let row=0;row<2;row++){
            if(row===1&&k===1&&Math.abs(u-entry)<1.72)continue
            const y=eave-1.62-row*height/2
            band(u,y,.05,1.54,1.72,.1,trim)
            band(u,y,.112,1.32,1.51,.035,pane)
            band(u,y,.14,.056,1.53,.04,trim)
            band(u,y+.24,.14,1.36,.052,.04,trim)
            band(u,y-.88,.11,1.67,.1,.28,trim)
          }
        }
        if(k!==1)return
        for(let n=0;n<5;n++){
          const v=1.37+n*.42
          band(entry,grade(entry,v)-.024,v,1.64,.08,.425,'#c4bba9')
        }
        for(const u of (north?[1.18,3.1,w-3,w-1.23]:[1.18,w-1.23])){
          const g=grade(u,.77)
          band(u,g-.04,.77,2,.12,1.28,'#766142')
          for(let n=0;n<19;n++){
            const a=u+.81*Math.sin(n*2.4),d=.78+.44*Math.cos(n*1.7)
            const y=grade(a,d),tip=p(a+.06,y+(north?1.45:.82)+.38*Math.sin(n*.7),d)
            for(let q=0;q<5;q++){
              const leaf=t=>p(a+.24*Math.cos(t),y+.015,d+.23*Math.sin(t))
              tri(leaf(q*1.257),tip,leaf((q+1)*1.257),['#52633d','#697c47','#435939'][n%3])
            }
          }
        }
      })
    }
    replaceDefault(cell,h,{id:'benvenue-'+id,height,draw,blockedAt})
  }
}
