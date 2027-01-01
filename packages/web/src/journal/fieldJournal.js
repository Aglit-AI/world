// Entries belong to the active journey. Reading this page never adds a sighting.
import { examine, sightingFacts } from './speciesExam.js';
import { sampleEntries } from '../mechanics/materials/materials.js';
import { G, emit } from '../core.js';
import { FISH } from '../mechanics/fishing/fish.js';
import { BIOMES } from '../worlds/dwamptopia/content/data.js';
import { nativeSpecies } from '../wildlife/nativeSpecies.js';
import { locale, t } from '../i18n.js';
import { fishDetails, plantLabel } from './fieldLabels.js';
import { animalRecord, animalFlag, companionNames, journalId, journalName } from './animalIdentity.js';
import { food } from '../worlds/earth/food/foodRegistry.js';
import { recordedArt } from './artCollection.js';
import { artworks } from '../worlds/earth/districts/publicArt.js';

export { animalFlag };
export const fieldPlace = () => G.sys.real ? text(G.sys.real.fieldPlace) : BIOMES[G.env.biome]?.name || '';
const text = v => typeof v === 'string' ? v.trim().slice(0,120) : '';
const plants = () => Array.isArray(G.world?.recordedPlants) ? G.world.recordedPlants : [];
// Unify inventory, local and scientific names without rewriting saved rows.
const plantKey = name => name==='Magnolia'?'Saucer magnolia':
  name==='Ginkgo biloba'||name==='은행나무'?'Ginkgo':name;
export const plantRecorded = name => plants().some(row => plantKey(row?.name) === plantKey(name));

export function recordPlant(name,form,catalog,place,row,depth) {
  if (!G.world || !name || G.mode!=='play') return false;
  const reference=Number.isSafeInteger(catalog)?{catalog}:{};
  const saved={name,place:place||fieldPlace(),form,...reference,...sightingFacts(row,depth)};
  if (!plantRecorded(name)) {
    const rows=plants();
    rows.push(saved);
    G.world.recordedPlants=rows;
    emit('journal:recorded',{tab:'plants',name,record:{id:name,kind:'plant',name:plantLabel(name),form,row,...reference}});
    emit('save:request',{});
  }
  return examine({...saved,id:name,kind:'plant',name:plantLabel(name)});
}

export function offerPlant(it) {
  it.prompt='Examine';
  it.use=()=>it.enabled && G.mode==='play' && !G.uiHold && recordPlant(it.label);
}

// Store the model key, never a menu index or translated label as identity.
const foods=()=>Array.isArray(G.world?.recordedFoods)?G.world.recordedFoods:[];
export const foodRecorded=id=>foods().some(row=>row?.id===id);

export function recordFood([name,id,country],visit){
  if(!G.world||!food(id)||!name||foodRecorded(id))return;
  const rows=foods();
  const place=[visit.name,G.sys.real?.city,country||G.sys.real?.arrivalCountry].filter(Boolean).join(' · ');
  const saved={id,name:text(name),place:text(place),example:visit.examples};
  rows.push(saved);
  G.world.recordedFoods=rows;
  emit('journal:recorded',{tab:'foods',name,record:{id,name,kind:'food'}});
  emit('save:request',{});
}

export function fieldEntries(tab) {
  if (tab === 'materials') return sampleEntries().sort((a,b)=>a.name.localeCompare(b.name,locale));
  if (tab === 'art') return recordedArt(artworks);
  const entries = [];
  if (tab === 'foods') {
    const seen=new Set();
    for(const row of foods()){
      const item=food(row?.id);
      if(!item||seen.has(item.id))continue;
      seen.add(item.id);
      const source=row.example?t('journal.exampleFood','Illustrative dish. The restaurant’s menu is unconfirmed.'):
        t('journal.menuFood','From the restaurant’s menu highlights.');
      entries.push({id:item.id,name:text(row.name)||item.name,kind:'food',place:text(row.place),
        note:[item.note,source].filter(Boolean).join(' '),closeUp:true});
    }
  } else if (tab === 'plants') {
    const seen = new Set();
    for (const row of plants()) {
      if (typeof row?.name !== 'string' || !row.name || seen.has(plantKey(row.name))) continue;
      seen.add(plantKey(row.name));
      entries.push({ id: row.name, name: plantLabel(row.name), kind: 'plant', form:row.form, catalog:row.catalog, facts:row.facts, place: text(row.place) });
    }
  } else if (tab === 'animals') {
    // Older journeys used individual visitor IDs. Keep the first recorded
    // place for each species without changing those saves, pets or nicknames.
    const island = new Map((G.sys.wildlife?.kinds?.() || []).map(k => [k.id, k]));
    const bySpecies = new Map();
    for (const [key, value] of Object.entries(G.quests?.flags || {})) {
      if (!key.startsWith(animalFlag) || !value) continue;
      const id = journalId(key.slice(animalFlag.length),value);
      const place = text(value.place);
      const first = bySpecies.get(id);
      if (first) {
        if (!first.place) first.place = place;
        continue;
      }
      const local = nativeSpecies.get(id), wild = island.get(id), catalog = /^catalog_\d+$/.test(id);
      if (!local && !wild && !companionNames.has(id) && !catalog) continue;
      const name = journalName(id, wild || value);
      if (!name) continue;
      const entry = {id,name,place,facts:value.facts,kind:local?.kind || (id === 'bird' ? 'bird' : 'animal')};
      const record = animalRecord(id,wild || value);
      if (record.taxon) entry.taxon = record.taxon;
      bySpecies.set(id,entry);
      entries.push(entry);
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
