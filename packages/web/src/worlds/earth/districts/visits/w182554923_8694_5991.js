// Via di Quercecchio. Both operators share this footprint. Door spacing and domestic floors inferred.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const s=-.0443,c=-Math.sqrt(1-s*s)
const site={id:'w182554923',name:'I Quattro Gatti e Da I’ Mariani',height:11.39,origin:[43.4678131,11.04293975,c,s],shift:[-23.14,92.63],anchors:[[-14.81,108.41],[-26.95,105.38],[-28.25,110.15],[-32.15,109.71],[-32.15,108.41],[-36.91,108.41],[-37.35,109.71],[-41.68,109.71],[-41.25,106.68],[-53.82,104.51],[-54.68,108.41],[-59.45,108.41],[-58.15,91.08],[-19.14,92.81],[-1.81,96.28],[-6.58,110.15]],
 source:'https://iquattrogatti.com/en/gallery/'}
const levels=[["PT",0,[[-5.6,-4.55,11.2,4.55,"I Quattro Gatti"],[-5.6,-8.96,11.2,4.41,"Scala"],[-5.6,-12.89,11.2,3.93,"Sala del granaio"],[-9,-14.46,3.4,13.68,"Sala degli archi"],[-19.9,-6,10.9,3.45,"Cantina"],[-16,-14.5,7,8.5,"Terrazza"],[5.6,-6,5.9,6,"Enoteca"],[5.6,-12.4,5.9,6.4,"Cucina"],[5.6,-16.1,5.9,3.7,"Spogliatoio"],[11.5,-6,6,6,"Da I’ Mariani"],[11.5,-11,6,5,"Banco dei salumi"],[11.5,-16.1,6,5.1,"Dispensa"],[17.5,-5,8,5,"Ingresso privato"],[17.5,-9.2,8,4.2,"Scala di casa"],[17.5,-13.35,8,4.15,"Ufficio"],[25.5,-7,9.45,7,"Laboratorio"],[25.5,-13.14,4.65,6.14,"Lavaggio"],[30.15,-13.14,4.8,6.14,"Magazzino"],[30.88,-16.94,4.07,3.8,"Servizi"]]],["1",3.65,[[-5.6,-4.55,11.2,4.55,"Salotto"],[-5.6,-8.96,11.2,4.41,"Scala"],[-5.6,-12.89,11.2,3.93,"Studio"],[-9,-14.46,3.4,13.68,"Galleria"],[-19.9,-6,10.9,3.45,"Camera"],[5.6,-6,5.9,6,"Sala da pranzo"],[5.6,-12.4,5.9,6.4,"Cucina"],[5.6,-16.1,5.9,3.7,"Bagno"],[11.5,-6,6,6,"Ingresso"],[11.5,-11,6,5,"Guardaroba"],[11.5,-16.1,6,5.1,"Lavanderia"],[17.5,-5,8,5,"Soggiorno"],[17.5,-9.2,8,4.2,"Scala di casa"],[17.5,-13.35,8,4.15,"Studio ovest"],[25.5,-7,9.45,7,"Camera doppia"],[25.5,-13.14,4.65,6.14,"Guardaroba ovest"],[30.15,-13.14,4.8,6.14,"Camera singola"],[30.88,-16.94,4.07,3.8,"Bagno privato"]]],["2",7.3,[[-5.6,-4.55,11.2,4.55,"Soggiorno"],[-5.6,-8.96,11.2,4.41,"Scala"],[-5.6,-12.89,11.2,3.93,"Camera doppia"],[-9,-14.46,3.4,13.68,"Corridoio"],[-19.9,-6,10.9,3.45,"Studio"],[5.6,-6,5.9,6,"Camera"],[5.6,-12.4,5.9,6.4,"Lavanderia"],[5.6,-16.1,5.9,3.7,"Bagno"],[11.5,-6,6,6,"Salotto"],[11.5,-11,6,5,"Studio privato"],[11.5,-16.1,6,5.1,"Archivio"],[17.5,-5,8,5,"Soggiorno ovest"],[17.5,-9.2,8,4.2,"Scala di casa"],[17.5,-13.35,8,4.15,"Cucina"],[25.5,-7,9.45,7,"Camera ovest"],[25.5,-13.14,4.65,6.14,"Ripostiglio"],[30.15,-13.14,4.8,6.14,"Biblioteca"],[30.88,-16.94,4.07,3.8,"Bagno privato"]]]]
const flights=[[0,1,-3.37,-7.28,6.67],[1,2,-3.37,-7.28,6.67],[0,1,18.83,-7.22,5.34],[1,2,18.83,-7.22,5.34]]
const outline=site.anchors.map(([x,z])=>[c*(x+23.14)+s*(z-92.63),c*(z-92.63)-s*(x+23.14)])
const walls=[]
function partition(x,a,b,gap,vertical=true,r=1.02){
  for(const [l,h] of [[a,gap-r],[gap+r,b]])if(h>l)walls.push(vertical?[x,(l+h)/2,.18,h-l]:[(l+h)/2,x,h-l,.18])
}
partition(-9,-14.6,-6,-10,true,1.7)
partition(-6,-19.9,-9,-12,false)
partition(-5.6,-13,-.3,-10.5)
partition(5.6,-16,0,-3.4)
partition(11.5,-16,0,-3.5)
partition(17.5,-15,0,-3.3)
partition(25.5,-13.5,0,-3.1)
partition(30.15,-13.2,-7,-9.6)
for(const [z,l,h,x] of [[-6,5.6,11.5,9],[-12.4,5.6,11.5,8],[-11,11.5,17.5,15],[-9.2,17.5,25.5,24.38],[-7,25.5,35,28],[-13.14,30.8,35,33]])partition(z,l,h,x,false)
const doors=[0,14.5,21.5]
const guards=[[-9,-10,.2,3.7],[-12,-6,2.36,.2],[-16,-10.25,.26,8.5],[-12.5,-14.5,7,.26]]
const shell=[]
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(i!==12||doors.every(d=>Math.abs(a-d)>1.44))shell.push([a,b,.57,.51])
  }
})
const furniture=[[-3.45,-1.51,3.05,.95],[14.1,-7.64,3.25,.94],[-14.82,-13.1,1.28,1.27],
 [-3.65,-10.95,2,1.39],[3.92,-10.89,2,1.39],[-13.94,-8.79,2,1.4],[-11.72,-12.81,2,1.4],[7.04,-1.7,2,1.4],
 [-17.4,-4.12,2.3,1],[7.11,-8.47,1.24,3.38],[10.18,-14.5,1.3,1.12],[16.45,-13.65,1.19,2.41],
 [22,-11.62,2.74,1.24],[30.7,-3.35,2.3,2.41],[26.86,-11.65,1.41,1.31],[33.23,-9.9,1.85,2.22],[32.06,-15.92,1.31,1.21]]
