// © OpenStreetMap contributors, 826243029 and 826243030. March 2025 Street View
// and aerial at Le Roy Steps. Side openings, concealed west entry, heights,
// garden extents and rear roof intersections inferred. Preserve surveyed trees.
import {installed,replaceDefault} from '../outline.js'

const plans=[[[3726,3055],[3727,3062],[3724,3063],[3727,3080],[3745,3077],[3742,3060],[3741,3060],[3740,3053]],[[3706,3056],[3693,3058],[3694,3065],[3692,3065],[3694,3079],[3697,3079],[3697,3082],[3712,3080],[3711,3077],[3713,3077],[3711,3063],[3707,3063]]]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  plans.forEach((plan,k)=>{
    const corners=plan.map(([u,v])=>frame.position(
      Math.atan(Math.sinh(Math.PI*(1-2*(j+v/4096)/16384)))*180/Math.PI,
      (i+u/4096)*360/16384-180))
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const r=h.rim?.[0]
      if(h.rim?.length!==1||r.length!==plan.length)continue
      const p=corners.map(([x,z])=>r.find(([a,b])=>Math.hypot(a-x,b-z)<.42))
      if(p.every(Boolean)&&new Set(p).size===plan.length)hits.push({cell,h,p})
    }
    if(hits.length===1)build(hits[0],k)
  })
}

