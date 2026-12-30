// Taihe Dian 太和殿 · Palace Museum, Beijing · reviewed 2026-12-28
// Existing OSM 638449347 hall, not Taihemen or Wumen. Keep the outdoor map.
// https://www.dpm.org.cn/explore/building/236465.html (eleven bays, throne, screens)
// https://intl.dpm.org.cn/hallsinfo/374.html (marble terraces and imperial way)
// https://img.dpm.org.cn/static/themes/image/xf/map3.jpg (public area map, undated)
// https://tiles.openfreemap.org/planet/20261220_080001_pt/14/13489/6207.pbf
// https://cdn.prod.rexby.com/image/1bad611620c64192ad74f3ad7362064e?format=webp&height=1350&width=1080
// https://wenhui.whb.cn/u/cms/www/202307/06134829fh5v.jpg (axial view, July 2023 upload)
// https://www.ourchinastory.com/images/cover/explore-hkpm/2023/05/normal/Ourchinastory-gugong-taihedian_x1.jpg
// https://upload.wikimedia.org/wikipedia/commons/f/fc/太和殿內景.JPG
// https://www.tripadvisor.com/Attraction_Review-g294212-d457053-Reviews-Hall_of_Supreme_Harmony_Taihe_Dian-Beijing.html
// July 2025 visitor reports support looking in, not entering. Central opening
// and fittings observed; rail profile, depths, sizes and paint estimated.
// No public throne seating, hinged visitor doors, artificial lamps or glazing.

import {compactGraphics} from '../../../../rendering/quality/index.js'
import {G} from '../../../../core.js'

const red='#8f3022',dark='#69231c',gold='#e4ab43',ochre='#ae6b29',teal='#265049'
const signs=[-1,1]
// Existing court frame and folded doors. The gate panels stand open
// for historical exploration. No assertion about present admission.
const passage=2.36,stepRise=1.36/7
const stations=[5.8,10.95,16.1,21.25,26.4],rows=[9,2.4,-4.2,-10.8]
const pitchZ=i=>2.525-i*.45
const screenZ=i=>-5.4+Math.abs(i)*.42
const tileY=.045
const reliefPosts=[2.25,3.95]
const cabinetX=27.6
const gatePosts=(gap,rail)=>signs.flatMap(k=>[
  [k*(gap/2-.06),rail],[k*(passage/2+.1),rail],
  ...(k===1?[[k*(passage/2+.1),rail-passage/2]]:[])])

