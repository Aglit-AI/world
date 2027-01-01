// Scenic Ave. OSM contributors / OpenFreeMap, Google aerial and street views
// (April 2011 and March 2025). Heights, rear openings and concealed entries inferred.
import {installed,replaceDefault} from '../outline.js'

const homes=[
  [1457,827135479,8,[[2702,2432],[2703,2444],[2686,2445],[2687,2457],[2679,2458],[2679,2463],[2674,2463],[2674,2461],[2667,2462],[2665,2435]]],
  [1465,827135477,6,[[2709,2466],[2712,2484],[2703,2485],[2704,2494],[2681,2496],[2680,2490],[2662,2493],[2659,2472]]],
  [1471,827135634,1,[[2712,2528],[2654,2535],[2653,2520],[2666,2518],[2665,2504],[2696,2501],[2697,2509],[2701,2509],[2702,2516],[2710,2515]]]
]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [number,id,front,outline] of homes){
    const points=outline.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const ring=h.rim?.[0]
      if(h.rim?.length!==1||ring.length!==points.length)continue
      const p=points.map(([x,z])=>ring.find(([u,v])=>Math.hypot(x-u,z-v)<.42))
      if(p.every(Boolean)&&new Set(p).size===points.length)hits.push({cell,h,p})
    }
    if(hits.length!==1)continue
    const [{cell,h,p}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
       h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
       h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||
       h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    build(cell,h,p,front,number,id)
  }
}

