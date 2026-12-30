// Torri dei Salvucci. OSM contributors w182533653 and w182533652.
// Maggiore section and rooms: https://www.torresalvucci.it/it/scopri-la-torre/
// Commons San_Gimignano_-_Torri_dei_Salvucci.JPG. Minore layout inferred.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const names=[[["Androne","Custodia"],["Pianerottolo","Angolo cottura"],["Pianerottolo","Mezzanino"],["Pianerottolo","Bagno con doccia"],["Pianerottolo","Soggiorno"],["Pianerottolo","Letti a castello"],["Pianerottolo","Letto a parete"],["Pianerottolo","Piccola libreria"],["Pianerottolo","Bagno di servizio"],["Pianerottolo","Passaggio"],["Pianerottolo","Cucina alta"],["Belvedere","Terrazza panoramica"]],[["Androne","Banco dei mercanti"],["Pianerottolo","Magazzino"],["Pianerottolo","Archivio"],["Pianerottolo","Dispensa"],["Pianerottolo","Cucina"],["Pianerottolo","Sala di famiglia"],["Pianerottolo","Camera"],["Pianerottolo","Guardaroba"],["Pianerottolo","Camera di servizio"],["Pianerottolo","Studio"],["Belvedere","Altana"]]]
const C=.472,S=Math.sqrt(1-C*C)
const pair=[
 {id:'q1117786',name:'Torre Salvucci Maggiore',shift:[16.81,-31.03],half:3.29,
  anchors:[[13.79,-33.31],[17.69,-35.04],[20.73,-29.41],[16.39,-26.81],[13.36,-32.88]],way:182533653},
 {id:'q1117786-minore',name:'Torre Salvucci Minore',shift:[11.69,-41.43],half:2.09,
  anchors:[[8.59,-41.98],[12.93,-44.58],[15.09,-40.68],[10.33,-38.51]],way:182533652}
]
const rise=3.33
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const [a,b]=frame.position(43.4678131,11.04293975)
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length===1&&h.rim[0].length<=5)houses.add(h)
  }
  for(const [index,survey] of pair.entries()){
    const floors=names[index],count=floors.length
    const site={...survey,origin:[43.4678131,11.04293975,C,S],height:(count-1)*rise+1.06,
      source:'https://www.openstreetmap.org/way/'+survey.way}
    const w=site.half
    function layout({entry,room,block}){
      entry(0,2.57,1.65)
      room(floors[0][0],0,1.785,w*2,1.57)
      room(floors[0][1],(w+.42)/2,-.785,w-.42,3.57)
      room('Scala',(.42-w)/2,-.785,w+.42,3.57)
      for(const s of [-1,1]){
        block(s*(w-.105),0,.21,5.14)
        block(s*(w+.825)/2,2.45,w-.825,.24)
      }
      block(0,-2.45,w*2,.24)
      block(.42,-.67,.1,3.34)
      block(-.64,-.04,.092,2.08)
      block((w+.4)/2,-2.045,w-.95,.5,.88)
    }
    mount({cells:new Map([[0,{houses}]])},frame,site,layout,(T,root)=>draw(T,root,index,w,count))
    for(const h of houses){
      if(h.campusArt?.id!==site.id||h.campusArt.plans.length!==1)continue
      h.levels=count
      connect(h.campusArt,site,floors,a+site.shift[0],b+site.shift[1])
    }
  }
}
function connect(art,site,floors,X,Z){
  const w=site.half,last=floors.length-1
  const local=(u,v)=>[C*(u-X)+S*(v-Z),C*(v-Z)-S*(u-X)]
  const plans=art.plans,pt=plans[0]
  for(let k=1;k<=last;k++){
    const id=String(k)
    plans.push({...pt,id,floorLabel:id,y:k*rise,doors:[],features:[],
      footprints:[...pt.footprints,{kind:'partition',points:[[-w,2.33],[w,2.33],[w,2.57],[-w,2.57]]}],
      rooms:pt.rooms.map((r,n)=>({...r,id:r.id+'-'+k,name:floors[k][n]||'Scala'}))})
  }
  for(const [k,p] of plans.entries()){
    for(const d of [-1,1]){
      const target=plans[k+d]
      if(target)p.features.push({id:site.id+'-stair-'+k+'-'+d,kind:'stairs',name:'Scala',x:d>0?-1.16:-.11,z:1,to:[target.id]})
    }
  }
  let floor,offsetY,grade
  const feet=()=>(G.player?.pos?.y??offsetY+floor)-offsetY-floor
  function deck(x,z,y){
    if(Math.abs(x)>w||Math.abs(z)>2.571)return
    let h
    if(z<1&&x<.42){
      const f=Math.min(1,(1-z)/2.08)
      const dh=(x<-.64?f:2-f)*rise/2
      h=rise*Math.max(0,Math.min(last-1,Math.round((y-dh)/rise)))+dh
    }else h=rise*Math.max(0,Math.min(last,Math.round(y/rise)))
    if(Math.abs(y-h)<1.02)return h
  }
  art.walkAt=(u,v)=>{
    if(floor==null)return
    const h=deck(...local(u,v),feet())
    if(h!=null)return floor+h
  }
  const blocked=art.blockedAt,interior=art.interior
  art.blockedAt=(u,v)=>{
    if(blocked(u,v))return true
    if(floor==null)return false
    const [x,z]=local(u,v)
    if(Math.abs(x)>w)return false
    return (feet()>2.8&&z>=2.33&&z<=2.57)||(feet()>last*rise-.5&&x<-.64&&Math.abs(z-1)<.056)
  }
  art.mapAt=(u,v,y)=>{
    if(floor==null)return
    const [x,z]=local(u,v),h=deck(x,z,y+grade-floor)
    if(h==null)return
    const k=Math.round(h/rise),p=plans[k]
    return {id:p.id,plans,name:site.name,x,z,room:z>=1?floors[k][0]:x>.42?floors[k][1]:'Scala',
      planAngle:Math.atan2(S,C),outline:true,obstacles:p.footprints.map(f=>{
        const [[l,t],,[r,b]]=f.points
        return [(l+r)/2,0,(b+t)/2,r-l,f.kind==='partition'?rise:.88,b-t]
      })}
  }
  art.interior=(host,kit)=>{
    interior(host,kit)
    const {offset,store,solid,ground}=kit
    grade=ground(art.door.x,art.door.z)
    floor=grade+.05
    offsetY=offset?.y??0
    if(!offset||!store)return
    function hit(x,z,l,d,top,depth,kind='roof',extra={}){
      store.add(solid(offset.x+X+C*x-S*z,offset.z+Z+S*x+C*z,l/2,d/2,-Math.atan2(S,C),
        offsetY+floor+top-depth,offsetY+floor+top,kind,{noGrip:true,...extra}))
    }
    hit(0,2.45,2*w,.24,site.height,site.height-rise,'smooth')
    hit((-w-.64)/2,1,w-.64,.11,last*rise+.95,.95,'smooth')
    for(let k=1;k<=last;k++){
      hit(0,1.73,2*w,1.46,rise*k,.16)
      hit((w+.42)/2,-.69,w-.42,3.38,rise*k,.16)
      hit((w+.4)/2,-2.045,w-.95,.5,rise*k+.88,.88,'smooth')
      const mid=(k-.5)*rise
      hit((.42-w)/2,-1.71,w+.42,1.26,mid,.16)
      for(const s of [-1,1])for(let j=0;j<14;j++){
        const nSteps=14 // Subdivide contacts independently of the visible iron treads.
        const z=1-2.08*(j+.5)/nSteps
        hit(s<0?(-w-.44)/2:-.11,z,s<0?w-.9:.96,2.08/nSteps,mid+s*(nSteps-.5-j)*rise/(2*nSteps)+rise/(4*nSteps),.34,'smooth',
          {stair:true,sampleTop:(m,n)=>offsetY+floor+mid+s*rise/2*Math.max(0,Math.min(1,(1.08+local(m-offset.x,n-offset.z)[1])/2.08))})
      }
    }
  }
}
function draw(T,root,index,w,count){
  const parts=[],p=new T.Object3D()
  let seed=index?255:611
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const lime=[0xc5bba7,0xd2cbbb,0xb1ac9f,0xc1b8aa,0xa89d8c,0xd5cdba]
  const brick=[0xb17652,0xbb8666,0x9a6047,0xb67958]
  const woodRail=0x98552f,dark=0x5e3929
  function pick(colors){return colors[Math.floor(rnd()*colors.length)]}
  function box(x,y,z,l,h,d,color,yaw=0,roll=0){
    p.position.set(x,y,z)
    p.rotation.set(0,yaw,roll)
    p.scale.set(l,h,d)
    p.updateMatrix()
    parts.push([p.matrix.clone(),color])
  }
  const glass=new T.MeshBasicMaterial({color:0xa6d4e3,transparent:true,opacity:.115,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  for(let k=0;k<count;k++){
    const base=rise*k
    const roof=k===count-1,large=!index&&(k===1||k===6)
    const r=roof?0:!k?.825:large?.82:(k%3===2?.12:0)
    const sill=k===0?0:large?.63:1.32
    const spring=k===0?2.16:large?2.44:1.85
    const cap=!k?.42:large?.21:.03
    for(let face=0;face<4;face++){
      const a=face*Math.PI/2,c=Math.cos(a),s=Math.sin(a)
      const span=face%2?2.57:w,z=face%2?w:2.57
      function band(l,b,y,h,tints){
        if(b<=l+.012)return
        const x=(l+b)/2
        box(c*x+s*(z-.112),y,c*(z-.112)-s*x,b-l,h+.003,.16,0x806f59,a)
        while(l<b-.012){
          let d=.42+rnd()*.46
          if(l+d+.18>b)d=b-l
          const m=l+d/2
          box(c*m+s*z,y,c*z-s*m,d-.011,h-.013,.09+rnd()*.03,pick(tints),a)
          l+=d
        }
      }
      for(let n=0;n<(roof?4:13);n++){
        const h=rise/13,y=(n+.5)*h
        if(face!==0){band(-span,span,base+y,h,lime);continue}
        const gap=y>=sill&&y<spring+cap?r*(1-Math.max(0,(y-spring)/cap)**2):0
        if(gap){band(-w,-gap,base+y,h,lime);band(gap,w,base+y,h,lime)}
        else band(-w,w,base+y,h,lime)
      }
    }
    if(r){
      const R=r+.09
      const head=spring
      const height=cap+.07
      for(let i=-10;i<=10;i++){
        const t=i/10.5
        box(R*t,base+head+height*(1-t*t),2.644,Math.hypot(R,2*height*t)/10.5+.003,.183,.14,
          i%2?0xa99574:0xc3ad8b,0,Math.atan2(-2*height*t,R))
      }
      if(k){
        const pane=new T.Mesh(new T.BoxGeometry(2*r,spring+cap-sill,.02),glass)
        pane.position.set(0,base+(spring+cap+sill)/2,2.47)
        pane.name=(index?'minore':'maggiore')+'-'+k
        pane.userData.glass=true
        root.add(pane)
        for(const t of [-1,1])box(t*r,base+(spring+sill)/2,2.49,.061,spring-sill,.124,dark)
        if(r>.32){
          box(0,base+(spring+cap+sill)/2,2.5,.048,spring+cap-sill,.097,dark)
          box(0,base+spring-.46,2.49,r*2,.061,.11,dark)
        }
        box(0,base+sill,2.54,r*2+.25,.12,.35,0xc1ad8d)
        if(large)for(const sign of [-1,1]){
          box(sign*.94,base+1.55,2.258,.32,2.59,.11,0x8c1931)
          for(let t=0;t<5;t++)box(sign*(.8+t*.07),base+1.55,2.19,.029,2.57,.04,0xba4140)
          for(let i=1;i<=5;i++)box(sign*i*.15,base+.96,2.61,.018,.74,.019,0x352f2d)
          box(0,base+1.33,2.61,1.64,.032,.04,0x352f2d)
        }
      }
    }
    if(!roof)for(let n=0;n<7;n++){
      const x=(rnd()-.5)*(w*2-.56),level=base+.36+Math.floor(rnd()*10)*rise/13
      if(Math.abs(x)>r+.2)box(x,level,2.624,.099,.121,.031,0x594e41)
      box(w+.063,level,(rnd()-.5)*4.47,.028,.116,.107,0x594e41)
    }
    if(roof)for(const s of [-1,1]){
      box(s*w,base+1.04,0,.41,.115,5.54,0xdfd5bc)
      box(0,base+1.04,s*2.57,w*2,.115,.41,0xdfd5bc)
    }
    box(0,base-.08,1.76,w*2-.2,.16,1.52,0x927357)
    box((w+.42)/2,base-.08,-.67,w-.42,.16,3.34,0x927357)
    for(let n=0;n<4;n++)for(let j=0;j<9;j++)
      box((j-4)*(w*2-.34)/9,base+.005,1.19+n*.38,(w*2-.34)/9-.009,.018,.369,k?pick(brick):pick(lime))
    for(let j=0;j<10;j++)box((w+.42)/2,base+.007,.83-j*.33,w-.57,.021,.324,0x9a7653)
    if(!roof)for(let j=0;j<3;j++)box(0,base+3.09,1.17+j*.54,w*2-.3,.19,.14,dark)
    box(.42,base+(roof?.5:rise/2),-.67,.1,roof?1:rise,3.34,0xc3ae89)
    if(roof)box(-.64,base+.5,-.04,.092,1,2.08,0xb9a07b)
    else{
      for(let j=0;j<=10;j++){
        const t=j/10
        for(const sign of [-1,1]){
          const y=base+rise/2+sign*(1-t)*rise/2
          box(-.64,y+.42,1-2.08*t,.033,.91,.031,0x413936)
          if(j!==10){
            p.position.set(-.64,y+.89-sign*rise/40,1-2.08*(t+.05))
            p.rotation.set(-sign*Math.atan2(rise,4.16),0,0)
            p.scale.set(.072,.078,.273)
            p.updateMatrix()
            parts.push([p.matrix.clone(),woodRail])
          }
        }
      }
    }
    if(k<count-1){
      box((.42-w)/2,base+rise/2-.08,-1.71,w+.42,.16,1.26,0xad9878)
      for(const sign of [-1,1]){
        const n=sign<0?7:6
        for(let j=0;j<n;j++){
          const y=base+rise/2+sign*(n-.5-j)*rise/(2*n)
          box(sign<0?(-w-.44)/2:-.11,y-.052,1-2.08*(j+.5)/n,sign<0?w-.9:.96,.103,2.08/n+.004,0x393937)
        }
      }
    }else box((-w-.64)/2,base+.47,1,w-.64,.94,.11,dark)
    const desk=(w+.4)/2,wood=0x89623f
    const furnishing=(x,y,l,h,d,color)=>box(desk+x,base+y,-2.04,l,h,d,color)
    if(!index&&(k===2||k===4)){
      // Wicker seating, round cushions and standing lamp on the mezzanine.
      for(const x of [-.64,.52]){
        furnishing(x,.47,.83,.11,.53,0x773029)
        for(const side of [-1,1]){
          furnishing(x+side*.39,.55,.048,1.1,.044,0xb88951)
          furnishing(x+side*.39,.24,.048,.48,.49,wood)
        }
        for(let j=-4;j<=4;j++)box(desk+x+j*.083,base+.78,-2.25,.029,.54,.029,0xa07040)
        for(let j=0;j<9;j++)
          furnishing(x+(j-4)*.053,.81,.067,.51*Math.sqrt(1-((j-4)/4.6)**2),.17,x<0?0xa91b23:0xc0911f)
      }
      furnishing(0,.92,.124,1.82,.123,0xffedbd)
      furnishing(0,1.85,.16,.043,.158,wood)
      if(k===4){
        furnishing(.32,1.65,.08,.35,.08,0x937450)
        for(let i=-2;i<=2;i++)furnishing(.32+i*.067,1.84+.05*(i%2),.073,.08,.092,i%2?0xb1253f:0x516631)
        box(desk+.32,base+1.43,-2.05,.56,.074,.42,0x8d4435)
      }
    }else if(!index&&roof){
      // Linen, dark chairs and a Tuscan table setting at parapet height.
      furnishing(0,.76,1.55,.13,.61,0xe2dbd4)
      for(const s of [-1,1]){
        furnishing(s*.96,.45,.36,.088,.46,0x343135)
        furnishing(s*1.12,.73,.066,.62,.45,0x413a37)
        for(const z of [-2.23,-1.86])for(const x of [.81,1.12])
          box(desk+s*x,base+.22,z,.038,.44,.038,0x302e2a)
        furnishing(s*.29,.84,.087,.019,.085,0xccc3b5)
        furnishing(s*.29,.9,.016,.11,.016,0xddd9ca)
        furnishing(s*.29,.99,.081,.114,.081,0x852b37)
        furnishing(s*.7,.39,.063,.78,.26,wood)
      }
      furnishing(0,.96,.087,.28,.087,0x2e3826)
      furnishing(0,1.14,.042,.11,.042,0x304631)
      furnishing(0,.98,.094,.085,.094,0xe8cda6)
    }else if(!index&&(k===5||k===6)||index&&(k===6||k===8)){
      for(const h of k===5?[.41,1.69]:[.47]){
        furnishing(0,h,w-.98,.24,.63,wood)
        furnishing(0,h+.185,w-1,.17,.65,0x9d2e38)
        furnishing((w-1.53)/2,h+.32,.49,.14,.53,0xffeacc)
        for(let j=0;j<5;j++)furnishing(-.39+j*.16,h+.18,.035,.18,.665,0xe5bf98)
      }
    }else if(!index&&(k===3||k===8)){
      furnishing(.34,.44,.44,.88,.43,0xeee6d6)
      furnishing(.34,1,.044,.25,.059,0x867657)
      furnishing(-.46,.28,.49,.56,.54,0xf6f2eb)
      if(k===3)for(let j=0;j<8;j++)furnishing(-.94+j*.12,1.32,.118,2,.044,j%2?0x91abb0:0x799d9f)
    }else{
      furnishing(0,.41,w-.95,.82,.5,roof?0xb89a75:wood)
      furnishing(0,.84,w-.92,.083,.51,0x684939)
      if(!index&&(k===1||k===10)){
        furnishing(0,.9,1.5,.033,.54,0xa32134)
        for(const sign of [-1,1])furnishing(sign*.47,.94,.27,.045,.27,0xffedc3)
        for(let i=0;i<3;i++){
          furnishing(-.31+i*.31,2.71,.016,.88,.018,0x393632)
          furnishing(-.31+i*.31,2.24,.16,.22,.16,0xffdc86)
        }
      }else if(!roof)for(let j=0;j<(k===7?3:1);j++){
        furnishing(0,.91+j*.38,w-.95,.044,.47,dark)
        for(let n=0;n<Math.floor((w-1)/.113);n++)
          furnishing((1.17-w)/2+n*.113,1.068+j*.38,.094,.21+rnd()*.09,.25,pick([0x465343,0x733436,0xd2ab6b]))
      }
    }
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.95}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
