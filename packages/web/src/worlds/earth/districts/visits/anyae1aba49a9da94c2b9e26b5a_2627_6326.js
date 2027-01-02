// OSM contributors, ways below. Google Maps aerial 37.88129,-122.25977
// March 2025 Street View north from 2545 and west from 2563 Buena Vista.
// Heights, rear fenestration, porch depth and concealed entrances inferred.
import {installed,replaceDefault} from '../outline.js'

const houses=[
  [827135697,5.65,1,'#79513b','#433630',[[3353,2584],[3355,2607],[3367,2606],[3368,2616],[3380,2616],[3379,2603],[3377,2603],[3375,2576],[3362,2577],[3362,2584]]],
  [827135698,4.85,2,'#39434a','#994736',[[3385,2560],[3387,2587],[3402,2586],[3401,2576],[3405,2576],[3403,2559]]],
  [827135699,7.2,4,'#ece9dd','#859066',[[3389,2592],[3390,2615],[3400,2614],[3400,2610],[3406,2610],[3405,2589],[3391,2590],[3392,2592]]]
]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const spec of houses) install(data,frame,spec)
}
function install(data,frame,[way,height,entry,wall,trim,ring]){
  const target=ring.map(([u,v])=>frame.position(
    Math.atan(Math.sinh(Math.PI*(1-2*(6326+v/4096)/16384)))*180/Math.PI,
    (2627+u/4096)*360/16384-180))
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||h.rim[0].length!==ring.length)continue
    const p=target.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(x-a,z-b)<.72))
    if(p.every(Boolean)&&new Set(p).size===ring.length)hits.push({cell,h,p})
  }
  if(hits.length!==1)return
  const [{cell,h,p}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
     h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
     h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||
     h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const cedar=way===827135697, slate=way===827135698
  const edges=p.map(([x,z],k)=>{
    const [u,v]=p[(k+1)%p.length],L=Math.hypot(u-x,v-z)
    const a=(u-x)/L,b=(v-z)/L
    return {x,z,L,a,b,at:(s,d)=>[x+s*a-d*b,z+s*b+d*a]}
  })
  const door=edges[entry].L*(slate?.81:.48)
  const car=k=>cedar&&(k===3||k===2||k===4)
  function blockedAt(x,z){
    return edges.some(({x:u,z:v,L,a,b},k)=>{
      const s=(x-u)*a+(z-v)*b,d=(z-v)*a-(x-u)*b
      if(cedar&&k===3&&Math.abs(d+4.6)<.14&&s>-.25&&s<L+.14)return true
      if(slate&&k===entry&&Math.abs(d-1.19)<.15&&Math.abs(Math.abs(s-door)-.82)<.15)return true
      return Math.abs(d)<.14&&s>-.1&&s<L+.1&&(!car(k)||s<.14||s>L-.14)&&
        (k!==entry||Math.abs(s-door)>.55)
    })
  }
  function draw(B,{box,tri,ground,glassSheet}){
    const top=B.eave,base=B.base,roof=cedar?'#484650':slate?'#50565b':'#c7bcaa'
    const vertex=(k,y=top)=>[p[k][0],y,p[k][1]]
    // Partition the surveyed concave outlines into convex roof sections.
    const sections=cedar?[[0,1,2,6,9],[9,6,7,8]]:
      slate?[[0,1,2,3,5],[3,4,5]]:[[0,1,2,3,6,7],[3,4,5,6]]
    for(const section of sections){
      for(let n=1;n<section.length-1;n++){
        const face=(y,color)=>tri(vertex(section[0],y),vertex(section[n],y),vertex(section[n+1],y),color,true)
        face(top,roof)
        face(top-.13,'#e0d6c7')
        face(base+.035,'#a28769')
        face(slate?base+1.65:top-2.83,'#b99b7d')
      }
    }
    if(slate){
      const ridge=(i,j)=>[(p[i][0]+p[j][0])/2,top+1.55,(p[i][1]+p[j][1])/2]
      const r=ridge(1,2),q=ridge(0,5)
      tri(vertex(1),vertex(2),r,wall,true)
      tri(vertex(5),vertex(0),q,wall,true)
      for(const [a,b] of [[1,0],[2,5]]){
        tri(vertex(a),vertex(b),r,roof,true)
        tri(r,vertex(b),q,roof,true)
      }
      const panel=(s,t)=>vertex(2).map((v,i)=>
        v+s*(vertex(5)[i]-v)+t*(r[i]-v)+(i===1?.06:0))
      for(let i=0;i<6;i++){
        const s=.19+i*.097,e=s+.092
        tri(panel(s,.22),panel(e,.22),panel(e,.86),'#25334a',true)
        tri(panel(s,.22),panel(e,.86),panel(s,.86),'#26364c',true)
      }
    }
    // Small multi-stem yard trees. Crown positions and branching inferred.
    function garden(k,s,d,H,leaf){
      const [x,z]=edges[k].at(s,d),y=ground(x,z)
      const point=(a,r,h)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)]
      function limb(A,B,w,t){
        const ring=(c,r,i)=>[c[0]+r*Math.cos(i*Math.PI/3),c[1],c[2]+r*Math.sin(i*Math.PI/3)]
        for(let i=0;i<6;i++){
          const l=ring(A,w,i),m=ring(A,w,i+1),u=ring(B,t,i),v=ring(B,t,i+1)
          tri(l,m,u,'#665143',true);tri(u,v,m,'#655449',true)
        }
      }
      const fork=point(.2,.08,H*.27)
      limb(point(0,0,-.16),point(0,0,.23),.24,.115)
      limb(point(0,0,.23),fork,.115,.09)
      for(let n=0;n<7;n++){
        const a=n*2.4,joint=point(a,.46,H*(.42+.035*n))
        limb(fork,joint,.062,.039)
        for(let j=0;j<3;j++){
          const b=a+.56*(j-1),r=(j===1?.17:.29)*H,h=H*(.61+.042*n+.05*j)
          const tip=point(b,r,h)
          limb(joint,tip,.032,.009)
          for(let i=0;i<4;i++){
            const angle=b+i*1.65
            const end=[tip[0]+.38*Math.cos(angle),tip[1]+.25+.13*i,tip[2]+.38*Math.sin(angle)]
            limb(tip,end,.012,.002)
            if(!leaf)continue
            const spray=(u,v)=>[end[0]+u*Math.cos(angle)-v*Math.sin(angle),end[1]+.22*u-.2*Math.abs(v),end[2]+u*Math.sin(angle)+v*Math.cos(angle)]
            for(const side of [-1,1])tri(spray(-.36,0),spray(.56,0),spray(.03,.46*side),leaf[(n+i+j+(side+1)/2)%3],true)
          }
        }
      }
    }
    if(cedar)garden(1,edges[1].L-.93,3.6,4.7,null)
    else if(slate)garden(4,1.8,1.35,3.1,['#993544','#7d2736','#ad4651'])
    else garden(1,1.32,1.42,2.75,['#587139','#7a8c46','#455d31'])
    edges.forEach(({L,a,b,at},k)=>{
      function put(s,d,y,w,h,t,c){
        if(w<=0||h<=0)return
        const [x,z]=at(s,d)
        box(x,y+h/2,z,w,h,t,Math.atan2(-b,a),c)
      }
      const mid=L/2,low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.24
      const floor=Math.max(base,ground(...at(mid,.2)))+(slate?1.65:.12)
      if(!car(k))put(mid,0,top-.12,L+.16,slate?.16:.28,.29,slate?'#20282a':cedar?'#493830':wall)
      if(car(k)){
        put(mid,0,base+2.5,L+.22,.23,.24,'#594231')
        for(const s of [.09,L-.09])put(s,0,low,.18,base+2.55-low,.18,trim)
        if(k===3){
          put(mid,-4.6,low,L+.44,top-low,.24,wall)
          put(mid,-2.23,base+2.49,L+.42,.18,5.05,'#ae6642')
          for(let n=0;n<17;n++)put(.14+n*(L-.28)/16,-2.22,base+2.42,.055,.08,4.85,trim)
          for(let n=-15;n<16;n++){
            const d=.14+n*.28
            for(const side of [-1,1]){
              const s=mid+side*L*.225
              put(s,d,ground(...at(s,d))-.055,L*.45,.112,.29,side<0?'#aaa69c':n%2?'#a96046':'#b87254')
            }
          }
        }
        return
      }
      const holes=[]
      if(k===entry){
        holes.push({l:door-.6,r:door+.6,y:floor,h:floor+2.2})
        for(const s of [door-.57,door+.57])put(s,.16,floor,.07,2.2,.54,trim)
        put(door,.35,floor+2.2,1.55,.13,1.1,trim)
        const count=Math.max(1,Math.ceil((floor-ground(...at(door,.35)))/.18))
        for(let n=0;n<count;n++){
          const d=.16+n*.28,y=ground(...at(door,d))-.08
          put(door,d,y,1.24,floor-.17*n-y,.29,'#827f74')
        }
        if(slate){
          const arc=(t,y)=>{const [x,z]=at(door+.74*t,1.28);return [x,floor+y,z]}
          for(let n=0;n<12;n++){
            const t=n/6-1,u=(n+1)/6-1
            const r=v=>arc(v,1.87+.44*Math.sqrt(1-v*v))
            tri(r(t),arc(t,2.4),arc(u,2.4),wall,true)
            tri(r(t),arc(u,2.4),r(u),wall,true)
          }
          for(const side of [-1,1])for(let n=0;n<count;n++){
            const s=door+.64*side,y=floor-.17*n,d=.16+n*.28
            put(s,d,y+.86,.05,.06,.34,'#242628')
            if(n%3===0)put(s,d,y,.045,.9,.045,'#242628')
          }
          put(door,.56,floor+2.36,1.83,.12,1.46,wall)
          for(const s of [door-.82,door+.82])put(s,1.19,floor-.3,.18,2.7,.2,wall)
          put(1.45,.14,low,2.8,floor-low-.1,.1,'#22292d')
          for(let row=0;row<4;row++)for(let j=0;j<5;j++)
            put(.36+.54*j,.205,base+row*.38,.49,.33,.05,'#353b41')
        }
      }
      const white=!cedar&&!slate
      if(white){
        const plinth=(s,width)=>{
          put(s,.11,low,width,base+.57-low,.1,'#91816c')
          for(let y=base+.56;y>low;y-=.19)put(s,.165,y,width,.018,.018,'#b0a38b')
        }
        if(k!==entry)plinth(mid,L)
        else{
          plinth((door-.6)/2,door-.6)
          plinth((L+door+.6)/2,L-door-.6)
        }
      }
      function windowBay(s,y,w,feature=false){
        const l=s-w/2,r=s+w/2,h=y+1.49
        if(y<low||h>top||holes.some(o=>o.r>l&&o.l<r&&o.h>y&&o.y<h))return
        holes.push({l,r,y,h})
        const sill=t=>{const [x,z]=at(t,-.025);return [x,y,z]}
        glassSheet(sill(l),sill(r),h-y)
        for(const x of [l,r])put(x,.04,y,.067,h-y,.22,trim)
        for(const t of [y,h])put(s,.045,t-.035,w+.1,.07,.23,trim)
        for(const d of [-1,1])put(s+d*w*(feature?.28:1/6),.025,y,.045,h-y,.08,trim)
        if(feature||slate||y<top-3)put(s,.03,y+1.08,w,.045,.08,trim)
        put(s,.1,y-.105,w+.16,.09,.31,feature?'#bcb49b':trim)
        if(feature)for(let i=0;i<20;i++){
          const t=(i+.5)/10-1
          put(s+t*w/2,.13,h+.13+.37*(1-t*t),w/20+.01,.052,.08,'#d2ccbc')
        }
      }
      const count=white&&k===1?2:Math.floor(L/(cedar?2.6:3))
      for(let n=0;n<count;n++)for(let level=0;level<(slate?1:2);level++){
        const s=(n+.5)*L/count,y=top-2.245-level*2.92
        if(white&&k===1&&level===1){
          if(!n)windowBay(mid,y,3.06,true)
        }else if(slate&&k===entry){
          // Street View shows a tripartite window above the garage, clear of the porch.
          if(!n)windowBay((door-.9)/2,y,Math.min(1.86,door-1.46))
        }else windowBay(s,y,Math.min(L/count-.58,cedar?2.35:2.02))
      }
      // Cut the full wall thickness between successive jambs.
      const cuts=[...new Set([0,L,...holes.flatMap(o=>[o.l,o.r])])].sort((a,b)=>a-b)
      for(let i=1;i<cuts.length;i++){
        const a=cuts[i-1],b=cuts[i],s=(a+b)/2
        let start=low
        for(const o of holes.filter(o=>o.l<s&&s<o.r).sort((a,b)=>a.y-b.y)){
          put(s,0,start,b-a,o.y-start,.2,wall)
          start=o.h
        }
        put(s,0,start,b-a,top-start,.2,wall)
      }
      if((cedar&&k===1)||(slate&&k===4)||(!cedar&&!slate&&k===1)){
        for(let n=0;n<9;n++){
          const s=L*(.07+.105*n),d=.52+.19*Math.sin(n*3)
          if(k===entry&&Math.abs(s-door)<1.1)continue
          const y=ground(...at(s,d))
          put(s,d,y-.06,.52,.23,.54,'#695942')
          for(let m=0;m<9;m++){
            const angle=m*2.4,[x,z]=at(s,d),[u,v]=at(s+.34*Math.cos(angle),d+.32*Math.sin(angle))
            tri([x-.12,y+.09,z],[x+.12,y+.09,z+.11],[u,y+.44+.18*Math.cos(m*3+n),v],m%3?'#587347':'#899150',true)
          }
        }
      }
      if(cedar&&k===1){
        for(let n=0;n<24;n++){
          const d=.18+n*.31
          put(door,d,ground(...at(door,d))-.05,1.25,.12,.32,'#a79781')
        }
      }
      if(slate&&k===1)put(L*.8,-.32,top-.6,.65,2.72,.67,'#8a5945')
      if(!slate&&!cedar&&k===0)put(L*.71,.13,base,.71,height+.56,.51,'#a59a87')
    })
  }
  replaceDefault(cell,h,{id:'buenaVista'+way,height,draw,blockedAt})
}
