// The Westin Seattle, 1900 Fifth. Lobby sheet 6 and Fifth Avenue footway.
// https://www.marriott.com/content/dam/marriott-digital/wi/us-canada/hws/s/seawi/en_us/document/assets/wi-seawi-floor-plans---capacity-34373.pdf#page=6
// https://www.skylineconstruction.build/work/westin-hotel/
// OpenFreeMap 20261227_080001_pt 14/2624/5721. Individual parts, not a POI fit.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'
import {box as solid,covers} from '../../mechanics/climb/solids.js'
const outlines=[[[922,2022],[912,2009],[907,1993],[909,1976],[918,1962],[1007,1861],[1121,1961],[1113,1970],[1123,1978],[1134,2081],[1130,2084],[1131,2101],[1130,2111],[1135,2114],[1135,2121],[1132,2125],[1128,2125],[1128,2131],[1123,2135],[1119,2135],[1118,2141],[1114,2146],[1109,2144],[1109,2151],[1104,2157],[1097,2157],[1092,2152],[1092,2143],[1081,2142],[1081,2160],[1078,2163],[1046,2136],[1049,2131]],[[1113,1970],[1119,2017],[1097,2021],[1076,2045],[1072,2042],[1042,2075],[1049,2131],[922,2022],[912,2009],[907,1993],[909,1976],[918,1962],[1007,1861],[1121,1961]],[[971,2027],[982,2018],[989,2006],[992,1994],[991,1980],[986,1968],[978,1958],[966,1951],[953,1947],[940,1948],[925,1955],[1007,1861],[1121,1961],[1092,1994],[1095,2017],[1077,2037],[1031,2042],[1021,2033],[1001,2056],[973,2032],[975,2030]],[[1129,2110],[1121,2124],[1109,2135],[1097,2139],[1084,2140],[1072,2136],[1061,2130],[1053,2120],[1048,2108],[1047,2095],[1049,2083],[1056,2072],[1065,2063],[1077,2058],[1089,2056],[1102,2058],[1113,2064],[1122,2073],[1128,2084],[1130,2097]],[[1088,2112],[1079,2108],[1076,2103],[1075,2098],[1076,2093],[1079,2089],[1083,2086],[1088,2085],[1093,2086],[1098,2088],[1101,2093],[1102,2098],[1098,2108],[1094,2111]],[[946,2032],[933,2029],[922,2022],[912,2009],[907,1993],[909,1976],[918,1962],[928,1953],[940,1948],[953,1947],[966,1951],[978,1958],[986,1968],[991,1980],[992,1994],[989,2006],[982,2018],[972,2026],[959,2031]],[[951,2006],[945,2005],[940,2002],[936,1998],[934,1992],[935,1986],[938,1981],[942,1977],[948,1975],[954,1976],[959,1979],[963,1983],[965,1989],[964,1995],[961,2000],[957,2004]]]
const id='westin-seattle',name='The Westin Seattle',sill=id+'-fifth-sill'
const yaw=-Math.atan2(27,32),c=Math.cos(yaw),s=Math.sin(yaw),mid=3.1,half=1.10,gate=-5.75
const inside=(x,z,r)=>r.reduce((v,[a,b],i)=>{
  const [u,w]=r[(i+1)%r.length]
  return ((b>z)!==(w>z)&&x<a+(u-a)*(z-b)/(w-b))?!v:v
},false)

