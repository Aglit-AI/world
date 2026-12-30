// =============================================================================
// World — link/tools.js
// The one set of tools The Creator offers an AI app: names, short descriptions and strict input schemas. Read by the game server
// (to list and check calls) and by the tab (to check again and carry them out). Pure data: no DOM, no node, no G.
// Places are lot metres: x 0..60 from left to right, z 0..72 from the gate (front) to the back. Turns are 0..15 sixteenths.
// =============================================================================
import { HERO_IDS, WEATHER } from '../worlds/dwamptopia/content/data.js';
import { HOMES } from '../worlds/dwamptopia/housing/home/catalog.js';
import { PAINTS } from '../worlds/dwamptopia/housing/home/plot.js';
import { KINDS } from '../buildings/creator/kinds.js';
import { PALETTE } from '../buildings/creator/objects.js';
import { LOOK_COLOURS, CUTS, PLACES } from '../buildings/creator/doc.js';
import { CHOICES, NAME_MAX, SIZE } from '../pets/look.js';
import { published } from './check.js';

export const NAME = 'aglitica-creator', VERSION = '1';
export const EXTRAS = ['porch', 'chimney', 'dormer', 'awning', 'balcony', 'vines', 'lamp', 'shutters', 'flower_boxes'];

const X = { type: 'number', minimum: 0, maximum: 60 }, Z = { type: 'number', minimum: 0, maximum: 72 };
const R = { type: 'number', minimum: 0.5, maximum: 12 }, TURN = { type: 'integer', minimum: 0, maximum: 15 };
const LABEL = { type: 'string', maxLength: 60, description: 'A few words the player will see for this change.' };
const REF = { type: 'string', maxLength: 16, pattern: '^thing:[0-9]{1,3}$' };
const REV = { type: 'integer', minimum: 0, maximum: 1e9, description: 'The world revision from list_placed; refused if the world changed since.' };
const COLOUR = { type: 'string', enum: Object.keys(PALETTE) };
const HEX = { type: 'string', pattern: '^#[0-9a-fA-F]{6}$' };
const ids = (l) => l.map((c) => c.id);
const obj = (properties, required = [], extra = {}) => ({ type: 'object', properties, required, ...extra });
const none = obj({});

