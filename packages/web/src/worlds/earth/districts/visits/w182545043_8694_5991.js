// Palazzo della Cancelleria, Via San Matteo 24. OSM contributors w182545043.
// Commons Palazzo_della_Cancelleria_o_dei_Marsili_-_San_Gimignano.jpg.
// Municipal financial and technical offices. Room allocation inferred.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const c=.616,s=Math.sqrt(1-c*c),rise=4.25
const site={id:'w182545043',name:'Palazzo della Cancelleria',height:13.2,
 origin:[43.4678131,11.04293975,c,s],shift:[5.169,-72.145],
 anchors:[[9.46,-58.45],[7.29,-61.48],[5.99,-61.05],[4.26,-63.65],[5.13,-64.08],[-2.67,-74.05],[9.89,-81.42],[12.49,-76.65],[8.16,-74.05],[10.33,-70.58],[12.93,-71.45],[15.53,-63.21]],source:'https://www.openstreetmap.org/way/182545043'}
const names=[["Atrio civico","Scala","Protocollo","Deposito","Sportello","Servizi","Sala del personale"],["Servizi finanziari","Scala","Ragioneria","Archivio contabile","Ufficio tecnico","Direzione","Sala dei progetti"],["Sala delle capriate","Scala","Ripostiglio","Archivio storico","Cartografia","Guardaroba","Laboratorio"]]
const rects=[[-5.75,0,11.95,5],[-2.8,-5.8,2.8,5.8],[-5,-5.8,2.2,5.8],[-5,-8.5,5.35,2.7],[0,-3,6.2,3],[6.2,-2.7,7.05,3.7],[6.2,1,7.05,3.72]]
const walls=[[-5.62,2.5,.25,5],[-5.36,.1,.7,.23],[-4.87,-4.25,.25,8.5],
 [-2.32,-8.37,5.35,.26],[.21,-5.75,.28,5.5],[3.26,-2.87,5.82,.26],
 [9.72,-2.57,7.05,.26],[13.12,1,.26,7.42],[9.72,4.59,7.05,.26],
 [6.08,3.91,.24,2.18],[6.08,-.84,.24,4.32],[7.63,1,2.86,.16],[11.9,1,2.7,.16],
 [-2.8,-2.9,.16,5.8],[0,-2.9,.16,5.8],[-1.4,-1.8,.11,3.6],
 [-1.4,-5.8,3.25,.16],[-4.63,-5.8,.44,.16],
 [.88,0,1.76,.17],[4.72,0,2.72,.17]]
const desks=[[2,2.93,1.5,.73],[4.47,-2.23,2,.68],[-1.5,-7.93,2.88,.54],
 [12.41,-.77,.81,2.14],[10.8,2.85,2.46,.92],[-4.55,-2.15,.47,1.6]]
