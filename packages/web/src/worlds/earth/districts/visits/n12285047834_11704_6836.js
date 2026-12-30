// Chaumukha Darwaza, Mehrauli · OSM contributors n12285047834.
// NMMA 11643 and Delhi Tourism fig.11. Chambers, stairs, heights and axis inferred.
const id='n12285047834',name='Chaumukha Darwaza',owner=11704,lat=28.5234721,lon=77.1874417,angle=0
const W=6,D=6,H=.14,toe=6,round=false,high=6.13,entry=4,axis=0
const grove=[[5.17,13.67],[7.4,15.3],[12.8,8.2],[-11.52,11.73],[9.74,-8.4],[-13.71,-9.53],[13.5,21.36],[-7.65,27.8]]
const layout=[["G", "Four gateways", 0.14, [["Crossing", -2, -2, 4, 4], ["South arch", -2, 2, 4, 4], ["North arch", -2, -6, 4, 4], ["West arch", -6, -2, 4, 4], ["East arch", 2, -2, 4, 4], ["Watch room", -6, 2, 4, 4], ["Porter’s room", 2, 2, 4, 4], ["Store", -6, -6, 4, 4], ["Staff room", 2, -6, 4, 4], ["Wall stair", -5, 6, 2, 9]], [[0, -6, 4, 0], [0, 6, 4, 0], [-6, 0, 0, 4], [6, 0, 0, 4], [-2, -3.64, 0, 1.56], [-2, 3.64, 0, 1.56], [2, -3.64, 0, 1.56], [2, 3.64, 0, 1.56]]], ["R", "Rampart", 5.24, [["South landing", -6, 2, 12, 4], ["Wall walk", -6, -6, 12, 8]], [[-4, 6, 2, 0]]]]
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
  const ring=[world(-W,-D),world(W,-D),world(W,D),world(-W,D)]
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
  for(const [i,j,x,z,label] of [[0,1,-4,6,'Wall stair']]){
    for(const [a,b] of [[i,j],[j,i]])plans[a].features.push({kind:'stairs',name:label,x,z,id:id+a+b,connectionId:id+'-'+i+j,to:[plans[b].id]})
  }
  function mapAt(a,b,y){
    if(!state.ground)return
    const [x,z]=local(a,b),dy=y+state.ground(dx,dz)-state.Y
    if(round&&hypot(x,z)>4.41)return
    for(let q=plans.length-1;q>=0;q--){
      const p=plans[q]
      if(p.id==='G'&&abs(x+4)<1&&z>6&&z<15)return {name,id:'G',room:'Wall stair',plans,x,z,outline:true,planAngle:angle,obstacles:[]}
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
    if(abs(x+4)<1&&z>=6&&z<=15)return state.Y+state.foot+(5.24-state.foot)*(15-z)/9
    if((abs(x)<1.97&&z< -4.18&&z>=-6)||(abs(z)<1.97&&abs(x)>4.18&&abs(x)<=6)){
      const edge=state.ground(...world(abs(x)>2?Math.sign(x)*6.01:0,z< -2?-6.01:0))-state.Y
      if(edge>H+.09)return state.Y+H+(edge-H)*(max(abs(x),abs(z))-4.18)/1.82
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
        return {clipped:true,height:()=>b.base-8,contactBounds:{underside:b.base-8.1,top:b.base-8}}},
      interior(b,{ground}){b.doors.push({...door,y:ground(dx,dz)})}
    }})
  cell.sites.push({...handmade,kind:'monument',id,x:X,z:Z,k,world,local,state,draw})
  const clear=(a,b)=>{
    const [x,z]=local(a,b)
    if(abs(x)<2.45&&z>4&&z<49)return true
    return (round?hypot(x,z)<4.66:(abs(x)<6.9&&abs(z)<6.9)||(abs(x+4)<1.32&&z>5&&z<15.5)||(abs(z)<2.3&&abs(x)<13))||abs(x-axis)<entry*.54&&z>0&&z<toe+1.6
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
    const release=bindVisitSlab(ground,parent,[...world(0,0),C/k,-S/k],[[-6,6,-6,6],[-5,-3,-15,-6]])
    parent.addEventListener('removed',function close(){release?.();parent.removeEventListener('removed',close)})
  }
  const Y=ground(...world(axis,toe)),walk=[]
  const foot=min(5.24,ground(...world(-4,15))-Y)
  if(offset)Object.assign(state,{ground,Y,walk,offset,foot})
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
  function bay(x,z,y,w,h,t,col,depth=.17){
    const c=cos(t),s=sin(t)
    const Q=(u,r,v)=>P(x+u*c-v*s,y+r,z+u*s+v*c)
    const face=(A,B,C,E,k)=>{quad(A,B,C,E,k);quad(E,C,B,A,k)}
    const arch=u=>h*(.54+.395*Math.sqrt(max(0,1-u*u*.76-u*.24)))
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



  deck(0,0,12,12,H,-.42,joint)
  deck(0,0,12,12,5.24,4.68,shadow)
  stairs(0,-4,0,15,6,2,foot,5.24,31,.17)
  // Meet the uphill edge of the terrain cut, retaining the bank on either side.
  for(const t of [0,PI/2,-PI/2]){
    const c=Math.round(cos(t)),s=Math.round(sin(t))
    const edge=ground(...world(s*6.01,-c*6.01))-Y
    if(edge<=H+.09)continue
    stairs(t,0,0,-4.18,-6,3.94,H,edge,Math.ceil((edge-H)/.17))
    for(const a of sides){
      wall(4*a*c+s*5.94,4*a*s-c*5.94,c?4:.16,c?.16:4,-.49,edge+.55,joint)
    }
  }
  // Incised grid at the junction, broad irregular slabs under the arches.
  for(let i=-8;i<8;i++)for(let j=-8;j<8;j++){
    const x=(i+.5)*.75,z=(j+.5)*.75
    block(x,H+.006,z,.734,.025,.73,pick(old))
    if(abs(x)<2&&abs(z)<2){
      block(x,H+.023,z,.015,.009,.739,shadow)
      block(x,H+.023,z,.74,.01,.016,shadow)
    }
  }
  function rubble(x,z,w,d,h,base=H){
    wall(x,z,w,d,base,h,joint)
    courses(x,z,w,d,base,base+h,Math.ceil(h/.41),.13)
  }
  for(const a of sides)for(const b of sides){
    rubble(a*4,b*5.49,4,1.02,4.54)
    rubble(a*5.48,b*3.49,1.04,2.98,4.54)
    rubble(a*3.76,b*2.26,2.4,.52,4.54)
    for(const z of [2.43,4.7])wall(a*2.28,b*z,.56,z<3?.86:.56,H,4.54,shadow)
    bay(a*2.28,b*3.64,H,1.56,2.97,PI/2,pick())
    wall(a*2.28,b*3.64,.56,1.56,H+2.97,1.57,pick())
    // Square beam pockets and storage benches set back inside the jambs.
    for(let i=0;i<3;i++)block(a*4.94,2.51+i*.54,b*3.66,.09,.21,.27,dark)
    wall(a*4.45,b*3.77,.68,1.72,H,.47,shadow)
    block(a*4.45,.65,b*3.77,.74,.11,1.84,pick(old))
    if(b<0)for(let j=0;j<3;j++)block(a*4.41,.85,b*(3.17+j*.5),.43,.32,.4,a<0?red:moss)
    else block(a*4.43,.745,b*3.69,.48,.07,1.26,a<0?'#844e44':'#916a36')
    for(let n=0;n<5;n++){
      const k=.35-.06*n
      if(a>0||b<0)block(a*4,.62+n*.87,b*(6+k/2),4,.87,k,pick())
      block(a*(6+k/2),.62+n*.87,b*4,k,.87,4,pick())
      for(let row=0;row<3;row++){
        let u=2
        while(u<5.99){
          const v=min(6,u+.35+rnd()*.65),y=.325+n*.87+row*.29
          const r=6+k+.013+rnd()*.035
          if(a>0||b<0)block(a*(u+v)/2,y,b*r,max(.01,v-u-.01),.261,.076,pick(),0)
          block(a*r,y,b*(u+v)/2,.081,.254,max(.01,v-u-.016),pick())
          u=v
        }
      }
    }
  }
  for(let j=0;j<4;j++){
    const t=j*PI/2,c=Math.round(cos(t)),s=Math.round(sin(t))
    for(let n=0;n<4;n++){
      const r=2.5+n
      bay(-s*r,c*r,H,4,4.54,t,n===3?stone[2]:shadow,.5)
    }
    for(const a of sides){
      for(let i=0;i<10;i++){
        const r=6.03+.19*(1-i/10),u=a*2.15
        block(c*u-s*r,.32+i*.345,s*u+c*r,.32,.33,.31,pick(old),t)
      }
    }
    // Broken crest, leaving the south stair head open.
    for(let i=-6;i<6;i++){
      if(j===0&&i>=-5&&i< -3)continue
      const h=.36+rnd()*.51,u=i+.5
      wall(c*u-s*5.77,s*u+c*5.77,c?.99:.46,s?.99:.46,5.24,h,pick())
      block(c*u-s*5.77,5.24+h,s*u+c*5.77,.98,.1,.49,pick(old),t)
    }
  }
  for(let i=0;i<12;i++)for(let j=0;j<12;j++)
    block(i-5.5,5.242,j-5.5,.982,.027,.984,pick(old))
  for(const a of sides){
    for(let j=0;j<7;j++){
      const x=a*(6.63+j*.92),z=4.88+j*.65
      rubble(x,z,1.08,1.11,2.98-j*.31,-.19)
    }
    for(let j=0;j<6;j++){
      const z=a*(6+j*3.6)
      path([[-1.86,z],[1.86,z],[1.86,z+a*3.62],[-1.86,z+a*3.62]])
      path([[z,-1.7],[z,1.7],[z+a*3.62,1.7],[z+a*3.62,-1.7]])
    }
  }
  for(let i=0;i<12;i++){
    const x=10.72-.15*i-.019*i*i,z=10.3+i*.82
    rubble(x,z,.8,.86,.94-i*.037,-.15)
  }
}
