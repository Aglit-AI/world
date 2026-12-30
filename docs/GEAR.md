# Gear: strength you build

Decision (2026-12-22): hero levels, experience and skill ranks are gone. A hero is as strong as the weapon and armour
the player has built, and as the player plays. This page is the design; older text about levels no longer counts.
Owner: team Own world / Gear (`src/gear*.js`, `src/worlds/dwamptopia/equipment/huntgear.js`, gear parts of `src/worlds/dwamptopia/creatures/huntdata.js`, reward numbers).

## 1. What a hero is made of

- **Body.** Fixed base HP, ATK, DEF per hero (the old level-one numbers). It never grows by itself.
- **Weapon.** Every weapon has a fixed *make* that is never shown: a plain Warden blade is weaker than a reforged
  beast weapon, and that is all. Weapon ATK, the weapon's bonus stat and the strength of skill and burst come from it.
- **Armour.** Three pieces: crest, mantle, treads. Pieces add DEF, element resistance and a trait; two or three of
  one set add set traits. The make of the worn pieces raises HP and DEF. Tempering a piece (five notches) is paid in
  materials and shown as filled notches, never as a number with "Lv".
- **Charms and sigils** keep their stats, fixed by rarity. They are found, not upgraded.
- What the player sees: ATK, HP, DEF, element, reach, traits. No level, no bar that fills by itself.

## 2. One forge for the whole game

Brannoc's anvil and the hunt bench open the same forge. Every weapon sits in a line; forging the next step reforges
the weapon in hand (it keeps its name history and colours) or builds it outright for a little more.

| Line | Steps (sword / bow / focus / glaive) | Built from |
|---|---|---|
| Warden | plain starter → Sturdy → Fine → Lustrous → Radiant | Gloomkin masks and lamp oil, ore, shell plates, wisp thread, ingots, Fen Tyrant heart, Glasswright cores, crown fragments |
| Earth, Sky, Crown | the beast lines in HUNT.md | parts of the big beasts (which part: shown on every material) |

- Materials come from everything: ordinary enemies, gathering, ore veins and chests give the common ones; quests
  give ore, ingots and scrolls; big beasts give their special parts. Glint is the only money. There is no second
  currency for the same thing.
- No waiting, no failure chance, no random stats, no payments. The forge shows the weapon in 3D, what it needs, where
  each material comes from, what it becomes next and how it differs from the weapon in hand.
- **Wish list.** Pin a weapon or piece; its missing materials stay in a thin bar at the screen edge and tick down.
- **Colours.** Every built weapon and piece can be recoloured for free from three swatches and a custom wheel.

