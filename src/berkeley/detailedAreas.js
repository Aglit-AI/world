import {projection} from './projection.js';

// Approximate extents of finished, custom-built scenery and activities.
// Each polygon is an implicitly closed outer ring of [longitude, latitude].
// Berkeley coordinates follow the same metre frame as the authored geometry.
const campus=projection();
const berkeley=points=>points.map(([x,z])=>{
  const [lat,lon]=campus.coords(x,z);
  return [lon,lat];
});

export const detailedAreas=[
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
  {id:'berkeley-sproul',name:'Sather Gate and Sproul Plaza',polygons:[
    berkeley([[-160,183],[-142,180],[-137,213],[-128,220],[-121,260],
      [-107,264],[-103,285],[-117,293],[-109,349],[-135,354],[-150,300],
      [-159,267],[-164,232],[-154,215]])
  ]}
];
