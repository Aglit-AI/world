// map-ref: Q105771067 · Eli and Edythe Broad Art Center, UCLA
// https://www.openstreetmap.org/relation/12967372 · north is -Z.
// https://www.capitalprograms.ucla.edu/file/pdf/SeismicSafety/BROADCTR.pdf
// https://www.capitalprograms.ucla.edu/file/pdf/SeismicSafety/BROADCTR-Wight.pdf
// https://www.art.ucla.edu/spaces/ · https://dma.ucla.edu/resources/facilities
// UCLA 2021 reports pp 1–2. Shared partial basement, 8-storey tower,
// two northern returns and Wight Wing. Interior partitions are inferred.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {installLifts} from '../libraryLifts.js'
import {G} from '../../../../core.js'
import {LANTERN} from '../../../../characters/look/palette.js'

const id='ucla-broad-art',name='Eli and Edythe Broad Art Center'
const white='#eeeae2',chalk='#f8f6f0',clay='#a26c52',steel='#62686a',ink='#293339'
const cement='#bbb6ad',oak='#b68a59',teal='#326575',brass='#bd935d'
const tower=[-46,14,-56,-35],wight=[-56,-16,-35,16],returnWing=[-68,-56,-11,16]
const north=[[-44,-23,-80,-56],[-5,14,-85,-56]]
const stairs=[[-44,-41,-52,-40],[-53,-50,-9,3]]
const shaft=[-35,-32,-50.55,-48],liftX=-33.5,gate=-48,top=38.2
const contains=([l,r,a,b],x,z)=>x>=l&&x<=r&&z>=a&&z<=b
const above=[tower,wight,returnWing,...north]
const seatEdge={x:9.25,z:-7.78,w:5.6,d:.44,h:.42}
const approaches=[[-8.8,-1.2,-35,-24],[-16,-8.42,-3.6,3.6]]
const inside=(x,z)=>above.some(rect=>contains(rect,x,z))
const approach=(x,z)=>approaches.find(rect=>contains(rect,x,z))
const paved=(x,z)=>inside(x,z)||!!approach(x,z)

export function apply(data,frame,key,i,j){
  if(i!==2801||j!==6540)return
  // Use the same plaza origin as the independently streamed Serra installation.
  const [cx,cz]=frame.position(34.0755957,-118.4407094)
  const matches=new Set()
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.authored||b.campusArt||b.profile||b.model||b.part||b.lift||b.tiered||b.residence)continue
    const ring=b.rim?.[0]
    if(!ring||b.rim.length!==1||ring.length<20)continue
    if([[-16,15],[-16,-32],[-68,17],[-68,-11],[-56,-11],[-56,-35],[14,-38]]
      .every(([u,v])=>ring.some(([x,z])=>Math.hypot(x-cx-u,z-cz-v)<1.7)))matches.add(b)
  }
  if(matches.size!==1)return
  const [b]=matches,art=centre(cx,cz)
  Object.assign(b,handmade,{name,height:40.3,colour:white,tile:white,shape:'flat',pitched:false,unknown:false,
    anchor:{x:cx-5,z:cz-35},campusArt:art})
  if(data.mask){
    const old=data.mask.paving
    data.mask.paving=(x,z)=>paved(x-cx,z-cz)||!!old?.(x,z)
  }
}


