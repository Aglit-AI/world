// Artist finishes are suggestions for anonymous Tier 4 shells only. Never put
// these swatches in b.tile or the neighborhood sample index. No extra I/O.
//
// Jongno-gu, Gahoe-dong, small core around Bukchon-ro 11-gil. Reviewed
// 2026-12-28. Seoul's map and 2020 guide show the cluster and grey roofs.
// https://english.seoul.go.kr/service/amusement/traditional-culture/hanok-village-walking-tour-map/
// https://english.seoul.go.kr/wp-content/uploads/2020/05/INTO-SEOUL-2_con.pdf#page=37
// https://commons.wikimedia.org/wiki/File:Bukchon-ro_11-gil.jpg (37.583495,126.983273)
// https://hanok.seoul.go.kr/m/eng/town/town01.do (alterations and exceptions)
// Medium confidence for the family of hues. Bounds and size limits are
// conservative review limits, not surveyed parcel boundaries or an assertion
// of hanok construction. Keep the existing material, pitch and wall design.
// OpenFreeMap 20261220_080001_pt 14/13971/6343 (OSM contributors):
// 37.5834703,126.9833359 ~59 m² and 37.5834894,126.9834378 ~95 m²
// are spatial candidates only. 37.5836765,126.9833359 crosses the north
// limit. All three expose only render_height=5, render_min_height=0,
// insufficient for a use or style classification. No rule for Muak apartments.
const gahoe={id:'seoul-gahoe-11',south:37.58316,north:37.58365,west:126.98301,east:126.98360,
   minArea:40,maxArea:120,maxHeight:6,roof:['#535457','#606164','#595a5e','#646467']};
const districts=[gahoe];

function contains(d,p){
  return p&&p.lat>d.south&&p.lat<d.north&&p.lon>d.west&&p.lon<d.east;
}

// Negative filter only. Suppress warm lowRoof accents on these reviewed
// anonymous outlines, even when wings() falls back to a planar cap.
// Tile review (vertices in z14 extent 4096), 42 rings in a 204-unit square
// around (614,3136). 33 cross or miss the district, two outside area range,
// one neutral control at 37.5832801,126.9831669. Six warm candidates.
// A change of outline, tag set or generated swatch invalidates the match.
const reviewedTiles=new Map([
  ['13971/6343',new Map([
    [609,[609,3196,627,3190,626,3188,634,3185,641,3205,633,3207,631,3200,621,3204,624,3211,615,3214]],
    [635,[635,3163,656,3157,661,3175,655,3176,653,3167,645,3169,648,3177,639,3180]],
    [579,[579,3149,597,3149,597,3161,586,3161,586,3164,596,3164,596,3172,580,3173]],
    [615,[615,3134,630,3129,636,3151,628,3154,625,3142,618,3143]],
    [631,[631,3129,655,3122,658,3134,644,3138,648,3150,638,3152]],
    [640,[640,3182,661,3176,666,3194,656,3197,654,3189,643,3192]]
  ])]
]);
const warm=new Set(['#915b49','#7b685e','#796e65','#615e5a']);
export function reviewedShells(i,j){
  const rings=reviewedTiles.get(i+'/'+j);
  if(!rings)return;
  return (r,t,x0,z0,span)=>{
    const scale=4096/span;
    const target=rings.get(Math.round((r[0][0]-x0)*scale));
    if(!target||target.length!==2*r.length||t.render_height!==5||
       t.render_min_height!==0||Object.keys(t).length!==2)return;
    for(let k=0;k<r.length;k++){
      if(Math.abs((r[k][0]-x0)*scale-target[k*2])>.001||
         Math.abs((r[k][1]-z0)*scale-target[k*2+1])>.001)return;
    }
    return gahoe;
  };
}

// Called once at source ingestion. Use a positive list so even unparsed
// names, finishes, part identifiers and mixed uses veto the suggestion.
export function houseDistrict(row,way){
  const t=row.tags;
  if(!way||(t.building!=='house'&&t.building!=='detached'))return;
  for(const d of districts){
    if(!contains(d,row.center)||!(way.size>=d.minArea&&way.size<=d.maxArea))continue;
    for(const key in t){
      if(key==='building'||key==='source'||key.startsWith('addr:')&&key!=='addr:housename')continue;
      if(key==='building:levels'&&t[key]==='1')continue;
      return;
    }
    if(row.geometry.every(p=>contains(d,p)))return {district:d,ring:way.rim[0]};
  }
}

// Matching by center alone can transfer evidence to a merged tile block.
// Require the same corners (up to tile quantization), in either winding.
export function sameHouse(h,candidate,id){
  if(h.direct&&h.id!==id)return false;
  const r=h.rim[0],q=candidate.ring;
  if(h.rim.length!==1||r.length!==q.length||r.length>24)return false;
  const close=([x,z],[a,b])=>(x-a)**2+(z-b)**2<.6**2;
  return r.every(p=>q.some(v=>close(p,v)))&&q.every(v=>r.some(p=>close(p,v)));
}

// Recheck after survey, imagery, tenant and procedural enrichment. Missing
// detailTier alone never establishes eligibility.
export function fallbackRoof(b,tint){
  const d=b.houseDistrict||b.reviewedShell,m=b.metadata;
  if(!b.houseDistrict&&(!warm.has(tint)||b.tagged&&!b.unspecifiedShell||m?.use))return;
  if(!d||b.unknown!==true||b.detailTier!=null&&b.detailTier!==4||
     !(b.size>=d.minArea&&b.size<=d.maxArea&&b.height>0&&b.height<=d.maxHeight)||
     b.rim.length!==1||b.levels>1||b.name||b.kind||b.category||b.outlets?.length||
     b.part||b.tiered||b.stepped||b.lift||b.measured||b.surveyHeight||b.inferred||
     b.authored||b.protected||b.campusArt||b.model||b.profile||b.styleInfo||b.edited||
     b.east||b.heritage||b.residence||b.draw||b.entryId||b.fittings?.length||
     b.tile||b.nearTile||b.paletteTile||b.roofWarm||b.streetscape?.roofs?.length||
     b.shape||Number.isFinite(b.roofHeight)||m?.roofMaterial||m?.historic||m?.architecture||
     b.houseDistrict&&(m?.use!=='house'&&m?.use!=='detached'))return;
  return d.roof[(b.seed>>>13)%d.roof.length];
}
