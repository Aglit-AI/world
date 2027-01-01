// Brno Architecture Manual C113, Morava Palace and the adjoining Doret Court.
// https://www.bam.brno.cz/en/object/c113-morava-palace
// Keep the two Overture outlines separate. Their shared party wall, courtyard
// and clipped corners must remain available to the street and doorway passes.
import {preserved} from '../handmade.js'

const wings = new Map([
  ['overture-7d6a7978-012a-4b2e-8ddf-f928b7e3f1cf', {
    levels: 5, use: 'office', design: 'urban', material: 'brick', coat: '#ad6954'
  }],
  ['overture-5ba3e524-1dd7-4478-98cc-12e943063a91', {
    levels: 7, use: 'retail', design: 'masonry'
  }]
])

function fit(h, wing) {
  if (preserved(h) || h.authored || h.edited || h.reviewedShell || h.campusArt ||
      h.profile || h.model || h.draw || h.part || h.lift || h.tiered || h.styleInfo ||
      h.design || h.interior || h.openings?.length || h.roofPhoto || h.roofEvidence ||
      h.roofHeight || h.shape && h.shape !== 'flat' || h.levels !== wing.levels ||
      h.metadata?.historic || h.metadata?.architecture || h.metadata?.['building:material'] ||
      h.metadata?.use || h.rim?.length !== 1 || h.kind && h.kind !== wing.use) return

  // Punched office windows facing the square, a continuous framed grid on
  // the taller commercial wing. Leave entrance selection, glazing, sills and
  // passage widths to the shared shell so they follow surveyed paths and grade.
  h.kind ??= wing.use
  h.design = wing.design
  h.shape = 'flat'
  h.pitched = false
  if (wing.material && !h.colour) {
    h.metadata = {...h.metadata, 'building:material': wing.material}
    h.colour = wing.coat
  }
}

export function apply(data, frame, key, i, j) {
  if (i !== 8948 || j !== 5613) return
  const parcels = data.applyParcels
  // These footprints arrive after the base vector tile. Work on the fresh
  // house copies only, never the cached Overture records.
  data.applyParcels = function(groups) {
    parcels.call(this, groups)
    for (const part of groups.values()) for (const h of part.houses) {
      const wing = wings.get(h.id)
      if (wing && !data.authoredSpans?.some(s => s.matchesSpan?.(h))) fit(h, wing)
    }
  }
}
