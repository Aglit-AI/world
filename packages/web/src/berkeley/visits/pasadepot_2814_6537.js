// Santa Fe Depot, 260 S Raymond Ave, Pasadena. EXTERIOR ONLY.
// https://pasadenanow.com/main/pasadena-loses-two-iconic-restaurants-as-la-grande-orange-and-luggage-room-pizzeria-close
// Both restaurants closed March 31, 2025. Former restaurant offered for lease:
// https://www.showcase.com/260-s-raymond-ave-pasadena-ca-91105/35897203/
// https://images1.showcase.com/d2/5-KwaBmqG4ymnCAaJ9SJDZ6hDvOhja3JqQExikdDlCk/document.pdf
// https://mparchitects.com/architecture/del-mar-station-transit-village-1
// https://resource.rentcafe.com/image/upload/q_auto%2Cf_auto%2Cc_limit%2Cw_1200/s3/2/97184/exterior%20santa%20fe%20depot%20at%20haven%20at%20del%20mar%20station%20apartments%20in%20pasadena%20ca.jpg
// https://mparchitects.com/uploads/moule-polyzoides-del-mar-station-transit-village-court-web.jpg
// https://live.staticflickr.com/132/383080444_7a0a1ac080_b.jpg
// Historic photographs support the plaza arch, stepped apron, handrails,
// planters, benches and paired lanterns. Fit to crossing axis, depths,
// risers, closure finish and furniture are estimates. Never publish a lobby
// or a station entrance from this footprint. Keep Metro's paths separate.
// OpenFreeMap 20261227_080001_pt, © OpenStreetMap contributors.
// Full outline only. Adjacent polygons share the same provider feature ID.
import {handmade,preserved} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'

const outline=[[3817,556],[3798,556],[3798,549],[3790,549],[3790,530],[3795,530],[3794,508],
  [3777,509],[3777,495],[3801,495],[3800,464],[3777,465],[3777,446],[3816,445]]
