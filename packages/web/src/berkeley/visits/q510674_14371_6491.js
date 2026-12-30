// map-ref: Q510674-east-1 | JR Inari, Kyoto
// https://eki.jr-odekake.net/premises?id=0621613 (2026-12-13)
// https://eki.jr-odekake.net/barrierfree?id=0621613
// OpenStreetMap contributors ODbL, OFM 20261220 14/14371/6491.
// East public concourse only. The gates separate the paid network.
// Do not claim the platforms, footbridges or the west entrance.
import {omoteHard} from '../reviewed/fushimi.js'
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {addBench} from '../../worlds/earth/benches.js'
import {G} from '../../core.js'

const id='Q510674',name='JR 稲荷駅',yaw=Math.PI/2
const red='#bb3724',cream='#eee6d5',slate='#474c52',steel='#a4aaae'
const ink='#263039',blue='#126197',gold='#e9b64a'
export function apply(data,frame,key,i,j){
  if(i!==14371||j!==6491)return
  const [a,b]=frame.position(34.96711483,135.77232414)
  const [gx,gz]=frame.position(34.967131,135.772653)
  const clear=(x,z,r)=>omoteHard(x-gx,z-gz,r)
  frontages(data,gx,gz)
  const hosts=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||h.rim[0].length!==8)continue
    if([[-149.09,-1.78],[-130.49,-1.78],[-130.49,10.46],[-131.96,11.93],[-147.62,11.93],[-149.09,9.97]]
      .every(([u,v])=>h.rim[0].some(([x,z])=>Math.hypot(x-a-u,z-b-v)<.62)))hosts.add(h)
  }
  if(hosts.size!==1)return
  const [h]=hosts
  if(h.protected||h.campusArt||h.authored||h.part||h.model||h.tiered||h.residence||
    h.lift||h.profile||h.entryId||h.draw)return
  const [X,Z]=h.rim[0].find(([x,z])=>Math.hypot(x-a+130.49,z-b+1.78)<.62)
  const art=east(X,Z+5.98)
  Object.assign(h,handmade,{campusArt:art,anchor:art.door,name,height:6.42,levels:1,faces:[],fittings:null,
    shape:'flat',pitched:false,unknown:false,colour:cream,tile:slate})
  // North specimen: OSM tree 10564299665, no taxon or measured height.
  // Southern shoulder: estimated from DSC_0663-1.jpg. No species claim.
  // Keep every existing mapped candidate and the original eight pairs
  // of authored avenue trunks. Never move a trunk into a clear gap.
  const north=frame.position(34.9671881,135.7720274)
  const south=[gx-65.15,gz+8.98]
  let pocket=null
  for(const [point,mapped] of [[north,true],[south,false]]){
    const [x,z]=point,cell=data.cells.get(Math.floor(x/128)+','+Math.floor(z/128))
    if(!cell)continue
    const near=[]
    for(let i=Math.floor((x-4)/128);i<=Math.floor((x+4)/128);i++)
      for(let j=Math.floor((z-4)/128);j<=Math.floor((z+4)/128);j++)
        for(const row of data.cells.get(i+','+j)?.trees||[])
          if((x-row[0])**2+(z-row[1])**2<16)near.push(row)
    if(near.length){
      const present=near.find(([a,b,t])=>t==='mapped'&&Math.hypot(x-a,z-b)<.48)
      if(!mapped&&present)pocket=present
      continue
    }
    const row=[x,z,mapped?'mapped':'park',mapped?
      {kind:'tree_round_b',spread:.86,rise:.91,tint:'#456139'}:
      {kind:'tree_round_a',spread:.57,rise:.86,tint:'#567638'}]
    cell.trees.push(row)
    if(!mapped)pocket=row
  }
  // A single open tree pit on the sett shoulder. Only its chosen
  // centre may pass the authored pavement exclusion for canopy checks.
  const outside=(x,z,r)=>clear(x,z,r)&&!(pocket&&
    (x-pocket[0])**2+(z-pocket[1])**2<(r>0 ? .000001 : .34**2))
  if(data.mask){
    const old=data.mask.paving
    data.mask.paving=(x,z,p)=>outside(x,z)||art.paved(x,z,p)||!!old?.(x,z,p)
  }
  const trees=data.treeFits
  if(trees)data.treeFits=(x,z,p)=>!outside(x,z,p)&&!art.paved(x,z,p)&&trees(x,z,p)
}

