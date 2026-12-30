// Mehrauli · Tombs by the bus terminal. OSM contributors n1038392833.
// Delhi archaeology archive, both Unknown Tomb entries. Court placement inferred.
const id='n1038392833',name='Mehrauli Garden Tombs',owner=11704,lat=28.5210119,lon=77.1832837,angle=-.092
const W=19,D=32,H=0,toe=32,round=false,high=13.2,entry=3.3,axis=0
const anchors=[[-21.4,-11.81],[-20.27,30.3],[25.4,31.18],[23.41,-12.12]]
const grove=[[-17.4,1],[17.47,1.75],[-9.21,-6.41],[7.6,-7.2],[-10.8,28.64],[14.76,29.72],[6.22,35.33],[-6.71,34.19]]
const layout=[["G", "Enclosure", 0, [["Domed tomb", -5.49, -5.49, 10.98, 10.98], ["Vaulted chamber", -3, 19, 6, 6], ["East stair", 11, 3, 2, 6], ["West stair", -13, 3, 2, 6], ["South stair", -1.65, 25, 3.3, 6], ["East passage", 15, -7, 4, 37], ["West passage", -19, -7, 4, 37], ["North court", -15, -8, 30, 17], ["Forecourt", -15, 25, 30, 7], ["East vestibule", 3, 19, 3, 6], ["West vestibule", -6, 19, 3, 6]], [[0, 5.49, 2.34, 0], [3, 22, 0, 1.88], [-3, 22, 0, 1.88], [0, -5.49, 2.34, 0]]], ["1", "Memorial garden", 3.3, [["Chhatri", -3.3, 13.7, 6.6, 6.6], ["East graves", 3.3, 9, 11.7, 16], ["West graves", -15, 9, 11.7, 16], ["Terrace", -3.3, 9, 6.6, 16]], [[0, 25, 3.3, 0], [12, 9, 2, 0], [-12, 9, 2, 0]]]]
const stone=["#c5b495","#b0947c","#d1c5ad","#a89781","#afa287"]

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
  let host
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(!r||r.length!==4||!r.every(p=>anchors.some(([x,z])=>{
      const [u,v]=local(...p)
      return hypot(x-u,z-v)<.91
    })))continue
    if(host||preserved(h)||h.authored||h.lift||h.part||h.profile||h.campusArt||h.model||h.edited||h.entryId||h.residence||h.reviewedShell||h.outlets?.length)return
    host={cell,h}
  }
  if(!host)return
  const {h,cell}=host,state={}
  const [dx,dz]=world(axis,toe)
  const door={id:id+'-main',x:dx,z:dz,normal:-angle,width:entry,length:Math.min(2*W,7),primary:true}
  const plans=layout.map(([code,floorLabel,y,rooms,doors],idx)=>({
    id:code,y,floorLabel,revision:1,building:id,doors,windows:[],footprints:[],furniture:[],features:[],links:[],
    rooms:rooms.map(([name,x,z,w,d],n)=>({name,x,z,w,d,kind:'hall',id:code+n,
      visitRings:[round?circle(4.36):[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]]}))
  }))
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
    if(abs(x)>28||abs(z)>33)return
    const y=(G.player?.pos?.y??0)-state.offset.y-state.Y
    if(abs(x)<1.65&&z>=25&&z<=31)return state.Y+(31-z)*.55
    if(abs(abs(x)-12)<1&&z>=3&&z<=9)return state.Y+(z-3)*.55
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
    if(abs(x)<3.55&&z>4&&z<18)return true
    return (round?hypot(x,z)<4.66:abs(x)<W+.24&&z>-8&&z<32.24)||abs(x-axis)<entry*.54&&z>0&&z<toe+1.6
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
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-18.99,18.99,-31.99,7.99]])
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
    hit(x,z,w,d-.28,bottom,h,0,{noGrip:false,masonry:true})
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


  const buff='#dec199',red='#a85e46',trim='#edd9ae',dark='#635548',moss='#77745c'
  function wall(x,z,w,d,y,h,c){
    block(x,y+h/2,z,w,h,d,c)
    hit(x,z,w,d,y,y+h,0,{noGrip:false,masonry:true})
  }
  // Pointed archivolts. Local u follows the facade and v is the face offset.
  function bay(x,z,y,w,h,t,col){
    const c=cos(t),s=sin(t)
    const Q=(u,r,v)=>P(x+u*c-v*s,y+r,z+u*s+v*c)
    const face=(A,B,C,E,k)=>{quad(A,B,C,E,k);quad(E,C,B,A,k)}
    const arch=u=>h*(.54+.395*Math.sqrt(max(0,1-u*u*.76-u*.24)))
    for(const a of sides){
      for(let j=0;j<5;j++){
        const f=j/5,g=(j+1)/5,u=a*w*f*.5,v=a*w*g*.5,b=arch(f),d=arch(g)
        for(const l of [-.17,.17]){
          face(Q(u,b,l),Q(v,d,l),Q(v,h,l),Q(u,h,l),col)
          face(Q(u,b,l*1.04),Q(v,d,l*1.04),Q(v,d+.082,l*1.04),Q(u,b+.082,l*1.04),trim)
        }
        face(Q(u,b,-.17),Q(u,b,.17),Q(v,d,.17),Q(v,d,-.17),dark)
      }
    }
  }

  function drum(x,z,y,r,h,n,c){
    for(let j=0;j<n;j++){
      const t=j*2*PI/n
      block(x+r*sin(t),y+h/2,z+r*cos(t),2*r*Math.tan(PI/n)+.014,h,.24,c,-t)
    }
  }
  function dome(x,z,y,r,h,col){
    const pt=(j,m,off)=>{
      const t=PI*j/20,u=m*PI/24,a=(r-off)*cos(u)
      return P(x+sin(t)*a,y+(h-off)*sin(u),z+cos(t)*a)
    }
    for(let j=0;j<40;j++)for(let m=0;m<12;m++){
      quad(pt(j,m,0),pt(j+1,m,0),pt(j+1,m+1,0),pt(j,m+1,0),col)
      quad(pt(j,m,.24),pt(j,m+1,.24),pt(j+1,m+1,.24),pt(j+1,m,.24),buff)
    }
    for(let n=0;n<7;n++)block(x,y+h+n*.089,z,.58-.078*n,.104,.58-.078*n,stone[3])
  }
  deck(0,12,38,40,0,-1.82,joint)
  path([[-1.63,31.98],[1.63,31.98],[4.7,39.24],[1.59,39.24]])
  for(const a of sides){
    wall(a*18.8,12,.4,40,0,1.54,joint)
    for(let j=0;j<40;j++){
      block(a*18.8,1.59,-7.5+j,.48,.14,.98,pick())
      for(let k=0;k<4;k++)block(a*18.58,.19+.383*k,-7.5+j,.074,.359,.981,pick(old))
    }
    wall(a*10.5,-7.8,17,.4,0,1.48,joint)
    for(let j=0;j<20;j++)for(const x of [a*15.87,a*17.54])
      block(x,.008,2*j-7,1.653,.02,1.978,pick())
  }
  for(let j=0;j<15;j++)for(let n=0;n<12;n++)
    block((j-7)*2,.01,7.25+n*2.09,1.975,.027,2.07,pick())
  for(let i=-7;i<=7;i++)for(let j=0;j<6;j++)
    block(i*1.91,.007,-6.67+j*2.21,1.894,.021,2.194,pick())
  // Square grave chamber, three pointed openings on each elevation.
  for(let j=0;j<4;j++){
    const t=j*PI/2,c=cos(t),s=sin(t)
    function piece(u,y,v,w,h,d,k){block(u*c-v*s,y,u*s+v*c,w,h,d,k,t)}
    for(const u of [-4.92,-1.58,1.58,4.92]){
      const w=abs(u)>3?1.14:.84
      piece(u,2.43,4.92,w,4.86,1.14,stone[1])
      hit(u*c-4.92*s,u*s+4.92*c,w,1.14,0,4.86,t)
      for(let i=0;i<11;i++)piece(u,.217+.436*i,5.497,w-.024,.418,.043,pick())
      piece(u,2.52,4.35,w+.12,.17,1.31,trim)
    }
    for(const u of [-3.18,0,3.18]){
      for(const v of [4.5,5.33])bay(u*c-v*s,u*s+v*c,0,2.37,4.86,t,stone[1])
    }
    piece(0,4.95,4.95,11,.28,1.16,red)
    piece(0,5.17,5.15,11.31,.135,1.22,'#326b85')
    piece(0,5.32,5.43,12.37,.205,1.49,red)
    piece(0,5.98,5.03,10.98,1.13,.92,buff)
    for(let n=-7;n<=7;n++){
      piece(n*.696,4.77,5.67,.169,.27,.98,dark)
      piece(n*.696,4.53,5.54,.157,.23,.58,stone[3])
      piece(n*.696,6.68,5.15,.54,.48,.51,stone[1])
      piece(n*.696,6.99,5.15,.26,.16,.28,trim)
    }
    piece(4.98,6.48,4.98,.55,2.23,.55,red)
    piece(4.98,7.64,4.98,.76,.22,.76,buff)
    piece(4.98,7.84,4.98,.44,.21,.44,stone[2])
  }
  // Bridge the square cornice into the dome with corner squinches.
  for(const a of sides)for(const b of sides){
    for(let i=0;i<7;i++)block(a*(4.52-i*.106),5.08+i*.191,b*(4.52-i*.106),1.11+i*.216,.21,.39,stone[3],a*b*PI/4)
  }
  // Seal the spandrels between the square chamber and polygonal drum.
  for(let j=0;j<48;j++){
    const ring=(i,outer)=>{
      const t=i*PI/24,a=sin(t),b=cos(t),r=outer?5.18/max(abs(a),abs(b)):4.73
      return P(r*a,6.38,r*b)
    }
    const A=ring(j,false),B=ring(j+1,false),C=ring(j+1,true),E=ring(j,true)
    quad(A,B,C,E,buff)
    quad(E,C,B,A,stone[1])
  }
  drum(0,0,6.25,4.98,1.39,16,stone[3])
  drum(0,0,7.47,5.06,.18,32,trim)
  dome(0,0,7.64,5.03,4.6,'#88765f')
  for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)
    block(i*.94,.011,j*.94,.926,.026,.926,pick())
  // South chamber is open through both flanks below the terrace.
  deck(0,17,30,16,3.3,3.01,joint)
  wall(0,14,30,10,0,3.04,stone[3])
  for(const a of sides){
    for(let j=0;j<9;j++)for(let k=0;k<7;k++)
      block(a*(6.5+j*.995),.216+.43*k,25.015,.979,.412,.072,pick(old))
    wall(10.53*a,22,8.94,6,0,3.05,stone[3])
    wall(4.53*a,19.23,3.06,.46,0,3.05,stone[3])
    for(const x of [3.3,5.79])wall(x*a,24.74,.51,.52,0,3.05,stone[3])
    bay(4.55*a,24.74,0,1.98,3,0,buff)
    for(const z of [19.55,24.45])wall(2.81*a,z,.38,1.1,0,3.04,joint)
    bay(2.81*a,22,0,3.8,3.01,PI/2,buff)
    wall(a*1.45,24.86,2.9,.28,0,3,stone[1])
    stairs(PI,12*a,0,-3,-9,2,0,3.3,20)
    for(let j=0;j<5;j++){
      const x=a*(4.26+2.34*j)
      for(const z of [8.84,25.16]){
        if((z<9&&abs(x)>10)||(z>24&&abs(x)<5))continue
        block(x,1.33,z,1.61,2.56,.096,dark)
        bay(x,z,0,1.61,2.94,0,pick())
      }
    }
  }
  for(let j=0;j<11;j++){
    const t=(j+.5)*PI/11
    block(0,2.28+.63*sin(t),22+2.83*cos(t),5.82,.161,.86,pick(old))
  }
  stairs(0,0,0,31,25,3.3,0,3.3,20,.17)
  for(let j=0;j<30;j++)for(let k=0;k<16;k++)
    block(j-14.5,3.306,k+9.5,.982,.02,.982,pick())
  function grave(x,z,y,w,d){
    wall(x,z,w,d,y,.31,stone[1])
    for(let i=0;i<5;i++)block(x,y+.35+.058*i,z,w*(.84-.117*i),.068,d-.11*i,pick())
  }
  for(const a of sides){
    for(let j=0;j<3;j++)for(let k=0;k<3;k++){
      if(k===1&&j===2)continue
      grave(a*(5.12+3.46*j),12.19+4.88*k,3.32,1.33,2.68)
    }
    for(let j=0;j<14;j++){
      block(a*14.84,3.65,10+j, .26,.7,.983,stone[3])
      block(a*14.84,4.03,10+j,.34,.12,.99,trim)
    }
  }
  for(const x of [-1.12,1.12])grave(x,17,3.36,1.23,2.42)
  for(let i=0;i<8;i++){
    const t=PI/8+i*PI/4,x=3.25*sin(t),z=17+3.25*cos(t)
    wall(x,z,.38,.38,3.31,3.04,red)
    for(const [h,w] of [[3.48,.66],[3.72,.49],[5.97,.56],[6.19,.86]])
      block(x,h,z,w,.19,w,stone[1])
    const u=t+PI/8
    block(3.11*sin(u),6.4,17+3.11*cos(u),2.82,.25,1.12,red,-u)
    block(3.04*sin(u),6.69,17+3.04*cos(u),2.62,.32,.43,joint,-u)
  }
  // Petal band below the canopy crown and a raised frieze.
  for(let j=0;j<40;j++){
    const t=j*PI/20
    block(3.03*sin(t),7.32,17+3.03*cos(t),.33,.28,.21,stone[2],-t)
    block(3.02*sin(t),7.51,17+3.02*cos(t),.18,.16,.17,buff,-t)
  }
  drum(0,17,6.8,2.94,.61,16,buff)
  dome(0,17,7.37,3.03,2.87,moss)
  drum(14.65,24.54,0,1.11,3.76,8,stone[3])
  drum(14.65,24.54,3.73,1.17,.18,8,trim)
  hit(14.65,24.54,2.24,2.24,0,3.92)
}
