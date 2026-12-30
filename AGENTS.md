# World agent guide

Start with the [package map](README.md) and [source map](packages/web/src/README.md). In feature guides and skills, paths beginning with `src/`, `assets/` and `tools/` are relative to `packages/web/`. Run their commands from that directory unless a repository path is shown.

## Where code belongs

- Start with the [source map](packages/web/src/README.md). Search for the feature, building ID or a similar working example and follow its imports before adding a file.
- Keep shared models in `src/characters/` or `src/pets/`, building parts in `src/buildings/architecture/` and player actions in `src/mechanics/`. Keep world rules under `src/worlds/<world>/`.
- On Earth, put place-specific details in `regions/<country>/<place>/` under `src/worlds/earth/`. Keep tile visits in `districts/visits/` and shared district loading in `districts/`. See the [UC Berkeley walkthrough](packages/web/src/worlds/earth/regions/us/berkeley/README.md).
- Follow the local layout. Group files by purpose when that helps independent owners. Use the [Earth directory](packages/web/src/worlds/earth/districts/README.md) to find callers and check the canonical Popular ID before adding a stop.
- When two places need the same behavior, extract the common part into the closest shared folder. Pass in local data, update callers and import directly. For example, Berkeley and Stanford share [masonry](packages/web/src/buildings/architecture/masonry.js) while each campus defines its own facade dimensions.

## Shared systems for every Earth site

Keep each assignment in its own site module where possible. Check feature IDs, aliases, footprints and active ownership before starting. One writer owns each path. Send shared changes to the designated integrator with the site ID, module path and required registration. The integrator connects the caller and checks for duplicates. Keep generated indexes out of parallel edits.

