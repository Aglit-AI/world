// Via Berignano 38. Guest room views and finishes from operator. Partition placement inferred.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const c=-.078,s=-Math.sqrt(1-c*c)
const site={id:'w182520514',name:'Il Nido di Anna',height:7.69,origin:[43.4678131,11.04293975,c,s],shift:[-62.76,195.56],anchors:[[-75.92,204.63],[-69.85,204.63],[-73.75,185.12],[-75.49,185.12],[-77.22,179.06],[-86.75,179.06],[-86.75,170.82],[-76.79,170.82],[-71.15,169.95],[-65.52,170.39],[-63.78,182.52],[-62.05,204.63],[-59.88,204.19],[-59.88,210.69],[-75.49,211.13]],
 source:'https://www.ilnidodianna.it/'}
const levels=[["PT",0,[[-5.5,-4.2,10.7,4.2,"Ricevimento"],[-5.5,-8.04,10.7,3.84,"Scala interna"],[-14.45,-3,8.95,3,"Sala colazioni"],[-14.45,-7.6,8.95,4.6,"Cucina"],[-14.45,-13.61,5.91,6.01,"Dispensa"],[-14.45,0,5.28,1.59,"Veranda"],[5.2,-6.03,19.72,1.83,"Corridoio"],[22,-12.1,2.92,6.07,"Passaggio"],[17.99,-13.05,6.93,0.95,"Disimpegno"],[18.56,-17,6.65,3.95,"Scala condominiale"],[18.56,-21.55,6.65,4.55,"Cantina"],[11.6,-12.1,10.4,2.43,"Lavanderia"],[5.2,-9.34,1.4,3.31,"Ripostiglio"],[21,-4.2,3.92,3.31,"Studio"],[5.2,-4.2,5.739999999999999,4.2,"Sala comune"],[10.94,-4.2,2.16,4.2,"Bagno"],[13.1,-4.2,5.74,3.5700000000000003,"Biblioteca"],[18.84,-4.2,2.16,3.5700000000000003,"Servizi"],[6.6,-9.67,5.540000000000001,3.6399999999999997,"Ufficio"],[12.14,-9.67,2.16,3.6399999999999997,"Bagno del personale"],[14.3,-9.67,5.539999999999999,3.6399999999999997,"Sala del tè"],[19.84,-9.67,2.16,3.6399999999999997,"Lavatoio"]]],["1",3.65,[[-5.5,-4.2,10.7,4.2,"Salotto"],[-5.5,-8.04,10.7,3.84,"Scala interna"],[-14.45,-3,8.95,3,"Camera privata"],[-14.45,-7.6,8.95,4.6,"Appartamento"],[-14.45,-13.61,5.91,6.01,"Guardaroba"],[-14.45,0,5.28,1.59,"Terrazza"],[5.2,-6.03,19.72,1.83,"Corridoio"],[22,-12.1,2.92,6.07,"Passaggio"],[17.99,-13.05,6.93,0.95,"Disimpegno"],[18.56,-17,6.65,3.95,"Scala condominiale"],[18.56,-21.55,6.65,4.55,"Stireria"],[11.6,-12.1,10.4,2.43,"Biancheria"],[5.2,-9.34,1.4,3.31,"Armadio"],[21,-4.2,3.92,3.31,"Studio"],[5.2,-4.2,5.739999999999999,4.2,"Nella Primavera"],[10.94,-4.2,2.16,4.2,"Bagno Nella Primavera"],[13.1,-4.2,5.74,3.5700000000000003,"Le Miroir"],[18.84,-4.2,2.16,3.5700000000000003,"Bagno Le Miroir"],[6.6,-9.67,5.540000000000001,3.6399999999999997,"Charlotte"],[12.14,-9.67,2.16,3.6399999999999997,"Bagno Charlotte"],[14.3,-9.67,5.539999999999999,3.6399999999999997,"Cinguettio"],[19.84,-9.67,2.16,3.6399999999999997,"Bagno Cinguettio"]]]]
const flights=[[0,1,-3.37,-6.77,6.67],[0,1,19.46,-15.04,4.95]]
const outline=site.anchors.map(([x,z])=>[c*(x+62.76)+s*(z-195.56),c*(z-195.56)-s*(x+62.76)])
const suites=[[5.2,13.1,-4.2,0,"Nella Primavera"],[13.1,21,-4.2,-0.63,"Le Miroir"],[6.6,14.3,-9.67,-6.03,"Charlotte"],[14.3,22,-9.67,-6.03,"Cinguettio"]]
const walls=[[-5.5,-1.03,.18,2.06],[-5.5,-5.97,.18,4.2],[-11.64,-3,5.64,.16],[-6.34,-3,1.68,.16],[-12.52,-7.6,3.86,.16],[-8.84,-7.6,.58,.16],[5.2,-2.06,.17,4.12],[5.2,-7.6,.17,3.14],[22,-7.89,.16,3.72],[14.45,-9.67,5.7,.16],[20.83,-9.67,2.34,.16],[20.92,-17,4.72,.17]]
const furniture=[[-2.43,-1.44,1.08,2.31],[2.96,-2.1,1.54,1.73],[-11.25,-1.38,2.64,1.18],[-12.84,-5.34,1.36,2.2],[-12.13,-11.47,2.72,1.32],[20.34,-19.69,1.23,2.01]]
for(const [l,r,z,b,n] of suites){
  const front=b> -1,d=b-z,m=(z+b)/2,door=front?z:b
  walls.push([l,m,.155,d],[l+1.47,door,2.94,.155],[l+4.69+(r-l-4.69)/2,door,r-l-4.69,.155],
    [r-2.16,z+(d-1.44)/4,.15,(d-1.44)/2],[r-2.16,b-(d-1.44)/4,.15,(d-1.44)/2])
  furniture.push([l+1.56,m,2.13,1.83],[r-.66,z+.69,1.16,1.16],[r-.46,b-.6,.72,.84])
}
walls.push([21,-2.41,.17,3.58])
const shell=[]
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(i!==10||Math.abs(a)>1.38)shell.push([a,b,.57,.51])
  }
})


