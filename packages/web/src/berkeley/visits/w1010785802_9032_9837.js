// map-ref: w1010785802
import {bindVisitSlab} from '../terrain.js'
import {handmade,preserved} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='w1010785802',name='South African College High School'
const angle=-Math.atan2(56.68,124.91),C=Math.cos(angle),S=Math.sin(angle)
const H=4,white='#f4f0e4',stone='#b9b3a4',blue='#233b57',oak='#8f5939',iron='#30393c'
const slate='#535962',green='#31615b',brass='#cfa259',cream='#fffbf0'
const within=(x,z,l,r,a,b)=>x>=l&&x<=r&&z>=a&&z<=b
export function apply(data,frame,key,i,j){
  if(i!==9032||j!==9837)return
  const [ox,oz]=frame.position(-33.97132735,18.45849135)
  const at=(x,z)=>[ox+C*x+S*z,oz+C*z-S*x]
  const here=(x,z)=>[C*(x-ox)-S*(z-oz),S*(x-ox)+C*(z-oz)]
  const corners=[[18.4580984,-33.9705687],[18.4578145,-33.9710725],
    [18.4591682,-33.9715822],[18.4594436,-33.9711042]].map(([a,b])=>frame.position(b,a))
  const found=new Set()
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.rim?.length!==1)continue
    const ring=b.rim[0]
    if(ring.length!==4&&!(ring.length===5&&Math.hypot(ring[0][0]-ring[4][0],ring[0][1]-ring[4][1])<.01))continue
    if(corners.every(([a,d])=>b.rim[0].some(([x,z])=>Math.hypot(x-a,z-d)<1.5)))found.add(b)
  }
  if(found.size!==1)return
  const [b]=found
  if(preserved(b)||b.campusArt||b.authored||b.protected||b.profile||b.model||b.part||b.lift||
    b.detailTier===1||b.tiered||b.residence||b.entryId||b.interiorDoors||b.publicEntrances||b.mountedFloor)return
  const art=school(at,here)
  Object.assign(b,handmade,{name,anchor:art.door,campusArt:art,height:10.9,levels:2,
    shape:'flat',pitched:false,unknown:false,colour:white,tile:slate})
  if(data.mask){
    const old=data.mask.paving
    data.mask.paving=(x,z)=>old?.call(data.mask,x,z)||art.paved(x,z)
  }
}

