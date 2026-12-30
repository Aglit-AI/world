# World source map

Choose the world first. Keep a feature’s data, visuals, interactions and local styles together. Share a module only when multiple worlds use the same behavior. Preserve existing save IDs, URL keys and geographic coordinates.

| Root under src/worlds | Where work belongs |
| --- | --- |
| earth | [City and neighborhood directory](earth/regions/) for local scenes, building systems in [shared architecture](../buildings/architecture), land in geography, roads and traffic in streets, species in ecology and inland detail in water |
| ocean | Water optics and temperature in water, vessels and sites in navigation, underwater terrain in seafloor and marine species in life |
| space | Orbits in astronomy, pilots and vehicles in flight, maps in maps, ground in surfaces, models in objects and sky rendering in sky |
| dwamptopia | Dream World, including its fictional islands, underwater realm and space realm |

## Dream World

Start at dwamptopia/index.js. Keep new Dream-only assets in assets/worlds/dwamptopia/ and preserve attribution with each asset. Battle and archived recordings live under music there. The common song player handles playback.

- battles/worldboss contains encounter logic, arenas, boss bodies and bars. Combat, duels and timing live under battles.
- creatures contains monsters, rigs, hunts, the hunt UI, transformations and fictional wildlife.
- equipment contains weapons, poses, swapping, spears, forging, crafting, loot, inventory, potions and loadouts.
- adventure contains quests, secrets, hours and temples. settlements holds characters and villages. housing holds homes and visits.
- geography/lands and geography/sailing describe the fictional world. Keep real Earth and ocean data separate. Browser scenery loads from geography/lands/index.js so server terrain calculations stay independent of the renderer.
- content/data.js is the generated content target. Use tools/build-data.sh for regeneration.

## Existing boundaries

Keep the Dream entry and roster out of default page preloads. Some common systems still import Dream data directly. Folder placement alone does not guarantee lazy loading.

The [district runtime](earth/districts/) loads Earth locations by tile. Find individual places by title or tile suffix under src/worlds/earth/districts/visits. Keep tools/index-visits.mjs and generated indexes aligned. Dive entry points and survey files remain under src/worlds/earth/districts/dives. Space still enters via src/worlds/space/index.js. Preserve artist-owned in-progress files.

Use G.sys.real.water.at(x,z), depthAt(x,z) and contact(x,z,feetY) for mapped water in World metres. Keep bridges independent of the water below. See [shared water](../../../../skills/world-district/SKILL.md#shared-water).

Shared input, player, network, saves, wardrobe, pets and audio remain in src. Earth also consumes assets/anime/world trees and roofs. Keep this pack shared. Existing space, geography and ocean survey datasets retain their stable URLs.
