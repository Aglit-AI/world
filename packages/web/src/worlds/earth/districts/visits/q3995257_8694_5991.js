// Piazza del Duomo. OSM contributors w255644374 and w182554928.
// Commons San_Gimignano_-_Torre_rognosa_da_torre_grossa.JPG and
// San_gimignano_piazza_duomo_06_torre.JPG. Interpreted room divisions.
// Keep the separate mapped belfry piers and cap at 46–52 m.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const c=.256,s=Math.sqrt(1-c*c),origin=[43.4678131,11.04293975,c,s]
const rise=46/14
const floors=["Custodia","Cancelleria","Archivio","Galleria del palazzo","Camera del custode","Terrazza","Ripostiglio","Cella occidentale","Cella alta","Magazzino","Sala dei pesi","Stanza delle funi","Sala dei rintocchi","Sottocampana","Cella campanaria"].map((name,k)=>[k?'Pianerottolo':'Ingresso',name])
const tower={id:'q3995257',name:'Torre Rognosa',height:46,origin,half:1.94,
  shift:[49-4.74*c-2.88*s,-4.74*s+2.88*c],source:'https://www.openstreetmap.org/way/255644374',
  anchors:[[46.3,-6.44],[48.03,-2.97],[43.7,-1.24],[41.97,-4.71]]}
const palace={id:'q3891678',name:'Palazzo vecchio del Podestà',height:14.72,origin,
  shift:[49,0],source:'https://www.openstreetmap.org/way/182554928',
  anchors:[[37.63,-4.71],[41.1,-5.14],[51.93,-11.64],[54.53,-4.27],[63.64,6.13],[41.53,10.03]]}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const [a,b]=frame.position(origin[0],origin[1])
  const all=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)all.add(h)
  function one(site,n){
    const hits=[...all].filter(h=>h.rim?.length===1&&h.rim[0].length===n&&
      site.anchors.every(([x,z])=>h.rim[0].some(([u,v])=>Math.hypot(u-a-x,v-b-z)<.88)))
    return hits.length===1&&hits[0]
  }
  const shaft=one(tower,4),hall=one(palace,11)
  for(const h of [shaft,hall]){
    if(!h||h.lift||h.part||h.authored||h.protected||h.campusArt||h.model||h.edited||
      h.profile||h.tiered||h.residence||h.doors?.length||h.outlets?.length)return
  }
  const only=h=>({cells:new Map([[0,{houses:[h]}]])})
  mount(only(hall),frame,palace,palaceLayout,drawPalace)
  mount(only(shaft),frame,tower,towerLayout,drawTower)
  const X=a+49,Z=b
  shaft.levels=floors.length
  hall.levels=2
  connect(shaft.campusArt,tower,floors,a+tower.shift[0],b+tower.shift[1])
  gallery(hall.campusArt,X,Z)
  // Share the portal elevation even on the sloping piazza.
  for(const h of [shaft,hall]){
    const art=h.campusArt,interior=art.interior
    art.interior=(host,kit)=>{
      const grade=kit.ground(X+c*2.46-s*9.79,Z+s*2.46+c*9.79)
      interior(host,{...kit,ground:()=>grade})
    }
  }
  forecourt(hall.campusArt,X,Z)
}
// Link the two thresholds to the sloping square. Split the run so that
// uphill capsule checks meet only the next low edge, not a full-height box.
function forecourt(art,X,Z){
  const previous=art.walkAt,interior=art.interior
  const left=-7.39,step=1.5,width=10,depth=4.8
  const at=(x,z)=>[X+c*x-s*z,Z+s*x+c*z]
  const local=(x,z)=>[c*(x-X)+s*(z-Z),c*(z-Z)-s*(x-X)]
  let apron
  art.walkAt=(u,v)=>apron?.(...local(u,v))??previous(u,v)
  art.interior=(h,kit)=>{
    const floor=kit.ground(...at(2.46,9.79))+.05
    interior(h,kit)
    const {store,solid,offset,tri}=kit
    const edges=Array.from({length:width+1},(_,i)=>left+i*step)
    const slope=edges.map(x=>kit.ground(...at(x,9.79+depth))+.037-floor)
    apron=(x,z)=>{
      if(x<left-.001||x>edges[width]+.001||z<9.789||z>9.791+depth)return
      const t=Math.min(1,Math.max(0,(z-9.79)/depth))
      const q=Math.min(width,Math.max(0,(x-left)/step)),n=Math.min(width-1,Math.floor(q))
      return floor+slope[n]*Math.min(1-q+n,t)+slope[n+1]*Math.max(0,t+q-n-1)
    }
    for(let n=0;n<width;n++){
      const l=edges[n],r=edges[n+1]
      const pt=(x,z)=>{const [u,v]=at(x,z);return [u,apron(x,z),v]}
      const a=pt(l,9.79),b=pt(r,9.79),d=pt(l,14.59),e=pt(r,14.59)
      const color=['#ada18d','#b2a490','#b1a38e'][n%3]
      tri?.(a,d,b,color)
      tri?.(b,d,e,color)
      if(!offset||!store)continue
      for(let j=0;j<16;j++){
        const x=(l+r)/2,z=9.79+(j+.5)*.3
        const [u,v]=at(x,z),y=apron(x,z)
        store.add(solid(offset.x+u,offset.z+v,step/2,.15,-Math.atan2(s,c),
          offset.y+y-.19,offset.y+y+.06,'smooth',{noGrip:true,stair:true,
            sampleTop:(m,n)=>offset.y+(apron(...local(m-offset.x,n-offset.z))??y)}))
      }
    }
  }
}

