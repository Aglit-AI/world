// Colégio Pedro II, Centro. © OpenStreetMap contributors, way 227726120.
// https://www.openstreetmap.org/way/227726120
import {handmade,preserved} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
const id='w227726120',name='Colégio Pedro II · Centro'
const {abs,cos,sin,hypot,atan2,PI}=Math
const H=5.4, stone='#918374', butter='#f0d698', lime='#fff0cd', oak='#57322a',
  brass='#bc914f', iron='#333b41', blue='#55757c', jade='#214e45', wine='#812d29'
const anchors=[[-22.901863,-43.1846702],[-22.9016041,-43.1840517],
  [-22.9012332,-43.1842269],[-22.9015764,-43.1850735],[-22.9016271,-43.185072]]
export function apply(data,frame,key,i,j){
  if(i!==6226||j!==9263)return
  const pts=anchors.map(p=>frame.position(...p)),fits=new Map()
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||h.rim[0].length<5||h.rim[0].length>10)continue
    const fit=pts.map(([x,z])=>h.rim[0].find(([u,v])=>hypot(x-u,z-v)<1.28))
    if(fit.every(Boolean)&&new Set(fit).size===5)fits.set(h,fit)
  }
  if(fits.size!==1)return
  const [[h,[[a,b],[p,q]]]]=fits
  if(preserved(h)||h.campusArt||h.model||h.profile||h.lift||h.part||h.tiered||
    h.protected||h.authored||h.reviewedShell||h.residence||h.outlets?.length)return
  const yaw=atan2(b-q,p-a),c=cos(yaw),s=sin(yaw)
  const world=(x,z)=>[a+c*x+s*z,b-s*x+c*z],local=(u,v)=>[(u-a)*c-(v-b)*s,(u-a)*s+(v-b)*c]
  const ring=h.rim[0].map(t=>local(...t))
  const art=school(world,local,ring,yaw)
  const prior=data.treeFits
  if(prior)data.treeFits=(x,z,r)=>!art.paved(x,z,r)&&prior(x,z,r)
  Object.assign(h,handmade,{name,anchor:art.door,campusArt:art,height:12,levels:2,
    shape:'flat',pitched:false,unknown:false,colour:butter,tile:iron})
}
function school(world,local,ring,yaw){
  const W=Math.max(...ring.filter(t=>abs(t[1])<.01).map(t=>t[0]))
  const axis=W/2,[dx,dz]=world(axis,0),door={id:id+'-floriano',primary:true,x:dx,z:dz,normal:yaw,length:3}
  const plans=['T','1'].map((key,i)=>({id:key,building:id,floorLabel:key,y:i*H,
    estimated:true,partial:true,trainingEligible:false,revision:1,source:'https://www.openstreetmap.org/way/227726120',
    rooms:[],windows:[],glazingLines:[],features:[],doors:[],doorIds:[],links:[],furniture:[],footprints:[],obstacles:[]}))
  const parts=[],hits=[],glass=[],seats=[],lights=[],leaves=[],steps=32,L=11.2
  let origin,ground,floor,last=0
  function box(x,z,y,w,d,h,col,solid=false,t=0){
    if(w<=0||d<=0||h<=0)return
    parts.push([x,z,y,w,d,h,col,t])
    if(solid)hits.push([x,y,z,w,h,d,t])
  }
  function inside(x,z){
    let yes=false
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i],[u,v]=ring[j]
      if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))yes=!yes
    }
    return yes
  }
  const court=(x,z)=>x>3&&x<29&&z> -31&&z< -14
  const stair=(x,z)=>x>=37&&x<=37+L&&abs(z+22)<1.6
  function room(f,title,x,z,w,d,kind='hall',poly){
    const r={id:f.id+'-'+f.rooms.length,name:title,x,z,w,d,kind,estimated:true,trainingEligible:false}
    if(poly)r.visitRings=[poly]
    f.rooms.push(r)
    return r
  }
  function portal(f,x,z,w,side=false,key=id+'-'+f.id+'-'+f.doors.length){
    f.doors.push(side?[x,z,0,w]:[x,z,w,0]);f.doorIds.push(key)
  }
  portal(plans[0],axis,0,3,false,door.id)
  plans[0].features.push({id:door.id,name:'Avenida Marechal Floriano',x:axis,z:-.4,kind:'exit',publicEntry:true,outdoors:true,to:[]})
  // Orthogonal interior runs use the same cuts for contacts and plans.
  function wall(f,x,z,len,side=false,gap=null,width=2){
    const piece=(lo,hi)=>{
      if(hi<=lo)return
      const a=x+(side?0:(lo+hi)/2),b=z+(side?(lo+hi)/2:0)
      const w=side?.18:hi-lo,d=side?hi-lo:.18
      box(a,b,f.y,w,d,H-.2,lime,true)
      box(a,b,f.y,w+.02,d+.02,1.05,'#799b91')
      box(a,b,f.y+1.05,w+.04,d+.04,.07,oak)
      f.footprints.push({kind:'partition',points:[[a-w/2,b-d/2],[a+w/2,b-d/2],[a+w/2,b+d/2],[a-w/2,b+d/2]]})
    }
    if(gap==null)return piece(0,len)
    piece(0,gap-width/2);piece(gap+width/2,len)
    const a=x+(side?0:gap),b=z+(side?gap:0)
    portal(f,a,b,width,side)
    box(a,b,f.y+3,side?.22:width,side?width:.22,H-3.2,lime,true)
    for(const k of [-1,1]){
      box(a+(side?0:k*width/2),b+(side?k*width/2:0),f.y,.24,.24,3,oak,true)
    }
    box(a,b,f.y+2.85,side?.3:width+.3,side?width+.3:.3,.17,oak)
  }
  for(const f of plans){
    const y=f.y
    const rows=[
      [-10,0,[0,14,29,41,55,W],y?['Biblioteca Histórica','NUDOM','Galeria','Sala de aula','Professores']:['Secretaria Acadêmica','Biblioteca Maria de Fátima Prôa Melo','Vestíbulo','Sala de aula','Assistência Estudantil']],
      [-45,-35,[-22,-6,9,25,38,51,60,W],y?['Artes','Música','Laboratório de Ciências','Digitalização','Sala de aula','Sanitários','Direção']:['Refeitório','Cozinha','Sala de aula','Laboratório','Sala de aula','Sanitários','Coordenação']]]
    for(const [back,front,xs,names] of rows){
      const entry=front===0?back:front
      for(let k=0;k<names.length;k++){
        const x=xs[k],w=xs[k+1]-x
        if(k)wall(f,x,back,10,true)
        wall(f,x,entry,w,false,w/2,w===12?3:2.2)
        room(f,names[k],x,back,w,10)
        furnish(f,names[k],x,back,w,front===0)
      }
    }
    // West wedge opens into the cloister. East hall is entered from both galleries.
    room(f,y?'Museu Histórico':'Convivência',-26,-35,26,25,'hall',[[-22,-35],[0,-35],[0,-10],[-8,-10]])
    wall(f,0,-35,25,true,12.5,3)
    wall(f,-8,-10,8,false,4)
    wall(f,0,-10,10,true,4)
    room(f,y?'Salão Nobre':'Estudo coletivo',51,-31,W-51,17)
    for(const z of [-31,-14])wall(f,51,z,W-51,false,(W-51)/2,3)
    wall(f,51,-31,17,true,8.5,2.6)
    hall(f)
    room(f,'Escada',37,-23.6,L,3.2)
    room(f,'Galeria central',29,-31,22,17)
    room(f,'Galeria norte',-22,-35,W+22,4)
    room(f,'Galeria sul',-8,-14,W+8,4)
    room(f,'Galeria oeste',0,-31,3,17)
    room(f,'Galeria do acervo',-8,-10,8,10,'hall',[[-8,-10],[0,-10],[0,0],[-3.5,-1.6]])

    if(!y)room(f,'Pátio',3,-31,26,17)
    for(const z of [-23.6,-20.4])f.footprints.push({kind:'partition',points:[[37,z-.07],[48.2,z-.07],[48.2,z+.07],[37,z+.07]]})
    f.features.push({id:id+'-escada-'+f.id,name:'Escada',kind:'stairs',x:42.6,z:-22,to:[y?'T':'1']})
    for(const [x,z] of [[-7,-26],[6,-5],[21,-5],[35,-5],[48,-5],[62,-5],[41,-16],[60,-22],[16,-40],[44,-40]]){
      lights.push([x,y+4.86,z,f.id])
      box(x,z,y+4.92,.75,.75,.12,'#ffeab0')
    }
  }
  function bench(f,x,z,t=0){
    seats.push([x,f.y,z,t])
    f.furniture.push({kind:'seat',x:x-1,z:z-.32,w:2,d:.64})
    hits.push([x,f.y,z,2,.82,.58,t])
  }
  function table(f,x,z,w=2.3){
    box(x,z,f.y+.75,w,.85,.09,'#ae7444')
    for(const k of [-1,1])box(x+k*(w/2-.12),z,f.y,.09,.7,.75,iron)
    hits.push([x,f.y,z,w,.84,.85,0])
    f.furniture.push({kind:'desk',x:x-w/2,z:z-.425,w,d:.85})
  }
  function shelves(f,x,z){
    box(x,z,f.y,3,.48,2.5,oak,true)
    for(let i=0;i<5;i++)for(let j=0;j<12;j++)
      box(x-1.33+j*.24,z,f.y+.08+i*.485,.215,.525,.3+(j*i%4)*.033,[jade,wine,brass,blue][(i*3+j)%4])
  }
  function furnish(f,n,x,b,w,front){
    const y=f.y,m=x+w/2,z=b+5
    if(n==='Sanitários'){
      for(let i=0;i<3;i++){
        const u=x+1.4+i*2.8
        box(u,b+1,y,.76,.9,.47,lime,true)
        box(u,b+.48,y+.4,.76,.33,.65,lime,true)
        box(u,b+1,y+.47,.5,.6,.02,blue)
        box(u+1.28,b+1.7,y,.12,3.4,2.2,blue,true)
        box(u+.84,b+3.37,y,.85,.14,2.2,blue,true)
        portal(f,u-.44,b+3.37,1.62)
        box(x+.5,b+5+i*1.5,y+.76,.9,1,.2,lime,true)
        box(x+.16,b+5+i*1.5,y+1.23,.06,.9,.98,'#a7cac9')
        box(x+.3,b+5+i*1.5,y+.95,.11,.09,.26,iron)
      }
      return
    }
    if(/Biblioteca|NUDOM/.test(n)){
      for(let j=0;j<3;j++)shelves(f,x+2,b+2+j*2.6)
      for(const a of [m+3,m+5])for(const v of [z-2,z+2])
        box(a,v,y,1.65,.56,1.45,blue,true)
      table(f,m,z);bench(f,m,z+1.26,PI);bench(f,m,z-1.26)
      return
    }
    if(/aula|Laboratório|Artes|Música|Refeitório/.test(n)){
      const sign=front?1:-1
      box(m,z+sign*4.65,y+.99,w*.53,.16,2.23,oak,true)
      box(m,z+sign*4.55,y+1.09,w*.53-.2,.07,2.03,jade)
      box(m,z+sign*4.44,y+1.02,w*.53,.25,.07,lime)
      for(const k of [-1,1])for(let j=0;j<3;j++){
        const a=m+k*w*.224,v=z+sign*(2.15-j*2.34)
        table(f,a,v);bench(f,a,v-sign*1.04,front?0:PI)
        if(/Laboratório/.test(n))for(const t of [-.42,.42])box(a+t,v,y+.84,.22,.22,.32,blue)
      }
    }else if(n==='Galeria'||n==='Vestíbulo'){
      for(const k of [-1,1])bench(f,m+k*4,z,-k*PI/2)
    }else{
      table(f,m,z);bench(f,m,z+(front?1.22:-1.22),front?PI:0)
      shelves(f,m,z+(front?3.6:-3.6))
    }
  }
  function hall(f){
    const m=(51+W)/2,y=f.y
    if(y){
      for(let j=0;j<7;j++)for(const k of [-1,1])for(const a of [2.35,5.1])
        bench(f,m+k*a,-27+j*1.65,PI)
      table(f,m,-29.3,11)
      for(const k of [-1,1]){
        const z=-22.5+k*4
        for(const [w,d,col,i] of [[16,7.9,oak,0],[15.5,7.4,brass,1],[15,7,wine,2],[13.9,6,lime,3]])
          box(m,z,y+5.08-i*.032,w,d,.04,col)
        for(let i=0;i<16;i++){
          const a=i*PI/8
          box(m+1.65*cos(a),z+1.65*sin(a),y+4.88,.68,.18,.11,brass,PI/2-a)
        }
        box(m,z,y+4.73,1.1,1.1,.2,'#fff1bb',PI/4)
      }
      for(let j=0;j<10;j++)for(const k of [-1,1])
        box(m+k*8.8,-30+j*1.65,y+4.38,.48,.31,.64,brass)
    }else for(const k of [-1,1])for(const z of [-27,-22,-17]){
      table(f,m+4*k,z,4);for(const s of [-1,1])bench(f,m+4*k,z+s*1.25,s>0?PI:0)
    }
    for(const z of [-30,-26,-18,-14]){
      bench(f,-4,z,PI/2)
      if(y)box(-6,z,y,1.15,1.15,1.14,stone,true)
      else table(f,-5.3,z,1.2)
    }
  }
  // Full-width treads. Upper plate is cut back to the first riser.
  for(let j=0;j<steps;j++){
    const x=37+(j+.5)*L/steps,y=H*(j+1)/steps
    box(x,-22,y-.24,L/steps,3.2,.24,j%2?'#bbab93':'#c9bda6',true)
    for(const k of [-1,1]){
      const z=-22+k*1.6
      box(x,z,y+.95,L/steps,.16,.13,oak,true)
      if(!(j%2))box(x,z,y,.08,.08,.99,iron)
    }
  }
  for(const z of [-23.6,-20.4]){
    hits.push([42.6,0,z,L,H+1,.12,0])
    box(42.6,z,H,.01+L,.14,1.07,iron,true)
  }
  box(37,-22,H,.15,3.2,1.07,iron,true)
  // Open cloister beneath a balustraded walk.
  for(const [a,b,u,v,n] of [[3,-14,29,-14,8],[29,-14,29,-31,5],[29,-31,3,-31,8],[3,-31,3,-14,5]]){
    for(let j=0;j<n;j++){
      const x=a+(u-a)*j/n,z=b+(v-b)*j/n
      box(x,z,0,.4,.4,2*H,stone,true)
      for(const y of [0,H])for(const h of [.05,4.77])box(x,z,y+h,.65,.65,.37,lime,true)
      for(let l=0;l<8;l++)box(x+l*(u-a)/n/8,z+l*(v-b)/n/8,H,.075,.075,1,iron)
    }
    box((a+u)/2,(b+v)/2,H+1,abs(u-a)+.16,abs(v-b)+.16,.14,oak)
    hits.push([(a+u)/2,H,(b+v)/2,abs(u-a)+.14,1.14,abs(v-b)+.14,0])
    for(const y of [H,2*H])box((a+u)/2,(b+v)/2,y-.48,abs(u-a)+.44,abs(v-b)+.44,.28,butter)
  }
  for(const x of [8,22])bench(plans[0],x,-17,PI)
  const trees=[[9,-23],[18,-27],[25,-21]]
  for(const [x,z] of trees)hits.push([x,0,z,.65,6,.65,0])
  // Set out the elevations directly on each measured edge.
  for(let i=0;i<ring.length;i++){
    const [a,b]=ring[i],[u,v]=ring[(i+1)%ring.length],len=hypot(u-a,v-b)
    if(len<.001)continue
    const t=atan2(b-v,u-a),main=abs(b)+abs(v)<.01&&len>65
    const n=main?17:Math.max(1,Math.round(len/4.25)),w=len/n
    for(const f of plans){
      const y=f.y
      for(let j=0;j<n;j++){
        const x=a+cos(t)*(j+.5)*w,z=b-sin(t)*(j+.5)*w
        const emit=(l,h,r,d,col,hit=false,o=0)=>box(x+l*cos(t),z-l*sin(t),y+h,r,d,o||.12,col,hit,t)
        const entry=main&&j===8&&!y,span=entry?3:Math.min(1.89,w-.85),lo=entry?0:y?.4:1.13,hi=entry?4.15:4.1
        const col=y?butter:stone
        if(w<2.35){emit(0,0,w,.48,col,true,H);continue}
        for(const k of [-1,1]){
          emit(k*(w+span)/4,0,(w-span)/2,.46,col,true,H)
          emit(k*(span+.13)/2,lo,.13,.57,y?lime:oak,false,hi-lo)
        }
        emit(0,hi,span,.46,col,true,H-hi)
        emit(0,hi,span+.54,.76,y?lime:stone,false,.23)
        if(!entry){
          emit(0,0,span,.46,col,true,lo)
          emit(0,lo,span+.21,.7,lime)
          glass.push([x,y+(lo+hi)/2,z,span,hi-lo,t])
          hits.push([x,y+lo,z,span,hi-lo,.1,t])
          const halfX=cos(t)*span/2,halfZ=-sin(t)*span/2
          f.glazingLines.push([[x-halfX,z-halfZ],[x+halfX,z+halfZ]])
          emit(0,lo,.085,.2,oak,false,hi-lo)
          emit(0,hi-.7,span,.2,oak)
          if(y){
            emit(0,1.16,span+.2,.68,oak)
            for(let l=-4;l<=4;l++)emit(l*span/10,.45,.078,.55,lime,false,.71)
            for(let l=-5;l<=5;l++)emit(l*span/10,4.31+(5-abs(l))*.073,span*.105,.66,lime,false,.14)
          }
        }
        if(!y)for(let l=0;l<13;l++)for(const k of [-1,1])
          emit(k*(w+span)/4,.2+l*.395,(w-span)/2,.49,'#76695e',false,.026)
      }
      box((a+u)/2,(b+v)/2,y+H-.26,len,.79,.26,y?lime:stone,false,t)
    }
    box((a+u)/2,(b+v)/2,-2,len,.45,2,stone,false,t)
    box((a+u)/2,(b+v)/2,2*H,len,.98,.4,lime,false,t)
  }
  for(const k of [-1,1]){
    const row=[axis+k*.75,0,0,1.5,4.14,.14,0]
    leaves.push({k,row,f:0})
  }
  for(const f of plans)for(const [x,y,z,w,h,d,t] of hits){
    if(y>=f.y+2||y+h<=f.y+.02)continue
    f.obstacles.push([x,y-f.y,z,w,h,d,t])
  }
  function feet(){return origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0}
  function sync(l){
    const x=l.row[0]=axis+l.k*(.75+1.52*l.f)
    if(l.mesh)l.mesh.position.x=x
    if(l.hit){
      const [a,b]=world(x,0)
      l.hit.x=origin.x+a;l.hit.z=origin.z+b
    }
  }
  const mounts=new WeakMap()
  let live=null,pendingContact=null,active=false
  function publish(m,groups){
    resetEntry()
    live=m
    origin=m.origin;ground=m.ground;floor=m.floor;last=0
    leaves.forEach((l,i)=>{l.mesh=groups[i]})
    pendingContact=m.contact
    mountEntry()
  }
  function release(m){
    if(!m||live!==m)return
    resetEntry()
    for(const l of leaves)l.mesh=null
    live=origin=ground=floor=null
  }
  function resetEntry(){
    active=false;pendingContact=null
    for(const l of leaves){
      l.hit=null
      if(l.mesh)l.mesh.visible=false
      const i=plans[0].obstacles.indexOf(l.row)
      if(i>=0)plans[0].obstacles.splice(i,1)
    }
  }
  function mountEntry(){
    const p=G.player?.pos
    if(!pendingContact||!p)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z)
    // Entire sliding track plus body clearance, including both pockets.
    if(abs(feet())<=4.3&&abs(z)<=.65&&abs(x-axis)<=3.5)return
    const contact=pendingContact
    pendingContact=null
    for(const l of leaves){
      l.f=abs(feet())<4.25&&hypot(x-axis,z)<5?1:0
      sync(l)
      l.hit=contact(l.row,true)
      plans[0].obstacles.push(l.row)
      if(l.mesh)l.mesh.visible=true
    }
    active=true
  }
  function tick(){
    if(!active)return mountEntry()
    const p=G.player?.pos,now=performance.now()
    if(!p||!origin||now-last<4)return
    const [x,z]=local(p.x-origin.x,p.z-origin.z),dt=Math.min(.08,(now-last)/1000)
    last=now
    const near=abs(feet())<4.25&&hypot(x-axis,z)<5
    for(const l of leaves){
      const f=Math.min(1,Math.max(0,l.f+(near?1:-1)*dt*2.4))
      const end=axis+l.k*(.75+1.52*f)
      if(abs(feet())<4.25&&abs(z)<.54&&x>Math.min(end,l.row[0])-1.2&&x<Math.max(end,l.row[0])+1.2)continue
      l.f=f;sync(l)
    }
  }
  const barriers=hits
  const grid=new Map()
  for(const row of barriers){
    const [x,,z,w,,d]=row,r=hypot(w,d)/2
    for(let i=Math.floor((x-r)/4);i<=Math.floor((x+r)/4);i++)
      for(let j=Math.floor((z-r)/4);j<=Math.floor((z+r)/4);j++){
        const key=i*100+j
        if(!grid.has(key))grid.set(key,[])
        grid.get(key).push(row)
      }
  }
  const run=x=>H*Math.min(steps,Math.max(1,Math.floor((x-37)*steps/L)+1))/steps
  const approach=(x,z)=>z>=0&&z<2.9&&abs(x-axis)<4
  const apron=(x,z)=>floor+(ground(...world(x,z))+.025-floor)*Math.min(1,Math.max(0,z/2.9))
  const slabs=[]
  // Clip the ring into strips around the court and stair voids.
  function clip(poly,k,b,s){
    const out=[]
    for(let i=0;i<poly.length;i++){
      const p=poly[i],q=poly[(i+1)%poly.length],a=s*(p[k]-b),d=s*(q[k]-b)
      if(a>=0)out.push(p)
      if((a<0)!==(d<0))out.push(p.map((v,j)=>v+(q[j]-v)*a/(a-d)))
    }
    return out
  }
  const X=[-40,3,29,37,37+L,80],Z=[-55,-31,-23.6,-20.4,-14,1]
  for(const y of [0,H,2*H])for(let i=1;i<X.length;i++)for(let j=1;j<Z.length;j++){
    const x=(X[i]+X[i-1])/2,z=(Z[j]+Z[j-1])/2
    if(y&&court(x,z)||y===H&&stair(x,z))continue
    const p=clip(clip(clip(clip(ring,0,X[i-1],1),0,X[i],-1),1,Z[j-1],1),1,Z[j],-1)
    if(p.length>=3){
      slabs.push([y,p])
    }
  }
  return {id,name,plans,door,entryId:door.id,approach:2.3,pitch:.08,
    wall(){},roof(){return true},splitContact(){return true},tickEntry:tick,
    components:lights.map(([x,y,z,floorId],i)=>{
      const [u,v]=world(x,z)
      return {id:id+'-lamp-'+i,lightSource:true,glass:false,light:{kind:'lamp',
        position:[u,y,v],color:'#ffebbe',groupId:id,floorId,control:'always'}}
    }),
    paved(u,v){const [x,z]=local(u,v);return inside(x,z)||approach(x,z)},
    walkAt(u,v){
      if(floor==null)return
      tick()
      const [x,z]=local(u,v),y=feet()
      if(approach(x,z))return apron(x,z)
      if(!inside(x,z))return
      if(stair(x,z)&&abs(y-run(x))<1.1)return floor+run(x)
      if(y>H/2&&!court(x,z)&&!stair(x,z))return floor+H
      return floor
    },
    blockedAt(u,v){
      tick()
      const [x,z]=local(u,v),y=feet()
      if(active&&y<4.14-.24&&y+1.84>0&&abs(z)<.07&&leaves.some(l=>abs(x-l.row[0])<.75))return true
      if(stair(x,z)&&abs(y-run(x))>1.1&&run(x)<y+2.16)return true
      return (grid.get(Math.floor(x/4)*100+Math.floor(z/4))||[]).some(([a,b,c,w,h,d,t])=>{
        if(b>=y+1.84||b+h<=y+.24)return false
        const r=x-a,s=z-c
        return abs(r*cos(t)-s*sin(t))<w/2&&abs(r*sin(t)+s*cos(t))<d/2
      })
    },
    mapAt(u,v,h){
      if(floor==null)return
      const [x,z]=local(u,v),y=h+ground(dx,dz)-floor
      if(!inside(x,z)||y<-.45||y>2*H)return
      const f=plans[+(y>H/2)],r=f.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      return {id:f.id,name,plans,x,z,room:r?.name||'Galeria',planAngle:-yaw,outline:true,obstacles:f.obstacles}
    },
    interior(h,k){
      // A rejected candidate must never redirect the live controller.
      const ground=k.ground,origin=k.offset
      let floor=ground(dx,dz)
      for(let x=-27;x<71;x+=2)for(let z=-46;z<=0;z+=2)if(inside(x,z))
        floor=Math.max(floor,ground(...world(x,z)))
      floor+=.08
      const m={origin,ground,floor,contact:null}
      mounts.set(k.parent,m)
      if(!k.store)return
      function contact([x,y,z,w,dY,d,t],moving=false){
        const [a,b]=world(x,z),lo=origin.y+floor+y
        return k.store.add(k.solid(origin.x+a,origin.z+b,w/2,d/2,yaw+t,lo,lo+dY,
          'smooth',{noGrip:true,...(moving?{sweepRadius:2.5}:{fixed:true})}))
      }
      for(const r of hits)contact(r)
      m.contact=contact
      for(const [y,poly] of slabs){
        // Horizontal contact strips terminate inside the two raked returns.
        const low=Math.min(...poly.map(p=>p[1])),high=Math.max(...poly.map(p=>p[1]))
        for(let a=low;a<high-.001;a+=1){
          const b=Math.min(high,a+1)
          const edges=z=>{
            const xs=[]
            poly.forEach(([x,v],i)=>{
              const [u,w]=poly[(i+1)%poly.length]
              if((v>z)!==(w>z))xs.push(x+(u-x)*(z-v)/(w-v))
            })
            return [Math.min(...xs),Math.max(...xs)]
          }
          const l=edges(a+.0001),r=edges(b-.0001),x=Math.max(l[0],r[0]),u=Math.min(l[1],r[1])
          if(u>x)contact([(x+u)/2,y-.2,(a+b)/2,u-x,.2,b-a,0])
        }
      }
    },
    drawElevation(h,{i,box:emit,quad,T,parent,signs}){
      if(i!==0)return true
      const m=mounts.get(parent),groups=[]
      const base=m?.floor??h.base,ground=m?.ground,origin=m?.origin
      const pt=(x,y,z)=>{const [u,v]=world(x,z);return [u,base+y,v]}
      // The district collects static thresholds while this shell is detached.
      const entry={...door,y:base}
      const index=h.doors.findIndex(d=>d.id===entry.id)
      if(index<0)h.doors.push(entry)
      else h.doors[index]=entry
      for(const [x,z,y,w,d,height,col,t] of parts)
        emit(...pt(x,y+height/2,z),w,height,d,yaw+t,col)
      const [ox,oz]=world(0,0),root=new T.Group()
      root.position.set(ox,base,oz);root.rotation.y=yaw;parent.add(root)
      const cube=new T.BoxGeometry(),orb=new T.SphereGeometry(1,14,10),mats=new Map(),geos=[cube,orb]
      const pane=new T.MeshStandardMaterial({color:'#aed7dc',transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide})
      function mesh(geo,col,x,y,z,w,h,d,t=0,node=root){
        if(!col)col=pane
        if(typeof col==='string'){
          if(!mats.has(col))mats.set(col,new T.MeshStandardMaterial({color:col,side:T.DoubleSide}))
          col=mats.get(col)
        }
        const m=new T.Mesh(geo,col)
        m.scale.set(w,h,d);m.position.set(x,y,z);m.rotation.y=t;node.add(m);return m
      }
      for(const [x,y,z,w,d,t] of glass)mesh(cube,null,x,y,z,w,d,.025,t)
      for(const l of leaves){
        const g=new T.Group();g.visible=false;groups.push(g);root.add(g)
        mesh(cube,oak,0,2.06,0,1.5,4.12,.14,0,g).onBeforeRender=tick
        for(const k of [-1,1]){
          for(let j=0;j<3;j++){
            mesh(cube,'#75483b',0,.73+j*1.3,k*.08,1.22,1.12,.045,0,g)
            mesh(cube,oak,0,.73+j*1.3,k*.11,1,.9,.025,0,g)
          }
          mesh(cube,brass,-l.k*.54,1.25,k*.16,.075,.51,.09,0,g)
        }
      }
      for(const [y,p] of slabs){
        const shape=new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)))
        const geo=new T.ExtrudeGeometry(shape,{depth:.2,bevelEnabled:false});geos.push(geo)
        mesh(geo,y===2*H?iron:'#d2bf9f',0,y-.2,0,1,1,1).rotation.x=-PI/2
      }
      for(let i=0;i<13;i++)for(let j=0;j<9;j++){
        const x=4+i*2,z=-14-(j+.5)*17/9
        emit(...pt(x,.008,z),1.99,.016,17/9-.01,yaw,(i+j)%2?'#c3b59a':'#cbbfa9')
      }
      for(const [x,z] of trees){
        mesh(cube,'#624635',x,3,z,.56,6,.56)
        for(let j=0;j<8;j++){
          const t=j*PI/4
          mesh(orb,['#457045','#658446','#52773f'][j%3],x+1.55*cos(t),6.6+sin(t*3),z+1.55*sin(t),2.6,2.4,2.3)
        }
        mesh(orb,'#638449',x,8.5,z,2.8,2,2.8)
      }
      // Street mansard, dormers and the chamfered corner lantern.
      const westRoof=new T.Shape([[-25,-44],[-3,-3],[3,-3],[3,-36]].map(([x,z])=>new T.Vector2(x,-z)))
      const westGeo=new T.ExtrudeGeometry(westRoof,{depth:1.3,bevelEnabled:false});geos.push(westGeo)
      mesh(westGeo,'#535c61',0,10.83,0,1,1,1).rotation.x=-PI/2
      for(const [x,z,w,d] of [[W/2,-6.9,W-1,13.6],[23,-38,91,13],[49,-22.5,39,17]]){
        const poly=new T.BufferGeometry(),v=[]
        for(let i=0;i<4;i++){
          const corner=(j,k)=>[x+([-1,1,1,-1][j%4])*(w/2-k*2),11+k*2.55,z+([-1,-1,1,1][j%4])*(d/2-k*2)]
          v.push(...corner(i,0),...corner(i,1),...corner(i+1,1),...corner(i,0),...corner(i+1,1),...corner(i+1,0))
        }
        poly.setAttribute('position',new T.Float32BufferAttribute(v,3));poly.computeVertexNormals();geos.push(poly)
        mesh(poly,'#505962',0,0,0,1,1,1)
        emit(...pt(x,13.49,z),w-4,.12,d-4,yaw,'#626972')
      }
      for(let j=1;j<16;j++){
        const x=(j+.5)*W/17
        mesh(orb,stone,x,12.1,-1.16,.62,.62,.4)
        mesh(orb,iron,x,12.1,-.94,.43,.43,.31)
      }
      mesh(orb,'#58626b',1.6,11,-5,5,5.55,4.9)
      for(const [y,r,h,c] of [[16,1.66,.32,stone],[16.76,1.28,1.25,iron],[17.44,1.5,.22,stone],[18,.32,1,brass]]){
        const g=new T.CylinderGeometry(r,r,h,16);geos.push(g);mesh(g,c,1.6,y,-5,1,1,1)
      }
      if(ground){
        const point=(x,z)=>pt(x,(ground(...world(x,z))+.025-base)*Math.min(1,z/2.9),z)
        for(let j=0;j<6;j++)for(let i=0;i<16;i++){
          const x=axis-4+i/2,z=j*2.9/6,b=(j+1)*2.9/6
          quad(point(x,z),point(x,b),point(x+.5,b),point(x+.5,z),(i+Math.round(sin(j)))%5?lime:iron)
        }
      }
      if(origin)for(const [x,y,z,t] of seats)
        addBench(parent,new T.Matrix4().makeRotationY(yaw+t).setPosition(...pt(x,y,z)),origin)
      signs?.push({name:'COLÉGIO PEDRO II',engraved:true,theme:{tint:lime},plaque:base+4.72,
        projection:.29,letterHeight:.32,front:{a:dx,c:dz,nx:sin(yaw),nz:cos(yaw),l:6}})
      const covers=G.sys&&(G.sys.rainCovers??=new Map())
      if(covers)covers.set(root,[{x:35,z:-7,w:69,t:14,bottom:-.2,top:10.8},
        {x:49,z:-22.5,w:40,t:17,bottom:-.2,top:10.8},{x:24,z:-38,w:90,t:14,bottom:-.2,top:10.8},
        {x:0,z:-22.5,w:6,t:17,bottom:-.2,top:10.8}])
      let retired=false
      const accept=()=>{
        if(retired||!parent.parent||!m?.contact||mounts.get(parent)!==m)return
        parent.removeEventListener('added',accept)
        publish(m,groups)
      }
      const retire=()=>{
        if(retired)return
        retired=true
        parent.removeEventListener('added',accept)
        cube.removeEventListener('dispose',retire)
        if(mounts.get(parent)===m)mounts.delete(parent)
        if(m&&live===m)release(m)
        covers?.delete(root)
        parent.removeEventListener('removed',retire)
        for(const g of geos)g.dispose()
        for(const m of [...mats.values(),pane])m.dispose()
      }
      cube.addEventListener('dispose',retire)
      parent.addEventListener('removed',retire)
      if(m?.contact){
        parent.addEventListener('added',accept)
        if(parent.parent)accept()
      }
      return true
    }
  }
}
