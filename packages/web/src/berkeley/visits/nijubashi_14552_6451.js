// Tokyo · Kokyo Gaien. Exterior view only, no destination or crossing.
// Ministry of the Environment garden/content/900457598.jpg. The near
// granite span is Seimon Ishibashi. Nijubashi is the iron span behind it.
// OFM 20261220_080001_pt. Dimensions above grade are artistic estimates.
import {handmade,preserved} from '../handmade.js'

const slate='#35424b',lime='#ece8d9',shadow='#262e35',iron='#313b3a'
const granite=['#918b80','#a39c90','#827e77','#b0a798','#978e81']
const sides=[-1,1]
export function apply(data,frame,key,i,j){
  if(i!==14552||j!==6451)return
  const [x,z]=frame.position(35.68,139.752)
  const k=frame.span/(40075016.686*Math.cos(35.68*Math.PI/180)/16384)
  const at=(u,v)=>[x+u*k,z+v*k]
  const matches=(p,u,v)=>Math.hypot(p[0]-x-u*k,p[1]-z-v*k)<.25
  const ring=[[66,-62.3],[66,-76.8],[83.4,-77.3],[83.4,-65.2],[85.4,-65.2],
    [85.4,-69.6],[115.9,-68.6],[115.4,-61.3],[85.4,-62.3],[85.4,-63.7],
    [83.9,-63.7],[83.9,-62.3],[80,-62.3],[80,-61.3],[71.3,-61.3],[70.8,-61.8]]
  const hosts=[],routes=new Set(),gates=[]
  const west=[[219.7,24.5],[246.4,35.2],[241.1,47.3],[214.4,36.7]]
  for(const cell of data.cells.values()){
    for(const h of cell.houses)if(h.rim?.length===1&&h.rim[0].length===ring.length&&
      ring.every(([u,v])=>h.rim[0].some(p=>matches(p,u,v))))hosts.push(h)
    for(const g of cell.houses)if(g.rim?.length===1&&g.rim[0].length===4&&
      west.every(([u,v])=>g.rim[0].some(p=>matches(p,u,v))))gates.push(g)
    for(const seg of cell.roads){
      const r=seg[7]
      if(r?.bridge&&r.path?.length===2&&matches(r.path[0],234.8,24.5)&&matches(r.path[1],252.7,-18.6))routes.add(r)
    }
  }
  const h=hosts[0]
  if(hosts.length!==1||preserved(h)||h.edited||h.model||h.campusArt||h.profile||h.inferred||
     h.lift||!h.unknown||h.levels||h.part||h.roofHeight||h.measured)return
  // Street inference replaces the tile's 5 m sentinel before visits run.
  // Only accept its unsurveyed fallback or its exact floor-count formula.
  if(h.height!==5&&!(Number.isInteger(h.estimate)&&h.height===3.2*h.estimate+.85))return
  // The vector 5 is an unknown height. Keep the real L-shaped perimeter
  // as a closed volume. The long eastern wing has its own low tiled ridge.
  Object.assign(h,handmade,{shape:'flat',pitched:false,unknown:false,height:5.8,
    estimate:null,fittings:null,east:null,colour:lime,tile:slate,publicEntrances:[],
    campusArt:{id:'fushimi-yagura',wall(){},drawElevation(){return true},
      roof(b,cap,kit){
        turret(at,k,cap-5.8,kit)
        return {clipped:true,contactBounds:{underside:cap-.27,top:cap+10.06},height(X,Z){
          const u=(X-x)/k,v=(Z-z)/k
          if(u>84.25)return cap+1.92*Math.max(0,1-Math.abs(v+65.25)/4.57)
          const dx=Math.abs(u-74.8),dz=Math.abs(v+69.1)
          const upper=dx<6.2&&dz<5.25
          const t=upper?Math.min((7.47-dx)/5.97,(6.52-dz)/6.52):
            Math.min((10.06-dx)/8.56,(8.98-dz)/8.98)
          const f=Math.max(0,Math.min(1,t))
          return cap+(upper?5.33:.95)+(upper?3.91:3.26)*(.55*f+.45*f*f)
        }}
      }}})
  if(routes.size!==1)return
  const [cx,cz]=at(243.75,2.95)
  const cell=data.cells.get(Math.floor(cx/128)+','+Math.floor(cz/128))
  if(!cell||cell.houses.some(b=>Math.hypot(b.x-cx,b.z-cz)<2))return
  // The plaster and tile silhouette at the left of the public view.
  // Replace only the exact unsurveyed four-corner fallback. Keep its rim.
  const g=gates[0]
  if(gates.length===1&&!preserved(g)&&!g.edited&&!g.model&&!g.campusArt&&!g.profile&&!g.inferred&&
     !g.lift&&g.unknown&&!g.levels&&!g.part&&!g.roofHeight&&!g.measured&&
     (g.height===5||Number.isInteger(g.estimate)&&g.height===3.2*g.estimate+.85)){
    const yaw=-Math.atan2(10.7,26.7),co=Math.cos(yaw),si=Math.sin(yaw)
    const local=(u,v)=>at(230.4+u*co+v*si,35.925-u*si+v*co)
    const [ox,oz]=local(0,0)
    Object.assign(g,handmade,{shape:'flat',pitched:false,unknown:false,height:8,
      estimate:null,fittings:null,east:null,colour:lime,tile:slate,publicEntrances:[],
      campusArt:{id:'seimon-plaza-exterior',wall(){},drawElevation(){return true},
        roof(b,cap,kit){
          turret(local,k,cap-8,kit,yaw)
          return {clipped:true,contactBounds:{underside:cap-.27,top:cap+4.3},height(X,Z){
            const u=Math.abs((X-ox)*co-(Z-oz)*si)/k,v=Math.abs((X-ox)*si+(Z-oz)*co)/k
            const f=Math.max(0,Math.min(1,(15.6-u)/7.6,1-v/7.6))
            return cap+3.4*(.55*f+.45*f*f)
          }}
        }}})
  }
  gaienTrees(data,at)
  // Use the stone pier as the mount, so the bridge can stream separately
  // from the turret. Preserve both mapped decks and the native moat mask.
  const angle=Math.atan2(43.1,17.9),c=Math.cos(angle),s=Math.sin(angle)
  const plan=(a,d)=>[cx+k*(c*a+s*d),cz+k*(c*d-s*a)]
  const pier=[plan(-.95,-6.4),plan(.95,-6.4),plan(.95,6.4),plan(-.95,6.4)]
  cell.houses.push({...handmade,x:cx,z:cz,rim:[pier],size:24.32,height:5.45,
    lift:0,colour:'#88837a',tile:'#a49a87',pitched:false,shape:'flat',unknown:false,
    publicEntrances:[],campusArt:{id:'seimon-ishibashi',wall(){},drawElevation(){return true},
      roof(b,cap){return {clipped:true,height:()=>cap}},interior(b,kit){span(plan,angle,k,kit)}}})
}

