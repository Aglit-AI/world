import {locale} from '../../../i18n.js';
import {games} from './gladeRelay.js';
export const say=(en,es)=>locale.startsWith('es')?es:en;
export const stations=[
 ['glade_roundnet','spikeball',-181,-96.3,'Spikeball','Spikeball','roundnet spike ball',4],
 ['glade_volley','volleyball',-162.8,-100.4,'Volleyball','Voleibol','volley ball',5],
 ['glade_ultimate','disc',-146,-109,'Ultimate Frisbee','Disco volador','flying disc',3]
].map(([id,role,x,z,name,es,tags,goal],i)=>({id,role,x,z,name,es,tags,goal,
 // Travel lands beside the net or a receiver, within reach of Join.
 loc:i===2?[games[i].lat,games[i].lon-7/87880]:[games[i].lat-(i?4:3.4)/111320,games[i].lon],label:say('Join ','Jugar ')+say(name,es)+' · Memorial Glade',
 hint:i===0?'Run to the gold path. Bump, set and spike down. Space or tap on the beat.':i===2?'Catch in the blue end zone. Stop to pass. Intercept orange throws.':'Drop back to set, rush the net to spike. Hit on gold '+goal+' times in a row.',
 hintEs:i===0?'Sigue el camino. Recibe, coloca y remata al ritmo.':i===2?'Atrapa en la zona azul. Párate para pasar. Intercepta los pases.':'Retrocede para colocar y corre a la red para rematar. Pulsa en dorado '+goal+' veces seguidas.'}));
