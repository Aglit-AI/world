// OSM contributors, durantBuildings (ODbL). Coordinates in the frontage frame.
// 2430: https://www.gordoncommercial.com/property/2430-bancroft-way-berkeley-ca/
// The 2600 RSF sheet shows a 50 x 130 ft lot, the angled separation, central
// stair and west WC. Scale to the surveyed rim and retain the existing entries.
// Other floors, furniture, stair heights and the 2436 layout are estimates.
import {box as contact,createStore} from '../../../../mechanics/climb/solids.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  for(const [way,a,b,c,d] of [[431330579,14393,-16385,14765,-13473],[431330568,14141,-18357,14339,-16765]]){
    const id='bancroft-west/'+way,east=way===431330579
    const matches=new Set()
    for(const cell of data.cells.values())for(const h of cell.houses)
      if(h.campusArt?.id===id)matches.add(h)
    if(matches.size!==1)continue
    const [host]=matches,old=host.reconstruction,original=host.campusArt
    if(!old||!original.blockedAt||original.mapAt||original.interior||original.tickEntry||
       host.plan||host.doors?.length||host.hidden||host.levels!==(east?3:2))continue
    const [X,Z]=frame.position(37.867+a/1e7,-122.259+b/1e7)
    const [U,V]=frame.position(37.867+c/1e7,-122.259+d/1e7)
    const L=Math.hypot(U-X,V-Z),C=(U-X)/L,S=(V-Z)/L,yaw=-Math.atan2(S,C)
    const world=(x,z)=>[X+C*x-S*z,Z+S*x+C*z]
    const local=(u,v)=>[(u-X)*C+(v-Z)*S,(v-Z)*C-(u-X)*S]
    const rim=host.rim[0].map(p=>local(...p))
    const inside=(x,z)=>{
      let hit=false
      for(let i=0,j=rim.length-1;i<rim.length;j=i++){
        const [a,b]=rim[i],[c,d]=rim[j]
        if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))hit=!hit
      }
      return hit
    }
    if(Math.abs(L-(east?25.9:14.2))>1||!inside(L/2,25))continue
    const art={...original},h={...host,campusArt:art}
    const name=east?'2436 Bancroft':'2430 Bancroft'
    const bays=east?[[.20,.28],[.46,.54],[.70,.78]]:[[.46,.56],[.72,.83]]
    const entries=bays.map(([l,r],index)=>{
      const [x,z]=world(L*(l+r)/2,.95)
      return {x,z,length:L*(r-l),normal:yaw+Math.PI,thresholdDepth:1.1,
        id:id+'/street/'+index,primary:index===(east?1:0),glazedEntry:true}
    })
    art.door=entries.find(d=>d.primary)
    art.entryId=art.door.id
    h.name ||= name
    const plans=[],solids=[],levels=east?[0,4.05,7.53]:[0,4.12]
    const plaster='#e7ddcb',wood='#865837',teal='#356561',tile='#d2d7cd'
    const add=(x,y,z,w,height,d,color,angle=0,kind='wall')=>{
      if(w>.001&&d>.001&&height>.001)solids.push([x,y,z,w,height,d,color,angle,kind])
    }
    const sx=east?L*.5:L*.51,start=east?10:2.65,end=start+7.2
    const left=east?.16:1.86,right=L-.16
    for(const [n,y] of levels.entries()){
      const back=east?(n?30.9:37.4):32
      const rooms=[],doors=[],features=[],windows=[]
      const room=(key,name,kind,x,z,w,d)=>rooms.push({id:id+'/'+n+'/'+key,name,kind,x,z,w,d})
      const feature=(key,name,kind,x,z,to=[])=>features.push({id:id+'/'+n+'/'+key,name,kind,x,z,to})
      const wall=(a,b,z)=>add((a+b)/2,y,z,b-a,2.94,.12,plaster)
      const side=(x,a,b)=>add(x,y,(a+b)/2,.12,2.94,b-a,plaster)
      function opening(a,b,z,t){
        wall(a,t-.72,z);wall(t+.72,b,z)
        add(t,y+2.32,z,1.44,.62,.12,wood)
        doors.push([t,z,1.44,0])
      }
      if(n){
        const slab=(a,b,p,q)=>add((a+b)/2,y-.14,(p+q)/2,b-a,.14,q-p,'#bfab8e',0,'floor')
        if(!east)slab(.14,left,.14,5.97)
        slab(left,right,.14,start);slab(left,right,end,back)
        slab(left,sx-.94,start,end);slab(sx+.94,right,start,end)
        feature('down','Stairs down','stairs',sx,end+.75,[String(n)])
        if(east){
          const cuts=[0,.185,.315,.445,.545,.66,.805,1]
          for(let k=1;k<cuts.length;k++)windows.push([(cuts[k-1]+cuts[k])*L/2,0,(cuts[k]-cuts[k-1])*L-.46,0])
          for(const z of [2,5,8])windows.push([0,z,2.94,Math.PI/2])
        }else for(const t of [.23,.78])windows.push([L*t,0,L*.325,0])
      }else{
        bays.forEach(([l,r],k)=>{
          const x=L*(l+r)/2
          doors.push([x,.95,L*(r-l),0])
          features.push({id:entries[k].id,name:'Bancroft Way',kind:'exit',outdoors:true,publicEntry:true,x,z:.95,to:[]})
        })
        let edge=0
        for(const [l,r] of [...bays,[1,1]]){
          windows.push([(edge+l)*L/2,.07,(l-edge)*L,0]);edge=r
        }
      }
      if(n+1<levels.length){
        feature('up','Stairs up','stairs',sx,start-.75,[String(n+2)])
        const rise=(levels[n+1]-y)/24
        for(let k=0;k<24;k++)add(sx,y+rise*(k+1)-.15,start+.15+.3*k,1.82,.15,.30,wood,0,'step')
      }
      for(const x of [sx-.96,sx+.96])side(x,start,end)
      room('stair','Stairwell','stairs',sx-.96,start,1.92,end-start)
      // Toilet and wash basin. Only the ground floor west facility is documented.
      const washLeft=east&&!n?2.3:left,wx=washLeft+1.55,wz=!east&&!n?17.2:back-4.2
      opening(washLeft,washLeft+3.1,wz,wx+.34);side(washLeft+3.1,wz,wz+3.35);wall(washLeft,washLeft+3.1,wz+3.35)
      add(wx-.64,y,wz+2.7,.55,.44,.78,'#fbfaf4')
      add(wx-.64,y+.44,wz+3,.58,.45,.18,'#f3f1e7')
      add(wx+1.16,y,wz+1.92,.56,.83,.77,tile)
      feature('wc',!east&&!n?'Restroom':'Restroom · estimated','bathroom',wx,wz+1.4)
      room('wc','Restroom','bathroom',washLeft,wz,3.1,3.35)
      if(!east&&!n){
        // Diagonal dogleg and rear sales area. Keep the frontage stair clear.
        const x0=sx-1,x1=9.2,z0=10,z1=14.2
        const angle=-Math.atan2(z1-z0,x1-x0)
        add((x0+x1)/2,y,(z0+z1)/2,Math.hypot(x1-x0,z1-z0),2.94,.12,plaster,angle)
        side(x1,z1,24.6)
        room('shop','Bookshop · inferred use','shop',left,1,x0-left,9)
        room('rear','Sales floor', 'shop',left,14,x1-left,15)
        room('east','Adjacent shop','shop',x1,1,right-x1,23.6)
        for(const x of [2.3,5.4,8.55])for(const z of [15.6,22.5,25.6]){
          if(x===8.55&&z>24)continue
          add(x,y,z,.42,1.68,2.24,wood)
          for(let k=0;k<5;k++)add(x,y+.12+.31*k,z,.47,.23,2.13,[teal,'#a36046','#c2a051'][k%3])
        }
        add(2.35,y,7.2,.8,.95,3.5,wood)
        feature('counter','Counter','service',3.35,7.2)
      }else{
        const front=east?7:0
        if(front){
          for(const [a,b,t] of [[left,L*.42,L*.24],[L*.58,right,L*.74]]){
            opening(a,b,front,t);side(a===left?b:a,.2,front)
            room('bay'+t,n?'Office':'Shop',n?'office':'shop',a,.2,b-a,front-.2)
            add(a+2,y,3.9,2.2,.83,.85,wood)
          }
        }
        const p=east?20:13
        for(const [a,b] of [[left,sx-1.5],[sx+1.5,right]]){
          const x=(a+b)/2
          opening(a,b,p,x);side(a===left?b:a,p,p+5);wall(a,b,p+5)
          room('suite'+a,'Office · estimated','office',a,p,b-a,5)
          add(x,y,p+3.5,2,.76,.88,wood)
          add(x,y+.76,p+3.5,2.08,.06,.94,teal)
        }
        room('hall','Central hall','hall',sx-1.5,p,3,5)
      }
      room('floor',n?'Office circulation':'Ground floor','hall',0,0,L,back)
      plans.push({building:id,id:String(n+1),floorLabel:String(n+1),revision:2,partial:true,
        estimated:true,trainingEligible:false,y,rooms,doors,features,windows,footprints:[],furniture:[]})
    }
    let base,datum
    const near=(x,z,[a,,b,w,,d,,angle],margin)=>{
      const u=x-a,v=z-b,c=Math.cos(angle),s=Math.sin(angle)
      return Math.abs(u*c-v*s)<w/2+margin&&Math.abs(v*c+u*s)<d/2+margin
    }
    art.blockedAt=(u,v)=>{
      const [x,z]=local(u,v)
      if(z<1.08&&bays.some(([a,b])=>x>a*L+.07&&x<b*L-.07))return false
      if(!inside(x,z))return original.blockedAt(u,v)
      if(z<1.03||rim.some(([a,b],i)=>{
        const [c,d]=rim[(i+1)%rim.length],dx=c-a,dz=d-b
        const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
        return Math.hypot(x-a-t*dx,z-b-t*dz)<.14
      }))return true
      return solids.some(s=>s[1]===0&&s[8]==='wall'&&near(x,z,s,.04))
    }
    art.interior=(b,k)=>{
      if(!k.offset||!k.store)return
      const o=k.offset
      for(const [x,y,z,w,H,d,,angle] of solids){
        const [u,v]=world(x,z),lo=b.base+o.y+y
        k.store.add(k.solid(u+o.x,v+o.z,w/2,d/2,yaw+angle,lo,lo+H,'smooth',{}))
      }
    }
    h.reconstruction=(b,k)=>{
      const y=b.base??k.ground(X,Z)
      base=y;datum=k.ground(art.door.x,art.door.z)
      // Preserve facade trim. Remove only the inner glass across the walking
      // openings and hollow the upper mass, retaining its returns and roof.
      const box=(u,v,w,width,H,D,angle,color,...rest)=>{
        const [x,z]=local(u,w)
        if(z>.81&&z<.98&&v-y<2.88&&bays.some(([a,b])=>Math.abs(x-(a+b)*L/2)<.22))return
        if(east&&Math.abs(D-31.1)<.02&&width>L-.18&&H>5){
          for(const t of [.06,L-.06]){
            const [a,c]=world(t,15.55)
            k.box(a,v,c,.12,H,D,angle,color)
          }
          const [a,c]=world(L/2,31.04)
          k.box(a,v,c,width,H,.12,angle,color)
          return
        }
        k.box(u,v,w,width,H,D,angle,color,...rest)
      }
      const tri=(a,b,c,...args)=>{
        if(!east||[a,b,c].some(p=>Math.abs(p[1]-y-4.05)>.001))return k.tri(a,b,c,...args)
        // Clip the low roof to the annex behind the main volume.
        const poly=[]
        for(const [p,q] of [[a,b],[b,c],[c,a]]){
          const t=local(p[0],p[2])[1]-31,r=local(q[0],q[2])[1]-31
          if(t>=0)poly.push(p)
          if((t>=0)!==(r>=0))poly.push(p.map((v,j)=>v+(q[j]-v)*t/(t-r)))
        }
        for(let j=2;j<poly.length;j++)k.tri(poly[0],poly[j-1],poly[j],...args)
      }
      old(b,{...k,box,tri})
      for(const entry of entries)b.doors?.push({...entry,y})
      const floor=b.rim[0]
      for(const face of k.T.ShapeUtils.triangulateShape(floor.map(p=>new k.T.Vector2(...p)),[])){
        const [a,c,d]=face.map(i=>[floor[i][0],y+.009,floor[i][1]])
        k.tri(a,d,c,east?'#c6bba8':'#ba9571',true)
      }
      for(const [x,lo,z,w,H,d,color,angle] of solids){
        const [u,v]=world(x,z)
        k.box(u,y+lo+H/2,v,w,H,d,yaw+angle,color)
      }
      if(!k.visualOnly&&k.parent&&k.offset){
        const store=k.parent.userData.climb??=createStore()
        art.interior({base:y},{offset:k.offset,store,solid:contact})
      }
    }
    art.mapAt=(u,v,y)=>{
      if(base==null)return
      const [x,z]=local(u,v),height=y+datum-base
      if(!inside(x,z)||height<-.65||height>levels.at(-1)+2.2)return
      const n=levels.findLastIndex((a,i)=>!i||height>=(a+levels[i-1])/2)
      const plan=plans[n],room=plan.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
      if(!room)return
      return {building:id,id:plan.id,name,x,z,plans,room:room.name,planAngle:-yaw,outline:true,
        partial:true,trainingEligible:false,obstacles:solids.filter(s=>s[1]===plan.y&&s[8]==='wall').map(s=>s.slice(0,6))}
    }
    for(const cell of data.cells.values())if(cell.houses.includes(host))
      cell.houses=cell.houses.map(item=>item===host?h:item)
  }
}
