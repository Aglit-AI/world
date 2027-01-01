// OSM ways 669459341/2. Google Maps aerial and Mar 2025 Haste panorama.
// Rear windows, court circulation, grades and obscured porch inferred.
import {replaceDefault,installed} from '../outline.js'
const sites=[
 [669459341,[[4856,-19012],[5162,-16501],[2249,-15933],[1944,-18444]]],
 [669459342,[[5207,-16046],[5317,-15088],[4028,-14849],[3917,-15808]]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,pts] of sites){
  const ring=pts.map(([a,b])=>frame.position(37.865+a/1e7,-122.26+b/1e7))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(ring.every(([x,z])=>h.rim?.[0]?.some(([a,b])=>Math.hypot(x-a,z-b)<1.35)))matches.push({cell,h})
  }
  if(matches.length!==1)continue
  const {cell,h}=matches[0]
  if(installed(h)||h.rim.length!==1||h.doors?.length||h.hidden||h.lift||h.tiered||
   h.owner||h.claimed||h.reserved||h.protected||h.entry||h.entryId||h.arrivalDoor||
   h.plan||h.part||h.planOnly||h.model||h.draw||h.profile||h.edited||h.reviewedShell||
   h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.reconstruction||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4))continue
  const apt=way===669459341,height=apt?11.9:6.7,id='haste-'+way
  const [[X,Z],[A,B],,[C,D]]=ring,W=Math.hypot(A-X,B-Z),L=Math.hypot(C-X,D-Z)
  const c=(A-X)/W,s=(B-Z)/W,yaw=-Math.atan2(s,c),mid=W/2
  const door=apt?mid:W*.36, gap=apt?2.7:.84
  function blockedAt(x,z){
   const u=c*(x-X)+s*(z-Z),v=c*(z-Z)-s*(x-X)
   if(u<0||u>W||v<0||v>L)return false
   if(v<.22)return Math.abs(u-door)>gap
   if(v>L-.22)return Math.abs(u-mid)>.86
   if(u<.2||u>W-.2)return true
   if(!apt)return false
   return ((Math.abs(v-12)<.12||Math.abs(v-21)<.12)&&u>6&&u<W-6&&Math.abs(u-mid)>.9)||
    (v>12&&v<21&&(Math.abs(u-6)<.11||Math.abs(u-W+6)<.11))
  }
  function draw(b,{box,tri,ground}){
   const Y=b.base??ground(X,Z),H=(b.eave??Y+height)-Y
   const p=(u,v,y)=>[X+c*u-s*v,Y+y,Z+s*u+c*v]
   const slab=(u,v,y,w,d,t,col)=>box(...p(u,v,y+t/2),w,t,d,yaw,col)
   const wall=apt?'#e8e5de':'#c7af82',trim=apt?'#8591aa':'#504c43',iron='#30353b',white='#f6f2e7'
   function pane(x,z,y,w,t,side=false){
    const layer=(a,k,l,col)=>slab(x,z,a,side?.14:k,side?k:.14,l,col)
    layer(y,w,t,iron)
    slab(x,z,y+.08,side?.17:w-.15,side?w-.15:.17,t-.16,'#547180')
    slab(x,z,y+.04,side?.19:.05,side?.05:.19,t-.08,white)
    slab(x,z,y-.06,side?.24:w+.18,side?w+.18:.24,.09,trim)
   }
   function end(z,x,r,lo,hi){
    slab((lo+x-r)/2,z,0,x-r-lo,.18,2.26,trim)
    slab((hi+x+r)/2,z,0,hi-x-r,.18,2.26,trim)
    slab((lo+hi)/2,z,2.26,hi-lo,.18,H-2.26,wall)
    for(const a of [x-r,x+r])slab(a,z,0,.09,.32,2.3,iron)
   }
   end(L,mid,.86,0,W)
   for(const x of [0,W]){
    slab(x,L/2,0,.18,L,H,wall)
    for(let n=0;n<(apt?3:2);n++)for(let k=0;k<(apt?9:4);k++)
     pane(x+(x?.08:-.08),L*(k+.5)/(apt?9:4),(apt?3.1:1.22)+n*3,1.45,1.6,true)
   }
   for(let n=0;n<(apt?3:2);n++)for(let k=0;k<(apt?6:3);k++)
    pane(W*(k+.5)/(apt?6:3),L+.08,(apt?3.1:1.22)+n*3,1.8,1.55)
   if(apt){
    end(1.35,door,gap,0,W)
    for(const x of [1.75,W-1.75,mid]) {
     slab(x,.68,2.26,3.42,1.4,H-2.26,wall)
     for(let k=0;k<10;k++)pane(x,-.07,2.59+k*.89,.72,.83)
    }
    for(const x of [W*.25,W*.75])for(let n=0;n<3;n++){
     const y=2.5+n*3.04
     slab(x,.42,y,7.3,2.25,.15,trim)
     for(const dx of [-1.7,1.7])pane(x+dx,1.24,y+.2,2.59,2.1)
     slab(x,.54,y,.34,1.7,3.04,white)
     slab(x,-.68,y,4.6,.16,1.15,'#7283a3')
     slab(x,-.68,y+1.11,7.22,.08,.06,iron)
     for(const dir of [-1,1])for(let k=0;k<9;k++)slab(x+dir*(2.34+k*.155),-.68,y,.046,.06,1.12,iron)
    }
    for(const z of [12,21])end(z,mid,.9,6,W-6)
    for(const x of [6,W-6]){
     slab(x,16.5,0,.18,9,H,wall)
     slab(x<mid?3:W-3,16.5,H-.2,6,9,.22,'#bfbdb7')
     for(let k=0;k<3;k++)for(let n=0;n<3;n++)pane(x+(x<mid?.08:-.08),13.6+3*k,3+n*3,1.6,1.55,true)
    }
    slab(mid,5.85,H-.22,W+.4,12.3,.26,white)
    slab(mid,(L+21)/2,H-.22,W+.4,L-21,.26,white)
    slab(mid,6,H,9,11,2.55,wall)
    slab(mid,6,H+2.55,9.7,11.7,.2,trim)
    for(const x of [mid-2,mid+2])pane(x,.4,H+.55,2.65,1.36)
    for(let i=0;i<7;i++)for(let j=0;j<2;j++)slab(mid+1.21*(i-3),23.5+5*j,H+.15,1.15,3,.16,'#455774')
   }else{
    end(1.4,door,gap,0,W)
    for(let k=0;k<34;k++)slab(mid,1.29,2.3+.127*k,W,.045,.026,'#a08c6d')
    for(const x of [1.7,4.3,6.8])pane(x,1.22,4.15,1.45,1.72)
    for(const x of [5.6,7.15])pane(x,1.21,1.15,1.43,1.86)
    slab(mid,.58,3.29,W+.25,2,.24,trim)
    for(const x of [.25,4.48,W-.28])slab(x,0,0,.32,.32,3.3,wall)
    for(let k=0;k<5;k++)slab(door,-1.35+k*.33,0,2.3,.34,.13*(k+1),trim)
    slab(mid,.72,.54,W,1.34,.12,wall)
    const a=p(-.42,-.45,H),d=p(W+.42,-.45,H),e=p(W+.42,L+.45,H),f=p(-.42,L+.45,H)
    const g=p(mid,4,H+2.4),h2=p(mid,L-4,H+2.4)
    for(const face of [[a,g,d],[d,g,e],[g,h2,e],[e,h2,f],[f,h2,a],[a,h2,g]])tri(...face,'#555765',true)
    slab(mid,L+3.6,.015,W,7,.055,'#607f43')
   }
   for(const x of [door-1,door+1])slab(x,-2,.015,2,4,.065,'#aaa79c')
   for(const x of [1,W-1]){
    slab(x,-1.95,0,1.95,3.6,.09,'#536f38')
    for(let k=0;k<4;k++)slab(x,-.62-k*.77,.09,1.35,.78,.45+.11*(k%3),k%2?'#416339':'#547142')
   }
   // Street View places the apartment tree west of the garage.
   const tx=apt?2.6:mid
   slab(tx,-4.6,0,.35,.37,4.6,'#675343')
   for(let k=0;k<15;k++){
    const a=k*2.4,r=k<11?1.93:.79
    const x=tx+r*Math.sin(a),z=-4.6+r*Math.cos(a),y=(k<11?4.9:6.35)+.44*Math.sin(3*a)
    const leaf=['#416139','#547641','#3f633c','#678546'][k%4]
    const point=t=>p(x+1.7*Math.cos(t),z+1.45*Math.sin(t),y+.26*Math.cos(3*t))
    for(let j=0;j<7;j++){
     const u=point(2*Math.PI*j/7),v=point(2*Math.PI*(j+1)/7)
     tri(u,p(x,z,y+1.68),v,leaf,true)
     tri(v,p(x,z,y-1.24),u,'#385638',true)
    }
   }
  }
  replaceDefault(cell,h,{id,height,draw,blockedAt})
 }
}
