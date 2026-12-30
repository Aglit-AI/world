// West side of Piazza della Cisterna, numbers 2, 4 and 8.
// Counter and wall details after operator photographs, floor divisions inferred.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const c=.1825,s=-Math.sqrt(1-c*c)
const site={id:'w182503880',name:'Gelateria Dondoli',height:11.41,origin:[43.4678131,11.04293975,c,s],shift:[35.55,56],anchors:[[32.43,39.5],[37.63,39.5],[36.76,49.47],[33.3,68.11],[17.26,63.34],[20.73,50.77],[22.9,39.93],[32.43,40.37]],
 source:'https://www.gelateriadondoli.com/it/contatti'}
const levels=[["PT",0,[[-11.46,-6.3,7.36,6.3,"Intesa Sanpaolo"],[-4.1,-6.3,7.24,6.3,"Gelateria Dondoli"],[3.14,-6.3,6.04,6.3,"Farmacia comunale"],[9.18,-6.3,5.49,5.46,"Dispensario"],[-11.46,-10.24,11.46,3.94,"Scala"],[-10.55,-15.62,5.12,5.38,"Ufficio"],[-5.43,-15.62,5.43,5.38,"Spogliatoio"],[0,-10.24,6.8,3.94,"Laboratorio"],[0,-15.4,3.35,5.16,"Dispensa"],[3.35,-15.4,3.45,5.16,"Servizi"],[6.8,-11.86,6.69,5.56,"Magazzino"],[6.8,-15.33,6.69,3.47,"Ufficio di turno"]]],["1",3.65,[[-11.46,-6.3,7.36,6.3,"Soggiorno sud"],[-4.1,-6.3,7.24,6.3,"Sala da pranzo"],[3.14,-6.3,6.04,6.3,"Ingresso"],[9.18,-6.3,5.49,5.46,"Camera"],[-11.46,-10.24,11.46,3.94,"Pianerottolo"],[-10.55,-15.62,5.12,5.38,"Bagno privato"],[-5.43,-15.62,5.43,5.38,"Camera doppia"],[0,-10.24,6.8,3.94,"Cucina"],[0,-15.4,3.35,5.16,"Lavanderia"],[3.35,-15.4,3.45,5.16,"Bagno"],[6.8,-11.86,6.69,5.56,"Studio"],[6.8,-15.33,6.69,3.47,"Guardaroba"]]],["2",7.3,[[-11.46,-6.3,7.36,6.3,"Camera sud"],[-4.1,-6.3,7.24,6.3,"Soggiorno"],[3.14,-6.3,6.04,6.3,"Studio"],[9.18,-6.3,5.49,5.46,"Guardaroba"],[-11.46,-10.24,11.46,3.94,"Scala"],[-10.55,-15.62,5.12,5.38,"Lavanderia"],[-5.43,-15.62,5.43,5.38,"Camera privata"],[0,-10.24,6.8,3.94,"Cucina"],[0,-15.4,3.35,5.16,"Bagno"],[3.35,-15.4,3.45,5.16,"Ripostiglio"],[6.8,-11.86,6.69,5.56,"Biblioteca"],[6.8,-15.33,6.69,3.47,"Camera ospiti"]]]]
const flights=[[0,1,-9.58,-8.3,7.41],[1,2,-9.58,-8.3,7.41]]
const outline=site.anchors.map(([x,z])=>[c*(x-35.55)+s*(z-56),c*(z-56)-s*(x-35.55)])
const walls=[]
function partition(x,a,b,gap,vertical=true){
  for(const [l,h] of [[a,gap-1],[gap+1,b]])if(h>l)walls.push(vertical?[x,(l+h)/2,.18,h-l]:[(l+h)/2,x,h-l,.18])
}
partition(-4.1,-6.3,0,-2.1)
partition(3.14,-6.3,0,-2.1)
partition(9.18,-6.3,-.29,-3)
partition(-6.3,-11.46,-4.1,-10.34,false)
partition(-6.3,-4.1,3.14,-2.72,false)
partition(-6.3,3.14,9.18,5.17,false)
partition(-10.24,-10.55,-5.43,-8.11,false)
partition(-10.24,-5.43,0,-3,false)
partition(-10.24,0,3.35,1.6,false)
partition(-10.24,3.35,6.8,5.13,false)
partition(-11.86,6.8,13.49,10,false)
partition(-5.43,-15.62,-10.24,-13)
partition(0,-15.62,-6.3,-8.16)
partition(3.35,-15.4,-10.24,-12.6)
partition(6.8,-15.35,-6.3,-9)
const doors=[[0,0],[-8,0],[5.18,0]]
const shell=[]
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(doors.every(([p,q])=>Math.hypot(a-p,b-q)>1.47))shell.push([a,b,.57,.51])
  }
})
const furniture=[[.37,-3.86,4.5,.96],[.46,-5.84,4.42,.52],[-6.74,-4.53,4.18,.86],[7.6,-3.45,1.29,3.63],[12.92,-3.27,1.83,2.48],
 [-9.35,-13.65,1.69,2.45],[-2.43,-14.18,2.12,1.95],[3.16,-8.28,2.6,.95],[1.52,-14.19,1.74,1.08],[5.53,-14.05,1.11,1.24],[11.91,-9,1,3.72],[8.25,-13.59,1.27,1.73]]
