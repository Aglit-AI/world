// map-ref: Q677561 · Hammer Museum, 10899 Wilshire · wave 238
// https://hammer.ucla.edu/fileadmin/media/Museum_Transformation/Hammer_Campaign_Project_Book_2018.pdf
// PDF pp12,16,23–24. Floor 1 west vestibule, desk, stair and open courtyard.
// https://www.architecturalrecord.com/ext/resources/Issues/2023/05-May/Hammer-Museum-08.jpg
// MMA May 2023 phases 18–19, built entry. Stair and court photographs:
// https://www.mmaltzan.com/projects/hammer-museum-main/
// https://www.architecturalrecord.com/ext/resources/Issues/2023/05-May/Hammer-Museum-01.jpg
// https://village.elisaleonelli.com/index.php/2023/04/02/hammer-museum/
// https://hammer.ucla.edu/visit/accessibility (P1 lobby, courtyard, gallery above)
// OSM contributors 2024–25 relation 6317798, ways 1313397052/3 and entrance
// 10969819601. OFM 20261220 14/2801/6541. Street View shell only.
// Estimated risers, glazing operation, connector section, lights and seating.
// No garage, lift, galleries, shop, Lulu or Lindbrook entry in this study.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {addBench} from '../../worlds/earth/benches.js'
import {LANTERN} from '../../characters/look/palette.js'
import {G} from '../../core.js'

