// Metcalfe Boat House · OSM contributors w1136105953 and w1136105954.
// DDA Mehrauli conservation figures 4, 8–10. Reconstructed low-water walk and roof access.
const id='w1136105953',name='Metcalfe Boat House',owner=11704,lat=28.52250261,lon=77.187617,angle=1.5788
const W=4.655,D=7.45,H=2.58,toe=7.45,round=false,high=7.95,entry=2.1,axis=0
const anchors=[[-W,-D],[W,-D],[W,D],[-W,D]]
const grove=[[-8.47,8.27],[11.1,10.55],[16.62,6.3],[-11.68,11.42],[5.68,17.72],[-5.26,19.63],[-8.56,29.5],[8.2,34.1],[-34.5,-64.8],[-28.1,-61.5],[-23,-62.3],[-14.2,-58.6],[-9.55,-60.8]]
const layout=[["L", "Water level", 0.12, [["Landing", -5.99, -8.9, 11.98, 1.46], ["North quay", -5.99, -7.44, 1.64, 5.44], ["South quay", 4.35, -7.44, 1.64, 5.44], ["Undercroft", -4.65, -2.2, 9.3, 4.4], ["North arches", -16.65, -2.2, 12, 4.4], ["South arches", 4.65, -2.2, 28.8, 4.4]], [[4.65, 0, 0, 2.1], [-4.65, 0, 0, 2.1]]], ["G", "Boat house", 2.58, [["Dovecote", -2.56, -2.46, 5.12, 4.92], ["North passage", -4.65, -2.46, 2.09, 4.92], ["South passage", 2.56, -2.46, 2.09, 4.92], ["Lake steps", -4.35, -7.44, 8.7, 4.98], ["Garden steps", -4.65, 2.46, 9.3, 4.98], ["North carriageway", -16.65, -2.2, 12, 4.4], ["Roof stair", 5.4, 0.32, 7.5, 1.46], ["South carriageway", 4.65, -2.2, 28.8, 4.4]], [[0, 2.45, 2.1, 0], [0, -2.45, 2.1, 0], [2.48, 0, 0, 2], [-2.48, 0, 0, 2]]], ["R", "Parapet", 7.08, [["Roof walk", -2.66, -2.51, 5.32, 5.02], ["Stair head", 2.66, -2.51, 1.99, 5.02], ["Roof landing", 4.65, 0.32, 0.75, 1.46], ["North roof", -4.65, -2.51, 1.99, 5.02]], [[2.66, -1.55, 0, 1.5]]]]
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
  for(const [i,p] of plans.entries())for(const j of [i-1,i+1])if(plans[j]){
    const lake=min(i,j)===0
    p.features.push({kind:'stairs',name:lake?'Lake steps':'Roof stair',x:lake?0:6,z:lake?-5:0,id:id+i+j,connectionId:id+'-'+min(i,j),to:[plans[j].id]})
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
    if(abs(x)>35||abs(z)>24)return
    const y=(G.player?.pos?.y??0)-state.offset.y-state.Y
    if(abs(x)<4.35&&z>=-7.45&&z<=-2.46)return state.Y+.12+(z+7.45)*2.46/4.99
    if(abs(x)<4.65&&z>=2.46&&z<=7.45)return state.Y+(7.45-z)*H/4.99
    if(x>=5.4&&x<=12.9&&abs(z-1.05)<.73&&y>1.95)return state.Y+H+(12.9-x)*.6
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
    if((x>-16.8&&x<33.6&&abs(z)<2.5)||(abs(x)<3.55&&z>4&&z<18))return true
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
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-5.99,5.99,-7.44,8.89],[-16.65,33.45,-2.19,2.19]])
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
    hit(x,z,w===.75 ? .54 : w,d-.26,bottom,h,0,{noGrip:false,masonry:true})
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


  const shale=['#925741','#9a6950','#96614d','#b7805c','#805c48','#ab7553','#a2674b']
  function masonry(x,z,w,d,y,h,rows){
    block(x,y+h/2,z,w,h,d,dark)
    for(let n=0;n<rows;n++)for(const a of sides){
      const r=h/rows,N=Math.max(1,Math.round(w/.52)+(n%2))
      for(let j=0;j<N;j++)block(x-w/2+(j+.5)*w/N,y+r*(n+.5),z+a*d/2,w/N-.014,r-.015,.052,pick(shale))
      const M=Math.max(1,Math.round(d/.61)+(n%2))
      for(let j=0;j<M;j++)block(x+a*w/2,y+r*(n+.5),z-d/2+(j+.5)*d/M,.053,r-.015,d/M-.012,pick(shale))
    }
  }
  // Western path tracks the measured ground to the adjoining terrace.
  for(let i=0;i<15;i++){
    const z=7.43+i*2.55,x=i*.154
    path([[x-2,z],[x+2,z],[x+2.154,z+2.56],[x-1.846,z+2.56]])
    if(i>1&&i<10)for(const a of sides){
      const u=x+a*2.28,v=ground(...world(u,z))-Y
      block(u,v+.23,z,.49,.48,.49,red)
      block(u,v+.5,z,.57,.082,.57,buff)
      hit(u,z,.57,.57,v-.01,v+.541)
      for(let n=0;n<9;n++)block(u+rnd()*.39-.19,v+.57+rnd()*.12,z+rnd()*.39-.19,.11,.18,.12,pick(['#6c873c','#8f9952','#546a36']),PI*rnd())
    }
  }
  // The low stone quays return under the arched horse carriageway.
  deck(0,-8.17,11.98,1.46,.12,-.91,joint)
  for(const a of sides)deck(a*5.17,-4.82,1.64,5.3,.12,-1.02,stone[1])
  deck(0,0,9.3,4.4,.12,-1.12,moss)
  deck(0,0,9.3,4.92,H,H-.26,joint)
  for(let i=0;i<14;i++)for(let j=0;j<7;j++)block(-4.65+(i+.5)*9.3/14,H+.007,-2.46+(j+.5)*4.92/7,.651,.02,.687,pick(shale))
  for(const a of sides){
    const n=a<0?5:12,x=a*(4.65+1.2*n)
    deck(x,0,2.4*n,4.4,.12,-1.03,moss)
    deck(x,0,2.4*n,4.4,H,H-.29,stone[1])
    for(let i=0;i<n;i++){
      const u=a*(5.85+i*2.4)
      block(u,H+.012,0,2.378,.031,4.37,pick(shale))
      for(const b of sides){
        const z=b*1.97
        wall(u-a*1.2,z,.46,.42,.12,2.19,pick(shale))
        bay(u,z,.12,1.96,2.19,0,pick(shale))
        block(u,H+.134,z,2.39,.26,.26,stone[1])
        block(u,H+.306,z,2.39,.098,.32,pick())
      }
    }
    wall(a*(4.65+n*2.4-.12),0,.24,4.4,.12,2.19,joint)
    bay(a*4.52,0,.12,3.92,2.19,PI/2,red)
    wall(0,a*2.07,8.91,.26,.12,2.21,joint)
  }
  stairs(0,0,0,7.45,2.46,9.3,0,H,14,.09)
  stairs(PI,0,0,7.45,2.46,8.7,.12,H,13,.07)
  // Three linked bays, central pointed portal with a deeply recessed frame.
  for(const a of sides){
    for(const b of sides){
      const z=b*2.17
      for(const [x,w] of [[1.84,1.52],[4.38,.52]]){
        masonry(a*x,z,w,.57,H,3.46,11)
        hit(a*x,z,w,.57,H,H+3.46)
      }
      bay(a*3.36,z,H,1.52,2.84,0,red)
      block(a*3.36,H+3.14,z,1.52,.66,.56,pick(shale))
      block(a*3.45,H+3.48,z,2.5,.14,.7,stone[1])
      block(a*1.32,H+2.02,b*2.525,.22,4.02,.186,red)
      block(a*1.49,H+2.01,b*2.554,.063,4.03,.165,trim)
      wall(a*2.41,b*1.57,.39,1.15,H,3.53,stone[1])
    }
    bay(0,a*2.21,H,2.16,3.54,0,stone[1])
    bay(0,a*2.48,H,2.17,3.36,0,red)
    masonry(0,a*2.24,5.19,.54,H+3.45,.84,3)
    block(0,H+4.35,a*2.24,5.56,.13,.83,buff)
    bay(a*2.41,0,H,2,3.55,PI/2,red)
    wall(a*2.41,0,.35,4.42,H+3.54,.79,stone[1])
    for(let j=0;j<4;j++)for(let k=0;k<2;k++){
      const z=k?1.48:-1.48,y=H+.71+j*.56
      block(a*4.49,y,z,.32,.54,.51,pick(shale))
      block(a*4.316,y,z,.053,.265,.23,dark)
    }
  }
  // Brick spandrels and stepped parapets above the side openings.
  for(const a of sides){
    for(const b of sides){
      masonry(a*3.575,b*2.17,2.12,.55,6.08,.81,4)
      block(a*3.575,6.79,b*2.17,2.25,.132,.74,stone[1])
      for(let i=0;i<7;i++)block(a*(2.69+i*.29),6.53,b*2.47,.17,.31,.19,red)
    }
    masonry(a*4.45,0,.34,3.81,6.08,.81,4)
    block(0,7.45,a*2.406,5.18,.26,.25,red)
    block(0,7.63,a*2.406,5.35,.114,.38,buff)
  }
  deck(0,0,9.3,5.02,7.08,6.88,stone[3])
  for(const a of sides){
    wall(0,a*2.405,9.3,.21,7.08,.28,stone[1])
    block(0,7.41,a*2.405,9.36,.083,.26,trim)
  }
  // Join the landing to the mapped swim surface. The player controller
  // submerges the visual rig only, so a deep submerged toe breaks walkAt.
  const foot=ground(...world(0,-12.75))-Y
  stairs(PI,0,0,12.75,8.89,8.55,min(.1,foot),.12,12)
  // Keep a continuous strip of paving beside the maintenance flight.
  stairs(3*PI/2,0,1.05,12.9,5.4,1.46,H,7.08,26,.08)
  for(let i=0;i<26;i++){
    const x=5.4+7.5*(i+.5)/26,h=4.5*(26-i)/26
    for(const a of sides){
      const n=Math.ceil(h/.38)
      for(let j=0;j<n;j++)block(x,H+(j+.5)*h/n,1.05+a*.817,.284,h/n-.013,.043,pick(shale))
    }
  }
  deck(5.025,1.05,.75,1.46,7.08,6.88,stone[3])
  for(let j=-1;j<=1;j++)block(0,.141,-8.12+j*.412,10.98,.038,.394,pick())
  // Delhi Tourism figure 9. Two aerators flank the landing, clear of the swim lane.
  // Plume positions and heights interpreted from the opposite bank.
  for(const [x,z,h] of [[-11.6,-21.5,4.25],[14.7,-18.7,4.6]]){
    const base=ground(...world(x,z))-Y
    for(let j=0;j<15;j++){
      const t=2*PI*j/15,c=cos(t),s=sin(t)
      const rise=h*(.69+.29*rnd()),reach=1.5+1.18*rnd()
      const point=(f,r)=>P(x+c*(.09+reach*f)+s*r,base+.065+4*rise*f*(1-f),z+s*(.09+reach*f)-c*r)
      const tone=['#d3f1f4','#addee6','#ebf9fa','#94cfdc'][j%4]
      for(let i=0;i<10;i++){
        const a=i/10,b=(i+(i<5?1:.35+.5*rnd()))/10,r=.048-.0033*i
        const A=point(a,-r),B=point(a,r),C=point(b,r*.85),D=point(b,-r*.85)
        quad(A,B,C,D,tone)
        quad(D,C,B,A,tone)
      }
      for(let i=0;i<3;i++){
        const f=.4+.56*rnd(),q=.023+.029*rnd()
        box(...point(f,.32*rnd()-.16),q,2.3*q,q,t,tone)
      }
      block(x+c*reach,base+.046,z+s*reach,.28,.037,.055,'#c0e5e4',t+PI/2)
    }
  }
  // Figure 8, low leaf clumps under mature trees along the NE bank.
  // Set back from the mapped edge and leave a path past the viewpoint.
  for(const [u,v] of [[-32,-61],[-27,-59.9],[-24,-60.2],[-15,-57.3],[-11.4,-55.8]]){
    for(let i=0;i<11;i++){
      const x=u+3.7*(rnd()-.5),z=v+1.15*(rnd()-.5)
      const y=ground(...world(x,z))-Y
      if(i%4===0)block(x,y-.028,z,.27+.24*rnd(),.19,.24+.14*rnd(),pick(old),rnd()*PI)
      else for(let j=0;j<7;j++){
        const a=j*2.4+i*.3,r=.13+.2*rnd(),h=.18+.28*rnd()
        const A=P(x-.044*sin(a),y-.035,z+.044*cos(a))
        const B=P(x+.044*sin(a),y-.035,z-.044*cos(a))
        const C=P(x+r*cos(a),y+h,z+r*sin(a))
        const tone=pick(['#556b36','#789041','#435d39','#879751'])
        tri(A,B,C,tone)
        tri(C,B,A,tone)
      }
    }
  }
}
