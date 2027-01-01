// EFTO-4251. OSM contributors, ODbL via durantBuildings. Esri World Imagery
// 37.86791,-122.26051 and Google Street View March 2025, 2417/2400 Durant.
// Heights, hidden fenestration, dormer depth and vestibule dimensions inferred.
import {replaceDefault,installed} from '../outline.js'

const sites=[
  [431330561,7338,-15064,7673,-12598,12,13.4],
  [431330573,7667,-16737,7811,-15601,4,6.95]
]
function stock(h){
  return !installed(h)&&[null,undefined,4].includes(h.detailTier)&&
    [null,undefined,4].includes(h.coverageTier)&&h.rim?.length===1&&
    !['part','planOnly','model','profile','draw','edited','reviewedShell','surveyHeight',
      'colonnade','mappedCanopy','mappedPost','entryId','hidden','lift','tiered',
      'claimed','reserved','owner','plan','entry','arrivalDoor','mappedEntry','residence',
      'anchor','reconstruction'].some(k=>h[k])&&!h.styleInfo?.spec&&h.front?.entrance==null&&
    !h.doors?.length&&!h.outlets?.length&&!h.physicsDoors?.length
}
function edge([x,z],[u,v]){
  const L=Math.hypot(u-x,v-z),c=(u-x)/L,s=(v-z)/L
  return {L,yaw:-Math.atan2(s,c),at:(t,y,d)=>[x+c*t+s*d,y,z+s*t-c*d],
    local:(a,b)=>[(a-x)*c+(b-z)*s,(a-x)*s-(b-z)*c]}
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const point=(a,b)=>frame.position(37.867+a/1e7,-122.259+b/1e7)
  for(const [way,a,b,c,d,n,height] of sites){
    const A=point(a,b),B=point(c,d),matches=[]
    const near=([x,z],[u,v])=>Math.hypot(x-u,z-v)<.8
    for(const cell of data.cells.values())for(const h of cell.houses){
      const r=h.rim?.[0]
      if(!r||r.length!==n)continue
      const k=r.findIndex((p,k)=>near(p,A)&&near(r[(k+n-1)%n],B))
      if(k>=0)matches.push({cell,h,k})
    }
    if(matches.length!==1||!stock(matches[0].h))continue
    const [{cell,h,k}]=matches,apt=n===12
    // Begin at southwest, walk east along Durant, then north.
    const ring=Array.from({length:n},(_,m)=>h.rim[0][(k+n-m)%n])
    const edges=ring.map((p,m)=>edge(p,ring[(m+1)%n]))
    const W=edges[0].L,door=W*(apt?.5:.82),half=apt?1.02:.77
    const gaps=[[door-half,door+half]]
    if(apt)gaps.unshift([.48,W*.135])
    const blockedAt=(x,z)=>edges.some(({local,L},m)=>{
      const [t,d]=local(x,z)
      return Math.abs(d)<.23&&t>=-.1&&t<=L+.1&&(m!==0||!gaps.some(([l,r])=>t>l&&t<r))
    })
    replaceDefault(cell,h,{id:'durant-west-'+way,height,blockedAt,
      draw(b,ctx){shell(edges,apt,door,half,gaps,b.base,b.eave-b.base,ctx);yard(edges[0],apt,door,b.base,ctx)}})
  }
}
function shell(edges,apt,door,half,gaps,base,H,{box,quad,tri}){
  const wall=apt?'#a36342':'#c19d7e',trim='#f2e7cf',ink='#333436',roof='#46444a'
  const W=edges[0].L
  for(const [m,{L,at,yaw}] of edges.entries()){
    const front=m===0
    function block(x,y,d,w,h,t,color){
      if(w>0&&h>0)box(...at(x,base+y,d),w,h,t,yaw,color)
    }
    function strip(l,r,lo,hi,d,t,color){
      block((l+r)/2,(lo+hi)/2,d,r-l,hi-lo,t,color)
    }
    function sash(x,y,w,h,d=0,lights=2){
      const frame=apt?trim:'#ede0c3'
      block(x,y,d+.06,w,h,.06,'#334450')
      block(x,y+h*.26,d+.022,w-.09,h*.41,.025,'#637780')
      for(let k=0;k<=lights;k++)block(x-w/2+k*w/lights,y,d-.015,.075,h,.09,frame)
      for(const dy of [-h/2,h*.07,h/2])block(x,y+dy,d-.04,w+.12,.08,.1,frame)
      block(x,y-h/2-.06,d-.06,w+.23,.1,.21,frame)
    }
    const clear=apt?2.65:2.45
    let last=0
    if(front)for(const [l,r] of gaps){
      strip(last,l,-.65,clear,.2,.17,wall)
      for(const x of [l-.08,r+.08])block(x,clear/2,.57,.15,clear,1.05,wall)
      strip(l,r,clear,clear+.12,.54,1.13,trim)
      last=r
    }
    strip(last,L,-.65,clear,.2,.17,wall)
    strip(0,L,clear,H,.2,.17,wall)
    if(apt){
      strip(0,L,H-.24,H+.32,.08,.31,wall)
      strip(-.06,L+.06,H+.32,H+.44,.08,.42,trim)
      strip(0,L,2.63,2.79,.045,.22,'#814931')
    }else{
      for(let y=clear+.14;y<H-.12;y+=.18)block(L/2,y,.095,L,.026,.05,'#a88367')
      block(L/2,3.42,-.035,L,.2,.32,trim)
      block(L/2,H-.16,0,L+.5,.32,.66,trim)
    }
    if(!front){
      const count=Math.max(1,Math.floor(L/(apt?3.5:4)))
      for(let k=0;k<count;k++)for(const y of apt?[4.38,7.6,10.8]:[1.85,5.12])
        sash((k+.5)*L/count,y,1.32,1.84)
      continue
    }
    // Open recess and paired pilasters. No threshold collider.
    for(const side of [-1,1]){
      const x=door+side*(half+.19)
      block(x,1.7,-.26,.32,3.4,.52,trim)
      for(const y of [.27,3.26])block(x,y,-.27,.5,.39,.64,trim)
    }
    block(door,3.58,-.33,2*half+1.27,.27,1.16,trim)
    block(door,3.77,-.39,2*half+1.43,.12,1.21,trim)
    for(const side of [-1,1]){
      block(door+side*(half+.04),1.27,.91,.1,2.54,1.8,ink)
      block(door+side*(half+.2),2.37,-.59,.18,.46,.15,ink)
    }
    block(door,2.54,.73,2*half,.14,1.98,ink)
    if(apt){
      for(let k=-3;k<=3;k++)block(door+k*.31,3.13,-.24,.15,.47,.27,trim)
      for(const y of [2.78,3.41])block(door,y,-.27,2.81,.12,.42,trim)
    }
    if(!apt){
      for(let y=.21;y<2.45;y+=.18)block(door/2-.48,y,.088,door-.96,.027,.055,'#a88367')
      for(const f of [.155,.375,.59,.82]){
        sash(W*f,5.14,1.14,1.93,0,1)
        if(f<.8)sash(W*f,1.83,1.34,1.98,0,1)
      }
      continue
    }
    for(const f of [.083,.389,.611,.917]){
      const x=W*f
      block(x,5.96,.013,2.52,1.32,.15,trim)
      block(x,5.96,-.09,.63,.79,.1,'#d3c5ac')
      for(const y of [4.38,7.6,10.8])sash(x,y,2.36,2.02,-.08,3)
      if(f>.15)sash(x,1.51,1.35,1.23)
    }
    for(const f of [.225,.775]){
      const x=W*f
      block(x,7.92,-.32,1.82,11.6,1.02,'#995437')
      for(const side of [-1,1]){
        const p=at(x+side*.9,0,-.82),q=at(x+side*1.56,0,.12)
        const flank=edge([p[0],p[2]],[q[0],q[2]])
        const panel=(y,w,h,t,col)=>box(...flank.at(flank.L/2,base+y,-side*t),w,h,.095,flank.yaw,col)
        panel(7.94,flank.L,11.58,0,wall)
        for(const y of [4.38,7.6,10.8]){
          panel(y,.84,2.04,.065,trim)
          panel(y,.69,1.89,.13,'#53626b')
        }
      }
      for(const y of [4.38,7.6,10.8])sash(x,y,1.32,1.99,-.93)
      sash(x,1.5,1.2,1.25)
      block(x,H-.83,-.4,2.2,.22,1.18,trim)
      block(x,H+.33,-.42,2.04,.18,1.12,trim)
    }
    strip(.22*W,.78*W,H-1.12,H+.27,-.09,.26,trim)
    for(let k=-4;k<=4;k++)block(door+k*1.1,H-.37,-.26,.13,1.28,.17,'#d8ccb9')
    for(const y of [4.58,7.77,10.96]){
      sash(door,y,1.04,1.78)
      block(door,y-.92,-.64,2.98,.1,1.45,ink)
      block(door,y+.04,-1.33,2.98,.065,.07,ink)
      for(let k=-6;k<=6;k++)block(door+k*.24,y-.44,-1.33,.034,.96,.04,ink)
    }
    for(const dx of [-.29,.29])block(door+dx,8.9,-1.48,.05,10.1,.055,ink)
    for(let y=4;y<14;y+=.36)block(door,y,-1.48,.59,.04,.045,ink)
  }
  const {at,yaw}=edges[0],Y=base+H
  if(apt){
    const pts=edges.map(e=>e.at(0,Y,0))
    // Front bar, inset spine and rear bar, retaining both open side courts.
    for(const [a,b,c,d] of [[0,1,2,11],[10,3,4,9],[8,5,6,7]])
      quad(pts[a],pts[b],pts[c],pts[d],'#e6e2da')
    for(const f of [.26,.69])box(...at(f*W,Y+.23,5.4),1.45,.46,1.84,yaw,'#929091')
  }else{
    const D=edges[1].L,p=(x,d,h=0)=>at(x,Y+h,d)
    const a=p(-.42,-.42),b=p(W+.42,-.42),c=p(W+.42,D+.42),d=p(-.42,D+.42)
    const s=p(W/2,W/2,2.45),n=p(W/2,D-W/2,2.45)
    tri(a,b,s,roof);quad(b,c,n,s,'#525057');tri(c,d,n,roof);quad(d,a,s,n,'#3c3b41')
    box(...p(W/2,1.63,.82),2.48,1.64,2.34,yaw,trim)
    box(...p(W/2,.44,1),1.86,.87,.1,yaw,'#3c4b52')
    box(...p(W/2,1.6,1.69),2.85,.17,2.74,yaw,roof)
  }
}

