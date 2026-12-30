// Shared metre-space masonry, floor contacts and room-map registration.
// Building-specific surveys and geometry live exclusively in their visit files.
import {handmade} from '../handmade.js'
import {G} from '../../../../core.js'
const {cos,sin,PI,abs,hypot}=Math
export function visit(spec,build){
 return function apply(data,frame,key,i,j){
  if(i!==11704||j!==6836)return
  const {id,name,lat,lon,angle=0,anchors,height,radius,source,base=.08}=spec
  const [X,Z]=frame.position(lat,lon),c=cos(angle),s=sin(angle)
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  let host
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.campusArt?.id===id)return
   if(!anchors){if(hypot(h.x-X,h.z-Z)<radius)return;continue}
   if(!h.rim?.[0]||!anchors.every(([x,z])=>h.rim[0].some(([u,v])=>hypot(u-X-x,v-Z-z)<.81)))continue
   if(host||h.protected||h.authored||h.campusArt||h.model||h.lift||h.tiered||h.profile||h.residence)return
   host=h
  }
  if(!host){
   if(anchors)return
   const k=key(X,Z)
   if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
   const ring=Array.from({length:16},(_,i)=>world(radius*cos(i*PI/8),radius*sin(i*PI/8)))
   host={x:X,z:Z,rim:[ring],size:PI*radius**2,lift:0}
   data.cells.get(k).houses.push(host)
  }
  const parts=[],faces=[],plans=[],surfaces=[],walls=[],entries=[]
  let Y,origin,seed=Number(id.slice(1))>>>0
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function floor(key,y,title,w,d,x=0,z=0){
   const f={building:id,id:key,floorLabel:key,revision:1,y,source,estimated:true,trainingEligible:false,
    rooms:[{id:key,name:title,kind:'hall',x:x-w/2,z:z-d/2,w,d}],doors:[],features:[],windows:[],furniture:[],footprints:[]}
   plans.push(f);return f
  }
  function link(p,q,x,z,u,v,title){
   for(const [r,t,a,b] of [[p,q,x,z],[q,p,u,v]])r.features.push({id:id+'-'+r.id+'-'+t.id,kind:'stairs',name:title,x:a,z:b,to:[t.id]})
  }
  function entry(p,x,z,w,r=0){
   const [u,v]=world(x,z),n=entries.length
   entries.push({x:u,z:v,normal:angle+r,length:w,width:w,primary:!n,y:p.y})
   p.doors.push([x,z,w,r]);p.features.push({id:id+'-'+n,kind:'exit',name,x,z,publicEntry:true,outdoors:true,to:[]})
  }
  const box=(...args)=>parts.push(args)
  const quad=(...args)=>faces.push(args)
  function wall(x,z,w,d,y,h,r=0){
   walls.push({x,z,w,d,y,h,r})
  }
  function deck(x,z,w,d,y,r=0,thick=.18,step=false){
   surfaces.push({x,z,w,d,y,r,thick,step})
  }
  function stair(x,z,w,d,y,r,t,thick=.22,step=true){
   deck(x,z,w,d,y,r,thick,step)
   box(x,y-thick/2,z,w,thick,d,t,r)
  }
  function band(x,z,y,h,r,R,t,n=32,inner=false){
   const p=(a,y,r)=>[x+r*sin(a),y,z+r*cos(a)]
   for(let k=0;k<n;k++){
    const a=2*PI*k/n,b=2*PI*(k+1)/n
    const q=[p(a,y,r),p(b,y,r),p(b,y+h,R),p(a,y+h,R)]
    if(inner)q.reverse()
    quad(...q,typeof t==='function'?t(k):t)
   }
  }
  function dome(x,z,y,r,h,t,inside){
   for(let i=0;i<12;i++){
    const a=i*PI/24,b=(i+1)*PI/24
    band(x,z,y+h*sin(a),h*(sin(b)-sin(a)),r*cos(a),r*cos(b),t)
    if(inside)band(x,z,y-.13+(h-.2)*sin(a),(h-.2)*(sin(b)-sin(a)),(r-.21)*cos(a),(r-.21)*cos(b),inside,32,true)
   }
  }
  build({box,quad,wall,deck,stair,floor,link,entry,band,dome,rand})
  for(const f of plans)for(const w of walls){
   if(w.y>f.y+1.6||w.y+w.h<=f.y+.15)continue
   const {x,z,r}=w
   f.footprints.push({kind:w.h>1.8?'partition':'furniture',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[
    x+cos(r)*w.w*u/2+sin(r)*w.d*v/2,z-sin(r)*w.w*u/2+cos(r)*w.d*v/2])})
  }
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-Y:0
  const inRect=(p,x,z)=>abs(p.x-x)<=p.w/2+p.d/2&&abs(p.z-z)<=p.d/2+p.w/2&&
   abs((x-p.x)*cos(p.r)-(z-p.z)*sin(p.r))<=p.w/2&&abs((x-p.x)*sin(p.r)+(z-p.z)*cos(p.r))<=p.d/2
  surfaces.sort((a,b)=>b.y-a.y)
  const art={id,plans,door:entries[0],entryId:id+'-0',approach:10,
   wall(){},splitContact:()=>true,roof(h,cap){h.faces.length=0;return {clipped:true,height:()=>cap}},
   walkAt(p,q){
    if(Y==null||hypot(p-X,q-Z)>radius+11)return
    const [x,z]=local(p,q),top=feet()+.59
    const r=surfaces.find(r=>r.y<=top&&inRect(r,x,z))
    if(r)return Y+r.y
   },
   blockedAt(p,q){
    if(hypot(p-X,q-Z)>radius+11)return false
    const y=feet(),[x,z]=local(p,q)
    return walls.some(r=>r.y<=y+1.58&&r.y+r.h>y+.24&&inRect(r,x,z))
   },
   mapAt(p,q,y){
    if(Y==null||hypot(p-X,q-Z)>radius+9)return
    const [x,z]=local(p,q),z0=feet()
    const candidates=plans.filter(f=>f.rooms.some(r=>x>=r.x&&z>=r.z&&x<=r.x+r.w&&z<=r.z+r.d))
    const f=candidates.sort((p,q)=>abs(p.y-z0)-abs(q.y-z0))[0]
    if(!f)return
    const r=f.rooms.find(r=>x>=r.x&&z>=r.z&&x<=r.x+r.w&&z<=r.z+r.d)
    return {name,plans,id:f.id,room:r.name,x,z,planAngle:-angle,outline:true,obstacles:[]}
   },
   interior(h,{ground,offset,store,solid}){
    origin=offset;Y=ground(X,Z)+base
    for(const e of entries)h.doors.push({...e,y:Y+e.y})
    if(!offset||!store)return
    for(const p of [...surfaces,...walls]){
     const [x,z]=world(p.x,p.z),y=Y+offset.y+p.y
     store.add(solid(x+offset.x,z+offset.z,p.w/2,p.d/2,angle+p.r,y-(p.thick||0),y+(p.h||0),p.h?'wall':'roof',
       p.step?{noGrip:true,stair:true}:{masonry:true}))
    }
   },
   drawElevation(h,{i,box,quad}){
    if(i!==0)return true
    const y0=Y??h.base+base
    function P([x,y,z]){const [u,v]=world(x,z);return [u,y0+y,v]}
    for(const [x,y,z,w,b,d,t,r=0] of parts){
     const [u,v]=world(x,z);box(u,y0+y,v,w,b,d,angle+r,t)
    }
    for(const [p,q,u,v,t] of faces)quad(P(p),P(q),P(u),P(v),t)
    return true
   }}
  Object.assign(host,handmade,{campusArt:art,name,height,levels:plans.length,shape:'flat',pitched:false,unknown:false,
    fittings:null,colour:'#ab7254',tile:'#a98367'})
  if(data.mask){
   const old=data.mask.paving
   data.mask.paving=(p,q,...args)=>hypot(p-X,q-Z)<radius||!!old?.(p,q,...args)
  }
 }
}
