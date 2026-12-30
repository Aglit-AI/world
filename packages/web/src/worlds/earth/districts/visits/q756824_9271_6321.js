// Hephaisteion, Ancient Agora, Athens. Continuous game route through the two porches.
// © OpenStreetMap contributors https://www.openstreetmap.org/way/27917370
// https://files.eccomasproceedia.org/papers/compdyn-2015/1233.pdf
// https://en.wikipedia.org/wiki/Temple_of_Hephaestus
// East front, Viacheslav Lopatin:
// https://loveincstatic.blob.core.windows.net/loveexploring/IMAGES/Athens%20full%20guide/Temple%20of%20Hephaestus%20Viacheslav%20Lopatin.jpg
// Dinsmoor, Observations on the Hephaisteion, sanctuary and porch dimensions
// https://www.ascsa.edu.gr/uploads/media/oa_ebooks/oa_hesperia_supplements/HS5.pdf#page=60
// Individual joint locations, surviving roof fabric and cella cuts are estimates.
import {handmade} from '../handmade.js'
const angle=-.186, c=Math.cos(angle),s=Math.sin(angle)
export function apply(data,frame,key,i,j){
  if(i!==9271||j!==6321)return
  const [X,Z]=frame.position(37.975604,23.7214117)
  const local=(x,z)=>[c*(x-X)-s*(z-Z),s*(x-X)+c*(z-Z)]
  const parts=new Set()
  let host
  for(const cell of data.cells.values())for(const h of cell.houses){
    const ring=h.rim?.[0]
    if(!ring||ring.length<3||!ring.every(([u,v])=>{
      const [x,z]=local(u,v)
      return Math.abs(x)<16.78&&Math.abs(z)<7.95
    }))continue
    if(h.campusArt||h.authored||h.protected||h.model||h.residence||h.profile||h.measured)return
    parts.add(h)
    if(!h.lift&&[[-14.42,-10.11],[17.11,-4.46],[14.29,10.14],[-17.25,4.49]].every(
      ([a,b])=>ring.some(([u,v])=>Math.hypot(u-X-a,v-Z-b)<.32)))host=h
  }
  if(!host)return
  // Replace only the mapped podium, drums, cella and cap within its ring.
  for(const cell of data.cells.values())for(let k=cell.houses.length-1;k>=0;k--){
    const h=cell.houses[k]
    if(h!==host&&parts.has(h))cell.houses.splice(k,1)
  }
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const hits=[],stairs=[],doors=[],name='Temple of Hephaestus'
  const wall=(x,z,w,d)=>hits.push({x,z,w,d})
  for(const a of [-1,1]){
    for(let k=-6;k<=6;k++)wall(k*2.512,a*6.245,.94,.94)
    for(let k=-1.5;k<=1.5;k++)wall(a*15.072,k*2.498,.94,.94)
    wall(10.05,1.249*a,.94,.94)
    wall(-12.4,1.249*a,.94,.94)
    wall(-1.1395,3.425*a,22.379,.62)
    // Folded ironwork projects into the porches beyond the jambs.
    wall(5.64,1.13*a,1.09,.046)
    wall(-9.12,1.13*a,1.09,.046)
    wall(4.711,2.1175*a,.808,1.995)
    wall(-8.2185,2.1175*a,.761,1.995)
  }
  for(const a of [1,-1]){
    const [x,z]=world(15.8*a,0)
    doors.push({x,z,normal:angle+a*Math.PI/2,width:1.54,length:1.54,primary:a===1,thresholdDepth:.16})
  }
  const rooms=[['Cella',-7.838,4.307],['Pronaos',5.115,15.81],['Opisthodomos',-15.81,-8.599]]
    .map(([name,x,end],i)=>({name,id:'q756824-r'+i,x,z:-3.115,w:end-x,d:6.23,kind:'hall'}))
  rooms.push({id:'q756824-p',name:'Peristyle',x:-15.81,z:-6.855,w:31.62,d:13.71,kind:'hall'})
  const plans=[{id:'G',building:'q756824',revision:3,floorLabel:'G',y:0,rooms,
    source:'https://www.ascsa.edu.gr/uploads/media/oa_ebooks/oa_hesperia_supplements/HS5.pdf#page=60',
    estimated:true,trainingEligible:false,doors:[15.8,-15.8,4.711,-8.2185].map(x=>[x,0,Math.abs(x)>10?1.54:2.24,Math.PI/2]),
    windows:[],furniture:[],features:[15.8,-15.8].map((x,i)=>({id:'q756824-'+i,kind:'exit',name,x,z:0,publicEntry:true,outdoors:true,to:[]})),
    footprints:hits.map(({x,z,w,d})=>({kind:'partition',points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]}))}]
  const obstacles=hits.map(({x,z,w,d})=>[x,0,z,w,5.7,d])
  const within=(r,x,z)=>Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2
  let grade,floor,terrain
  const art={id:'q756824',wall(){},splitContact:()=>true,entryId:'q756824-0',door:doors[0],plans,approach:13,
    interior(h,{ground,offset,store,solid}){
      terrain=ground
      grade=Math.max(...h.rim[0].map(([x,z])=>ground(x,z)),ground(X,Z))
      floor=grade+1.015
      stairs.length=0
      for(const d of doors)h.doors.push({...d,y:floor})
      // Each side descends from the common stylobate to the local hillside.
      for(const sign of [-1,1])for(const end of [true,false]){
        const edge=end?15.81:6.855,length=end?13.71:31.62
        const count=end?5:11
        for(let j=0;j<count;j++){
          const u=length*((j+.5)/count-.5)
          const at=r=>end?[sign*r,u]:[u,sign*r]
          const delta=Math.max(.45,floor-ground(...world(...at(edge+1))))
          const n=Math.max(3,Math.ceil(delta/.16))
          for(let k=0;k<n;k++){
            const [x,z]=at(edge+.235*(k+.5))
            stairs.push({x,z,w:end?.237:length/count+.002,d:end?length/count+.002:.237,y:-(k+1)*delta/n})
          }
        }
      }
      if(!store||!offset)return
      function contact({x,z,w,d},lo,hi,kind,stair=false){
        const [u,v]=world(x,z)
        store.add(solid(offset.x+u,offset.z+v,w/2,d/2,angle,offset.y+floor+lo,offset.y+floor+hi,kind,{noGrip:true,stair}))
      }
      for(const r of hits)contact(r,-.4,5.7,'smooth')
      contact({x:0,z:0,w:31.62,d:13.71},-6,0,'roof')
      for(const r of stairs)contact(r,-8,r.y,'roof',true)
    },
    roof(h,cap){
      if(Array.isArray(h.faces))h.faces.length=0
      return {clipped:true,height:()=>cap}
    },
    blockedAt(u,v){
      const [x,z]=local(u,v)
      return hits.some(r=>within(r,x,z))
    },
    walkAt(u,v){
      if(floor==null)return
      const [x,z]=local(u,v)
      if(Math.abs(x)<=15.81&&Math.abs(z)<=6.855)return floor
      if(Math.abs(x)>24||Math.abs(z)>15)return
      const step=stairs.find(r=>within(r,x,z))
      if(step)return floor+step.y
    },
    mapAt(u,v,y){
      if(floor==null)return
      const [x,z]=local(u,v),feet=y+terrain(doors[0].x,doors[0].z)-floor
      if(feet<-.8||feet>4)return
      const room=rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(room)return {name,plans,obstacles,id:'G',room:room.name,x,z,planAngle:-angle,outline:true}
    },
    drawElevation(h,{i,parent,T}){
      if(i!==0)return true
      const root=new T.Group()
      root.name='q756824'
      root.position.set(X,(grade??h.base)+.08,Z)
      root.rotation.y=angle
      marble(T,root,stairs)
      parent.add(root)
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        for(const m of root.children){m.geometry.dispose();m.dispose()}
        const mat=root.children[0].material
        mat.map.dispose();mat.dispose()
      })
      return true
    }}
  Object.assign(host,handmade,{campusArt:art,name:'Temple of Hephaestus',height:10.35,
    levels:1,unknown:false,shape:'flat',pitched:false,fittings:null,colour:'#dfc69e',tile:'#b59678'})
}

