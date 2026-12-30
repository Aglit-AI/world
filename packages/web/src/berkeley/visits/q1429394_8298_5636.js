// map-ref: q1429394-saint-germain-auxerrois · 2 place du Louvre.
// OSM contributors way 53770908, footway 1055228193. OFM 20261220
// 8298/5636 feature 5410060, 40 points. Separate from northern belfry.
// https://saintgermainlauxerrois.fr/plan-1/ and /plan-3/ (parish)
// https://www.patrimoine-histoire.fr/images/Patrimoine/Paris/e01StGermainAux/1/ParSGlA69.JPG
// https://commons.wikimedia.org/wiki/File:F1716_Paris_Ier_Eglise_St-Germain-Auxerrois_plan.jpg
// Ground excerpt including the ambulatory. Scale, hinges, chair groups and roof
// section fitted to mapped frontage. No public route through the sanctuary.
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {LANTERN} from '../../characters/look/palette.js'
const id='Q1429394',name='Saint-Germain-l’Auxerrois'
const angle=Math.atan2(-.9796,-.201),c=Math.cos(angle),s=Math.sin(angle)
const chalk='#e7dcc4',cream='#f0e6ce',stone='#c6b99d',iron='#403d38',gold='#b59456'
const oak='#6e492e',reed='#ae8953',slate='#514c48',both=[-1,1]
const source='https://saintgermainlauxerrois.fr/visiter-leglise/'
export function apply(data,frame,key,i,j){
  if(i!==8298||j!==5636)return
  const [ox,oz]=frame.position(48.859566,2.340825)
  const world=(x,d)=>[ox+c*x-s*d,oz-s*x-c*d]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,-(x-ox)*s-(z-oz)*c]
  const matches=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.rim?.length!==1||Math.hypot(b.x-ox,b.z-oz)>65)continue
    const r=b.rim[0].map(p=>local(...p))
    if(![[-11.2,0],[11.23,.13],[-17.85,5],[19.05,6.95],[-19.29,31.57],
      [20.58,40.56],[15.46,77.21],[-4.73,77.88]].every(([x,d])=>
        r.some(([a,b])=>Math.hypot(x-a,d-b)<1.35)))continue
    if(b.protected||b.authored||b.part||b.model||b.profile||b.lift||b.residence||b.campusArt||b.tiered)return
    const face=r.findIndex(([x,d],n)=>{
      const [u,v]=r[(n+1)%r.length]
      return Math.min(x,u)<-10&&Math.max(x,u)>10&&Math.max(Math.abs(d),Math.abs(v))<.6
    })
    if(face>=0)matches.push({b,face,r})
  }
  if(matches.length!==1)return
  const {b,face,r}=matches[0],art=church(world,local,face,r)
  Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:20,levels:1,
    shape:'flat',pitched:false,unknown:false,colour:stone,tile:'#686b76',fittings:[]})
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(x,z,...args)=>{
      return art.paved(x,z)||!!prior?.(x,z,...args)
    }
  }
}
function church(world,local,face,rim){
  const sill=5.4,mid=1.065,width=1.55,hinge=mid+width/2
  const [dx,dz]=world(mid,sill)
  const door={x:dx,z:dz,normal:angle,length:width,width,primary:true,thresholdDepth:5.75}
  const rooms=[],features=[],doors=[],footprints=[],lights=[],pieces=[],blocks=[],obstacles=[],chairs=[]
  const plan={building:id,id:'0',floorLabel:'RDC',y:0,source,revision:2,partial:true,
    estimated:true,excerpt:true,trainingEligible:false,mapOrigin:'generated-collision',
    rooms,features,doors,footprints,furniture:[],stairs:[],windows:[],lifts:[]}
  const plans=[plan]
  const room=(key,title,x,d,w,t,label)=>rooms.push({id:key,name:title,x,z:-d-t,w,d:t,kind:'hall',labelAt:label})
  room('west','Sous le grand orgue',-10.75,sill,21.5,2.6,[0,-6.9])
  room('nave','Nef',-4.85,8,9.7,25,[0,-20])
  room('cross','Transept',-15.4,33,30.8,10,[0,-37])
  for(const k of both){
    room('aisle'+k,k<0?'Bas-côté nord':'Bas-côté sud',k<0?-15.4:4.85,8,10.55,25,[k*8,-20])
    doors.push([k*mid,-sill,width,0])
    features.push({kind:'exit',outdoors:true,publicEntry:k===1,name:k===1?name:'Sortie',
      id:id+'-'+k,x:k*mid,z:-sill,to:[]})
  }
  // The same clipped plate supports the choir and both side approaches.
  // Parish /plan-8/ and /plan-10/, F1716 plan above. The straight
  // return approximates the curving east screen. No chapel doors.
  const rear=[]
  for(let j=0;j<rim.length;j++){
    const [x,d]=rim[j],[u,v]=rim[(j+1)%rim.length]
    if(d>=43)rear.push([x,d])
    if((d>=43)!==(v>=43))rear.push([x+(u-x)*(43-d)/(v-d),43])
  }
  const rx=rear.map(p=>p[0]),end=Math.max(...rear.map(p=>p[1]))
  const west=Math.min(...rx),east=Math.max(...rx)
  const rail=4.85,turn=65
  function cut(poly,axis,value,sign){
    const ring=[]
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length]
      const h=sign*(a[axis]-value),j=sign*(b[axis]-value)
      if(h>=0)ring.push(a)
      if(h*j<0)ring.push(a.map((v,k)=>v+(b[k]-v)*h/(h-j)))
    }
    return ring
  }
  function zone(key,name,ring,labelAt){
    const xs=ring.map(a=>a[0]),ds=ring.map(a=>a[1])
    const x=Math.min(...xs),z=-Math.max(...ds)
    const r={id:key,name,kind:'hall',x,z,w:Math.max(...xs)-x,d:-z-Math.min(...ds),
      labelAt,visitRings:[ring.map(([a,b])=>[a,-b])]}
    rooms.push(r)
    return r
  }
  const sides=cut(rear,1,turn,-1)
  const naveEnd=rooms.length
  const choir=zone('choir','Chœur',cut(cut(sides,0,-rail,1),0,rail,-1),[0,-52])
  const north=zone('amb-n','Déambulatoire nord',cut(sides,0,-rail,-1),[-7.65,-54])
  const south=zone('amb-s','Déambulatoire sud',cut(sides,0,rail,1),[7.65,-54])
  const eastWalk=zone('amb-e','Déambulatoire',cut(rear,1,turn,1),[0,-68.5])
  const frontRooms=rooms.slice(0,naveEnd)
  function rearFloor(x,d){
    if(d<43||d>end||x<west||x>east)return false
    let inside=false
    for(let i=0,j=rear.length-1;i<rear.length;j=i++){
      const [a,b]=rear[i],[u,v]=rear[j]
      if((b>d)!==(v>d)&&x<a+(u-a)*(d-b)/(v-b))inside=!inside
    }
    return inside
  }
  function locate(x,d){
    if(d<=43)return frontRooms.find(r=>x>=r.x&&x<=r.x+r.w&&d>=-r.z-r.d-.0001&&d<=-r.z+.0001)
    if(!rearFloor(x,d))return
    return d>=turn?eastWalk:x<-rail?north:x>rail?south:choir
  }
  function block(x,d,y,w,h,t,color,kind){
    if(color)pieces.push({x,d,y,w,h,t,color})
    if(!kind)return
    blocks.push({x,d,y,w,h,t,kind})
    if(kind==='roof'||d+t/2<=sill||y-h/2>2.35)return
    obstacles.push([x,y-h/2,-d,w,h,t])
    const a=x-w/2,b=x+w/2,p=-d-t/2,q=Math.min(-sill,-d+t/2)
    if(q>p)footprints.push({kind:kind==='seat'?'furniture':'partition',points:[[a,p],[b,p],[b,q],[a,q]]})
  }
  function pier(x,d,w,h,t=w){
    block(x,d,h/2,w,h,t,chalk,'wall')
    for(const k of both){
      block(x+k*w*.39,d,h/2,w*.19,h,t*1.06,cream)
      block(x,d+k*t*.42,h/2,w*.41,h,t*.2,stone)
    }
    for(const [y,scale] of [[.14,1.3],[.37,1.15],[h-.28,1.15],[h-.09,1.32]])
      block(x,d,y,w*scale,.18,t*scale,stone,y<1?'wall':null)
  }
  // Five open pointed bays. The rose sits on the recessed west wall.
  const arcade=[-10.64,-6.72,-3.28,3.28,6.72,10.64]
  for(const x of arcade)pier(x,.54,.82,4.6,.94)
  for(let i=1;i<arcade.length;i++){
    const a=arcade[i-1],w=arcade[i]-a
    for(let j=0;j<20;j++){
      const t=(j+.5)/10-1,x=a+w*(1+t)/2
      const y=4.46+(.48*w+.28)*Math.sqrt(1-Math.pow((1+Math.abs(t))*.5,2))
      block(x,.55,(8.06+y)/2,w/20,8.06-y,1.02,chalk)
      block(x,.55,y-.1,w/20,.2,1.18,stone)
    }
  }
  block(0,2.72,8.22,22.36,.32,5.44,stone,'roof')
  for(let i=-18;i<=18;i++){
    block(i*.59,.21,8.78,.089,.8,.31,chalk)
    block(i*.59,.21,9.26,.595,.16,.42,cream)
  }
  for(const k of both){
    block(k*11,2.75,4,.36,8,5.5,stone,'wall')
    block(k*6.52,sill,4.17,9.24,8.34,.48,chalk,'wall')
    block(k*1.945,sill-.146,1.95,.07,3.9,.075,oak,'jamb')
    block(k*13.075,6.69,5.1,4.65,10.2,2.62,chalk,'wall')
    block(k*15.25,25.5,5.2,.30,10.4,35,chalk,'wall')
    block(k*7.7,sill-.26,1.69,2.38,3.38,.11,oak)
    for(let j=0;j<7;j++)block(k*7.7+(j-3)*.31,sill-.33,1.72,.265,3.18,.03,'#78553c')
    for(const x of [2.07,2.42,2.77]){
      block(k*x,5.03,1.97,.24,3.94,.38,stone,'wall')
      block(k*x,5.03,4.01,.32,.17,.5,cream)
    }
    for(const x of [4.85,10.53])for(let j=0;j<=4;j++){
      const d=8+j*6.25
      pier(k*x,d,j===4?1.22:.89,7.26)
      if(x===4.85&&j>0){
        block(k*4.06,d,3.16,.65,.055,.08,gold)
        for(const v of [-.24,0,.24])block(k*3.8,d+v,3.34,.116,.27,.116,LANTERN)
        lights.push([k*3.8,3.34,-d])
      }
    }
    pier(k*4.85,42.26,1.2,7.26)
  }
  block(0,sill,1.95,.56,3.90,.56,stone,'jamb')
  block(0,sill,6.12,3.8,4.44,.48,chalk,'wall')
  // Replace the upper west wall contact at its recessed location.
  // The rose has its own thin disk-height opening through the masonry.
  const crown=[]
  for(let j=0;j<36;j++){
    const x=(j-17.5)*.62,y=Math.sqrt(Math.max(0,3.38**2-x*x))
    for(const [a,v] of [[8.34,13.48-y],[13.48+y,20]]){
      crown.push([x,(a+v)/2,v-a])
      block(x,sill,(a+v)/2,.62,v-a,.42,null,'wall')
    }
    if(y>0)block(x,sill,13.48,.62,2*y,.08,null,'wall')
  }
  block(0,6.85,5.61,20.92,.44,2.38,oak,'roof')
  for(let i=-22;i<=22;i++){
    const h=2.58+1.62*Math.pow(Math.cos(i*.293),2)
    block(i*.184,7.68,5.84+h/2,.147,h,.28,'#9a9182')
  }
  block(0,7.95,5.98,9.34,.94,.25,oak)
  // The low screen is vaultable. Physical altar steps, table and
  // glazing stand on the same rear surface as the map.
  block(0,43.09,.52,2*rail,1.04,.18,null,'wall')
  for(let i=-15;i<=15;i++)block(i*.316,43.09,.5,.037,1,.05,iron)
  block(0,43.09,1,2*rail,.083,.15,gold)
  // Keep the inner choir enclosed while opening the two aisles.
  // Wood panelling and cylindrical piers from the parish aisle views.
  const bays=[42.26,48,53,58,63]
  for(const k of both){
    for(const d of bays){
      const x=k*10.53
      block(x,d,3.63,1,7.26,1,null,'wall')
      block(x,d,.16,1.18,.32,1.18,stone,'wall')
      block(x,d,7.12,1.25,.28,1.25,cream,'wall')
    }
    for(const [y,h,w,color,solid] of [[.68,1.36,.16,oak,'wall'],[.12,.24,.25,'#493222','wall'],[1.36,.1,.24,reed,'wall']]){
      block(k*rail,(43+turn)/2,y,w,h,turn-43,color,solid)
      if(k===1)block(0,turn,y,2*rail,h,w,color,solid)
    }
    for(let n=0;n<22;n++)block(k*(rail+.09),43.5+n,.72,.045,.94,.84,'#805a3b')
  }
  const steps=[]
  for(let n=0;n<3;n++){
    const start=43.5+.42*n,h=.16*(n+1)
    steps.push({start,end:start+3,h})
    block(0,start+1.5,h-.08,9,.16,3,cream,'roof')
  }
  block(0,45.9,.99,3.6,1.02,1.56,oak,'wall')
  block(0,45.9,1.57,3.93,.14,1.78,cream,'wall')
  block(0,46.38,2.29,.071,1.35,.071,null,'wall')
  block(0,46.38,2.59,.74,.07,.071,null,'wall')
  for(let j=-1;j<=1;j++){
    block(j*2.88,10.655,64,1.87,7.30,.065,null,'wall')
    for(const k of both)block(j*2.88+k,10.65,64,.15,7.46,.23,null,'wall')
  }
  block(0,46.38,2.29,.071,1.35,.071,gold)
  block(0,46.38,2.59,.74,.07,.071,gold)
  for(const k of both)for(const d of [48,53,58,63])pier(k*4.85,d,.85,7.26)
  // Rows face the crossing. A single seat centre owns the legs, woven
  // pad, back, footprint and prompt. Leave both ends of every row open.
  for(let j=0;j<10;j++)for(const k of both)for(let i=0;i<4;i++){
    const x=k*(1.37+i*.596),d=10.35+j*2.23
    chairs.push([x,d])
    block(x,d,.47,.50,.92,.51,null,'seat')
    block(x,d,.445,.49,.07,.445,reed)
    for(const a of both){
      block(x+a*.208,d+.185,.205,.044,.41,.044,oak)
      block(x+a*.208,d-.214,.46,.044,.92,.044,oak)
    }
    for(const y of [.56,.865])block(x,d-.213,y,.46,.068,.046,oak)
    for(const a of [-1,0,1])block(x+a*.098,d-.213,.71,.029,.24,.04,oak)
  }
  block(0,2.7,-.14,22,.28,5.4,stone,'roof')
  block(0,6.7,-.14,21.5,.28,2.6,cream,'roof')
  block(0,25.5,-.14,30.8,.28,35,cream,'roof')
  for(let j=0;j<35;j++)block(0,8.5+j,.002,30.3,.004,.016,'#afa18b')
  for(const k of both)block(k*4.15,25.5,.003,.08,.006,35,stone)
  // Pitched stone surround and archivolts over the paired oak leaves.
  for(let j=0;j<32;j++){
    const u=(j+.5)/16-1,h=3.93+2.73*Math.pow(1-Math.abs(u),.62)
    for(const k of [0,1,2])block(u*2.2,5.1-k*.12,h+k*.21,.138,.23,.18,k===1?stone:cream)
  }
  const fixed=obstacles.length
  const leaves=both.map(k=>({k,phase:0,rows:Array.from({length:9},()=>{
    const row=[0,0,0,0,3.88,0];obstacles.push(row);return row
  })}))
  function pose(k,t){
    const a=-k*t*Math.PI/2,co=Math.cos(a),si=Math.sin(a)
    return {x:k*(hinge-width*co/2),d:sill-k*width*si/2,a,co,si}
  }
  function evidence(p,i){
    const w=width/9,u=(i-4)*w
    return [p.x+p.co*u,0,-p.d-p.si*u,w*p.co+.12*Math.abs(p.si),3.88,w*Math.abs(p.si)+.12*p.co]
  }
  let floor,origin,ground,last=0,apron
  function sync(){
    for(const l of leaves){
      const p=l.p=pose(l.k,l.phase)
      l.rows.forEach((row,i)=>Object.assign(row,evidence(p,i)))
      if(l.group){
        l.group.position.set(p.x,0,-p.d)
        l.group.rotation.y=p.a
      }
      if(l.hit){
        const [x,z]=world(p.x,p.d)
        Object.assign(l.hit,{x:origin.x+x,z:origin.z+z,c:Math.cos(angle+p.a),s:Math.sin(angle+p.a)})
      }
    }
  }
  sync()
  function distance(x,d,p){
    const a=x-p.x,b=d-p.d
    return Math.hypot(Math.max(0,Math.abs(a*p.co+b*p.si)-width/2),
      Math.max(0,Math.abs(b*p.co-a*p.si)-.06))
  }
  // In hinge coordinates the closed leaf points along u. The swept
  // centreline is a circular sector. Its distance is radial inside the
  // bearing interval, or the distance to the closer end segment outside.
  function clearArc(l,x,d,to,radius){
    const u=hinge-l.k*x,v=d-sill
    const lo=Math.min(l.phase,to)*Math.PI/2,hi=Math.max(l.phase,to)*Math.PI/2
    const bearing=Math.atan2(v,u),safe=radius+.06+.005
    if(bearing>=lo&&bearing<=hi)return Math.hypot(u,v)>width+safe
    function off(a){
      const co=Math.cos(a),si=Math.sin(a)
      const t=Math.max(0,Math.min(width,u*co+v*si))
      return Math.hypot(u-t*co,v-t*si)>safe
    }
    return off(lo)&&off(hi)
  }
  function update(){
    const player=G.player
    if(!origin||!player?.pos||floor==null)return
    const pos=player.pos,[x,d]=local(pos.x-origin.x,pos.z-origin.z)
    const y=pos.y-origin.y-floor
    const occupied=y<3.88&&y+Math.max(2,player.shape?.h||0)>0
    const near=occupied&&Math.abs(x)<3.65&&Math.abs(d-sill)<4.45
    const now=performance.now(),dt=Math.max(0,Math.min(.08,(now-last)*.001))
    last=now
    let dirty=false
    for(const l of leaves){
      // A leaf tucked toward the porch on remount closes on that
      // side first. Never reverse through the occupant on a warm load.
      const goal=near?(l.phase<0?-1:1):0
      if(l.phase===goal)continue
      if(occupied&&!clearArc(l,x,d,goal,player.shape?.r||.4))continue
      l.phase+=Math.max(-dt*1.6,Math.min(dt*1.6,goal-l.phase))
      dirty=true
    }
    if(dirty)sync()
  }
  function reviewObstacles(){
    if(!leaves.every(l=>l.hit&&l.group))return obstacles
    return obstacles.slice(0,fixed).concat(leaves.flatMap(l=>l.rows.map((_,i)=>evidence(pose(l.k,l.phase<0?-1:1),i))))
  }
  // Piecewise planar splay on the public footway. Every bake samples
  // the entire toe and both sides again. Two triangles per paving cell.
  const cols=10,rows=6
  function grade(){
    const grid=Array.from({length:rows+1},(_,j)=>Array.from({length:cols+1},(_,i)=>{
      const x=(i-5)*.54,d=j-6,[u,v]=world(x,d)
      return [u,floor+(ground(u,v)+.096-floor)*(1-j/rows),v]
    }))
    function height(x,d){
      const a=Math.min(cols,Math.max(0,x/.54+5)),b=Math.min(rows,Math.max(0,d+6))
      const i=Math.min(cols-1,Math.floor(a)),j=Math.min(rows-1,Math.floor(b))
      const f=a-i,g=b-j,A=grid[j][i][1],B=grid[j][i+1][1],C=grid[j+1][i+1][1],D=grid[j+1][i][1]
      return f>=g?A+(B-A)*f+(C-B)*g:A+(D-A)*g+(C-D)*f
    }
    return {grid,height}
  }
  const front=i=>i===face
  const art={id,name,plans,door,entryId:id+'-1',approach:11,pitch:-.08,wall(){},splitContact:front,tickEntry:update,
    components:[{id:'rose',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:'sconce-'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position,floorId:'0',color:'#ffe5ad',control:'always',groupId:id}}))],
    paved(px,pz){
      const [x,d]=local(px,pz)
      return (d>=-6&&d<sill&&Math.abs(x)<(d<0?2.7:11))||!!locate(x,d)
    },
    blockedAt(px,pz){
      const [x,d]=local(px,pz)
      if(d<0||d>end||Math.abs(x)>22)return false
      update()
      return leaves.some(l=>distance(x,d,l.p)===0)||blocks.some(b=>b.kind!=='roof'&&b.y-b.h/2<1.95&&
        Math.abs(x-b.x)<b.w/2&&Math.abs(d-b.d)<b.t/2)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,d]=local(px,pz)
      if(d< -6||d>end||Math.abs(x)>22)return
      update()
      if(d<0)return Math.abs(x)<=2.7?apron.height(x,d):undefined
      if(rearFloor(x,d)){
        let top=0
        if(Math.abs(x)<=4.5)for(const q of steps)if(d>=q.start&&d<=q.end)top=q.h
        return floor+top
      }
      if((d<=sill&&Math.abs(x)<=11)||locate(x,d))return floor
    },
    mapAt(px,pz,y){
      if(floor==null||y+ground(dx,dz)-floor<-.6||y+ground(dx,dz)-floor>3.7)return
      const [x,d]=local(px,pz),r=locate(x,d)
      if(r)return {building:id,name,id:'0',room:r.name,plans,x,z:-d,planAngle:-angle,outline:true,obstacles,reviewObstacles}
    },
    interior(b,ctx){
      if(!ctx.offset||!ctx.store)return
      ground=ctx.ground;origin=ctx.offset
      const {store,solid}=ctx
      floor=ground(...world(0,0))+.18
      apron=grade()
      const player=G.player,pos=player?.pos
      const feet=pos?pos.y-origin.y-floor:Infinity
      for(const l of leaves){
        l.hit=null
        if(feet>=3.88||feet+Math.max(2,player?.shape?.h||0)<=0)continue
        const [x,d]=local(pos.x-origin.x,pos.z-origin.z)
        const free=t=>distance(x,d,pose(l.k,t))+1e-7>=(player.shape?.r||.4)
        if(free(l.phase))continue
        if(free(1))l.phase=1
        else if(free(0))l.phase=0
        else if(free(-1))l.phase=-1
        else {
          // A body close to the pivot can cover both end poses.
          // Pick a stationary clear corner if the rectangle allows it.
          for(let n=-39;n<=39;n++)if(free(n/40)){l.phase=n/40;break}
        }
      }
      sync()
      const [ax,az]=world(0,-3),base=origin.y+floor
      store.add(solid(origin.x+ax,origin.z+az,2.7,3,angle,Math.min(...apron.grid.flat().map(p=>p[1]))+origin.y-.32,
        Math.max(...apron.grid.flat().map(p=>p[1]))+origin.y,'roof',{
        sampleTop:(X,Z)=>origin.y+apron.height(...local(X-origin.x,Z-origin.z))}))
      const pts=rear.map(([x,d])=>world(x,d))
      const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1])
      const l=Math.min(...xs),r=Math.max(...xs),a=Math.min(...zs),b2=Math.max(...zs)
      store.add(solid(origin.x+(l+r)/2,origin.z+(a+b2)/2,(r-l)/2,(b2-a)/2,0,base-.28,base,
        'roof',{footprint:(X,Z)=>rearFloor(...local(X-origin.x,Z-origin.z))}))
      for(const q of blocks){
        const [x,z]=world(q.x,q.d),y=base+q.y
        store.add(solid(origin.x+x,origin.z+z,q.w/2,q.t/2,angle,y-q.h/2,y+q.h/2,
          q.kind==='jamb'?'smooth':q.kind==='seat'?'wall':q.kind,q.kind==='jamb'?{noGrip:true}:{}))
      }
      for(const l of leaves){
        const [x,z]=world(l.p.x,l.p.d)
        l.hit=solid(origin.x+x,origin.z+z,width/2,.06,angle+l.p.a,base,base+3.88,
          'smooth',{sweepRadius:2.4,noGrip:true})
        store.add(l.hit)
      }
    },
    roof(b,top){return {clipped:true,height:()=>top}},
    drawElevation(b,{i,T,parent,box,tri}){
      if(!front(i)||floor==null||!origin||!apron)return false
      const [ox,oz]=world(0,0)
      const root=new T.Group()
      root.position.set(ox,floor,oz);root.rotation.y=angle
      parent.add(root)
      b.doors.push({...door,y:floor})
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,[{x:0,z:-2.8,w:22,t:5.6,bottom:-.28,top:8.38},
        {x:0,z:-24.2,w:30.8,t:38.2,bottom:-.28,top:19.9},
        {x:0,z:-54,w:37,t:22.4,bottom:-.28,top:19.9},
        {x:0,z:-70.9,w:30,t:12,bottom:-.28,top:19.9}])
      const release=bindVisitSlab(ground,parent,[ox,oz,c,s],[[-11,11,0,8],[-15.4,15.4,8,76]])
      for(const q of pieces){
        const [x,z]=world(q.x,q.d)
        box(x,floor+q.y,z,q.w,q.h,q.t,angle,q.color)
      }
      const plate=new T.ShapeGeometry(new T.Shape(rear.map(([x,d])=>new T.Vector2(x,d))))
      const slab=new T.MeshStandardMaterial({color:stone,side:T.DoubleSide})
      const surface=new T.Mesh(plate,slab)
      surface.rotation.x=-Math.PI/2
      root.add(surface)
      const {grid}=apron
      for(let j=0;j<rows;j++)for(let n=0;n<cols;n++){
        const a=grid[j][n],b=grid[j][n+1],c=grid[j+1][n+1],d=grid[j+1][n]
        tri(a,b,c,j%2?stone:chalk);tri(a,c,d,j%2?stone:chalk)
      }
      for(const [x,d] of chairs){
        const [a,z]=world(x,d)
        const room={get inside(){
          const p=G.player?.pos
          if(!origin||!p||Math.abs(p.y-origin.y-floor)>.65)return false
          if(G.player.seat?.bench&&Math.abs(G.player.seat.x-a-origin.x)<.03&&Math.abs(G.player.seat.z-z-origin.z)<.03)return true
          if(G.player.seat?.bench?.room===room)return true
          const [u,v]=local(p.x-origin.x,p.z-origin.z)
          return Math.abs(u-x)<.296&&v>d+.49&&v<d+1.31
        }}
        const matrix=new T.Matrix4().makeRotationY(angle+Math.PI)
        matrix.scale(new T.Vector3(.50/2.78,.48/.52,1)).setPosition(a,floor,z)
        addBench(parent,matrix,origin,room)
      }
      const assets=[],cube=new T.BoxGeometry()
      const timber=new T.MeshStandardMaterial({color:oak,roughness:.78})
      const brass=new T.MeshStandardMaterial({color:gold,metalness:.46,roughness:.36})
      assets.push(cube,timber,brass,plate,slab)
      for(const l of leaves){
        const group=l.group=new T.Group()
        root.add(group)
        function panel(x,y,w,h,t,mat){
          const m=new T.Mesh(cube,mat)
          m.scale.set(w,h,t);m.position.set(x,y,0);group.add(m);return m
        }
        l.panel=panel(0,1.94,width,3.88,.078,timber)
        for(const x of [-.68,0,.68])panel(x,1.94,.09,3.88,.105,timber)
        for(const y of [.22,1.02,2.31,3.66])panel(0,y,width,.089,.113,timber)
        panel(-l.k*.57,1.21,.069,.37,.12,brass)
      }
      sync()
      // Quadripartite rib profiles shared by successive nave bays.
      const masonry=new T.MeshStandardMaterial({color:chalk,side:T.DoubleSide})
      const mould=new T.MeshStandardMaterial({color:stone})
      assets.push(masonry,mould)
      function mesh(g,m,x,y,d){
        const o=new T.Mesh(g,m);o.position.set(x,y,-d);root.add(o);return o
      }
      function rib(w,h,t){
        const pts=[]
        for(let i=-12;i<=12;i++){
          const f=i/12
          pts.push(new T.Vector3(w*f,h*Math.pow(1-Math.abs(f),.6),t*f))
        }
        const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts),28,.117,7,false)
        assets.push(g);return g
      }
      const drum=new T.CylinderGeometry(.5,.5,7.26,16)
      const sideRib=rib(2.84,3.22,0),bayRib=rib(0,3.22,2.5)
      assets.push(drum,sideRib,bayRib)
      for(const k of both){
        for(let j=0;j<bays.length;j++){
          const d=bays[j]
          mesh(drum,masonry,k*10.53,3.63,d)
          mesh(sideRib,mould,k*7.69,7.26,d)
          if(j)mesh(bayRib,mould,k*10.53,7.26,(d+bays[j-1])/2).scale.z=(d-bays[j-1])/5
        }
      }
      const long=rib(0,3.87,3.125),diagonal=rib(4.85,3.85,3.125),span=rib(4.85,3.85,0)
      for(const k of both){
        for(let j=0;j<4;j++){
          const d=11.125+6.25*j
          for(const x of [4.85,10.53])mesh(long,mould,k*x,7.26,d)
          mesh(diagonal,mould,0,15.5,d).scale.z=k
        }
      }
      for(let j=0;j<=4;j++)mesh(span,mould,0,15.5,8+6.25*j)
      // West tracery. Glazed rose in the recessed gable, clear of organ pipes.
      const glass=new T.MeshStandardMaterial({color:'#5675a1',side:T.DoubleSide,
        transparent:true,opacity:.58,roughness:.18,depthWrite:false})
      const disc=new T.CircleGeometry(3.38,48),rim=new T.TorusGeometry(3.4,.17,8,48)
      assets.push(disc,rim,glass)
      const rose=mesh(disc,glass,0,13.48,sill)
      mesh(rim,mould,0,13.48,sill)
      const roundel=new T.TorusGeometry(.56,.076,6,24)
      assets.push(roundel)
      for(let j=0;j<12;j++){
        const t=j*Math.PI/6
        const spoke=mesh(cube,masonry,1.65*Math.cos(t),13.48+1.65*Math.sin(t),sill)
        spoke.rotation.z=t;spoke.scale.set(3.3,.085,.13)
        mesh(roundel,masonry,2.58*Math.cos(t+Math.PI/12),13.48+2.58*Math.sin(t+Math.PI/12),sill)
      }
      for(const [x,y,h] of crown)mesh(cube,masonry,x,y,sill).scale.set(.62,h,.42)
      for(const k of both){
        mesh(cube,masonry,k*4.85,15.34,36).scale.set(.34,8.48,56)
        for(let j=0;j<4;j++)for(let n=0;n<10;n++){
          const f=(n+.5)/5-1,bottom=7.26+3.87*Math.pow(1-Math.abs(f),.6)
          const [x,z]=world(k*4.85,11.125+6.25*j+3.125*f)
          box(x,floor+(bottom+11.10)/2,z,.3,11.10-bottom,.625,angle,chalk)
        }
        mesh(cube,masonry,k*10,10.7,25.5).scale.set(10.8,.33,35)
        for(let j=0;j<=4;j++)mesh(cube,mould,k*4.66,11.4,8+6.25*j).scale.set(.41,8.28,.53)
      }
      mesh(cube,masonry,0,19.65,35).scale.set(9.7,.42,59)
      const amber=new T.MeshStandardMaterial({color:'#842b3d',emissive:'#552539',transparent:true,opacity:.83})
      assets.push(amber)
      for(let j=-1;j<=1;j++){
        for(let q=0;q<12;q++)mesh(cube,(j+q)%2?amber:glass,j*2.88,7.3+.61*q,64).scale.set(1.87,.59,.065)
        for(const k of both)mesh(cube,mould,j*2.88+k,10.65,64).scale.set(.15,7.46,.23)
      }
      for(const [x,y,d] of [[-3.8,3.34,14.25],[3.8,3.34,20.5],[-3.8,3.34,26.75],[3.8,3.34,33]]){
        const lamp=new T.PointLight(0xffe6b9,34,16,2)
        lamp.position.set(x,y,-d);root.add(lamp)
      }
      const anchor=rose
      for(const l of leaves)l.panel.onBeforeRender=update
      anchor.onBeforeRender=update
      const remove=()=>{
        parent.removeEventListener('removed',remove)
        covers.delete(root);release?.()
        for(const l of leaves)if(l.group?.parent===root){l.group=null;l.panel=null}
        for(const asset of assets)asset.dispose()
      }
      parent.addEventListener('removed',remove)
      return true
    }}
  return art
}