function turret(at,k,y,{box,quad},yaw=0){
  function block(u,v,w,d,lo,hi,t){
    const [x,z]=at(u,v)
    box(x,y+(lo+hi)/2,z,w*k,hi-lo,d*k,yaw,t)
  }
  // Slightly battered, alternating courses visible below the white plaster.
  function rampart(u,v,w,d,top){
    for(let j=0;j<10;j++){
      const f=j/10,lip=1.8*(1-f)**2
      const a=top-7.5+j*.75
      block(u,v,w+2*lip,d+2*lip,a,a+.76,'#5f6059')
      const n=Math.ceil(w/2.4),step=(w+2*lip)/n
      for(let i=0;i<n;i++)block(u+step*(i-(n-1)/2),v+d/2+lip,step-.038,.19,a+.025,a+.73,granite[(i+3*j)%5])
      for(let i=0;i<7;i++)block(u+w/2+lip,v+(d+2*lip)*(i-3)/7,.19,(d+2*lip)/7-.04,a+.02,a+.72,granite[(3*i+j)%5])
    }
  }
  // Sweep each roof from the bellcast eave to a short raised ridge.
  function roof(u,v,w,d,base,rise){
    const ridge=Math.max(w-d,1.5)
    function vertex(edge,t,f){
      const a=w+(ridge-w)*f,b=d*(1-f)
      const h=base+rise*(.55*f+.45*f*f)+.65*t**4*(1-f)**2
      const [x,z]=at(u+[t*a,a,-t*a,-a][edge],v+[-b,t*b,b,-t*b][edge])
      return [x,y+h,z]
    }
    for(let edge=0;edge<4;edge++)for(let i=0;i<24;i++){
      const t=i/12-1,p=(i+1)/12-1
      for(let j=0;j<4;j++){
        const a=j/4,b=(j+1)/4
        const pt=(r,f)=>vertex(edge,r,f)
        quad(pt(t,a),pt(t,b),pt(p,b),pt(p,a),i%3===0?'#46545e':slate)
        if(!j){
          const r=pt(t,0),q=pt(p,0)
          quad(q,r,[r[0],r[1]-.27,r[2]],[q[0],q[1]-.27,q[2]],shadow)
        }
      }
    }
    block(u,v,2*ridge+.56,.64,base+rise-.09,base+rise+.34,slate)
    for(const side of sides)for(let i=0;i<3;i++)
      block(u+side*(ridge+i*.18),v,.42,.54,base+rise+.12+i*.17,base+rise+.48+i*.17,shadow)
  }
  if(yaw){
    block(0,0,28.8,13.2,-1,4.7,'#534c43')
    block(0,0,28.8,13.2,4.7,8.08,lime)
    for(const h of [4.68,7.73])block(0,0,29.3,13.7,h-.2,h+.15,shadow)
    for(const side of sides){
      for(let i=-4;i<=4;i++)block(i*3,side*6.61,.52,.12,5.6,6.81,shadow)
      for(let i=-1;i<=1;i++)block(side*14.41,i*3,.12,.52,5.6,6.81,shadow)
    }
    roof(0,0,15.6,7.6,8,3.4)
    return
  }
  rampart(74.9,-69.1,18.7,16.5,2.45)
  rampart(99.9,-65.2,31.6,8.5,2.1)
  block(99.9,-65.25,31.5,7.5,2.06,5.86,lime)
  for(let i=0;i<9;i++)block(86.7+i*3.23,-61.46,.41,.12,3.27,4.28,shadow)
  roof(99.9,-65.25,16.72,4.57,5.8,1.92)
  for(const [w,d,lo,hi] of [[17.58,15.42,2.43,6.75],[12.4,10.5,7.35,11.13]]){
    block(74.8,-69.1,w,d,lo,hi,lime)
    block(74.8,-69.1,w+.27,d+.27,hi-.45,hi,shadow)
    for(const side of sides)for(let i=-2;i<=2;i++){
      const a=74.8+side*w/2,b=-69.1+side*d/2
      block(a,-69.1+i*d/6,.13,.75,hi-2.53,hi-1.19,shadow)
      block(74.8+i*w/6,b,.83,.13,hi-2.53,hi-1.19,shadow)
    }
    roof(74.8,-69.1,w/2+1.27,d/2+1.27,hi,lo<3?3.26:3.91)
  }
}

