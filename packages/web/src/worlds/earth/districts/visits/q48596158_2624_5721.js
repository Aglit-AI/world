import {apply as registerPlayfield} from './zzregrade_2624_5721.js'
import {installLifts} from '../libraryLifts.js'
import {addBench} from '../../benches.js'
// Amazon Spheres, 2111 Seventh Avenue. Local X east, Z south, metres.
// OSM via OpenFreeMap 20261220, ways/relations 490586222,398816077,491817111.
// https://www.mka.com/projects/amazon-in-the-regrade-the-spheres/
// https://www.seattlespheres.com/
// Fitted sections and planting. No assumed access through the office perimeter.
import {G} from '../../../../core.js'
import {t} from '../../../../i18n.js'
import {bindVisitSlab} from '../terrain.js'
import {handmade} from '../handmade.js'

// USGS WA_KingCo_1_2021 EPT apexes 57.9, 53.4, 51.1 m.
// Preserve the measured differences about one estimated plaza datum.
const beds=[[-12.95,-1,2.1,10],[3.55,-3,6.9,4],[-14,15.2,3,1.6],[6,13,5,2],[-8,25,3,1.5],[13,-10,1,3]]
const domes=[
  [-1.35,4.55,19.8,27.4,[-21.1,3.7],[18.4,6.9],[-.1,-15.2]],
  [16.1,-8,15.25,22.9,[31.3,-5.6],[14.8,-23.3],[2.7,-14.4]],
  [-8.25,22.25,12.85,20.6,[-21.1,23],[-9.4,35],[4.3,23.4]]
]

export function apply(data,frame,key,i,j){
  if(i!==2624||j!==5721)return
  const [x,z]=frame.position(47.6157,-122.3395)
  const cells=[...data.cells.values()],houses=cells.flatMap(c=>c.houses)
  const scale=frame.span/1648.9
  const parts=domes.map(d=>houses.find(h=>h.rim&&d.slice(4).every(([a,b])=>
    h.rim[0].some(([u,v])=>Math.hypot(u-x-a*scale,v-z-b*scale)<1))))
  if(parts.some(h=>!h||h.authored||h.protected||h.campusArt||h.model||h.lift))return
  // Use the original exterior arcs, dropping only the two internal chords.
  const [main,north,south]=parts
  const arcs=parts.flatMap(h=>h.rim[0].map((p,i,r)=>[p,r[(i+1)%r.length]]))
    .filter(([a,b])=>Math.hypot(a[0]-b[0],a[1]-b[1])<10)
  const ring=[arcs[0][0]]
  for(let k=0;k<arcs.length;k++){
    const p=ring.at(-1),pair=arcs.find(([a])=>Math.hypot(p[0]-a[0],p[1]-a[1])<.1)
    if(!pair)return
    ring.push(pair[1])
  }
  const last=ring.pop()
  if(Math.hypot(last[0]-ring[0][0],last[1]-ring[0][1])>.1||new Set(ring).size!==arcs.length)return
  for(const c of cells)if(c.houses.includes(north)||c.houses.includes(south))
    c.houses=c.houses.filter(h=>h!==north&&h!==south)
  // SDOT in-service stems along Sixth, Seventh and Lenora. Estimated
  // crown forms and heights. Keep survey-only building passes untouched.
  if(typeof key==='function')for(const [lat,lon,label,kind,height] of [
    [47.615334,-122.339710,"Quercus frainetto 'Schmidt'","tree_round_a",7.3], // TRE-1138727
    [47.615410,-122.339832,"Quercus frainetto 'Schmidt'","tree_round_a",7.3], // TRE-1138728
    [47.615486,-122.339954,"Quercus phellos","tree_round_b",8.1], // TRE-1138729
    [47.615840,-122.339000,"Ulmus 'Frontier'","tree_round_b",7.5], // TRE-1138764
    [47.615891,-122.339084,"Ulmus 'Frontier'","tree_round_b",7.5], // TRE-1138765
    [47.615953,-122.339177,"Ulmus 'Frontier'","tree_round_b",7.8], // TRE-1138766
    [47.616024,-122.339226,"Ulmus 'Frontier'","tree_round_b",7.5], // TRE-1138767
    [47.616044,-122.339344,"Ulmus 'Frontier'","tree_round_b",7.8], // TRE-1138768
    [47.615702,-122.339032,"Styrax japonicus","tree_round_c",3.6], // TRE-1138779
    [47.615640,-122.339118,"Cercidiphyllum japonicum","tree_round_b",8.9], // TRE-1138780
    [47.615571,-122.339197,"Cercidiphyllum japonicum","tree_round_b",8.3], // TRE-1138781
    [47.615509,-122.339291,"Cercidiphyllum japonicum","tree_round_b",8.3], // TRE-1138782
    [47.615434,-122.339378,"Styrax japonicus","tree_round_c",3.6], // TRE-1138783
    [47.615365,-122.339474,"Styrax japonicus","tree_round_c",3.6], // TRE-1138784
  ]){
    const [u,v]=frame.position(lat,lon)
    if(cells.some(cell=>cell.trees?.some(([a,b,type])=>
      type==='mapped'&&(a-u)**2+(b-v)**2<4)))continue
    const k=key(u,v)
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
    data.cells.get(k).trees?.push([u,v,'mapped',{kind,label,height,evergreen:false,footwayRadius:.35}])
  }
  const id='amazon-spheres'
  const outline=ring.map(([u,v])=>[(u-x)/scale,(v-z)/scale])
  const visit=conservatory(x,z,scale,outline,id,value=>{grade=value})
  // Emit one garden per draw copy at the first eligible edge. A subdivided
  // first edge is not guaranteed an elevation callback.
  const rendered=new WeakSet()
  let grade
  Object.assign(main,handmade,{name:'Amazon Spheres',rim:[ring],height:domes[0][3],shape:'flat',
    anchor:{x,z},pitched:false,fittings:null,size:main.size+north.size+south.size,
    campusArt:{id,wall(){},
      outdoorTitleAt(u,v,feet){
        if(!grade||Math.abs(u-x)>40||Math.abs(v-z)>42)return
        const a=(u-x)/scale,c=(v-z)/scale
        const gap=Math.min(...domes.map(([p,q,r])=>Math.hypot(a-p,c-q)-r))
        if(gap>=-.7&&gap<4.8&&Math.abs(feet-grade(u,v))<1.6)return 'Amazon Spheres'
      },
      ...visit.api,
      interior(b,kit){visit.build(b,kit)},
      components:['glass','steel','plants','nest'].map(k=>({id:id+'-'+k,glass:k==='glass',lightSource:false})),
      roof(b){
        // The curved skin replaces the triangulated flat cap. Sample the
        // highest of the three intersecting surfaces for climb contacts.
        b.faces.length=0
        return {clipped:true,height:(u,v)=>b.base+Math.max(...domes.map(([a,c,r,h])=>
          h-r+Math.sqrt(Math.max(0,r*r-((u-x)/scale-a)**2-((v-z)/scale-c)**2))))}
      },
      drawElevation(b,kit){
        if(!rendered.has(kit.parent)){
          rendered.add(kit.parent)
          garden(kit.T,kit.parent,x,b.base,z,scale,outline,visit.sample(kit.parent))
          visit.render(b,kit)
        }
        return true
      }
    }})
  // Legacy visits run before numbered ones. Retry after installing the plaza.
  if(typeof key==='function')registerPlayfield(data,frame,key,i,j)
}

