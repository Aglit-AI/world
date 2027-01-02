---
name: world-district
description: Reconstruct real places in World.
---

Read [region template](REGION.md) now. Keep tasks under 500 words. Use gpt-6.3-astra low (Astra Light). Default is automatic. Target 5–8 adjacent buildings. After saving, propagate five adjacent Tier 1 groups per grouped Tier 0 child.

Tier 1: match aerial and street photos, every facade and planted yards including trees, shrubs, beds, lawns, planters, fences and paths. Reconstruct visible underground parking entrances, ramps and stairwells. Pass below-grade evidence to Tier 0.
Tier 0: map interiors, documented basements, garages and connecting passages. Trace public routes from street to each level and back. Preserve closures. Flag unknowns.

[Driving](ROADS.md) — Connect streets, arterials, freeway ramps and garages across tile seams. Preserve one-way turns and separate bridge/tunnel levels. Drive changed links at race pace on Dev. Attach route proof or mark unverified.

Check claims once. Attach [reference and matched Dev screenshots](MAP-GUIDE.md) to todos, including wide views, counts and underground routes. Compare with Street View. Revise at least once and recapture. Save early. If blocked, try one alternative, record gaps and move on. Never poll or await children. Verify [cleanup](CLEANUP.md) on every exit, including failure.

Build hollow shells with [transparent glass](GLASS.md) in real openings. In visit modules import replaceDefault from ../outline.js. Match one unique stock house h in its cell. Call replaceDefault(cell,h,{id,height,draw,blockedAt}) once the entire shell is ready. draw(b,{box,tri,quad,glassSheet,ground,signs,parent,offset,T,visualOnly}) supplies all walls, openings and roofs using b.rim, b.base and b.eave. Use box(x,y,z,width,height,depth,yaw,color). blockedAt(x,z) owns walking collision including doorway gaps. Check entrances and courtyard access. Installed footprints hide overlapping defaults automatically. Never register decorations as buildings. Preserve existing authored work and Tier 0 access. Keep the fallback if evidence is insufficient.

Edit the synced World Dev project directly. Publish immediately. Register the first renderable save from project root with node tools/index-visits.mjs --register NAME_X_Y.js (basename, alphanumeric NAME). For q-number or arrival modules run the command without flags. The writer locks the index automatically. No handoff or review. Save further edits atomically in place. Verify the current hosted world.dev.aglit.ai build shows the change and attach a hosted screenshot. Pass this rule to children.

Submit Berkeley children per [Any](ANY.md). If any computer is unreachable, preserve edits, register, verify Dev and stop before queueing. Follow [browser recovery](../world-browser-recovery/SKILL.md).

[Tiers](ONE-SHOT.md) · [Maps](COVERAGE.md)

## Trees and wildlife at player height

Capture the reported view. Trace each visible trunk or animal through local overrides. Compare against local species references. Check close, normal walking and distant views from multiple sides, in the relevant season. Match camera and lighting for before/after proof. Distinguish isolated model tests from live Dev verification.

For trees, check the root flare, continuous tapered trunk, staggered forks, fine twigs and species-specific crown. Inspect bare winter wood without foliage hiding joints. Reject pinched trunks, flat crossed triangles, broom-like branches from one point, stretched crowns and solid polygon clumps at walking distance. Use layered leaf sprays with gaps and varied silhouettes. Keep surveyed positions, clearance, collisions, seasonal behavior and discovery IDs consistent.

Use the [animal development skill](../world-animals/SKILL.md) for anatomy, faces, movement and distance checks.

## Building foundations

Check the final shell with interiors enabled and disabled. When hollowing a solid building, preserve support beneath ground floors, landings, exterior steps and ramps. Sample terrain in world coordinates at corners and along edges, including downhill midpoints. Extend foundations below local grade without raising walk surfaces or sealing courtyards, intentional spans, basement openings or garage routes. Verify the lowest side and entrances at player height on hosted Dev, walk both directions and capture matched views. Report any unverified gaps.