function east(X,Z){
  // Local +x north towards Kyoto, +z east toward the shrine.
  const world=(x,z)=>[X+z,Z-x],local=(x,z)=>[Z-z,x-X]
  const door={x:X,z:Z,length:4.8,normal:yaw,primary:true}
  const rooms=[
    {id:'east',name:'東口',kind:'hall',x:-2.4,z:-9,w:4.8,d:9},
    {id:'tickets',name:'きっぷうりば',kind:'room',x:-5.9,z:-4.6,w:3.5,d:4.6},
    {id:'lockers',name:'コインロッカー',kind:'room',x:2.4,z:-4.6,w:3.5,d:4.6}
  ]
  const plan={id:'1',building:id,y:0,floorLabel:'1F',revision:1,estimated:true,partial:true,
    trainingEligible:false,mapOrigin:'generated-collision',rooms,
    source:'https://eki.jr-odekake.net/premises?id=0621613',
    doors:[[0,0,4.8,0],[-2.4,-2.26,0,4.36],[2.4,-2.26,0,4.36]],
    features:[{kind:'exit',id:id+'-east',name:'東口',x:0,z:0,publicEntry:true,outdoors:true,to:[]}],
    furniture:[],footprints:[],windows:[]}
  const plans=[plan],parts=[],hits=[],obstacles=[],glass=[],lights=[]
  const floorMapBounds={minX:X-9,maxX:X,minZ:Z-5.9,maxZ:Z+5.9}
  const room=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  const approach=(x,z,p=0)=>Math.abs(x)<=2.4+p&&z>=-p&&z<=1.55+p
  const box=(x,y,z,w,h,d,color,solid=false,tilt=0)=>{
    const row=[x,y,z,w,h,d,color,tilt]
    if(color==='glass')glass.push(row)
    else parts.push(row)
    if(solid)hits.push([...row,solid===true?undefined:solid])
  }
  const wall=(x,z,w,d,h,color)=>box(x,h/2,z,w,h,d,color,true)
  const H=3.65,ceiling=.19,soffit=H+ceiling
  // Measure the roof in the same local axes as the ticket hall. One
  // pitch from both eaves up to the narrow ceramic ridge cover.
  const center=-.85,span=14.84,ridge=-9.3,run=9.54,pitch=.22
  const slope=Math.tan(pitch),cos=Math.cos(pitch),crest=6.30,cap=6.42
  const ribStart=-8.1,ribStep=.34,ribWidth=.066,ribs=43
  function roofY(x,z){
    const d=Math.abs(z-ridge)
    if(d<=.195)return cap
    const n=Math.round((x-ribStart)/ribStep)
    const raised=n>=0&&n<ribs&&Math.abs(x-ribStart-n*ribStep)<=ribWidth/2
    return crest-d*slope+(raised ? .035/cos:0)
  }
  for(const r of rooms){
    const x=r.x+r.w/2,z=r.z+r.d/2
    box(x,-.27,z,r.w,.54,r.d,'#b7afa2')
    box(x,H+ceiling/2,z,r.w,ceiling,r.d,cream,true)
  }
  // Match the two setbacks of the mapped roof and keep the footway open.
  for(const k of [-1,1]){
    wall(k*5.99,-2.3,.18,4.6,H,cream)
    wall(k*4.15,-.09,3.5,.18,H,cream)
    wall(k*4.15,-4.69,3.5,.18,H,cream)
    wall(k*2.55,-.22,.3,.26,H,red)
    wall(k*5.71,-.22,.28,.26,H,red)
    box(k*4.14,1.79,.008,2.76,2.14,.016,ink)
    for(let j=0;j<8;j++)box(k*4.14,1+j*.23,.044,2.75,.062,.056,red)
    // Position by the top face, including the horizontal offset of
    // the normal. Both runs terminate under the ridge cover.
    const length=run-.15,mid=run-length/2
    const panel=(x,w,t,h,color)=>box(x,crest-mid*slope+h/cos-t*cos/2,
      ridge+k*(mid-t*Math.sin(pitch)/2),w,t,length/cos,color,false,k*pitch)
    panel(center,span,.2,0,slate)
    for(let j=0;j<ribs;j++)panel(ribStart+j*ribStep,ribWidth,.035,.035,'#66696a')
  }
  for(const k of [-1,1])for(let j=0;j<18;j++){
    const width=17.6-j*.98
    box(center+k*6.89,4.121+j*.107-(j===0?.005:0),-9.3,.14,j===0?.117:.107,width,j%5===0?red:cream)
  }
  box(center,cap-.11,ridge,span,.22,.39,ink)
  box(center,soffit+.11,ridge,14.12,.22,18.9,red)
  box(0,3.25,-.13,11.8,.8,.26,red,true)
  box(0,3.25,.048,3.81,.72,.1,cream)
  for(const x of [-2.86,2.86])box(x,3.73,.32,.23,.2,1.17,red)
  // Staff and railway side. The low gate flaps are visible barriers.
  wall(-4.54,-11.69,2.84,13.82,H,cream)
  wall(-2.76,-12.76,.72,11.68,H,cream)
  wall(-2.76,-4.91,.72,.26,H,cream)
  wall(-2.76,-5.98,.72,1.88,.98,cream)
  box(-2.76,2.915,-5.98,.72,1.47,1.88,cream,true)
  wall(4.16,-11.69,3.52,13.82,H,cream)
  wall(0,-13.8,4.8,9.6,H,ink)
  wall(-6.69,-9.3,1.46,15.6,H,cream)
  for(let j=0;j<4;j++){
    const x=-2.22+j*1.48
    wall(x,-8.14,.36,1.72,.94,steel)
    box(x,.97,-8.14,.36,.06,1.72,ink,true)
    box(x,1.016,-7.55,.23,.032,.28,blue)
    box(x,.71,-7.266,.18,.1,.024,'#4c9061')
    if(j<3)wall(x+.74,-8.64,1.12,.09,.81,'#64535a')
  }
  box(0,2.83,-7.79,4.8,.91,.21,ink,true)
  for(const x of [-1.58,0,1.58])box(x,3.45,-7.79,.08,.35,.08,red)
  // Counter glazing in the south office wall.
  // The glazing faces the hall and is backed by the restricted office.
  box(-2.37,1.62,-5.98,.06,1.12,1.87,'glass',{crossbar:true})
  box(-2.22,1.02,-5.98,.36,.08,2,steel,{crossbar:true})
  for(const z of [-6.92,-5.04])box(-2.37,1.62,z,.075,1.12,.05,ink)
  for(let j=0;j<3;j++){
    const x=-5.24+j*1.08
    wall(x,-4,.99,1.09,1.83,steel)
    box(x,1.71,-3.43,1,.21,.05,j===0?'#287453':blue)
    box(x,1.27,-3.43,.75,.51,.05,ink)
    box(x,1.27,-3.395,.66,.38,.02,'#b8dbe3')
    box(x,.86,-3.39,.82,.12,.13,ink,{crossbar:true})
    box(x,.71,-3.44,.44,.078,.03,blue)
  }
  for(let i=0;i<6;i++){
    const x=2.76+.52*i
    wall(x,-4.12,.51,.89,2.14,steel)
    for(let j=0;j<3;j++){
      box(x,.383+j*.69,-3.66,.49,.65,.03,'#e0e1db')
      box(x+.152,.39+j*.69,-3.632,.085,.18,.026,ink)
    }
  }
  for(let j=0;j<14;j++)box(.74,.002,-.33-j*.49,.31,.004,.474,gold)
  for(const z of [-1.26,-3.02,-5.27,-6.89])for(const x of [-1.5,1.5]){
    box(x,H-.042,z,1.15,.084,.27,ink)
    lights.push([x,H-.097,z])
  }
  for(const [x,y,z,w,h,d] of hits)for(const r of rooms){
    if(y-h/2>=1.96)continue
    const l=Math.max(x-w/2,r.x),u=Math.min(x+w/2,r.x+r.w)
    const a=Math.max(z-d/2,r.z),b=Math.min(z+d/2,r.z+r.d)
    if(u<=l||b<=a)continue
    obstacles.push([(l+u)/2,0,(a+b)/2,u-l,h,b-a])
    plan.footprints.push({kind:h>2?'partition':'furniture',points:[[l,a],[u,a],[u,b],[l,b]]})
  }
  let floor,ground,grid
  const height=(x,z)=>{
    const a=Math.max(0,Math.min(12,(x+2.4)/.4)),b=Math.max(0,Math.min(4,z*4/1.55))
    const i=Math.min(11,Math.floor(a)),j=Math.min(3,Math.floor(b)),u=a-i,v=b-j
    const A=grid[j][i],B=grid[j][i+1],C=grid[j+1][i+1],D=grid[j+1][i]
    return u>v?A*(1-u)+B*(u-v)+C*v:A*(1-v)+D*(v-u)+C*u
  }
  return {id,floorMapBounds,entryId:id+'-east',door,approach:1.55,pitch:-.09,splitContact:()=>true,
    components:lights.map((position,i)=>({id:id+'-'+i,lightSource:true,glass:false,
      light:{position,kind:'lamp',floorId:'1',color:'#fff2dc',control:'always',groupId:id}})),
    wall(){},roof(b){
      // district captures faces before invoking this hook. Empty the
      // captured array as well if the tile was triangulated again.
      if(b.faces.length)b.faces.length=0
      const datum=floor??b.base
      return {clipped:true,contactBounds:{underside:datum+soffit,top:datum+cap},
        height:(u,v)=>datum+roofY(...local(u,v))}
    },
    paved(a,b,p=0){
      const [x,z]=local(a,b)
      return approach(x,z,p)||!!room(x,z)
    },
    blockedAt(a,b){
      const [x,z]=local(a,b)
      return hits.some(([u,y,v,w,h,d])=>y-h/2<1.96&&Math.abs(x-u)<w/2&&Math.abs(z-v)<d/2)
    },
    walkAt(a,b){
      if(floor==null)return
      const [x,z]=local(a,b)
      if(room(x,z))return floor
      if(approach(x,z))return height(x,z)
    },
    mapAt(a,b,y){
      if(floor==null)return
      const [x,z]=local(a,b),r=room(x,z),feet=y+ground(X,Z)-floor
      if(!r||z>=0||feet<-.5||feet>H)return
      return {name,id:'1',plans,room:r.name,x,z,planAngle:-yaw,obstacles,outline:true}
    },
    interior(b,ctx){
      ground=ctx.ground
      const pt=(i,j)=>world(-2.4+i*.4,j*1.55/4)
      const grades=Array.from({length:5},(_,j)=>Array.from({length:13},(_,i)=>ground(...pt(i,j))))
      floor=Math.max(...grades[0])+.105
      grid=grades.map((row,j)=>row.map(g=>j===0?floor:Math.max(g+.09,floor+(g+.09-floor)*j/4)))
      const point=(i,j)=>{const [x,z]=pt(i,j);return [x,grid[j][i],z]}
      for(let i=0;i<12;i++)for(let j=0;j<4;j++){
        const A=point(i,j),B=point(i+1,j),C=point(i+1,j+1),D=point(i,j+1)
        ctx.tri(A,D,C,'#afa99f');ctx.tri(A,C,B,'#afa99f')
      }
      const {store,solid,offset}=ctx
      if(!store)return
      const {x:ox,z:oz,y:oy}=offset
      function hit(x,z,w,d,l,h,kind,more){
        const [a,b]=world(x,z)
        store.add(solid(a+ox,b+oz,w/2,d/2,yaw,oy+l,oy+h,kind,more))
      }
      for(const [x,y,z,w,h,d,,,more] of hits)hit(x,z,w,d,floor+y-h/2,floor+y+h/2,'wall',more)
      // district installs the clipped sampler inside the mapped ring.
      // Carry it to the visible overhang only, without a second roof
      // contact over the concourse. No full-height wall at the eave.
      const ring=b.rim[0],datum=floor
      const [rx,rz]=world(center,ridge)
      store.add(solid(ox+rx,oz+rz,run,span/2,0,oy+datum+crest-run*slope-.22,oy+datum+cap,'roof',{
        footprint(u,v){
          const a=u-ox,b=v-oz
          let inside=false
          for(let i=0,j=ring.length-1;i<ring.length;j=i++){
            const [x,z]=ring[i],[p,q]=ring[j]
            if((z>b)!==(q>b)&&a<x+(p-x)*(b-z)/(q-z))inside=!inside
          }
          return !inside
        },
        sampleTop:(u,v)=>oy+datum+roofY(...local(u-ox,v-oz))
      }))
      for(const r of rooms)hit(r.x+r.w/2,r.z+r.d/2,r.w,r.d,floor-.54,floor,'roof')
      hit(0,.775,4.8,1.55,Math.min(...grid.flat())-.32,Math.max(...grid.flat()),'smooth',
        {stair:true,sampleTop(a,b){return oy+height(...local(a-ox,b-oz))}})
    },
    drawElevation(b,{i,box,parent,T}){
      if(i!==0)return true
      if(floor==null)return true
      b.doors.push({...door,y:floor})
      const release=bindVisitSlab(ground,parent,[X,Z,0,1],[[-5.9,5.9,0,4.6],[-2.4,2.4,4.6,9]])
      const root=new T.Group()
      root.position.set(X,floor,Z);root.rotation.y=yaw;parent.add(root)
      const rain=G.sys.rainCovers??=new Map()
      rain.set(root,rooms.map(r=>({x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.54,top:soffit})))
      const unit=new T.BoxGeometry(),owned=[unit]
      function mat(m){owned.push(m);return m}
      const warm=mat(new T.MeshBasicMaterial({color:0xfff1d8}))
      const pane=mat(new T.MeshPhongMaterial({color:0xb8dddf,opacity:.29,transparent:true,depthWrite:false}))
      const roof=mat(new T.MeshLambertMaterial({vertexColors:false}))
      const pitched=parts.filter(p=>p[7])
      const tiles=new T.InstancedMesh(unit,roof,pitched.length),pose=new T.Object3D()
      pitched.forEach(([x,y,z,w,h,d,color,t],n)=>{
        pose.position.set(x,y,z);pose.rotation.x=t;pose.scale.set(w,h,d);pose.updateMatrix()
        tiles.setMatrixAt(n,pose.matrix);tiles.setColorAt(n,new T.Color(color))
      })
      root.add(tiles)
      for(const [x,y,z,w,h,d,color,t] of parts)if(!t){
        const [a,b]=world(x,z)
        box(a,floor+y,b,w,h,d,yaw,color)
      }
      for(const [x,y,z,w,h,d] of glass){
        const m=new T.Mesh(unit,pane)
        m.position.set(x,y,z);m.scale.set(w,h,d);m.userData.glass=true;root.add(m)
      }
      lights.forEach(([x,y,z],j)=>{
        const lamp=new T.Mesh(unit,warm)
        lamp.position.set(x,y,z);lamp.scale.set(1.08,.026,.217);lamp.userData.lightSource=true;root.add(lamp)
        if(j===0||j===5){
          const light=new T.PointLight(0xffefd7,10,7,2)
          light.position.set(x,y-.04,z);root.add(light)
        }
      })
      function sign(y,z,w,h,text,bg,fg){
        const canvas=document.createElement('canvas')
        canvas.width=1024;canvas.height=Math.round(1024*h/w)
        const g=canvas.getContext('2d')
        if(!g)return
        g.fillStyle=bg;g.fillRect(0,0,1024,canvas.height)
        g.fillStyle=fg;g.font='bold '+Math.floor(canvas.height*.58)+'px sans-serif'
        g.textAlign='center';g.textBaseline='middle';g.fillText(text,512,canvas.height*.51,985)
        const map=mat(new T.CanvasTexture(canvas));map.colorSpace=T.SRGBColorSpace
        const m=new T.Mesh(mat(new T.PlaneGeometry(w,h)),mat(new T.MeshBasicMaterial({map})))
        m.position.set(0,y,z);root.add(m)
      }
      sign(3.25,.102,3.74,.68,'JR   稲荷駅   Inari',cream,blue)
      sign(2.83,-7.677,4.64,.74,'1  京都   Kyoto      2  奈良   Nara',ink,'#ffcc68')
      parent.addEventListener('removed',function clear(){
        parent.removeEventListener('removed',clear)
        release?.();rain.delete(root);tiles.dispose()
        for(const item of owned)item.dispose()
      })
      return true
    }}
}

