// Lisbon, z14/7775/6278. Overture outlines from the Popular geography pack.
// T3 inferred limewash, painted render and clay tiles. Keep the existing
// wall renderer for doors, window glass, shopfronts and lighting.
const arrivals = [
  [38.71059,-9.142138], [38.70586,-9.143526], [38.705222,-9.145135],
  [38.715045,-9.141286], [38.713056,-9.143126], [38.716008,-9.148542],
  [38.7121827,-9.1528478], [38.7158578,-9.1584939], [38.7097848,-9.1415983],
  [38.7181138,-9.1500664], [38.7122664,-9.1497499], [38.7080502,-9.1410592],
  [38.7160214,-9.1414272], [38.7067493,-9.1549265], [38.709478,-9.147669],
  [38.705605,-9.141268]
]
const chiado = ["#eee1ca","#e8c782","#e4b8a4","#d4dcca","#f1e9d8","#bbced0"]
const riverside = ["#e5d6bf","#dfaf83","#c6d5d1","#e9dfcc","#dcc39d","#eee4d7"]
const clay = ["#b96c50","#b86546","#cb805a","#ad6248"]

function eligible(h){
  return h.source==="Overture" && h.id?.startsWith("overture-") &&
    h.size>=18 && h.height>=3 && h.rim?.[0]?.length>=3 &&
    !(h.authored || h.protected || h.campusArt || h.campus || h.edited ||
      h.profile || h.model || h.measured || h.part || h.lift || h.tiered ||
      h.reviewedShell || h.residence || h.heritage || h.detailTier<=2 ||
      h.coverageTier<=2 || h.draw || h.entry || h.entryId || h.interior ||
      h.openings || h.glass || h.fittings || h.styleInfo || h.material ||
      h.colour || h.nearCoat || h.streetscape?.wallTone ||
      h.metadata?.["building:material"])
}

export function apply(data,frame,key,i,j){
  if(i!==7775 || j!==6278 || !(frame.span>0))return
  const points=arrivals.map(([lat,lon])=>frame.position(lat,lon))
  const south=frame.position(38.7075,-9.15)[1]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(!eligible(h))continue
    const u=frame.ox-i+h.x/frame.span, v=frame.oz-j+h.z/frame.span
    if(!(u>=0 && u<1 && v>=0 && v<1))continue
    if(!points.some(([x,z])=>(x-h.x)**2+(z-h.z)**2<=220**2))continue
    const palette=h.z>south?riverside:chiado
    const seed=parseInt(h.id.slice(9,17),16)
    if(!Number.isFinite(seed))continue
    h.colour=palette[seed%palette.length]
    if(h.tile || h.nearTile || h.roofEvidence || h.roofPhoto || h.roofWarm ||
       h.metadata?.roofMaterial || h.streetscape?.roofTone || h.shape==="flat")continue
    if(h.pitched || h.shape==="hipped" || h.shape==="gabled")
      h.tile=clay[(seed>>>8)%clay.length]
  }
}
