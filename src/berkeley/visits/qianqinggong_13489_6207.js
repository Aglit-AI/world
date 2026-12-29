// map-ref: qianqinggong-south-view · Qianqinggong 乾清宫 · Palace Museum 236472 · southern viewing threshold
// https://www.dpm.org.cn/explore/building/236472.html
// https://img.dpm.org.cn/Uploads/Picture/dc/1523%5B1024%5D.jpg
// https://www.globalphotos.org/beijing/20150406/IMG_9172.jpg
// OFM 20261220_080001_pt 14/13489/6207. Estimated decoration and treads.
// No room transition or invented access to the side chambers or upper rooms.
import {handmade} from '../handmade.js'
const yaw=.021,c=Math.cos(yaw),s=Math.sin(yaw),sides=[-1,1]
const red='#ae3324',wine='#6e251e',sun='#fbd16a',gold='#d89426',tile='#e6a12b',
  jade='#287369',blue='#17415b',ink='#302721',stone='#d4cbb9',ash='#a69d8f'
const id='qianqinggong',name='乾清宫 · Palace of Heavenly Purity'
export function apply(data,frame,key,i,j){
  if(i!==13489||j!==6207)return
  const [a,b]=frame.position(39.9158956,116.3908139),cx=a-12.7,cz=b-317.42
  const world=(x,z)=>[cx+c*x+s*z,cz+c*z-s*x]
  const local=(X,Z)=>[(X-cx)*c-(Z-cz)*s,(X-cx)*s+(Z-cz)*c]
  const nearby=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(Math.abs(h.x-cx)<32&&Math.abs(h.z-cz)<75&&h.rim?.length===1)nearby.push(h)
  }
  function find(lift,height,points){
    const hits=nearby.filter(h=>h.height===height&&(h.lift||0)===lift&&h.rim[0].length===points.length&&
      points.every(([x,z])=>h.rim[0].some(([u,v])=>Math.hypot(u-a-x,v-b-z)<.48)))
    return hits.length===1?hits[0]:null
  }
  const out=[[-38.6,-330.7],[12.7,-331.6],[13.2,-304.1],[-37.7,-303.2]]
  const inn=[[-33.1,-326.6],[7.7,-327],[8.1,-308.7],[-32.6,-307.8]]
  const deck=find(0,3,out)
  const body=find(0,11,[[-36.3,-329.3],[10.4,-330.3],[10.9,-305.5],[-35.9,-304.6]])
  const skirts=out.map((p,k)=>find(11,13,[p,out[(k+1)%4],inn[k],inn[(k+1)%4]]))
  const upper=find(0,15,inn)
  const crown=find(15,23,[[-34.9,-328.4],[9.5,-329.3],[9.9,-306.4],[-34.5,-305.5]])
  // The decoder floors mapped 2 m at 3. The broad apron is below the hall.
  const apron=find(0,3,[[15.9,-309.6],[15.9,-302.8],[10.9,-302.8],[11.3,-282.6],
    [-34.9,-281.7],[-35.4,-301.4],[-40.4,-301.4],[-40.4,-309.2],[-38.1,-309.2],
    [-37.7,-303.2],[13.2,-304.1],[13.2,-311.5],[15.9,-311.9]])
  const path=find(0,3,[[-14.3,-227.2],[-15.7,-282.2],[-7.5,-282.2],[-6.1,-227.2]])
  // 6382188390 side stair solids, also mapped pedestrian polygons
  // 6389812902/2912 and 414390160 steps. Require the mounted gate owner.
  const east=find(0,3,[[-5.17,-282.16],[-.59,-282.62],[-.59,-273.46],[-5.17,-273.46]])
  const west=find(0,3,[[-23.03,-281.71],[-17.99,-282.16],[-17.99,-273],[-22.57,-273]])
  const gate={x:a-8.83,z:b-217.03}
  let gates=0
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.campusArt?.id==='qianqingmen'&&Math.hypot(h.x-gate.x,h.z-gate.z)<1)gates++
  if(gates!==1)return
  const all=[deck,body,...skirts,upper,crown,apron,path,east,west]
  if(new Set(all).size!==12||all.some(h=>!h||h.campusArt||h.protected||h.authored||h.detailTier===1||
    h.edited||h.model||h.profile||h.steps||h.colonnade||h.inferred))return
  const shared={...handmade,anchor:gate,pitched:false,shape:'flat',unknown:false,east:null,fittings:null}
  const open={wall(){},splitContact(){return true},blockedAt(){return false},drawElevation(){return true}}
  const landing=gate
  function assign(h,lift,height,art,t){
    Object.assign(h,shared,{lift,height,campusArt:art,colour:t,tile:t})
  }
  // Palace Museum 236472/236473 and Ctrip 4048705: level raised way
  // from the gate, then steps up to the terrace, with flights on both sides.
  // Use the gate's exact rear edge, even after projection changes.
  const C=Math.cos(.025),S=Math.sin(.025)
  const rear=x=>[gate.x+x*C-10.06*S,gate.z-10.06*C-x*S]
  const lip=35.25
  const south=[rear(-5.12),rear(2.84)].map(p=>local(...p))
  const north=[-3.62,4.34]
  const edge=(i,z)=>north[i]+(south[i][0]-north[i])*(z-lip)/(south[i][1]-lip)
  const seam=x=>south[0][1]-(x-south[0][0])*Math.tan(.025-yaw)
  const strip=(x,z)=>z>=lip&&z<=seam(x)&&x>=edge(0,z)&&x<=edge(1,z)
  path.rim=[[world(north[0],lip),world(north[1],lip),rear(2.84),rear(-5.12)]]
  const apronRing=apron.rim[0]
  apron.rim=[apronRing.map(p=>{
    const [x,z]=local(...p)
    return z>34?world(Math.sign(x)*23,lip):p
  })]
  // Every host carries its own walk sample, visual edge and solid.
  function outdoor(x,z){
    const [X,Z]=world(x,z)
    return {door:{x:X,z:Z},mapAt(){},roof(){return null}}
  }
  function guard(kit,x,z,w,d,lo,hi,angle=yaw){
    if(!kit.store)return
    const [X,Z]=world(x,z),{store,solid,offset:o}=kit
    store.add(solid(X+o.x,Z+o.z,w/2,d/2,angle,o.y+lo,o.y+hi,'wall',{noGrip:true}))
  }
  function rails(emit){
    for(const i of [0,1]){
      const k=i?1:-1,len=south[i][1]-lip
      for(let n=0;n<32;n++){
        const z=lip+(n+.5)*len/32,x=edge(i,z)-k*.15
        emit(x,z,.30,len/32,0,.26,ash)
        emit(x,z,.21,len/32,.76,.94,stone)
        emit(x,z,.23,.23,.26,1.13,stone)
      }
    }
  }
  let roadY
  assign(path,0,1.5,{...open,...outdoor(0,60),
    roof(h,y,{quad}){
      const v=path.rim[0].map(([X,Z])=>[X,y,Z])
      quad(v[0],v[3],v[2],v[1],stone)
      return {clipped:true,contactBounds:{underside:y-4,top:y},height(){return y}}
    },
    interior(h,kit){
      roadY=h.base+1.5
      rails((x,z,w,d,lo,hi)=>guard(kit,x,z,w,d,roadY+lo,roadY+hi))
    },
    walkAt(X,Z){if(strip(...local(X,Z)))return roadY},
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      return strip(x,z)&&(x<edge(0,z)+.30||x>edge(1,z)-.30)
    },
    drawElevation(h,{i,box}){
      if(i!==0)return true
      const y=h.base+1.5
      rails((x,z,w,d,lo,hi,t)=>{
        const [X,Z]=world(x,z)
        box(X,y+(lo+hi)/2,Z,w,hi-lo,d,yaw,t)
      })
      for(const n of [0,1]){
        const x=north[n],z=south[n][1],u=south[n][0]
        const [X,Z]=world((x+u)/2,(lip+z)/2)
        box(X,y-2,Z,.16,4,Math.hypot(u-x,z-lip),yaw+Math.atan2(u-x,z-lip),ash)
      }
      return true
    }
  },stone)
  // Both lower plaza routes end at their own measured stair toe.
  // Keep the gate's north flights free. No cross-wall or central shortcut.
  function flank(h,axis,r,toe){
    const rows=13,bands=10,pitch=(toe-lip)/rows,w=2*r/bands
    const inside=(x,z)=>Math.abs(x-axis)<=r&&z>=lip&&z<=toe
    h.rim=[[[axis-r,lip],[axis+r,lip],[axis+r,toe],[axis-r,toe]].map(p=>world(...p))]
    let sample
    function bake(g){
      const upper=g(gate.x,gate.z)+2
      const edge=Array.from({length:bands+1},(_,i)=>g(...world(axis-r+i*w,toe)))
      const low=edge.slice(1).map((v,i)=>Math.max(edge[i],v)+.045)
      return (x,z)=>{
        const i=Math.max(0,Math.min(bands-1,Math.floor((x-axis+r)/w)))
        const j=Math.max(0,Math.min(rows-1,Math.floor((toe-z)/pitch)))
        return low[i]+(upper-low[i])*j/(rows-1)
      }
    }
    function edges(at,emit){
      for(const k of sides)for(let n=0;n<rows;n++){
        const x=axis+k*(r-.17),z=toe-(n+.5)*pitch,y=at(x,z)
        emit(x,z,.34,pitch,y,y+.23,ash)
        emit(x,z,.22,pitch,y+.77,y+.96,stone)
        if(n%2===0)emit(x,z,.24,.24,y+.23,y+1.1,stone)
      }
    }
    assign(h,0,2,{...open,...outdoor(axis,toe),
      roof(b,y){
        const at=sample
        return {clipped:true,contactBounds:{underside:y-4,top:y},height(X,Z){return at?.(...local(X,Z))??y}}
      },
      interior(b,kit){
        sample=bake(kit.ground)
        edges(sample,(...p)=>guard(kit,...p.slice(0,6)))
      },
      blockedAt(X,Z){const [x,z]=local(X,Z);return inside(x,z)&&Math.abs(x-axis)>r-.34},
      walkAt(X,Z){const [x,z]=local(X,Z);if(inside(x,z))return sample?.(x,z)}
    },stone)
    h.steps={flight(b,{box,ground}){
      const at=bake(ground)
      for(let n=0;n<rows;n++)for(let i=0;i<bands;i++){
        const x=axis-r+(i+.5)*w,z=toe-(n+.5)*pitch,y=at(x,z)
        const [X,Z]=world(x,z),lo=at(x,toe)-.65
        box(X,(y+lo)/2,Z,w,y-lo,pitch,yaw,n%2?stone:'#e1dacc')
      }
      edges(at,(x,z,width,d,lo,hi,t)=>{
        const [X,Z]=world(x,z)
        box(X,(lo+hi)/2,Z,width,hi-lo,d,yaw,t)
      })
      return (X,Z)=>at(...local(X,Z))
    }}
  }
  flank(east,9,2.29,44.15)
  flank(west,-8.42,2.29,44.25)
  const site=hall(world,local,landing)
  assign(body,0,11,{...open,...site.art},wine)
  body.name=name
  deck.rim=[deck.rim[0].map(p=>{
    const [x,z]=local(...p)
    return z>0?world(x,13.72):p
  })]
  assign(deck,0,3,{...open,drawElevation(h,{i,box}){
    if(i===0)box(cx,h.base-.52,cz,51,7,27.45,yaw,ash)
    return true
  }},stone)
  assign(apron,0,2,{...open,...outdoor(0,26),...site.court},ash)
  apron.anchor=landing
  // Upper drum occupies only the two-storey roof zone, never the viewing bay.
  assign(upper,11,15,{...open,blockedAt(){return false},drawElevation(h,{i,box}){
    if(i===0){
      box(cx,h.base+1.96,cz,40.9,4,18.65,yaw,red)
      for(const k of sides)for(let j=0;j<4;j++){
        const [x,z]=world(0,k*9.4)
        box(x,h.base+2.6+.35*j,z,41.2+j*.5,.34,.42+j*.3,yaw,[blue,gold,jade,wine][j])
      }
    }
    return true
  }},wine)
  function hip(k){
    const high=k===4,front=high||k%2===0,rise=high?8:2
    const w=high?22.2:25.55,d=high?11.45:13.76,run=high?11.45:4.48
    const profile=r=>rise*(.57*r+.43*r*r)
    return {...open,roof(h,y,{quad,box}){
      for(const side of high?[0,1,2,3]:[k]){
        const broad=side%2===0,sign=side===0||side===3?-1:1
        const point=(t,r)=>{
          const u=w-(high?11.45:5.15)*r,v=d-run*r
          const [X,Z]=world(broad?u*t:u*sign,broad?v*sign:v*t)
          return [X,y+profile(r),Z]
        }
        const n=broad?64:32
        for(let j=0;j<n;j++)for(let step=0;step<5;step++){
          const t=2*j/n-1,f=t+2/n,r=step/5,end=r+.2
          const q=[point(t,r),point(f,r),point(f,end),point(t,end)]
          quad(...(side===0||side===1?q.reverse():q),j%4===0?'#f2b438':tile)
        }
      }
      if(high){
        box(cx,y+8.13,cz,21.95,.34,.53,yaw,gold)
        for(const k of sides)for(let j=0;j<4;j++){
          const [x,z]=world(k*(10.58+j*.13),0)
          box(x,y+8.36+.27*j,z,.84-.13*j,.29,.57,yaw,sun)
        }
      }
      return {clipped:true,contactBounds:{underside:y-.16,top:y+rise},height(X,Z){
        const [x,z]=local(X,Z)
        const r=high?Math.min((w-Math.abs(x))/run,(d-Math.abs(z))/run):
          front?(d-Math.abs(z))/run:(w-Math.abs(x))/5.15
        return y+profile(Math.max(0,Math.min(1,r)))
      }}
    }}
  }
  skirts.forEach((h,k)=>assign(h,10.84,11,hip(k),wine))
  assign(crown,14.84,15,hip(4),wine)
}

