// A stable perk for every companion, independent of roster ordering and of
// the player's character. Stats are read directly, so they never stack.
const swift = { label: 'Speed +15%', stats: { moveSpd: 0.15 } };
const wind = { label: 'Fly higher', lift: true };
const might = { label: 'Attack +12%', stats: { atkPct: 0.12 } };
const ward = { label: 'Defense +18%', stats: { defPct: 0.18 } };
const song = { label: 'Bard · Music & speed +15%', stats: swift.stats };
const defaults = [swift, wind, might, ward];
const perks = new Map([
  ['npc_dave', song], ['npc_cindy', swift], ['npc_ash', swift], ['ellie', swift],
  ['somfong', wind], ['shijade', wind], ['niv', wind], ['sorrel', might],
  ['enemy_zean', might], ['npc_brannoc', might], ['tock', swift], ['maren', ward],
  ['brianton', ward], ['treelliot', ward], ['npc_magda_thole', ward],
]);
export function perk(id) {
  if (!id || typeof id !== 'string') return;
  if (perks.has(id)) return perks.get(id);
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (31 * h + id.charCodeAt(i)) | 0;
  return defaults[h & 3];
}
