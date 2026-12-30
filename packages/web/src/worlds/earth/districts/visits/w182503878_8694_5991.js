// Museo di Arte Sacra. OSM w182503878 only. Piazza Pecori elevation from Commons
// San gimignano corte del duomo 05. Two storeys per museum. Room allocation inferred.
// Original low-relief studies after the St Fina reliquary and the museum crucifix.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const c=-.09,s=Math.sqrt(1-c*c)
const site={id:'w182503878',name:'Museo di Arte Sacra',height:9.58,
 origin:[43.4678131,11.04293975,c,s],shift:[-11.43,24.75],anchors:[[-6.14,39.07],[-12.64,38.2],[-10.48,13.93],[-5.28,14.36],[-6.58,25.63],[-4.84,25.63]],
 source:'https://www.duomosangimignano.it/museo.htm'}
const levels=[["PT",0,[[-10.8,-4.95,4.25,4.95,"Biglietteria"],[-6.55,-4.95,5.6,4.95,"Sala degli argenti"],[-0.95,-4.95,1.35,4.95,"Passaggio"],[0.4,-3.47,9.67,3.47,"Sculture lignee"],[0.4,-6.52,9.67,3.05,"Scala"],[10.07,-6.52,3.5,6.52,"Deposito"]]],["1",4.33,[[-10.8,-4.95,4.25,4.95,"Studio di restauro"],[-6.55,-4.95,5.6,4.95,"Madonna della Rosa"],[-0.95,-4.95,1.35,4.95,"Galleria"],[0.4,-3.47,9.67,3.47,"Codici miniati"],[0.4,-6.52,9.67,3.05,"Scala"],[10.07,-6.52,3.5,6.52,"Tessuti liturgici"]]]]
const flights=[[0,1,1.81,-4.91,7.5]]
const walls=[[-6.55,-.62,.21,1.24],[-6.55,-4.12,.21,1.65],[10.07,-.53,.21,1.06],[10.07,-3.28,.21,.7]]
const shell=[[-10.67,-2.48,.31,4.96],[13.39,-3.26,.31,6.52],[-5.23,-4.84,11.24,.26],[6.91,-6.39,13.13,.26],[.43,-5.72,.25,1.72],
  [-7.79,-.17,6,.34],[0,-.17,5.62,.34],[9.17,-.17,8.76,.34]]
