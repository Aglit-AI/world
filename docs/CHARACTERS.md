# Characters in Aglit World

## Dress a character

Select the pencil beside your character at login, or open **Character** with **C** in the world. Both use the same editor. The pencil by the slime edits the companion separately.

| To change | Where to go |
| --- | --- |
| Trousers | **Outfit → Bottoms → Tapered trousers** or **Wide trousers** |
| Skirt cut | **Outfit → Bottoms → Pleated skirt** or **Layered skirt** |
| Hemline | With a skirt on, open **Skirt length** and choose **Short**, **Knee-length**, **Mid-calf** or **Ankle-length**. **Original** restores the cut’s default. |
| How far the skirt flares | Adjust **Skirt width** independently of length. Use **Side** and **Back** to check the fit. |
| Shoes and socks | **Outfit → Boots** controls shoes. **Legwear** controls bare legs, knee socks or tights under skirts. |
| Proportions and posture | **Body → Height** ranges from 60% to 125% of the base height. Try 65% for a child-sized character. Below 90%, the head becomes proportionally larger. **Body** also includes build, shoulders, chest, waist, hips, head size and posture. **Preview pose** includes a T-pose and hand detail. |
| Face and hair | **Face** includes complexion, age lines, eyes, jaw and facial hair. **Hair** controls cut, length, volume, fringe and color. |
| Accessories and effects | **Accessories** has headwear, face, back and belt slots, plus a separate effect. Choose **Original** to clear an override. |
| Detail on this device | **Body → 3D detail** offers Automatic, High and Mobile. This preference stays on this device. |

**For a full wide leg**, choose **Wide trousers** with **Laced boots**. Tall boots and snow boots tuck in both trouser cuts at the calf.

Every frame can wear both trouser cuts and both skirt cuts. Choosing a different top preserves explicit bottoms. Choosing a whole outfit replaces the clothing. Switching to trousers hides the skirt controls and keeps the hem preference for switching back.

**Undo** and **Redo** work within the edit session. Dragging a slider counts as one change. At login, return with **Back to login** and press **Play** to enter with the preview. From Character in the world, use **Back** to keep an edit.

## What changed

- The built-in player, remote copies and campus crowd use Mazat geometry with a shared wardrobe. The catalog includes 22 hairstyles, 15 tops, 29 accessories and six animated effects. Several styles reuse a garment with different tailoring or colors.
- The earlier female starting looks all used short skirts. **Body → Starting look** now includes Glade Club in short pleats, Sather Hall in a knee-length skirt and Rose Bowl in wide trousers. Golden Hour shows a mid-calf skirt. **Starting look** includes a body and styling. The similarly named **Outfit** list only replaces clothing and accessories.
- **Male**, **Female** and **Any** guide randomization. Any alternates frames on successive rolls. The female wardrobe draws two trouser looks and three skirt looks per shuffled set of five. Lengths cycle separately across skirt rolls. Haircuts, tops and palettes also draw separately. An existing saved look takes priority over the starting presets.
- Berkeley students previously inherited a skirt from their walking role or frame. Casual outfits now vary by stable student ID. Sports, cyclists and the marching band use trousers. Students keep their outfits as the camera moves.
- A shared wave keeps the elbow below the shoulder and lets the wrist follow through. Climbing alternates reaches with planted contacts and uses outward elbow and knee targets. Characters in the world use the same daylight, weather and shadow inputs as the scenery.
- Lucas now registers independently of the optional village. Use **Journal → Visit Lucas** or **Visit again**, then face him at the Campanile wall and use **Talk Lucas**. Turning away allows the landmark prompt to return. His Creator conversation takes priority over campus facts.
- Lucas uses the current human rig with a short navy fringe, pale complexion, bright blue irises and a white hoodie with blue trim. His original VRM served as a visual reference only. The portrait in `src/characters/lucasInk.js` follows the animated mesh, including blinks. He wears no rabbit accessories or chest lettering.
- Brian’s left hand sits above his right on the clarinet. The reed follows his lips as he marches. Talking lowers the instrument and both grips together. Check the side view for a gap at the mouth or a reversed elbow.
- Storefronts no longer generate decorative pairs of simplified people. Interactive residents, visitors and other players still appear.
- Bicycles sample the paved surface separately beneath each tire. The mount uses the higher of the pavement and solid support, so a street below a roof cannot drag the bike down.
- Land on a Berkeley slackline while descending to make it dip. A student balancing on that line can fall off and recover. This interaction affects NPCs and leaves other players in control of their own characters.

## How a look travels through the game

