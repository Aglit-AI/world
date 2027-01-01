import {marineByName} from '../worlds/ocean/life/marineLife.js';
// Gameplay compares the source prompts and old saves store plant names verbatim.
// Translate only at the point of display, including the touch action button.
import { breedName } from './dogGuide.js';
import { t, localize, locale } from '../i18n.js';

const prompts = new Map([
  ['Use', t('action.use', 'Use')],
  ['Dismount', t('pets.dismount', 'Dismount')],
  ['Uplift', t('pets.uplift', 'Uplift')],
  ['Fly', t('pets.fly', 'Fly')],
  ['Ride', t('pets.ride', 'Ride')],
  ['Examine', t('action.examine', 'Examine')],
  ['Record', t('action.record', 'Record')],
  ['View artwork', t('art.view', 'View artwork')],
  ['Pick', t('action.pick', 'Pick')],
  ['Befriend', t('action.befriend', 'Befriend')],
  ['Tame', t('action.tame', 'Tame')],
  ['Pet', t('action.pet', 'Pet')],
  ['Visit', t('action.visit', 'Visit')],
  ['Talk', t('action.talkTo', 'Talk to')],
  ['Rest', t('action.rest', 'Rest')],
  ['Light', t('action.light', 'Light')],
  ['Open', t('action.open', 'Open')],
  ['Sealed', t('action.sealed', 'Sealed')],
  ['Read', t('action.read', 'Read')],
  ['Weave', t('action.weave', 'Weave')],
  ['Cook or brew', t('action.cook', 'Cook or brew')],
  ['Forge', t('action.forge', 'Forge')],
  ['Launch', t('action.launch', 'Launch')],
  ['Cast a line', t('fish.cast', 'Cast a line')],
  ['Fish or crab', t('fish.choose', 'Fish or crab')],
  ['Reel in', t('fish.reel', 'Reel in')],
  ['Pull in the line', t('fish.withdraw', 'Pull in the line')],
  ['Lift net', t('fish.lift', 'Lift net')],
  ['Watching the net', t('fish.watch', 'Watching the net')],
]);
export const promptLabel = prompt => prompts.get(prompt) ?? prompt;

const plants = new Map([
  ['Wild Daisy', t('plant.wild_daisy.name', 'Wild Daisy')],
  ['Dandelion', t('plant.dandelion.name', 'Dandelion')],
  ['Purple Iris', t('plant.purple_iris.name', 'Purple Iris')],
  ['Fen Lotus', t('plant.fen_lotus.name', 'Fen Lotus')],
  ['London plane', t('plant.plane.name', 'London plane')],
  ['Shrub', t('plant.shrub.name', 'Shrub')],
  ['Flowering shrub', t('plant.floweringShrub.name', 'Flowering shrub')],
  ['Pine', t('plant.pine.name', 'Pine')],
  ['Broadleaf tree', t('plant.broadleaf.name', 'Broadleaf tree')],
  ['Conifer', t('plant.conifer.name', 'Conifer')],
  ['Fan palm', t('plant.fanPalm.name', 'Fan palm')],
  ['Feather palm', t('plant.featherPalm.name', 'Feather palm')],
  ['Coast redwood', t('plant.redwood.name', 'Coast redwood')],
  ['Coast live oak', t('plant.coastOak.name', 'Coast live oak')],
  ['Desert succulent', t('plant.succulent.name', 'Desert succulent')],
  ['Fern', t('plant.fern.name', 'Fern')],
  ['Banana plant', t('plant.banana.name', 'Banana plant')],
  ['Bamboo', t('plant.bamboo.name', 'Bamboo')],
]);
export function plantLabel(name) {
  const key=name==='Magnolia'?'Saucer magnolia':name;
  const marine=marineByName.get(key);
  if(marine?.mode==='plant')return t('botany.'+key+'.name',marine.row[locale.startsWith('es')?3:2]);
  return plants.get(key) ?? t('botany.'+key+'.name',key==='Cork Oak'?'Cork oak':key);
}

// Never mutate fish data (shared with the server) or player-assigned pet names.
export const fishDetails = fish => localize('fish', fish.id, fish, ['name', 'note']);
// Some upstream English and Spanish fields contain only a name in another
// script. Keep the original searchable and display the scientific name instead.
export const guideLabel = name => name && /\p{Script=Latin}/u.test(name) ? name : '';
export const speciesName = (id, name) => t('animal.' + id + '.name', name);

// Ambient tags only have a common name. Bind these when wildlife arrives,
// outside the frame loop, leaving saved names and campus visitors alone.
const animalNames = new Map([
  ['Fox squirrel', speciesName('native_sciurus_niger', 'Fox squirrel')],
  ['Peregrine falcon', speciesName('campus_peregrine_falcon', 'Peregrine falcon')],
]);
export function observeSpecies(id, name, common) {
  if (common) { animalNames.set(name, common); return; }
  if (name && !animalNames.has(name)) animalNames.set(name, speciesName(id, name));
}
for(const dog of ['Milly','Journey','Buddy','George']){
  const breed=breedName('campus_'+dog.toLowerCase());
  if(breed)animalNames.set(dog,dog+' · '+breed);
}
export const animalLabel = name => animalNames.get(name) ?? name;
