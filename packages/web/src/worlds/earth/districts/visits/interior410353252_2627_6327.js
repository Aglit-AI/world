// EFTO-4333. OSM via EFTO-4255. All internal divisions, WCs, stairs and uses inferred.
import {box,createStore} from '../../../../mechanics/climb/solids.js'
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,A,B] of [[410353252,[8594,11762],[8907,14160]],[431330578,[8845,14244],[9110,16403]]]){
  const id='southside/south-gate/'+way,apt=way===410353252
  const cells=[...data.cells.values()]
  const found=new Set(cells.flatMap(c=>c.houses.filter(h=>h.campusArt?.id===id)))
  if(found.size!==1)continue
  const [host]=found,old=host.campusArt,draw=host.reconstruction
  if(!draw||!old.blockedAt||old.mapAt||old.interior||old.door||host.plan||host.hidden||host.doors?.length)continue
  const pos=([a,b])=>frame.position(37.867+a/1e7,-122.259+b/1e7)
  const [X,Z]=pos(A),[U,V]=pos(B),L=Math.hypot(U-X,V-Z)
  const C=(U-X)/L,S=(V-Z)/L,yaw=-Math.atan2(S,C)
  const world=(x,z)=>[X+C*x-S*z,Z+S*x+C*z]
  const local=(u,v)=>[(u-X)*C+(v-Z)*S,(v-Z)*C-(u-X)*S]
  const rim=host.rim[0].map(p=>local(...p))
  function inside(x,z){
   let hit=false
   for(let k=0;k<rim.length;k++){
    const [a,b]=rim[k],[c,d]=rim[(k+1)%rim.length]
    if((b>z)!=(d>z)&&x<a+(z-b)*(c-a)/(d-b))hit=!hit
   }
   return hit
  }
  const levels=apt?[0,4.65,7.95,11.25,14.55]:[0,4.3],sx=L/2
  const start=8,end=15.8,plans=[],parts=[],name='South Gate '+way+' · estimated'
  const add=(x,y,z,w,h,d,col)=>parts.push([x,y,z,w,h,d,col])
  const entries=apt?[1,3,5]:[1,4],N=apt?7:6
  const [u,v]=world((apt?3.5:1.5)*L/N,.8)
  const door={x:u,z:v,normal:yaw+Math.PI,length:1.74,thresholdDepth:1,id:id+'/street',primary:true}
  const art={...old,door,entryId:door.id},h={...host,campusArt:art}
  let base,datum
  for(const [n,y] of levels.entries()){
   const rooms=[],features=[],doors=[],windows=[]
   const left=!apt&&n?2.83:0,right=!apt&&n?L-.45:L
   const front=!apt&&n?4.2:0,back=apt?36.9:n?22.6:28
   const room=(key,name,kind,x,z,w,d)=>rooms.push({id:id+'/'+n+'/'+key,name,kind,x,z,w,d})
   const feature=(name,x,z,to)=>features.push({id:id+'/'+n+'/'+name,name,x,z,kind:'stairs',to:[String(to)]})
   if(n){
    const slab=(a,b,c,d)=>add((a+b)/2,y-.13,(c+d)/2,b-a,.13,d-c,'#c5aa86')
    slab(left,right,front,start);slab(left,right,end,back)
    slab(left,sx-1,start,end);slab(sx+1,right,start,end)
    feature('Down',sx,end+.65,n)
    const poly=apt?[rim[3],...rim.slice(0,3)]:[[left,front],[right,front],[right,back],[left,back]]
    for(let k=0;k<4;k++){
     const [a,b]=poly[k],[c,d]=poly[(k+1)%4],len=Math.hypot(c-a,d-b)
     const count=k?Math.round(len/3.7):apt?7:3
     for(let m=0;m<count;m++){
      const t=(m+.5)/count
      windows.push([a+t*(c-a),b+t*(d-b),len/count*(apt?(!k&&[1,5].includes(m)?.61:.44):.65),Math.atan2(d-b,c-a)])
     }
    }
   }else for(let k=0;k<N;k++){
    const x=(k+.5)*L/N
    if(entries.includes(k))doors.push([x,.6,1.74,0])
    else windows.push([x,apt?.59:.36,L/N-(apt?.39:.73),0])
   }
   if(n+1<levels.length){
    feature('Up',sx,start-.65,n+2)
    const rise=(levels[n+1]-y)/26,run=(end-start)/26
    for(let k=0;k<26;k++)add(sx,y+(k+1)*rise-.15,start+(k+.5)*run,1.96,.15,run,'#997554')
   }
   room('stairs','Stairwell','stairs',sx-1,start,2,end-start)
   const wall=(a,b,z)=>add((a+b)/2,y,z,b-a,2.7,.13,'#e6dbc3')
   const side=(x,a,b)=>add(x,y,(a+b)/2,.13,2.7,b-a,'#e6dbc3')
   for(const x of [sx-1.12,sx+1.12])side(x,start,end)
   const a=sx+2,b=a+3
   side(a,10,13);side(b,10,13);wall(a,b,13)
   wall(a,a+.8,10);wall(b-.8,b,10);doors.push([a+1.5,10,1.4,0])
   room('wc','Restroom (estimated)','bathroom',a,10,3,3)
   add(a+.65,y,12.4,.52,.45,.72,'#edf1ec')
   add(b-.38,y,11,.55,.84,.75,'#adc7c6')
   const cut=apt?20:18
   for(const [l,r] of [[left,sx],[sx,right]]){
    const mid=(l+r)/2
    wall(l,mid-.78,cut);wall(mid+.78,r,cut);doors.push([mid,cut,1.56,0])
    // Lapham Company, 2526 Durant Avenue, https://websites.open.homes/site/3f05c746-d02f-4da3-b1a6-19566ff24e90
    // Amenities and unit types documented. Positions and distribution are estimates.
    const use=apt?(!n?(l===left?'Bike storage':'Laundry room'):
      n===1&&l===left?'Study hall':l===left?'Studio':'Apartment'):n?'Office':'Stockroom'
    room('rear'+l,use+' (estimated)','room',l,cut,r-l,back-cut)
   }
   side(sx,cut,back)
   room('hall',n?'Landing':'Shop and entry','hall',left,front,right-left,cut-front)
   plans.push({building:id,id:String(n+1),floorLabel:String(n+1),revision:2,estimated:true,partial:true,trainingEligible:false,y,rooms,doors,features,windows,footprints:[],furniture:[]})
  }
  art.blockedAt=(u,v)=>{
   const [x,z]=local(u,v)
   return old.blockedAt(u,v)||parts.some(([a,y,b,w,H,d])=>!y&&Math.abs(x-a)<w/2+.05&&Math.abs(z-b)<d/2+.05)
  }
  art.interior=(b,k)=>{
   if(!k.store||!k.offset)return
   const o=k.offset
   for(const [x,y,z,w,H,d] of parts){
    const [a,c]=world(x,z),lo=b.base+o.y+y
    k.store.add(k.solid(a+o.x,c+o.z,w/2,d/2,yaw,lo,lo+H,'smooth',{}))
   }
  }
  h.reconstruction=(b,k)=>{
   base=b.base;datum=k.ground(u,v)
   draw(b,{...k,tri:(a,c,d,...rest)=>{
    if([a,c,d].every(p=>Math.abs(p[1]-base-levels[1])<.001))return
    k.tri(a,c,d,...rest)
   }})
   // Retain the full podium including the exposed terrace around the setback.
   // Only the stair opening passes through the original shop ceiling.
   // Inferred wayfinding on the cross-wall. Both arrows point to real room openings.
   for(const [n,y] of levels.entries()){
    const z=(apt?20:18)-.105
    const mark=(x,v,w,H,d,col)=>{
     const [a,c]=world(sx+x,z-d)
     k.box(a,base+y+v,c,w,H,.024,yaw,col)
    }
    const ivory='#fff3c9',accent=apt?'#235857':'#703f31'
    mark(0,1.78,2.48,.82,0,'#a9824c')
    mark(0,1.78,2.42,.76,.027,accent)
    const segments=['bc','abged','abgcd','fgbc','afgcd'][n]
    for(const [letter,x,v] of [['a',0,.24],['g',0,0],['d',0,-.24],['b',-.13,.12],['c',-.13,-.12],['e',.13,-.12],['f',.13,.12]])
     if(segments.includes(letter))mark(x,1.78+v,x?.053:.29,x?.23:.05,.054,ivory)
    for(const dir of [-1,1]){
     mark(dir*.72,1.78,.53,.055,.054,ivory)
     const [u,v]=world(sx+dir*1.09,z-.072),[l,r]=world(sx+dir*.89,z-.072)
     const tip=[u,base+y+1.78,v],top=[l,base+y+1.94,r],bottom=[l,base+y+1.62,r]
     k.tri(tip,top,bottom,ivory);k.tri(tip,bottom,top,ivory)
    }
   }
   const outline=b.rim[0],hole=[[sx-1,start],[sx+1,start],[sx+1,end],[sx-1,end]].map(p=>world(...p))
   const poly=outline.concat(hole),vectors=r=>r.map(p=>new k.T.Vector2(...p))
   const point=i=>[poly[i][0],base+levels[1],poly[i][1]]
   for(const [a,c,d] of k.T.ShapeUtils.triangulateShape(vectors(outline),[vectors(hole)]))
    k.tri(point(a),point(d),point(c),'#77736c')
   for(const [x,y,z,w,H,d,col] of parts){
    if(H===.13&&Math.abs(y+.13-levels[1])<.001)continue
    const [a,c]=world(x,z)
    k.box(a,base+y+H/2,c,w,H,d,yaw,col)
   }
   if(!k.visualOnly&&k.parent&&k.offset)art.interior(b,{offset:k.offset,store:k.parent.userData.climb??=createStore(),solid:box})
  }
  art.mapAt=(u,v,y)=>{
   const [x,z]=local(u,v),dy=y+datum-base
   if(base==null||!inside(x,z)||dy<-.6||dy>levels.at(-1)+2.5)return
   const plan=plans[levels.findLastIndex((h,n)=>!n||dy>=(h+levels[n-1])/2)]
   const room=plan.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
   if(room)return {building:id,id:plan.id,name,x,z,plans,room:room.name,planAngle:-yaw,outline:true,partial:true,trainingEligible:false,obstacles:parts.filter(p=>p[1]===plan.y).map(p=>p.slice(0,6))}
  }
  for(const c of cells)if(c.houses.includes(host))c.houses=c.houses.map(q=>q===host?h:q)
 }
}