function hall(world,local,landing){
  const [dx,dz]=world(0,10.05)
  const door={x:dx,z:dz,id:id+'-view',normal:yaw}
  const pieces=[],hits=[],diamonds=[]
  function part(x,z,w,d,y,h,t,hit=false){
    pieces.push([x,z,w,d,y,h,t])
    if(hit)hits.push([x,z,w,d,y,h])
  }
  // The visitor stands on the outdoor sill side of the fixed barrier.
  // No speculative private partitions. The screen row encloses the public side.
  const bay=5.12
  for(const side of sides){
    part(side*22.96,0,.36,18.5,0,7.96,red,true)
    part(0,side*9.14,46.1,.38,6.12,1.87,wine,true)
    for(let j=0;j<=9;j++){
      const x=(j-4.5)*bay
      part(x,side*11.65,.62,.62,0,.38,stone,true)
      part(x,side*11.65,.48,.48,.38,6.58,red,true)
      for(let i=0;i<4;i++)part(x,side*11.65,1.05+i*.58,1.13+i*.42,6.96+.25*i,.25,[jade,blue,gold,jade][i])
    }
    for(let j=0;j<=9;j++){
      const x=(j-4.5)*bay
      part(x,side*9.08,.33,.37,0,6.12,red,true)
    }
    for(let j=-4;j<=4;j++){
      if(j===0&&side===1)continue
      const x=j*bay,z=side*9.08
      part(x,z,4.8,.18,0,6.12,red,true)
      for(let leaf=-2;leaf<=2;leaf++){
        const X=x+leaf*.94
        part(X,z+side*.11,.79,.09,.31,1.56,wine)
        part(X,z+side*.12,.76,.12,2.14,3.52,'#574337')
        for(const k of sides)part(X+.39*k,z+side*.2,.052,.09,.22,5.59,gold)
        for(let n=0;n<5;n++){
          // Three-way lozenge lights above the opaque carved leaves.
          const y=2.52+n*.69,Z=z+side*.206
          part(X,Z,.77,.055,y-.34,.049,red)
          for(const k of sides)for(const l of sides){
            const a=[X,y+.34*k,Z],b=[X+.37*l,y,Z]
            diamonds.push([a,b])
          }
        }
      }
    }
    for(let j=0;j<3;j++)part(0,12.1*side,47.45,.88+j*.34,7.01+j*.32,.31,[blue,jade,gold][j])
  }
  part(0,-11.9,46.3,.32,0,6.96,wine,true)
  part(0,9.13,4.83,.28,0,.35,red,true)
  for(const k of sides){
    part(k*2.16,9.43,.37,1.14,.35,5.76,red,true)
    part(k*2.16,9.99,.24,.055,.56,5.31,gold)
    part(k*1.88,10.12,.16,.18,0,1.17,wine,true)
    for(let j=0;j<3;j++)part(k*(2.3+j*.1),9.67,.085,.32,.56,5.25,wine)
  }
  for(const h of [.56,1.02])part(0,10.12,3.91,.15,h,.12,wine,true)
  for(let j=-2;j<=2;j++)part(j*.63,10.12,.085,.13,0,1.06,red,true)
  // Deep painted beams and coffered ceiling seen through the central doors.
  for(let j=-3;j<=3;j++){
    part(j*2.2,0,.19,17.8,7.22,.6,blue)
    part(j*2.2,0,.11,17.8,7.17,.05,gold)
    for(let n=-4;n<=3;n++){
      const x=j*2.2+1.1,z=(n+.5)*2.18
      part(x,z,2.04,2.02,7.58,.15,jade)
      part(x,z,1.67,1.67,7.49,.1,blue)
      part(x,z,.96,.96,7.425,.08,gold)
      part(x,z,.63,.63,7.39,.05,red)
    }
  }
  for(let n=-4;n<=4;n++){
    part(0,n*2.18,17.6,.16,7.19,.65,jade)
    part(0,n*2.18,17.6,.11,7.135,.06,sun)
  }
  part(0,0,45.7,17.85,7.83,.11,wine)
  // Finish the soffits back to the screen line on both sides.
  for(const k of sides){
    part(0,k*10.75,46.5,3.15,7.84,.11,jade)
    for(let n=-17;n<=17;n++)part(n*1.31,k*10.53,.13,2.78,7.6,.24,blue)
  }
  part(0,0,30,17.9,0,.04,'#433934')
  for(const k of sides)for(const z of [-5.9,-.45,5.6]){
    const x=k*(z>0?7.65:4.35)
    part(x,z,.82,.82,.04,.35,stone)
    part(x,z,.65,.65,.39,6.79,red)
    for(let j=0;j<3;j++)part(x,z,.78+.31*j,.78+.31*j,6.36+.26*j,.26,[gold,jade,blue][j])
  }
  // Dais and gilt backdrop between the rear posts, with carpeted access steps.
  part(0,-4,8.1,5,.04,.84,'#78502e')
  for(let j=0;j<5;j++){
    const z=.075-.35*j
    part(0,z,7.7,.35,.04,.168*(j+1),gold)
    for(const k of sides)part(k*2.37,z,1.33,.35,.04+.168*(j+1),.02,red)
  }
  for(let j=-3;j<=3;j++){
    const x=j*1.05,z=-5.44+Math.abs(j)*.28,h=3.42-Math.abs(j)*.34
    part(x,z,1.06,.32,.88,h,gold)
    part(x,z+.17,.89,.08,1.12,h-.42,'#915324')
    for(let n=0;n<4;n++)part(x,z+.22,.65-n*.064,.055,1.3+n*(h-.55)/4,.11,sun)
  }
  part(0,-3.51,1.93,1.26,.88,.49,'#ae6324')
  part(0,-3.51,2.07,1.37,1.37,.14,sun)
  part(0,-4.05,1.84,.19,1.51,1.03,gold)
  part(0,-4,.94,.22,2.54,.25,sun)
  part(0,-2.4,1.44,.62,.88,.32,gold)
  for(const k of sides){
    part(k*.9,-3.52,.17,1.23,1.51,.46,gold)
    for(const x of [1.65,3.35]){
      part(x*k,-2.35,.53,.52,.88,.25,gold)
      part(x*k,-2.35,.13,.13,1.13,1.3,'#72998a')
      part(x*k,-2.35,.44,.42,2.43,.24,sun)
    }
  }
  // The plaques are read from right to left. No invented couplet text.
  for(const k of sides)part(k*1.6,-2,.1,.1,6.31,.88,gold)
  part(0,-2,4.24,.22,4.75,1.56,gold)
  part(0,12.98,3.42,.24,6.04,1.6,gold)
  for(const k of sides)part(k*1.3,12.65,.14,.64,7.25,.18,wine)
  let grade
  const toe=35.25,front=13.72,start=33.45
  function levels(ground){
    const base=ground(landing.x,landing.z)
    return {floor:base+3,road:base+1.5,court:base+2,lower:4}
  }
  function terrace(g,x,z){
    if(z<=front)return g.floor
    if(z<=front+2.4&&Math.abs(x)<=5.6)
      return g.court+(g.floor-g.court)*(6-Math.floor((z-front)/.4))/6
    if(z<=start||Math.abs(x) > 3.6)return g.court
    const n=Math.max(0,Math.min(g.lower-1,Math.floor((z-start)*g.lower/(toe-start))))
    return g.road+(g.court-g.road)*(g.lower-1-n)/(g.lower-1)
  }
  function drawCourt(g,box){
    function stonework(x,z,w,d,h,t){
      const [X,Z]=world(x,z),bottom=Math.min(g.road,g.court)-4
      box(X,(h+bottom)/2,Z,w,h-bottom,d,yaw,t)
    }
    for(const k of sides){
      stonework(k*14.3,14.92,17.4,2.4,g.court,stone)
      stonework(k*13.3,(start+toe)/2,19.4,toe-start,g.court,stone)
    }
    for(let n=0;n<6;n++){
      const z=front+.2+n*.4
      stonework(0,z,11.2,.4,terrace(g,0,z),n%2?stone:'#e2dbcb')
    }
    stonework(0,(16.12+start)/2,46,start-16.12,g.court,stone)
    const d=(toe-start)/g.lower
    for(let n=0;n<g.lower;n++){
      const z=start+(n+.5)*d
      for(const k of sides)stonework(k*2.35,z,2.5,d,terrace(g,0,z),n%2?stone:'#e2dbcb')
      stonework(0,z,2.2,d,terrace(g,0,z)+.18,ash)
    }
  }
  // Four gilt burners on the moon terrace. Keep their stone feet
  // outside the south stair. Coordinates are approximate.
  const burners=[-14,-8,8,14]
  function incense(g,box){
    for(const x of burners){
      const [X,Z]=world(x,21.6)
      for(const [w,lo,h,t] of [[1.42,0,.22,ash],[1.23,.22,.21,stone],[.78,.43,.25,gold],
        [1.13,.68,.48,'#bc7423'],[1.28,1.16,.1,sun],[1.08,1.26,.14,gold],
        [.83,1.4,.16,'#bb7021'],[.53,1.56,.13,gold],[.22,1.69,.25,sun]])
        box(X,g.court+lo+h/2,Z,w,h,w,yaw,t)
      for(const k of sides){
        const [u,v]=world(x+k*.67,21.6)
        box(u,g.court+1.21,v,.115,.59,.18,yaw,gold)
      }
    }
  }
  function plaque(T,parent,x,z,y,w,h,label){
    const canvas=document.createElement('canvas')
    canvas.width=512;canvas.height=192
    const ctx=canvas.getContext('2d')
    if(!ctx)return
    ctx.fillStyle=blue;ctx.fillRect(0,0,512,192)
    ctx.strokeStyle=sun;ctx.lineWidth=6;ctx.strokeRect(12,12,488,168)
    ctx.fillStyle=sun;ctx.font='bold 104px "Kaiti SC","Noto Serif CJK SC",serif'
    ctx.textAlign='center';ctx.textBaseline='middle'
    const chars=[...label]
    chars.forEach((v,i)=>ctx.fillText(v,256+((chars.length-1)/2-i)*112,101))
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    const mat=new T.MeshStandardMaterial({map,roughness:.83})
    const m=new T.Mesh(new T.PlaneGeometry(w,h),mat)
    const [X,Z]=world(x,z)
    m.position.set(X,y,Z);m.rotation.y=yaw;parent.add(m)
    const release=()=>{parent.removeEventListener('removed',release);map.dispose();mat.dispose()}
    parent.addEventListener('removed',release)
  }
  const court={
    interior(h,{ground,store,solid,offset}){
      grade=levels(ground)
      if(store){
        const [u,v]=world(0,(toe+start)/2)
        store.add(solid(offset.x+u,offset.z+v,1.1,(toe-start)/2,yaw,
          offset.y+grade.road,offset.y+grade.court+.18,'wall',{noGrip:true}))
      }
      if(store)for(const x of burners){
        const [u,v]=world(x,21.6)
        store.add(solid(offset.x+u,offset.z+v,.73,.71,yaw,offset.y+grade.court,
          offset.y+grade.court+1.94,'wall',{noGrip:true}))
      }
    },
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      return z>=start&&z<=toe&&Math.abs(x)<1.1||Math.abs(z-21.6)<.71&&burners.some(a=>Math.abs(x-a)<.73)
    },
    walkAt(X,Z){
      const [x,z]=local(X,Z)
      if(grade&&z>=front&&z<=toe&&Math.abs(x)<=23)return terrace(grade,x,z)
    },
    roof(h,y,{box}){
      if(!grade)return null
      const g=grade
      drawCourt(g,box)
      incense(g,box)
      return {clipped:true,contactBounds:{underside:Math.min(g.road,g.court)-4,top:Math.max(g.road,g.floor)},
        height(X,Z){return terrace(g,...local(X,Z))}}
    }
  }
  const art={id,name,door,mapAt(){},paved(X,Z){
    const [x,z]=local(X,Z)
    return Math.abs(x)<23&&z>9&&z<=toe
  },blockedAt(X,Z){
    const [x,z]=local(X,Z)
    if(Math.abs(x)>26||Math.abs(z)>14)return false
    return Math.abs(x)<23.1&&Math.abs(z)<9.24||
      hits.some(([a,b,w,d,y])=>y<1.7&&Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
  },walkAt(X,Z){
    if(!grade)return
    const [x,z]=local(X,Z)
    if(z>=10.2&&z<=toe&&Math.abs(x)<=23)return terrace(grade,x,z)
  },interior(h,{ground,store,offset,solid}){
    grade=levels(ground)
    if(!store)return
    for(const [x,z,w,d,y,height] of hits){
      const [X,Z]=world(x,z)
      store.add(solid(X+offset.x,Z+offset.z,w/2,d/2,yaw,
        offset.y+grade.floor+y,offset.y+grade.floor+y+height,'wall',{noGrip:true}))
    }
  },drawElevation(h,{i,box,quad,parent,T}){
    if(i!==0)return true
    const floor=h.base+3
    for(const [x,z,w,d,y,height,t] of pieces){
      const [X,Z]=world(x,z)
      box(X,floor+y+height/2,Z,w,height,d,yaw,t)
    }
    function pt([x,y,z],shift){
      const [X,Z]=world(x+shift,z)
      return [X,floor+y,Z]
    }
    for(const [a,b] of diamonds){
      const l=a[1]<b[1]?a:b,r=l===a?b:a
      quad(pt(l,-.028),pt(l,.028),pt(r,.028),pt(r,-.028),gold)
    }
    plaque(T,parent,0,-1.88,floor+5.53,4.05,1.36,'正大光明')
    plaque(T,parent,0,13.11,floor+6.84,3.21,1.42,'乾清宮')
    return true
  }}
  return {art,court}
}
