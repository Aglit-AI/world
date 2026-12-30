// Europe v1. Inferred streetfront courses in metres, adapted from
// regionalTrim families and buildingRegions facade and roof examples.
const profiles = new Map();
function register(names, cap, step, sill, overhang, accent) {
  for (const name of names) profiles.set(name, {cap, step, sill, overhang, accent});
}
register(['London','Dublin'], .48,.31,.34,.29,'light');
register(['Amsterdam','Copenhagen'], .45,.33,.31,.34,'light');
register(['Brussels'], .55,.36,.35,.35,'light');
register(['Paris'], .66,.42,.39,.43,'light');
register(['Vienna','Prague'], .63,.40,.38,.40,'light');
register(['Berlin'], .54,.32,.32,.30,'tone');
register(['Stockholm','Oslo','Helsinki'], .52,.24,.27,.25,'dark');
register(['Warsaw'], .43,.29,.30,.26,'tone');
register(['Rome','Lisbon'], .61,.36,.37,.39,'dark');
register(['Madrid'], .60,.38,.36,.37,'light');
register(['Barcelona','Istanbul'], .58,.33,.36,.38,'dark');
register(['Athens'], .49,.28,.30,.34,'tone');

// The streetfront caller also checks adjacent handmade work and context.
export function europeTrim(name, seed, b) {
  const p = profiles.get(name);
  if (!p || !b || b.protected || b.landmark || b.edited || b.reviewedShell ||
      b.heritage || b.measured || b.claimed || b.draw || b.entryId || b.name ||
      b.plan || b.profile || b.houseDistrict || b.metadata?.wikidata ||
      (b.detailTier != null && b.detailTier !== 4)) return;
  const widthFit = b.size < 100 ? -.04 : b.size > 420 ? .04 : 0;
  const rise = b.height < 9 ? -.04 : b.height > 19 ? .04 : 0;
  const variation = ((Math.imul(seed, 0x9e3779b1) >>> 0) % 5 - 2) * .012;
  return {
    cap: p.cap + rise + variation,
    step: p.step + widthFit / 2 + variation / 2,
    sill: p.sill + rise / 2 - variation / 2,
    overhang: p.overhang + widthFit,
    accent: p.accent
  };
}
