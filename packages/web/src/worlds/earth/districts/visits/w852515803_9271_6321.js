// Dia Tauta, Adrianou 37. © OpenStreetMap contributors w852515803 and n3464832018.
// Restaurant gallery DSC_006011 through DSC_006015. Room divisions and upper functions inferred.
import {mount} from '../tuscanVisit.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
const site={"id":"w852515803","name":"Dia Tauta","anchors":[[3.85,2.54],[-4.62,0.66],[-0.85,-13.93],[2.91,-12.99],[3.85,-16.76],[7.62,-15.82]],"c":0.9762412690631641,"s":0.21668637377080854,"origin":[37.9759079,23.7245186,0.9762412690631641,0.21668637377080854],"shift":[-0.385,1.6],"height":9.14,"source":"https://diatauta.com/en/gallery"}
const {c,s}=site,levels=[["G",0,[[-4,-4.2,8,4.2,"Marble tables"],[-4,-8.35,2.2,4.15,"Music wall"],[-1.8,-8.35,3.6,4.15,"Dining room"],[1.8,-11.1,2.2,6.9,"Stair hall"],[-4,-11.1,5.8,2.75,"Bottle shelves"],[-4,-15,4,3.9,"Cold kitchen"],[0,-15,4,3.9,"Grill"],[0.16,-18.69,3.84,3.69,"Staff room"]]],["1",4.43,[[-4,-4.2,8,4.2,"Adrianou balcony"],[-4,-11.1,5.8,6.9,"Private dining room"],[1.8,-11.1,2.2,6.9,"Upper landing"],[-4,-15,4,3.9,"Office"],[0,-15,4,3.9,"Pantry"],[0.16,-18.69,3.84,3.69,"Linen store"]]]]
const {PI,abs,sin,cos}=Math,sides=[-1,1],steps=[[2.91,0,-3.52,4.43,-9.43,1.77]]
const decks=[[0,-7.5,8,15,0],[2.08,-16.845,3.84,3.69,0],[0,-1.76,8,3.52,4.43],[-1.1,-6.475,5.8,5.91,4.43],
 [0,-12.215,8,5.57,4.43],[2.08,-16.845,3.84,3.69,4.43]]
