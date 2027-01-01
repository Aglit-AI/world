// Cedar south side. OSM contributors 826243019, 826243066. March 2025 street view
// 37.87898,-122.26526 facing 177 degrees. Rear bays, pitch and grades inferred.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 for(const garden of [false,true]){
  // Local origin is the NW corner of the main volume (not the projecting wing).
  const u=garden?2345:2318,v=garden?3177:3162
  const X=(i-frame.ox+u/4096)*frame.span,Z=(j-frame.oz+v/4096)*frame.span
  const angle=garden?.079:.062,c=Math.cos(angle),s=Math.sin(angle)
  const at=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[c*(x-X)-s*(z-Z),s*(x-X)+c*(z-Z)]
  const W=garden?11.7:8.4,D=garden?12.5:13.6,H=garden?3.35:4.45
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||!h.rim[0].length)continue
   const p=h.rim[0].map(([x,z])=>local(x,z))
   const a=p.map(q=>q[0]),b=p.map(q=>q[1])
   if(Math.abs(Math.min(...a))<1.8&&Math.abs(Math.max(...a)-W)<1.8&&
      Math.abs(Math.min(...b)+(garden?10:0))<2&&Math.abs(Math.max(...b)-D)<2)hits.push({cell,h})
  }
  if(hits.length!==1)continue
  const [{cell,h}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
     h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
     h.mappedPost||h.entryId||h.entry||h.rooms?.length||h.interior||h.interiorMap||
     h.doors?.length||h.front?.entrance!=null||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
  const walls=[],trim='#eee9da',slate='#46464c',wall=garden?'#e2dfd3':'#b9a58e'
  const door=garden?5:6.8
  function run(x,z,w,d){walls.push([x,z,w,d])}
  run(0,D,W,.18)
  run(0,0,.18,D)
  run(W,0,.18,D)
  if(garden){
   run(0,0,door-.58,.18)
   run(door+.58,0,.77,.18)
   run(6.35,-10,.18,10)
   run(W,-10,.18,10)
   run(6.35,-10,W-6.35,.18)
   run(.1,-8,.1,8)
   run(.1,-8,4.2,.1)
  }else{
   run(0,0,W,.18)
   run(W,0,.18,door-.6)
   run(W,door+.6,.18,D-door-.6)
   walls.splice(2,1)
  }
  function blockedAt(x,z){
   const [a,b]=local(x,z)
   if(!garden&&a>=1.9&&a<=6.1&&b>=-.86&&b<=0)return true
   if(garden&&a>=.38&&a<=4.12&&[-7,-4,-1.25].some(z=>Math.abs(z-b)<.3))return true
   if(garden?Math.abs(Math.abs(a-door)-.62)<.09&&b>=-1&&b<0:
      Math.abs(Math.abs(b-door)-.62)<.09&&a>W&&a<=W+1)return true
   return walls.some(([l,t,w,d])=>a>=l-.15&&a<=l+w+.15&&b>=t-.15&&b<=t+d+.15)
  }
  function draw(build,{box,ground,tri}){
   const Y=build.base
   function block(x,y,z,w,h,d,color){
    const [a,b]=at(x,z)
    box(a,Y+y,b,w,h,d,angle,color)
   }
   const pt=(x,y,z)=>{const [a,b]=at(x,z);return [a,Y+y,b]}
   const grade=(x,z)=>ground(...at(x,z))-Y
   const face=(a,b,c,d,color)=>{tri(a,b,c,color,true);tri(a,c,d,color,true)}
   for(const [x,z,w,d] of walls){
    if(d===.1||w===.1)continue
    const bottom=Math.min(-.2,grade(x,z)-.16,grade(x+w,z+d)-.16)
    block(x+w/2,(H+bottom)/2,z+d/2,w,H-bottom,d,wall)
    block(x+w/2,H-.12,z+d/2,w+.09,.22,d+.09,trim)
   }
   function pane(x,z,width,y=1.65,side=false){
    const panel=(offset,w,h,color)=>block(x,y,z,side?.12:w,h,side?w:.12,color)
    panel(0,width+.2,1.65,trim)
    block(x,y,z,side?.15:width,1.43,side?width:.15,'#536873')
    block(x,y,z,side?.19:.055,1.46,side?.055:.19,trim)
    block(x,y+.24,z,side?.19:width,.055,side?width:.19,trim)
   }
   function roof(x,z,w,d,rise,cross=false){
    const point=(a,b,y)=>cross?pt(x+b,y,z+a):pt(x+a,y,z+b)
    const width=cross?d:w,len=cross?w:d
    for(const end of [0,len]){
     const a=point(0,end,H),b=point(width,end,H),top=point(width/2,end,H+rise)
     if((end===0)!==cross)tri(a,top,b,wall,false)
     else tri(a,b,top,wall,false)
    }
    for(const edge of [-.22,width+.22]){
     const a=point(edge,-.24,H),b=point(edge,len+.24,H)
     const p=point(width/2,len+.24,H+rise+.12),q=point(width/2,-.24,H+rise+.12)
     if((edge<0)!==cross)face(a,b,p,q,slate)
     else face(q,p,b,a,'#505057')
    }
   }
   roof(0,0,W,D,garden?3.2:4.65,garden)
   if(garden){
    roof(6.35,-10,W-6.35,12,1.9)
    pane(1.65,0,1.45);pane(3.65,0,.82);pane(9,-10,1.5)
    for(const x of [.62,2.68])block(x,1.65,-.07,.45,1.65,.12,'#364738')
    for(const x of [1.7,4.3]){
     block(x,4.75,2.4,1.4,1.4,1.85,wall)
     block(x,5.48,2.4,1.65,.16,2.1,slate)
     pane(x,1.45,.85,4.72)
    }
    for(const z of [-8,-5,-2])pane(6.35,z,1.24,1.6,true)
   }else{
    block(4,1.57,-.33,3.95,3.25,.78,wall)
    block(4,3.23,-.33,4.1,.15,.88,trim)
    pane(4,-.74,2.05)
    block(7.55,4.6,.55,.96,9.5,.94,wall)
    block(7.55,9.3,.55,1.08,.22,1.04,trim)
    for(let n=0;n<6;n++)block(4.2,7.1+n*.095,-.045,.46,.055,.07,'#574c46')
   }
   for(const x of [1.6,W/2,W-1.6])pane(x,D+.18,1.25)
   for(const z of [2.4,5,9.1,11.3]){
    pane(0,z,1.1,1.7,true);pane(W+.18,z,1.1,1.7,true)
   }
   const entry=(a,y,b,w,h,d,color)=>garden?block(door+a,y,b,w,h,d,color):block(W-b,y,door+a,d,h,w,color)
   entry(0,(H+2.35)/2,0,1.25,H-2.35,.36,wall)
   for(const sign of [-1,1])entry(sign*.57,1.17,.15,.1,2.34,.55,trim)
   entry(0,1.17,.5,1.06,2.34,.09,'#604536')
   entry(0,1.65,.43,.65,.83,.05,'#40575b')
   // Inferred stoop. Fit the last tread to the local approach, including uphill lots.
   const approach=garden?grade(door,-1):grade(W+1,door)
   const rise=(.04-approach)/3
   for(let n=0;n<3;n++){
    const top=.04-n*rise,bottom=Math.min(top,approach)-.16
    entry(0,(top+bottom)/2,-.28-n*.3,1.32,top-bottom,.32,'#a69d90')
    for(const side of [-.62,.62]){
     entry(side,top+.42,-.28-n*.3,.045,.84,.045,'#47473d')
     entry(side,top+.84,-.28-n*.3,.07,.07,.32,'#554f44')
    }
   }
   function patch(x,z,w,d,color){
    const p=(a,b)=>pt(a,grade(a,b)+.045,b)
    face(p(x,z),p(x,z+d),p(x+w,z+d),p(x+w,z),color)
   }
   if(garden){
    patch(0,-10,6.2,9.9,'#778b46')
    patch(4.36,-10,1.28,9.4,'#b2aa99')
    for(let n=0;n<61;n++){
     const x=n<21?.1+n*.2:.1,z=n<21?-8:-8+(n-20)*.19
     block(x,grade(x,z)+.39,z,.09,.82,.09,trim)
    }
    for(const y of [.22,.61]){
     block(2.15,grade(2.15,-8)+y,-8,4.2,.065,.06,trim)
     block(.1,grade(.1,-4)+y,-4,.06,.065,8,trim)
    }
    for(const z of [-7,-4,-1.25])for(let n=0;n<14;n++){
     const x=.5+n*.26
     block(x,grade(x,z)+.26,z,.32,.5+.05*Math.sin(n),.46,n%3?'#475f29':'#576f32')
     block(x,grade(x,z)+.55,z,.12,.14,.13,n%2?'#9184bd':'#b9a1cc')
    }
   }else{
    patch(W+.25,-5,2.4,12,'#aaa59c')
    patch(.15,-3.5,7.95,2.5,'#685442')
    for(const x of [1,2.2,5.7,6.6,7.6]){
     const z=-2.1+.45*Math.sin(x*4),y=grade(x,z)
     for(let n=0;n<24;n++){
      const a=n*2.4,r=.34+.36*(n%5)/5
      tri(pt(x-.09,y,z),pt(x+.09,y,z+.08),pt(x+r*Math.cos(a),y+1.8-r*1.6,z+r*Math.sin(a)),n%3?'#68713b':'#823e44',false)
     }
    }
   }
  }
  replaceDefault(cell,h,{id:garden?'cedar-826243066':'cedar-826243019',height:H,draw,blockedAt})
 }
}