function school(at,here){
  const plans=['G','1'].map((k,n)=>({building:id,id:k,y:n*H,floorLabel:k,revision:4,
    estimated:true,partial:true,trainingEligible:false,rooms:[],doors:[],doorIds:[],
    windows:[],glazingLines:[],features:[],links:[],footprints:[],furniture:[]}))
  const parts=[],glass=[],hits=[],seats=[],openings=[],entries=[],lights=[],stairs=[-20,20]
  const rect=(x,z,w,d,y,h,color,hit=false)=>{
    const p={x,z,w,d,y,h,color}
    parts.push(p)
    if(hit)hits.push(p)
    return p
  }
  function room(n,label,l,r,a,b,kind='room'){
    const plan=plans[n],v={name:label,id:plan.id+'-'+plan.rooms.length,x:l,z:a,w:r-l,d:b-a,kind}
    plan.rooms.push(v)
    return v
  }
  function fit(n,x,z,w,d,h,color,y=0){
    plans[n].furniture.push([x,z,w,d])
    return rect(x,z,w,d,n*H+y,h,color,true)
  }
  function seat(n,x,z,w=2.35){
    seats.push(fit(n,x,z,w,.53,.12,oak,.34))
    for(const k of [-1,1])rect(x+k*(w/2-.19),z,.09,.42,n*H,.34,iron)
  }
  function table(n,x,z,w,d=.76){
    fit(n,x,z,w,d,.085,oak,.71)
    for(const k of [-1,1])rect(x+k*(w/2-.13),z,.075,d-.12,n*H,.71,iron)
  }
  function fixture(n,x,z){
    lights.push([x,n*H+3.54,z])
    rect(x,z,1.36,.24,n*H+3.68,.1,stone)
    rect(x,z,1.22,.18,n*H+3.64,.04,'#ffefc2')
  }
  // A wall runs on either axis. All cuts share the same floor-local record.
  function wall(n,side,fixed,l,r,cuts=[],windows=false,height=3.82){
    const plan=plans[n],Y=n*H
    const piece=(a,b,y,h,col,hit=true,t=.22,off=0)=>{
      if(b-a<.001)return
      const m=(a+b)/2
      return side?rect(fixed+off,m,t,b-a,Y+y,h,col,hit):rect(m,fixed+off,b-a,t,Y+y,h,col,hit)
    }
    function run(a,b){
      // Leave solid pockets on both sides of exterior sliding pairs.
      if(windows)for(const [u,w] of cuts){
        if(Math.abs(a-u-w/2)<.001){piece(a,a+w/2,0,height,white);a+=w/2}
        if(Math.abs(b-u+w/2)<.001){piece(b-w/2,b,0,height,white);b-=w/2}
      }
      const count=windows?Math.floor((b-a)/3.4):0
      if(!count){piece(a,b,0,height,white)
        if(!side&&fixed===-48){
          piece(a,b,0,height,'#a7583b',false,.015,.118)
          for(let j=1;j<25;j++)piece(a,b,j*.15,.009,'#c6987b',false,.006,.129)
        }
        return
      }
      piece(a,b,0,.85,white)
      piece(a,b,3.02,height-3.02,white)
      let prev=a
      for(let k=0;k<count;k++){
        const u=a+(k+.5)*(b-a)/count,A=u-.71,B=u+.71
        piece(prev,A,.85,2.17,white)
        piece(A,B,.79,.06,stone,false,.37)
        for(const v of [A+.035,u,B-.035])piece(v-.035,v+.035,.85,2.17,blue,false,.12)
        for(const y of [.85,2.42,2.95])piece(A,B,y,.07,blue,false,.12)
        const p=piece(A,B,.85,2.17,null,true,.035)
        glass.push(p)
        plan.glazingLines.push(side?[fixed,A,fixed,B]:[A,fixed,B,fixed])
        prev=B
      }
      piece(prev,b,.85,2.17,white)
    }
    let prev=l
    for(const [u,w,key,out] of cuts){
      const a=u-w/2,b=u+w/2,x=side?fixed:u,z=side?u:fixed
      if(a<prev||b>r)throw Error(key)
      run(prev,a)
      piece(a,b,2.65,height-2.65,white)
      for(const v of [a-.045,b+.045])piece(v-.045,v+.045,0,2.65,blue,false,.27)
      piece(a-.1,b+.1,2.65,.12,blue,false,.27)
      const tag=id+'-'+key
      plan.doors.push([x,z,side?0:w,side?w:0])
      plan.doorIds.push(tag)
      openings.push({x,z,w,side,y:Y,id:tag})
      if(out){
        const [X,Z]=at(x,z)
        entries.push({id:tag,name:out,x:X,z:Z,width:w,length:w,normal:angle+(fixed<0?Math.PI:0),primary:key==='main'})
      }
      prev=b
    }
    run(prev,r)
  }
  function teach(n,x,z,width,it=false,north=false){
    const y=n*H,sign=north?-1:1
    rect(x,z+sign*4.8,4.6,.1,y+.89,2,blue)
    rect(x,z+sign*4.735,4.42,.03,y+.98,1.82,cream)
    rect(x,z+sign*4.65,3,.18,y+.9,.06,oak)
    rect(x,z+sign*1.35,.38,.27,y+3.32,.24,iron)
    table(n,x,z+sign*3.65,2.2)
    const cols=Math.max(2,Math.floor(width/3.8))
    for(let k=0;k<cols;k++)for(let j=0;j<3;j++){
      const u=x+((k+.5)/cols-.5)*(width-2),v=z+sign*(-2.63+2.38*j)
      table(n,u,v,2.06)
      seat(n,u,v-sign*.79,1.97)
      if(it)for(const s of [-.5,.5]){
        rect(u+s,v,.09,.16,y+.795,.14,iron)
        rect(u+s,v,.58,.09,y+.935,.37,blue)
      }
    }
  }
  function shelf(n,x,z,w){
    fit(n,x,z,w,.44,2.3,oak)
    for(let j=0;j<5;j++)for(let k=0;k<9;k++)
      rect(x+(k-4)*(w-.14)/9,z+.23,(w-.14)/9-.018,.035,n*H+.12+j*.43,.28+.035*((k+j)%3),
        [green,blue,'#a34a39',brass,stone][(k*3+j)%5])
  }
  function wash(n,x,z){
    plans[n].features.push({id:id+'-wc-'+n,kind:'restroom',name:'Toilets',x,z,to:[]})
    for(let i=0;i<3;i++){
      const u=x+3*i-3
      fit(n,u,z-3.6,.67,.89,.42,cream)
      rect(u,z-4.13,.7,.24,n*H+.42,.63,cream)
      rect(u,z-3.62,.43,.58,n*H+.42,.02,stone)
      for(const d of [-1,1])fit(n,u+d*1.19,z-3.26,.09,2.85,2.12,green)
      wall(n,false,z-1.84,u-1.19,u+1.19,[[u,1.16,'stall-'+n+'-'+i]])
      room(n,'WC',u-1.19,u+1.19,z-4.68,z-1.84)
    }
    fit(n,x-3,z+3.87,3,1,.84,white)
    rect(x-3,z+3.87,2.6,.68,n*H+.84,.04,stone)
    rect(x-3,z+4.72,3,.06,n*H+1.1,1.3,'#99b8be')
  }
  function office(n,x,z,w){
    table(n,x,z,Math.min(w-3,3.6),1.25)
    seat(n,x,z-1.23)
    seat(n,x,z+1.23)
    fit(n,x-w/2+.56,z,.68,3,1.35,blue)
    rect(x,z,.73,.15,n*H+.795,.48,iron)
  }
  const inCourt=(x,z)=>within(x,z,-44,36,-44,-14)
  const shell=(x,z)=>within(x,z,-66,66,-58,0)
  const hole=(x,z)=>stairs.some(u=>within(x,z,u-2.55,u-.15,-10,-2.5))
  function floor(n,l,r,a,b,color){
    rect((l+r)/2,(a+b)/2,r-l,b-a,n*H-.18,.18,color)
    hits.push({x:(l+r)/2,z:(a+b)/2,w:r-l,d:b-a,y:n*H-.18,h:.18,slab:true})
  }
  for(let n=0;n<=1;n++){
    const y=H*n,plan=plans[n]
    floor(n,-66,-44,-58,0,'#c39c74')
    floor(n,36,44,-58,0,'#d4c4ad')
    if(!n)floor(n,44,66,-58,0,'#bd8c59')
    floor(n,-44,36,-58,-44,'#cbb296')
    floor(n,-44,36,-14,-10,stone)
    let start=-44
    for(const u of stairs){
      if(n){
        floor(n,start,u-2.55,-10,0,'#cba989')
        floor(n,u-2.55,u-.15,-2.5,0,'#cba989')
        start=u-.15
      }
      room(n,'Stair hall',u-3,u+3,-10,0,'hall')
      plan.features.push({id:id+'-stairs-'+u,connectionId:id+'-stairs-'+u,kind:'stairs',
        name:u<0?'West stairs':'East stairs',x:u-1.35,z:-6.25,to:[plans[1-n].id]})
    }
    floor(n,start,36,-10,0,'#cba989')
    wall(n,false,0,-66,44,n?[]:[[0,3,'main','Main entrance']],true)
    wall(n,false,-58,-66,44,n?[]:[[0,2.6,'rear','North entrance']],true)
    wall(n,true,-66,-58,0,[],true)
    wall(n,false,-14,-44,36,n?[]:[[0,3,'south-court']],true)
    // Twin piers around deep, shaded brick galleries.
    for(let x=-42;x<=35;x+=6)for(const side of [-1,1]){
      const u=x+.42*side
      rect(u,-44,.33,.36,y,3.65,cream,true)
      rect(u,-44,.43,.45,y+3.65,.17,white)

    }
    if(n){rect(-4,-44,80,.12,y,.99,white,true);rect(-4,-44,80,.15,y+.99,.09,blue,true)}
    rect(-4,-44,80,.4,y+3.62,.2,white,true)
    if(!n)for(const [x,w] of [[-31,3],[-20,2.6],[12,3.2]]){
      rect(x,-47.837,w,.07,y+1.14,1.51,oak)
      rect(x,-47.79,w-.18,.03,y+1.23,1.33,brass)
      for(let j=-4;j<=4;j++)rect(x,-47.768,w-.42,.018,y+1.89+.115*j,.018,'#7b552f')
    }
    for(const u of [-44,36])wall(n,true,u,-44,-14,n?[]:[[-29,2.4,'court-'+u]],true)
    room(n,'South passage',-44,36,-14,-10,'hall')
    room(n,'North passage',-44,36,-48,-44,'hall')
    room(n,'West gallery',-49,-44,-58,0,'hall')
    room(n,'East gallery',36,44,-58,0,'hall')
    for(const z of [-12,-46])for(let x=-39;x<=33;x+=12)fixture(n,x,z)
    for(const x of [-46.5,40])for(let z=-54;z<0;z+=10)fixture(n,x,z)
    function row(edges,names,north){
      const a=north?-58:-10,b=a+10
      for(let k=0;k<names.length;k++){
        const l=edges[k],r=edges[k+1],w=r-l,x=(l+r)/2,z=a+5,label=names[k]
        if(!k)wall(n,true,l,a,b)
        wall(n,true,r,a,b)
        if(label==='Stairs')continue
        room(n,label,l,r,a,b)
        const hall=label==='Entrance hall'||label==='North lobby'
        if(!hall)wall(n,false,north?b:a,l,r,[[x,1.76,plan.id+'-'+(north?'N':'S')+k]])
        fixture(n,x,z)
        if(hall){
          seat(n,-3.12,z)
          table(n,3,z,2.32)
          rect(3,z,.85,.15,y+.795,.45,blue)
        }else if(label==='Library'){
          for(let j=-1;j<=1;j++){
            shelf(n,x+5*j,z-4.35,4.6)
            shelf(n,x+5*j,z-1.55,3.2)
            table(n,x+5*j,z+1.45,2.8,1.23)
            seat(n,x+5*j,z+2.69)
            seat(n,x+5*j,z+.24)
          }
        }else if(/Reception|Admissions|Deputy|Staff|Finance|Counselling|Headmaster/.test(label))
          office(n,x,z,w)
        else teach(n,x,z,w,label==='Computer centre',north)
      }
    }
    row([-44,-33,-23,-17,-5,5,17,23,36],n?
      ['History','Geography','Stairs','Afrikaans','Staff room','French','Stairs','Art']:
      ['Finance','Headmaster','Stairs','Admissions','Entrance hall','Reception','Stairs','Mathematics'],false)
    row([-44,-25,-15,-5,5,20,36],n?
      ['Computer centre','Robotics','English','Deputy head','Physics','Life sciences']:
      ['Library','English','Counselling','North lobby','Music','Marine science'],true)
    for(let i=0;i<5;i++){
      const a=[-58,-46,-34,-24,-12][i],b=[-46,-34,-24,-12,0][i],z=(a+b)/2
      const label=(n?['Chemistry','Preparation','Toilets','Design','Languages']:
        ['Textbooks','Staff room','Toilets','Maintenance','Sports shop'])[i]
      if(i)wall(n,false,a,-66,-49)
      wall(n,true,-49,a,b,[[z,1.7,'west-'+n+'-'+i]])
      if(i===2)wash(n,-58,z)
      room(n,label,-66,-49,a,b)
      fixture(n,-57,z)
      if(i===2)continue
      if(!n&&i!==1){
        for(const x of [-63,-59,-55])shelf(n,x,z-3.9,3.7)
        table(n,-58,z,6)
        seat(n,-58,z+1.2)
      }else{
        for(const x of [-62,-56])for(const dz of [-2,2]){
          table(n,x,z+dz,3.7,1.5)
          seat(n,x,z+dz-1.3)
        }
        rect(-65.83,z,.08,4,y+1,1.85,green)
      }
    }
    wall(n,true,44,-58,0,n?[]:[[-40,2.5,'hall-north'],[-9,2.5,'hall-south']],!!n)
  }
  for(const u of stairs){
    const x=u-1.35
    for(let i=0;i<24;i++){
      const d=7.5/24,z=-10+(i+.5)*d,h=(i+1)/6
      const tread=rect(x,z,2.4,d,0,h,i%2?'#b7ac98':'#c2b59e',true)
      tread.step=true
      rect(x,z-d/2+.022,2.4,.044,h,.008,brass)
      for(const k of [-1,1]){
        rect(x+k*1.16,z,.08,d,h+.92,.1,oak,true)
        if(i%2===0)rect(x+k*1.16,z,.06,.06,h,.92,iron,true)
      }
    }
    for(const k of [-1,1]){
      rect(x+k*1.21,-6.25,.085,7.5,4,1.05,blue,true)
      rect(x+k*1.21,-6.25,.12,7.5,5.05,.07,oak)
    }
    rect(x,-10,2.48,.1,4,1.05,blue,true)
  }
  room(0,'Memorial Quad',-44,36,-44,-14,'hall')
  room(0,'Hofmeyr Hall',44,66,-58,0)
  wall(0,false,0,44,66,[[55,3,'hall','Hall entrance']],true,7.82)
  wall(0,false,-58,44,66,[],true,7.82)
  wall(0,true,66,-58,0,[],true,7.82)
  for(const x of [49,55,61])for(let j=0;j<12;j++)seat(0,x,-9-2.65*j,4.32)
  for(let j=0;j<4;j++){
    const p=rect(55,-44.2-j*.34,7,.34,0,.15*(j+1),oak,true)
    p.step=true
  }
  rect(55,-51.525,19,12.27,0,.6,oak,true).step=true
  for(const k of [-1,1]){
    for(let j=0;j<12;j++)rect(55+k*(6+j*.27),-54,.28,.38+(j%2)*.13,.6,6.6,j%2?blue:'#192845',true)
    for(let j=0;j<6;j++)rect(55+10.68*k,-5-j*8,.14,3.5,4.25,2.1,oak)
  }
  rect(55,-56,10,.12,1.7,4.2,cream,true)
  rect(51,-47,1.13,.81,.6,1.15,blue,true)
  rect(51,-47,1.3,.93,1.75,.1,oak)
  for(let z=-6;z>-56;z-=7){
    rect(55,z,21.8,.21,7.22,.48,oak)
    for(const x of [49,55,61])rect(x,z,1.5,.32,7.11,.11,'#fff3cc')
  }
  // Continuous court and flanking paths. Keep the centre axis clear.
  floor(0,-44,36,-44,-14,'#c09b80')
  for(const [l,r] of [[-40,-2],[2,32]])for(const z of [-35.5,-22.5]){
    rect((l+r)/2,z,r-l,9,.001,.028,'#819a57')
    for(let j=0;j<7;j++)rect(l+(r-l)*(j+.5)/7,z,(r-l)/7,8.98,.029,.006,j%2?'#829554':'#859e5c')
  }
  // Raised basin just west of the through walk.
  fit(0,-5,-29,2.8,2.8,.52,stone)
  rect(-5,-29,2.48,2.48,.52,.025,'#608c8b')
  for(const k of [-1,1]){
    rect(-5+1.32*k,-29,.16,2.8,.52,.14,white)
    rect(-5,-29+1.32*k,2.48,.16,.52,.14,white)
  }
  rect(-5,-29,.46,.46,.545,.82,stone)
  rect(-5,-29,1.25,1.25,1.365,.12,white)
  rect(-5,-29,.28,.28,1.485,.34,stone)
  for(const x of [-31,-14,13,26]){
    seat(0,x,-41.8)
    seat(0,x,-16.2)
  }
  const trees=[[-35,-36,5],[-14,-37,4],[12,-36,4.6],[27,-37,4],[-31,-22,4],[20,-21,3.6],
    [-24,8,5.1],[19,8,4.2],[40,7.5,3.6]]
  for(const [x,z] of trees)hits.push({x,z,w:.61,d:.61,y:0,h:4})
  for(const x of [0,55]){
    const half=x?9:7
    for(const k of (x?[-8,-5,-2.5,2.5,5,8]:[-6,-2.45,2.45,6])){
      rect(x+k,3.28,1.08,1.08,0,.43,stone,true)
      rect(x+k,3.28,.82,.82,.43,.26,white,true)
      hits.push({x:x+k,z:3.28,w:.69,d:.69,y:.69,h:6.3})
      rect(x+k,3.28,.96,.96,6.99,.32,cream)
    }
    rect(x,2,2*half,4,7.31,.76,white)
    rect(x,2.08,2*half+.5,4.16,8.07,.2,cream)
    for(let k=0;k<26;k++){
      const w=2*half*(1-k/26)
      rect(x,2,w,4,8.27+.088*k,.088,white)
    }
    rect(x,4.03,half*1.74,.13,7.44,.078,stone)
  }
  for(const z of [0,-58])for(const y of [3.82,7.82]){
    rect(0,z,132,.4,y,.18,white)
    rect(0,z,132,.45,y+.18,.045,stone)
  }
  const roofs=[]
  for(const [x,z,w,d] of [[-55,-29,22,57.76],[55,-29,22,57.76],[-4,-51,80,13.76],[-4,-7,80,13.76],[40,-29,8,57.76]]){
    rect(x,z,w,d,7.82,.18,white)
    roofs.push({x,z,w,d})
  }
  for(const e of entries){
    const d=openings.find(v=>v.id===e.id)
    plans[0].features.push({id:e.id,kind:'exit',x:d.x,z:d.z,name:e.name,to:[],publicEntry:true,outdoors:true})
  }
  const door=entries[0],apron=(x,z)=>within(x,z,-30,65,0,11)||within(x,z,-3,3,11,14)||within(x,z,-6,6,-62,-58)
  const paved=(x,z)=>shell(x,z)||apron(x,z)
  for(const p of hits){
    if(p.step||p.slab||p.y>=7.7||p.h<1.1||p.color===null)continue
    const a=p.x-p.w/2,b=p.x+p.w/2,u=p.z-p.d/2,v=p.z+p.d/2
    if(!shell(p.x,p.z))continue
    for(const plan of plans)if(p.y<plan.y+1.9&&p.y+p.h>plan.y+.3)
      plan.footprints.push({kind:'partition',points:[[a,u],[b,u],[b,v],[a,v]]})
  }
  const fixed=hits.filter(p=>!p.slab&&!p.step).map(p=>[p.x,p.y,p.z,p.w,p.h,p.d])
  const collide=(p,x,z,h)=>h+.27<p.y+p.h&&h+1.73>p.y&&Math.abs(x-p.x)<=p.w/2+.0001&&Math.abs(z-p.z)<=p.d/2+.0001
  const mounts=new WeakMap()
  let live
  function person(m){
    const p=G.player?.pos
    if(!p||!m?.offset)return
    const [x,z]=here(p.x-m.offset.x,p.z-m.offset.z)
    return {x,z,h:p.y-m.offset.y-m.base}
  }
  function tick(m=live){
    if(!m)return
    const player=person(m),now=performance.now()
    if(m===live&&player&&shell(player.x,player.z)&&!inCourt(player.x,player.z)&&player.h>=-.25&&player.h<7.82&&G.env)G.env.indoors=true
    const {x,z,h}=player||{x:Infinity,z:Infinity,h:Infinity}
    const dt=Math.min(.12,(now-m.last)/1000)
    m.last=now
    for(const d of m.panels){
      const a=d.side?z-d.z:x-d.x,b=d.side?x-d.x:z-d.z,L=d.w/2
      const nearby=h>d.y-1.79&&h<d.y+2.65
      const target=nearby&&Math.abs(a)<L+1.6&&Math.abs(b)<3?1:0
      if(d.t===target)continue
      const next=d.t==null?target:d.t+Math.sign(target-d.t)*Math.min(dt*3.9,Math.abs(target-d.t))
      const safe=(u,v)=>!nearby||Math.abs(b)>(G.player.shape?.r??.4)+.06||
        Math.abs(a)+(G.player.shape?.r??.4)+.06<L*Math.min(u,v)||Math.abs(a)-(G.player.shape?.r??.4)-.06>L*(1+Math.max(u,v))
      if(d.t==null){
        if(!safe(next,next)){if(!safe(0,0))continue;d.t=0}
        d.attach()
      }else if(!safe(d.t,target))continue
      d.t=safe(next,next)?next:0
      for(const p of d.pair){
        const u=p.k*L*(.5+d.t)
        p.x=d.x+(d.side?0:u)
        p.z=d.z+(d.side?u:0)
        p.mesh?.position.set(p.x,p.y,p.z)
        if(p.body){
          const [X,Z]=at(p.x,p.z)
          p.body.x=X+m.offset.x
          p.body.z=Z+m.offset.z
        }
      }
    }
  }
  function rise(x,z,h){
    if(hole(x,z))return Math.min(4,(1+Math.floor((z+10)*24/7.5))/6)
    if(x>=44&&z<=-45.39&&z>=-57.66&&Math.abs(x-55)<=9.5)return .6
    if(Math.abs(x-55)<=3.5&&z<=-44.03&&z>=-45.39)return Math.min(.6,.15*(1+Math.floor((-44.03-z)/.34)))
    return h>2&&!inCourt(x,z)&&x<44&&shell(x,z)?4:0
  }
  const art={id,door,entryId:door.id,plans,approach:10.4,pitch:.11,wall(){},splitContact:()=>true,
    streetEdges:new Set([0,1,2,3]),paved:(X,Z)=>paved(...here(X,Z)),tickEntry(){tick()},
    components:[{id:id+'-windows',glass:true,lightSource:false},...lights.map((position,i)=>({
      id:id+'-lamp-'+i,glass:false,lightSource:true,light:{kind:'lamp',position,
        floorId:position[1]>4?'1':'G',color:'#ffedce',control:'always',groupId:id}}))],
    roof(host,cap){
      if(host.faces)host.faces.length=0
      return {clipped:true,height:(a,b)=>{
        const [x,z]=here(a,b)
        const roof=roofs.find(r=>within(x,z,r.x-r.w/2,r.x+r.w/2,r.z-r.d/2-.13,r.z+r.d/2+.13))
        if(!roof)return cap-10.9
        const {w,d}=roof
        return cap-.1-2.73*Math.abs(d>w?x-roof.x:z-roof.z)/(Math.min(w,d)/2+.31)
      },contactBounds:{underside:cap-3.08,top:cap}}
    },
    blockedAt(X,Z){
      const [x,z]=here(X,Z)
      if(!live||!within(x,z,-67,67,-63,12))return false
      tick()
      const h=person(live)?.h??0
      return hits.some(p=>!p.step&&!p.slab&&collide(p,x,z,h))||
        live.panels.some(d=>d.pair.some(p=>collide(p,x,z,h)))
    },
    walkAt(X,Z){
      if(!live)return
      const [x,z]=here(X,Z)
      if(!paved(x,z))return
      tick()
      return apron(x,z)?live.grade(x,z):live.base+rise(x,z,person(live)?.h??0)
    },
    mapAt(X,Z,y){
      if(!live)return
      const [x,z]=here(X,Z),h=y+live.ref-live.base
      if(!shell(x,z)||h<-.5||h>7.7)return
      const plan=plans[+(h>2&&!inCourt(x,z)&&x<44)]
      const r=plan.rooms.find(v=>within(x,z,v.x,v.x+v.w,v.z,v.z+v.d))
      const reviewObstacles=()=>fixed.concat(live?.panels.flatMap(d=>d.pair.map(p=>[p.x,p.y,p.z,p.w,p.h,p.d]))||[])
      return {name,building:id,plans,id:plan.id,room:r?.name||name,planAngle:-angle,x,z,outline:true,
        obstacles:reviewObstacles(),reviewObstacles}
    },
    interior(b,{parent,ground,offset,solid,store}){
      const [ox,oz]=at(0,0)
      // Leave the open Memorial Quad out of the building terrain mask.
      const pairs=[
        [[-66,-44,-58,0],[36,44,-58,0]],
        [[-44,36,-58,-44],[-44,36,-14,0]],
        [[44,66,-58,0],[-30,65,0,11]],
        [[-3,3,11,14],[-6,6,-62,-58]]
      ]
      const releases=pairs.map(pair=>bindVisitSlab(ground,parent,[ox,oz,C,S],
        pair.map(([l,r,a,b])=>[l,r,-b,-a])))
      function retire(){
        parent.removeEventListener('removed',retire)
        parent.removeEventListener('added',accept)
        for(const release of releases)release?.()
        if(live===m)live=null
        if(mounts.get(parent)===m)mounts.delete(parent)
      }
      function accept(){
        if(mounts.get(parent)!==m||!parent.parent)return
        parent.removeEventListener('added',accept)
        live=m
        tick(m)
      }
      let base=ground(door.x,door.z)+.08
      for(let x=-66;x<=66;x+=6)for(let z=-58;z<=0;z+=2)base=Math.max(base,ground(...at(x,z))+.055)
      const grade=(x,z)=>{
        if(z>11)return ground(...at(x,z))+.02
        const edge=z>0?11:-62,t=Math.max(0,Math.min(1,z>0?(z-4)/7:(-58-z)/4))
        return Math.max(ground(...at(x,z))+.02,base+(ground(...at(x,edge))+.02-base)*t)
      }
      const m={base,offset,grade,ground,panels:[],last:performance.now(),ref:ground(door.x,door.z)}
      mounts.set(parent,m)
      parent.addEventListener('removed',retire)
      if(!store)return
      const add=(p,moving=false)=>{
        const [X,Z]=at(p.x,p.z),y=offset.y+base+p.y
        const q=solid(X+offset.x,Z+offset.z,p.w/2,p.d/2,angle,y,y+p.h,
          p.slab?'roof':moving||p.step?'smooth':'wall',{noGrip:true,stair:!!p.step,...(moving?{sweepRadius:2.5}:{})})
        const v=store.add(q)
        return Number.isFinite(v?.x)?v:q
      }
      for(const p of hits)add(p)
      for(const [x,z,w,d] of [[-4,-51,80,14],[-4,-7,80,14],[-55,-29,22,58],[51,-29,30,58]])
        add({x,z,w,d,y:7.82,h:.18,slab:true})
      for(const d of openings){
        const panel={...d,pair:[],attach(){
          for(const k of [-1,1]){
            const p={x:d.x,z:d.z,w:d.side?.08:d.w/2,d:d.side?d.w/2:.08,y:d.y,h:2.65,k}
            p.body=add(p,true)
            this.pair.push(p)
            this.paint?.(p)
          }
        }}
        m.panels.push(panel)
      }
      tick(m)
      parent.addEventListener('added',accept)
      if(parent.parent)accept()
    },
    drawElevation(b,{i,base:datum,box,quad,T,parent}){
      if(i)return true
      const m=mounts.get(parent),base=m?.base??datum
      for(const e of entries)b.doors.push({...e,y:base,thresholdDepth:e.primary?4:.25})
      const root=new T.Group(),[X,Z]=at(0,0)
      root.position.set(X,base,Z)
      root.rotation.y=angle
      parent.add(root)
      for(const p of parts)if(p.color){
        const [x,z]=at(p.x,p.z)
        box(x,base+p.y+p.h/2,z,p.w,p.h,p.d,angle,p.color)
      }
      const unit=new T.BoxGeometry(),materials=new Map()
      function mat(color){
        if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color}))
        return materials.get(color)
      }
      const pane=new T.MeshStandardMaterial({color:'#93b4ba',transparent:true,opacity:.26,depthWrite:false})
      const panes=new T.InstancedMesh(unit,pane,glass.length)
      const matrix=new T.Matrix4()
      glass.forEach((p,k)=>panes.setMatrixAt(k,matrix.makeScale(p.w,p.h,p.d).setPosition(p.x,p.y+p.h/2,p.z)))
      panes.userData.glass=true
      panes.userData.lightSource=false
      root.add(panes)
      for(const {x,z,w,d} of roofs){
        const side=d>w,half=(side?w:d)/2+.31,len=side?d:w
        for(const k of [-1,1]){
          const deck=new T.Mesh(unit,mat(slate))
          const span=Math.hypot(half,2.73)
          deck.position.set(x+(side?k*half/2:0),9.365,z+(side?0:k*half/2))
          deck.scale.set(side?span:len,.14,side?len:span)
          if(side)deck.rotation.z=-k*Math.atan2(2.73,half)
          else deck.rotation.x=k*Math.atan2(2.73,half)
          root.add(deck)
          for(let j=0;j<26;j++){
            const extent=(1-j/26)*2*half
            const fill=new T.Mesh(unit,mat(white))
            fill.position.set(x+(side?0:k*(len/2-.07)),8+(j+.5)*.105,z+(side?k*(len/2-.07):0))
            fill.scale.set(side?extent:.14,.105,side?.14:extent)
            root.add(fill)
          }
        }
      }
      const post=new T.CylinderGeometry(.31,.37,6.3,16)
      for(const x of [-6,-2.45,2.45,6,47,50,52.5,57.5,60,63]){
        const column=new T.Mesh(post,mat(white))
        column.position.set(x,3.84,3.28)
        root.add(column)
      }
      const trunk=new T.CylinderGeometry(.19,.34,1,9),crown=new T.IcosahedronGeometry(1,1)
      for(const [x,z,r] of trees){
        const y=m&&z>0?m.grade(x,z)-base:.035
        const stem=new T.Mesh(trunk,mat('#675345'))
        stem.position.set(x,y+2.25,z)
        stem.scale.y=4.5
        root.add(stem)
        for(let k=0;k<9;k++){
          const leaf=new T.Mesh(crown,mat(['#45633e','#557342','#667c42'][k%3]))
          const a=k*2.4
          leaf.position.set(x+r*.49*Math.sin(a),y+4.8+k*.32,z+r*.49*Math.cos(a))
          leaf.scale.set(.55*r,.48*r,.54*r)
          leaf.rotation.y=a
          root.add(leaf)
        }
      }
      for(const x of [0,55]){
        const half=x?9:7
        for(const k of [-1,1]){
          const trim=new T.Mesh(unit,mat(cream))
          trim.scale.set(Math.hypot(half,2.28)+.35,.27,4.45)
          trim.rotation.z=-k*Math.atan2(2.28,half)
          trim.position.set(x+k*half/2,9.55,2.05)
          root.add(trim)
        }
      }
      if(!m)return true
      for(const [l,r,a,bz] of [[-30,65,0,11],[-3,3,11,14],[-6,6,-62,-58]]){
        const pt=(x,z)=>{const [u,v]=at(x,z);return [u,m.grade(x,z),v]}
        for(let x=l;x<r;x++)for(let z=a;z<bz;z++){
          const color=Math.abs(x+.5)<2.1||Math.abs(x-54.5)<2.1?
            ((x+z)%2?'#b6755b':'#bd8067'):(z<5?'#c2b397':'#858587')
          quad(pt(x,z),pt(x,z+1),pt(x+1,z+1),pt(x+1,z),color)
        }
      }
      // Foundation courses extend down to the sampled perimeter.
      for(const side of [false,true])for(const edge of (side?[-66,66]:[-58,0])){
        const l=side?-58:-66,r=side?0:66
        for(let a=l;a<r;a+=2){
          const [x,z]=side?[edge,a+1]:[a+1,edge]
          const [u,v]=at(x,z),depth=base-m.ground(u,v)+.2
          if(depth>.18)box(u,base-(depth+.18)/2,v,side?.22:2,depth-.18,side?2:.22,angle,stone)
        }
      }
      for(const d of m.panels){
        d.paint=p=>{
          const group=p.mesh=new T.Group()
          group.position.set(p.x,p.y,p.z)
          if(d.side)group.rotation.y=-Math.PI/2
          root.add(group)
          const w=d.w/2
          function panel(x,y,z,a,h,b,color){
            const part=new T.Mesh(unit,mat(color))
            part.position.set(x,y,z)
            part.scale.set(a,h,b)
            group.add(part)
          }
          panel(0,1.325,0,w,2.65,.063,oak)
          for(const k of [-1,1]){
            for(const y of [.6,1.89])panel(0,y,k*.034,w-.16,1.02,.005,blue)
            panel(-p.k*(w/2-.106),1.13,k*.044,.034,.42,.013,brass)
          }
        }
        for(const p of d.pair)d.paint(p)
      }
      if(m.offset)for(const p of seats)for(const k of [-1,1]){
        const [x,z]=at(p.x,p.z)
        const transform=new T.Matrix4().makeRotationY(angle+(k<0?Math.PI:0))
          .scale(new T.Vector3(p.w/2.78,.46/.52,1)).setPosition(x,base+p.y-.34,z)
        addBench(parent,transform,m.offset,{get inside(){
          const q=person(m)
          if(!q||Math.abs(q.h-p.y+.34)>.2||Math.abs(q.x-p.x)>p.w/2-.27)return false
          const v=(q.z-p.z)*k
          if(G.player.seat?.bench&&Math.abs(v)<.25)return Math.cos(G.player.seat.yaw-angle)*k>0
          return v>=.56&&v<=1.28
        }})
      }
      for(const [x,y,z] of [[0,3.48,-5],[-35,3.48,-53],[55,6,-46],[29,3.48,-5],[-35,7.48,-53]]){
        const lamp=new T.PointLight(0xffe8c2,42,11,2)
        lamp.position.set(x,y,z)
        root.add(lamp)
      }
      if(m.offset){
        const covers=G.sys.rainCovers??=new Map()
        covers.set(root,plans[0].rooms.filter(r=>r.name!=='Memorial Quad').map(r=>({
          x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,t:r.d,bottom:-.18,top:8})))
        parent.addEventListener('removed',()=>covers.delete(root))
        panes.onBeforeRender=()=>{if(live===m)tick(m)}
      }
      return true
    }
  }
  return art
}
