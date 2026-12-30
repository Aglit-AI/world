// Adrianou 41, 47 and 49A. © OpenStreetMap contributors. Each business has its own host and plan.
// Venue galleries constrain finishes and objects. Door sizes, upper uses, service rooms and flights inferred.
import {mount} from '../tuscanVisit.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
const sites=[{"id":"w784609432","name":"Maiandros","anchors":[[4.15,-11.99],[-0.08,0.72],[-6.67,-1.17],[-2.44,-13.88]],"d":13.31,"source":"https://maiandros.eu/index_eng.html","c":0.961248248764261,"s":0.27568424736941627,"shift":[-3.375,-0.22499999999999998],"w":6.855669186884676,"origin":[37.9757139,23.7254325,0.961248248764261,0.27568424736941627],"height":8.22,"levels":[["G",0,[[-3.16,-2.02,6.56,2.02,"Adrianou café"],[-3.16,-9.43,1.99,7.41,"Stair hall"],[-1.17,-6.14,4.57,4.12,"Stone dining room"],[-1.17,-9.43,4.57,3.29,"Coffee bar"],[-2.91,-13.31,3.18,3.88,"Pantry"],[0.27,-13.31,3.13,3.88,"Kitchen"]]],["1",3.71,[[-3.16,-2.02,6.56,2.02,"Balcony room"],[-3.16,-9.43,1.99,7.41,"Upper landing"],[-1.17,-9.43,4.57,7.41,"Private dining"],[-2.91,-13.31,3.18,3.88,"Office"],[0.27,-13.31,3.13,3.88,"Staff room"]]]]},{"id":"w784609431","name":"Efcharis","anchors":[[-0.08,0.72],[6.04,-18.11],[13.1,-15.76],[7.45,3.07]],"d":19.58,"source":"https://efxarisathens.gr/","c":0.954592696220594,"s":0.2979140552614071,"shift":[3.685,1.895],"w":7.88818103240538,"origin":[37.9757139,23.7254325,0.954592696220594,0.2979140552614071],"height":8.22,"levels":[["G",0,[[-3.71,-5.79,7.42,5.79,"Table room"],[-3.71,-10.47,5.3,4.68,"Wine alcove"],[1.59,-14.78,2.12,8.99,"Back stair"],[-3.71,-14.78,5.3,4.31,"Pastry counter"],[-3.71,-19.58,3.71,4.8,"Hot kitchen"],[0,-19.58,3.71,4.8,"Pastry kitchen"]]],["1",3.89,[[-3.71,-5.79,7.42,5.79,"Street salon"],[-3.71,-11.37,5.3,5.58,"Dining gallery"],[1.59,-14.78,2.12,8.99,"Landing"],[-3.71,-14.78,5.3,3.41,"Service passage"],[-3.71,-19.58,3.71,4.8,"Staff changing room"],[0,-19.58,3.71,4.8,"Office"]]]]},{"id":"w402885235","name":"Kotili","anchors":[[-15.62,-3.52],[-24.56,-5.4],[-21.27,-18.11],[-10.44,-16.23]],"d":12.84,"source":"https://www.kotili.gr/en/kotili","c":0.9785962164090274,"s":0.20578980837236824,"shift":[-20.09,-4.46],"w":9.135535014436757,"origin":[37.9757139,23.7254325,0.9785962164090274,0.20578980837236824],"height":4.46,"levels":[["G",0,[[-4.01,-3.72,8.55,3.72,"Garden tables"],[-4.01,-8.84,8.55,5.12,"Courtyard"],[-4.01,-12.84,4.01,4,"Kitchen"],[0,-12.84,4.54,4,"Plating room"],[4.54,-12.84,1.69,4,"Staff store"]]]]}]
const {abs,sin,cos,PI}=Math,sides=[-1,1]
const plaster=0xeedcba,stone=0xb79d79,ivory=0xfff0cf,blue=0x495d60,wood=0x70432b,ink=0x392f2d
export function apply(data,frame,key,i,j){
  if(i!==9271||j!==6321)return
  const hosts=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===4)hosts.add(h)
  for(const [index,site] of sites.entries())build(site,index,hosts,frame)
}
function build(site,index,hosts,frame){
  const {c,s,d,levels}=site,env={},m=index===0,e=index===1,k=index===2
  const L=m?-3.16:e?-3.71:-4.01,R=m?3.4:e?3.71:4.54,Y=m?3.71:3.89,H=k?3.96:7.78
  const A=m?-2.1:2.61,F=m?-2.02:-5.79,B=m?-7.52:-12.69,P=m?-9.43:e?-14.78:-8.84,Q=m?.27:0
  const walls=[],steps=k?[]:[[A,0,F,Y,B,1.71]],decks=[[(L+R)/2,-d/2,R-L,d,0]]
  const wall=(x,z,w,t,y=0,h=H,col=plaster)=>walls.push([x,z,w,t,y,h,col])
  function deck(l,r,a,b){decks.push([(l+r)/2,(a+b)/2,r-l,a-b,Y])}
  if(!k){
    deck(L,R,0,F);deck(L,R,B,-d)
    if(m)deck(-1.17,R,F,B)
    else deck(L,1.59,F,B)
    wall(m?-1.18:1.59,(B+F)/2,.11,F-B,0,Y+1,wood)
    wall(A,B-.06,1.82,.11,0,Y-.17,wood)
  }else{
    decks.push([5.385,-10.84,1.69,4,0])
    wall(6.14,-10.84,.18,4);wall(5.385,P,1.69,.18)
    for(const z of [-9.31,-12.36])wall(4.54,z,.16,.96)
    wall(5.385,-12.74,1.69,.18)
  }
  wall(L+.11,-d/2,.22,d,0,H,k?0x736343:plaster)
  wall(R-.11,k?P/2:-d/2,.22,k?-P:d,0,H,m?stone:plaster)
  wall((L+R)/2,-d+.1,R-L,.2)
  if(!k){
    wall((L-1.37)/2,-.115,-1.37-L,.23)
    wall((R+1.37)/2,-.115,R-1.37,.23)
    wall(0,-.115,2.74,.23,3.04,H-3.04)
  }
  for(const [a,b] of [[L,Q-2.31],[Q-.61,Q+.61],[Q+2.31,R]])wall((a+b)/2,P,b-a,.16)
  wall(Q,(P-d)/2,.16,d+P)
  for(const b of k?[0]:[0,Y]){
    for(const x of [L+1.37,R-1.39])wall(x,-d+.61,2.21,.77,b,.9,wood)
  }
  if(m)wall(2.23,-8.09,1.83,.65,0,1.01,wood)
  if(e){wall(-3.14,-8.17,.63,3.16,0,1.81,wood);wall(-2.34,-13.07,2.24,.81,0,1.06,wood)}
  if(k)wall(-2.86,-4.5,.7,.7,0,3.75,wood)
  const tables=m?[[2.19,-2.13,0],[2.19,-4.34,0],[2.19,-6.52,0],[2.11,-2.81,Y],[2.11,-5.61,Y]]:
    e?[-1,1].flatMap(q=>[[q*2.38,-1.61,0],[q*2.38,-4.17,0],[q*2.38,-2.14,Y],[q*2.38,-4.45,Y]]).concat([[-1.51,-8.66,0],[-1.81,-8.27,Y]]):
    [[-2.42,-1.75,0],[2.56,-1.56,0],[2.7,-4.32,0],[-2.39,-6.51,0],[2.5,-6.9,0]]
  for(const [x,z,b] of tables)wall(x,z,1.34,.85,b,.79,wood)
  mount({cells:new Map([[0,{houses:hosts}]])},frame,site,({entry,room})=>{
    entry(0,0,2.74)
    for(const [x,z,w,t,n] of levels[0][2])room(n,x+w/2,z+t/2,w,t)
  },(T,root)=>draw(T,root,env))
  for(const h of hosts)if(h.campusArt?.id===site.id&&!h.campusArt.taverna){
    h.levels=levels.length;h.campusArt.taverna=true;adapt(h.campusArt,frame,env)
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
  const routeWalls=site.id==='w784609432'?walls.map(([x,z,w,d,b,h])=>[x,b,z,w,h,d]):null
  a.mapAt=(u,v,y)=>{
    const [x,z]=local(u,v),r=deck(x,z,y-.05)
    if(!r)return
    const p=plans[r[0]],room=p.rooms.find(o=>x>=o.x&&x<=o.x+o.w&&z>=o.z&&z<=o.z+o.d)
    return {name:site.name,id:p.id,plans,x,z,room:room?.name??'Stairs',planAngle:Math.atan2(s,c),obstacles:routeWalls??[]}
  }
  a.blockedAt=(u,v)=>{
    const [x,z]=local(u,v),y=feet()
    return walls.some(([l,t,w,d,b,h])=>abs(x-l)<w/2&&abs(z-t)<d/2&&b+h>y+.36&&b<y+1.74)
  }
  a.interior=(house,kit)=>{
    base(house,{...kit,store:null})
    floor=kit.ground(...world(0,0))+.05;g.ground=kit.ground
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
      const release=bindVisitSlab(g.ground,kit.parent,[X,Z,c,-s],[[L,R,0,d]])
      kit.parent.addEventListener('removed',function retire(){release?.();this.removeEventListener('removed',retire)})
    }
    return render(house,kit)
  }
}
function draw(T,root,g){
  const p=new T.Object3D(),parts=[],gold=0xca923b,light=0xffda79,red=0x962f31,green=0x556833
  let seed=371+index
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  function box(x,y,z,w,h,t,col,roll=0,yaw=0,pitch=0){
    p.position.set(x,y,z);p.rotation.set(pitch,yaw,roll,'YXZ');p.scale.set(w,h,t);p.updateMatrix()
    parts.push([p.matrix.clone(),col])
  }
  function round(x,y,z,r,h,col){
    for(let i=0;i<9;i++)box(x,y,z,2*r,h,.35*r,col,0,i*PI/9)
  }
  function sign(x,y,z,w,h,text,bg,fg){
    if(typeof document==='undefined')return
    const cv=document.createElement('canvas');cv.width=768;cv.height=160
    const a=cv.getContext('2d');a.fillStyle=bg;a.fillRect(0,0,768,160)
    a.fillStyle=fg;a.textAlign='center';a.font='bold 99px serif';a.fillText(text,384,113,712)
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
    mesh.position.set(x,y,z);root.add(mesh)
  }
  // Pale marble settings, garden boards and the dark kitchen thresholds.
  for(const [x,z,w,t,b] of decks){
    box(x,b-.147,z,w,.27,t,stone)
    const n=Math.ceil(w/(b||k?.227:.39)),jmax=Math.ceil(t/(b||k?1.7:.39))
    for(let j=0;j<jmax;j++)for(let i=0;i<n;i++){
      const colour=b||k?[0x855637,0x855032,0x905e3b][Math.floor(rnd()*3)]:m?[0x625349,0x4e4239,0x54473e][Math.floor(rnd()*3)]:(i+j)%2?0xd3bc99:0xb89573
      box(x+w*((i+.5)/n-.5),b-.012,z+t*((j+.5)/jmax-.5),w/n-.007,.032,t/jmax-.008,colour)
    }
  }
  for(const [x,z,w,t,b,h,col] of walls)box(x,b+h/2,z,w,h,t,col)
  for(const [x,b,z,h,v,w] of steps){
    for(let j=0;j<23;j++)box(x,h*(j+1)/23-.096,z+(v-z)*(j+.5)/23,w,.192,(z-v)/23+.008,wood)
    for(const q of sides)box(x+.801*q,h/2+.89,(z+v)/2,.071,.069,Math.hypot(h,v-z),gold,0,0,Math.atan2(h,z-v))
  }
  if(!k){
    if(site.id==="w784609431")box(0,H,.04-d/2,R-L,.21,d+.18,plaster)
    else box(.07,H,-d/2,R-L+.3,.21,d+.26,plaster)
    for(let j=0;j<36;j++)box(L+.1+j*(R-L)/36,H+.18,(site.id==="w784609431"?.06:0)-d/2,(R-L)/36-.006,.155,site.id==="w784609431"?d+.21:d+.33,j%3?0xb15c38:0x964f39)
    for(const y of [H-.21,Y-.08,Y+.11])box(.08,y,.075,R-L+.32,.165,.49,ivory)
    for(const q of sides){
      const x=q*(e?2.58:2.24)
      box(x,1.63,.033,1.16,2.67,.091,m?blue:ink)
      for(const u of sides){
        box(x+u*.605,1.63,.066,.092,2.86,.14,ivory)
        for(let j=0;j<21;j++)box(x+u*.284,.56+j*.105,.078,.451,.057,.076,m?0x638183:wood,0,0,.21)
      }
      box(x,2.97,.083,1.42,.177,.18,ivory)
      box(1.44*q,1.46,.132,.13,2.92,.18,wood)
      box(1.608*q,2.46,.28,.13,.51,.22,ink)
      box(1.608*q,2.49,.403,.17,.29,.21,light)
    }
    for(let j=-1;j<=1;j++){
      const x=j*(e?2.42:2.07)
      box(x,Y+1.74,.037,1.29,2.61,.11,blue)
      box(x,Y+1.74,-.26,1.29,2.61,.076,blue)
      for(const q of sides){
        box(x+.72*q,Y+1.74,.055,.118,2.88,.19,ivory)
        box(x+.325*q,Y+1.74,.11,.052,2.48,.055,ink)
      }
      box(x,Y+1.91,.089,1.45,.059,.122,ivory)
      box(x,Y+3.14,.09,1.72,.15,.31,ivory)
    }
    box(0,Y+.09,.59,2.91,.16,1.21,stone)
    box(0,Y+1.14,1.125,2.87,.061,.071,ink)
    for(let j=-9;j<=9;j++)box(j*.155,Y+.634,1.125,.035,1,.038,ink)
    for(const q of sides)for(let i=0;i<7;i++)box(q*1.41,Y+.634,.135+i*.16,.039,1,.039,ink)
    for(let i=0;i<22;i++){
      const x=(i-10.5)*.259,col=m?ivory:i%2?0x80322e:plaster
      box(x,3.34,1.24,.261,.07,2.54,col,0,0,.136)
      box(x,3.09,2.48,.26,.207,.07,col)
    }
    sign(0,3.25,.178,2.66,.54,m?'ΜΑΙΑΝΔΡΟΣ':'ΕΥΧΑΡΙΣ',m?'#f3d891':'#743533',m?'#49372b':'#fff3d9')
    // Irregular warm rubble on the long wall. Efcharis also has pale horizontal brick courses.
    for(let j=0;j<(m?12:17);j++){
      const n=Math.ceil(-P/(m?.57:.44))+(j%2)
      for(let i=0;i<n;i++)box(R-.233,(j+.5)*(m?.28:.201),(i+.5)*P/n,.084,m?.268:.186,-P/n-.017,
        (m?[0xad7b50,0xc3946e,0xbb8762,0x985f39]:[0xd2ad86,0xd2bda2,0xc8a685,0xc69f7b])[Math.floor(rnd()*4)])
    }
    for(let j=0;j<(m?3:5);j++){
      const z=-1.39-j*2.6
      box(R-.34,2.22,z,.157,.36,.15,wood)
      for(const q of sides){
        box(R-.53,2.19,z+q*.103,.32,.061,.26,gold)
        box(R-.66,2.43,z+q*.157,.064,.43,.062,light)
      }
    }
    box(.12,1.73,P+.15,1.15,2.63,.12,wood)
    for(let j=0;j<4;j++)for(let i=0;i<5;i++){
      const x=-.38+i*.23
      box(x,1.067+j*.37,P+.297,.146,.263,.158,[green,gold,red][i%3])
      box(x,1.226+j*.37,P+.297,.061,.099,.067,ink)
    }
    for(let j=0;j<4;j++)box(.09,.922+j*.37,P+.247,1.21,.061,.312,wood)
  }else{
    box(1.11,H,-10.9,10.44,.207,4.3,ivory)
    for(const y of [1.07,2.95])box(.21,y,-8.694,8.51,.109,.16,wood)
    for(const x of [-2.83,2.79]){
      box(x,2.04,-8.68,1.44,1.59,.092,blue)
      for(let j=-3;j<=3;j++)box(x+j*.217,2.04,-8.59,.041,1.57,.053,ink)
      for(let j=-2;j<=2;j++)box(x,2.04+j*.271,-8.59,1.42,.041,.054,ink)
    }
    for(const x of [-3.6,.28,4.24])box(x,3.63,-4.36,.11,.14,8.82,ivory)
    for(const z of [-8.38,-6,-3,-.32]){
      box(.26,3.62,z,8.07,.15,.132,ivory)
      for(let j=0;j<15;j++){
        const x=-3.62+j*.547
        box(x,3.44,z,.045,.361,.045,ink)
        box(x,3.22,z,.083,.099,.096,light)
      }
    }
    for(const q of sides)box(.26+q*2,3.88,-4.37,4.13,.089,8.71,0xe9d29d,-q*.12)
    sign(.3,3.59,-.217,2.06,.42,'ΚΟΤΥΛΗ','#65452e','#ffecd1')
    for(let j=0;j<80;j++)box(-2.86+2.41*rnd()-1.2,3.18+rnd()*1.37,-4.5+2.71*rnd()-1.35,.47,.52,.49,j%2?green:0x748e3d,rnd(),j)
  }
  function setting(x,z,y){
    box(x,y+.796,z,1.36,.074,.87,m?ivory:0xf2e2c5)
    for(const q of sides){
      round(x+q*.315,y+.842,z,.184,.019,ivory)
      box(x+q*.315,y+.864,z,.168,.033,.084,k?red:green,.035,.26)
      round(x+q*.508,y+.927,z+.29,.054,.183,0x94adae)
      box(x,y+.44,z+q*.71,.51,.081,.465,wood)
      for(const r of sides){
        box(x+r*.229,y+.485,z+q*.912,.061,.973,.053,wood)
        box(x+r*.229,y+.213,z+q*.536,.058,.425,.056,wood)
        box(x+r*.583,y+.373,z+q*.353,.079,.76,.084,wood)
        box(x+r*.115,y+.693,z+q*.912,.056,.484,.041,wood,.15*r)
      }
      box(x,y+.96,z+q*.912,.52,.076,.062,wood)
    }
    round(x,y+.974,z,.075,.271,k?red:stone)
    for(let i=0;i<8;i++)box(x+.111*cos(i),y+1.141,z+.112*sin(i),.077,.147,.06,i%3?green:light,i,i)
  }
  for(const args of tables)setting(...args)
  for(const q of sides){
    const x=q*(k?3.42:e?2.66:2.19)
    box(x,.35,.58,.546,.696,.557,k?stone:ink)
    box(x,1.21,.58,.076,1.61,.086,wood)
    for(let i=0;i<31;i++)box(x+.689*rnd()-.345,1.43+.71*rnd(),.58+.711*rnd()-.35,.251,.34,.214,i%2?green:0x778444,i,rnd())
    for(const y of k?[0]:[0,Y]){
      const u=q===-1?L+1.37:R-1.39
      box(u,y+.923,-d+.61,2.26,.084,.818,ivory)
      for(let j=0;j<5;j++){
        const z=-d+.61
        box(u-.82+j*.35,y+1.108,z,.316,.283,.353,y?blue:stone)
        box(u-.82+j*.35,y+1.267,z,.29,.055,.312,y?wood:ink)
      }
    }
  }
  if(m){
    // Continuous turning-key inlay and shielded terrace heaters.
    for(let i=-5;i<=5;i++){
      const x=i*.487
      for(const [u,v,w,t] of [[0,.18,.49,.039],[-.225,.003,.039,.391],[-.028,-.17,.391,.04],[.146,-.059,.039,.241],[.021,.046,.24,.042]])
        box(x+u,.021,-.62+v,w,.016,t,0xdaa855)
    }
    for(const x of [-1.58,1.58]){
      round(x,.209,1.68,.217,.411,ink);round(x,1.36,1.68,.029,2.19,ink)
      round(x,2.24,1.68,.133,.39,0xd7843a);round(x,2.49,1.68,.442,.076,ink)
    }
    box(2.22,1.04,-8.08,1.9,.1,.74,stone)
    for(const x of [1.72,2.25,2.82])round(x,1.18,-8.08,.106,.185,ivory)
  }
  if(e){
    for(let j=0;j<5;j++)for(let i=0;i<10;i++){
      const z=-9.52+i*.299
      box(-2.73,.325+j*.311,z,.247,.17,.157,0x433c25)
      box(-2.534,.325+j*.311,z,.183,.086,.088,red)
    }
    for(let j=0;j<5;j++)box(-2.96,.198+j*.311,-8.17,.83,.041,3.16,stone)
    for(let i=0;i<3;i++)for(let j=0;j<4;j++)box(-3.11+.51*i,1.1+.04*j,-13.07,.381,.037,.4,j%2?gold:0xe6c284,0,.77)
    for(let i=0;i<17;i++)box(-3.4,2.34,-10.87,.158,1.81,.219,wood,0,0,i*PI/17)
    for(let i=-1;i<=1;i++)box(-3.19,2.31,-10.87+i*.39,.36,.16,.078,gold)
  }
  for(let j=0;j<5;j++)for(let i=0;i<6;i++)box((j-2)*.566,-.094,.244+i*.48,.556,.17,.471,i%2?0xb7a78e:0xbfae95)
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.93}),parts.length)
  parts.forEach(([m,t],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(t))})
  root.add(mesh)
}
}
