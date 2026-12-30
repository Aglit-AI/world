// map-ref: w115901299 · Lunds hus, Kongsveien 23, Oslo · 80610637
// Public outdoor route only. No entry marker until the through-route can
// be fitted to no.23, not no.21 (Oslo bys arkitekturpris 2014 pp72–75).
// https://ekebergparken.com/en/visit-us/museum-and-shop
// https://ekebergparken.com/faq · https://www.openstreetmap.org/way/115901299
// East forecourt. Fitted proportions from KK_Desember_22_0215 and the
// opposite view of Venus Victrix. Section, tread and trim sizes estimated.
import {handmade} from '../handmade.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'
const ring=[[2779,515],[2775,515],[2775,496],[2779,496],
  [2779,478],[2821,478],[2820,533],[2779,533]]
const id='w115901299', name='Ekebergparken · Lunds hus'
export function apply(data,frame,key,i,j){
  if(i!==8681||j!==4767)return
  const [cx,cz]=frame.position(59.89859827892446,10.759759247303009)
  const unit=frame.span/4096
  const points=ring.map(([a,b])=>[cx+(a-2820.5)*unit,cz+(b-505.5)*unit])
  const matches=new Map()
  for(const cell of data.cells.values())for(const b of cell.houses){
    const r=b.rim?.[0]
    if(r?.length!==8||Math.abs(b.x-cx)>22||Math.abs(b.z-cz)>22)continue
    const idx=points.map(([a,c])=>r.findIndex(([u,v])=>Math.hypot(u-a,v-c)<unit*.42))
    if(idx.includes(-1))continue
    const sign=(idx[1]-idx[0]+8)%8
    if((sign===1||sign===7)&&idx.every((n,k)=>n===(idx[0]+k*sign)%8))
      matches.set(b,{cell,edge:sign===1?idx[5]:idx[6],a:r[idx[6]],n:r[idx[5]]})
  }
  if(matches.size!==1)return
  const [[b,{cell,edge,a,n}]]=matches
  if(b.authored||b.campusArt||b.protected||b.profile||b.model||b.part||
     b.lift||b.reviewedShell||b.mappedPost||b.entryId||b.residence||b.tiered||b.edited||b.steps||b.entry||b.rim.length!==1)return
  const x=(a[0]+n[0])/2,z=(a[1]+n[1])/2
  const yaw=Math.atan2(a[1]-n[1],n[0]-a[0]),c=Math.cos(yaw),s=Math.sin(yaw)
  // u runs north along the long wall. v runs out towards gravel way 736772977.
  const world=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
  const local=(X,Z)=>[(X-x)*c-(Z-z)*s,(X-x)*s+(Z-z)*c]
  const court=(u,v)=>v>=0&&v<=4.86&&u>=-1.42&&u<=6.66
  const path=[world(-1.42,0),world(6.66,0),world(6.66,4.86),world(-1.42,4.86)]
  const xs=path.map(p=>p[0]),zs=path.map(p=>p[1])
  const bounds={x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)}
  // Don't erase another frontage. Stop if a different ring reaches the court.
  for(const part of data.cells.values())for(const h of part.houses){
    if(h===b||!h.rim?.length)continue
    const q=h.rim[0]
    if(q.length&&![p=>p[0]<bounds.x0,p=>p[0]>bounds.x1,p=>p[1]<bounds.z0,p=>p[1]>bounds.z1]
      .some(out=>q.every(out)))return
  }
  cell.sites.push({kind:'plaza',plaza:{paths:[path],surface:'unpaved'},...bounds})
  const prev=data.mask.paving
  data.mask.paving=(X,Z)=>X>=bounds.x0&&X<=bounds.x1&&Z>=bounds.z0&&Z<=bounds.z1&&
    court(...local(X,Z))||prev?.(X,Z)||false
  let grade
  const art={id,estimated:true,trainingEligible:false,streetEdges:new Set([edge]),outdoorTitleAt(X,Z,feet){
    if(grade&&court(...local(X,Z))&&Math.abs(feet-grade(X,Z))<1.65)return name
  },wall(host,{box,quad,tri,store,offset,ground}){
    grade=ground
    const rock='#a5a099',edgeStone='#ccc7bb',slate='#7d7771'
    const ice='#e9e6dd',wine='#492f31',rail='#f6f4ea',pane='#526975'
    const point=(u,v,y)=>{const [X,Z]=world(u,v);return [X,y,Z]}
    const at=(u,v,y,w,h,d,color,role)=>{
      const [X,Z]=world(u,v);box(X,y,Z,w,h,d,yaw,color,role)
    }
    const surface=(u,v)=>ground(...world(u,v))+.082
    const sill=surface(0,2.48)+.36
    const half=1.26,depth=1.68,run=5.22,end=half+run
    if(!Number.isFinite(sill))return
    const foot0=surface(end,0)+.014,foot1=surface(end,depth)+.014
    if(!Number.isFinite(foot0+foot1))return
    function support(l,r,p,q,top,profile){
      if(!store||!offset)return
      const [X,Z]=world((l+r)/2,(p+q)/2)
      store.add(solid(X+offset.x,Z+offset.z,(r-l)/2,(q-p)/2,yaw,
        offset.y+top-1.8,offset.y+top,'smooth',{noGrip:true,...profile}))
    }
    // Longitudinal ramp, two triangles. Same diagonal and barycentric
    // interpolation for the stone and the foot surface. Meet both ends of
    // the toe at their own sampled terrain heights, not the center grade.
    const A=point(half,0,sill),B=point(half,depth,sill)
    const C=point(end,depth,foot1),D=point(end,0,foot0)
    tri(A,B,C,rock);tri(A,C,D,rock)
    const skirt=(a,b,h)=>quad(a,b,[b[0],h,b[2]],[a[0],h,a[2]],slate)
    const bottom=Math.min(foot0,foot1,sill)-.95
    skirt(C,B,bottom);skirt(D,C,bottom)
    support(half,end,0,depth,Math.max(sill,foot0,foot1),{
      sampleTop(X,Z){
        const [u,v]=local(X-offset.x,Z-offset.z)
        const t=(u-half)/run,a=Math.min(t,v/depth)
        return offset.y+sill*(1-t)+a*foot1+(t-a)*foot0
      }
    })
    at(0,depth/2,sill-.55,half*2,1.1,depth,rock)
    support(-half,half,0,depth,sill)
    // Two bowed lower treads plus the landing, backed by the actual slab.
    // Use the same piecewise-linear nosing for the contacts and the mesh.
    const N=16
    function bow(i,k){
      const t=2*i/N-1
      return depth+k*(.33+.07*(1-t*t))
    }
    for(const k of [1,2]){
      const y=sill-.12*k
      for(let i=0;i<N;i++){
        const u=half*(2*i/N-1),v=half*(2*(i+1)/N-1)
        const p=point(u,bow(i,k-1),y),q=point(u,bow(i,k),y)
        const r=point(v,bow(i+1,k),y),t=point(v,bow(i+1,k-1),y)
        quad(p,q,r,t,k===1?edgeStone:rock)
        skirt(r,q,k===1?y-.12:bottom)
        if(!i)skirt(q,p,bottom)
        if(i===N-1)skirt(t,r,bottom)
      }
      if(store&&offset){
        // footprint queries are world-axis culled before the polygon test.
        const [X,Z]=world(0,depth+.4)
        store.add(solid(X+offset.x,Z+offset.z,1.55,1.55,0,offset.y+bottom,offset.y+y,'smooth',{
          noGrip:true,footprint(a,b){
            const [u,v]=local(a-offset.x,b-offset.z)
            if(Math.abs(u)>half||v<depth)return false
            const j=(u/half+1)*N/2,i=Math.min(N-1,Math.floor(j))
            return v<=bow(i,k)+(j-i)*(bow(i+1,k)-bow(i,k))
          }
        }))
      }
    }
    // Retain the solid survey wall. Use exterior sash paint as on other
    // closed stock windows. No indoor proxy, entry flag or map destination.
    const h=host.eave-sill
    const frame=(u,y,w,height,v=.064)=>{
      at(u,v,y,w,height,.046,wine,'windowFrame')
      at(u,v+.029,y,w-.13,height-.14,.028,rail,'windowFrame')
      const clear=w-.26,lower=height*.63
      for(const k of [-1,1])at(u+k*clear*.25,v+.05,y-height*.12,
        clear/2-.033,lower,.018,pane,'pane')
      at(u,v+.05,y+height*.32,clear,height*.215,.018,pane,'pane')
      for(const k of [-1,1])at(u,v+.056,y+k*height*.5,w+.18,.093,.096,wine)
    }
    const band=sill+h*.49
    at(0,.035,band,55*unit,.15,.065,wine)
    for(const u of [-5.37,5.37])frame(u,sill+1.98,1.56,2.36)
    for(const u of [-5.37,0,5.37])frame(u,band+(host.eave-band)*.5,1.56,2.38)
    at(0,.058,sill+1.27,1.68,2.54,.11,wine)
    for(const k of [-1,1]){
      const u=k*.382
      at(u,.121,sill+1.22,.75,2.44,.044,rail)
      at(u,.15,sill+1.48,.584,1.43,.02,pane,'pane')
      at(u,.149,sill+.388,.558,.51,.022,ice)
      at(u,.15,sill+2.317,.575,.16,.02,pane,'pane')
    }
    at(0,.09,sill+2.57,1.92,.105,.17,wine)
    at(0,.12,sill+2.83,.20,.23,.12,rail)
  }}
  Object.assign(b,handmade,{campusArt:art,anchor:{x,z},name,kind:'museum',
    colour:'#edeae3',pitched:true,shape:'gabled',height:11.85,roofHeight:3.27,levels:2})
}
