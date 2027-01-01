import {t,locale} from './i18n.js';

const names={species:'Record 3 new species',food:'Find 3 new foods',art:'Record 3 new artworks',city:'Visit 3 different cities'};
export const dailyName=kind=>t('agles.'+kind,names[kind]);
export const areaName=q=>locale.startsWith('es')?q.es:q.name;

// The chat dock can be hidden for the entire conversation that finishes a quest.
const pending=[];
export function questComplete(name,detail=''){
  pending.push([t('questList.finished','Quest complete · {quest}',{quest:name}),detail].filter(Boolean).join(' · '));
}
export function flushQuestChat(display){
  while(pending.length)display(pending.shift());
}
