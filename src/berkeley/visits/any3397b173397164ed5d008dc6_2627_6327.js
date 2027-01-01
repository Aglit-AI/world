// Hillegass at Dwight. OSM contributors (ODbL), 822280922 and 822280923.
// West elevation March 2025 and aerial. Heights, side and rear bays,
// court entrance and planting depths inferred. Keep district trees intact.
import {installed,replaceDefault} from '../outline.js'

const brick='#cf8b70',stone='#e5d5b9',tile='#7e4739',glass='#394958',slate='#555763'
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 const [X,Z]=frame.position(37.8650405,-122.2562879)
 const [U,V]=frame.position(37.8650443,-122.2562608)
 const A=Math.atan2(V-Z,U-X),c=Math.cos(A),s=Math.sin(A)
 const local=([x,z])=>[(x-X)*c+(z-Z)*s,(z-Z)*c-(x-X)*s]
 const at=(a,d)=>[X+c*a-s*d,Z+s*a+c*d]
 for(const north of [false,true]){
  // West annex and main volume share an open interior.
  const [l,m,r,t,b,n,f,H]=north?[-5.79,5.5,26.95,-29.1,-13.98,-26.74,-16.88,13.3]:
   [0,2.42,26.14,-1.68,7.41,0,5.3,6.1]
  const candidates=new Map()
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||!h.rim[0].length)continue
   const p=h.rim[0].map(local),a=p.map(q=>q[0]),d=p.map(q=>q[1])
   if(Math.max(Math.abs(Math.min(...a)-l),Math.abs(Math.max(...a)-r),
    Math.abs(Math.min(...d)-t),Math.abs(Math.max(...d)-b))<1.5)candidates.set(h,cell)
  }
  if(candidates.size!==1)continue
  const [[h,cell]]=candidates
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.plan||h.model||
   h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
   h.mappedPost||h.entryId||h.claimed||h.owner||h.reserved||h.hold||h.doors?.length||
   (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  const mid=(n+f)/2,door=north?15.9:mid
  const walls=[[l,n,l,f,!north],[l,n,m,n],[l,f,m,f],[m,t,m,n],[m,f,m,b],
   [m,t,r,t],[m,b,r,b,north],[r,t,r,b]]
  function blockedAt(x,z){
   const [a,d]=local([x,z])
   if(!north&&Math.abs(a-5)<.6&&[0,1,2,3].some(i=>Math.abs(d+13.7-i*3.9)<.32))return true
   if(!north&&a>=-1.12&&a<=0&&Math.abs(Math.abs(d-mid)-1.63)<.08)return true
   return walls.some(([u,v,w,k,entry])=>{
    if(entry&&Math.abs((north?a:d)-door)<1.02)return false
    return a>=u-.16&&a<=w+.16&&d>=v-.16&&d<=k+.16
   })
  }
  function draw(B,{box,tri,quad,ground}){
   const y=B.base
   function put(a,d,h,w,D,L,col){
    const [x,z]=at(a,d)
    box(x,y+h,z,w,L,D,-A,col)
   }
   function point(a,d,h){const [x,z]=at(a,d);return [x,y+h,z]}
   for(const [u,v,w,k,entry] of walls){
    const cross=u===w,start=cross?v:u,end=cross?k:w
    const out=cross?(u===r?1:-1):(v===b||v===f?1:-1)
    const top=!north&&(u===l&&cross||!cross&&(v===n||v===f))?4.55:H
    function band(p,h,width,height,depth,color,offset=0){
     const q=(cross?u:v)+out*offset
     put(cross?q:p,cross?p:q,h,cross?depth:width,cross?width:depth,height,color)
    }
    const spans=entry?[[start,door-1.08],[door+1.08,end]]:[[start,end]]
    for(const [a,d] of spans){
     const len=d-a,M=(a+d)/2
     band(M,(top-2)/2,len,top+2,.24,brick)
     band(M,top-.12,len,.24,.42,north?tile:stone)
     band(M,.22,len,.44,.3,north?brick:stone)
     const count=north&&cross&&len>2.5&&len<3.55?1:Math.floor(len/(north?3.55:3.75))
     for(let q=0;q<count;q++){
      const p=a+len*(q+.5)/count
      for(const [hgt,height,width] of north?[[1.35,1.25,.84],[4.6,2.7,1.55],[8.4,2.1,1.44],[11.69,1.5,1.3]]:[[3.38,3.5,1.37]]){
       band(p,hgt,width+.24,height+.25,.11,north?tile:stone,.14)
       band(p,hgt,width,height,.09,glass,.21)
       band(p,hgt,.085,height,.1,north?tile:stone,.26)
       band(p,hgt+height*.21,width,.08,.1,tile,.26)
       band(p,hgt-height/2-.09,width+.36,.14,.24,stone,.19)
      }
     }
    }
    if(!north&&cross&&u===r){
     const center=(t+b)/2
     band(center,3.28,2.24,4.36,.12,stone,.15)
     band(center,3.25,1.96,4,.09,glass,.23)
     for(const off of [-.585,-.195,.195,.585])band(center+off,3.25,.05,4,.09,slate,.3)
     band(center,1.15,2.4,.15,.25,stone,.2)
    }
    if(!entry)continue
    // Open portal, with stone voussoirs around a recessed passage.
    for(const side of [-1,1]){
     band(door+side*1.22,1.23,.3,2.46,.62,stone)
     band(door+side*1.1,1.2,.09,2.4,.32,glass,-.26)
    }
    for(let q=0;q<24;q++){
     const a=(q+.5)*.09-1.08,z=2.4+Math.sqrt(1.08**2-a*a)
     band(door+a,(z+top)/2,.091,top-z,.24,brick)
     band(door+a,z+.14,.093,.3,.46,stone)
    }
    band(door,top-.12,2.17,.24,.4,stone)
   }
   function roof(a,d,lo,hi,e,rise){
    const center=(lo+hi)/2,hip=north?Math.min((d-a)*.35,(hi-lo)*.42):0
    const L=point(a,lo,e),R=point(d,lo,e),P=point(d,hi,e),Q=point(a,hi,e)
    const F=point(a+hip,center,e+rise),G=point(d-hip,center,e+rise)
    quad(L,F,G,R,slate);quad(Q,P,G,F,north?'#656572':'#706e64')
    tri(L,Q,F,hip?slate:brick);tri(R,G,P,hip?slate:brick)
    put((a+d)/2,center,e+rise,d-a-2*hip,.19,.15,tile)
    if(!hip)for(let q=0;q<12;q++)for(const side of [-1,1]){
     const step=(hi-lo)/24
     put(a-.06,center+side*(q+.5)*step,e+rise*(1-(q+.5)/12),.24,step+.01,.48,stone)
    }
   }
   roof(m,r,t,b,H,north?3.8:4.35)
   roof(l,m,n,f,north?H:4.55,north?2.72:2.46)
   if(north){
    for(const side of [-1,1])for(const a of [9,13.6,18.2,22.8]){
     const d=side<0?t+.98:b-.98
     put(a,d,H+.49,1.48,1.86,1.24,slate)
     put(a,d+side*.96,H+.51,.81,.09,.91,glass)
     put(a,d,H+1.16,1.75,2.04,.15,tile)
    }
    return
   }
   // Close the upper nave wall behind the projecting porch.
   put(m,mid,5.325,.22,f-n,1.55,brick)
   put(m-.15,(t+b)/2,9.05,.15,.83,.83,stone)
   put(m-.24,(t+b)/2,9.05,.09,.48,.48,glass)
   // The Hillegass cloister has three open bays. Follow the grade at each support.
   const floor=(a,d)=>ground(...at(a,d))-y
   const cap=Math.max(floor(5,-14),floor(5,-1.68))+5.15
   for(let i=0;i<4;i++){
    const d=-13.7+i*3.9,h=floor(5,d)
    put(5,d,(cap+h)/2,1.16,.6,cap-h,stone)
    put(5,d,h+.24,1.34,.78,.5,tile)
    if(i===3)break
    for(let k=0;k<22;k++){
     const q=(k+.5)*.15-1.65,z=cap-2.36+Math.sqrt(1.65**2-q*q)
     put(5,d+1.95+q,(z+cap)/2,1.14,.151,cap-z,brick)
     put(5,d+1.95+q,z+.16,1.26,.152,.32,stone)
    }
   }
   put(5,-7.85,cap+.08,1.55,12.4,.18,stone)
   for(let k=0;k<3;k++){
    const a=-.2-k*.38
    put(a,mid,floor(a,mid)+.07*(3-k),.4,3.3,.14*(3-k),tile)
   }
   for(const side of [-1,1]){
    const d=mid+side*1.63,h=floor(-.6,d)
    for(const a of [-.13,-1.08])put(a,d,h+.56,.06,.06,1.1,glass)
    put(-.6,d,h+1.12,1.05,.07,.07,glass)
   }
   function bed(a,d,w,D,col){
    const p=(u,v)=>{const [x,z]=at(u,v);return [x,ground(x,z)+.045,z]}
    quad(p(a,d),p(a,d+D),p(a+w,d+D),p(a+w,d),col)
   }
   for(let a=-9;a<0;a++)bed(a,mid-1.6,1,3.2,'#ac7059')
   for(let a=-8;a<1;a++)for(let d=-12;d<0;d++)bed(a,d,1,1,'#80964b')
   for(const side of [-1,1])for(let q=0;q<8;q++){
    const a=-.94-q*.75,d=mid+side*(2.72+.04*Math.sin(q)),base=ground(...at(a,d))-y
    const size=q===0?1.86:.64+.13*Math.sin(q*5)
    for(let k=0;k<3;k++)put(a,d,base+size*(.22+.28*k),(.95-.14*k)*(q?1:1.5),1.1-.19*k,size*.42,['#46572e','#637538','#778441'][k])
   }
  }
  // Inferred from the existing shell and its window courses. No surveyed
  // floor plan or lift location. All dimensions use the shell's local axes.
  const host=replaceDefault(cell,h,{id:north?'hillegass822280923':'hillegass822280922',height:H,draw,blockedAt})
  const levels=north?[0,3,6.65,10.1]:[0],art=host.campusArt
  const plans=[],pieces=[],obstacles=[],contacts=[]
  const lane=k=>-24.9+2.25*k,lo=-3.2,hi=3.2
  const inside=(x,z)=>x>=l&&x<=r&&(x<m?z>=n&&z<=f:z>=t&&z<=b)
  for(const [i,y] of levels.entries()){
   const id=String(i+1),clear=(levels[i+1]??H)-y-.16
   const p={id,building:art.id,y,estimated:true,partial:true,floorLabel:id+' · Inferred',
    source:'OpenStreetMap contributors · '+art.id+' · Interior inferred from exterior',
    rooms:[],doors:[],features:[],windows:[],glazingLines:[],footprints:[],furniture:[]}
   plans.push(p)
   const blocks=[]
   contacts.push(blocks)
   function item(x,z,w,d,h,color,start=0,solid=true){
    pieces.push([x,z,w,d,y+start+h/2,h,color])
    if(!solid)return
    const a=x-w/2,c=x+w/2,e=z-d/2,g=z+d/2
    blocks.push([a,c,e,g])
    obstacles.push([x,y+start,z,w,h,d])
    p.footprints.push({kind:h>2?'partition':'furniture',points:[[a,e],[c,e],[c,g],[a,g]]})
   }
   function room(name,x,z,w,d,kind='room'){
    p.rooms.push({id:id+'-'+p.rooms.length,name,x,z,w,d,kind})
   }
   function mark(name,kind,x,z,to=[]){
    p.features.push({id:art.id+'/'+id+'/'+p.features.length,name,kind,x,z,to})
   }
   if(!i){
    p.doors.push(north?[door,b,2.16,0]:[l,door,0,2.16])
    mark(north?'Court':'West entrance','exit',...p.doors[0].slice(0,2))
    Object.assign(p.features.at(-1),{outdoors:true,publicEntry:true})
   }
   for(const [u,v,w,k,entry] of walls){
    const cross=u===w,a=cross?v:u,d=cross?k:w
    for(const [start,end] of entry?[[a,door-1.08],[door+1.08,d]]:[[a,d]]){
     const len=end-start,count=north&&cross&&len>2.5&&len<3.55?1:Math.floor(len/(north?3.55:3.75))
     for(let j=0;j<count;j++){
      const pos=start+len*(j+.5)/count,width=north?[.84,1.55,1.44,1.3][i]:1.37
      p.windows.push(cross?[u,pos,0,width]:[pos,v,width,0])
     }
    }
   }
   const slab=(a,c,e,g)=>item((a+c)/2,(e+g)/2,c-a,g-e,.13,'#bb936b',-.13,false)
   slab(m,r,t,b)
   if(!i)slab(l,m,n,f)
   else{
    const z=lane(i-1)
    slab(l,lo,n,f);slab(hi,m,n,f);slab(lo,hi,n,z-.95);slab(lo,hi,z+.95,f)
    mark('Stairs down','stairs',i%2?hi+.6:lo-.6,z,[String(i)])
   }
   if(i+1<levels.length){
    const z=lane(i),rise=levels[i+1]-y,N=Math.ceil(rise/.17),step=(hi-lo)/N
    mark('Stairs up','stairs',i%2?hi+.6:lo-.6,z,[String(i+2)])
    for(let j=0;j<N;j++){
     const x=(i%2?-1:1)*(lo+step*(j+.5)),h=rise*(j+1)/N
     item(x,z,step+.005,1.9,.18,'#936747',h-.18,false)
     for(const sign of [-1,1]){
      item(x,z+sign*.89,step+.01,.075,.17,slate,h+.83,false)
      if(j%3===0)item(x,z+sign*.89,.06,.06,.86,slate,h,false)
     }
    }
   }
   function bay(name,a,c,e,g,side){
    const x=(a+c)/2,z=side>0?g:e,w=c-a,d=g-e
    room(name,a,e,w,d)
    item(a,(e+g)/2,.12,d,clear,stone)
    item(c,(e+g)/2,.12,d,clear,stone)
    for(const sign of [-1,1])item(x+sign*(w+1.6)/4,z,(w-1.6)/2,.12,clear,stone)
    p.doors.push([x,z,1.6,0])
    item(x,z,1.6,.12,clear-2.2,stone,2.2,false)
    const wc=name==='Bathroom',back=z-side*(d-.68)
    item(x,back,wc?.62:1.9,.66,wc?.46:.75,wc?'#f3eee0':'#79533b')
    if(wc){
     mark(name,'bathroom',x,(e+g)/2)
     item(x,back-side*.23,.62,.19,.46,'#f3eee0',.46,false)
     item(a+.46,z-side*.94,.55,.72,.82,'#deded5')
    }
   }
   if(north){
    room('Stair hall',l,n,m-l,f-n)
    room('Passage',m,-23.1,r-m,3.15,'hall')
    room('Landing',14,-19.95,3.8,b+19.95,'hall')
    for(const [a,c,name] of [[m,10.8,'Study'],[10.8,16.2,'Reading room'],[16.2,21.6,'Study'],[21.6,r,'Bathroom']])
     bay(name,a,c,t,-23.1,1)
    bay('Meeting room',m,14,-19.95,b,-1)
    bay('Seminar room',17.8,r,-19.95,b,-1)
   }else{
    room('Vestibule',l,n,m-l,f-n)
    bay('Bathroom',m,6,t,1.23,1)
    bay('Storage',m,6,4.13,b,-1)
    room('Entry passage',m,1.23,6-m,2.9,'hall')
    // https://www.hunekestainedglass.com/american-baptist-seminary
    // Huneke documents the chancel glass. Orientation, proportions,
    // original geometric glazing pattern and pew layout are inferred.
    p.source+=' · Huneke Stained Glass, American Baptist Seminary of the West'
    room('Nave',6,t,15,b-t)
    room('Chancel',21,t,r-21,b-t)
    const center=(t+b)/2
    p.windows.push([r,center,0,1.96])
    item(r-.18,center,.1,2.24,4.36,'#463c3a',1.1,false)
    const panes=['#315483','#548998','#c28d44','#8e4443']
    for(let col=-2;col<=2;col++)for(let row=0;row<10;row++){
     const edge=Math.abs(col),gold=Math.abs(row-5)+edge===2
     if(row+edge>9)continue
     item(r-.25,center+col*.39,.055,.36,.37,
      panes[gold?2:row===1||edge===2&&row%2?3:(row+edge)%2],1.25+row*.4,false)
    }
    item(r-.27,center,.3,2.4,.14,stone,1.08,false)
    for(const side of [-1,1])for(let j=0;j<8;j++){
     const x=8+j*1.52,z=mid+side*2.41
     item(x,z,.47,2.45,.45,'#805236')
     item(x-.2,z,.085,2.45,.46,'#67422f',.45,false)
    }
    item(23,mid,.68,1.18,1.04,'#765039')
   }
  }
  let level=0,base,datum
  const flight=(x,z)=>x<lo||x>hi?-1:[level-1,level].find(k=>k>=0&&k+1<levels.length&&Math.abs(z-lane(k))<.85)??-1
  function height(x,z){
   const k=flight(x,z)
   return k<0?levels[level]:levels[k]+(levels[k+1]-levels[k])*(k%2?hi-x:x-lo)/(hi-lo)
  }
  host.reconstruction=(B,kit)=>{
   draw(B,kit)
   if(kit.visualOnly)return
   base=B.base
   datum=kit.ground(...at(...plans[0].doors[0].slice(0,2)))
   for(const [a,d,w,D,y,h,color] of pieces){
    const [x,z]=at(a,d)
    kit.box(x,base+y,z,w,h,D,-A,color)
   }
  }
  host.campusArt={...art,
   tickEntry(X,Z){
    const [x,z]=local([X,Z]),k=flight(x,z)
    if(!inside(x,z))level=0
    else if(k>=0)level=k+Number(k%2?x<0:x>=0)
   },
   walkAt(X,Z){
    const [x,z]=local([X,Z])
    if(base!=null&&inside(x,z))return base+height(x,z)
   },
   blockedAt(X,Z){
    if(blockedAt(X,Z))return true
    const [x,z]=local([X,Z])
    if(level&&Math.abs(z-b)<.24&&Math.abs(x-door)<1.1)return true
    if(!inside(x,z))return false
    for(const k of [level-1,level]){
     if(k<0||k+1>=levels.length)continue
     const d=Math.abs(z-lane(k)),far=(level===k)===(k%2===0)?hi:lo
     if(d>.72&&d<1.03&&x>lo&&x<hi||d<1&&Math.abs(x-far)<.12)return true
    }
    return contacts[level].some(([a,c,e,g])=>x>a-.07&&x<c+.07&&z>e-.07&&z<g+.07)
   },
   mapAt(X,Z,h){
    const [x,z]=local([X,Z])
    if(base==null||!inside(x,z)||Math.abs(h+datum-base-height(x,z))>1.9)return
    const p=plans[level],room=p.rooms.find(q=>x>=q.x&&x<=q.x+q.w&&z>=q.z&&z<=q.z+q.d)
    return {name:(north?'North building':'Claiborne M. Hill Chapel')+' · Inferred',plans,id:p.id,x,z,room:room?.name??'Passage',obstacles,planAngle:A,outline:true}
   }}
  host.detailTier=0
 }
}
