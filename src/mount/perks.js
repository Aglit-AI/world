// A stable perk for every companion, independent of roster ordering and of
// the player's character. Stats are read directly, so they never stack.
const swift = { label: 'Speed +15%', stats: { moveSpd: 0.15 } };
const wind = { label: 'Fly higher', lift: true };
const might = { label: 'Attack +12%', stats: { atkPct: 0.12 } };
const ward = { label: 'Defense +18%', stats: { defPct: 0.18 } };
const song = { label: 'Bard · Music & speed +15%', stats: swift.stats };
const defaults = [swift, wind, might, ward];
const perks = new Map([
  ['winged_buffalo', wind], ['bike', swift],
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

// A caught animal takes the one helper slot until sent home. Only animals
// with a flying rig can lift their owner. Other species keep a stable role.
const sky = { label: 'Sky guide · Fly higher, glide farther', lift: true };
const runner = { label: 'Runner · Speed +15%', stats: swift.stats };
const striker = { label: 'Striker · Attack +12%', stats: might.stats };
const guardian = { label: 'Guardian · Defense +18%', stats: ward.stats };
const animalRoles = new Map();
for (const k of ['mothkit','ringstilt','kitemarten','flaptoad']) animalRoles.set(k,sky);
for (const k of ['kilnscale','shagtusk','cluckhorn','marmopard','plumebuck','jackadune','angus','curlbeak','fisheph','loopfin','quillbrock','ibeleon','squirrelhen']) animalRoles.set(k,striker);
for (const k of ['domewaddle','glimmerfrill','quaglet','camadillo','tapanda','huskibou','lanternwhelk','lilyloaf','puddlepuff','grandmurmur','chicken','axolay']) animalRoles.set(k,guardian);
export const animalPerk = id => animalRoles.get(id) || runner;
export function activePerk(world) {
  const pets = world?.pets, pet = pets?.list?.[pets.out];
  const stable = world?.stable;
  if (pet) return animalPerk(pet.k);
  if (!stable) return perk(world?.companion);
  return stable.shown && stable.active !== 'cat_horse' ? perk(stable.active) : undefined;
}
