// EFTO-4257. © OpenStreetMap contributors, ODbL, durantBuildings.js.
// Google Maps satellite 37.86756,-122.25684 and March 2025 Bowditch panoramas.
// Rear fenestration, cottage entry, heights and garden depths inferred.
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'

// NE, SE, SW, NW. Local u runs south, v runs inland.
const sites=[
 [431330577,[6460,22242,5610,22414,5449,21135,6299,20963],3.15,1.7],
 [431330591,[7705,21963,6561,22203,6381,20822,7525,20582],6.7,2.1],
 [431330567,[5268,22513,3211,22942,3033,21571,5090,21142],7.88,3.62]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,coords,H,rise] of sites){
  const points=[0,2,4,6].map(k=>frame.position(37.867+coords[k]/1e7,-122.259+coords[k+1]/1e7))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue
   const ring=points.map(([a,b])=>h.rim[0].find(([x,z])=>Math.hypot(x-a,z-b)<.78))
   if(!ring.includes(undefined)&&new Set(ring).size===4)matches.push({cell,h,ring})
  }
  if(matches.length!==1)continue
  const [{cell,h,ring}]=matches
  if(preserved(h)||h.authored||h.draw||h.model||h.campusArt||h.plan||h.reconstruction||
    h.claimed||h.reserved||h.hidden||h.owner||h.part||h.edited||h.profile||h.mappedEntry||
    h.anchor||h.fittings?.length||h.lift||h.styleInfo?.spec||h.tiered||h.planOnly||
    h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
    h.entryId||h.doors?.length||h.entry||h.arrivalDoor||h.levels>3||
    (h.detailTier!=null&&h.detailTier!==4)||(h.coverageTier!=null&&h.coverageTier!==4))continue
  const [A,B,,D]=ring,W=Math.hypot(B[0]-A[0],B[1]-A[1]),L=Math.hypot(D[0]-A[0],D[1]-A[1])
  const c=(B[0]-A[0])/W,s=(B[1]-A[1])/W,yaw=-Math.atan2(s,c)
  const mansion=way===431330567,cottage=way===431330577
  const door=W*(mansion?.56:cottage?.66:.43),half=mansion?.94:.8,back=mansion?1.35:.78
  const wall=mansion?'#513b35':cottage?'#95694b':'#e2c9b4'
  const trim=mansion?'#f3ebd7':cottage?'#523d32':'#744f42',glass='#425564'
  const roof=mansion?'#414552':cottage?'#665e56':'#79736d',stone='#978c7c'
  const id='southside/bowditch-south/'+way,height=H+rise
  function blockedAt(x,z){
   const u=(x-A[0])*c+(z-A[1])*s,v=(z-A[1])*c-(x-A[0])*s
   if(mansion&&Math.abs(u-W*.88)<1.58&&v>=-1.35&&v<.1)return true
   if(u<-.13||u>W+.13||v<-.13||v>L+.13)return false
   const dx=Math.abs(u-door)
   return u<.18||u>W-.18||v>L-.18||(v<.18&&dx>half)||
    (v<back+.1&&dx>half&&dx<half+.18)
  }
  function draw(b,{box,tri,quad}){
   const p=(u,v,y)=>[A[0]+c*u-s*v,b.base+y,A[1]+s*u+c*v]
   const block=(u,v,y,w,d,h,col)=>box(...p(u,v,y),w,h,d,yaw,col)
   function face(col,a,b,d,e){
    if(e){quad(a,b,d,e,col);quad(e,d,b,a,col)}
    else{tri(a,b,d,col);tri(d,b,a,col)}
   }
   // The front wall turns in to two jambs. Leave the whole route level.
   for(const [a,z] of [[0,door-half],[door+half,W]]){
    block((a+z)/2,.09,(H-.38)/2,z-a,.18,H+.38,wall)
    block((a+z)/2,.07,.22,z-a,.25,.55,stone)
    if(mansion)for(let y=.68;y<H;y+=.29)block((a+z)/2,-.006,y,z-a,.025,.023,'#44332e')
   }
   block(door,.09,(H+2.48)/2,2*half,.18,H-2.48,wall)
   for(const k of [-1,1]){
    block(door+k*(half+.07),back/2,1.25,.14,back,2.5,trim)
    block(door+k*(half+.08),back,1.21,.17,.15,2.42,'#623c28')
   }
   block(door,back,2.54,2*half+.24,.14,.22,trim)
   block(door,back/2,2.68,2*half+.25,back,.12,trim)
   block(W/2,L-.09,(H-.38)/2,W,.18,H+.38,wall)
   for(const u of [.09,W-.09])block(u,L/2,(H-.38)/2,.18,L,H+.38,wall)
   function sash(u,v,y,w,h,side=0){
    const piece=(x,d,z,a,t,r,col)=>side?
     block(u+side*d,v+x,y+z,t,a,r,col):block(u+x,v+d,y+z,a,t,r,col)
    piece(0,0,0,w+.18,.15,h+.19,trim)
    const out=side||v>=L/2?1:-1
    piece(0,out*.085,0,w,.05,h,glass)
    piece(0,out*.12,h*.24,w,.05,.06,trim)
    piece(0,out*.12,0,.05,.05,h,trim)
    piece(0,out*.1,-h/2-.09,w+.33,.24,.11,trim)
    for(const k of [-1,1])piece(k*w*.25,out*.12,h*.37,.035,.045,h*.26,trim)
   }
   for(const y of cottage?[1.67]:mansion?[2.2,5.79]:[1.73,5.13]){
    for(const f of mansion?[.09,.24,.31,.45,.52,.68,.88]:cottage?[.24,.4,.86]:[.16,.42,.79]){
     const u=W*f
     if(y<3&&Math.abs(u-door)<1.95)continue
     const bay=mansion&&f===.88
     if(bay)block(u,-.61,y-.24,3.12,1.32,3.62,wall)
     sash(u,bay?-1.29:-.03,y,bay?2.38:mansion?1.27:1.18,mansion?1.87:1.48)
    }
    for(let k=1;k<=4;k++)sash(W*k/5,L+.02,y,1.24,1.38)
    for(const side of [-1,1])for(const d of [.23,.54,.8])sash(side<0?0:W,d*L,y,1.23,1.42,side)
   }
   const ext=mansion?.8:.42,hip=mansion?4.2:cottage?2.2:0
   const a=p(-ext,-ext,H),d=p(W+ext,-ext,H),e=p(W+ext,L+ext,H),f=p(-ext,L+ext,H)
   const l=p(hip,L/2,height),r=p(W-hip,L/2,height)
   face(roof,a,d,r,l);face(roof,f,l,r,e)
   if(hip){face(roof,a,l,f);face(roof,d,e,r)}
   if(!hip)for(const u of [0,W])face(wall,p(u,0,H),p(u,L,H),p(u,L/2,height))
   for(const v of [-ext,L+ext])block(W/2,v,H-.12,W+2*ext,.15,.24,trim)
   block(W/2,L/2,H-.13,W,L,.18,wall)
   if(!cottage)block(W*.22,L*.57,height-.78,.82,.84,2.36,'#885542')
   if(mansion){
    block(.88*W,-.72,7.47,3.5,1.56,.23,trim)
    block(.88*W,-.66,3.91,3.35,1.47,.12,trim)
    block(.88*W,-.64,.4,3.18,1.42,.83,stone)
    // Projecting upper oriel and paired white window hoods.
    block(W*.68,-.36,5.85,1.86,.76,1.46,trim)
    sash(W*.68,-.76,5.86,1.52,1.16)
    for(const x of [.275,.485])block(W*x,-.14,6.86,3.48,.31,.16,trim)
    for(const x of [.09,.34,.81])block(W*x,-.1,.38,1.28,.14,.48,'#433939')
    for(const u of [.27*W,.69*W]){
     block(u,1.86,H+.86,5,2.34,1.69,wall)
     block(u,1.8,H+1.77,5.45,2.84,.2,roof)
     for(const k of [-1,1])sash(u+k*1.17,.65,H+1.01,1.76,.72)
    }
   }
   const span=mansion?7.65:cottage?3:4.56,reach=mansion?3.12:cottage?1.22:2.03,top=mansion?4.12:2.89
   block(door,-reach/2,top,span,reach,.28,trim)
   if(!mansion){
    const apex=p(door,0,top+1.08)
    const corners=[p(door-span/2,0,top),p(door-span/2,-reach,top),p(door+span/2,-reach,top),p(door+span/2,0,top)]
    for(let k=0;k<3;k++)face('#714f49',corners[k],corners[k+1],apex)
   }
   for(const k of [-1,1]){
    const u=door+k*(span/2-.25)
    block(u,-reach+.24,top/2,.21,.21,top,trim)
    if(mansion){
     block(u,-reach+.24,.65,.61,.63,1.3,stone)
     block(u-k*.42,-reach+.24,top/2,.2,.2,top,trim)
     for(let n=0;n<13;n++)block(u-k*(.3+n*.18),-reach+.24,.78,.063,.08,.87,trim)
     block(u-k*1.37,-reach+.24,1.2,2.47,.14,.13,trim)
    }
   }
   // Open approaches between paired rails and sidelights.
   for(const k of [-1,1]){
    const u=door+k*(half+.31)
    block(u,-.11,1.32,.49,.17,2.6,trim)
    block(u,-.21,1.43,.32,.08,1.78,glass)
    for(const h of [.91,1.48,2.06])block(u,-.265,h,.36,.055,.045,trim)
    if(mansion){
     block(door+k*(span/2-.46),-reach+.23,3.76,.95,.54,.25,trim)
     block(door+k*(span/2-.46),-reach+.23,1.29,.95,.63,.16,trim)
     block(door+k*2.16,-reach+.21,.21,2.45,.26,.4,stone)
    }else if(!cottage){
     block(door+k*1.54,-reach+.17,.52,1.03,.13,.94,wall)
     block(door+k*1.54,-reach+.17,1.01,1.09,.18,.09,trim)
    }
   }
   if(mansion){
    block(door,-reach,top-.12,span+.19,.42,.33,trim)
    block(door,-reach,top+.13,span+.32,.56,.09,'#fff8e6')
   }else if(!cottage){
    // Side chimney and rainwater pipe visible from south Bowditch.
    block(W+.15,L*.5,4.53,.56,.94,9.14,'#975b42')
    block(W+.15,L*.5,9.12,.68,1.06,.18,'#764936')
    block(W+.04,.24,3.3,.12,.13,6.61,'#846d61')
    for(const u of [1.4,W-1.4])block(u,-.1,.97,2.42,.31,.11,trim)
   }else{
    block(W/2,-.42,H-.22,W+.68,.21,.1,'#c2ae8f')
    for(let y=.45;y<2.85;y+=.22)for(const [a,z] of [[0,door-half],[door+half,W]])
     block((a+z)/2,-.022,y,z-a,.032,.022,'#735748')
   }
   // Low planted borders outside the clear approach.
   for(let u=.45;u<W;u+=.66){
    if(Math.abs(u-door)<span/2+.25)continue
    const y=(mansion?.49:cottage?.72:.84)+.12*Math.sin(u*4)
    block(u,mansion?-1.88:-1.44,y/2,.69,.93,y,'#415130')
    block(u,mansion?-1.89:-1.45,y,.53,.74,y*.74,u%2<1?'#647343':'#516439')
   }
  }
  const shell=replaceDefault(cell,h,{id,height,draw,blockedAt})
  Object.assign(shell,{levels:cottage?1:2,pitched:true,shape:way===431330591?'gabled':'hipped',roofHeight:rise})
 }
}
