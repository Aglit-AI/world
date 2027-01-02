// OSM way 819915586, Carleton St. January 2018 street view and aerial.
// Rear openings, elevations and planting depths inferred. See separate 2410 listing below.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  westHouse(data,frame)
  const [X,Z]=frame.position(37.8621422,-122.2596076)
  const A=.1424,c=Math.cos(A),s=Math.sin(A),W=11.76,D=25
  const local=([x,z])=>[(x-X)*c-(z-Z)*s,(z-Z)*c+(x-X)*s]
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1)continue
    const r=h.rim[0].map(local)
    if([[0,0],[W,0],[W,D],[0,D]].every(([u,v])=>r.some(([x,z])=>Math.hypot(x-u,z-v)<.85))
      &&r.every(([x,z])=>x>=-.85&&x<=W+.85&&z>=-.85&&z<=D+.85))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||h.doors?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered entry protected authored reconstruction campusArt claimed reserved'.split(' ').some(k=>h[k]))return
  function blockedAt(a,b){
    const [x,z]=local([a,b])
    if(x<0||x>W||z<0||z>D)return false
    if(x>=6.6||z>=2.6)return true
    return z>=1.85?Math.abs(x-5.45)>.56:x<.16||(z<.26&&x<4.48)
  }
  replaceDefault(cell,h,{id:'carleton/819915586',height:5.2,draw,blockedAt}).pitched=false
  function draw(b,{box,glassSheet,ground,quad,tri}){
    const Y=b.base??ground(X,Z)
    const p=(x,y,z)=>[X+c*x+s*z,Y+y,Z+c*z-s*x]
    const B=(x,y,z,w,t,d,col)=>box(...p(x,y,z),w,t,d,A,col)
    const grade=(x,z)=>{const [a,,f]=p(x,0,z);return ground(a,f)-Y}
    const ivory='#eee8da',wall='#b4bdc2',roof='#625f61',ink='#383336'
    const run=facade(B,p,grade,glassSheet,wall,ivory,ink)
    for(const x of [.09,W-.09])run(x,1.85,D,3.5,[6,10,15,19,22.5].map(z=>[z,1.5,1.18,2.64,3]),true)
    run(D-.09,0,W,3.5,[[2.4,2.1,1.18,2.64,4],[8.7,2.1,1.18,2.64,4]])
    run(1.94,0,4.89,3.5,[[2.76,2.65,1.18,2.64,4]])
    function panel(x,z,w,d){B(x,1.45,z,w,4.1,d,wall)}
    panel(6.305,1.94,.59,.18)
    B(5.45,3.13,1.94,1.12,.74,.18,wall)
    B(5.45,1.59,2.59,1.14,2.34,.09,'#69473b')
    for(const x of [4.89,6.01])B(x,1.6,2.22,.085,2.4,.74,ivory)
    run(.09,6.6,W,3.5,[[9.28,2.46,1.18,2.64,4]])
    for(const x of [6.69,W-.09])panel(x,.96,.18,1.92)
    B(W/2,.21,D/2,W,.44,D,'#918479')
    for(let k=0;k<3;k++){
      const z=-.94+k*.35,lo=grade(5.45,z)-.08,hi=.43-(.43-grade(5.45,-1.1))*(2-k)/3
      B(5.45,(hi+lo)/2,z,1.75,hi-lo,.36,'#a08370')
    }
    for(const x of [.16,1.02,4.45,6.46])B(x,1.87,.13,.14,2.94,.14,ivory)
    for(const y of [.57,1.32])B(2.31,y,.13,4.38,.085,.1,ivory)
    for(let k=0;k<22;k++)B(.24+k*.196,.94,.13,.042,.73,.045,ivory)
    B(W/2,3.47,D/2,W,.08,D,ivory)
    function gable(l,r,start,end,top,peak,col){
      const m=(l+r)/2
      for(const x of [l,r]){
        quad(p(x,top,start),p(x,top,end),p(m,peak,end),p(m,peak,start),col,true)
        B(x,top-.05,(start+end)/2,.12,.16,end-start,ivory)
      }
      for(const z of [start+.28,end-.28])tri(p(l,top,z),p(r,top,z),p(m,peak,z),wall,true)
    }
    gable(-.3,W+.3,-.28,12.6,3.5,5.17,roof)
    gable(-.3,W+.3,12.3,D+.28,3.5,5.03,'#706e70')
    gable(6.32,W+.28,-.64,4,3.49,4.43,'#777474')
    quad(p(-.3,3.24,-.44),p(6.64,3.24,-.44),p(6.64,3.91,2.2),p(-.3,3.91,2.2),roof,true)
    B(3.17,3.2,-.43,6.94,.13,.12,ivory)
    B(-.17,2.68,3.24,.61,5.43,1.16,'#944e3c')
    B(-.17,5.42,3.24,.69,.18,1.26,'#713e34')
    for(const [x,w] of [[2.26,4.3],[9.2,4.8],[5.45,1.76]]){
      const path=x===5.45
      const pad=(u,z)=>p(u,grade(u,z)+.035,z)
      const a=x-w/2,f=x+w/2
      quad(pad(a,-3.9),pad(f,-3.9),pad(f,0),pad(a,0),path?'#c2b6aa':'#686d42',true)
      if(path)continue
      for(let k=0;k<12;k++){
        const u=a+.21+k*(w-.42)/11,z=-2.4+.14*Math.sin(k*4),t=1.04+.09*Math.cos(k)
        shrub(p,quad,u,z,grade(u,z),t,.42,k)
      }
    }
  }
}