// The feature shares the surveyed wall frame, not the slightly different
// plinth rotation. Use these same pieces for the cut, trim and solid store.
export function openTaiheBay(parts){
  const face=parts[1],core=parts[3]
  const [cx,cz,w,d,a]=face.b,c=Math.cos(a),s=Math.sin(a)
  const base=parts[0].y[1],top=face.y[1],head=top-2.36
  const bay=w/11,gap=bay-.97,front=d/2
  // Neither of the two old filled volumes may cross the viewing axis.
  parts[1]={...face,y:[head,top]}
  parts[3]={...core,y:[top,core.y[1]]}
  function member(x,z,width,depth,lo,hi,color){
    parts.push({b:[cx+x*c-z*s,cz+x*s+z*c,width,depth,a],y:[lo,hi],
      w:color,taiheMember:true,taiheStone:true})
  }
  const wing=(w-gap)/2
  for(const k of signs){
    member(k*(gap+wing)/2,front-.36,wing,.72,base,head,red)
    member(k*(w/2-.36),0,.72,d-1.44,base,head,red)
    // Retain the folded leaves and their stone bearing.
    member(k*(gap/2-.14),front-1,.28,2,base+.32,head,dark)
    member(k*(gap/2-.14),front-1.16,.28,1.68,base+.045,base+.32,'#bda788')
  }
  member(0,-front+.36,w,.72,base,head,red)
  // Bronze rails at the exposed edge of the stone sill. The actual
  // uprights and horizontal members, not an invisible wall, stop movement.
  const rail=front+.93
  const obstacles=[],footprints=[]
  function mark(x,z,width,depth,lo,hi){
    obstacles.push([x,lo,z,width,hi-lo,depth])
    const l=x-width/2,r=x+width/2,n=z-depth/2,f=z+depth/2
    footprints.push({kind:'partition',points:[[l,n],[r,n],[r,f],[l,f]]})
  }
  // These pieces are already rendered in taiheSightline. Their
  // contact-only records skip the generic pavilion box renderer.
  function fit(x,z,width,depth,lo,hi,stair=false){
    parts.push({b:[cx+x*c-z*s,cz+x*s+z*c,width,depth,a],y:[base+lo,base+hi],
      central:true,taiheMember:true,taiheStone:true,stair})
    if(!stair)mark(x,z,width,depth,lo,hi)
  }
  for(const k of signs){
    const len=(gap-passage)/2
    for(const [lo,hi,thick,t] of [[0,.53,.2,'#917957'],[.66,.78,.12,'#594532'],[1.06,1.18,.12,'#594532']]){
      member(k*(passage+len)/2,rail,len,thick,base+lo,base+hi,t)
      member(k*(passage/2+.1),rail-thick/2-passage/4,thick,passage/2,base+lo,base+hi,t)
    }
    mark(k*(passage/2+.1),rail-.69,.2,1.18,0,1.18)
    mark(k*(gap/2-.14),front-1,.28,2,0,head-base)
    for(const x of stations)for(const z of rows)
      fit(k*x,z,1.36,1.36,tileY,head-base)
    for(const x of reliefPosts)fit(k*x,3.16,.78,.78,tileY,2.4)
    fit(k*7,-12,3,.59,tileY,6.95)
    fit(k*cabinetX,-14.7,3.35,1.16,tileY,2.35)
    for(const x of [6.95,9.55])fit(k*x,4.55,1.16,1.16,tileY,2.1)
  }
  for(const [x,z] of gatePosts(gap,rail))member(x,z,.12,.12,base,base+1.24,'#736044')
  fit(0,-3.6,10,6.4,tileY,1.405,true)
  for(let i=0;i<7;i++)fit(0,pitchZ(i),9.85,.45,tileY,tileY+(i+1)*stepRise,true)
  for(let i=-3;i<=3;i++)fit(i*1.16,screenZ(i)+.065,1.16,.46,1.405,6.32-Math.abs(i)*.42)
  fit(0,-2.85,1.6,1.09,1.405,3.13)
  fit(0,-1.98,1.3,.58,1.405,1.705)
  const local=(u,v)=>[(u-cx)*c+(v-cz)*s,(v-cz)*c-(u-cx)*s]
  function surface(u,v){
    const [x,z]=local(u,v),r=Math.abs(x)
    // The plinth carries the full porch up to the screen. Keep the narrower
    // opening across the wall and rails, with their own solid contacts.
    if(r<=w/2&&z>=front&&z<=rail+.35)return base
    if(r<=passage/2&&z>front-.725&&z<front)return base
    if(r>w/2-.72||Math.abs(z)>front-.725)return
    if(r<=5&&z>=-6.8&&z<=-.4)return base+1.405
    if(r<=4.925&&z>-.4&&z<=2.75){
      const n=Math.min(7,1+Math.floor((2.75-z)/.45))
      return base+tileY+n*stepRise+(r<=1.74||Math.abs(r-2.85)<=.89 ? .03 : 0)
    }
    if(r<=1.82&&z>=2.75&&z<=16)return base+.071
    return base+tileY
  }
  const name='Hall of Supreme Harmony'
  const room={name,id:'taihe-hall',kind:'hall',x:-w/2+.72,z:-front+.72,w:w-1.44,d:d-1.44}
  const plans=[{building:'taihedian',id:'G',floorLabel:'G',y:0,revision:2,estimated:true,
    source:'https://www.dpm.org.cn/explore/building/236465.html',rooms:[room,
      {id:'taihe-flight',kind:'stairs',name:'Throne dais steps',x:-4.925,z:-.4,w:9.85,d:3.15}],
    features:[{id:'taihe-dais',kind:'stairs',name:'Throne dais',steps:7,estimated:true,x:0,z:3.16,to:[],
      sameFloorFlight:{lower:{floor:'G',x:0,z:3.16},upper:{floor:'G',x:0,z:-.89}}},
      {id:'taihe-south',kind:'exit',name:'Marble terrace',x:0,z:front-.72,outdoors:true,to:[]}],
    doors:[[0,front-.72,passage,0]],footprints,windows:[],furniture:[]}]
  function mount(root,T){
    const threshold=front-.72
    ;(root.userData.publicEntrances??=[]).push({
      id:'taihe-south',atlasName:name,side:'Marble terrace',approach:3.8,
      x:cx-threshold*s,z:cz+threshold*c,normal:-a,length:passage
    })
    const previous=root.userData.mapAt
    root.userData.mapAt=(u,v,h)=>{
      const [x,z]=local(u,v)
      if(Number.isFinite(x+z+h)&&h>=base-.22&&h<=base+4&&
        Math.abs(x)<=w/2-.72&&z>=-front+.72&&z<=front-.72)
        return {id:'G',name,room:name,plans,x,z,obstacles,planAngle:a,outline:true,
          flightHeight:(_,u,v)=>(surface(cx+u*c-v*s,cz+u*s+v*c)??base)-base}
      return previous?.(u,v,h)
    }
    const cover=new T.Group()
    cover.position.set(cx,base,cz)
    cover.rotation.y=-a
    root.add(cover)
    const volumes=[{x:0,z:0,w,t:d,bottom:-.22,top:head-base}]
    const on=()=>{(G.sys.rainCovers??=new Map()).set(cover,volumes)}
    const off=()=>G.sys.rainCovers?.delete(cover)
    root.addEventListener('added',on)
    root.addEventListener('removed',off)
    cover.addEventListener('removed',off)
    if(root.parent)on()
  }
  const columns=[]
  for(let i=0;i<11;i++){
    const x=-w/2+i*bay,z=front+.34
    columns.push([cx+x*c-z*s,cz+x*s+z*c])
  }
  // Keep the terrace on the outdoor map. Read the paired south stairs
  // and carved imperial slabs directly from the rotated solid plan.
  const south=parts.filter(p=>p.carving==='imperial'||(p.stair&&!p.sidePitch&&p.b[2]===6.2))
  function walkMap(ctx,u,v){
    ctx.save()
    ctx.translate(u,v)
    for(const {b:[x,z,w,d,yaw],stair} of south){
      ctx.save()
      ctx.translate(x,z)
      ctx.rotate(yaw)
      ctx.fillStyle=stair?'#e9dfcb':'#b69977'
      ctx.fillRect(-w/2,-d/2,w,d)
      if(stair){
        ctx.fillStyle='#867967'
        ctx.fillRect(-w/2,-d/2,w,.14)
      }
      ctx.restore()
    }
    ctx.translate(cx,cz)
    ctx.rotate(a)
    ctx.fillStyle='#dfd4bd'
    ctx.fillRect(-w/2,front,w,2.35)
    ctx.fillStyle='#943b29'
    for(let i=0;i<11;i++)ctx.fillRect(-w/2+i*bay-.57,front-.23,1.14,1.14)
    ctx.fillStyle='#563f35'
    for(const k of signs){
      ctx.fillRect(k<0?-gap/2:passage/2,rail-.17,(gap-passage)/2,.34)
      ctx.fillRect(k*(passage/2+.1)-.1,rail-1.28,.2,1.18)
    }

    ctx.restore()
  }
  return {gap,front,base,head,rail,columns,walkMap,mount,surface,passage,rings:parts.slice(0,5)}
}

