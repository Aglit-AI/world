// College Crescent, McMaster University. North elevations from Google Street View:
// https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.26008,-79.92075&heading=165
// https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.26007,-79.91933&heading=203
// https://www.google.com/maps/@43.25975,-79.92015,18z/data=!3m1!1e3
// Rear bays, service roofs and IAHS vestibule estimated. No confirmed garage on either site.
import {installed,replaceDefault} from '../outline.js'

const sites=[
  {id:'mcmaster-iahs',bounds:[-122,-25,117,188],height:15.6,entry:[-36,122],
   trees:[[-108,115],[-98,115],[-90,115],[-82,115],[-74,115],[-65,115],[-55,114],[-19,141],[-64,169],[-91,163],[-110,171]]},
  {id:'mcmaster-psychology',bounds:[-4,51,112,173],height:17,entry:[21,112],
   trees:[[34,117],[40,119],[46,119],[30,114],[6,109],[-10,125],[-10,140],[-8,158],[51,151],[52,165]]}
]
function edgesOf(ring){
  const edges=[]
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],w=Math.hypot(u-x,v-z)
    if(w>.001)edges.push({x,z,u,v,w,c:(u-x)/w,s:(v-z)/w})
  }
  return edges
}
// Split the two concave outlines into horizontal strips at every change of slope.
function deck(edges,y,tri){
  const rows=[...new Set(edges.map(e=>e.z))].sort((a,b)=>a-b)
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i],mid=(a+b)/2
    const cuts=edges.filter(e=>(e.z>mid)!==(e.v>mid))
      .map(e=>z=>e.x+(z-e.z)*(e.u-e.x)/(e.v-e.z)).sort((l,r)=>l(mid)-r(mid))
    for(let j=1;j<cuts.length;j+=2){
      const l=cuts[j-1],r=cuts[j],A=[l(a),y,a],B=[l(b),y,b],C=[r(b),y,b],D=[r(a),y,a]
      if(r(b)-l(b)>.00001)tri(A,B,C,'#898880')
      if(r(a)-l(a)>.00001)tri(A,C,D,'#898880')
    }
  }
}
function shell(h,site,X,Z,psych){
  const ring=h.rim[0].slice()
  if(edgesOf(ring).reduce((a,e)=>a+e.x*e.v-e.z*e.u,0)<0)ring.reverse()
  const edges=edgesOf(ring)
  const front=edges.find(e=>e.w>6&&e.c>.25&&Math.hypot(e.x+e.c*e.w/2-X-site.entry[0],e.z+e.s*e.w/2-Z-site.entry[1])<3)
  if(!front)return
  const recess=psych?3.4:1.65,opening=psych?7:4.2
  const posts=psych?[-4.1,4.1]:[]
  function blockedAt(x,z){
    const {x:a,z:b,c,s,w}=front
    const along=(x-a)*c+(z-b)*s-w/2,out=(x-a)*s-(z-b)*c
    if(posts.some(t=>Math.hypot(along-t,out-2.4)<.34))return true
    if(Math.abs(along)<opening/2&&out>=-recess+.12&&out<.6)return false
    let inside=false
    for(const e of edges)if((e.z>z)!==(e.v>z)&&x<e.x+(z-e.z)*(e.u-e.x)/(e.v-e.z))inside=!inside
    return inside
  }
  function draw(b,{box,tri,ground=()=>b.base,signs}){
    const H=b.eave-b.base,step=H/4,metal='#494c4d',stone=psych?'#b6aea0':'#d8ccaf'
    deck(edges,b.eave,tri)
    for(const e of edges){
      const {x,z,c,s,w}=e,mid=w/2,yaw=-Math.atan2(s,c)
      const put=(a,y,l,t,color,out=0,d=.12)=>box(x+c*a+s*out,b.base+y,z+s*a-c*out,l,t,d,yaw,color)
      const brick=psych&&(w<6||Math.abs(s)>.95),wall=brick?'#965845':stone
      const bottom=Math.min(-.35,ground(x,z)-b.base-.2,ground(e.u,e.v)-b.base-.2)
      const panel=(a,len,lo,hi)=>put(a,(lo+hi)/2,len+.015,hi-lo,wall,-.17,.34)
      if(e===front){
        const wing=(w-opening)/2
        panel(wing/2,wing,bottom,3.2)
        panel(w-wing/2,wing,bottom,3.2)
        panel(mid,w,3.2,H)
        const grade=ground(x+c*mid,z+s*mid)-b.base
        for(const side of [-1,1]){
          put(mid+side*opening/2,1.6+bottom/2,.16,3.2-bottom,metal,-recess/2,recess)
          put(mid+side*(opening/4+.5),1.55+grade/2,opening/2-1,3.1-grade,'#354749',-recess)
          put(mid+side,1.25+grade/2,.08,2.5-grade,metal,-recess+.08)
        }
        put(mid,1.5+bottom/2,opening,3-bottom,'#252b2b',-recess-.2)
        put(mid,2.88,opening,.55,metal,-recess)
        put(mid,3.22,w,.36,psych?'#736a5a':'#a79e8b',1.38,3)
        put(mid,3.08,opening,.12,stone,-recess/2,recess)
        for(const t of posts)put(mid+t,(3+bottom)/2,.46,3-bottom,stone,2.4,.46)
        signs?.push({name:psych?'Psychology Building':'Institute for Applied Health Sciences',engraved:true,
          theme:{tint:'#532e35'},plaque:b.base+3.53,letterHeight:.24,projection:2.93,
          front:{a:x+c*mid,c:z+s*mid,nx:s,nz:-c,l:w-.3}})
      }else panel(mid,w,bottom,H)
      put(mid,H+.16,w+.04,.33,'#928877',-.09,.23)
      put(mid,H+.36,w+.08,.08,metal,-.08,.29)
      if(w<2.8)continue
      const count=Math.max(1,Math.round(w/(psych?2.7:3.85))),pitch=w/count
      if(!psych)put(mid,H-.55,w,1.06,'#afa382',.04)
      for(let k=0;k<count;k++){
        const a=pitch*(k+.5)
        if(psych&&!brick)put(k*pitch,H/2,.16,H,'#8f887e',.09,.21)
        for(let f=e===front?1:0;f<4;f++){
          if(brick&&(k===0||k===count-1||f===0))continue
          const y=step*(f+.51),l=pitch*(!psych&&f===3?.96:psych?.64:k%5===2?.48:.72)
          put(a,y,l,1.84,metal,.038,.09)
          put(a,y,l-.16,1.65,(k+f)%4?'#415762':'#566975',.094,.036)
          put(a,y-.94,l+.12,.1,'#99948a',.105,.24)
          if(l>2.2)put(a,y,.055,1.7,metal,.13,.05)
        }
      }
    }
    const rooftop=(x,z,w,d,h)=>box(X+x,b.eave+h/2,Z+z,w,h,d,0,'#afa99c')
    if(psych){rooftop(18,155,21,19,2.8);rooftop(9,127,12,13,1.4)}
    else{rooftop(-37,161,14,26,1.5);rooftop(-77,134,5,17,1.2)}
    const strip=(x,z,w,d,col)=>box(X+x,ground(X+x,Z+z)+.026,Z+z,w,.044,d,0,col)
    if(psych){
      strip(39,117,20,14,'#819455')
      strip(21,107,4,8,'#bfb6a5')
      for(const [x,z] of [[34,117],[40,119],[46,119]])strip(x,z,2.6,2.4,'#76604b')
    }else{
      strip(-82,116,60,6,'#809654')
      strip(-82,111.8,61,2.2,'#c2b9a7')
      strip(-84,160,53,13,'#74894a')
      strip(-83,152,54,1.9,'#c4bba8')
    }
  }
  return {id:site.id,height:site.height,draw,blockedAt}
}
export function apply(data,frame,key,i,j){
  if(i!==4554||j!==6004)return
  const [X,Z]=frame.position(43.260956,-79.9198168)
  for(const [n,site] of sites.entries()){
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length<20)continue
      const x=h.rim[0].map(p=>p[0]-X),z=h.rim[0].map(p=>p[1]-Z)
      if([Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z)]
        .every((a,k)=>Math.abs(a-site.bounds[k])<2.5))hits.push([cell,h])
    }
    if(hits.length!==1)continue
    const [cell,h]=hits[0]
    if(installed(h)||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
      ['reserved','residence','reconstruction','hidden','lift','tiered','part','planOnly','model','profile',
       'draw','edited','reviewedShell','surveyHeight','colonnade','mappedCanopy','mappedPost','entryId'].some(k=>h[k]))continue
    const spec=shell(h,site,X,Z,n===1)
    if(!spec)continue
    replaceDefault(cell,h,spec)
    for(const [u,v] of site.trees){
      const x=X+u,z=Z+v,plot=data.cells.get(Math.floor(x/128)+','+Math.floor(z/128))
      if(plot?.trees&&!plot.trees.some(([a,b])=>Math.hypot(a-x,b-z)<3.7))plot.trees.push([x,z,'street'])
    }
  }
}
