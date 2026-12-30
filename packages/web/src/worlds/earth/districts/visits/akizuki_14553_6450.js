// map-ref: 秋月電子通商 · 野水ビル 1-8-3 Sotokanda, Akihabara.
// https://akizukidenshi.com/catalog/pages/akiba.aspx
// https://akizukidenshi.com/img/contents/akiba/akiba_map_1F.jpg
// https://akizukidenshi.com/img/contents/akiba/akiba_map_2F.jpg
// https://knthz.blog.fc2.com/blog-date-202307.html (separate street stair)
// https://www.office-navi.jp/building/02014181/ (front and six levels)
// OFM 20261220_080001_pt. Estimated bays, racks and stair section.
// Open trading hours. No cut through the ground shop to the common stair.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
import {placeLanguage} from '../../../../i18n.js'

// Operator's Akihabara guide requires returning outside between sales floors.
// https://akizukidenshi.com/catalog/pages/store_receive.aspx (2F collection)
const label=(en,ja,es,zh)=>placeLanguage==='ja'?ja:placeLanguage==='es'?es:placeLanguage==='zh'?zh:en
import {LANTERN} from '../../../../characters/look/palette.js'

const id='akizuki-nomizu',name='秋月電子通商 · Akizuki Denshi'
export function apply(data,frame,key,i,j){
  if(i!==14553||j!==6450)return
  const marks=[[333,2633],[319,2632],[330,2669],[319,2668],[317,2664]].map(([x,z])=>
    [(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span])
  let found
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim[0]
    if(r.length!==6)continue
    const [a,b,...rest]=marks.map(([x,z])=>r.findIndex(([u,v])=>Math.hypot(u-x,v-z)<.24))
    if([a,b,...rest].includes(-1))continue
    const edge=(a+1)%6===b?a:(b+1)%6===a?b:-1
    if(found||edge<0||h.rim.length!==1||h.lift||h.part||h.tiered||h.authored||h.protected||
      h.edited||h.profile||h.model||h.campusArt||!h.unknown)return
    found={h,r,a,b,edge}
  }
  if(!found)return
  const {h,r,a,b,edge}=found
  const art=shop(r[a],r[b],edge,r)
  if(!art)return
  Object.assign(h,handmade,{name,campusArt:art,anchor:art.door,levels:6,height:19.2,
    unknown:false,shape:'flat',pitched:false,colour:'#aaa69b'})
}