const walls=[],white=0xf6ecda,brick=0x98553a,green=0x325a49,dark=0x492c1b
function wall(x,z,w,d,b=0,h=8.75,t=white){walls.push([x,z,w,d,b,h,t])}
wall(-3.88,-7.5,.24,15,0,8.75,0xb19676)
wall(3.88,-9.345,.24,18.69)
wall(0,-.12,.75,.24)
for(const q of sides){
 wall(q*3.38,-.12,1.24,.24)
 wall(q*1.57,-.12,2.39,.24,3.11,5.64)
 wall(q*3.39,-11.1,1.22,.17,0,8.75,brick)
 wall(q*.53,-11.1,1.06,.17,0,8.75,brick)
 wall(q*2.02,-14.89,.14,.14)
}
wall(0,-13.04,.14,3.89)
wall(-1.51,-14.91,4.98,.18)
wall(3.54,-14.91,.92,.18)
wall(.25,-16.845,.18,3.69);wall(2.08,-18.59,3.84,.2)
wall(1.84,-6.48,.09,5.92,0,5.36,dark)
wall(2.91,-9.51,1.91,.09,0,4.35,dark)
wall(-2.47,-9.54,2.15,.81,0,1.04,dark)
wall(-3.07,-7.05,.56,2.86,0,2.66,brick)
const tables=[]
for(const y of [0,4.43]){
 for(const x of [-2.47,2.47])tables.push([x,y,-1.86])
 for(const z of [-4.48,-7.41])tables.push([-.81,y,z])
 wall(-2,-13.92,2.41,.77,y,.98,dark);wall(3.27,-13.04,.77,2.06,y,.98,dark)
 wall(2.11,-17.96,2.19,.76,y,.98,dark)
}
for(const [x,y,z] of tables)wall(x,z,1.21,.85,y,.79,dark)
function layout({entry,room}){
 entry(-1.57,0,2.38);entry(1.57,0,2.38)
 for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
}
export function apply(data,frame,key,i,j){
  if(i!==9271||j!==6321)return
  const hosts=new Set(),env={}
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===6)hosts.add(h)
  mount({cells:new Map([[0,{houses:hosts}]])},frame,site,layout,(T,root)=>draw(T,root,env))
  for(const h of hosts)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=2
    adapt(h.campusArt,frame,env)
  }
}
function adapt(a,frame,g){
  const [ax,az]=frame.position(...site.origin.slice(0,2)),X=ax+site.shift[0],Z=az+site.shift[1]
  const local=(x,z)=>[c*(x-X)+s*(z-Z),c*(z-Z)-s*(x-X)]
  const world=(x,z)=>[X+c*x-s*z,Z+s*x+c*z]
  const base=a.interior,render=a.drawElevation,plans=a.plans
  for(const [id,y,rooms] of levels.slice(1))plans.push({...plans[0],id,y,floorLabel:id,doors:[],features:[],footprints:[],
    rooms:rooms.map(([x,z,w,d,name],j)=>({id:site.id+'-'+id+'-'+j,name,x,z,w,d,kind:'hall'}))})
  for(const [k,[x,y,z,h,b]] of steps.entries())for(const n of [k,k+1])plans[n].features.push({id:site.id+'-flight-'+k+'-'+n,name:'Stairs',kind:'stairs',x,z:n===k?z:b,to:[plans[n===k?k+1:k].id]})
  let floor,oy=0
  const feet=()=>(G.player?.pos?.y??floor+oy)-oy-floor
  function deck(x,z,y){
    for(const [k,[u,l,t,h,b,w]] of steps.entries())if(abs(u-x)<w/2&&z<=t&&z>=b){
      const r=(z-t)/(b-t),v=l+r*(h-l)
      if(abs(y-v)<1.13)return [r<.5?k:k+1,v]
    }
    for(const [u,t,w,d,h] of decks)if(abs(x-u)<=w/2&&abs(z-t)<=d/2&&abs(y-h)<1.19)return [h===0?0:h<5?1:2,h]
  }
  a.walkAt=(u,v)=>{
    if(floor==null)return
    const r=deck(...local(u,v),feet())
    if(r)return floor+r[1]
  }
  a.mapAt=(u,v,y)=>{
    const [x,z]=local(u,v),r=deck(x,z,y-.05)
    if(!r)return
    const p=plans[r[0]],room=p.rooms.find(o=>x>=o.x&&x<=o.x+o.w&&z>=o.z&&z<=o.z+o.d)
    return {name:site.name,id:p.id,plans,x,z,room:room?.name??'Stairs',planAngle:Math.atan2(s,c),obstacles:[]}
  }
  a.blockedAt=(u,v)=>{
    const [x,z]=local(u,v),y=feet()
    return walls.some(([l,t,w,d,b,h])=>abs(x-l)<w/2&&abs(z-t)<d/2&&b+h>y+.36&&b<y+1.74)
  }
  a.interior=(house,kit)=>{
    base(house,{...kit,store:null})
    floor=kit.ground(...world(-1.57,0))+.05;g.ground=kit.ground
    const {offset,store,solid}=kit
    oy=offset?.y??0
    if(!store||!offset)return
    function hit(x,z,w,d,b,h,extra={}){
      const [u,v]=world(x,z)
      store.add(solid(offset.x+u,offset.z+v,w/2,d/2,-Math.atan2(s,c),oy+floor+b,oy+floor+b+h,'smooth',{noGrip:true,...extra}))
    }
    for(const [x,z,w,d,y,h] of walls)hit(x,z,w,d,y,h)
    for(const [x,z,w,d,y] of decks)hit(x,z,w,d,y-.22,.22)
    for(const [x,y,z,h,t,w] of steps)for(let k=0;k<32;k++)
      hit(x,z+(t-z)*(k+.5)/32,w,(z-t)/32,y+(h-y)*(k+1)/32-.32,.32,{stair:true,
        sampleTop:(u,v)=>oy+floor+y+(h-y)*(local(u-offset.x,v-offset.z)[1]-z)/(t-z)})
  }
  a.drawElevation=(house,kit)=>{
    if(!kit.i){
      const release=bindVisitSlab(g.ground,kit.parent,[X,Z,c,-s],[[-4,4,0,15],[.16,4,15,18.69]])
      kit.parent.addEventListener('removed',function retire(){release?.();this.removeEventListener('removed',retire)})
    }
    return render(house,kit)
  }
}
function draw(T,root,g){
  const p=new T.Object3D(),parts=[],cream=0xf2dfbb,stone=0xc6b093,wood=0x67462f,terra=0x995338,ink=0x3c3030,gold=0xb28247
  let seed=900
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  function box(x,y,z,w,h,d,t,roll=0,yaw=0,pitch=0){
    p.position.set(x,y,z);p.rotation.set(pitch,yaw,roll,'YXZ');p.scale.set(w,h,d);p.updateMatrix()
    parts.push([p.matrix.clone(),t])
  }
  const straw=0xd5aa66,glow=0xffdd87
  for(const [x,z,w,d,b,h,t] of walls)box(x,b+h/2,z,w,h,d,t)
  for(const [x,z,w,d,b] of decks){
    box(x,b-.135,z,w,.25,d,stone)
    const n=Math.ceil(w/(b?.24:.53)),m=Math.ceil(d/(b?1.61:.53))
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)box(x+w*((i+.5)/n-.5),b-.006,z+d*((j+.5)/m-.5),w/n-.009,.026,d/m-.008,b?(i%2?wood:0x815437):[0xd7c0a2,0xd1b594,0xcbb49a][(j+2*i)%3])
  }
  for(let j=0;j<24;j++)box(2.91,4.43*(j+1)/24-.104,-3.52-(j+.5)*5.91/24,1.84,.21,.25,wood)
  for(const [x,z,w,d] of [[0,-7.5,8.33,15.33],[2.09,-16.975,4.06,3.62]]){
    box(x,8.68,z,w,.21,d,white)
    const count=Math.ceil(w/.24)
    for(let i=0;i<count;i++)box(x-w/2+(i+.5)*w/count,8.87,z,.229,.18,d,i%3?terra:0x9d5134)
  }
  for(const q of sides){
    const x=1.57*q
    for(const u of sides){
      box(x+1.17*u,1.54,.063,.148,3.08,.21,green)
      box(x+1.14*u,1.37,-.48,.071,2.74,.96,green)
      for(let i=0;i<6;i++)box(x+1.14*u,.22+i*.439,-.49,.11,.042,.84,ink)
    }
    box(x,2.99,.114,2.37,.132,.149,green)
    for(let i=0;i<25;i++){
      const a=(i+.5)*PI/25
      box(x+1.14*cos(a),3.05+1.14*sin(a),.079,.124,.166,.21,green,a)
      box(x+.54*cos(a),3.05+.54*sin(a),.063,1.09,.019,.044,ink,a)
    }
    box(x,6.49,.089,1.45,2.51,.141,green)
    box(x,6.49,-.28,1.31,2.22,.071,0x64818b)
    for(const u of sides)box(x+u*.411,6.49,.179,.064,2.56,.078,white)
    for(const y of [5.22,6.94,7.81])box(x,y,.148,1.68,.086,.214,white)
    box(x,4.59,.496,2.46,.171,.98,stone)
    for(let j=-7;j<=7;j++)box(x+j*.167,5.02,.967,.042,.89,.045,ink)
    box(x,5.49,.961,2.49,.077,.076,ink)
  }
  box(0,4.32,.157,8.33,.14,.42,cream)
  box(0,3.95,1.28,8.04,.096,2.72,0xe8ddc2,0,0,.19)
  box(0,3.61,2.61,8.03,.217,.086,green)
  box(0,2.04,.131,.69,.39,.084,ink)
  if(typeof document!=='undefined'){
    const cv=document.createElement('canvas');cv.width=768;cv.height=204
    const ctx=cv.getContext('2d');ctx.fillStyle='#234634';ctx.fillRect(0,0,768,204)
    ctx.fillStyle='#ffe5b5';ctx.font='bold 105px serif';ctx.textAlign='center';ctx.fillText('Διά Ταύτα',384,137,717)
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
    const panel=new T.Mesh(new T.PlaneGeometry(2.14,.568),new T.MeshBasicMaterial({map}))
    panel.position.set(0,3.52,2.68);root.add(panel)
  }
  // Staggered rough stone, brick uprights, bottle shelves and wall-mounted instrument.
  for(let j=0;j<15;j++){
    const n=14+j%2
    for(let i=0;i<n;i++)box(-3.754,.15+j*.289,-10.97*(i+.5)/n,.081,.275,10.97/n-.018,[0xa1876b,0xb89f83,0xbc9a6b,0xcab595][Math.floor(rnd()*4)])
  }
  for(let i=0;i<16;i++){
    const a=i*PI/16
    box(-3.61,2.12,-3.84,.144,.79,.103,straw,0,0,a)
    box(-3.61,2.51,-3.55,.124,.51,.11,straw,0,0,a)
    box(-3.536,2.26,-3.72,.066,.212,.048,ink,0,0,a)
  }
  box(-3.56,3.02,-3.16,.095,1.32,.132,dark,0,0,.642)
  for(let j=0;j<4;j++)box(-3.499,2.71,-3.39+j*.014,.017,1.91,.008,gold,0,0,.642)
  for(let j=0;j<5;j++){
    box(-3.01,.51+j*.453,-7.05,.83,.074,2.86,dark)
    for(let i=0;i<10;i++){
      const col=[green,terra,ink,gold][(i+j)%4]
      box(-2.69,.693+j*.453,-8.25+i*.264,.137,.28,.154,col)
      box(-2.69,.88+j*.453,-8.25+i*.264,.063,.14,.063,col)
    }
  }
  for(const q of sides)for(let i=0;i<7;i++)box(q*1.57+(i-3)*.39,.005,.28,.379,.01,.54,stone)
  for(const [x,y,z] of [...tables,[-3.03,0,1.51],[3.04,0,1.51]]){
    box(x,y+.801,z,1.39,.091,.899,white)
    box(x,y+.401,z,.21,.78,.21,ink)
    for(const q of sides){
      const col=z>0?green:wood
      box(x,y+.481,z+q*.747,.522,.061,.472,straw)
      for(const t of sides){
        box(x+t*.225,y+.522,z+q*.952,.057,1.044,.064,col)
        box(x+t*.225,y+.237,z+q*.548,.063,.473,.063,col)
        box(x,y+.819+t*.141,z+q*.952,.535,.073,.063,col)
      }
      for(let i=0;i<7;i++)box(x+.34*q,y+.862,z,.377,.023,.084,cream,0,i*PI/7)
      box(x+.34*q,y+.892,z,.19,.059,.167,q>0?green:terra,0,.6)
    }
  }
  for(const q of sides){
    const x=q*3.46
    box(x,.28,2.59,.76,.51,.72,stone)
    box(x,1.33,2.59,.124,2.59,.18,wood)
    for(let j=0;j<68;j++){
      box(x+rnd()*1.19-.59,1.87+rnd()*1.36,2.59+rnd()-.5,.19,.46,.123,j%3?0x556a37:0x83915c,rnd(),j)
      box(x+rnd()*.72-.36,.57+rnd()*.31,2.59+.76*rnd()-.38,.082,.12,.094,j%3?0xffcb18:0x69883b,j)
    }
    for(let i=0;i<5;i++){
      box(q<0?-2+.411*i-.834:3.27,1.17,q<0?-13.92:-13.83+.38*i,.33,.288,.36,stone)
      box(q<0?-2+.411*i-.834:3.27,5.59,q<0?-13.92:-13.83+.38*i,.32,.32,.41,green)
    }
  }
  for(const z of [-2.12,-5.92,-9.3]){
    box(0,3.83,z,.054,.96,.054,dark)
    for(let j=0;j<9;j++){
      const a=j*PI/4.5
      box(.47*cos(a),3.36,z+.47*sin(a),.19,.29,.18,glow)
    }
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.93}),parts.length)
  parts.forEach(([m,t],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(t))})
  root.add(mesh)
}
