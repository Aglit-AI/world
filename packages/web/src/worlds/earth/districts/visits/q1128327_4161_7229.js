// El Castillo (structure 5B18), Chichén Itzá. Stacked temple levels.
// OpenFreeMap z14, 4161/7229 • © OpenStreetMap contributors, ODbL.
// INAH, Arqueología 55, "Los estudios arqueoastronómicos de El Castillo"
// https://revistas.inah.gob.mx/index.php/arqueologia/article/download/13161/14281/26315
// INAH access perimeter, 16 April 2025. The game opens the four axial approaches.
// Profiles interpreted from Commons: Chichen_Norte.JPG, Chichen_Itza_3.jpg,
// Serpent_head_at_the_base_of_El_Castillo.jpg, Luka Peternel's 2016 west
// and south views. Block joints, rail details and weathering are estimates.
import {G} from '../../../../core.js'
import {handmade,preserved} from '../handmade.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'

const id='Q1128327', angle=.421, turn=Math.PI/2
const {sin,cos,abs,max,min,hypot}=Math
const C=cos(angle),S=sin(angle)
const sides=[-1,1]
const rim=[[-9.49,31.93],[-17.87,28.02],[-15.07,21.31],[-36.3,11.81],[-26.8,-9.42],[-33.51,-12.77],[-30.16,-20.59],[-22.89,-17.8],[-13.4,-39.03],[7.83,-29.53],[11.74,-37.35],[11.74,-35.67],[18.45,-32.88],[20.12,-34],[16.77,-25.62],[38,-16.12],[28.5,5.11],[35.21,8.46],[31.86,16.28],[24.59,13.49],[15.1,34.72],[-6.13,25.22]]

