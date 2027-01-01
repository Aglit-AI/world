// OSM contributors, way 418003457, 2414 Parker St. Redfin and Apartments.com
// street photographs show a podium, three galleries and a west stair.
// Estimated plans only. No verified access or use for 819914663: keep stock.
import {installed,replaceDefault} from '../outline.js'
import {box as solid,createStore} from '../../../../mechanics/climb/solids.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const pins=[[3395,2869],[3434,2863],[3421,2787],[3383,2793]].map(([u,v])=>
    [(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span])
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||h.rim[0].length!==4)continue
    const r=pins.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(x-a,z-b)<.95))
    if(r.every(Boolean)&&new Set(r).size===4)hits.push({cell,h,r})
  }
  if(hits.length!==1)return
  const [{cell,h,r}]=hits
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor plan entry'.split(' ').some(k=>h[k]))return
  const [[X,Z],[e,f],,[a,b]]=r
  const W=Math.hypot(e-X,f-Z),D=Math.hypot(a-X,b-Z),yaw=Math.atan2(Z-f,e-X)
  if(W<17||W>20||D<34||D>38)return
  const c=Math.cos(yaw),s=Math.sin(yaw),m=W/2,L=m-1.3,R=m+1.3
  // Local depth runs north, away from the Parker Street frontage.
  const world=(x,z)=>[X+c*x-s*z,Z-s*x-c*z]
  const local=(u,v)=>[(u-X)*c-(v-Z)*s,-(u-X)*s-(v-Z)*c]
  const id='parker/418003457',rise=2.95,parts=[],walls=[]
  const cream='#e4dfd2',wine='#713f41',glass='#425968',oak='#bc946c',iron='#33393d'
  function add(x,z,w,d,y,t,color,contact=false){
    parts.push({x,z,w,d,y,t,color,contact})
  }
  const plans=[]
  for(let n=0;n<4;n++){
    const y=n*rise
    const p={building:id,id:String(n),floorLabel:n?String(n):'G',y,estimated:true,
      partial:true,trainingEligible:false,revision:2,rooms:[],doors:[],windows:[],
      glazingLines:[],features:[],footprints:[],furniture:[]}
    plans.push(p)
    function room(name,x,z,w,d){
      p.rooms.push({name,x,z,w,d,id:id+'/'+n+'/'+p.rooms.length,kind:'room'})
    }
    function wall(x,z,w,d,color=cream){
      add(x,z,w,d,y,rise-.13,color,true)
      if(!n)walls.push({x,z,w,d})
      const l=x-w/2,r=x+w/2,t=z-d/2,b=z+d/2
      p.footprints.push({kind:'partition',points:[[l,t],[r,t],[r,b],[l,b]]})
    }
    // Split the deck around two alternating straight stair flights.
    const A=D-9,B=D-3,T=n%2?L:m
    const deck=(x,z,w,d)=>add(x+w/2,z+d/2,w,d,y-.14,.14,n?oak:'#938d83',true)
    deck(0,0,W,A);deck(0,B,W,D-B)
    deck(0,A,n?T:L,B-A);deck(n?T+1.3:R,A,W-(n?T+1.3:R),B-A)
    if(!n)deck(L,A,R-L,B-A)
    if(n<3){
      const x=n%2?m+.65:m-.65
      for(let k=0;k<18;k++){
        const z=n%2?B-(k+.5)/3:A+(k+.5)/3
        add(x,z,1.3,.34,y+k*rise/18,rise/18,cream,true)
        add(m,z,.065,.34,y+(k+1)*rise/18+.86,.06,iron)
      }
      p.features.push({kind:'stairs',id:id+'/up/'+n,name:'Stairs up',x,z:n%2?B:A,to:[String(n+1)]})
    }
    if(n)p.features.push({kind:'stairs',id:id+'/down/'+n,name:'Stairs down',x:n%2?m-.65:m+.65,z:n%2?B:A,to:[String(n-1)]})
    room('Hall',L,0,R-L,A);room('Stairs',L,A,R-L,6);room('Landing',L,B,R-L,3)
    wall(m,D-.08,W,.16)
    const bay=(A-2)/3
    for(const side of [-1,1]){
      const edge=side<0?0:W,inner=side<0?L:R
      const x=q=>inner+side*q
      wall(x(L/2),1.92,L,.16)
      room('Gallery',Math.min(edge,inner),0,L,1.92)
      wall(x(L/2),A,L,.14)
      wall(x(L/2),B,L,.14)
      room(n?'Laundry':'Storage',Math.min(edge,inner),B,L,3)
      for(const [start,end] of [[A,B],[B,D]]){
        wall(edge,(start+end)/2,.17,end-start)
        wall(inner,start+.48,.14,.96)
        wall(inner,(start+end+2.32)/2,.14,end-start-2.32)
        p.doors.push([inner,start+1.64,0,1.36])
      }
      room(n?'Common room':'Bicycles',Math.min(edge,inner),A,L,6)
      for(let k=0;k<3;k++){
        const z=2+k*bay
        if(k)wall(x(L/2),z,L,.14)
        wall(inner,z+.48,.14,.96)
        wall(inner,z+(bay+2.36)/2,.14,bay-2.36)
        p.doors.push([inner,z+1.66,0,1.4])
        const rect=(name,q,t,w,d)=>room(name,Math.min(x(q),x(q+w)),z+t,w,d)
        rect(n?'Living and kitchen':'Parking',0,0,L,bay/2)
        rect('Bathroom',0,bay/2,2.2,2.3)
        rect(n?'Bedroom':'Store',2.2,bay/2,L-2.2,bay/2)
        rect('Passage',0,bay/2+2.3,2.2,bay/2-2.3)
        wall(x(.25),z+bay/2,.5,.12)
        wall(x(1.89),z+bay/2,.62,.12)
        wall(x(2.2),z+bay/2+1.15,.12,2.3)
        p.doors.push([x(2.2),z+bay-1,0,bay/2-2.3])
        wall(x(1.1),z+bay/2+2.3,2.2,.12)
        wall(x((L+3.8)/2),z+bay/2,L-3.8,.12)
        p.doors.push([x(1.04),z+bay/2,1.08,0],[x(3),z+bay/2,1.6,0])
        for(const t of [.25,.75]){
          const mid=z+t*bay,len=bay/2
          for(const sign of [-1,1])wall(edge,mid+sign*(len+2)/4,.18,(len-2)/2)
          add(edge,mid,.18,2,y,.9,cream,true)
          add(edge,mid,.08,2,y+.9,1.45,glass,true)
          add(edge,mid,.18,2,y+2.35,rise-2.35,cream)
          add(edge,mid,.2,.06,y+.9,1.45,wine)
          p.glazingLines.push([edge,mid-1,edge,mid+1])
        }
      }
      wall(edge,1,.18,2)
      if(side>0||!n)wall(x(L/2),.08,L,.16)
      else {
        add(x(n===1?(L+1.5)/2:L/2),.08,n===1?L-1.5:L,.1,y+.94,.07,iron,true)
        for(let q=n===1?1.55:.1;q<L;q+=.2)add(x(q),.08,.04,.04,y,.94,iron)
      }
    }
    if(!n)p.doors.push([m,0,2.6,0])
    add(m,0,W,.24,y-.14,.18,wine)
    if(n){
      add(m,.1,2.6,.1,y+.95,.08,iron,true)
      for(let q=L;q<=R;q+=.16)add(q,.1,.035,.05,y,.95,iron,true)
    }
  }
  for(let k=0;k<4;k++)add(W-1,.05,2.25,1.25,k*rise,rise-.14,cream)
  add(W-1,.05,2.3,1.3,4*rise,.68,cream)
  add(m,D/2,W+.48,D+.55,rise*4-.14,.24,cream,true)
  // West stair descends along the facade from the gallery.
  for(let k=0;k<17;k++){
    const x=L-(k+.5)*.34,y=rise*(16-k)/17
    add(x,-.86,.35,1.5,y,rise/17,cream,true)
    add(x,-1.57,.35,.06,y+1.08,.06,iron)
    add(x,-1.57,.04,.04,y+.17,.91,iron)
  }
  const [ex,ez]=world(m,0)
  plans[0].features.push({kind:'exit',id:id+'/entry',name:'Parker Street',x:m,z:0,outdoors:true,publicEntry:true})
  let base
  function draw(b,k){
    base=b.base??k.ground(ex,ez)
    const o=k.offset,store=!k.visualOnly&&o&&k.parent&&(k.parent.userData.climb??=createStore())
    for(const p of parts){
      const [u,v]=world(p.x,p.z),y=base+p.y
      k.box(u,y+p.t/2,v,p.w,p.t,p.d,yaw,p.color)
      if(store&&p.contact)store.add(solid(u+o.x,v+o.z,p.w/2,p.d/2,yaw,y+o.y,y+o.y+p.t,'smooth',{}))
    }
  }
  function blockedAt(u,v){
    const [x,z]=local(u,v)
    return walls.some(w=>Math.abs(x-w.x)<=w.w/2&&Math.abs(z-w.z)<=w.d/2)
  }
  const house=replaceDefault(cell,h,{id,height:4*rise,draw,blockedAt})
  house.detailTier=0
  const art=house.campusArt
  art.entryId=id+'/entry'
  art.door={id:art.entryId,x:ex,z:ez,length:2.6,normal:yaw,primary:true,thresholdDepth:.65}
  art.walkAt=(u,v)=>{
    const [x,z]=local(u,v)
    if(base!=null&&x>=0&&x<=W&&z>=0&&z<=D)return base
  }
  art.mapAt=(u,v,y=0)=>{
    const [x,z]=local(u,v)
    if(x<0||x>W||z<0||z>D)return
    const p=plans[Math.max(0,Math.min(3,Math.round(y/rise)))]
    const room=p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
    return {building:id,id:p.id,name:'2414 Parker St (estimated)',x,z,plans,room:room?.name||'Entry',
      planAngle:-yaw,outline:true,partial:true,trainingEligible:false}
  }
}