function span(plan,angle,k,{ground,box,tri}){
  const water=ground(...plan(0,11))
  const deck=water+5.45
  const P=(a,y,d)=>{const [x,z]=plan(a,d);return [x,water+y,z]}
  function stone(a,d,w,h,l,y,t){
    const [x,z]=plan(a,d)
    box(x,water+y,z,w*k,h,l*k,angle,t)
  }
  const face=(a,b,c,d,t)=>{tri(a,b,c,t);tri(a,c,d,t)}
  // Two open barrel vaults. Each voussoir follows the same segmental
  // curve as the soffit. No opaque panel across either opening.
  for(const mid of [-8.28,8.28]){
    function curve(i,outer,d){
      const f=(i/22-.5)*Math.PI
      return P(mid+(7.26+outer*.56)*Math.sin(f),.48+(3.63+outer*.61)*Math.cos(f),d)
    }
    for(let i=0;i<22;i++){
      const a=i,b=i+1
      face(curve(a,0,-6.4),curve(b,0,-6.4),curve(b,0,6.4),curve(a,0,6.4),'#504e4a')
      for(const sign of sides){
        const l=sign>0?a:b,r=sign>0?b:a,d=sign*6.4
        const low=curve(l,1,d),high=curve(r,1,d)
        face(curve(l,0,d),curve(r,0,d),high,low,granite[(i+2)%5])
        face(low,high,[high[0],deck-.2,high[2]],[low[0],deck-.2,low[2]],granite[Math.floor(i/3)%5])
      }
    }
  }
  for(const a of [-16.61,0,16.61]){
    stone(a,0,2.16,6.4,12.79,2.02,'#726f69')
    for(const side of sides){
      const d=side*6.42
      for(let j=0;j<10;j++)stone(a,d,1.94,.539,.57,.203+j*.545,granite[j%5])
      stone(a,d,2.14,.32,.75,5.36,'#cec4ae')
      stone(a,d,1.42,1.68,.89,6.32,'#82796e')
      stone(a,d,1.64,.23,1.07,7.18,'#b8ab93')
      stone(a,d,.22,2.36,.22,8.41,iron)
      for(const f of [-1,0,1]){
        stone(a+f*.42,d,.87,.105,.11,8.64,iron)
        stone(a+f*.77,d,.265,.45,.265,8.99+(f?0:.67),'#e6e0c8')
        stone(a+f*.77,d,.34,.09,.34,9.245+(f?0:.67),iron)
      }
    }
  }
  stone(0,0,35.3,.35,12.8,5.345,'#a1988b')
  for(const d of [-6.25,6.25]){
    for(const y of [5.63,6.43])stone(0,d,35.3,.135,.36,y,'#c2b7a2')
    for(let i=-33;i<=33;i++)stone(i*.49,d,.16,.75,.23,6.02,'#a59986')
    for(const f of sides)for(let j=0;j<9;j++)
      stone(f*(20.71-.07*j),d,6.42,.69,1.49,.04+j*.70,granite[(j+1)%5])
  }
  // Battered granite along the mapped left bank and its square return.
  // Leave all water shading to the moving native surface.
  // Replace each rectangular facing block with one open-backed stone.
  // Cut shoulders catch light, with wet lower courses and dry grey crowns.
  const grey=['#696761','#75736b','#827f72','#696a63','#5d605d']
  const wet=['#464e49','#525752','#606259','#4c514a','#434a43']
  for(let j=0;j<12;j++){
    const y=-.37+j*.71,inset=1.68*(1-(1-j/12)**2)
    const a=-21.9-inset,d=39.15-inset
    stone(a-1.32,(d+6)/2,2.59,.72,d-6,y,'#494942')
    stone(a-13,d-1.34,26,.72,2.61,y,'#494942')
    for(const flank of [0,1]){
      const n=12+(j+flank)%3,len=flank?26:d-6
      const cut=i=>len*i/n+(i===0||i===n?0:.24*Math.sin(43*i+11*j))
      for(let i=0;i<n;i++){
        const l=cut(i)+.02,r=cut(i+1)-.02,m=(i*7+j*13+flank)%5
        const point=(u,v,w)=>flank?P(a-l-(r-l)*u,y+v,d+w):P(a+w,y+v,6+l+(r-l)*u)
        const corner=[[0,-1],[0,1],[1,1],[1,-1]]
        const edge=corner.map(([u,v])=>point(u,.341*v,-.046))
        const cap=corner.map(([u,v])=>point(.05+.9*u,.27*v,.083+.014*m))
        for(let f=0;f<4;f++){
          const q=(f+1)%4
          face(edge[f],edge[q],cap[q],cap[f],f===1&&j>1?'#9a9988':wet[(m+f)%5])
        }
        face(...cap,(j<2?wet:grey)[m])
      }
    }
  }
}

