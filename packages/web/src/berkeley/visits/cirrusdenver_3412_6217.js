// Cirrus, 1590 Grove. OpenStreetMap contributors, way 778402469.
// UDR Cirrus exterior photos 2022 BDG-21 and 2025 droneBDG-03,
// Lord Aeck Sargent Cirrus TheGrove section. Fitted proportions only.
// Preserve the continuous base ring until the upper courts are surveyed.
import {preserved} from '../handmade.js'
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js'

const outline=[[491,3705],[698,3704],[698,3748],[669,3748],[669,3791],[543,3943],[491,3943]]
const pale='#e1dfd9',iron='#363940',aluminium='#b9c4c9',shadow='#212c36'
export function apply(data,frame,key,i,j){
  if(i!==3412||j!==6217)return
  const expected=outline.map(([x,z])=>[(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span])
  const matches=new Map()
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.rim?.length!==1||b.rim[0].length!==7)continue
    const r=b.rim[0]
    const start=r.findIndex(([x,z])=>Math.hypot(x-expected[0][0],z-expected[0][1])<.12)
    if(start>=0&&expected.every(([x,z],n)=>{
      const [u,v]=r[(start+n)%7]
      return Math.hypot(u-x,v-z)<.12
    }))matches.set(b,start)
  }
  if(matches.size!==1)return
  const [[b,start]]=matches
  if(preserved(b)||b.authored||b.campusArt||b.profile||b.model||b.reviewedShell||b.edited||
     b.measured||b.heritage||b.part||b.tiered||b.lift||b.residence||b.entry||b.entryId||
     b.anchor||b.front?.entrance!=null||b.arrivalDoor||b.mappedEntry||b.outlets?.length||b.doors?.length||b.height!==26)return
  // Preserve the stock street elevations on Grove and 16th, including
  // their entrance logic. Own only the recessed east end and ramp side.
  b.campusArt={id:'cirrusdenver',streetEdges:new Set([1,2,3,4].map(n=>(start+n)%7)),
    wall(h,k){if(!k.courtyard)front(k,(k.i-start+7)%7)}}
}

function front(k,side){
  const {x,z,u,v,l,base,wall,ground,tri}=k
  const dx=(u-x)/l,dz=(v-z)/l,{band}=surface(x,z,dx,dz,k)
  const H=wall-base,level=H/7,deck=2*level
  const ramp=side===4
  const point=(s,y,d)=>[x+dx*s+dz*d,base+y,z+dz*s-dx*d]
  const put=(s,y,d,w,h,t,c,role)=>band(s,base+y,d,w,h,t,c,role)
  const panel=(a,b,lo,hi,d,t,c)=>put((a+b)/2,(lo+hi)/2,d,b-a,hi-lo,t,c)
  // Follow the slope at the toe. End each course at the actual corner,
  // leaving the existing walk, vegetation and road clearance untouched.
  const n=Math.ceil(l/1.5)
  for(let i=0;i<n;i++){
    const s=(i+.5)*l/n
    const foot=ground(x+s*dx,z+s*dz)-base-.38
    if(foot<.38)panel(i*l/n,(i+1)*l/n,foot,.38,.055,.14,'#898886')
  }
  const seam=ramp?l*.46:0
  if(ramp){
    // Facing the ramp, the east court sits above the blue screen.
    // Facets are an interpretation of the cool, folded colour fields.
    const count=Math.ceil(seam/3.8)
    const colors=['#326980','#447e91','#679ca3','#97bdba','#285271','#447592']
    for(let j=0;j<count;j++){
      const a=j*seam/count,b=(j+1)*seam/count
      for(let row=0;row<3;row++){
        const lo=.38+row*(deck-.62)/3,hi=.38+(row+1)*(deck-.62)/3
        const A=point(a,lo,.095),B=point(b,lo,.095),C=point(b,hi,.095),D=point(a,hi,.095)
        const fold=point((a+b)/2,(lo+hi)/2,.148)
        const tint=(j+row*2)%6
        tri(D,C,fold,colors[tint]);tri(C,B,fold,colors[(tint+2)%6])
        tri(B,A,fold,colors[(tint+4)%6]);tri(A,D,fold,colors[(tint+1)%6])
      }
    }
    panel(seam,l,.38,deck-.24,.05,.12,iron)
    for(const y of [level*.54,level*1.54]){
      panel(seam+.5,l-.5,y-.76,y+.76,.135,.08,shadow)
      for(let j=-3;j<=3;j++)panel(seam+.5,l-.5,y+j*.21-.025,y+j*.21+.025,.215,.14,'#53585c')
    }
    for(let j=0;j<=6;j++)put(seam+.22+(l-seam-.44)*j/6,deck/2,.22,.32,deck,.24,'#666668')
    panel(0,l,deck-.24,deck,.13,.32,aluminium)
  }
  // Cut individual panes through the deferred district wall. Keep the
  // shared glazing path and avoid a backing sheet across the apertures.
  const spans=Math.max(2,Math.round(l/(ramp?4.5:3.8))),pitch=l/spans
  for(let j=0;j<spans;j++){
    const s=(j+.5)*pitch,stack=side===1&&j===0||side===3&&j===spans-1
    const dark=side===1&&j>=spans/2||side===3&&j<2||ramp&&s<seam*.38
    const from=ramp?2:0
    panel(j*pitch,(j+1)*pitch,from?deck:.38,H-.19,.024,.064,dark?iron:pale)
    for(let f=from;f<7;f++){
      const sill=(f+.24)*level,head=(f+.86)*level,w=pitch*(stack ? .74 : j%3===1 ? .44 : .62)
      put(s,(head+sill)/2,.07,w,head-sill,.048,'#77929b','pane')
      for(const a of [-.5,.14,.5])put(s+a*w,(head+sill)/2,.071,.074,head-sill,.16,aluminium,'windowFrame')
      for(const y of [sill,head])put(s,y,.085,w+.12,.092,.2,aluminium,'windowFrame')
      if(stack&&f>=2){
        const floor=f*level+.08
        put(s,floor,.49,pitch-.12,.16,1.04,'#b9b8b6')
        put(s,floor+1.08,1,pitch-.15,.08,.08,iron)
        for(let m=0;m<=14;m++)put(s+(pitch-.25)*(m/14-.5),floor+.57,1,.035,.98,.045,iron)
        for(const sign of [-1,1])put(s+sign*(pitch/2-.12),floor+.57,.51,.06,1,.98,iron)
      }
    }
  }
  panel(0,l,H-.19,H,.064,.22,iron)
}
