// Madonna dei Lumi, west remnant. Inferred interior behind the surviving arcade.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const c=.124,s=-Math.sqrt(1-c*c)
const site={id:'w1202967355',name:'Madonna dei Lumi',height:14.1,origin:[43.4678131,11.04293975,c,s],shift:[-28.9,335.08],anchors:[[-28.25,329.88],[-29.55,340.28],[-34.31,340.28],[-34.31,329.44]],
 source:'https://www.hmdb.org/m.asp?m=282736'}
const levels=[["PT",0,[[-5.22,-2.33,3.48,2.33,"Gelateria"],[-1.74,-2.33,4,2.33,"Bar dei Combattenti"],[2.26,-2.33,3,2.33,"Caffetteria"],[-4.7,-4.69,9.95,2.36,"Scala della navata"],[1,-5.46,4.25,0.77,"Ripostiglio"]]],["1",3.65,[[-5.22,-2.33,3.48,2.33,"Altare dei Lumi"],[-1.74,-2.33,4,2.33,"Navata laterale"],[2.26,-2.33,3,2.33,"Sagrestia"],[-4.7,-4.69,9.95,2.36,"Ballatoio"],[1,-5.46,4.25,0.77,"Armadio dei paramenti"]]]]
const flights=[[0,1,-3.12,-3.5,6.27]]
const outline=site.anchors.map(([x,z])=>[c*(x+28.9)+s*(z-335.08),c*(z-335.08)-s*(x+28.9)])
const walls=[[2.26,-.38,.18,.76],[2.26,-2.14,.18,.38]]
// Match the two recessed timber jambs and close the gap to the shell.
const shell=[-1,1].flatMap(d=>[[d*1.08,-.62,.185,1.14],[d*1.36,0,.56,.38]])
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(i!==0||Math.abs(a)>1.38)shell.push([a,b,.57,.51])
  }
})

