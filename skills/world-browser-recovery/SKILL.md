---
name: world-browser-recovery
description: Recover World Dev browser access after getInfo timeouts, Chrome disconnects, missing isolated QA windows or hidden frames.
---

Keep existing work safe. Stop new offers while browser control, sync or team claims are uncertain. Save working visits and register them with the World registrar even if QA is down. Confirm the hosted index entry and file contents separately. Never call that a visual pass.

1. Use one isolated QA window per chat. Close owned research tabs immediately after capturing each reference. Release the QA window in a finally block on success, failure or handoff. Preserve deliverables and never close or focus another person's tabs.
2. Check `aglit-staging browser status --json` on the affected computer. Record connected, version and managedExtension.managedVersion. Check free disk. If below 2 GiB or ENOSPC occurred, report disk pressure first. Do not remove user data, sessions or profile files.
3. If disconnected, run `aglit-staging browser setup` once on that host and recheck. Help text is not a repair. If connected but missing isolated QA support, compare the actual live extension version and loaded location with the managed installation. An older Documents copy can stay active after an AppData update. Request a managed extension repair on the original profile. Never sideload another ID.
4. For repeated getInfo timeouts or Chrome launch error -1712, report one incident per host. A shared browser restart needs operator coordination. Preserve open work, try a graceful quit first and restore the previous session. Only force quit with explicit authorization. Recheck the correct extension identity and live version, then verify a read-only browser action in a fresh session. Never replay an uncertain action.
5. An occupied QA window or hidden frame alone does not justify restarting Chrome. Record the missing proof once. Finish independent checks. Do not create retry tickets. Resume expansion only after `node tools/any-artist.mjs check` passes and the current claims and hosted visit are verified.
