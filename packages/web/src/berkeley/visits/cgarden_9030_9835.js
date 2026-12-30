// map-ref: companys-garden-restaurant-terrace
// Company’s Garden, Cape Town, outdoor visit, 2026-12-28. Public walk only.
// City of Cape Town 2025, no. 30 p42 and precinct map p65:
// https://www.capetown.gov.za/media/2nudsz1c/companys-garden-self-guided-walk.pdf
// Original tearoom remodelled 1968/69. The 2014 refit included outdoor seating.
// https://www.dailymaverick.co.za/article/2026-07-07-the-gardens-tearoom-has-a-chance-to-be-made-great-again/
// July 2026 lease auction, January account of slate paving. Former operator
// listed closed https://restaurantguru.com/Companys-Garden-Cape-Town
// No confirmed successor or current public dining threshold. No shop pin,
// indoor plan, moving door, assumed service, or access through the glazing.
// Undated photos, historical appearance only: timber blocks and stone terrace
// https://www.thecompanysgarden.com/assets/gallery/gallery-image-2.jpg
// https://www.thecompanysgarden.com/assets/gallery/gallery-image-5.jpg
// https://www.thecompanysgarden.com/assets/gallery/gallery-image-4.jpg
// https://s3.amazonaws.com/onthegrid.city/assets/grid/cape-town/bree-street/the-companys-garden-restaurant/company-gardens.jpg
// OpenFreeMap 20261220_080001_pt 14/9030/9835, restaurant POI and ten
// exterior corners. Walk from gallery via existing pond paths, rose garden
// circular junction -33.92720836,18.41674455 and final garden bend to
// -33.92687165,18.41683349. Terrace approach -33.92683374,18.41689324
// looking toward -33.92679441,18.41683833 at 310.8 degrees.
// Bay spacing, slate extent, seating layout and path edging estimated.
// No surveyed interior plan, current street panorama or exact door location.
import {handmade} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='companys-garden-restaurant-terrace',name='Company’s Garden Restaurant'
const angle=Math.atan2(10.9,9.41),c=Math.cos(angle),s=Math.sin(angle)
const corners=[[-34.8,28.43],[-33.32,32.89],[-42.73,43.79],[-56.11,32.4],
  [-54.62,30.41],[-56.11,29.42],[-54.13,26.95],[-51.15,29.42],[-42.24,18.52],[-32.82,25.96]]
const signs=[-1,1],oak='#9c7957',wood='#624931',trim='#465147',stone='#a59b87'
const slate=['#857e71','#979184','#817e75','#918574','#8c8579']

export function apply(data,frame,key,i,j){
  if(i!==9030||j!==9835)return
  const [cx,cz]=frame.position(-33.92645,18.41725)
  const matches=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.rim?.length||Math.hypot(b.x-cx+44.71,b.z-cz-31.41)>24)continue
    if(!corners.every(([u,v])=>b.rim[0].some(([x,z])=>Math.hypot(x-cx-u,z-cz-v)<.95)))continue
    if(b.campusArt||b.protected||b.model||b.profile||b.authored||b.lift||b.part||b.tiered||b.residence)return
    matches.push(b)
  }
  if(matches.length!==1)return
  const host=matches[0],ring=host.rim[0]
  const front=ring.findIndex(([x,z],n)=>{
    const [u,v]=ring[(n+1)%ring.length]
    return Math.hypot((x+u)/2-cx+38.025,(z+v)/2-cz-38.34)<.9&&Math.abs(Math.hypot(x-u,z-v)-14.4)<.8
  })
  if(front<0)return
  const [a,b]=ring[front],[u,v]=ring[(front+1)%ring.length]
  const ox=(a+u)/2,oz=(b+v)/2
  const world=(x,z)=>[ox+c*x+s*z,oz+c*z-s*x]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const width=Math.hypot(a-u,b-v)
  const walk=[[-46.69,84.42],[-62.55,67.58],[-56.11,54.2],[-47.69,47.26],
    [-25.39,46.27],[-18.95,40.82],[-25.39,28.43]].map(([x,z])=>local(cx+x,cz+z))
  const art=terrace(host.rim,front,width,walk,world,local)
  // Arrival uses the tile's POI and the building tenant independently.
  // Restrict both corrections to the mapped point in this verified shell.
  const localTypo=(title,x,z)=>title==='Company’s Garden Resturant'&&
    Math.hypot(x-cx+44.71,z-cz-31.41)<1
  for(const row of data.names||[])if(localTypo(row[0],row[1],row[2]))row[0]=name
  for(const tenant of host.tenants||[])if(localTypo(tenant.name,tenant.x,tenant.z))tenant.name=name
  Object.assign(host,handmade,{name,campusArt:art})
  if(data.mask){
    const previous=data.mask.paving
    data.mask.paving=(x,z)=>previous?.call(data.mask,x,z)||art.paved(...local(x,z))
  }
}

