// map-ref: wellesley-walsh-alumnae-hall • 4946/6063 • north arrival
// https://www.fisherdachs.com/portfolio/wellesley-college-barstow-stage-at-alumnae-hall/
// https://sladenfeinstein.com/index.php/projects/details/wellesley-college
// College Access Map 2026 B/C2, Davis circle. Ground floor only.
// The glassed-in arcade opens onto the inner lobby. No auditorium or
// lower ballroom route. Bay spacing, seats, door operation and depth fitted.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../benches.js'
const id='wellesley-walsh-alumnae-hall',name='Diana Chapman Walsh Alumnae Hall'
const stone='#d9c5a7',brick='#8b4937',wood='#824930',brass='#9f743d',green='#394b47'
const H=5.1,B=15.5,D=7,track=-.63,gap=1.12,sides=[-1,1]
export function apply(data,frame,key,i,j){
 if(i!==4946||j!==6063)return
 const [a,b]=frame.position(42.2948221,-71.31002155)
 const found=[]
 for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.authored||h.protected||h.campusArt||h.model||h.profile||h.lift||h.part||h.tiered||h.residence||h.rim?.length!==1)continue
   const r=h.rim[0]
   if(r.length!==14)continue
   const edge=r.findIndex(([x,z],k)=>{
     const [u,v]=r[(k+1)%14]
     return Math.hypot((x+u)/2-a,(z+v)/2-b)<.65&&Math.abs(x-u+31.36)<.45&&Math.abs(v-z-7.95)<.45
   })
   if(edge!==-1)found.push({h,r,edge})
 }
 if(found.length!==1)return
 const {h,r,edge}=found[0],[x,z]=r[edge],[u,v]=r[(edge+1)%14]
 const X=(x+u)/2,Z=(z+v)/2,L=Math.hypot(x-u,z-v),C=(x-u)/L,S=(v-z)/L,yaw=Math.atan2(S,C)
 const at=(a,d)=>[X+a*C+d*S,Z-a*S+d*C],local=(p,q)=>[(p-X)*C-(q-Z)*S,(p-X)*S+(q-Z)*C]
 for(const [k,A,F] of [[3,-23.9,-3.51],[4,-23.89,-34.05],[9,27.76,-29.83],[13,15.85,-3.11]]){
   const [s,t]=local(...r[(edge+k)%14])
   if(Math.hypot(s-A,t-F)>.55)return
 }
 // The fixed 2.24 m opening is unchanged. Park each 1.12 m panel
 // behind its guard with > one standard body diameter between end poses.
 const travel=1.96,pocket=travel+.07,railSpan=2*(gap+pocket),skin=.036
 const door={id:id+'-north',x:X,z:Z,width:2*gap,length:2*gap,normal:yaw,primary:true,thresholdDepth:4}
 const rooms=[{name:'North arcade',kind:'hall',x:-B,z:-3.3,w:2*B,d:3.3},
  {name:'Auditorium foyer 200A',kind:'room',x:-B,z:-D,w:2*B,d:D-3.3}]
 const inside=(a,d)=>Math.abs(a)<=B&&d>=-D&&d<=0
 const paved=(a,d)=>Math.abs(a)<=3&&d>=0&&d<=4
 const doors=[[0,track,2*gap,0]],windows=[],furniture=[],obstacles=[],fixed=[],parts=[],glass=[],lamps=[]
 const plan={building:id,revision:2,id:'1',floorLabel:'Main floor',partial:true,estimated:true,y:0,
  rooms,doors,windows,furniture,features:[{id:door.id,kind:'exit',name:'North entrance',publicEntry:true,outdoors:true,x:0,z:track,to:[]}]}
 const put=(a,y,d,w,r,t,color)=>parts.push([a,y,d,w,r,t,color])
 function stop(a,d,w,t,lo,hi,kind='wall'){
   fixed.push([a,d,w,t,lo,hi,kind])
   if(lo<2)obstacles.push([a,lo,d,w,hi-lo,t])
 }
 function wall(a,d,w,t,color){
   put(a,H/2,d,w,H,t,color);stop(a,d,w,t,0,H)
 }
 wall(0,-D-.1,2*B+.4,.2,'#ddb477')
 for(const k of sides)wall(k*(B+.1),-D/2,.2,D,stone)
 const pitch=4.32,R=1.54,spring=2.95
 // North limestone arcade and the earlier inner line of piers.
 for(let n=-3;n<=3;n++){
   const a=n*pitch
   doors.push([a,-3.3,2*R,0])
   for(const d of [-.24,-3.3]){
     const t=d===-.24?.48:.42
     stop(a,d,2*R,t,spring,H,'roof')
     for(const k of sides){
       put(a+k*(R+.08),spring/2,d,.16,spring,t+.04,stone)
       put(a+k*(R+.13),.18,d,.26,.36,t+.12,'#c4ac89')
       put(a+k*(R+.13),spring-.08,d,.26,.16,t+.12,stone)
     }
   }
   if(n){
     glass.push([a,spring/2,-.2,2*R,spring])
     stop(a,-.2,2*R,.12,0,spring)
     windows.push({x:a,z:-.2,width:2*R})
     put(a,spring/2,-.2,.065,spring,.105,brass)
     put(a,.11,-.2,2*R,.22,.14,stone)
   }else{
     for(const k of sides){
       const m=k*(gap+R)/2
       glass.push([m,spring/2,-.2,R-gap,spring])
       stop(m,-.2,R-gap,.14,0,spring,'smooth')
       put(k*(gap+.034),spring/2,-.2,.068,spring,.14,brass)
       // Guard the opening sweep on its room side. The clear fixed screen
       // and the limestone return leave no occupiable pocket behind a leaf.
       glass.push([k*(gap+pocket/2),1.25,-.745,pocket,2.5])
       stop(k*(gap+pocket/2),-.745,pocket,.078,0,2.5,'smooth')
       put(k*(gap+.025),1.25,-.745,.05,2.5,.078,brass)
       put(k*(gap+pocket-.025),1.25,-.745,.05,2.5,.078,brass)
       windows.push({x:m,z:-.2,width:R-gap})
     }
     put(0,2.55,-.2,2*gap,.1,.14,brass)
     glass.push([0,2.775,-.2,2*gap,.35])
     stop(0,-.2,2*gap,.14,2.5,spring,'roof')
     put(0,2.56,track,railSpan,.12,.14,brass)
     stop(0,track,railSpan,.14,2.5,2.62,'roof')
   }
   put(a,spring,-.2,2*R,.1,.14,brass)
   if(n%2===0){
     lamps.push([a,-1.73],[a,-4.96])
     for(const d of [-1.73,-4.96]){
       put(a,H-.34,d,.032,.68,.032,brass)
       for(const y of [H-.68,H-1.15])put(a,y,d,.35,.05,.35,brass)
       for(const k of sides)for(const l of sides)put(a+k*.143,H-.915,d+l*.143,.022,.47,.022,brass)
     }
   }
 }
 for(let n=-4;n<=3;n++){
   const lo=n===-4?-L/2:n*pitch+R,hi=n===3?L/2:(n+1)*pitch-R
   for(const d of [-.24,-3.3]){
     const w=hi-lo,t=d===-.24?.48:.42
     wall((lo+hi)/2,d,w,t,d===-.24?brick:stone)
     if(d===-.24)for(let j=1;j<24;j++)put((lo+hi)/2,j*.21,.005,w-.32,.012,.012,'#bb8060')
   }
 }
 const seats=[-2,-1,1,2].map(n=>[pitch*n,-6.48,1.86,.5])
 for(const [a,d,w,t] of seats){
   furniture.push([a,d,w,t]);stop(a,d,w,t,0,.46)
   for(const k of sides)put(a+k*.71,.19,d,.09,.38,.44,wood)
   for(let n=-1;n<=1;n++)put(a,.42,d+n*.167,w,.08,.166,wood)
 }
 for(let n=-12;n<=12;n++)put(n*1.2,.002,-3.5,.012,.004,7,'#bfb7a9')
 for(const d of [-.91,-2.81,-3.81,-5.93])put(0,.003,d,2*B,.006,.078,green)
 const leaves=sides.map(k=>{
   const obstacle=[k*gap/2,0,track,gap,2.5,2*skin]
   const index=obstacles.length
   obstacles.push(obstacle)
   return {k,obstacle,index}
 })
 const mounted=new WeakMap()
 let floor,origin,grid,terrain,slide=0,last=0
 // Work in the very same frame as both leaf meshes and store contacts.
 function occupant(){
   const player=G.player,p=player?.pos
   if(!origin||!p)return null
   const y=p.y-origin.y-floor
   if(y>2.5||y+(player.shape?.height??1.85)<0)return null
   const [a,d]=local(p.x-origin.x,p.z-origin.z)
   return {a,d,r:player.shape?.r??.4}
 }
 function nearby(p){
   return p&&Math.abs(p.a)<gap+pocket+p.r+.5&&Math.abs(p.d-track)<3.35
 }
 // In mirrored leaf coordinates the union over a translation is exactly
 // [min offset, max offset + panel width] × [track-skin, track+skin].
 // A zero-length sweep is a stationary pose, used only during binding.
 function clear(p,from,to){
   if(!p)return true
   const low=travel*Math.min(from,to),high=travel*Math.max(from,to)+gap
   const dz=Math.max(0,Math.abs(p.d-track)-skin)
   for(const k of sides){
     const x=p.a*k,dx=Math.max(0,low-x,x-high)
     if(dx*dx+dz*dz+1e-8<p.r*p.r)return false
   }
   return true
 }
 function sync(l){
   const a=l.k*(gap/2+slide*travel)
   l.obstacle[0]=a
   mapStops[l.index][0]=a
   if(l.node)l.node.position.x=a
   if(l.hit){
     const [p,q]=at(a,track)
     l.hit.x=p+origin.x;l.hit.z=q+origin.z
   }
 }
 function tickEntry(){
   if(!origin)return
   const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
   if(dt<.003)return
   last=now
   const p=occupant(),goal=nearby(p)?1:0
   if(slide===goal||!clear(p,slide,goal))return
   // Limit linear travel even after a stalled frame or reversal.
   const delta=dt*(goal?4.7:2.35)/travel
   slide=goal?Math.min(1,slide+delta):Math.max(0,slide-delta)
   leaves.forEach(sync)
 }
 function level(a,d){
   const i=Math.min(11,Math.max(0,Math.floor((a+3)*2))),j=Math.min(7,Math.max(0,Math.floor(d*2)))
   const u=2*(a+3)-i,v=d*2-j,A=grid[j][i],B=grid[j][i+1],C=grid[j+1][i+1],D=grid[j+1][i]
   return u>=v?A*(1-u)+B*(u-v)+C*v:A*(1-v)+D*(v-u)+C*u
 }
 // The shared frontage renderer places window ink at -1.
 const shift=-.8,mark=p=>({...p,z:p.z+shift}),rect=([x,z,w,t])=>[x,z+shift,w,t]
 const shown={...plan,rooms:rooms.map(mark),doors:doors.map(rect),windows:windows.map(mark),
   furniture:furniture.map(rect),features:plan.features.map(mark)}
 const mapStops=obstacles.map(([x,y,z,w,h,t])=>[x,y,z+shift,w,h,t])
 const art={id,name,door,plans:[shown],components:lamps.map(([x,z],n)=>({
     id:'lantern-'+n,glass:false,lightSource:true,light:{position:[x,H-.915,z],floorId:'1',kind:'lamp',control:'always',groupId:id,color:'#ffdfad'}})),
   entryId:door.id,approach:4,pitch:-.06,tickEntry,
   splitContact(n){return n===edge},
   paved(p,q){return paved(...local(p,q))},
   blockedAt(p,q){
     const [a,d]=local(p,q)
     if(!inside(a,d)){
       if(d>=0||d< -40||Math.abs(a)>32)return false
       let inRing=false
       for(let n=0,k=r.length-1;n<r.length;k=n++){
         const [x,z]=r[n],[u,v]=r[k]
         if((z>q)!==(v>q)&&p<x+(u-x)*(q-z)/(v-z))inRing=!inRing
       }
       return inRing
     }
     return obstacles.some(([x,,z,w,,t])=>Math.abs(a-x)<=w/2&&Math.abs(d-z)<=t/2)
   },
   walkAt(p,q){
     if(floor==null)return
     const [a,d]=local(p,q)
     if(inside(a,d))return floor
     if(paved(a,d))return level(a,d)
   },
   mapAt(p,q,y){
     if(floor==null||!Number.isFinite(y))return
     const [a,d]=local(p,q),feet=y+terrain(X,Z)-floor
     if(!inside(a,d)||d>track||feet<-.55||feet>2.6)return
     return {id:'1',name,plans:[shown],room:rooms[d< -3.3?1:0].name,obstacles:mapStops,x:a,z:d+shift,planAngle:-yaw,outline:true}
   },
   interior(b,{ground,store,offset,solid,tri}){
     const sample=(a,d)=>ground(...at(a,d))
     let sill=sample(0,0)+.06
     for(let a=-B;a<=B;a+=.5)for(let d=-D;d<=0;d+=.5)sill=Math.max(sill,sample(a,d)+.04)
     const rows=Array.from({length:9},(_,j)=>Array.from({length:13},(_,i)=>{
       const g=sample(i/2-3,j/2)+.014
       return j?Math.max(g,sill+(g-sill)*j/8):sill
     }))
     const point=(i,j)=>{const [p,q]=at(i/2-3,j/2);return [p,rows[j][i],q]}
     for(let j=0;j<8;j++)for(let i=0;i<12;i++){
       const A=point(i,j),B=point(i+1,j),C=point(i+1,j+1),D=point(i,j+1),tone=(i+j)%2?'#bcafa1':'#c4b6a6'
       tri(A,D,C,tone);tri(A,C,B,tone)
     }
     b.doors.push({...door,y:sill})
     if(!store||!offset)return
     mounted.set(b,offset)
     origin=offset;floor=sill;terrain=ground;grid=rows;door.y=floor
     function hit(a,d,w,t,lo,hi,kind,extra){
       const [p,q]=at(a,d)
       return store.add(solid(offset.x+p,offset.z+q,w/2,t/2,yaw,offset.y+floor+lo,offset.y+floor+hi,kind,extra))
     }
     for(const [a,d,w,t,lo,hi,k] of fixed)hit(a,d,w,t,lo,hi,k,k==='smooth'?{noGrip:true}:undefined)
     hit(0,-D/2,2*B,D,-.22,0,'roof')
     hit(0,-D/2,2*B,D,H,H+.2,'roof')
     hit(0,-.22,L,.44,H,b.base+b.height-floor,'wall')
     hit(0,-.22,L,.44,-9,-.22,'wall')
     // Preserve a clear partial pose. If the old pose would spawn a
     // panel on the guest, choose a clear stationary endpoint BEFORE
     // creating contacts. Never force an open pose into the side pocket.
     const guest=occupant()
     if(!clear(guest,slide,slide)){
       if(clear(guest,1,1))slide=1
       else if(clear(guest,0,0))slide=0
     }
     last=performance.now()
     for(const l of leaves){
       l.hit=null;sync(l)
       l.hit=hit(l.obstacle[0],track,gap,2*skin,0,2.5,'smooth',{noGrip:true,sweepRadius:travel+gap/2+.1})
     }
   },
   wall(b,{x,z,u,v,l,wall,box}){
     if(l>1)box((x+u)/2,wall-.23,(z+v)/2,l,.32,.38,-Math.atan2(v-z,u-x),stone)
   },
   roof(){return null},
   drawElevation(b,{i,box,parent,T,base,top}){
     if(i!==edge)return false
     const y=floor??(base+.16)
     function block(a,h,d,w,r,t,color){
       const [p,q]=at(a,d)
       box(p,y+h,q,w,r,t,yaw,color)
     }
     block(0,-4.61,-.23,L,8.78,.46,brick)
     block(0,-.11,-D/2,2*B,.22,D,'#d4cbb8')
     block(0,H+.1,-D/2,2*B,.2,D,stone)
     const upper=top-y-H
     if(upper>0)block(0,H+upper/2,-.24,L,upper,.48,brick)
     for(const k of [H+.08,H+.33])block(0,k,.04,L,.15,.24,stone)
     for(const p of parts)block(...p)
     const root=new T.Group()
     root.position.set(X,y,Z);root.rotation.y=yaw;parent.add(root)
     const unit=new T.BoxGeometry(),pane=new T.MeshPhongMaterial({color:0xb9d3d5,transparent:true,opacity:.21,depthWrite:false,shininess:55,side:T.DoubleSide})
     const metal=new T.MeshLambertMaterial({color:brass}),trim=new T.MeshLambertMaterial({color:stone})
     const glow=new T.MeshBasicMaterial({color:0xffe4ad})
     function add(owner,g,m,a,h,d,k){
       const obj=new T.Mesh(g,m)
       obj.position.set(a,h,d);owner.add(obj)
       Object.assign(obj.userData,{componentId:id+'/'+k,glass:m===pane,lightSource:m===glow,estimated:true})
       return obj
     }
     function cub(owner,m,a,h,d,w,r,t,k){
       const mesh=add(owner,unit,m,a,h,d,k)
       mesh.scale.set(w,r,t)
       return mesh
     }
     // Solid spandrel above a true semicircular void. No wall across a light.
     const shape=new T.Shape()
     shape.moveTo(-R,0);shape.absarc(0,0,R,Math.PI,0,true)
     shape.lineTo(R,H-spring);shape.lineTo(-R,H-spring);shape.closePath()
     const arch=new T.ExtrudeGeometry(shape,{depth:.42,bevelEnabled:false,curveSegments:16})
     const fan=new T.CircleGeometry(R,32,0,Math.PI)
     for(let n=-3;n<=3;n++){
       const a=n*pitch
       for(const d of [-.24,-3.3])add(root,arch,trim,a,spring,d-.21,'arch-'+n+'-'+d)
       add(root,fan,pane,a,spring,-.2,'fanlight-'+n)
       for(const k of [-1,0,1]){
         const q=k*Math.PI/4
         cub(root,metal,a+R*.5*Math.sin(q),spring+R*.5*Math.cos(q),-.2,.044,R,.075,'bar-'+n+'-'+k).rotation.z=-q
       }
     }
     glass.forEach(([a,h,d,w,r],n)=>cub(root,pane,a,h,d,w,r,.028,'fixed-'+n))
     const nodes=[],ownerOffset=mounted.get(b)
     for(const l of leaves){
       const node=new T.Group();root.add(node);nodes.push(node)
       node.position.set(l.obstacle[0],0,track)
       if(ownerOffset)l.node=node
       cub(node,pane,0,1.25,0,gap-.1,2.32,.03,'leaf-'+l.k)
       for(const k of sides){
         cub(node,metal,k*(gap/2-.025),1.25,0,.05,2.5,2*skin,'stile-'+l.k+'-'+k)
         cub(node,metal,0,1.25+k*1.205,0,gap-.1,.09,2*skin,'rail-'+l.k+'-'+k)
       }
     }
     lamps.forEach(([a,d],n)=>{
       cub(root,glow,a,H-.915,d,.266,.42,.266,'lantern-'+n)
       if(ownerOffset&&Math.abs(a)<1){
         const light=new T.PointLight(0xffdfad,33,9,2)
         light.position.set(a,H-1.2,d)
         Object.assign(light.userData,{componentId:id+'/light-'+n,lightSource:true,glass:false})
         root.add(light)
       }
     })
     const covers=G.sys.rainCovers??=new Map()
     if(ownerOffset){
       covers.set(root,[{x:0,z:-D/2,w:2*B,t:D,bottom:-.22,top:H+.2}])
       const offset=ownerOffset
       for(const [a,d,w] of seats){
         const room={get inside(){
           const p=G.player?.pos
           if(!p||Math.abs(p.y-offset.y-y)>.8)return false
           const [u,v]=local(p.x-offset.x,p.z-offset.z)
           return Math.abs(u-a)<w/2+.58&&v>=d-.04&&v<=d+1.45
         }}
         const [p,q]=at(a,d)
         addBench(parent,new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(w/2.78,.46/.52,1))
           .setPosition(p,y,q),offset,room)
       }
     }
     parent.addEventListener('removed',function release(){
       parent.removeEventListener('removed',release);covers.delete(root)
       for(const l of leaves)if(nodes.includes(l.node))l.node=null
       for(const obj of root.children)if(obj.isLight)obj.dispose?.()
       for(const obj of [unit,arch,fan,pane,metal,trim,glow])obj.dispose()
     })
     return true
   }
 }
 Object.assign(h,handmade,{name,anchor:door,campusArt:art,height:11.8,levels:2,
   colour:brick,tile:'#61584d',shape:'flat',pitched:false,unknown:false})
 if(data.mask){
   const before=data.mask.paving
   data.mask.paving=(p,q)=>art.paved(p,q)||!!before?.(p,q)
 }
}
