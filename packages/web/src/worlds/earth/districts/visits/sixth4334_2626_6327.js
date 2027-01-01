import {replaceDefault} from '../outline.js'
// Sixth north of Delaware. October 2026 street views and Esri aerial.
// Tile edges are measured. Heights, rear openings and planting depths estimated.
const sites=[
 ['67f51f86-a33b-4dc1-9b14-b34bc397fc45',8,238,856,243,875,'awning'],
 ['3ed1fdd1-5462-4bdf-84c3-3cb9413d36e5',28,152,853,155,866,'court'],
 ['08007f16-d42d-4502-b25a-f2e6abfe04e9',10,230,824,233,840,'hip'],
 ['b3a733e3-393a-47bc-9843-44a5598fbfd3',28,167,915,170,927,'maple']
]
const held=h=>h.authored||h.protected||h.hold||h.held||h.locked||h.owner||h.claimed||
 h.reserved||h.name||h.handmade||h.edited||h.model||h.reviewedShell||h.part||h.hidden||
 h.tiered||h.lift||h.plan||h.planOnly||h.profile||h.surveyHeight||h.colonnade||
 h.mappedPost||h.mappedCanopy||h.reconstruction||h.interior||h.doors?.length||h.entry||
 h.draw||h.styleInfo?.spec||h.entryId||h.campusArt||
 [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)
