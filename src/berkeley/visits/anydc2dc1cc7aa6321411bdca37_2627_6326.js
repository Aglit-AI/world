// Oxford at Cedar, OSM ways 826280306, 826280332, 826280338.
// March 2025 Street View and aerial. Heights, service doors, grade and rear bays inferred.
// Stock guards and vegetation adapted from the Virginia Street courtyard visit.
import {installed,replaceDefault} from '../outline.js'
const footprints=[
[[1939,3100],[1937,3088],[1942,3087],[1939,3085],[1939,3080],[1941,3077],[1940,3074],[1973,3069],[1973,3067],[1979,3066],[1980,3068],[1984,3067],[1986,3064],[1990,3064],[1993,3066],[1996,3084],[1998,3085],[2000,3088],[1999,3091],[1996,3093],[1993,3093],[1991,3091],[1986,3092],[1986,3094],[1979,3095],[1979,3093],[1974,3093],[1974,3096],[1969,3097],[1968,3094]],
[[1979,3110],[1980,3114],[2003,3110],[2007,3128],[1976,3133],[1975,3129],[1972,3130],[1971,3124],[1965,3125],[1964,3114]],
[[1974,3148],[1973,3144],[2009,3139],[2012,3148],[2010,3149],[2012,3155],[2013,3155],[2013,3165],[1978,3172],[1977,3168],[1975,3168],[1974,3161],[1976,3161],[1975,3154],[1973,3155],[1972,3148]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 footprints.forEach((ring,house)=>{
  const points=ring.map(([u,v])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,(i+u/4096)*360/16384-180))
  // The tile can simplify collinear points and one-grid-step bay returns.
  // Require mutual boundary agreement and one unique single-ring stock shell.
  const matches=[]
  function follows(path,outline){
   return path.every(([x,z])=>outline.some(([u,v],k)=>{
    const [X,Z]=outline[(k+1)%outline.length],dx=X-u,dz=Z-v
    const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)))
    return Math.hypot(x-u-t*dx,z-v-t*dz)<.79
   }))
  }
  const area=r=>Math.abs(r.reduce((sum,[x,z],k)=>{
   const [u,v]=r[(k+1)%r.length]
   return sum+x*v-z*u
  },0))/2
  const expected=area(points)
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length!==1||!r||r.length<4)continue
   if(Math.hypot(r[0][0]-points[0][0],r[0][1]-points[0][1])>40)continue
   if(Math.abs(area(r)-expected)<expected*.065&&follows(points,r)&&follows(r,points))matches.push({cell,h})
  }
  if(matches.length!==1)return
  const [{cell,h}]=matches
  if(installed(h)||(h.detailTier??4)!==4||(h.coverageTier??4)!==4||h.rooms?.length||h.doors?.length||h.front?.entrance!=null||
   ['hidden','lift','tiered','part','planOnly','model','profile','draw','edited','reviewedShell','surveyHeight','colonnade','mappedCanopy','mappedPost','entryId','entry','interior','interiorMap','reconstruction','residence','heritage'].some(k=>h[k]))return
  const id=['oxford1536','oxford1544','oxford1550'][house],height=[10.3,6.65,7.2][house]
  function edge([x,z],[X,Z]){
   const L=Math.hypot(X-x,Z-z),a=(X-x)/L,b=(Z-z)/L
   return {x,z,a,b,L,at:(s,d=0)=>[x+a*s+b*d,z+b*s-a*d]}
  }
  const edges=points.map((p,n)=>{
   const e=edge(p,points[(n+1)%points.length]),L=e.L
   e.front=n===[14,2,2][house]
   e.gaps=e.front?[[L*[.49,.82,.28][house],1.34]]:[]
   return e
  })
  const front=edges.find(e=>e.front),L=front.L,gate=front.gaps[0][0]
  function blockedAt(x,z){
   return edges.some(({x:u,z:v,a,b,L:length,front:f})=>{
    const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
    if(f&&house===2&&s>2.5&&s<10.7&&Math.abs(d-3.4)<.42)return true
    if(f&&!house&&d>1.5&&d<1.8&&[-2.4,-.8,.8].some(v=>Math.abs(s-gate-v)<.1))return true
    if(s<-.1||s>length+.1)return false
    if(f&&Math.abs(s-gate)<.67)return Math.abs(s-gate)>.58&&d>-.82&&d<.12
    return Math.abs(d)<.14||f&&house===1&&Math.abs(d-3.45)<.09&&Math.abs(s-gate)>.93
   })
  }
  function draw(B,{box,tri,T,ground,glassSheet}){
   const base=B.base,cap=B.eave,wall=['#ede4ce','#eee5dd','#c7bfb1'][house],trim=['#fff4dc','#8e4034','#edeae0'][house],roof=['#657064','#777871','#777578'][house]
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
   const levels=house?2:3,storey=(cap-base)/levels
   for(let j=1;j<levels;j++){
    const y=base+j*storey
    flat(y-.105,'#e2d9cb')
    flat(y,'#a18c76')
   }
   flat(cap-.09,'#e2d9cb')
   for(const e of edges){
    const len=e.L,put=(...args)=>slab(e,...args)
    const panel=(a,b)=>{
     const w=b-a,m=(a+b)/2
     // One measured bay per opening. The narrow return beside 1544's
     // entrance has no space for the paired sash on the main elevation.
     const count=w<1.13?0:e.front&&house===1?2:Math.max(1,Math.floor(w/2.65))
     put(m,.08,base-.32,w,.54,.19,'#8c8576')
     if(!count){
      put(m,0,base-.55,w,cap-base+.55,.22,wall)
      return
     }
     const pitch=w/count,clear=Math.min(pitch*.69,house?1.52:1.08)-.16
     let left=a
     for(let i=0;i<count;i++){
      const x=a+pitch*(i+.5),lo=x-clear/2,hi=x+clear/2
      put((left+lo)/2,0,base-.55,lo-left,cap-base+.55,.22,wall)
      left=hi
      let bottom=base-.55
      for(let j=0;j<levels;j++){
       const sill=base+.97+j*storey,head=sill+1.57
       put(x,0,bottom,clear,sill-bottom,.22,wall)
       bottom=head
       for(const side of [-1,1]){
        put(x+side*(clear/2+.04),.064,sill-.09,.08,1.75,.208,trim)
       }
       put(x,.064,head,clear,.09,.208,trim)
       put(x,.064,sill-.09,clear+.28,.09,.285,trim)
       glassSheet(plane(e,lo,-.018,sill),plane(e,hi,-.018,sill),head-sill)
       put(x,.021,sill+1.02,clear,.043,.066,trim)
       put(x,.021,sill,.036,head-sill,.066,trim)
      }
      put(x,0,bottom,clear,cap-bottom,.22,wall)
     }
     put((left+b)/2,0,base-.55,b-left,cap-base+.55,.22,wall)
    }
    if(e.front){
     panel(0,gate-.67);panel(gate+.67,len)
     const sill=base+(house?0:1.53)
     put(gate,0,sill+2.44,1.34,cap-sill-2.44,.18,wall)
     for(const sign of [-1,1])put(gate+.63*sign,-.36,sill,.08,2.44,.9,trim)
     put(gate,-.42,sill+2.4,1.34,.1,.91,trim)
     put(gate-.49,-.48,sill,.08,2.36,.94,'#644639')
    }else panel(0,len)
    put(len/2,0,cap-.16,len+.1,.19,.46,trim)
    if(house!==2)put(len/2,.08,base+height/(house?2:3),len,.17,.18,trim)
   }
   function hip(s,d,w,l,rise){
    const pt=(u,v,h=0)=>plane(front,s+u,d+v,cap+h)
    const a=pt(-w,0),b=pt(w,0),c=pt(w,-l),f=pt(-w,-l),g=pt(0,-w,rise),h=pt(0,-l+w,rise)
    for(const face of [[a,b,g],[b,c,h],[b,h,g],[c,f,h],[f,a,g],[f,g,h]])tri(...face,roof,true)
   }
   if(!house){
    hip(5.85,.42,6.23,26.2,3.64)
    hip(4.15,.6,3,10,3.86)
    const pt=(i,r,h)=>plane(front,L+1.85+Math.cos(i*Math.PI/10)*r,-.32+Math.sin(i*Math.PI/10)*r,cap+h)
    for(let k=0;k<20;k++){
     tri(pt(k,2.33,0),pt(k+1,2.33,0),pt(0,0,3.8),'#566356',true)
     for(const y of [-7,-3.55,-.32]){
      const a=pt(k,2.21,y),b=pt(k+1,2.21,y)
      tri(a,b,pt(k,2.21,y+.24),trim,true);tri(b,pt(k+1,2.21,y+.24),pt(k,2.21,y+.24),trim,true)
     }
    }
   }else if(house===1)hip(L/2,.5,L/2+.53,17.4,1.68)
   else hip(6.1,.72,6.46,13.1,1.35)
   if(house!==2)slab(front,1,-7,cap,.77,2.53,.69,'#995d43')
   const porch=house===0?1.7:0,rise=house===0?1.53:0
   if(!house){
    const post=(s,y,w,H)=>slab(front,s,1.63,base+rise+y,w,H,w,trim)
    slab(front,gate-.8,.81,base-.15,3.55,rise+.15,1.8,'#b9ac91')
    slab(front,gate-.8,.82,base+rise+2.7,3.74,.2,1.96,trim)
    for(const shift of [-2.4,-.8,.8]){
     post(gate+shift,0,.13,2.7)
     for(const y of [0,.22,1.83,2.02,2.55])post(gate+shift,y,.22,.13)
    }
    for(const shift of [-1.6,0]){
     for(let j=0;j<24;j++){
      const u=(j+.5)/12-1,H=.81-.65*Math.sqrt(1-u*u)
      slab(front,gate+shift+.8*u,1.63,base+rise+2.71-H,.069,H,.14,trim)
     }
    }
    const peak=(s,y,d)=>plane(front,gate-.8+s,d,base+rise+y)
    tri(peak(-1.89,2.9,1.84),peak(1.89,2.9,1.84),peak(0,4.51,1.84),wall,true)
    for(const side of [-1,1]){
     const a=peak(side*2,2.89,1.94),b=peak(0,4.65,1.94),c=peak(0,4.65,-.35),d=peak(side*2,2.89,-.35)
     tri(a,b,c,roof,true);tri(c,d,a,roof,true)
    }
   }
   const n=house?9:12,run=house?.4:.29
   for(let k=0;k<n;k++){
    const d=porch+(k+.5)*run,y=ground(...front.at(gate,d))
    const top=Math.max(y,base+rise+(y-base-rise)*(k+1)/n)
    slab(front,gate,d,y-.08,1.66,top-y+.1,run+.01,house?'#b4ac99':'#999e7c')
    for(const side of [-1,1]){
     const s=gate+side*.85
     slab(front,s,d,top,.055,.84,.055,trim)
     slab(front,s,d,top+.82,.1,.14,run+.02,trim)
    }
   }
   if(house===1)for(let k=0;k<L;k+=.16){
    if(Math.abs(k-gate)<.98)continue
    const y=ground(...front.at(k,3.45))
    slab(front,k,3.45,y,.153,1.17,.065,'#94765a')
    slab(front,k,3.45,y+1.15,.04,.28,.06,trim)
    for(const h of [1.15,1.43])slab(front,k,3.45,y+h,.17,.064,.11,'#b19878')
   }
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
   if(house===2){
    tree(-.5,2.08,5.35,false)
    tree(10.8,2.16,4.05,false)
    for(let k=0;k<20;k++){
     const s=2.72+.4*k,y=ground(...front.at(s,3.4))
     slab(front,s,3.4,y-.08,.41,.41,1.06,'#aba18a')
     for(let j=0;j<3;j++)shrub(s,3.4+.12*Math.sin(k),y+.22+j*.86,.67,1.44+.15*Math.sin(k+j),k+j)
    }
   }else if(house===1){
    tree(L*.55,2.05,3.9,false)
    tree(L*.21,2.34,3.52,false)
   }else{
    for(const s of [1.18,L-.58,L+2.6])tree(s,2.48,2.83,false)
   }
   for(let k=-2;k<L+2;k+=.65)if(Math.abs(k-gate)>1.36){
    shrub(k,2.81,ground(...front.at(k,2.81)),.58,.7+.54*Math.sin(k)**2,Math.floor(k+3))
   }
  }
  replaceDefault(cell,h,{id,height,draw,blockedAt})
 })
}
