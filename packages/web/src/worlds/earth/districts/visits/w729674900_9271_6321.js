// Tzistarakis Mosque, Monastiraki. © OpenStreetMap contributors w729674900.
// Museum photographs 233079 and 1126. Staff partitions, stairs and gallery fit inferred.
import {mount} from '../tuscanVisit.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
const c=-.578,s=Math.sqrt(1-c*c)
const site={id:'w729674900',name:'Tzistarakis Mosque',height:18.53,
  origin:[37.97596,23.726,c,s],shift:[-5.165,-6.015],
  anchors:[[-5.16,.34],[-8.46,-1.54],[-1.87,-10.49],[1.43,-9.08],[12.26,-1.54],[4.72,8.81],[-6.1,1.28]],
  source:'https://www.mnep.gr/en/visit/the-tzisdarakis-mosque/the-monument/'}
const levels=[["G",0,[[-5.6,-3.66,11.2,3.66,"Market arcade"],[-6.32,-9.87,6.32,6.21,"Ceramics shop"],[0,-9.87,6.32,6.21,"Museum office"],[-6.32,-16.61,6.32,6.74,"Collection store"],[0,-16.61,6.32,6.74,"Staff workshop"],[-1.48,0,2.96,6.38,"Square stair"]]],["1",3.24,[[-5.6,-3.66,11.2,3.66,"Portico"],[-6.32,-13.28,2.64,9.62,"Gallery stair"],[-3.68,-13.28,7.36,9.62,"Museum history"],[3.68,-13.28,2.64,9.62,"Ceramics"],[-6.32,-16.61,12.64,3.33,"Mihrab"]]],["2",6.36,[[-6.32,-15,2.76,3.66,"Gallery landing"],[-4.05,-11.34,1.45,7.12,"Upper gallery"],[-2.6,-6.28,8.85,2.06,"Balcony"]]]]
const sides=[-1,1],walls=[],steps=[[0,0,6.38,3.24,0,2.94],[-5.08,3.24,-5.4,6.36,-11.34,1.68]]
const {PI,sin,cos,abs}=Math
// Shared dimensions for navigation, solids and drawing.
function wall(x,z,w,d,y,h,kind){walls.push([x,z,w,d,y,h,kind])}
for(const q of sides){
  wall(6.16*q,-10.11,.37,13.03,0,11.32,'outer')
  wall(5.36*q,-1.78,.32,3.6,0,3.24,'base')
  wall(q*4.69,0,1.38,.33,0,3.24,'base')
  wall(.96*q,0,1.92,.33,0,3.24,'base')
  wall(q*5.12,-3.61,2.11,.32,0,3.24,'base')
  wall(q*.96,-3.61,1.92,.32,0,3.24,'base')
  wall(3.65*q,-3.61,5.32,.4,3.24,8.08,'front')
  wall(1.81*q,-.21,.48,.48,3.24,5.21,'pillar')
  wall(5.28*q,-.21,.48,.48,3.24,5.21,'pillar')
  for(let j=0;j<16;j++){
    const z=6.38*(j+.5)/16,y=3.24*(15-j)/16
    wall(1.54*q,z,.21,6.38/16+.002,y,1.22,'foot')
  }
  wall(1.31*q,-9.87,2.62,.18,0,2.95,'base')
  wall(5.23*q,-9.87,1.94,.18,0,2.95,'base')
  wall(5.39*q,-6.91,.81,3.44,0,.95,'shelf')
  wall(1.41*q,-12.51,1.88,.73,0,.82,'desk')
  wall(5.64*q,-13.95,.55,2.76,0,1.71,'shelf')
}
wall(0,-16.46,12.35,.36,0,11.32,'outer')
wall(0,-10.04,.17,12.45,0,2.94,'base')
wall(0,-3.61,2.02,.39,6.49,4.83,'front')
wall(4.57,-9.66,.81,3.56,3.24,.87,'case')
wall(-2.68,-10.21,.83,2.39,3.24,.87,'case')
wall(-2.61,-8.84,.12,5,6.36,.94,'rail')
wall(1.82,-6.29,8.96,.14,6.36,.98,'rail')
const decks=[[0,-10.06,12.36,12.94,0],[0,-1.8,10.77,3.61,0],
  [0,-1.78,10.8,3.65,3.24],[0,-10.1,12.44,12.97,3.24],
  [-4.42,-13.17,3.55,3.66,6.36],[-3.35,-8.81,1.49,5.1,6.36],[1.03,-5.24,10.21,2.1,6.36]]
