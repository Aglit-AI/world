// Agios Elissaios. Museum map 13. © OpenStreetMap contributors w1553268572.
// One timber-roofed nave, inset half apse. Service positions inferred.
import {mount} from '../tuscanVisit.js'
import {bindVisitSlab} from '../terrain.js'
const c=-.187,s=Math.sqrt(1-c*c)
const site={id:'w1553268572',name:'Church of Agios Elissaios',height:5.85,
  origin:[37.975311,23.724734,c,s],shift:[43.085,11.65],
  anchors:[[42.38,14.24],[43.79,9.06],[54.15,10.94],[53.21,16.59]],
  source:'https://www.religiousgreece.gr/en/attractions/church-agios-elissaios'}
const rooms=[[-2.69,-1.96,5.38,1.96,'Marble threshold'],[-2.69,-5.66,5.38,3.7,'Nave'],
  [-2.69,-7.38,1.66,1.72,'North choir'],[-1.03,-7.38,2.06,1.72,'Solea'],[1.03,-7.38,1.66,1.72,'Cantor’s stand'],
  [-2.69,-9.28,1.53,1.9,'Prothesis'],[-1.16,-10.77,2.32,3.39,'Sanctuary'],[1.16,-9.28,1.53,1.9,'Diaconicon']]
const q=[-1,1],arc=[]
for(let i=0;i<18;i++){
  const a=(i+.5)*Math.PI/18
  arc.push([1.86*Math.cos(a),-9.04-1.66*Math.sin(a),a])
}
const furnishings=[[0,-9.29,1.04,.72],[1.99,-6.37,.61,.57],[-1.99,-6.37,.6,.48],[-1.94,-8.86,.72,.39],[1.94,-8.86,.72,.39]]
function layout({entry,room,block}){
  entry(0,0,1.93)
  for(const [x,z,w,d,n] of rooms)room(n,x+w/2,z+d/2,w,d)
  for(const t of q){
    block(t*2.55,-4.58,.31,9.16)
    block(t*1.79,0,1.69,.37)
    block(t*2.21,-9.07,.81,.31)
    block(t*1.09,-7.38,.59,.22)
    block(t*2.32,-7.38,.33,.25)
    block(t*2.19,-3.56,.38,3.56,.99)
  }
  for(const [x,z] of arc)block(x,z,.36,.36)
  for(const a of furnishings)block(...a,1.04)
}
export function apply(data,frame,key,i,j){
  if(i!==9271||j!==6321)return
  const hosts=new Set()
  for(const group of data.cells.values())for(const h of group.houses)if(h.rim?.[0]?.length===4)hosts.add(h)
  mount({cells:new Map([[0,{houses:hosts}]])},frame,site,layout,draw)
  for(const h of hosts){
    const a=h.campusArt
    if(a?.id!==site.id||a.chapel)continue
    a.chapel=true
    const interior=a.interior,render=a.drawElevation
    let ground
    a.interior=(building,kit)=>{ground=kit.ground;interior(building,kit)}
    a.drawElevation=(building,kit)=>{
      if(kit.i===0){
        const release=bindVisitSlab(ground,kit.parent,[a.door.x,a.door.z,c,-s],[[-2.48,2.48,.04,9.06],[-1.27,1.27,9.06,10.25]])
        kit.parent.addEventListener('removed',function retire(){release?.();this.removeEventListener('removed',retire)})
      }
      return render(building,kit)
    }
  }
}
function draw(T,root){
  const p=new T.Object3D(),parts=[],wood=0x643b25,ink=0x322621,white=0xe8dfce,gold=0xd1a058
  let seed=572
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const tile=()=>pick([0x99503b,0xba674b,0x894c37,0xac6248])
  const rock=()=>pick([0xd4c4ae,0xdccfbb,0xc7bfb3,0xc3ae95,0xe0d2b9,0xbfae99])
  function box(x,y,z,w,h,d,t,roll=0,yaw=0,pitch=0){
    p.position.set(x,y,z);p.rotation.set(pitch,yaw,roll,'YXZ');p.scale.set(w,h,d);p.updateMatrix()
    parts.push([p.matrix.clone(),t])
  }
  function cross(x,y,z,r,t){
    box(x,y,z,.082*r,.81*r,.09,t)
    box(x,y+.099*r,z,.548*r,.084*r,.092,t)
  }
  function arch(x,y,z,r,t){
    for(let i=0;i<19;i++){
      const a=(i+.5)*Math.PI/19
      box(x+(r+.07)*Math.cos(a),y+(r+.07)*Math.sin(a),z,.154,(r+.079)*.163,.18,i%3?t:rock(),a)
    }
  }
  for(let i=0;i<21;i++){
    const z=-(i+.5)*.51,w=z> -9?5.29:3.54*Math.sqrt(Math.max(.04,1-((z+9)/1.74)**2))
    box(0,-.124,z,w,.238,.511,0x9f9083)
    for(let j=0;j<9;j++)box((j-4)*w/9,.002,z,w/9-.012,.024,.499,j===1||j===7?0xac7e62:rock())
  }
  for(const t of q){
    box(t*2.55,1.39,-4.56,.28,5.68,9.12,0xd3c5ae)
    box(t*1.79,1.41,0,1.68,5.7,.31,0xbda990)
    box(t*2.23,1.36,-9.05,.86,5.74,.32,0xcab9a2)
    for(let row=0;row<17;row++){
      for(let z=.08;z<9.1;){
        const w=Math.min(9.1-z,.26+rnd()*.49)
        box(t*2.705,.123+row*.248,-z-w/2,.066,.234,w-.014,rnd()<.048?tile():rock())
        z+=w
      }
      for(let j=0;j<4;j++)box(t*(1.17+j*.425),.123+row*.248,.172,.414,.236,.067,rock())
    }
    // Choir stalls and broken color fields on the inner plaster.
    for(let j=0;j<7;j++){
      const z=-2.06-j*.503
      box(t*2.19,.49,z,.406,.071,.478,wood)
      box(t*2.36,.86,z,.076,1.44,.48,ink)
      box(t*2.17,.42,z-.205,.417,.839,.061,wood)
      for(let k=0;k<7;k++)box(t*2.389,2.04+rnd()*.86,z+(rnd()-.5)*.41,.032,.15+rnd()*.43,.14,pick([0xa06448,0x636f72,0xb78954,0xc09d75]))
    }
    box(t*1.08,1.39,.21,.24,2.78,.24,white)
    box(t*.911,1.23,-.51,.085,2.46,1.03,wood)
    for(let i=0;i<4;i++)box(t*.855,.37+i*.56,-.5,.053,.41,.78,0x835336)
    // Clay pantile roof over visible timber trusses.
    box(t*1.42,4.92,-4.5,3.19,.14,9.75,wood,-t*.462)
    for(let j=0;j<42;j++)for(let i=0;i<7;i++){
      const x=(i+.5)*.419
      box(t*x,5.712-x*.5,.34-j*.236,.493,.113,.233,tile(),-t*.462)
      box(t*x,5.778-x*.5,.423-j*.236,.485,.079,.089,tile(),-t*.462)
    }
    for(let i=0;i<7;i++)box(t*1.27,4.74,-.66-i*1.31,2.87,.159,.153,wood,-t*.462)
    for(let j=0;j<4;j++)box(t*1.09,1.14+j*.519,-7.38,.58,.503,.21,wood)
    box(t*2.31,1.28,-7.38,.32,2.56,.21,wood)
    box(t*1.09,1.45,-7.245,.49,1.09,.06,gold)
    box(t*1.09,1.45,-7.204,.436,1.02,.042,0x5c3232)
    cross(t*1.09,1.48,-7.157,.65,gold)
    box(t*1.09,.52,-7.38,.58,1.04,.21,wood)
  }
  for(const z of [0,-9.05]){
    for(let i=0;i<15;i++)box(0,4.23+i*.09,z,5.34-i*.347,.093,.31,rock())
    for(const t of q){
      box(t*1.22,4.32,z> -1?.182:-9.23,.105,.576,.051,ink)
      for(const d of q)for(let j=0;j<8;j++)box(t*1.22+d*.214,4.26,z> -1?.195:-9.24,.135,.047,.039,0x7f9183,j*.393)
    }
  }
  box(0,3.44,0,2.04,1.65,.31,0xc9b598)
  box(0,2.64,.218,2.53,.19,.35,white)
  arch(0,2.73,.216,.73,0x9d5d42)
  cross(0,3.09,.251,.816,white)
  cross(0,5.996,.17,.97,ink)
  box(0,0,0,2.06,.097,.743,white)
  for(let i=0;i<4;i++)for(let j=-2;j<=2;j++)box(j*.461,-.037,.57+i*.426,.453,.087,.417,rock())
  for(let i=0;i<7;i++)box(0,4.12,-.66-i*1.31,5.03,.19,.15,wood)
  box(0,2.68,-7.38,4.92,.289,.243,wood)
  box(0,2.878,-7.38,4.98,.082,.292,gold)
  arch(0,2.03,-7.23,.765,wood)
  cross(0,3.26,-7.37,.92,gold)
  box(0,.526,-9.29,.76,1.052,.54,rock())
  box(0,1.087,-9.29,1.06,.129,.74,white)
  for(const t of q){
    box(t*1.97,.509,-8.86,.71,1.018,.391,wood)
    box(t*1.99,.551,-6.37,.408,1.102,.372,wood)
    box(t*1.99,1.162,-6.37,.625,.071,.581,wood,0,0,-.27)
    box(t*1.99,1.215,-6.37,.483,.035,.387,white,0,0,-.27)
  }
  // Close the tympanum over the apse and cover the return to the truss.
  box(0,3.872,-9.057,3.79,.78,.32,0xd2bfa3)
  for(const t of q)box(t*1.23,4.527,-8.971,2.87,.115,.26,wood,-t*.454)
  box(0,3.522,-9.04,3.86,.126,.38,white)
  // Semicircular east wall, paired timber windows and fan of curved tiles.
  for(const [x,z,a] of arc){
    for(let i=0;i<14;i++)if(Math.abs(x)>.68||i<3||i>9)
      box(x,.129+i*.238,z,.41,.235,.34,rock(),0,Math.PI/2-a)
    for(let i=0;i<6;i++)box(x*i/5,4.07-i*.14,-9.04+(z+9.04)*i/5,.09+i*.066,.148,.469,tile(),0,Math.PI/2-a,-.386)
  }
  for(const t of q){
    for(const side of q)box(t*.33+side*.244,1.53,-10.63,.102,1.78,.134,wood)
    box(t*.33,.72725,-10.63,.386,.1745,.134,wood)
    box(t*.33,2.28675,-10.63,.386,.2665,.134,wood)
    for(let j=0;j<4;j++)box(t*.33,1.067+j*.278,-10.63,.386,.051,.134,wood)
    arch(t*.33,2.204,-10.72,.23,wood)
    box(t*.71,1.524,-10.693,.127,1.99,.225,white)
  }
  for(const y of [.609,2.54])box(0,y,-10.69,1.55,.127,.226,white)
  box(0,1.56,-10.688,.102,1.88,.228,white)
  for(const z of [-2.6,-5.18]){
    box(0,3.54,z,.035,1.21,.035,gold)
    for(let j=0;j<14;j++){
      const a=j*Math.PI/7
      box(.41*Math.cos(a),2.988,z+.41*Math.sin(a),.058,.096,.192,gold,0,-a)
      if(!(j%2))box(.41*Math.cos(a),3.122,z+.41*Math.sin(a),.074,.204,.074,0xffe7a2)
    }
  }
  const glass=new T.MeshBasicMaterial({color:0x9dc0cf,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  const pane=new T.PlaneGeometry(.386,.227)
  for(const t of q)for(let j=0;j<5;j++){
    const light=new T.Mesh(pane,glass)
    light.position.set(t*.33,.928+j*.278,-10.63)
    light.userData={glass:true,lightSource:false}
    root.add(light)
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,t],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(t))})
  root.add(mesh)
}