// Outer timber courses of Taihedian's double eaves. The existing head
// beams and column blocks stay in place behind this projecting work.
// Palace Museum 236465, detail photograph 1604. Sections and spacing
// are visual estimates, fitted between the two surveyed ring pairs.
function eaveTimber({rings},{T,emit}){
  const [plinth,wall,hip,core,skirt]=rings
  const layers=new Map()
  const blue='#183e59',jade='#237363',vermilion='#963322',gold='#dfaa4b',light='#92b69a'
  const a=wall.b[4],ca=Math.cos(a),sa=Math.sin(a)
  // Emit in the existing ground-floor wall frame. The upper hip, core
  // and lower drip line each have a slightly different centre and yaw.
  function corner(b,q,t){
    const u=t*b[q%2?3:2]/2,v=b[q%2?2:3]/2
    const theta=b[4]-a-q*Math.PI/2,c=Math.cos(theta),s=Math.sin(theta)
    const dx=b[0]-wall.b[0],dz=b[1]-wall.b[1]
    return [dx*ca+dz*sa+c*u-s*v,dz*ca-dx*sa+s*u+c*v]
  }
  function face(t,A,B,C,D){
    if(!layers.has(t))layers.set(t,[])
    layers.get(t).push(...A,...B,...C,...A,...C,...D)
  }
  for(const upper of [false,true]){
    const inner=upper?core:wall,outer=upper?hip:plinth
    const level=inner.y[1],rise=upper?hip.h:skirt.h
    const lift=Math.min(.29*rise,outer.b[3]*.068)
    // Rider and ten ridge beasts, Palace Museum 241413.
    const crests=[
      [[-.06,.46],[-.14,.74],[-.09,.92],[.05,.93],[.1,.81],[.05,.75],[.16,.56],[.08,.41]],
      [[.04,.46],[-.12,.87],[.1,.73],[.21,.8],[.16,.6]],
      [[-.05,.27],[-.33,.87],[-.09,.65],[.06,.41]],
      [[-.06,.39],[.03,.7],[.2,.75],[.31,.58],[.21,.38]],
      [[-.03,.37],[.11,.79],[.16,.61],[.26,.56],[.1,.33]],
      [[-.14,.31],[-.31,.55],[-.26,.69],[-.02,.46]],
      [[-.06,.33],[-.06,.58],[.12,.7],[.2,.46]],
      [[-.07,.34],[-.32,.7],[-.08,.56],[.06,.29]],
      [[.07,.39],[.36,.84],[.25,.45]],
      [[.03,.37],[-.12,.76],[.1,.61],[.17,.72],[.2,.46]],
      [[-.13,.27],[-.35,.75],[-.12,.6],[-.1,.86],[.1,.87],[.12,.64],[.29,.72],[.1,.26]]
     ];
    // Follow pavilions.eaves in wall coordinates. Keep the original
    // hip and skirt meshes, drip beam, ridge and odd-station battens.
    const ridge=hip.b[2]/2-.85*hip.b[3]/2
    for(let q=0;q<4;q++){
      const half=outer.b[q%2?3:2]/2
      const n=compactGraphics?8:Math.min(96,Math.ceil(half*3.1)),k=compactGraphics?3:6
      const theta=outer.b[4]-a-q*Math.PI/2
      const ux=Math.cos(theta),uz=Math.sin(theta)
      const project=([x,y,z],u,h,v)=>[x+u*ux-v*uz,y+h,z+u*uz+v*ux]
      function station(t,r){
        const [x,z]=corner(outer.b,q,t)
        const [u,v]=upper?corner([hip.b[0],hip.b[1],ridge*2,0,hip.b[4]],q,t):corner(core.b,q,t)
        return [x+(u-x)*r,level+rise*(r+r*r)/2+lift*t**6*(1-r),z+(v-z)*r]
      }
      // Linear interpolation at the exact slope mesh rows. At the
      // flared tips this keeps the runs seated on the polygonal skin.
      function surface(t,j){
        const p=(1+t)*n/2,i=Math.min(n-1,Math.floor(p))
        const l=station(i*2/n-1,j/k),r=station((i+1)*2/n-1,j/k)
        return l.map((x,b)=>x+(r[b]-x)*(p-i))
      }
      // Recover the 487 profiles without replacing either shared
      // pavilion renderer. One run per hip, starting on its lifted end.
      const start=station(-1,0),end=station(-1,1)
      const dx=start[0]-end[0],dz=start[2]-end[2],length=Math.hypot(dx,dz)
      const pitch=Math.min(.82,length*.076),yaw=Math.atan2(-dz,dx)
      function ceramic(path,o,angle,width,t,scale=1){
        const shape=new T.Shape(path.map(([x,h])=>new T.Vector2(x*scale,h*scale)))
        const g=new T.ExtrudeGeometry(shape,{bevelEnabled:false,depth:width*scale})
        g.translate(0,0,-width*scale/2)
        emit(g,t,...o,0,angle)
      }
      function seat(i){
        const t=i*pitch*k/length,j=Math.floor(t)
        const l=station(-1,j/k),r=station(-1,(j+1)/k)
        return l.map((x,b)=>x+(r[b]-x)*(t-j)+(b===1 ? .15 : 0))
      }
      for(let i=0;i<crests.length;i++){
        const o=seat(i+.74),size=pitch/.76
        const part=(path,w,t)=>ceramic(path,o,yaw,w,t,size)
        part([[-.36,-.08],[.36,-.08],[.32,.11],[-.32,.11]],.43,'#b86920')
        part([[-.24,.08],[-.25,.26],[-.34,.45],[-.14,.37],[.04,.32],[.13,.56],
          [.26,.56],[.35,.44],[.21,.41],[.19,.23],[.25,.08],[.1,.08],[.05,.19],[-.11,.19],[-.14,.08]],.26,'#e9a52d')
        part(crests[i],.17,'#ffd15b')
      }
      ceramic([[-.51,-.04],[.41,-.04],[.5,.36],[.31,.34],[.51,.6],[.22,.77],
        [-.3,.96],[-.23,.68],[-.49,.54]],seat(12),yaw,.55,'#e9a52d',upper?1:.75)
      // Fit the jaws over the two existing ridge cores only. Stay
      // below the 35.05 m envelope of taihePlan.
      if(upper&&q%2===0){
        const angle=-theta+Math.PI
        ceramic([[-1.12,-.22],[.62,-.37],[.91,.36],[.83,1.37],[.45,1.51],
          [-.18,1.51],[.21,1.18],[.20,.98],[-.4,1.01],[-.77,.78],[-1.18,.67],
          [-1.14,.37],[-.64,.27],[-.65,.1],[-1.12,.07]],end,angle,.84,'#cf8324')
        ceramic([[-.91,.55],[-.45,.65],[-.36,.87],[-.03,.9],[.16,.52],[.55,.67],
          [.35,.18],[-.23,.12],[-.38,.46]],end,angle,.90,'#ffcb50')
        for(const side of signs){
          const eye=project(end,.29,.65,side*.45)
          emit(new T.SphereGeometry(.108,8,5),'#773d1a',...eye)
        }
      }
      const count=2*n*Math.max(1,Math.round(half/(n*.34)))
      for(let i=1;i<count;i++){
        const t=2*i/count-1
        if(compactGraphics||(i*n)%count!==0||((i*n/count)%2!==1)){
          let previous
          for(let j=0;j<=k;j++){
            // Taper the converging end hips into the ridge core.
            if(upper&&q%2===1&&j===k){
              const tip=surface(t,j)
              const pigment='#dc972a'
              if(!layers.has(pigment))layers.set(pigment,[])
              layers.get(pigment).push(...previous[0],...previous[1],...tip,...previous[1],...previous[2],...tip)
              break
            }
            const mid=surface(t,j),row=[surface(t-.68/count,j),project(mid,0,.102,0),surface(t+.68/count,j)]
            if(previous){
              face('#f4b43d',previous[0],previous[1],row[1],row[0])
              face('#d28a22',previous[1],previous[2],row[2],row[1])
            }
            previous=row
          }
        }
        // Convex round tile mouths sit on the existing .21 drip edge.
        const cap=station(Math.floor((t+1)*5)/5-1,0)
        const tip=station((Math.floor((t+1)*5)+1)/5-1,0)
        const center=cap.map((v,b)=>v+(tip[b]-v)*((t+1)*5%1))
        const point=(j,r,d)=>project(center,r*Math.cos(j*Math.PI/3),-.042+r*Math.sin(j*Math.PI/3),d)
        for(let j=0;j<6;j++){
          face('#bf7320',point(j,.133,.135),point(j+1,.133,.135),point(j+1,.133,.246),point(j,.133,.246))
          face('#f9cb5d',point(j,.133,.246),point(j+1,.133,.246),point(j+1,.091,.262),point(j,.091,.262))
        }
        for(let j=1;j<=3;j+=2)
          face('#edab36',point(0,.091,.262),point(j,.091,.262),point(j+1,.091,.262),point(j+2,.091,.262))
      }
    }
    for(let q=0;q<4;q++){
      const bays=q%2?5:11
      const half=outer.b[q%2?3:2]/2
      // r follows the fan of the existing soffit, wall to eave. h is
      // measured down from it. Adjacent faces meet on one corner ray.
      function at(t,r,h){
        const [x,z]=corner(inner.b,q,t),[u,v]=corner(outer.b,q,t)
        return [x+(u-x)*r,level-.075+r*(lift*t**6-.165)-h,z+(v-z)*r]
      }
      // A tapered section between two radial stations. The outer end
      // and underside can carry different painted finishes.
      function arm(t,w,r0,r1,top,bottom,drop,paint,end){
        const l=t-w/half,h=t+w/half
        const A=at(l,r0,top),B=at(h,r0,top),C=at(h,r1,top+drop),D=at(l,r1,top+drop)
        const E=at(l,r0,bottom),F=at(h,r0,bottom),G=at(h,r1,bottom+drop),H=at(l,r1,bottom+drop)
        face(paint,E,F,G,H);face(paint,A,E,H,D);face(paint,B,C,G,F)
        face(end,D,H,G,C);face(paint,A,B,F,E)
        if(top>0)face(paint,A,D,C,B)
      }
      // Painted beam fields below the upper brackets. Frame each surviving
      // gilded bar with two returning scrolls and keep the sign bay clear.
      if(upper){
        const span=inner.b[q%2?3:2],pitch=span/bays
        function panel(x,h,z){
          const [u,v]=corner(inner.b,q,2*x/span)
          const [X,Z]=corner(inner.b,q,0)
          const [R,S]=corner(inner.b,q,2/span)
          return [u-z*(S-Z),level-1.51+h,v+z*(R-X)]
        }
        for(let i=0;i<bays;i++){
          if(q===0&&i===(bays-1)/2)continue
          const mid=(i+.5)*pitch-span/2
          function band(coords,w,z,colour){
            for(let j=1;j<coords.length;j++){
              const [l,h]=coords[j-1],[r,k]=coords[j]
              const x=mid+l*pitch,y=mid+r*pitch
              const f=w/Math.hypot(x-y,h-k),dx=(k-h)*f,dy=(x-y)*f
              face(colour,panel(x+dx,h+dy,z),panel(y+dx,k+dy,z),
                panel(y-dx,k-dy,z),panel(x-dx,h-dy,z))
            }
          }
          for(const side of signs){
            const line=[[-.44,.18],[-.33,.61],[-.22,.61],[-.16,.37],
              [0,.63],[.16,.37],[.22,.61],[.33,.61],[.44,.18]]
            const contour=line.map(([x,y])=>[x,y*side])
            band(contour,.113,.401,jade)
            band(contour,.032,.409,gold)
            const curl=[[.04,.16],[.13,.27],[.22,.16],[.297,.31],[.26,.44],[.22,.34]]
            band(curl.map(([x,y])=>[x*side,y*side]),.049,.425,'#e9c271')
          }
          // Faceted boss over the beam centre and narrow blue centre.
          for(let j=0;j<12;j++){
            const arc=(i,r,z)=>panel(mid+r*Math.cos(i*Math.PI/6),r*Math.sin(i*Math.PI/6),z)
            face('#b97732',arc(j,.318,.394),arc(j+1,.318,.394),arc(j+1,.318,.487),arc(j,.318,.487))
            face(j%2?gold:'#f7d989',arc(j,.318,.487),arc(j+1,.318,.487),
              arc(j+1,.154,.536),arc(j,.154,.536))
            face(jade,arc(j,.154,.536),arc(j+1,.154,.536),arc(j+1,.005,.546),arc(j,.005,.546))
          }
        }
      }
      // Continuous upturned edge boards with a narrow gilt moulding.
      const count=bays*4
      for(let i=0;i<count;i++){
        const l=2*i/count-1,r=2*(i+1)/count-1
        const strip=(depth,lo,hi,paint)=>face(paint,at(l,depth,lo),at(r,depth,lo),
          at(r,depth,hi),at(l,depth,hi))
        strip(.976,-.04,.15,vermilion)
        strip(.976,.15,.205,gold)
        strip(.976,.205,.38,jade)
        strip(.858,0,.38,blue)
        face(vermilion,at(l,.858,.38),at(r,.858,.38),at(r,.976,.38),at(l,.976,.38))
        for(let j=0;j<3;j++){
          const t=l+(r-l)*(j+.5)/3
          arm(t,.091,.57,.963,-.018,.17,.36,blue,light)
        }
      }
      // Graduated projecting arms and transverse saddles. Keep the
      // column-top arms wider than the sets between them.
      const stations=bays*(upper?3:4)
      for(let i=1;i<stations;i++){
        const t=2*i/stations-1
        const onPost=i%(upper?3:4)===0
        const width=Math.min(half/stations*.88,onPost ? .64:.49)
        if(upper&&q===0&&Math.abs(t)*half<1.1)continue
        const root=upper ? .07:.36
        arm(t,width*.32,root,.69,.19,.47,.32,vermilion,gold)
        arm(t,width*.61,.46,.62,.5,.72,.015,blue,blue)
        arm(t,width*.23,.52,.873,.51,.72,.2,jade,gold)
        arm(t,width,.71,.815,.22,.49,.034,blue,jade)
        arm(t,width*.28,.76,.907,.18,.4,.29,vermilion,light)
        for(const sign of signs){
          const seat=t+sign*width*.72/half
          arm(seat,.094,.686,.834,-.03,.225,.025,jade,gold)
        }
      }
      // One swept corner beam per hip, rather than one per adjoining face.
      const step=.22/half,next=.22/(outer.b[q%2?2:3]/2)
      const start=at(1-step,.08,.43),tip=at(1-step,.99,.71)
      const flank=(r,h)=>{
        const [x,z]=corner(inner.b,(q+1)%4,-1+next)
        const [u,v]=corner(outer.b,(q+1)%4,-1+next)
        return [x+(u-x)*r,level-.075+r*(lift*(1-next)**6-.165)-h,z+(v-z)*r]
      }
      const right=flank(.99,.71),back=flank(.08,.43)
      face(vermilion,start,tip,right,back)
      face(blue,start,at(1-step,.08,0),at(1-step,.99,0),tip)
      face(blue,right,flank(.99,0),flank(.08,0),back)
      face(gold,tip,at(1-step,.99,0),flank(.99,0),right)
    }
  }
  // Palace Museum 236465. Use the existing taiheBays grid in the
  // lower wall frame. No extra skin across any opening or roof.
  for(let q=0;q<4;q++){
    const count=q%2?5:11,span=wall.b[q%2?3:2],bay=span/count
    const depth=wall.b[q%2?2:3]/2
    const sill=plinth.y[1]+.42,head=wall.y[1]-2.36
    const split=sill+(head-sill)*.38,dy=(head-split)/5
    const width=bay-.97,cell=width/8
    const pt=(u,h,v)=>{
      const z=depth+v
      return q===0?[u,h,z]:q===1?[z,h,-u]:q===2?[-u,h,-z]:[-z,h,u]
    }
    // Mitred relief with both feet on the supporting face.
    function bead(path,z,r,projection,shade,lit){
      let last
      for(let i=0;i<path.length;i++){
        const [x,h]=path[i],l=path[Math.max(i-1,0)],b=path[Math.min(i+1,path.length-1)]
        const dx=b[0]-l[0],dh=b[1]-l[1],f=r/Math.hypot(dx,dh)
        const row=[pt(x+dh*f,h-dx*f,z),pt(x,h,z+projection),pt(x-dh*f,h+dx*f,z)]
        if(last){
          face(shade,last[0],row[0],row[1],last[1])
          face(lit,last[1],row[1],row[2],last[2])
        }
        last=row
      }
    }
    for(let i=0;i<count;i++){
      const mid=(i+.5)*bay-span/2
      // Each lower painted field projects to .83. Keep the existing
      // gilt bar (.89) and carry the scroll back on either side of it.
      for(const hand of signs){
        const wing=(path,r)=>bead(path.map(([u,v])=>[mid+hand*bay*u,head+.48+v]),
          .83,r,.026,'#b56b27','#f3ce6a')
        wing([[.05,.126],[.164,.126],[.197,.055],[.237,.113],
          [.265,.06],[.259,-.07],[.214,-.112],[.202,-.017],[.23,.018]],.023)
        wing([[.055,-.145],[.13,-.145],[.17,-.096]],.019)
      }
      if(q===0&&i===5)continue
      // Stop short of the horizontal rails and outer rebate. The
      // vertical muntins project from .165 through .255.
      for(let j=0;j<8;j++)for(let k=0;k<5;k++){
        const u=mid+(j-3.5)*cell,h=split+(k+.5)*dy
        const l=u-cell/2+(j===0 ? .113:.032),b=u+cell/2-(j===7 ? .113:.032)
        const top=h+dy/2-(k===4 ? .12:.045),bottom=h-dy/2+(k===0 ? .12:.045)
        bead([[l,h],[u,top],[b,h],[u,bottom],[l,h]],.18,.028,.042,'#8d3020','#cc6333')
      }
      // Four raised panels per closed bay. The red timber on
      // taiheBays is .152 + .035 deep. Leave its gilt boss exposed.
      for(let j=0;j<4;j++){
        const u=mid+(j-1.5)*width/4
        const scale=.20*width,h=(split+sill)/2
        const path=(points,r,base,cap)=>bead(points.map(([x,v])=>[u+x*scale,h+v]),
          .187,r,.032,base,cap)
        for(const s of signs){
          const x=u+s*(scale/2-.06)
          bead([[x,h-1.44],[x,h+1.44]],.187,.024,.025,'#812b1b','#e99440')
          const v=h+s*1.44
          bead([[u-scale/2+.06,v],[u+scale/2-.06,v]],.187,.024,.025,'#812b1b','#e99440')
        }
        // Cloud dragon in the long field, with high points in gilt.
        path([[-.28,-.88],[-.16,-.68],[.20,-.57],[.26,-.34],
          [.14,-.19],[-.19,-.05],[-.24,.16],[-.07,.34],
          [.15,.38],[.24,.57],[.13,.76],[-.05,.8],[-.15,.71],
          [-.11,.60],[.02,.61]],.061,'#85291b','#edaa4b')
        path([[.17,.68],[.30,.91],[.23,1.03]],.028,ochre,gold)
        path([[-.12,.72],[-.29,.92],[-.21,.97]],.024,ochre,gold)
        path([[-.17,-.32],[-.31,-.22],[-.24,-.15]],.027,ochre,gold)
        path([[-.3,-1.14],[-.12,-1.05],[.18,-1.17],[.3,-1.06],
          [.24,-.92],[.11,-.96],[.14,-1.02]],.035,'#82291c','#e9a34e')
        // Gilt leaf at the existing joint, confined to the boss.
        for(const s of signs)bead([[u,split-.435],[u+s*.053,split-.49],
          [u,split-.545]],.24,.014,.017,'#995025','#ffe095')
      }
    }
  }
  // Existing central plaque in taiheFrieze. Two supports run from
  // the central blue field to the back of its projecting gold frame.
  const top=core.y[1]
  const axis=core.b[4]-a
  const mount=(x,h,d)=>{
    const [u,v]=corner(core.b,0,2*x/core.b[2])
    return [u-Math.sin(axis)*d,top-1.55+h,v+Math.cos(axis)*d]
  }
  for(const k of signs){
    const l=k*.68-.08,r=k*.68+.08
    for(const [b,t] of [[-.68,-.065],[.145,.78]]){
      face(dark,mount(l,b,.395),mount(r,b,.395),mount(r,b,.60),mount(l,b,.60))
      face(dark,mount(l,t,.60),mount(r,t,.60),mount(r,t,.395),mount(l,t,.395))
      for(const x of [l,r])face(dark,mount(x,b,.395),mount(x,b,.60),mount(x,t,.60),mount(x,t,.395))
    }
  }
  // 太和殿, top to bottom. Stylised strokes on the existing tablet.
  const glyphs=[
    [[[1,3.4],[9,3.4]],[[5.2,.5],[5,3.8],[4,6.3],[2.8,7.9],[.6,9.4]],
      [[5.3,3.6],[6.3,6.1],[8,8.3],[9.5,9.2]],[[4.1,7.5],[5.6,9.3]]],
    [[[4.4,.7],[2.9,1.3],[.7,1.6]],[[.4,3.9],[5.2,3.9]],[[3,1.35],[3,9.7]],
      [[2.9,4.1],[1.8,6.3],[.2,8]],[[3.2,4.8],[4.9,6.5]],
      [[5.9,2.3],[5.9,9]],[[5.9,2.3],[9,2.3],[9,8.9]],[[5.9,8.2],[9,8.2]]],
    [[[1.3,.8],[1.3,5.8],[1,7.8],[.3,9.4]],[[1.3,.8],[5,.8],[5,2.6],[1.3,2.6]],
      [[2.6,3.2],[2.6,6.7]],[[4.3,3.2],[4.3,6.7]],[[1.5,4.5],[5.4,4.5]],
      [[1.3,6.8],[5.5,6.8]],[[2.8,7.5],[1.6,9.4]],[[4,7.5],[5,8.8]],
      [[5.6,4],[6.6,2.5],[6.6,.8],[8.6,.8],[8.6,3.4],[9.9,3.4]],
      [[5.7,4.9],[9.1,4.9],[8.3,6.9],[7,8.3],[5.5,9.6]],
      [[6.2,5.1],[7.2,7.2],[8.6,8.8],[9.9,9.6]]]
  ]
  glyphs.forEach((paths,i)=>{
    for(const path of paths){
      let prior
      for(let j=0;j<path.length;j++){
        const [u,v]=path[j],l=path[Math.max(0,j-1)],r=path[Math.min(path.length-1,j+1)]
        const dx=r[0]-l[0],dy=l[1]-r[1],m=(i===2 ? .023:.034)/Math.hypot(dx,dy)
        const x=(u-5)*.084,h=(1-i)*.90+(5-v)*.081
        const row=[mount(x+dy*m,h-dx*m,1.005),mount(x,h,1.043),mount(x-dy*m,h+dx*m,1.005)]
        if(prior){
          face('#d99a36',prior[0],row[0],row[1],prior[1])
          face('#ffe08a',prior[1],row[1],row[2],prior[2])
        }
        prior=row
      }
    }
  })
  for(const [paint,vertices] of layers){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    emit(g,paint)
  }
}

