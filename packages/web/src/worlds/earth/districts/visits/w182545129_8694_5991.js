// Casa-torre Pesciolini on Via San Matteo. OSM contributors w182545129.
// Commons 2016 Casa-Torre Pesciolini, 735GimignanoCasaPesciolini,
// Southwestern Façade of Torre Pesciolini and Torre Pesciolini from Torre Grossa.
// Adapted landings from the nearby Cancelleria. Household arrangement inferred.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const c=Math.SQRT1_2,s=c,rise=4.25
const site={id:'w182545129',name:'Casa-torre Pesciolini',height:26.36,
 origin:[43.4678131,11.04293975,c,s],shift:[-16.76,-93.44],
 anchors:[[-17.84,-85.75],[-25.64,-93.55],[-15.68,-101.35],[-7.88,-93.12]],source:'https://www.openstreetmap.org/way/182545129'}
const names=[["Androne","Scala","Magazzino","Banco dei mercanti","Dispensa"],["Sala dei telai","Scala","Tinture","Scrittoio","Deposito delle stoffe"],["Sala da pranzo","Scala","Credenza","Cucina","Camera di servizio"],["Sala di famiglia","Scala","Guardaroba","Camera padronale","Studio"],["Sala delle bifore","Scala","Biancheria","Camera degli ospiti","Biblioteca"],["Belvedere","Scala","Ripostiglio","Laboratorio","Archivio"]]
const rects=[[-5.16,0,10.32,6.2],[-2.8,-6.1,2.8,6.1],[-5.16,-6.1,2.36,6.1],[0,-2.96,5.16,2.96],[0,-6.1,5.16,3.14]]
const walls=[[-5.03,.05,.26,12.3],[5.03,.05,.26,12.3],[0,-5.97,10.32,.26],
 [-2.8,-2.9,.16,5.8],[0,-2.9,.16,5.8],[-1.4,-1.8,.11,3.6],
 [.7,0,1.4,.17],[4.08,0,2.16,.17],[.7,-2.96,1.4,.17],[4.08,-2.96,2.16,.17]]
