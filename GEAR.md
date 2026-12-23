# Gear: strength you build

Decision (2026-12-22): hero levels, experience and skill ranks are gone. A hero is as strong as the weapon and armour
the player has built, and as the player plays. This page is the design; older text about levels no longer counts.
Owner: team Own world / Gear (`src/gear*.js`, `src/huntgear.js`, gear parts of `src/huntdata.js`, reward numbers).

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
`src/gearparts.js` (pure rules, all materials), `src/gearforge.js` (preview, forge), `src/gearforgeui.js` (Brannoc's forge
screen: design, repair, equip), `src/gearmoves.js` (what the special moves and Gust, Toll and Glare do), `src/gearmodel.js`
(the model) and `src/gearworn.js` (the forged weapon in the hero's hands, also as other players see it).

**Wear, care and breaking.** Only designed weapons wear; a hero's starting weapon and the weapons found in the world
never do. Each hit that lands adds a little wear. A weapon lasts 1500 + 500 × rarity landed hits; steady fighting lands
about 400 hits an hour, so the expected life is:

| Rarity | Example make | Landed hits | Hours of steady fighting | Care (glint) |
|---|---|---|---|---|
| 1 | 3 | 2000 | about 5 | 20 |
| 2 | 7 (the first design) | 2500 | about 6 | 40 |
| 3 | 12 | 3000 | about 7½ | 60 |
| 4 | 18 | 3500 | about 9 | 80 |
| 5 | 24 | 4000 | about 10 | 100 |

Plain warnings come at three quarters ("showing wear") and at nine tenths ("will break soon"). Caring for it at a forge
or a camp costs the glint above and takes wear back to zero. A worn-out weapon keeps its full strength until the fight
ends, then breaks: nothing breaks while the hero is in a fight, so never mid-combo, mid-parry or mid-finisher. Breaking
gives back half of each material it was made from (at least one of each), puts the starting weapon back in the hero's
hands and keeps the design. In a shared room the server must agree wear, breaks and refunds. Code: `src/gearwear.js`.

**How lines play.** Type sets the base: sword parries on a well-timed block and ends its combo with a rising cut;
bow charges for long reach; focus works at middle reach and leaves elemental marks; glaive sweeps wide and ends in a
lunge. The line adds the rest: Warden steps add a plain bonus stat; Earth adds stagger and part-breaking; Sky adds
reach and a dash cut; Crown adds the element of its beast and a special on the burst.

**Armour sets.** Lampwarden (meadow, common materials: the first set), then the seven beast sets of HUNT.md. Each set
has one clear trait for a play style, for example Lampwarden: "dodging refills a little stamina", Kilnplate's Bulwark:
"more HP and DEF, guarding takes less". Lampwarden is new; the beast sets keep the two- and three-piece traits in
`src/huntdata.js`. Armour changes how the hero looks.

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

The room decides damage. `src/gearmath.js` holds pure functions (no DOM, no game state) that turn a hero sheet
(hero, weapon, armour, charms) into stats and damage; Together moves `server/rules.mjs` onto them. Until they
switch, each hero still sends the same fields as before, with the fixed makes in place of the old levels, so shared
rooms keep working.

What is in it: `heroHit` (a hero's hit on an enemy, the same sum as `damageEnemy` in combat.js, with the client's
0.95–1.05 roll passed in and clamped), `heroHitMax` (the largest that hit can be, for a quick server ceiling),
`enemyHit` and `heroTaken` (an enemy's strike and the party ward), `shieldHit`, `defFactor`, `atkOfMake`,
`rarityOfMake`, `wearBudget` and `wearAfter`. Nothing in it rolls dice or reads the game, so the server can repeat a
reported number exactly. If combat.js changes its sum, gearmath.js changes in the same commit.

## 7. Open decisions for the coordinator

- Star Call draws weapons and charms by chance and is paid in starseeds. That clashes with "no random stats, no
  second currency". Proposal: Star Call stays for charms and looks only; its weapons move into the forge lines.
  Until decided, Star Call no longer offers experience books.