function terrace(rings,front,width,walk,world,local){
  const seats=[[-3.9,2.28],[3.9,2.28]],blocks=[],runs=[]
  for(let n=1;n<walk.length;n++){
    const [x,z]=walk[n-1],[a,b]=walk[n],len=Math.hypot(a-x,b-z)
    runs.push({x,z,len,dx:(a-x)/len,dz:(b-z)/len})
  }
  const terraceAt=(x,z)=>Math.abs(x)<=6.8&&z>=0&&z<=6.8
  function paved(x,z){
    return terraceAt(x,z)||runs.some(p=>{
      const a=x-p.x,b=z-p.z,d=a*p.dx+b*p.dz
      return d>=0&&d<=p.len&&Math.abs(a*p.dz-b*p.dx)<=1.05
    })
  }
  function inside(r,x,z){
    let hit=false
    for(let i=0,j=r.length-1;i<r.length;j=i++){
      const [a,b]=r[j],[u,v]=r[i]
      if((z>b)!==(z>v)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
    }
    return hit
  }
  let ground,origin
  const yAt=(x,z)=>ground(...world(x,z))+.036
  // The existing shell owns all perimeter contacts. Leave both sides of
  // the garden path and the central north-west approach unobstructed.
  for(const [x,z] of seats)blocks.push({x,z,w:1.76,t:.54,h:.46})
  return {id,paved,wall(){},roof(){return false},splitContact:()=>false,
    components:[{id:'garden-sash',glass:true,lightSource:false}],
    // Only the slate apron owns this title. Leave the garden walk,
    // the statue, and the closed side of the glass to their own owners.
    // From (0,6.5) walk to (0,3.42), then turn toward either bench
    // at (+/-3.9,3.42), 1.14 m in front of its registered seat line.
    outdoorTitleAt(px,pz,feet){
      if(!ground)return
      const [x,z]=local(px,pz)
      if(terraceAt(x,z)&&Math.abs(feet-yAt(x,z))<=.8)return name
    },
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(x)>25||Math.abs(z)>25)return false
      return blocks.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.t/2)||
        inside(rings[0],px,pz)&&!rings.slice(1).some(r=>inside(r,px,pz))
    },
    interior(b,{ground:sample,offset,solid,store}){
      ground=sample
      origin=offset
      if(!store)return
      for(const p of blocks){
        const [x,z]=world(p.x,p.z),y=offset.y+yAt(p.x,p.z)
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.t/2,angle,y-.14,y+p.h,'smooth',{noGrip:true}))
      }
    },
    drawElevation(b,{i,box,quad,T,parent}){
      if(i!==front)return false
      const place=(x,z,y,w,h,t,col)=>{
        const [u,v]=world(x,z)
        box(u,y,v,w,h,t,angle,col)
      }
      // Full-height closed sash line. The actual envelope and its roof
      // remain in the original ring. No opaque plane behind the panes.
      const cap=b.base+b.height,bay=width/10
      if(!Number.isFinite(cap)||b.height<2.3)return false
      const sill=b.base+.62,head=cap-.68
      place(0,0,sill-1.08,width,2.16,.24,stone)
      place(0,0,head+.34,width,.68,.24,'#e6e1d0')
      place(0,.23,head+.54,width+.36,.16,.68,trim)
      place(0,.09,sill,width,.096,.32,wood)
      const mat=new T.MeshStandardMaterial({color:0x849e91,roughness:.22,transparent:true,opacity:.5,depthWrite:false})
      const unit=new T.BoxGeometry(),panes=new T.InstancedMesh(unit,mat,10)
      panes.userData.lightSource=false
      for(let j=0;j<=10;j++){
        const x=(j-5)*bay
        place(x,0,(sill+head)/2,.094,head-sill,.14,trim)
        if(j===10)continue
        const [u,v]=world(x+bay/2,0)
        panes.setMatrixAt(j,new T.Matrix4().makeRotationY(angle)
          .scale(new T.Vector3(bay-.086,head-sill,.035)).setPosition(u,(sill+head)/2,v))
        place(x+bay/2,0,head-.42,bay,.054,.115,trim)
      }
      // Former window-side furnishings visible through the real panes.
      // Photo 4 supports light timber and slate. Layout is approximate.
      place(0,-1.55,b.base-.065,width-.25,.15,3,slate[2])
      for(const x of [-4.42,-1.48,1.48,4.42]){
        place(x,-1.31,b.base+.757,1.26,.076,.85,'#c49a70')
        for(const k of signs)for(const f of signs)
          place(x+k*.52,-1.31+f*.32,b.base+.365,.072,.73,.072,wood)
      }
      parent.add(panes)
      panes.addEventListener('dispose',()=>{mat.dispose();unit.dispose()})
      if(!ground)return true
      function pt(x,z,h){
        const [u,v]=world(x,z)
        return [u,ground(u,v)+h,v]
      }
      // Ground-following slate courses with a continuous bedding layer.
      for(let n=0;n<12;n++)for(let m=0;m<16;m++){
        const x=(m-8)*.85,z=n*6.8/12,a=x+.85,b=z+6.8/12
        quad(pt(x,z,.025),pt(x,b,.025),pt(a,b,.025),pt(a,z,.025),'#645f54')
        const u=x+.008,v=z+.008,w=a-.008,t=b-.008
        quad(pt(u,v,.036),pt(u,t,.036),pt(w,t,.036),pt(w,v,.036),slate[(m*7+n*3+m*n)%5])
      }
      // Tile path remains the walking surface. Only add flush brick
      // margins along its surveyed final bend. Stop before the slate.
      for(const {x,z,len,dx,dz} of runs)for(const k of signs){
        const count=Math.ceil(len/.34)
        for(let n=0;n<count;n++){
          const a=n*len/count+.006,b=(n+1)*len/count-.006
          const edge=(r,w)=>[x+dx*r-dz*k*w,z+dz*r+dx*k*w]
          const points=[edge(a,.91),edge(a,1.05),edge(b,1.05),edge(b,.91)]
          if(points.some(p=>terraceAt(...p)))continue
          if(k<0)points.reverse()
          quad(...points.map(p=>pt(...p,.027)),n%3?'#a47055':'#945d48')
        }
      }
      const seatFrames=[]
      for(const [x,z] of seats){
        const y=yAt(x,z),[u,v]=world(x,z)
        for(const k of signs)place(x+k*.65,z,y+.098,.29,.48,.5,wood)
        place(x,z,y+.38,1.76,.16,.54,oak)
        for(const k of signs)place(x+k*.66,z,y+.461,.025,.005,.53,wood)
        // benches.js measures length on local X and sitting height on Y.
        seatFrames.push(new T.Matrix4().makeRotationY(angle)
          .scale(new T.Vector3(1.76/2.78,.46/.52,1)).setPosition(u,y,v))
      }
      // The streamed batch may be detached and added again. addBench
      // forgets its owner on removal, so re-register once per attachment.
      let attached=false
      function attach(){
        if(attached)return
        attached=true
        for(const frame of seatFrames)addBench(parent,frame,origin)
      }
      function detach(){attached=false}
      parent.addEventListener('added',attach)
      parent.addEventListener('removed',detach)
      attach()
      return true
    }}
}