const desks=[[-4.48,3.17,.78,2.94],[4.45,-1.51,.72,1.99],[2.61,-5.25,2.46,.86],[-4.03,-5.36,1.47,.72]]
const front=[[-3.1,4.12],[3.1,4.12]]
function layout({room,entry,block}){
  entry(0,6.2,2.08)
  rects.forEach(([x,z,w,d],i)=>room(names[0][i],x+w/2,z+d/2,w,d))
  for(const wall of walls)block(...wall)
  for(const [x,w] of front)block(x,6.06,w,.28)
  for(const d of desks)block(...d,.95)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const hosts=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.rim?.length===1&&h.rim[0].length===4)hosts.add(h)
  mount({cells:new Map([[0,{houses:hosts}]])},frame,site,layout,draw)
  for(const h of hosts)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=6
    attach(h.campusArt,frame)
  }
}
function attach(art,frame){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+site.shift[0],Z=b+site.shift[1]
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const plans=art.plans,pt=plans[0]
  for(let k=1;k<6;k++)plans.push({...pt,id:String(k),floorLabel:String(k),y:k*rise,doors:[],features:[],
    footprints:[...pt.footprints,{kind:'partition',points:[[-5.16,5.92],[5.16,5.92],[5.16,6.2],[-5.16,6.2]]}],
    rooms:pt.rooms.map((r,n)=>({...r,id:r.id+'-'+k,name:names[k][n]}))})
  for(const [k,p] of plans.entries())for(const d of [-1,1]){
    if(plans[k+d])p.features.push({id:site.id+'-'+k+'-'+d,kind:'stairs',name:'Scala',x:d>0?-2.1:-.7,z:0,to:[plans[k+d].id]})
  }
  let floor,offY
  const feet=()=>(G.player?.pos?.y??offY+floor)-offY-floor
  function deck(x,z,y){
    const n=rects.findIndex(([l,t,w,h])=>x>=l-.001&&x<=l+w+.001&&z>=t-.001&&z<=t+h+.001)
    if(n<0)return
    let height=rise*Math.min(5,Math.max(0,Math.round(y/rise)))
    if(n===1){
      const f=Math.min(1,-z/3.8),dh=(x< -1.4?f:2-f)*rise/2
      height=dh+rise*Math.min(4,Math.max(0,Math.round((y-dh)/rise)))
    }
    if(Math.abs(y-height)<1.12)return [n,height]
  }
  const interior=art.interior,blocked=art.blockedAt
  art.walkAt=(u,v)=>{
    if(floor==null)return
    const p=deck(...local(u,v),feet())
    if(p)return floor+p[1]
  }
  art.blockedAt=(u,v)=>{
    const [x,z]=local(u,v)
    return blocked(u,v)||(floor!=null&&feet()<2.58&&Math.abs(Math.abs(x)-1.14)<=.105&&Math.abs(z-6.23)<=.115)||
      (floor!=null&&((feet()>3&&z>=5.92&&z<=6.2&&Math.abs(x)<=5.16)||
      (feet()>20.85&&Math.abs(z)<.064&&Math.abs(x+2.1)<.7)))
  }
  art.mapAt=(u,v,y)=>{
    if(floor==null)return
    const [x,z]=local(u,v),p=deck(x,z,y-.05)
    if(!p)return
    const k=Math.round(p[1]/rise)
    return {id:plans[k].id,name:site.name,room:names[k][p[0]],x,z,plans,planAngle:Math.atan2(s,c),outline:true,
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
    for(const sign of [-1,1])hit(sign*1.14,6.23,.21,.23,2.58,2.58,'smooth')
    hit(0,6.06,10.32,.28,6*rise,5*rise,'smooth')
    hit(-2.1,0,1.4,.12,5*rise+.9,.9,'smooth')
    for(let k=1;k<6;k++){
      rects.forEach(([x,z,w,d],n)=>{if(n!==1)hit(x+w/2,z+d/2,w,d,k*rise,.17)})
      for(const desk of desks)hit(...desk,k*rise+.95,.95,'smooth')
      const mid=(k-.5)*rise
      hit(-1.4,-4.8,2.8,2,mid,.17)
      for(const dir of [-1,1])for(let j=0;j<14;j++){
        const z=-3.8*(j+.5)/14
        hit(-1.4+dir*.7,z,1.34,3.8/14,mid+dir*(13.5-j)*rise/28+rise/56,.31,'smooth',
          {stair:true,sampleTop:(u,v)=>offY+floor+mid+dir*rise/2*Math.min(1,Math.max(0,1+local(u-offset.x,v-offset.z)[1]/3.8))})
      }
    }
  }
}
function draw(T,root){
  let seed=5129
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const parts=[],p=new T.Object3D(),wood=0x633a27
  const clay=[0xb58c70,0xb2906a,0xb58f67,0xbe9a77],stone=[0xbfb098,0xcebea6,0xc3b399,0xbba990]
  function pick(a){return a[Math.floor(rnd()*a.length)]}
  function box(x,y,z,w,h,d,col,roll=0,yaw=0){
    p.position.set(x,y,z);p.rotation.set(0,yaw,roll);p.scale.set(w,h,d);p.updateMatrix()
    parts.push([p.matrix.clone(),col])
  }
  const glass=new T.MeshBasicMaterial({color:0xa6d4e3,transparent:true,opacity:.115,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  function pane(x,y,z,w,h,id,angle=0){
    const m=new T.Mesh(new T.BoxGeometry(w,h,.021),glass)
    m.position.set(x,y+h/2,z);m.name='pesciolini-'+id;m.userData.glass=true;m.rotation.y=angle
    root.add(m)
    for(const q of [-.5,0,.5])box(x+Math.cos(angle)*q*w,y+h/2,z-Math.sin(angle)*q*w,.055,h,.058,wood,0,angle)
    box(x,y+h*.57,z,w,.053,.07,wood,0,angle)
  }
  function arch(x,y,z,r,t){
    for(let j=0;j<21;j++){
      const a=Math.PI*(j+.5)/21,m=r+t/2
      box(x+m*Math.cos(a),y+m*Math.sin(a),z,t,m*.151,.205,pick(clay),a)
    }
  }
  // Stone base, increasingly fine brickwork, two registers of paired upper lights.
  for(let k=0;k<6;k++){
    const base=k*rise,paired=k>=4
    const eyes=k===0?[[0,1.04,0,2.63]]:paired?
      [-2.07,2.07].flatMap(x=>[-.615,.615].map(t=>[x+t,.546,.82,2.66])):
      [-2.26,2.26].map(x=>[x,k===1?.43:.59,1.08,2.54])
    for(let j=0;j<18;j++){
      const h=rise/18,y=(j+.5)*h
      const colors=k<2?stone:clay
      function band(l,r){
        if(r<=l+.01)return
        box((l+r)/2,base+y,6.063,r-l,h+.003,.215,0x8d755c)
        while(l<r-.01){
          let w=.42+rnd()*.52
          if(l+w+.18>r)w=r-l
          box(l+w/2,base+y,6.195,w-.012,h-.013,.083,pick(colors))
          l+=w
        }
      }
      let left=-5.16
      for(const [x,w,b,t] of eyes){
        if(y<b||y>t+w)continue
        const d=Math.sqrt(Math.max(0,w*w-Math.max(0,y-t)**2))
        band(left,x-d);left=x+d
      }
      band(left,5.16)
      box(0,base+y,-6.108,10.32,h,.1,pick(colors))
      for(const d of [-1,1]){
        for(let n=0;n<2;n++){
          const z=-6.1+6.15*n
          const lit=k>2&&y>.95&&y<2.74
          for(const [a,b] of lit?[[z,z+2.38],[z+3.77,z+6.15]]:[[z,z+6.15]]){
            let p=a
            while(p<b-.01){
              let w=.53+rnd()*.62
              if(p+w+.28>b)w=b-p
              box(d*5.033,base+y,p+w/2,.263,h-.006,w-.004,pick(colors))
              p+=w
            }
          }
        }
      }
    }
    for(const [x,w,b,t] of eyes){
      arch(x,base+t,6.25,w,.133)
      if(k)pane(x,base+b,6.08,w*2,t+w-b,k+'-'+x)
    }
    if(k>2)for(const d of [-1,1])for(const z of [-3.025,3.125]){
      pane(d*5.05,base+.94,z,1.39,1.91,k+'-'+d+'-'+z,Math.PI/2)
      box(d*5.16,base+.93,z,.39,.123,1.61,pick(stone))
      box(d*5.16,base+2.82,z,.37,.155,1.72,pick(clay))
    }
    if(paired){
      for(const x of [-2.07,2.07]){
        box(x,base+1.78,6.245,.157,1.9,.293,0xe2d6bc)
        for(const y of [.92,2.58])box(x,base+y,6.26,.356,.15,.385,0xdbd0b7)
        arch(x,base+2.24,6.25,1.24,.16)
      }
      for(const y of [.77,2.63])box(0,base+y,6.26,10.37,.096,.117,0x91684b)
    }
    for(const x of [-4.23,-1.35,1.35,4.23]){
      box(x,base+.42,6.25,.18,.208,.035,0x574938)
      if(k===3||k===4)box(x,base+.23,6.35,.29,.23,.412,0x897760)
    }
    for(const [x,z,w,d] of walls.slice(2))box(x,base+rise/2,z,w,rise,d,0xcab395)
    rects.forEach(([x,z,w,d],i)=>{
      if(i===1)return
      box(x+w/2,base-.09,z+d/2,w,.18,d,0x8d7558)
      const n=Math.ceil(d/.41)
      for(let j=0;j<n;j++)box(x+w/2,base+.003,z+d*(j+.5)/n,w,.019,d/n-.009,k?pick([0x997351,0x976e4a,0x9f7553]):pick(stone))
      for(let j=0;j<n;j+=3)box(x+w/2,base+4.01,z+d*(j+.5)/n,w,.165,.19,wood)
    })
    desks.forEach(([x,z,w,d],n)=>{
      box(x,base+.423,z,w,.846,d,wood)
      box(x,base+.887,z,w+.045,.08,d+.045,0xa0774d)
      if(n===2&&(k===2||k===3||k===4)){
        box(x,base+.97,z,2.36,.155,.855,0x993b34)
        box(x+.78,base+1.11,z,.56,.18,.77,0xeeddbd)
      }else if(k===2){
        box(x,base+1.16,z,.36,.51,.42,0x996341)
        box(x,base+1.438,z,.22,.089,.21,0xbc9266)
      }else for(let i=0;i<5;i++){
        box(x,base+.97+i*.081,z,.56,.075,.43,pick([0xe0b969,0x7d3830,0x365857]))
      }
    })
    if(k<5){
      box(-1.4,base+rise/2-.08,-4.8,2.8,.16,2,pick(stone))
      for(const sign of [-1,1])for(let j=0;j<14;j++)
        box(-1.4+sign*.7,base+rise/2+sign*(13.5-j)*rise/28-.075,-3.8*(j+.5)/14,1.34,.15,.275,pick(stone))
    }
  }
  box(-2.1,21.7,0,1.4,.9,.12,wood)
  box(0,-1,0,10.31,1.95,12.3,0x94836b)
  for(const sign of [-1,1]){
    box(sign*1.14,1.29,6.23,.21,2.58,.23,0xc2b59d)
    for(let j=0;j<7;j++)box(sign*1.05,.193+.37*j,5.66,.076,.343,.99,wood)
    box(0,25.89,sign*6.08+.05,10.38,.81,.28,0xac8265)
    box(sign*5.08,25.89,.05,.27,.81,12.41,0xac8265)
    for(let j=-7;j<=7;j++)arch(j*.68,25.08,sign*6.28+.05,.283,.132)
    for(let j=-9;j<=9;j++)box(sign*5.25,25.16,j*.644,.27,.42,.186,pick(clay))
    box(0,26.31,sign*6.08+.05,10.79,.13,.51,pick(stone))
    box(sign*5.08,26.31,.05,.5,.13,12.69,pick(stone))
  }
  box(0,25.5,0,10.52,.2,12.41,wood)
  for(let i=-25;i<=25;i++)box(i*.198,25.67,0,.185,.15,11.94,pick(clay))
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,col],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(col))})
  root.add(mesh)
}
