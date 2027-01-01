import {box as climbBox,createStore} from '../../../../mechanics/climb/solids.js'

// OSM contributors, durantBuildings. 431330571 is the protected Fall Rush visit.
// https://www.gordoncommercial.com/property/2460-bancroft-way-berkeley/
// 2456 restaurant counter, beams and finishes from Yelp and OrderQ photos:
// https://www.google.com/search?udm=2&q=MoMo%20House%20Berkeley%202456%20Bancroft%20interior%20seating
// Open retail and 947 ft² mezzanine documented. All partitions, WC locations,
// stair runs and the use of 2456's setback are hypotheses, not surveyed plans.
// Apply after the separate Bancroft west shell. Never replace stock or other art.
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  for(const [way,a,b,c,d] of [[431330574,15042,-11510,15266,-9800],[431330580,14804,-13224,15000,-11736]]){
    const id='southside/bancroft-west/'+way
    const hosts=new Set()
    for(const cell of data.cells.values())for(const h of cell.houses)
      if(h.campusArt?.id===id)hosts.add(h)
    if(hosts.size!==1)continue
    const [host]=hosts
    // Tier 1 shells are protected. Keep the original object and all its
    // callbacks intact, extending only a local copy of this exact shell.
    const art={...host.campusArt},h={...host,campusArt:art}
    if(h.detailTier!==1||!h.authored||!h.reconstruction||!art.blockedAt||
       art.mapAt||art.interior||art.tickEntry||h.plan||h.doors?.length)continue
    for(const cell of data.cells.values())if(cell.houses.includes(host))
      cell.houses=cell.houses.map(item=>item===host?h:item)
    const point=(u,v)=>frame.position(37.867+u/1e7,-122.259+v/1e7)
    const rim=h.rim[0],nearest=([u,v])=>rim.find(([x,z])=>Math.hypot(x-u,z-v)<1.3)
    const A=nearest(point(a,b)),B=nearest(point(c,d))
    if(!A||!B)continue
    const [X,Z]=A,L=Math.hypot(B[0]-X,B[1]-Z)
    if(L<12||L>16)continue
    const C=(B[0]-X)/L,S=(B[1]-Z)/L,yaw=-Math.atan2(S,C)
    const world=(x,z)=>[X+C*x-S*z,Z+S*x+C*z]
    const local=(u,v)=>[C*(u-X)+S*(v-Z),C*(v-Z)-S*(u-X)]
    const bank=way===431330574,name=bank?'2460 Bancroft':'2456 Bancroft'
    const front=bank?2.12:.08,left=bank?.65:.22*L+.2,right=bank?L-.65:.93*L-.2
    const rise=bank?3.62:3.78,end=bank?37:16.85,landing=bank?30.7:12.2
    const start=landing-6.4,sx=left+1.05,back=bank?37:24
    const openings=bank?[[.49*L+.925,1.85]]:[[.125*L+.725,1.45],[.825*L+.8,1.6]]
    const entries=openings.map(([t,length],n)=>{
      const [x,z]=world(t,front)
      return {x,z,length,normal:yaw+Math.PI,thresholdDepth:.74,id:id+'/street/'+t,
        primary:n===(bank?0:1),glazedEntry:true}
    })
    art.door=entries.find(d=>d.primary)
    art.entryId=art.door.id
    h.name ||= name
    const solids=[],panels=[],plans=[],wood='#a1734c',plaster='#e6dfcf',rail='#395051'
    const add=(x,z,w,d,y,height,color)=>solids.push([x,y,z,w,height,d,color])
    const room=(id,name,kind,x,z,w,d)=>({id,name,kind,x,z,w,d})
    for(let n=0;n<2;n++){
      const y=n*rise,top=n?(bank?landing:5.3):front,last=n?end:back
      const l=n?left:bank?.55:3.15,r=n?right:L-.65
      const title=n?(bank?'Mezzanine':'Upper room'):bank?'Sales floor':'Dining and ordering'
      const rooms=[room('stairs','Stairs','stairs',sx-.8,start,1.6,6.4)]
      const doors=[],features=[{id:id+'/stairs/'+n,x:sx,z:n?landing+.4:start-.4,kind:'stairs',name:'Stairs',to:[n?'1':'2']}]
      if(!n){
        for(const [x,w] of openings){
          doors.push([x,front,w,0])
          features.push({id:id+'/street/'+x,name:'Bancroft Way',kind:'exit',publicEntry:true,outdoors:true,x,z:front,to:[]})
        }
        if(!bank){
          rooms.push(room('entry','West entry','hall',1.8,front,l-1.8,8.9))
          // The counter separates the open cook line from the customer
          // aisle. Leave both ends clear and the west stair approach open.
          const counter=7.65
          rooms.push(room('kitchen','Open kitchen','kitchen',5.35,3.1,2.3,6.3))
          rooms.push(room('order','Order counter','service',counter,3.1,1.5,6.3))
          add(counter,6.25,.74,6.3,0,.94,'#d7dbd7')
          add(counter,6.25,.87,6.42,.94,.08,'#af8052')
          for(let row=1;row<6;row++)add(counter+.375,6.25,.018,6.28,row*.15,.017,'#8d9896')
          add(5.39,6.25,.14,6.35,0,3.3,'#d6cec2')
          add(5.71,6.25,.54,5.9,0,.87,'#798182')
          add(5.71,6.25,.62,5.9,.87,.06,'#bec8c9')
          add(5.8,6.25,.79,4.85,2.12,.32,'#848a88')
          for(const depth of [2.65,5.3,8.05,10.8]){
            add((5.32+r)/2,depth,r-5.32,.19,3.16,.23,'#342d2c')
            add(8.65,depth,.12,.12,2.84,.32,'#3d3a37')
            add(8.65,depth,.52,.52,2.79,.07,'#f7ebcc')
          }
          features.push({id:id+'/order',kind:'service',name:'Order counter',x:8.65,z:4,to:[]})
        }
        const z=back-4.5,m=r-3.4,door=m+1.7
        rooms.push(room('wc','Restroom · estimated','bathroom',m,z,3.4,3.5))
        rooms.push(room('service','Service area','service',l,z,m-l,3.5))
        add(m,z+1.75,.12,3.5,0,2.8,plaster)
        add((l+r)/2,z+3.5,r-l,.12,0,2.8,plaster)
        for(const [a,b] of [[l,m],[m,r]]){
          const t=(a+b)/2
          for(const [u,v] of [[a,t-.7],[t+.7,b]])add((u+v)/2,z,v-u,.14,0,2.8,plaster)
          add(t,z,1.4,.14,2.32,.48,wood)
          doors.push([t,z,1.4,0])
          panels.push({x:t,z,open:false})
        }
        add(door+.78,z+2.8,.56,.8,0,.44,'#eeeeea')
        add(door+.78,z+3.13,.59,.2,.44,.45,'#eeeeea')
        add(m+.34,z+1.3,.57,.78,0,.85,'#bfcfca')
        features.push({id:id+'/wc',kind:'bathroom',name:'Restroom · estimated',x:door,z:z+1.6,to:[]})
      }
      rooms.push(room('hall',title,'hall',l,top,r-l,last-top-(n?0:4.5)))
      plans.push({building:id,id:String(n+1),floorLabel:n&&bank?'M':String(n+1),revision:1,
        estimated:true,partial:true,trainingEligible:false,y,rooms,doors,features,
        windows:n&&!bank?[.285,.72,.87].map(t=>[L*t,5.1,1.22,0]):[],footprints:[],furniture:[]})
    }
    // Reserve the stairwell through the setback floor.
    add((left+right)/2,(landing+end)/2,right-left,end-landing,rise-.16,.16,wood)
    if(!bank)add((sx+.8+right)/2,(5.3+landing)/2,right-sx-.8,landing-5.3,rise-.05,.05,wood)
    const steps=22
    for(let k=1;k<=steps;k++){
      const z=start+(k-.5)*6.4/steps,y=k*rise/steps
      add(sx,z,1.6,6.4/steps,y-.15,.15,wood)
      for(const s of [-1,1])add(sx+s*.8,z,.06,6.4/steps,y,1,rail)
    }
    if(bank)add((sx+.8+right)/2,landing,right-sx-.8,.08,rise,1.04,rail)
    const old=h.reconstruction,blocked=art.blockedAt
    let base,datum
    const ring=rim.map(p=>local(...p))
    function within(x,z){
      if(z<front)return false
      let inside=false
      for(let i=0,j=ring.length-1;i<ring.length;j=i++){
        const [a,b]=ring[i],[c,d]=ring[j]
        if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))inside=!inside
      }
      return inside
    }
    art.walkAt=(u,v)=>base!=null&&within(...local(u,v))?base:undefined
    // Clip the horizontal setback cap around the stair opening. Preserve
    // the original winding, material, outer boundary and all other faces.
    function cut(tri,y){
      return (a,b,c,...style)=>{
        if(![a,b,c].every(p=>Math.abs(p[1]-y-3.72)<.001))return tri(a,b,c,...style)
        let polygon=[a,b,c]
        for(const [axis,sign,value] of [[0,1,sx-.8],[0,-1,sx+.8],[1,1,start],[1,-1,landing]]){
          const dist=p=>sign*(local(p[0],p[2])[axis]-value)
          const kept=[],outside=[]
          for(let i=0;i<polygon.length;i++){
            const p=polygon[i],q=polygon[(i+1)%polygon.length],m=dist(p),n=dist(q)
            ;(m>=0?kept:outside).push(p)
            if((m>=0)!==(n>=0)){
              const edge=p.map((v,k)=>v+(q[k]-v)*m/(m-n))
              kept.push(edge);outside.push(edge)
            }
          }
          for(let j=2;j<outside.length;j++)tri(outside[0],outside[j-1],outside[j],...style)
          polygon=kept
          if(!polygon.length)break
        }
      }
    }
    h.reconstruction=(b,k)=>{
      const y=b.base??k.ground(X,Z)
      old(b,bank?k:{...k,tri:cut(k.tri,y)})
      base=y;datum=k.ground(art.door.x,art.door.z)
      for(const d of entries)b.doors?.push({...d,y})
      if(k.tri){
        const floor=ring.map(([x,z])=>world(x,Math.max(front,z)))
        for(const face of k.T.ShapeUtils.triangulateShape(floor.map(p=>new k.T.Vector2(...p)),[])){
          const [a,b,c]=face.map(i=>[floor[i][0],y+.008,floor[i][1]])
          k.tri(a,c,b,bank?'#c6baa7':'#bca081',true)
        }
      }
      if(!bank)for(let t=3.3;t<L-.45;t+=.24)
        k.box(...floorStrip(t),.227,.012,14.9,yaw,Math.round(t/.24)%3?'#a37e60':'#987456')
      function floorStrip(t){
        const [u,v]=world(t,7.75)
        return [u,y+.014,v]
      }
      for(const [x,lo,z,w,height,d,color] of solids){
        const [u,v]=world(x,z)
        k.box(u,y+lo+height/2,v,w,height,d,yaw,color)
      }
      if(k.visualOnly||!k.parent||!k.T)return
      // district.js returns immediately after reconstruction, before the
      // ordinary campusArt.interior pass. Mount contacts on this same batch.
      const o=k.offset,store=o&&(k.parent.userData.climb??=createStore())
      if(store)art.interior({base:y},{offset:o,store,solid:climbBox})
      for(const p of panels){
        const [ax,az]=world(p.x,p.z-.11)
        const hit=store?.add(climbBox(ax+o.x,az+o.z,.7,.03,yaw,y+o.y,y+o.y+2.3,
          'smooth',{noGrip:true,sweepRadius:2.3}))
        const mesh=new k.T.Mesh(new k.T.BoxGeometry(1.4,2.3,.06),new k.T.MeshStandardMaterial({color:wood}))
        mesh.rotation.y=yaw
        const move=()=>{
          const [u,v]=world(p.x+(p.open?1.45:0),p.z-.11)
          mesh.position.set(u,y+1.15,v)
          if(hit){hit.x=u+o.x;hit.z=v+o.z}
        }
        p.move=move;move();k.parent.add(mesh)
        k.parent.addEventListener('removed',function release(){
          k.parent.removeEventListener('removed',release)
          if(p.move===move)p.move=null
          mesh.geometry.dispose();mesh.material.dispose()
        })
      }
    }
    art.tickEntry=(u,v)=>{
      const [x,z]=local(u,v)
      for(const p of panels){
        const open=Math.abs(z-p.z)<2.2&&Math.abs(x-p.x)<2.6
        if(p.open!==open){p.open=open;p.move?.()}
      }
    }
    art.blockedAt=(u,v)=>{
      if(blocked(u,v))return true
      const [x,z]=local(u,v)
      return panels.some(p=>!p.open&&p.move&&Math.abs(x-p.x)<.7&&Math.abs(z-p.z+.11)<.1)||
        solids.some(([a,y,b,w,height,d])=>y===0&&Math.abs(x-a)<w/2+.06&&Math.abs(z-b)<d/2+.06)
    }
    art.interior=(b,k)=>{
      if(!k.store||!k.offset)return
      const o=k.offset
      for(const [x,y,z,w,height,d] of solids){
        const [u,v]=world(x,z)
        k.store.add(k.solid(u+o.x,v+o.z,w/2,d/2,yaw,b.base+o.y+y,b.base+o.y+y+height,'smooth',{}))
      }
    }
    art.mapAt=(u,v,y)=>{
      if(base==null)return
      const [x,z]=local(u,v),height=y+datum-base,level=height>rise/2?1:0
      if(!within(x,z)||height<-.65||height>rise+1.9)return
      const plan=plans[level],room=plan.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(!room)return
      return {building:id,id:plan.id,name,x,z,plans,room:room.name,planAngle:-yaw,outline:true,
        partial:true,trainingEligible:false,obstacles:solids.filter(s=>s[1]>=plan.y&&s[1]<plan.y+2).map(s=>s.slice(0,6))}
    }
  }
}
