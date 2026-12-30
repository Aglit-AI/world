// Via Quercecchio 33. See site survey for address and inferred residential wing.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const s=.01575,c=-Math.sqrt(1-s*s)
const site={id:'w182517566',name:'La Bettola del Grillo 2',height:11.39,origin:[43.4678131,11.04293975,c,s],shift:[-95.42,90.36],anchors:[[-63.78,110.15],[-68.12,109.71],[-68.12,106.68],[-72.89,106.68],[-72.02,101.48],[-75.05,101.48],[-75.05,102.78],[-76.35,102.34],[-76.79,108.84],[-75.05,109.28],[-75.49,111.45],[-72.89,111.88],[-72.89,113.18],[-81.55,112.75],[-81.55,107.11],[-87.19,106.68],[-87.19,109.71],[-92.39,109.28],[-91.52,104.08],[-98.89,103.21],[-99.76,120.11],[-104.96,120.11],[-104.52,126.18],[-107.56,126.18],[-107.56,128.35],[-104.09,128.35],[-103.66,130.95],[-101.92,130.95],[-101.49,133.12],[-103.22,133.12],[-103.66,136.58],[-106.26,136.15],[-106.26,137.88],[-112.76,140.48],[-117.96,133.12],[-116.66,133.12],[-115.79,121.41],[-127.06,120.98],[-130.53,118.81],[-129.66,104.51],[-145.26,104.08],[-145.26,102.78],[-151.33,103.21],[-151.76,99.31],[-127.93,91.94],[-113.19,90.64],[-85.89,90.21],[-62.05,91.51]],
 source:'https://www.pranzosanofuoricasa.it/aziende/la-bettola-del-grillo-2/'}