const furniture=[[-9.33,-2.41,1.21,3.21],[-3.71,-4.07,3.71,.94],[.15,-.91,2.74,.69],[6.91,-.84,2.92,.61],[12.36,-3.59,1.05,3.23]]
function layout({room,entry,block}){
  for(const x of [-3.8,3.8])entry(x,0,1.98)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const f of [...walls,...shell])block(...f)
  for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===6)houses.add(h)
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,draw)
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=2
    adapt(h.campusArt,frame)
  }
}
function adapt(art,frame){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a-11.43,Z=b+24.75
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
    if(feet()>2&&z>-.17&&z<.3&&Math.abs(Math.abs(x)-3.8)<1.05)return true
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
    for(const f of [...walls,...shell])hit(...f,8.9,13,'smooth')
    for(const gate of [-3.8,3.8])hit(gate,-.1,2.1,.26,9,6,'smooth')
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
  const gold=0xd4a34c,umber=0x7b422c,blue=0x334f6e,red=0x9a3e2b
  const rock=[0xb29b79,0xba9f7f,0xc0a987,0x9e896a,0xb29b81,0xb59e7f]
  const glass=new T.MeshBasicMaterial({color:0xa6c3d1,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  function pane(x,y,z,w,h,id){
    const m=new T.Mesh(new T.BoxGeometry(w,h,.027),glass)
    m.position.set(x,y,z);m.name=site.id+'-'+id;m.userData.glass=true;root.add(m)
  }
  for(const [x,z,w,d] of [...walls,...shell.slice(0,5)])box(x,3.48,z,w,10.35,d,cream)
  const windows=[[-3.8,1.99,0,2.31],[3.8,1.99,0,2.31],[0,1.23,1.17,2.56],
    [-3.8,1.26,5.46,6.52],[0,1.26,5.46,6.52],[3.8,1.26,5.46,6.52]]
  for(let j=-8;j<43;j++){
    const y=.203*(j+.5)
    let spans=[[-10.85,13.54]]
    for(const [x,w,lo,hi] of windows){
      if(y<lo||y>=hi+w/2)continue
      const r=Math.sqrt(w*w/4-Math.max(0,y-hi)**2)
      spans=spans.flatMap(([l,t])=>[[l,Math.min(x-r,t)],[Math.max(x+r,l),t]].filter(([a,b])=>b>a))
    }
    for(const [l,t] of spans)for(let x=l;x<t;){
      const w=Math.min(.28+rnd()*.49,t-x)
      box(x+w/2,y,-.156,w+.001,.205,.341+rnd()*.076,pick(rock))
      x+=w
    }
  }
  for(const [i,[x,w,lo,hi]] of windows.entries()){
    arch(x,hi,.012,w/2,.173)
    for(const d of [-1,1])box(x+d*(w/2+.08),(hi+lo)/2,.01,.162,hi-lo,.38,stone)
    if(!lo){
      for(const d of [-1,1]){
        box(x+d*.96,1.31,-.73,.132,2.62,1.23,wood)
        for(let k=0;k<6;k++)box(x+d*.876,1.23,-.18-k*.202,.063,2.4,.19,umber)
        for(const y of [.24,1.96])box(x+d*.835,y,-.73,.065,.087,1.23,0x39281d)
      }
      continue
    }
    pane(x,(lo+hi+w/2)/2,-.16,w,hi+w/2-lo,'corte-'+i)
    box(x,lo,-.12,w+.42,.172,.54,stone)
    for(let k=-3;k<=3;k++){
      const t=k*w/8,h=hi-lo+Math.sqrt(w*w/4-t*t)
      box(x+t,lo+h/2,.044,.043,h,.053,0x473228)
    }
    for(let k=0;k<6;k++){
      const h=lo+.17+k*.27
      box(x,h,.06,2*Math.sqrt(w*w/4-Math.max(0,h-hi)**2),.04,.044,0x3b2a20)
    }
  }
  for(const [x,w,d] of [[-5.2,11.3,5.07],[6.98,13.14,6.54]]){
    box(x,8.47,-d/2,w,.46,d+.68,wood)
    const n=Math.ceil(w/.25)
    for(let j=0;j<n;j++)for(const t of [-1,1]){
      const i=.1295+j*(w-.259)/(n-1)
      box(x-w/2+i,9.1,-d/2+t*d/4,.254,.17,d*.61,pick(tile),0,0,t*.36)
      box(x-w/2+i,9.68,-d/2,.259,.191,.255,pick(tile))
    }
  }
  for(const [k,[id,y,rs]] of levels.entries()){
    slabs(k,(x,z,w,d)=>{
      box(x,y-.123,z,w,.217,d,0xcbbba7)
      const n=Math.ceil(w/.44),m=Math.ceil(d/.31)
      for(let i=0;i<n;i++)for(let j=0;j<m;j++)
        box(x-w/2+(i+.5)*w/n,y-.036,z-d/2+(j+.5)*d/m,w/n-.009,.072,d/m-.008,pick(tile))
      if(k)for(let t=0;t<w;t+=.93)box(x-w/2+t,y+3.71,z,.19,.26,d,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      box(x,y+.43,z,w,.86,d,wood)
      box(x,y+.91,z,w+.09,.117,d+.09,stone)
      if(j===1||j===2||j===3){
        for(const t of [-1,1]){
          box(x,y+1.37,z+t*d*.45,w,.035,.032,gold)
          pane(x,y+1.234,z+t*d*.47,w,.55,id+'-case-'+j+'-'+t)
        }
        for(let i=-2;i<=2;i++){
          const u=x+i*w/5
          if(k){
            box(u,1+y,z,.42,.06,.316,0xe9c995,.05)
            for(let l=-2;l<=2;l++)box(u,1.038+y,z+l*.044,.24,.012,.017,l===2?red:wood)
          }else{
            for(const [h,t,b] of [[1,.064,.17],[1.11,.18,.056],[1.24,.12,.21],[1.31,.037,.238]])
              box(u,y+h,z,b,t,b,i%2?0xa6aeb0:gold)
          }
        }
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
  function round(x,y,z,r,col){
    for(let i=0;i<13;i++){
      const h=(i-6)*2*r/13
      box(x,y+h,z,2*Math.sqrt(r*r-h*h),2*r/13+.001,.018,col)
    }
  }
  function figure(x,y,z,s,robe,cloak){
    round(x,y+.83*s,z,.223*s,gold)
    box(x,y+.31*s,z+.019,.313*s,.791*s,.022,robe)
    for(let i=-3;i<=3;i++){
      const a=i*.075
      box(x+i*.05*s,y+.26*s,z+.04,.047*s,.71*s,.02,i<0?cloak:robe,a)
      box(x+i*.05*s,y+.21*s,z+.053,.009*s,.54*s,.012,0xe9c47f,a)
    }
    round(x,y+.825*s,z+.06,.142*s,wood);round(x,y+.802*s,z+.08,.108*s,0xd7966a)
    for(const t of [-1,1]){
      box(x+t*.041*s,y+.827*s,z+.096,.036*s,.012*s,.009,wood)
      box(x+t*.129*s,y+.475*s,z+.092,.068*s,.31*s,.025,cloak,-t*.67)
    }
    box(x,y+.761*s,z+.099,.058*s,.011*s,.009,red)
  }
  for(const y of [1.52,5.84]){
    box(-3.78,y+.85,-4.61,3.55,2.52,.083,wood)
    for(let i=-2;i<=2;i++){
      const x=-3.78+i*.681
      box(x,y+.85,-4.55,.665,2.4,.07,gold)
      box(x,y+.85,-4.506,.592,2.26,.052,i%2?blue:umber)
      arch(x,y+1.62,-4.53,.231,.062)
      const pair=Math.abs(i)===2
      for(let k=0;k<(pair?2:1);k++)figure(x,y+.026+k*1.05,-4.45,pair?.88:1.49,i%2?red:blue,i%2?0x884334:0xb16b35)
    }
  }
  box(9.86,2.09,-6.15,.17,3.15,.15,wood);box(9.86,2.97,-6.15,2.41,.17,.15,wood)
  for(let j=0;j<13;j++)for(let t=0;t<5;t++)box(-5.98+j*.375,-.074,.14+t*.3,.371,.144,.292,pick(tile))
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