function layout({room,entry,block}){
  for(const [x,z] of doors)entry(x,z,2.16)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const f of [...walls,...shell])block(...f)


  for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===8)houses.add(h)
  // Fit the south doorway independently, returning to a flat stair landing.
  const grade={bank:0}
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,(T,root)=>draw(T,root,grade))
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=3
    adapt(h.campusArt,frame,grade)
  }
}
function rise(x,z,grade){
  const clamp=t=>Math.max(0,Math.min(1,t))
  return grade.bank*clamp((-x-4.1)/2.5)*clamp((z+5.8)/5.6)
}
function adapt(art,frame,grade){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+35.55,Z=b+56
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
    for(const [k,[id,h,rs]] of levels.entries())if(Math.abs(h+(k?0:rise(x,z,grade))-y)<1.15){
      const r=rs.find(([l,t,w,d])=>x>=l-.001&&x<=l+w+.001&&z>=t-.001&&z<=t+d+.001)
      if(r)return [k,h+(k?0:rise(x,z,grade)),r[4]]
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
    const bank=h.doors.find(d=>Math.abs(local(d.x,d.z)[0]+8)<.1)
    if(bank){
      bank.y=kit.ground(bank.x,bank.z)+.05
      grade.bank=bank.y-floor
    }
    const {offset,store,solid}=kit
    oy=offset?.y??0
    if(!store||!offset)return
    function hit(x,z,w,d,y,t,kind='roof',extra={}){
      store.add(solid(offset.x+X+c*x-s*z,offset.z+Z+s*x+c*z,w/2,d/2,-Math.atan2(s,c),
        oy+floor+y-t,oy+floor+y,kind,{noGrip:true,...extra}))
    }
    for(const f of [...walls,...shell])hit(...f,11.4,14,'smooth')

    for(const [x,z] of doors)hit(x,z,2.4,.26,11.4,8,'smooth')
    for(const [k,[id,y,rs]] of levels.entries()){
      for(const f of furniture)if(rs.some(([l,t,w,d])=>f[0]>=l&&f[0]<=l+w&&f[1]>=t&&f[1]<=t+d))hit(...f,y+1+(k?0:rise(f[0],f[1],grade)),1,'smooth')
      slabs(k,(x,z,w,d)=>{
        if(k||x>=-4.1||z<=-6.3)hit(x,z,w,d,y,.22,'roof')
        else hit(x,z,w,d,rise(x,z,grade),.28,'roof',{stair:true,sampleTop:(u,v)=>{
          const [a,b]=local(u-offset.x,v-offset.z)
          return oy+floor+rise(a,b,grade)
        }})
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
  for(const [x,z,w,d] of levels[k][2]){
    const cut=flights.find(([lo,hi,a,b])=>hi===k&&a>=x&&a<x+w&&b>=z&&b<z+d)
    if(!cut){
      if(!k&&x< -4.1&&z===-6.3){
        for(let i=0;i<15;i++)for(let j=0;j<16;j++)add(x+w*(i+.5)/15,z+d*(j+.5)/16,w/15,d/16)
      }else add(x+w/2,z+d/2,w,d)
      continue
    }
    const [,,a,b,len]=cut
    for(const [l,t,r,v] of [[x,z,a,z+d],[a+len,z,x+w,z+d],[a,z,a+len,b-1.05],[a,b+1.05,a+len,z+d]])
      if(r>l&&v>t)add((r+l)/2,(v+t)/2,r-l,v-t)
  }
}
function draw(T,root,grade){


  let seed=404
  const parts=[],p=new T.Object3D()
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const tile=[0x955338,0x9f5e42,0xaf704f,0x965337],cream=0xdcc29c,stone=0xc3ae92,wood=0x613924
  function box(x,y,z,w,h,d,tint,roll=0,yaw=0,pitch=0){
    p.position.set(x,y+(y<1.6?rise(x,z,grade):0),z);p.rotation.set(pitch,yaw,roll,'YXZ')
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
    const edges=i===2?[0,2.92,4.4,8.88,12.17,17.11,L]:Array.from({length:Math.ceil(L/4.2)+1},(_,j)=>L*j/Math.ceil(L/4.2))
    span(0,L,11.04,.85,.42,stone)
    span(0,L,11.25,.17,.88,wood)
    for(let j=0;j<L;j+=.28)span(j,j+.26,11.37,.133,.91,pick(tile))
    for(let j=1;j<edges.length;j++){
      const l=edges[j-1],r=edges[j],t=(l+r)/2
      for(let k=0;k<3;k++){
        const gate=!k&&i===2&&[1,3,5].includes(j),y=k*3.65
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
        win.position.set(a,y+(high+low)/2,b);win.rotation.y=yaw;win.userData.glass=true;root.add(win)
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
      const n=Math.ceil(w/.61),m=Math.ceil(d/.62)
      for(let j=0;j<n;j++)for(let l=0;l<m;l++)box(x-w/2+(j+.5)*w/n,y-.027,z-d/2+(l+.5)*d/m,w/n-.01,.054,d/m-.01,pick(k?tile:[0x927457,0x866d52,0xa2815e,0x9b8065]))
      if((k||x>=-4.1||z<=-6.3)&&(z> -6.3||z< -10.24))for(let j=0;j<n;j+=2)box(x-w/2+(j+.5)*w/n,y+3.33,z,.17,.22,d,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      if(!k&&!j){
        box(x,.42,z,w,.84,d,0x543745)
        box(x,.717,z+.49,w,.094,.04,0xb187dc)
        for(let n=0;n<12;n++){
          const a=x-2.035+n*.37,tint=[0xf6da8c,0xe8ae9d,0x804f3c,0x9dab57,0xf9efd3,0xb57657][n%6]
          box(a,.863,z,.36,.105,.72,0xb9bbba)
          for(let m=0;m<7;m++)box(a,.935+.035*rnd(),z-.28+m*.092,.31,.093,.095,tint,rnd()*.2)
          box(a,1.13,z-.21,.014,.35,.048,cream,0,0,.23)
          box(a,1.29,z-.17,.19,.079,.033,ivory)
        }
        for(const q of [-1,0,1])box(x+2.21*q,1.13,z+.45,.045,.63,.045,stone)
        const pane=new T.Mesh(new T.BoxGeometry(w,.61,.025),glass)
        pane.userData.glass=true;pane.position.set(x,1.12,z+.451);root.add(pane)
        box(x,1.45,z+.35,w,.035,.31,0xaccacb)
        continue
      }
      if(!k&&j===1){
        box(x,1.48,z,w,2.96,.26,wood)
        for(let m=0;m<3;m++){
          box(x,1.02+m*.64,z+.23,w,.054,.51,0x643b22)
          for(let n=0;n<19;n++){
            const a=x-1.95+n*.217,col=pick([0xb594ce,0xd98689,0xf5efe2,0x9677b8])
            for(let t=0;t<9;t++)box(a,1.09+m*.64+t*.051,z+.29,.132,.048,.123,t%2?col:ivory)
          }
        }
        continue
      }
      if(!k&&(j===3||j===4||j===10)){
        for(let h=0;h<5;h++){
          box(x,.29+h*.47,z,w,.079,d,0xcaa98e)
          for(let b=0;b<10;b++)box(x,.48+h*.47,z+d*(b-4.5)/10,w*.68,.31,d*.081,pick([ivory,cream,0x8eaea8,0x698579]))
        }
        continue
      }
      box(x,y+.43,z,w,.86,d,wood)
      box(x,y+.89,z,w+.05,.09,d+.05,k?cream:stone)
      if(k&&[4,5,6,11].includes(j))box(x,y+1.04,z-d*.27,w*.79,.21,d*.33,ivory)
      else for(let l=0;l<4;l++)box(x+(l-1.5)*w*.225,y+1.027,z,.13,.206,.19,pick(tile))
    }
  }
  // Small photographs in violet, saffron and white frames on the brick return.
  for(let j=0;j<4;j++)for(let k=0;k<3;k++){
    const z=-5.76+j*.65,y=1.1+k*.54+(j%2)*.11
    box(-3.985,y,z,.047,.46,.6,pick([0x765083,0xd89d32,ivory]))
    box(-3.954,y,z,.02,.39,.535,0x9cb4b0)
    for(let a=0;a<5;a++)box(-3.936,y-.085,z+.093*(a-2),.014,.12+.19*rnd(),.081,pick(lime))
  }
  for(const [x,w,h] of [[6.77,.52,.16],[6.77,.16,.52]])box(x,2.69,.39,w,h,.16,0x499362)
  if(typeof document!=='undefined'){
    for(const [x,y,z,label] of [[0,3.11,.44,'GELATERIA DONDOLI'],[-8,3.11,.42,'INTESA SANPAOLO'],[5.18,3.11,.42,'FARMACIA'],[.45,2.93,-5.37,'Zafferano di San Gimignano']]){
      const cv=document.createElement('canvas');cv.width=920;cv.height=150
      const g=cv.getContext('2d');g.fillStyle=x===0?'#583456':'#44382e';g.fillRect(0,0,920,150)
      g.fillStyle='#ffebbf';g.font='bold 67px serif';g.textAlign='center';g.fillText(label,460,98,876)
      const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
      const sign=new T.Mesh(new T.PlaneGeometry(3.84,.59),new T.MeshBasicMaterial({map:tex}))
      sign.position.set(x,y,z);root.add(sign)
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
