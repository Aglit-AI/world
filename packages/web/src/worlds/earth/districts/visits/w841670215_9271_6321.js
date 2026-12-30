// Panagia Grigorousa. © OpenStreetMap contributors w841670215 and towers w1473323548/49.
// Religious Greece photos 029_1 to 029_4. Gallery, stairs, partitions and object positions inferred.
import {mount} from '../tuscanVisit.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
const c=-.213,s=Math.sqrt(1-c*c)
const site={id:'w841670215',name:'Panagia Grigorousa',height:16.38,
 origin:[37.9747121,23.7259998,c,s],shift:[-10,-2.74],
 anchors:[[-8.44,-10.54],[9.45,-6.3],[10.39,-2.54],[8.51,-1.59],[9.92,0.29],[9.45,2.17],[7.57,3.58],[8.51,5],[8.51,5.94],[6.62,6.88],[6.62,8.29],[-11.73,4.52]],source:'https://www.religiousgreece.gr/en/attractions/sacred-pilgrimage-panagia-grigorousa-pammegistoi-taxiarches'}
const levels=[["G",0,[[-7.6,-2.1,2.48,2.1,"North bell porch"],[-5.12,-4.2,10.12,4.2,"Narthex"],[5,-2.1,2.27,2.1,"South bell porch"],[-7.6,-10.8,2.48,8.7,"Choir stair"],[-5.12,-10.8,2.4,6.6,"Candle aisle"],[-2.72,-10.8,5.44,6.6,"Nave"],[2.72,-10.8,2.28,6.6,"Pilgrimage icon"],[5,-10.8,2.27,8.7,"South aisle"],[-7.6,-14.55,14.87,3.75,"Crossing"],[-7.6,-18.4,4.72,3.85,"Sacristy"],[-2.88,-18.4,5.76,3.85,"Sanctuary"],[2.88,-18.4,4.39,3.85,"Vesting room"],[-1.67,-19.82,3.34,1.42,"Central apse"],[-5.95,-19.55,2.05,1.15,"Linen store"],[3.19,-19.57,1.9,1.17,"Service apse"]]],["1",4.13,[[-7.6,-2.1,2.48,2.1,"North bell chamber"],[-5.12,-4.2,10.12,4.2,"Choir gallery"],[5,-4.2,2.27,4.2,"South bell chamber"],[-7.6,-10.8,2.48,8.7,"Stair landing"],[-5.12,-10.8,1.65,6.6,"Gallery passage"]]]]
const {PI,abs,sin,cos}=Math,sides=[-1,1],steps=[[-6.31,0,-2.14,4.13,-9.02,2.06]]
const decks=[[-.165,-9.2,14.87,18.4,0],[0,-19.11,3.34,1.42,0],[-4.925,-18.975,2.05,1.15,0],[4.14,-18.985,1.9,1.17,0],
 [1.075,-2.1,12.39,4.2,4.13],[-6.36,-1.05,2.48,2.1,4.13],[-4.295,-7.5,1.65,6.6,4.13],[-6.36,-9.91,2.48,1.78,4.13]]
