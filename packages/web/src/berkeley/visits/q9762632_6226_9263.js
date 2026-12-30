// map-ref: Q9762632 · Teatro Riachuelo Rio / Cine Palácio, Rua do Passeio 38–40
// https://www.openstreetmap.org/way/1051651950 and entrance node 9664233044
// CBRE, Ed. Passeio Corporate, pp 48,59–60 (PDF 151,162–163).
// https://fnet.bmfbovespa.com.br/fnet/publico/exibirDocumento?id=398703
// https://teatroriachuelorio.com.br/o-teatro/ and /realize-seu-evento/
// Ground entrance wing only. Proportions, fit-out and leaf motion interpreted.
// The 5 m hide_3d parent surrounding the theatre is NOT the visible gallery.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G,C} from '../../core.js'
import {LANTERN} from '../../characters/look/palette.js'

const id='Q9762632',name='Teatro Riachuelo Rio',pi=Math.PI
const {sin,cos,abs,hypot}=Math
const cream='#f1dfc0',stone='#cdb294',coal='#29252a',brass='#b7844f',wood='#60342a'
const ochre='#dd8f49',green='#195044',ink='#252532',signs=[-1,1]
function inside(r,x,z){
  let hit=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [u,v]=r[i],[a,b]=r[j]
    if((v>z)!==(b>z)&&x<u+(a-u)*(z-v)/(b-v))hit=!hit
  }
  return hit
}
export function apply(data,frame,key,i,j){
  if(i!==6226||j!==9263)return
  const at=(lat,lon)=>frame.position(lat,lon)
  const a=at(-22.9122358,-43.176703),b=at(-22.9121414,-43.1766204)
  const [ex,ez]=at(-22.9121845,-43.1766581)
  const near=(p,q)=>hypot(p[0]-q[0],p[1]-q[1])<1.35
  const hosts=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses){
    const ring=h.rim?.[0]
    if(!ring||!ring.some(p=>near(p,a))||!ring.some(p=>near(p,b)))continue
    hosts.add(h)
  }
  if(hosts.size!==1)return
  const [h]=hosts
  if(h.rim.length!==1||h.rim[0].length!==10||h.lift||h.protected||h.authored||
    h.campusArt||h.part||h.model||h.profile||h.residence||h.tiered)return
  const ring=h.rim[0],A=ring.find(p=>near(p,a)),B=ring.find(p=>near(p,b))
  const yaw=Math.atan2(A[1]-B[1],B[0]-A[0]),c=cos(yaw),s=sin(yaw)
  const along=(ex-A[0])*c-(ez-A[1])*s
  const ox=A[0]+along*c,oz=A[1]-along*s
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(x,z)=>[c*(x-ox)-s*(z-oz),s*(x-ox)+c*(z-oz)]
  const rim=ring.map(p=>local(...p))
  if(![[-8.16,-45.32],[4.2,-52.85],[5.48,-22.29],[7.56,-28.36]].every(p=>rim.some(q=>near(p,q))))return
  if(!signs.every(k=>[-.3,-22,-29,-42.3].every(z=>inside(rim,4.65*k,z))))return
  const art=gallery(world,local,rim,yaw,c,s,ox,oz)
  if(!art)return
  const prev=data.mask.paving,trees=data.treeFits
  data.mask.paving=(x,z)=>art.paved(x,z)||!!prev?.(x,z)
  data.treeFits=(x,z,r)=>!art.paved(x,z,r)&&trees(x,z,r)
  Object.assign(h,handmade,{campusArt:art,name,anchor:art.door,height:12.8,levels:2,
    shape:'flat',pitched:false,unknown:false,colour:ochre,tile:stone})
}
function gallery(world,local,rim,yaw,c,s,ox,oz){
  const door={x:ox,z:oz,length:3.0,normal:yaw,primary:true}
  const width=4.6,back=-42,join=-26,apron=4,H=4.8
  const rooms=[{id:'galeria',kind:'hall',name:'Galeria',x:-width,z:join,w:2*width,d:-join,labelAt:[0,-10]},
    {id:'foyer',kind:'hall',name:'Foyer',x:-width,z:back,w:2*width,d:join-back,labelAt:[0,-34]}]
  const plan={building:id,id:'T',floorLabel:'T',revision:2,y:0,partial:true,estimated:true,
    source:'https://fnet.bmfbovespa.com.br/fnet/publico/exibirDocumento?id=398703#page=151',
    rooms,doors:[[0,0,3,0],[0,join,4.2,0]],furniture:[],footprints:[],links:[],
    mapOrigin:'generated-collision',features:[
      {id:id+'-passeio',kind:'exit',name:'Rua do Passeio',x:0,z:-1.9,to:[],outdoors:true,publicEntry:true},
      {id:id+'-tickets',kind:'service',name:'Bilheteria',x:2.42,z:-9,to:[]}]}
  const plans=[plan],parts=[],hits=[],obstacles=[],seats=[],lights=[]
  const add=(x,z,y,w,d,h,color,a=0)=>parts.push([x,z,y,w,d,h,color,a])
  function block(x,z,w,d,h,color,lo=0,type='wall'){
    if(color)add(x,z,lo+h/2,w,d,h,color)
    const row=[x,lo,z,w,h,d]
    hits.push(row);obstacles.push(row)
    if(type==='seat'||type==='desk')plan.furniture.push([x,z,w,d])
    else if(lo<1.8)plan.footprints.push({kind:'partition',points:signs.flatMap(k=>
      [[x+k*w/2,z-k*d/2],[x+k*w/2,z+k*d/2]])})
  }
  const front=rim.filter(p=>abs(p[1])<.03).sort((a,b)=>a[0]-b[0])
  if(front.length!==2)return null
  const [[L],[E]]=front
  // Keep the entire mapped perimeter. Only the street edge is cut.
  for(let i=0;i<rim.length;i++){
    const [x,z]=rim[i],[u,v]=rim[(i+1)%rim.length]
    if(abs(z)<.03&&abs(v)<.03)continue
    const a=Math.atan2(z-v,u-x),len=hypot(x-u,z-v)
    add((x+u)/2,(z+v)/2,5.4,len,.18,14.8,stone,a)
    hits.push([(x+u)/2,-2,(z+v)/2,len,14.8,.18,a])
  }
  for(const k of signs){
    const end=k<0?L:E
    block((end+3.8*k)/2,0,abs(end)-3.8,.32,4.4,cream)
    block(k*1.78,0,.56,.56,3.5,cream)
    add(k*1.78,0,.18,.56,.56,.36,coal)
    block(k*2.93,0,1.74,.08,3.5,null)
    block(k*4.7,-21,.2,42,H,stone)
    block(k*3.35,join,2.5,.24,H,coal)
    for(const z of [-4,-8,-12,-16,-20,-24]){
      add(k*4.57,z,2.36,.05,3.92,4.65,cream)
      add(k*4.51,z,.19,.11,3.92,.38,coal)
    }
    for(const z of [-29,-33,-37,-40]){
      add(k*4.55,z,1.95,.1,2.72,3.9,ink)
      add(k*4.47,z,2.02,.07,2.41,3.48,'#817672')
      for(const j of signs)add(k*4.42,z+1.19*j,2.02,.06,.04,3.5,brass)
    }
    for(const y of [4.28,4.48,4.67])add(k*4.29,-34,y,.72,16,.106,cream)
  }
  block(0,join,4.2,.24,H-3.55,coal,3.55)
  block(0,back-.1,9.4,.2,H,cream)
  // The closed house doors do not promise passage into the adjoining auditorium.
  for(const k of signs){
    add(k*.84,back+.06,1.64,1.66,.12,3.28,wood)
    add(k*.84,back+.14,1.08,1.4,.055,.055,brass)
  }
  block(0,-21,9.4,42,.21,cream,H)
  // Ground shopfront poster frames and marquee face.
  for(const x of [-4.92,4.86])block(x,.27,1.79,.22,2.87,null,.405)
  block(0,0,7.6,.32,.9,cream,3.5)
  block((L+E)/2,0,E-L,.32,8.4,ochre,4.4)
  block((L+E)/2,1.04,E-L,2.44,.41,coal,3.72)
  add((L+E)/2,2.27,4.11,E-L,.09,.16,cream)
  // Twinned green window banks and narrow pointed lights.
  for(const [x,w] of [[-5.9,1],[-3,2.7],[0,1],[3,2.7],[5.38,.75]]){
    add(x,.2,7.53,w+.32,.15,3.32,cream)
    add(x,.31,7.53,w,.09,3.07,green)
    const n=w>2?5:2
    for(let j=0;j<n;j++)add(x-w/2+w*(j+.5)/n,.37,7.55,w/n-.095,.06,2.84,ink)
    for(let j=0;j<12;j++){
      const u=(j+.5)/12,r=w*Math.sqrt(1-u*u)
      add(x,.23,9.21+u*1.98,r,.15,.17,j%3?ink:green)
    }
  }
  for(const y of [5.69,11.62,12.58])add((L+E)/2,.18,y,E-L,.48,.21,cream)
  for(const x of [-4.92,4.86]){
    add(x,.22,1.84,1.79,.14,2.87,coal)
    add(x,.31,1.87,1.63,.06,2.65,brass)
    add(x,.36,1.87,1.52,.05,2.54,ink)
  }
  // Counter and the opposite wall bench. Finish and hit extents coincide.
  block(3.99,-9,1.1,5,1.03,wood,0,'desk')
  add(3.99,-9,1,1.1,5,.06,coal)
  for(let i=0;i<13;i++)add(3.444,-11.35+i*.39,.48,.032,.28,.87,stone)
  for(const z of [-9,-12]){
    seats.push([-4.05,z])
    block(-4.05,z,.64,2.78,.52,null,0,'seat')
    for(const k of signs)add(-4.05,z+k,.43/2,.49,.17,.43,coal)
    add(-4.05,z,.475,.64,2.78,.09,stone)
  }
  for(const z of [-4,-9,-14,-19,-24,-30,-36,-40]){
    lights.push([0,z<join?3.55:4.31,z])
    if(z<join){
      add(0,z,4.18,.055,.055,1.24,brass)
      for(let j=0;j<4;j++)add(0,z,3.55,2.16,.052,.055,coal,j*pi/4)
      for(let j=0;j<8;j++)add(cos(j*pi/4),sin(j*pi/4)+z,3.53,.17,.17,.19,LANTERN)
    }else for(const k of signs)add(k*1.82,z,4.66,.11,4.5,.05,LANTERN)
  }
  const track=.39,leafWidth=1.5,thickness=.074,stroke=1.55,pocket=2.44
  let floor,origin,terrain,travel=0,last=0,held=false,initialized=false
  const leaves=signs.map(k=>({k,row:[k*leafWidth/2,0,track,leafWidth,3.5,thickness]}))
  const opened=obstacles.concat(leaves.map(({k,row})=>[k*(leafWidth/2+stroke),...row.slice(1)]))
  for(const l of leaves)obstacles.push(l.row)
  function align(l){
    const x=l.row[0]=l.k*(leafWidth/2+travel)
    if(l.group){
      l.group.position.x=x
      l.group.updateMatrixWorld(true)
    }
    if(l.hit){
      const [u,v]=world(x,track)
      l.hit.x=origin.x+u;l.hit.z=origin.z+v
    }
  }
  // In folded X the two panels occupy [travel,travel+leafWidth].
  // At the player's depth the circle cuts the track in [x-r,x+r].
  // Never cross the forbidden travel interval, even on a long frame.
  function motion(mount){
    const player=G.player,p=player?.pos,now=performance.now()
    if(!origin||floor==null||(!mount&&now-last<5))return
    const dt=mount?0:Math.min(.12,(now-last)/1000)
    last=now
    if(!p)return
    const [u,z]=local(p.x-origin.x,p.z-origin.z),x=abs(u),y=p.y-origin.y-floor
    const radius=player.shape?.r??C.HERO_RADIUS
    const height=Math.max(C.HERO_HEIGHT,player.shape?.up??0)
    const dz=Math.max(0,abs(z-track)-thickness/2)
    const near=y> -height&&y<3.5&&abs(z-track)<3.65&&x<3.5
    const goal=near?stroke:0
    const step=dt*(goal>travel?5.4:2.8)
    let next=mount&&!initialized?goal:travel+Math.max(-step,Math.min(step,goal-travel))
    held=false
    if(y> -height&&y<3.5&&dz<radius+.01){
      const r=Math.sqrt((radius+.01)**2-dz*dz)
      const lower=x-r-leafWidth,upper=x+r
      if(mount){
        // First attach or re-bake: preserve a clear pose. At a jamb a
        // straddling body may exclude both normal endpoints. The last
        // visible centimetres of run remain short of the poster cases.
        if(next>lower&&next<upper){
          if(upper<=stroke)next=stroke
          else if(lower>=0)next=0
          else next=Math.min(pocket,upper)
        }
      }else if(travel<=lower)next=Math.min(next,lower)
      else if(travel>=upper)next=Math.max(next,upper)
      else{
        // A player pressing against an edge may already be inside the
        // safety margin. Permit only retreat from that nearest edge.
        next=x<travel+leafWidth/2?Math.max(next,travel):Math.min(next,travel)
      }
      held=(stroke>lower&&stroke<upper)||(next>lower&&next<upper)
    }
    travel=next
    initialized=true
    for(const l of leaves)align(l)
  }
  function tick(){motion(false)}
  // Register only the assembled seat line. The room getter below keeps
  // reattachment at the cushion valid after its owning batch changes.
  const pad=[]
  function fit(){
    let high=terrain(ox,oz)
    for(let i=-10;i<=10;i++)for(let j=back;j<=0;j++)
      high=Math.max(high,terrain(...world(i*.46,j)))
    pad.length=0
    for(let i=0;i<=20;i++){
      const x=(i-10)*.46,col=[]
      for(let j=0;j<=8;j++){
        const y=terrain(...world(x,j*.5))
        if(j<3)high=Math.max(high,y)
        col.push(y)
      }
      pad.push(col)
    }
    floor=high+.1
    for(const col of pad)for(let j=0;j<=8;j++){
      const t=Math.max(0,(j-2)/6)
      col[j]=Math.max(col[j]+.085*(1-t),floor+(col[j]-floor)*t)
    }
  }
  function level(x,z){
    if(z<=0)return floor
    const a=Math.max(0,Math.min(20,x/.46+10)),b=Math.min(8,z*2)
    const i=Math.min(19,Math.floor(a)),j=Math.min(7,Math.floor(b)),u=a-i,v=b-j
    const A=pad[i][j],C=pad[i+1][j+1]
    return v>=u?(1-v)*A+(v-u)*pad[i][j+1]+u*C:
      (1-u)*A+(u-v)*pad[i+1][j]+v*C
  }
  function room(x,z){
    if(abs(x)<=width&&z>=back&&z<0)return rooms[z<join?1:0]
  }
  function path(x,z){return abs(x)<=width&&z>=back&&z<=apron}
  return {id,name,door,entryId:id+'-passeio',approach:3.8,pitch:-.06,
    wall(){},roof(){return true},splitContact:()=>true,tickEntry:tick,
    components:[{id:'entrada',glass:true,lightSource:false},...lights.map(([x,y,z],i)=>{
      const [u,v]=world(x,z)
      return {id:'luz'+i,glass:false,lightSource:true,light:{kind:'lamp',position:[u,y,v],
        floorId:'T',control:'always',groupId:id,color:'#ffe6bf'}}
    })],
    paved(X,Z,r=0){
      const [x,z]=local(X,Z)
      return abs(x)<=width+r&&z>=back-r&&z<=apron+r
    },
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      tick()
      if(!path(x,z))return inside(rim,x,z)
      return obstacles.some(([u,y,v,w,h,d])=>y<1.8&&abs(x-u)<=w/2&&abs(z-v)<=d/2)
    },
    walkAt(X,Z){
      if(floor==null)return
      tick()
      const [x,z]=local(X,Z)
      if(path(x,z))return level(x,z)
    },
    mapAt(X,Z,y){
      if(floor==null)return
      const [x,z]=local(X,Z),r=room(x,z),feet=y+terrain(ox,oz)-floor
      if(!r||feet<-.32||feet>=H)return
      return {id:'T',name,plans,x,z,planAngle:-yaw,room:r.name,obstacles,outline:true,
        reviewObstacles:()=>!held&&travel<=stroke&&leaves.every(l=>l.group?.parent&&l.hit)?opened:obstacles}
    },
    interior(b,k){
      terrain=k.ground;origin=k.offset
      fit()
      // A streaming rebuild has a fresh store. Do not write the old
      // contacts while choosing the safe initial pose for the new pair.
      for(const l of leaves){l.hit=null;l.group=null}
      if(!k.store)return
      motion(true)
      const hit=([x,y,z,w,h,d,a=0],kind='wall',extra={fixed:true})=>{
        const [u,v]=world(x,z),lo=origin.y+floor+y
        const q=k.solid(origin.x+u,origin.z+v,w/2,d/2,yaw+a,lo,lo+h,kind,extra)
        k.store.add(q)
        return q
      }
      for(const row of hits)hit(row)
      hit([0,-.2,back/2,2*width,.2,-back],'roof')
      const offset=origin
      let bottom=floor,highest=floor
      for(const col of pad)for(const y of col){bottom=Math.min(bottom,y);highest=Math.max(highest,y)}
      hit([0,bottom-floor-.2,2,2*width,highest-bottom+.2,4],'roof',{
        sampleTop:(X,Z)=>offset.y+level(...local(X-offset.x,Z-offset.z))})
      for(const l of leaves){
        l.hit=hit(l.row,'smooth',{noGrip:true,sweepRadius:pocket+hypot(leafWidth/2,thickness/2)})
        align(l)
      }
    },
    drawElevation(b,{i,box,quad,tri,T,parent}){
      if(i!==0)return true
      const base=floor??b.base
      b.doors.push({...door,y:base})
      const pt=(x,y,z)=>{const [u,v]=world(x,z);return [u,base+y,v]}
      const emit=(x,z,y,w,d,h,col,a=0)=>box(...pt(x,y,z),w,h,d,yaw+a,col)
      for(const p of parts)emit(...p)
      for(const [a,b,c] of T.ShapeUtils.triangulateShape(rim.map(p=>new T.Vector2(...p)),[])){
        const top=j=>pt(rim[j][0],12.8,rim[j][1])
        tri(top(a),top(c),top(b),stone)
      }
      emit(0,back/2,-.1,2*width,-back,.2,cream)
      for(let j=-4;j<=4;j++)emit(j,join/2,.003,.91,-join,.006,j%2?'#bdb6a8':'#706c66')
      // Clip diagonal marble inlays to the rectangle of the inner foyer.
      for(const k of signs)for(let n=-23;n<=-11;n++){
        const z0=n*2.0,l=Math.max(-4.48,back-z0),r=Math.min(4.48,join-z0)
        if(l<r)emit(k*(l+r)/2,z0+(l+r)/2,.006,(r-l)*Math.SQRT2,.075,.012,coal,-k*pi/4)
      }
      if(terrain){
        bindVisitSlab(terrain,parent,[ox,oz,c,s],[[-width,width,0,-back]])
        const v=(i,j)=>pt((i-10)*.46,pad[i][j]-base,j*.5)
        for(let i=0;i<20;i++)for(let j=0;j<8;j++)
          quad(v(i,j),v(i,j+1),v(i+1,j+1),v(i+1,j),(i+j)%2?stone:'#b6a798')
      }
      const root=new T.Group()
      root.position.set(ox,base,oz);root.rotation.y=yaw;parent.add(root)
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,[{x:0,z:back/2,w:2*width,t:-back,bottom:-.24,top:H+.21}])
      const plane=new T.PlaneGeometry(),cube=new T.BoxGeometry()
      const glass=new T.MeshStandardMaterial({color:0xaadad8,transparent:true,opacity:.2,roughness:.14,
        depthWrite:false,side:T.DoubleSide})
      const trim=new T.MeshStandardMaterial({color:brass,roughness:.31,metalness:.55})
      function pane(group,x,w){
        const m=new T.Mesh(plane,glass)
        m.position.set(x,1.75,0);m.scale.set(w,3.5,1);group.add(m);m.onBeforeRender=tick
      }
      for(const k of signs)pane(root,k*2.93,1.74)
      for(const l of leaves){
        const group=l.group=new T.Group()
        root.add(group);group.position.z=track;align(l)
        pane(group,0,1.47)
        for(const k of signs)for(const [x,y,w,h] of [[k*.731,1.75,.038,3.5],[0,1.75+k*1.725,1.5,.05],[0,1.1,1.5,.034]]){
          if(y===1.1&&k<0)continue
          const m=new T.Mesh(cube,trim)
          m.position.set(x,y,0);m.scale.set(w,h,thickness);group.add(m)
        }
      }
      const labels=[]
      function lettering(text,w,h,y,z,color){
        const canvas=document.createElement('canvas')
        canvas.width=1024;canvas.height=96
        const ctx=canvas.getContext('2d')
        if(!ctx)return
        ctx.font='bold 78px monospace';ctx.fillStyle=color;ctx.textAlign='center'
        ctx.fillText(text,512,76,985)
        const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
        const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
        const label=new T.Mesh(plane,mat)
        label.scale.set(w,h,1);label.position.set(-.52,y,z)
        root.add(label);labels.push(mat)
      }
      lettering('CINE PALACIO',9,.49,3.93,2.33,'#ff383d')
      lettering('TEATRO RIACHUELO',12,.92,4.98,.27,'#312627')
      for(const [x,y,z] of lights){
        const lamp=new T.PointLight(0xffe4bd,31,10,2)
        lamp.position.set(x,y-.25,z);root.add(lamp)
      }
      const offset=origin
      if(offset)for(const [x,z] of seats){
        addBench(parent,new T.Matrix4().makeRotationY(yaw+pi/2).setPosition(...pt(x,0,z)),offset,{
          get inside(){
            const p=G.player?.pos
            if(!p||abs(p.y-offset.y-base)>.65)return false
            const [a,b]=local(p.x-offset.x,p.z-offset.z),d=a-x
            return room(a,b)===rooms[0]&&abs(b-z)<=1.1&&
              ((G.player.seat?.bench&&abs(d)<.15)||d>=.8&&d<=1.25)
          }
        })
      }
      const release=()=>covers.delete(root)
      parent.addEventListener('removed',release)
      plane.addEventListener('dispose',()=>{
        release();parent.removeEventListener('removed',release)
        for(const mat of labels){mat.map.dispose();mat.dispose()}
        glass.dispose();trim.dispose()
        for(const l of leaves)if(l.group?.parent===root)l.group=null
      })
      return true
    }
  }
}
