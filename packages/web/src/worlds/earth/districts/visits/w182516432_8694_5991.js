// Single open nave with east oratory. The attached west wing alone has an upper floor.
// Original painted bands evoke Cenni's afterlife cycle. No facsimile or imported art.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const s=Math.sqrt(.2),c=-2*s
const site={id:'w182516432',name:'San Lorenzo in Ponte',height:10.36,origin:[43.4678131,11.04293975,c,s],shift:[177.3,22.755],anchors:[[152.92,31.7],[174.15,23.47],[174.15,24.33],[183.69,19.56],[190.62,31.7],[188.02,33.43],[190.19,38.2],[178.49,46.44],[170.68,50.77],[165.48,42.97],[167.65,42.1],[167.22,41.67],[171.12,39.5],[169.38,37.33],[167.65,38.2],[167.22,36.9],[163.32,39.07],[160.28,33],[149.01,37.77],[154.65,48.17],[149.01,52.94],[143.81,47.3],[140.78,35.6]],
 source:'https://sangimignanomusei.it/luogo/chiesa-di-san-lorenzo-in-ponte/'}
const levels=[["PT",0,[[-3.21,-13.93,6.56,13.93,"Navata"],[-3.21,-19.65,6.56,5.72,"Presbiterio"],[-7.1,-14,3.89,14,"Oratorio"],[3.35,-4.6,9.9,5.32,"Accoglienza"],[3.35,-9.35,9.9,4.75,"Scala"],[3.35,-14.65,9.67,5.3,"Archivio"],[3.35,-20.76,9.67,6.11,"Sagrestia"],[13.02,-21.47,5.38,8.26,"Deposito"],[13.25,-7.49,6.34,8.53,"Ufficio"],[19.59,-0.75,12.43,3.02,"Andito"],[32.02,-0.75,5.99,4.49,"Ingresso privato"],[32.02,-7.74,6.96,6.99,"Laboratorio"],[32.48,-11.95,5.39,4.21,"Servizi"]]],["1",3.65,[[3.35,-4.6,9.9,5.32,"Salotto"],[3.35,-9.35,9.9,4.75,"Pianerottolo"],[3.35,-14.65,9.67,5.3,"Biblioteca"],[3.35,-20.76,9.67,6.11,"Camera"],[13.02,-21.47,5.38,8.26,"Bagno privato"],[13.25,-7.49,6.34,8.53,"Studio"],[19.59,-0.75,12.43,3.02,"Corridoio"],[32.02,-0.75,5.99,4.49,"Sala da pranzo"],[32.02,-7.74,6.96,6.99,"Cucina"],[32.48,-11.95,5.39,4.21,"Lavanderia"]]]]
const flights=[[0,1,5.23,-7.02,6.23]]
const outline=site.anchors.map(([x,z])=>[c*(x-177.3)+s*(z-22.755),c*(z-22.755)-s*(x-177.3)])
const walls=[]
function partition(x,a,b,gap,vertical=true){
  for(const [l,h] of [[a,gap-.92],[gap+.92,b]])if(h>l)walls.push(vertical?[x,(l+h)/2,.18,h-l]:[(l+h)/2,x,h-l,.18])
}
partition(-3.21,-14,0,-3.12)
partition(3.35,-13.93,.45,-2.62)
partition(3.35,-20.55,-13.93,-16.24)
partition(-9.35,3.35,13.02,8.75,false)
partition(-14.65,3.35,13.02,6.92,false)
partition(13.02,-21.47,-13.1,-17.32)
partition(13.25,-8.17,1.41,-1.57)
partition(32.02,-.78,3.81,.85)
partition(-.75,32.02,38.92,35.27,false)
partition(-7.74,32.02,39.04,34.16,false)
const doors=[[0,0],[33.8,4.13]]
const shell=[]
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(doors.every(([p,q])=>Math.hypot(a-p,b-q)>1.47))shell.push([a,b,.57,.51])
  }
})
const furniture=[[0,-17.37,2.34,1.18],[-6.2,-11.06,1.1,1.32],[10.86,-3.49,2.49,.87],[5.06,-11.6,1.57,2.37],[10.71,-18.71,1.91,2.32],
 [15.65,-19.63,2.19,1.34],[16.94,-5.34,2.19,1.23],[36.85,2.03,1.17,1.5],[37.74,-4.66,1.67,2.33],[36.58,-10.16,1.45,1.36]]