export function apply(data,frame,key,i,j){
  if(i!==2624||j!==5721)return
  const scale=frame.span/4096
  const point=([u,v])=>[(i-frame.ox)*frame.span+u*scale,(j-frame.oz)*frame.span+v*scale]
  const rings=outlines.map(r=>r.map(point))
  const cells=[...data.cells.values()],all=cells.flatMap(q=>q.houses)
  const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.09
  function match(r,t){
    if(t.length!==r.length)return false
    const k=t.findIndex(p=>near(p,r[0]))
    return k>=0&&[1,-1].some(d=>r.every((p,n)=>near(p,t[(k+d*n+r.length)%r.length])))
  }
  const hosts=[]
  for(const [k,r] of rings.entries()){
    const found=all.filter(h=>match(r,h.rim[0]))
    if(found.length>1||(!found.length&&k))return
    const h=found[0]
    if(h&&(h.rim.length!==1||h.authored||h.protected||h.part||h.model||h.campusArt||h.residence||h.profile))return
    hosts.push(h)
  }
  const ring=rings[0],site=(x,z)=>inside(x,z,ring)
  if(all.some(h=>!hosts.includes(h)&&site(h.x,h.z)&&(h.authored||h.protected||h.campusArt||h.size>40)))return
  const [ox,oz]=ring[31]
  const at=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(X,Z)=>[(X-ox)*c-(Z-oz)*s,(X-ox)*s+(Z-oz)*c]
  const [x,z]=at(mid,0),anchor={x,z}
  const owner=cells.find(q=>q.houses.includes(hosts[3]))
  // The 11 m hide_3d parent is not a height match for the 10 m setback.
  // Restore its exact outer ring only with all six identifying parts present.
  if(!owner)return
  if(!hosts[0]){
    const [X,Z]=point([1022,2016])
    const area=ring.reduce((v,[a,b],k)=>{const [u,w]=ring[(k+1)%ring.length];return v+a*w-b*u},0)/2
    hosts[0]={x:X,z:Z,rim:[ring],size:Math.abs(area),colour:'#d3c2b0'}
  }
  const main=build(at,local,site,anchor)
  main.unit=scale
  const old=data.mask.paving
  data.mask.paving=(X,Z)=>site(X,Z)||main.apron(...local(X,Z))||!!old?.(X,Z)
  ;(data.artFootprints??=[]).push(site)
  // Stream the stack as one unit and share a ground sample across all decks.
  for(const cell of cells)for(const h of hosts){
    const k=cell.houses.indexOf(h)
    if(k>=0)cell.houses.splice(k,1)
  }
  hosts.forEach((h,n)=>{
    const [lift,height]=[[0,11],[10,15],[14,19],[14,118],[0,121],[14,134],[0,137]][n]
    const tower=n===3||n===5,core=n===4||n===6
    const art=n===0?main:{id:id+'-'+n,wall(){},drawElevation(b,kit){
      if(!kit.i)envelope(b,kit,n)
      return true
    }}
    Object.assign(h,handmade,{anchor,rim:[rings[n]],lift,height,levels:tower?(n===3?40:47):h.levels,
      tiered:true,unknown:false,pitched:false,shape:'flat',tile:core?'#ada595':'#c9bba9',
      fittings:null,campusArt:art})
    if(n===0)h.name=name
    owner.houses.push(h)
  })
}

// One draw per finish, per streamed volume. Local records own their materials.
function batch(T,parent,tag){
  const groups=new Map()
  function part(label,x,y,z,w,h,d,a,color,mode='stone'){
    if(w<=0||h<=0)return
    if(!groups.has(mode))groups.set(mode,[])
    groups.get(mode).push([label,x,y,z,w,h,d,a,color])
  }
  function flush(){
    for(const [mode,list] of groups){
      const glass=mode==='glass',lit=mode==='lamp'
      const g=glass?new T.PlaneGeometry():new T.BoxGeometry()
      const m=glass?new T.MeshStandardMaterial({side:T.DoubleSide,transparent:true,opacity:.39,
        roughness:.21,depthWrite:false}):new T.MeshLambertMaterial(lit?{emissive:0xffdfa8}:{})
      const mesh=new T.InstancedMesh(g,m,list.length),pose=new T.Object3D()
      mesh.name=name+' · '+tag+' '+mode
      mesh.userData.components=list.map(([label,x,y,z,w,h,d,a,color],i)=>{
        pose.rotation.y=a;pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.updateMatrix()
        mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,new T.Color(color))
        return {id:id+'/'+tag+'/'+label+'/'+i,glass,lightSource:lit}
      })
      mesh.addEventListener('dispose',()=>{g.dispose();m.dispose()})
      parent.add(mesh)
    }
  }
  return {part,flush}
}
function envelope(b,{T,parent,base,top,tri},n){
  const {part,flush}=batch(T,parent,'shell-'+n),ring=b.rim[0]
  const tower=n===3||n===5,core=n===4||n===6
  const levels=n===3?36:n===5?43:n===0?2:1
  const pitch=n===0?5:(top-base)/levels
  if(tower){
    // Horizontal slabs, never a vertical backing behind the vision bands.
    for(let k=0;k<levels;k++){
      const y=base+k*pitch
      for(let i=1;i<ring.length-1;i++){
        const p=j=>[ring[j][0],y,ring[j][1]]
        tri(p(0),p(i+1),p(i),'#9a9084')
        tri(p(0),p(i),p(i+1),'#dfd6c9')
      }
    }
  }
  ring.forEach(([x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-x,v-z),a=-Math.atan2(v-z,u-x)
    const strip=(key,t,y,w,h,d,color,mode)=>part(key,x+(u-x)*t/l,base+y,z+(v-z)*t/l,w,h,d,a,color,mode)
    if(core){strip('core',l/2,pitch/2,l+.02,pitch,.25,'#a79d8e');return}
    if(n===0)strip('coping',l/2,10.5,l+.03,1,.32,'#cabfac')
    for(let k=0;k<levels;k++){
      if(n===0&&i===30&&!k)continue
      const y=k*pitch,bays=tower?1:Math.max(1,Math.round(l/2.7)),w=l/bays
      const leg=tower ? .65 : n===1||n===2 ? 1.05 : .58,cap=tower ? .42 : n===1 ? 1.04 : .86
      if(l<1.1||(!tower&&n===0&&i>=5&&i<=10)){
        strip('return',l/2,y+pitch/2,l+.01,pitch,.25,'#ccbfaa');continue
      }
      strip('sill',l/2,y+leg/2,l+.05,leg,.38,k%2?'#d4c6b1':'#d9cbb9')
      strip('head',l/2,y+pitch-cap/2,l+.05,cap,.4,'#cdbfae')
      const H=pitch-leg-cap,Y=y+leg+H/2
      for(let j=0;j<bays;j++){
        const t=j*w,r=tower ? .34 : .095
        strip('pier',t,Y,r,H,.32,'#c8bda9')
        strip('vision',t+w/2,Y,w-r+.02,H,1,['#527480','#698895','#476979'][(i+k+j)%3],'glass')
        const lights=tower?4:2
        for(let m=1;m<lights;m++)strip('mullion',t+w*m/lights,Y,.058,H,.13,'#453f39')
      }
    }
  })
  flush()
}

