// Via San Giovanni 82. Inferred interior and address match, see survey.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const c=0.0542,s=-Math.sqrt(1-c*c)
const site={id:'w182519449',name:'Museo della Pena di Morte',height:11.39,origin:[43.4678131,11.04293975,c,s],shift:[-23.30,234.58],anchors:[[-23.48,209.83],[-23.04,229.76],[-23.91,245.8],[-29.98,245.37],[-29.55,240.16],[-43.41,239.73],[-43.85,244.5],[-55.12,244.5],[-54.68,229.76],[-47.31,228.9],[-47.31,230.63],[-37.35,230.63],[-37.35,225.43],[-44.71,225.43],[-44.28,216.33],[-42.11,216.33],[-42.55,202.89],[-43.85,200.29],[-39.51,199.86],[-38.65,211.56]],
 source:'https://www.torturemuseum.it/musei-permanenti/san-gimignano/'}
const levels=[["PT",0,[[-11,-5.7,5.2,5.7,"Biglietteria"],[-5.8,-4.55,10.3,4.55,"Ingresso"],[-5.8,-5.7,10.3,1.15,"Passaggio"],[-5.8,-9,10.3,3.3,"Scala"],[-5.8,-14,8.3,5,"Incisioni"],[4.5,-14,8,12.45,"Sala delle leggi"],[12.5,-14,9.5,12.45,"Galleria della riforma"],[2.5,-14,2,5,"Andito"],[8.6,-21.37,8.4,7.37,"Biblioteca"],[17,-19.3,5,5.3,"Archivio"],[22,-19.3,8.5,2.4,"Deposito"],[-5.8,-19.5,8.3,5.5,"Guardaroba"],[-11,-25,13.5,5.5,"Laboratorio"],[-11,-30.9,6.7,5.9,"Servizi"],[-4.3,-30.9,6.8,5.9,"Spogliatoio"]]],["1",3.65,[[-11,-5.7,5.2,5.7,"Ufficio"],[-5.8,-4.55,10.3,4.55,"Sala di lettura"],[-5.8,-5.7,10.3,1.15,"Corridoio"],[-5.8,-9,10.3,3.3,"Scala"],[-5.8,-14,8.3,5,"Documenti"],[4.5,-14,8,12.45,"Sala toscana"],[12.5,-14,9.5,12.45,"Stampe"],[2.5,-14,2,5,"Disimpegno"],[8.6,-21.37,8.4,7.37,"Studio"],[17,-19.3,5,5.3,"Direzione"],[22,-19.3,8.5,2.4,"Ripostiglio"],[-5.8,-19.5,8.3,5.5,"Archivio"],[-11,-25,13.5,5.5,"Restauro"],[-11,-30.9,6.7,5.9,"Bagno"],[-4.3,-30.9,6.8,5.9,"Sala del personale"]]],["2",7.3,[[-11,-5.7,5.2,5.7,"Salotto"],[-5.8,-4.55,10.3,4.55,"Soggiorno"],[-5.8,-5.7,10.3,1.15,"Passaggio"],[-5.8,-9,10.3,3.3,"Scala"],[-5.8,-14,8.3,5,"Cucina"],[4.5,-14,8,12.45,"Camera"],[12.5,-14,9.5,12.45,"Camera doppia"],[2.5,-14,2,5,"Anticamera"],[8.6,-21.37,8.4,7.37,"Studio"],[17,-19.3,5,5.3,"Biblioteca privata"],[22,-19.3,8.5,2.4,"Soffitta"],[-5.8,-19.5,8.3,5.5,"Lavanderia"],[-11,-25,13.5,5.5,"Sala da pranzo"],[-11,-30.9,6.7,5.9,"Bagno"],[-4.3,-30.9,6.8,5.9,"Guardaroba"]]]]
const flights=[[0,1,-3.37,-7.28,6.67],[1,2,-3.37,-7.28,6.67]]
const outline=site.anchors.map(([x,z])=>[c*(x+23.30)+s*(z-234.58),c*(z-234.58)-s*(x+23.30)])
const walls=[[-5.8,-1.75,.2,3.5],[-5.8,-7.25,.2,3],[12.5,-3.8,.22,4.5],[12.5,-11.2,.22,5.6],[-3.22,-14,5.16,.18],[2,-14,1,.18],[11.24,-14,5.28,.18],[19,-14,6,.18],[-8.9,-25,4.2,.17],[-3.45,-25,2.9,.17],[1.2,-25,2.6,.17],[-4.3,-28,.17,6],[-8.9,-19.5,4.2,.2],[-.55,-19.5,6.1,.2]]
const shell=[]
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(i!==1||Math.abs(a)>1.38)shell.push([a,b,.57,.51])
  }
})

