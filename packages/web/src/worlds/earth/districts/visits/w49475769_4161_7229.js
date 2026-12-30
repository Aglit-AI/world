// Gran Juego de Pelota, Chichén Itzá. OSM 49475769 and four associated ways.
// © OpenStreetMap contributors https://www.openstreetmap.org/copyright
// https://inah.gob.mx/foto-del-dia/chichen-itza-arquitectura-cosmovision-y-deporte
// https://arqueologiamexicana.mx/node/990
// https://www.mesoweb.com/Simposio/pdf/30/Gonzalez_et_al.2017.pdf
// https://commons.wikimedia.org/wiki/File:Great_Ball_Court_Chichen_Itza_03_2011_1421.jpg
// https://commons.wikimedia.org/wiki/File:Chichen-Itza-Great-Ball-Court.jpg
// Gallery sections, inner openings and lost finishes interpreted from surviving masonry.
import {G} from '../../../../core.js'
import {handmade,preserved} from '../handmade.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'
import {pave} from '../pavement.js'
const id='w49475769',name='Gran Juego de Pelota',angle=.2767923876
const {sin,cos,abs,hypot,PI}=Math,C=cos(angle),S=sin(angle)
const anchors=[
  [49475772,10,[26.89,-45.45],[18.34,26.67],[25.76,42.57],[13.16,51.37]],
  [49475771,8,[-25.75,-46.76],[-14.09,-46.59],[-16.46,49.33],[-26.81,43.56]],
  [161293709,14,[-4.44,-80.11],[34.34,-45.83],[-4.23,-69.14],[-31.39,-74.78]],
  [1219202221,4,[10.29,76],[9.96,87.13],[-25.57,86.77],[-25.24,75.64]]
]
// West, east, north, south. Each flight is ground datum to deck, in metres.
const flights=[[-23,-25,-40,3.7,8.3],[21.4,14.5,29,3.6,8.3],[0,-68.4,-74.4,4.5,3],[-7.7,72,76,8,2],[34.9,27.1,26.1,4,.48,true]]
const floors=[
  ['P','Templo Inferior de los Jaguares',.48,[['Sala de los relieves',18.5,29.5,7.6,10.8]],[[26.1,34.9,2.6,PI/2]]],
  ['N','Templo del Hombre Barbado',3,[['Santuario norte',-4.5,-79.7,9,5.3]],[[0,-74.4,2.24,0]]],
  ['S','Templo Sur',2,[['Galería sur',-25.4,76,35.4,10.8]],[[-7.7,76,4,0]]],
  ['J','Templo Superior de los Jaguares',8.3,[['Pórtico',14,29,4.2,12],['Sala de los murales',18.2,29,5.1,12]],
    [[14,35,2.3,PI/2],[18.2,35,2.2,PI/2],[21.4,29,2.25,0]]]
]
const openings=[[26.1,34.9,PI/2,2.6],[0,-74.4,0,2.24],[-7.7,76,PI,4],[21.4,29,PI,2.25]]
export function apply(data,frame,key,i,j){
  if(i!==4161||j!==7229)return
  const [X,Z]=frame.position(20.68450945,-88.570052875),k=frame.span/2288.315648018
  const local=(x,z)=>[((x-X)*C+(z-Z)*S)/k,((z-Z)*C-(x-X)*S)/k]
  const world=(u,v)=>[X+k*(u*C-v*S),Z+k*(u*S+v*C)]
  const hosts=[]
  for(const [,size,...points] of anchors){
    let match
    for(const cell of data.cells.values())for(const h of cell.houses){
      const ring=h.rim?.[0]
      if(ring?.length!==size||!points.every(([u,v])=>ring.some(p=>{
        const [x,z]=local(...p)
        return hypot(x-u,z-v)<.71
      })))continue
      if(match||preserved(h)||h.profile||h.model||h.campusArt||h.lift||h.edited||h.authored||h.outlets?.length)return
      match={cell,h}
    }
    if(!match)return
    hosts.push(match)
  }
  const state={surfaces:[]}
  const plans=floors.map(([code,floorLabel,y,rooms,doors])=>({
    id:code,building:id,revision:1,floorLabel,y,doors,windows:[],furniture:[],footprints:[],
    rooms:rooms.map(([name,x,z,w,d],n)=>({id:code+n,name,x,z,w,d,kind:'hall'})),
    features:[{kind:'exit',id:id+code,name:floorLabel,x:doors[0][0],z:doors[0][1],publicEntry:true,outdoors:true,to:[]}]
  }))
  const doors=openings.map(([u,v,n,width],m)=>{
    const [x,z]=world(u,v)
    return {id:id+plans[m].id,x,z,normal:n-angle,width,length:width,primary:m===0}
  })
  const door=doors[0]
  function mapAt(a,b,y){
    if(!state.ground)return
    const [x,z]=local(a,b),h=y+state.ground(door.x,door.z)
    for(const plan of plans){
      const feet=h-state.base(plan.id)-plan.y
      if(feet<-.48||feet>3.5)continue
      const room=plan.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(room)return {name,plans,id:plan.id,room:room.name,x,z,outline:true,planAngle:angle,obstacles:[]}
    }
  }
  function walkAt(a,b){
    if(!state.offset)return
    const [u,v]=local(a,b),y=(G.player?.pos?.y??0)-state.offset.y
    if(abs(u)>36||abs(v)>90)return
    for(const [x,z,w,d,h] of state.surfaces)if(abs(u-x)<=w/2&&abs(v-z)<=d/2&&abs(y-h)<1.16)return h
  }
  for(const [m,{h}] of hosts.entries()){
    const art={id:'w'+anchors[m][0],wall(){},drawElevation(){return true},splitContact:()=>true,blockedAt:()=>false,
      interior(){},roof(h){if(Array.isArray(h.faces))h.faces.length=0
        return {clipped:true,height:()=>h.base-3,contactBounds:{underside:h.base-3.1,top:h.base-3}}}}
    if(!m)Object.assign(art,{id,entryId:door.id,door,plans,mapAt,walkAt,
      floorMapBounds:{minX:X-65,maxX:X+65,minZ:Z-102,maxZ:Z+102},
      interior(shell,{ground}){
        state.ground=ground
        state.base=code=>ground(...world(...(code==='N'?[0,-68.4]:code==='S'?[-7.7,72]:code==='P'?[27.1,34.9]:[21.4,14.5])))
        doors.forEach((d,n)=>shell.doors.push({...d,y:state.base(plans[n].id)+plans[n].y}))
      }})
    Object.assign(h,handmade,{campusArt:art,height:m<2?8.3:5,levels:m?1:2,unknown:false,shape:'flat',pitched:false,
      fittings:null,colour:'#baaf95',tile:'#bfae8b',name:[name,'Tribuna occidental',plans[1].floorLabel,plans[2].floorLabel][m]})
  }
  hosts[0].cell.sites.push({...handmade,kind:'monument',id,x:X,z:Z,k,world,state,draw})
  const clear=(x,z)=>{
    const [u,v]=local(x,z)
    return abs(u)<31&&v> -81&&v<88
  }
  function keep([x,z,type,meta]){return type==='mapped'||meta?.name||meta?.id||!clear(x,z)}
  for(const cell of data.cells.values()){
    cell.trees=cell.trees.filter(keep)
    ;(cell.artTreeChecks??=[]).push(keep)
  }
  if(data.mask){
    const {grid,size}=data.mask,q=frame.span/size,x0=(i-frame.ox)*frame.span,z0=(j-frame.oz)*frame.span
    for(let a=Math.floor((X-62-x0)/q);a<(X+62-x0)/q;a++)for(let b=Math.floor((Z-103-z0)/q);b<(Z+103-z0)/q;b++){
      const [u,v]=local(x0+(a+.5)*q,z0+(b+.5)*q)
      if(abs(u)<30&&v> -81&&v<88&&grid[b*size+a]!==9)grid[b*size+a]=abs(u)<12&&abs(v)<72?12:11
    }
  }
}
function draw({world,state,k},ground,{box,quad,tri},store,offset){
  let seed=49475769
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const stone=['#bda787','#ccb99c','#b6aa96','#d0bfa4','#b8ac93','#ae967d']
  const soot=['#6d665e','#8a8074','#877d69','#948882','#a0917b']
  const pick=(a=stone)=>a[Math.floor(rand()*a.length)]
  const ivory='#ddcaaa',brown='#8a7362',dark='#5c5345',sides=[-1,1]
  const Y=ground(...world(21.4,14.5)),W=ground(...world(-23,-25))
  const N=ground(...world(0,-68.4)),D=ground(...world(-7.7,72)),L=ground(...world(27.1,34.9))
  if(offset){state.offset=offset;state.surfaces.length=0}
  function P(x,y,z){const [a,b]=world(x,z);return [a,y,b]}
  function slab(x,y,z,w,h,d,t,turn=0){box(...P(x,y,z),w*k,h,d*k,-angle-turn,t)}
  function hit(x,z,w,d,lo,hi,type='smooth',turn=0){
    if(!offset||!store)return
    const [a,b]=world(x,z)
    store.add(solid(a+offset.x,b+offset.z,k*w/2,k*d/2,-angle-turn,lo+offset.y,hi+offset.y,type,{noGrip:true,stair:type==='roof'}))
    if(type==='roof'&&!turn)state.surfaces.push([x,z,w+.008,d+.008,hi])
  }
  function wall(x,z,w,d,y,h,t=pick()){
    slab(x,y+h/2,z,w,h,d,t)
    hit(x,z,w,d,y,y+h)
  }
  function floor(x,z,w,d,y,base){
    slab(x,(base+y-.038)/2,z,w,y-base-.038,d,brown)
    hit(x,z,w,d,base,y,'roof')
    const nx=Math.ceil(w/1.37),nz=Math.ceil(d/1.08)
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
      slab(x+w*((i+.5)/nx-.5),y-.022,z+d*((j+.5)/nz-.5),w/nx-.012,.044,d/nz-.012,pick())
  }
  for(const [i,[u,a,b,w,h,side]] of flights.entries()){
    const y=[W,Y,N,D,L][i],n=Math.ceil(h/.21),l=abs(a-b)/n
    for(let j=0;j<n;j++){
      const v=a+(b-a)*(j+.5)/n,t=y+h*(j+1)/n
      const [x,z,d,f]=side?[v,u,l,w]:[u,v,w,l]
      slab(x,(t+y-3)/2,z,d,t-y+3,f,pick())
      hit(x,z,d,f,y-3,t,'roof')
    }
  }
  // Turf survives in the central alley. Thin limestone dust follows the DEM
  // under the sloping stone benches and along the goal lines.
  function apron(x,z,w,d,t){
    const pt=(u,v)=>{const [a,b]=world(u,v);return [a,ground(a,b)+.045,b]}
    pave([pt(x,z),pt(x,z+d),pt(x+w,z+d),pt(x+w,z)],.045,t,ground,tri)
  }
  for(const sign of sides){
    const grade=sign>0?Y:W,y=grade+8.3,a=sign>0?-45.7:-46.6
    const line=z=>sign*14.72+.09-.025*z
    const depth=4.38
    for(let j=0;j<16;j++){
      const z=a+(j+.5)*6,x=line(z)
      slab(x+sign*depth/2,grade+2.61,z,depth,11.16,6.01,dark,.025)
      hit(x+sign*depth/2,z,depth,6,grade-3,y,'smooth',.025)
      slab(x+sign*depth/2,y-.06,z,depth+.18,.12,6.01,pick(),.025)
      apron(sign>0?x-4.34:x+.12,z-3,4.07,6,pick())
      for(let row=0;row<13;row++){
        const h=grade+1.54+(row+.5)*.51
        const n=5+((j+row)%2)
        for(let b=0;b<n;b++){
          const v=z-3+6*(b+.5)/n
          slab(line(v)-sign*.038,h,v,.126+rand()*.04,.503,6/n-.012,
            rand()<.07+.54*(row/12)**3?pick(soot):pick(),.025)
        }
      }
      const F=(q,t,d)=>P(line(z+q)-sign*d,grade+t,z+q)
      quad(F(-sign*3,-2.8,3.15),F(sign*3,-2.8,3.15),F(sign*3,1.52,2.18),F(-sign*3,1.52,2.18),pick(soot))
      slab(x-sign*1.12,grade+1.57,z,2.42,.19,6,pick(),.025)
      hit(x-sign*1.26,z,2.78,6,grade-2.8,grade+1.66,'smooth',.025)
      for(let q=-2.5;q<=2.5;q++){
        const v=z+q
        slab(line(v)-sign*2.44,grade+.92,v,.09,.69,.975,pick(soot),.025)
        if(j===1||j===7||j===14){
          for(const t of [-.23,0,.23])slab(line(v)-sign*2.54,grade+.96+.04*cos(t*11),v+t,.11,.34,.125,pick(),.025)
        }
      }
    }
    // Thick carved serpent hoop with a clear horizontal opening. The axis
    // runs down the field. The embedded edge is supported by a neck.
    const z=1.5,x=line(z)-sign*.76,cy=grade+6.3
    slab(line(z)-sign*.25,cy,z,.65,.98,.46,pick(soot))
    for(let n=0;n<40;n++){
      const t=PI*n/20,r=t+PI/20
      const at=(a,b,f)=>P(x+cos(a)*b,cy+sin(a)*b,z+f)
      const skin=n%5===0?dark:pick(soot)
      for(const f of sides){
        const o=f*.209
        quad(at(t,.33,o),at(t,.781,o),at(r,.781,o),at(r,.33,o),skin)
        quad(at(t,.52,o*1.04),at(t,.63,o*1.04),at(r,.63,o*1.04),at(r,.52,o*1.04),pick())
      }
      for(const b of [.33,.78])quad(at(t,b,-.21),at(r,b,-.21),at(r,b,.21),at(t,b,.21),skin)
    }
  }
  // End returns, adjacent west flight landing and the long enclosed east bank.
  floor(-21,-43.41,9.7,6.83,W+8.3,W-3)
  floor(-23.4,46.34,7.36,5.25,W+8.3,W-3)
  floor(22.89,-42.58,7.68,6.15,Y+8.3,Y-3)
  // North temple. Three courses of podium, open triple portal and vault.
  for(const sign of sides){
    wall(sign*17.9,-73.22,26.8,2.62,N-3,4.46,pick(soot))
    for(let j=0;j<3;j++){
      const u=sign*(3.96-.22*j),w=3.36-.45*j
      wall(u,-72, w,5.7-j*.53,N+j,1.02,pick(soot))
    }
  }
  wall(32.65,-59.46,3.49,27.2,N-3,4.48,pick(soot))
  floor(0,-77.05,9.6,5.3,N+3,N-3)
  wall(0,-79.57,9.65,.47,N+3,3.4)
  for(const t of sides){
    wall(t*4.57,-77,.48,5.3,N+3,3.38)
    wall(t*1.52,-74.8,.65,.68,N+3,3.2)
    wall(t*3.93,-74.8,1.06,.68,N+3,3.2)
    for(let j=0;j<4;j++)slab(0,N+6.26+j*.28,-77+t*(2.17-j*.34),9.68,.31,1.24,pick())
  }
  wall(0,-77,9.72,5.46,N+7.2,.32,pick(soot))
  // South open hall. Weathered pier stubs and surviving rear wall.
  floor(-7.7,81.39,35.4,10.8,D+2,D-3)
  wall(-7.7,86.27,35.4,1.02,D+2,4.3,pick(soot))
  for(const u of [-24.92,9.52])wall(u,81.45,.96,10.68,D+2,3.8)
  for(const v of [77.41,82.76])for(const u of [-21.8,-16.15,-10.5,-4.9,.75,6.4]){
    const h=2.78+rand()
    wall(u,v,.92,.92,D+2,h,pick(soot))
    slab(u,D+h+2.07,v,1.17,.14,1.17,pick())
  }
  // Lower Jaguar portico facing the plaza. Keep sightlines through three bays.
  floor(22.32,34.9,7.58,10.8,L+.48,L-3)
  wall(18.77,34.9,.54,10.81,L+.48,4.1,pick(soot))
  for(const t of sides){
    wall(22.32,34.9+t*5.11,7.56,.6,L+.48,4.1)
    wall(25.67,34.9+t*1.68,.84,.77,L+.48,4.1)
    wall(25.65,34.9+t*4.66,.88,.92,L+.48,4.1)
  }
  wall(22.32,34.9,7.65,10.8,L+4.58,.54)
  // Above the lower vault is a continuous raised platform, reached from
  // the rear stair. Paired low benches line the mural chamber.
  floor(20.7,35.3,8.81,12.60,Y+8.3,Math.min(Y+5.19,L+5.12))
  wall(21.87,41.45,5.63,2.04,Y-3,8.14,pick(soot))
  hit(18.69,35,9.66,12.36,Y+11.94,Y+14.28)
  for(const t of sides){
    wall(18.18,35+t*3.5,.61,4.8,Y+8.3,3.7)
    if(t>0)wall(18.66,40.74,9.34,.52,Y+8.3,3.7)
    else{
      wall(17.13,29.26,6.26,.52,Y+8.3,3.7)
      wall(22.94,29.26,.78,.52,Y+8.3,3.7)
      wall(21.41,29.26,2.3,.52,Y+11.11,.89)
    }
    wall(14.53,35+t*4.6,1.1,2.34,Y+8.3,3.7)
    wall(14.54,35+t*1.68,.87,.82,Y+8.3,3.65)
    if(t>0)wall(21,35+t*4.85,3.38,.92,Y+8.3,.47)
    slab(13.97,Y+8.77,35+t*1.68,1.13,.88,1,pick(soot))
    for(let h=0;h<4;h++)slab(14.54,Y+9.56+h*.62,35+t*1.68,.96,.087,.95,ivory)
  }
  wall(23.04,35,.6,12,Y+8.3,3.7)
  for(let j=0;j<6;j++){
    const y=Y+12.13+j*.39
    slab(18.68,y,35,9.69+(j%2)*.28,.388,12.38+(j%2)*.31,j>3?pick(soot):pick())
    for(let n=0;n<16;n++){
      const z=35+(n-7.5)*.76
      slab(13.66,y,z,.29,.38,.742,j>3?pick(soot):pick())
      if(j===1||j===3)slab(13.44,y,z,.14,.29,n%2?.54:.27,pick(soot))
    }
  }
  for(let j=0;j<17;j++){
    const z=35+(j-8)*.59
    slab(22.709,Y+10.31,z,.066,2.4,.58,j%4===0?'#854d35':'#97624b')
    for(let n=0;n<4;n++)slab(22.668,Y+9.46+n*.55,z,.031,.15+rand()*.21,.35,n%2?'#b68d62':'#695f53')
  }
}
