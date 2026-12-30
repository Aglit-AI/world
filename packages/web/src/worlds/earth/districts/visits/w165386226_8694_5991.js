// Bel Soggiorno, 21 en-suite rooms per the hotel. One host includes the shops further south.
// Room numbers, allocation across the upper decks and commercial boundaries inferred.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const c=-.0702,s=Math.sqrt(1-c*c)
const site={id:'w165386226',name:'Hotel Bel Soggiorno',height:11.38,origin:[43.4678131,11.04293975,c,s],shift:[-20.05,271.4],anchors:[[-23.04,313.84],[-18.71,252.3],[-16.54,242.33],[-11.34,242.77],[-12.21,248.4],[-8.31,248.83],[-9.61,253.17],[-0.51,254.9],[-2.67,261.83],[3.83,263.57],[2.09,272.24],[-0.51,272.24],[-1.37,277.87],[-7.88,277],[-9.57,283.5],[-4.84,284.8],[-7.88,296.07],[-10.91,301.27],[-15.68,325.11],[-13.51,325.54],[-14.38,328.58],[-23.04,326.41]],
 source:'https://hotelbelsoggiorno.it/camere-hotel-san-gimignano/'}
const levels=[["PT",0,[[-18,-11.28,22.6,5.97,"Scala"],[4.6,-11.28,7.4,5.97,"Corridoio"],[-10,-21.9,9.2,5.31,"Sala colazioni panoramica"],[-0.8,-19.03,5.32,2.44,"Buffet"],[-23.25,-8.81,5.25,8.15,"Laboratorio"],[-29,-6.18,5.75,4.8,"Dispensa"],[12,-8.61,6,3.3,"Passaggio"],[18,-13.58,5.68,13.58,"Bottega"],[23.68,-11.08,5.26,11.08,"Magazzino"],[28.94,-9.75,10,9.75,"Alimentari"],[38.94,-8,7.84,7.65,"Mangius"],[46.78,-8.1,8.23,7.23,"La Cacioteca"],[-18,-5.31,6,5.31,"Cantina"],[-12,-5.31,8,5.31,"Ristorante Bel Soggiorno"],[-4,-5.31,8,5.31,"Ricevimento"],[4,-5.31,7,5.31,"Salotto"],[11,-5.31,7,5.31,"Direzione"],[-17.88,-16.59,7.88,5.62,"Cucina"],[-10,-16.59,14.6,5.62,"Sala panoramica"],[12,-13.92,6,5.31,"Servizi"]]],["1",3.65,[[-0.9900000000000019,-16.5,1.96,2.11,"Bagno 110"],[-6.59,-16.5,1.96,2.11,"Bagno 109"],[-12.19,-16.5,1.96,2.11,"Bagno 108"],[-17.79,-16.5,1.96,2.11,"Bagno 107"],[12.09,-5.22,1.96,2.11,"Bagno 106"],[6.09,-5.22,1.96,2.11,"Bagno 105"],[0.09,-5.22,1.96,2.11,"Bagno 104"],[-5.91,-5.22,1.96,2.11,"Bagno 103"],[-11.91,-5.22,1.96,2.11,"Bagno 102"],[-17.91,-5.22,1.96,2.11,"Bagno 101"],[-18,-11.28,22.6,5.97,"Scala"],[4.6,-11.28,7.4,5.97,"Corridoio"],[-10,-21.9,9.2,5.31,"Sala di lettura"],[-0.8,-19.03,5.32,2.44,"Terrazza"],[-23.25,-8.81,5.25,8.15,"Camera di servizio"],[-29,-6.18,5.75,4.8,"Lavanderia"],[12,-8.61,6,3.3,"Passaggio"],[18,-13.58,5.68,13.58,"Appartamento"],[23.68,-11.08,5.26,11.08,"Soggiorno"],[28.94,-9.75,10,9.75,"Camera"],[38.94,-8,7.84,7.65,"Cucina"],[46.78,-8.1,8.23,7.23,"Studio"],[-18,-5.31,6,5.31,"Camera 101"],[-12,-5.31,6,5.31,"Camera 102"],[-6,-5.31,6,5.31,"Camera 103"],[0,-5.31,6,5.31,"Camera 104"],[6,-5.31,6,5.31,"Camera 105"],[12,-5.31,6,5.31,"Camera 106"],[-17.88,-16.59,5.6,5.31,"Camera 107"],[-12.28,-16.59,5.6,5.31,"Camera 108"],[-6.68,-16.59,5.6,5.31,"Camera 109"],[-1.0800000000000018,-16.59,5.6,5.31,"Camera 110"],[12,-13.92,6,5.31,"Guardaroba"]]],["2",7.3,[[12.09,-13.83,1.96,2.11,"Bagno 211"],[-0.9900000000000019,-16.5,1.96,2.11,"Bagno 210"],[-6.59,-16.5,1.96,2.11,"Bagno 209"],[-12.19,-16.5,1.96,2.11,"Bagno 208"],[-17.79,-16.5,1.96,2.11,"Bagno 207"],[12.09,-5.22,1.96,2.11,"Bagno 206"],[6.09,-5.22,1.96,2.11,"Bagno 205"],[0.09,-5.22,1.96,2.11,"Bagno 204"],[-5.91,-5.22,1.96,2.11,"Bagno 203"],[-11.91,-5.22,1.96,2.11,"Bagno 202"],[-17.91,-5.22,1.96,2.11,"Bagno 201"],[-18,-11.28,22.6,5.97,"Scala"],[4.6,-11.28,7.4,5.97,"Corridoio"],[-10,-21.9,9.2,5.31,"Sala di lettura"],[-0.8,-19.03,5.32,2.44,"Terrazza"],[-23.25,-8.81,5.25,8.15,"Camera di servizio"],[-29,-6.18,5.75,4.8,"Lavanderia"],[12,-8.61,6,3.3,"Passaggio"],[18,-13.58,5.68,13.58,"Appartamento"],[23.68,-11.08,5.26,11.08,"Soggiorno"],[28.94,-9.75,10,9.75,"Camera"],[38.94,-8,7.84,7.65,"Cucina"],[46.78,-8.1,8.23,7.23,"Studio"],[-18,-5.31,6,5.31,"Camera 201"],[-12,-5.31,6,5.31,"Camera 202"],[-6,-5.31,6,5.31,"Camera 203"],[0,-5.31,6,5.31,"Camera 204"],[6,-5.31,6,5.31,"Camera 205"],[12,-5.31,6,5.31,"Camera 206"],[-17.88,-16.59,5.6,5.31,"Camera 207"],[-12.28,-16.59,5.6,5.31,"Camera 208"],[-6.68,-16.59,5.6,5.31,"Camera 209"],[-1.0800000000000018,-16.59,5.6,5.31,"Camera 210"],[12,-13.92,6,5.31,"Camera 211"]]]]
const beds=[[-18,-5.31,6,5.31],[-12,-5.31,6,5.31],[-6,-5.31,6,5.31],[0,-5.31,6,5.31],[6,-5.31,6,5.31],[12,-5.31,6,5.31],[-17.88,-16.59,5.6,5.31],[-12.28,-16.59,5.6,5.31],[-6.68,-16.59,5.6,5.31],[-1.0800000000000018,-16.59,5.6,5.31],[12,-13.92,6,5.31]]
const flights=[[0,1,-3.62,-8.51,7.11],[1,2,-3.62,-8.51,7.11]]
const outline=site.anchors.map(([x,z])=>[c*(x+20.05)+s*(z-271.4),c*(z-271.4)-s*(x+20.05)])
const walls=[[-17.71,-12.55,.21,2.33]]
for(const x of [-18,18,23.68,28.94,38.94,46.78]){
  const depth=x<19?11:x<29?10:8
  walls.push([x,-2.48,.21,4.88],[x,-(depth+7.08)/2,.21,depth-7.08])
}
const partitions=[[],[],[]],fixtures=[[],[],[]]
partitions[0].push([-4,-1.3,.22,2.6],[4,-1.3,.22,2.6])
const entrances=[0,-7.58,40.63,48.97]
for(const k of [1,2]){
  for(const x of [21.4,26.25,34,41.27,50.41])fixtures[k].push([x,-2.58,1.88,2.03])
  const W=partitions[k]
  for(const [i,[x,z,w,d]] of beds.entries()){
    const rear=i>=6,edge=rear?z+d:z
    W.push([x,z+d/2,.17,d],[x+1.42,edge,2.84,.16],[x+w-.38,edge,.76,.16])
    if(i===5||i===9||i===10)W.push([x+w,z+d/2,.17,d])
    if(k===1&&i===10)continue
    W.push([x+2.04,z+1.13,.14,2.26],[x+.33,z+2.2,.66,.14])
    fixtures[k].push([x+w-.99,z+2.66,1.68,2.07],[x+.63,z+.54,.84,.79])
  }
}
fixtures[0]=[[-2.43,-2.31,1.28,2.49],[2.61,-1.45,1.69,.72],[-14,-14.83,4.3,.99],[1.35,-18.04,4.61,.99]]
for(const x of [-8.06,-4.81,-1.67])for(const z of [-20.34,-14.57])fixtures[0].push([x,z,1.6,1.48])
for(const x of [-10,-5.52,42.88,44.86,51.68])fixtures[0].push([x,-2.19,1.25,2.56])
const shell=[]
outline.forEach(([x,z],i)=>{
 const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.54)
 for(let j=0;j<n;j++){
   const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
   if((i!==0&&i!==21)||!entrances.some(t=>Math.abs(a-t)<1.41))shell.push([a,b,.57,.48])
 }
})
function layout({entry,room,block}){
 for(const x of entrances)entry(x,x>43?-.46:0,x>43?1.84:1.96)
 for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
 for(const f of [...walls,...shell])block(...f)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===22)houses.add(h)
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,draw)
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=3
    adapt(h.campusArt,frame)
  }
}
function adapt(art,frame){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a-20.05,Z=b+271.4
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
    if(feet()>2&&z>-.72&&z<.35&&entrances.some(t=>Math.abs(x-t)<1.46))return true
    const k=Math.max(0,Math.min(2,Math.round(feet()/3.65)))
    if([...partitions[k],...fixtures[k]].some(([l,t,w,d])=>Math.abs(x-l)<w/2&&Math.abs(z-t)<d/2))return true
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
    for(const x of entrances)hit(x,x>43?-.49:-.1,2.4,.26,11.3,7.9,'smooth')
    for(const [k,[id,y,rs]] of levels.entries()){
      for(const f of fixtures[k])hit(...f,y+1,1,'smooth')
      for(const f of partitions[k])hit(...f,y+3.65,3.65,'smooth')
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
  for(const [x,z,w,d] of levels[k][2].filter(r=>!r[4].startsWith("Bagno "))){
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
    const segments=i===0?[0,3.84,7.86,11.54,15.56,19.54,23.55,27.54,31.54,35.54,40.55,44.55,48.13,52.13,56.55,L]:i===21?[0,4.08,8.06,L]:Array.from({length:Math.ceil(L/4.45)+1},(_,j)=>j*L/Math.ceil(L/4.45))
    for(let b=1;b<segments.length;b++){
      const left=segments[b-1],right=segments[b],mid=(left+right)/2
      for(let k=0;k<3;k++){
        const y=k*3.65,gate=!k&&(i===0||i===21)&&entrances.some(t=>Math.abs(at(mid,0)[0]-t)<.25)
        if(!k&&[9,11].includes(i)){
          span(left,right,.21,.42,.41,stone)
          span(left,right,3.3,.7,.39,cream)
          span(left,left+.13,1.71,2.66,.22,wood)
          span(right-.13,right,1.71,2.66,.22,wood)
          const [u,v]=at(mid,0),view=new T.Mesh(new T.BoxGeometry(right-left,2.54,.033),glass)
          view.userData.glass=true;view.name='panorama-'+i+'-'+b;view.position.set(u,1.69,v);view.rotation.y=yaw;root.add(view)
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
          const [u,v]=at(mid,.29)
          arch(u,y+2.48,v,1.1,.157,yaw)
          continue
        }
        span(a,t,y+.53,1.06,.38,cream)
        span(a-.16,t+.16,y+1.02,.134,.63,stone)
        span(mid-.038,mid+.038,y+1.9,1.71,.23,wood)
        span(a,t,y+1.94,.055,.21,wood)
        const [p,q]=at(mid,0),m=new T.Mesh(new T.BoxGeometry(w,1.72,.028),glass)
        m.rotation.y=yaw;m.name='belsoggiorno-'+i+'-'+b+'-'+k;m.userData.glass=true;m.position.set(p,y+1.89,q);root.add(m)
      }
    }
  })
  const cap=new T.Mesh(new T.ShapeGeometry(new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))),new T.MeshStandardMaterial({color:0x975336,side:T.DoubleSide}))
  cap.rotation.x=-Math.PI/2;cap.position.y=11.2;root.add(cap)
  for(const [x,z,w,d] of walls)box(x,5.45,z,w,10.9,d,cream)
  for(const [k,[id,y,rs]] of levels.entries()){
    slabs(k,(x,z,w,d)=>{
      box(x,y-.113,z,w,.21,d,0xbda181)
      const n=Math.ceil(w/1.14),m=Math.ceil(d/.78)
      for(let j=0;j<n;j++)for(let l=0;l<m;l++)box(x-w/2+(j+.5)*w/n,y-.027,z-d/2+(l+.5)*d/m,w/n-.01,.054,d/m-.01,pick(k?[0xb48967,0xbf9570,0xba926e]:tile))
      if(!k&&(z> -5.29||z< -11.32))for(let j=0;j<n;j+=2)box(x-w/2+(j+.5)*w/n,y+3.33,z,.17,.22,d,wood)
    })

    for(const [x,z,w,d] of partitions[k])box(x,y+1.79,z,w,3.59,d,0xefe1ca)
    if(k)for(const [i,[l,t,W]] of beds.entries()){
      if(k===1&&i===10)continue
      const x=l+W-.99,z=t+2.66
      box(x,y+.27,z,1.72,.48,2.1,0x635044)
      box(x,y+.58,z,1.76,.229,2.11,0xfaeee1)
      for(const sign of [-1,1]){
        box(x+sign*.415,y+.78,z-.739,.748,.187,.405,0xfff5ed)
        for(let j=0;j<4;j++)box(x+sign*.461,y+.65+j*.297,z-1.08,.904,.284,.14,i%2?0x8f7b6e:0x635b59)
        box(x+sign*.719,y+1.41,z-.957,.167,.249,.148,0xffd490)
      }
      box(x,y+1.86,z-1.079,1.88,.042,.121,0xffdfb0)
      box(x-.17,y+.699,z+.631,1.42,.032,.37,0x998f86)
      for(let j=0;j<5;j++)for(let n=0;n<5;n++)box(l+.276+j*.383,y+.008,t+.291+n*.406,.372,.016,.396,0xe9e4d9)
      box(l+.63,y+.43,t+.54,.84,.86,.79,0xd3cbbc)
      box(l+.63,y+.91,t+.54,.91,.142,.823,0xf6f1e6)
      box(l+.63,y+.982,t+.54,.61,.021,.41,0xbfcfd1)
      box(l+.63,y+1.74,t+.163,.85,.99,.04,0xa1aeb0)
      box(l+1.61,y+.226,t+1.14,.51,.45,.68,0xf9f3e9)
      box(l+1.61,y+.53,t+.89,.51,.66,.21,0xf4f0ed)
    }
  }
  for(const [j,[x,z,w,d]] of fixtures[0].entries()){
    if(j>=4&&j<10){
      box(x,.42,z,.19,.84,.19,wood)
      box(x,.84,z,w,.118,d,wood)
      for(const t of [-1,1]){
        box(x,.905,z+t*.398,1.19,.021,.448,0xb3916b)
        box(x,.944,z+t*.392,.41,.052,.361,0xfff4d8)
        for(let n=0;n<4;n++)box(x+(n-1.5)*.082,.998,z+t*.383,.075,.082,.12,n===0?0xbb3622:0xebac46,n*.26)
        box(x+.411,1.07,z+t*.298,.104,.259,.104,0xde8928)
        box(x-.421,1.015,z+t*.398,.136,.163,.136,0xf5eedf)
        box(x,.45,z+t*.926,.5,.087,.46,wood)
        box(x,.755,z+t*1.137,.482,.66,.087,wood)
      }
    }else{
      box(x,.441,z,w,.88,d,wood)
      box(x,.932,z,w+.125,.124,d+.125,stone)
      for(let j=0;j<7;j++)box(x+(j-3)*w/8,1.134,z,.107,.28,.14,pick([0x354c32,0x99593e,0xbb8737]))
    }
  }
  for(const x of entrances){
    for(let j=0;j<9;j++)for(let k=0;k<5;k++)box(x+(j-4)*.314,-.071,k*.241+(x>43?-.41:0),.311,.131,.236,stone)
    for(const t of [-1,1]){
      box(x+t*1.42,.2,.4,.46,.53,.46,0xa85534)
      for(let j=0;j<35;j++){
        const u=rnd()*6.28,r=.38*rnd()
        box(x+t*1.42+r*Math.cos(u),.62+rnd()*.51,.4+r*Math.sin(u),.13,.265,.143,pick([0x3e5e32,0x667445,0x688645]),u)
      }
    }
  }
  if(typeof document!=='undefined'){
    for(const [x,name] of [[0,'HOTEL BEL SOGGIORNO'],[-7.58,'RISTORANTE'],[40.63,'MANGIUS'],[48.97,'LA CACIOTECA']]){
      const cv=document.createElement('canvas');cv.width=768;cv.height=111
      const ctx=cv.getContext('2d')
      ctx.fillStyle='#382b24';ctx.fillRect(0,0,768,111)
      ctx.textAlign='center';ctx.fillStyle='#ffdda8';ctx.font='bold 53px serif';ctx.fillText(name,384,75)
      const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
      const board=new T.Mesh(new T.PlaneGeometry(3.25,.49),new T.MeshBasicMaterial({map:tex}))
      board.position.set(x,3.19,x>43?.12:.52);root.add(board)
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

  for(const k of [1,2]){
    for(let j=0;j<3;j++)for(const x of [21.4,26.25,34,41.27,50.41]){
      box(x,k*3.65+.4,-1.9-j*.68,1.88,.75,.657,j===2?0x807261:0x94705a)
      box(x,k*3.65+.835,-1.9-j*.68,1.89,.14,.654,cream)
    }
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
