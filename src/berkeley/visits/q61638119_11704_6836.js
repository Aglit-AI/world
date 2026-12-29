// Alai Darwaza. OSM monument way 476004361 (© OpenStreetMap contributors), not a building layer.
// https://www.openstreetmap.org/way/476004361
// https://next.archnet.org/sites/5614 — exterior 17.22, hall 10.6, soffit crown 14.3 m.
// https://commons.wikimedia.org/wiki/File:Alai_Darwaza.JPG
// https://commons.wikimedia.org/wiki/File:Window_at_Alai_Darwaza,_Qutb_complex.jpg
// https://commons.wikimedia.org/wiki/File:Alai_Darwaza-Qutub-Complex.jpg
// Elevation details, jali tracery, approach grades, stairs and portal profiles estimated.
import {handmade} from '../handmade.js'
const id='q61638119',name='Alai Darwaza',a=.117,c=Math.cos(a),s=Math.sin(a)
const {sin,cos,PI,abs,max,min}=Math
const R=8.61,I=5.3,B=2.25
const red='#994d39',dark='#603129',ochre='#bb7050',white='#f3ddbb',shade='#723829'
const axes=[[0,1],[1,0],[0,-1],[-1,0]]
export function apply(data,frame,key,i,j){
  if(i!==11704||j!==6836)return
  const [X,Z]=frame.position(28.5242243,77.185685)
  const world=(u,v)=>[X+c*u+s*v,Z-s*u+c*v]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.campusArt?.id===id||(!h.lift&&Math.hypot(h.x-X,h.z-Z)<11))return
  }
  const rooms=[{id:'hall',kind:'hall',name,x:-I,z:-I,w:2*I,d:2*I}]
  const features=[],doors=[],entries=[],blocks=[],footprints=[],obstacles=[]
  for(const [k,[u,v]] of axes.entries()){
    const x=R*u,z=R*v,[p,q]=world(x,z),normal=a+PI*k/2
    entries.push({x:p,z:q,normal,length:2*B,width:2*B,primary:k===0})
    doors.push([x,z,2*B,PI*k/2])
    features.push({id:id+'-'+k,name,x,z,kind:'exit',to:[],outdoors:true,publicEntry:true})
    rooms.push({id:'arch'+k,name,kind:'hall',x:u*(R+I)/2-(u?(R-I)/2:B),z:v*(R+I)/2-(v?(R-I)/2:B),w:u?R-I:2*B,d:v?R-I:2*B})
    for(let side of [-1,1]){
      const m=(R+B)/2*side,n=(R+I)/2
      const x=m*v+u*n,z=-m*u+v*n,w=u?R-I:R-B,d=v?R-I:R-B
      blocks.push({x,z,w,d})
      obstacles.push([x,0,z,w,10,d])
      footprints.push({kind:'partition',points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
    }
  }
  const plans=[{building:id,id:'G',floorLabel:'G',y:0,revision:1,partial:true,estimated:true,trainingEligible:false,
    source:'https://next.archnet.org/sites/5614',rooms,doors,features,footprints,windows:[],furniture:[]}]
  const roomAt=(x,z)=>rooms.find(r=>x>=r.x&&z>=r.z&&x<=r.x+r.w&&z<=r.z+r.d)
  const blocked=(x,z)=>max(abs(x),abs(z))<=R&&max(abs(x),abs(z))>=I&&min(abs(x),abs(z))>=B
  let floor,terrain,steps=[]
  function grade(ground){
    terrain=ground
    const starts=axes.map(([u,v])=>ground(...world(12.45*u,12.45*v)))
    floor=max(ground(X,Z)+1.65,...starts.map(h=>h+.18))
    steps=[]
    for(const [i,[u,v]] of axes.entries()){
      const count=max(9,Math.ceil((floor-starts[i])/.18)),run=(12.45-R)/count
      for(let k=0;k<count;k++){
        const r=R+(k+.5)*run
        steps.push({x:r*u,z:r*v,w:u?run+.004:4.65,d:v?run+.004:4.65,y:floor-(floor-starts[i])*k/count})
      }
    }
  }
  const art={id,door:entries[0],entryId:id+'-0',approach:12,plans,
    wall(){},splitContact:()=>true,
    roof(h,cap){h.faces.length=0;return {clipped:true,height:()=>cap}},
    blockedAt(x,z){return blocked(...local(x,z))},
    walkAt(p,q){
      const [x,z]=local(p,q)
      if(roomAt(x,z))return floor
      return steps.find(r=>abs(r.x-x)<=r.w/2&&abs(r.z-z)<=r.d/2)?.y
    },
    mapAt(p,q,y){
      if(floor==null)return
      const [x,z]=local(p,q),r=roomAt(x,z),feet=y+terrain(entries[0].x,entries[0].z)-floor
      if(r&&feet>-.6&&feet<4)return {name,plans,obstacles,id:'G',room:r.name,x,z,planAngle:-a,outline:true}
    },
    interior(h,{ground,offset,store,solid}){
      grade(ground)
      for(const e of entries)h.doors.push({...e,y:floor})
      if(!store||!offset)return
      function contact({x,z,w,d},bottom,top,kind,stair=false){
        const [u,v]=world(x,z)
        store.add(solid(offset.x+u,offset.z+v,w/2,d/2,a,offset.y+bottom,offset.y+top,kind,{noGrip:true,stair}))
      }
      contact({x:0,z:0,w:2*R,d:2*R},floor-6,floor,'roof')
      for(const r of blocks)contact(r,floor,floor+10.2,'smooth')
      for(const r of steps)contact(r,r.y-5,r.y,'roof',true)
    },
    drawElevation(h,{i,box,quad,tri}){
      if(i!==0)return true
      const Y=floor??h.base+1.65
      const block=(u,y,v,w,b,d,t,yaw=0)=>{
        const [x,z]=world(u,v)
        box(x,Y+y,z,w,b,d,a+yaw,t)
      }
      block(0,-3.05,0,R*2,6,R*2,red)
      for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++)block(i*1.012,-.03,j*1.012,1.009,.06,1.009,(i+j)%3?ochre:'#c1835e')
      for(const r of steps){
        block(r.x,r.y-Y-2.5,r.z,r.w,5,r.d,red)
        block(r.x,r.y-Y-.035,r.z,r.w+.01,.07,r.d+.01,'#d19c73')
      }
      for(const [k,[u,v]] of axes.entries()){
        const point=(x,y,z)=>{
          const [p,q]=world(v*x+u*z,-u*x+v*z)
          return [p,Y+y,q]
        }
        const slab=(x,y,z,w,b,d,t)=>block(v*x+u*z,y,-u*x+v*z,w,b,d,t,k*PI/2)
        archway(k,slab,point,quad)
      }
      const p=(t,y,r)=>[X+sin(t)*r,Y+y,Z+cos(t)*r]
      for(let i=0;i<48;i++){
        const t=i*PI/24,b=t+PI/24
        for(let j=0;j<18;j++){
          const h=j*PI/36,l=(j+1)*PI/36
          const out=(t,h)=>p(t,10.55+4.4*sin(h),7.5*cos(h))
          const inside=(t,h)=>p(t,9.38+4.92*sin(h),5.35*cos(h))
          quad(out(t,h),out(b,h),out(b,l),out(t,l),i%9?'#b49576':'#b69a80')
          quad(inside(b,h),inside(t,h),inside(t,l),inside(b,l),j%4?shade:ochre)
        }
        quad(p(t,9.38,5.35),p(t,10.58,5.35),p(b,10.58,5.35),p(b,9.38,5.35),dark)
      }
      for(let i=0;i<4;i++)block(0,14.9+i*.12,0,1.2-i*.23,.15,1.2-i*.23,i===3?dark:white)
      return true
    }}
  const k=key(X,Z)
  if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
  data.cells.get(k).houses.push({...handmade,x:X,z:Z,name,height:17,lift:0,levels:1,shape:'flat',unknown:false,
    size:4*R*R,colour:red,tile:ochre,anchor:art.door,campusArt:art,pitched:false,
    rim:[[world(-R,-R),world(R,-R),world(R,R),world(-R,R)]]})
  if(data.mask){
    const old=data.mask.paving
    data.mask.paving=(p,q,...rest)=>{
      const [x,z]=local(p,q)
      return max(abs(x),abs(z))<R||max(abs(x),abs(z))<12.46&&min(abs(x),abs(z))<2.34||!!old?.(p,q,...rest)
    }
  }
}

