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
    part.trees?.some(([a,b])=>Math.hypot(a-u,b-v)<3.4)))target.trees.push([u,v,'street'])
  }
  function draw(b,{box,tri,quad,ground}){
   const Y=b.base??ground(X,Z),P=(x,z,y)=>[X+x*c+z*s,Y+y,Z+z*c-x*s]
   const B=(x,z,y,width,depth,height,color)=>box(...P(x,z,y),width,height,depth,yaw,color)
   const wall=east?'#926040':'#eeeae2',trim=east?'#f6dcb8':'#faf8ef',roof=east?'#895f4e':'#505864'
   const glass='#354452',wood=east?'#613426':'#ac594a'
   function windowAt(x,z,y,width=1.17,side=false){
    const pane=(u,v,a,t,k,thick)=>B(x+(side?0:u),z+(side?u:0),y+v,side?thick:a,side?a:thick,t,k)
    pane(0,0,width,1.53,glass,.26)
    for(const u of [-width/2,width/2])pane(u,0,.09,1.65,trim,.32)
    for(const v of [-.8,.08,.8])pane(0,v,width+.18,.09,trim,.34)
   }
   function hip(l,r,n,f,y,rise,gable=false){
    const m=(l+r)/2,k=Math.min((r-l)/2,(f-n)*.45)
    const a=P(l,n,y),b=P(r,n,y),c=P(r,f,y),d=P(l,f,y)
    const p=P(m,n+k,y+rise),q=P(m,gable?f:f-k,y+rise)
    quad(a,d,q,p,roof,true);quad(b,c,q,p,roof,true)
    tri(a,b,p,roof,true);tri(c,d,q,gable?wall:roof,true)
    B(m,(n+f)/2,y-.075,r-l,f-n,.15,trim)
   }
   for(const [l,r,n,f,t] of wings){
    for(const x of [l,r])B(x,(n+f)/2,t/2-.25,.16,f-n,t+.5,wall)
    B((l+r)/2,n,t/2-.25,r-l,.16,t+.5,wall)
    if(f!==0)B((l+r)/2,f,t/2-.25,r-l,.16,t+.5,wall)
    for(let z=n+2;z<f-1;z+=3.36)for(const x of [l,r]){
     if(!east&&x===0&&z< -5.8)continue
     windowAt(x,z,t-1.67,1.1,true)
     if(t>6)windowAt(x,z,2,1.1,true)
    }
    if(f===0)hip(-.24,w+.24,n-.22,.24,H,east?2.52:2.25,!east)
    else if(east)B(3.33,-16.21,t,6.94,7.7,.24,roof)
    else hip(l-.22,r+.25,n-.2,f+.2,t,1)
   }
   const level=east?.69:2.62
   const spans=east?[[0,door-.72],[door+.72,w]]:[[0,.23],[1.67,garage-1.28],[garage+1.28,w]]
   for(const [l,r] of spans)B((l+r)/2,0,H/2-.25,r-l,.16,H+.5,wall)
   function recess(x,width,y,t,color){
    B(x,0,(H+y+t)/2,width,.16,H-y-t,wall)
    for(const u of [-1,1])B(x+u*width/2,-.55,(y+t)/2-.2,.1,1.12,y+t+.4,wall)
    B(x,-1.11,y+t/2,width,.12,t,color)
    B(x,-.55,y-.1,width,1.2,.2,trim)
    if(y>.1)B(x,0,y/2-.25,width,.16,y+.5,wall)
   }
   recess(door,1.44,level,2.24,wood)
   B(door,-1.03,level+1.42,.86,.06,1.36,glass)
   for(let v=1;v<2.2;v+=.37)B(door,-.98,level+v,.95,.05,.04,wood)
   if(east){
    for(const x of [1.32,3.57,6.38])windowAt(x,0,5.41)
    for(const x of [1.3,3.35])windowAt(x,0,2.13)
    for(let y=.22;y<H;y+=.21)for(const [l,r] of spans)B((l+r)/2,0,y,r-l,.19,.028,'#785038')
    B(4,-1.75,7.72,2.56,2.3,1.46,wall)
    for(const x of [3.47,4.53])B(x,-.56,7.85,.91,.14,.55,glass)
    hip(2.4,5.6,-3.1,-.29,8.4,.58)
    hip(4.05,7.88,-.52,2.1,3.41,.85)
    for(const x of [4.48,7.45])B(x,1.65,1.93,.21,.21,2.95,trim)
   }else{
    recess(garage,2.56,0,2.23,'#dedfda')
    for(const x of [2.65,4.58])windowAt(x,0,4.08)
    for(let k=0;k<6;k++)B(w/2,.26,6.68+k*.09,.44,.08,.053,'#72695e')
   }
   const steps=east?4:15,landing=east?1.93:.86
   B(door,landing/2,level/2-.2,east?3:1.65,landing,level+.4,wall)
   for(let k=0;k<steps;k++){
    const z=landing+.27*(k+.5),t=level*(1-k/steps)
    B(door,z,t/2-.2,1.56,.28,t+.4,'#bfb8ab')
    for(const u of [-.86,.86]){
     B(door+u,z,t/2+.15,.12,.28,t+.98,trim)
     B(door+u,z,t+.7,.14,.31,.07,wood)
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
