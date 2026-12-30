// Rose Garden · OSM contributors w818709476, Commons Rose Garden, Mehrauli Archaeological Park.JPG.
// Formal planting interpreted from 2013 garden photo. No indoor spaces.
const id='w818709476',name='Mehrauli Rose Garden',owner=11704,lat=28.5221498,lon=77.1885053,angle=.38
const W=30,D=40,H=0,toe=40,round=false,high=.98,entry=4,axis=0
const grove=[[-33,-33],[-34,22],[-33,37],[33,21],[36,-33],[34,-19],[32,35],[23,-42],[-22,-43],[-18,44],[20,45]]
const layout=[["G", "Rose Garden", 0, [["Central walk", -2, -40, 4, 80], ["Lake walk", -30, -2, 28, 4], ["East walk", 2, -2, 28, 4], ["Damask beds", -30, -40, 28, 38], ["Ivory beds", 2, -40, 28, 38], ["Coral beds", -30, 2, 28, 38], ["Gold beds", 2, 2, 28, 38]], [[0, 40, 4, 0], [0, -40, 4, 0], [30, 0, 0, 4], [-30, 0, 0, 4]]]]

import {handmade} from '../handmade.js'

import {pave} from '../pavement.js'

const {hypot,sin,cos,PI,abs,max,min}=Math
const C=cos(angle),S=sin(angle),sides=[-1,1]
const circle=(r,n=40)=>Array.from({length:n},(_,i)=>[r*sin(i*2*PI/n),r*cos(i*2*PI/n)])
export function apply(data,frame,key,i,j){
  if(i!==owner||j!==6836)return
  const k=frame.span/2149.1
  const [X,Z]=frame.position(lat,lon)
  const local=(a,b)=>[((a-X)*C+(b-Z)*S)/k,((b-Z)*C-(a-X)*S)/k]
  const world=(x,z)=>[X+k*(x*C-z*S),Z+k*(x*S+z*C)]
  const [a,b]=world(0,0)
  const part=data.cells.get(Math.floor(a/128)+','+Math.floor(b/128))
  if(!part||part.sites.some(site=>site.id===id))return
  const ring=[world(-W,-D),world(W,-D),world(W,D),world(-W,D)]
  const item={x:a,z:b,rim:[ring],size:4*W*D,lift:0,part:false}
  part.houses.push(item)
  const host={cell:part,h:item}
  const {h,cell}=host,state={}
  const [dx,dz]=world(axis,toe)
  const door={id:id+'-main',x:dx,z:dz,normal:-angle,width:entry,length:Math.min(2*W,7),primary:true}
  const plans=layout.map(([code,floorLabel,y,rooms,doors],idx)=>({
    id:code,y,floorLabel,revision:1,building:id,doors,windows:[],footprints:[],furniture:[],features:[],links:[],
    rooms:rooms.map(([name,x,z,w,d],n)=>({name,x,z,w,d,kind:'hall',id:code+n,
      visitRings:[round?circle(4.36):[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]]}))
  }))

  function mapAt(a,b){
    const [x,z]=local(a,b)
    const r=plans[0].rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
    if(r)return {name,id:'G',room:r.name,plans,x,z,outline:true,planAngle:angle,obstacles:[]}
  }
  // Planting follows the actual terrain. No level slab or walk override.
  function walkAt(){}
  Object.assign(h,handmade,{name,height:high,shape:'flat',unknown:false,pitched:false,levels:plans.length,
    fittings:null,colour:'#ac9c82',tile:'#b4a892',campusArt:{id,entryId:door.id,door,plans,mapAt,walkAt,
      splitContact:()=>true,wall(){},drawElevation(){return true},blockedAt:()=>false,
      roof(b){if(Array.isArray(b.faces))b.faces.length=0
        return {clipped:true,height:()=>b.base-8,contactBounds:{underside:b.base-8.1,top:b.base-8}}},
      interior(b,{ground}){b.doors.push({...door,y:ground(dx,dz)})}
    }})
  cell.sites.push({...handmade,kind:'monument',id,x:X,z:Z,k,world,local,state,draw})

  const clear=(a,b)=>{
    const [x,z]=local(a,b)
    return abs(x)<30.4&&abs(z)<40.4||abs(x)<2.3&&abs(z)<52
  }
  if(data.mask){
    const prior=data.mask.paving
    data.mask.paving=(a,b,...rest)=>clear(a,b)||prior?.call(data.mask,a,b,...rest)
  }
  ;(data.artFootprints??=[]).push(clear)
  // Keep the approach and chase camera clear of inferred vegetation only.
  function keep([a,b,type,meta]){
    if(type==='mapped'||meta?.name||meta?.id)return true
    if(clear(a,b))return false
    const [x,z]=local(a,b)
    const u=axis,v=toe+10,t=max(0,min(1+5/hypot(u,v),(x*u+z*v)/(u*u+v*v)))
    return hypot(x-t*u,z-t*v)>3.35
  }
  for(const [x,z] of grove){
    const [a,b]=world(x,z),part=data.cells.get(Math.floor(a/128)+','+Math.floor(b/128))
    if(part?.trees&&!part.trees.some(([u,v])=>hypot(u-a,v-b)<2.37*k))part.trees.push([a,b,'garden'])
  }
  for(const c of data.cells.values()){
    if(c.trees?.length)c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
}

function draw({world,local,state,k},ground,{box,quad,tri,parent},store,offset){

  let seed=818709476
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const point=(x,z)=>{const [a,b]=world(x,z);return [a,ground(a,b)+.036,b]}
  function strip(x,z,w,d,col){
    const a=w/2,b=d/2
    pave([point(x-a,z-b),point(x+a,z-b),point(x+a,z+b),point(x-a,z+b)],.036,col,ground,tri,0,2)
  }
  function lump(x,z,h,w,r,d,color,t=0){
    const [a,y,b]=point(x,z)
    box(a,y+h,b,w*k,r,d*k,-angle-t,color)
  }
  const sand='#c3ad86',leaves=['#486737','#5a7936','#7f913e','#637932']
  for(let n=-13;n<13;n++){
    strip(0,4*n+2,3.65,4.02,sand)
    for(const a of sides)if(n>=-10&&n<10)strip(a*15,4*n+2,1.92,4.02,sand)
  }
  for(let n=-8;n<8;n++)for(const row of [-39,-26,-13,0,13,26,39])
    strip(4*n+2,row,4.01,row?1.86:3.66,sand)
  for(const a of sides)for(const b of sides){
    const rose=a<0?(b<0?'#ba2847':'#ef6654'):(b<0?'#fff1d0':'#e6b338')
    for(let i=0;i<2;i++)for(let j=0;j<3;j++){
      const x=a*(8.15+14.52*i),z=b*(7+12.8*j)
      strip(x,z,11.4,9.78,'#997248')
      for(const side of sides)for(let l=0;l<10;l++){
        lump(x+1.13*(l-4.5),z+side*4.87,.17,1.18,.39,.43,leaves[l%4])
        lump(x+side*5.63,z+.95*(l-4.5),.17,.46,.39,1,leaves[(l+1)%4])
      }
      for(let u=-3;u<=3;u++)for(let v=-2;v<=2;v++){
        const X=x+u*1.53+rnd()*.17,Z=z+v*1.75+rnd()*.16,h=.42+.31*rnd()
        lump(X,Z,h*.48,.075,h,.075,'#4c5c29')
        lump(X,Z,h*.71,.51,.36,.39,leaves[Math.floor(rnd()*4)],rnd()*PI)
        lump(X+.14,Z-.09,h,.24,.2,.23,rose,rnd())
        lump(X-.15,Z+.13,h-.07,.18,.16,.21,rose,rnd())
        lump(X+.14,Z-.09,h+.099,.093,.042,.1,'#ffcd87')
      }
    }
  }
  for(let i=0;i<52;i++){
    const t=i*PI/26
    if(min(abs(4.22*sin(t)),abs(4.22*cos(t)))<2.11)continue
    lump(4.22*sin(t),4.22*cos(t),.05,.54,.09,.105,'#496552',-t)
  }
}
