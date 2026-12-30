// Assemble the building components defined in moffitt.js.
import * as T from 'three';
import {moffittExterior} from './moffitt.js';
export const {moffittGrade,moffittCuts,moffittShell,moffittDatum,moffittContact,installMoffitt,moffittContacts,moffittApproach,moffittFront}=moffittExterior(T);
