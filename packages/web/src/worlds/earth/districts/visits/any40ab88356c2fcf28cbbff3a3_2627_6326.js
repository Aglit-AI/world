// Cedar at Spruce. OSM contributors, ways 826280261 and 826280265.
// March 2025 panorama and overhead imagery. Rear openings, garden depths,
// stair rise and hidden roof slopes are inferred. Keep surveyed street trees.
import {installed,replaceDefault} from '../outline.js'

const lots=[
 [826280261,37.8789308,-122.2661258,21.3,11.4,.114],
 [826280265,37.8789278,-122.26628,8.83,16.7,.132]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 for(const [id,lat,lon,W,D,yaw] of lots){
  const [X,Z]=frame.position(lat,lon),c=Math.cos(yaw),s=Math.sin(yaw)
  // x east along Cedar, z south toward the sidewalk.
  const at=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length<4)continue
   const p=h.rim[0].map(([x,z])=>local(x,z))
   const xs=p.map(v=>v[0]),zs=p.map(v=>v[1])
   if(Math.abs(Math.min(...xs))<1.65&&Math.abs(Math.max(...xs)-W)<1.65&&
      Math.abs(Math.max(...zs))<1.4&&Math.abs(Math.min(...zs)+D)<1.8)hits.push([cell,h])
  }
  if(hits.length!==1)continue
  const [[cell,h]]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
   h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
   h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||
   h.doors?.length||h.front?.entrance!=null||h.residence||h.heritage||h.reconstruction||
   (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue

  const west=W<10,H=west?6.65:8.98
  const wall=west?'#d3cdb6':'#efd1b4',trim=west?'#d4d0be':'#fffefe'
  const slate='#464650',iron='#423d39',wood='#86573e'
  // Split perimeter at the real recesses. Door coordinates run along each wall.
  const walls=west?[
   [0,0,W,0],[W,0,W,-5.4,2.6],[W,-5.4,W+.8,-5.4],
   [W+.8,-5.4,W+.8,-D],[W+.8,-D,-.85,-D],[-.85,-D,-.85,-5.4],
   [-.85,-5.4,0,-5.4],[0,-5.4,0,0]
  ]:[
   [0,0,6.2,0],[6.2,0,6.2,-1.45],[6.2,-1.45,12.2,-1.45,4.65],
   [12.2,-1.45,12.2,-.88],[12.2,-.88,W,-.88],[W,-.88,W,-D],
   [W,-D,14,-D],[14,-D,14,-D+1.25],[14,-D+1.25,0,-D+1.25],[0,-D+1.25,0,0]
  ]
  const edges=walls.map(([x,z,u,v,door])=>{
   const w=Math.hypot(u-x,v-z)
   return {x,z,w,a:(u-x)/w,b:(v-z)/w,door}
  })
  function blockedAt(x,z){
   const [u,v]=local(x,z)
   if(!west&&u>0&&u<10.6&&Math.abs(v-4.25)<.2)return true
   if(west&&v>3.55&&v<4.85&&u>-.8&&u<W+.3&&Math.abs(u-1.9)>.86)return true
   return edges.some(e=>{
    const t=(u-e.x)*e.a+(v-e.z)*e.b
    return t>-.12&&t<e.w+.12&&Math.abs((v-e.z)*e.a-(u-e.x)*e.b)<.17&&
     (e.door==null||Math.abs(t-e.door)>.79)
   })
  }
  function draw(build,{box,tri,ground,glassSheet}){
   const Y=build.base
   const grade=(x,z)=>ground(...at(x,z))-Y
   function P(x,y,z){const [u,v]=at(x,z);return [u,Y+y,v]}
   function B(x,y,z,w,h,d,color){box(...P(x,y,z),w,h,d,yaw,color)}
   function face(a,b,c,d,color){tri(a,b,c,color,true);tri(a,c,d,color,true)}
   for(const [n,{x,z,w,a,b,door}] of edges.entries()){
    const low=Math.min(0,grade(x,z),grade(x+a*w,z+b*w))-.24
    function panel(t,y,l,h,col,out=0,d=.18){
     if(l>.001)box(...P(x+a*t-b*out,y,z+b*t+a*out),l,h,d,yaw-Math.atan2(b,a),col)
    }
    const cuts=[]
    function pane(t,y,l,h,count){
     const left=t-l/2,right=t+l/2,sill=y-h/2,head=y+h/2
     cuts.push([left,right,sill,head])
     const corner=u=>P(x+a*u+b*.025,sill,z+b*u-a*.025)
     glassSheet(corner(left),corner(right),h)
     for(const u of [left-.035,right+.035])panel(u,y,.07,h+.14,trim,.045,.16)
     for(const v of [sill-.035,head+.035])panel(t,v,l,.07,trim,.045,.16)
     for(let k=1;k<count;k++)panel(left+k*l/count,y,.045,h,trim,.012,.08)
     panel(t,y+.18*h,l,.045,trim,.012,.08)
     panel(t,sill-.1,l+.26,.09,trim,.105,.26)
    }
    if(west&&n===1)panel(4.68,4.17,1.17,2.2,wood,.13,.07)
    if(door!=null){
     cuts.push([door-.81,door+.81,low,2.38])
     for(const k of [-1,1])panel(door+k*.82,1.17,.1,2.34,wood,.04,.36)
     panel(door,2.4,1.83,.16,wood,.1,.32)
    }
    panel(w/2,H-.08,w+.1,.16,trim,.06,.22)
    if(west&&n===0){
     for(const t of [1.36,6.82])for(const y of [1.86,4.98])pane(t,y,1.23,1.82,1)
    }else if(!west&&n<5){
     if(n===0){
      for(const y of [1.51,4.46,7.45]){
       // Pale vertical cladding stops at the reveal.
       for(const side of [-1,1]){
        panel(1.52+side*1.2975,y,.355,2.91,trim,.11,.06)
        panel(1.52,y+side*1.065,2.24,.78,trim,.11,.06)
       }
       pane(1.52,y,2.24,1.35,3)
      }
      pane(4.83,1.65,1.14,1.14,2)
     }
     if(n===2||n===4){
      if(n===2)pane(1.83,1.47,2.85,1.42,4)
      else for(const t of [3.1,6.89]){
       panel(t,1.23,3.38,2.46,trim,.12,.07)
       for(let k=1;k<6;k++)panel(t,k*.4,3.3,.025,'#c2bcb2',.17,.03)
       for(const k of [-1,1])panel(t+1.73*k,1.28,.15,2.56,wall,.26,.4)
      }
      for(const y of [4.46,7.45]){
       pane(1.8,y,3,1.45,4)
       if(n===4)pane(6.93,y,1.95,1.45,3)
       else panel(4.7,y,1.41,2.16,wood,.13,.08)
      }
     }
    }else if(w>3){
     const bays=Math.floor(w/2.75)
     for(let k=0;k<bays;k++)for(let f=0;f<(west?2:3);f++){
      const t=(k+.5)*w/bays
      if(door==null||Math.abs(t-door)>1.65)pane(t,1.7+f*(west?3.1:2.96),1.4,1.47,2)
     }
    }
    // Each horizontal course fills only the spans outside the openings.
    const levels=[...new Set([low,H,...cuts.flatMap(c=>c.slice(2))])].sort((u,v)=>u-v)
    cuts.sort((u,v)=>u[0]-v[0])
    for(let k=1;k<levels.length;k++){
     const lo=levels[k-1],hi=levels[k],y=(lo+hi)/2
     let start=0
     for(const [l,r,bottom,top] of cuts){
      if(y<=bottom||y>=top)continue
      panel((start+l)/2,y,l-start,hi-lo,wall)
      start=Math.max(start,r)
     }
     panel((start+w)/2,y,w-start,hi-lo,wall)
    }
   }
   // Thin slabs follow the stepped envelope. Keep the entry recess outdoors.
   const plan=west?[[0,W,-5.4,0],[-.85,W+.8,-D,-5.4]]:
    [[0,6.2,-D+1.25,0],[6.2,12.2,-D+1.25,-1.45],
     [12.2,14,-D+1.25,-.88],[14,W,-D,-.88]]
   for(const y of (west?[0,3.12,H]:[0,2.94,5.93,H]))
    for(const [l,r,back,front] of plan)
     B((l+r)/2,y-.075,(back+front)/2,r-l,.15,front-back,'#b9aa91')
   if(west){
    const m=W/2
    function gable(l,r,f,t,rise){
     for(const z of (f===0?[t]:[f,t]))tri(P(l,H,z),P(r,H,z),P(m,H+rise,z),wall)
     for(const e of [l-.32,r+.32]){
      const A=P(e,H-.14,f+.39),C=P(m,H+rise,t-.34)
      face(A,P(m,H+rise,f+.39),C,P(e,H-.14,t-.34),slate)
      face(A,P(e,H-.33,f+.39),P(m,H+rise-.19,f+.39),P(m,H+rise,f+.39),trim)
     }
    }
    gable(0,W,0,-5.4,2.62)
    gable(-.85,W+.8,-5.4,-D,2.96)
    const left=m-.575,right=m+.575,sill=7.045,head=8.095
    const shoulder=H+2.62*left/m
    for(const x of [left,right]){
     tri(P(x<m?0:W,H,0),P(x,H,0),P(x,shoulder,0),wall)
     B(x,7.57,.035,.07,1.16,.16,trim)
    }
    tri(P(left,shoulder,0),P(right,shoulder,0),P(m,H+2.62,0),wall)
    B(m,(H+sill)/2,0,1.15,sill-H,.18,wall)
    B(m,(head+shoulder)/2,0,1.15,shoulder-head,.18,wall)
    glassSheet(P(left,sill,-.025),P(right,sill,-.025),head-sill)
    for(const y of [sill,head])B(m,y,.035,1.15,.07,.16,trim)
    B(m,7.57,.01,.05,1.05,.08,trim)
    for(let k=0;k<17;k++){
     const z=.56-k*.29,y=.18*(k+1),x=W+1.91
     B(x,y-.08,z,1.06,.16,.3,wood)
     B(x+.49,y+.47,z,.054,.94,.054,iron)
     B(x+.49,y+.95,z,.089,.095,.34,wood)
    }
    B(W+1.25,3.02,-4.82,2.5,.17,1.23,wood)
    B(W+1.22,5.61,-4.65,2.57,.15,1.89,slate)
    for(const z of [-5.26,-4.21])B(W+2.36,2.8,z,.1,5.6,.1,wood)
   }else{
    for(const y of [2.94,5.93]){
     B(9.2,y,-.56,6.19,.2,1.99,trim)
     B(9.2,y+.61,.39,6.2,1.13,.15,trim)
     for(let k=0;k<37;k++)B(6.23+.165*k,y+.61,.478,.026,1.08,.032,'#e3dac9')
     for(const t of [6.18,12.2])B(t,y+1.5,.24,.16,3,.18,trim)
     B(16.76,y+.61,-.73,9.1,1.12,.16,trim)
    }
    for(const [x,z,w,d] of [[6.1,-4.84,12.8,11.19],[16.94,-6,9.44,11.37]]){
     B(x,H,z,w,.21,d,'#a19485')
     B(x,H-.08,z+d/2,w,.19,.14,iron)
     B(x,H+.12,z-d/2,w,.28,.12,trim)
    }
    B(9.09,H+.66,-5.31,1.52,1.32,4.43,wall)
    B(9.09,H+1.36,-5.31,1.72,.14,4.65,trim)
    B(5.26,H+.39,-3.44,2.61,.78,2.1,'#8c8074')
    for(const x of [2,7,15,19])B(x,H+.29,-7.9,.2,.4,.2,iron)
   }
   // Low, irregular leaf sprays over the planted edge of the raised yards.
   function hedge(l,r,z){
    for(let x=l;x<r;x+=.48){
     const y=grade(x,z),h=1.02+.11*Math.sin(x*5)
     B(x,y+.12,z,.49,.39,1.08,'#78634a')
     for(let k=0;k<16;k++){
      const a=k*2.4+x,u=Math.sin(a),v=Math.cos(a),t=h-.66*(k%5)/5
      const tip=P(x+.44*u,y+t+.18,z+.68*v)
      const base=P(x,y+t-.39,z)
      for(const j of [-1,1])tri(base,P(x+.26*u+j*.32*v,y+t,z+.43*v-j*.32*u),tip,
       ['#607431','#8c9c40','#495e30','#748934'][k%4])
     }
    }
   }
   if(west){
    hedge(-.65,.96,4.23);hedge(2.98,9.1,4.23)
    for(let k=0;k<12;k++){
     const z=4.86-k*.4
     B(1.91,grade(1.91,z)-.048,z,1.61,.14,.41,'#a49983')
    }
   }else{
    hedge(.32,10.48,3.53)
    for(let k=0;k<21;k++){
     const x=.25+k*.5,y=grade(x,4.25)
     B(x,y+.33,4.25,.51,.91,.27,wall)
     for(let j=0;j<4;j++)B(x+j*.12-.18,y+1.48,4.25,.073,1.48,.079,'#806a52')
     B(x,y+2.19,4.25,.51,.07,.12,iron)
    }
    for(let k=0;k<13;k++){
     const z=4.8-k*.48
     B(11.34,grade(11.34,z)-.05,z,1.44,.15,.49,'#b4aa99')
    }
   }
  }
  replaceDefault(cell,h,{id:'cedar-'+id,height:H,draw,blockedAt})
 }
}
