---
name: world-menu-design
description: Design and implement Aglit World menus, character customization, HUD launchers, dialogs, navigation buttons, input-specific shortcuts, and destination previews. Use for World interface changes and mock reviews.
---

# World menu design

## Continuous movement is mandatory

Only an explicit player-confirmed travel action in Maps may teleport the player. This overrides older travel instructions. Search results, journal entries, party invitations and art links may focus a destination in Maps but must never silently move the player. Opening Maps alone does not authorize travel.

- Connect the street, threshold, interior, stairs, ramps, floors and exits in a continuous world coordinate frame. Move lifts, riders and mounts continuously through the shaft. No position snaps, fade-to-warp, remote room instances, skipped corridors or return teleports. Inspection may move the camera only. Preserve player pose and velocity during streaming, HMR and detail replacement.
- When a route is missing or unsafe, keep the player on the last supported surface, preserve visible fallback geometry and mark the route incomplete. Do not invent a teleport to complete a visit.
- Verify approach, threshold, turn-back, ride, dismount and exit in both directions, including slow loading. Confirm continuous player and collision positions. Record entrance transform, floor heights, connected surfaces, evidence, unsupported segments and actual route QA in each interior handoff. Keep guessed interiors labeled and never replace handmade rooms. Exclude unverified routes from traversal training.

Start with the current World checkout and the approved interface. Keep the game visible around the active panel. For a mock review, show the requested UI first, with keyboard and touch treatments when those differ. Use original World artwork throughout.

## Use the shared components

- Read `src/worldMenu.js`, `src/worldMenu.css` and the relevant section of `src/ui.js`. Use `menuFrame` through the existing `MENU_META`, `SCREENS` and `ACT` dispatch. Keep game state and gameplay actions in their owning systems.
- Call `brandHeader` on a standalone heading such as the character designer, wardrobe or pets panel. Keep undo, redo and other actions operable. Reuse `worldMark`, `worldBack`, `worldClose` and `menuIcon`. The identity asset is `assets/world-favicon.svg`. Use it on the Menu launcher only. Keep the other headers free of repeated logos. Do not borrow another game's icons.
- Use `--world-night` for the navy header, `--world-surface` for the cream panel, `--world-ink` for text and `--world-gold` for edges. Use `--f-display` (Philosopher) for headings and `--f-body` (Alegreya Sans) for labels and copy. Keep 44px navigation targets, clear focus and the gold selected treatment. Preserve the live model and color swatches when styling the character editor.
- Back returns one level. Close and successful actions that enter the world leave the whole menu stack. Preserve open drafts, intentional sign-in boundaries, the focused control and the current scroll position where appropriate.
- Use static trusted icon markup. Escape names, descriptions and other runtime text, or assign them through `textContent`.

Use the [World localization guide](../../LOCALIZATION.md) for labels, accessible names, prompts and content. Translate through `src/i18n.js` and keep control IDs, hotkeys and user text intact. Check longer labels on a narrow screen.

## Keep play clear

Keep Map, Character, Bag, Pets, Journal and Menu in the top-right action row. Keep the live minimap at the top left with a weather icon, destination time and city directly below it and omit player health. The expanded grid leads with Character, Bag and Journal. Keep Chat, Emoji and Point together in the grid. Use the existing key mappings. Only show keyboard hints when a keyboard is detected. Touch, mouse and keyboard must activate the same actions. Keep the web composer visible in play without claiming movement until focused. Use “Message” as the placeholder in every room. Click and Enter focus the cursor in place. Keep the field and chat history stationary, and show the send arrow inside the field when a draft has text. Keep Controls available from Settings.

Character, C and the Settings appearance action open the same designer as Edit at login. Reuse `src/wardrobe/designer.js` through `src/wardrobe/fittingRoom.js`. Preview the current look and keep edits on Back. Keep form lists, their portraits, and legacy outfits behind the Dream runtime split. Default World must never import the roster, even to hide it later. Any new destination-specific action must register from its own package.

The Bag contains only the default Bike and flowers the player chose to pick. Use the existing Ride and Dismount actions and the saved picked counts. Omit currencies, equipment, categories and crafting. Record adds a Journal entry. Pick collects the actual flower.

Pets uses the shared header, paginated preview cards and inline renaming. Show four pets per page in one row on wide screens and a two-by-two grid at smaller widths. Put Z for Summon / ride inside Pets only, with no persistent HUD hint. Keep the Bike in the Bag. Only the slime offers Customize. Keep former transfer actions and mount styling shortcuts out of the interface.

The Journal groups Quests, Animals, Plants and Art. Only a nearby Record action or a successful catch adds a field entry. Use `src/fieldJournal.js` for the current journey. Emit `journal:recorded` once on a new entry so the shared chime plays at the player’s effects volume. Include the subject's id, name, kind and available thumbnail in the toast's record field. Use `src/fieldPortrait.js` for miniatures in the confirmation pill and on pet cards. Animals, Plants and Art share the rotatable 3D viewer. Use the real model builders through `src/creatureView.js`, `src/plantFigure.js` and `src/artFigure.js`. Use a species portrait for animals. Keep individual names and coats in Pets and in the world. Fit the whole subject in the viewer on a phone. Keep previews lazy and reuse the existing renderer. Map previews should use existing local data, never delay Travel or load another scene.

Use the map’s locality and time zone for the city and clock. Keep the weather icon accessible and omit provider forecast wording. Read the same climate as the scene. Retain possible showers or cloud cover in the icon. Use fresh local observations when available, with the forecast as fallback. After Record, avoid repeated Visit prompts for pets. Keep pet actions in the Pets dialog. For sourced dialogue, attach a discreet information link only to the line it credits. Keep place titles and source text out of the dialogue footer.

## Animal field guide

- Use `src/animalJournal.js` for a text index of recorded species and one selected 3D model. Use `src/animalIdentity.js` for one entry per species, including older named records. Use the in-world builder through `fieldFigure` with a representative appearance. Support drag and accessible rotation buttons. Keep one figure alive, draw it on demand, and release it on selection, tab change, Back or Close. Omit duplicate 2D animal images.
- Supply a common name, verified scientific name at the known taxonomic level, distinguishing traits or behavior, habitat, and relevant range context through `src/creatureGuide.js`. Keep player nicknames, first sighting and fishing counts separate. Preserve the selected species when returning from Map.
- Label the map action **Possible Locations**. For surveyed animals use `src/wildlife/distribution.js` for both map areas and spawn eligibility. Keep a player's first recording separate. Omit the example native-region list. For other verified taxa, fetch credited GBIF overview tiles only when requested. Leave the action off fictional subjects.
- A region opens the existing World Map at a regional scale. Keep locations approximate. Never infer native range from a sighting, reveal nests or imply that a pin guarantees an encounter. Use game habitats for fictional animals. Leave an uncertain species, range or scientific name unspecified. Follow the [district skill](../world-district/SKILL.md) for sources and localization.

## Check the result

Review the real menu at desktop and narrow landscape or portrait sizes. Check Back versus Close, keyboard focus, hidden keycaps on touch, reachable scrolling and safe areas. Check any affected character, map or Journal interaction in the game. Keep unrelated edits to the same screens intact.