const walls=[],cream=0xffe4be,ink=0x332630,ochre=0xe6b771,gold=0xd9a04f,wood=0x734224,red=0x973c31,blue=0x27465e
function wall(x,z,w,d,b=0,h=8.66,t=ochre){walls.push([x,z,w,d,b,h,t])}
wall(-4.47,-.15,6.26,.3);wall(4.305,-.15,5.93,.3)
wall(0,-.15,2.68,.3,3.51,5.15)
wall(-7.45,-9.2,.3,18.4);wall(7.12,-9.2,.3,18.4)
wall(-5.13,-5.55,.1,6.81,0,4.13,wood)
wall(-3.51,-7.52,.09,6.62,4.13,1,wood)
wall(-5.54,-10.73,4.12,.12,4.13,1,wood)
wall(1.86,-4.15,10.81,.1,4.13,1,wood)
for(const q of sides){
 wall(q*5.13,.79,.68,.68,0,.62,0x995338)
 wall(q*3.12,-7.06,.67,.67,0,8.64,cream)
 wall(q*2.88,-16.47,.16,3.86,0,5.32,red)
 wall(q*1.72,-14.55,1.54,.22,0,4.85,wood)
 wall(q*3.21,-14.55,1.46,.22,0,4.85,wood)
 wall(q*6.49,-14.55,1.8,.22,0,4.85,wood)
 for(const z of [-5.3,-6.34,-7.38,-8.42,-9.46,-10.5])wall(q*1.92,z,1.43,.48,0,.51,wood)
}
wall(3.87,-9.36,1.46,.8,0,3.13,cream)
wall(-4.67,-12.02,1.34,.64,0,.9,wood)
wall(0,-17.36,1.52,.91,0,1.1,cream)
for(const [x,w] of [[-6.775,1.65],[-2.785,2.23],[2.43,1.52],[6.18,2.18]])wall(x,-18.3,w,.2)
for(const [x,w,d] of [[-4.925,2.05,1.15],[0,3.34,1.42],[4.14,1.9,1.17]]){
 for(const q of sides)wall(x+q*w/2,-18.4-d/2,.14,d,0,6.6)
 wall(x,-18.4-d,w,.16,0,6.6)
 wall(x,-18.31,w,.16,6.6,2.06)
}
function layout({entry,room}){
 entry(0,0,2.68)
 for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
}
export function apply(data,frame,key,i,j){
  if(i!==9271||j!==6321)return
  const hosts=new Set(),env={}
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===12)hosts.add(h)
  mount({cells:new Map([[0,{houses:hosts}]])},frame,site,layout,(T,root)=>draw(T,root,env))
  for(const h of hosts)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=2
    adapt(h.campusArt,frame,env)
    // The tower footprints are separate overlapping tile buildings.
    // Their shared galleries and bell chambers are authored on the parent.
    for(const [id,anchors] of [
      ['w1473323548',[[-11.73,4.52],[-10.79,1.70],[-8.91,2.17],[-9.38,5]]],
      ['w1473323549',[[-8.44,-10.54],[-6.56,-10.07],[-7.03,-6.77],[-8.91,-7.24]]]
    ]){
      const nested=new Set()
      for(const cell of data.cells.values())for(const a of cell.houses)if(a.rim?.[0]?.length===4)nested.add(a)
      mount({cells:new Map([[0,{houses:nested}]])},frame,{...site,id,anchors,height:13.28},({entry})=>entry(0,0,2.68),()=>{})
      for(const t of nested)if(t.campusArt?.id===id){
        t.campusArt.interior=()=>{}
        t.campusArt.walkAt=()=>undefined
        t.campusArt.mapAt=()=>undefined
      }
    }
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
      const release=bindVisitSlab(g.ground,kit.parent,[X,Z,c,-s],[[-7.6,7.27,0,18.4],[-1.67,1.67,18.4,19.82]])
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
  const {sin,cos}=Math
  const ivory=0xf9ecd1,gilt=0xf1bf54
  for(const [x,z,w,d,b,h,t] of walls)box(x,b+h/2,z,w,h,d,t)
  for(const [x,z,w,d,b] of decks){
    box(x,b-.129,z,w,.234,d,b?wood:stone)
    const n=Math.ceil(w/(b?.29:.88)),m=Math.ceil(d/(b?1.7:.78))
    for(let j=0;j<n;j++)for(let k=0;k<m;k++){
      const u=x+w*((j+.5)/n-.5),v=z+d*((k+.5)/m-.5)
      box(u,b-.01,v,w/n-.009,.026,d/m-.011,b?0x99613b:rnd()<.3?0xe6d9bf:0xede2d2)
    }
  }
  for(const q of sides)for(const d of [.96,1.04])box(q*d,.008,-7.23,.05,.012,14.45,d<1?gold:wood)
  for(let j=0;j<24;j++)box(-6.31,(j+1)*4.13/24-.09,-2.14-(j+.5)*6.88/24,2.09,.19,.292,wood)
  // Half-round voussoirs in the west portal and drum.
  function arch(x,y,z,r,t,col,a=0){
    for(let j=0;j<24;j++){
      const b=(j+.5)*PI/24,u=(r+t/2)*cos(b)
      box(x+u*cos(a),y+(r+t/2)*sin(b),z-u*sin(a),t,(r+t)*.136,.21,col,b,a)
    }
  }
  function opening(x,y,z,r,h,a){
    const pane=(u,v,w,H,d,t)=>box(x+u*cos(a),y+v,z-u*sin(a),w,H,d,t,0,a)
    pane(0,h/2,2*r,h,.105,blue)
    for(let j=-5;j<=5;j++)pane(j*r/5.5,h+.43*r*sin((j+5.5)*PI/11),r*.185,.86*r*sin((j+5.5)*PI/11),.105,blue)
    for(const q of sides)pane(q*(r+.06),h/2,.12,h,.18,ivory)
    pane(0,h/2,.04,h,.142,wood);pane(0,.59*h,r*2,.043,.141,wood)
    pane(0,0,2*r+.38,.126,.3,ivory)
    arch(x,y+h,z,r,.13,ivory,a)
  }
  arch(0,2.43,.12,1.35,.23,ivory)
  for(const q of sides){
    box(q*1.46,1.22,.12,.27,2.44,.31,ivory)
    for(const x of [1.67,4.88])box(x*q,4.31,.043,.24,8.62,.19,cream)
    for(const y of [1.27,4.1,8.37])box(q*4.41,y,.04,5.7,.13,.22,cream)
    for(const x of [2.77,3.94]){
      opening(x*q,4.94,.1,.39,1.38,0)
      opening(x*q,1.69,.1,.39,1.04,0)
    }
    for(const z of [-4,-7.8,-9.03,-10.26,-11.49,-15.43]){
      opening(q<0?-7.66:7.35,5.07,z,.42,1.53,q*PI/2)
      opening(q<0?-7.26:6.92,5.07,z,.42,1.53,q*PI/2)
    }
  }
  for(let i=-1;i<=1;i++)opening(i*.98,5.04,.12,.365,1.79,0)
  // Two tower hosts share the church floor. Open bell arches and tile caps.
  function cupola(x,y,z,r,h){
    const cap=new T.Mesh(new T.SphereGeometry(r,40,16,0,PI*2,0,PI/2),new T.MeshStandardMaterial({color:terra,side:T.DoubleSide}))
    cap.position.set(x,y,z);cap.scale.y=h/r;root.add(cap)
    for(let i=0;i<24;i++)for(let j=0;j<10;j++){
      const a=i*PI/12,b=(j+.5)*PI/20,u=(r+.035)*cos(b)
      box(x+u*sin(a),y+(h+.036)*sin(b),z+u*cos(a),.062,.071,r*.158,0xb8643e,0,a,PI/2-b)
    }
    box(x,y+h+.49,z,.075,1.04,.076,gilt);box(x,y+h+.62,z,.63,.071,.071,gilt)
  }
  for(const x of [-6.45,6.18]){
    box(x,8.49,-1.24,2.37,.39,2.71,ochre)
    for(const y of [8.78,11.26])box(x,y,-1.24,2.68,.27,2.91,cream)
    for(const q of sides)for(const t of sides)box(x+q*1.02,10.02,-1.24+t*1.06,.36,2.51,.36,ochre)
    for(const q of sides){
      arch(x,10.16,-1.24+q*1.06,.84,.27,cream)
      arch(x+q*1.02,10.16,-1.24,.86,.27,cream,PI/2)
    }
    for(let j=0;j<8;j++)for(let i=0;i<14;i++)box(x,9.58+j*.117,-1.24,1.03-.071*j,.124,.141,gold,0,i*PI/14)
    cupola(x,11.39,-1.24,1.38,.89)
  }
  // A cross of tiled roofs surrounds a glazed octagonal drum above the nave.
  for(const [x,z,w,d] of [[-.16,-3.66,14.99,7.32],[-.16,-15.81,14.99,5.51],[-5.4,-10.18,4.47,5.78],[5.25,-10.18,4.23,5.78]]){
    box(x,8.68,z,w,.18,d,cream)
    for(let j=0;j<w/.22;j++)box(x-w/2+j*.22,8.84,z,.208,.18,d+.36,j%3?terra:0xb05a39)
  }
  for(const [x,w] of [[-4.925,2.28],[0,3.56],[4.14,2.14]])box(x,6.67,-19,w,.23,1.79,terra)
  for(let i=0;i<8;i++){
    const a=i*PI/4,u=sin(a),v=cos(a)
    box(u*3.44,10.54,-10.18+v*3.44,2.9,3.71,.39,ochre,0,a)
    for(const y of [9.07,12.31])box(u*3.44,y,-10.18+v*3.44,3.02,.18,.64,cream,0,a)
    for(const q of sides)for(const r of [3.21,3.68])opening(r*u+v*q*.53,9.76,-10.18+r*v-u*q*.53,.35,1.13,a)
  }
  cupola(0,12.44,-10.18,3.98,2.83)
  // Gilded screen, recessed painted panels, votive lamps and marble shrine.
  function icon(x,y,z,w,h,a=0){
    const b=(u,v,r,H,d,t)=>box(x+cos(a)*u,y+v,z-sin(a)*u,r,H,d,t,0,a)
    b(0,0,w,h,.075,gilt);b(0,0,w-.1,h-.12,.09,ink)
    b(0,-h*.156,w*.63,h*.53,.114,red)
    b(-w*.093,-h*.174,w*.29,h*.46,.129,blue)
    for(let j=0;j<16;j++){
      const l=j*PI/8
      b(w*.233*cos(l),h*.168+w*.233*sin(l),w*.106,w*.105,.144,gold)
    }
    b(0,h*.162,w*.26,h*.176,.155,0xc08c62)
    for(const q of sides)b(w*q*.062,h*.18,.027,.021,.172,ink)
    for(const q of sides)for(let j=0;j<11;j++)b(w*q*.451,h*(j/12-.41),.063,.059,.118,gold)
  }
  for(const q of sides){
    for(const x of [1.71,3.13,6.37]){
      icon(x*q,2.32,-14.38,1.29,2.25)
      arch(x*q,3.31,-14.33,.57,.11,gilt)
      for(let j=-3;j<=3;j++)box(x*q+j*.154,.66,-14.39,.049,.94,.061,gold,j%2?.23:-.23)
    }
    arch(4.76*q,2.76,-14.51,.81,.14,gold)
    for(let j=0;j<7;j++)icon(q*(.56+j*.99),4.36,-14.31,.75,.77)
    for(const z of [-4.96,-7.68,-10.39,-13.12])icon(q<0?-7.24:6.94,2.67,z,1.82,3.06,PI/2)
    for(const y of [.31,1.18,5.03])box(3.12*q,y,-7.06,.89,.14,.89,gold)
    for(let j=0;j<6;j++)for(const x of [1.54,2.27]){
      const z=-5.3-j*1.04
      box(x*q,.74,z+.229,.62,.56,.082,wood)
      for(const t of sides)box(x*q+t*.277,.78,z+.229,.059,.73,.093,gold)
    }
  }
  arch(0,2.67,-14.49,.94,.14,gilt)
  box(0,4.41,-14.56,14.15,1.43,.27,wood)
  for(const y of [3.81,5.15])box(0,y,-14.51,14.37,.11,.51,gilt)
  for(let i=-36;i<=36;i++)box(i*.191,5.28,-14.48,.127,.179,.13,gold,PI/4)
  icon(3.87,2,-8.91,1.19,1.62)
  arch(3.87,2.69,-8.89,.69,.18,cream)
  for(const q of sides)box(3.87+q*.68,1.56,-8.96,.15,2.74,.21,ivory)
  for(let j=0;j<11;j++)box(3.87+.48*cos(j),1.33+.17*sin(j),-8.78,.14,.131,.16,j%2?red:gilt,j)
  for(const z of [-6.21,-10.31]){
    box(0,6.66,z,.048,5.71,.047,gold)
    for(let i=0;i<18;i++){
      const a=i*PI/9
      box(0,4.26,z,2.07,.064,.042,gilt,0,a)
      box(1.02*cos(a),4.4,z+1.02*sin(a),.095,.27,.088,0xffedac)
    }
  }
  for(const x of [-5.13,5.13]){
    box(x,1.72,.79,.137,2.84,.16,wood)
    for(let i=0;i<44;i++)box(x+rnd()*1.49-.75,2.25+1.63*rnd(),.82+rnd()*.98-.49,.55,.53,.55,i%2?0x506033:0x798341,rnd(),i)
  }
  for(let i=-4;i<=4;i++)for(let j=0;j<4;j++)box(i*.53,-.076,.31+j*.56,.52,.145,.55,stone)
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.93}),parts.length)
  parts.forEach(([m,t],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(t))})
  root.add(mesh)
}
