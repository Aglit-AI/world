---
name: character-design
description: How to design and build characters for World (heroes, villagers, the Creator, any named person) so they look like finished anime figures. Use it whenever you add, restyle or review a character, or when one looks plain, boxy or unlike the others.
---

# Character design

**Always use World’s character system for every person.** This includes cyclists, scooter and motorcycle riders, drivers, passengers, pedestrians, staff and background crowds at every distance. Use the shared character rig, face, wardrobe and animation pipeline in `src/characters/` and `src/characters/player.js`. Follow the character-design skill. Never bake a person into vehicle or scenery geometry, assemble a blocky or Minecraft-style figure, or substitute a mannequin, sprite or custom low-detail human, even temporarily. For performance, use the character system’s own detail levels, pool characters or show fewer people. Attach people to the actual moving seat or saddle and check hands, feet, posture and window visibility in play.

The bar: put the new character beside Sorrel and Niv. If a player could tell that somebody else made it, it is not done.

## What went wrong once

Lucas was added as an NPC with colours only. Every good villager has an entry in `FOLK` in `src/worlds/dwamptopia/settlements/villagers.js`; he had none.
The game quietly used the plain fallback figure from `buildHumanoid`, and nobody looked at him beside the others. A second Lucas at
home was Tock's body with other colours. So:

1. **A named character never ships without an anime body.** `model` colours in `NPCS` are not a design.
2. **New colours on someone else's body are not a new character.**
3. **One person, one design.** If they appear in two places, both use the same build.
4. **Nothing is done until you have looked at it** in the game, beside the heroes.

## 1. Design before code

Write six short lines first:

- **Who:** job, age, temper, and one contradiction (a stern guard who hums).
- **Outline:** the one shape you would know in black from 30 metres: a hat, a cape, a huge apron, a hood. No two characters in a
  region share it.
- **Head:** hairstyle, head size, eyes. Hair is the strongest sign of who it is.
- **Three colours:** main, support and one small accent. Check them against the neighbours and the place where they stand.
- **Motif:** one small sign from their life (lamp, berry, moth, coin), used once or twice.
- **Movement:** how they stand, one habit, one expression they return to.

All of it is our own. Take no name, face, costume, hairstyle combination or emblem from a show, game or book, and do not start from
"like that character, but". Start from the person's job and place.

## 2. Build it the way the good ones are built

| What | Where |
| --- | --- |
| Hero set-up: base file, head size, walk, idle | `SETUP` in `src/characters/vrmhero.js` |
| Hero costumes, hair, eyes, faces | `src/characters/costumes.js` |
| Villagers: one `FOLK` entry per NPC id | `src/worlds/dwamptopia/settlements/villagers.js` |
| Cutting cloth from the body | `src/characters/garments.js` |
| Light, outline and personality | `src/characters/look/` |

- **Villager:** add `FOLK[<npc id>]`: `base` (F, M, G or S), `head`, `hair`, `lower`, `len`, `sleeve`, `front`, `motif`, then the pieces
  that make the outline (`hat`, `hood`, `cape`, `apron`, `beard`, `pack`, `scarf`). The id must match the one in `NPCS` exactly.
- **Important person** (gives the first quest, is always on screen): a costume of their own like the heroes, not only a `FOLK` entry.
- Cut clothes from the body with `shell`, `field` and `sheet`. Do not place loose boxes and spheres on a figure.
- Cut away the base's own hair and shape new locks. Change the eyes and brows, not just their colour.
- Anything that hangs (hair, cape, scarf) gets a `chain` so it swings.
- Costumes must be registered before the body loads, while it is still in its T-pose.
- Bases are the licensed files in `assets/anime/`. Record the source and licence of any new one. No AI-generated pictures.

### Pella is the bar

Of all the townsfolk she looks best, and her recipe is the simplest. Copy the recipe, not her look:

- Start from the base whose face and body already fit the person. Do not turn a grown boy into a girl or a child by scaling.
- Keep the scaling mild: head about 1.0 to 1.2, limbs within a third of the base. Strong numbers look wrong before they look young.
- Keep the base's own hair. Cut, recolour and add a few pieces (a bun, a curl, some loose strands) to make it theirs. A whole head of
  hand-made locks turns into a helmet.
- One or two clean, large accessories that say who they are. No small busy parts.
- Judge everyone in one line-up beside her, in the same light. Whoever looks weakest is next.

### Children

A child is not a small adult. Larger head for the body, shorter limbs, narrower shoulders, larger and lower eyes, softer jaw, looser
sleeves and bigger shoes. Dress and pose them as children, always modestly. The bases are grown: change the proportions with `shape` in
the figure's set-up (`reshape` in `vrmhero.js`), including the face, and give every lid that was made taller further to close.

## 3. Faces and life

- Eyes sit level, look at the player and have a highlight. Check them from slightly below and above.
- A face turns creepy for a few plain reasons. Check each one in a close-up: white all round or under the iris (grow the iris in
  `drawEyes` until both lids cut it), eyes that never move, a half-played "happy" (half-shut eyes look sly: open and smiling, or
  fully closed), a mouth stretched wide, a frown crease or red eye rims left in the base's texture, a hard white strip on the cheek.
- Look at the greeting too, not only the resting face. It is the first expression a player sees.
- Most of this is shared and free: `face()` in `costumes.js` runs `look/faces.js` (cleans the skin, lays the fringe's own shadow on
  the forehead, smooth face light), and `look/personality.js` moves the eyes, blinks and varies the mouth. A person's own table may set
  `blink` and `openSmile`; `softBrows` gentles stern brows. `anime/lucas.js` shows all of them.
- At least: neutral, happy, surprised and worried, plus a blink that is not on a fixed beat.
- An idle that belongs to this person, a greeting, and one reaction to something in the world.

## 4. Loading

The plain figure exists only so that a slow computer does not show an empty village. For someone the story sends you to, wait to show
them until the anime body is ready. If it fails, log which character and why.

## 5. Look at it, honestly

Take pictures in the running game. The Dev server does not serve `tools/` folders, so paste the helper into the page's console tool
(`src/characters/tools/costume-game.js` makes contact sheets). Villagers have coarser versions for distance: set `skin.lods[0]` before a
close-up, or you will chase jagged edges no player sees. Compare day and evening, front and three-quarter:

1. Beside Sorrel and Niv, in the same light and at the same distance.
2. Front, side, back, and a close-up of the face.
3. From the camera where players first meet them.
4. In motion: walking, talking, turning.
5. As a black outline beside the others in that place.

Then answer in writing. Any "no" means keep working:

- [ ] Is it an anime body and not the fallback? Look closely; do not trust the code.
- [ ] Can you name them from the outline alone?
- [ ] Is the hair their own shape?
- [ ] Are the hands, neck, sleeves and hems free of holes and clipping while moving?
- [ ] Do the skin, line and shadow match the heroes?
- [ ] Do all copies of this person look the same?
- [ ] Is it our own design?
- [ ] Is it inside the frame-time budget in `PERF.md`? A villager should cost about a third of a hero.

Show the picture beside the heroes when you report. "It loads" is not a review.