export function apply(data,frame,key,i,j){
 if(i!==2626||j!==6327)return
 const cells=[...data.cells.values()],unit=frame.span/4096
 for(const [id,count,a,b,c,d,kind] of sites){
  if(cells.some(cell=>cell.sites?.some(s=>s.id===id)))continue
  const X=t=>(i-frame.ox)*frame.span+t*unit,Z=t=>(j-frame.oz)*frame.span+t*unit
  const same=([x,z],u,v)=>Math.hypot(x-X(u),z-Z(v))<.001
  const matches=[]
  for(const cell of cells)for(const h of cell.houses){
   const ring=h.rim?.[0]
   if(h.rim?.length===1&&ring.length===count&&ring.some((p,k)=>same(p,a,b)&&
    [ring[(k+1)%count],ring[(k+count-1)%count]].some(q=>same(q,c,d))))matches.push([cell,h])
  }
  if(matches.length!==1)continue
  const [[cell,h]]=matches
  if(held(h))continue
  const hip=kind==='hip',awning=kind==='awning',court=!hip&&!awning
  const side=court?-1:1,angle=Math.atan2(b-d,c-a),C=Math.cos(angle),S=Math.sin(angle)
  const x=X((a+c)/2),z=Z((b+d)/2),w=Math.hypot(c-a,d-b)*unit
  const local=([u,v])=>[(u-x)*C-(v-z)*S,side*((u-x)*S+(v-z)*C)]
  const point=(t,y,v)=>[x+C*t+side*S*v,y,z-S*t+side*C*v]
  const ring=h.rim[0].map(local)
  const edges=ring.map(([t,v],k)=>{
   const [r,s]=ring[(k+1)%count],len=Math.hypot(r-t,s-v)
   return {t,v,r,s,len,front:Math.abs(v)+Math.abs(s)<.001,at:u=>v+(s-v)*(u-t)/(r-t)}
  })
  const front=edges.find(e=>e.front)
  if(!front||edges.some(e=>e.len<.001))continue
  const door=hip?w*.32:court?-.22*w:0,depth=court?11.3:hip?5.2:7.3
  const entry=point(door,0,0),clear=.79,H=court?5.55:hip?5.85:5.25,rise=hip?1.4:court?2.15:1.68
  const limit=court?10:w/2-.08,gate=1.04
  const runs=[[-limit,door-gate],[door+gate,limit]].filter(([l,r])=>r-l>.15)
  const tree=hip?[-w*.45,depth-.7]:kind==='maple'?[3.1,depth-1.75]:null
  function blockedAt(px,pz){
   const [t,v]=local([px,pz])
   if(tree&&Math.hypot(t-tree[0],v-tree[1])<.23)return true
   if(!court&&Math.abs(v-depth)<.09&&runs.some(([l,r])=>t>=l&&t<=r))return true
   if(awning&&t>.885&&t<1.94&&v>0&&v<3.92)return true
   if(court&&t>.56&&t<1.75&&v>0&&v<4.1)return true
   return edges.some(e=>{
    if(e.front&&Math.abs(t-door)<clear)return false
    const u=(e.r-e.t)/e.len,q=(e.s-e.v)/e.len,p=(t-e.t)*u+(v-e.v)*q
    return p>-.06&&p<e.len+.06&&Math.abs((t-e.t)*q-(v-e.v)*u)<.12
   })
  }
  function draw(building,{box,tri,ground}){
   const base=building.base,trim='#f3f1e6',wall=court?'#95a1ab':hip?'#eee9dc':'#f4edd9'
   const roof=court?'#505560':hip?'#b69a78':'#81766d',metal='#838e8e'
   const put=(t,y,v,W,L,D,color,yaw=angle)=>{
    const [u,,q]=point(t,0,v)
    box(u,base+y,q,W,L,D,yaw,color)
   }
   const yard=(t,y,v,W,L,D,color)=>{
    const [u,,q]=point(t,0,v)
    box(u,ground(u,q)+y,q,W,L,D,angle,color)
   }
   const P=(t,y,v)=>point(t,base+y,v)
   const face=(A,B,D,E,col)=>{tri(A,B,D,col,true);tri(A,D,E,col,true)}
   const low=Math.min(...ring.map(p=>p[0])),high=Math.max(...ring.map(p=>p[0]))
   const back=Math.min(...ring.map(p=>p[1])),bay=(high-low)/(court?3:1)
   const pitch=(t,v)=>H+rise*Math.max(0,Math.min(hip?Math.min(-v,v-back)/3:1,
    (hip?1.5:1)*(1-Math.abs(((t-low)/bay+.000001)%1-.5)*2)))
   const cuts=[...new Set([...ring.map(p=>p[0]),...(hip?[low+bay*.33,low+bay*.67]:[]),...Array.from({length:court?5:1},(_,k)=>low+bay*(k+1)/2)])].sort((a,b)=>a-b)
   // Slice the actual concave rim at every gable, return and ridge.
   for(let k=1;k<cuts.length;k++){
    const l=cuts[k-1],r=cuts[k],mid=(l+r)/2
    if(r-l<1e-6)continue
    const hits=edges.filter(e=>(e.t-mid)*(e.r-mid)<0).sort((a,b)=>a.at(mid)-b.at(mid))
    for(let n=0;n+1<hits.length;n+=2){
     const a=hits[n],b=hits[n+1],top=(t,f)=>{
      const v=a.at(t)*(1-f)+b.at(t)*f
      return P(t,pitch(t,v),v)
     }
     const steps=hip?12:1
     for(let u=0;u<steps;u++)face(top(l,u/steps),top(r,u/steps),top(r,(u+1)/steps),top(l,(u+1)/steps),roof)
    }
   }
   for(const e of edges){
    const {t,v,r,s,len}=e,dt=(r-t)/len,dv=(s-v)/len
    const yaw=angle-side*Math.atan2(dv,dt)
    const piece=(f,y,width,height,thick,col,out=0)=>put(t+dt*f-side*dv*out,y,v+dv*f+side*dt*out,width,height,thick,col,yaw)
    const breaks=[0,len,...cuts.filter(u=>(u-t)*(u-r)<0).map(u=>(u-t)/dt)].sort((a,b)=>a-b)
    for(let k=1;k<breaks.length;k++){
     const A=breaks[k-1],B=breaks[k],pt=(f,up)=>P(t+dt*f,up?pitch(t+dt*f,v+dv*f):H,v+dv*f)
     if(B-A>.0001)face(pt(A,false),pt(B,false),pt(B,true),pt(A,true),awning&&e.front?'#cd8b60':wall)
    }
    const span=(l,r,y,h)=>{if(r-l>.01)piece((l+r)/2,y,r-l,h,.15,wall)}
    if(e.front){
     const at=Math.abs(door-t)
     span(0,at-clear,H/2,H);span(at+clear,len,H/2,H)
     span(at-clear,at+clear,(H+2.3)/2,H-2.3)
     for(const q of [-1,1])put(door+q*clear,1.15,-.2,.11,2.3,.52,trim)
     put(door,2.28,-.22,1.6,.12,.55,trim)
     put(door-.71,1.13,-.74,.08,2.23,1.02,'#394244')
     put(door+.55,1.07,-.49,.32,2.14,.06,hip?'#97553c':'#525b60')
    }else span(0,len,H/2,H)
    piece(len/2,H-.04,len+.1,.15,.3,trim)
    if(!e.front)piece(len/2,.14,len,.28,.18,'#99948c')
    if(len>2.4&&!e.front)for(let y=.42;y<H;y+=.24)piece(len/2,y,len,.015,.163,court?'#82909b':'#d9d5c9')
    if(len<1.75)continue
    const bays=e.front?(hip?4:3):Math.max(1,Math.floor(len/3))
    for(let k=0;k<bays;k++)for(let level=0;level<2;level++){
     const f=(k+.5)*len/bays,center=t+dt*f,ww=Math.min(awning&&e.front?2.25:1.58,len/bays*.63)
     if(e.front&&Math.abs(center-door)<ww/2+clear)continue
     const y=1.34+level*H/2
     piece(f,y,ww+.19,1.53,.205,trim)
     piece(f,y,ww,1.31,.23,level?'#56717b':'#43565c')
     piece(f,y+.16,ww,.047,.25,trim)
     piece(f,y,.055,1.34,.25,trim)
     piece(f,y-.7,ww+.24,.085,.34,trim)
    }
   }
   if(awning){
    for(const t of [-w/3,0,w/3]){
     const width=t===0?1.85:2.55,y=t===0?5.09:4.57
     for(let k=0;k<17;k++){
      const l=t+width*(k/17-.5),r=l+width/17
      face(P(l,y,.08),P(r,y,.08),P(r,y-.41,.79),P(l,y-.41,.79),k%2?trim:'#cd9269')
     }
    }
    put(0,3.65,.09,1.3,2.16,.12,'#654d43')
    for(let k=0;k<14;k++){
     const y=2.59-k*.185,v=.4+k*.255
     put(1.41,y,v,1.05,.17,.28,'#58815d')
     for(const q of [-1,1])put(1.41+q*.52,y+.42,v,.04,.87,.04,metal)
    }
    put(.71,2.54,.35,2.6,.15,.81,'#598664')
   }
   if(court){
    for(let n=0;n<16;n++){
     const y=2.76-n*.172,v=.32+n*.24
     put(1.15,y,v,1.12,.16,.26,'#58616a')
     for(const q of [-1,1]){
      put(1.15+q*.55,y+.41,v,.065,.85,.1,trim)
      put(1.15+q*.55,y+.84,v,.09,.1,.32,trim)
     }
    }
    put(1.15,3.85,.09,1.02,2.14,.16,'#51473c')
    for(const q of [-1,1]){
     const t=q*6.5
     const f=Math.max(...edges.filter(e=>(e.t-t)*(e.r-t)<0).map(e=>e.at(t)))
     put(t,1,f+.77,3.5,1.34,.1,'#566678')
     for(const y of [.35,1.68])put(t,y,f+.79,3.6,.12,.14,trim)
     for(const a of [-1,1])put(t+a*1.72,1.5,f+.78,.13,3,.13,trim)
     face(P(t-1.85,3.92,f-.25),P(t+1.85,3.92,f-.25),P(t+1.85,3,f+1.01),P(t-1.85,3,f+1.01),roof)
     put(t,2.98,f+1.01,3.81,.15,.12,trim)
    }
   }
   const patch=(l,r,a,b,color)=>{
    const p=(t,v)=>{const [u,,q]=point(t,0,v);return [u,ground(u,q)+.036,q]}
    face(p(l,a),p(r,a),p(r,b),p(l,b),color)
   }
   patch(door-.88,door+.88,0,depth+.15,'#b7b3a8')
   function leaves(t,v,y,size,n){
    const [u,,q]=point(t,0,v),g=ground(u,q)+y
    for(let i=0;i<n;i++){
     const a=2.4*i,d=Math.sqrt((i+.3)/n)*size,dx=Math.cos(a),dz=Math.sin(a)
     const top=[u+d*dx,g+size*(1-d/size)+.1*Math.sin(i*7),q+d*dz]
     for(let j=0;j<4;j++){
      const f=a+j*1.57,L=.23*size+.09,c=Math.cos(f)*L,s=Math.sin(f)*L
      tri(top,[top[0]+c-s*.46,top[1]-.58*L,top[2]+s+c*.46],[top[0]+c+s*.46,top[1]-.48*L,top[2]+s-c*.46],
       kind==='maple'&&y>2?['#834735','#a75a32','#736236'][i%3]:['#40592f','#607c3e','#78934c','#395237'][i%4],true)
     }
    }
   }
   for(const [l,r] of runs){
    if(!court){
     for(let t=l;t<=r;t+=.16)yard(t,.65,depth,.023,1.3,.023,metal)
     for(const y of [.15,1.29])yard((l+r)/2,y,depth,r-l,.052,.06,metal)
     if(awning)yard((l+r)/2,.1,depth,r-l,.19,.22,'#b76351')
    }
    patch(l,r,depth-(court?2.4:1.55),depth-.13,hip?'#918375':court?'#655341':'#858153')
    for(let t=l+.4;t<r-.27;t+=court?.72:1.45)leaves(t,depth-.89,.28,.55,24)
   }
   if(tree){
    const [t,v]=tree,h=hip?7.6:4.1
    for(let n=0;n<8;n++)yard(t,n*h*.066+h*.033,v,.34-n*.025,h*.068,.34-n*.025,'#665347')
    for(let i=0;i<11;i++){
     const a=i*2.4,r=h*(.14+.12*Math.sin(i)),u=t+Math.cos(a)*r,q=v+Math.sin(a)*r
     const [X,,Z]=point(t,0,v),y=ground(X,Z),end=point(u,y+h*(.54+i*.029),q)
     for(let k=0;k<4;k++){
      const p=f=>[X+Math.cos(f)*.095,y+h*(.26+i*.019),Z+Math.sin(f)*.095]
      tri(p(k*1.571),p((k+1)*1.571),end,'#665347',true)
     }
     leaves(u,q,end[1]-y-.34,h*.225,69)
    }
   }
  }
  const made=replaceDefault(cell,h,{id,height:H+rise,draw,blockedAt})
  made.doors=[{x:entry[0],z:entry[2],normal:Math.atan2(side*S,side*C),length:2*clear,primary:true}]
 }
}
