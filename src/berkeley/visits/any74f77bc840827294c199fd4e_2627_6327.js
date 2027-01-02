// OSM ways (ODbL), Esri aerial and March 2025 Street View.
// Heights, obscured entries, side and rear bays and planting depths inferred.
import {replaceDefault,installed} from '../outline.js'
const sites=[
 [306070895,7.4,0,[[2705,1919],[2703,1906],[2731,1901],[2733,1915]]],
 [306070896,8.35,2.7,[[2693,1838],[2740,1831],[2743,1850],[2711,1855],[2714,1875],[2699,1877]]],
 [306070900,6.65,1.62,[[2708,1938],[2706,1924],[2721,1922],[2721,1919],[2734,1917],[2736,1934]]]
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,H,rise,pts] of sites){
  const ring=pts.map(([x,z])=>[(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span])
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length===1&&h.rim[0].length===ring.length&&ring.every(([x,z])=>h.rim[0].some(([a,b])=>Math.hypot(x-a,z-b)<.05)))hits.push({cell,h})
  }
  if(hits.length!==1)continue
  const {cell,h}=hits[0]
  if(installed(h)||h.hidden||h.lift||h.tiered||h.owner||h.claimed||h.reserved||h.entry||h.entryId||h.arrivalDoor||h.doors?.length||h.plan||h.part||h.planOnly||h.model||h.draw||h.profile||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedPost||h.mappedCanopy||h.reconstruction||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4))continue
  const corner=way===306070896, mission=way===306070895
  const edges=ring.map(([x,z],k)=>{
   const [u,v]=ring[(k+1)%ring.length],L=Math.hypot(u-x,v-z),c=(u-x)/L,s=(v-z)/L
   return {x,z,L,c,s,angle:-Math.atan2(s,c),point:(t,r,y)=>[x+c*t-s*r,y,z+s*t+c*r]}
  })
  const F=edges[0],W=F.L,D=corner?edges[1].L:edges.at(-1).L
  const door=W*(corner?.5:mission?.84:.17), opening=corner?1.8:1.15
  function blockedAt(X,Z){
   const dx=X-F.x,dz=Z-F.z,t=F.c*dx+F.s*dz,r=F.c*dz-F.s*dx
   // Keep the lawn open outside the rear tree's flared base.
   if(corner&&Math.hypot(t-W*.81,r-D-5.4)<.32)return true
   if(t>.1&&t<W-.1&&Math.abs(t-door)>opening/2+.45&&r<-.05&&r>-(corner?3.7:1.3))return true
   return edges.some(({x,z,L,c,s},k)=>{
    const t=c*(X-x)+s*(Z-z),r=c*(Z-z)-s*(X-x)
    return t>=-.08&&t<=L+.08&&Math.abs(r)<.15&&(k!==0||Math.abs(t-door)>opening/2)
   })
  }
  const host=replaceDefault(cell,h,{id:'ellsworth-durant/'+way,height:H+rise,draw,blockedAt})
  host.levels=2
  host.pitched=false
  function draw(b,{box,quad,tri,glassSheet,ground}){
   const Y=b.base??ground(...ring[0]),top=(b.eave??Y+H+rise)-rise,A=top-Y
   const wall=corner?'#c1ae98':mission?'#eee7d9':'#e6e8df',trim='#faf5e5',roof=corner?'#514e49':'#646365'
   function put(e,t,r,y,w,a,d,col){
    const [x,,z]=e.point(t,r,0)
    box(x,Y+y,z,w,a,d,e.angle,col)
   }
   const front=(...v)=>put(F,...v)
   const sill=corner?.72:1.25
   // Partition the two stepped footprints at their reentrant corners.
   const bays=corner?[[0,1,2,3],[0,3,4,5]]:mission?[[0,1,2,3]]:[[0,1,2,5],[2,3,4,5]]
   for(const level of [sill,A*.54,A-.08]){
    const face=(i,h)=>[ring[i][0],Y+h,ring[i][1]]
    for(const ids of bays){
     quad(...ids.map(i=>face(i,level)),level===sill?'#987858':'#b69f84',true)
     quad(...ids.map(i=>face(i,level-.11)).reverse(),'#e2dbce',true)
    }
   }
   edges.forEach((e,k)=>{
    const L=e.L, slab=(l,r,y,u)=>{if(r>l&&u>y)put(e,(l+r)/2,.09,(u+y)/2,r-l,u-y,.18,wall)}
    const n=k?Math.max(1,Math.floor(L/3.2)):corner?7:3
    for(let j=0;j<n;j++){
     const l=j*L/n,r=(j+1)*L/n,t=(l+r)/2
     for(let f=0;f<2;f++){
      const lo=f?A*.54:-1.1,hi=f?A:A*.54
      if(!k&&!f&&door>l&&door<r){
       const a=door-opening/2,d=door+opening/2
       slab(l,a,lo,hi);slab(d,r,lo,hi);slab(a,d,lo,sill);slab(a,d,sill+2.25,hi)
       for(const x of [a,d])front(x,.29,sill+1.1,.12,2.3,.62,'#71513c')
       front(door,.32,sill+2.25,opening,.16,.65,'#54382a')
       front(door,-.42,sill+2.55,opening+.62,.18,1.1,trim)
       continue
      }
      const picture=mission&&!k&&!f&&j===0
      if(mission&&!k&&!f&&j===1)continue
      const right=picture?2*r:r,mid=(l+right)/2
      const w=picture?right-l-.55:Math.min((r-l)*.64,corner?1.67:1.26),a=mid-w/2,d=mid+w/2
      const y=f?lo+.48:sill+.49,u=Math.min(hi-.22,y+(corner?2.13:1.47))
      if(w<.6||u<=y){slab(l,r,lo,hi);continue}
      slab(l,a,lo,hi);slab(d,right,lo,hi);slab(a,d,lo,y);slab(a,d,u,hi)
      glassSheet(e.point(a,.105,Y+y),e.point(d,.105,Y+y),u-y)
      for(const x of (picture?[a,a+.58,d-.58,d]:[a,mid,d]))put(e,x,.025,(u+y)/2,.065,u-y,.1,trim)
      for(const z of [y,picture?u-.27:(u+y)/2,u])put(e,mid,0,z,w+.15,.075,.16,trim)
      if(!k&&corner&&f)for(const x of [a-.25,d+.25])put(e,x,-.04,(u+y)/2,.46,u-y,.08,'#60786e')
     }
    }
    put(e,L/2,0,A-.08,L+.14,.18,.36,trim)
    if(k&&!corner&&!mission)for(let y=.18;y<sill;y+=.17)put(e,L/2,-.012,y,L,.026,.04,'#acafa2')
   })
   const p=(t,r,y=A)=>F.point(t,r,Y+y)
   const a=p(-.2,-.2),d=p(W+.2,-.2),g=p(W+.2,D+.2),j=p(-.2,D+.2)
   if(corner){
    const m=p(D/2,D/2,A+rise),n=p(W-D/2,D/2,A+rise)
    quad(a,d,n,m,roof,true);quad(j,m,n,g,roof,true);tri(a,m,j,roof,true);tri(d,g,n,roof,true)
    const v=i=>[ring[i][0],top,ring[i][1]]
    quad(v(3),v(4),v(5),p(0,D-.3),'#99968d',true)
    front(W*.48,D*.68,A+1.45,.94,3.1,.9,'#925d48')
   }else if(mission){
    quad(a,d,g,j,roof,true)
    front(W-.32,3,A+.38,.62,1.75,.75,wall)
    for(let i=0;i<24;i++){
     const t=W*(i+.5)/24,h=.12+.42*Math.sin(Math.PI*t/W)
     front(t,0,A+h/2,W/24+.01,h,.24,wall)
    }
   }else{
    const m=p(W/2,-.2,A+rise),n=p(W/2,D+.2,A+rise)
    quad(a,m,n,j,roof,true);quad(m,d,g,n,roof,true)
    tri(a,d,m,wall,true);tri(j,n,g,wall,true)
    front(W+.37,D*.77,A-.05,1,.12,D*.44,roof)
   }
   // Inferred garden trees within planted beds. Leave surveyed curb trees alone.
   function gardenTree(t,r,scale,phase){
    const [x,,z]=p(t,r),soil=ground(x,z)
    const node=(u,y,v)=>[x+u*scale,soil+y*scale,z+v*scale]
    function limb(a,b,ra,rb){
     const axis=b.map((v,i)=>v-a[i]),len=Math.hypot(...axis)
     const [dx,dy,dz]=axis.map(v=>v/len),d=Math.hypot(dx,dz)||1
     const u=[dz/d,0,-dx/d],v=[-dy*dx/d,d,-dy*dz/d]
     const section=(o,i,w)=>o.map((a,k)=>a+scale*w*(u[k]*Math.cos(i*Math.PI/3)+v[k]*Math.sin(i*Math.PI/3)))
     for(let i=0;i<6;i++)quad(section(a,i,ra),section(a,i+1,ra),section(b,i+1,rb),section(b,i,rb),['#574436','#78604a','#685344'][i%3],true)
    }
    const bend=node(.075,.36,.03),fork=node(-.06,1.32,.08)
    limb(node(0,-.14,0),bend,.23,.12)
    limb(bend,fork,.12,.094)
    limb(fork,node(.14,2.72,-.03),.095,.035)
    for(let i=0;i<6;i++){
     const a=phase+i*2.4,y=1.32+i*.2,c=Math.cos(a),s=Math.sin(a)
     const join=node(-.06+i*.028,y,.08-i*.016),elbow=node(.51*c,y+.47,.51*s)
     limb(join,elbow,.064-i*.005,.035)
     for(const side of [-1,1]){
      const tip=node(.93*c-.3*s*side,y+.79+.19*side,.93*s+.3*c*side)
      limb(elbow,tip,.037,.009)
      for(let k=0;k<9;k++){
       const angle=k*2.4+a,w=.24+.036*k
       const spray=(u,v,h)=>[tip[0]+scale*(Math.cos(angle)*u-Math.sin(angle)*v),tip[1]+scale*h,tip[2]+scale*(Math.sin(angle)*u+Math.cos(angle)*v)]
       const tint=['#576e35','#82904a','#455d30','#758744'][(k+i)%4]
       const end=spray(w,0,.24*Math.cos(k)+.14)
       tri(tip,spray(w*.5,.16,.17),end,tint,true)
       tri(tip,end,spray(w*.55,-.16,.1),tint,true)
      }
     }
    }
   }
   if(corner){
    gardenTree(W*.79,-1.85,1.16,.8)
    // The enclosed lawn lies behind the east end of the main wing.
    for(let i=0;i<6;i++)for(let j=0;j<5;j++){
     const t=W*(.4+.46*(i+.5)/6),r=D+.24+(j+.5)*1.54,[gx,,gz]=p(t,r)
     front(t,r,ground(gx,gz)-Y+.012,W*.46/6,.046,1.54,'#76834f')
    }
    gardenTree(W*.81,D+5.4,1.35,2.3)
   }else if(mission)gardenTree(.76,-.64,.82,1.7)
   const [x,,z]=p(door,-2),base=ground(x,z)-Y
   const count=Math.max(1,Math.ceil((sill-base)/.17))
   for(let k=0;k<count;k++)front(door,-.155-.31*k,sill-(k+.5)*(sill-base)/count,opening+.32,Math.max(.05,(sill-base)/count),.32,'#aca396')
   const run=count*.31,stone=0xb4aba1,metal=0x393a36
   for(let k=0;k<4;k++){
    const r=-run-.25-.5*k,[px,,pz]=p(door,r)
    front(door,r,ground(px,pz)-Y+.014,opening+.42,.035,.51,stone)
   }
   if(corner||mission){
    for(const side of [-1,1]){
     const t=door+side*(opening/2+.12)
     const rail=(u,h)=>p(t,-u*run,sill+(base-sill)*u+h)
     for(const u of [.04,.5,.96])front(t,-u*run,sill+(base-sill)*u+.41,.055,.9,.055,metal)
     for(const h of [.48,.85])quad(rail(0,h),rail(1,h),rail(1,h+.055),rail(0,h+.055),metal,true)
    }
   }
   if(corner){
    for(const sign of [-1,1])front(door+sign*1.15,-1.1,sill+.15,.22,.68,2.3,'#b0a391')
   }
   for(const [l,r] of [[.1,door-opening/2-.45],[door+opening/2+.45,W-.1]]){
    if(r-l<.45)continue
    const depth=corner?3.6:1.2
    const [bx,,bz]=p((l+r)/2,-depth/2),soil=ground(bx,bz)-Y
    front((l+r)/2,-depth/2,soil,r-l,.08,depth,corner?'#75804a':'#705847')
    front((l+r)/2,-depth,soil+.12,r-l,.24,.18,corner?'#905a45':'#918471')
    for(let t=l+.3;t<r;t+=.55){
     const h=(corner?.89:.46)+.08*Math.cos(t*7)
     for(let q=0;q<8;q++){
      const at=(i,w,y)=>p(t+w*Math.cos(i*Math.PI/4),.42-depth+w*Math.sin(i*Math.PI/4),soil+y)
      const col=['#505f2c','#687940','#455727'][q%3]
      quad(at(q,.29,.12),at(q+1,.29,.12),at(q+1,.38,h),at(q,.38,h),col,true)
      tri(at(q,.38,h),at(q+1,.38,h),at(q,0,h+.19),col,true)
     }
    }
   }
  }
 }
}
