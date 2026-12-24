// Origin at the middle of each building, with arrivals in the south forecourt.
// The rendering and the climbing solver share these footprints. Each wing is
// [east, south, width, depth, height], or [east, south, radius, height] for a drum.
export const HALLS = [
  ['evans', 'Evans Hall', 'Mathematics · The missing proof', 680, -102, 33,
    [[0,0,29,16,32]]],
  ['pimentel', 'Pimentel Hall', 'Chemistry · The revolving stage', 790, -112, 40,
    [[0,0,12,10]]],
  ['soda', 'Soda Hall', 'Northside · Engineering studios', 638, -279, 29,
    [[0,-6,32,11,18],[-12,6,8,13,15],[12,6,8,13,15]]],
  ['dwinelle', 'Dwinelle Hall', 'Arts and humanities · The courtyard maze', 470, 92, 18,
    [[0,-10,36,8,13],[-14,2,8,16,11],[14,2,8,16,15],[-7,10,8,5,11],[7,10,8,5,15]]],
  ['wheeler', 'Wheeler Hall', 'Literature · The reading steps', 560, 70, 24,
    [[0,0,32,18,12]]],
  ['hearst', 'Hearst Memorial Mining Building', 'The mineral collection', 728, -277, 36,
    [[0,-2,32,17,15],[-12,8,8,5,12],[12,8,8,5,12]]],
].map(([key,name,subtitle,u,v,h,wings]) => ({ id:'q_'+key, name, subtitle, u, v, h, wings, r:31, fall:13 }));

export const FORECOURT = 23;
export const WALKS = [
  [[640,-96],[665,-79],[790,-89],[867,-82],[900,-70]],
  [[638,-256],[728,-254],[765,-249],[765,-88]],
  [[638,-256],[595,-205],[585,-105]],
  [[470,115],[560,93],[612,90]],
  [[470,115],[465,50],[465,-8]],
];
