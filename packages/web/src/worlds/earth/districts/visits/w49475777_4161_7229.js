// El Osario · Chichén Itzá. © OpenStreetMap contributors (ODbL)
// https://www.openstreetmap.org/way/49475777
// https://mayanpeninsula.com/osario-chichen-itza/
// Geometry fitted to the mapped outer ring. Course heights, finishes and circulation interpreted from photographs.
const id="w49475777",name="El Osario",owner=4161,lat=20.6813984,lon=-88.5708225,angle=-1.216
const W=14,D=13.8,H=10.1,toe=18.53,round=false,high=12.5,entry=4.2
const anchors=[[-12.3,-13.91],[-2.95,-14.4],[-3.07,-17.93],[2.95,-17.77],[3.07,-14.24],[15.1,-13.93],[15.25,-3.86],[18.78,-3.98],[19.35,2.37],[15.1,2.15],[14.79,14.18],[3.48,14.2],[3.46,18.98],[-2.56,18.82],[-2.54,14.05],[-12.61,14.2],[-12.3,2.17],[-17.07,2.16],[-17.44,-3.67],[-12.67,-3.65]]
const stone=["#bab09a","#c1b8a5","#aa9c80","#cebea5","#aea088"]
const layout=[["C","Cueva",-3.6,[["Cueva funeraria",-3.1,-2.7,6.2,5.4]],[[0,0,1.6,0]]],["T","Templo",10.1,[["Santuario",-4.1,-3.5,8.2,5.4],["Pórtico",-4.1,1.9,8.2,2.1]],[[0,4,4.8,0]]]]
import {G} from '../../../../core.js'
import {handmade,preserved} from '../handmade.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'
import {pave} from '../pavement.js'

const {hypot,sin,cos,PI,abs,max,min}=Math
const C=cos(angle),S=sin(angle),sides=[-1,1]
const circle=(r,n=40)=>Array.from({length:n},(_,i)=>[r*sin(i*2*PI/n),r*cos(i*2*PI/n)])
export function apply(data,frame,key,i,j){
  if(i!==owner||j!==7229)return
  const k=frame.span/2288.338860893
  const [X,Z]=frame.position(lat,lon)
  const local=(a,b)=>[((a-X)*C+(b-Z)*S)/k,((b-Z)*C-(a-X)*S)/k]
  const world=(x,z)=>[X+k*(x*C-z*S),Z+k*(x*S+z*C)]
  let host
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(r?.length!==anchors.length||!anchors.every(([a,b])=>r.some(p=>{
      const [u,v]=local(...p)
      return hypot(u-a,v-b)<.48
    })))continue
    if(host||preserved(h)||h.authored||h.lift||h.part||h.profile||h.campusArt||
        h.model||h.edited||h.entryId||h.residence||h.reviewedShell||h.outlets?.length)return
    host={cell,h}
  }
  if(!host)return
  const {h,cell}=host,state={}
  const [dx,dz]=world(0,toe)
  const door={id:id+'-main',x:dx,z:dz,normal:-angle,length:entry,primary:true}
  const plans=layout.map(([code,floorLabel,y,rooms,doors],idx)=>({
    id:code,y,floorLabel,revision:1,building:id,doors,windows:[],footprints:[],furniture:[],features:[],links:[],
    rooms:rooms.map(([name,x,z,w,d],n)=>({name,x,z,w,d,kind:'hall',id:code+n,
      visitRings:[round?circle(4.36):[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]]}))
  }))
  for(const plan of plans){
    const [x,z]=plan.doors[0]
    plan.features.push({kind:'stairs',name:plan.floorLabel,id:id+'-'+plan.id,x,z,
      connectionId:id+'-stairs',to:plans.filter(p=>p!==plan).map(p=>p.id)})
  }
  function mapAt(a,b,y){
    if(!state.ground)return
    const [x,z]=local(a,b),dy=y+state.ground(dx,dz)-state.Y
    if(round&&hypot(x,z)>4.41)return
    for(let q=plans.length-1;q>=0;q--){
      const p=plans[q]
      if(dy<p.y-.39||dy>p.y+3.8)continue
      const r=p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(r)return {name,id:p.id,room:r.name,plans,x,z,outline:true,planAngle:angle,obstacles:[]}
    }
  }
  function walkAt(a,b){
    if(!state.offset)return
    const [x,z]=local(a,b)
    if(abs(x)>24||abs(z)>24)return
    const y=(G.player?.pos?.y??0)-state.offset.y-state.Y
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
    return (round?hypot(x,z)<4.66:abs(x)<W+.24&&abs(z)<D+.24)||abs(x)<entry*.54&&z>0&&z<toe+1.6
  }
  ;(data.artFootprints??=[]).push(clear)
  // Keep the approach and chase camera clear of inferred vegetation only.
  function keep([a,b,type,meta]){
    if(type==='mapped'||meta?.name||meta?.id)return true
    if(clear(a,b))return false
    const [x,z]=local(a,b)
    const u=-14,v=25.86,t=max(0,min(1+5/hypot(u,v),(x*u+z*v)/(u*u+v*v)))
    return hypot(x-t*u,z-t*v)>3.35
  }
  for(const c of data.cells.values()){
    if(c.trees?.length)c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
}

