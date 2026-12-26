// Entries belong to the active journey. Reading this page never adds a sighting.
import { G, emit } from './core.js';
import { FISH } from './fishing/fish.js';
import { BIOMES } from './data.js';
import { nativeSpecies } from './wildlife/nativeSpecies.js';
import { locale, t } from './i18n.js';
import { fishDetails, plantLabel, speciesName } from './fieldLabels.js';
import { recordedArt } from './artCollection.js';
import { artworks } from './berkeley/publicArt.js';

export const animalFlag = 'wildlife.seen.';
export const fieldPlace = () => G.sys.real ? text(G.sys.real.fieldPlace) : BIOMES[G.env.biome]?.name || '';
const companions = new Map([['pet_slime','Slime'], ['cat_horse','Cat Horse'], ['stray_0','Kaya'], ['stray_1','Toro'], ['stray_2','Ellie']]);
const text = v => typeof v === 'string' ? v.trim().slice(0,120) : '';
const plants = () => Array.isArray(G.world?.recordedPlants) ? G.world.recordedPlants : [];
export const plantRecorded = name => plants().some(row => row?.name === name);

export function recordPlant(name) {
  if (!G.world || !name || plantRecorded(name)) return false;
  const rows = plants();
  rows.push({ name, place: fieldPlace() });
  G.world.recordedPlants = rows;
  emit('journal:recorded', { tab: 'plants', name });
  emit('save:request', {});
  emit('toast', { text: t('field.plantRecorded', '{name} recorded in Plants.', { name: plantLabel(name) }), kind: 'good', record: { id:name, kind:'plant', name } });
  return true;
}

// Preserve picking and quest yields once the player has made a sighting.
// All patches of the same species share one entry, including already loaded patches.
export function offerPlant(it, pick) {
  const original = it.prompt;
  Object.defineProperty(it, 'prompt', {
    get() { return plantRecorded(it.label) ? original : 'Record'; },
  });
  it.use = () => {
    if (!it.enabled || G.mode !== 'play' || G.uiHold) return false;
    return plantRecorded(it.label) ? pick() : recordPlant(it.label);
  };
}

export function fieldEntries(tab) {
  if (tab === 'art') return recordedArt(artworks);
  const entries = [];
  if (tab === 'plants') {
    const seen = new Set();
    for (const row of plants()) {
      if (typeof row?.name !== 'string' || !row.name || seen.has(row.name)) continue;
      seen.add(row.name);
      entries.push({ id: row.name, name: plantLabel(row.name), kind: 'plant', detail: text(row.place) || t('field.plant', 'Plant') });
    }
  } else if (tab === 'animals') {
    // Pre-Journal saves have numeric flags only. Preserve the original species IDs.
    const island = new Map((G.sys.wildlife?.kinds?.() || []).map(k => [k.id, k]));
    for (const [key, value] of Object.entries(G.quests?.flags || {})) {
      if (!key.startsWith(animalFlag) || !value) continue;
      const id = key.slice(animalFlag.length), local = nativeSpecies.get(id), wild = island.get(id);
      const visitor = id.startsWith('campus_') && text(value.name);
      if (!local && !wild && !companions.has(id) && !visitor) continue;
      const name = speciesName(id, text(value.name) || local?.taxon || wild?.name || companions.get(id));
      const detail = text(value.place) || (local?.taxon !== name && local?.taxon) ||
        (wild?.line && t('animal.' + id + '.line', wild.line)) ||
        local?.group || (visitor ? t('field.wildlife', 'Wildlife') : t('field.companion', 'Companion'));
      entries.push({ id, name, kind: local?.kind || 'animal', place:text(value.place), detail });
    }
    // The fishing log already carries catch counts and records across saves.
    for (const fish of FISH) {
      const catchLog = G.world?.fishing?.[fish.id];
      if (!Number.isFinite(catchLog?.n) || catchLog.n < 1 || !Number.isFinite(catchLog.best)) continue;
      const { name, note } = fishDetails(fish);
      const detail = t('fish.record', '{count} caught · Best {best} cm', { count: catchLog.n, best: catchLog.best });
      entries.push({ id: fish.id, name, kind: 'fish', detail, note });
    }
  }
  return entries.sort((a,b) => a.name.localeCompare(b.name, locale));
}
