// © OpenStreetMap contributors w854166488, n13942313739, n14103537562, n13310635455.
// Olivium Museum event spaces and presses from museum photographs. Inferred storefront divisions and internal circulation.
import {mount} from '../tuscanVisit.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
import {sheet} from '../glazing.js'
const site={"anchors":[[7.63,-16.17],[7.16,-16.17],[7.16,0.3],[-4.61,1.72],[-5.08,-15.7],[-4.61,-17.11],[7.63,-18.06]],"id":"w854166488","name":"Olivium Museum","origin":[37.9762726,23.7254251,0.992800802094226,-0.11977715709208164],"shift":[1.275,1.01],"height":8.69,"source":"https://www.olivium-museum.gr/en/"}
const [,,c,s]=site.origin,levels=[["G",0,[[-5.6,-5,3.5,5,"Hephaestus"],[-2.1,-5,4.2,5,"Olivium Museum"],[2.1,-5,4.07,5,"Oreades"],[-4.88,-12.4,3.7,7.4,"Olive mill"],[-1.18,-12.4,2.36,7.4,"Gallery stair"],[1.18,-12.4,6.07,7.4,"Press gallery"],[-4.45,-14.8,11.88,2.4,"Oil shop"],[-4.12,-18.35,3.58,3.55,"Conservation workshop"],[-0.54,-18.35,4.4,3.55,"Collection store"],[3.86,-18.35,4,3.55,"Staff room"]]],["1",4.05,[[-5.34,-5.95,11.4,5.95,"Tasting room"],[-4.9,-12.4,3.72,6.45,"Olive grove gallery"],[1.18,-12.4,6.08,6.45,"Event hall"],[-4.31,-14.8,11.93,2.4,"Upper landing"],[-4.12,-18.35,3.58,3.55,"Private office"],[-0.54,-18.35,4.4,3.55,"Catering kitchen"],[3.86,-18.35,4,3.55,"Washroom"]]]]
const {PI,abs,sin,cos}=Math,sides=[-1,1],steps=[[0,0,-6,4.05,-12.4,2.1]]
const ivory=0xf5ecda,iron=0x292825,leaf=0x69804d,oak=0xb17a49,blue=0x193785,olive=0x44533b,
  moss=0x667052,dark=0x332f28,sand=0xc9a078,peach=0xc28a64
