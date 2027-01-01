// Hilgard Avenue. OSM contributors, March 2025 Street View and Google aerial.
// Heights, side bays, courtyard entry, planting and screened rear elevations inferred.
import {installed,replaceDefault} from '../outline.js'
const plans=[
  [826243106,[[3037,3137],[3046,3193],[3060,3191],[3059,3187],[3065,3185],[3061,3163],[3063,3162],[3062,3155],[3060,3155],[3056,3133]]],
  [826243114,[[3064,3128],[3067,3150],[3092,3146],[3088,3124]]]
]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [id,ring] of plans){
    const target=ring.map(([x,z])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+z/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const r=h.rim?.[0]
      if(h.rim?.length!==1||r?.length!==ring.length)continue
      const near=([x,z],poly)=>poly.some(([u,v],k)=>{
        const [a,b]=poly[(k+1)%poly.length],t=Math.max(0,Math.min(1,((x-u)*(a-u)+(z-v)*(b-v))/((a-u)**2+(b-v)**2||1)))
        return Math.hypot(x-u-t*(a-u),z-v-t*(b-v))<.86
      })
      if(target.every(p=>near(p,r))&&r.every(p=>near(p,target)))hits.push([cell,h])
    }
    if(hits.length!==1)continue
    const [[cell,h]]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    build(cell,h,id,target)
  }
}
function build(cell,h,id,p){
  const rear=id===826243114
  const edges=p.map(([x,z],k)=>{
    const [u,v]=p[(k+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
    return {x,z,L,a,b,at:(s,d)=>[x+a*s-b*d,z+b*s+a*d]}
  })
  const door=rear?1:4,center=rear?edges[1].L*.5:1.25
  function blockedAt(x,z){
    return edges.some(({x:u,z:v,L,a,b},k)=>{
      const s=(x-u)*a+(z-v)*b,d=(z-v)*a-(x-u)*b
      return s>-.09&&s<L+.09&&Math.abs(d)<.16&&(k!==door||Math.abs(s-center)>.64)
    })
  }
  function draw(B,{box,tri,ground}){
    const wall=rear?'#e3e1d9':'#d7c699',trim=rear?'#faf8ee':'#45483d',glass='#41505a'
    const base=B.base,top=B.eave-(rear?.55:1.45)
    const point=(k,y)=>[p[k][0],y,p[k][1]]
    edges.forEach(({L,a,b,at},k)=>{
      function put(s,d,y,w,r,t,c){
        const [x,z]=at(s,d)
        box(x,y+r/2,z,w,r,t,Math.atan2(-b,a),c)
      }
      const low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.3
      if(k===door){
        const left=center-.68,right=center+.68
        put(left/2,0,low,left,top-low,.18,wall)
        put((L+right)/2,0,low,L-right,top-low,.18,wall)
        put(center,0,base+2.4,1.36,top-base-2.4,.18,wall)
        for(const side of [-1,1])put(center+.68*side,-.24,base,.09,2.4,.6,trim)
        put(center,.18,base+2.37,1.75,.12,.88,trim)
        put(center-.59,-.55,base,.08,2.3,1,'#704931')
      }else put(L/2,0,low,L+.06,top-low,.18,wall)
      put(L/2,.04,top-.14,L+.14,.16,.32,trim)
      function pane(s,y,w,d=.13){
        put(s,d,y,w,1.46,.1,trim)
        put(s,d+.06,y+.08,w-.14,1.28,.04,glass)
        put(s,d+.1,y+.01,.05,1.4,.05,trim)
        put(s,d+.1,y+1.03,w,.045,.05,trim)
        put(s,d+.07,y-.07,w+.15,.09,.26,trim)
      }
      if(k!==1&&L>2.4){
        const count=Math.max(1,Math.floor(L/3.65))
        for(let n=0;n<count;n++)for(let f=0;f<2;f++){
          const s=L*(n+.5)/count
          if(k!==door||f||Math.abs(s-center)>1.5)pane(s,base+(rear?.85:3.18)+f*2.87,1.13)
        }
      }
      if(rear){
        if(k%2===0)tri(point(k,top),point((k+1)%4,top),point((k+2)%4,top),'#686968',true)
        put(L/2,0,top,L,.58,.19,wall)
      }
      if(k!==1)return
      const v=(s,d,y)=>{const [x,z]=at(s,d);return [x,y,z]}
      if(!rear){
        for(const s of [L*.25,L*.75]){
          put(s,.12,low,L*.46,base+2.32-low,.12,'#bbaa82')
          for(let n=0;n<5;n++)put(s,.2,base+.37*n,L*.44,.028,.04,'#938567')
          for(let n=0;n<6;n++){
            const d=.35+n*.62
            put(s,d,ground(...at(s,d))-.055,L*.49,.1,.63,'#b5aea0')
          }
        }
        const m=L*.49
        put(m,.36,base+2.56,3.9,top-base-2.56,.82,'#b4aa85')
        for(let n=-9;n<=9;n++)put(m+n*.2,.79,base+2.6,.022,top-base-2.6,.04,'#978e70')
        for(const y of [base+3.13,base+6])for(const n of [-1,0,1])pane(m+n*1.19,y,1.09,.84)
        tri(v(m-2,.8,top),v(m+2,.8,top),v(m,.8,top+.78),wall,true)
        for(const side of [-1,1]){
          const A=v(m,1.13,top+.88),D=v(m,-.4,top+.88),C=v(m+side*2.28,-.4,top),E=v(m+side*2.28,1.13,top)
          tri(A,D,C,'#9e5337',true);tri(A,C,E,'#b86845',true)
        }
        for(let n=0;n<11;n++){
          const d=2.6-n*.29,s=L+.85
          const foot=ground(...at(s,2.6)),landing=ground(...at(s,-.3))
          const y=foot+(Math.max(landing,foot+.44)-foot)*(n+1)/11
          put(s,d,y-.15,1.48,.16,.31,'#aaa28e')
          put(s-.69,d,y,.045,.86,.045,trim)
          put(s-.69,d,y+.84,.06,.065,.33,trim)
        }
        // The front stair turns east around the stepped wall to the side entrance.
        const corner=edges[4].at(center,.86)
        const run=[at(L+.85,-.45),at(L+.85,-1.47),at(L+3.56,-1.47),corner]
        for(let j=1;j<run.length;j++){
          const [u,w]=run[j-1],[a,b]=run[j],len=Math.hypot(a-u,b-w)
          const count=Math.ceil(len/.38)
          for(let i=0;i<count;i++){
            const t=(i+.5)/count,x=u+(a-u)*t,z=w+(b-w)*t
            box(x,ground(x,z)-.025,z,len/count+.035,.095,1.23,Math.atan2(w-b,a-u),'#bcb39f')
          }
        }
        const [x,z]=at(L/2,-4),[u,w]=at(L/2,-edges[0].L+4)
        const A=[x,B.eave,z],C=[u,B.eave,w]
        p.forEach((q,n)=>{
          const next=(n+1)%p.length,t=n>=1&&n<=4?A:C
          tri(point(n,top),point(next,top),t,n%2?'#945038':'#a25a42',true)
        })
        tri(point(1,top),A,C,'#985039',true)
        tri(point(5,top),C,A,'#ac6449',true)
      }else{
        for(const s of [L*.14,L*.5,L*.86]){
          put(s,.32,base+2.87,2.4,top-base-2.87,.75,wall)
          pane(s,base+3.65,2.08,.74)
          put(s,.38,top,2.55,.12,.95,'#716863')
          if(Math.abs(s-center)>2)pane(s,base+.8,1.9)
        }
        put(L*.7,-3,top+.02,4.2,.055,3.5,'#617949')
        for(let n=0;n<7;n++)put(L*.64+n*.46,-7.4,top+.12,.1,1.95,.1,trim)
        for(let n=0;n<9;n++)put(L*.76,-6.4-n*.27,top+2.07,3.2,.08,.11,trim)
        for(let n=0;n<6;n++)put(center,.42+n*.73,ground(...at(center,.42+n*.73))-.04,1.68,.09,.72,'#bdb19f')
      }
      for(let n=0;n<16;n++){
        const s=rear?.4+n*.19:L+1.82+.14*Math.sin(n),d=rear?-1.1:2.72-n*.24
        const y=rear?top+.25:ground(...at(s,d))
        put(s,d,y,.28,.26,.34,rear?'#a47856':'#776248')
        for(let t=0;t<9;t++){
          const dx=.26*Math.cos(t*2.4+n),dz=.24*Math.sin(t*2.4+n)
          tri(v(s-.09,d,y+.17),v(s+.09,d+.05,y+.2),v(s+dx,d+dz,y+.46+.24*Math.sin(t)**2),['#586839','#77834b','#90935b'][t%3],true)
        }
      }
    })
  }
  replaceDefault(cell,h,{id:'hilgard-'+id,height:rear?6.75:9.72,draw,blockedAt})
}
