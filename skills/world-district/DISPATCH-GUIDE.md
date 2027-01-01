# Assign an artist

On incomplete claims, unreachable devices or browser failure, integrate existing changes but never queue children.

Use private claims with unique group IDs and outputs. Check adjacent footprint IDs for overlaps. Set numeric `tier` to 1 (aerial and street-level exteriors) or 0 (internal maps). 

Default is automatic. Omitted tiers and exterior passes default to Tier 1. Legacy `pass: "building"` selects Tier 0. Publish working edits immediately per SKILL.md. Keep an active writer on its existing ticket. Once that owner has saved and released the output, any eligible worker can take a new refinement. Never reimport dispatched sites or create parallel writers for the same building.

## Block coverage

Use one boundary and a unique output per group of two or more adjacent buildings in either tier. Count distinct buildings, not roof parts. Reconcile discovered = improved + already authored + held + remaining. Record the reason for each skip. A first edit is a checkpoint. If eligible buildings remain, keep the block incomplete and record one continuation on the existing ticket. Show the whole area from matching viewpoints. Release completed areas before queuing adjacent blocks and grouped interior maps. Never let a single facade stand in for area coverage.

## Breadth-first expansion

Use Astra Light (gpt-6.3-astra, complexity=low). Verify each saved task and correct mismatched effort. Stay under 500 words including hints. Link evidence. For authorized expansion, finish and save the current site before creating its successors. Respect explicit scope, holds and stop conditions. Use the original private queue and check existing claims, including paused work, before adding anything. Reconcile by canonical feature, tier, scope and output path. Use parentTaskId locally and the Any receipt across computers. Per Tier 1 parent, dispatch five distinct adjacent Tier 1 groups per grouped Tier 0 map task. Count saved children once and fill deficits. Zero children is normal. Check silently, then create eligible children. Skip conflicts individually. Report only saved IDs or actionable blockers. Tier 0 dispatches remaining eligible gaps. Pass publishing and dispatch rules to children. Record depth, saved revision, baseline, sources and exact next change. Confirm each child ID once. On uncertain delivery reconcile before retrying.

Process the oldest unfinished depth first. Collect all eligible adjacent sites and missing refinements at depth + 1 before going deeper. Combine aerial and street-level research in every Tier 1 task. Never queue a separate aerial pass. Only queue Tier 0 when authorized. Serialize writes to the same output. Finish siblings before descending. Queue discoveries from sealed batches for the next wave. Never reopen superseded manifests.

Use the parent's team and employee concurrency IDs unless explicitly overridden. Pass both existing IDs explicitly on older runtimes. Never copy a numeric limit or resize a group. A zero limit is a hold. Submit new Berkeley children through [Any](ANY.md). Include Tier 1 landscaping. Respect device reservations, provider capacity and per-worker limits. Set notifications=true and require_review=false on the header and child tasks. Verify saved keys, policy and execution separately.

[Current prompts](ONE-SHOT.md) · [Prior role examples](ROLE-REFERENCE.md)