function towerLayout({entry,room,block}){
      const w=tower.half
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
function connect(art,site,floors,X,Z){
  const w=site.half,last=floors.length-1
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const plans=art.plans,pt=plans[0]
  for(let k=1;k<=last;k++){
    const id=String(k)
    plans.push({...pt,id,floorLabel:id,y:k*rise,doors:k===3?pt.doors:[],features:k===3?[...pt.features]:[],
      footprints:k===3?[...pt.footprints]:[...pt.footprints,{kind:'partition',points:[[-w,2.33],[w,2.33],[w,2.57],[-w,2.57]]}],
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
    return (feet()>2.8&&Math.abs(feet()-3*rise)>1.6&&z>=2.33&&z<=2.57)||(feet()>last*rise-.5&&x<-.64&&Math.abs(z-1)<.056)
  }
  art.mapAt=(u,v,y)=>{
    if(floor==null)return
    const [x,z]=local(u,v),h=deck(x,z,y+grade-floor)
    if(h==null)return
    const k=Math.round(h/rise),p=plans[k]
    return {id:p.id,plans,name:site.name,x,z,room:z>=1?floors[k][0]:x>.42?floors[k][1]:'Scala',
      planAngle:Math.atan2(s,c),outline:true,obstacles:p.footprints.map(f=>{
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
      store.add(solid(offset.x+X+c*x-s*z,offset.z+Z+s*x+c*z,l/2,d/2,-Math.atan2(s,c),
        offsetY+floor+top-depth,offsetY+floor+top,kind,{noGrip:true,...extra}))
    }
    for(let k=1;k<=last;k++)if(k!==3)hit(0,2.45,2*w,.24,(k+1)*rise,rise,'smooth')
    hit((-w-.64)/2,1,w-.64,.11,last*rise+.95,.95,'smooth')
    for(let k=1;k<=last;k++){
      hit(0,1.73,2*w,1.46,rise*k,.16)
      hit((w+.42)/2,-.69,w-.42,3.38,rise*k,.16)
      hit((w+.4)/2,-2.045,w-.95,.5,rise*k+.88,.88,'smooth')
      const mid=(k-.5)*rise
      hit((.42-w)/2,-1.71,w+.42,1.26,mid,.16)
      for(let j=0;j<10;j++)for(const dir of [-1,1]){
        const z=1-2.08*(j+.5)/10
        hit(dir<0?(-w-.44)/2:-.11,z,dir<0?w-.9:.96,.208,mid+dir*(9.5-j)*rise/20+rise/40,.34,'smooth',
          {stair:true,sampleTop:(m,n)=>offsetY+floor+mid+dir*rise/2*Math.max(0,Math.min(1,(local(m-offset.x,n-offset.z)[1]+1.08)/2.08))})
      }
    }
  }
}
function palaceLayout({entry,room,block}){
  entry(2.46,9.79,8.36)
  entry(-4.74,9.79,2.21)
  room('Voltone',2.4,6.35,10.2,6.88)
  room('Vestibolo della torre',-5.1,7.625,4.8,4.34)
  room('Teatro dei Leggieri',2.4,-1.24,10.2,8.32)
  room('Palcoscenico',2.4,-7.73,10.2,4.66)
  room('Dietro le quinte',2.4,-10.77,10.2,1.42)
  room('Camerini',-4.97,-2.785,4.44,6.15)
  block(-7.27,1.91,.28,15.48)
  block(7.52,-.92,.32,21.42)
  block(2.36,-11.56,10.64,.24)
  block(-2.68,-8.71,.22,5.6)
  block(-4.97,-5.95,4.64,.21)
  for(const [l,r] of [[-7.43,-5.845],[-3.635,-1.72],[6.64,7.68]])block((l+r)/2,9.6,r-l,.38)
  for(const [l,r] of [[-2.6,.82],[4.1,7.37]])block((l+r)/2,2.97,r-l,.32,9.6)
  for(const x of [-.08,5])for(let i=0;i<6;i++)block(x,1.54-i*1.03,2.98,.49,1.07)
  for(const x of [-1.22,6.14])block(x,-5.53,.78,.41,6.3)
  block(2.46,-9.83,6,.16,6.26)
  block(-6.55,-2.86,.69,4,.96)
}
function gallery(art,X,Z){
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const Y=3*rise,pt=art.plans[0]
  art.plans.push({...pt,id:'1',floorLabel:'1',y:Y,features:[
    {id:palace.id+'-tower',name:tower.name,kind:'stairs',x:-4.74,z:5.5,to:[]}],
    rooms:[{id:'galleria',name:'Galleria del Podestà',kind:'hall',x:-7.17,z:5.45,w:14.53,d:4.0}],
    doors:[[-4.74,5.45,1.65,0]],footprints:[{kind:'partition',points:[[-7.2,5.45],[-5.565,5.45],[-5.565,5.6],[-7.2,5.6]]}]})
  const interior=art.interior,walk=art.walkAt,blocked=art.blockedAt,map=art.mapAt
  let floor,offsetY
  const upstairs=()=>floor!=null&&Math.abs((G.player?.pos?.y??0)-floor-offsetY-Y)<1.34
  const inside=(x,z)=>x>=-7.17&&x<=7.36&&z>=5.44&&z<=9.46
  art.walkAt=(u,v)=>{
    const [x,z]=local(u,v)
    return upstairs()&&inside(x,z)?floor+Y:walk(u,v)
  }
  art.mapAt=(u,v,y)=>{
    const [x,z]=local(u,v)
    if(inside(x,z)&&Math.abs(y-Y)<1.45)return {id:'1',name:palace.name,plans:art.plans,room:'Galleria del Podestà',
      x,z,planAngle:Math.atan2(s,c),outline:true,obstacles:[]}
    return map(u,v,y)
  }
  art.blockedAt=(u,v)=>{
    const [x,z]=local(u,v)
    if(upstairs()&&Math.abs(x)<7.57&&z>=5.35&&z<9.79){
      return Math.abs(x)>7.15||z>9.42||(z<5.61&&Math.abs(x+4.74)>.825)
    }
    return blocked(u,v)
  }
  art.interior=(host,kit)=>{
    interior(host,kit)
    floor=kit.ground(X,Z)+.05
    const {offset,solid,store}=kit
    offsetY=offset?.y??0
    if(!offset||!store)return
    function hit(x,z,w,d,y,h,kind){
      store.add(solid(offset.x+X+c*x-s*z,offset.z+Z+s*x+c*z,w/2,d/2,-Math.atan2(s,c),
        offset.y+floor+y-h,offset.y+floor+y,kind,{noGrip:true}))
    }
    hit(0,7.45,14.65,4,Y,.21,'roof')
    hit(0,9.6,14.7,.38,14.2,4.45,'smooth')
    hit(1.795,5.53,11.42,.15,13.97,4.13,'smooth')
    hit(-6.3825,5.53,1.635,.15,13.97,4.13,'smooth')
  }
}
function workshop(T,root,index){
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
  function pane(x,y,z,w,h,id){
    const m=new T.Mesh(new T.BoxGeometry(w,h,.026),glass)
    m.name=id
    m.userData.glass=true
    m.position.set(x,y+h/2,z)
    root.add(m)
  }
  function finish(){
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.98}),parts.length)
    parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
    root.add(mesh)
  }
  return {box,pane,finish,brick,lime,pick,dark,rnd}
}
function drawTower(T,root){
  const {box,pane,finish,lime,pick,dark,rnd,brick}=workshop(T,root,0)
  const w=tower.half,count=floors.length
  for(let k=0;k<count;k++){
    const base=rise*k
    // Stop the shaft below the separately mapped belfry.
    if(k<count-1){
      for(const side of [-1,1]){
        box(side*1.84,base+rise/2,0,.19,rise,5.02,0xa89a80)
        box(0,base+rise/2,-2.45,3.88,rise,.24,0xac9e89)
      }
      for(let face=0;face<4;face++){
        const a=face*Math.PI/2,C=Math.cos(a),S=Math.sin(a)
        const half=face%2?2.57:w,d=face%2?w:2.57
        function row(l,r,y){
          if(!(r>l))return
          if(!face)box((l+r)/2,y,2.43,r-l,rise/9+.006,.223,0x907f6b)
          while(l<r-.015){
            let length=.56+.63*rnd()
            if(l+length+.27>r)length=r-l
            const x=l+length/2
            box(C*x+S*d,y,C*d-S*x,length-.015,rise/9-.018,.097+rnd()*.043,pick(lime),a)
            l+=length
          }
        }
        for(let j=0;j<9;j++){
          const y=base+(j+.5)*rise/9
          const aperture=face===0?((k===0||k===3)&&j<7?.825:k===5&&j<6?.47:0):0
          if(!aperture)row(-half,half,y)
          else{row(-half,-aperture,y);row(aperture,half,y)}
        }
        if(k>4)for(const u of [-1.32,1.32])box(C*u+S*(d+.073),base+2.68,C*(d+.073)-S*u,.149,.19,.052,0x544c3e,a)
      }
      if(k===5){
        pane(0,base,2.43,.94,2.2,'rognosa-balcone')
        for(const x of [-.47,0,.47])box(x,base+1.1,2.49,.06,2.2,.1,dark)
        box(0,base,2.98,1.84,.19,1.16,0xa19881)
        for(let j=-5;j<=5;j++)box(.15*j,base+.54,3.47,.039,.97,.04,0x3d352c)
        box(0,base+1.04,3.47,1.68,.066,.064,0x42382c)
        box(0,base+2.48,3.12,2.27,.17,1.34,dark)
        for(let i=-6;i<=6;i++)box(i*.18,base+2.62,3.14,.166,.137,1.41,pick(brick))
      }
    }
    box(0,base-.08,1.76,w*2-.2,.16,1.52,0x927357)
    box((w+.42)/2,base-.08,-.67,w-.42,.16,3.34,0x927357)
    for(let n=0;n<4;n++)for(let j=0;j<9;j++)
      box((j-4)*(w*2-.34)/9,base+.005,1.19+n*.38,(w*2-.34)/9-.009,.018,.369,k?pick(brick):pick(lime))
    for(let j=0;j<10;j++)box((w+.42)/2,base+.007,.83-j*.33,w-.57,.021,.324,0x9a7653)
    if(k<count-1)for(let j=0;j<3;j++)box(0,base+3.09,1.17+j*.54,w*2-.3,.19,.14,dark)
    if(k<count-1)box(.42,base+rise/2,-.67,.1,rise,3.34,0xc3ae89)
    if(k<count-1)box(-.64,base+rise/2,-.04,.092,rise,2.08,0xb9a07b)
    if(k<count-1){
      box((.42-w)/2,base+rise/2-.08,-1.71,w+.42,.16,1.26,0xad9878)
      for(let j=0;j<10;j++)for(const s of [-1,1]){
        const y=base+rise/2+s*(9.5-j)*rise/20
        box(s<0?(-w-.44)/2:-.11,y-.087,1-2.08*(j+.5)/10,s<0?w-.9:.96,.174,.213,0xb8956d)
      }
    }else box((-w-.64)/2,base+.47,1,w-.64,.94,.11,dark)
    if(k<count-1){
      box(1.17,base+.41,-2.045,.99,.82,.5,dark)
      box(1.17,base+.86,-2.045,1.02,.08,.51,0x8e6547)
      for(let n=0;n<4;n++)box(1.2,base+.94+n*.075,-2.06,.48,.068,.36,n%2?0x8d5941:0xe0cfaa)
    }
  }
  // Cast bronze civic bell within the four original raised supports.
  const profile=[[.014,1.31],[.27,1.27],[.4,1.12],[.46,.59],[.63,.21],[.73,.15],[.73,.033],[.61,.03],[.52,.18],[.31,.92],[.01,1.14]]
  const bell=new T.Mesh(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),32),
    new T.MeshStandardMaterial({color:0x594a2e,metalness:.48,roughness:.52,side:T.DoubleSide}))
  bell.position.set(0,47.25,0)
  root.add(bell)
  box(0,48.68,0,2.47,.236,.3,dark)
  box(0,47.42,0,.12,.98,.12,0x443a28)
  for(const a of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
    const C=Math.cos(a),S=Math.sin(a)
    for(let n=0;n<15;n++){
      const t=(n+.5)*Math.PI/15,x=1.09*Math.cos(t)
      box(C*x+S*1.13,47.98+.93*Math.sin(t),C*1.13-S*x,.25,.28,.25,pick(lime),a,t)
    }
  }
  const cap=new T.Mesh(new T.ConeGeometry(2.06,1.73,4),new T.MeshStandardMaterial({color:0xb57443,roughness:.88}))
  cap.rotation.y=Math.PI/4
  cap.position.y=51.21
  root.add(cap)
  finish()
}
function drawPalace(T,root){
  const {box,pane,finish,lime,brick,pick,dark,rnd}=workshop(T,root,1)
  const Y=3*rise
  // Extend the masonry below the downhill end of the portico.
  for(let n=0;n<14;n++){
    box(.1,-.135-n*.269,9.57,15.04,.272,.36,pick(lime))
    for(const x of [-7.27,7.52])box(x,-.135-n*.269,1.91,.28,.272,15.48,pick(lime))
  }
  const lights=[-4.21,.11,4.43]
  const profile=(x,y,r,h,z,depth,width,colors)=>{
    for(let n=0;n<31;n++){
      const t=Math.PI*(n+.5)/31
      box(x+r*Math.cos(t),y+h*Math.sin(t),z,width,Math.hypot(r*Math.sin(t),h*Math.cos(t))*.104,depth,
        pick(colors),0,Math.atan2(r*Math.sin(t),h*Math.cos(t)))
    }
  }
  function course(l,r,y,palette){
    if(r<=l)return
    box((l+r)/2,y,9.57,r-l,.272,.27,0x826c56)
    while(l<r-.014){
      let w=.36+rnd()*.52
      if(l+w+.25>r)w=r-l
      box(l+w/2,y,9.735,w-.013,.251,.128+rnd()*.065,pick(palette))
      l+=w
    }
  }
  for(let j=0;j<52;j++){
    const y=.265*(j+.5),holes=[]
    if(y<8.36)holes.push([2.46,Math.sqrt(4.18**2-Math.max(0,y-4.18)**2)])
    if(y<3.66)holes.push([-4.74,1.105*Math.sqrt(1-Math.max(0,(y-2.78)/.88)**2)])
    if(y>10.38&&y<12.92)for(const x of lights)holes.push([x,Math.sqrt(.859**2-Math.max(0,y-12.07)**2)])
    let left=-7.44
    const palette=y<9.73?lime:brick
    for(const [x,r] of holes.sort((a,b)=>a[0]-b[0])){
      course(left,x-r,y,palette)
      left=x+r
    }
    course(left,7.65,y,palette)
  }
  profile(2.46,4.18,4.41,4.41,9.81,.27,.48,lime)
  profile(-4.74,2.78,1.24,1.04,9.81,.26,.24,lime)
  for(const t of [-1,1]){
    box(2.46+t*4.36,4.12,9.76,.62,.18,.48,0xceb996)
    box(-4.74+t*1.257,1.4,9.76,.32,2.8,.36,0xc2b295)
  }
  for(const x of lights){
    profile(x,12.07,.975,.964,9.81,.19,.204,brick)
    pane(x,10.37,9.58,1.72,2.58,'podesta-'+x)
    for(const j of [-1,0,1])box(x+j*.812,11.38,9.65,.06,2.03,.134,dark)
    for(const y of [10.43,11.31,12.09])box(x,y,9.68,1.76,.069,.126,dark)
  }
  for(const y of [9.92,10.23,13.48,13.76])box(.1,y,9.79,15.17,.129,.38,0xc4a987)
  for(let j=0;j<84;j++)box(-7.39+j*.18,13.62,9.88,.107,.164,.168,0xb89170)
  for(let j=0;j<10;j++)box(-6.97+j*1.57,14.23,9.53,.87,.97,.51,pick(brick))
  // Barrel vault and its inner ribs.
  for(let j=0;j<32;j++){
    const a=(j+.5)*Math.PI/32
    box(2.46+4.23*Math.cos(a),4.18+4.23*Math.sin(a),6.35,.21,.433,6.34,0xb9a082,0,a)
  }
  for(const z of [3.4,6.22,9.28])profile(2.46,4.18,4.18,4.18,z,.245,.18,lime)
  // Facade returns, recessed rear service wing, exposed red-tile roof.
  for(const [x,z,w,d] of [[-7.27,1.91,.28,15.48],[7.52,-.92,.32,21.42],[2.36,-11.56,10.64,.24],
    [-2.68,-8.71,.22,5.6],[-4.97,-5.95,4.64,.21]])box(x,6.83,z,w,13.66,d,0xbc9d79)
  for(let n=0;n<58;n++){
    const x=-7.27+n*.255,back=x< -2.69?-6:-11.64
    if(x>=-6.68&&x<=-2.8){
      box(x,13.75,7.54,.245,.155,4.07,pick(brick))
      box(x,13.75,-2.86,.245,.155,6.3,pick(brick))
    }else box(x,13.75,(9.57+back)/2,.245,.155,9.57-back,pick(brick))
  }
  box(0,Y-.106,7.45,14.65,.21,4,0x8a6c4f)
  box(1.795,Y+2,5.53,11.42,4.13,.15,0xd8ba94)
  box(-6.3825,Y+2,5.53,1.635,4.13,.15,0xd8ba94)
  for(let i=0;i<29;i++)for(let j=0;j<8;j++)
    box((i-14)*.496,Y+.007,5.75+j*.483,.485,.018,.472,pick(brick))
  for(let i=0;i<28;i++)for(let j=0;j<36;j++){
    const x=(i-13.5)*.52,z=9.46-j*.586
    if((x< -2.76&&z< -5.9)||(x> -6.7&&x< -2.76&&z>.29&&z<5.48))continue
    box(x,0,z,.508,.028,.577,z>2.9?pick(lime):0x976d4d)
  }
  // Timber-lined theatre, central aisle, twin draped wings and scenery flat.
  for(const [l,r] of [[-2.6,.82],[4.1,7.37]])box((l+r)/2,4.8,2.97,r-l,9.6,.32,0xbfa17f)
  box(2.46,6.75,2.97,3.28,5.7,.32,0xc9a680)
  for(const x of [-.08,5])for(let i=0;i<6;i++)for(let j=-2;j<=2;j++){
    const u=x+j*.585,v=1.54-i*1.03
    box(u,.24,v,.44,.48,.38,dark)
    box(u,.52,v,.52,.115,.49,0x8c3030)
    box(u,.8,v+.195,.543,.61,.115,0x712327)
    box(u,1.11,v+.195,.55,.06,.126,0xc2a46a)
  }
  for(const x of [-1.22,6.14]){
    for(let j=-3;j<=3;j++)box(x+.112*j,3.09,-5.53+.062*(j%2),.128,6.18,.32,j%2?0x842633:0x691c2c)
    box(x,2.23,-5.51,.85,.132,.46,0xd4b266)
  }
  box(2.46,6.12,-5.52,8.17,.54,.44,0x792536)
  box(2.46,5.82,-5.52,8.17,.107,.46,0xd0a45e)
  box(2.46,3.13,-9.83,6,6.26,.16,0x57778b)
  for(let j=0;j<9;j++){
    const h=1.2+rnd()*2.4
    box(-.16+j*.64,h/2,-9.71,.63,h,.1,pick(lime))
    for(let n=0;n<3;n++)if(h>n+.65)box(-.16+j*.64,.52+n,-9.638,.19,.32,.024,0x564338)
  }
  for(let i=0;i<4;i++){
    box(-6.55,.45,-1.34-i,.69,.9,.96,0x704936)
    box(-6.55,.96,-1.34-i,.71,.1,.96,0xc6ab8a)
    box(-6.89,1.74,-1.34-i,.06,1.3,.82,0xb4b5a2)
  }
  finish()
}
