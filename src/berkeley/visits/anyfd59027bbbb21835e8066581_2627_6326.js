// OSM contributors 826209333 and 826209415. Maps aerial 37.87686,-122.25801.
// 2634: https://www.berkeleydailyplanet.com/photos/07-10-08/Le_Conteweb.jpg
// 2615: March 2025 Street View from Ridge looking NW, brick, fence and roof edge.
// Inferred: hidden elevations, floor heights, doors, garden paths and planting.
// Keep existing mature trees. The bridge and street wall are outside these rings.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  build(data,frame,826209333,[[3708,3625],[3679,3629],[3676,3609],[3689,3607],[3690,3613],[3694,3612],[3691,3588],[3703,3586]])
  build(data,frame,826209415,[[3710,3640],[3714,3660],[3682,3666],[3679,3646]])
}

function build(data,frame,id,points){
  const studio=id===826209333
  const target=points.map(([x,y])=>frame.position(
    Math.atan(Math.sinh(Math.PI*(1-2*(6326+y/4096)/16384)))*180/Math.PI,
    (2627+x/4096)*360/16384-180))
  const candidates=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(h.rim?.length!==1||r.length!==points.length)continue
    const p=target.map(([x,z])=>r.find(([a,b])=>Math.hypot(a-x,b-z)<.86))
    if(p.every(Boolean)&&new Set(p).size===r.length)candidates.push({cell,h,p})
  }
  if(candidates.length!==1)return
  const [{cell,h,p}]=candidates
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||
    h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||
    h.mappedCanopy||h.mappedPost||h.entryId||h.heritage||h.residence||
    (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const edges=p.map(([x,z],i)=>{
    const [u,v]=p[(i+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
    return {L,yaw:Math.atan2(-b,a),at:(s,d)=>[x+a*s+b*d,z+b*s-a*d],
      local:(u,v)=>[(u-x)*a+(v-z)*b,(u-x)*b-(v-z)*a]}
  })
  const door=studio?4:1
  function blockedAt(x,z){
    return edges.some(({L,local},i)=>{
      const [s,d]=local(x,z)
      if(s<-.1||s>L+.1)return false
      if(studio&&i===5&&s>.1&&s<L-1.5&&Math.abs(d-1.79)<.09)return true
      return Math.abs(d)<.15&&(i!==door||Math.abs(s-L/2)>.61)
    })
  }
  function draw(B,{box,tri,glassSheet,ground}){
    const top=B.eave-(studio?1.05:0),trim=studio?'#283740':'#54473c'
    const wood='#956c48',sill='#d6c7a7'
    const mid=([x,z],[u,v],t=.5)=>[x+(u-x)*t,z+(v-z)*t]
    const vertex=([x,z],y=top)=>[x,y,z]
    function face(a,b,c,color){tri(a,b,c,color,true)}
    function plane(a,b,c,d,color){
      face(a,b,c,color)
      face(a,c,d,color)
    }
    // Follow the recessed studio footprint without bridging its courtyard.
    const tiles=studio?[[1,2,3],[1,3,4],[1,4,5],[1,5,0],[0,5,6],[0,6,7]]:[[0,1,2],[0,2,3]]
    for(const [a,b,c] of tiles){
      for(const y of studio?[B.base]:[B.base,B.base+3.03]){
        face(vertex(p[a],y),vertex(p[b],y),vertex(p[c],y),'#ac9074')
        face(vertex(p[c],y-.09),vertex(p[b],y-.09),vertex(p[a],y-.09),'#e5decd')
      }
      face(vertex(p[c],top-.04),vertex(p[b],top-.04),vertex(p[a],top-.04),'#e5decd')
    }
    if(studio){
      function gable(a,b,c,d){
        const r=vertex(mid(a,b),B.eave),s=vertex(mid(d,c),B.eave)
        face(vertex(a),vertex(b),r,wood)
        face(vertex(c),vertex(d),s,wood)
        plane(vertex(a),r,s,vertex(d),'#565352')
        plane(r,vertex(b),vertex(c),s,'#686462')
      }
      const west=mid(p[1],p[0],.45),east=mid(p[1],p[0],.60)
      gable(p[2],p[3],west,p[1])
      gable(p[6],p[7],p[0],east)
      plane(vertex(p[4]),vertex(p[5]),vertex(east),vertex(west),'#504e49')
      face(vertex(p[3]),vertex(p[4]),vertex(west),'#625e56')
      for(let i=1;i<=4;i++){
        const [x,z]=mid(mid(p[6],p[7]),mid(east,p[0]),i*.15)
        box(x,B.eave+.035,z,1.06,.11,1.24,edges[6].yaw,trim)
        box(x,B.eave+.105,z,.88,.05,1.06,edges[6].yaw,'#84959d')
      }
    }else{
      plane(...p.map(q=>vertex(q)),'#deddd7')
      for(const t of [.26,.72]){
        const [x,z]=mid(mid(p[0],p[1]),mid(p[3],p[2]),t)
        box(x,top+.15,z,.38,.3,.35,edges[1].yaw,'#999891')
      }
    }
    edges.forEach(({L,yaw,at},i)=>{
      function put(s,d,y,w,h,t,color){
        const [x,z]=at(s,d)
        if(w>0&&h>0)box(x,y+h/2,z,w,h,t,yaw,color)
      }
      const m=L/2,base=B.base,low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.35
      const entry=ground(...at(m,.26)),lintel=entry+2.22
      function panel(s,w,y,high){
        put(s,0,y,w,high-y,.18,studio?'#805b41':'#a46c52')
        for(let k=1;k<=(high-y)/.28;k++)put(s,.094,y+k*.28-.018,w,.021,.018,studio?'#674e3d':'#bb9074')
      }
      const bays=Math.floor(L/(studio?2.65:3.35))
      const cuts=[]
      if(i===door){
        cuts.push([m-.66,m+.66,low,lintel])
        for(const side of [-1,1])put(m+side*.65,-.13,entry,.085,2.24,.48,trim)
        put(m,-.24,lintel,1.34,.12,.62,trim)
        put(m-.58,-.59,entry,.075,2.17,1.14,'#30506a')
        put(m,.37,entry-.09,1.52,.09,.88,'#ada18e')
      }
      put(m,0,top-.13,L+.35,.15,studio?.53:.41,trim)
      if(!studio)put(m,0,top,L+.18,.095,.28,'#e6e2d9')
      for(let floor=0;floor<(studio?1:2);floor++)for(let k=0;k<bays;k++){
        const s=L*(k+.5)/bays,y=base+.85+floor*3.03
        if(i===door&&y<lintel&&Math.abs(s-m)<1.55)continue
        cuts.push([s-.785,s+.785,y,y+1.6])
        for(const side of [-1,1])put(s+side*.7425,0,y,.085,1.6,.19,trim)
        for(const dy of [0,1.515])put(s,0,y+dy,1.4,.085,.19,trim)
        glassSheet(vertex(at(s-.7,-.035),y+.085),vertex(at(s+.7,-.035),y+.085),1.43)
        put(s,.01,y+.085,.052,1.43,.1,trim)
        put(s,.01,y+1.06,1.4,.045,.1,trim)
        put(s,.08,y-.045,1.72,.09,.29,studio?wood:sill)
      }
      // Cut both siding and inner faces, including bays above the door.
      const xs=[...new Set([0,L,...cuts.flatMap(([l,r])=>[l,r])])].sort((a,b)=>a-b)
      for(let j=1;j<xs.length;j++){
        const l=xs[j-1],r=xs[j],s=(l+r)/2
        let y=low
        for(const [a,b,start,end] of cuts){
          if(s<=a||s>=b)continue
          if(start>y)panel(s,r-l,y,start)
          y=Math.max(y,end)
        }
        if(top>y)panel(s,r-l,y,top)
      }
      if(studio&&i===5){
        for(let k=0;k<12;k++)put(m,.15+k*.145,base-.115,L,.11,.137,'#a68c70')
        for(let s=.16;s<L-1.5;s+=1.55)put(s,1.79,base,.092,.96,.092,wood)
        for(const y of [.32,.91])put((L-1.4)/2,1.79,base+y,L-1.6,.075,.1,wood)
      }
      if(i!==(studio?6:1))return
      for(let k=0;k<12;k++){
        const d=.72+k*.56,y=ground(...at(m,d))
        put(m,d,y-.075,1.46,.093,.54,'#b2a18a')
        for(const side of [-1,1]){
          const s=m+side*(1.32+.13*Math.sin(k)),g=ground(...at(s,d)),h=.37+.14*Math.cos(k*2)
          put(s,d,g-.12,.94,.16,.6,'#66513b')
          for(let j=-1;j<=1;j++){
            const a=s+j*.23,b=d+.1*j,color=['#556337','#687c44','#485b36'][j+1]
            for(let n=0;n<7;n++){
              const angle=n*2.4+k,u=.28*Math.cos(angle),v=.26*Math.sin(angle)
              face(vertex(at(a-v*.32,b+u*.32),g+.02),vertex(at(a+v*.32,b-u*.32),g+.02),
                vertex(at(a+u,b+v),g+h+.15*Math.sin(n+j)),color)
            }
          }
        }
      }
    })
  }
  replaceDefault(cell,h,{id:'berkeley-'+id,height:studio?4.52:6.32,draw,blockedAt})
}
