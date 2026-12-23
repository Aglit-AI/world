// =============================================================================
// gearloot.js - forge materials from the rest of play (GEAR.md "Materials come from all play").
// Hunts, foes, chests, plants and shops already feed the forge. This adds the quiet parts
// of the game: fishing, wildlife sheds, temples and the world boss.
// The table is plain data so gearsource.js can say where a material comes from without
// loading the game; init() is called by gear.js with the core functions it needs.
// In shared worlds the server decides drops (TEAMS.md); this is the local journey's share.
// =============================================================================

/** event -> what it gives. 'when' is a short plain phrase for the forge's source line. */
export const PLAY_LOOT = [
  { ev: 'fish:caught',      when: 'Catching a fish you have not caught before', items: [['gleam_dust', 1]], test: (e) => !!(e && e.first) },
  { ev: 'fish:caught',      when: 'Landing a big fish',                           items: [['shell_plate', 1]], test: (e) => !!(e && e.big) },
  { ev: 'wildlife:shed',    when: 'Picking up what wild creatures shed',           items: [['wisp_filament', 1]] },
  { ev: 'temple:cleared',   when: 'Clearing a temple',                             items: [['hollow_core', 1], ['starsteel_ingot', 2]] },
  { ev: 'worldboss:fallen', when: 'Felling the world boss, for everyone who helped', items: [['starsteel_ingot', 2], ['hollow_core', 1], ['gleam_dust', 3]] },
];

/** Plain phrases for a material, for gearsource.js. */
export function playSourcesOf(id) {
  const out = [];
  for (const r of PLAY_LOOT) if (r.items.some(([m]) => m === id) && out.indexOf(r.when) < 0) out.push(r.when);
  return out;
}

/** Pure: what one event gives. A fish counts as big in the top quarter of its size range. */
export function lootFor(ev, e, fishSize) {
  const got = [];
  const e2 = ev === 'fish:caught' && e ? Object.assign({}, e, { big: isBig(e, fishSize) }) : e;
  for (const r of PLAY_LOOT) if (r.ev === ev && (!r.test || r.test(e2))) for (const it of r.items) got.push(it);
  return got;
}
function isBig(e, fishSize) {
  const range = fishSize && fishSize(e.id);
  if (!range || typeof e.size !== 'number') return false;
  return e.size >= range[0] + (range[1] - range[0]) * 0.75;
}

let started = false;
/** core = { on, grant, emit }, fishSize(id) -> [min, max] cm or null. */
export function init(core, fishSize) {
  if (started || !core) return; started = true;
  const evs = [];
  for (const r of PLAY_LOOT) if (evs.indexOf(r.ev) < 0) evs.push(r.ev);
  for (const ev of evs) core.on(ev, (e) => {
    const got = lootFor(ev, e, fishSize);
    for (const [id, n] of got) core.grant('item:' + id, n, 'forge');
    if (got.length) core.emit('save:request', {});
  });
}
