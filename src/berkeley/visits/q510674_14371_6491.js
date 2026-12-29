// map-ref: Q510674-east-1 | JR Inari, Kyoto
// https://eki.jr-odekake.net/premises?id=0621613 (2026-12-13)
// https://eki.jr-odekake.net/barrierfree?id=0621613
// OpenStreetMap contributors ODbL, OFM 20261220 14/14371/6491.
// East public concourse only. The gates separate the paid network.
// Do not claim the platforms, footbridges or the west entrance.
import {omoteHard} from '../reviewed/fushimi.js'
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'

const id='Q510674',name='JR 稲荷駅',yaw=Math.PI/2
const red='#bb3724',cream='#eee6d5',slate='#474c52',steel='#a4aaae'
const ink='#263039',blue='#126197',gold='#e9b64a'
export function apply(data,frame,key,i,j){
  if(i!==14371||j!==6491)return
  const [a,b]=frame.position(34.96711483,135.77232414)
  const [gx,gz]=frame.position(34.967131,135.772653)
  const clear=(x,z,r)=>omoteHard(x-gx,z-gz,r)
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
  if(data.mask){
    const old=data.mask.paving
    data.mask.paving=(x,z,p)=>clear(x,z)||art.paved(x,z,p)||!!old?.(x,z,p)
  }
  const trees=data.treeFits
  if(trees)data.treeFits=(x,z,p)=>!clear(x,z,p)&&!art.paved(x,z,p)&&trees(x,z,p)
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
    box(center+k*6.89,4.121+j*.107,-9.3,.14,.107,width,j%5===0?red:cream)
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