// Room fittings seen through the opening stay in the pavilion batch at
// every distance. Their local origin is the centre of the hall floor.
export function taiheSightline({gap,front,base,head,rail,rings},kit){
  if(Array.isArray(rings)&&rings.length===5)eaveTimber({rings},kit)
  const {box,drum,T,emit}=kit
  const slab=(x,z,w,d,y,h,t)=>box(x,base+y+h/2,z,w,h,d,t)
  const post=(x,z,lo,hi,r,t,color)=>drum(x,z,base+lo,base+hi,r,t,color,12)
  const ceiling=head-base
  // Palace Museum 236465. Burnished dark brick and six 1 m diameter
  // gilded shafts. Two tones trace a winding relief in the existing batch.
  // https://commons.wikimedia.org/wiki/File:DragonThroneHallofSupremeHarmony.jpg
  // Pattern, pitch and brick module are approximations.
  const depth=2*front-1.45
  const breadth=rings[1].b[2]-1.45
  slab(0,0,breadth,depth,0,.034,'#463a32')
  for(const k of signs){
    slab(k*(breadth/2-.005),0,.01,depth,.034,.011,'#292625')
    slab(0,k*(depth/2-.005),breadth-.02,.01,.034,.011,'#292625')
  }
  taihePaving(breadth-.02,depth-.02,base+.045,{T,emit},['#403831','#493e35','#453c36','#292625'],.75)
  const light=[],shade=[]
  function relief(x,z,k,phase){
    const point=(t,q,r)=>{
      const a=phase+k*(t*12.57+.48*Math.sin(t*25))+q
      return [x+r*Math.cos(a),base+.72+t*(ceiling-1.76),z+r*Math.sin(a)]
    }
    for(let i=0;i<96;i++){
      const l=i/96,h=(i+1)/96
      for(const side of signs){
        const dst=side===1?light:shade
        const a=point(l,side*.19,.499),b=point(h,side*.19,.499)
        const m=point(l,0,.543),n=point(h,0,.543)
        dst.push(...a,...b,...n,...a,...n,...m)
      }
    }
  }
  slab(0,9.375,3.64,13.25,.045,.026,'#9a6039')
  for(const k of signs){
    slab(k*1.66,9.375,.11,13.25,.071,.014,gold)
    for(let j=0;j<3;j++){
      const z=rows[j],x=k*stations[0]
      post(x,z,.045,.35,.68,.62,'#746b58')
      post(x,z,.35,.58,.55,.51,gold)
      drum(x,z,base+.58,head-.85,.5,.5,'#b57624',24)
      relief(x,z,k,j*1.2)
      post(x,z,ceiling-.44,j===2?ceiling-.39:ceiling,.56,.6,gold)
      slab(x,z,1.52,1.25,ceiling-.85,.41,teal)
    }
    slab(k*(gap/2-.25),front-.22,.09,.64,.42,ceiling-.42,gold)
    for(let i=0;i<9;i++)slab(k*(gap/2-.15),front+.045,.16,.09,.68+i*.88,.16,gold)
  }
  for(const [vertices,t] of [[light,'#ffd473'],[shade,'#dc9832']]){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    emit(g,t)
  }
  for(const [x,z] of gatePosts(gap,rail))post(x,z,1.24,1.34,.1,.06,gold)
  // Twelve by six grid, including the existing 32 perimeter posts.
  // Keep the six dragon shafts clear of the dais and tread nosings.
  for(const k of signs){
    for(const u of stations)for(const z of rows){
      if(u===stations[0]&&z!==rows[3])continue
      const x=k*u
      post(x,z,tileY,.35,.68,.62,'#746b58')
      post(x,z,.35,.51,.53,.49,ochre)
      post(x,z,.51,ceiling-.91,.465,.42,'#993224')
      post(x,z,ceiling-.91,ceiling-.78,.47,.5,gold)
      slab(x,z,1.19,1.12,ceiling-.78,.22,teal)
      slab(x,z,1.59,1.22,ceiling-.56,.17,'#233f5d')
      slab(x,z,1.38,1.08,ceiling-.39,.39,teal)
    }
    // Service storage placed against the back wall beyond the column runs.
    const x=k*cabinetX
    slab(x,-14.7,3.28,1.1,tileY,.18,dark)
    slab(x,-14.7,3.15,1.03,.225,1.995,red)
    slab(x,-14.7,3.35,1.16,2.22,.13,dark)
    for(let j=-1;j<=1;j++){
      const u=x+j*1.02
      slab(u,-14.15,.97,.07,.32,1.81,dark)
      slab(u,-14.10,.85,.03,.41,1.63,red)
      slab(u+.29,-14.06,.09,.05,1.08,.18,gold)
    }
  }
  // Exposed inner sides of the two secured panels.
  for(const k of signs){
    const x=k*(gap/2-.14)
    for(const h of [.54,1.95,2.24,6.9,8.45])
      slab(x-k*.167,front-1,.054,1.94,h,.12,ochre)
    for(let i=0;i<8;i++)slab(x-k*.159,front-.18-i*.23,.038,.035,2.37,4.51,gold)
    for(let i=0;i<9;i++)slab(x-k*.19,front-1,.024,1.88,2.49+i*.51,.044,red)
    slab(x-k*.174,front-.48,.068,.26,1.3,.28,gold)
  }
  for(let i=-3;i<=3;i++){
    slab(0,i*4,breadth,.47,ceiling-.39,.39,teal)
    slab(0,i*4+.24,breadth,.05,ceiling-.36,.07,gold)
    for(let j=-5;j<=5;j++){
      const x=j*5.15
      slab(x,i*4-.252,3.76,.034,ceiling-.32,.22,'#173850')
      slab(x,i*4-.279,2.8,.02,ceiling-.237,.05,gold)
    }
  }
  // Pendant over the throne. Faceted octagonal rings and a coiled
  // dragon below the beam grid. Projection and colours are estimates.
  const orb=(x,h,z,w,r,d,t)=>emit(new T.SphereGeometry(1,12,7).scale(w,r,d),t,x,base+h,z)
  for(let i=0;i<4;i++){
    const r=2.64-i*.32
    drum(0,-2.85,head-.54-i*.15,head-.39-i*.15,r-.11,r,i%2?gold:teal,8)
  }
  for(let i=0;i<35;i++){
    const a=i*.285,r=1.32-i*.029
    orb(r*Math.sin(a),ceiling-1.02-i*.009,-2.85+r*Math.cos(a),.235,.174,.231,i%3?gold:ochre)
  }
  orb(0,ceiling-1.42,-3.16,.36,.26,.34,ochre)
  for(const k of signs)orb(k*.17,ceiling-1.56,-3.01,.054,.055,.055,'#352319')
  orb(0,ceiling-1.82,-3.11,.19,.19,.19,'#eee0b6')
  // Raised dais with flanking stair carpets and a central decorated panel.
  slab(0,-3.6,10,6.4,.045,1.36,ochre)
  for(let i=0;i<7;i++){
    const z=pitchZ(i),h=(i+1)*stepRise
    slab(0,z,9.85,.45,.045,h,'#835033')
    for(const k of signs)slab(k*2.85,z,1.78,.45,h+.045,.03,'#b83b22')
    slab(0,z,3.48,.45,h+.045,.03,i%2?gold:teal)
  }
  for(const k of signs)for(const x of reliefPosts){
    post(k*x,3.16,.045,.34,.39,.28,ochre)
    post(k*x,3.16,.34,1.84,.14,.09,gold)
    post(k*x,3.16,1.84,2.18,.32,.22,'#63988a')
    post(k*x,3.16,2.18,2.4,.29,.04,gold)
    // Small gilt pavilion roofs and finials over the incense stands.
    if(x===reliefPosts[0]){
      for(const i of signs)for(const j of signs)
        post(k*x+i*.19,3.16+j*.19,1.84,2.16,.025,.024,gold)
      drum(k*x,3.16,base+2.16,base+2.36,.38,.095,teal,6)
      orb(k*x,2.42,3.16,.068,.08,.068,gold)
    }else{
      // A curved neck rises in front of the covered vessel.
      for(let i=0;i<10;i++)orb(k*x,1.94+i*.046,3.42+.067*Math.sin(i*.6),.042,.06,.044,gold)
      orb(k*x,2.36,3.39,.073,.069,.096,gold)
      orb(k*x,2.34,3.26,.024,.025,.092,ochre)
    }
  }
  // Paired elephant and luduan silhouettes. The two outer pairs
  // leave the carpeted stair and both side aisles open.
  for(const k of signs)for(const u of [6.95,9.55]){
    const x=k*u,z=4.55,elephant=u>8
    slab(x,z,1.16,1.16,tileY,.115,dark)
    slab(x,z,1.08,1.08,.16,.08,gold)
    for(const i of signs)for(const j of signs)
      post(x+i*.23,z+j*.24,.24,.82,.105,.128,ochre)
    orb(x,.96,z,.43,.43,.48,gold)
    orb(x,1.23,z+.31,.31,.33,.29,ochre)
    for(const j of signs){
      orb(x+j*.31,1.27,z+.24,.137,elephant ? .25 : .12,.13,gold)
      orb(x+j*.133,1.31,z+.562,.039,.04,.036,'#31221e')
    }
    if(elephant){
      for(let i=0;i<10;i++)orb(x+k*.11*Math.sin(i*.52),1.19-.065*i,z+.565,.078,.092,.086,gold)
      slab(x,z-.1,.68,.5,1.31,.06,teal)
      post(x,z-.1,1.37,1.57,.17,.115,gold)
      orb(x,1.67,z-.1,.17,.16,.17,'#4f908a')
      post(x,z-.1,1.8,1.98,.081,.118,gold)
    }else{
      post(x,z+.31,1.52,1.93,.102,.008,gold)
      for(let i=0;i<5;i++)orb(x,1.39,z+.06-.11*i,.12,.126,.096,teal)
    }
  }
  // Gilded screen, seat and crest, visible from the centre of the rail.
  for(let i=-3;i<=3;i++){
    const h=4.62-Math.abs(i)*.42,z=-5.4+Math.abs(i)*.42
    slab(i*1.16,z,1.16,.33,1.405,h,ochre)
    slab(i*1.16,z+.19,1.01,.1,1.62,h-.48,gold)
    slab(i*1.16,z+.26,.77,.06,1.86,h-.92,'#a55c22')
    post(i*1.16,z,h+1.4,h+1.7,.29,.09,gold)
  }
  // Palace Museum https://young.dpm.org.cn/info/305
  // Seat width 1.585, seat height .49, overall 1.725, footrest .30 m.
  // https://img.dpm.org.cn/Uploads/Picture/dc/1606%5B1024%5D.jpg
  // https://img.dpm.org.cn/Uploads/Picture/dc/14498.jpg
  // Approximate depths, scrolls and relief. All fittings stay behind the rail.
  const dais=1.405,seatZ=-2.85,bright='#ffdb78',bronze='#82401b',reed='#ce8127'
  function carving(points,r,t){
    const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,base+dais+y,z)))
    emit(new T.TubeGeometry(path,points.length*2,r,5,false),t)
  }
  function bead(x,y,z,w,h,d,t){
    emit(new T.SphereGeometry(1,8,5).scale(w,h,d),t,x,base+dais+y,z)
  }
  // Layered waist, projecting mouldings and a line of gilt bosses.
  for(const [w,d,y,h,t] of [
    [1.57,1.07,0,.075,reed],[1.5,1,.075,.055,bright],
    [1.39,.94,.13,.16,bronze],[1.49,1,.29,.07,gold],
    [1.585,1.09,.36,.07,reed],[1.585,1.09,.43,.06,bright]
  ])slab(0,seatZ,w,d,dais+y,h,t)
  for(let i=-5;i<=5;i++)bead(i*.12,.21,seatZ+.47,.042,.059,.027,gold)
  const backZ=seatZ-.46
  slab(0,backZ,1.32,.12,dais+.49,.76,reed)
  slab(0,backZ+.07,.88,.04,dais+.61,.61,bronze)
  slab(0,backZ,.85,.14,dais+1.25,.19,gold)
  for(const k of signs){
    // Swept chair rail falls from the crown around the open arm.
    carving([[0,1.53,backZ],[k*.36,1.46,backZ],[k*.64,1.24,backZ],
      [k*.73,1.06,seatZ-.23],[k*.73,.9,seatZ+.19],[k*.71,.87,seatZ+.42],
      [k*.69,.77,seatZ+.45],[k*.69,.74,seatZ+.38]],.065,gold)
    for(const [z,h] of [[-.29,1.12],[.04,.95],[.38,.86]])
      post(k*.69,seatZ+z,dais+.49,dais+h,.046,.037,reed)
    carving([[k*.05,.75,backZ+.1],[k*.32,.83,backZ+.1],
      [k*.23,1.1,backZ+.1],[k*.1,.99,backZ+.1],[k*.18,.91,backZ+.1]],.032,bright)
  }
  // Central mask and six opposed pairs along the chair ring. Small
  // carvings read as silhouettes from the south viewing threshold.
  function dragon(x,y,z,r){
    bead(x,y,z,r,r*.81,r*.84,reed)
    for(const k of signs){
      bead(x+k*r*.49,y+r*.16,z+r*.62,r*.32,r*.21,r*.23,bronze)
      bead(x+k*r*.68,y+r*.66,z,r*.19,r*.59,r*.24,bright)
    }
    bead(x,y-r*.33,z+r*.71,r*.63,r*.32,r*.38,bright)
  }
  dragon(0,1.55,backZ+.04,.14)
  for(const k of signs)for(const [x,y,z] of [
    [.21,1.51,-.46],[.42,1.43,-.46],[.61,1.27,-.46],
    [.73,1.07,-.23],[.73,.94,.07],[.71,.86,.41]
  ])dragon(k*x,y,seatZ+z,.078)
  slab(0,-1.98,1.27,.55,dais,.07,reed)
  slab(0,-1.98,1.14,.46,dais+.07,.15,bronze)
  slab(0,-1.98,1.3,.58,dais+.22,.08,gold)
  // Enrich the seven existing screen leaves. Each cloud scroll sits
  // on its own stepped panel, never across the return to its neighbour.
  for(let i=-3;i<=3;i++){
    const x=i*1.16,z=-5.4+Math.abs(i)*.42+.29,h=4.62-Math.abs(i)*.42
    const mid=.455+(h-.92)/2
    for(const k of signs){
      slab(x+k*.36,z,.034,.04,1.89,h-.98,bright)
      carving([[x,mid+k*.2,z],[x+k*.25,mid+k*.47,z],
        [x-k*.17,mid+k*.74,z],[x-k*.2,mid+k*.98,z],
        [x+k*.11,mid+k*.96,z],[x+k*.05,mid+k*.79,z]],.042,gold)
    }
    bead(x,mid,z,.23,.27,.065,reed)
    dragon(x,mid,z+.045,.145)
    slab(x,z,1.03,.095,1.405+h-.24,.078,bright)
  }
  for(const k of signs){
    slab(k*7,-12,3,.35,tileY,6.905,red)
    for(let i=-3;i<=3;i++)slab(k*7+i*.37,-11.77,.09,.11,2,4.77,gold)
  }
}

// Tessellate the exposed marble apron once. The inset joints and stones
// share a top datum with the matching solid. No second walkable surface.
export function taihePaving(w,d,y,{T,emit},palette,pitch){
  const columns=Math.round(w/(pitch||2.2)),rows=Math.round(d/(pitch||1.35))
  const sw=w/columns,sd=d/rows
  const faces=[[],[],[],[]]
  function rect(group,x,z,u,v){
    faces[group].push(x,y,z,x,y,v,u,y,z,u,y,z,x,y,v,u,y,v)
  }
  for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
    const x=i*sw-w/2,z=j*sd-d/2
    rect((i*7+j*5+i*j)%3,x,z,x+sw-.023,z+sd-.023)
    rect(3,x+sw-.023,z,x+sw,z+sd)
    rect(3,x,z+sd-.023,x+sw-.023,z+sd)
  }
  const colors=palette||['#d1caba','#cbc3b4','#d5ccbc','#9e9584']
  faces.forEach((data,i)=>{
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(data,3))
    emit(g,colors[i])
  })
}
