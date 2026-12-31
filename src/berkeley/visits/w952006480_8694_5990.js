// Fonti medievali, OSM w952006480. Museo diffuso senese, Le fonti medievali.
// Commons Le fonti di San Gimignano, Fonti medievali e Porta delle fonti (2008).
// Four pointed wash arches, four brick arches and two early stone bays.
// Water levels, maintenance ledges and approach heights are inferred.
import {mount} from '../tuscanVisit.js'
const s=-.19,c=-Math.sqrt(1-s*s)
const site={id:'w952006480',name:'Fonti medievali',height:5.36,
 origin:[43.4678131,11.04293975,c,s],shift:[261.26,-131.69],
 anchors:[[278.6,-123.02],[260.83,-128.22],[242.63,-129.52],[242.63,-132.56],[261.26,-131.69],[279.03,-125.62]],
 source:'https://eco.museisenesi.org/archivio/1428/le-fonti-medievali/'}
const bays=Array.from({length:10},(_,i)=>{
  const w=i<4?4.68:3.11,x=(i-3.5)*w,z=-Math.abs(x)*.139,b=i<4?.138:-.138,a=Math.sqrt(1-b*b)
  const name=i<4?'Lavatoio '+(i+1):i<8?'Vasca in laterizio '+(i-3):'Fonte in pietra '+(i-7)
  return {i,x,z,w,a,b,name,point:(u,v)=>[x+a*u-b*v,z+b*u+a*v],
    local:(m,n)=>[a*(m-x)+b*(n-z),a*(n-z)-b*(m-x)]}
})
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5990)return
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+site.shift[0],Z=b+site.shift[1]
  const at=(x,z)=>[X+c*x-s*z,Z+s*x+c*z]
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.rim?.length===1&&h.rim[0].length===6)houses.add(h)
  let grade
  mount({cells:new Map([[0,{houses}]])},frame,site,({room,entry,block})=>{
    for(const {x,z,w,point,name} of bays){
      room(name,...point(0,-1.47),w,2.94)
      entry(x,z,w-.64)
      for(const d of [-1,1])block(...point(d*w/2,0),.52,.67)
      block(...point(0,-2.17),w-.15,1.47,1.14)
    }
  },(T,root)=>draw(T,root,grade))
  for(const h of houses){
    const art=h.campusArt
    if(art?.id!==site.id||art.fountains)continue
    art.fountains=true
    const base=art.interior,plans=art.plans
    function locate(u,v){
      const [x,z]=local(u,v)
      for(const bay of bays){
        const [p,q]=bay.local(x,z)
        if(Math.abs(p)<=bay.w/2&&q>=-3&&q<=1.95)return {bay,p,q,x,z}
      }
    }
    art.walkAt=(u,v)=>{
      const r=locate(u,v)
      if(r&&grade)return grade(r.bay,r.p,r.q)
    }
    art.blockedAt=(u,v)=>{
      const r=locate(u,v)
      return !!r&&(r.q< -1.39||r.q<.31&&Math.abs(r.p)>r.bay.w/2-.28)
    }
    art.mapAt=(u,v)=>{
      const r=locate(u,v)
      if(!r||r.q>.22)return
      return {name:site.name,plans,room:r.bay.name,id:'PT',x:r.x,z:r.z,planAngle:Math.atan2(s,c),outline:true,obstacles:[]}
    }
    art.interior=(host,kit)=>{
      base(host,{...kit,store:null})
      const {ground,offset,store,solid}=kit
      const level=bays.map(b=>Math.max(...[-.43,0,.43].flatMap(t=>[0,-1.32,-2.68].map(v=>ground(...at(...b.point(t*b.w,v))))))+.11)
      const origin=ground(...at(...bays[0].point(0,0)))+.05
      grade=(bay,p,q)=>{
        const t=Math.min(1,Math.max(0,q/1.95))
        return level[bay.i]*(1-t)+t*(ground(...at(...bay.point(p,1.95)))+.04)
      }
      grade.base=origin
      for(const bay of bays){
        const {i,w,point}=bay
        Object.assign(host.doors[i],{normal:-Math.atan2(s,c)-Math.asin(bay.b),y:level[i]})
        plans[0].doors[i][3]=-Math.asin(bay.b)
        if(!offset||!store)continue
        function hit(p,q,width,depth,y,thickness,kind,extra){
          const [u,v]=at(...point(p,q))
          store.add(solid(offset.x+u,offset.z+v,width/2,depth/2,-Math.atan2(s,c)-Math.asin(bay.b),
            offset.y+y-thickness,offset.y+y,kind,{noGrip:true,...extra}))
        }
        for(const d of [-1,1])hit(d*w/2,-1.28,.49,3.18,level[i]+4.79,6.6,'smooth')
        hit(0,-2.18,w,1.54,level[i]+.73,2.4,'smooth')
        const cap=(i<4?5.19:4.62)+.125
        hit(0,-2.84,w,.33,level[i]+cap,cap+1.58,'smooth')
        hit(0,-.7,w,1.4,level[i],.7,'roof')
        for(let k=0;k<5;k++)for(let j=0;j<8;j++){
          const p=(k-2)*w/5,q=(j+.5)*1.95/8
          hit(p,q,w/5,1.95/8,grade(bay,p,q)+.09,.43,'smooth',{stair:true,
            sampleTop:(u,v)=>offset.y+grade(bay,...bay.local(...local(u-offset.x,v-offset.z)))})
        }
      }
    }
  }
}
function draw(T,root,grade){
  const floor=grade?.base??0
  const stone=[0x8a8272,0xa08f7b,0xb5a892,0xb3a28b,0x928375],brick=[0xa66c51,0xa56141,0x90583e,0xbd795b],moss=[0x445523,0x6a793a,0x515729]
  let seed=68480
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const parts=[],p=new T.Object3D()
  const water=new T.MeshStandardMaterial({color:0x365b54,roughness:.18,transparent:true,opacity:.79,side:T.DoubleSide})
  for(const bay of bays){
    const {w,i,x,z,b}=bay,h=(grade?.(bay,0,0)??0)-floor
    const g=new T.Group();g.position.set(x,h,z);g.rotation.y=-Math.asin(b);root.add(g)
    function box(x,y,z,w,h,d,tint,roll=0,pitch=0){
      p.position.set(x,y,z);p.rotation.set(pitch,0,roll);p.scale.set(w,h,d);p.updateMatrix()
      g.updateMatrix();parts.push([g.matrix.clone().multiply(p.matrix),tint])
    }
    const pointed=i<4,spring=pointed?1.86:1.62,r=w/2-.26,rise=pointed?2.18:r,top=pointed?5.19:4.62
    const colour=i>=4&&i<8?brick:stone
    box(0,top/2-1,-2.86,w+.12,top+2,.34,pick(stone))
    box(0,top-.18,-1.38,w+.2,.37,3.44,pick(stone))
    box(0,top+.06,-1.38,w+.2,.13,3.57,0xc6bca9)
    for(let k=0;k<12;k++){
      const u=(k-5.5)*w/12
      box(u,-.98,-.65,w/12-.007,1.948,1.37,pick(stone))
      box(u,.304,-1.55,w/12-.008,.635,.24,pick(stone))
      box(u,.645,-1.55,w/12,.104,.36,0xb5ac95)
      for(let j=0;j<8;j++){
        const v=(j+.5)*1.95/8
        box(u,(grade?.(bay,u,v)??0)-floor-h-.16,v,w/12-.003,.313,.248,pick(stone))
      }
    }
    box(0,-.91,-2.14,w,2.18,1.15,0x1b3932)
    const surface=new T.Mesh(new T.PlaneGeometry(w-.24,1.11),water)
    surface.rotation.x=-Math.PI/2;surface.position.set(0,.505,-2.18);g.add(surface)
    for(const d of [-1,1]){
      for(let j=0;j<16;j++)box(d*w/2,spring-(j+.5)*.219,-.04,.52,.219,.69,j<6?0x61594c:pick(colour))
      box(d*w/2,spring,.01,.66,.14,.81,0x6e6451)
      box(d*w/2,spring/2,-1.55,.29,spring,.28,stone[1])
      for(let j=0;j<13;j++){
        const angle=t=>pointed?Math.sqrt(Math.max(0,1-t*t*.61-t*.39)):Math.sqrt(Math.max(0,1-t*t))
        const u=j/13,v=(j+1)/13,dx=d*r*(v-u),dy=rise*(angle(v)-angle(u))
        const y=spring+rise*(angle(u)+angle(v))/2,X=d*r*(u+v)/2
        box(X,y,-1.24,Math.hypot(dx,dy)+.013,.22,2.86,pick(colour),Math.atan2(dy,dx))
        box(X,(y+top)/2+.04,-.085,r/13+.006,top-y,.47,pick(colour))
      }
    }
    // Paired arches above the wet partitions, small brick shafts and leaf capitals.
    for(const d of [-1,1]){
      const u=d*(w/2-.06)
      for(let n=0;n<9;n++)box(u,.59+n*.145,-2.12,.16,.142,.16,pick(brick))
      box(u,1.83,-2.12,.27,.17,.28,stone[4])
      for(const t of [-1,1]){
        box(u+t*.085,1.81,-2.12,.06,.24,.21,stone[2],t*-.4)
        for(let n=0;n<11;n++){
          const a=(n+.5)*Math.PI/11
          box(u,1.88+.32*Math.sin(a),-2.12+t*.31+.31*Math.cos(a),.18,.105,.115,pick(stone),0,-a)
        }
      }
    }
    for(let n=0;n<47;n++){
      const x=(rnd()-.5)*w,z=rnd(),leaf=pick(moss)
      box(x,top+.17+rnd()*.2,-2.2+rnd(),.32,.34,.34,leaf,rnd())
      if(n%2)box(x,.09+z*.19,-1.41,.16,.16,.1,leaf,rnd())
    }
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
