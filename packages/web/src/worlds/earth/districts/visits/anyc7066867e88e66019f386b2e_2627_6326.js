// Cedar Street, south side. OSM centres and March 2025 street views.
// Heights, concealed openings, stair rises and planting depths inferred.
import {installed,replaceDefault} from '../outline.js'
const sites=[
 [826242993,37.878930,-122.263573,5.95,'#e2d6b6'],
 [826242998,37.878924,-122.263926,7.45,'#ac9d91'],
 [826242999,37.878947,-122.263698,7.55,'#cc8069']
]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 for(const [id,lat,lon,H,paint] of sites){
  const [cx,cz]=frame.position(lat,lon),hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const p=h.rim?.[0]
   if(!p?.length)continue
   const mid=a=>(Math.min(...a)+Math.max(...a))/2
   if(Math.hypot(mid(p.map(v=>v[0]))-cx,mid(p.map(v=>v[1]))-cz)<2.3)hits.push({cell,h,p})
  }
  if(hits.length!==1)continue
  const [{cell,h,p}]=hits
  if(installed(h)||h.rim.length!==1||(h.detailTier??4)!==4||(h.coverageTier??4)!==4||
   'hidden lift tiered part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId entry interior interiorMap residence heritage reconstruction'.split(' ').some(k=>h[k])||h.rooms?.length||h.doors?.length||h.front?.entrance!=null)continue
  const villa=id===826242993,edges=[]
  for(let n=0;n<p.length;n++){
   let [x,z]=p[n],[u,v]=p[(n+1)%p.length]
   const w=Math.hypot(u-x,v-z)
   if(w<.05)continue
   if(u<x){[x,u]=[u,x];[z,v]=[v,z]}
   const a=(u-x)/w,b=(v-z)/w
   edges.push({w,a,b,x,z,at:(s,d)=>[x+s*a+d*b,z+s*b-d*a]})
  }
  const front=edges.filter(e=>e.a>.9&&e.z<cz-3).sort((a,b)=>b.w-a.w)[0]
  if(!front||front.w<4.2||front.w>16)continue
  // The tiled garage wing projects beyond the eastern entrance.
  const entry=villa?edges.find(e=>e!==front&&e.a>.92&&e.x>cx-1.4&&e.z<cz-4&&e.w>2.65):front
  if(!entry)continue
  const D=entry.w*(villa?.69:.68),door=1.14
  const tree=entry.at(entry.w*(villa?.25:.17),villa?4.1:2.75)
  function blockedAt(x,z){
   if(Math.hypot(x-tree[0],z-tree[1])<.16)return true
   return edges.some(e=>{
    const s=(x-e.x)*e.a+(z-e.z)*e.b,d=(x-e.x)*e.b-(z-e.z)*e.a
    if(e===entry&&Math.abs(s-D)<door/2)return d<0&&d>-.68&&Math.abs(s-D)>.49
    return s>=-.06&&s<=e.w+.06&&Math.abs(d)<.115
   })
  }
  function draw(b,{box,ground,tri,T}){
   const B=b.base,trim=villa?'#743b2e':'#f1e8d7',tile='#904e38'
   for(const [l,m,n] of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[])){
    const top=k=>[p[k][0],b.eave,p[k][1]]
    tri(top(l),top(n),top(m),'#a09d96',true)
   }
   for(const e of edges){
    const {at,w}=e,f=e===front,yaw=Math.atan2(-e.b,e.a)
    const out=(e.x-cx)*e.b-(e.z-cz)*e.a>0?1:-1
    function slab(s,y,width,height,color,d=0,depth=.12){
     if(width<=0||height<=0)return
     const [x,z]=at(s,d*out)
     box(x,B+y,z,width,height,depth,yaw,color)
    }
    const wall=(l,r,lo,hi)=>slab((l+r)/2,(lo+hi)/2,r-l,hi-lo,paint,0,.2)
    const rise=villa?1.58:.58
    if(e===entry){
     wall(0,D-door/2,-1,H);wall(D+door/2,w,-1,H)
     wall(D-door/2,D+door/2,-1,rise);wall(D-door/2,D+door/2,rise+2.22,H)
     for(const k of [-1,1])slab(D+k*.56,rise+1.1,.1,2.2,paint,-.31,.67)
     slab(D,rise+2.17,1.14,.1,paint,-.31,.66)
     slab(D,rise-.06,1.14,.12,'#907660',-.31,.66)
     slab(D,rise+1.07,.99,2.14,'#4c3832',-.69,.07)
     slab(D,rise+1.55,.71,.76,'#536068',-.64,.04)
    }else wall(0,w,-1,H)
    slab(w/2,H+.09,w+.05,.2,paint,0,.22)
    slab(w/2,H+.2,w+.08,.05,'#aba193',0,.25)
    function window(s,y,width,arch=false){
     slab(s,y,width,1.46,trim,.105,.095)
     slab(s,y,width-.14,1.32,'#42515a',.16,.035)
     for(const k of width>2?[-.29,0,.29]:[0])slab(s+k*width,y,.05,1.34,trim,.19,.04)
     slab(s,y+.38,width,.045,trim,.19,.045)
     slab(s,y-.75,width+.15,.085,trim,.17,.21)
     if(arch)for(let k=0;k<18;k++){
      const point=(j,r)=>{const t=Math.PI*j/18,[x,z]=at(s+Math.cos(t)*r,.115);return [x,B+y+.78+r*Math.sin(t),z]}
      const r=width/2
      tri(point(k,r),point(k+1,r),point(k,r+.05),'#895f52',true)
      tri(point(k+1,r+.05),point(k,r+.05),point(k+1,r),'#895f52',true)
     }
    }
    if(!f&&e!==entry){
     const count=Math.floor(w/3.55)
     for(let k=0;k<count;k++)for(const y of [1.72,H-2.04])window((k+.5)*w/count,y,1.16)
     continue
    }
    if(villa&&f){
     for(const t of [.25,.75]){
      slab(w*t,1.12,w*.45,2.35,'#67302c',.11)
      for(let n=1;n<6;n++)slab(w*t,n*.38,w*.439,.023,'#472625',.18,.035)
     }
     window(w*.5,4.03,w*.52)
     for(let n=0;n<11;n++){
      const d=.23+.33*n
      slab(w/2,ground(...at(w/2,d))-B,w*.98,.065,'#aaa59b',d,.34)
     }
     slab(w*.1,H+.3,.54,1.6,'#d6c9b4',-1,.62)
    }else if(villa){
     window(w*.265,4.03,w*.42)
    }else{
     for(const t of [.14,.4,.9]){
      const width=Math.min(1.34,w*.18)
      window(w*t,H-2.18,width,true)
      if(Math.abs(w*t-D)>width/2+.66)window(w*t,1.88,width)
     }
     slab(D,H-.71,1.48,2.12,paint,.055,.075)
     window(D,H-2.18,1.02,true)
    }
    const span=villa?w+.38:1.79
    for(let n=0;n<9;n++){
     const s=villa?w/2:D,d=(villa?-.99:.12)+n*.148,y=(villa?H+.54:rise+2.68)-n*.057
     slab(s,y,span,.115,tile,d,.17)
     for(let k=0;k<span/.22;k++)slab(s-span/2+.1+k*.22,y+.065,.082,.057,'#af6749',d,.165)
    }
    if(e!==entry)continue
    const steps=villa?9:4
    for(let n=0;n<steps;n++){
     const d=.25+n*.29,y=rise+(ground(...at(D,steps*.29))-B-rise)*n/steps
     const bottom=Math.min(y-.13,ground(...at(D,d))-B-.1)
     slab(D,(bottom+y)/2,1.55,y-bottom,'#94796a',d,.3)
     for(const k of [-1,1]){
      slab(D+k*.75,y+.41,.04,.85,'#453d39',d,.04)
      slab(D+k*.75,y+.84,.055,.05,'#453d39',d,.32)
     }
    }
    for(let n=0;n<(villa?22:12);n++){
     const d=.25+n*.31
     for(const [s,width,color] of [[D,1.58,'#b6afa4'],[w*.23,w*.45,'#748047'],[w*.92,w*.13,'#6e783e']]){
      if(s===D&&d<steps*.29)continue
      slab(s,ground(...at(s,d))-B,.08+width,.065,color,d,.32)
     }
    }
    // Evergreen yard trees. Preserve street trees and the shared sidewalk.
    const [tx,tz]=tree,ty=ground(tx,tz),scale=villa?1.1:id===826242998?.81:.69
    const pt=(x,y,z)=>[tx+x*scale,ty+y*scale,tz+z*scale]
    function limb(a,b,r,s){
     const v=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
     const u=new T.Vector3(1,0,0).cross(v).normalize(),w=v.clone().cross(u)
     const rim=(p,t,j)=>p.map((x,i)=>x+t*scale*(u.getComponent(i)*Math.cos(j)+w.getComponent(i)*Math.sin(j)))
     for(let i=0;i<6;i++){
      const j=i*Math.PI/3,k=(i+1)*Math.PI/3,color=i<3?'#6d5945':'#574638'
      tri(rim(a,r,j),rim(a,r,k),rim(b,s,j),color,true)
      tri(rim(b,s,j),rim(a,r,k),rim(b,s,k),color,true)
     }
    }
    const root=pt(0,.22,0),fork=pt(.13,1.43,.04)
    limb(pt(0,-.14,0),root,.29,.135)
    limb(root,fork,.135,.1)
    for(let j=0;j<6;j++){
     const a=j*2.4+id%7,h=1.72+j*.37
     const end=(r,y,t=a)=>pt(.13+r*Math.cos(t),y,.04+r*Math.sin(t))
     const elbow=end(.48,h),tip=end(1.08-j*.076,h+.67,a+.18)
     limb(fork,elbow,.083,.052)
     limb(elbow,tip,.053,.024)
     for(const sign of [-1,1]){
      const t=a+sign*.55,q=end(1.32-j*.1,h+.99,t)
      limb(tip,q,.025,.009)
      for(let k=0;k<14;k++){
       const angle=t+k*2.4,r=.26+.095*(k%5)
       const leaf=(l,y,d)=>[q[0]+l*Math.cos(angle)-d*Math.sin(angle),q[1]+y,q[2]+l*Math.sin(angle)+d*Math.cos(angle)]
       const mid=leaf(r*.56,.15,0),last=leaf(r,.06+.12*(k%4),0)
       for(const side of [-1,1]){
        const wing=leaf(r*.47,.08,.18*side)
        tri(q,wing,mid,'#435730',true)
        tri(wing,last,mid,['#657841','#526735','#768548'][k%3],true)
       }
      }
     }
    }
    for(let n=0;n<16;n++){
     const [x,z]=at(w*(villa?.25:.12)+.4*Math.sin(n*4),1+n*.15),y=ground(x,z)
     for(let k=0;k<11;k++){
      const a=k*2.4,u=Math.cos(a),v=Math.sin(a),r=.24+.11*(k%3)
      tri([x-.07*v,y,z+.07*u],[x+.07*v,y,z-.07*u],[x+r*u,y+.25+.09*(k%4),z+r*v],['#405730','#738644','#597235'][k%3],true)
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'cedar-'+id,height:H,draw,blockedAt})
 }
}