// North of the first torii. OFM 20261227, OSM contributors, 14/14371/6491.
// https://www.apis.co.jp/stores/574/ 72-1, west porch only.
// https://www.nozoeshikaiin.net/ and https://nozoeshikaiin.com/clinic/index.html
// 72-3, east end of south facade. Estimated section, bays and waiting
// room dimensions. No clinical areas, residences or dispensing access.
function frontages(data,gx,gz){
  const all=new Set()
  for(const part of data.cells.values())for(const h of part.houses)all.add(h)
  for(const clinic of [false,true]){
    const outline=clinic?[[ -131.13,1.49],[-116.94,1],[-117.43,-6.34],[-129.66,-5.85],[-131.13,-5.85]]:
      [[-150.70,1],[-132.11,1],[-132.11,-4.87],[-151.19,-4.38]]
    const find=(h,[u,v])=>h.rim[0].find(([x,z])=>Math.hypot(x-gx-u,z-gz-v)<.59)
    const matches=[...all].filter(h=>h.rim?.length===1&&h.rim[0].length===outline.length&&outline.every(p=>find(h,p)))
    if(matches.length!==1)continue
    const [h]=matches
    if(h.protected||h.authored||h.campusArt||h.profile||h.model||h.part||h.lift||
       h.residence||h.tiered||h.entryId||h.draw||h.edited||h.measured)continue
    const art=omoteBays(clinic,outline.map(p=>find(h,p)))
    Object.assign(h,handmade,{campusArt:art,name:art.name,anchor:art.door,height:art.height,
      levels:clinic?2:3,faces:[],ridges:[],fittings:null,shape:'flat',roofHeight:0,
      pitched:false,unknown:false,colour:art.color,tile:'#555354'})
  }
}

