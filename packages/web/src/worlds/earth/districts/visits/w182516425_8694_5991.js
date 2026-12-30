// Dulcisinfundo, © OpenStreetMap contributors w182516425. Table in a niche,
// saffron and table settings per restaurant. Upper residence and work rooms inferred.
import {bindVisitSlab} from '../terrain.js'
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const s=-.3721,c=Math.sqrt(1-s*s)
const site={id:'w182516425',name:'Dulcisinfundo',height:7.68,origin:[43.4678131,11.04293975,c,s],shift:[119.663,87.294],anchors:[[103.523,60.915],[130.75,72.732],[130.857,79.742],[130.89,81.699],[123.255,85.854],[116.071,88.734],[109.577,90.238],[103.432,78.347],[104.981,76.874],[107.346,74.716],[99.455,66.948],[102.872,62.541],[101.822,61.793]],
 source:'https://dulcisinfundo.net/'}
const levels=[["PT",0,[[-2.5,-5,5,5,"Ingresso"],[-10.3,-5,7.8,4.1,"Sala del vino"],[2.5,-5,9.6,4,"Sala degli archi"],[-10.65,-11,8.15,6,"Tavolo nella nicchia"],[-2.5,-11,5,6,"Sala dello zafferano"],[2.5,-8.4,10,3.4,"Scala"],[2.5,-11,10,2.6,"Guardaroba"],[-10.5,-14.6,8,3.6,"Cucina"],[-2.5,-14.6,10,3.6,"Preparazione"],[-6.8,-20,6.8,5.4,"Dispensa"],[0,-20,4.7,5.4,"Servizi"],[-8.4,-25,5.8,5,"Cantina"],[-8.4,-28,3.8,3,"Spogliatoio"]]],["1",3.65,[[-2.5,-5,5,5,"Salotto"],[-10.3,-5,7.8,4.1,"Camera privata"],[2.5,-5,9.6,4,"Sala da pranzo"],[-10.65,-11,8.15,6,"Camera doppia"],[-2.5,-11,5,6,"Galleria"],[2.5,-8.4,10,3.4,"Pianerottolo"],[2.5,-11,10,2.6,"Bagno"],[-10.5,-14.6,8,3.6,"Lavanderia"],[-2.5,-14.6,10,3.6,"Cucina privata"],[-6.8,-20,6.8,5.4,"Studio"],[0,-20,4.7,5.4,"Guardaroba"],[-8.4,-25,5.8,5,"Archivio"],[-8.4,-28,3.8,3,"Ripostiglio"]]]]
const flights=[[0,1,3.79,-6.71,6.18]]
const outline=site.anchors.map(([x,z])=>[c*(x-119.663)+s*(z-87.294),c*(z-87.294)-s*(x-119.663)])
site.anchors=site.anchors.filter((_,i)=>i!==2&&i!==8) // Two collinear points simplified by source tile.
const walls=[]
function partition(x,a,b,gap,vertical=true){
  for(const [l,h] of [[a,gap-.92],[gap+.92,b]])if(h>l)walls.push(vertical?[x,(l+h)/2,.18,h-l]:[(l+h)/2,x,h-l,.18])
}
partition(-2.5,-14.6,0,-3.12)
partition(2.5,-11,0,-3.12)
partition(-5,-11,-2.5,-6.13,false)
partition(-5,2.5,8,3.54,false)
partition(-5,8,13.9,11.38,false)
partition(-8.4,2.5,15,11.48,false)
partition(-11,-11.4,-2.5,-6.13,false)
partition(-11,-2.5,14,.18,false)
partition(-14.6,-11.3,10,-1.45,false)
partition(0,-20,-14.6,-17.32)
partition(-20,-8.3,5.24,-3.7,false)
partition(-25,-10.6,.18,-5.7,false)
const doors=[[0,0],[-7.165,-.51]]
const shell=[]
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(doors.every(([p,q])=>Math.hypot(a-p,b-q)>1.47))shell.push([a,b,.57,.51])
  }
})
const furniture=[[-8.73,-8.36,1.21,1.87],[-8.5,-2.74,1.29,1.38],[5.72,-2.07,1.34,1.54],[9.66,-2.29,1.32,1.66],
 [1.31,-7.81,1.19,1.32],[-1.66,-5.89,1.08,1.29],[-9.32,-12.98,1.32,2.34],[5.23,-12.8,2.95,1.19],[-5.81,-18.14,1.22,2.12],[-7.2,-23.12,1.31,2.36]]
