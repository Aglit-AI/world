# World building coverage

**Precedence is 0 → 1 → 2 → 3 → 4.** Resolve overlaps at the exact covered footprint, level and component. Retain higher-priority work through loading and refresh. A lower tier may fill a gap without downgrading the owner.

Use the strongest evidence actually used for the named feature and revision. Record coverageTier separately from engine detailTier, review status, source permissions and training eligibility. These numbers are internal. Never label a whole city from a single building or a whole building from a roof.

| Tier | Required evidence | What it establishes |
| --- | --- | --- |
| 0 · Interior and exterior maps | Exact site and exterior map plus aligned plans for every level, with the exterior and surroundings documented. Match playable geometry, entrances, connections and both live maps. | Whole-building coverage requires independent review on that revision. A scoped pass covers that scope alone. |
| 1 · Site photography | Inspected exterior photos of this particular building and its surroundings, tied to the modeled location. | Site-specific facade, approach and context. Inferred interiors stay separately recorded. |
| 2 · Aerial reconstruction | Georeferenced aerial imagery sampled over the footprint and used to produce a feature in bulk. Retain provider, location and contribution. | Only the features derived from the image, such as roof colour. A provider region, footprint, height tag or available image by itself earns no credit. |
| 3 · Rules from examples | A reusable rule derived from handmade places and fitted to local measurements or footprint. Record the rule and version. | Plausible generated geometry, such as a repeated floor plate, room pattern or lift core. Never present inferred layouts as observed. |
| 4 · Default | Base renderer with no stronger contribution for this feature. | Ordinary fallback appearance. No coverage record means unknown, not a confirmed Tier 4 result. |

## Applying the rubric

Record buildingId, revision, scope, coverageTier, sourceIds and method in the private revision receipt. Keep each floor and feature distinct. A roof can be Tier 2 while the rooms are Tier 3. A map legend must state whether it shows candidates, generated output or verified gameplay. For mutually exclusive footprint counts, label the strongest observed contribution and keep other contributions inspectable. A draft, old numeric marker or listing cannot establish a pass. Missing evidence stays unknown. Protect authored work and keep all levels in scope. When evidence arrives, revise only affected areas and recheck dependent routes and maps.

## Previous conventions

- Tier 0 was independent approval for handmade work. Earlier reviews scoped to public areas cannot establish a complete building. Retain their component evidence.
- Tier 1 was the default for handmade work, including provisional interiors. The runtime uses it to protect authored content. Retain that protection when evidence is missing.
- Tier 2 appears on original survey and model outputs in src/berkeley/originalRegistry.js and originalTiles/index.json. This alone does not establish aerial use.
- The previous map grouped inferred styles under “Inferred style” in src/berkeley/coverage.js. No separate universal Tier 3 requirement was found. Reusable rules derived from handmade examples now belong here.
- Tier 4 included default procedural shells and some regional rules. Plain fallback remains Tier 4. A documented rule transferred from examples qualifies for Tier 3 on its fitted scope.

The old appearance panel grouped custom artwork, survey or material data, inferred style and defaults. Its categories do not map one-to-one onto evidence tiers. Preserve its historical numbers and do not migrate review status automatically.

## Private draft inventory

Run `node tools/building-coverage.mjs` to produce one local z14 sample tile per atlas city, listed campus anchor and selected district. Duplicate tiles are processed once. Run `python3 tools/building-roofs.py` with Pillow to sample available imagery. Both write only under tools/_local/workspace/generated/coverage-v1. Keys identify tile-local draft shapes, not ownership. The private batches are measurements of candidate geometry. Runtime fitting additionally checks actual frontages, grades, registered sites and existing interiors. Never publish raw evidence or replace stronger geometry from this inventory.

## Oblique aerial photographs and district rules

A high-angle photograph showing the sides of many buildings can support Tier 2 on individual visible features when the photo is matched to those footprints and used directly in bulk. A shared palette suggested by the view is Tier 3. Record which buildings and sides are visible, preserve better evidence and leave hidden sides and floors inferred. A skyline photo alone does not qualify the area for Tier 1. Top-down imagery can also inform a Tier 3 rule.

The first four skylineFamily entries in architecture.js use the following district references. The four linked angled photos were inspected directly on 29 December 2026. The chosen colors are illustrative. No exact facade match, camera calibration, source pixel measurement or training permission is implied.

0. [West Shinjuku](https://www.artefactoryimages.com/27609782/) — vary glass and pale solid framing within the office cluster.
1. [Seoul City Hall and plaza](https://data.si.re.kr/photo/05X11442Dc5000) — mix charcoal glazing with light frames and warm grey walls.
2. [Shanghai People's Square](https://service.shanghai.gov.cn/sheninfo/specialdetail.aspx?Id=c66e4740-d80c-4f68-90e8-cd972feec624) — mix blue-green glass, warm masonry and stone tones on towers around the square.
3. [Jamsil from Lotte World Tower](https://en.sedaily.com/finance/2026/07/26/ultra-pricey-single-homes-over-66-billion-won-got-461) — related white and grey finishes on residential towers only.

The map counts the saved footprint and roof batch separately from these runtime paint rules. The comparison previews reconstruct generic palettes on draft footprints using inferred heights and simplified rendering. They do not establish in-game appearance or independent approval.
