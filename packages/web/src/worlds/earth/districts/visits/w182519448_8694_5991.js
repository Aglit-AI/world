// Via Berignano 23. Restaurant plan, service and upper rooms inferred.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const c=.1577,s=Math.sqrt(1-c*c)
const site={id:'w182519448',name:'Osteria Baccano',height:11.39,origin:[43.4678131,11.04293975,c,s],shift:[-55.06,193.4],anchors:[[-43.85,200.29],[-51.22,201.16],[-51.22,204.19],[-53.82,204.63],[-53.82,201.16],[-57.28,179.49],[-49.48,177.76],[-49.05,178.62],[-47.31,178.19],[-46.45,182.52],[-40.38,181.66],[-41.25,177.32],[-37.35,177.76],[-37.35,182.52],[-38.65,182.52],[-37.78,186.86],[-36.05,185.99],[-35.18,190.32],[-41.68,191.19],[-40.81,195.52],[-44.71,195.96]],
 source:'https://www.baccanosangimignano.it/'}
const levels=[["PT",0,[[-5.6,-4.55,11.28,4.55,"Sala del pianoforte"],[-5.6,-9.82,11.28,5.27,"Scala"],[5.68,-9.82,2.46,7.25,"Guardaroba"],[5.68,-2.57,5.4,2.57,"Ingresso di servizio"],[-13.63,-5.96,8.03,5.96,"Sala delle volte"],[-13.63,-9.82,3.83,3.86,"Bagno accessibile"],[-9.8,-9.82,4.2,3.86,"Antibagno"],[-9.16,-13.5,13.18,3.68,"Cucina"],[-9.16,-17.82,5.5,4.32,"Dispensa"],[-3.66,-19.73,3.45,6.23,"Lavaggio"],[-13,-19.11,3.84,2.74,"Spogliatoio"]]],["1",3.65,[[-5.6,-4.55,11.28,4.55,"Sala privata"],[-5.6,-9.82,11.28,5.27,"Scala"],[5.68,-9.82,2.46,7.25,"Ripostiglio"],[5.68,-2.57,5.4,2.57,"Loggia"],[-13.63,-5.96,8.03,5.96,"Sala del frantoio"],[-13.63,-9.82,3.83,3.86,"Bagno"],[-9.8,-9.82,4.2,3.86,"Disimpegno"],[-9.16,-13.5,13.18,3.68,"Studio"],[-9.16,-17.82,5.5,4.32,"Archivio"],[-3.66,-19.73,3.45,6.23,"Guardaroba"],[-13,-19.11,3.84,2.74,"Deposito"]]],["2",7.3,[[-5.6,-4.55,11.28,4.55,"Soggiorno"],[-5.6,-9.82,11.28,5.27,"Scala"],[5.68,-9.82,2.46,7.25,"Guardaroba"],[5.68,-2.57,5.4,2.57,"Terrazza"],[-13.63,-5.96,8.03,5.96,"Camera doppia"],[-13.63,-9.82,3.83,3.86,"Bagno"],[-9.8,-9.82,4.2,3.86,"Disimpegno"],[-9.16,-13.5,13.18,3.68,"Cucina"],[-9.16,-17.82,5.5,4.32,"Camera"],[-3.66,-19.73,3.45,6.23,"Lavanderia"],[-13,-19.11,3.84,2.74,"Studio"]]]]
const flights=[[0,1,-3.37,-7.28,6.67],[1,2,-3.37,-7.28,6.67]]
const outline=site.anchors.map(([x,z])=>[c*(x+55.06)+s*(z-193.4),c*(z-193.4)-s*(x+55.06)])
const walls=[[-5.6,-.75,.21,1.5],[-5.6,-6.78,.21,6.08],[5.68,-1.54,.21,3.08],[5.68,-7.52,.21,4.6],[-11.55,-5.96,4.16,.2],[-6.44,-5.96,1.68,.2],[-9.8,-6.46,.17,1],[-9.8,-9.25,.17,1.14],[-5.6,-9.82,7.1,.21],[1.93,-9.82,4.27,.21],[-7.98,-13.5,2.36,.2],[-4.06,-13.5,2,.2],[-3.66,-15.7,.19,4.4],[-9.16,-16.73,.16,.75]]
const shell=[]
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(i!==4||Math.abs(a)>1.38)shell.push([a,b,.57,.51])
  }
})

