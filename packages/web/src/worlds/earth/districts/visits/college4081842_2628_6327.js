// 2415 College. OSM via OpenFreeMap 14/2628/6327, Google Street View
// March 2025 (camera label 2421, lettering 2415), Esri World Imagery
// 19/84098–84099/202478. Interior circulation and heights are estimates.
import {handmade,preserved} from '../handmade.js'
import {NPCS,DIALOGUES} from '../../../dwamptopia/content/data.js'
import {retireVisitor} from '../residents.js'
import {G} from '../../../../core.js'
import {bindVisitSlab} from '../terrain.js'

const id='college2415', name='2415 College', pitch=3.1
const pins=[[408,1842],[416,1889],[382,1895],[381,1890],[376,1891],[376,1893],[363,1900],[361,1896],[348,1901],[340,1853],[355,1853],[355,1849],[368,1850],[370,1847],[383,1848],[383,1844],[388,1845]]
export function apply(data,f,key,tx,ty){
  if(tx!==2628||ty!==6327)return
  for(const cell of data.cells.values())for(const h of cell.houses){
    const ring=h.rim?.[0]
    if(ring?.length!==17||h.rim.length!==1||preserved(h)||h.edited||h.draw||h.model||h.campusArt||h.authored||h.entryId||h.outlets?.length)continue
    const xy=ring.map(([x,z])=>[Math.round((f.ox+x/f.span-tx)*4096),Math.round((f.oz+z/f.span-ty)*4096)])
    const match=pins.map(([a,b])=>xy.findIndex(([u,v])=>a===u&&b===v))
    if(match.includes(-1))continue
    const edge=(match[8]+1)%17===match[9]?match[8]:match[9]
    const art=building(ring[match[9]],ring[match[8]],edge)
    Object.assign(h,handmade,{name,anchor:art.door,entryEdge:edge,levels:4,height:12.4,
      unknown:false,shape:'flat',pitched:false,colour:'#c9c1a8',tile:'#cbc9bb',campusArt:art})
    return
  }
}