// The 60 directed edges of an icosahedron give a chiral orbit. Intersect
// neighboring bisectors to get the five corners of each steel module.
function panels(T){
  const ico=new T.IcosahedronGeometry(1,0),attr=ico.attributes.position
  const sites=[]
  for(let i=0;i<attr.count;i+=3)for(let j=0;j<3;j++){
    const a=new T.Vector3().fromBufferAttribute(attr,i+j)
    const b=new T.Vector3().fromBufferAttribute(attr,i+(j+1)%3)
    // Snub dodecahedron vertex orbit: the five nearest neighbours have
    // equal chord length. Its spherical dual gives the Catalan steel bays.
    sites.push(a.clone().lerp(b,.379413824).normalize().applyAxisAngle(a,.39956864))
  }
  ico.dispose()
  return sites.map(p=>{
    const planes=sites.filter(q=>q!==p&&q.dot(p)>.48).map(q=>p.clone().sub(q))
    const corners=[]
    for(const a of planes)for(const b of planes){
      const v=a.clone().cross(b).normalize()
      if(v.dot(p)>.8&&planes.every(n=>n.dot(v)>-1e-6)&&!corners.some(c=>c.distanceTo(v)<.001))corners.push(v)
    }
    const u=corners[0].clone().cross(p).normalize(),v=p.clone().cross(u)
    const phase=q=>Math.atan2(q.dot(v),q.dot(u))
    return [p,corners.sort((a,b)=>phase(a)-phase(b))]
  })
}
function garden(T,parent,x,y,z,scale,outline,grade){
  const root=new T.Group()
  root.position.set(x,y,z);root.scale.set(scale,1,scale)
  Object.assign(root.userData,handmade)
  const V=(x,y,z)=>new T.Vector3(x,y,z),tau=2*Math.PI
  const opaque=[],colors=[],glass=[],tints=[],palette=new Map()
  let transmissionAlpha=.26
  function face(a,b,c,color,pane=false){
    if(!palette.has(color))palette.set(color,new T.Color(color))
    const rgb=palette.get(color)
    for(const p of [a,b,c]){
      ;(pane?glass:opaque).push(p.x,p.y,p.z)
      if(pane)tints.push(rgb.r,rgb.g,rgb.b,transmissionAlpha)
      else colors.push(rgb.r,rgb.g,rgb.b)
    }
  }
  function beam(a,b,r,color){
    const d=b.clone().sub(a).normalize()
    const u=d.clone().cross(Math.abs(d.y)>.94?V(1,0,0):V(0,1,0)).setLength(r)
    const v=d.clone().cross(u)
    const corners=[u,v,u.clone().negate(),v.clone().negate()]
    for(let i=0;i<4;i++){
      const p=corners[i],q=corners[(i+1)%4]
      face(a.clone().add(p),a.clone().add(q),b.clone().add(q),color)
      face(a.clone().add(p),b.clone().add(q),b.clone().add(p),color)
    }
  }
  const cells=panels(T),steel=0xe5e8df
  const shells=domes.map(([a,c,r,h])=>({center:V(a,h-r,c),r}))
  for(const shell of shells){
    const {center,r}=shell
    const cuts=[p=>p.y-1.1,...shells.filter(o=>o!==shell).map(o=>p=>
      p.distanceToSquared(o.center)-o.r**2-p.distanceToSquared(center)+r*r)]
    const at=p=>p.clone().setLength(r).add(center)
    const mix=(a,b,t)=>a.clone().lerp(b,t)
    function clip(points,closed,planes=cuts){
      for(const gap of planes){
        const out=[]
        if(!points.length)break
        let prev=closed?points.at(-1):points[0],d=gap(prev)
        for(const p of points){
          const f=gap(p)
          if((d>=0)!==(f>=0))out.push(mix(prev,p,d/(d-f)))
          if(f>=0)out.push(p)
          prev=p;d=f
        }
        points=out
      }
      return points
    }
    // Subtract the west portal from both the steel and the curved panes.
    function cut(points,closed,emit){
      let rest=clip(points,closed)
      if(!rest.length)return
      if(rest.every(p=>p.x>=-16)||rest.every(p=>p.y>=4.4))return emit(rest)
      for(const f of [p=>-16-p.x,p=>4.4-p.y,p=>p.z-4.25,p=>7.55-p.z]){
        const piece=clip(rest,closed,[p=>-f(p)])
        if(piece.length)emit(piece)
        rest=clip(rest,closed,[f])
        if(!rest.length)return
      }
    }
    function rib(a,b,w,color){
      cut([a,b],false,([p,q])=>{
        if(q&&p.distanceTo(q)>.01)beam(p,q,w,color)
      })
    }
    // Exterior white box ribs, shaded returns, and fine secondary stops.
    // Keep the 310 mm total face envelope of the previous primary ribs.
    function section(a,b){
      cut([a,b],false,([p,q])=>{
        if(!q||p.distanceTo(q)<.01)return
        const outward=mix(p,q,.5).sub(center).normalize()
        const side=q.clone().sub(p).cross(outward).setLength(.155)
        const pts=v=>[1,-1].flatMap(k=>[.145,-.155].map(d=>
          v.clone().addScaledVector(side,k).addScaledVector(outward,d)))
        const P=pts(p),Q=pts(q)
        for(const [i,j,color] of [[0,2,steel],[2,3,0x95a29e],[3,1,0xc6cec8],[1,0,0xb8c2bc]]){
          face(P[i],P[j],Q[j],color);face(P[i],Q[j],Q[i],color)
        }
      })
    }
    for(const [pole,ring] of cells)for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length],c=ring[(i+2)%ring.length]
      const point=(j,k)=>at(pole.clone().multiplyScalar(3-j-k).addScaledVector(a,j).addScaledVector(b,k))
      function pane(p,q,s){
        cut([p,q,s],true,poly=>{
          // Faceted sky reflection is strongest on the upward-facing glass.
          // Lower panels stay clear enough to see the planting from Lenora.
          const up=((p.y+q.y+s.y)/3-center.y)/r
          const crown=Math.max(0,Math.min(1,(up-.26)/.46))
          const light=(p.x+q.x+s.x)/3>center.x
          transmissionAlpha=.225+.345*crown+(light ? .018 : 0)
          const tint=crown>.5?(light?0xe2ebf5:0xc9d9e7):(light?0x99bac1:0x88a9b4)
          for(let n=2;n<poly.length;n++)face(poly[0],poly[n-1],poly[n],tint,true)
        })
      }
      for(let j=0;j<3;j++)for(let k=0;k<3-j;k++){
        const p=point(j,k),q=point(j+1,k),s=point(j,k+1)
        pane(p,q,s)
        if(j+k<2)pane(q,point(j+1,k+1),s)
        rib(p,q,.033,0x668188)
        if(j)rib(p,s,.033,0x668188)
        if(j+k<2)rib(q,s,.033,0x668188)
        else {
          // Shared arcs are visited twice, including equal-X meridians.
          const delta=[a.x-b.x,a.y-b.y,a.z-b.z].find(v=>Math.abs(v)>1e-6)
          if(delta<0)section(q,s)
        }
      }
      // The curved shoulders and the straight ribs bound triangular
      // openings. Flare the shoulder ends into the two main members.
      let prev=at(mix(a,b,2/3))
      for(let n=1;n<=5;n++){
        const t=n/5,next=at(mix(mix(mix(a,b,2/3),b,t),mix(b,mix(b,c,1/3),t),t))
        rib(prev,next,(n===1||n===5) ? .143 : .116,steel)
        prev=next
      }
    }
  }
  // Carry the curb around the joined perimeter, including the two valleys.
  // The bottom follows the street. The inner lip meets the glazing ring.
  const footing=outline.map(([a,c])=>{
    const floor=grade?grade(x+a*scale,z+c*scale)-y:0
    const shell=shells.reduce((best,o)=>{
      const gap=t=>Math.abs(Math.hypot(a-t.center.x,c-t.center.z)-t.r)
      return gap(o)<gap(best)?o:best
    })
    const {center,r}=shell
    const inner=V(a-center.x,0,c-center.z).setLength(Math.sqrt(r*r-(1.1-center.y)**2)-.23)
      .add(center).setY(1.1)
    return [V(a,floor-1.2,c),V(a,1.1,c),inner]
  })
  for(let i=0;i<footing.length;i++){
    const [a,b,c]=footing[i],[d,e,f]=footing[(i+1)%footing.length]
    if(b.x< -20&&e.x< -20&&Math.abs((b.z+e.z)/2-5.9)<.6){
      // Retain the curb outside the four-metre plaza ramp.
      for(const [lo,hi,lip,end,other,inner] of [[a,b,c,d,e,f],[d,e,f,a,b,c]]){
        const limit=hi.z<5.9?3.9:7.9
        const t=(limit-hi.z)/(other.z-hi.z)
        if(!(t>0&&t<1))continue
        const foot=lo.clone().lerp(end,t),top=hi.clone().lerp(other,t)
        // Clip the inset edge independently so its slope is preserved.
        const fraction=(limit-lip.z)/(inner.z-lip.z)
        const toe=lip.clone().lerp(inner,Math.max(0,Math.min(1,fraction)))
        face(lo,hi,top,0x516269);face(lo,top,foot,0x516269)
        face(hi,lip,toe,0x98a6a7);face(hi,toe,top,0x98a6a7)
      }
      continue
    }
    face(a,b,e,0x516269);face(a,e,d,0x516269)
    face(b,c,f,0x98a6a7);face(b,f,e,0x98a6a7)
    face(V(-1,1,4),c.clone().setY(1),f.clone().setY(1),0x514431)
    beam(b,e,.095,steel);beam(c,f,.13,steel)
    beam(a,b,.038,0x283f46)
  }
  let state=2021
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  // Local visual models only, not specimen or collection records.
  // https://hardyferns.org/wp-content/uploads/2024/01/Summer-2019.pdf#page=5
  // https://www.seattlespheres.com/plant-press/urban-arboretum-surrounds-spheres-and-amazon
  // https://www.seattlespheres.com/largest-tree-planted
  // All model dimensions are in metres. The conservatory stays green year round.
  const at=(p,u,d,h)=>p.clone().addScaledVector(u,d).add(V(0,h,0))
  const dir=a=>V(Math.cos(a),0,Math.sin(a))
  function blade(p,m,end,side,w,light,dark){
    const l=m.clone().addScaledVector(side,w),r=m.clone().addScaledVector(side,-w)
    face(p,l,m,light);face(l,end,m,light)
    face(p,m,r,dark);face(m,end,r,dark)
  }
  // Pinnate fronds with separate pinnae and an arched rachis. Use the
  // narrower, pendant silhouette against the mesh and upright fans on soil.
  function pinnate(p,r,n,phase,kind){
    const wall=kind==='chain',bronze=kind==='dwarf',tree=kind==='tree'
    for(let i=0;i<n;i++){
      const a=wall?1.57+1.42*Math.sin(i*2.4+phase):phase+i*2.4
      const u=dir(a),v=dir(a+1.571),l=r*(.69+.29*Math.cos(i*7.1+phase))
      const hue=bronze&&i===0?0xac6040:i%2?0x568b43:0x387449
      const tip=t=>at(p,u,l*t*(wall ? .63:.92),l*t*((tree ? .93:1.48)-(wall?2.39:tree?1.16:1.01)*t))
      const steps=tree?9:5
      let start=p
      for(let j=1;j<=steps;j++){
        const t=j/steps,b=tip(t),root=start.clone().lerp(b,.25)
        const width=l*.165*Math.sin((t+.02)*2.88)
        face(start,b,root.clone().addScaledVector(v,.018*l),0x678343)
        for(const side of [-1,1]){
          const q=b.clone().addScaledVector(v,width*side)
          face(root,q,b,side>0?hue:0x27583c)
        }
        if(wall&&j===4&&i%2===0)face(b,at(b,u,.06,.12),at(b,v,.08,.05),0x95bf51)
        start=b
      }
    }
  }
  // Begonia sizemoreae: asymmetric scalloped blades, a pale ring around
  // the dark centre and radiating veins on reddish petioles.
  function begonia(p,r,phase){
    for(let i=0;i<5;i++){
      const a=phase+i*2.4,u=dir(a),v=dir(a+Math.PI/2)
      const l=r*(.73+.19*Math.sin(i+phase)),hub=at(p,u,.32*l,.56*l)
      face(p,hub,hub.clone().addScaledVector(v,.026*l),0x9d493d)
      const leaf=(j,f)=>{
        const t=j*tau/16,c=Math.cos(t),s=Math.sin(t)
        const span=l*f*(j%2 ? .92:1)*(1+.19*s)
        return at(hub,u,span*(.31*c+.19),span*(.08*c-.18*f))
          .addScaledVector(v,span*.31*s)
      }
      for(let j=0;j<16;j++){
        const a=leaf(j,.5),b=leaf(j+1,.5),c=leaf(j,.78),d=leaf(j+1,.78)
        const e=leaf(j,1),f=leaf(j+1,1)
        face(hub,a,b,j%2?0x344e32:0x436239)
        face(a,b,c,0xa9bb87);face(b,d,c,0x9caf78)
        face(c,d,e,0x30513b);face(e,d,f,0x365d3a)
        if(j%2===0)face(hub,e,leaf(j+.24,.61).add(V(0,.003,0)),0xc5c993)
      }
    }
  }
  // Fronds arise in a rosette on the shaggy tongue fern and along a
  // creeping rhizome on Shearer's felt fern.
  function strap(p,r,phase,felt){
    const axis=dir(phase)
    for(let i=0;i<6;i++){
      const a=phase+(felt?(i%2?1:-1)*1.45+.18*i:i*2.4),u=dir(a),v=dir(a+1.571)
      const l=r*(.62+.32*Math.sin(i+phase)**2)
      const root=felt?at(p,axis,(i-2.5)*.072*r,0):p
      const widths=felt?[0,.014,.055,.07,.053,0]:[0,.085,.129,.148,.132,0]
      for(const sign of [-1,1]){
        let mid=root,edge=root
        for(let j=1;j<=5;j++){
          const t=j/5,b=at(root,u,l*t*(felt ? .53:.78),l*t*(1.27-(felt ? .47:.96)*t))
          const q=at(b,v,sign*l*widths[j],-.023*l*Math.sin(t*Math.PI))
          const hue=felt?(sign>0?0x758347:0x526732):(sign>0?0x4c904b:0x307049)
          if(j>1)face(mid,edge,q,hue)
          if(j<5)face(mid,q,b,hue)
          if(!felt&&j<5)face(q,at(q,v,.016*l*sign,.027*l),q.clone().lerp(edge,.12),0xb49557)
          mid=b;edge=q
        }
      }
    }
  }
  function simple(p,r,phase,type){
    const silver=type==='brake',blue=type==='blue'
    for(let i=0;i<6;i++){
      const a=silver||blue?1.57+1.42*Math.sin(i*2.4+phase):phase+i*2.4
      const u=dir(a),v=dir(a+1.57),l=r*(.65+.29*Math.sin(i+phase))
      const m=at(p,u,.43*l,.63*l),tip=at(p,u,.83*l,(blue?-.04:.35)*l)
      const w=l*(silver ? .075:.13)
      const color=blue?0x568d83:0x39734b
      blade(p,m,tip,v,w,color,blue?0x376c68:0x254633)
      if(silver){
        const ridge=m.clone().add(V(0,.006,0))
        const lo=p.clone().lerp(ridge,.1),hi=ridge.clone().lerp(tip,.98)
        blade(lo,ridge,hi,v,w*.31,0xb3d7a3,0x86b48b)
      }
      if(blue||silver)for(const side of [-1,1])for(let j=0;j<(blue?3:1);j++){
        const t=.15+j*.23
        face(p.clone().lerp(m,t),m.clone().addScaledVector(v,l*side*.28).addScaledVector(u,t*l*.55),m,color)
      }
    }
  }
  const models=new Map([
    ['Woodwardia orientalis',(p,r,a)=>pinnate(p,r,4,a,'chain')],
    ['Phlebodium aureum',(p,r,a)=>simple(p,r,a,'blue')],
    ['Pteris cretica',(p,r,a)=>simple(p,r,a,'brake')],
    ['Begonia sizemoreae',begonia],
    ['Elaphoglossum crinitum',(p,r,a)=>strap(p,r,a,false)],
    ['Blechnum brasiliense',(p,r,a)=>pinnate(p,r,6,a,'dwarf')],
    ['Blechnum chilense',(p,r,a)=>pinnate(p,r,6,a,'hard')],
    ['Pyrrosia sheareri',(p,r,a)=>strap(p,r,a,true)],
    ['Dicksonia antarctica',treeFern],['Cyathea cooperi',treeFern],
    ['Pseudopanax ferox',lancewood],['Ficus rubiginosa',fig]
  ])
  function plant(name,p,r,a){models.get(name)(p,r,a,name)}
  function treeFern(p,h,a,name){
    const outside=name==='Dicksonia antarctica',top=at(p,dir(a),.06,h)
    beam(p,top,outside ? .24:.155,0x58412c)
    for(let i=0;i<7;i++){
      const d=dir(a+i*.898)
      face(at(top,d,.18,0),at(top,d,.31,-.4),at(top,dir(a+i*.898+.7),.15,-.09),0x735034)
    }
    pinnate(top,outside?1.55:Math.min(2,h*.66),12,a,'tree')
  }
  function lancewood(p,h,a){
    const top=at(p,dir(a),.08,h)
    beam(p,top,.042,0x635339)
    for(let i=0;i<21;i++){
      const u=dir(i*2.4),v=dir(i*2.4+1.57),b=at(top,u,0,-i*.052)
      const m=at(b,u,.26,-.19),tip=at(b,u,.48,-.67)
      blade(b,m,tip,v,.029,0x745836,0x4a512c)
      for(let j=0;j<5;j++){
        const q=m.clone().lerp(tip,j/6)
        face(q,q.clone().addScaledVector(v,j%2 ? .047:-.047),q.clone().lerp(tip,.15),0x968044)
      }
    }
  }
  function fig(p,r,phase){
    for(let j=0;j<7;j++){
      const a=phase+j*2.4,u=dir(a),end=at(p,u,r*.83,(.55-.15*j)*r)
      beam(p,end,.033,0x776047)
      for(let n=0;n<8;n++){
        const b=p.clone().lerp(end,.22+n*.105),angle=a+(n%2?1:-1)*.92
        const d=dir(angle),v=dir(angle+1.57)
        blade(b,at(b,d,.135,.065),at(b,d,.27,-.028),v,.079,n%2?0x386944:0x5a8744,0x685331)
      }
    }
  }
  for(const {center,r} of shells){
    for(let i=0;i<100;i++){
      const t=rand()*tau,d=Math.sqrt(rand())*(r-2.9)
      const p=V(center.x+d*Math.cos(t),1,center.z+d*Math.sin(t))
      if((p.x> -12.5&&p.x<0&&p.z> -8&&p.z< -3)||
        (p.x<12&&p.x> -23&&p.z> -5.6&&p.z<14)||
        (p.x>5&&p.x<15&&p.z> -10&&p.z<6)||
        (p.x> -12&&p.x<3&&p.z>8&&p.z<28))continue
      if(Math.hypot(p.x-16,p.z+8)<2)continue
      plant(i%3?'Blechnum brasiliense':'Elaphoglossum crinitum',p,.75+rand()*.62,t)
      if(i%8===0&&d<r-3.2)plant('Cyathea cooperi',p,3+rand()*3.2,t)
    }
  }
  // Irregular drifts against the wet wall, facing into the room.
  for(let i=0;i<20;i++)for(let j=0;j<19;j++){
    const p=V(-9+i*.72+rand()*.26,1.8+j*.76+rand()*.22,-7.68+.003*(i-10)**2)
    const zone=Math.sin(i*.59+j*.38)+Math.cos(j*.8)
    plant(zone>.48?'Phlebodium aureum':zone<-.55?'Pteris cretica':'Woodwardia orientalis',p,.89+rand()*.25,i*3.2+j)
  }
  for(const [x,z,w,d] of beds){
    for(let j=0;j<Math.ceil(w*d*2.8);j++){
      const p=V(x+(rand()-.5)*(w-.5),1.7,z+(rand()-.5)*(d-.5))
      const reach=Math.min(w/2-Math.abs(p.x-x),d/2-Math.abs(p.z-z))
      const west=x< -11&&z<1
      if(west)p.x=Math.min(p.x,x+w/2-.43)
      const kind=x===13||x===6?'Begonia sizemoreae':x===3.55||x===-14?'Elaphoglossum crinitum':'Blechnum brasiliense'
      plant(kind,p,Math.min(reach,west ? .64:kind==='Begonia sizemoreae' ? .49:.92),j*.7)
    }
  }
  const fork=V(16,6.4,-8)
  for(let i=0;i<8;i++){
    const t=i*tau/8,dx=Math.cos(t),dz=Math.sin(t)
    beam(V(16+dx,1,-8+dz),fork,.29,0x826d54)
    const branch=V(16+dx*(1.6+.36*Math.sin(i)),9+i%4,-8+dz*1.7)
    beam(fork,branch,.26,0x78654b)
    for(let j=-2;j<=2;j++){
      const tip=branch.clone().add(V(dx*.5-j*dz*.49,1+rand()*1.6,dz*.5+j*dx*.49))
      beam(branch,tip,.084,0x806e56)
      plant('Ficus rubiginosa',tip,1.03,t+j)
    }
  }
  // Narrow evergreen understory pockets, free of the plaza door and walkway.
  if(grade)for(const [a,c] of [[-22,13],[-4,-18]]){
    const ground=(u,v)=>V(u,grade(x+u*scale,z+v*scale)-y,v)
    plant(a<-10?'Pseudopanax ferox':'Dicksonia antarctica',ground(a,c),a<-10?2.35:2.65,.32)
    for(let n=0;n<40;n++){
      const u=a+rand()*4-2,v=c+rand()*4-2
      const gap=Math.min(...domes.map(([p,q,r])=>Math.hypot(u-p,v-q)-r))
      if(gap<.35||gap>2.35)continue
      plant(n%3?'Pyrrosia sheareri':'Blechnum chilense',ground(u,v),Math.min(.69,gap-.05,2.4-gap),n)
    }
  }
  // Lenora St between Sixth and Seventh. Site Workshop, Denny Regrade
  // neighborhood plan (ASLA 2022), Amazon Puget Sound Spheres tour header.
  // Follow the dome toes. Leave the paved returns at the ends exposed.
  if(grade){
    const len=Math.hypot(.75,.66),nx=.75/len,nz=.66/len
    const arcs=domes.map(([u,v,r])=>[u*nz-v*nx,u*nx+v*nz,r])
    // Inflate each circular toe by the full foliage radius so every
    // projected tip clears the envelope, even where two arcs intersect.
    const rootLine=(t,r)=>Math.max(...arcs.map(([a,b,R])=>{
      const q=(R+r+.045)**2-(t-a)**2
      return q<0?-Infinity:b+Math.sqrt(q)
    }))
    // Shearer's felt fern fronts the pavement. Chilean hard fern fills the
    // deeper soil behind it. Both stay inside the measured setback.
    function tuft(t,n,r,row){
      const u=t*nz+n*nx,v=n*nz-t*nx
      const soil=grade(x+u*scale,z+v*scale)-y
      plant(row?'Blechnum chilense':'Pyrrosia sheareri',V(u,soil-.012,v),r,t*3.72)
    }
    // The old cutoff constrained stems only. Bound all leaf tips too.
    // Keep a larger setback at the paved notch below the northeast dome.
    const limit=22.2/len
    for(let i=0;i<57;i++){
      const t=-26+i*.48
      let stop=limit-.025
      // Short plants face Lenora. Taller blades occupy only the wider
      // pockets, with both rows rooted rather than floating over the slope.
      for(const row of [0,1]){
        let r=row ? .65 : .34
        while(r>.13&&rootLine(t,r)>stop-r)r-=.035
        if(r<=.13)break
        const n=row?rootLine(t,r):stop-r
        tuft(t,n,r,row)
        stop=n-r-.03
      }
    }
  }
  const wood=0xbb814e
  const basket=(i,j)=>V(7+(2.1+.08*j)*Math.cos(i*tau/24),11+.24*j,7+(2.1+.08*j)*Math.sin(i*tau/24))
  for(let i=0;i<24;i++){
    face(V(7,11,7),basket(i,0),basket(i+1,0),wood)
    if(i%3===0)beam(basket(i,0),basket(i,10),.07,wood)
    for(let j=0;j<=10;j++)if(i<9||i>12)beam(basket(i,j),basket(i+1,j),.085,wood)
  }
  for(let j=0;j<22;j++)beam(V(5-j*.23,10.92,6.7),V(5-j*.23,10.92,8.4),.1,wood)
  for(const x of [4,-3])for(const z of [6.7,8.4])beam(V(x,0,z),V(x,12,z),.095,0x393e3b)
  for(const z of [6.7,8.4])beam(V(-4,12,z),V(5,12,z),.06,0x393e3b)
  for(const [points,paint,pane] of [[opaque,colors,false],[glass,tints,true]]){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(paint,pane?4:3))
    geo.computeVertexNormals()
    const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
      transparent:pane,opacity:1,depthWrite:!pane,roughness:pane ? .18 : .74})
    const mesh=new T.Mesh(geo,mat)
    mesh.userData.glass=pane;mesh.userData.lightSource=false
    mesh.name=pane?'amazon-spheres-glass':'amazon-spheres-frame'
    root.add(mesh)
  }
  parent.add(root)
  parent.addEventListener('removed',function release(){
    parent.removeEventListener('removed',release)
    for(const child of root.children){child.geometry.dispose();child.material.dispose()}
  })
}

