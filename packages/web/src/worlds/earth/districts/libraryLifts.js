// Public stops from libraryPlans. Cabin dimensions, wood, brass, panel and
// door timing are estimates. Cars and landing doors share one instance batch.
import {G as localGame,on} from '../../../core.js'
import {defaultLiftBanks} from '../../../maps/submaps/liftReview.js'

// Estimated rider feedback only for these Seattle office banks.
// Stop IDs, actual served levels and movement still come from the host.
const seattleOffice=new Set(['doppler-car','summit-long-lift','frontier-high','reinvent-plaza-office',
 'day1-3-car--6','day1-3-car--2','day1-3-car-2','day1-3-car-6'])

export function installLifts({fittedJambs=false,G=localGame,T,root,wall,box,zone,plaque,inset=0,brass=0x876039,iron=0x393633,oak=0xb57339,stone=0xcabca6,base,plans,liftBanks=defaultLiftBanks(plans)}){
 const cars=[],parts=[],pose=new T.Object3D()
 for(const b of liftBanks){
  const levels=b.levels.map(id=>plans.find(p=>p.id===id))
  const descending=[...levels].sort((a,b)=>b.y-a.y)
  const low=descending.at(-1).y,high=descending[0].y+3.65,d=b.dir,z=b.z
  zone(b.zone||'Public lift '+b.id)
  for(const x of b.xs){
   const car={x,z,d,b,levels,landing:levels[0],y:levels[0].y,open:0,target:null,riding:false}
   if(seattleOffice.has(b.id))car.keys=new Map()
   if(b.singleTrip&&b.xs.length===1){
    const t=b.singleTrip
    const landing=levels.find(p=>p.id===t.from)
    const target=t.to==null?null:levels.find(p=>p.id===t.to)
    if(!landing||(t.to!=null&&!target))throw new Error('Unknown lift stop')
    car.landing=landing;car.target=target;car.y=t.y
    car.riding=t.riding;car.open=t.open;car.protectClosing=t.protectClosing
   }
   cars.push(car)
   const mid=z-d*1.275
   for(const sign of [-1,1]){
    wall(x+sign*1.44,low,mid,.12,high-low,2.55,stone)
    // Separate landing and car skins leave the two sliding leaves a pocket.
    // The landing skin keeps the original outer face and doorway width.
    // One continuous return around the leaf pocket. Its visible faces
    // and contact share the same opening, lobby and cabin limits.
    if(fittedJambs)wall(x+sign*1.11,low,z-d*.045,.66,high-low,.23,iron)
    else{
     wall(x+sign*1.11,low,z+d*.055,.66,high-low,.03,iron)
     box(x+sign*1.11,(low+high)/2,z-d*.145,.66,high-low,.03,iron)
    }
   }
   // Optional second face at the lowest landing only. The full-height
   // shaft back stays solid everywhere above the door, including other stops.
   if(b.rearGround){
    const rear=car.rear=descending.at(-1)
    wall(x,low+2.56,z-d*2.49,2.8,high-low-2.56,.12,oak)
    for(const s of [-1,1]){
     if(fittedJambs)wall(x+s*1.09,low,z-d*2.435,.62,2.56,.23,oak)
     else wall(x+s*1.09,low,z-d*2.49,.62,2.56,.12,oak)
     parts.push({car,rear:true,s,x,y:1.27,z:z-d*2.38,w:.78,h:2.54,l:.045,color:0x867868})
     // Owner-supplied rear leaves can be untagged. Track by origin,
     // without changing their animation or the caller's records.
     const start=parts.length
     b.rearGround.leaf(parts,car,rear,s)
     car.rearLeaves??=new Set()
     for(let i=start;i<parts.length;i++)car.rearLeaves.add(parts[i])
    }
   }else wall(x,low,z-d*2.49,2.8,high-low,.12,oak)
   for(const [i,f] of descending.entries()){
    const y=f.y,next=i?descending[i-1].y:high
    box(x,(next+y+2.56)/2,z,1.56,next-y-2.56,.15,stone)
    for(const s of [-1,1]){
     // Butt the brass against the landing skin at .070. The former
     // .054 back put both materials on the same 16 mm of reveal.
     box(x+s*.825,y+1.28,z+d*.102,.09,2.56,.064,brass)
     parts.push({car,f,s,x,y:y+1.28,z,w:.78,h:2.56,l:.065,color:0x979b98})
    }
    box(x,y+2.6,z+d*.1,1.77,.09,.09,brass)
    if(plaque)box(x,y+2.9,z+d*.1,1.94,.44,.09,iron)
    plaque?.('LIFT   •   '+(b.labels?.[f.id]??f.id),x,y+2.9,z+d*.16,d===1?0:Math.PI,1.8)
    // Móz Designs, Amazon Block 20 elevator lobby. Approximate its
    // gold-gradient metal on the two narrow ground reveals, clear of gates.
    if(b.id==='reinvent-plaza-office'&&f.id==='G'){
     const gold=[0x73512e,0x926a39,0xb88e51,0xd4ac68,0xe0c28f]
     for(const side of [-1,1])for(const [n,tone] of gold.entries())
      box(x+side*1.145,y+.26+n*.51,z+d*.077,.51,.502,.012,tone)
    }
    box(x+1.09,y+1.2,z+d*.1,.18,.43,.08,brass)
    box(x+1.09,y+1.23,z+d*.149,.08,.08,.024,iron)
   }
   for(const s of [-1,1])parts.push({car,s,x,y:1.27,z:z-d*.09,w:.78,h:2.54,l:.045,color:0x867868})
   const cabin=(u,y,v,w,h,l,color)=>parts.push({car,x:x+u,y,z:mid+v*d,w,h,l,color})
   cabin(0,-.085,0,2.78,.17,2.55,0x867868)
   cabin(0,2.65,0,2.78,.13,2.5,0xeee1c4)
   if(!car.rear){
    cabin(0,1.29,-1.12,2.72,2.58,.11,oak)
    cabin(0,1,-1.02,2.3,.065,.075,brass)
   }
   for(const s of [-1,1]){
    cabin(1.32*s,1.29,0,.08,2.58,2.34,0xbfaa86)
    cabin(1.23*s,1,0,.07,.07,1.9,brass)
   }
   if(car.rear)cabin(1.235,1.44,-.68,.055,.68,.34,iron)
   else cabin(.93,1.44,-1.04,.34,.68,.055,iron)
   // The fifth button in a single column already misses the plate.
   // Keep both panel orientations, plate sizes and short banks intact.
   const n=levels.length,cols=n<=4?1:Math.ceil(Math.sqrt(n/2)),rows=Math.ceil(n/cols)
   const step=Math.min(.14,.30/cols,.60/rows),size=Math.min(.08,step*.76)
   for(let i=0;i<n;i++){
    const a=(i%cols-(cols-1)/2)*step
    const y=n<=4?1.65-i*.14:1.44+((rows-1)/2-Math.floor(i/cols))*step
    car.keys?.set(descending[i],parts.length)
    if(car.rear)cabin(1.19,y,-.68+a,.05,size,size,brass)
    else cabin(.93+a,y,-.99,size,size,.05,brass)
   }
  }
 }
 if(!cars.length)return {bind(){},prepareBind:()=>()=>{},singleTrip(){},tick(){},surface(){},stops:()=>[],dispose(){}}
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.53,metalness:.21}),parts.length)
 mesh.name='Public elevators'
 mesh.userData={glass:false,lightSource:false,estimated:true,detailTier:1}
 parts.forEach((p,i)=>mesh.setColorAt(i,new T.Color(p.color)))
 const keys=cars.filter(c=>c.keys)
 const idleKey=keys.length?new T.Color(brass):null,litKey=keys.length?new T.Color(0xffe596):null
 function draw(initial=false){
  // Recolor only when the indicated stop changes, using existing instances.
  for(const c of keys){
   const stop=c.target??c.landing
   if(stop===c.indicated)continue
   if(c.indicated)mesh.setColorAt(c.keys.get(c.indicated),idleKey)
   mesh.setColorAt(c.keys.get(stop),litKey)
   c.indicated=stop
   mesh.instanceColor.needsUpdate=true
  }
  const attr=mesh.instanceMatrix,data=attr.array
  let first=data.length,end=0
  parts.forEach(({car:c,f,s,x,y,z,w,h,l,rear,travel=.79,centre=.39},i)=>{
   const shift=s?s*(centre+((!f||f===c.landing)&&(!rear||c.rear===c.landing)?c.open*(fittedJambs&&travel===.79 ? .80:travel):0)):0
   // Keep the moving edge. Trim only material hidden behind the jamb
   // so it never crosses the 1.38 m shaft side into a neighboring car.
   const trim=fittedJambs&&s?Math.max(0,Math.abs(shift)+w/2-1.37):0
   const tx=x+shift-Math.sign(shift)*trim/2,ty=y+(f?0:c.y)
   if(initial){
    pose.position.set(tx,ty,z+inset)
    pose.scale.set(w-trim,h,l);pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix)
    return
   }
   // Pocket clipping also changes the X scale of sliding panels.
   const at=i*16+12
   if(fittedJambs&&s&&data[at-12]!==Math.fround(w-trim)){
    data[at-12]=w-trim
    first=Math.min(first,at-12);end=at+2
   }
   if(data[at]===Math.fround(tx)&&data[at+1]===Math.fround(ty))return
   data[at]=tx;data[at+1]=ty
   first=Math.min(first,at);end=at+2
  })
  if(!initial){
   if(!end)return
   // A culled bank can miss uploads. Carry forward one enclosing span.
   for(const r of attr.updateRanges){
    first=Math.min(first,r.start);end=Math.max(end,r.start+r.count)
   }
   attr.clearUpdateRanges()
   attr.addUpdateRange(first,end-first)
  }
  attr.needsUpdate=true
 }
 draw(true);mesh.computeBoundingSphere();mesh.boundingSphere.radius+=20;root.add(mesh)
 // Block the shaft at every landing except the stationary, open car.
 // Opening and closing run over the same swept rectangle. Include the
 // real moving panels as well as the stationary collision planes.
 function inSweep(span,dx,depth,pad){
  return dx<=span.half+pad&&depth>=span.lo-pad&&depth<=span.hi+pad
 }
 const plane=d=>({lo:d-.06,hi:d+.06})
 for(const c of cars){
  c.frontContact=plane(0)
  c.frontSweep={lo:-.06,hi:.06,half:.785}
  if(c.rear){
   const back=(c.z-c.b.rearGround.z)*c.d
   c.rearCab=plane(2.45)
   c.rearContact=plane(back)
   c.rearSweep={lo:Math.min(2.45,back)-.06,hi:Math.max(2.45,back)+.06,half:.785}
  }
 }
 for(const p of parts){
  if(!p.s)continue
  const c=p.car,outer=c.rearLeaves?.has(p),back=outer||p.rear
  const span=back?c.rearSweep:c.frontSweep
  const face=outer?c.rearContact:back?c.rearCab:c.frontContact
  const depth=(c.z-p.z-inset)*c.d
  face.lo=Math.min(face.lo,depth-p.l/2-.0175)
  face.hi=Math.max(face.hi,depth+p.l/2+.0175)
  span.lo=Math.min(span.lo,depth-p.l/2)
  span.hi=Math.max(span.hi,depth+p.l/2)
  if(fittedJambs)span.half=1.37
  else span.half=Math.max(span.half,Math.abs(p.x-c.x)+Math.abs(p.centre??.39)+Math.abs(p.travel??.79)+p.w/2)
 }
 // A partly parked panel still intrudes into the clear width.
 const passable=c=>fittedJambs?c.open===1:c.open>.93
 function syncGates(c,datum=base){
  // Rebinding replaces contacts, not the car. A retained open car may
  // have no animation tick to replay its current aperture.
  const open=passable(c)&&c.y===c.landing.y
  // An aperture that was passable stays protected while closing,
  // including the last nonzero increment. A closed or moving car
  // cannot acquire this state by proximity, rebind or destination.
  if(open)c.protectClosing=true
  else if(c.open===0||c.y!==c.landing.y)c.protectClosing=false
  if(c.backGates)for(const gate of c.backGates)gate.top=open&&c.landing===c.rear?datum+c.rear.y-.2:c.upper.top
  c.lower.top=open?datum+c.landing.y-.2:c.upper.top
  c.upper.lo=open?datum+c.landing.y+2.56:c.upper.top+1
 }
 function bind(add){
  for(const c of cars)bindCar(c,add,base)
 }
 function bindCar(c,add,datum){
   // The closed shaft remains solid between stops, including during travel.
   // Opted-in owners transform the complete local gate before indexing.
   // Interval adapters retain their exact nominal anchors and arity.
   const gate=(z,face)=>fittedJambs?
     add(c.x,c.z-c.d*(face.lo+face.hi)/2,face.hi-face.lo):add(c.x,z)
   if(c.rear)c.backGates=[gate(c.z-c.d*2.45,c.rearCab),gate(c.b.rearGround.z,c.rearContact)]
   c.lower=gate(c.z,c.frontContact);c.upper=gate(c.z,c.frontContact)
   c.lower.lo=datum+Math.min(...c.levels.map(f=>f.y))-.2
   c.upper.top=datum+Math.max(...c.levels.map(f=>f.y))+3.5
   syncGates(c,datum)
 }
 // Detached builds may fail. Only the accepted parent may switch the live
 // datum and gates. All owner solids are already indexed before acceptance.
 function prepareBind(add,y){
  const bindings=cars.map(c=>{
   const copy={...c}
   bindCar(copy,add,y)
   return copy
  })
  return ()=>{
   base=y
   cars.forEach((c,i)=>{
    const q=bindings[i]
    if(c.rear)c.backGates=q.backGates
    c.lower=q.lower;c.upper=q.upper
    syncGates(c)
   })
  }
 }
 let active=null,panel=null,offMode=null,prefix='',until=0
 // Use the posted stop, not the internal ID (Gardner 1 is A, Koshland 2 is Entry).
 function stopRows(c){
  const rows=[...c.levels].sort((a,b)=>b.y-a.y).map(f=>{
   const label=String(c.b.labels?.[f.id]??f.id)
   const name=label.trim().toUpperCase().replace(/^(?:LEVEL|FLOOR)\s+/,'')
   const floor=name.match(/^F?(\d+)\b/)?.[1]
   const basement=name.match(/^(?:B(?:ASEMENT)?\s*|[-−])(\d+)\b/)?.[1]
   const letter=name.match(/^[A-Z]\d*\b/)?.[0]||name[0]
   const code=basement?'B'+basement:floor==='0'?'G':floor||letter
   return {f,label,code}
  })
  // Reserve real labels before assigning fallbacks. Keep assignments stable
  // between landings, leaving O, standalone zero, chat tools and Map alone.
  const reserved=new Set(rows.map(row=>row.code)),used=new Set()
  let next=1
  for(const row of rows){
   if(!/^[1-9A-Z]\d*$/.test(row.code)||/^[HMOV]/.test(row.code)||used.has(row.code)){
    while(reserved.has(String(next)))next++
    row.code=String(next++)
   }
   used.add(row.code)
  }
  return rows
 }
 function available(){
  return G.mode==='play'&&!G.menu&&!G.uiHold&&!G.dialogue?.active
 }
 function mountPanel(){
  document.body.append(panel)
  // The map can pause room ticks before the car has a chance to hide.
  offMode=on('mode:changed',hide)
 }
 function hide(){
  offMode?.();offMode=null
  panel?.remove();panel=null;active=null;prefix='';until=0
  window.removeEventListener('keydown',key,true)
 }
 function go(f){
  const c=active
  if(!c||c.target||c.landing===f||!passable(c)||c.y!==c.landing.y||!available())return
  c.target=f;c.riding=true;hide()
 }
 function key(e){
  if(!active||!available()||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||
     e.target?.closest?.('input,textarea,select,[contenteditable],[role="textbox"],[role="dialog"]')){
   prefix=''
   return
  }
  const choices=[...panel.querySelectorAll('button:enabled[data-stop]')]
  if(/^[a-z0-9]$/i.test(e.key)){
   const now=performance.now(),letter=e.key.toUpperCase()
   // A held key must not erase the first part of B1 or count twice in 11.
   if(e.repeat)return
   const code=(now<until?prefix:'')+letter
   const matches=choices.filter(button=>button.dataset.stop.startsWith(code))
   if(!matches.length){
    prefix=''
    return
   }
   e.preventDefault();e.stopImmediatePropagation()
   const exact=matches.find(button=>button.dataset.stop===code)
   if(exact&&matches.length===1)exact.click()
   else{
    prefix=code;until=now+1200
    if(exact)exact.focus()
   }
   return
  }
  const pending=prefix
  prefix=''
  if(!choices.length||!['ArrowUp','ArrowDown','Enter'].includes(e.key))return
  const index=choices.indexOf(document.activeElement)
  if(e.key==='Enter'&&index<0)return
  e.preventDefault();e.stopImmediatePropagation()
  if(e.key==='Enter'){
   if(!e.repeat&&(!pending||pending===choices[index].dataset.stop))choices[index].click()
   return
  }
  const next=e.key==='ArrowDown'?index+1:index<0?choices.length-1:index-1
  choices[(next+choices.length)%choices.length].focus()
 }
 function status(text){
  if(!text){if(panel)hide();return}
  if(active)hide()
  if(!panel){
   panel=document.createElement('div')
   panel.setAttribute('role','status')
   panel.style.cssText='position:fixed;z-index:50;bottom:23%;left:50%;transform:translateX(-50%);width:max-content;max-width:90vw;background:#1d2833eb;color:white;padding:10px 14px;border-radius:12px;font:600 14px system-ui;pointer-events:none'
   mountPanel()
  }
  if(panel.textContent!==text)panel.textContent=text
 }
 function show(c){
  if(active===c)return
  hide();active=c
  panel=document.createElement('div')
  G.sys.input?.exitPointerLock?.()
  panel.style.cssText='position:fixed;z-index:50;bottom:23%;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;gap:7px;width:max-content;min-width:min(180px,88vw);max-width:92vw;max-height:65dvh;overflow-y:auto;overscroll-behavior:contain;padding:6px;font:600 15px system-ui;pointer-events:auto;touch-action:pan-y'
  const bankName=(typeof c.b.name==='string'&&c.b.name.trim())||
    (c.b.id==='reinvent-plaza-office'?'Amazon re:Invent':'')
  panel.setAttribute('role','group')
  panel.setAttribute('aria-label',bankName?bankName+' elevator':'Elevator')
  panel.className='lift-stops'
  const rows=stopRows(c)
  for(const {f,label,code} of rows){
   const button=document.createElement('button')
   button.type='button';button.disabled=f===c.landing
   button.className='dlg-choice'
   button.textContent=label
   button.style.cssText='flex:none;min-height:44px;justify-content:space-between;border:0;touch-action:pan-y;cursor:pointer;overflow-wrap:anywhere;font-family:var(--f-body,system-ui)'
   if(button.disabled){
    button.setAttribute('aria-current','location')
    button.style.cssText+=';color:#ffe09b;box-shadow:inset 0 0 0 2px currentColor;cursor:default'
   }else{
    // For 1 and 10, typing 1 focuses the first row. Enter commits it.
    const confirm=rows.some(r=>r.f!==c.landing&&r.code!==code&&r.code.startsWith(code))
    button.dataset.stop=code
    if(code.length===1&&!confirm)button.setAttribute('aria-keyshortcuts',code)
    const hint=document.createElement('kbd')
    if(button.hasAttribute('aria-keyshortcuts'))hint.setAttribute('aria-hidden','true')
    hint.textContent=confirm?code+' ↵':code
    hint.style.cssText='margin-left:auto;flex:none;min-width:22px;padding:2px 5px;border-radius:6px;box-shadow:inset 0 0 0 1px currentColor;color:var(--world-gold,#ffe09b);font:700 14px/18px var(--f-body,system-ui);text-align:center;white-space:nowrap'
    button.append(hint)
    button.onclick=()=>go(f)
   }
   panel.append(button)
  }
  for(const event of ['pointerdown','touchstart','click'])panel.addEventListener(event,e=>e.stopPropagation())
  mountPanel();window.addEventListener('keydown',key,true)
  const current=panel.querySelector('button:disabled')
  if(current)panel.scrollTop=current.offsetTop-(panel.clientHeight-current.offsetHeight)/2
 }
 function tick(x,z,y,inside,stacks,annex){
  let dirty=false,menu=null,hint=''
  const dt=Math.min(.06,G.time.dt||0)
  for(const c of cars){
   const dx=Math.abs(x-c.x),depth=(c.z-z)*c.d
   const near=inside&&dx<1.48&&depth> -2.4&&(depth<2.5||c.rear&&depth<4.9&&Math.abs(y-c.rear.y)<1.1)&&(c.b.stacks==null||c.b.stacks===stacks)
   const within=near&&dx<1.32&&depth>.32&&depth<2.43
   // depth increases into the car. Draw applies inset along local +Z,
   // with signed panel offsets included in the swept bounds.
   const shape=G.player?.shape??localGame.player?.shape
   const clearance=Math.max(.4,shape?.r||0)+.0175
   const occupied=inside&&c.protectClosing&&c.open>0&&c.y===c.landing.y&&
     (c.b.stacks==null||c.b.stacks===stacks)&&y<c.y+2.56&&
     y+Math.max(1.65,shape?.h||0)>c.y-.2&&
     (inSweep(c.frontSweep,dx,depth,clearance)||c.rear&&c.rear===c.landing&&
       inSweep(c.rearSweep,dx,depth,clearance))
   // A selection may race a step back through the open doorway. Cancel
   // on any closing step while still at the original landing.
   if(occupied&&c.riding){c.riding=false;c.target=null}
   // Boarding needs clear space. Once moving, the entire cabin carries its rider,
   // including the edge beside the closed gate and the rear handrail.
   const aboard=passable(c)?within:near&&dx<1.38&&depth>0&&depth<2.43
   if(c.riding&&(!aboard||Math.abs(y-c.y)>2.5)){
    c.riding=false
    if(c.y===c.landing.y)c.target=null
   }
   const here=near&&c.levels.find(f=>Math.abs(y-f.y)<1.1)
   if(!c.target&&here&&here!==c.landing)c.target=here
   const open=occupied||(!c.target&&here===c.landing)||(!c.riding&&depth>-.5&&near&&here===c.landing)
   const next=Math.min(1,Math.max(0,c.open+(open?1:-1)*dt*1.95))
   if(next!==c.open){
    c.open=next;dirty=true
    syncGates(c)
   }
   if(c.target&&c.open===0){
    const delta=c.target.y-c.y,step=Math.sign(delta)*Math.min(Math.abs(delta),dt*(c.b.speed??2.25))
    c.y+=step;dirty=true
    if(c.riding){
     G.player.pos.y=base+c.y;G.player.vel.y=0
    }
    if(Math.abs(delta)<=Math.abs(step)){
     c.y=c.target.y;c.landing=c.target;c.target=null
     if(c.riding)annex?.arrive?.(c.landing.id,c.b)
     c.riding=false
    }
   }
   if(near&&available()){
    if(c.riding&&c.target){
     const label=c.b.labels?.[c.target.id]??c.target.id
     const custom=c.b.rideStatus?.(c.y,c.landing,c.target,label)
     hint=custom??('Lift to '+label)
     if(custom==null&&c.keys&&c.target.y!==c.landing.y){
      // Based on the actual car, including express travel across unserved floors.
      const rise=c.target.y-c.landing.y
      const progress=Math.floor((c.y-c.landing.y)/rise*10)*10
      hint+=(rise>0?'  ↑  ':'  ↓  ')+progress+'%'
     }
    }
    else if(here&&dx<1.1){
     if(c.target)hint='Lift called'
     else if(!passable(c))hint='Doors opening'
     else if(within&&depth>.48&&!occupied)menu=c
     else hint='Step inside to choose a floor'
    }
   }
  }
  if(dirty)draw()
  if(menu)show(menu);else status(hint)
 }
 // Scalar state only. No live gate, old store, mesh or plan references.
 function singleTrip(){
  if(cars.length!==1)return
  const [c]=cars
  return {from:c.landing.id,to:c.target?.id,y:c.y,riding:c.riding,
    open:c.open,protectClosing:c.protectClosing}
 }
 function ridingFrom(x,z){
  return cars.find(c=>c.riding&&Math.abs(x-c.x)<1.38&&(c.z-z)*c.d>0&&(c.z-z)*c.d<2.43)?.landing
 }
 function surface(x,z,stacks,feet){
  for(const c of cars){
   if(stacks!=null&&c.b.stacks!=null&&stacks!==c.b.stacks)continue
   // Arrival clears riding before the doors reopen. Keep the stationary
   // cabin under aligned feet during that interval. Gate contacts still
   // block crossing, and a moving empty car never picks up a passenger.
   if(feet!=null&&!c.riding){
    const gap=Math.abs(feet-c.y)
    if(c.target||gap>=1.1||(!passable(c)&&gap>.08))continue
   }
   if(Math.abs(x-c.x)<1.43&&(c.z-z)*c.d>0&&(c.z-z)*c.d<2.53)return c.y
  }
 }
 // Report only mounted hardware, never infer physical support from the map.
 function stops(){
  return cars.flatMap(c=>c.levels.map(f=>({
   id:c.b.id,floor:f.id,x:c.x,z:c.z,y:f.y,dir:c.d,
   mounted:mesh.parent===root,gate:!!(c.lower&&c.upper&&c.lower!==c.upper&&c.lower.lo<=base+f.y&&c.upper.top>=base+f.y+2.5),levels:c.levels.map(level=>level.id)
  })))
 }
 return {bind,prepareBind,singleTrip,tick,surface,stops,ridingFrom,dispose:hide}
}

