// Carleton Street. OSM contributors, January 2018 Street View 37.86202,-122.26153.
// Fictional residential layouts inferred from the authored shells and window rows.
// No surveyed partitions, lift, cellar or shared passage established.
import {box as solid,createStore} from '../../../../mechanics/climb/solids.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const cells=[...new Set(data.cells.values())]
  for(const [way,f,pins] of [
    [819914773,.8,[[3072,3063],[3096,3060],[3101,3091],[3084,3093],[3083,3086],[3076,3087]]],
    [819915709,.34,[[3101,3058],[3119,3056],[3124,3090],[3106,3093]]],
    [819915241,.32,[[3137,3054],[3160,3050],[3166,3085],[3143,3089]]]
  ]){
    const id='carleton-'+way
    const matches=new Set(cells.flatMap(c=>c.houses).filter(h=>h.campusArt?.id===id))
    if(matches.size!==1)continue
    const [host]=matches,art={...host.campusArt}
    if(!host.reconstruction||host.plan||host.doors?.length||art.mapAt||art.door||art.walkAt||art.interior||art.tickEntry)continue
    const ring=pins.map(([u,v])=>host.rim[0].find(([x,z])=>
      Math.hypot(x-(i-frame.ox+u/4096)*frame.span,z-(j-frame.oz+v/4096)*frame.span)<.86))
    if(ring.some(p=>!p)||new Set(ring).size!==pins.length)continue
    const [[X,Z],[U,V]]=ring,W=Math.hypot(U-X,V-Z),c=(U-X)/W,s=(V-Z)/W,yaw=-Math.atan2(s,c)
    const local=(x,z)=>[(x-X)*c+(z-Z)*s,(z-Z)*c-(x-X)*s]
    const world=(x,z)=>[X+c*x-s*z,Z+s*x+c*z]
    const D=local(...ring[2])[1],cut=ring[4]?local(...ring[4])[0]:0,short=cut?local(...ring[5])[1]:D
    const door=W*f,rise=3.06,start=2,end=7.1,sx=f>.5?W-1.12:1.12
    if(W<7||short<9.6||D<12)continue
    const [dx,dz]=world(door,0),plans=[],parts=[],walls=[]
    art.door={x:dx,z:dz,length:1.04,normal:yaw,thresholdDepth:.65,primary:true,id:id+'/entry'}
    art.entryId=art.door.id
    const oak=way===819915709?'#bc946d':'#ac7853',plaster='#e5d7bf'
    const add=(x,z,w,d,y,t,color)=>parts.push([x,z,w,d,y,t,color])
    for(let n=0;n<2;n++){
      const y=1+n*rise,rooms=[],features=[],doors=n?[]:[[door,0,1.04,0]]
      const room=(name,x,z,w,d,kind='room')=>rooms.push({id:id+'/'+n+'/'+rooms.length,name,x,z,w,d,kind})
      const floor=(l,r,a,b)=>{if(r>l&&b>a)add((l+r)/2,(a+b)/2,r-l,b-a,y-.14,.14,oak)}
      floor(.08,W-.08,.02,start)
      if(n){floor(.08,sx-.75,start,end);floor(sx+.75,W-.08,start,end)}
      else floor(.08,W-.08,start,end)
      floor(.08,W-.08,end,short-.08)
      if(cut)floor(cut+.08,W-.08,short-.08,D-.08)
      const wall=(x,z,w,d)=>{
        add(x,z,w,d,y,2.76,plaster)
        if(!n)walls.push([x,z,w,d])
      }
      const opening=(l,r,z,x)=>{
        for(const [a,b] of [[l,x-.62],[x+.62,r]])if(b>a)wall((a+b)/2,z,b-a,.11)
        doors.push([x,z,1.24,0])
      }
      const left=f>.5?.12:2.05,right=f>.5?W-2.05:W-.12
      const hall=f>.5?right-1.55:left
      const l=f>.5?left:left+1.55,r=f>.5?right-1.55:right
      room('Stairs',sx-.75,start,1.5,end-start,'stairs')
      features.push({id:id+'/stairs/'+n,name:'Stairs',kind:'stairs',x:sx,z:n?end+.55:start-.55,to:[n?'1':'2']})
      room(n?'Front bedroom':'Living room',l,.1,r-l,4.8)
      room(n?'Study':'Dining room',l,4.9,r-l,3.5)
      room('Hall',hall,.1,1.55,8.3,'hall')
      opening(l,r,4.9,(l+r)/2)
      if(n){
        const x=f>.5?r:l
        for(const [a,b] of [[.1,1.65],[2.95,5.9],[7.2,8.4]])wall(x,(a+b)/2,.11,b-a)
        for(const z of [2.3,6.55])doors.push([x,z,1.3,Math.PI/2])
      }
      const bath=f>.5?W-2.55:.1,split=f>.5?bath:2.55
      room('Bathroom',bath,8.4,2.45,short-8.5,'bathroom')
      opening(bath,bath+2.45,8.4,bath+1.22)
      wall(split,(8.4+short)/2,.11,short-8.4)
      add(bath+.53,short-.65,.72,.86,y,.46,'#fcf8e9')
      add(bath+1.76,short-.43,1,.65,y,.83,'#bbd4cc')
      const a=f>.5?.1:split,b=f>.5?split:W-.1
      room(n?'Rear bedroom':'Kitchen',a,8.4,b-a,short-8.5)
      opening(a,b,8.4,(a+b)/2)
      if(cut){
        wall(split,(short+D)/2,.11,D-short)
        room(n?'Closet':'Pantry',cut,short,split-cut,D-short)
        opening(cut,split,short,(cut+split)/2)
        opening(split,W,short,(split+W)/2)
        room("Linen closet",split,short,W-split,D-short)
      }
      add((l+r)/2,1.05,n?2:1.85,n?1.55:.8,y,.52,n?'#899ca4':'#718576')
      add((l+r)/2,6.5,1.45,.86,y,.74,'#835d42')
      add((a+b)/2,short-1.28,n?2:2.5,n?1.6:.7,y,n?.53:.87,n?'#989ab1':'#aec3b0')
      plans.push({building:id,id:String(n+1),floorLabel:String(n+1),estimated:true,partial:true,
        trainingEligible:false,revision:1,y,rooms,doors,features,windows:[],footprints:[],furniture:[]})
    }
    for(let k=1;k<=17;k++)add(sx,start+(k-.5)*.3,1.48,.3,1+rise*k/17-.15,.15,oak)
    const edge=sx+(f>.5?-.76:.76)
    for(let k=0;k<17;k++){
      const y=1+rise*(k+1)/17
      add(edge,start+(k+.5)*.3,.07,.07,y,.92,'#694331')
      add(edge,start+(k+.5)*.3,.1,.32,y+.91,.1,'#694331')
    }
    let base,datum
    const inside=(x,z)=>x>.1&&x<W-.1&&z>=0&&z<(x<cut?short:D)-.1
    art.blockedAt=(u,v)=>{
      const [x,z]=local(u,v)
      if(!inside(x,z)||z<.18||Math.abs(x-door+.58)<.09&&z<1.07)return host.campusArt.blockedAt(u,v)
      return walls.some(([a,b,w,d])=>Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)
    }
    art.walkAt=(u,v)=>{
      const [x,z]=local(u,v)
      if(base==null||!inside(x,z))return
      return base+1+(Math.abs(x-sx)<.75&&z>=start&&z<end?rise*(z-start)/(end-start):0)
    }
    art.mapAt=(u,v,y)=>{
      const [x,z]=local(u,v),h=y+datum-base-1
      if(base==null||!inside(x,z)||h<-.65||h>rise+2)return
      const plan=plans[h>rise/2?1:0]
      const room=plan.rooms.find(r=>x>=r.x&&x<r.x+r.w&&z>=r.z&&z<r.z+r.d)
      return {building:id,id:plan.id,name:'Carleton Street (inferred)',x,z,plans,room:room?.name||'Landing',
        planAngle:-yaw,outline:true,partial:true,trainingEligible:false}
    }
    const replacement={...host,campusArt:art,reconstruction(build,k){
      base=build.base
      datum=k.ground(dx,dz)
      host.reconstruction(build,k)
      const o=k.offset,store=!k.visualOnly&&o&&k.parent&&(k.parent.userData.climb??=createStore())
      for(const [x,z,w,d,y,t,color] of parts){
        const [u,v]=world(x,z)
        k.box(u,base+y+t/2,v,w,t,d,yaw,color)
        if(store)store.add(solid(u+o.x,v+o.z,w/2,d/2,yaw,base+y+o.y,base+y+o.y+t,'smooth',{}))
      }
    }}
    for(const cell of cells)if(cell.houses.includes(host))cell.houses=cell.houses.map(h=>h===host?replacement:h)
  }
}
