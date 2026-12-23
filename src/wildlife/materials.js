// Aglitica: wildlife/materials.js
// What the native animals leave behind: one common and one rarer material per kind (sea/leaves.js adds the sea's). Pure data, so data.js can take the
// items (WILD_ITEMS) and the forge the parts (WILD_PARTS). kinds.js reads each kind's `drop` and `rare` from LEAVES.
// Row: id, name, icon, text, { tint: its colour on the grass, trim, good: what it is good for, part: how the forge uses it }
import { SEA_LEAVES } from './sea/leaves.js';

const row = (id, name, icon, desc, o) => ({ id, name, icon, desc, ...o });
export const LEAVES = {
  domewaddle: {
    drop: row('dome_chip', 'Dome Chip', 'shell', 'A flake of glazed clay from a Domewaddle\'s lid. Keeps the heat of whatever you put on it.', { tint: '#dd7146', trim: '#fff1da', good: 'forge', part: { slots: ['head', 'finish'], elem: 'ember', shape: 'broad', tint: '#dd7146', word: 'Dome' } }),
    rare: row('lid_knob', 'Lid Knob', 'bead', 'The round knob from the very top of the dome. It whistles softly when the weather is about to turn.', { tint: '#f0c24a', trim: '#9c4330', good: 'potion', part: { slots: ['core'], elem: 'ember', tint: '#f0c24a', word: 'Kettle' } }) },
  cluckhorn: {
    drop: row('cluckhorn_tuft', 'Cluckhorn Tuft', 'wool', 'Shaggy mane wool with a feather stuck in it. Warm, springy, faintly smells of hay.', { tint: '#6d4730', trim: '#c2683a', good: 'forge', part: { slots: ['grip', 'finish'], elem: null, wrap: 'wrapped', tint: '#6d4730', word: 'Shag' } }),
    rare: row('cluckhorn_tip', 'Dawn Horn', 'horn', 'A polished horn tip. Blow across it at sunrise and every Cluckhorn in the valley answers.', { tint: '#f6e2bd', trim: '#7a5a44', good: 'forge', part: { slots: ['head'], elem: 'lumen', shape: 'hooked', tint: '#f6e2bd', word: 'Dawnhorn' } }) },
  fleecoil: {
    drop: row('coil_wool', 'Coil Wool', 'wool', 'Pre-spiralled wool. Knitters argue whether this is cheating.', { tint: '#fbf5e9', trim: '#e6d6c2', good: 'forge', part: { slots: ['grip'], elem: null, wrap: 'corded', tint: '#efe4d2', word: 'Coil' } }),
    rare: row('dew_pearl', 'Dew Pearl', 'bead', 'A bead of golden dew from the tip of a Fleecoil\'s feeler. Sweet, and never quite dries.', { tint: '#f2b84a', trim: '#fff6d8', good: 'food', part: { slots: ['core', 'finish'], elem: 'bloom', tint: '#f2b84a', word: 'Dewdrop' } }) },
  mothkit: {
    drop: row('dusk_scale', 'Dusk Scale', 'scale', 'Wing dust from a Mothkit. Shimmers violet, sticks to everything, especially noses.', { tint: '#8672c4', trim: '#6fc3c0', good: 'potion', part: { slots: ['finish'], elem: 'volt', tint: '#8672c4', word: 'Dusk' } }),
    rare: row('moon_eyelet', 'Moon Eyelet', 'scale', 'The round eye from a wing, whole. It seems to look away when you look at it.', { tint: '#f79bb8', trim: '#5c4a98', good: 'potion', part: { slots: ['core'], elem: 'volt', tint: '#f79bb8', word: 'Moonlit' } }) },
  kilnscale: {
    drop: row('kiln_scale', 'Kiln Scale', 'scale', 'A fired-clay scale, still warm. Kilnscales grow a new row every summer and leave the old one by the path.', { tint: '#cf6440', trim: '#eda058', good: 'forge', part: { slots: ['head', 'grip'], elem: 'ember', shape: 'jagged', wrap: 'scaled', tint: '#cf6440', word: 'Kiln' } }),
    rare: row('sunbeak_shard', 'Sunbeak Shard', 'horn', 'A painted sliver of beak in red, green and gold. Holds an edge no whetstone can explain.', { tint: '#ffb63c', trim: '#e4503a', good: 'forge', part: { slots: ['head'], elem: 'ember', shape: 'curved', tint: '#ffb63c', word: 'Sunbeak' } }) },
  jackadune: {
    drop: row('dune_band', 'Dune Band', 'scale', 'A shed ring of striped tail skin. It still wriggles a little if you tell it a secret.', { tint: '#efbc70', trim: '#80475e', good: 'forge', part: { slots: ['grip'], elem: null, wrap: 'wrapped', tint: '#efbc70', word: 'Dune' } }),
    rare: row('cling_pad', 'Cling Pad', 'bead', 'A teal toe pad that sticks to anything, including the pocket you keep it in.', { tint: '#3fa198', trim: '#a6f5de', good: 'potion', part: { slots: ['core', 'finish'], elem: 'volt', tint: '#3fa198', word: 'Cling' } }) },
  hushfin: {
    drop: row('hush_down', 'Hush Down', 'feather', 'A flipper feather so soft it makes no sound when dropped, including on a drum.', { tint: '#b9c9e6', trim: '#f5f8ff', good: 'forge', part: { slots: ['grip', 'finish'], elem: 'rime', wrap: 'corded', tint: '#b9c9e6', word: 'Hush' } }),
    rare: row('hush_heart', 'Quiet Heart', 'bead', 'A heart-shaped bead of clear ice. Hold it to your ear to hear nothing at all, beautifully.', { tint: '#6fb0ea', trim: '#f5f8ff', good: 'potion', part: { slots: ['core'], elem: 'rime', tint: '#6fb0ea', word: 'Quiet' } }) },
  curlbeak: {
    drop: row('collar_wool', 'Collar Wool', 'wool', 'Snow-dry wool from a Curlbeak\'s ruff. Smells of fish and good manners.', { tint: '#fdf8ee', trim: '#e4d9c6', good: 'forge', part: { slots: ['grip'], elem: 'rime', wrap: 'bound', tint: '#e4d9c6', word: 'Collar' } }),
    rare: row('curl_horn', 'Curl Horn', 'horn', 'A small spiral horn, shed in one piece. The rings count winters, or fish.', { tint: '#e2b878', trim: '#b98750', good: 'forge', part: { slots: ['head'], elem: 'rime', shape: 'hooked', tint: '#e2b878', word: 'Curlhorn' } }) },
  plumebuck: {
    drop: row('plume_hair', 'Plume Hair', 'feather', 'One long russet hair. Tie it to a kite and the kite behaves.', { tint: '#cc7743', trim: '#fff0d6', good: 'forge', part: { slots: ['grip', 'finish'], elem: null, wrap: 'corded', tint: '#cc7743', word: 'Plume' } }),
    rare: row('antler_leaf', 'Antler Leaf', 'leaf', 'A fresh leaf from a Plumebuck\'s antler. Plant eaters forget their manners over one.', { tint: '#52b78c', trim: '#a4db85', good: 'food', part: { slots: ['head', 'core'], elem: 'bloom', shape: 'leaf', tint: '#52b78c', word: 'Antlerleaf' } }) },
  ringstilt: {
    drop: row('ring_feather', 'Ring Feather', 'feather', 'Black, white, black, white. Counting the bands is said to help with sleep.', { tint: '#4a3f68', trim: '#fdf9ff', good: 'forge', part: { slots: ['finish'], elem: 'tide', tint: '#4a3f68', word: 'Ringed' } }),
    rare: row('stilt_quill', 'Long Quill', 'feather', 'The longest feather of the wing, straight as a reed. Letters written with it always arrive.', { tint: '#ffa03a', trim: '#4a3f68', good: 'forge', part: { slots: ['head'], elem: 'tide', shape: 'fine', tint: '#cdc3ea', word: 'Longquill' } }) },
  glimmerfrill: {
    drop: row('lamp_shell', 'Dwamp Shell', 'shell', 'An amber wing case that holds a little light for about a week.', { tint: '#f2a232', trim: '#ffe3a0', good: 'forge', part: { slots: ['finish'], elem: 'lumen', tint: '#f2a232', word: 'Lampshell' } }),
    rare: row('glow_drop', 'Glimmer Drop', 'bead', 'A drop of living light. Small night animals cannot resist it.', { tint: '#f4ff8a', trim: '#33b3aa', good: 'food', part: { slots: ['core'], elem: 'lumen', tint: '#f4ff8a', word: 'Glimmer' } }) },
};
LEAVES.angus = {
  drop: row('blush_apple', 'Blush Apple', 'apple', 'It rolled off Angus. Crisp, warm from the sun, and it smells faintly of clover.', { tint: '#e2383f', trim: '#5fb84a', good: 'food', part: { slots: ['core', 'finish'], elem: 'bloom', tint: '#e2383f', word: 'Blush' } }),
  rare: row('star_pip', 'Star Pip', 'bead', 'A golden pip with a tiny star inside. Angus looks at it, then at the ground, and waits for you to understand.', { tint: '#ffd86a', trim: '#fff3dc', good: 'potion', part: { slots: ['core'], elem: 'bloom', tint: '#ffd86a', word: 'Starpip' } }),
};
Object.assign(LEAVES, SEA_LEAVES);
/** What the bag draws for each kind of thing (ICONS in ui.js); the name itself is the shape lying in the grass (index.js). */
const BAG = { shell: 'plate', horn: 'fang', wool: 'dust', feather: 'leaf', bead: 'drop', apple: 'berry' };
/** A drop as an item of the shared list. */
export const asItem = (D, rare) => ({ id: D.id, name: D.name, type: 'material', rarity: rare ? 3 : 1, icon: BAG[D.icon] || D.icon, desc: D.desc, price: rare ? 60 : 12, good: D.good || 'forge' });
const all = Object.values(LEAVES).flatMap((l) => [[l.drop, false], [l.rare, true]]);
export const WILD_ITEMS = Object.fromEntries(all.map(([D, rare]) => [D.id, asItem(D, rare)]));
export const WILD_PARTS = Object.fromEntries(all.map(([D]) => [D.id, D.part]));
