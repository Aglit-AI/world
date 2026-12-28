// map-ref: mvcpa-plaza-lobby
// Mountain View Center for the Performing Arts, 500 Castro Street. 2026-12-28.
// City report 2010-09-07 pp4-5 A1.01 existing site and A2.01 proposal:
// https://mountainview.granicus.com/MetaViewer.php?clip_id=465&meta_id=29788&view_id=2
// Lobby on the plaza, paired outward leaves on the oblique facet next to
// City Hall. Use existing circulation only, not the proposed scene shop.
// https://tickets.mvcpa.com/venuelisting.asp and https://www.mvcpa.com/events/lobby-art
// Interior views https://www.mvcpa.com/home/showpublishedimage/1125/637991822254700000
// https://www.mvcpa.com/home/showpublishedimage/1143/637991820016200000
// Plaza https://hoodline.com/2026/09/mountain-view-s-54th-art-wine-festival-floods-castro-street-this-weekend/
// Image descriptions support a tall glazed lobby, patterned tile, pale
// columns, timber and benches. No replica of the art. Existing art retained.
// © OpenStreetMap contributors ODbL https://www.openstreetmap.org/way/148259760
// 2026-02-03. OpenFreeMap 20261220 z14/2635/6354 simplifies the two ends of
// https://www.openstreetmap.org/way/1105146969 v6 2026-10-14, 6 concrete
// steps with handrail through building, down from plaza toward Castro.
// One fitted public ground floor. Depth, finishes, rise, headroom, hinge
// sizes and rear limit estimated. No surveyed heights or Street View.
// No ticketed hall, internal balcony stair, lift or backstage access claimed.
import {handmade} from '../handmade.js'
import {addBench} from '../../benches.js'
import {doorLeaf} from '../../climb/solids.js'
import {roomContains} from '../../submaps/access.js'
import {t} from '../../i18n.js'
import {LANTERN} from '../../anime/look/palette.js'

const id='mvcpa',name='Mountain View Center for the Performing Arts',entryId='mvcpa-plaza'
const pale='#f4e4ca',rose='#c37858',green='#2a524a',brass='#c39559',oak='#905536'
const half=1.2,head=2.76,rail=1.32,rise=.15,tread=.36
function axes(x,z,angle){
  const c=Math.cos(angle),s=Math.sin(angle)
  return {angle,at:(u,v)=>[x+c*u+s*v,z-s*u+c*v],
    local:(a,b)=>[(a-x)*c-(b-z)*s,(a-x)*s+(b-z)*c]}
}
export function apply(data,frame,key,i,j){
  if(i!==2635||j!==6354)return
  const [cx,cz]=frame.position(37.390145,-122.0822789)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.authored||b.protected||b.detailTier===1||b.campusArt||b.model||b.part||
      b.profile||b.lift||b.tiered||b.residence||!b.rim?.[0])continue
    const r=b.rim[0]
    const index=(a,d)=>r.findIndex(([x,z])=>Math.hypot(x-cx-a,z-cz-d)<1.45)
    const ids=[[-53,-27],[13.9,32.3],[21.5,29.4],[24.8,22.3],[7.7,28.5],[-11.7,40.8]].map(v=>index(...v))
    if(ids.some(n=>n<0))continue
    const [,l,h,rgt,lft]=ids
    const [x,z]=r[l],[u,v]=r[h]
    const lobby=axes((x+u)/2,(z+v)/2,Math.atan2(z-v,u-x))
    const steps=axes(cx+41.9,cz-1.9,-Math.atan2(2.4,5.2))
    const mouths=new Map(),facets=new Map()
    for(let k=0;k<r.length;k++){
      const n=(k+1)%r.length
      const pair=(a,b)=>k===a&&n===b||k===b&&n===a
      if(pair(l,h)||pair(lft,l)||pair(h,rgt))facets.set(k,[r[k],r[n]])
      const [a,d]=steps.local(...r[k]),[e,f]=steps.local(...r[n])
      if(Math.min(a,e)>-rail||Math.max(a,e)<rail)continue
      const point=X=>steps.at(X,d+(f-d)*(X-a)/(e-a))
      const depth=d-(f-d)*a/(e-a)
      if(Math.abs(depth)<.7||Math.abs(depth-5.73)<.7)
        mouths.set(k,[r[k],point(Math.sign(a)*rail),point(Math.sign(e)*rail),r[n]])
    }
    if(facets.size!==3||mouths.size!==2)continue
    const main=[...facets.keys()].find(k=>[l,h].includes(k)&&[l,h].includes((k+1)%r.length))
    const art=venue(lobby,steps,facets,mouths,main,[lft,l,h,rgt].map(k=>lobby.local(...r[k])),b.rim)
    Object.assign(b,handmade,{name,campusArt:art,anchor:art.door,height:13.2,
      shape:'flat',pitched:false,unknown:false,colour:rose,tile:'#627b72'})
    return
  }
}

