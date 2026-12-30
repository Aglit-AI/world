import {mountainViews} from './mountainViews.js';

// Original in-game installations and curated specimens, separate from
// mineral survey data. Offsets are metres east and north of Maps arrivals.
const works=[
  ['Mont Blanc','alpenglow','First Light','axe','#ee6246','A copper axe catches the first light above a coil of frozen rope.','ice quartz granite'],
  ['Matterhorn','four-faces','Four Faces','peak','#70dafa','Four ice blades echo the steep faces of the Matterhorn.','ice garnet quartz'],
  ['Mount Fuji','winter-sun','Winter Sun','sun','#f76243','A vermilion disk rises through a ring of frost above a dark stone base.','pumice basalt sulfur'],
  ['Denali','north-bearing','True North','compass','#65e4c6','A green needle floats inside a compass rim locked in ice.','ice granite garnet'],
  ['Mount Rainier','white-line','The White Line','rope','#fbad39','A loop of amber climbing rope traces a route across split blue ice.','ice basalt pumice'],
  ['Aoraki / Mount Cook','southern-star','Southern Star','star','#b9a1ff','A violet star hangs between two icy spires.','ice quartz feldspar'],
  ['Mount Everest','summit-pair','Last Ascent','pair','#f59a34','Two ice tools cross above a frost-covered coil of rope.','ice calcite quartz'],
  ['Kīlauea','fire-arch','Fire Arch','arch','#ff742e','An arch of basalt frames a suspended drop of glowing glass.','glassfiber peridot basalt'],
  ['Erta Ale','rift-bloom','Rift Bloom','bloom','#ffd52f','Golden crystal petals open around a dark volcanic core.','sulfur obsidian basalt'],
  ['Nyiragongo','ember-crown','Ember Crown','crown','#ff4930','A ring of black spires holds a red glass flame above the crater floor.','obsidian sulfur peridot']
];
export const summits=works.map(([place,key,name,design,color,fact,finds])=>{
  const [,,lat,lon,,,tags]=mountainViews.find(row=>row[0]===place);
  const offset=(east,north)=>[lat+north/111320,lon+east/(111320*Math.cos(lat*Math.PI/180))];
  const hot=tags.startsWith('lava ');
  const id='summit-'+key;
  const center=offset(2.05,1.35);
  const work={name,place,type:'sculpture',credits:[],center,view:[lat,lon],pitch:.19,
    pose:[[.7,1.45,2.8],[0,.77,0],46],trainingEligible:false,
    fact,hint:hot?'Look beside the lava pool.':'Look on the snowy ridge.'};
  const samples=finds.split(' ').map((material,i)=>{
    const [a,b]=offset(...[[-1.4,1.15],[-4.6,2.3],[4.8,.15]][i]);
    return {id:material,lat:a,lon:b,place,key:id+'-'+material};
  });
  return {id,work,design,color,samples,hot,lat,lon};
});
export const summitWorks=Object.fromEntries(summits.map(s=>[s.id,s.work]));
export const summitSamples=summits.flatMap(s=>s.samples);
