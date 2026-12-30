// Adrianou 39. © OpenStreetMap contributors w852515807, n2836994809.
// E-restaurants 31830, 31835–31838. Apartment partitioning, stair, kitchen and furniture locations inferred.
import {mount} from '../tuscanVisit.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
const site={"id":"w852515807","name":"Dioskouroi","origin":[37.9759079,23.7245186,0.979206437718314,0.20286634104998744],"shift":[10.68,3.955],"anchors":[[17.51,5.37],[3.85,2.54],[7.62,-15.82],[9.97,-14.88],[12.8,-12.05],[17.51,-12.05]],"height":8.76,"source":"https://www.e-restaurants.gr/en/estiatorio/dioskouroi-monastiraki-athens"}
const [,,c,s]=site.origin,levels=[["G",0,[[-7,-10.44,2.42,10.44,"Apartment stair"],[-4.58,-4.29,8.23,4.29,"Dioskouroi café"],[3.65,-4.29,2.75,4.29,"Window tables"],[-4.58,-10.44,4.08,6.15,"Wine counter"],[-0.5,-10.44,5,6.15,"Clock room"],[-7,-16.1,4.3,5.66,"Kitchen"],[-2.7,-16.1,4,5.66,"Plating room"],[1.3,-16.1,2.2,5.66,"Staff room"],[-7,-18.23,2.6,2.13,"Cold store"]]],["1",4.05,[[-7,-10.44,2.42,10.44,"Stair landing"],[-4.58,-4.29,8.23,4.29,"Living room"],[3.65,-4.29,2.75,4.29,"Reading nook"],[-4.58,-10.44,4.08,6.15,"Kitchen and dining"],[-0.5,-10.44,5,6.15,"Hall"],[-7,-16.1,4.3,5.66,"Main bedroom"],[-2.7,-16.1,4,5.66,"Guest bedroom"],[1.3,-16.1,2.2,5.66,"Bathroom"],[-7,-18.23,2.6,2.13,"Wardrobe"]]]]
const {PI,abs,sin,cos}=Math,sides=[-1,1],steps=[[-5.77,0,-2.1,4.05,-8.54,1.93]]
const blue=0x345669,green=0x658184,ivory=0xf5eee0,sugar=0xfff8e4,coffee=0x63422e
const walls=[],decks=[],H=8.27
function wall(x,z,w,d,b=0,h=H,t=ivory){walls.push([x,z,w,d,b,h,t])}
for(const [l,r] of [[-7,-6.78],[-4.76,-1.33],[1.33,6.97]])wall((l+r)/2,-.12,r-l,.24)
wall(0,-.12,13.86,.24,3.03,H-3.03)
wall(-6.88,-9.21,.24,18.42)
wall(-5.69,-18.28,2.62,.24)

wall(-4.47,-7.21,.18,2.62)
wall(-4.47,-2.95,.18,5.9)

