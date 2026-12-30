// map-ref: te-raukura-whairepo-lg. Checked 2026-12-28.
// https://www.openstreetmap.org/way/250855094 · OpenFreeMap 20261220_080001_pt
// 14/16146/10258. Node 11839416061 still says Karaka Cafe (December 2025).
// https://www.karakacafe.co.nz/ confirms departure. Whairepo opened April 2026:
// https://wharewakafunctions.maori.nz/whairepo-cafe/
// https://wtt.maori.nz/wp-content/uploads/2026/08/WTT-Annual-Report-2026-FINAL-WEBSITE.pdf p10
// Venue plans: 2024 conference plan p5 puts the café at LG, off the lagoon.
// https://www.musictherapy.org.nz/wp-content/uploads/2024/09/Accessible-50th-MThNZ-Program-Schedule-edited-11.09.24.pdf
// https://nzcphm.org.nz/filescust/2023%20ASM%20Final%20Programme.pdf p5, entry photo.
// https://wharewakafunctions.maori.nz/wp-content/uploads/2026/05/IMG_7007-scaled.jpeg
// https://wharewakafunctions.maori.nz/wp-content/uploads/2026/05/IMG_7008-scaled.jpeg
// https://wharewakafunctions.maori.nz/wp-content/uploads/2026/12/Photo-19-11-2026-11-53-13-AM-scaled.jpg
// https://images.myguide-cdn.com/wellington/companies/karaka-cafe/large/karaka-cafe-389748.jpg
// https://www.bestrestaurants.nz/media/ngcmrxui/karaka-cafe.webp
// Public lagoon entrance, glass, terrace, timber screens and pendants supported.
// Operator Christmas notice checked 2026-12-28: reopens 6 Jan 2027.
// This depicts regular service. Movable seating spacing is inferred.
// Facet choice, swing, finish, counter, bay depths and grade are estimates.
// The upper function rooms, internal stairs and harbourside doors are outside
// this single-level visit. Retain Kupe Group (harbour-2623038796) separately.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {LANTERN} from '../../characters/look/palette.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='te-raukura-whairepo',name='Te Wharewaka o Pōneke · Whairepo Café'
const iron='#25282b',wood='#a2673e',oak='#c39160',stone='#9c9990',ivory='#e4dfd5'
const signs=[-1,1],width=2.52,leafWidth=width/2,depth=11.6
const dist=([x,z],[u,v])=>Math.hypot(x-u,z-v)
function contains(poly,x,z){
  let yes=false
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[u,v]=poly[j]
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes
  }
  return yes
}

export function apply(data,frame,key,i,j){
  if(i!==16146||j!==10258)return
  const ref=(a,b)=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+(2825+b)/4096)/16384)))*180/Math.PI,
    (i+(1692+a)/4096)*360/16384-180)
  const marks=[[9,-14],[-3,2],[-15,18],[-28,35],[5,60],[46,-63],[79,-38],[-18,3],[-30,19],[-6,-13]].map(p=>ref(...p))
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!b.rim?.[0]||b.campusArt||b.protected||b.authored||b.profile||b.model||b.lift||b.part||b.residence||b.tiered)continue
    const r=b.rim[0],indices=marks.map(p=>r.findIndex(q=>dist(p,q)<.82))
    if(indices.includes(-1))continue
    const [a,m,n,end]=indices.map(k=>r[k])
    const length=dist(a,n)
    if(length<17||length>19)continue
    const c=(n[0]-a[0])/length,s=(a[1]-n[1])/length,angle=Math.atan2(s,c)
    // x along the glazing toward Odlins, +z outward towards the lagoon.
    const X=m[0]-c*length/8,Z=m[1]+s*length/8
    const world=(x,z)=>[X+x*c+z*s,Z-x*s+z*c]
    const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
    const L=local(...a)[0],R=local(...r[indices[8]])[0],E=local(...end)[0]
    const folded=new Set()
    const start=indices[0],last=indices[3]
    // Follow only the lagoon chain, in either ring winding.
    const forward=(indices[1]-start+r.length)%r.length<r.length/2
    for(let k=start;k!==last;){
      const next=(k+(forward?1:-1)+r.length)%r.length
      folded.add(forward?k:next)
      k=next
    }
    if(folded.size>15||!indices.slice(7).every(k=>folded.has(k)))continue
    const art=cafe({L,R,E,angle,world,local,folded,rim:b.rim})
    Object.assign(b,handmade,{name,campusArt:art,anchor:art.door,shape:'flat',pitched:false,
      height:10,levels:2,unknown:false,colour:stone,tile:'#45474c'})
    return
  }
}