const buried=d=>17*min(1,max(0,(22.54-d)/18.44))
export function apply(data,frame,key,i,j){
  if(i!==4161||j!==7229)return
  const [a,b]=frame.position(20.68297,-88.56865)
  const scale=frame.span/2288.338860893
  const x=a+.85*scale,z=b-2.4*scale
  if(!(scale>.94&&scale<1.06))return
  function local(X,Z){
    const dx=(X-x)/scale,dz=(Z-z)/scale
    return [C*dx+S*dz,C*dz-S*dx]
  }
  function contains(u,v){
    return max(abs(u),abs(v))<=28.75||
      min(abs(u),abs(v))<=5.42&&max(abs(u),abs(v))<=37.1
  }
  const parts=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(!r||hypot(h.x-x,h.z-z)>43)continue
    const p=r.map(([X,Z])=>local(X,Z))
    if(!p.every(t=>contains(...t)))continue
    if(preserved(h)||h.authored||h.campusArt||h.model||h.profile||h.draw||
       h.residence||h.entryId||h.edited||h.reviewedShell||h.outlets?.length)return
    parts.push({cell,h,p})
  }
  // Three independent intact tiers distinguish this stack from the neighboring
  // platforms. Small lifted bands are parts of this one stepped monument.
  function tier(height,r){
    return parts.filter(({h,p})=>!h.lift&&abs(h.height-height)<.35&&p.length===4&&
      sides.every(s=>sides.every(t=>p.some(([u,v])=>hypot(u-s*r,v-t*r)<1.08))))
  }
  const base=tier(3,27.35)
  if(base.length!==1||tier(11,19.6).length!==1||tier(24,6.95).length!==1)return
  const {cell,h}=base[0],replaced=new Set(parts.map(p=>p.h))
  replaced.delete(h)
  for(const c of new Set(parts.map(p=>p.cell)))c.houses=c.houses.filter(p=>!replaced.has(p))
  const outline=rim.map(([u,v])=>[a+u*scale,b+v*scale])
  const door={x:x+S*36*scale,z:z-C*36*scale,normal:Math.PI-angle,length:7.34}
  const room=(name,x,z,r,b,ring)=>({name,x,z,w:r-x,d:b-z,visitRings:[ring||[[x,z],[r,z],[r,b],[x,b]]]})
  const plans=[
    [0,'North passage',[room('Entry passage',-.95,-31.91,4.57,-29.69),room('Inner stair',-.95,-29.69,.95,-4.1)],[[4.57,-30.8,0,2.22]]],
    [17,'Inner temple',[room('Chacmool chamber',-5.3,-2.55,5.3,-.19),room('Jaguar throne chamber',-5.3,.71,5.3,2.55)],[[0,-3,1.5,0],[0,.26,1.28,0]]],
    [24.16,'Summit temple',[room('Vestibule',-4.28,-3.91,4.28,-2.64),room('Sanctuary',-2.48,-1.9,2.48,1.95),
      room('Gallery',-4.28,-1.9,4.28,3.94,[[-4.28,-1.9],[-3.14,-1.9],[-3.14,2.58],[3.14,2.58],[3.14,-1.9],[4.28,-1.9],[4.28,3.94],[-4.28,3.94]])],
      [[0,-4.23,3.84,0],[0,-2.27,1.06,0],[-4.595,-.745,0,.94],[4.595,-.745,0,.94],[0,4.245,.94,0]]]
  ].map(([y,floorLabel,rooms,doors],n)=>({id:String(n+1),building:id,y,floorLabel,rooms,doors,
    revision:4,footprints:[],furniture:[],features:[],windows:[],links:[],mapOrigin:'generated-collision'}))
  for(const n of [0,1])plans[n].features.push({kind:'stairs',id:id+'-inner-'+n,connectionId:id+'-inner',
    name:'Inner stair',x:0,z:n?-3.45:-22.54,to:[String(2-n)]})
  const state={}
  const blockedAt=()=>false // local three-dimensional contacts own every level
  function mapAt(X,Z,y){
    const [u,v]=local(X,Z)
    let n=-1,label
    if(y>23.4&&y<29.3&&abs(u)<4.92&&abs(v)<4.56){
      n=2;label=v< -2.27?'Vestibule':abs(u)<2.9&&v<2.22?'Sanctuary':'Gallery'
    }else if(y>16.45&&y<21.5&&abs(u)<6.21&&abs(v)<3.46){
      n=1;label=v<.25?'Chacmool chamber':'Jaguar throne chamber'
    }else if((abs(u)<=.96&&v< -3.45&&v> -31.91||u>0&&u<4.58&&abs(v+30.8)<1.11)&&
      abs(y-buried(-v))<1.94){
      n=0;label=v> -22.54?'Inner stair':'Entry passage'
    }
    if(n>=0)return {name:'El Castillo',id:plans[n].id,room:label,plans,x:u,z:v,outline:true,planAngle:angle,obstacles:[]}
  }
  function walkAt(X,Z){
    if(!state.offset||state.Y==null)return
    const [u,v]=local(X,Z),feet=(G.player?.pos?.y??0)-state.offset.y-state.Y
    const d=max(abs(u),abs(v)),w=min(abs(u),abs(v))
    if(d>38)return
    if(abs(u)<.96&&v<=-3.45&&v>=-31.91||u>=0&&u<=4.6&&abs(v+30.8)<1.11){
      const y=buried(-v)
      if(abs(feet-y)<1.28)return state.Y+y
    }
    if(abs(u)<=6.2&&abs(v)<=3.45&&abs(feet-17)<1.4)return state.Y+17
    if(d<7.84&&feet>22.65)return state.Y+(abs(u)<=5.28&&abs(v)<=4.92?24.16:24)
    if(d>=7.77&&d<=35.28&&w<=3.67){
      const y=24*min(1,max(0,(35.26-d)/27.48))
      if(abs(feet-y)<1.4)return state.Y+y
    }
  }
  // Retain a single low, solid plinth for the native map, ray and walk queries.
  // The tapered upper volumes come from the drawing's shared terrace dimensions.
  Object.assign(h,handmade,{x,z,rim:[outline],size:3413.5*scale*scale,radius:41*scale,
    anchor:{x:x+S*36*scale,z:z-C*36*scale},height:1.45,lift:0,shape:'flat',
    pitched:false,tiered:false,part:null,unknown:false,name:null,steps:null,
    fittings:null,colonnade:null,doors:[],campusArt:{...handmade,id,door,walkAt,mapAt,splitContact:()=>true,
      blockedAt,roof(b){return {clipped:true,height:()=>b.base-.18,contactBounds:{underside:b.base-.44,top:b.base-.18}}},wall(){},drawElevation(){return true}}})
  cell.sites.push({...handmade,id,x,z,kind:'monument',scale,state,draw})
  ;(data.artFootprints??=[]).push((X,Z)=>contains(...local(X,Z)))
  // Keep surveyed trees. Only synthetic growth within the plinth and the
  // mapped grass in front of the north balustrade is excluded.
  function keep([X,Z,kind]){
    if(kind==='mapped')return true
    const [u,v]=local(X,Z)
    return !(contains(u,v)||v< -26&&v> -71&&u> -55&&u<16)
  }
  for(const c of data.cells.values()){
    if(!c.trees?.some(p=>!keep(p)))continue
    c.trees=c.trees.filter(keep)
    ;(c.artTreeChecks??=[]).push(keep)
  }
}

