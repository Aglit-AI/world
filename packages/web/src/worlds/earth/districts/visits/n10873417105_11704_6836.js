// Mehrauli · Horse Stable. OSM contributors n10873417105.
// Delhi Department of Archaeology, Horse Stable photos 1–2. Arcade divisions,
// dimensions, historic room uses, approach and roof circulation interpreted.
const id='n10873417105',name='Mehrauli Horse Stable',owner=11704,lat=28.5187402,lon=77.1863000,angle=0
const W=18.4,D=3.6,H=.14,toe=3.6,round=false,high=4.48,entry=2.44,axis=0
const grove=[[-21.4,6.3],[-16,-10.41],[-8,-12.1],[4,-11.71],[12,-10.6],[20.7,-11.14],[25,6.87],[16.1,10.2],[-12.27,9.3],[-25,-5]]
const layout=[["G", "Stable arcade", 0.14, [["Keeper’s bay", -16.2, -3.6, 3.6, 7.2], ["Groom’s room", -12.6, -3.6, 3.6, 7.2], ["Tack bay", -9.0, -3.6, 3.6, 7.2], ["West stalls", -5.4, -3.6, 3.6, 7.2], ["Central passage", -1.8, -3.6, 3.6, 7.2], ["East stalls", 1.8, -3.6, 3.6, 7.2], ["Water bay", 5.4, -3.6, 3.6, 7.2], ["Fodder store", 9.0, -3.6, 3.6, 7.2], ["End chamber", 12.6, -3.6, 3.6, 7.2], ["Roof stair", -18.4, -3.6, 2.2, 7.2]], [[-14.4, 3.6, 2.44, 0], [-10.8, 3.6, 2.44, 0], [-7.2, 3.6, 2.44, 0], [-3.6, 3.6, 2.44, 0], [0.0, 3.6, 2.44, 0], [3.6, 3.6, 2.44, 0], [7.2, 3.6, 2.44, 0], [10.8, 3.6, 2.44, 0], [14.4, 3.6, 2.44, 0], [-14.4, -3.6, 2.44, 0], [-10.8, -3.6, 2.44, 0], [-7.2, -3.6, 2.44, 0], [-3.6, -3.6, 2.44, 0], [0.0, -3.6, 2.44, 0], [3.6, -3.6, 2.44, 0], [7.2, -3.6, 2.44, 0], [10.8, -3.6, 2.44, 0], [14.4, -3.6, 2.44, 0], [-12.6, 0, 0, 2.46], [-9.0, 0, 0, 2.46], [-5.4, 0, 0, 2.46], [-1.8, 0, 0, 2.46], [1.8, 0, 0, 2.46], [5.4, 0, 0, 2.46], [9.0, 0, 0, 2.46], [12.6, 0, 0, 2.46], [16.2, 0, 0, 2.46], [-17.3, 3.6, 1.54, 0]]], ["R", "Terrace", 4.04, [["Stair landing", -18.4, -3.6, 2.2, 1.78], ["West terrace", -16.2, -3.6, 16.2, 7.2], ["East terrace", 0, -3.6, 16.2, 7.2]], [[-16.2, -2.68, 0, 1.58]]]]
const stone=["#8b7569","#846558","#ae9282","#785e52","#a27d65"]

