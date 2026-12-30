import {handmade,preserved} from '../handmade.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'

// Southern market return, © OpenStreetMap contributors.
// https://www.openstreetmap.org/way/290692952 and David Street 279685572.
// Luigi Puglielli, David Street panorama Apr 2018, 31.7767357 35.2293828.
// https://commons.wikimedia.org/wiki/File:In_Jerusalem_9.jpg
// https://commons.wikimedia.org/wiki/File:Jerusalem_-_Suq_001.jpg
// The tile preserves the roof edges but only leaves a metre below. Keep
// the roof and cut back the counter line to make the covered lane continuous.
// Recess, opening widths, stock room arrangement and wares are estimates.
const id='jerusalem-david-market-bend',name='David Street Market'
const lime='#e2cfac',stone='#c8af89',shade='#a78e70',iron='#403c36'
const oak='#845539',teal='#537873',paper='#fff0d3'
const cloth=['#a63e36','#c57e3c','#325273','#668683','#7a333f','#dec699']
const height=5
export function apply(data,frame,key,i,j){
  if(i!==9795||j!==6665)return
  const a=frame.position(31.7767348,35.2294253),b=frame.position(31.7767372,35.2295655)
  const back=frame.position(31.7766265,35.2294278)
  const near=([x,z],[p,q])=>Math.hypot(x-p,z-q)<.96
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(preserved(h)||h.campusArt||h.model||h.profile||h.part||h.lift||h.tiered||h.rim?.length!==1)continue
    const rim=h.rim[0]
    if(!rim.some(p=>near(p,back)))continue
    const edge=rim.findIndex((p,k)=>{
      const q=rim[(k+1)%rim.length]
      return near(p,a)&&near(q,b)||near(p,b)&&near(q,a)
    })
    if(edge<0)continue
    const art=market(rim,edge)
    if(!art)return
    Object.assign(h,handmade,{name,height,levels:1,shape:'flat',pitched:false,unknown:false,
      colour:stone,tile:shade,campusArt:art,anchor:art.door})
    const path=art.path
    const xs=path.map(p=>p[0]),zs=path.map(p=>p[1])
    const west=Math.min(...xs),east=Math.max(...xs),north=Math.min(...zs),south=Math.max(...zs)
    const plaza={paths:[path],surface:'paved',finish(ctx){
      ctx.save();ctx.beginPath();ctx.moveTo(...path[0])
      for(const p of path.slice(1))ctx.lineTo(...p)
      ctx.closePath();ctx.clip()
      ctx.fillStyle='#c2af99';ctx.fill()
      ctx.strokeStyle='#998775';ctx.lineWidth=.065
      for(let x=west;x<east;x+=.91)for(let z=north;z<south;z+=.63)
        ctx.strokeRect(x,z,.91,.63)
      ctx.restore()
    }}
    for(let x=Math.floor(west/128)*128;x<east;x+=128)for(let z=Math.floor(north/128)*128;z<south;z+=128){
      const k=key(x,z)
      if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
      data.cells.get(k).sites.push({kind:'plaza',siteId:id,plaza,
        x0:Math.max(x,west),x1:Math.min(x+128,east),z0:Math.max(z,north),z1:Math.min(z+128,south)})
    }
    if(data.mask){
      const old=data.mask.paving
      data.mask.paving=(x,z)=>art.paved(x,z)||!!old?.(x,z)
    }
    return
  }
}
function market(rim,edge){
  let [X,Z]=rim[edge],[U,V]=rim[(edge+1)%rim.length]
  if(X>U){[X,U]=[U,X];[Z,V]=[V,Z]}
  const yaw=Math.atan2(Z-V,U-X),c=Math.cos(yaw),s=Math.sin(yaw)
  const L=Math.hypot(U-X,V-Z)
  if(L<12.6||L>13.9)return
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const ring=rim.map(p=>local(...p))
  const line=2.24,head=3.02
  const entries=[{id:id+'-west',x:2.65,z:line,w:2.52},{id:id+'-east',x:10.16,z:line,w:2.6}]
  const doors=entries.map((e,i)=>{
    const [x,z]=world(e.x,e.z)
    return {id:e.id,x,z,length:e.w,normal:yaw+Math.PI,primary:i===0}
  })
  const inside=(x,z)=>{
    let hit=false
    for(let i=0,k=ring.length-1;i<ring.length;k=i++){
      const [a,b]=ring[i],[u,v]=ring[k]
      if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))hit=!hit
    }
    return hit
  }
  // Retain the actual two side returns starting at the shop line.
  const sides=[],front=[]
  for(let k=0;k<ring.length;k++){
    if(k===edge)continue
    let [a,b]=ring[k],[u,v]=ring[(k+1)%ring.length]
    if(b>v){[a,u]=[u,a];[b,v]=[v,b]}
    if(b<line){
      const t=a+(line-b)*(u-a)/(v-b)
      front.push(t)
      sides.push([a,b,t,line,head+.68])
      a=t;b=line
    }
    sides.push([a,b,u,v,-2])
  }
  if(front.length!==2)return
  const left=Math.min(...front),right=Math.max(...front)
  const boundary=ring.map(([x,z])=>z<line?[x<L/2?left:right,line]:[x,z])
  const main={id:'market',name:'Market stalls',kind:'hall',x:-.55,z:line,w:L+.7,d:10.3,visitRings:[boundary]}
  const obstacles=[],stock=[],seats=[]
  function fixture(x,z,w,d,h,style,n=0){
    stock.push({x,z,w,d,h,style,n})
    obstacles.push([x,0,z,w,h,d])
  }
  fixture(.43,4.33,.66,3.54,1.97,'shelf')
  fixture(.51,8.86,.72,2.96,1.06,'bin')
  fixture(4.39,3.22,.67,1.14,1.16,'bin',3)
  fixture(4.58,8.1,.71,2.37,2.04,'shelf',2)
  fixture(6.48,2.83,3.24,.72,1.08,'roll',2)
  fixture(8.47,6.99,.71,2.04,1.92,'shelf',1)
  fixture(12.28,4.1,.78,2.89,1.05,'bin',1)
  fixture(11.09,7.78,2.76,.67,1.12,'roll',1)
  for(const [x,z] of [[1.73,10.97],[10.39,6.09]]){
    fixture(x,z,.72,.63,.49,'seat');seats.push([x,z])
  }
  const plan={building:id,id:'G',floorLabel:'G',revision:1,estimated:true,partial:true,y:0,
    rooms:[main],features:entries.map(e=>({id:e.id,x:e.x,z:e.z,name:'David Street',kind:'exit',publicEntry:true,outdoors:true,to:[]})),
    doors:entries.map(e=>[e.x,e.z,e.w,0]),doorIds:entries.map(e=>e.id),
    footprints:[],windows:[],furniture:stock.map(({x,z,w,d})=>[x,z,w,d])}
  let prev=left
  for(const e of entries){
    sides.push([prev,line,e.x-e.w/2,line,-2],[e.x-e.w/2,line,e.x+e.w/2,line,head])
    prev=e.x+e.w/2
  }
  sides.push([prev,line,right,line,-2],[0,0,L,0,head+.68])
  let sample
  return {id,door:doors[0],entryId:doors[0].id,approach:3.06,pitch:-.14,
    path:rim,site:{},streetEdges:new Set([edge]),wall(){},splitContact:()=>true,
    paved(px,pz){return inside(...local(px,pz))},
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(z<line-.1||!inside(x,z))return false
      if(z<line+.1&&!entries.some(e=>Math.abs(x-e.x)<e.w/2))return true
      return stock.some(f=>Math.abs(x-f.x)<f.w/2&&Math.abs(z-f.z)<f.d/2)
    },
    mapAt(px,pz,y){
      const [x,z]=local(px,pz)
      if(z<line||y< -2||y>height-.25||!inside(x,z))return
      return {name,id:'G',room:main.name,plans:[plan],x,z,planAngle:-yaw,obstacles,outline:true}
    },
    interior(h,{T,parent,ground,solid,offset,store}){
      sample=ground
      if(!store)return
      for(const [a,b,u,v,lo] of sides){
        const [x,z]=world((a+u)/2,(b+v)/2),y=h.base+offset.y
        store.add(solid(x+offset.x,z+offset.z,Math.hypot(a-u,b-v)/2,.083,yaw+Math.atan2(b-v,u-a),
          y+lo,y+height,'wall',{noGrip:true}))
      }
      for(const {x,z,w,d,h:H} of stock){
        const [u,v]=world(x,z),y=ground(u,v)+offset.y
        store.add(solid(u+offset.x,v+offset.z,w/2,d/2,yaw,y-.43,y+H,'wall',{noGrip:true}))
      }
      for(const [x,z] of seats){
        const [u,v]=world(x,z)
        const m=new T.Matrix4().makeRotationY(yaw+Math.PI).scale(new T.Vector3(.72/2.78,.49/.52,1))
          .setPosition(u,ground(u,v),v)
        addBench(parent,m,offset,{get inside(){
          const p=G.player?.pos
          if(!p)return false
          const [a,b]=local(p.x-offset.x,p.z-offset.z)
          return inside(a,b)&&b>line&&Math.abs(a-x)<1&&Math.abs(b-z)<1.12
        }})
      }
    },
    drawElevation(h,{i,box,quad}){
      if(i!==edge)return true
      const ground=sample||(()=>h.base)
      for(const d of doors)h.doors.push({...d,y:ground(d.x,d.z)})
      function put(x,y,z,w,H,d,color,turn=0){
        const [u,v]=world(x,z)
        box(u,h.base+y,v,w,H,d,yaw+turn,color)
      }
      for(const [a,b,u,v,lo] of sides){
        put((a+u)/2,(lo+height)/2,(b+v)/2,Math.hypot(u-a,v-b)+.015,height-lo,.16,stone,Math.atan2(b-v,u-a))
      }
      put(L/2,4.97,0,L+.1,.16,.42,lime)
      put(L/2,4.83,-.07,L,.09,.32,shade)
      for(let row=0;row<3;row++)for(let k=0;k<13;k++)
        put(L*(k+.5)/13,3.89+row*.355,-.092,L/13-.023,.335,.068,[stone,lime,'#d8c39f',stone][(k+row*3)%4])
      // Barrel soffit runs along the lane, over the two permanently open stalls.
      const arc=(x,t,dy)=>{
        const [u,v]=world(x,.89-1.37*Math.cos(t))
        return [u,h.base+3.05+.8*Math.sin(t)+dy,v]
      }
      for(let k=0;k<18;k++){
        const a=k*Math.PI/18,b=(k+1)*Math.PI/18
        const face=[arc(0,a,0),arc(L,a,0),arc(L,b,0),arc(0,b,0)]
        quad(...face,'#d4c6ae');quad(...face.reverse(),'#d4c6ae')
        for(const x of [0,L*.33,L*.67,L]){
          const strip=[arc(x-.09,a,-.055),arc(x+.09,a,-.055),arc(x+.09,b,-.055),arc(x-.09,b,-.055)]
          quad(...strip,lime);quad(...strip.reverse(),lime)
        }
      }
      for(const x of [1.42,5.72,9.94]){
        put(x,3.6,.89,1.34,.085,.25,iron)
        put(x,3.54,.89,1.19,.057,.149,'#fff2be')
      }
      for(const e of entries){
        for(const side of [-1,1]){
          const x=e.x+side*(e.w/2+.16)
          put(x,1.34,line-.117,.31,3.39,.17,lime)
          for(let k=0;k<4;k++)put(x+side*(.18+.063*k),1.32,line-.18,.053,3.2,.18,teal)
        }
        put(e.x,3.02,line-.13,e.w+.59,.14,.21,oak)
        put(e.x,3.21,line-.12,e.w+.68,.17,.3,lime)
      }
      for(let k=0;k<7;k++){
        const x=4.71+k*.48,H=1.45+.18*(k%3)
        put(x,2.8-H/2,line-.11,.46,H,.09,cloth[k%6])
        for(let n=0;n<5;n++)put(x,2.68-H+.062*n,line-.163,.447,.032,.019,n%2?brassTone:paper)
        for(const sign of [-1,1])put(x+.17*sign,2.81-H/2,line-.166,.021,H-.1,.019,paper)
        for(let n=0;n<6;n++)put(x-.18+.073*n,2.77-H,line-.12,.021,.105,.028,paper)
      }
      for(const f of stock){
        const {x,z,w,d,h:H,style,n}=f
        const y=ground(...world(x,z))-h.base
        const tall=d>w
        function part(t,v,u,a,b,c,tone){
          if(tall)put(x+u,y+v,z+t,c,b,a,tone)
          else put(x+t,y+v,z+u,a,b,c,tone)
        }
        const length=Math.max(w,d),depth=Math.min(w,d)
        if(style==='seat'){
          put(x,y+.446,z,w,.088,d,teal)
          for(const k of [-1,1])for(const j of [-1,1])put(x+.265*k,y+.13,z+.22*j,.062,.57,.062,oak)
        }else if(style==='shelf'){
          const sign=x<2?1:-1
          part(0,H/2,-sign*.22,length,H,.15,oak)
          for(let k=0;k<5;k++){
            part(0,.18+k*.39,0,length,.061,depth,oak)
            for(let j=0;j<6;j++)part((j-2.5)*length/6,.31+k*.39,sign*.069,length/6-.042,.18+(j%3)*.037,.39,cloth[(k+j+n)%6])
          }
        }else{
          part(0,H/2-.18,0,length,H+.21,depth,oak)
          for(let k=0;k<6;k++){
            const t=(k-2.5)*length/6
            part(t,H-.063,0,length/6-.024,.11,depth-.07,cloth[(k+n)%6])
            part(t,H+.012,0,length/6-.096,.069,depth-.17,style==='bin'?cloth[(k+n)%6]:paper)
          }
        }
      }
      return true
    }}
}
const brassTone='#dca14f'