// May 2013 design study, pp. 14–16, and current visitor information.
// https://www.seattle.gov/dpd/AppDocs/GroupMeetings/DRProposal3015022AgendaID4369.pdf#page=14
// https://www.seattlespheres.com/visit-spheres
// Public garden only. Fitted circulation and heights, separate from Understory.
function conservatory(cx,cz,k,outline,id,publishGrade){
  const edge=outline.findIndex(([x,z],i)=>{
    const [a,b]=outline[(i+1)%outline.length]
    return x< -20&&a< -20&&Math.abs((z+b)/2-5.9)<.6
  })
  const local=(x,z)=>[(x-cx)/k,(z-cz)/k]
  const world=(x,z)=>[cx+x*k,cz+z*k]
  const [dx,dz]=world(-20.8,5.9)
  const door={id:id+'-plaza',x:dx,z:dz,normal:-Math.PI/2,length:3.3,width:3.3,thresholdDepth:3,primary:true}
  const levels=[1.1,6.05,11,15.95],names=[t('spheres.garden','Garden'),t('spheres.coffee','Coffee'),
    t('spheres.nest','Nest'),t('spheres.overlook','Upper overlook')]
  const wood='#ad784c',stone='#d0c6b5',metal='#3d5152',ivory='#f0eee3',leaf='#426e47'
  const pieces=[],obstacles=[],flights=[-10,-7,-4]
  const plans=levels.map((y,i)=>({building:id,id:'F'+(i+1),floorLabel:'F'+(i+1),stopName:names[i],y:y-1.1,
    rooms:[],footprints:[],doors:i?[]:[[-20.8,5.9,0,3.3]],estimated:true,partial:true,trainingEligible:false,
    revision:6,mapOrigin:'generated-collision',links:[],windows:[],furniture:[],
    source:'https://www.seattle.gov/dpd/AppDocs/GroupMeetings/DRProposal3015022AgendaID4369.pdf#page=15',
    features:i?[]:[{id:door.id,kind:'exit',name:'Amazon Spheres',x:-20.8,z:5.9,outdoors:true,publicEntry:true,to:[]}]}))
  function piece(x,z,w,d,y,h,color,hit='wall'){
    const part={x,z,w,d,y,h,color,hit}
    pieces.push(part)
    if(hit==='wall')obstacles.push([x,y-1.1,z,w,h,d])
    return part
  }
  function deck(i,x,z,w,d,color=stone){
    const r=plans[i].rooms
    r.push({id:'deck-'+i+'-'+r.length,name:'',kind:'hall',x:x-w/2,z:z-d/2,w,d})
    piece(x,z,w,d,levels[i]-.19,.19,color,'roof')
  }
  const guards=[]
  function rail(i,x,z,w,d){
    guards.push([i,x,z,w,d])
    obstacles.push([x,plans[i].y,z,w,1.09,d])
  }
  // Keep the garden plate and all three upper landings out of the well.
  deck(0,-3,5.35,27,17.3)
  deck(0,-13,-4.65,7,2.7)
  deck(0,2,-4.65,17,2.7)
  deck(0,-8,-5.925,3,.15)
  deck(0,-18.65,5.9,4.3,4.5)
  deck(0,12,-4.5,3,15)
  deck(0,-6,20,8,12)
  deck(0,9.5,-9,2,6)
  for(const [x,z,w,d] of beds){
    piece(x,z,w,d,1.1,.52,stone)
    piece(x,z,w-.16,d-.16,1.62,.08,leaf,false)
  }
  const wetWall=piece(-2,-7.9,15,.3,1.1,15,leaf)
  piece(16,-8,1.8,1.8,1.1,7,wood)
  for(const z of [4.1,7.7])piece(-20,z,2.2,.3,1.1,3.3,metal)
  piece(-20,5.9,2.5,3.9,4.35,.25,metal)
  piece(-22,5.9,3.8,5.3,4.57,.13,ivory)
  for(const z of [3.8,8])piece(-23.4,z,.14,.14,-.6,5.2,metal)
  for(let j=0;j<3;j++){
    const x=flights[j],y=levels[j]
    for(let n=0;n<30;n++){
      const z=(j%2?n+.5:29.5-n)/3,top=y+(n+1)*.165
      piece(x,z,2.8,1/3,top-.2,.2,wood,'roof')
      // The nosing is part of the structure. A continuous guard follows
      // the pitch below, independent of the district trim cutoff.
    }
    for(const q of [j,j+1])plans[q].features.push({id:'stair-'+j+'-'+q,connectionId:'spheres-stairs-'+j,kind:'stairs',name:t('sea45.stair','Stairs'),
      x,z:(q===j)===(j%2===0)?10:0,to:[plans[q===j?j+1:j].id]})
  }
  deck(1,-3.75,-1.65,15.5,3.3);deck(1,-.75,5,9.5,10)
  deck(1,6,2,4,10);deck(1,-.75,12,9.5,4)
  rail(1,-10.5,-3.3,2,.09);rail(1,.45,-3.3,7.1,.09);rail(1,8,2,.09,10);rail(1,-1,14,10,.09)
  piece(1,4,1.5,6,6.05,1,wood)
  piece(1,4,1.72,6.2,7.05,.09,ivory,false)
  for(let j=0;j<10;j++)piece(1.4,1.6+j*.51,.22,.24,7.14,.19,j%2?ivory:metal,false)
  for(const z of [1,4,7])piece(-3,z,1.45,1.45,6.05,.72,wood)
  deck(2,-4.5,11.6,9,3.2);deck(2,-1,7,2,6);deck(2,2.5,7.55,5,1.7,wood)
  deck(2,7,7,4,3.4,wood);deck(2,2,3,8,2)
  rail(2,-4.5,13.2,9,.1);rail(2,4,2,4,.09)
  deck(3,-2,-1.65,8,3.3,wood);deck(3,4,-.3,4,6.6,wood)
  deck(3,2,5,8,4,wood);deck(3,-.5,10,3,6,wood)
  for(const [x,z,w,d] of [[-.55,-3.3,5.1,.1],[6,1.7,.1,10.6],[3.5,7,5,.1],[-.5,13,3,.1]])rail(3,x,z,w,d)
  for(const [x,z] of [[-1,11],[3.6,3],[-5,-2]])piece(x,z,.21,.21,1.1,14.66,metal)
  // Public circulation in the concrete core. Stop positions, restroom
  // fit and furniture are a partial game layout, not surveyed dimensions.
  let car
  // Tenji: rounded triangular freestanding display beside a long planted
  // display. The positions within this fitted atrium are estimated.
  const basin=[-2.96,3.5],wallTank=[-.22,-.695]
  const island=Array.from({length:48},(_,i)=>{
    const a=i*Math.PI/24,r=1.14+.087*Math.cos(3*a)
    return [basin[0]+r*Math.sin(a),basin[1]+r*Math.cos(a)]
  })
  const long=[]
  for(let i=0;i<=20;i++){
    const u=i/10-1
    long.push([wallTank[0]+2.74*u,wallTank[1]+.305-.14*u*u])
  }
  long.push([2.52,-1],[-2.96,-1])
  for(const points of [island,long])plans[0].footprints.push({kind:'furniture',points})
  plans[0].features.push({id:id+'-aquaria',kind:'exhibit',name:t('spheres.aquaria','Freshwater aquariums'),
    x:-2.7,z:1.48,to:[],estimated:true})
  // Match contacts to the drawn outlines without a square collision halo.
  for(const points of [island,long]){
    const stride=points===long?1:2
    for(let i=0;i<points.length;i+=stride){
      const [a,b]=points[i],[c,d]=points[(i+stride)%points.length]
      plans[0].glazingLines??=[]
      plans[0].glazingLines.push([a,b,c,d])
    }
  }
  piece(-1.43,-1.085,3.06,.17,1.1,3.5,leaf)
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4
    const u=basin[0]+Math.cos(a)*.82,v=basin[1]+Math.sin(a)*.82
    piece(u,v,.028,.028,5.21,.65,metal,false)
    piece(u,v,.144,.144,4.97,.24,'#212427',false)
    piece(u,v,.126,.126,4.957,.012,'#fff5ce',false)
  }
  const stops=()=>car?.stops()||[]
  // Map the sloped approach separately from the horizontal deck.
  plans[0].rooms.push({id:'plaza-ramp',name:'',kind:'hall',x:-26,z:3.9,w:5.2,d:4})
  const landing=-3.3,bank={id:id+'-core',xs:[-8],z:landing,dir:1,levels:plans.map(p=>p.id)}
  // Estimated finish and display treatment. Use the original selector,
  // physical car and gate timing. Only list the four mounted public stops.
  bank.name='Amazon Spheres'
  bank.labels=Object.fromEntries(plans.map((f,i)=>[f.id,(i+1)+' · '+names[i]]))
  bank.rideStatus=(height,from,to,label)=>(to.y>from.y?'↑ ':'↓ ')+label
  deck(2,-3.75,-1.65,11.5,3.3)
  deck(2,0,1,4,2)
  rail(2,-9.5,-1.65,.09,3.3)
  rail(2,-.55,-3.3,5.1,.09)
  rail(2,2,-.65,.09,5.3)
  rail(2,-5.75,0,7.5,.09)
  deck(3,-7.75,-1.65,3.5,3.3,wood)
  rail(3,-9.5,-1.65,.09,3.3)
  rail(3,-7.5,0,4,.09)
  // One destination per space. Other slab rectangles only describe
  // the footprint. Place the targets on free floor, clear of tables and rails.
  function destination(i,j,name,x,z){
    Object.assign(plans[i].rooms[j],{name,labelAt:[x,z]})
  }
  destination(0,0,names[0],-6.9,7.7)
  destination(1,1,names[1],-.78,5.4)
  destination(2,2,t('spheres.walk','Canopy Walk'),2.3,7.55)
  destination(2,3,names[2],6.9,6.95)
  destination(2,4,t('spheres.sun','Sundeck'),4,3.54)
  destination(3,2,names[3],1,5)
  // Close the exposed ends of each turn without crossing a flight mouth.
  rail(1,-11.48,-1.65,.09,3.3)
  rail(1,-5.5,7,.09,14)
  rail(1,6,7,4,.09)
  rail(1,4,10.5,.09,7)
  rail(1,6,-3,4,.09)
  rail(2,-8.97,11.6,.09,3.2)
  rail(2,-.03,11.6,.09,3.2)
  // Keep a 1.7 m crossing between the straight walk and the nest.
  rail(2,2.5,6.7,5,.09)
  rail(2,2.5,8.4,5,.09)
  rail(2,-2,7,.09,6)
  rail(2,0,5.35,.09,2.7)
  rail(2,0,9.2,.09,1.6)
  rail(2,3,4,6,.09)
  rail(2,6,3,.09,2)
  rail(3,-2.3,0,.6,.09)
  rail(3,0,0,4,.09)
  rail(3,0,3,4,.09)
  rail(3,2,1.5,.09,3)
  rail(3,-2,8,.09,10)
  rail(3,1,10,.09,6)
  // Bear the outside corners of both turns to the main floor.
  piece(-11.32,-1.65,.22,.22,1.1,4.76,metal)
  piece(-8.78,12.95,.2,.2,1.1,9.71,metal)
  // Shared concrete return above the ground-floor washroom.
  piece(-4.8,landing-.07,3.4,.14,4.25,15.35,stone)
  for(const [i,f] of plans.entries()){
    f.features.push({kind:'lift',name:t('spheres.lift','Elevator'),id:bank.id,
      x:-8,z:landing,liftDir:1,shaftClear:true,estimated:true,to:bank.levels.filter(h=>h!==f.id)})
    f.doors.push([-8,landing,1.56,0])
    f.footprints.push({kind:'shaft',points:[[-9.5,-5.85],[-6.5,-5.85],[-6.5,landing],[-9.5,landing]]})
    for(const j of [i-1,i])if(j>=0&&j<3)
      f.rooms.push({id:'flight-'+j,kind:'stairs',name:t('sea45.stair','Stairs'),x:flights[j]-1.4,z:0,w:2.8,d:10})
  }
  // Estimated single-user washroom with a pocket door.
  const wc=t('spheres.wc','Restroom')
  plans[0].rooms.push({id:'washroom',name:wc,kind:'restroom',x:-6.5,z:-6,w:3.4,d:2.7})
  plans[0].features.push({id:id+'-wc',name:wc,kind:'restroom',x:-4.8,z:-4.65,to:[],estimated:true})
  plans[0].doors.push([-4,landing,1.4,0])
  for(const [x,z,w,d] of [[-4.8,-6,3.4,.12],[-3.1,-4.65,.12,2.7],[-5.6,-3.42,1.8,.14],
    [-3.2,-3.37,.2,.14],[-6.44,-5.93,.12,.14]]){
    piece(x,z,w,d,1.1,3.02,stone)
  }
  piece(-4.8,-4.65,3.4,2.7,4.12,.13,stone)
  piece(-4,landing-.07,1.4,.14,3.4,.72,stone)
  piece(-4.15,-5.68,1.05,.48,1.88,.09,ivory)
  piece(-4.15,-5.83,.075,.09,1.97,.19,metal,false)
  piece(-4.15,-5.918,.98,.025,2.14,.82,'#92b2b2',false)
  piece(-5.88,-5.51,.48,.76,1.1,.45,ivory)
  piece(-5.88,-5.79,.51,.18,1.55,.42,ivory)
  piece(-5.88,-5.4,.29,.36,1.55,.012,'#809398',false)
  piece(-6.31,-5.31,.06,1,1.93,.06,metal,false)
  plans[0].furniture.push([-5.88,-5.51,.48,.76],[-4.15,-5.68,1.05,.48])
  for(const r of beds)plans[0].furniture.push(r)
  plans[1].furniture.push([1,4,1.72,6.2])
  const chairs=[]
  function chair(i,x,z,dir,w=.68,across=false){
    const y=levels[i]
    piece(x,z,across ? .59:w,across?w:.59,y,.48,wood)
    piece(x,z,across ? .6:w,across?w:.6,y+.48,.04,leaf,false)
    piece(x-(across?dir*.27:0),z-(across?0:dir*.27),across ? .075:w,across?w:.075,y+.52,.43,leaf)
    plans[i].furniture.push([x,z,across ? .6:w,across?w:.6])
    chairs.push({x,y,z,w,dir,across})
  }
  for(const z of [1,4,7]){
    plans[1].furniture.push([-3,z,1.45,1.45])
    for(const d of [-1,1])chair(1,-3+d*1.16,z,-d,.68,true)
  }
  for(const x of [2.9,4.25,5.4])chair(2,x,2.55,1,.83)
  for(const x of [6.45,7.65])chair(2,x,8.18,-1,.84)
  chair(0,-14.3,10.5,-1,2.1)
  chair(3,4.8,-2.5,1,1.4)
  // The owner and layout are fixed for this visit. Only the accepted
  // block supplies the world datum, contacts, player frame and grade.
  // Estimated staff fit on the existing F1 deck, not a survey.
  const service=[
    {id:'horticulture',name:t('spheres.work','Plant care'),z:17.35},
    {id:'service',name:t('spheres.store','Supplies'),z:21.35}
  ]
  for(const z of [16,20,24])piece(-4.15,z,3.86,.12,1.1,3.07,stone)
  piece(-2.16,20,.12,8.12,1.1,3.07,stone)
  piece(-4.12,20,4,8.12,4.17,.15,wood)
  for(const [i,s] of service.entries()){
    const z=s.z,y=1.1
    plans[0].rooms.push({id:s.id,kind:'room',name:s.name,x:-5.99,z:z-1.35,w:3.77,d:4,estimated:true})
    plans[0].doors.push([-5.99,z,0,1.42])
    // The pocket is inside the existing wall thickness. Two cheeks
    // protect the blade for its complete stroke on both room faces.
    piece(-5.99,z-.985,.12,.55,y,3.07,metal)
    for(const side of [-1,1])
      piece(-5.99+side*.048,z+1.65,.024,1.88,y,2.35,metal)
    piece(-5.99,z+2.39,.072,.4,y,2.35,metal)
    piece(-5.99,z+1.65,.12,1.88,y+2.35,.72,metal)
    piece(-5.99,z,.12,1.42,y+2.35,.72,metal)
    piece(-4.13,z+.6,2.5,.045,y+2.99,.04,ivory,false)
    // Continuous counter in the work bay, open shelves in the store.
    const h=i?1.92:.89
    plans[0].furniture.push([-2.65,z+.56,.76,2.85])
    piece(-2.65,z+.56,.76,2.85,y,.87,wood)
    for(let j=0;j<(i?4:1);j++)
      piece(-2.65,z+.56,.8,2.9,y+.87+j*.35,.04,ivory,false)
    for(const v of [-.86,1.98])piece(-2.65,z+v,.76,.065,y,h,metal)
    for(let j=0;j<5;j++){
      piece(-2.69,z-.47+.51*j,.4,.33,y+.91,.22,i?stone:'#995d3d',false)
      if(!i)piece(-2.69,z-.47+.51*j,.22,.22,y+1.13,.18,leaf,false)
    }
  }
  let base,ground,origin,live,rig
  const staged=new WeakMap()
  const sample=parent=>staged.get(parent)?.sample??ground
  const inside=(x,z)=>domes.some(([u,v,r])=>Math.hypot(x-u,z-v)<r)
  const well=(x,z)=>Math.abs(x+8)<1.5&&z<landing&&z>landing-2.55
  const ramp=(x,z,g=ground,h=base)=>1.1+((g?.(...world(-26,z))??h)-h+.07-1.1)*Math.max(0,Math.min(1,(-20.8-x)/5.2))
  function place(m){
    const r=m.r
    for(const [i,s] of service.entries()){
      const v=s.z+1.46*r.panels[i].travel
      r.panels[i].mesh.position.z=v
      m.pockets[i].z=m.offset.z+cz+v*k
    }
    r.panel.position.x=-4-1.44*r.slide
    m.wc.x=m.offset.x+cx+r.panel.position.x*k
    for(const l of r.leaves){
      const z=5.9+l.sign*(.825+1.7*r.open)
      l.mesh.position.set(-20.8,0,z)
      m.outer[l.index].z=m.offset.z+cz+z*k
    }
  }
  function update(initial=false){
    if(!live)return
    const m=live,r=m.r,p=G.player?.pos
    if(!p)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z),h=p.y-r.datum.y
    const radius=Math.max(.4,G.player.shape?.r||0)/k+.02
    const head=h+Math.max(1.65,G.player.shape?.h||0)
    const dt=initial?0:Math.min(.06,G.time.dt||0)
    const gap=Math.abs(z-5.9),dx=Math.abs(x+20.8)
    const sweep=head>-.15&&h<3.25&&dx<radius+.055
    const near=head>-.15&&h<3.25&&dx<4&&gap<2.8
    const next=Math.max(0,Math.min(1,r.open+(near?4:-2)*dt))
    if(sweep&&gap<1.65+radius)r.open=Math.max(next,Math.min(1,(gap+radius)/1.7))
    else if(!sweep||gap>3.35+radius||gap-radius>=1.65+1.7*Math.max(next,r.open))r.open=next
    const wc=head>0&&h<2.3
    const active=wc&&Math.abs(x+4)<1.24&&Math.abs(z-landing)<1.42
    const slide=Math.max(0,Math.min(1,r.slide+(active?3:-3)*dt))
    if(wc&&Math.abs(z-landing)<radius+.04){
      if(x>=-4.7-radius&&x<=-3.3+radius)r.slide=Math.max(slide,Math.min(1,(-3.3+radius-x)/1.44))
      else if(x< -4.7-radius)r.slide=Math.min(slide,(-4.7-radius-x)/1.44)
      else r.slide=slide
    }else r.slide=slide
    for(const [i,s] of service.entries()){
      const d=z-s.z,l=r.panels[i]
      const active=head>0&&h<2.34&&Math.abs(x+5.99)<1.65&&Math.abs(d)<1.15
      let travel=Math.max(0,Math.min(1,l.travel+(active?3:-3)*dt))
      // Closest distance to the actual scaled rectangle. A valid
      // pocket-side body never needs to dodge the fully recessed leaf.
      const across=Math.max(0,Math.abs(x+5.99)-.028)
      if(head>0&&h<2.34&&across<radius){
        const span=.71+Math.sqrt(radius*radius-across*across)
        const shutClear=Math.abs(d)>=span,parkClear=Math.abs(d-1.46)>=span
        if(!shutClear&&!parkClear){
          // A spawn inside fixed structure cannot be cleared by either
          // endpoint. Park entirely behind the immovable jamb, never push.
          travel=1
        }else if(!shutClear){
          travel=Math.max(travel,(d+span)/1.46)
        }else if(d>0&&(!parkClear||d-1.46*l.travel>=span)){
          travel=Math.min(travel,(d-span)/1.46)
        }else if(d>0){
          travel=Math.max(travel,(d+span)/1.46)
        }
      }
      l.travel=Math.min(1,Math.max(0,travel))
    }
    place(m)
  }
  const api={door,entryId:door.id,plans,splitContact:n=>n===edge,tickEntry(u,v){
      update()
      if(!car||!origin)return
      const [x,z]=local(u,v)
      car.tick(x,z,G.player.pos.y-origin.y-base-1.1,Math.abs(x+8)<3&&Math.abs(z-landing)<4)
      live.r.interior.tick(x,z)
    },
    blockedAt(u,v){
      const [x,z]=local(u,v)
      if(Math.abs(x+20.8)<.25&&Math.abs(z-5.9)<2.25){
        return !!live&&Math.abs(z-5.9)>=1.7*live.r.open
      }
      return false
    },
    walkAt(u,v){
      if(base==null)return
      const [x,z]=local(u,v)
      if(x>=-26&&x<=-20.8&&Math.abs(z-5.9)<2)return base+ramp(x,z)
      const cabin=car?.surface(x,z,undefined,G.player.pos.y-origin.y-base-1.1)
      if(cabin!=null)return base+1.1+cabin
      if(well(x,z))return
      if(inside(x,z))return base+1.1
    },
    mapAt(u,v,y){
      if(base==null)return
      const [x,z]=local(u,v),feet=y+ground(dx,dz)-base
      const approach=x>=-26&&x< -20.8&&Math.abs(z-5.9)<2&&Math.abs(feet-ramp(x,z))<.25
      if(!approach&&(!inside(x,z)||feet<.6||feet>19||x< -20.8))return
      const ride=car?.ridingFrom(x,z)
      const inCar=well(x,z)
      if(inCar&&!ride&&car?.surface(x,z,undefined,feet-1.1)==null)return
      const i=approach?0:ride?Number(ride.id.slice(1))-1:levels.findLastIndex(h=>feet>=h-.5)
      if(i<0)return
      const inWC=i===0&&x> -6.5&&x< -3.1&&z> -6&&z<landing
      let space=names[i]
      if(i===0&&x> -5.99&&x< -2.22&&z>16&&z<24)space=service[z<20?0:1].name
      if(i===2&&z>=2&&z<4&&x>=-2&&x<=6)space=plans[2].rooms[4].name
      if(i===2&&z>=6.7&&z<=8.4&&x>=0&&x<5)space=plans[2].rooms[2].name
      return {building:id,name:'Amazon Spheres',id:plans[i].id,room:inCar?bank.labels[plans[i].id]:inWC?wc:space,liftStops:stops,x,z,plans,planAngle:0,
        obstacles,outline:true,partial:true,estimated:true,trainingEligible:false}
    }}
  function makeRig(T,Y,offset){
    // Cold entry only. If the player is already in a doorway or car,
    // park at that stop before mounting. Never synthesize an arrival on a
    // retained controller. No game time, menu or player changes here.
    const pos=G.player?.pos
    const [u,v]=pos?local(pos.x-offset.x,pos.z-offset.z):[Infinity,Infinity]
    const feet=pos?pos.y-Y:Infinity
    const pad=Math.max(.4,G.player?.shape?.r||0)/k+.02
    const head=feet+Math.max(1.65,G.player?.shape?.h||0)
    const entry=Math.abs(u+8)<.78+pad&&v<landing+pad+.06&&v>landing-2.53?
      plans.find(f=>feet<f.y+2.56&&head>f.y-.2):null
    const first=entry?{...bank,levels:[entry.id,...bank.levels.filter(id=>id!==entry.id)]}:bank
    const context=Object.create(G)
    if(entry)Object.defineProperties(context,{
      time:{value:{dt:.06},configurable:true},mode:{value:'loading',configurable:true}
    })
    const liftRoot=new T.Group(),boxes=[],hits=[],gates=[]
    const datum={y:Y,valueOf(){return this.y}}
    const lift=installLifts({T,root:liftRoot,stone:0xbeb8ad,oak:0xab7957,iron:0x303d3e,brass:0xa5a69a,
      G:context,base:datum,plans,liftBanks:[first],zone(){},box(...args){boxes.push(args)},
      wall(x,y,z,w,h,d,color){
        boxes.push([x,y+h/2,z,w,h,d,color])
        hits.push([x,y,z,w,h,d])
      }})
    // Capture contact coordinates once on a detached controller. Subsequent
    // preparations never bind over the current, potentially occupied gates.
    lift.bind((x,z,depth=.12)=>{gates.push([x,0,z,1.56,2.56,depth]);return {}})
    if(entry){
      // Complete only the opening stroke on the unmounted, stationary
      // stop. libraryLifts clamps 60 ms per step at 1.95 strokes/s.
      for(let i=0;i<9;i++)lift.tick(-8,landing,entry.y,true)
      delete context.time;delete context.mode
    }
    const leaves=[{sign:-1,index:0},{sign:1,index:1}]
    const geo=new T.BoxGeometry(),frame=new T.MeshStandardMaterial({color:0x405256})
    const glass=new T.MeshStandardMaterial({color:0x91c6bd,transparent:true,opacity:.25,depthWrite:false})
    function put(g,m,y,z,h,d){
      const mesh=new T.Mesh(geo,m)
      mesh.position.set(0,y,z);mesh.scale.set(.08,h,d);g.add(mesh)
      return mesh
    }
    for(const l of leaves){
      const leaf=l.mesh=new T.Group()
      liftRoot.add(leaf)
      const pane=put(leaf,glass,1.625,0,3.15,1.55)
      pane.userData.glazing={kind:'clear',collision:'moving',transmission:.75}
      for(const side of [-1,1]){
        put(leaf,frame,1.625,side*.8,3.25,.05)
        put(leaf,frame,1.625+side*1.6,0,.05,1.65)
      }
    }
    const panel=new T.Mesh(new T.BoxGeometry(1.4,2.3,.055),new T.MeshStandardMaterial({color:0xa8794e}))
    liftRoot.add(panel);panel.position.set(-4,1.15,landing)
    const panels=service.map(s=>{
      const mesh=new T.Mesh(new T.BoxGeometry(.056,2.34,1.42),panel.material)
      mesh.position.set(-5.99,1.17,s.z)
      liftRoot.add(mesh)
      return {mesh,travel:0}
    })
    const wcLight=new T.PointLight(0xfff4dc,13,4.3,1.7)
    wcLight.position.set(-4.8,2.76,-4.6)
    liftRoot.add(wcLight)
    const interior=details(T,liftRoot,lift,plans,island,long,basin,wallTank,(...a)=>hits.push(a),flights,guards)
    return {panels,liftRoot,boxes,hits,gates,datum,lift,panel,leaves,interior,open:0,slide:0,pending:0}
  }
  function release(m){
    const r=m.r
    if(live===m){
      r.liftRoot.removeFromParent()
      r.lift.bind(()=>({}))
      live=car=base=ground=origin=null
      publishGrade(null)
    }
    // A successful replacement follows removal synchronously. A failed
    // candidate must never hide a live menu or dispose the survivor's GPU data.
    queueMicrotask(()=>{
      if(live||rig!==r||r.pending)return
      rig=null
      r.lift.dispose()
      r.interior.dispose()
      const owned=new Set()
      r.liftRoot.traverse(m=>{
        if(m.isInstancedMesh)m.dispose()
        if(m.geometry)owned.add(m.geometry)
        if(m.material)owned.add(m.material)
      })
      for(const item of owned)item.dispose()
    })
  }
  function build(b,{ground:sample,offset,store,solid,parent,T,box}){
    const base=b.base
    if(!b.doors.some(d=>d.id===door.id))b.doors.push({...door,y:base+1.1})
    if(!store||!offset||staged.has(parent))return
    const Y=offset.y+base
    const r=rig??=makeRig(T,Y+1.1,offset)
    const m={r,offset,sample,store,parent,outer:[],ready:false,pending:true}
    staged.set(parent,m)
    r.pending++
    function settle(){
      if(m.pending){m.pending=false;r.pending--}
    }
    function removed(){
      parent.removeEventListener('removed',removed)
      parent.removeEventListener('added',attach)
      staged.delete(parent)
      settle()
      release(m)
    }
    function attach(){
      if(!m.ready||!m.pending||!parent.parent||parent.userData.climb!==store||rig!==r)return
      parent.removeEventListener('added',attach)
      settle()
      commit(m,Y+1.1,base)
    }
    parent.addEventListener('removed',removed)
    parent.addEventListener('added',attach)
    const block=(x,y,z,w,h,d,color)=>{
      const [a,c]=world(x,z)
      box(a,base+1.1+y,c,w*k,h,d*k,0,color)
    }
    const contact=(x,y,z,w,h,d,sweepRadius)=>{
      const [a,c]=world(x,z)
      return store.add(solid(offset.x+a,offset.z+c,w*k/2,d*k/2,0,Y+1.1+y,Y+1.1+y+h,'smooth',{noGrip:true,sweepRadius}))
    }
    for(const args of r.boxes)block(...args)
    for(const args of r.hits)contact(...args)
    m.gates=r.gates.map(args=>contact(...args))
    m.pockets=service.map(s=>contact(-5.99,0,s.z,.056,2.34,1.42,2.4))
    m.wc=contact(-4,0,landing,1.4,2.3,.055,2.2)
    const seatRoom={get inside(){
      const p=G.player.pos
      return Math.abs(p.x-offset.x-cx)<22*k&&Math.abs(p.z-offset.z-cz)<30*k&&
        p.y>=Y+.6&&p.y<Y+19&&live===m
    }}
    for(const {x,y,z,w,dir,across} of chairs){
      const [a,c]=world(x,z)
      const m=new T.Matrix4().makeRotationY(across?dir*Math.PI/2:dir>0?0:Math.PI)
      m.scale(new T.Vector3(w*k/2.78,1,k)).setPosition(a,base+y,c)
      addBench(parent,m,offset,seatRoom)
    }
    for(const p of pieces)if(p.hit){
      const [a,b]=world(p.x,p.z)
      store.add(solid(a+offset.x,b+offset.z,p.w*k/2,p.d*k/2,0,Y+p.y,Y+p.y+p.h,p.hit,{noGrip:true}))
    }
    for(const l of r.leaves)m.outer.push(store.add(solid(dx+offset.x,dz+offset.z,.05,.825*k,0,Y+1.1,Y+4.35,'smooth',{noGrip:true,sweepRadius:4})))
    m.ready=true
    attach()
  }
  function commit(m,Y,floor){
    const r=m.r,p=G.player?.pos
    const old=r.datum.y
    if(r.previous&&p&&old!==Y){
      const [x,z]=local(p.x-r.previous.x,p.z-r.previous.z)
      const h=p.y-old,support=r.lift.surface(x,z,undefined,h)
      if(support!=null&&Math.abs(support-h)<=.08)p.y+=Y-old
    }
    if(live)release(live)
    r.previous={x:m.offset.x,z:m.offset.z}
    r.datum.y=Y
    let j=0
    r.lift.bind(()=>m.gates[j++])
    base=floor;origin=m.offset;ground=m.sample;publishGrade(ground)
    r.liftRoot.position.set(cx,base+1.1,cz)
    r.liftRoot.scale.set(k,1,k)
    car=r.lift;live=m
    place(m);update(true)
    m.parent.add(r.liftRoot)
  }
  // https://www.aboutamazon.com/news/sustainability/bringing-the-spheres-green-walls-to-life
  // Three-foot mesh panels are documented. Rear seams, panel width and
  // shading are inferred. Keep the whole skin inside the original solid.
  function wetWallSkin(p,x,y,z,quad){
    const w=p.w*k,h=p.h,d=p.d*k
    const at=(u,v,t=0)=>[x-w/2+u,y+v,z-d/2+t]
    const a=at(0,0),b=at(w,0),c=at(w,h),e=at(0,h)
    const A=at(0,0,d),B=at(w,0,d),C=at(w,h,d),E=at(0,h,d)
    quad(A,B,C,E,p.color)
    quad(a,A,E,e,p.color);quad(b,c,C,B,p.color)
    quad(a,b,B,A,p.color);quad(e,E,C,c,p.color)

    // Tile the north face edge to edge in the shared opaque batch.
    const panel=(l,r,lo,hi,tint)=>quad(at(l,lo),at(l,hi),at(r,hi),at(r,lo),tint)
    // Group two bays by four mesh courses. The inferred support shadows
    // need to read through the shell without a fine grid of individual seams.
    const tones=['#314e44','#406253','#517462','#63836b']
    const bands=['010121','121231','132123','232332']
    const cols=bands[0].length
    for(let j=0;j<bands.length;j++){
      const lo=h*j/bands.length,hi=h*(j+1)/bands.length
      panel(0,w,lo,lo+.12,'#243e38')
      panel(0,w,hi-.07,hi,'#75917b')
      for(let i=0;i<cols;i++){
        const l=w*i/cols,r=w*(i+1)/cols
        panel(l,l+.13*k,lo+.12,hi-.07,'#293f39')
        panel(l+.13*k,r,lo+.12,hi-.07,tones[bands[j][i]])
      }
    }
  }
  function render(b,{box,tri,quad,T,parent}){
    for(const p of pieces){
      const [x,z]=world(p.x,p.z)
      if(p===wetWall)wetWallSkin(p,x,b.base+p.y,z,quad)
      else box(x,b.base+p.y+p.h/2,z,p.w*k,p.h,p.d*k,0,p.color)
    }
    const vertex=(x,z)=>[cx+x*k,b.base+ramp(x,z,sample(parent),b.base),cz+z*k]
    for(let j=0;j<13;j++){
      const x=-26+j*.4,a=vertex(x,3.9),c=vertex(x,7.9),d=vertex(x+.4,3.9),e=vertex(x+.4,7.9)
      tri(a,c,d,stone);tri(d,c,e,stone)
    }
    const group=new T.Group()
    group.position.set(cx,b.base,cz);group.scale.set(k,1,k);parent.add(group)
    const g=sample(parent),release=g&&bindVisitSlab(g,parent,[cx,cz,1,0],[[-20.8*k,10*k,-10*k,0],[-12*k,10*k,-14*k,6*k]])
    for(const [x,y,z] of [[-13,5,6],[2,10,1],[-3,18,6]]){
      const lamp=new T.PointLight(0xffebca,70,21,1.7)
      lamp.position.set(x,y,z);group.add(lamp)
    }
    const rain=G.sys.rainCovers??=new Map()
    rain.set(group,domes.flatMap(([x,z,r,h])=>[-.6,0,.6].map(q=>({x,z:z+r*q,w:r*(q?1.2:1.81),t:.64*r,bottom:0,top:h*.77}))))
    parent.addEventListener('removed',function remove(){
      parent.removeEventListener('removed',remove)
      rain.delete(group);release?.()
    })
  }
  return {api,build,render,sample}
}


