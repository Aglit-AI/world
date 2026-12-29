import {credit} from './artCredits.js'

// © OpenStreetMap contributors, ODbL. Way 695742276 v2, 2022-10-06.
// All 105 vertices in local east and south metres relative to node 52.
// https://www.openstreetmap.org/way/695742276
export const spine=[
  [24.575,-5.188],[23.691,-5.131],[23.249,-4.497],[22.984,-3.117],[22.454,-2.115],
  [21.835,-1.792],[21.128,-1.759],[20.509,-2.282],[20.155,-2.95],[19.713,-4.475],
  [19.094,-4.887],[18.476,-5.076],[17.857,-4.954],[17.326,-4.62],[17.15,-3.807],
  [17.503,-2.895],[17.768,-1.948],[17.945,-0.935],[17.857,-0.19],[17.15,0.356],
  [16.354,0.19],[15.558,-0.579],[14.586,-1.592],[13.437,-2.594],[12.73,-2.76],
  [11.757,-2.527],[11.315,-1.871],[11.315,-0.858],[11.669,0.401],[11.757,1.525],
  [11.669,2.827],[10.962,3.518],[9.901,3.273],[9.017,2.561],[8.486,1.436],
  [8.398,-1.057],[8.221,-2.994],[7.514,-3.919],[6.718,-4.141],[5.834,-4.063],
  [5.304,-3.15],[5.392,-1.859],[5.481,-0.869],[5.658,0.312],[5.216,0.957],
  [4.42,1.225],[3.536,0.913],[2.74,0.078],[2.298,-0.646],[1.591,-1.135],
  [0.972,-1.18],[0.265,-0.757],[0,0],[0.177,1.747],[0.265,3.24],
  [0,4.141],[-0.707,4.753],[-1.503,4.775],[-2.387,4.264],[-2.74,3.351],
  [-2.917,2.438],[-3.182,0.913],[-3.713,-0.323],[-4.332,-1.402],[-5.304,-1.614],
  [-6.188,-1.057],[-6.365,-0.055],[-5.746,1.592],[-5.127,2.861],[-5.481,3.874],
  [-6.276,4.186],[-7.16,3.874],[-8.221,3.24],[-9.547,2.282],[-10.608,1.948],
  [-11.315,2.816],[-11.669,4.007],[-11.492,5.299],[-11.846,6.946],[-12.111,7.847],
  [-12.906,8.004],[-13.79,7.581],[-14.586,6.734],[-16.619,3.24],[-17.592,2.55],
  [-18.918,2.705],[-19.36,3.284],[-19.713,4.186],[-19.36,5.254],[-18.299,7.269],
  [-18.564,8.538],[-19.625,9.596],[-20.862,9.339],[-21.835,8.616],[-22.012,7.391],
  [-22.188,6.067],[-22.896,5.087],[-23.78,5.009],[-24.398,5.688],[-24.575,6.623],
  [-24.752,7.513],[-25.106,8.538],[-25.99,8.705],[-26.697,8.026],[-28.465,7.135]
]
const source='https://anderson.stanford.edu/programs-exhibitions/second-sunday-at-home-11/'
export const stonebendArt={
  'stanford-goldsworthy-stone-river':{
    model:'stonebend',name:'Stone River',artist:'Andy Goldsworthy',year:2001,
    place:'Across Lomita Drive from Cantor Arts Center, Stanford University',
    material:'Sandstone',type:'sculpture',source,
    credits:[credit('andy-goldsworthy','sculptor',source)],
    tags:['Goldsworthy','Stanford','Lomita Drive','Cantor Arts Center','sandstone','Stanford Arts District'],
    reference:'https://quake06.stanford.edu/1-opportunity-and-rebirth',
    surveySource:'https://www.openstreetmap.org/way/695742276',
    survey:'OSM centerline, approximately 117 m. Published lengths differ (320 ft in Stanford earthquake history, 5430 in in the Anderson caption). The cross section follows the caption. End burial and grade estimated.',
    hint:'Cross Lomita Drive from the Cantor Arts Center and look low among the trees on the north side of Museum Way.',
    fact:'Follow the upright stones along the crest to where they disappear into the earth. Andy Goldsworthy used sandstone from Stanford buildings damaged in the earthquakes of 1906 and 1989. Look lower on the wall and you can see the same stone laid flat.',
    center:[37.4332692,-122.1692772],view:[37.4333222,-122.1692704],
    radius:29.5,clearance:0,height:.9271,pitch:-.17,
    inspectionDisks:spine.map(([x,z])=>[x,z,.84]),
    pose:[[6.5,5.6,-8.85],[-3.1,.39,1.56],54]
  }
}
