// Bogovićeva, opposite Prizemljeno sunce. OpenFreeMap / OpenStreetMap
// contributors, z14. Match the complete outline, not the buffered west block.
import {preserved} from '../handmade.js';

const shell = [[221,363],[269,364],[266,405],[258,405],[257,410],
  [245,411],[244,407],[241,408],[241,394],[222,394]];

function matches(ring, frame) {
  if (ring.length !== shell.length) return false;
  const vertices = ring.map(([x,z]) => [
    (frame.ox - 8919 + x/frame.span)*4096,
    (frame.oz - 5841 + z/frame.span)*4096
  ]);
  const at = (i,[u,v]) => Math.abs(vertices[i][0]-u)<.01 && Math.abs(vertices[i][1]-v)<.01;
  const start = vertices.findIndex((_,i) => at(i,shell[0]));
  return start >= 0 && [1,-1].some(dir => shell.every((point,i) =>
    at((start + dir*i + shell.length)%shell.length,point)));
}

export function apply(data, frame, key, i, j) {
  if (i !== 8919 || j !== 5841) return;
  for (const cell of data.cells.values()) for (const b of cell.houses) {
    if (b.height !== 11 || b.lift || b.rim?.length !== 1 || !matches(b.rim[0],frame)) continue;
    if (preserved(b) || b.authored || b.claimed || b.owner || b.reserved ||
        b.edited || b.handmade || b.reviewedShell || b.model || b.plan || b.landmark ||
        b.part || b.previewPart || b.measured || b.tagged || b.profile || b.heritage ||
        b.detailTier < 4 || b.coverageTier < 4 || b.design || b.levels || b.estimate ||
        b.colour || b.glass || b.fittings?.length || b.metadata?.architecture ||
        b.metadata?.historic || b.metadata?.['building:material']) continue;

    // Two tall principal registers below the attic cornice. Use the street
    // renderer's classical surrounds, projecting bands and divided glazing.
    // Keep the mapped roof, tenant bays, door offsets and walking surface.
    b.design = 'limestone';
    b.estimate = 2;
    b.colour = '#e4cfaa';
  }
}