1. `src/characters/titlepick.js` reads the saved hero and starter slime. `src/characters/titlecast.js` applies the selected appearance on entry. `src/pets/starter.js` keeps the preview separate from the active follower.
2. `src/characters/wardrobe/designer.js` owns the preview, shuffle pools and up to 60 undo steps. `fittingRoom.js` and `mirrorView.js` reuse the designer and the game renderer in play. The editor batches slider updates to one preview per frame.
3. `src/characters/wardrobe/look.js` defines allowed values. `cleanLook` validates saved and shared fields. `lookKey` includes the hem so a length-only change invalidates the previous garment. The separate packed-design format has its own validator.
4. `src/characters/wardrobe/state.js` keeps the look with the hero and requests a save. `share.js` sends changes in the fit message and `relay.js` validates them with the same catalog. Update clients and the relay together when introducing a field. An older validator can discard an unknown field.
5. `src/characters/wardrobe/paint.js` reuses the mesh when possible. `src/characters/human.js` builds the chosen pieces, colors and accessories, then fits the skeleton to its frame. `src/characters/line/copy.js` gives each copy independent bones. `src/worlds/earth/districts/studentLooks.js` assigns campus outfits and `src/worlds/dwamptopia/settlements/villagers.js` translates them into the same pattern.

For example, this partial look specifies a mid-calf pleated skirt in indigo. Use the stable values below in saved data, even when the labels are translated.

```json
{
  "frame": "female",
  "lower": "pleats",
  "hem": "midi",
  "flare": 100,
  "legs": "indigo",
  "boot": "laced"
}
```

| Field | Accepted values or behavior |
| --- | --- |
| `lower` | `tapered`, `wide`, `pleats`, `tiers`. When absent, `wearsSkirt` derives a default from the coat and frame. |
| `hem` | `short`, `knee`, `midi`, `maxi`. Omit for Original. A trouser cut ignores this value. |
| `flare` | Integer from 80 to 120. The default is 100. |
| `legs` | A palette key for the lower garment’s color. |
| `legwear` | `bare`, `socks` or `tights`. |

## Rigging and rendering notes

**Garment fit.** The top and skirt share a waistband. Trousers extend under the top. Covered body triangles are removed in the unposed mesh so skin does not flash through fabric as a joint bends. Adjacent garment edges retain source resolution on Mobile. Color overrides use consistent material flags across each triangle to avoid bright shoulder seams.

**Skirt motion.** In `cutHuman`, the imported hem starts near 0.83 m on the normalized model. The knee and ankle joints determine the longer targets. The waistband stays fixed while lower pleats open out. Long cuts blend from hips to thighs and then calves across the knees. This is skeletal deformation. Deep bends and extreme combinations can still clip without a full cloth simulation.

**Precision.** Large map coordinates can lose precision in GPU bone matrices. `localSkin` computes the palette relative to the mesh before writing the GPU buffer. Keep the inverse matrices per character and CPU raycasts in the same space when changing the rig.

**Performance.** The model pack is about 7.9 MiB before HTTP compression. Geometry blocks inflate on first use and share a texture atlas. Mobile and distance settings reduce selected hair, skin and face geometry. Effects share the avatar mesh and honor reduced motion. The in-world shader uses the campus lighting palette. A standalone preview can look different.

**Animation and interactions.** The wave lives in `src/characters/greeting.js`, with pose integration and climb contacts in `src/characters/vrmhero.js`. Avoid adding a second arm solver for the same greeting. For Lucas, follow `src/characters/wardrobe/guide.js`, `src/worlds/earth/districts/real.js`, `src/worlds/earth/districts/neighborhood.js` and `src/worlds/dwamptopia/adventure/quests.js`. Slackline contact, visible sag and student recovery span `src/worlds/earth/districts/slackline.js`, `esplanade.js`, `students.js` and `src/characters/player.js`.

## Extending the wardrobe

Add stable IDs to the catalog before wiring the control. Keep English labels next to the feature, add Spanish labels in `src/locales/designer-es.js`, and review the computed translation keys as well as the locale report. Add the geometry mapping, dye channel and fitting rules in `human.js`. Update randomization, named presets, NPC rules and the optional text reader in `src/characters/wardrobe/words.js` where applicable. Preserve the missing-field behavior for older saves.

To check a change manually, run `python3 tools/serve.py 8080` and open the local game. Check English and Spanish with `?lang=en` and `?lang=es-MX` on loopback.

- On desktop and a narrow phone viewport, change skirt length, switch to trousers and back, change the coat, undo and redo. Rotate to inspect the waist, sides and back. Check the saved result after reentry.
- Check both frames at normal and extreme measurements with boots and shoes. Walk, run, sit, wave and climb. Watch for gaps at shoulders, hips and knees, including at a distance in Berkeley.
- Compare High and Mobile in sunlight and at night. Check that a nearby student keeps the same outfit across detail changes. With a second client, check that it sees the same hemline.
- Visit Lucas twice and reopen the Creator dialogue. Land on an occupied slackline and step off to verify recovery.

## Asset provenance

The built-in characters use [Mazat Sculpt](https://github.com/maravillalabs/mazat) from Maravilla Labs, revision `91e67980`. The packed meshes, skeletons, expression data and atlas are in `src/characters/mazatModels.js`. Preserve its MIT notice and the separate MIT notice in `src/characters/mazatInflate.js`. The pack is generated data. Keep editable source exports when replacing it. The Quaternius motion library and the older CC0 files have separate credits in `assets/anime/CREDITS.txt`.
