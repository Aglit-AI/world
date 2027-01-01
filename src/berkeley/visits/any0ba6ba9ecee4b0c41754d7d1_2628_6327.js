// Hearst Greek Theatre, Gayley plaza. Overture rings, Google aerial and March 2025 Street View.
// Heights, service openings, planting and rear elevations inferred behind trees.
// The ticket sign is partially obscured. No lettering or adjacent theatre edits.
import {installed,replaceDefault} from '../outline.js'
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js'

const sites=[
 ['0047a34d1fd84e42e21433a0',5.2,[[229,255],[194,280],[187,271],[222,246]],2],
 ['1f745f9ddef24ef64cf41678',3.35,[[192,218],[186,222],[172,205],[178,201]],1]
]
export function apply(data,frame,key,i,j){
 if(i!==2628||j!==6327)return
 for(const [id,height,pins,front] of sites){
  const booth=front===1
  const points=pins.map(([a,b])=>[(i-frame.ox+a/4096)*frame.span,(j-frame.oz+b/4096)*frame.span])
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue
   const ring=points.map(([a,b])=>h.rim[0].find(([x,z])=>Math.hypot(a-x,b-z)<.76))
   if(ring.every(Boolean)&&new Set(ring).size===4)hits.push({cell,h,ring})
  }
  if(hits.length!==1)continue
  const [{cell,h,ring}]=hits
  if(installed(h)||h.doors?.length||h.outlets?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'protected part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue
  const edges=ring.map(([x,z],n)=>{
   const [a,b]=ring[(n+1)%4],L=Math.hypot(a-x,b-z)
   return {x,z,L,dx:(a-x)/L,dz:(b-z)/L}
  })
  const entry=booth?0:front,door=edges[entry].L*(booth?.5:.27),half=booth?.64:1
  function blockedAt(x,z){
   return edges.some(({x:a,z:b,L,dx,dz},n)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx
    if(u<-.09||u>L+.09)return false
    if(n!==entry)return Math.abs(d)<.16
    const t=Math.abs(u-door)
    return Math.abs(d)<.16&&t>=half||d<0&&d>-.49&&Math.abs(t-half)<.08
   })
  }
  function draw(b,kit){
   const {base,eave:top}=b,{tri,ground,glassSheet}=kit
   const roof=ring.map(([x,z])=>[x,top,z])
   const stone=booth?'#958b78':'#d3c8b5',cap=booth?'#c4bdae':'#65635c',metal='#413d36'
   for(const m of [1,2])tri(roof[0],roof[m+1],roof[m],booth?'#888d91':'#726966')
   if(booth){
    const floor=ring.map(([x,z])=>[x,ground(x,z)+.012,z])
    for(const m of [1,2]){
     tri(floor[0],floor[m+1],floor[m],'#ad9e89')
     tri(roof[0],roof[m],roof[m+1],'#d3caba')
    }
   }
   edges.forEach(({x,z,L,dx,dz},n)=>{
    const {band,p}=surface(x,z,dx,dz,kit)
    const grade=u=>ground(x+dx*u,z+dz*u)
    const low=Math.min(base,grade(0),grade(L))-.4
    function panel(a,c,y,end){
     if(c>a&&end>y)band((a+c)/2,(y+end)/2,-.09,c-a,end-y,.18,stone)
    }
    if(n===entry){
     const sill=grade(door),head=sill+2.27
     panel(0,door-half,low,top)
     panel(door+half,L,low,top)
     panel(door-half,door+half,head,top)
     band(door,head+.09,0,2*half+.32,.18,.36,cap)
     for(const s of [-1,1]){
      band(door+s*(half+.05),sill+1.14,-.21,.11,2.28,.54,metal)
      band(door+s*(half+.01),sill+1.08,-.32,.055,2.16,.34,'#765442')
     }
     // Sample both crossfall and running slope at every paving joint.
     const paving=(u,d)=>{
      const [a,,c]=p(u,0,d)
      return [a,ground(a,c)+.018,c]
     }
     for(let q=0;q<6;q++)for(let j=-2;j<2;j++){
      const width=(half+.23)/2,u=door+j*width,d=.03+q*.49
      const a=paving(u,d),c=paving(u+width-.008,d)
      const r=paving(u+width-.008,d+.48),s=paving(u,d+.48)
      const tint=['#c3b9a7','#c6bcaa','#beb5a4'][(q+j+3)%3]
      tri(a,c,r,tint)
      tri(a,r,s,tint)
     }
    }else if(!booth||n!==front)panel(0,L,low,top)
    band(L/2,top+.1,-.045,L+.1,.22,.21,stone)
    band(L/2,top+.23,-.04,L+.16,.07,.31,cap)
    if(n!==front)return
    if(booth){
     for(let m=0;m<4;m++){
      const u=L*(m+.5)/4,y=Math.min(grade(u)+1.57,top-1.04)
      const left=u-.48,right=u+.48,sill=y-.535,head=y+.535
      panel(m*L/4,left,low,top)
      panel(right,(m+1)*L/4,low,top)
      panel(left,right,low,sill)
      panel(left,right,head,top)
      const wood='#684936'
      for(const side of [-1,1]){
       band(u+side*.52,y,-.055,.08,1.23,.245,wood)
       band(u,y+side*.575,-.055,.96,.08,.245,wood)
      }
      glassSheet(p(left,sill,-.096),p(right,sill,-.096),head-sill)
      band(u,y+.32,-.065,.96,.035,.055,metal)
      band(u,y-.62,.2,1.29,.09,.46,cap)
      band(u,y+.72,.14,1.32,.13,.38,'#c6bca5')
     }
     band(L/2,top-.43,.08,2.26,.67,.19,'#304664')
    }else{
     band(L*.12,top+.31,-L*.105,1.15,.32,1.15,'#bdbbb2')
     band(L*.12,top+.51,-L*.105,1,.09,1,'#d6dada')
     for(const u of [L*.51,L*.66,L*.81]){
      const [a,,c]=p(u,0,.89),g=ground(a,c)
      band(u,g+.11,.89,2.46,.24,1.22,'#897966')
      for(let m=0;m<28;m++){
       const t=m*2.4,r=Math.sqrt(m/28),v=u+1.08*r*Math.cos(t),d=.89+.5*r*Math.sin(t)
       const tip=p(v+.21*Math.cos(t),g+.96-.32*r+.12*Math.sin(7*t),d+.16*Math.sin(t))
       for(const s of [-1,1])tri(p(v-.18,g+.2,d-.14*s),tip,p(v+.18,g+.2,d+.14*s),['#59623d','#71774b','#454f34'][m%3])
      }
     }
    }
   })
  }
  replaceDefault(cell,h,{id:'gayley-'+id,height,draw,blockedAt})
 }
}
