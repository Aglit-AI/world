// Zaffiro Bianco, Via Piandornella 20. © OpenStreetMap contributors.
// One bedroom walk-up per listing, domestic annex and placement inferred.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const s=.382302,c=-Math.sqrt(1-s*s)
const site={id:'w183558047',name:'Zaffiro Bianco',height:7.68,origin:[43.4678131,11.04293975,c,s],shift:[101.3325,134.46],anchors:[[89.767,139.245],[112.898,129.675],[118.498,144.237],[95.53,153.144]],
 source:'https://hotelssangimignano.com/zaffiro-bianco'}
const levels=[["PT",0,[[-2.5,-5,5,5,"Ingresso"],[-12.3,-5,9.8,5,"Ingresso di servizio"],[2.5,-5,9.8,5,"Saletta"],[-12.3,-9.52,6.2,4.52,"Lavanderia"],[-6.1,-9.52,8.6,4.52,"Androne"],[2.5,-8.4,9.8,3.4,"Scala"],[2.5,-10.85,9.8,2.45,"Disimpegno"],[-12.3,-15.27,3.1,5.75,"Stireria"],[-9.2,-15.27,3.88,5.75,"Guardaroba"],[-5.32,-15.27,3.18,3.43,"Locale tecnico"],[-5.32,-11.84,3.18,2.32,"Bagno"],[-2.14,-14.92,4.64,5.4,"Magazzino"],[2.5,-14.92,9.8,4.07,"Cantina"]]],["1",3.65,[[-2.5,-5,5,5,"Atrio"],[-12.3,-5,9.8,5,"Studio"],[2.5,-5,9.8,5,"Alloggio privato"],[-12.3,-9.52,6.2,4.52,"Stanza del custode"],[-6.1,-9.52,8.6,4.52,"Corridoio"],[2.5,-8.4,9.8,3.4,"Pianerottolo"],[2.5,-10.85,9.8,2.45,"Passaggio"],[-12.3,-15.27,3.1,5.75,"Cucina di Zaffiro Bianco"],[-9.2,-15.27,3.88,5.75,"Soggiorno"],[-5.32,-15.27,3.18,3.43,"Camera matrimoniale"],[-5.32,-11.84,3.18,2.32,"Bagno"],[-2.14,-14.92,4.64,5.4,"Ripostiglio"],[2.5,-14.92,9.8,4.07,"Camera privata"]]]]
const flights=[[0,1,3.79,-6.71,6.18]]
const outline=site.anchors.map(([x,z])=>[c*(x-101.3325)+s*(z-134.46),c*(z-134.46)-s*(x-101.3325)])
const walls=[]
function partition(x,a,b,gap,vertical=true){
  for(const [l,h] of [[a,gap-.92],[gap+.92,b]])if(h>l)walls.push(vertical?[x,(l+h)/2,.18,h-l]:[(l+h)/2,x,h-l,.18])
}
partition(-2.5,-5,0,-3.12)
partition(2.5,-15,0,-3.12)
partition(-5,-12.4,-2.5,-8.28,false)
partition(-5,2.5,8,3.54,false)
partition(-5,8,12.4,11.38,false)
partition(-6.1,-9.52,-5,-7.15)
partition(-8.4,2.5,12.4,11.48,false)
partition(-10.85,2.5,12.4,6.48,false)
partition(-9.52,-12.4,-2.14,-7.55,false)
partition(-9.52,-2.14,2.5,.12,false)