// Intersect each scan line with the same concave outline used for the shell.
function crossings(z){
  const cuts=[]
  outline.forEach(([x,t],i)=>{
    const [u,v]=outline[(i+1)%outline.length]
    if((t>z)!==(v>z))cuts.push(x+(z-t)*(u-x)/(v-t))
  })
  return cuts.sort((a,b)=>a-b)
}
function grade(x,z,g){
  return g.delta*Math.max(0,Math.min(1,(-x-4)/2))
}
function layout({room,entry,block}){
  for(const [x,z] of doors)entry(x,z,2.16)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const f of [...walls,...shell])block(...f)


  for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===11)houses.add(h)
  const g={delta:0}
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,(T,root)=>draw(T,root,g))
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=2
    const drawElevation=h.campusArt.drawElevation
    h.campusArt.drawElevation=(house,kit)=>{
      g.group=kit.parent
      return drawElevation(house,kit)
    }
    adapt(h.campusArt,frame,g)
  }
}
function adapt(art,frame,g){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+119.663,Z=b+87.294
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const base=art.interior,blocked=art.blockedAt,plans=art.plans,pt=plans[0]

  for(const [id,y,rs] of levels.slice(1))plans.push({...pt,id,y,floorLabel:id,features:[],doors:[],
    rooms:rs.map(([x,z,w,d,name],k)=>({id:site.id+'-'+id+'-'+k,name,x,z,w,d,kind:'hall'}))})
  for(const [lo,hi,x,z,len] of flights)for(const k of [lo,hi])plans[k].features.push({id:site.id+'-'+x+'-'+z+'-'+lo+'-'+k,
    name:'Scala',kind:'stairs',x:k===lo?x:x+len,z,to:[plans[k===lo?hi:lo].id]})
  let floor,oy
  const feet=()=>(G.player?.pos?.y??floor+oy)-oy-floor
  function deck(x,z,y){
    const dy=grade(x,z,g)
    if(!(crossings(z).filter(q=>q<x).length%2)&&!doors.some(([a,b])=>Math.abs(x-a)<1.1&&Math.abs(z-b)<.24))return
    y-=dy
    for(const [lo,hi,l,t,len] of flights)if(x>=l&&x<=l+len&&Math.abs(t-z)<1.05){
      const h=levels[lo][1]+(levels[hi][1]-levels[lo][1])*(x-l)/len
      if(Math.abs(y-h)<1.1)return [x<l+len/2?lo:hi,h,'Scala']
    }
    for(const [k,[id,h,rs]] of levels.entries())if(Math.abs(h-y)<1.15){
      const r=rs.find(([l,t,w,d])=>x>=l-.001&&x<=l+w+.001&&z>=t-.001&&z<=t+d+.001)
      return [k,h+dy,r?.[4]??'Passaggio']
    }
  }
  art.walkAt=(u,v)=>{
    if(floor==null)return
    const r=deck(...local(u,v),feet())
    if(r)return floor+r[1]
  }
  art.mapAt=(u,v,y)=>{
    const [x,z]=local(u,v),r=deck(x,z,y-.05)
    if(r)return {id:plans[r[0]].id,name:site.name,room:r[2],x,z,plans,outline:true,planAngle:Math.atan2(s,c),obstacles:[]}
  }
  art.blockedAt=(u,v)=>{
    const [x,z]=local(u,v)
    if(feet()>2&&doors.some(([a,b])=>Math.abs(x-a)<1.48&&Math.abs(z-b)<.4))return true
    return blocked(u,v)
  }
  art.interior=(h,kit)=>{
    base(h,{...kit,store:null})
    g.ground=kit.ground
    g.axes=[X,Z,c,-s]
    floor=kit.ground(art.door.x,art.door.z)+.05
    const house=h.doors.find(d=>Math.abs(local(d.x,d.z)[0]+7.165)<.1)
    if(house){
      house.normal+=.153
      house.y=kit.ground(house.x,house.z)+.05
      g.delta=house.y-floor
    }
    const {offset,store,solid}=kit
    oy=offset?.y??0
    if(!store||!offset)return
    function hit(x,z,w,d,y,t,kind='roof',extra={}){
      store.add(solid(offset.x+X+c*x-s*z,offset.z+Z+s*x+c*z,w/2,d/2,-Math.atan2(s,c),
        oy+floor+y-t,oy+floor+y,kind,{noGrip:true,...extra}))
    }
    for(const f of [...walls,...shell])hit(...f,7.44,11,'smooth')

    for(const [x,z] of doors)hit(x,z,2.4,.26,7.44+grade(x,z,g),4.4,'smooth')
    for(const [k,[id,y,rs]] of levels.entries()){
      for(const f of furniture)if(rs.some(([l,t,w,d])=>f[0]>=l&&f[0]<=l+w&&f[1]>=t&&f[1]<=t+d))hit(...f,y+1+grade(f[0],f[1],g),1,'smooth')
      // Coalesce consecutive full-width ramp rows only. A clipped row
      // or stair opening must never gain additional support.
      const ramps=[]
      slabs(k,(x,z,w,d)=>{
        if(!g.delta){
          hit(x,z,w,d,y,.24)
          return
        }
        // Keep each contact within one planar section of the cross-slope.
        let l=x-w/2
        for(const r of [-6,-4,x+w/2]){
          if(r<=l||r>x+w/2)continue
          const mid=(l+r)/2
          if(mid> -6&&mid< -4){
            const prev=ramps[ramps.length-1]
            if(prev&&prev.l===l&&prev.r===r&&Math.abs(prev.end-(z-d/2))<1e-8)prev.end=z+d/2
            else ramps.push({l,r,start:z-d/2,end:z+d/2})
          }else hit(mid,z,r-l,d,y+grade(mid,z,g),.24)
          l=r
        }
      })
      for(const {l,r,start,end} of ramps){
        const z=(start+end)/2,top=Math.max(grade(l,z,g),grade(r,z,g))
        hit((l+r)/2,z,r-l,end-start,y+top,.24+top-Math.min(grade(l,z,g),grade(r,z,g)),'roof',
          {stair:true,sampleTop:(u,v)=>oy+floor+y+grade(...local(u-offset.x,v-offset.z),g)})
      }
    }
    for(const [lo,hi,x,z,len] of flights){
      const y=levels[lo][1],h=levels[hi][1]-levels[lo][1]
      for(let j=0;j<32;j++)hit(x+len*(j+.5)/32,z,len/32,2.1,y+h*(j+1)/32,.32,'smooth',
        {stair:true,sampleTop:(u,v)=>oy+floor+y+h*(local(u-offset.x,v-offset.z)[0]-x)/len})
    }
  }
}
function slabs(k,add){
  for(let i=0;i<96;i++){
    const z=-30.72+(i+.5)*.325,cuts=crossings(z)
    for(let j=0;j<cuts.length;j+=2){
      const l=cuts[j],r=cuts[j+1]
      const gap=flights.find(([lo,hi,x,t])=>hi===k&&Math.abs(t-z)<1.09&&x>=l&&x<r)
      for(const [a,b] of gap?[[l,gap[2]],[gap[2]+gap[4],r]]:[[l,r]])if(b>a+.01)add((a+b)/2,z,b-a,.325)
    }
  }
}
function draw(T,root,g){


  // Mask the uphill underlay only under the dining rooms and service wing.
  // Bands stay inside the concave footprint and leave Via degli Innocenti intact.
  if(g.axes){
    const release=bindVisitSlab(g.ground,g.group,g.axes,[[-10.36,12.37,1.05,11.75],[-6.67,2.85,11.75,21.98]])
    g.group.addEventListener('removed',function retire(){
      release?.()
      this.removeEventListener('removed',retire)
    })
  }
  let seed=425
  const parts=[],p=new T.Object3D()
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const tile=[0x955338,0x9f5e42,0xaf704f,0x965337],cream=0xdcc29c,stone=0xc3ae92,wood=0x613924
  function box(x,y,z,w,h,d,tint,roll=0,yaw=0,pitch=0){
    p.position.set(x,y+grade(x,z,g),z);p.rotation.set(pitch,yaw,roll,'YXZ')
    p.scale.set(w,h,d);p.updateMatrix()
    parts.push([p.matrix.clone(),tint])
  }
  function arch(x,y,z,r,t,angle=0){
    for(let j=0;j<23;j++){
      const a=Math.PI*(j+.5)/23,u=(r+t/2)*Math.cos(a)
      box(x+u*Math.cos(angle),y+(r+t/2)*Math.sin(a),z-u*Math.sin(angle),t,(r+t/2)*.141,.371,cream,a,angle)
    }
  }
  const glass=new T.MeshBasicMaterial({color:0x9dc0cf,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  const ivory=0xf7ecd8,oxblood=0x66232c
  function chair(x,z,q,color){
    box(x,.455,z,.386,.061,.41,color)
    for(const d of [-.17,.17]){
      box(x+q*.177,.46,z+d,.035,.92,.033,color)
      box(x-q*.177,.225,z+d,.035,.449,.033,color)
    }
    for(let i=0;i<3;i++)box(x+q*.177,.68+i*.097,z,.039,.068,.36,color)
  }
  const lime=[0xa28b71,0xc2ad8b,0x8f7961,0xac9c82,0x938373]
  outline.forEach(([x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length],L=Math.hypot(u-x,v-z),yaw=-Math.atan2(v-z,u-x)
    const at=(a,b)=>[x+(u-x)*a/L+(v-z)*b/L,z+(v-z)*a/L-(u-x)*b/L]
    function span(a,b,y,h,t,col,off=0){
      const [p,q]=at((a+b)/2,off)
      box(p,y,q,b-a+.005,h,t,col,0,yaw)
    }
    for(let j=0;j<L;j+=.5)span(j,Math.min(j+.5,L),-2.99,6,.47,stone)
    const edges=i===4||i===5?[0,L]:Array.from({length:Math.ceil(L/4.54)+1},(_,j)=>L*j/Math.ceil(L/4.54))
    span(0,L,7.24,.29,.42,stone)
    span(0,L,7.42,.17,.88,wood)
    for(let j=0;j<L;j+=.28)span(j,j+.26,7.55,.133,.91,pick(tile))
    for(let j=1;j<edges.length;j++){
      const l=edges[j-1],r=edges[j],t=(l+r)/2
      for(let k=0;k<2;k++){
        const gate=!k&&(i===4||i===5),y=k*3.65
        const opening=gate?2.16:r-l>2.51&&(k||i!==4&&i!==5)?.75:0
        const low=gate?0:1.07,high=gate?2.74:2.58
        function masonry(a,b){
          if(b-a<.01)return
          span(a,b,y+1.825,3.65,.37,0x786952)
          for(let row=0;row<12;row++){
            for(let p=a;p<b;){
              const end=Math.min(b,p+.39+rnd()*.53)
              span(p,end-.013,y+(row+.5)*3.65/12,.29,.09,pick(lime),.211+rnd()*.029)
              p=end
            }
          }
        }
        if(!opening){masonry(l,r);continue}
        const left=t-opening/2,right=t+opening/2
        masonry(l,left);masonry(right,r)
        span(left,right,y+(high+3.65)/2,3.65-high,.38,stone)
        const [a,b]=at(t,.28)
        for(let h=0;h<17;h++){
          const angle=(h+.5)*Math.PI/17
          const [p,q]=at(t+(opening/2+.105)*Math.cos(angle),.28)
          box(p,y+high+opening*.32*Math.sin(angle),q,.2,.105+opening*.06,.21,pick(lime),angle,yaw)
        }
        for(const edge of [left,right])span(edge-.08,edge+.08,y+(high+low)/2,high-low,.51,stone)
        if(gate)continue
        span(left,right,y+low/2,low,.4,stone)
        span(left-.1,right+.1,y+low,.12,.65,cream)
        for(let v=-2;v<=2;v++)span(t+v*.175-.016,t+v*.175+.016,y+1.83,1.5,.06,0x44382d,.2)
        const win=new T.Mesh(new T.BoxGeometry(opening,high-low,.026),glass)
        win.position.set(a,y+(high+low)/2+grade(a,b,g),b);win.rotation.y=yaw;win.userData.glass=true;root.add(win)
      }
    }
  })
  const roof=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
  const cap=new T.Mesh(new T.ShapeGeometry(roof),new T.MeshStandardMaterial({color:0x975336,side:T.DoubleSide}))
  cap.rotation.x=-Math.PI/2;cap.position.y=7.46;root.add(cap)
  for(const [x,z,w,d] of walls)box(x,3.66,z,w,7.32,d,cream)
  for(const [k,[id,y,rs]] of levels.entries()){
    slabs(k,(x,z,w,d)=>{
      box(x,y-.145,z,w,.28,d,0xbda181)
      const n=Math.ceil(w/.81),m=Math.ceil(d/.62)
      for(let j=0;j<n;j++)for(let l=0;l<m;l++)box(x-w/2+(j+.5)*w/n,y-.027,z-d/2+(l+.5)*d/m,w/n-.01,.054,d/m-.01,pick(k?tile:[0x927457,0x866d52,0xa2815e,0x9b8065]))
      if(!flights.some(f=>Math.abs(z-f[3])<1.21))for(let u=Math.ceil((x-w/2+.07)/1.58)*1.58;u<x+w/2-.07;u+=1.58)box(u,y+3.33,z,.17,.22,d+.003,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      if(!k&&j<6){
        for(const q of [-1,1]){
          chair(x+q*(w/2+.21),z,q,0x4d2d22)
          for(const b of [-1,1])box(x+q*.41,.38,z+b*.51,.08,.76,.08,wood)
          const u=x+q*.34
          for(let i=0;i<14;i++){
            const a=i*Math.PI/14
            box(u,.842,z,.51,.012,.112,[0x742533,0x3e4b64,0xe4ae46][(j+q+1)%3],0,a)
            box(u+.189*Math.cos(a),.851,z+.189*Math.sin(a),.044,.008,.069,0xd58a64,0,-a)
          }
          box(u,.872,z,.262,.032,.18,ivory)
          box(u,.894,z,.23,.013,.025,0xafaaa1)
          box(u,.911,z+.38,.023,.166,.023,ivory)
          box(u,1.024,z+.38,.109,.085,.109,0x782737)
        }
        box(x,.797,z,w,.08,d,0xe8dfd3)
        for(let i=0;i<7;i++)box(x,.839,z+(i-3)*.16,w*.81,.003,.007,0xbdb4a9,0,rnd()*.43)
      }else if(k&&(j===0||j===2||j===3)){
        box(x,y+.32,z,1.22,.55,1.96,wood)
        box(x,y+.653,z,1.22,.16,1.89,0x95805b)
        box(x,y+.81,z-.62,.91,.15,.43,ivory)
      }else{
        box(x,y+.44,z,w,.88,d,wood);box(x,y+.91,z,w,.06,d,cream)
        for(let i=-2;i<=2;i++){
          box(x+i*.18,y+1.06,z,.12,.26,.12,0x33422c)
          box(x+i*.18,y+1.24,z,.052,.14,.052,0x33422c)
          box(x+i*.18,y+1.04,z,.124,.09,.124,ivory)
        }
      }
    }
  }
  // Brick alcove and a row of honey-colored stone arch ribs.
  for(const z of [-4.3,-7.7,-10.52]){
    arch(0,1.31,z,2.08,.24)
    for(const q of [-1,1])box(q*2.2,.656,z,.26,1.312,.39,stone)
    box(0,2.91,z,.069,.56,.069,wood)
    box(0,2.59,z,.25,.24,.25,0xffdfa1)
  }
  arch(-9.95,1.46,-8.36,1.59,.33,Math.PI/2)
  for(const q of [-1,1]){
    box(-9.95,.73,-8.36+q*1.76,.68,1.46,.33,stone)
    box(q*2.04,.29,.59,.57,.58,.57,0x995434)
    for(let i=0;i<31;i++)box(q*2.04+.23*Math.sin(i),.91+rnd()*.61,.59+.18*Math.cos(i),.18,.62,.17,pick([0x65743d,0x414e2a,0x818349]),rnd()-.5,i*.5)
  }
  if(typeof document!=='undefined'){
    const cv=document.createElement('canvas');cv.width=710;cv.height=426
    const ctx=cv.getContext('2d');ctx.fillStyle='#48201c';ctx.fillRect(0,0,710,426)
    ctx.fillStyle='#f5dbaf';ctx.font='bold 81px serif';ctx.textAlign='center'
    ctx.fillText('RISTORANTE',355,128);ctx.fillText('Dulcisinfundo',355,234);ctx.fillText('21',355,349)
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
    const board=new T.Mesh(new T.PlaneGeometry(1.23,.738),new T.MeshBasicMaterial({map:tex}))
    board.position.set(2.23,2.19,.33);root.add(board)
  }
  for(const [lo,hi,x,z,len] of flights){
    const y=levels[lo][1],h=levels[hi][1]-y
    for(let j=0;j<32;j++){
      box(x+len*(j+.5)/32,y+h*(j+1)/32-.095,z,len/32,.19,2.09,stone)
      if(!(j%4))box(x+len*(j+.5)/32,y+h*(j+1)/32+.45,z-.98,.08,.91,.08,wood)
    }
    box(x+len/2,y+h/2+.94,z-.98,Math.hypot(len,h),.093,.086,wood,Math.atan2(h,len))
  }
  for(const [x,z] of doors.slice(0,1))for(let j=-4;j<=4;j++)for(let i=0;i<4;i++)box(x+j*.36,-.06,z+i*.27,.355,.11,.265,pick([0x988578,0x9c8c78,0xa38f76]))
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