walls.push(...guards.slice(2))
function layout({room,entry,block}){
  for(const x of doors)entry(x,0,2.16)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const f of [...walls,...shell])block(...f)


  for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===16)houses.add(h)
  // Resolve the street elevation per mounted host, never share mutable grade across tiles.
  const slope={delta:0,west:0}
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,(T,root)=>draw(T,root,slope))
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=3
    adapt(h.campusArt,frame,slope)
  }
}
function grade(x,slope){
  return slope.delta*Math.max(0,Math.min(1,(x-6)/7))+(slope.west-slope.delta)*Math.max(0,Math.min(1,(x-15.8)/2.9))
}
function adapt(art,frame,slope){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a-23.14,Z=b+92.63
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
    if(feet()>2&&guards.some(([a,b,w,d])=>Math.abs(x-a)<=w/2&&Math.abs(z-b)<=d/2))return true
    if(feet()-grade(x,slope)>2&&Math.abs(z)<.3&&doors.some(d=>Math.abs(x-d)<1.46))return true
    return blocked(u,v)
  }
  art.interior=(h,kit)=>{
    base(h,{...kit,store:null})
    floor=kit.ground(art.door.x,art.door.z)+.05
    const shop=h.doors.find(d=>!d.primary&&Math.abs(local(d.x,d.z)[0]-14.5)<.1)
    if(shop){
      shop.y=kit.ground(shop.x,shop.z)+.05
      slope.delta=shop.y-floor
      for(const door of h.doors)if(!door.primary&&Math.abs(local(door.x,door.z)[0]-21.5)<.1){door.y=kit.ground(door.x,door.z)+.05;slope.west=door.y-floor}
    }
    const {offset,store,solid}=kit
    oy=offset?.y??0
    if(!store||!offset)return
    function hit(x,z,w,d,y,t,kind='roof',extra={}){
      store.add(solid(offset.x+X+c*x-s*z,offset.z+Z+s*x+c*z,w/2,d/2,-Math.atan2(s,c),
        oy+floor+y-t,oy+floor+y,kind,{noGrip:true,...extra}))
    }
    for(const f of [...walls,...shell])hit(...f,11.3,14+Math.abs(slope.delta),'smooth')

    for(const g of guards)hit(...g,11.3,7.9,"smooth")
    for(const x of doors)hit(x,0,2.4,.26,11.3+grade(x,slope),7.9,'smooth')
    for(const [k,[id,y,rs]] of levels.entries()){
      for(const f of furniture)if(rs.some(([l,t,w,d])=>f[0]>=l&&f[0]<=l+w&&f[1]>=t&&f[1]<=t+d))hit(...f,y+1+grade(f[0],slope),1,'smooth')
      slabs(k,(x,z,w,d)=>{
        const ramp=x+w/2> 6&&x-w/2< 18.7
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
      const n=x+w> 6&&x< 18.7?Math.ceil(w/.32):1
      for(let i=0;i<n;i++)add(x+w*(i+.5)/n,z+d/2,w/n,d)
      continue
    }
    const [,,a,b,len]=cut
    for(const [l,t,r,v] of [[x,z,a,z+d],[a+len,z,x+w,z+d],[a,z,a+len,b-1.05],[a,b+1.05,a+len,z+d]])
      if(r>l&&v>t)add((r+l)/2,(v+t)/2,r-l,v-t)
  }
}
function draw(T,root,slope){


  let seed=923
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
    // Keep the 5 mm seam allowance inside the ends and consume every seeded tint.
    for(let j=0;j<L;j+=.37){
      const start=Math.max(j,.0025),end=Math.min(j+.33,L-.0025),tint=pick(tile)
      if(end<=start)continue
      // The timber follows the grade in half-metre sections.
      const mid=(start+end)/2,beam=Math.floor(mid*2)/2
      const top=11.22-grade(at(mid,0)[0],slope)
      const bearing=11.07-grade(at((beam+Math.min(beam+.5,L))/2,0)[0],slope)
      const bottom=Math.min(top-.12,bearing)
      span(start,end,(top+bottom)/2,top-bottom,1,tint)
    }
    const segments=i===12?[0,4.5,8.95,11.54,15.54,18.54,22.54,26.4,30,33.04,37.04,L]:Array.from({length:Math.ceil(L/4.45)+1},(_,j)=>j*L/Math.ceil(L/4.45))
    for(let b=1;b<segments.length;b++){
      const left=segments[b-1],right=segments[b],mid=(left+right)/2
      for(let k=0;k<3;k++){
        const y=k*3.65,gate=!k&&i===12&&[4,6,10].includes(b)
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
          if(b!==10)continue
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
        m.rotation.y=yaw;m.name='Quercecchio-'+i+'-'+b+'-'+k;m.userData.glass=true;m.position.set(p,y+1.89+grade(p,slope),q);root.add(m)
      }
    }
  })
  const roof=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
  roof.holes.push(new T.Path([[-16,6],[-9,6],[-9,14.5],[-16,14.5]].map(([x,z])=>new T.Vector2(x,z))))
  const cap=new T.Mesh(new T.ShapeGeometry(roof),new T.MeshStandardMaterial({color:0x975336,side:T.DoubleSide}))
  cap.rotation.x=-Math.PI/2;cap.position.y=11.2;root.add(cap)
  for(const [x,z,w,d] of walls)box(x,5.45,z,w,10.9,d,cream)
  for(const [k,[id,y,rs]] of levels.entries()){
    slabs(k,(x,z,w,d)=>{
      box(x,y-.145,z,w,.28,d,0xbda181)
      const n=Math.ceil(w/.61),m=Math.ceil(d/.62)
      for(let j=0;j<n;j++)for(let l=0;l<m;l++)box(x-w/2+(j+.5)*w/n,y-.027,z-d/2+(l+.5)*d/m,w/n-.01,.054,d/m-.01,pick(k?tile:[0x927457,0x866d52,0xa2815e,0x9b8065]))
      if(!(x< -9&&z< -6)&&(z> -4.54||z< -8.91))for(let j=0;j<n;j+=2)box(x-w/2+(j+.5)*w/n,y+3.33,z,.17,.22,d,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      if(k&&x< -9&&z< -6)continue
      if(!k&&j<2){
        box(x,.52,z,w,1.04,d,wood)
        box(x,1.07,z,w+.14,.09,d+.08,0x93603f)
        for(let q=-2;q<=2;q++){
          box(x+.59*q,.51,z+.485,.53,.82,.05,0xb58c62)
          box(x+.59*q,.51,z+.512,.43,.71,.03,0x95683f)
          for(let i=0;i<6;i++)box(x+.59*q,1.14+.027*i,z,.44,.023,.32,j?0xad7344:ivory)
        }
        if(j===1){
          for(let t=0;t<7;t++){
            const a=x-1.36+t*.45
            box(a,2.48,z-.18,.019,1.33,.02,wood)
            box(a,2.05,z-.18,.19,.65,.19,t%2?0x87352d:0xa86b3a,.1)
            for(let l=0;l<4;l++)box(a,1.83+l*.135,z-.18,.2,.02,.2,cream)
          }
        }else{
          for(let r=0;r<4;r++){
            box(x,1.31+r*.44,-.34,3.36,.065,.31,wood)
            for(let l=0;l<12;l++){
              const a=x-1.46+l*.265,h=1.35+r*.44
              if(r===1){
                const col=l<4?0x28211f:pick([0xb85830,0x278b94,ivory,oxblood])
                box(a,h+.095,-.37,.13,.19,.125,col)
                box(a,h+.22,-.37,.15,.118,.14,col)
                for(const sign of [-1,1]){
                  box(a+.05*sign,h+.291,-.37,.04,.065,.07,col,.23*sign)
                  box(a+.034*sign,h+.22,-.444,.019,.019,.015,0xe6bb48)
                }
              }else{
                box(a,h+.082,-.34,.019,.16,.02,ivory)
                box(a,h+.193,-.34,.099,.11,.092,0xcdbfa7)
              }
            }
          }
        }
        continue
      }
      if(!k&&j===2){
        box(x,.43,z,w,.86,d,stone)
        box(x,1.85,z,.24,2.35,.23,wood)
        for(let l=0;l<9;l++){
          const t=l*.698
          box(x+.47*Math.cos(t),3.09,z+.47*Math.sin(t),.12,1.45,.13,wood,.66,t)
          for(let q=0;q<5;q++)box(x+Math.cos(t)+rnd()*.5,3.7+rnd(),z+Math.sin(t),.7,.55,.65,pick([0x616b37,0x799349,0x405532]),rnd(),t)
        }
        continue
      }
      if(!k&&j<=7){
        const patio=j===5||j===6
        box(x,.404,z,.17,.81,.17,wood)
        box(x,.79,z,1.24,.11,1.14,patio?0xc69741:ivory)
        for(const q of [-1,1]){
          chair(x+.86*q,z,q,patio?0x302624:oxblood)
          box(x+.32*q,.86,z,.34,.026,.31,ivory)
          box(x+.32*q,.87,z+.27,.31,.034,.13,patio?0xac3421:cream)
          box(x+.19*q,.95,z-.27,.085,.21,.085,0xc3cfcb)
        }
        continue
      }
      box(x,y+.39,z,w,.75,d,wood)
      if(k===2&&[3,7,13,15].includes(j)){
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
  // Open courtyard, adjoining red doors and brick arch. High parapets guard both upper galleries.
  for(const [x,z,w,d] of guards){
    box(x,7.2,z,w,7.3,d,cream)
  }
  arch(-9,1.48,-10,1.61,.19,Math.PI/2)
  for(const q of [-1,1]){
    box(-9,.77,-10+1.61*q,.37,1.54,.23,0xa36842)
    box(-9,1.27,-7.31+q*.37,.29,2.54,.72,0x952e1c)
    box(-8.81,1.19,-7.31+q*.21,.08,.11,.12,0xbda258)
  }
  arch(-9,2.12,-7.31,.78,.13,Math.PI/2)
  for(let i=0;i<3;i++){
    const x=1.7+1.15*i
    box(x,1.87,-.28,.92,.73,.08,wood)
    box(x,1.87,-.33,.83,.65,.03,ivory)
    for(let j=0;j<22;j++)box(x+rnd()*.51-.25,1.7+rnd()*.32,-.36,.12,.1,.02,pick([0xb86632,0x809657,0x9caaba]),rnd())
  }
  for(const x of doors)for(let j=-4;j<=4;j++)for(let i=0;i<4;i++)box(x+j*.36,-.06,i*.27,.355,.11,.265,pick([0x988578,0x9c8c78,0xa38f76]))
  if(typeof document!=='undefined')for(const [x,label] of [[0,'I QUATTRO GATTI'],[14.5,'DA I’ MARIANI']]){
    const cv=document.createElement('canvas');cv.width=768;cv.height=152
    const ctx=cv.getContext('2d');ctx.fillStyle='#601f2b';ctx.fillRect(0,0,768,152)
    ctx.fillStyle='#fed889';ctx.font='bold 56px serif';ctx.textAlign='center';ctx.fillText(label,384,99)
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
    const board=new T.Mesh(new T.PlaneGeometry(3.5,.55),new T.MeshBasicMaterial({map:tex}))
    board.position.set(x,2.91+grade(x,slope),.61);root.add(board)
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
