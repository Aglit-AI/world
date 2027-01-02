// Parker Street. OSM contributors (ODbL), Jan 2021 Street View and Google aerial.
// Inferred heights, rear/side openings, planting and obscured porch.
import {replaceDefault,installed} from '../outline.js'

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 // SW corner of the front wall. Positive z points toward Parker.
 for(const [way,lat,lon,w,d] of [[819915235,37.8624081,-122.2662265,7.94,19.92],
                                [819915732,37.8624003,-122.2663204,5.68,15.38]]){
  const east=way===819915235, yaw=east?.157:.151, c=Math.cos(yaw),s=Math.sin(yaw)
  const [X,Z]=frame.position(lat,lon)
  const local=([x,z])=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||!h.rim[0].length)continue
   const r=h.rim[0].map(local),xs=r.map(p=>p[0]),zs=r.map(p=>p[1])
   if(Math.max(Math.abs(Math.min(...xs)+(east?0:1.94)),Math.abs(Math.max(...xs)-w),
      Math.abs(Math.min(...zs)+d+(east?0:1.58)),Math.abs(Math.max(...zs)))<1.45)matches.push({cell,h})
  }
  if(matches.length!==1)continue
  const {cell,h}=matches[0]
  if(installed(h)||h.doors?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId entry hidden lift tiered reconstruction plan owner claimed reserved arrivalDoor protected'.split(' ').some(k=>h[k]))continue
  const H=east?6.95:5.92, door=east?5.88:.95, garage=3.57
  const wings=east?[[0,w,-12.5,0,H],[0,6.65,-d,-12.5,3.65]]:
    [[0,w,-d,0,H],[-1.94,0,-d,-5.8,H]]
  // The northern service projection is narrower than the west addition.
  if(!east)wings.push([-.86,1.48,-16.96,-d,H])
  function blockedAt(a,b){
   const [x,z]=local([a,b])
   if(z> -1.12&&(Math.abs(x-door)<.66||(!east&&Math.abs(x-garage)<1.24)))return false
   return wings.some(([l,r,n,f])=>x>=l&&x<=r&&z>=n&&z<=f)
  }
  replaceDefault(cell,h,{id:'parker/'+way,height:H,draw,blockedAt}).pitched=false
  // January panorama: one deciduous curb tree opposite each front garden.
  // Reuse the native street canopy, including its seasonal and terrain logic.
  if(typeof key==='function'){
   const x=east?3.78:5.36,z=7.18,u=X+x*c+z*s,v=Z+z*c-x*s
   const target=data.cells.get(key(u,v))
   if(target?.trees&&!Array.from(data.cells.values()).some(part=>
    part.trees?.some(([a,b])=>Math.hypot(a-u,b-v)<3.4)))target.trees.push([u,v,'mapped',{
     kind:'tree_round_a',evergreen:false,height:east?4.6:7.35
    }])
  }
  function draw(b,{box,tri,quad,ground,glassSheet}){
   const Y=b.base??ground(X,Z),P=(x,z,y)=>[X+x*c+z*s,Y+y,Z+z*c-x*s]
   const B=(x,z,y,width,depth,height,color)=>box(...P(x,z,y),width,height,depth,yaw,color)
   const wall=east?'#926040':'#eeeae2',trim=east?'#f6dcb8':'#faf8ef',roof=east?'#895f4e':'#505864'
   const wood=east?'#613426':'#ac594a'
   // Each cut is [left, right, sill, head]. Side elevations run along local z.
   function elevation(lo,hi,bottom,top,fixed,side,windows,doors=[],finish=wall,shingles=false){
    const point=(a,y)=>side?P(fixed,a,y):P(a,fixed,y)
    function strip(l,r,b,t,color,depth=.18){
     if(r-l<.0001||t-b<.0001)return
     const mid=(l+r)/2
     B(side?fixed:mid,side?mid:fixed,(b+t)/2,side?depth:r-l,side?r-l:depth,t-b,color)
    }
    const cuts=[...windows,...doors]
    const levels=[...new Set([bottom,top,...cuts.flatMap(a=>a.slice(2))])].sort((a,b)=>a-b)
    for(let i=1;i<levels.length;i++){
     const b=levels[i-1],t=levels[i]
     let left=lo
     function solid(right){
      strip(left,right,b,t,finish)
      if(shingles)for(let y=Math.ceil(b/.21)*.21;y+.024<t;y+=.21)
       strip(left,right,y,y+.024,'#785038',.196)
     }
     for(const [l,r] of cuts.filter(a=>a[2]<t&&a[3]>b).sort((a,b)=>a[0]-b[0])){
      solid(l)
      left=r
     }
     solid(hi)
    }
    for(const [l,r,b,t] of windows){
     glassSheet(point(l,b),point(r,b),t-b)
     const frame=finish===wood?wood:trim
     for(const a of [l,r])strip(a-.037,a+.037,b,t,frame,.218)
     for(const y of [b,t])strip(l-.05,r+.05,y-.043,y+.043,frame,y===b?.28:.22)
     if(t-b>1&&finish!==wood)strip(l,r,(b+t)/2+.06,(b+t)/2+.1,frame,.125)
    }
   }
   const opening=(x,y,w=1.17,h=1.6)=>[x-w/2,x+w/2,y-h/2,y+h/2]
   function hip(l,r,n,f,y,rise,gable=false){
    const m=(l+r)/2,k=Math.min((r-l)/2,(f-n)*.45)
    const a=P(l,n,y),b=P(r,n,y),c=P(r,f,y),d=P(l,f,y)
    const p=P(m,n+k,y+rise),q=P(m,gable?f:f-k,y+rise)
    quad(a,d,q,p,roof,true);quad(b,c,q,p,roof,true)
    tri(a,b,p,roof,true);if(east&&y===H){
     // Keep the hip out of the dormer. The opening follows both cheeks.
     const edge=x=>P(x,f,y),peak=x=>P(x,f-k*1.48/rise,y+1.48)
     quad(d,edge(2.72),peak(2.72),q,roof,true)
     quad(c,edge(5.28),peak(5.28),q,roof,true)
     tri(peak(2.72),peak(5.28),q,roof,true)
     quad(edge(2.72),edge(5.28),P(5.28,-.6,7.42),P(2.72,-.6,7.42),roof,true)
    }else tri(c,d,q,gable?wall:roof,true)
    B(m,(n+f)/2,y-.075,r-l,f-n,.15,trim)
   }
   const level=east?.69:2.62
   for(const [l,r,n,f,t] of wings){
    for(const x of [l,r]){
     const cuts=[]
     for(let z=n+2;z<f-1;z+=3.36){
      if(!east&&x===0&&z< -5.8)continue
      cuts.push(opening(z,t-1.67,1.1))
      if(t>6)cuts.push(opening(z,2,1.1))
     }
     elevation(n,f,-.5,t,x,true,cuts)
    }
    B((l+r)/2,n,t/2-.25,r-l,.18,t+.5,wall)
    if(f!==0)B((l+r)/2,f,t/2-.25,r-l,.18,t+.5,wall)
    for(const y of east?[level,3.68]:[0,level]){
     if(y>=t-.2)continue
     const front=f===0&&y===level?-1.18:f
     B((l+r)/2,(front+n)/2,y-.09,r-l,front-n,.18,'#ae9174')
    }
    if(f===0){
     for(const [a,b] of [[0,door-.72],[door+.72,w]])
      B((a+b)/2,-.59,level-.09,b-a,1.18,.18,'#ae9174')
    }
    if(f===0)hip(-.24,w+.24,n-.22,.24,H,east?2.52:2.25,!east)
    else if(east)B(3.33,-16.21,t,6.94,7.7,.24,roof)
    else hip(l-.22,r+.25,n-.2,f+.2,t,1)
   }
   const front=east?[...[1.32,3.57,6.38].map(x=>opening(x,5.41)),opening(1.3,2.13),opening(3.35,2.13)]:
    [opening(2.65,4.08),opening(4.58,4.08)]
   const entries=[[door-.72,door+.72,level,level+2.24]]
   if(!east)entries.push([garage-1.28,garage+1.28,0,2.23])
   elevation(0,w,-.5,H,0,false,front,entries,wall,east)
   for(const [l,r,b,t] of entries){
    const x=(l+r)/2
    for(const u of [l,r])B(u,-.55,(b+t)/2,.1,1.12,t-b,wall)
    B(x,-.55,b-.1,r-l,1.2,.2,trim)
    B(x,-.55,t+.06,r-l,1.2,.12,trim)
    if(b===0)B(x,-1.11,t/2,r-l,.12,t,'#dedfda')
    else{
     elevation(l,r,b,t,-1.11,false,[opening(x,b+1.42,.86,1.36)],[],wood)
     for(let v=1;v<2.1;v+=.37)B(x,-1.06,b+v,.86,.04,.035,wood)
    }
   }
   if(east){
    elevation(2.72,5.28,H,8.4,-.6,false,[opening(3.47,7.85,.91,.55),opening(4.53,7.85,.91,.55)])
    for(const x of [2.72,5.28])B(x,-1.75,7.675,.13,2.3,1.45,wall)
    B(4,-2.9,7.675,2.56,.13,1.45,wall)
    hip(2.4,5.6,-3.1,-.29,8.4,.58)
    hip(4.05,7.88,-.52,2.1,3.41,.85)
    for(const x of [4.48,7.45])B(x,1.65,1.93,.21,.21,2.95,trim)
   }else{
    for(let k=0;k<6;k++)B(w/2,.26,6.68+k*.09,.44,.08,.053,'#72695e')
   }
   const steps=east?4:15,landing=east?1.93:.86
   B(door,landing/2,level/2-.2,east?3:1.65,landing,level+.4,wall)
   for(let k=0;k<steps;k++){
    const z=landing+.27*(k+.5),t=level*(1-k/steps)
    B(door,z,t/2-.2,1.56,.28,t+.4,'#bfb8ab')
    for(const u of [-.86,.86]){
     B(door+u,z,t/2+.15,.12,.28,t+.98,trim)
     const a=door+u,z0=z-.135,z1=z+.135,y0=t+.83,y1=y0-level/steps
     const cap=east?wood:trim
     quad(P(a-.09,z0,y0),P(a+.09,z0,y0),P(a+.09,z1,y1),P(a-.09,z1,y1),cap,true)
     for(const edge of [a-.08,a+.08])
      quad(P(edge,z0,y0),P(edge,z1,y1),P(edge,z1,y1-.22),P(edge,z0,y0-.22),cap,true)
    }
   }
   function yard(x,z,y,a,d,t,k){
    const [u,,v]=P(x,z,0)
    box(u,ground(u,v)+y,v,a,t,d,yaw,k)
   }
   const path=east?door:garage
   for(let k=0;k<6;k++)yard(path,k+.5,.02,east?1.6:2.91,.98,.045,'#cbc3b4')
   if(east){
    yard(2.37,3,.035,4.72,5.9,.07,'#787843')
    for(let k=0;k<29;k++)yard(k*.17,5.87,.44,.032,.035,.88,trim)
    for(const y of [.18,.79])yard(2.38,5.87,y,4.8,.04,.04,trim)
   }
   for(const [x,z] of east?[[.6,2],[1.5,2.6],[3.6,2.4],[4,4],[1,4.8]]:[[-.6,4.8],[1.81,5.17],[-.7,2.95]]){
    for(let k=0;k<7;k++)yard(x+.28*Math.sin(k),z+.26*Math.cos(k),.44+k*.064,.57,.56,.71,['#576135','#7c813f','#96924b'][k%3])
   }
  }
 }
}
