// Le Conte, March 2025 Street View and Maps aerial. Heights, rear openings,
// garden extents, entry depths and unobserved side bays are estimates.
import {installed,replaceDefault} from '../outline.js'
const rings=[
 [[3341,3665],[3332,3609],[3352,3606],[3360,3662]],
 [[3369,3655],[3367,3645],[3371,3644],[3366,3614],[3362,3615],[3360,3605],[3389,3600],[3398,3651]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 rings.forEach((ring,east)=>{
  const pts=ring.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(6326+y/4096)/16384)))*180/Math.PI,(2627+x/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length===1&&r.length===pts.length&&pts.every(([x,z])=>r.some(([u,v])=>Math.hypot(u-x,v-z)<.48)))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||(h.detailTier??4)!==4||(h.coverageTier??4)!==4||h.rooms?.length||h.doors?.length||h.front?.entrance!=null||
    ['hidden','lift','tiered','part','planOnly','model','profile','draw','edited','reviewedShell','surveyHeight','colonnade','mappedCanopy','mappedPost','entryId','entry','interior','interiorMap','reconstruction','residence','heritage'].some(k=>h[k]))return
  const front=east?5:1, height=east?8.6:8.25,id=east?'leConte3369East':'leConte3341West'
  const edges=pts.map(([x,z],n)=>{
   const [u,v]=pts[(n+1)%pts.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
   const at=(s,d=0)=>[x+s*a+d*b,z+s*b-d*a]
   const door=east&&n===front?L/2:!east&&n===2?L*.22:n===pts.length-1?L*.5:null
   return {x,z,L,a,b,at,n,door}
  })
  function blockedAt(x,z){
   return edges.some(({x:u,z:v,L,a,b,door})=>{
    const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
    if(s<-.13||s>L+.13)return false
    if(door!==null&&Math.abs(s-door)<1.04)return Math.abs(s-door)>.84&&d>-.95&&d<.12
    return Math.abs(d)<.17
   })
  }
  function draw(B,{box,tri,T,ground}){
   const base=B.base,top=B.eave,wall=east?'#cec6ae':'#d8d0b6',iron='#283334',trim='#eee4cc'
   const eave=top-(east?1.23:1.45),floor=base+(east?.87:.28),story=(eave-floor)/2
   const roof='#898886',tile='#705344'
   const flat=(y,color)=>{
    for(const ix of T.ShapeUtils.triangulateShape(pts.map(([x,z])=>new T.Vector2(x,z)),[]))
     tri(...ix.reverse().map(i=>[pts[i][0],y,pts[i][1]]),color,true)
   }
   flat(floor,'#a69a85');flat(eave,roof)
   for(const {a,b,L,at,n,door} of edges){
    const face=n===front,yaw=Math.atan2(-b,a)
    function slab(s,d,y,w,h,t,c){
     if(w<=.001||h<=.001)return
     const [x,z]=at(s,d)
     box(x,y+h/2,z,w,h,t,yaw,c)
    }
    function panel(l,r,lo,hi){slab((l+r)/2,0,lo,r-l,hi-lo,.23,wall)}
    const bays=[]
    if(face){
     if(east)bays.push([L*.217,2.82],[L*.783,2.82])
     else bays.push([L*.243,2.83],[L*.757,2.83])
    }else if(L>2.4){
     const count=Math.max(1,Math.round(L/3.25))
     for(let q=0;q<count;q++){
      const s=(q+.5)*L/count
      if(door===null||Math.abs(s-door)>2.08)bays.push([s,Math.min(L/count*.59,q%3===1?1.04:1.76)])
     }
    }
    if(door!==null)bays.push([door,2.08,true])
    let prev=0
    for(const [s,w,entry] of bays.sort((a,b)=>a[0]-b[0])){
     const l=s-w/2,r=s+w/2
     panel(prev,l,base-1,eave);prev=r
     for(let level=0;level<2;level++){
      const y=floor+level*story,lo=y+.73,hi=y+story-.46
      if(entry&&!level){
       panel(l,r,base-1,floor);panel(l,r,y+2.26,y+story)
       for(const side of [-1,1]){
        slab(s+side*.985,-.44,y,.11,2.26,1.05,trim)
        slab(s+side*.89,-.91,y,.16,2.19,.09,iron)
       }
       slab(s,-.44,y+2.17,w,.1,1.05,iron)
       slab(s,-.46,y-.12,w,.12,1.05,'#988f82')
       const [x,z]=at(s,-.85)
       B.doors?.push({x,z,y,length:1.68,normal:Math.atan2(b,-a),primary:face||(!east&&n===2)})
       // Folded-back glazed leaves sit inside the reveal, clear of the walk.
       for(const side of [-1,1]){
        slab(s+side*.843,-.47,y,.055,2.13,.86,iron)
        for(let pane=0;pane<4;pane++)slab(s+side*.843,-.47,y+.32+pane*.435,.069,.38,.71,'#4b595a')
       }
       if(face){
        for(const side of [-1,1]){
         slab(s+side*1.29,.85,y,.57,2.26,.18,'#b5aa93')
         slab(s+side*1.29,.95,y+.13,.12,2.12,.15,trim)
         slab(s+side*1.3,.93,y+2.13,.62,.15,.26,trim)
        }
        slab(s,.89,y+2.25,3.32,.54,.43,'#b9ad95')
        slab(s,1.12,y+2.44,1.17,.37,.06,iron)
        for(let k=0;k<6;k++)slab(s,.26+k*.31,base-.2,3.05,1.07-k*.145,.33,'#a3a198')
        slab(s,.68,y+story-.18,3.96,.19,1.68,iron)
        for(const side of [-1,1])slab(s+1.63*side,1.12,base,.28,y+story-base,.32,wall)
        for(let k=-10;k<=10;k++)slab(s+k*.18,1.45,y+story,.035,.84,.035,iron)
        slab(s,1.45,y+story+.83,3.78,.06,.06,iron)
       }
       continue
      }
      if(entry&&face&&level){
       panel(l,r,hi,y+story)
       slab(s,-.03,y,w,hi-y,.06,'#455256')
       for(const dx of [-.98,-.24,.34,.98])slab(s+dx,.06,y,.1,hi-y,.13,iron)
       slab(s,.06,hi-.48,w,.055,.13,iron)
       slab(s+.14,.065,y,.36,hi-y,.15,wall)
       continue
      }
      panel(l,r,level?y:base-1,lo);panel(l,r,hi,y+story)
      slab(s,-.035,lo,w,hi-lo,.055,(level+n)%2?'#52636b':'#64767c')
      for(const side of [-1,1]){
       slab(s+side*(w/2-.055),.06,lo,.11,hi-lo,.15,iron)
       slab(s,.07,side===1?hi-.08:lo,w,.09,.15,iron)
       if(w>1.4)slab(s+side*w*.27,.055,lo,.063,hi-lo,.13,iron)
      }
      slab(s,.062,hi-.46,w,.048,.1,iron)
      slab(s,.11,lo-.09,w+.19,.085,.25,trim)
     }
    }
    panel(prev,L,base-1,eave)
    slab(L/2,.02,eave-.12,L+.14,.16,.39,iron)
    if(face&&east){
     // Garage portal below the west bay, on the downhill drive.
     const g=1.28
     slab(g,.126,base-.94,2.36,2.05,.035,'#312f2d')
     for(let j=0;j<9;j++)slab(g,.151,base-.87+.2*j,2.16,.177,.025,'#433932')
     for(const side of [-1,1])slab(g+side*1.18,.18,base-.94,.12,2.17,.19,trim)
     slab(g,.18,base+1.1,2.48,.13,.19,trim)
    }
    if(east&&!face)slab(L/2,0,eave,L,.26,.16,wall)
    if(!face)continue
    const pt=(s,d,y)=>{const [x,z]=at(s,-d);return [x,y,z]}
    function sheet(p,q,r,t,c){tri(p,q,r,c,true);tri(p,r,t,c,true)}
    if(!east){
     const depth=edges[2].L
     for(const [lo,hi] of [[0,depth*.47],[depth*.47,depth]]){
      const p=pt(-.16,lo,eave),q=pt(L+.16,lo,eave),r=pt(L+.16,hi,eave),t=pt(-.16,hi,eave)
      const m=pt(L/2,lo+3,top),v=pt(L/2,hi-3,top)
      tri(p,q,m,roof,true);tri(r,t,v,roof,true)
      sheet(p,m,v,t,'#989896');sheet(q,r,v,m,'#838584')
     }
     slab(L*.33,-8,top-.75,.62,1.14,.82,'#946958')
    }else{
     for(const center of [L*.217,L*.783]){
      const p=pt(center-2.22,-.17,eave),q=pt(center+2.22,-.17,eave),m=pt(center,-.17,top)
      tri(p,m,q,wall,true)
      for(const side of [-1,1])sheet(side<0?p:q,m,pt(center,2.85,top),pt(center+side*2.22,2.85,eave),tile)
      for(const side of [-1,1]){
       const edge=center+side*2.3
       sheet(pt(edge,-.22,eave-.08),pt(center,-.22,top-.08),pt(center,-.22,top+.06),pt(edge,-.22,eave+.06),iron)
      }
      for(let k=0;k<5;k++)slab(center,.19,eave+.17+k*.052,.74*Math.sqrt(1-(k/5)**2),.04,.045,iron)
     }
     for(const fraction of [.29,.57,.84])slab(L*.53,-edges[6].L*fraction,eave,1.28,.24,1.05,'#c9c8c0')
    }
    // Walk and west boundary fence. Keep the common passage open.
    if(!east){
     for(let k=0;k<12;k++){
      const [x,z]=at(L+1.34,-k*.93)
      slab(L+1.34,-k*.93,ground(x,z)+.015,1.95,.035,.925,'#bdb8aa')
      const [u,v]=at(-.55,-k*.93)
      slab(-.55,-k*.93,ground(u,v),.095,1.62,.92,'#79634e')
     }
    }else slab(L*.5,3.22,base,2.78,.05,2.28,'#b8b3a9')
    function tree(s,d,H,spread){
     const [x,z]=at(s,d),y=ground(x,z)
     function limb(p,q,r,t){
      const point=(o,i,w)=>[o[0]+w*Math.cos(i*1.0472),o[1],o[2]+w*Math.sin(i*1.0472)]
      for(let i=0;i<6;i++)sheet(point(p,i,r),point(p,i+1,r),point(q,i+1,t),point(q,i,t),'#66594a')
     }
     const fork=[x+.13,y+H*.37,z-.1]
     limb([x,y-.1,z],fork,.22,.14)
     for(let k=0;k<7;k++){
      const angle=k*2.4,dx=Math.cos(angle),dz=Math.sin(angle)
      const tip=[x+spread*.62*dx,y+H*(.64+.05*(k%5)),z+spread*.62*dz]
      limb(fork,tip,.09,.028)
      for(let j=0;j<26;j++){
       const a=j*2.4,r=spread*.72*Math.sqrt(j/26),u=tip[0]+Math.sin(a)*r,v=tip[2]+Math.cos(a)*r
       const h=tip[1]+spread*(.42*Math.sin(7*j+k)+.33)-r*.29,w=spread*.245
       const c=['#486037','#657747','#3b5536','#75854e'][j%4]
       tri([u-w,h-.16,v],[u+w,h-.07,v+.25],[u,h+.27,v-w],c,true)
       tri([u,h-.21,v+w],[u+w,h+.08,v-.18],[u-w,h+.18,v],c,true)
      }
     }
    }
    if(east){
     sheet(pt(.07,-.21,base-.9),pt(2.46,-.21,base-.9),pt(2.46,-5.12,base+.04),pt(.07,-5.12,base+.04),'#928d83')
    }
    if(!east)slab(L/2,2.6,base+.015,L*.49,.055,4.4,'#607646')
    tree(L*(east?.78:.42),3.08,east?5.8:8.4,east?1.96:3.12)
    for(const side of [-1,1]){
     const driveSide=east&&side<0
     const s=driveSide?3.94:L*(.5+side*.33),[x,z]=at(s,2.8),y=ground(x,z)
     slab(s,2.8,y,driveSide?2.43:L*.29,.08,3.4,'#64734d')
     for(let k=-3;k<=3;k++){
      const r=.31+.065*Math.cos(k*2),u=s+k*(driveSide?.27:.35)
      for(let p=0;p<8;p++){
       const arc=q=>pt(u+r*Math.cos(q*.7854),-1.87+r*Math.sin(q*.7854),y+.19)
       tri(arc(p),arc(p+1),pt(u,-1.87,y+r*1.75),p%2?'#50653b':'#415939',true)
       tri(arc(p+1),arc(p),pt(u,-1.87,y-.09),'#354b35',true)
      }
     }
    }
   }
  }
  replaceDefault(cell,h,{id,height,draw,blockedAt})
 })
}
