// Via del Castello 11 and 13. OSM contributors w165386233.
// Exhibition spaces after gallery photographs. Installations original,
// upper rooms, circulation and dimensions inferred from the combined block.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const s=.01323,c=Math.sqrt(1-s*s)
const site={id:'w165386233',name:'Galleria Continua',height:11.45,origin:[43.4678131,11.04293975,c,s],shift:[100,31.93],anchors:[[82.7,31.7],[81.84,22.6],[105.67,14.8],[104.37,10.9],[116.51,6.13],[122.14,15.23],[126.91,14.36],[132.98,10.9],[138.18,20.87],[142.51,18.26],[143.81,18.7],[144.25,20.43],[145.98,19.56],[139.05,6.13],[136.88,0.93],[147.28,-3.84],[148.58,-0.8],[143.38,1.8],[145.98,7.86],[158.55,1.8],[158.12,-1.24],[168.95,-5.14],[165.92,-11.21],[160.72,-9.04],[158.98,-13.37],[164.62,-16.41],[173.72,-19.44],[182.82,15.23],[165.92,20],[165.48,18.7],[149.45,25.63],[133.85,30.4],[133.85,29.97],[115.21,32.13]],
 source:'https://www.galleriacontinua.com/contacts'}
const levels=[["PT",0,[[-16.8,-9.3,10.6,9,"Museo di Criminologia Medievale"],[-6.2,-6.45,12.4,6.45,"Sala degli archi"],[-6.2,-13.1,12.4,6.65,"Scala ovest"],[6.2,-6.45,9,6.45,"Osteria del Carcere"],[6.2,-13.1,9,6.65,"Cucina"],[6.2,-20.8,6.3,7.7,"Dispensa"],[12.5,-22.8,4.6,9.7,"Spogliatoio"],[15.2,-8.4,11.3,7.1,"Galleria Continua"],[15.2,-13.1,11.3,4.7,"Biglietteria"],[17.1,-16.62,9.4,3.52,"Servizi"],[26.5,-10.9,9.4,8.1,"Sala delle mensole"],[26.5,-17.7,6.8,6.8,"Sala fotografica"],[35.9,-10.9,10.8,4.8,"Passaggio"],[46.7,-11.9,7.54,3.06,"Foyer"],[46.7,-25,9.7,13.1,"Sala del cinema"],[56.4,-25,15,13.1,"Platea"],[71.4,-25,7.7,8.3,"Palco"],[46.7,-28,9.7,3,"Retropalco"],[56.4,-30.8,16.2,5.8,"Scala est"],[60,-36,10,5.2,"Camerino"],[67.8,-44.5,6.85,8.5,"Deposito"],[63,-47.1,10.2,2.6,"Bagno"],[40.6,-32.9,3,3.9,"Officina"],[42.6,-29,2,9,"Corridoio di servizio"]]],["1",3.65,[[-16.8,-9.3,10.6,9,"Sala storica"],[-6.2,-6.45,12.4,6.45,"Biblioteca"],[-6.2,-13.1,12.4,6.65,"Pianerottolo"],[6.2,-6.45,9,6.45,"Sala privata"],[6.2,-13.1,9,6.65,"Cucina privata"],[6.2,-20.8,6.3,7.7,"Bagno"],[12.5,-22.8,4.6,9.7,"Camera doppia"],[15.2,-8.4,11.3,7.1,"Galleria dei disegni"],[15.2,-13.1,11.3,4.7,"Studio di restauro"],[17.1,-16.62,9.4,3.52,"Magazzino"],[26.5,-10.9,9.4,8.1,"Loggia"],[26.5,-17.7,6.8,6.8,"Laboratorio"],[35.9,-10.9,10.8,4.8,"Corridoio"],[46.7,-11.9,7.54,3.06,"Ingresso al ballatoio"],[46.7,-25,9.7,13.1,"Ballatoio ovest"],[56.4,-25,15,2.9,"Ballatoio nord"],[71.4,-25,7.7,8.3,"Cabina tecnica"],[46.7,-28,9.7,3,"Passaggio tecnico"],[56.4,-30.8,16.2,5.8,"Scala est"],[60,-36,10,5.2,"Studio luci"],[67.8,-44.5,6.85,8.5,"Ufficio tecnico"],[63,-47.1,10.2,2.6,"Servizi est"],[40.6,-32.9,3,3.9,"Ripostiglio"],[42.6,-29,2,9,"Galleria di servizio"],[56.4,-14.9,9,2.9,"Ballatoio sud"]]],["2",7.3,[[-16.8,-9.3,10.6,9,"Archivio"],[-6.2,-6.45,12.4,6.45,"Studio"],[-6.2,-13.1,12.4,6.65,"Scala ovest"],[6.2,-6.45,9,6.45,"Salotto"],[6.2,-13.1,9,6.65,"Cucina"],[6.2,-20.8,6.3,7.7,"Camera"],[12.5,-22.8,4.6,9.7,"Bagno privato"],[15.2,-8.4,11.3,7.1,"Atelier"],[15.2,-13.1,11.3,4.7,"Ufficio"],[17.1,-16.62,9.4,3.52,"Guardaroba"],[26.5,-10.9,9.4,8.1,"Sala lettura"],[26.5,-17.7,6.8,6.8,"Studio privato"],[35.9,-10.9,10.8,4.8,"Andito"],[46.7,-11.9,7.54,3.06,"Studio est"],[46.7,-25,9.7,13.1,"Archivio fotografico"],[56.4,-25,15,13.1,"Laboratorio scenico"],[71.4,-25,7.7,8.3,"Sala prove"],[46.7,-28,9.7,3,"Lavaggio"],[56.4,-30.8,16.2,5.8,"Scala est"],[60,-36,10,5.2,"Camera ospiti"],[67.8,-44.5,6.85,8.5,"Camera privata"],[63,-47.1,10.2,2.6,"Bagno est"],[40.6,-32.9,3,3.9,"Guardaroba est"],[42.6,-29,2,9,"Passaggio laterale"]]]]
const flights=[[0,1,-4,-9.53,7.82],[1,2,-4,-9.53,7.82],[0,1,59,-27.9,9],[1,2,59,-27.9,9]]
const outline=site.anchors.map(([x,z])=>[c*(x-100)+s*(z-31.93),c*(z-31.93)-s*(x-100)])
const walls=[]
function partition(x,a,b,gap,vertical=true){
  for(const [l,h] of [[a,gap-.92],[gap+.92,b]])if(h>l)walls.push(vertical?[x,(l+h)/2,.18,h-l]:[(l+h)/2,x,h-l,.18])
}
partition(-6.2,-12,0,-3)
partition(6.2,-16,0,-3.4)
partition(-6.45,-6.2,6.2,-4.98,false)
partition(-6.45,6.2,15.2,8,false)
partition(-13.1,6.2,15.2,10,false)
partition(12.5,-22.8,-13.1,-16.35)
partition(15.2,-13.1,0,-4)
partition(-8.4,15.2,26.5,19,false)
partition(-13.1,17.1,26.5,21,false)
partition(26.5,-17,-2,-5.33)
partition(-10.9,26.5,35.9,29,false)
partition(35.9,-11.1,-2.7,-7)
partition(46.7,-12,-6.6,-9.49)
partition(-11.9,46.7,56.4,50,false)
partition(-25,46.7,56.4,52,false)
partition(-25,56.4,72.6,57.77,false)
partition(-30.8,60,70,65,false)
partition(-36,67.8,74.6,70,false)
partition(-44.5,67.8,74,71,false)
const doors=[[20,-.82],[10,0],[-5,0]]
const shell=[]
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(doors.every(([p,q])=>Math.hypot(a-p,b-q)>1.47))shell.push([a,b,.57,.51])
  }
})
const furniture=[[-13,-6,2.17,2.47],[-9,-6,1.67,2.1],[1,-2.25,1.82,1.33],[12.96,-2.12,1.81,1.42],[8,-1.47,1.76,1.43],[13.4,-9.35,1.71,3.55],
 [8.46,-17,1.22,2.35],[14.91,-19.2,1.73,2.66],[23.47,-6.45,1.41,1.61],[22.44,-10.27,4.33,.91],[18.75,-15.38,1.29,1.12],
 [32.98,-8.49,1.4,1.43],[31.49,-14.84,1.16,1.14],[48.49,-9.71,1.23,1.86],
 [53.9,-17.63,1.43,1.71],[62.49,-33.43,1.63,2.01],[72.4,-39.46,1.66,2.41],[68.4,-45.95,1.06,1.36]]
