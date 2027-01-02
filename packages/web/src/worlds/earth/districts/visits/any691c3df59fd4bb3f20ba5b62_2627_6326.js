// 1683 La Loma. OSM contributors way 826209147, January 2021 street view and aerial.
// Side and rear openings, grade transitions and heights inferred. The small roof at
// 826209139 is screened from La Vereda, so leave its existing representation intact.
import {installed,replaceDefault} from '../outline.js'

const outline=[[3929,3199],[3932,3218],[3926,3219],[3926,3222],[3907,3225],[3907,3223],[3897,3224],[3895,3213],[3890,3213],[3889,3205],[3900,3204],[3900,3202],[3924,3198],[3924,3200]]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  const corners=outline.map(([x,y])=>frame.position(
    Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||h.rim[0].length!==corners.length)continue
    const p=corners.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(x-u,z-v)<.45))
    if(p.every(Boolean)&&new Set(p).size===p.length)hits.push({cell,h,p})
  }
  if(hits.length!==1)return
  const [{cell,h,p}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
    h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
    h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||
    h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const walls=p.map(([x,z],n)=>{
    const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
    return {L,yaw:Math.atan2(-b,a),at:(s,d)=>[x+a*s+b*d,z+b*s-a*d],
      local:(X,Z)=>[(X-x)*a+(Z-z)*b,(X-x)*b-(Z-z)*a]}
  })
  function blockedAt(x,z){
    const [s,d]=walls[8].local(x,z),u=Math.abs(s-walls[8].L/2)
    if(Math.abs(d-1.21)<.18&&Math.abs(u-1.43)<.17)return true
    if(Math.abs(d-2.85)<.16&&u>.84&&u<2.16)return true
    if(d>1.42&&d<4.02&&Math.abs(u-.87)<.09)return true
    return walls.some(({local,L},n)=>{
      const [u,v]=local(x,z)
      return Math.abs(v)<.16&&u>-.1&&u<L+.1&&(n!==8||Math.abs(u-L/2)>.66)
    })
  }
  function draw(B,{box,tri,ground,glassSheet}){
    const plaster='#dedbd0',trim='#f4ead5',clay='#a25c46',slate='#656467',wood='#896b54'
    const base=B.base,top=B.eave-1.45
    function part(w,s,d,y,l,h,t,c){
      if(h<=0||l<=0)return
      const [x,z]=w.at(s,d)
      box(x,y+h/2,z,l,h,t,w.yaw,c)
    }
    function point(w,s,d,y){
      const [x,z]=w.at(s,d)
      return [x,y,z]
    }
    // Each storey is a sequence of solid piers and open spans. The same
    // jamb coordinates define the cut, reveal, sash and clear sheet.
    function span(w,left,right,d,bottom,ceiling,openings){
      function solid(a,b,y,end){
        part(w,(a+b)/2,d,y,b-a,end-y,.2,plaster)
      }
      let cursor=left
      for(const [s,width,y,height,door] of openings){
        const a=s-width/2,b=s+width/2,head=y+height
        solid(cursor,a,bottom,ceiling)
        solid(a,b,bottom,y)
        solid(a,b,head,ceiling)
        cursor=b
        if(door)continue
        for(const x of [a+.035,b-.035])part(w,x,d,y,.07,height,.19,trim)
        for(const t of [y,head-.07])part(w,s,d,t,width,.07,.19,trim)
        part(w,s,d+.07,y-.04,width+.08,.08,.23,clay)
        part(w,s,d+.025,y+.07,.04,height-.14,.055,trim)
        part(w,s,d+.025,y+height*.76,width-.14,.04,.055,trim)
        glassSheet(point(w,a+.07,d-.025,y+.07),point(w,b-.07,d-.025,y+.07),height-.14)
      }
      solid(cursor,right,bottom,ceiling)
    }
    const front=walls[8],m=front.L/2,upper=base+3.24
    walls.forEach((w,n)=>{
      const {L,at}=w,mid=L/2
      const low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.3
      if(n===8){
        span(w,0,L,0,low,top,[
          [mid-1.16,.55,base+.62,1.65],[mid,1.4,base,2.45,true],
          [mid+1.16,.55,base+.62,1.65]
        ])
        for(const side of [-1,1])part(w,mid+side*.7,-.13,base,.11,2.5,.48,trim)
        part(w,mid,-.22,base+2.12,1.3,.3,.06,wood)
      }else if(n===6){
        // Project the whole lower bay envelope, including its floor and returns.
        const left=mid-2.01,right=mid+2.01
        span(w,0,left,0,low,upper,[])
        span(w,right,L,0,low,upper,[])
        for(const k of [-1,0,1]){
          const s=mid+k*1.34,d=k?.32:.55
          span(w,s-.67,s+.67,d,low,upper,[[s,1.22,base+.56,2.18]])
          part(w,s,d/2,base-.11,1.34,.11,d,wood)
          part(w,s,d/2,upper-.09,1.34,.1,d+.28,clay)
        }
        for(const side of [-1,1]){
          part(w,mid+side*2.01,.16,low,.1,upper-low,.34,plaster)
          part(w,mid+side*.67,.435,low,.08,upper-low,.24,trim)
        }
        span(w,0,L,0,upper,top,[-1,0,1].map(k=>[mid+k*1.39,k?.91:1.65,base+3.88,1.73]))
      }else{
        const count=L>2.6?Math.floor(L/2.55):0
        const row=y=>Array.from({length:count},(_,k)=>[(k+.5)*L/count,1.28,base+y,1.57])
        span(w,-.045,L+.045,0,low,upper,row(.77))
        span(w,-.045,L+.045,0,upper,top,row(3.97))
      }
      part(w,mid,0,top-.17,L+.36,.16,.51,trim)
      part(w,mid,.16,top-.08,L+.41,.1,.27,clay)
      part(w,mid,-.05,top,L+.22,.12,.44,slate)
    })
    // Split the stepped plan into triangles without spanning either side setback.
    const ix=p.map((_,n)=>n)
    function cross(a,b,c){
      const [x,z]=p[a],[u,v]=p[b],[r,t]=p[c]
      return (u-x)*(t-z)-(v-z)*(r-x)
    }
    while(ix.length>=3){
      const k=ix.findIndex((b,j)=>{
        const a=ix.at(j-1),c=ix[(j+1)%ix.length]
        return cross(a,b,c)>0&&!ix.some(q=>q!==a&&q!==b&&q!==c&&
          cross(a,b,q)>=0&&cross(b,c,q)>=0&&cross(c,a,q)>=0)
      })
      if(k<0)break
      const face=[ix.at(k-1),ix[k],ix[(k+1)%ix.length]]
      for(const [y,color] of [[base,wood],[upper-.12,plaster],[upper,wood],[top-.11,plaster],[top,'#e3e0d9']]){
        const [a,b,c]=face.map(q=>[p[q][0],y,p[q][1]])
        tri(a,b,c,color,true)
      }
      ix.splice(k,1)
    }
    function hip(w,l,depth,rise){
      const A=point(w,-.3,.4,top),B=point(w,l+.3,.4,top)
      const C=point(w,l+.3,-depth,top),D=point(w,-.3,-depth,top)
      const E=point(w,l/2,-1.55,top+rise),F=point(w,l/2,-depth+1.2,top+rise)
      tri(A,B,E,slate,true)
      tri(B,C,F,'#56565a',true)
      tri(B,F,E,'#56565a',true)
      tri(C,D,F,slate,true)
      tri(D,A,E,'#797879',true)
      tri(D,E,F,'#797879',true)
    }
    hip(walls[6],walls[6].L,5,1.45)
    // January street photo: a broad slate slope drops toward the porch.
    // Its rear tie-in and projection are inferred from the visible eave.
    hip(walls[3],walls[3].L,3.25,.87)
    part(front,1,-10,top,1.05,.62,1.3,'#aaa8a1')
    const width=front.L+.72,lip=base+4.68
    const slope=(x,t)=>point(front,m+x,(1-t)*1.38-t*.48,lip+t*(top+.47-lip))
    for(let k=0;k<12;k++){
      const t=k/12,u=(k+1)/12
      const a=slope(-width/2,t),b=slope(width/2,t)
      const c=slope(width/2,u),d=slope(-width/2,u)
      const shade=['#706f70','#747373','#6c6c6d'][k%3]
      tri(a,b,c,shade,true)
      tri(a,c,d,shade,true)
    }
    part(front,m,1.32,lip-.16,width,.16,.18,clay)
    part(front,m,.65,lip-.22,width,.08,1.42,trim)
    for(const side of [-1,1]){
      const end=side*width/2
      tri(slope(end,0),slope(end,1),point(front,m+end,-.48,lip),slate,true)
      const x=m+side*2.02
      const a=point(front,x,1.68,base+2.7),b=point(front,m,1.68,base+4.6)
      const c=point(front,x,-.2,base+2.7),d=point(front,m,-.2,base+4.6)
      tri(a,b,c,slate,true)
      tri(b,c,d,slate,true)
      tri(point(front,x,1.54,base+2.7),point(front,m,1.54,base+4.6),
          point(front,m,1.54,base+2.7),'#d6ddd5',true)
      for(const [offset,color] of [[0,clay],[.12,trim]]){
        const strip=(p,h)=>[p[0],p[1]-offset-h,p[2]]
        tri(strip(a,0),strip(b,0),strip(a,.12),color,true)
        tri(strip(a,.12),strip(b,0),strip(b,.12),color,true)
      }
      part(front,m+side*1.43,1.21,base,.21,2.76,.24,trim)
      part(front,m+side*1.43,1.21,base+2.48,.31,.22,.33,trim)
    }
    part(front,m,.68,base-.16,3.42,.15,1.65,'#ab9b8a')
    // The approach beyond the photographed porch is inferred. Keep a continuous
    // clear run between the handrails and through the hedge on the hillside.
    const rise=Math.max(0,base-ground(...front.at(m,4.05)))
    const steps=Math.max(1,Math.min(10,Math.ceil(rise/.17)))
    for(let k=0;k<steps;k++){
      const d=1.5+(k+.5)*2.55/steps,y=base-rise*k/steps
      part(front,m,d,base-rise-.14,1.78,y-base+rise+.14,2.55/steps+.01,'#a99986')
      for(const side of [-1,1]){
        part(front,m+side*.87,d,y,.055,.86,.055,wood)
        part(front,m+side*.87,d,y+.84,.085,.075,2.55/steps+.02,wood)
      }
    }
    for(const side of [-1,1]){
      for(let k=0;k<3;k++){
        const s=m+side*(1.1+.4*k),g=ground(...front.at(s,2.85))
        for(let y=g-.08;y<base;y+=.21)part(front,s,2.85,y,.4,.202,.14,wood)
        if(k!==1)part(front,s,2.85,Math.min(base,g),.09,1.01+Math.max(0,base-g),.1,'#675344')
      }
      for(const y of [.37,.86])part(front,m+side*1.5,2.85,base+y,1.2,.07,.09,wood)
    }
    function shrub(s,d,r,h){
      const [x,z]=front.at(s,d),g=ground(x,z)
      const ring=Array.from({length:11},(_,k)=>{
        const a=k*2*Math.PI/11,t=r*(.84+.13*Math.sin(7*k))
        return [x+t*Math.cos(a),g+h*(.52+.08*Math.sin(k)),z+t*Math.sin(a)]
      })
      const crown=[x+.08*Math.sin(s),g+h,z+.08*Math.cos(s)]
      ring.forEach((u,k)=>{
        const v=ring[(k+1)%ring.length]
        tri([x,g-.06,z],u,v,'#40532d',true)
        tri(u,v,crown,k%2?'#748049':'#556534',true)
      })
    }
    for(let k=0;k<18;k++){
      const s=-3.6+k*.44
      if(Math.abs(s-m)>1.42)shrub(s,3.56,.56,1.06+.08*Math.sin(k))
    }
    for(let k=0;k<6;k++)shrub(4.7+.2*Math.sin(k),.28+k*.54,.87,1.9+.38*Math.cos(k))
  }
  replaceDefault(cell,h,{id:'laLoma1683',height:7.95,draw,blockedAt})
}