const walls=[],decks=[],panes=[],H=8.21
function wall(x,z,w,d,b=0,h=H,t=ivory){walls.push([x,z,w,d,b,h,t])}
function pane(id,x,z,w,y,h){
 panes.push([id,x,z,w,y,h])
 wall(x,z,w,.115,y,h,null)
}
for(let i=0;i<46;i++){
 const q=(i+.5)*.4,l=-5.92+.093*q+.38*Math.max(0,q-17.35),r=5.92+.12*q+(q>16.4?.4:0)
 wall(l+.091,-q,.182,.4)
 wall(r-.091,-q,.182,.4)
 decks.push([(l+r)/2,-q,r-l,.4,0])
 if(i>=15&&i<31){
   decks.push([(l-1.17)/2,-q,-1.17-l,.4,4.05],[(r+1.17)/2,-q,r-1.17,.4,4.05])
 }else decks.push([(l+r)/2,-q,r-l,.4,4.05])
}
wall(2.30,-18.31,12.10,.18)
wall(8,-16.4,.45,.16)
for(const [i,[l,r]] of [[-5.76,-4.94],[-2.96,-1.17],[1.17,2.96],[4.94,5.76]].entries()){
 const x=(l+r)/2,w=r-l
 wall(x,-.112,w,.224,0,.4,olive)
 pane('shopfront-'+i,x,-.112,w,.4,2.62)
}
wall(0,-.112,11.53,.224,3.02,1.68)
for(let i=0;i<6;i++){
 const x=(i-2.5)*1.92
 pane('salon-'+i,x,-.12,1.92,4.7,2.72)
}
wall(0,-.112,11.53,.224,7.42,.79)
for(const k of sides){
 wall(2.1*k,-2.58,.145,4.72,0,3.82)
 wall(1.17*k,-9.2,.121,6.4,3.84,1.19,null)
 wall(1.17*k,-9.2,.12,6.4,0,3.84,ivory)
 wall(k*1.69,-5,1.18,.15,0,3.82)
 wall(k*5.04,-5,1.92,.15,0,3.82)
}
wall(6.225,-5,.45,.15,0,3.82)
wall(0,-12.4,2.31,.14,0,3.88,ivory)
wall(0,-6,2.46,.109,4.05,.9,null)
wall(-.54,-16.53,.15,3.46)
wall(3.86,-16.53,.15,3.46)
for(const [l,r] of [[-4.47,-3.36],[-1.66,.47],[2.35,4.86],[6.63,7.83]])wall((l+r)/2,-14.8,r-l,.17)
wall(1.17,-10.2,.12,4.4,5.03,2.94)
wall(4.97,-6,3.28,.129,4.05,3.92)
wall(-4.19,-6,2.09,.129,4.05,3.92)
wall(-4.91,-2.71,.44,3.3,0,1.88,null)
wall(5.49,-2.68,.56,3.64,0,1.1,oak)
wall(-3.5,-9.28,2.06,3.86,0,2.21,null)
wall(-2.15,-9.06,.055,5.76,0,.84,null)
wall(4.46,-9.06,.055,5.76,0,.84,null)
wall(5.76,-9.44,2.04,5.83,0,3.12,null)
wall(6.83,-13.51,.91,1.7,0,1.02,oak)
for(const y of [0,4.05])for(const x of [-2.15,1.51,5.84])wall(x,-17.63,2.21,.75,y,.87,oak)
const tables=[[-3.64,-2.78],[.0,-2.78],[3.82,-2.78],[3.26,-9.47],[5.69,-9.47]]
for(const [x,z] of tables){
 wall(x,z,.87,2.74,4.05,.78,null)
 for(const k of sides)wall(x+k*.864,z,.314,2.69,4.05,.46,null)
}
for(const k of sides)wall(2.03*k,.505,.49,.49,0,.57,null)
function layout({entry,room}){
 entry(0,0,2.34);entry(-3.95,0,1.98);entry(3.95,0,1.98)
 for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
}
export function apply(data,frame,key,i,j){
  if(i!==9271||j!==6321)return
  const hosts=new Set(),env={}
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===7)hosts.add(h)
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
      const release=bindVisitSlab(g.ground,kit.parent,[X,Z,c,-s],[[-5.42,6.09,0,9],[-4.46,7,9,18.35]])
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
  const rounds=[]
  function cylinder(x,y,z,r,h,t,axis='y'){
    p.position.set(x,y,z);p.rotation.set(axis==='z'?PI/2:0,0,axis==='x'?PI/2:0)
    p.scale.set(r,h,r);p.updateMatrix()
    rounds.push([p.matrix.clone(),t])
  }
  for(const [x,z,w,d,b,h,t] of walls)if(t!=null)box(x,b+h/2,z,w,h,d,t)
  for(const [x,z,w,d,b] of decks){
    box(x,b-.126,z,w,.23,d,stone)
    const n=Math.ceil(w/(b?2.18:.78))
    for(let j=0;j<n;j++)box(x-w/2+(j+.5)*w/n,b-.005,z,w/n-.009,.026,d-.005,b?(rnd()>.45?0xbb8858:0xae7951):(rnd()>.55?0xd6c6a7:0xd0bfa2))
    if(!b)box(x,8.255,z,w,.20,d,ivory)
  }
  for(let j=0;j<24;j++)box(0,4.05*(j+1)/24-.109,-6-(j+.5)*6.4/24,2.14,.218,.266,oak)
  for(const k of sides){
    box(k*1.17,5.02,-9.2,.14,.11,6.4,wood)
    for(let i=0;i<21;i++)box(k*1.17,4.51,-6.09-i*.31,.045,.94,.048,iron)
  }
  box(0,5.02,-6,2.47,.11,.117,wood)
  for(let j=0;j<9;j++)box(-1.04+j*.26,4.51,-6,.043,.94,.048,iron)
  for(const [id,x,z,w,y,h] of panes){
    const m=sheet({mesh(parent){
      const o=new T.Mesh(new T.PlaneGeometry(w-.083,h-.08),new T.MeshStandardMaterial({color:0xbcdae0,roughness:.18}))
      o.position.set(x,y+h/2,z)
      parent.add(o)
      return o
    }},root,[{id:site.id+'/'+id,first:0,count:6}])
    m.userData.glazing.evidence='olivium/materials.json'
    for(const k of sides){
      box(x+k*(w-.054)/2,y+h/2,z,.054,h,.17,wood)
      box(x,y+h/2+k*(h-.056)/2,z,w-.11,.056,.17,wood)
    }
    box(x,y+h-.56,z,w-.11,.056,.154,wood)
    if(y>4)box(x,y+h/2,z,.042,h-.12,.132,wood)
  }
  box(0,3.48,.062,11.67,.79,.12,olive)
  box(0,4.14,.15,11.8,.169,.4,ivory)
  const glyph={O:'111101101101111',L:'100100100100111',I:'111010010010111',V:'101101101101010',U:'101101101101111',M:'101111111101101'}
  Array.from('OLIVIUM').forEach((v,j)=>Array.from(glyph[v]).forEach((a,i)=>{
    if(a==='1')box((j-3)*.42+(i%3-1)*.098,3.68-Math.floor(i/3)*.096,.149,.099,.097,.05,ivory)
  }))
  box(-4.84,1.93,-2.69,.042,.052,3.16,iron)
  for(const z of [-1.13,-4.24])box(-4.84,.956,z,.048,1.912,.055,iron)
  for(const k of sides){
    for(let i=0;i<9;i++)box(k*4.01+(i-4)*.389,3.11,.704,.385,.057,1.36,i%4===0?ivory:olive,0,0,.219)
  }
  {
    for(let i=0;i<9;i++){
      const z=-1.34-i*.342
      box(-4.84,1.32,z,.18,.932,.268,[olive,terra,cream,blue][i%4])
      box(-4.84,1.776,z,.311,.26,.274,[olive,terra,cream,blue][i%4],(i%2?.18:-.18))
      for(let j=0;j<8;j++)box(5.45+.191*cos(j*PI/4),1.163,z+.11*sin(j*PI/4),.075,.061,.062,j%3===0?blue:gold,0,-j*PI/4)
    }
  }
  for(let i=0;i<26;i++)for(let j=0;j<6;j++)box((i-12.5)*.453,-.077,.176+j*.35,.444,.138,.341,j===5?0x777370:(i+j)%3?0xafa897:0x989385)
  // Stone edge runners and a brick firebox. The granite drums turn on a horizontal axle.
  cylinder(-3.49,.34,-8.66,1.023,.62,stone)
  cylinder(-3.49,.69,-8.66,.962,.104,0x887563)
  for(const k of sides)cylinder(-3.49+k*.462,1.348,-8.66,.605,.383,0x9c9282,'x')
  cylinder(-3.49,1.348,-8.66,.079,1.86,iron,'x')
  cylinder(-3.49,1.69,-8.66,.088,2.23,wood)
  box(-3.49,2.69,-8.66,.19,.168,2.33,wood)
  box(-4.465,.81,-10.76,.25,1.62,2.08,dark)
  for(let j=0;j<6;j++)for(const k of sides)for(let n=0;n<2;n++)
    box(-4.21,.111+j*.218,-10.76+k*(.67+.237*n),.47,.205,.228,j%2?terra:peach)
  for(let j=0;j<15;j++){
    const a=PI*(j+.5)/15
    box(-4.21,1.281+.676*sin(a),-10.76+.676*cos(a),.47,.253,.132,terra,0,0,-a)
  }
  // Two cast-iron screw presses, one with a belt drive. No moving collider.
  for(const [i,z] of [-7.89,-10.86].entries()){
    const x=5.72,h=i?3.17:2.44
    box(x,.28,z,1.36,.56,1.92,dark)
    cylinder(x,.611,z,.66,.095,iron)
    for(let j=0;j<7;j++)cylinder(x,.69+j*.071,z,.513,.059,j%2?oak:0x8d6446)
    for(const k of sides){
      cylinder(x,h/2,z+k*.811,.077,h,iron)
      cylinder(x,h,z+k*.811,.121,.35,dark)
      cylinder(x,.59,z+k*.811,.119,.127,iron)
    }
    box(x,h,z,.41,.3,1.826,iron)
    cylinder(x,1.224,z,.571,.129,iron)
    cylinder(x,1.265+(h-1.07)/2,z,.109,h-1.07,iron)
    for(let j=0;j<(h-1.34)/.079;j++)cylinder(x,1.374+j*.079,z,.144,.032,0x62594a)
    if(i){
      for(const k of sides){
        const zz=z+k*.516,r=k<0?.356:.232
        for(let j=0;j<24;j++){
          const a=j*PI/12
          box(x,3.563+r*cos(a),zz+r*sin(a),.116,.043,2*r*sin(PI/24),iron,0,0,a)
        }
        for(let j=0;j<3;j++)box(x,3.563,zz,.071,.043,2*r,iron,0,0,j*PI/3)
        box(x,3.565+k*.288,z,.084,.035,1.05,wood,0,0,.118)
      }
    }
    box(4.73,.49,z,.041,.98,.042,iron)
    box(4.73,1,z,.29,.032,.51,ivory,-.48)
    for(let j=0;j<4;j++)box(4.63+j*.052,1.074-j*.027,z,.024,.014,.351,wood,-.48)
  }
  // Original relief of an Arcadian olive grove. Sepia fields, forked trunks and silver foliage.
  box(5.01,6.144,-5.887,3.15,2.91,.044,0xe1c398)
  for(let i=0;i<8;i++)box(5.01,4.867+.069*i,-5.845,3.14,.083,.024,i%2?0x957857:0xa48b66,.009*i)
  for(const [x,y,r] of [[4.19,5.02,.9],[5.45,5.24,.72],[6.12,5.18,.51]]){
    box(x,y+r*.534,-5.814,.154*r,1.15*r,.04,wood,-.18)
    for(let j=0;j<5;j++){
      const a=(j-2)*.545,u=x+.97*r*sin(a)*.597,v=y+r*(.81+.67*cos(a))
      box((u+x)/2,(v+y+.78*r)/2,-5.785,.083*r,.681*r,.027,wood,-a)
      for(let n=0;n<23;n++){
        const t=rnd()*PI*2,l=rnd()*.392*r
        box(u+l*cos(t),v+.702*l*sin(t),-5.76+n*.00072,r*(.087+rnd()*.105),.092*r,.024,[moss,olive,wood,0x8d855b][n%4],t)
      }
    }
  }
  for(const [x,z] of tables){
    box(x,4.824,z,.894,.104,2.76,oak)
    for(const k of sides){
      box(x+k*.864,4.49,z,.314,.084,2.69,oak)
      for(const n of sides){
        box(x+k*.864,4.25,z+n*1.08,.24,.398,.087,oak)
        box(x+k*.32,4.414,z+n*1.08,.1,.729,.108,wood)
      }
      for(let j=0;j<4;j++){
        const v=z-.989+j*.657
        box(x+k*.277,4.894,v,.28,.017,.451,ivory)
        cylinder(x+k*.263,4.979,v,.074,.139,blue)
        cylinder(x+k*.263,5.049,v,.059,.009,0x101c55)
      }
    }
    for(let i=0;i<3;i++){
      cylinder(x,5.05,z-.21+i*.21,.079,.34,i===1?olive:ivory)
      cylinder(x,5.256,z-.21+i*.21,.035,.083,gold)
    }
    for(const k of sides)box(x,7.62,z+k*.893,.018,.95,.022,iron)
    box(x,7.161,z,.248,.123,2.13,wood)
    for(let j=0;j<27;j++){
      const v=z-.973+j*.074
      box(x+.149*sin(j),7.115-.108*rnd(),v,.212,.126,.087,j%3?olive:leaf,sin(j))
      if(j%4===1)cylinder(x,6.907,v,.069,.207,ivory)
    }
  }
  for(const y of [0,4.05])for(const x of [-2.15,1.51,5.84])for(let j=0;j<6;j++)
    box(x-.86+j*.348,y+1.05,-17.61,.28,.36,.39,[olive,ivory,wood][j%3])
  for(let j=0;j<7;j++)for(let i=0;i<3;i++){
    const x=6.545+i*.25,z=-14.17+j*.215
    cylinder(x,1.189,z,.078,.338,olive);cylinder(x,1.405,z,.045,.118,gold)
  }
  for(const k of sides)for(let j=0;j<5;j++){
    const z=-6.2-j*1.43,x=k<0?-2.15:4.46
    cylinder(x,.395,z,.026,.79,iron)
    cylinder(x,.84,z,.057,.09,gold)
    if(j)box(x,.769,z+.715,.032,.033,1.43,wood)
  }
  // Olea europaea in terracotta, outside both display windows.
  for(const k of sides){
    const x=k*2.03,z=.505
    cylinder(x,.292,z,.24,.56,terra)
    cylinder(x,.558,z,.27,.076,peach)
    cylinder(x,.611,z,.221,.043,wood)
    cylinder(x,1.04,z,.046,.893,wood)
    for(let i=0;i<6;i++){
      const a=i*PI/3,u=x+.22*cos(a),v=z+.22*sin(a),y=1.57+.24*sin(2*a)
      box((x+u)/2,y-.16,(z+v)/2,.035,.48,.033,wood,-.59,-a)
      for(let j=0;j<18;j++){
        const t=j*2.4,r=.29*rnd()
        box(u+r*cos(t),y+.45*rnd(),v+r*sin(t),.145,.029,.056,[olive,moss,0x9da37a][j%3],.62*sin(j),t)
      }
    }
  }
  const lathe=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,16),new T.MeshStandardMaterial({roughness:.65}),rounds.length)
  rounds.forEach(([m,t],i)=>{lathe.setMatrixAt(i,m);lathe.setColorAt(i,new T.Color(t))})
  root.add(lathe)
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.93}),parts.length)
  parts.forEach(([m,t],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(t))})
  root.add(mesh)
}
