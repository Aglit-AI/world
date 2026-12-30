// Torri degli Ardinghelli. OSM contributors w182529611, w182531255.
// Commons San_gimignano_piazza_della_cisterna_04_torre and _02_torre.
// Distinct east facades and heights. No modern bridge across the intervening house.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const names=[[["Androne","Banco dei cambi"],["Scala","Archivio"],["Scala","Studio"],["Scala","Dispensa"],["Scala","Camera di famiglia"],["Scala","Camera di servizio"],["Scala","Belvedere"]],[["Ingresso","Bottega"],["Scala","Scrittoio"],["Scala","Sala dei mercanti"],["Scala","Camera"],["Scala","Guardaroba"]]]
const pair=[
  {id:'q3995745',name:'Torre degli Ardinghelli',shift:[35.57,28.02],half:1.94,
   anchors:[[32.86,26.07],[38.5,26.07],[38.06,29.97],[32.86,29.97]],way:182529611},
  {id:'q3995745-pellari',name:'Torre dei Pellari',shift:[35.12,37.12],half:2.37,
   anchors:[[32.43,39.5],[32.86,34.73],[37.63,34.73],[37.63,39.5]],way:182531255}
]
const rise=3.33
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const [a,b]=frame.position(43.4678131,11.04293975)
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length===1&&h.rim[0].length===4)houses.add(h)
  }
  for(const [index,survey] of pair.entries()){
    const floors=names[index],count=floors.length
    const site={...survey,origin:[43.4678131,11.04293975,0,-1],height:count*rise+.28,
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
  const local=(u,v)=>[Z-v,u-X]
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
      planAngle:-Math.PI/2,outline:true,obstacles:p.footprints.map(f=>{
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
      store.add(solid(offset.x+X+z,offset.z+Z-x,l/2,d/2,Math.PI/2,
        offsetY+floor+top-depth,offsetY+floor+top,kind,{noGrip:true,...extra}))
    }
    hit(0,2.45,2*w,.24,site.height,site.height-rise,'smooth')
    hit((-w-.64)/2,1,w-.64,.11,last*rise+.95,.95,'smooth')
    for(let k=1;k<=last;k++){
      hit(0,1.73,2*w,1.46,rise*k,.16)
      hit((w+.42)/2,-.69,w-.42,3.38,rise*k,.16)
      hit((w+.4)/2,-2.045,w-.95,.5,rise*k+.88,.88,'smooth')
      const mid=(k-.5)*rise
      hit((.42-w)/2,-1.71,w+.42,1.26,mid,.16)
      for(let j=0;j<10;j++)for(const s of [-1,1]){
        const z=1-2.08*(j+.5)/10
        hit(s<0?(-w-.44)/2:-.11,z,s<0?w-.9:.96,.208,mid+s*(9.5-j)*rise/20+rise/40,.34,'smooth',
          {stair:true,sampleTop:(m,n)=>offsetY+floor+mid+s*rise/2*Math.max(0,Math.min(1,(m-offset.x-X+1.08)/2.08))})
      }
    }
  }
}
function draw(T,root,index,w,count){
  const parts=[],p=new T.Object3D()
  let seed=index?255:611
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const lime=[0xb1a38a,0xcabca1,0xb7aa92,0xb5a48f,0xa19179,0xc6b499]
  const brick=[0xb17652,0xbb8666,0x9a6047,0xb67958]
  const dark=0x5e3929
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
    const r=!k?.825:index?k===1?.94:.48:k<3?.61:k===4?.17:0
    const sill=k===0?0:index&&k>1?1.39:.61
    const spring=k===0?2.16:index?2.34:k===4?2.69:2.15
    const cap=k===2&&!index?.82:k===0?.39:index?.17:.09
    for(let face=0;face<4;face++){
      const a=face*Math.PI/2,c=Math.cos(a),s=Math.sin(a)
      const span=face%2?2.57:w,z=face%2?w:2.57
      function band(l,b,y,h,tints){
        if(b<=l+.012)return
        const x=(l+b)/2
        box(c*x+s*(z-.112),y,c*(z-.112)-s*x,b-l,h+.003,.16,0x806f59,a)
        while(l<b-.012){
          let d=.42+rnd()*.46
          if(l+d+.18>b)d=b-l
          const m=l+d/2
          box(c*m+s*z,y,c*z-s*m,d-.011,h-.013,.09+rnd()*.03,pick(tints),a)
          l+=d
        }
      }
      for(let n=0;n<13;n++){
        const h=rise/13,y=(n+.5)*h
        if(face!==0){band(-span,span,base+y,h,lime);continue}
        const recessed=index&&k>1&&y>.64&&y<2.79
        const edges=recessed?[-w,-1.23,1.23,w]:[-w,w]
        const gap=y>=sill&&y<spring+cap?r*(1-Math.max(0,(y-spring)/cap)**2):0
        for(let i=1;i<edges.length;i++){
          const l=edges[i-1],b=edges[i],colors=recessed&&i===2?brick:lime
          if(l>=gap||b<=-gap||!gap)band(l,b,base+y,h,colors)
          else{
            band(l,-gap,base+y,h,colors)
            band(gap,b,base+y,h,colors)
          }
        }
      }
    }
    if(r){
      const R=index&&k>1?1.26:r+.09
      const head=index&&k>1?2.61:spring
      const height=index&&k>1?.29:cap+.07
      for(let i=-10;i<=10;i++){
        const t=i/10.5
        box(R*t,base+head+height*(1-t*t),2.644,Math.hypot(R,2*height*t)/10.5+.003,.183,.14,
          i%2?0xa99574:0xc3ad8b,0,Math.atan2(-2*height*t,R))
      }
      if(k){
        const pane=new T.Mesh(new T.BoxGeometry(2*r,spring+cap-sill+rise/13,.02),glass)
        pane.position.set(0,base+(spring+cap+sill)/2,2.47)
        pane.name=(index?'pellari':'ardinghelli')+'-'+k
        pane.userData.glass=true
        root.add(pane)
        for(const t of [-1,1])box(t*r,base+(spring+sill)/2,2.49,.061,spring-sill,.124,dark)
        if(r>.32){
          box(0,base+(spring+cap+sill)/2,2.5,.048,spring+cap-sill,.097,dark)
          box(0,base+spring-.46,2.49,r*2,.061,.11,dark)
        }
        box(0,base+sill,2.54,r*2+.25,.12,.35,0xc1ad8d)
        if(!index&&k<3)box(0,base+sill+.245,2.53,2*r,.49,.117,0x914e31)
      }
    }
    for(const x of [-w+.33,w-.33]){
      box(x,base+2.83,2.642,.158,.19,.053,0x473c2e)
      if(k<4)box(x,base+2.58,2.69,.237,.27,.31,0x9c8d77)
    }
    // Ashlar at the former bridge bearings, left open to the sky.
    if(k===4)for(let j=0;j<3;j++)box((index?1:-1)*w,base+.25+j*.36,1.89,.32,.33,.57,0x9f8c70)
    box(0,base-.08,1.76,w*2-.2,.16,1.52,0x927357)
    box((w+.42)/2,base-.08,-.67,w-.42,.16,3.34,0x927357)
    for(let n=0;n<4;n++)for(let j=0;j<9;j++)
      box((j-4)*(w*2-.34)/9,base+.005,1.19+n*.38,(w*2-.34)/9-.009,.018,.369,k?pick(brick):pick(lime))
    for(let j=0;j<10;j++)box((w+.42)/2,base+.007,.83-j*.33,w-.57,.021,.324,0x9a7653)
    for(let j=0;j<3;j++)box(0,base+3.09,1.17+j*.54,w*2-.3,.19,.14,dark)
    box(.42,base+rise/2,-.67,.1,rise,3.34,0xc3ae89)
    box(-.64,base+rise/2,-.04,.092,rise,2.08,0xb9a07b)
    if(k<count-1){
      box((.42-w)/2,base+rise/2-.08,-1.71,w+.42,.16,1.26,0xad9878)
      for(let j=0;j<10;j++)for(const s of [-1,1]){
        const y=base+rise/2+s*(9.5-j)*rise/20
        box(s<0?(-w-.44)/2:-.11,y-.087,1-2.08*(j+.5)/10,s<0?w-.9:.96,.174,.213,0xb8956d)
      }
    }else box((-w-.64)/2,base+.47,1,w-.64,.94,.11,dark)
    const desk=(w+.4)/2
    box(desk,base+.41,-2.045,w-.95,.82,.5,dark)
    box(desk,base+.84,-2.045,w-.92,.083,.51,0x916442)
    if(!k&&!index){
      // Money changer's beam balance and two pans.
      box(desk,1.16,-2.06,.038,.59,.035,0x9b772d)
      box(desk,1.43,-2.06,.69,.035,.04,0xc4a047)
      for(const t of [-1,1]){
        box(desk+t*.27,1.28,-2.06,.013,.28,.017,0x896734)
        box(desk+t*.27,1.14,-2.06,.22,.029,.2,0xd8ba67)
      }
    }else for(let i=0;i<4;i++)
      box(desk,base+.92+i*.062,-2.04,.49,.057,.32,i%2?0x844a32:0xd4bc8e)
  }
  const y=count*rise
  box(0,y,0,w*2+.04,.17,5.2,0x807462)
  if(index){
    for(let j=-14;j<=14;j++)box(j*.168,y+.18,0,.156,.14,5.44,pick(brick))
  }else{
    for(const s of [-1,1]){
      box(s*(w-.18),y+.13,0,.39,.29,5.15,0xc2b696)
      box(0,y+.13,s*2.38,w*2,.29,.38,0xc2b696)
    }
    box(0,y+.094,0,2.21,.017,2.63,0x514c40)
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.95}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
