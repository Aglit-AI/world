// Channing Way. OSM contributors (ODbL), Google March/May 2025 street
// imagery and Airbus aerial. Inferred heights, side bays and rear elevations.
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'

const lots = [
  // way, surveyed west/east corners in metres from 37.8664,-122.262, eave, entrance
  [672832525,-31.8,6.2,-9.2,2.5,4.35,9.4],
  [672832526,15,1.2,26.6,-.6,8.7,7.1],
  [672832527,.5,7.5,5.6,6.8,7.65,4.02]
]
function eligible(h){
  return !preserved(h) && h.unknown && !h.levels && !h.doors?.length &&
    [h.detailTier,h.coverageTier].every(t=>t==null||t===4) &&
    !'authored model campusArt draw claimed owner reserved hidden part plan edited planOnly colonnade mappedCanopy mappedPost reconstruction profile surveyHeight tiered lift roofHeight shape entryId reviewedShell residence entry arrivalDoor'.split(' ').some(k=>h[k])
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const cells=[...data.cells.values()]
  const pos=(x,z)=>frame.position(37.8664-z/111000,-122.262+x/88000)
  for(const [way,a,b,c,d,height,door] of lots){
    const id='channing/'+way,low=way===672832525,blue=way===672832526
    const [X,Z]=pos(a,b),[u,v]=pos(c,d),w=Math.hypot(u-X,v-Z)
    const C=(u-X)/w,S=(v-Z)/w,yaw=-Math.atan2(S,C)
    const local=([x,z])=>[(x-X)*C+(z-Z)*S,(z-Z)*C-(x-X)*S]
    const hits=[]
    for(const cell of cells)for(const h of cell.houses){
      if(h.rim?.length!==1)continue
      const r=h.rim[0]
      if(!r.some(([x,z])=>Math.hypot(x-X,z-Z)<.6))continue
      const ring=r.map(local)
      if(ring.some(([x,z],k)=>{
        const [p,q]=ring[(k+1)%ring.length]
        return Math.min(Math.hypot(x,z)+Math.hypot(p-w,q),Math.hypot(p,q)+Math.hypot(x-w,z))<1.1
      }))hits.push({h,cell,ring})
    }
    if(hits.length!==1||cells.some(s=>s.sites?.some(t=>t.id===id)))continue
    const [{h,cell,ring}]=hits
    if(!eligible(h)||(h.id!=null&&String(h.id)!==String(way)))continue
    const edges=ring.map(([x,z],k)=>{
      const [p,q]=ring[(k+1)%ring.length],L=Math.hypot(p-x,q-z)
      return {x,z,L,A:(p-x)/L,B:(q-z)/L,front:Math.max(Math.abs(z),Math.abs(q))<.65&&L>w-1.2}
    }).filter(e=>e.L>.01)
    const rise=low?1.35:blue?2.15:1.05
    function blockedAt(x,z){
      const [m,n]=local([x,z])
      if(Math.abs(m-door)<.83&&Math.abs(n)<1)return false
      return edges.some(({x,z,A,B,L})=>{
        const t=Math.max(0,Math.min(L,(m-x)*A+(n-z)*B))
        return Math.hypot(m-x-t*A,n-z-t*B)<.14
      })
    }
    function draw(b,{box,tri,quad,ground,T,signs}){
      const Y=b.base,H=b.eave-Y
      const pt=(x,z,y)=>[X+C*x-S*z,Y+y,Z+S*x+C*z]
      const put=(x,z,y,l,t,d,col,r=0)=>box(...pt(x,z,y),l,t,d,yaw+r,col)
      const wall=low?'#bcbcb1':blue?'#627e89':'#e7ca88',trim='#f3ebdc'
      const roof=low?'#d9d6c7':blue?'#565d68':'#644b41',ink='#384a4b'
      const grade=(x,z)=>{const [p,,q]=pt(x,z,0);return ground(p,q)-Y}
      for(const {x,z,L,A,B,front} of edges){
        function panel(start,end,lo,hi){
          const t=(start+end)/2
          if(end>start&&hi>lo)put(x+A*t,z+B*t,(hi+lo)/2,end-start,hi-lo,.2,wall,-Math.atan2(B,A))
        }
        const bottom=Math.min(grade(x,z),grade(x+A*L,z+B*L),0)-.32
        if(front){
          const t=(door-x)/A
          panel(0,t-.86,bottom,H);panel(t+.86,L,bottom,H);panel(t-.86,t+.86,rise+2.2,H)
        }else{
          panel(0,L,bottom,H)
          if(L>3)for(let k=0;k<Math.floor(L/3);k++){
            const t=L*(k+.5)/Math.floor(L/3)
            for(let y=rise+1.4;y<H-.5;y+=3.05){
              put(x+A*t,z+B*t,y,1.44,1.57,.25,trim,-Math.atan2(B,A))
              put(x+A*t,z+B*t,y,1.25,1.39,.27,ink,-Math.atan2(B,A))
            }
          }
        }
      }
      const contour=ring.map(([x,z])=>new T.Vector2(x,z))
      const top=ring.map(([x,z])=>pt(x,z,H))
      for(const [a,b,c] of T.ShapeUtils.triangulateShape(contour,[]))tri(top[c],top[b],top[a],roof,true)
      put(w/2,0,H,w+.65,.19,.83,low?'#547476':trim)
      function windowAt(x,z,y,l,t){
        put(x,z,y,l+.19,t+.2,.15,trim)
        put(x,z-.08,y,l,t,.06,'#425460')
        put(x,z-.13,y,.065,t,.06,trim)
        put(x,z-.13,y+.12,l,.055,.06,trim)
        put(x,z-.08,y-t/2-.1,l+.36,.105,.28,trim)
      }
      for(const x of low?[2,4.1,6.3,13,15,17.8,19.8]:blue?[1.45,3.25,5,9.1,10.5]:[]){
        windowAt(x,-.15,rise+1.39,low?1.42:1.03,low?.97:1.67)
        if(blue)windowAt(x,-.15,7.1,1.06,1.55)
        if(low&&x<7)windowAt(x,-.15,.54,1.33,.59)
      }
      for(const side of [-1,1])put(door+side*.89,-.12,rise+1.1,.13,2.2,.25,trim)
      put(door,.64,rise+1.08,1.73,2.18,.12,low?'#496465':'#583c31')
      put(door,.56,rise+1.49,.84,.93,.06,ink)
      // Narrow verge and the side planting strip, following the sampled grade.
      for(const [start,end,z] of low?[[.3,7,-2.5],[9,22,-2.54]]:blue?[[.2,4.8,-1.5]]:[[.1,2.5,-2.2]]){
        for(let x=start;x<end;x+=.46){
          const y=grade(x,z)
          put(x,z,y-.03,.48,.1,1.03,'#84934e')
          for(let m=0;m<5;m++){
            const a=x+.19*Math.sin(127*x+m),b=z+.4*Math.cos(73*x+m)
            const r=.13+.06*Math.cos(x*22+m),p=pt(a,b,grade(a,b)+r*1.55)
            for(let j=0;j<5;j++){
              const edge=t=>pt(a+r*Math.sin(t*1.257),b+r*Math.cos(t*1.257),y)
              tri(edge(j),edge(j+1),p,['#697c39','#869943','#526637'][m%3],true)
            }
          }
        }
      }
      if(low){
        // Freestanding sign and fence at the east gate, March 2025.
        const y=grade(24,-1.4)
        for(const x of [22.95,25.05])put(x,-1.4,y+.89,.09,1.96,.09,trim)
        put(24,-1.4,y+1.12,2.08,.83,.1,'#dfd8bc')
        const [a,,c]=pt(24,-1.4,0)
        signs?.push({name:"ALZHEIMER'S SERVICES OF THE EAST BAY",engraved:true,light:true,
          theme:{tint:'#41463e'},plaque:Y+y+1.13,projection:.065,letterHeight:.09,
          front:{a,c,nx:S,nz:-C,l:2}})
        for(let k=0;k<33;k++){
          const x=16+k*.19
          put(x,-.62,grade(x,-.62)+.7,.036,1.4,.036,'#303837')
        }
        for(const h of [.18,1.24])put(19,-.62,grade(19,-.62)+h,6.2,.05,.055,'#303837')
        put(11.5,16,H+.65,15,1.3,10,wall)
        put(11.5,16,H+1.37,15.6,.16,10.6,roof)
        put(door,-.93,rise-.1,2.5,.2,2.1,'#95715b')
        for(let k=0;k<42;k++){
          const x=door-1.2+k*.26,y=rise*(1-k/43),g=grade(x,-1.27)
          put(x,-1.27,y-.08,.27,.16,1.36,'#95715b')
          put(x,-1.92,y+.46,.045,.92,.045,trim)
          put(x,-1.92,y+.94,.29,.08,.09,trim)
          if(k%6===0&&y>g)put(x,-1.3,(g+y)/2,.12,y-g,.95,'#855343')
        }
      }else{
        const n=blue?13:6
        for(let k=0;k<n;k++){
          const z=-1.42-k*.29,g=grade(door,z)-.06,y=rise+(g-rise)*k/n
          put(door,z,(g+y)/2,2.03,y-g,.3,'#918e87')
          for(const s of [-1,1]){
            put(door+s,z,y+.46,.055,.92,.055,trim)
            put(door+s,z,y+.94,.09,.08,.33,trim)
          }
        }
        put(door,-.54,rise-.1,2.3,.2,1.5,trim)
        put(door,-.65,rise+2.42,2.82,.2,1.85,trim)
        for(const s of [-1,1])put(door+s*1.1,-1.23,rise+1.16,.14,2.32,.14,trim)
        function hip(x,z,l,d,r){
          const p=[[-l,0],[l,0],[l,d],[-l,d]].map(([a,b])=>pt(x+a,z+b,H))
          const a=pt(x,z+l,H+r),b=pt(x,z+d-l,H+r)
          tri(p[0],p[1],a,roof,true);tri(p[2],p[3],b,roof,true)
          quad(p[1],p[2],b,a,roof,true);quad(p[3],p[0],a,b,roof,true)
        }
        if(blue){
          hip(w/2,-.35,w/2+.32,20,1.97)
          windowAt(door,-.15,7.1,1.2,1.55)
          windowAt(3,-.15,1.04,1.9,1.35)
        }else{
          hip(5.1,2.2,4.5,13.8,2.55)
          const apex=pt(2.4,-.44,H+2.6),rear=pt(2.4,7,H+2.6)
          tri(pt(-.4,-.44,H),pt(5.2,-.44,H),apex,wall,true)
          for(const x of [-.4,5.2])quad(pt(x,-.44,H),pt(x,7,H),rear,apex,roof,true)
          windowAt(1.57,-.2,2.36,2.04,1.92)
          put(2.4,-.17,5.7,4.84,3.77,.32,wall)
          windowAt(2.4,-.38,5.94,1.93,1.98)
          put(6.56,1.7,3.8,2.84,7.6,1.5,wall)
          windowAt(6.56,.84,5.85,1.23,1.74)
          const peak=pt(6.56,2.4,H+3.15)
          for(let k=0;k<8;k++){
            const p=t=>pt(6.56+2*Math.cos(t*Math.PI/4),2.4+2*Math.sin(t*Math.PI/4),H)
            tri(p(k),p(k+1),peak,roof,true)
          }
          for(let k=0;k<15;k++)put(.22+k*.31,-.36,H-.25,.1,.19,.18,trim)
        }
      }
    }
    const installed=replaceDefault(cell,h,{id,height,draw,blockedAt})
    installed.pitched=false
    installed.levels=blue?3:2
    // March street view and aerial. Inferred species and crown height.
    // Keep the side walk open and defer to mapped planting and occupied lots.
    if(!low&&!blue){
      const planting=[[11.55,5.6,9.7],[11.85,12.7,10.3],[10.1,18.6,7.4],[-2.8,1.4,5.4]]
      for(let k=0;k<9;k++)planting.push([-2.65,5+k*1.42,1.45])
      for(const [m,n,height] of planting){
        const x=X+C*m-S*n,z=Z+S*m+C*n,hedge=height<2
        const dest=data.cells.get(Math.floor(x/128)+','+Math.floor(z/128))??cell
        if(!dest.trees||cells.some(c=>c.trees?.some(([p,q])=>Math.hypot(x-p,z-q)<(hedge?1.2:3.5))))continue
        if(cells.some(c=>c.houses.some(other=>{
          const ring=other.rim?.[0]
          if(!ring)return false
          let inside=false
          for(let k=0,j=ring.length-1;k<ring.length;j=k++){
            const [a,b]=ring[k],[p,q]=ring[j]
            if((b>z)!==(q>z)&&x<a+(z-b)*(p-a)/(q-b))inside=!inside
          }
          return inside
        })))continue
        dest.trees=[...dest.trees,[x,z,'mapped',{kind:hedge?'shrub':'tree_round_a',height,hedge,evergreen:hedge}]]
      }
    }
  }
}