// Three pointed entrances, round rear portal. Bands follow the same curves as the soffits.
function archway(k,slab,P,quad){
  const H=10.55,spring=5.95,peak=k===2?2.25:3.08
  const D=(R+I)/2,W=R-I
  const arch=(t,d,r=0)=>P((B+r)*sin(t),spring+(peak+r)*cos(t)*(k===2?1:1-.24*abs(sin(t))),d)
  for(let j=-18;j<18;j++){
    const a=j*PI/36,b=a+PI/36
    const cap=(t,d)=>P(B*sin(t),H,d)
    quad(arch(a,R),arch(b,R),cap(b,R),cap(a,R),red)
    quad(arch(b,I),arch(a,I),cap(a,I),cap(b,I),shade)
    quad(arch(a,I),arch(b,I),arch(b,R),arch(a,R),j%3?dark:ochre)
    for(const [lo,hi,t] of [[0,.13,dark],[.13,.32,white],[.32,.48,shade],[.48,.77,ochre],[.77,.86,white]]){
      const d=R+.05+lo*.075
      quad(arch(a,d,lo),arch(b,d,lo),arch(b-.001,d,hi),arch(a+.001,d,hi),t)
    }
    // Stepped archivolts and a pendant fringe follow the inside soffit.
    for(const [lo,hi,d,col] of [[0,.11,.24,white],[.11,.27,.2,dark],[.27,.38,.21,ochre],[.38,.54,.19,j%2?red:ochre],[.54,.63,.18,white]]){
      const z=I-d
      quad(arch(b,z,lo),arch(a,z,lo),arch(a,z,hi),arch(b,z,hi),col)
    }
    const m=(a+b)/2
    quad(arch(a,I-.22),arch(b,I-.22),arch(m+.009,I-.23,-.135),arch(m-.009,I-.23,-.135),ochre)
    if(j%2===0)quad(arch(a,R+.06,-.11),arch(b,R+.06,-.11),arch(b,R+.06,.06),arch(a,R+.06,.06),white)
  }
  for(const side of [-1,1]){
    const m=(R+B)/2*side
    slab(m,H/2,D,R-B,H,W,red)
    for(let i=0;i<12;i++)slab(side*(B+.135),.25+i*.493,R+.11,.26,.488,.29,i%3?white:ochre)
    for(const [dx,w,t] of [[.38,.22,shade],[.6,.17,white],[.81,.19,ochre],[1.11,.075,white]]){
      slab(side*(B+dx),4.95,R+.07,w,9.9,.12,t)
      slab(side*(B+dx),4.5,I-.03,w,9,.075,t===white?ochre:dark)
    }
    slab(m,-.09,R+.08,R-B,.18,.24,white)
    slab(m,-.41,R+.08,R-B,.1,.22,ochre)
    for(let idx=0;idx<2;idx++){
      const x=(4.66+2.45*idx)*side
      for(const [y,h] of [[2.49,4.84],[7.45,4.23]]){
        for(const [w,b,t,d] of [[2.38,h,white,.03],[2.09,h-.32,shade,.055],[1.69,h-.76,ochre,.072],[1.51,h-.92,red,.09]])
          slab(x,y,R+d,w,b,.033,t)
      }
      slab(x,2.08,R+.121,1.16,3.38,.05,dark)
      for(const g of [-1,1]){
        slab(x+g*.654,2.08,R+.145,.128,3.54,.19,white)
        slab(x+g*.61,7.43,R+.124,.12,3,.09,white)
      }
      for(let i=0;i<9;i++){
        for(let j=0;j<5;j++)slab(x+(j-2)*.22, .59+i*.37,R+.176,.032,.36,.07,white)
        slab(x,.41+i*.37,R+.17,1.18,.036,.065,white)
      }
      const A=(t,r)=>P(x+r*sin(t),3.74+r*cos(t),R+.164)
      for(let j=-9;j<9;j++){
        const t=j*PI/18,b=t+PI/18
        quad(A(t,.001),A(b,.001),A(b,.58),A(t,.58),dark)
        quad(A(t,.58),A(b,.58),A(b,.75),A(t,.75),j%3?white:ochre)
      }
      slab(x,7.45,R+.12,.67,2.08,.1,white)
      slab(x,7.45,R+.19,.42,1.82,.04,shade)
    }
    for(let i=0;i<17;i++)slab(side*(3.57+i*.3),5.1,R+.15,.145,.23,.24,white)
    slab(m,5.19,R+.091,R-B,.13,.32,ochre)
    // Paired blind screens and the ribbed returns seen inside the central hall.
    for(let j=0;j<18;j++)for(let i=0;i<3;i++)
      slab(side*(B+.52+i*1.014),.25+j*.5,I-.032,1.01,.495,.075,[red,shade,'#954932','#a45a3e'][(j*7+i*3+k)%4])
    for(const [h,w,col,d] of [[4.63,1.75,white,.11],[4.45,1.61,shade,.14],[4.12,1.36,ochre,.17],[3.9,1.2,dark,.2]]){
      slab(side*4.08,2.82,I-d,w,h,.064,col)
      slab(side*4.08,6.82,I-d,w,h*.6,.06,col)
    }
    for(let j=0;j<10;j++)for(let i=-2;i<=2;i++){
      const x=side*4.08+i*.22,y=1.12+j*.37
      slab(x,y,I-.255,.04,.32,.064,ochre)
      slab(x,y+.155,I-.26,.19,.046,.064,white)
    }
    for(let j=0;j<10;j++)slab(side*4.08,5.85+j*.21,I-.25,.76-j*.042,.15,.11,j%2?red:ochre)
    for(let i=0;i<4;i++){
      const u=B+.104+i*.141
      slab(side*u,2.95,I-.18,.104,5.9,.22,i%2?ochre:white)
      for(const y of [.23,.56,5.41,5.68,5.84])slab(side*u,y,I-.205,.148,.113,.31,shade)
    }
    for(let t=0;t<11;t++)for(let b=0;b<3;b++)
      slab(side*(B-.011),.27+t*.53,I+.58+b*1.07,.049,.519,1.062,[ochre,red,shade,red][(b+t)%4])
    for(const y of [.22,5.27,8.15,8.39]){
      slab(side*4.07,y,I-.224,2.28,.1,.274,ochre)
      slab(side*4.07,y+.084,I-.22,2.28,.064,.31,white)
    }
  }
  for(const [y,h,w,t] of [[9.57,.1,6.76,white],[9.83,.18,6.82,dark],[10.17,.25,17.37,white],[10.46,.14,17.51,ochre]])
    slab(0,y,R+.09,w,h,.23,t)
  // Square-to-octagonal shoulder and stepped corbel bands on the interior.
  for(let j=-12;j<12;j++){
    const t=j*PI/48,b=t+PI/48
    const q=(t,d)=>P(d*Math.tan(t),10.54,d)
    const r=t=>P(5.35*sin(t),10.54,5.35*cos(t))
    quad(r(t),r(b),q(b,R),q(t,R),red)
    const l=t=>P(I*Math.tan(t),8.99,I)
    const h=t=>P(5.35*sin(t),9.4,5.35*cos(t))
    quad(l(t),l(b),h(b),h(t),j%3?shade:ochre)
    for(let i=0;i<5;i++){
      const y=8.85+i*.111,d=5.21+.018*i
      const ring=(u,y,r)=>P(sin(u)*r,y,cos(u)*r)
      quad(ring(b,y,d),ring(t,y,d),ring(t,y+.113,d),ring(b,y+.113,d),[dark,ochre,j%2?white:red,ochre,shade][i])
    }
  }
}
