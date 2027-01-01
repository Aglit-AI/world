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
  function draw(b,{box,tri,quad,ground}){
   const Y=b.base??ground(c*L+s*T,c*T-s*L)
   const p=(d,y,w)=>[c*(L+d)+s*(T+w),Y+y,c*(T+w)-s*(L+d)]
   const put=(d,y,w,a,h,k,col)=>box(...p(d,y,w),a,h,k,yaw,col)
   const wall=apt?'#d6cbb3':home?'#e6c99e':'#b5ad9c',trim='#f3eee2',glass='#445766',roof=apt?'#dbd8cf':home?'#604b44':'#535860'
   const top=apt?H-3:H
   for(const w of [0,W])put((D+R)/2,top/2,w,D-R,top,.15,wall)
   put(D,top/2,W/2,.16,top,W,wall)
   put(R,(top+2.6)/2,W/2,.16,top-2.6,W,wall)
   for(const [a,b] of apt?[[.24*W,door-.8],[door+.8,.68*W],[.9*W,W]]:[[0,door-.8],[door+.8,W]])
    put(R,1.3,(a+b)/2,.18,2.6,b-a,wall)
   for(const w of [door-.83,door+.83]){
    put(R,1.32,w,.32,2.64,.11,trim)
    put(R+.42,1.3,w,.84,2.6,.07,wall)
   }
   put(R,2.65,door,.28,.14,1.78,trim)
   const windowAt=(d,y,w,side=false,width=1.35)=>{
    const rect=(a,h,k,col)=>put(d,y,w,side?k:a,h,side?a:k,col)
    rect(.21,1.91,width+.18,trim);rect(.25,1.72,width,glass);rect(.29,1.78,.055,trim)
    rect(.3,.052,width,trim)
   }
   for(let n=0;n<(apt?3:levels);n++){
    const y=apt?4.65+n*3.04:home?3.08+3.24*n:2.4
    for(const w of apt?[.075,.14,.285,.425,.63,.745,.86,.93]:home?(n?[.26,.61,.76]:[.65,.84]):[.23,.79])
     windowAt(R-.08,y,w*W,false,apt?1.27:1)
    for(let d=R+2;d<D-1;d+=3.65)for(const w of [0,W])windowAt(d,y,w,true)
    for(let w=1.5;w<W-1;w+=3.4)windowAt(D,y,w)
   }
   if(apt){
    put(D/2,top,W/2,D,.26,W,trim)
    put(D/2+1,H-1.5,W/2,D-5,3,W*.69,wall)
    put(D/2+1,H,W/2,D-3,.26,W*.77,trim)
    for(let w=.22*W;w<.83*W;w+=3)windowAt(3.5,H-1.55,w)
    for(const w of [.285*W,.745*W]){
     for(let n=0;n<4;n++){
      const y=3.02+n*3.04
      put(.42,y,w,1.78,.2,4.3,trim)
      put(-.42,y+.58,w,.15,1.09,4.3,wall)
      put(-.42,y+1.14,w,.22,.1,4.42,'#746c59')
      for(const k of [-2.08,2.08])put(.38,y+.58,w+k,1.61,1.1,.14,wall)
     }
    }
    put(.54,9.35,.527*W,1.38,12.7,2.91,'#af5f58')
    for(let n=0;n<4;n++)put(-.17,4.65+3.03*n,.527*W,.1,1.38,.37,'#323c42')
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
    for(const d of [R,D])tri(p(d,H,0),p(d,H,W),p(d,peak,W/2),wall,true)
    if(home){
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
