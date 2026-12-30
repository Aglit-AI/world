// Chiesa di Sant’Agostino, San Gimignano. OSM contributors w182534901.
// Commons Interno_chiesa_sant'agostino_a_san_gimignano and Sant'agostino interno 4, 7.
// Marble chapel and majolica in the counterfacade. Painted scenes are original studies.
// The attached convent has a separate polygon. Service layout inferred.
import {mount} from '../tuscanVisit.js'
const c=.56,s=Math.sqrt(1-c*c)
const site={id:'q1132860',name:'Chiesa di Sant’Agostino',origin:[43.4678131,11.04293975,c,s],
 shift:[-90.92618,-334.095],height:18.7,anchors:[[-68.55,-344.49],[-65.95,-341.46],[-106.69,-314.59],[-114.93,-326.72],[-79.39,-350.99],[-77.65,-347.96],[-73.32,-350.99]],
 source:'https://www.openstreetmap.org/way/182534901'}
const areas=[[-7.3,16,5.8,8],[-1.5,16,8.8,8],[-7.3,8,14.6,8],[-7.3,-9,14.6,17],[-7.3,-13,14.6,4],[-7.3,-18.8,4.2,5.8],[-3.1,-18.8,6.2,5.8],[3.1,-18.8,4.2,5.8],[-4,-24,6.9,5.2],[2.9,-24,4.4,5.2]]
const names=["Cappella di San Bartolo","Portale maggiore","Ingresso laterale","Navata","Presbiterio","Cappella di sinistra","Coro di Sant’Agostino","Cappella della Natività","Sagrestia","Guardaroba"]
const walls=[[-7.08,2.6,.44,42.8],[7.08,-7.1,.44,33.6],[7.08,18.1,.44,11.8],
 [-4.27,23.79,6.06,.42],[4.27,23.79,6.06,.42],
 [-5.67,-18.65,3.26,.3],[-3.84,-21.4,.32,5.2],[1.65,-23.83,11.3,.34],
 [-.6,-18.65,3.5,.3],[6.14,-18.65,2.32,.3],[3.26,-18.65,1.3,.3],
 [2.9,-21.4,.22,5.2],[-3.1,-15.9,.48,5.8],[3.1,-15.9,.48,5.8]]
const fittings=[[0,-11.5,3.5,1.18,1.12],[0,-16.66,2.17,.86,1.3],
 [-5.18,-17.86,2.42,.8,1.28],[5.99,-17.58,1.47,.81,1.17],[-4.52,22.41,3.35,1,1.52],
 [0,-23.22,4.05,.68,1.36],[6.48,-21.72,.71,2.71,1.93],
 [-6.21,2.2,1.17,1.88,3.18],[6.47,-4.3,.77,3.44,1.54],[6.47,15.6,.77,3.28,1.54]]
