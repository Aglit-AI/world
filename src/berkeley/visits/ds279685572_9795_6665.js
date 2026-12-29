import {handmade} from '../handmade.js'
import {addBench} from '../../benches.js'
import {G} from '../../core.js'

// South of David Street, along OSM way 279685572 (layer -1).
// © OpenStreetMap contributors. The garden edge and café define the breaks.
// Street View Sept 2011, 31.7768067 35.230036 and 31.7768224 35.2302372.
// Stall widths, occupancies, rear circulation and roof heights inferred.
const groups=[
  [215.65,-10.55,233,-10.86,6.88,['Cloth','Rugs','Bags','Embroidery']],
  [235,-10.88,252,-12.12,4.84,['Scarves','Beads','Linens','Shawls']],
  [257.9,-12.51,269.9,-13.47,6.26,['Leather','Fabrics','Baskets']]
]
const chalk='#dfcbaa',stone='#c5ad8c',iron='#47423c',wood='#775037',ivory='#f0dbb4'
const yarn=['#994435','#325972','#b77c34','#59796f','#733950','#e3bb82','#43475d']
export function apply(data,frame,key,i,j){
  if(i!==9795||j!==6665)return
  const [ox,oz]=frame.position(31.7766282,35.2275435)
  const houses=[...data.cells.values()].flatMap(c=>c.houses)
  const near=(a,b)=>houses.some(h=>h.rim?.[0].some(([x,z])=>Math.hypot(x-ox-a,z-oz-b)<.86))
  if(!near(214.7,-10.73)||!near(253.28,-9.2)||!near(256.84,-8.7))return
  const patches=[]
  groups.forEach(([a,b,u,v,D,types],n)=>{
    const id='jerusalem-south-market-'+n
    const X=ox+a,Z=oz+b,L=Math.hypot(u-a,v-b),c=(u-a)/L,s=(b-v)/L,yaw=Math.atan2(s,c)
    const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
    const local=(x,z)=>[c*(x-X)-s*(z-Z),s*(x-X)+c*(z-Z)]
    const rim=[[0,0],[L,0],[L,D],[0,D]].map(p=>world(...p))
    const inside=(x,z)=>x>=0&&x<=L&&z>=0&&z<=D
    const hit=(x,z)=>inside(...local(x,z))
    const overlaps=h=>{
      if(h.campusArt?.id===id)return true
      if(!h.rim?.[0])return false
      const p=h.rim[0].map(q=>local(...q))
      if(p.some(q=>inside(...q)))return true
      let odd=false
      for(let i=0,j=p.length-1;i<p.length;j=i++){
        const [x,z]=p[j],[r,t]=p[i]
        if((z>0)!==(t>0)&&x-z*(r-x)/(t-z)>0)odd=!odd
        for(const d of [0,D])if((z>d)!==(t>d)){
          const k=x+(d-z)*(r-x)/(t-z)
          if(k>=0&&k<=L)return true
        }
        for(const k of [0,L])if((x>k)!==(r>k)){
          const d=z+(k-x)*(t-z)/(r-x)
          if(d>=0&&d<=D)return true
        }
      }
      return odd
    }
    if(houses.some(h=>Math.hypot(h.x-X,h.z-Z)<L+D+(h.radius||65)&&overlaps(h)))return
    const [x,z]=world(L/2,D/2),k=key(x,z)
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
    const art=arcade({id,n,L,D,types,world,local,inside,yaw,rim})
    data.cells.get(k).houses.push({...handmade,name:art.name,x,z,rim:[rim],size:L*D,height:5.1,
      lift:0,levels:1,shape:'flat',pitched:false,unknown:false,colour:stone,tile:chalk,anchor:art.door,campusArt:art})
    patches.push(hit)
    const xs=rim.map(p=>p[0]),zs=rim.map(p=>p[1])
    const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
    const plaza={paths:[rim],surface:'paved',finish(ctx){
      ctx.save();ctx.beginPath();ctx.moveTo(...rim[0]);for(const q of rim.slice(1))ctx.lineTo(...q)
      ctx.closePath();ctx.clip();ctx.fillStyle='#cbbca3';ctx.fill()
      ctx.strokeStyle='#998b74';ctx.lineWidth=.049
      for(let h=0;h<L;h+=.73)for(let t=0;t<D;t+=.56){
        ctx.beginPath();ctx.moveTo(...world(h,t));ctx.lineTo(...world(h+.73,t));ctx.lineTo(...world(h+.73,t+.56));ctx.stroke()
      }
      ctx.restore()
    }}
    for(let p=Math.floor(x0/128)*128;p<x1;p+=128)for(let q=Math.floor(z0/128)*128;q<z1;q+=128){
      const index=key(p,q)
      if(!data.cells.has(index))data.cells.set(index,{houses:[],roads:[],rails:[],trees:[],sites:[]})
      data.cells.get(index).sites.push({kind:'plaza',siteId:id,plaza,x0:Math.max(p,x0),z0:Math.max(q,z0),x1:Math.min(p+128,x1),z1:Math.min(q+128,z1)})
    }
  })
  const paved=(x,z)=>patches.some(f=>f(x,z))
  if(data.mask){const old=data.mask.paving;data.mask.paving=(x,z)=>paved(x,z)||!!old?.(x,z)}
  const fits=data.treeFits
  if(fits)data.treeFits=(x,z,r)=>!paved(x,z)&&fits(x,z,r)
}

