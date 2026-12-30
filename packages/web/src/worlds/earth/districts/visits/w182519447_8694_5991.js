// Via San Giovanni, joint shop range and attached tower. See survey for inference.
import {handmade as shellSpec} from '../handmade.js'
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const c=.157,s=-Math.sqrt(1-c*c)
const site={id:'w182519447',name:'Bar Firenze e Leoncini',height:11.39,origin:[43.4678131,11.04293975,c,s],shift:[-21.02,177.3],anchors:[[-47.31,178.19],[-48.62,167.79],[-19.58,168.22],[-22.61,187.29],[-23.04,205.06],[-28.25,205.93],[-28.25,209.83],[-38.65,211.56],[-39.51,199.86],[-43.85,200.29],[-44.71,195.96],[-40.81,195.52],[-41.25,194.22],[-34.31,193.79],[-36.48,182.52],[-37.35,182.52],[-37.35,177.76],[-41.25,177.32],[-40.38,181.66],[-46.45,182.52]],
 source:'https://www.leoncini-italy.com/it/dove-siamo/'}
const levels=[["PT",0,[[-5.6,-4.55,12.6,4.55,"Bar Firenze"],[-5.6,-9.35,12.6,4.8,"Scala"],[-7.15,-13.5,7.15,4.15,"Cucina"],[0,-14,6.6,4.65,"Dispensa"],[-0.43,-19.5,6.1,5.5,"Sala"],[-4.74,-24.9,9.6,5.4,"Servizi"],[-8.44,-23.81,3.7,3.6,"Spogliatoio"],[-11.9,-10.4,6.3,10.4,"Bottega"],[-17.7,-10.4,5.8,10.4,"Galleria"],[-23.6,-5.8,5.9,7.105,"Leoncini"],[-27.65,-5.8,4.05,6.82,"Piatti dipinti"],[-28.9,-12.94,11.2,7.14,"Laboratorio"],[-33.1,-11.8,4.2,9.36,"Andito"],[-32.46,-2.44,3.55,4.08,"Torre"],[-28.91,-2.44,1.26,4.08,"Soglia"],[-25.09,-18.43,3.14,5.49,"Magazzino"]]],["1",3.65,[[-5.6,-4.55,12.6,4.55,"Salotto"],[-5.6,-9.35,12.6,4.8,"Scala"],[-7.15,-13.5,7.15,4.15,"Bagno"],[0,-14,6.6,4.65,"Camera"],[-0.43,-19.5,6.1,5.5,"Guardaroba"],[-4.74,-24.9,9.6,5.4,"Studio"],[-8.44,-23.81,3.7,3.6,"Lavanderia"],[-11.9,-10.4,6.3,10.4,"Cucina"],[-17.7,-10.4,5.8,10.4,"Galleria"],[-23.6,-5.8,5.9,6.82,"Decorazione"],[-27.65,-5.8,4.05,6.82,"Colori"],[-28.9,-12.94,11.2,7.14,"Archivio"],[-33.1,-11.8,4.2,9.36,"Corridoio"],[-32.46,-2.44,3.55,4.08,"Biblioteca della torre"],[-28.91,-2.44,1.26,4.08,"Passaggio"],[-25.09,-18.43,3.14,5.49,"Deposito"]]],["2",7.3,[[-5.6,-4.55,12.6,4.55,"Soggiorno"],[-5.6,-9.35,12.6,4.8,"Scala"],[-7.15,-13.5,7.15,4.15,"Cucina"],[0,-14,6.6,4.65,"Camera"],[-0.43,-19.5,6.1,5.5,"Camera doppia"],[-4.74,-24.9,9.6,5.4,"Bagno"],[-8.44,-23.81,3.7,3.6,"Guardaroba"],[-11.9,-10.4,6.3,10.4,"Studio"],[-17.7,-10.4,5.8,10.4,"Loggia"],[-23.6,-5.8,5.9,6.82,"Salone"],[-27.65,-5.8,4.05,6.82,"Biblioteca"],[-28.9,-12.94,11.2,7.14,"Sala da pranzo"],[-33.1,-11.8,4.2,9.36,"Andito"],[-32.46,-2.44,3.55,4.08,"Belvedere"],[-28.91,-2.44,1.26,4.08,"Passaggio"],[-25.09,-18.43,3.14,5.49,"Ripostiglio"]]]]
const flights=[[0,1,-3.37,-7.28,6.67],[1,2,-3.37,-7.28,6.67]]
const outline=[...site.anchors.slice(0,5),[-23.48,209.83],...site.anchors.slice(6)].map(([x,z])=>[c*(x+21.02)+s*(z-177.3),c*(z-177.3)-s*(x+21.02)])
const walls=[[-5.6,-1.43,.18,2.86],[-5.6,-6.97,.18,4.77],[.1,-9.35,8.23,.18],[5.98,-9.35,2,.18],[0,-11.22,.19,3.45],[-.37,-16.1,.19,4.2],[.56,-19.5,1.94,.18],[4.78,-19.5,1.55,.18],[-4.74,-23.32,.19,1.62],[-4.74,-20.57,.19,.79],[-11.9,-2.9,.18,5.8],[-11.9,-9.11,.18,2.58],[-17.7,-2.33,.19,6.4],[-17.7,-9.68,.19,2.8],[-21,-5.8,6.6,.17],[-28,-5.8,3.66,.17],[-29,-9,.2,5.5],[-29,-2.22,.21,3.2],[-29,1.5,.21,1.24],[-24.56,-12.94,1.22,.17]]
const shell=[]
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if((i!==2||Math.abs(a)>1.38)&&(i!==3||Math.abs(a+19.75)>1.4))shell.push([a,b,.57,.51])
  }
})

