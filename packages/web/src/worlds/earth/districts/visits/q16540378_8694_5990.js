// San Pietro in Forliano, OSM contributors w182515125.
// Commons San_pietro_in_san_gimignano and San_pietro,_inside 1/2.
// Rear service rooms inferred. Small painted panels interpret the fresco cycle.
import {mount} from '../tuscanVisit.js'
const c=-.39,s=-Math.sqrt(1-c*c)
const site={id:'q16540378',name:'San Pietro in Forliano',origin:[43.4678131,11.04293975,c,s],
  shift:[-91.63,-279.265],height:10.46,anchors:[[-101.49,-280.35],[-85.89,-286.85],[-81.99,-278.18],[-97.16,-271.68]],
  source:'https://www.openstreetmap.org/way/182515125'}
const names=["Ingresso","Navata","Presbiterio","Sagrestia","Guardaroba"]
const areas=[[-4.63,5.3,9.26,3],[-4.63,-3,9.26,8.3],[-4.63,-5.88,9.26,2.88],[-4.63,-8.3,4.63,2.42],[0,-8.3,4.63,2.42]]
const walls=[[0,-8.17,9.26,.26],[0,-5.88,5.09,.2],[-4.27,-5.88,.72,.2],[4.27,-5.88,.72,.2],[0,-7.09,.16,2.42]]
const goods=[[0,-4.52,2.13,.82,1],[-2.18,-7.83,2.81,.45,1.3],[2.32,-7.83,3.06,.46,1.9]]
function layout({room,entry,block}){
  entry(0,8.3,1.94)
  areas.forEach(([x,z,w,d],i)=>room(names[i],x+w/2,z+d/2,w,d,i>=2?.14:0))
  for(const b of walls)block(...b)
  for(const b of goods)block(...b)
  for(const side of [-1,1]){
    block(side*4.5,0,.26,16.6)
    block(side*2.8,8.16,3.66,.28)
    block(side*1.12,8.42,.37,.37,3.68)
    block(side*1.1,7.63,.12,1.29,3.48)
    block(side*2.49,8.68,.65,.63,.55)
    for(let j=0;j<5;j++)block(side*2.05,4.54-j*1.31,2.16,.51,.96)
  }
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5990)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.rim?.length===1&&h.rim[0].length===4)houses.add(h)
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
      return slope&&Math.abs(x)<3.5&&z>=8.3&&z<=10.1?slope(x,z):walk(a,b)
    }
    art.interior=(host,kit)=>{
      const {ground,solid,offset,store}=kit
      const floor=ground(...point(0,8.3))+.39
      interior(host,{...kit,ground:()=>floor-.05})
      slope=(x,z)=>floor+(ground(...point(x,10.1))+.03-floor)*Math.max(0,Math.min(1,(z-8.3)/1.8))
      if(!store||!offset)return
      for(let j=0;j<9;j++)for(let k=0;k<5;k++){
        const x=(k-2)*1.4,z=8.4+j*.2,[a,b]=point(x,z),y=offset.y+slope(x,z)
        store.add(solid(offset.x+a,offset.z+b,.7,.1,-Math.atan2(s,c),y-.28,y+.085,'smooth',
          {stair:true,noGrip:true,sampleTop:(m,n)=>offset.y+slope(...local(m-offset.x,n-offset.z))}))
      }
    }
  }
}
function draw(T,root,slope){
  const parts=[],p=new T.Object3D()
  let seed=5125
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const brick=[0xc49169,0xb68762,0xb97c56,0xc6926f,0xbc926e],stone=[0xb59778,0xa5896a,0xaa8f75,0xbfa183]
  const wood=0x613824,dark=0x45291c,cream=0xe2cfa9
  function box(x,y,z,w,h,d,tint,roll=0,yaw=0,pitch=0){
    p.position.set(x,y,z);p.rotation.set(pitch,yaw,roll,'YXZ')
    p.scale.set(w,h,d);p.updateMatrix()
    parts.push([p.matrix.clone(),tint])
  }
  const glass=new T.MeshBasicMaterial({color:0xb8dcea,transparent:true,opacity:.115,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  function pane(x,y,z,w,h,angle,id){
    const m=new T.Mesh(new T.BoxGeometry(w,h,.021),glass)
    m.position.set(x,y,z);m.rotation.y=angle;m.name='forliano-'+id;m.userData.glass=true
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

  for(let j=-9;j<65;j++){
    const y=.16*(j+.5),w=4.63-Math.max(0,y-8.96)*3.1
    const gap=y<3.68?.97:Math.sqrt(Math.max(0,.74**2-(y-7.61)**2))
    if(gap){band(-w,-gap,y,8.29,.16);band(gap,w,y,8.29,.16)}
    else if(w>.03)band(-w,w,y,8.29,.16)
  }
  for(const r of [.78,.93,1.07])for(let j=0;j<48;j++){
    const t=j*Math.PI/24
    box((r+.055)*Math.cos(t),7.61+(r+.055)*Math.sin(t),8.39,.128,r*.153,.24,pick(stone),t)
  }
  pane(0,7.61,8.15,1.52,1.53,0,'occhio')
  for(const r of [1.02,1.19,1.34])arch(0,4.12,8.47,r,.164,.29)
  box(0,3.89,8.35,2.38,.39,.43,cream)
  for(const sign of [-1,1]){
    for(let j=0;j<12;j++)box(sign*1.12,.154+j*.31,8.42,j%2?.28:.37,.295,.37,pick(stone))
    box(sign*1.1,1.74,7.63,.12,3.48,1.29,wood)
    box(sign*2.32,9.62,8.39,4.95,.15,.39,wood,-sign*.305)
    for(let j=0;j<26;j++)box(sign*(.1+j*.18),10.165-j*.057,8.4,.09,.126,.25,pick(stone))
    for(let j=0;j<5;j++)for(let i=0;i<5-j;i++)
      box(sign*(.14+i*.19),4.16+j*.174,8.36,.19,.103,.076,pick(brick),sign*.52)
    const x=sign*2.49
    box(x,.27,8.68,.65,.56,.63,0x994e30)
    for(let j=0;j<54;j++)box(x+rnd()*.72-.36,.57+rnd()*.54,8.68+rnd()*.61-.31,.17,.19,.18,pick([0x49582b,0x74783a,0x385134]),rnd())
    box(sign*2.3,9.54,0,5.03,.2,17.37,dark,-sign*.305)
    for(let i=0;i<25;i++)box(sign*(.1+i*.19),10.43-i*.06,0,.21,.14,17.46,pick(brick),-sign*.305)
    for(let j=0;j<35;j++)box(sign*2.26,9.36,-8.32+j*.487,4.91,.132,.126,wood,-sign*.305)
    for(let j=0;j<5;j++)box(sign*2.24,9.1,-7+j*3.46,4.92,.23,.23,dark,-sign*.305)
  }
  for(let j=0;j<5;j++)box(0,8.3,-7+j*3.46,9.14,.27,.23,dark)
  box(4.5,4.03,0,.26,9.62,16.6,0xc5b49d)
  box(-4.5,2.19,0,.26,6.42,16.6,0xc7b79e)
  box(-4.5,8.24,0,.26,1.35,16.6,0xc7b79e)
  let start=-8.3
  for(const z of [-3.8,.19,4.18]){
    box(-4.5,6.49,(start+z-.58)/2,.26,2.2,z-.58-start,0xc7b79e)
    pane(-4.53,6.49,z,1.16,2.22,Math.PI/2,'luce-'+z)
    start=z+.58
  }
  box(-4.5,6.49,(start+8.3)/2,.26,2.2,8.3-start,0xc7b79e)
  for(const [x,z,w,d] of walls)box(x,1.13,z,w,2.54,d,0xc3b299)
  for(const z of [-8.17,-5.88]){
    box(0,5.63,z,9.25,6.46,.28,0xc3b299)
    for(let j=0;j<9;j++)box(0,8.93+j*.166,z,9.24-j, .18,.28,0xc3b299)
  }
  box(0,-.85,0,9.22,1.68,16.57,0x887966)
  for(let j=0;j<30;j++)for(let k=0;k<17;k++){
    const z=-8+j*.55
    box((k-8)*.54,z< -3?.127:.003,z,.532,.022,.543,pick(stone))
  }
  box(0,.063,-3,9.12,.13,.22,cream)
  for(const sign of [-1,1])for(let j=0;j<5;j++){
    const x=sign*2.05,z=4.54-j*1.31
    box(x,.46,z,2.16,.088,.48,wood)
    box(x,.845,z+.21,2.15,.17,.07,dark)
    for(const t of [-1,1])box(x+t, .45,z,.112,.9,.48,wood)
  }
  // Painted registers refer to the documented fourteenth-century cycle.
  for(let i=0;i<6;i++){
    const z=-4.36+i*2.06
    box(4.34,5.97,z,.076,2.37,2.03,0x8f5842)
    box(4.29,5.97,z,.038,2.16,1.89,pick([0x987760,0x827663,0x827f80]))
    for(let j=-1;j<=1;j++){
      const t=z+j*.55,h=5.82+rnd()*.21
      box(4.253,h,t,.042,1.05,.4,pick([0x834534,0x47586a,0xb49466]))
      box(4.22,h+.66,t,.046,.36,.34,0xc59d53)
      box(4.19,h+.63,t,.027,.24,.215,0xceaa8d)
    }
  }
  for(const [x,z,w,d,h] of goods)box(x,.14+h/2,z,w,h,d,wood)
  box(0,1.17,-4.52,2.36,.13,1.02,0xf1e3c9)
  box(0,2.76,-5.65,.17,3.98,.14,dark)
  box(0,4.06,-5.65,1.93,.158,.14,dark)
  for(const sign of [-1,1]){
    box(sign*1.43,1.23,-5.15,.064,2.2,.063,0xb28f47)
    box(sign*1.43,2.38,-5.15,.097,.3,.097,cream)
    box(sign*3.23,2.47,-5.88,1.53,.27,.41,wood)
  }
  for(let j=0;j<6;j++)for(let k=0;k<9;k++){
    const x=(k-4)*.772,z=8.45+j*.3
    box(x,(slope?slope(x,z)-slope(0,8.3):0)-.092,z,.77,.19,.302,pick(stone))
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.95}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
