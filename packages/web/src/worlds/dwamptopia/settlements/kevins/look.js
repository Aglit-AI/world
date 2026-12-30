// kevins/look.js: what a Kevin and a Tong look like (pet/look.js knows the choices). A Kevin is the slime everybody starts with.
// A Tong is smaller, green all through, wide awake and proud of it: he takes after the Creator.
import { DEFAULT_LOOK } from '../../../../pets/look.js';

export const LOOKS = [
  { ...DEFAULT_LOOK, name: 'Kevin', size: 0.9 },
  { ...DEFAULT_LOOK, name: 'Tong', body: '#6fd35c', mark: '#e6ffc4', pattern: 'belly', eyes: 'star', mouth: 'grin', cheeks: 'rosy', size: 0.8 },
];
