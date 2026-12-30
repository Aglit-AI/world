// map-ref: Q30939541 · Centro Cultural Banco do Brasil, Rio de Janeiro
// https://www.openstreetmap.org/way/30775640 v8, 2025-02-06. Only the original host.
// https://static.ccbb.com.br/site-prod/2025/02/ROTUNDA-PLANTAS.pdf pp 1–2, 5, 7.
// https://ccbb.com.br/rio-de-janeiro/sobre-o-ccbb/ (entrances and finishes)
// Primeiro de Março at +Z, Vargas at -X. Ground public circuit only.
// Fit-out, door travel, levels and detail interpreted from plan and imagery.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='Q30939541',name='Centro Cultural Banco do Brasil',pi=Math.PI
const {sin,cos,abs,hypot}=Math
const marble='#eadfce',stone='#c3afa0',plinth='#81695b',bronze='#906334'
const cream='#f5e8cb',dark='#413835',jade='#476963',gold='#cfaa68'
export function apply(data,frame,key,i,j){
  if(i!==6226||j!==9263)return
  const points=[[-22.9008424,-43.1766139],[-22.9014298,-43.1763417],
    [-22.901262,-43.1759641],[-22.9006994,-43.1762154]].map(p=>frame.position(...p))
  const found=new Map()
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.rim?.length!==1||b.rim[0].length!==4)continue
    const ring=points.map(([x,z])=>b.rim[0].find(([u,v])=>hypot(x-u,z-v)<1.45))
    if(ring.every(Boolean)&&new Set(ring).size===4)found.set(b,ring)
  }
  if(found.size!==1)return
  const [[b,[A,B,C,D]]]=found
  if(b.lift||b.part||b.tiered||b.model||b.profile||b.residence||b.protected||b.authored||b.campusArt)return
  const yaw=Math.atan2(A[1]-B[1],B[0]-A[0]),c=cos(yaw),s=sin(yaw)
  const ox=(A[0]+B[0])/2,oz=(A[1]+B[1])/2
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const rim=[A,B,C,D].map(p=>local(...p))
  const art=foyer(world,local,rim,yaw,ox,oz,c,s)
  const prev=data.mask.paving,trees=data.treeFits
  data.mask.paving=(x,z)=>art.paved(x,z)||!!prev?.(x,z)
  data.treeFits=(x,z,r)=>!art.paved(x,z,r)&&trees(x,z,r)
  Object.assign(b,handmade,{campusArt:art,name,anchor:art.door,height:24,levels:6,
    shape:'flat',pitched:false,unknown:false,colour:stone,tile:plinth})
}
function foyer(world,local,rim,yaw,ox,oz,c,s){
  const [[left],[right],[cx,cz],[dx,dz]]=rim
  const west=z=>left+(dx-left)*z/dz
  const V=-18,W=west(V),R=-22
  const door={x:ox,z:oz,normal:yaw,length:2.6,primary:true}
  const [vx,vz]=world(W,V)
  const vargas={x:vx,z:vz,normal:yaw-pi/2,length:2.6}
  const rooms=[
    {id:'foyer',kind:'hall',name:'Foyer',x:-10,z:-12,w:20,d:12},
    {id:'rotunda',kind:'hall',name:'Rotunda',x:-10,z:-32,w:20,d:20},
    {id:'vargas',kind:'hall',name:'Salão Presidente Vargas',x:Math.min(west(-26),west(-12)),z:-26,
      w:-10-Math.min(west(-26),west(-12)),d:14,visitRings:[[[west(-26),-26],[-10,-26],[-10,-12],[west(-12),-12]]]}]
  const plan={id:'T',building:id,floorLabel:'T',y:0,partial:true,estimated:true,revision:1,
    source:'https://static.ccbb.com.br/site-prod/2025/02/ROTUNDA-PLANTAS.pdf',
    rooms,doors:[],footprints:[],furniture:[],links:[],features:[
      {id:id+'-marco',name:'Rua Primeiro de Março',kind:'exit',x:0,z:-2,publicEntry:true,outdoors:true,to:[]},
      {id:id+'-vargas',name:'Avenida Presidente Vargas',kind:'exit',x:W+2,z:V,publicEntry:true,outdoors:true,to:[]},
      {id:id+'-bilheteria',name:'Bilheteria',kind:'service',x:-7,z:-6,to:[]}],mapOrigin:'generated-collision'}
  const plans=[plan],parts=[],hits=[],obstacles=[],leaves=[],seats=[],lights=[]
  const put=(x,z,y,w,d,h,col,a=0)=>parts.push([x,z,y,w,d,h,col,a])
  function solid(x,z,w,d,h,col,kind='partition',lo=0){
    if(col)put(x,z,lo+h/2,w,d,h,col)
    hits.push([x,lo,z,w,h,d])
    obstacles.push([x,lo,z,w,h,d])
    if(kind==='partition')plan.footprints.push({kind,points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
    if(kind==='desk')plan.furniture.push([x,z,w,d])
  }
  function room(x,z){
    if(z>0||z< -32||x>10)return
    if(x>=-10)return rooms[z> -12?0:1]
    if(z>=-26&&z<=-12&&x>=west(z))return rooms[2]
  }
  const portals=[-7,0,7]
  const entry=(x,z)=>z>0&&z<=4&&abs(x)<=9.9?z:
    z>=V-2.6&&z<=V+2.6&&x<west(z)&&x>=west(z)-5?west(z)-x:0
  // The three paired March doors align with the three interior passages.
  function jambs(z,h){
    let a=-10
    for(const x of [...portals,11.3]){
      const b=x-1.3
      solid((a+b)/2,z,b-a,.34,h,stone)
      put((a+b)/2,z,.34,b-a,.4,.68,plinth)
      if(x<10){
        solid(x,z,2.6,.34,h-3.5,stone,null,3.5)
        put(x,z,3.6,2.8,.49,.12,bronze)
        plan.doors.push([x,z,2.52,0])
      }
      a=x+1.3
    }
  }
  jambs(0,6);jambs(-12,6)
  solid(10,-16,.3,32,6,marble)
  solid(-10,-6,.3,12,6,marble)
  solid(0,-32,20,.3,6,marble)
  for(const z of [-12,-26]){
    const a=west(z)
    solid((a-10)/2,z,-10-a,.28,6,marble)
  }
  solid(-10,(-12+R+2.4)/2,.3,-12-R-2.4,6,stone)
  solid(-10,(-32+R-2.4)/2,.3,R-2.4+32,6,stone)
  plan.doors.push([-10,R,0,4.8],[W,V,0,2.52])
  for(const [a,b] of [[-26,V-1.3],[V+1.3,-12]]){
    const z=(a+b)/2
    solid(west(z),z,.38,b-a,6,stone)
  }
  solid(W,V,.38,2.6,2.5,stone,null,3.5)
  for(const x of [-26,-19]){
    solid(x,V,1,1,6,marble)
    put(x,V,.21,1,1,.42,plinth)
  }
  solid(-8.98,-6,1.14,7,1.04,stone,'desk')
  put(-8.98,-6,1.01,1.14,7,.06,dark)
  for(let i=0;i<7;i++){
    put(-9.8,-3-i,2.1,.05,.91,2.1,bronze)
    put(-9.73,-3-i,2.1,.06,.83,1.93,jade)
    put(-8.41,-3-i,.54,.03,.91,.76,marble)
  }
  for(const z of [-4,-8]){
    seats.push([8.8,z])
    solid(8.8,z,.64,2.78,.52,null,'desk')
    for(const k of [-1,1])put(8.8,z+k,.22,.5,.17,.44,bronze)
    put(8.8,z,.48,.64,2.78,.08,'#865338')
  }
  const columns=[]
  for(let i=0;i<8;i++){
    const t=(i+.5)*pi/4,x=8.95*sin(t),z=R+8.95*cos(t)
    columns.push([x,z,t])
    solid(x,z,1.5,1.5,6,null)
    put(x,z,.37,1.5,1.5,.74,plinth)
    put(x,z,5.68,1.55,1.55,.42,cream)
  }
  // Follow all four original edges, leaving both custom entry spans clear.
  function facade(x,z,u,v,from,to){
    const len=hypot(u-x,v-z),a=Math.atan2(z-v,u-x)
    const along=(t,y,w,h,d,col,out=0)=>put(x+t*cos(a)+out*sin(a),z-t*sin(a)+out*cos(a),y,w,d,h,col,a)
    for(const [l,r] of [[0,from],[to,len]])if(r>l){
      along((l+r)/2,3,r-l,6,.32,stone)
      hits.push([x+(l+r)/2*cos(a),0,z-(l+r)/2*sin(a),r-l,6,.32,a])
      along((l+r)/2,.44,r-l,.88,.45,plinth)
    }
    along(len/2,15,len,18,.36,stone)
    for(const y of [5.95,10,18,22.9,23.8])along(len/2,y,len,.32,.83,cream)
    const count=Math.round(len/3.55)
    for(let i=0;i<count;i++){
      const t=(i+.5)*len/count
      for(const y of [3.1,8,12,16,20.5]){
        if(y<5&&t>from-1.25&&t<to+1.25)continue
        along(t,y,1.89,2.95,.22,cream,.21)
        along(t,y,1.61,2.62,.07,jade,.35)
        along(t,y,.072,2.62,.08,bronze,.42)
        along(t,y+.57,1.62,.08,.08,bronze,.42)
        along(t,y-1.49,2.06,.15,.55,marble,.25)
      }
    }
  }
  facade(left,0,right,0,-left-10,-left+10)
  facade(right,0,cx,cz,0,0)
  facade(cx,cz,dx,dz,0,0)
  const westScale=hypot(dx-left,dz)/-dz
  facade(dx,dz,left,0,(-26-dz)*westScale,(-12-dz)*westScale)
  // Shared visual and overhead bounds. These finite intervals belong
  // in both live and open-pose solids, never in the ground partitions.
  const overhead=(x,z,y,w,d,h,col)=>solid(x,z,w,d,h,col,null,y-h/2)
  for(const z of [-1,-11])overhead(0,z,5.68,20,.42,.58,cream)
  for(const x of [-9.7,9.7])overhead(x,-6,5.68,.4,12,.58,cream)
  overhead(0,-6,6.12,20,12,.24,cream)
  overhead((W-10)/2,-19,6.12,-10-W+.55,14,.24,cream)
  const awning={y:4.64,w:17.25,d:2.2}
  // One transparent pane. Register the glass thickness without an opaque box.
  overhead(0,awning.d/2,awning.y,awning.w,awning.d,.04,null)
  for(const x of [-8.6,-4.4,0,4.4,8.6])overhead(x,1.12,4.6,.08,2.24,.1,bronze)
  overhead(0,2.2,4.6,17.3,.08,.12,bronze)
  for(const x of [-10,10])put(x,R,14.9,.35,20,18.2,marble)
  for(const z of [-12,-32])put(0,z,14.9,20,.35,18.2,marble)
  for(const y of [6,10,14,18,22])for(const k of [-1,1]){
    put(k*9.8,R,y,.8,20,.38,bronze)
    put(0,R+9.8*k,y,20,.8,.38,bronze)
    for(let j=-3;j<=3;j++){
      put(k*9.74,R+j*2.7,y+1.62,.12,1.7,2.48,plinth)
      put(j*2.7,R+k*9.74,y+1.62,1.7,.12,2.48,plinth)
    }
  }
  let floor,ground,origin,last=0
  // p.1 paired inward swings. Map each blade as six short oriented
  // sections projected to the axis-aligned collision map during travel.
  const opened=obstacles.slice()
  function pose(l,f,rows){
    const a=f*pi/2,dx=l.side?sin(a):-l.k*cos(a),dz=l.side?-l.k*cos(a):-sin(a)
    for(let i=0;i<6;i++){
      const t=(i+.5)*1.3/6
      rows[i]=rows[i]||[]
      const r=rows[i]
      r[0]=l.hx+t*dx;r[1]=0;r[2]=l.hz+t*dz;r[3]=abs(dx)*1.3/6+abs(dz)*.08
      r[4]=3.5;r[5]=abs(dz)*1.3/6+abs(dx)*.08
    }
    return [l.hx+.65*dx,l.hz+.65*dz,Math.atan2(-dz,dx)]
  }
  for(const [x,z] of [...portals.flatMap(x=>[[x,0],[x,-12]]),[W,V]])for(const k of [-1,1]){
    const side=x===W,l={side,k,x,z,hx:x+(side ? .35:k*1.3),hz:z+(side?k*1.3:-.23),f:0,rows:[]}
    const open=[]
    pose(l,1,open);opened.push(...open)
    pose(l,0,l.rows);obstacles.push(...l.rows)
    leaves.push(l)
  }
  function sync(l){
    const [x,z,a]=pose(l,l.f,l.rows)
    if(l.group){l.group.position.set(x,0,z);l.group.rotation.y=a}
    if(l.q){
      const [u,v]=world(x,z)
      l.q.x=u+origin.x;l.q.z=v+origin.z
      l.q.c=cos(yaw+a);l.q.s=sin(yaw+a)
    }
  }
  function tick(){
    const p=G.player?.pos,now=performance.now()
    if(!p||!origin||now-last<5)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    const dt=Math.min(.12,(now-last)/1000)*3.8
    last=now
    for(const l of leaves){
      const near=hypot(x-l.x,z-l.z)<4&&abs(p.y-origin.y-floor)<3.7
      const f=Math.min(1,Math.max(0,l.f+(near?dt:-dt)))
      if(l.f!==f){l.f=f;sync(l)}
    }
  }
  // Sample the same strip vertices used by the apron quads.
  const pads=[]
  function fit(){
    pads.length=0
    for(const lateral of [false,true]){
      const n=lateral?5:4,half=lateral?2.6:9.9
      const point=(i,j)=>{
        const t=(i/10-1)*half
        const x=lateral?west(V+t)-j:t,z=lateral?V+t:j
        return [x,floor+(ground(...world(x,z))-floor)*Math.max(0,j-1)/(n-1),z]
      }
      pads.push(Array.from({length:21},(_,i)=>Array.from({length:n+1},(_,j)=>point(i,j))))
    }
  }
  function surface(x,z,d){
    const lateral=x< -10,pad=pads[+lateral]
    const a=Math.max(0,10+10*(lateral?(z-V)/2.6:x/9.9)),i=Math.min(19,Math.floor(a))
    const j=Math.min(pad[0].length-2,Math.floor(d)),u=a-i,v=d-j
    const A=pad[i][j][1],C=pad[i+1][j+1][1]
    return u<v?(1-v)*A+(v-u)*pad[i][j+1][1]+u*C:(1-u)*A+(u-v)*pad[i+1][j][1]+v*C
  }
  const lamps=[[-5,4.3,-6],[4,5.6,-6],[-16,5.55,V],[-29,5.55,V],[0,11,R]]
  const art={id,name,door,entryId:id+'-marco',approach:3.8,pitch:-.07,
    wall(){},roof(){return true},splitContact:()=>true,tickEntry:tick,
    components:[{id:'vidro',glass:true,lightSource:false},...lamps.map(([x,y,z],i)=>{
      const [u,v]=world(x,z)
      return {id:'luz'+i,glass:false,lightSource:true,light:{kind:'lamp',position:[u,y,v],
        color:'#ffe4bb',control:'always',groupId:id,floorId:'T'}}
    })],
    paved(X,Z,r=0){
      const [x,z]=local(X,Z)
      return !!room(x,z)||!!entry(x,z)||abs(x)<=10+r&&z>=-32-r&&z<=4+r||
        x>=W-5-r&&x<=-10+r&&abs(z-V)<=7+r
    },
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      tick()
      if(!room(x,z)&&!entry(x,z))return z<0&&z>Math.max(cz,dz)&&x>west(z)&&x<right+(cx-right)*z/cz
      return obstacles.some(([u,y,v,w,h,d])=>y<1.9&&abs(x-u)<=w/2&&abs(z-v)<=d/2)
    },
    walkAt(X,Z){
      if(floor==null)return
      tick()
      const [x,z]=local(X,Z),d=entry(x,z)
      if(d)return surface(x,z,d)
      if(room(x,z))return floor
    },
    mapAt(X,Z,y){
      if(floor==null)return
      const [x,z]=local(X,Z),r=room(x,z),feet=y+ground(ox,oz)-floor
      if(!r||feet<-.32||feet>5.98)return
      return {id:'T',name,plans,x,z,room:r.name,planAngle:-yaw,outline:true,obstacles,
        reviewObstacles:()=>leaves.every(l=>l.group&&l.q)?opened:obstacles}
    },
    interior(b,k){
      ground=k.ground;origin=k.offset
      let high=ground(ox,oz)
      for(let x=Math.floor(W)-1;x<=10;x++)for(let z=-32;z<=1;z++){
        if(room(x,z)||entry(x,z)===1||abs(x-W)<1.5&&abs(z-V)<3)
          high=Math.max(high,ground(...world(x,z)))
      }
      // Include the outer triangle corners around the 2.24 m fascia.
      // The first three rows and both ends of every covered triangle
      // then stay at or below the sill on the same terrain bake.
      for(let i=1;i<=19;i++)for(let j=0;j<=3;j++){
        const y=ground(...world((i/10-1)*9.9,j))
        if(Number.isFinite(y))high=Math.max(high,y)
      }
      floor=high+.1
      fit()
      if(!k.store)return
      const hit=([x,y,z,w,h,d,a=0],moving=false)=>{
        const [u,v]=world(x,z)
        return k.store.add(k.solid(origin.x+u,origin.z+v,w/2,d/2,yaw+a,
          origin.y+floor+y,origin.y+floor+y+h,'smooth',{noGrip:true,...(moving?{sweepRadius:2.2}:{fixed:true})}))
      }
      for(const row of hits)hit(row)
      for(const l of leaves){l.q=hit([l.hx,0,l.hz,1.3,3.5,.08],true);sync(l)}
    },
    drawElevation(b,{i,box,quad,T,parent}){
      if(i!==0)return true
      const y0=floor??b.base
      b.doors.push({...door,y:y0},{...vargas,y:y0})
      const pt=(x,y,z)=>{const [u,v]=world(x,z);return [u,y,v]}
      const emit=(x,z,y,w,d,h,col,a=0)=>box(...pt(x,y0+y,z),w,h,d,yaw+a,col)
      for(const p of parts)emit(...p)
      if(ground)bindVisitSlab(ground,parent,[ox,oz,c,s],[[-9.9,9.9,.1,31.9],[Math.max(west(-12),west(-26))+.1,-10,12.1,25.9]])
      for(const pad of pads)for(let a=0;a<20;a++)for(let j=1;j<pad[a].length;j++)
        quad(pt(...pad[a][j-1]),pt(...pad[a][j]),pt(...pad[a+1][j]),pt(...pad[a+1][j-1]),(a+j)%2?stone:marble)
      emit(0,-16,-.12,20,32,.24,marble)
      quad(pt(west(-12),y0,-12),pt(-10,y0,-12),pt(-10,y0,-26),pt(west(-26),y0,-26),marble)
      for(const x of [-9.35,-1.8,1.8,9.35])emit(x,-6,.004,.09,11.9,.008,dark)
      // Close the roof up to the glazed drum. No duplicate generic cap.
      const east=z=>right+(cx-right)*z/cz
      const roof=(a,b,c,d)=>quad(...[a,b,c,d].map(([x,z])=>pt(x,y0+24,z)),stone)
      roof(rim[0],rim[1],[east(-12),-12],[west(-12),-12])
      roof([west(-32),-32],[east(-32),-32],rim[2],rim[3])
      for(const [x,edge] of [[-10,west],[10,east]])
        roof([edge(-12),-12],[x,-12],[x,-32],[edge(-32),-32])
      const root=new T.Group()
      root.position.set(ox,y0,oz);root.rotation.y=yaw;parent.add(root)
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,[{x:0,z:-6,w:20,t:12,bottom:-.24,top:6.2},
        {x:0,z:R,w:20,t:20,bottom:-.24,top:27},
        {x:(Math.max(west(-26),west(-12))-10)/2,z:-19,w:-10-Math.max(west(-26),west(-12)),t:14,bottom:-.24,top:6.2}])
      const clear=new T.MeshStandardMaterial({color:0xb7dbda,roughness:.19,transparent:true,
        opacity:.24,depthWrite:false,side:T.DoubleSide})
      const trim=new T.MeshStandardMaterial({color:bronze,metalness:.64,roughness:.33})
      const plane=new T.PlaneGeometry(),cube=new T.BoxGeometry()
      for(const l of leaves){
        const group=l.group=new T.Group()
        root.add(group);sync(l)
        const pane=new T.Mesh(plane,clear)
        pane.scale.set(1.2,3.36,1);pane.position.y=1.75;pane.onBeforeRender=tick;group.add(pane)
        for(const k of [-1,1])for(const [x,y,w,h] of [[.625*k,1.75,.05,3.5],[0,1.75+1.715*k,1.3,.07],[0,1.75+1.34*k,1.3,.036]]){
          const m=new T.Mesh(cube,trim)
          m.scale.set(w,h,.08);m.position.set(x,y,0);group.add(m)
        }
      }
      const finishes=new Map()
      function finish(col){
        if(!finishes.has(col))finishes.set(col,new T.MeshStandardMaterial({color:col,side:T.DoubleSide}))
        return finishes.get(col)
      }
      function mesh(geo,mat,x,y,z){
        const m=new T.Mesh(geo,mat);m.position.set(x,y,z);root.add(m);return m
      }
      const canopy=mesh(plane,clear,0,awning.y,awning.d/2)
      canopy.scale.set(awning.w,awning.d,1);canopy.rotation.x=-pi/2
      const shaft=new T.CylinderGeometry(.46,.55,4.53,24)
      const band=new T.CylinderGeometry(.68,.69,.17,24)
      const curl=new T.TorusGeometry(.185,.06,6,18)
      for(const [x,z,t] of columns){
        mesh(shaft,finish(marble),x,3,z)
        for(const y of [.78,5.23,5.44])mesh(band,finish(gold),x,y,z)
        for(const k of [-1,1]){
          mesh(curl,trim,x-.5*sin(t)+k*.48*cos(t),5.4,z-.5*cos(t)-k*.48*sin(t)).rotation.y=t
        }
      }
      // Concentric marble market floor with eight radial inlays.
      for(const [a,b,col] of [[0,1.4,dark],[1.4,1.57,gold],[1.57,2.1,jade],[7.38,7.56,plinth],[7.6,7.72,gold]])
        mesh(new T.RingGeometry(a,b,64),finish(col),0,.012,R).rotation.x=-pi/2
      for(let j=0;j<8;j++){
        const a=j*pi/4
        emit(4.74*sin(a),R+4.74*cos(a),.006,.076,5.23,.012,plinth,a)
      }
      // Radial skylight and four broadened cardinal bands from rider p.2.
      mesh(new T.SphereGeometry(9,48,12,0,2*pi,0,pi/2),clear,0,24,R).scale.y=1/3
      const square=new T.Shape()
      square.moveTo(-10,-10);square.lineTo(10,-10);square.lineTo(10,10);square.lineTo(-10,10);square.closePath()
      const eye=new T.Path();eye.absarc(0,0,9,0,2*pi,true);square.holes.push(eye)
      mesh(new T.ShapeGeometry(square,32),finish(cream),0,24,R).rotation.x=-pi/2
      for(let j=0;j<24;j++){
        const a=j*pi/12,pts=[]
        for(let k=0;k<=12;k++){
          const t=k*pi/24,r=8.96*cos(t)
          pts.push(new T.Vector3(r*sin(a),2.95*sin(t),r*cos(a)))
        }
        mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),12,j%6 ? .044:.13,5,false),trim,0,24,R)
      }
      for(const y of [6,10,14,18,22,24])
        mesh(new T.TorusGeometry(8.98,.13,8,64),trim,0,y,R).rotation.x=pi/2
      const milk=new T.MeshStandardMaterial({color:cream,emissive:0xffcf8b,emissiveIntensity:.78})
      const sphere=new T.SphereGeometry(.24,12,8)
      for(const [x,y,z] of lamps){
        const light=new T.PointLight(0xffe4bb,y>8?175:32,y>8?24:12,2)
        light.position.set(x,y-.35,z);root.add(light)
        if(y>8)continue
        emit(x,z,(6+y)/2,.055,.055,6-y,bronze)
        mesh(sphere,milk,x,y,z)
        if(x===-5)for(let j=0;j<8;j++){
          const a=j*pi/4
          emit(x+.49*sin(a),z+.49*cos(a),y,.06,.98,.06,gold,a)
          mesh(sphere,milk,x+.98*sin(a),y,z+.98*cos(a))
        }
      }
      if(origin)for(const [x,z] of seats)
        addBench(parent,new T.Matrix4().makeRotationY(yaw-pi/2).setPosition(...pt(x,y0,z)),origin)
      const retire=()=>covers.delete(root)
      parent.addEventListener('removed',retire)
      plane.addEventListener('dispose',()=>{
        retire();parent.removeEventListener('removed',retire)
        for(const m of [trim,clear,milk,...finishes.values()])m.dispose()
        for(const l of leaves)if(l.group?.parent===root)l.group=null
      })
      return true
    }
  }
  return art
}
