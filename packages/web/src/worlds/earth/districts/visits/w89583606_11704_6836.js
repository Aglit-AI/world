// Enclosed tomb, Mehrauli. OSM contributors w89583606. Traditional
// name per DDA III/150. The red grave at Balban is a separate monument.
// Sahil Ahuja DSC04453, DSC04457, DSC04467. Gate orientation, court,
// stair runs, missing masses and garden surfaces are interpreted.
const id='w89583606',name='Khan Shahid Tomb',owner=11704,lat=28.5182545,lon=77.1874034,angle=Math.PI
const W=11.8,D=13.5,H=1.53,toe=19.4,round=false,high=8.18,entry=2.8,axis=-3.9
const anchors=[[1.2,18.9],[-6.5,18.2],[-10.5,14.6],[-12.6,9.9],[-14.4,.6],[-14.6,-5.1],[-14.6,-11.2],[-12.1,-15.3],[-8,-18],[-1.5,-18.9],[4.2,-18.2],[11,-14.2],[14.6,-6.5],[13.7,1.5],[11.7,8.7],[7.1,15.1]]
const grove=[]
const layout=[["G","Garden tomb",1.53,[["Tomb chamber",-4.6,-6.6,9.2,9.2],["Entrance pavilion",-2.8,11,5.6,3.8],["East stair",-5.3,14.8,2.8,4.6],["West stair",2.5,14.8,2.8,4.6],["Landing",-5.3,13.6,10.6,1.2],["Garden walk",-6,2.6,12,8.4],["East garden",-11.8,-6.6,7.2,9.2],["West garden",4.6,-6.6,7.2,9.2],["Grave court",-11.8,-13,23.6,6.4],["East terrace",-11.8,2.6,5.8,10.9],["West terrace",6,2.6,5.8,10.9]],[[-3.9,19.4,2.8,0],[3.9,19.4,2.8,0],[0,12.2,2.54,0],[0,2.6,2.26,0],[0,-6.6,2.3,0],[-4.6,-2,0,2.2],[4.6,-2,0,2.2]]]]
const stone=['#b89172','#b37852','#ac7152','#875843','#ad8a71','#855d48','#ce9c71']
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
    if(!r||r.length<7||!r.every(p=>anchors.some(([x,z])=>{
      const [u,v]=local(...p)
      return hypot(x-u,z-v)<1.38
    })))continue
    if(host||preserved(h)||h.authored||h.lift||h.part||h.profile||h.campusArt||h.model||h.edited||h.entryId||h.residence||h.reviewedShell||h.outlets?.length)return
    host={cell,h}
  }
  if(!host)return
  const {h,cell}=host,state={}
  const [dx,dz]=world(axis,toe)
  const door={id:id+'-main',x:dx,z:dz,normal:Math.PI,width:entry,length:Math.min(2*W,7),primary:true}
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
      if(dy<-.52||dy>p.y+3.8)continue
      const r=p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(r)return {name,id:p.id,room:r.name,plans,x,z,outline:true,planAngle:angle,obstacles:[]}
    }
  }
  function walkAt(a,b){
    if(!state.offset)return
    const [x,z]=local(a,b)
    if(abs(x)>28||abs(z)>24)return
    const y=(G.player?.pos?.y??0)-state.offset.y-state.Y
    // The plateau has no lower occupied level. Resolve direct arrivals
    // on its surface even when the unloaded terrain was more than 1 m below.
    if(y<H&&((abs(x)<11.8&&z>=-13&&z<=13.5)||(abs(x)<5.3&&z>13.5&&z<14.8)))return state.Y+H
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
      interior(b,{ground}){for(const sign of sides){
        const [x,z]=world(sign*3.9,toe)
        b.doors.push({...door,id:id+sign,x,z,primary:sign<0,y:ground(x,z)})
      }}
    }})
  cell.sites.push({...handmade,kind:'monument',id,x:X,z:Z,k,world,local,state,draw})
  const clear=(a,b)=>{
    const [x,z]=local(a,b)
    if(abs(x)<6.1&&z>4&&z<24)return true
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
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-11.8,11.8,-13.5,13],[-5.3,5.3,-14.8,-13.5]])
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
    hit(x,z,w,d,bottom,h,0,{noGrip:false,masonry:true})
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

  const plaster=['#ae7248','#c18251','#bc8a63','#bb784b'],red='#984525'
  deck(0,.25,23.6,26.5,H,-1.92,'#908454')
  deck(0,14.15,10.6,1.3,H,-1.78,joint)
  for(const s of sides){
    const base=ground(...world(s*3.9,toe))-Y
    stairs(0,s*3.9,0,toe,14.8,2.8,base,H,max(10,Math.ceil((H-base)/.163)),.21)
    path([[s*2.38,19.39],[s*5.41,19.39],[s*3.65,29],[s*.16,29]])
    path([[s*.16,29],[s*3.65,29],[s*1.52+5.9,39],[s*.08+5.9,39]])
  }
  function masonry(x,z,w,d,lo,hi,rows){
    block(x,(lo+hi)/2,z,w,hi-lo,d,'#775039')
    hit(x,z,w,d,lo,hi,0,{noGrip:false,masonry:true})
    courses(x,z,w,d,lo,hi,rows,.079)
  }
  function frame(x,z,t,width,depth,spring,rise,top,base=H){
    const c=cos(t),s=sin(t),r=width/2
    const pt=(u,y,v)=>P(x+c*u-s*v,base+y,z+s*u+c*v)
    const face=(a,b,c,d,col)=>{quad(a,b,c,d,col);quad(d,c,b,a,col)}
    for(const sign of sides){
      for(let j=0;j<12;j++){
        function p(i,w,v){const a=i/12;return pt(sign*(r+w)*(1-a*a),spring+(rise+w)*a,v)}
        face(p(j,0,-depth/2),p(j,0,depth/2),p(j+1,0,depth/2),p(j+1,0,-depth/2),pick(plaster))
        for(const v of [-depth/2,depth/2]){
          const up=i=>pt(sign*(r+.26)*(1-(i/12)**2),top,v)
          face(p(j,0,v),p(j+1,0,v),p(j+1,.26,v),p(j,.26,v),j%4===1?'#a45632':red)
          face(p(j,.26,v),p(j+1,.26,v),up(j+1),up(j),pick(plaster))
        }
      }
      const u=sign*(r+.13)
      block(x+c*u,base+spring/2,z+s*u,.26,spring,depth,red,t)
      if(base===H)hit(x+c*u,z+s*u,.26,depth,base,base+spring,t)
    }
    hit(x,z,width+.52,depth,base+spring,base+top,t)
  }
  // Mirrored stair cheeks flank the dry water outlet beneath the gate.
  for(const s of sides)masonry(s*1.78,16.37,1.19,3.14,-.91,H,8)
  frame(0,17.69,0,1.86,.47,.56,.61,H-.03,0)
  block(0,.58,15.05,2.18,1.35,.46,'#513b2c')
  hit(0,16.31,2.43,3.18,-.7,H)
  for(let k=0;k<9;k++)block(0,H+.021,14.98+k*.342,2.35,.069,.331,pick(),0)
  for(let k=0;k<16;k++){
    const v=18.15+k*.48
    path([[-.72,v],[.72,v],[.72,v+.48],[-.72,v+.48]])
    for(const s of sides)box(...(()=>{const [a,b]=world(s*.797,v);return [a,ground(a,b)+.063,b]})(),.126,.157,.474,0,pick())
  }
  // Ochre gateway, pierced parapet and recessed blind arches.
  frame(0,12.49,0,2.54,1.42,2.69,1.23,4.86)
  for(const s of sides){
    masonry(s*2.185,12.49,1.31,1.42,H,H+4.86,14)
    block(s*2.13,H+2.48,13.249,.73,4.64,.104,pick(plaster))
    masonry(s*7.32,12.97,8.96,.72,-.91,H+.38,8)
    for(let k=0;k<4;k++){
      const x=s*(3.99+2.14*k)
      frame(x,12.97,0,1.19,.56,.76,.56,1.65,H+.38)
      if(k%2===0)block(x,H+1.06,12.97,1.24,1.45,.32,'#865b39')
      hit(x,12.97,2.14,.62,H,H+2.03)
      block(x+s*.96,H+1.191,12.97,.29,1.68,.63,pick(plaster))
    }
    block(s*7.3,H+2.085,12.97,9.05,.144,.88,joint)
    masonry(s*11.46,-.23,.65,25.9,-1.5,H+.91,10)
  }
  masonry(0,-12.65,22.48,.67,-1.58,H+1.13,11)
  block(0,H+4.96,12.49,5.88,.2,1.63,light)
  // Broken octagon, rubble piers, plastered reveals and radial medallions.
  for(let i=0;i<4;i++){
    const t=i*PI/2,c=cos(t),s=sin(t),pt=(u,v)=>[c*u-s*v,-2+s*u+c*v]
    const [x,z]=pt(0,4.29)
    frame(x,z,t,2.26,1.08,2.5,1.27,4.34)
    for(const sign of sides){
      const [a,b]=pt(sign*1.977,4.29),h=i===0?6.33:4.42+rnd()*.94
      masonry(a,b,i%2?1.08:1.18,i%2?1.18:1.08,H,H+h,16)
      for(let j=0;j<12;j++){
        const q=PI*j/6,[u,v]=pt(sign*(1.94+.294*cos(q)),4.884)
        block(u,H+3.43+.294*sin(q),v,.118,.143,.073,j%2?light:red,t)
      }
    }
    if(!i){
      frame(x,z,t,1.27,1.04,.95,.64,2,H+4.34)
      for(const sign of sides)block(sign*1.15,H+5.33,z,.51,2,1.07,pick(plaster))
      block(0,H+6.39,z,5.19,.159,1.32,joint)
    }else block(x,H+4.53,z,2.89,.38,1.093,pick(),t)
    const [a,b]=pt(3.47,3.47),h=[5.6,2.4,3.27,5.92][i],r=t-PI/4
    hit(a,b,3.32,1.23,H,H+h,r)
    block(a,H+h/2,b,3.32,h,1.23,'#72472f',r)
    for(let j=0;j<Math.ceil(h/.32);j++)for(let n=0;n<6;n++){
      const u=(n-2.5)*.55
      for(const sign of sides)block(a+cos(r)*u-sin(r)*sign*.63,H+(j+.5)*.32,b+sin(r)*u+cos(r)*sign*.63,.535,.308,.13,pick(),r)
    }
  }
  for(let j=0;j<15;j++)for(let k=0;k<8;k++)
    block((k-3.5)*.49,H+.009,2.89+j*.78,.481,.034,.764,pick(old))
  for(let j=0;j<11;j++)for(let k=0;k<10;k++){
    const x=(k-4.5)*.741,z=(j-5)*.664
    if(abs(x)+abs(z)<5.78)block(x,H+.006,z-2,.735,.043,.658,pick(old))
  }
  for(let i=0;i<136;i++){
    const x=(rnd()-.5)*21,z=(rnd()-.5)*22
    if(abs(x)>5.44||abs(x)>2.21&&z>4)block(x,H+.019,z,.16+rnd()*.74,.046,.123+rnd()*.32,pick(['#988656','#7f7a49','#867446']),rnd()*PI)
  }
  // Spalled render along the gate and the chipped piers visible from the path.
  // Thin facets share the backing contact, including the wall below the arcade.
  function flakes(cx,cz,w,h,y0,t,count){
    const c=cos(t),s=sin(t)
    for(let j=0;j<count;j++){
      const u=(rnd()-.5)*(w-.22),y=y0+.1+rnd()*(h-.2)
      const a=.032+rnd()*.099,b=.026+rnd()*.067
      const p=(q,v,f)=>P(cx+c*(q+u)-s*f,y+v,cz+s*(q+u)+c*f)
      const A=p(-a,-b*.57,0),B=p(.46*a,-b,0),C=p(a,.33*b,0),D=p(-.46*a,b,0),E=p(0,0,.031)
      const tone=pick(['#84503b','#aa7656','#b88a6b','#c6a580','#785b46','#945c3f'])
      tri(A,B,E,tone);tri(B,C,E,tone);tri(C,D,E,tone);tri(D,A,E,tone)
    }
  }
  for(const s of sides){
    flakes(s*2.16,13.317,.77,4.52,H+.1,0,75)
    flakes(s*7.34,13.43,8.66,1.77,.08,0,155)
    flakes(s*1.97,2.914,1.13,6.13,H,0,126)
    // Surviving fine frame around the recessed opening and a double cornice.
    for(const [u,tint] of [[1.63,red],[1.74,light],[2.61,red],[2.72,joint]])
      block(s*u,H+2.42,13.296,.062,4.74,.083,tint)
    for(const top of [1.36,3.52,4.56])
      block(s*2.17,H+top,13.293,.97,.068,.093,joint)
    for(let j=0;j<9;j++){
      const x=s*(2.96+j*.986)
      block(x,H+.357,13.433,.954,.096,.143,pick(old))
      block(x,H+.192,13.439,.964,.076,.127,red)
    }
    for(const y of [.18,.34])block(s*1.97,H+y,2.936,1.14,.092,.114,pick(old))
    for(let q=0;q<8;q++){
      const a=PI*q/4
      block(s*1.94+.147*cos(a),H+3.43+.147*sin(a),2.914,.057,.063,.079,light)
    }
  }
  for(let j=0;j<17;j++){
    const x=(j-8)*.335
    block(x,H+4.793,13.246,.316,.13,.121,pick(old))
    block(x,H+4.91,13.302,.319,.072,.101,red)
  }
  // A small surviving grave in the garden. No attribution to the prince.
  masonry(7.19,-9.3,1.32,2.82,H,H+.29,2)
  masonry(7.19,-9.3,.85,2.28,H+.29,H+.57,2)
}
