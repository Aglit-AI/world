// Casa di Santa Fina, OSM contributors w182521914. Low tiled canopy,
// rough wall, small high windows. Rooms and domestic annex inferred.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const s=.3844,c=-Math.sqrt(1-s*s)
const site={id:'w182521914',name:'Casa di Santa Fina',height:7.68,origin:[43.4678131,11.04293975,c,s],shift:[180,75.673],anchors:[[150.31,73.74],[151.18,72.01],[160.72,62.9],[166.78,68.97],[162.02,72.87],[169.38,81.97],[171.98,80.24],[171.12,79.37],[181.52,75.04],[191.05,72.44],[195.82,80.67],[190.62,85.01],[187.59,78.51],[183.69,80.24],[168.95,91.51],[157.68,77.64],[153.78,74.61]],
 source:'https://commons.wikimedia.org/wiki/File:Casa_di_Santa_Fina.JPG'}
const levels=[["PT",0,[[-1.65,-5.56,3.55,5.56,"Casa di Santa Fina"],[-6,-5.46,4.35,4.83,"Focolare"],[-11.46,-5.54,5.46,4.22,"Cucina"],[-11.57,-10.84,5.26,5.3,"Dispensa"],[1.9,-3.35,7.22,3.35,"Sala delle viole"],[1.9,-6.77,9.73,3.42,"Scala"],[9.12,-3.35,3.11,1.56,"Passaggio"],[11.63,-8.83,4.84,7.1,"Laboratorio"],[13.57,-1.73,4.84,6.74,"Corridoio"],[15.33,5.01,4.82,5.61,"Stanza del custode"],[11.33,11.5,5.71,5.04,"Ingresso privato"],[17.04,10.62,5.44,4.55,"Archivio"],[22.48,12.24,2.11,1.73,"Servizi"]]],["1",3.65,[[-1.65,-5.56,3.55,5.56,"Stanza di Fina"],[-6,-5.46,4.35,4.83,"Camera privata"],[-11.46,-5.54,5.46,4.22,"Cucina privata"],[-11.57,-10.84,5.26,5.3,"Bagno"],[1.9,-3.35,7.22,3.35,"Sala della casa"],[1.9,-6.77,9.73,3.42,"Pianerottolo"],[9.12,-3.35,3.11,1.56,"Andito"],[11.63,-8.83,4.84,7.1,"Studio"],[13.57,-1.73,4.84,6.74,"Galleria"],[15.33,5.01,4.82,5.61,"Camera"],[11.33,11.5,5.71,5.04,"Salotto"],[17.04,10.62,5.44,4.55,"Camera doppia"],[22.48,12.24,2.11,1.73,"Ripostiglio"]]]]
const flights=[[0,1,3.51,-5.11,6.18]]
const outline=site.anchors.map(([x,z])=>[c*(x-180)+s*(z-75.673),c*(z-75.673)-s*(x-180)])
const walls=[]
function partition(x,a,b,gap,vertical=true){
  for(const [l,h] of [[a,gap-.92],[gap+.92,b]])if(h>l)walls.push(vertical?[x,(l+h)/2,.18,h-l]:[(l+h)/2,x,h-l,.18])
}
partition(-1.65,-5.56,0,-2.84)
partition(-6,-5.46,-.68,-2.89)
partition(-5.54,-11.46,-6,-8.66,false)
partition(1.9,-5.56,0,-2.39)
partition(-3.35,1.9,9.12,2.99,false)
partition(11.63,-8.83,-1.73,-4.5)
partition(-1.73,12.32,18.7,15.18,false)
partition(5.01,14.28,20.29,17.16,false)
partition(10.62,15.58,23.38,18.21,false)
partition(17.04,10.62,17.18,13.58)
const doors=[[0,0],[11.26,15.24]]
const shell=[]
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(doors.every(([p,q])=>Math.hypot(a-p,b-q)>1.47))shell.push([a,b,.57,.51])
  }
})
const furniture=[[-.97,-4.45,.86,1.28],[-4.2,-4.53,1.62,.92],[-10.36,-3.48,1.53,1.92],[-8.3,-9.2,2.67,.86],
 [6.63,-1.21,2.11,1.14],[14.63,-7.26,1.74,1.37],[18.93,8.59,1.45,1.17],[15.06,12.54,1.28,1.27],[20.24,13.62,1.33,1.44]]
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
  return g.delta*Math.max(0,Math.min(1,(z-1)/10))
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
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===17)houses.add(h)
  const g={delta:0}
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,(T,root)=>draw(T,root,g))
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=2
    adapt(h.campusArt,frame,g)
  }
}
function adapt(art,frame,g){
  const annexYaw=-Math.atan2(outline[3][1]-outline[2][1],outline[3][0]-outline[2][0])-Math.PI
  const yawAt=x=>x===doors[1][0]?annexYaw:0

  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+180,Z=b+75.673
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
    for(const [a,b] of doors){
      const yaw=yawAt(a),u=x-a,v=z-b
      if(feet()-grade(a,b,g)>2&&Math.abs(u*Math.cos(yaw)-v*Math.sin(yaw))<1.48&&
        Math.abs(u*Math.sin(yaw)+v*Math.cos(yaw))<.4)return true
    }
    return blocked(u,v)
  }
  art.interior=(h,kit)=>{
    base(h,{...kit,store:null})
    floor=kit.ground(art.door.x,art.door.z)+.05
    const house=h.doors.find(d=>Math.abs(local(d.x,d.z)[0]-11.26)<.1)
    if(house){
      house.normal+=annexYaw
      house.y=kit.ground(house.x,house.z)+.05
      g.delta=house.y-floor
    }
    const {offset,store,solid}=kit
    oy=offset?.y??0
    if(!store||!offset)return
    function hit(x,z,w,d,y,t,kind='roof',extra={},yaw=0){
      store.add(solid(offset.x+X+c*x-s*z,offset.z+Z+s*x+c*z,w/2,d/2,yaw-Math.atan2(s,c),
        oy+floor+y-t,oy+floor+y,kind,{noGrip:true,...extra}))
    }
    for(const f of [...walls,...shell])hit(...f,7.44,11,'smooth')

    for(const [x,z] of doors)hit(x,z,2.4,.26,7.44+grade(x,z,g),4.4,'smooth',{},yawAt(x))
    for(const [k,[id,y,rs]] of levels.entries()){
      for(const f of furniture)if(rs.some(([l,t,w,d])=>f[0]>=l&&f[0]<=l+w&&f[1]>=t&&f[1]<=t+d))hit(...f,y+1+grade(f[0],f[1],g),1,'smooth')
      slabs(k,(x,z,w,d)=>{
        hit(x,z,w,d,y+grade(x,z,g),.24,'roof',z>1&&z<11?{stair:true,sampleTop:(u,v)=>oy+floor+y+grade(...local(u-offset.x,v-offset.z),g)}:{})
      })
    }
    for(const [lo,hi,x,z,len] of flights){
      const y=levels[lo][1],h=levels[hi][1]-levels[lo][1]
      for(let j=0;j<32;j++)hit(x+len*(j+.5)/32,z,len/32,2.1,y+h*(j+1)/32,.32,'smooth',
        {stair:true,sampleTop:(u,v)=>oy+floor+y+h*(local(u-offset.x,v-offset.z)[0]-x)/len})
    }
  }
}
function slabs(k,add){
  for(let i=0;i<100;i++){
    const z=-12.82+(i+.5)*.325,cuts=crossings(z)
    for(let j=0;j<cuts.length;j+=2){
      const l=cuts[j],r=cuts[j+1]
      const gap=flights.find(([lo,hi,x,t])=>hi===k&&Math.abs(t-z)<1.09&&x>=l&&x<r)
      for(const [a,b] of gap?[[l,gap[2]],[gap[2]+gap[4],r]]:[[l,r]])if(b>a+.01)add((a+b)/2,z,b-a,.325)
    }
  }
}
function draw(T,root,g){


  let seed=914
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
    const edges=i===7?[0,3.21,7.94,L]:i===2?[0,L]:Array.from({length:Math.ceil(L/4.54)+1},(_,j)=>L*j/Math.ceil(L/4.54))
    span(0,L,7.24,.29,.42,stone)
    span(0,L,7.42,.17,.88,wood)
    for(let j=0;j<L;j+=.28)span(j,j+.26,7.55,.133,.91,pick(tile))
    for(let j=1;j<edges.length;j++){
      const l=edges[j-1],r=edges[j],t=(l+r)/2
      for(let k=0;k<2;k++){
        const gate=!k&&((i===7&&j===3)||i===2),y=k*3.65
        const opening=gate?2.16:r-l>2.51&&(k||i!==7)?.75:0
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
      const n=Math.ceil(w/.55),m=Math.ceil(d/.62)
      for(let j=0;j<n;j++)for(let l=0;l<m;l++)box(x-w/2+(j+.5)*w/n,y-.027,z-d/2+(l+.5)*d/m,w/n-.01,.054,d/m-.01,pick(k?tile:[0x927457,0x866d52,0xa2815e,0x9b8065]))
      if(!flights.some(f=>Math.abs(z-f[3])<1.21))for(let u=Math.ceil((x-w/2+.07)/1.58)*1.58;u<x+w/2-.07;u+=1.58)box(u,y+3.33,z,.17,.22,d+.003,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      if(!k&&j===1){
        box(x,.55,z,w,1.1,d,stone)
        box(x,.47,z+.47,1.17,.76,.045,0x33231c)
        box(x,1.82,z,.94,1.52,.58,cream)
        for(let i=0;i<6;i++)box(x-.46+i*.17,.23,z+.5,.27,.136,.28,wood,i*.34)
        continue
      }
      if(k&&(j===0||j===6)){
        box(x,y+.32,z,1.13,.49,1.62,wood)
        for(let i=0;i<5;i++)box(x-.45+i*.228,y+.597,z,.211,.08,1.6,0x9b6541)
        box(x,y+.712,z-.45,.89,.15,.43,ivory)
        continue
      }
      box(x,y+.41,z,w,.82,d,wood);box(x,y+.87,z,w,.13,d,0x94673e)
      for(let i=0;i<5;i++)box(x+(i-2)*.15,y+1.03,z,.12,.2,.15,pick(tile))
    }
  }
  for(const q of [-1,1]){
    box(q*1.14,1.36,.18,.21,2.72,.41,0x524235)
    box(q*.89,2.77,.59,.137,.152,1.28,wood)
    box(q*.89,2.53,.57,.11,.11,1.11,wood,0,0,-.52)
  }
  box(0,2.92,.72,2.96,.147,1.65,wood,0,0,.31)
  for(let n=0;n<18;n++)box((n-8.5)*.17,3.033,.72,.159,.12,1.76,pick(tile),0,0,.31)
  for(const q of [-1,1])box(-1.47+q*.093,1.67,.29,.134,.176,.073,0x403739)
  // Original painted votive of yellow flowers on the wall by the hearth.
  box(.93,1.78,-5.23,1.42,1.95,.12,wood)
  box(.93,1.78,-5.15,1.31,1.84,.042,0x425768)
  for(let n=0;n<17;n++){
    const x=.44+rnd()*.96,y=1.16+1.26*rnd()
    box(x,(y+1)/2,-5.109,.012,y-1,.026,0x879154)
    for(let v=0;v<5;v++)box(x+.046*Math.cos(1.257*v),y+.046*Math.sin(1.257*v),-5.076,.058,.067,.02,0xe2b846,1.257*v)
  }
  if(typeof document!=='undefined'){
    const cv=document.createElement('canvas');cv.width=710;cv.height=426
    const ctx=cv.getContext('2d');ctx.fillStyle='#cdc1a9';ctx.fillRect(0,0,710,426)
    ctx.fillStyle='#503831';ctx.font='bold 81px serif';ctx.textAlign='center'
    ctx.fillText('CASA DI',355,128);ctx.fillText('SANTA FINA',355,234);ctx.fillText('1238 – 1253',355,349)
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
    const board=new T.Mesh(new T.PlaneGeometry(.76,.456),new T.MeshBasicMaterial({map:tex}))
    board.position.set(1.77,1.65,.33);root.add(board)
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
