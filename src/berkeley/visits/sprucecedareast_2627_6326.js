// Spruce south of Cedar. Overture rings, March 2025 street and aerial views.
// Obscured openings, pitch, grade, rear elevations and planting depths inferred.
import {installed,replaceDefault} from '../outline.js'

const sites=[
 ['dc4e994a-3cc6-47ea-a961-db05dc0f65a4',[[2308,3165],[2309,3179],[2311,3179],[2312,3193],[2303,3194],[2302,3188],[2287,3189],[2285,3167]]],
 ['371fd58f-a910-4038-a0b3-c18a076311b9',[[2312,3212],[2311,3212],[2311,3217],[2293,3218],[2291,3207],[2280,3207],[2280,3199],[2312,3197]]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 sites.forEach(([id,ring],south)=>{
  const p=ring.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span])
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length===1&&r.length===p.length&&p.every(([x,z])=>r.some(([u,v])=>Math.hypot(x-u,z-v)<.32)))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
    h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
    h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||
    h.residence||h.front?.entrance!=null||h.heritage||h.reconstruction||
    (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  // s runs south along the frontage, d runs east away from the street.
  const [X,Z]=p[south?6:7],theta=south?.062:.0907,A=Math.sin(theta),B=Math.cos(theta)
  const at=(s,d)=>[X+A*s+B*d,Z+B*s-A*d]
  const local=(x,z)=>[(x-X)*A+(z-Z)*B,(x-X)*B-(z-Z)*A]
  const front=south?3:6,H=south?5.65:3.6,gate=south?5.22:7.35,fence=south?-3.3:-6.05
  const edges=p.map(([x,z],n)=>{
   const [u,v]=p[(n+1)%p.length],w=Math.hypot(u-x,v-z),a=(u-x)/w,b=(v-z)/w
   return {x,z,w,a,b}
  })
  const door=edges[front].w-(south?1.42:gate)
  function blockedAt(x,z){
   const [s,d]=local(x,z)
   if(s>-.55&&s<(south?9.3:11.1)&&Math.abs(d-fence)<.14&&Math.abs(s-gate)>.82&&(!south||s>3.63))return true
   return edges.some(({x:u,z:v,w,a,b},n)=>{
    const t=(x-u)*a+(z-v)*b
    return t>-.08&&t<w+.08&&Math.abs((x-u)*b-(z-v)*a)<.16&&(n!==front||Math.abs(t-door)>.81)
   })
  }
  function draw(build,{box,tri,ground}){
   const Y=build.base,wall=south?'#ba7661':'#e2d8c5',trim=south?'#447065':'#fff6df'
   const slate=south?'#49484a':'#825341',glass='#567280',wood='#725545'
   const point=(s,y,d)=>{const [x,z]=at(s,d);return [x,Y+y,z]}
   const grade=(s,d)=>ground(...at(s,d))-Y
   function block(s,y,d,w,h,l,c){
    const [x,z]=at(s,d)
    box(x,Y+y,z,w,h,l,theta-Math.PI/2,c)
   }
   function panel(a,b,c,d,color,roof=true){
    tri(a,b,c,color,roof);tri(a,c,d,color,roof)
   }
   for(const [n,{x,z,w,a,b}] of edges.entries()){
    const low=Math.min(0,ground(x,z)-Y,ground(x+a*w,z+b*w)-Y)-.18
    const garage=south&&n===5,face=n===front
    function slab(s,y,width,height,c,out=0,depth=.18){
     if(width>.001&&height>.001)box(x+a*s+b*out,Y+y,z+b*s-a*out,width,height,depth,Math.atan2(-b,a),c)
    }
    function pane(s,y,width,height,lights){
     slab(s,y,width+.18,height+.2,trim,.108,.09)
     slab(s,y,width,height,glass,.163,.045)
     for(let k=1;k<lights;k++)slab(s-width/2+width*k/lights,y,.052,height,trim,.2,.04)
     slab(s,y+height*.22,width,.06,trim,.2,.04)
     slab(s,y-height/2-.08,width+.32,.105,trim,.18,.28)
     if(south)for(const side of [-1,1])slab(s+side*(width/2+.25),y,.28,height,'#41685c',.13,.08)
    }
    if(face){
     const top=2.82
     slab((door-.83)/2,(H+low)/2,door-.83,H-low,wall)
     slab((door+.83+w)/2,(H+low)/2,w-door-.83,H-low,wall)
     slab(door,(H+top)/2,1.66,H-top,wall)
     for(const side of [-1,1])slab(door+side*.8,top/2,.1,top,trim,-.22,.67)
     slab(door,top,.01+1.7,.13,trim,-.22,.67)
     // Open leaf along the inner reveal.
     const [dx,dz]=[x+a*(door-.55)-b*.92,z+b*(door-.55)+a*.92]
     box(dx,Y+1.49,dz,1.2,2.14,.085,Math.atan2(-b,a)+1.21,south?'#4b6354':'#b63127')
     slab(door,.205,1.66,.41,'#aa8872',-.78,1.6)
     if(!south){
      // A segmental plaster arch spans the open entrance.
      const arch=(u,y)=>[x+a*(door+u)+b*.19,Y+y,z+b*(door+u)-a*.19]
      for(let k=0;k<12;k++){
       const l=k/6-1,r=(k+1)/6-1,curve=u=>2.48+.25*(1-u*u)
       panel(arch(l,curve(l)),arch(r,curve(r)),arch(r,2.9),arch(l,2.9),wall,false)
       panel(arch(l,curve(l)-.065),arch(r,curve(r)-.065),arch(r,curve(r)),arch(l,curve(l)),trim,false)
      }
     }
     slab(door,2.65,1.5,.22,glass,-.12,.06)
     if(!south)pane(w-3.06,1.86,2.85,2.23,5)
     else pane(1.38,1.66,1.45,1.28,3)
    }else if(garage){
     slab(w/2,(H+low)/2,w,H-low,'#914e3e')
     slab(w/2,1.16,3.06,2.36,trim,.1,.12)
     for(let k=0;k<5;k++)slab(w/2,.23+.456*k,2.94,.425,'#628478',.19,.045)
    }else{
     slab(w/2,(H+low)/2,w,H-low,wall)
     const count=Math.floor(w/3.05)
     for(let k=0;k<count;k++)pane(w*(k+.5)/count,1.65,1.26,1.48,2)
    }
    if(south){
     for(let k=.19;k<w;k+=.35)slab(k,4.12,.038,2.9,'#9b5f50',.097,.04)
     const count=Math.floor(w/3.05)
     for(let k=0;k<count;k++)pane(w*(k+.5)/count,4.18,1.46,1.33,3)
    }
    slab(w/2,H-.04,w+.16,.18,trim,.11,.28)
   }
   function gable(l,r,f,b,y,rise,c){
    const m=(l+r)/2,P=(s,d)=>point(s,y+(s===m?rise:0),d)
    tri(P(l,f),P(m,f),P(r,f),c)
    tri(P(r,b),P(m,b),P(l,b),c)
    for(const e of [l,r]){
     const L=Math.min(e,m),R=Math.max(e,m)
     panel(P(L,f-.24),P(R,f-.24),P(R,b+.24),P(L,b+.24),e===l?slate:'#955f45')
    }
    block(m,y+rise,b/2+f/2,.16,.14,b-f+.58,slate)
   }
   if(!south){
    // Cross gable, inset dormer and the shorter south return.
    const P=(s,y,d)=>point(s,y,d)
    for(const [d,e,y,t] of [[-.32,5.46,H,6.55],[5.46,11.26,6.55,H]]){
     panel(P(-.28,y,d),P(10.72,y,d),P(10.72,t,e),P(-.28,t,e),slate)
    }
    for(const s of [0,10.4])tri(P(s,H,0),P(s,H,11),P(s,6.55,5.46),wall)
    gable(-.18,6.35,-.13,5.55,H,3.88,wall)
    gable(6.33,8.68,1.17,4.65,5.22,1.22,wall)
    block(7.5,4.41,2.68,2.32,1.65,3.0,wall)
    block(7.5,4.59,1.13,1.44,1.15,.14,trim)
    block(7.5,4.59,1.05,1.24,.99,.06,glass)
    block(7.5,4.59,1,.065,1,.08,trim)
    for(let k=0;k<4;k++)block(2.25+.54*k,5.42,-.22,.16,.25,.32,trim)
    block(11.64,H,9.38,3.36,.22,5.55,slate)
    block(7.95,H,11.4,5.74,.18,1.28,slate)
    // Tile courses and the darker panels on the sunny slope.
    const tilePoint=(u,d,lift)=>P(u,H+(d+.32)*(6.55-H)/5.78+lift,d)
    for(let d=-.25;d<5.28;d+=.26){
     for(const [l,r] of [[6.36,6.49],[8.69,10.68]]){
      panel(tilePoint(l,d,.024),tilePoint(r,d,.024),tilePoint(r,d+.033,.024),tilePoint(l,d+.033,.024),'#683f30')
     }
    }
    for(let k=0;k<3;k++){
     const l=6.12+k*1.14,r=l+1.1
     panel(tilePoint(l,4.12,.08),tilePoint(r,4.12,.08),tilePoint(r,5.32,.08),tilePoint(l,5.32,.08),'#364055')
    }
    block(.45,5,3.7,.69,3.3,.82,wall)
   }else{
    block(4.46,H,10.16,9.96,.2,10.6,slate)
    block(1.85,H,2.42,4.32,.19,5.5,slate)
    block(1.77,H+.46,4.32,.72,1.1,.75,'#975342')
   }
   const threshold=south?5.18:0
   function paving(s,d,w,l,c,extra=0){
    const g=grade(s,d)
    block(s,g+.015+extra/2,d,w,.07+extra,l,c)
   }
   for(let d=fence-.85;d<threshold-1.3;d+=.36)paving(gate,d,1.46,.37,'#b39f89')
   for(let k=0;k<5;k++){
    const d=threshold-1.35+k*.3
    paving(gate,d,1.62,.31,'#ab8870',Math.max(0,(.42-grade(gate,d))*(k+1)/5))
    for(const side of [-1,1]){
     const s=gate+side*.78,t=grade(s,d)+.42*(k+1)/5
     block(s,t+.41,d,.044,.87,.044,'#443e36')
     block(s,t+.85,d,.075,.065,.32,'#443e36')
    }
   }
   if(south)for(let d=-4.2;d<0;d+=.32)paving(1.84,d,3.45,.33,'#a19789')
   for(let s=south?3.6:-.6;s<(south?9.3:11.1);s+=.17){
    if(Math.abs(s-gate)<.82)continue
    const g=grade(s,fence)
    if(south&&s<gate){
     for(let k=0;k<16;k++)block(s,g+.048+k*.099,fence,.17,.09,.24,k%3?'#904b3c':'#aa6551')
    }else{
     const tone=Math.floor(s*17)%3
     block(s,g+.79,fence,.151,1.58+.05*Math.sin(s*8),.095,south?'#495332':tone===0?'#8a7565':tone===1?'#736257':'#635447')
     if(!south)block(s,g+.08,fence-.08,.16,.15+.07*Math.sin(s*7),.21,tone?'#736657':'#a29481')
    }
   }
   // Tapered limbs and open sprays, with winter wood visible through the crown.
   function limb(a,b,r,t,c){
    const dx=b[0]-a[0],dz=b[2]-a[2],dy=b[1]-a[1],angle=Math.atan2(dz,dx)
    const l=Math.hypot(dx,dz,dy),sn=dy/l,cs=Math.hypot(dx,dz)/l
    function rim(p,w,k){
     const f=k*Math.PI/3,u=w*Math.cos(f),v=w*Math.sin(f)
     return [p[0]-u*Math.sin(angle)-v*sn*Math.cos(angle),p[1]+v*cs,p[2]+u*Math.cos(angle)-v*sn*Math.sin(angle)]
    }
    for(let k=0;k<6;k++)panel(rim(a,r,k),rim(b,t,k),rim(b,t,k+1),rim(a,r,k+1),c,false)
   }
   function spray(s,y,d,r,k,crown=false){
    for(let n=0;n<11;n++){
     const a=n*2.4+k,x=s+Math.cos(a)*r*.47,z=d+Math.sin(a)*r*.47,h=y+r*Math.sin(3*a)*.33
     const leaf=crown&&south?['#794538','#954d39','#614135']:['#496038','#637636','#85944d']
     const u=Math.cos(a)*r*.42,v=Math.sin(a)*r*.42
     const tip=point(x+u,h+r*.48,z+v),stem=point(x-u,h-r*.22,z-v)
     tri(stem,point(x-v*.62,h,z+u*.62),tip,leaf[(k+n)%3])
     tri(stem,tip,point(x+v*.55,h+.12*r,z-u*.55),leaf[(k+n+1)%3])
    }
   }
   for(let s=-.35;s<(south?9.2:11);s+=.38){
    if(Math.abs(s-gate)<1||south&&s<3.64)continue
    const d=fence+(south?.45:.72)
    paving(s,d,.4,.89,'#66513c')
    for(let k=0;k<3;k++)spray(s,grade(s,d)+.42+k*.53,d,.58,Math.abs(Math.round(s*6))+k)
   }
   // Keep the north planting behind the street-facing cedar boards.
   for(let s=south?6.25:.08;s<(south?9.18:6.3);s+=.38){
    const d=fence+(south?-.07:.92+.12*Math.sin(3*s))
    for(let k=0;k<4;k++)spray(s,grade(s,d)+.15+k*.48,d,.65,Math.floor(s*15)+k)
   }
   function tree(s,d,height){
    const y=grade(s,d),bark=south?'#745749':'#918476',P=(x,h,z)=>point(s+x,y+h*height,d+z)
    let a=P(0,-.025,0)
    for(let k=0;k<5;k++){
     const f=k*2.4,dx=Math.sin(f),dz=Math.cos(f)
     limb(P(0,.055,0),point(s+.39*dx,grade(s+.39*dx,d+.39*dz)-.03,d+.39*dz),.105,.025,bark)
    }
    for(let k=0;k<9;k++){
     const f=k*2.4+s,u=Math.cos(f),v=Math.sin(f),h=.21+.078*k
     const b=P(.11*Math.sin(k),h,.07*Math.cos(k)),r=1.26-.085*k
     limb(a,b,k?.11-k*.01:.19,.10-.01*k,bark)
     const tip=P(u*r,h+.13,v*r)
     limb(b,tip,.061-.004*k,.024,bark)
     for(const q of [-1,1]){
      const end=P(u*(r+.34)-v*q*.33,h+.24+.03*q,v*(r+.34)+u*q*.33)
      limb(tip,end,.025,.009,bark)
      limb(end,P(u*(r+.52)-v*q*.51,h+.31,v*(r+.52)+u*q*.46),.011,.003,bark)
      if(south||k%3===0)spray(s+u*r-v*q*.35,y+height*(h+.21),d+v*r+u*q*.35,south?.63:.21,k,true)
     }
     a=b
    }
   }
   // Deep evergreen planting along the driveway, clear of both walks.
   if(south){
    for(let k=0;k<9;k++){
     const d=-3.48+.52*k,s=-.86+.18*Math.sin(k)
     paving(s,d,1.22,.55,'#66513c')
     for(let row=0;row<5;row++)spray(s,grade(s,d)+.33+.56*row,d,.97+.12*Math.cos(row+k),k+row)
    }
    for(let k=0;k<6;k++){
     const d=-1.9+.92*k
     for(let row=0;row<3;row++)spray(8.22,grade(8.22,d)+.42+.42*row,d,.76,k+row)
    }
    tree(4.07,-2.69,6.38);tree(6.93,-2.72,4.71);tree(8.74,-2.43,6.21)
   }
   else{
    for(let k=0;k<10;k++){
     const d=-5.38+.49*k
     for(let row=0;row<4;row++)spray(11.45,grade(11.45,d)+.34+.55*row,d,.86,k+row)
    }
    tree(8.96,-4.2,4.72);tree(10.56,-5.48,5.21)
   }
  }
  replaceDefault(cell,h,{id:'spruce-'+id,height:H,draw,blockedAt})
 })
}
