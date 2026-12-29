// Singapore. WGS84 centers from the cited site descriptions and inventory
// https://en.wikipedia.org/wiki/List_of_public_art_in_Singapore
// Address pins repeated across a collection are adjusted by site. All centers,
// pedestrian approaches, yaw and camera poses are estimates pending field review.
// Dimensions are modeled width x height in metres unless marked as published.
export const straitsArt={
  // 3.8 x 3.8 m published height
  'straits-moongate':{
    model:'straits',name:"Moongate",artist:"Chong Fah Cheong",
    material:"Bronze",type:"sculpture",place:"Active Garden, Gardens by the Bay, Singapore",
    tags:["portal","time capsule","ring"],credits:[{"id":"chong-fah-cheong","name":"Chong Fah Cheong","aliases":[],"creator":true,"role":"sculptor","source":"https://www.gardensbythebay.com.sg/en/things-to-do/attractions/art-sculptures.html"}],
    source:"https://www.gardensbythebay.com.sg/en/things-to-do/attractions/art-sculptures.html",
    width:3.8,height:3.8,
    survey:"Model envelope 3.8 x 3.8 m published height. Coordinate, bearing and approach approximate.",
    hint:"Frame the waterfront through a bronze circle in the Active Garden.",
    fact:"Chong Fah Cheong kept the outer rim almost perfectly round. Inside, bronze curls like a tongue of flame or a dune shifting in the wind.",
    center:[1.284589,103.864657],view:[1.28464,103.864708],pitch:0.037982,
    radius:2.052,clearance:0,pose:[[5.656854,2.204,-5.656854],[0,1.102,0],46]
  },
  // 9 x 3 m published length and height
  'straits-planet':{
    model:'straits',name:"Planet",artist:"Marc Quinn",year:2008,
    material:"Painted bronze and steel",type:"sculpture",place:"The Meadow, Gardens by the Bay, Singapore",
    tags:["infant","balance","white"],credits:[{"id":"marc-quinn","name":"Marc Quinn","aliases":[],"creator":true,"role":"sculptor","source":"https://www.gardensbythebay.com.sg/en/things-to-do/attractions/art-sculptures.html"}],
    source:"https://www.gardensbythebay.com.sg/en/things-to-do/attractions/art-sculptures.html",
    width:9.0,height:3.0,
    survey:"Model envelope 9 x 3 m published length and height. Coordinate, bearing and approach approximate.",
    hint:"Find the white infant floating beside the Meadow.",
    fact:"Marc Quinn modelled Planet on his son Lucas. Follow the seven-tonne baby down to the single right hand that carries the weight.",
    center:[1.2794415,103.862139],view:[1.279543,103.862081],pitch:0.018459,
    radius:4.86,clearance:0,pose:[[-6.5,1.74,-11.25833],[0,0.87,0],46]
  },
  // 3.7 x 2.25 m
  'straits-bull':{
    model:'straits',name:"Magnificent Bull",artist:"Walter Matia",
    material:"Bronze",type:"sculpture",place:"Golden Garden, Gardens by the Bay, Singapore",
    tags:["bull","horns","arrival square"],credits:[{"id":"walter-matia","name":"Walter Matia","aliases":[],"creator":true,"role":"sculptor","source":"https://www.gardensbythebay.com.sg/en/things-to-do/attractions/art-sculptures.html"}],
    source:"https://www.gardensbythebay.com.sg/en/things-to-do/attractions/art-sculptures.html",
    width:3.7,estimatedHeight:2.25,
    survey:"Model envelope 3.7 x 2.25 m. Coordinate, bearing and approach approximate.",
    hint:"Look for lowered horns at the Golden Garden arrival square.",
    fact:"Walter Matia leaves daylight between the bull’s powerful legs. Those gaps make the weight of the high shoulder seem to pitch forward.",
    center:[1.2824142,103.8658159],view:[1.282424,103.865763],pitch:0.087278,
    radius:1.998,clearance:0,pose:[[-5.908847,1.65,-1.041889],[0,0.6525,0],41]
  },
  // 13 x 5 m pair, published 5 x 6 m per rider
  'straits-riders':{
    model:'straits',name:"Dragonfly Riders",artist:"Elsie Yu",
    material:"Stainless steel and art glass",type:"sculpture",place:"Dragonfly Lake, Gardens by the Bay, Singapore",
    tags:["insects","glass","children"],credits:[{"id":"elsie-yu","name":"Elsie Yu","aliases":[],"creator":true,"role":"sculptor","source":"https://www.gardensbythebay.com.sg/en/things-to-do/attractions/art-sculptures.html"}],
    source:"https://www.gardensbythebay.com.sg/en/things-to-do/attractions/art-sculptures.html",
    width:13.0,estimatedHeight:5.0,
    survey:"Model envelope 13 x 5 m pair, published 5 x 6 m per rider. Coordinate, bearing and approach approximate.",
    hint:"Look out from the Dragonfly Lake walk for two pairs of shining eyes.",
    fact:"Elsie Yu gave one dragonfly red eyes and the other blue. Flecks of gold are suspended inside the mouth-blown glass.",
    center:[1.2824776,103.8624254],view:[1.282463,103.862255],pitch:0.02105,
    radius:7.02,clearance:0,pose:[[-18.927699,2.9,1.655959],[0,1.45,0],45]
  },
  // 12 x 5.8 m
  'straits-kingfishers':{
    model:'straits',name:"Trio of Kingfishers",artist:"Eng Siak Loy",
    material:"Stainless steel",type:"sculpture",place:"Kingfisher Lake, Gardens by the Bay, Singapore",
    tags:["birds","feathers","water"],credits:[{"id":"eng-siak-loy","name":"Eng Siak Loy","aliases":[],"creator":true,"role":"sculptor","source":"https://www.gardensbythebay.com.sg/en/things-to-do/attractions/art-sculptures.html"}],
    source:"https://www.gardensbythebay.com.sg/en/things-to-do/attractions/art-sculptures.html",
    width:12.0,estimatedHeight:5.8,
    survey:"Model envelope 12 x 5.8 m. Coordinate, bearing and approach approximate.",
    hint:"Scan Kingfisher Lake for the one bird with its wings open.",
    fact:"Eng Siak Loy sets two kingfishers on perches and catches the third in flight. Each overlapping metal feather picks up a different sliver of sky.",
    center:[1.27695,103.86458],view:[1.276992,103.864736],pitch:0.025772,
    radius:6.48,clearance:0,pose:[[17.386665,3.364,-4.658743],[0,1.682,0],44]
  },
  // 9 x 3 m published range 1.5–3 m, pond estimate
  'straits-blooms':{
    model:'straits',name:"Perpetual Blooms",artist:"Han Sai Por",year:2022,
    material:"Stainless steel",type:"sculpture",place:"Serene Garden, Gardens by the Bay, Singapore",
    tags:["flowers","pond","dragonflies"],credits:[{"id":"han-sai-por","name":"Han Sai Por","aliases":[],"creator":true,"role":"sculptor","source":"https://www.gardensbythebay.com.sg/en/things-to-do/attractions/art-sculptures.html"}],
    source:"https://www.gardensbythebay.com.sg/en/things-to-do/attractions/art-sculptures.html",
    width:9.0,estimatedHeight:3.0,
    survey:"Model envelope 9 x 3 m published range 1.5–3 m, pond estimate. Coordinate, bearing and approach approximate.",
    hint:"Look across the Serene Garden pond for silver petals.",
    fact:"Han Sai Por slipped two dragonflies among twelve polished blooms. The colours inside the petals change whenever a cloud crosses the pond.",
    center:[1.27773,103.86339],view:[1.277811,103.863447],pitch:0.021815,
    radius:4.86,clearance:0,pose:[[6.309341,1.74,-9.010672],[0,0.87,0],53]
  },
  // 4 x 4.3 m
  'straits-fiore':{
    model:'straits',name:"Fiore",artist:"Manolo Valdés",
    material:"Cast iron",type:"sculpture",place:"The Meadow, Gardens by the Bay, Singapore",
    tags:["flowers","head","iron"],credits:[{"id":"manolo-valdes","name":"Manolo Valdés","aliases":[],"creator":true,"role":"sculptor","source":"https://www.gardensbythebay.com.sg/en/things-to-do/attractions/art-sculptures.html"}],
    source:"https://www.gardensbythebay.com.sg/en/things-to-do/attractions/art-sculptures.html",
    width:4.0,estimatedHeight:4.3,
    survey:"Model envelope 4 x 4.3 m. Coordinate, bearing and approach approximate.",
    hint:"Across from Planet, look for a face beneath a canopy of iron.",
    fact:"Manolo Valdés lets rust supply the colour of Fiore. Its headdress spills out like a Matisse still life that has outgrown its frame.",
    center:[1.27953,103.86226],view:[1.279553,103.862211],pitch:0.057271,
    radius:2.16,clearance:0,pose:[[-5.437847,2.494,-2.53571],[0,1.247,0],56]
  },
  // 3.6 x 4.15 m
  'straits-seashell':{
    model:'straits',name:"The Seashell",artist:"Manolo Valdés",
    material:"Bronze on iron",type:"sculpture",place:"Waterfront Promenade, Gardens by the Bay, Singapore",
    tags:["shell","portrait","spiral"],credits:[{"id":"manolo-valdes","name":"Manolo Valdés","aliases":[],"creator":true,"role":"sculptor","source":"https://www.gardensbythebay.com.sg/en/things-to-do/attractions/art-sculptures.html"}],
    source:"https://www.gardensbythebay.com.sg/en/things-to-do/attractions/art-sculptures.html",
    width:3.6,estimatedHeight:4.15,
    survey:"Model envelope 3.6 x 4.15 m. Coordinate, bearing and approach approximate.",
    hint:"Look for a bronze profile under a sweeping shell along the waterfront.",
    fact:"The face in Manolo Valdés’s Seashell is almost blank. The ridges above it catch enough light to draw the eye away from the sitter.",
    center:[1.28456,103.86561],view:[1.284621,103.865626],pitch:0.047393,
    radius:1.944,clearance:0,pose:[[1.811733,2.407,-6.761481],[0,1.2035,0],55]
  },
  // 3.6 x 0.61 m
  'straits-rea':{
    model:'straits',name:"Love The Philippine Crocodile",artist:"Gillie and Marc",
    material:"Bronze",type:"sculpture",place:"Kingfisher Lake, Gardens by the Bay, Singapore",
    tags:["rea","reptile","scutes"],credits:[{"id":"gillie-and-marc","name":"Gillie and Marc","aliases":[],"creator":true,"role":"sculptor","source":"https://www.gardensbythebay.com.sg/en/things-to-do/attractions/art-sculptures.html"}],
    source:"https://www.gardensbythebay.com.sg/en/things-to-do/attractions/art-sculptures.html",
    width:3.6,estimatedHeight:0.61,
    survey:"Model envelope 3.6 x 0.61 m. Coordinate, bearing and approach approximate.",
    hint:"Follow the ridged bronze tail near Kingfisher Lake.",
    fact:"Gillie and Marc portrayed a seven-year-old crocodile called Rea. Before she settled here, she was part of a 192-metre procession of endangered animals.",
    center:[1.27718,103.8649],view:[1.277174,103.864943],pitch:0.273202,
    radius:1.944,clearance:0,pose:[[4.753287,1.65,0.668031],[0,0.1769,0],49]
  },
  // 3.5 x 1.51 m
  'straits-hibo':{
    model:'straits',name:"Love The Hippopotamus",artist:"Gillie and Marc",
    material:"Bronze",type:"sculpture",place:"Bayfront Plaza, Gardens by the Bay, Singapore",
    tags:["hippo","hibo","wildlife"],credits:[{"id":"gillie-and-marc","name":"Gillie and Marc","aliases":[],"creator":true,"role":"sculptor","source":"https://www.gardensbythebay.com.sg/en/things-to-do/attractions/art-sculptures.html"}],
    source:"https://www.gardensbythebay.com.sg/en/things-to-do/attractions/art-sculptures.html",
    width:3.5,estimatedHeight:1.51,
    survey:"Model envelope 3.5 x 1.51 m. Coordinate, bearing and approach approximate.",
    hint:"Look near the SG50 Lattice for a broad muzzle at hand height.",
    fact:"Hibo was nine when Gillie and Marc portrayed her. Her eyes, ears and nostrils sit high enough to peek above water while the rest of a hippo stays submerged.",
    center:[1.28183,103.85966],view:[1.281857,103.859622],pitch:0.170445,
    radius:1.89,clearance:0,pose:[[-4.259591,1.65,-2.982597],[0,0.4379,0],44]
  },
  // 4 x 3 m published height
  'straits-genestream':{
    model:'straits',name:"Genestreaming Journey Sculpture",artist:"Genestreaming Sculptures Initiative & Art of Nature School",year:2025,
    material:"Printed aluminium and stainless steel",type:"sculpture",place:"Bayfront Plaza, Gardens by the Bay, Singapore",
    tags:["evolution","petals","Gondwana"],credits:[{"id":"genestreaming-sculptures-initiative","name":"Genestreaming Sculptures Initiative","aliases":[],"creator":true,"role":"sculptor","source":"https://www.gardensbythebay.com.sg/en/things-to-do/attractions/art-sculptures.html"},{"id":"art-of-nature-school","name":"Art of Nature School","aliases":[],"creator":true,"role":"sculptor","source":"https://www.gardensbythebay.com.sg/en/things-to-do/attractions/art-sculptures.html"}],
    source:"https://www.gardensbythebay.com.sg/en/things-to-do/attractions/art-sculptures.html",
    width:4.0,height:3.0,
    survey:"Model envelope 4 x 3 m published height. Coordinate, bearing and approach approximate.",
    hint:"Look down between the open petals in Bayfront Plaza.",
    fact:"The Genestreaming Sculptures Initiative and Art of Nature School turned an evolutionary tree into a flower. Coloured lines underfoot follow its branches back to Gondwana.",
    center:[1.28165,103.85942],view:[1.281697,103.859447],pitch:0.039979,
    radius:2.16,clearance:0,pose:[[3,1.74,-5.196152],[0,0.87,0],48]
  },
  // 6 x 8.6 m NHB pin, estimated envelope.
  'straits-merlion':{
    model:'straits',name:"The Merlion",artist:"Lim Nang Seng",year:1972,
    material:"Cement, porcelain plates and red teacups",type:"sculpture",place:"Merlion Park, Singapore",
    tags:["lion","fish","fountain"],credits:[{"id":"lim-nang-seng","name":"Lim Nang Seng","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/public-art-walking-trail/the-merlion"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/landmarks/public-art-walking-trail/the-merlion",
    width:6.0,estimatedHeight:8.6,
    survey:"Model envelope 6 x 8.6 m NHB pin, estimated envelope. Coordinate, bearing and approach approximate.",
    hint:"Approach from the viewing pier and look up at the eyes.",
    fact:"Lim Nang Seng used red teacups for the Merlion’s eyes. Below its mane the lion turns into a fish, recalling the settlement that grew around the water.",
    center:[1.286753,103.854478],view:[1.286867,103.854562],pitch:-.17,
    radius:3.24,clearance:0,pose:[[9.35,3.2,-12.61],[0,2.494,0],48]
  },
  // 8 x 2.2 m NHB pin, estimated envelope.
  'straits-hours':{
    model:'straits',name:"24 Hours in Singapore",artist:"Baet Yeok Kuan",year:2015,
    material:"Stainless steel",type:"sculpture",place:"Asian Civilisations Museum lawn, Singapore",
    tags:["sound","orbs","time capsule"],credits:[{"id":"baet-yeok-kuan","name":"Baet Yeok Kuan","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/civic-district-public-art-trail/24-hours-in-singapore"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/landmarks/civic-district-public-art-trail/24-hours-in-singapore",
    width:8.0,estimatedHeight:2.2,
    survey:"Model envelope 8 x 2.2 m NHB pin, estimated envelope. Coordinate, bearing and approach approximate.",
    hint:"Find the cluster of mirrored globes on the lawn facing the river.",
    fact:"Baet Yeok Kuan packed a day into five steel spheres. The recordings preserve everyday Singapore in 2015, down to MRT trains and voices in wet markets.",
    center:[1.287234,103.852172],view:[1.287144,103.852204],pitch:0.052036,
    radius:4.32,clearance:0,pose:[[3.611733,1.65,9.923154],[0,0.638,0],49]
  },
  // 2.7 x 3.9 m NHB pin, estimated envelope.
  'straits-chuan':{
    model:'straits',name:"Chuan",artist:"Joseph McNally",year:2000,
    material:"Bronze",type:"sculpture",place:"Victoria Concert Hall, Empress Place, Singapore",
    tags:["calligraphy","brush","bronze"],credits:[{"id":"joseph-mcnally","name":"Joseph McNally","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/civic-district-public-art-trail/chuan"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/landmarks/civic-district-public-art-trail/chuan",
    width:2.7,estimatedHeight:3.9,
    survey:"Model envelope 2.7 x 3.9 m NHB pin, estimated envelope. Coordinate, bearing and approach approximate.",
    hint:"Trace the strokes beside Victoria Concert Hall.",
    fact:"Joseph McNally borrowed the rhythm of Hong Zhu An’s brushwork for Chuan. A gesture made in ink became a bronze gift to the Singapore Symphony Orchestra.",
    center:[1.288638,103.851829],view:[1.288675,103.851882],pitch:0.043451,
    radius:1.458,clearance:0,pose:[[5.878235,2.262,-4.115985],[0,1.131,0],51]
  },
  // 7 x 2.35 m NHB pin, estimated envelope.
  'straits-rising-moon':{
    model:'straits',name:"The Rising Moon",artist:"Han Sai Por & Kum Chee Kiong",year:2015,
    material:"Granite, weathering steel and boulders",type:"sculpture",place:"Esplanade Park, Singapore",
    tags:["crescent","stars","flag"],credits:[{"id":"han-sai-por","name":"Han Sai Por","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/civic-district-public-art-trail/the-rising-moon"},{"id":"kum-chee-kiong","name":"Kum Chee Kiong","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/civic-district-public-art-trail/the-rising-moon"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/landmarks/civic-district-public-art-trail/the-rising-moon",
    width:7.0,estimatedHeight:2.35,
    survey:"Model envelope 7 x 2.35 m NHB pin, estimated envelope. Coordinate, bearing and approach approximate.",
    hint:"Find the crescent and five stars beside the river in Esplanade Park.",
    fact:"Han Sai Por and Kum Chee Kiong brought the flag down to ground level. Walk along the arc to see how the five stars sit among rough boulders.",
    center:[1.288846,103.853276],view:[1.288929,103.853269],pitch:0.051362,
    radius:3.78,clearance:0,pose:[[-0.805319,1.65,-9.204839],[0,0.6815,0],49]
  },
  // 8 x 1.6 m NHB pin, estimated envelope.
  'straits-seeds':{
    model:'straits',name:"Seeds",artist:"Han Sai Por",year:1995,
    material:"Granite",type:"sculpture",place:"Esplanade Waterfront, Singapore",
    tags:["germination","stone","pods"],credits:[{"id":"han-sai-por","name":"Han Sai Por","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/civic-district-public-art-trail/seeds"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/landmarks/civic-district-public-art-trail/seeds",
    width:8.0,estimatedHeight:1.6,
    survey:"Model envelope 8 x 1.6 m NHB pin, estimated envelope. Coordinate, bearing and approach approximate.",
    hint:"Count the stone pods along the Esplanade waterfront.",
    fact:"Han Sai Por planted four seeds by the theatres. Their granite shells suggest a moment just before germination, when all the growth is still hidden.",
    center:[1.288912,103.854686],view:[1.288995,103.854641],pitch:.08,
    radius:4.32,clearance:0,pose:[[-5,1.65,-9.18],[0,0.464,0],49]
  },
  // 5 x 2.8 m NHB pin, estimated envelope.
  'straits-family':{
    model:'straits',name:"Happy Family of Five",artist:"Chua Boon Kee",year:2012,
    material:"Forged copper",type:"sculpture",place:"Esplanade forecourt garden, Singapore",
    tags:["family","copper","anniversary"],credits:[{"id":"chua-boon-kee","name":"Chua Boon Kee","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/civic-district-public-art-trail/happy-family-of-five"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/landmarks/civic-district-public-art-trail/happy-family-of-five",
    width:5.0,estimatedHeight:2.8,
    survey:"Model envelope 5 x 2.8 m NHB pin, estimated envelope. Coordinate, bearing and approach approximate.",
    hint:"Find five rounded copper silhouettes in the forecourt garden.",
    fact:"Chua Boon Kee forged a family gathering in copper for Esplanade’s tenth birthday. Read the changing heights from one end of the group to the other.",
    center:[1.289997,103.854852],view:[1.290053,103.854832],pitch:0.037861,
    radius:2.7,clearance:0,pose:[[-2.257333,1.65,-6.201971],[0,0.812,0],49]
  },
  // 3 x 6.3 m NHB pin, estimated envelope.
  'straits-explorer':{
    model:'straits',name:"The Explorer",artist:"Ng Eng Teng",year:1999,
    material:"Ciment fondu, stainless steel and gold leaf",type:"sculpture",place:"Bras Basah Road, Singapore",
    tags:["planets","globe","space"],credits:[{"id":"ng-eng-teng","name":"Ng Eng Teng","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/civic-district-public-art-trail/the-explorer"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/landmarks/civic-district-public-art-trail/the-explorer",
    width:3.0,estimatedHeight:6.3,
    survey:"Model envelope 3 x 6.3 m NHB pin, estimated envelope. Coordinate, bearing and approach approximate.",
    hint:"Look for a vertical chain of planets on Bras Basah Road.",
    fact:"Ng Eng Teng imagined space travel as a precarious balancing act. Each globe of The Explorer seems to launch the next one a little higher.",
    center:[1.297452,103.850675],view:[1.297556,103.850666],pitch:-.13,
    radius:1.62,clearance:0,pose:[[-1.010309,3.654,-11.547889],[0,1.827,0],51]
  },
  // 7 x 2.45 m NHB pin, estimated envelope.
  'straits-tonnes':{
    model:'straits',name:"20 Tonnes",artist:"Han Sai Por",year:2002,
    material:"Granite",type:"sculpture",place:"National Museum of Singapore, Singapore",
    tags:["six slabs","granite","splitting"],credits:[{"id":"han-sai-por","name":"Han Sai Por","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/civic-district-public-art-trail/20-tonnes"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/landmarks/civic-district-public-art-trail/20-tonnes",
    width:7.0,estimatedHeight:2.45,
    survey:"Model envelope 7 x 2.45 m NHB pin, estimated envelope. Coordinate, bearing and approach approximate.",
    hint:"Look between the upright slabs on the museum grounds.",
    fact:"Han Sai Por used traditional stone-splitting techniques to open paths through twenty tonnes of granite. The six slabs let you walk inside the work.",
    center:[1.296668,103.84903],view:[1.296732,103.849083],pitch:0.045963,
    radius:3.78,clearance:0,pose:[[5.939358,1.65,-7.078251],[0,0.7105,0],49]
  },
  // 4 x 2.4 m NHB pin, estimated envelope.
  'straits-red-dot':{
    model:'straits',name:"In the Eye of the Red Dot",artist:"Yeo Chee Kiong",year:2015,
    material:"Polished stainless steel",type:"sculpture",place:"National Museum, Fort Canning entrance, Singapore",
    tags:["flower","mirror","sg50"],credits:[{"id":"yeo-chee-kiong","name":"Yeo Chee Kiong","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/civic-district-public-art-trail/in-the-eye-of-the-red-dot"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/landmarks/civic-district-public-art-trail/in-the-eye-of-the-red-dot",
    width:4.0,estimatedHeight:2.4,
    survey:"Model envelope 4 x 2.4 m NHB pin, estimated envelope. Coordinate, bearing and approach approximate.",
    hint:"Look for a reflective flower on the Fort Canning entrance lawn.",
    fact:"Yeo Chee Kiong let Singapore’s nickname bloom into a flower. A viewer leaning over the polished petals becomes part of the Red Dot too.",
    center:[1.296681,103.847851],view:[1.296693,103.847805],pitch:0.085022,
    radius:2.16,clearance:0,pose:[[-5.100088,1.65,-1.366565],[0,0.696,0],49]
  },
  // 1.7 x 3.9 m NHB pin, estimated envelope.
  'straits-pedas':{
    model:'straits',name:"Pedas Pedas",artist:"Kumari Nahappan",year:2006,
    material:"Bronze",type:"sculpture",place:"National Museum of Singapore, Singapore",
    tags:["chilli","spice","food"],credits:[{"id":"kumari-nahappan","name":"Kumari Nahappan","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/civic-district-public-art-trail/pedas-pedas"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/landmarks/civic-district-public-art-trail/pedas-pedas",
    width:1.7,estimatedHeight:3.9,
    survey:"Model envelope 1.7 x 3.9 m NHB pin, estimated envelope. Coordinate, bearing and approach approximate.",
    hint:"Spot a chilli taller than a person beside the museum.",
    fact:"Kumari Nahappan gave a single chilli nearly four metres of height. The bronze skin swells around the extraordinary heat packed into a tiny fruit.",
    center:[1.296557,103.847861],view:[1.296563,103.847797],pitch:0.043451,
    radius:0.918,clearance:0,pose:[[-7.148693,2.262,-0.62543],[0,1.131,0],51]
  },
  // 4.7 x 1.9 m NHB pin, estimated envelope.
  'straits-first-generation':{
    model:'straits',name:"First Generation",artist:"Chong Fah Cheong",year:2000,
    material:"Bronze",type:"sculpture",place:"Cavenagh Bridge, Fullerton side, Singapore",
    tags:["river","diving","children"],credits:[{"id":"chong-fah-cheong","name":"Chong Fah Cheong","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/public-art-walking-trail/first-generation"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/landmarks/public-art-walking-trail/first-generation",
    width:4.7,estimatedHeight:1.9,
    survey:"Model envelope 4.7 x 1.9 m NHB pin, estimated envelope. Coordinate, bearing and approach approximate.",
    hint:"Stand on the Fullerton bank and follow the boys towards the river.",
    fact:"Chong Fah Cheong froze five boys halfway through a river swim. Their playground disappeared when the waterfront communities moved during the river clean-up.",
    center:[1.286365,103.852596],view:[1.286317,103.852625],pitch:.11,
    radius:2.538,clearance:0,pose:[[3.23,1.65,5.31],[0,0.551,0],49]
  },
  // 7.6 x 1.9 m NHB pin, estimated envelope.
  'straits-river-merchants':{
    model:'straits',name:"The River Merchants",artist:"Aw Tee Hong",year:2003,
    material:"Bronze",type:"sculpture",place:"Maybank Tower, Singapore River, Singapore",
    tags:["Johnston","bullock cart","trade"],credits:[{"id":"aw-tee-hong","name":"Aw Tee Hong","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/public-art-walking-trail/river-merchants"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/landmarks/public-art-walking-trail/river-merchants",
    width:7.6,estimatedHeight:1.9,
    survey:"Model envelope 7.6 x 1.9 m NHB pin, estimated envelope. Coordinate, bearing and approach approximate.",
    hint:"Find the cart beside the discussion outside Maybank Tower.",
    fact:"Aw Tee Hong placed Alexander Laurie Johnston near the site of his warehouse. While three men negotiate, other hands move the sacks that give the deal its weight.",
    center:[1.286112,103.852406],view:[1.286039,103.852351],pitch:.07,
    radius:4.104,clearance:0,pose:[[-6.12,1.65,8.07],[0,0.551,0],49]
  },
  // 4.8 x 1.8 m NHB pin, estimated envelope.
  'straits-chettiars':{
    model:'straits',name:"From Chettiars to Financiers",artist:"Chern Lian Shan",year:2002,
    material:"Bronze",type:"sculpture",place:"Empress Place river walk, Singapore",
    tags:["clerks","moneylenders","finance"],credits:[{"id":"chern-lian-shan","name":"Chern Lian Shan","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/public-art-walking-trail/from-chettiars-to-financiers"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/landmarks/public-art-walking-trail/from-chettiars-to-financiers",
    width:4.8,estimatedHeight:1.8,
    survey:"Model envelope 4.8 x 1.8 m NHB pin, estimated envelope. Coordinate, bearing and approach approximate.",
    hint:"Look low for the moneylender’s desk along Empress Place.",
    fact:"Chern Lian Shan tells the history of banking through posture. The Chettiar works close to the ground on a mat, while the jacketed trader stands tall.",
    center:[1.286989,103.851285],view:[1.287041,103.85131],pitch:.12,
    radius:2.592,clearance:0,pose:[[2.78,1.65,-5.75],[0,0.522,0],49]
  },
  // 5 x 1.96 m NHB pin, estimated envelope.
  'straits-emporium':{
    model:'straits',name:"A Great Emporium",artist:"Malcolm Koh",year:2002,
    material:"Bronze",type:"sculpture",place:"Empress Place, Singapore River, Singapore",
    tags:["abacus","towkay","trade"],credits:[{"id":"malcolm-koh","name":"Malcolm Koh","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/public-art-walking-trail/a-great-emporium"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/landmarks/public-art-walking-trail/a-great-emporium",
    width:5.0,estimatedHeight:1.96,
    survey:"Model envelope 5 x 1.96 m NHB pin, estimated envelope. Coordinate, bearing and approach approximate.",
    hint:"Find the counting frame held by a trader beside the river.",
    fact:"Malcolm Koh gives the towkay an abacus. Look from the tiny beads in his hands to the loads borne by the labourers beside him.",
    center:[1.287082,103.851188],view:[1.287136,103.851162],pitch:.1,
    radius:2.7,clearance:0,pose:[[-2.89,1.65,-5.97],[0,0.5684,0],49]
  },
  // 5.6 x 1.79 m NHB pin, estimated envelope.
  'straits-makan-angin':{
    model:'straits',name:"Makan Angin",artist:"Lim Soo Ngee",year:2014,
    material:"Bronze",type:"sculpture",place:"Esplanade waterfront, Singapore",
    tags:["family","eating wind","promenade"],credits:[{"id":"lim-soo-ngee","name":"Lim Soo Ngee","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/civic-district-public-art-trail/makan-angin"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/landmarks/civic-district-public-art-trail/makan-angin",
    width:5.6,estimatedHeight:1.79,
    survey:"Model envelope 5.6 x 1.79 m NHB pin, estimated envelope. Coordinate, bearing and approach approximate.",
    hint:"Join a family taking the air on the Esplanade walk.",
    fact:"Lim Soo Ngee’s family of five is out to makan angin, literally to eat wind. In Hokkien the same outing goes by jiak hong.",
    center:[1.288884,103.85639],view:[1.288856,103.85645],pitch:0.101784,
    radius:3.024,clearance:0,pose:[[6.699427,1.65,3.123994],[0,0.5191,0],49]
  },
  // 3.6 x 6.1 m NHB pin, estimated envelope.
  'straits-visit':{
    model:'straits',name:"A Visit to the Museum",artist:"Chern Lian Shan",year:2000,
    material:"Bronze",type:"sculpture",place:"Peranakan Museum, Armenian Street, Singapore",
    tags:["balcony","girl","grandfather"],credits:[{"id":"chern-lian-shan","name":"Chern Lian Shan","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/civic-district-public-art-trail/a-visit-to-the-museum-taking-the-past-forward"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/landmarks/civic-district-public-art-trail/a-visit-to-the-museum-taking-the-past-forward",
    reference:"https://www.nac.gov.sg/singapore-arts-scene/art-forms/visual-arts/public-art-trust/public-artworks/a-visit-to-the-museum-taking-the-past-forward/",
    historySource:"https://psmedia.asia/publicartsg/a-visit-to-the-museum-taking-the-past-forward/",
    approachSource:"https://www.openstreetmap.org/way/667396540",
    surveySource:"https://www.openstreetmap.org/way/127348526",
    mapPoint:"https://www.openstreetmap.org/node/6450626975",
    width:5.6,depth:13.85,estimatedHeight:6.57,
    survey:"© OpenStreetMap contributors, ODbL. Ground group at the mapped sculpture node. Balcony placed against the central bay of the museum footprint. Vertical separation, poses and railing detail estimated.",
    hint:"Follow the girl’s raised hand from Armenian Street to the balcony.",
    fact:"The little girl holding an older man’s hand is waving to someone. Follow her gesture up to the museum balcony and you’ll spot a woman with a camera. Chern Lian Shan cast all three visitors in bronze.",
    center:[1.2941821,103.8493204],secondCenter:[1.29421755,103.8492146],
    view:[1.29416488,103.84935396],pitch:.113,yaw:1.04719755,radius:1.42,clearance:0,
    pose:[[10.9282,3.12,-2.9282],[-4.1373,2.19,-1.234],44]
  },
  // 4.1 x 3 m NHB pin, estimated envelope.
  'straits-procession':{
    model:'straits',name:"Chinese Procession (Mid-Autumn Lantern Procession)",artist:"Lim Leong Seng",year:2001,
    material:"Bronze",type:"sculpture",place:"Telok Ayer Green, Singapore",
    tags:["lantern","banners","festival"],credits:[{"id":"lim-leong-seng","name":"Lim Leong Seng","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/public-art-walking-trail/chinese-procession-mid-autumn-lantern-procession"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/landmarks/public-art-walking-trail/chinese-procession-mid-autumn-lantern-procession",
    width:4.1,estimatedHeight:3.0,
    survey:"Model envelope 4.1 x 3 m NHB pin, estimated envelope. Coordinate, bearing and approach approximate.",
    hint:"Look above the marchers at Telok Ayer Green for the festival banners.",
    fact:"Lim Leong Seng sets a procession in motion with the tilt of its poles. The banners recall Mid-Autumn street performances by Telok Ayer’s Chinese immigrants.",
    center:[1.281591,103.847651],view:[1.281634,103.847626],pitch:0.043451,
    radius:2.214,clearance:0,pose:[[-2.76,1.74,-4.78046],[0,0.87,0],51]
  },
  // 3.1 x 1.83 m NHB pin, estimated envelope.
  'straits-settlers':{
    model:'straits',name:"Indian Settlers",artist:"Lim Leong Seng",year:2001,
    material:"Bronze",type:"sculpture",place:"Telok Ayer Green, Singapore",
    tags:["immigration","settlers","Telok Ayer"],credits:[{"id":"lim-leong-seng","name":"Lim Leong Seng","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/public-art-walking-trail/indian-settlers"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/landmarks/public-art-walking-trail/indian-settlers",
    width:3.1,estimatedHeight:1.83,
    survey:"Model envelope 3.1 x 1.83 m NHB pin, estimated envelope. Coordinate, bearing and approach approximate.",
    hint:"Find the bronze settlers a few steps from the lantern procession.",
    fact:"Lim Leong Seng placed these settlers within sight of the Chinese procession. Their closeness preserves a detail of nineteenth-century life here, when both communities shared one street.",
    center:[1.281606,103.847681],view:[1.281589,103.847714],pitch:0.177724,
    radius:1.674,clearance:0,pose:[[3.645999,1.65,1.857729],[0,0.5307,0],49]
  },
  // 4 x 1.87 m NHB pin, estimated envelope.
  'straits-samsui-women':{
    model:'straits',name:"Samsui Women",artist:"Liu Jilin",year:1999,
    material:"Granite",type:"sculpture",place:"URA Centre, Maxwell Road, Singapore",
    tags:["labour","headscarves","granite"],credits:[{"id":"liu-jilin","name":"Liu Jilin","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/public-art-walking-trail/samsui-women"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/landmarks/public-art-walking-trail/samsui-women",
    width:4.0,estimatedHeight:1.87,
    survey:"Model envelope 4 x 1.87 m NHB pin, estimated envelope. Coordinate, bearing and approach approximate.",
    hint:"Look for three angular head coverings outside the URA Centre.",
    fact:"Liu Jilin carved the workers’ folded head coverings and heavy loads in granite. Their presence outside the planning authority honours the hands that built the city.",
    center:[1.279891,103.844995],view:[1.27992,103.845032],pitch:0.134598,
    radius:2.16,clearance:0,pose:[[4.160697,1.65,-3.250693],[0,0.5423,0],49]
  },
  // 5 x 2.9 m NHB pin, estimated envelope.
  'straits-kit':{
    model:'straits',name:"All the Essentially Essential",artist:"Tan Wee Lit",year:2013,
    material:"Stainless steel",type:"sculpture",place:"Raffles Place, Singapore",
    tags:["sprue","toy kit","stroller"],credits:[{"id":"tan-wee-lit","name":"Tan Wee Lit","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/public-art-walking-trail/all-the-essentially-essential"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/landmarks/public-art-walking-trail/all-the-essentially-essential",
    width:5.0,estimatedHeight:2.9,
    survey:"Model envelope 5 x 2.9 m NHB pin, estimated envelope. Coordinate, bearing and approach approximate.",
    hint:"Find the human-sized gap in a metal model kit at Raffles Place.",
    fact:"Tan Wee Lit put a gym bag and a pram on a giant toy sprue. Step into the empty corner and you supply the part his kit is missing.",
    center:[1.283876,103.851646],view:[1.283878,103.851587],pitch:0.035137,
    radius:2.7,clearance:0,pose:[[-6.595979,1.682,-0.230337],[0,0.841,0],49]
  },
  // 5.6 x 4.1 m NHB pin, estimated envelope.
  'straits-pioneers':{
    model:'straits',name:"Pioneering Spirit (Vitality of the Forerunner)",artist:"Aw Tee Hong",year:1987,
    material:"Copper, brass and iron",type:"sculpture",place:"Raffles Place MRT, Singapore",
    tags:["ship","sails","pioneers"],credits:[{"id":"aw-tee-hong","name":"Aw Tee Hong","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/public-art-walking-trail/pioneering-spirit-vitality-of-the-forerunner"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/landmarks/public-art-walking-trail/pioneering-spirit-vitality-of-the-forerunner",
    width:5.6,estimatedHeight:4.1,
    survey:"Model envelope 5.6 x 4.1 m NHB pin, estimated envelope. Coordinate, bearing and approach approximate.",
    hint:"Look for a ship’s silhouette rising above the station plaza.",
    fact:"Aw Tee Hong put a ship above a railway stop. Its raised bow carries the story of a fishing settlement into the middle of Singapore’s financial district.",
    center:[1.283623,103.851485],view:[1.283652,103.851424],pitch:0.043451,
    radius:3.024,clearance:0,pose:[[-6.837186,2.378,-3.188232],[0,1.189,0],51]
  },
  // 5.1 x 3.45 m NHB pin, estimated envelope.
  'straits-survival':{
    model:'straits',name:"Struggle for Survival",artist:"Aw Tee Hong",year:1988,
    material:"Copper, brass and iron",type:"sculpture",place:"Raffles Place MRT, Singapore",
    tags:["boat","waves","maritime"],credits:[{"id":"aw-tee-hong","name":"Aw Tee Hong","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/public-art-walking-trail/struggle-for-survival"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/landmarks/public-art-walking-trail/struggle-for-survival",
    width:5.1,estimatedHeight:3.45,
    survey:"Model envelope 5.1 x 3.45 m NHB pin, estimated envelope. Coordinate, bearing and approach approximate.",
    hint:"Find the second metal vessel at the Raffles Place exits.",
    fact:"Aw Tee Hong gave Raffles Place two ships a year apart. The title of this one asks what it cost to survive the changes celebrated by its neighbour.",
    center:[1.283995,103.851441],view:[1.28399,103.851501],pitch:0.040975,
    radius:2.754,clearance:0,pose:[[6.706383,2.001,0.586732],[0,1.0005,0],49]
  },
  // 1.54 x 2.1 m 1.2 m dancer, estimated pedestal
  'straits-dancer':{
    model:'straits',name:"Dancing Girl",artist:"Lim Nang Seng",year:1972,
    material:"Concrete",type:"sculpture",place:"Seng Poh Garden, Tiong Bahru, Singapore",
    tags:["dance","harvest","swan"],credits:[{"id":"lim-nang-seng","name":"Lim Nang Seng","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/landmarks/tiong-bahru-heritage-trail/seng-poh-garden-dancing-girl-sculpture"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/landmarks/tiong-bahru-heritage-trail/seng-poh-garden-dancing-girl-sculpture",
    width:1.54,estimatedHeight:2.1,
    survey:"Model envelope 1.54 x 2.1 m 1.2 m dancer, estimated pedestal. Coordinate, bearing and approach approximate.",
    hint:"Find a small dancer in the middle of Seng Poh Garden.",
    fact:"Lim Nang Seng finished his harvest dancer in an Orchard Road car park in two weeks. He liked the suggestion that it might be a swan about to take off.",
    center:[1.283533,103.8312],view:[1.283551,103.831169],pitch:0.14889,
    radius:0.8316,clearance:0,pose:[[-3.464102,1.65,-2],[0,0.609,0],50]
  },
  // 18 x 67 m published height
  'straits-civilian':{
    model:'straits',name:"Civilian War Memorial",artist:"Swan & Maclaren",year:1967,
    material:"Concrete",type:"memorial",place:"War Memorial Park, Singapore",
    tags:["four chopsticks","memorial","occupation"],credits:[{"id":"swan-maclaren","name":"Swan & Maclaren","aliases":[],"creator":true,"role":"architect","source":"https://www.roots.gov.sg/places/places-landing/places/national-monuments/civilian-war-memorial"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/national-monuments/civilian-war-memorial",
    width:18.0,height:67.0,
    survey:"Model envelope 18 x 67 m published height. Coordinate, bearing and approach approximate.",
    hint:"Stand back on the park axis until all four white columns come into view.",
    fact:"Swan & Maclaren placed an empty urn between four tapering columns. Below the platform, the vault holds 606 urns containing the victims’ remains.",
    center:[1.292939,103.854839],view:[1.29332,103.85455],pitch:-.54,
    radius:9.72,clearance:0,pose:[[-76.957684,38.86,-98.501344],[0,19.43,0],51]
  },
  // 11 x 18 m published approximate height
  'straits-cenotaph':{
    model:'straits',name:"The Cenotaph",artist:"Denis Santry",year:1922,
    material:"White granite and bronze",type:"memorial",place:"Esplanade Park, Singapore",
    tags:["laurel","wreath","war memorial"],credits:[{"id":"denis-santry","name":"Denis Santry","aliases":[],"creator":true,"role":"architect","source":"https://www.roots.gov.sg/places/places-landing/places/national-monuments/esplanade-park-memorials"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/national-monuments/esplanade-park-memorials",
    width:24.24,estimatedHeight:18.0,
    survey:"Step envelope from the mapped court opening. Rise, monumental details and bearing estimated.",
    hint:"Count the five stone steps on the Padang side of Esplanade Park.",
    fact:"Denis Santry marked the five years of the First World War on successive steps. A crown inside a laurel wreath sits far above them on the stone sarcophagus.",
    center:[1.29028314,103.85381598],view:[1.290497,103.853478],pitch:-.22,
    radius:5.94,clearance:0,pose:[[-24.041631,10.44,-24.041631],[0,5.22,0],50],
    buildingFootprint:[24.24,14.4,-2.0032041024],
    inspectionFootprint:[24.24,14.4,-2.0032041024]
  },
  // 5 x 4.2 m 3.5 m pagoda plus platform
  'straits-bo-seng':{
    model:'straits',name:"Lim Bo Seng Memorial",artist:"Ng Keng Siang",year:1954,
    material:"Stone and bronze",type:"memorial",place:"Esplanade Park, Singapore",
    tags:["pagoda","lions","Force 136"],credits:[{"id":"ng-keng-siang","name":"Ng Keng Siang","aliases":[],"creator":true,"role":"architect","source":"https://www.roots.gov.sg/places/places-landing/places/national-monuments/esplanade-park-memorials"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/national-monuments/esplanade-park-memorials",
    width:5.0,estimatedHeight:4.2,
    survey:"Model envelope 5 x 4.2 m 3.5 m pagoda plus platform. Coordinate, bearing and approach approximate.",
    hint:"Find the low octagonal pagoda near the Anderson Bridge end of the park.",
    fact:"Ng Keng Siang set four guardian lions around an eight-sided pagoda. Four plaques tell Lim Bo Seng’s story in different languages.",
    center:[1.2885,103.853083],view:[1.288427,103.853105],pitch:0.039979,
    radius:2.7,clearance:0,pose:[[2.455922,2.436,8.03296],[0,1.218,0],48]
  },
  // 5.2 x 5.9 m estimated, NHB Esplanade group
  'straits-tan-fountain':{
    model:'straits',name:"Tan Kim Seng Fountain",artist:"Andrew Handyside and Company",year:1882,
    material:"Cast iron",type:"fountain",place:"Esplanade Park, Singapore",
    tags:["Muses","water","Poseidon"],credits:[{"id":"andrew-handyside-and-company","name":"Andrew Handyside and Company","aliases":[],"creator":true,"role":"sculptor","source":"https://www.roots.gov.sg/places/places-landing/places/national-monuments/esplanade-park-memorials"}],
    source:"https://www.roots.gov.sg/places/places-landing/places/national-monuments/esplanade-park-memorials",
    width:5.2,estimatedHeight:5.9,
    survey:"Model envelope 5.2 x 5.9 m estimated, NHB Esplanade group. Coordinate, bearing and approach approximate.",
    hint:"Look for painted iron figures under the fountain bowls.",
    fact:"Andrew Handyside and Company put four Greek Muses above four faces of Poseidon. The god of the sea spouts fresh water in this tribute to Tan Kim Seng.",
    center:[1.291083,103.854222],view:[1.291109,103.854127],pitch:0.042883,
    radius:2.808,clearance:0,pose:[[-10.625184,3.422,-2.847009],[0,1.711,0],51]
  },
  // 3.7 x 1.94 m Commons monument coordinates.
  'straits-chopin':{
    model:'straits',name:"Frédéric Chopin",artist:"Karol Badyna",year:2008,
    material:"Bronze",type:"sculpture",place:"Symphony Lake, Singapore Botanic Gardens, Singapore",
    tags:["piano","music","Poland"],credits:[{"id":"karol-badyna","name":"Karol Badyna","aliases":[],"creator":true,"role":"sculptor","source":"https://commons.wikimedia.org/wiki/File:Chopin_at_Singapore_Botanical_Gardens.jpg"}],
    source:"https://commons.wikimedia.org/wiki/File:Chopin_at_Singapore_Botanical_Gardens.jpg",
    width:3.7,estimatedHeight:1.94,
    survey:"Model envelope 3.7 x 1.94 m Commons monument coordinates.. Coordinate, bearing and approach approximate.",
    hint:"Follow the path south of Symphony Lake to a piano.",
    fact:"Karol Badyna left a page at the foot of Chopin’s chair. It carries the dedication from the people of Poland to Singapore.",
    center:[1.3135,103.815539],view:[1.313534,103.815567],pitch:0.138341,
    radius:1.998,clearance:0,pose:[[3.139375,1.65,-3.741361],[0,0.5626,0],49]
  },
  // 1.91 x 1.79 m Tanglin Core estimate, Commons description cites SBG sculpture archive.
  'straits-bicycle':{
    model:'straits',name:"Girl on a Bicycle",artist:"Sydney Harpley",year:1987,
    material:"Bronze",type:"sculpture",place:"Tanglin Core, Singapore Botanic Gardens, Singapore",
    tags:["bicycle","cycling","spokes"],credits:[{"id":"sydney-harpley","name":"Sydney Harpley","aliases":[],"creator":true,"role":"sculptor","source":"https://commons.wikimedia.org/wiki/File:GirlonaBicycle-1987-SingaporeBotanicGardens-20060815.jpg"}],
    source:"https://commons.wikimedia.org/wiki/File:GirlonaBicycle-1987-SingaporeBotanicGardens-20060815.jpg",
    width:1.91,estimatedHeight:1.79,
    survey:"Model envelope 1.91 x 1.79 m Tanglin Core estimate, Commons description cites SBG sculpture archive.. Coordinate, bearing and approach approximate.",
    hint:"Look for thin bronze spokes near the Tanglin lawns.",
    fact:"Sydney Harpley balanced a bronze rider on two narrow wheels. David Marshall, Singapore’s former ambassador to France, gave the bicycle its garden home.",
    center:[1.31157,103.81612],view:[1.311598,103.816097],pitch:0.186555,
    radius:1.0314,clearance:0,pose:[[-2.57115,1.65,-3.064178],[0,0.5191,0],43]
  },
  // 3.2 x 1.65 m Tanglin Core estimate, Commons description cites SBG sculpture archive.
  'straits-hammock':{
    model:'straits',name:"Lady on a Hammock",artist:"Sydney Harpley",year:1989,
    material:"Bronze",type:"sculpture",place:"Tanglin Core, Singapore Botanic Gardens, Singapore",
    tags:["rest","hammock","bronze"],credits:[{"id":"sydney-harpley","name":"Sydney Harpley","aliases":[],"creator":true,"role":"sculptor","source":"https://commons.wikimedia.org/wiki/File:LadyonaHammock-1989-SingaporeBotanicGardens-20060815.jpg"}],
    source:"https://commons.wikimedia.org/wiki/File:LadyonaHammock-1989-SingaporeBotanicGardens-20060815.jpg",
    width:3.2,estimatedHeight:1.65,
    survey:"Model envelope 3.2 x 1.65 m Tanglin Core estimate, Commons description cites SBG sculpture archive.. Coordinate, bearing and approach approximate.",
    hint:"Look for a low bronze curve cradling a reclining figure.",
    fact:"Sydney Harpley made a heavy alloy behave like fabric. The hammock dips deepest beneath the woman’s hips and draws tight again at the ends.",
    center:[1.31058,103.81591],view:[1.310558,103.815879],pitch:0.192884,
    radius:1.728,clearance:0,pose:[[-3.460098,1.65,2.422787],[0,0.4785,0],49]
  },
  // 1.66 x 2.84 m Tanglin Core estimate, Commons description cites SBG sculpture archive.
  'straits-swing':{
    model:'straits',name:"Girl on a Swing",artist:"Sydney Harpley",year:1984,
    material:"Bronze",type:"sculpture",place:"Tanglin Core, Singapore Botanic Gardens, Singapore",
    tags:["swing","ropes","play"],credits:[{"id":"sydney-harpley","name":"Sydney Harpley","aliases":[],"creator":true,"role":"sculptor","source":"https://commons.wikimedia.org/wiki/File:GirlonaSwing-1984-SingaporeBotanicGardens-20060815.jpg"}],
    source:"https://commons.wikimedia.org/wiki/File:GirlonaSwing-1984-SingaporeBotanicGardens-20060815.jpg",
    width:1.66,estimatedHeight:2.84,
    survey:"Model envelope 1.66 x 2.84 m Tanglin Core estimate, Commons description cites SBG sculpture archive.. Coordinate, bearing and approach approximate.",
    hint:"Look between the two fine ropes for a girl leaning back.",
    fact:"Sydney Harpley cast the instant when a child kicks forward. The feet have swung clear of the seat, but the bronze ropes still hold their straight line.",
    center:[1.31095,103.8153],view:[1.310948,103.815347],pitch:0.043986,
    radius:0.8964,clearance:0,pose:[[5.218438,1.65,0.273487],[0,0.8236,0],51]
  },
  // 2.4 x 1.87 m Tanglin Core estimate, Commons description cites SBG sculpture archive.
  'straits-mama':{
    model:'straits',name:"Swing Me Mama",artist:"Dominic Benhura",year:1995,
    material:"Serpentine",type:"sculpture",place:"Tanglin Core, Singapore Botanic Gardens, Singapore",
    tags:["Zimbabwe","mother","child"],credits:[{"id":"dominic-benhura","name":"Dominic Benhura","aliases":[],"creator":true,"role":"sculptor","source":"https://commons.wikimedia.org/wiki/File:SwingMeMama-1995-SingaporeBotanicGardens-20060815.jpg"}],
    source:"https://commons.wikimedia.org/wiki/File:SwingMeMama-1995-SingaporeBotanicGardens-20060815.jpg",
    width:2.4,estimatedHeight:1.87,
    survey:"Model envelope 2.4 x 1.87 m Tanglin Core estimate, Commons description cites SBG sculpture archive.. Coordinate, bearing and approach approximate.",
    hint:"Look for a dark stone pair linked by outstretched arms.",
    fact:"Dominic Benhura carved a game of swinging from serpentine. The space between mother and child makes the pull of their arms almost tangible.",
    center:[1.31181,103.81577],view:[1.311844,103.815783],pitch:0.176882,
    radius:1.296,clearance:0,pose:[[1.498426,1.65,-3.708735],[0,0.5423,0],45]
  },
  // 21.34 x 1.32 m published 70 ft diameter. Promenade estimate, exterior basin only.
  'straits-oculus':{
    model:'straits',name:"Rain Oculus",artist:"Ned Kahn & Moshe Safdie",year:2011,
    material:"Acrylic and water",type:"fountain",place:"Marina Bay Sands waterfront promenade, Singapore",
    tags:["skylight","rain","whirlpool"],credits:[{"id":"ned-kahn","name":"Ned Kahn","aliases":[],"creator":true,"role":"sculptor","source":"https://nedkahn.com/portfolio/rain-oculus"},{"id":"moshe-safdie","name":"Moshe Safdie","aliases":[],"creator":true,"role":"architect","source":"https://nedkahn.com/portfolio/rain-oculus"}],
    source:"https://nedkahn.com/portfolio/rain-oculus",
    width:21.34,estimatedHeight:1.32,
    survey:"Model envelope 21.34 x 1.32 m published 70 ft diameter. Promenade estimate, exterior basin only.. Coordinate, bearing and approach approximate.",
    hint:"Look down into the broad circular skylight along the waterfront.",
    fact:"Ned Kahn and Moshe Safdie made a skylight collect rain. Pumps change the vortex several times an hour, and some of the water feeds the canal below.",
    center:[1.2847,103.8587],view:[1.28484,103.85882],pitch:.05,
    radius:11.5236,clearance:0,pose:[[19,12,-22],[0,0.3828,0],53]
  },
  // 2.9 x 3.1 m published diameter
  'straits-mirror':{
    model:'straits',name:"Sky Mirror",artist:"Anish Kapoor",
    material:"Polished stainless steel",type:"sculpture",place:"ArtScience Museum forecourt, Marina Bay Sands, Singapore",
    tags:["concave","sky","reflection"],credits:[{"id":"anish-kapoor","name":"Anish Kapoor","aliases":[],"creator":true,"role":"sculptor","source":"https://en.wikipedia.org/wiki/Sky_Mirror"}],
    source:"https://en.wikipedia.org/wiki/Sky_Mirror",
    width:2.9,estimatedHeight:3.1,
    survey:"Model envelope 2.9 x 3.1 m published diameter. Coordinate, bearing and approach approximate.",
    hint:"Find a tilted silver disc near the ArtScience Museum.",
    fact:"Anish Kapoor tilted a concave mirror towards the sky. The Singapore disc measures just 2.9 metres across, small enough to hold a passing cloud between its edges.",
    center:[1.286224,103.8592711],view:[1.28625,103.85922],pitch:0.038731,
    radius:1.566,clearance:0,pose:[[-5.702442,1.798,-2.905539],[0,0.899,0],46]
  },
  // 9 x 3.4 m 9 m enlargement, contour estimates
  'straits-recline':{
    model:'straits',name:"Large Reclining Figure",artist:"Henry Moore",year:1984,
    material:"Bronze",type:"sculpture",place:"OCBC Centre, Chulia Street, Singapore",
    tags:["reclining","maquette","figure"],credits:[{"id":"henry-moore","name":"Henry Moore","aliases":[],"creator":true,"role":"sculptor","source":"https://en.wikipedia.org/wiki/Large_Reclining_Figure"}],
    source:"https://en.wikipedia.org/wiki/Large_Reclining_Figure",
    width:9.0,estimatedHeight:3.4,
    survey:"Model envelope 9 x 3.4 m 9 m enlargement, contour estimates. Coordinate, bearing and approach approximate.",
    hint:"Trace the gaps in the long bronze figure outside OCBC Centre.",
    fact:"Henry Moore’s starting point was a lead figure only 33 centimetres long. At OCBC Centre the same reclining gesture stretches across nine metres.",
    center:[1.2854827,103.8488904],view:[1.285587,103.848836],pitch:0.02092,
    radius:4.86,clearance:0,pose:[[-6.10313,1.972,-11.478319],[0,0.986,0],46]
  },
  // 3.5 x 4.5 m plaza estimate, stylised open lettering
  'straits-soul':{
    model:'straits',name:"Singapore Soul",artist:"Jaume Plensa",year:2011,
    material:"Painted stainless steel",type:"sculpture",place:"Ocean Financial Centre, Raffles Place, Singapore",
    tags:["letters","language","figure"],credits:[{"id":"jaume-plensa","name":"Jaume Plensa","aliases":[],"creator":true,"role":"sculptor","source":"https://en.wikipedia.org/wiki/Singapore_Soul"}],
    source:"https://en.wikipedia.org/wiki/Singapore_Soul",
    width:3.5,estimatedHeight:4.5,
    survey:"Model envelope 3.5 x 4.5 m plaza estimate, stylised open lettering. Coordinate, bearing and approach approximate.",
    hint:"Look for a seated figure made of writing outside Ocean Financial Centre.",
    fact:"Jaume Plensa left spaces between the characters that form Singapore Soul. Look through one language and fragments of another appear on the opposite side.",
    center:[1.28355,103.85129],view:[1.283505,103.851354],pitch:0.041356,
    radius:1.89,clearance:0,pose:[[7.126623,2.61,4.990115],[0,1.305,0],49]
  },
  // 4.7 x 2.7 m inventory pin
  'straits-nutmeg':{
    model:'straits',name:"Nutmeg and Mace",artist:"Kumari Nahappan",year:2009,
    material:"Bronze",type:"sculpture",place:"ION Orchard, Orchard Road, Singapore",
    tags:["spice","fruit","plantation"],credits:[{"id":"kumari-nahappan","name":"Kumari Nahappan","aliases":[],"creator":true,"role":"sculptor","source":"https://www.nac.gov.sg/singapore-arts-scene/art-forms/visual-arts/public-art-trust/public-artworks/nutmeg-and-mace/"}],
    source:"https://www.nac.gov.sg/singapore-arts-scene/art-forms/visual-arts/public-art-trust/public-artworks/nutmeg-and-mace/",
    width:4.7,estimatedHeight:2.7,
    survey:"Model envelope 4.7 x 2.7 m inventory pin. Coordinate, bearing and approach approximate.",
    hint:"Find the enormous split fruit outside ION Orchard.",
    fact:"Kumari Nahappan put two spices inside one sculpture. The seed yields nutmeg, while the lacy covering clinging to it gives us mace.",
    center:[1.3039797,103.8320323],view:[1.304041,103.832016],pitch:0.042831,
    radius:2.538,clearance:0,pose:[[-1.811733,1.65,-6.761481],[0,0.783,0],44]
  },
  // 18 x 8.4 m plaza photo point https://commons.wikimedia.org/wiki/File:Roy_Lichtenstein_Sculpture_Plaza_-_panoramio.jpg
  'straits-brushstrokes':{
    model:'straits',name:"Six Brushstrokes",artist:"Roy Lichtenstein",
    material:"Painted aluminium",type:"sculpture",place:"Millenia Walk, sculpture plaza, Singapore",
    tags:["paint","plaza","colour"],credits:[{"id":"roy-lichtenstein","name":"Roy Lichtenstein","aliases":[],"creator":true,"role":"sculptor","source":"https://en.wikipedia.org/wiki/Six_Brushstrokes"}],
    source:"https://en.wikipedia.org/wiki/Six_Brushstrokes",
    width:18.0,estimatedHeight:8.4,
    survey:"Model envelope 18 x 8.4 m plaza photo point https://commons.wikimedia.org/wiki/File:Roy_Lichtenstein_Sculpture_Plaza_-_panoramio.jpg. Coordinate, bearing and approach approximate.",
    hint:"Count the painted gestures rising from the plaza at Millenia Walk.",
    fact:"Roy Lichtenstein stood six aluminium brushstrokes on end. The dark edges turn what looks like a quick flick of wet paint into a line you can walk around.",
    center:[1.29275,103.858112],view:[1.292951,103.858059],pitch:0.029209,
    radius:9.72,clearance:0,pose:[[-5.952838,4.872,-22.216294],[0,2.436,0],51]
  },
  // 2.7 x 6.7 m original bronze, point from https://en.wikipedia.org/wiki/Statue_of_Stamford_Raffles,_Victoria_Theatre_and_Concert_Hall
  'straits-raffles':{
    model:'straits',name:"Statue of Stamford Raffles",artist:"Thomas Woolner",year:1887,
    material:"Bronze on stone",type:"sculpture",place:"Victoria Theatre and Concert Hall, Singapore",
    tags:["arms folded","portrait","Raffles"],credits:[{"id":"thomas-woolner","name":"Thomas Woolner","aliases":[],"creator":true,"role":"sculptor","source":"https://en.wikipedia.org/wiki/Thomas_Woolner"}],
    source:"https://en.wikipedia.org/wiki/Thomas_Woolner",
    width:2.7,estimatedHeight:6.7,
    survey:"Model envelope 2.7 x 6.7 m original bronze, point from https://en.wikipedia.org/wiki/Statue_of_Stamford_Raffles,_Victoria_Theatre_and_Concert_Hall. Coordinate, bearing and approach approximate.",
    hint:"Find the dark bronze figure outside Victoria Concert Hall.",
    fact:"Thomas Woolner’s bronze stood in Singapore long before the pale figure at the landing site. Plaster casts taken from this original supplied the later likeness.",
    center:[1.2881,103.8506],view:[1.288218,103.850602],pitch:-.13,
    radius:1.458,clearance:0,pose:[[0.226881,3.886,-12.99802],[0,1.943,0],49]
  },
};
