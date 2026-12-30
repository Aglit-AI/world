// Convento di Sant’Agostino. OSM contributors r2430957.
// Commons 3186SanGimignanoSAgostino, San_Gimignano_Chiostro_S_Agostino,
// Sant'agostion, chiostro s.g. Court and loggias observed. Room uses inferred.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const c=.56,s=Math.sqrt(1-c*c),rise=4.9
const site={id:'r2430957',name:'Convento di Sant’Agostino',origin:[43.4678131,11.04293975,c,s],
 shift:[-90.92618,-334.095],height:9.86,anchors:[[-110.59,-403],[-76.35,-354.89],[-75.49,-355.76],[-72.89,-352.29],[-72.45,-352.72],[-67.25,-345.36],[-68.55,-344.49],[-73.32,-350.99],[-77.65,-347.96],[-79.39,-350.99],[-114.93,-326.72],[-117.96,-330.62],[-119.69,-329.32],[-140.93,-357.49],[-133.13,-362.69],[-137.46,-368.33],[-139.63,-366.59],[-144.4,-372.23],[-141.8,-373.96],[-137.46,-368.76],[-131.83,-372.66],[-127.49,-365.73],[-119.26,-371.79],[-122.73,-377.43],[-116.23,-381.76],[-116.66,-382.63],[-112.32,-385.66],[-119.26,-396.93]],
 source:'https://www.openstreetmap.org/relation/2430957'}
const rects=[[-37,-7.75,24,20.5],[-13,-11,5.6,35],[-41,-11,4,27.5],[-37,-11,24,3.25],[-37,12.75,24,3.75],[-47,-11,6,15],[-47,4,6,12.5],[-47,16.5,16,10],[-31,16.5,10,10],[-21,16.5,8,10],[-47,-22,17,11],[-30,-22,11,11],[-19,-22,11.6,11],[-67,-22,20,10]],names=[["Giardino del pozzo","Loggia della chiesa","Portico","Galleria est","Galleria ovest","Dispensa","Cucina","Refettorio","Sala capitolare","Scala","Biblioteca","Archivio","Sagrestia","Lavanderia"],["Cortile","Loggia superiore","Ballatoio","Galleria est","Galleria ovest","Foresteria","Guardaroba","Dormitorio","Studio","Scala","Celle dei frati","Sala di lettura","Camera del priore","Biancheria"]]
const walls=[[-7.57,1,.33,46],[-12.36,20.24,.35,7.53],[-11.71,23.8,1.87,.4],[-8.25,23.8,1.7,.4],
 [-13,21.45,.32,10.14],[-46.82,7.24,.36,38.51],
 [-37.2,-21.82,59.6,.36],[-66.8,-17,.4,10],[-57,-12.15,20,.3],
 [-30,-16.5,.24,11],[-19,-16.5,.24,11],[-31,21.5,.25,10],[-21,21.5,.25,10],
 [-44,4,6,.25],[-44,16.5,6,.25],[-47,-20, .26,4],[-47,-14,.26,4],
 [-17,19.42,.16,5.84],[-19,20.36,.16,7.72],[-15,20.36,.16,7.72]]
for(const [l,r,x,z] of [[-47,-30,-39,-11],[-30,-19,-25,-11],[-19,-7.4,-10,-11],[-41,-31,-35,16.5],[-31,-21,-25,16.5]]){
  walls.push([(l+x-1.1)/2,z,x-l-1.1,.28],[(r+x+1.1)/2,z,r-x-1.1,.28])
}
for(const z of [-3.5,10.25])for(const d of [-1,1])walls.push([-41,z+d*3.96,.27,5.72])
const posts=[]
for(const d of [-1,1]){
  for(let j=0;j<=6;j++)posts.push([-37+j*4,2.5+d*10.25])
  for(let j=1;j<5;j++)posts.push([-25+12*d,-7.75+4.1*j])
}
const fixtures=[[-35,22,5.72,1.6],[-43,22,4.82,1.6],[-26,23,5.6,1.58],[-25,-19.74,7.37,.84],
 [-37,-18,7.83,1.32],[-14.1,-19.63,5.82,.9],[-45.77,10,1.17,7.11],[-45.77,-3,1.17,8],
 [-61,-17,6.25,1.62]]
