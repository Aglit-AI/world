// Bonita Ave, EFTO-4675. OSM ways projected into z14, Esri aerial,
// Google Street View March 2025 facing west. Heights, screened north
// porch, rear openings, planting species and lot boundaries inferred.
import {installed,replaceDefault} from '../outline.js'
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js'
const sites=[
 [227493543,[[1046,420],[1047,440],[1023,442],[1021,422]]],
 [227493550,[[1043,391],[1045,407],[1008,411],[1006,395]]]
]
const trim='#efe7d3', wood='#674934'
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,pins] of sites){
  const target=pins.map(([x,z])=>[(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span])
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(r?.length!==4||h.rim.length!==1)continue
   const corners=target.map(([x,z])=>r.find(([a,b])=>Math.hypot(x-a,z-b)<.69))
   if(corners.every(Boolean)&&new Set(corners).size===4)hits.push([cell,h,corners])
  }
  if(hits.length!==1)continue
  const [cell,h,r]=hits[0]
  if(installed(h)||h.doors?.length||h.outlets?.length||h.rooms?.length||
    [h.coverageTier,h.detailTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor interior interiorMap plan'.split(' ').some(k=>h[k]))continue
  const sage=way===227493543, height=sage?4.65:3.75
  const edges=r.map(([x,z],k)=>{
   const [u,v]=r[(k+1)%4],l=Math.hypot(u-x,v-z)
   return {x,z,l,dx:(u-x)/l,dz:(v-z)/l}
  })
  const W=edges[0].l,D=edges[1].l,door=W*(sage?.56:.55),fence=4.2
  if(W<6||W>11||D<9||D>20)continue
  function blockedAt(x,z){
   return edges.some(({x:u,z:v,dx,dz,l},k)=>{
    const a=(x-u)*dx+(z-v)*dz,d=(x-u)*dz-(z-v)*dx
    if(!k&&(Math.hypot(a-(sage?1.23:W-1.08),d-(sage?3.5:3.66))<.28||
      (!sage&&Math.hypot(a-W-1.4,d+3.3)<.28)))return true
    if(a<-.08||a>l+.08)return false
    if(!k&&Math.abs(a-door)<.79)return false
    return Math.abs(d)<.16||(!k&&((sage&&Math.abs(d-fence)<.12)||
      (d>.05&&d<1.8&&Math.abs(Math.abs(a-door)-.98)<.09)))
   })
  }
  function draw(b,kit){
   const {ground,quad,tri,glassSheet}=kit,E=b.eave,F=b.base
   const siding=sage?'#a1af87':'#743e33', paint=sage?trim:'#dfcfaf'
   const {p,band}=surface(...r[0],edges[0].dx,edges[0].dz,kit)
   function grade(a,d){const [x,,z]=p(a,0,d);return ground(x,z)}
   for(const [k,e] of edges.entries()){
    const {band:put,p:at}=surface(e.x,e.z,e.dx,e.dz,kit)
    const n=k?Math.round(e.l/3):3
    for(let m=0;m<n;m++){
     const w=e.l/n,a=w*(m+.5),entry=!k&&m===1
     const lo=F-1.1
     if(entry){
      const L=m*w,R=L+w,A=door-.8,B=door+.8
      for(const [s,t] of [[L,A],[B,R]])if(t>s)put((s+t)/2,(lo+E)/2,-.09,t-s,E-lo,.18,siding)
      put(door,(F+2.55+E)/2,-.09,1.6,E-F-2.55,.18,siding)
      for(const side of [-1,1])put(door+side*.81,F+1.27,-.16,.11,2.54,.42,paint)
      put(door,F+2.47,-.12,1.54,.12,.36,paint)
      put(door+.72,F+1.17,-.67,.09,2.34,1.22,wood)
     }else{
      const y=F+1.78,s=k?1.15:1.52,sill=y-.815,head=y+.815
      const side=(w-s)/2
      for(const sign of [-1,1]){
       const x=a+sign*(s+side)/2
       put(x,(lo+E)/2,-.09,side,E-lo,.18,siding)
       put(a+sign*(s+.09)/2,y,-.05,.09,1.83,.26,paint)
      }
      put(a,(lo+sill)/2,-.09,s,sill-lo,.18,siding)
      put(a,(head+E)/2,-.09,s,E-head,.18,siding)
      put(a,sill-.05,-.015,s+.29,.1,.33,paint)
      put(a,head+.05,-.05,s+.18,.1,.26,paint)
      glassSheet(at(a-s/2,sill,-.11),at(a+s/2,sill,-.11),head-sill)
      put(a,y,-.066,.045,1.63,.07,paint)
      put(a,y+.13,-.066,s,.05,.07,paint)
      const seam=sage?'#849375':'#603329'
      for(let t=F+.12;t<E-.2;t+=.19){
       if(t<sill-.01||t>head+.01)put(a,t,.007,w,.018,.018,seam)
       else for(const sign of [-1,1])put(a+sign*(s+side)/2,t,.007,side,.018,.018,seam)
      }
     }
    }
    put(e.l/2,E-.09,.03,e.l+.12,.18,.22,paint)
    for(const a of [.08,e.l-.08])put(a,(E+F)/2,.05,.14,E-F,.13,paint)
   }
   // The lower ceiling doubles as the attic floor. Keep the door threshold clear.
   function slab(y,finish){
    const [a,b,c,d]=r.map(([x,z])=>[x,y,z])
    quad(a,d,c,b,finish)
    quad(a,b,c,d,'#e6dcce')
   }
   slab(F,'#ac8967')
   slab(sage?E-.45:E-.13,'#bb9c78')
   const roof=sage?'#555862':'#765445',peak=E+(sage?2.44:1.92)
   const X=-.32,Y=W+.32,Z=-D-.32
   const A=p(X,E,.32),B=p(Y,E,.32),C=p(Y,E,Z),G=p(X,E,Z)
   if(sage){
    const U=p(X,peak,-D/2),V=p(Y,peak,-D/2)
    quad(G,C,V,U,roof)
    tri(G,U,A,siding);tri(V,C,B,siding)
    const join=.32-(D/2+.32)*.97/(peak-E)
    const ridge=x=>p(x,peak,-D/2),cut=x=>p(x,E+.97,join)
    const edge=x=>p(x,E,.32)
    let start=X
    for(const a of [W*.21,W*.76]){
     const l=a-.58,h=a+.58
     quad(ridge(start),ridge(l),edge(l),edge(start),roof)
     quad(ridge(l),ridge(h),cut(h),cut(l),roof)
     for(const sign of [-1,1]){
      band(a+sign*.4975,E+.26,.02,.165,1.42,.2,trim)
      band(a+sign*.525,E+.26,join/2,.11,1.42,-join,trim)
     }
     band(a,E-.3525,.02,.83,.195,.2,trim)
     band(a,E+.8725,.02,.83,.195,.2,trim)
     glassSheet(p(a-.415,E-.255,0),p(a+.415,E-.255,0),1.03)
     band(a,E+.26,.045,.045,1.03,.06,trim)
     band(a,E+.97,(join+.3)/2,1.42,.12,.3-join,roof)
     start=h
    }
    quad(ridge(start),V,B,edge(start),roof)
    band(W*.45,peak-.32,-D*.42,1.08,2.1,.78,'#884733')
    band(W*.45,peak+.72,-D*.42,1.17,.15,.88,'#68382e')
   }else{
    const U=p(W/2,peak,-2),V=p(W/2,peak,2-D)
    tri(U,B,A,roof);quad(U,V,C,B,roof);tri(V,G,C,roof);quad(V,U,A,G,roof)
   }
   const g=grade(door,1.8),rise=Math.max(.06,F-g),steps=Math.ceil(rise/.17)
   for(let m=0;m<steps;m++)band(door,g+rise*(m+.5)/steps,1.8-(m+.5)*1.8/steps,1.9,rise/steps,1.8/steps,'#aaa493')
   for(const s of [-1,1]){
    for(let m=0;m<=6;m++){
     const d=m*.29,y=F-rise*m/6
     band(door+s*.98,y+.45,d,.07,.9,.07,wood)
     band(door+s*.98,y+.91,d,.1,.09,.32,wood)
    }
   }
   band(door,F+2.74,.69,2.38,.15,1.83,roof)
   for(const s of [-1,1])band(door+s*.98,F+1.31,1.41,.13,2.7,.13,paint)
   for(let d=2;d<=5;d+=.4)band(door,grade(door,d)+.015,d,1.53,.04,.41,'#b7ad9c')
   // Inferred broadleaf behind the pickets and palm in the gap.
   function yardTree(a,d,palm){
    const y=grade(a,d), bark=palm?'#816449':'#594434'
    const pt=(u,h,v)=>p(a+u,y+h,d+v)
    function limb(A,B,r,s){
     const at=(o,w,t)=>pt(o[0]+w*Math.cos(t),o[1],o[2]+w*Math.sin(t))
     for(let i=0;i<6;i++){
      const t=i*Math.PI/3,u=t+Math.PI/3
      quad(at(A,r,t),at(B,s,t),at(B,s,u),at(A,r,u),bark)
     }
    }
    const h=palm?6.8:2.3
    limb([0,-.22,0],[0,.46,0],.38,.19)
    limb([0,.46,0],[.12,h,0],.19,.135)
    for(let j=0;j<(palm?27:9);j++){
     const t=j*2.4,c=Math.cos(t),s=Math.sin(t)
     if(palm){
      const len=1.8+.55*Math.cos(j),drop=j%5*.65
      const leaf=(l,k,w)=>pt(.12+l*c-w*s,h+k,l*s+w*c)
      const tip=leaf(len,1.7-drop,0),mid=leaf(.55*len,1.42-drop*.36,0)
      for(const side of [-1,1]){
       const edge=leaf(.55*len,1.32-drop*.36,side*.24)
       tri(leaf(0,0,0),edge,mid,'#486235')
       tri(edge,tip,mid,'#648342')
      }
      continue
     }
     const H=3.6+j*.33,U=1.4*c,V=1.35*s
     limb([.12,h,0],[U,H,V],.092,.042)
     for(let m=0;m<4;m++){
      const x=U+.8*Math.sin(m*4+t),z=V+.85*Math.cos(m*4+t)
      limb([U,H,V],[x,H+.68,z],.044,.012)
      for(let n=0;n<8;n++){
       const b=n*2.4+t+m*.93,l=x+.46*Math.cos(b),v=z+.48*Math.sin(b)
       const k=H+.63+.28*Math.sin(3*b),rad=.28+.11*Math.sin(b*9)
       const tint=['#754228','#975337','#b66b3e','#705426'][(j+n+m)%4]
       const mid=pt(l,k,v)
       for(let q=0;q<5;q++){
        const angle=b+q*1.257,dx=Math.cos(angle)*rad,dz=Math.sin(angle)*rad
        const tip=pt(l+dx,k+.24*Math.cos(angle*4),v+dz)
        const fold=pt(l+dx*.52,k+.14,v+dz*.52)
        for(const side of [-1,1]){
         const sidePt=pt(l+dx*.55+side*dz*.38,k-.055,v+dz*.55-side*dx*.38)
         tri(mid,sidePt,fold,tint)
         tri(fold,sidePt,tip,tint)
        }
       }
      }
     }
    }
   }
   if(sage)yardTree(1.23,3.5,false)
   else{yardTree(W-1.08,3.66,false);yardTree(W+1.4,-3.3,true)}
   for(let a=.14;a<W;a+=.19){
    if(Math.abs(a-door)<1.05)continue
    const y=grade(a,fence)
    if(sage)band(a,y+.62,fence,.135,1.27,.08,wood)
    if(Math.floor(a*5)%3)continue
    const d=2.7+.32*Math.sin(a*3),base=grade(a,d)
    band(a,base+.018,d,.65,.04,2.26,'#667340')
    for(let n=0;n<3;n++){
     const R=.52-.09*n,H=base+.38+n*.28+.14*Math.cos(a*2)
     const leaf=t=>p(a+R*Math.cos(t),H,d+R*Math.sin(t))
     for(let k=0;k<8;k++){
      const l=leaf(k*Math.PI/4),q=leaf((k+1)*Math.PI/4)
      tri(q,l,p(a,H+.44,d),['#394e29','#506333','#687c42'][n])
      tri(l,q,p(a,H-.38,d),'#364829')
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'bonita-'+way,height,draw,blockedAt})
 }
}
