// Virginia St. OSM 826209219/220, Esri 20/404915/168182, March 2025 Street View
// 37.878,-122.25901 and 37.87799,-122.25918. Rear bays, grade, heights and depth inferred.
import {installed,replaceDefault} from "../outline.js"

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 for(const east of [false,true]){
  const id=east?826209219:826209220, unit=frame.span/4096
  const X=(i-frame.ox)*frame.span+(east?3479:3454)*unit
  const Z=(j-frame.oz)*frame.span+(east?3331:3334)*unit
  const yaw=Math.atan(.15),c=Math.cos(yaw),s=Math.sin(yaw)
  const local=([x,z])=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const at=(u,v)=>[X+c*u+s*v,Z-s*u+c*v]
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue
   const ring=h.rim[0].map(local)
   const anchors=east?[[0,0],[25,0],[26,-37],[14,-36],[13,-39],[1,-40]]:
    [[0,0],[20,0],[20,-42],[7,-42],[7,-16],[0,-16]]
   if(anchors.every(([a,b])=>ring.some(([u,v])=>Math.hypot(u-a*unit,v-b*unit)<1.15)))hits.push({h,cell})
  }
  if(hits.length!==1)continue
  const [{h,cell}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.model||h.profile||h.entry||
   h.draw||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
   h.edited||h.interior||h.rooms?.length||h.doors?.length||h.entryId||h.reviewedShell||
   h.front?.entrance!=null||h.reconstruction||h.residence||h.heritage||h.planOnly||
   (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  const W=(east?25:20)*unit,L=(east?39:42)*unit,M=(east?12:7)*unit
  const door=W*(east?.68:.5),H=east?8.6:6.1
  const walls=[]
  function wall(x,z,w,angle=0,entry=null){
   walls.push({x,z,w,angle,entry})
  }
  wall(0,0,W,0,door)
  wall(W,0,east?L-2.4:L,Math.PI/2)
  wall(0,0,east?L:16*unit,Math.PI/2)
  if(east){
   wall(M,-L+2.4,W-M)
   wall(M,-L+2.4,2.4,Math.PI/2)
   wall(0,-L,M)
  }else{
   wall(0,-16*unit,M)
   wall(M,-16*unit,L-16*unit,Math.PI/2)
   wall(M,-L,W-M)
  }
  function blockedAt(x,z){
   const [u,v]=local([x,z])
   return walls.some(e=>{
    const a=e.angle?e.z-v:u-e.x,b=e.angle?u-e.x:v-e.z
    return Math.abs(b)<.16&&a>-.1&&a<e.w+.1&&(e.entry==null||Math.abs(a-e.entry)>.78)
   })
  }
  function draw(b,{box,tri,ground,glassSheet}){
   const Y=b.base, paint=east?"#eee4d2":"#e1e3df",roof=east?"#ab5940":"#424751"
   const trim=east?"#f6edda":"#637979"
   function block(u,y,v,w,t,d,color,a=0){
    const [x,z]=at(u,v)
    if(w>0&&t>0)box(x,Y+y,z,w,t,d,yaw+a,color)
   }
   const pt=(x,y,z)=>{const [a,b]=at(x,z);return [a,Y+y,b]}
   function face(a,b,c,d,color){
    tri(pt(...a),pt(...b),pt(...c),color,true)
    if(d)tri(pt(...a),pt(...c),pt(...d),color,true)
   }
   const grade=ground(...at(door,1))-Y
   const base=grade+(east?1.04:.52),a=W*.2,bay=W*(east?.87:.82)
   const garage=ground(...at(a,.3))-Y
   // Floor levels and rear windows inferred. Leave both wings hollow.
   const upper=east?5.1:3.56
   for(const [l,r,depth] of [[0,M,east?L:16*unit],[M,W,east?L-2.4:L]]){
    for(const level of [base,upper,H])
     block((l+r)/2,level-.065,-depth/2,r-l,.13,depth,"#b9aa94")
   }
   // Jambs, masonry and glass all use the same opening limits.
   function courses(x,z,width,angle,bottom,top,holes,siding=false){
    const along=(u,y,d=0)=>[x+u*Math.cos(angle)+d*Math.sin(angle),y,z-u*Math.sin(angle)+d*Math.cos(angle)]
    function slab(u,y,w,h,d,color,out=0){
     const [X,,Z]=along(u,y,out)
     block(X,y,Z,w,h,d,color,angle)
    }
    function fill(l,r,lo,hi){
     if(r<=l||hi<=lo)return
     slab((l+r)/2,(lo+hi)/2,r-l,hi-lo,.18,paint)
     if(siding)for(let y=.25;y<hi-.012;y+=.25)if(y>lo+.012)
      slab((l+r)/2,y,r-l,.022,.04,"#b6bcb9",.1)
    }
    let edge=0
    for(const [u,w,lo,hi,arch=0,type="pane",lights=2] of holes){
     const l=u-w/2,r=u+w/2,h=hi-lo
     fill(edge,l,bottom,top)
     fill(l,r,bottom,lo)
     fill(l,r,hi,top)
     edge=r
     if(type==="passage")continue
     if(arch)for(let k=0;k<24;k++){
      const y=hi-arch+arch*Math.sqrt(1-((k-11.5)/12)**2)
      fill(l+k*w/24,l+(k+1)*w/24,y,hi)
     }
     if(type==="door"){
      for(const pos of [l,r])slab(pos,(lo+hi-arch)/2,.09,h-arch,.58,trim,-.17)
      slab(u,lo+h/2,w,h,.08,east?"#493d34":"#91432f",-.48)
      slab(u+.54,lo+1,.1,.1,.1,"#cea768",-.41)
      continue
     }
     glassSheet(pt(...along(l,lo,-.035)),pt(...along(r,lo,-.035)),h)
     for(const pos of [l,r])slab(pos,(lo+hi-arch)/2,.075,h-arch,.215,trim)
     slab(u,lo,w+.12,.09,.29,trim)
     if(!arch)slab(u,hi,w+.08,.07,.21,trim)
     for(let k=1;k<lights;k++){
      const rise=h-arch+arch*Math.sqrt(1-(2*k/lights-1)**2)
      slab(l+w*k/lights,lo+rise/2,.038,rise,.055,trim)
     }
     const rails=lights===6?[.25,.5,.75]:lights===3?[.36,.7]:[.44]
     for(const fraction of rails)slab(u,lo+h*fraction,w,.035,.056,trim)
    }
    fill(edge,width,bottom,top)
   }
   for(const e of walls)if(e.entry==null){
    for(const [lo,hi] of [[-2,upper],[upper,H]]){
     const holes=[]
     for(let u=1.5;u<e.w-1;u+=3.35)holes.push([u,1.12,hi-2.23,hi-.79])
     courses(e.x,e.z,e.w,e.angle,lo,hi,holes)
    }
   }
   // The western house has a three-light lower sash in the March 2025 view.
   const lower=[[a,east?2:2.5,east?garage+2.32:base+.76,
    Math.min(upper-.16,east?garage+4.52:base+2.42),east?.85:0,"pane",east?2:3],
    [door,1.6,base,base+2.47,east?.74:0,"door"],
    [bay,W*.22,base+.71,Math.min(upper-.16,base+2.36),0,"pane",east?6:4]]
   const high=[W*.26,W*.73].map(x=>[x,1.42,H-1.96,H-.4,east?0:.22,"pane",4])
   if(east){
    lower.splice(1,0,[M,2.28,base,upper,0,"passage"])
    high.splice(1,0,[M,2.28,upper,H,0,"passage"])
   }
   courses(0,0,W,0,-2,upper,lower,!east)
   courses(0,0,W,0,upper,H,high,!east)
   function gable(l,r,front,back,rise){
    const m=(l+r)/2
    for(const z of [front,back])face([l,H,z],[r,H,z],[m,H+rise,z],null,paint)
    for(const x of [l-.16,r+.16]){
     face([x,H,front+.2],[m,H+rise,front+.2],[m,H+rise,back-.2],[x,H,back-.2],roof)
     block(x,H,(front+back)/2,.18,.18,front-back+.4,roof)
    }
   }
   if(east){
    gable(0,M,0,-L,1.22)
    gable(M,W,0,-L+2.4,1.12)
    // Rounded stair tower beside the recessed entrance.
    for(let k=0;k<16;k++){
     const t=(k+.5)*Math.PI/16
     const x=M+1.25*Math.cos(t),z=1.25*Math.sin(t)
     if(k!==7&&k!==8)block(x,H/2-.6,z,.27,H+1.2,.16,paint,t-Math.PI/2)
     block(x,H,z,.3,.21,.55,roof,t-Math.PI/2)
     face([M,H+.55,0],...[k,k+1].map(n=>[M+1.46*Math.cos(n*Math.PI/16),H,1.46*Math.sin(n*Math.PI/16)]),null,roof)
    }
    const half=1.25*Math.sin(Math.PI/16)
    for(const [lo,hi,y] of [[-1.2,upper,H-4.45],[upper,H,H-1.24]])
     courses(M-half,1.225,2*half,0,lo,hi,[[half,.38,y-.54,y+.54,0,"pane",1]])
    for(const y of [base,upper,H])block(M,y-.065,.56,2.28,.13,1.12,"#b9aa94")
   }else{
    gable(M,W,0,-L,2.1)
    gable(0,M,0,-16*unit,1.17)
   }
   if(east){
    // Lower garage bay and concrete apron on the downhill side.
    const floor=ground(...at(a,.3))-Y
    block(a,floor+1.04,.13,2.76,2.08,.22,trim)
    for(let n=0;n<8;n++)block(a,floor+.13+.252*n,.26,2.55,.239,.07,"#c9c4b7")
    for(let z=.15;z<3.5;z+=.3)block(a,ground(...at(a,z))-Y,z,2.92,.045,.31,"#b6b1a6")
   }
   const steps=east?6:3
   for(let n=0;n<steps;n++){
    const z=.17+n*.31,y=base-n*.17
    block(door,y-.15,z,1.92,.3,.33,east?"#b8aea0":"#915746")
    if(east)for(const side of [-1,1]){
     block(door+side*.93,y+.4,z,.045,.85,.045,"#393639")
     block(door+side*.93,y+.84,z,.055,.055,.34,"#393639")
    }
   }
   for(let z=steps*.31;z<3.5;z+=.25)block(door,ground(...at(door,z))-Y,z,1.84,.05,.26,"#bdb5a8")
   for(let x=.3;x<W;x+=.36){
    if(Math.abs(x-door)<1.32||east&&x<M)continue
    const z=2.33+.16*Math.sin(x*7),y=ground(...at(x,z))-Y,t=(east?.48:1.38)+.09*Math.cos(9*x)
    block(x,y+t/2,z,.46,t,.91,"#44552c")
    block(x,y+t,z,.39,.19,.68,"#63783a")
   }
  }
  replaceDefault(cell,h,{id:"virginia-"+id,height:H+(east?1.22:2.1),draw,blockedAt})
  // March imagery shows a broad evergreen west and a leafless tree east.
  // Inferred crown dimensions. Use district planting for roots, seasons and LOD.
  const [tx,tz]=at(W*(east?.935:.76),east?2.55:1.55)
  const yard=data.cells.get(key(tx,tz))
  if(yard?.trees&&!Array.from(data.cells.values()).some(part=>
   part.trees?.some(([x,z])=>Math.hypot(tx-x,tz-z)<2.2))){
   yard.trees.push([tx,tz,"mapped",{kind:east?"tree_round_a":"tree_round_b",
    spread:east?.72:.68,rise:east?.98:.81,tint:east?"#768452":"#557238",
    footwayRadius:.75}])
  }
 }
}
