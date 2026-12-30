// Porta San Jacopo. OSM w1203067620. Monastery tour San Jacopo photograph 7.
// Twin arches and blind masonry parapet. Passage section and levels inferred.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const c=.146,s=Math.sqrt(1-c*c)
const site={id:'w1203067620',name:'Porta San Jacopo',height:8.23,
 origin:[43.4678131,11.04293975,c,s],shift:[222.8,-296.94],
 anchors:[[222.69,-291.62],[220.96,-302.02],[223.13,-302.02],[224.43,-292.05]],
 source:'https://www.monasterosangirolamo.it/inc/visite/4/content/n._7_large.html'}
const bays=[[-2.06,4.83,'Arco di San Jacopo'],[2.94,3.48,'Arco del monastero']]
const piers=[[-4.8,.65],[.7775,.845],[5.02,.68]]
const half=1.02,deck=5.68
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5990)return
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+site.shift[0],Z=b+site.shift[1]
  const at=(x,z)=>[X+c*x-s*z,Z+s*x+c*z]
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.rim?.length===1&&h.rim[0].length===4)houses.add(h)
  let street
  mount({cells:new Map([[0,{houses}]])},frame,site,({room,block,entry})=>{
    for(const [x,w,name] of bays){
      room(name,x,0,w,2*half)
      entry(x,half,w)
      entry(x,-half,w,true)
    }
    for(const [x,w] of piers)block(x,0,w,2*half)
  },(T,root)=>draw(T,root,street))
  for(const h of houses){
    const art=h.campusArt
    if(art?.id!==site.id||art.plans.length>1)continue
    h.levels=2
    const base=art.interior,plan=art.mapAt,blocked=art.blockedAt
    let floor,oy
    const upper=()=>G.player?.pos?.y>oy+floor+deck-1
    art.plans.push({...art.plans[0],id:'1',floorLabel:'1',y:deck,features:[],footprints:[],doors:[],
      rooms:[{id:site.id+'-passage',name:'Cavalcavia delle monache',kind:'hall',x:-5.12,z:-.8,w:10.22,d:1.6}]})
    art.walkAt=(u,v)=>{
      if(!street)return
      const [x,z]=local(u,v)
      if(upper()&&Math.abs(x)<=5.12&&Math.abs(z)<.81)return floor+deck
      if(bays.some(([a,w])=>Math.abs(x-a)<=w/2)&&Math.abs(z)<=half)return street(x,z)
    }
    art.blockedAt=(u,v)=>{
      if(!upper())return blocked(u,v)
      const [x,z]=local(u,v)
      return Math.abs(x)<5.25&&Math.abs(z)>=.8&&Math.abs(z)<=1.08
    }
    art.mapAt=(u,v,y)=>{
      if(!street)return
      const [x,z]=local(u,v)
      if(y>deck-1&&Math.abs(x)<=5.12&&Math.abs(z)<.81)
        return {name:site.name,id:'1',room:'Cavalcavia delle monache',x,z,plans:art.plans,obstacles:[],planAngle:Math.atan2(s,c),outline:true}
      return plan(u,v,y-(art.walkAt(u,v)??floor)+floor)
    }
    art.interior=(host,kit)=>{
      base(host,{...kit,store:null})
      const {ground,offset,store,solid}=kit
      street=(x,z)=>ground(...at(x,z))+.05
      floor=street(bays[0][0],half);oy=offset?.y??0
      for(const door of host.doors)door.y=ground(door.x,door.z)+.05
      if(!offset||!store)return
      function hit(x,z,w,d,y,t,kind,more){
        const [u,v]=at(x,z)
        store.add(solid(offset.x+u,offset.z+v,w/2,d/2,-Math.atan2(s,c),oy+y-t,oy+y,kind,{noGrip:true,...more}))
      }
      for(const [x,w] of piers)hit(x,0,w,half*2,floor+deck,deck+2,'smooth')
      hit(0,0,10.34,2*half,floor+deck,.32,'roof')
      for(const d of [-1,1])hit(0,d*.91,10.34,.22,floor+8.1,2.42,'smooth')
      for(const [a,w] of bays)for(let j=0;j<8;j++)for(let k=0;k<6;k++){
        const x=a+w*(j-3.5)/8,z=half*(k-2.5)/3
        hit(x,z,w/8,half/3,street(x,z)+.06,.32,'smooth',{stair:true,
          sampleTop:(u,v)=>oy+street(...local(u-offset.x,v-offset.z))})
      }
    }
  }
}
function draw(T,root,street){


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
  const brick=[0xb28363,0xb98c66,0xc39270,0xc09775,0xae7955],paving=[0x897565,0x9f8872,0x877868,0x94816e]
  const floor=street?.(bays[0][0],half)??0
  for(const [x,w] of piers){
    for(let j=0;j<32;j++)box(x,-1.875+j*.24,0,w,.242,2.04,pick(brick))
    for(const y of [.23,2.82])box(x,y,0,w+.08,.19,2.17,stone)
  }
  for(const [x,w] of bays){
    const r=w/2,h=2.9
    for(let i=0;i<39;i++){
      const a=Math.PI*(i+.5)/39,u=x+r*Math.cos(a),v=h+r*Math.sin(a)
      box(x+(r+.12)*Math.cos(a),h+(r+.12)*Math.sin(a),0,.25,(r+.14)*.082,2.16,pick(brick),a)
      const left=Math.cos(i*Math.PI/39),right=Math.cos((i+1)*Math.PI/39)
      box(x+r*(left+right)/2,(v+5.65)/2,0,r*(left-right)+.008,5.65-v,2,pick(brick))
    }
    for(let j=0;j<12;j++)for(let k=0;k<7;k++){
      const u=x+w*(j-5.5)/12,z=2*half*(k-3)/7
      box(u,(street?.(u,z)??0)-floor-.083,z,w/12-.007,.15,2*half/7-.006,pick(paving))
    }
  }
  box(.1,deck-.12,0,10.53,.22,2.1,stone)
  for(const d of [-1,1]){
    for(let j=0;j<14;j++)for(let i=0;i<19;i++){
      box(-4.87+i*.55,deck+.086+j*.168,d*.92,.549,.167,.23,pick(brick))
    }
    box(.1,5.71,d*1.04,10.56,.15,.21,cream)
    box(.1,8.14,d*.55,10.84,.15,1.3,wood,0,0,d*.17)
    for(let j=0;j<47;j++)box(-5.19+j*.23,8.24,d*.55,.225,.15,1.31,pick(tile),0,0,d*.17)
  }
  for(let j=0;j<33;j++)box(-5+j*.316,deck,0,.309,.027,1.64,pick(tile))
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
