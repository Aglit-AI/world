// map-ref: cut-unam-pb · Centro Universitario de Teatro, UNAM.
// https://tesiunamdocumentos.dgb.unam.mx/ptd2018/junio/0775455/0775455.pdf#page=20
// 1980 PB, fig 15. UNAM 2017 pp43–46 figs 57–62, two vestibules,
// fluted stair, double-height forum, dance, music and classrooms.
// https://tesiunamdocumentos.dgb.unam.mx/ptd2017/noviembre/0767586/0767586.pdf
// https://web.planeacion.unam.mx/Memoria/2024/PDF/8.12-CUT.pdf
// Fit to the mapped host, not a georeferenced leaf or building survey.
// OpenFreeMap 20261220_080001_pt, © OpenStreetMap contributors.
// Entrance fit and public room dimensions require site verification.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {bindVisitSlab} from '../terrain.js'
const id='cut-unam',name='Centro Universitario de Teatro'
const survey=[[4262,3572],[4264,3546],[4259,3538],[4266,3538],[4272,3532],[4275,3532],[4276,3529],[4280,3525],[4287,3525],[4290,3527],[4291,3531],[4298,3533],[4306,3543],[4313,3546],[4323,3549],[4334,3548],[4327,3586],[4311,3585],[4304,3589],[4295,3584],[4284,3586],[4285,3577],[4282,3572]]
export function apply(data,frame,key,i,j){
  if(i!==3678||j!==7295)return
  const unit=frame.span/4096
  // Survey coordinates use the adjoining west tile's unwrapped U axis.
  const tx=(i-frame.ox)*frame.span,tz=(j-frame.oz)*frame.span
  const n=survey.length,matches=[]
  function same([x,z],[u,v]){
    // Below half a tile grid interval: no adjacent quantized point qualifies.
    return Math.abs((x-tx)/unit-(u-4096))<.45&&Math.abs((z-tz)/unit-v)<.45
  }
  for(const cell of data.cells.values())for(const b of cell.houses){
    const ring=b.rim?.[0]
    if(ring?.length!==n||b.rim.length!==1)continue
    for(let first=0;first<n;first++){
      if(!same(ring[first],survey[0]))continue
      for(const step of [1,-1]){
        if(!survey.every((pt,k)=>same(ring[(first+step*k+n)%n],pt)))continue
        const second=(first+step+n)%n
        // District enumerates forward edges even when the survey runs backward.
        matches.push({b,front:step===1?first:second,p:ring[first],q:ring[second]})
      }
    }
  }
  if(matches.length!==1)return
  const {b,front,p,q}=matches[0]
  if(b.protected||b.authored||b.model||b.profile||b.campusArt||b.lift||b.part||b.tiered||b.residence)return
  // The survey edge defines a reference frame only. Two separate recesses.
  // p and q stay in survey order so the outward normal cannot flip.
  const ox=(p[0]+q[0])/2,oz=(p[1]+q[1])/2
  const dx=q[0]-p[0],dz=q[1]-p[1],edge=Math.hypot(dx,dz)/2
  const a=Math.atan2(-dz,dx),s=Math.sin(a),c=Math.cos(a)
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(X,Z)=>[(X-ox)*c-(Z-oz)*s,(X-ox)*s+(Z-oz)*c]
  const [px,pz]=local(tx+157*unit,tz+3541*unit)
  if(b.segments&&b.segments[front]!==1)return
  const art=make(world,local,ox,oz,a,c,s,front,edge,px,pz)
  const paving=data.mask.paving,fit=data.treeFits
  data.mask.paving=(x,z)=>art.paved(x,z)||!!paving?.(x,z)
  data.treeFits=(x,z,r=0)=>!art.paved(x,z,r)&&(!fit||fit(x,z,r))
  Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:13.8,levels:3,
    shape:'flat',pitched:false,unknown:false,colour:'#aca394',tile:'#895546',fittings:[]})
}
function make(world,local,ox,oz,a,c,s,front,edge,px,pz){
  const tau=2*Math.PI,step=3.84,core=-1.45,rad=2.32,cut=.52
  const sand='#b8ad9d',ink='#343532',red='#a34727',wood='#956446',black='#262529'
  const doors=[{x:4.8,z:1.12,id:id+'-foro-sill',label:'Foro del CUT'},
    {x:-5.35,z:.65,id:id+'-escuela-sill',label:'Escuela'}]
  const [dx,dz]=world(doors[0].x,doors[0].z)
  const ids=['PB','1','2'],names=['Planta baja','Primer nivel','Segundo nivel']
  const rect=(x,z,l,r,t,b,p=0)=>x>=l-p&&x<=r+p&&z>=t-p&&z<=b+p
  const apron=(x,z,p=0)=>rect(x,z,-7,7,pz-1.22,0,p)||rect(x,z,7,px,pz-1.22,pz+1.22,p)
  const radius=(x,z)=>Math.hypot(x-core,z)
  const spiral=(x,z)=>radius(x,z)<=rad&&Math.abs(Math.atan2(x-core,z))>cut
  const slab=(x,z,k=0)=>radius(x,z)<=rad||
    rect(x,z,-6.18,7,0,7.8)||rect(x,z,-6.18,.95,7.8,19.6)||
    (!k&&(rect(x,z,.95,13,7.8,18)||rect(x,z,.95,11,18,21.8)||
      rect(x,z,-9,.95,19.6,21.8)||rect(x,z,-9,7,21.8,34.8)))
  const inside=(x,z,k)=>slab(x,z,k)&&(k>0||radius(x,z)<rad||z>=(x<core?.65:1.12))
  const pending=new WeakMap()
  let live
  const art={id,entryId:doors[0].id,door:{x:dx,z:dz},approach:5.4,wall(){},
    splitContact:i=>i===front,
    paved(X,Z,p=0){
      const [x,z]=local(X,Z)
      return apron(x,z,p)||radius(x,z)<rad+p||rect(x,z,-9,13,0,34.8,p)
    },
    tickEntry(X,Z){live?.move(...local(X,Z))},
    walkAt(X,Z){
      if(!live)return
      const [x,z]=local(X,Z)
      if(apron(x,z))return live.Y+live.grade(z)
      if(slab(x,z))return live.Y
    },
    blockedAt(X,Z){return !!live?.blocked(...local(X,Z))},
    mapAt(X,Z,h){
      if(!live)return
      const [x,z]=local(X,Z),y=h+live.ref-live.Y,k=Math.round(y/step)
      if(k<0||k>2||!inside(x,z,k)||(!spiral(x,z)&&Math.abs(y-k*step)>1.25))return
      const plan=live.plans[k],room=plan.rooms.find(r=>rect(x,z,r.x,r.x+r.w,r.z,r.z+r.d))
      return {name,building:id,plans:live.plans,id:plan.id,planAngle:-a,x,z,
        room:radius(x,z)<rad?'Escalera':room?.name||names[k]}
    },
    drawElevation(b,{i,base,top,box,signs,parent}){
      if(i!==front||!pending.has(parent))return false
      const floor=pending.get(parent).Y
      const cap=floor+step*3
      const [u,v]=world(4.8,.975)
      signs.push({name:'FORO DEL CUT',theme:{tint:ink},engraved:true,letterHeight:.19,
        projection:.012,plaque:floor+2.71,front:{nx:-s,nz:-c,a:u,c:v,l:2.45}})
      if(top>cap)box(ox,(cap+top)/2,oz,2*edge,top-cap,.25,a,sand)
      return true
    },
    interior:build}
  return art
  function build(b,{ground,parent,T,store,solid,offset,box,tri}){
    const ref=ground(dx,dz),start=ground(...world(px,pz))+.04
    // Keep the junction flat. A single continuous grade meets the raised forecourt.
    const Y=start+Math.max(.12,Math.min(.30,ref-start+.12))
    const grade=z=>(start-Y)*Math.max(0,Math.min(1,(-z-2.65)/(-pz-3.87)))
    const base=Y+(offset?.y||0)
    const localPos=()=>{const p=G.player?.pos
      return p?[...local(p.x-(offset?.x||0),p.z-(offset?.z||0)),p.y-base]:[Infinity,Infinity,0]}
    const plans=ids.map((key,k)=>({id:key,building:id,floorLabel:names[k],y:k*step,revision:864,
      trainingEligible:false,confidence:'inferred',rooms:[],doors:[],doorIds:[],features:[],links:[],footprints:[],furniture:[],windows:[]}))
    const root=new T.Group(),resources=new Set(),bars=[],covers=[],releases=[],seats=[]
    let state,retired=false
    function retire(){
      if(retired)return
      retired=true
      parent.removeEventListener('added',publish)
      parent.removeEventListener('removed',retire)
      pending.delete(parent)
      if(live===state)live=null
      G.sys.rainCovers?.delete(root)
      for(const release of releases)release?.()
      // streets.disposeGroup disposes mesh geometries after removed.
      for(const m of resources)m.dispose()
    }
    function publish(){
      if(!state||retired||!parent.parent)return
      parent.removeEventListener('added',publish)
      for(const g of state.gates)g.recheck()
      for(const [matrix,gate] of seats)addBench(parent,matrix,offset,gate)
      ;(G.sys.rainCovers??=new Map()).set(root,covers)
      live=state
    }
    parent.addEventListener('removed',retire)
    root.position.set(ox,Y,oz);root.rotation.y=a;parent.add(root)
    function obj(geo,mat,key,group=root){
      const o=new T.Mesh(geo,mat);resources.add(mat);group.add(o)
      o.userData={id:id+'/'+key,glass:false,lightSource:false};return o
    }
    const point=(x,h,z)=>{const [X,Z]=world(x,z);return [X,Y+h,Z]}
    function draw(x,z,w,d,lo,hi,col,yaw=0){
      const [u,v]=world(x,z)
      box(u,Y+(lo+hi)/2,v,w,hi-lo,d,a+yaw,col)
    }
    function hit(x,z,w,d,lo,hi,yaw=0,extra={}){
      const [u,v]=world(x,z)
      return store?.add(solid(u+offset.x,v+offset.z,w/2,d/2,a+yaw,base+lo,base+hi,'smooth',{noGrip:true,...extra}))
    }
    function bar(x,z,w,d,lo,hi,col=sand,yaw=0){
      draw(x,z,w,d,lo,hi,col,yaw);hit(x,z,w,d,lo,hi,yaw)
      bars.push({x,z,w,d,lo,hi,C:Math.cos(yaw),S:Math.sin(yaw)})
    }
    const near=(q,x,z,r)=>Math.abs((x-q.x)*q.C-(z-q.z)*q.S)<q.w/2+r&&
      Math.abs((x-q.x)*q.S+(z-q.z)*q.C)<q.d/2+r
    const blocked=(x,z)=>{
      if(!apron(x,z)&&!slab(x,z))return false
      const h=localPos()[2]
      return bars.some(q=>q.lo<h+1.58&&q.hi>h+.025&&near(q,x,z,.40))
    }
    function deck(l,r,t,b,h,col){
      const x=(l+r)/2,z=(t+b)/2
      draw(x,z,r-l,b-t,h-.18,h,col);hit(x,z,r-l,b-t,h-.18,h)
    }
    for(const pair of [[[-6.18,7,-19.6,0],[.95,13,-18,-7.8]],
      [[-9,7,-34.8,-19.6],[.95,11,-21.8,-18]],
      [[-7,7,0,-pz+1.22],[7,px-.03,-pz-1.22,-pz+1.22]]])
      releases.push(bindVisitSlab(ground,parent,[ox,oz,c,s],pair))
    const low=pz+1.22
    deck(-7,px,pz-1.22,low,start-Y,'#988e81')
    const rise=Y-start,len=-2.65-low
    const incline=obj(new T.BoxGeometry(14,.14,Math.hypot(len,rise)),new T.MeshLambertMaterial({color:'#ac9f91'}),'plaza')
    incline.rotation.x=-Math.atan2(rise,len)
    incline.position.set(0,-rise/2-.07*Math.cos(incline.rotation.x),(low-2.65)/2-.07*Math.sin(incline.rotation.x))
    hit(0,(low-2.65)/2,14,len,-rise-.14,-rise,0,{tilt:rise,thick:.14,stair:true})
    deck(-7,7,-2.65,0,0,'#b6a99b')
    for(let x=-6;x<=6;x+=2)draw(x,-1.31,.026,2.6,0,.004,'#904d39')
    const tile='#bdb09c'
    // Split the slab round the drum. No overhead rectangular cap through the stair.
    for(let k=0;k<=3;k++){
      const h=k*step,paint=k===3?'#96574b':tile
      if(!k)deck(-6.18,7,0,7.8,h,paint)
      else{
        deck(-6.18,core-rad,0,rad,h,paint)
        deck(core+rad,7,0,rad,h,paint)
        deck(-6.18,7,rad,7.8,h,paint)
      }
      deck(-6.18,.95,7.8,19.6,h,paint)
    }
    for(const h of [0,8.5]){
      deck(.95,13,7.8,18,h,h?ink:'#634f45')
      deck(.95,11,18,21.8,h,h?ink:tile)
      deck(-9,.95,19.6,21.8,h,h?ink:tile)
      deck(-9,7,21.8,34.8,h,h?ink:'#413b39')
    }
    for(const [x,z,w,d,top] of [[.4,3.9,13.18,7.8,11.52],[-2.615,13.7,7.13,11.8,11.52],
      [6.975,12.9,12.05,10.2,8.5],[1,19.9,20,3.8,8.5],[-1,28.3,16,13,8.5]])
      covers.push({x,z,w,t:d,bottom:-.4,top})
    const polar=(u,r)=>[core+r*Math.sin(u),r*Math.cos(u)]
    const face=(p,q,r,h,col)=>tri(point(p[0],h,p[1]),point(q[0],h,q[1]),point(r[0],h,r[1]),col)
    function wedge(u,v,lo,hi,h,col){
      const A=polar(u,lo),B=polar(v,lo),C=polar(v,hi),D=polar(u,hi)
      const poly=[A,B,C,D]
      face(A,D,C,h,col);face(A,C,B,h,col)
      face(A,B,C,h-.13,ink);face(A,C,D,h-.13,ink)
      for(const [P,Q] of [[A,D],[B,C]]){
        const pt=(p,y)=>point(p[0],y,p[1])
        tri(pt(P,h),pt(Q,h),pt(Q,h-.16),wood);tri(pt(P,h),pt(Q,h-.16),pt(P,h-.16),wood)
      }
      if(store){
        const [x,z]=polar((u+v)/2,(lo+hi)/2)
        hit(x,z,3.6,3.6,h-.13,h,0,{stair:true,footprint:(X,Z)=>{
          const [px,pz]=local(X-offset.x,Z-offset.z)
          return poly.every(([a,b],i)=>{const [c,d]=poly[(i+1)%4]
            return (c-a)*(pz-b)-(d-b)*(px-a)>=-1e-6})
        }})
      }
      return poly
    }
    const n=24,delta=(tau-2*cut)/n
    for(let k=0;k<3;k++){
      const h=k*step,plan=plans[k]
      if(k)wedge(-cut,cut,.50,rad,h,tile)
      plan.rooms.push({name:'Escalera',kind:'hall',x:core-rad,z:-rad,w:rad*2,d:rad*2})
      plan.features.push({name:'Escalera de caracol',kind:'stairs',x:core,z:1.78,to:ids.filter((_,j)=>Math.abs(k-j)===1)})
      for(let j=0;j<n;j++){
        const u=cut+delta*j,v=u+delta,t=(u+v)/2,[x,z]=polar(t,rad)
        const w=rad*2*Math.tan(delta/2)
        bar(x,z,w,.14,h,h+step,j%2?'#aca597':'#b0a99d',t)
        for(const f of [-.36,-.12,.12,.36])
          draw(x+.085*Math.sin(t)+f*w*Math.cos(t),z+.085*Math.cos(t)-f*w*Math.sin(t),.046,.035,h+.12,h+step-.12,'#948d80',t)
        draw(x,z,w,.20,h,h+.12,'#d1c7b8',t)
        if(k<2){
          const pts=wedge(u,v,.5,rad,h+(j+1)*step/n,j%2?tile:'#ad9f90')
          const mark={points:pts,kind:'step'}
          plan.footprints.push(mark);plans[k+1].footprints.push(mark)
        }else{
          const [gx,gz]=polar(t,2.14)
          if(j===0)bar(core+1.33,1.62,.08,1.36,h,h+1,ink,-cut)
        }
      }
    }
    // Keep the landing radial. Bridge its chord to the slab, then fill both shoulders.
    function infill(A,B,h){
      const minX=A[0],maxX=B[0],low=Math.min(A[1],B[1])
      const C=[maxX,rad],D=[minX,rad]
      face(A,D,C,h,tile);face(A,C,B,h,tile)
      // Custom footprint broadphase is world-aligned, so enclose the rotated patch.
      const side=Math.hypot(maxX-minX,rad-low)
      if(store)hit((minX+maxX)/2,(low+rad)/2,side,side,h-.18,h,0,{footprint:(X,Z)=>{
        const [x,z]=local(X-offset.x,Z-offset.z)
        return x>=minX&&x<=maxX&&z<=rad&&z>=A[1]+(x-minX)*(B[1]-A[1])/(maxX-minX)
      }})
    }
    for(let k=1;k<=2;k++){
      infill(polar(-cut,rad),polar(cut,rad),k*step)
      for(const sign of [-1,1]){
        for(let j=0;j<8;j++){
          const u=cut+(Math.PI/2-cut)*j/8,v=cut+(Math.PI/2-cut)*(j+1)/8
          const A=polar(sign*u,rad),B=polar(sign*v,rad)
          if(sign>0)infill(A,B,k*step)
          else infill(B,A,k*step)
        }
      }
    }
    bar(core,0,.86,.86,0,11.52,ink)
    for(let j=0;j<32;j++){
      const u=j*tau/32,v=(j+1)*tau/32
      face([core,0],polar(u,rad+.10),polar(v,rad+.10),11.53,sand)
      face([core,0],polar(v,rad+.10),polar(u,rad+.10),11.39,ink)
    }
    covers.push({x:core,z:0,w:rad*2,t:rad*2,bottom:-.2,top:11.53})
    const rooms=(k,list)=>{for(const [name,l,r,t,b] of list)
      plans[k].rooms.push({name,x:l,z:t,w:r-l,d:b-t,kind:'room',confidence:'inferred'})}
    rooms(0,[['Vestíbulo del foro',1,7,1.12,7.8],['Vestíbulo de la escuela',-6.18,.95,.65,4.4],
      ['Biblioteca',-6.18,-2,4.4,7.8],['Servicios',-6.18,-2,7.8,12],
      ['Dirección',-6.18,-2,12,15.8],['Sala de juntas',-6.18,-2,15.8,19.6],
      ['Pasillo',-2,.95,4.4,19.6],['Foro',.95,13,7.8,18],['Escenario',.95,11,18,21.8],
      ['Enlace',-9,.95,19.6,21.8],['Caja negra',-4,7,21.8,34.8],
      ['Camerinos',-9,-6,21.8,26],['Duchas',-9,-6,26,30],['Bodega',-9,-6,30,34.8],['Paso técnico',-6,-4,21.8,34.8]])
    for(let k=1;k<=2;k++)rooms(k,[[k===1?'Música':'Terraza',1,7,0,7.8],
      ['Distribuidor',-6.18,1,0,7.8],['Pasillo',-2,.95,7.8,19.6],
      [k===1?'Danza':'Aula 1',-6.18,-2,7.8,13.7],[k===1?'Ensayo':'Aula 2',-6.18,-2,13.7,19.6]])
    function partition(k,x,z,X,Z,gap,width=1.52,high=step-.18){
      const horizontal=z===Z,begin=horizontal?x:z,end=horizontal?X:Z
      const part=(l,r,base,paint)=>{
        if(r<=l)return
        const m=(l+r)/2,u=horizontal?m:x,v=horizontal?z:m,w=horizontal?r-l:.14,d=horizontal?.14:r-l
        if(!base){
          bar(u,v,w,d,k*step,k*step+high,paint)
          plans[k].footprints.push({kind:'partition',points:[[u-w/2,v-d/2],[u+w/2,v-d/2],[u+w/2,v+d/2],[u-w/2,v+d/2]]})
        }else{
          draw(u,v,w,d,k*step+base,k*step+high,paint)
          hit(u,v,w,d,k*step+base,k*step+high,0,{crossbar:true})
        }
      }
      if(gap==null){part(begin,end,0,sand);return}
      part(begin,gap-width/2,0,sand);part(gap+width/2,end,0,sand)
      part(gap-width/2,gap+width/2,2.55,ink)
      plans[k].doors.push([horizontal?gap:x,horizontal?z:gap,horizontal?width:0,horizontal?0:width])
      plans[k].doorIds.push(null)
    }
    for(let k=0;k<3;k++){
      const w=(...v)=>partition(k,...v)
      w(-6.18,k?0:.65,-6.18,19.6)
      w(7,k?0:1.12,7,7.8)
      w(-6.18,7.8,-2,7.8)
      w(-6.18,19.6,-2,19.6)
      if(k){
        // Window assemblies below own these upper spans.
        w(.95,0,.95,7.8,5.25)
        w(.95,7.8,7,7.8);w(.95,7.8,.95,19.6)
        w(-2,19.6,.95,19.6)
        w(-6.18,13.7,-2,13.7)
        w(-2,7.8,-2,13.7,10.6);w(-2,13.7,-2,19.6,16.5)
      }else{
        w(-6.18,4.4,-2,4.4);w(-2,4.4,-2,7.8,6)
        for(const [l,r] of [[7.8,12],[12,15.8],[15.8,19.6]]){
          w(-2,l,-2,r,(l+r)/2);if(r<19.6)w(-6.18,r,-2,r)
        }
        w(.95,7.8,.95,19.6,10)
        w(.95,7.8,7,7.8,4.8,2)
        w(-9,19.6,-6.18,19.6)
        w(-9,19.6,-9,34.8)
        w(-9,34.8,7,34.8)
        w(7,21.8,7,34.8)
        w(-4,21.8,-4,34.8,23.4)
        w(-9,21.8,-6,21.8)
        w(-4,21.8,7,21.8,1.4,2)
        for(const [l,r] of [[21.8,26],[26,30],[30,34.8]]){
          w(-6,l,-6,r,(l+r)/2)
          if(r<34)w(-9,r,-6,r)
        }
        for(const [x,z,X,Z] of [[7,7.8,13,7.8],[13,7.8,13,18],[11,18,13,18],[11,18,11,21.8],[7,21.8,11,21.8]])
          w(x,z,X,Z,null,0,8.32)
      }
    }
    function furniture(k,x,z,w,d,h,col){
      bar(x,z,w,d,k*step,k*step+h,col);plans[k].furniture.push([x,z,w,d])
    }
    function bench(k,x,z,w,yaw=0){
      const level=k*step,dir=Math.cos(yaw)
      furniture(k,x,z,w,.52,.48,wood)
      bar(x,z-dir*.225,w,.07,level+.48,level+.91,ink)
      for(let j=0;j<3;j++)draw(x,z-dir*.18,w,.035,level+.54+j*.13,level+.62+j*.13,wood)
      const [u,v]=world(x,z)
      const gate={stagePitch:.18,get inside(){
        const [X,Z,y]=localPos(),d=(Z-z)*dir
        if(Math.abs(y-level)>.2||Math.abs(X-x)>w/2+.20||d<-.01||d>1.5)return false
        const target=x+Math.max(-w/2+.29,Math.min(w/2-.29,X-x))
        return !bars.some(q=>{
          if(q.lo>=level+1.15||q.hi<=level||near(q,target,z,0))return false
          const A=X-q.x,B=Z-q.z,dx=target-X,dz=z-Z
          const m=A*q.C-B*q.S,n=A*q.S+B*q.C
          const r=dx*q.C-dz*q.S,t=dx*q.S+dz*q.C
          return Math.abs(m+r/2)<=q.w/2+Math.abs(r)/2&&
            Math.abs(n+t/2)<=q.d/2+Math.abs(t)/2&&
            Math.abs(m*t-n*r)<=q.w/2*Math.abs(t)+q.d/2*Math.abs(r)
        })
      }}
      if(offset)seats.push([new T.Matrix4().makeRotationY(a+yaw)
        .scale(new T.Vector3(w/2.78,1,1)).setPosition(u,Y+level,v),gate])
    }
    furniture(0,2.22,2.15,1.78,.69,1.02,wood)
    plans[0].features.push({kind:'service',name:'Taquilla',x:2.22,z:2.8})
    bench(0,2.48,4.1,1.94)
    for(let j=0;j<5;j++)for(const x of [2.69,7,10.84])bench(0,x,11.65+j*1.27,x===7?3.25:2.58)
    for(let j=0;j<3;j++)for(const x of [-1.3,3.9])bench(0,x,25+j*1.45,3.42)
    for(let j=0;j<9;j++)draw(5.9,19.45+j*.25,9.4,.245,.002,.009,j%2?black:ink)
    for(const [x,z] of [[-5.7,6.1],[-8.5,32.4],[-8.5,24]]){
      furniture(0,x,z,.52,2.55,1.88,wood)
      for(let j=0;j<5;j++)draw(x+.27,z,.05,2.53,.15+j*.35,.19+j*.35,ink)
    }
    for(const z of [9.1,10.95]){
      furniture(0,-5.54,z,.72,.51,.43,'#efeadd')
      furniture(0,-3.22,z,.54,.67,.83,'#cec5b9')
    }
    partition(0,-6.18,10,-4,10)
    plans[0].features.push({kind:'restroom',name:'Sanitarios',x:-4.5,z:9.1})
    furniture(0,-8.6,28,.46,2.9,1.96,'#839ea1')
    for(const z of [13.9,17.7]){
      furniture(0,-5.36,z,.85,2.42,.76,wood);bench(0,-3.65,z-1.24,1.4)
    }
    for(let k=1;k<3;k++){
      bench(k,-4.67,3.4,1.9)
      for(const z of [8.8,14.75]){
        bench(k,-4.16,z,2.7)
        furniture(k,-4.15,z+3.62,3.28,.48,.88,wood)
      }
      bench(k,4.4,1.34,2.5)
      furniture(k,4.38,6.76,3.73,.55,.87,ink)
    }
    const pane=new T.MeshStandardMaterial({color:'#91aeb5',transparent:true,opacity:.38,side:T.DoubleSide,depthWrite:false,roughness:.19})
    const frame=new T.MeshLambertMaterial({color:ink}),orange=new T.MeshLambertMaterial({color:'#cf692a'})
    const beam=new T.MeshLambertMaterial({color:'#fff0cc',emissive:'#ffdfa8'})
    function part(group,x,y,z,w,h,d,mat,key){
      const piece=obj(new T.BoxGeometry(w,h,d),mat,key,group)
      piece.position.set(x,y,z);piece.userData.glass=mat===pane
      return piece
    }
    for(const k of [1,2]){
      const h=k*step
      // Real cuts in the recessed school frontage, no opaque pane backing.
      for(const [l,r] of [[-6.18,core-rad],[core+rad,7]]){
        const m=(l+r)/2
        bar(m,0,r-l,.19,h,h+1.02)
        draw(m,0,r-l,.19,h+2.8,h+step-.18,sand)
        hit(m,0,r-l,.19,h+2.8,h+step-.18)
        part(root,m,h+1.91,0,r-l,1.78,.035,pane,'ventana-'+k+'-'+l)
        for(let j=0;j<=4;j++)draw(l+(r-l)*j/4,0,.075,.17,h+1.02,h+2.8,ink)
        ;(plans[k].glazingLines??=[]).push([l,0,r,0])
      }
    }
    const gates=[]
    for(const [i,d] of doors.entries()){
      const {x,z}=d,[u,v]=world(x,z)
      const l=i?-6.42:core+rad-.22,r=i?core-rad+.22:7
      const half=.96
      for(const [m,n] of [[l,x-half],[x+half,r]])if(n>m)bar((m+n)/2,z,n-m,.2,0,2.6)
      draw((l+r)/2,z,r-l,.22,2.6,step-.18,sand)
      hit((l+r)/2,z,r-l,.22,2.6,step-.18,0,{crossbar:true})
      const side=i?-6.42:7
      bar(side,z/2,.18,z,0,step-.18)
      for(let j=0;j<Math.floor((r-l)/.105);j++)draw(l+.05+j*.105,z-.12,.048,.05,2.8,3.58,'#928879')
      const info={x:u,z:v,normal:a+Math.PI,length:half*2,id:d.id,primary:i===0,
        thresholdDepth:z+.24,glazedEntry:true,y:Y}
      b.doors.push(info)
      plans[0].doors.push([x,z,half*2,0]);plans[0].doorIds.push(d.id)
      plans[0].features.push({name:d.label,x,z,id:d.id,kind:'exit',publicEntry:true,outdoors:true,to:[]})
      const pair=[]
      function pose(side,t){
        const yaw=-side*t*Math.PI/2,C=Math.cos(yaw),S=Math.sin(yaw)
        return {x:x+side*half*(1-C/2),z:z+side*half*S/2,w:half,d:.16,C,S,lo:0,hi:2.6,yaw}
      }
      function clearance(q,X,Z){
        const dx=X-q.x,dz=Z-q.z
        return Math.hypot(Math.max(0,Math.abs(dx*q.C-dz*q.S)-half/2),
          Math.max(0,Math.abs(dx*q.S+dz*q.C)-.08))
      }
      function initial(side,t){
        const [U,V,F]=localPos()
        if(F> -1.65&&F<2.6&&Math.abs(U-x)<2.25&&Math.abs(V-z)<2.8){
          if(clearance(pose(side,1),U,V)>.41)t=1
          else if(clearance(pose(side,t),U,V)<.41){
            let best=-1
            for(let j=0;j<=32;j++){
              const gap=clearance(pose(side,j/32),U,V)
              if(gap>best){best=gap;t=j/32}
            }
          }
        }
        return t
      }
      for(const side of [-1,1]){
        const t=initial(side,live?.gates[i]?.pair.find(l=>l.side===side)?.t??0)
        const group=new T.Group();root.add(group)
        const key=d.id+'/'+side
        part(group,0,1.3,0,.84,2.42,.035,pane,key+'/vidrio')
        for(const sign of [-1,1]){
          part(group,.45*sign,1.3,0,.06,2.60,.09,frame,key+'/marco'+sign)
          part(group,0,1.30+sign*1.255,0,.84,.09,.09,frame,key+'/borde'+sign)
        }
        part(group,-side*.35,1.09,0,.055,.44,.16,orange,key+'/tirador')
        const q=pose(side,t),mark={kind:'partition',points:[]}
        const collider=hit(q.x,q.z,q.w,q.d,0,2.6,q.yaw,{sweepRadius:2.25})
        const leaf={side,t,q,sync(value){
          leaf.t=value;Object.assign(q,pose(side,value))
          group.position.set(q.x,0,q.z);group.rotation.y=q.yaw
          const [wx,wz]=world(q.x,q.z)
          if(collider)Object.assign(collider,{x:wx+offset.x,z:wz+offset.z,c:Math.cos(a+q.yaw),s:Math.sin(a+q.yaw)})
          mark.points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([j,k])=>
            [q.x+j*.48*q.C+k*.08*q.S,q.z-j*.48*q.S+k*.08*q.C])
        }}
        leaf.sync(t);bars.push(q);pair.push(leaf);plans[0].footprints.push(mark)
      }
      gates.push({pair,recheck(){
        for(const l of pair)l.sync(initial(l.side,l.t))
      },advance(X,Z,h,dt){
        const body=h> -1.65&&h<2.6
        const aim=body&&Math.abs(X-x)<2.35&&Math.abs(Z-z)<3.3?1:0
        let changed=false
        for(const leaf of pair){
          const goal=leaf.t+Math.sign(aim-leaf.t)*Math.min(dt,Math.abs(aim-leaf.t))
          let t=leaf.t
          for(let j=0;j<32&&t!==goal;j++){
            const v=t<goal?Math.min(t+.008,goal):Math.max(t-.008,goal)
            if(body){
              const dist=clearance(pose(leaf.side,v),X,Z)
              if(dist<.43&&dist<=clearance(pose(leaf.side,t),X,Z))break
            }
            t=v
          }
          if(t!==leaf.t){leaf.sync(t);changed=true}
        }
        return changed
      }})
    }
    for(let j=0;j<3;j++)draw(1.5+j*.82,1,.73,.23,1.25,2.13,'#998f7f')
    // Close the returns between the recessed first floor and the surveyed ends.
    for(const [l,r] of [[-edge,-6.42],[7,edge]])bar((l+r)/2,0,r-l,.2,0,step*3)
    bar(-6.3,.325,.24,.65,step,step*3)
    bar(-6.3,.65,.24,.14,0,step)
    // Quarters above the forum remain open to the high ceiling.
    for(const [l,r] of [[.95,7]]){
      draw((l+r)/2,7.8,r-l,.14,step-.18,step,sand)
    }
    const lights=[]
    for(const [x,z,h] of [[4.7,3.8,3.43],[-4.6,2.84,3.43],[5,11,7.86],[1,27,7.9],
      [-.42,5,7.26],[-.42,5,11.1],[-.4,13.8,3.4],[-.4,13.8,7.25],[-.4,13.8,11.1]]){
      const o=part(root,x,h,z,1.16,.074,.23,beam,'luz-'+lights.length)
      o.userData.lightSource=true;lights.push(o.userData)
      if(h<4&&z<5){
        const bulb=new T.PointLight(0xffe9c5,7,6,2)
        bulb.position.set(x,h-.09,z);bulb.userData.lightSource=true;root.add(bulb)
      }
    }
    for(const x of [3.13,6.43]){
      bar(x,.05,.42,.42,0,.46,red)
      for(let j=0;j<7;j++)draw(x+.135*Math.sin(j),.05+.14*Math.cos(j),.096,.12,.46,.84+.22*Math.sin(2*j),'#476042',j)
    }
    const stamp=()=>performance.now()
    let then=stamp()
    state={plans,Y,ref,grade,blocked,gates,move(x,z){
      const now=stamp(),dt=Math.max(0,Math.min(.21,(now-then)/450));then=now
      const h=localPos()[2]
      let changed=false
      for(const door of gates)if(door.advance(x,z,h,dt))changed=true
      if(changed)plans[0]={...plans[0]}
    }}
    pending.set(parent,state)
    if(parent.parent)publish()
    else parent.addEventListener('added',publish)
  }
}