function layout({room,block,entry}){
  entry(7.3,11,2.55)
  entry(0,24,2.48)
  areas.forEach(([x,z,w,d],i)=>room(names[i],x+w/2,z+d/2,w,d,i>=4?.17:0))
  for(const w of walls)block(...w)
  for(const b of fittings)block(...b)
  for(const sign of [-1,1]){
    for(let j=0;j<12;j++)block(sign*3.17,7.18-j*1.294,3.83,.55,.98)
    block(sign*2.81,24.6,.83,.83,1.43)
  }
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5990)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.rim?.length===1&&h.rim[0].length===7)houses.add(h)
  let grade
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,(T,root)=>draw(T,root,grade))
  for(const h of houses){
    const art=h.campusArt
    if(art?.id!==site.id||art.aprons)continue
    art.aprons=true
    art.door.normal=Math.PI/2-Math.atan2(s,c)
    art.plans[0].doors[0][3]=Math.PI/2
    const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+site.shift[0],Z=b+site.shift[1]
    const at=(x,z)=>[X+c*x-s*z,Z+s*x+c*z]
    const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
    const walk=art.walkAt,interior=art.interior
    let floor
    art.walkAt=(u,v)=>{
      const y=grade?.(...local(u,v))
      return y==null?walk(u,v):floor+y
    }
    art.interior=(host,kit)=>{
      const {ground,solid,store,offset}=kit
      floor=ground(...at(7.3,11))+.23
      interior(host,{...kit,ground:()=>floor-.05})
      host.doors[host.doors.length-2].normal=Math.PI/2-Math.atan2(s,c)
      grade=(x,z)=>{
        if(x>=7.299&&x<=10.301&&Math.abs(z-11)<=2.1)
          return (ground(...at(10.3,z))+.04-floor)*(x-7.3)/3
        if(z>=23.999&&z<=28.801&&Math.abs(x)<=2.1)
          return (ground(...at(x,28.8))+.04-floor)*(z-24)/4.8
      }
      if(!offset||!store)return
      for(const side of [0,1])for(let j=0;j<(side?15:24);j++)for(let k=-3;k<=3;k++){
        const x=side?7.4+j*.2:k*.59,z=side?11+k*.59:24.1+j*.2
        const [u,v]=at(x,z),y=offset.y+floor+grade(x,z)
        store.add(solid(offset.x+u,offset.z+v,side?.1:.295,side?.295:.1,-Math.atan2(s,c),
          y-.27,y+.084,'smooth',{stair:true,noGrip:true,sampleTop:(m,n)=>{
            const h=grade(...local(m-offset.x,n-offset.z))
            return h==null?y:offset.y+floor+h
          }}))
      }
    }
  }
}
function draw(T,root,grade){
  const parts=[],p=new T.Object3D()
  let seed=34901
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const brick=[0xbd9068,0xae7f59,0xb98860,0xb4886a,0xc29172],tile=[0x986046,0x9a6448,0xa96c4e,0x925e41]
  const ivory=0xe8d9b9,plaster=0xd5c09b,wood=0x54341e,iron=0x3a3329,gold=0xb69348,blue=0x344d75
  function box(x,y,z,w,h,d,tint,roll=0,yaw=0,pitch=0){
    p.position.set(x,y,z);p.rotation.set(pitch,yaw,roll,'YXZ')
    p.scale.set(w,h,d);p.updateMatrix()
    parts.push([p.matrix.clone(),tint])
  }
  function circle(x,y,z,r,t,color,full=false,angle=0){
    const count=full?40:20
    for(let j=0;j<count;j++){
      const a=Math.PI*(j+.5)/20,u=(r+t/2)*Math.cos(a)
      box(x+u*Math.cos(angle),y+(r+t/2)*Math.sin(a),z-u*Math.sin(angle),t,(r+t/2)*.159,.18,color,a,angle)
    }
  }
  const glass=new T.MeshBasicMaterial({color:0xc3e6f1,transparent:true,opacity:.125,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  function pane(x,y,z,w,h,id,a=0){
    const m=new T.Mesh(new T.BoxGeometry(w,h,.031),glass)
    m.position.set(x,y,z);m.rotation.y=a;m.name='agostino-'+id;m.userData.glass=true;root.add(m)
    for(let j=-2;j<=2;j++)box(x+j*w/5*Math.cos(a),y,z-j*w/5*Math.sin(a),.041,h,.048,iron,0,a)
    for(let j=-3;j<=3;j++)box(x,y+j*h/7,z,w,.039,.054,iron,0,a)
  }
  // Exterior walls are continuous pale plaster on the nave side.
  function course(side,l,r,y,height){
    if(r<=l)return
    const emit=(x,w,t,d,col)=>side?box(t,y,x,d,height,w,col):box(x,y,t,w,height,d,col)
    const edge=side?7.3:24
    emit((l+r)/2,r-l,edge-.216,.423,plaster)
    while(l<r-.02){
      let w=.66+rnd()*.63
      if(l+w+.25>r)w=r-l
      emit(l+w/2,w-.014,edge,.097,pick(brick))
      l+=w
    }
  }
  for(let j=-7;j<62;j++){
    const y=.3*(j+.5),w=7.31-Math.max(0,y-15.17)*2.1
    const r=y<4?1.24:y<5.25?Math.sqrt(Math.max(0,1.24**2-(y-4)**2)):Math.sqrt(Math.max(0,1.52**2-(y-12.67)**2))
    if(r){course(false,-w,-r,y,.3);course(false,r,w,y,.3)}
    else if(w>.04)course(false,-w,w,y,.3)
    if(j>=50)continue
    if(y<4.8){
      course(true,-24,9.72,y,.3)
      course(true,12.28,24,y,.3)
    }else{
      let start=-24
      for(const z of [-14.5,-7.5,-.5,6.5,19.1]){
        const gap=z===19.1?Math.sqrt(Math.max(0,.86**2-(y-6.42)**2)):
          y<7.25?0:Math.sqrt(Math.max(0,.86**2-Math.max(0,y-12.56)**2))
        if(gap){course(true,start,z-gap,y,.3);start=z+gap}
      }
      course(true,start,24,y,.3)
    }
  }
  for(const z of [-14.5,-7.5,-.5,6.5,19.1]){
    pane(7.08,z===19.1?6.42:10.29,z,1.73,z===19.1?1.73:6.17,'lato-'+z,Math.PI/2)
    circle(7.35,z===19.1?6.42:12.56,z,.86,.18,z===19.1?ivory:0x986748,z===19.1,Math.PI/2)
  }
  pane(0,12.67,23.81,3.03,3.03,'oculo')
  for(const r of [1.52,1.79,2.06])circle(0,12.67,24.06,r,.24,r===1.79?ivory:0x9a6948,true)
  circle(0,4,24.05,1.24,.26,0x85593b)
  for(const d of [-1,1]){
    box(7.32,2.42,11+d*1.41,.51,4.84,.28,ivory)
    box(6.49,2.34,11+d*1.25,1.55,4.68,.112,wood)
    box(d*1.21,1.98,23.05,.127,3.97,1.47,wood)
    for(let j=0;j<7;j++)box(6.59,.35+j*.652,11+d*1.18,1.17,.56,.057,0x825135)
  }
  box(7.33,5,11,.53,.31,3.16,ivory)
  box(7.54,6.16,11,.94,.2,4.71,wood)
  box(7.38,5.88,15.65,.166,2.13,2.19,ivory)
  box(7.49,6.02,15.65,.097,1.42,.085,iron)
  box(7.52,6.02,15.65,.104,.056,1.49,iron,0,0,.57)
  for(let j=0;j<49;j++){
    const z=23.45-j*.96
    circle(7.4,14.18,z,.36,.153,0x8c5e46,false,Math.PI/2)
    box(7.43,14.13,z+.436,.43,.45,.163,0x956245)
  }
  box(-7.08,6.6,2.59,.44,17,42.82,plaster)
  box(-5.7,6.57,-18.65,3.24,16.87,.3,plaster)
  box(-3.84,6.6,-21.35,.35,16.84,5.35,plaster)
  box(1.66,7.43,-23.84,11.3,15,.33,plaster)
  box(1.73,14.98,-21.38,11.21,.2,5.38,wood)
  for(const d of [-1,1]){
    box(d*3.66,16.68,2.55,8.37,.18,43.25,wood,-d*.43)
    for(let n=0;n<40;n++)box(d*(.103+n*.195),18.5-.089*n,2.53,.215,.13,43.49,pick(tile),-d*.43)
    for(let n=0;n<84;n++)box(d*3.6,16.47,23.69-n*.508,8.04,.17,.14,wood,-d*.43)
    for(let j=0;j<9;j++){
      box(d*3.55,16.18,23-j*4.96,7.94,.33,.29,wood,-d*.43)
      box(d*1.79,15.27,23-j*4.96,3.98,.21,.21,wood,d*.43)
    }
  }
  for(let j=0;j<9;j++){
    box(0,14.44,23-j*4.96,14.18,.42,.35,wood)
    box(0,16.11,23-j*4.96,.3,3.33,.31,wood)
  }
  // Recessed tiled sanctuary, flanking chapels and the bell stage.
  box(1.63,9.01,-18.62,11.32,12,.31,plaster)
  for(const [x,z,w,d] of walls.slice(8))box(x,1.58,z,w,3.14,d,plaster)
  for(const x of [2,4.43])box(x,2.97,-18.49,1.66,.26,.39,wood)
  box(1.62,3.2,-21.27,11.28,.21,5.65,wood)
  for(const d of [-1,1]){
    box(d*3.1,5.98,-15.91,.49,11.9,5.8,plaster)
    box(d*3.1,6.65,-12.99,.76,13.26,.68,ivory)
    box(d*3.1,8.75,-12.99,1.08,.29,.95,gold)
    for(let j=0;j<16;j++){
      const t=(j+.5)/16
      for(const q of [-1,1])box(d*5.1+q*1.56*(1-t*t),8.33+t*2.29,-13,.224,.242,.54,ivory,q*Math.atan(t*1.39))
    }
    if(d===1)for(let j=0;j<20;j++){
      const a=(j+.5)*Math.PI/20
      box(3.1*Math.cos(a),8.85+3.1*Math.sin(a),-13,.32,.513,.71,ivory,a)
    }
  }
  box(0,13.41,-13,14.19,3.08,.43,plaster)
  for(const x of [3.2,6.9])for(const z of [-23.3,-19.65])box(x,18.7,z,.65,8.13,.65,0xac815f)
  box(5.05,16.91,-21.47,4.22,4.23,4.23,0xad835b)
  box(5.05,20.78,-21.47,1.03,1.71,1.06,0x757250)
  box(5.05,20.03,-21.47,1.44,.25,1.43,0x8a8757)
  box(5.05,22.84,-21.47,4.78,.38,4.74,0x925937)
  box(0,-1.33,2.63,14.6,2.64,42.73,0x967858)
  box(1.65,-1.31,-21.39,11.28,2.64,5.25,0x967858)
  box(0,.078,-13.91,14.56,.155,9.81,0xc1ae91)
  box(1.65,.078,-21.39,11.26,.155,5.19,0xc1ae91)
  for(let j=0;j<60;j++)for(let k=0;k<18;k++){
    const x=(k-8.5)*.805,z=23.6-j*.794
    if(z< -18.8&&x< -4)continue
    const h=z< -9?.162:0,majolica=x< -1.5&&z>16
    box(x,h,z,.794,.023,.781,majolica?ivory:pick(tile))
    if(majolica){
      box(x,.016,z,.462,.016,.462,(j+k)%2?blue:0x597a66,0,.785)
      box(x,.026,z,.221,.016,.221,0xc39e48)
    }
  }
  box(0,.09,-9,14.5,.183,.29,ivory)
  for(const d of [-1,1])for(let j=0;j<12;j++){
    const x=d*3.17,z=7.18-j*1.294
    box(x,.49,z,3.82,.11,.5,wood)
    box(x,.91,z+.227,3.86,.191,.097,wood)
    for(const t of [-1,0,1]){
      box(x+t*1.79,.4,z,.14,.78,.46,wood)
      box(x+t*1.79,.74,z+.217,.124,.49,.11,wood)
    }
  }
  for(const [x,z,w,d,h] of fittings)box(x,h/2+(z< -9?.17:0),z,w,h,d,z< -18.8?wood:ivory)
  // Small framed figures in groups, ochre borders and lapis painted fields.
  function panel(x,y,z,w,h,angle,figures){
    const ct=Math.cos(angle),st=Math.sin(angle)
    function mark(a,b,f,l,t,d,col,roll=0){
      box(x+ct*a+st*f,y+b,z-st*a+ct*f,l,t,d,col,roll,angle)
    }
    mark(0,0,0,w,h,.083,0x724b2f)
    mark(0,0,.06,w*.941,h*.948,.068,gold)
    mark(0,0,.109,w*.876,h*.886,.048,pick([blue,0x77664e,0x775042]))
    const unit=w*.78/figures
    for(let i=0;i<figures;i++){
      const u=(i-(figures-1)/2)*unit,v=h*(.115+.06*Math.sin(i*2.7))
      mark(u,v,.148,unit*.74,unit*.79,.054,0xd7b765,.785)
      mark(u,v,.19,unit*.45,unit*.58,.048,0xcc9876)
      mark(u,v-h*.263,.161,unit*.781,h*.393,.062,pick([0x902e26,0x977533,0x477260,0x53668d]),.13*Math.sin(i))
      mark(u,v-h*.234,.212,unit*.18,h*.33,.037,ivory,.46)
    }
  }
  for(const d of [-1,1]){
    for(let j=0;j<3;j++)for(let k=0;k<2;k++)
      panel(d*2.827,4.25+k*3.18,-13.98-j*1.82,1.73,2.99,-d*Math.PI/2,3)
    for(let k=0;k<3;k++)panel(d*3.1,1.95+k*2.36,-12.59,.67,2.2,0,1)
    box(d*2.17,5.26,-18.07,.26,4.77,.32,gold)
    box(d*1.56,1.56,-11.54,.109,.68,.11,gold)
    box(d*1.56,1.99,-11.54,.068,.31,.069,ivory)
    for(let n=0;n<5;n++){
      const z=17.3-6*n
      box(d*6.76,4.79,z,.27,.42,.21,gold)
      box(d*6.58,5.09,z,.183,.531,.182,0xffe2a6)
    }
  }
  panel(0,5.24,-18.18,4.14,4.68,0,5)
  box(0,7.77,-18.1,4.94,.36,.62,gold)
  box(0,1.393,-11.5,3.82,.165,1.4,0xfcf5df)
  box(0,1.11,-10.83,3.83,.52,.075,0xefe2bc)
  for(let j=-2;j<=2;j++)box(j*.614,.65,-10.871,.076,.88,.111,gold)
  for(const x of [-5.13,5.16])panel(x,5.91,-18.33,2.76,4.14,0,3)
  for(const z of [15.6,-4.3]){
    panel(6.8,4.18,z,3.13,4.62,-Math.PI/2,5)
    for(const t of [-1,1])box(6.51,3.87,z+t*1.73,.491,5.05,.33,0x997256)
    box(6.49,6.62,z,.61,.376,4.08,ivory)
    for(const t of [-1,1])box(6.48,7.13,z+t*.92,2.21,.246,.517,ivory,t*.465,Math.PI/2)
  }
  // Projecting pulpit with carved panels, below the painted surround.
  panel(-6.748,5.5,2.22,2.17,3.74,Math.PI/2,2)
  for(let j=-2;j<=2;j++){
    const a=j*.53
    box(-6.43+.92*Math.cos(a),3.47,2.2+.92*Math.sin(a),.214,1.17,.512,0xc8b595,0,-a)
    box(-6.43+1.04*Math.cos(a),3.47,2.2+1.04*Math.sin(a),.06,.836,.335,0x877761,0,-a)
  }
  // Benedetto da Maiano's marble altar for Bartolo, with a three-niche predella.
  box(-4.52,3.99,23.42,4.33,7.55,.24,blue)
  circle(-4.52,5.5,23.26,2.04,.234,ivory)
  for(let i=-1;i<=1;i++){
    const x=-4.52+i*.99
    box(x,2.92,23.01,.827,1.89,.23,0x846b4d)
    circle(x,3.85,22.96,.41,.11,ivory)
    box(x,2.82,22.79,.442,1.15,.29,ivory)
    box(x,3.51,22.7,.282,.367,.261,ivory)
    box(x-.489,3.26,22.87,.104,2.12,.43,ivory)
  }
  for(const y of [1.61,1.85,4.38,4.61])box(-4.52,y,22.79,3.78,.155,.61,ivory)
  circle(-4.52,5.66,22.95,.82,.201,ivory,true)
  for(let j=0;j<19;j++)box(-6.24+.19*j,.51,21.74,.032,1.03,.049,iron)
  box(-4.52,1.04,21.74,3.59,.061,.085,iron)
  for(const d of [-1,1]){
    box(d*2.81,.47,24.6,.83,.89,.83,0x9a5c38)
    box(d*2.81,1.41,24.6,.14,1.46,.14,wood)
    for(let j=0;j<67;j++){
      const a=rnd()*6.28,t=.87*rnd()
      box(d*2.81+t*Math.cos(a),1.93+rnd()*1.15,24.6+t*Math.sin(a),.32,.32,.31,pick([0x69794b,0x59683c,0x40562e]),a)
    }
  }
  for(const side of [0,1])for(let j=0;j<(side?10:16);j++)for(let k=-3;k<=3;k++){
    const x=side?7.45+j*.3:k*.59,z=side?11+k*.59:24.15+j*.3
    box(x,(grade?.(x,z)??0)-.111,z,side?.304:.583,.218,side?.583:.304,pick([0xad9a81,0x938476,0xb3a18a]))
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