const name='Hammer Museum',id='Q677561',yaw=Math.atan2(24.24,74.21),c=Math.cos(yaw),s=Math.sin(yaw)
const white='#edece5',grey='#a8a397',black='#343538',oak='#986544',silver='#bfc4c5'
const sides=[-1,1],rise=4,thick=.24,head=8.6
function inside(r,x,z){
  let hit=false
  for(let i=0,j=r.length-1;i<r.length;j=i++){
    const [a,b]=r[i],[u,v]=r[j]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
  }
  return hit
}
export function apply(data,frame,key,i,j){
  if(i!==2801||j!==6541)return
  const [cx,cz]=frame.position(34.05944,-118.44361)
  const world=(x,z)=>[cx+c*x+s*z,cz+c*z-s*x]
  const local=(x,z)=>[c*(x-cx)-s*(z-cz),s*(x-cx)+c*(z-cz)]
  const available=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.protected||h.authored||h.campusArt||h.profile||h.model||h.part||h.tiered||!h.rim)continue
    if(Math.hypot(h.x-cx,h.z-cz)<85)available.push(h)
  }
  function find(n,m,points){
    const list=available.filter(h=>(!h.lift||n===7)&&h.rim.length===m&&h.rim[0].length===n&&points.every(([k,x,z])=>{
      const [u,v]=local(...h.rim[0][k])
      return Math.hypot(x-u,z-v)<.7
    }))
    if(list.length===1)return list[0]
  }
  const office=find(4,1,[[0,-37.89,22.32],[1,40.18,22.32],[3,-37.94,40]])
  const museum=find(9,3,[[0,-41.97,20.46],[3,-58.1,-35.3],[8,40.64,20.9]])
  const bridge=find(7,1,[[0,-17.44,-11.6],[3,-7.1,-8.22],[6,-17.73,-7.53]])
  if(!office||!museum||!bridge||new Set([office,museum,bridge]).size!==3)return
  const a=museum.rim.find(r=>r.length===6),b=museum.rim.find(r=>r.length===7),span=bridge.rim[0]
  if(!a||!b)return
  if(a.length!==6||b.length!==7||![a[2],a[1],a[0],b[3],b[2],b[1],b[0]].every((p,k)=>
    Math.hypot(p[0]-span[6-k][0],p[1]-span[6-k][1])<.02))return
  // Two tile holes meet the two sides of the layer-2 Tunney Bridge.
  // Follow the original perimeter below it. Keep the bridge as its own body.
  const court=[...a.slice(2),a[0],...b.slice(3),b[0]]
  const ring=r=>r.map(p=>local(...p))
  const tower=ring(office.rim[0]),shell=ring(museum.rim[0]),garden=ring(court)
  const entry=local(...frame.position(34.0590227,-118.4438774))[1]
  const art=study(world,local,tower,shell,garden,entry,cx,cz)
  if(!art)return
  const base={...handmade,shape:'flat',pitched:false,unknown:false,colour:white,anchor:art.door}
  Object.assign(office,base,{campusArt:art,name})
  Object.assign(museum,base,{rim:[museum.rim[0],court],campusArt:art.wing})
  Object.assign(bridge,base,{lift:bridge.lift||9.2,height:Math.max(10.55,(bridge.lift||9.2)+1.35),levels:1,colour:silver})
  if(data.mask){
    const prev=data.mask.paving
    data.mask.paving=(x,z)=>art.paved(...local(x,z))||!!prev?.(x,z)
  }
}
function study(world,local,tower,shell,garden,entry,cx,cz){
  // Section, metres from entrance. Sill 0, stair 0–4, landing 4,
  // deck undersides -.24 and 3.76, ceiling underside 8.6. No intermediate
  // slab across the flight. The court mesh alone fills the angled reveal
  // up to z=11. Tunney soffit at 9.12 relative to the entry floor.
  const west=tower[3][0],south=tower[3][1],left=-22,right=-16,mid=-19
  if(entry-33<3||south-entry<3)return
  const track=west+.11,leafDepth=.078
  const [dx,dz]=world(track,entry),door={x:dx,z:dz,normal:yaw-Math.PI/2,length:3,primary:true}
  const pieces=[],hits=[],decks=[],lights=[],seats=[],obstacles=[],panes=[]
  const plans=[0,rise].map((y,i)=>({id:String(i+1),building:id,floorLabel:String(i+1),y,
    revision:2,estimated:true,partial:true,rooms:[],features:[],doors:[],windows:[],
    footprints:[],furniture:[],obstacles,source:'https://hammer.ucla.edu/visit/accessibility'}))
  const [p,q]=plans
  function room(plan,key,name,x,z,w,d,kind='hall'){
    plan.rooms.push({id:key,name,x,z,w,d,kind,estimated:true})
  }
  room(p,'entry','Wilshire entrance',west,33,-30-west,south-33)
  room(p,'lobby','Nazarian Lobby',-30,26,20,south-26)
  room(p,'stair','Courtyard stairs',left,21,6,5,'stairs')
  room(q,'stair','Courtyard stairs',left,16,6,5,'stairs')
  const edge=(r,n,x)=>{
    const [a,b]=r[n],[u,v]=r[(n+1)%r.length]
    return b+(v-b)*(x-a)/(u-a)
  }
  const end=edge(garden,2,mid),lip=Math.min(edge(garden,2,left),edge(garden,2,right))
  room(q,'upper','Courtyard entrance',left,lip,6,16-lip)
  // Keep the oblique court edge outdoors, including on the expanded map.
  q.rooms.at(-1).visitRings=[[[left,edge(garden,2,left)],[right,edge(garden,2,right)],[right,16],[left,16]]]
  p.doors.push([track,entry,0,3],[-30,36.5,0,6.8],[mid,26,6,0])
  q.doors.push([mid,16,6,0],[mid,end,6,0])
  for(const plan of plans){
    const lower=plan===p
    plan.features.push({id:'exit',name:lower?'Wilshire Boulevard':'Courtyard',kind:'exit',
      x:lower?track:mid,z:lower?entry:end,publicEntry:true,outdoors:true,to:[]},
      {id:'stairs',connectionId:id+'-steps',name:'Courtyard stairs',kind:'stairs',
        x:mid,z:lower?24:18,to:[lower?'2':'1']})
  }
  const add=(x,y,z,w,h,d,col,a=0)=>pieces.push([x,y,z,w,h,d,col,a])
  function block(plan,x,y,z,w,h,d,col,kind='partition'){
    if(col)add(x,y+h/2,z,w,h,d,col)
    hits.push([x,y,z,w,h,d,0])
    if(!plan)return
    obstacles.push([x,y,z,w,h,d])
    plan.footprints.push({kind,points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w/2,z+v*d/2])})
  }
  function deck(x,z,w,d,y,col){
    add(x,y-thick/2,z,w,thick,d,col)
    decks.push([x,z,w,d,y])
  }
  deck((west-30)/2,(south+33)/2,-30-west,south-33,0,grey)
  deck(-20,(26+south)/2,20,south-26,0,'#ccc9bf')
  deck(mid,13.5,6,5,rise,grey)
  const climb=z=>rise*Math.max(0,Math.min(1,(26-z)/10))
  for(let n=0;n<24;n++){
    const z=26-(n+.5)*10/24
    add(mid,(n+1)*rise/24-thick/2,z,6,thick,10/24,n%2?'#cac5bb':'#bbb7ae')
  }
  // Slab soffits own the upper face of every adjoining partition.
  block(null,-20,head,(south+26)/2,20,thick,south-26,white)
  block(null,(west-30)/2,head,(south+33)/2,-30-west,thick,south-33,white)
  block(null,mid,head,(26+end)/2,6,thick,26-end,white)
  block(p,(west-30)/2,0,32.9,-30-west,head,.2,white)
  block(p,-30.1,0,29.4,.2,head,6.8,white)
  block(p,-26,0,25.9,8,head,.2,white)
  block(p,-13,0,25.9,6,head,.2,white)
  block(p,-9.9,0,(26+south)/2,.2,head,south-26,white)
  for(const x of [left-.1,right+.1]){
    block(p,x,0,23.4,.2,head,4.8,white)
    const stop=edge(garden,2,x)
    block(q,x,0,(21+stop)/2,.2,head,21-stop,white)
  }
  // Side rails stop at the two landings. A solid low curb carries the
  // handrail contacts; each rise uses the same leading edge as its step.
  for(const k of sides){
    const x=mid+k*2.89
    for(let n=0;n<24;n++){
      const z=26-(n+.5)*10/24,h=(n+1)*rise/24
      add(x,h+.07,z,.22,.14,10/24,silver)
      if(n%4===0||n===23)add(x,h+.51,z,.05,.74,.05,black)
      add(x,h+.91,z,.068,.06,10/24,silver)
      if(n<23)add(x,h+.99333,z-5/24,.068,rise/24,.048,silver)
    }
    for(const plan of plans){
      const z=plan===p?23.5:18.5
      block(plan,x,climb(z+2.5),z,.22,3,5,null)
    }
  }
  p.features.push({id:'welcome',kind:'service',name:'Welcome desk',x:-24,z:33.8,to:[]})
  // Elliptical welcome counter around a structural column.
  block(p,-24,0,31.4,6,1.03,3,null,'furniture')
  block(p,-24,1.03,31.4,.66,head-1.03,.66,white)
  for(let n=0;n<18;n++){
    const u=(n+.5)/9-1
    add(-24+u*3,.46,31.4,1/3,.92,2.84*Math.sqrt(1-u*u),white)
    add(-24+u*3,.975,31.4,1/3,.11,3*Math.sqrt(1-u*u),silver)
  }
  // Lobby installation photo, Hammer Projects: Mike Cloud (2026).
  // https://hammer.ucla.edu/exhibitions/2026/hammer-projects-mike-cloud
  // Seat the lettering on the stepped ellipse, below the counter lip.
  const letters=['101101101111101','111100110100111','100100100100111',
    '111100100100111','111101101101111','1000111011101011000110001','111100110100111']
  let pen=-24-14.5*.058
  for(const glyph of letters){
    const cols=glyph.length/5
    for(let j=0;j<glyph.length;j++)if(glyph[j]==='1'){
      const x=pen+(j%cols)*.058,u=(Math.floor((x+27)*3)+.5)/9-1
      add(x,.655-Math.floor(j/cols)*.058,31.4+1.42*Math.sqrt(1-u*u)+.006,.057,.057,.014,black)
    }
    pen+=(cols+1)*.058
  }
  for(let i=0;i<6;i++){
    const x=-28.5+3.4*i
    add(x,head-.04,33,.09,.08,11,LANTERN)
    lights.push([x,head-.13,33])
  }
  for(const z of [12,17,22]){
    add(mid,head-.045,z,4,.09,.14,LANTERN)
    lights.push([mid,head-.17,z])
  }
  for(const x of [-25,-12]){
    for(const z of [1,6]){
      block(null,x,rise,z,2.5,.78,.94,null)
      add(x,rise+.74,z,2.5,.08,.94,oak)
      for(const k of sides){
        add(x+k,rise+.35,z,.08,.70,.8,black)
        const v=z+k*.98
        block(null,x,rise,v,2.3,.5,.43,null)
        add(x,rise+.46,v,2.3,.08,.43,oak)
        for(const a of sides)add(x+a*.88,rise+.21,v,.07,.42,.39,black)
        seats.push([x,v,k>0?Math.PI:0])
      }
    }
  }
  // Trees in square planting beds stand clear of the axial route, outside
  // the high bridge and the bench approaches. No procedural planting inside.
  for(const [x,z] of [[-25,-4],[-1,-21],[-12,-20]]){
    block(null,x,rise,z,2.4,.45,2.4,'#b2a08b')
    add(x,rise+.47,z,2.13,.04,2.13,'#5b503d')
    block(null,x,rise+.49,z,.34,3.9,.34,'#785f48')
    for(let k=0;k<7;k++){
      const a=k*Math.PI*2/7
      add(x+1.02*Math.cos(a),rise+4.65+.29*(k%3),z+1.02*Math.sin(a),
        2.02,1.84,1.77,['#637348','#728754','#536945'][k%3],a)
    }
  }
  // Fixed sidelight and facade glazing occupy the same line in plan.
  for(const [x,z,w,d] of [[west,(33+entry-1.5)/2,.035,entry-34.5],
    [west,(south+entry+1.5)/2,.035,south-entry-1.5],[(west-10)/2,south,-10-west,.035]]){
    obstacles.push([x,0,z,w,head,d])
    p.footprints.push({kind:'partition',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w/2,z+v*d/2])})
  }
  const court=[...garden.slice(0,3),[left,edge(garden,2,left)],[left,11],[right,11],
    [right,edge(garden,2,right)],...garden.slice(3)]
  const find=(plan,x,z)=>plan.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  const approach=(x,z)=>x>=west-4&&x<=west&&Math.abs(z-entry)<=2.2
  const paved=(x,z)=>approach(x,z)||!!find(p,x,z)||!!find(q,x,z)||inside(court,x,z)
  const datum=g=>g(dx,dz)+.08
  let floor,terrain,origin,last=0,opening=0
  // One centre for the visible frame, live map obstacle and swept contact.
  const leaves=sides.map(k=>{
    const obstacle=[track,0,entry+k*.75,leafDepth,3,1.5]
    obstacles.push(obstacle)
    return {k,obstacle}
  })
  function slide(){
    const player=G.player?.pos
    if(!origin||!player)return
    const [x,z]=local(player.x-origin.x,player.z-origin.z)
    const near=Math.abs(x-track)<3.2&&Math.abs(z-entry)<(opening>0?3.55:2.55)&&Math.abs(player.y-origin.y-floor)<3
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    last=now
    opening=Math.max(0,Math.min(1.5,opening+dt*(near?4.8:-2)))
    for(const leaf of leaves){
      const v=leaf.obstacle[2]=entry+leaf.k*(.75+opening)
      if(leaf.group)leaf.group.position.z=v
      const [X,Z]=world(track,v)
      if(leaf.hit)Object.assign(leaf.hit,{x:X+origin.x,z:Z+origin.z})
    }
  }
  function apron(g,x,z){
    const t=Math.max(0,Math.min(1,(west-x)/4))
    const sill=datum(g)
    const a=g(...world(west-4,entry-2.2)),b=g(...world(west-4,entry+2.2))
    const u=Math.max(0,Math.min(1,(z-entry+2.2)/4.4))
    // Match the a-c diagonal of each rendered one-metre quad exactly.
    const i=Math.min(3,Math.floor(4*(1-t))),f=4*(1-t)-i
    return sill+(a-sill)*t+(b-a)*(u*(1-i/4)-Math.min(u,f)/4)
  }
  function blockedAt(X,Z){
    const [x,z]=local(X,Z)
    if(x< -65||x>45||z< -38||z>42)return false
    const feet=climb(z)
    if(hits.some(([u,y,v,w,h,d])=>y<feet+1.8&&y+h>feet+.1&&Math.abs(x-u)<w/2&&Math.abs(z-v)<d/2))return true
    if(Math.abs(x-track)<=leafDepth/2&&leaves.some(l=>Math.abs(z-l.obstacle[2])<=.75))return true
    if(Math.abs(x-west)<.035&&z>=33&&z<=south&&Math.abs(z-entry)>=1.5)return true
    if(Math.abs(z-south)<.035&&x>=west&&x<=-10)return true
    return !paved(x,z)&&(inside(tower,x,z)||inside(shell,x,z)&&!inside(garden,x,z))
  }
  // Each facade segment owns one wall, with a real slot through its base
  // and through its collision envelope. Same splits for both sides of P1.
  function cuts(r,n,top){
    const a=r[n],b=r[(n+1)%r.length],vertical=r===tower&&n===3
    const A=vertical?a[1]:a[0],B=vertical?b[1]:b[0]
    const at=t=>vertical?[a[0]+(b[0]-a[0])*(t-A)/(B-A),t]:[t,edge(r,n,t)]
    const gap=vertical?[entry-1.5,entry+1.5]:[left,right]
    const glass=vertical||r===tower&&n===2
    const ticks=vertical?[33,...gap]:glass?[-10]:gap
    const points=[Math.min(A,B),...ticks,Math.max(A,B)]
    const rows=[]
    for(let k=1;k<points.length;k++){
      const l=points[k-1],h=points[k],u=(l+h)/2
      const band=glass&&(vertical?u>33:u< -10)
      const open=(!glass||vertical)&&u>gap[0]&&u<gap[1]
      if(!band&&!open){rows.push([at(l),at(h),-10,top,white]);continue}
      const low=glass?0:r===garden?rise:climb(at(u)[1])-.32
      rows.push([at(l),at(h),-10,low-thick,grey],[at(l),at(h),head+thick,top,white])
      if(band)rows.push([at(l),at(h),open?3:0,head,'glass'])
    }
    return rows
  }
  function faces(r,indices){
    const splitContact=i=>indices.includes(i)
    function each(base,top,fn){
      for(const n of indices)for(const [[x,z],[u,v],lo,hi,col] of cuts(r,n,top-base)){
        const w=Math.hypot(u-x,v-z),a=yaw-Math.atan2(v-z,u-x)
        fn((x+u)/2,(z+v)/2,w,a,lo,hi,col,n)
      }
    }
    const levels=new WeakMap(),datumFor=b=>levels.get(b)??b.base+.08
    return {splitContact,contacts(b,{ground,offset,solid,store}){
      levels.set(b,datum(ground))
      if(!store)return
      const y=datum(ground)
      each(y,b.eave,(x,z,w,a,lo,hi,col)=>{
        const [X,Z]=world(x,z)
        store.add(solid(X+offset.x,Z+offset.z,w/2,col==='glass'?.018:.065,a,
          offset.y+y+lo,offset.y+y+hi,'smooth',{noGrip:true}))
      })
    },drawElevation(b,k){
      if(!splitContact(k.i))return false
      if(k.i!==indices[0])return true
      const y=datumFor(b)
      each(y,k.top,(x,z,w,a,lo,hi,col)=>{
        const [X,Z]=world(x,z)
        if(col==='glass')panes.push([x,(lo+hi)/2,z,w,hi-lo,.035,a-yaw])
        else k.box(X,y+(lo+hi)/2,Z,w,hi-lo,.13,a,col)
      })
      if(r===tower)draw(b,k,y)
      return true
    }}
  }
  const outside=faces(shell,[8]),inner=faces(garden,[2]),front=faces(tower,[3,0,2])
  const wing={id:id+'-court',wall(){},roof(){return null},blockedAt,
    ...outside,innerRingArt:inner,interior(b,k){outside.contacts(b,k);inner.contacts(b,k)}}
  function draw(b,{parent,T,box,tri,quad},y){
    b.doors.push({...door,y})
    const pt=(x,h,z)=>{const [u,v]=world(x,z);return [u,y+h,v]}
    for(const [x,h,z,w,t,d,col,a] of pieces)box(...pt(x,h,z),w,t,d,yaw+a,col)
    const coords=court.map(([x,z])=>new T.Vector2(x,z))
    for(const face of T.ShapeUtils.triangulateShape(coords,[])){
      const [a,b,c]=face.map(i=>pt(court[i][0],rise,court[i][1]))
      tri(a,c,b,'#c7b6a0')
    }
    if(terrain){
      bindVisitSlab(terrain,parent,[cx,cz,c,s],[[west,-30,-south,-33],[-30,-10,-south,-26]])
      bindVisitSlab(terrain,parent,[cx,cz,c,s],[[left,right,-26,-11]])
      const at=(x,z)=>pt(x,apron(terrain,x,z)-y,z)
      for(let n=0;n<4;n++){
        const x=west-4+n
        quad(at(x,entry-2.2),at(x,entry+2.2),at(x+1,entry+2.2),at(x+1,entry-2.2),n%2?grey:'#b7b2aa')
      }
    }
    const root=new T.Group()
    root.position.set(cx,y,cz);root.rotation.y=yaw;parent.add(root)
    const geo=new T.BoxGeometry(),metal=new T.MeshStandardMaterial({color:black})
    const glass=new T.MeshStandardMaterial({color:0xbcd4d6,transparent:true,opacity:.21,depthWrite:false,roughness:.17})
    function mesh(group,x,h,z,w,t,d,a,mat){
      const obj=new T.Mesh(geo,mat)
      obj.position.set(x,h,z);obj.scale.set(w,t,d);obj.rotation.y=a
      obj.userData.glass=mat===glass;obj.userData.lightSource=false
      group.add(obj)
    }
    for(const [x,h,z,w,t,d,a] of panes){
      mesh(root,x,h,z,w,t,d,a,glass)
      const count=Math.ceil(w/2.3)
      for(let k=0;k<count;k++){
        const u=w*((k+.5)/count-.5)
        if(t>7)mesh(root,x+u*Math.cos(a),h,z-u*Math.sin(a),.049,t,.085,a,metal)
      }
    }
    panes.length=0
    for(const leaf of leaves){
      const group=leaf.group=new T.Group()
      group.position.set(track,0,leaf.obstacle[2]);root.add(group)
      mesh(group,0,1.5,0,.034,2.88,1.38,0,glass)
      for(const k of sides){
        mesh(group,0,1.5,k*.72,leafDepth,3,.06,0,metal)
        mesh(group,0,1.5+k*1.47,0,leafDepth,.06,1.38,0,metal)
      }
    }
    for(let i=0;i<lights.length;i++){
      const lamp=new T.PointLight(0xfff5e2,24,13,2)
      lamp.position.set(...lights[i]);lamp.userData.lightSource=true;root.add(lamp)
    }
    geo.addEventListener('dispose',()=>{
      metal.dispose();glass.dispose()
      for(const leaf of leaves)if(leaf.group?.parent===root)leaf.group=null
    })
    if(origin)for(const [x,z,a] of seats)addBench(parent,new T.Matrix4().makeRotationY(yaw+a)
      .scale(new T.Vector3(2.3/2.78,.5/.52,1)).setPosition(...pt(x,rise,z)),origin)
  }
  return {id,name,plans,door,wing,entryId:id+'-wilshire',approach:5,pitch:-.1,
    ...front,blockedAt,paved,tickEntry:slide,wall(){},roof(){return null},
    components:[{id:'wilshire-glass',lightSource:false,glass:true},...lights.map(([x,h,z],n)=>({
      id:'linear-'+n,lightSource:true,glass:false,light:{kind:'lamp',color:'#fff5e2',
        position:[world(x,z)[0],h,world(x,z)[1]],floorId:z<21?'2':'1',control:'always',groupId:id}}))],
    mapAt(X,Z,height){
      if(floor==null)return
      const [x,z]=local(X,Z),plan=z>21?p:q,r=find(plan,x,z)
      if(!r||x<=track||plan===q&&z<=edge(garden,2,x)||height-.08<climb(z)-.45||height-.08>climb(z)+3)return
      return {id:plan.id,name,plans,room:r.name,obstacles,x,z,planAngle:-yaw,outline:true}
    },
    walkAt(X,Z){
      if(!terrain)return
      const [x,z]=local(X,Z)
      if(approach(x,z))return apron(terrain,x,z)
      if(paved(x,z))return floor+climb(z)
    },
    interior(b,k){
      const {ground,store,solid,offset}=k
      terrain=ground;floor=datum(ground);origin=offset
      if(!store)return
      front.contacts(b,k)
      const y=offset.y+floor
      function hit(x,z,w,d,lo,hi,a,kind='smooth',more={noGrip:true}){
        const [u,v]=world(x,z)
        return store.add(solid(offset.x+u,offset.z+v,w/2,d/2,yaw+a,y+lo,y+hi,kind,more))
      }
      const at=(X,Z)=>local(X-offset.x,Z-offset.z)
      for(const [x,h,z,w,t,d,a] of hits)hit(x,z,w,d,h,h+t,a)
      for(const [x,z,w,d,h] of decks)hit(x,z,w,d,h-thick,h,0,'roof')
      hit(west-2,entry,4,4.4,-Infinity,0,0,'roof',{sampleTop:(X,Z)=>offset.y+apron(ground,...at(X,Z))})
      hit(mid,21,6,10,-thick,rise,0,'roof',{sampleTop:(X,Z)=>y+climb(at(X,Z)[1])})
      // solids.near rejects footprint points by world X/Z before rotation.
      // Bound the same vertices used for triangulation, including the reveal.
      const points=court.map(([x,z])=>world(x,z))
      const xs=points.map(p=>p[0]),zs=points.map(p=>p[1])
      const l=Math.min(...xs),r=Math.max(...xs),n=Math.min(...zs),s=Math.max(...zs)
      store.add(solid(offset.x+(l+r)/2,offset.z+(n+s)/2,(r-l)/2,(s-n)/2,0,
        y+rise-thick,y+rise,'roof',{footprint:(X,Z)=>inside(court,...at(X,Z))}))
      for(const leaf of leaves)leaf.hit=hit(track,leaf.obstacle[2],leafDepth,1.5,0,3,0,
        'smooth',{noGrip:true,sweepRadius:2.6})
    }}
}
