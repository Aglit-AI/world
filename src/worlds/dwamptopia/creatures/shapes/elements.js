import { ENEMIES, ELEMENTS, PHYSICAL } from '../../content/data.js';

// The borrowed hero provides timing and moves. Each form supplies its own affinity.
const forms = new Map();
for (const [element,ids] of Object.entries({
  none:'sahur basaltgolem cragwhistle mudgulp cluckhorn brianton npc_liz',
  bloom:'gloomlily shijade teapotato haybellow mossmantle npc_timilian npc_iris npc_zean',
  tide:'alexjen slime megalodon axolay hushfin domewaddle wickfrog somfong',
  rime:'alx rimewing lich mammoth',
  volt:'elon2x stormcoil creatorlucas npc_mikelex shivmel',
  lumen:'rileyna christcrane reaper nightflute bellmother choirhen kellers npc_rachel npc_dave npc_julie',
  ember:'ferryman pyredrake ashhorn kilnscale kilnhorn kilnwallow sebowl npc_jo npc_jon'
})) for (const id of ids.split(' ')) forms.set(id,element);

export function affinity(id) {
  if (!id) return null;
  const kind = forms.get(id) ?? (id.startsWith('enemy_') ? ENEMIES[id.slice(6)]?.element : null);
  return ELEMENTS[kind] || PHYSICAL;
}
