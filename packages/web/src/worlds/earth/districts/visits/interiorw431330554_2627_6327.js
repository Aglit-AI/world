// OSM contributors (ODbL), durantBuildings. Match the two parent porch recesses.
// Room uses, partitions, stair runs and finishes are inferred. No surveyed plan.
import {box as solid,createStore} from '../../../../mechanics/climb/solids.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const cells=[...data.cells.values()]
  for(const [way,a,b,c,d] of [[431330554,8370,-11302,8528,-10169],[431330560,8014,-12542,8168,-11465]]){
    const id='durant/north/'+way
    const matches=new Set(cells.flatMap(t=>t.houses).filter(h=>h.campusArt?.id===id))
    if(matches.size!==1)continue
    const [host]=matches,art={...host.campusArt}
    if(host.detailTier!==1||!host.authored||!host.reconstruction||host.plan||host.doors?.length||
       art.mapAt||art.interior||art.walkAt||art.tickEntry||art.door)continue
    const pos=(a,b)=>frame.position(37.867+a/1e7,-122.259+b/1e7)
    const [X,Z]=pos(a,b),[U,V]=pos(c,d),W=Math.hypot(U-X,V-Z)
    if(W<9||W>11)continue
    const C=(U-X)/W,S=(V-Z)/W,yaw=-Math.atan2(S,C)
    const world=(x,z)=>[X+C*x-S*z,Z+S*x+C*z]
    const local=(u,v)=>[(u-X)*C+(v-Z)*S,(v-Z)*C-(u-X)*S]
    const east=way===431330554,door=east?W-1.23:1.68,porch=east?.76:1.08
    const ring=host.rim[0].map(p=>local(...p))
    const span=z=>{
      const cuts=[]
      ring.forEach(([x,y],k)=>{
        const [u,v]=ring[(k+1)%ring.length]
        if((y>z)!==(v>z))cuts.push(x+(u-x)*(z-y)/(v-y))
      })
      return [Math.min(...cuts),Math.max(...cuts)]
    }
    const inside=(x,z)=>{const [l,r]=span(z);return x>=l&&x<=r}
    const h={...host,campusArt:art},parts=[],plans=[]
    const timber=east?'#905b42':'#755140',oak=east?'#ca9867':'#ba885e',paint='#ede3ce'
    const add=(x,z,w,d,y,t,color)=>parts.push([x,z,w,d,y,t,color])
    const sx=W/2,start=-3,end=-8.6,rise=3.14
    const [dx,dz]=world(door,-1.44)
    art.door={x:dx,z:dz,length:1.46,normal:yaw+Math.PI,thresholdDepth:.74,primary:true,id:id+'/entry'}
    art.entryId=art.door.id
    const back=east?-19.24:-18.08
    for(let n=0;n<2;n++){
      const y=n*rise,rooms=[],doors=[],features=[]
      const room=(name,x,z,w,d,kind='room')=>rooms.push({id:id+'/'+n+'/'+rooms.length,name,kind,x,z,w,d})
      const deck=(l,r,z,d)=>{if(r>l)add((l+r)/2,z,r-l,d,y-.15,.15,oak)}
      // Inset strips follow the skewed rear return. Leave the whole flight open.
      for(const [a,b] of [[0,start],[start,end],[end,back]]){
        const count=Math.ceil((a-b)/.65),step=(a-b)/count
        for(let k=0;k<count;k++){
          const z=a-(k+.5)*step,[l,r]=span(z)
          if(n&&a===start){deck(l+.04,sx-.86,z,step);deck(sx+.86,r-.04,z,step)}
          else deck(l+.04,r-.04,z,step)
        }
      }
      room('Stairs',sx-.86,end,1.72,start-end,'stairs')
      features.push({id:id+'/stair/'+n,name:'Stairs',kind:'stairs',x:sx,z:n?end-.5:start+.5,to:[n?'1':'2']})
      if(!n){
        doors.push([door,-1.44,1.46,0])
        features.push({id:art.entryId,name:'Durant Avenue',kind:'exit',x:door,z:-1.44,publicEntry:true,outdoors:true})
      }
      // Two openings either side of the flight, connected by a cross hall.
      for(const sign of [-1,1]){
        const x=sx+sign*2.18
        for(const [z,d] of [[-1.12,2.24],[-6.52,5.28]]){
          add(x,z,.12,d,y,2.97,paint)
          add(x,z,.16,d,y,.13,timber)
        }
        add(x,-3.06,.12,1.64,y+2.34,.63,paint)
        doors.push([x,-3.06,1.64,Math.PI/2])
        const left=sign<0?.15:x
        room(n?'Study':sign<0?'Parlor':'Sitting room',left,-9.16,sign<0?x-left:W-x-.15,9.16)
        const bx=sx+sign*3.64
        add(bx,-7.82,1.54,.52,y,.78,timber)
        add(bx,-7.82,1.64,.58,y+.78,.06,paint)
        for(let k=0;k<3;k++)add(bx+(k-1)*.46,-7.54,.38,.04,y+.12,.53,oak)
        add(sx+sign*.88,-5.8,.07,5.6,y,1.02,'#40565a')
        add(sx+sign*.88,-5.8,.1,5.6,y+1.02,.07,timber)
      }
      const [l,r]=span(-11.5)
      for(const [a,b] of [[l,sx-.87],[sx+.87,r]])add((a+b)/2,-11.5,b-a,.13,y,2.97,paint)
      doors.push([sx,-11.5,1.74,0])
      room(n?'Rear bedroom':'Dining room',l,back,r-l,-11.5-back)
      room('Hall',0,-11.5,W,11.5,'hall')
      add(sx,-15,1.55,2.15,y,.45,timber)
      add(sx,-15,1.62,2.2,y+.45,n?.21:.29,n?'#799092':oak)
      if(n)add(sx,-15.72,1.24,.55,y+.66,.13,paint)
      plans.push({building:id,id:String(n+1),floorLabel:String(n+1),estimated:true,partial:true,
        trainingEligible:false,revision:1,y,rooms,doors,features,windows:[],footprints:[],furniture:[]})
    }
    for(let k=1;k<=18;k++)add(sx,start-(k-.5)*5.6/18,1.72,5.6/18,k*rise/18-.14,.14,timber)
    let base,datum
    const blocked=art.blockedAt
    art.blockedAt=(u,v)=>{
      const [x,z]=local(u,v)
      if(Math.abs(x-door)<.73&&z> -1.65)return false
      if(!inside(x,z))return blocked(u,v)
      const [l,r]=span(z)
      return x<l+.12||x>r-.12||z>-.12||!inside(x,z-.16)||
        parts.some(([a,b,w,d,y,t])=>y===0&&t>.25&&Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
    }
    art.walkAt=(u,v)=>{
      if(base==null)return
      const [x,z]=local(u,v)
      if(Math.abs(x-door)<1.03&&z>=0&&z<3.4)return base-porch*Math.max(0,Math.floor((z-1.865)/.26)+1)/6
      if(inside(x,z))return base
    }
    art.mapAt=(u,v,y)=>{
      const [x,z]=local(u,v)
      if(base==null||!inside(x,z))return
      const height=y+datum-base
      if(height<-.65||height>rise+2)return
      const plan=plans[height>rise/2?1:0]
      const room=plan.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      return {building:id,id:plan.id,name:'Durant Avenue (inferred)',x,z,plans,room:room?.name||'Hall',
        planAngle:-yaw,outline:true,partial:true,trainingEligible:false}
    }
    h.reconstruction=(b,k)=>{
      base=b.base+porch
      datum=k.ground(dx,dz)
      // Open only the three closed door inserts, retaining the original recess and porch.
      host.reconstruction(b,{...k,box:(u,y,v,w,t,d,...rest)=>{
        const [x,z]=local(u,v)
        if(Math.abs(x-door)<.001&&[-1.44,-1.35,-1.28].some(a=>Math.abs(z-a)<.001)&&d<=.15)return
        k.box(u,y,v,w,t,d,...rest)
      }})
      const o=k.offset,store=!k.visualOnly&&o&&k.parent&&(k.parent.userData.climb??=createStore())
      const contact=(x,z,w,d,y,t)=>{
        if(store)store.add(solid(x+o.x,z+o.z,w/2,d/2,yaw,y+o.y,y+o.y+t,'smooth',{}))
      }
      contact(...world(door,.21),2.56,3.28,b.base,porch)
      for(let i=0;i<6;i++)contact(...world(door,2+i*.26),2.3,.27,b.base,porch*(6-i)/6)
      for(const [x,z,w,d,y,t,color] of parts){
        const [u,v]=world(x,z)
        k.box(u,base+y+t/2,v,w,t,d,yaw,color)
        contact(u,v,w,d,base+y,t)
      }
    }
    for(const cell of cells)if(cell.houses.includes(host))cell.houses=cell.houses.map(item=>item===host?h:item)
  }
}
