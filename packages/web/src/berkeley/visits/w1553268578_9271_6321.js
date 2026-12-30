// Museum of Modern Greek Culture, Athens. © OpenStreetMap contributors.
// Campus way 1553268578 is a boundary. Retain each surveyed gallery under its
// own host. Hall numbers follow the museum map. Layout and staff rooms inferred.
import {mount} from '../tuscanVisit.js'
import {bindVisitSlab} from '../terrain.js'

const galleries=[
  {"no":2,"id":"w1553268573","anchors":[[46.62,27.42],[48.5,17.06],[55.09,18],[55.56,15.65],[60.27,16.59],[56.5,28.36]],"front":5,"title":"Faith and worship","tone":14202506,"z":-6.29,"shift":[51.56,27.89],"c":0.9955045250913477,"s":0.09471399327792149,"mid":0,"rooms":[[-4.72,-3.145,9.879999999999999,3.145,"Rituals and customs"],[-4.72,-6.29,9.879999999999999,3.145,"Bread stamps"],[-4.72,-10.18,4.72,3.8899999999999997,"Sacristy collection"],[0,-10.18,5.16,3.8899999999999997,"Paper conservation"],[2.82,-12.04,4.3,1.86,"Print storage"]]},
  {"no":21,"id":"w223578262","anchors":[[48.5,17.06],[46.62,27.42],[40.03,26.47],[41.44,16.12]],"front":1,"title":"Folk traditions","tone":12679769,"z":-6.42,"shift":[43.325,26.945],"c":0.9897684587636794,"s":0.1426828582436265,"mid":0,"rooms":[[-3.32,-3.21,6.699999999999999,3.21,"Family observances"],[-3.32,-6.42,6.699999999999999,3.21,"Festival lamps"],[-3.32,-10.44,3.32,4.02,"Workshop"],[0,-10.44,3.38,4.02,"Staff office"]]},
  {"no":61,"id":"w1553268571","anchors":[[29.2,-19.66],[32.5,-33.31],[40.5,-30.95],[36.26,-17.77]],"front":3,"title":"Kitchen crafts","tone":13673828,"z":-9.21,"shift":[32.73,-18.715],"c":0.9659846804745422,"s":0.25859929831400646,"mid":0,"rooms":[[-3.73,-4.605,7.529999999999999,4.605,"The hearth"],[-3.73,-9.21,7.529999999999999,4.605,"Bread making"],[-3.73,-13.84,3.73,4.629999999999999,"Utensil store"],[0,-13.84,3.8,4.629999999999999,"Staff kitchen"]]},
  {"no":6,"id":"w223578278","anchors":[[48.03,-21.07],[45.68,-13.54],[35.79,-17.3],[38.62,-24.84]],"front":1,"shift":[40.735,-15.42],"c":0.9347270793910782,"s":0.35536641238730593,"title":"Food and cooking","tone":14527337,"mid":0,"z":-5.06,"rooms":[[-4.89,-2.44,9.78,2.44,"Kitchen stories"],[-4.89,-5.06,9.78,2.62,"Food preparation"],[-4.89,-7.77,4.89,2.71,"Collection store"],[0,-7.77,4.89,2.71,"Conservation lab"]]},
  {"no":20,"id":"w1553268577","anchors":[[61.21,-14.95],[58.39,-7.42],[53.68,-9.3],[56.97,-16.83]],"front":1,"shift":[56.035,-8.36],"c":0.9287484232910317,"s":0.37071062330937155,"title":"Visitor lockers","tone":11364182,"mid":0,"z":-5.06,"rooms":[[-2.29,-2.44,4.58,2.44,"Cloakroom"],[-2.29,-5.06,4.58,2.62,"Visitor lockers"],[-2.29,-7.77,2.29,2.71,"Staff room"],[0,-7.77,2.29,2.71,"Lost property"]]},
  {"no":18,"id":"w223578277","anchors":[[61.68,-3.65],[68.27,-0.83],[62.15,12.35],[51.33,8.12],[56.97,-5.54]],"front":1,"shift":[65.21,5.76],"c":0.4211517433507329,"s":-0.9069901923795199,"title":"Tickets and information","tone":13269331,"z":-8.41,"mid":0,"rooms":[[-7.15,-4.205,14.02,4.205,"Areos entrance"],[-7.15,-8.41,14.02,4.205,"Visitor information"],[-7.54,-11.73,5.54,3.32,"Ticket office"],[2,-11.73,4.74,3.32,"Staff room"],[-2,-11.98,4,3.57,"Courtyard passage"]]},
  {"no":14,"id":"w223578280","anchors":[[65.45,-13.07],[66.39,-15.42],[72.98,-13.07],[68.27,-0.83],[61.68,-3.65]],"front":4,"shift":[63.565,-8.36],"c":-0.371560596319349,"s":0.9284087048616088,"title":"Event space","tone":14924939,"z":-4.41,"mid":0,"rooms":[[-7.44,-2.205,12.52,2.205,"Foyer"],[-7.44,-4.41,12.52,2.205,"Performance room"],[-7.44,-6.92,7.44,2.51,"Green room"],[0,-6.92,5.08,2.51,"Equipment store"]]},
  {"no":3,"id":"w223578265","anchors":[[29.2,3.88],[39.56,4.82],[39.09,11.41],[28.73,10.47]],"front":0,"shift":[34.38,4.35],"c":-0.9959089504311318,"s":-0.09036239511633823,"title":"Origins","tone":14788702,"z":-4.07,"mid":0,"rooms":[[-5.1,-2.035,10.12,2.035,"Family journeys"],[-5.1,-4.07,10.12,2.035,"Travel mementos"],[-5.1,-6.5,5.1,2.43,"Archive"],[0,-6.5,5.02,2.43,"Staff room"]]},
  {"no":19,"id":"w223578272","anchors":[[27.32,-9.77],[32.5,-8.83],[31.56,-1.3],[26.38,-1.77]],"front":1,"shift":[32.03,-5.065],"c":0.12387254302328385,"s":-0.9922981371971554,"title":"Museum shop","tone":12219219,"z":-3.09,"mid":0,"rooms":[[-3.73,-1.545,7.470000000000001,1.545,"Museum shop"],[-3.73,-3.09,7.470000000000001,1.545,"Books and prints"],[-3.75,-5.17,3.75,2.08,"Stockroom"],[0,-5.17,3.78,2.08,"Staff office"]]},
  {"no":12,"id":"w223578264","title":"Learning centre","tone":13072208,"anchors":[[6.61,-52.61],[2.84,-37.54],[-3.28,-38.96],[-0.93,-49.31]],"front":2,"shift":[-2.105,-44.135000000000005],"c":-0.2214174794559363,"s":0.975179111646358,"z":-3.8,"mid":0,"rooms":[[-5.3,-2,10.6,2,"Learning centre"],[-5.3,-3.8,10.6,1.8,"Activity tables"],[-7.2,-6.18,7.2,2.38,"Teaching store"],[0,-6.18,5.3,2.38,"Educators’ office"]]},
  {"no":17,"id":"w223578270","title":"Museum restaurant","tone":13412464,"anchors":[[17.43,18],[24.97,18],[24.97,26],[17.43,26]],"front":0,"shift":[21.2,18],"c":-1,"s":0,"z":-5.17,"mid":0,"rooms":[[-3.76,-2.52,7.52,2.52,"Dining room"],[-3.76,-5.17,7.52,2.65,"Servery"],[-3.76,-7.94,3.76,2.77,"Kitchen"],[0,-7.94,3.76,2.77,"Staff pantry"]]},
  {"no":7,"id":"w1553268575","title":"Shadow theatre","tone":14066008,"anchors":[[7.55,-5.54],[11.78,-20.13],[19.32,-17.77],[16.02,-5.54]],"front":3,"shift":[11.785,-5.54],"c":1,"s":0,"z":-8.82,"mid":1.86,"rooms":[[-3.06,-4.41,8.15,4.41,"The playhouse"],[-3.06,-8.82,8.15,4.41,"Shadow theatre"],[-0.66,-12.26,2.52,3.44,"Puppet workshop"],[1.86,-12.26,4.67,3.44,"Props store"]]},
  {"no":8,"id":"w223578267","title":"Dress and adornment","tone":12480857,"anchors":[[27.79,0.58],[26.85,12.82],[17.9,12.35],[18.85,0.11]],"front":3,"shift":[23.32,0.345],"c":-0.9986209133176457,"s":-0.05250020461513351,"z":-8.52,"mid":0,"rooms":[[-4.22,-4.26,8.68,4.26,"Dress gallery"],[-4.22,-8.52,8.68,4.26,"Embroidery"],[-4.11,-12.02,4.11,3.5,"Textile conservation"],[0,-12.02,4.6,3.5,"Wardrobe"]]},
  {"no":9,"id":"w711636958","title":"Working lives","tone":15187072,"anchors":[[9.43,19.41],[10.37,10.47],[16.02,10.94],[15.55,19.88]],"front":1,"shift":[13.195,10.705],"c":-0.9965579118252718,"s":-0.08289950770935868,"z":-5.56,"mid":0,"rooms":[[-2.78,-2.78,5.539999999999999,2.78,"Tools and trades"],[-2.78,-5.56,5.539999999999999,2.78,"Workshop stories"],[-2.88,-8.809999999999999,2.88,3.25,"Staff archive"],[0,-8.809999999999999,2.85,3.25,"Tool store"]]},
  {"no":10,"id":"w711636959","title":"Women’s handwork","tone":12682597,"anchors":[[-3.75,5.29],[-2.81,3.41],[1.9,5.29],[2.84,3.41],[6.14,4.82],[2.37,15.18],[-6.1,13.76]],"front":4,"shift":[4.255,10],"c":0.3419615427068635,"s":-0.9397139475976409,"z":-5.33,"mid":-1.19,"rooms":[[-5.39,-2.665,8.93,2.665,"Weaving"],[-5.39,-5.33,8.93,2.665,"Embroidered stories"],[-6.28,-8.21,5.09,2.88,"Staff studio"],[-1.19,-8.21,4.67,2.88,"Yarn store"]]},
]
const source='https://www.mnep.gr/media/241662/mnep-map-.pdf'
const {sin,cos,PI,hypot,ceil}=Math
const sides=[-1,1]
function geometry(h){
  const {c,s,anchors,shift:[X,Z],z,mid,no}=h
  const outline=anchors.map(([x,b])=>[c*(x-X)+s*(b-Z),c*(b-Z)-s*(x-X)])
  function span(b){
    const xs=[]
    for(let i=0;i<outline.length;i++){
      const [x,a]=outline[i],[u,t]=outline[(i+1)%outline.length]
      if((a>b)!==(t>b))xs.push(x+(u-x)*(b-a)/(t-a))
    }
    return [Math.min(...xs),Math.max(...xs)]
  }
  const walls=[],edge=[],cases=[],back=Math.min(...outline.map(p=>p[1]))
  for(let i=0;i<outline.length;i++){
    const [x,b]=outline[i],[u,t]=outline[(i+1)%outline.length],n=ceil(hypot(x-u,b-t)/.34)
    for(let k=0;k<n;k++){
      const p=x+(u-x)*(k+.5)/n
      if((i!==h.front||Math.abs(p)>1.16)&&!(no===18&&i===3&&Math.abs(p+.605)<1.19))edge.push([p,b+(t-b)*(k+.5)/n,.36,.36])
    }
  }
  const [l,r]=span(z)
  for(const [a,b] of [[l,mid-2.03],[mid-.49,mid+.49],[mid+2.03,r]]){
    if(b>a)walls.push([(a+b)/2,z,b-a,.16])
  }
  let y=z
  while(y>back+.05){
    const [a,b]=span(y-.03)
    if(mid<=a||mid>=b)break
    y-=.05
  }
  walls.push([mid,(y+z)/2,.15,z-y])
  for(const t of (no===7||no===8||no===61?[-2.45,-5.74]:[-2.29])){
    const [a,b]=span(t)
    for(const q of sides)cases.push([q<0?a+.91:b-.91,t,.84,1.72])
  }
  if(no===18){
    walls.length=0
    for(const q of sides){
      walls.push([q*2,-8.77,.17,.72],[q*2,-11.49,.17,.89],[q*4.43,z,4.86,.19])
    }
    cases.push([3.7,-5.47,1.56,.84],[-3.7,-5.47,1.56,.84])
  }
  const rear=[]
  if(no===17)rear.push([2.76,-4.43,1.46,.48])
  for(const q of sides){
    const x=mid+q*(no===18?4.25:1.21),b=z-(no===19?1.62:1.94),[a,u]=span(b)
    if(x>a+.59&&x<u-.59)rear.push([x,b,1.14,.55])
  }
  return {outline,span,walls,edge,cases,rear,back}
}