function draw({world,local,state,k},ground,{box,quad,tri},store,offset){
  const Y=ground(...world(0,toe)),walk=[]
  if(offset)Object.assign(state,{ground,Y,walk,offset})
  let seed=Number(id.slice(1))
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
    hit(x,z,w,d,bottom,h)
    walk.push((a,b)=>abs(a-x)<=w/2&&abs(b-z)<=d/2?h:null)
  }
  function stairs(t,x,z,from,to,w,lo,hi,count,cheeks=0){
    const c=cos(t),s=sin(t),length=from-to
    const at=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
    const level=v=>lo+(hi-lo)*min(1,max(0,(from-v)/length))
    const slope=(a,b)=>level((b-z)*c-(a-x)*s)
    const mid=(from+to)/2
    hit(...at(0,mid),w,length,lo-.28,hi,t,{stair:true,sampleTop:(a,b)=>Y+offset.y+slope(...local(a-offset.x,b-offset.z))})
    walk.push((a,b)=>{
      const u=(a-x)*c+(b-z)*s,v=(b-z)*c-(a-x)*s
      return abs(u)<=w/2&&v<=from&&v>=to?level(v):null
    })
    for(let i=0;i<count;i++){
      const run=length/count,v=from-(i+.5)*run,y=lo+(hi-lo)*(i+1)/count
      const [a,b]=at(0,v)
      block(a,(lo+y)/2-.15,b,w,y-lo+.3,run+.006,pick(),t)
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
  // The seven exposed setbacks support the open remains of the sanctuary.
  // Paired birds in recessed fields, mask stacks and serpent stair rails.
  // https://commons.wikimedia.org/wiki/File:Chichen_Itza_Osario.jpg
  // https://commons.wikimedia.org/wiki/File:Chichen_Itza_Osario_panel.jpg
  const bay=H/7
  for(let level=0;level<7;level++){
    const r=14-level*1.34,y=level*bay,top=y+bay
    for(const side of sides){
      const d=r-2.28
      deck(0,side*(r+2.28)/2,2*r,d,top,level?y:-1.45,joint)
      deck(side*(r+2.28)/2,0,d,4.56,top,level?y:-1.45,joint)
    }
    for(let f=0;f<4;f++){
      const t=f*PI/2,c=cos(t),s=sin(t)
      const slab=(u,h,d,w,v,b,tint)=>block(c*u-s*d,h,s*u+c*d,w,v,b,tint,t)
      const cells=Math.round((r-2.8)/.76)
      for(const side of sides){
        const width=(r-2.8)/cells
        for(let a=0;a<cells;a++){
          const x=side*(2.8+(a+.5)*width)
          for(let j=0;j<3;j++)slab(x,y+.19+j*.379,r+.088-.035*j,width-.013,.366,.21,pick())
          slab(x,top-.225,r+.087,width,.135,.25,shadow)
          slab(x,top-.095,r+.156,width-.011,.19,.36,pick())
          slab(x,top+.006,r-.63,width, .025,1.33,pick())
        }
        const n=r>10?2:1,widthPanel=(r-3.12)/n
        for(let i=0;i<n;i++){
          const q=side*(3.01+widthPanel*(i+.5))
          slab(q,y+.669,r+.176,widthPanel*.87,.724,.061,joint)
          slab(q,y+.652,r+.216,widthPanel*.84,.592,.056,pick())
          for(const k of sides){
            const center=q+k*widthPanel*.185
            for(let a=0;a<5;a++)slab(center+k*a*.105,y+.543+a*.033,r+.26,.085,.193+a*.031,.092,pick(old))
            slab(center-k*.095,y+.784,r+.263,.177,.139,.088,light)
            slab(center-k*.218,y+.732,r+.27,.12,.069,.071,pick(old))
          }
        }
      }
    }
  }
  for(let f=0;f<4;f++){
    const t=f*PI/2,c=cos(t),s=sin(t)
    const place=(u,y,d,w,h,b,tint)=>block(c*u-s*d,y,s*u+c*d,w,h,b,tint,t)
    stairs(t,0,0,toe,5.96,4.2,0,H,43,.78)
    for(const side of sides){
      for(let j=0;j<62;j++){
        const u=side*2.49,d=toe-(j+.5)*(toe-5.96)/62,y=H*(j+.5)/62
        for(const strand of sides)place(u+.208*strand*sin(j*.595),y+.369+.057*strand*cos(j*.595),d,.28,.24,.264,pick())
      }
      const u=side*2.49
      place(u,.172,toe+.247,.92,.352,1.54,pick())
      for(const [v,w,d,lo,hi] of [[.247,.92,1.54,-.004,.348],[.28,.81,1.17,.35,.59],[.25,.94,1.33,.54,.9],[.055,.8,.681,.852,1.018]])
        hit(c*u-s*(toe+v),s*u+c*(toe+v),w,d,lo,hi,t)
      place(u,.47,toe+.28,.81,.24,1.17,shadow)
      place(u,.72,toe+.25,.94,.36,1.33,stone[3])
      place(u,.935,toe+.055,.8,.166,.681,pick())
      for(const k of sides){
        place(u+k*.263,.772,toe+.92,.136,.09,.066,joint)
        place(u+k*.319,.539,toe+.797,.101,.183,.11,light)
      }
      for(let i=0;i<4;i++){
        const x=side*4.38,y=H+.211+i*.41
        place(x,y,4.42,.894,.407,.7,pick())
        place(x,y+.063,4.803,.231,.113,.35,pick(old))
        for(const k of sides)place(x+k*.253,y+.066,4.784,.164,.11,.109,shadow)
      }
      hit(c*side*4.38-s*4.42,s*side*4.38+c*4.42,.94,.77,H,H+1.7,t)
    }
  }
  for(const s of sides){
    for(let j=0;j<5;j++){
      block(s*3.1,H+.235+j*.445,2.93,.64,.437,.64,pick())
      block(s*3.1,H+.235+j*.445,3.264,.412,.27,.061,pick(old))
    }
    hit(s*3.1,2.93,.7,.71,H,H+2.39)
    block(s*3.1,H+2.27,2.93,.87,.21,.89,stone[3])
    for(let i=0;i<9;i++)block(s*4.16,H+.273,-3+i*.67,.71,.43+rnd()*.41,.655,pick(old))
    hit(s*4.16,-.31,.71,6.07,H,H+.66)
  }
  block(0,H+.73,-3.32,2.88,.204,.89,pick())
  for(let i=-2;i<=2;i++)block(i*.548,H+.319,-3.32,.291,.651,.506,pick(old))
  hit(0,-3.32,2.9,.91,H,H+.831)
  // The shaft and natural chamber are documented. A spiral descent inside
  // the shaft provides continuous game circulation, not historic stair fabric.
  const low=-3.6,N=72,theta=PI/18
  const polar=(r,t,y)=>P(r*sin(t),y,r*cos(t))
  for(let i=0;i<N;i++){
    const a=i*theta,b=a+theta,y=H-(i+1)*(H-low)/N
    const inner=.57,outer=2.27
    quad(polar(outer,a,y),polar(outer,b,y),polar(inner,b,y),polar(inner,a,y),pick())
    quad(polar(inner,a,y),polar(inner,a,y+.192),polar(outer,a,y+.192),polar(outer,a,y),pick(old))
    const t=a+theta/2
    hit(1.42*sin(t),1.42*cos(t),.307,1.72,y-.12,y,-t,{stair:true})
  }
  for(let i=0;i<28;i++){
    const t=2*PI*i/28,r=3.39+.12*rnd()
    const x=r*sin(t),z=r*cos(t)
    block(x,-1.61,z,.92,4.11,.7,pick(old),-t)
    hit(x,z,.92,.71,low-.4,.26,-t)
  }
  hit(0,0,1,1,low,H)
  block(0,(H+low)/2,0,1,H-low,1,old[0])
  deck(0,0,6.91,6.91,low,low-.3,old[0])
  for(const s of sides){
    block(s*2.66,low+.26,0,.68,.55,2.11,pick())
    hit(s*2.66,0,.68,2.11,low,low+.55)
  }
  path([[-2.28,toe+.11],[2.28,toe+.11],[2.63,toe+5],[-2.58,toe+4.61]])

}
