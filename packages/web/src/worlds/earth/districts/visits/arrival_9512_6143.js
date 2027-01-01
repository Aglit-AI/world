// Kadikoy Crocodile, Popular geography 14/9512/6143 (OSM contributors).
// T3 inference only. Narrow shopfront plots, plaster apartment blocks and
// broad concrete frontages. No surveyed colours, floor counts or roof geometry changes.
const plaster = [
  ['#e5d6ba','#435758'], ['#ceb49d','#53453f'], ['#deded1','#40525c'],
  ['#dbc19a','#665444'], ['#bfcac2','#394e52'], ['#e6cfc5','#674e49']
]

export function apply(data,frame,key,i,j){
  if(i!==9512 || j!==6143)return
  const [x,z]=frame.position(40.9900433,29.02441771)
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected || b.authored || b.campusArt || b.profile || b.model ||
       b.edited || b.draw || b.styleInfo || b.heritage || b.residence ||
       b.part || b.lift || b.tiered || b.stepped || b.mappedCanopy ||
       b.mappedPost || b.colonnade || b.fittings?.length || b.interior ||
       b.colour || b.glass || b.material || b.metadata?.historic ||
       b.metadata?.architecture || b.metadata?.['building:material'] ||
       (b.detailTier ?? 4)!==4 || (b.coverageTier ?? 4)!==4)continue
    const ring=b.rim?.[0]
    if(!ring || ring.length<3)continue
    let dx=0,dz=0,longest=0,nearest=Infinity
    for(let k=0;k<ring.length;k++){
      const [u,v]=ring[k], [a,c]=ring[(k+1)%ring.length]
      dx+=u-x
      dz+=v-z
      longest=Math.max(longest,Math.hypot(a-u,c-v))
      nearest=Math.min(nearest,Math.hypot(u-x,v-z))
    }
    if(nearest>420 || longest<3)continue
    const seed=Math.round(dx/ring.length)*17+Math.round(dz/ring.length)*31
    const broad=longest>24 || b.height>23
    const narrow=longest<11 && b.height<10
    const [coat,frameColour]=plaster[Math.abs(seed)%plaster.length]
    const floors=b.levels || Math.max(1,Math.min(24,Math.round(((b.eave-b.base)||b.height||3.25)/3.25)))
    b.colour=broad ? ['#cdc6b8','#d8d3c6','#c6c4ba'][Math.abs(seed)%3] : coat
    b.styleInfo={
      type:broad?'concrete':narrow?'modern':'apartments',
      mode:'flat', floors, coat:b.colour, frame:broad?'#465159':frameColour,
      tile:b.tile || (b.pitched?'#a86348':'#85817a')
    }
  }
}
