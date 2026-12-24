// Shared by the picker, the streamed dialogue cast and multiplayer hit checks.
// Keep this module independent of terrain, rendering and runtime state.
import { CAMPUS_SEATS } from './quillrise/people.js';
export const FOUNDERS = {
  ...CAMPUS_SEATS,
  oda_tallow: { name:'Oda Tallow', x:1539.4, z:-146.2, yaw:0.5 },
  pim_sootwick: { name:'Pim Sootwick', x:1531.2, z:-139.4, yaw:2.6, child:true },
  baro_thum: { name:'Baro Thum', x:-1522.6, z:-197.2, yaw:-0.7 },
  ysa_mirl: { name:'Ysa Mirl', x:-1533.8, z:-192.6, yaw:0.9 },
};
export const MARKETS = {
  windlea: ['May', 'Leo'],
  cloverholm: ['Rose', 'Finn'],
  farsteps: ['Pearl', 'Kai'],
  rustwater: ['Kit', 'June'],
  northhem: ['Robin', 'Vera'],
  southhem: ['Dawn', 'Cole'],
  volcano: ['Ada', 'Max'],
  underwater: ['Nell', 'Sam'],
  space: ['Mina', 'Ray'],
  skyisland: ['Sofia', 'Ben'],
  hell: ['Eve','Sol'],
  galaxy: ['Lena', 'Eli'],
};
const idOf = (land,name) => land+'_'+name.toLowerCase();
export const MARKET_NAMES = Object.fromEntries(Object.entries(MARKETS)
  .flatMap(([land,names]) => names.map(name => [idOf(land,name), name])));

export function residents(land,places) {
  const {x,z} = places['port_'+land];
  return MARKETS[land].map((name,i) => {
    const side = i ? 1 : -1;
    return { id:idOf(land,name), name, x:x+side*5, z:z-3, yaw:-side*.95 };
  });
}