function building([a,b],[u,v],edge){
  // x is south along College, z is positive out toward the sidewalk.
  const X=(a+u)/2,Z=(b+v)/2,yaw=Math.atan2(b-v,u-a),c=Math.cos(yaw),s=Math.sin(yaw)
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[c*(x-X)-s*(z-Z),s*(x-X)+c*(z-Z)]
  const door={id:id+'-gate',x:X,z:Z,length:1.9,primary:true,normal:yaw,thresholdDepth:0}
  const cream='#e5dbbc',white='#f6f2e4',block='#948778',green='#365f50',red='#b55943',oak='#a2704c'
  const parts=[],glass=[],plans=[],stone='#c3b9a3'
  const add=(x,y,z,w,h,d,color,hit=false)=>parts.push({x,y,z,w,h,d,color,hit})
  const wall=(x,y,z,w,h,d,color)=>add(x,y,z,w,h,d,color,true)
  const trim=(x,y,z,w,h,d)=>add(x,y,z,w,h,d,white)
  const half=Math.hypot(u-a,v-b)/2
  // Split-face block, inset garage grille and open pedestrian gate.
  for(const [l,r] of [[-half,-6.8],[-1.75,-.95],[.95,half]]){
    wall((l+r)/2,.95,0,r-l,3.9,.24,block)
    for(let x=l+.57;x<r;x+=.57)add(x,1.44,.125,.016,2.9,.013,'#786c5e')
    for(let y=.32;y<2.9;y+=.32)add((l+r)/2,y,.13,r-l,.012,.012,'#786c5e')
    for(let x=l+.45;x<r-.1;x+=.72)for(const j of [-1,1])
      add(x+j*.074,2.32,.185,.075,.53,.16,'#504d42')
  }
  wall(-4.275,1.23,-.24,5.05,2.6,.08,'#494438')
  for(let i=0;i<32;i++)add(-6.74+i*.158,1.31,-.12,.042,2.62,.052,green)
  for(const x of [-6.8,-1.75,-.99,.99])wall(x,1.42,.14,.18,2.9,.45,cream)
  add(0,2.7,.14,2,.34,.15,green)
  for(let i=0;i<10;i++)add(.99,1.65,.1+i*.093,.05,1.9,.035,green)
  for(let j=0;j<5;j++)wall(0,.075*(5-j)-.04,.22+j*.38,1.86,.15*(5-j)+.08,.39,stone)
  for(const side of [-1,1]){
    wall(side*1.03,.49,1.01,.16,1.06,2.1,stone)
    add(side*1.03,1.08,1,.075,.08,2.12,green)
    const x=side===1?3.3:-8.9
    wall(x,.26,1.08,3.15,.55,1.2,block)
    add(x,.56,1.08,3,.06,.98,'#594538')
    for(let i=0;i<3;i++)for(let j=-3;j<=3;j++)
      add(x+i-1+j*.082,.7+.08*Math.cos(j),1+.14*Math.sin(j),.092,.48-.09*Math.abs(j),.14,j%2?'#70804d':'#82946b')
  }
  for(let level=0;level<4;level++){
    const y=level*pitch+.75
    const rooms=[],doors=[],windows=[],features=[],furniture=[]
    const room=(id,name,x,z,w,d,kind='room')=>rooms.push({id,name,x,z,w,d,kind})
    room('hall',level?'Landing':'Entry hall',-3,-19,6,19,'hall')
    if(!level){
      features.push({id:door.id,x:0,z:0,name:'College Avenue',kind:'exit',publicEntry:true,outdoors:true,to:[]})
      doors.push([0,0,1.9,0])
    }
    room('stairs','Stairs',-2.8,-11.4,2,5.4,'stairs')
    const to=[level-1,level+1].filter(n=>n>=0&&n<4).map(String)
    features.push({id:id+'-steps-'+level,connectionId:id+'-steps',kind:'stairs',x:-1.8,z:-8.7,name:'Stairs',to})
    // A continuous flight in the same well on each floor. Keep both landings clear.
    for(const [l,r,t,e] of [[-10.6,10.6,-19,-11.4],[-10.6,10.6,-6,0],[-10.6,-2.8,-11.4,-6],[-.8,10.6,-11.4,-6]])
      wall((l+r)/2,y-.095,(t+e)/2,r-l,.19,e-t,level?'#c8ab84':stone)
    if(level<3)for(let i=0;i<18;i++)
      wall(-1.8,y+(i+1)*pitch/18-.09,-6.15-i*.3,2,.18,.302,stone)
    // The top landing also needs an open well for the final flight.
    wall(-.8,y+.49,-8.7,.1,.98,5.4,green)
    add(-.8,y+1.02,-8.7,.15,.08,5.44,oak)
    for(const side of [-1,1]){
      for(const [t,e] of [[-19,-14],[-12.45,-4.6],[-3,0]]){
        add(2.91*side,y+.1,(t+e)/2,.07,.2,e-t,oak)
        add(2.91*side,y+.97,(t+e)/2,.07,.08,e-t,green)
      }
      for(const z of [-13.225,-3.8]){
        for(const j of [-1,1])add(3*side,y+1.11,z+j*.79,.23,2.22,.095,oak)
        add(3*side,y+2.23,z,.23,.13,1.68,oak)
      }
    }
    for(const z of [-2,-8.5,-15]){
      add(.6,y+2.24,z,.86,.09,.48,green)
      add(.6,y+2.18,z,.78,.04,.4,'#ffe3a4')
    }
    wall(0,y+1.43,-19,21.3,2.86,.15,cream)
    for(const side of [-1,1]){
      const left=side<0?-10.6:3
      room('front'+side,level?'Living room':side<0?'Garage':'Common room',left,-9.6,7.6,9.6)
      room('back'+side,level?'Bedroom':'Laundry',left,-19,7.6,9.4)
      room('bath'+side,'Bathroom',side<0?-10.6:7.6,-19,3,3,'bathroom')
      for(const [t,e] of [[-19,-14],[-12.45,-4.6],[-3,0]])wall(3*side,y+1.42,(t+e)/2,.13,2.84,e-t,cream)
      for(const z of [-13.225,-3.8])doors.push([3*side,z,0,1.55])
      wall(6.8*side,y+1.42,-9.6,7.6,2.84,.12,cream)
      wall(7.6*side,y+1.42,-17.5,.1,2.84,3,white)
      wall(9.75*side,y+1.42,-16,1.7,2.84,.12,white)
      doors.push([8.25*side,-16,1.3,0])
      for(const [x,z,w,d,h,color,label] of [[9.7,-18,.67,.85,.47,white,'WC'],[8.22,-18.6,.9,.6,.82,white,'Sink'],
        [5,-16.5,1.6,2.2,.53,level?'#708990':white,level?'Bed':'Washer'],[8.8,-5.4,1,2.8,.7,'#637971','Bench'],[6,-6,1.55,.9,.74,oak,'Table']]){
        wall(x*side,y+h/2,z,w,h,d,color)
        furniture.push([x*side,z,w,d])
      }
      wall(10.6*side,y+1.43,-9.5,.12,2.86,19,cream)
    }
    plans.push({building:id,id:String(level),floorLabel:level?String(level):'G',revision:1,estimated:true,partial:true,trainingEligible:false,
      source:'Street View 2025-03 / inferred rooms',y:level*pitch,rooms,doors,features,glazingLines:windows,windows:[],furniture,footprints:[]})
    if(level)wall(0,y+2.19,-.08,half*2,.31,.16,cream)
    add(0,3.01+level*pitch,.09,half*2+.25,.3,.58,cream)
    if(!level)continue
    const bottom=level*pitch
    // Five lights on each side of the core, with transoms and a low kick panel.
    for(const [l,r,n] of [[-half,-9.6,2],[-7,-2.45,5],[1.4,6.1,5],[8.7,half,3]]){
      const w=(r-l)/n
      for(let j=0;j<n;j++){
        const x=l+w*(j+.5)
        glass.push([x,bottom+.29,w,2.5])
        windows.push([x-w/2,0,x+w/2,0])
        trim(x-w/2,bottom+1.54,.07,.095,2.84,.17)
        for(const h of [.3,.74,1.83,2.78])trim(x,bottom+h,.08,w,.08,.15)
        if((j+level)%3)for(let k=-2;k<=2;k++)add(x+k*w/5,bottom+1.65,-.17,w*.16,1.77,.026,'#acc1b2')
      }
      wall((l+r)/2,bottom+.47,0,r-l,.94,.13,white)
    }
    for(const x of [-8.3,7.4]){
      wall(x,bottom+1.55,-.68,2.6,3.1,.14,'#704e42')
      wall(x,bottom+.21,.04,2.66,.18,1.67,cream)
      add(x,bottom+.94,.85,2.55,1.15,.11,'#685850')
      for(let j=-7;j<=7;j++)add(x+j*.163,bottom+.91,.93,.15,1.04,.04,'#907b69')
      for(const side of [-1,1])wall(x+side*1.27,bottom+1.55,0,.13,3.1,1.52,cream)
    }
    wall(-1.53,bottom+1.5,-.74,1.84,3,.1,'#485553')
    for(let j=0;j<12;j++)trim(-2.4+j*.15,bottom+.62,.12,.045,1.1,.08)
  }
  wall(.4,8.3,.02,2,10.4,.28,red)
  for(let i=0;i<14;i++)add(-.56+i*.145,8.3,.17,.012,10.4,.02,'#d88769')
  for(let i=0;i<39;i++)add(.4,3.18+i*.27,.17,2,.015,.02,'#db9978')
  for(const x of [-.63,1.43])add(x,8.82,.2,.15,11.55,.4,cream)
  add(.4,14.58,.2,2.2,.16,.4,cream)
  for(const x of [-8.25,7.38])add(x,12.56,-4.1,6,.32,3.14,'#b77a65')
  add(.42,12.98,-2.45,2.12,1.22,4.9,'#b97358')
  add(4.35,12.46,-22.3,9.6,.12,15.4,'#e6decd')
  for(const [x,z,w,d] of [[-1,-25,2.5,3],[-.8,-15,1.9,1.7],[8,-20,1,1.2],[8,-21.45,1,1.2]]){
    add(x,12.86,z,w,.68,d,'#928c7c')
    add(x,13.24,z,w+.1,.1,d+.1,'#e0ddcd')
  }
  let base,ground
  function residents(parent,offset){
    for(const [key,label,x,z,line] of [
      ['mei','Mei',1.8,-2,'I take College up to Bancroft and cut through campus. If the Campanile starts the noon concert, I’m already late for lab.'],
      ['ari','Ari',-1.7,-4.9,'The Bears used to play at Harmon Gym before Haas Pavilion. My granddad still calls it Harmon. We walk over together on game nights.']]){
      const uid=id+'-'+key
      if(NPCS[uid]?.floorBuilding===id)retireVisitor(uid,NPCS[uid])
      if(NPCS[uid])continue
      const [px,pz]=world(x,z),y=base+.75+offset.y
      const actor={id:uid,name:label,title:'Resident',x:px+offset.x,z:pz+offset.z,yaw,
        model:{height:1.71,hair:{style:key==='mei'?'bun':'short',color:'#39291e'},extras:['backpack'],
          outfit:{style:'jacket',top:key==='mei'?'#29585a':'#253b6a',trim:'#e7b451',bottom:'#414452',boots:'#412c27'}},
        floorBuilding:id,floorId:'0',floorY:base+.75,services:[],line:[line],talk:[{when:null,dialogue:uid}],
        guideVisible:()=>Math.abs(G.player.pos.y-y)<1.35,
        routine:{pedestrian:true,ownDialogue:true,move(n){if(!n.down){n.y=n._it.y=y;if(n.humanoid)n.humanoid.root.position.y=y}},
          animate(h,dt){const pose=G.dialogue.active&&G.dialogue.npcId===uid?'talk':'idle';if(h.anim!==pose)h.setAnim(pose);h.update(dt,0)}}}
      NPCS[uid]=actor
      DIALOGUES[uid]={lines:[[uid,line]]}
      parent.addEventListener('removed',function dispose(){
        parent.removeEventListener('removed',dispose)
        if(NPCS[uid]===actor)retireVisitor(uid,actor)
      })
    }
  }
  return {id,door,entryId:door.id,approach:4,pitch:-.1,edgeHall:true,streetEdges:new Set([edge]),
    splitContact:i=>i===edge,wall(){},roof(){return false},
    drawElevation(h,k){
      if(k.i!==edge)return false
      const point=(x,y,z)=>{const [p,q]=world(x,z);return [p,k.base+y,q]}
      for(const p of parts)k.box(...point(p.x,p.y,p.z),p.w,p.h,p.d,yaw,p.color)
      for(const [x,y,w,h] of glass)k.glassSheet(point(x-w/2,y,0),point(x+w/2,y,0),h)
      const [p,q]=world(3.52,.17)
      k.signs.push({name:'2415 COLLEGE',engraved:true,theme:{tint:block},front:{a:p,c:q,nx:s,nz:c,l:3.6},plaque:k.base+1.84,letterHeight:.22,projection:.05})
      h.doors.push({...door,y:k.base+.75})
      return true
    },
    interior(h,k){
      base=h.base
      ground=k.ground
      const o=k.offset
      if(!o||!k.store)return
      for(const p of parts)if(p.hit){
        const [x,z]=world(p.x,p.z)
        k.store.add(k.solid(x+o.x,z+o.z,p.w/2,p.d/2,yaw,base+o.y+p.y-p.h/2,base+o.y+p.y+p.h/2,'smooth'))
      }
      for(const side of [-1,1]){
        const [x,z]=world(side*(half+.95)/2,0)
        k.store.add(k.solid(x+o.x,z+o.z,(half-.95)/2,.09,yaw,base+o.y,base+o.y+12.4,'smooth'))
      }
      bindVisitSlab(k.ground,k.parent,[X,Z,c,s],[[-10.6,10.6,0,19]])
      const cover=new k.T.Group()
      cover.position.set(X,base,Z)
      cover.rotation.y=yaw
      k.parent.add(cover)
      const covers=G.sys.rainCovers??=new Map()
      covers.set(cover,[{x:0,z:-9.5,w:21.2,t:19,bottom:0,top:12.4}])
      k.parent.addEventListener('removed',function clear(){
        covers.delete(cover)
        k.parent.removeEventListener('removed',clear)
      })
      residents(k.parent,o)
    },
    walkAt(px,pz){
      const [x,z]=local(px,pz)
      if(base==null)return
      if(Math.abs(x)<.93&&z>=0&&z<1.93)return base+.15*(5-Math.max(0,Math.floor((z-.03)/.38)))
      if(Math.abs(x)<10.6&&z<0&&z>=-19)return base+.75
    },
    mapAt(px,pz,height){
      const [x,z]=local(px,pz)
      if(!ground||Math.abs(x)>10.6||z>0||z< -19)return
      const level=Math.round((height+ground(X,Z)-base-.75)/pitch),plan=plans[level]
      if(!plan)return
      const room=plan.rooms.findLast(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      return {name,building:id,partial:true,trainingEligible:false,id:plan.id,x,z,plans,
        room:room?.name||'Stairs',planAngle:-yaw,outline:true,obstacles:parts.filter(p=>p.hit&&p.y+p.h/2>level*pitch+.8&&p.y-p.h/2<level*pitch+2.6).map(p=>[p.x,p.y-p.h/2-level*pitch-.75,p.z,p.w,p.h,p.d])}
    }}
}
