// Chiesa di San Bartolo, Via San Matteo. OSM contributors w182544817.
// Commons Bartolosangimi_(2).jpg, San_bartolo_11.jpg, Dentrosanbartolo.jpg.
// Single nave and raised sanctuary. Rear service partition inferred.
import {mount} from '../tuscanVisit.js'
const c=.55,s=Math.sqrt(1-c*c)
const site={id:'q3669472',name:'Chiesa di San Bartolo',origin:[43.4678131,11.04293975,c,s],
  shift:[1.8434593876515883,-86.88],height:10.76,anchors:[[-10.91,-83.15],[-3.98,-88.35],[-3.98,-88.78],[11.19,-96.59],[14.66,-90.52],[-5.28,-77.52]],
  source:'https://www.openstreetmap.org/way/182544817'}
const names=["Ingresso","Navata","Presbiterio","Sagrestia","Guardaroba"]
const areas=[[-3.9,8,7.8,3.9],[-3.9,-3,7.8,11],[-3.9,-9,7.8,6],[-3.9,-12.65,4.3,3.65],[0.4,-12.65,3.5,3.65]]
const walls=[[0,-12.51,7.8,.28],[0,-9,3.82,.24],[-3.68,-9,.44,.24],[3.68,-9,.44,.24],[.4,-10.87,.16,3.45]]
const goods=[[0,-6.14,2.1,.94,1.08],[-1.51,-11.92,3.2,.58,1.3],[3.17,-10.86,.65,2.44,1.97]]
function layout({room,entry,block}){
  entry(0,11.9,1.86)
  areas.forEach(([x,z,w,d],i)=>room(names[i],x+w/2,z+d/2,w,d,i>=2?.19:0))
  for(const b of walls)block(...b)
  for(const b of goods)block(...b)
  for(const sign of [-1,1])block(sign*3.41,-5.05,.42,7.89,1.34)
  for(const side of [-1,1]){
    block(side*3.77,-.375,.26,24.55)
    block(side*2.415,11.74,2.97,.32)
    for(let j=0;j<8;j++)block(side*2.15,6.74-j*1.2,2.36,.55,.99)
  }
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.rim?.length===1&&h.rim[0].length===6)houses.add(h)
  let slope
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,(T,root)=>draw(T,root,slope))
  for(const h of houses){
    const art=h.campusArt
    if(art?.id!==site.id||art.steps)continue
    art.steps=true
    const [u,v]=frame.position(...site.origin.slice(0,2)),X=u+site.shift[0],Z=v+site.shift[1]
    const point=(x,z)=>[X+c*x-s*z,Z+s*x+c*z]
    const local=(x,z)=>[c*(x-X)+s*(z-Z),c*(z-Z)-s*(x-X)]
    const interior=art.interior,walk=art.walkAt
    art.walkAt=(a,b)=>{
      const [x,z]=local(a,b)
      return slope&&Math.abs(x)<1.35&&z>=11.9&&z<=13.7?slope(x,z):walk(a,b)
    }
    art.interior=(host,kit)=>{
      const {ground,solid,offset,store}=kit
      const floor=ground(...point(0,11.9))+.27
      interior(host,{...kit,ground:()=>floor-.05})
      slope=(x,z)=>floor+(ground(...point(x,13.7))+.03-floor)*Math.max(0,Math.min(1,(z-11.9)/1.8))
      if(!store||!offset)return
      for(let j=0;j<9;j++)for(let k=0;k<5;k++){
        const x=(k-2)*.54,z=12+j*.2,[a,b]=point(x,z),y=offset.y+slope(x,z)
        store.add(solid(offset.x+a,offset.z+b,.27,.1,-Math.atan2(s,c),y-.28,y+.085,'smooth',
          {stair:true,noGrip:true,sampleTop:(m,n)=>offset.y+slope(...local(m-offset.x,n-offset.z))}))
      }
    }
  }
}
function draw(T,root,slope){
  const parts=[],p=new T.Object3D()
  let seed=4817
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const brick=[0xc69b78,0xb99070,0xbb8e6c,0xc49a79,0xb89679],stone=[0xb59778,0xa5896a,0xaa8f75,0xbfa183]
  const wood=0x613824,dark=0x45291c,cream=0xe2cfa9
  function box(x,y,z,w,h,d,tint,roll=0,yaw=0,pitch=0){
    p.position.set(x,y,z);p.rotation.set(pitch,yaw,roll,'YXZ')
    p.scale.set(w,h,d);p.updateMatrix()
    parts.push([p.matrix.clone(),tint])
  }
  const glass=new T.MeshBasicMaterial({color:0xb8dcea,transparent:true,opacity:.115,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  function pane(x,y,z,w,h,angle,id){
    const m=new T.Mesh(new T.BoxGeometry(w,h,.021),glass)
    m.position.set(x,y,z);m.rotation.y=angle;m.name='bartolo-'+id;m.userData.glass=true
    root.add(m)
    const cs=Math.cos(angle),sn=Math.sin(angle)
    for(let j=-2;j<=2;j++)box(x+cs*w*j/5,y,z-sn*w*j/5,.028,h,.043,dark,0,angle)
    for(let j=-3;j<=3;j++)box(x,y+j*h/7,z,w,.029,.042,dark,0,angle)
  }
  function arch(x,y,z,r,t,depth){
    for(let i=0;i<27;i++){
      const a=Math.PI*(i+.5)/27,m=r+t/2
      box(x+m*Math.cos(a),y+m*Math.sin(a),z,t,2*m*Math.tan(Math.PI/54),depth,pick(brick),a)
    }
  }
  function band(l,r,y,z,h){
    if(r<=l)return
    box((l+r)/2,y,z-.112,r-l,h+.002,.24,0x9c7758)
    while(l<r-.015){
      let w=.3+rnd()*.33
      if(l+w+.15>r)w=r-l
      box(l+w/2,y,z,w-.013,h-.01,.084,pick(brick))
      l+=w
    }
  }
  for(let j=-16;j<66;j++){
    const y=.16*(j+.5),w=3.91-Math.max(0,y-8.83)*2.34
    const r=y<3.2?.93:y>6.08&&y<8.16?Math.sqrt(Math.max(0,.66**2-Math.max(0,y-7.5)**2)):0
    if(r){band(-w,-r,y,11.88,.16);band(r,w,y,11.88,.16)}
    else if(w>0)band(-w,w,y,11.88,.16)
  }
  for(const sign of [-1,1]){
    for(const x of [1.95,3.18])arch(sign*x,4.12,12,.52,.155,.31)
    for(const x of [1.34,2.55,3.79]){
      box(sign*x,2.04,12,.18,4.08,.31,0xbd8c67)
      box(sign*x,4.06,12.04,.33,.14,.36,cream)
    }
    box(sign*1.065,3.04,12,.26,.32,.36,cream)
    box(sign*1.035,1.52,11.29,.115,3.04,1.21,wood)
    for(let i=0;i<6;i++)box(sign*.971,.25+.495*i,11.29,.064,.426,1.02,0x864c2a)
    box(sign*1.96,9.65,12,4.32,.19,.46,0x955d40,-sign*.39)
    for(let i=0;i<27;i++)box(sign*(.08+i*.146),10.23-i*.061,12,.08,.12,.28,0x87492d)
  }
  for(const r of [.95,1.23])arch(0,3.63,12.04,r,.176,.32)
  box(0,3.22,11.94,1.86,.175,.37,0xcbb394)
  for(let j=-2;j<=2;j++){
    arch(j*1.48,7.5,12.04,.655,.152,.27)
    arch(j*1.48,7.5,12.02,.532,.066,.31)
  }
  for(let j=-3;j<3;j++){
    const x=(j+.5)*1.48
    box(x,6.79,11.99,.156,1.42,.29,0xc99977)
    for(const y of [6.1,7.45])box(x,y,12.01,.26,.11,.37,cream)
  }
  pane(0,7.12,11.73,1.32,2.08,0,'west')
  box(0,5.96,12,7.86,.12,.42,0x946445)
  box(0,10.87,11.89,.056,.97,.067,dark)
  box(0,11.04,11.89,.59,.064,.063,dark)
  // Northern and southern masonry, open clerestory and the smaller aisle light.
  for(const sign of [-1,1]){
    for(let j=0;j<32;j++){
      const y=(j+.5)*.28
      let l=-12.64
      function strip(a,b){
        box(sign*3.77,y,(a+b)/2,.26,.281,b-a,0xa78c71)
        for(let t=a;t<b-.05;){
          const length=Math.min(b-t,.44+rnd()*.73)
          box(sign*3.623,y,t+length/2,.048,.272,length-.01,pick([0xaa9074,0xb1967a,0xae9277,0xb49a7c]))
          t+=length
        }
      }
      if(sign>0&&((j>=4&&j<12)||(j>=15&&j<24))){
        strip(l,-6.1);l=-4.85
      }
      strip(l,11.84)
    }
    box(sign*1.99,9.62,-.35,4.53,.18,25.43,dark,-sign*.39)
    for(let i=0;i<22;i++)box(sign*(.1+i*.19),10.61-i*.079,-.35,.217,.118,25.48,pick(brick),-sign*.39)
    for(let j=0;j<7;j++){
      box(sign*1.9,9.34,-11.4+j*3.64,4.24,.26,.21,wood,-sign*.39)
      box(sign*1.8,8.9,-11.4+j*3.64,1.87,.11,.14,wood,sign*.49)
    }
  }
  pane(3.77,2.24,-5.475,1.25,2.24,Math.PI/2,'lower')
  pane(3.77,5.46,-5.475,1.25,2.52,Math.PI/2,'upper')
  for(let j=0;j<7;j++){
    box(0,8.52,-11.4+j*3.64,7.64,.31,.23,dark)
    box(0,9.37,-11.4+j*3.64,.23,1.73,.22,wood)
  }
  for(const x of [-2.23,2.23])box(x,4.65,-12.51,3.4,9.4,.28,0xaa8d6c)
  for(const [z,h] of [[-9,3.58],[-12.51,3.58]]){
    box(0,h/2,z,1.11,h,.24,0x9f846a)
    box(0,8.73,z,1.11,2.24,.24,0xac8e71)
  }
  for(const x of [-2.19,2.19])box(x,5.94,-9,3.28,7.24,.25,0xaf9478)
  for(const [x,z,w,d] of walls.slice(1))box(x,1.22,z,w,2.4,d,0xa98f73)
  box(.4,3,-10.87,.16,1.32,3.45,0xa98f73)
  for(const sign of [-1,1]){
    box(sign*2.685,2.32,-8.92,1.57,.21,.32,0xddc3a1)
    for(const dx of [-.777,.777])box(sign*2.685+dx,1.23,-8.9,.079,2.13,.28,wood)
    for(let k=0;k<6;k++)
      box(sign*3.41,.36+k*.293,-8.59,.074,.265,.69,wood)
    // Low wood lining where the neighboring building's eaves meet the nave.
    for(let j=0;j<21;j++){
      const z=-8.82+j*.376
      box(sign*3.34,.67,z,.192,1.18,.368,0x76523a)
      box(sign*3.23,.67,z,.042,.82,.251,0x8d684c)
    }
    box(sign*3.32,1.284,-5.05,.36,.115,7.89,wood)
  }
  box(0,3.52,-10.84,7.66,.19,3.64,0x79583e)
  pane(0,5.59,-12.51,1.14,4.04,0,'east')
  box(0,-1.3,-.34,7.75,2.59,24.5,0x826659)
  box(0,.082,-7.83,7.65,.196,9.65,0xb6a18b)
  for(let j=0;j<56;j++)for(let k=0;k<15;k++){
    const z=-12.24+j*.43,x=(k-7)*.49,h=z< -3?.193:.004
    box(x,h,z,.481,.019,.416,pick([0x986c53,0x995e43,0xb87b5b,0xaf7254]))
  }
  box(0,.105,-3,7.46,.207,.19,cream)
  for(let j=0;j<8;j++)for(const sign of [-1,1]){
    const x=sign*2.15,z=6.74-j*1.2
    box(x,.475,z,2.34,.082,.41,wood)
    box(x,.866,z+.212,2.35,.21,.078,dark)
    for(const t of [-1,1]){
      box(x+t*1.08,.37,z,.097,.74,.46,wood)
      box(x+t*1.08,.694,z+.21,.089,.57,.085,wood)
    }
  }
  for(const [x,z,w,d,h] of goods)box(x,.19+h/2,z,w,h,d,wood)
  for(const sign of [-1,1]){
    box(sign*.86,1.53,-6.17,.13,.42,.13,0xf2d9a4)
    box(sign*.86,1.78,-6.17,.043,.102,.044,0xffaf34)
    box(sign*.63,1.46,-6.1,.21,.23,.19,0x806345)
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4
      box(sign*.63+.15*Math.sin(a),1.62,-6.1+.15*Math.cos(a),.039,.26,.047,0x547338,.24*Math.sin(a))
      box(sign*.63+.15*Math.sin(a),1.76+rnd()*.082,-6.1+.15*Math.cos(a),.078,.09,.094,j%2?0xf5e9d6:0xb9594e)
    }
  }
  box(0,1.27,-6.14,2.23,.135,1.07,cream)
  box(0,1.14,-5.61,2.23,.31,.044,0xf2e5cd)
  for(let j=0;j<8;j++)box(-2.9+j*.39,.85,-11.6,.34,1.1,.06,0x845635)
  for(let j=0;j<4;j++)box(2.82,.43+j*.46,-10.86,.07,.057,2.4,0xd3b486)
  for(const sign of [-1,1]){
    box(sign*1.69,1.71,-8.73,.06,3,.085,0xc4a166)
    for(let j=-1;j<=1;j++){
      box(sign*1.69+j*.18,3.23,-8.73,.045,.42,.045,cream)
      box(sign*1.69+j*.18,3.49,-8.73,.036,.09,.04,0xffb83c)
    }
    box(sign*1.69,3,-8.73,.5,.078,.083,0xb49654)
  }
  box(1.78,5.06,-8.82,1.28,2.65,.092,0x493428)
  box(1.78,5.06,-8.75,1.06,2.47,.075,0x3c485c)
  box(1.78,5.08,-8.67,.103,2.09,.065,0xd6b170)
  box(1.78,5.57,-8.67,.86,.088,.066,0xd6b170)
  for(let j=0;j<6;j++)for(let k=0;k<5;k++){
    const x=(k-2)*.54,z=12.05+.3*j
    const y=slope?slope(x,z)-slope(0,11.9):0
    box(x,y-.101,z,.536,.2,.3,pick(stone))
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.95}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
