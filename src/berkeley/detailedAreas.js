import {projection} from '../worlds/earth/geography/projection.js';

// Approximate extents of finished, custom-built scenery and activities.
// Each polygon is an implicitly closed outer ring of [longitude, latitude].
// Berkeley coordinates follow the same metre frame as the authored geometry.
const campus=projection();
const berkeley=points=>points.map(([x,z])=>{
  const [lat,lon]=campus.coords(x,z);
  return [lon,lat];
});

export const detailedAreas=[
  // Authored footprint (© OpenStreetMap contributors, way 195245479),
  // court and planted edge only. College Avenue remains a shared walk.
  {id:'newman-hall',name:'Newman Hall – Holy Spirit Parish',polygons:[
    [
      [-122.2537379,37.8651979],[-122.2537695,37.8655614],[-122.253449,37.8655788],[-122.2534425,37.8655051],
      [-122.2531063,37.8655233],[-122.2531205,37.8656864],[-122.2529674,37.8656947],[-122.2529657,37.8656741],
      [-122.2529429,37.8656754],[-122.2529185,37.865395],[-122.2530739,37.8653866],[-122.2530762,37.8654127],
      [-122.2530883,37.865412],[-122.2530879,37.8654073],[-122.2532238,37.8653999],[-122.2532243,37.8654061],
      [-122.2532446,37.865405],[-122.2532477,37.8654406],[-122.2533329,37.865436],[-122.2533284,37.8653839],
      [-122.2534267,37.8653786],[-122.2534125,37.8652155]
    ],
    [
      [-122.25345221,37.86565067],[-122.25332734,37.86565745],[-122.25331466,37.865512],[-122.25343954,37.86550522]
    ],
    [
      [-122.25332856,37.86562569],[-122.25331131,37.86562663],[-122.25330308,37.86553226],[-122.25332034,37.86553132]
    ]
  ]},
  {id:'stanford-quad',name:'Stanford Main Quad and Memorial Church',polygons:[
    [[-122.17147,37.42757],[-122.16957,37.42814],[-122.16904,37.42739],
      [-122.16996,37.42711],[-122.17038,37.42672],[-122.17075,37.42684],[-122.171,37.42688]]
  ]},
  {id:'stanford-hoover',name:'Hoover Tower',polygons:[
    [[-122.167136,37.427821],[-122.166988,37.427790],[-122.166975,37.427829],
      [-122.166865,37.427806],[-122.166879,37.427767],[-122.166730,37.427735],
      [-122.166838,37.427413],[-122.167244,37.427499]]
  ]},
  {id:'stanford-shopping',name:'Stanford Shopping Center · Garden Walk',polygons:[
    [[-122.172475,37.442147],[-122.172283,37.442147],[-122.172181,37.442021],
      [-122.172181,37.441572],[-122.172396,37.441572],[-122.172396,37.441931],[-122.172475,37.441931]]
  ]},
  {id:'berkeley-glade',name:'Memorial Glade and Doe Library entrance',polygons:[
    berkeley([[-196,-110],[-178,-148],[-125,-151],[-98,-140],[-95,-97],
      [-126,-87],[-179,-87],[-196,-93]]),
    berkeley([[-193,-55],[-129,-71],[-111,-68],[-112,-57],[-189,-41]])
  ]},
  {id:'berkeley-campanile',name:'Sather Tower and Campanile steps',polygons:[
    berkeley([[-33,5],[-17,0],[-13,-18],[-8,-27],[7,-27],[16,8],[8,16],
      [-9,20],[-16,11],[-31,15]])
  ]},
  // Walk-through assemblies, limited to the actual authored portions.
  {id:'berkeley-hearst',name:'Hearst Mining Circle and Moore Lobby',polygons:[
    berkeley([[44.9,-228.1],[71.6,-235.8],[67,-251.3],[40.4,-243.6]]),
    berkeley([[65,-184],[76,-194],[91,-187],[85,-170],[69,-170]])
  ]},
  {id:'berkeley-wallace',name:'Valley Life Sciences Building · Wallace Atrium',polygons:[
    berkeley([[-392.6,24],[-390,23.2],[-380.8,53.4],[-383.4,54.2]]),
    berkeley([[-397.6,58.5],[-376.9,52.2],[-371.8,68.9],[-392.5,75.2]])
  ]},
  {id:'denon-interior',name:'Salle des États',polygons:[[[2.3364164,48.8602224],[2.3366729,48.8601606],[2.3365555,48.8599497],[2.3362991,48.8600115]]]},
  {id:'deep-time-interior',name:'Deep Time',polygons:[[[-77.0258211,38.8907874],[-77.0260981,38.8907857],[-77.0260997,38.8909474],[-77.0258227,38.8909491]]]},
  {id:'berkeley-sproul',name:'Sather Gate and Sproul Plaza',polygons:[
    berkeley([[-160,183],[-142,180],[-137,213],[-128,220],[-121,260],
      [-107,264],[-103,285],[-117,293],[-109,349],[-135,354],[-150,300],
      [-159,267],[-164,232],[-154,215]])
  ]}
];