function build(at,local,site,anchor){
  const [dx,dz]=at(mid,gate)
  const door={x:dx,z:dz,id:sill,normal:yaw,length:2*half,primary:true,glazedEntry:true,estimated:true}
  const H=4.32,bands=[[-36,-10,-29,-3],[-10,6,-15,-3],[0,6,-3,0]]
  const inHall=(x,z)=>bands.some(([l,r,t,b])=>x>=l&&x<=r&&z>=t&&z<=b)
  const apron=(x,z)=>Math.abs(x-mid)<=1.42&&z>=0&&z<=4
  const outline=[[-36,-29],[-10,-29],[-10,-15],[6,-15],[6,gate],[0,gate],[0,-3],[-36,-3]]
  const obstacles=[],hits=[],leaves=[],lamps=[]
  const plan={id:'1',building:id,floorLabel:'Lobby level',revision:1,partial:true,estimated:true,
    source:'https://www.marriott.com/content/dam/marriott-digital/wi/us-canada/hws/s/seawi/en_us/document/assets/wi-seawi-floor-plans---capacity-34373.pdf#page=6',y:0,footprints:[],furniture:[],links:[],
    rooms:[{id:'lobby',name:'Lobby',kind:'hall',x:-36,z:-29,w:42,d:26,visitRings:[outline]}],
    glazingLines:[[0,gate,mid-half,gate],[mid+half,gate,6,gate],[-36,-3,0,-3]],
    doors:[[mid,gate,2*half,0]],doorIds:[sill],
    features:[{id:sill,kind:'exit',name:'Fifth Avenue',x:mid,z:gate,to:[],publicEntry:true,outdoors:true},
      {id:id+'-registration',kind:'service',name:'Registration',x:-25,z:-25,to:[],estimated:true},
      {id:id+'-concierge',kind:'service',name:'Concierge',x:-12.3,z:-10.8,to:[],estimated:true},
      {id:id+'-lounge',kind:'service',name:'1900 FIFTH',x:-25.9,z:-11.4,to:[],estimated:true}]}
  let ground,Y,progress=0,last
  const grade=(x,z)=>{
    const t=Math.max(0,Math.min(1,z/4)),a=(x-mid+1.42)/2.84
    const left=ground(...at(mid-1.42,4)),right=ground(...at(mid+1.42,4))
    return Y+(left+(right-left)*a+.018-Y)*t
  }
  const art={id,door,entryId:sill,approach:4-gate,wall(){},apron,
    splitContact(i,wall){
      if(i!==30)return false
      // The permanent lobby assembly supplies both no-grip sidelights.
      return true
    },
    drawElevation(b,kit){if(!kit.i)envelope(b,kit,0);return true},
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      if(!inHall(x,z)&&!apron(x,z))return site(X,Z)
      return hits.some(h=>covers(h,x,z,.4))
    },
    walkAt(X,Z){
      if(!ground)return
      const [x,z]=local(X,Z)
      if(apron(x,z))return grade(x,z)
      if(inHall(x,z))return Y
    },
    mapAt(X,Z,h){
      if(!ground||Math.abs(h+ground(dx,dz)-Y)>1.45)return
      const [x,z]=local(X,Z)
      if(z>=0||x>=0&&z>=gate||!inHall(x,z))return
      return {id:'1',name,room:'Lobby',x,z,plans:[plan],planAngle:-yaw,outline:true,obstacles}
    },
    tickEntry(X,Z){
      const [x,z]=local(X,Z),now=performance.now()
      const dt=last==null ? .09:Math.min(.22,(now-last)/350)
      last=now
      const near=Math.abs(x-mid)<3.1&&Math.abs(z-gate)<3.9
      const f=Math.max(0,Math.min(1,progress+(near?dt:-dt)))
      if(f===progress)return
      progress=f
      for(const move of leaves)move(f)
    },
    interior(b,kit){
      const {T,parent,offset,store}=kit
      ground=kit.ground;Y=ground(anchor.x,anchor.z)+.08
      plan.footprints.length=plan.furniture.length=hits.length=leaves.length=obstacles.length=lamps.length=0
      b.doors.push({...door,y:Y})
      const root=new T.Group(),[ox,oz]=at(0,0)
      root.position.set(ox,Y,oz);root.rotation.y=yaw;root.name=name+' · Lobby level';parent.add(root)
      const {part,flush}=batch(T,root,'lobby')
      const slab=bands.map(([l,r,t,b])=>[l,r,-b,-t])
      const release=[slab.slice(0,2),slab.slice(2)].map(p=>bindVisitSlab(ground,parent,[ox,oz,c,s],p))
      const rain=G.sys.rainCovers??=new Map()
      rain.set(root,bands.map(([l,r,t,b])=>({x:(l+r)/2,z:(t+b)/2,w:r-l,t:b-t,bottom:-1,top:H+.18})))
      root.addEventListener('dispose',()=>{rain.delete(root);for(const off of release)off()})
      function rect(key,x,y,z,w,h,d,color,mode){part(key,x,y,z,w,h,d,0,color,mode)}
      function contact(x,z,w,h,d,kind='partition',moving=false){
        const [X,Z]=at(x,z),q=solid(x,z,w/2,d/2)
        const o=[x,0,z,w,h,d]
        hits.push(q);obstacles.push(o)
        const hit=store?.add(solid(X+offset.x,Z+offset.z,w/2,d/2,yaw,Y+offset.y,Y+offset.y+h,
          'smooth',{noGrip:true,...(moving?{sweepRadius:2.1}:{})}))
        if(!moving&&(z<=gate||x<0))plan.footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,z+j*d/2])})
        return a=>{
          q.x=o[0]=a
          if(hit){const [u,v]=at(a,z);hit.x=offset.x+u;hit.z=offset.z+v}
        }
      }
      const oak='#976844',stone='#d7d0be',iron='#423b36',gold='#b69a69'
      // Survey limits of the public segment. No door symbols on cut faces.
      for(const [x,z,w,d] of [[-36,-16,.16,26],[-23,-29,26,.16],[-10,-22,.16,14],
        [-2,-15,16,.16],[6,-7.5,.16,15],[-18,-3,36,.12],[0,-1.5,.12,3]]){
        contact(x,z,w,H,d)
        if(z===-3)continue
        rect('wall',x,H/2,z,w,H,d,stone)
        rect('skirt',x,.1,z,w+.035,.2,d+.035,iron)
      }
      // Elevation on the mapped short return beside the paved Fifth Avenue path.
      const end=Math.hypot(32,27)*art.unit
      function windowRun(a,b){
        const n=Math.ceil((b-a)/1.8),w=(b-a)/n
        for(let i=0;i<n;i++){
          rect('fixed',a+(i+.5)*w,2.09,gate,w-.064,4.06,1,'#86a9a9','glass')
          rect('stile',a+i*w,2.09,gate,.072,4.18,.16,iron)
        }
      }
      windowRun(0,mid-half);windowRun(mid+half,6)
      for(const [a,b] of [[0,mid-half],[mid+half,6]]){
        const [X,Z]=at((a+b)/2,gate)
        store?.add(solid(X+offset.x,Z+offset.z,(b-a)/2,.09,yaw,Y+offset.y-.35,Y+offset.y+H,'smooth',{noGrip:true}))
        hits.push(solid((a+b)/2,gate,(b-a)/2,.09))
      }
      const [DX,DZ]=at(mid,gate)
      store?.add(solid(DX+offset.x,DZ+offset.z,half,.09,yaw,Y+offset.y+2.70,Y+offset.y+H,'smooth',{noGrip:true}))
      // The tower-core fit puts the doors behind the overhead edge.
      // Keep the apron open to the sidewalk, with no second door or map switch.
      const [sx,sz]=at((end+6)/2,0)
      store?.add(solid(sx+offset.x,sz+offset.z,(end-6)/2,.1,yaw,Y+offset.y-.35,Y+offset.y+H,'smooth',{noGrip:true}))
      for(let n=0;n<6;n++){
        const w=(end-6)/6
        rect('return pane',6+(n+.5)*w,2.09,0,w-.07,4.18,1,'#86a9a9','glass')
        rect('return jamb',6+n*w,2.09,0,.07,4.18,.16,iron)
      }
      rect('side return',0,H/2,(gate-3)/2,.12,H,-gate-3,stone)
      contact(0,(gate-3)/2,.12,H,-gate-3)
      rect('header',end/2,4.55,0,end,.90,.32,stone)
      rect('rail',3,4.22,gate,6,.20,.16,iron)
      rect('lintel',mid,2.76,gate,2*half,.12,.19,iron)
      rect('fanlight',mid,3.47,gate,2*half,1.30,1,'#86a9a9','glass')
      for(const side of [-1,1]){
        const edge=mid+side*half
        rect('jamb',edge,1.35,gate,.08,2.7,.19,iron)
        contact(edge,gate,.08,2.7,.19)
        const leaf=new T.Group();root.add(leaf)
        const batchLeaf=batch(T,leaf,side<0?'left':'right')
        batchLeaf.part('glass',0,1.35,0,half-.09,2.52,1,0,'#95b5bc','glass')
        for(const k of [-1,1]){
          batchLeaf.part('stile',k*(half-.045)/2,1.35,0,.045,2.52,.06,0,iron)
          batchLeaf.part('rail',0,1.35+k*1.305,0,half,.09,.06,0,iron)
        }
        batchLeaf.flush()
        const sync=contact(mid,gate+.14,half,2.7,.08,'door',true)
        const move=f=>{const x=mid+side*half*(.5+f);leaf.position.set(x,0,gate+.14);sync(x)}
        move(progress);leaves.push(move)
      }
      // Use the same grade for physical contacts and pedestrian height.
      if(store){
        const [X,Z]=at(mid,2)
        const high=Math.max(Y,...[-1.42,0,1.42].map(u=>grade(mid+u,4)))
        const low=Math.min(Y,...[-1.42,0,1.42].map(u=>grade(mid+u,4)))
        store.add(solid(X+offset.x,Z+offset.z,1.42,2,yaw,offset.y+low-.24,offset.y+high,'roof',{
          sampleTop:(u,v)=>offset.y+grade(...local(u-offset.x,v-offset.z))}))
      }
      // The floor and threshold share a sampled fan into the existing pavement.
      for(let i=0;i<8;i++){
        const edge=(j,k)=>{const x=mid+k*1.42,z=j/2,[X,Z]=at(x,z);return [X,grade(x,z),Z]}
        kit.tri(edge(i,-1),edge(i+1,-1),edge(i+1,1),'#aaa398')
        kit.tri(edge(i,-1),edge(i+1,1),edge(i,1),'#aaa398')
      }

      // Four freestanding registration stations below the planted relief.
      for(let i=0;i<4;i++){
        const x=-30.8+i*3.8
        contact(x,-26.85,2.82,1.08,1.1,'counter')
        rect('base',x,.48,-26.85,2.72,.96,1,oak)
        rect('stone',x,1.02,-26.85,2.82,.12,1.1,'#eee4d6')
        rect('screen',x+.68,1.26,-26.85,.51,.32,.07,iron)
        rect('support',x+.68,1.13,-26.85,.07,.1,.08,iron)
        for(let j=-5;j<=5;j++)rect('flute',x+j*.234,.5,-26.334,.04,.82,.035,'#b3885d')
      }
      for(let j=0;j<68;j++){
        const x=-33+j*.218
        rect('planted relief',x,2.22,-28.8,.22,2.7+.11*Math.sin(j),.16+.15*Math.sin(j*1.7)**2,
          ['#456038','#6c7539','#364f3b','#717f50','#526d41'][j%5])
      }
      for(const [x,z] of [[-32,-21],[-25,-21],[-18,-21],[-32,-14.5],[-25,-14.5],[-18,-14.5]]){
        rect('column',x,H/2,z,.7,H,.7,stone)
        rect('column foot',x,.12,z,.76,.24,.76,gold)
        contact(x,z,.76,H,.76)
      }
      for(const [x,z,w,d] of [[-12.3,-12,2.3,1.15],[-25.9,-8,4.15,5.4]]){
        rect('counter',x,.51,z,w-.13,1.02,d-.13,oak)
        rect('countertop',x,1.06,z,w,.08,d,stone)
        rect('inlay',x,.93,z,w-.1,.05,d-.1,gold)
        contact(x,z,w,1.1,d,'counter')
      }
      // Low upholstered lounge seats overlooking Fifth. No seats on the through line.
      for(const x of [-32.2,-19.35]){
        const z=-9.6
        rect('plinth',x,.14,z,1.94,.28,.69,oak)
        rect('seat',x,.36,z,2.05,.2,.83,'#637a80')
        rect('back',x,.69,z-.36,2.05,.62,.16,'#546b72')
        for(const d of [-1,1])rect('arm',x+.98*d,.49,z,.1,.39,.82,'#384d55')
        const [X,Z]=at(x,z)
        addBench(parent,new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(1.83/2.78,.50/.52,1)).setPosition(X,Y,Z),offset)
        contact(x,z,2.05,1,.83,'seat')
        plan.furniture.push([x,z,2.05,.83])
        rect('low table',x,.4,z+2.25,1.36,.09,.68,stone)
        rect('table base',x,.18,z+2.25,.86,.36,.36,iron)
        contact(x,z+2.25,1.36,.445,.68,'table')
      }
      for(const [l,r,t,b] of bands){
        const x=(l+r)/2,z=(t+b)/2,w=r-l,d=b-t,[X,Z]=at(x,z)
        rect('soffit',x,H+.085,z,w,.17,d,'#eadccc')
        for(let i=1;i<w;i+=1.5)rect('ceiling joint',l+i,H-.004,z,.018,.008,d,'#bcae96')
        if(store){
          store.add(solid(X+offset.x,Z+offset.z,w/2,d/2,yaw,Y+offset.y-.35,Y+offset.y,'roof'))
          store.add(solid(X+offset.x,Z+offset.z,w/2,d/2,yaw,Y+offset.y+H,Y+offset.y+H+.17,'roof'))
        }
        const cols=Math.max(1,Math.round(w/4)),rows=Math.max(1,Math.round(d/4))
        for(let a=0;a<cols;a++)for(let j=0;j<rows;j++){
          const u=l+(a+.5)*w/cols,v=t+(j+.5)*d/rows
          lamps.push([u,v])
          rect('recess',u,H-.025,v,.44,.05,.44,iron)
          rect('lens',u,H-.065,v,.32,.037,.32,'#fff4db','lamp')
        }
      }
      // Sample warm direct light from the ceiling grid into actual floor vertices.
      const points=[],colors=[],indices=[]
      for(const [l,r,t,b] of bands){
        const nx=(r-l)*2,nz=(b-t)*2
        for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
          const x=l+i/2,z=t+j/2,k=points.length/3
          points.push(x,0,z)
          let f=0
          for(const [u,v] of lamps){
            const q=(x-u)**2+(z-v)**2
            if(q<36)f+=.36*(1-q/36)**2/(1+q/9)
          }
          const tone=.39+.035*Math.sin(x*3+Math.sin(z*5))+.018*Math.cos(z*8)
          colors.push(tone+f,tone*.91+f*.83,tone*.79+f*.61)
          if(i&&j)indices.push(k-nx-2,k-1,k,k-nx-2,k,k-nx-1)
        }
      }
      const floor=new T.BufferGeometry()
      floor.setAttribute('position',new T.Float32BufferAttribute(points,3))
      floor.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      floor.setIndex(indices);floor.computeVertexNormals()
      const finish=new T.MeshLambertMaterial({vertexColors:true})
      const deck=new T.Mesh(floor,finish)
      deck.userData={id:id+'/lobby/stone',glass:false,lightSource:false}
      deck.addEventListener('dispose',()=>{floor.dispose();finish.dispose()})
      root.add(deck)
      flush()
    }
  }
  return art
}
