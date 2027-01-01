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
  function draw(b,{box,tri,ground}){
   const Y=b.base, paint=east?"#eee4d2":"#e1e3df",roof=east?"#ab5940":"#424751"
   const trim=east?"#f6edda":"#637979",glass="#364952"
   function block(u,y,v,w,t,d,color,a=0){
    const [x,z]=at(u,v)
    if(w>0&&t>0)box(x,Y+y,z,w,t,d,yaw+a,color)
   }
   const pt=(x,y,z)=>{const [a,b]=at(x,z);return [a,Y+y,b]}
   function face(a,b,c,d,color){
    tri(pt(...a),pt(...b),pt(...c),color,true)
    if(d)tri(pt(...a),pt(...c),pt(...d),color,true)
   }
   for(const e of walls){
    const side=e.angle!==0
    const slab=(a,y,w,t,d,col)=>block(e.x+(side?0:a),y,e.z-(side?a:0),w,t,d,col,e.angle)
    if(e.entry==null){
     slab(e.w/2,H/2-1,e.w,H+2,.17,paint)
     for(let a=1.5;a<e.w-1;a+=3.35)for(const y of [H-1.48,H-4.42]){
      slab(a,y,1.26,1.58,.21,trim)
      slab(a,y,1.09,1.39,.23,glass)
      slab(a,y,.05,1.4,.25,trim)
     }
    }
   }
   // Build the street wall in strips around the actual openings.
   function panel(l,r,low,high,z=0){
    block((l+r)/2,(high+low)/2,z,r-l,high-low,.18,paint)
    if(!east)for(let y=.25;y<high;y+=.25)if(y>low)block((l+r)/2,y,z+.1,r-l,.022,.04,"#b6bcb9")
   }
   function opening(x,w,bottom,top,arch,entry=false){
    const l=x-w/2,r=x+w/2, spring=top-arch
    panel(l,r,-2,bottom)
    panel(l,r,top,H)
    if(arch)for(let k=0;k<20;k++){
     const height=spring+arch*Math.sqrt(1-((k-9.5)/10)**2)
     panel(l+k*w/20,l+(k+1)*w/20,height,top)
    }
    for(const a of [l,r])block(a,(bottom+spring)/2,-.17,.09,spring-bottom,.58,trim)
    if(entry){
     block(x,(bottom+top)/2,-.48,w,top-bottom,.08,east?"#493d34":"#91432f")
     block(x+.54,bottom+1,-.41,.1,.1,.1,"#cea768")
    }else{
     block(x,(bottom+top)/2,-.12,w,top-bottom,.05,glass)
     for(let n=1;n<4;n++)block(l+w*n/4,(bottom+top)/2,-.06,.04,top-bottom,.05,trim)
     block(x,bottom+.67,-.05,w,.045,.05,trim)
     block(x,bottom,.04,w+.18,.1,.32,trim)
    }
   }
   const base=ground(...at(door,1))-Y+(east?1.04:.52)
   const a=W*.2,bay=W*(east?.87:.82)
   const slots=[[a,east?2:2.5,east?ground(...at(a,.3))-Y+2.32:base+.76,east?ground(...at(a,.3))-Y+4.52:base+2.42,east?.85:0],
    [door,1.6,base,base+2.47,east?.74:0,true],[bay,W*.22,base+.71,base+2.36,0]]
   let edge=0
   for(const args of slots){
    const [x,w]=args
    panel(edge,x-w/2,-2,H)
    opening(...args)
    edge=x+w/2
   }
   panel(edge,W,-2,H)
   for(const x of [W*.26,W*.73]){
    block(x,H-1.18,.13,1.58,1.72,.18,trim)
    block(x,H-1.18,.24,1.39,1.55,.06,glass)
    for(const k of [-.34,0,.34])block(x+k,H-1.18,.29,.045,1.55,.05,trim)
    block(x,H-1.18,.29,1.42,.06,.05,trim)
   }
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
     block(x,H/2-.6,z,.27,H+1.2,.16,paint,t-Math.PI/2)
     block(x,H,z,.3,.21,.55,roof,t-Math.PI/2)
     face([M,H+.55,0],...[k,k+1].map(n=>[M+1.46*Math.cos(n*Math.PI/16),H,1.46*Math.sin(n*Math.PI/16)]),null,roof)
    }
    for(const y of [H-1.24,H-4.45])block(M,y,1.36,.42,1.08,.1,glass)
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
