// Channing Way. OSM contributors (ODbL), offsets as in durantBuildings.js.
// Esri ortho and March/April 2025 street views. Rear bays and heights estimated.
import {replaceDefault,installed} from '../outline.js'
const ways=[
 [1080852427,[-2654,-4194,-2373,-4251,-2324,-3819,-2435,-3589,-5456,-2975,-5374,-2368,-5900,-2249,-6080,-3500,-5895,-3537]],
 [109193722,[-2654,-4194,-5895,-3537,-6101,-5172,-9560,-4470,-9825,-6566,-6633,-7213,-6538,-6467,-3032,-7178]]
]
function side([x,z],[a,c]){
 const l=Math.hypot(a-x,c-z),u=(a-x)/l,v=(c-z)/l
 return {l,yaw:-Math.atan2(v,u),p:(s,d=0)=>[x+u*s+v*d,z+v*s-u*d],
   local:(X,Z)=>[(X-x)*u+(Z-z)*v,(X-x)*v-(Z-z)*u]}
}
function shell(id,r,shop){
 const edges=r.map((a,i)=>side(a,r[(i+1)%r.length]))
 const door=i=>shop?i===1||i===6:i===7||i===3||i===6
 const height=shop?4.35:13.8
 function blockedAt(x,z){
   return edges.some(({local,l},i)=>{
     const [s,d]=local(x,z)
     return s>-.12&&s<l+.12&&Math.abs(d)<.29&&!(door(i)&&Math.abs(s-l/2)<1.05)
   })
 }
 function draw(b,{box,quad,tri,ground}){
   const base=b.base,top=b.eave,wall=shop?'#eeece9':'#cfbba5',glass='#26343e',sash='#483932'
   for(const [i,{l,p,yaw}] of edges.entries()){
     const put=(s,y,d,w,h,t,col)=>{
       const [x,z]=p(s,d)
       box(x,base+y,z,w,h,t,yaw,col)
     }
     const entry=door(i),front=shop&&[1,2].includes(i)
     if(shop&&i===1){
       // Deep doorway between tall sidelights. Continue the transom over all three bays.
       put(l/2,3.83,-.15,l,1.04,.3,wall)
       put(l/2,2.91,-.18,l-.3,.78,.08,glass)
       put(l/2,2.47,-.055,l,.14,.19,wall)
       for(const k of [-1,1]){
         const span=l/2-1
         put(l/2+k*(1+span/2),1.31,-.17,span,2.2,.07,glass)
         put(l/2+k*(1+span/2),-.9,-.15,span,2.24,.3,wall)
         put(l/2+k*(l/2-.11),1.65,-.15,.22,3.4,.3,wall)
         put(l/2+k*1.04,1.65,-.25,.14,3.4,.52,wall)
         put(l/2+k*.94,1.19,-.42,.075,2.38,.09,sash)
       }
       put(l/2,height,0,l,.12,.37,'#d0d1d1')
       continue
     }
     const n=front||entry&&shop?1:Math.max(1,entry?2*Math.floor(l/6.3)+1:Math.round(l/3.15))
     const w=l/n
     for(let j=0;j<n;j++){
       const s=w*(j+.5),gate=entry&&Math.abs(s-l/2)<w*.51
       const floors=shop?1:4,step=height/floors
       for(let f=0;f<floors;f++){
         const y=f*step,open=gate&&!f
         const blank=shop&&!front&&!open||!shop&&i===0||w<1.65
         const lo=f?y:y-2.4
         if(blank){put(s,(lo+y+step)/2,-.14,w+.015,y+step-lo,.28,wall);continue}
         const a=open?Math.min(2.15,w-.28):front?w-.52:w*.55
         const bottom=open?-.03:y+(shop?.26:.85),head=y+(shop?3.27:2.65)
         const pier=(w-a)/2
         for(const k of [-1,1])put(s+k*(w-pier)/2,(lo+y+step)/2,-.14,pier,step+y-lo,.28,wall)
         put(s,(head+y+step)/2,-.14,a,y+step-head,.28,wall)
         if(!open){
           put(s,(lo+bottom)/2,-.14,a,bottom-lo,.28,wall)
           put(s,(bottom+head)/2,-.19,a,head-bottom,.06,glass)
           put(s,bottom,.03,a+.19,.105,.28,'#ebddc7')
           put(s,(bottom+head)/2,-.11,.076,head-bottom,.09,sash)
         }else{
           for(const k of [-1,1])put(s+k*a/2,1.3,-.34,.115,2.6,.72,sash)
           put(s,(head+2.42)/2,-.16,a,head-2.42,.07,glass)
         }
         put(s,head-(shop?.82:.43),-.07,a,.105,.12,shop?wall:sash)
       }
     }
     put(l/2,height-.06,0,l+.12,.19,.46,shop?'#d0d1d1':'#655f59')
     if(!shop&&i===7){
       for(let k=0;k<8;k++)put((k+.5)*l/8,6.7,.085,.28,13.5,.27,'#e0cfba')
       put(l/2,3.16,.64,5.1,.26,1.65,'#5a655f')
     }
   }
   const pt=(i,y=top)=>[r[i][0],y,r[i][1]]
   if(shop){
     for(const [a,c,d] of [[0,1,2],[0,2,3],[0,3,4],[0,4,8],[8,4,7],[7,4,6],[4,5,6]])
       tri(pt(a),pt(d),pt(c),'#dad9d3')
   }else{
     const split=edges[0].p(edges[0].l,-edges[7].l)
     function wing(a,c,d,e){
       const ridge=(p,q)=>[(p[0]+q[0])/2,top+2.12,(p[2]+q[2])/2]
       const m=ridge(a,c),n=ridge(d,e)
       quad(a,e,n,m,'#4a5050');quad(m,n,d,c,'#55595a')
       tri(a,m,c,wall);tri(d,n,e,wall)
     }
     wing(pt(7),pt(0),pt(1),[split[0],top,split[1]])
     wing(pt(5),pt(2),pt(3),pt(4))
     const {p,yaw,l}=edges[7]
     function garden(s,d,w,h,t,col,rise=0){
       const [x,z]=p(s,d);box(x,ground(x,z)+h/2+rise,z,w,h,t,yaw,col)
     }
     for(const s of [2.1,6.2,l-4.1]){
       garden(s,2.15,3.55,.14,1.65,'#795949')
       for(let j=0;j<8;j++)garden(s-1.5+j*.43,2.7,.52,.48+.08*Math.sin(j),.64,j%2?'#546b38':'#475d32',.1)
       const [x,z]=p(s,2.1),y=ground(x,z)
       garden(s,2.1,.34,4.6,.35,'#685342')
       for(let j=0;j<42;j++){
         const t=j*2.39996,R=.65+2.42*Math.sqrt((j%11)/11),X=x+R*Math.sin(t),Z=z+R*Math.cos(t),Y=y+4.25+(j%7)*.71+.36*Math.cos(j)
         if(j%4===0){
           const dx=.11*Math.cos(t),dz=-.11*Math.sin(t)
           quad([x+dx,y+2.3,z+dz],[X+.04,Y,Z],[X-.04,Y,Z],[x-dx,y+2.3,z-dz],'#67503b')
         }
         const ring=Array.from({length:7},(_,k)=>[X+(1.16+.23*Math.cos(k*j))*Math.cos(k*.898),Y+.34*Math.sin(k*4),Z+1.1*Math.sin(k*.898)])
         ring.forEach((a,k)=>{
           const c=ring[(k+1)%7]
           tri(a,[X,Y+1.95,Z],c,['#486738','#55783f','#668644'][j%3])
           tri(c,[X,Y-1.45,Z],a,'#3d5a35')
         })
       }
     }
     garden(l/2,1.65,3.45,.07,3.65,'#b9afa2')
   }
 }
 return {id,height,draw,blockedAt}
}
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,coords] of ways){
   const r=[]
   for(let k=0;k<coords.length;k+=2)r.push(frame.position(37.867+coords[k]/1e7,-122.259+coords[k+1]/1e7))
   const hits=[]
   for(const cell of data.cells.values())for(const h of cell.houses){
     if(!h.rim?.[0]||h.part)continue
     // Vector tiles omit the near-collinear south party-wall vertex.
     // Keep both directions so a larger outline cannot capture the shop.
     const follows=(from,to)=>from.every(([x,z])=>to.some(([a,c],k)=>{
       if(Math.hypot(x-a,z-c)<1.25)return true
       const [u,v]=to[(k+1)%to.length],dx=u-a,dz=v-c
       const t=((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz)
       return t>0&&t<1&&Math.hypot(x-a-t*dx,z-c-t*dz)<.65
     }))
     if(h.id==way||follows(r,h.rim[0])&&follows(h.rim[0],r))hits.push({cell,h})
   }
   if(hits.length!==1)continue
   const {cell,h}=hits[0]
   if(installed(h)||h.hidden||h.lift||h.tiered||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||
      h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.claimed||h.reserved||h.owner||
      h.detailTier!=null&&h.detailTier!==4||h.coverageTier!=null&&h.coverageTier!==4)continue
   replaceDefault(cell,h,shell('southside/channing/'+way,r,way===1080852427))
 }
}