// 2410 Carleton, OSM 819915327. Redfin listing 574112 (2024).
// Garage elevation and porch arc from listing. Rear windows and heights inferred.
function westHouse(data,frame){
  const [X,Z]=frame.position(37.8621221,-122.259742)
  const A=.155,c=Math.cos(A),s=Math.sin(A)
  const local=([x,z])=>[(x-X)*c-(z-Z)*s,(z-Z)*c+(x-X)*s]
  const corners=[[0,0],[7.87,1.15],[7.87,15.48],[2.2,15.48],[0,6.22]]
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1)continue
    const r=h.rim[0].map(local)
    if(corners.every(([a,b])=>r.some(([x,z])=>Math.hypot(x-a,z-b)<.9))&&
       r.every(([x,z])=>x>-.9&&x<8.8&&z>-.9&&z<16.4))hits.push({cell,h})
  }
  if(hits.length!==1)return
  const [{cell,h}]=hits
  if(installed(h)||h.doors?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered entry protected authored reconstruction campusArt claimed reserved'.split(' ').some(k=>h[k]))return
  function blockedAt(a,b){
    const [x,z]=local([a,b])
    if(x<0||x>7.87||z<0||z>15.48||(x<2.2&&z>6.22))return false
    if(x<3.16)return true
    if(z<1.15)return x<3.32||x>4.5&&x<4.66
    return z>1.85||x<3.36||x>4.46
  }
  replaceDefault(cell,h,{id:'carleton/819915327',height:5.46,blockedAt,draw}).pitched=false
  // Listing shows a multi-stem tree on the west edge of the drive.
  // Keep the inferred fork and layered crown together in the yard mesh.
  function draw(b,{box,glassSheet,quad,ground}){
    const Y=b.base??ground(X,Z),wall='#53575e',trim='#e6dfce',red='#703438'
    const p=(x,y,z)=>[X+x*c+z*s,Y+y,Z+z*c-x*s]
    const base=ground(X-.72*c-1.4*s,Z+.72*s-1.4*c)-Y
    const tree=(u,h,v)=>p(u-.72,base+h,v-1.4)
    const limb=([x,y,z],[u,h,v],r,t)=>{
      const ring=(a,b,d,w,i)=>tree(a+w*Math.cos(i*2*Math.PI/5),b,d+w*Math.sin(i*2*Math.PI/5))
      for(let i=0;i<5;i++)quad(ring(x,y,z,r,i),ring(x,y,z,r,i+1),
        ring(u,h,v,t,i+1),ring(u,h,v,t,i),i<2?'#654937':'#49382e',true)
    }
    const fork=[.04,.57,0]
    limb([0,-.22,0],fork,.24,.15)
    for(let i=0;i<5;i++){
      const a=i*2.4,dx=Math.cos(a),dz=Math.sin(a)
      const elbow=[dx*.54,1.88+i*.13,dz*.46]
      limb(fork,elbow,.095,.063)
      for(const side of [-1,1]){
        const x=dx*1.1-side*dz*.55,z=dz*.94+side*dx*.49
        const y=2.25+.28*i+.18*side
        limb(elbow,[x,y+.68,z],.061,.026)
        shrub(tree,quad,x,z,y,1.95,1.03,i*3+side)
      }
      shrub(tree,quad,dx*.67,dz*.6,3.4+i*.18,2.04,1.22,i)
    }
    const B=(x,y,z,w,t,d,col)=>box(...p(x,y,z),w,t,d,A,col)
    const grade=(x,z)=>{const [a,,f]=p(x,0,z);return ground(a,f)-Y}
    function panel(x,z,w,d,top=4.27){
      const low=Math.min(-.45,grade(x,z)-.22)
      B(x,(top+low)/2,z,w,top-low,d,wall)
    }
    const run=facade(B,p,grade,glassSheet,wall,trim,red)
    run(.09,0,3.16,5.16,[[1.58,1.64,2.81,4.35,2]])
    run(1.24,4.56,7.87,4.27,[[6.27,2.46,1.87,3.41,3]])
    run(7.78,1.15,15.48,4.27,[3.2,6.7,9.1,12.8].map(z=>[z,.82,1.87,3.41,1]),true)
    run(15.39,2.2,7.87,4.27,[[5.1,1.64,1.83,3.37,2]])
    panel(.09,3.11,.18,6.22,5.16)
    panel(3.07,.58,.18,1.16,5.16)
    panel(1.1,6.13,2.2,.18,5.16)
    B(2.68,4.7,6.13,.96,.92,.18,wall)
    B(3.07,4.7,3.69,.18,.92,5.06,wall)
    B(3.07,.88,3.69,.18,2.86,5.06,wall)
    B(2.68,.88,6.13,.96,2.86,.18,wall)
    B(1.58,2.38,3.11,3.16,.15,6.22,trim)
    B(1.58,5.11,3.11,3.16,.1,6.22,trim)
    B(1.58,-.06,3.11,3.16,.12,6.22,'#807675')
    B(6.21,4.22,3.69,3.32,.1,5.06,trim)
    B(3.86,4.22,4.04,1.4,.1,4.36,trim)
    B(5.035,4.22,10.85,5.67,.1,9.26,trim)
    panel(2.29,10.85,.18,9.26)
    for(const x of [3.26,4.56])panel(x,1.48,.2,.76)
    B(3.91,2.27,1.88,1.1,2.3,.1,red)
    B(3.91,3.84,1.24,1.3,.86,.18,wall)
    B(5.035,1.05,10.85,5.67,.18,9.26,'#746a60')
    B(5.515,1.05,3.69,4.71,.18,5.06,'#746a60')
    B(1.58,1.06,-.04,2.71,2.12,.09,'#393a3e')
    for(let k=0;k<6;k++)B(1.58,.16+k*.35,-.1,2.62,.31,.04,'#484749')
    for(const x of [.2,2.96])B(x,1.09,-.12,.1,2.18,.12,trim)
    B(1.58,2.2,-.12,2.87,.12,.14,trim)
    function hip(l,r,a,f,y,rise){
      const m=(l+r)/2
      for(const x of [l,r]){
        quad(p(x,y,a),p(x,y,f),p(m,y+rise,f-.94),p(m,y+rise,a+.94),'#99644d',true)
        B(x,y,(a+f)/2,.12,.19,f-a,trim)
      }
      for(const [z,t] of [[a,a+.94],[f,f-.94]]){
        quad(p(l,y,z),p(r,y,z),p(m+.012,y+rise,t),p(m-.012,y+rise,t),'#ab7354',true)
        B(m,y,z,r-l,.19,.12,trim)
      }
    }
    hip(2.2,7.87,1.15,15.48,4.27,.48)
    hip(0,3.16,0,6.22,5.16,.3)
    for(const x of [3.24,4.58])panel(x,.04,.16,.2,3.3)
    for(const side of [false,true]){
      const v=(u,y)=>side?p(4.58,y,.59+u):p(3.91+u,y,.04)
      const radius=side?.55:.67
      for(let k=0;k<16;k++){
        const a=Math.PI*k/16,f=Math.PI*(k+1)/16
        const u=radius*Math.cos(a),w=radius*Math.cos(f)
        quad(v(u,2.77+.63*Math.sin(a)),v(w,2.77+.63*Math.sin(f)),v(w,3.7),v(u,3.7),wall,true)
      }
    }
    quad(p(3,3.71,-.16),p(4.8,3.71,-.16),p(4.8,4.28,1.29),p(3,4.28,1.29),'#a9573e',true)
    B(3.9,3.69,-.16,1.82,.11,.11,trim)
    B(3.91,.56,.92,1.5,1.12,1.84,wall)
    for(let k=0;k<7;k++){
      const z=-1.95+.3*k,low=grade(3.91,z)-.12,hi=low+(1.13-low)*(k+1)/7
      B(3.91,(low+hi)/2,z,1.18,hi-low,.31,'#914e41')
    }
    const pad=(x,z)=>p(x,grade(x,z)+.03,z)
    for(const [u,v,d] of [[.08,3.2,0],[3.22,4.6,-2.08],[7.9,8.8,15.48]])
      quad(pad(u,-3.55),pad(v,-3.55),pad(v,d),pad(u,d),'#b8ada0',true)
    for(let k=0;k<11;k++){
      const x=4.94+.25*k,z=-1.56+.33*Math.sin(k*2),t=.42+.17*Math.cos(k)
      shrub(p,quad,x,z,grade(x,z),t,.31,k)
    }
  }
}

