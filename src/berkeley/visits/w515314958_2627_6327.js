// Durant Ave. OSM ways (ODbL), Esri World Imagery and Aug 2022 Street View.
// Heights, obscured bays, side/rear openings and planting species inferred.
import {replaceDefault,installed} from '../outline.js'
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,lat,lon,W,D] of [[515314958,37.8668797,-122.2651587,10.28,24.1],[672832560,37.8668977,-122.2650159,14.1,14.5]]){
  const east=way===672832560, yaw=east?.159:.171,c=Math.cos(yaw),s=Math.sin(yaw)
  const [X,Z]=frame.position(lat,lon)
  const local=([x,z])=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||!h.rim[0].length)continue
   const r=h.rim[0].map(local),xs=r.map(p=>p[0]),zs=r.map(p=>p[1])
   if(Math.max(Math.abs(Math.min(...xs)),Math.abs(Math.max(...xs)-W),Math.abs(Math.min(...zs)+(east?1.33:0)),Math.abs(Math.max(...zs)-D))<1.65)matches.push({cell,h,r})
  }
  if(matches.length!==1)continue
  const {cell,h,r}=matches[0]
  if(installed(h)||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||h.doors?.length||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId entry hidden lift tiered reconstruction plan owner claimed reserved arrivalDoor protected'.split(' ').some(k=>h[k]))continue
  const height=east?7.6:8.8,m=W/2
  function blockedAt(a,b){
   const [x,z]=local([a,b])
   if(Math.abs(x-m)<1.22&&(z<1.7||z>D-1.2))return false
   let inside=false
   for(let k=0,l=r.length-1;k<r.length;l=k++){
    const [u,v]=r[k],[p,q]=r[l]
    if((v>z)!==(q>z)&&x<u+(p-u)*(z-v)/(q-v))inside=!inside
   }
   return inside
  }
  const shell=replaceDefault(cell,h,{id:'durant/'+way,height,draw,blockedAt})
  shell.pitched=false
  function draw(b,{box,tri,quad,ground}){
   const Y=b.base??ground(X,Z),H=(b.eave??Y+height)-Y
   const P=(x,z,y)=>[X+x*c+z*s,Y+y,Z+z*c-x*s]
   const B=(x,z,y,w,d,t,k)=>box(...P(x,z,y),w,t,d,yaw,k)
   const wall=east?'#bdb69d':'#dedbd0',trim='#faf1de',roof='#494d52',tile='#a1543d',glass='#374854',wood='#633828'
   for(const x of [0,W])B(x,D/2,H/2-.3,.19,D,H+.6,wall)
   for(const z of [0,D]){
    for(const x of [(m-1.35)/2,W-(m-1.35)/2])B(x,z,H/2-.3,m-1.35,.2,H+.6,wall)
    B(m,z,(H+3.5)/2,2.7,.21,H-3.5,wall)
    const dir=z? -1:1
    for(const x of [m-1.32,m+1.32])B(x,z+dir*.86,1.7,.16,1.75,3.6,wall)
    B(m,z+dir*1.75,1.7,2.7,.15,3.6,wood)
    for(const x of [m-.43,m+.43])B(x,z+dir*1.65,2.38,.68,.07,1.49,glass)
    B(m,z+dir*.8,1,2.6,1.8,.15,wood)
   }
   B(m,D/2,H-.12,W+.36,D+.36,.24,roof)
   function win(x,z,y,w,side=false){
    const pane=(u,v,a,t,k)=>B(x+(side?0:u),z+(side?u:0),y+v,side?.34:a,side?a:.34,t,k)
    B(x,z,y,side?.29:w,side?w:.29,1.77,glass)
    for(const u of [-w/2,0,w/2])pane(u,0,.07,1.86,trim)
    for(const v of [-.9,.38,.9])pane(0,v,w+.18,.085,trim)
   }
   for(const y of [2.39,H-1.72]){
    for(const x of [0,W])for(let z=2;z<D-1;z+=3.5)win(x,z,y,1.27,true)
    for(const x of [1.7,W-1.7])win(x,D,y,1.7)
    if(y>4)for(const x of [m-1,m+1])win(x,0,y,1.25)
   }
   for(const x of [m-1.48,m+1.48])B(x,-1.82,.6,.23,3.64,1.42,wall)
   for(let k=0;k<7;k++)B(m,-3.32+k*.49,k*.078,2.76,.51,.17+k*.156,tile)
   B(m,-.75,3.81,3.65,2,.23,trim)
   if(east)for(const sign of [-1,1]){
    B(m+sign*1.49,-1.48,2.08,.39,.37,2.47,wall)
    for(let k=0;k<9;k++){
     const edge=t=>P(m+sign*1.32*Math.cos(t),-1.69,2.91+.81*Math.sin(t))
     const a=k*Math.PI/18,b=a+Math.PI/18
     quad(edge(a),edge(b),P(m+sign*1.32*Math.cos(b),-1.69,3.79),P(m+sign*1.32*Math.cos(a),-1.69,3.79),wall,true)
    }
   }
   for(const a of [1,-1]){
    const x=m+a*(east?4.75:3.03),w=east?4.38:3.63
    B(x,-.59,H/2,w,1.24,H,wall)
    for(const y of [2.39,H-1.72])for(const u of [-1,0,1])win(x+u*w*.285,-1.21,y,w*.26)
    for(const y of [1.36,3.66,H])B(x,-.6,y,w+.24,1.55,.16,trim)
    if(east){
     tri(P(x-w/2,-1.3,H),P(x+w/2,-1.3,H),P(x,-1.3,H+1.77),wall,true)
     for(const u of [-1,1])quad(P(x,-1.5,H+1.84),P(x+u*2.44,-1.5,H),P(x+u*2.44,3,H),P(x,3,H+1.84),roof,true)
    }else B(x,-.71,H+.16,w+.31,1.69,.21,tile)
   }
   if(east){
    const corners=[[-.38,-.4],[W+.38,-.4],[W+.38,D+.38],[-.38,D+.38]]
    for(let k=0;k<4;k++)tri(P(...corners[k],H),P(...corners[(k+1)%4],H),P(m,D/2,H+3),roof,true)
   }else{
    B(m,D/2,H,W,D,.09,'#cdc5bb')
    for(const x of [0,W])B(x,D/2,H+.22,.23,D,.48,trim)
    for(const z of [0,D])B(m,z,H+.22,W,.24,.48,trim)
    B(m,0,H+.52,W,.78,.22,tile)
    for(const z of [5,12,19])B(3,z,H+.23,1.1,1.5,.48,'#9d9992')
   }
   const grade=(x,z)=>ground(X+x*c+z*s,Z+z*c-x*s)-Y
   B(m,-4.22,grade(m,-4.22)+.035,2.76,2.2,.075,'#bbaa99')
   for(const x of [m*.52,W-m*.52]){
    B(x,-3,grade(x,-3)+.045,m-.2,3.4,.09,'#59613a')
    for(let k=0;k<15;k++){
     const u=x+(k%5-2)*m*.145,v=-2.15-Math.floor(k/5)*.72,t=.32+.23*Math.sin(k*7+x)
     B(u,v,grade(u,v)+t/2,.73,.76,t,['#526739','#758342','#3f572f'][k%3])
    }
   }
   const tx=east?W-1.6:W-1.28,tz=-3.7,base=grade(tx,tz)
   B(tx,tz,base+1.85,.26,.28,3.8,'#65513f')
   for(let k=0;k<94;k++){
    const a=k*2.4,r=2.31*Math.sqrt(k/94),x=tx+r*Math.cos(a),z=tz+r*Math.sin(a),y=base+5.25-r*.41+.86*Math.sin(k*7.1)
    if(k%11===0){
     const fork=P(tx+.45*Math.cos(a),tz+.45*Math.sin(a),base+3.4)
     tri(P(tx-.12,tz,base+2.26+k*.012),P(tx+.13,tz,base+2.28+k*.012),fork,wood,true)
     tri(fork,P(tx+.55*Math.cos(a),tz+.52*Math.sin(a),base+3.52),P(x,z,y),wood,true)
    }
    for(let u=0;u<3;u++)tri(P(x-.48,z,y+.18*u),P(x+.63,z+.52,y+.31),P(x+.56*Math.sin(a+u),z-.74,y+.39*Math.cos(a+u)),['#304d32','#597535','#41642f'][u],true)
   }
  }
 }
}
