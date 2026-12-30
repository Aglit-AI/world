// Only documented breed assignments have a profile. Player names are never keys.
import {t,number} from '../i18n.js';
import {dogs} from './animalScale.js';
const profiles=new Map([
  ['aussie',[
    t('guide.dog.aussie.name',"Australian Shepherd"),
    t('guide.dog.aussie.traits',"Look for folded triangular ears, a ruff around the neck and longer hair behind the legs. The coat can be black, red, blue merle or red merle, often with white or tan markings."),
    t('guide.dog.aussie.history',"Ranchers in the United States developed this agile herding dog. Adults typically stand 46–58 cm at the shoulder.")]],
  ['chihuahua',[
    t('guide.dog.chihuahua.name',"Chihuahua"),
    t('guide.dog.chihuahua.traits',"Look for a domed head, wide upright ears and a tail that curves high on the move. The coat can be short or long, in shades such as fawn, cream or chocolate."),
    t('guide.dog.chihuahua.history',"This tiny companion dog takes its name from the Mexican state of Chihuahua. The breed standard gives a weight of 1–3 kg.")]],
  ['golden',[
    t('guide.dog.golden.name',"Golden Retriever"),
    t('guide.dog.golden.traits',"A cream to deep gold coat forms a fringe along the legs and tail. Beneath the smooth or wavy hair, a dense undercoat helps keep water out."),
    t('guide.dog.golden.history',"Bred in the Scottish Highlands to retrieve birds on land and in water, adults typically stand 51–61 cm at the shoulder.")]],
  ['bulldog',[
    t('guide.dog.bulldog.name',"Bulldog"),
    t('guide.dog.bulldog.traits',"Look for broad shoulders, a short muzzle and small ears that fold back. The short coat can be fawn, red or white, sometimes with dark stripes or patches."),
    t('guide.dog.bulldog.history',"This British breed first appeared in the show ring in 1860. The breed standard gives an adult weight of about 23–25 kg.")]]
]);
export function breedName(id){
  const record=dogs.get(id);
  return record&&profiles.get(record[0])[0];
}
export function dogGuide(id,guide) {
  const [code,cm]=dogs.get(id),[breed,description,history]=profiles.get(code);
  return {...guide,breed,description,history,shoulder:number(cm)+' cm'};
}
