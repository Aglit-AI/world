// Torre Pettini on Via San Matteo. OSM contributors w182534070.
// Commons Torre_Pettini.jpg and Via_San_Matteo,_Arco_della_Cancelleria_&_Torre_Pettini.
// Timber floors and household program inferred. Interior rotation follows the road.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const names=[[["Androne","Bottega"],["Pianerottolo","Deposito delle stoffe"],["Pianerottolo","Banco dei conti"],["Pianerottolo","Dispensa"],["Pianerottolo","Cucina"],["Pianerottolo","Soggiorno"],["Pianerottolo","Camera di famiglia"],["Pianerottolo","Camera di servizio"],["Pianerottolo","Studio"],["Belvedere","Terrazza"]]]
const C=.45,S=Math.sqrt(1-C*C)
const towers=[{id:'w182534070',name:'Torre Pettini',shift:[24.66,-39.94],half:2.24,
  anchors:[[21.16,-40.68],[25.93,-43.28],[28.1,-38.94],[23.33,-36.78]],way:182534070}]
const rise=3.33
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const [a,b]=frame.position(43.4678131,11.04293975)
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length===1&&h.rim[0].length===4)houses.add(h)
  }
  for(const [index,survey] of towers.entries()){
    const floors=names[index],count=floors.length
    const site={...survey,origin:[43.4678131,11.04293975,C,S],height:(count-1)*rise+1.06,
      source:'https://www.openstreetmap.org/way/'+survey.way}
    const w=site.half
    function layout({entry,room,block}){
      entry(0,2.57,1.65)
      room(floors[0][0],0,1.785,w*2,1.57)
      room(floors[0][1],(w+.42)/2,-.785,w-.42,3.57)
      room('Scala',(.42-w)/2,-.785,w+.42,3.57)
      for(const s of [-1,1]){
        block(s*(w-.105),0,.21,5.14)
        block(s*(w+.825)/2,2.45,w-.825,.24)
      }
      block(0,-2.45,w*2,.24)
      block(.42,-.67,.1,3.34)
      block(-.64,-.04,.092,2.08)
      block((w+.4)/2,-2.045,w-.95,.5,.88)
    }
    mount({cells:new Map([[0,{houses}]])},frame,site,layout,(T,root)=>draw(T,root,index,w,count))
    for(const h of houses){
      if(h.campusArt?.id!==site.id||h.campusArt.plans.length!==1)continue
      h.levels=count
      connect(h.campusArt,site,floors,a+site.shift[0],b+site.shift[1])
    }
  }
}
function connect(art,site,floors,X,Z){
  const w=site.half,last=floors.length-1
  const local=(u,v)=>[C*(u-X)+S*(v-Z),C*(v-Z)-S*(u-X)]
  const plans=art.plans,pt=plans[0]
  for(let k=1;k<=last;k++){
    const id=String(k)
    plans.push({...pt,id,floorLabel:id,y:k*rise,doors:[],features:[],
      footprints:[...pt.footprints,{kind:'partition',points:[[-w,2.33],[w,2.33],[w,2.57],[-w,2.57]]}],
      rooms:pt.rooms.map((r,n)=>({...r,id:r.id+'-'+k,name:floors[k][n]||'Scala'}))})
  }
  for(const [k,p] of plans.entries()){
    for(const d of [-1,1]){
      const target=plans[k+d]
      if(target)p.features.push({id:site.id+'-stair-'+k+'-'+d,kind:'stairs',name:'Scala',x:d>0?-1.16:-.11,z:1,to:[target.id]})
    }
  }
  let floor,offsetY,grade
  const feet=()=>(G.player?.pos?.y??offsetY+floor)-offsetY-floor
  function deck(x,z,y){
    if(Math.abs(x)>w||Math.abs(z)>2.571)return
    let h
    if(z<1&&x<.42){
      const f=Math.min(1,(1-z)/2.08)
      const dh=(x<-.64?f:2-f)*rise/2
      h=rise*Math.max(0,Math.min(last-1,Math.round((y-dh)/rise)))+dh
    }else h=rise*Math.max(0,Math.min(last,Math.round(y/rise)))
    if(Math.abs(y-h)<1.02)return h
  }
  art.walkAt=(u,v)=>{
    if(floor==null)return
    const h=deck(...local(u,v),feet())
    if(h!=null)return floor+h
  }
  const blocked=art.blockedAt,interior=art.interior
  art.blockedAt=(u,v)=>{
    if(blocked(u,v))return true
    if(floor==null)return false
    const [x,z]=local(u,v)
    if(Math.abs(x)>w)return false
    return (feet()>2.8&&z>=2.33&&z<=2.57)||(feet()>last*rise-.5&&x<-.64&&Math.abs(z-1)<.056)
  }
  art.mapAt=(u,v,y)=>{
    if(floor==null)return
    const [x,z]=local(u,v),h=deck(x,z,y+grade-floor)
    if(h==null)return
    const k=Math.round(h/rise),p=plans[k]
    return {id:p.id,plans,name:site.name,x,z,room:z>=1?floors[k][0]:x>.42?floors[k][1]:'Scala',
      planAngle:Math.atan2(S,C),outline:true,obstacles:p.footprints.map(f=>{
        const [[l,t],,[r,b]]=f.points
        return [(l+r)/2,0,(b+t)/2,r-l,f.kind==='partition'?rise:.88,b-t]
      })}
  }
  art.interior=(host,kit)=>{
    interior(host,kit)
    const {offset,store,solid,ground}=kit
    grade=ground(art.door.x,art.door.z)
    floor=grade+.05
    offsetY=offset?.y??0
    if(!offset||!store)return
    function hit(x,z,l,d,top,depth,kind='roof',extra={}){
      store.add(solid(offset.x+X+C*x-S*z,offset.z+Z+S*x+C*z,l/2,d/2,-Math.atan2(S,C),
        offsetY+floor+top-depth,offsetY+floor+top,kind,{noGrip:true,...extra}))
    }
    hit(0,2.45,2*w,.24,site.height,site.height-rise,'smooth')
    hit((-w-.64)/2,1,w-.64,.11,last*rise+.95,.95,'smooth')
    for(let k=1;k<=last;k++){
      hit(0,1.76,2*w-.2,1.52,rise*k,.16)
      hit((w+.42)/2,-.69,w-.42,3.38,rise*k,.16)
      hit((w+.4)/2,-2.045,w-.95,.5,rise*k+.88,.88,'smooth')
      const mid=(k-.5)*rise
      hit((.42-w)/2,-1.71,w+.42,1.26,mid,.16)
      for(const s of [-1,1])for(let j=0;j<14;j++){
        const nSteps=14 // Subdivide contacts independently of the visible iron treads.
        const z=1-2.08*(j+.5)/nSteps
        hit(s<0?(-w-.44)/2:-.11,z,s<0?w-.9:.96,2.08/nSteps,mid+s*(nSteps-.5-j)*rise/(2*nSteps)+rise/(4*nSteps),.34,'smooth',
          {stair:true,sampleTop:(m,n)=>offsetY+floor+mid+s*rise/2*Math.max(0,Math.min(1,(1.08+local(m-offset.x,n-offset.z)[1])/2.08))})
      }
    }
  }
}
function draw(T,root,index,w,count){
  const parts=[],p=new T.Object3D()
  let seed=4070
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const lime=[0xb88d68,0xb38864,0xb59170,0xa48160,0xb89072,0xbfa07d]
  const brick=[0xb17652,0xbb8666,0x9a6047,0xb67958]
  const woodRail=0x98552f,dark=0x5e3929
  function pick(colors){return colors[Math.floor(rnd()*colors.length)]}
  function box(x,y,z,l,h,d,color,yaw=0,roll=0){
    p.position.set(x,y,z)
    p.rotation.set(0,yaw,roll)
    p.scale.set(l,h,d)
    p.updateMatrix()
    parts.push([p.matrix.clone(),color])
  }
  const glass=new T.MeshBasicMaterial({color:0xa6d4e3,transparent:true,opacity:.115,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  for(let k=0;k<count;k++){
    const base=rise*k
    const roof=k===count-1
    const r=roof?0:!k?.825:(k===2||k===6||k===8?.173:0)
    const sill=k===0?0:1.32
    const spring=k===0?2.16:1.86
    const cap=!k?.42:.03
    for(let face=0;face<4;face++){
      const a=face*Math.PI/2,c=Math.cos(a),s=Math.sin(a)
      const span=face%2?2.57:w,z=face%2?w:2.57
      function band(l,b,y,h,tints){
        if(b<=l+.012)return
        const x=(l+b)/2
        box(c*x+s*(z-.112),y,c*(z-.112)-s*x,b-l,h+.003,.16,0x897864,a)
        while(l<b-.012){
          let d=.29+rnd()*.4
          if(l+d+.18>b)d=b-l
          const m=l+d/2
          box(c*m+s*z,y,c*z-s*m,d-.015,h-.021,.09+rnd()*.03,pick(tints),a)
          l+=d
        }
      }
      for(let n=0;n<(roof?6:19);n++){
        const h=rise/19,y=(n+.5)*h
        if(face!==0){band(-span,span,base+y,h,lime);continue}
        const gap=y>=sill&&y<spring+cap?r*(1-Math.max(0,(y-spring)/cap)**2):0
        if(gap){band(-w,-gap,base+y,h,lime);band(gap,w,base+y,h,lime)}
        else band(-w,w,base+y,h,lime)
      }
    }
    if(r){
      const R=r+.09
      const head=spring
      const height=cap+.07
      if(!k)for(let i=-10;i<=10;i++){
        const t=i/10.5
        box(R*t,base+head+height*(1-t*t),2.644,Math.hypot(R,2*height*t)/10.5+.003,.183,.14,
          i%2?0xa99574:0xc3ad8b,0,Math.atan2(-2*height*t,R))
      }
      if(k){
        const pane=new T.Mesh(new T.BoxGeometry(2*r,spring+cap-sill,.02),glass)
        pane.position.set(0,base+(spring+cap+sill)/2,2.47)
        pane.name='pettini'+'-'+k
        pane.userData.glass=true
        root.add(pane)
        for(const t of [-1,1])box(t*r,base+(spring+sill)/2,2.49,.061,spring-sill,.124,dark)
        if(r>.32){
          box(0,base+(spring+cap+sill)/2,2.5,.048,spring+cap-sill,.097,dark)
          box(0,base+spring-.46,2.49,r*2,.061,.11,dark)
        }
        box(0,base+sill,2.54,r*2+.25,.12,.35,0xc1ad8d)
      }
    }
    // Three columns of putlog sockets and a leafy patch under the coping.
    if(!roof)for(let face=0;face<4;face++){
      const a=face*Math.PI/2,c=Math.cos(a),s=Math.sin(a),z=face%2?w:2.57
      for(const level of [.47,2.16])for(const x of [-1.32,0,1.32]){
        if(face===0&&!k&&!x)continue
        box(c*x+s*(z+.068),base+level,c*(z+.068)-s*x,.157,.17,.049,0x45342a,a)
        box(c*x+s*(z+.075),base+level-.11,c*(z+.075)-s*x,.225,.057,.071,0xe1b481,a)
      }
      if(k===count-2&&face<2)for(let q=0;q<134;q++){
        const t=rnd(),x=(face===0?-1:1)*(1.15+t*.89)+.22*rnd()
        box(c*x+s*(z+.149),base+rise+.65-rnd()*(.74+2.2*t),c*(z+.149)-s*x,
          .087+rnd()*.16,.13,.11,pick([0x544f2e,0x38412b,0x657037]),a,rnd())
      }
    }
    if(!k){
      box(0,-.53,0,w*2,1.04,5.13,0x917a64)
      for(const s of [-1,1])for(let j=0;j<8;j++)
        box(s*.965,.14+j*.28,2.593,.276,.27,.175,pick([0xbfac91,0xc6b498,0xa99274]))
    }
    if(roof)for(const s of [-1,1]){
      box(s*w,base+1.04,0,.41,.115,5.54,0x916442)
      box(0,base+1.04,s*2.57,w*2,.115,.41,0xdfd5bc)
    }
    box(0,base-.08,1.76,w*2-.2,.16,1.52,0x927357)
    box((w+.42)/2,base-.08,-.67,w-.42,.16,3.34,0x927357)
    for(let n=0;n<4;n++)for(let j=0;j<9;j++)
      box((j-4)*(w*2-.34)/9,base+.005,1.19+n*.38,(w*2-.34)/9-.009,.018,.369,k?pick(brick):pick(lime))
    for(let j=0;j<10;j++)box((w+.42)/2,base+.007,.83-j*.33,w-.57,.021,.324,0x9a7653)
    if(!roof)for(let j=0;j<3;j++)box(0,base+3.09,1.17+j*.54,w*2-.3,.19,.14,dark)
    box(.42,base+(roof?.5:rise/2),-.67,.1,roof?1:rise,3.34,0xc3ae89)
    if(roof)box(-.64,base+.5,-.04,.092,1,2.08,0xb9a07b)
    else{
      for(let j=0;j<=10;j++){
        const t=j/10
        for(const sign of [-1,1]){
          const y=base+rise/2+sign*(1-t)*rise/2
          box(-.64,y+.42,1-2.08*t,.033,.91,.031,0x413936)
          if(j!==10){
            p.position.set(-.64,y+.89-sign*rise/40,1-2.08*(t+.05))
            p.rotation.set(-sign*Math.atan2(rise,4.16),0,0)
            p.scale.set(.072,.078,.273)
            p.updateMatrix()
            parts.push([p.matrix.clone(),woodRail])
          }
        }
      }
    }
    if(k<count-1){
      box((.42-w)/2,base+rise/2-.08,-1.71,w+.42,.16,1.26,0xad9878)
      for(const sign of [-1,1]){
        const n=sign<0?7:6
        for(let j=0;j<n;j++){
          const y=base+rise/2+sign*(n-.5-j)*rise/(2*n)
          box(sign<0?(-w-.44)/2:-.11,y-.052,1-2.08*(j+.5)/n,sign<0?w-.9:.96,.103,2.08/n+.004,0x624027)
        }
      }
    }else box((-w-.64)/2,base+.47,1,w-.64,.94,.11,dark)
    const desk=(w+.4)/2,wood=0x89623f
    const furnishing=(x,y,l,h,d,color)=>box(desk+x,base+y,-2.04,l,h,d,color)
    if(k===6||k===7){
      furnishing(0,.36,1.44,.53,.58,wood)
      furnishing(0,.68,1.42,.18,.63,k===6?0x884431:0x63735a)
      furnishing(.43,.84,.4,.16,.51,0xffe2bd)
    }else if(roof){
      furnishing(0,.44,1.12,.82,.36,0x9d7650)
      furnishing(0,.89,1.23,.08,.41,0x574331)
    }else{
      furnishing(0,.4,1.29,.81,.5,dark)
      furnishing(0,.85,1.36,.115,.55,wood)
      if(k===0||k===1){
        for(let i=0;i<6;i++){
          const x=(i-2.5)*.19
          furnishing(x,1.2,.17,.59,.34,[0x9a3434,0xddb458,0x426c75][i%3])
          furnishing(x,1.2,.174,.047,.35,0xe4d5ae)
          furnishing(x,1.54,.083,.11,.08,wood)
        }
      }else if(k===3||k===4){
        for(const x of [-.35,.04,.43]){
          furnishing(x,1.11,.25,.38,.24,0x9b533a)
          furnishing(x,1.33,.16,.12,.15,0xb07150)
          furnishing(x,1.42,.21,.065,.2,0x774633)
        }
      }else for(let j=0;j<7;j++){
        furnishing(.46-j*.144,1.1,.123,.36+rnd()*.17,.28,pick([0x793426,0x544323,0x656333]))
        furnishing(.46-j*.144,1.16,.127,.022,.291,0xd8b464)
      }
    }
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.95}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
