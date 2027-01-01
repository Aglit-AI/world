// Journal identity describes a taxon, never an individual or its current name.
// Keep the previous flags readable without rewriting saves or pets.
import { locale } from '../i18n.js';
import { speciesName, guideLabel, observeSpecies } from './fieldLabels.js';
import { nativeSpecies } from '../wildlife/nativeSpecies.js';

export const animalFlag = 'wildlife.seen.';
const aliases = new Map([
  ['stray_0','dog'],['stray_1','cat'],['stray_2','cat'],['stray_3','cat'],
  ['campus_fox_squirrel','native_sciurus_niger'],
  ['native_corvus_caurinus','native_corvus_brachyrhynchos'],
]);
for (const [species, names] of [
  ['cat','toro ellie koda luna oliver pancake coco momo milo lucy'],
  ['dog','kaya graceful_kaya charlie max grace bella milly journey daisy twixie buddy george bailey'],
  ['bird','blueberry lychee'],
]) {
  for (const name of names.split(' ')) aliases.set('campus_'+name,species);
}

export const companionNames = new Map([
  ['dog','Domestic dog'],['cat','Domestic cat'],['bird','Bird'],
  ['campus_bee','Bee'],['campus_peregrine_falcon','Peregrine falcon'],
  ['pet_slime','Slime'],['cat_horse','Duck Horse'],['winged_buffalo','Buffalo Chicken'],
  ['chicken','Chicken'],
]);
const speciesIds = new Map([
  ['Felis catus','cat'],['Canis lupus familiaris','dog'],['Canis familiaris','dog'],
  ['Falco peregrinus','campus_peregrine_falcon'],['Aves','bird'],['australian shepherd','dog'],['golden retriever','dog'],
  ['domestic cat','cat'],['domestic dog','dog'],['mustache','cat'],['chihuahua','dog'],['golden','dog'],['bulldog','dog'],['aussie','dog'],
]);
for (const [id,def] of nativeSpecies) speciesIds.set(def.taxon,id);

// Only use known species metadata to recover an older visitor. A nickname,
// translated label or coat color cannot establish a species.
export function journalId(id, info) {
  if (aliases.has(id)) return aliases.get(id);
  if (companionNames.has(id) || nativeSpecies.has(id)) return id;
  if (info) {
    // An existing hand-built figure and its catalog row are one species.
    const catalog = /^catalog_\d+$/.test(id);
    const refs = catalog ? [info.row?.[1],info.taxon] :
      [info.speciesId,info.def?.id,info.def?.taxon,info.taxon,info.species?.id,info.species?.taxon,info.species,info.breed,info.kind];
    for (const value of refs) {
      if (typeof value !== 'string') continue;
      const key = speciesIds.get(value) || value.toLowerCase();
      const canonical = aliases.get(key) || speciesIds.get(key) || key;
      if (companionNames.has(canonical) || nativeSpecies.has(canonical)) return canonical;
    }
  }
  return id;
}

// Index legacy variants once per journey. New records are written directly
// under their canonical IDs, keeping the proximity check independent of list size.
const previous = new WeakMap();
export function recordedAnimal(flags, raw, info) {
  if (!flags) return false;
  const id = journalId(raw,info);
  if (flags[animalFlag+id]) return true;
  let index = previous.get(flags);
  if (!index) {
    index = new Set();
    for (const key of Object.keys(flags)) {
      if (!key.startsWith(animalFlag) || !flags[key]) continue;
      const old = key.slice(animalFlag.length), species = journalId(old,flags[key]);
      if (old !== species) index.add(species);
    }
    previous.set(flags,index);
  }
  return index.has(id);
}

const text = v => typeof v === 'string' ? v.trim().slice(0,120) : '';
// Preserve the English reference and optional translated name for a catalog
// entry so the text list does not fetch thousands of model or detail pages.
const companionTaxa = new Map([
  ['cat','Felis catus'],['dog','Canis lupus familiaris'],['chicken','Gallus gallus domesticus'],
  ['campus_peregrine_falcon','Falco peregrinus'],['campus_bee','Anthophila'],['bird','Aves'],
]);
export function animalRecord(id, info = {}) {
  if (/^catalog_\d+$/.test(id)) {
    const row = info.row;
    const taxon = text(row?.[1]) || text(info.taxon);
    const label = guideLabel(text(row?.[2])) || guideLabel(text(info.name));
    const name = (label && label !== taxon ? label : commonTaxa.get(taxon)) || taxon;
    const es = guideLabel(text(row?.[3]) || text(info.es));
    return {name,taxon,...(es ? {es} : {})};
  }
  if ((id.startsWith('campus_') || id.startsWith('stray_')) && !companionNames.has(id)) return {};
  const name = companionNames.get(id) || (nativeSpecies.has(id)
    ? commonTaxa.get(nativeSpecies.get(id).taxon) || nativeSpecies.get(id).taxon
    : text(info.name));
  const taxon = nativeSpecies.get(id)?.taxon || companionTaxa.get(id) ||
    (!companionNames.has(id) && (text(info.taxon) || text(info.def?.taxon)));
  return taxon ? {name,taxon} : {name};
}

