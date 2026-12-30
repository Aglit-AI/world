// Pier 70, 20th Street. OpenStreetMap contributors via OpenFreeMap.
// Both buildings share the same street frame and visit lifecycle.
import {handmade,preserved} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {addBench} from '../../worlds/earth/benches.js'
import {installLifts} from '../libraryLifts.js'
import {G} from '../../core.js'
import {locale} from '../../i18n.js'

const source='https://www.sfport.com/files/FileCenter/Documents/2353-RFP-20thSt-P70-10-4-11.pdf'
const label=(en,es)=>locale.startsWith('es')?es:en
const oak='#b98355',iron='#294841',chalk='#eee5d2',slate='#39454b',orange='#f56722'
const sites=[
  {id:'yc104',name:'Y Combinator',address:'560 20th Street',depth:20.3,
   marks:[[356,2349],[256,2356],[254,2321],[351,2305]],levels:[
     ['B2',-6.8,'Plant room','Sala de máquinas','Storage','Almacén'],
     ['B1',-3.4,'Workshop','Taller','Archives','Archivo'],
     ['F1',0,'Founder dining hall','Comedor de fundadores','Reception','Recepción'],
     ['F2',5.4,'Engineering','Ingeniería','Meeting rooms','Salas de reuniones'],
     ['F3',10.8,'Creative office','Oficina creativa','Film studio','Estudio de cine'],
     ['R',15,'Roof terrace','Terraza','Roof terrace','Terraza']]},
  {id:'yc102',name:'Y Combinator · Powerhouse',address:'580 20th Street',depth:14.5,
   marks:[[242,2350],[157,2357],[154,2326],[240,2319]],levels:[
     ['B1',-3.6,'Production','Producción','Equipment','Equipos'],
     ['F1',0,'Powerhouse','Sala de máquinas','Lounge','Salón'],
     ['M1',4.4,'Gallery','Galería','Gallery','Galería']]}
]

