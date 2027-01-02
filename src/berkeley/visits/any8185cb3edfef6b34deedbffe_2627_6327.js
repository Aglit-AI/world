// Regent at Parker. OSM contributors (ODbL), March 2025 Street View,
// satellite 37.86356,-122.25803. Side/rear fenestration, heights,
// stair rise, planting species and recess depths are estimates.
import {installed,replaceDefault} from "../outline.js"

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  for(const [id,points] of [
    [1206562377,[[3739,2695],[3737,2666],[3645,2672],[3647,2701]]],
    [819914953,[[3736,2660],[3734,2632],[3682,2636],[3684,2664]]]
  ]){
    const anchors=points.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span])
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses)
      if(h.rim?.length===1&&anchors.every(([x,z])=>h.rim[0].some(([a,b])=>Math.hypot(a-x,b-z)<1.45)))hits.push({cell,h})
    if(hits.length!==1)continue
    const [{cell,h}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
       h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
       h.entryId||h.entry||h.doors?.length||h.physicsDoors?.length||h.arrivalDoor||h.front?.entrance!=null||
       h.claimed||h.reserved||h.reconstruction||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const old=id===1206562377,H=old?11.5:11.9
    const [[x,z],[a,b],[u,v]]=anchors
    const W=Math.hypot(a-x,b-z),D=Math.hypot(u-a,v-b),c=(a-x)/W,s=(b-z)/W
    const yaw=-Math.atan2(s,c),m=W/2,door=old?2:2.65
    const pos=(t,d)=>[x+c*t-s*d,z+s*t+c*d]
    function blockedAt(X,Z){
      const t=(X-x)*c+(Z-z)*s,d=(Z-z)*c-(X-x)*s
      if(t<-.1||t>W+.1)return false
      if(old&&Math.abs(d-2.4)<.14&&Math.abs(t-m)>.86)return true
      if(!old&&d>0&&d<3.8&&Math.abs(Math.abs(t-door)-.82)<.08)return true
      if(d>.1||d< -D-.1)return false
      if(Math.abs(t-door)<.67&&d> -2)return false
      if(!old&&t>3.5&&t<6.3&&d> -3)return false
      return true
    }
    // Inferred sections from the window rows and entry setbacks above.
    // Local metres across the facade and inward. No surveyed unit plans,
    // lift or basement evidence. Keep the private thresholds closed.
    const levels=old?[0,3.74,7.48]:[0,2.45,5.58,8.71]
    const left=door-.81,right=door+.81
    const stair=W-3.05,front=old?3.2:4.2,end=front+4.5
    const plans=levels.map((floor,index)=>{
      const garage=!old&&!index
      const rooms=[]
      function room(use,l,r,start,finish){
        rooms.push({use,l,r,start,finish})
      }
      room("hall",left,right,garage?3:old&&!index?1.97:old ? .2 : 1.4,D-.2)
      room("landing",right,W-.2,garage?3.1:front-1.45,front)
      room("passage",right,stair,front,end)
      room("service",right+2.1,W-.2,end+.35,end+2.65)
      room("stairs",stair,W-.2,front,end)
      room("bathroom",right,right+2.1,end+.35,end+2.65)
      room(garage?"garage":"front room",right,W-.2,garage||old?0.2:1.4,front-1.45)
      const back=end+2.65
      const bays=Math.max(1,Math.round((D-back)/4.6))
      for(let k=0;k<bays;k++){
        const a=back+(D-back)*k/bays,b=back+(D-back)*(k+1)/bays
        room(garage?"storage":"room",right,W-.2,a,b)
      }
      const ceiling=levels[index+1]??H
      const partitions=[],doors=[],glazingLines=[]
      function wall(x,depth,w,d){
        partitions.push([x,0,-depth,w,ceiling-floor-.16,d])
      }
      for(const {use,l,r,start:a,finish:b} of rooms){
        if(use==="hall")wall(l,(a+b)/2,.1,b-a)
        if(!["front room","bathroom","storage","room"].includes(use))continue
        wall(l,(a+b+1.2)/2,.11,b-a-1.2)
        wall((l+r)/2,b,r-l,.11)
        doors.push([l,-a-.6,0,1])
        if(use==="bathroom"){
          wall((l+r)/2,a,r-l,.11)
          wall(r,(a+b)/2,.11,b-a)
        }
      }
      if(!garage)for(let p=2;p<D-1;p+=3.65)
        for(const edge of [0,W])glazingLines.push([edge,-p-.65,edge,-p+.65])
      const map={
        id:String(index+1),building:"regent-"+id,floorLabel:String(index+1),
        y:floor,partial:true,estimated:true,revision:1,
        source:"Inferred from the Regent Street shell and window rows. Private access.",
        rooms:rooms.map(({use,l,r,start,finish},n)=>({
          id:id+"-"+index+"-"+n,name:use,x:l,z:-finish,w:r-l,d:finish-start,
          kind:["hall","landing","passage"].includes(use)?"hall":"room"
        })),
        features:[{id:"stair-"+id+"-"+index,name:"Stairs (inferred)",kind:"stairs",
          x:(stair+W-.2)/2,z:-front-.2,to:[index,index+2].filter(n=>n>0&&n<=levels.length).map(String)}],
        obstacles:partitions,doors,glazingLines,furniture:[],
        footprints:partitions.map(([x,,z,w,,d])=>({kind:"partition",
          points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]}))
      }
      return {floor,ceiling,rooms,map}
    })
    const maps=plans.map(p=>p.map)
    function mapAt(X,Z,y){
      const t=(X-x)*c+(Z-z)*s,d=(Z-z)*c-(X-x)*s
      const p=plans.find(p=>y>=p.floor-.1&&y<p.ceiling-.1)
      if(!p||p.floor===0&&!blockedAt(X,Z))return
      const room=p.map.rooms.find(r=>t>=r.x&&t<=r.x+r.w&&d>=r.z&&d<=r.z+r.d)
      if(!room)return
      return {name:"Regent Street (inferred)",building:p.map.building,id:p.map.id,
        plans:maps,room:room.name,x:t,z:d,planAngle:-yaw,outline:true,
        obstacles:p.map.obstacles,reviewObstacles:p.map.obstacles}
    }
    function drawPartitions(put){
      for(const {floor,map} of plans)for(const [t,,d,w,h,depth] of map.obstacles)
        put(t,floor+h/2,d,w,h,depth,0xe3daca)
    }
    function drawPlans(put){
      drawPartitions(put)
      for(const [i,{floor,ceiling,rooms}] of plans.entries()){
        const rise=ceiling-floor
        const slab=(l,r,a,b)=>put((l+r)/2,floor-.08,-(a+b)/2,r-l,.16,b-a,0xb99c78)
        if(i){
          slab(.1,stair,old?0:1.3,D)
          slab(stair,W-.1,old?0:1.3,front)
          slab(stair,W-.1,end,D)
        }
        for(const {use,l,r,start:a,finish:b} of rooms){
          if(use==="stairs"){
            if(i===plans.length-1)continue
            const half=Math.ceil(rise/.36),width=(r-l)/2
            for(let n=0;n<2*half;n++){
              const up=n<half,step=up?n:2*half-1-n
              put(l+width*(up?.5:1.5),floor+rise*(n+1)/(2*half)-.08,
                -a-(step+.5)*3.2/half,width,.16,3.2/half,0x997755)
            }
            put((l+r)/2,floor+rise/2-.08,-b+.65,r-l,.16,1.3,0x997755)
          }else if(use==="bathroom"){
            put(r-.46,floor+.21,-b+.52,.48,.42,.68,0xf6f5ee)
            put(r-.36,floor+.82,-a-.48,.58,.18,.76,0xf6f5ee)
          }
        }
      }
    }
    function draw(B,{box,tri,quad,ground}){
      // Render the inferred sections inside the existing shell.
      const base=B.base??ground(x,z),wall=old?0x67766e:0xc6bdae,cream=old?0xeee0b9:0xf0ece0
      const iron=0x292c35,glass=0x42596d,cap=old?0x50515a:0x754f44
      function put(t,y,d,w,h,r,color){
        const [X,Z]=pos(t,d)
        box(X,base+y,Z,w,h,r,yaw,color)
      }
      drawPlans(put)
      const pt=(t,y,d)=>{const [X,Z]=pos(t,d);return [X,base+y,Z]}
      const grade=(t,d)=>ground(...pos(t,d))-base
      function pane(t,y,w,h,d=0){
        put(t,y,d,w+.16,h+.16,.11,cream)
        put(t,y,d+.07,w,h,.055,glass)
        put(t,y,d+.11,.045,h,.05,old?iron:cream)
        if(old)put(t,y,d+.11,w,.045,.05,iron)
        put(t,y-h/2-.08,d+.05,w+.3,.12,.24,cream)
      }
      put(m,-.13,-D/2,W,.26,D,0x938d81)
      put(m,H,-D/2,W+.52,.24,D+.56,old?0x555760:0xbcb9ae)
      put(m,H+.12,.2,W+.55,.17,.2,cap)
      put(m,H/2,-D,W,H,.2,wall)
      for(const side of [0,W]){
        put(side,H/2-.35,-D/2,.2,H+.7,D,wall)
        put(side,H-.15,-D/2,.36,.32,D,cream)
        for(let f=0;f<3;f++)for(let l=2;l<D-1;l+=3.65){
          const y=(old?1.8:3.95)+f*(old?3.74:3.12)
          put(side,y,-l,.28,1.75,1.5,cream)
          put(side,y,-l,.32,1.55,1.3,glass)
          put(side,y,-l,.34,.055,1.32,iron)
        }
      }
      for(let f=0;f<3;f++)for(let t=2;t<W;t+=4)
        put(t,(old?1.8:3.95)+f*3.2,-D-.1,1.5,1.6,.1,glass)
      function panel(l,r,lo,hi,d=0){put((l+r)/2,(lo+hi)/2,d-.1,r-l,hi-lo,.2,wall)}
      if(old){
        panel(0,door-.72,-.6,H);panel(door+.72,m-1.6,-.6,H)
        panel(door-.72,door+.72,2.55,H);panel(m+1.6,W,-.6,H)
        panel(m-1.6,m+1.6,-.6,8.6)
        for(const k of [-1,1])put(door+k*.75,1.26,-1,.1,2.55,2,cream)
        put(door,1.26,-1.9,1.44,2.55,.12,0x87372d)
        pane(door,1.52,.76,1.32,-1.79)
        // Fanlight opening. Each sector closes only the masonry above the arc.
        for(let n=0;n<20;n++){
          const arc=i=>[m-1.6*Math.cos(i*Math.PI/20),8.6+1.6*Math.sin(i*Math.PI/20)]
          const [l,y]=arc(n),[r,q]=arc(n+1)
          quad(pt(l,y,0),pt(r,q,0),pt(r,H,0),pt(l,H,0),wall)
          tri(pt(m,8.6,-.06),pt(r,q,-.06),pt(l,y,-.06),glass)
          if(n%4===2)put(l,(y+8.6)/2,0,.06,y-8.6,.12,cream)
        }
        put(m,8.56,.06,3.5,.15,.32,cream)
        tri(pt(m-2.1,H,.1),pt(m+2.1,H,.1),pt(m,H+.53,.1),wall)
        for(const t of [2,W-2]){
          pane(t,5.32,.91,1.94,.06);pane(t,9.34,.93,3.29,.06)
          for(const y of [6.65,7.32,H-.21])put(t,y,.09,4.2,.18,.42,cream)
          put(t,7,.02,4.16,.59,.26,0xcbbd9d)
        }
        for(const t of [m,W-2])pane(t,1.96,1.42,.89,.06)
        pane(m,5.36,1.45,.99,.06)
        for(let k=1;k<50;k++){
          const y=k*.228
          const gap=y>8.5&&y<10.3?1.65:y<2.6?3:0.02;for(const t of [(m-gap)/2,W-(m-gap)/2])put(t,y,.008,m-gap-.03,.017,.02,0x505f59)
        }
        for(let k=0;k<=8;k++){
          const t=W*k/8,y=grade(t,2.4)
          if(k!==4)put(t,y+.94,2.4,.26,1.9,.29,0xc5bfaf)
          if(k===8||k===3||k===4)continue
          for(const h of [.19,1.49])put(t+W/16,y+h,2.4,W/8,.08,.09,iron)
          for(let p=1;p<10;p++)put(t+p*W/80,y+.84,2.4,.034,1.34,.04,iron)
        }
      }else{
        panel(0,1.63,-.7,H);panel(3.67,6.64,2.45,H);panel(9.43,W,-.7,H)
        panel(6.3,9.43,-.7,2.45);panel(1.63,3.5,-.7,2.45,-1.6)
        put(4.9,1.16,-2.95,2.8,2.65,.15,iron)
        for(const t of [3.5,6.3])put(t,1,-1.5,.14,3,3,wall)
        for(const [t,w] of [[door,2.04],[8.035,2.79]]){
          panel(t-w/2,t+w/2,2.45,H,-1.22)
          for(const k of [-1,1])put(t+k*w/2,7.15,-.62,.13,9.5,1.25,wall)
          for(let f=0;f<3;f++){
            const y=2.45+3.13*f
            pane(t,y+1.16,w-.45,2.19,-1.15)
            put(t,y,-.42,w+.13,.19,1.7,cap)
            if(t===door&&!f)continue
            put(t,y+.61,.37,w,.76,.06,0xcac3af)
            for(let n=0;n<=15;n++)put(t-w/2+n*w/15,y+.58,.42,.028,1.04,.04,cream)
            put(t,y+1.1,.41,w,.055,.08,iron)
          }
        }
        for(const t of [5.04,W-1.87])for(let f=0;f<3;f++)pane(t,4.25+3.13*f,1.18,.83,.05)
        for(let n=0;n<14;n++){
          const d=3.8-n*.26,y=grade(door,3.8)+(2.45-grade(door,3.8))*(n+1)/14
          put(door,y-.09,d,1.65,.18,.29,0xc1b9aa)
          for(const k of [-1,1]){
            put(door+k*.81,y+.47,d,.04,.98,.04,iron)
            put(door+k*.81,y+.96,d,.06,.065,.32,iron)
          }
        }
      }
      const path=old?m:4.94
      for(let n=0;n<12;n++){
        const d=.16+n*.32
        put(path,grade(path,d)+.018,d,old?1.7:2.78,.055,.32,0xb9b3a6)
      }
      for(let n=0;n<28;n++){
        const t=.25+n*(W-.5)/27,d=(old?2.79:3.15)+.14*Math.sin(n*3)
        if(old?Math.abs(t-m)<1.28:t>1.2&&t<6.86)continue
        const y=grade(t,d),h=(old?.58:1.04)+.15*Math.cos(n*5)
        put(t,y+.04,d,.5,.1,.78,0x574838)
        for(let j=0;j<7;j++){
          const leaf=k=>pt(t+.4*Math.cos(k*.898),y+h*.55,d+.37*Math.sin(k*.898))
          tri(leaf(j),leaf(j+1),pt(t+.1,y+h,d),[0x506632,0x718441,0x405932][(n+j)%3])
          tri(leaf(j+1),leaf(j),pt(t,y,d),0x364831)
        }
      }
    }
    const building=replaceDefault(cell,h,{id:"regent-"+id,height:H,draw,blockedAt})
    building.campusArt.mapAt=mapAt
  }
}