function shop([X,Z],[U,V],edge,ring){
  const width=Math.hypot(U-X,V-Z)
  if(width<6.55||width>7.1)return
  const yaw=Math.atan2(Z-V,U-X),c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(u,v)=>[c*(u-X)-s*(v-Z),s*(u-X)+c*(v-Z)]
  function entry(x,length,key,primary){
    const [u,v]=world(x,0)
    return {id:id+key,x:u,z:v,normal:yaw,length,primary}
  }
  const shopX=2.42,stairX=5.2
  const door=entry(shopX,3.84,'-shop',true),side=entry(stairX,1.48,'-stair',false)
  const sill=d=>[d===door?shopX:stairX,0,d.length,0]
  const rise=3.2,run=5.04,start=1.16,end=start+run,back=7.86
  const turn=(end+back)/2,opening=back-end
  const cream='#ede6d5',ink='#353639',yellow='#ffdf41',red='#bb3539',steel='#929a9e'
  const pieces=[],hits=[],decks=[],lights=[],obstacles=[]
  const add=(...args)=>pieces.push(args)
  const plans=[0,rise].map((y,n)=>({id:String(n+1),floorLabel:(n+1)+'F',building:id,
    revision:3,estimated:true,partial:true,trainingEligible:false,y,
    source:'https://akizukidenshi.com/catalog/pages/akiba.aspx',obstacles,
    rooms:[{id:'sales'+n,name:n?label('Parts and pickup','部品・商品受取','Piezas y recogida','零件与取货'):
        label('Components and checkout','電子部品・会計','Componentes y caja','电子元件与结账'),
      x:.5,z:-14,w:3.84,d:14,kind:'hall'},
      {id:'stair'+n,name:label('Nomizu stairs','野水ビル階段','Escalera de Nomizu','野水大厦楼梯'),x:4.46,z:-back,w:1.48,d:back,kind:'stairs'}],
    doors:n?[[4.4,-turn,0,opening]]:[sill(door),sill(side)],
    features:[{id:'stair'+n,kind:'stairs',connectionId:id+'-staircase',
      x:stairX,z:n?-turn:-(start+run/4),name:n?
        label('Down to street','1階・屋外へ','Bajar a la calle','下楼至街道'):
        label('2F pickup','2階受取へ','Recogida en 2.ª planta','上二楼取货'),to:[n?'1':'2']}],
    windows:[],stairs:[],lifts:[],screens:[],cuts:[],furniture:[],footprints:[]}))
  const [lo,hi]=plans
  // Keep the threshold strip inside the upper sales room on M.
  hi.rooms[0].visitRings=[[[.5,-14],[4.34,-14],[4.34,-back],[4.46,-back],[4.46,-end],[4.34,-end],[4.34,0],[.5,0]]]
  hi.rooms[0].w=3.96
  for(const d of [door,side])lo.features.push({kind:'exit',id:d.id,publicEntry:true,outdoors:true,
    name:d===door?
      label('Exit, then left for 2F','2階へは店を出て左','Salir y girar a la izquierda para subir','出店左转上二楼'):
      label('Exit, then right for shop','1階売場は外に出て右','Salir a la derecha para la tienda','出门右转至一楼卖场'),x:sill(d)[0],z:0,to:[]})
  function block(plan,x,y,z,w,h,d,col,partition=false){
    if(col)add(x,y+h/2,z,w,h,d,col)
    const hit=[x,y,z,w,h,d]
    hits.push(hit);obstacles.push(hit)
    // The checkout, lookup desk and racks are fixtures. The common
    // stair divider is a wall. Draw each exactly once on both maps.
    if(plan&&!partition)plan.furniture.push([x,z,w,d])
    else if(plan)plan.footprints.push({kind:'partition',points:[[-1,-1],[1,-1],[1,1],[-1,1]]
      .map(([a,b])=>[x+a*w/2,z+b*d/2])})
  }
  function slab(x,y,z,w,d,t=.14){
    add(x,y-t/2,z,w,t,d,cream)
    decks.push([x,y,z,w,d,t])
  }
  slab(3.22,0,-3.93,5.44,7.86,.21)
  slab(2.42,0,-10.93,3.84,6.14,.21)
  slab(2.42,rise,-7,3.84,14)
  slab(5.14,rise,-turn,1.6,opening)
  slab(3.22,2*rise,-3.93,5.44,7.86)
  slab(2.42,2*rise,-10.93,3.84,6.14)
  for(const p of plans){
    const y=p.y
    block(null,.44,y,-7,.12,rise,14,cream)
    block(null,2.42,y,-14.06,3.84,rise,.12,cream)
    block(null,6,y,-3.93,.12,rise,7.86,cream)
    block(null,5.2,y,-7.92,1.48,rise,.12,cream)
    if(y){
      // Both sides of the only interior crossing. Stop the plan and
      // solid returns at exactly the same landing edges.
      block(hi,4.4,y,-end/2,.12,rise,end,cream,true)
      block(hi,4.4,y,-(14+back)/2,.12,rise,14-back,cream,true)
    }else block(lo,4.4,0,-7,.12,rise,14,cream,true)
    for(const z of [-2.2,-6.9,-11.6]){
      add(2.42,y+2.99,z,.24,.1,2.1,LANTERN)
      lights.push([2.42,y+2.94,z,p.id])
    }
  }
  // The operators' separate street stair. Interpolate the existing
  // rail centre at all eighteen tread midpoints, retaining its wall side.
  const count=18,pitch=run/count,step=rise/count,railX=5.875,railW=.13
  const railY=t=>.83+step*(t+.5),railZ=t=>-start-t*pitch
  const railH=.07
  const railContacts=[]
  for(let i=0;i<count;i++){
    const z=railZ(i+.5),y=step*(i+1)
    slab(5.2,y,z,1.48,pitch,.19)
    add(5.2,y+.004,z+.11,1.45,.008,.042,'#625e52')
    // Vertical envelopes per half-tread bound the pitched prism. Keep
    // the plan footprint once per tread and all contacts out of the aisle.
    const p=i<count/2?lo:hi,l=railX-railW/2,r=railX+railW/2
    p.footprints.push({kind:'partition',points:[[l,railZ(i)],[r,railZ(i)],
      [r,railZ(i+1)],[l,railZ(i+1)]]})
    const cap=railH/2
    for(const t of [i,i+.5]){
      const bounds=[railX,railY(t)-cap,railZ(t+.25),railW,step/2+2*cap,pitch/2]
      railContacts.push(bounds);obstacles.push(bounds)
    }
    if(i%3===0){
      // Keep each existing support under its original midpoint.
      const lug=[5.9,y+.68,z,.08,.15,.055]
      add(lug[0],lug[1]+lug[4]/2,z,lug[3],lug[4],lug[5],ink)
      railContacts.push(lug);obstacles.push(lug)
    }
  }
  for(const [y,z] of [[2.69,-1.5],[5.97,-6.95]]){
    add(5.2,y,z,.77,.075,.16,LANTERN)
    lights.push([5.2,y-.04,z,y<3?'1':'2'])
  }
  // The official diagrams have the street on the right. Keep the
  // register on the east return and the search terminal across the aisle.
  function rack(p,x,z,len,sign){
    const y=p.y
    block(p,x,y,z,.38,1.92,len,steel)
    const n=Math.max(1,Math.floor(len/.44))
    for(let j=0;j<n;j++)for(let k=0;k<5;k++){
      const a=z+len*((j+.5)/n-.5),b=y+.28+k*.345
      add(x+sign*.178,b,a,.042,.28,len/n-.035,[ink,'#657680','#667f88'][k%3])
      add(x+sign*.201,b-.07,a,.014,.078,len/n*.64,(k+j)%4?cream:yellow)
    }
  }
  for(const p of plans){
    const y=p.y
    rack(p,.69,-9,9.7,1)
    rack(p,4.15,-11,5.6,-1)
    rack(p,4.15,-4.85,2.2,-1)
    for(const z of [-9.55,-12.12])rack(p,2.42,z,1.48,1)
  }
  // The upper register is transverse at the street end of the sales
  // floor. Keep pickup on the same counter, with a single approach pin.
  function register(p,x,z,across,title){
    const y=p.y
    function part(lift,depth,len,h,t,col){
      block(null,x+(across?0:depth),y+lift,z-(across?depth:0),
        across?len:t,h,across?t:len,col)
    }
    const length=across?1.68:2.66
    block(p,x,y,z,across?length:.56,1.02,across ? .56 : length,'#707271')
    part(1.02,0,.52,.06,.34,steel)
    part(1.08,0,.09,.13,.08,ink)
    part(1.21,0,.49,.28,.07,ink)
    part(1.24,.042,.43,.22,.014,'#8cbab6')
    part(1.02,.192,.32,.045,.115,ink)
    p.features.push({id:'counter'+p.id,name:title,kind:'service',
      x:x+(across?0:.96),z:z-(across ? .96 : 0),to:[]})
  }
  register(lo,.78,-2.03,false,label('Checkout','精算レジ','Caja','收银台'))
  register(hi,2.42,-.39,true,label('Checkout and pickup','会計・商品受取','Caja y recogida','结账与取货'))
  // Customer PC on the side opposite checkout. All components lie
  // inside the worktop footprint. The pin is in the clear aisle.
  const pcX=4.04,pcZ=-2.45
  block(lo,pcX,0,pcZ,.60,.92,.84,steel)
  block(null,pcX,.92,pcZ,.19,.055,.48,ink)
  block(null,pcX,.975,pcZ,.06,.14,.09,ink)
  block(null,pcX,1.115,pcZ,.08,.38,.64,ink)
  block(null,pcX-.046,1.145,pcZ,.012,.32,.58,'#8aaabc')
  block(null,pcX-.19,.92,pcZ,.16,.032,.46,ink)
  for(let i=0;i<3;i++)add(pcX-.23+i*.04,.956,pcZ,.024,.008,.41,steel)
  lo.features.push({kind:'service',id:'stock',name:label('Stock lookup','お客様用PC','Consulta de existencias','库存查询'),
    x:pcX-.96,z:pcZ,to:[]})
  // Single opening-hours elevation. The street stair has its own jamb.
  for(const [a,b] of [[0,.5],[5.94,width]])add((a+b)/2,1.37,0,b-a,2.74,.18,ink)
  block(null,4.4,0,.065,.12,2.72,.13,steel)
  // Reuse the existing valance, trading sign and canopy. No second
  // elevation. Maintain headroom under the narrow front lip.
  const hood=[2.4,2.64,.43,4.66,.12,.88]
  const fascia=[width/2,2.98,.02,width,.48,.26]
  const valance=Array.from({length:14},(_,i)=>[.26+i*.33,2.51,.825,.312,.15,.08])
  add(...fascia,red)
  add(...hood,yellow)
  valance.forEach((v,i)=>add(...v,i%2?yellow:'#facc33'))
  for(let n=0;n<5;n++){
    const y=3.22+n*3.18
    add(width/2,y+1.59,0,width,3.18,.2,'#b5afa3')
    for(let i=0;i<4;i++){
      const x=width*(i+.5)/4
      add(x,y+1.54,.119,width/4-.15,1.68,.05,ink)
      add(x,y+1.54,.154,width/4-.24,1.54,.024,'#4b626a')
      add(x,y+1.54,.18,.042,1.54,.035,steel)
    }
  }
  hits.push([width/2,2.74,0,width,16.38,.22])
  let floor,ground
  const climb=z=>rise*Math.max(0,Math.min(count,Math.ceil(count*(-z-start)/run)))/count
  const onStep=(x,z)=>x>=4.46&&x<=5.94&&z<=0&&z>=-back
  const lower=(x,z)=>x>=.5&&x<=4.34&&z<=0&&z>=-14
  const apron=[]
  function ramp(x,z){
    for(const [l,r,a,b] of apron)if(x>=l&&x<=r){
      const f=(x-l)/(r-l),t=z/1.45
      return floor+(a-floor)*Math.max(0,t-f)+(b-floor)*Math.min(t,f)
    }
  }
  function walkAt(u,v){
    if(floor==null)return
    const [x,z]=local(u,v)
    if(z>0&&z<=1.45)return ramp(x,z)
    if(onStep(x,z))return floor+climb(z)
    if(lower(x,z))return floor
  }
  function blockedAt(u,v){
    const [x,z]=local(u,v)
    if(x< -1||x>width+1||z>0||z< -19)return false
    let inside=false
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i],[m,n]=ring[j]
      if((b>v)!==(n>v)&&u<a+(v-b)*(m-a)/(n-b))inside=!inside
    }
    if(!inside)return false
    if(onStep(x,z)||lower(x,z)||x>4.34&&x<4.46&&z<=-end&&z>=-back)return false
    return true
  }
  return {id,name,door,entryId:door.id,edgeHall:true,plans,approach:2.45,pitch:-.06,
    walkAt,blockedAt,paved:(u,v)=>walkAt(u,v)!=null,
    wall(){},roof(){return false},
    components:lights.map(([x,y,z,floorId],i)=>({id:'tube'+i,lightSource:true,glass:false,
      light:{kind:'lamp',position:[world(x,z)[0],y,world(x,z)[1]],floorId,color:'#fff5df',control:'always',groupId:id}})),
    mapAt(u,v,y){
      if(floor==null)return
      const [x,z]=local(u,v),h=y+ground(door.x,door.z)-floor
      // Split the flight after nine treads, as in the rail outlines.
      const stair=onStep(x,z),p=(stair?climb(z)>rise/2:h>=rise/2)?hi:lo
      if(z>=0||!Number.isFinite(h)||Math.abs(h-(stair?climb(z):p.y))>1.24)return
      if(!stair&&!lower(x,z)&&!(p===hi&&x>=4.34&&x<=4.46&&z<=-end&&z>=-back))return
      return {name,building:id,plans,id:p.id,x,z,room:p.rooms[stair?1:0].name,
        obstacles,outline:true,planAngle:-yaw,partial:true,trainingEligible:false}
    },
    splitContact(i,wall){
      if(i!==edge)return false
      wall(X,Z,...world(.5,0));wall(...world(5.94,0),U,V)
      return true
    },
    interior(b,{ground:g,parent,store,solid,offset,tri}){
      ground=g;floor=b.base+.08
      bindVisitSlab(g,parent,[X,Z,c,s],[[.5,5.94,0,7.86],[.5,4.34,7.86,14]])
      apron.length=0
      const sample=(x,t)=>g(...world(x,t))+.035
      // Both portals share the outside pavement. Fill the former
      // 120 mm break in mesh, foot sampler and contacts past the jamb.
      // Leave the two indoor rooms separate, with no outdoor map.
      for(const [a,b] of [[.5,4.34],[4.34,4.46],[4.46,5.94]]){
        const n=Math.ceil((b-a)/.45)
        for(let i=0;i<n;i++){
          const l=a+(b-a)*i/n,r=a+(b-a)*(i+1)/n
          const A=sample(l,1.45),B=sample(r,1.45)
          apron.push([l,r,A,B])
          const pt=(x,y,z)=>{const [u,v]=world(x,z);return [u,y,v]}
          const L=pt(l,floor,0),R=pt(r,floor,0),P=pt(l,A,1.45),Q=pt(r,B,1.45)
          tri(L,P,Q,'#b4afa7');tri(L,Q,R,'#b4afa7')
          if(store){
            const [u,v]=world((l+r)/2,.725)
            store.add(solid(offset.x+u,offset.z+v,(r-l)/2,.725,yaw,
              offset.y+Math.min(floor,A,B)-.17,offset.y+Math.max(floor,A,B),'roof',{
                sampleTop:(m,n)=>offset.y+(ramp(...local(m-offset.x,n-offset.z))??floor)}))
          }
        }
      }
      if(!store)return
      const hit=(x,y,z,w,h,d,kind)=>{
        const [u,v]=world(x,z)
        store.add(solid(offset.x+u,offset.z+v,w/2,d/2,yaw,offset.y+floor+y,offset.y+floor+y+h,kind))
      }
      for(const row of hits)hit(...row,'smooth')
      function fitting(x,y,z,w,h,d){
        const [u,v]=world(x,z)
        store.add(solid(offset.x+u,offset.z+v,w/2,d/2,yaw,
          offset.y+floor+y,offset.y+floor+y+h,'smooth',{noGrip:true}))
      }
      for(const bounds of railContacts)fitting(...bounds)
      for(const [x,y,z,w,h,d] of [hood,fascia,...valance])fitting(x,y-h/2,z,w,h,d)
      for(const [x,y,z,w,d,t] of decks)hit(x,y-t,z,w,t,d,'roof')
    },
    drawElevation(b,{i,parent,box,T,base}){
      if(i!==edge)return false
      const y=base+.08
      b.doors.push({...door,y},{...side,y})
      for(const [x,h,z,w,t,d,col] of pieces){
        const [u,v]=world(x,z)
        box(u,y+h,v,w,t,d,yaw,col)
      }
      const root=new T.Group()
      root.position.set(X,y,Z);root.rotation.y=yaw;parent.add(root)
      const rail=new T.Mesh(new T.BoxGeometry(railW,railH,run),
        new T.MeshStandardMaterial({color:steel,roughness:.52,metalness:.3}))
      rail.position.set(railX,railY(count/2),railZ(count/2))
      // Shear the profile so both ends finish at the actual tread limits.
      const vertices=rail.geometry.attributes.position
      for(let j=0;j<vertices.count;j++)vertices.setY(j,vertices.getY(j)-vertices.getZ(j)*rise/run)
      vertices.needsUpdate=true
      rail.geometry.computeVertexNormals()
      root.add(rail)
      const canvas=document.createElement('canvas')
      canvas.width=768;canvas.height=80
      const ctx=canvas.getContext('2d')
      ctx.fillStyle=red;ctx.fillRect(0,0,768,80)
      ctx.fillStyle='#ffffff';ctx.font='bold 56px sans-serif';ctx.fillText('秋月電子通商',36,62)
      // Centre the existing upper-floor direction over the actual
      // independent common entrance even if the source span changes.
      const signW=width-.06
      ctx.fillStyle=yellow;ctx.textAlign='center'
      ctx.fillText('2F ↑',canvas.width*(.5+(stairX-width/2)/signW),62,
        canvas.width*side.length/signW)
      const map=new T.CanvasTexture(canvas),mat=new T.MeshBasicMaterial({map})
      const sign=new T.Mesh(new T.PlaneGeometry(signW,.47),mat)
      sign.position.set(width/2,2.98,.161);root.add(sign)
      for(const [x,h,z] of lights){
        const lamp=new T.PointLight(0xfff5df,11,5,2)
        lamp.position.set(x,h,z);root.add(lamp)
      }
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,[{x:hood[0],z:hood[2],w:hood[3],t:hood[5],
        bottom:0,top:hood[1]+hood[4]/2},{x:2.42,z:-7,w:3.84,t:14,bottom:-.2,top:6.4},
        {x:5.14,z:-3.93,w:1.6,t:7.86,bottom:-.2,top:6.4}])
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release);covers.delete(root)
        for(const child of root.children)if(child.isLight)child.dispose?.()
        rail.geometry.dispose();rail.material.dispose()
        map.dispose();mat.dispose()
      })
      return true
    }}
}
