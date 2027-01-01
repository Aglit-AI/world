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
  function draw(b,{box,ground,quad,tri}){
    const Y=b.base??ground(X,Z)
    const p=(x,y,z)=>[X+c*x+s*z,Y+y,Z+c*z-s*x]
    const B=(x,y,z,w,t,d,col)=>box(...p(x,y,z),w,t,d,A,col)
    const grade=(x,z)=>{const [a,,f]=p(x,0,z);return ground(a,f)-Y}
    const ivory='#eee8da',wall='#b4bdc2',roof='#625f61',ink='#383336'
    function panel(x,z,w,d){
      const low=Math.min(-.45,grade(x,z)-.2)
      B(x,(3.5+low)/2,z,w,3.5-low,d,wall)
    }
    for(const x of [.09,W-.09])panel(x,(D+1.85)/2,.18,D-1.85)
    panel(W/2,D-.09,W,.18)
    panel(2.445,1.94,4.89,.18)
    panel(6.305,1.94,.59,.18)
    B(5.45,3.13,1.94,1.12,.74,.18,wall)
    B(5.45,1.59,2.59,1.14,2.34,.09,'#69473b')
    for(const x of [4.89,6.01])B(x,1.6,2.22,.085,2.4,.74,ivory)
    panel(9.18,.09,5.16,.18)
    for(const x of [6.69,W-.09])panel(x,.96,.18,1.92)
    B(W/2,.21,D/2,W,.44,D,'#918479')
    for(let k=0;k<3;k++){
      const z=-.94+k*.35,lo=grade(5.45,z)-.08,hi=.43-(.43-grade(5.45,-1.1))*(2-k)/3
      B(5.45,(hi+lo)/2,z,1.75,hi-lo,.36,'#a08370')
    }
    for(const x of [.16,1.02,4.45,6.46])B(x,1.87,.13,.14,2.94,.14,ivory)
    for(const y of [.57,1.32])B(2.31,y,.13,4.38,.085,.1,ivory)
    for(let k=0;k<22;k++)B(.24+k*.196,.94,.13,.042,.73,.045,ivory)
    function windowGrid(x,z,w,side=false){
      const bar=(u,y,v,l,t,d,col)=>side?B(x+v,y,z+u,d,t,l,col):B(x+u,y,z+v,l,t,d,col)
      bar(0,1.91,0,w,1.49,.08,'#546574')
      for(let k=-2;k<=2;k++)bar(k*w/4,1.91,0,.05,1.54,.115,ink)
      for(let k=-1;k<=1;k++)bar(0,1.91+k*.73,0,w,.05,.12,ink)
      bar(0,1.11,0,w+.18,.1,.19,ivory)
    }
    windowGrid(2.76,1.82,2.65)
    windowGrid(9.28,-.03,2.46)
    for(const x of [0,W])for(const z of [6,10,15,19,22.5])windowGrid(x,z,1.5,true)
    for(const x of [2.4,8.7])windowGrid(x,D,2.1)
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
        B(u,grade(u,z)+t/2,z,.49,t,.87,k%3?'#495834':'#556338')
        B(u,grade(u,z)+t,z,.4,.19,.67,'#647345')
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
  function draw(b,{box,quad,ground}){
    const Y=b.base??ground(X,Z),wall='#53575e',trim='#e6dfce',red='#703438'
    const p=(x,y,z)=>[X+x*c+z*s,Y+y,Z+z*c-x*s]
    const B=(x,y,z,w,t,d,col)=>box(...p(x,y,z),w,t,d,A,col)
    const grade=(x,z)=>{const [a,,f]=p(x,0,z);return ground(a,f)-Y}
    function panel(x,z,w,d,top=4.27){
      const low=Math.min(-.45,grade(x,z)-.22)
      B(x,(top+low)/2,z,w,top-low,d,wall)
    }
    panel(1.58,3.11,3.16,6.22,5.16)
    panel(6.22,1.24,3.32,.18)
    panel(7.78,8.32,.18,14.33)
    panel(2.29,10.85,.18,9.26)
    panel(5.035,15.39,5.67,.18)
    for(const x of [3.26,4.56])panel(x,1.48,.2,.76)
    B(3.91,2.27,1.88,1.1,2.3,.1,red)
    B(3.91,3.84,1.24,1.3,.86,.18,wall)
    B(5.035,.48,8.31,5.67,1.32,14.33,'#746a60')
    B(1.58,1.06,-.04,2.71,2.12,.09,'#393a3e')
    for(let k=0;k<6;k++)B(1.58,.16+k*.35,-.1,2.62,.31,.04,'#484749')
    for(const x of [.2,2.96])B(x,1.09,-.12,.1,2.18,.12,trim)
    B(1.58,2.2,-.12,2.87,.12,.14,trim)
    function lights(x,y,z,n,side=false){
      const bar=(u,v,w,t,d,col)=>side?B(x,y+v,z+u,d,t,w,col):B(x+u,y+v,z,w,t,d,col)
      bar(0,0,n*.82+.12,1.66,.13,trim)
      for(let k=0;k<n;k++){
        const u=(k-(n-1)/2)*.82
        bar(u,0,.77,1.53,.16,red)
        bar(u,0,.65,1.39,.19,'#45555b')
        bar(u,.32,.72,.045,.22,red)
      }
      bar(0,-.84,n*.82+.23,.08,.25,trim)
    }
    lights(1.58,3.58,-.06,2)
    lights(6.27,2.64,1.09,3)
    for(const z of [3.2,6.7,9.1,12.8])lights(7.88,2.64,z,1,true)
    lights(5.1,2.6,15.49,2)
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
      B(x,grade(x,z)+t/2,z,.43,t,.59,k%2?'#62703f':'#778042')
    }
  }
}