// Street View: hedge stops short of the eastern walk. Keep the drive and
// both portals open. Planting widths and crown heights inferred from imagery.
function yard({at,L,yaw},apt,door,base,{box,quad,tri,ground}){
  const point=(x,y,d)=>{
    const p=at(x,0,d)
    const g=ground?.(p[0],p[2])
    p[1]=(Number.isFinite(g)?g:base)+y
    return p
  }
  const bed=(l,r,a,b,tone)=>{
    quad(point(l,.045,a),point(r,.045,a),point(r,.045,b),point(l,.045,b),tone)
  }
  function crown(x,y,d,w,h,r,palette){
    const o=point(x,y,d)
    const layer=(k,v,s)=>{
      const a=k*Math.PI/4
      return [o[0]+w*s*Math.cos(a),o[1]+h*v,o[2]-r*s*Math.sin(a)]
    }
    for(let k=0;k<8;k++){
      const p=layer(k,-.24,1),q=layer(k+1,-.24,1)
      const u=layer(k,.54,.79),v=layer(k+1,.54,.79)
      tri(q,p,layer(0,-1,0),palette[0])
      quad(p,q,v,u,palette[1])
      tri(u,v,layer(0,1,0),palette[2])
    }
  }
  const deep=['#263e2b','#3c6334','#628344'],leaf=['#34552b','#577a33','#89a849']
  const path=apt?1.94:5.05
  bed(door-.94,door+.94,-path,-.02,'#bba990')
  for(let d=.7;d<path;d+=1.08)bed(door-.93,door+.93,-d-.022,-d,'#887b6c')
  if(apt){
    for(const [l,r] of [[L*.15,door-1.65],[door+1.65,L-.32]]){
      bed(l,r,-1.67,-.14,'#62543b')
      for(let t=l+.52,k=0;t<r;t+=.95,k++){
        crown(t,.69,-1.02,.7,.72+.14*Math.sin(k*3.7),.56,k%3?deep:leaf)
        crown(t-.32,.39,-1.43,.46,.41,.31,leaf)
      }
      box(...point((l+r)/2,.08,-1.72),r-l,.16,.13,yaw,'#96836d')
    }
    // Short metal fence returns, leaving the service opening unobstructed.
    for(const x of [.21,L-.12]){
      for(let k=0;k<9;k++)box(...point(x,.86,-.18*k),.045,1.72,.045,yaw,'#303033')
      for(const y of [.24,1.55])box(...point(x,y,-.72),.065,.06,1.52,yaw,'#303033')
    }
    return
  }
  const end=door-1.19
  bed(.1,end,-4.94,-.24,'#68834a')
  for(let x=.5;x<end;x+=.8){
    box(...point(x,.76,-4.4),.86,1.5,.85,yaw,'#395930')
    crown(x,1.43,-4.42,.6,.35,.55,deep)
  }
  for(let x=.15;x<end;x+=.21)box(...point(x,.82,-3.91),.036,1.64,.036,yaw,'#303734')
  for(const y of [.3,1.55])box(...point(end/2,y,-3.91),end,.06,.055,yaw,'#303734')
  // Forked, tapered trunks and overlapping foliage clusters.
  function limb(a,b,r,t){
    const p=(o,k,w)=>[o[0]+w*Math.cos(k*Math.PI/3),o[1],o[2]-w*Math.sin(k*Math.PI/3)]
    for(let k=0;k<6;k++)quad(p(a,k,r),p(a,k+1,r),p(b,k+1,t),p(b,k,t),'#604533')
  }
  for(const [x,d,s] of [[2.1,-2.7,1],[5.36,-2.13,.78]]){
    const crotch=point(x+.12,2*s,d)
    limb(point(x,-.1,d),crotch,.23*s,.14*s)
    for(let k=0;k<6;k++){
      const a=k*2.4,dx=Math.sin(a)*1.26*s,dz=Math.cos(a)*.91*s
      const y=(4.1+.38*(k%3))*s
      limb(crotch,point(x+dx,y,d+dz),.105*s,.045*s)
      crown(x+dx,y+.28,d+dz,1.63*s,1.72*s,1.39*s,k%2?leaf:deep)
    }
    crown(x,6.05*s,d,1.93*s,1.42*s,1.75*s,leaf)
  }
}