// Environment Ministry garden/content/900457599.jpg and 900457598.jpg.
// Estimated positions inside OFM lawn islands and the left wooded return,
// never on the gravel plaza. Existing mapped or named specimens take priority.
function gaienTrees(data,at){
  for(const [u,v,h] of [
    [371,62,7.3],[383,54,6.5],[393,66,8.2],[364,79,6.1],[353,94,7.6],
    [330,-68,6.7],[318,-78,7.8],[303,-75,6.9],
    [251,39,0],[261,42,0],[252,53,0]
  ]){
    const [x,z]=at(u,v),key=Math.floor(x/128)+','+Math.floor(z/128)
    const cell=data.cells.get(key)
    if(!cell)continue
    const near=[]
    for(let i=Math.floor((x-6)/128);i<=Math.floor((x+6)/128);i++)
      for(let j=Math.floor((z-6)/128);j<=Math.floor((z+6)/128);j++)
        for(const row of data.cells.get(i+','+j)?.trees||[])
          if((x-row[0])**2+(z-row[1])**2<36)near.push(row)
    if(near.length>1||near.some(([, ,kind,item])=>item||kind!==(h?'park':'wood')))continue
    const row=near[0]||[x,z,h?'park':'wood']
    if(Math.hypot(x-row[0],z-row[1])>3)continue
    // The left bank is mixed woodland. Give it no species-level label.
    row[3]=h?{kind:'pine_b',label:'Pinus thunbergii',height:h,spread:1,angle:u*2.39,drawPine:gaienPine}:
      {kind:'tree_round_b',height:8.5,spread:.85,rise:.93,tint:'#365637'}
    if(!near.length)cell.trees.push(row)
  }
}

