// Telegraph Avenue (Q7696225), Bancroft to Durant and Unit 3 public approaches.
// Use the street tile projection captured at load time, including on return travel.
import {apply as approach} from '../luckySurrounds/berkeley-unit-three.js';

export function apply(data,frame,key,i,j){
  if(i===2627 && j===6327 && data?.cells)approach(data,frame,i,j);
}
