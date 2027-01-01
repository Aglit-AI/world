// Channing/Bowditch Apartments. OSM way 109192946, © OSM contributors (ODbL).
// UC Housing ChanningBowditchExt1-750px.jpg and Esri World Imagery.
// Heights, rear fenestration, planting and second entry inferred. 431330587 excluded.
import {installed,replaceDefault} from '../outline.js'

const plan=[[0,0],[0,34.1],[19.7,34.1],[19.7,14.8],[29.1,14.8],[29.1,33.2],
  [46.2,33.2],[46.2,13.4],[51.7,13.4],[51.7,28.7],[70.4,28.7],[70.4,0]]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const [X,Z]=frame.position(37.8674705,-122.2577191)
  const [U,V]=frame.position(37.8675741,-122.256929)
  const yaw=Math.atan2(Z-V,U-X),c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=([x,z])=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const hits=[]
  for(const cell of new Set(data.cells.values()))for(const h of cell.houses){
    const ring=h.rim?.[0]?.map(local)
    if(ring&&plan.every(([x,z])=>ring.some(([a,b])=>Math.hypot(a-x,b-z)<1.15)))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const {cell,h}=hits[0]
  if(installed(h)||h.rim.length!==1||h.doors?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    ['hidden','lift','tiered','owner','reserved','claimed','entry','entryId','arrivalDoor',
      'plan','part','planOnly','model','draw','profile','edited','reviewedShell','surveyHeight',
      'colonnade','mappedCanopy','mappedPost','anchor','reconstruction'].some(k=>h[k]))return
  const height=12.8
  const walls=plan.map(([x,z],k)=>{
    const [u,v]=plan[(k+1)%plan.length],L=Math.hypot(u-x,v-z)
    return {x,z,L,a:(u-x)/L,b:(v-z)/L,door:k===3||k===7}
  })
  function blockedAt(px,pz){
    const [u,v]=local([px,pz])
    return walls.some(({x,z,L,a,b,door})=>{
      const t=(u-x)*a+(v-z)*b,d=(v-z)*a-(u-x)*b
      if(door&&Math.abs(t-L/2)<1.16)return false
      return t>=-.14&&t<=L+.14&&Math.abs(d)<.17
    })
  }
  function draw(B,{box,tri,ground}){
    const Y=B.base??ground(X,Z),H=(B.eave??Y+height)-Y,F=H/4
    const trim='#eee9dc',blue='#435965',cedar='#805f4e',cap='#424849'
    function part(x,z,y,w,h,d,color,angle=yaw){
      const [u,v]=world(x,z)
      box(u,Y+y,v,w,h,d,angle,color)
    }
    for(const {x,z,L,a,b,door} of walls){
      const panel=(t,r,y,w,h,d,col)=>part(x+a*t-b*r,z+b*t+a*r,y,w,h,d,col,yaw-Math.atan2(b,a))
      const mid=L/2
      if(door){
        for(const side of [-1,1]){
          const width=mid-1.16
          panel(mid+side*(1.16+width/2),0,1.05,width,3.1,.22,cedar)
          panel(mid+side*1.21,.15,1.3,.14,2.6,.55,trim)
        }
        panel(mid,0,(H+2.6)/2,L,H-2.6,.22,cedar)
        panel(mid,.16,2.48,2.32,.24,.4,blue)
      }else panel(mid,0,(H-.52)/2,L+.04,H+.52,.22,cedar)
      // Exposed shake courses stop at the door and sit behind the window frames.
      for(let k=0;k<48;k++){
        const y=(k+.5)*F/16
        const wood=['#705043','#815e4d','#876651','#765749','#795846'][k%5]
        if(door&&y<2.6){
          const w=mid-1.16
          for(const side of [-1,1])panel(mid+side*(1.16+w/2),.12,y,w,F/16-.018,.047,wood)
        }else panel(mid,.12,y,L,F/16-.018,.047,wood)
      }
      panel(mid,.09,H-F/2,L,F,.09,blue)
      panel(mid,.15,H-.06,L+.32,.19,.42,trim)
      const n=door?3:Math.max(2,Math.round(L/3.4))
      for(let f=0;f<4;f++){
        const base=f*F
        if(!door||f)panel(mid,.14,base+.12,L,.21,.12,'#493f39')
        if(door&&f===3){
          panel(mid,.66,base+F/2,4.5,F,1.2,blue)
          panel(mid,.72,base+.34,4.6,.68,1.23,cedar)
          panel(mid,.78,H,5,.16,1.9,trim)
          for(let k=-3;k<=3;k++)panel(mid+k*.65,1.46,H-.19,.09,.22,.54,trim)
        }
        for(let k=0;k<n;k++){
          const t=door?mid+(k-1)*1.34:(k+.5)*L/n
          if(door&&!f&&Math.abs(t-mid)<1.95)continue
          const w=door?1.22:Math.min(1.97,L/n*.63),y=base+F*.54,r=door&&f===3?1.31:.19
          panel(t,r,y,w+.15,1.84,.105,trim)
          panel(t,r+.06,y,w,1.69,.043,['#344653','#5b707b','#465362','#748084'][(k+f)%4])
          panel(t,r+.1,y+.19,w,.061,.055,trim)
          if(!door)panel(t,r+.09,y,.07,1.72,.05,trim)
          panel(t,r+.08,y-.92,w+.23,.09,.21,trim)
        }
      }
      if(door){
        panel(mid,.94,H-F-.07,4.7,.17,1.29,trim)
        for(let n=-3;n<=3;n++)panel(mid+.65*n,.95,H-F-.25,.105,.22,1.47,trim)
        for(const side of [-1,1]){
          panel(mid+side*1.65,.21,1.47,.76,1.99,.09,trim)
          panel(mid+side*1.65,.29,1.47,.61,1.81,.09,'#314959')
          panel(mid+side*1.65,.35,1.99,.68,.06,.05,trim)
          panel(mid+side*2,1.81,1.65,.19,3.3,.19,trim)
          panel(mid+side*2,1.81,.58,.46,1.16,.46,cedar)
          panel(mid+side*2,1.81,1.19,.54,.11,.54,trim)
        }
        panel(mid,.2,3.65,4.43,.15,.34,trim)
        for(let k=-10;k<=10;k++)panel(mid+.2*k,.38,3.97,.092,.69,.085,trim)
        panel(mid,.38,4.34,4.27,.095,.15,trim)
        panel(mid,1.82,3.13,4.85,.21,.19,trim)
        for(let k=-6;k<=6;k++)panel(mid+k*.37,1.14,3.32,.09,.16,2.45,trim)
      }
    }
    function hip(l,r,t,b,rise){
      const m=(l+r)/2,n=(t+b)/2,d=Math.min(r-l,b-t)*.46
      function pt(x,z,y){const [u,v]=world(x,z);return [u,Y+H+y,v]}
      const p=[pt(l,t,0),pt(r,t,0),pt(r,b,0),pt(l,b,0)]
      const wide=r-l>b-t
      const A=wide?pt(l+d,n,rise):pt(m,t+d,rise)
      const B=wide?pt(r-d,n,rise):pt(m,b-d,rise)
      const ridge=wide?[A,B,B,A]:[A,A,B,B]
      for(let k=0;k<4;k++){
        const j=(k+1)%4,color=['#505556','#474d4c','#575c59',cap][k]
        tri(p[k],ridge[k],p[j],color,true)
        if(ridge[k]!==ridge[j])tri(ridge[k],ridge[j],p[j],color,true)
      }
      part(m,n,-.06,r-l,.13,b-t,cap)
    }
    hip(-.45,70.85,-.45,13.83,2.3)
    for(const [l,r,end] of [[0,19.7,34.1],[29.1,46.2,33.2],[51.7,70.4,28.7]]){
      hip(l-.46,r+.46,5,end+.48,2.91)
      for(const t of [.24,.71])part(l+(r-l)*t,15,H+2.03,.59,1.35,.62,'#717676')
    }
    hip(19.3,29.5,11,15.17,.82)
    hip(46.52,51.38,11.3,15.25,.79)
    hip(21.98,26.82,12.7,16.65,.79)
    // Courtyard trees stand outside the clear walks.
    for(const [x,z,r] of [[50.96,31.7,3.65],[58,31.5,4.15]]){
      const [u,v]=world(x,z),g=ground(u,v)
      box(u,g+2.1,v,.32,4.2,.33,yaw,'#594738')
      for(let k=0;k<13;k++){
        const angle=k*2.4,dx=Math.cos(angle),dz=Math.sin(angle)
        const y=g+3.75+k*.24,spread=r*Math.sin((k+1)*.213)*.64
        const p=u+dx*spread,q=v+dz*spread
        const leaf=(a,h)=>[p+r*.5*Math.cos(a),y+h,q+r*.5*Math.sin(a)]
        for(let n=0;n<6;n++){
          const a=angle+n*Math.PI/3,b=a+Math.PI/3
          tri(leaf(a,0),[p,y+1.32,q],leaf(b,0),['#53683e','#405b36','#607748'][(n+k)%3],true)
          tri(leaf(b,0),[p,y-.91,q],leaf(a,0),'#374e30',true)
        }
      }
    }
    for(const [x,start,end,width] of [[24.4,14.8,35,9.4],[48.95,13.4,34,5.5]]){
      for(let z=start+1;z<end;z+=2){
        const [u,v]=world(x,z)
        box(u,ground(u,v)-.026,v,2.59,.1,1.98,yaw,'#bcaa99')
        if(z<start+3)continue
        for(const side of [-1,1]){
          const [p,q]=world(x+side*(width/4+.62),z),g=ground(p,q)
          box(p,g+.018,q,width/2-1.43,.1,2,yaw,'#76694e')
          for(let k=0;k<3;k++)box(p,g+.26+k*.09,q+.38*(k-1),.79-k*.09,.55,.73,yaw+k*.52,['#506342','#68794a','#495f39'][k])
        }
      }
    }
  }
  replaceDefault(cell,h,{id:'southside/channing-bowditch/109192946',height,draw,blockedAt})
}