partition(-5.32,-15.4,-11.84,-13.35)
partition(-5.32,-11.84,-9.52,-10.63)
walls.push([-3.73,-11.84,3.18,.15],[-2.14,-12.36,.2,5.7])
const doors=[[0,0],[-8.341,0]]
const shell=[]
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(doors.every(([p,q])=>Math.hypot(a-p,b-q)>1.47))shell.push([a,b,.57,.51])
  }
})
const furniture=[[-10.19,-2.1,2.61,.91],[6.44,-2.18,1.9,1.16],[-10.8,-7.97,1.59,1.33],[-3.55,-6.48,1.48,.76],
 [-11.69,-12.46,.72,4.94],[-10.03,-12.47,.91,1.76],[-6.14,-12.16,.91,2.5],[-7.34,-12.31,.66,1.45],
 [-3.78,-14.4,1.82,1.92],[1.67,-12.57,.86,2.53],[8.61,-12.91,1.75,2.14]]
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
  return x< -4.8?g.delta*Math.max(0,Math.min(1,(z+4)/3.9)):0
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
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===4)houses.add(h)
  const g={delta:0}
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,(T,root)=>draw(T,root,g))
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=2
    adapt(h.campusArt,frame,g)
  }
}
function adapt(art,frame,g){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+101.3325,Z=b+134.46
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
    return blocked(u,v)
  }
  art.interior=(h,kit)=>{
    base(h,{...kit,store:null})
    floor=kit.ground(art.door.x,art.door.z)+.05
    const house=h.doors.find(d=>Math.abs(local(d.x,d.z)[0]+8.341)<.1)
    if(house){
      house.normal+=0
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
    for(const f of [...walls,...shell])hit(...f,7.44,11,'smooth')

    for(const [x,z] of doors)hit(x,z,2.4,.26,7.44+grade(x,z,g),4.4,'smooth')
    for(const [k,[id,y,rs]] of levels.entries()){
      for(const f of furniture)if(rs.some(([l,t,w,d])=>f[0]>=l&&f[0]<=l+w&&f[1]>=t&&f[1]<=t+d))hit(...f,y+1+grade(f[0],f[1],g),1,'smooth')
      slabs(k,(x,z,w,d)=>{
        hit(x,z,w,d,y+grade(x,z,g),.24,'roof',z> -4.1?{stair:true,sampleTop:(u,v)=>oy+floor+y+grade(...local(u-offset.x,v-offset.z),g)}:{})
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
  for(let i=0;i<51;i++){
    const z=-16.02+(i+.5)*.325,cuts=crossings(z)
    for(let j=0;j<cuts.length;j+=2){
      const l=cuts[j],r=cuts[j+1]
      const gap=flights.find(([lo,hi,x,t])=>hi===k&&Math.abs(t-z)<1.09&&x>=l&&x<r)
      for(const [a,b] of gap?[[l,gap[2]],[gap[2]+gap[4],r]]:[[l,r]])if(b>a+.01)add((a+b)/2,z,b-a,.325)
    }
  }
}
function draw(T,root,g){


  let seed=47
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
    const edges=i===0?[0,L/3,2*L/3,L]:Array.from({length:Math.ceil(L/4.54)+1},(_,j)=>L*j/Math.ceil(L/4.54))
    span(0,L,7.24,.29,.42,stone)
    span(0,L,7.42,.17,.88,wood)
    for(let j=0;j<L;j+=.28)span(j,j+.26,7.55,.133,.91,pick(tile))
    for(let j=1;j<edges.length;j++){
      const l=edges[j-1],r=edges[j],t=(l+r)/2
      for(let k=0;k<2;k++){
        const gate=!k&&(i===0&&j>=2),y=k*3.65
        const opening=gate?2.16:r-l>2.51&&(k||i!==0)?.75:0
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
  cap.rotation.x=-Math.PI/2;cap.position.y=7.46;root.add(cap)
  for(const [x,z,w,d] of walls)box(x,3.66,z,w,7.32,d,0xf0e8db)
  for(const [k,[id,y,rs]] of levels.entries()){
    slabs(k,(x,z,w,d)=>{
      box(x,y-.145,z,w,.28,d,0xbda181)
      const n=Math.ceil(w/.51),m=Math.ceil(d/.62)
      for(let j=0;j<n;j++)for(let l=0;l<m;l++)box(x-w/2+(j+.5)*w/n,y-.027,z-d/2+(l+.5)*d/m,w/n-.01,.054,d/m-.01,pick(k?tile:[0x927457,0x866d52,0xa2815e,0x9b8065]))
      if(!flights.some(f=>Math.abs(z-f[3])<1.21))for(let u=Math.ceil((x-w/2+.07)/.88)*.88;u<x+w/2-.07;u+=.88)box(u,y+3.33,z,.17,.22,d+.003,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      if(k&&j===4){
        box(x,y+.46,z,w,.92,d,ivory)
        for(let i=-3;i<=3;i++){
          box(x+.38,y+.48,z+i*.69,.045,.74,.661,0xe9dfce)
          box(x+.42,y+.73,z+i*.69,.046,.056,.135,wood)
          box(x,y+2.03,z+i*.69,.49,.88,.66,ivory)
        }
        box(x,y+.94,z,w+.12,.063,d,stone)
        box(x,y+.51,z,.82,.57,.69,0x343439)
        for(const q of [-1,1])for(const r of [-1,1])box(x+q*.16,y+1,z+r*.19,.23,.047,.28,0x353838)
      }else if(k&&j===5){
        box(x,y+.79,z,w,.08,d,ivory)
        for(const q of [-1,1])for(const r of [-1,1]){
          box(x+q*.36,y+.38,z+r*.75,.072,.76,.072,ivory)
          chair(x+q*.64,z+r*.49,q,0xafa78b)
          box(x+q*.27,y+.855,z+r*.49,.25,.041,.24,ivory)
          box(x+q*.24,y+2.42,z+r*.24,.14,.21,.14,0xffdfa1)
          box(x+q*.12,y+2.64,z+r*.12,.035,.55,.035,0xa88c5b,q*.53,0,r*.48)
        }
        box(x,y+3.04,z,.05,.73,.05,wood)
      }else if(k&&j===6){
        box(x-.91,y+.018,z,2.94,.034,3.42,oxblood)
        box(x-.91,y+.039,z,2.55,.012,3.04,0xb58660)
        box(x,y+.29,z,w,.53,d,ivory)
        box(x+.36,y+.62,z,.21,.93,d,cream)
        for(let i=-1;i<=1;i++)box(x+.15,y+.809,z+i*.73,.18,.59,.68,ivory,-.2)
        box(x+.66,y+1.88,z,.09,.72,.79,wood)
        for(const q of [-1,1])box(x+.58,y+2.37,z+q*.24,.16,.1,.65,stone,0,0,q*.6)
        box(x+.53,y+1.83,z,.145,.46,.19,0xd3ab6a)
      }else if(k&&j===7){
        box(x,y+.5,z,w,.08,d,ivory)
        for(const q of [-1,1])for(const r of [-1,1])box(x+q*.26,y+.24,z+r*.61,.054,.48,.052,ivory)
        box(x-.61,y+.35,z-1.73,.8,.59,.79,0x99a38a)
        box(x-.61,y+.71,z-2.08,.8,.89,.13,0x82957f)
      }else if(k&&(j===8||j===10)){
        box(x,y+.32,z,w,.54,d,ivory)
        box(x,y+.69,z,w,.19,d,0xe3ded9)
        for(const q of [-1,1])box(x+q*.43,y+.87,z-.52,.77,.19,.39,ivory)
        for(let n=-10;n<=10;n++){
          const h=1.34+.34*Math.cos(n*.31)
          box(x+n*.088,y+h/2,z-.96,.092,h,.09,ivory)
        }
      }else{
        box(x,y+.42,z,w,.84,d,wood)
        box(x,y+.87,z,w,.09,d,stone)
        for(let i=0;i<5;i++)box(x,y+.96+.098*i,z,.63,.093,.51,i%2?ivory:0x918975)
      }
    }
  }
  for(const q of [-1,1]){
    box(q*1.22,1.4,.22,.21,2.8,.29,stone)
    box(q*2.54,.29,.51,.51,.58,.51,0xad6440)
    box(q*2.54,.85,.51,.083,.82,.083,wood)
    for(let n=0;n<25;n++)box(q*2.54+.24*Math.cos(n),1.29+rnd()*.46,.51+.23*Math.sin(n),.2,.46,.19,pick([0x6a783b,0x899258,0x54583b]),rnd()-.5,n)
  }
  box(0,2.82,.25,2.84,.19,.41,stone)
  if(typeof document!=='undefined'){
    const cv=document.createElement('canvas');cv.width=710;cv.height=426
    const ctx=cv.getContext('2d');ctx.fillStyle='#243e60';ctx.fillRect(0,0,710,426)
    ctx.fillStyle='#f5dbaf';ctx.font='bold 63px serif';ctx.textAlign='center'
    ctx.fillText('VIA PIANDORNELLA',355,128);ctx.fillText('Zaffiro Bianco',355,234);ctx.fillText('20',355,349)
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
    const board=new T.Mesh(new T.PlaneGeometry(.86,.516),new T.MeshBasicMaterial({map:tex}))
    board.position.set(1.98,1.94,.33);root.add(board)
  }
  for(const [lo,hi,x,z,len] of flights){
    const y=levels[lo][1],h=levels[hi][1]-y
    for(let j=0;j<32;j++){
      box(x+len*(j+.5)/32,y+h*(j+1)/32-.095,z,len/32,.19,2.09,stone)
      if(!(j%4))box(x+len*(j+.5)/32,y+h*(j+1)/32+.45,z-.98,.08,.91,.08,wood)
    }
    box(x+len/2,y+h/2+.94,z-.98,Math.hypot(len,h),.093,.086,wood,Math.atan2(h,len))
  }
  for(const [x,z] of doors.slice(0,1))for(let j=-4;j<=4;j++)for(let i=0;i<4;i++)box(x+j*.36,-.06,z+i*.27,.355,.11,.265,pick([0x988578,0x9c8c78,0xa38f76]))
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