const rails=[[56.4,-18.5,.11,7.2],[66.4,-18.5,.11,7.2],[61.4,-14.9,10,.12],[61.4,-22.1,10,.12]]
// Intersect each scan line with the same concave outline used for the shell.
function crossings(z){
  const cuts=[]
  outline.forEach(([x,t],i)=>{
    const [u,v]=outline[(i+1)%outline.length]
    if((t>z)!==(v>z))cuts.push(x+(z-t)*(u-x)/(v-t))
  })
  return cuts.sort((a,b)=>a-b)
}
function grade(x,z,g){
  const clamp=t=>Math.max(0,Math.min(1,t))
  return (g.museum*clamp((9-x)/13)+g.osteria*clamp((x+4)/13)*clamp((19-x)/7.8))*clamp((z+5.92)/5.6)
}
function layout({room,entry,block}){
  for(const [x,z] of doors)entry(x,z,2.16)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const f of [...walls,...shell])block(...f)


  for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===34)houses.add(h)
  const g={museum:0,osteria:0}
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,(T,root)=>draw(T,root,g))
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=3
    adapt(h.campusArt,frame,g)
  }
}
function adapt(art,frame,g){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+100,Z=b+31.93
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const base=art.interior,blocked=art.blockedAt,plans=art.plans,pt=plans[0]

  for(const [id,y,rs] of levels.slice(1))plans.push({...pt,id,y,floorLabel:id,features:[],doors:[],
    rooms:rs.map(([x,z,w,d,name],k)=>({id:site.id+'-'+id+'-'+k,name,x,z,w,d,kind:'hall'}))})
  for(const [lo,hi,x,z,len] of flights)for(const k of [lo,hi])plans[k].features.push({id:site.id+'-'+x+'-'+z+'-'+lo+'-'+k,
    name:'Scala',kind:'stairs',x:k===lo?x:x+len,z,to:[plans[k===lo?hi:lo].id]})
  let floor,oy
  const feet=()=>(G.player?.pos?.y??floor+oy)-oy-floor
  function deck(x,z,y){
    const dy=grade(x,z,g)
    if(!(crossings(z).filter(q=>q<x).length%2)&&!doors.some(([a,b])=>Math.abs(x-a)<1.1&&Math.abs(z-b)<.24))return
    y-=dy
    for(const [lo,hi,l,t,len] of flights)if(x>=l&&x<=l+len&&Math.abs(t-z)<1.05){
      const h=levels[lo][1]+(levels[hi][1]-levels[lo][1])*(x-l)/len
      if(Math.abs(y-h)<1.1)return [x<l+len/2?lo:hi,h,'Scala']
    }
    for(const [k,[id,h,rs]] of levels.entries())if(Math.abs(h-y)<1.15){
      if(k===1&&x>56.4&&x<66.4&&z> -22.1&&z< -14.9)return
      const r=rs.find(([l,t,w,d])=>x>=l-.001&&x<=l+w+.001&&z>=t-.001&&z<=t+d+.001)
      return [k,h+dy,r?.[4]??'Passaggio']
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
    if(feet()>2&&doors.some(([a,b])=>Math.abs(x-a)<1.48&&Math.abs(z-b)<.4))return true
    if(Math.abs(feet()-3.65)<1.1&&rails.some(([a,b,w,d])=>Math.abs(x-a)<=w/2&&Math.abs(z-b)<=d/2))return true
    return blocked(u,v)
  }
  art.interior=(h,kit)=>{
    base(h,{...kit,store:null})
    floor=kit.ground(art.door.x,art.door.z)+.05
    for(const door of h.doors)if(!door.primary){
      door.y=kit.ground(door.x,door.z)+.05
      g[local(door.x,door.z)[0]<0?'museum':'osteria']=door.y-floor
    }
    const {offset,store,solid}=kit
    oy=offset?.y??0
    if(!store||!offset)return
    function hit(x,z,w,d,y,t,kind='roof',extra={}){
      store.add(solid(offset.x+X+c*x-s*z,offset.z+Z+s*x+c*z,w/2,d/2,-Math.atan2(s,c),
        oy+floor+y-t,oy+floor+y,kind,{noGrip:true,...extra}))
    }
    for(const f of rails)hit(...f,4.78,1.16,"smooth")
    for(const f of [...walls,...shell])hit(...f,11.4,14,'smooth')

    for(const [x,z] of doors)hit(x,z,2.4,.26,11.4+grade(x,z,g),8,'smooth')
    for(const [k,[id,y,rs]] of levels.entries()){
      for(const f of furniture)if(rs.some(([l,t,w,d])=>f[0]>=l&&f[0]<=l+w&&f[1]>=t&&f[1]<=t+d))hit(...f,y+1+grade(f[0],f[1],g),1,'smooth')
      slabs(k,(x,z,w,d)=>{
        hit(x,z,w,d,y+grade(x,z,g),.24,'roof',x<20&&z> -5.92?{stair:true,sampleTop:(u,v)=>oy+floor+y+grade(...local(u-offset.x,v-offset.z),g)}:{})
      })
    }
    for(const [lo,hi,x,z,len] of flights){
      const y=levels[lo][1],h=levels[hi][1]-levels[lo][1]
      for(let j=0;j<32;j++)hit(x+len*(j+.5)/32,z,len/32,2.1,y+h*(j+1)/32,.32,'smooth',
        {stair:true,sampleTop:(u,v)=>oy+floor+y+h*(local(u-offset.x,v-offset.z)[0]-x)/len})
    }
  }
}
function slabs(k,add){
  for(let i=0;i<174;i++){
    const z=-53.1+(i+.5)*.325,cuts=crossings(z)
    for(let j=0;j<cuts.length;j+=2){
      const l=cuts[j],r=cuts[j+1]
      const gap=k===1&&z> -22.1&&z< -14.9&&l<56.4&&r>66.4?[0,1,56.4,0,10]:flights.find(([lo,hi,x,t])=>hi===k&&Math.abs(t-z)<1.09&&x>=l&&x<r)
      for(const [a,b] of gap?[[l,gap[2]],[gap[2]+gap[4],r]]:[[l,r]])if(b>a+.01){
        const n=z> -6&&a<20?Math.ceil((b-a)/1.65):1
        for(let t=0;t<n;t++)add(a+(t+.5)*(b-a)/n,z,(b-a)/n,.325)
      }
    }
  }
}
function draw(T,root,g){


  let seed=233
  const parts=[],p=new T.Object3D()
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const tile=[0x955338,0x9f5e42,0xaf704f,0x965337],cream=0xdcc29c,stone=0xc3ae92,wood=0x613924
  function box(x,y,z,w,h,d,tint,roll=0,yaw=0,pitch=0){
    p.position.set(x,y+grade(x,z,g),z);p.rotation.set(pitch,yaw,roll,'YXZ')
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
  const lime=[0xa28b71,0xc2ad8b,0x8f7961,0xac9c82,0x938373]
  outline.forEach(([x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length],L=Math.hypot(u-x,v-z),yaw=-Math.atan2(v-z,u-x)
    const at=(a,b)=>[x+(u-x)*a/L+(v-z)*b/L,z+(v-z)*a/L-(u-x)*b/L]
    function span(a,b,y,h,t,col,off=0){
      const [p,q]=at((a+b)/2,off)
      box(p,y,q,b-a+.005,h,t,col,0,yaw)
    }
    for(let j=0;j<L;j+=.5)span(j,Math.min(j+.5,L),-2.99,6,.47,stone)
    const edges=i===33?[0,3.17,7.25,11.33,15.63,18.12,22.28,26.42,29.48,L]:i===32?[0,4,8,11.92,15.52,L]:Array.from({length:Math.ceil(L/4.2)+1},(_,j)=>L*j/Math.ceil(L/4.2))
    span(0,L,11.04,.85,.42,stone)
    span(0,L,11.25,.17,.88,wood)
    for(let j=0;j<L;j+=.28)span(j,j+.26,11.37,.133,.91,pick(tile))
    for(let j=1;j<edges.length;j++){
      const l=edges[j-1],r=edges[j],t=(l+r)/2
      for(let k=0;k<3;k++){
        const gate=!k&&((i===33&&(j===2||j===6))||(i===32&&j===4)),y=k*3.65
        const opening=gate?2.16:r-l>2.51?.91:0
        const low=gate?0:1.07,high=gate?2.74:2.58
        function masonry(a,b){
          if(b-a<.01)return
          span(a,b,y+1.825,3.65,.37,0x786952)
          for(let row=0;row<12;row++){
            for(let p=a;p<b;){
              const end=Math.min(b,p+.39+rnd()*.53)
              span(p,end-.013,y+(row+.5)*3.65/12,.29,.09,pick(lime),.211+rnd()*.029)
              p=end
            }
          }
        }
        if(!opening){masonry(l,r);continue}
        const left=t-opening/2,right=t+opening/2
        masonry(l,left);masonry(right,r)
        span(left,right,y+(high+3.65)/2,3.65-high,.38,stone)
        const [a,b]=at(t,.28)
        for(let h=0;h<17;h++){
          const angle=(h+.5)*Math.PI/17
          const [p,q]=at(t+(opening/2+.105)*Math.cos(angle),.28)
          box(p,y+high+opening*.32*Math.sin(angle),q,.2,.105+opening*.06,.21,pick(lime),angle,yaw)
        }
        for(const edge of [left,right])span(edge-.08,edge+.08,y+(high+low)/2,high-low,.51,stone)
        if(gate)continue
        span(left,right,y+low/2,low,.4,stone)
        span(left-.1,right+.1,y+low,.12,.65,cream)
        for(let v=-2;v<=2;v++)span(t+v*.175-.016,t+v*.175+.016,y+1.83,1.5,.06,0x44382d,.2)
        const win=new T.Mesh(new T.BoxGeometry(opening,high-low,.026),glass)
        win.position.set(a,y+(high+low)/2+grade(a,b,g),b);win.rotation.y=yaw;win.userData.glass=true;root.add(win)
      }
    }
  })
  const roof=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
  const cap=new T.Mesh(new T.ShapeGeometry(roof),new T.MeshStandardMaterial({color:0x975336,side:T.DoubleSide}))
  cap.rotation.x=-Math.PI/2;cap.position.y=11.29;root.add(cap)
  for(const [x,z,w,d] of walls)box(x,5.47,z,w,10.94,d,cream)
  for(const [k,[id,y,rs]] of levels.entries()){
    slabs(k,(x,z,w,d)=>{
      box(x,y-.145,z,w,.28,d,0xbda181)
      const n=Math.ceil(w/1.12),m=Math.ceil(d/.62)
      for(let j=0;j<n;j++)for(let l=0;l<m;l++)box(x-w/2+(j+.5)*w/n,y-.027,z-d/2+(l+.5)*d/m,w/n-.01,.054,d/m-.01,pick(k?tile:[0x927457,0x866d52,0xa2815e,0x9b8065]))
      if((x<15||z< -24)&&z< -6&&!flights.some(f=>Math.abs(z-f[3])<1.21))for(let u=Math.ceil((x-w/2+.07)/1.58)*1.58;u<x+w/2-.07;u+=1.58)box(u,y+3.33,z,.17,.22,d+.003,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      if(!k&&[3,4].includes(j)){
        box(x,.394,z,.16,.788,.16,wood)
        box(x,.81,z,1.19,.09,1.06,ivory)
        for(const q of [-1,1])chair(x+.81*q,z,q,wood)
        continue
      }
      box(x,y+.43,z,w,.85,d,k?wood:0xc6baa2)
      box(x,y+.88,z,w+.06,.085,d+.06,cream)
      for(let a=0;a<5;a++)box(x+w*(a-2)*.154,y+1.08,z,.116,.33,.18,pick(tile))
    }
  }
  for(const [x,z,w,d] of rails){
    box(x,4.71,z,w,.091,d,wood)
    for(let i=0;i<=12;i++)box(x+(w>.5?w*(i/12-.5):0),4.18,z+(d>.5?d*(i/12-.5):0),.053,1.05,.053,wood)
  }
  for(const z of [-22.6,-14.45])for(let i=0;i<5;i++){
    const x=55+i*2.62
    box(x,3.53,z,.39,7.06,.4,0x8faba5)
    box(x,3.2,z,.51,.23,.51,ivory)
    box(x,3.65,z,2.66,.47,.49,ivory)
  }
  // Original suspended clay ribbons in the double-height former auditorium.
  for(let j=0;j<38;j++){
    const a=j*.24,x=61+3.4*Math.cos(a),z=-18.55+2.27*Math.sin(a),y=2.43+j*.077
    box(x,(7+y)/2,z,.015,7-y,.014,wood)
    box(x,y,z,.74,.67,.107,j%3?0xb24b28:0x376876,.21,-a)
  }
  for(let j=0;j<6;j++){
    const x=16.34+j*1.73
    box(x,2.71,-8.06,.31,1.02,.62,stone,.1,0,.52)
    if(j===1||j===2)continue
    box(x,1.55,-8.21,.98,.92,.09,wood)
    for(let n=0;n<5;n++)box(x-.33+n*.16,1.57,-8.14,.145,.71,.039,pick([0xccae68,0x2a6769,0xa14931]),.08)
  }
  for(let j=0;j<9;j++)box(19.28+j*.88,3.19,-4.51,.52,.079,.094,ivory)
  if(typeof document!=='undefined')for(const [x,z,label] of [[20,-.42,'GALLERIA CONTINUA'],[10,.34,'OSTERIA DEL CARCERE'],[-5,.34,'MUSEO']]){
    const cv=document.createElement('canvas');cv.width=806;cv.height=129
    const ctx=cv.getContext('2d');ctx.fillStyle='#342a23';ctx.fillRect(0,0,806,129)
    ctx.fillStyle='#f3ead5';ctx.font='bold 55px serif';ctx.textAlign='center';ctx.fillText(label,403,86,786)
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
    const sign=new T.Mesh(new T.PlaneGeometry(3.12,.48),new T.MeshBasicMaterial({map:tex}))
    sign.position.set(x,3.28+grade(x,z,g),z);root.add(sign)
  }
  for(const [lo,hi,x,z,len] of flights){
    const y=levels[lo][1],h=levels[hi][1]-y
    for(let j=0;j<32;j++){
      box(x+len*(j+.5)/32,y+h*(j+1)/32-.095,z,len/32,.19,2.09,stone)
      if(!(j%4))box(x+len*(j+.5)/32,y+h*(j+1)/32+.45,z-.98,.08,.91,.08,wood)
    }
    box(x+len/2,y+h/2+.94,z-.98,Math.hypot(len,h),.093,.086,wood,Math.atan2(h,len))
  }
  for(const [x,z] of doors)for(let j=-4;j<=4;j++)for(let i=0;i<4;i++)box(x+j*.36,-.06,z+i*.27,.355,.11,.265,pick([0x988578,0x9c8c78,0xa38f76]))
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