const adobe='#dfb77f',sand='#edce9d',rail='#40382d',clay='#a15e41',wood='#73432f'
const signs=[-1,1],deck=1.78,run=.345,count=5,toe=deck+run*(count-1),half=2.58
export function apply(data,frame,key,i,j){
  if(i!==2814||j!==6537)return
  const unit=frame.span/4096,u=3816+71/111
  const ox=(i+u/4096-frame.ox)*frame.span,oz=(j+516/4096-frame.oz)*frame.span
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(r?.length!==outline.length)continue
    const near=([x,z],[m,n])=>Math.hypot(x-ox-(m-u)*unit,z-oz-(n-516)*unit)<.08
    const first=r.findIndex(v=>near(v,outline[0]))
    if(first>=0&&outline.every((pt,k)=>near(r[(first+k)%r.length],pt)))matches.push([h,(first+r.length-1)%r.length])
  }
  if(matches.length!==1)return
  const [h,front]=matches[0]
  if(!data.mask||h.rim.length!==1||preserved(h)||h.detailTier<=2||h.lift||h.part||h.model||h.profile||
    h.authored||h.campusArt||h.tiered||h.residence||h.edited||h.hidden||h.planOnly||
    h.reviewedShell||h.heritage||h.draw||h.entryId||h.entry||h.mappedEntry||h.mappedCanopy||
    h.tenants?.length||h.outlets?.length||h.measured||h.levels>1||h.height!==10)return
  // Reject any other active shell intruding into the new apron.
  for(const part of data.cells.values())for(const other of part.houses){
    if(other===h||other.lift>5)continue
    const ring=other.rim?.[0]
    if(!ring?.length)continue
    let inside=false
    for(let k=0;k<ring.length;k++){
      const [a,b]=ring[k],[c,d]=ring[(k+1)%ring.length]
      if(Math.max(a,c)>ox+.12&&Math.min(a,c)<ox+3.16&&
         Math.max(b,d)>oz-5.65&&Math.min(b,d)<oz+5.65)return
      if((b>oz)!==(d>oz)&&ox+1.5<a+(c-a)*(oz-b)/(d-b))inside=!inside
    }
    if(inside)return
  }
  const prior=data.mask.paving
  const end=(3836-u)*unit
  data.mask.paving=(x,z)=>x>=ox&&x<=ox+end&&Math.abs(z-oz)<=5.65||!!prior?.(x,z)
  const lamps=signs.map(k=>[1.56,3.78,2.75*k])
  // No cross-parent grade or state. Both draws and contacts use this same fit.
  const rise=.76/count
  function build(g){
    const blocks=[]
    const add=(x,y,z,w,height,d,color,hit=false)=>blocks.push({x,y,z,w,height,d,color,hit})
    const Y=g(ox+toe,oz)+.04+.76
    // Decline an incompatible regrade instead of burying the bottom step.
    for(const k of [-2.58,-2,-1,0,1,2,2.58]){
      const h=g(ox+toe,oz+k)+.04
      if(!Number.isFinite(h+Y)||Math.abs(h-(Y-.76))>.115)return
    }
    add(deck/2,-1,0,deck,2,2*half,sand,true)
    for(let n=1;n<count;n++){
      const x=deck+(n-.5)*run,y=-n*rise
      add(x,y-.9,0,run,1.8,2*half,n%2?'#b8997b':'#c6ad93',true)
      add(x+run/2-.025,y-.028,0,.05,.056,2*half,sand)
      add(x,y+.9,0,run+.008,.052,.055,rail)
      add(x,y+.45,0,.042,.90,.045,rail,true)
    }
    for(const k of signs){
      add(.69,1.05,k*2.73,1.4,3.9,1.08,adobe,true)
      add(.72,3.94,k*2.73,1.48,.24,1.19,sand,true)
      add(.73,3.70,k*2.73,1.48,.12,1.15,clay)
      const floor=g(ox+1.62,oz+k*4.46)+.04-Y
      const planter=g(ox+.48,oz+k*4.46)+.04-Y
      if(!Number.isFinite(floor+planter))return
      add(.48,planter+.24,k*4.46,.97,1.20,2.26,adobe,true)
      add(.48,planter+.86,k*4.46,1.02,.09,2.30,clay)
      add(1.62,floor+.11,k*4.46,.5,.70,1.8,wood,true)
      for(let n=0;n<5;n++)add(1.4+n*.115,floor+.49,k*4.46,.102,.057,1.84,'#985a32')
      for(let n=0;n<4;n++)add(1.36,floor+.64+n*.115,k*4.46,.075,.09,1.84,wood,true)
    }
    add(.7,3.97,0,1.42,.44,4.4,adobe,true)
    add(.73,4.19,0,1.5,.09,6.65,clay)
    // Closed shell at x=0. No opening into former tenant space.
    for(let n=0;n<22;n++)add(.055,1.36,(n-10.5)*.195,.06,2.72,.189,n%3?wood:'#67402c')
    for(const y of [.18,2.64])add(.108,y,0,.056,.14,4.29,rail)
    return {blocks,Y}
  }
  const art={id:'pasadena-santa-fe-exterior',streetEdges:new Set([front]),
    fixtures:true,
    components:[{id:'depot-lantern-panes',glass:true,lightSource:false},...lamps.map((position,n)=>({id:'depot-lantern-'+n,glass:false,lightSource:true,
      light:{kind:'lamp',position,color:'#ffdc9d',control:'always',groupId:'pasadena-santa-fe-exterior'}}))],
    interior(b,{ground,offset,store,solid}){
      if(!store||!offset)return
      const fit=build(ground)
      if(!fit)return
      const {blocks,Y}=fit
      const put=(x,z,w,d,lo,hi,type)=>store.add(solid(ox+x+offset.x,oz+z+offset.z,w/2,d/2,
        0,Y+offset.y+lo,Y+offset.y+hi,type,{noGrip:true}))
      for(const p of blocks)if(p.hit)put(p.x,p.z,p.w,p.d,p.y-p.height/2,p.y+p.height/2,p.y<=0?'smooth':'wall')
      put(.7,0,1.4,4.4,2.66,4,'wall')
    },
    // The regular wall and its contacts stay closed. The late facade hook
    // gets ground for both ordinary and visual-only (including split) draws.
    wall(b,{i,ground:grade,quad,box,signs:plates,parent,fixtureKit,offset:origin,store}){
      if(i!==front)return
      const fit=build(grade)
      if(!fit)return
      const {blocks,Y}=fit,{T}=fixtureKit
      for(const p of blocks)box(ox+p.x,Y+p.y,oz+p.z,p.w,p.height,p.d,0,p.color)
      const root=new T.Group()
      root.position.set(ox,Y,oz);parent.add(root)
      const covers=G.sys.rainCovers??=new Map()
      // Elliptical arch and soffit, open only up to the closed back plane.
      for(let j=0;j<24;j++){
        const a=j*Math.PI/24,c=(j+1)*Math.PI/24
        const pt=(r,t,y=1.77+1.96*Math.sin(t))=>[ox+r,Y+y,oz-2.2*Math.cos(t)]
        for(const r of [0,1.4]){
          const points=[pt(r,a),pt(r,c),pt(r,c,3.76),pt(r,a,3.76)]
          quad(...points,adobe);quad(...points.reverse(),adobe)
        }
        const points=[pt(0,a),pt(1.4,a),pt(1.4,c),pt(0,c)]
        quad(...points,sand);quad(...points.reverse(),sand)
      }
      plates.push({name:'P A S A D E N A',theme:{tint:adobe},engraved:true,letterHeight:.36,
        projection:.04,plaque:Y+3.97,front:{a:ox+1.42,c:oz,nx:1,nz:0,l:4.14}})
      const point=(a,b)=>[ox+a,grade(ox+a,oz+b)+.04,oz+b]
      const paving=Array.from({length:17},(_,m)=>
        Array.from({length:25},(_,n)=>point(m*end/16,(n-12)*11.3/24)))
      for(let m=0;m<16;m++)for(let n=0;n<24;n++){
        quad(paving[m][n],paving[m][n+1],paving[m+1][n+1],paving[m+1][n],
          m===6||n===8||n===15?'#ddc3a5':(m+n)%2?'#bb7862':'#c38369')
      }
      const materials=[]
      const part=(g,mat,x,y,z)=>{
        const m=new T.Mesh(g,mat)
        m.position.set(x,y,z);root.add(m);return m
      }
      const glass=new T.MeshStandardMaterial({color:0xcddedc,transparent:true,opacity:.35,depthWrite:false})
      const bulb=new T.MeshLambertMaterial({color:0xffe3a0,emissive:0xffbd65})
      const globe=new T.CylinderGeometry(.15,.11,.38,6),core=new T.SphereGeometry(.075,8,6)
      materials.push(glass,bulb)
      for(const [a,y,c] of lamps){
        const pane=part(globe,glass,a,y,c),lamp=part(core,bulb,a,y,c)
        Object.assign(pane.userData,{glass:true,lightSource:false})
        Object.assign(lamp.userData,{glass:false,lightSource:true})
        for(const h of [-.21,.21])box(ox+a,Y+y+h,oz+c,.37,.06,.37,0,rail)
        const light=new T.PointLight(0xffdc9d,12,6,2)
        light.position.set(a+.18,y-.26,c);root.add(light)
      }
      function seats(){
        for(const k of signs){
        const X=ox+1.62,Z=oz+k*4.46
        const matrix=new T.Matrix4().makeRotationY(Math.PI/2).scale(new T.Vector3(1.8/2.78,1,1))
        addBench(parent,matrix.setPosition(X,grade(ox+1.62,oz+k*4.46)+.04,Z),origin)
        }
      }
      // Detached and visual-only batches cannot publish interactive state.
      function activate(){
        covers.set(root,[{x:.7,z:0,w:1.4,t:4.38,bottom:-.1,top:4.22}])
        seats()
      }
      const drop=()=>covers.delete(root)
      if(store&&origin){
        parent.addEventListener('added',activate)
        parent.addEventListener('removed',drop)
        if(parent.parent)activate()
      }
      // Low mixed foliage in the photographed raised beds. No species claim.
      const foliage=new T.MeshLambertMaterial({side:T.DoubleSide})
      const blade=new T.BufferGeometry()
      blade.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.12,.48,.07,0,.94,.31,.12,.48,.07],3))
      blade.setIndex([0,1,2,0,2,3]);blade.computeVertexNormals()
      const plants=new T.InstancedMesh(blade,foliage,160)
      const matrix=new T.Matrix4()
      for(let n=0;n<160;n++){
        const k=n<80?-1:1,z=k*(3.46+(n%80)*.025)
        const y=grade(ox+.48,oz+k*4.46)+.94-Y
        matrix.makeRotationY(n*2.4).scale(new T.Vector3(.76,.37+.27*Math.sin(n*7)**2,.93))
        plants.setMatrixAt(n,matrix.setPosition(.52+.18*Math.sin(n),y,z))
        plants.setColorAt(n,new T.Color(['#577343','#78904b','#39543b','#903e39','#637e41'][n%5]))
      }
      materials.push(foliage);root.add(plants)
      globe.addEventListener('dispose',function release(){
        globe.removeEventListener('dispose',release)
        parent.removeEventListener('added',activate)
        parent.removeEventListener('removed',drop)
        drop();plants.dispose()
        for(const mat of materials)mat.dispose()
      })
    }}
  // Preserve the mapped height and any existing pitch/finish evidence.
  Object.assign(h,handmade,{campusArt:art,colour:h.colour||adobe,tile:h.tile||clay})
  if(!h.shape&&!h.roofHeight){h.shape='flat';h.pitched=false}
}
