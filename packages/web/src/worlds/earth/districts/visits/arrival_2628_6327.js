import {surface} from '../../../../buildings/architecture/masonry.js'
const facades=[
  [869120,254813,869005,254786,4,1,3,'#936248','#364d40'],
  [868891,254427,869111,254475,11,3,7,'#aa795b','#37514d'],
  [868916,254722,868840,254706,8,2,3,'#c4a883','#585951'],
  [868722,254717,868603,254690,8,2,5,'#af795c','#544539']
]
function frontage(b,kit){
  const {x,z,u,v,l,i,base,wall,courtyard}=kit
  const {edge,bays,trim,levels}=b.campusArt
  if(courtyard||i!==edge||l<6||wall-base<3)return
  const {band}=surface(x,z,(u-x)/l,(v-z)/l,kit)
  const width=l/bays,height=wall-base,cream='#dfd3b8'
  const entry=Math.floor(bays/2)
  for(let floor=0;floor<levels;floor++){
    const pitch=height/levels,y=base+floor*pitch
    for(let j=0;j<bays;j++){
      const door=!floor&&j===entry,a=(j+.5)*width
      const w=door?1.68:width*(floor?.51:.74)
      const bottom=y+(door?.1:floor?.87:.69),top=y+Math.min(pitch-.53,door?2.64:2.78)
      if(top-bottom<.6)continue
      const mid=(top+bottom)/2
      band(a,mid,-.066,w,top-bottom,.048,'#698385','pane')
      for(const sign of [-1,1]){
        band(a+sign*(w/2+.055),mid,.064,.11,top-bottom+.08,.32,trim)
        if(door)band(a+sign*.095,y+1.1,.09,.036,.48,.09,cream)
      }
      band(a,mid,.02,.049,top-bottom,.17,trim)
      band(a,top-.38,.02,w,.05,.17,trim)
      band(a,bottom-.046,.096,w+.33,.092,.39,cream)
      band(a,top+.064,.09,w+.3,.128,.38,cream)
      if(door){
        band(a,top+.24,.42,2.48,.14,1.07,trim)
        band(a,top+.18,.93,2.5,.17,.065,cream)
        b.doors.push({...b.anchor,normal:Math.atan2(v-z,x-u),length:w,primary:true})
      }
    }
    band(l/2,y+pitch-.19,.055,l,.11,.23,cream)
  }
  band(l/2,wall+.05,.07,l+.25,.19,.4,trim)
}
function fit(data,pos,k){
  for(const [a,b,c,d,h,levels,bays,colour,trim] of facades){
    const [x,z]=pos(a,b),[u,v]=pos(c,d)
    for(const cell of data.cells.values())for(const house of cell.houses){
      if(!house.rim||house.campusArt||house.authored||house.protected||house.reviewedShell||
        house.draw||house.entryId||house.outlets?.length||house.part||house.lift||house.model||
        house.edited||house.detailTier<=2||house.coverageTier<=2||Math.abs(house.height-h)>1.2)continue
      const ring=house.rim[0]
      const edge=ring.findIndex(([p,q],i)=>{
        const [r,s]=ring[(i+1)%ring.length]
        return Math.hypot(x-p,z-q)<.85*k&&Math.hypot(u-r,v-s)<.85*k
      })
      if(edge<0)continue
      const anchor={x:(x+u)/2,z:(z+v)/2}
      Object.assign(house,{anchor,entryEdge:edge,colour,levels,tiered:true,
        campusArt:{wall:frontage,edge,bays,trim,levels,streetEdges:new Set([edge])}})
    }
  }
}
// College, Durant and Unit 1 public walk. OpenFreeMap 20261227, OSM contributors.
import {pave} from '../pavement.js'
import {buildVillager,buildHumanoid} from '../../../../characters/player.js'
import {G,C as config} from '../../../../core.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'
const residents=new Map()
function commuter(parent,ground,world,L,k,id){
  if(!parent||residents.has(id))return
  const h=buildVillager(id,{height:1.69,skin:'#b77b58',campus:true,
    hair:{color:'#352629',style:'bun'},eyes:{color:'#453029'},extras:['backpack'],
    outfit:{style:'jacket',top:'#236259',trim:'#e9c37a',bottom:'#34374b',boots:'#50392a'}
  },buildHumanoid)
  residents.set(id,h)
  parent.add(h.root)
  let frame,elapsed=0
  function retire(){
    cancelAnimationFrame(frame)
    parent.removeEventListener('removed',retire)
    residents.delete(id)
    h.root.removeFromParent()
    h.releaseVillager?.()
    h.releaseAppearance?.()
  }
  parent.addEventListener('removed',retire)
  function tick(){
    frame=requestAnimationFrame(tick)
    if(!parent.visible||!parent.parent||document.hidden)return
    const dt=Math.min(.06,G.time.dt||0)
    const run=12,period=run+4
    elapsed=(elapsed+dt)%(2*period)
    const reverse=elapsed>=period,t=elapsed%period
    const f=Math.min(1,t/run),distance=(reverse?1-f:f)*12-6
    const [x,z]=world(L/2+distance*k,.39*k)
    const [a,b]=world(L/2+(distance+(reverse?-1:1))*k,.39*k)
    h.root.position.set(x,ground(x,z)+.082,z)
    h.root.rotation.y=Math.atan2(a-x,b-z)
    const walk=t<run,anim=walk?'walk':'idle'
    if(h.anim!==anim)h.setAnim(anim)
    h.update(dt,walk?1/config.SPRINT_SPEED:0)
  }
  tick()
}
const legs=[
  [869217,254717,868472,254567],
  [869243,254486,869022,254502],
  [869022,254502,868387,254373],
  [868472,254567,868298,254529,1],
  [868387,254373,868269,254347,1],
  [868269,254347,868298,254529,1],
  [868298,254529,868269,254738],
  [868269,254738,868211,255191],
  [868269,254738,868065,254701],
  [868298,254529,867561,254368],
  [867561,254368,867549,254379],
  [867549,254379,867460,255564],
  [868211,255191,868188,255398],
  [869374,254840,869200,254813,1],
  [869200,254813,869217,254717],
  [869412,254529,869243,254486,1]
]
export function apply(data,frame,key,i,j){
  if(i!==2628||j!==6327)return
  const pos=(a,b)=>frame.position(37+a/1e6,-122-b/1e6)
  const k=frame.span/1931
  fit(data,pos,k)
  legs.forEach(([a,b,c,d,cross],index)=>{
    const [u,v]=pos(a,b),[r,s]=pos(c,d)
    const x=(u+r)/2,z=(v+s)/2,L=Math.hypot(r-u,s-v)
    const cell=data.cells.get(Math.floor(x/128)+','+Math.floor(z/128))
    const id='collegeDurantWalk'+index
    if(!cell||cell.sites.some(site=>site.id===id)||L<k)return
    const C=(r-u)/L,S=(s-v)/L
    const world=(t,w)=>[u+C*t-S*w,v+S*t+C*w]
    if(index===0||index===9){
      for(const f of [.21,.79]){
        const [tx,tz]=world(L*f,1.85*k)
        const part=data.cells.get(Math.floor(tx/128)+','+Math.floor(tz/128))
        if(!part||part.houses.some(h=>Math.hypot(h.x-tx,h.z-tz)<Math.sqrt(h.size)+2*k))continue
        if(!part.trees.some(([X,Z])=>Math.hypot(X-tx,Z-tz)<5*k))part.trees.push([tx,tz,'street'])
      }
    }
    cell.sites.push({kind:'monument',id,x,z,k,world,draw(_,ground,{tri,parent,box},store,offset){
      if(index===0&&L>40*k&&!cell.trees.some(([a,b])=>Math.hypot(a-x,b-z)<8*k))
        commuter(parent,ground,world,L,k,'ucb-college-seminar-commuter')
      if(index===7){
        const [a,b]=world(L*.64,1.53*k),y=ground(a,b)
        const angle=-Math.atan2(S,C)
        box(a,y+.66,b,.82*k,1.32,.24*k,angle,'#53605e')
        box(a,y+1.12,b,.88*k,.55,.29*k,angle,'#193c60')
        box(a,y+1.42,b,.9*k,.045,.32*k,angle,'#e3ac39')
        // Raised numeral on both faces of the entry marker.
        for(const side of [-1,1]){
          const [p,q]=world(L*.64,(1.53+side*.155)*k)
          box(p,y+1.12,q,.067*k,.36,.018*k,angle,'#f0d7a0')
          box(p,y+.95,q,.21*k,.045,.018*k,angle,'#f0d7a0')
          const [m,n]=world(L*.64+side*.05*k,(1.53+side*.155)*k)
          box(m,y+1.27,n,.14*k,.05,.018*k,angle,'#f0d7a0')
        }
        if(store&&offset)store.add(solid(a+offset.x,b+offset.z,.45*k,.16*k,angle,y+offset.y,y+offset.y+1.45,'smooth',{noGrip:true}))
      }
      const panel=(start,end,left,right,lift,color)=>{
        const corners=[[start,left],[start,right],[end,right],[end,left]]
        pave(corners.map(([t,w])=>{
          const [X,Z]=world(t,w*k)
          return [X,ground(X,Z)+lift,Z]
        }),lift,color,ground,tri,0,2.5)
      }
      if(cross){
        const n=Math.max(2,Math.round(L/k-3))
        for(let i=0;i<n;i++){
          const t=L/2+(i-(n-1)/2)*k
          panel(t-.23*k,t+.23*k,-1.32,1.32,.083,'#e5e1cf')
        }
        for(const t of [.56*k,L-.56*k]){
          panel(t-.29*k,t+.29*k,-1,1,.102,'#c69b49')
          for(let j=-5;j<=5;j++)panel(t-.22*k,t+.22*k,j*.17-.024,j*.17+.024,.11,'#e0b75c')
        }
        return
      }
      const n=Math.ceil(L/(1.85*k))
      for(let h=0;h<n;h++){
        const t=L*h/n,end=L*(h+1)/n
        panel(t,end-.024*k,-.97,.97,.082,['#beb8aa','#c4beb0','#bcb6aa'][h%3])
        for(const w of [-1.06,.97])panel(t,end-.013*k,w,w+.09,.085,'#928a79')
      }
    }})
  })
}
