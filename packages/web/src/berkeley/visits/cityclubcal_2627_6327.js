// map-ref: cityclubcal-durant-2315
// Berkeley City Club (1930), 2315 Durant Ave. Julia Morgan's First Floor
// Plan, Avery/GSAPP https://www.jstor.org/stable/community.16515420
// Gandhi, Spring 2024 fig 4.1, first floor plan and fig 2.9 entry detail:
// https://escholarship.org/content/qt7tz9m86d/qt7tz9m86d_noSplash_b6532cdc03ac82f8e752d0fcc7bf357e.pdf
// Historical facade, night approach and arched hall photo descriptions:
// https://visit-berkeley.s3.us-west-1.amazonaws.com/CMS/files/Berkeley-Visitors-Guide-23_24_accessible.pdf#page=16
// https://www.berkeleyandbeyond2.com/berkeley-hotels/?print=pdf#page=2
// https://www.loc.gov/item/ca3690/
// https://www.berkeleycityclub.com/notice-of-accessibility
// https://centralworks.org/boxoffice/
// https://www.labrujatangoberkeley.com/parking/
// West bell entry and registration route. Accessible main entrance listed
// as in progress. Grade, internal link, bay centres, automated leaf travel,
// treads, furniture and fixtures are estimates. No claim of as-built access.
// Preserve two courts. Upper tower outside this fit. Guest rooms, stairs,
// elevators, event spaces and pool remain outside this public floor.
// OpenFreeMap 20261220_080001_pt 14/2627/6327, OSM contributors, 4096 grid.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {bindVisitSlab} from '../terrain.js'
import {LANTERN} from '../../characters/look/palette.js'
function inside(x,z,ring){
  let yes=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[u,v]=ring[j]
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes
  }
  return yes
}
const id='cityclubcal',name='Berkeley City Club'
const source='https://www.berkeleycityclub.com/notice-of-accessibility'
const W=7.42,D=10,H=4.62,A=7,west=-10.55,recess=1.35
const oak='#694332',fir='#98653c',coal='#352a28',brick='#a55338',cream='#ead7ad',stone='#c2ad89',iron='#403932'
const ref=[[2785,1674],[2804,1671],[2803,1665],[2801,1663],[2800,1655],[2802,1653],[2808,1652],[2811,1653],[2811,1665],[2854,1659],[2863,1715],[2866,1715],[2869,1733],[2826,1740],[2827,1748],[2795,1753],[2795,1750],[2772,1754],[2768,1730],[2773,1729],[2771,1720],[2770,1720],[2766,1697],[2789,1693]]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const point=([x,z])=>[(i+x/4096-frame.ox)*frame.span,(j+z/4096-frame.oz)*frame.span]
  const corners=ref.map(point),matches=[]
  for(const cell of data.cells.values())for(const b of cell.houses){
    const r=b.rim?.[0]
    if(r?.length!==24||b.rim.length!==3)continue
    const ix=corners.map(([a,v])=>r.findIndex(([x,z])=>Math.hypot(x-a,z-v)<.2))
    if(ix.includes(-1))continue
    const step=(ix[1]+24-ix[0])%24
    if((step===1||step===23)&&ix.every((n,k)=>n===(ix[0]+step*k)%24))matches.push({cell,b,r,ix,step})
  }
  if(matches.length!==1)return
  const [{cell,b,r,ix,step}]=matches
  if(b.authored||b.protected||b.model||b.part||b.campusArt||b.lift||b.profile||b.residence||b.tiered)return
  const edge=n=>ix[step===1?n:n+1],front=edge(14),streetEdges=new Set([front,edge(16)])
  const [a,v]=r[ix[15]],[u,t]=r[ix[14]],angle=Math.atan2(v-t,u-a)
  const c=Math.cos(angle),s=Math.sin(angle),X=(a+u)/2,Z=(v+t)/2
  const art={wall(){}}
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const rings=b.rim.map(r=>r.map(p=>local(...p)))
  const holes=rings.slice(1)
  const within=(x,z)=>inside(x,z,rings[0])&&!holes.some(r=>inside(x,z,r))
  const door={id:id+'-durant',x:X,z:Z,normal:angle,length:1.7,primary:true,thresholdDepth:2.66}
  const rooms=[{id:'reception',name:'Lobby',kind:'hall',x:-W,z:-D,w:2*W,d:D},
    {id:'west',name:'West vestibule',kind:'hall',x:-12.8,z:-D,w:12.8-W,d:D-recess}]
  const locate=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d+.00001)
  const portals=[[0,0],[west,-recess]]
  const features=portals.map(([x,z],n)=>({id:n?'west-bell':door.id,kind:'exit',publicEntry:true,
    outdoors:true,name:n?'West entrance':'Durant Avenue',x,z,to:[]}))
  features.push({kind:'service',name:'Registration',x:4.44,z:-6.45,to:[]})
  const fixed=[],footprints=[],parts=[],blocks=[]
  const plans=[{id:'1',building:id,floorLabel:'1',y:0,estimated:true,partial:true,revision:1,source,
    rooms,features,doors:[[0,0,1.7,0],[west,-recess,1.7,0],[-W,-5.015,0,2.89]],windows:[],footprints,obstacles:fixed,furniture:[]}]
  function add(x,z,y,w,t,h,color,hit=false){
    const p={x,z,y,w,t,h,color}
    parts.push(p)
    if(!hit)return
    blocks.push(p)
    if(y-h/2>2.6||y+h/2<=.01)return
    for(const r of rooms){
      const left=Math.max(r.x,x-w/2),right=Math.min(r.x+r.w,x+w/2),near=Math.min(r.z+r.d,z+t/2),far=Math.max(r.z,z-t/2)
      if(left>=right||near<=far)continue
      fixed.push([(left+right)/2,y-h/2,(near+far)/2,right-left,h,near-far])
      footprints.push({kind:h>2?'partition':'furniture',points:[[left,far],[right,far],[right,near],[left,near]]})
    }
  }
  const signs=[-1,1],lamps=[],seats=[[-4.65,-9.37],[4.6,-.64]]
  for(const r of rooms){
    const x=r.x+r.w/2,z=r.z+r.d/2
    add(x,z,-.21,r.w,r.d,.42,'#ad7759',true)
    add(x,z,H+.1,r.w,r.d,.2,cream,true)
    for(let n=1;n<r.w/.62;n++)add(r.x+n*.62,z,.002,.012,r.d,.004,'#82523b')
    for(let n=1;n<r.d/.62;n++)add(x,r.z+n*.62,.002,r.w,.012,.004,'#82523b')
  }
  const wall=(x,z,w,d,col)=>add(x,z,H/2,w,d,H,col,true)
  wall(-2.69,-D,20.22,.22,stone)
  wall(W,-5,.24,10,stone)
  wall(-12.8,-5.675,.22,D-recess,stone)
  wall(-W,-2.46,.28,2.22,cream)
  wall(-W,-8.23,.28,3.54,cream)
  const arch=(x,z,rise,radius,depth,col)=>{
    for(let n=0;n<28;n++){
      const a=Math.PI*(n+.5)/28
      add(x+radius*Math.cos(a),z,rise+radius*Math.sin(a),.196,depth,.196,n%3?col:cream)
    }
  }
  for(const [x,z] of portals){
    const main=x===0,L=main?-7.64:-18.47,R=main?7.64:-W
    for(const [lo,hi] of [[L,x-.85],[x+.85,R]]){
      add((lo+hi)/2,z,H/2,hi-lo,.24,H,stone,true)
      add((lo+hi)/2,z,-.85,hi-lo,.25,1.7,stone)
    }
    add(x,z,(H+2.7)/2,1.7,.24,H-2.7,cream,true)
    add((L+R)/2,z,H+.14,R-L,.55,.28,cream)
    for(const k of signs){
      for(let n=0;n<3;n++){
        const off=1+n*.195
        add(x+k*off,z+.16,1.22,.17,.3,2.44,n%2?stone:cream,true)
        add(x+k*off,z+.18,2.5,.21,.39,.18,fir)
        add(x+k*off,z+.18,.16,.21,.39,.32,stone)
      }
      add(x+k*1.84,z+.2,2.29,.12,.26,.61,iron)
      add(x+k*1.84,z+.39,2.27,.22,.22,.39,LANTERN)
      lamps.push([x+k*1.84,2.25,z+.57])
    }
    for(const r of [1,1.2,1.4])arch(x,z+.22,2.58,r,.23,stone)
    add(x,z+.12,2.78,1.73,.21,.15,oak)
    // Stained fanlight below the carved concentric arch.
    for(let n=-10;n<=10;n++){
      const height=Math.sqrt(.86**2-(n*.079)**2)-.27
      if(height>0)add(x+n*.079,z+.145,2.85+height/2,.076,.057,height,n%3?'#64583b':'#38544b')
    }
  }
  for(const x of [-5.54,-3,3,5.54,-14.22,-16.62]){
    const z=x< -W?-recess:0
    add(x,z+.14,2.07,1.32,.09,2.41,oak)
    add(x,z+.202,2.07,1.15,.06,2.26,'#465359')
    arch(x,z+.17,3.2,.65,.19,cream)
    for(const k of [-1,0,1])add(x+k*.36,z+.25,2.08,.044,.05,2.27,iron)
    add(x,z+.22,.83,1.61,.41,.14,cream)
  }
  add(west+1.77,-recess+.19,1.2,.16,.19,.27,fir)
  add(west+1.77,-recess+.31,1.19,.065,.06,.065,cream)
  for(const z of [-2.28,-6.83]){
    for(const x of [-6.94,-2.28,2.28,6.94]){
      add(x,z,1.35,.32,.36,2.7,cream,true)
      add(x,z,2.65,.57,.55,.26,stone)
      add(x,z,.19,.55,.55,.38,stone,true)
    }
    for(const x of [-4.6,0,4.6]){
      for(let n=0;n<32;n++){
        const a=Math.PI*(n+.5)/32
        add(x+2.3*Math.cos(a),z,2.73+1.79*Math.sin(a),.23,.32,.19,cream)
      }
    }
  }
  for(const [x,z] of [[0,-4.53],[4.6,-4.53],[-4.6,-4.53],[west,-5.6]]){
    add(x,z,4,.04,.04,1.24,iron)
    add(x,z,3.37,.54,.54,.08,iron)
    add(x,z,3.12,.39,.39,.44,LANTERN)
    add(x,z,2.89,.49,.49,.07,iron)
    lamps.push([x,2.78,z])
  }
  add(4.7,-8.72,.51,3.94,2.3,1.02,oak,true)
  add(4.7,-8.72,1.07,4.07,2.38,.11,cream,true)
  for(let n=0;n<12;n++)add(2.9+n*.32,-7.545,.5,.207,.056,.74,fir)
  add(5.48,-7.92,1.23,.11,.09,.24,coal)
  add(5.48,-7.92,1.45,.61,.12,.38,coal)
  for(const [x,z] of seats){
    add(x,z,.24,2.68,.62,.48,oak,true)
    add(x,z,.489,2.69,.63,.045,'#633333')
    add(x,z+(z< -5?-.32:.32),.68,2.69,.09,.81,oak,true)
  }
  add(0,.76,-.35,3.32,1.52,.7,brick,true)
  for(let n=0;n<3;n++)add(0,1.71+n*.38,-.35-.14*n,3.32,.38,.7,n%2?brick:'#b36146',true)
  for(const k of signs){
    add(k*1.77,1.38,.09,.22,2.76,1.22,stone,true)
    add(k*1.77,1.38,.72,.28,2.76,.09,cream)
  }
  const contacts=blocks.filter(p=>p.y+p.h/2>.01&&p.y-p.h/2<2.6)
  const leaves=portals.flatMap(([cx,cz])=>signs.map(k=>({cx,cz,k,f:0,x:cx+k*.425,z:cz-.26,
    y:1.35,w:.85,t:.075,h:2.7,row:[cx+k*.425,0,cz-.26,.85,2.7,.075]})))
  const obstacles=fixed.concat(leaves.map(p=>p.row))
  let terrain,origin,floor,last=0
  function update(){
    const pos=G.player?.pos,now=performance.now()
    if(!origin||!pos||now-last<4)return
    const [x,z]=local(pos.x-origin.x,pos.z-origin.z)
    const step=Math.min(.1,(now-last)/1000)*3.8
    last=now
    for(const p of leaves){
      const target=Math.abs(x-p.cx)<2.02&&Math.abs(z-p.z)<3.15&&Math.abs(pos.y-origin.y-floor)<2.5?1:0
      if(target===p.f)continue
      p.f+=Math.max(-step,Math.min(step,target-p.f))
      p.x=p.row[0]=p.cx+p.k*(.425+.94*p.f)
      if(p.node)p.node.position.x=p.x
      if(p.hit){
        const [a,b]=world(p.x,p.z)
        p.hit.x=origin.x+a
        p.hit.z=origin.z+b
      }
    }
  }
  const routes=[[0,0,1.66],[west,-recess,1.32]]
  const lane=(x,z)=>routes.some(([cx,v,w])=>Math.abs(x-cx)<=w&&z>=v&&z<=A)
  const lobby=(x,z)=>!!locate(x,z)
  function apron(x,z){
    const main=x> -5
    if(main&&z<=2.66)return floor-.14*Math.max(0,Math.min(3,1+Math.floor((z-1.52)/.38)))
    const start=main?2.66:0,base=main?floor-.42:floor
    return base+(terrain(...world(x,A))+.074-base)*Math.max(0,z-start)/(A-start)
  }
  for(const [x,z,w] of routes){
    const path=[world(x-w,z),world(x+w,z),world(x+w,A),world(x-w,A)]
    const xs=path.map(p=>p[0]),zs=path.map(p=>p[1])
    cell.sites.push({kind:'plaza',plaza:{paths:[path],surface:'paved'},x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)})
  }
  const previous=data.mask.paving
  data.mask.paving=(x,z)=>{
    if(Math.abs(x-X)<19&&Math.abs(z-Z)<19){
      const [l,h]=local(x,z)
      if(lane(l,h)||lobby(l,h))return true
    }
    return previous?.(x,z)??false
  }
  Object.assign(art,{id,door,entryId:door.id,approach:A,tickEntry:update,roof(){return false},
    components:[{id:'durant-glass',glass:true,lightSource:false},...lamps.map((position,n)=>({
      id:'pendant-'+n,lightSource:true,glass:false,light:{kind:'lamp',position,floorId:'1',groupId:id,color:'#ffddab',control:'always'}}))],
    splitContact:i=>streetEdges.has(i),
    blockedAt(a,b){
      const [x,z]=local(a,b)
      if(Math.abs(x)>58||Math.abs(z)>64)return false
      update()
      const hit=p=>Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.t/2
      if(contacts.some(hit)||leaves.some(hit))return true
      return z<0&&!lane(x,z)&&!lobby(x,z)&&within(x,z)
    },
    walkAt(a,b){
      if(floor==null)return
      const [x,z]=local(a,b)
      if(Math.abs(x)>15||z>A||z< -D)return
      update()
      if(lane(x,z))return apron(x,z)
      if(lobby(x,z))return floor
    },
    mapAt(a,b,y){
      if(floor==null)return
      const [x,z]=local(a,b)
      const room=locate(x,z)
      if(!room||z>=room.z+room.d-.05||Math.abs(y+terrain(X,Z)-floor)>2.3)return
      return {name:room.name,building:id,plans,id:'1',room:room.name,x,z,planAngle:-angle,outline:true,obstacles,
        reviewObstacles:()=>leaves.every(p=>p.node&&p.hit)?fixed.concat(leaves.map(p=>[p.cx+p.k*1.365,0,p.z,.85,2.7,.075])):obstacles}
    },
    interior(b,{ground,store,offset,solid}){
      terrain=ground
      origin=offset
      floor=ground(X,Z)+.53
      if(!store)return
      function contact(p,extra){
        const [a,v]=world(p.x,p.z),h=floor+offset.y+p.y
        return store.add(solid(a+offset.x,v+offset.z,p.w/2,p.t/2,angle,h-p.h/2,h+p.h/2,
          'smooth',{noGrip:true,...extra}))
      }
      for(const p of blocks)contact(p)
      for(const p of leaves)p.hit=contact(p,{sweepRadius:2.15})
    },
    drawElevation(b,{i,box,quad,tri,base,top,parent,T}){
      if(!streetEdges.has(i))return false
      if(i!==front)return true
      const y=floor??base+.53
      b.doors.push({...door,y})
      const put=(x,z,h,w,t,height,col)=>{
        const [a,v]=world(x,z)
        box(a,y+h,v,w,height,t,angle,col)
      }
      const [wx,wz]=world(west,-recess)
      b.doors.push({...door,id:'west-bell',primary:false,x:wx,z:wz,y,thresholdDepth:A+recess})
      for(const p of parts)put(p.x,p.z,p.y,p.w,p.t,p.h,p.color)
      // Continue the mapped upper shell above both opened fronts.
      for(const [l,r,z] of [[-7.64,7.64,0],[-18.47,-W,-recess]]){
        const h=top-y-H
        if(h<=0)continue
        put((l+r)/2,z,H+h/2,r-l,.24,h,stone)
        put((l+r)/2,z+.13,H+h-.27,r-l,.29,.31,cream)
        if(h<3.45)continue
        for(let n=0;n<Math.floor((r-l)/2.4);n++){
          const x=l+(n+.5)*(r-l)/Math.floor((r-l)/2.4)
          put(x,z+.16,H+1.91,1.42,.16,2.18,cream)
          put(x,z+.257,H+1.91,1.17,.05,1.99,'#4d5551')
          put(x,z+.3,H+1.91,.067,.06,2,iron)
          put(x,z+.3,H+2.22,1.16,.06,.056,iron)
          put(x,z+.23,H+.76,1.58,.37,.13,cream)
        }
      }
      // Planting stays outside both clear widths, on the masonry cheeks.
      for(const k of signs){
        const x=1.77*k
        put(x,.91,.87,.25,.25,.24,brick)
        put(x,.91,1.005,.29,.29,.055,fir)
        for(let n=-2;n<=2;n++){
          put(x+n*.046,.91,1.09,.043,.057,.23-.035*Math.abs(n),'#45674b')
          put(x+n*.063,.91,1.19-.017*Math.abs(n),.086,.095,.074,n%2?'#67804b':'#577047')
        }
      }
      if(terrain)for(const [x,v,w] of routes){
        const from=x===0?2.66:v
        const point=(a,z)=>{
          const [u,b]=world(a,z)
          return [u,apron(a,z)+.006,b]
        }
        const spans=x===0?[from,A]:[from,0,A]
        for(let n=1;n<spans.length;n++)for(let k=0;k<10;k++){
          const step=(spans[n]-spans[n-1])/10,z=spans[n-1]+step*k
          quad(point(x-w,z),point(x-w,z+step),point(x+w,z+step),point(x+w,z),k%2?'#bc9278':'#be947a')
        }
      }
      const root=new T.Group()
      root.position.set(X,y,Z)
      root.rotation.y=angle
      parent.add(root)
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,rooms.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.42,top:H+.2})))
      const release=terrain&&bindVisitSlab(terrain,parent,[X,Z,c,s],rooms.map(r=>[r.x,r.x+r.w,-r.z-r.d,-r.z]))
      const geo=new T.BoxGeometry(),glass=new T.MeshPhongMaterial({color:0xb5d7de,opacity:.22,transparent:true,depthWrite:false})
      const trim=new T.MeshLambertMaterial({color:oak})
      for(const p of leaves){
        const node=p.node=new T.Group()
        node.position.set(p.x,0,p.z)
        root.add(node)
        function pane(x,h,w,height,m){
          const obj=new T.Mesh(geo,m)
          obj.position.set(x,h,0)
          obj.scale.set(w,height,m===glass?.025:.075)
          if(m===glass){obj.onBeforeRender=update;obj.userData.glass=true}
          node.add(obj)
        }
        pane(0,1.605,.85,2.05,glass)
        for(const k of signs){
          pane(k*.395,1.35,.06,2.7,trim)
          pane(0,1.35+k*1.29,.85,.12,trim)
        }
        pane(0,.29,.85,.58,trim)
        for(const y of [1.04,2.08])pane(0,y,.85,.052,trim)
        pane(0,1.57,.043,2.04,trim)
      }
      for(const n of [0,4,7]){
        const light=new T.PointLight(0xffdbab,22,10,2)
        light.position.set(...lamps[n])
        root.add(light)
      }
      if(origin)for(const [x,z] of seats){
        const [a,v]=world(x,z)
        const matrix=new T.Matrix4().makeRotationY(angle+(z< -5?0:Math.PI))
        matrix.scale(new T.Vector3(.96,.49/.52,1)).setPosition(a,y,v)
        addBench(parent,matrix,origin,{get inside(){
          const p=G.player?.pos
          return !!p&&Math.abs(p.y-origin.y-y)<1.3&&lobby(...local(p.x-origin.x,p.z-origin.z))
        }})
      }
      parent.addEventListener('removed',function dispose(){
        parent.removeEventListener('removed',dispose)
        release?.()
        covers.delete(root)
        geo.dispose()
        glass.dispose()
        trim.dispose()
      })
      return true
    }
  })
  Object.assign(b,handmade,{name,anchor:door,campusArt:art,shape:"flat",pitched:false,unknown:false,colour:stone})
}