- **Art** — Look up the work in the [art library](packages/web/src/worlds/earth/districts/artLibrary.js) and [authored works](packages/web/src/worlds/earth/districts/publicArt.js). Reuse one artwork ID across geometry, credits, the map and Collections. Check that the placed work opens the correct record once.
- **Water** — Use [World water](skills/world-district/SKILL.md#shared-water) for the scene, map, movement and effects. Query `G.sys.real.water.at(x,z)` in World metres. Extend missing coverage through the water owner. Avoid local water planes and independent depth tests.
- **Species** — Resolve the taxon in the [catalogue](packages/web/tools/species.md). Reuse [wildlife](packages/web/src/wildlife/) and [Earth ecology](packages/web/src/worlds/earth/ecology/) for models, habitat and behavior. Keep the same identity in the field guide. Check local evidence and [population limits](skills/world-district/SKILL.md#local-wildlife-in-every-artist-pass) before placing animals or plants.

## Standing World Dev rollout rule

Integrate each supported, authorized fix immediately in the registered World Dev checkout. The designated sole writer for each path checks ownership and current source, saves dependencies first and connects the active caller last. Route shared changes to the named integrator and follow through on integration in the same task. A private patch, proposal or receipt never counts as delivery. Keep evidence and credentials private. Do not wait for separate release paperwork or a pull request to make a Dev fix. This rule grants no production deployment authority.

Respect explicit holds, source and safety checks and actual ownership conflicts. If blocked, record the specific cause, affected path, responsible owner and next action privately. Report unapplied work as unintegrated and continue independent fixes. Verify that Dev serves the expected module and caller by comparing both with the checkout and confirming the caller loads the change. Report source, served integration and gameplay separately. Mark unobserved checks UNKNOWN.

**Default expansion priority — visible streets first.** Assign most new work to connected Tier 3, 2 and 1 exteriors around Popular arrivals. Turn around at the spawn, fix the weakest facing block and walk both sides to the next corner and back. Defer new room plans to a separate pass. Preserve working interiors, mapped openings, glass, collision, lights, terrain and authored detail. Repair regressions immediately. Keep the same owner, building ID, coordinates and evidence for the later interior pass. Whole-building instructions below apply to explicit building assignments and eventual completion. They do not gate an exterior delivery.

**First building priority.** Always use real glass materials for glazing. Repair blocked sightlines and entrances before decoration. Require near, far and inside views and a two-way walk through every entrance on the served build. Pass these checks to new and returning artists and reviewers.

Use the [internal building coverage rubric](skills/world-district/COVERAGE.md) for every building revision. Record evidence separately for interior and exterior work. Preserve the engine's authored protection flags.

**Whole-building coverage (Allen, 2026-12-28).** Build every floor, room and connection, including private, restricted, staff, service, mechanical, basement and roof spaces. Infer missing layouts from the best available evidence. Include them in playable geometry and both maps with normal room names. Keep sources, confidence and real-world access information internal. Never omit, lock, add warnings or show Estimated or Plan Only because a space is private or inferred. Public route checks are a subset of coverage. Recheck earlier public-only passes as partial. Verify gameplay and factual accuracy separately.

**Always use World’s character system for every person.** This includes cyclists, scooter and motorcycle riders, drivers, passengers, pedestrians, staff and background crowds at every distance. Use the shared character rig, face, wardrobe and animation pipeline in `src/characters/` and `src/characters/player.js`. Follow the character-design skill. Never bake a person into vehicle or scenery geometry, assemble a blocky or Minecraft-style figure, or substitute a mannequin, sprite or custom low-detail human, even temporarily. For performance, use the character system’s own detail levels, pool characters or show fewer people. Attach people to the actual moving seat or saddle and check hands, feet, posture and window visibility in play.

World is an original open-world action RPG in the browser: plain JavaScript modules, three.js, no build step.

## Required before modeling any building or district

**Use [shared World water](skills/world-district/SKILL.md#shared-water)** for mapped water and creeks, including bridge, map, gameplay and effects work. Pass this guidance to active and resumed owners.

Every new chat must read the [World district skill](skills/world-district/SKILL.md) and use the [ONE-SHOT brief and role checklist](skills/world-district/ONE-SHOT.md).

- Check the canonical site and active assignments. Record the original artist chat ID and file owners in the site receipt. Never duplicate an active assignment. Always reuse that chat for follow-ups, sending only the changed requirement, receipt path and Dev build. Preserve prior evidence and edits. Capture the Dev revision and baseline views before changing geometry.
- During a short Dev or browser outage follow **Short outages** in the district skill. Keep researching and preparing scoped changes on verified source. Stop writes on source or mount uncertainty. Keep the missed walk UNKNOWN in the designated private receipt. The central owner coordinates one guest per eligible healthy Aglit device for matching builds and scenes. Respect holds and player focus.
- One artist owns one canonical JavaScript source file per building for the exterior and all interiors. Share each permanent opening, glass assembly, floor, map and contact. Consolidate touched legacy code into the existing building module as work proceeds. For new visit modules follow [canonical file names](skills/world-district/SKILL.md#canonical-file-names). Each artist saves a small renderable change early, even if the rest of the site must wait. One assigned writer integrates each shared path.
- For an explicit whole-building assignment, finish the building first. Use the building prompt in skills/world-district/ONE-SHOT.md for every site, including older assignments. Preserve existing people and wildlife. Defer new character lore, animal encounters and clothing until the building passes its live walkthrough. The second pass uses the same site ID, artist chat, evidence and built geometry. Track building and lore completion separately. A site remains unfinished until both pass.
- Check Google Images, Google Maps photos, Google 3D, Street View and available LiDAR before modeling. Record dated sources. Inspect exact-site photos and actual floor plans for each level where available. Mark missing evidence and estimates.
- Build one continuous playable place. Align grounds, exterior, openings, all interiors, circulation, collision, interactions and maps in one coordinate system.
- Recheck concurrent edits and save complete files atomically. Never truncate a live file or publish a partial write.
- Report source checks, served Dev revision, visual comparison, gameplay walkthrough and independent review separately. Mark unobserved checks UNKNOWN.

## Regional manager guidance

As the assigned regional manager, you may spawn focused subchats within your authorized region, including when the central owner assigned you this region in a chat. Keep responsibility for the whole route, including integration, independent verification and repairs. The artist and lore prompts in ONE-SHOT.md are for contributors. Their no-delegation rule does not prevent a manager from organizing the region. The subchats you create are contributors. They may not spawn further chats, assign work or start a queue. Preserve explicit restrictions, holds, budgets, approvals and device limits.

Use these hints at decision points in the existing private receipt. Skip satisfied checks. Do not send routine progress, completion or review messages.

1. **Before splitting work**, match the site ID, aliases, parcel, addresses, adjacent links, owners, files, loaders, pending outputs and active, parked and finished assignments. Reuse the original chat with the changed criterion and evidence. Resolve overlap before dispatch. Never reissue a job because a check is pending.
2. **When independent work is ready**, give each subchat a bounded question or distinct unclaimed property, owner, dependencies, exact writable path or read-only result, baseline build, evidence, observable acceptance condition and stop conditions. Record the chat ID and scope. For example, one helper can reconcile floor plans while another inspects the approach and the original artist fits the building. Keep a single artist responsible for that property. Route shared proposals to the named integrator for application in this task. No two writers may touch one path.
3. **Before integration**, reconcile results and hashes. Have one guarded integrator serialize shared saves, dependencies before registration, verify canonical and served digests and stop on conflict, drift, stall or uncertain write. Keep partial work and never replay an ambiguous save. During delays pursue independent research and the next authorized adjacent gap under the district skill’s Short outages rule.
4. **Before closing**, compare cold and settled views and walk from the previous destination through each threshold to a usable room and back. Check every floor, interactions, both maps and the adjoining route. Use separate artist and independent review slots on the same revision and scene under the central reservation rules. Return failures to the original owner, recheck affected routes and retain UNKNOWN for every missed check. Record source, integration, walk, review and later lore separately. Continue along the assigned route without adding Popular pins.

### Door inspection for managers

For a suspected mismatch, ask for the affected opening and floor only. From the registered World root run `node packages/web/tools/door-alignment.mjs --stdin < /path/to/private-geometry.json` with one JSON object containing site, plans, independently measured physical entry, slabs and open-pose obstacles. Use one local metre frame with the opening along X and outdoors toward +Z. Include the landing. Never infer the physical opening from its map pin or replace a diagonal slab with its bounding box.

For the existing Starr adapter use `node packages/web/tools/door-alignment.mjs campus-slot-11`. Respect hash guards. Distinguish the Level 3 east threshold from a separate interior map warning near the Information desk. Inspect reported intervals against real geometry. A warning may reflect incomplete sampling. Empty findings or successful exit cannot verify terrain, motion, obstruction during a sweep, rendered maps or two-way gameplay. Record the inputs, build and limitations privately and keep the live check open.

## Before you change code

- Read the decisions at the top of `docs/CONTRACT.md`; they override older text. The rest of that file says how modules fit together.
- `src/worlds/dwamptopia/content/data.js` holds generated Dream content. `src/main.js` starts the game and runs the frame. `src/characters/` holds the shared rigs and wardrobe.
- `docs/HUNT.md` and `docs/SYSTEMS.md` describe work in progress (beast hunts, building, parrying, music). `packages/server/` is the multiplayer server, also in progress.
- Everything must be original. Other games are references for mechanics only: never copy their names, characters, art, music or interface.
- The title screen offers only Google and Apple sign-in (`src/account.js`). Do not add another login.

## World interface

**Reuse the existing gameplay action buttons and their positions.** Register contextual actions through `G.interactables` and `G.focus` so the same `.hud-prompt` handles F, click, controller and touch. Never add a separate action bar, floating buttons, custom action styles or new button locations for a destination or movement mode. Preserve the World HUD, camera and movement controls. Offer Dive only at the ocean surface, never Fly. Hide Dive underwater. Forward movement follows the cursor as in space flight, with camera aim for touch, controller and pointer lock. Jump rises continuously. The existing Drop control (X) descends while held. Allow full vertical camera aim. Keep the ocean minimap free of depth text and show elevation below it. Preserve swimming depth for dropped map pins when the seabed allows. Swimming must work without a pet or mount. Keep Space and the existing Jump input working. Show water depth and bathymetry on the map only, using real elevation samples. Stream nearby marine life as part of World. Verify gameplay on https://world.dev.aglit.ai/.

For menus, character design, HUD controls, navigation and dialogs, use the [World menu design skill](skills/world-menu-design/SKILL.md). Reuse `src/ui/worldMenu.js` and `src/ui/worldMenu.css`, including the shared typefaces and Back and Close controls. The World mark belongs on Menu. Keep the live minimap at the top left with a weather icon, local time and city directly below it and actions at the top right. Put the Z shortcut in Pets. Keep web chat stationary on focus. Character and C open the login designer. Load the character roster only with Dream World.

For wildlife, follow the [World district skill](skills/world-district/SKILL.md) and the [animal field guide](skills/world-menu-design/SKILL.md#animal-field-guide). Use one rotatable 3D model for the selected animal, plant or artwork. Document species identification, distinguishing details, habitat and native regions. Distinguish the player’s recordings from real-world observations and native range. Show reported areas only for verified GBIF taxa.

## Localization

Follow [Localizing World](docs/LOCALIZATION.md) for every player-facing change, including artwork hints and facts, fish names and notes, Journal entries, touch prompts and accessible labels. Use the shared browser-language lookup in `src/i18n.js`, supply English fallback and update each supported catalog. Keep gameplay IDs and player text unchanged. Check new records with `node packages/web/tools/locale-report.mjs es` and inspect the affected screen in both languages.

## Try and check it

For World Dev play checks, use Solo. When the current user has already confirmed the “Before you play” terms, privacy notice and age or guardian requirements, check the required box and continue without asking again. Reuse that approval across repeat checks of the same prompt for that user. Leave optional analytics off. This approval is limited to the unchanged World Dev prompt and does not cover other users or new terms.

1. Run `python3 packages/web/tools/serve.py 8080` and open http://127.0.0.1:8080/.
2. Press `U` for the Try things panel: fights, slimes, travel, levels and time of day.
3. Run `node packages/web/tools/validate.mjs`, and play the part you changed. Check the browser console for errors.

## Commit

Work on `dev-swarm`. After Dev integration, open a pull request to `main` when authorized. Commit only your own changes, with a short review guide:

```text
Make the slimes hop higher

Guide: slime-hop | Higher slime hops

Slimes clear tall grass when they hop.

* packages/web/src/worlds/dwamptopia/creatures/slimes.js
  Raise the hop height.
```

This repository is public. Keep internal addresses, team and device names, account details, logs and credentials out of files, commits and pull requests.