function omoteBays(clinic,ring){
  const [[X,Z],[U,V]]=ring,W=Math.hypot(U-X,V-Z),yaw=Math.atan2(Z-V,U-X)
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,z)=>[X+x*c+z*s,Z-x*s+z*c]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const D=clinic?7.31:5.35
  const id=clinic?'inari-nozoe':'inari-apis',name=clinic?'のぞえ歯科医院':'アピス薬局 伏見稲荷店'
  const color=clinic?'#ebe9df':'#af9378',trim='#504846',metal='#abaeaa',white='#f0ebdc',H=clinic?7.56:10.62
  const parts=[],hits=[],panes=[],glow=[],seats=[],signs=[],obstacles=[],footprints=[],windows=[]
  const add=(x,y,z,w,h,d,t=color,solid=false,r=0)=>{
    const row=[x,y,z,w,h,d,t,r]
    if(t==='pane')panes.push(row)
    else if(t==='lamp')glow.push(row)
    else parts.push(row)
    if(solid)hits.push(row)
  }
  const post=(x,z,w,d,h=3,t=color)=>add(x,h/2,z,w,h,d,t,true)
  const label=(x,y,z,w,h,r,str,bg,fg)=>signs.push([x,y,z,w,h,r,str,bg,fg])
  const [a,b]=world(11.35,-1.32)
  const door=clinic?{x:a,z:b,normal:yaw,length:1.48,primary:true}:undefined
  const rooms=[{id:'wait',name:'待合室',kind:'room',x:3.75,z:-3.86,w:6.05,d:3.86},
    {id:'entry',name:'玄関',kind:'hall',x:9.8,z:-3.86,w:3.38,d:2.54}]
  const plan={building:id,id:'1',floorLabel:'1F',revision:1,y:0,estimated:true,partial:true,
    trainingEligible:false,mapOrigin:'generated-collision',rooms,doors:[[11.35,-1.32,1.48,0],[9.8,-2.59,0,2.38]],
    features:[{id:id+'-south',name:'出入口',kind:'exit',x:11.35,z:-1.32,publicEntry:true,outdoors:true,to:[]}],
    source:'https://nozoeshikaiin.com/clinic/index.html',windows,footprints,furniture:[]}
  const plans=[plan]
  const furnish=(x,z,w,d,h,t)=>{
    add(x,h/2,z,w,h,d,t,true)
    obstacles.push([x,0,z,w,h,d])
    footprints.push({kind:'furniture',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,z+j*d/2])})
  }
  // Each window replaces a section of wall. Recessed rails and side
  // returns carry the upper spandrel, with a view through the actual gap.
  function bays(l,r,y,z,n,blind=false){
    const pitch=(r-l)/n
    add((l+r)/2,y+.49,z,r-l,.98,.17,color,y===0)
    add((l+r)/2,y+2.78,z,r-l,.44,.17)
    for(let i=0;i<n;i++){
      const x=l+(i+.5)*pitch,w=pitch-.61
      for(const k of [-1,1]){
        add(x+k*(pitch-.305)/2,y+1.77,z,.305,1.58,.17,color,y===0)
        add(x+k*w/2,y+1.77,z,.068,1.58,.16,trim)
        add(x,y+1.77+k*.757,z,w,.066,.18,trim)
      }
      add(x,y+1.77,z,w,1.45,.03,'pane',y===0)
      add(x,y+1.77,z,.048,1.45,.08,trim)
      if(blind){
        if(x-w/2>=3.75)windows.push([x-w/2,z,x+w/2,z])
        for(let j=0;j<16;j++)add(x,1.08+j*.09,z-.09,w,.044,.027,'#d9d8ce')
      }
    }
  }
  // Follow the irregular rear and return edges. The pharmacy colonnade
  // opens west, the dental entrance opens south.
  for(let i=1;i<ring.length;i++){
    const [x,z]=local(...ring[i]),[u,v]=local(...ring[(i+1)%ring.length])
    const l=Math.hypot(u-x,v-z),r=-Math.atan2(v-z,u-x)
    const low=!clinic&&i===3?6.3:-1
    add((x+u)/2,(low+H-.28)/2,(z+v)/2,l,H-.28-low,.16,color,true,r)
  }
  const start=clinic?0:2.56
  add((start+W)/2,-.54,-D/2,W-start,1,D,'#847c73')

  add(W/2,H-.085,.06,W+.18,.17,.25,'#65605b')

  add(W/2,3.1,-D/2,W,.2,D,white)
  add(W/2,3.4,-.02,W,.4,.22)
  for(let j=0;j<7;j++)add(W/2,3.23+j*.05,.096,W,.009,.015,clinic?'#cac7bf':'#907562')
  if(clinic){
    bays(0,3.75,0,0,1,true)
    bays(3.75,9.8,0,0,2,true)
    bays(0,W,3.6,0,4)
    add(W/2,6.94,0,W,.68,.18)
    for(const x of [1,5,9,13])add(x,6.84,.16,.32,.19,.33,metal)
    post(9.8,-.65,.15,1.3)
    post(13.18,-2.59,.15,2.54)
    post(13.67,-1.32,W-13.18,.14)
    post(13.84,-.16,.23,.23,3,'#99716b')
    // Sliding glass parked against the east sidelight for public hours.
    for(const [l,r] of [[9.8,10.61],[12.09,13.18]]){
      add((l+r)/2,1.12,-1.32,r-l,2.24,.038,'pane',true)
      for(const x of [l,r])post(x,-1.32,.069,.13,2.24,metal)
    }
    add(12.56,1.12,-1.21,.88,2.21,.044,'pane')
    for(const x of [12.12,12.99])add(x,1.12,-1.21,.046,2.24,.065,metal)
    add(11.49,2.62,-1.32,3.38,.76,.16,metal)
    for(const x of [10.38,11.55,12.72])add(x,2.92,-.66,.17,.16,.17,'lamp')
    add(9.39,2.89,.72,.41,.65,1.41,'#513a32')
    for(const k of [-1,1])label(9.39+k*.213,2.89,.72,1.38,.62,k*Math.PI/2,name,'#513a32',white)
    label(9.39,2.89,1.432,.4,.61,0,'歯','#513a32',white)
    post(8.46,-3.93,9.44,.14)
    post(3.68,-3.1,.14,1.53)
    post(3.68,-.49,.14,.98)
    add(3.68,2.69,-1.655,.14,.62,1.36,white)
    add(3.68,1.67,-1.655,.04,1.41,1.36,'pane',true)
    furnish(4,-1.65,.51,1.36,.96,white)
    add(3.77,2.54,-1.655,.28,.34,1.36,trim)
    label(3.92,2.54,-1.655,1.33,.32,Math.PI/2,'受 付',trim,white)
    add(4.07,.986,-1.82,.24,.05,.32,'#536e88')
    for(let i=0;i<16;i++)add(8.465,-.02,-3.86+(i+.5)*2.54/16,9.43,.04,2.54/16,i%3?'#cea370':'#d8b17d')
    for(let i=0;i<8;i++)add(6.775,-.02,-1.32+(i+.5)*.165,6.05,.04,.165,i%3?'#cea370':'#d8b17d')
    add(11.88,-.02,-.66,4.16,.04,1.32,'#b77958')
    add(11.35,.004,-1.32,1.48,.008,.086,metal)
    for(const [x,z,w,k] of [[6.71,-.48,4.04,1],[6.25,-3.43,2.8,-1]]){
      furnish(x,z,w,.67,.46,'#b89775')
      add(x,.77,z+k*.27,w,.62,.12,'#c5a787',true)
      for(let i=1;i<5;i++)add(x+w*(i/5-.5),.78,z+k*.202,.014,.54,.02,'#957962')
      seats.push([x,z,w,k])
    }
    furnish(9.23,-.49,.94,.75,.73,white)
    add(9.25,1.04,-.42,.11,.57,.69,trim)
    add(9.185,1.04,-.42,.02,.46,.58,'#664537')
    add(9.27,2.52,-.21,.94,.35,.28,white)
    for(const x of [5.4,8.4,11.55])add(x,2.95,-2,1.17,.1,.14,'lamp')
  }else{
    // Green west fascia, polished columns, open balcony and recessed
    // lower glazing behind the hedge. No invented south shop entrance.
    const l=2.56
    bays(l,W,0,-.72,5)
    // Light reflected in the west entrance and the horizontal rails
    // visible behind the glass in the branch photograph.
    for(const x of [3.22,4.64])add(x,2.81,-2.76,.14,.06,1.94,'lamp')
    for(const z of [-1.86,-3.7]){
      add(4.75,.49,z,.46,.98,.84,'#baa387')
      for(const y of [1,1.32,1.64,1.96])add(4.75,y,z,.49,.048,.86,white)
    }
    post(l,-.735,.18,1.47)
    post(l,-4.77,.18,1.16)
    add(l,1.17,-2.83,.046,2.34,2.72,'pane',true)
    for(const z of [-4.19,-3.29,-2.37,-1.47])post(l,z,.1,.072,2.34,trim)
    add(2.515,1.11,-2.83,.04,.056,2.72,metal)
    add(l,2.67,-2.83,.17,.66,2.72)
    add(.05,2.87,-2.75,.25,.56,4.54,trim)
    label(-.083,2.87,-2.75,4.53,.54,-Math.PI/2,'✤ apis   アピス薬局   伏見稲荷店','#126659',white)
    for(const z of [-.42,-5.03]){
      post(.1,z,.23,.23,6.3,metal)
      add(.1,.08,z,.31,.16,.31,trim)
      add(.1,3.18,z,.27,.07,.27,trim)
    }
    add(.18,3.66,-2.72,.24,1.02,4.74)
    add(.18,4.2,-2.72,.26,.065,4.74,metal)
    bays(l,W,3.2,-1.18,5)
    add(l,4.7,-3.24,.16,3,4.16)
    add(W/2,3.98,0,W,.76,.2)
    add(W/2,4.46,0,W,.06,.13,metal)
    for(let j=1;j<36;j++)add(W*j/36,4.4,0,.028,.14,.04,metal)
    for(const x of [4,8,12,16]){
      add(x,5.77,-.91,.81,.49,.44,'#d6d1bf')
      for(let j=0;j<5;j++)add(x,5.6+.08*j,-.675,.64,.024,.034,'#817d71')
    }
    add(.15,4.34,-2.75,.1,.06,4.8,metal)
    add(W/2,6.25,-D/2,W,.1,D)
    add(W/2,6.72,0,W,.84,.19)
    bays(0,W,7.14,0,5)
    add(W/2,10.24,0,W,.2,.19)
    for(let j=1;j<95;j++)add(W*j/95,6.76,.105,.012,.74,.018,'#83705f')
    for(const x of [1,1.9,3.8,6.8])add(x,2.95,-2.67,.18,.1,.87,'lamp')
  }
  // The hedge is on the building side of the stone lantern, outside
  // the doorway. Footings follow the local hillside in interior().
  const hedge=clinic?[.5,9.05]:[1.4,W-.56]
  const [left,right]=hedge
  const approach=(x,z)=>clinic?x>=9.8&&x<=13.96&&z>=-1.32&&z<=2.06:
    x>=-.45&&x<=2.56&&z>=-5.28&&z<=-.12
  const room=(x,z)=>rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
  let floor,ground,origin,edge
  const ramp=(x,z)=>{
    const t=Math.max(0,Math.min(1,clinic?z/2.06:(2.56-x)/3.01))
    const q=Math.max(0,Math.min(3.99999,4*(clinic?(x-9.8)/4.16:(z+5.28)/5.16)))
    const i=Math.floor(q),u=q-i
    return floor+(edge[i]-floor)*Math.min(t,1-u)+(edge[i+1]-floor)*Math.max(0,t+u-1)
  }
  const bounds=rooms.flatMap(r=>[world(r.x,r.z),world(r.x+r.w,r.z+r.d),world(r.x,r.z+r.d),world(r.x+r.w,r.z)])
  const xs=bounds.map(p=>p[0]),zs=bounds.map(p=>p[1])
  return {id,name,color,height:H,door,entryId:clinic?id+'-south':undefined,approach:4.45,pitch:-.08,
    floorMapBounds:clinic?{minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)}:undefined,
    wall(){},splitContact:()=>true,
    components:glow.map(([x,y,z],i)=>({id:id+'-light-'+i,lightSource:true,glass:false,
      light:{position:[x,y,z],kind:'lamp',color:'#fff1df',floorId:'1',control:'always',groupId:id}})),
    roof(h,cap,{tri,quad}){
      h.faces.length=0
      const top=(floor??h.base)+H
      const [u,v]=world(W/2,-D/2)
      for(let i=0;i<ring.length;i++){
        const [x,z]=ring[i],[m,n]=ring[(i+1)%ring.length]
        const A=[x,top,z],B=[m,top,n],C=[m,top-.28,n],E=[x,top-.28,z]
        tri([u,top,v],A,B,'#696664')
        tri([u,top-.28,v],C,E,white)
        quad(A,E,C,B,'#555454')
      }
      return {clipped:true,contactBounds:{underside:top-.28,top},height:()=>top}
    },
    blockedAt(u,v){
      const [x,z]=local(u,v)
      if(x>=left&&x<=right&&Math.abs(z-.59)<.34)return true
      if(hits.some(([a,y,b,w,h,d,,r])=>y-h/2<1.95&&Math.abs((x-a)*Math.cos(r)-(z-b)*Math.sin(r))<w/2&&
        Math.abs((x-a)*Math.sin(r)+(z-b)*Math.cos(r))<d/2))return true
      if(approach(x,z)||clinic&&room(x,z))return false
      return x>=0&&x<=W&&z<=0&&z>=-D
    },
    walkAt(u,v){
      if(floor==null)return
      const [x,z]=local(u,v)
      if(clinic&&room(x,z))return floor
      if(approach(x,z))return ramp(x,z)
    },
    mapAt:clinic?function(u,v,y){
      if(floor==null)return
      const [x,z]=local(u,v),r=room(x,z),feet=y+ground(a,b)-floor
      if(r&&feet>=-.45&&feet<3)return {name,id:'1',plans,room:r.name,x,z,planAngle:-yaw,obstacles,outline:true}
    }:undefined,
    interior(h,ctx){
      ground=ctx.ground
      origin=ctx.offset
      const pt=(i,t)=>clinic?world(9.8+i*1.04,t*2.06):world(2.56-3.01*t,-5.28+i*1.29)
      const indices=[0,1,2,3,4]
      floor=Math.max(...indices.map(i=>ground(...pt(i,0))))+.11
      edge=indices.map(i=>ground(...pt(i,1))+.089)
      const point=(i,t)=>{const [x,z]=pt(i,t);return [x,t?edge[i]:floor,z]}
      for(let i=0;i<4;i++){
        const A=point(i,0),B=point(i+1,0),C=point(i,1),E=point(i+1,1)
        const tile=clinic?i%2?'#b77958':'#ac704f':i%2?'#8b8882':'#97948f'
        ctx.tri(A,C,B,tile);ctx.tri(B,C,E,tile)
      }
      const {box,store,offset,solid}=ctx
      function contact(x,z,w,d,lo,hi,r=0,more){
        if(!store)return
        const [u,v]=world(x,z)
        store.add(solid(offset.x+u,offset.z+v,w/2,d/2,yaw+r,lo+offset.y,hi+offset.y,more?'smooth':'wall',more??(lo>floor+.45&&lo<floor+1.15?{crossbar:true}:undefined)))
      }
      for(const [x,y,z,w,h,d,,r] of hits)contact(x,z,w,d,floor+y-h/2,floor+y+h/2,r)
      const side=clinic?4.16:3.01,depth=clinic?3.38:5.16
      const base=floor,limits=edge
      contact(clinic?11.88:1.055,clinic?.37:-2.7,side,depth,Math.min(base,...limits)-.35,
        Math.max(base,...limits),0,{stair:true,noGrip:true,sampleTop(u,v){return offset.y+ramp(...local(u-offset.x,v-offset.z))}})
      if(clinic){
        contact(8.465,-2.59,9.43,2.54,base-.65,base,0,{stair:true,noGrip:true})
        contact(6.775,-.66,6.05,1.32,base-.65,base,0,{stair:true,noGrip:true})
      }
      const n=Math.ceil((right-left)/.78),w=(right-left)/n
      for(let i=0;i<n;i++){
        const x=left+w*(i+.5),[u,v]=world(x,.59),g=ground(u,v),h=(clinic?.96:1.71)+.07*Math.cos(i*3)
        box(u,g+.06,v,w,.24,.68,yaw,'#655444')
        box(u,g+h/2+.15,v,w,h,.64,yaw,['#55643d','#485934','#536337'][i%3])
        contact(x,.59,w,.68,g-.06,g+h+.15)
      }
    },
    drawElevation(h,{i,T,box,parent}){
      if(i!==0)return true
      if(floor==null)return false
      if(door)h.doors.push({...door,y:floor})
      for(const [x,y,z,w,l,d,t,r] of parts){
        const [u,v]=world(x,z)
        box(u,floor+y,v,w,l,d,yaw+r,t)
      }
      const root=new T.Group(),owned=[]
      root.position.set(X,floor,Z);root.rotation.y=yaw;parent.add(root)
      const keep=o=>{owned.push(o);return o}
      const unit=keep(new T.BoxGeometry())
      for(const rows of [panes,glow]){
        const glass=rows===panes
        const material=keep(glass?new T.MeshPhongMaterial({color:0xafc9ce,transparent:true,opacity:.38,depthWrite:false}):
          new T.MeshBasicMaterial({color:0xffefd1}))
        const mesh=keep(new T.InstancedMesh(unit,material,rows.length)),pose=new T.Object3D()
        rows.forEach(([x,y,z,w,l,d],j)=>{
          pose.position.set(x,y,z);pose.scale.set(w,l,d);pose.updateMatrix();mesh.setMatrixAt(j,pose.matrix)
        })
        mesh.userData[glass?'glass':'lightSource']=true;root.add(mesh)
      }
      for(const [x,y,z,w,l,r,str,bg,fg] of signs){
        const canvas=document.createElement('canvas')
        canvas.width=512;canvas.height=Math.round(512*l/w)
        const g=canvas.getContext('2d')
        if(!g)continue
        g.fillStyle=bg;g.fillRect(0,0,512,canvas.height)
        g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle'
        g.font='bold '+Math.round(canvas.height*.63)+'px sans-serif'
        g.fillText(str,256,canvas.height*.5,485)
        const map=keep(new T.CanvasTexture(canvas));map.colorSpace=T.SRGBColorSpace
        const m=new T.Mesh(keep(new T.PlaneGeometry(w,l)),keep(new T.MeshBasicMaterial({map})))
        m.position.set(x,y,z);m.rotation.y=r;root.add(m)
      }
      const insideSeat={get inside(){
        const p=G.player?.pos
        if(!p||!origin||Math.abs(p.y-origin.y-floor)>1)return false
        return !!room(...local(p.x-origin.x,p.z-origin.z))
      }}
      for(const [x,z,w,k] of seats){
        const [u,v]=world(x,z),matrix=new T.Matrix4().makeRotationY(yaw+(k===1?Math.PI:0))
        matrix.scale(new T.Vector3(w/2.78,.46/.52,1)).setPosition(u,floor,v)
        addBench(parent,matrix,origin,insideSeat)
      }
      const rain=G.sys.rainCovers??=new Map()
      rain.set(root,[{x:W/2,z:-D/2,w:W,t:D,bottom:-.72,top:3}])
      const release=clinic?bindVisitSlab(ground,parent,[X,Z,c,s],[[3.75,13.18,1.32,3.86],[3.75,9.8,0,1.32]]):null
      parent.addEventListener('removed',function clear(){
        parent.removeEventListener('removed',clear)
        release?.();rain.delete(root)
        for(const o of owned)o.dispose()
      })
      return true
    }}
}