wall(-4.36,-17.2,.18,2.26)
wall(-.35,-16.04,8.09,.22)
for(const x of [-2.7,1.3])wall(x,-13.26,.16,5.66)
for(const [l,r] of [[-7,-5.45],[-3.55,-1.49],[.51,1.61],[3.35,4.82]])wall((l+r)/2,-10.44,r-l,.18)
wall(-5.76,-8.6,2.28,.12,0,3.96,coffee)
// Follow the eastern party wall as the block narrows to the service wing.
for(let i=0;i<46;i++){
  const z=-(i+.5)*.35,r=6.967+.207*z
  wall(r-.119,z,.245,.358)
  decks.push([(r-7)/2,z,r+7,.351,0])
  const left=z< -2.1&&z> -8.54?-4.55:-7
  decks.push([(r+left)/2,z,r-left,.351,4.05])
}
for(const y of [0,4.05]){
  decks.push([-5.69,-17.19,2.62,2.2,y])
  wall(-3.31,-7.55,1.91,.79,y,1.02,coffee)
  wall(-.67,-15.33,2.71,.8,y,.96,coffee)
  wall(3.35,-14.11,.46,2.38,y,1.05,ivory)
}
wall(-3.67,-13.12,.62,4.32,0,.92,coffee)
wall(-3.59,-13.29,1.38,2.23,4.05,.54,coffee)
wall(-1.85,-13,1.14,2.12,4.05,.54,coffee)
const tables=[[-2.71,-1.64],[-2.71,-4.12],[2.83,-1.71],[2.83,-4.34],[2.83,-7.18]]
for(const [x,z] of tables)wall(x,z,1.26,.82,0,.766,coffee)
function layout({entry,room}){
 entry(0,0,2.66);entry(-5.77,0,2.02)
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
  const obstacles=walls.map(([x,z,w,d,b,h])=>[x,b,z,w,h,d])
  for(const [id,y,rooms] of levels.slice(1))plans.push({...plans[0],id,y,floorLabel:id,doors:[],features:[],footprints:[],
    rooms:rooms.map(([x,z,w,d,name],j)=>({id:site.id+'-'+id+'-'+j,name,x,z,w,d,kind:'hall'}))})
  for(const [k,[x,y,z,h,b]] of steps.entries())for(const n of [k,k+1])plans[n].features.push({id:site.id+'-flight-'+k+'-'+n,connectionId:site.id+'-flight-'+k,name:'Stairs',kind:'stairs',x,z:n===k?z:b,to:[plans[n===k?k+1:k].id]})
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
    return {name:site.name,id:p.id,plans,x,z,room:room?.name??'Stairs',planAngle:Math.atan2(s,c),obstacles}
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
      const release=bindVisitSlab(g.ground,kit.parent,[X,Z,c,-s],[[-7,6.03,0,4.18],[-7,4.64,4.18,10.44],[-7,3.46,10.44,16.1],[-7,-4.4,16.1,18.28]])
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
  for(const [x,z,w,d,b,h,t] of walls)box(x,b+h/2,z,w,h,d,t)
  for(const [x,z,w,d,b] of decks){
    box(x,b-.126,z,w,.23,d,stone)
    const n=Math.ceil(w/(b?1.64:.67))
    for(let j=0;j<n;j++)box(x-w/2+(j+.5)*w/n,b-.009,z,w/n-.012,.025,d-.007,b?(rnd()>.5?wood:0x9b734f):(rnd()>.34?0xd5ba96:0xc7aa86))
    // Cover the stair opening at roof level using the continuous ground outline.
    if(b===0){
      box(x,8.25,z,w,.17,d+.014,ivory)
      box(x,8.42,z,w+.18,.18,d-.004,terra)
    }
  }
  for(let j=0;j<24;j++)box(-5.77,4.05*(j+1)/24-.104,-2.1-(j+.5)*6.44/24,1.99,.209,.272,wood)
  // Recessed pale blue joinery and patterned grilles over the transoms.
  for(const x of [-3.08,3.06,5.54]){
    for(const y of [1.55,5.99]){
      box(x,y,.046,1.77,2.74,.104,green)
      box(x,y,-.265,1.71,2.44,.099,0x538389)
      for(const q of sides){
        box(x+q*.95,y,.07,.169,2.89,.194,sugar)
        for(let i=0;i<4;i++)box(x+q*.432,y+.93-i*.556,.086,.752,.48,.129,0x3b5a61)
      }
      for(let j=-2;j<=2;j++)box(x,y+.566*j,-.351,1.79,.041,.083,ivory)
      box(x,y,-.349,.09,2.59,.065,ivory)
    }
  }
  for(const x of [-5.74,-3.08,0,3.06,5.54]){
    box(x,3.49,.05,1.99,.58,.091,ink)
    for(let j=-5;j<=5;j++)for(const q of sides)box(x+j*.168,3.49,.101,.034,.56,.046,green,q*.515)
  }
  for(const y of [3.09,3.95,4.11,7.73,8.14])box(0,y,.079,14.21,.128,.315,ivory)
  for(const x of [-5.62,0]){
    box(x,5.98,.04,1.77,2.46,.154,green)
    for(const q of sides)box(x+q*.97,5.98,.128,.17,2.82,.19,sugar)
  }
  for(const q of sides){
    box(q*1.29,1.54,.113,.093,3.08,.18,green)
    box(q*1.24,1.49,-.64,.102,2.98,1.29,green)
    for(let j=0;j<5;j++)box(q*1.24,.42+.548*j,-.64,.128,.05,1.23,sugar)
  }
  // Black iron braces with a shallow translucent projecting canopy.
  const canopy=new T.Mesh(new T.BoxGeometry(13.82,.067,2.82),new T.MeshStandardMaterial({transparent:true,opacity:.41,color:0xb9c7bd}))
  canopy.position.set(0,3.61,1.39);canopy.rotation.x=.086;root.add(canopy)
  for(let j=-3;j<=3;j++){
    box(j*2.22,3.61,1.39,.058,.087,2.84,ink,0,0,.086)
    box(j*2.22,3.04,1.05,.051,.054,2.27,ink,0,0,-.474)
    box(j*2.22,2.56,.34,.21,.383,.24,ink)
    box(j*2.22,2.56,.36,.23,.29,.26,0xffe3a5)
  }
  for(const z of [.09,1.35,2.73])box(0,3.74-z*.086,z,13.87,.088,.085,ink)
  if(typeof document!=='undefined'){
    const cv=document.createElement('canvas');cv.width=768;cv.height=192
    const ctx=cv.getContext('2d');ctx.fillStyle='#ded2b7';ctx.fillRect(0,0,768,192)
    ctx.fillStyle='#35382d';ctx.font='bold 102px serif';ctx.textAlign='center';ctx.fillText('ΔΙΟΣΚΟΥΡΟΙ',384,135,700)
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
    const panel=new T.Mesh(new T.PlaneGeometry(1.26,.33),new T.MeshBasicMaterial({map}))
    panel.position.set(1.939,1.89,.136);root.add(panel)
  }
  // Brass pendulum clock between blue panels in the dining room.
  box(-.46,1.68,-10.15,1.003,3.34,.33,coffee)
  box(-.46,1.28,-9.967,.811,2.19,.073,ink)
  for(let j=0;j<24;j++){
    const t=j*PI/12
    box(-.46,2.779,-9.897,1.012,.123,.133,coffee,t)
    box(-.46,2.779,-9.815,.854,.102,.068,0xe6bb6e,t)
    box(-.46,.708,-9.876,.407,.057,.065,gold,t)
    if(j%2===0)box(-.46+.358*cos(t),2.779+.358*sin(t),-9.765,.089,.025,.033,ink,t)
  }
  box(-.46,1.49,-9.902,.041,1.61,.042,gold)
  box(-.325,2.861,-9.746,.354,.041,.04,ink,.51);box(-.503,2.651,-9.746,.041,.288,.04,ink,-.34)
  for(const [x,z] of [...tables,[-2.49,1.83],[2.65,1.83],[5.12,1.83]]){
    const col=z>0?0x67716a:wood
    box(x,.78,z,1.34,.076,.87,z>0?sugar:0xcc9460)
    box(x,.39,z,.144,.779,.12,ink)
    for(const q of sides){
      box(x,.449,z+q*.744,.499,.071,.426,0xc5a068)
      for(const u of sides){
        box(x+u*.214,.493,z+q*.933,.054,.987,.057,col)
        box(x+u*.214,.233,z+q*.546,.052,.451,.057,col)
        box(x,.794+u*.105,z+q*.933,.436,.051,.048,col)
      }
      for(let j=0;j<10;j++)box(x+q*.339,.84,z,.452,.049,.079,q>0?sugar:ink,0,j*PI/10)
      for(let j=0;j<8;j++)box(x+q*.339+rnd()*.144-.072,.879,z+rnd()*.174-.087,.144,.053,.053,j%2?gold:terra,0,j)
    }
    box(x,.954,z,.139,.278,.135,green)
    for(let j=0;j<8;j++)box(x+.089*cos(j),1.163,z+.09*sin(j),.098,.149,.094,sugar,j,j)
  }
  for(const x of [-6.2,-3.88,3.96,6.33]){
    box(x,.261,2.49,.64,.53,.611,stone)
    box(x,1.47,2.49,.121,2.64,.137,wood)
    for(let j=0;j<55;j++)box(x+1.25*rnd()-.62,2.56+rnd()*1.92,2.68+1.17*rnd()-.58,.264,.377,.205,j%2?0x68764d:0x445e36,j,rnd())
  }
  for(const y of [0,4.05]){
    box(-3.31,y+1.052,-7.55,2.28,.071,.84,sugar)
    for(let i=0;i<5;i++)box(-4.03+i*.336,y+1.256,-7.57,.144,.36,.132,[ink,green,terra][i%3])
    for(let i=0;i<6;i++)box(-1.61+i*.346,y+1.12,-15.32,.276,.289,.42,blue)
  }
  for(const x of [-3.59,-1.85]){
    box(x,4.67,-13.18,1.32,.223,2.11,ivory)
    box(x,4.81,-12.88,1.31,.13,1.55,blue)
    box(x,4.87,-13.88,.81,.17,.445,sugar)
  }
  for(let j=-12;j<=12;j++)for(let i=0;i<6;i++)box(j*.56,-.082,.27+i*.479,.547,.151,.47,(i+j)%2?stone:0xbdaf99)
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.93}),parts.length)
  parts.forEach(([m,t],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(t))})
  root.add(mesh)
}