// UCLA Mathias Botanical Garden, Campus Plants, points 1494 and 691.
// Both are on the south side of Wight, away from the two public sills.
// Site-local rendering inventory only: no player discovery or observation.
const southRow=[-53.7,-48.1,-42.85,-37.6,-32.8,-27.55].map((x,i)=>[x,19.42+.19*Math.sin(i*5),i])
function forecourt(T,parent,cx,cz,ground){
  const {sin,cos,PI}=Math,verts=[],rgb=[],idx=[],components=[]
  const tone=new T.Color()
  const yAt=(x,z)=>ground(cx+x,cz+z)
  function v(x,y,z,ink,brightness=1){
    tone.set(ink).multiplyScalar(brightness)
    rgb.push(tone.r,tone.g,tone.b)
    verts.push(x,y,z)
    return verts.length/3-1
  }
  function strip(l,r,a,b){idx.push(l,r,a,r,b,a)}
  function wood(a,b,r,R){
    const axis=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
    const side=new T.Vector3(1,0,0).cross(axis).normalize()
    const cross=axis.clone().cross(side)
    for(let j=0;j<=6;j++){
      const angle=j*PI/3
      const n=side.clone().multiplyScalar(cos(angle)).addScaledVector(cross,sin(angle))
      const k=v(a[0]+r*n.x,a[1]+r*n.y,a[2]+r*n.z,0x79624d,.86+.07*cos(angle))
      v(b[0]+R*n.x,b[1]+R*n.y,b[2]+R*n.z,0x948267)
      if(j)strip(k-2,k-1,k,k+1)
    }
  }
  let start=0
  function part(key,taxon){
    components.push({id:id+'/'+key,start,count:idx.length-start,glass:false,lightSource:false,
      taxon,estimated:true,trainingEligible:false})
    start=idx.length
  }
  // Firewheel: an upright central leader and tiers of alternate sprays,
  // extending deeply cut, glossy juvenile leaves beyond each tapered branch.
  function firewheel(x,z,i){
    const h=yAt(x,z),rise=4.96+.73*sin(2.31*i),dx=.12*cos(i*4.7)
    wood([x,h-.09,z],[x+dx,h+rise,z],.127,.034)
    for(let j=0;j<14;j++){
      const t=j/14,a=i*4+j*2.4,c=cos(a),s=sin(a)
      const reach=(1.31+.32*sin(i+3*j))*(1-.55*t*t)
      const u=h+1.63+(rise-2.18)*t
      const tip=[x+dx+reach*c,u+.52+.25*sin(j),z+reach*s]
      wood([x+dx*(u-h)/rise,u,z],tip,.039,.009)
      for(let branch=-1;branch<=1;branch++){
        const az=a+branch*.81,L=.53+.17*cos(j+i)
        const off=[tip[0]+L*cos(az),tip[1]+.51,tip[2]+L*sin(az)]
        wood(tip,off,.018,.004)
        for(let f=0;f<6;f++){
          const p=f/6,angle=az+(f%2?1:-1)*1.07
          const ox=tip[0]+L*p*cos(az),oz=tip[2]+L*p*sin(az),oy=tip[1]+.51*p
          const len=.31+.12*(.5+.5*cos(i+j+f))
          const tint=[0x315e36,0x537944,0x46703c,0x688b4f][(j+f+i)%4]
          for(let m=0;m<=8;m++){
            const q=m/8,w=[.005,.031,.083,.042,.097,.045,.071,.037,0][m]
            const X=ox+len*q*cos(angle),Z=oz+len*q*sin(angle)
            const Y=oy+.17*sin(q*2.67)+.084*p*q
            const k=v(X-w*sin(angle),Y-.32*w,Z+w*cos(angle),tint,.83)
            v(X+w*sin(angle),Y+.32*w,Z-w*cos(angle),tint,1.1)
            if(m)strip(k-2,k-1,k,k+1)
          }
        }
      }
    }
    part('firewheel-'+i,'Stenocarpus sinuatus')
  }
  // Nested spear-lily fans. Outer sword leaves arch over the older
  // skirt; younger blades rise from a tight, folded center.
  function spear(x,z,i){
    const h=yAt(x,z)
    for(let j=0;j<24;j++){
      const t=j/24,a=i*1.91+j*2.4,c=cos(a),s=sin(a)
      const spread=.16+t*1.12,len=1.49+.27*cos(i*3+j)+.32*(1-t)
      const tint=[0x546f3d,0x678644,0x375e35,0x456c3d][(i+j)%4]
      for(let m=0;m<=7;m++){
        const q=m/7,d=.045+spread*q*(.55+.45*q),w=.093*(1-q**4)*(.59+.41*sin(PI*q))
        const X=x+c*d,Z=z+s*d,Y=h+q*(len-t*q*1.14)
        const k=v(X-s*w,Y,Z+c*w,tint,.79)
        v(X,Y-.5*w,Z,tint,1.04)
        v(X+s*w,Y,Z-c*w,tint,.94)
        if(m){strip(k-3,k-2,k,k+1);strip(k-2,k-1,k+1,k+2)}
      }
    }
    part('spear-lily-'+i,'Doryanthes palmeri')
  }
  for(const [x,z,i] of southRow){
    firewheel(x,z,i)
    for(const side of [-1,1])spear(x+side*(.96+.21*cos(i)),z+.17*side,2*i+(side+1)/2)
  }
  // Grade-draped paving and mown warm-season turf. The narrow brick
  // walk meets the independently owned Serra forecourt without overlap.
  function patch(x,z,w,d,color,dy){
    const at=(a,b)=>v(a,yAt(a,b)+dy,b,color)
    strip(at(x,z),at(x,z+d),at(x+w,z),at(x+w,z+d))
  }
  for(let i=0;i<8;i++)for(let j=0;j<62;j++)
    patch(-8.42+i*.4275,-24+j*.3,.4275,.3,i===0||j%12===0?0xaca69b:
      [0x9b604f,0xab6c55,0x945543,0x965143][(i+j*j+3*j)%4],.028)
  part('court-walk')
  for(let i=0;i<17;i++)for(let j=0;j<24;j++){
    const x=-5+i,z=-24+j*.775
    patch(x,z,1,.775,[0x799051,0x768d50,0x778d52,0x7c9255][(i*i+3*j+i*j)%4],.018)
    // Short paired blades on a creeping runner, most visible at the edge.
    for(let f=0;f<(i===0||j===23?9:2);f++){
      const a=i*71+j*4.03+f*2.4,u=x+.5+.44*sin(a),w=z+.38+.32*cos(a*2)
      const y=yAt(u,w)+.017
      for(const side of [-1,1])idx.push(v(u,y,w,0x587035),v(u+.012,y,w+.006,0x789648),
        v(u+.025*side,y+.048+.016*sin(a),w+.016,0x92ac61))
    }
  }
  part('court-lawn','Cynodon dactylon')
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geometry.setIndex(idx);geometry.computeVertexNormals()
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.83})
  geometry.addEventListener('dispose',()=>material.dispose())
  const grove=new T.Mesh(geometry,material)
  grove.userData={...handmade,components,glass:false,lightSource:false}
  grove.position.set(cx,0,cz)
  grove.receiveShadow=true
  parent.add(grove)
}

