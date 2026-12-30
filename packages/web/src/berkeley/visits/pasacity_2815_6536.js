// map-ref: pasadena-city-hall · 100 N Garfield Avenue, Pasadena, CA.
// https://www.cityofpasadena.net/about-pasadena/city-hall/ (1927 dimensions, tower)
// https://ww2.cityofpasadena.net/2005%20agendas/Nov_14_05/7A1%20ATTACHMENT%20A%20PART%202.pdf#page=16
// Nov 14 2005 Item 6.D.2, sheet 8 First Floor Plan. West concourse,
// open garden, east arcade and central stair. No office or stair-tower entry.
// https://tile.loc.gov/storage-services/master/pnp/habshaer/ca/ca1300/ca1300/data/ca1300data.pdf#page=5
// HABS CA-420 (1981) pp5–7 vault, granite paths, tile, bronze lamps, fountain.
// https://www.cityofpasadena.net/wp-content/uploads/Pasadena-City-Hall-Front-1.jpg
// https://www.cityofpasadena.net/wp-content/uploads/Pasadena-City-Hall-Courtyard.jpg
// https://www.cityofpasadena.net/wp-content/uploads/Pasadena-City-Hall-Back.jpg
// https://npr.brightspotcdn.com/dims3/default/strip/false/crop/5333x4000%2B333%2B0/resize/5333x4000%21/?url=http%3A%2F%2Fnpr-brightspot.s3.amazonaws.com%2F68%2Fd5%2Faf7bab1a4c31b5b3b950cb0d9a56%2Fap24225766793749.jpg
// https://static.wixstatic.com/media/a5461c_0223ebcf6f984c29a51d687c5dc6c6b8f000.jpg/v1/fill/w_980%2Ch_551%2Cal_c%2Cq_85%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/a5461c_0223ebcf6f984c29a51d687c5dc6c6b8f000.jpg
// OpenFreeMap 20261220_080001_pt / OSM. Ground plan fit only. Stair counts,
// arcade pitch, grades, lanterns, seating and mouldings are estimates.
// Only the central three east bays are connected. No door leaves at open arches.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {round} from '../../mechanics/climb/solids.js'
import {bindVisitSlab} from '../terrain.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='pasadena-city-hall',name='Pasadena City Hall'
const eastShape=[[689,3119],[690,3267],[684,3267],[684,3254],[682,3251],[681,3128],[683,3127],[683,3113],[689,3113]]
const westShape=[[606,3199],[606,3203],[603,3203],[602,3205],[602,3215],[600,3215],[600,3253],[601,3252],[613,3252],[615,3254],[615,3266],[667,3266],[668,3253],[669,3251],[682,3251],[684,3254],[684,3267],[690,3267],[690,3261],[710,3261],[714,3266],[714,3293],[710,3298],[573,3298],[569,3294],[569,3220],[566,3219],[565,3214],[555,3214],[556,3205],[551,3203],[551,3201],[553,3201],[553,3199],[551,3199],[551,3183],[553,3183],[553,3172],[555,3172],[555,3167],[567,3167],[568,3162],[568,3087],[572,3083],[708,3082],[712,3086],[712,3115],[708,3119],[689,3119],[689,3113],[683,3113],[683,3127],[681,3128],[669,3128],[666,3127],[666,3115],[613,3115],[614,3116],[614,3128],[612,3129],[600,3129],[600,3167],[601,3167],[601,3179],[604,3179],[604,3182],[606,3182]]
const stone='#ecd9b8',trim='#fff0d5',shade='#c0a682',bronze='#493f32',tile='#a85c43'
const signs=[-1,1]
export function apply(data,frame,key,i,j){
  if(i!==2815||j!==6536)return
  const u=frame.span/4096,ox=(i+640.5/4096-frame.ox)*frame.span,oz=(j+3191/4096-frame.oz)*frame.span
  const U=n=>(n-640.5)*u
  const houses=Array.from(data.cells.values()).flatMap(c=>c.houses)
  function match(shape){
    const found=houses.filter(h=>{
      const r=h.rim?.[0]
      if(r?.length!==shape.length)return false
      const near=([x,z],[a,b])=>Math.hypot(x-ox-U(a),z-oz-(b-3191)*u)<.08
      const k=r.findIndex(p=>near(p,shape[0]))
      return k>=0&&shape.every((p,n)=>near(r[(k+n)%r.length],p))
    })
    if(found.length!==1)return
    const h=found[0]
    if(!h.lift&&!h.part&&!h.model&&!h.profile&&!h.tiered&&!h.protected&&!h.authored&&!h.campusArt&&!h.residence)return h
  }
  const west=match(westShape),east=match(eastShape)
  if(!west||!east)return
  const W=U(551),A=U(606),B=U(681+63/123),E=U(689+72/148)
  const bays=[-4.42,0,4.42],radius=3.32,small=1.54,edge=6.32
  // First floor, sheet 8: two pairs of freestanding piers under the tower.
  // Preserve both portal widths. Return blocks stop short of the side aisles.
  const wide=7.75,westHeight=7.4,from=W+3.4,to=A-5.35
  const pierX=[.31,.51].map(t=>W+t*(A-W)),pierZ=radius+1
  const rooms=[
    {id:'west',x:W,z:-wide,w:A-W,d:2*wide,name:'Grand concourse',kind:'hall'},
    {id:'garden',x:A,z:-10,w:B-A,d:20,name:'Fountain courtyard',kind:'room'},
    {id:'east',x:B,z:-edge,w:E-B,d:2*edge,name:'East arcade',kind:'hall'}]
  const doors=[[W,0,0,2*radius],[A,0,0,2*radius]]
  for(const z of bays)for(const x of [B,E])doors.push([x,z,0,2*small])
  const features=[{id:id+'-west',kind:'exit',x:W,z:0,name:'Garfield Avenue',publicEntry:true,outdoors:true,to:[]},
    {id:id+'-east',kind:'exit',x:E,z:-4.42,name:'East steps',publicEntry:true,outdoors:true,to:[]}]
  const footprints=[],obstacles=[]
  const plans=[{building:id,id:'1',floorLabel:'First floor',partial:true,estimated:true,y:0,revision:2,
    source:'https://ww2.cityofpasadena.net/2005%20agendas/Nov_14_05/7A1%20ATTACHMENT%20A%20PART%202.pdf#page=16',
    rooms,doors,features,footprints,windows:[],furniture:[],links:[]}]
  const items=[],seats=[]
  function item(x,z,w,d,h,color,kind='partition'){
    items.push({x,z,w,d,h,color})
    obstacles.push([x,0,z,w,h,d])
    footprints.push({kind,points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  for(const k of signs){
    const mid=k*(wide+radius)/2
    item((W+from)/2,mid,from-W,wide-radius,westHeight,stone)
    item((to+A)/2,mid,A-to,wide-radius,westHeight,stone)
    item((from+to)/2,k*(wide-.1),to-from,.2,westHeight,stone)
    for(const x of pierX)item(x,k*pierZ,1.88,2,westHeight,stone)
    item((B+E)/2,k*2.21,E-B,4.42-2*small,4.3,stone)
    item((B+E)/2,k*6.14,E-B,.36,4.3,stone)
    for(const x of [-10.8,11.5]){
      item(x,k*8.7,2.58,.72,.55,shade,'furniture')
      seats.push([x,k*8.7,k])
    }
  }
  // Walk around the basin via mapped path vertices 626/655 and 3177/3204.
  const basin=3.55,urnX=5.35,urnZ=11.22
  const circle=Array.from({length:24},(_,i)=>[basin*Math.cos(i*Math.PI/12),basin*Math.sin(i*Math.PI/12)])
  footprints.push({kind:'furniture',points:circle})
  for(let j=-6;j<=6;j++){
    const w=2*Math.sqrt(basin**2-(j*.53)**2)
    obstacles.push([0,0,j*.53,w,1,.53])
  }
  const paths=[
    {dir:-1,x:W,n:8,pitch:.38,half:3.85,landing:1.45,z:0},
    {dir:1,x:E,n:12,pitch:.37,half:6.84,landing:1.65,z:-4.42}]
  for(const p of paths)p.run=p.landing+(p.n-1)*p.pitch
  const onStair=(p,x,z)=>Math.abs(z)<=p.half&&(x-p.x)*p.dir>=0&&(x-p.x)*p.dir<=p.run
  const inStone=(x,z)=>x<A&&items.some(q=>q.x<A&&Math.abs(x-q.x)<q.w/2&&Math.abs(z-q.z)<q.d/2)
  const roomAt=(x,z)=>inStone(x,z)?undefined:rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  function stair(p,x){
    const t=Math.max(0,(x-p.x)*p.dir-p.landing)
    return p.y-Math.min(p.n-1,Math.ceil(t/p.pitch))*p.rise
  }
  const previous=data.mask.paving
  data.mask.paving=(x,z)=>{
    const a=x-ox,b=z-oz
    return !!roomAt(a,b)||paths.some(p=>onStair(p,a,b))||!!previous?.(x,z)
  }
  function attach(h,index){
    const p=paths[index],isEast=!!index,dir=p.dir
    const start=isEast?B:W,end=isEast?E:A,r=isEast?small:radius
    const spring=isEast?2.55:westHeight,arches=isEast?bays:[0]
    const openings=isEast?Array.from({length:13},(_,i)=>(i-6)*4.42):arches
    const ring=h.rim[0],cuts=new Map()
    for(let n=0;n<ring.length;n++){
      const [x,z]=ring[n],[v,t]=ring[(n+1)%ring.length]
      if((z>oz)===(t>oz))continue
      const mid=x+(v-x)*(oz-z)/(t-z)-ox
      if(Math.min(Math.abs(mid-start),Math.abs(mid-end))>.04)continue
      const at=b=>[x+(v-x)*(oz+b-z)/(t-z),oz+b]
      cuts.set(n,{mid,at,lo:Math.min(z,t)-oz,hi:Math.max(z,t)-oz})
    }
    if(cuts.size!==2)return
    const outer=[...cuts].find(([,cut])=>Math.abs(cut.mid-p.x)<.04)?.[0]
    if(outer==null)return
    const door={x:ox+p.x,z:oz+p.z,normal:dir*Math.PI/2,length:2*r,primary:true}
    const lamps=isEast?bays.map(z=>[(B+E)/2,3.15,z]):[W+5,W+13.6,A-5].map(x=>[x,6.45,0])
    if(!isEast)for(const k of signs)lamps.push([(pierX[0]+pierX[1])/2,4.85,k*5.95])
    function spans(cut,solid,opening){
      let last=cut.lo
      for(const z of openings){
        solid(last,z-r)
        opening?.(z)
        last=z+r
      }
      solid(last,cut.hi)
    }
    function inside(x,z){
      let hit=false
      for(const ring of h.rim)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
        const [a,b]=ring[i],[c,d]=ring[j]
        if((z>b)!==(z>d)&&x<a+(c-a)*(z-b)/(d-b))hit=!hit
      }
      return hit
    }
    let ground,origin
    function interior(b,{ground:g,store,solid,offset}){
      ground=g;origin=offset
      p.y=g(ox,oz)+1.49
      const toe=p.x+dir*p.run
      p.rise=(p.y-g(ox+toe,oz+p.z))/p.n
      if(!store)return
      const put=(x,z,w,d,lo,hi,type='wall')=>store.add(solid(ox+x+offset.x,oz+z+offset.z,
        w/2,d/2,0,offset.y+p.y+lo,offset.y+p.y+hi,type,{noGrip:true}))
      const slab=(x,z,w,d)=>put(x,z,w,d,-2.4,0,'smooth')
      slab((start+end)/2,0,end-start,2*(isEast?edge:r))
      if(!isEast){
        const cx=(W+A)/2
        function tower(x,z,r,y,high){
          store.add(round(ox+x+offset.x,oz+z+offset.z,r,offset.y+b.eave+y,offset.y+b.eave+high,'wall',{noGrip:true}))
        }
        for(const [r,y,high] of [[10.7,0,.72],[10.5,10.72,11.88],[9.9,17,18.25],[2.5,25.8,26.65],[2.55,30.64,34.38],[.8,34.38,38.7]])tower(cx,0,r,y,high)
        for(let i=0;i<8;i++){
          const t=i*Math.PI/4
          tower(cx+8.65*Math.cos(t),8.65*Math.sin(t),1.33,.25,17.05)
          tower(cx+1.83*Math.cos(t),1.83*Math.sin(t),.245,26.44,30.84)
        }
        for(let i=0;i<16;i++)tower(cx,0,8.23*Math.cos(i*Math.PI/32),18.25+7.92*Math.sin(i*Math.PI/32),18.25+7.92*Math.sin((i+1)*Math.PI/32))
        slab((A+B)/2,0,B-A,20)
        for(const k of signs)for(const side of signs){
          const x=side*urnX,z=k*urnZ
          const base=p.y+(g(ox+x,oz+k*28)+.03-p.y)*(urnZ-10)/18
          store.add(round(ox+x+offset.x,oz+z+offset.z,.62,offset.y+base-.1,offset.y+base+1.67,'wall',{noGrip:true}))
        }
        store.add(round(ox+offset.x,oz+offset.z,1.14,offset.y+p.y,offset.y+p.y+5.85,'wall',{noGrip:true}))
        for(const k of signs){
          const z=k*(wide+radius)/2
          slab((from+to)/2,z,to-from,wide-radius)
          put((from+to)/2,z,to-from,wide-radius,spring,spring+.22)
        }
        for(const [x,,z,w,height,d] of obstacles)if(Math.abs(z)<3.6&&Math.abs(x)<.1)put(x,z,w,d,0,height)
      }
      for(const q of items)if((q.x>=B)===isEast)put(q.x,q.z,q.w,q.d,0,q.h)
      for(const z of arches)put((start+end)/2,z,end-start,2*r,spring,spring+r+.16)
      slab(p.x+dir*p.landing/2,0,p.landing,2*p.half)
      for(let n=1;n<p.n;n++){
        const x=p.x+dir*(p.landing+(n-.5)*p.pitch),y=-n*p.rise
        put(x,0,p.pitch,2*p.half,-2.5,y,'smooth')
        for(const z of isEast?[0]:[-3.09,3.09])put(x,z,p.pitch,.09,y,y+.94)
      }
      if(!isEast)for(const k of signs)for(const z of [4.24,5.88])put(W-.62,k*z,1.28,1.28,-2,11)
    }
    function drawElevation(b,{i,parent,T,box,quad,top,signs:plates}){
      const cut=cuts.get(i)
      if(!cut||p.y==null)return false
      const Y=p.y
      const face=(l,m,low,high)=>{
        const [x,z]=cut.at(l),[v,t]=cut.at(m)
        const a=[x,top,z],b=[v,top,t],c=[v,high,t],d=[x,low,z]
        quad(a,b,c,d,stone);quad(d,c,b,a,stone)
      }
      spans(cut,(l,m)=>face(l,m,Y-5,Y-5),z=>{
        for(let j=0;j<20;j++){
          const a=j*Math.PI/20,b=(j+1)*Math.PI/20
          face(z-r*Math.cos(a),z-r*Math.cos(b),Y+spring+r*Math.sin(a),Y+spring+r*Math.sin(b))
        }
      })
      if(i!==outer)return true
      b.doors.push({...door,y:Y,thresholdDepth:p.run})
      plates.push({name:'CITY HALL',theme:{tint:stone},engraved:true,letterHeight:isEast?.26:.53,
        projection:.025,plaque:Y+(isEast?4.48:11.8),
        front:{nx:dir,nz:0,a:ox+p.x+dir*(isEast?.07:.09),c:oz,l:isEast?2.3:5.6}})
      const root=new T.Group()
      root.position.set(ox,Y,oz);parent.add(root)
      const covers=G.sys.rainCovers??=new Map()
      const depth=isEast?edge:r
      const volumes=[{x:(start+end)/2,z:0,w:end-start,t:2*depth,bottom:-2.4,top:top-Y}]
      const bands=[[start,end,-depth,depth]]
      if(!isEast){
        bands.push([from,to,-wide,wide])
        volumes.push({x:(from+to)/2,z:0,w:to-from,t:2*wide,bottom:-2.4,top:spring+.22})
      }
      covers.set(root,volumes)
      const release=bindVisitSlab(ground,parent,[ox,oz,1,0],bands)
      const materials=new Map(),geometries=new Map()
      function mesh(key,create,color,x,y,z,w,height,d,light=false,glass=false){
        if(!geometries.has(key))geometries.set(key,create())
        if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,
          roughness:glass?.12:.78,transparent:glass,opacity:glass?.34:1,depthWrite:!glass,emissive:light?0xffd391:0}))
        const m=new T.Mesh(geometries.get(key),materials.get(color))
        m.position.set(x,y,z);m.scale.set(w,height,d)
        Object.assign(m.userData,{glass,lightSource:light});root.add(m)
        return m
      }
      const drum=(x,y,z,w,h,color,t=1)=>mesh('drum'+t,()=>new T.CylinderGeometry(.5*t,.5,1,32),color,x,y,z,w,h,w)
      const block=(x,y,z,w,h,d,color)=>box(ox+x,Y+y,oz+z,w,h,d,0,color)
      function floor(x,z,w,d,n,m,colors){
        block(x,-1.22,z,w,2.36,d,shade)
        for(let a=0;a<n;a++)for(let j=0;j<m;j++)
          block(x+w*((a+.5)/n-.5),-.02,z+d*((j+.5)/m-.5),w/n-.008,.04,d/m-.008,colors[(a+3*j+a*j)%colors.length])
      }
      floor((start+end)/2,0,end-start,2*(isEast?edge:r),isEast?6:34,isEast?18:10,[tile,'#b37051','#a86446','#ba7955'])
      floor(p.x+dir*p.landing/2,0,p.landing,2*p.half,2,10,[stone,shade,'#d6bd9a'])
      for(let n=1;n<p.n;n++){
        const x=p.x+dir*(p.landing+(n-.5)*p.pitch),y=-n*p.rise
        block(x,(y-2.4)/2,0,p.pitch,y+2.4,p.half*2,n%2?stone:'#e2ceb0')
        block(x,y-.03,p.half-.04,p.pitch,.06,.08,trim)
        for(const z of isEast?[0]:[-3.09,3.09]){
          if(n%3===1||n===p.n-1)drum(x,y+.47,z,.068,.94,bronze)
          const rail=mesh('bar',()=>new T.BoxGeometry(),bronze,x,y+.94,z,Math.hypot(p.pitch,p.rise)+.01,.075,.075)
          rail.rotation.z=-dir*Math.atan2(p.rise,p.pitch)
        }
      }
      for(const q of items)if((q.x>=B)===isEast){
        if(q.x>A&&q.x<B)block(q.x,.215,q.z,2.52,.43,.66,q.color)
        else block(q.x,q.h/2,q.z,q.w,q.h,q.d,q.color)
      }
      // Barrel soffits and recessed coffer panels. Local +Z is south.
      for(const z of openings){
        for(let j=0;j<24;j++){
          const t=(j+.5)*Math.PI/24
          function strip(x,width,rad,thickness,len,color){
            const m=mesh('bar',()=>new T.BoxGeometry(),color,x,spring+rad*Math.sin(t),z+rad*Math.cos(t),width,thickness,len)
            m.rotation.x=Math.PI/2-t
          }
          strip((start+end)/2,end-start+.08,r+.055,.12,r*.134,stone)
          for(const x of [start-.08,end+.08])strip(x,.21,r+.19,.38,(r+.19)*.129,j%2?trim:stone)
          if(!isEast&&j%2)for(let k=0;k<12;k++)
            strip(W+(k+.5)*(A-W)/12,1.82,r-.02,.05,.33,'#bfa887')
        }
      }
      if(isEast){
        for(const z of openings){
          if(Math.abs(z)<=edge)continue
          block((B+E)/2,-.9,z,E-B,1.8,4.42,stone)
          block((B+E)/2,.014,z,E-B,.028,4.42,tile)
          for(const x of [B+.14,E-.14]){
            for(let j=-8;j<=8;j++)block(x,.56,z+j*.174,.035,1.12,.035,bronze)
            for(const y of [.12,1.1])block(x,y,z,.074,.074,2*r,bronze)
          }
        }
      }
      if(!isEast){
        for(const k of signs){
          const side=k*(wide+radius)/2,middle=(from+to)/2
          floor(middle,side,to-from,wide-radius,23,7,[tile,'#b37051','#a86446','#ba7955'])
          block(middle,spring+.11,side,to-from,.22,wide-radius,stone)
          for(const y of [.35,6.9,7.25]){
            block(middle,y,k*(wide-.2),to-from,.18,.14,trim)
            for(const x of pierX)block(x,y,k*pierZ,2.02,.18,2.12,trim)
            for(const [l,h] of [[W,from],[to,A]])block((l+h)/2,y,k*radius,h-l,.18,.23,trim)
          }
          for(const z of [4.24,5.88]){
            drum(W-.62,5.37,k*z,1.24,10.74,stone,.93)
            for(let n=0;n<18;n++)drum(W-.62,.82+n*.54,k*z,1.28,.08,trim)
            for(const y of [.32,10.42])drum(W-.62,y,k*z,1.54,.64,trim)
          }
        }
        for(const y of [10.95,11.34,12.4])block(W-.41,y,0,1.34,.29,14.2,trim)
        // Tower over the mapped west wing. Four open axis bays, copper
        // lantern and tiled dome. City dimensions converted from feet.
        const cx=(W+A)/2,h=top-Y
        const ring=(y,w,height,color,t=1)=>drum(cx,h+y,0,w,height,color,t)
        ring(.36,21.4,.72,trim)
        for(let n=0;n<8;n++){
          const t=n*Math.PI/4,x=cx+8.65*Math.cos(t),z=8.65*Math.sin(t)
          drum(x,h+5.6,z,2.66,10.7,stone)
          for(const y of [1,10.5])drum(x,h+y,z,3,.64,trim)
          drum(x,h+14,z,1.85,6.1,stone)
        }
        ring(11.3,21,1.16,trim);ring(17.65,19.8,1.27,stone,.92)
        mesh('dome',()=>new T.SphereGeometry(.5,48,20,0,Math.PI*2,0,Math.PI/2),tile,cx,h+18.25,0,16.46,15.85,16.46)
        for(let j=1;j<12;j++){
          const t=j*.117
          ring(18.25+7.92*Math.sin(t),16.5*Math.cos(t),.09,'#973e32')
        }
        ring(26.3,5,.68,trim)
        for(let j=0;j<8;j++)drum(cx+1.83*Math.cos(j*Math.PI/4),h+28.64,1.83*Math.sin(j*Math.PI/4),.49,4.4,stone)
        ring(31,5.1,.72,trim);ring(32.82,4.69,3.1,'#668078',.35)
        ring(35.32,1.6,2,stone,.58);ring(37.51,.66,2.39,bronze,.18)
        floor((A+B)/2,0,B-A,20,24,14,['#d8bf95','#dfc79e','#d6bd94','#dcc69e'])
        for(const [x,z,k] of seats){
          const matrix=new T.Matrix4().makeScale(2.58/2.78,.55/.52,1)
          if(k>0)matrix.premultiply(new T.Matrix4().makeRotationY(Math.PI))
          addBench(parent,matrix.setPosition(x+ox,Y,z+oz),origin)
          block(x,.49,z,2.58,.12,.72,trim)
        }
        // The two sloping garden margins meet the existing grade beyond
        // the visitor circuit. Keep both ends of the courtyard uncovered.
        for(const k of signs){
          const point=(x,z)=>[ox+x,z===10?Y:ground(ox+x,oz+k*z)+.03,oz+k*z]
          const a=point(A,10),b=point(A,28),c=point(B,28),d=point(B,10)
          if(k>0)quad(a,b,c,d,'#72804d');else quad(d,c,b,a,'#72804d')
        }
        // Cast stone, stepped lobes, masks and two tiers of spouts.
        // https://upload.wikimedia.org/wikipedia/commons/0/01/Courtyard_of_Pasadena_City_Hall.jpg
        // https://upload.wikimedia.org/wikipedia/commons/c/c7/Courtyard_fountain_and_bell_tower_at_Pasadena_City_Hall%2C_California.jpg
        // https://images.trvl-media.com/place/553248635153736273/44e2b72f-6ce2-4b25-8633-b9def1534f59.jpg
        // Estimated profile and planting. Retain the existing 3.55 m envelope.
        const tau=2*Math.PI,vec=(x,y,z)=>new T.Vector3(x,y,z)
        let seed=1927
        const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
        const grain=new Uint8Array(128*128*4)
        for(let i=0;i<grain.length;i+=4){
          const x=i/4%128,z=Math.floor(i/512)
          const v=Math.min(255,211+random()*41+10*Math.sin(tau*x/32+Math.cos(tau*z/16)))
          grain.set([v,v,v,255],i)
        }
        const texture=new T.DataTexture(grain,128,128)
        texture.wrapS=texture.wrapT=T.RepeatWrapping
        texture.generateMipmaps=true
        texture.minFilter=T.LinearMipmapLinearFilter
        texture.magFilter=T.LinearFilter
        texture.needsUpdate=true
        const finish=(key,color,roughness,glow,map=null)=>{
          const material=new T.MeshStandardMaterial({color,roughness,map,emissive:glow,side:T.DoubleSide})
          materials.set(key,material)
          return material
        }
        const pale=finish('rim','#ead3ae',.8,0x33261b,texture)
        const ochre=finish('carving','#bb935f',.69,0x24170d,texture)
        const wet=finish('patina','#80664e',.44,0x130d08,texture)
        const water=finish('pool','#448b91',.19,0x123639)
        const spray=finish('jet','#d4f4f5',.16,0x719fae)
        const leaf=finish('garden','#ffffff',.87,0x050904)
        function own(key,g){
          geometries.set('court-'+key,g)
          return g
        }
        function place(g,m,x,y,z){
          const part=new T.Mesh(g,m)
          part.position.set(x,y,z)
          part.userData.glass=false;part.userData.lightSource=false
          root.add(part)
          return part
        }
        function profile(key,points,segments=48,flute=0,count=0){
          const g=new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),segments)
          const pos=g.attributes.position,uv=g.attributes.uv
          for(let i=0;i<pos.count;i++){
            const t=uv.getX(i)*tau,f=1-flute*(1-Math.cos(count*t))*.5
            pos.setXYZ(i,pos.getX(i)*f,pos.getY(i),pos.getZ(i)*f)
            uv.setXY(i,uv.getX(i)*8,uv.getY(i)*3)
          }
          g.computeVertexNormals()
          return own(key,g)
        }
        // The water plane is below the rounded coping, inside its inner lip.
        place(profile('coping',[[3.53,0],[3.53,.11],[3.41,.16],[3.37,.37],[3.49,.42],
          [3.55,.50],[3.53,.59],[3.46,.65],[3.22,.65],[3.13,.59],[3.12,.22],[0,.22]],96,.102,4),pale,0,0,0)
        place(profile('water',[[0,.518],[3.13,.518]],96,.102,4),water,0,0,0)
        place(profile('base',[[1.16,.47],[1.14,.72],[1,.85],[.96,1.38],[1.04,1.52],
          [1.03,1.61],[.87,1.68],[.77,1.84],[.94,1.9],[.95,2],[.88,2.06],[0,2.06]],48,.085,8),wet,0,0,0)
        place(profile('stem',[[.79,1.99],[.88,2.2],[.87,2.46],[.78,2.65],[.52,3.35],
          [.47,3.98],[.47,4.13],[.37,4.2],[.32,4.45]],64,.09,16),ochre,0,0,0)
        place(profile('dish',[[.34,4.26],[.39,4.38],[.76,4.51],[1.07,4.76],[1.19,4.81],
          [1.2,4.9],[1.12,4.94],[1.02,4.83],[0,4.65]]),ochre,0,0,0)
        place(profile('crest',[[.31,4.66],[.24,5],[.43,5.23],[.4,5.35],[.23,5.45],
          [.3,5.57],[.22,5.72],[.04,5.83],[0,5.85]],40,.18,8),wet,0,0,0)
        // Flush stone paving around the basin. No change to walking height.
        place(profile('border',[[3.35,.008],[3.88,.008]],96,.083,4),pale,0,0,0)
        place(profile('inlay',[[3.88,.009],[3.94,.009]],96,.083,4),wet,0,0,0)
        const shell=profile('shell',[[.21,.56],[.36,.74],[.61,.88],[.72,1.12],
          [.79,1.16],[.8,1.24],[.72,1.28],[.62,1.17],[0,.98]],48,.105,12)
        const bowl=profile('bowl',[[0,1.21],[.68,1.21]],48,.105,12)
        const blobs=[]
        function blob(batch,x,y,z,w,h,d,color,yaw=0,lean=0){
          const q=new T.Quaternion().setFromEuler(new T.Euler(0,yaw,lean,'YXZ'))
          batch.push([new T.Matrix4().compose(vec(x,y,z),q,vec(w,h,d)),new T.Color(color)])
        }
        const stream=(key,r0,y0,r1,y1,lift,radius)=>{
          const curve=new T.QuadraticBezierCurve3(vec(r0,y0,0),vec((r0+r1)/2,y0+lift,0),vec(r1,y1,0))
          return own(key,new T.TubeGeometry(curve,22,radius,6,false))
        }
        const high=stream('high',1.01,4.71,2.48,.52,.36,.019)
        const low=stream('low',1.06,2.31,1.83,1.21,.09,.033)
        const spill=stream('spill',2.39,1.21,2.63,.52,0,.021)
        const ripple=own('ripples',new T.TorusGeometry(.17,.009,4,24))
        for(let j=0;j<4;j++){
          const angle=j*tau/4,c=Math.cos(angle),s=Math.sin(angle)
          const head=(r,h,v,w,d,b,color)=>blob(blobs,c*r-s*v,h,s*r+c*v,w,d,b,color,-angle)
          place(shell,ochre,1.61*c,0,1.61*s)
          place(bowl,water,1.61*c,0,1.61*s)
          // Relief around each mouth, paired brows and curled side volutes.
          head(.91,2.42,0,.36,.68,.52,'#c6a77b')
          head(1.062,2.31,0,.09,.14,.16,'#392d26')
          head(1.095,2.49,0,.14,.26,.1,'#eed3a4')
          for(const k of signs){
            head(1.045,2.57,k*.122,.082,.065,.118,'#6a5541')
            head(1.04,2.64,k*.129,.145,.079,.18,'#e4c48c')
            head(1,1.49,k*.53,.32,.34,.28,'#c29968')
            for(let n=0;n<4;n++)head(.99,2.15+n*.18,k*.22,.19,.21,.129,'#a38256')
          }
          for(const [g,t] of [[high,angle+tau/8],[low,angle],[spill,angle]])place(g,spray,0,0,0).rotation.y=-t
          for(const t of [angle,angle+tau/8]){
            const r=t===angle?2.63:2.48,x=r*Math.cos(t),z=r*Math.sin(t)
            const wave=place(ripple,spray,x,.532,z)
            wave.rotation.x=-Math.PI/2
            wave.onBeforeRender=()=>{
              const phase=(performance.now()*.0013+t/tau)%1
              wave.scale.setScalar(.45+phase*1.18)
              wave.updateMatrixWorld()
            }
            for(let n=0;n<8;n++)blob(blobs,x+random()*.18-.09,.54+random()*.09,z+random()*.18-.09,
              .046,.066,.045,'#daf6fa')
          }
        }
        // HABS CA-420 p6 and Pasadena-City-Hall-Courtyard.jpg.
        // Local visual palette only. No individual botanical records.
        const month=Number(new Intl.DateTimeFormat('en-US',{month:'numeric',timeZone:'America/Los_Angeles'}).format(new Date()))
        const springBloom=month>=2&&month<=5,summerBloom=month>=5&&month<=9
        const sheet=document.createElement('canvas')
        sheet.width=sheet.height=512
        const ctx=sheet.getContext('2d')
        function blade(x,y,angle,length,width,dark,light){
          ctx.save()
          ctx.translate(x,y);ctx.rotate(angle)
          const tint=ctx.createLinearGradient(0,0,0,-length)
          tint.addColorStop(0,dark);tint.addColorStop(1,light)
          ctx.fillStyle=tint
          ctx.beginPath();ctx.moveTo(0,0)
          ctx.bezierCurveTo(-width,-length*.26,-width*.48,-length*.84,2,-length)
          ctx.bezierCurveTo(width*.38,-length*.72,width,-length*.32,0,0)
          ctx.fill()
          ctx.strokeStyle='rgba(228,233,155,.47)';ctx.lineWidth=.85
          ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(1,-length*.81);ctx.stroke()
          ctx.restore()
        }
        for(let cell=0;cell<4;cell++){
          ctx.save()
          ctx.translate((cell%2)*256,Math.floor(cell/2)*256)
          ctx.beginPath();ctx.rect(4,4,248,248);ctx.clip()
          // The four sections share the site's existing instanced spray model.
          function floret(x,y,r,n,c){
            ctx.fillStyle=c
            for(let i=0;i<n;i++){
              const t=i*tau/n
              ctx.beginPath();ctx.ellipse(x+.48*r*Math.cos(t),y+.48*r*Math.sin(t),.59*r,.41*r,t,0,tau);ctx.fill()
            }
            ctx.fillStyle='#ebbf85';ctx.beginPath();ctx.arc(x,y,r*.13,0,tau);ctx.fill()
          }
          if(cell===3){
            for(let i=0;i<48;i++){
              const w=(random()-.5)*2,dx=w*118,h=215-142*w*w+random()*24
              ctx.beginPath();ctx.moveTo(125,252)
              ctx.quadraticCurveTo(124+dx*.54,257-h-105*w*w,128+dx,252-h)
              ctx.quadraticCurveTo(135+dx*.54,257-h-105*w*w,132,252)
              ctx.fillStyle=['#462033','#692940','#2c1926','#833947'][i%4];ctx.fill()
            }
          }else{
            const annual=cell===2,broad=cell===1,bare=broad&&(month<3||month===12)
            const count=annual?9:broad?7:18
            for(let j=0;j<count;j++){
              const v=(j+random())/count-.5,x=128+v*190,y=48+v*v*360+random()*37
              const sx=128+v*63
              ctx.beginPath();ctx.moveTo(sx,254);ctx.quadraticCurveTo(sx,155,x,y)
              ctx.strokeStyle=annual?'#557037':'#6e513c';ctx.lineWidth=broad?5:3;ctx.stroke()
              if(bare)continue
              for(let i=1;i<=7;i++){
                const t=i/7,u=sx+(x-sx)*t*t,h=254*(1-t)**2+310*(1-t)*t+y*t*t
                for(const side of [-1,1])blade(u,h,side*(.68+random()*.8),
                  (broad?43:annual?26:22)+random()*12,broad?31:annual?14:10,
                  '#203a22',broad?'#789552':random()<.5?'#618147':'#8f9f59')
              }
              if(annual&&month>=4&&month<=11)floret(x,y,19,5,j%3?'#ae2440':'#fff5e7')
              if(!annual&&!broad&&springBloom&&j%3===1)for(let k=-1;k<=1;k++)
                floret(x+k*11,y+Math.abs(k)*9,11,5,k?'#ed7e96':'#ffdfdd')
              if(broad&&summerBloom&&j%2)for(let k=0;k<32;k++){
                const t=k*2.4,d=Math.sqrt(k)*5
                floret(x+d*Math.cos(t),y+.7*d*Math.sin(t),6,4,['#dcc6df','#eadde4','#d8a9bd'][k%3])
              }
            }
          }
          ctx.restore()
        }
        const atlas=new T.CanvasTexture(sheet)
        atlas.colorSpace=T.SRGBColorSpace
        const cutout=finish('court-leaves','#ffffff',.93,0x060803,atlas)
        cutout.alphaTest=.37
        cutout.addEventListener('dispose',function release(){
          cutout.removeEventListener('dispose',release)
          atlas.dispose()
          sheet.width=sheet.height=0
        })
        // Three bent planes meet at the root. No camera tracking or LOD.
        function sprayGeometry(key,tiles){
          const pos=[],uv=[],indices=[]
          for(let i=0;i<3;i++){
            const angle=i*Math.PI/3,c=Math.cos(angle),s=Math.sin(angle)
            const tile=tiles[i],u=(tile%2)*.5,v=.5-Math.floor(tile/2)*.5
            for(const y of [0,.52,1])for(const side of signs){
              const w=side*.5,bend=y*y*(i===1?-.13:.1)
              pos.push(c*w-s*bend,y,s*w+c*bend)
              uv.push(u+(side<0?3:253)/512,v+(3+250*y)/512)
            }
            for(const n of [6*i,6*i+2])indices.push(n,n+1,n+2,n+2,n+1,n+3)
          }
          const g=own(key,new T.BufferGeometry())
          g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
          g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
          g.setIndex(indices);g.computeVertexNormals()
          return g
        }
        const foliage=[],canes=[],blooms=[],blades=[]
        const grade=(x,z)=>(ground(ox+x,oz+Math.sign(z)*28)+.03-Y)*(Math.abs(z)-10)/18
        function plant(x,z,w,h,d){
          blob(h>1?canes:foliage,x,grade(x,z)-.035,z,w,h,d,
            ['#f4f4ed','#f7f5ee','#edf3eb','#fff8ed'][Math.floor(random()*4)],random()*tau)
        }
        for(const k of signs){
          for(let j=0;j<48;j++){
            const x=-14.1+j*.6
            if(Math.abs(x)<2.2||Math.abs(Math.abs(x)-urnX)<.65)continue
            plant(x,k*(10.44+random()*.08),1.03,.57+random()*.19,.97)
          }
          for(let j=0;j<56;j++){
            const x=-15+j*.57
            if(Math.abs(x)<2.2)continue
            plant(x,k*(12.52+random()*.48),1.42,1.08+.12*Math.sin(x*.87)+random()*.18,1.31)
          }
          for(const x of [-13,-6,6,13])for(let j=0;j<4;j++)
            plant(x+j-1.5,k*15.75,1.96,1.44+random()*.41,1.83)
          for(const side of signs)for(let j=0;j<9;j++){
            const center=side*(2.85+j*1.45+random()*.31),front=j%2===0
            for(let n=0;n<3;n++){
              const x=center+(n-1)*.27,z=k*(10.26+random()*.12)
              if(Math.abs(Math.abs(x)-urnX)<.65)continue
              const scale=.74+random()*.41
              blob(blooms,x,grade(x,z)-.02,z,.55*scale,(front ? .42 : .33)*scale,.61*scale,
                ['#fff4ec','#fffafa','#fffbee'][(j+n)%3],random()*tau)
            }
          }
        }
        const urn=profile('urn',[[.49,0],[.49,.13],[.34,.18],[.31,.68],[.47,.78],[.5,.89],
          [.26,.96],[.24,1.1],[.46,1.24],[.57,1.55],[.62,1.64],[.53,1.67],[0,1.57]],24)
        for(const k of signs){
          for(const side of signs){
            const x=side*urnX,z=k*urnZ,y=(ground(ox+x,oz+k*28)+.03-Y)*(urnZ-10)/18
            place(urn,pale,x,y,z)
            blob(blades,x,y+1.56,z,1.78,1.08,1.78,'#ffffff',random()*tau)
          }
        }
        for(const [g,batch,mat] of [
          [own('details',new T.SphereGeometry(.5,9,7)),blobs,leaf],
          [sprayGeometry('azalea',[0,0,0]),foliage,cutout],
          [sprayGeometry('hydrangea',[1,1,1]),canes,cutout],
          [sprayGeometry('impatiens',[2,2,2]),blooms,cutout],
          [sprayGeometry('cordyline',[3,3,3]),blades,cutout]
        ]){
          const cluster=new T.InstancedMesh(g,mat,batch.length)
          batch.forEach(([matrix,color],i)=>{cluster.setMatrixAt(i,matrix);cluster.setColorAt(i,color)})
          cluster.userData.glass=false;cluster.userData.lightSource=false
          root.add(cluster)
          g.addEventListener('dispose',function release(){
            g.removeEventListener('dispose',release)
            cluster.dispose()
          })
        }
        pale.addEventListener('dispose',function release(){
          pale.removeEventListener('dispose',release)
          texture.dispose()
        })
      }
      for(const [x,y,z] of lamps){
        const stem=spring+(!isEast&&z!==0?0:r)-y
        drum(x,y+stem/2,z,.049,stem,bronze)
        for(const h of [-.38,.38])drum(x,y+h,z,.61,.13,bronze)
        mesh('glass',()=>new T.CylinderGeometry(.245,.245,.68,8),'#f3d69e',x,y,z,1,1,1,false,true)
        mesh('bulb',()=>new T.SphereGeometry(.14,12,8),'#fff0c2',x,y,z,1,1,1,true)
        const light=new T.PointLight(0xffdea3,isEast?15:55,isEast?6:12,2)
        light.userData.lightSource=true;light.userData.glass=false
        light.position.set(x,y-.46,z);root.add(light)
      }
      const sentinel=geometries.get('bar')
      sentinel.addEventListener('dispose',function dispose(){
        sentinel.removeEventListener('dispose',dispose)
        covers.delete(root);release?.()
        for(const g of geometries.values())if(g!==sentinel)g.dispose()
        for(const m of materials.values())m.dispose()
      })
      return true
    }
    const art={id:isEast?id+'-arcade':id,entryId:features[index].id,door,approach:p.run+1.7,pitch:-.08,
      interior,drawElevation,wall(){},roof(){return null},streetEdges:new Set(cuts.keys()),
      components:lamps.flatMap((position,n)=>[
        {id:features[index].id+'-pane-'+n,glass:true,lightSource:false},
        {id:features[index].id+'-lamp-'+n,glass:false,lightSource:true,
          light:{kind:'lamp',position,floorId:'1',groupId:id,color:'#ffdea3',control:'always'}}]),
      splitContact(i,wall){
        const cut=cuts.get(i)
        if(!cut)return false
        // The flanking arcade bays retain the mapped boundary behind rails.
        const halfWidth=isEast?5.96:r
        wall(...cut.at(cut.lo),...cut.at(-halfWidth))
        wall(...cut.at(halfWidth),...cut.at(cut.hi))
        return true
      },
      blockedAt(X,Z){
        const x=X-ox,z=Z-oz
        if(!isEast&&Math.hypot(Math.abs(x)-urnX,Math.abs(z)-urnZ)<.94)return true
        if(onStair(p,x,z))return (x-p.x)*dir>p.landing&&
          (isEast?Math.abs(z)<.38:Math.abs(Math.abs(z)-3.09)<.38)
        if(inStone(x,z))return true
        if(roomAt(x,z)){
          if(Math.hypot(x,z)<basin+.32)return true
          return items.some(q=>Math.abs(x-q.x)<q.w/2+.32&&Math.abs(z-q.z)<q.d/2+.32)
        }
        return inside(X,Z)
      },
      walkAt(X,Z){
        if(p.y==null)return
        const x=X-ox,z=Z-oz
        if(onStair(p,x,z))return stair(p,x)
        if(roomAt(x,z))return p.y
        if(!isEast&&x>=A&&x<=B&&Math.abs(z)>10&&Math.abs(z)<28)
          return p.y+(ground(X,oz+Math.sign(z)*28)+.03-p.y)*(Math.abs(z)-10)/18
      },
      mapAt(X,Z,H){
        const x=X-ox,z=Z-oz,room=roomAt(x,z)
        if(!room||p.y==null||x<=W||x>=E||Math.abs(H+ground(door.x,door.z)-p.y)>1.24)return
        return {id:'1',name,room:room.name,x,z,plans,obstacles,outline:true}
      }}
    return {...handmade,name,anchor:door,campusArt:art,levels:isEast?1:3,
      height:isEast?6.45:h.height,shape:'flat',pitched:false,unknown:false,colour:stone,tile}
  }
  const left=attach(west,0),right=attach(east,1)
  if(!left||!right){data.mask.paving=previous;return}
  Object.assign(west,left)
  Object.assign(east,right)
}
