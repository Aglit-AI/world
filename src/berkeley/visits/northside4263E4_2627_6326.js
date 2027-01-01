// EFTO-4306 | OpenFreeMap 20261227, Esri World Imagery and Mar 2025
// Street View JXFbgI0QBCmbtHwPuUay-w. Street elevation and raised beds
// observed. Heights, court portals, hidden faces, carport supports and
// roof pitches inferred. Leave both passages and the intervening yard open.
import {installed,replaceDefault} from '../outline.js'

const rings=[
 [[3371,3499],[3380,3552],[3351,3557],[3347,3535],[3350,3534],[3349,3527],[3341,3528],[3341,3531],[3339,3532],[3339,3534],[3318,3538],[3313,3509]],
 [[3372,3493],[3366,3494],[3364,3487],[3351,3489],[3349,3478],[3358,3476],[3353,3449],[3364,3447]]
]

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 rings.forEach((ring,rear)=>{
  const targets=ring.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==ring.length)continue
   const rim=targets.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(x-u,z-v)<.28))
   if(rim.every(Boolean)&&new Set(rim).size===ring.length)hits.push({cell,h,rim})
  }
  if(hits.length!==1)return
  const [{cell,h,rim}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
   h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
   h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||
   h.front?.entrance!=null||h.doors?.length||h.reconstruction||h.residence||h.mappedEntry||
   h.outlets?.length||h.anchor||h.measured||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const id='northside4263E4-'+ring[0].join('-'),height=rear?3.28:9.85
  const edges=rim.map(([x,z],n)=>{
   const [u,v]=rim[(n+1)%rim.length],len=Math.hypot(u-x,v-z),a=(u-x)/len,b=(v-z)/len
   const pt=(s,d)=>[x+a*s+b*d,z+b*s-a*d]
   return {n,x,z,len,a,b,pt,door:n===(rear?2:9)}
  })
  // OSM 826209213: carport. Only the supporting piers obstruct travel.
  const piers=[]
  if(rear)for(const {len,pt} of edges){
   const spans=Math.ceil(len/4.5)
   for(let m=0;m<spans;m++)piers.push(pt(m*len/spans,0))
  }
  function blockedAt(x,z){
   if(rear)return piers.some(([u,v])=>Math.hypot(x-u,z-v)<.16)
   return edges.some(({x:u,z:v,len,a,b,door})=>{
    const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
    if(s<-.08||s>len+.08)return false
    if(door&&Math.abs(s-len/2)<1.05)return false
    return Math.abs(d)<.15||(door&&d<0&&d>-.93&&Math.abs(Math.abs(s-len/2)-1.12)<.09)
   })
  }
  function draw(B,{box,tri,T,ground}){
   const base=B.base,top=B.eave-(rear?.46:1.2),wall='#deceb3',trim='#faf4e6'
   const roof=rear?'#694a43':'#929d96',glass='#647581'
   const panel=(a,b,c,d,color)=>{tri(a,b,c,color,true);tri(c,d,a,color,true)}
   if(rear)for(const [x,z] of piers){
    const y=ground(x,z)-.13
    if(top>y)box(x,(top+y)/2,z,.17,top-y,.17,0,'#61564a')
    box(x,y+.23,z,.27,.46,.27,0,'#a29b8c')
   }
   for(const {n,len,a,b,pt,door} of edges){
    const yaw=Math.atan2(-b,a),mid=len/2,front=!rear&&n===1
    const point=(s,d,y)=>{const [x,z]=pt(s,d);return [x,y,z]}
    function put(s,d,y,w,h,t,c){
     if(Math.min(w,h,t)<=.001)return
     const [x,z]=pt(s,d)
     box(x,y+h/2,z,w,h,t,yaw,c)
    }
    if(rear){
     put(mid,0,top-.24,len+.11,.32,.19,'#58413b')
     put(mid,0,top+.05,len+.18,.09,.24,'#846258')
     if(n===2)for(const s of [1.1,3.1,5.1])put(s,-2.45,top+.49,1.06,.065,1.4,'#b7aca1')
     continue
    }
    const low=Math.min(base,ground(...pt(0,0)),ground(...pt(len,0)))-.36
    if(door){
     const w=mid-1.12
     for(const sign of [-1,1]){
      put(mid+sign*(1.12+w/2),-.09,low,w,top-low,.18,wall)
      put(mid+sign*1.12,-.47,low,.14,base+2.7-low,.94,trim)
      put(mid+sign*.93,-.91,base,.27,2.42,.09,'#573c30')
      put(mid+sign*.93,-.85,base+.78,.19,1.42,.05,glass)
     }
     put(mid,-.09,base+2.64,2.24,top-base-2.64,.18,wall)
     put(mid,-.35,base+2.55,2.32,.12,1.28,trim)
     put(mid,.1,base+2.77,2.78,.14,.64,'#756253')
     for(let k=0;k<6;k++)put(mid,.24+.46*k,ground(...pt(mid,.24+.46*k))-.055,2.14,.085,.465,'#b3aa97')
    }else put(mid,-.09,low,len+.02,top-low,.18,wall)
    put(mid,.03,top-.16,len+.12,.16,.32,trim)
    put(mid,.06,top,len+.24,.12,.47,roof)
    function lights(s,d,y,w,h,count){
     put(s,d+.05,y,w+.15,h+.17,.13,trim)
     for(let k=0;k<count;k++){
      const c=s+w*((k+.5)/count-.5),q=w/count-.06
      put(c,d+.13,y+.08,q,h,.045,(n+k)%3?glass:'#859096')
      put(c,d+.16,y+.08+h*.56,q,.045,.04,trim)
      put(c,d+.16,y+.08+h*.8,q,.032,.04,trim)
      put(c,d+.16,y+.08+h*.56,.032,h*.44,.04,trim)
     }
     put(s,d+.09,y-.04,w+.24,.08,.28,trim)
    }
    if(front){
     for(const y of [top-5.76,top-2.54])lights(mid,0,y,3.95,1.64,5)
     for(const s of [len*.158,len*.842]){
      lights(s,0,top-5.76,3.0,1.72,3)
      put(s,.36,top-3.23,2.57,3.23,.72,wall)
      lights(s,.72,top-2.54,1.68,1.68,1)
      put(s,.45,top,3.05,.16,1.09,roof)
      for(const side of [-1,1]){
       const p=(t,y)=>point(s+side*(1.22+.64*t),.72*(1-t),top+y)
       panel(p(0,-3.23),p(1,-3.23),p(1,0),p(0,0),wall)
       for(const [w,h,c,o] of [[.81,1.88,trim,0],[.66,1.7,glass,.018]]){
        const [x,z]=pt(s+side*(1.54+o),.37+o)
        box(x,top-1.63,z,w,h,.06,yaw-side*.844,c)
       }
       tri(p(0,-3.23),p(1,-3.23),point(s+side*1.22,0,top-3.23),wall,true)
      }
     }
     for(const s of [mid-3,mid+3])put(s,.066,low,.1,top-low,.12,'#b2a991')
     for(const s of [mid-.89,mid,mid+.89]){
      put(s,.052,top-8.08,.83,1.32,.13,trim)
      put(s,.128,top-8,.71,1.16,.04,'#534e42')
      for(let k=-3;k<=3;k++)put(s+k*.095,.16,top-8,.04,1.16,.035,'#b4a98e')
      for(let k=1;k<9;k++)put(s,.16,top-8+k*.13,.71,.032,.035,'#b4a98e')
     }
     garden(len,pt,point,put,ground,tri)
    }else if(len>2.15){
     const bays=Math.max(1,Math.floor(len/(3.7)))
     for(let k=0;k<bays;k++){
      const s=(k+.5)*len/bays
      for(let floor=0;floor<2;floor++){
       if(door&&!floor&&Math.abs(s-mid)<2.25)continue
       lights(s,0,top-(2.49)-floor*(3.22),Math.min(len/bays-.55,1.92),1.56,2)
      }
     }
    }
   }
   const at=([x,z],y)=>[x,y,z]
   for(const ix of T.ShapeUtils.triangulateShape(rim.map(([x,z])=>new T.Vector2(x,z)),[]))
    tri(...ix.map(i=>at(rim[i],top+.06)),rear?roof:'#857f74',true)
   // Hipped strips surrounding the open roof deck.
   function hip(edge,start,end,width,rise,color){
    const v=(s,d,h)=>at(edges[edge].pt(s,-d),top+h)
    const a=v(start,0,.1),b=v(end,0,.1),c=v(end,width,.1),d=v(start,width,.1)
    const inset=Math.min(width*.48,(end-start)*.33)
    const u=v(start+inset,width/2,rise),w=v(end-inset,width/2,rise)
    panel(a,b,w,u,color);panel(c,d,u,w,color)
    tri(a,d,u,color,true);tri(b,c,w,color,true)
   }
   if(rear){
    hip(7,0,edges[7].len,5.16,.46,roof)
    hip(2,-2.7,edges[2].len,5.15,.46,'#78554c')
   }else{
    hip(11,0,edges[11].len,11.9,1.2,'#b5bdb9')
    hip(1,0,edges[1].len,3.1,.95,roof)
    hip(0,10,edges[0].len,3.1,.95,roof)
    hip(2,0,edges[2].len,2.95,.92,roof)
    for(const s of [3,7,12,18,23]){
     const [x,z]=edges[11].pt(s,-3.2)
     box(x,top+.78,z,1.22,.46,1.38,-Math.atan2(edges[11].b,edges[11].a),'#dddcd5')
    }
   }
  }
  replaceDefault(cell,h,{id,height,draw,blockedAt})
 })
}