function layout({room,entry,block}){
  entry(0,0,2.16)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const f of [...walls,...shell])block(...f)
  for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===15)houses.add(h)
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,draw)
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=2
    adapt(h.campusArt,frame)
  }
}
function adapt(art,frame){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a-62.76,Z=b+195.56
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const base=art.interior,blocked=art.blockedAt,plans=art.plans,pt=plans[0]

  for(const [id,y,rs] of levels.slice(1))plans.push({...pt,id,y,floorLabel:id,features:[],doors:[],
    rooms:rs.map(([x,z,w,d,name],k)=>({id:site.id+'-'+id+'-'+k,name,x,z,w,d,kind:'hall'}))})
  for(const [lo,hi,x,z,len] of flights)for(const k of [lo,hi])plans[k].features.push({id:site.id+'-'+x+'-'+z+'-'+lo+'-'+k,
    name:'Scala',kind:'stairs',x:k===lo?x:x+len,z,to:[plans[k===lo?hi:lo].id]})
  let floor,oy
  const feet=()=>(G.player?.pos?.y??floor+oy)-oy-floor
  function deck(x,z,y){
    for(const [lo,hi,l,t,len] of flights)if(x>=l&&x<=l+len&&Math.abs(t-z)<1.05){
      const h=levels[lo][1]+(levels[hi][1]-levels[lo][1])*(x-l)/len
      if(Math.abs(y-h)<1.1)return [x<l+len/2?lo:hi,h,'Scala']
    }
    for(const [k,[id,h,rs]] of levels.entries())if(Math.abs(h-y)<1.15){
      const r=rs.find(([l,t,w,d])=>x>=l-.001&&x<=l+w+.001&&z>=t-.001&&z<=t+d+.001)
      if(r)return [k,h,r[4]]
    }
  }
  art.walkAt=(u,v)=>{
    if(floor==null)return
    const r=deck(...local(u,v),feet())
    if(r)return floor+r[1]
  }
  art.mapAt=(u,v,y)=>{
    const [x,z]=local(u,v),r=deck(x,z,y-.05)
    if(r)return {id:plans[r[0]].id,name:site.name,room:r[2],x,z,plans,outline:true,planAngle:Math.atan2(s,c),obstacles:[]}
  }
  art.blockedAt=(u,v)=>{
    const [x,z]=local(u,v)
    if(feet()>2&&z>-.17&&z<.3&&Math.abs(x)<1.46)return true
    return blocked(u,v)
  }
  art.interior=(h,kit)=>{
    base(h,{...kit,store:null})
    floor=kit.ground(art.door.x,art.door.z)+.05
    const {offset,store,solid}=kit
    oy=offset?.y??0
    if(!store||!offset)return
    function hit(x,z,w,d,y,t,kind='roof',extra={}){
      store.add(solid(offset.x+X+c*x-s*z,offset.z+Z+s*x+c*z,w/2,d/2,-Math.atan2(s,c),
        oy+floor+y-t,oy+floor+y,kind,{noGrip:true,...extra}))
    }
    for(const f of [...walls,...shell])hit(...f,7.61,12,'smooth')
    hit(0,-.1,2.4,.26,7.61,4.21,'smooth')
    for(const [k,[id,y,rs]] of levels.entries()){
      for(const f of furniture)if(rs.some(([l,t,w,d])=>f[0]>=l&&f[0]<=l+w&&f[1]>=t&&f[1]<=t+d))hit(...f,y+1,1,'smooth')
      slabs(k,(x,z,w,d)=>hit(x,z,w,d,y,.19))
    }
    for(const [lo,hi,x,z,len] of flights){
      const y=levels[lo][1],h=levels[hi][1]-y
      for(let j=0;j<32;j++)hit(x+len*(j+.5)/32,z,len/32,2.1,y+h*(j+1)/32,.32,'smooth',
        {stair:true,sampleTop:(u,v)=>oy+floor+y+h*(local(u-offset.x,v-offset.z)[0]-x)/len})
    }
  }
}
function slabs(k,add){
  for(const [x,z,w,d] of levels[k][2]){
    const cut=flights.find(([lo,hi,a,b])=>hi===k&&a>=x&&a<x+w&&b>=z&&b<z+d)
    if(!cut){add(x+w/2,z+d/2,w,d);continue}
    const [,,a,b,len]=cut
    for(const [l,t,r,v] of [[x,z,a,z+d],[a+len,z,x+w,z+d],[a,z,a+len,b-1.05],[a,b+1.05,a+len,z+d]])
      if(r>l&&v>t)add((r+l)/2,(v+t)/2,r-l,v-t)
  }
}
function draw(T,root){


  let seed=957
  const parts=[],p=new T.Object3D()
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const tile=[0x955338,0x9f5e42,0xaf704f,0x965337],cream=0xdcc29c,stone=0xc3ae92,wood=0x613924
  function box(x,y,z,w,h,d,tint,roll=0,yaw=0,pitch=0){
    p.position.set(x,y,z);p.rotation.set(pitch,yaw,roll,'YXZ')
    p.scale.set(w,h,d);p.updateMatrix()
    parts.push([p.matrix.clone(),tint])
  }
  function arch(x,y,z,r,t,angle=0){
    for(let j=0;j<23;j++){
      const a=Math.PI*(j+.5)/23,u=(r+t/2)*Math.cos(a)
      box(x+u*Math.cos(angle),y+(r+t/2)*Math.sin(a),z-u*Math.sin(angle),t,(r+t/2)*.141,.371,cream,a,angle)
    }
  }
  const glass=new T.MeshBasicMaterial({color:0x9dc0cf,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  const lime=[0xd2b187,0xc7a478,0xceac82,0xb99570]
  outline.forEach(([x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length],L=Math.hypot(u-x,v-z),yaw=-Math.atan2(v-z,u-x)
    const at=(a,b)=>[x+(u-x)*a/L+(v-z)*b/L,z+(v-z)*a/L-(u-x)*b/L]
    function span(a,b,y,h,t,col,off=0){
      const [p,q]=at((a+b)/2,off)
      box(p,y,q,b-a+.005,h,t,col,0,yaw)
    }
    span(0,L,-1.03,2.07,.47,stone)
    span(-.13,L+.13,7.31,.24,.89,wood)
    // Keep the 5 mm seam allowance inside the ends and consume every seeded tint.
    for(let j=0;j<L;j+=.37){
      const start=Math.max(j,.0025),end=Math.min(j+.33,L-.0025),tint=pick(tile)
      if(end<=start)continue
      span(start,end,7.495,.15,1,tint)
    }
    const segments=i===10?[0,3.7,7.43,11.09,15.07,18.74,L]:Array.from({length:Math.ceil(L/4.45)+1},(_,j)=>j*L/Math.ceil(L/4.45))
    for(let b=1;b<segments.length;b++){
      const left=segments[b-1],right=segments[b],mid=(left+right)/2
      for(let k=0;k<2;k++){
        const y=k*3.65,gate=i===10&&b===4&&!k
        if(right-left<2.27||i===6||i===7){span(left,right,y+1.825,3.65,.38,cream);continue}
        const w=gate?2.16:1.03,a=mid-w/2,t=mid+w/2
        span(left,a,y+1.825,3.65,.38,pick(lime))
        span(t,right,y+1.825,3.65,.38,pick(lime))
        span(a,t,y+3.19,.92,.38,cream)
        for(const d of [-1,1]){
          const edge=mid+d*w/2
          span(edge-.073,edge+.073,y+(gate?1.37:1.88),gate?2.74:1.73,.48,stone)
          if(gate)span(edge-.09,edge+.09,y+1.35,2.7,1.14,wood,-.62)
          else{
            const side=edge+d*.29
            span(side-.2,side+.2,y+1.89,1.79,.09,0x495640,.26)
            for(let l=0;l<10;l++)span(side-.18,side+.18,y+1.15+l*.15,.054,.045,0x354232,.32)
          }
        }
        span(a-.17,t+.17,y+2.81,.17,.58,stone)
        if(gate){
          for(let j=0;j<29;j++){
            const a=Math.PI*(j+.5)/29
            box(1.32*Math.cos(a),2.64+.55*Math.sin(a),.34,.175,.142,.22,pick(lime),a)
          }
          continue
        }
        span(a,t,y+.53,1.06,.38,cream)
        span(a-.16,t+.16,y+1.02,.134,.63,stone)
        span(mid-.038,mid+.038,y+1.9,1.71,.23,wood)
        span(a,t,y+1.94,.055,.21,wood)
        const [p,q]=at(mid,0),m=new T.Mesh(new T.BoxGeometry(w,1.72,.028),glass)
        m.rotation.y=yaw;m.name='Nido-'+i+'-'+b+'-'+k;m.userData.glass=true;m.position.set(p,y+1.89,q);root.add(m)
      }
    }
  })
  const cap=new T.Mesh(new T.ShapeGeometry(new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))),new T.MeshStandardMaterial({color:0x975336,side:T.DoubleSide}))
  cap.rotation.x=-Math.PI/2;cap.position.y=7.55;root.add(cap)
  for(const [x,z,w,d] of walls)box(x,3.65,z,w,7.3,d,cream)
  for(const [k,[id,y,rs]] of levels.entries()){
    slabs(k,(x,z,w,d)=>{
      box(x,y-.113,z,w,.21,d,0xbda181)
      const n=Math.ceil(w/.83),m=Math.ceil(d/.62)
      for(let j=0;j<n;j++)for(let l=0;l<m;l++)box(x-w/2+(j+.5)*w/n,y-.027,z-d/2+(l+.5)*d/m,w/n-.01,.054,d/m-.01,pick(k?[0xaa7a59,0xb6865c,0xa77951]:tile))
      if(z> -4.54||z< -8.91)for(let j=0;j<n;j+=2)box(x-w/2+(j+.5)*w/n,y+3.33,z,.17,.22,d,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.slice(0,6).entries()){
      box(x,y+.365,z,w,.73,d,j===2?0x956548:wood)
      box(x,y+.756,z,w+.05,.064,d+.05,j===2?0xf4eee0:0xa87d54)
      if(j===2)for(const q of [-.9,-.3,.3,.9]){
        box(x+q,y+.81,z,.34,.036,.34,0xf8f4e3)
        box(x+q,y+.88,z-.32,.134,.18,.134,0xe5bf66)
      }
    }
    for(const [i,[l,r,z,b]] of suites.entries()){
      const m=(z+b)/2,linen=0xfff7e6,frame=[0x849581,0x443b53,0xa9854e,0x907248][i]
      if(k===1){
        // Fabric headboards and draped bed testers. Each room faces its documented side.
        const backdrop=[0xacc3a2,0x494568,0xe5cfb4,0xeee4c9][i],cloth=[0xc38b75,0xf4eaea,0xd8b794,0xb0a59c][i]
        box(l+.102,y+1.6,m,.048,3.19,3.27,backdrop)
        box(l+1.56,y+.33,m,2.13,.43,1.83,frame)
        box(l+1.56,y+.641,m,2.13,.216,1.83,linen)
        box(l+2.23,y+.764,m,.67,.048,1.85,cloth)
        for(const sign of [-1,1]){
          box(l+.85,y+.827,m+sign*.44,.53,.157,.76,linen)
          box(l+.45,y+.65,m+sign*.928,.066,1.3,.066,frame)
          box(l+.53,y+.375,m+sign*1.29,.66,.75,.46,wood)
          box(l+.51,y+.91,m+sign*1.29,.055,.32,.055,frame)
          box(l+.51,y+1.13,m+sign*1.29,.23,.24,.29,0xffde99)
          for(let j=0;j<28;j++){
            const f=j/27,v=.18+1.09*(1-Math.cos(f*Math.PI/2))
            for(let p=0;p<4;p++)
              box(l+.23+.03*(p%2),y+3.1-2.23*f,m+sign*(v+p*.074),.075,.145,.117,p===1?frame:cloth,sign*f*.49)
          }
        }
        for(let j=0;j<15;j++){
          const Z=m+(j-7)*.119
          box(l+.453,y+1.04,Z,.053,.053,.129,frame)
          if(!(j%2))box(l+.45,y+.842,Z,.05,.4,.041,frame)
        }
        if(!i){
          const mirror=new T.Mesh(new T.SphereGeometry(.41,20,16),new T.MeshStandardMaterial({color:0xa4c2ba,metalness:.53,roughness:.17}))
          mirror.position.set(l+.23,y+1.64,m+1.69);mirror.scale.set(.14,1.44,.71);root.add(mirror)
        }
      }else{
        box(l+1.56,.75,m,2.13,.12,1.83,wood)
        for(const sign of [-1,1]){
          box(l+1.56+sign*.91,.37,m,.095,.74,1.65,wood)
          box(l+1.56+sign*.64,.86,m,.55,.09,.48,cream)
        }
      }
      const bath=r-2.16
      box(bath+1.08,y+.009,m,2.02,.016,b-z-.15,0xdfdfd5)
      box(r-.66,y+.074,z+.69,1.16,.12,1.16,linen)
      const pane=new T.Mesh(new T.BoxGeometry(1.13,2.13,.036),glass)
      pane.name='Doccia '+i+' '+k;pane.userData.glass=true;pane.position.set(r-.66,y+1.18,z+1.25);root.add(pane)
      box(r-.18,y+1.3,z+.52,.072,1.74,.075,0x9d9f98)
      box(r-.31,y+2.15,z+.52,.32,.053,.17,0x838886)
      box(r-.46,y+.235,b-.6,.72,.47,.52,linen)
      box(r-.25,y+.77,b-.6,.32,.55,.55,linen)
      box(r-1.47,y+.44,b-.43,.74,.88,.56,linen)
      box(r-1.47,y+1.58,b-.13,.74,.87,.044,0x9bb0b6)
      box(r-.46,y+.218,m+.21,.63,.425,.44,linen)
    }
  }
  for(const [lo,hi,x,z,len] of flights){
    const y=levels[lo][1],h=levels[hi][1]-y
    for(let j=0;j<32;j++){
      box(x+len*(j+.5)/32,y+h*(j+1)/32-.095,z,len/32,.19,2.09,stone)
      if(!(j%4))box(x+len*(j+.5)/32,y+h*(j+1)/32+.45,z-.98,.08,.91,.08,wood)
    }
    box(x+len/2,y+h/2+.94,z-.98,Math.hypot(len,h),.093,.086,wood,Math.atan2(h,len))
  }
  for(let j=0;j<9;j++)for(let i=0;i<5;i++)box(-1.52+j*.38,-.06,i*.28,.375,.11,.275,pick([0x998878,0x8d7e69,0xa38f76]))
  // Flower troughs facing the vegetable gardens.
  for(const x of [8.57,12.61,16.71,20.27]){
    const z=x<11?-9.24-.119*(x-5):-12.11-.20*(x-11.4)
    box(x,4.55,z,1.38,.32,.48,0x9c5031)
    for(let j=0;j<17;j++){
      const pos=x+(rnd()-.5)*1.27,h=4.72+rnd()*.29
      box(pos,h,z+.11*rnd(),.088,.28,.083,0x416437,rnd()-.5)
      box(pos,h+.124,z,.107,.089,.124,pick([0xf5828a,0xffc582,0xb82d43]))
    }
  }
  if(typeof document!=='undefined'){
    const cv=document.createElement('canvas');cv.width=768;cv.height=152
    const ctx=cv.getContext('2d');ctx.fillStyle='#31261c';ctx.fillRect(0,0,768,152)
    ctx.fillStyle='#fed889';ctx.font='bold 56px serif';ctx.textAlign='center';ctx.fillText('IL NIDO DI ANNA',384,99)
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
    const board=new T.Mesh(new T.PlaneGeometry(2.63,.51),new T.MeshBasicMaterial({map:tex}))
    board.position.set(0,2.94,.483);root.add(board)
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
