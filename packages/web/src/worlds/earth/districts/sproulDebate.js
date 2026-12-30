// A fictional study-space rally on the paved shoulder of Upper Sproul.
// Keep the Sather Gate spine and the east-west walk to the steps open.
// https://guides.lib.berkeley.edu/BancroftPoliticsProtestCollections/ucb
// https://life.berkeley.edu/library-crawl/
// https://guides.lib.berkeley.edu/sciences-newsletter/fall-2026
import {t} from '../../../i18n.js';

export function sproulDebate(student,routes){
  const place='Upper Sproul Plaza, UC Berkeley';
  function speaker(name,title,x,z,yaw,top,style,extra,base,height,skin,phase,lines){
    student(name,title,'meet',x,z,yaw,top,style,extra,lines,phase,
      {key:'sproul',place,base,height,skin,host:true,ownDialogue:true});
  }
  // Angled line facing the student union, with room to pass behind it.
  const rally=t('sproul.rally','Study space rally');
  speaker('Nessa',rally,-119.85,271.65,-1.22,'#167568','braid',[],'F',1.69,'#a45e42',1.7,[
    t('sproul.nessa.1','What do we want? Study space! When do we want it?'),
    t('sproul.nessa.2','After my shift ends at ten, actually. Can we keep a room open late on this side of campus?')
  ]);
  speaker('Idris',rally,-119.38,273.34,-1.58,'#183f78','curly',['glasses'],'M',1.81,'#744636',.1,[
    t('sproul.idris.1','On December 2, 1964, students held a sit-in inside Sproul Hall, right behind me.'),
    t('sproul.idris.2','The Free Speech Movement was challenging restrictions on political activity on campus. I think about that every time I come out here with a petition.'),
    t('sproul.idris.3','Ours is for more late-night study space. Want to hear both sides?')
  ]);
  speaker('Marisol',rally,-119.79,275.12,-1.88,'#aa433a','bun',[],'G',1.62,'#e0a16e',5.8,[
    t('sproul.marisol.1','My roommate made this sign from our last moving box. Flip it over and it still says KITCHEN.'),
    t('sproul.marisol.2','I want a quiet room and a room where we can study out loud. Ever tried rehearsing a presentation in a whisper?')
  ]);
  // Alternate gestures across the conversation. +Z is forward at yaw zero.
  const debate=t('sproul.debate','Sproul debate');
  const facing=Math.atan2(1.72,.43);
  speaker('Zoya',debate,-125.15,275.92,facing,'#874880','ponytail',['satchel'],'F',1.73,'#ba7853',3.55,[
    t('sproul.zoya.1','Pascal, why open a whole library at night? Could we try one room in the student union during finals?'),
    t('sproul.zoya.2','I’d put the money toward paying the people on the late shift first.')
  ]);
  speaker('Pascal',debate,-123.43,276.35,facing-Math.PI,'#a86a1e','messy',['backpack'],'M',1.76,'#efbe93',7.48,[
    t('sproul.pascal.1','One room, Zoya? My study group alone could fill it. What happens when every chair is taken?'),
    t('sproul.pascal.2','Okay, let’s try it. Count how many people get turned away, too. Otherwise a full room looks like a perfect score.')
  ]);
}