// All dimensions share one jamb schedule, including the inside reveal.
function facade(B,p,grade,glassSheet,wall,trim,sash){
  return (fixed,start,end,top,windows,side=false)=>{
    const pos=(u,y)=>side?p(fixed,y,u):p(u,y,fixed)
    const piece=(u,y,w,h,d,col)=>side?B(fixed,y,u,d,h,w,col):B(u,y,fixed,w,h,d,col)
    const low=Math.min(-.55,...[start,end].map(u=>(side?grade(fixed,u):grade(u,fixed))-.25))
    const fill=(a,b,l,h)=>{if(b>a)piece((a+b)/2,(l+h)/2,b-a,h-l,.18,wall)}
    let cursor=start
    for(const [u,w,sill,head,n] of windows){
      const a=u-w/2,b=u+w/2,h=head-sill,y=(sill+head)/2
      fill(cursor,a,low,top)
      fill(a,b,low,sill)
      fill(a,b,head,top)
      glassSheet(pos(a,sill),pos(b,sill),h)
      for(const j of [a,b])piece(j,y,.078,h+.1,.235,trim)
      piece(u,sill,w+.19,.085,.32,trim)
      piece(u,head,w+.12,.075,.23,trim)
      for(let k=0;k<=n;k++)piece(a+.058+(w-.116)*k/n,y,.045,h,.105,sash)
      for(const t of n===4?[.33,.66]:[.73])piece(u,sill+t*h,w,.033,.085,sash)
      cursor=b
    }
    fill(cursor,end,low,top)
  }
}

function shrub(p,quad,x,z,y,h,r,seed){
  const ring=(i,t)=>{
    const a=i*Math.PI/3+seed*.63
    const radius=r*[.74,1,.64,0][t]
    return p(x+radius*Math.cos(a),y+h*([0,.51,.9,1][t]+(t===3?0:.045*Math.sin(a*3+seed))),z+radius*Math.sin(a))
  }
  for(let i=0;i<6;i++)for(let t=0;t<3;t++)
    quad(ring(i,t),ring(i+1,t),ring(i+1,t+1),ring(i,t+1),
      ['#394729','#53653b','#788749'][t],true)
}