// Amazon photo tour §5 and Tenji's Seattle series show two planted freshwater
// habitats. Stocking and plant positions are reconstructed from historical views.
function details(T,root,lift,plans,island,long,basin,wallTank,contact,flights,guards){
  const V=(x,y,z)=>new T.Vector3(x,y,z),tau=2*Math.PI
  const fixed=[],clear=[],water=[],palette=new Map()
  let seed=534
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function triangle(out,a,b,c,color){
    if(!palette.has(color))palette.set(color,new T.Color(color))
    const rgb=palette.get(color)
    for(const p of [a,b,c])out.push(p.x,p.y,p.z,rgb.r,rgb.g,rgb.b)
  }
  function quad(out,a,b,c,d,color){
    triangle(out,a,b,c,color);triangle(out,a,c,d,color)
  }
  function geometry(data){
    const g=new T.BufferGeometry(),buffer=new T.InterleavedBuffer(new Float32Array(data),6)
    g.setAttribute('position',new T.InterleavedBufferAttribute(buffer,3,0))
    g.setAttribute('color',new T.InterleavedBufferAttribute(buffer,3,3))
    g.computeVertexNormals()
    return g
  }
  function stem(a,b,r,q,paint){
    const axis=b.clone().sub(a).normalize()
    const u=axis.clone().cross(Math.abs(axis.y)>.94?V(1,0,0):V(0,1,0)).normalize()
    const v=axis.clone().cross(u)
    const side=t=>u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v,Math.sin(t))
    for(let i=0;i<6;i++){
      const p=side(i*tau/6),s=side((i+1)*tau/6)
      quad(fixed,a.clone().addScaledVector(p,r),b.clone().addScaledVector(p,q),
        b.clone().addScaledVector(s,q),a.clone().addScaledVector(s,r),paint)
    }
  }
  // Architectural Record, 2018, NBBJ-04. Dark continuous edge beams,
  // closely spaced infill and rounded handrail. The straight flights are
  // the existing playable approximation of the photographed curved stair.
  const steel=0x303b40,cap=0x574740
  function beam(a,b,w,h){
    const dir=b.clone().sub(a);dir.y=0;dir.normalize()
    const side=V(dir.z,0,-dir.x).multiplyScalar(w/2)
    const corners=p=>[p.clone().add(side),p.clone().sub(side),
      p.clone().sub(side).add(V(0,h,0)),p.clone().add(side).add(V(0,h,0))]
    const A=corners(a),B=corners(b)
    for(let j=0;j<4;j++)quad(fixed,A[j],B[j],B[(j+1)%4],A[(j+1)%4],steel)
    quad(fixed,...A,steel);quad(fixed,...B,steel)
  }
  function balustrade(a,b,n){
    const up=(v,h)=>v.clone().add(V(0,h,0))
    beam(up(a,-.17),up(b,-.17),.104,.26)
    stem(up(a,1.04),up(b,1.04),.049,.049,cap)
    for(const h of [.21,.38,.55,.72,.89])
      stem(up(a,h),up(b,h),.009,.009,steel)
    for(let i=0;i<=n;i++){
      const p=a.clone().lerp(b,i/n)
      stem(up(p,.08),up(p,1.045),.033,.033,steel)
    }
  }
  for(const [i,x,z,w,d] of guards){
    const y=plans[i].y,dx=w>d?w/2:0,dz=w>d?0:d/2
    balustrade(V(x-dx,y,z-dz),V(x+dx,y,z+dz),Math.ceil(Math.max(w,d)/1.25))
    contact(x,y,z,w,1.09,d)
  }
  for(const [i,x] of flights.entries()){
    const lo=plans[i].y,hi=plans[i+1].y,start=i%2?0:10,end=10-start
    for(const sign of [-1,1]){
      const u=x+sign*1.35
      balustrade(V(u,lo,start),V(u,hi,end),10)
      // Match the underside of each tread to preserve headroom underneath.
      for(let n=0;n<30;n++){
        const z=start+(end-start)*(n+.5)/30
        contact(u,lo+(hi-lo)*(n+1)/30-.20,z,.106,1.29,1/3)
      }
    }
    // Tie both stringers into the slab ends. No extra walking surface.
    for(const [y,z] of [[lo,start],[hi,end]]){
      const v=z+(z===0?-.072:.072)
      beam(V(x-1.4,y-.30,v),V(x+1.4,y-.30,v),.16,.20)
    }
  }
  // https://www.tenji.com/amazon/ — visual candidates, not survey records.
  // Java fern grows along submerged wood. Anubias carries broad, leathery
  // blades on long petioles. Bank ferns hang forward from the backing.
  function tankPlant(p,size,bank=false){
    const species=bank?'Nephrolepis exaltata':p.y<1.505?'Microsorum pteropus':'Anubias barteri'
    const java=species==='Microsorum pteropus'
    const phase=p.x*13+p.y*7
    const axis=bank?V(1,0,0):V(Math.cos(phase),.15,Math.sin(phase))
    const root=t=>p.clone().addScaledVector(axis,t*size)
    if(!bank)stem(root(-.18),root(.18),.006,.004,0x58632b)
    for(let i=0;i<(bank?5:9);i++){
      const l=size*(.66+.34*random())
      const a=bank?1.57+1.22*Math.sin(phase+2.4*i):phase+i*2.4
      const u=V(Math.cos(a),0,Math.sin(a)),v=V(-u.z,0,u.x)
      const node=root((i-(bank?2:4))*.04)
      if(bank){
        const rachis=t=>node.clone().addScaledVector(u,l*t*.86).add(V(0,l*t*(1.13-(1.28+i*.19)*t),0))
        let last=node
        for(let j=1;j<=8;j++){
          const t=j/8,b=rachis(t),w=l*.174*Math.sin(.4+2.64*t)
          triangle(fixed,last,b,b.clone().addScaledVector(v,.004),0xa8bc58)
          for(const sign of [-1,1]){
            const end=b.clone().addScaledVector(v,sign*w).addScaledVector(u,l*.04)
            const lower=last.clone().addScaledVector(v,sign*w*.84).lerp(end,.27)
            quad(fixed,last,lower,end,b,(j+i)%3?0x40804a:0x82a942)
          }
          last=b
        }
        continue
      }
      const stalk=java ? .09:.41
      const point=t=>node.clone().addScaledVector(u,l*t*(java ? .41+.16*Math.sin(i):.84))
        .add(V(0,l*t*(java?1.21-.31*t:1.29-.82*t),0))
      const base=point(stalk)
      stem(node,base,.0026,.0018,0x769442)
      const widths=java?[0,.048,.078,.062,.071,.04,0]:[0,.167,.211,.204,.158,.097,0]
      for(const sign of [-1,1]){
        let mid=base,edge=base
        for(let j=1;j<=6;j++){
          const b=point(stalk+(1-stalk)*j/6)
          const side=b.clone().addScaledVector(v,sign*l*widths[j])
          side.y+=l*widths[j]*(java?sign*.41*Math.sin(j*2+i):-.27)
          const hue=java?(sign>0?0x86b64a:0x528a32):(sign>0?0x418244:0x205834)
          if(j>1)triangle(fixed,mid,edge,side,hue)
          if(j<6)triangle(fixed,mid,side,b,hue)
          if(!java&&j>1&&j<6){
            const vein=mid.clone().add(V(0,.001,0))
            triangle(fixed,vein,vein.clone().addScaledVector(u,.003),side,0x81a956)
          }
          mid=b;edge=side
        }
      }
    }
  }
  for(const [points,[x,z]] of [[island,basin],[long,wallTank]]){
    const free=points===island
    for(let i=0;i<points.length;i++){
      const [u,v]=points[i],[a,b]=points[(i+1)%points.length]
      const P=y=>V(u,y,v),Q=y=>V(a,y,b)
      quad(fixed,P(0),Q(0),Q(.94),P(.94),i%4?0x211f1d:0x272422)
      quad(clear,P(.94),Q(.94),Q(1.55),P(1.55),0x98d9cc)
      quad(fixed,P(1.548),Q(1.548),Q(1.56),P(1.56),0xa6c8bd)
      triangle(water,V(x,1.505,z),P(1.505),Q(1.505),0x60afa6)
      triangle(fixed,V(x,1.034,z),P(.97),Q(.97),i%2?0x77684e:0x635940)
      const n=Math.ceil(Math.hypot(a-u,b-v)/.145)
      for(let j=0;j<n;j++)contact(u+(a-u)*(j+.5)/n,0,v+(b-v)*(j+.5)/n,.15,1.56,.15)
    }
    for(let i=0;i<(free?12:19);i++){
      const a=i*2.4,r=.14+.24*random()
      const foot=V(x+(free?r*Math.cos(a):(i-9)*.265),1.01,z+(free?r*Math.sin(a):-.17))
      const bend=foot.clone().add(V(.14*Math.cos(a),.2+.34*random(),.07*Math.sin(a)))
      const top=bend.clone().add(V(-.2*Math.sin(a),free ? .28+.67*random() : .22,.09*Math.cos(a)))
      const radius=.024+.024*random()
      stem(foot,bend,radius,.018,0x513921);stem(bend,top,.021,.006,0x745338)
      stem(bend,bend.clone().lerp(top,.68).add(V(.19,.05,0)),.012,.003,0x493426)
      const front=free?V(Math.cos(a),0,Math.sin(a)):V(0,0,1)
      tankPlant(foot.clone().lerp(bend,.12).addScaledVector(front,radius),.23+.11*random())
      tankPlant(bend.clone().addScaledVector(front,.018),.18+.09*random())
      if(free)tankPlant(top,.29)
      else for(let m=0;m<9;m++){
        const base=V(foot.x+.14*(random()-.5),1.68+m*.285+.19*(random()-.5),-.997)
        tankPlant(base,.41+.23*random(),true)
      }
    }
  }
  // One pool of warm light from the suspended track. The rest of the
  // reflectors share the building batch.
  const pool=new T.PointLight(0xfff2da,34,5.1,1.55)
  pool.position.set(basin[0],3.64,basin[1])
  root.add(pool)
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.69})
  root.add(new T.Mesh(geometry(fixed),mat))
  for(const [data,opacity] of [[clear,.18],[water,.32]]){
    const mesh=new T.Mesh(geometry(data),new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
      transparent:true,opacity,depthWrite:false,shininess:90}))
    mesh.renderOrder=data===clear?2:1
    mesh.userData.glass=data===clear
    root.add(mesh)
  }

  // Tank Tested, Aug 2021, https://www.youtube.com/watch?v=M07DA5vCPGU
  // The wall display had both schools and discus. Island stocking inferred.
  // Captive displays only. Dimensions in metres, +X points toward the snout.
  const fishMat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
  function batch(data,count){
    const mesh=new T.InstancedMesh(geometry(data),fishMat,count)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.boundingSphere=new T.Sphere(V(-1,1.26,1.4),5.4)
    root.add(mesh)
    return mesh
  }
  function shoal(name,count,profile){
    const disc=name==='Symphysodon',red=name==='Petitella bleheri'
    const body=[],tail=[]
    // Independent cross sections. Paired stripe edges follow the curvature.
    const point=([x,h,w,y],angle)=>V(x,y+h*Math.sin(angle),w*Math.cos(angle))
    for(let i=0;i<profile.length-1;i++){
      const a=profile[i],b=profile[i+1]
      for(let j=0;j<24;j++){
        const lo=j*tau/24,hi=(j+1)*tau/24
        const band=Math.sin((lo+hi)/2)
        let tint
        if(disc){
          const bar=i%2===1
          tint=Math.abs(band)>.85?0xf79136:bar?0xa54a2d:0xffbc54
          if(Math.abs(band)>.32&&(j+Math.round(1.3*Math.sin(i)))%3===0)tint=0x61dcd0
        }else if(red){
          tint=a[0]>=.009?0xf33129:band>.64?0x748f84:band<-.38?0xffefd9:0xbce1df
        }else{
          tint=band>.45?0x24466a:band>0?0x19efff:band<-.86?0xffdbb5:0xf02a33
        }
        quad(body,point(a,lo),point(a,hi),point(b,hi),point(b,lo),tint)
      }
    }
    // Eyes with iris, pupil and catchlight on both flanks.
    const [ex,eh,ew,ey]=profile[profile.length-3],radius=disc ? .006:.00165
    for(const side of [-1,1]){
      for(const [r,offset,color] of [[1,0,disc?0xff4a1b:0xffdc87],[.65,.06,0x101524],[.19,.12,0xffffff]]){
        const center=V(ex,ey+eh*.22,side*(ew+radius*offset))
        if(r<.2)center.add(V(.23*radius,.24*radius,0))
        const rim=j=>center.clone().add(V(r*radius*Math.cos(j*tau/10),r*radius*Math.sin(j*tau/10),0))
        for(let j=0;j<10;j++)triangle(body,center,rim(j),rim(j+1),color)
      }
      if(disc){
        // Long dorsal and anal skirts, paired trailing pelvic filaments.
        for(let i=1;i<13;i++){
          const fin=([x,h,,y],outer)=>V(x-(outer ? .009:0),y+side*(h*(outer?1.04:.88)+(outer ? .012:0)),0)
          const a=profile[i],b=profile[i+1]
          quad(body,fin(a,false),fin(b,false),fin(b,true),fin(a,true),i%3?0xe77332:0x4ccdc6)
        }
        triangle(body,V(.025,-.036,side*.006),V(.032,-.032,side*.006),V(-.017,-.077,side*.01),0xffab54)
        quad(tail,V(.002,0,0),V(0,.01*side,0),V(-.031,.024*side,0),V(-.034,0,0),0xe8914b)
      }else{
        triangle(body,V(.006,-.001,side*.002),V(.008,0,side*.002),V(-.001,-.004,side*.005),0xa4bbb5)
        // Rummy noses have black and white bands across both caudal lobes.
        const edge=t=>V(-.006-.005*t,side*.0065*t,0)
        for(let j=0;j<5;j++)triangle(tail,V(.0006,0,0),edge(j/5),edge((j+1)/5),
          red?(j%2?0xf6ffff:0x17222a):0x9aadae)
      }
    }
    if(!disc){
      triangle(body,V(-.007,.003,0),V(-.004,.009,0),V(.003,.004,0),0x8ca8b1)
      triangle(body,V(-.011,-.002,0),V(-.009,-.006,0),V(.001,-.004,0),0xb0c9c9)
    }
    return {body:batch(body,count),tail:batch(tail,count),joint:profile[0][0],disc,red}
  }
  const cardinal=shoal('Paracheirodon axelrodi',12,[
    [-.018,.0014,.0007,0],[-.011,.0024,.0014,0],[0,.005,.003,0],
    [.01,.0044,.0028,0],[.015,.0028,.0017,0],[.018,0,0,.0004]])
  const rummy=shoal('Petitella bleheri',24,[
    [-.021,.0016,.001,0],[-.012,.0026,.0014,0],[.001,.0045,.0029,0],
    [.009,.0043,.0026,0],[.013,.0039,.0024,0],[.018,.0022,.0015,0],[.021,0,0,0]])
  const discus=shoal('Symphysodon',2,Array.from({length:19},(_,i)=>{
    const x=(i-9)/9,h=Math.sqrt(1-x*x)
    return [x*.072,.066*h+(i===0 ? .009:0),.016*h,.003*x]
  }))
  const schools=[cardinal,rummy,discus],pose=new T.Object3D()
  let clock=0
  function swim(){
    for(const group of schools){
      const {body,tail,joint,disc,red}=group
      for(let i=0;i<body.count;i++){
        const round=red&&i<16,k=round?i:red?i-16:i
        const speed=disc ? .058:round ? .245:red ? .102:.088
        const t=clock*speed+(disc?k*.26:round?(k%8)*.17+Math.floor(k/8)*Math.PI:k*.091+(red?Math.PI:0))
        const a=t+.045*Math.sin(3*t+i),s=Math.sin(a),c=Math.cos(a)
        const w=round ? .73+.031*(k%5):disc?1.85:2.39,d=round?w:disc ? .042:.053
        const x=(round?basin[0]:wallTank[0])+w*c
        const z=(round?basin[1]:wallTank[1]+.134-.108*c*c)+d*s
        const y=(disc?1.2+k*.152:red?1.16:1.32)+(disc?0:(k%4)*.032)+.017*Math.sin(4*t+i)
        const yaw=Math.atan2(-d*c-(round?0:.216*c*s),-w*s)
        const beat=clock*(disc?5:round?21:18)+i
        const scale=(disc ? .91:1.04)+.04*(i%5)
        pose.scale.setScalar(scale)
        pose.position.set(x,y,z)
        pose.rotation.y=yaw+.04*Math.sin(beat)
        pose.updateMatrix()
        body.setMatrixAt(i,pose.matrix)
        pose.position.x+=joint*scale*Math.cos(pose.rotation.y)
        pose.position.z-=joint*scale*Math.sin(pose.rotation.y)
        pose.rotation.y+=(disc ? .26:.48)*Math.sin(beat-.7)
        pose.updateMatrix()
        tail.setMatrixAt(i,pose.matrix)
      }
      body.instanceMatrix.needsUpdate=tail.instanceMatrix.needsUpdate=true
    }
  }
  swim()

  // Inferred wayfinding. Use a single atlas for all landing names and
  // the moving cabin readout. Read height from the installed car surface.
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=512
  const ctx=canvas.getContext('2d')
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  const ink=new T.MeshBasicMaterial({map:texture})
  function line(i,label,color){
    ctx.fillStyle='#243032';ctx.fillRect(0,100*i,512,100)
    ctx.font='600 52px sans-serif';ctx.textBaseline='middle';ctx.textAlign='center'
    ctx.fillStyle=color;ctx.fillText(label,256,100*i+50,465)
  }
  const positions=[],uv=[]
  function row(y,i,w,h,z){
    const a=-8-w/2,b=-8+w/2,l=y-h/2,r=y+h/2
    const v=1-(i*100+98)/512,u=1-(i*100+2)/512
    positions.push(a,l,z,b,l,z,b,r,z,a,l,z,b,r,z,a,r,z)
    uv.push(0,v,1,v,1,u,0,v,1,u,0,u)
  }
  for(const [i,f] of plans.entries()){
    line(i,(i+1)+'  ·  '+f.stopName,'#f5e6cc')
    row(f.y+2.96,i,1.86,.36,-3.197)
    row(f.y+3.268,4,1.07,.21,-3.196)
  }
  const board=new T.BufferGeometry()
  board.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  board.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  root.add(new T.Mesh(board,ink))
  const screen=new T.PlaneGeometry(1.28,.25)
  const attr=screen.attributes.uv
  for(let i=0;i<attr.count;i++)attr.setY(i,(14+attr.getY(i)*96)/512)
  const cab=new T.Mesh(screen,ink.clone())
  cab.position.set(-8,2.07,-5.62)
  root.add(cab)
  let previous=-1,display=''
  function indicate(){
    const y=lift.surface(-8,-4.55)
    if(y==null||y===previous)return
    const index=Math.max(0,Math.min(3,Math.round(y/4.95)))
    const arrow=Math.abs(y-plans[index].y)<.005?'':y>previous?'↑ ':'↓ '
    previous=y;cab.position.y=2.07+y
    const label=arrow+(index+1)+' · '+plans[index].stopName
    if(display===label)return
    display=label;line(4,label,'#a1efbd');texture.needsUpdate=true
  }
  indicate()
  return {tick(x,z){
    indicate()
    if((x+2)**2+(z-2)**2>625)return
    const dt=Math.min(.08,G.time.dt||0)
    if(dt<=0)return
    clock+=dt
    swim()
  },dispose(){
    texture.dispose()
  }}
}
