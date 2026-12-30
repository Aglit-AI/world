// Quercecchio. Wikimedia Commons, Museo_ornitologico.JPG and 761GimignanoMuseoOrnitologico.JPG. Inferred annex and displays.
import {mount} from '../tuscanVisit.js'
const c=-.083,s=-Math.sqrt(1-c*c)
const site={id:'w182544399',name:'Museo Ornitologico',origin:[43.4678131,11.04293975,c,s],
 shift:[-132.2,85],height:11.02,anchors:[[-147,90.64],[-149.16,75.47],[-133.13,73.74],[-131.83,89.34]],
 source:'https://www.visittuscany.com/it/attrazioni/museo-ornitologico-san-gimignano/'}
const areas=[[-4.25,-3,8.5,3],[-4.25,-10,8.5,7],[-4.25,-15.3,8.5,5.3],[4.25,-6,6.65,6],[4.25,-11,6.65,5],[4.25,-15.3,6.65,4.3]]
const names=["Oratorio di San Francesco","Collezione Paolucci","Presbiterio","Biglietteria","Laboratorio","Deposito"]
const walls=[[-2.65,-.16,3.2,.32],[6,-.16,9.9,.32],[-4.1,-7.65,.3,15.3],[10.74,-7.65,.32,15.3],[3.32,-15.12,15.15,.36],
 [4.25,-.86,.26,1.72],[4.25,-6.07,.26,4.4],[4.25,-12.7,.26,5.2]]
