// Delaware at Milvia. OSM contributors (ODbL), Google aerial and July 2024 Street View.
// Inferred heights, side/rear openings, grade, porch depths and vegetation.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,lat,lon,w,d,yaw,H,siding] of [
  [560055065,37.8747485,-122.270927,9.2,13,.069,7.65,'#93a5a0'],
  [560055089,37.8747948,-122.2707944,8.9,15.8,.153,7.35,'#afa99a'],
  [560055094,37.874814,-122.270482,8.4,13,.153,8.3,'#bd6654']
 ]){
  const [X,Z]=frame.position(lat,lon),c=Math.cos(yaw),s=Math.sin(yaw)
  const local=([x,z])=>[(x-X)*c-(z-Z)*s,(z-Z)*c+(x-X)*s]
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue
   const ring=h.rim[0].map(local),xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1])
   if(Math.max(Math.abs(Math.min(...xs)),Math.abs(Math.min(...zs)),
    Math.abs(Math.max(...xs)-w),Math.abs(Math.max(...zs)-d))<1.38)hits.push({cell,h})
  }
  if(hits.length!==1)continue
  const {cell,h}=hits[0]
  if(installed(h)||h.doors?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId entry hidden lift tiered reconstruction plan owner claimed reserved arrivalDoor protected campusArt'.split(' ').some(k=>h[k]))continue
  const modern=way===560055094,corner=way===560055065,m=w/2,door=corner?6.6:6.95
  const trim=corner?'#f3dbac':'#eeeadd',accent=corner?'#994e3e':'#62343a'
  function blockedAt(a,b){
   const [x,z]=local([a,b])
   if(x<0||x>w||z<0)return false
   if(modern)return z<=d&&(z<d-5?x>=3.35:x<1.15||x>w-1.15||Math.hypot(x-m,z-d+.35)<.15)
   if(z>d)return z<d+2.6&&Math.abs(Math.abs(x-door)-1.13)<.07
   return z<d-2.25||(z<d-1.45&&Math.abs(x-door)>1.03)||
    (corner&&x<m&&z<d-.25)||z>d-.35&&[corner?m:.22,w-.22].some(u=>Math.abs(x-u)<.16)
  }
  function draw(b,{box,quad,tri,ground}){
   const base=b.base??ground(X,Z)
   const P=(x,z,y)=>[X+x*c+z*s,base+y,Z+z*c-x*s]
   const B=(x,z,y,W,D,T,k)=>box(...P(x,z,y),W,T,D,yaw,k)
   const grade=(x,z)=>{const [a,,v]=P(x,z,0);return ground(a,v)-base}
   const pane=(x,z,y,W,T,k)=>{
    B(x,z,y,W+.19,.13,T+.2,k)
    B(x,z+.08,y,W,.065,T,'#435667')
    B(x,z+.13,y,.055,.04,T,k)
    B(x,z+.13,y+T*.19,W,.04,.055,k)
    B(x,z+.09,y-T/2-.09,W+.32,.24,.1,k)
   }
   const left=modern?3.35:0,back=modern?d-5:d-1.45
   B((left+w)/2,back/2,(H-1)/2,w-left,back,H+1,siding)
   for(let n=0;n<3;n++)for(const x of [left,w]){
    for(const y of [2.3,5.6]){
     B(x,1.4+n*(back-2.6)/2,y,.13,1.26,1.73,modern?'#463735':trim)
     B(x+(x===w?.08:-.08),1.4+n*(back-2.6)/2,y,.06,1.06,1.53,'#455665')
    }
   }
   if(modern){
    B(m,d-2.5,3.35,w,5,1.4,siding)
    for(const x of [.575,w-.575])B(x,d-2.5,.9,1.15,5,3.8,siding)
    B(m,d-.35,1.27,.25,.25,2.85,'#71858c')
    B(w-2.52,d-2.5,6.1,5.04,5,4.4,siding)
    pane(w-2.52,d,5.83,2.06,3.32,'#473d39')
    B(w-2.52,d+.07,4.15,2.31,.21,.68,'#973f37')
    B(w-2.52,d/2,H+.06,5.12,d,.13,'#d1c6b8')
    B(1.7,d-5,4.0,3.4,.19,.88,siding)
    B(4.16,back,1.1,1.1,.08,2.22,'#623d32')
    for(let n=0;n<15;n++)B(w+.16,d+n*.31,.9,.11,.29,2.15,n%2?'#a66038':'#b86b3b')
   }else{
    const roof='#797d81',a=P(m,4,H+1.58),v=P(m,d-4,H+1.58)
    for(const x of [-.42,w+.42])quad(P(x,-.42,H),a,v,P(x,d+.42,H),roof,true)
    for(const [z,p] of [[-.42,a],[d+.42,v]])tri(P(-.42,z,H),P(w+.42,z,H),p,roof,true)
    B(m,d/2,H-.08,w+.8,d+.8,.22,trim)
    B(m,d-.76,H-1.62,w,1.52,3.12,siding)
    B(m,d-.76,.12,w,1.52,2.14,'#b69a7d')
    const start=corner?m:0
    if(corner){
     B(m/2,d-.8,2.68,m,1.28,3.1,siding)
     pane(2.25,d-.15,2.68,2.45,1.63,trim)
     B(m,d-1.6,H+.58,2.1,1.65,.92,siding)
     pane(m,d-.76,H+.53,1.38,.42,accent)
     B(m,d-1.6,H+1.09,2.56,2.14,.15,trim)
    }else pane(2.2,back,2.68,2.42,1.51,accent)
    for(const x of [2.25,door])pane(x,d,5.97,corner?1.55:1.82,1.73,corner?trim:accent)
    for(const x of [start+.22,w-.22]){
     B(x,d-.18,2.72,.29,.29,3.15,trim)
     B(x,d-.18,1.69,.58,.58,1.07,siding)
    }
    for(const x of [door-.56,door+.56]){
     B(x,back+.07,2.34,1.05,.14,2.32,accent)
     pane(x,back+.17,2.79,.55,.58,accent)
    }
    for(let n=0;n<19;n++)B(m,d+.012,4.48+n*.154,w,.035,.024,'#827e70')
    B((start+w)/2,d+.08,4.33,w-start,.88,.23,trim)
    for(const [lo,hi,y] of [[start,w,4.47],[start,door-1.1,1.22],[door+1.1,w,1.22]]){
     if(hi<=lo)continue
     B((lo+hi)/2,d+.4,y+.9,hi-lo,.12,.1,trim)
     for(let x=lo;x<hi;x+=.18)B(x,d+.4,y+.45,.048,.055,.9,trim)
    }
    for(let n=0;n<8;n++){
     const z=d+.16+n*.32,y=grade(door,z),t=Math.max(.045,(1.2-y)*(8-n)/8)
     B(door,z,y+t/2-.1,2.24,.33,t+.2,'#b9af9f')
     for(const x of [door-1.13,door+1.13]){
      B(x,z,y+t+.42,.055,.055,.87,corner?accent:trim)
      B(x,z,y+t+.84,.083,.36,.085,corner?accent:trim)
     }
    }
   }
   for(let n=0;n<12;n++){
    const x=modern?[.64,3.46,7.94][n%3]:.5+(n%6)*.74,z=d+.6+Math.floor(n/(modern?3:6))*1.04
    const y=grade(x,z),r=modern?.26:.46+n%3*.12
    B(x,z,y-.03,r*1.95,r*1.9,.14,'#886d53')
    for(let k=0;k<3;k++)B(x+.12*Math.sin(n+k),z+.11*Math.cos(n-k),y+r*(.42+k*.34),r*(1.55-k*.3),r*1.25,r*.84,['#465833','#627543','#839450'][k])
   }
   const x=modern?w-.28:1.2,z=d+3.1,y=grade(x,z)
   // Fit every corner of the paving to the terrain, including the carport apron.
   const surface=(u,v)=>P(u,v,grade(u,v)+.036)
   const pave=(l,r,from,to,step,color)=>{
    for(let a=from;a<to;a+=step){
     const end=Math.min(to,a+step)-.012
     if(end>a)quad(surface(l,a),surface(r,a),surface(r,end),surface(l,end),color,true)
    }
   }
   if(modern){
    pave(1.12,3.19,d-4.9,d+4.55,1.2,'#cfc5ae')
    pave(3.75,6.13,d-4.9,d+4.55,1.2,'#d9d1bf')
    for(let i=0;i<4;i++)pave(6.16+i*.31,6.45+i*.31,d,d+4.55,.42,i%2?'#ab8672':'#bd9982')
   }else{
    pave(door-1.09,door+1.09,d+2.55,d+3.96,.71,'#c3bcae')
    for(let i=0;i<11;i++){
     const u=.25+i*.46,v=d+2.49
     B(u,v,grade(u,v)+.1,.44,.31,.29,i%2?'#796957':'#8d806c')
    }
   }
   B(x,z,y+1.53,.21,.21,3.23,'#70523c')
   for(let k=0;k<6;k++){
    const a=k*Math.PI/3,dx=Math.cos(a),dz=Math.sin(a)
    const limb=(r,h,t)=>P(x+r*dx-t*dz,z+r*dz+t*dx,y+h)
    const root=P(x+.42*dx,z+.42*dz,grade(x+.42*dx,z+.42*dz)+.02)
    tri(limb(.08,.02,-.12),root,limb(.08,.39,0),'#74563c',true)
    tri(limb(.08,.39,0),root,limb(.08,.02,.12),'#59412e',true)
    const fork=1.36+k*.18,reach=modern?.48:1.02
    quad(limb(0,fork,-.075),limb(0,fork,.075),limb(reach,fork+.86,.033),limb(reach,fork+.86,-.033),'#6b5039',true)
    quad(limb(0,fork-.1,0),limb(0,fork+.1,0),limb(reach,fork+.91,0),limb(reach,fork+.81,0),'#79583d',true)
   }
   for(let n=0;n<12;n++){
    const r=modern?.62:1.23
    B(x+r*.61*Math.cos(n*2.4),z+r*.57*Math.sin(n*2.4),y+2.4+n*.21,r*1.38,r*1.33,1.69,['#466235','#607d3e','#789451'][n%3])
   }
  }
  const shell=replaceDefault(cell,h,{id:'delaware/'+way,height:H,draw,blockedAt})
  shell.pitched=false
 }
}