function build({cell,h,p},west){
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
    h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
    h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||
    h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||
    (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const front=west?6:4,entry=west?3:4
  const edges=p.map(([x,z],n)=>{
    const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
    return {x,z,L,a,b,yaw:Math.atan2(-b,a),at:(s,d)=>[x+s*a-d*b,z+s*b+d*a]}
  })
  const door=edges[entry].L*(west?.49:.39)
  function blockedAt(x,z){
    return edges.some(({x:u,z:v,a,b,L},n)=>{
      const s=(x-u)*a+(z-v)*b,d=(z-v)*a-(x-u)*b
      if(s<-.09||s>L+.09)return false
      if(n===entry&&Math.abs(s-door)<.61)return Math.abs(s-door)>.51&&d>-.36&&d<.08
      return Math.abs(d)<.14
    })
  }
  function draw(B,{box,tri,glassSheet,ground,T}){
    const base=B.base,top=B.eave-(west?1.05:2.08)
    const wall=west?'#efece0':'#ba9b81',trim=west?'#fcf8ee':'#564336'
    const roof=west?'#a8553d':'#55575a'
    const ring=p.map(([x,z])=>new T.Vector2(x,z))
    for(const f of T.ShapeUtils.triangulateShape(ring,[])){
      for(const y of [base-.04,top-.04])tri(...f.map(i=>[p[i][0],y,p[i][1]]),'#80776a',true)
    }
    edges.forEach(({at,L,yaw},n)=>{
      const put=(s,d,y,w,H,t,c)=>{
        const [x,z]=at(s,d)
        if(w>0&&H>0)box(x,y+H/2,z,w,H,t,yaw,c)
      }
      const m=L/2,low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.28
      const panel=(l,r,y,H)=>put((l+r)/2,0,y,r-l,H,.18,wall)
      const cuts=[]
      if(n===entry){
        cuts.push([door-.61,door+.61,base,base+2.25])
        for(const t of [-1,1])put(door+t*.57,-.13,base,.1,2.27,.48,trim)
        put(door,-.18,base+2.2,1.24,.12,.57,trim)
        put(door,-.16,base-.07,1.24,.08,.6,'#a89c88')
        for(let j=0;j<2;j++){
          const s=door+(j?1:-1)*.47
          // Fixed open leaves. Keep their original clear passage.
          const wood='#674535'
          put(s,-.78,base,.07,1.23,1.02,wood)
          put(s,-.78,base+1.85,.07,.30,1.02,wood)
          for(const d of [-1.2075,-.4125])put(s,d,base+1.23,.07,.62,.165,wood)
          pane(s,-1.125,s,-.495,base+1.23,.62)
        }
      }
      put(m,0,top-.13,L+.12,.15,.33,trim)
      function pane(s,d,u,e,y,H){
        const [x,z]=at(s,d),[X,Z]=at(u,e)
        glassSheet([x,y,z],[X,y,Z],H)
      }
      function windowBay(s,y,w,H,count){
        const l=s-w/2,r=s+w/2,f=.065
        cuts.push([l,r,y,y+H])
        for(const x of [l+f/2,r-f/2])put(x,0,y,f,H,.16,trim)
        for(const h of [y,y+H-f])put(s,0,h,w-2*f,f,.16,trim)
        pane(l+f,-.025,r-f,-.025,y+f,H-2*f)
        for(let j=1;j<count;j++)put(l+w*j/count,.005,y+f,.038,H-2*f,.088,trim)
        if(count!==8)put(s,.006,y+H*.65,w-2*f,.036,.09,trim)
        put(s,.056,y-.06,w+.12,.065,.28,trim)
      }
      function gable(mid,width,depth,y,rise,over,color){
        const v=(s,d,h)=>{const [x,z]=at(s,d);return [x,y+h,z]}
        for(const d of [0,-depth])tri(v(mid-width/2,d,0),v(mid,d,rise),v(mid+width/2,d,0),wall,true)
        for(const t of [-1,1]){
          const l=mid+t*(width/2+over),a=v(l,over,-.04),b=v(l,-depth-over,-.04)
          const c=v(mid,-depth-over,rise),e=v(mid,over,rise)
          tri(a,b,c,color,true);tri(c,e,a,color,true)
          put(l,-depth/2,y-.15,.11,.15,depth+2*over,trim)
          const rows=Math.ceil(width/(west?.33:.65))
          for(let j=1;j<rows;j++){
            const f=j/rows
            put(mid+(l-mid)*f,-depth/2,y+rise-(rise+.04)*f,.045,.036,depth+2*over,west?'#c17252':'#646565')
          }
        }
      }
      if(n===front){
        gable(m,L,west?8.25:8.68,top, B.eave-top,.24,roof)
        if(west){
          for(const s of [m-1.92,m+1.92])windowBay(s,base+2.65,1.62,1.42,2)
          windowBay(m,base+5.04,L-.45,1.18,8)
          put(m,.12,base+6.27,L-.25,.11,.48,'#53645c')
        }else{
          for(const s of [door-1.52,door+1.58])windowBay(s,base+.76,1.1,1.43,3)
          windowBay(L*.84,base+1.13,.64,.91,2)
          windowBay(L*.64,base+3.95,1.36,1.31,4)
          gable(door,2.08,.08,base+2.29,.59,.45,roof)
          for(let j=0;j<4;j++)put(m,.11,top+.72+j*.09,.41,.042,.07,'#786555')
        }
      }else if(!west&&n===6){
        windowBay(m,base+3.91,1.5,1.38,4)
        put(m,.12,base,L-.32,2.38,.13,'#695c4c')
        for(let j=0;j<5;j++)put(m,.21,base+.04+j*.46,L-.47,.42,.08,'#998a73')
      }else if(L>2.55){
        const count=Math.max(1,Math.floor(L/2.5))
        for(let j=0;j<count;j++){
          const s=L*(j+.5)/count
          if(n!==entry||Math.abs(s-door)>1.4)windowBay(s,base+.93,1.11,1.29,2)
          windowBay(s,base+3.92,1.18,1.29,2)
        }
      }
      // Slice each facade at the jambs, filling only the solid intervals.
      const ends=[...new Set([0,L,...cuts.flatMap(([a,b])=>[a,b])])].sort((a,b)=>a-b)
      cuts.sort((a,b)=>a[2]-b[2])
      for(let i=1;i<ends.length;i++){
        const l=ends[i-1],r=ends[i]
        let y=low
        for(const [a,b,sill,head] of cuts){
          if(a>=r||b<=l)continue
          if(sill>y)panel(l,r,y,sill-y)
          y=Math.max(y,head)
        }
        if(top>y)panel(l,r,y,top-y)
      }
      if(n===(west?0:7))gable(m,L,west?3.4:3.65,top,west?.92:1.12,.14,roof)
      if(!west&&n===2)put(L*.68,-1.3,top-.2,.65,2.29,.82,'#865849')
      if(n===entry||(!west&&n===6)){
        const s=n===entry?door:m,w=n===entry?1.37:L-.14
        const start=ground(...at(s,3.1)),steps=n===entry?Math.max(1,Math.ceil(Math.abs(start-base)/.16)):12
        for(let j=0;j<steps;j++){
          const d=(j+.5)*3.1/steps,y=base+(start-base)*j/steps
          put(s,d,y-.14,w,.14,3.1/steps+.01,n===entry?'#acaa9e':'#676560')
          if(west)for(const t of [-1,1]){
            put(s+t*w/2,d,y,.067,.91,.07,trim)
            put(s+t*w/2,d,y+.85,.09,.08,3.1/steps+.04,trim)
          }
        }
      }
      if(n!==front)return
      for(let j=0;j<12;j++){
        const s=L*(j+.5)/12
        if(west){
          // Hilgard: inferred bank heights above the street-facing retaining wall.
          const toe=ground(...at(s,3.25))
          put(s,3.25,toe-.25,L/12+.02,1.12,.18,'#a7a699')
          for(let l=0;l<5;l++){
            const d=.62+l*.55,b=ground(...at(s,d))
            const top=Math.max(b+.16,toe+.92+(4-l)*.13)
            put(s,d,b-.16,L/12+.02,top-b+.16,.58,'#646442')
            put(s,d,top-.05,L/12+.035,.18+.06*Math.sin(j*3+l),.59,['#617833','#779448','#486329'][(j+2*l)%3])
            if(l===2&&[1,4,6,9].includes(j)){
              const h=1.02+.22*Math.sin(j)
              for(const side of [-1,1]){
                put(s+side*.09,d,top,.055,h,.065,'#594936')
                put(s+side*.22,d,top+h-.16,.58,.4,.65,'#48612b')
                put(s+side*.18,d,top+h+.08,.45,.27,.51,j%2?'#738940':'#637838')
              }
            }
          }
          continue
        }
        if(Math.abs(s-door)<.98)continue
        for(let l=0;l<5;l++){
          const d=.62+l*.55,y=ground(...at(s,d))
          put(s,d,y-.085,L/12+.02,.13,.58,['#647340','#77834a','#586d39'][(j+l)%3])
        }
        const y=ground(...at(s,3.25))
        put(s,3.25,y-.22,L/12+.01,.48,.18,west?'#9c9889':'#725c4b')
        if(j%3===1){
          const d=1.56+.35*Math.sin(j),g=ground(...at(s,d))
          put(s,d,g,.08,.92,.08,'#68533b')
          for(let k=0;k<12;k++){
            const a=k*2.4,r=.4*Math.sqrt(k/12)
            put(s+r*Math.cos(a),d+r*Math.sin(a),g+1-r+.09*Math.cos(k),.38,.32,.33,['#536732','#738046','#42582c'][k%3])
          }
        }
      }
    })
  }
  replaceDefault(cell,h,{id:west?'hilgard2673':'laLoma1644',height:west?7.62:8.24,blockedAt,draw})
}
