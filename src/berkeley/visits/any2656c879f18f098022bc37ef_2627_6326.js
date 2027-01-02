// Virginia Street, OSM 826209218 and 826209217. Esri aerial and March 2025 Google panorama.
// Side access, grade transitions, hidden elevations and heights inferred.
// Adapted neighbor's courtyard construction and plant geometry (northside4263E2).
import {installed,replaceDefault} from '../outline.js'
const footprints=[
 [[3376,3396],[3377,3407],[3382,3406],[3383,3416],[3388,3416],[3392,3436],[3375,3438],[3372,3418],[3367,3419],[3363,3398]],
 [[3356,3399],[3358,3410],[3355,3410],[3359,3435],[3362,3434],[3364,3445],[3343,3448],[3336,3403]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 footprints.forEach((ring,house)=>{
  const points=ring.map(([u,v])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,(i+u/4096)*360/16384-180))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length===1&&r.length===points.length&&points.every(([x,z])=>r.some(([X,Z])=>Math.hypot(x-X,z-Z)<.38)))matches.push({cell,h})
  }
  if(matches.length!==1)return
  const [{cell,h}]=matches
  if(installed(h)||(h.detailTier??4)!==4||(h.coverageTier??4)!==4||h.rooms?.length||h.doors?.length||h.front?.entrance!=null||
   ['hidden','lift','tiered','part','planOnly','model','profile','draw','edited','reviewedShell','surveyHeight','colonnade','mappedCanopy','mappedPost','entryId','entry','interior','interiorMap','reconstruction','residence','heritage'].some(k=>h[k]))return
  const id=house?'virginia2538Court':'virginia2548Brick',height=house?8.25:7.82
  function edge([x,z],[X,Z]){
   const L=Math.hypot(X-x,Z-z),a=(X-x)/L,b=(Z-z)/L
   return {x,z,a,b,L,at:(s,d=0)=>[x+a*s+b*d,z+b*s-a*d]}
  }
  const edges=points.map((p,n)=>{
   const e=edge(p,points[(n+1)%points.length]),L=e.L
   e.front=n===points.length-1
   e.gaps=house?(e.front?[[L*.89,1.65]]:n===2?[[L*.5,1.55]]:[]):n===2||n===6?[[L*.52,1.48]]:[]
   return e
  })
  const front=edges.at(-1)
  function blockedAt(x,z){
   return edges.some(({x:u,z:v,a,b,L,gaps,front:f})=>{
    const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
    if(s<-.1||s>L+.1)return false
    for(const [m,w] of gaps)if(Math.abs(s-m)<w/2)return Math.abs(s-m)>w/2-.09&&d>-.78&&d<.12
    if(!house&&f&&Math.abs(s-L/2)<L*.155&&d>0&&d<.43)return true
    return Math.abs(d)<.14||!!(house&&f&&s>L*.10&&s<L*.37&&d>0&&d<.68)
   })
  }
  function draw(B,{box,tri,T,ground,glassSheet}){
   const base=B.base,cap=B.eave-(house?1.54:.28),wall=house?'#bab797':'#928779',trim='#eee5cf',roof=house?'#654c41':'#827970'
   const plane=(e,s,d,y)=>{const [x,z]=e.at(s,d);return [x,y,z]}
   function slab(e,s,d,y,w,H,t,c){
    if(Math.min(w,H,t)<.001)return
    const [x,z]=e.at(s,d)
    box(x,y+H/2,z,w,H,t,Math.atan2(-e.b,e.a),c)
   }
   const flat=(y,c)=>{
    for(const ix of T.ShapeUtils.triangulateShape(points.map(([x,z])=>new T.Vector2(x,z)),[]))
     tri(...ix.reverse().map(i=>[points[i][0],y,points[i][1]]),c,true)
   }
   flat(base+.03,'#908879');flat(cap,roof)
   // Cut each wall segment on the same sill and jamb lines used by the glazing.
   const walls=[],cuts=new Map()
   function opening(e,l,r,b,t){
    if(!cuts.has(e))cuts.set(e,[])
    cuts.get(e).push([l,r,b,t])
   }
   function buildWall(e,l,r,b,t){
    const holes=cuts.get(e)||[]
    const levels=[b,t,...holes.flatMap(h=>h.slice(2)).filter(y=>y>b&&y<t)].sort((a,b)=>a-b)
    for(let i=1;i<levels.length;i++){
     const lo=levels[i-1],hi=levels[i]
     if(hi-lo<.001)continue
     let left=l
     const strip=end=>slab(e,(left+end)/2,0,lo,end-left,hi-lo,.2,wall)
     for(const [u,v,y,Y] of holes){
      if(y>=hi||Y<=lo||v<=left||u>=r)continue
      strip(u)
      left=Math.max(left,v)
     }
     strip(r)
    }
   }
   function windowPane(e,s,y,w,H,pair=false){
    const l=s-w/2,r=s+w/2
    opening(e,l,r,y,y+H)
    glassSheet(plane(e,l,.012,y),plane(e,r,.012,y),H)
    for(const u of [l,r])slab(e,u,.048,y-.05,.066,H+.1,.15,trim)
    for(const v of [y,y+H])slab(e,s,.048,v-.03,w,.06,.15,trim)
    const cols=!house?4:pair?6:w<.5?2:3
    for(let k=1;k<cols;k++)slab(e,l+w*k/cols,.048,y,pair&&k===3?.069:.022,H,.046,trim)
    if(house)for(let k=1;k<4;k++)slab(e,s,.048,y+k*H/4,w,.025,.046,trim)
    slab(e,s,.094,y-.09,w+.13,.075,.21,'#e1d8bc')
   }
   for(const e of edges){
    const {L,gaps,at,front:f}=e,n=edges.indexOf(e)
    const part=(l,r,lo,hi)=>walls.push([e,l,r,lo,hi])
    let last=0
    for(const [s,w] of gaps){
     const l=s-w/2,r=s+w/2
     part(last,l,base-1,cap);last=r
     part(l,r,base-1,base)
     const levels=house&&f?2:1
     for(let k=0;k<levels;k++){
      const y=base+k*3.23
      part(l,r,y+2.32,k===levels-1?cap:y+3.23)
      for(const sign of [-1,1]){
       slab(e,s+sign*(w/2-.04),-.37,y,.09,2.32,.91,wall)
       slab(e,s+sign*(w/2-.075),-.7,y,.065,2.22,.21,'#443b32')
      }
      slab(e,s,-.42,y+2.28,w,.09,1.03,trim)
      // Shallow segmental arch over the open gallery, with a recessed soffit.
      if(f&&house){
       const arc=(i,d)=>plane(e,s+w*(i/10-.5),d,y+2.24-.27*(i/5-1)**2)
       for(let i=0;i<10;i++){
        for(const d of [.12,-.82]){
         const a=arc(i,d),b=arc(i+1,d),A=[a[0],y+2.34,a[2]],C=[b[0],y+2.34,b[2]]
         tri(a,b,A,wall,true);tri(A,b,C,wall,true)
        }
        tri(arc(i,.12),arc(i+1,.12),arc(i,-.82),trim,true)
        tri(arc(i+1,.12),arc(i+1,-.82),arc(i,-.82),trim,true)
       }
      }
      if(k){
       slab(e,s,-.7,y,w,.1,1.65,'#736b59')
       slab(e,s,-1.43,y,w,2.31,.1,'#433f36')
       for(let j=1;j<=3;j++)slab(e,s,.04,y+j*.27,w,.05,.07,trim)
       slab(e,s,.04,y,.05,.82,.06,trim)
      }else{
       const [x,z]=at(s,-.48)
       const rise=base-ground(...at(s,.86))
       if(rise>.06&&rise<1.2){
        const steps=Math.ceil(rise/.16)
        for(let t=0;t<steps;t++){
         const top=y-rise*t/steps
         slab(e,s,.17+t*.29,top-.18,w+.11,.18,.3,'#aca596')
         if(steps>2)for(const side of [-1,1]){
          const u=s+side*(w*.5+.02)
          slab(e,u,.17+t*.29,top,.04,.88,.04,'#514940')
          slab(e,u,.17+t*.29,top+.86,.06,.05,.32,'#514940')
         }
        }
       }
       B.doors?.push({x,z,y,length:w-.18,normal:Math.atan2(e.b,-e.a),primary:f})
      }
     }
    }
    part(last,L,base-1,cap)
    slab(e,L/2,0,cap-.14,L+.24,.16,.42,trim)
    slab(e,L/2,0,cap,L+.4,.105,.6,roof)
    if(!house){
     if(f){
      const brick='#774336'
      slab(e,L/2,.19,base-.65,L*.31,8.78,.46,brick)
      for(let row=0;row<90;row++)slab(e,L/2,.425,base+row*.09,L*.31,.009,.012,'#a77863')
      for(const p of [.17,.83]){
       slab(e,L*p,.12,base-.95,L*.34,2.55,.09,brick)
       for(const y of [1.84,5.03])windowPane(e,L*p,base+y,L*.255,1.66)
      }
      for(const p of [.46,.54])slab(e,L*p,.18,base+8.1,.26,.49,.26,'#878884')
     }else if(L>3)for(let j=0;j<Math.round(L/3);j++){
      const u=L*(j+.5)/Math.round(L/3)
      for(const y of [1.7,4.94])if(y>3||!gaps.some(([m])=>Math.abs(m-u)<1.6))windowPane(e,u,base+y,1.43,1.44)
     }
     continue
    }
    if(f){
     for(let k=0;k<2;k++){
      const y=base+k*3.23
      windowPane(e,L*.667,y+.86,1.62,.87,true)
      windowPane(e,L*.449,y+(k?1.06:.48),k?.39:.97,k?.71:1.19)
      slab(e,L*.55,.115,y+2.14,.23,.17,.05,'#827f6d')
     }
     const bay=[[.097,.06],[.173,.75],[.303,.75],[.374,.06]].map(([s,d])=>at(L*s,d))
     opening(e,L*.097,L*.374,base+.03,cap-.17)
     for(const h of [base+.03,cap-.17]){
      const p=bay.map(([x,z])=>[x,h,z])
      tri(p[0],p[1],p[2],wall,true);tri(p[0],p[2],p[3],wall,true)
     }
     for(let q=0;q<3;q++){
      const v=edge(bay[q],bay[q+1])
      walls.push([v,-.04,v.L+.04,base-.5,cap])
      for(let k=0;k<2;k++)windowPane(v,v.L/2,base+k*3.23+.56,v.L-.24,1.53)
      slab(v,v.L/2,0,cap-.17,v.L+.22,.16,.35,trim)
      tri(plane(e,L*.24,-.44,cap+.48),plane(v,0,0,cap),plane(v,v.L,0,cap),roof,true)
     }
    }else if(L>2.6){
     const count=Math.max(1,Math.round(L/3.17))
     for(let k=0;k<2;k++)for(let j=0;j<count;j++){
      const s=L*(j+.5)/count
      if(!k&&gaps.some(([m,w])=>Math.abs(s-m)<w/2+.91))continue
      windowPane(e,s,base+k*3.23+.68,Math.min(1.57,L/count*.56),k?1.48:1.07,true)
     }
    }
   }
   for(const holes of cuts.values())holes.sort((a,b)=>a[0]-b[0])
   for(const args of walls)buildWall(...args)
   if(!house){
    flat(cap+.12,'#827e72')
    for(const e of edges)slab(e,e.L/2,0,cap+.1,e.L+.12,.13,.16,'#a39c8b')
     }
   const L=front.L,D=edges[6].L
   if(house){
   // Cross gable over the eastern entrance.
   const gable=(s,d,y)=>plane(front,L*.89+s,d,cap+y)
   for(const side of [-1,1]){
    const a=gable(0,.37,1.15),b=gable(side*1.32,.37,.05)
    const c=gable(0,-3.2,1.15),d=gable(side*1.32,-3.2,.05)
    tri(a,b,c,roof,true);tri(b,c,d,roof,true)
    tri(gable(0,.16,1.11),gable(side*1.3,.16,.04),gable(0,.16,.04),wall,true)
    for(let j=1;j<4;j++)slab(front,L*.89+side*.26*j,.18,cap+.04,.045,1.04-.216*j,.05,trim)
   }
   const ridge=[plane(front,L*.5,-4,B.eave),plane(front,L*.5,-D+4,B.eave)]
   const rim=points.map(([x,z])=>[x,cap+.06,z])
   for(let n=0;n<rim.length;n++){
    const j=(n+1)%rim.length,r=n>=3&&n<=6?1:0,t=j>=3&&j<=6?1:0
    tri(rim[j],rim[n],ridge[r],n%3?'#674d40':'#745449',true)
    if(t!==r)tri(rim[j],ridge[r],ridge[t],roof,true)
   }
   }
   const land=(s,d,w,l,c)=>{
    const [x,z]=front.at(s,d)
    slab(front,s,d,ground(x,z)-.04,w,.06,l,c)
   }
   for(let k=0;k<5;k++){
    land(L*.42,.46+k*.74,L*.82,.75,'#657745')
    if(house)land(L*.89,.46+k*.74,1.52,.74,'#a19c90')
   }
   if(house)for(let k=0;k<12;k++)land(L+1.46,3-k*1.95,2.48,1.95,'#aea99a')
   land(L*.43,.48,L*.66,.89,'#62523a')
   function shrub(s,d,y,r,H,seed){
    const pos=(k,h,R)=>plane(front,s+r*R*Math.cos(k*Math.PI/4+seed),d+r*R*Math.sin(k*Math.PI/4+seed),y+h*H)
    for(let k=0;k<8;k++){
     const ring=i=>pos(i,.45+.09*Math.sin(3*i+seed),.92+.08*Math.cos(i*4+seed))
     tri(ring(k),ring(k+1),pos(0,1,0),['#485f31','#65783b','#536b37'][(k+seed)%3],true)
     tri(ring(k+1),ring(k),pos(0,0,0),'#344825',true)
    }
   }
   function limb(s,d,y,u,v,Y,r,t){
    const arc=(i,x,z,h,R)=>plane(front,x+R*Math.cos(i*Math.PI/3),z+R*Math.sin(i*Math.PI/3),h)
    for(let k=0;k<6;k++){
     const a=i=>arc(i,s,d,y,r),b=i=>arc(i,u,v,Y,t),c=k%3?'#715e4c':'#877461'
     tri(a(k),b(k),a(k+1),c,true);tri(a(k+1),b(k),b(k+1),c,true)
    }
   }
   function tree(s,d,H,bare){
    const y=ground(...front.at(s,d)),r=bare?.235:.078
    limb(s,d,y-.12,s+.03,d,y+.26,r*1.5,r)
    limb(s+.03,d,y+.26,s-.08,d,y+H*.72,r,r*.64)
    for(let k=0;k<7;k++){
     const a=k*2.4,u=s+Math.cos(a)*(bare?.84:.44),v=d+Math.sin(a)*(bare?.78:.4),h=y+H*(.6+.047*k)
     limb(s-.04,d,y+H*(.38+.05*k),u,v,h,r*.66,r*.35)
     for(let m of [-1,1]){
      const X=u+.26*Math.cos(a+m),Z=v+.23*Math.sin(a+m)
      limb(u,v,h,X,Z,h+.27,r*.4,r*.23)
      if(!bare)for(let j=0;j<3;j++)shrub(X+.33*Math.cos(a+j*2),Z+.31*Math.sin(a+j*2),h-.44+j*.19,.5,.96,k+j)
      else for(const fork of [-1,1])limb(X,Z,h+.27,X+.17*Math.cos(a+fork),Z+.17*Math.sin(a+fork),h+.43,.052,.018)
     }
    }
   }
   if(house)tree(L*.32,4.72,4.25,true)
   else tree(L*.42,1.81,5.3,false)
   for(let k=0;k<16;k++){
    const s=L*(.07+k%8*.092),d=.79+Math.floor(k/8)*1.05
    shrub(s,d,ground(...front.at(s,d)),.54,house?.78+.34*Math.sin(k)**2:1.5+.85*Math.cos(k)**2,k)
   }
  }
  replaceDefault(cell,h,{id,height,draw,blockedAt})
 })
}