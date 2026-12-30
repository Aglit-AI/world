// Rajon ki Baoli · OSM contributors w89583611, gate n1874245964.
// Jamia Millia Islamia documentation sheet 06. Low water and annex alignment interpreted.
const id='q7286369',name='Rajon ki Baoli',owner=11704,lat=28.5203195,lon=77.183436,angle=2.896
const W=11,D=20,H=0,toe=16.8,round=false,high=7.9,entry=4,axis=0
const anchors=[[13.98,-19.97],[-14.67,-19.96],[-14.65,16.79],[-8.6,16.78],[11.14,16.78],[11.13,12.14],[24.71,17.32],[32.37,-2.8],[13.98,-9.8]]
const grove=[[-12,18],[11.9,19],[17,13.3],[28,8],[-14,-14],[9,-22],[-11.8,4.3]]
const layout=[["G", "Garden court", 0, [["North entrance", -11, 14, 22, 2.8], ["West terrace", 6.6, -13, 4.4, 27], ["East terrace", -11, -13, 4.4, 27], ["Well head", -11, -20, 22, 7], ["Tomb pavilion", 13, 3, 6.4, 6.4], ["Prayer hall", 22, -4.85, 4.85, 15.7], ["Mosque courtyard", 11, -6, 11, 18], ["Roof stair", 27, -6, 1.6, 13]], [[0, 16.8, 4, 0], [22, 3, 0, 3]]], ["R", "Mosque roof", 4.7, [["Mosque roof", 22, -4.85, 4.85, 15.7], ["Stair landing", 26.85, 4.55, 1.75, 2.45]], [[26.9, 5.72, 0, 1.55]]], ["B1", "Arcade", -3, [["Stair 1", -6.6, 8.2, 13.2, 5.8], ["Arcade", -6.6, -17.6, 13.2, 4.6], ["Crossing 1", -6.6, -13, 13.2, 1.4], ["East ledge 1", -6.6, -11.6, 1, 19.8], ["West ledge 1", 5.6, -11.6, 1, 19.8], ["East cloister", -10.6, -17.6, 4, 30], ["West cloister", 6.6, -17.6, 4, 30]], [[0, -13, 1.66, 0]]], ["B2", "South gallery", -6, [["Stair 2", -5.6, 2.3999999999999995, 11.2, 5.8], ["South gallery", -5.6, -17.6, 11.2, 4.6], ["Crossing 2", -5.6, -13, 11.2, 1.4], ["East ledge 2", -5.6, -11.6, 1, 14.0], ["West ledge 2", 4.6, -11.6, 1, 14.0]], [[0, -13, 1.66, 0]]], ["B3", "Well passage", -9, [["Stair 3", -4.6, -3.3999999999999995, 9.2, 5.8], ["Well passage", -4.6, -17.6, 9.2, 4.6], ["Crossing 3", -4.6, -13, 9.2, 1.4], ["East ledge 3", -4.6, -11.6, 1, 8.2], ["West ledge 3", 3.5999999999999996, -11.6, 1, 8.2]], [[0, -13, 1.66, 0]]], ["B4", "Reservoir", -12, [["Stair 4", -3.5999999999999996, -9.2, 7.199999999999999, 5.8], ["Reservoir", -3.5999999999999996, -17.6, 7.199999999999999, 4.6], ["Pool", -3.5999999999999996, -13, 7.199999999999999, 4.6]], [[0, -13, 1.66, 0]]]]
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
    if(!r||r.length<8||r.length>10||!r.every(p=>anchors.some(([x,z])=>{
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
    for(let q=0;q<plans.length;q++){
      const p=plans[q]
      if(dy<p.y-.18||dy>p.y+3.01)continue
      const r=p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(r&&(dy<=p.y+2.84||r.name.startsWith("Stair ")))return {name,id:p.id,room:r.name,plans,x,z,outline:true,planAngle:angle,obstacles:[]}
    }
  }
  function walkAt(a,b){
    if(!state.offset)return
    const [x,z]=local(a,b)
    if(abs(x)>33||abs(z)>24)return
    const y=(G.player?.pos?.y??0)-state.offset.y-state.Y
    if(abs(x-27.8)<.8&&z>=-4&&z<=4.55)return state.Y+4.7*(z+4)/8.55
    // Keep the central run continuous across all four landing seams.
    if(abs(x)<3.59&&z<=16.8&&z>=-10.8){
      const u=max(0,14-z),f=min(4,Math.floor(u/5.8))
      return state.Y-3*min(4,f+min(1,(u-f*5.8)/4.48))
    }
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
        return {clipped:true,height:()=>b.base-16,contactBounds:{underside:b.base-16.1,top:b.base-16}}},
      interior(b,{ground}){b.doors.push({...door,y:ground(dx,dz)})}
    }})
  cell.sites.push({...handmade,kind:'monument',id,x:X,z:Z,k,world,local,state,draw})
  const clear=(a,b)=>{
    const [x,z]=local(a,b)
    if((x>=10.95&&x<27&&z>-6&&z<12)||(abs(x)<3.55&&z>4&&z<18))return true
    return (round?hypot(x,z)<4.66:abs(x)<W+.24&&abs(z)<D+.24)||abs(x-axis)<entry*.54&&z>0&&z<toe+1.6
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
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-10.99,10.99,-16.78,19.99],[10.98,26.99,-11.96,5.96],[26.98,28.59,-6.99,5.99]])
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
    hit(x,z,w,d-.32,bottom,h,0,{noGrip:false,masonry:true})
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
      for(let j=0;j<4;j++){
        const f=j/4,g=(j+1)/4,u=a*w*f*.5,v=a*w*g*.5,b=arch(f),d=arch(g)
        for(const l of (w<1.7?[.17]:[-.17,.17])){
          face(Q(u,b,l),Q(v,d,l),Q(v,h,l),Q(u,h,l),col)
          if(w>=1.7)face(Q(u,b,l*1.04),Q(v,d,l*1.04),Q(v,d+.082,l*1.04),Q(u,b+.082,l*1.04),trim)
        }
        if(w>=1.7)face(Q(u,b,-.17),Q(u,b,.17),Q(v,d,.17),Q(v,d,-.17),dark)
      }
    }
  }
  path([[-1.52,16.78],[1.52,16.78],[-7.28,19.47],[-10.07,18.14]])
  path([[-10.1,17.1],[-7.41,17.7],[-12.21,36.4],[-15.2,35.71]])
  deck(0,15.4,22,2.8,0,-1.7,joint)
  for(let i=0;i<22;i++)for(let j=0;j<4;j++)block(i-10.5,.006,14.35+j*.7,.991,.023,.687,pick())
  for(const a of sides){
    deck(a*8.8,.5,4.4,27,0,-.26,joint)
    wall(a*10.81,-1.63,.38,36.74,-4.8,a>0?4.8:5.41,joint)
    for(let j=0;j<30;j++){
      const z=-12.55+.9*j
      block(a*8.8,.006,z,4.36,.018,.882,pick())
      block(a*6.79,.29,z,.31,.58,.898,buff)
      block(a*6.79,.62,z,.4,.12,.899,trim)
      for(let n=0;n<3;n++)block(a*6.79,.76,z+(n-1)*.3,.27,.21,.19,pick())
    }
    deck(a*8.6,-.7,4,34,-3,-3.4,joint)
    for(let j=0;j<=12;j++){
      const z=-13+j*2.25
      wall(a*6.78,z,.4,.37,-3,2.8,buff)
      block(a*6.78,-2.8,z,.59,.38,.53,stone[1])
      block(a*6.78,-1.42,z,.5,.12,.46,trim)
      if(j===12)continue
      bay(a*6.78,z+1.125,-3,1.88,2.78,PI/2,buff)
      block(a*10.61,-1.54,z+1.125,.06,2.78,2.235,pick())
      block(a*10.55,-1.66,z+1.125,.1,1.79,1.46,dark)
      bay(a*10.39,z+1.125,-2.56,1.49,1.91,PI/2,buff)
      for(let n=0;n<3;n++)block(a*8.66,-2.994,z+.375+n*.75,3.87,.024,.738,pick())
    }
    // Accessible rear passage connects the north arcades to the tower.
    wall(a*8.62,14,3.99,.3,-3,2.9,stone[3])
  }
  deck(0,-16.5,22,7,0,-.26,'#bc9e7d')

  wall(0,-19.79,22,.42,-13,13.63,stone[3])
  for(let i=0;i<4;i++){
    const w=6.6-i,z=14-i*5.8,end=z-5.8,y=-3*(i+1)
    stairs(PI,0,z,4.48,0,2*w,y,y+3,i%2?17:16)
    deck(0,end+.66,w*2,1.321,y,y-.31,joint)
    for(let j=0;j<14;j++)block(-w+(j+.5)*w/7,y+.006,end+.66,w/7-.012,.02,1.301,pick())
    for(const a of sides){
      if(i){
        const len=z+17.7
        wall(a*(w+.17),z-len/2,.34,len,y,3,joint)
        for(let j=0;j<Math.ceil(len);j++){
          const v=z-(j+.5)*len/Math.ceil(len)
          for(let n=0;n<5;n++)block(a*w,y+.3+n*.6,v,.079,.574,len/Math.ceil(len)-.016,pick(old))
          if(j%3===1&&v>-12){
            block(a*(w-.054),y+1.42,v,.07,1.68,1.11,dark)
            bay(a*(w-.18),v,y+.59,1.13,1.84,PI/2,stone[1])
          }
        }
      }
      if(i<3)deck(a*(w-.5),(end-13)/2,1,end+13,y,y-.34,pick())
    }
    if(i<3)deck(0,-12.3,2*w-2,1.4,y,y-.3,stone[1])
    deck(0,-15.33,2*w,4.66,y,y-.3,joint)
    const count=i===0?5:3,span=2*w/count
    for(let j=0;j<=count;j++){
      const x=-w+j*span
      wall(x,-13.18,.37,.36,y,2.83,pick())
      block(x,y+.16,-13.18,.54,.31,.54,buff)
      if(j<count)bay(x+span/2,-13.18,y,span-.35,2.78,0,buff)
    }
    for(let j=0;j<7;j++)block(0,y+.007,-13.33-.66*j,w*2,.019,.65,pick(old))
    wall(0,-17.78,2*w,.25,y,2.85,stone[3])
    for(const a of sides)block(a*1.19,y+1.43,-17.58,.31,2.86,.36,trim)
    block(0,y+1.17,-17.61,2.1,2.29,.08,dark)
    bay(0,-17.44,y,2.16,2.68,0,buff)
  }
  deck(0,-10.7,7.2,4.6,-12,-12.4,'#365955')
  for(let j=0;j<107;j++)block(rnd()*6.6-3.3,-11.989,-12.9+rnd()*4.34,.1+.36*rnd(),.012,.026,pick(['#5e8775','#406a60','#567d71']))
  // Circular draw well and raised stone lip above the southern galleries.
  for(let j=0;j<32;j++){
    const t=j*PI/16
    block(2.14*sin(t),.51,-16.47+2.14*cos(t),.432,1.02,.39,pick(),-t)
    block(2.14*sin(t),1.066,-16.47+2.14*cos(t),.47,.108,.51,buff,-t)
    block(0,.018,-16.47,.41,.031,3.98,dark,t)
  }
  hit(0,-16.47,4.42,4.42,0,1.1)
  deck(19,3,16,18,0,-2.12,joint)
  for(let j=0;j<18;j++)for(let i=0;i<16;i++)block(11.5+i,.005,-5.5+j,.985,.022,.987,pick())
  // Three-bay mosque, measured 15.7 x 4.85 m.
  wall(26.7,3,.3,15.7,0,4.35,joint)
  for(const a of sides)wall(24.425,3+a*7.7,4.85,.3,0,4.35,stone[3])
  for(let j=0;j<4;j++){
    const z=-4.56+j*5.04
    wall(22.33,z,.66,.61,0,4.34,stone[1])
    if(j===3)continue
    bay(22.33,z+2.52,0,4.47,4.35,PI/2,buff)
    block(26.51,1.56,z+2.52,.11,3.1,2.09,dark)
    bay(26.29,z+2.52,0,2.1,3.6,PI/2,buff)
    for(let i=0;i<17;i++)block(24.43,3.29+1.06*sin((i+.5)*PI/17),z+.15+.296*i,4.1,.14,.31,pick(old))
  }
  deck(24.5,3,5,15.7,4.7,4.34,stone[3])
  deck(27.8,-5,1.6,2,0,-1.5,joint)
  stairs(PI,27.8,0,4,-4.55,1.6,0,4.7,27)
  deck(27.8,5.775,1.6,2.45,4.7,4.39,stone[1])
  wall(22.18,3,.28,15.7,4.7,.52,buff)
  for(const s of sides)wall(24.5,3+s*7.71,5,.24,4.7,.49,buff)
  // Twelve-column tomb canopy with a sandstone chajja and fluted dome.
  for(const a of sides)for(let i=0;i<4;i++){
    const x=16.2+a*2.76,z=3.44+1.84*i
    const post=(u,v)=>{
      wall(u,v,.31,.31,0,3.21,buff)
      for(const [h,w]of [[.13,.55],[.34,.43],[2.79,.45],[2.96,.61],[3.13,.83]])block(u,h,v,w,.18,w,stone[1])
    }
    post(x,z)
    if(i===1||i===2)post(13.44+1.84*i,6.2+a*2.76)
  }
  block(16.2,3.33,6.2,6.91,.23,6.91,red)
  block(16.2,3.62,6.2,5.99,.36,5.99,stone[3])
  // South frieze, date panel. Preserve the uninscribed grave below.
  block(16.2,3.62,3.17,1.72,.351,.088,red)
  for(const s of sides)block(16.2,3.62+s*.135,3.12,1.62,.022,.033,trim)
  for(let j=0;j<16;j++){
    const t=j*PI/8
    block(16.2+2.85*sin(t),3.91,6.2+2.85*cos(t),1.14,.39,.18,stone[3],-t)
  }
  wall(16.2,6.2,1.16,2.29,.01,.45,'#d5c9af')

  for(let i=0;i<6;i++)block(16.2,.49+i*.057,6.2,.88-i*.097,.077,2.07-.12*i,trim)
  const dome=(j,i)=>{
    const t=j*PI/32,u=i*PI/22,r=(2.85+.06*(j%2))*cos(u)
    return P(16.2+r*sin(t),3.8+2.52*sin(u),6.2+r*cos(t))
  }
  for(let j=0;j<64;j++)for(let i=0;i<11;i++)quad(dome(j,i),dome(j+1,i),dome(j+1,i+1),dome(j,i+1),j%2?moss:stone[3])
  for(let j=0;j<7;j++)block(16.2,6.32+j*.104,6.2,.49-j*.068,.13,.49-j*.068,stone[1])
}
