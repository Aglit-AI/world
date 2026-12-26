import {hub} from './hub.js';
import {morrill} from './morrill.js';
import {beardshear} from './beardshear.js';

export function ames(data,frame,key){
  beardshear(data,frame,key);
  morrill(data,frame,key);
  hub(data,frame,key);
}
