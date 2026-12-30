// map-ref: Q6908241 | Moore Building OSM 189283346 | 1932 Second Avenue
// Seattle designation sheet p4 and NPS 27964110-eb45-4aa0-afeb-f164c515271c p2.
// Only the continuous public foyer, inclined passage and marble lobby.
import {G} from '../../../../core.js'
import {handmade} from '../handmade.js'
const id='Q6908241',name='Moore Theatre',sides=[-1,1]
function within(r,x,z){
  let hit=false
  for(let j=r.length-1,i=0;i<r.length;j=i++){
    const [a,b]=r[i],[u,v]=r[j]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
  }
  return hit
}
export function apply(data,frame,key,i,j){
  if(i!==2624||j!==5721)return
  const nw=frame.position(47.6117649,-122.3415311),se=frame.position(47.6113776,-122.340876)
  const rear=frame.position(47.6119867,-122.341243)
  const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.86
  const found=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(!r||!r.some(v=>near(v,rear)))continue
    const edge=r.findIndex((v,n)=>near(v,se)&&near(r[(n+1)%r.length],nw))
    if(edge>=0)found.push([h,edge])
  }
  if(found.length!==1)return
  const [b,edge]=found[0],ring=b.rim[0]
  if(b.protected||b.authored||b.campusArt||b.model||b.part||b.lift||b.tiered||b.profile||b.inferred||
    b.entryId||b.detailTier===1||b.rim.length!==1||b.size<1840||b.size>2170)return
  const side=(edge+1)%ring.length,[a,d]=ring[side],[u,v]=ring[edge]
  const yaw=Math.atan2(d-v,u-a),c=Math.cos(yaw),s=Math.sin(yaw)
  const axis=8.65,recess=2.35,L=Math.hypot(u-a,v-d)
  const ox=a+c*axis-s*recess,oz=d-s*axis-c*recess
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(X,Z)=>[c*(X-ox)-s*(Z-oz),s*(X-ox)+c*(Z-oz)]
  const left=local(...ring[(side+1)%ring.length])
  if(Math.abs(left[0]+axis)>.65||L<64||L>67||left[1]>-29||left[1]<-32)return
  const clear=.90,porch=3.16,end=5.5,drop=.28
  const hall=[[-2.26,0],[2.26,0],[3.16,-.9],[3.16,-4],[2.16,-5],[2.16,-9],
    [5.25,-9],[5.25,-21],[-5.25,-21],[-5.25,-9],[-2.16,-9],[-2.16,-5],[-3.16,-4],[-3.16,-.9]]
  const inside=(x,z)=>z<0&&within(hall,x,z)
  const apron=(x,z)=>z>=0&&z<=end&&Math.abs(x)<=porch
  const slope=z=>Math.max(-drop,Math.min(0,(z+5)*drop/4))
  const doors=[-1,1].map((x,n)=>{
    const [X,Z]=world(x,0)
    return {id:id+'-second-'+n,x:X,z:Z,normal:yaw,length:2*clear,width:2*clear,primary:n===0,glazedEntry:true,x0:x}
  })
  const door=doors[0],obstacles=[],blocks=[],parts=[]
  const room=(id,name,r)=>({id,name,kind:'hall',x:Math.min(...r.map(p=>p[0])),z:Math.min(...r.map(p=>p[1])),
    w:Math.max(...r.map(p=>p[0]))-Math.min(...r.map(p=>p[0])),d:Math.max(...r.map(p=>p[1]))-Math.min(...r.map(p=>p[1])),visitRings:[r]})
  const plan={building:id,id:'G',floorLabel:'Main floor',revision:1,estimated:true,partial:true,y:0,
    source:'https://npgallery.nps.gov/GetAsset/27964110-eb45-4aa0-afeb-f164c515271c#page=2',
    rooms:[room('foyer','Foyer',[...hall.slice(0,5),...hall.slice(11)]),
      room('ramp','Ramp',[hall[4],hall[5],hall[10],hall[11]]),room('lobby','Lobby',hall.slice(5,11))],
    features:doors.map((q,i)=>({id:q.id,name:i?'Second Avenue · south':'Second Avenue · north',kind:'exit',x:q.x0,z:0,publicEntry:true,outdoors:true,to:[]})),
    doors:doors.map(q=>[q.x0,0,q.width,0]),doorIds:doors.map(q=>q.id),furniture:[],footprints:[],windows:[],glazingLines:[]}
  const plans=[plan],wine='#732f28',ivory='#e8d9bd',gold='#bf9250',wood='#513029',black='#262128',brick='#e0ded5'
  function box(x,z,h,w,r,t,color,solid=false,turn=0){
    const item={x,z,h,w,r,t,color,turn,solid}
    if(color)parts.push(item)
    if(!solid)return
    blocks.push(item)
    if(h-r/2>2||h+r/2<-.26)return
    const C=Math.cos(turn),S=Math.sin(turn),W=Math.abs(w*C)+Math.abs(t*S),D=Math.abs(t*C)+Math.abs(w*S)
    obstacles.push([x,h-r/2,z,W,r,D])
    if(z<=0)plan.footprints.push({kind:r>2?'partition':'furniture',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
      [x+(i*w*C+j*t*S)/2,z+(j*t*C-i*w*S)/2])})
  }
  // Finish each return, with the two real openings left free.
  for(let n=1;n<hall.length;n++){
    const [x,z]=hall[n],[X,Z]=hall[(n+1)%hall.length],angle=Math.atan2(z-Z,X-x)
    const w=Math.hypot(X-x,Z-z),height=n>=5&&n<=9?8.15:4.14
    box((x+X)/2,(z+Z)/2,(height-.6)/2,w,height+.6,.16,ivory,true,angle)
    box((x+X)/2,(z+Z)/2,.11,w,.91,.19,wine,false,angle)
    box((x+X)/2,(z+Z)/2,.59,w,.065,.21,gold,false,angle)
  }
  for(const k of sides){
    box(k*2.08,0,1.99,.36,4.18,.19,wood,true)
    box(k*2.71,0,2,.90,4.16,.18,wood,true)
    box(k*porch,recess/2,1.97,.16,4.22,recess,wood,true)
    box(k*2,-7,.83,.06,.065,4.01,gold)
    for(const z of [-5.2,-7,-8.8])box(k*2,z,.39+slope(z)/2,.06,.88-slope(z),.06,gold,true)
    for(const z of [-10.4,-13.4,-16.6,-19.6]){
      box(k*4.96,z,3.01,.48,6.6,.48,wine,true)
      for(const h of [.05,.49,5.83,6.28])box(k*4.96,z,h,.61,.13,.61,h===.49?gold:ivory)
    }
    for(const x of [1.99,3.96]){
      box(k*x,-20.67,3,.44,6.56,.46,wine,true)
      box(k*x,-20.67,6.25,.63,.2,.6,ivory)
    }
    box(k*4.89,-15,4.71,.66,.15,11.75,wood)
    box(k*4.93,-15,5.13,.59,.77,11.75,ivory)
    box(k*4.93,-15,5.55,.65,.07,11.75,gold)
    for(const z of [-11.92,-15,-18.09]){
      box(k*5.135,z,1.37,.14,3.28,2.38,wood)
      box(k*5.02,z,3.07,.23,.12,2.56,gold)
    }
  }
  box(0,0,2,.2,4.16,.22,wood,true)
  box(0,0,3.26,3.8,1.74,.19,wood,true)
  // Concession return opposite the curtained approach.
  box(0,-20.82,1.43,3.49,3.28,.13,wood)
  for(let j=0;j<3;j++)box(0,-20.65,1.13+j*.48,3.47,.075,.38,gold)
  for(let j=-7;j<=7;j++)box(j*.2,-20.58,1.34,.085,.35,.09,[wine,'#475343',gold][(j+9)%3])
  box(0,-19.33,.23,3.63,1.02,.81,wood,true)
  box(0,-19.33,.74,3.63,.086,.81,black)
  for(let n=-11;n<=11;n++)box(n*.15,-18.92,.25,.035,.7,.046,gold)
  plan.features.push({id:id+'-bar',kind:'service',name:'Concessions',x:0,z:-18.1,to:[]})
  const leaves=doors.flatMap(q=>sides.map(k=>({k,axis:q.x0,rows:[],hits:[],group:null})))
  const opened=obstacles.slice()
  for(const leaf of leaves)for(let n=0;n<10;n++){
    // The pair of pulls projects beyond the stile at the ninth sample.
    const size=n===8?.216:.108
    const row=[0,0,0,size,2.39,size]
    obstacles.push(row);leaf.rows.push(row)
    opened.push([leaf.axis+leaf.k*clear,0,(n+.5)*clear/10,size,2.39,size])
  }
  const reviewObstacles=()=>leaves.every(p=>p.hits.length===10&&p.hits.every(Boolean)&&p.group?.parent)?opened:obstacles
  const solid=blocks.filter(p=>p.h+p.r/2>0&&p.h-p.r/2<2)
  let floor,ground,angle=0,origin
  function tickEntry(px,pz){
    // Ignore pedestrians passing behind the solid side returns. The
    // entire swing plus a standing visitor lies in the full-open zone.
    const [u,v]=local(px,pz)
    const across=Math.max(0,Math.min(1,(3.14-Math.abs(u))/.58))
    const t=Number.isFinite(v)?across*Math.max(0,Math.min(1,(3.8-Math.abs(v))/1.9)):0
    const a=t*t*(3-2*t)*Math.PI/2
    if(a===angle&&leaves[0].rows[0][0])return
    angle=a
    for(const leaf of leaves){
      if(leaf.group)leaf.group.rotation.y=leaf.k*a
      leaf.rows.forEach((r,n)=>{
        const d=(n+.5)*clear/10
        r[0]=leaf.axis+leaf.k*(clear-d*Math.cos(a));r[2]=d*Math.sin(a)
        const hit=leaf.hits[n]
        if(hit){
          const [x,z]=world(r[0],r[2])
          hit.x=origin.x+x;hit.z=origin.z+z
        }
      })
    }
  }
  tickEntry(...world(0,10))
  const grid=[],xs=[-porch,-1.9,-.6,.6,1.9,porch]
  function outY(x,z){
    const i=Math.max(0,Math.min(4,xs.findLastIndex(v=>v<=x)))
    const v=Math.max(0,Math.min(16,16*z/end)),j=Math.min(15,Math.floor(v))
    const u=Math.max(0,Math.min(1,(x-xs[i])/(xs[i+1]-xs[i]))),t=v-j,p=grid[j],q=grid[j+1]
    return p[i]*(1-Math.max(u,t))+q[i+1]*Math.min(u,t)+(u>t?p[i+1]*(u-t):q[i]*(t-u))
  }
  const lights=[[0,3.14,-2.3],[0,4.25,-15]]
  const covers=(x,z)=>within(ring,x,z)
  const art={id,door,entryId:door.id,approach:5.25,pitch:-.1,tickEntry,fixtures:true,
    streetEdges:new Set([edge,side]),splitContact:n=>n===edge,roof:()=>false,
    wall(){},drawElevation:(b,{i})=>i===edge||i===side,
    components:[{id:id+'-panes',glass:true,lightSource:false},...lights.map((position,n)=>({
      id:id+'-light-'+n,glass:false,lightSource:true,light:{kind:'lamp',position,floorId:'G',color:'#ffe3ad',control:'always',groupId:id}}))],
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(x< -axis-.4||x>L-axis+.4||z>recess+.4||z< -32)return false
      if(solid.some(p=>{
        const X=x-p.x,Z=z-p.z,C=Math.cos(p.turn),S=Math.sin(p.turn)
        return Math.abs(C*X-S*Z)<p.w/2&&Math.abs(S*X+C*Z)<p.t/2
      })||leaves.some(p=>p.rows.some(r=>Math.abs(x-r[0])<r[3]/2&&Math.abs(z-r[2])<r[5]/2)))return true
      return !inside(x,z)&&!apron(x,z)&&covers(px,pz)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(inside(x,z))return floor+slope(z)
      if(apron(x,z))return outY(x,z)
    },
    mapAt(px,pz,h){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(!inside(x,z))return
      const dy=h+ground(door.x,door.z)-floor-slope(z)
      if(dy>=-.45&&dy<(z<=-9?7.8:4))return {name,plans,id:'G',room:z<=-9?'Lobby':z<=-5?'Ramp':'Foyer',
        x,z,planAngle:-yaw,obstacles,reviewObstacles,outline:true}
    },
    interior(host,k){
      const {parent,T,offset,store,box:put,tri}=k
      origin=offset;ground=k.ground
      let high=ground(ox,oz)
      for(let z=-21;z<=0;z+=.5)for(let x=-5.25;x<=5.25;x+=.5)
        if(inside(x,z))high=Math.max(high,ground(...world(x,z))-slope(z))
      const y=floor=high+.07,cap=host.eave-y
      for(let j=0;j<=16;j++){
        const z=end*j/16,t=Math.max(0,(z-1.1)/(end-1.1))
        grid[j]=xs.map(x=>!j?y:Math.max(ground(...world(x,z))+.035,
          y*(1-t)+(ground(...world(x,end))+.035)*t))
      }
      function contact(a,c,w,d,turn,lo,hi,kind='smooth',opts={}){
        if(!store||!offset)return
        return store.add(k.solid(offset.x+a,offset.z+c,w/2,d/2,turn,
          offset.y+y+lo,offset.y+y+hi,kind,opts))
      }
      const root=new T.Group()
      root.position.set(ox,y,oz);root.rotation.y=yaw;parent.add(root)
      const weather=G.sys.rainCovers??=new Map()
      const pane=new T.PlaneGeometry(),bar=new T.BoxGeometry()
      const glass=new T.MeshStandardMaterial({color:0x789695,transparent:true,opacity:.34,roughness:.14,depthWrite:false,side:T.DoubleSide})
      glass.forceSinglePass=true
      const trim=new T.MeshStandardMaterial({color:0x333838})
      const glow=new T.MeshStandardMaterial({color:0xffedd3,emissive:0xffe0a5,emissiveIntensity:1.25})
      function mesh(host,geo,mat,x,h,z,w,r,d=1){
        const m=new T.Mesh(geo,mat)
        m.position.set(x,h,z);m.scale.set(w,r,d);host.add(m)
        return m
      }
      function slab(x,z,h,w,r,d,color){
        const [a,c]=world(x,z)
        put(a,y+h,c,w,r,d,yaw,color)
      }
      const pos=G.player?.pos
      if(pos&&offset)tickEntry(pos.x-offset.x,pos.z-offset.z)
      for(const leaf of leaves){
        const g=leaf.group=new T.Group(),x=-leaf.k*clear/2
        g.position.set(leaf.axis+leaf.k*clear,0,0);g.rotation.y=leaf.k*angle;root.add(g)
        mesh(g,pane,glass,x,1.2,0,clear-.1,2.26)
        for(const k of sides){
          mesh(g,bar,trim,x+k*(clear/2-.025),1.2,0,.05,2.26,.052)
          mesh(g,bar,trim,x,1.2+k*1.16,0,clear,.06,.052)
        }
        for(const side of sides){
          const pull=-leaf.k*(clear-.13)
          mesh(g,bar,trim,pull,1.08,side*.089,.035,.34,.034)
          for(const h of [.925,1.235])mesh(g,bar,trim,pull,h,side*.06,.035,.035,.062)
        }
        leaf.hits=leaf.rows.map(r=>contact(...world(r[0],r[2]),r[3],r[5],yaw,0,r[4],'smooth',{noGrip:true,sweepRadius:2.4}))
      }
      const vertex=(i,j)=>{
        const [a,c]=world(xs[i],end*j/16)
        return [a,grid[j][i],c]
      }
      for(let n=0;n<5;n++)for(let j=0;j<16;j++){
        const a=vertex(n,j),b=vertex(n,j+1),c=vertex(n+1,j+1),d=vertex(n+1,j)
        const tile=(n+j)%2?"#aaa399":"#b3aea5"
        tri(a,b,c,tile);tri(a,c,d,tile)
      }
      contact(...world(0,end/2),2*porch,end,yaw,Math.min(...grid.flat())-y-.2,
        Math.max(...grid.flat())-y,'roof',{sampleTop:(a,c)=>offset.y+outY(...local(a-offset.x,c-offset.z))})
      const signage=[]
      function lettering(label,z,h,w,r,color,x=0){
        const canvas=document.createElement('canvas')
        canvas.width=1024;canvas.height=128
        const ctx=canvas.getContext('2d')
        ctx.fillStyle=color;ctx.font='bold 88px Georgia';ctx.textAlign='center'
        ctx.fillText(label,512,96,996)
        const map=new T.CanvasTexture(canvas)
        map.colorSpace=T.SRGBColorSpace
        const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
        mesh(root,pane,mat,x,h,z,w,r)
        signage.push(map,mat)
      }
      for(const q of doors)host.doors.push({...q,y,thresholdDepth:end})
      weather.set(root,[{x:0,z:-4.5,w:6.32,t:9,bottom:-.5,top:4.1},
        {x:0,z:-15,w:10.5,t:12,bottom:-.65,top:8.2},{x:0,z:3,w:6.32,t:6,bottom:-.2,top:3.2}])
      for(const p of parts){
        const [X,Z]=world(p.x,p.z)
        put(X,y+p.h,Z,p.w,p.r,p.t,yaw+p.turn,p.color)
        if(p.solid)contact(X,Z,p.w,p.t,yaw+p.turn,p.h-p.r/2,p.h+p.r/2,'wall')
      }
      function plate(x,z,h,w,r,t,color){
        slab(x,z,h,w,r,t,color)
        contact(...world(x,z),w,t,yaw,h-r/2,h+r/2,'roof')
      }
      plate(0,-2.5,-.105,6.32,.21,5,'#984840')
      plate(0,-15,-drop-.105,10.5,.21,12,'#793132')
      plate(0,-4.5,4.11,6.32,.23,9,ivory)
      plate(0,-15,8.15,10.5,.21,12,ivory)
      slab(0,-9,6.06,4.32,4.12,.17,ivory)
      contact(...world(0,-9),4.32,.17,yaw,4,8.12,'wall')
      for(let i=0;i<13;i++){
        const l=-2.16+4.32*i/13,r=l+4.32/13
        const point=(x,z)=>{const [X,Z]=world(x,z);return [X,y+slope(z),Z]}
        const A=point(l,-9),B=point(l,-5),C=point(r,-5),D=point(r,-9)
        const shade=i===1||i===11?'#be985e':i%2?'#7c322f':'#863534'
        tri(A,B,C,shade,true);tri(A,C,D,shade,true)
      }
      contact(...world(0,-7),4.32,4,yaw,-drop-.19,0,'roof',
        {sampleTop:(a,b)=>offset.y+y+slope(local(a-offset.x,b-offset.z)[1])})
      for(const k of sides){
        slab(k*4.19,-15,-drop+.004,.14,.008,11.9,gold)
        slab(k*1.72,-2.5,.004,.085,.008,4.96,gold)
        for(let j=0;j<16;j++)slab(k*4.19,-9.4-j*.74,-drop+.01,.24,.008,.085,ivory)
        // Gathered drapes behind the open passage, clear of the rails.
        for(let j=0;j<9;j++)slab(k*(2.32+j*.12),-9.19-j%2*.065,1.94,.137,4.32,.15,j%2?'#55242f':'#361928')
      }
      // Segmented plaster vault and curved ribs.
      const point=(x,h,z)=>{const [X,Z]=world(x,z);return [X,y+h,Z]}
      const arch=(j,z)=>point(5.24*Math.cos(j*Math.PI/24),6.24+1.81*Math.sin(j*Math.PI/24),z)
      for(let j=0;j<24;j++){
        const A=arch(j,-9),B=arch(j+1,-9),C=arch(j+1,-21),D=arch(j,-21)
        for(const [p,q,r] of [[A,B,C],[A,C,D],[A,C,B],[A,D,C]])tri(p,q,r,j%2?'#e5d6be':'#e8dbc4')
      }
      const bead=new T.SphereGeometry(1,10,7)
      for(const [i,[x,h,z]] of lights.entries()){
        const top=i?8:4
        slab(x,z,(h+top)/2,.045,top-h,.045,gold)
        const radius=i?.97:.43
        for(let n=0;n<12;n++){
          const t=n*Math.PI/6
          const [X,Z]=world(x+radius*Math.cos(t)/2,z+radius*Math.sin(t)/2)
          put(X,y+h,Z,radius,.042,.042,yaw-t,gold)
          const bulb=mesh(root,bead,glow,x+radius*Math.cos(t),h+.13,z+radius*Math.sin(t),.08,.18,.08)
          bulb.userData={componentId:id+'-light-'+i,lightSource:true}
        }
        const lamp=new T.PointLight(0xffe3ad,i?44:18,i?10:6,2)
        lamp.position.set(x,h-.21,z);root.add(lamp)
      }
      // The two public street elevations share a single layer of real
      // apertures. The hotel galleries have no invented room divisions.
      const panes=[]
      function paneAt(x,z,h,w,r,turn=0){panes.push([x,h,z,w,r,turn])}
      const datum=4.14,step=(cap-datum)/5
      function elevation(start,z0,len,turn,front){
        const C=Math.cos(turn),S=Math.sin(turn)
        const point=(x,z)=>[start+C*x+S*z,z0-S*x+C*z]
        function band(x,h,w,r,d,color,z=0){
          if(w<=.001||r<=.001)return
          const [X,Z]=world(...point(x,z))
          put(X,y+h,Z,w,r,d,yaw+turn,color)
        }
        const spans=front?[1.78,5.86,8.65,11.44,15.17,18.3,20.55,22.8,25.05,28.38,31.35,33.6,35.85,38.1,41.5,44.55,46.8,49.05,51.3,54.6,57.62,59.87,62.12,64.37]:
          [2.1,5.1,7.4,9.7,12,15.3,18.6,20.9,23.2,25.5,28.8,31.3]
        for(let j=0;j<5;j++){
          const h=datum+j*step,lo=h+step*.22,hi=h+step*.86
          band(len/2,(h+lo)/2,len,lo-h,.29,brick)
          band(len/2,(hi+h+step)/2,len,h+step-hi,.29,brick)
          let last=0
          for(const x of spans){
            const w=front&&x>5&&x<12?1.72:1.22
            if(x+w/2>len-.16)continue
            const [X,Z]=point(x,0)
            paneAt(X,Z,(hi+lo)/2,w,hi-lo,turn)
            band((last+x-w/2)/2,(hi+lo)/2,x-w/2-last,hi-lo,.29,brick)
            for(const k of sides)band(x+k*(w/2-.034),(hi+lo)/2,.074,hi-lo,.2,wood)
            band(x,lo-.024,w+.25,.11,.42,'#9f7961')
            band(x,(hi+lo)/2,w,.062,.15,wood)
            band(x,hi-.04,w,.08,.18,wood)
            last=x+w/2
          }
          band((len+last)/2,(hi+lo)/2,len-last,hi-lo,.29,brick)
          if(j===0||j===4)band(len/2,h,len,.21,.52,'#b3957b')
        }
        band(len/2,cap-.16,len,.28,.72,'#92928b')
        for(let j=.35;j<len;j+=.64)band(j,cap-.4,.16,.26,.55,'#afada1')
        if(!front)band(len/2,(datum-4)/2,len,datum+4,.24,'#a07f70')
      }
      elevation(-axis,recess,L,0,true)
      elevation(-axis,recess,recess-left[1],Math.PI/2,false)
      // Perimeter floor returns terminate at the documented two-storey lobby.
      for(let j=0;j<5;j++){
        const h=datum+j*step
        plate(L/2-axis,recess-4.4,h,L,.16,8.8,'#a89a85')
        const w=j===0?3.14:8
        plate(-axis+w/2,-18.1,h,w,.16,23.3,'#a89a85')
      }
      // Anchor every pane in a cut-out. Box office is a window, never an exit.
      const endX=L-axis
      function pier(l,r,bottom,top,color){
        if(r<=l)return
        slab((r+l)/2,recess,(top+bottom)/2,r-l,top-bottom,.22,color)
      }
      function streetBay(l,r,lo,hi,n,color){
        pier(l,r,-4,lo,color);pier(l,r,hi,datum,color)
        paneAt((l+r)/2,recess,(lo+hi)/2,r-l,hi-lo)
        for(let i=0;i<=n;i++)slab(l+i*(r-l)/n,recess,(lo+hi)/2,.087,hi-lo,.19,wood)
        slab((l+r)/2,recess,lo,r-l,.084,.32,wood)
      }
      streetBay(-axis,-3.83,.45,2.66,3,'#ad8c78')
      pier(-3.83,-porch,-4,datum,'#ad8c78')
      pier(porch,4.04,-4,datum,'#ad8c78')
      streetBay(4.04,6.97,1.02,2.27,2,'#ad8c78')
      slab(5.505,recess-.78,.57,3.05,1.12,.65,wood)
      slab(5.505,recess-.78,1.14,3.17,.08,.76,black)
      slab(5.505,recess+.13,1.03,3.09,.075,.35,ivory)
      pier(6.97,7.82,-4,datum,'#ad8c78')
      for(let n=0;n<10;n++){
        const w=(endX-7.82)/10,l=7.82+n*w
        pier(l,l+.41,-4,datum,brick)
        streetBay(l+.41,l+w,.48,3.42,3,brick)
      }
      for(const k of sides){
        const x=k===1?(endX+porch)/2:(-axis-porch)/2
        contact(...world(x,recess),k===1?endX-porch:axis-porch,.22,yaw,-4,cap,'wall')
      }
      contact(...world(0,recess),2*porch,.22,yaw,3.24,cap,'wall')
      pier(-porch,porch,3.24,datum,black)
      plate(0,2.98,3.26,6.64,.21,6.05,black)
      plate(0,5.72,4.11,7.53,1.67,.62,'#202129')
      for(const k of sides)plate(k*3.63,4.06,4.11,.29,1.67,3.35,black)
      lettering('THE MOORE',6.042,4.1,7.18,1.47,'#ffb42d')
      plate(5.505,recess+.38,2.5,3.2,.38,.89,black)
      lettering('BOX OFFICE',recess+.838,2.5,2.91,.39,'#fff0d7',5.505)
      for(const k of sides)for(let n=0;n<5;n++)mesh(root,bead,glow,k*1.75,3.143,.65+n*1.1,.092,.04,.092)
      // Terracotta arched surround above the sign.
      for(let j=0;j<30;j++){
        const t=(j+.5)*Math.PI/30,x=3.65*Math.cos(t),h=datum+.56+1.93*Math.sin(t)
        const piece=mesh(root,bar,trim,x,h,recess+.2,.41,.22,.28)
        piece.rotation.z=Math.atan2(1.93*Math.cos(t),-3.65*Math.sin(t))
      }
      const windows=new T.InstancedMesh(pane,glass,panes.length)
      const M=new T.Matrix4(),scale=new T.Vector3()
      panes.forEach(([x,h,z,w,r,t],n)=>windows.setMatrixAt(n,M.makeRotationY(t).scale(scale.set(w,r,1)).setPosition(x,h,z)))
      root.add(windows)
      root.addEventListener('removed',()=>{windows.dispose();bead.dispose()})
      pane.addEventListener('dispose',()=>weather.delete(root))
      root.addEventListener('removed',()=>{
        weather.delete(root)
        for(const p of leaves)if(p.group?.parent===root){p.group=null;p.hits=[]}
        for(const item of [glass,pane,trim,bar,glow,...signage])item.dispose()
      })
    }}
  const old=data.mask?.paving
  if(data.mask)data.mask.paving=(x,z)=>old?.(x,z)||apron(...local(x,z))||within(ring,x,z)
  ;(data.artFootprints??=[]).push(covers)
  Object.assign(b,handmade,{name,campusArt:art,anchor:door,shape:'flat',pitched:false,levels:6,unknown:false,height:22})
}