function arcade({id,n,L,D,types,world,local,inside,yaw,rim}){
  const name=['Textile arcade','David Street shops','Market workshops'][n]
  const W=L/types.length,opening=2.48,run=D-2.18,H=5.1
  const pieces=[],doors=[],obstacles=[],walls=[],seats=[],features=[]
  function put(x,y,z,w,h,d,color,contact=false,relative=false){
    const p={x,y,z,w,h,d,color,contact,relative}
    pieces.push(p)
    if(contact&&y-h/2<1.9){
      if(relative)obstacles.push([x,0,z,w,h,d])
      else walls.push(p)
    }
  }
  function wall(x,z,w,d){
    put(x,(H-2)/2,z,w,H+2,d,stone,true)
  }
  wall(.09,D/2,.18,D);wall(L-.09,D/2,.18,D);wall(L/2,D-.09,L,.18)
  put(L/2,4.93,D/2,L,.34,D,chalk,true)
  const entries=[]
  for(let j=0;j<types.length;j++){
    const x=(j+.5)*W,[u,v]=world(x,0),code=id+'-'+j
    const seed=j+4*n,accent=['#5c8078','#6d847e','#427575','#86a199'][seed%4]
    doors.push({id:code,x:u,z:v,length:opening,normal:yaw+Math.PI,primary:j===0})
    entries.push([x,0,opening,0])
    features.push({id:code,x,z:0,name:'David Street',kind:'exit',publicEntry:true,outdoors:true,to:[]})
    if(j)wall(j*W,run/2,.17,run)
    for(const sign of [-1,1]){
      const width=(W-opening)/2,k=x+sign*(W+opening)/4
      wall(k,.11,width,.22)
      // Paired mint folding leaves stowed outside the permanent opening.
      for(let m=0;m<2;m++){
        const px=k+sign*(m-.5)*width*.46
        put(px,1.12,-.035,width*.44,3.95,.065,accent)
        put(px,1.21,-.08,.026,3.73,.036,iron)
        for(const y of [.45,2.35])put(px,y,-.09,width*.42,.067,.045,iron)
      }
      put(k,1.28,-.12,.075,.24,.087,'#bea16b')
      put(x+sign*(opening/2+.035),1.12,-.088,.09,4.1,.14,chalk)
    }
    put(x,4.22,.1,opening,1.76,.21,stone,true)
    for(let row=0;row<3;row++)for(let b=0;b<5;b++)
      put(x+W*((b+.5)/5-.5),3.61+row*.46,-.067,W/5-.018,.44,.12,[stone,chalk,'#d3ba98'][(b+row+j)%3])
    put(x,3.26,-.08,opening+.27,.18,.28,chalk)
    put(x,4.89,-.12,W,.16,.31,chalk)
    // Timber racks on one side, low display tables on the other.
    const side=seed%2?1:-1,d=run-.53
    for(const sg of [side,-side]){
      const k=x+sg*(W/2-.56),t=run/2+.1,tall=sg===side
      const high=tall?2.04:.91
      put(k,high/2-.15,t,.72,high+.3,d,wood,true,true)
      for(let m=0;m<(tall?5:1);m++){
        const y=high-.36*m
        put(k-sg*.03,y,t,.81,.055,d+.04,wood,false,true)
        const count=Math.max(3,Math.round(d/.47))
        for(let r=0;r<count;r++){
          const z=t+d*((r+.5)/count-.5)
          put(k-sg*.092,y+.12,z,.64,.16,d/count-.045,yarn[(r+m+seed)%7],false,true)
          put(k-sg*.095,y+.203,z,.61,.032,d/count-.066,ivory,false,true)
        }
      }
    }
    if(j===0||j===types.length-1){
      const t=D-.69
      seats.push([x,t])
      put(x,.25,t,.78,.5,.61,wood,true,true)
      put(x,.49,t,.77,.065,.62,accent,false,true)
    }
    put(x,4.64,run/2,1.04,.17,.26,iron)
    put(x,4.54,run/2,.95,.055,.2,'#ffe6ac')
  }
  const plan={building:id,id:'G',floorLabel:'G',revision:2,estimated:true,partial:true,y:0,
    rooms:types.map((name,j)=>({id:'bay'+j,name,kind:'shop',x:j*W,z:0,w:W,d:run,visitRings:[[[j*W,0],[(j+1)*W,0],[(j+1)*W,run],[j*W,run]]]})).concat(
      [{id:'stock',name:'Stock aisle',kind:'hall',x:0,z:run,w:L,d:D-run,visitRings:[[[0,run],[L,run],[L,D],[0,D]]]}]),
    doors:entries,doorIds:doors.map(d=>d.id),features,windows:[],footprints:walls.map(({x,z,w,d})=>({
      kind:'partition',points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
    })),
    furniture:obstacles.map(([x,,z,w,,d])=>[x,z,w,d])}
  let terrain
  return {name,id,entryId:doors[0].id,door:doors[0],approach:1.96,pitch:-.12,path:rim,site:{},
    streetEdges:new Set([0]),wall(){},splitContact:()=>true,
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      return inside(x,z)&&(walls.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)||
        obstacles.some(([u,,v,w,,d])=>Math.abs(x-u)<w/2&&Math.abs(z-v)<d/2))
    },
    mapAt(px,pz,y){
      const [x,z]=local(px,pz)
      if(!inside(x,z)||y< -2.8||y>4.7)return
      return {id:'G',name,plans:[plan],room:z>=run?'Stock aisle':types[Math.min(types.length-1,Math.floor(x/W))],x,z,planAngle:-yaw,obstacles,outline:true}
    },
    interior(b,{T,parent,store,solid,offset,ground}){
      terrain=ground
      if(!store)return
      for(const p of pieces)if(p.contact){
        const [x,z]=world(p.x,p.z),y=(p.relative?ground(x,z):b.base)+offset.y+p.y
        store.add(solid(x+offset.x,z+offset.z,p.w/2,p.d/2,yaw,y-p.h/2,y+p.h/2,'wall',{noGrip:true}))
      }
      for(let j=0;j<types.length;j++){
        const reach=1.28+(j%2)*.16
        const [x,z]=world((j+.5)*W,-reach/2),base=b.base+offset.y
        store.add(solid(x+offset.x,z+offset.z,(W-.1)/2,reach/2,yaw,base+3.39,base+3.89,'roof',
          {noGrip:true,sampleTop:(u,v)=>base+3.89+.36*local(u-offset.x,v-offset.z)[1]/reach}))
      }
      for(const [x,z] of seats){
        const [u,v]=world(x,z)
        const m=new T.Matrix4().makeRotationY(yaw+Math.PI).scale(new T.Vector3(.78/2.78,.53/.52,1)).setPosition(u,ground(u,v),v)
        addBench(parent,m,offset,{get inside(){
          const p=G.player?.pos
          if(!p)return false
          const [a,b]=local(p.x-offset.x,p.z-offset.z)
          return inside(a,b)&&Math.abs(a-x)<1&&Math.abs(b-z)<1.15
        }})
      }
    },
    drawElevation(b,{i,box,quad}){
      if(i)return true
      const ground=terrain||(()=>b.base)
      for(const d of doors)b.doors.push({...d,y:ground(d.x,d.z)})
      for(const p of pieces){
        const [x,z]=world(p.x,p.z)
        box(x,(p.relative?ground(x,z):b.base)+p.y,z,p.w,p.h,p.d,yaw,p.color)
      }
      for(let j=0;j<types.length;j++){
        const sx=j*W+.05,end=sx+W-.1,reach=1.28+(j%2)*.16
        const pt=(x,z,y)=>{const [u,v]=world(x,z);return [u,b.base+y,v]}
        const face=[pt(sx,0,3.89),pt(end,0,3.89),pt(end,-reach,3.53),pt(sx,-reach,3.53)]
        const tone=['#748781','#988c78','#627c78'][(j+n)%3]
        quad(...face,tone);quad(...face.reverse(),tone)
        box(...pt((sx+end)/2,-reach,3.48),end-sx,.14,.09,yaw,iron)
        for(const x of [sx+.14,end-.14])box(...pt(x,-reach/2,3.43),.065,.086,reach,yaw,iron)
      }
      return true
    }}
}
