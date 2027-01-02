# Any computer · Berkeley Staging

For fresh Berkeley work in ucb-pilot-20261231 / buildings, leave the worker open. Existing tasks retain their owners. Preserve manual holds and existing claims. Count pending submissions as well as tickets before filling gaps. Check tools/_local/any/requests for the parent ticket and footprint IDs on the synced project. Never submit a second copy of an active, paused, queued or uncertain assignment.

Use [REGION.md](REGION.md). From the registered project root supply your identifiers and one surveyed region. Prefer named regions from the parent research file. Pass the region name instead of TIER X Y and IDs. Tier 1 targets 5–8 adjacent eligible buildings, minimum three. Tier 0 takes 2–8 rebuilt IDs. Supply up to 24 same-tile OSM way IDs or Overture ring keys, with alternates. For Tier 1, list the most prominent eligible building first, then its nearest neighbors. For Tier 0, use nearest first. Use preview for read-only selection, submit once to reserve through the source.

```
node tools/region-offer.mjs submit EMPLOYEE_UUID TASK_UUID EFTO-N TIER X Y ID1 ID2 ID3 ID4 ID5
```

The command returns a stable site key. Report the key as pending until a ticket appears. Creation is asynchronous. Skip conflicts and continue without polling. Never reissue a pending job directly. Submit five adjacent Tier 1 groups per grouped Tier 0. For unsupported geographies or identifier formats use the normal eligible roster and inherited concurrency groups.

The source validates parent, owner and groups. Staging selects an eligible computer. The brief carries the parent ticket across devices. Check SITE_KEY.receipt beside requests. Never infer assignment from submission.

Operators on the source can inspect a request with aglit-staging tasks queue --name SITE_KEY --json. Use the original queue controls for holds. No manual edits to the scheduler database.


## Recovery before expansion

Run node tools/any-artist.mjs check before expansion. Never queue during browser outages or below 2 GiB free. If partial, unavailable, missing a required computer, or unable to check claims, do not offer, create, assign or retry children. Never infer an empty queue. Keep existing holds. Resume only after a complete fresh check. Save and register finished work even during outages. Verify the exact hosted module and its visitIndex.js entry. If sync fails, preserve the local work and report its path and footprint IDs for reconciliation. Never move a Git lock or hand-edit the index.

## Browser recovery

Read [World browser recovery](../world-browser-recovery/SKILL.md) before retrying.

Close owned research tabs after each reference. Reuse one QA window. Close it in finally, even after failure. Never close another chat’s tabs. Check aglit-staging browser status --json. For disconnected Chrome, try aglit-staging browser setup once and recheck. If still disconnected, record the host, disk space and failure once. Escalate getInfo timeouts or Chrome -1712 for a coordinated restart with session restore. Never force quit a shared browser yourself. If QA is occupied, hidden or unsupported, record the visual gap, finish independent checks and publish verified changes. No new tickets for retries, no polling or focus requests.