function garden(len,pt,p,put,ground,tri){
 const g=(s,d)=>ground(...pt(s,d))
 const cos=Math.cos,sin=Math.sin
 for(let i=0;i<12;i++){
  const s=(i+.5)*len/12,w=len/12+.01,y=g(s,2.05)
  put(s,1.1,y-.12,w,.28,1.88,'#755943')
  put(s,2.06,y-.25,w,.48,.21,'#877965')
  put(s,2.06,y+.23,w,.07,.27,'#b7aa93')
 }
 function twig(A,B,r,t){
  const [x,y,z]=A,[u,v,w]=B
  const end=(x,y,z,r,k)=>[x+r*cos(k),y,z+r*sin(k)]
  for(let i=0;i<5;i++){
   const a=i*1.256637,b=a+1.256637
   const c=end(x,y,z,r,a),d=end(x,y,z,r,b),e=end(u,v,w,t,b),f=end(u,v,w,t,a)
   tri(c,d,e,'#75604c',true);tri(e,f,c,'#665140',true)
  }
 }
 function spray(s,d,y,h,r,dry=false){
  for(let i=0;i<25;i++){
   const a=i*2.4+s,c=cos(a),b=sin(a),l=r*(.42+.58*(i%7)/6)
   const q=p(s+c*l*.6,d+b*l*.6,y+h*(1-l/r*.38)),w=dry?.033:.095
   const tip=p(s+c*l,d+b*l,y+h*(1.18-l/r*.65))
   const left=[q[0]-b*w,q[1],q[2]+c*w],right=[q[0]+b*w,q[1],q[2]-c*w]
   const color=(dry?['#b49b70','#c3ac81','#a48a5d']:['#48623c','#66804d','#344c31'])[i%3]
   tri(p(s,d,y),left,right,color,true);tri(left,right,tip,color,true)
  }
 }
 for(let i=0;i<13;i++){
  const s=(i+.58)*len/13,d=1.31+.2*sin(i*3)
  spray(s,d,g(s,d)+.15,.46+.28*cos(i*2),.49,i===3||i===7)
  if(i%2)spray(s,2.38,g(s,2.38),.29,.3)
 }
 for(const [s,d,h] of [[2.8,1,2.64],[9.34,1.16,2.23],[11.85,3.85,8.9]]){
  const y=g(s,d),r=h*.032
  const stem=t=>p(s+.18*sin(t*5),d-.31*t,y+h*t)
  for(let k=0;k<6;k++)twig(stem(k/6),stem((k+1)/6),r*(1.2-k*.17),r*(1-k*.17))
  for(let k=0;k<10;k++){
   const a=k*2.4,t=.26+k*.057,l=h*(.31-.013*k),x=s+l*cos(a),z=d+l*sin(a),v=y+h*(t+.22)
   const fork=p(x,z,v)
   twig(stem(t),fork,r*.45,r*.12)
   for(let j=0;j<3;j++){
    const u=x+.43*l*cos(a+j),w=z+.43*l*sin(a+j),b=v+h*(.07+j*.04)
    twig(fork,p(u,w,b),r*.12,r*.025)
    spray(u,w,b-.16,h*.135,h*.112)
   }
  }
 }
}