export function apply(data,frame,key,i,j){
  if(i!==9271||j!==6321)return
  for(const h of galleries){
    const {id,title,c,s,shift,anchors,rooms}=h
    const site={id,name:'Museum of Modern Greek Culture · '+title,origin:[37.975311,23.724734,c,s],shift,anchors,height:5.22,source}
    const g=geometry(h),hosts=new Set()
    for(const cell of data.cells.values())for(const host of cell.houses)if(host.rim?.[0]?.length===anchors.length)hosts.add(host)
    const layout=({room,entry,block})=>{
      entry(0,0,2.28)
      if(id==="w223578262"||id==="w223578277")for(const q of sides){
        block(q*1.02,-.67,.093,1.26,2.64)
        block(q*.967,-.67,.027,.98,2.508)
      }
      if(h.no===18)entry(-.605,-11.915,2.28,true)
      for(const [x,z,w,d,n] of rooms)room(n,x+w/2,z+d/2,w,d)
      for(const a of [...g.edge,...g.walls])block(...a)
      for(const a of [...g.cases,...g.rear])block(...a,1)
    }
    mount({cells:new Map([[0,{houses:hosts}]])},frame,site,layout,(T,root)=>draw(T,root,h,g))
    for(const host of hosts){
      const art=host.campusArt
      if(art?.id!==id||art.museumWing)continue
      art.museumWing=true
      const {interior,drawElevation,walkAt,mapAt}=art
      const [x,z]=frame.position(37.975311,23.724734),X=x+shift[0],Z=z+shift[1]
      const local=(a,b)=>[c*(a-X)+s*(b-Z),c*(b-Z)-s*(a-X)]
      let ground,floor
      art.interior=(building,kit)=>{
        g.sample=(x,b)=>kit.ground(X+x-shift[0],Z+b-shift[1]);ground=kit.ground;floor=ground(X,Z)+.05
        interior(building,kit)
      }
      art.walkAt=(a,b)=>{
        const [u,v]=local(a,b),[left,right]=g.span(v)
        if(u>=left&&u<=right)return floor
        if(Math.abs(u)<1.1&&Math.abs(v)<.18)return walkAt(a,b)
      }
      art.mapAt=(a,b,y)=>art.walkAt(a,b)==null?undefined:mapAt(a,b,y)
      art.drawElevation=(building,kit)=>{
        if(kit.i===0){
          const bands={2:[[-4.21,4.91,.06,10.11],[2.87,7.02,10.11,12.01]],21:[[-3.24,3.24,.05,10.37]],61:[[-3.59,3.59,.05,13.77]],6:[[-5.09,4.73,.05,7.79]],20:[[-2.21,2.26,.08,7.92]],18:[[-7.08,6.65,.08,11.56]],14:[[-7.26,5.01,.08,6.78]],
            3:[[-5.03,4.94,.08,6.44]],19:[[-3.66,3.63,.08,5.07]],12:[[-5.16,5.16,.07,6.14],[-7.81,-5.16,3.58,6.14]],17:[[-3.67,3.67,.07,7.9]],
            7:[[-2.34,4.05,.07,6.36],[-.49,5.61,6.36,12.38]],8:[[-4.12,4.38,.07,12.12]],
            9:[[-2.74,2.74,.07,8.88]],10:[[-5.43,5.35,.08,3.51],[-5.59,3.32,3.51,8.36]]}
          const release=bindVisitSlab(ground,kit.parent,[X,Z,c,-s],bands[h.no])
          kit.parent.addEventListener('removed',function retire(){release?.();this.removeEventListener('removed',retire)})
        }
        return drawElevation(building,kit)
      }
    }
  }
}