function build(cell,h,p,front,number,id){
  const cottage=number===1457,modern=number===1465,south=number===1471
  const edges=p.map(([x,z],i)=>{
    const [X,Z]=p[(i+1)%p.length],L=Math.hypot(X-x,Z-z),a=(X-x)/L,b=(Z-z)/L
    return {L,yaw:Math.atan2(-b,a),at:(s,d)=>[x+a*s+b*d,z+b*s-a*d],
      local:(u,v)=>[(u-x)*a+(v-z)*b,(u-x)*b-(v-z)*a]}
  })
  const f=edges[front],mid=f.L/2,entry=cottage?mid-3:modern?mid+3:mid+1.6
  const height=cottage?6.1:modern?5.95:6.35
  function blockedAt(x,z){
    const [u,v]=f.local(x,z)
    if(south&&[1.85,9.7].some(s=>Math.hypot(u-s,v-3.6)<.23))return true
    if(south&&Math.abs(v-1.8)<.14&&u>-.3&&u<13.4&&Math.abs(u-entry)>.83)return true
    return edges.some(e=>{
      const [s,d]=e.local(x,z)
      return s>=-.12&&s<=e.L+.12&&Math.abs(d)<.16&&(e!==f||Math.abs(s-entry)>.68)
    })
  }
  function draw(b,{box,tri,glassSheet,ground}){
    const base=b.base,top=b.eave,trim=cottage?'#604237':modern?'#544238':'#eeeade'
    const wall=cottage?'#e0ceae':modern?'#8f816b':'#e5e3d8'
    const put=(e,s,d,y,w,H,t,c)=>{
      const [x,z]=e.at(s,d)
      if(w>0&&H>0)box(x,y+H/2,z,w,H,t,e.yaw,c)
    }
    const face=(...args)=>put(f,...args)
    const grade=(s,d)=>ground(...f.at(s,d))
    for(const e of edges){
      const L=e.L,m=L/2,low=Math.min(base,ground(...e.at(0,0)),ground(...e.at(L,0)))-.24
      const block=(a,b,y,H,c)=>put(e,(a+b)/2,-.105,y,b-a,H,.21,c)
      if(e===f){
        for(const side of [-1,1])face(entry+side*.73,-.31,base,.09,2.4,.72,trim)
        face(entry,-.3,base+2.34,1.55,.13,.78,trim)
        face(entry-.59,-.52,base,.16,2.3,.15,'#684532')
      }
      put(e,m,.025,top-.18,L+.08,.2,.16,trim)
      put(e,m,.015,base+2.83,L,.15,.08,trim)
      const panes=e===f&&modern?5:Math.floor(L/3)
      for(const upper of [false,true]){
        const bottom=upper?base+2.93:low,head=upper?top:base+2.93
        const openings=[]
        if(!upper&&e===f)openings.push({left:entry-.73,right:entry+.73,door:true})
        for(let k=0;k<panes;k++){
          const step=L/panes,s=(k+.5)*step
          if(!upper&&e===f&&Math.abs(s-entry)<step/2+.8)continue
          const ribbon=upper&&modern&&e===f
          const w=ribbon?step-.12:Math.min(1.92,step*.66)
          openings.push({left:s-w/2,right:s+w/2,ribbon})
        }
        let cursor=0
        for(const {left,right,door,ribbon} of openings.sort((a,b)=>a.left-b.left)){
          block(cursor,left,bottom,head-bottom,wall)
          cursor=right
          if(door){
            block(left,right,base+2.38,head-base-2.38,wall)
            continue
          }
          const y=base+(upper?3.58:.91),H=ribbon?2.05:1.52
          const w=right-left,s=(left+right)/2
          block(left,right,bottom,y-bottom,wall)
          block(left,right,y+H,head-y-H,wall)
          for(const x of [left,right])put(e,x,-.085,y,.064,H,.19,trim)
          for(const v of [y,y+H])put(e,s,-.065,v-.034,w+.06,.068,.23,trim)
          const sill=x=>{
            const [u,v]=e.at(x,-.121)
            return [u,y+.034,v]
          }
          glassSheet(sill(left+.032),sill(right-.032),H-.068)
          if(south&&upper&&(e===f||e===edges[3])){
            // March 2025 photo: three lights across the pale street-facing group.
            for(const shift of [-w/6,w/6])put(e,s+shift,-.074,y,.045,H,.084,trim)
          }else if(!ribbon)put(e,s,-.074,y,.052,H,.084,trim)
          if(cottage)put(e,s,-.074,y+1.15,w,.05,.084,trim)
        }
        block(cursor,L,bottom,head-bottom,wall)
      }
    }
    // Cut the survey polygon at each ridge and return. Each strip has
    // straight sides, even where a wing steps back from the street.
    const uv=p.map(pt=>{
      const [s,d]=f.local(...pt)
      return cottage?[-d,s]:[s,d]
    })
    const cuts=cottage?[4.6,9.2]:south?[mid,2*mid,3*mid,4*mid]:[]
    const roof=q=>top+(modern? 0.08:cottage?Math.max(0,2.45-.53*Math.abs(q-4.6)):
      Math.max(0,1.08-.3*Math.min(Math.abs(q-mid),Math.abs(q-3*mid))))
    const pos=(q,r,y=roof(q))=>{
      const [x,z]=cottage?f.at(r,-q):f.at(q,r)
      return [x,y,z]
    }
    const shade=modern?'#ebece7':cottage?'#775247':'#656873'
    const levels=[...new Set([...uv.map(v=>v[0]),...cuts])].sort((x,y)=>x-y)
    for(let i=1;i<levels.length;i++){
      const a=levels[i-1],c=levels[i],m=(a+c)/2
      if(c-a<1e-6)continue
      const spans=[]
      uv.forEach(([x,y],k)=>{
        const [u,v]=uv[(k+1)%uv.length]
        if((x>m)!==(u>m))spans.push(t=>y+(v-y)*(t-x)/(u-x))
      })
      spans.sort((l,r)=>l(m)-r(m))
      for(let k=0;k<spans.length;k+=2){
        const l=spans[k],r=spans[k+1]
        const A=pos(a,l(a)),B=pos(c,l(c)),C=pos(c,r(c)),D=pos(a,r(a))
        const tint=roof(c)>roof(a)?(south?'#777e8a':'#896353'):shade
        tri(A,B,C,tint,true)
        tri(A,C,D,tint,true)
        // Reuse roof strips so both levels follow the stepped outline.
        for(const [y,up] of [[base,true],[base+2.78,false],[base+2.94,true],[top-.04,false]]){
          const [a0,b0,c0,d0]=[A,B,C,D].map(([x,,z])=>[x,y,z])
          if(up){
            tri(a0,b0,c0,'#ad906f')
            tri(a0,c0,d0,'#ad906f')
          }else{
            tri(a0,c0,b0,'#e3dac8')
            tri(a0,d0,c0,'#e3dac8')
          }
        }
      }
    }
    uv.forEach(([x,y],i)=>{
      const [u,v]=uv[(i+1)%uv.length]
      const steps=[0,...cuts.map(q=>(q-x)/(u-x)).filter(t=>t>0&&t<1).sort((a,b)=>a-b),1]
      for(let k=1;k<steps.length;k++){
        const point=t=>pos(x+(u-x)*t,y+(v-y)*t)
        const A=point(steps[k-1]),B=point(steps[k]),C=[B[0],top-.03,B[2]],D=[A[0],top-.03,A[2]]
        tri(A,B,C,wall)
        tri(A,C,D,wall)
      }
    })
    if(modern){
      face(mid,.48,top,f.L+1.5,.18,1.5,shade)
      for(let i=0;i<34;i++)face((i+.5)*f.L/34,.09,base+2.94,f.L/34-.018,.56,.12,i%3?'#786b54':'#92866c')
      for(const s of [1.6,4.8,7.9])face(s,-10,top+.08,.92,.16,.9,'#71828d')
    }else if(cottage){
      face(mid,-4.65,top+2.35,f.L+.32,.18,.23,shade)
      face(mid+2,-4.4,top+1.52,.68,2,.79,'#8c6950')
    }else{
      for(const d of [-6,-14,-18])face(mid-1,d,roof(mid-1),.78,.19,1.2,'#414e61')
    }
    if(!south){
      const start=modern?-2.15:1,end=modern?0:mid+2
      face((start+end)/2,.78,base+2.77,end-start,.2,1.56,trim)
      for(let s=start;s<=end;s+=.23)face(s,1.51,base+2.96,.055,.94,.06,trim)
      face((start+end)/2,1.51,base+3.89,end-start,.09,.1,trim)
      for(const s of [start,end]){
        const g=grade(s,1.42)
        face(s,1.42,g,.16,base+2.83-g,.16,trim)
      }
    }
    const run=south?5:modern?11:6
    for(let k=0;k<run*3;k++){
      const d=(k+.5)/3,y=grade(entry,d),rise=Math.max(0,base-grade(entry,1))
      const surface=k<5?Math.max(y,base-rise*(k/5)):y
      face(entry,d,y-.11,1.52,surface-y+.15,.34,'#b0a89a')
      if(modern)face(mid-.85,d,grade(mid-.85,d)-.08,5.94,.115,.34,'#a49f93')
    }
    if(south){
      for(let s=-.3;s<13.4;s+=.19)if(Math.abs(s-entry)>.83)
        face(s,1.8,grade(s,1.8)-.04,.175,1.63,.095,s%1>.6?'#574339':'#4f3932')
      for(let s=0;s<13;s+=1.3)face(s,5.7,grade(s,5.7)-.14,1.31,.52,.18,'#705744')
    }
    if(south){
      // Two forked trees above the board fence. Branches taper continuously.
      function limb(A,B,r,t){
        const pt=([x,y,z],w,k)=>[x+w*Math.cos(k),y,z+w*Math.sin(k)]
        for(let k=0;k<6;k++){
          const a=k*Math.PI/3,b=a+Math.PI/3,c=k%3?'#675542':'#79694e'
          tri(pt(A,r,a),pt(B,t,a),pt(B,t,b),c)
          tri(pt(A,r,a),pt(B,t,b),pt(A,r,b),c)
        }
      }
      for(const s of [1.85,9.7]){
        const [x,z]=f.at(s,3.6),y=grade(s,3.6),fork=[x+.15,y+2.15,z]
        limb([x,y-.18,z],[x,y+.39,z],.42,.22)
        limb([x,y+.39,z],fork,.22,.16)
        for(let k=0;k<6;k++){
          const a=2.4*k+s,u=Math.cos(a),v=Math.sin(a)
          const joint=[x+1.13*u,y+3.4+k*.21,z+v]
          limb(fork,joint,.105,.073)
          for(const sign of [-1,1]){
            const X=joint[0]+u-sign*v*.71,Y=joint[1]+1.44,Z=joint[2]+v+sign*u*.71
            limb(joint,[X,Y,Z],.074,.027)
            for(let j=0;j<13;j++){
              const m=j*2.4,r=.4+(j%4)*.29,U=X+r*Math.cos(m),V=Z+r*Math.sin(m),H=Y+.85*Math.cos(j*1.7)
              const peak=[U,H+.65,V],foot=[U,H-.53,V]
              for(let n=0;n<5;n++){
                const leaf=l=>[U+.83*Math.cos(l*1.257),H,V+.83*Math.sin(l*1.257)]
                tri(leaf(n+1),leaf(n),peak,['#445531','#596b35','#677b42'][j%3])
                tri(leaf(n),leaf(n+1),foot,'#34492b')
              }
            }
          }
        }
      }
    }
    // Layered evergreen sprays and dry grass tussocks on the sloping bank.
    const plant=(s,d,r,dry)=>{
      const y=grade(s,d)
      for(let j=0;j<9;j++){
        const a=j*2.4,u=s+r*.52*Math.cos(a),v=d+r*.52*Math.sin(a)
        const [x,z]=f.at(u,v),[X,Z]=f.at(s,d)
        const w=r*.37,H=r*(1.23+.36*Math.sin(j*4+s))
        const tip=[x,y+H,z],left=[X-w,y,Z],right=[X+w,y,Z],back=[X,y,Z-w],near=[X,y,Z+w]
        const c=dry?['#c0a05b','#ad8d4e','#e0bd74']:['#44552a','#607339','#82934b']
        for(const [k,P,Q] of [[0,left,near],[1,near,right],[2,right,back],[1,back,left]])tri(P,Q,tip,c[k])
      }
    }
    for(let i=0;i<(south?21:16);i++){
      const s=south? 0.3+(i%7)*1.83:modern? 0.35+(i%8)*.65:mid+.9+(i%8)*.61
      const d=south?2.45+Math.floor(i/7)*1.24:modern?7.25+Math.floor(i/8)*1.22:2.5+Math.floor(i/8)*1.31
      if(Math.abs(s-entry)>1.05)plant(s+.18*Math.sin(i),d+.28*Math.cos(i),south? 0.32:.84+.19*Math.cos(i),south)
    }
  }
  replaceDefault(cell,h,{id:'scenic-'+id,height,draw,blockedAt})
}
