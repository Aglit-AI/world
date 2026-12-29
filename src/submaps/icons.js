// Same 16 × 16 glyphs in the rotating canvas and expanded SVG.
export const liftPath='M-6 -1H6V7H-6Z M0 -1V7 M-3 -3V-7 M-5 -5L-3 -7L-1 -5 M3 -7V-3 M1 -5L3 -3L5 -5'
export const stairPath='M-7 6H-3V2H1V-2H5V-6H7 M-7 0L-1 -6 M-5 -6H-1V-2'
export const floorIcons={stairs:stairPath,lift:liftPath,elevator:liftPath,
  restroom:'M-7 -4L-6 4L-4 -1L-2 4L-1 -4 M7 -3Q6 -4 4 -4Q1 -4 1 0Q1 4 4 4Q6 4 7 3',
  accessibleRestroom:'M-2 -6a1 1 0 1 1 2 0a1 1 0 1 1 -2 0 M-1 -4L0 1H4L6 5L7 4 M0 -2H3 M-3 -1A4 4 0 1 0 2 4',
  water:'M0 -7C-1 -4 -5 0 -5 2A5 5 0 0 0 5 2C5 0 1 -4 0 -7Z M-2 2Q-2 4 0 4',
  service:'M-3 -5a2 2 0 1 1 4 0a2 2 0 1 1 -4 0 M-5 1V0Q-5 -1 -3 -1H1Q3 -1 3 0V1 M-7 2H7 M-5 2V6H5V2'
}
// Never transfer accessibility from a nearby lift, computer or building.
export function markerKind(p){
  if(p.kind==='restroom'&&(p.accessible===true||p.wheelchair===true))return 'accessibleRestroom';
  return p.kind;
}