function gaienPine(x,y,z,tri,trunk,spec){
  const h=spec.height,a=spec.angle
  const bark=['#433a33','#554336','#332e2c','#615045','#483e39','#373331']
  const leaf=['#344b32','#455932','#536539','#344d3b','#53623a','#465d39']
  const pt=(r,t,v)=>[x+r*Math.cos(t),y+v*h,z+r*Math.sin(t)]
  function limb(p,q,r,s,stem=false){
    const dx=q[0]-p[0],dz=q[2]-p[2],dy=q[1]-p[1],l=Math.hypot(dx,dy,dz)
    const t=Math.atan2(dz,dx),c=Math.cos(t),d=Math.sin(t)
    function vertex(b,w,i){
      const u=w*Math.cos(i*Math.PI/3),v=w*Math.sin(i*Math.PI/3)
      if(stem)return [b[0]+v,b[1],b[2]+u]
      return [b[0]-d*u+c*v*dy/l,b[1]-v*Math.hypot(dx,dz)/l,b[2]+c*u+d*v*dy/l]
    }
    for(let i=0;i<6;i++){
      const A=vertex(p,r,i),B=vertex(q,s,i),C=vertex(q,s,i+1),D=vertex(p,r,i+1)
      tri(A,C,B,bark[i]);tri(A,D,C,bark[(i+1)%6])
    }
  }
  const foot=[x,y,z],elbow=pt(.11,a,.4),neck=pt(.53,a,.7),tip=pt(.23,a,.925)
  limb(foot,elbow,.29,.19,true);limb(elbow,neck,.19,.14,true);limb(neck,tip,.14,.065,true)
  trunk(x,y,z,.29,h*.4,spec.label,'pine')
  // Pruned, staggered pads with a dark underside and broken sunlit edge.
  for(let i=0;i<7;i++){
    const t=a+i*2.4,v=.46+i*.078,w=i===6?1.05:1.14-i*.059
    const origin=i<3?elbow:neck
    const center=i===6?tip:pt(1.72-i*.12,t,v)
    if(i!==6)limb(origin,center,.106,.042)
    const top=[center[0],center[1]+.5,center[2]],low=[center[0],center[1]-.22,center[2]]
    const rim=[]
    for(let m=0;m<10;m++){
      const f=t+m*Math.PI/5,r=w*(m%2?.84:1.1)
      rim.push([center[0]+r*Math.cos(f),center[1]+.086*Math.sin(m*3+i),center[2]+r*Math.sin(f)])
    }
    for(let m=0;m<10;m++){
      const p=rim[m],q=rim[(m+1)%10]
      tri(p,top,q,leaf[(m+3*i)%6]);tri(p,q,low,m%2?'#24392e':'#2e422b')
    }
  }
}
