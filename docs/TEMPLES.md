# Temples and world bosses

Team Temples. Code lives in `src/worlds/dwamptopia/adventure/temples/` and `src/worlds/dwamptopia/battles/worldboss/`. Shared files only get small hooks.
Everything here is our own design; other games are a reference for the genre only.

## Rules we keep

- Strength comes from gear. No levels, no XP, no numbers on the map: danger is shown in words
  (Gentle, Steady, Testing, Hard, Fierce, Deadly).
- Every boss attack can be read before it lands, dodged, and parried where the kind allows it
  (`src/worlds/dwamptopia/battles/timing/`). Ground rings are jumped.
- **Drops are sure.** A boss always drops its materials to everyone who helped. A rarer part comes
  from play, not luck: breaking a part of the boss, or parrying it perfectly. Nobody has to repeat a
  fight hoping for a random rare drop. Boss materials fit every weapon type and give that boss's
  trait when forged in. Weapons wear out, so bosses stay worth meeting again.
- Bosses and temples leave the village and new players alone.

## World bosses: one per region

| Region | Boss | Look and home ground | Trait it gives |
|---|---|---|---|
| Highlands | **Wyndlass, the Ridge Bellows** | Stone shoulders and hide lungs that swell and blow; lives on a windy ridge above the pines | Gust: heavy hits push foes back |
| Meadow | **Dandermere, the Seed Colossus** | A giant of seed fluff on long stalk legs; drifts over a wide hay field | Drift: dodges leave slowing seeds |
| Marsh | **Gloamcoil** | A reed-wrapped serpent that rises from dark pools under the boardwalk mist | Ebb: hits on wet foes heal a little |
| Badlands | **The Saltwright** | A walking mesa of salt crystal on six stubby legs; crosses the dry flats | Brine: shattering hits splash salt |
| Mountain | **Hoarbell** | A tortoise whose shell is a bell of ice; rings frost waves from a high pass | Toll: a perfect parry rings out cold |

Each boss has **three stages**. Stage two adds one new attack; stage three makes the old ones faster
and adds a big area move that is still readable. Between stages the boss roars and cannot be hurt
for a moment, so stages are clear.

- **Seen from afar.** A tall light marks the home ground, and the map shows the boss by name with a
  word for its state: *resting*, *awake*, *fighting*, *gone for now*.
- **Shared world.** Anyone near the boss joins the fight at any time. Its health grows with the number
  of helpers, so two players are not slower than one. Every helper who hit it, healed or parried it
  gets the full drop.
- **Returns.** After a defeat the boss is *gone for now* and comes back after a while (an in-game day).
- **Leaves you alone.** Bosses stay on their home ground, never walk toward the village, and do not wake
  for a player who has not yet finished the opening.
- **Not repeats.** Story bosses (Bramblemaw, Noctyra) and hunted beasts (Veyrhowl, Thatchback,
  Cairn ram, Kilnback, The Hart Unlit and the rest) stay as they are; world bosses are new creatures.

**First boss: Wyndlass.** Claw swipe (parry), shoulder charge (parry), a gust line from its lungs
(parry), a stomp ring (jump), thrown boulders (dodge), and in stage three a spinning gale (parry or
leave). Its lungs are the breakable part: hit a swollen lung to burst it and earn the rarer part.

## Temples: one per region, one idea each

A temple is its own small space. Walking through its doorway moves you inside, so the outside world
costs nothing there. Rooms first **teach** the idea, then **combine** it, then **test** it.
Each temple holds: a tool or ability that is also useful outside, a shortcut back to the entrance,
hidden extras, and a guardian beaten with what the rooms taught.

| Region | Temple | Idea | Tool found inside |
|---|---|---|---|
| Meadow / highlands edge | **The Dawnwell** | Light and shadow | Dawn Lens |
| Marsh | **The Sluicehold** | Water levels | Tidecall Gourd |
| Highlands | **The Galeloft** | Wind | Updraft Kite |
| Badlands | **The Counterpoise** | Weight and stone | Heavy Step |
| Mountain | **The Hushvault** | Sound and echo | Echo Shell |

**First temple: The Dawnwell (about 15 to 25 minutes).** A sunbeam enters from the roof. Mirrors stand on
floor tiles and turn a quarter at a time; the beam bounces from mirror to mirror and lights sun-sockets
that open doors. Shadow tiles block the beam; a lit crystal can carry light around a corner.
- *Teach:* one mirror, one socket. Then two mirrors.
- *Combine:* mirrors plus a moving shadow screen; two sockets must be lit at the same time.
- *Test:* a longer chain where the beam must cross the room twice.
- *Hidden:* a cracked wall in the second room and a socket nobody needs that opens a small store.
- *Shortcut:* a lift from the last room drops you beside the entrance.
- *Guardian:* the **Umbral Warden**, a figure of dusk that only takes harm while standing in light.
  Turn the mirrors in its hall to catch it.
- *Tool: Dawn Lens.* A soft light around you at night, and a flash on every perfect parry that dazzles
  nearby foes. Useful everywhere, no new key.

**Fairness.**
- Nothing can become unsolvable: every room has a reset stone that puts its pieces back.
- Falling out of a room returns you to that room's door, unharmed apart from a little health.
- Progress is kept per player in the save: doors stay open when you leave and come back.
- It can always be finished alone. With friends, each player's progress is their own, and a door
  open for one is never closed for another.

## Asks to other teams

- **Start (places):** we need a doorway spot for each temple and a home ground for each boss. For now
  the Dawnwell doorway stands as a stone arch near the Pinegate wayfire and Wyndlass sits on the
  ridge north of it; please move them where they fit the world.
- **Together (server):** in a shared room the server should own boss health, stage, helpers and the
  sure drops, and should allow the short trip into a temple space. Until then, each player's game runs
  the boss locally and grants its own drop; the first public playtest does not wait for this.
- **Gear:** we add boss materials as items; forging them into weapons and the traits above is yours.