const levels=[["PT",0,[[-5.6,-4.55,11.2,4.55,"La Bettola del Grillo 2"],[-5.6,-8.96,11.2,4.41,"Scala"],[-5.6,-12.94,11.2,3.98,"Passaggio"],[-17.98,-9.98,12.38,9.36,"Sala del Grillo"],[-31.03,-11.2,13.05,9.51,"Cucina"],[-31.03,-16.49,7.94,5.29,"Dispensa"],[-31.03,-19.48,3.88,2.99,"Cantina"],[-17.98,-16.35,12.38,6.37,"Lavaggio"],[-17.98,-22.21,4.13,5.86,"Spogliatoio"],[-7.63,-18.52,3.63,5.58,"Servizi"],[5.6,-12.94,12,12.94,"Sala delle volte"],[17.6,-13.2,6.02,12.33,"Galleria"],[23.62,-6.1,9,5.03,"Ingresso privato"],[23.62,-13.2,9,7.1,"Scala di casa"],[32.62,-12.52,8.79,8.53,"Studio"],[41.41,-11.41,8.25,4.99,"Magazzino"],[49.66,-11.41,6.11,3.15,"Ripostiglio"],[5.6,-19.84,13.51,6.9,"Corridoio"],[19.11,-19.84,14.92,6.64,"Ufficio"],[5.6,-29.2,10.4,9.36,"Sala riunioni"],[16,-29.2,8.61,9.36,"Archivio"],[24.61,-29.2,7.17,9.36,"Laboratorio"],[10.22,-35.33,10.56,6.13,"Disimpegno"],[13.12,-42.05,7.66,6.72,"Stanza del custode"],[9.56,-45.05,3.56,6.98,"Bagno"],[13.12,-46.85,6.86,4.8,"Loggia"],[-2.52,-13.98,5.65,1.04,"Soglia"],[-2.52,-23.85,5.65,9.87,"Terrazza"]]],["1",3.65,[[-5.6,-4.55,11.2,4.55,"Salotto"],[-5.6,-8.96,11.2,4.41,"Scala"],[-5.6,-12.94,11.2,3.98,"Pianerottolo"],[-17.98,-9.98,12.38,9.36,"Sala da pranzo"],[-31.03,-11.2,13.05,9.51,"Cucina"],[-31.03,-16.49,7.94,5.29,"Lavanderia"],[-31.03,-19.48,3.88,2.99,"Ripostiglio"],[-17.98,-16.35,12.38,6.37,"Camera"],[-17.98,-22.21,4.13,5.86,"Bagno privato"],[-7.63,-18.52,3.63,5.58,"Servizi"],[5.6,-12.94,12,12.94,"Soggiorno"],[17.6,-13.2,6.02,12.33,"Corridoio"],[23.62,-6.1,9,5.03,"Ingresso"],[23.62,-13.2,9,7.1,"Scala di casa"],[32.62,-12.52,8.79,8.53,"Camera"],[41.41,-11.41,8.25,4.99,"Guardaroba"],[49.66,-11.41,6.11,3.15,"Bagno"],[5.6,-19.84,13.51,6.9,"Cucina"],[19.11,-19.84,14.92,6.64,"Sala da pranzo"],[5.6,-29.2,10.4,9.36,"Studio"],[16,-29.2,8.61,9.36,"Biblioteca"],[24.61,-29.2,7.17,9.36,"Atelier"],[10.22,-35.33,10.56,6.13,"Disimpegno"],[13.12,-42.05,7.66,6.72,"Camera doppia"],[9.56,-45.05,3.56,6.98,"Bagno privato sud"],[13.12,-46.85,6.86,4.8,"Loggia"]]],["2",7.3,[[-5.6,-4.55,11.2,4.55,"Soggiorno"],[-5.6,-8.96,11.2,4.41,"Scala"],[-5.6,-12.94,11.2,3.98,"Disimpegno"],[-17.98,-9.98,12.38,9.36,"Camera doppia"],[-31.03,-11.2,13.05,9.51,"Camera"],[-31.03,-16.49,7.94,5.29,"Guardaroba"],[-31.03,-19.48,3.88,2.99,"Bagno"],[-17.98,-16.35,12.38,6.37,"Cucina"],[-17.98,-22.21,4.13,5.86,"Lavanderia"],[-7.63,-18.52,3.63,5.58,"Servizi"],[5.6,-12.94,12,12.94,"Sala"],[17.6,-13.2,6.02,12.33,"Corridoio"],[23.62,-6.1,9,5.03,"Pianerottolo"],[23.62,-13.2,9,7.1,"Scala di casa"],[32.62,-12.52,8.79,8.53,"Cucina privata"],[41.41,-11.41,8.25,4.99,"Dispensa"],[49.66,-11.41,6.11,3.15,"Bagno privato"],[5.6,-19.84,13.51,6.9,"Biblioteca"],[19.11,-19.84,14.92,6.64,"Soggiorno sud"],[5.6,-29.2,10.4,9.36,"Camera sud"],[16,-29.2,8.61,9.36,"Studio"],[24.61,-29.2,7.17,9.36,"Ripostiglio"],[10.22,-35.33,10.56,6.13,"Andito"],[13.12,-42.05,7.66,6.72,"Camera degli ospiti"],[9.56,-45.05,3.56,6.98,"Bagno ospiti"],[13.12,-46.85,6.86,4.8,"Belvedere"]]]]
const flights=[[0,1,-3.37,-7.28,6.67],[1,2,-3.37,-7.28,6.67],[0,1,24.95,-9.43,6.32],[1,2,24.95,-9.43,6.32]]
const outline=site.anchors.map(([x,z])=>[c*(x+95.42)+s*(z-90.36),c*(z-90.36)-s*(x+95.42)])
const walls=[[-5.6,-1.24,.21,2.48],[-5.6,-6.8,.21,4.94],[-5.6,-12.18,.21,1.52],[5.6,-1.24,.21,2.48],[5.6,-6.8,.21,4.94],[5.6,-12.18,.21,1.52],[-17.98,-2.82,.19,4.28],[-17.98,-8.74,.19,3.84],[-15.5,-9.98,4.93,.19],[-8.17,-9.98,5.09,.19],[-29.18,-11.2,3.72,.17],[-23.25,-11.2,4.48,.17],[-15.32,-16.35,1.63,.18],[17.6,-2.12,.17,3.52],[17.6,-9.51,.17,6.59],[23.62,-2.33,.18,2.87],[23.62,-9.85,.18,7.31],[32.62,-4.78,.19,1.52],[32.62,-10.14,.19,4.79],[8.26,-12.94,5.32,.2],[16.4,-12.94,6.89,.2],[22.44,-13.2,2.34,.2],[30.68,-13.2,6.88,.2],[19.11,-15.34,.19,4.28],[8.01,-19.84,4.82,.19],[15.65,-19.84,5.3,.2],[22.33,-19.84,3.37,.2],[29.99,-19.84,3.55,.2],[16,-22.24,.17,4.8],[16,-28.1,.17,2.2],[24.61,-21.7,.17,3.72],[24.61,-27.61,.17,3.18],[13.12,-39.3,.17,2.7],[15.05,-35.33,3.86,.18],[20.01,-35.33,1.54,.18]]
const terrace=[[-2.44,-18.9,.16,9.98],[3.06,-18.9,.16,9.98],[.31,-23.78,5.65,.16],[-1.56,-16.6,1.22,1.64],[2.11,-19.32,1.29,1.68],[-1.57,-22.14,1.41,1.41]]
const shell=[]
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if((i!==45||Math.abs(a)>1.44)&&(i!==44||Math.abs(a-26)>1.44)&&(i!==18||Math.abs(a)>1.44))shell.push([a,b,.57,.51])
  }
})

