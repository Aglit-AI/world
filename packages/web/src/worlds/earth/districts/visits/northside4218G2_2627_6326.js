// EFTO-4262. OpenFreeMap 20261227, Google Maps aerial 37.87682,-122.26012.
// March 2025 Street View from Euclid at 37.87660 and 37.87675.
// Heights, pitch, obscured entrance, side/rear openings and grade inferred.
import {installed,replaceDefault} from '../outline.js'
const plans=[
 [[3283,3663],[3284,3667],[3293,3665],[3293,3668],[3302,3667],[3302,3671],[3300,3671],[3302,3681],[3287,3683],[3287,3688],[3268,3691],[3264,3666]],
 [[3310,3607],[3315,3640],[3314,3641],[3316,3654],[3291,3658],[3288,3645],[3263,3649],[3259,3627],[3292,3621],[3290,3610]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 plans.forEach((plan,k)=>{
  const pt=([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180)
  const p=plan.map(pt),hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length===1&&r.length===p.length&&p.every(([x,z])=>r.some(([u,v])=>Math.hypot(x-u,z-v)<.62)))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.part||h.lift||h.tiered||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.planOnly||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.residence||h.front?.entrance!=null||h.heritage||h.reconstruction||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const front=k?6:10,H=k?8.25:10.8
  const walls=p.map(([x,z],n)=>{
   const [u,v]=p[(n+1)%p.length],w=Math.hypot(u-x,v-z),a=(u-x)/w,b=(v-z)/w
   return {w,a,b,x,z,at:(s,d=0)=>[x+a*s+b*d,z+b*s-a*d]}
  })
  const door=walls[front].w*(k?.78:.5)
  function blockedAt(x,z){
   return walls.some(({x:u,z:v,a,b,w},n)=>{
    const s=(x-u)*a+(z-v)*b
    return s>-.1&&s<w+.1&&Math.abs((x-u)*b-(z-v)*a)<.16&&(n!==front||Math.abs(s-door)>.94)
   })
  }
  function draw(build,{box,tri,ground,T}){
   const base=build.base,top=build.eave,light='#eee2c9',dark='#423735'
   walls.forEach(({w,a,b,at,x,z},n)=>{
    const face=n===front,wing=k&&n>=2&&n<=4,wall=k?(wing?'#b86f5b':'#934f40'):'#e7dfd4'
    const yaw=Math.atan2(-b,a),low=Math.min(ground(x,z),ground(...at(w)),base)-base-.15
    function slab(l,r,y,t,c,d=0,th=.2){
     if(r<=l||t<=y)return
     const [u,v]=at((l+r)/2,d)
     box(u,base+(y+t)/2,v,r-l,t-y,th,yaw,c)
    }
    const floors=k?2:3,step=H/floors
    const bays=face?(k?[.22,.51,.78]:[.18,.5,.82]):Array.from({length:Math.floor(w/3.1)},(_,i)=>(i+.5)/Math.floor(w/3.1))
    for(let f=0;f<floors;f++){
     let prev=0
     const y=f*step,t=y+step
     for(const frac of bays){
      const s=w*frac,entry=face&&!f&&Math.abs(s-door)<.02
      const half=entry?.94:face&&!k?1.18:face?.84:.73,l=s-half,r=s+half
      const bot=y+(k?1.05:.87),head=entry?2.45:y+(k?3.13:2.64)
      slab(prev,l,f?y:low,t,wall)
      slab(l,r,head,t,wall)
      if(entry){
       for(const side of [-1,1]){
        const q=s+side*.99
        slab(q-.06,q+.06,low,head,light,-.39,.98)
        slab(q-.04,q+.04,0,head,dark,-.84,.1)
       }
       slab(l,r,head,head+.12,light,-.42,.96)
       for(let m=0;m<18;m++){
        const u=(m+.5)/18*2-1
        slab(l+m*1.88/18,l+(m+1)*1.88/18,head-.54+.54*Math.sqrt(1-u*u),head,light,.08,.19)
       }
      }else{
       slab(l,r,f?y:low,bot,wall)
       slab(l,r,bot,head,k?'#526571':'#687682',-.057,.045)
       const trim=k?light:dark
       for(const q of [l,r,s-.49*half,s+.49*half,...(k?[s]:[])])slab(q-.026,q+.026,bot,head,trim,.015,.085)
       for(const q of [bot,head,head-.39,...(k?[bot+.69,bot+1.23]:[])])slab(l,r,q-.023,q+.023,trim,.015,.08)
       slab(l-.08,r+.08,bot-.09,bot,light,.06,.29)
       if(face&&!k&&f&&frac===.5){
        slab(l,r,bot,bot+.055,dark,.25,.09)
        for(let q=l;q<r;q+=.18)slab(q,q+.025,bot-.64,bot,dark,.25,.035)
        slab(l,r,bot-.68,bot-.62,dark,.25,.09)
       }
      }
      prev=r
     }
     slab(prev,w,f?y:low,t,wall)
    }
    if(!k||wing){
     slab(0,w,H,H+.44,wall)
     slab(0,w,H+.42,H+.51,light,0,.31)
     if(face){
      slab(0,w,H-.36,H-.21,dark,.12,.32)
      slab(0,w,3.52,3.68,light,.08,.26)
      for(const u of [.18,.5,.82])slab(w*u-.68,w*u+.68,H+.5,H+.66,wall)
     }
    }else slab(0,w,H-.19,H,dark,.14,.54)
   })
   // Euclid gardens, March 2025. Bed limits, trunk positions and heights estimated.
   const F=walls[front],depth=k?8.1:5.65,angle=Math.atan2(-F.b,F.a)
   function pos(s,d,h=0){
    const [x,z]=F.at(s,d)
    return [x,ground(x,z)+h,z]
   }
   function strip(l,r,near,far,c,rise=0){
    const count=Math.ceil((far-near)/.7)
    for(let i=0;i<count;i++){
     const a=near+(far-near)*i/count,b=near+(far-near)*(i+1)/count
     const x=pos(l,a,rise+.047),y=pos(r,a,rise+.047),u=pos(l,b,rise+.047),v=pos(r,b,rise+.047)
     tri(x,y,v,c,true);tri(x,v,u,c,true)
    }
   }
   strip(door-1,door+1,0,depth,k?'#ac654a':'#a19992')
   for(const sign of [-1,1]){
    const l=sign<0?.06:door+1.01,r=sign<0?door-1.01:F.w-.06
    strip(l,r,.12,depth,k?'#77864a':'#72804e')
    strip(l,r,.15,1.65,'#64503b',.02)
    if(!k)strip(l,r,depth-1.48,depth,'#66513d',.02)
    const s=door+sign*1.07
    for(let j=0;j<8;j++){
     const d=(j+.5)*depth/8,[x,y,z]=pos(s,d)
     box(x,y+.12,z,.13,.26,depth/8+.02,angle,k?'#996b58':'#999387')
     if(k||sign<0){
      box(x,y+.87,z,.046,.052,depth/8+.02,angle,'#3c3934')
      if(j%2===0||j===7)box(x,y+.53,z,.048,.73,.048,angle,'#3c3934')
     }
    }
   }
   // Tapered rings follow the trunk axis. Irregular edges break up the crowns.
   function tuft(s,d,start,h,r,colors,needle=false){
    const [x,y,z]=pos(s,d),rings=needle?[[0,.28],[.18,1],[.53,.84],[.82,.45],[1,.025]]:[[0,.49],[.33,1],[.76,.83],[1,.18]]
    let prev
    rings.forEach(([u,w],j)=>{
     const row=Array.from({length:8},(_,i)=>{
      const a=Math.PI*i/4+j*.18,q=r*w*(1+.14*Math.sin(i*23+d*7+s+j*2))
      return [x+Math.cos(a)*q,y+start+h*u+.07*w*Math.cos(a*3+s),z+Math.sin(a)*q]
     })
     if(prev)for(let i=0;i<8;i++){
      const m=(i+1)%8,c=colors[(j+i%2+colors.length-2)%colors.length]
      tri(prev[i],row[i],row[m],c,true);tri(prev[i],row[m],prev[m],c,true)
     }
     prev=row
    })
   }
   const green=['#455b34','#577039','#71834b','#35472b'],pine=['#30442c','#3c5434','#49633d','#27382b']
   for(let i=0;i<10;i++){
    const s=(i+.5)*F.w/10
    if(Math.abs(s-door)<1.8)continue
    tuft(s,1.04,.04,.77+.32*Math.sin(i*7),.59,green)
    if(!k)tuft(s,depth-.77,.07,.65+.45*Math.cos(i*2)**2,.54,green)
   }
   if(k){
    tuft(F.w*.78-2,2,-.12,5.4,.38,['#6e5341','#7b6150'],true)
    for(const [s,d,y,h,r] of [[.39,2.3,3,5.7,2.5],[.56,2.7,3.4,5.1,2.2],[.53,2,5,4.55,2.15],[.89,3,2,5.9,1.58]])tuft(s*F.w,d,y,h,r,green)
    const s=F.w*.21,d=depth-1.65
    tuft(s,d,-.12,5.55,.23,['#896841','#6d553d'],true)
    for(let j=0;j<4;j++){
     const [x,y,z]=pos(s+.15*Math.sin(j),d,2.85+.72*j)
     for(let i=0;i<15;i++){
      const a=i*2.4+j,b=Math.cos(a),c=Math.sin(a),r=.59+.21*Math.sin(i)
      tri([x,y,z],[x+.42*b-.086*c,y+.31,z+.42*c+.086*b],[x+r*b,y+.24+.49*Math.cos(i*7),z+r*c],i%2?'#869248':'#586931',true)
     }
    }
   }else{
    for(const side of [-1,1]){
     const s=door+side*2.02
     tuft(s,2.72,-.1,2.43,.2,['#73563e','#4d392f'],true)
     tuft(s,2.72,1.14,side<0?8.64:7.82,.86,pine,true)
     tuft(s+.24,2.86,1.32,5.3,.6,pine,true)
    }
   }
   function roof(points,c){
    for(const [a,b,d] of T.ShapeUtils.triangulateShape(points.map(([x,z])=>new T.Vector2(x,z)),[])){
     const v=i=>[points[i][0],top+(points[i][2]||0),points[i][1]]
     tri(v(a),v(d),v(b),c,true)
    }
   }
   if(!k)roof(p,'#dad8ce')
   else{
    const ridge=(x,y,h)=>[...pt([x,y]),h],A=ridge(3272,3636,2.15),B=ridge(3304,3631,2.15),C=ridge(3301,3617,1.9)
    const e=pt([3314,3641])
    ;[[p[6],p[7],A],[p[7],p[8],B,A],[p[8],p[9],C,B],[p[9],p[0],C],[p[0],p[1],B,C],[p[1],e,p[5],p[6],A,B]].forEach((q,i)=>roof(q,i%2?'#a75c44':'#914838'))
    roof(p.slice(2,6),'#dedbd1')
   }
  }
  replaceDefault(cell,h,{id:'northside4218G2-'+plan[0].join('-'),height:H,draw,blockedAt})
 })
}
