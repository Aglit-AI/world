# Historical examples only. Do not dispatch these prompts.

# Pilot proposal · Artist-led World development

**Authorized trial.** Apply [connected batches](CONNECTED-BATCHES.md) to assigned routes. Use receipt checks and escalate only changes or blockers. Keep the current fidelity, ownership and review requirements. This document does not start work, change permissions, authorize a release or reopen a canceled assignment.

## What changes

A person chooses the district and the next connected gap. Software tracks assignment, revisions, outstanding checks and exceptions. The original artist researches, builds, integrates and walks the result. An independent reviewer still verifies it. A coordinator reads only exceptions that need judgment. No model wakes up to ask another model whether it is done.

Use the existing [district skill](SKILL.md), [assignment briefs](ONE-SHOT.md) and [coverage rubric](COVERAGE.md). The pilot changes coordination, never the standard for a place. Record the pilot in existing private receipts. Keep project identifiers, account data, chat histories, internal links and usage records out of public files.

## One assignment from start to finish

1. **Select a route.** Start at a Popular arrival, face the weakest connected block and follow both sides to a named junction. Record start, look, reverse and aerial cameras, the current build and the baseline views. For regional expansion, plan roughly five Tier 3, three Tier 2 and two Tier 1 work units per ten. Finish a continuous street before adding isolated sites. Explicit Tier 0 commissions keep their full scope.
2. **Claim once.** A district is a work list. Each building keeps one canonical ID, module and artist across all floors and visits. Check aliases, footprints, parked work, outstanding patches and live registrations. Use the original chat for an existing owner. Give new owners independent chats with short briefs. No subagents, conversation forks or recursive dispatch. Never reassign because a status read timed out.
3. **Share observations.** Use one indexed evidence packet for up to five adjacent properties. Link the original aerials, obliques, street photos, surveys, LiDAR and floor plans. Store date, extent, coordinate frame, what each source supports, conflicts and uncertainty. Each artist inspects the relevant originals. Reopen research only for missing, changed or contradictory evidence. Preserve the distinction between surveyed, observed and inferred details.
4. **Build in place.** First connect terrain, paths, banks, streets, trees and surrounding exteriors. Then refine individual façades, openings and interiors in the same coordinates. Preserve completed floors, maps, people, species and collision. Use the current character, water and species systems. Give speakers a rotating set of at least three sourced local observations. Answer any question in the same exchange. Check the actual encounters and Species Book discovery.
5. **Integrate as part of the job.** No additional routine permission request. Recheck ownership, the registered project, the current base hash and dependency hashes. Save only the claimed file atomically through the existing write guards. Run the serialized index writer yourself at first working save per SKILL.md. Publish updates directly to synced Dev. Compare against pending work first. If the desired hash is present, verify it instead of applying twice. If the base changed, return the affected hunk to its owner. Preserve unrelated edits. A private diff is pending work.
6. **Prove what shipped.** Record the saved hash, registration, direct and hosted Dev hashes and served build. Verify that the intended object replaces any fallback. Record version-control commit and merge separately from a Dev save. Keep release gates unchanged. A successful chat or a matching file hash cannot establish visual quality.
7. **Walk and review.** Use the approved isolated guest and the saved cameras. Capture cold and settled views, reverse direction, oblique sides and aerial context. Walk both ways, pause and reverse on stairs and entrances, check glass inside and outside, collision, floors and maps. Repeat after streaming out and back. Apply the full site rubric and independent review. A missing view, partial load or blocked walk stays UNKNOWN. Route defects to the same artist with location, build and one concrete reproduction.
8. **Close the loop once.** The evening view reads changed receipts only. Show real matched pairs, changed files, current build, walkthrough status, unresolved issues and a direct return camera. Keep every prior iteration. A failed comparison stays visible. No summary rewriting, automatic sign-off or idle polling.

## Reuse without losing character

Reuse a construction method when the observed elements repeat. Keep the dimensions, variations, materials and exceptions local to the building. Never transfer an entire façade, floor plan or inferred site fact to a different property just because it looks similar.

| Element | Share within the site | Preserve explicitly |
| --- | --- | --- |
| Window bays | One bay builder and a measured sequence of positions | Irregular intervals, corner returns, blind bays, mullions, true glazing, depth and damaged or altered openings |
| Stairs and plinths | One flight definition for rendering, walk surface, contacts and maps | Separate upper and lower landings, actual grade at each toe, clearances, rail profiles and accessible routes |
| Towers and roofs | A roof section, tile layout or arch profile | Different silhouettes, counts, pitches, ornaments and junctions on each side |
| Floors | Repeated structural grid and service cores where supported | Every level’s measured deviations, room boundaries, door swings, circulation, furnishings and map labels |

Inspect existing helpers in `src/worlds/earth/architecture/facades.js`, `wallDetail.js`, `parts.js` and `timberHall.js` before adding a new one. Start with a local helper. Extract shared code only when a second verified use demonstrates the same construction rule. Preserve authored protection flags and bespoke geometry.

