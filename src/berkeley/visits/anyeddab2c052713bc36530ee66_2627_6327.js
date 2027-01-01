// EFTO-4611. Adapted from deferred EFTO-4510 Fulton study. OSM contributors ODbL. Fulton Street View Aug 2022 / Mar 2025.
// Rear elevations, heights and screened yards estimated from aerial context.
import {installed,replaceDefault} from '../outline.js'
// 2413 Fulton remains stock until photo confirmation.
const sites=[[515314919,2300,2120,2383,2184],[515314923,2327,2199,2384,2225]]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 const scale=frame.span/4096
 for(const [id,l,t,r,bottom] of sites){
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||!h.rim[0].length)continue
   const u=h.rim[0].map(([x])=>x/scale+(frame.ox-i)*4096)
   const v=h.rim[0].map(([,z])=>z/scale+(frame.oz-j)*4096)
   if(Math.max(Math.abs(Math.min(...u)-l),Math.abs(Math.max(...u)-r),Math.abs(Math.min(...v)-t),Math.abs(Math.max(...v)-bottom))<=2.1)hits.push({cell,h})
  }
  if(hits.length!==1)continue
  const [{cell,h}]=hits
  if(installed(h)||h.front?.entrance!=null||h.styleInfo?.spec||h.doors?.length||h.outlets?.length||h.physicsDoors?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'hidden lift tiered owner claimed reserved entry entryId arrivalDoor plan part planOnly model draw profile edited reviewedShell surveyHeight colonnade mappedPost mappedCanopy reconstruction residence anchor mappedEntry'.split(' ').some(k=>h[k]))continue
  const apt=id===515314919,home=id===515314923
  const c=Math.cos(.19),s=Math.sin(.19),yaw=.19
  const xs=h.rim[0].map(([x,z])=>x*c-z*s),zs=h.rim[0].map(([x,z])=>z*c+x*s)
  const L=Math.min(...xs),T=Math.min(...zs),D=Math.max(...xs)-L,W=Math.max(...zs)-T
  const H=apt?15.4:home?8.35:4.8,door=W*(apt?.42:home?.32:.5),R=apt?1.15:home?1.9:.65
  const levels=apt?5:home?2:1
  function blockedAt(x,z){
   const d=x*c-z*s-L,w=z*c+x*s-T
   if(w<-.1||w>W+.1||d<-.1||d>D+.1)return false
   if(Math.abs(d-D)<.12||Math.min(w,W-w)<.12&&d>R)return true
   return Math.abs(d-R)<.13&&Math.abs(w-door)>.79&&!(apt&&(w<W*.24||w>W*.68&&w<W*.9))
  }
  function draw(b,{box,tri,quad,ground,glassSheet}){
   const Y=b.base??ground(c*L+s*T,c*T-s*L)
   const p=(d,y,w)=>[c*(L+d)+s*(T+w),Y+y,c*(T+w)-s*(L+d)]
   const put=(d,y,w,a,h,k,col)=>box(...p(d,y,w),a,h,k,yaw,col)
   const wall=apt?'#d6cbb3':home?'#e6c99e':'#b5ad9c',trim='#f3eee2',roof=apt?'#dbd8cf':home?'#604b44':'#535860'
   const top=apt?H-3:H
   // Each band owns its inner and outer faces. Widths are clear openings.
   function band(side,plane,lo,hi,base,cap,centres,width,y,height=1.72,paint=wall){
    const at=(u,v)=>side?p(u,v,plane):p(plane,v,u)
    const block=(l,r,b,t,depth=.18,color=paint)=>{
     if(r-l>.001&&t-b>.001)box(...at((l+r)/2,(b+t)/2),side?r-l:depth,t-b,side?depth:r-l,yaw,color)
    }
    const sash=width<.5?'#56443f':trim
    let cursor=lo
    const sill=y-height/2,head=y+height/2
    for(const u of centres){
     const l=u-width/2,r=u+width/2
     if(l<cursor+.075||r>hi-.075)continue
     block(cursor,l,base,cap)
     block(l,r,base,sill)
     block(l,r,head,cap)
     for(const edge of [l,r])block(edge-.034,edge+.034,sill,head,.225,sash)
     for(const h of [sill,head])block(l-.055,r+.055,h-.04,h+.04,.24,sash)
     if(width>1.1)block(u-.023,u+.023,sill,head,.09,trim)
     if(width>.5){
      const rail=y+(apt?-.22:0)
      block(l,r,rail-.023,rail+.023,.09,trim)
     }
     glassSheet(at(l,sill),at(r,sill),height)
     cursor=r
    }
    block(cursor,hi,base,cap)
   }
   const span=(l,r,step)=>Array.from({length:Math.max(0,Math.ceil((r-l)/step))},(_,i)=>l+i*step)
   const slab=y=>put((D+R)/2,y-.075,W/2,D-R,.15,W,'#bcae98')
   slab(0)
   if(apt){
    for(const w of [0,W])put((D+R)/2,1.3,w,D-R,2.6,.18,wall)
    put(D,1.3,W/2,.18,2.6,W,wall)
   }
   for(const [a,b] of apt?[[.24*W,door-.8],[door+.8,.68*W],[.9*W,W]]:[[0,door-.8],[door+.8,W]])
    put(R,apt?1.3:1.05,(a+b)/2,.18,apt?2.6:2.1,b-a,wall)
   // Keep the entrance clear to the original 2.6 m lintel.
   for(const w of [door-.83,door+.83]){
    put(R,1.32,w,.32,2.64,.11,trim)
    put(R+.42,1.3,w,.84,2.6,.07,wall)
   }
   put(R,2.65,door,.28,.14,1.78,trim)
   const tower=.527*W
   for(let n=0;n<(apt?3:2);n++){
    const y=apt?4.65+n*3.04:3.08+3.24*n
    const base=apt?(n?3.13+n*3.04:2.6):n?4.58:0
    const cap=apt?(n===2?top:6.17+n*3.04):n?H:4.58
    if(n||apt)slab(n?base:3.02)
    if(apt){
     for(const [a,b,slots] of [[0,tower-1.455,[.075,.14,.285,.425]],[tower+1.455,W,[.63,.745,.86,.93]]])
      band(false,R,a,b,base,cap,slots.map(t=>t*W),1.27,y)
    }else if(n)band(false,R,0,W,base,cap,[.26,.61,.76].map(t=>t*W),1,y)
    else{
     band(false,R,0,door-.8,2.1,cap,[],1,y)
     band(false,R,door-.8,door+.8,2.6,cap,[],1,y)
     band(false,R,door+.8,W,2.1,cap,[.65*W,.84*W],1,y)
    }
    for(const w of [0,W])band(true,w,R,D,base,cap,span(R+2,D-1,3.65),1.35,y)
    band(false,D,0,W,base,cap,span(1.5,W-1,3.4),1.35,y)
   }
   if(home)slab(H)
   if(apt){
    put(D/2,top,W/2,D,.26,W,trim)
    const a=.155*W,b=.845*W
    for(const d of [3.5,D-1.5])for(const [l,r] of [[a,tower-1.455],[tower+1.455,b]])
     band(false,d,l,r,top,H,span(l+1.1,r-.8,3),1.35,H-1.55)
    put(D-1.5,H-1.5,tower,.18,3,2.91,wall)
    for(const w of [a,b])put(D/2+1,H-1.5,w,D-5,3,.18,wall)
    put(D/2+1,H,W/2,D-3,.26,W*.77,trim)
    const red='#af5f58'
    for(let n=0;n<4;n++){
     const low=n?3.13+n*3.04:2.6,high=n===3?15.7:6.17+n*3.04
     band(false,-.15,tower-1.455,tower+1.455,low,high,[tower],.37,4.65+3.03*n,1.38,red)
     const back=n===3?3.5:R
     for(const w of [tower-1.455,tower+1.455])put((back-.15)/2,(low+high)/2,w,back+.15,high-low,.14,red)
     put((back-.15)/2,high,tower,back+.15,.13,2.91,red)
    }
    for(let y=2.85;y<15.7;y+=.27)for(const sign of [-1,1])
     put(-.245,y,tower+sign*.85,.022,.018,1.2,'#954f49')
    put(.5,2.6,tower,1.3,.12,2.91,red)
    for(const w of [.285*W,.745*W]){
     for(let n=0;n<4;n++){
      const y=3.02+n*3.04
      put(.42,y,w,1.78,.2,4.3,trim)
      put(-.42,y+.58,w,.15,1.09,4.3,wall)
      put(-.42,y+1.14,w,.22,.1,4.42,'#746c59')
      for(const k of [-2.08,2.08])put(.38,y+.58,w+k,1.61,1.1,.14,wall)
     }
    }
    for(const w of [.045,.205,.37,.47,.59,.67,.81,.97])put(.96,7.7,w*W,.45,9.2,.19,'#a99f89')
    for(const w of [.025,.225,.69,.895])put(.65,1.5,w*W,.65,3,.54,wall)
    for(let i=0;i<34;i++)put(1.6,12.87,W*i/33,.05,.93,.052,'#383932')
    put(1.6,13.34,W/2,.07,.07,W,'#383932')
   }else{
    const peak=H+(home?2.38:1.4)
    for(const w of [-.32,W+.32]){
     quad(p(-.3,H,w),p(D+.32,H,w),p(D+.32,peak,W/2),p(-.3,peak,W/2),roof,true)
     put(D/2,H,w,D+.67,.2,.16,trim)
    }
    for(const w of [-.32,W+.32]){
     quad(p(-.32,H,w),p(-.32,peak,W/2),p(-.32,peak-.18,W/2),p(-.32,H-.18,w),trim,true)
    }
    for(const d of [R,D])tri(p(d,H,0),p(d,H,W),p(d,peak,W/2),wall,true)
    if(home){
     put(R-.12,H-.08,W/2,.16,.17,W,trim)
     for(const w of [.08,W-.08])put(R-.1,6.4,w,.2,3.72,.16,trim)
     for(const w of [.26,.61,.76])put(R-.14,5.4,W*w,.25,.095,1.15,trim)
     put(.94,1.27,W/2,2,.12,W,trim)
     for(const side of [-1,1]){
       for(let n=0;n<6;n++)put(-1.68+n*.29,.106*(n+1)+.49,door+side*.97,.055,.212*(n+1)+.98,.055,'#55463d')
       for(let n=0;n<18;n++)put(-1.78+n*.097,1.17+n*.071,door+side*.97,.13,.085,.085,'#55463d')
     }
     put(.9,4.58,W/2,2.54,.23,W+.36,roof)
     for(const w of [.16,.51*W,W-.16])put(.12,2.28,w,.2,4.56,.2,trim)
     for(let w=.22;w<W;w+=.21)if(Math.abs(w-door)>1.1)put(.08,1.82,w,.055,1,.055,'#594639')
     for(let n=0;n<6;n++)put(-1.68+n*.29,.106*(n+1),door,.31,.212*(n+1),1.98,'#a79c88')
     for(const w of [.13*W,.75*W])put(.93,.62,w,1.95,1.24,w<W/2?.24*W:.49*W,wall)
    }
   }
   const path=apt?4:7
   for(let i=0;i<12;i++){
    const d=-path*(i+.5)/12
    const grade=ground(...[p(d,0,door)[0],p(d,0,door)[2]])-Y
    put(d,grade-.025,door,path/12,.11,1.85,'#bfb29c')
   }
   function shrub(d,w,y,r){
    for(let j=0;j<13;j++){
     const a=j*2.4,v=r*.58*Math.sqrt(j/13),x=d+v*Math.cos(a),z=w+v*Math.sin(a)
     for(let k=0;k<5;k++){
      const point=q=>p(x+.48*r*Math.cos(q*1.257),y+.22*r*Math.sin(j),z+.48*r*Math.sin(q*1.257))
      for(const h of [-.42,.59])tri(point(k),point(k+1),p(x,y+r*(h+.22*Math.sin(j)),z),['#526734','#758340','#3e582e'][j%3],true)
     }
    }
   }
   if(apt||home)for(const w of apt?[W*.29,W*.55]:[W*.075,W*.74]){
    const d=apt?-2:-4.5
    put(d,.07,w,2.9,.13,apt?2.4:2,'#806445')
    for(let n=0;n<5;n++)shrub(d+.55*Math.sin(n*3),w-.85+.43*n,.56,.71)
    if(apt||w<door){
     put(d,1.64,w,.31,3.28,.32,'#594433')
     shrub(d,w,apt?3.64:4.3,apt?1.85:3.26)
    }
   }
   if(home)for(let n=0;n<22;n++)put(-5+n*.28,.68,W+.18,.22,1.36,.09,'#947453')
  }
  const result=replaceDefault(cell,h,{id:'fulton/'+id,height:H+(apt?.7:home?2.38:1.4),draw,blockedAt})
  result.levels=levels;result.pitched=!apt
 }
}