function cafe({L,R,E,angle,world,local,folded,rim}){
  const [dx,dz]=world(0,0),door={x:dx,z:dz,normal:angle,length:width,width,primary:true}
  const holes=rim.slice(1)
  const within=(x,z)=>x>=L&&x<=R&&z<=0&&z>=-depth&&!holes.some(h=>contains(h,...world(x,z)))
  const pieces=[],glass=[],blocks=[],seats=[],lamps=[],obstacles=[]
  const plan={id:'LG',floorLabel:'LG',building:id,revision:2,y:0,estimated:true,partial:true,
    mapOrigin:'generated-collision',rooms:[{id:'dining',name:'Whairepo Café',kind:'hall',
      x:L,z:-depth,w:R-L,d:depth,estimated:true}],doors:[[0,0,width,0]],footprints:[],furniture:[],
    features:[{kind:'exit',id:'lagoon',name:'Lagoon terrace',x:0,z:0,outdoors:true,publicEntry:true,to:[]},
      {kind:'counter',id:'service',name:'Counter',x:0,z:-8.55}]}
  const plans=[plan]
  function add(x,y,z,w,h,d,tint,solid=false){
    const p={x,y,z,w,h,d,tint}
    if(tint)(tint==='glass'?glass:pieces).push(p)
    if(solid)blocks.push(p)
  }
  function wall(x,z,w,d,h,tint){
    add(x,h/2,z,w,h,d,tint,true)
  }
  function item(x,z,w,d,h){
    add(x,h/2,z,w,h,d,null,true)
    if(within(x,z))plan.furniture.push([x,z,w,d])
  }
  // Permanent cut between the jambs, no generic contacts at the roof tips.
  for(const [a,b] of [[L,-leafWidth],[leafWidth,R]]){
    const mid=(a+b)/2,w=b-a
    wall(mid,0,w,.066,4.6,'glass')
    add(mid,.095,0,w,.19,.13,iron)
    add(mid,2.92,0,w,.13,.15,iron)
    const count=Math.ceil(w/1.46)
    for(let k=0;k<=count;k++)wall(a+k*w/count,0,.075,.12,4.6,iron)
  }
  add(0,3.75,0,width,1.7,.075,'glass',true)
  add(0,2.84,0,width,.14,.15,iron,true)
  // Remaining end bay belongs to the closed part of the function centre.
  wall((R+E)/2,0,E-R,.17,4.6,'#494a49')
  const centre=(L+R)/2
  for(const x of [L,R])wall(x,-depth/2,.16,depth,4.6,wood)
  wall(centre,-depth,R-L,.18,4.6,'#5a4133')
  add(centre,-.1,-depth/2,R-L,.2,depth,'#393938',true)
  add(centre,4.72,-depth/2,R-L,.24,depth,ivory,true)
  for(let x=Math.ceil(L);x<R;x++){
    add(x,.002,-depth/2,.012,.004,depth,'#68675f')
    if(x%2===0)add(x,4.49,-depth/2,.13,.22,depth,stone)
  }
  for(let k=1;k<depth;k++)add(centre,.002,-k,R-L,.004,.014,'#68675f')
  for(let k=0;k<74;k++)add(R-.13,2.38,-1-k*.129,.095,4.35,.065,k%3?oak:wood)
  // Ribbed banquette and dining tables leave a direct aisle to service.
  for(const z of [-2.7,-5.65,-8.6]){
    const x=R-.48
    add(x,.25,z,.69,.5,2.78,iron)
    add(x+.28,.84,z,.14,.77,2.78,iron)
    item(x,z,.69,2.78,.50)
    add(x+.28,.8625,z,.14,.725,2.78,null,true)
    seats.push({x,z,sign:-1,w:2.78,h:.5,booth:true})
  }
  function table(x,z,outdoor=false,booth=false){
    const d=booth?1.58:1.08
    add(x,.76,z,.94,.08,d,outdoor?wood:ivory)
    add(x,.36,z,.12,.72,.12,iron)
    add(x,.045,z,.59,.09,.59,iron)
    item(x,z,.94,d,.8)
    for(const sign of booth?[-1]:signs){
      const u=x+sign*1.04
      add(u,.47,z,.5,.1,.57,oak)
      add(u+sign*.22,.72,z,.065,.55,.56,wood)
      for(const q of signs)add(u,.21,z+q*.22,.36,.42,.045,iron)
      item(u,z,.5,.57,.52)
      add(u+sign*.22,.7575,z,.065,.475,.56,null,true)
      seats.push({x:u,z,sign:-sign,w:.57,h:.52,outdoor})
    }
  }
  for(const x of [-4,4.2,8.65])for(const z of [-2.65,-5.95])table(x,z)
  // End access between tabletops 2.95 - 1.58 = 1.37. Leave
  // 2.37 - .47 - .48 - .345 = 1.075 m along the banquette.
  for(const z of [-2.7,-5.65,-8.6])table(R-2.37,z,false,true)
  for(const x of [4.15,9.05,13.15])table(x,2.78,true)
  // Counter, oak backdrop and dark shelving from the current operator's photo.
  item(.35,-10.38,9.4,2.44,1.18)
  add(.35,.56,-9.74,9.4,1.12,1.12,ivory)
  add(.35,1.13,-9.74,9.5,.1,1.2,iron)
  for(let i=0;i<29;i++){
    const x=-4.05+i*.31
    add(x,.5+.12*Math.sin(i*.71),-9.172,.12,.14,.024,'#476264')
    add(x,2.31,-11.43,.14,4.34,.085,i%2?wood:oak)
  }
  for(const y of [1.32,1.92,2.55])add(.3,y,-11.19,8.96,.08,.46,iron)
  for(let i=0;i<23;i++)add(-3.7+i*.34,2.08,-11.2,.17,.24,.17,i%3?ivory:stone)
  // Café service display, inside the counter envelope. Small servings sit
  // on the tray, with the timber shelves visible through the glazing.
  add(2.72,1.225,-9.74,2.92,.09,.96,oak)
  add(2.72,1.62,-9.29,2.92,.70,.03,'glass',true)
  for(const sign of signs){
    add(2.72+sign*1.445,1.62,-9.7625,.03,.70,.915,'glass',true)
    add(2.72+sign*1.42,1.62,-9.335,.05,.70,.05,iron)
  }
  add(2.72,1.995,-9.74,2.92,.05,.96,iron,true)
  add(2.72,1.635,-9.75,2.88,.03,.82,'glass')
  for(const y of [1.27,1.65])for(let j=0;j<6;j++){
    const x=1.57+j*.46
    add(x,y+.018,-9.64,.38,.036,.36,ivory)
    for(let k=0;k<=j%3;k++)add(x,y+.061+k*.05,-9.64,.18,.05,.18,oak)
  }
  for(const x of [-2.7,.3,3.3]){
    add(x,3.915,-9.4,.03,1.37,.03,iron)
    add(x,3.1,-9.4,.31,.26,.31,LANTERN)
    lamps.push([x,3.1,-9.4])
  }
  for(const x of [-4,4,10,14])for(const z of [-2.5,-6.4]){
    add(x,4.31,z,.17,.045,1.48,LANTERN)
    lamps.push([x,4.31,z])
  }
  // Low white terrace surround from the operator's May 2026 exterior.
  // Keep both ends and the lagoon approach open, with the strip behind
  // the folded canopy piers free for travel from the southern path.
  for(const x of [4.15,9.05,13.15]){
    add(x,.33,4.14,2.9,.66,.31,ivory,true)
    add(x,.69,4.14,2.94,.075,.35,wood)
    for(let k=-4;k<=4;k++)add(x+k*.3,.35,4.304,.14,.2,.025,'#6d8791')
  }
  // Dark frames and folded metal fins over the lagoon terrace. The tips
  // project above pedestrian head height; only their piers reach grade.
  add((L+E)/2,7.29,0,E-L,5.42,.14,'glass')
  for(let i=0;i<3;i++){
    const x=R-i*(R-L)*.4
    wall(x,4.95,.24,.24,5.06,iron)
    add(x,5.02,2.47,.22,.22,5.08,iron)
    add(x,7.24,0,.29,5.52,.26,stone)
    for(let j=0;j<19;j++)add(x,5.21,.25+j*.25,.91,.07,.067,iron)
  }
  for(let k=0;k<6;k++)add((L+E)/2,4.69+k*.95,0,E-L,.09,.19,iron)
  // The public forecourt is on grade. The apron returns to the measured
  // Odlins-side path at tile offset (-26,36); never cover the grass bank.
  const apron=(x,z)=>x>=L&&x<=E+4&&z>=0&&z<=7||
    Math.abs(x)<=1.65&&z>=7&&z<=13||
    x>=E&&x<=E+4&&z>=-2&&z<0
  const leaves=signs.map(sign=>({sign}))
  function hinge(sign,t){
    const yaw=sign*t*Math.PI/2
    return {yaw,x:sign*leafWidth*(1-.5*Math.cos(yaw)),z:sign*leafWidth*.5*Math.sin(yaw)}
  }
  let floor,origin,terrain,open=0,last=0
  function datum(ground){
    let y=ground(dx,dz)
    for(let i=0;i<=12;i++)for(let j=0;j<=7;j++){
      const x=L+(R-L)*i/12,z=-depth*j/7
      if(within(x,z))y=Math.max(y,ground(...world(x,z)))
    }
    return y+.065
  }
  function grade(x,z,ground=terrain,base=floor){
    const u=Math.max(0,Math.min(1,Math.max((x-E)/4,(z-4.4)/2.6,(L+2-x)/2,-z/2)))
    const [a,b]=world(x,z)
    return base+(ground(a,b)+.016-base)*u
  }
  function sync(){
    if(projected!==open){
      projected=open
      obstacles.length=fixed
      projectLeaves(obstacles,open)
    }
    for(const leaf of leaves){
      const p=hinge(leaf.sign,open)
      if(leaf.mesh){
        leaf.mesh.position.set(p.x,0,p.z)
        leaf.mesh.rotation.y=p.yaw
      }
      if(leaf.gate){
        const [a,b]=world(p.x,p.z)
        leaf.gate.x=origin.x+a;leaf.gate.z=origin.z+b
        leaf.gate.c=Math.cos(angle+p.yaw);leaf.gate.s=Math.sin(angle+p.yaw)
      }
    }
  }
  function update(){
    const p=G.player?.pos
    if(!origin||!p)return
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    if(dt<.004)return
    last=now
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const target=Math.abs(x)<2.45&&z>-3.7&&z<4.8&&Math.abs(p.y-floor-origin.y)<2.8?1:0
    if(open===target)return
    open+=Math.max(-dt*2.8,Math.min(dt*2.8,target-open))
    sync()
  }
  // Plan evidence uses the same boxes in local metres, including live
  // leaf extents. Forecourt objects remain outside the LG plan.
  for(const p of blocks){
    const bottom=p.y-p.h/2
    obstacles.push([p.x,bottom,p.z,p.w,p.h,p.d])
    if(p.h<2||bottom>1.85)continue
    const x=Math.max(L,p.x-p.w/2),u=Math.min(R,p.x+p.w/2)
    const z=Math.max(-depth,p.z-p.d/2),v=Math.min(0,p.z+p.d/2)
    if(u>x&&v>z)plan.footprints.push({kind:'partition',points:[[x,z],[u,z],[u,v],[x,v]]})
  }
  const fixed=obstacles.length
  let projected
  function projectLeaves(target,t){
    for(const sign of signs){
      const p=hinge(sign,t),c=Math.abs(Math.cos(p.yaw)),s=Math.abs(Math.sin(p.yaw))
      target.push([p.x,0,p.z,leafWidth*c+.092*s,2.76,leafWidth*s+.092*c])
    }
    return target
  }
  function reviewObstacles(){
    return leaves.every(l=>l.mesh&&l.gate)?projectLeaves(obstacles.slice(0,fixed),1):obstacles
  }
  sync()
  return {id,door,entryId:id+'-lagoon',approach:10,edgeHall:true,pitch:-.09,
    wall(){},roof(){return null},splitContact:i=>folded.has(i),tickEntry:update,
    components:[{id:id+'/glass',glass:true,lightSource:false},...lamps.map((position,i)=>({
      id:id+'/fixture/'+i,glass:false,lightSource:true,light:{kind:'panel',position,
        floorId:'LG',color:'#ffe5bd',control:'always',groupId:id}}))],
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(within(x,z)||apron(x,z)){
        update()
        if(blocks.some(p=>p.y+p.h/2>.13&&p.y-p.h/2<1.85&&
          Math.abs(p.x-x)<p.w/2&&Math.abs(p.z-z)<p.d/2))return true
        return leaves.some(({sign})=>{
          const p=hinge(sign,open),u=x-p.x,v=z-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw)
          return Math.abs(u*c-v*s)<leafWidth/2&&Math.abs(u*s+v*c)<.046
        })
      }
      return contains(rim[0],px,pz)&&!holes.some(h=>contains(h,px,pz))
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(within(x,z)){update();return floor}
      if(apron(x,z)){update();return grade(x,z)}
    },
    mapAt(px,pz,y){
      if(floor==null)return
      const [x,z]=local(px,pz),feet=y+terrain(dx,dz)-floor
      if(z>=0||!within(x,z)||feet<-.72||feet>2.95)return
      return {name,building:id,plans,id:'LG',room:plan.rooms[0].name,x,z,planAngle:-angle,
        outline:true,obstacles,reviewObstacles}
    },
    interior(host,{ground,store,solid,offset}){
      terrain=ground;origin=offset
      floor=datum(ground)
      host.doors.push({...door,y:floor})
      if(!store)return
      for(const p of blocks){
        const [x,z]=world(p.x,p.z),y=origin.y+floor+p.y
        store.add(solid(origin.x+x,origin.z+z,p.w/2,p.d/2,angle,y-p.h/2,y+p.h/2,p.y+p.h/2<=0?'floor':'smooth',{noGrip:true}))
      }
      for(const leaf of leaves){
        const p=hinge(leaf.sign,open),[x,z]=world(p.x,p.z)
        leaf.gate=store.add(solid(origin.x+x,origin.z+z,leafWidth/2,.046,angle+p.yaw,
          origin.y+floor,origin.y+floor+2.76,'smooth',{noGrip:true,sweepRadius:3}))
      }
      sync()
    },
    drawElevation(host,{i,T,parent,box,quad,base,ground=terrain,signs:labels}){
      if(!folded.has(i))return false
      if(i!==folded.values().next().value)return true
      const level=ground?datum(ground):base
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,level+p.y,z,p.w,p.h,p.d,angle,p.tint)
      }
      if(ground){
        const pt=(x,z)=>{const [u,v]=world(x,z);return [u,grade(x,z,ground,level),v]}
        function pave(a,b,lo,hi){
          const n=Math.ceil(b-a)
          for(let j=0;j<n;j++)for(let k=lo;k<hi;k++){
            const x=a+(b-a)*j/n,u=a+(b-a)*(j+1)/n
            quad(pt(x,k),pt(x,k+1),pt(u,k+1),pt(u,k),(j+k)%2?'#afa99b':'#a29f95')
          }
        }
        pave(L,E+4,0,7);pave(-1.65,1.65,7,13);pave(E,E+4,-2,0)
      }
      labels.push({name:'Whairepo Café',engraved:true,theme:{tint:iron},plaque:level+3.36,
        projection:.13,letterHeight:.38,front:{a:dx,c:dz,nx:Math.sin(angle),nz:Math.cos(angle),l:5.2}})
      const root=new T.Group()
      root.position.set(dx,level,dz);root.rotation.y=angle;parent.add(root)
      const unit=new T.BoxGeometry()
      const pane=new T.MeshPhongMaterial({color:0x89b5c2,shininess:75,transparent:true,
        opacity:.27,depthWrite:false,side:T.DoubleSide})
      const fixed=new T.InstancedMesh(unit,pane,glass.length)
      glass.forEach((p,k)=>fixed.setMatrixAt(k,new T.Matrix4().makeScale(p.w,p.h,p.d)
        .setPosition(p.x,p.y,p.z)))
      fixed.userData={componentId:id+'/glass',glass:true,lightSource:false}
      fixed.onBeforeRender=update
      root.add(fixed)
      const steel=new T.MeshStandardMaterial({color:iron,roughness:.48,metalness:.26})
      for(const leaf of leaves){
        const group=leaf.mesh=new T.Group()
        root.add(group)
        function part(x,y,w,h,d,material){
          const m=new T.Mesh(unit,material)
          m.position.set(x,y,0);m.scale.set(w,h,d)
          m.userData={glass:material===pane,lightSource:false}
          group.add(m)
        }
        part(0,1.38,leafWidth-.06,2.68,.038,pane)
        for(const k of signs){
          part(k*(leafWidth/2-.03),1.38,.06,2.76,.092,steel)
          part(0,1.38+k*1.34,leafWidth,.08,.092,steel)
        }
        part(-leaf.sign*.47,1.17,.05,.59,.2,steel)
      }
      sync()
      const folds=[]
      for(let j=0;j<3;j++){
        const x=R-j*(R-L)*.4
        folds.push(x,5.04,5.12,x,9.94,.16,x-4.43,9.94,.16,
          x,5.04,5.12,x-4.43,9.94,.16,x-4.43,5.04,.16)
      }
      const foil=new T.BufferGeometry()
      foil.setAttribute('position',new T.Float32BufferAttribute(folds,3));foil.computeVertexNormals()
      const cladding=new T.MeshStandardMaterial({color:'#929696',side:T.DoubleSide,metalness:.4,roughness:.52})
      root.add(new T.Mesh(foil,cladding))
      // Open woven shades, independent from their luminous cores.
      const shade=new T.SphereGeometry(.37,14,9)
      const cane=new T.MeshStandardMaterial({color:oak,wireframe:true})
      for(const [x,y,z] of lamps.slice(0,3)){
        const m=new T.Mesh(shade,cane)
        m.scale.y=1.48;m.position.set(x,y,z);root.add(m)
      }
      for(const i of [1,3,5,8,10]){
        const [x,y,z]=lamps[i],light=new T.PointLight(0xffe5bd,14,7,2)
        light.position.set(x,y-.17,z);light.userData.lightSource=true;root.add(light)
      }
      if(origin)for(const {x,z,sign,w,h,booth,outdoor} of seats){
        const [a,c]=world(x,z)
        const chair=new T.Matrix4().makeRotationY(angle+sign*Math.PI/2)
          .scale(new T.Vector3(w/2.78,h/.52,1)).setPosition(a,level,c)
        addBench(parent,chair,origin,{get inside(){
          const p=G.player?.pos
          if(!p||!origin||Math.abs(p.y-origin.y-level)>.56)return false
          const [u,v]=local(p.x-origin.x,p.z-origin.z)
          if(outdoor?!(v>0&&apron(u,v)):!within(u,v))return false
          const forward=sign*(u-x),side=Math.abs(v-z)
          // Include the cushion centreline for seated stream reattachment.
          if(Math.abs(forward)<.025&&side<=w/2)return true
          // Approach long seats along the front aisle, individual chairs
          // from either side without crossing their backs or tabletops.
          return booth?forward>=.345&&forward<=1.37&&side<=w/2:
            side>=.285&&side<=1.19&&forward>=-.27&&forward<=.30
        }})
      }
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,[{x:centre,z:-depth/2,w:R-L,t:depth,bottom:-.2,top:4.84}])
      parent.addEventListener('removed',function dispose(){
        parent.removeEventListener('removed',dispose)
        covers.delete(root)
        for(const l of leaves)if(l.mesh?.parent===root)l.mesh=null
        fixed.dispose()
        unit.dispose();pane.dispose();steel.dispose();foil.dispose();cladding.dispose()
        shade.dispose();cane.dispose()
      })
      return true
    }}
}
