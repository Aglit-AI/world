// Rådstuplassen 9, Bergen. OpenStreetMap contributors via OpenFreeMap, z14.
// Blix elevation and plans, Bergen Byarkiv, Bergen byleksikon /arkiv/1424539.
// Tier 3 fit of the projecting three-light gable and stepped eaves. The
// merged courtyard outline has no feature ID. Leave stock doors, walls,
// threshold, tower footprint and the adjacent northern block untouched.
import * as T from 'three'
import {preserved} from '../handmade.js'

const id='bergen-brannstasjon-1774-3985'
const outline=[[1882,3956],[1845,4042],[1781,4007],[1782,4005],[1775,4004],
  [1771,3999],[1772,3989],[1776,3986],[1774,3985],[1801,3918],[1821,3927],
  [1797,3984],[1826,3997],[1830,3994],[1848,3946],[1842,3944],[1844,3938],
  [1857,3943],[1858,3941],[1882,3952]]

function stock(h){
  // OpenFreeMap uses 5 for an unknown height. estimateHeights can
  // replace it before visits run. Accept only its ordinary floor formula.
  const estimated=Number.isInteger(h.estimate)&&h.estimate>=1&&h.estimate<=6&&
    Math.abs(h.height-(3.2*h.estimate+.85))<1e-6
  return h.unknown===true && !h.levels && (h.height===5||estimated) &&
    h.pitched===(h.height<16) && h.rim?.length===1 && !preserved(h) &&
    !(h.claimed||h.owner||h.reserved||h.authored||h.edited||h.model||
      h.draw||h.campusArt||h.profile||h.reviewedShell||h.structureKind||
      h.lift||h.part||h.hidden||h.tiered||h.stepped||h.heritage||h.plan||
      h.roofPhoto||h.roofEvidence||h.roofHeight||h.pitchedRoof||
      h.measured||h.surveyHeight||h.houseDistrict||h.inferred||h.partSlope||
      h.metadata?.roofShape||h.metadata?.roofMaterial||h.metadata?.['roof:shape']||
      h.metadata?.['roof:height']||h.metadata?.['roof:material']||h.tile||
      h.roofBudget||h.ridges?.length||h.plateau||h.east||h.styleInfo?.mode||
      h.shape||h.styleInfo?.spec||h.metadata?.historic||h.mountedFloor||
      h.fittings?.length||(h.detailTier??4)<=3||(h.coverageTier??4)<=3)
}

export function apply(data,frame,key,i,j){
  if(i!==8434||j!==4721||!(frame.span>0))return
  const points=outline.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,
    (j-frame.oz+v/4096)*frame.span])
  const near=([x,z],[a,b])=>Math.hypot(x-a,z-b)<.01
  function matches(h){
    if(!stock(h)||h.rim[0].length!==points.length)return false
    const ring=h.rim[0], start=ring.findIndex(p=>near(p,points[0]))
    return start>=0 && points.every((p,k)=>near(p,ring[(start+k)%ring.length])) &&
      !data.authoredSpans?.some(s=>s.matchesSpan?.(h))
  }
  let target
  for(const cell of data.cells.values()){
    if(cell.sites?.some(s=>s.id===id))return
    for(const h of cell.houses)if(matches(h)){
      if(target && target.h!==h)return
      target={cell,h}
    }
  }
  if(!target?.cell.sites)return
  const {cell,h}=target
  cell.sites.push({id,kind:'monument',detailTier:3,x:h.x,z:h.z,
    draw(site,ground,kit){
      if(!cell.houses.includes(h)||!matches(h))return
      // Visits draw before footprint() builds a separate shell. Mirror its
      // support grade and district.js roof reserve for this 532 m² wing.
      const datum=h.anchor||h
      let grade=ground(datum.x,datum.z)
      for(const [x,z] of datum.supportPoints||[]){
        const y=ground(x,z)
        if(Number.isFinite(y))grade=Math.max(grade,y)
      }
      const deck=['urban','brick','limestone','rowhouse','glass','masonry'].includes(h.design)||
        (!h.design&&(h.height>17||['museum','library','school'].includes(h.kind)))
      const rise=deck?0:Math.min(h.height-2.9,3,h.height*.23,Math.sqrt(h.size)*.16)
      const eave=h.eave??(grade+h.height-rise)
      if(Number.isFinite(eave))gable(points[8],points[9],eave,kit)
    }})
}