function layout({room,entry,block}){
  entry(-9.94,24,1.91)
  rects.forEach(([x,z,w,d],i)=>room(names[0][i],x+w/2,z+d/2,w,d))
  block(-30,26.31,34,.38)
  for(const w of walls)block(...w)
  for(const [x,z] of posts)block(x,z,.39,.39)
  for(const d of fixtures)block(...d,.97)
  block(-25,2.5,3.04,2.26,3.38)
  for(const d of [-1,1])for(const t of [-1,1])block(-25+8*d,2.5+6*t,.83,.83,7.7)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5990)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.rim?.[0]?.length===28)houses.add(h)
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,draw)
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=2
    // The arcade piers supply both the masonry and its contacts around the well.
    if(h.rim.length===2&&h.rim[1].length===4)
      h.campusArt.innerRingArt={drawElevation:()=>true,splitContact:()=>true}
    attach(h.campusArt,frame)
  }
}
function attach(art,frame){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+site.shift[0],Z=b+site.shift[1]
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const plans=art.plans,pt=plans[0]
  plans.push({...pt,id:'1',floorLabel:'1',y:rise,doors:[],features:[],
    rooms:pt.rooms.slice(1).map((r,n)=>({...r,id:r.id+'-1',name:names[1][n+1]}))})
  plans.forEach((p,i)=>p.features.push({id:site.id+'-stair-'+i,name:'Scala',kind:'stairs',x:i?-16:-18,z:16.5,to:[plans[1-i].id]}))
  const interior=art.interior,blocked=art.blockedAt
  let floor,offY
  const feet=()=>(G.player?.pos?.y??offY+floor)-offY-floor
  const rails=[[-37,2.5,.25,20.5],[-13,2.5,.25,20.5],[-25,-7.75,24,.25],[-25,12.75,24,.25],[-18,16.5,2,.13],[-9.93,23.83,2.14,.33]]
  function deck(x,z,y){
    const n=rects.findIndex(([l,t,w,d])=>x>=l-.001&&x<=l+w+.001&&z>=t-.001&&z<=t+d+.001)
    if(n<0)return
    let h=n&&y>rise/2?rise:0
    if(z>16.5&&x>-19&&x< -15){
      const t=Math.min(1,(z-16.5)/5.84)
      h=(x< -17?t:2-t)*rise/2
    }
    if(Math.abs(y-h)<1.14)return [n,h]
  }
  art.walkAt=(u,v)=>{
    if(floor==null)return
    const d=deck(...local(u,v),feet())
    if(d)return floor+d[1]
  }
  art.blockedAt=(u,v)=>{
    const [x,z]=local(u,v)
    return blocked(u,v)||feet()>4.2&&rails.some(([a,b,w,d])=>Math.abs(x-a)<=w/2&&Math.abs(z-b)<=d/2)
  }
  art.mapAt=(u,v,y)=>{
    if(floor==null)return
    const [x,z]=local(u,v),d=deck(x,z,y-.05)
    if(!d)return
    const k=Math.round(d[1]/rise)
    return {id:plans[k].id,name:site.name,room:names[k][d[0]],x,z,plans,planAngle:Math.atan2(s,c),outline:true,
      obstacles:plans[k].footprints.map(f=>{
        const [[l,t],,[r,b]]=f.points
        return [(l+r)/2,0,(b+t)/2,r-l,f.kind==='partition'?rise:1,b-t]
      })}
  }
  art.interior=(h,kit)=>{
    interior(h,kit)
    floor=kit.ground(art.door.x,art.door.z)+.05
    const {store,solid,offset}=kit
    offY=offset?.y??0
    if(!store||!offset)return
    function hit(x,z,w,d,y,depth,kind='roof',extra={}){
      store.add(solid(offset.x+X+c*x-s*z,offset.z+Z+s*x+c*z,w/2,d/2,-Math.atan2(s,c),
        offY+floor+y-depth,offY+floor+y,kind,{noGrip:true,...extra}))
    }
    for(const r of rails)hit(...r,rise+1,1,'smooth')
    for(const f of fixtures)hit(...f,rise+.97,.97,'smooth')
    rects.forEach(([x,z,w,d],n)=>{if(n&&n!==9)hit(x+w/2,z+d/2,w,d,rise,.19)})
    for(const sign of [-1,1]){
      hit(-17+sign*3,21.5,2,10,rise,.19)
      for(let j=0;j<17;j++){
        const z=16.5+5.84*(j+.5)/17
        hit(-17+sign,z,1.86,5.84/17,rise/2+sign*(16.5-j)*rise/34+rise/68,.33,'smooth',
          {stair:true,sampleTop:(u,v)=>offY+floor+rise/2*(1+sign*Math.min(1,Math.max(0,(22.34-local(u-offset.x,v-offset.z)[1])/5.84)))})
      }
    }
    hit(-17,24.42,4,4.16,rise/2,.18)
  }
}
function draw(T,root){
  let seed=957
  const parts=[],p=new T.Object3D()
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const tile=[0x955338,0x9f5e42,0xaf704f,0x965337],cream=0xdcc29c,stone=0xc3ae92,wood=0x613924
  function box(x,y,z,w,h,d,tint,roll=0,yaw=0,pitch=0){
    p.position.set(x,y,z);p.rotation.set(pitch,yaw,roll,'YXZ')
    p.scale.set(w,h,d);p.updateMatrix()
    parts.push([p.matrix.clone(),tint])
  }
  function arch(x,y,z,r,t,angle=0){
    for(let j=0;j<23;j++){
      const a=Math.PI*(j+.5)/23,u=(r+t/2)*Math.cos(a)
      box(x+u*Math.cos(angle),y+(r+t/2)*Math.sin(a),z-u*Math.sin(angle),t,(r+t/2)*.141,.371,cream,a,angle)
    }
  }
  for(const [x,z,w,d] of walls)box(x,3.96,z,w,11.3,d,cream)
  for(const [x,z] of posts){
    box(x,2.43,z,.34,4.86,.34,stone)
    box(x,7.17,z,.205,4.58,.205,ivory())
    for(const y of [.14,2.52,5.07,9.22])box(x,y,z,.53,.236,.53,cream)
  }
  function ivory(){return 0xe6d3b6}
  for(const side of [-1,1]){
    const z=2.5+10.25*side,x=-25+12*side
    for(let j=0;j<6;j++)arch(-35+j*4,2.54,z,1.8,.31)
    for(let j=0;j<5;j++)arch(x,2.54,-5.7+j*4.1,1.85,.31,Math.PI/2)
    for(const y of [4.62,5.38,9.29]){
      box(-25,y,z,24,.74,.34,cream)
      box(x,y,2.5,.34,.74,20.5,cream)
    }
    box(-25,5.85,z,24,.136,.43,wood)
    box(x,5.85,2.5,.43,.136,20.5,wood)
    box(-17+side*3,4.8,21.5,2,.2,10,stone)
    for(let j=0;j<17;j++)
      box(-17+side,2.36+side*(16.5-j)*rise/34,16.5+5.84*(j+.5)/17,1.88,.18,.35,stone)
  }
  box(-17,2.36,24.42,4,.18,4.16,stone)
  box(-18,5.4,16.5,2,1,.12,wood)
  box(-9.94,6.65,23.81,2.14,5.92,.33,cream)
  arch(-9.94,3.19,24.04,.945,.311)
  for(const d of [-1,1]){
    box(-9.94+d*1.07,1.6,24,.26,3.2,.47,stone)
    box(-9.94+d*.99,1.54,23.3,.08,3.08,1.15,wood)
  }
  rects.forEach(([x,z,w,d],i)=>{
    if(!i)return
    box(x+w/2,-1.16,z+d/2,w,2.31,d,0x937b63)
    const nx=Math.ceil(w/.86),nz=Math.ceil(d/.86)
    for(let j=0;j<nx;j++)for(let k=0;k<nz;k++)
      box(x+(j+.5)*w/nx,.001,z+(k+.5)*d/nz,w/nx-.019,.029,d/nz-.019,pick(tile))
    if(i!==9)box(x+w/2,4.79,z+d/2,w,.22,d,0xab8765)
    box(x+w/2,9.51,z+d/2,w,.21,d,wood)
    for(let j=0;j<w/.25;j++)box(x+.12+j*.25,9.71,z+d/2,.24,.182,d,pick(tile))
    for(let j=.75;j<d;j+=1.54)box(x+w/2,9.29,z+j,w,.24,.16,wood)
  })
  for(let k=0;k<2;k++)for(const [x,z,w,d] of fixtures){
    box(x,rise*k+.425,z,w,.86,d,wood)
    box(x,rise*k+.87,z,w+.095,.116,d+.095,k?0xb39772:0x9e7145)
    for(let j=0;j<6;j++){
      const a=(j-2.5)/7
      box(x+(w>d?w*a:0),rise*k+.97,z+(d>w?d*a:0),.366,.088,.31,pick([0x8a4532,0xccb892,0x5f6956]))
    }
  }
  const glass=new T.MeshBasicMaterial({color:0xabcfe4,transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  for(let i=0;i<8;i++){
    const x=-44.875+4.25*i
    for(const sign of [-1,1])box(x+sign*1.39,4.2,26.31,1.47,10.81,.38,cream)
    for(let k=0;k<2;k++){
      const y=rise*k
      box(x,y+.62,26.31,1.31,1.25,.38,cream)
      box(x,y+3.98,26.31,1.31,1.87,.38,cream)
      const m=new T.Mesh(new T.BoxGeometry(1.31,1.82,.028),glass)
      m.position.set(x,y+2.15,26.31);m.name='convento-'+i+'-'+k;m.userData.glass=true;root.add(m)
      box(x,y+2.15,26.31,.07,1.82,.13,wood)
      box(x,y+2.15,26.31,1.32,.069,.11,wood)
      box(x,y+1.19,26.39,1.63,.14,.59,stone)
    }
  }
  // Central well, pulley and potted geraniums between the clipped beds.
  box(-25,-.63,2.5,24,1.22,20.5,0x7b8745)
  for(const z of [-4,0,4]){
    box(-25,0,2.5+z,23.99,.041,1.33,0xb5a584)
    box(-25+z,.002,2.5,1.35,.043,20.49,0xb5a584)
  }
  for(let j=0;j<26;j++){
    const a=2*Math.PI*j/26
    for(let k=0;k<4;k++){
      const r=k===0?1.51:1.05
      box(-25+r*Math.cos(a),.146+k*.248,2.5+r*Math.sin(a),k===0?.87:.38,.242,r*.26,k===3?stone:pick(tile),0,-a)
    }
    box(-25+Math.cos(a),1.113,2.5+Math.sin(a),.16,.26,.16,j%2?0xb82c4a:0xe8a8a2)
  }
  for(const sign of [-1,1]){
    box(-25+sign*1.43,1.59,2.5,.34,3.17,.39,0xae8560)
    for(const t of [-1,1]){
      const x=-25+8*sign,z=2.5+t*6
      box(x,2.64,z,.402,5.31,.42,wood)
      for(let i=0;i<127;i++){
        const y=rnd()*6.18,r=(1-y/7)*1.32,a=rnd()*6.28
        box(x+r*Math.cos(a),y+1.51,z+r*Math.sin(a),.8,.85,.8,pick([0x394f28,0x52612d,0x264436]),a)
      }
      for(const j of [-1,1]){
        box(-25+sign*(6+j*1.06),.246,2.5+t*6.78,.313,.53,5.1,0x445925)
        box(-25+sign*6,.246,2.5+t*(6.78+j*2.44),2.25,.53,.31,0x556831)
      }
    }
  }
  box(-25,3.22,2.5,3.34,.34,.43,stone)
  box(-25,2.74,2.5,.083,.63,.081,0x43321e)
  box(-25,2.44,2.5,.31,.31,.16,0x4a3a27)
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