const furniture=[[-3.55,-1.87,1.13,3.48],[3.16,-2.13,1.86,1.45],[-14.51,-3.6,1.97,2.11],[-22.61,-2.13,1.98,1.98],[-26.14,-2.86,1.98,1.98],[-20.69,-9.88,3.44,.93],[3.44,-17.28,1.83,2.2],[-1.9,-22,1.52,1.7]]
function layout({room,entry,block}){
  entry(0,0,2.16)
  entry(-19.75,1.29,2.16)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const f of [...walls,...shell])block(...f)
  for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set(),towers=new Set()
  const [a,b]=frame.position(...site.origin.slice(0,2))
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(r?.length===20)houses.add(h)
    if(r?.length===4&&[[-28.25,209.83],[-28.25,205.93],[-23.04,205.06],[-23.48,209.83]].every(([u,v])=>r.some(([x,z])=>Math.hypot(x-a-u,z-b-v)<.85)))towers.add(h)
  }
  if(towers.size!==1)return
  const [tower]=towers
  if(tower.campusArt||tower.authored||tower.protected||tower.model||tower.lift||tower.profile||tower.part||tower.edited||tower.outlets?.length)return
  // Resolve the street elevation per mounted host, never share mutable grade across tiles.
  const slope={delta:0}
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,(T,root)=>draw(T,root,slope))
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=3
    adapt(h.campusArt,frame,slope)
    const art=h.campusArt
    Object.assign(tower,shellSpec,{height:11.39,name:'Torre di Via San Giovanni',levels:3,
      campusArt:{id:'w183975383',wall(){},drawElevation:()=>true,splitContact:()=>true,
        roof:art.roof,walkAt:art.walkAt,blockedAt:art.blockedAt,mapAt:art.mapAt,plans:art.plans}})
  }
}

