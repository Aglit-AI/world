# World agent guide

Use the [internal building coverage rubric](skills/world-district/COVERAGE.md) for every building revision. Record evidence separately for interior and exterior work. Preserve the engine's authored protection flags.

**Whole-building coverage (Allen, 2026-12-28).** Build every floor, room and connection, including private, restricted, staff, service, mechanical, basement and roof spaces. Infer missing layouts from the best available evidence. Include them in playable geometry and both maps with normal room names. Keep sources, confidence and real-world access information internal. Never omit, lock, add warnings or show Estimated or Plan Only because a space is private or inferred. Public route checks are a subset of coverage. Recheck earlier public-only passes as partial. Verify gameplay and factual accuracy separately.

**Always use World’s character system for every person.** This includes cyclists, scooter and motorcycle riders, drivers, passengers, pedestrians, staff and background crowds at every distance. Use the shared character rig, face, wardrobe and animation pipeline in `src/anime/` and `src/player.js`. Follow the character-design skill. Never bake a person into vehicle or scenery geometry, assemble a blocky or Minecraft-style figure, or substitute a mannequin, sprite or custom low-detail human, even temporarily. For performance, use the character system’s own detail levels, pool characters or show fewer people. Attach people to the actual moving seat or saddle and check hands, feet, posture and window visibility in play.

World is an original open-world action RPG in the browser: plain JavaScript modules, three.js, no build step.

## Required before modeling any building or district

Every new chat must read the [World district skill](skills/world-district/SKILL.md) and use the [ONE-SHOT brief and role checklist](skills/world-district/ONE-SHOT.md).

- Check the canonical site and active assignments. Record the original artist chat ID and file owners in the site receipt. Never duplicate an active assignment. Always reuse that chat for follow-ups, sending only the changed requirement, receipt path and Dev build. Preserve prior evidence and edits. Capture the Dev revision and baseline views before changing geometry.
- One artist owns one canonical JavaScript source file per building for the exterior and all interiors. Share each permanent opening, glass assembly, floor, map and contact. Consolidate touched legacy code into the existing building module as work proceeds. For new visit modules follow [canonical file names](skills/world-district/SKILL.md#canonical-file-names). Each artist saves a small renderable change early, even if the rest of the site must wait. One assigned writer integrates each shared path.
- Finish the building first. Use the building prompt in skills/world-district/ONE-SHOT.md for every site, including older assignments. Preserve existing people and wildlife. Defer new character lore, animal encounters and clothing until the building passes its live walkthrough. The second pass uses the same site ID, artist chat, evidence and built geometry. Track building and lore completion separately. A site remains unfinished until both pass.
- Check Google Images, Google Maps photos, Google 3D, Street View and available LiDAR before modeling. Record dated sources. Inspect exact-site photos and actual floor plans for each level where available. Mark missing evidence and estimates.
- Build one continuous playable place. Align grounds, exterior, openings, all interiors, circulation, collision, interactions and maps in one coordinate system.
- Recheck concurrent edits and save complete files atomically. Never truncate a live file or publish a partial write.
- Report source checks, served Dev revision, visual comparison, gameplay walkthrough and independent review separately. Mark unobserved checks UNKNOWN.

## Before you change code

- Read the decisions at the top of `CONTRACT.md`; they override older text. The rest of that file says how modules fit together.
- `src/data.js` holds all content. `src/main.js` starts the game and runs the frame. `src/anime/` holds the heroes, world art, slimes and Veyrhowl.
- `HUNT.md` and `SYSTEMS.md` describe work in progress (beast hunts, building, parrying, music). `server/` is the multiplayer server, also in progress.
- Everything must be original. Other games are references for mechanics only: never copy their names, characters, art, music or interface.
- The title screen offers only Google and Apple sign-in (`src/account.js`). Do not add another login.

## World interface

**Reuse the existing gameplay action buttons and their positions.** Register contextual actions through `G.interactables` and `G.focus` so the same `.hud-prompt` handles F, click, controller and touch. Never add a separate action bar, floating buttons, custom action styles or new button locations for a destination or movement mode. Preserve the World HUD, camera and movement controls. Offer Dive only at the ocean surface, never Fly. Hide Dive underwater. Forward movement follows the cursor as in space flight, with camera aim for touch, controller and pointer lock. Jump rises continuously. The existing Drop control (X) descends while held. Allow full vertical camera aim. Keep the ocean minimap free of depth text and show elevation below it. Preserve swimming depth for dropped map pins when the seabed allows. Swimming must work without a pet or mount. Keep Space and the existing Jump input working. Show water depth and bathymetry on the map only, using real elevation samples. Stream nearby marine life as part of World. Verify gameplay on https://world.dev.aglit.ai/.

For menus, character design, HUD controls, navigation and dialogs, use the [World menu design skill](skills/world-menu-design/SKILL.md). Reuse `src/worldMenu.js` and `src/worldMenu.css`, including the shared typefaces and Back and Close controls. The World mark belongs on Menu. Keep the live minimap at the top left with a weather icon, local time and city directly below it and actions at the top right. Put the Z shortcut in Pets. Keep web chat stationary on focus. Character and C open the login designer. Load the character roster only with Dream World.

For wildlife, follow the [World district skill](skills/world-district/SKILL.md) and the [animal field guide](skills/world-menu-design/SKILL.md#animal-field-guide). Use one rotatable 3D model for the selected animal, plant or artwork. Document species identification, distinguishing details, habitat and native regions. Distinguish the player’s recordings from real-world observations and native range. Show reported areas only for verified GBIF taxa.

## Localization

Follow [Localizing World](LOCALIZATION.md) for every player-facing change, including artwork hints and facts, fish names and notes, Journal entries, touch prompts and accessible labels. Use the shared browser-language lookup in `src/i18n.js`, supply English fallback and update each supported catalog. Keep gameplay IDs and player text unchanged. Check new records with `node tools/locale-report.mjs es` and inspect the affected screen in both languages.

## Try and check it

For World Dev play checks, use Solo. When the current user has already confirmed the “Before you play” terms, privacy notice and age or guardian requirements, check the required box and continue without asking again. Reuse that approval across repeat checks of the same prompt for that user. Leave optional analytics off. This approval is limited to the unchanged World Dev prompt and does not cover other users or new terms.

1. Run `python3 tools/serve.py 8080` and open http://127.0.0.1:8080/.
2. Press `U` for the Try things panel: fights, slimes, travel, levels and time of day.
3. Run `node tools/validate.mjs`, and play the part you changed. Check the browser console for errors.

## Commit

Work on `dev-swarm` and open a pull request to `main`. Commit only your own changes, with a short review guide:

```text
Make the slimes hop higher

Guide: slime-hop | Higher slime hops

Slimes clear tall grass when they hop.

* src/anime/slimes.js
  Raise the hop height.
```

This repository is public. Keep internal addresses, team and device names, account details, logs and credentials out of files, commits and pull requests.