function draw(T,root,h,g){
  const {no,tone,mid,z:partition}=h
  const {walls,outline,span,cases,rear,back}=g
  const cream=0xf3dfb9,wood=0x69422d,ink=0x302a2b,red=0x963c34,gold=0xe6b559,blue=0x315766
  let seed=no*485
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const panes=['w1553268573','w223578262','w1553268571','w223578277'].includes(h.id)?[]:null
  const parts=[],p=new T.Object3D()
  function box(x,y,z,w,H,d,t,rot=0,yaw=0,pitch=0){
    p.position.set(x,y,z);p.rotation.set(pitch,yaw,rot,'YXZ');p.scale.set(w,H,d);p.updateMatrix()
    parts.push([p.matrix.clone(),t])
  }
  function sign(x,y,z,width,lines,fg,bg){
    if(typeof document==='undefined')return
    const cv=document.createElement('canvas');cv.width=768;cv.height=290
    const a=cv.getContext('2d')
    a.fillStyle=bg;a.fillRect(0,0,768,290);a.textAlign='center';a.fillStyle=fg
    a.font='bold 47px sans-serif';a.fillText(lines[0],384,78,710)
    a.font='bold 72px serif';a.fillText(lines[1],384,191,704)
    a.fillRect(210,239,348,4)
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
    const m=new T.Mesh(new T.PlaneGeometry(width,width*290/768),new T.MeshBasicMaterial({map:tex}))
    m.position.set(x,y,z);root.add(m)
  }
  // Scan the actual tapered walls. Stagger fired clay courses and floor joints.
  const n=ceil(-back/.36),step=-back/n
  for(let i=0;i<n;i++){
    const z=-(i+.5)*step,[l,r]=span(z),w=r-l
    box((l+r)/2,-.106,z,w,.201,step+.006,0x92826e)
    const tiles=ceil(w/.64)
    for(let j=0;j<tiles;j++)box(l+(j+.5)*w/tiles,.002,z,w/tiles-.009,.025,step-.009,
      (no===8||no===10?[0xbe845e,0xb67a54,0xb57852]:[0xc8b293,0xd1bc9e,0xbaa68b])[Math.floor(rand()*3)])
    box((l+r)/2,4.3,z,w,.13,step+.01,cream)
    if(i%4===1)box((l+r)/2,4.11,z,w,.24,.17,wood)
    for(let k=0;k<ceil(w/.32);k++){
      const x=l+(k+.5)*w/ceil(w/.32),v=(x-l)/w
      box(x,4.46+Math.min(v,1-v)*1.25,z,w/ceil(w/.32)+.022,.17,step+.062,
        [0xb55b38,0xb86942,0xa14931][Math.floor(rand()*3)],v<.5?.14:-.14)
    }
  }
  outline.forEach(([x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length],L=hypot(x-u,z-v),ang=-Math.atan2(v-z,u-x)
    const bar=(a,b,y,H,d,col,off=0)=>{
      const t=(a+b)/2
      if(b>a)box(x+((u-x)*t+(v-z)*off)/L,y,z+((v-z)*t-(u-x)*off)/L,b-a,H,d,col,0,ang)
    }
    bar(0,L,-1.38,2.76,.32,0x998578)
    bar(0,L,4.26,.23,.58,cream)
    bar(0,L,4.43,.145,.71,wood)
    for(let j=0;j<L;j+=.27)bar(j,Math.min(j+.25,L),4.55,.14,.75,0xb36443)
    const front=i===h.front||(no===18&&i===3),m=front?3:ceil(L/3.08)
    for(let j=0;j<m;j++){
      const steps=front?[0,L/2-1.14,L/2+1.14,L]:null
      const a=front?steps[j]:j*L/m,b=front?steps[j+1]:(j+1)*L/m,t=(a+b)/2,gate=front&&j===1
      const half=gate?1.14:b-a>2.14?.52:0
      const lo=gate?0:1.12,hi=gate?2.93:2.96
      function panel(l,r){
        bar(l,r,2.12,4.24,.32,tone)
        bar(l,r,.32,.64,.406,0x9b8972)
        bar(l,r,.73,.12,.42,cream)
      }
      if(!half){panel(a,b);continue}
      if(gate&&L/6<half){bar(t-half,t+half,3.6,1.34,.33,tone)}
      else{panel(a,t-half);panel(t+half,b);bar(t-half,t+half,(hi+4.23)/2,4.23-hi,.33,tone)}
      bar(t-half-.15,t+half+.15,hi+.069,.138,.49,cream)
      for(const q of sides)bar(t+q*half-.067,t+q*half+.067,(lo+hi)/2,hi-lo,.43,gate?wood:cream)
      if(gate)continue
      bar(t-half,t+half,lo/2,lo,.32,tone)
      bar(t-half-.12,t+half+.12,lo,.126,.56,cream)
      if(panes){
        p.position.set(x+(u-x)*t/L,2.04,z+(v-z)*t/L)
        p.rotation.set(0,ang,0,'YXZ')
        p.scale.set(2*half,1.84,.044)
        p.updateMatrix()
        panes.push(p.matrix.clone())
      }else bar(t-half,t+half,2.04,1.84,.044,0x58727a)
      for(const y of [1.65,2.41])bar(t-half,t+half,y,.05,.14,cream)
      bar(t-.028,t+.028,2.04,1.84,.14,cream)
      for(const q of sides)for(let k=0;k<12;k++)bar(t+q*.804-.201,t+q*.804+.201,1.22+k*.148,.134,.105,blue,.233)
    }
  })
  for(const [x,z,w,d] of walls)box(x,2.08,z,w,4.16,d,cream)
  for(const [x,z,w,d] of rear){
    if(no===17&&x===2.76)continue
    box(x,.46,z,w,.92,d,wood)
    for(let i=-2;i<=2;i++)box(x+i*.191,1.135,z,.14,.42,.36,i%2?blue:red)
  }
  for(const q of sides){
    box(mid+q*1.26,3.37,partition,1.54,1.57,.19,cream)
    box(q*1.21,1.56,.19,.173,3.12,.26,cream)
    box(q*1.02,1.32,-.67,.093,2.64,1.26,wood)
    for(let j=0;j<4;j++)box(q*.967,.36+j*.631,-.67,.027,.51,.98,0x82583b)
  }
  box(0,3.59,.26,3.24,1.12,.17,ink)
  sign(0,3.59,.36,2.91,['ΜΝΕΠ   /   '+({21:2,61:6}[no]??no),h.title],'#fff2d2','#302a2b')
  for(let j=-3;j<=3;j++)for(let i=0;i<4;i++)box(j*.4,-.061,.16+i*.33,.393,.126,.323,j%2?0xb4a28c:0xc2af97)
  // Doorway sightline: a framed sample and a short interpretive caption.
  const display={
    2:['FAITH AND WORSHIP','Wood and dough'],
    21:['FOLK TRADITIONS','Festival lights'],
    61:['FOOD','From flour to bread'],
    6:['COOKING','From field to table'],
    20:['VISITOR SERVICES','Lockers'],
    3:['ORIGINS','Journeys and keepsakes'],
    14:['EVENTS','Sounds of the city'],
    18:['AREOS 10','Information'],
    19:['MUSEUM SHOP','Books and prints'],
    7:['SHADOW THEATRE','Light, rods and paper'],
    8:['EMBROIDERY','A story in stitches'],
    10:['THE LOOM','Warp and weft'],
    9:['WORKING LIVES','From field to workshop'],
    12:['WORKSHOP','Build a mosaic'],
    17:['DINING ROOM','Athens']
  }[no]
  if(no!==18){
  box(mid,1.76,partition+.125,.88,1.96,.075,wood)
  box(mid,1.76,partition+.175,.79,1.87,.044,ink)
  for(let i=-3;i<=3;i++)for(let j=-5;j<=5;j++){
    const k=Math.abs(i)+Math.abs(j)
    if(k>6||k===4)continue
    box(mid+i*.096,1.69+j*.105,partition+.223,.087,.096,.044,[gold,cream,red,blue][(k+no)%4])
  }
  sign(mid,2.45,partition+.234,.755,display,'#ffedc8','#242428')
  }
  for(let i=0;i<Math.floor(-partition/2);i++){
    const z=-1.32-i*2.1
    box(0,3.72,z,.037,.82,.04,ink)
    box(0,3.31,z,.51,.071,.42,wood)
    box(0,3.18,z,.33,.218,.286,0xffe6ac)
  }
  // The displays below are original interpretations of the museum's themes.
  for(const [k,[x,z,w,d]] of cases.entries()){
    box(x,.265,z,w,.53,d,ink)
    box(x,.573,z,w+.057,.086,d+.046,wood)
    if(no===2||no===61){
      // Pair an upright carved loaf stamp with its impression. Reference ABDUA:9733.
      const a=k%2?-1:1
      if(no===61&&k<2){
        for(let j=-2;j<=2;j++){
          box(x,.74,z+j*.298,.72,.22,.26,0xaf6431)
          for(let t=-2;t<=2;t++)box(x+t*.117,.855,z+j*.298,.027,.019,.181,cream,0,.42)
        }
        box(x,1.48,z-.49,.065,1.71,.075,wood)
        box(x,2.26,z-.49,.075,.54,.43,0xb87944)
        continue
      }
      box(x,1.06,z-.36,.136,.91,.149,ink)
      box(x-a*.18,1.43,z-.36,.33,.113,.133,wood)
      for(let j=0;j<24;j++){
        const t=j*PI/24
        box(x,1.43,z-.36,.131,.694,.059,0xa96432,0,0,t)
        box(x,.71,z+.405,.71,.193,.056,0xaf6730,0,t)
        box(x,.812,z+.405,.578,.11,.053,0xdca455,0,t)
      }
      for(let j=-2;j<=2;j++)for(let t=-2;t<=2;t++){
        if(Math.abs(j)+Math.abs(t)>3)continue
        const col=j*t===0?cream:wood
        box(x+a*.078,1.43+j*.094,z-.36+t*.094,.038,.073,.073,col)
        box(x-j*.071,.874,z+.405+t*.071,.058,.012,.058,col===cream?wood:0xe2b574)
      }
    }else if(no===21){
      for(let j=-1;j<=1;j++){
        const u=z+j*.493,H=1.32+(j===0?.42:0)
        box(x,(H+.62)/2,u,.088,H-.62,.085,gold)
        for(let n=0;n<12;n++){
          const a=n*PI/6
          box(x,H,u,.414,.068,.093,gold,0,a)
          box(x+.176*cos(a),H+.226,u+.176*sin(a),.019,.44,.026,wood)
          box(x+.102*cos(a),H+.49,u+.102*sin(a),.211,.038,.07,gold,0,-a)
        }
        box(x,H+.187,u,.22,.28,.22,j?red:blue)
        box(x,H+.374,u,.08,.147,.08,0xffcc78,.2)
      }
    }else if(no===6){
      // Grain, wood paddle, stone quern and two-handled ceramic jar.
      const clay=k?0xbf6d44:0x914931
      for(let j=0;j<13;j++){
        const r=.156+.159*sin(j*.282)
        for(let i=0;i<16;i++){
          const a=i*PI/8
          box(x+r*cos(a),.63+j*.059,z-.356+r*sin(a),.068,.064,r*.423,j===7?cream:clay,0,-a)
        }
      }
      for(const q of sides)for(let i=0;i<11;i++){
        const a=i*PI/10
        box(x,1.162+.177*cos(a),z-.356+q*(.238+.115*sin(a)),.067,.082,.059,clay)
      }
      for(let j=0;j<14;j++)box(x,.687,z+.423,.656,.182,.171,0x9c9380,0,j*PI/14)
      box(x,.852,z+.423,.514,.159,.184,wood,0,.31)
      for(let i=0;i<16;i++)box(x-.19+rand()*.38,.799,z+.423+rand()*.2,.031,.03,.057,gold)
    }else if(no===20){
      for(let i=-1;i<=1;i++)for(let j=0;j<4;j++){
        const y=.768+j*.42,b=z+i*.54
        box(x,y,b,.722,.397,.512,j%2?blue:wood)
        box(x,y,b+.13,.751,.079,.051,gold)
        for(let t=-1;t<=1;t++)box(x,y+.09+t*.032,b-.077,.745,.014,.142,ink)
      }
    }else if(no===18){
      // Paired ticket desks and inward-facing pigeonholes.
      if(k<2){
        box(x,1.46,z,.31,1.68,1.59,wood)
        for(let j=0;j<5;j++)for(let i=-2;i<=2;i++){
          box(x,.846+j*.274,z+i*.274,.41,.217,.234,(i+j)%2?blue:cream)
        }
      }else{
        box(x,.818,z,w,.592,d,wood)
        box(x,1.125,z,w+.14,.081,d+.13,cream)
        box(x,1.42,z-.23,.52,.432,.086,ink)
        box(x-.42,1.224,z+.11,.304,.127,.289,0xf8e8cd)
      }
    }else if(no===3){
      // Film frames, old cases and an original dotted journey across the Aegean.
      for(let j=0;j<4;j++){
        const y=.716+j*.253,b=z-.34+rand()*.18
        box(x,y,b,.68,.236,.747,[blue,red,wood,0x9f673d][j])
        for(const q of sides)box(x,y,b+.237*q,.712,.247,.047,gold)
        box(x,y,b,.76,.087,.192,ink)
      }
      box(x,1.633,z+.5,.19,2.03,.57,wood)
      for(let i=0;i<8;i++)box(x,1.034+i*.192,z+.5+.145*sin(i),.241,.076,.071,i%2?gold:cream)
    }else if(no===14){
      for(const q of sides){
        const b=z+q*.456
        box(x,.608,b,.61,.118,.64,red)
        box(x,1.01,b-.283,.618,.846,.086,wood)
        box(x,1.05,b-.227,.544,.624,.065,red)
        for(const t of sides)box(x+t*.288,.739,b,.062,.34,.531,wood)
      }
    }else if(no===19){
      for(let j=0;j<4;j++){
        const y=.608+j*.414
        box(x,y,z,.658,.062,1.71,wood)
        for(let i=0;i<14;i++){
          const a=z-.734+i*.11
          box(x,y+.207,a,.34,.269+.083*rand(),.096,[blue,red,cream,ink][(i+j)%4])
          box(x,y+.148,a,.354,.024,.084,gold)
        }
      }
    }else if(no===7){
      // Backlit theatre of jointed paper birds, brass rivets and control rods.
      const q=k%2?1:-1
      box(x+q*.16,1.61,z,.12,1.99,1.67,wood)
      box(x+q*.075,1.61,z,.063,1.74,1.51,0xffdd91)
      for(const t of sides){
        box(x,1.56,z+t*.36,.045,.35,.44,ink,0,0,.3*t)
        box(x,1.94,z+t*.49,.054,.68,.103,ink,0,0,t*-.43)
        box(x,2.23,z+t*.56,.061,.17,.21,ink)
        box(x,2.21,z+t*.41,.06,.05,.18,red)
        box(x,1.046,z+t*.36,.036,.94,.026,wood)
        for(let i=0;i<5;i++)box(x-q*.05,1.7+i*.06,z+t*.226,.065,.061,.35,blue,0,0,t*(.92-i*.13))
      }
    }else if(no===8){
      // Headless textile forms, long embroidered skirt bands and short jackets.
      for(let j=0;j<13;j++){
        const r=.415-j*.014,y=.66+j*.071
        for(let i=0;i<16;i++){
          const a=i*PI/8
          box(x+r*cos(a)*.71,y,z+r*sin(a),.06,.078,.172,j===1||j===5?gold:i%4===0?red:k%2?cream:blue,0,-a)
        }
      }
      box(x,1.83,z,.404,.59,.51,k%2?red:ink)
      for(const q of sides){
        box(x,1.84,z+q*.353,.23,.591,.184,cream,0,0,q*.22)
        for(let j=0;j<6;j++)box(x,1.59+j*.084,z+q*.09,.43,.042,.056,gold)
      }
    }else if(no===10){
      if(k===1){
        // Folded embroidered panels on the facing case.
        box(x,1.53,z,.153,1.81,1.54,wood)
        box(x,1.53,z,.174,1.64,1.43,cream)
        for(let j=-5;j<=5;j++)for(let l=-6;l<=6;l++){
          const v=(Math.abs(j)+Math.abs(l))%5
          if(v===4)continue
          box(x,1.51+l*.119,z+j*.117,.204,.106,.105,[red,gold,blue,red][v],0,0,.31)
        }
        continue
      }
      // Open loom with warp beam, shuttle, alternating wefts and wound bobbins.
      for(const q of sides)box(x,1.52,z+q*.67,.134,1.84,.13,wood)
      for(const y of [.79,1.91,2.31])box(x,y,z,.148,.127,1.44,wood)
      for(let i=-12;i<=12;i++)box(x,1.54,z+i*.046,.024,1.52,.017,cream)
      for(let j=0;j<22;j++)box(x,.921+j*.027,z,.047,.024,1.14,[red,blue,gold,ink][Math.floor(j/4)%4])
      box(x,1.48,z,.091,.094,.58,wood,0,0,.16)
    }else if(no===12){
      // Stacks of paper and colored tesserae for a mosaic-making class.
      box(x,.635,z,1.05,.137,1.95,wood)
      for(const q of sides){
        box(x+q*.33,.743,z,.302,.09,1.41,cream)
        box(x+q*.35,1.19,z+.72,.104,.97,.089,wood)
      }
      for(let i=0;i<7;i++)for(let j=0;j<15;j++){
        box(x+(i-3)*.082,.805,z+(j-7)*.076,.074,.027,.068,[blue,gold,red,cream][(Math.abs(j-7)+Math.abs(i-3))%4])
      }
      box(x,1.46,z+.72,.86,.46,.07,0x335956)
      for(let j=0;j<5;j++)box(x-.22+j*.112,1.49,z+.76,.078,.069,.018,j%2?gold:cream)
    }else if(no===17){
      // Paired settings with a shallow terracotta dish and a brass carafe.
      box(x,.747,z,1.08,.093,1.88,cream)
      for(const q of sides){
        const b=z+q*.45
        for(let j=0;j<12;j++)box(x,.813,b,.46,.03,.085,red,0,j*PI/12)
        for(let j=0;j<12;j++)box(x,.837,b,.377,.023,.081,0xf2ead7,0,j*PI/12)
        box(x+.34,.823,b,.032,.029,.329,ink)
        box(x-.21,.946,b+.168,.13,.25,.13,blue)
        for(const r of sides)box(x+r*.387,.415,b,.086,.73,.091,wood)
        box(x,.474,z+q*1.19,.54,.094,.47,wood)
        for(const r of sides){
          box(x+r*.22,.448,z+q*1.38,.054,.89,.055,wood)
          box(x+r*.22,.231,z+q*1.04,.054,.462,.055,wood)
        }
        box(x,.86,z+q*1.38,.547,.217,.055,wood)
      }
      box(x,.991,z,.22,.408,.22,gold)
      box(x,1.24,z,.116,.175,.116,gold)
    }else{
      // Tool silhouettes against the workshop pegboard.
      box(x,1.64,z,.17,2,1.61,wood)
      for(let i=-2;i<=2;i++){
        const t=z+i*.29,y=1.98+rand()*.31
        box(x,y-.51,t,.211,1.02,.046,0xd9ac6b)
        box(x,y,t,.26,.133,.243,ink)
        if(i===1)for(let j=-2;j<=2;j++)box(x,y+.14,t+j*.05,.246,.24,.028,ink)
      }
    }
  }
  if(no===18){
    for(const q of sides)sign(3.72*q,2.22,partition+.12,2.95,['ΜΝΕΠ   /   18',q<0?'Tickets':'Information'],'#fff3d8','#27424a')
    sign(-.605,3.35,-11.68,2.9,['MUSEUM COURT','→   Galleries'],'#f1d897','#312722')
    for(let i=0;i<20;i++)box(-.61,.024,-.72-i*.552,.104,.019,.385,gold)
  }
  if(no===17){
    box(2.76,.53,-4.43,1.46,1.06,.48,wood)
    box(2.76,1.08,-4.43,1.51,.082,.56,cream)
    for(let i=0;i<5;i++){
      box(2.31+i*.21,1.31,-4.43,.137,.389,.128,blue)
      box(2.31+i*.21,1.54,-4.43,.069,.13,.071,blue)
    }
  }
  for(const q of sides){
    box(q*1.88,.3,.63,.49,.61,.49,0xa05c42)
    box(q*1.88,1.01,.63,.089,1.14,.092,wood)
    for(let i=0;i<34;i++)box(q*1.88+.234*sin(i),1.22+.39*rand(),.63+.24*cos(i),.23,.41,.22,i%2?0x76804a:0x53653e,rand()-.5,i)
  }
  if(no===7) courtyard(T,root,g.sample)
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.88}),parts.length)
  parts.forEach(([m,t],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(t))})
  root.add(mesh)
  if(panes?.length){
    const glass=new T.InstancedMesh(new T.BoxGeometry(),
      new T.MeshStandardMaterial({color:0xaccbd2,roughness:.16,transparent:true,opacity:.23,depthWrite:false}),panes.length)
    panes.forEach((matrix,i)=>glass.setMatrixAt(i,matrix))
    root.add(glass)
  }
}

