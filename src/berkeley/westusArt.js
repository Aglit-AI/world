import {credit} from './artCredits.js';
const tonbiSource='https://www.seattlespheres.com/urban-arboretum/reinvent';
const petrosSource='https://seattlechannel.org/specials-and-shorts?videoid=x64955';
const elephantSource='https://www.seattle.gov/documents/Departments/Neighborhoods/HistoricPreservation/Landmarks/CurrentNominations/LPBCurrentNom_Elehant_sign.pdf';
// City of Seattle GIS Public Art Installations, in WGS84. Dimensions in
// comments transcribed from inventory. Component profiles, missing extents,
// bearings and approaches are estimates. Check on foot after tile integration.
// Black Sun uses the inventory date (installation followed in 1969).
export const westusArt={
  // Seattle FID 349, ESD00.074.01. Exterior grouping by the steps.
  // Two-foot module documented. Placement and relief estimated from photos.
  'westus-plaza-seat-cubes':{
    model:'westus',name:'Plaza Seat Cubes',year:1999,artist:'Elizabeth Conner',
    material:'Cast concrete',type:'integrated art',place:'West Precinct plaza, Seattle',
    tags:['810 Virginia Street','Belltown','Denny Triangle','West Police Precinct','ESD00.074.01','public seating'],
    credits:[credit('elizabeth-conner','designer','https://publicartarchive.org/art/Plaza-Seat-Cubes/38c872a1')],
    source:'https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/349',
    hint:'Look beside the steps facing Virginia Street, just up from Eighth Avenue.',
    fact:'That tiny staircase cut into the corner of a seat is my favorite detail. Elizabeth Conner used the two-foot squares of the plaza like a chessboard. Each concrete piece has a different way of catching the afternoon light.',
    center:[47.61597,-122.33652],view:[47.615945,-122.336479],pitch:-.29,
    width:3.048,depth:1.8288,estimatedHeight:.56,radius:1.8,clearance:0,
    inspectionFootprint:[3.048,1.8288,.84],pose:[[2.49,1.65,2.29],[0,.28,0],48],
    status:'draft',trainingEligible:false
  },
  // Amazon Urban Arboretum. Centers from © OpenStreetMap contributors
  // nodes 12039988692, 12056223204, 10653021266. Approaches estimated.
  'westus-tonbi':{
    model:'westus',name:'Tonbi',year:2019,artist:'Gerard Tsutakawa',
    material:'Bronze and water',type:'fountain',place:'Amazon re:Invent Plaza, Seattle',
    tags:['Amazon Spheres','7th Avenue','Lenora','Urban Arboretum','Tonbi Fountain'],
    credits:[credit('gerard-tsutakawa','sculptor',tonbiSource)],source:tonbiSource,
    hint:'Walk around the low pool across Seventh Avenue from the Spheres.',
    fact:'Look for the narrow gap between the bronze feet of Tonbi. Water falls through it into the pool. Follow the stepped edges upward and watch how the two sides overlap as you walk around the fountain.',
    center:[47.6164359,-122.3393048],view:[47.6164278,-122.3393900],pitch:-.11,
    width:8.2,depth:7.2,estimatedHeight:4.95,radius:5.46,clearance:0,
    inspectionFootprint:[8.2,7.2,-1.437],pose:[[-8.8,1.61,1.18],[0,2.13,0],49]
  },
  // The documented adjoining pair in the five-piece commission.
  // Nicole Kinsman photo, MolyReview 1/2020 p.7. One discovery for Petros.
  'westus-petros':{
    model:'westus',name:'Petros',year:2015,artist:'Julie Speidel',
    material:'Stainless steel',type:'sculpture',place:'Amazon Doppler Breezeway, Seattle',
    tags:['Amazon Spheres','Meeting Center','7th Avenue','6th Avenue','glacial erratics'],
    credits:[credit('julie-speidel','sculptor',petrosSource)],source:petrosSource,
    hint:'Follow the walkway between Doppler and the Meeting Center. Look for silver boulders beside the planting beds.',
    fact:'Julie Speidel looked to the boulders left behind by retreating ice for this five-part work. On this pair, compare the broad face of the taller sculpture with the sharp folds of its smaller companion. Both are stainless steel.',
    center:[47.615377,-122.3383582],view:[47.6153465,-122.3383223],pitch:.14,
    width:2.58,depth:2.1,estimatedHeight:1.98,radius:1.87,clearance:0,
    pose:[[3.36,1.56,3.92],[0,.82,0],46]
  },
  // Small cabinet, fabricated 1956 and installed here in December 2022.
  // City landmark nomination fig.18. Bearing from OSM way 1581579286.
  'westus-elephant-car-wash':{
    model:'westus',name:'Elephant Car Wash Sign',year:1956,artist:'Beatrice Haverfield',
    material:'Enamelled sheet metal and neon tubing',type:'installation',place:'Amazon Nitro Plaza, Seattle',
    tags:['Elephant Super Car Wash','Pink Elephant','7th Avenue','Blanchard Street','Amazon Spheres','neon sign'],
    credits:[credit('beatrice-haverfield','designer',elephantSource),credit('campbell-neon','manufacturer',elephantSource)],
    source:elephantSource,
    hint:'Look up at the corner of Seventh and Blanchard, just beyond the Spheres.',
    fact:'This pink elephant once advertised a car wash on Denny Way. The smaller of the two signs moved to this corner in 2022. Look for the spray from its trunk and the tiny word OPEN tucked between its feet.',
    center:[47.6167697,-122.3400612],view:[47.6167157,-122.3400945],pitch:-.38,
    width:3.1,depth:.305,estimatedHeight:5.68,radius:1.65,clearance:0,
    pose:[[-4.48,1.63,6.7],[0,3.14,0],49]
  },
  // Seattle Public Art FID 486 · estimated 2.74 m disc, excluding foot
  'westus-black-sun':{
    model:'westus',name:"Black Sun",year:1968,artist:"Isamu Noguchi",
    material:"Black granite",type:"sculpture",place:"Volunteer Park, Seattle",
    tags:["granite","ring","skyline","donut"],
    credits:[{"id":"isamu-noguchi","name":"Isamu Noguchi","aliases":[],"creator":true,"role":"sculptor","source":"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/486"}],
    source:"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/486",
    hint:"Look west across the reservoir through a hole in the stone.",
    fact:"Isamu Noguchi cut an opening in black granite that lets you put the Space Needle inside the sculpture just by moving your feet.",
    center:[47.6299373,-122.3151892],view:[47.629937,-122.315109],pitch:0.005,
    width:2.74,height:3.14,radius:2,clearance:0,pose:[[6.123,1.55,0],[0,0.9734,0],48]
  },
  // Seattle Public Art FID 31 · 60" x 360" x 84"
  'westus-cloud-haiku':{
    model:'westus',name:"cloud haiku",year:2011,artist:"Squeak Meisel",
    material:"Cast bronze, polyurethane enamel finish (white)",type:"sculpture",place:"Westlake, Seattle",
    tags:["pillows","clouds","bronze","white"],
    credits:[{"id":"squeak-meisel","name":"Squeak Meisel","aliases":[],"creator":true,"role":"sculptor","source":"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/31"}],
    source:"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/31",
    hint:"Look for bedding on the west side of the street.",
    fact:"Squeak Meisel gave four bronze pillows a coat of white enamel. Even the creases look soft enough to sleep on.",
    center:[47.6150549,-122.3379146],view:[47.615019,-122.337888],pitch:0.185666,
    width:9.14,height:1.52,radius:6,clearance:0,pose:[[5.722545,1.55,11.44509],[0,0.4712,0],48]
  },
  // Seattle Public Art FID 369 · 180 x 87 in. (457.2 x 221 cm)
  'westus-naramore-fountain':{
    model:'westus',name:"Naramore Fountain",year:1966,artist:"George Tsutakawa",
    material:"Bronze, concrete, aggregate",type:"fountain",place:"Freeway Park, Seattle",
    tags:["water","leaf","cascade","patina"],
    credits:[{"id":"george-tsutakawa","name":"George Tsutakawa","aliases":[],"creator":true,"role":"sculptor","source":"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/369"}],
    source:"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/369",
    hint:"Follow the falling water near Sixth and Seneca.",
    fact:"George Tsutakawa scalloped the bronze leaves so that one stream breaks into little curtains on its way down to the basin.",
    center:[47.60826,-122.33164],view:[47.608224,-122.3316],pitch:-0.136152,
    width:2.21,height:4.57,radius:2,clearance:0,pose:[[5.3469,1.9651,7.1292],[0,1.4167,0],48]
  },
  // Seattle Public Art FID 391 · Overall:  6"h x 50"w x 23"d.  Each buoy: 79"h x 24"w diam.
  'westus-bad-buoys':{
    model:'westus',name:"SURGE: Bad Buoys",year:2010,artist:"Benson Shaw",
    material:"Galvanized and stainless steel, resin, glass and acrylic",type:"sculpture",place:"Thornton Creek Water Quality Channel, Seattle",
    tags:["buoys","spires","orange","pond"],
    credits:[{"id":"benson-shaw","name":"Benson Shaw","aliases":[],"creator":true,"role":"sculptor","source":"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/391"}],
    source:"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/391",
    hint:"Count the orange floats in the sediment pond.",
    fact:"Benson Shaw gave each of five buoys a blue spire and five discs. Count just the orange discs as you follow the bend in the line.",
    center:[47.7017,-122.32541],view:[47.701646,-122.32541],pitch:0.098844,
    width:10,height:2.01,radius:6,clearance:0,pose:[[0,1.55,14],[0,0.6231,0],48]
  },
  // Seattle Public Art FID 361 · 14.5'H x 11'W x 11'D
  'westus-pillar-of-the-community':{
    model:'westus',name:"Pillar of the Community",year:2013,artist:"Brian Goldbloom",
    material:"Sierra White, Academy Black and Radiant Red granite",type:"sculpture",place:"Fire Station 30, Seattle",
    tags:["hose","column","granite","nozzle"],
    credits:[{"id":"brian-goldbloom","name":"Brian Goldbloom","aliases":[],"creator":true,"role":"sculptor","source":"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/361"}],
    source:"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/361",
    hint:"Find a fire hose standing at attention on Mount Baker Boulevard.",
    fact:"Brian Goldbloom turned a flexible fire hose into a classical column, carving its fittings from three colors of granite.",
    center:[47.57578,-122.29494],view:[47.575735,-122.294927],pitch:-0.119065,
    width:3.35,height:4.42,radius:2,clearance:0,pose:[[1.690325,1.9006,8.451625],[0,1.3702,0],48]
  },
  // Seattle Public Art FID 365 · 10' H x 14'  W x 4' D
  'westus-wind-and-water':{
    model:'westus',name:"Wind and Water",year:2014,artist:"Rob Ley",
    material:"Stainless steel tubes, stainless steel plate base",type:"sculpture",place:"Fire Station 20, Seattle",
    tags:["wave","tubes","steel","wind"],
    credits:[{"id":"rob-ley","name":"Rob Ley","aliases":[],"creator":true,"role":"sculptor","source":"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/365"}],
    source:"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/365",
    hint:"Look for a silver wave beside the fire station.",
    fact:"Rob Ley welded more than a hundred inch-wide steel tubes into a wave. Walk past and the spaces between the strands open and close.",
    center:[47.64495,-122.37588],view:[47.644941,-122.375813],pitch:0.014708,
    width:4.27,height:3.05,radius:3,clearance:0,pose:[[5.861911,1.55,1.172382],[0,0.9455,0],48]
  },
  // Seattle Public Art FID 427 · King: 120" x 42" x 42" Queen: 108" x 48" x 48"
  'westus-rainier-chess':{
    model:'westus',name:"The King and Queen of Rainier Beach",year:2016,artist:"Peter Reiquam",
    material:"Stainless steel and LED lighting",type:"sculpture",place:"Rainier Beach, Seattle",
    tags:["chess","king","queen","clubs"],
    credits:[{"id":"peter-reiquam","name":"Peter Reiquam","aliases":[],"creator":true,"role":"sculptor","source":"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/427"}],
    source:"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/427",
    hint:"Look for two chess pieces taller than their players.",
    fact:"Peter Reiquam’s queen is shorter than his king but wider at the crown. The pair honors Detective Cookie Bouldin’s neighborhood chess clubs.",
    center:[47.52014,-122.27006],view:[47.520113,-122.2701],pitch:0.017676,
    width:3.6,height:3.05,radius:2,clearance:0,pose:[[-4.205518,1.55,4.205518],[0,0.9455,0],48]
  },
  // Seattle Public Art FID 644 · 11' X 17' 6" X 1' 6"
  'westus-dreamboats':{
    model:'westus',name:"Dreamboats",year:1997,artist:"Linda Beaumont, Stuart Keeler, Michael Machnic",
    material:"Fiberglass, steel, mosaic, slate and stained concrete",type:"sculpture",place:"Eastlake Avenue East, Seattle",
    tags:["kayak","oars","mosaic","boat"],
    credits:[{"id":"linda-beaumont","name":"Linda Beaumont","aliases":[],"creator":true,"role":"sculptor","source":"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/644"},{"id":"stuart-keeler","name":"Stuart Keeler","aliases":[],"creator":true,"role":"sculptor","source":"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/644"},{"id":"michael-machnic","name":"Michael Machnic","aliases":[],"creator":true,"role":"sculptor","source":"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/644"}],
    source:"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/644",
    hint:"Look up for a capsized boat on the west side of Eastlake.",
    fact:"Linda Beaumont, Stuart Keeler and Michael Machnic put a kayak overhead with its keel to the sky. Even the paddles came ashore with it.",
    center:[47.6401029,-122.3260118],view:[47.640085,-122.325985],pitch:-0.02651,
    width:5.33,height:3.35,radius:3,clearance:0,pose:[[5.276431,1.55,5.276431],[0,1.0385,0],48]
  },
  // Seattle Public Art FID 74 · 15' h x 75' w x 60' d overall
  'westus-quarry-rings':{
    model:'westus',name:"Quarry Rings",year:2010,artist:"Adam Kuby",
    material:"Steel, stone, plastic, recycled plastic",type:"installation",place:"Thomas C. Wales Park, Seattle",
    tags:["gabion","bats","nests","rock","rings"],
    credits:[{"id":"adam-kuby","name":"Adam Kuby","aliases":[],"creator":true,"role":"sculptor","source":"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/74"}],
    source:"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/74",
    hint:"Look between the raised stone circles in the old quarry.",
    fact:"Adam Kuby left room for tenants in the steel cages. The gaps among the rocks offer birds and bats places to nest or roost.",
    center:[47.640418,-122.345098],view:[47.640382,-122.345098],pitch:-0.169605,
    width:30,height:4.57,radius:17,clearance:0,pose:[[0,1.9651,42],[0,1.4167,0],48]
  },
  // Seattle Public Art FID 364 · 192"h x 88"w x 76"d
  'westus-bamboo-luminous':{
    model:'westus',name:"bamboo, luminous",year:2008,artist:"Jacqueline Metz, Nancy Chew",
    material:"Colored resin, steel and LEDs",type:"sculpture",place:"Fire Station 10, Seattle",
    tags:["bamboo","lights","yellow","green"],
    credits:[{"id":"jacqueline-metz","name":"Jacqueline Metz","aliases":[],"creator":true,"role":"sculptor","source":"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/364"},{"id":"nancy-chew","name":"Nancy Chew","aliases":[],"creator":true,"role":"sculptor","source":"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/364"}],
    source:"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/364",
    hint:"Look for seven glowing shoots on Fifth Avenue South.",
    fact:"Jacqueline Metz and Nancy Chew made bamboo that shines from the inside. Steel feet anchor seven yellow-green resin shoots.",
    center:[47.60118,-122.32789],view:[47.601171,-122.327837],pitch:-0.200979,
    width:2.24,height:4.88,radius:2,clearance:0,pose:[[9.231876,2.0984,2.307969],[0,1.5128,0],48]
  },
  // Seattle Public Art FID 354 · 102" x 48" x 48"
  'westus-rainier-fire-tower':{
    model:'westus',name:"Fire Tower (Rainier Valley)",year:2010,artist:"Wayne Chabre",
    material:"Silicon bronze, 304 stainless steel, resin",type:"sculpture",place:"Fire Station 28, Seattle",
    tags:["fire","relief","bronze","waterfront"],
    credits:[{"id":"wayne-chabre","name":"Wayne Chabre","aliases":[],"creator":true,"role":"sculptor","source":"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/354"}],
    source:"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/354",
    hint:"Circle the little tower outside the Rainier Valley fire station.",
    fact:"Wayne Chabre fit four histories onto a single tower. Turn a corner and the Great Fire gives way to another chapter of Seattle’s firefighting past.",
    center:[47.54845,-122.27661],view:[47.548441,-122.27657],pitch:0.096152,
    width:1.22,height:2.59,radius:1,clearance:0,pose:[[4.791325,1.55,1.597108],[0,0.8029,0],48]
  },
  // Seattle Public Art FID 3 · Birdhouses:  each at 16"h x 16"w x 108".  Treeforms:  #1: 19"h x 24" x 20" #2: 19"h x 16" x 42".
  'westus-perch':{
    model:'westus',name:"Perch",year:2006,artist:"Linda Wysong",
    material:"Hammered copper, granite, stainless steel and pipe",type:"sculpture",place:"Northgate Community Center, Seattle",
    tags:["birds","copper","tree","granite"],
    credits:[{"id":"linda-wysong","name":"Linda Wysong","aliases":[],"creator":true,"role":"sculptor","source":"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/3"}],
    source:"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/3",
    hint:"Follow the path along the slope south of the community center.",
    fact:"Linda Wysong put three little copper houses high on bent pipes. The two tree forms below them barely reach a grown visitor’s knee.",
    center:[47.7050124,-122.3225463],view:[47.704976,-122.322533],pitch:0.055725,
    width:6,height:2.74,radius:4,clearance:0,pose:[[2.037299,1.55,8.149197],[0,0.8494,0],48]
  },
  // Seattle Public Art FID 732 · 16'h x 8'w
  'westus-periscope-tree':{
    model:'westus',name:"Periscope Tree",year:2004,artist:"Donald Fels",
    material:"Galvanized sheet steel, pattern cut and welded",type:"sculpture",place:"Courtland Place Hillclimb, Seattle",
    tags:["mirror","hydra","steel","branches"],
    credits:[{"id":"donald-fels","name":"Donald Fels","aliases":[],"creator":true,"role":"sculptor","source":"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/732"}],
    source:"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/732",
    hint:"Find the metal tree at the hillclimb.",
    fact:"Donald Fels gave this tree a way to see over your head. A periscope inside the branching steel turns through a full circle.",
    center:[47.5698048,-122.2863222],view:[47.569805,-122.286269],pitch:-0.206992,
    width:2.44,height:4.88,radius:2,clearance:0,pose:[[9.516,2.0984,0],[0,1.5128,0],48]
  },
  // Seattle Public Art FID 328 · 144" x 96" x 48"
  'westus-lightbulb-benches':{
    model:'westus',name:"Lightbulb Benches",year:2003,artist:"Ries Niemi",
    material:"Stainless steel",type:"sculpture",place:"Creston Nelson Substation, Seattle",
    tags:["bulb","seating","electric","filament"],
    credits:[{"id":"ries-niemi","name":"Ries Niemi","aliases":[],"creator":true,"role":"sculptor","source":"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/328"}],
    source:"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/328",
    hint:"Look for a place to sit beneath a giant bulb.",
    fact:"Ries Niemi made the bulb double as a seat back. From the side, the stainless steel globe looks sliced in half.",
    center:[47.50687,-122.26736],view:[47.506834,-122.267347],pitch:-0.055725,
    width:2.44,height:3.66,radius:2,clearance:0,pose:[[1.730977,1.5738,6.923907],[0,1.1346,0],48]
  },
  // Seattle Public Art FID 371 · 9' to 17' H
  'westus-moon-gates':{
    model:'westus',name:"Moon Gates",year:1999,artist:"Doris Chase",
    material:"Bronze",type:"sculpture",place:"Seattle Center, Broad Street Green, Seattle",
    tags:["bronze","portals","oval","diamond"],
    credits:[{"id":"doris-chase","name":"Doris Chase","aliases":[],"creator":true,"role":"sculptor","source":"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/371"}],
    source:"https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/PublicArt2/FeatureServer/0/371",
    hint:"Look for circles cut through two different silhouettes on Broad Street Green.",
    fact:"Doris Chase pierced a rounded form and a slanting four-sided one with circles. The third bronze turns the curve inward like a cupped hand.",
    center:[47.62003,-122.3489],view:[47.619967,-122.3489],pitch:-0.140497,
    width:12,height:5.18,radius:7,clearance:0,pose:[[0,2.2274,16.8],[0,1.6058,0],48]
  },
};