function venue(L,S,facets,mouths,main,front,rings){
  const [ox,oz]=L.at(0,0),door={x:ox,z:oz,normal:L.angle,primary:true,length:half*2}
  const outline=[...front,[8,-12],[4,-15],[-4,-15],[-8,-12]]
  // Map the inner face of the rear 200 mm partition.
  const contour=outline.map(([x,z])=>[x,Math.max(-14.9,z)])
  const room={id:'lobby',name:'Lobby',kind:'room',x:-11,z:-14.9,w:22,d:14.91,visitRings:[contour]}
  const exit={id:entryId,kind:'exit',name:t('floor.exit','Exit'),x:0,z:0,publicEntry:true,outdoors:true,to:[]}
  const plan={building:id,id:'1',floorLabel:'1',revision:1,y:0,estimated:true,partial:true,
    source:'https://mountainview.granicus.com/MetaViewer.php?clip_id=465&meta_id=29788&view_id=2#page=4',
    trainingEligible:false,rooms:[room],doors:[[0,0,2*half,0]],features:[exit],links:[],footprints:[],furniture:[]}
  const plans=[plan],obstacles=[],seats=[-4.6,4.6],signs=[-1,1]
  const leaves=signs.map(k=>({k,rect:[k*.6,0,0,half,head,.12]}))
  let floor,base,ground,origin,open=0,last=performance.now()
  const at=(A,x,z)=>ground(...A.at(x,z))
  const stairY=v=>base+rise*Math.max(0,Math.min(6,1+Math.floor((v-1.7)/tread)))
  function stair(x,v){
    if(v<-.65)return base+(at(S,x,v)+.03-base)*(-.65-v)/2.35
    if(v<=6.6)return stairY(v)
    const top=base+6*rise
    return top+(at(S,x,v)+.03-top)*(v-6.6)/7.4
  }
  const paving=(x,z)=>floor+(at(L,x,z)+.035-floor)*z/5.6
  function swing(leaf){
    const a=leaf.k*open*Math.PI/2,c=Math.cos(a),s=Math.sin(a)
    if(leaf.pivot)leaf.pivot.rotation.y=a
    leaf.move?.(0,0,a)
    const r=leaf.rect
    r[0]=leaf.k*(half-.6*c);r[2]=leaf.k*.6*s
    r[3]=half*c+.12*Math.abs(s);r[5]=half*Math.abs(s)+.12*c
  }
  function edge(A,p,q){
    const [x,z]=A.local(...p),[u,v]=A.local(...q)
    return [(x+u)/2,(z+v)/2,Math.hypot(u-x,v-z),Math.atan2(z-v,u-x)]
  }
  function segments(k,fn){
    if(mouths.has(k)){
      const [a,b,c,d]=mouths.get(k)
      fn(a,b);fn(c,d)
    }else if(k===main){
      fn(L.at(...front[1]),L.at(-half,0));fn(L.at(half,0),L.at(...front[2]))
    }else if(facets.has(k))fn(...facets.get(k))
    else return false
    return true
  }
  return {id,door,entryId,approach:4.8,pitch:-.1,
    roof(){return false}, // retain the triangulated district roof and all voids
    wall(b,{x,z,u,v,l,wall,box,courtyard}){
      if(courtyard||l<1)return
      box((x+u)/2,wall-.35,(z+v)/2,l,.42,.32,-Math.atan2(v-z,u-x),pale)
    },
    splitContact(k){return mouths.has(k)||facets.has(k)},
    blockedAt(X,Z){
      const [u,v]=S.local(X,Z)
      if(Math.abs(u)<rail&&v>=-1&&v<=7)return false
      const [x,z]=L.local(X,Z)
      if(roomContains(room,x,z))return obstacles.some(([a,y,b,w,h,d])=>
        y<1.85&&y+h>.13&&Math.abs(a-x)<w/2&&Math.abs(b-z)<d/2)
      let inside=false
      for(const ring of rings)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
        const [a,b]=ring[i],[c,d]=ring[j]
        if((b>Z)!==(d>Z)&&X<a+(Z-b)*(c-a)/(d-b))inside=!inside
      }
      return inside
    },
    tickEntry(X,Z){
      const [x,z]=L.local(X,Z),now=performance.now(),step=Math.min(.1,(now-last)/1000)*3.4
      last=now
      const target=Math.abs(x)<2.8&&Math.abs(z)<4.5?1:0
      if(open===target)return
      open+=Math.sign(target-open)*Math.min(step,Math.abs(target-open))
      leaves.forEach(swing)
    },
    walkAt(X,Z){
      if(floor==null)return
      const [x,z]=L.local(X,Z)
      if(roomContains(room,x,z))return floor
      if(Math.abs(x)<=2.1&&z>=0&&z<=5.6)return paving(x,z)
      const [u,v]=S.local(X,Z)
      if(Math.abs(u)<rail&&v>=-3&&v<=14)return stair(u,v)
    },
    mapAt(X,Z,y){
      if(floor==null||Math.abs(y+ground(ox,oz)-floor)>.68)return
      const [x,z]=L.local(X,Z)
      if(z>=0||!roomContains(room,x,z))return
      return {name,room:room.name,plans,id:'1',x,z,planAngle:-L.angle,obstacles,outline:true}
    },
    interior(b,kit){
      ground=kit.ground
      origin=kit.offset
      const {box,solid,store,tri}=kit
      // The interior hook only provides triangles. Match district.js winding.
      function quad(a,b,c,d,color){
        tri(a,b,c,color)
        tri(a,c,d,color)
      }
      obstacles.length=0;plan.footprints.length=0;plan.furniture.length=0
      floor=b.base+.075
      for(let x=-10;x<=10;x+=.5)for(let z=-15;z<=0;z+=.5)
        if(roomContains(room,x,z))floor=Math.max(floor,at(L,x,z)+.075)
      base=at(S,0,0)+.055
      for(let v=-.65;v<6.61;v+=.1)for(const x of [-rail,0,rail])
        base=Math.max(base,at(S,x,v)+.055-(stairY(v)-base))
      const top=base+6*rise,soffit=top+3.35
      function pt(A,x,z,y){const [u,v]=A.at(x,z);return [u,y,v]}
      function part(A,x,z,w,d,y,h,color,a=0){
        box(...pt(A,x,z,y+h/2),w,h,d,A.angle+a,color)
      }
      function hit(A,x,z,w,d,y,h,a=0,extra={}){
        if(!store||!origin||h<=0)return
        const [u,v]=A.at(x,z)
        store.add(solid(origin.x+u,origin.z+v,w/2,d/2,A.angle+a,
          origin.y+y,origin.y+y+h,'smooth',{noGrip:true,...extra}))
      }
      function segment(A,p,q,y,hi,color,glass=false){
        const [x,z,w,a]=edge(A,p,q)
        if(!glass)part(A,x,z,w,.2,y,hi-y,color,a)
        hit(A,x,z,w,.2,y,hi-y,a)
        if(A!==L||y>=floor+2)return
        const [l,m]=L.local(...p),[r,n]=L.local(...q)
        const dx=.1*Math.sin(a),dz=.1*Math.cos(a)
        plan.footprints.push({kind:'partition',points:[[l-dx,m-dz],[r-dx,n-dz],[r+dx,n+dz],[l+dx,m+dz]]})
        const count=Math.ceil(w/.28)
        for(let i=0;i<count;i++){
          const f=(i+.5)/count
          obstacles.push([l+f*(r-l),0,m+f*(n-m),Math.abs(r-l)/count+2*Math.abs(dx),hi-floor,Math.abs(n-m)/count+2*Math.abs(dz)])
        }
      }
      // Suppress only the original three front edges and two stair crossings.
      // All replacement jambs and the fixed glass are smooth full-height solids.
      for(const k of facets.keys()){
        segments(k,(p,q)=>{
          segment(L,p,q,floor-1,floor+7,pale,true)
          const [x,z,w,a]=edge(L,p,q)
          part(L,x,z,w,.2,floor-1,1.12,green,a)
          const count=Math.ceil(w/1.65)
          for(let i=0;i<=count;i++){
            const d=(w-.1)*(i/count-.5)
            part(L,x+d*Math.cos(a),z-d*Math.sin(a),.1,.19,floor,7,green,a)
          }
          for(const y of [head,5.3])part(L,x,z,w,.18,floor+y,.1,green,a)
        })
        segment(L,...facets.get(k),floor+7,b.eave,rose)
      }
      segment(L,L.at(-half,0),L.at(half,0),floor+head,floor+7,green,true)
      for(let i=3;i<outline.length;i++)
        segment(L,L.at(...outline[i]),L.at(...outline[(i+1)%outline.length]),floor-.35,b.eave,pale)
      // Faceted floor and compass inlay. Physical support uses the same ring.
      const centre=pt(L,0,-7,floor)
      for(let i=0;i<outline.length;i++){
        const p=outline[i],q=outline[(i+1)%outline.length]
        tri(centre,pt(L,...p,floor),pt(L,...q,floor),i%2?'#e3c29e':'#e8ceac')
      }
      hit(L,0,-7.5,26,26,floor-.22,.22,0,{footprint:(X,Z)=>roomContains(room,...L.local(X-origin.x,Z-origin.z))})
      for(let i=0;i<32;i++){
        const point=(k,r)=>pt(L,r*Math.cos(k*Math.PI/16),-7+r*Math.sin(k*Math.PI/16),floor+.006)
        quad(point(i,2.2),point(i+1,2.2),point(i+1,2.54),point(i,2.54),i%2?green:rose)
      }
      for(const x of seats){
        part(L,x,-10,2.78,.68,floor,.52,oak)
        hit(L,x,-10,2.78,.68,floor,.52)
        obstacles.push([x,0,-10,2.78,.52,.68])
        plan.furniture.push([x,-10,2.78,.68])
        for(const s of [-1,1])part(L,x+s*.69,-10,1.34,.63,floor+.52,.02,green)
        const u=x*1.31
        part(L,u,-7,.48,.48,floor,b.eave-floor,pale)
        hit(L,u,-7,.48,.48,floor,b.eave-floor)
        obstacles.push([u,0,-7,.48,b.eave-floor,.48])
        plan.furniture.push([u,-7,.48,.48])
        for(const y of [.18,3.2,6])part(L,u,-7,.51,.51,floor+y,.1,brass)
        part(L,x,-6,.04,.04,floor+4.7,b.eave-floor-4.7,green)
        part(L,x,-6,.52,.52,floor+4.38,.32,LANTERN)
      }
      // Two distinct grade systems. The public stair stays outdoors.
      for(const [k,[,a,c]] of mouths){
        segments(k,(p,q)=>segment(S,p,q,b.base-4,b.eave,rose))
        segment(S,a,c,soffit,b.eave,pale)
      }
      for(const s of signs){
        const x=s*(rail+.1)
        part(S,x,3,.2,7,base-.5,soffit-base+.5,pale)
        hit(S,x,3,.2,7,base-.5,soffit-base+.5)
        for(let j=0;j<=6;j++){
          const v=1.7+(j+.5)*tread,y=base+rise*Math.min(j+1,6)
          part(S,s*1.21,v,.06,.06,y,.92,green)
          part(S,s*1.21,v,.09,tread,y+.9,.06,green)
        }
      }
      part(S,0,3,2*rail,7,soffit,.2,pale)
      hit(S,0,3,2*rail,7,soffit,.2)
      part(S,0,3,.36,2,soffit-.04,.04,LANTERN)
      function step(lo,hi,y){
        part(S,0,(lo+hi)/2,2*rail,hi-lo,y-.24,.24,'#baaea1')
        hit(S,0,(lo+hi)/2,2*rail,hi-lo,y-.24,.24,0,{stair:true})
      }
      step(-.65,1.7,base)
      for(let n=0;n<6;n++){
        const v=1.7+n*tread,y=base+(n+1)*rise
        step(v,v+tread,y)
        part(S,0,v+.025,2*rail,.05,y,.004,pale)
      }
      step(1.7+6*tread,6.6,top)
      function pave(A,lo,hi,w,surface,n){
        const point=(i,j)=>{
          const x=w*(i/2-1),v=lo+(hi-lo)*j/n
          return pt(A,x,v,surface(x,v))
        }
        for(let i=0;i<4;i++)for(let j=0;j<n;j++)
          quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),(i+j)%2?'#bb866a':'#c28d73')
      }
      pave(L,0,5.6,2.1,paving,10)
      pave(S,-3,-.65,rail,stair,5)
      pave(S,6.6,14,rail,stair,12)
      for(const leaf of leaves){
        const [x,z]=L.at(leaf.k*half,0)
        if(store&&origin)leaf.move=doorLeaf(store,origin.x+x,origin.y+floor,origin.z+z,L.angle+Math.PI/2,-leaf.k*.6)
        swing(leaf)
        obstacles.push(leaf.rect)
      }
    },
    drawElevation(b,{i,T,parent}){
      if(mouths.has(i))return true
      if(!facets.has(i))return false
      if(i!==main)return true
      const y=floor??b.base
      b.doors.push({...door,y})
      const root=new T.Group()
      root.position.set(ox,y,oz)
      root.rotation.y=L.angle
      parent.add(root)
      const glass=new T.MeshStandardMaterial({color:'#a5d2cb',transparent:true,opacity:.26,
        depthWrite:false,roughness:.21,side:T.DoubleSide})
      const frame=new T.MeshStandardMaterial({color:green})
      const handle=new T.MeshStandardMaterial({color:brass,metalness:.52})
      const cube=new T.BoxGeometry()
      function mesh(group,x,y,z,w,h,d,m,a=0){
        const part=new T.Mesh(cube,m)
        part.position.set(x,y,z)
        part.rotation.y=a
        part.scale.set(w,h,d)
        group.add(part)
      }
      for(const k of facets.keys())segments(k,(p,q)=>{
        const [x,z,w,a]=edge(L,p,q)
        mesh(root,x,3.56,z,w,6.88,.035,glass,a)
      })
      mesh(root,0,(7+head)/2,0,2*half,7-head,.035,glass)
      mesh(root,0,head+.06,0,2*half,.12,.2,frame)
      for(const leaf of leaves){
        const g=leaf.pivot=new T.Group(),s=leaf.k
        g.position.x=s*half
        root.add(g)
        mesh(g,-s*.6,head/2,0,1.09,head-.18,.04,glass)
        for(const k of signs){
          mesh(g,-s*.6+k*.57,head/2,0,.06,head,.12,frame)
          mesh(g,-s*.6,head/2+k*(head/2-.045),0,1.08,.09,.12,frame)
        }
        mesh(g,-s*1.04,1.1,0,.035,.57,.17,handle)
        swing(leaf)
      }
      for(const x of seats){
        const light=new T.PointLight(0xffdfb1,24,10,2)
        light.position.set(x,4.28,-6)
        root.add(light)
        const [u,v]=L.at(x,-10)
        if(origin)addBench(parent,new T.Matrix4().makeRotationY(L.angle).setPosition(u,y,v),origin)
      }
      cube.addEventListener('dispose',function release(){
        cube.removeEventListener('dispose',release)
        glass.dispose();frame.dispose();handle.dispose()
        for(const leaf of leaves)if(leaf.pivot?.parent===root)leaf.pivot=null
      })
      return true
    }
  }
}
