// OSM contributors, ODbL. University (March 2025), Shattuck (July 2024)
// Google Street View and aerial. Heights, hidden bays, rear finishes and
// mechanical units inferred. Retain mapped street trees and public paving.
import {installed,replaceDefault} from '../outline.js'

const west=[37.8722128,-122.2690353], seam=[37.8722363,-122.2688493]
const corner=[37.8722739,-122.2685838], north=[37.8725062,-122.2686109]
const near=([x,z],[u,v])=>Math.hypot(u-x,v-z)<1
const dark='#36363a',metal='#cccac1',brick='#ba8056',green='#2e433c'
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,start,end,H] of [[219170374,seam,corner,7.45],[43178536,west,seam,6.4]]){
  const A=frame.position(...start),B=frame.position(...end),N=frame.position(...north)
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue
   const r=h.rim[0]
   if(r.some((p,k)=>near(p,A)&&[r[(k+1)%r.length],r[(k+r.length-1)%r.length]].some(q=>near(q,B))))hits.push([cell,h])
  }
  if(hits.length!==1)continue
  const [cell,h]=hits[0]
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
     h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
     h.entryId||h.entry||h.doors?.length||h.physicsDoors?.length||h.arrivalDoor||h.front?.entrance!=null||
     h.claimed||h.reserved||h.reconstruction||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  const mc=way===219170374,ring=h.rim[0],parts=[],walls=[],panes=[]
  for(let k=0;k<ring.length;k++){
   let a=ring[k],b=ring[(k+1)%ring.length]
   if(near(b,A)||near(b,B)&&near(a,N))[a,b]=[b,a]
   const south=near(a,A)&&near(b,B),east=mc&&near(a,B)&&near(b,N)
   const [x,z]=a,L=Math.hypot(b[0]-x,b[1]-z)
   if(L<.01)continue
   const c=(b[0]-x)/L,s=(b[1]-z)/L,yaw=-Math.atan2(s,c)
   function put(t,y,d,w,height,depth,color,solid=false,grade=false){
    const X=x+c*t-s*d,Z=z+s*t+c*d
    parts.push([X,y,Z,w,height,depth,yaw,color,grade])
    if(solid)walls.push([X,Z,c,s,w/2,depth/2])
   }
   put(L/2,H-.08,0,L+.06,.16,.32,mc?dark:'#302f2b')
   if(!south&&!east){
    put(L/2,H/2-.35,0,L+.04,H+.7,.19,mc?'#888786':brick,true)
    continue
   }
   const band=mc?3.38:3.79,trim=mc?dark:green
   put(L/2,(band+H)/2,0,L,H-band,.25,mc?dark:brick)
   if(!mc){
    for(let y=band+.1;y<H-.18;y+=.12)put(L/2,y,.13,L,.012,.014,'#d3a57c')
    for(const y of [H-.31,band+.06])put(L/2,y,.14,L,.13,.36,trim)
    put(L*.52,4.66,.18,3.1,.7,.16,'#201f22')
   }else{
    const mid=east?.35:.77
    put(L*.5,band,.32,L,.31,.81,metal)
    for(let m=0;m<19;m++)put(L*mid,3.78+m*.158,.19,L*(east?.68:.45),.056,.15,metal)
    // Paired gold arches on the Shattuck screen.
    if(east)for(const shift of [-.37,.37])for(let n=0;n<22;n++){
     const ang=n*Math.PI/21
     put(L*.30+shift+.37*Math.cos(ang),4.68+1.12*Math.sin(ang),.32,.125,.19,.09,'#efbb48')
    }
   }
   // One recessed sheet per opening, measured along the rotated wall.
   function pane(t,w,sill,head,d){
    const point=u=>[x+c*u-s*d,z+s*u+c*d]
    panes.push([point(t-w/2),point(t+w/2),sill,head-sill])
   }
   const count=mc?10:7,W=L/count,door=mc?(east?2:1):3
   for(let m=0;m<count;m++){
    const t=(m+.5)*W
    put(m*W,band/2-.3,0,.15,band+.6,.24,trim,true)
    if(m===door){
     for(const dir of [-1,1])put(t+dir*(W/2-.1),1.38,-.49,.13,2.96,1,trim,true)
     // Keep the entry clear below the transom. Close the two reveal returns.
     for(const dir of [-1,1])put(t+dir*(W/2-.1),(band+2.86)/2,-.49,.13,band-2.86,1,trim)
     put(t,2.54,-.91,W-.33,.09,.13,trim)
     put(t,band-.05,-.43,W-.33,.1,1.02,trim)
     pane(t,W-.33,2.585,band-.1,-.91)
     put(t,2.62,.36,W+.36,.23,.91,mc?'#a92027':green)
     if(mc&&south)for(const dir of [-1,1]){
      for(let l=0;l<3;l++)put(t+dir*(W/2-.14),.44,.23+l*.33,.05,.92,.05,metal,true,true)
      put(t+dir*(W/2-.14),.91,.55,.06,.06,.85,metal,false,true)
     }
     if(mc&&south)for(let l=0;l<3;l++)put(t,.045*(3-l),.16+l*.32,W-.28,.09*(3-l),.32,'#99948a',false,true)
    }else{
     const service=mc&&south&&m===0
     put(t,.12,0,W,1.45,.23,trim,true)
     const sill=.845
     if(service)put(t,(band+sill)/2,-.04,W-.15,band-sill,.12,'#747578',true)
     else{
      // The continuous sill provides the walking barrier under each sheet.
      pane(t,W-.15,sill,band,-.045)
      put(t,2.72,.015,W-.15,.075,.14,trim)
      put(t,(band+sill)/2,.015,.054,band-sill,.14,trim)
      put(t,sill-.035,.025,W-.15,.07,.27,trim)
     }
     if(service)for(let u=-.9;u<1;u+=.1)put(t+u,1.25,.14,.04,2.52,.06,dark)
    }
   }
   put(L,band/2-.3,0,.18,band+.6,.27,trim,true)
   if(mc&&south)for(const f of [.26,.56,.87]){
    put(L*f,.33,.69,1.45,.66,.62,'#eeeae1',true,true)
    for(let p=-4;p<=4;p++)put(L*f+p*.14,.72,.69+.09*Math.sin(p),.16,.3+.2*Math.cos(p*4),.22,p%2?'#6d8043':'#51683c',false,true)
   }
   if(south)for(const f of [.26,.64]){
    put(L*f,H+.09,-8,2,.92,1.6,'#a7a49c')
    put(L*f,H+.57,-8,1.1,.04,1.1,'#686963')
   }
  }
  function blockedAt(x,z){
   return walls.some(([a,b,c,s,w,d])=>Math.abs((x-a)*c+(z-b)*s)<w+.06&&Math.abs((z-b)*c-(x-a)*s)<d+.06)
  }
  function draw(b,{box,ground,tri,T,signs,glassSheet}){
   // University Avenue wordmarks confirmed in March 2025 Street View.
   const dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz),f=mc?.77:.52
   signs?.push({
    name:mc?"McDonald's":"tendergreens",theme:{tint:mc?'#343436':'#201f22'},
    plaque:b.base+(mc?5.24:4.66),projection:.36,letterHeight:mc?.57:.29,
    front:{a:A[0]+dx*f,c:A[1]+dz*f,nx:-dz/len,nz:dx/len,l:mc?7.3:3.1}
   })
   const roof=b.rim[0].map(([x,z])=>[x,b.eave-.32,z])
   for(const face of T.ShapeUtils.triangulateShape(roof.map(([x,,z])=>new T.Vector2(x,z)),[]))
   {
    const up=[...face].reverse()
    tri(...up.map(k=>roof[k]),mc?'#e4e1d8':'#d5cfc0')
    // Inferred neutral finishes. No room partitions or simulated backdrops.
    tri(...face.map(k=>[roof[k][0],b.eave-.46,roof[k][2]]),'#d2cfc5')
    tri(...up.map(k=>[roof[k][0],b.base+.02,roof[k][2]]),'#a69a89')
   }
   for(const [[x,z],[u,v],sill,height] of panes)
    glassSheet([x,b.base+sill,z],[u,b.base+sill,v],height)
   for(const [x,y,z,w,h,d,yaw,col,grade] of parts)box(x,(grade?ground(x,z):b.base)+y,z,w,h,d,yaw,col)
  }
  replaceDefault(cell,h,{id:'university-shattuck/'+way,height:H,draw,blockedAt})
 }
}
