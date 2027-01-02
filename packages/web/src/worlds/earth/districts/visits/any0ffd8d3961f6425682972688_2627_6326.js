// Le Conte at Le Roy. Google aerial + March 2025 panoramas at 2587 and 2597.
// Rear elevations, heights, planting and the tree-screened eastern entry inferred.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 for(const [id,lat,lon,W,L] of [
  ['826209200',37.877317,-122.259279,16,23],
  ['826209205',37.877307,-122.259109,12,11.2],
  ['826209204',37.877327,-122.25894,12,11.2]
 ]){
  const apt=id==='826209200',corner=id==='826209204'
  const [X,Z]=frame.position(lat,lon),yaw=.164,c=Math.cos(yaw),s=Math.sin(yaw)
  const local=([x,z])=>[(x-X)*c-(z-Z)*s,(X-x)*s+(Z-z)*c]
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||!h.rim[0].length)continue
   const p=h.rim[0].map(local),u=p.map(q=>q[0]),v=p.map(q=>q[1])
   const a=Math.min(...u),b=Math.max(...u),f=Math.min(...v),l=Math.max(...v)
   if(Math.abs(a+b)<3&&Math.abs(f+l)<3&&Math.abs(b-a-W)<3&&Math.abs(l-f-L)<3)
    hits.push({cell,h,a,b,f,l})
  }
  if(hits.length!==1)continue
  const [{cell,h,a,b,f,l}]=hits
  if(installed(h)||h.front?.entrance!=null||h.rooms?.length||h.doors?.length||
    (h.detailTier??4)!==4||(h.coverageTier??4)!==4||
    'hidden lift tiered part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId entry interior interiorMap reconstruction residence heritage'.split(' ').some(k=>h[k]))continue
  const r=(b-a)/2,D=l-f,m=(b+a)/2,H=apt?11.6:7.7,E=apt?-.65:1.85
  const world=(x,d)=>[X+c*(x+m)-s*(d+f),Z-s*(x+m)-c*(d+f)]
  function blockedAt(x,z){
   const [u,v]=local([x,z]),t=u-m,d=v-f
   if(corner&&Math.hypot(t-3.7,d+5.1)<.46)return true
   if(Math.abs(t)>r+.1||d<(apt?-.1:-1.45)||d>D+.1)return false
   if(!apt&&t<0&&t>-r&&d>=-1.45&&d<0)return true
   if(Math.abs(t)>r-.1||d>D-.1)return true
   if(Math.abs(t-E)<.89)return false
   return (d>=-.1&&d<.11)||(d<1.3&&Math.abs(t-E)<1.1)
  }
  function draw(B,{box,tri,glassSheet,ground,T,parent}){
   const wall=apt?'#b9aca5':corner?'#eeeae3':'#dfd6bf',trim=apt?'#f6f1e6':'#455b56'
   const tile='#a65036',cream='#efe8d8'
   function slab(x,d,y,w,t,h,color){
    const [u,v]=world(x,d)
    box(u,B.base+y+h/2,v,w,h,t,yaw,color)
   }
   const point=(x,d,y)=>{const [u,v]=world(x,d);return [u,B.base+y,v]}
   const face=(a,b,c,col)=>tri(point(...a),point(...b),point(...c),col,true)
   const top=x=>apt&&x<E-1?8:H
   // Cut each wall in horizontal courses using the same bounds as its panes.
   const front=[]
   function panel(lo,hi,base,cap,cuts,offset,side=false){
    const rows=[...new Set([base,cap,...cuts.flatMap(([,y,,h])=>[y,y+h])])].filter(y=>y>=base&&y<=cap).sort((a,b)=>a-b)
    cuts.sort((a,b)=>a[0]-a[2]/2-b[0]+b[2]/2)
    for(let n=1;n<rows.length;n++){
     const y=rows[n-1],h=rows[n]-y
     let start=lo
     function strip(end){
      const w=Math.min(hi,end)-start,u=start+w/2
      if(w>.001)side?slab(offset,u,y,.18,w,h,wall):slab(u,offset,y,w,.18,h,wall)
     }
     for(const [x,b,w,t] of cuts)if(b<=y&&y<b+t){
      strip(x-w/2)
      start=Math.max(start,x+w/2)
     }
     strip(hi)
    }
   }
   function pane(x,y,w,h,d,side=0){
    const at=u=>side?point(d-side*.035,u,y):point(u,d+.035,y)
    glassSheet(at(x-w/2),at(x+w/2),h)
    function bar(u,b,width,height){
     if(side)slab(d+side*.04,u,b,.15,width,height,trim)
     else slab(u,d-.04,b,width,.15,height,trim)
    }
    for(const k of [-1,1]){
     bar(x+k*(w/2-.04),y,.08,h)
     if(w>1.9)bar(x+k*w/6,y,.046,h)
    }
    for(const b of [y,y+h-.08])bar(x,b,w,.08)
    if(h>1.3)bar(x,y+h*.68,w,.045)
   }
   for(const k of [-1,1]){
    const end=E+k,edge=k*r,hgt=top(edge),cuts=[]
    slab(end,.6,-.2,.16,1.35,3.5,cream)
    pane(E+k*.76,0,.31,2.65,1.2)
    for(let d=3;d<D-1;d+=3.6)for(let y=1;y+1.7<hgt-.24;y+=3.25){
     cuts.push([d,y,1.52,1.7])
     pane(d,y,1.52,1.7,edge,k)
    }
    panel(0,D,-1,hgt,cuts,edge,true)
   }
   if(!apt)slab(E,0,2.65,2,.18,.6,wall)
   slab(E,0,3.25,2,.18,H-3.25,wall)
   slab(0,D,-1,2*r,.18,apt?9:H+1,wall)
   slab(0,D/2,-.18,2*r,D,.18,cream)
   slab(0,D/2,apt?3.7:4.55,2*r,D,.18,cream)
   if(apt)slab((E-1+r)/2,D/2,7.55,r-E+1,D,.18,cream)
   else slab(0,D/2,H-.16,2*r,D,.16,cream)
   const bay=[]
   function win(x,y,w,d=0){
    const cuts=d?bay:front
    cuts.push([x,y,w,1.94])
    pane(x,y,w,1.94,d)
    slab(x,d-.12,y-.1,w+.25,.25,.12,cream)
   }
   function projection(x,w,d,y,h){
    front.push([x,y+.15,w-.32,h-.3])
    panel(x-w/2,x+w/2,y,y+h,bay,-d)
    for(const k of [-1,1])slab(x+k*(w/2-.08),-d/2,y,.16,d,h,wall)
    for(const b of [y,y+h-.15])slab(x,-d/2,b,w,d,.15,cream)
   }
   if(apt){
    const split=E-1
    slab(split,D/2,8,.18,D,H-8,wall)
    slab((split+r)/2,D,8,r-split,.18,H-8,wall)
    for(const [left,right,y] of [[-r,split,8],[split,r,H]]){
     slab((left+right)/2,D/2,y-.24,right-left,D,.24,'#827e78')
     slab((left+right)/2,0,y-.1,right-left+.15,.42,.18,cream)
    }
    for(const y of [1.6,5.2])win(-r*.63,y,3.2)
    win(r*.49,1.6,3.25)

    for(const y of [4.88,8.4])win(r*.49,y,2.72,-1.08)
    projection(r*.49,3.02,1.08,3.96,8)
    slab(r*.49,-.54,7.55,2.85,1.08,.18,cream)
    for(let k=-2;k<=2;k++)slab(r*.49+k*.69,-1,11.91,.29,.23,.49,cream)
    for(const y of [4,7.86]){
     slab(E,-.68,y,3.25,1.45,.17,cream)
     for(let n=-3;n<=3;n++)slab(E+n*.48,-1.32,y,.15,.15,.83,wall)
     slab(E,-1.32,y+.83,3.25,.22,.14,cream)
    }
    for(let n=0;n<20;n++){
     const x=-.95+n*.1,y=2.22+Math.sqrt(1-x*x)
     slab(E+x,0,y,.104,.31,3.29-y,cream)
    }
   }else{
    const A=[-r-.3,-.35,H],C=[r+.3,-.35,H],F=[r+.3,D+.3,H],G=[-r-.3,D+.3,H],P=[0,D/2,H+2.12]
    for(const [u,v] of [[A,C],[C,F],[F,G],[G,A]])face(u,v,P,tile)
    for(const x of [-r+.55,r-1.65])slab(x,D*.48,H-.4,.68,.8,2.65,wall)
    for(const x of [-3.8,-.8,3.9])win(x,5.22,x<0?1.02:1.74)
    win(r-1.48,2.38,1.85)
    const g=-r/2

    win(g,2.65,2.68,-1.45)
    projection(g,r,1.45,2.45,2.4)
    slab(g,-1.36,-.5,r,.18,2.95,wall)
    for(const x of [-r,0])slab(x,-.72,-.5,.16,1.44,2.95,wall)
    for(const k of [-1,1]){
     const x=g+k*r*.235
     slab(x,-1.49,0,r*.46,.14,2.33,trim)
     slab(x,-1.58,0,r*.435,.08,2.2,'#dadbd6')
     for(let n=1;n<5;n++)slab(x,-1.64,n*.43,r*.43,.04,.025,'#bbbcb7')
     const u=[g,-1.72,6.04],v=[g+k*(r/2+.2),-1.72,4.85],w=[v[0],0,4.85],q=[g,0,6.04]
     face(u,v,w,tile);face(w,q,u,tile)
    }
    face([-r,-1.46,4.84],[0,-1.46,4.84],[g,-1.46,6.02],wall)
    slab(E,-.6,4.59,3.6,1.42,.19,tile)
    slab(E+.95,-1.2,0,.13,.13,4.6,trim)
   }
   panel(-r,E-1,-1,top(-r),front,0)
   panel(E+1,r,-1,H,front,0)
   const grade=(x,d)=>ground(...world(x,d))-B.base
   const run=apt?3:4.3
   for(let n=0;n<10;n++){
    const d=-(n+.5)*run/10,y=grade(E,-run)*(n+1)/10
    slab(E,d,y-.2,1.84,run/10+.02,.23,'#c9bca8')
    for(const k of [-1,1]){
     slab(E+k*.92,d,y,.045,.045,.87,trim)
     slab(E+k*.92,d,y+.83,.07,run/10+.03,.07,trim)
    }
    if(!apt)slab(-r/2,d-1.45,grade(-r/2,d-1.45)-.09,r-.35,run/10+.02,.12,'#bdb6a9')
   }
   const leaf=new T.IcosahedronGeometry(1,1)
   const bark=new T.CylinderGeometry(.67,1,1,8)
   const materials=new Map()
   function growth(geometry,color,x,y,z,w,h,d){
    if(!materials.has(color))materials.set(color,new T.MeshLambertMaterial({color}))
    const mesh=new T.Mesh(geometry,materials.get(color))
    mesh.position.set(x,y,z)
    mesh.scale.set(w,h,d)
    parent.add(mesh)
    return mesh
   }
   const greens=['#546636','#7b8645','#374e32','#607443']
   if(corner){
    const [x,z]=world(3.7,-5.1),y=ground(x,z)
    const wood=(from,to,width)=>{
     const delta=to.clone().sub(from),center=from.clone().lerp(to,.5)
     const stem=growth(bark,'#82786a',center.x,center.y,center.z,width,delta.length()+width*.28,width)
     stem.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())
    }
    const root=new T.Vector3(x,y-.12,z),fork=new T.Vector3(x+.14,y+2.35,z-.12)
    wood(root,fork,.43)
    for(let n=0;n<7;n++){
     const a=n*2.4,dx=Math.cos(a),dz=Math.sin(a)
     const foot=root.clone().add(new T.Vector3(dx*.69,.09,dz*.69))
     foot.y=ground(foot.x,foot.z)-.04
     wood(root.clone().add(new T.Vector3(0,.48,0)),foot,.18)
     const base=root.clone().lerp(fork,.64+.05*n)
     const knee=base.clone().add(new T.Vector3(dx*1.22,1.6+.17*n,dz*1.22))
     wood(base,knee,.19)
     for(let j=-1;j<=1;j++){
      const angle=a+j*.68
      const tip=knee.clone().add(new T.Vector3(Math.cos(angle)*1.52,1.12+j*.8,Math.sin(angle)*1.52))
      wood(knee,tip,.097)
      for(let k=0;k<4;k++){
       const p=tip.clone().add(new T.Vector3(.74*Math.cos(k*1.7+a),.48*Math.sin(k*2+n),.8*Math.sin(k*1.7+a)))
       wood(tip,p,.035)
       growth(leaf,greens[(n+k)%4],p.x,p.y,p.z,.93,.68,.89)
      }
     }
    }
   }
   for(let n=0;n<24;n++){
    const x=(n/24*2-1)*r,d=-1.6-.55*Math.sin(n*2)
    if(Math.abs(x-E)<1.3||(!apt&&x<0))continue
    const y=grade(x,d)
    slab(x,d,y-.08,r/12,1.47,.12,corner?'#869557':'#846f52')
    const [u,v]=world(x,d)
    for(let j=0;j<4;j++){
     const h=(apt?.22:.44)+.084*Math.sin(n+j)
     growth(leaf,greens[j],u+.18*Math.sin(j*4),B.base+y+h*.8,v+.27*Math.cos(j*4),.35,h,.31)
     if(!apt&&n%3===0)growth(leaf,'#bd6758',u+.2*Math.sin(j),B.base+y+h*1.72,v+.21*Math.cos(j),.085,.07,.08)
    }
   }
  }
  replaceDefault(cell,h,{id:'leConte'+id,height:apt?12.4:9.95,draw,blockedAt})
 }
}