for(const z of [-6,-11])for(const x of [5.32,9.84])walls.push([x,z,2.14,.2])
const fittings=[[0,-13.5,3.2,.9,1.05],[9.5,-3,.9,4,1.03],[9.4,-8.4,1,3,1],[9.48,-13,1.1,3,2.3]]
for(const x of [-2.71,2.71])for(const z of [-5.4,-8.1,-10.8])fittings.push([x,z,1.08,2.21,2.33])
const pots=[[-2.33,.42],[2.48,.86]]
function layout({room,entry,block}){
  entry(0,0,2.1)
  areas.forEach(([x,z,w,d],i)=>room(names[i],x+w/2,z+d/2,w,d))
  for(const w of [...walls,...fittings])block(...w)
  for(const [x,z] of pots)block(x,z,.53,.53,.485)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.rim?.length===1&&h.rim[0].length===4)houses.add(h)
  let grade
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,(T,root)=>draw(T,root,grade))
  for(const h of houses){
    const art=h.campusArt
    if(art?.id!==site.id||art.aprons)continue
    art.aprons=true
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
      floor=ground(...at(0,0))+.48
      interior(host,{...kit,ground:()=>floor-.05})
      grade=(x,z)=>{
        if(z>=-.001&&z<=2.801&&Math.abs(x)<2.07)
          return (ground(...at(x,2.8))+.04-floor)*z/2.8
      }
      if(!offset||!store)return
      for(let j=0;j<14;j++)for(let k=-3;k<=3;k++){
        const x=k*.59,z=.1+j*.2
        const [u,v]=at(x,z),y=offset.y+floor+grade(x,z)
        store.add(solid(offset.x+u,offset.z+v,.295,.1,-Math.atan2(s,c),
          y-.27,y+.084,'smooth',{stair:true,noGrip:true,sampleTop:(m,n)=>{
            const h=grade(...local(m-offset.x,n-offset.z))
            return h==null?y:offset.y+floor+h
          }}))
      }
    }
  }
}
function draw(T,root,grade){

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

  const plaster=0xd9cfb9
  for(const [x,z,w,d] of walls)box(x,3.47,z,w,7.92,d,x>4?stone:plaster)
  box(0,5.43,-.16,2.14,4,.32,plaster)
  for(let j=0;j<14;j++)for(let k=-3;k<=3;k++)box(k*.59,(grade?.(k*.59,.1+j*.2)??0)-.135,.1+j*.2,.584,.27,.198,stone)
  for(let j=0;j<26;j++)for(let i=0;i<31;i++)box(-3.96+j*.581,-.093,-.24-i*.492,.573,.18,.482,pick(tile))
  for(const t of [-1,1]){
    box(t*1.27,1.84,.06,.43,3.68,.42,stone)
    box(t*1.14,1.71,-.76,.12,3.42,1.41,wood)
    box(t*2.17,8.03,-7.64,4.74,.21,16,0x965538,-t*.302)
    for(let i=0;i<43;i++)box(t*2.17,8.18,.27-i*.37,4.78,.13,.165,pick(tile),-t*.302)
    for(let i=0;i<9;i++)box(t*2.12,7.82,-.55-i*1.75,4.49,.27,.23,wood,-t*.302)
  }
  for(const end of [-.16,-15.12])for(let j=0;j<24;j++)box(0,7.42+j*.054,end,8.47-j*.35,.06,.33,plaster)
  box(7.53,7.46,-7.67,6.9,.28,15.69,0x90492d)
  for(const x of [4.54,5.56,6.58])box(x,8.48,-1,.37,2.32,.59,stone)
  for(const x of [5.05,6.07])arch(x,9.26,-1,.35,.17)
  box(5.56,9.82,-1,2.71,.29,.76,cream)
  box(0,3.59,.16,3.22,.22,.49,stone)
  arch(0,3.71,.18,1.15,.39)
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16
    box(.47*Math.cos(a),5.94+.47*Math.sin(a),.06,.13,.1,.13,stone,a)
    box(.22*Math.cos(a),5.94+.22*Math.sin(a),.044,.45,.079,.047,0x36414b,a)
  }
  box(-2.76,3.02,.12,.59,2.82,.04,0x99212b)
  for(let i=0;i<10;i++)box(-2.76,2.14+i*.19,.16,.14,.044,.02,0xffcf72,i*.44)
  for(const [x,z] of pots){
    box(x,.18,z,.53,.61,.53,0x9a5031)
    box(x,.88,z,.083,1.32,.081,wood)
    for(let i=0;i<82;i++){
      const a=i*2.4,r=rnd()*.48
      box(x+Math.cos(a)*r,1+rnd()*1.21-r*.31,z+Math.sin(a)*r,.19,.11,.16,pick([0x465d31,0x68773c,0x809044]),a)
    }
  }
  const glass=new T.MeshBasicMaterial({color:0x9ccacf,transparent:true,opacity:.125,depthWrite:false,side:T.DoubleSide})
  for(const [x,z,w,d,h] of fittings){
    if(h!==2.33){box(x,h/2,z,w,h,d,wood);box(x,h,z,w+.12,.14,d+.08,cream);continue}
    box(x,.31,z,w,.62,d,wood)
    for(const t of [-1,1])for(const u of [-1,1])box(x+t*.51,1.46,z+u*1.06,.048,1.72,.049,wood)
    const m=new T.Mesh(new T.BoxGeometry(w,1.7,d),glass)
    m.position.set(x,1.47,z);m.name='Paolucci '+x+' '+z;m.userData.glass=true;root.add(m)
    for(const y of [.62,1.47,2.31])box(x,y,z,w,.073,d,wood)
    for(let i=0;i<8;i++){
      const y=.86+Math.floor(i/4)*.86,Z=z-.77+(i%4)*.51,t=-Math.sign(x)
      const plumage=pick([0x2c3335,0x946348,0x526f75,0xb09d76])
      box(x,y-.12,Z,.032,.27,.034,wood)
      box(x,y,Z,.33,.21,.18,plumage,.23*t)
      box(x+t*.152,y+.141,Z,.143,.155,.142,plumage)
      box(x+t*.258,y+.13,Z,.092,.044,.05,0xe5a137)
      box(x-t*.225,y-.074,Z,.24,.052,.134,0x363125,.32*t)
      for(const u of [-1,1])box(x-.04*t,y,Z+u*.085,.26,.121,.046,0x55403b,.19*t)
    }
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
