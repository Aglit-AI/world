// Hill Court, north side. OSM ways 463282389–391, Google Maps aerial
// 37.88006,-122.261 and March 2025 Street View. Rear openings, heights,
// side doors, yard depths and slopes inferred. No signs or interiors added.
import {installed,replaceDefault} from '../outline.js'

const plans=[
 [[3170,2852],[3174,2878],[3160,2880],[3156,2854]],
 [[3149,2851],[3151,2859],[3152,2859],[3154,2870],[3153,2870],[3154,2879],[3139,2881],[3134,2854]],
 [[3121,2851],[3126,2877],[3111,2880],[3109,2872],[3092,2875],[3089,2857]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 plans.forEach((plan,k)=>{
  const p=plan.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
  // OpenFreeMap 20261227 drops the two tiny jog vertices at 2509.
  const simple=k===1?p.filter((_,n)=>n!==1&&n!==2):p
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   const expected=r?.length===p.length?p:simple
   if(h.rim?.length===1&&r.length===expected.length&&expected.every(([x,z])=>r.some(([u,v])=>Math.hypot(x-u,z-v)<.58)))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.part||h.lift||h.tiered||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.planOnly||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.residence||h.front?.entrance!=null||h.heritage||h.reconstruction||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const front=k===1?5:1, floors=k===2?2:3,H=floors*2.87
  const walls=p.map(([x,z],n)=>{
   const [u,v]=p[(n+1)%p.length],w=Math.hypot(u-x,v-z),a=(u-x)/w,b=(v-z)/w
   return {w,x,z,a,b,at:(s,d=0)=>[x+s*a+d*b,z+s*b-d*a]}
  })
  const F=walls[front],W=F.w,entry=k===2?3:front
  const door=walls[entry].w*[.81,.77,.18][k]
  function blockedAt(x,z){
   return walls.some(({a,b,x:u,z:v,w},n)=>{
    const s=(x-u)*a+(z-v)*b
    return s>-.1&&s<w+.1&&Math.abs((x-u)*b-(z-v)*a)<.15&&(n!==entry||Math.abs(s-door)>.8)
   })
  }
  function draw(build,{box,tri,ground}){
   const B=build.base,stucco=['#d8bda5','#eed4a4','#efeee8'][k],trim=['#604b40','#fff4d9','#44494a'][k]
   const roof=['#787b84','#847b70','#aeb2b1'][k]
   const point=(s,d,y)=>{const [x,z]=F.at(s,d);return [x,B+y,z]}
   function face(A,C,D,E,c){tri(A,C,D,c,true);tri(A,D,E,c,true)}
   walls.forEach(({w,x,z,a,b,at},n)=>{
    const yaw=Math.atan2(-b,a),low=Math.min(B,ground(x,z),ground(...at(w)))-B-.24
    function slab(l,r,y,t,c,d=0,depth=.18){
     if(r<=l||t<=y)return
     const [u,v]=at((l+r)/2,d)
     box(u,B+(t+y)/2,v,r-l,t-y,depth,yaw,c)
    }
    const street=n===front
    for(let f=0;f<floors;f++){
     const y=f*2.87,t=y+2.87,start=f?y:low
     const count=Math.floor(w/3)
     let bays=Array.from({length:count},(_,m)=>[(m+.5)*w/count,.68,'pane'])
     if(street){
      if(k===2)bays=f?[[.74*w,1.04,'pane']]:[[w/2,w*.44,'garage']]
      else if(!f)bays=k?[]:[[.29*w,1.48,'garage']]
      else bays=k?[[w*.23,.61,'pane'],[w*.77,.66,'pane']]:[[w*.32,1.67,'pane'],[w*.8,.68,'pane']]
     }
     if(n===entry&&!f)bays=[...bays.filter(([s,r])=>Math.abs(s-door)>r+.89),[door,.81,'door']].sort((a,b)=>a[0]-b[0])
     let end=0
     for(const [s,r,type] of bays){
      const l=s-r,R=s+r,head=y+2.36
      slab(end,l,start,t,stucco)
      slab(l,R,head,t,stucco)
      if(type==='pane'){
       const sill=y+.86
       slab(l,R,start,sill,stucco)
       slab(l,R,sill,head,'#657986',-.055,.045)
       slab(l-.07,R+.07,sill-.075,sill+.04,trim,.075,.24)
       slab(l,R,head-.05,head+.05,trim,.07,.14)
       const m=r>1.3?3:2
       for(let q=0;q<=m;q++){const u=l+2*r*q/m;slab(u-.034,u+.034,sill,head,trim,.035,.12)}
       if(k===1)slab(l,R,y+1.65,y+1.7,trim,.04,.1)
      }else if(type==='garage'){
       slab(l,R,start,head,'#edeae2',-.04,.1)
       for(let q=1;q<=4;q++)slab(l,R,q*.47,q*.47+.024,'#b5b2ab',.02,.04)
      }else{
       for(const u of [l,R])slab(u-.05,u+.05,0,head,trim,.02,.35)
       slab(l,R,head,head+.12,trim,.16,.62)
      }
      end=R
     }
     slab(end,w,start,t,stucco)
    }
    slab(-.16,w+.16,H-.15,H+.06,trim,.08,.52)
    if(!street&&!(k===2&&n===3))return
    if(k===0){
     slab(.54*w,.65*w,2.7,H+2.1,stucco,.19,.52)
     slab(.52*w,.67*w,H+2.1,H+2.22,trim,.19,.61)
     for(const u of [.015,.57])slab(u*w,u*w+.13,low,5.8,trim,.48,1.05)
     slab(0,.59*w,2.38,3.68,stucco,.56,1.09)
     slab(0,.59*w,5.25,5.48,trim,.56,1.18)
     slab(0,.59*w,3.68,5.25,'#768690',1.05,.08)
     for(let m=0;m<=3;m++)slab(.19*w*m,.19*w*m+.09,3.68,5.25,trim,1.11,.1)
    }else if(k===1){
     slab(.47*w,.58*w,0,H+1.36,stucco,.22,.63)
     slab(.45*w,.6*w,H+1.36,H+1.47,trim,.22,.72)
     slab(.39*w,w,2.57,2.87,stucco,1,2.15)
     slab(.69*w,w,2.87,3.84,stucco,2,.19)
     for(let m=0;m<6;m++)slab(.39*w,.69*w,2.9+.17*m,2.99+.17*m,'#99694a',2,.09)
     for(const u of [.4,.95])slab(w*u,w*u+.22,low,2.6,stucco,1.93,.25)
    }else if(street){
     for(let u=.1;u<w;u+=.17)slab(u,u+.055,2.58,2.71,trim,.37,.83)
    }else{
     slab(.49*w,w,2.77,3,trim,.52,1.18)
     for(let u=.49*w;u<w;u+=.11)slab(u,u+.065,3,3.94,trim,1.06,.08)
     slab(.49*w,w,3.91,4,trim,1.06,.1)
    }
   })
   if(k===2){
    for(const [a,b,c] of [[0,1,2],[0,2,3],[0,3,5],[3,4,5]]){
     const v=n=>[p[n][0],B+H,p[n][1]]
     tri(v(a),v(b),v(c),roof,true)
    }
   }else{
    const depth=walls[k?6:0].w,run=k?W*.45:0
    const A=point(-.32,.32,H),C=point(W+.32,.32,H)
    const D=point(W+.32,-depth-.32,H),E=point(-.32,-depth-.32,H)
    const R=point(W/2,-run,H+(k?1.12:1.95)),S=point(W/2,-depth+run,H+(k?1.12:1.95))
    face(A,E,S,R,roof);face(C,R,S,D,roof)
    tri(A,R,C,k?roof:stucco,true);tri(E,D,S,k?roof:stucco,true)
   }
   const yaw=Math.atan2(-F.b,F.a)
   const pos=(s,d,h=0)=>{const [x,z]=F.at(s,d);return [x,ground(x,z)+h,z]}
   function garden(s,d,y,r,color){
    const [x,v,z]=pos(s,d,y)
    for(let m=0;m<9;m++){
     const leaf=t=>[x+r*Math.cos(t),v+r*(.45+.12*Math.sin(5*t)),z+r*.83*Math.sin(t)]
     const a=leaf(m*2*Math.PI/9),b=leaf((m+1)*2*Math.PI/9)
     tri([x,v+r*1.17,z],a,b,color,true);tri([x,v-.06,z],b,a,'#395030',true)
    }
   }
   const path=k===2?W+1.22:k===1?-.81:door
   // Hill Court rises eastward. Keep the treads level across the slope,
   // sink the cheek faces into grade and connect the timber rails at each post.
   const stepTop=q=>pos(path,.22+.43*q)[1]+.055+(k===1?(8-q)*.095:0)
   for(let q=0;q<9;q++){
    const d=.22+.43*q,top=stepTop(q),[x,z]=F.at(path,d)
    const low=Math.min(pos(path-.62,d)[1],pos(path+.62,d)[1],top)-.16
    box(x,(top+low)/2,z,1.24,top-low,.43,yaw,k===1?'#95543f':'#bcb8aa')
    if(k!==1)continue
    box(x,top+.021,z,1.28,.052,.452,yaw,'#c4b9a5')
    for(const side of [-.71,.71]){
     const s=path+side,[u,v]=F.at(s,d),foot=ground(u,v)-.09
     if(!(q%2))box(u,(foot+top+.93)/2,v,.098,top+.93-foot,.098,yaw,'#944937')
     if(q===8)continue
     const end=stepTop(q+1)
     const corner=(a,b,c)=>point(s+a,d+b*.43,(b?end:top)+c-B)
     for(const a of [-.056,.056])face(corner(a,0,.87),corner(a,1,.87),corner(a,1,.98),corner(a,0,.98),'#763d2d')
     face(corner(-.056,0,.98),corner(.056,0,.98),corner(.056,1,.98),corner(-.056,1,.98),'#aa7150')
    }
   }
   const s=k===2?W+2.65:k===1?W*.27:-.56
   for(let m=0;m<18;m++){
    const u=s+.69*Math.sin(m*2.4),d=1.1+.15*m
    const r=.32+.17*Math.cos(m*3)**2
    garden(u,d,0,r,m%2?'#587441':'#728346')
    if(m%3===0)garden(u,d,r,.12,'#bd6481')
   }
   if(k){
    const [x,y,z]=pos(s,2.1)
    function limb(a,b,r,t){
     for(let n=0;n<6;n++){
      const pt=(v,w,q)=>[v[0]+w*Math.cos(q*Math.PI/3),v[1],v[2]+w*Math.sin(q*Math.PI/3)]
      face(pt(a,r,n),pt(b,t,n),pt(b,t,n+1),pt(a,r,n+1),'#705843')
     }
    }
    const h=k===1?1.25:2.4
    limb([x,y-.14,z],[x+.09,y+h,z],.155,.066)
    for(let m=0;m<9;m++){
     const a=m*2.4,r=k===1?.58:1.29
     const tip=[x+Math.cos(a)*r,y+h+.5+m*.22,z+Math.sin(a)*r]
     limb([x+.09,y+h,z],tip,.052,.016)
     for(let j=0;j<3;j++){
      const v=[tip[0]+.42*Math.sin(a+j),tip[1]+.48,tip[2]+.36*Math.cos(a+j)]
      limb(tip,v,.017,.006)
      if(k===1||j===0)garden(s+(v[0]-x)*F.a+(v[2]-z)*F.b,2.1+(v[0]-x)*F.b-(v[2]-z)*F.a,v[1]-y-.2,k===1?.38:.19,m%2?'#899047':'#65783e')
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'hillCourt'+(463282389+k),height:H,draw,blockedAt})
 })
}