function layout({entry,room}){
  entry(0,6.38,2.88)
  for(const q of sides)entry(2.92*q,0,1.82)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
}
export function apply(data,frame,key,i,j){
  if(i!==9271||j!==6321)return
  const hosts=new Set(),env={}
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===7)hosts.add(h)
  mount({cells:new Map([[0,{houses:hosts}]])},frame,site,layout,(T,root)=>draw(T,root,env))
  for(const h of hosts)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=3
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
    floor=kit.ground(...world(0,6.38))+.05;g.ground=kit.ground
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
      const release=bindVisitSlab(g.ground,kit.parent,[X,Z,c,-s],[[-6.12,6.12,3.66,16.4],[-5.31,5.31,.04,3.66]])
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
  function arch(x,y,z,r,th,t,yaw=0){
    for(let i=0;i<25;i++){
      const a=(i+.5)*PI/25,b=(r+th/2)*cos(a)
      box(x+b*cos(yaw),y+(r+th/2)*sin(a),z-b*sin(yaw),th,(r+th/2)*.132,.35,i%4?t:stone,a,yaw)
    }
  }
  function dome(x,y,z,r,h,n){
    const roof=new T.Mesh(new T.SphereGeometry(r,n,14,0,2*PI,0,PI/2),new T.MeshStandardMaterial({color:terra,roughness:.95}))
    roof.scale.y=h/r;roof.position.set(x,y,z);root.add(roof)
    const liner=new T.Mesh(new T.SphereGeometry(r-.06,n,14,0,2*PI,0,PI/2),new T.MeshStandardMaterial({color:cream,side:T.BackSide}))
    liner.scale.y=(h-.08)/(r-.06);liner.position.set(x,y,z);root.add(liner)
    for(let i=0;i<n;i++){
      const a=i*PI*2/n
      for(let k=0;k<11;k++){
        const v=(k+.5)*PI/22,b=r*cos(v),u=h*sin(v)
        box(x+b*cos(a),y+u,z-b*sin(a),.115,.173*Math.hypot(r*sin(v),h*cos(v)),.116,0xb96c49,Math.atan2(r*sin(v),h*cos(v)),a)
      }
    }
    box(x,y+h+.24,z,.122,.61,.122,gold)
  }
  for(let j=0;j<8;j++)for(let i=-3;i<=3;i++){
    box(i*.46,-.066,6.61+j*.394,.451,.135,.384,(j+i)%2?0xb2a594:0xbdac94)
  }
  for(const [x,z,w,d,y] of decks){
    box(x,y-.135,z,w,.25,d,stone)
    const n=Math.ceil(w/.69),m=Math.ceil(d/.73)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)box(x-w/2+(i+.5)*w/n,y-.014,z-d/2+(j+.5)*d/m,w/n-.009,.036,d/m-.009,y>5?wood:(i+j)%2?0xd9bc98:0xe4d0b1)
  }
  for(const [x,y,z,h,b,w] of steps)for(let i=0;i<24;i++){
    const top=y+(h-y)*(i+1)/24
    box(x,top-.109,z+(b-z)*(i+.5)/24,w,.218,(z-b)/24+.003,y?wood:stone)
  }
  for(const [x,z,w,d,y,h,t] of walls){
    if(t==='foot')continue
    if(t==='rail'){
      box(x,y+h,z,w,.088,d,wood)
      for(let j=0;j<Math.max(w,d)/.3;j++)box(x+(w>d?j*.3-w/2:0),y+h/2,z+(d>w?j*.3-d/2:0),.043,h,.043,wood)
      continue
    }
    box(x,y+h/2,z,w,h,d,t==='case'||t==='shelf'?wood:t==='base'?stone:cream)
    if(t==='pillar')for(const a of [3.46,7.73,8.07])box(x,a,z,.64,.193,.64,stone)
    if(t==='case'||t==='shelf')for(let n=-3;n<=3;n++)for(let j=0;j<8;j++)
      box(x,y+h+.04+j*.078,z+n*.285,.115+.096*sin(j*.48),.08,.138,j===4?gold:n%2?0x4f7d82:terra)
    if(t==='desk'){
      box(x,.869,z,2.02,.099,.86,wood)
      for(let i=0;i<8;i++)box(x-.44,.946+i*.038,z,.56,.034,.38,i%2?cream:terra,0,i*.094)
      box(x+.56,1.21,z,.07,.609,.06,ink)
      box(x+.56,1.49,z,.36,.19,.284,gold)
    }
    if(t==='front'||t==='base'&&d<.5)for(let j=0;j<16;j++)for(let i=0;i<Math.ceil(w/.42);i++){
      const count=Math.ceil(w/.42)
      box(x-w/2+(i+.5)*w/count,y+.096+j*.19,z+d/2+.014,w/count-.009,.181,.065,[0xbda589,0xc7ac8e,0xc1ab93,0xccb394][Math.floor(rnd()*4)])
    }
  }
  for(const q of sides){
    const tilt=Math.atan2(3.24,6.38)
    box(1.54*q,1.79,3.14,.21,.31,7.21,stone,0,0,tilt)
    box(1.54*q,2.59,3.14,.062,.068,7.21,ink,0,0,tilt)
    for(let j=0;j<13;j++)box(1.54*q,1.03+j*.263,6.25-j*.515,.04,.88,.04,ink)
    arch(5.28*q,7.93,-1.86,1.47,.23,stone,PI/2)
    for(const z of [-5.6,-8.45,-11.36,-14.35])for(const y of [5.09,9.12]){
      box(q*6.371,y,z,.086,1.89,.986,0x46565a)
      for(let j=0;j<5;j++)box(q*6.42,y-.76+j*.36,z,.036,.05,.99,ink)
      arch(q*6.41,y+.93,z,.5,.15,stone,PI/2)
    }
  }
  for(const x of [-3.54,0,3.54]){
    arch(x,7.89,-.21,1.53,.24,stone)
    box(x,7.82,-.21,3.51,.047,.044,ink)
    box(x,9.88,-1.91,3.57,.44,3.75,cream)
    dome(x,10.07,-1.91,1.77,1.08,24)
  }
  for(const x of [-4.57,-2.51,2.51,4.57])for(const y of [4.79,8.92]){
    box(x,y,-3.356,1.06,1.87,.061,0x425158)
    for(let i=-2;i<=2;i++)box(x+i*.205,y,-3.302,.044,1.91,.06,ink)
    for(let i=-4;i<=4;i++)box(x,y+.201*i,-3.287,1.1,.042,.061,ink)
    arch(x,y+.97,-3.34,.52,.149,stone)
  }
  arch(0,5.69,-3.359,1.01,.17,wood)
  box(0,7.061,-3.28,1.81,.41,.109,0x68554a)
  for(let i=-3;i<=3;i++)box(i*.211,7.061,-3.203,.113,.154,.027,gold,.785)
  // Staggered rubble joints, continuous mouldings and tooth courses.
  for(const q of sides){
    box(q*3.65,6.37,-3.35,5.29,.12,.226,stone)
    for(let j=0;j<8;j++)box(q*3.65,3.391+j*.381,-3.358,5.22,.022,.063,0x967856)
    for(let j=0;j<18;j++)box(q*3.65,2.916,-.24+j*.018,5.28,.021,.033,j%2?wood:stone)
    for(let j=0;j<12;j++){
      const x=q*(2.086+j*.165)
      box(x,2.654,.413,.166,.095,.97,j%2?0x8e3b2b:0xefe0ba,0,0,.22)
      box(x,2.469,.878,.164,.146,.079,j%2?0x8e3b2b:0xefe0ba)
    }
    for(let j=0;j<4;j++)box(q*5.27,8.61+j*.244,-.24,.43,.251,.577,cream)
    for(let j=0;j<5;j++)box(q*1.8,8.56+j*.212,-.24,.43,.237,.577,cream)
    box(q*5.49,9.802,-1.815,.26,.222,3.72,stone)
    for(let j=0;j<26;j++)box(q*5.49,9.972,-.09-j*.139,.229,.132,.126,terra)
    for(let j=0;j<16;j++){
      const x=q*(1.45+.13*sin(j*.83))
      box(x,4.27+j*.142,-16.073,.17,.21,.156,j%3?0x8e996b:terra,q*.73)
      box(q*1.62,4.27+j*.142,-16.082,.034,.159,.153,gold)
    }
  }
  box(0,9.751,-.079,11.26,.158,.53,stone)
  for(let j=0;j<69;j++)box(-5.48+j*.161,9.952,.039,.152,.123,.51,terra)
  // Painted prayer niche and descending rows of honeycomb facets.
  arch(0,5.83,-16.12,1.12,.224,gold)
  box(0,4.98,-16.196,2.18,3.41,.13,0x537572)
  for(let i=0;i<7;i++)for(let j=-i;j<=i;j++)box(j*.153,6.7-i*.187,-16.034+i*.049,.129,.223,.157,i%2?gold:cream,.72)
  for(const q of sides)for(let i=0;i<15;i++)box(q*(1.36+.08*sin(i)),3.6+i*.174,-16.137,.124,.241,.124,i%2?0x586d57:terra,q*.48)
  // Timber stringers and a handrail under the gallery return.
  for(const x of [-5.82,-4.34]){
    box(x,4.62,-8.37,.129,.238,6.72,wood,0,0,.4836)
    box(x,5.69,-8.37,.085,.082,6.72,wood,0,0,.4836)
    for(let j=0;j<13;j++)box(x,3.74+j*.26,-5.4-j*.495,.058,.91,.059,wood)
  }
  // Repeat the recessed lights on the nave face of each window bay.
  for(const q of sides)for(const z of [-5.6,-8.45,-11.36,-14.35])for(const y of [5.09,9.12]){
    box(q*5.965,y,z,.061,1.88,.96,0xa1b4b8)
    for(const t of sides)box(q*5.886,y,z+t*.527,.195,1.99,.114,stone)
    box(q*5.877,y-.981,z,.228,.118,1.26,stone)
    box(q*5.911,y,z,.064,1.88,.063,wood)
    for(let j=-2;j<=2;j++)box(q*5.906,y+j*.348,z,.056,.04,1.01,wood)
    arch(q*5.91,y+.92,z,.485,.117,stone,PI/2)
  }
  // Stone spandrels at the transition from the square hall to the drum.
  for(let i=0;i<62;i++){
    const x=(i-30.5)*.207,b=Math.min(5.68,8.02-abs(x))
    for(const t of sides)box(x,11.27,-10.04+t*(6.43+b)/2,.211,.28,6.43-b,stone)
  }
  for(const q of sides)box(6.06*q,11.26,-10.04,.82,.29,12.84,stone)
  // Octagonal lantern with eight arched clerestory panels.
  for(let i=0;i<8;i++){
    const a=i*PI/4
    box(5.77*sin(a),12.16,-10.04+5.77*cos(a),4.92,1.91,.35,cream,0,a)
    box(5.56*sin(a),12.23,-10.04+5.56*cos(a),.73,1.24,.053,0xe8cc8e,0,a)
    arch(5.54*sin(a),12.52,-10.04+5.54*cos(a),.348,.114,gold,a)
    box(5.82*sin(a),13.08,-10.04+5.82*cos(a),5.03,.21,.78,stone,0,a)
    for(let j=0;j<18;j++){
      const v=(j+.5)*PI/36,b=5.94*cos(v)
      box(b*sin(a),13.02+4.77*sin(v),-10.04+b*cos(a),.078,.069,.562,gold,0,a,v-PI/2)
    }
  }
  dome(0,13.1,-10.04,6.12,4.86,64)
  for(let j=0;j<32;j++){
    const a=j*PI/16
    box(1.02*sin(a),17.754,-10.04+1.02*cos(a),.215,.06,.148,gold,0,a)
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.93}),parts.length)
  parts.forEach(([m,t],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(t))})
  root.add(mesh)
}