const furniture=[[3.22,-2.27,1.9,2.27],[-3.61,-1.19,1.39,1.2],[-3.61,-3.88,1.39,1.2],[-7.64,-1.18,1.39,1.2],[-7.64,-4.47,1.39,1.2],[-11.2,-1.28,1.39,1.2],[-11.2,-4.47,1.39,1.2],[-12.48,-8.29,.82,1.01],[2.85,-11.67,1.1,3.12],[-8.07,-11.8,.91,2.98],[-1,-17.58,.93,3.21]]
function layout({room,entry,block}){
  entry(0,0,2.16)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const f of [...walls,...shell])block(...f)
  for(const x of [-3.27,3.27])block(x,.93,1.54,1.34,1)
  for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===21)houses.add(h)
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,draw)
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=3
    adapt(h.campusArt,frame)
  }
}
function adapt(art,frame){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a-55.06,Z=b+193.4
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
    for(const f of [...walls,...shell])hit(...f,11.3,14,'smooth')
    for(const x of [-3.27,3.27])hit(x,.93,1.54,1.34,1,1,'smooth')
    hit(0,-.1,2.4,.26,11.3,7.9,'smooth')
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
    span(0,L,-1.03,2.07,.47,stone)
    span(-.13,L+.13,10.96,.24,.89,wood)
    // Keep the 5 mm seam allowance inside the ends and consume every seeded tint.
    for(let j=0;j<L;j+=.37){
      const start=Math.max(j,.0025),end=Math.min(j+.33,L-.0025),tint=pick(tile)
      if(end<=start)continue
      span(start,end,11.145,.15,1,tint)
    }
    if(i===4)for(let j=0;j<18;j++)for(let t=0;t<39;t++){
      const u=t*.557+(j%2)*.23
      if(Math.abs(u+.27-7.86)<1.42||[1.49,4.44,11.475,14.73,17.7,20.5].some(n=>Math.abs(u+.27-n)<.85&&j>=5&&j<=13))continue
      span(u,u+.543,j*.2+.1,.191,.063,pick([0xb59977,0xc5ac90,0xb29883,0xb79570]),.217)
    }
    const segments=i===4?[0,2.98,5.89,9.83,13.12,16.34,19.06,L]:Array.from({length:Math.ceil(L/4.45)+1},(_,j)=>j*L/Math.ceil(L/4.45))
    for(let b=1;b<segments.length;b++){
      const left=segments[b-1],right=segments[b],mid=(left+right)/2
      for(let k=0;k<3;k++){
        const y=k*3.65,gate=i===4&&b===3&&!k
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
        m.rotation.y=yaw;m.name='Baccano-'+i+'-'+b+'-'+k;m.userData.glass=true;m.position.set(p,y+1.89,q);root.add(m)
      }
    }
  })
  const cap=new T.Mesh(new T.ShapeGeometry(new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))),new T.MeshStandardMaterial({color:0x975336,side:T.DoubleSide}))
  cap.rotation.x=-Math.PI/2;cap.position.y=11.2;root.add(cap)
  for(const [x,z,w,d] of walls)box(x,5.45,z,w,10.9,d,cream)
  for(const [k,[id,y,rs]] of levels.entries()){
    slabs(k,(x,z,w,d)=>{
      box(x,y-.113,z,w,.21,d,0xbda181)
      const n=Math.ceil(w/.83),m=Math.ceil(d/.62)
      for(let j=0;j<n;j++)for(let l=0;l<m;l++)box(x-w/2+(j+.5)*w/n,y-.027,z-d/2+(l+.5)*d/m,w/n-.01,.054,d/m-.01,pick(k?tile:[0x927457,0x866d52,0xa2815e,0x9b8065]))
      if(z> -4.54||z< -8.91)for(let j=0;j<n;j+=2)box(x-w/2+(j+.5)*w/n,y+3.33,z,.17,.22,d,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      if(!k&&j===0){
        // White baby grand with curved case, brass hinge, keys and padded bench.
        for(const dx of [-.66,.66])for(const dz of [-.38,.46])box(x+dx,.37,z+dz,.094,.74,.094,ivory)
        for(let i=0;i<26;i++){
          const len=.83+.51*Math.cos((i/25)*Math.PI)
          box(x-.75+i*.06,.85,z-.57+len/2,.062,.31,len,ivory)
          box(x-.75+i*.06,1.07,z-.57+len/2,.062,.059,len,ivory,.0,0,.18)
        }
        box(x,.797,z-.64,1.6,.12,.32,0x312123)
        for(let i=0;i<52;i++){
          box(x-.74+i*.029,.869,z-.68,.027,.044,.23,0xfffbef)
          if(![2,6].includes(i%7))box(x-.725+i*.029,.902,z-.625,.016,.037,.12,0x201919)
        }
        box(x,.51,z-1.05,.76,.14,.32,0x83393b)
        for(const u of [-.27,.27])box(x+u,.24,z-1.05,.065,.48,.22,ivory)
        continue
      }
      if(!k&&j>0&&j<=6){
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
      if(k===2&&j>=2&&j<=5){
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
  // Brick vault over two connected dining rooms, with alternating joints.
  for(let i=0;i<18;i++)for(let j=0;j<24;j++){
    const angle=(j+.5)*Math.PI/24
    box(-13.5+(i+.5)*.994,2.16+1.22*Math.sin(angle),-2.85+2.75*Math.cos(angle),.984,.11,.36,pick([0xab7050,0xba8059,0xca906d,0x996346]),0,0,Math.atan2(-1.22*Math.cos(angle),2.75*Math.sin(angle)))
  }
  for(const x of [-5.6,-12.98])arch(x,1.97,-2.62,1.1,.19,Math.PI/2)
  for(let i=0;i<4;i++){
    const x=-12+i*1.85
    box(x,1.88,-.24,1.1,1.46,.073,wood)
    box(x,1.88,-.29,.986,1.34,.04,ivory)
    for(let j=0;j<8;j++)box(x+.22*Math.cos(j),1.5+j*.1,-.329,.319,.095,.017,pick([oxblood,stone,wood]),j*.5)
  }
  for(const x of [-3.27,3.27]){
    box(x,.82,.93,.88,.064,.73,0x45372e)
    box(x,1.37,.93,.068,2.74,.068,wood)
    const shade=new T.Mesh(new T.ConeGeometry(1.24,.47,8),new T.MeshStandardMaterial({color:0xfff1d5,side:T.DoubleSide}))
    shade.position.set(x,2.49,.93);shade.scale.z=.69;root.add(shade)
    for(const q of [-1,1])chair(x+q*.62,.93,q,0x39322f)
  }
  for(let i=0;i<36;i++)for(let j=0;j<10;j++){
    const z=.16+j*.164
    box(-5.84+i*.326+.163*(j%2),-.044-z*.016,z,.321,.081,.157,pick([0xc56841,0xc97247,0xa95736]))
  }
  for(const sign of [-1,1])box(sign*1.16,1.32,.264,.122,2.64,.13,oxblood)
  for(let j=0;j<31;j++){
    const x=(j-15)*.074,h=.65*Math.sqrt(1-x*x/1.28)
    box(x,2.56+h/2,.292,.076,h+.14,.114,oxblood)
  }
  if(typeof document!=='undefined'){
    const cv=document.createElement('canvas');cv.width=768;cv.height=152
    const ctx=cv.getContext('2d');ctx.fillStyle='#601f2b';ctx.fillRect(0,0,768,152)
    ctx.fillStyle='#fed889';ctx.font='bold 56px serif';ctx.textAlign='center';ctx.fillText('OSTERIA BACCANO',384,99)
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
    const board=new T.Mesh(new T.PlaneGeometry(2.17,.42),new T.MeshBasicMaterial({map:tex}))
    board.position.set(0,2.84,.483);root.add(board)
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