**Example — Royce Hall.** Share the arch profile. Specify three upper openings on the west tower and two on the east. Verify each silhouette from the court and each return from an oblique view. The guide can explain the asymmetry in one line.

**Example — a palace gate.** Fit the podium, stair flights and pavilion as separate measured features. Inspect whether a mapped footprint represents stairs before drawing walls on it. Sample both lower landings and check that decorative roofs have supports. Preserve the open passage and drainage. Do not solve a floating structure by raising the entire neighborhood.

## Resolve conflicting evidence before modeling

Record a compact decision for each disputed dimension. Keep the feature ID, units, datum, competing values, chosen value, source, date, confidence and what would overturn the choice. Put these decisions in the opening brief. The artist still checks the originals. Reuse the decision across repeated elements only when applicability is established.

For footprints use the aligned plan or surveyed outline. For heights compare like datums and prefer applicable site measurements or dimensioned sections over generic map extrusion tags. For finishes and alterations use dated site views. A historical section can guide proportions without proving current conditions. If reliable contemporary evidence disagrees, retain both readings and explain the choice. Return unresolved silhouette or clearance conflicts for focused review.

In the Zhendu comparison, the [Palace Museum historical section](https://img.dpm.org.cn/Uploads/pdf/2198/T00018_00.pdf) supports a 16.16 m gate ridge and 12.08 m gallery ridges above grade. The platform rises are 3.22 m and 2.56 m. Keep 21 m and 15 m map tags for identifying the source parts only in this reconstruction. Recheck the central opening, posts, roof returns, stair toes and lateral joints. Preserve physical depth, separate supports and the local silhouette. A detailed texture on an inaccurate mass still fails review.

## Minimal operating contract

Use existing private assignment and evidence records. The following is a proposed view of those records, not a second database or a new service.

| Record | Minimum fields |
| --- | --- |
| Claim | Canonical site and route, owner, exclusive paths, shared writer, dependencies, holds |
| Evidence | Reference IDs, covered features, dates, coordinate frame, unknowns, camera IDs |
| Delivery | Base and resulting hashes, registration, direct and hosted build, commit and merge state |
| Review | Before and after IDs, camera match, both walks, independent reviewer, coverage gaps, next action |
| Cost | Model, effort, calls, cached input, uncached input, output, measured account usage if available, retries and elapsed time |

Respond to an explicit assignment, saved revision, review result or reported failure. Deduplicate by site, scope and base revision. On an ambiguous write, read back the target first. On an unavailable device, retain ownership and pending work. A failed tool call must never trigger a new writer. Escalate only an ownership conflict, disputed evidence, repeated failure or shared-engine change. Send the specific question, affected geometry and receipt link.

**Compact artist brief**

> Continue [site] from [start] to [junction] on [base revision]. Own [module]. Read [receipt], [evidence IDs] and [unresolved features]. Preserve [exceptions]. Integrate through the guarded writer. Verify [cameras and walk]. Update the receipt with hashes, build, checks and gaps. No other dispatch.

## How to decide whether this works

Use these criteria for the authorized trial. Choose two comparable connected routes in one existing district, ten work units each, matched by tier, feature count and available evidence. Use a completed comparable route as the baseline where usable records exist. Avoid rebuilding a finished site for comparison. If no matched baseline exists, report absolute costs until one is available.

- Use Low for bounded research and standard Tier 3 through Tier 1 work. Keep the assigned effort for complex work. Report the exact unresolved feature before requesting any effort change. Keep the same evidence and acceptance rules. Record escalations.
- Give new chats a brief under 500 words plus links. At 20,000 input tokens on routine work or 40,000 on complex work in a single request, check for repeated context and checkpoint the receipt. These are review cues. Never truncate evidence, skip a feature or abandon a site to meet one.
- Measure gross tokens, cached input, uncached input and output separately. Cached input is already included in gross input. Measure quota from actual account records when available. Count associated research, reviews, retries, failed work and coordination. Exclude inherited history already counted in another thread. Report missing devices and unobservable costs.
- Compare cost per independently accepted work unit **within each tier**, accepted units per hour, first-pass acceptance, reopened defects and coverage of the agreed feature list. Include pending and failed costs in the numerator. With zero acceptances, show the total and report the ratio as undefined.
- Proposed rollout gate: at least 30% less gross input per accepted unit across the matched mix, no increase in uncached input plus output per accepted unit, no drop in required coverage or first-pass acceptance, and zero unresolved regressions in protected features, access, grounding or maps. Check actual quota separately before claiming savings. Repeat on a second architectural style before broad rollout.

No new background job is needed to evaluate the pilot. Start with the existing receipts and one offline comparison. If quality falls, identify the missed feature and restore the necessary review or model effort before expanding.
