import {credit as upsurgeCredit} from './artCredits.js';
const upsurgeMap='https://www1.wellesley.edu/sites/default/files/assets/departments/davismuseum/outdoor_sculpture_map_2025.pdf#page=2';
// Philadelphia centers from https://associationforpublicart.org/public-art-map/
// Catalogue sizes in metres. Clothespin spread, orientations, approach points,
// camera framing and details within each envelope are estimates, not survey data.
export const eastusArt={
  // Davis 2012.6. Fitted berm position, separate paved path station.
  'eastus-wellesley-upsurge':{
    model:'eastus',name:'Upsurge',artist:'Clement Meadmore',year:1989,yearEvent:'creation',
    material:'Aluminum with polyurethane paint',type:'sculpture',place:'Wellesley College · Davis Parking Facility',
    tags:['Diana Chapman Walsh Alumnae Hall','Davis Museum','2012.6','Meadmore','abstract sculpture','Massachusetts'],
    credits:[upsurgeCredit('clement-meadmore','sculptor',upsurgeMap),
      upsurgeCredit('lynn-dixon-johnston','donor',upsurgeMap),upsurgeCredit('robert-f-johnston','donor',upsurgeMap)],
    source:upsurgeMap,
    reference:'https://www.wellesley.edu/news/outdoor-sculptures-at-wellesley-invite-you-to-stop-and-contemplate',
    dimensionsSource:'https://www1.wellesley.edu/sites/default/files/assets/departments/davismuseum/news%20imgs/archive%20PDF/news_2012.pdf#page=9',
    hint:'Look across the grassy rise between the Davis garage and Alumnae Hall.',
    fact:'Follow a sharp edge from the grass up through the bend. From a few steps farther along the path, a broad black face narrows to a line. Clement Meadmore loved jazz, and he found a way to give a square beam a sense of swing.',
    center:[42.29516076,-71.30980659],view:[42.29524420,-71.30990240],pitch:-.17,
    height:6.096,width:3.9624,depth:2.4384,radius:2.14,clearance:0,
    inspectionFootprint:[2.64,4.23,0],pose:[[-7.89,2.1,-9.29],[0,3,0],44],
    status:'draft',trainingEligible:false
  },
  'eastus-clothespin':{
    model:'eastus', name:"Clothespin", artist:"Claes Oldenburg", year:1976,
    material:"Weathering steel, stainless steel and concrete", type:"sculpture", place:"Centre Square Plaza, Philadelphia",
    tags:["laundry","spring","bicentennial"], credits:[
      {id:'claes-oldenburg',name:"Claes Oldenburg",aliases:[],creator:true,role:"sculptor",
        source:'https://associationforpublicart.org/artwork/clothespin/'}
    ],
    source:'https://associationforpublicart.org/artwork/clothespin/',
    hint:"Look for the steel spring across from City Hall.",
    fact:"Claes Oldenburg compared the two halves of his giant clothespin to the couple locked in an embrace in Brancusi’s The Kiss.",
    center:[39.952408,-75.165585], view:[39.952444,-75.1654676], pitch:-0.43,
    height:13.72, width:4.5, radius:3, clearance:0, pose:[[7,4,21],[0,3.98,0],52]
  },
  'eastus-love':{
    model:'eastus', name:"LOVE", artist:"Robert Indiana", year:1976,
    material:"Painted aluminum on stainless steel", type:"sculpture", place:"John F. Kennedy Plaza, Philadelphia",
    tags:["letters","tilted","red"], credits:[
      {id:'robert-indiana',name:"Robert Indiana",aliases:[],creator:true,role:"sculptor",
        source:'https://associationforpublicart.org/artwork/love/'}
    ],
    source:'https://associationforpublicart.org/artwork/love/',
    hint:"Find the tilted O at the southeast end of LOVE Park.",
    fact:"Robert Indiana lent Philadelphia these four letters for the Bicentennial. The O had already traveled the country on a postage stamp.",
    center:[39.953896,-75.16534], view:[39.95379778,-75.16534], pitch:-0.04,
    height:3.96, width:2.44, radius:2, clearance:0, pose:[[2,1.8,6.8],[0,1.15,0],52]
  },
  'eastus-split-button':{
    model:'eastus', name:"Split Button", artist:"Claes Oldenburg and Coosje van Bruggen", year:1981,
    material:"Enameled aluminum", type:"sculpture", place:"Locust Walk, University of Pennsylvania, Philadelphia",
    tags:["white","sewing","holes"], credits:[
      {id:'claes-oldenburg',name:"Claes Oldenburg",aliases:[],creator:true,role:"sculptor",
        source:'https://associationforpublicart.org/artwork/split-button/'},
      {id:'coosje-van-bruggen',name:"Coosje van Bruggen",aliases:[],creator:true,role:"sculptor",
        source:'https://associationforpublicart.org/artwork/split-button/'}
    ],
    source:'https://associationforpublicart.org/artwork/split-button/',
    hint:"Look down in front of Van Pelt Library.",
    fact:"Claes Oldenburg and Coosje van Bruggen put a crack right between the sewing holes. The two halves tip up like the covers of an open book.",
    center:[39.952205,-75.19369], view:[39.95216,-75.1936783], pitch:0.20,
    height:1.22, width:4.88, radius:3, clearance:0, pose:[[2,3.8,6.8],[0,0.35,0],52]
  },
  'eastus-covenant':{
    model:'eastus', name:"Covenant", artist:"Alexander Liberman", year:1974,
    material:"Painted steel", type:"sculpture", place:"Locust Walk near 39th Street, University of Pennsylvania, Philadelphia",
    tags:["tubes","red","campus"], credits:[
      {id:'alexander-liberman',name:"Alexander Liberman",aliases:[],creator:true,role:"sculptor",
        source:'https://associationforpublicart.org/artwork/covenant/'}
    ],
    source:'https://associationforpublicart.org/artwork/covenant/',
    hint:"Follow Locust Walk west toward the high-rise dorms.",
    fact:"Alexander Liberman balanced more than 25 tons of red steel in this tangle. Walk past it and watch a long diagonal turn into a circle as you look down a tube.",
    center:[39.952738,-75.200612], view:[39.952729,-75.2004476], pitch:-0.34,
    height:13.72, width:20.42, radius:11, clearance:0, pose:[[26,5,10],[0,3.98,0],52]
  },
  'eastus-the-china-gate':{
    model:'eastus', name:"The China Gate", artist:"Sabrina Soong", year:1984,
    material:"Wood, glazed tile and stone", type:"sculpture", place:"10th and Arch Streets, Philadelphia",
    tags:["chinatown","dragon","roof"], credits:[
      {id:'sabrina-soong',name:"Sabrina Soong",aliases:[],creator:true,role:"architect",
        source:'https://associationforpublicart.org/artwork/the-china-gate/'}
    ],
    source:'https://associationforpublicart.org/artwork/the-china-gate/',
    hint:"Look up from the sidewalk on Tenth Street at Arch.",
    fact:"Sabrina Soong supervised the design of this 88-ton gateway. Look high for dragons and tiny roof animals, then down for flowers cut into stone.",
    center:[39.9537194,-75.15626515], view:[39.953861,-75.1561906],buildingFootprint:[10.36,3.05,-0.154], pitch:-0.37,
    height:12.7, width:10.36, radius:6, clearance:0, pose:[[4,3,21],[0,3.68,0],52]
  },
  'eastus-whispering-bells-a-tribute-to-crispus-attucks':{
    model:'eastus', name:"Whispering Bells: A Tribute to Crispus Attucks", artist:"Reginald Beauchamp", year:1976,
    material:"Brass bells in an open tower", type:"sculpture", place:"African American Museum in Philadelphia, Philadelphia",
    tags:["wind","colonies","sound"], credits:[
      {id:'reginald-beauchamp',name:"Reginald Beauchamp",aliases:[],creator:true,role:"sculptor",
        source:'https://associationforpublicart.org/artwork/whispering-bells-a-tribute-to-crispus-attucks/'}
    ],
    source:'https://associationforpublicart.org/artwork/whispering-bells-a-tribute-to-crispus-attucks/',
    hint:"Listen at the museum corner of Seventh and Arch.",
    fact:"Reginald Beauchamp gathered thirteen bells from ships, trains and fire engines. Without clappers, they whisper when the wind stirs the air inside.",
    center:[39.953114,-75.151642], view:[39.953105,-75.1517007], pitch:-0.25,
    height:6.1, width:2.29, radius:2, clearance:0, pose:[[3,2,10],[0,1.77,0],52]
  },
  'eastus-three-way-piece-number-1-points':{
    model:'eastus', name:"Three Way Piece Number 1: Points", artist:"Henry Moore", year:1964,
    material:"Bronze on black granite", type:"sculpture", place:"Benjamin Franklin Parkway between 16th and 17th Streets, Philadelphia",
    tags:["pebble","bronze","abstract"], credits:[
      {id:'henry-moore',name:"Henry Moore",aliases:[],creator:true,role:"sculptor",
        source:'https://associationforpublicart.org/artwork/three-way-piece-number-1-points/'}
    ],
    source:'https://associationforpublicart.org/artwork/three-way-piece-number-1-points/',
    hint:"Find the dark bronze on a low square slab along the Parkway.",
    fact:"Henry Moore kept a three-pointed pebble in his studio for years. Its one-ton bronze cousin seems ready to lumber away on three short legs.",
    center:[39.955568,-75.16681], view:[39.955559,-75.166763], pitch:0.12,
    height:2.31, width:2.26, radius:2, clearance:0, pose:[[2,1.4,4.3],[0,0.67,0],52]
  },
  'eastus-bolt-of-lightning-a-memorial-to-benjamin-franklin':{
    model:'eastus', name:"Bolt of Lightning… A Memorial to Benjamin Franklin", artist:"Isamu Noguchi", year:1984,
    material:"Stainless steel, painted steel and steel cables", type:"sculpture", place:"Monument Plaza, Benjamin Franklin Bridge, Philadelphia",
    tags:["kite","electricity","key"], credits:[
      {id:'isamu-noguchi',name:"Isamu Noguchi",aliases:[],creator:true,role:"sculptor",
        source:'https://associationforpublicart.org/artwork/bolt-of-lightning-a-memorial-to-benjamin-franklin/'}
    ],
    source:'https://associationforpublicart.org/artwork/bolt-of-lightning-a-memorial-to-benjamin-franklin/',
    hint:"Look east from Franklin Square toward the bridge. Stay on the park side of the traffic.",
    fact:"Isamu Noguchi drew his design in 1933. More than half a century passed before a steel bolt finally joined the kite to Franklin’s key.",
    center:[39.955449,-75.148764], view:[39.955314,-75.1496094], pitch:-0.18,
    height:30.91, width:9.75, radius:6, clearance:0, pose:[[-44,7,22],[0,8.96,0],52]
  },
  // NYC Parks Monuments 6rrm-vxj9 (active points), supplemented by the Public
  // Design Commission inventory 2pg3-gcaa for dates, credits and Alamo's point.
  // Alamo's 8 ft edges per https://en.wikipedia.org/wiki/Alamo_(sculpture)
  // Pivot and armillary pedestal heights estimated. Unisphere width excludes
  // the basin and orbit lines. Views, rotations and minor dimensions estimated.
  'eastus-alamo':{
    model:'eastus', name:"Alamo", artist:"Tony Rosenthal", year:1967,
    material:"Weathering steel", type:"sculpture", place:"Astor Place, Manhattan, New York",
    tags:["cube","black","spinning"], credits:[
      {id:'tony-rosenthal',name:"Tony Rosenthal",aliases:[],creator:true,role:"sculptor",
        source:'https://data.cityofnewyork.us/resource/2pg3-gcaa.json?title=Alamo'}
    ],
    source:'https://data.cityofnewyork.us/resource/2pg3-gcaa.json?title=Alamo',
    hint:"Find the black cube balanced on a corner at Astor Place.",
    fact:"Tony Rosenthal ran the axis of this eight-foot cube through two opposite corners. That lets a pedestrian turn a steel sculpture with a push.",
    center:[40.729889,-73.991027], view:[40.72988,-73.9910864], pitch:-0.11,
    height:4.53, width:3.99, radius:3, clearance:0, pose:[[4,2,7],[0,1.31,0],52]
  },
  'eastus-sutton-armillary':{
    model:'eastus', name:"Armillary Sphere", artist:"Albert Stewart and Ann Butter", year:1971,
    material:"Bronze and cast stone", type:"sculpture", place:"Sutton Place Park, Manhattan, New York",
    tags:["astronomy","sundial","equator"], credits:[
      {id:'albert-stewart',name:"Albert Stewart",aliases:[],creator:true,role:"sculptor",
        source:'https://data.cityofnewyork.us/resource/6rrm-vxj9.json?number=49'},
      {id:'ann-butter',name:"Ann Butter",aliases:[],creator:true,role:"architect",
        source:'https://data.cityofnewyork.us/resource/6rrm-vxj9.json?number=49'}
    ],
    source:'https://data.cityofnewyork.us/resource/6rrm-vxj9.json?number=49',
    hint:"Look for bronze circles above the East River at Sutton Place.",
    fact:"Albert Stewart fitted a sundial inside a little model of the sky. The whole bronze sphere is only two and a half feet across.",
    center:[40.755227,-73.962126], view:[40.755218,-73.9621498], pitch:0.32,
    height:1.8, width:0.762, radius:1, clearance:0, pose:[[1.3,1.45,2.8],[0,0.52,0],52]
  },
  'eastus-athens-doric':{
    model:'eastus', name:"Doric Columns", artist:"Anthony Frudakis and Stamatios P. Lykos", year:1996,
    material:"Granite", type:"sculpture", place:"Athens Square Park, Queens, New York",
    tags:["astoria","greek","fluted"], credits:[
      {id:'anthony-frudakis',name:"Anthony Frudakis",aliases:[],creator:true,role:"sculptor",
        source:'https://data.cityofnewyork.us/resource/6rrm-vxj9.json?number=1917'},
      {id:'stamatios-p-lykos',name:"Stamatios P. Lykos",aliases:[],creator:true,role:"architect",
        source:'https://data.cityofnewyork.us/resource/6rrm-vxj9.json?number=1917'}
    ],
    source:'https://data.cityofnewyork.us/resource/6rrm-vxj9.json?number=1917',
    hint:"Face the three columns from the sunken plaza in Astoria.",
    fact:"Anthony Frudakis and Stamatios P. Lykos bent the stone beam above these three Doric columns into an arc. Follow its shadow across the straight grooves.",
    center:[40.767784,-73.922274], view:[40.767712,-73.922274], pitch:-0.31,
    height:8.61, width:6.1, radius:4, clearance:0, pose:[[4,3,14],[0,2.50,0],52]
  },
  'eastus-unisphere':{
    model:'eastus', name:"Unisphere and Fountain", artist:"Gilmore D. Clarke", year:1964,
    material:"Stainless steel and granite", type:"sculpture and fountain", place:"Flushing Meadows Corona Park, Queens, New York",
    tags:["globe","orbit","worlds","fair"], credits:[
      {id:'gilmore-d-clarke',name:"Gilmore D. Clarke",aliases:[],creator:true,role:"landscape architect",
        source:'https://data.cityofnewyork.us/resource/6rrm-vxj9.json?number=1597'}
    ],
    source:'https://data.cityofnewyork.us/resource/6rrm-vxj9.json?number=1597',
    hint:"Approach the globe along the promenade west of the fountain.",
    fact:"Gilmore D. Clarke left the oceans open on his World’s Fair globe. From Queens you can look through the Atlantic and see the far side of the Earth.",
    // NY_NewYorkCity USGS laser points. In the frame of the municipal
    // pin, the globe's fitted center was 4.36 m east and 2.19 m south.
    // Retain the western promenade, which is outside the measured basin.
    survey:{source:'USGS 3DEP NY_NewYorkCity',radius:18.29,inliers:636,tolerance:.2,
      reference:[40.746411,-73.84512],offset:[4.36,2.19]},
    center:[40.7463913,-73.84506832], view:[40.746348,-73.8457259], pitch:-0.35,
    reference:'https://s-media.nyc.gov/agencies/lpc/lp/1925.pdf',
    dimensionsSource:'https://s-media.nyc.gov/agencies/lpc/lp/1925.pdf',
    height:42.67, width:36.58, radius:48, clearance:0, pose:[[-74,19,48],[0,27,0],49]
  },
}