const front=[[-5.4,.74],[-2,1.94],[2,1.94],[5.57,1.12]]
function layout({room,entry,block}){
  for(const x of [0,-4,4])entry(x,5,2.08)
  rects.forEach(([x,z,w,d],i)=>room(names[0][i],x+w/2,z+d/2,w,d))
  for(const wall of walls)block(...wall)
  for(const [x,w] of front)block(x,4.86,w,.28)
  for(const x of [-4,0,4])for(const side of [-1,1])block(x+side*1.043,4.48,.072,.68,2.68)
  for(const d of desks)block(...d,.95)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const hosts=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.rim?.length===1&&h.rim[0].length===12)hosts.add(h)
  mount({cells:new Map([[0,{houses:hosts}]])},frame,site,layout,draw)
  for(const h of hosts)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=3
    attach(h.campusArt,frame)
  }
}
function attach(art,frame){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+site.shift[0],Z=b+site.shift[1]
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const plans=art.plans,pt=plans[0]
  for(let k=1;k<3;k++)plans.push({...pt,id:String(k),floorLabel:String(k),y:k*rise,doors:[],features:[],
    footprints:[...pt.footprints,{kind:'partition',points:[[-5.75,4.72],[6.2,4.72],[6.2,5],[-5.75,5]]}],
    rooms:pt.rooms.map((r,n)=>({...r,id:r.id+'-'+k,name:names[k][n]}))})
  for(const [k,p] of plans.entries())for(const d of [-1,1]){
    if(plans[k+d])p.features.push({id:site.id+'-'+k+'-'+d,kind:'stairs',name:'Scala',x:d>0?-2.1:-.7,z:0,to:[plans[k+d].id]})
  }
  let floor,offY
  const feet=()=>(G.player?.pos?.y??offY+floor)-offY-floor
  function deck(x,z,y){
    const n=rects.findIndex(([l,t,w,h])=>x>=l-.001&&x<=l+w+.001&&z>=t-.001&&z<=t+h+.001)
    if(n<0)return
    let height=rise*Math.min(2,Math.max(0,Math.round(y/rise)))
    if(n===1){
      const f=Math.min(1,-z/3.8),dh=(x< -1.4?f:2-f)*rise/2
      height=dh+rise*Math.min(1,Math.max(0,Math.round((y-dh)/rise)))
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
    return blocked(u,v)||(floor!=null&&((feet()>3&&z>=4.72&&z<=5&&x>=-5.75&&x<=6.2)||
      (feet()>8&&Math.abs(z)<.064&&Math.abs(x+2.1)<.7)))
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
    hit(.225,4.86,11.95,.28,3*rise,2*rise,'smooth')
    hit(-2.1,0,1.4,.12,2*rise+.9,.9,'smooth')
    for(let k=1;k<3;k++){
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
  let seed=5043
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const parts=[],p=new T.Object3D(),wood=0x633a27
  const clay=[0xb88767,0xad8264,0xb6825d,0xbe9572],stone=[0xbfb098,0xcebea6,0xc3b399,0xbba990]
  function pick(a){return a[Math.floor(rnd()*a.length)]}
  function box(x,y,z,w,h,d,col,roll=0){
    p.position.set(x,y,z);p.rotation.z=roll;p.scale.set(w,h,d);p.updateMatrix()
    parts.push([p.matrix.clone(),col])
  }
  const glass=new T.MeshBasicMaterial({color:0xa6d4e3,transparent:true,opacity:.115,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  function light(x,y,w,h,id){
    const pane=new T.Mesh(new T.BoxGeometry(w,h,.024),glass)
    pane.position.set(x,y+h/2,4.84);pane.name='marsili-'+id;pane.userData.glass=true;root.add(pane)
    for(const j of [-1,0,1])box(x+j*w/2,y+h/2,4.87,.06,h,.09,wood)
    box(x,y+h*.58,4.87,w,.069,.08,wood)
  }
  function arch(x,y,r,t,z,col){
    for(let i=0;i<23;i++){
      const a=(i+.5)*Math.PI/23
      box(x+(r+t/2)*Math.cos(a),y+(r+t/2)*Math.sin(a),z,t,(r+t/2)*.14,.23,col||pick(stone),a)
    }
  }
  for(const [x,z,w,d] of walls)box(x,6,z,w,13.55,d,z===4.59?0xaa805c:0xc5ab8e)
  for(const x of [-4,0,4]){
    for(let j=0;j<64;j++){
      const y=(j+.5)*.2
      const [r,b,top]=y<4.2?[1.04,0,2.79]:y<8.6?[.94,5.03,7.06]:[.31,10.22,11.21]
      const gap=y<b?0:Math.sqrt(Math.max(0,r*r-Math.max(0,y-top)**2))
      for(const sign of [-1,1]){
        let l=gap
        while(l<1.99){
          let w=.42+rnd()*.53
          if(l+w>1.8)w=2-l
          box(x+sign*(l+w/2),y,4.86,w,.201,.23,0x897861)
          box(x+sign*(l+w/2),y,5,w-.013,.187,.11,pick(y<4.4?stone:clay))
          l+=w
        }
      }
    }
    arch(x,2.79,1.04,.25,5.1)
    arch(x,7.06,.94,.21,5.11,0x9f6b49)
    light(x,5.03,1.875,2.91,x)
    light(x,10.22,.62,1.28,'high-'+x)
    if(x!==-4){
      box(x,6.02,5.08,.135,2.08,.29,0xd4c7b1)
      box(x,6.93,5.09,.32,.14,.38,0xd6cbb3)
      for(const sign of [-1,1]){
        arch(x+sign*.47,7,.409,.116,5.09,0xbda17c)
        for(const t of [-1,0,1])arch(x+sign*.47+t*.23,7.02+(t?0:.18),.13,.051,5.14,0xd4b293)
      }
    }
    for(const sign of [-1,1]){
      box(x+sign*1.158,1.4,5.07,.19,2.8,.21,pick(stone))
      box(x+sign*1.17,2.73,5.13,.42,.17,.39,pick(stone))
      for(let j=0;j<6;j++)box(x+sign*1.043,.224+.448*j,4.48,.072,.426,.68,wood)
    }
    box(x,6.21,5.84,.041,2.49,.04,wood)
    const colors=x<0?[0x244188,0x244188,0x244188]:x===0?[0x247042,0xf1ebdf,0xbb3631]:[0xa92e26,0xd9b041,0xa92e26]
    for(let j=0;j<3;j++)box(x+.14+j*.265,6.56-.056*j,5.84+.05*Math.sin(j*2),.272,1.26,.056,colors[j])
    box(x,5.06,5.46,.071,.09,.82,wood)
    if(x<0)for(let j=0;j<12;j++)box(x+.4+.28*Math.sin(j*Math.PI/6),6.49+.28*Math.cos(j*Math.PI/6),5.96,.05,.05,.03,0xefcb50)
  }
  for(const y of [4.39,4.59,8.7,12.52])box(.07,y,5.1,12.15,.13,.38,0xc6b391)
  for(let x=-5.85;x<6;x+=.43)box(x,12.59,5.24,.134,.22,1.48,wood)
  for(let k=0;k<3;k++){
    const base=k*rise
    rects.forEach(([x,z,w,d],i)=>{
      if(i===1)return
      box(x+w/2,base-.1,z+d/2,w,.2,d,0x947760)
      const nx=Math.ceil(w/.65),nz=Math.ceil(d/.65)
      for(let j=0;j<nx;j++)for(let t=0;t<nz;t++)
        box(x+w*(j+.5)/nx,base+.003,z+d*(t+.5)/nz,w/nx-.012,.015,d/nz-.012,pick(k||i?clay:stone))
      for(let j=0;j<nz;j+=2)box(x+w/2,base+4.01,z+d*(j+.5)/nz,w,.19,.15,wood)
    })
    desks.forEach(([x,z,w,d],n)=>{
      box(x,base+.45,z,w,.9,d,wood)
      box(x,base+.913,z,w+.05,.082,d+.05,0x945b39)
      if(n===0||n===4){
        box(x,base+.97,z,1.14,.025,.61,0xead9af)
        for(let j=0;j<5;j++)box(x-.44+.22*j,base+.99,z,.025,.013,.42,0x6d8694)
        for(let j=-1;j<=1;j++)box(x,base+.99,z+.17*j,.93,.013,.022,0x6d8694)
      }else for(let j=0;j<7;j++)box(x,base+.98+j*.078,z,Math.min(.45,w),.075,.34,j%2?0xccac78:0x5b4732)
    })
    if(k<2){
      box(-1.4,base+rise/2-.08,-4.8,2.8,.16,2,pick(stone))
      for(const sign of [-1,1])for(let j=0;j<14;j++)
        box(-1.4+sign*.7,base+rise/2+sign*(13.5-j)*rise/28-.075,-3.8*(j+.5)/14,1.34,.15,.275,pick(stone))
    }
  }
  box(-2.1,8.95,0,1.4,.9,.12,wood)
  for(const [x,z,w,d] of rects){
    box(x+w/2,12.85,z+d/2,w,.22,d,0x784535)
    for(let t=x+.09;t<x+w;t+=.19)box(t,13,z+d/2,.174,.147,d,pick(clay))
  }
  box(0,12.84,5.41,12.55,.18,.96,wood)
  for(let j=0;j<67;j++)box(-6.08+.187*j,13,5.42,.176,.164,.99,pick(clay))
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,col],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(col))})
  root.add(mesh)
}