const furniture=[[-3.23,-.61,2.46,.53],[4.16,-.69,1.14,.56]]
function layout({room,entry,block}){
  entry(0,0,2.16)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const f of [...walls,...shell])block(...f)
  for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===4)houses.add(h)
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,draw)
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=2
    adapt(h.campusArt,frame)
  }
}
function adapt(art,frame){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a-28.9,Z=b+335.08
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
    for(let j=0;j<L;j+=.37)span(j,j+.33,11.16,.12,1,pick(tile))
    const segments=i===0?[0,L/3,2*L/3,L]:Array.from({length:Math.ceil(L/4.45)+1},(_,j)=>j*L/Math.ceil(L/4.45))
    for(let b=1;b<segments.length;b++){
      const left=segments[b-1],right=segments[b],mid=(left+right)/2
      for(let k=0;k<3;k++){
        const y=k*3.65,gate=i===0&&b===2&&!k
        if(right-left<2.27||i===6||i===7){span(left,right,y+1.825,3.65,.38,cream);continue}
        const w=gate?2.16:i===0?1.81:1.03,a=mid-w/2,t=mid+w/2
        span(left,a,y+1.825,3.65,.38,pick(lime))
        span(t,right,y+1.825,3.65,.38,pick(lime))
        span(a,t,y+3.19,.92,.38,cream)
        for(const d of [-1,1]){
          const edge=mid+d*w/2
          span(edge-.073,edge+.073,y+(gate?1.37:1.88),gate?2.74:1.73,.48,stone)
          if(!i&&!k&&!gate)span(edge-.054,edge+.054,1.37,2.74,.15,wood);else if(gate)span(edge-.09,edge+.09,y+1.35,2.7,1.14,wood,-.62)
          else{
            const side=edge+d*.29
            span(side-.2,side+.2,y+1.89,1.79,.09,0x495640,.26)
            for(let l=0;l<10;l++)span(side-.18,side+.18,y+1.15+l*.15,.054,.045,0x354232,.32)
          }
        }
        span(a-.17,t+.17,y+2.81,.17,.58,stone)
        if(i===0){
          const [u,v]=at(mid,.29)
          if(k<2){arch(u,y+2.54,v,1.03,.21,yaw);arch(u,y+2.54,v,1.27,.083,yaw)}
          if(k===2){span(a,t,y+1.365,2.73,.38,stone);continue}
          for(const side of [left,right]){span(side-.117,side+.117,y+1.3,2.6,.68,stone);span(side-.21,side+.21,y+2.52,.19,.86,cream);span(side-.19,side+.19,y+.16,.32,.78,stone)}
        }
        if(gate)continue
        span(a,t,y+.53,1.06,.38,cream)
        span(a-.16,t+.16,y+1.02,.134,.63,stone)
        span(mid-.038,mid+.038,y+1.9,1.71,.23,wood)
        span(a,t,y+1.94,.055,.21,wood)
        const [p,q]=at(mid,0),m=new T.Mesh(new T.BoxGeometry(w,1.72,.028),glass)
        m.rotation.y=yaw;m.name='lumi-'+i+'-'+b+'-'+k;m.userData.glass=true;m.position.set(p,y+1.89,q);root.add(m)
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
      for(let j=0;j<n;j++)for(let l=0;l<m;l++)box(x-w/2+(j+.5)*w/n,y-.027,z-d/2+(l+.5)*d/m,w/n-.01,.054,d/m-.01,pick(tile))
      if(k&&z> -2.3)for(let j=0;j<n;j+=2)box(x-w/2+(j+.5)*w/n,y+3.33,z,.17,.22,d,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      box(x,y+.39,z,w,.75,d,wood)
      if(!k&&!j){
        box(x,.819,z,w+.06,.09,d+.08,0x9b9380)
        const pane=new T.Mesh(new T.BoxGeometry(w,.59,d),glass)
        pane.position.set(x,1.17,z);pane.userData.glass=true;pane.name='Vetrina gelati';root.add(pane)
        for(let n=0;n<7;n++){
          const u=x+(n-3)*.336
          box(u,.93,z,.316,.11,.44,0xb3ada1)
          for(let i=0;i<8;i++)box(u+(i%2-.5)*.125,1.019+rnd()*.061,z+(Math.floor(i/2)-1.5)*.091,.143,.15,.115,[0xf1e4b4,0x854f39,0xb5bf6a,0xebac9f,0xc88639,0xeae2ca,0xba5e55][n],rnd()*.46)
        }
        for(const t of [-1,1])box(x+t*w/2,1.15,z,.039,.68,.59,0x998861)
        box(x,1.46,z,w+.08,.048,.62,0x746444)
      }else if(!k){
        box(x,1.14,z,.91,.58,.44,0x883a2e)
        box(x,1.39,z,1,.11,.49,0xc2bdb1)
        for(const t of [-1,1]){
          box(x+t*.248,1.12,z-.266,.103,.156,.15,0x484135)
          box(x+t*.248,.94,z-.26,.157,.14,.166,0xfaf0d9)
        }
      }else if(k&&j>=3&&j<=5){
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
  for(let i=0;i<12;i++)box(-4.22+i*.82,10.41,-2.58,.17,.23,5.1,wood)
  for(const t of [-1,1]){
    box(-3.31+t*.69,12.58,-3.25,.48,2.83,1.48,0x996248)
    box(-3.31,12.58,-3.25+t*.62,1.74,2.83,.29,0xa57954)
    box(-3.31+t*.69,13.8,-3.25,.56,.15,1.77,cream)
  }
  box(-3.31,14.08,-3.25,2.2,.21,1.99,wood)
  for(let j=0;j<12;j++)box(-4.3+j*.18,14.25,-3.25,.17,.15,2.12,pick(tile))
  box(-3.31,13.4,-3.25,.11,1.25,.11,wood)
  for(let j=0;j<7;j++)box(-3.31,13.19-j*.073,-3.25,.32+j*.048,.079,.32+j*.048,0x594834)
  for(const t of [-1,1])arch(-3.31,13.21,-3.25,.46,.19,t*Math.PI/2)
  for(let j=0;j<7;j++){
    box(-4.05+j*.29,4.94,-.78,.069,.59,.069,cream)
    box(-4.05+j*.29,5.27,-.78,.046,.097,.05,0xffac4e)
  }
  for(let j=0;j<9;j++)for(let i=0;i<5;i++)box(-1.52+j*.38,-.06,i*.28,.375,.11,.275,pick([0x998878,0x8d7e69,0xa38f76]))
  // The ground-floor cafe beneath the former church was founded in 1924.
  for(const x of [-3.5,0,3.5])for(let n=0;n<14;n++){
    const a=(n+.5)*Math.PI/14
    box(x+1.066*Math.cos(a),2.47+1.066*Math.sin(a),.434,.214,.225,.165,pick([0xac7658,0xb88364,0x93654a]),a)
  }
  if(typeof document!=='undefined'){
    const cv=document.createElement('canvas');cv.width=768;cv.height=154
    const ctx=cv.getContext('2d')
    ctx.fillStyle='#3b2d26';ctx.fillRect(0,0,768,154)
    ctx.textAlign='center';ctx.fillStyle='#ffe7b6';ctx.font='bold 55px serif'
    ctx.fillText('BAR DEI COMBATTENTI',384,64)
    ctx.font='39px serif';ctx.fillText('Gelateria  ·  dal 1924',384,123)
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
    const board=new T.Mesh(new T.PlaneGeometry(2.49,.49),new T.MeshBasicMaterial({map:tex}))
    board.position.set(0,2.93,.49);root.add(board)
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
