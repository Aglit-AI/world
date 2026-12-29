// map-ref: Q37311310 | OSM way 66418802 | 2 15th St NW
// https://www.nps.gov/wamo/planyourvisit/physical-mobility.htm
// East shop only. The west ticket window is exterior service.
// NPS Monument Lodge HSR II (2004), Fig 4.29, sections 4.1-4.3.
// https://irma.nps.gov/DataStore/FileSource/Get/2203446
// West concession removed 2005-06. Do not route to the historic addition.
import {t} from '../../i18n.js'
import {G} from '../../core.js'
import {handmade} from '../handmade.js'
import {addBench} from '../../benches.js'

const id='Q37311310',name='Washington Monument Lodge',sides=[-1,1]
function within(r,x,z){
  let hit=false
  for(let j=r.length-1,i=0;i<r.length;j=i++){
    const [a,b]=r[i],[u,v]=r[j]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
  }
  return hit
}
export function apply(data,frame,key,i,j){
  if(i!==4686||j!==6268)return
  const [cx,cz]=frame.position(38.88947,-77.03339)
  const cells=[...data.cells.values()],houses=cells.flatMap(c=>c.houses)
  const hosts=houses.filter(h=>!h.lift&&h.rim?.[0]&&within(h.rim[0],cx,cz))
  if(hosts.length!==1)return
  const b=hosts[0],ring=b.rim[0]
  if(b.campusArt||b.authored||b.protected||b.detailTier===1||b.part||b.tiered||
    b.profile||b.model||b.residence||b.inferred||b.rim.length!==1||b.levels>1)return
  const minX=Math.min(...ring.map(p=>p[0])),maxX=Math.max(...ring.map(p=>p[0]))
  const south=Math.max(...ring.map(p=>p[1])),north=Math.min(...ring.map(p=>p[1]))
  const span=south-north,depth=maxX-minX
  if(span<13||span>31||depth<7||depth>19||span<=depth||
    Math.abs((north+south)/2-cz)>2||Math.abs((minX+maxX)/2-cx)>2)return
  const lodge=s=>/^(?:washington monument lodge|marble lodge|monument lodge)$/i.test(s?.trim?.())
  const named=lodge(b.name)||data.names?.some(([s,x,z,,kind,,paths])=>lodge(s)&&
    (kind==='building'?paths?.some(r=>r===ring||r.length===ring.length&&r.every(([a,c],i)=>
      a===ring[i][0]&&c===ring[i][1])):within(ring,x,z)))
  if(!named&&(b.name||Math.hypot((north+south)/2-cz,(minX+maxX)/2-cx)>1.3))return
  // Cardinal building. Locate the actual eastern and western limits along
  // the shop axis, splitting even a run made of several short segments.
  const oz=(north+south)/2
  function cuts(x){
    const out=[]
    ring.forEach(([a,h],n)=>{
      const [u,v]=ring[(n+1)%ring.length],z=oz-x
      if((h>z)!==(v>z))out.push(a+(u-a)*(z-h)/(v-h))
    })
    return out.sort((a,b)=>a-b)
  }
  const axis=cuts(0)
  if(axis.length!==2)return
  const [west,ox]=axis,yaw=Math.PI/2
  const world=(x,z)=>[ox+z,oz-x],local=(X,Z)=>[oz-Z,X-ox]
  const half=Math.min(3.55,span*.197),back=-Math.min(8,(ox-west)*.76),clear=.92
  const porch=1.9
  if(maxX-ox>.45||back> -5.1)return
  for(const x of [-half-.15,-porch,0,porch,half+.15]){
    const a=cuts(x)
    if(a.length!==2||a[0]>=ox+back-.2||a[1]<ox-.9||a[1]>ox+.45)return
  }
  let end=3.6
  for(const cell of cells)for(const seg of cell.roads){
    const [x,z,u,v,w,,,bridge]=seg
    if(bridge||!seg.road?.drivable||Math.abs(z-oz)>Math.abs(v)/2+w/2+porch)continue
    if(x+Math.abs(u)/2+w/2>ox)end=Math.min(end,x-Math.abs(u)/2-w/2-ox-.08)
  }
  if(end<1.3)return
  const conflict=(a,h,u,v)=>houses.some(q=>q!==b&&q.lift<4&&q.rim?.[0]&&
    ![p=>p[0]<a,p=>p[0]>u,p=>p[1]<h,p=>p[1]>v].some(f=>q.rim[0].every(f)))
  if(conflict(ox+back-.2,oz-half-.6,ox+end,oz+half+.6))return
  const [dx,dz]=world(0,-1)
  const door={id:id+'-east',x:dx,z:dz,normal:yaw,length:2*clear,width:2*clear,primary:true,glazedEntry:true}
  const inside=(x,z)=>Math.abs(x)<=half&&z>=back&&z< -1
  // NPS mobility guide, Aug 2025. Facing west, right is +x.
  // Keep the north return clear of traffic and the outer wall.
  const fx=porch+.65,fz=.92,side=5*porch/3,start=.5
  const pad=!conflict(ox+start,oz-side,ox+end,oz-porch)&&
    !cells.some(c=>c.roads.some(([x,z,u,v,w,,,bridge],n,roads)=>
      !bridge&&roads[n].road?.drivable&&Math.abs(z-oz)<=Math.abs(v)/2+w/2+side&&
      x+Math.abs(u)/2+w/2>=ox+start&&x-Math.abs(u)/2-w/2<=ox+end))
  // NPS 2025-08-28: both comfort stations require leaving the shop.
  // Complete only the south turn on the eastern approach. No inferred
  // WC thresholds or indoor through route. Keep the fountain independent.
  const southPad=end-start>=1.5&&!conflict(ox+start,oz+porch,ox+end,oz+side)&&
    !cells.some(c=>c.roads.some(seg=>{
      const [x,z,u,v,w,,,bridge]=seg
      return !bridge&&seg.road?.drivable&&z+Math.abs(v)/2+w/2>=oz+porch&&
        z-Math.abs(v)/2-w/2<=oz+side&&x+Math.abs(u)/2+w/2>=ox+start&&
        x-Math.abs(u)/2-w/2<=ox+end
    }))
  const apron=(x,z)=>z<=end&&((Math.abs(x)<=porch&&z>=-1)||
    (pad&&x>porch&&x<=side&&z>=start)||
    (southPad&&x< -porch&&x>=-side&&z>=start))
  const shop=t('monumentLodge.shop','Bookstore')
  const plan={building:id,id:'G',floorLabel:t('monumentLodge.ground','Ground floor'),revision:2,estimated:true,partial:true,y:0,
    source:'https://www.nps.gov/wamo/planyourvisit/physical-mobility.htm',
    rooms:[{id:'shop',name:shop,kind:'hall',x:-half,z:back,w:2*half,d:-1-back}],
    features:[{id:door.id,name:t('monumentLodge.east','15th Street NW · Water left on exit · Restrooms outside on both sides'),kind:'exit',publicEntry:true,outdoors:true,x:0,z:-1,to:[]},
      {id:id+'-desk',name:t('monumentLodge.desk','Information'),kind:'service',x:0,z:back+2.14,to:[]}],
    doors:[[0,-1,2*clear,0]],windows:[],furniture:[],footprints:[]}
  const plans=[plan],parts=[],blocks=[],obstacles=[]
  const oak='#ad794a',stone='#b9b3a6',cream='#ede2d1',metal='#373e40'
  function box(x,z,y,w,h,d,color,solid=false,indoor=true){
    const p={x,z,y,w,h,d,color}
    if(color)parts.push(p)
    if(!solid)return
    blocks.push(p)
    if(y-h/2>=2||y+h/2<=0)return
    obstacles.push([x,y-h/2,z,w,h,d])
    if(!indoor)return
    plan.footprints.push({kind:h>2?'partition':'furniture',points:
      [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }

  const deep=-1-back,mid=(back-1)/2,H=3.22,brass='#aa8450'
  box(0,mid,-.12,2*half,.24,deep,'#445978',true)
  box(0,mid,H+.08,2*half,.16,deep,cream,true)
  box(0,back-.08,H/2,2*half,H,.16,cream,true)
  for(const k of sides){
    box(k*(half+.08),mid,H/2,.16,H,deep,cream,true)
    box(k*(half+clear+.08)/2,-1,H/2,half-clear-.08,H,.14,oak,true)
    box(k*(clear+.125),-1,1.2,.09,2.4,.19,metal,true)
    box(k*(clear+.04),-1.076,1.2,.08,2.4,.026,brass,true)
    box(k*(porch+.06),-.43,1.5,.12,3,1.14,'#d3b482',true,false)
    box(k*1.53,-.04,1.47,.32,2.62,.32,cream,true,false)
    for(const y of [.08,2.86])box(k*1.53,-.04,y,.44,.16,.44,stone,true,false)
    for(let n=-2;n<=2;n++)box(k*1.53+n*.06,.128,1.8,.025,1.78,.016,stone)
    // The original raised-panel pair stands folded back inside the shop.
    box(k*1.12,-1.6,1.19,.075,2.38,.98,oak,true)
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)
      box(k*1.075,-1.92+j*.32,.32+i*.56,.015,.49,.26,'#845333')
    const len=deep-1.54
    box(k*(half-.2),mid,1,.4,2,len,oak,true)
    for(let i=0;i<4;i++){
      box(k*(half-.43),mid,.47+i*.41,.06,.04,len,brass,true)
      for(let n=0;n<10;n++)box(k*(half-.425),mid+(n-4.5)*len/10,.65+i*.41,.05,.31,len*.084,
        ['#9b4737','#3c556c','#ded2a7','#47665b'][(n+i)%4])
    }
  }
  box(0,-1,2.69,2*(clear+.08),.58,.03,'glass',true)
  for(let n=-2;n<=2;n++)box(n*.326,-1,2.69,.024,.58,.05,metal)
  for(const y of [2.4,2.69,2.98])box(0,-1,y,2*(clear+.08),.032,.05,metal)
  box(0,-1,3.1,2*(clear+.08),.24,.16,cream,true)
  box(0,-.44,3.08,2*porch,.28,1.12,'#d3b482',true,false)
  box(0,back+1.22,.46,1.96,.92,.66,oak,true)
  box(0,back+1.22,.96,2.08,.08,.76,stone,true)
  box(.51,back+1.2,1.12,.4,.24,.15,metal,true)
  box(.51,back+1.28,1.12,.36,.2,.01,'#618087')
  for(const k of sides)box(k*(half-1),back+.21,1.1,1.18,2.2,.42,oak,true)
  // Swing the glazed pair outwards. Each short contact follows the same
  // pivot as its pane. Fully open before reaching either swept sector.
  const leaves=sides.map(k=>({k,rows:[],hits:[],group:null}))
  const opened=obstacles.slice()
  for(const leaf of leaves)for(let n=0;n<10;n++){
    const row=[0,0,0,.108,2.39,.108]
    obstacles.push(row);leaf.rows.push(row)
    opened.push([leaf.k*clear,0,-1+(n+.5)*clear/10,.108,2.39,.108])
  }
  const reviewObstacles=()=>leaves.every(p=>p.hits.length===10&&p.hits.every(Boolean)&&p.group?.parent)?opened:obstacles
  const solid=blocks.filter(p=>p.y+p.h/2>0&&p.y-p.h/2<2)
  const lights=[[-1.27,mid-.93],[1.27,mid-.93],[-1.27,mid+.93],[1.27,mid+.93],[0,-.47]]
  let origin,floor,ground,angle=0
  function tickEntry(px,pz){
    const a=Math.max(0,Math.min(1,(3.9-Math.hypot(px-dx,pz-dz))/1.9))*Math.PI/2
    angle=a
    for(const leaf of leaves){
      if(leaf.group)leaf.group.rotation.y=leaf.k*a
      leaf.rows.forEach((r,n)=>{
        const d=(n+.5)*clear/10
        r[0]=leaf.k*(clear-d*Math.cos(a));r[2]=-1+d*Math.sin(a)
        const hit=leaf.hits[n]
        if(hit){hit.x=origin.x+ox+r[2];hit.z=origin.z+oz-r[0]}
      })
    }
  }
  tickEntry(Infinity,Infinity)
  const rowZ=j=>j<=3?-1+j*.5:start+(j-3)*(end-start)/5
  const grid=[]
  const extra=j=>southPad&&j>=3?2:0
  function outY(x,z){
    const max=pad&&z>=start?8:6
    const a=Math.max(southPad&&z>=start?-2:0,Math.min(max,3*x/porch+3))
    const v=Math.max(0,Math.min(8,z<start?2*(z+1):3+5*(z-start)/(end-start)))
    const i=Math.min(max-1,Math.floor(a)),j=Math.min(7,Math.floor(v))
    const u=a-i,t=v-j,p=grid[j],q=grid[j+1]
    const l=i+extra(j),r=i+extra(j+1)
    return p[l]*(1-Math.max(u,t))+q[r+1]*Math.min(u,t)+(u>t?p[l+1]*(u-t):q[r]*(t-u))
  }
  if(!b.unknown&&b.height<3.9)return
  const edges=new Set(),walls=[]
  ring.forEach(([X,Z],n)=>{
    const [x,z]=local(X,Z),[u,v]=local(...ring[(n+1)%ring.length])
    const ts=[0,1]
    if(x!==u)for(const a of [-porch,porch]){
      const t=(a-x)/(u-x)
      if(t>0&&t<1)ts.push(t)
    }
    ts.sort((a,b)=>a-b)
    for(let m=1;m<ts.length;m++){
      const t=(ts[m]+ts[m-1])/2,w=Math.hypot(x-u,z-v)*(ts[m]-ts[m-1])
      if(w<.0001)continue
      const a=x+(u-x)*t,c=z+(v-z)*t,entry=Math.abs(a)<porch&&c>-.99
      if(entry)edges.add(n)
      walls.push({a,c,w,entry,turn:yaw+Math.atan2(z-v,u-x)})
    }
  })
  if(!edges.size||walls.some(w=>w.entry&&w.c<-.8))return
  // Paired high sash to the outside-only comfort stations. These bays
  // have their own opaque lower lights and a short reveal behind the glass.
  const bays=[]
  for(const k of sides){
    const x=k*span*.332
    const pts=[x-.94,x,x+.94].map(u=>cuts(u).at(-1))
    if(pts.every(v=>Number.isFinite(v)&&Math.abs(v-pts[1])<.18))
      bays.push([x,pts[1]-ox])
  }
  const seatX=minX-1.26,seatZ=south+1.62
  const seatOK=!conflict(seatX-1.65,seatZ-1.5,seatX+.4,seatZ+1.5)&&
    !cells.some(c=>c.roads.some(([x,z,u,v,w])=>
      Math.abs(x-seatX)<Math.abs(u)/2+w/2+.36&&Math.abs(z-seatZ)<Math.abs(v)/2+w/2+1.2))
  const art={id,door,entryId:door.id,approach:end+.78,pitch:-.1,tickEntry,fixtures:true,
    streetEdges:edges,splitContact:()=>true,roof(){return false},wall(){},drawElevation(){return true},
    components:[{id:id+'-glass',glass:true,lightSource:false},...lights.map(([x,z],n)=>({
      id:id+'-lamp-'+n,glass:false,lightSource:true,
      light:{kind:'lamp',position:[x,n===4?2.87:3.16,z],floorId:'G',color:'#ffe9c4',control:'always',groupId:id}}))],
    blockedAt(px,pz){
      const [x,z]=local(px,pz)
      if(Math.abs(z-fz)<.24&&Math.abs(x-fx)<.55&&
        (Math.abs(x-fx)>=.11||Math.abs(z-fz)<.15))return true
      if(solid.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2)||
        leaves.some(p=>p.rows.some(r=>Math.abs(x-r[0])<.054&&Math.abs(z-r[2])<.054)))return true
      return !inside(x,z)&&!apron(x,z)&&within(ring,px,pz)
    },
    walkAt(px,pz){
      if(floor==null)return
      const [x,z]=local(px,pz)
      if(inside(x,z))return floor
      if(apron(x,z))return outY(x,z)
    },
    mapAt(px,pz,y){
      const [x,z]=local(px,pz)
      if(floor==null||!inside(x,z))return
      const h=y+ground(dx,dz)-floor
      if(h>=-.45&&h<H)return {name,plans,id:'G',room:shop,x,z,planAngle:-yaw,obstacles,reviewObstacles,outline:true}
    },
    interior(host,k){
      const {parent,T,offset,store,box:put,tri}=k
      origin=offset;ground=k.ground
      let high=ground(dx,dz)
      for(let x=-half;x<=half+.4;x+=.4)for(let z=back;z<=-.6;z+=.4)
        high=Math.max(high,ground(...world(Math.min(half,x),z)))
      // Include both jambs and all seven sill samples at this bake.
      for(const x of [-clear,clear,...Array.from({length:7},(_,i)=>(i-3)*porch/3)])
        high=Math.max(high,ground(...world(x,-1)))
      floor=high+.11
      const y=floor,cap=host.eave-y
      for(let j=0;j<=8;j++){
        const z=rowZ(j),t=Math.max(0,z/end)
        grid[j]=Array.from({length:extra(j)+(pad&&j>=3?9:7)},(_,i)=>{
          const x=(i-3-extra(j))*porch/3
          return j?Math.max(ground(...world(x,z))+.08,y*(1-t)+(ground(...world(x,end))+.08)*t):y
        })
      }
      function contact(a,c,w,d,turn,lo,hi,kind='smooth',opts={}){
        if(!store||!offset)return
        return store.add(k.solid(offset.x+a,offset.z+c,w/2,d/2,turn,
          offset.y+y+lo,offset.y+y+hi,kind,opts))
      }
      for(const p of blocks)contact(...world(p.x,p.z),p.w,p.d,yaw,p.y-p.h/2,p.y+p.h/2,
        p.y<=0||p.y>H?'roof':'smooth',Math.abs(p.z+1)<.2?{noGrip:true}:{})
      for(const {a,c,w,entry,turn} of walls){
        const [x,z]=world(a,c),lo=entry?3:-1.2
        if(cap<=lo)continue
        contact(x,z,w,.16,turn,lo,cap,'wall')
        const rows=Math.ceil((cap-lo)/.52)
        for(let n=0;n<rows;n++){
          const h=(cap-lo)/rows
          put(x,y+lo+(n+.5)*h,z,w,h,.16,turn,[cream,'#ddd7ca','#e6dfd0',cream,'#d6d1c7'][n%5])
        }
        put(x,y+cap-.14,z,w,.21,.32,turn,stone)
        contact(x,z,w,.32,turn,cap-.245,cap-.035)
      }
      host.doors.push({...door,y,thresholdDepth:end+1})
      const root=new T.Group()
      root.position.set(ox,y,oz);root.rotation.y=yaw;parent.add(root)
      const weather=G.sys.rainCovers??=new Map()
      weather.set(root,[{x:0,z:mid,w:2*half,t:deep,bottom:-.24,top:H+.16},
        {x:0,z:-.44,w:2*porch,t:1.12,bottom:-.25,top:3.2}])
      const pane=new T.PlaneGeometry(),bar=new T.BoxGeometry()
      const glass=new T.MeshStandardMaterial({color:0xbdd9dc,transparent:true,opacity:.2,roughness:.14,depthWrite:false,side:T.DoubleSide})
      const trim=new T.MeshStandardMaterial({color:0x47443f})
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
      for(const p of parts){
        if(p.color==='glass')mesh(root,pane,glass,p.x,p.y,p.z,p.w,p.h)
        else slab(p.x,p.z,p.y,p.w,p.h,p.d,p.color)
      }

      const pos=G.player?.pos
      if(pos&&offset)tickEntry(pos.x-offset.x,pos.z-offset.z)
      for(const leaf of leaves){
        const g=leaf.group=new T.Group(),x=-leaf.k*clear/2
        g.position.set(leaf.k*clear,0,-1);g.rotation.y=leaf.k*angle;root.add(g)
        mesh(g,pane,glass,x,1.2,0,clear-.1,2.26)
        for(const k of sides){
          mesh(g,bar,trim,x+k*(clear/2-.025),1.2,0,.05,2.26,.052)
          mesh(g,bar,trim,x,1.2+k*1.16,0,clear,.06,.052)
        }
        mesh(g,bar,trim,x,1,0,clear,.054,.075)
        leaf.hits=leaf.rows.map(r=>contact(...world(r[0],r[2]),r[3],r[5],yaw,0,r[4],'smooth',{noGrip:true,sweepRadius:2.4}))
      }
      const vertex=(i,j)=>{
        const x=i*porch/3,z=rowZ(j),[a,c]=world(x,z)
        return [a,grid[j][i+3+extra(j)],c]
      }
      for(let n=southPad?-5:-3;n<(pad?5:3);n++)for(let j=n< -3||n>=3?3:0;j<8;j++){
        const a=vertex(n,j),b=vertex(n,j+1),c=vertex(n+1,j+1),d=vertex(n+1,j)
        const tile=j<2&&(n+j)%2?'#d1cbbc':stone
        tri(a,b,c,tile);tri(a,c,d,tile)
      }
      contact(...world(0,(end-1)/2),2*porch,end+1,yaw,Math.min(...grid.flat())-y-.2,
        Math.max(...grid.flat())-y,'roof',{sampleTop:(a,c)=>offset.y+outY(...local(a-offset.x,c-offset.z))})
      for(const sign of sides){
        if(!(sign<0?southPad:pad))continue
        const heights=grid.slice(3).flatMap(row=>sign<0?row.slice(0,3):row.slice(-3))
        contact(...world(sign*(porch+side)/2,(start+end)/2),side-porch,end-start,yaw,
          Math.min(...heights)-y-.2,Math.max(...heights)-y,'roof',
          {sampleTop:(a,c)=>offset.y+outY(...local(a-offset.x,c-offset.z))})
      }
      lights.forEach(([x,z],n)=>{
        const h=n===4?2.87:3.16,w=n===4?.19:.9,d=n===4?.19:.42
        const bulb=mesh(root,bar,glow,x,h,z,w,.12,d)
        bulb.userData={componentId:id+'-lamp-'+n,lightSource:true}
        contact(...world(x,z),w,d,yaw,h-.06,h+.06)
        const light=new T.PointLight(0xffe9c4,n===4?6:10,5,2)
        light.position.set(x,h-.11,z);root.add(light)
      })
      for(const [x,z] of bays){
        for(const k of sides){
          slab(x+k*.46,z+.136,1.61,.82,.74,.06,'#afbcc0')
          slab(x+k*.46,z+.116,2.42,.82,.78,.05,'#534f48')
          mesh(root,pane,glass,x+k*.46,2.42,z+.192,.82,.78)
        }
        for(const u of [-.92,0,.92])slab(x+u,z+.174,2.02,.1,1.72,.19,cream)
        for(const h of [1.18,2,2.86])slab(x,z+.176,h,1.74,.1,.18,cream)
        contact(...world(x,z+.174),1.94,.19,yaw,1.13,2.91)
      }
      // Two basin heights, north of the east porch.
      const baseAt=(x,z)=>(pad?outY(x,z):ground(...world(x,z)))-y
      const base=Math.min(...sides.flatMap(k=>sides.map(j=>baseAt(fx+k*.1,fz+j*.15))))-.03
      const level=baseAt(fx,fz)
      slab(fx,fz,(base+level+.78)/2,.22,level+.78-base,.3,metal)
      contact(...world(fx,fz),.22,.3,yaw,base,level+.78)
      for(const k of sides){
        const x=fx+k*.33,h=baseAt(x,fz)+(k===1?.84:.6858)
        slab(x,fz,h+.065,.44,.13,.48,'#979e9a')
        slab(x,fz,h+.14,.32,.02,.34,'#59676b')
        contact(...world(x,fz),.44,.48,yaw,h,h+.15)
        slab(x,fz-.15,h+.175,.065,.05,.065,metal)
        contact(...world(x,fz-.15),.065,.065,yaw,h+.15,h+.2)
      }
      // Exterior ticket service only. Face the monument, not the retail route.
      const ticket=west-ox-.11
      slab(0,ticket,1.51,1.88,1.18,.055,metal)
      slab(0,ticket-.043,1.56,1.71,.9,.03,'#536469')
      slab(0,ticket-.09,.96,2,.09,.24,stone)
      contact(...world(0,ticket-.09),2,.24,yaw,.915,1.01)
      if(seatOK&&offset&&store){
        const sy=ground(seatX,seatZ)
        if(sides.every(k=>Math.abs(ground(seatX,seatZ+k*1.18)-sy)<.09)){
          for(const k of sides)put(seatX,sy+.2,seatZ+k*.84,.46,.4,.18,0,stone)
          for(let n=-2;n<=2;n++)put(seatX+n*.108,sy+.44,seatZ,.1,.08,2.36,0,oak)
          contact(seatX,seatZ,.54,2.36,0,sy-y,sy-y+.48)
          const mat=new T.Matrix4().makeRotationY(-yaw).scale(new T.Vector3(2.36/2.78,.48/.52,1))
            .setPosition(seatX,sy,seatZ)
          addBench(parent,mat,offset,{get inside(){
            const p=G.player?.pos
            if(!p||origin!==offset||root.parent!==parent||Math.abs(p.y-offset.y-sy)>.17||
              Math.abs(p.z-offset.z-seatZ)>.87)return false
            const reach=seatX+offset.x-p.x
            return G.player.seat?.bench&&Math.abs(reach)<.2||reach>=.7&&reach<=1.2
          }})
        }
      }
      pane.addEventListener('dispose',()=>weather.delete(root))
      root.addEventListener('removed',()=>{
        weather.delete(root)
        for(const p of leaves)if(p.group?.parent===root){p.group=null;p.hits=[]}
        for(const item of [glass,pane,trim,bar,glow])item.dispose()
      })
    }}
  const old=data.mask?.paving
  if(data.mask)data.mask.paving=(x,z)=>old?.(x,z)||inside(...local(x,z))||apron(...local(x,z))
  Object.assign(b,handmade,{name,anchor:door,campusArt:art,shape:'flat',pitched:false,height:b.unknown?4.65:b.height})
}