export function apply(data,frame,key,i,j){
  if(i!==2622||j!==6333)return
  for(const site of sites){
    const points=site.marks.map(([x,z])=>[(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span])
    const matches=[]
    for(const cell of data.cells.values())for(const b of cell.houses){
      if(!b.rim?.[0]||b.rim.length!==1)continue
      const ring=b.rim[0],indices=points.map(([x,z])=>ring.findIndex(([u,v])=>Math.hypot(x-u,z-v)<.65))
      if(indices.every(n=>n>=0)&&indices[1]===(indices[0]+1)%ring.length)matches.push([b,indices[0]])
    }
    if(matches.length!==1)continue
    const [b,edge]=matches[0]
    if(preserved(b)||b.authored||b.campusArt||b.model||b.profile||b.lift||b.part||b.tiered)continue
    fit(data,b,edge,site)
  }
}

function fit(data,b,edge,{id,name,address,levels,depth:D}){
  const hall=id==='yc102',rim=b.rim[0],a=rim[edge],u=rim[(edge+1)%rim.length]
  const ox=(a[0]+u[0])/2,oz=(a[1]+u[1])/2
  const angle=Math.atan2(u[1]-a[1],a[0]-u[0]),c=Math.cos(angle),s=Math.sin(angle)
  const W=Math.hypot(a[0]-u[0],a[1]-u[1])/2
  const world=(x,z)=>[ox+x*c+z*s,oz-x*s+z*c]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const rise=hall?0:.60,leafWidth=hall?1.3:1,doorZ=hall?-.43:-.18
  const door={id:id+'-20th',x:ox,z:oz,normal:angle,length:2*leafWidth,primary:true,side:address}
  const H=hall?11.7:15,brick=hall?'#eee8dc':'#a4543d',stone=hall?'#dbcfb6':'#bd8c69'
  const left=-W+3,right=left+9,back=-D+1,front=back+2
  const liftX=-5,liftZ=-D+2.9,shaft=id+'-lift'
  const inShaft=(x,z)=>!hall&&Math.abs(x-liftX)<1.5&&z<liftZ&&z>liftZ-2.55
  const stops=levels.map(f=>f[0]).filter(f=>f!=='R')
  let car,cabin,contact,gates=[]
  const pieces=[],hits=[],panes=[],lights=[],steps=[]
  const box=(x,y,z,w,h,d,color)=>pieces.push([x,y,z,w,h,d,color])
  const block=(x,y,z,w,h,d,color)=>{
    hits.push([x,y,z,w,h,d])
    if(color)box(x,y+h/2,z,w,h,d,color)
  }
  const plans=levels.map(([floor,y,en,es,en2,es2],k)=>{
    const cut=hall?W-6:7
    const rooms=[
      {id:'main',name:label(en,es),kind:'room',x:-W,z:-D,w:W+cut,d:D,labelAt:[-4,-D*.42]},
      {id:'east',name:label(en2,es2),kind:'room',x:cut,z:-D,w:W-cut,d:D,labelAt:[(W+cut)/2,-D*.45]}]
    const features=[],doors=[[cut,floor==='F3'?-7.2:-D/2,2,Math.PI/2]]
    if(floor==='R'){
      rooms.pop();rooms[0].w=2*W;doors.length=0
    }else if(!hall){
      doors.push([liftX,liftZ,1.56,0])
      features.push({id:shaft,connectionId:shaft,kind:'lift',x:liftX,z:liftZ,name:label('Elevator','Ascensor'),
        liftDir:1,shaftClear:true,to:stops.filter(f=>f!==floor)})
    }
    if(hall&&y>=0){
      rooms.pop()
      Object.assign(rooms[0],{w:W*2,d:y?4.4:D,labelAt:[4,y?-D+2:-5]})
      doors.length=0
      if(!y)features.push({id:'engine',kind:'activity',name:label('Air compressor','Compresor de aire'),x:2,z:-7,to:[]})
    }
    if(!y){
      doors.unshift([0,0,2*leafWidth,0])
      features.push({id:'street',kind:'exit',name:address,x:0,z:0,outdoors:true,publicEntry:true,to:[]})
    }
    for(const dir of [-1,1]){
      const dest=levels[k+dir]
      if(!dest)continue
      const link=id+'-flight-'+Math.min(k,k+dir)
      features.push({id:link,connectionId:link,kind:'stairs',name:dest[0],to:[dest[0]],x:dir>0?left-1:right+1,z:back+1})
    }
    return {building:id,id:floor,floorLabel:floor,revision:3,estimated:true,partial:true,source,y,rooms,features,doors,windows:[],furniture:[],footprints:[]}
  })
  // The east wing opens off a central passage. Use the same gap on both maps.
  function serviceWing(p,cut,h){
    const y=p.y,wallZ=hall?-10:-14.8,mid=hall?cut:cut+8
    const south=p.rooms[1]
    Object.assign(south,{z:wallZ,d:-wallZ,labelAt:[(cut+W)/2,wallZ*.48]})
    const uses={
      B2:[['Electrical room','Sala eléctrica'],['Pumps','Bombas']],
      B1:[['Vault','Cámara'],['Records','Documentos']],
      F1:[['Kitchen','Cocina'],['Restrooms','Aseos']],
      F2:[['Office hours','Tutorías'],['Meeting room','Sala de reunión']]
    }
    const bays=hall?[[cut,W,'Kitchen','Cocina']]:[[cut,mid,...uses[p.id][0]],[mid,W,...uses[p.id][1]]]
    if(!hall)block(mid,y,(wallZ-D)/2,.14,h,D+wallZ,chalk)
    for(const [i,[l,r,en,es]] of bays.entries()){
      const x=(l+r)/2,z=(wallZ-D)/2,w=r-l,d=D+wallZ
      p.rooms.push({id:'service'+i,name:label(en,es),kind:'room',x:l,z:-D,w,d,labelAt:[x,z]})
      p.doors.push([x,wallZ,1.6,0])
      for(const sign of [-1,1])block(x+sign*(w+1.6)/4,y,wallZ,(w-1.6)/2,h,.14,chalk)
      block(x,y+2.54,wallZ,1.6,h-2.54,.14,oak)
      if(en==='Kitchen'){
        block(x,y,-D+.75,w-.8,.94,.84,slate)
        box(x,y+.95,-D+.75,w-.7,.055,.89,chalk)
        block(r-.85,y,-D+1.9,.98,2.23,1.08,'#96a2a5')
        for(const sign of [-1,1])box(x+sign*.3,y+1,-D+.7,.45,.04,.48,iron)
      }else if(en==='Restrooms'){
        for(const a of [l+1.3,l+3.3,l+5.3]){
          block(a,y,-D+1,.56,.49,.8,chalk)
          block(a+.91,y,-D+1.37,.1,2.12,2.2,slate)
        }
        block(r-.8,y,z,.75,.85,2.3,chalk)
        box(r-.37,y+1.54,z,.05,1.08,2.3,'#99bdc0')
      }else if(p.id==='F2'){
        table(x,y,z-.3,3.4)
        box(x,y+1.8,-D+.32,3.2,1.65,.13,slate)
      }else{
        for(const a of [l+1,r-1]){
          block(a,y,z,1.08,2.25,d-1.25,slate)
          for(let n=0;n<4;n++)box(a,y+.42+n*.5,z+(d-1.25)/2,.85,.3,.05,oak)
        }
      }
    }
  }
  function slab(l,r,n,f,y){
    if(!hall&&y<H&&n<liftZ&&f>liftZ-2.55&&l<liftX+1.5&&r>liftX-1.5){
      const a=Math.max(l,liftX-1.5),b=Math.min(r,liftX+1.5)
      plate(l,a,n,f,y);plate(b,r,n,f,y)
      plate(a,b,n,Math.max(n,liftZ-2.55),y);plate(a,b,Math.min(f,liftZ),f,y)
    }else plate(l,r,n,f,y)
  }
  function plate(l,r,n,f,y){
    if(r-l<.001||f-n<.001)return
    box((l+r)/2,y-.11,(n+f)/2,r-l,.22,f-n,y===H?'#717674':y<0?'#888b88':hall?'#956646':'#c79a70')
    steps.push([(l+r)/2,y,(n+f)/2,r-l,f-n,false])
  }
  function table(x,y,z,w){
    block(x,y,z,w,.8,1.2)
    box(x,y+.75,z,w,.1,1.2,oak)
    for(const side of [-1,1]){
      box(x+side*(w/2-.22),y+.35,z,.12,.7,1,iron)
      for(let t=-w/2+.65;t<w/2;t+=1.35){
        block(x+t,y,z+side*1.05,.54,.45,.54,slate)
        box(x+t,y+.68,z+side*1.3,.54,.48,.065,iron)
      }
    }
    box(x,y+.82,z,.51,.04,.34,slate)
    box(x,y+1,z-.15,.51,.34,.035,slate)
  }
  // Set proportions follow Zach Both's published YC studio drawing.
  // Keep walls, openings and map extents in the same floor-local metres.
  function studio(p){
    const y=p.y,west=7,east=W-.3
    const boothZ=-D+4.42,split=east-4.67,edge=split-4.42
    const wall=(a,b,z)=>block((a+b)/2,y,z,b-a,3.78,.14,chalk)
    const side=(x,a,b)=>block(x,y,(a+b)/2,.14,3.78,b-a,chalk)
    const opening=(a,b,z,x)=>{
      wall(a,x-.65,z);wall(x+.65,b,z)
      block(x,y+2.55,z,1.3,1.23,.14,oak)
      p.doors.push([x,z,1.3,0])
    }
    const room=(key,en,es,x,z,w,d)=>p.rooms.push({id:key,name:label(en,es),kind:'room',x,z,w,d,labelAt:[x+w/2,z+d/2]})
    const chair=(x,z,color)=>{
      block(x,y,z,.6,.45,.58,color)
      box(x,y+.67,z+.26,.6,.47,.08,color)
    }
    const desk=(x,z,w)=>{
      block(x,y,z,w,.76,1.05)
      box(x,y+.71,z,w,.1,1.05,oak)
      for(const s of [-1,1])box(x+s*(w/2-.17),y+.33,z,.08,.66,.79,slate)
    }
    p.rooms.pop()
    room('edit','Production office','Producción',west,-D,edge-west,4.42)
    room('podcast','Podcast room','Sala de pódcast',edge,-D,4.42,4.42)
    room('reverse','Dalton & Michael', 'Dalton y Michael',split,-D,east-split,4.42)
    side(edge,-D,boothZ);side(split,-D,boothZ)
    for(const [a,b] of [[west,edge],[edge,split],[split,east]]){
      opening(a,b,boothZ,a+1.45)
      const x=(a+b)/2,z=-D+2.05
      desk(x,z,Math.min(b-a-1.2,2.4))
      for(const s of [-1,1]){
        chair(x+s*.61,z-.98,slate)
        box(x+s*.61,y+.93,z,.04,.34,.04,iron)
        box(x+s*.61,y+1.12,z,.1,.12,.24,slate)
      }
      for(let n=0;n<7;n++)box(a+(n+.5)*(b-a)/7,y+1.92,-D+.32,(b-a)/7-.04,2.36,.12,n%2?slate:iron)
    }
    const vault=west+4.15,frontZ=-8.55
    side(vault,-13.9,frontZ);wall(west,vault,-13.9)
    opening(west,vault,frontZ,west+2)
    room('vault','Gear vault','Equipo',west,-13.9,vault-west,5.35)
    block(west+.63,y,-11.3,.74,2.3,4,slate)
    for(let n=0;n<4;n++){
      box(west+1.03,y+.24+n*.51,-11.3,.12,.06,4,oak)
      for(let j=0;j<4;j++)box(west+1.06,y+.48+n*.51,-12.8+j,.18,.28,.6,iron)
    }
    room('school','Startup School','Startup School',vault,-13.9,east-vault,5.35)
    const screen=east-3.45
    block(screen,y,-12.8,6.1,3,.17,orange)
    for(let n=0;n<32;n++)box(screen-2.95+n*.19,y+1.5,-12.68,.082,3,.11,'#cd4819')
    desk(screen,-10.3,2.2);chair(screen,-11.27,iron)
    room('library','Library lounge','Salón de lectura',west,-6.55,7,6.55)
    room('flex','Flex set','Estudio flexible',14,-6.55,east-14,6.55)
    // A short return keeps the shared entrance and service aisle unobstructed.
    block(11.55,y,-5.45,4.88,3.02,.15,oak)
    for(let i=0;i<11;i++)box(9.25+i*.46,y+1.51,-5.36,.035,3.02,.04,'#976a45')
    box(11.45,y+.012,-2.98,4.58,.022,3.68,'#dbc9a4')
    for(const x of [9.65,13.25]){
      block(x,y,-3,.88,.44,2.23,slate)
      block(x+(x<11?-.37:.37),y+.44,-3,.14,.48,2.23,iron)
    }
    block(11.45,y,-3,1.5,.39,.82,oak)
    desk(18.6,-3.65,3)
    for(const x of [17.5,18.6,19.7])for(const z of [-4.72,-2.58])chair(x,z,iron)
    // The circulation aisle runs from the west entrance to all three booths.
    room('aisle','Studio passage','Pasillo',west,-8.55,east-west,2)
    room('cross','Studio passage','Pasillo',west,boothZ,east-west,-13.9-boothZ)
  }
  for(const [k,p] of plans.entries()){
    const y=p.y,top=plans[k+1]?.y??H,h=top-y,cut=p.rooms[1]?.x
    if(!k)slab(-W,W,-D,0,y)
    else{
      slab(-W,W,-D,back,y);slab(-W,W,front,hall&&y>0?-D+4.4:0,y)
      slab(-W,left,back,front,y);slab(right,W,back,front,y)
    }
    if(!k||k===plans.length-1)block(k?left:right,y,back+1,.09,1.06,2,iron)
    if(k<plans.length-1){
      const count=Math.ceil(h/.175),run=9/count
      for(let n=1;n<=count;n++){
        const x=left+(n-.5)*run,z=back+1,t=y+n*h/count
        box(x,t-.11,z,run,.22,2,oak)
        steps.push([x,t,z,run,2,true])
      }
    }
    for(const z of [back,front])block((left+right)/2,y,z,9,1.06,.09,iron)
    if(p.id==='R'){
      for(const side of [-1,1]){
        block(side*(W-.18),H,-D/2,.18,1.12,D,brick)
        block(0,H,-D/2+side*(D/2-.18),2*W,1.12,.18,brick)
      }
      for(const x of [-14,0,14]){
        block(x,H,-D/2,7,.32,3,'#81a7ab')
        for(let i=-3;i<=3;i++)box(x+i,H+.34,-D/2,.06,.05,3,iron)
      }
      for(const x of [-10,10])table(x,H,-4,4)
      continue
    }
    for(const side of [-1,1]){
      if(y<0)block(side*(W-.12),y,-D/2,.24,h,D,brick)
      if(cut!=null){
        const center=p.doors.find(q=>q[0]===cut)[1]
        const a=side<0?-D:center+1,b=side<0?center-1:0
        block(cut,y,(a+b)/2,.14,h,b-a,y<0?slate:chalk)
      }
    }
    block(0,y,-D+.12,2*W,h,.24,brick)
    if(y<0)block(0,y,-.12,2*W,h,.24,slate)
    for(const x of [-W*.68,0,W*.68])for(const z of [-D*.3,-D*.7]){
      if(hall&&y===0)continue
      box(x,top-.4,z,.05,.8,.05,iron)
      box(x,top-.84,z,2.1,.09,.29,'#fff3ce')
      lights.push([x,top-.9,z,p.id])
    }
    if(hall?y<0:p.id!=='F3')serviceWing(p,cut,h)
    if(y<0){
      for(const x of [-W+2,-8,0])for(const z of [-3,-D*.62]){
        block(x,y,z,3,2.2,1,slate)
        for(let t=0;t<5;t++)box(x,y+.28+t*.4,z+.51,2.85,.04,.06,stone)
      }
      table(-4,y,-D*.4,4)
    }else if(hall){
      if(y>0){
        // The gallery faces the old compressor. Leave the stair head clear.
        const lip=-D+4.4
        block(0,y,lip,2*W,1.1,.085)
        for(let x=-W+.25;x<W;x+=.19)box(x,y+.55,lip,.035,1.1,.035,slate)
        box(0,y+1.08,lip,2*W,.08,.08,iron)
        for(const x of [1,7,13])table(x,y,-D+2,3.4)
        continue
      }
      for(let x=-W+2;x<W;x+=4){
        box(x,H-1.6,-D/2,.18,.22,D,iron)
        box(x,H-.85,-D/2,.09,1.7,.09,iron)
        block(x,0,-D+4.4,.18,4.18,.18,iron)
      }
      // Iron bed, pressure cylinder and yellow guard surrounding the flywheel.
      block(4,0,-6.8,5.2,.46,4.5,slate)
      block(4,.46,-6.8,4.8,2.5,4.2)
      for(const z of [-9,-4.6]){
        box(4,1.04,z,5.3,.06,.06,'#ecb422')
        for(const x of [1.4,4,6.6])box(x,.53,z,.06,1.06,.06,'#ecb422')
      }
      for(const z of [-8.05,-5.55]){
        const blue='#31465b'
        block(.85,0,z,.95,.43,2.42,blue)
        block(1.26,.43,z,.16,.5,2.42,blue)
        for(const side of [-1,1]){
          box(.85,.54,z+side*1.13,.94,.26,.15,blue)
          box(1.08,.68,z+side*.7,.22,.46,.53,side<0?'#76a6af':orange)
        }
      }
      block(-.8,0,-6.8,.96,.41,.96,oak)
      for(const x of [-12,-6,11,16])table(x,0,-6.8,3.3)
      for(let x=-W+.8;x<W;x+=1.2){
        box(x,.015,-2,.025,.012,.025,iron)
        box(x,.015,-9.7,.025,.012,.025,iron)
      }
    }else{
      if(!y){
        for(const z of [-5,-11]){
          table(-12,0,z,14)
          table(3.5,0,z,4.6)
        }
        // Fluted acoustic panels above the low dado on the end wall.
        for(let j=0;j<72;j++){
          const z=-2-j*.19
          box(-W+.33,2.62,z,.18,3.7,.16,j%3?'#ea5b22':'#c34518')
        }
        for(let j=0;j<7;j++)box(-W+.47,1+j*.54,-8.75,.16,.055,13.64,orange)
        for(let j=0;j<28;j++)box(-2.8+j*.31,2.8,-D+.31,.27,4,.13,j%2?'#bd4f25':orange)
      }else for(const x of [-16,-7,2])for(const z of [-5,-12])table(x,y,z,5)
      if(p.id==='F3'){
        studio(p)
        continue
      }
      table(15,y,-10,6)
      if(!y){
        block(10,y,-4,4,1,.9,oak)
        box(10,y+.6,-3.54,3.8,.54,.025,orange)
        for(const x of [-2.15,2.15])block(x,0,-1.55,.3,5.15,3.1,stone)
      }
      if(y>0)for(const x of [10,15,20]){
        block(x,y,-1.2,4,2.5,.55,iron)
        for(let row=0;row<5;row++)for(let n=0;n<12;n++){
          const tall=.26+.04*((n+row)%5)
          box(x-1.74+n*.31,y+.12+row*.47+tall/2,-1.52,.27,tall,.1,[oak,chalk,orange,stone][(n+row)%4])
        }
      }
    }
  }

  // Recess each light behind the masonry. The same bay cuts the collision shell.
  const bays=hall?5:11,pitch=2*W/bays,arches=[],masonry=[]
  // Rotate the same window and wall cuts onto the two end elevations.
  function elevation(side,bays,pitch){
    const place=(x,z)=>side?[side*(W+z),-D/2-side*x]:[x,z]
    const rect=(x,y,z,w,h,d)=>[place(x,z)[0],y,place(x,z)[1],side?d:w,h,side?w:d]
    const box=(x,y,z,w,h,d,color)=>pieces.push([...rect(x,y,z,w,h,d),color])
    const block=(x,y,z,w,h,d,color)=>{
      hits.push(rect(x,y,z,w,h,d))
      if(color)box(x,y+h/2,z,w,h,d,color)
    }
    const facade=(x,y,w,h,color=brick)=>{
      block(x,y,-.16,w,h,.32,color)
      if(!hall&&color===brick)masonry.push([x-w/2,y,w,h,side])
    }
    for(let n=0;n<bays;n++){
      const x=(n-(bays-1)/2)*pitch,entry=!side&&n===(bays-1)/2
      const width=hall?Math.min(4.38,pitch-.8):entry?3.32:2.15
      const pier=(pitch-width)/2
      for(const side of [-1,1]){
        facade(x+side*(width+pier)/2,0,pier,H)
        const jamb=x+side*(width/2+.11)
        if(!entry||hall){
          const spring=hall?9.7-width/2:10.25-width/2
          box(jamb,(spring+.85)/2,.065,.22,spring-.85,.15,hall?'#e0d8c9':'#984830')
          box(jamb,spring,.12,.36,.15,.32,stone)
          box(jamb,.98,.12,.34,.28,.32,stone)
        }
        if(hall){
          box(x+side*(pitch/2-.24),5.28,.04,.44,10.56,.12,'#e8e0d2')
          box(x+side*(pitch/2-.24),10.34,.11,.49,.23,.26,stone)
        }
      }
      const window=(lo,hi,arch)=>{
        const r=arch?width/2:0,spring=hi-r
        panes.push(rect(x,(lo+spring)/2,-.19,width,spring-lo,.045))
        block(x,lo,-.19,width,hi-lo,.06)
        const columns=hall?8:4,rows=hall?Math.ceil((spring-lo)/.58):lo>11?1:3
        for(let j=0;j<=columns;j++){
          const dx=width*(j/columns-.5)
          const top=spring+(r?Math.sqrt(Math.max(0,r*r-dx*dx)):0)
          box(x+dx,(lo+top)/2,-.08,j%2?.038:.095,top-lo,.13,iron)
        }
        for(let j=0;j<=rows;j++)box(x,lo+(spring-lo)*j/rows,-.09,width,j===rows?.12:.048,.14,iron)
        if(!r)return
        arches.push([x,spring,r,side])
        for(let j=0;j<32;j++){
          const dx=width*((j+.5)/32-.5),rise=Math.sqrt(r*r-dx*dx)
          panes.push(rect(x+dx,spring+rise/2,-.19,width/32,rise,.045))
          box(x+dx,hi-(r-rise)/2,-.16,width/32+.002,r-rise,.32,brick)
        }
        for(const f of [.34,.67]){
          const span=2*r*Math.sqrt(1-f*f)
          box(x,spring+f*r,-.09,span,.045,.14,iron)
        }
        box(x,hi+.12,.16,.3,.52,.32,hall?'#ded2bd':'#d3a576')
        box(x,hi+.39,.17,.4,.085,.39,stone)
      }
      if(!entry){
        facade(x,0,width,.85,stone)
        window(.85,hall?9.7:4.35,hall)
        box(x,.86,.08,width+.48,.13,.38,stone)
      }else if(hall){
        for(const side of [-1,1])facade(side*(width+2.6)/4,0,(width-2.6)/2,3)
        window(3,9.7,true)
        box(0,3,.06,width+.2,.19,.35,chalk)
      }else facade(x,3.69,width,.66,stone)
      if(!hall){
        facade(x,4.35,width,1.85)
        window(6.2,10.25,true)
        facade(x,10.25,width,1.6)
        window(11.85,13.5,false)
        for(const h of [6.2,11.85,13.5])box(x,h,.065,width+.39,.135,.35,stone)
        if(!entry){
          box(x,5.23,.055,width-.14,1.32,.14,'#90452f')
          box(x,5.23,.14,width-.34,1.12,.09,'#ae5a3e')
          box(x,5.23,.22,.33,.33,.11,stone)
          box(x,5.23,.29,.13,.13,.08,iron)
        }
      }
      const high=hall?9.7:13.5
      facade(x,high,width,H-high)
    }
  }
  elevation(0,bays,pitch)
  for(const side of [-1,1]){
    const count=hall?1:5
    elevation(side,count,D/count)
    for(const h of [H-.14,H-.48,H-1.1])box(side*W,h,-D/2,.68,.19,D,hall?stone:iron)
    if(!hall){
      for(const h of [.32,11.02,11.21])box(side*(W+.06),h,-D/2,.27,.105,D,stone)
      for(let j=0;j<34;j++)box(side*(W+.058),.23+j*.4,-.26,.15,.365,j%2?.48:.8,j%2?'#b67652':'#c8885d')
    }
  }
  if(!hall){
    for(const side of [-1,1])for(let j=0;j<34;j++){
      const w=j%2?.48:.8
      box(side*(W-w/2),.23+j*.4,.058,w,.365,.15,j%2?'#b67652':'#c8885d')
    }
    for(const h of [.32,11.02,11.21])box(0,h,.06,2*W+.1,.105,.27,stone)
  }
  for(const h of [H-.14,H-.48,H-1.1])box(0,h,-.02,2*W+.52,.19,.8,hall?stone:iron)
  for(let x=-W+.4;x<W;x+=.54){
    box(x,H-.72,.16,.22,.28,.38,hall?stone:'#425951')
    box(x,H-.61,.28,.29,.13,.42,hall?chalk:iron)
  }
  if(hall){
    // Hipped mission tile roof with diminishing courses.
    for(let j=0;j<36;j++){
      const inset=j*D/76
      box(0,H+.039+j*.078,-D/2,2*W+.6-2*inset,.08,D+.6-2*inset,['#aa4932','#b45437','#bd6543'][j%3])
    }
  }else{
    box(0,-.42,-.14,2*W,.84,.33,'#948774')
    for(let j=0;j<4;j++){
      const h=-.15*j,z=1.18+.34*j
      steps.push([0,h,z,3.28,.34,true])
      box(0,h-.39,z,3.28,.76,.34,'#908981')
      box(0,h-.035,z+.01,3.31,.07,.37,'#c3bbb0')
    }
    steps.push([0,0,.5,3.28,1.02,true])
    box(0,-.38,.5,3.28,.76,1.02,'#b7ab99')
    for(const side of [-1,1]){
      block(side*1.86,-.62,.49,.44,2.64,1.36,'#ac886f')
      block(side*1.33,0,-.17,.66,2.9,.14)
      for(let j=0;j<8;j++)box(side*1.86,.13+.25*j,1.18,.47,.243,.07,j%2?'#bf9a77':'#ceaa84')
      for(const h of [.08,1.94,2.02])box(side*1.86,h,.49,.57,.07,1.59,'#e2c9a5')
      block(side*1.63,-.62,1.76,.18,.82,1.19,'#afa397')
    }
    box(0,4.32,.43,4.4,.18,1.82,'#dfc49e')
    box(0,4.18,.43,4.2,.12,1.61,'#967052')
    block(-1.54,0,-3.05,1.14,2.64,.16,'#342820')
  }
  if(hall){
    block(-3.93,-.22,.25,4.4,1.04,.52,'#a6a199')
    block(-3.93,-.25,1,4.4,.34,1.14,'#514943')
    block(-3.48,.08,1,2.76,1.34,.11)
    box(-3.93,.05,1.63,4.5,.16,.13,'#c8c1b2')
    for(let j=0;j<10;j++)box(-6+j*.45,.67,.52,.025,.025,.012,'#534e45')
    for(const side of [-1,1])box(-3.48+side*1.34,.72,1,.08,1.42,.1,'#888c94')
    box(-3.48,1,1,2.76,.88,.11,'#a6a9ae')
  }
  if(hall)box(0,H-.11,-D/2,W*2,.22,D,slate)
  for(const p of plans)for(const [x,y,z,w,h,d] of hits){
    if(y>=p.y+1.8||y+h<=p.y+.05)continue
    p.footprints.push({kind:h>1.9?'partition':'furniture',points:[
      [x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  let base,origin,ground,slide=0,last=0
  const leaves=[-1,1].map(side=>({side,x:side*leafWidth/2}))
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-base:0
  function tick(){
    if(!origin||!G.player?.pos)return
    const now=performance.now(),dt=Math.min(.1,(now-last)/1000)
    last=now
    const pos=G.player.pos,[x,z]=local(pos.x-origin.x,pos.z-origin.z)
    const open=Math.abs(x)<2.6&&Math.abs(z)<3.6&&Math.abs(feet())<2
    slide=Math.max(0,Math.min(1,slide+(open?1:-1)*dt*2.8))
    for(const leaf of leaves){
      leaf.x=leaf.side*leafWidth*(.5+1.02*slide)
      if(leaf.mesh)leaf.mesh.position.x=leaf.x
      if(leaf.hit){
        const [X,Z]=world(leaf.x,doorZ)
        leaf.hit.x=X+origin.x;leaf.hit.z=Z+origin.z
      }
    }
  }
  const inside=(x,z)=>Math.abs(x)<=W&&z>=-D&&z<=0
  const prior=data.mask.paving
  data.mask.paving=(X,Z)=>inside(...local(X,Z))||!!prior?.(X,Z)
  function surface(x,z,y){
    let best=null,dist=Infinity
    for(const [k,p] of plans.entries()){
      const inRun=x>=left&&x<=right&&z>=back&&z<=front
      if(inRun&&k===plans.length-1)continue
      const h=inRun?p.y+(plans[k+1].y-p.y)*(x-left)/9:p.y
      if(Math.abs(y-h)<dist){dist=Math.abs(y-h);best={p,h,inRun}}
    }
    return best
  }
  const art={id,entryId:door.id,door,approach:4,pitch:-.12,streetEdges:new Set(rim.keys()),
    components:[{id:id+'-glass',glass:true,lightSource:false},...lights.map(([x,y,z,floorId],n)=>({
      id:id+'-lamp-'+n,glass:false,lightSource:true,light:{kind:'lamp',position:[x,y,z],floorId,color:'#fff1d5',control:'always',groupId:id}}))],
    wall(){},splitContact:()=>true,
    tickEntry(X,Z){
      tick()
      if(car&&origin){
        const [x,z]=local(X,Z)
        car.tick(x,z,feet(),inside(x,z)&&feet()<H-.25)
        const floor=car.surface(liftX,liftZ-1.275)
        if(cabin&&Number.isFinite(floor)){
          cabin.top=origin.y+base+floor
          cabin.lo=cabin.top-.17
        }
      }
    },
    roof(host,top){
      const eave=(base??host.base)+H
      const deckOpening=hall?undefined:[[left,back],[right,back],[right,front],[left,front]].map(q=>world(...q))
      return {clipped:true,deckOpening,height:(X,Z)=>{
        const [x,z]=local(X,Z)
        return eave+(hall?2.8*Math.min(1,Math.max(0,Math.min(W-Math.abs(x),-z,z+D)/(D*.47))):0)
      },contactBounds:{underside:eave-.22,top:eave+(hall?2.82:0)}}
    },
    blockedAt(X,Z){
      const [x,z]=local(X,Z)
      if(Math.abs(x)>W+.4||z>2.5||z< -D-.4)return false
      tick()
      const y=feet()
      if(!hall&&y<H-.25&&Math.abs(x-liftX)<1.5&&z>liftZ-2.56&&z<liftZ+.08){
        if(z<liftZ-2.43||Math.abs(x-liftX)>1.38||z>liftZ-.16&&Math.abs(x-liftX)>.78)return true
        if(Math.abs(z-liftZ)<.06&&origin&&gates.some(q=>q.lo<origin.y+base+y+1.8&&q.top>origin.y+base+y+.1))return true
      }
      return hits.some(([a,b,d,w,h,t])=>y<b+h-.055&&y+1.72>b&&Math.abs(x-a)<w/2&&Math.abs(z-d)<t/2)||
        y> -1.72&&y<2.9&&Math.abs(z-doorZ)<.06&&leaves.some(q=>Math.abs(q.x-x)<leafWidth/2+(hall&&slide===0?1e-7:0))
    },
    walkAt(X,Z){
      if(base==null)return
      const [x,z]=local(X,Z)
      if(!hall&&z>0&&z<2.37&&Math.abs(x)<1.64)return base-.15*Math.max(0,Math.floor((z-1.01)/.34))
      if(hall&&z>0&&z<3&&Math.abs(x)<1.3)return base+(ground(X,Z)-base)*z/3
      if(inShaft(x,z)&&feet()<H-.25){
        const h=car?.surface(x,z)
        if(h!=null)return base+h
        return
      }
      if(inside(x,z)&&feet()<(hall?H-.25:H+1.5)){
        const q=surface(x,z,feet())
        if(hall&&q.p.y>0&&z> -D+4.4)return
        return base+q.h
      }
    },
    mapAt(X,Z,Y){
      if(base==null)return
      const [x,z]=local(X,Z),y=Y+ground(ox,oz)-base
      if(!inside(x,z)||y<plans[0].y-.65||y>=(hall?H:H+2.5))return
      const {p:nearest,inRun}=surface(x,z,y)
      const p=car?.ridingFrom(x,z)??nearest
      if(hall&&p.y>0&&z> -D+4.4)return
      const at=p.rooms.find(q=>x>=q.x&&x<=q.x+q.w&&z>=q.z&&z<=q.z+q.d)
      const room=inRun?label('Stairs','Escaleras'):inShaft(x,z)&&p.id!=='R'?label('Elevator','Ascensor'):at?.name??name
      const obstacles=hits.filter(q=>q[1]<p.y+1.7&&q[1]+q[4]>p.y+.05)
      if(!p.y)for(const q of leaves)obstacles.push([q.x,0,doorZ,leafWidth,2.9,.12])
      return {building:id,name,plans,id:p.id,room,x,z,liftStops:()=>car?.stops()??[],planAngle:-angle,outline:true,obstacles}
    },
    interior(host,k){
      ground=k.ground;origin=k.offset;base=ground(ox,oz)+.045+rise
      if(!origin||!k.store)return
      const add=(x,y,z,w,h,d,kind='smooth',extra={})=>{
        const [X,Z]=world(x,z),lo=origin.y+base+y
        return k.store.add(k.solid(origin.x+X,origin.z+Z,w/2,d/2,angle,lo,lo+h,kind,{noGrip:true,...extra}))
      }
      contact=add
      for(const [x,y,z,w,d,stair] of steps)add(x,y-.22,z,w,.22,d,'floor',{stair})
      for(const q of hits)add(...q)
      for(const q of leaves)q.hit=add(q.x,0,doorZ,leafWidth,2.9,.12,'smooth',{sweepRadius:3})
    },
    drawElevation(host,{i,box,T,parent}){
      if(i!==edge)return true
      const y=base??host.base
      host.doors.push({...door,y})
      for(const [x,h,z,w,t,d,color] of pieces){
        const [X,Z]=world(x,z)
        box(X,y+h,Z,w,t,d,angle,color)
      }
      const root=new T.Group()
      root.position.set(ox,y,oz);root.rotation.y=angle;parent.add(root)
      const geo=new T.BoxGeometry(),glass=new T.MeshStandardMaterial({color:0x51686b,transparent:true,opacity:.55,depthWrite:false})
      const frames=new T.MeshStandardMaterial({color:0x284637})
      const windows=new T.InstancedMesh(geo,glass,panes.length)
      panes.forEach(([x,y,z,w,h,d],n)=>windows.setMatrixAt(n,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)))
      root.add(windows)
      let lift
      const hardware=[]
      streetFinish(T,root,geo,hardware,arches,masonry,hall,W,D)
      frontage(T,root,geo,glass,frames,hardware,hall,leaves,leafWidth,doorZ)
      if(!hall&&origin&&contact){
        const render=(x,h,z,w,t,d,color)=>{
          const [X,Z]=world(x,z)
          box(X,y+h,Z,w,t,d,angle,color,'windowFrame')
        }
        const served=plans.filter(p=>p.id!=='R')
        lift=installLifts({T,root,base:origin.y+y,plans:served,box:render,zone(){},
          wall(x,h,z,w,t,d,color){
            render(x,h+t/2,z,w,t,d,color)
            contact(x,h,z,w,t,d)
          },
          liftBanks:[{id:shaft,xs:[liftX],z:liftZ,dir:1,name,levels:['F1',...stops.filter(f=>f!=='F1')]}]})
        gates=[]
        lift.bind((x,z)=>{
          const gate=contact(x,plans[0].y-.2,z,1.56,H-plans[0].y+.2,.1)
          gates.push(gate)
          return gate
        })
        cabin=contact(liftX,lift.surface(liftX,liftZ-1.275)-.17,liftZ-1.275,2.78,.17,2.55,'floor')
        car?.dispose();car=lift
      }
      if(hall){
        const metal=new T.MeshStandardMaterial({color:0x293936,metalness:.52,roughness:.38})
        const gold=new T.MeshStandardMaterial({color:0xe8a122,roughness:.45})
        const rim=new T.TorusGeometry(1.32,.145,10,56)
        const drum=new T.CylinderGeometry(.55,.55,4.6,32)
        const axle=new T.CylinderGeometry(.18,.18,3.25,20)
        hardware.push(metal,gold,rim,drum,axle)
        function part(geometry,material,x,y,z){
          const m=new T.Mesh(geometry,material)
          m.position.set(x,y,z);root.add(m)
          return m
        }
        for(const x of [2.36,2.68]){
          part(rim,metal,x,1.94,-7.48).rotation.y=Math.PI/2
          for(let j=0;j<5;j++){
            const spoke=part(geo,gold,x,1.94,-7.48)
            spoke.scale.set(.13,2.5,.15)
            spoke.rotation.x=j*Math.PI/5
          }
        }
        part(axle,metal,3.73,1.94,-7.48).rotation.z=Math.PI/2
        part(drum,metal,4.05,1.99,-5.46).rotation.z=Math.PI/2
        for(const x of [2.3,5.7])part(geo,metal,x,.99,-5.46).scale.set(.32,1.06,.85)
        if(origin)for(const z of [-8.05,-5.55]){
          const [X,Z]=world(.78,z)
          const matrix=new T.Matrix4().makeRotationY(angle-Math.PI/2)
          matrix.scale(new T.Vector3(2.15/2.78,.43/.52,1)).setPosition(X,y,Z)
          addBench(parent,matrix,origin,{get inside(){
            const pos=G.player?.pos
            if(!pos||Math.abs(feet())>.55)return false
            const [u,v]=local(pos.x-origin.x,pos.z-origin.z)
            return u<1.18&&Math.abs(v-z)<1.24
          }})
        }
      }
      const release=ground&&bindVisitSlab(ground,parent,[ox,oz,c,s],[[-W,W,0,D]])
      parent.addEventListener('removed',function retire(){
        parent.removeEventListener('removed',retire)
        release?.()
        lift?.dispose()
        if(lift&&car===lift){car=null;cabin=null;gates=[]}
        for(const resource of hardware)resource.dispose()
        windows.dispose();geo.dispose();glass.dispose();frames.dispose()
        for(const q of leaves)if(q.mesh?.parent===root)q.mesh=null
      })
      return true
    }}
  Object.assign(b,handmade,{name,anchor:door,campusArt:art,shape:'flat',height:H,levels:hall?1:3,
    pitched:false,unknown:false,colour:brick,tile:hall?'#b45437':slate})
}

// Street lettering is drawn locally so it stays sharp at walking distance.
function frontage(T,root,geo,glass,frames,resources,hall,leaves,width,z){
  const keep=o=>{resources.push(o);return o}
  const finish=color=>keep(new T.MeshStandardMaterial({color}))
  const wood=hall?frames:finish('#67381f'),trim=finish(hall?'#22332e':'#3a2017'),brass=finish('#bd9053')
  function part(group,x,y,z,w,h,d,material,turn=0){
    const m=new T.Mesh(geo,material)
    m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=turn;group.add(m)
    return m
  }
  function face(x,y,z,w,h,paint){
    const canvas=document.createElement('canvas')
    canvas.width=1024;canvas.height=Math.round(1024*h/w)
    paint(canvas.getContext('2d'),canvas.width,canvas.height)
    const map=keep(new T.CanvasTexture(canvas))
    map.colorSpace=T.SRGBColorSpace
    const ink=keep(new T.MeshBasicMaterial({map,transparent:true,toneMapped:false,depthWrite:false}))
    const m=new T.Mesh(keep(new T.PlaneGeometry(w,h)),ink)
    m.position.set(x,y,z);root.add(m)
  }
  function emblem(ctx,x,y,size){
    ctx.fillStyle='#ff6509';ctx.fillRect(x,y,size,size)
    ctx.fillStyle='white';ctx.font=size*.73+'px Arial';ctx.textAlign='center'
    ctx.fillText('Y',x+size/2,y+.76*size)
  }
  function panel(group,x,z,w){
    part(group,x,.48,z,w,.96,.09,wood)
    part(group,x,.48,z+.05,w-.13,.68,.028,trim)
    part(group,x,.48,z+.07,w-.18,.62,.03,wood)
    part(group,x,1.86,z,w,1.8,.045,glass)
    for(const side of [-1,1])part(group,x+side*(w/2-.055),1.89,z,.11,1.98,.11,wood)
    for(const h of [.94,2.78])part(group,x,h,z,w,.13,.13,wood)
  }
  for(const q of leaves){
    const g=q.mesh=new T.Group()
    root.add(g);g.position.set(q.x,0,z)
    if(hall){
      part(g,0,1.45,0,width,2.9,.04,glass)
      for(const side of [-1,1])part(g,side*(width/2-.04),1.45,0,.08,2.9,.11,frames)
      for(const h of [.1,1,2.84])part(g,0,h,0,width,.12,.11,frames)
    }else panel(g,0,0,width)
    part(g,-q.side*(width/2-.078),1.29,.091,.036,.44,.065,brass)
  }
  if(hall){
    face(-3.48,1,1.058,2.60,.72,(ctx,w,h)=>{
      ctx.fillStyle='#fafafa';ctx.fillRect(0,0,w,h)
      emblem(ctx,50,50,h-100)
      ctx.fillStyle='#f66013';ctx.textAlign='left';ctx.font='132px Arial'
      ctx.fillText('Combinator',h,188,w-h-45)
    })
    face(-2.38,2.49,.19,.67,.32,(ctx,w)=>{
      ctx.fillStyle='#232323';ctx.textAlign='center';ctx.font='455px Arial';ctx.fillText('580',w/2,413)
    })
    face(-2.38,1.84,.19,.52,.55,(ctx,w)=>{
      ctx.fillStyle='#dedfe0';ctx.fillRect(0,0,w,1100)
      ctx.fillStyle='#363838';ctx.textAlign='center';ctx.font='108px Arial'
      ;['Publicly','Accessible Lobby','580 20th Street','PIER 70'].forEach((s,i)=>ctx.fillText(s,512,190+i*218,945))
    })
    let seed=580
    const rand=()=>((seed=seed*16807%2147483647)/2147483647)
    const gravel=keep(new T.InstancedMesh(keep(new T.DodecahedronGeometry(1)),finish('#ffffff'),425))
    const stone=new T.Object3D()
    for(let n=0;n<425;n++){
      stone.position.set(-6.08+4.3*rand(),.104+.04*rand(),.52+rand())
      stone.rotation.set(rand(),rand(),rand())
      stone.scale.set(.05+.08*rand(),.04+.04*rand(),.08+.04*rand())
      stone.updateMatrix();gravel.setMatrixAt(n,stone.matrix)
      gravel.setColorAt(n,new T.Color(['#443e3b','#665e58','#383636','#847667'][n%4]))
    }
    root.add(gravel)
    const foliage=keep(new T.InstancedMesh(keep(new T.ConeGeometry(.065,1,4)),finish('#ffffff'),36))
    for(let n=0;n<36;n++){
      const a=n*2.4,r=.19+.73*rand(),tip=new T.Vector3(r*Math.cos(a),1.44-r+.33*rand(),.52*r*Math.sin(a))
      stone.position.set(-5.52,.14,1.03).addScaledVector(tip,.5)
      stone.scale.set(1,tip.length(),1)
      stone.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),tip.normalize())
      stone.updateMatrix();foliage.setMatrixAt(n,stone.matrix)
      foliage.setColorAt(n,new T.Color(n%2?'#586139':'#86804a'))
    }
    root.add(foliage)
    return
  }
  const stonework=new Map()
  function segment(x,y,z,w,h,d,mat,turn=0){
    if(!stonework.has(mat))stonework.set(mat,[])
    const matrix=new T.Matrix4().makeRotationZ(turn)
    matrix.scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
    stonework.get(mat).push(matrix)
  }
  const cream=finish('#f8e5b8'),sand=finish('#bd9879'),rail=finish('#4d3930')
  for(const side of [-1,1]){
    panel(root,side*1.32,z,.64)
    part(root,side*1.5,.64,.48,.052,.052,1.29,rail)
    part(root,side*1.5,.34,1.77,.052,.052,1.52,rail).rotation.x=Math.atan(.15/.34)
    for(const t of [.26,1.08,2.38])part(root,side*1.5,t>2?-.18:.31,t,.05,.71,.05,rail)
  }
  // The fanlight and the two concentric stone arches share a spring line.
  const tint=finish('#515650')
  part(root,0,2.82,z,2.94,.105,.14,wood)
  for(let j=0;j<48;j++){
    const x=(j-23.5)*3.28/48,top=2.04+Math.sqrt(1.64**2-x*x)
    if(top>2.86)segment(x,(top+2.86)/2,z,.07,top-2.86,.05,tint)
    segment(x,(4.15+top)/2,.47,.07,4.15-top,1.25,sand)
  }
  for(const [r,b,t,d,mat,count] of [[1.62,.1,z+.07,.16,wood,36],[1.68,.08,.43,1.17,cream,36],
    [1.76,.24,1.05,.25,sand,21],[1.63,.08,1.17,.16,cream,42],[1.91,.1,1.15,.15,cream,42],[2.02,.09,1.12,.12,sand,42]]){
    for(let j=0;j<count;j++){
      const a=Math.PI*(j+.5)/count
      segment(r*Math.cos(a),2.04+r*Math.sin(a),t,b,(r+b*.5)*Math.PI/count-(count===21?.018:0),d,mat,a)
    }
  }
  for(const [mat,parts] of stonework){
    const group=keep(new T.InstancedMesh(geo,mat,parts.length))
    parts.forEach((matrix,i)=>group.setMatrixAt(i,matrix))
    root.add(group)
  }
  face(0,3.21,z+.035,.86,.39,(ctx,w)=>{
    ctx.fillStyle='#fffef4';ctx.textAlign='center';ctx.font='italic 409px Georgia';ctx.fillText('560',w/2,364)
  })
  face(-1.54,1.56,-2.96,1.05,1.98,(ctx,w,h)=>{
    ctx.fillStyle='#dfeaff';ctx.fillRect(0,0,w,h)
    emblem(ctx,352,h/2-160,320)
  })
}

// A single running-bond texture spans the piers and spandrels in building coordinates.
// The UVs line up at every joint and the window openings stay clear.
function streetFinish(T,root,geo,resources,arches,masonry,hall,W,D){
  if(masonry.length){
    const tile=document.createElement('canvas')
    tile.width=tile.height=512
    const ctx=tile.getContext('2d')
    ctx.fillStyle='#9a6b56';ctx.fillRect(0,0,512,512)
    let seed=104
    const rand=()=>((seed=seed*16807%2147483647)/2147483647)
    for(let row=0;row<32;row++)for(let col=0;col<12;col++){
      const width=512/12,x=(col-(row%2)/2)*width,y=row*16
      const shade=['#a75439','#b85f40','#b86444','#a95b40','#ae5238','#be6847'][Math.floor(rand()*6)]
      for(const left of x<0?[x,x+512]:[x]){
        ctx.fillStyle=shade;ctx.fillRect(left,y,width-1.6,14.4)
        ctx.fillStyle='rgba(255,215,181,.24)';ctx.fillRect(left,y,width-1.6,1)
        ctx.fillStyle='rgba(53,24,15,.25)';ctx.fillRect(left,y+13,width-1.6,1.4)
      }
    }
    const map=new T.CanvasTexture(tile)
    map.colorSpace=T.SRGBColorSpace
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.anisotropy=4
    const verts=[],uv=[],indices=[]
    for(const [x,y,w,h,side] of masonry){
      const i=verts.length/3
      for(const [a,b] of [[x,y],[x+w,y],[x+w,y+h],[x,y+h]]){
        if(side)verts.push(side*(W+.019),b,-D/2-side*a)
        else verts.push(a,b,.019)
        uv.push(a/2.88,b/2.88)
      }
      indices.push(i,i+1,i+2,i,i+2,i+3)
    }
    const wall=new T.BufferGeometry()
    wall.setAttribute('position',new T.Float32BufferAttribute(verts,3))
    wall.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    wall.setIndex(indices);wall.computeVertexNormals()
    const finish=new T.MeshStandardMaterial({map})
    resources.push(wall,finish,map)
    root.add(new T.Mesh(wall,finish))
  }
  const bands=hall?['#304439','#e5ddcf','#f5edde']:['#32483b','#98462c','#bf6c46']
  const count=hall?41:31,material=new T.MeshStandardMaterial()
  const rings=new T.InstancedMesh(geo,material,arches.length*count*bands.length)
  let i=0
  for(const [x,y,r,side] of arches)for(const [k,tint] of bands.entries()){
    const radius=r+[-.026,.095,.24][k],depth=[.13,.23,.12][k],thickness=[.088,.19,.11][k]
    for(let j=0;j<count;j++){
      const a=(j+.5)*Math.PI/count
      const transform=new T.Matrix4().makeRotationZ(a)
      transform.scale(new T.Vector3(thickness,(radius+thickness/2)*Math.PI/count,depth))
      transform.setPosition(x+radius*Math.cos(a),y+radius*Math.sin(a),[-.07,.06,.11][k])
      if(side)transform.premultiply(new T.Matrix4().makeRotationY(side*Math.PI/2).setPosition(side*W,0,-D/2))
      rings.setMatrixAt(i,transform)
      rings.setColorAt(i++,new T.Color(tint).multiplyScalar(k===1&&j%2?.91:1))
    }
  }
  resources.push(rings,material);root.add(rings)
}