**Designing a weapon (NO WISHES).** Players design their own weapons as well as following the lines. Choose a type,
then a head (blade, limbs, lens or head), a grip, and optionally a core and a finish. Each part is made from one
material: 3 for a head, 2 for a grip, 1 for a core, 2 for a finish. The part decides shape, colour, element,
the special move and a bonus stat; the materials' rarity decides the weapon's make, and so its strength, by
the same ladder as the built-in weapons (a skyiron head, mask grip and lamp-oil core make an ember sword one step
above the starter). Parts of hunt beasts fit every type and add that beast's trait; parts of the
world foe Wyndlass, the Bell Mother and the temple Dawnwell fit every slot and lend Gust, Toll or Glare. Ordinary monsters
drop common parts for every slot. The same choices always give the same
weapon; the design is kept after forging (and after a break) so it can be forged again. Starseeds pay the Creator
for custom looks and animations only: they never change strength, hit timing, reach or damage. Code:
`src/worlds/dwamptopia/equipment/gearparts.js` (pure rules, all materials), `src/worlds/dwamptopia/equipment/gearforge.js` (preview, forge), `src/worlds/dwamptopia/equipment/gearforgeui.js` (Brannoc's forge
screen: design, repair, equip), `src/worlds/dwamptopia/equipment/gearmoves.js` (what the special moves and Gust, Toll and Glare do), `src/worlds/dwamptopia/equipment/gearmodel.js`
(the model) and `src/worlds/dwamptopia/equipment/gearworn.js` (the forged weapon in the hero's hands, also as other players see it).

**Everything is made.** Every weapon, armour piece, tool, food and potion has a recipe. Designs cost what their parts cost,
beast weapons and armour what `src/worlds/dwamptopia/creatures/huntdata.js` says, food and potions what `RECIPES` says; `src/worlds/dwamptopia/equipment/craft/recipes.js` has the
weapons that are found or sold, and `src/worlds/dwamptopia/equipment/craft/table.js` the tools. Every material has a source and a use: the forge takes
parts from ore, plants, monsters, wild animals, sea animals, great foes, temples and big beasts. `node src/worlds/dwamptopia/equipment/craft/check.mjs` proves
both, and `--list` prints every material with its uses and where it comes from. The first recipes need only ore, Gloomkin masks
and wheat: a first weapon of each type, a Reed Rod, a Skyiron Pick and the Lampwarden pieces.

**Making and repairing in one screen** (`src/craft/panel.js`). Press `;`, or use "Make and repair" in the satchel, at the forge
or at a cookpot. It lists what can be made now first; everything else says what is missing and who drops it. Making works
anywhere. Repairs need a forge, a cookpot or a hunt camp's fire.

**Wear, repair and breaking.** Weapons, armour and tools wear out, found ones too. Only a hero's plain starting weapon never
does, so nobody is ever unarmed. All numbers are in `src/worlds/dwamptopia/equipment/craft/table.js`, read by the game and the server:

| Rarity | Weapon lasts, in steady fighting | Armour of that tier lasts (tier 0 to 4) |
|---|---|---|
| 1 | 45 minutes | 140 blows taken |
| 2 | 60 minutes | 190 |
| 3 | 75 minutes | 250 |
| 4 | 95 minutes | 310 |
| 5 | 2 hours | 370 |

A weapon wears by time, not by the number of blows, so a quick focus lasts as long as a slow glaive: each landed blow adds the
seconds since the one before, at most 3; after a pause of 8 seconds the next blow adds 1. A Reed Rod lands about 45 fish, a Shellback Rod
120; a Skyiron Pick works 45 ore veins, a Starsteel Pick 120, and each gives extra ore (a bare hand still picks up the plain amount).

- **Seen.** A condition bar stands under the weapon button in play, on each weapon in the satchel, on the forge screen and beside everything
  under "Yours". It turns gold at three quarters worn and red, with a warning, at nine tenths.
- **Breaking.** A worn-out thing keeps its full strength until the fight ends, then breaks: never mid-combo, mid-parry or mid-finisher.
  Half of its materials come back, the hero takes up the starting weapon, and one press makes it again and puts it back in the same
  hands. A broken armour piece keeps its tempering for when it is remade.
- **Repair** takes up to a quarter of the materials, less when there is less wear, and always fewer than breaking and remaking would cost. No glint.
- **Shared worlds.** The server counts weapon wear itself and answers what a repair, a break or a new thing costs. What it cannot
  check is in `server/PROTOCOL.md`, "Making, mending and breaking".

**How lines play.** Type sets the base: sword parries on a well-timed block and ends its combo with a rising cut;
bow charges for long reach; focus works at middle reach and leaves elemental marks; glaive sweeps wide and ends in a
lunge. The line adds the rest: Warden steps add a plain bonus stat; Earth adds stagger and part-breaking; Sky adds
reach and a dash cut; Crown adds the element of its beast and a special on the burst.

**Armour sets.** Lampwarden (meadow, common materials: the first set), then the seven beast sets of HUNT.md. Each set
has one clear trait for a play style, for example Lampwarden: "dodging refills a little stamina", Kilnplate's Bulwark:
"more HP and DEF, guarding takes less". Lampwarden is new; the beast sets keep the two- and three-piece traits in
`src/worlds/dwamptopia/creatures/huntdata.js`. Armour changes how the hero looks.

## 3. The first hour

1. Tutorial ends with a sword (or the hero's starter). Elder Wick's first quest (mq1) pays ore instead of books.
2. Ten minutes in: eight Gloomkin masks, four lamp oil and two skyiron ore build the Sturdy Warden weapon at
   Brannoc. Wick says plainly where masks and oil come from (Gloomkin camps by the road).
3. Soon after: the Lampwarden crest from masks, lamp oil and wheat. The second Wick quest pays the ore for treads.
4. Each material says which enemy or which part of which beast gives it, and where that enemy lives.

## 4. Danger without levels

Every region, camp, great foe and writ has a fixed strength that never changes and is never shown as a number. The
map, the camp card and the notice board say in words how dangerous a place is and what helps there, and compare it
with the gear the player has on: "Gentle", "Fair for your gear", "Hard going: rime resistance helps", "Very
dangerous for your gear". A skilled player may go anywhere early.

| Place (fixed strength) | Danger | Expected gear | Time to defeat |
|---|---|---|---|
| Meadow camps (1-5) | Gentle | starter or Sturdy Warden, any armour | 20-40 s a camp |
| Thatchback writ (5) | Gentle | Sturdy Warden, Lampwarden | 3-4 min |
| Highland camps (6-10) | Steady | Fine Warden or Thatchback line, Lampwarden or Sodwarden | 40-60 s |
| Cairnram writ (10) | Steady | Fine Warden, two Sodwarden pieces | 4-5 min |
| Glimmerfen camps (10-14) | Testing: bloom resistance helps | Fine Warden or Cairnram line, Stormfleece | 45-70 s |
| Skulk writ (14) | Testing | Cairnram line, Stormfleece set | 5 min |
| Bramblemaw, Fen Tyrant (16) | Hard | Lustrous Warden or Skulk line, Fenlamp | 3-4 min |
| Cinder badlands camps (15-19) | Hard: rime helps | Lustrous Warden or Kilnback line, Fenlamp or Kilnplate | 60-80 s |
| Kilnback writ, Ashen Sentinel (19) | Hard | Kilnback line, Kilnplate set | 5 min / 2-3 min |
| Quiet Summit camps (20-25) | Fierce: ember helps | Lustrous or Hushwing line, Kilnplate or Hushdown | 60-90 s |
| Hushwing writ (24), Frostbound Sentinel (24) | Fierce | Hushwing line, Hushdown set | 5-6 min / 3 min |
| Hollow Crown camps (26-27) | Deadly | Radiant Warden or Stilter line, Surveyor (Skyglass) | 80-100 s |
| Stilter writ (27), Glasswright Sentinel (27) | Deadly | Stilter line, Surveyor set | 6 min / 3 min |
| Hollowhart writ (30) | Deadly | Crown line, Hollowcrown set | 7-8 min |
| Noctyra, the Unlit Crown (28) | Deadly | Radiant Warden or Crown line, any full set | 5-6 min |
| Shrines: meadow, ridge, fen, cinder, summit, crown trial (24) | puzzles; the crown trial is Fierce | for the crown trial: Lustrous and a full set | 2-4 min |

Quest rewards pay materials instead of experience: mq1 ore and lamp oil; mq2 ore and a Fine-step scroll set;
mq3 ingots; mq4 ingots and scrolls; mq5 ingots and a core; mq6 cores and a crown fragment. Side quests pay what their
giver would have (the cook pays ingredients, the smith pays ore).

## 5. Old saves

On first load a save is converted once and the original is kept under the save key plus `.pregear`.
- Hero experience becomes glint and skyiron ore; weapon and charm upgrades are refunded in full (glint and the exact
  materials paid); skill ranks are refunded in scrolls and cores; Lore Leaves, Folios and Tomes become ore, ingots
  and cores of the same shop worth. Nothing else changes: heroes, weapons, homes, slimes and quests stay.
- No wishes (second step, `gear: 2`, original kept under `.prewish` when the first step already ran). Everything
  drawn at the Starwell stays. Its unfinished count towards a sure Radiant star comes back as 4 Starseeds per counted
  call (a quarter of the old 16-seed price, at most 39 calls), and the count is cleared. The Starseeds quest skips
  its former call step. Starseeds are only earned by playing; the Creator takes them for looks and designs.
- A short note says what was converted. The save carries its step (`gear: 2`), so converting twice changes nothing.
- Save keys starting with "lumenreach" are never renamed. Journeys saved on our server use the same format; the
  validators are agreed with team Together through TEAMS.md.

## 6. Co-op

The room decides damage. `src/worlds/dwamptopia/equipment/gearmath.js` holds pure functions (no DOM, no game state) that turn a hero sheet
(hero, weapon, armour, charms) into stats and damage; Together moves `server/rules.mjs` onto them. Until they
switch, each hero still sends the same fields as before, with the fixed makes in place of the old levels, so shared
rooms keep working.

What is in it: `heroHit` (a hero's hit on an enemy, the same sum as `damageEnemy` in combat.js, with the client's
0.95–1.05 roll passed in and clamped), `heroHitMax` (the largest that hit can be, for a quick server ceiling),
`enemyHit` and `heroTaken` (an enemy's strike and the party ward), `shieldHit`, `defFactor`, `atkOfMake`,
`rarityOfMake`. Wear is in `src/worlds/dwamptopia/equipment/craft/table.js`. Nothing in it rolls dice or reads the game, so the server can repeat a
reported number exactly. If combat.js changes its sum, gearmath.js changes in the same commit.

## 7. Open decisions for the coordinator

- Star Call draws weapons and charms by chance and is paid in starseeds. That clashes with "no random stats, no
  second currency". Proposal: Star Call stays for charms and looks only; its weapons move into the forge lines.
  Until decided, Star Call no longer offers experience books.