for(const x of [-1.98,1.98])for(let j=0;j<4;j++)furniture.push([x,-5.65-j*1.91,1.51,.48])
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
  if(x>19.6)return g.delta*Math.min(1,(x-19.6)/11.9)
  if(x<3.35&&x> -3.21)return .38*Math.max(0,Math.min(1,(-z-12.61)/1.32))
  return 0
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
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===23)houses.add(h)
  const g={delta:0}
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,(T,root)=>draw(T,root,g))
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=2
    adapt(h.campusArt,frame,g)
  }
}
function adapt(art,frame,g){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+177.3,Z=b+22.755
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
      if(k&&(x<3.35||x>5.23&&x<11.46&&Math.abs(z+7.02)<1.05))return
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
    if(doors.some(([a,b])=>feet()-grade(a,b,g)>2&&Math.abs(x-a)<1.48&&Math.abs(z-b)<.4))return true
    if(feet()>2&&Math.abs(x-3.35)<.16)return true
    return blocked(u,v)
  }
  art.interior=(h,kit)=>{
    base(h,{...kit,store:null})
    floor=kit.ground(art.door.x,art.door.z)+.05
    const house=h.doors.find(d=>Math.abs(local(d.x,d.z)[0]-33.8)<.1)
    if(house){
      house.y=kit.ground(house.x,house.z)+.05
      g.delta=house.y-floor
    }
    const {offset,store,solid}=kit
    oy=offset?.y??0
    if(!store||!offset)return
    function hit(x,z,w,d,y,t,kind='roof',extra={}){
      store.add(solid(offset.x+X+c*x-s*z,offset.z+Z+s*x+c*z,w/2,d/2,-Math.atan2(s,c),
        oy+floor+y-t,oy+floor+y,kind,{noGrip:true,...extra}))
    }
    for(const f of [...walls,...shell])hit(...f,7.35,11,'smooth')

    hit(3.35,-10,.23,21,7.36,4.29,"smooth")
    for(const [x,z] of doors)hit(x,z,2.4,.26,7.35+grade(x,z,g),4.24,'smooth')
    for(const [k,[id,y,rs]] of levels.entries()){
      for(const f of furniture)if(rs.some(([l,t,w,d])=>f[0]>=l&&f[0]<=l+w&&f[1]>=t&&f[1]<=t+d))hit(...f,y+1+grade(f[0],f[1],g),1,'smooth')
      slabs(k,(x,z,w,d)=>{
        hit(x,z,w,d,y+grade(x,z,g),.24,'roof',(x>19.6||(!k&&x<3.35&&z< -12.5))?{stair:true,sampleTop:(u,v)=>oy+floor+y+grade(...local(u-offset.x,v-offset.z),g)}:{})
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
  for(let i=0;i<86;i++){
    const z=-22.1+(i+.5)*.315,cuts=crossings(z)
    for(let j=0;j<cuts.length;j+=2){
      const l=Math.max(k?3.35:-10,cuts[j]),r=cuts[j+1]
      const gap=k&&Math.abs(z+7.02)<1.14&&l<5.23&&r>11.46
      for(const [a,b] of gap?[[l,5.23],[11.46,r]]:[[l,r]]){
        if(b<=a+.01)continue
        const edges=[a,...[-3.21,3.35,19.6,31.5].filter(x=>x>a&&x<b),b]
        for(let n=1;n<edges.length;n++){
          const p=edges[n-1],w=edges[n]-p,m=p>=19.6&&p<31.5?Math.ceil(w/.46):1
          for(let v=0;v<m;v++)add(p+w*(v+.5)/m,z,w/m,.315)
        }
      }
    }
  }
}
function draw(T,root,g){


  let seed=432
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
    const edges=i===2?[0,1.75,5.29,L]:i===22?[0,2.8,6.53,9.62,L]:Array.from({length:Math.ceil(L/4.88)+1},(_,j)=>L*j/Math.ceil(L/4.88))
    span(0,L,7.31,.16,.86,wood)
    for(let j=0;j<L;j+=.27)span(j,j+.254,7.46,.148,.91,pick(tile))
    for(let j=1;j<edges.length;j++){
      const l=edges[j-1],r=edges[j],t=(l+r)/2
      for(let k=0;k<2;k++){
        const gate=!k&&(i===2||i===22)&&j===2,y=k*3.65
        const opening=gate?2.16:(i===2||i===3)?(!k&&j%2?.69:0):r-l>2.51?.91:0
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
  for(const [x,z,w,d] of walls)box(x,3.64,z,w,7.28,d,cream)
  box(3.35,5.23,-10,.23,4.28,20.93,cream)
  for(const [k,[id,y,rs]] of levels.entries()){
    slabs(k,(x,z,w,d)=>{
      box(x,y-.133,z,w,.25,d,0x835441)
      const n=Math.ceil(w/.644)
      for(let j=0;j<n;j++)box(x-w/2+(j+.5)*w/n,y-.028,z,w/n-.012,.056,d-.011,pick(tile))
      if(k||x>3.34&&Math.abs(z+7.02)>1.1){
        for(let u=Math.ceil((x-w/2)/1.45)*1.45;u<x+w/2;u+=1.45)box(u,y+3.35,z,.153,.19,d+.006,wood)
      }
      if(k||x<3.35&&x< -3.21)box(x,7.37,z,w,.18,d+.005,0x995139)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      if(k&&x<3.35)continue
      if(!j){
        for(const q of [-.87,.87])box(q,.51,z,.28,1.02,.74,stone)
        box(x,1.08,z,w,.14,d,ivory)
        box(x,1.57,z,.071,.86,.079,0xd5aa51)
        box(x,1.72,z,.56,.062,.077,0xd5aa51)
        continue
      }
      if(j>=10){
        box(x,.45,z,w,.09,d,wood);box(x,.72,z+.22,w,.48,.062,wood)
        for(const q of [-.64,.64])box(x+q,.214,z,.085,.43,.41,wood)
        continue
      }
      box(x,y+.426,z,w,.85,d,wood);box(x,y+.87,z,w,.09,d,stone)
      if(k&&j===4)box(x,y+1,z,w,.21,d,ivory)
      else for(let v=0;v<6;v++)box(x+(v-2.5)*.13,y+1.07,z,.11,.31,.18,pick(tile))
    }
  }
  // Roof and exposed triangular timber ties over the full-height nave.
  for(const q of [-1,1]){
    box(q*1.85,8.01,-9.78,4.15,.21,20.57,0x87432e,-q*.38)
    for(let j=0;j<26;j++)box(q*(j+.5)*.147,8.88-(j+.5)*.058,-9.78,.145,.121,20.59,pick(tile),-q*.38)
    for(let j=0;j<7;j++)box(q*1.66,7.25,-.63-j*3.07,3.67,.23,.26,wood,-q*.38)
  }
  for(let j=0;j<7;j++){
    box(0,6.53,-.63-j*3.07,6.61,.28,.25,wood)
    box(0,7.28,-.63-j*3.07,.19,1.6,.19,wood)
  }
  for(let j=0;j<32;j++){
    const a=Math.PI*(j+.5)/32
    box(3.24*Math.cos(a),3.87+3.24*Math.sin(a),-16.91,.18,.329,6.02,cream,a)
  }
  for(let j=0;j<4;j++){
    const z=-1.79-j*3.45,x=-7.17+.055*z
    arch(x,4.52,z,1.59,.17,Math.PI/2)
    box(x,2.33,z+1.682,.46,4.74,.265,stone)
    box(x,4.47,z+1.682,.52,.19,.47,cream)
  }
  for(let i=0;i<24;i++){
    const x=-3.28+(i+.5)*.276
    box(x,7.26+(1.32-.396*Math.abs(x))/2,.01,.28,1.34-.396*Math.abs(x),.31,pick(tile))
  }
  box(0,3.53,.45,3.69,.19,1.46,wood,0,0,.26)
  for(const q of [-1,1])box(-2.48+.52*q,8.25,-.38,.23,1.95,.42,pick(tile))
  arch(-2.48,9.18,-.38,.41,.19)
  box(-2.48,8.94,-.38,.52,.64,.48,0x72502f)
  box(-2.48,8.58,-.38,.68,.11,.56,0x897147)
  // Original three-part mural with rising bands of ochre, mineral blue and gold.
  for(let j=0;j<3;j++){
    const x=(j-1)*1.83
    box(x,2.87,-19.09,1.79,3.93,.14,0x78442f)
    box(x,2.87,-18.998,1.64,3.77,.047,[0x994633,0xb58351,0x3f657b][j])
    for(let v=0;v<100;v++){
      const a=v*.43,r=.083+.59*rnd()
      box(x+r*Math.cos(a),1.23+v*.033,-18.96,.103,.064,.032,pick([ivory,0xddaa55,0xba6437]),a)
    }
    for(let v=0;v<28;v++){
      const a=v*Math.PI/14
      box(x+.43*Math.cos(a),3.75+.43*Math.sin(a),-18.92,.057,.109,.038,0xf1c368,a)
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
  for(const [x,z] of doors)for(let j=-4;j<=4;j++)for(let i=0;i<4;i++)box(x+j*.36,-.06,z+i*.27,.355,.11,.265,pick([0x988578,0x9c8c78,0xa38f76]))
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