// Narrow secondary paths in the museum court. Sample all four corners of
// each stone against the slope. Coordinates here are in the survey frame.
function courtyard(T,root,height){
  const pos=[],rgb=[]
  function run(x,z,a,b,w){
    const L=hypot(a-x,b-z),c=(a-x)/L,s=(b-z)/L,n=ceil(L/.54)
    for(let i=0;i<n;i++)for(let j=0;j<4;j++){
      const col=new T.Color([0xaf9b81,0xb3a189,0xbdab93,0x998b79,0xc1ae92][(j*3+i*7)%5])
      for(const k of [0,1,2,2,1,3]){
        const l=i*L/n+(k&1?L/n-.006:.006),t=-w/2+j*w/4+(k>1?w/4-.006:.006)
        const u=x+c*l-s*t,v=z+s*l+c*t
        pos.push(u-11.785,height(u,v)-height(11.785,-5.54)+.029,v+5.54)
        rgb.push(col.r,col.g,col.b)
      }
    }
  }
  run(54.02,.29,34.44,2.23,1.71)
  run(34.44,2.23,33.38,-4.91,1.58)
  run(33.38,-4.91,48.84,-6.31,1.52)
  run(48.84,-6.31,62.41,-8.65,1.62)
  run(33.38,-4.91,32.73,-17.62,1.52)
  run(51.42,29.04,43.25,28.07,1.27)
  run(47.27,-6.07,40.11,-13.99,1.54)
  run(48.84,-6.31,49.86,.39,1.57)
  run(33.38,-4.91,23.48,-1.34,1.49)
  run(11.785,-4.32,11.785,4.6,1.94)
  run(11.785,4.6,13.1,9.48,1.87)
  run(12.65,3.47,23.48,-1.34,1.72)
  run(11.44,4.69,5.55,10.32,1.66)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.computeVertexNormals()
  root.add(new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true})))
}
