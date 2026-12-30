// Space Needle · 400 Broad Street · ground lobby at valet turnaround
// https://www.spaceneedle.com/faq (VIP check-in left of south entry)
// https://space-needle.myshopify.com/ · https://madesignllc.com/project/space-needle/
// OFM 20261227 building 129031322 and path 63832240 share the sill.
// Outline is a fitting envelope, not an as-built shop survey. Keep the
// ticketed spiral, elevators and exterior queue out of this ground-floor map.
import {addBench} from '../../benches.js'
import {G} from '../../core.js'
import {handmade,preserved} from '../handmade.js'
const id='space-needle-base',name='Space Needle · South Lobby'
const inside=(r,x,z)=>{
  let hit=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[i],[u,v]=r[j]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
  }
  return hit
}
export function apply(data,frame,key,i,j){
  if(i!==2623||j!==5721)return
  const [X,Z]=frame.position(47.6205,-122.3493),k=frame.span/1648.9
  const world=([x,z])=>[X+x*k,Z+z*k],local=(x,z)=>[(x-X)/k,(z-Z)/k]
  const cells=[...data.cells.values()],all=cells.flatMap(c=>c.houses)
  const near=all.filter(h=>Math.hypot(h.x-X,h.z-Z)<20*k)
  if(near.some(h=>!h.lift&&(preserved(h)||h.campusArt||h.model||h.profile||h.residence||h.size>500*k*k)))return
  const matches=(h,points)=>points.every(p=>h.rim[0].some(([x,z])=>{
    const [a,b]=local(x,z)
    return Math.hypot(a-p[0],b-p[1])<.85
  }))
  const core=near.find(h=>!h.lift&&matches(h,[[-9.8,-2.2],[8.7,.2],[-3,-9.9],[1,8.7]]))
  if(!core||core.rim.length!==1)return
  // Preserve every tower part, including the existing central cylinder.
  const inner=core.rim[0].map(p=>local(...p)).reverse()
  const feet=near.filter(h=>!h.lift&&h!==core&&h.rim&&h.rim[0].some(p=>{
    const [x,z]=local(...p)
    return Math.hypot(x,z)>9&&Math.hypot(x,z)<15
  })).map(h=>h.rim[0].map(p=>local(...p)))
  const outer=[[-2.6,18.3],[-5,17.5],[-8.6,16.3],[-12.2,14.3],[-15.1,11.5],[-17.1,7.9],
    [-18.7,4.2],[-19.1,.2],[-19.1,-3.8],[-17.9,-7.4],[-16.3,-11.1],[-13.4,-14.3],
    [-10.6,-16.7],[-7,-18.3],[-3,-19.5],[1,-19.5],[8.3,-17.5],[13.9,-13.1],
    [17.5,-6.6],[18.8,.6],[16.7,7.5],[12.3,13.5],[6.3,17.1],[.6,18.3]]
  const [dx,dz]=world([-1,18.52])
  const door={id:id+'-south',primary:true,normal:0,x:dx,z:dz,length:3.2*k,thresholdDepth:2.4}
  const [nx,nz]=world([-1,-19.72])
  const north={id:id+'-north',primary:false,normal:Math.PI,x:nx,z:nz,length:3.2*k,thresholdDepth:2.4}
  const rings=[outer,inner],H=5.2
  const metal='#344452',silver='#abb4b5',wood='#b97948',paper='#f0e9d6',blue='#19556f'
  function build(){
  // SpaceBase · MADesign / Space Needle store panorama. Local layout
  // inferred around existing pier exclusions. No partition across the aisle.
  const gateX=3.2,gateZ=10.3,bend=[gateX,gateZ]
  const south=[gateX,18.3-(gateX-.6)*1.2/5.7],east=[16.7-(gateZ-7.5)*4.4/6,gateZ]
  const sales=[bend,east,outer[21],outer[22],south]
  // Include the entrance checkpoint in the contiguous admissions bay.
  // Keep the line clear of both flanking shop islands.
  const cutZ=-12.25
  const atCut=i=>{
    const [x,z]=outer[i],[a,b]=outer[i+1]
    return [x+(a-x)*(cutZ-z)/(b-z),cutZ]
  }
  const westCut=atCut(10),eastCut=atCut(17)
  const arrival=[westCut,...outer.slice(11,18),eastCut]
  const reception={id:'arrival',name:'North admissions',kind:'room',estimated:true,
    x:westCut[0],z:-19.5,w:eastCut[0]-westCut[0],d:19.5+cutZ,y:0,visitRings:[arrival]}
  const lobby=[...outer.slice(0,11),westCut,eastCut,...outer.slice(18,21),east,bend,south,outer[23]]
  const retail={id:'spacebase',name:'SpaceBase',kind:'room',estimated:true,
    x:gateX,z:gateZ,w:east[0]-gateX,d:south[1]-gateZ,y:0,visitRings:[sales]}
  const room={id:'lobby',name:'South Lobby',kind:'room',x:-19.1,z:-19.5,w:37.9,d:37.8,y:0,visitRings:[lobby,inner],estimated:true}
  const plan={id:'0',building:id,revision:5,glazingLines:[],floorLabel:'Ground',y:0,rooms:[room,retail,reception],estimated:true,trainingEligible:false,
    doorIds:[door.id,north.id],doors:[[-1,18.52,3.2,0],[-1,-19.72,3.2,Math.PI]],windows:[],furniture:[],footprints:feet.map(points=>({kind:'partition',points})),
    features:[{id:door.id,name:'Valet turnaround',kind:'exit',publicEntry:true,outdoors:true,x:-1,z:18.52,to:[]},
      {id:north.id,name:'North entrance',kind:'exit',publicEntry:true,outdoors:true,x:-1,z:-19.72,to:[]},
      {id:id+'-screening',name:'Security screening',kind:'service',x:.85,z:-14.35,to:[]},
      {id:id+'-lockers',name:'Lockers',kind:'service',x:4.24,z:-15.77,to:[]},
      {id:id+'-vip',kind:'info',name:'VIP check-in',x:-3.45,z:15.4,to:[]},
      {id:id+'-shop',kind:'info',name:'Art glass',x:4.2,z:13.4,to:[]},
      {id:id+'-till',kind:'service',name:'Checkout',x:8.05,z:11.95,to:[]}]}
  const plans=[plan],rows=[],hits=[],lights=[],obstacles=[]
  const box=(x,z,w,d,y,h,col,yaw=0,hit=false)=>{
    const p={x,z,w,d,y,h,col,yaw,c:Math.cos(yaw),s:Math.sin(yaw)}
    rows.push(p)
    if(!hit)return
    hits.push(p)
    const {c,s}=p
    const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+(a*w*c+b*d*s)/2,z+(b*d*c-a*w*s)/2])
    if(hit==='desk')plan.furniture.push([x,z,w,d])
    else plan.footprints.push({kind:'partition',points})
    const n=Math.max(1,Math.ceil(Math.abs(w*c*s)/.12))
    for(let i=0;i<n;i++){
      const t=w*((i+.5)/n-.5)
      obstacles.push([x+c*t,y,z-s*t,Math.abs(c)*w/n+Math.abs(s)*d,h,Math.abs(s)*w/n+Math.abs(c)*d])
    }
  }
  // Glass spans the actual void from the low rail to the head.
  // No second wall batch. Interior and exterior each see one pane.
  for(let i=0;i<outer.length;i++){
    const [x,z]=outer[i],[a,b]=outer[(i+1)%outer.length]
    const len=Math.hypot(a-x,b-z),u=(a-x)/len,v=(b-z)/len,yaw=-Math.atan2(v,u)
    const part=(m,w,y,h,d,col,hit=false)=>box(x+m*u,z+m*v,w,d,y,h,col,yaw,hit)
    const gate=i===outer.length-1||i===14
    if(i===14)for(const side of [-1,1]){
      const cx=-1+side*1.8
      box(cx,z,.4,.048,.16,2.59,'glass',0,true)
      box(cx,z,.4,.16,0,.16,metal,0,true)
      box(-1+side*1.64,z,.08,.15,0,2.75,silver)
      plan.glazingLines.push([cx-.2,z,cx+.2,z])
    }
    if(!gate)plan.glazingLines.push([x+.063*u,z+.063*v,a-.063*u,b-.063*v])
    part(0,.126,0,H,.18,silver,true)
    part(len/2,len,4.75,.45,.32,metal)
    part(len/2,len,4.77,.055,.345,silver)
    const n=gate?2:Math.max(1,Math.round(len/1.7)),W=len/n
    for(let j=0;j<n;j++){
      const low=gate?2.85:.16
      if(j)part(j*W,.064,low,4.75-low,.112,metal)
      part((j+.5)*W,W-.052,low,4.75-low,.048,'glass',!gate)
      part((j+.5)*W,W,2.79,.08,.142,silver)
      if(!gate)part((j+.5)*W,W,0,.16,.16,metal,true)
    }
  }
  box(-1,18.42,6.7,.48,2.7,.15,metal)
  // Operator locates the podium on the visitor's left. All casework,
  // products, lighting positions and display groupings are estimates.
  box(-4.65,15.4,1.05,.76,0,1.06,blue,0,'desk')
  box(-4.65,15.4,1.13,.82,1.06,.065,paper)
  box(-4.65,15.4,.08,.08,1.125,.2,metal)
  box(-4.65,15.4,.45,.07,1.30,.26,metal)
  box(-4.65,15.44,.4,.02,1.33,.2,'#73a6ae')
  for(let i=0;i<8;i++)box(-4.19-i*.13,15.785,.018,.04,.1,.87,silver)
  // One clear display in the former south-east stock island. Both
  // glass faces stand on the wood plinth. Shelves stay inside the posts.
  const cx=6,cz=13
  box(cx,cz,1.62,1.27,0,1.92,null,0,'desk')
  box(cx,cz,1.55,1.2,0,.1,metal)
  box(cx,cz,1.62,1.27,.1,.43,wood)
  box(cx,cz,1.61,1.26,.53,.045,paper)
  for(let i=0;i<13;i++)box(cx-.72+i*.12,cz+.64,.022,.018,.11,.41,metal)
  for(const k of [-1,1]){
    for(const j of [-1,1])box(cx+k*.78,cz+j*.605,.06,.06,.575,1.28,metal)
    box(cx,cz+k*.605,1.5,.018,.575,1.28,'glass')
    box(cx+k*.78,cz,.018,1.15,.575,1.28,'glass')
    box(cx,cz+k*.46,1.43,.045,1.816,.039,'lamp')
  }
  box(cx,cz,1.5,1.15,1.168,.025,'glass')
  box(cx,cz,1.62,1.27,1.855,.065,silver)
  const vessels=[]
  for(let tier=0;tier<2;tier++)for(let col=-1;col<=1;col++){
    const x=cx+col*.47,z=cz+col*.12,y=tier?1.193:.575
    box(x,z,.34,.34,y,.044,metal)
    vessels.push([x,y+.044,z,.36+.07*((col+1+tier)%3),['#007480','#ce521f','#3766b3'][1+col]])
  }
  // Floor change is in the existing slab shader, not a second skin.
  const inks=[blue,paper,'#ba472d',metal,'#7da78f']
  for(const [x,z] of [[-8,11],[12,5],[-13,2],[12,-4],[-13.8,-5],[5,-13],[-4,-14]]){
    box(x,z,1.6,1.25,0,.16,metal)
    box(x,z,1.45,1.14,.16,.66,wood)
    for(let j=-4;j<=4;j++)box(x+j*.15,z,.008,1.15,.16,.66,'#93572e')
    box(x,z,1.62,1.27,.82,.07,paper)
    for(let j=0;j<3;j++)for(let l=0;l<4;l++)
      box(x+(j-1)*.46,z+.26,.39,.45,.89+l*.061,.06,inks[(l+j)%5])
    for(let j=-2;j<=2;j++){
      box(x+j*.27,z-.28,.17,.17,.89,.05,metal)
      box(x+j*.27,z-.28,.034,.034,.94,.25,silver)
      box(x+j*.27,z-.28,.152,.152,1.19,.04,blue)
      box(x+j*.27,z-.28,.024,.024,1.23,.09,silver)
    }
    box(x,z,1.62,1.27,0,1.32,null,0,'desk')
  }
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,x=13.8*Math.sin(a)-.55,z=13.8*Math.cos(a)-.6
    box(x,z,3.65,.19,5.05,.15,metal,a)
    box(x,z,2.94,.109,5,.05,'lamp',a)
    if(i%3===0)lights.push([x,4.98,z])
  }
  // Customer west, staff east. The south end is the lower counter.
  for(const [z,len,top] of [[11.37,1.34,1.05],[12.54,1,.84]]){
    box(9.52,z,.91,len,0,top>1?1.56:top,null,0,'desk')
    box(9.52,z,.72,len-.1,0,.105,metal)
    box(9.42,z,.55,len-.09,.105,top-.17,wood)
    box(9.52,z,.91,len-.008,top-.065,.065,paper)
    box(9.125,z,.044,len-.15,.15,top-.27,blue)
    for(let j=-2;j<=2;j++)
      box(9.095,z+j*.14,.022,.026,.17,top-.31,silver)
    for(const h of [.22,.44])box(9.72,z,.32,len-.14,h,.055,metal)
  }
  box(9.51,11.43,.32,.44,1.05,.032,metal)
  box(9.51,11.43,.064,.095,1.082,.19,silver)
  box(9.51,11.43,.075,.43,1.272,.28,metal)
  box(9.552,11.43,.012,.37,1.302,.22,'#598d9f')
  box(9.25,11.84,.24,.16,1.05,.048,metal)
  box(9.25,11.84,.17,.12,1.098,.01,'#62b8b7')
  // Integrated wait bench, facing the inner aisle. One interaction
  // per accepted group with the left return and glazing kept clear.
  const bx=-7.55,bz=14.86
  box(bx,bz,2.78,.54,0,.93,null,0,'desk')
  for(const k of [-1,1]){
    box(bx+k*1.08,bz,.11,.46,0,.435,metal)
    box(bx+k*1.08,bz+.214,.083,.082,.435,.42,silver)
  }
  for(let j=0;j<4;j++)box(bx,bz-.198+j*.132,2.78,.121,.435,.085,wood)
  for(const y of [.63,.797])box(bx,bz+.155,2.78,.078,y,.133,wood)
  box(bx,bz-.195,2.61,.052,.37,.065,metal)
  // spaceneedle.com/uv-and-security-portal-info and Stadium Tech Report
  // Spring 2022 pp.18-19 (Kapustka). Ground-level walk-through equipment.
  // Inferred registration between existing shop islands. The platform is
  // flush, with no contact across the opening or speculative elevator door.
  const checkpoint=-14.35
  for(const side of [-1,1]){
    const x=-1+side*.915
    box(x,checkpoint,.35,1.05,0,2.18,null,0,'desk')
    box(x,checkpoint,.35,1.05,0,.085,metal)
    box(x,checkpoint,.31,.98,.085,.087,silver)
    box(x,checkpoint,.29,.958,.172,1.914,'#185480')
    box(x,checkpoint,.312,.982,2.086,.094,metal)
    for(const end of [-1,1]){
      const face=checkpoint+end*.479
      box(x,face+end*.011,.264,.022,.187,1.868,metal)
      box(x,face+end*.025,.197,.006,.26,1.69,'#206796')
      box(x,face+end*.025,.135,.006,1.98,.036,'lamp')
      box(x+side*.122,face+end*.026,.013,.008,.211,1.79,silver)
    }
    box(x-side*.151,checkpoint,.012,.808,.22,1.821,'#b4bbc0')
    for(const end of [-1,1])box(x-side*.156,checkpoint+end*.433,.022,.039,.193,1.857,metal)
    for(let j=-3;j<=3;j++)box(x+side*.15,checkpoint+j*.095,.01,.052,.276,.12,metal)
  }
  // Operator FAQ and Plan Your Visit. North entrance opposite monorail.
  // Lockers near the entrance, outside queue, ticket kiosks. Positions
  // inferred in this footprint, no lift or spiral access claimed.
  const seatX=-6.52,seatZ=-16.79
  box(seatX,seatZ,2.68,.54,0,.93,null,0,'desk')
  for(const sign of [-1,1]){
    box(seatX+sign,seatZ,.12,.45,0,.435,metal)
    box(seatX+sign,seatZ-.21,.08,.08,.435,.45,silver)
  }
  for(let j=0;j<4;j++)box(seatX,seatZ-.198+j*.132,2.68,.121,.435,.085,wood)
  for(const y of [.63,.797])box(seatX,seatZ-.155,2.68,.078,y,.133,wood)
  const lx=4.24,lz=-17.05
  box(lx,lz,3.12,.72,0,1.94,null,0,'desk')
  box(lx,lz,3.12,.59,0,1.88,metal)
  for(let j=0;j<6;j++)for(let h=0;h<3;h++){
    const x=lx+(j-2.5)*.51,y=.105+h*.59
    box(x,lz+.32,.496,.05,y,.572,h===1?blue:silver)
    box(x+.15,lz+.352,.078,.014,y+.23,.116,metal)
    box(x+.15,lz+.361,.048,.006,y+.31,.012,'lamp')
    // Recessed handle hardware within the existing locker contact.
    box(x-.147,lz+.349,.108,.008,y+.228,.093,metal)
    box(x-.147,lz+.356,.095,.006,y+.296,.017,silver)
    for(const dz of [.06,.094,.128])box(x,lz+.347,.26,.004,y+dz,.011,metal)
  }
  box(lx,lz,3.12,.72,1.88,.06,wood)
  for(const side of [-1,1])box(lx+side*1.545,lz+.026,.03,.642,0,1.88,wood)
  box(lx,lz+.325,3.06,.054,1.873,.007,'lamp')
  lights.push([lx,1.865,lz+.39])
  // Open air queue. Separate solid contacts from indoor map partitions.
  const outside=(x,z,w,d,h)=>{
    const saved=obstacles.length
    box(x,z,w,d,0,h,null,0,true)
    plan.footprints.pop()
    obstacles.length=saved
  }
  // Close the strip from the inner canopy beam to the curtain head.
  box(-1,-19.648,6.01,.296,3.55,.07,silver)
  box(-1,-19.72,6.72,.32,2.7,.15,metal)
  for(const s of [-1,1]){
    const x=-1+s*1.88
    // Let both kiosk approaches rejoin the lane without a U-turn.
    // Split the contacts too. These belt positions are a circulation fit.
    for(const [nearEnd,farEnd] of [[-20.68,-21.48],[-23.46,-24.12]]){
      const mid=(nearEnd+farEnd)/2,span=nearEnd-farEnd
      outside(x,mid,.31,span+.31,1)
      for(const z of [nearEnd,farEnd]){
        box(x,z,.31,.31,0,.055,metal)
        box(x,z,.063,.063,.055,.88,silver)
        box(x,z,.087,.087,.935,.065,metal)
        box(x,z,.075,.075,.735,.042,paper)
      }
      box(x,mid,.026,span-.063,.842,.077,'#562775')
    }
    for(const z of [-20.49,-24.01]){
      const u=-1+s*3.1
      outside(u,z,.17,.17,3.49)
      box(u,z,.17,.17,0,3.49,silver)
    }
    box(-1+s*3.1,-22.25,.19,4.94,3.49,.17,metal)
    box(-1+s*1.43,-22.25,.083,4.89,3.43,.06,'lamp')
    lights.push([-1+s*1.43,3.41,-22.25])
  }
  for(let j=0;j<5;j++)box(-1,-19.84-j*1.2,6.01,.088,3.5,.15,silver)
  for(let j=0;j<4;j++)box(-1,-20.44-j*1.2,6.01,1.11,3.56,.05,'glass')
  for(const side of [-1,1])box(-1+side*1.29,-24.689,.09,.098,3.52,.105,metal)
  box(-1,-24.736,3.25,.104,2.93,.59,'#53277a')
  box(-1,-24.8,3.25,.024,2.93,.073,'#e87e25')
  for(let j=-4;j<=4;j++)
    box(-1+j*.071,-24.801,.071,.026,3.32-Math.abs(j)*.047,.075,paper)
  // Ticket screens face the arriving plaza, outside the moving pockets.
  for(const x of [-3.67,1.67]){
    const lower=x<0?.24:0
    outside(x,-21.4,.7,.51,1.64-lower)
    box(x,-21.4,.7,.51,0,.095,metal)
    box(x,-21.4,.5,.34,.095,.765-lower,silver)
    box(x,-21.4,.69,.43,.86-lower,.78,'#53277a')
    box(x,-21.622,.55,.02,1.09-lower,.46,metal)
    box(x,-21.636,.49,.012,1.12-lower,.4,'#64abab')
    box(x,-21.635,.29,.04,.972-lower,.044,'#ed8b34')
  }
  let base,ground,offset,time=0
  const leaves=[18.52,-19.72].flatMap(z=>[-1,1].map(side=>({side,z,open:0,x:-1+.8*side,row:[0,0,z,1.6,2.7,.094]})))
  function update(mount=false){
    if(!offset)return
    const now=performance.now(),step=Math.min(.065,(now-time)/1000)*2.6
    time=now
    const p=G.player?.pos
    const [x,z]=p?local(p.x-offset.x,p.z-offset.z):[100,100]
    const here=p&&p.y-offset.y-base<2.7&&p.y-offset.y-base> -1.9
    for(const l of leaves){
      const u=(x+1)*l.side,v=z-l.z
      // The stopping pose stays parked when a visitor is in the pocket.
      const pad=Math.max(.41,((G.player?.shape?.r??.4)+.01)/k)
      const swept=(a,b)=>here&&Math.abs(v)<.047+pad&&u>Math.min(a,b)-pad&&u<Math.max(a,b)+1.6+pad
      if(mount&&swept(l.open,l.open))l.open=swept(0,0)?Math.max(2.46,u+pad+.01):0
      const open=here&&Math.abs(x+1)<2.12&&Math.abs(v)<3.56
      const next=open?(l.open>1.67?Math.max(1.67,l.open-step):Math.min(1.67,l.open+step)):Math.max(0,l.open-step)
      if(!swept(l.open,next))l.open=next
      l.x=l.row[0]=-1+l.side*(.8+l.open)
      if(l.hit)l.hit.x=offset.x+X+k*l.x
      if(l.mesh)l.mesh.position.x=l.x
    }
  }
  const floor=(x,z)=>inside(outer,x,z)&&!inside(inner,x,z)&&!feet.some(r=>inside(r,x,z))
  // OFM 59144863 plaza, south return of 129031322. Tie the two
  // sides to the door strip, leaving the turnaround beyond z 21.23.
  const X0=-5,dxCell=.8,columns=12
  const zs=[18.3,18.52,19.1975,19.875,20.5525,21.23]
  const nzs=[19.5,19.72,20.5,21.5,22.5,23.5,24.3,25,25.7,26.4,27.1,27.8,28.5]
  let apron,plaza
  function survey(){
    const sample=(x,z)=>ground(...world([x,z]))+.024
    plaza=nzs.map(distance=>Array.from({length:columns+1},(_,i)=>{
      const x=-5.8+i*dxCell,t=Math.max(0,(distance-24.3)/4.2)
      const grade=sample(x,-distance)-base
      const approach=(sample(x,-28.5)-base)*t
      const weight=Math.min(1,i/2,(columns-i)/2)
      return grade+weight*(Math.max(grade,approach)-grade)
    }))
    apron=zs.map((z,j)=>Array.from({length:columns+1},(_,i)=>{
      const x=X0+i*dxCell
      const t=Math.max(0,(z-18.52)/2.71)
      const blend=Math.max(0,Math.min(1,i/3,(columns-i)/5))
      const ramp=base+(sample(x,21.23)-base)*t
      const street=sample(x,z)
      return street+blend*(Math.max(street,ramp)-street)-base
    }))
  }
  function lip(x,z,levels=zs,grid=apron){
    const a=Math.max(0,Math.min(columns,(x-X0)/dxCell))
    const i=Math.min(columns-1,Math.floor(a)),f=a-i
    const j=Math.max(0,levels.findIndex(h=>h>=z)-1)
    const t=(z-levels[j])/(levels[j+1]-levels[j])
    const l=grid[j],r=grid[j+1]
    // Exact diagonal of the two drawn triangles, including crossfall.
    return base+(1-Math.max(f,t))*l[i]+Math.max(f-t,0)*l[i+1]+
      Math.min(f,t)*r[i+1]+Math.max(t-f,0)*r[i]
  }
  const quiet={splitContact:()=>true,wall(){},drawElevation:()=>true}
  const api={...quiet,id,door,plans,entryId:door.id,innerRingArt:quiet,approach:3,tickEntry:()=>update(),
    components:[{id:'curtain',glass:true,lightSource:false},...lights.map((position,i)=>({id:'rail-'+i,
      lightSource:true,glass:false,light:{position,groupId:id,floorId:'0',kind:'lamp',control:'always',color:'#ffe4bb'}}))],
    blockedAt(a,b){
      const [x,z]=local(a,b)
      if(Math.abs(x)>20||z>20||z< -24.3)return false
      if(leaves.some(l=>Math.abs(l.x-x)<.8&&Math.abs(z-l.z)<.047))return true
      return hits.some(p=>Math.abs((x-p.x)*p.c-(z-p.z)*p.s)<p.w/2&&Math.abs((z-p.z)*p.c+(x-p.x)*p.s)<p.d/2)
    },
    walkAt(a,b){
      if(base==null)return
      const [x,z]=local(a,b)
      if(Math.abs(x)>21||z>22||z< -28.5)return
      if(z<=-19.5&&x>=-5.8&&x<=3.8)return lip(x+.8,-z,nzs,plaza)
      if(z>=18.3&&z<=21.23&&x>=X0&&x<=X0+columns*dxCell)return lip(x,z)
      if(floor(x,z))return base
    },
    mapAt(a,b,h){
      if(base==null)return
      const [x,z]=local(a,b)
      if(!floor(x,z)||Math.abs(h+ground(dx,dz)-base)>2.1)return
      return {building:id,id:'0',name,plans,room:z<cutZ?reception.name:inside(sales,x,z)?retail.name:room.name,obstacles,x,z,planAngle:0,partial:true,estimated:true,trainingEligible:false}
    },
    roof(b){
      b.faces.length=0
      return {clipped:true,height:()=>base+H+.22,contactBounds:{underside:base+H,top:base+H+.22}}
    },
    interior(b,kit){
      ground=kit.ground;offset=kit.offset
      base=ground(dx,dz)+.085
      for(let x=-19;x<=19;x+=2)for(let z=-19;z<=19;z+=2)
        if(floor(x,z))base=Math.max(base,ground(...world([x,z]))+.06)
      for(let i=3;i<=7;i++)for(const z of [18.3,18.52])
        base=Math.max(base,ground(...world([X0+i*dxCell,z]))+.04)
      for(let i=2;i<=10;i++)for(const d of nzs)if(d<=24.3)
        base=Math.max(base,ground(...world([-5.8+i*dxCell,-d]))+.04)
      survey()
      b.doors.push({...door,y:base},{...north,y:base})
      if(!kit.store)return
      const Y=base+offset.y
      const [qx,qz]=world([-1,-22.11])
      kit.store.add(kit.solid(qx+offset.x,qz+offset.z,3.2*k,2.61*k,0,Y+3.43,Y+3.66,'smooth',{noGrip:true}))
      for(const p of hits){
        const [a,v]=world([p.x,p.z])
        kit.store.add(kit.solid(a+offset.x,v+offset.z,k*p.w/2,k*p.d/2,p.yaw,Y+p.y,Y+p.y+p.h,'smooth',{noGrip:true}))
      }
      for(const l of leaves)l.hit=null
      update(true)
      for(const l of leaves){
        const [a,v]=world([l.x,l.z])
        l.hit=kit.solid(offset.x+a,offset.z+v,.8*k,.047*k,0,Y,Y+2.7,'smooth',{noGrip:true,sweepRadius:(Math.max(2.46,l.open)+.9)*k})
        kit.store.add(l.hit)
        if(!obstacles.includes(l.row))obstacles.push(l.row)
      }
    },
    drawElevation(b,{i,T,parent}){
      if(i||base==null)return true
      const root=new T.Group(),dispose=[]
      root.position.set(X,base,Z);root.scale.set(k,1,k);parent.add(root)
      const rain=G.sys.rainCovers??=new Map()
      const bands=[{x:-1,z:-22.092,w:6.2,t:5.096,bottom:-.2,top:3.66}]
      for(let z=-19;z<18;z++){
        let start
        for(let x=-19;x<=19;x++){
          if(inside(outer,x,z)){start??=x;continue}
          if(start!=null){bands.push({x:(start+x-1)/2,z,w:x-start,t:1,bottom:-.2,top:H});start=undefined}
        }
      }
      let bound=false
      function cover(){
        if(!parent.parent||bound||!offset||!parent.userData.climb)return
        bound=true
        rain.set(root,bands)
        for(const [sx,sz,dir] of [[bx,bz,-1],[seatX,seatZ,1]]){
        const [u,v]=world([sx,sz])
        const seat=new T.Matrix4().makeRotationY(dir<0?Math.PI:0)
        seat.scale(new T.Vector3(k,1,k));seat.setPosition(u,base,v)
        addBench(parent,seat,offset,{
          get inside(){
            const p=G.player?.pos
            if(!p||!parent.parent||Math.abs(p.y-offset.y-base)>.64)return false
            const [x,z]=local(p.x-offset.x,p.z-offset.z)
            if(!floor(x,z)||Math.abs(x-sx)>1.06)return false
            return !!(G.player.seat?.bench&&Math.abs(z-sz)<.12)||
              ((z-sz)*dir>.75&&(z-sz)*dir<1.21)
          }
        })
        }
      }
      parent.addEventListener('added',cover)
      cover()
      const ring=r=>r.map(([x,z])=>new T.Vector2(x,z))
      const pts=outer.concat(inner),verts=[],colors=[]
      function tri(a,b,c,col){
        const color=new T.Color(col)
        for(const p of [a,b,c]){verts.push(...p);colors.push(color.r,color.g,color.b)}
      }
      for(const f of T.ShapeUtils.triangulateShape(ring(outer),[ring(inner)])){
        for(const h of [0,H,H+.22]){
          const p=f.map(j=>[pts[j][0],h,pts[j][1]])
          tri(...p,h===0?'#aa9b89':h===H?'#dedbd1':silver)
        }
      }
      for(let j=0;j<outer.length;j++){
        const [x,z]=outer[j],[a,b]=outer[(j+1)%outer.length]
        for(const [l,h] of [[H,H+.22],...j===outer.length-1?[]:[[-2,0]]]){
          tri([x,l,z],[x,h,z],[a,h,b],metal);tri([x,l,z],[a,h,b],[a,l,b],metal)
        }
      }
      const edge=(i,j)=>[-5.8+i*dxCell,plaza[j][i],-nzs[j]]
      for(let j=0;j<nzs.length-1;j++)for(let i=0;i<columns;i++){
        const a=edge(i,j),b=edge(i+1,j),c=edge(i+1,j+1),d=edge(i,j+1)
        const col=!j&&i>=4&&i<8?silver:i===3||i===8?'#797b79':'#bdb6a7'
        tri(a,b,c,col);tri(a,c,d,col)
      }
      for(let i=0;i<columns;i++)if(i<3||i>=9){
        const a=edge(i,0),b=edge(i+1,0)
        const c=[b[0],b[1]-1,b[2]],d=[a[0],a[1]-1,a[2]]
        tri(a,c,b,metal);tri(a,d,c,metal)
      }
      const corner=(i,j)=>[X0+i*dxCell,apron[j][i],zs[j]]
      for(let j=0;j<zs.length-1;j++)for(let i=0;i<columns;i++){
        const a=corner(i,j),b=corner(i+1,j),c=corner(i+1,j+1),d=corner(i,j+1)
        const col=j===0&&i>=3&&i<7?silver:'#c2b8a9'
        tri(a,c,b,col);tri(a,d,c,col)
      }
      // Close exposed edge behind the pocket, never across the door.
      for(let i=0;i<columns;i++)if(i<3||i>=7){
        const a=corner(i,0),b=corner(i+1,0)
        const c=[b[0],b[1]-1,18.3],d=[a[0],a[1]-1,18.3]
        tri(a,b,c,metal);tri(a,c,d,metal)
      }
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
      // Aggregate and expansion joints on the floor only.
      const stone=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
      const mat=new T.MeshLambertMaterial(),glass=new T.MeshPhongMaterial({color:'#92c8de',opacity:.24,transparent:true,depthWrite:false})
      const lamp=new T.MeshBasicMaterial({color:'#ffe8c5'}),cube=new T.BoxGeometry()
      // Local falloff in model space for eight sections of the track.
      for(const surface of [mat,stone]){
        surface.customProgramCacheKey=()=>'spaceBase-'+(surface===mat?'case':'stone')
        surface.onBeforeCompile=shader=>{
          shader.uniforms.rails={value:lights.map(p=>new T.Vector3(...p))}
          shader.vertexShader='varying vec3 lobbyPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
            '#include <begin_vertex>\n lobbyPos='+(surface===mat?'(instanceMatrix*vec4(position,1.)).xyz':'position')+';')
          shader.fragmentShader='varying vec3 lobbyPos; uniform vec3 rails[11];\n'+shader.fragmentShader
            .replace('#include <color_fragment>',`#include <color_fragment>
              if(lobbyPos.z<=-19.5 && lobbyPos.y<.01){
                vec2 grout=abs(fract(lobbyPos.xz*vec2(1.25,2.5)+.5)-.5);
                float grain=fract(sin(dot(floor(lobbyPos.xz*64.),vec2(17.1,42.7)))*27434.);
                diffuseColor.rgb*=mix(.93,1.07,grain)*mix(.69,1.,smoothstep(.004,.019,min(grout.x,grout.y)));
              }
              // Low pile approach, gray deck and yellow edge markings.
              // Existing vertices alone define the walking plane.
              if(abs(lobbyPos.y)<.001 && abs(lobbyPos.x+1.)<1.16 && lobbyPos.z>=-17.45 && lobbyPos.z< -12.25){
                vec2 localGate=abs(lobbyPos.xz+vec2(1.,14.35));
                vec2 fiber=floor(lobbyPos.xz*120.);
                float tuft=fract(sin(dot(fiber,vec2(7.1,13.77)))*24119.);
                diffuseColor.rgb=vec3(.063,.075,.084)*(.84+.32*tuft);
                if(localGate.x<.74 && localGate.y<.79){
                  float ridge=smoothstep(.02,.17,abs(fract(lobbyPos.z*40.)-.5));
                  diffuseColor.rgb=vec3(.235,.24,.243)*(.87+.13*ridge);
                  if(localGate.x>.636 && localGate.x<.704 && localGate.y<.746)
                    diffuseColor.rgb=vec3(.94,.62,.032);
                }
              }
              // Inlaid ribbed entry runner from the sill into admissions.
              // Keep one floor, one walk height, clear of the sliding leaves.
              if(abs(lobbyPos.y)<.001 && abs(lobbyPos.x+1.)<1.6 && lobbyPos.z>=-19.5 && lobbyPos.z< -17.45){
                float edge=min(1.6-abs(lobbyPos.x+1.),min(lobbyPos.z+19.5,-17.45-lobbyPos.z));
                float rib=smoothstep(.08,.25,abs(fract(lobbyPos.z*29.)-.5));
                diffuseColor.rgb=edge<.055?vec3(.47,.48,.43):vec3(.055,.083,.106)*(.74+.26*rib);
              }
              if(abs(lobbyPos.y)<.001 && lobbyPos.x>3.2 && lobbyPos.z>10.3){
                vec2 edge=lobbyPos.xz-vec2(3.2,10.3);
                float seam=min(edge.x,edge.y);
                float grain=sin(lobbyPos.z*85.+sin(lobbyPos.x*2.)*1.3);
                float board=smoothstep(.0,.008,abs(fract(lobbyPos.z*5.+.5)-.5));
                vec3 stain=vec3(.43,.239,.105)*(.96+.04*grain)*mix(.72,1.,board);
                diffuseColor.rgb=seam<.065?vec3(.18,.31,.33):stain;
              }
              `)
            .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
              if(abs(lobbyPos.y)<.001 || (lobbyPos.z>18.301 && lobbyPos.y<.01)){
                vec2 uvM=lobbyPos.xz;
                vec2 grout=abs(fract(uvM/1.22+.5)-.5);
                float fleck=fract(sin(dot(floor(uvM*48.),vec2(12.9898,78.233)))*43758.5453);
                diffuseColor.rgb*=mix(.95,1.05,fleck)*mix(.81,1.,smoothstep(.002,.009,min(grout.x,grout.y)));
              }
              for(int j=0;j<11;j++){
                vec3 q=rails[j]-lobbyPos;
                float d=dot(q,q);
                reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.81,.58)*6.*max(0.,1.-d/64.)/(2.+d);
              }`)
        }
      }
      root.add(new T.Mesh(geo,stone))
      dispose.push(cube,mat,glass,lamp,stone,geo)
      for(const type of ['glass','lamp','case']){
        const batch=rows.filter(p=>p.col&&(['glass','lamp'].includes(p.col)?p.col:'case')===type)
        const mesh=new T.InstancedMesh(cube,type==='glass'?glass:type==='lamp'?lamp:mat,batch.length)
        const pose=new T.Object3D()
        batch.forEach((p,i)=>{
          pose.position.set(p.x,p.y+p.h/2,p.z);pose.rotation.y=p.yaw
          pose.scale.set(p.w,p.h,p.d);pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix)
          if(type==='case')mesh.setColorAt(i,new T.Color(p.col))
        })
        mesh.userData.glass=type==='glass';mesh.userData.lightSource=type==='lamp'
        root.add(mesh);dispose.push(mesh)
      }
      const bowl=new T.LatheGeometry([[.075,0],[.08,.08],[.146,.29],[.137,.58],
        [.056,.78],[.052,.95],[.073,1],[.055,1],[.042,.96],[.04,.8]].map(([x,y])=>new T.Vector2(x,y)),20)
      dispose.push(bowl)
      for(const [x,y,z,h,color] of vessels){
        const glaze=new T.MeshPhongMaterial({color,shininess:85,specular:0xeeeeee,side:T.DoubleSide})
        const vase=new T.Mesh(bowl,glaze)
        vase.position.set(x,y,z);vase.scale.y=h;root.add(vase);dispose.push(glaze)
      }
      const frost=new T.MeshLambertMaterial({color:paper});dispose.push(frost)
      const trim=new T.MeshLambertMaterial({color:metal});dispose.push(trim)
      for(const l of leaves){
        const m=l.mesh=new T.Group()
        root.add(m);m.position.set(l.x,0,l.z)
        const strip=(x,y,w,h,d,material)=>{
          const o=new T.Mesh(cube,material)
          o.position.set(x,y,0);o.scale.set(w,h,d);o.userData.glass=material===glass;m.add(o)
        }
        if(l.z>0)strip(0,1.35,1.48,2.54,.028,glass)
        else {
          // Two opaque contrast bands replace narrow glass strips. Both
          // faces follow the same leaf and no separate collision plane.
          for(const [lo,hi] of [[.08,.91],[.963,1.48],[1.533,2.62]])
            strip(0,(lo+hi)/2,1.48,hi-lo,.028,glass)
          for(const h of [.91,1.48]){
            strip(0,h+.013,1.48,.026,.032,trim)
            strip(0,h+.0395,1.48,.027,.032,frost)
          }
        }
        for(const a of [-1,1]){
          strip(a*.77,1.35,.06,2.7,.094,trim)
          strip(0,1.35+a*1.31,1.48,.08,.094,trim)
        }
      }
      parent.addEventListener('removed',function clear(){
        parent.removeEventListener('added',cover)
        parent.removeEventListener('removed',clear);rain.delete(root)
        for(const l of leaves)if(l.mesh?.parent===root)l.mesh=null
        for(const item of dispose)item.dispose()
      })
      return true
    }}
  return {...api,prepare:()=>update(true)}
  }
  // Only accepted street groups can become the live walk and door owner.
  const initial=build(),stages=new WeakMap()
  let first=initial,live,building
  const api={...initial,
    get plans(){return (live??initial).plans},
    tickEntry(){live?.tickEntry()},
    mapAt(...args){return live?.mapAt(...args)},
    blockedAt(...args){return live?.blockedAt(...args)??false},
    walkAt(...args){return live?.walkAt(...args)},
    interior(host,kit){
      const group=kit.parent,next=first??build()
      first=null
      building=next
      stages.set(group,next)
      next.interior(host,kit)
      function accept(){
        if(!group.parent||!kit.store||!kit.offset)return
        next.prepare()
        live=next
      }
      group.addEventListener('added',accept)
      group.addEventListener('removed',function retire(){
        group.removeEventListener('added',accept)
        group.removeEventListener('removed',retire)
        stages.delete(group)
        if(live===next)live=null
        if(building===next)building=null
      })
      if(group.parent)accept()
    },
    roof(...args){return (building??live??initial).roof(...args)},
    drawElevation(host,kit){return stages.get(kit.parent)?.drawElevation(host,kit)??true}
  }
  const rim=rings.map(r=>r.map(world))
  const cell=cells.find(c=>c.houses.includes(core))
  cell.houses.push({...handmade,x:X,z:Z,rim,size:835*k*k,radius:30*k,height:H+.305,lift:0,shape:'flat',
    pitched:false,unknown:false,colour:silver,tile:metal,name,anchor:door,campusArt:api})
  // Subsequent supplemental building outlines can otherwise re-fill the lobby.
  ;(data.artFootprints??=[]).push((x,z)=>inside(outer,...local(x,z)))
}