const furniture=[[3.49,-1.26,2.27,.98],[-3.95,-1.52,.77,.82],[-3.77,-10.9,1.17,1.32],[3.89,-10.9,1.17,1.32]]
for(const x of [-15.44,-11.96,-8.52,8.57,12.18,15.42])for(const z of [-2.19,-7.38])furniture.push([x,z,1.41,1.62])
furniture.push([-29.1,-6.84,1.95,6.73],[-21.3,-6.11,1.52,4.3],[-25.82,-15.46,4.26,1.22],[-15.44,-20.84,2.26,1.17],[-8.44,-14.21,3.32,.97],[-5.54,-17.47,1.36,1.16],[30.26,-3.24,1.44,2.04],[37.51,-9.17,2.11,2.42],[45.08,-9.66,2.13,1.65],[53.11,-10.17,1.14,1.44],[9.75,-16.18,3.41,1.18],[30.74,-16.43,2.44,1.56],[8.83,-24.75,2.28,2.7],[19.48,-24.49,1.89,2.26],[28.55,-25.1,2.41,2.22],[18.76,-32.4,1.28,3.45],[18.24,-38.71,1.94,2.36],[10.43,-43.52,1.22,1.94],[17.87,-45.29,1.73,1.14])
function layout({room,entry,block}){
  entry(0,0,2.16)
  entry(26,-.592,2.16)
  entry(0,-13.28,2.16,true)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const f of [...walls,...shell])block(...f)

  for(const f of terrace)block(...f,1)
  for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===48)houses.add(h)
  // Resolve the street elevation per mounted host, never share mutable grade across tiles.
  const slope={delta:0}
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,(T,root)=>draw(T,root,slope))
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=3
    adapt(h.campusArt,frame,slope)
  }
}
function grade(x,slope){
  return slope.delta*Math.max(0,Math.min(1,(x-6)/16))
}
function adapt(art,frame,slope){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a-95.42,Z=b+90.36
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const base=art.interior,blocked=art.blockedAt,plans=art.plans,pt=plans[0]

  for(const [id,y,rs] of levels.slice(1))plans.push({...pt,id,y,floorLabel:id,features:[],doors:[],
    rooms:rs.map(([x,z,w,d,name],k)=>({id:site.id+'-'+id+'-'+k,name,x,z,w,d,kind:'hall'}))})
  for(const [lo,hi,x,z,len] of flights)for(const k of [lo,hi])plans[k].features.push({id:site.id+'-'+x+'-'+z+'-'+lo+'-'+k,
    name:'Scala',kind:'stairs',x:k===lo?x:x+len,z,to:[plans[k===lo?hi:lo].id]})
  let floor,oy
  const feet=()=>(G.player?.pos?.y??floor+oy)-oy-floor
  function deck(x,z,y){
    y-=grade(x,slope)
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
    if(r)return floor+r[1]+grade(local(u,v)[0],slope)
  }
  art.mapAt=(u,v,y)=>{
    const [x,z]=local(u,v),r=deck(x,z,y-.05)
    if(r)return {id:plans[r[0]].id,name:site.name,room:r[2],x,z,plans,outline:true,planAngle:Math.atan2(s,c),obstacles:[]}
  }
  art.blockedAt=(u,v)=>{
    const [x,z]=local(u,v)
    if(feet()>2&&z>-.17&&z<.3&&Math.abs(x)<1.46)return true
    if(feet()-slope.delta>2&&Math.abs(x-26)<1.46&&Math.abs(z+.592)<.3)return true
    if(feet()>2&&Math.abs(x)<1.46&&Math.abs(z+13.28)<.31)return true
    return blocked(u,v)
  }
  art.interior=(h,kit)=>{
    base(h,{...kit,store:null})
    floor=kit.ground(art.door.x,art.door.z)+.05
    const shop=h.doors.find(d=>!d.primary&&Math.abs(local(d.x,d.z)[0]-26)<.1)
    if(shop){
      shop.y=kit.ground(shop.x,shop.z)+.05
      slope.delta=shop.y-floor
    }
    const {offset,store,solid}=kit
    oy=offset?.y??0
    if(!store||!offset)return
    function hit(x,z,w,d,y,t,kind='roof',extra={}){
      store.add(solid(offset.x+X+c*x-s*z,offset.z+Z+s*x+c*z,w/2,d/2,-Math.atan2(s,c),
        oy+floor+y-t,oy+floor+y,kind,{noGrip:true,...extra}))
    }
    for(const f of [...walls,...shell])hit(...f,11.3,14+Math.abs(slope.delta),'smooth')

    hit(26,-.592,2.4,.26,11.3+slope.delta,7.9,'smooth')
    hit(0,-13.28,2.4,.26,11.3,7.9,'smooth')
    for(const f of terrace)hit(...f,1,1,'smooth')
    hit(0,-.1,2.4,.26,11.3,7.9,'smooth')
    for(const [k,[id,y,rs]] of levels.entries()){
      for(const f of furniture)if(rs.some(([l,t,w,d])=>f[0]>=l&&f[0]<=l+w&&f[1]>=t&&f[1]<=t+d))hit(...f,y+1+grade(f[0],slope),1,'smooth')
      slabs(k,(x,z,w,d)=>{
        const ramp=x+w/2> 6&&x-w/2< 22
        hit(x,z,w,d,y+grade(x,slope),.22,'roof',ramp?{stair:true,sampleTop:(u,v)=>oy+floor+y+grade(local(u-offset.x,v-offset.z)[0],slope)}:{})
      })
    }
    for(const [lo,hi,x,z,len] of flights){
      const y=levels[lo][1]+grade(x,slope),h=levels[hi][1]-levels[lo][1]
      for(let j=0;j<32;j++)hit(x+len*(j+.5)/32,z,len/32,2.1,y+h*(j+1)/32,.32,'smooth',
        {stair:true,sampleTop:(u,v)=>oy+floor+y+h*(local(u-offset.x,v-offset.z)[0]-x)/len})
    }
  }
}
function slabs(k,add){
  for(const [x,z,w,d] of levels[k][2]){
    const cut=flights.find(([lo,hi,a,b])=>hi===k&&a>=x&&a<x+w&&b>=z&&b<z+d)
    if(!cut){
      const n=x+w> 6&&x< 22?Math.ceil(w/.32):1
      for(let i=0;i<n;i++)add(x+w*(i+.5)/n,z+d/2,w/n,d)
      continue
    }
    const [,,a,b,len]=cut
    for(const [l,t,r,v] of [[x,z,a,z+d],[a+len,z,x+w,z+d],[a,z,a+len,b-1.05],[a,b+1.05,a+len,z+d]])
      if(r>l&&v>t)add((r+l)/2,(v+t)/2,r-l,v-t)
  }
}
function draw(T,root,slope){


  let seed=957
  const parts=[],p=new T.Object3D()
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const tile=[0x955338,0x9f5e42,0xaf704f,0x965337],cream=0xdcc29c,stone=0xc3ae92,wood=0x613924
  function box(x,y,z,w,h,d,tint,roll=0,yaw=0,pitch=0){
    p.position.set(x,y+grade(x,slope),z);p.rotation.set(pitch,yaw,roll,'YXZ')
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
  const ivory=0xf7ecd8,oxblood=0x66232c
  function chair(x,z,q,color){
    box(x,.455,z,.386,.061,.41,color)
    for(const d of [-.17,.17]){
      box(x+q*.177,.46,z+d,.035,.92,.033,color)
      box(x-q*.177,.225,z+d,.035,.449,.033,color)
    }
    for(let i=0;i<3;i++)box(x+q*.177,.68+i*.097,z,.039,.068,.36,color)
  }
  const lime=[0xd2b187,0xc7a478,0xceac82,0xb99570]
  outline.forEach(([x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length],L=Math.hypot(u-x,v-z),yaw=-Math.atan2(v-z,u-x)
    const at=(a,b)=>[x+(u-x)*a/L+(v-z)*b/L,z+(v-z)*a/L-(u-x)*b/L]
    function span(a,b,y,h,t,col,off=0){
      const [p,q]=at((a+b)/2,off)
      box(p,y,q,b-a+.005,h,t,col,0,yaw)
    }
    for(let j=0;j<L;j+=.5)span(j,Math.min(j+.5,L),-2.99,6,.47,stone)
    for(let j=0;j<L;j+=.5){
      const end=Math.min(j+.5,L),g=grade(at((j+end)/2,0)[0],slope)
      span(j,end,11.03-g/2,.55+Math.abs(g),.41,cream)
      span(j,end,10.96-g,.24,.89,wood)
    }
    for(let j=0;j<L;j+=.37){
      // Keep span's 5 mm symmetric padding inside both ends of the run.
      const start=Math.max(j,.0025),end=Math.min(j+.33,L-.0025),tint=pick(tile)
      if(end>start)span(start,end,11.16-grade(at((start+end)/2,0)[0],slope),.12,1,tint)
    }
    const segments=i===45?[0,4,8,11.9,15.77,19.77,23.51,L]:i===44?[0,4.56,8.56,12.4,L]:i===18?[0,1.72,5.7,L]:Array.from({length:Math.ceil(L/4.45)+1},(_,j)=>j*L/Math.ceil(L/4.45))
    for(let b=1;b<segments.length;b++){
      const left=segments[b-1],right=segments[b],mid=(left+right)/2
      for(let k=0;k<3;k++){
        const y=k*3.65,gate=!k&&((i===45&&b===5)||(i===44&&b===2)||(i===18&&b===2))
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
          if(i!==45)continue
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
        m.rotation.y=yaw;m.name='NorthBerignano-'+i+'-'+b+'-'+k;m.userData.glass=true;m.position.set(p,y+1.89+grade(p,slope),q);root.add(m)
      }
    }
  })
  const cap=new T.Mesh(new T.ShapeGeometry(new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))),new T.MeshStandardMaterial({color:0x975336,side:T.DoubleSide}))
  cap.rotation.x=-Math.PI/2;cap.position.y=11.2;root.add(cap)
  for(const [x,z,w,d] of walls)box(x,5.45,z,w,10.9,d,cream)
  for(const [k,[id,y,rs]] of levels.entries()){
    slabs(k,(x,z,w,d)=>{
      box(x,y-.145,z,w,.28,d,0xbda181)
      const n=Math.ceil(w/.83),m=Math.ceil(d/.62)
      for(let j=0;j<n;j++)for(let l=0;l<m;l++)box(x-w/2+(j+.5)*w/n,y-.027,z-d/2+(l+.5)*d/m,w/n-.01,.054,d/m-.01,pick(k?tile:[0x927457,0x866d52,0xa2815e,0x9b8065]))
      if(!(x> -3&&x<3.3&&z< -13)&&(z> -4.54||z< -8.91))for(let j=0;j<n;j+=2)box(x-w/2+(j+.5)*w/n,y+3.33,z,.17,.22,d,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      if(!k&&j===0){
        // Upright in the entrance, dark case with slim turned legs and brass pedals.
        box(x,.86,z+.26,2.24,1.72,.39,0x402416)
        box(x,1.43,z+.042,2.04,.49,.08,0x60371f)
        box(x,1.76,z+.26,2.29,.09,.49,0x362015)
        box(x,.843,z-.13,2.22,.16,.57,wood)
        for(const a of [-1,1]){
          box(x+a*1.034,.49,z-.28,.091,.9,.091,wood)
          box(x+a*1.035,.085,z-.07,.14,.14,.8,wood)
          box(x+a*.11,.115,z-.055,.079,.044,.29,0xb99342)
        }
        for(let i=0;i<52;i++){
          box(x-.98+i*.038,.94,z-.25,.036,.052,.248,ivory)
          if(![2,6].includes(i%7))box(x-.961+i*.038,.99,z-.2,.021,.052,.133,0x211d1c)
        }
        for(let i=0;i<14;i++)box(x,1.8+i*.025,z+.2,.18+.099*Math.sin(i*.27),.03,.21,0x865836)
        for(let i=0;i<9;i++)box(x+(i-4)*.045,2.26,z+.21,.048,.46,.055,0x4d6239,(i-4)*.17)
        continue
      }
      if(!k&&j>=4&&j<16){
        box(x,.794,z,w,.075,d,ivory)
        for(const dx of [-.56,.56])for(const dz of [-.45,.45])box(x+dx,.38,z+dz,.072,.76,.072,ivory)
        for(const sign of [-1,1]){
          box(x+sign*.36,.838,z,.53,.012,.68,0xb4533a)
          box(x+sign*.36,.864,z,.312,.038,.294,0xfdf1da)
          box(x+sign*.27,.937,z+.232,.096,.19,.09,0x6b8564)
          chair(x+sign*.84,z,sign,j%2?ivory:oxblood)
        }
        continue
      }
      box(x,y+.39,z,w,.75,d,wood)
      if(k===2&&[4,7,13,23,31,33].includes(j)){
        box(x,y+.83,z,w,.21,d,0xb6756c)
        for(let t=0;t<8;t++)box(x+w*(t-3.5)/8,y+.94,z,.037,.013,d,0xd6ab96)
        box(x,y+1,z-d*.32,w*.74,.16,d*.21,cream)
      }else{
        box(x,y+.79,z,w+.11,.1,d+.11,0x95693f)
        for(let t=0;t<5;t++)box(x+w*(t-2)/6,y+1,z,.16,.34,.24,pick([0x3a4a34,0x8c4426,0xb88953]))
      }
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
  for(const [j,[x,z,w,d]] of terrace.entries()){
    if(j<3){
      box(x,-1.14,z,w,4.26,d,stone)
      box(x,1.03,z,w+.05,.097,d+.05,cream)
    }else if(j===5){
      box(x,.44,z,.97,.88,.93,0x99523b)
      box(x,1.44,z,.223,1.68,.23,wood)
      for(let i=0;i<40;i++)box(x+1.29*(rnd()-.5),2.02+1.26*rnd(),z+1.4*(rnd()-.5),.63,.57,.58,pick([0x425938,0x4c723b,0x7b944e]),rnd(),rnd())
    }else{
      box(x,.43,z,.11,.86,.12,wood)
      box(x,.864,z,w,.076,d,ivory)
      for(const u of [-1,1])chair(x+u*.69,z,u,wood)
    }
  }
  // Warm entrance niche, stoneware, framed prints and a curved wall lamp.
  box(-4.52,1.66,-1.04,1.91,3.31,.14,0xcfaa69)
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
    const x=-5.14+i*.59,y=1.36+j*.78
    box(x,y,-1.14,.478,.662,.067,ivory)
    box(x,y,-1.184,.361,.511,.026,pick([0x704022,0x566c79,0xb78950]))
    for(let q=0;q<5;q++)box(x+(q-2)*.06,y-.09,-1.203,.058,.1+rnd()*.26,.018,pick(tile))
  }
  for(let i=0;i<12;i++)box(-2.51+.33*Math.cos(i*.24),2.43+.33*Math.sin(i*.24),-1.18,.09,.041,.049,0x22201d,i*.24+1.57)
  box(-2.18,2.22,-1.18,.196,.31,.213,0xffce79)
  for(const x of [-5.61,5.55])arch(x,1.97,-3.42,.91,.16,Math.PI/2)
  for(let i=0;i<18;i++)box(-3.95,.56+i*.046,-1.52,.36+.23*Math.sin(i*.33),.052,.44,0xb87840)
  for(let j=0;j<5;j++){
    const x=-3.95+(j-2)*.16,y=1.89+.12*Math.cos(j*2)
    box(x,1.56,-1.52,.031,.67,.034,0x515d23,(2-j)*.12)
    for(let i=0;i<9;i++)box(x+Math.cos(i*.698)*.083,y+Math.sin(i*.698)*.083,-1.464,.066,.075,.054,0xffca26)
    box(x,y,-1.41,.111,.11,.052,0x5f3924)
  }
  if(typeof document!=='undefined'){
    const cv=document.createElement('canvas');cv.width=768;cv.height=152
    const ctx=cv.getContext('2d');ctx.fillStyle='#601f2b';ctx.fillRect(0,0,768,152)
    ctx.fillStyle='#fed889';ctx.font='bold 56px serif';ctx.textAlign='center';ctx.fillText('LA BETTOLA DEL GRILLO 2',384,99)
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
    const board=new T.Mesh(new T.PlaneGeometry(3.5,.55),new T.MeshBasicMaterial({map:tex}))
    board.position.set(0,2.91,.61);root.add(board)
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
