// Coronado Street, El Cerrito. Overture ring, Google aerial and March 2025
// Street View looking NW from 308. Rear finishes, recess depths and pitch inferred.
// The two obscured detached structures retain their stock models.
import {installed,replaceDefault} from "../outline.js"

const ring=[[450,1967],[449,1963],[470,1954],[478,1972],[481,1971],[485,1980],[482,1981],[484,1985],[473,1990],[471,1986],[439,2000],[433,1987],[449,1980],[445,1969]]
export function apply(data,frame,key,i,j){
  if(i!==2626||j!==6325)return
  const anchors=ring.map(([x,y])=>frame.position(
    Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,
    (i+x/4096)*360/16384-180))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length===1&&anchors.every(([x,z])=>h.rim[0].some(([a,b])=>Math.hypot(a-x,b-z)<.72)))matches.push({cell,h})
  }
  if(matches.length!==1)return
  const [{cell,h}]=matches
  if(installed(h)||h.protected||h.authored||h.hidden||h.lift||h.tiered||h.part||h.planOnly||
     h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||
     h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.doors?.length||h.physicsDoors?.length||
     h.arrivalDoor||h.front?.entrance!=null||h.claimed||h.reserved||h.reconstruction||
     (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  // u runs right along the street facade, d runs back toward the greenway.
  const [X,Z]=anchors[8],dx=anchors[2][0]-anchors[3][0],dz=anchors[2][1]-anchors[3][1]
  const len=Math.hypot(dx,dz),c=dx/len,s=dz/len,yaw=-Math.atan2(s,c)
  const world=(u,d)=>[X+c*u+s*d,Z+s*u-c*d]
  // Rectangular wings share seams. South carport and recessed porch remain open.
  const wings=[[2.1,6.7,-7.1,0],[6.7,9,-4.25,0],[9,16,-5.6,5.3],
    [2.1,9,0,16.5],[9,14.35,5.3,8.1]]
  function blockedAt(x,z){
    const u=(x-X)*c+(z-Z)*s,d=(x-X)*s-(z-Z)*c
    return wings.some(([a,b,p,q])=>u>=a&&u<=b&&d>=p&&d<=q)
  }
  function draw(b,{box,tri,ground,glassSheet}){
    const base=b.base??ground(X,Z),trim="#eeeae0",blue="#556877"
    function put(u,d,y,w,t,l,color){
      const [x,z]=world(u,d)
      box(x,base+y,z,w,t,l,yaw,color)
    }
    for(const [a,b,p,q] of wings){
      put((a+b)/2,(p+q)/2,.03,b-a,.38,q-p,"#b4a28c")
      put((a+b)/2,(p+q)/2,2.72,b-a,.12,q-p,trim)
    }
    // Exterior returns only. The garage partition keeps the house private.
    for(const [u,p,q] of [[2.18,-7.1,16.5],[6.62,-7.1,0],[9.08,-5.6,-4.25],
      [15.92,-5.6,5.3],[14.27,5.3,8.1],[8.92,8.1,16.5]]){
      put(u,(p+q)/2,1.42,.16,2.8,q-p,blue)
    }
    for(const [a,b,d] of [[2.1,9,16.42],[9,14.35,8.02],[14.35,16,5.22],[2.1,6.7,.08]]){
      put((a+b)/2,d,1.42,b-a,2.8,.16,blue)
    }
    // Each pane occupies the same clear opening as its jambs and siding cuts.
    function facade(a,b,d,color,lights,siding=false){
      function strip(l,r,lo,hi){
        if(r<=l||hi<=lo)return
        put((l+r)/2,d+.09,(lo+hi)/2,r-l,hi-lo,.18,color)
        if(siding)for(let y=.32;y<2.8;y+=.19)
          if(y>lo+.012&&y<hi-.012)put((l+r)/2,d-.012,y,r-l,.022,.025,"#455967")
      }
      let left=a
      for(const [u,w,lo,hi] of lights){
        const l=u-w/2,r=u+w/2
        strip(left,l,0,2.8)
        strip(l,r,0,lo)
        strip(l,r,hi,2.8)
        left=r
        const sill=x=>{const [X,Z]=world(x,d+.105);return [X,base+lo,Z]}
        glassSheet(sill(l),sill(r),hi-lo)
        for(const x of [l-.035,r+.035])put(x,d+.035,(lo+hi)/2,.07,hi-lo,.21,trim)
        for(const y of [lo-.035,hi+.035])put(u,d+.02,y,w+.14,.07,.24,trim)
        if(siding)put(u,d+.065,1.75,w,.046,.062,trim)
      }
      strip(left,b,0,2.8)
    }
    facade(9,16,-5.6,blue,[[9.96,.78,.855,2.285],[13.75,1.85,.855,2.285]],true)
    facade(6.7,7.34,-4.25,trim,[])
    facade(8.38,9,-4.25,trim,[])
    facade(7.34,8.38,-4.25,"#393d42",[[7.86,.54,1.51,2.29]])
    put(7.86,-4.28,2.54,1.12,.37,.1,trim)
    facade(2.1,2.86,-7.1,"#98a3aa",[])
    facade(5.88,6.7,-7.1,"#98a3aa",[])
    facade(2.86,5.88,-7.1,"#dadcd8",[0,1,2,3].map(j=>[3.3+j*.71,.54,1.91,2.13]))
    for(let j=1;j<=4;j++)put(4.37,-7.11,j*.44,3,.018,.025,"#afb3b0")
    put(4.37,-7.12,2.53,3.04,.5,.08,"#98a3aa")
    function hip(a,b,p,q,y,rise){
      const point=(u,d,t)=>{const [x,z]=world(u,d);return [x,base+t,z]}
      const m=(a+b)/2,n=(p+q)/2,k=Math.min(b-a,q-p)*.46
      const corners=[[a,p],[b,p],[b,q],[a,q]].map(([u,d])=>point(u,d,y))
      const ridge=[[a+k,p+k],[b-k,p+k],[b-k,q-k],[a+k,q-k]].map(([u,d])=>point(u,d,y+rise))
      put(m,n,y-.09,b-a,.17,q-p,trim)
      for(let i=0;i<4;i++){
        const j=(i+1)%4,color=["#93554a","#864c43","#85473e","#985d50"][i]
        tri(corners[i],corners[j],ridge[j],color)
        tri(corners[i],ridge[j],ridge[i],color)
      }
      put(m,n,y+rise,b-a-2*k,.055,q-p-2*k,"#7a423c")
    }
    hip(1.83,16.38,-5.98,8.45,2.94,2.03)
    put(8.76,6.65,2.65,11.2,.24,2.9,blue)
    hip(1.82,9.28,5,16.84,2.93,1.04)
    hip(1.84,6.98,-7.45,-2.5,2.83,1.02)
    put(5,1.4,4.18,.68,1.64,.72,"#985840")
    put(5,1.4,5.04,.8,.12,.84,"#66504a")
    put(1.05,-2.81,2.53,2.25,.16,5.82,trim)
    for(const d of [-5.6,-.15])put(.07,d,1.24,.12,2.5,.12,trim)
    put(1.05,-.04,1.23,2.1,2.48,.1,"#544039")
    put(7.1,-5.54,1.48,.16,2.62,.16,trim)
    for(let j=0;j<3;j++)put(7.86,-5.11-j*.32,.15-j*.05,1.85,.3-j*.1,1.7-j*.32,"#b9afa0")
    // Grade-sampled strips stop short of the public walk.
    for(const [u,w,d,l,col] of [[4,5.95,-7.4,4.4,"#c6bdb0"],[1.5,2.8,-.15,7.18,"#b8afa4"],
      [7.86,1.15,-6.08,5.72,"#d8cbb9"],[12.13,7.28,-7.1,4.7,"#79914b"]]){
      for(let j=0;j<6;j++){
        const depth=d-(j+.5)*l/6
        put(u,depth,ground(...world(u,depth))-base-.035,w,.102,l/6,col)
      }
    }
    for(const [u,t] of [[6.45,1.1],[9.6,.65],[10.3,1],[11,.55],[12,.5],[13.6,.74],[14.2,1.28],[15,.7]]){
      const y=ground(...world(u,-6.37))-base
      put(u,-6.37,y+.04,.84,.09,1.16,"#614934")
      for(let j=0;j<3;j++)put(u+.09*Math.sin(u+j),-6.37,y+t*(.28+.25*j),.86-.14*j,t*.49,.82-.13*j,["#40532d","#536933","#6c813d"][j])
    }
  }
  replaceDefault(cell,h,{id:"cd18bc41bc8901e5d4b2b0f9",height:4.545,draw,blockedAt})
}
