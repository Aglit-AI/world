import {t} from '../../../i18n.js';
import {world,yaw} from './kashPlan.js';

// Fictional student by the east wall, away from the outward swing.
// https://whatnow.com/san-francisco/restaurants/kash-cafe-plans-debut-for-bancroft-way/
// https://berkeleyca.gov/sites/default/files/documents/2023-07-06_LPC_Item%2011_2480%20Bancroft_Combined%20for%20Packet.pdf
// https://www.bykashco.com/kashcafe
export function kashGuide(student){
  const [x,z]=world(-.81,15.03);
  student('Pilar',t('kash.guide.title','Study group host'),'meet',x,z,yaw-1.92,'#9b522e','ponytail',['backpack'],[
    t('kash.guide.table','Looking for a study spot? We share the long table under the copper lights.'),
    t('kash.guide.books','The Berkeley Book Store once filled the old building on this lot. Later it became Ned’s Bookstore.'),
    t('kash.guide.cafe','Cal graduate Kashish Juneja founded KASH. The space beyond the table doubles as a creative studio.')
  ],0,{ownDialogue:true,key:'kash2482'});
}
