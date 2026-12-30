// Jharokha Tombs · OSM contributors w1425219683 (precinct).
// Delhi Archaeology Unknown Tombs, sections 1-2. Relative position and heights,
// cenotaphs and ancillary rooms interpreted. Both occupants unidentified.
const id='w1425219683',name='Jharokha Tombs',owner=11704,lat=28.518662,lon=77.1854531,angle=-.123
const W=14.5,D=7,H=.14,toe=10,round=false,high=10.75,entry=3.5,axis=0
const grove=[[-16,4],[-17,-5.6],[-10.1,-13.5],[1,-14],[9.2,-12.5],[17,-6.2],[16.9,4.6],[12.58,9.7],[-23,-5],[24,-8]]
const layout=[["G", "Tomb enclosure", 0.14, [["Jharokha chamber", -12.25, -5.7, 9.4, 9.4], ["Eastern tomb", 2.85, -5.7, 9.4, 9.4], ["South steps", -8.8, 3.7, 2.5, 1.55], ["East steps", -2.85, -2.25, 1.55, 2.5], ["North steps", -8.8, -7.25, 2.5, 1.55], ["Keeper’s room", -2.73, -9.1, 2.73, 3.32], ["Service store", 0, -9.1, 2.73, 3.32], ["Passage", -2.85, -5.78, 5.7, 9.48], ["Stone court", -14.5, 3.7, 29, 3.3], ["West walk", -14.5, -9.4, 2.25, 13.1], ["East walk", 12.25, -9.4, 2.25, 13.1], ["North court", -12.25, -9.4, 24.5, 3.7]], [[-7.55, 3.7, 2.3, 0], [-7.55, -5.7, 2.3, 0], [-2.85, -1, 0, 2.3], [7.55, 3.7, 2.3, 0], [7.55, -5.7, 2.3, 0], [2.85, -1, 0, 2.3], [12.25, -1, 0, 2.3], [-1.35, -5.78, 1.5, 0], [1.35, -5.78, 1.5, 0], [0, -7.53, 0, 1.31], [0, 7, 3.5, 0]]]]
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
  const ring=[world(-W,-9.4),world(W,-9.4),world(W,D),world(-W,D)]
  const item={x:a,z:b,rim:[ring],size:2*W*(D+9.4),lift:0,part:false}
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
    if(abs(x)>28||abs(z)>24)return
    const y=(G.player?.pos?.y??0)-state.offset.y-state.Y

    if(abs(x)<1.75&&z>=7&&z<=10)return state.Y+H*(10-z)/3
    if(abs(x+7.55)<1.25&&abs(z+1)>=4.7&&abs(z+1)<=6.25)return state.Y+H+.54*(6.25-abs(z+1))/1.55
    if(abs(z+1)<1.25&&x>=-2.85&&x<=-1.3)return state.Y+H+.54*(-1.3-x)/1.55
    if(abs(x+7.55)<=4.7&&abs(z+1)<=4.7)return state.Y+.68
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
    return abs(x)<15.1&&z> -9.8&&z<7.46||abs(x)<2.55&&z>6&&z<16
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
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-14.5,14.5,-7,9.4]])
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
    hit(x,z,w-.19,d-.32,bottom,h,0,{noGrip:false,masonry:true})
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

  const ochre='#b98555',lime='#d8be96',clay='#ae694c',redStone='#9e5037',soot='#554339',iron='#403d3b'
  const rubble=['#916a4c','#a77c59','#b48963','#ba9778','#956749','#745441','#b59d82']
  deck(0,-1.2,29,16.4,H,-3.8,'#8d745a')
  deck(-7.55,-1,9.4,9.4,.68,H,ochre)
  stairs(0,0,0,10,7,3.5,0,H,3)
  stairs(0,-7.55,-1,6.25,4.7,2.5,H,.68,3)
  stairs(PI,-7.55,-1,6.25,4.7,2.5,H,.68,3)
  stairs(-PI/2,-7.55,-1,6.25,4.7,2.5,H,.68,3)
  for(let row=0;row<17;row++){
    let start=-14.5
    while(start<14.48){
      let end=min(14.5,start+.71+rnd()*1.21)
      if(14.5-end<.31)end=14.5
      block((start+end)/2,H+.005,-8.92+row*.963,end-start-.019,.021,.949,pick(old),.006*rnd())
      start=end
    }
  }
  function rosette(x,y,z,t,r,col){
    const c=cos(t),s=sin(t)
    for(let i=0;i<8;i++){
      const a=PI*i/4
      block(x+c*r*.7*cos(a),y+r*.7*sin(a),z+s*r*.7*cos(a),r*.48,r*.49,.072,col,t)
    }
    block(x,y,z,r*.61,r*.62,.096,ochre,t)
  }
  function tomb(cx,west){
    const y=west?.68:H,eave=west?5.26:5.04
    for(let j=0;j<4;j++){
      const t=j*PI/2,c=Math.round(cos(t)),s=Math.round(sin(t))
      const Q=(u,v)=>[cx+c*u-s*v,-1+s*u+c*v]
      function facing(u,v,base,w,h,d,col,solid=false){
        const [x,z]=Q(u,v)
        block(x,y+base+h/2,z,w,h,d,col,t)
        if(solid)hit(x,z,s?d:w,s?w:d,y+base,y+base+h)
      }
      for(const a of sides){
        facing(a*2.925,4.235,0,3.55,eave,.93,west?lime:ochre,true)
        for(let k=0;k<13;k++){
          let u=1.15
          while(u<4.69){
            let end=min(4.7,u+.3+.66*rnd())
            if(4.7-end<.24)end=4.7
            if(k<4||rnd()<.17+.34*(k>10))facing(a*(u+end)/2,4.704,k*.38,end-u-.016,.363,.057,pick(rubble))
            u=end
          }
        }
        if(!west){
          facing(a*2.93,4.76,.61,1.54,2.59,.071,clay)
          bay(...Q(a*2.93,4.78),y+.61,1.54,2.65,t,lime,.058)
          for(const sig of sides)facing(a*2.93+sig*.824,4.8,.52,.11,2.88,.082,lime)
          for(const sy of [.52,1.84,3.4])facing(a*2.93,4.8,sy,1.76,.108,.092,lime)
          const [x,z]=Q(a*1.73,4.82)
          rosette(x,y+3.46,z,t,.231,creamTone)
          for(let k=0;k<4;k++)facing(a*(1.86+.72*k),4.75,4.26,.34,.48,.074,redStone)
        }
        facing(a*1.184,4.72,.04,.174,2.34,.17,west?redStone:lime)
        facing(a*1.37,4.74,3.22,.143,1.05,.104,west?clay:lime)
        facing(a*1.21,4.78,2.29,.43,.15,.37,creamTone)
        if(!west){
          // Open iron leaves sit against the reveals.
          for(let k=0;k<7;k++)facing(a*1.1,3.78+k*.147,0,.046,2.34,.049,iron)
          for(const sy of [.17,1.03,2.21])facing(a*1.1,4.21,sy,.063,.063,.95,iron)
        }
        // Interior plaster ribs and small bracket blocks.
        for(let k=0;k<3;k++)facing(a*2.47,3.71-k*.095,3.93+k*.195,.44+k*.19,.17,.24,west?redStone:lime)
        const [ix,iz]=Q(a*2.3,3.765)
        rosette(ix,y+2.91,iz,t,.35,west?clay:lime)
      }
      if(west&&j===1)facing(0,4.21,0,2.32,eave,.92,ochre,true)
      bay(...Q(0,4.21),y,2.3,3.86,t,west?clay:lime,.5)
      facing(0,4.21,3.86,2.3,eave-3.86,.95,west?lime:ochre)
      facing(0,4.76,4.19,3.08,.127,.13,west?redStone:lime)
      if(west){
        facing(0,4.78,2.44,2.67,.22,.34,redStone)
        facing(0,4.83,2.66,2.96,.143,.45,ochre)
        facing(0,4.74,3.01,.56,.71,.071,soot)
        if(j===0)for(const a of sides){
          const u=a*2.88
          facing(u,4.74,1.48,1.55,2,.12,'#463328')
          facing(u,5.08,1.34,2.12,.225,1.03,redStone)
          for(const l of sides){
            facing(u+l*.69,5.37,1.55,.164,1.93,.23,redStone)
            for(let n=0;n<3;n++)facing(u+l*.68,4.93+.09*n,.77+n*.19,.29,.21,.49+.18*n,clay)
          }
          bay(...Q(u,5.37),y+1.52,1.39,2.03,t,clay,.11)
          for(let k=0;k<3;k++)facing(u,5.13,3.51+k*.115,1.99+.12*k,.113,1.02+.122*k,redStone)
        }
      }
      facing(0,4.24,eave-.19,9.56,.203,1.11,west?stone[2]:lime)
      facing(0,4.12,eave,9.4,.18,1.23,pick(rubble))
      // Corner squinches carry the transition to an octagonal drum.
      facing(3.45,3.45,eave-.34,2.48,.46,2.46,stone[2])
    }
    drum(cx,-1,y+eave,3.91,.76,8,west?'#98735a':'#af895e')
    drum(cx,-1,y+eave+.66,3.88,.18,32,'#806345')
    dome(cx,-1,y+eave+.8,3.8,west?3.52:3.77,west?'#97634c':'#987656')
    for(const a of sides)for(const v of sides){
      const x=cx+a*4.34,z=-1+v*4.34
      if(!west){
        drum(x,z,y+eave,.184,.86,8,ochre)
        for(let k=0;k<3;k++)block(x,y+eave+.86+k*.094,z,.48-.11*k,.11,.48-.11*k,lime)
      }
    }
    for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)
      block(cx+i*.864,y+.021,-1+j*.864,.843,.036,.841,pick(west?['#bd9270','#c9a680','#b68f6b']:old))
    // Uninscribed low memorial stone. Keep a route around all four sides.
    wall(cx,-1,1.23,2.23,y,.29,stone[1])
    for(let i=0;i<5;i++)block(cx,y+.32+i*.065,-1,1.19-.14*i,.073,2.16-.15*i,west?redStone:stone[2])
  }
  const creamTone='#e2c398'
  tomb(-7.55,true);tomb(7.55,false)
  // Shallow ancillary rooms tucked against the rear court wall.
  wall(0,-9,5.46,.2,H,2.71,joint)
  for(const a of sides){
    wall(2.61*a,-7.44,.23,3.32,H,2.71,ochre)
    for(const l of sides)wall(a*1.35+l*1.035,-5.88,.57,.22,H,2.68,lime)
    wall(a*1.35,-5.88,1.5,.22,2.39,.43,ochre)
    wall(a*1.35,-8.57,1.94,.51,H,.49,stone[4])
    for(let j=0;j<4;j++)block(a*1.35-.59+j*.4,.81,-8.54,.31,.35,.27,pick())
  }
  for(const z of [-8.58,-6.28])wall(0,z,.21,.89,H,2.68,ochre)
  block(0,2.92,-7.44,5.61,.17,3.6,pick())
  for(const a of sides){
    for(let j=0;j<18;j++){
      const x=a*(1.96+j*.69)
      const trim=j===0?entry/2-(1.96-.348):0
      wall(x+a*trim/2,6.81,.696-trim,.35,H,.45+rnd()*.234,pick(rubble))
    }
    wall(a*14.28,-1.25,.44,16.3,-1,1.94,joint)
    for(let i=0;i<42;i++)block(a*14.28,1.26,-9.02+i*.38,.05,.78,.044,iron)
    block(a*14.28,1.64,-1.22,.06,.074,16.3,iron)
    wall(a*8.55,-9.22,11.61,.34,-1,1.81,joint)
  }
  path([[-1.73,9.97],[1.73,9.97],[1.97,16.38],[-1.97,16.38]])
}
