// OSM contributors way 826209187, March 2025 Le Conte panorama ZrwImKIjhF8jgjBI-jJ1hg.
// Inferred heights, west and rear openings, planting sizes. Rear 826209191 is screened.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  const A=frame.position(37.8773051,-122.2585857), B=frame.position(37.8773385,-122.2583096)
  const W=Math.hypot(B[0]-A[0],B[1]-A[1]), c=(B[0]-A[0])/W,s=(B[1]-A[1])/W
  const local=([x,z])=>[(x-A[0])*c+(z-A[1])*s,(z-A[1])*c-(x-A[0])*s]
  const world=(u,v)=>[A[0]+u*c-v*s,A[1]+u*s+v*c]
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1)continue
    const p=h.rim[0].map(local)
    if([[0,0],[W,0],[.65,-12.9],[W,-12.9]].every(([u,v])=>p.some(([x,z])=>Math.hypot(x-u,z-v)<1.15))&&
      p.every(([x,z])=>x>-1.4&&x<W+1.65&&z<1&&z> -14.2))hits.push({cell,h,p})
  }
  if(hits.length!==1)return
  const [{cell,h,p}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
    h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
    h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||
    h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||
    (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const gate=W*.557, wing=W*.734, mid=(wing+W)/2
  const edges=p.map(([x,z],k)=>{
    const [u,v]=p[(k+1)%p.length],L=Math.hypot(u-x,v-z)
    return {x,z,L,a:(u-x)/L,b:(v-z)/L,front:L>W*.85&&Math.abs(z)<.9}
  }).filter(e=>e.L>.02)
  const face=edges.find(e=>e.front)
  if(!face)return
  const line=x=>face.z+(x-face.x)*face.b/face.a
  function blockedAt(x,z){
    const [u,v]=local([x,z])
    if(Math.abs(u-gate)<.76&&v>line(u)-1.6&&v<line(u)+5)return false
    if(v>line(u)+.1&&v<line(u)+1.8&&u>gate-3&&u<gate+3)return true
    return edges.some(e=>{
      const d=u-e.x,f=v-e.z,t=d*e.a+f*e.b
      return t>-.1&&t<e.L+.1&&Math.abs(f*e.a-d*e.b)<.17
    })
  }
  function draw(b,{box,tri,ground}){
    const sand='#dec594',green='#466352',trim='#26473d',roof='#4b5158',glass='#526778',iron='#303333'
    const y=b.base,H=b.eave-y-3.75,angle=Math.atan2(-s,c)
    function put(u,v,k,w,r,d,col,rot=0){
      const [x,z]=world(u,v)
      if(w>0&&r>0&&d>0)box(x,y+k+r/2,z,w,r,d,angle+rot,col)
    }
    const floor=(u,v)=>ground(...world(u,v))-y
    function vertex([u,v,k]){const [x,z]=world(u,v);return [x,y+k,z]}
    function panel(a,b,c,d,col){
      tri(vertex(a),vertex(b),vertex(c),col,true)
      if(d)tri(vertex(a),vertex(c),vertex(d),col,true)
    }
    for(const e of edges){
      const {x,z,L,a,b}=e
      const low=Math.min(-.35,floor(x,z)-.35,floor(x+a*L,z+b*L)-.35)
      const wall=(t,w,k,r)=>put(x+t*a,z+t*b,k,w,r,.21,sand,Math.atan2(-b,a))
      if(e.front){
        const t=(gate-x)/a
        wall((t-.85)/2,t-.85,low,H-low)
        wall((L+t+.85)/2,L-t-.85,low,H-low)
        wall(t,1.7,low,2.1-low);wall(t,1.7,4.65,H-4.65)
      }else{
        wall(L/2,L+.05,low,H-low)
        if(L>3.3)for(let k=0,n=Math.floor(L/3);k<n;k++)for(const level of [2.55,5.9]){
          const t=(k+.5)*L/n,rot=Math.atan2(-b,a)
          put(x+t*a,z+t*b,level,1.54,1.7,.29,green,rot)
          put(x+t*a,z+t*b,level+.12,1.32,1.46,.32,glass,rot)
          put(x+t*a,z+t*b,level+.12,.05,1.46,.34,green,rot)
        }
      }
    }
    // Cross gable and the three little dormers over the long wing.
    function gable(l,r,front,back,base,rise,across){
      const m=(l+r)/2,pt=(a,b,h)=>across?[b,a,h]:[a,b,h]
      for(const end of [front,back])panel(pt(l,end,base),pt(r,end,base),pt(m,end,base+rise),null,sand)
      for(const a of [l,r])panel(pt(a,front,base),pt(a,back,base),pt(m,back,base+rise),pt(m,front,base+rise),a===l?roof:'#41474b')
    }
    gable(-13.55,.42,mid,-.35,H,3.45,true)
    gable(wing-.22,W+.42,.55,-13.35,H,3.75,false)
    put(W/2,-6.45,H-.13,W+.68,.17,13.7,trim)
    put(wing/2,.4,H-.23,wing+.45,.21,.24,green)
    for(const x of [4,8.4,12.8]){
      put(x,-1.63,H,1.4,1.31,2.23,sand)
      gable(x-.83,x+.83,-.38,-3.45,H+1.31,.79,false)
      put(x,-.46,H+.04,.95,1.24,.16,trim);put(x,-.35,H+.13,.73,1,.07,'#99a5a1')
    }
    function sash(x,k,w,h,shutter=false,v=line(x)){
      put(x,v+.12,k,w,h,.17,green);put(x,v+.22,k+.1,w-.2,h-.2,.06,glass)
      for(const f of [-.25,0,.25])put(x+f*w,v+.268,k+.07,f===0?.064:.026,h-.14,.05,green)
      for(let n=1;n<5;n++)put(x,v+.26,k+h*n/5,w-.14,.032,.045,'#a5ab93')
      put(x,v+.19,k-.065,w+.17,.09,.33,trim)
      if(shutter)for(const side of [-1,1]){
        put(x+side*(w/2+.21),v+.15,k,.38,h,.13,green)
        put(x+side*(w/2+.21),v+.225,k+.14,.25,h-.28,.04,'#59735f')
      }
    }
    for(const x of [2.18,4.93,7.68,mid-1.42,mid+1.42])sash(x,2.64,1.92,2.31)
    for(const x of [2.36,6.8,11.18,15.5,mid-1.32,mid+1.32])sash(x,6.04,2.03,1.58,true)
    put(mid,.37,H+.25,1.49,1.7,.84,trim);sash(mid,H+.31,1.33,1.53,false,.7)
    for(const q of [-1,1])panel([mid+q*.74,.82,H+.25],[mid,.82,H+.25],[mid,0,H-.32],null,trim)
    const f=line(gate)
    for(const q of [-1,1]){
      put(gate+q*.86,f-.56,2.1,.13,2.55,1.2,trim)
      put(gate+q*2.44,f+1.55,2.1,.2,2.9,.21,green)
      put(gate+q*1.95,f+1.77,3.06,2.12,.055,.055,iron)
      for(let j=0;j<12;j++)put(gate+q*(.94+.18*j),f+1.77,2.1,.034,.96,.034,iron)
    }
    put(gate,f-.61,4.53,1.72,.12,1.2,trim)
    put(gate,f+.94,4.96,6.22,.24,2.12,green)
    put(gate,f+.88,-.39,6,2.49,1.84,sand)
    const low=floor(gate,f+4.82),rise=(2.1-low)/11
    for(let n=0;n<11;n++){
      const d=f+4.68-n*.28,k=low+rise*(n+1)
      put(gate,d,low-.35,1.76,k-low+.35,.295,'#bdb5a3')
      for(const q of [-1,1]){
        put(gate+q*.86,d,k,.038,.9,.038,iron)
        put(gate+q*.86,d,k+.88,.055,.06,.31,iron)
      }
    }
    // Sloping planted terraces, narrow cypresses with nested foliage tiers.
    for(let n=0;n<24;n++){
      const u=.5+n*.99
      if(Math.abs(u-gate)<1.23)continue
      const v=line(u)+3.92,k=floor(u,v)
      put(u,v,k-.34,1.01,.77,.18,sand)
      put(u,v-.57,k+.01,1,.39,1.04,'#77654c')
      for(let j=0;j<3;j++)put(u+.22*(j-1),v-.54,k+.32,.52,.3+.28*Math.sin(n*3+j)**2,.63,['#536338','#74804c','#697746'][j],j*.69)
    }
    for(const [u,r] of [[1,3.9],[4.1,3.25],[7.1,4.6],[9.6,5.1],[19.3,3.5],[22.9,4.1]]){
      const v=line(u)+2.29,k=floor(u,v)
      put(u,v,k-.22,.14,r*.88,.14,'#584938')
      for(let j=0;j<8;j++){
        const w=.18+.57*(1-j/8)**.62
        put(u+.045*Math.sin(j),v,k+.21+j*r*.11,w,r*.18,w*.86,j%2?'#344d30':'#435934',j*.72)
      }
    }
  }
  replaceDefault(cell,h,{id:'leconte826209187',height:12.35,draw,blockedAt})
}