// Ground-floor timber returns at the existing gate.
const returns=[-1,1].map(side=>[side*1.08,-.62,.185,1.14])
const furniture=[[-3.68,-2.31,1.04,3],[3.28,-2.31,1.04,3],[-9,-2.1,1.5,2],[7.46,-5,2,2.5],[18,-5,2,2.5],[12,-18,2,2],[-8,-22,1,2],[-1,-29,1,1]]
function layout({room,entry,block}){
  entry(0,0,2.16)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const f of [...walls,...shell])block(...f)
  for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===20)houses.add(h)
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,draw)
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=3
    adapt(h.campusArt,frame)
  }
}
function adapt(art,frame){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a-23.30,Z=b+234.58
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
    if(feet()<2.7&&returns.some(([a,b,w,d])=>Math.abs(x-a)<=w/2&&Math.abs(z-b)<=d/2))return true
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
    for(const f of returns)hit(...f,2.7,2.7,'smooth')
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
  const lime=[0xb1987b,0xb6a389,0xad9478,0xb4a287]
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
    const segments=i===1?[0,2.89,6.78,11.42,L]:Array.from({length:Math.ceil(L/4.45)+1},(_,j)=>j*L/Math.ceil(L/4.45))
    for(let b=1;b<segments.length;b++){
      const left=segments[b-1],right=segments[b],mid=(left+right)/2
      for(let k=0;k<3;k++){
        const y=k*3.65,gate=i===1&&b===2&&!k
        if(i===1&&!k&&(b===1||b===3)){
          span(left,right,1.825,3.65,.38,stone)
          const colors=[0x977e61,0xb19672,0xc1a77f,0xb59d7c,0x9b8467]
          for(let row=0;row<12;row++){
            const count=4+row%2
            const len=(right-left)/count
            for(let j=0;j<count;j++){
              span(left+j*len+.009,left+(j+1)*len-.009,.15+row*.304,.292,.054,pick(colors),.207)
            }
          }
          continue
        }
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
        m.rotation.y=yaw;m.name='Pena82-'+i+'-'+b+'-'+k;m.userData.glass=true;m.position.set(p,y+1.89,q);root.add(m)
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
      if(z> -4.54||z< -8.91)for(let j=0;j<n;j+=2)box(x-w/2+(j+.5)*w/n,y+3.33,z,.17,.22,d,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      box(x,y+.39,z,w,.75,d,wood)
      if(!k&&j<2){
        box(x,.8,z,w,.09,d,0xb9b6ad)
        const pane=new T.Mesh(new T.BoxGeometry(w,.68,d),glass)
        pane.name='Banco '+j;pane.userData.glass=true;pane.position.set(x,1.19,z);root.add(pane)
      }else if(k&&j>=2&&j<=5){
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
  // A sequence of stone ribs over the visitor route, with iron screens and red-backed exhibits.
  for(const z of [-.47,-2.16,-3.84]){
    for(let i=0;i<26;i++){
      const a=(i+.5)*Math.PI/26
      box(2.95*Math.cos(a),2.22+1.06*Math.sin(a),z,.21,.36,.22,pick([stone,cream,0xb09a76]),a)
    }
  }
  for(const x of [-3.68,3.28]){
    box(x,.82,-2.31,1.05,.105,3,0x802d29)
    for(let i=0;i<14;i++)box(x+Math.sign(x)*.43,1.82,-3.75+i*.22,.042,2,.032,0x342b23)
    for(let i=0;i<7;i++)box(x+Math.sign(x)*.43,1+i*.27,-2.31,.04,.038,3,0x342b23)
    for(let i=0;i<3;i++){
      const Z=-3.26+i*.95
      box(x,1.15,Z,.63,.09,.74,wood,Math.sign(x)*.34)
      box(x,1.215,Z,.56,.028,.65,0xf8eac3,Math.sign(x)*.34)
      for(let j=0;j<9;j++)box(x,1.236,Z-.25+j*.06,.39,.01,.009,0x785440,Math.sign(x)*.34)
    }
  }
  const framed=(x,y,z,lines,width)=>{
    const cv=document.createElement('canvas');cv.width=1024;cv.height=448
    const q=cv.getContext('2d')
    q.fillStyle='#723532';q.fillRect(0,0,1024,448);q.strokeStyle='#edc887';q.lineWidth=7;q.strokeRect(19,19,986,410)
    q.textAlign='center';q.fillStyle='#ffecc3';q.font='bold 55px serif'
    lines.forEach((line,j)=>q.fillText(line,512,105+84*j,940))
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
    const panel=new T.Mesh(new T.PlaneGeometry(width,width*448/1024),new T.MeshBasicMaterial({map:tex}))
    panel.position.set(x,y,z);root.add(panel)
  }
  if(typeof document!=='undefined'){
    framed(-3.77,1.74,.32,['TOSCANA','30 NOVEMBRE 1786','Pietro Leopoldo abolisce','la pena di morte'],2.89)
    framed(3.34,1.74,.32,['MUSEO','DELLA PENA DI MORTE','Via San Giovanni','82'],2.67)
  }
  if(typeof document!=='undefined'){
    const cv=document.createElement('canvas');cv.width=768;cv.height=152
    const ctx=cv.getContext('2d');ctx.fillStyle='#31261c';ctx.fillRect(0,0,768,152)
    ctx.fillStyle='#fed889';ctx.font='bold 56px serif';ctx.textAlign='center';ctx.fillText('MUSEO',384,99)
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
    const board=new T.Mesh(new T.PlaneGeometry(2.63,.51),new T.MeshBasicMaterial({map:tex}))
    board.position.set(0,2.94,.483);root.add(board)
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
