// map-ref: usc-bovard-house
// USC Trojan Event Services, 2022 Fact Sheet, reviewed via sheet audit 2026-12-27.
// https://trojanevents.usc.edu/wp-content/uploads/2022/09/Fact-Sheet-PDF.pdf
// 1: p42 Trousdale centre, 38 ft / 254 px, +x south, +z inward. Orchestra p38.
// balcony-1 p39 has a rear centre split. balcony-2 p40 has no such split.
// 2025 House Diagrams 1–3 take precedence for bank layout. Upper stops inferred.
// Public assembly rooms only. USC fact sheet pp. 38–40, 42. Stage apron and
// lower stair starts are registered to the printed plan. The rise, returns,
// seating rake, aisle widths and finishes are estimates, not survey data.
import {buildCirculation} from '../../../maps/submaps/buildCirculation.js'
import {bovardFoot} from './uscBovardPlans.js'

export function house({part,plans,floor,base,obstacles}){
 const [main]=plans
 const red='#8d2837',wood='#743e29',gold='#c79854',trim='#e4c596',cream='#e7d5ad'
 const slab=(x,y,z,w,d)=>part(wood,x,y-.09,z,w,.18,d)
 const wall=(x,y,z,w,h,d,color=cream)=>part(color,x,y+h/2,z,w,h,d,true)
 const room=(f,name,x,z,w,d,kind='hall')=>f.rooms.push({name,x,z,w,d,kind,estimated:true})
 const levels=[0,5.58,9.68],sides=[-1,1],start=bovardFoot.across,run=4.65
 const turn=start+run,axis=bovardFoot.depth,back=8.35
 const height=13.45,landing=turn+.925,stop=start-.72
 const sheet=main.source.split('#')[0]
 const bend=x=>.009*x*x
 main.rooms=main.rooms.filter(r=>!r.planOnly)
 main.features=main.features.filter(p=>p.kind!=='stairs')
 for(const r of main.rooms)if(r.kind==='hall'&&r.closedBoundary?.id.endsWith('-stair'))delete r.closedBoundary
 for(const [i,f] of plans.entries()){
  f.y=levels[i];f.planOnly=false
  f.revision='usc-bovard-house-14'
  f.links=plans.filter((_,j)=>Math.abs(j-i)===1).map(other=>other.id)
  // USC 2022 https://trojanevents.usc.edu/wp-content/uploads/2022/09/Fact-Sheet-PDF.pdf
  // p42 paired passages (moderate confidence), pp39–40 balcony banks.
  // Upper passages, flush sills and casing sizes estimated (low confidence).
  // Keep the jambs on the solid side of the map opening on both faces.
  function portal(s,inner,outer,z,depth){
   const width=outer-inner,x=s*(inner+outer)/2
   f.doors.push([x,z,width,0])
   for(const edge of [inner-.05,outer+.05]){
    wall(s*edge,f.y,z,.1,2.7,depth+.12,wood)
    for(const face of sides){
     part(gold,s*edge,f.y+1.35,z+face*(depth/2+.068),.036,2.7,.016)
    }
   }
   part(wood,x,f.y+2.85,z,width+.2,.3,depth+.12)
   part(trim,x,f.y+3.04,z,width+.32,.08,depth+.16)
  }
  if(i){
   f.rooms=[]
   f.floorLabel=i===1?'First balcony':'Second balcony'
   room(f,'',-10.5,9.4,21,3.3)
   // The F1 ceiling in uscArrival already spans the cross lobby at
   // 5.40–5.58 m, including both wings. Reuse its top on balcony 1.
   if(i>1)slab(0,f.y,11.05,21,3.3)
   wall(0,f.y,9.48,11.6,3,.16)
   for(const s of sides){
    room(f,'',s>0?5.8:-start,5.42,start-5.8,3.98)
    if(i>1)slab(s*(start+5.8)/2,f.y,7.41,start-5.8,3.98)
    else{
     // The vestibule ceiling ends at 7.7 except at the stair recess.
     // Fill only the two strips beside that recess, up to the flight.
     const halfMouth=bovardFoot.width/2
     for(const [a,b] of [[5.42,axis-halfMouth],[axis+halfMouth,9.4]]){
      slab(s*(start+7.7)/2,f.y,(a+b)/2,start-7.7,b-a)
     }
    }
    wall(5.88*s,f.y,7.41,.16,3,3.98)
    wall(s*9.1,f.y,9.48,2.8,3,.16)
    wall(s*10.41,f.y,11.05,.18,3,3.3)
    // The return wall extends to 5.96, beyond the cross wall at 5.8.
    wall(s*5.88,f.y,9.48,.16,3,.16)
    portal(s,5.96,7.7,9.48,.16)
   }
  }
  const next=plans[i+1],prev=plans[i-1]
  for(const s of sides){
   const id='bovard-'+(s>0?'south':'north')
   if(prev){
    f.features.push({id:id+i,kind:'stairs',name:'Down to '+prev.floorLabel,x:s*stop,z:back,to:[prev.id],estimated:true})
    f.doors.push([s*start,back,0,1.72])
   }
   if(!next)continue
   const rise=(levels[i+1]-f.y)/2
   room(f,'',s>0?start:-turn-1.85,5.5,run+1.85,3.72,'stairs')
   f.features.push({id:id+(i+1),kind:'stairs',name:'Up to '+next.floorLabel,x:s*stop,z:axis,to:[next.id],estimated:true,
    flights:[{to:next.id,runs:[[s*start,axis,s*turn,axis,1.73,rise],[s*turn,back,s*start,back,1.73,rise]]}]})
   slab(s*landing,f.y+rise,7.36,1.85,3.76)
   wall(s*(start+run/2),f.y,7.37,run,2*rise,.17,wood)
   f.doors.push([s*start,axis,0,1.73])
  }
  // Side portals leave the control position behind the central rear wall.
  if(i)wall(0,f.y,12.61,10.8,3,.18,wood)
  for(const s of sides){
   wall(s*9.35,f.y,12.61,2.3,3,.18,wood)
   portal(s,5.4,8.2,12.61,.18)
  }
  const far=i?24.8:31.8
  room(f,'',-13.3,12.7,26.6,far-12.7)
  slab(0,f.y,(12.7+far)/2,26.6,far-12.7)
  if(i){
   wall(0,f.y,far-.09,26.6,1.05,.18,wood)
   part(gold,0,f.y+1.08,far-.09,26.6,.07,.22)
  }
  // Curved rows interrupted by radial and transverse public aisles.
  for(const s of [-1,0,1]){
   const cx=8.72*s,w=s?5.9:8.2
   const name=(s===0?'Center':s>0?'South':'North')
   for(const [label,z,n] of (i?[['Rows G–K',14.35,4],['Rows A–F',19.1,6]]:[['Orchestra',16.2,15]])){
    const pitch=i?.79:.86
    // Map travel searches within 2.2 m of a room centre. Label the public
    // approach, keeping the actual occupied bank in the furniture layer.
    const approach=i?(z<15?13.4:17.88+bend(cx)):z+7*pitch+bend(cx)
    room(f,name+' · '+label,cx-w/2,approach-.32,w,.64,'room')
    f.rooms.at(-1).source=sheet+'#page='+(38+i)
    for(let j=0;j<n;j++){
     if(!i&&j===7)continue
     const split=i===1&&!s&&j<4&&z<15
     const count=s?9:12
     for(let k=0;k<count;k++){
      if(split&&(k===5||k===6))continue
      const x=cx+w*((k+.5)/count-.5),a=z+j*pitch+bend(x)
      part(red,x,f.y+.47,a,w/count-.035,.16,.49)
      part(red,x,f.y+.79,a-.26,w/count-.03,.7,.11)
      // Seat back starts at a-.315 and cushion ends at a+.245.
      // Carry the curved row through the collision and guide obstacle lists.
      wall(x,f.y,a-.035,w/count-.04,.50,.55,wood)
      f.furniture.push([x,a-.035,w/count-.03,.56])
     }
    }
   }
  }
 }
 for(const s of sides){
  wall(14.65*s,0,7.36,.18,height,3.94)
  wall(10.27*s,0,5.42,8.8,height,.16)
  wall((turn+.925)*s,0,9.31,1.85,height,.15)
  wall(13.24*s,0,22.25,.12,height,19.1)
  wall(11.9*s,0,12.76,2.8,height,.12)
  for(let j=0;j<5;j++){
   const z=14.6+3.7*j
   part(trim,s*13.05,6.6,z,.3,13.2,.43)
   part(gold,s*12.94,12.65,z,.43,.4,.69)
  }
  wall(s*10.55,0,31.7,5.5,height,.2,wood)
  for(let j=0;j<7;j++)part(j%2?red:'#681b2e',s*(6.55+.23*j),5,31.61,.25,10,.36)
 }
 part(cream,0,height,22.25,26.6,.2,19.1)
 part(trim,0,10.5,31.72,15.6,1,.45)
 part(wood,0,.35,32.6,15.6,.7,1.6,true)
 wall(0,0,33.4,15.6,10,.22,'#37202a')
 wall(0,0,31.68,15.6,.82,.2,wood)
 const circulation=buildCirculation(plans,{slab,wall,covered:(f,r)=>r.kind!=='stairs'})
 function at(x,z,feet){
  const dy=feet-base
  const y=circulation.surface(x,z,dy)
  if(y!=null)return y
  if(Math.abs(x)>=turn&&z>=5.45&&z<=9.3)return dy>5.58?7.63:2.79
  return dy>7.63?9.68:dy>2.79?5.58:0
 }
 const deck=feet=>plans[feet-base>7.63?2:feet-base>2.79?1:0]
 const within=(x,z)=>plans.some(f=>f.rooms.some(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d))
 // Continue the guide around the divider instead of stopping at the pin.
 // On a flight, feet select the connected pair even after the map flips.
 function stairGuide(site,goal,end,points,feet){
  const target=plans.findIndex(f=>f.id===goal.floor)
  if(target<0)return
  const x=Math.abs(site.x),z=site.z
  const on=x>=start&&z>=5.5&&z<=9.22
  const current=plans.findIndex(f=>f.id===site.id)
  if(!on&&(!end?.next||!points.length))return
  // At the middle deck the return belongs to the lower pair, the
  // outbound run to the upper pair. Resolve exact-height seams by lane.
  const lower=feet-base<levels[1]+(z>7.37 ? .25 : -.25)
  const pair=on?(lower?0:1):Math.min(current,plans.findIndex(f=>f.id===end.next))
  if(pair<0||pair>1)return
  const up=target>pair
  // The generic breadth-first guide picks the first stair on both sides.
  // In a branch continue via its own portal, keeping clear of the piers.
  const branch=!on&&x>=5.8&&x<start&&z>=4.78&&z<9.4
  const lobby=!on&&x>=4.4&&x<=10.5&&z>=9.4&&z<=12.7
  const s=Math.sign(on||branch||lobby?site.x:end.x)
  const path=[[s*stop,axis],[s*landing,axis],[s*landing,back],[s*stop,back]]
  if(!up)path.reverse()
  if(on){
   points.splice(0,points.length,[site.x,z])
   // Stay on the current side until the entire player clears the rail.
   const leg=x>=turn+.42?1:(Math.abs(z-path[0][1])<Math.abs(z-path[3][1])?0:2)
   points.push(...path.slice(leg+1))
  }else{
   if(branch||lobby){
    points.splice(0,points.length,[site.x,z])
    if(lobby)points.push([site.x,11.05],[s*6.75,11.05])
    else points.push([s*6.75,z])
    points.push([s*6.75,path[0][1]])
   }
   points.push(...path)
  }
  return {up,id:plans[pair+(up?1:0)].id}
 }
 return {circulation,at,deck,within,stairGuide}
}
