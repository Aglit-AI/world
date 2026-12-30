// Centers: BKOR collection pins https://www.bkor.nl/plattegrond/ (rounded).
// Approaches: ground-level voetpad polygons, sampled around each pin in
// https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items (Dec 2026).
// Test points include a 48 cm cross. Access hours, street furniture, sight
// lines and game terrain remain unchecked. Close-up poses are independent.
// BKOR dimensions below retain original order. Inferred heights include bases.
export const polderArt={
  // Op plein · Stapeling kubussen samengesteld door middel van zwarte koker profielen, waar panelen in zijn opgenomen · Staal · Hoogte 12 m. BGT offset E/S (m) 14, 13.
  'polder-space-time-ii':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/space-time-ii/",
    model:'polder',name:"Space Time II",artist:"Joost Baljeu",year:1989,type:'sculpture',
    material:"Steel",place:"Prins Alexanderlaan 15, Rotterdam, Netherlands",height:12,
    tags:["Rotterdam","BKOR","space time ii","steel"],
    credits:[{"id":"joost-baljeu","name":"Joost Baljeu","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/space-time-ii/"}],
    source:"https://www.bkor.nl/beeld/space-time-ii/",
    hint:"Look through the black stack on the square.",
    fact:"Joost Baljeu built Space Time II in sections. The black outlines let you see through several cubes at once until a solid panel cuts off the view.",
    center:[51.951215,4.553382],view:[51.9510982,4.5535861],pitch:-0.178,radius:3.7,clearance:0,
    pose:[[16.7347,4.8061,15.5398],[0.0,6.3551,0.0],49]
  },
  // In perk bij wijkgebouw Romeynshof · Drie witte op elkaar gestapelde bolvormen · Gewapend polyester · Hoogte 3 m. BGT offset E/S (m) 3, 4.
  'polder-de-witte-bollen':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/de-witte-bollen/",
    model:'polder',name:"De witte bollen",artist:"Hans van der Plas",year:1972,type:'sculpture',
    material:"Reinforced polyester",place:"Hendersonplaats 1, Rotterdam, Netherlands",height:3,
    tags:["Rotterdam","BKOR","de witte bollen","reinforced polyester"],
    credits:[{"id":"hans-van-der-plas","name":"Hans van der Plas","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/de-witte-bollen/"}],
    source:"https://www.bkor.nl/beeld/de-witte-bollen/",
    hint:"Find three white curves above the planting bed.",
    fact:"Hans van der Plas modelled these three balls on molecules in blood plasma. Their white finish is a nod to doctors’ coats.",
    center:[51.960808,4.543406],view:[51.960772,4.5434497],pitch:0.068,radius:1.1,clearance:0,
    pose:[[3.303,1.7435,4.4039],[0.0,1.4891,0.0],49]
  },
  // Aan de kade · Twee kinetische haakvormen op staanders · Aluminium · 6 x 10 m. BGT offset E/S (m) 5, -11.
  'polder-mobile':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"Mobile",artist:"Dik Box",year:1985,type:'sculpture',
    material:"Aluminium",place:"Maaskade 74, Rotterdam, Netherlands",estimatedHeight:6,
    tags:["Rotterdam","BKOR","mobile","aluminium"],
    credits:[{"id":"dik-box","name":"Dik Box","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/mobile/"}],
    source:"https://www.bkor.nl/beeld/mobile/",
    hint:"Look for two hooks above the quay.",
    fact:"Readers of Het Vrije Volk helped pay for Dik Box’s moving aluminium hooks. They stand on the bridgehead of the old Willemsbrug they commemorate.",
    center:[51.914772,4.495129],view:[51.9148709,4.4952019],pitch:-0.076,radius:5.3,clearance:0,
    pose:[[4.3399,3.0041,-9.548],[0.0,2.9718,0.0],49]
  },
  // Op het plein · Twee pinguïns geplaatst op een podium met betonbanden, granito cirkelvorm · Brons · 210 x 60 x 180 cm. BGT offset E/S (m) 0, 6.
  'polder-de-pinguins':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"De pinguïns",artist:"Herman Lamers",year:2002,type:'sculpture',
    material:"Bronze and terrazzo",place:"Bleiswijkstraat 18-20, Rotterdam, Netherlands",estimatedHeight:2.1,
    tags:["Rotterdam","BKOR","de pinguins","bronze and terrazzo"],
    credits:[{"id":"herman-lamers","name":"Herman Lamers","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/de-pinguins/"}],
    source:"https://www.bkor.nl/beeld/de-pinguins/",
    hint:"Look for two birds on a compass rose.",
    fact:"Herman Lamers set his penguins on a sandy terrazzo compass. The rings on their platform echo the circles around the South Pole in an atlas.",
    center:[51.933123,4.475636],view:[51.9330691,4.475636],pitch:0.119,radius:3.6,clearance:0,
    pose:[[0.0,1.218,5.3006],[0.0,0.8592,0.0],49]
  },
  // Op een plein · Twee getordeerde cirkelvormen, elkaar in één hoek ontmoetend · RVS buis · Hoogte 2 m ∅ 10 cm. BGT offset E/S (m) 0, 4.
  'polder-divergence':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/divergence/",
    model:'polder',name:"Divergence",artist:"Lucien den Arend",year:1975,type:'sculpture',
    material:"Stainless steel",place:"Baanweg 19, Rotterdam, Netherlands",height:2,
    tags:["Rotterdam","BKOR","divergence","stainless steel"],
    credits:[{"id":"lucien-den-arend","name":"Lucien den Arend","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/divergence/"}],
    source:"https://www.bkor.nl/beeld/divergence/",
    hint:"Trace two loops back to their shared corner.",
    fact:"Lucien den Arend twisted two circles out of ten-centimetre steel tubing. The loops touch at one corner, then turn away from each other.",
    center:[51.935063,4.429296],view:[51.935027,4.429296],pitch:0.188,radius:2,clearance:0,
    pose:[[0,1.16,4.9],[0,0.64,0],49]
  },
  // In het gras · Twee hoge puntige paalvormige spiralen · Hout · Hoogte 3 m. BGT offset E/S (m) -4, -5.
  'polder-houten-spiralen':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/houten-spiralen/",
    model:'polder',name:"Houten spiralen",artist:"Rob Maingay",year:2010,type:'sculpture',
    material:"Wood",place:"Beukendaal, Rotterdam, Netherlands",height:3,
    tags:["Rotterdam","BKOR","houten spiralen","wood"],
    credits:[{"id":"rob-maingay","name":"Rob Maingay","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/houten-spiralen/"}],
    source:"https://www.bkor.nl/beeld/houten-spiralen/",
    hint:"Find two tapering curls in the grass.",
    fact:"Rob Maingay made timber look as pliable as paper. Each of his two wooden boards curls around itself and ends in a point.",
    center:[51.887135,4.522129],view:[51.8871799,4.5220707],pitch:0.053,radius:1.7,clearance:0,
    pose:[[-3.4521,1.766,-4.3154],[0.0,1.509,0.0],49]
  },
  // Op het trottoir · Beeld met betonnen voet en paal met drie buizen · Beton, kunststof, roestvrijstaal · Hoogte 5 m. BGT offset E/S (m) 5, 5.
  'polder-baken':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/baken/",
    model:'polder',name:"Baken",artist:"Per Abramsen, Rob Maingay",year:1971,type:'sculpture',
    material:"Concrete, plastic and stainless steel",place:"Groeninx van Zoelenlaan 121, Rotterdam, Netherlands",height:5,
    tags:["Rotterdam","BKOR","baken","concrete, plastic and stainless steel"],
    credits:[{"id":"per-abramsen","name":"Per Abramsen","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/baken/"},{"id":"rob-maingay","name":"Rob Maingay","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/baken/"}],
    source:"https://www.bkor.nl/beeld/baken/",
    hint:"Find the three tubes over a concrete seat.",
    fact:"Per Abramsen and Rob Maingay spent six months making Baken. They installed the four-tonne gift without permission and told the neighbours by leaflet.",
    center:[51.885545,4.548839],view:[51.8855001,4.5489119],pitch:-0.071,radius:1.8,clearance:0,
    pose:[[6.8494,2.8221,6.8494],[0.0,2.5152,0.0],49]
  },
  // Op trottoir · Drie witte op hoekpunten geplaatste platen, elkaar in evenwicht houdend · Beton (later wit geschilderd) · Per plaat: 750 x 750 x 20 cm. BGT offset E/S (m) 0, 16.
  'polder-hommage-aan-oud-en-van-doesburg':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"Hommage aan Oud en Van Doesburg",artist:"Lucien den Arend",year:1986,type:'sculpture',
    material:"Painted concrete",place:"Mathenesserweg 207C, Rotterdam, Netherlands",estimatedHeight:10.6,
    tags:["Rotterdam","BKOR","hommage aan oud en van doesburg","painted concrete"],
    credits:[{"id":"lucien-den-arend","name":"Lucien den Arend","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/hommage-aan-oud-en-van-doesburg/"}],
    source:"https://www.bkor.nl/beeld/hommage-aan-oud-en-van-doesburg/",
    hint:"Look for white squares balanced on their corners.",
    fact:"Each square in Lucien den Arend’s tribute to Oud and Van Doesburg measures 7.5 metres across but only 20 centimetres thick. They started out grey.",
    center:[51.913174,4.434134],view:[51.9130302,4.434134],pitch:-0.176,radius:6,clearance:0,
    pose:[[0.0,4.3195,19.27],[0.0,5.4458,0.0],49]
  },
  // Aan de kade · Gestileerde scheepsboeg met groep bronzen figuren aan voet · Aluminium en brons · Hoogte 46 m. BGT offset E/S (m) 16, 16.
  'polder-de-boeg':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/de-boeg/",
    model:'polder',name:"De boeg",artist:"Frederico Carasso",year:1956,type:'sculpture',
    material:"Aluminium and bronze",place:"Boompjeskade, Rotterdam, Netherlands",height:46,
    tags:["Rotterdam","BKOR","de boeg","aluminium and bronze"],
    credits:[{"id":"frederico-carasso","name":"Frederico Carasso","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/de-boeg/"}],
    source:"https://www.bkor.nl/beeld/de-boeg/",
    hint:"Find the great metal prow above the riverbank.",
    fact:"Frederico Carasso made a ship’s bow rise 46 metres above the quay. Walk up to its foot and the scale changes to that of the bronze figures.",
    center:[51.912327,4.48453],view:[51.9121832,4.4847632],pitch:-0.664,radius:6,clearance:0,
    pose:[[56.4377,13.2276,56.4377],[0.0,22.8726,0.0],49]
  },
  // Op kade onderaan Erasmusbrug · Veelkleurig ijzeren beeld · Staal · Hoogte 5.50 m. BGT offset E/S (m) 0, 8.
  'polder-marathonbeeld':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/marathonbeeld/",
    model:'polder',name:"Marathonbeeld",artist:"Henk Visch",year:2001,type:'sculpture',
    material:"Painted steel",place:"Willemsplein 90, Rotterdam, Netherlands",height:5.5,
    tags:["Rotterdam","BKOR","marathonbeeld","painted steel"],
    credits:[{"id":"henk-visch","name":"Henk Visch","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/marathonbeeld/"}],
    source:"https://www.bkor.nl/beeld/marathonbeeld/",
    hint:"Find a patchwork of colour beside the Erasmus Bridge.",
    fact:"Henk Visch chose twenty colours for the many nationalities in Rotterdam’s marathon. The plaques below record the winners’ names.",
    center:[51.911951,4.482978],view:[51.9118791,4.482978],pitch:-0.089,radius:2,clearance:0,
    pose:[[0.0,2.9205,10.079],[0.0,2.75,0.0],49]
  },
  // In het gras · Grote rood gele sculptuur die eruit ziet als een schietschijf · Staal · ∅ 1.70 m. BGT offset E/S (m) -3, -7.
  'polder-schietschijf':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"Schietschijf",artist:"Gust Romijn",year:1966,type:'sculpture',
    material:"Painted steel",place:"Linker Veerdam 9, Rotterdam, Netherlands",estimatedHeight:2.35,
    tags:["Rotterdam","BKOR","schietschijf","painted steel"],
    credits:[{"id":"gust-romijn","name":"Gust Romijn","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/schietschijf/"}],
    source:"https://www.bkor.nl/beeld/schietschijf/",
    hint:"Look for a red and yellow target on the lawn.",
    fact:"Rotterdam officials bought Gust Romijn’s target on the spot when they saw it in his studio. Its first park had the nickname Sausage Wood.",
    center:[51.901835,4.481354],view:[51.9018979,4.4813103],pitch:0.08,radius:1.2,clearance:0,
    pose:[[-1.6849,1.3844,-3.9318],[0.0,1.1855,0.0],49]
  },
  // Aan het water · Bronzen boom gesteund door echte bomen · Brons · 9 x 5.5 x 5.6 m. BGT offset E/S (m) -13, 3.
  'polder-elevazione':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/elevazione/",
    model:'polder',name:"Elevazione",artist:"Giuseppe Penone",year:2001,type:'sculpture',
    material:"Bronze",place:"Eendrachtsweg 45a, Rotterdam, Netherlands",height:9,
    tags:["Rotterdam","BKOR","elevazione","bronze"],
    credits:[{"id":"giuseppe-penone","name":"Giuseppe Penone","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/elevazione/"}],
    source:"https://www.bkor.nl/beeld/elevazione/",
    hint:"Look for a tree whose roots hang in the air.",
    fact:"Giuseppe Penone reversed the usual arrangement of tree and stake. Four living alders support a life-size bronze cast of a tree with its crown cut off.",
    center:[51.913996,4.475389],view:[51.913969,4.4751995],pitch:-0.162,radius:3.4,clearance:0,
    pose:[[-16.4465,3.6391,3.7954],[0.0,4.385,0.0],49]
  },
  // Op het gras naast het museum · Vrijstaand silhouet van een zwarte kraai · Metaal · 6 x 6 m. BGT offset E/S (m) 6, 8.
  'polder-zwarte-kraai':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/zwarte-kraai/",
    model:'polder',name:"Zwarte kraai",artist:"Florentijn Hofman",year:2006,type:'sculpture',
    material:"Metal",place:"Westzeedijk 345, Rotterdam, Netherlands",height:6,
    tags:["Rotterdam","BKOR","zwarte kraai","metal"],
    credits:[{"id":"florentijn-hofman","name":"Florentijn Hofman","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/zwarte-kraai/"}],
    source:"https://www.bkor.nl/beeld/zwarte-kraai/",
    hint:"Find the black bird beside the natural history museum.",
    fact:"A story about three taps at a window on a stormy night inspired Florentijn Hofman’s crow. Its silhouette is six metres high.",
    center:[51.911075,4.472593],view:[51.9110031,4.4726805],pitch:-0.092,radius:3.3,clearance:0,
    pose:[[6.2815,3.1372,8.3753],[0.0,3.0992,0.0],49]
  },
  // In het gras · Zittend zwijntje op sokkel · Brons · 43 x 30 x 56 cm. BGT offset E/S (m) 3, -4.
  'polder-everzwijn':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"Everzwijn",artist:"Tom Waakop Reijers",year:1977,type:'sculpture',
    material:"Bronze",place:"Park Vossendijk 297, Rotterdam, Netherlands",estimatedHeight:1.1,
    tags:["Rotterdam","BKOR","everzwijn","bronze"],
    credits:[{"id":"tom-waakop-reijers","name":"Tom Waakop Reijers","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/everzwijn/"}],
    source:"https://www.bkor.nl/beeld/everzwijn/",
    hint:"Look for a seated boar in the garden.",
    fact:"Tom Waakop Reijers gave this wild boar a sitting pose. The little bronze marks an industrial anniversary, 75 years of Shell’s refinery.",
    center:[51.851937,4.354397],view:[51.851973,4.3544407],pitch:0.224,radius:.64,clearance:0,
    pose:[[1.19,0.9693,-1.5873],[0.0,0.5509,0.0],49]
  },
  // Op grasveld met speelterrein · Object van twee rode harten · Staal · 500 x 235 x 0.8 cm. BGT offset E/S (m) 3, 8.
  'polder-twee-harten':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/twee-harten/",
    model:'polder',name:"Twee harten",artist:"Arie Berkulin",year:1990,type:'sculpture',
    material:"Painted steel",place:"Gordelpad 39, Rotterdam, Netherlands",height:5,
    tags:["Rotterdam","BKOR","twee harten","painted steel"],
    credits:[{"id":"arie-berkulin","name":"Arie Berkulin","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/twee-harten/"}],
    source:"https://www.bkor.nl/beeld/twee-harten/",
    hint:"Find a pair of red hearts, one above the other.",
    fact:"Arie Berkulin cut two hearts from steel just eight millimetres thick. A bend at the foot brings the flat drawing out into space.",
    center:[51.940667,4.482301],view:[51.9405951,4.4823447],pitch:-0.058,radius:1.45,clearance:0,
    pose:[[3.1535,2.7594,8.4078],[0.0,2.4198,0.0],49]
  },
  // In groene berm · Rode verticale zuil met twee ronde vormen · Staal · Hoogte 9 m. BGT offset E/S (m) 6, -2.
  'polder-de-dobber':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/de-dobber/",
    model:'polder',name:"De dobber",artist:"Gust Romijn",year:1966,type:'sculpture',
    material:"Painted steel",place:"Stadionlaan, Rotterdam, Netherlands",height:9,
    tags:["Rotterdam","BKOR","de dobber","painted steel"],
    credits:[{"id":"gust-romijn","name":"Gust Romijn","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/de-dobber/"}],
    source:"https://www.bkor.nl/beeld/de-dobber/",
    hint:"Find a red fishing float on dry land.",
    fact:"Gust Romijn called this period his Cool Years. His nine-metre red float can be spotted all the way from De Kuip stadium.",
    center:[51.893696,4.529648],view:[51.893714,4.5297355],pitch:-0.332,radius:1.45,clearance:0,
    pose:[[15.1894,3.829,-5.0628],[0.0,4.5323,0.0],49]
  },
  // In het gras · Groepje van drie houten appels en één losstaande appel · Kambalahout · ∅ 2 m per appel. BGT offset E/S (m) -4, 8.
  'polder-appels':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"Appels",artist:"Kees Franse",year:1973,type:'sculpture',
    material:"Kambala wood",place:"Heemraadssingel 184E, Rotterdam, Netherlands",estimatedHeight:2.25,
    tags:["Rotterdam","BKOR","appels","kambala wood"],
    credits:[{"id":"kees-franse","name":"Kees Franse","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/appels/"}],
    source:"https://www.bkor.nl/beeld/appels/",
    hint:"Find the apple that rolled away from the other three.",
    fact:"Kees Franse set four enormous wooden apples along the canal where he lived and worked. Each measures two metres across.",
    center:[51.91552,4.455242],view:[51.9154481,4.4551837],pitch:0.073,radius:4.8,clearance:0,
    pose:[[-2.9446,1.305,5.8892],[0.0,1.1454,0.0],49]
  },
  // Op de kade · Vijf vouwbootjes in roze, blauw, groen, geel en oranje · Staal · Vijf boten van 3 x 4 m. BGT offset E/S (m) -30, -15.
  'polder-vijf-papieren-boten':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"Vijf papieren boten",artist:"Florentijn Hofman",year:2010,type:'sculpture',
    material:"Painted steel",place:"Bartel Wiltonkade, Rotterdam, Netherlands",estimatedHeight:3,
    tags:["Rotterdam","BKOR","vijf papieren boten","painted steel"],
    credits:[{"id":"florentijn-hofman","name":"Florentijn Hofman","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/vijf-papieren-boten/"}],
    source:"https://www.bkor.nl/beeld/vijf-papieren-boten/",
    hint:"Find five folds of colour on the waterfront.",
    fact:"Florentijn Hofman brought boats back to a quiet stretch of Schiemond after port traffic moved west. These paper boats are folded from steel.",
    center:[51.902328,4.445567],view:[51.9024628,4.4451297],pitch:0.01,radius:11.5,clearance:0,
    pose:[[-14.8235,1.6105,-7.4117],[0.0,1.4693,0.0],49]
  },
  // Op trottoir tussen de rijbanen · Twee kleurrijke fauteuils · Keramiek · 1.50 x 1.50 m per stuk. BGT offset E/S (m) 3, 4.
  'polder-fauteuils':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"Fauteuils",artist:"Dora Dolz",year:2009,type:'sculpture',
    material:"Ceramic",place:"'s-Gravendijkwal 93, Rotterdam, Netherlands",estimatedHeight:1.5,
    tags:["Rotterdam","BKOR","fauteuils","ceramic"],
    credits:[{"id":"dora-dolz","name":"Dora Dolz","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/fauteuils/"}],
    source:"https://www.bkor.nl/beeld/fauteuils/",
    hint:"Spot two bright armchairs between lanes of traffic.",
    fact:"Dora Dolz’s ceramic armchairs turn a tiny traffic island into a sitting room. The pair arrived after the artist’s death.",
    center:[51.91498,4.463269],view:[51.914944,4.4633127],pitch:0.192,radius:2.3,clearance:0,
    pose:[[1.8643,0.95,2.4858],[0.0,0.6976,0.0],49]
  },
  // In het gras · Bruin liggend konijn met witte stippen · Metaal (voorheen hout) · 250 x 80 cm. BGT offset E/S (m) 0, 5.
  'polder-konijn':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"Konijn",artist:"Ingrid Kruit",year:1983,type:'sculpture',
    material:"Coated metal",place:"Maeterlinckweg 71, Rotterdam, Netherlands",estimatedHeight:0.8,
    tags:["Rotterdam","BKOR","konijn","coated metal"],
    credits:[{"id":"ingrid-kruit","name":"Ingrid Kruit","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/konijn/"}],
    source:"https://www.bkor.nl/beeld/konijn/",
    hint:"Follow the white spots on a brown rabbit.",
    fact:"Ingrid Kruit kept her rabbit low enough for children to climb on. Its first wooden body gave way to coated metal.",
    center:[51.869494,4.516635],view:[51.8694491,4.516635],pitch:0.248,radius:1.45,clearance:0,
    pose:[[0.0,0.95,1.9592],[0.0,0.3722,0.0],49]
  },
  // In plantsoen · Sculptuur van ineengeschoven V-vormen · Staal · 220 x 300 x 350 cm. BGT offset E/S (m) 4, -5.
  'polder-spiraal-ii':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"Spiraal II",artist:"Piet Killaars",year:1982,type:'sculpture',
    material:"Steel",place:"Groene Hilledijk 315, Rotterdam, Netherlands",estimatedHeight:2.2,
    tags:["Rotterdam","BKOR","spiraal ii","steel"],
    credits:[{"id":"piet-killaars","name":"Piet Killaars","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/spiraal-ii/"}],
    source:"https://www.bkor.nl/beeld/spiraal-ii/",
    hint:"Follow the V shapes to the gap in the ring.",
    fact:"Piet Killaars was fascinated by the rules behind growth in nature. In Spiraal II one bent V slips inside the next, stopping just short of a full circle.",
    center:[51.883695,4.504778],view:[51.8837399,4.5048363],pitch:0.105,radius:1.95,clearance:0,
    pose:[[3.2873,1.3251,-4.1103],[0.0,1.1229,0.0],49]
  },
  // In het gras langs wandelpad · Vogel die in zijn eigen borst pikt, met gespreide vleugels en een nest jongen · Steen · 90 x 45 x 250 cm. BGT offset E/S (m) -16, 8.
  'polder-de-pelikaan':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"De pelikaan",artist:"Johan van Berkel",year:1948,type:'sculpture',
    material:"Sand-lime stone and brick",place:"Statigelaantje, Rotterdam, Netherlands",estimatedHeight:2,
    tags:["Rotterdam","BKOR","de pelikaan","sand-lime stone and brick"],
    credits:[{"id":"johan-van-berkel","name":"Johan van Berkel","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/de-pelikaan/"}],
    source:"https://www.bkor.nl/beeld/de-pelikaan/",
    hint:"Look for a bird bending over its nest.",
    fact:"Johan van Berkel carved the pelican pecking at its own breast to feed its chicks, an old Christian image of sacrifice.",
    center:[51.934924,4.528483],view:[51.9348521,4.5282498],pitch:0.042,radius:1.4,clearance:0,
    pose:[[-3.3503,1.16,1.6746],[0.0,1.0286,0.0],49]
  },
  // Op het trottoir · Enorme roodbruine vos met zijn staart omhoog en een plastic zak in zijn bek · Staal, beton, kunststof coating · 16 x 10 m. BGT offset E/S (m) 15, 15.
  'polder-bospoldervos':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/bospoldervos/",
    model:'polder',name:"Bospoldervos",artist:"Florentijn Hofman",year:2020,type:'sculpture',
    material:"Steel, concrete and synthetic coating",place:"Schiedamseweg 280, Rotterdam, Netherlands",height:10,
    tags:["Rotterdam","BKOR","bospoldervos","steel, concrete and synthetic coating"],
    credits:[{"id":"florentijn-hofman","name":"Florentijn Hofman","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/bospoldervos/"}],
    source:"https://www.bkor.nl/beeld/bospoldervos/",
    hint:"Follow the raised tail to the shopping bag.",
    fact:"Florentijn Hofman’s urban fox weighs 65 tonnes. A shopping bag dangling from its jaws makes the sixteen-metre animal look like another customer on the street.",
    center:[51.912141,4.436267],view:[51.9120062,4.4364857],pitch:-0.122,radius:8.4,clearance:0,
    pose:[[12.7636,4.286,12.7636],[0.0,5.0936,0.0],49]
  },
  // In het gras · Twee felrood gelakte stalen kolommen · Staal · 60 x 60 x 700 cm. BGT offset E/S (m) 1, 10.
  'polder-twee-kolommen':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/twee-kolommen/",
    model:'polder',name:"Twee kolommen",artist:"Gust Romijn",year:1977,type:'sculpture',
    material:"Painted steel",place:"Kromme Zandweg 158, Rotterdam, Netherlands",height:7,
    tags:["Rotterdam","BKOR","twee kolommen","painted steel"],
    credits:[{"id":"gust-romijn","name":"Gust Romijn","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/twee-kolommen/"}],
    source:"https://www.bkor.nl/beeld/twee-kolommen/",
    hint:"Look for two bright red strokes against the grass.",
    fact:"Gust Romijn’s columns have travelled from an exhibition hall to a sports park. Their 2024 home is near his former studio on Kromme Zandweg.",
    center:[51.884263,4.459737],view:[51.8841731,4.4597516],pitch:-0.133,radius:2.1,clearance:0,
    pose:[[1.2815,3.3819,12.8147],[0.0,3.5959,0.0],49]
  },
  // Op trottoir · Kegelvormige bronsplastiek · Brons · 325 x 150 x 250 cm. BGT offset E/S (m) 3, 4.
  'polder-cone-male':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"Cone (male)",artist:"Per Abramsen",year:1984,type:'sculpture',
    material:"Bronze and concrete",place:"Burgemeester Baumannlaan 123B, Rotterdam, Netherlands",estimatedHeight:3.25,
    tags:["Rotterdam","BKOR","cone male","bronze and concrete"],
    credits:[{"id":"per-abramsen","name":"Per Abramsen","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/cone-male/"}],
    source:"https://www.bkor.nl/beeld/cone-male/",
    hint:"Look for overlapping metal plates leaning over the pavement.",
    fact:"Per Abramsen tipped a bronze cone out over its pedestal to suggest a man. Its female counterpart stands several hundred metres away in Overschie.",
    center:[51.93694,4.427327],view:[51.936904,4.4273707],pitch:0.047,radius:1.85,clearance:0,
    pose:[[3.9297,2.0927,5.2397],[0.0,1.788,0.0],49]
  },
  // In het grasveld · Omhooggaande figuur met bovenaan een bronzen kraag · Azobé hout en brons · Hoogte 4.50 m. BGT offset E/S (m) -36, -7.
  'polder-menhir':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/menhir/",
    model:'polder',name:"Menhir",artist:"Huib Noorlander",year:1991,type:'sculpture',
    material:"Azobé hardwood and bronze",place:"Park Rozenburg Waldeck-Pyrmontlaan 10, Rotterdam, Netherlands",height:4.5,
    tags:["Rotterdam","BKOR","menhir","azobé hardwood and bronze"],
    credits:[{"id":"huib-noorlander","name":"Huib Noorlander","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/menhir/"}],
    source:"https://www.bkor.nl/beeld/menhir/",
    hint:"Find a timber post wearing a bronze collar.",
    fact:"Huib Noorlander wrapped the top of a hardwood post in bronze. The nickname Maasbeeld honours Galerie Maas, which gave it to the neighbourhood for its fiftieth anniversary.",
    center:[51.928238,4.513264],view:[51.9283009,4.5127392],pitch:-0.008,radius:1.3,clearance:0,
    pose:[[-7.9122,2.7157,-1.5381],[0.0,2.3408,0.0],49]
  },
  // In het gras · Rode en blauwe zuil met bollingen · Metaal · Hoogte 7 m. BGT offset E/S (m) 0, 10.
  'polder-groeielementen':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/groeielementen/",
    model:'polder',name:"Groeielementen",artist:"Leen Droppert",year:1972,type:'sculpture',
    material:"Painted metal",place:"Fazantenpad 1, Rozenburg, Netherlands",height:7,
    tags:["Rotterdam","BKOR","groeielementen","painted metal"],
    credits:[{"id":"leen-droppert","name":"Leen Droppert","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/groeielementen/"}],
    source:"https://www.bkor.nl/beeld/groeielementen/",
    hint:"Look for red and blue columns swelling out of the grass.",
    fact:"Leen Droppert’s Groeielementen survived the demolition of their school. After four years in storage the two columns sprouted again on Fazantenpad.",
    center:[51.906842,4.238404],view:[51.9067521,4.238404],pitch:-0.133,radius:2,clearance:0,
    pose:[[0.0,3.3992,12.555],[0.0,3.6078,0.0],49]
  },
  // Op stenen podium · Gemetselde baksteen obelisk op beton ballen op stenen podium · Steen · 800 x 250 x 250 cm. BGT offset E/S (m) 0, 11.
  'polder-obelisk':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/obelisk/",
    model:'polder',name:"Obelisk",artist:"Herman Makkink",year:1991,type:'sculpture',
    material:"Brick, concrete and stone",place:"Frederikstraat 43, Rotterdam, Netherlands",height:8,
    tags:["Rotterdam","BKOR","obelisk","brick, concrete and stone"],
    credits:[{"id":"herman-makkink","name":"Herman Makkink","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/obelisk/"}],
    source:"https://www.bkor.nl/beeld/obelisk/",
    hint:"Find the turquoise point resting on black balls.",
    fact:"Herman Makkink gave the ancient obelisk a precarious footing. Four black spheres carry its weight, right down to the last turquoise brick.",
    center:[51.932028,4.491496],view:[51.9319291,4.491496],pitch:-0.159,radius:2,clearance:0,
    pose:[[0.0,3.4966,14.5824],[0.0,3.9613,0.0],49]
  },
  // In winkelgebied · Sculptuur van twee spelende beertjes · Brons · 50 x 60 x 50 cm. BGT offset E/S (m) 0, 2.
  'polder-spelende-beertjes':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"Spelende beertjes",artist:"Anne Grimdalen",year:1956,type:'sculpture',
    material:"Bronze",place:"Lijnbaan 51, Rotterdam, Netherlands",estimatedHeight:0.88,
    tags:["Rotterdam","BKOR","spelende beertjes","bronze"],
    credits:[{"id":"anne-grimdalen","name":"Anne Grimdalen","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/spelende-beertjes/"}],
    source:"https://www.bkor.nl/beeld/spelende-beertjes/",
    hint:"Look down for two bears at play.",
    fact:"Anne Grimdalen’s bears celebrate the friendship between Oslo and Rotterdam. Their low pedestal puts the wrestling match at a small child’s eye level.",
    center:[51.922092,4.476202],view:[51.922074,4.476202],pitch:0.552,radius:.63,clearance:0,
    pose:[[0.0,0.95,1.7025],[0.0,0.4018,0.0],49]
  },
  // In urnentuin · Gietijzeren Thonet-stoel · Gietijzer · Ware grootte. BGT offset E/S (m) -5, 7.
  'polder-de-stoel-van-ficheroux':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"De stoel van Ficheroux",artist:"Mathieu Ficheroux",year:2008,type:'sculpture',
    material:"Cast iron",place:"Begraafplaats St. Laurentius, Rotterdam, Netherlands",estimatedHeight:0.91,
    tags:["Rotterdam","BKOR","de stoel van ficheroux","cast iron"],
    credits:[{"id":"mathieu-ficheroux","name":"Mathieu Ficheroux","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/de-stoel-van-ficheroux/"}],
    source:"https://www.bkor.nl/beeld/de-stoel-van-ficheroux/",
    hint:"Seek a single bentwood silhouette in the urn garden.",
    fact:"Mathieu Ficheroux turned the curves of a Thonet chair into heavy cast iron. The last surviving chair found shelter in the cemetery’s urn garden.",
    center:[51.934672,4.495657],view:[51.9346091,4.4955841],pitch:0.141,radius:.49,clearance:0,
    pose:[[-0.9511,0.95,1.332],[0.0,0.4449,0.0],49]
  },
  // Op het plein · Verticale kolommen plaatstaal met gekleurde verticale neonarmaturen · Neonarmaturen en staal · Hoogte 2.50 tot 5 m. BGT offset E/S (m) 6, -8.
  'polder-question-of-balance':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/question-of-balance/",
    model:'polder',name:"Question of Balance",artist:"Toni Burgering",year:2006,type:'sculpture',
    material:"Steel and neon",place:"Evenaar 189, Rotterdam, Netherlands",height:5,
    tags:["Rotterdam","BKOR","question of balance","steel and neon"],
    credits:[{"id":"toni-burgering","name":"Toni Burgering","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/question-of-balance/"}],
    source:"https://www.bkor.nl/beeld/question-of-balance/",
    hint:"Look for the tallest green line between red and blue.",
    fact:"Toni Burgering gave hope the tallest column in Question of Balance. Pink, pale blue and yellow soften the clash between the two ends.",
    center:[51.944276,4.560879],view:[51.9443479,4.5609665],pitch:-0.05,radius:3.3,clearance:0,
    pose:[[5.388,2.7924,-7.184],[0.0,2.5,0.0],49]
  },
  // Op trottoir · Open architectonische constructie in oranjerode menie met overblijfselen van de oude Delftse Poort op sokkels · Staal · 13 x 18 x 18 m. BGT offset E/S (m) 16, 16.
  'polder-nieuwe-delftse-poort':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"Nieuwe Delftse Poort",artist:"Cor Kraat",year:1995,type:'sculpture',
    material:"Painted steel and historic masonry",place:"Haagseveer 7, Rotterdam, Netherlands",estimatedHeight:13,
    tags:["Rotterdam","BKOR","nieuwe delftse poort","painted steel and historic masonry"],
    credits:[{"id":"cor-kraat","name":"Cor Kraat","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/nieuwe-delftse-poort/"}],
    source:"https://www.bkor.nl/beeld/nieuwe-delftse-poort/",
    hint:"Find the orange outline of a vanished city gate.",
    fact:"Cor Kraat rebuilt the Delftse Poort in open steelwork. Among those orange lines sit pieces of the old gate kept in storage since the bombing of Rotterdam.",
    center:[51.924558,4.480296],view:[51.9244142,4.4805292],pitch:-0.169,radius:12.8,clearance:0,
    pose:[[22.2443,5.4228,22.2443],[0.0,7.0654,0.0],49]
  },
  // Op het plein · Twee staande kokers van oranjerood gelakt staal, in krulvorm eindigend · Staal · 100 x 20 x 400 cm. BGT offset E/S (m) 0, 6.
  'polder-gekrulde-linten':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/gekrulde-linten/",
    model:'polder',name:"Gekrulde linten",artist:"Ineke Visser",year:1984,type:'sculpture',
    material:"Painted steel",place:"Poolsterplein 100-161, Rotterdam, Netherlands",height:4,
    tags:["Rotterdam","BKOR","gekrulde linten","painted steel"],
    credits:[{"id":"ineke-visser","name":"Ineke Visser","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/gekrulde-linten/"}],
    source:"https://www.bkor.nl/beeld/gekrulde-linten/",
    hint:"Find the two scarlet curls on the square.",
    fact:"Ineke Visser sent two square steel tubes straight up before curling their ends. Walk around them and the red strokes cross and uncross.",
    center:[51.947169,4.555512],view:[51.9471151,4.555512],pitch:-0.013,radius:1.65,clearance:0,
    pose:[[0.0,2.3162,7.3107],[0.0,1.9744,0.0],49]
  },
  // Op bestrating aan de kade · Draaibare scheepshoorn, die het omgevingsgeluid versterkt · RVS · 120 x 120 x 220 cm. BGT offset E/S (m) -1, 4.
  'polder-scheepshoorn':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"Scheepshoorn",artist:"Michiel van Bakel",year:2006,type:'sculpture',
    material:"Stainless steel",place:"Antwerpse Hoofd, Rotterdam, Netherlands",estimatedHeight:2.2,
    tags:["Rotterdam","BKOR","scheepshoorn","stainless steel"],
    credits:[{"id":"michiel-van-bakel","name":"Michiel van Bakel","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/scheepshoorn/"}],
    source:"https://www.bkor.nl/beeld/scheepshoorn/",
    hint:"Find the trumpet flower on the quay.",
    fact:"Michiel van Bakel made a steel flower you can aim at passing boats. Its flared mouth gathers and amplifies the sounds of the river.",
    center:[51.916609,4.502501],view:[51.916573,4.5024864],pitch:0.163,radius:1,clearance:0,
    pose:[[-1.0522,1.3763,4.2077],[0.0,1.1809,0.0],49]
  },
  // Op het gras · Sculptuur in de vorm van een palmboom met een veelkleurige stam · Kunststof en staal · Hoogte 6 m. BGT offset E/S (m) -7, 4.
  'polder-de-palm':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/de-palm/",
    model:'polder',name:"De palm",artist:"Klaar van der Lippe",year:2002,type:'sculpture',
    material:"Acrylic and steel",place:"Heemraadsplein 22-23, Rotterdam, Netherlands",height:6,
    tags:["Rotterdam","BKOR","de palm","acrylic and steel"],
    credits:[{"id":"klaar-van-der-lippe","name":"Klaar van der Lippe","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/de-palm/"}],
    source:"https://www.bkor.nl/beeld/de-palm/",
    hint:"Find a palm with a striped trunk.",
    fact:"Klaar van der Lippe chose a palm after talking with neighbours from many parts of the world. The bright overlapping scales hide a steel core.",
    center:[51.912309,4.454132],view:[51.912273,4.45403],pitch:-0.114,radius:2.7,clearance:0,
    pose:[[-9.394,3.2598,5.368],[0.0,3.1732,0.0],49]
  },
  // Grasveld · Figuratieve staande koe in wit zandsteen op stelconplaat · Steen · 160 x 80 x 250 cm. BGT offset E/S (m) 4, -3.
  'polder-koe':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"Koe",artist:"Robbert Jan F. Donker",year:1976,type:'sculpture',
    material:"White sandstone",place:"Berlagepad 10, Rotterdam, Netherlands",estimatedHeight:1.6,
    tags:["Rotterdam","BKOR","koe","white sandstone"],
    credits:[{"id":"robbert-jan-f-donker","name":"Robbert Jan F. Donker","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/koe/"}],
    source:"https://www.bkor.nl/beeld/koe/",
    hint:"Look for a pale cow beside Berlagepad.",
    fact:"Robbert Jan F. Donker spent about three months of 1976 carving this cow. Its broad white back and sturdy legs all come from sandstone.",
    center:[51.942666,4.553163],view:[51.942693,4.5532213],pitch:0.184,radius:1.6,clearance:0,
    pose:[[2.5863,0.95,-1.9397],[0.0,0.7997,0.0],49]
  },
  // In het gras · Sculptuur van uitgeklapte onderdelen zeecontainer · Gebruikt staal · 3 x 3 x 7 m. BGT offset E/S (m) 30, 0.
  'polder-container-origami':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/container-origami/",
    model:'polder',name:"Container origami",artist:"Ron Nout, Femke Bijlsma, Allard & Wouter Roeterink",year:2007,type:'sculpture',
    material:"Reused corrugated steel",place:"Waalhavenweg, Rotterdam, Netherlands",height:7,
    tags:["Rotterdam","BKOR","container origami","reused corrugated steel"],
    credits:[{"id":"ron-nout","name":"Ron Nout","aliases":[],"creator":true,"role":"artist","source":"https://www.bkor.nl/beeld/container-origami/"},{"id":"femke-bijlsma","name":"Femke Bijlsma","aliases":[],"creator":true,"role":"architect","source":"https://www.bkor.nl/beeld/container-origami/"},{"id":"allard-roeterink","name":"Allard Roeterink","aliases":[],"creator":true,"role":"designer","source":"https://www.bkor.nl/beeld/container-origami/"},{"id":"wouter-roeterink","name":"Wouter Roeterink","aliases":[],"creator":true,"role":"designer","source":"https://www.bkor.nl/beeld/container-origami/"}],
    source:"https://www.bkor.nl/beeld/container-origami/",
    hint:"Look for a shipping container unfolding like paper.",
    fact:"Ron Nout, Femke Bijlsma and the Roeterink brothers treated a shipping container as a sheet of origami paper. The folds rise seven metres at the entrance to Heijplaat.",
    center:[51.888798,4.424414],view:[51.888798,4.4248513],pitch:-0.045,radius:2.3,clearance:0,
    pose:[[13.0191,3.5275,0.0],[0.0,3.7592,0.0],49]
  },
  // In het gras bij speelelementen · Bronzen sculptuur op een betonnen ei, met daaromheen nog drie eieren · Brons en beton · Hoogste ca. 150 cm. BGT offset E/S (m) 0, -5.
  'polder-de-grutto-op-het-ei':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"De grutto op het ei",artist:"Leo van Oudheusden",year:1971,type:'sculpture',
    material:"Bronze and concrete",place:"Gruttostraat 2, Rozenburg, Netherlands",estimatedHeight:1.5,
    tags:["Rotterdam","BKOR","de grutto op het ei","bronze and concrete"],
    credits:[{"id":"leo-van-oudheusden","name":"Leo van Oudheusden","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/de-grutto-op-het-ei/"}],
    source:"https://www.bkor.nl/beeld/de-grutto-op-het-ei/",
    hint:"Find a long-billed bird perched on an egg.",
    fact:"Leo van Oudheusden perched a bronze godwit on an upright concrete egg. Three more eggs lie in the grass like clues to a hatching.",
    center:[51.907958,4.237875],view:[51.9080029,4.237875],pitch:0.192,radius:2.1,clearance:0,
    pose:[[0.0,0.95,-3.296],[0.0,0.6412,0.0],49]
  },
  // In het plantsoen · Plastiek van figuur op paard op sokkel · Brons · 120 x 40 x 100 cm. BGT offset E/S (m) -6, 7.
  'polder-het-rotterdamse-trekpaard':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"Het Rotterdamse trekpaard",artist:"Gérard Héman",year:1991,type:'sculpture',
    material:"Bronze",place:"Nassauhavenpark Nijverheidstraat 53, Rotterdam, Netherlands",estimatedHeight:1.94,
    tags:["Rotterdam","BKOR","het rotterdamse trekpaard","bronze"],
    credits:[{"id":"gerard-heman","name":"Gérard Héman","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/het-rotterdamse-trekpaard/"}],
    source:"https://www.bkor.nl/beeld/het-rotterdamse-trekpaard/",
    hint:"Look for the rider by Villa van Waning.",
    fact:"Gérard Héman’s draught horse spent thirty years on a care home terrace. A grandson of the firm’s founder helped bring it back to the cement works site.",
    center:[51.911827,4.508919],view:[51.9117641,4.5088315],pitch:0.085,radius:1,clearance:0,
    pose:[[-2.2864,1.133,2.6665],[0.0,0.973,0.0],49]
  },
  // Op het podium van het amfitheater · Sculptuur van een rode opengeklapte paraplu, staand op handvat · Geverfd staal · Hoogte 4 m. BGT offset E/S (m) 0, 6.
  'polder-de-paraplu':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/de-paraplu/",
    model:'polder',name:"De paraplu",artist:"Hans Citroen",year:1994,type:'sculpture',
    material:"Painted steel",place:"Hendersonplaats 7, Rotterdam, Netherlands",height:4,
    tags:["Rotterdam","BKOR","de paraplu","painted steel"],
    credits:[{"id":"hans-citroen","name":"Hans Citroen","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/de-paraplu/"}],
    source:"https://www.bkor.nl/beeld/de-paraplu/",
    hint:"Find the red canopy balanced on its handle.",
    fact:"Hans Citroen thought performers on the open-air stage needed a roof. His gift for Ommoord’s 25th anniversary was a four-metre red umbrella.",
    center:[51.96106,4.543679],view:[51.9610061,4.543679],pitch:-0.013,radius:2.15,clearance:0,
    pose:[[0.0,2.415,6.9502],[0.0,2.0918,0.0],49]
  },
  // In de buurttuin Tuin van Noord · Constructivistische V-vorm van twee trappen uit de voormalige gevangenis op hoge sokkel · Gepoedercoat staal, geschilderd gietijzer, touw (kunststof), betonplaten (sokkel) · 640 x 760 x 130 cm. BGT offset E/S (m) -2, 10.
  'polder-parabola-blues':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"Parabola Blues",artist:"Madeleine Berkhemer",year:2021,type:'sculpture',
    material:"Powder-coated steel, painted cast iron, synthetic cord and concrete",place:"Vrouwe Justitiahof 103, Rotterdam, Netherlands",estimatedHeight:6.4,
    tags:["Rotterdam","BKOR","parabola blues","powder-coated steel, painted cast iron, synthetic cord and concrete"],
    credits:[{"id":"madeleine-berkhemer","name":"Madeleine Berkhemer","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/parabola-blues/"}],
    source:"https://www.bkor.nl/beeld/parabola-blues/",
    hint:"Look for golden threads between two flights of steps.",
    fact:"Madeleine Berkhemer rescued two staircases from the former prison. Only golden cords cross from one flight to the other, high above the garden.",
    center:[51.932399,4.478062],view:[51.9323091,4.4780328],pitch:-0.106,radius:4.2,clearance:0,
    pose:[[-2.2758,3.2428,11.378],[0.0,3.2689,0.0],49]
  },
  // Op het plein · Gedenkteken in de vorm van een verwrongen raam en tafel · Metaal en RVS · 220 x 100 x 180 cm. BGT offset E/S (m) 0, 4.
  'polder-schitterende-scherf':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"Schitterende scherf",artist:"Hans Muller",year:2020,type:'sculpture',
    material:"Metal and stainless steel",place:"Treubstraat 4, Rotterdam, Netherlands",estimatedHeight:2.2,
    tags:["Rotterdam","BKOR","schitterende scherf","metal and stainless steel"],
    credits:[{"id":"hans-muller","name":"Hans Muller","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/schitterende-scherf/"}],
    source:"https://www.bkor.nl/beeld/schitterende-scherf/",
    hint:"Find a bent window and an unbroken shard.",
    fact:"Hans Muller twisted a window and table to recall a wartime explosion on Treubstraat. A single shard piercing the tabletop remains intact.",
    center:[51.933547,4.462995],view:[51.933511,4.462995],pitch:0.167,radius:1.5,clearance:0,
    pose:[[0.0,1.276,4.1144],[0.0,1.0357,0.0],49]
  },
  // In het gras · Tweeledig kunstwerk bestaande uit de oude sokkel van Erasmus en een grote weerspiegelende gedachte- of tekstballon · Steen en roestvrijstaal · Hoogte 5 m. BGT offset E/S (m) -4, -7.
  'polder-der-stein-des-weisen':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/der-stein-des-weisen/",
    model:'polder',name:"Der Stein des Weisen",artist:"Kathrin Schlegel",year:2018,type:'sculpture',
    material:"Stone, glass and stainless steel",place:"Burgemeester Oudlaan 50, Rotterdam, Netherlands",height:5,
    tags:["Rotterdam","BKOR","der stein des weisen","stone, glass and stainless steel"],
    credits:[{"id":"kathrin-schlegel","name":"Kathrin Schlegel","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/der-stein-des-weisen/"},{"id":"hendrick-de-keyser","name":"Hendrick de Keyser","aliases":[],"creator":false,"role":"original pedestal","source":"https://www.bkor.nl/beeld/der-stein-des-weisen/"}],
    source:"https://www.bkor.nl/beeld/der-stein-des-weisen/",
    hint:"Look for a silver thought bubble in the grass.",
    fact:"Kathrin Schlegel put Erasmus’s pedestal from 1622 under glass. Beside it, a giant mirrored thought bubble gives the onlooker a place in the work.",
    center:[51.919412,4.52623],view:[51.9194749,4.5261717],pitch:-0.062,radius:4.1,clearance:0,
    pose:[[-4.5056,2.7446,-7.8847],[0.0,2.4872,0.0],49]
  },
  // Op plein · Sculptuur met een granieten zuil (abstrahering van een boomstam) met slagschaduwen van het silhouet van het gebladerte op een cirkelvormig plateau · Graniet, granito, arduin · Zuil ∅ 50 cm x 160  ·  Plateau ∅ 600 x 25 cm. BGT offset E/S (m) 0, -7.
  'polder-schaduwboom':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"Schaduwboom",artist:"Marinus Boezem",year:1983,type:'sculpture',
    material:"Granite, terrazzo and bluestone",place:"Ambachtsplein 35-44, Rotterdam, Netherlands",estimatedHeight:1.85,
    tags:["Rotterdam","BKOR","schaduwboom","granite, terrazzo and bluestone"],
    credits:[{"id":"marinus-boezem","name":"Marinus Boezem","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/schaduwboom/"}],
    source:"https://www.bkor.nl/beeld/schaduwboom/",
    hint:"Look for a tree with two shadows and no leaves.",
    fact:"Marinus Boezem set two times of day in stone. The morning shadow is black, the evening one grey, and both stay put at noon.",
    center:[51.965519,4.570801],view:[51.9655819,4.570801],pitch:0.117,radius:3.1,clearance:0,
    pose:[[0.0,1.073,-5.2957],[0.0,0.6878,0.0],49]
  },
  // In het gras · Witte kip met twee eieren · Hout en beton · Hoogte 180 cm. BGT offset E/S (m) 4, 6.
  'polder-de-ommoordse-kip':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/de-ommoordse-kip/",
    model:'polder',name:"De Ommoordse kip",artist:"Ingrid Kruit",year:1983,type:'sculpture',
    material:"Wood, metal and concrete",place:"Nansenplaats 4, Rotterdam, Netherlands",height:1.8,
    tags:["Rotterdam","BKOR","de ommoordse kip","wood, metal and concrete"],
    credits:[{"id":"ingrid-kruit","name":"Ingrid Kruit","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/de-ommoordse-kip/"},{"id":"danny-van-walsum","name":"Danny van Walsum","aliases":[],"creator":false,"role":"2021 reconstruction","source":"https://www.bkor.nl/beeld/de-ommoordse-kip/"}],
    source:"https://www.bkor.nl/beeld/de-ommoordse-kip/",
    hint:"Find a white hen and two cream eggs.",
    fact:"Ingrid Kruit’s hen started out brown and black. It even turned orange for the World Cup before settling on white with yellow legs.",
    center:[51.965482,4.544429],view:[51.9654281,4.5444873],pitch:0.117,radius:2.1,clearance:0,
    pose:[[2.854,1.044,4.281],[0,0.576,0],49]
  },
  // Op bestrating aan rand van het plein · Nijlpaard met bloemmotieven op de rug · Steen · 100 x 70 x 150 cm. BGT offset E/S (m) 0, 3.
  'polder-nijlpaard':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"Nijlpaard",artist:"Robbert Jan F. Donker",year:1970,type:'sculpture',
    material:"French sand-lime stone",place:"Afrikaanderplein 37, Rotterdam, Netherlands",estimatedHeight:1,
    tags:["Rotterdam","BKOR","nijlpaard","french sand-lime stone"],
    credits:[{"id":"robbert-jan-f-donker","name":"Robbert Jan F. Donker","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/nijlpaard/"}],
    source:"https://www.bkor.nl/beeld/nijlpaard/",
    hint:"Search for flowers on a hippo’s back.",
    fact:"Robbert Jan F. Donker gave his stone hippo flowers but no eyes. From the outset, the plan was to let the animal weather away.",
    center:[51.899925,4.50267],view:[51.899898,4.50267],pitch:0.375,radius:1,clearance:0,
    pose:[[0,0.95,2.45],[0,0.32,0],49]
  },
  // Op de stoep naast café Timmer · Plastiek van zittende hond met drol · Brons · Hoogte 50 cm. BGT offset E/S (m) 0, 2.
  'polder-fikkie':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/fikkie/",
    model:'polder',name:"Fikkie",artist:"Joeki Simak",year:1963,type:'sculpture',
    material:"Bronze",place:"Oude Binnenweg 120, Rotterdam, Netherlands",height:0.5,
    tags:["Rotterdam","BKOR","fikkie","bronze"],
    credits:[{"id":"joeki-simak","name":"Joeki Simak","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/fikkie/"},{"id":"hans-citroen","name":"Hans Citroen","aliases":[],"creator":false,"role":"bronze addition","source":"https://www.bkor.nl/beeld/fikkie/"}],
    source:"https://www.bkor.nl/beeld/fikkie/",
    hint:"Look for the small dog outside Café Timmer.",
    fact:"Joeki Simak’s Fikkie was abducted three times and returned to the police each time. Hans Citroen later supplied the bronze poop.",
    center:[51.917532,4.475138],view:[51.917514,4.475138],pitch:0.607,radius:.57,clearance:0,
    pose:[[0.0,0.95,1.057],[0.0,0.1697,0.0],49]
  },
  // Op bestrating · Groot veelkleurig gelakte sculptuur · Staal · Hoogte 12 m. BGT offset E/S (m) 6, 15.
  'polder-the-long-thin-yellow-legs-of-architecture':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Published height. Orientation and secondary dimensions estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    dimensionsSource:"https://www.bkor.nl/beeld/the-long-thin-yellow-legs-of-architecture/",
    model:'polder',name:"The Long Thin Yellow Legs of Architecture",artist:"Coop Himmelb(l)au",year:1988,type:'sculpture',
    material:"Painted steel",place:"Vasteland 110, Rotterdam, Netherlands",height:12,
    tags:["Rotterdam","BKOR","the long thin yellow legs of architecture","painted steel"],
    credits:[{"id":"coop-himmelblau","name":"Coop Himmelb(l)au","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/the-long-thin-yellow-legs-of-architecture/"}],
    source:"https://www.bkor.nl/beeld/the-long-thin-yellow-legs-of-architecture/",
    hint:"Follow the yellow legs up into the tangle of steel.",
    fact:"Coop Himmelb(l)au turned a quick sketch into a twelve-metre sculpture. It outgrew its planned spot in front of Café De Unie.",
    center:[51.911443,4.477859],view:[51.9113082,4.4779465],pitch:-0.21,radius:5.4,clearance:0,
    pose:[[8.2978,4.4437,20.7435],[0.0,5.94,0.0],49]
  },
  // Op het grasveld · Beeld van een staande stier · Koperen · messing platen, hout, hardsteen · 180 x 95 x 220 cm. BGT offset E/S (m) 1, -5.
  'polder-muskusos':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"Muskusos",artist:"Tom Waakop Reijers",year:1989,type:'sculpture',
    material:"Copper, brass, wood and stone",place:"Koeweide 39, Rotterdam, Netherlands",estimatedHeight:1.8,
    tags:["Rotterdam","BKOR","muskusos","copper, brass, wood and stone"],
    credits:[{"id":"tom-waakop-reijers","name":"Tom Waakop Reijers","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/muskusos/"}],
    source:"https://www.bkor.nl/beeld/muskusos/",
    hint:"Find the heavy horns on the old cattle market grounds.",
    fact:"Tom Waakop Reijers prized the musk ox’s sweeping back. Artist and neighbours agreed on Koeweide, a reminder of the cattle market that once stood here.",
    center:[51.932168,4.498394],view:[51.9322129,4.4984086],pitch:0.164,radius:1.45,clearance:0,
    pose:[[0.6686,1.044,-3.342],[0.0,0.8401,0.0],49]
  },
  // In het plantsoen · Drie hondjes op verhoogde sokkel · Beton · 2 x 1 m. BGT offset E/S (m) 0, 4.
  'polder-hondjes':{
    survey:"Rounded BKOR site pin. Viewing point estimated on a BGT pedestrian surface. Scale and orientation estimated.",mapPoint:"https://www.bkor.nl/plattegrond/",
    approachSource:"https://api.pdok.nl/lv/bgt/ogc/v1/collections/wegdeel/items",
    model:'polder',name:"Hondjes",artist:"Louis Wolthers",year:1964,type:'sculpture',
    material:"Concrete",place:"Scheepvaartpad, Hoek van Holland, Netherlands",estimatedHeight:1.1,
    tags:["Rotterdam","BKOR","hondjes","concrete"],
    credits:[{"id":"louis-wolthers","name":"Louis Wolthers","aliases":[],"creator":true,"role":"sculptor","source":"https://www.bkor.nl/beeld/hondjes/"}],
    source:"https://www.bkor.nl/beeld/hondjes/",
    hint:"Find the dog facing across the other two.",
    fact:"Louis Wolthers lined up three concrete dogs and turned the middle one sideways. They began as playground companions at a school in Lombardijen.",
    center:[51.976355,4.134796],view:[51.976319,4.134796],pitch:0.277,radius:1.36,clearance:0,
    pose:[[0,0.95,3.332],[0,0.352,0],49]
  },
};
