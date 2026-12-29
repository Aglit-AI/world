import {credit} from './artCredits.js';
// Cantor Arts Center 1985.86. Bronze dimensions in Recasting Rodin, p.2.
// Mapped garden installation, OpenFreeMap 20261227, z14 2631/6352.
const source='https://museum.stanford.edu/sites/default/files/2020-06/Cantor_learning-guide-rodin-final.pdf#page=2'
export const stanfordrodinArt={
  'stanfordrodin-5758204515':{
    name:'The Gates of Hell',artist:'Auguste Rodin',type:'sculpture',material:'Bronze',
    place:'B. Gerald Cantor Rodin Sculpture Garden, Stanford University',
    tags:['La Porte de l’Enfer','La puerta del infierno','Cantor Arts Center','The Three Shades','The Thinker','Dante','Stanford'],
    credits:[credit('auguste-rodin','sculptor',source)],
    source,reference:'https://news.stanford.edu/stories/2018/08/learning-en-plein-air',
    hint:'Look for three bowed heads above the bronze doors in the garden south of the museum.',
    fact:'Three heads meet above the doors. Auguste Rodin turned three casts of the same figure to make this group. Below them sits The Thinker, looking down at a scene inspired by Dante’s Inferno. Rodin kept changing the composition for decades. The complete bronze was first cast after his death.',
    mapPoint:'https://www.openstreetmap.org/node/5758204515',
    center:[37.43249435,-122.17079580],view:[37.432444,-122.1708126],pitch:-.26,
    model:'stanfordrodin',height:6.369,width:4.013,radius:3.18,clearance:0,
    inspectionFootprint:[6.36,1.34,-.259],pose:[[-2.61,3.16,9.08],[0,3.16,0],43],
    survey:'Published 6.369 × 4.013 × .848 m bronze. Interpretive relief. Backing, garden edges, facing and view estimated.',
    status:'draft',trainingEligible:false
  }
}
