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
  function draw(b,{box,quad,tri,ground,glassSheet}){
   const base=b.base??ground(X,Z)
   const P=(x,z,y)=>[X+x*c+z*s,base+y,Z+z*c-x*s]
   const B=(x,z,y,W,D,T,k)=>box(...P(x,z,y),W,T,D,yaw,k)
   const grade=(x,z)=>{const [a,,v]=P(x,z,0);return ground(a,v)-base}
   // Each row describes clear lights [centre, sill, width, height, finish].
   // Use identical intervals for wall cuts, reveals and glass on both axes.
   function wall(side,plane,lo,hi,bottom,top,lights=[],coat=siding,thick=.18){
    const point=(u,y)=>side?P(plane,u,y):P(u,plane,y)
    function strip(l,r,a,b,color=coat,depth=thick){
     if(r-l<.0001||b-a<.0001)return
     const u=(l+r)/2
     B(side?plane:u,side?u:plane,(a+b)/2,side?depth:r-l,side?r-l:depth,b-a,color)
    }
    let cursor=lo
    for(const [u,y,width,height,color] of lights){
     const l=u-width/2,r=u+width/2,t=y+height
     strip(cursor,l,bottom,top)
     strip(l,r,bottom,y)
     strip(l,r,t,top)
     cursor=r
     if(!color)continue // separate closed door leaf
     const edge=.064
     for(const j of [l,r])strip(j-edge/2,j+edge/2,y,t,color,thick+.055)
     for(const j of [y,t])strip(l,r,j-edge/2,j+edge/2,color,thick+.055)
     if(width>1)strip(u-.021,u+.021,y,t,color,.075)
     if(height>1)strip(l,r,y+height*.69-.023,y+height*.69+.023,color,.075)
     glassSheet(point(l,y),point(r,y),height)
    }
    strip(cursor,hi,bottom,top)
   }
   const left=modern?3.35:0,back=modern?d-5:d-1.45
   const slab=(a,b,l,r,y,k)=>B((a+b)/2,(l+r)/2,y,b-a,r-l,.16,k)
   const floor='#aa8c70',ceiling='#dfd6c6'
   const sideLights=y=>[0,1,2].map(n=>[1.4+n*(back-2.6)/2,y,1.06,1.53,modern?'#463735':trim])
   wall(false,.09,left,w,-1,H)
   if(modern){
    slab(left,w,0,back,-.08,floor)
    slab(left,w,0,d,3.02,ceiling)
    for(const x of [left+.09,w-.09]){
     wall(true,x,.18,back,-1,2.94,sideLights(1.12))
     wall(true,x,.18,d,3.1,H,sideLights(5.02))
    }
    wall(false,back,left,w,-1,2.94,[[4.16,0,1.1,2.22]])
    B(4.16,back,1.11,1.1,.08,2.22,'#623d32')
    // The open parking bays sit under the terrace and the tall eastern light.
    for(const x of [.575,w-.575])B(x,d-2.5,.9,1.15,5,3.8,siding)
    B(m,d-.35,1.27,.25,.25,2.85,'#71858c')
    B(m,d-2.5,2.79,w,5,.28,siding)
    slab(0,left,back,d,3.01,'#c19a83')
    for(const z of [back,d])B(left/2,z,3.56,left,.18,1.02,siding)
    B(.09,d-2.5,3.56,.18,5,1.02,siding)
    wall(false,d-.09,left,w,3.1,H,[[w-2.52,4.17,2.06,3.32,'#473d39']])
    B(w-2.52,d+.02,3.825,2.31,.1,.58,'#973f37')
    slab(left-.05,w+.05,0,d,H+.06,'#d1c6b8')
    for(let n=0;n<15;n++)B(w+.16,d+n*.31,.9,.11,.29,2.15,n%2?'#a66038':'#b86b3b')
   }else{
    const roof='#797d81',a=P(m,4,H+1.58),v=P(m,d-4,H+1.58)
    for(const x of [-.42,w+.42])quad(P(x,-.42,H),a,v,P(x,d+.42,H),roof,true)
    for(const [z,p] of [[-.42,a],[d+.42,v]])tri(P(-.42,z,H),P(w+.42,z,H),p,roof,true)
    B(m,d/2,H-.08,w+.8,d+.8,.22,trim)
    B(m,d/2,.09,w,d,2.2,'#b69a7d')
    slab(0,w,0,d,4.29,ceiling)
    const start=corner?m:0
    for(const x of [.09,w-.09]){
     wall(true,x,.18,corner&&x<m?d-.15:back,1.19,4.21,sideLights(1.76))
     wall(true,x,.18,d,4.37,H,sideLights(5.02))
    }
    const lower=[]
    if(corner){
     wall(false,d-.24,0,m,1.19,4.21,[[2.25,1.865,2.45,1.63,trim]])
     wall(true,m-.09,back,d-.15,1.19,4.21)
     wall(false,d-.85,m-1.05,m+1.05,H+.1,H+1.02,[[m,H+.53,1.38,.39,accent]])
     for(const x of [m-.96,m+.96])wall(true,x,d-2.42,d-.85,H+.1,H+1.02)
     wall(false,d-2.33,m-1.05,m+1.05,H+.1,H+1.02)
     B(m,d-1.6,H+1.09,2.56,2.14,.15,trim)
    }else lower.push([2.2,1.925,2.42,1.51,accent])
    for(const x of [door-.56,door+.56]){
     lower.push([x,1.19,1.05,2.31])
     wall(false,back,x-.525,x+.525,1.19,3.5,[[x,2.5,.55,.58,accent]],accent,.085)
    }
    wall(false,back,start,w,1.19,4.21,lower)
    const upper=[2.25,door].map(x=>[x,5.105,corner?1.55:1.82,1.73,corner?trim:accent])
    wall(false,d-.09,0,w,4.37,H,upper)
    for(const x of [start+.22,w-.22]){
     B(x,d-.18,2.72,.29,.29,3.15,trim)
     B(x,d-.18,1.69,.58,.58,1.07,siding)
    }
    for(let n=0;n<19;n++){
     const y=4.48+n*.154
     let startX=0
     for(const [x,sill,width,height] of upper){
      if(y<sill-.04||y>sill+height+.04)continue
      const stop=x-width/2-.04
      B((startX+stop)/2,d+.012,y,stop-startX,.035,.024,'#827e70')
      startX=x+width/2+.04
     }
     B((startX+w)/2,d+.012,y,w-startX,.035,.024,'#827e70')
    }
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
