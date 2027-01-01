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
  function draw(B,{box,tri,ground}){
    const plaster='#dedbd0',trim='#f4ead5',clay='#a25c46',glass='#465460',slate='#656467',wood='#896b54'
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
    function pane(w,s,d,y,l,height){
      part(w,s,d,y,l,height,.13,trim)
      part(w,s,d+.06,y+.09,l-.15,height-.17,.065,glass)
      part(w,s,d+.11,y-.02,l+.13,.09,.23,clay)
      part(w,s,d+.1,y+.08,.046,height-.16,.05,trim)
      part(w,s,d+.1,y+height*.76,l-.1,.045,.05,trim)
    }
    const front=walls[8],m=front.L/2
    walls.forEach((w,n)=>{
      const {L,at}=w,mid=L/2
      const low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.3
      if(n===8){
        for(const side of [-1,1]){
          part(w,mid+side*(mid+.7)/2,0,low,mid-.7,top-low,.22,plaster)
          part(w,mid+side*.7,-.13,base,.11,2.5,.48,trim)
          pane(w,mid+side*1.16,.12,base+.62,.55,1.65)
        }
        part(w,mid,0,base+2.45,1.42,top-base-2.45,.22,plaster)
        part(w,mid,-.22,base+2.12,1.3,.3,.06,wood)
      }else{
        part(w,mid,0,low,L+.09,top-low,.2,plaster)
        if(n===6){
          for(let k=-1;k<=1;k++){
            const s=mid+k*1.34,d=k?.32:.55
            part(w,s,d/2,base,1.38,3.24,d,plaster)
            pane(w,s,d+.04,base+.56,1.29,2.18)
            part(w,s,d/2,base+3.18,1.42,.1,d+.31,clay)
            pane(w,s,.12,base+3.88,k?.94:1.65,1.73)
          }
        }else if(L>2.6){
          const count=Math.floor(L/2.55)
          for(let k=0;k<count;k++)for(const y of [.77,3.97])
            pane(w,(k+.5)*L/count,.12,base+y,1.28,1.57)
        }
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
      const roof=q=>[p[q][0],top,p[q][1]]
      tri(roof(ix.at(k-1)),roof(ix[k]),roof(ix[(k+1)%ix.length]),'#e3e0d9',true)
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
    hip(front,front.L,5.4,1.03)
    hip(walls[3],walls[3].L,3.25,.87)
    part(front,1,-10,top,1.05,.62,1.3,'#aaa8a1')
    // Open porch, shallow gable, narrow fascia and a clear path to the threshold.
    for(const side of [-1,1]){
      const x=m+side*2.02
      const a=point(front,x,1.62,base+2.7),b=point(front,m,1.62,base+4.48)
      const c=point(front,x,-.2,base+2.7),d=point(front,m,-.2,base+4.48)
      tri(a,b,c,slate,true)
      tri(b,c,d,slate,true)
      tri(a,b,point(front,m,1.62,base+2.7),plaster,true)
      const e=[a[0],a[1]-.14,a[2]],f=[b[0],b[1]-.14,b[2]]
      tri(a,b,e,clay,true)
      tri(e,b,f,clay,true)
      part(front,m+side*1.43,1.21,base,.21,2.76,.24,trim)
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