// One per visit owner. Streets builds one detached replacement at a time,
// then either rejects it or removes the old group before adding the new one.
// Only the moving unit can be shared. Every mount owns its contacts and UI data.
export function liftMounts(){
 let current,pending
 function stage(next,accept,release){
  const {parent,store,root,unit}=next
  if(pending)throw new Error('Concurrent lift replacement')
  pending=next
  function attach(){
   parent.removeEventListener('added',attach)
   if(pending!==next||parent.userData.climb!==store)return
   pending=undefined
   if(unit.rig.parent!==root)root.add(unit.rig)
   accept()
   current=next
   accept=null
  }
  function remove(){
   parent.removeEventListener('added',attach)
   parent.removeEventListener('removed',remove)
   if(pending===next)pending=undefined
   const owned=current===next
   if(owned)current=undefined
   if(unit.rig.parent===root){
    if(pending?.unit===unit)unit.rig.removeFromParent()
    else{
     unit.lift.dispose()
     // Streets disposes InstancedMesh itself after this callback.
     unit.rig.traverse(m=>{if(m.isInstancedMesh){m.geometry.dispose();m.material.dispose()}})
    }
   }
   release(owned)
  }
  parent.addEventListener('removed',remove)
  parent.addEventListener('added',attach)
  if(parent.parent)attach()
 }
 return {get current(){return current},has:parent=>pending?.parent===parent||current?.parent===parent,stage}
}