function draw({x:X,z:Z,scale:k,state},ground,{box,tri,quad},store,offset){
  let seed=1128327
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const ash=['#c5beaa','#b3ae9f','#c8c1ac','#b2ac9d','#d6ceb8','#bab4a6','#a19d91','#c0b9a6']
  const old=['#968c7d','#887e71','#a99c84','#c0ad93','#736b5f','#a59b8b','#7d756d']
  const pale=['#dfd5bb','#cec4ad','#dbd0bb','#e5ddc6','#c3bca8']
  const joint='#635e55',dark='#48443e',deep='#282720'
  const Y=ground(X+S*36*k,Z-C*36*k)
  state.Y=Y;state.offset=offset
  // The four elevation frames share a datum. Positive d points outwards.
  for(let face=0;face<4;face++){
    const theta=angle+face*turn,c=cos(theta),s=sin(theta)
    const P=(u,y,d)=>[X+k*(u*c+d*s),Y+y,Z+k*(u*s-d*c)]
    function block(u,y,d,w,h,l,t){
      const [a,b,e]=P(u,y,d)
      box(a,b,e,w*k,h,l*k,-theta,t)
    }
    function hit(u,d,w,l,lo,hi){
      if(!store||!offset)return
      const [a,,e]=P(u,0,d)
      store.add(solid(offset.x+a,offset.z+e,w*k/2,l*k/2,-theta,
        offset.y+Y+lo,offset.y+Y+hi,'thing',{noGrip:true}))
    }
    function flight(upper,lower,width,rise){
      if(!store||!offset)return
      const [a,,b]=P(0,0,(upper+lower)/2)
      store.add(solid(offset.x+a,offset.z+b,width*k/2,(lower-upper)*k/2,-theta,
        offset.y+Y-.24,offset.y+Y+rise,'roof',{stair:true,noGrip:true,
          sampleTop:(x,z)=>{
            const d=((x-X-offset.x)*s-(z-Z-offset.z)*c)/k
            return offset.y+Y+rise*min(1,max(0,(lower-d)/(lower-upper)))
          }}))
    }
    // Sloped outward wall and its exposed cap. Corner tapers meet exactly.
    function panel(l,r,y,h,d,e,t,L=l,R=r){
      if(!face&&l< -1&&r>1&&d>27&&d<29&&y<2.4){
        quad(P(l,y,d),P(L,h,e),P(-.97,h,e),P(-.97,y,d),t)
        quad(P(.97,y,d),P(.97,h,e),P(R,h,e),P(r,y,d),t)
        return
      }
      quad(P(l,y,d),P(L,h,e),P(R,h,e),P(r,y,d),t)
    }
    function ledge(l,r,y,d,e,t,L=l,R=r){
      quad(P(l,y,d),P(L,y,e),P(R,y,e),P(r,y,d),t)
    }
    // Four restored elevations differ in finish. Individual blocks are
    // recessed against a continuous backing to leave irregular mortar beds.
    const weathered=face===1||face===2
    const lift=24/9
    for(let j=0;j<9;j++){
      const y=j*lift,t=y+lift,r=28.05-j*2.49,w=r-.72,n=j===8?0:r-2.49
      const bottom=y
      if(!face){
        if(j<6){
          for(const sign of sides)hit(sign*(w+1.13)/2,0,w-1.13,2*w,bottom,t)
          hit(0,(3.45-w)/2,2.26,w+3.45,bottom,t)
        }
        else for(const s of sides){
          // Split upper backing volumes around the buried temple envelope.
          hit(s*(6.2+w)/2,0,w-6.2,2*w,bottom,t)
          if(s<0)hit(0,s*(3.45+w)/2,12.4,w-3.45,bottom,t)
          else for(const side of sides)hit(side*3.665,(3.45+w)/2,5.07,w-3.45,bottom,t)
        }
      }
      panel(-r,r,bottom,t-.18,r,w,joint,-w,w)
      if(!j)panel(-r,r,-3,0,r+.05,r+.05,joint)
      const rows=weathered?7:5
      for(let row=0;row<rows;row++){
        const low=y+(lift-.2)*row/rows,high=y+(lift-.2)*(row+1)/rows
        const d=r-.72*row/rows,e=r-.72*(row+1)/rows
        for(const side of sides){
          const limit=e-.02
          let u=4.16
          while(u<limit){
            let v=min(limit,u+(weathered?.36:.65)+rnd()*(weathered?.55:.86))
            if(limit-v<.3)v=limit
            const l=side<0?-v:u,a=side<0?-u:v
            const depth=.038+rnd()*(weathered?.13:.042)
            const tint=pick(weathered?old:ash)
            panel(l+.009,a-.009,low+.013,high-.01,d+depth,e+depth,tint)
            if(weathered||rnd()<.29)ledge(l+.01,a-.01,high-.01,e+depth,e-.04,pick(pale))
            u=v
          }
        }
      }
      // Raised, stepped frets under the projecting limestone lip.
      const even=max(1,Math.round((w-4.48)/3.64))
      if(!weathered||face===1&&j<4)for(const side of sides){
        const width=(w-4.45)/even
        for(let a=0;a<even;a++){
          const u=side*(4.45+(a+.5)*width),l=u-width*.29,h=u+width*.29
          panel(l,h,t-1.44,t-1.28,w+.54,w+.49,joint)
          panel(l,h,t-1.35,t-1.18,w+.57,w+.52,pick(pale))
          for(const z of [l,h])panel(z-.064,z+.064,t-1.35,t-.23,w+.56,w+.21,ash[4])
        }
      }
      panel(-w-.16,w+.16,t-.36,t-.24,w+.16,w+.16,dark)
      panel(-w-.29,w+.29,t-.24,t,w+.29,w+.29,pick(ash))
      ledge(-w-.29,w+.29,t,w+.29,n,pick(pale),-n,n)
    }
    // Each axial flight has 91 distinct risers and continuous cheek walls.
    const toe=35.26,head=7.78,run=toe-head,step=24/91
    const D=i=>toe-run*i/91
    const H=i=>i*step
    const ramp=d=>24*(toe-d)/run
    for(let i=0;i<91;i++){
      const y=H(i+1),d=D(i),e=D(i+1),low=i?H(i):-2
      const eroded=weathered&&face===2
      const drift=eroded?.1*rnd():0
      panel(-3.7,3.7,low,y,d+drift,d+drift,pick(eroded?old:ash))
      ledge(-3.7,3.7,y,d+.02+drift,e-.02,pick(pale))
      panel(-3.7,3.7,y-.042,y-.021,d+.022,d+.022,eroded?joint:'#847c70')
      for(let u=-3.64+rnd()*.8;u<3.64;u+=.81+rnd()*.63)
        panel(u,u+.019,max(y-.26,low),y,d+.026,d+.026,joint)
      if(i===0){
        flight(head,toe,7.34,24)
        block(0,23.88,7.43,7.34,.24,.74,ash[1])
        hit(0,7.43,7.34,.74,23.76,24)
      }
    }
    for(const side of sides){
      const a=side*3.67,b=side*4.57
      const edge=(u,d,y)=>P(u,y,d)
      for(let i=0;i<37;i++){
        const d=toe-i*run/37,e=d-run/37
        const y=ramp(d)+.48,h=ramp(e)+.48
        const raised=pick(weathered?old:pale)
        const l=min(a,b),r=max(a,b)
        const point=(u,v)=>P(u,ramp(v)+.48,v)
        quad(point(l,d),point(l,e),point(r,e),point(r,d),raised)
        quad(P(l,y+.005,d),P(l,y+.03,d-.032),P(r,y+.03,d-.032),P(r,y+.005,d),joint)
        for(const u of [a,b]){
          const outer=u===b,rEdge=max(a,b)
          const cut=!face&&side===1&&outer&&i>=4&&i<=7
          const low=cut?2.24:outer?-1.5:y-.83,high=cut?2.24:outer?-1.5:h-.83
          const v=[edge(u,d,low),edge(u,d,y),edge(u,e,h),edge(u,e,high)]
          if(u===rEdge)v.reverse()
          quad(...v,outer?pick(old):joint)
          if(outer){
            const band=[P(u+side*.012,y-.25,d),P(u+side*.012,y,d),
              P(u+side*.012,h,e),P(u+side*.012,h-.25,e)]
            if(u===rEdge)band.reverse()
            quad(...band,raised)
          }
        }
      }
      panel(min(a,b),max(a,b),-1.5,.48,toe,toe,pick(ash))
    }

    // North balustrade terminal carvings. Both have open jaws, recessed
    // mouths, chin rolls, nostrils, brows, ear spirals and projecting tongues.
    if(face===0)for(const side of sides){
      const u=side*4.11
      function carve(profile,width,tint){
        const n=profile.length
        const center=profile.reduce(([a,b],[d,y])=>[a+d/n,b+y/n],[0,0])
        for(let i=0;i<n;i++){
          const [d,y]=profile[i],[e,h]=profile[(i+1)%n]
          const L=P(u-width,y,d),R=P(u+width,y,d),A=P(u-width,h,e),B=P(u+width,h,e)
          quad(L,A,B,R,tint)
          quad(R,B,A,L,tint)
          tri(L,A,P(u-width,center[1],center[0]),tint)
          tri(A,L,P(u-width,center[1],center[0]),tint)
          tri(R,B,P(u+width,center[1],center[0]),tint)
          tri(B,R,P(u+width,center[1],center[0]),tint)
        }
      }
      carve([[33.85,.04],[34.07,1.51],[34.92,1.83],[35.76,2.03],[36.26,1.97],
        [36.36,1.74],[36.29,1.45],[35.78,1.38],[35.12,.84],[34.5,.38]],.565,'#c5b498')
      carve([[34.02,.04],[34.56,.8],[35.12,.83],[36.03,.64],[36.11,.38],[35.94,.1]],.54,'#d5c4a2')
      carve([[34.83,.8],[35.49,1.08],[36.14,1.39],[35.78,1.31],[35.16,.81]],.446,dark)
      carve([[35.91,.64],[36.41,.51],[37.26,.15],[37.22,.018],[36.22,.12],[35.91,.3]],.32,'#c3af8d')
      hit(u,35.45,1.28,3.64,-1,1.83)
      for(const sign of sides){
        function disc(y,d,r,t,off){
          const point=(a,R=r)=>P(u+sign*off,y+R*sin(a),d+R*cos(a))
          for(let j=0;j<12;j++){
            const a=j*Math.PI/6,b=a+Math.PI/6
            tri(point(a),point(b),point(a,0),t)
            tri(point(b),point(a),point(a,0),t)
          }
        }
        disc(1.52,35.12,.163,joint,.577)
        disc(1.55,35.14,.083,pale[1],.584)
        disc(1.74,36.05,.072,dark,.578)
        disc(.78,34.58,.278,old[1],.576)
        disc(.78,34.58,.217,pale[1],.583)
        disc(.78,34.58,.13,old[1],.588)
        disc(.78,34.58,.078,pale[1],.596)
        block(u+sign*.58,1.697,35.08,.116,.122,.67,pale[4])
      }
    }
    // The side mouth leads to the north axis beneath the outer stair.
    // The surveyed separation of the stair toes is 12.72 m. The side,
    // widths, turn, pitch and 68 risers are a reconstruction of that route.
    if(!face){
      block(1.81,-.1,30.8,5.52,.2,2.22,ash[0])
      hit(1.81,30.8,5.52,2.22,-.2,0)
      block(1.81,1.17,31.99,5.52,2.54,.16,old[1])
      hit(1.81,31.99,5.52,.16,-.2,2.44)
      block(2.76,1.17,29.61,3.62,2.54,.16,old[1])
      hit(2.76,29.61,3.62,.16,-.2,2.44)
      block(1.81,2.32,30.8,5.52,.16,2.22,ash[1])
      hit(1.81,30.8,5.52,2.22,2.24,2.4)
      block(0,-.1,26.115,1.9,.2,7.15,ash[1])
      hit(0,26.115,1.9,7.15,-.2,0)
      for(const s of sides){
        const length=s<0?9.37:7.15
        block(1.035*s,1.12,22.54+length/2,.17,2.24,length,old[2])
        hit(1.035*s,22.54+length/2,.17,length,0,2.24)
      }
      block(0,2.33,26.115,1.9,.18,7.15,old[1])
      hit(0,26.115,1.9,7.15,2.24,2.42)
      for(let i=0;i<68;i++){
        const step=18.44/68,d=22.54-(i+.5)*step,y=.25*(i+1)
        block(0,y-.15,d,1.9,.3,step,pick(ash))
        block(0,y+2.16,d,1.9,.3,step,old[2])
        hit(0,d,1.9,step,y+2.01,y+2.31)
        for(const s of sides)block(s*1.035,y+.88,d,.17,2.6,step,pick(old))
      }
      for(const s of sides)hit(1.035*s,13,.17,19.1,-.1,19.22)
      flight(4.1,22.54,1.9,17)
      block(0,16.87,3.775,1.9,.26,.65,ash[1])
      hit(0,3.775,1.9,.65,16.74,17)
      block(0,19.12,3.775,1.9,.22,.65,old[1])
      hit(0,3.775,1.9,.65,19.01,19.23)
      for(const s of sides)block(s*1.035,18.06,3.775,.17,2.35,.65,old[1])
    }
    // INAH's April 2025 perimeter enlargement documents a nine metre
    // separation on the east and west. The exact fence alignment, north
    // and south offsets, sag and individual post spacing are estimates.
    // Preserve the roads, grass and trees mapped beyond the barrier.
    const extent=face%2?37.05:38.1,half=face%2?38.1:37.05
    const height=(u,d)=>{
      const [x,,z]=P(u,0,d)
      return ground(x,z)-Y
    }
    for(const [start,end,d] of [[-half,-6.4,extent],[6.4,half,extent]]){
      const n=Math.ceil((end-start)/3.65),du=(end-start)/n
      for(let i=0;i<=n;i++){
        const u=start+i*du,y=height(u,d)
        if(i<n||end!==half){
          block(u,y+.43,d,.084,1.02,.084,'#493d30')
          block(u,y+.943,d,.097,.055,.097,ash[1])
        }
        if(i===n)continue
        const dy=height(u+du,d)-y
        for(let j=0;j<5;j++){
          const t=(j+.5)/5,cy=y+.86+dy*t-.09*sin(t*Math.PI)
          block(u+du*t,cy,d,du/5+.014,.034+abs(dy)*.2,.034,'#63543d')
        }
        hit(u+du/2,d,du,.085,y-.14+min(0,dy),y+.91+max(0,dy))
      }
    }
    for(const side of sides){
      const u=side*6.4,delta=(44.35-extent)/2
      for(let i=0;i<2;i++){
        const d=extent+i*delta,y=height(u,d),dy=height(u,d+delta)-y
        if(i)block(u,y+.43,d,.084,1.02,.084,'#493d30')
        for(let j=0;j<5;j++){
          const t=(j+.5)/5
          block(u,y+.86+dy*t-.09*sin(t*Math.PI),d+delta*t,.034,.034+abs(dy)*.2,delta/5+.014,'#63543d')
        }
        hit(u,d+delta/2,.085,delta,y-.14+min(0,dy),y+.91+max(0,dy))
      }
    }
    // Historical room topology and corbelled section: W. H. Holmes (1895),
    // Archaeological Studies Among the Ancient Cities of Mexico, p.125,
    // figs 36–37. Scale estimated from the mapped summit and photographed
    // openings. All contacts below are relative to this same terrace datum.
    if(!face){
      const floor=24.16,spring=27.02
      const beam='#675039',bevel='#98876e'
      // Positive plan z points away from the serpent columns. The native
      // renderer uses outward distance d, hence the single conversion here.
      function piece(x1,z1,x2,z2,y1,y2,colour,contact=true){
        const x=(x1+x2)/2,d=-(z1+z2)/2
        block(x,(y1+y2)/2,d,x2-x1,y2-y1,z2-z1,colour)
        if(contact)hit(x,d,x2-x1,z2-z1,y1,y2)
      }
      // Castillo-sub, a separately enclosed earlier temple. Interior spans
      // and orientation from ISPRS Archives XLVIII-M-9 (2025), pp.1304–05,
      // §§4.1–4.2, figs 5–6, doi:10.5194/isprs-archives-XLVIII-M-9-2025-1303-2025.
      // The scan report estimates .90 m walls. Placement, apertures and vault
      // heights are approximate. No link from the modern visitor surface.
      const plaster='#c2ae92',ochre='#ac977c',soot='#5e5043'
      piece(-6.2,-3.45,6.2,3.45,16,17,ochre)
      for(const s of sides){
        piece(s<0?-6.2:5.3,-3.45,s<0?-5.3:6.2,3.45,17,21.6,plaster)
      }
      piece(-5.3,2.55,5.3,3.45,17,21.6,plaster)
      for(const [n,gap] of [[-3.45,.75],[-.19,.64]]){
        piece(-5.3,n,-gap,n+.9,17,21.6,plaster)
        piece(gap,n,5.3,n+.9,17,21.6,plaster)
        piece(-gap,n,gap,n+.9,18.86,19.11,soot)
        piece(-gap,n,gap,n+.9,19.11,21.6,ochre)
      }
      // The inner flight terminates at this temple’s north lintel.
      for(const [north,south] of [[-2.55,-.19],[.71,2.55]]){
        for(let i=0;i<9;i++){
          const r=(south-north-.36)*(i+1)/18,y=19.26+i*.26
          piece(-5.3,north,5.3,north+r,y,y+.26,i%3?plaster:ochre)
          piece(-5.3,south-r,5.3,south,y,y+.26,i%3?plaster:ochre)
        }
      }
      piece(-6.2,-3.45,6.2,3.45,21.6,24,joint)
      // Carved limestone artifacts, including the perforated south wall
      // behind the throne. Decoration is schematic, not scan geometry.
      function ovoid(x,y,z,w,h,d,stone){
        function v(i,j){
          const a=i*Math.PI/7,b=j*Math.PI/8
          return P(x+w*sin(b)*cos(a),17+y+h*cos(b),-z-d*sin(b)*sin(a))
        }
        for(let j=0;j<8;j++)for(let i=0;i<14;i++)
          quad(v(i,j),v(i,j+1),v(i+1,j+1),v(i+1,j),stone)
      }
      for(let j=0;j<4;j++)for(let i=-3;i<=3;i++)
        block(.51*i+.08*(j%2),17.75+j*.3,-2.543,.055,.053,.018,soot)
      const red='#99402f',jade='#568a74',ivory='#e8d7b4'
      piece(-.69,1.31,.69,1.95,17,17.07,ochre)
      hit(0,-1.63,1.32,.61,17.07,17.86)
      for(const s of sides)for(const e of sides)
        ovoid(s*.49,.31,1.63+.18*e,.118,.29,.105,red)
      ovoid(.01,.52,1.63,.677,.195,.31,red)
      piece(-.55,1.395,.55,1.865,17.61,17.68,red,false)
      ovoid(-.52,.725,1.63,.2,.22,.21,red)
      ovoid(-.52,.68,1.465,.174,.097,.11,'#b44b37')
      for(const s of sides){
        ovoid(-.52+s*.143,.88,1.65,.064,.076,.058,red)
        ovoid(-.52+s*.086,.788,1.445,.031,.033,.022,jade)
        ovoid(-.52+s*.082,.623,1.383,.016,.046,.015,ivory)
        for(let j=0;j<2;j++)for(let i=-3;i<=3;i++){
          const x=.147*i+.036*j
          ovoid(x,.46+.098*j,1.63+s*.3*Math.sqrt(1-x*x/.46-.06),.035,.035,.019,jade)
        }
      }
      // Continuous chiseled profile of the recumbent Chacmool stone.
      const limestone='#948575',paleStone='#b5a68b'
      piece(-.81,-1.69,.81,-1.05,17,17.112,limestone)
      hit(0,1.37,1.56,.58,17.112,17.93)
      const profile=[[-.77,.12],[-.78,.58],[-.71,.75],[-.58,.77],[-.46,.59],
        [-.26,.41],[-.04,.35],[.18,.36],[.39,.68],[.53,.69],[.72,.27],[.77,.12]]
      for(let i=1;i<profile.length;i++){
        const [a,b]=profile[i-1],[c,d]=profile[i]
        const slope=(x,y,s)=>P(x,17+y,1.37+s*.247)
        quad(slope(a,b,1),slope(c,d,1),slope(c,d,-1),slope(a,b,-1),limestone)
        for(const s of sides){
          const pts=[slope(a,.111,s),slope(a,b,s),slope(c,d,s),slope(c,.111,s)]
          if(s<0)pts.reverse()
          quad(...pts,limestone)
        }
      }
      ovoid(-.635,.77,-1.37,.16,.18,.18,paleStone)
      ovoid(-.02,.424,-1.37,.223,.061,.208,paleStone)
      ovoid(-.02,.458,-1.37,.176,.032,.163,soot)
      function masonry(x1,z1,x2,z2){
        const along=x2-x1>=z2-z1,len=along?x2-x1:z2-z1
        // Continuous backing, independently coursed facing stones on both
        // sides of the wall, solid reveals through the whole wall thickness.
        piece(x1,z1,x2,z2,floor,spring,joint)
        for(let row=0;row<7;row++){
          const lo=floor+(spring-floor)*row/7,hi=floor+(spring-floor)*(row+1)/7
          const n=max(1,Math.round(len/(row%2?.82:.67)))
          for(let i=0;i<n;i++){
            const l=len*i/n+.008,r=len*(i+1)/n-.008
            if(along)piece(x1+l,z1-.014,x1+r,z2+.014,lo+.009,hi-.009,pick(ash),false)
            else piece(x1-.014,z1+l,x2+.014,z1+r,lo+.009,hi-.009,pick(ash),false)
          }
        }
      }
      function lintel(x1,z1,x2,z2,low){
        piece(x1,z1,x2,z2,low+.18,spring,old[1])
        const along=x2-x1>z2-z1
        for(let i=0;i<4;i++){
          const a=i/4,b=(i+1)/4
          if(along)piece(x1,z1+(z2-z1)*a,x2,z1+(z2-z1)*b-.006,low,low+.18,i%2?beam:dark)
          else piece(x1+(x2-x1)*a,z1,x1+(x2-x1)*b-.006,z2,low,low+.18,i%2?beam:dark)
        }
      }
      piece(-5.28,-4.92,5.28,4.92,24,floor,ash[4])
      for(const side of sides){
        const mirror=(l,n,r,s)=>masonry(side>0?l:-r,n,side>0?r:-l,s)
        mirror(1.92,-4.55,4.91,-3.91) // North portico
        mirror(4.28,-3.91,4.91,-1.215)
        mirror(4.28,-.275,4.91,3.94)
        mirror(.47,3.94,4.91,4.55)
        mirror(.53,-2.64,4.28,-1.90) // Vestibule to inner sanctuary
        mirror(2.48,-1.90,3.14,1.95) // Sanctuary has no gallery passage
        const l=side>0?4.28:-4.91
        lintel(l,-1.215,l+.63,-.275,26.22)
        const x=side*.74
        // Weathered serpent drums, basal head and square capital. Original
        // ornaments have losses, avoid depicting a pristine restoration.
        hit(x,4.23,.54,.54,floor,26.62)
        block(x,24.33,4.28,.54,.34,.71,ash[1])
        block(x,24.29,4.68,.43,.2,.36,ash[0])
        for(let j=0;j<6;j++){
          const r=.25+.018*cos(j*1.06)
          for(let n=0;n<12;n++){
            const shaft=(i,y)=>P(x+r*sin(i*Math.PI/6),y,4.23+r*cos(i*Math.PI/6))
            const y=24.49+j*.329
            quad(shaft(n,y),shaft(n,y+.327),shaft(n+1,y+.327),shaft(n+1,y),pick(ash))
          }
        }
        block(x,26.51,4.23,.62,.16,.73,pale[2])
        // Two freestanding carved piers bear separate north–south beams.
        const u=side*1.04
        piece(u-.24,-.24,u+.24,.24,floor,26.62,old[2])
        for(const end of sides){
          block(u,25.39,end*.247,.39,2.20,.028,bevel)
          for(const l of sides)block(u+l*.17,25.39,end*.27,.038,2.04,.034,pale[4])
          for(let i=0;i<7;i++)block(u,24.55+i*.28,end*.269,.25,.032,.04,joint)
        }
        piece(u-.29,-1.92,u+.29,1.97,26.62,26.83,beam)
        piece(u-.32,-1.92,u+.32,1.97,26.83,spring,ash[1])
      }
      masonry(-3.14,1.95,3.14,2.58)
      lintel(-1.92,-4.55,1.92,-3.91,26.59)
      lintel(-.53,-2.64,.53,-1.9,26.22)
      lintel(-.47,3.94,.47,4.55,26.22)
      // Course by course, carry the two outer corbels around both south
      // corners, closing each of the three sanctuary bays independently.
      const crown=29.22
      for(let i=0;i<9;i++){
        const q=(i+1)/9,y=spring+i*(crown-spring)/9,h=spring+(i+1)*(crown-spring)/9
        const run=(x1,z1,x2,z2)=>piece(x1,z1,x2,z2,y,h,pick(old))
        const back=2.58+.51*q,outer=3.94-.51*q
        run(-4.87,-4.53,4.87,-3.91+.48*q)
        run(-4.87,-2.64-.48*q,4.87,-1.9)
        run(-4.87,outer,4.87,4.53)
        run(-3.14-.42*q,1.95,3.14+.42*q,back)
        for(const s of sides){
          const belt=(l,n,r,b)=>run(s>0?l:-r,n,s>0?r:-l,b)
          belt(4.28-.42*q,-1.9,4.87,outer)
          belt(2.48-.46*q,-1.9,3.14+.42*q,1.95)
          belt(.72-.54*q,-1.9,1.36+.43*q,1.95)
        }
      }
      piece(-4.68,-4.48,4.68,4.48,crown,29.79,joint)
    }
    for(const [lo,hi,w,color] of [[27,27.22,5.03,joint],[27.22,27.55,5.28,pale[2]],
      [27.55,27.71,5.12,joint],[27.71,29.19,5.04,old[1]],[29.19,29.44,5.28,pale[2]],
      [29.44,29.58,5.17,joint],[29.58,30,5.23,ash[3]]]){
      block(0,(lo+hi)/2,w-.34-(face%2?0:.36),2*(face%2?w-.36:w),hi-lo,.68,color)
      if(hi===30)hit(0,w-.34-(face%2?0:.36),2*(face%2?w-.36:w),.68,lo,hi)
    }
    for(let r=0;r<3;r++)for(let i=0;i<16;i++){
      block((i-7.5)*.625,27.96+r*.482,5.058-(face%2?0:.36),.602,.457,.06,pick(old))
    }
    for(let i=-13;i<=13;i++)block(i*.375,29.78,5.25-(face%2?0:.36),.348,.375,.087,pick(ash))
    if(!face)block(0,29.88,0,9.39,.21,8.68,old[2])
    if(!face)hit(0,0,9.39,8.68,29.775,29.985)
  }
}
