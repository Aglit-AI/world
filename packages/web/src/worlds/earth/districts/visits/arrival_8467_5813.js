// Meyrin, CERN arrival 46.2336541 N 6.0552853 E. Local Popular z14 pack,
// OpenFreeMap / OSM contributors. T3 inferred finishes only. Each key
// identifies a mapped tile vertex and ring length, independent of winding.
// Exclude the Globe (2479,1748), raised galleries and their supports.
import {preserved} from '../handmade.js'

const finishes = new Map()
function group(wall, roof, keys) {
  for (const key of keys.split(/\s+/)) finishes.set(key, [wall, roof])
}

// Visitor approach, dark cladding and folded metal roofs
group('#737e82', '#49565e', '2434.2056.25 2648.1966.12 2376.2044.6 2630.1747.8')
// Roadside halls, aluminium and concrete
group('#c8c9c3', '#828f97', '2234.1823.18 2156.2003.15 2351.2053.9 2308.2157.14 2234.2224.9 2139.2221.10')
// North service court
group('#b7b6aa', '#697579', '2278.1670.6 2230.1707.4 2157.1687.5 2137.1662.5 2096.1603.4 2140.1572.4 2262.1647.4 2391.1572.4 2313.1666.10 2466.1456.10 2387.1451.5 2281.1443.4')
// West approach
group('#d4d0c2', '#788589', '2113.2062.4 2072.2089.8 2095.2167.4 2132.2163.4 2175.2166.4 2152.2129.8 2178.2228.4 2283.2231.4 2200.2158.4 2338.2241.5 1982.1975.4 1934.1973.6 1897.1780.4 1936.1821.4 2043.1576.4')

// Outer north and northwest service buildings
group('#bdc4c3', '#717e85', '1962.1348.28 1882.1874.4 2338.1494.4 2331.1500.4 2265.1483.4 2403.1367.4 2201.1375.4')
// Southwest approach and low annexes
group('#c8bfae', '#786f65', '1908.2031.4 2009.2125.6 2009.2126.4 2050.2204.4 2065.2210.4 2182.2338.8 2330.2356.4 2209.2343.8')
group('#abb7ba', '#57656c', '1960.2058.5 1931.2114.14 2006.2133.9 2744.2200.4 2706.2215.4')

export function apply(data, frame, key, i, j) {
  if (i !== 8467 || j !== 5813) return
  for (const cell of data.cells.values()) for (const h of cell.houses) {
    if (h.rim?.length !== 1 || preserved(h) || h.detailTier < 3 || h.coverageTier < 3 ||
        h.owner || h.claimed || h.authored || h.edited || h.model || h.profile ||
        h.draw || h.styleInfo || h.campusArt || h.part || h.previewPart || h.tiered ||
        h.lift || h.steps || h.structureKind || h.mappedPost || h.reviewedShell ||
        h.residence || h.colonnade || h.design || h.landmark || h.houseDistrict ||
        h.nearCoat || h.nearTile || h.colour || h.tile || h.glass || h.roofEvidence ||
        h.metadata?.roofMaterial || h.metadata?.['building:material']) continue
    const ring = h.rim[0]
    for (const [x,z] of ring) {
      const u = (frame.ox - i + x / frame.span) * 4096
      const v = (frame.oz - j + z / frame.span) * 4096
      const a = Math.round(u), b = Math.round(v)
      if (Math.hypot(u-a,v-b) > .2) continue
      const palette = finishes.get([a,b,ring.length].join('.'))
      if (!palette) continue
      h.colour = palette[0]
      h.tile = palette[1]
      break
    }
  }
}