function centre(cx,cz){
  // Populate both street markers from the actual moving leaf openings.
  // district.js consumes b.doors for the compact map and side approaches.
  const doors=[]
  const boxes=[],solids=[],decks=[],glass=[],components=[],tracks=[]
  const plans=[['B',-4.2],['1',0],['2',5.45],['3',10.65],['4',15.25],['5',19.85],
    ['6',24.45],['7',29.05],['8',33.65],['R',top]].map(([level,y])=>({
      building:id,id:level,floorLabel:level,y,estimated:true,revision:1,partial:true,
      rooms:[],doors:[],windows:[],features:[],furniture:[],footprints:[],obstacles:solids}))
  const [basement,one,two,three]=plans,roof=plans[9]
  const height=p=>p===roof?3.1:plans[plans.indexOf(p)+1].y-p.y-.24
  const put=(x,y,z,w,h,d,color)=>boxes.push([x,y,z,w,h,d,color])
  function room(p,label,[x,r,z,b],kind='room'){
    p.rooms.push({id:p.id+'-'+p.rooms.length,name:label,kind,x,z,w:r-x,d:b-z,estimated:true})
  }
  function block(p,x,z,w,d,h,c=white,up=0,kind='partition'){
    if(c)put(x,p.y+up+h/2,z,w,h,d,c)
    solids.push([x,p.y+up,z,w,h,d])
    p.footprints.push({kind,points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  // Openings come from the same intervals for the model, map and solids.
  function wall(p,vertical,k,l,r,holes=[],color=white,h=height(p)){
    const section=(a,b,up=0,t=h,c=color)=>{
      if(b-a<.001||t<=0)return
      const m=(a+b)/2
      block(p,vertical?k:m,vertical?m:k,vertical?.18:b-a,vertical?b-a:.18,t,c,up)
    }
    let left=l
    for(const [m,w=2,kind] of holes){
      const a=m-w/2,b=m+w/2
      section(left,a)
      if(kind==='pane'){
        section(a,b,0,.8);section(a,b,h-.51,.51)
        section(a,b,.8,h-1.31,null)
        glass.push([vertical?k:m,p.y+.8+(h-1.31)/2,vertical?m:k,vertical?.052:w,h-1.31,vertical?w:.052])
        p.windows.push(vertical?[k,m,0,w]:[m,k,w,0])
        for(let i=1;i<Math.ceil(w/2);i++){
          const t=a+w*i/Math.ceil(w/2)
          put(vertical?k:t,p.y+h/2,vertical?t:k,vertical?.14:.055,h,vertical?.055:.14,steel)
        }
      }else{
        p.doors.push(vertical?[k,m,0,w]:[m,k,w,0])
        section(a,b,2.94,h-2.94)
        if(kind==='entry'){
          const x=vertical?k:m,z=vertical?m:k,entryId=id+(vertical?'-wight':'-plaza')
          const sill={id:entryId,x:cx+x,z:cz+z,length:w,primary:!vertical,normal:vertical?Math.PI/2:0,
            approach:vertical?5.8:9,thresholdDepth:vertical?3.6:4.2,mapSide:vertical?'New Wight Gallery':'Broad plaza'}
          doors.push(sill)
          p.features.push({id:entryId,entryId,x,z,name:sill.mapSide,kind:'exit',publicEntry:true,outdoors:true,to:[]})
          for(const side of [-1,1])tracks.push({vertical,side,k,m,rect:vertical?
            [k,0,m+side*.85,.09,2.94,1.7]:[m+side*.85,0,k,1.7,2.94,.09]})
        }
      }
      left=b
    }
    section(left,r)
  }
  const across=(p,...args)=>wall(p,false,...args),along=(p,...args)=>wall(p,true,...args)
  function lamp(p,x,z,w=2.4){
    const position=[x,p.y+height(p)-.43,z]
    put(...position,w,.095,.21,LANTERN)
    components.push({id:'bar-'+components.length,glass:false,lightSource:true,
      light:{kind:'pendant',position,color:'#fff1df',control:'always',floorId:p.id,groupId:id}})
  }
  function plate(p,rect,cuts){
    let fill=[rect]
    for(const [u,v,s,t] of cuts)fill=fill.flatMap(([l,r,a,b])=>{
      if(l>=v||r<=u||a>=t||b<=s)return [[l,r,a,b]]
      const i=Math.max(s,a),j=Math.min(t,b)
      return [[l,r,a,i],[l,r,j,b],[l,u,i,j],[v,r,i,j]].filter(([x,y,z,w])=>x<y&&z<w)
    })
    for(const [l,r,a,b] of fill){
      decks.push({l,r,a,b,y:p.y})
      put((l+r)/2,p.y-.12,(a+b)/2,r-l,.24,b-a,p===roof||p===three&&rect!==tower?cement:p===two&&rect===wight?'#bda17d':'#a6a39d')
    }
  }
  function flight(p,q,index){
    const [l,r,a,b]=stairs[index],x=(l+r)/2,rise=q.y-p.y,n=Math.ceil(rise/.165)
    const sample=z=>p.y+(b-z)*rise/(b-a)
    decks.push({l,r,a,b,y:q.y,lo:p.y-.18,sample})
    for(let j=0;j<n;j++){
      const z=a+(j+.5)*(b-a)/n
      put(x,sample(z)-.06,z,r-l,.205,(b-a)/n,j%2?cement:white)
    }
    const key=id+'-'+index+'-'+p.id
    for(const f of [p,q]){
      const z=f===p?b:a
      f.doors.push([x,z,r-l,0])
      f.features.push({id:key,connectionId:key,kind:'stairs',x,z,name:index?'Wight stair':'Tower stair',to:[f===p?q.id:p.id]})
    }
  }

  function table(p,x,z,w=3,monitor=false){
    block(p,x,z,w,1.03,.79,null,0,'furniture')
    put(x,p.y+.74,z,w,.1,1.03,oak)
    for(const s of [-1,1])put(x+s*(w/2-.16),p.y+.35,z,.072,.7,.9,steel)
    if(monitor)for(const s of [-1,1]){
      const u=x+s*w/4
      put(u,p.y+.95,z-.12,.1,.32,.12,steel)
      put(u,p.y+1.2,z-.16,.75,.49,.095,ink)
      put(u,p.y+.99,z-.102,.75,.075,.025,cement)
      put(u,p.y+.81,z+.26,.44,.035,.17,steel)
      block(p,u,z+.92,.5,.48,.47,teal,0,'furniture')
      put(u,p.y+.74,z+1.11,.5,.61,.065,ink)
    }
  }
  function pinboard(p,x,z,w=4){
    put(x,p.y+1.65,z,w,2.38,.09,oak)
    for(let j=0;j<5;j++)for(let i=0;i<3;i++){
      const a=x+(j-2)*w/5,h=p.y+.95+i*.72
      put(a,h,z+.053,w*.17,.59,.02,i===2?ink:chalk)
      put(a,h,z+.072,.1+j*.064,.34,.023,[teal,brass,clay,steel,'#8f5979'][(i+j)%5])
    }
  }
  function studio(p,x,z){
    for(let i=0;i<3;i++){
      const a=x+(i-1)*2.4
      block(p,a,z,1.28,.62,2.05,null,0,'furniture')
      for(const s of [-1,1])put(a+s*.48,p.y+1.1,z,.065,2.2,.085,oak)
      put(a,p.y+1.42,z+.06,1.15,1.13,.035,chalk)
      put(a,p.y+1.48,z+.087,.67,.69,.02,[clay,steel,teal][i])
      put(a,p.y+.8,z,1.27,.075,.5,oak)
    }
  }
  function rack(p,x,z,w){
    block(p,x,z,w,.8,2.15,steel,0,'furniture')
    for(let n=0;n<4;n++){
      put(x,p.y+.32+n*.5,z+.42,w-.1,.39,.04,n%2?oak:cement)
      put(x,p.y+.32+n*.5,z+.45,.4,.044,.04,ink)
    }
  }
  function gallery(p){
    // Open installation floor, restrained freestanding pieces and hanging
    // studies. Original changing display, not a permanent collection claim.
    for(const z of [-9,-5,-1,3,7,11]){
      put(-28,p.y+4.98,z,23,.42,.25,white)
      put(-28,p.y+4.68,z,21,.062,.08,steel)
      for(const x of [-36,-31,-26,-21])lamp(p,x,z,.38)
    }
    // Leave the full -36.6 to -33.4 opening visible into the north lobby.
    for(const x of [-37.82,-32.1,-29.3,-26.5,-23.7,-20.9]){
      put(x,p.y+2,-10.86,1.86,2.35,.09,ink)
      for(let k=0;k<7;k++)put(x+.62*Math.sin(x+k*.3),p.y+1.28+k*.235,-10.79,.44,.125,.05,k%2?steel:cement)
    }
    for(const [x,z] of [[-31,-4],[-26,6]]){
      block(p,x,z,5,.28,3.85,chalk)
      put(x,p.y+1.9,z+.17,2.04,2.22,.07,clay)
      for(let k=0;k<6;k++)put(x+.075*k,p.y+1.16+k*.29,z+.22,1.48-.135*k,.18,.047,k%2?teal:brass)
    }
    block(p,-35,3,2.86,1.96,.63,cement,0,'furniture')
    for(let n=0;n<25;n++){
      const a=n*2.4,r=.21+.6*n/25
      put(-35+1.45*r*Math.sin(a),p.y+.72+(25-n)*.015,3+r*Math.cos(a),.27,.17+(25-n)*.029,.26,n%4?chalk:steel)
    }
    for(const z of [7,11]){
      block(p,-19,z,1.1,1.14,1.03,white,0,'furniture')
      put(-19,p.y+1.48,z,.28,.91,.75,ink)
      put(-19.15,p.y+1.48,z,.03,.72,.63,teal)
    }
  }

  const program=[
    ['Art storage','Equipment repair','Receiving','Collections preparation'],
    ['Graduate Student Gallery','Experimental Digital Arts 1250','Projection booth','Sound studio'],
    ['Electronics lab','Fabrication lab 2250','Wood shop','Materials library'],
    ['Student services','Project studio','Seminar room','Media archive'],
    ['Last Classroom 4220','3D Classroom 4230','Media lab','Design Classroom 4250'],
    ['Critique room','Individual studios 5230','Painting studio','Preparation room'],
    ['Critique room 6230','Painting studio','Drawing studio','Library 6261'],
    ['Painting 7230','Advanced Drawing 7240','Beginning Drawing 7250','Critique 7260'],
    ['Student exhibition','Conference room','Dean’s office','School offices']
  ]
  for(const [index,p] of plans.entries()){
    const low=index<=3,mid=p===one||p===two,terrace=p===three
    const cuts=p===basement?[shaft]:[shaft,...stairs]
    plate(p,tower,cuts)
    if(low){
      plate(p,p===basement?[-56,-22,-35,9]:wight,cuts)
      if(p!==basement)for(const r of [returnWing,...north])plate(p,r,cuts)
    }
    for(const n of low?[0,1]:[0]){
      const [l,r,a,b]=stairs[n],last=n?terrace:p===roof
      room(p,n?'Wight stair':'Tower stair',[l,r,a,b],'stairs')
      if(index)flight(plans[index-1],p,n)
      for(const x of [l,r])along(p,x,a,b,[],steel,last?1.1:height(p))
      if(last)across(p,b,l,r,[],steel,1.1)
      if(!index)across(p,a,l,r)
    }
    p.features.push({id:id+'-car',kind:'lift',name:'Tower elevator',x:liftX,z:gate,liftDir:1,shaftClear:true,to:plans.filter(q=>p!==q).map(q=>q.id)})
    p.doors.push([liftX,gate,1.56,0])
    p.footprints.push({kind:'partition',points:[[-35,gate],[-35,-50.55],[-32,-50.55],[-32,gate]]})
    if(p===roof){
      room(p,'Tower roof',tower,'terrace')
      for(const z of [-56,-35])across(p,z,-46,14,[],white,1.14)
      for(const x of [-46,14])along(p,x,-56,-35,[],white,1.14)
      for(const x of [-22,-14,4])for(const z of [-51,-40]){
        block(p,x,z,5,3,1.87,steel)
        for(let j=0;j<8;j++)put(x,p.y+.19+j*.2,z+1.52,4.86,.085,.058,cement)
      }
      continue
    }
    // The upper levels share the tower spine. The lower return doors
    // also lead out onto the low roofs from level three.
    along(p,-46,-56,-35)
    along(p,14,-56,-35,p===basement?[]:[[-50,6,'pane'],[-40,6,'pane']])
    across(p,-56,-46,14,mid||terrace?[[-26.7,3],[6,3]]:p===basement?[]:[[-25,6,'pane'],[-12,7,'pane'],[3,8,'pane']])
    const holes=[]
    if(low)holes.push([-36.8,3])
    if(p!==basement)for(const x of [-29,-21,-13,-5,3,10.75])
      holes.push(p===one&&x===-5?[x,3.4,'entry']:[x,5.45,'pane'])
    across(p,-35,-46,14,holes)
    if(p!==basement){
      if(p!==one)put(-16,p.y+.21,-34.74,60.4,.42,.74,white)
      for(const x of [-45.8,-33,-17,-1,13.8])put(x,p.y+height(p)/2,-34.77,.48,height(p),.46,white)
      if(index>=3)for(let j=0;j<6;j++)put(-10,p.y+1.76+j*.41,-34.26,46,.078,.51,j%2?brass:steel)
    }
    // North returns stay connected by the rear cross aisle.
    const labels=program[index]
    const edges=[-29,-18,-8,3,14]
    for(let n=0;n<4;n++){
      const l=edges[n],r=edges[n+1],x=(l+r)/2
      room(p,labels[n],[l,r,-53,-47])
      across(p,-47,l,r,[[x,2.3]])
      across(p,-53,l,r,[[x,2.3]])
      along(p,l,-53,-47)
      if(index===1&&n===1){
        put(x,p.y+2.56,-52.87,5.1,2.67,.14,ink)
        put(x,p.y+2.56,-52.78,4.82,2.41,.045,'#82949a')
        for(const sign of [-1,1])for(const z of [-50.4,-49.1]){
          block(p,x+sign*2.68,z,2.7,.52,.46,ink,0,'furniture')
          put(x+sign*2.68,p.y+.68,z+.23,2.7,.52,.085,steel)
        }
      }else if(index===4||index===3)table(p,x-2.3,-50.6,3,true)
      else if(index>=5&&index<=7&&n!==3)studio(p,x,-51)
      else if(index===1&&n===0)pinboard(p,l+2,-52.84,3.5)
      else if(index<=2||n===3)rack(p,l+2,-52.45,2.9)
      else table(p,x-2.2,-50.6)
      if(index===2&&n===1)block(p,x+3,-50.2,2.5,2,1.3,steel,0,'furniture')
      lamp(p,x,-50)
      if(index>=4)pinboard(p,l+1.93,-52.83,3.15)
    }
    for(const x of [-37,-26,-14,-3,9])lamp(p,x,-43)
    // Washroom pair and supply closet on the west side of the lift.
    room(p,'Restrooms',[-39,-30,-55.9,-51])
    across(p,-51,-39,-30,[[-37.5,1.8]])
    for(const x of [-39,-30])along(p,x,-56,-51)
    for(const x of [-35,-33,-31]){
      block(p,x,-55,.58,.86,.57,chalk,0,'furniture')
      along(p,x-.94,-56,-53.8,[],cement,2.12)
    }
    room(p,index===1?'Tower lobby':index===8?'Exhibition hall':'Studio hall',[-40,14,-47,-35],'hall')
    if(index!==1){
      for(const x of [-25,-15,-4,7]){
        if(index===4)table(p,x,-38.6,4,true)
        else if(index>=5&&index<=7)studio(p,x,-38)
        else if(index===8){
          block(p,x,-39,4,.2,2.76,chalk)
          pinboard(p,x,-38.84)
        }else table(p,x,-38.6,4)
      }
    }else{
      block(p,-19,-40,5,1.05,1.01,oak,0,'furniture')
      for(const x of [-27,-13,6])block(p,x,-37.1,3.7,.8,.48,steel,0,'furniture')
    }

    if(!low)continue
    const guard=terrace?1.06:height(p),b=p===basement?9:16,r=p===basement?-22:-16
    across(p,-35,-56,-46,[],white,guard)
    across(p,b,-56,r,mid?[[-45,6,'pane'],[-31,7,'pane'],[-21,5,'pane']]:[],clay,guard)
    along(p,r,-35,b,p===one?[[-26,7,'pane'],[0,3.4,'entry'],[9,7,'pane']]:
      p===two?[[-27,8,'pane'],[-15,8,'pane'],[-3,7,'pane'],[9,7,'pane']]:[],clay,guard)
    along(p,-56,-35,-11,[],clay,guard)
    if(p===basement)along(p,-56,-11,b)
    else{
      across(p,-11,-68,-56,[],clay,guard)
      across(p,16,-68,-56,[],clay,guard)
      along(p,-68,-11,16,mid?[[-4,8,'pane'],[8,8,'pane']]:[],clay,guard)
      for(const [i,n] of north.entries()){
        const [l,r,a,end]=n,x=(l+r)/2
        along(p,l,a,end,[],clay,guard)
        along(p,r,a,end,[],clay,guard)
        across(p,a,l,r,mid?[[x,11,'pane']]:[],clay,guard)
        if(terrace){room(p,i?'East roof':'West roof',n,'terrace');continue}
        const m=a+12
        room(p,p===one?(i?'Photography studio':'Sculpture studio'):(i?'Media production':'Printing studio'),[l,r,a,m])
        room(p,p===one?(i?'Editing suite':'Workshop'):(i?'Equipment checkout':'Project space'),[l,r,m,end])
        across(p,m,l,r,[[x,3]])
        for(const z of [a+4,m+5]){
          lamp(p,x,z)
          for(const u of [x-4,x+4])table(p,u,z,4,!!i)
          rack(p,x-5,z-2.7,5)
        }
        if(!i)for(const u of [l+3,r-3])block(p,u,a+8,2,1.6,1.1,steel,0,'furniture')
      }
    }
    if(terrace){room(p,'Wight roof',wight,'terrace');room(p,'West terrace',returnWing,'terrace');continue}
    // The lower link leaves a continuous north/south aisle beside the stair.
    room(p,p===one?'Undergraduate Gallery 1140':p===two?'Print preparation':'Art handling',[-56,-40,-35,-12])
    room(p,p===one?'Gallery reception':p===two?'Digital studio lobby':'Service passage',[-40,r,-35,-11])
    along(p,-40,-35,-12,[[-27,3],[-17,2.4]])
    across(p,-11,-56,r,[[-46,3],[-35,3.2]])
    if(p!==basement){
      along(p,-56,-11,16,[[7,3]])
      room(p,p===one?'Gallery workshop':'Print lab',returnWing)
      for(const z of [-6,1,10]){
        table(p,-62,z,5,p===two);lamp(p,-62,z)
      }
      along(p,-39,-11,16,[[7,3]])
      across(p,12,-39,-16,[[-21,2.6]])
      room(p,p===one?'New Wight Gallery 1100':'Digital Studio 2100B',[-39,-16,-11,12])
      room(p,'Exhibition storage',[-39,-16,12,16])
      room(p,'Wight lobby',[-56,-39,-11,16])
      rack(p,-32,15.4,10)
    }else room(p,'Conservation workshop',[-49,r,-11,9])
    if(p===one){
      gallery(p)
      for(const z of [-31,-26,-20,-15]){
        put(-55.8,2,z,.18,2.35,2.1,ink)
        put(-55.67,2,z,.12,1.52,1.32,z%2?clay:teal)
      }
      block(p,-28,-20,5,1,1.04,oak,0,'furniture')
    }else{
      for(const z of [-7,0,6])for(const x of [-32,-23.8]){
        table(p,x,z,5,p===two);lamp(p,x,z)
      }
      for(const z of [-28,-22,-15])table(p,-48,z,5,p===two)
      for(const z of [-29,-22,-16])rack(p,-27,z,5)
    }
    for(const z of [-30,-22,-14,0,7])for(const x of [-45,-35])lamp(p,x,z)
    for(const z of [-29,-23,-17])block(p,-20,z,.62,3,.46,cement,0,'furniture')
  }
  // Slim white canopy posts and paired strips project over the east
  // gallery walk. Stop at the brick margin, outside the Serra model.
  for(const z of [-30,-24,-18,-12,-6,6,12]){
    block(one,-10.1,z,.27,.27,9.1,white)
    put(-12.95,9.03,z,6.05,.26,.19,white)
  }
  for(let i=0;i<9;i++)put(-15.65+i*.72,9.24,-9,.42,.14,45,white)
  for(const x of [-14,-11])put(x,9,-9,.21,.31,45,steel)
  // Finalize after the flights have added their two landing tuples.
  for(const p of plans)p.doorIds=p.doors.map(([x,z])=>
    p.features.find(f=>f.x===x&&f.z===z)?.id??null)

  let ground,origin,floor,lift,car,last=0
  const relative=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  const live=solids.concat(tracks.map(t=>t.rect))
  const open=solids.concat(tracks.map(t=>{
    const q=t.rect.slice();q[t.vertical?2:0]=t.m+2.55*t.side;return q
  }))
  function slide(){
    const v=G.player?.pos,now=performance.now(),dt=Math.min(.08,(now-last)*.001)
    last=now
    if(!origin||!v)return
    const x=v.x-origin.x-cx,z=v.z-origin.z-cz
    for(const t of tracks){
      const along=t.vertical?z:x,normal=t.vertical?x:z
      const near=Math.abs(relative())<2.8&&Math.abs(along-t.m)<3.65&&Math.abs(normal-t.k)<3.7
      t.f=Math.max(0,Math.min(1,(t.f||0)+(near?1:-1)*dt*3.2))
      const axis=t.vertical?'z':'x',a=t.m+t.side*(.85+1.7*t.f)
      t.rect[t.vertical?2:0]=a
      if(t.group)t.group.position[axis]=a
      if(t.hit)t.hit[axis]=origin[axis]+(t.vertical?cz:cx)+a
    }
  }
  function surface(x,z,h){
    const riding=lift?.surface(x,z,null,h)
    if(riding!=null)return riding
    let y,delta=Infinity
    for(const d of decks){
      if(x<d.l||x>d.r||z<d.a||z>d.b)continue
      const a=d.sample?d.sample(z):d.y
      if(Math.abs(h-a)<delta){y=a;delta=Math.abs(h-a)}
    }
    return y
  }
  function approachY(r,x,z){
    const [l,right,a,b]=r,side=r===approaches[1]
    const f=side?(x-l)/(right-l):(z-a)/(b-a)
    const y=side?ground(cx+right,cz+z):ground(cx+x,cz+b)
    return floor+(y-floor)*Math.max(0,Math.min(1,f))
  }
  function mount({T,parent,box,solid,store},ox,oz,y){
    const root=new T.Group()
    root.position.set(cx,floor,cz);parent.add(root)
    const paint=(x,h,z,w,t,d,c)=>box(cx+x,floor+h,cz+z,w,t,d,0,c)
    const contact=(x,z,w,d,a,b)=>store.add(solid(ox+x,oz+z,w/2,d/2,0,y+a,y+b,'smooth',{noGrip:true}))
    const api=installLifts({fittedJambs:true,G,T,root,base:y,box:paint,zone(){},plans,
      wall(x,h,z,w,t,d,c){paint(x,h+t/2,z,w,t,d,c);contact(x,z,w,d,h,h+t)},
      liftBanks:[{id:id+'-car',xs:[liftX],z:gate,dir:1,levels:['1','B','2','3','4','5','6','7','8','R']}]})
    api.bind((x,z,d)=>contact(x,z,1.56,d,basement.y-.2,top+3.65))
    lift=api
    car=contact(liftX,gate-1.275,2.78,2.55,-.17,0)
    parent.addEventListener('removed',function retire(){
      parent.removeEventListener('removed',retire)
      if(lift===api){lift=null;car=null}
      api.dispose()
    })
  }
  return {id,door:doors[0],plans,entryId:doors[0].id,approach:doors[0].approach,pitch:-.08,paved,
    components:[{id:'envelope',glass:false,lightSource:false},...glass.map((_,n)=>({id:'pane-'+n,glass:true,lightSource:false})),
      ...tracks.map((_,n)=>({id:'leaf-'+n,glass:true,lightSource:false})),...components],
    streetEdges:new Set(),wall(){},splitContact:()=>true,
    roof(b){
      const base=floor??b.base
      return {clipped:true,ownsDeck:true,contactBounds:{underside:base+top-.24,top:base+top},
        height(X,Z){
          const x=X-cx,z=Z-cz
          let h=contains(tower,x,z)?top:three.y
          if(stairs.some(s=>contains(s,x,z))||contains(shaft,x,z))h-=5
          return base+h
        }}
    },
    tickEntry(X,Z){
      slide()
      if(!lift||!origin)return
      lift.tick(X-cx,Z-cz,relative(),true)
      const h=lift.surface(liftX,gate-1.27)
      if(h!=null){car.top=origin.y+floor+h;car.lo=car.top-.17}
    },
    walkAt(X,Z){
      if(floor==null)return
      const x=X-cx,z=Z-cz,r=approach(x,z)
      if(!r&&!inside(x,z))return
      slide()
      if(r&&!inside(x,z))return approachY(r,x,z)
      const y=surface(x,z,relative())
      if(y!=null)return floor+y
    },
    blockedAt(X,Z){
      const x=X-cx,z=Z-cz,h=relative()
      if(x< -69||x>15||z< -86||z>17)return false
      slide()
      return live.some(([a,y,b,w,t,d])=>h<y+t&&h+1.8>y&&Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
    },
    mapAt(X,Z,height){
      const x=X-cx,z=Z-cz
      if(floor==null||!inside(x,z))return
      const h=height+ground(doors[0].x,doors[0].z)-floor,y=surface(x,z,h)
      if(y==null||h<y-.55||h>y+2.6)return
      const p=lift?.ridingFrom(x,z)??plans.reduce((a,b)=>Math.abs(y-b.y)<Math.abs(y-a.y)?b:a)
      const r=p.rooms.find(q=>x>=q.x&&x<=q.x+q.w&&z>=q.z&&z<=q.z+q.d)
      return {name,plans,id:p.id,x,z,room:r?.name||'Elevator lobby',planAngle:0,obstacles:live,
        liftStops:lift?.stops,outline:true,reviewObstacles:()=>tracks.every(t=>t.hit&&t.group)?open:live}
    },
    interior(b,kit){
      const {ground:g,store,offset,solid}=kit
      ground=g;origin=offset
      floor=Math.max(...doors.map(d=>g(d.x,d.z)))+.12
      if(!store)return
      const ox=offset.x+cx,oz=offset.z+cz,y=offset.y+floor
      mount(kit,ox,oz,y)
      const edge=seatEdge,low=offset.y+g(cx+edge.x,cz+edge.z)
      store.add(solid(ox+edge.x,oz+edge.z,edge.w/2,edge.d/2,0,low-.16,low+edge.h,'thing'))
      for(const [x,z] of southRow){
        const h=offset.y+g(cx+x,cz+z)
        store.add(solid(ox+x,oz+z,.115,.115,0,h-.08,h+3.4,'plant'))
      }
      for(const [x,h,z,w,t,d] of solids)store.add(solid(ox+x,oz+z,w/2,d/2,0,y+h,y+h+t,'smooth',{noGrip:true}))
      for(const d of decks)store.add(solid(ox+(d.l+d.r)/2,oz+(d.a+d.b)/2,(d.r-d.l)/2,(d.b-d.a)/2,0,
        y+(d.lo??d.y-.24),y+d.y,'roof',d.sample?{sampleTop:(X,Z)=>y+d.sample(Z-oz)}:{}))
      for(const t of tracks)t.hit=store.add(solid(ox+t.rect[0],oz+t.rect[2],t.rect[3]/2,t.rect[5]/2,0,
        y,y+2.94,'smooth',{noGrip:true,sweepRadius:2}))
      for(const r of approaches){
        const [l,right,a,b]=r
        store.add(solid(ox+(l+right)/2,oz+(a+b)/2,(right-l)/2,(b-a)/2,0,-Infinity,y,'roof',
          {sampleTop:(X,Z)=>offset.y+approachY(r,X-ox,Z-oz)}))
      }
      store.add(solid(ox-12.95,oz-9,3.05,22.5,0,y+8.8,y+9.31,'roof'))
    },
    drawElevation(b,{i,box,T,parent}){
      if(i!==0)return true
      const y=floor??b.base
      for(const door of doors){
        const existing=b.doors.find(d=>d.id===door.id)
        if(existing)Object.assign(existing,door,{y})
        else b.doors.push({...door,y})
      }
      for(const [x,h,z,w,t,d,c] of boxes)box(cx+x,y+h,cz+z,w,t,d,0,c)
      if(ground){
        forecourt(T,parent,cx,cz,ground)
        const edge=seatEdge,h=ground(cx+edge.x,cz+edge.z)+edge.h
        box(cx+edge.x,h-.34,cz+edge.z,edge.w,.58,edge.d,0,cement)
        box(cx+edge.x,h-.025,cz+edge.z,edge.w+.025,.05,edge.d+.04,0,white)
        const bands=[...above,...approaches].map(([l,r,a,b])=>[l,r,-b,-a])
        for(let n=0;n<bands.length;n+=2)bindVisitSlab(ground,parent,[cx,cz,1,0],bands.slice(n,n+2))
        for(const r of approaches){
          const [l,right,a,b]=r,w=(right-l)/14,d=(b-a)/14
          for(let j=0;j<14;j++)for(let i=0;i<14;i++){
            const x=l+(i+.5)*w,z=a+(j+.5)*d,h=approachY(r,x,z)
            box(cx+x,h-.22,cz+z,w,.44,d,0,i%7===0||j%7===0?clay:cement)
          }
        }
      }
      const root=new T.Group();root.position.set(cx,y,cz);parent.add(root)
      const panel=new T.BoxGeometry()
      const glazing=new T.MeshStandardMaterial({color:0x819ea8,transparent:true,opacity:.39,roughness:.24,depthWrite:false})
      const frame=new T.MeshStandardMaterial({color:0x515a60})
      function mesh(group,x,h,z,w,t,d,mat){
        const m=new T.Mesh(panel,mat)
        m.position.set(x,h,z);m.scale.set(w,t,d);group.add(m)
        m.userData.glass=mat===glazing;m.userData.lightSource=false
        return m
      }
      for(const dims of glass)mesh(root,...dims,glazing)
      for(const t of tracks){
        const group=t.group=new T.Group()
        root.add(group);group.position.set(t.rect[0],0,t.rect[2])
        if(t.vertical)group.rotation.y=-Math.PI/2
        mesh(group,0,1.47,0,1.64,2.84,.05,glazing).onBeforeRender=slide
        for(const s of [-1,1])mesh(group,s*.815,1.47,0,.07,2.94,.09,frame)
        for(const h of [.06,1.05,2.88])mesh(group,0,h,0,1.63,.11,.09,frame)
      }
      return true
    }}
}
