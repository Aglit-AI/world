# Any computer · Berkeley Staging

For fresh Berkeley work in ucb-pilot-20261231 / buildings, leave the worker open. Existing tasks retain their owners. Preserve manual holds and existing claims. Count pending submissions as well as tickets before filling gaps. Check tools/_local/any/requests for the parent ticket and footprint IDs on the synced project. Never submit a second copy of an active, paused, queued or uncertain assignment.

From the registered project root, submit one distinct group at a time after saving. Use your own employee UUID, your current task UUID, the EFTO ticket, tier (1 or 0), zoom 14 tile X and Y, and two to five adjacent footprint IDs. Use numeric OSM way IDs or 24-character Overture ring keys in the same tile.

```
node tools/any-artist.mjs offer EMPLOYEE_UUID TASK_UUID EFTO-N TIER X Y ID1 ID2
```

The command returns a stable site key. Report the key as pending until a ticket appears. Creation is asynchronous. Skip conflicts and continue without polling. Never reissue a pending job directly. Submit five adjacent Tier 1 groups per grouped Tier 0. For unsupported geographies or identifier formats use the normal eligible roster and inherited concurrency groups.

The source validates the original ticket, owner and groups. The Staging scheduler selects among verified computers with project access and open capacity. The source records the parent ticket in the brief and receipt. Native parent links are local to one computer. The source verifies Light, notifications and review settings after receiving a task UUID. Look up SITE_KEY.receipt beside requests. The same task can wait for a slot if capacity changed in transit.

Operators on the source can inspect a request with aglit-staging tasks queue --name SITE_KEY --json. Use the original queue controls for holds. No manual edits to the scheduler database.


## Recovery before expansion

Run node tools/any-artist.mjs check before expansion. Never queue during browser outages or below 2 GiB free. If partial, unavailable, missing a required computer, or unable to check claims, do not offer, create, assign or retry children. Never infer an empty queue. Keep existing holds. Resume only after a complete fresh check. Save and register finished work even during outages. Verify the exact hosted module and its visitIndex.js entry. If sync fails, preserve the local work and report its path and footprint IDs for reconciliation. Never move a Git lock or hand-edit the index.

## Browser recovery

Read [World browser recovery](../world-browser-recovery/SKILL.md) before retrying.

Close owned research tabs after each reference. Reuse one QA window. Close it in finally, even after failure. Never close another chat’s tabs. Check aglit-staging browser status --json. For disconnected Chrome, try aglit-staging browser setup once and recheck. If still disconnected, record the host, disk space and failure once. Escalate getInfo timeouts or Chrome -1712 for a coordinated restart with session restore. Never force quit a shared browser yourself. If QA is occupied, hidden or unsupported, record the visual gap, finish independent checks and publish verified changes. No new tickets for retries, no polling or focus requests.
