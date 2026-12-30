// Via Costarella 3. Model town and tower section from the museum galleries.
// Miniature arrangement, building section, studio and private rooms inferred.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const s=.18804,c=Math.sqrt(1-s*s)
const site={id:'w182516922',name:'San Gimignano 1300',height:8.41,origin:[43.4678131,11.04293975,c,s],shift:[-21.25,61.155],anchors:[[-33.01,50.34],[-12.64,54.67],[-14.38,62.47],[-34.75,58.57]],
 source:'https://www.sangimignano1300.com/esposizione.html'}
const levels=[["PT",0,[[-13.6,-4.25,3.54,4.25,"Laboratorio"],[-13.6,-8,3.54,3.75,"Deposito"],[-10.06,-8,7.84,8,"San Gimignano in miniatura"],[-2.22,-4.47,4.54,4.47,"San Gimignano 1300"],[2.32,-4.47,4.44,4.47,"Dentro la torre"],[-2.22,-8,8.98,3.53,"Scala"]]],["1",3.65,[[-13.6,-4.25,3.54,4.25,"Camera privata"],[-13.6,-8,3.54,3.75,"Guardaroba"],[-10.06,-8,7.84,8,"Atelier delle torri"],[-2.22,-4.47,4.54,4.47,"Galleria"],[2.32,-4.47,4.44,4.47,"Studio"],[-2.22,-8,8.98,3.53,"Pianerottolo"]]]]
const flights=[[0,1,-.62,-6.18,5.73]]
const outline=site.anchors.map(([x,z])=>[c*(x+21.25)+s*(z-61.155),c*(z-61.155)-s*(x+21.25)])
const walls=[[-10.06,-5.86,.17,4.28],[-10.06,-.85,.17,1.7],[-12.99,-4.25,1.22,.16],[-10.65,-4.25,1.18,.16],[-2.22,-.75,.24,1.5],[-2.22,-5.87,.24,4.26],[2.32,-.48,.18,.96],[2.32,-4.01,.18,.92]]
const doors=[[0,0]]
const shell=[]
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(doors.every(([p,q])=>Math.hypot(a-p,b-q)>1.47))shell.push([a,b,.57,.51])
  }
})
const furniture=[[-6.25,-4.14,4.64,3.4],[5.62,-2.35,1.35,1.29],[-12.68,-2.3,1.01,2.45],[-11.85,-7.22,2.43,.85],[1.56,-.81,.72,.62],[-8.42,-7.49,2.46,.48]]
function layout({room,entry,block}){
  for(const [x,z] of doors)entry(x,z,2.16)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const f of [...walls,...shell])block(...f)


  for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if([4,6].includes(h.rim?.[0]?.length))houses.add(h)
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,(T,root)=>draw(T,root))
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=2
    adapt(h.campusArt,frame)
  }
}
function adapt(art,frame){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a-21.25,Z=b+61.155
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
    if(feet()>2&&doors.some(([a,b])=>Math.abs(x-a)<1.48&&Math.abs(z-b)<.4))return true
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
    for(const f of [...walls,...shell])hit(...f,8.6,12,'smooth')

    for(const [x,z] of doors)hit(x,z,2.4,.26,8.6,5.2,'smooth')
    for(const [k,[id,y,rs]] of levels.entries()){
      for(const f of furniture)if(rs.some(([l,t,w,d])=>f[0]>=l&&f[0]<=l+w&&f[1]>=t&&f[1]<=t+d))hit(...f,y+1,1,'smooth')
      slabs(k,(x,z,w,d)=>{
        hit(x,z,w,d,y,.22,'roof')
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
      add(x+w/2,z+d/2,w,d)
      continue
    }
    const [,,a,b,len]=cut
    for(const [l,t,r,v] of [[x,z,a,z+d],[a+len,z,x+w,z+d],[a,z,a+len,b-1.05],[a,b+1.05,a+len,z+d]])
      if(r>l&&v>t)add((r+l)/2,(v+t)/2,r-l,v-t)
  }
}
function draw(T,root){


  let seed=1300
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
    const edges=i===2?[0,4.9,9.09,13.1,17,L]:Array.from({length:Math.ceil(L/4.5)+1},(_,j)=>L*j/Math.ceil(L/4.5))
    span(0,L,7.66,.85,.42,stone)
    span(0,L,8.11,.17,.88,wood)
    for(let j=0;j<L;j+=.28)span(j,j+.26,8.23,.133,.91,pick(tile))
    for(let j=1;j<edges.length;j++){
      const l=edges[j-1],r=edges[j],t=(l+r)/2
      for(let k=0;k<2;k++){
        const gate=!k&&i===2&&j===2,y=k*3.65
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
  cap.rotation.x=-Math.PI/2;cap.position.y=8.18;root.add(cap)
  for(const [x,z,w,d] of walls)box(x,3.66,z,w,7.32,d,cream)
  for(const [k,[id,y,rs]] of levels.entries()){
    slabs(k,(x,z,w,d)=>{
      box(x,y-.145,z,w,.28,d,0xbda181)
      const n=Math.ceil(w/.61),m=Math.ceil(d/.62)
      for(let j=0;j<n;j++)for(let l=0;l<m;l++)box(x-w/2+(j+.5)*w/n,y-.027,z-d/2+(l+.5)*d/m,w/n-.01,.054,d/m-.01,pick(k?tile:[0x927457,0x866d52,0xa2815e,0x9b8065]))
      if(z> -4.46)for(let j=0;j<n;j+=2)box(x-w/2+(j+.5)*w/n,y+3.33,z,.17,.22,d,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      if(j===0){
        box(x,y+.41,z,w,.82,d,0x613b27)
        for(const q of [-1,1])box(x,y+.42,z+q*1.7,w-.18,.62,.05,0x996a43)
        box(x,y+.846,z,w+.09,.083,d+.09,0xb88961)
        if(k){
          for(let t=0;t<12;t++)box(x-1.97+t*.35,y+1.13,z,.25,.46,.46,pick(tile))
          for(let t=0;t<4;t++)chair(x-1.68+t*1.12,z+1.94,1,wood)
          continue
        }
        // Two crooked streets meet at a small square with a stone well.
        for(let a=-8;a<=8;a++)for(let b=-6;b<=6;b++){
          if(Math.abs(a)<2&&Math.abs(b)<2||b===Math.round(Math.sin(a*.55))||a===Math.round(b*.48))continue
          const u=x+a*.249,v=z+b*.237
          const tower=[[2,2],[3,2],[-4,-4],[-2,1],[-5,5],[7,-1],[5,3],[-7,-2],[0,4],[6,-5]].some(([p,q])=>a===p&&b===q)
          const h=tower ? .54+rnd()*.46:.091+.13*rnd()
          box(u,.89+h/2,v,.207,h,.19,pick(lime))
          if(tower){
            for(let f=0;f<4;f++){
              box(u,.98+f*h/4,v+.097,.033,.046,.008,0x412b21)
              box(u+.106,.98+f*h/4,v,.009,.046,.032,0x402722)
              box(u-.081+f*.054,.91+h,v-.084,.029,.052,.034,cream)
            }
            box(u,.89+h,v,.23,.026,.217,cream)
          }else for(const q of [-1,1])box(u,.91+h,v+q*.054,.233,.023,.123,pick(tile),0,0,.36*q)
        }
        for(let n=0;n<8;n++)box(x+.097*Math.sin(n*.7854),.945,z+.097*Math.cos(n*.7854),.081,.111,.042,cream,0,n*.7854)
        for(let n=0;n<6;n++)box(x-2.1+n*.84,2.99,z,.14,.16,.142,0xf0e4c7)
        continue
      }
      if(!k&&j===1){
        // Section with alternating timber landings and ladders.
        box(x+.55,1.46,z,.15,2.92,1.24,stone)
        box(x,1.46,z-.56,1.17,2.92,.12,cream)
        for(let t=0;t<4;t++){
          const h=.13+t*.682,q=t%2?-1:1
          box(x,h,z,1.14,.074,.95,wood)
          for(const v of [-.106,.106])box(x,h+.34,z+.12+v,.027,.78,.027,wood,.52*q)
          for(let l=0;l<6;l++)box(x+q*(.17-.061*l),h+.065+l*.11,z+.12,.021,.024,.234,0x96663b)
        }
        continue
      }
      box(x,y+.41,z,w,.82,d,wood)
      box(x,y+.86,z,w+.03,.11,d+.04,k&&j===2?ivory:0x9d754b)
      if(k&&j===2)box(x,y+1,z-.82,.84,.17,.42,cream)
      else for(let t=0;t<6;t++)box(x-w*.38+t*w*.15,y+1,z,.091,.19,.157,pick(tile))
    }
  }
  arch(-2.22,1.81,-2.62,1.09,.17,Math.PI/2)
  if(typeof document!=='undefined'){
    for(const [x,y,z,lines] of [[0,3.06,.37,['SAN GIMIGNANO 1300']],[-6.3,2.27,-7.72,['La città delle belle torri','San Gimignano in miniatura']],[4.68,2.77,-.33,['Dentro la torre','Scale e solai in legno']]]){
      const cv=document.createElement('canvas');cv.width=960;cv.height=196
      const g=cv.getContext('2d');g.fillStyle='#4e2b20';g.fillRect(0,0,960,196)
      g.strokeStyle='#c99e55';g.lineWidth=5;g.strokeRect(9,9,942,178)
      g.fillStyle='#ffe7b5';g.textAlign='center'
      lines.forEach((l,i)=>{g.font=i?'42px serif':'bold 62px serif';g.fillText(l,480,lines.length===1?118:87+i*61,907)})
      const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
      const panel=new T.Mesh(new T.PlaneGeometry(3.51,.711),new T.MeshBasicMaterial({map:tex}))
      panel.position.set(x,y,z);if(z===-.33)panel.rotation.y=Math.PI
      root.add(panel)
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