function marble(T,root,stairs){
  let seed=756824
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const {sin,cos,PI,abs}=Math
  const grains=new Uint8Array(256*256*4)
  const fields=[8,16,32,64,128,256].map(n=>[n,Float32Array.from({length:n*n},random)])
  for(let j=0;j<256;j++)for(let i=0;i<256;i++){
    let value=0
    for(const [n,f] of fields){
      const x=i*n/256,y=j*n/256,u=x%1,v=y%1
      const row=k=>(1-u)*f[(k%n)*n+Math.floor(x)]+u*f[(k%n)*n+(Math.floor(x)+1)%n]
      value+=(1-v)*row(Math.floor(y))+v*row(Math.floor(y)+1)
    }
    const g=Math.min(255,Math.max(95,236+30*(value-3)-(random()<.034?55:0)))
    grains.set([g,g,g,255],4*(j*256+i))
  }
  const map=new T.DataTexture(grains,256,256)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
  const mat=new T.MeshStandardMaterial({map,roughness:.94,side:T.DoubleSide})
  const batches=new Map(),o=new T.Object3D(),cube=new T.BoxGeometry()
  const ivory='#efd6ad',honey='#dcb789',smoke='#98816d',shade='#695744'
  function place(g,x,y,z,w,h,d,color,rx=0,rz=0,ry=0){
    o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(w,h,d);o.updateMatrix()
    if(!batches.has(g))batches.set(g,[])
    batches.get(g).push([o.matrix.clone(),new T.Color(color).multiplyScalar(.8+.26*random())])
  }
  const box=(...args)=>place(cube,...args)
  const ring=new T.CylinderGeometry(1,1,1,48)
  // Each flute curves inward between adjacent arrises. Seam the seven drums.
  const flute=new T.CylinderGeometry(1,1,1,100,2,true)
  const pos=flute.attributes.position
  for(let i=0;i<pos.count;i++){
    const r=1-.05*sin(PI*(i%101%5)/5)
    pos.setXYZ(i,pos.getX(i)*r,pos.getY(i),pos.getZ(i)*r)
  }
  flute.computeVertexNormals()
  const echinus=new T.LatheGeometry([[.36,0],[.41,.016],[.48,.065],[.54,.174],[.55,.21]].map(p=>new T.Vector2(...p)),40)
  function column(x,z,inner=false){
    const tone=inner?smoke:ivory
    let y=.94
    for(let k=0;k<7;k++){
      const h=[.79,.83,.76,.72,.71,.74,.65][k],r=.476-.016*k+.018*sin(k*PI/6)
      place(flute,x,y+h/2,z,r,h-.004,r,tone)
      place(ring,x,y,z,r*.977,.012,r*.977,smoke)
      y+=h
    }
    for(let k=0;k<4;k++)place(ring,x,6.145+.03*k,z,.38+.009*k,.031,.38+.009*k,tone)
    place(echinus,x,6.23,z,1,1,1,tone)
    box(x,6.54,z,1.16,.205,1.16,tone)
  }
  box(0,-2.16,0,31.6,5.58,13.7,smoke)
  // Jointed marble paving across both porches and the outer aisle.
  for(let j=0;j<12;j++)for(let i=0;i<26;i++){
    const x=(i-12.5)*1.2,z=(j-5.5)*1.1
    if(x> -8&&x<4.65&&Math.abs(z)<3.15)continue
    box(x,.941,z,1.19,.016,1.087,random()<.18?'#baa082':'#d9be96')
  }
  for(const r of stairs){
    const top=.935+r.y
    box(r.x,(top-5)/2,r.z,r.w-.004,top+5,r.d-.004,r.y<-.61?honey:ivory)
  }
  {
    const l=31.62,w=13.71,y=.785
    box(0,y,0,l-.28,.3,w-.28,smoke)
    for(const a of [-1,1]){
      for(let i=0;i<23;i++)box((i-11)*l/23,y,a*(w/2-.13),l/23-.008,.296,.26,honey)
      for(let i=0;i<10;i++)box(a*(l/2-.13),y,(i-4.5)*(w-.52)/10,.26,.296,(w-.52)/10-.008,honey)
    }
  }
  for(let a of [-1,1]){
    for(let k=-6;k<=6;k++)column(k*2.512,a*6.245)
    for(let k=-1.5;k<=1.5;k++)column(a*15.072,k*2.498)
    for(let b of [-1,1])column(a>0?10.05:-12.4,1.249*b,true)
    // Recessed wall courses and broken-out lateral thresholds.
    for(let j=0;j<13;j++){
      for(let i=0;i<18;i++){
        const x=-12.329+(i+.5)*22.379/18
        if(j<7&&abs(x+1.14)<.96)continue
        box(x,1.16+.44*j,a*3.425,1.237,.433,.62,j%4?smoke:'#ac9173')
      }
      for(let side of [-1,1]){
        box(a>0?4.711:-8.2185,1.16+.44*j,side*2.1175,a>0?.808:.761,.436,1.995,smoke)
      }
      if(j>8)box(a>0?4.711:-8.2185,1.16+.44*j,0,a>0?.808:.761,.434,2.32,smoke)
    }
    // Ironwork folded back along the jambs keeps both passages clear.
    for(const b of [-1,1]){
      for(let j=0;j<10;j++)box(a>0?5.15+j*.11:-8.63-j*.11,2.91,b*1.13,.022,3.95,.04,'#372f28')
      for(let j=0;j<3;j++)box(a>0?5.64:-9.12,1.23+j*1.5,b*1.13,1.09,.04,.046,'#302b29')
    }
    for(let k=0;k<3;k++)box(0,6.73+k*.12,a*3.425,22.62,.117,.74+k*.09,honey)
  }
  // Deep coffers seen between the peristyle and the cella.
  for(const a of [-1,1]){
    box(-1.14,7.23,a*4.92,22.38,.22,3.06,shade)
    for(let k=-9;k<=9;k++)box(k*1.24-1.14,7,a*4.92,.17,.31,3.06,smoke)
    for(let k=0;k<3;k++)box(-1.14,7,a*(3.6+k*1.24),22.38,.31,.18,smoke)
    const len=a>0?5.35:3.071,mid=a*(15.4-len/2)
    box(mid,7.23,0,len,.22,12.9,shade)
    for(let k=-5;k<=5;k++)box(mid,7,k*1.25,len,.31,.18,smoke)
    // Foundation traces in the nave floor, no surviving inner colonnade.
    box(-1.765,.957,a*2.15,12.12,.035,.52,'#a6896c')
    box(-1.14,2.48,a*3.428,2.48,3.1,.04,'#5b4936')
    for(let k=-10;k<=10;k++)box(-1.14+k*.116,2.46,a*3.75,.029,3.03,.033,'#433934')
  }
  for(let k=0;k<10;k++)for(let j=0;j<6;j++)
    box(-7.838+(k+.5)*1.2145,.945,(j-2.5)*1.038,1.21,.019,1.032,honey)
  for(const a of [-1,1])for(const end of [true,false]){
    // Architrave, taenia, regulae, six guttae, recessed metopes and triglyphs.
    const n=end?10:24,p=end?1.249:1.256
    const slab=(u,y,v,l,h,d,t)=>end?box(a*(15.072+v),y,u,d,h,l,t):box(u,y,a*(6.245+v),l,h,d,t)
    for(let j=0;j<n;j++){
      const u=(j+.5-n/2)*p
      slab(u,7.015,0,p-.006,.75,.94,ivory)
      slab(u,7.42,0,p,.085,1.05,honey)
      slab(u,7.815,0,p-.008,.72,.82,smoke)
      slab(u,7.813,.415,.82,.676,.08,end&&a>0?honey:'#cda981')
      for(let k=-1;k<=1;k++)slab(u+.29*k,8.2,.47,.18,.14,.47,smoke)
      slab(u,8.335,.04,p-.006,.16,1.39,ivory)
      if(!end||a<0||j!==8)slab(u,8.49,.04,p-.012,.16,1.48,honey)
    }
    for(let j=0;j<=n;j++){
      const u=(j-n/2)*p
      slab(u,7.817,.44,.49,.719,.104,shade)
      for(let k=-1;k<=1;k++)slab(u+.167*k,7.817,.513,.116,.73,.117,ivory)
      slab(u,7.36,.46,.56,.06,.12,honey)
      for(let k=0;k<6;k++)slab(u+(k-2.5)*.087,7.299,.492,.045,.07,.06,ivory)
    }
    if(!end)continue
    const shape=new T.Shape()
    shape.moveTo(-6.76,0);shape.lineTo(6.76,0);shape.lineTo(0,1.39);shape.closePath()
    const g=new T.ExtrudeGeometry(shape,{depth:.36,bevelEnabled:false})
    place(g,a*15.12,8.48,0,1,1,1,honey,0,0,a*PI/2)
    for(const b of [-1,1]){
      for(let j=0;j<6;j++){
        const z=(j+.5)*1.15
        if(a>0&&b>0&&j===4)continue
        box(a*15.35,9.98-z*.205,b*z,1.07,.205,1.15,ivory,b*.202)
        box(a*15.49,9.838-z*.205,b*z,.78,.08,1.145,smoke,b*.202)
      }
    }
    box(a*15.56,9.86,0,.88,.41,.69,ivory)
  }
  // Surviving central barrel vault, with open sky along the side aisles.
  for(let i=-10;i<=10;i++){
    const t=i*.094
    for(let k=0;k<18;k++){
      if(i===0&&(k===6||k===11))continue
      box((k-8.5)*1.358-1.14,5.84+3.79*cos(t),3.79*sin(t),1.354,.26,.357,k<2?honey:'#b99a79',t)
    }
  }
  // Estimated bearing blocks between inner abaci and existing porch ribs.
  for(const x of [-12.4,10.05])for(const z of [-1.249,1.249])
    box(x,6.744,z,.94,.208,.94,smoke)
  for(const [g,items] of batches){
    const mesh=new T.InstancedMesh(g,mat,items.length)
    items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
    mesh.receiveShadow=true
    root.add(mesh)
  }
}