/** name -> { title, description, input, readOnly?, destructive? } */
const TOOLS = {
  get_world: { title: 'Look at the world', readOnly: true, description: 'Lot size, houses, how much of each budget is used, mood, and whether the world can be changed right now.', input: none },
  get_map: { title: 'Read the land', readOnly: true, description: 'A coarse map of the lot as rows of characters: height digits, ~ water, H house, = path, read from the gate (top row) to the back.', input: obj({ cell: { type: 'integer', minimum: 2, maximum: 12, description: 'Metres per character, default 4.' } }) },
  list_placed: { title: 'List what is there', readOnly: true, description: 'Things (with refs and the world revision), houses, creatures and own object designs.', input: obj({ what: { type: 'string', enum: ['all', 'things', 'houses', 'creatures', 'designs'] }, near: obj({ x: X, z: Z, r: { type: 'number', minimum: 1, maximum: 80 } }, ['x', 'z', 'r']), limit: { type: 'integer', minimum: 1, maximum: 100 } }) },
  search_patterns: { title: 'Search the catalogue', readOnly: true, description: 'Find things, starter designs, house presets and creatures by words. Use the id with place_things.', input: obj({ words: { type: 'string', maxLength: 60 }, limit: { type: 'integer', minimum: 1, maximum: 30 } }) },
  shape_land: {
    title: 'Shape the land', description: 'Up to 40 steps, done in order as one change. raise/lower by amount quarter metres; flatten to height (or the ground at x,z); smooth; slope from x,z to to_x,to_z; path paints the ground; natural returns ground to how it was; tidy clears wild plants.',
    input: obj({ label: LABEL, steps: { type: 'array', minItems: 1, maxItems: 40, items: obj({ do: { type: 'string', enum: ['raise', 'lower', 'flatten', 'smooth', 'slope', 'path', 'natural', 'tidy'] }, x: X, z: Z, r: R, amount: { type: 'integer', minimum: 1, maximum: 12 }, height: { type: 'number', minimum: -4, maximum: 12 }, to_x: X, to_z: Z, width: { type: 'integer', minimum: 1, maximum: 4 }, paint: { type: 'string', enum: PAINTS }, with_things: { type: 'boolean', description: 'natural only: also take away things standing there.' } }, ['do', 'x', 'z']) } }, ['steps']),
  },
  draw_water: { title: 'Draw water', description: 'A pond (round, level water) or a brook (a line of points that runs downhill). Give one of them.', input: obj({ label: LABEL, pond: obj({ x: X, z: Z, r: R, level: { type: 'number', minimum: -4, maximum: 12 } }, ['x', 'z', 'r']), brook: obj({ points: { type: 'array', minItems: 2, maxItems: 40, items: { type: 'array', minItems: 2, maxItems: 2, items: { type: 'number', minimum: 0, maximum: 72 } } }, width: { type: 'integer', minimum: 2, maximum: 4 } }, ['points']) }) },
  place_things: { title: 'Place things', description: 'Place up to 40 catalogue entries (ids from search_patterns, or my:<design>). Creatures and house presets in the catalogue may be placed too.', input: obj({ label: LABEL, things: { type: 'array', minItems: 1, maxItems: 40, items: obj({ id: { type: 'string', maxLength: 60, pattern: '^[a-z]+:[a-z0-9_]{1,48}$' }, x: X, z: Z, turn: TURN, size: { type: 'number', minimum: 0.5, maximum: 2 } }, ['id', 'x', 'z']) } }, ['things']) },
  change_things: { title: 'Move or change things', description: 'Move, turn, resize or tint placed things, by ref from list_placed.', input: obj({ label: LABEL, rev: REV, things: { type: 'array', minItems: 1, maxItems: 40, items: obj({ ref: REF, x: X, z: Z, turn: TURN, size: { type: 'number', minimum: 0.5, maximum: 2 }, tint: { type: 'integer', minimum: 0, maximum: 15 } }, ['ref']) } }, ['rev', 'things']) },
  remove_things: { title: 'Remove things', destructive: true, description: 'Remove placed things by ref from list_placed.', input: obj({ label: LABEL, rev: REV, refs: { type: 'array', minItems: 1, maxItems: 60, items: REF } }, ['rev', 'refs']) },
  save_house: {
    title: 'Build or change a house', description: 'Add (from a preset, changed by any field), change or remove one house; up to 4. x,z is the centre in whole metres, facing 0..3 quarter turns (0 faces the gate). windows lists the bays around the house from the front: w window, D door, W wide window, n nothing, o round window, a arch.',
    input: obj({ label: LABEL, action: { type: 'string', enum: ['add', 'change', 'remove'] }, house: { type: 'integer', minimum: 1, maximum: 9 }, preset: { type: 'string', enum: HOMES.map((h) => h.id) }, x: { type: 'integer', minimum: 0, maximum: 60 }, z: { type: 'integer', minimum: 0, maximum: 72 }, facing: { type: 'integer', minimum: 0, maximum: 3 }, width: { type: 'integer', minimum: 2, maximum: 5 }, depth: { type: 'integer', minimum: 2, maximum: 4 }, storeys: { type: 'integer', minimum: 1, maximum: 2 }, wall: { type: 'integer', minimum: 0, maximum: 3 }, roof: { type: 'integer', minimum: 0, maximum: 3 }, floor: { type: 'integer', minimum: 0, maximum: 3 }, paper: { type: 'integer', minimum: 0, maximum: 4 }, windows: { type: 'string', maxLength: 18, pattern: '^[wDWnoa]*$' }, extras: { type: 'array', maxItems: 9, items: { type: 'string', enum: EXTRAS } } }, ['action']),
  },
  spawn_creatures: { title: 'Creatures', description: 'Add, change or remove creatures that live on the lot (up to 24). Change and remove need the creature number from list_placed.', input: obj({ label: LABEL, action: { type: 'string', enum: ['add', 'change', 'remove'] }, creatures: { type: 'array', minItems: 1, maxItems: 24, items: obj({ n: { type: 'integer', minimum: 1, maximum: 1e6 }, kind: { type: 'string', enum: KINDS.map((k) => k.id) }, x: { type: 'number', minimum: 1, maximum: 59 }, z: { type: 'number', minimum: 1, maximum: 71 }, manner: { type: 'string', enum: ['calm', 'spar'] }, size: { type: 'number', minimum: 0.75, maximum: 1.5 }, turn: TURN, name: { type: 'string', maxLength: 40 } }) } }, ['action', 'creatures']) },
  save_object_design: {
    title: 'Own object design', description: 'Save (or remove) an own object made of simple parts. parts: [{shape, at:[x,y,z], size:[x,y,z], turn?:[deg,deg,deg], color, finish?, repeat?:{count,step:[x,y,z]}, around?:{count}}], up to 48. shape: box rounded_box cylinder cone sphere dome ring wedge prism. Then place it as my:<id>.',
    input: obj({ label: LABEL, id: { type: 'string', maxLength: 40, pattern: '^[a-z][a-z0-9_]{0,39}$' }, remove: { type: 'boolean' }, replace: { type: 'boolean', description: 'Allow overwriting an existing design with this id.' }, design: { type: 'object', free: true, maxProperties: 6, description: '{ name, parts, solid?: none|round|box, does?: [...] }; checked in full by the game.' } }, ['id']),
  },
  set_mood: { title: 'Mood', description: 'Fix the hour and the weather on the lot, or set them back to follow the world.', input: obj({ label: LABEL, hour: { type: 'number', minimum: 0, maximum: 23.99 }, weather: { type: 'string', enum: Object.keys(WEATHER) }, follow_world: { type: 'boolean' } }) },
  set_look: {
    title: 'Slime or hero look', description: 'Change how the slime looks, or a hero\'s clothes colours, cut and worn own designs. reset: true goes back to the default.',
    input: obj({ label: LABEL, who: { type: 'string', enum: ['slime', ...HERO_IDS] }, reset: { type: 'boolean' },
      slime: obj({ name: { type: 'string', maxLength: NAME_MAX }, body: HEX, mark: HEX, size: { type: 'number', minimum: SIZE.min, maximum: SIZE.max }, ...Object.fromEntries(Object.entries(CHOICES).map(([k, l]) => [k, { type: 'string', enum: ids(l) }])) }),
      hero: obj({ ...Object.fromEntries(LOOK_COLOURS.map((k) => [k, COLOUR])), cut: { type: 'string', enum: CUTS }, worn: { type: 'array', maxItems: 3, items: obj({ design: { type: 'string', maxLength: 40, pattern: '^[a-z][a-z0-9_]{0,39}$' }, at: { type: 'string', enum: PLACES }, size: { type: 'number', minimum: 0.5, maximum: 1.5 } }, ['design', 'at']) } }) }, ['who']),
  },
  list_changes: { title: 'List changes', readOnly: true, description: 'The changes The Creator made since the player connected, newest last.', input: none },
  undo: { title: 'Undo', destructive: true, description: 'Undo The Creator\'s last change, or all of them (all: true).', input: obj({ all: { type: 'boolean' } }) },
};

export const NAMES = Object.keys(TOOLS);
export const schemaOf = (name) => (Object.prototype.hasOwnProperty.call(TOOLS, name) ? TOOLS[name].input : null);
export const isTool = (name) => typeof name === 'string' && Object.prototype.hasOwnProperty.call(TOOLS, name);
export const info = (name) => TOOLS[name];

/** The MCP tools/list entries. */
export function list() {
  return NAMES.map((name) => { const t = TOOLS[name]; return { name, title: t.title, description: t.description, inputSchema: published(t.input), annotations: { title: t.title, readOnlyHint: !!t.readOnly, destructiveHint: !!t.destructive, idempotentHint: !!t.readOnly, openWorldHint: false } }; });
}
