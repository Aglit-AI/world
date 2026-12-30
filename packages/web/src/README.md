# Game source

Start in [main.js](main.js) for startup and the frame loop, [core.js](core.js) for shared state and events, or [ui.js](ui.js) for the HUD. For a feature change, start with its folder.

| I want to change… | Where to look |
| --- | --- |
| A player's appearance, animation or clothes | [Characters](characters/) for the rig and player controller, [wardrobe](characters/wardrobe/) for saved looks |
| A companion's model, behavior or shop | [Pets](pets/), starting at [index.js](pets/index.js) |
| How a building looks | [Architecture](buildings/architecture/) for footprints, walls, glazing, floors and roofs |
| What players can build | [Construction](buildings/construction/) for terrain and blocks, [creator](buildings/creator/) for player-owned objects |
| Movement and interactions | [Mechanics](mechanics/) for controls, walking, climbing, mounts, carrying, gestures, fishing and materials |
| A location or world-specific rule | [Worlds](worlds/README.md) for Earth, ocean, space and Dwamptopia |
| A real-world building or entrance | [District runtime](worlds/earth/districts/) and [tile visits](worlds/earth/districts/visits/). For Berkeley campus features, see [Berkeley](worlds/earth/regions/us/berkeley/). Search by name or tile ID. |
| A fictional NPC, quest or fight | [Settlements](worlds/dwamptopia/settlements/) for NPCs, [adventure](worlds/dwamptopia/adventure/) for quests, [battles](worlds/dwamptopia/battles/) for combat |
| Menus, maps or discoveries | [UI](ui/), [maps](maps/), [journal](journal/) and [wildlife](wildlife/) |
| Light, weather, effects or sound | [Rendering](rendering/) and [audio](audio/) |
| Multiplayer | [Client networking](net/) and [server](../../server/) |

Keep world-specific behavior with its world. A new shop in one city belongs with that location. A wall material used across cities belongs in architecture. Import the implementation directly.

Run `npm run check` from the [repository root](../../../). The [server](../../server/) imports shared modules through `#game/`, which points here in source and to the packed client's source directory in releases.