import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
import {handmade,preserved} from '../handmade.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'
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
  const ring=[world(-W,-D),world(16.2,-D),world(16.2,D),world(-W,D)]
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
  for(const [i,j,x,z,label] of [[0,1,-17.3,-1.82,'Roof stair']]){
    for(const [a,b] of [[i,j],[j,i]])plans[a].features.push({kind:'stairs',name:label,x,z,id:id+a+b,connectionId:id+'-'+i+j,to:[plans[b].id]})
  }
  function mapAt(a,b,y){
    if(!state.ground)return
    const [x,z]=local(a,b),dy=y+state.ground(dx,dz)-state.Y
    if(round&&hypot(x,z)>4.41)return
    for(let q=plans.length-1;q>=0;q--){
      const p=plans[q]
      if(p.id==='G'&&abs(x+17.3)<.84&&z>=-1.82&&z<=3.6)return {name,id:'G',room:'Roof stair',plans,x,z,outline:true,planAngle:angle,obstacles:[]}
      if(dy<p.y-.39||dy>p.y+3.8)continue
      const r=p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(r)return {name,id:p.id,room:r.name,plans,x,z,outline:true,planAngle:angle,obstacles:[]}
    }
  }
  function walkAt(a,b){
    if(!state.offset)return
    const [x,z]=local(a,b)
    if(abs(x)>28||abs(z)>24)return
    const y=(G.player?.pos?.y??0)-state.offset.y-state.Y
    if(abs(x+17.3)<.84&&z>=-1.82&&z<=3.6)return state.Y+4.04*(3.6-z)/5.42+(state.ground(...world(-17.3,3.6))-state.Y)*(z+1.82)/5.42
    if(abs(z)>3.6&&abs(z)<6.4&&abs(x)<15.65){
      const center=3.6*Math.round(x/3.6)
      if(abs(x-center)<1.21)return state.Y+H+(state.ground(...world(center,Math.sign(z)*6.4))-state.Y-H)*(abs(z)-3.6)/2.8
    }
    if(abs(z)<.92&&x>=16.2&&x<=21.6)return state.Y+H+(state.ground(...world(21.6,0))-state.Y-H)*(x-16.2)/5.4
    let best
    for(const f of state.walk){
      const t=f(x,z,y)
      if(t!=null&&abs(y-t)<1.12&&(best==null||abs(y-t)<abs(y-best)))best=t
    }
    if(best!=null)return state.Y+best
  }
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
    return x> -19.1&&x<16.8&&abs(z)<7.1||abs(x)<2.33&&z>3&&z<13||abs(z)<1.93&&x>16&&x<23
  }
  for(const c of data.cells.values())c.houses=c.houses.filter(o=>
    !o.inferred||preserved(o)||o.authored||o.edited||o.campusArt||o.entryId||o.outlets?.length||!clear(o.x,o.z))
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
  if(parent){
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-18.4,16.2,-3.6,3.6]])
    parent.addEventListener('removed',function close(){release?.();parent.removeEventListener('removed',close)})
  }
  const Y=ground(...world(axis,toe)),walk=[]
  if(offset)Object.assign(state,{ground,Y,walk,offset})
  let seed=Math.round(lat*1e7)
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const pick=(a=stone)=>a[Math.floor(rnd()*a.length)]
  const old=['#877968','#a09178','#716b5c','#8f856e','#afa089','#978465']
  const light='#dbceb3',shadow='#665948',joint='#786c59'
  const P=(x,y,z)=>{const [a,b]=world(x,z);return [a,Y+y,b]}
  function block(x,y,z,w,h,d,color,t=0){box(...P(x,y,z),w*k,h,d*k,-angle-t,color)}
  function hit(x,z,w,d,lo,hi,t=0,extra={}){
    if(!store||!offset)return
    const [a,b]=world(x,z)
    store.add(solid(a+offset.x,b+offset.z,w*k/2,d*k/2,-angle-t,Y+lo+offset.y,Y+hi+offset.y,'smooth',{noGrip:true,...extra}))
  }
  function deck(x,z,w,d,h,bottom,color){
    block(x,(bottom+h)/2,z,w,h-bottom,d,color)
    hit(x,z,w-.19,d-(x===-17.3?.46:.22),bottom,h,0,{noGrip:false,masonry:true})
    walk.push((a,b)=>{
      return abs(a-x)<=w/2&&abs(b-z)<=d/2?h:null
    })
  }
  function stairs(t,x,z,from,to,w,lo,hi,count,cheeks=0){
    const c=cos(t),s=sin(t),length=from-to
    const at=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
    const level=v=>lo+(hi-lo)*min(1,max(0,(from-v)/length))
    const slope=(a,b)=>level((b-z)*c-(a-x)*s)
    const mid=(from+to)/2
    hit(...at(0,mid),w,length,min(lo,hi)-.28,max(lo,hi),t,{stair:true,sampleTop:(a,b)=>Y+offset.y+slope(...local(a-offset.x,b-offset.z))})
    walk.push((a,b)=>{
      const u=(a-x)*c+(b-z)*s,v=(b-z)*c-(a-x)*s
      return abs(u)<=w/2&&v<=from&&v>=to?level(v):null
    })
    for(let i=0;i<count;i++){
      const run=length/count,v=from-(i+.5)*run,y=lo+(hi-lo)*(i+1)/count
      const [a,b]=at(0,v)
      block(a,(min(lo,hi)+y)/2-.15,b,w,y-min(lo,hi)+.3,run+.006,pick(),t)
      const [u,r]=at(0,v+run*.44)
      block(u,y-.048,r,w+.02,.078,.075,light,t)
      if(cheeks)for(const sign of sides){
        const [cx,cz]=at(sign*(w+cheeks)/2,v)
        block(cx,(lo+y)/2,cz,cheeks,y-lo+.55,run+.015,pick(old),t)
      }
    }
  }
  function courses(x,z,w,d,lo,hi,rows,wear=0){
    for(let f=0;f<4;f++){
      const t=f*PI/2,c=cos(t),s=sin(t),len=f%2?d:w,b=(f%2?w:d)/2
      for(let j=0;j<rows;j++){
        const rh=(hi-lo)/rows
        let u=-len/2
        while(u<len/2-.02){
          let end=min(len/2,u+.37+rnd()*.86)
          if(len/2-end<.23)end=len/2
          const p=(end+u)/2,v=b+.016+rnd()*.03
          if(rnd()>=wear)block(x+c*p-s*v,lo+rh*(j+.5),z+s*p+c*v,end-u-.015,rh-.019,.097,pick(rnd()<.21?old:stone),t)
          u=end
        }
      }
    }
  }
  function path(points){
    pave(points.map(p=>{const [x,z]=world(...p);return [x,ground(x,z)+.042,z]}),.042,'#c3b294',ground,tri,0,2.3)
  }


  const buff='#dec199',red='#a85e46',trim='#edd9ae',dark='#635548',moss='#77745c'
  function wall(x,z,w,d,y,h,c){
    block(x,y+h/2,z,w,h,d,c)
    hit(x,z,w,d,y,y+h,0,{noGrip:false,masonry:true})
  }
  // Pointed archivolts. Local u follows the facade and v is the face offset.
  function bay(x,z,y,w,h,t,col,depth=.17){
    const c=cos(t),s=sin(t)
    const Q=(u,r,v)=>P(x+u*c-v*s,y+r,z+u*s+v*c)
    const face=(A,B,C,E,k)=>{quad(A,B,C,E,k);quad(E,C,B,A,k)}
    const arch=u=>h*(.516+.432*Math.sqrt(max(0,1-u*u*.52-u*.48)))
    for(const a of sides){
      for(let j=0;j<5;j++){
        const f=j/5,g=(j+1)/5,u=a*w*f*.5,v=a*w*g*.5,b=arch(f),d=arch(g)
        for(const l of [-depth,depth]){
          face(Q(u,b,l),Q(v,d,l),Q(v,h,l),Q(u,h,l),col)
          face(Q(u,b,l*1.04),Q(v,d,l*1.04),Q(v,d+.082,l*1.04),Q(u,b+.082,l*1.04),trim)
        }
        face(Q(u,b,-depth),Q(u,b,depth),Q(v,d,depth),Q(v,d,-depth),dark)
      }
    }
  }




  const sand='#b68158',umber='#654d3b',iron='#413e36',cream='#d2af83'
  const stones=['#675c52','#84654d','#c09466','#887767','#9c7753','#ab9d86','#d5b991','#a98965']
  // A single axial run and nine cross passages. The stair occupies the western end.
  const lower=ground(...world(21.6,0))-Y
  deck(0,0,32.4,7.2,H,min(-1.5,lower-1.5),joint)
  stairs(-PI/2,0,0,21.6,16.2,1.84,lower,H,max(3,Math.ceil(abs(H-lower)/.158)))
  deck(0,0,32.4,7.2,4.04,3.53,umber)
  deck(-17.3,-2.71,2.2,1.78,4.04,-.54,stone[3])
  stairs(0,-17.3,0,3.6,-1.82,1.68,ground(...world(-17.3,3.6))-Y,4.04,23)
  wall(-18.27,0,.26,7.2,-.68,4.74,joint)
  wall(-16.33,.89,.26,5.42,-.68,4.74,stone[1])
  wall(-16.33,-2.71,.26,1.78,-.68,4.31,stone[1])
  for(let i=0;i<24;i++)for(let a of sides){
    const z=3.6-(i+.5)*5.42/24
    block(-17.3+a*.98,4.1,z,.25,.22,.229,pick(stones))
  }
  function dressed(x,z,len,bottom,height,rows,t){
    const c=cos(t),s=sin(t)
    for(let j=0;j<rows;j++){
      let u=-len/2
      while(u<len/2-.01){
        let end=min(len/2,u+.27+rnd()*.61)
        if(len/2-end<.19)end=len/2
        const pos=(u+end)/2,dep=.078+rnd()*.065
        block(x+c*pos,bottom+height*(j+.5)/rows,z+s*pos,end-u-.014,height/rows-.018,dep,pick(stones),t+(rnd()-.5)*.08)
        u=end
      }
    }
  }
  function niche(x,z,a){
    block(x,1.41,z,.254,.39,.12,umber)
    block(x,1.41,z+a*.073,.156,.284,.042,'#443229')
    for(const u of sides)block(x+.151*u,1.41,z+a*.06,.043,.42,.061,cream)
    block(x,1.19,z+a*.058,.39,.059,.11,cream)
    block(x,1.64,z+a*.058,.38,.062,.083,cream)
  }
  for(let i=-4;i<=4;i++){
    const x=i*3.6
    for(const a of sides){
      const z=a*3.24
      bay(x,z,H,2.44,3.15,0,sand,.36)
      block(x,3.41,z,2.44,.24,.72,joint)
      block(x,3.04,a*3.64,2.72,.088,.12,cream)
      for(let j=0;j<7;j++){
        const y=H+(j+.5)*.235
        for(const u of sides)block(x+u*1.26,y,a*3.61,.137,.224,.084,pick(stones))
      }
      // The court edge is graded per threshold rather than assuming a flat park.
      const g=ground(...world(x,a*6.4))-Y
      stairs(a===1?0:PI,x,0,6.4,3.6,2.42,g,H,max(2,Math.ceil(abs(g-H)/.16)))
    }
    for(let n=0;n<4;n++)for(let j=0;j<7;j++){
      block(x-1.35+.9*n,H+.006,(j-3)*.998,.893,.023,.985,pick(old))
      block(x-1.35+.9*n,4.044,(j-3)*.998,.888,.027,.989,pick(stones))
    }
    for(const a of sides)block(x,3.49,a*1.51,3.54,.083,2.89,pick(old))
  }
  for(let i=0;i<=9;i++){
    const x=(i-4.5)*3.6
    for(const a of sides){
      const end=i===0||i===9
      const w=end?.58:1.16,cx=x+(i===0?.29:i===9?-.29:0)
      wall(cx,a*3.24,w,.72,H,3.39,joint)
      dressed(cx,a*3.62,w,H,3.39,10,0)
      if(!end)niche(cx,a*3.71,a)
      const len=i===0?2.88:1.65
      wall(cx,a*(2.88-len/2),w,len,H,3.39,sand)
      for(const u of sides){
        block(cx+u*w/2,1.22,a*2.02,.12,.102,1.59,umber)
        block(cx+u*w/2,.69,a*2.02,.086,1.026,1.61,pick(stones))
      }
    }
    if(i>0)bay(i===9?x-.29:x,0,H,2.46,3.39,PI/2,i===9?cream:stone[1],i===9?.29:.58)
  }
  for(const a of sides){
    // Keep the approach clear between the two banks.
    dressed(0,a*3.61,32.4,3.29,.75,3,0)
    wall(0,a*3.48,32.4,.24,4.04,.28,joint)
    dressed(0,a*3.5,32.4,4.04,.295,1,0)
    for(let j=0;j<30;j++){
      const z=(j-14.5)*.231
      block(a===1?16.12:-18.32,4.19,z,.22,.32,.234,pick(stones))
    }
    for(let i=0;i<17;i++){
      const x=-16+i*2
      if(abs(x)<1||x===-16)continue
      for(let n=0;n<3;n++){
        const z=a*(7.78+n*.14),y=ground(...world(x,z))-Y
        block(x,y+.075+n*.18,z,2,.23,.38,pick(stones))
        hit(x,z,2,.38,y-.04+n*.18,y+.19+n*.18,0,{noGrip:false,masonry:true})
      }
    }
  }
  for(const a of sides){
    dressed(16.205,2.41*a,2.31,-1.24,4.76,15,PI/2)
    for(let j=0;j<6;j++){
      const xx=16.65+j*.9,r=ground(...world(xx,a*1.33))-Y
      const top=H+(lower-H)*(xx-16.2)/5.4+.29
      const base=min(r-.33,top-.38)
      wall(xx,1.23*a,.91,.49,base,top-base,joint)
      block(xx,top,a*1.23,.91,.114,.54,pick(stones))
    }
  }
  dressed(16.22,0,7.2,3.54,.48,2,PI/2)
  // Rear retaining wall and ironwork, set beyond the worn floor.
  for(let i=0;i<19;i++){
    const x=-18+i*2,g=ground(...world(x,-8.73))-Y
    wall(x,-8.73,2,.49,g-.36,1.52,joint)
    dressed(x,-8.48,2,g,1.17,4,0)
    block(x,g+1.92,-8.73,2,.052,.055,iron)
    for(let n=0;n<9;n++)block(x-.9+n*.222,g+1.54,-8.73,.036,.84,.038,iron)
  }
  for(const a of sides){
    const g=ground(...world(19,2.1*a))-Y
    wall(19,a*2.1,.55,2.31,g-.25,1.15,joint)
    dressed(19.27,2.1*a,2.31,g,.91,3,PI/2)
  }
  for(let i=0;i<10;i++){
    const x=-19+i*4
    path([[x,6.36],[x+4.01,6.36],[x+4.01,7.52],[x,7.52]])
    path([[x,-6.36],[x,-7.52],[x+4.01,-7.52],[x+4.01,-6.36]])
  }
  path([[-1.32,7.48],[1.32,7.48],[1.32,12.6],[-1.32,12.6]])
  path([[21.6,-.94],[25,-.94],[25,.94],[21.6,.94]])
}