// Local +Z points into the wing. The short transverse roof returns into
// the deck. All masonry stops at the reveals, including behind the glass.
function gable([x,z],[a,b],top,{box,quad,tri,parent}){
  const length=Math.hypot(a-x,b-z), c=(a-x)/length, s=(b-z)/length
  const yaw=-Math.atan2(s,c)
  const brick='#a45e48', stone='#d7c4a4', slate='#465457', iron='#35444a'
  function pt(u,y,v){
    // The generated 6.09 m wing reaches past edge 8. Project the front
    // beyond its apron and keep the return embedded in the existing slope.
    if(project)v-=.9
    u+=length*.52
    return [x+c*u-s*v,top+y,z+s*u+c*v]
  }
  function block(u,y,v,w,h,d,t,role){
    box(...pt(u,y,v),w,h,d,yaw,t,role)
  }
  let project=false
  const mid=-length*.02
  block(mid,-.07,-.06,length,.14,.2,stone)
  block(mid,.045,-.08,length,.09,.26,slate)
  for(const side of [-1,1]){
    const end=side<0?-length*.52:length*.48
    const span=Math.abs(end)-2
    block(end/2+side,.2,.09,span,.24,.28,brick)
    block(end/2+side,.35,.06,span,.07,.4,slate)
    for(let k=0;k<9;k++)block(side*(2.1+k*(span-.2)/8),.19,-.09,.14,.18,.15,stone)
  }
  project=true
  block(0,.03,.45,3.84,.16,1.2,stone)
  const rear=2.7, half=1.9, shoulder=1.85, peak=4.1
  block(0,.19,.01,3.8,.38,.32,brick)
  block(0,.39,-.04,3.88,.1,.46,stone)
  block(0,shoulder/2,rear-.09,3.8,shoulder,.18,brick)
  for(const side of [-1,1]){
    block(side*1.8,shoulder/2,rear/2,.2,shoulder,rear,brick)
    block(side*1.55,1.145,.01,.7,1.41,.32,brick)
    block(side*1.78,1,-.16,.29,2,.22,stone)
    block(side*.43,1.145,.01,.18,1.41,.32,stone)
    const u=side*half
    const slope=[pt(u,shoulder,-.24),pt(0,peak,-.24),pt(0,peak,rear),pt(u,shoulder,rear)]
    quad(...(side>0?slope:slope.reverse()),slate)
    const rake=(x,y)=>pt(side*x,y,-.27)
    const lip=[rake(half+.08,shoulder),rake(0,peak+.1),rake(0,peak-.1),rake(half-.08,shoulder)]
    quad(...(side<0?lip:lip.reverse()),stone)
  }
  tri(pt(-half,shoulder,-.15),pt(0,peak,-.15),pt(half,shoulder,-.15),brick)
  tri(pt(half,shoulder,rear),pt(0,peak,rear),pt(-half,shoulder,rear),brick)
  block(0,peak,.5*rear-.1,.12,.14,rear+.4,iron)
  const glass=new T.MeshStandardMaterial({color:0x89acb6,roughness:.16,
    transparent:true,opacity:.48,depthWrite:false,side:T.DoubleSide})
  const pane=new T.PlaneGeometry(.68,1.41)
  pane.addEventListener('dispose',()=>glass.dispose())
  for(const u of [-.86,0,.86]){
    const mesh=new T.Mesh(pane,glass)
    mesh.position.set(...pt(u,1.145,.015))
    mesh.rotation.y=yaw
    parent.add(mesh)
    block(u,1.145,-.02,.04,1.41,.07,iron,'windowFrame')
    block(u,1.43,-.02,.68,.05,.07,iron,'windowFrame')
    for(const side of [-1,1])block(u+side*.32,1.145,-.02,.04,1.41,.07,iron,'windowFrame')
    for(let n=0;n<8;n++){
      const p=n*Math.PI/8,q=(n+1)*Math.PI/8
      const arc=(r,t)=>pt(u+r*Math.cos(t),1.85+r*Math.sin(t),-.17)
      quad(arc(.33,q),arc(.4,q),arc(.4,p),arc(.33,p),stone)
    }
  }
}