export function journalName(raw, info) {
  const id = journalId(raw,info);
  const record = animalRecord(id,info);
  return locale.startsWith('es') && record.es || speciesName(id,record.name);
}

// Small authored roster only. Prefer species labels over a legacy pet's
// personal name even when the previous save has no taxon metadata.
const commonTaxa = new Map([
  ['Turdus chiguanco','Chiguanco thrush'],['Turdus fuscater','Great thrush'],
  ['Turdus serranus','Glossy-black thrush'],['Thraupis episcopus','Blue-gray tanager'],
  ['Thraupis palmarum','Palm tanager'],['Corvus caurinus','American crow'],
  ['Acridotheres tristis','Common myna'],['Aphelocoma californica','California scrub-jay'],
  ['Aphelocoma woodhouseii',"Woodhouse's scrub-jay"],['Colias eurytheme','Orange sulphur'],
  ['Columba livia','Rock pigeon'],['Columba palumbus','Common wood pigeon'],
  ['Corvus brachyrhynchos','American crow'],['Corvus corone','Carrion crow'],
  ['Corvus macrorhynchos','Large-billed crow'],['Corvus orru','Torresian crow'],
  ['Danaus plexippus','Monarch'],['Erithacus rubecula','European robin'],
  ['Gonepteryx rhamni','Common brimstone'],['Junco hyemalis','Dark-eyed junco'],
  ['Melospiza melodia','Song sparrow'],['Oryctolagus cuniculus','European rabbit'],
  ['Parus major','Great tit'],['Passer domesticus','House sparrow'],
  ['Passer montanus','Eurasian tree sparrow'],['Phoebis sennae','Cloudless sulphur'],
  ['Pieris brassicae','Large white'],['Pieris rapae','Small white'],
  ['Poecile atricapillus','Black-capped chickadee'],['Poecile rufescens','Chestnut-backed chickadee'],
  ['Sciurus carolinensis','Eastern gray squirrel'],['Sciurus griseus','Western gray squirrel'],
  ['Sciurus niger','Fox squirrel'],['Sialia mexicana','Western bluebird'],
  ['Sialia sialis','Eastern bluebird'],['Spinus psaltria','Lesser goldfinch'],
  ['Sturnus vulgaris','European starling'],['Sylvilagus audubonii','Desert cottontail'],
  ['Sylvilagus bachmani','Brush rabbit'],['Sylvilagus floridanus','Eastern cottontail'],
  ['Sylvilagus nuttallii','Mountain cottontail'],['Turdus merula','Eurasian blackbird'],
  ['Turdus migratorius','American robin'],['Vanessa atalanta','Red admiral'],
  ['Vanessa cardui','Painted lady'],['Zenaida macroura','Mourning dove'],
  ['Zonotrichia capensis','Rufous-collared sparrow'],['Zosterops japonicus','Warbling white-eye'],
]);

// Use only complete taxon names. Never replace parts of personal names.
const spoken = new Map();
for (const [id, def] of nativeSpecies) spoken.set(def.taxon, journalName(id));
for (const [id, taxon] of companionTaxa) spoken.set(taxon, journalName(id));
for (const [taxon,label] of spoken) observeSpecies(speciesIds.get(taxon) || journalId(taxon,{taxon}),taxon,label);
export function spokenAnimals(line, flags) {
  const names = new Map(spoken);
  for (const [key,value] of Object.entries(flags || {})) {
    if (!key.startsWith(animalFlag+'catalog_') || !value?.taxon) continue;
    const label = journalName(key.slice(animalFlag.length),value);
    if (label && label !== value.taxon) names.set(value.taxon,label);
  }
  return line.replace(/\b[A-Z][a-z]+(?: [a-z]+){0,2}\b/g, phrase => {
    const words = phrase.split(' ');
    for (let i=words.length; i>0; i--) {
      const label = names.get(words.slice(0,i).join(' '));
      if (label) return [label,...words.slice(i)].join(' ');
    }
    return phrase;
  });
}