function grade(x,slope){
  return slope.delta*Math.max(0,Math.min(1,(-6-x)/11))
}
function adapt(art,frame,slope){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a-21.02,Z=b+177.3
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
    if(feet()-slope.delta>2&&Math.abs(z-1.29)<.28&&Math.abs(x+19.75)<1.44)return true
    return blocked(u,v)
  }
  art.interior=(h,kit)=>{
    base(h,{...kit,store:null})
    floor=kit.ground(art.door.x,art.door.z)+.05
    const shop=h.doors.find(d=>!d.primary&&Math.abs(local(d.x,d.z)[0]+19.75)<.1)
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
    hit(-19.75,1.29,2.4,.26,11.3+slope.delta,7.9,'smooth')
    hit(0,-.1,2.4,.26,11.3,7.9,'smooth')
    for(const [k,[id,y,rs]] of levels.entries()){
      for(const f of furniture)if(rs.some(([l,t,w,d])=>f[0]>=l&&f[0]<=l+w&&f[1]>=t&&f[1]<=t+d))hit(...f,y+1+grade(f[0],slope),1,'smooth')
      slabs(k,(x,z,w,d)=>{
        const ramp=x+w/2> -17&&x-w/2< -6
        hit(x,z,w,d,y+grade(x,slope),.22,'roof',ramp?{stair:true,sampleTop:(u,v)=>oy+floor+y+grade(local(u-offset.x,v-offset.z)[0],slope)}:{})
      })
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
    if(!cut){
      const n=x+w> -17&&x< -6?Math.ceil(w/.32):1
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
    const segments=i===2?[0,3.5,7.19,11.19,15.27,L]:i===3?[0,3.87,7.74,11.71,14.89,L]:Array.from({length:Math.ceil(L/4.45)+1},(_,j)=>j*L/Math.ceil(L/4.45))
    for(let b=1;b<segments.length;b++){
      const left=segments[b-1],right=segments[b],mid=(left+right)/2
      for(let k=0;k<3;k++){
        const y=k*3.65,gate=(i===2||i===3)&&b===3&&!k
        if(i===4||right-left<2.27||i===6||i===7){span(left,right,y+1.825,3.65,.38,cream);continue}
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
            box((i===2?0:-19.75)+1.32*Math.cos(a),2.64+.55*Math.sin(a),i===2?.34:1.63,.175,.142,.22,pick(lime),a)
          }
          continue
        }
        span(a,t,y+.53,1.06,.38,cream)
        span(a-.16,t+.16,y+1.02,.134,.63,stone)
        span(mid-.038,mid+.038,y+1.9,1.71,.23,wood)
        span(a,t,y+1.94,.055,.21,wood)
        const [p,q]=at(mid,0),m=new T.Mesh(new T.BoxGeometry(w,1.72,.028),glass)
        m.rotation.y=yaw;m.name='Leoncini-'+i+'-'+b+'-'+k;m.userData.glass=true;m.position.set(p,y+1.89+grade(p,slope),q);root.add(m)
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
      for(let j=0;j<n;j++)for(let l=0;l<m;l++)box(x-w/2+(j+.5)*w/n,y-.027,z-d/2+(l+.5)*d/m,w/n-.01,.054,d/m-.01,pick(tile))
      if(z> -4.54||z< -8.91)for(let j=0;j<n;j+=2)box(x-w/2+(j+.5)*w/n,y+3.33,z,.17,.22,d,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      if(!k&&j===0){
        box(x,.54,z,w,1.08,d,wood)
        box(x,1.12,z,w+.13,.08,d+.14,cream)
        box(x,1.47,z-.7,.89,.64,1.2,0x995546)
        for(let i=0;i<5;i++){
          box(x+.27,1.24,z+.22+i*.228,.148,.145,.159,0xf8f5dc)
          box(x+.27,1.319,z+.22+i*.228,.13,.013,.14,0x563524)
        }
      }else if(!k&&j<5){
        for(const u of [-.43,.43])for(const v of [-.43,.43])box(x+u,.38,z+v,.07,.76,.07,0x373129)
        const radius=j===1?.68:.91
        const disk=new T.Mesh(new T.CylinderGeometry(radius,radius,.091,32),new T.MeshStandardMaterial({color:0xf5e6be}))
        disk.position.set(x,.805+grade(x,slope),z);root.add(disk)
        for(let i=0;i<36;i++){
          const a=i*Math.PI/18
          box(x+Math.cos(a)*radius*.915,.856,z+Math.sin(a)*radius*.915,.087,.015,.157,0x244984,0,-a)
          box(x+Math.cos(a)*radius*.74,.859,z+Math.sin(a)*radius*.74,.117,.02,.078,i%3?0x4c7329:0xf6bb27,0,-a+.54)
        }
        for(let q=0;q<6;q++)box(x,.87+q*.046,z,.31+.064*q,.047,.3+.064*q,q===4?0x235785:cream)
      }else{
        box(x,y+.41,z,w,.81,d,wood)
        box(x,y+.854,z,w+.05,.086,d+.05,k===2?0xb87f64:cream)
        for(let q=0;q<5;q++)box(x+(q-2)*.147,y+1,z,.123,.24,.162,pick([0xb07b3a,0x61372d,0x254438]))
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
  // Hand-painted plates. Indigo rims, alternating leaves and lemons.
  for(let j=0;j<3;j++)for(let i=0;i<8;i++){
    const z=-.31-i*.631,y=1.15+j*.69
    box(-17.88,y-.292,z,.42,.082,.64,wood)
    const plate=new T.Mesh(new T.CylinderGeometry(.266,.222,.083,24),new T.MeshStandardMaterial({color:0xf8f3dc}))
    plate.rotation.z=1.42;plate.position.set(-17.96,y+slope.delta,z);root.add(plate)
    for(let a=0;a<16;a++){
      const q=a*Math.PI/8
      box(-18.05,y+.194*Math.sin(q),z+.194*Math.cos(q),.043,.068,.064,a%2?0xe9b311:0x26533d,q)
    }
    box(-18.06,y,z,.04,.143,.143,0x2c5b8a)
  }
  for(let i=0;i<15;i++)for(let j=0;j<10;j++){
    const q=(i+.5)/15
    box(-27.74-4.73*q,.32+j*1.11,2.42+.325*q,.306,1.08,.096,pick([stone,0x9e8060,0xa18a6c]))
  }
  for(let i=0;i<3;i++){
    const x=-30.41
    box(x,1.84+3.65*i,2.78,.93,1.52,.23,0x53412a)
    for(let n=0;n<8;n++)box(x,1.19+3.65*i+.19*n,2.934,.87,.148,.064,0x3a5442)
    box(x,1.04+3.65*i,2.87,1.27,.14,.38,stone)
  }
  for(let j=0;j<10;j++)for(let i=0;i<4;i++)box(-21.44+j*.34,-.055,1.22+i*.34,.335,.109,.326,pick([0x95846a,0xab9478]))
  if(typeof document!=='undefined'){
    const cv=document.createElement('canvas');cv.width=768;cv.height=152
    const ctx=cv.getContext('2d');ctx.fillStyle='#1f4369';ctx.fillRect(0,0,768,152)
    ctx.fillStyle='#ffebac';ctx.font='bold 66px serif';ctx.textAlign='center';ctx.fillText('LEONCINI',384,99)
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
    const board=new T.Mesh(new T.PlaneGeometry(2.63,.51),new T.MeshBasicMaterial({map:tex}))
    board.position.set(-19.75,3.04+slope.delta,2.02);board.rotation.y=.134;root.add(board)
  }
  if(typeof document!=='undefined'){
    const cv=document.createElement('canvas');cv.width=768;cv.height=152
    const ctx=cv.getContext('2d');ctx.fillStyle='#31261c';ctx.fillRect(0,0,768,152)
    ctx.fillStyle='#fed889';ctx.font='bold 56px serif';ctx.textAlign='center';ctx.fillText('BAR FIRENZE',384,99)
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
    const board=new T.Mesh(new T.PlaneGeometry(2.63,.51),new T.MeshBasicMaterial({map:tex}))
    board.position.set(0,2.94,.483);root.add(board)
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
