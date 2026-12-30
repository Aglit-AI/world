// Stanford's 2021 installation, distinct from the Helsinki work of 2022.
// Andrew Brodhead, overhead 0040 and pair 0039 on the artist's page.
// Offsets in east and south metres from the largest stone. Fitted to
// five SEQ planting beds, not the OSM label. Individual sizes estimated.
import {credit} from './artCredits.js'
export const disks=[
  [0,0,1.245],[1.27,-1.69,.79],[-3.47,36.61,.55],[-8.60,17.01,.64],
  [4.48,14.67,.57],[-28.05,6.34,.76],[-28.43,-5.83,.78],[-27.69,-4.92,.205],
  [16.06,.06,.84],[26.6,-3.72,.98],[25.23,-9.17,.72],[50.31,-11.58,.39]
]
const source='https://engineering.stanford.edu/news/new-installation-brings-public-art-science-engineering-quad'
const reference='https://alicjakwade.com/works/pars-pro-toto'
// Stanford 2026-01-05 Law School and Canfield Court tree survey and
// Esri z20 168448/406585. Dimensions, bearings and plate arcs estimated.
const courtyard='https://news.stanford.edu/stories/2026/08/campus-art-walks'
const kass='https://museum.stanford.edu/exhibitions/deborah-kass-oyyo'
const clawSource='https://news.stanford.edu/stories/2022/01/sculptor-aristides-aris-demetrios-maker-memclaw-dies-89'
// White Plaza, between Old Union and the Bookstore. Scale and grade
// inferred from the four seating arcs and the 2013 and 2023 photographs.
export const whitePool={span:6.42,corner:3.18}
// OFM 14/2631/6352. Remove only the matching open-water patch,
// way 86355794, under the hand-built pool. POI 6558649951 fixes center.
const basin=[[3831,3509],[3843,3512],[3844,3517],[3848,3520],[3844,3536],[3840,3537],
  [3837,3539],[3823,3535],[3822,3530],[3819,3527],[3822,3514],[3827,3513]]
  .map(([u,v])=>[Math.atan(Math.sinh(Math.PI*(1-(6352+v/4096)/8192)))*180/Math.PI,(2631+u/4096)*360/16384-180])

// Stanford Report, Brodhead 24 June 2022 and 2024 art walk. Fit to
// the rust-colored crowns on Esri z20 168443/406550. Base locations,
// profiles, welds and rotation inferred under the oak canopy.
const pepperSource='https://news.stanford.edu/stories/2022/07/stanford-columns-expands-campus-arts-district'
export const pepperColumns=[
  [-10.43,4.26,1.04,.58,1.12],[-5.45,-4.5,1.38,.63,1.07],
  [-.65,4.5,.55,.43,.85],[10.55,-3.72,.91,.57,1.58]
]

// Patel's Cantor tree map (4 Jan 2026), PR40 in the west gravel circle.
// OFM z14 2631/6352: the ring of paths centers 28.3 m west and 33.95 m
// south of Gates of Hell. The trunk is offset from the ring center.
export const fruitCourt={x:1.74,z:-1.1,r:4.46}
const fruitPress='https://stanforddaily.com/2023/06/08/tree-at-stanford-grows-40-different-fruits/'
const fruitMap='https://trees.stanford.edu/treewalks/cantor-area_2026-01-04.pdf#page=1'
const fruitBed=Array.from({length:48},(_,i)=>{
  const a=i*Math.PI/24
  return [37.43218937-4.46*Math.sin(a)/111319.49,-122.17111595+4.46*Math.cos(a)/88402]
})
export const stanfordquadArt={
  'stanford-rodin-jean-study':{
    name:"Jean d’Aire, Study for The Burghers of Calais",
    artist:"Auguste Rodin",
    model:"stanfordquad",
    type:"sculpture",
    material:"Bronze",
    place:"Rodin Sculpture Garden, Stanford University, California",
    source:"https://stanfordmag.org/contents/89-rodins-find-a-new-home",
    siteSource:"https://trees.stanford.edu/treewalks/cantor-area_2026-01-04.pdf#page=1",
    imageSource:"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEj7_l_kUwZV6xyNTGNvWY7jRiwX27-gJ6fVZhSJS2_OYr4RqYyFIEPJZetHLT5iPZBXuc4Sx-RfaVvn8NRNeUGM4jF3e15tXa-nnuPmPVn_cpPrcq3XkGijJ7oaT8_cr81oc0Jl7tX9EmDgRKBKtGdTArVn8Rylc7SpkfxWbnl34Bf0c0_wTCKZGWLVOA/w480-h640/Jean-d%27Aire-Burgueses-Calais-Stanford.jpg",
    tags:["Cantor Arts Center", "The Burghers of Calais", "Jean d’Aire", "Los burgueses de Calais"],
    center:[37.43232367, -122.17102658],
    view:[37.43233364, -122.17107206],
    height:2.91,
    radius:0.78,
    clearance:0,
    inspectionFootprint:[1.04, 1.04, -1.8298],
    pitch:-0.04,
    pose:[[-4.73, 1.99, -1.74], [0, 1.5, 0], 41],
    survey:"OFM figure point, 2016 Stanford garden photograph. Photographic proportions. Base, bronze height, patina, hidden surfaces, bearing and anatomy estimated.",
    status:"draft",
    trainingEligible:false,
    hint:"From the pair of bronze heads, walk toward the museum along the cypresses. Look for the man standing with both fists lowered.",
    fact:"Compare the tight jaw on the nearby head with the tension here in Jean’s fists and knees. Rodin worked out the stance before adding the heavy clothing of the finished figure.",
    reference:"https://cantorfoundation.org/resources/why-is-rodin-important/",
    credits:[credit('auguste-rodin','sculptor','https://stanfordmag.org/contents/89-rodins-find-a-new-home')]
  },
  'stanford-rodin-pierre-head':{
    name:"Head of Pierre de Wissant, Burgher of Calais",
    artist:"Auguste Rodin",
    model:"stanfordquad",
    type:"sculpture",
    material:"Bronze",
    place:"Rodin Sculpture Garden, Stanford University, California",
    source:"https://www.amis30porboston.com/2016/01/rodin-sculpture-garden-universidad-Stanford.html",
    siteSource:"https://trees.stanford.edu/treewalks/cantor-area_2026-01-04.pdf#page=1",
    imageSource:"https://www.koalie.net/Walks/200507_USA/20050801013752.jpg",
    tags:["Cantor Arts Center", "The Burghers of Calais", "Pierre de Wissant", "Los burgueses de Calais"],
    center:[37.43224731, -122.1711284],
    view:[37.432228, -122.17116347],
    height:2.43,
    radius:0.68,
    clearance:0,
    inspectionFootprint:[1, 1, -0.259],
    pitch:-0.12,
    pose:[[-1.15, 2.08, 3.42], [0, 1.5, 0], 43],
    survey:"OFM garden points. Bronze profiles, pedestal measurements, rotation and grade estimated from photographs.",
    status:"draft",
    trainingEligible:false,
    hint:"Stand between the grafted tree and the museum. Look left for a bronze head with a long neck and raised chin.",
    fact:"Stand to one side of Pierre. His throat stretches up from a rough stump of bronze, his eyelids droop and his lips part. Across the path, Jean d’Aire holds his mouth tightly shut.",
    credits:[credit('auguste-rodin','sculptor','https://www.amis30porboston.com/2016/01/rodin-sculpture-garden-universidad-Stanford.html')]
  },
  'stanford-rodin-jean-head':{
    name:"Head of Jean d’Aire, Burgher of Calais",
    artist:"Auguste Rodin",
    model:"stanfordquad",
    type:"sculpture",
    material:"Bronze",
    place:"Rodin Sculpture Garden, Stanford University, California",
    source:"https://www.amis30porboston.com/2016/01/rodin-sculpture-garden-universidad-Stanford.html",
    siteSource:"https://trees.stanford.edu/treewalks/cantor-area_2026-01-04.pdf#page=1",
    imageSource:"https://2.bp.blogspot.com/-rHJvDWd7pAg/Vql2P5ooyLI/AAAAAAAAY2g/QS2a0yVPjvg/w1200-h630-p-k-no-nu/Jardi%25CC%2581n-Rodin-Stanford-Portada.jpg",
    tags:["Cantor Arts Center", "The Burghers of Calais", "Jean d’Aire", "Los burgueses de Calais"],
    center:[37.43223474, -122.17107523],
    view:[37.43221587, -122.17104468],
    height:2.43,
    radius:0.68,
    clearance:0,
    inspectionFootprint:[1, 1, -0.259],
    pitch:-0.12,
    pose:[[1.15, 2.08, 3.42], [0, 1.5, 0], 43],
    survey:"OFM garden points. Bronze profiles, pedestal measurements, rotation and grade estimated from photographs.",
    status:"draft",
    trainingEligible:false,
    hint:"Follow the cypresses toward the gravel circle. Look for the head with a heavy jaw on the right as you face the museum.",
    fact:"Look along the line of Jean’s mouth. The lips press together under a deep fold, and the jaw projects almost as far as the nose. Compare that square chin with Pierre’s narrower profile across the path.",
    credits:[credit('auguste-rodin','sculptor','https://www.amis30porboston.com/2016/01/rodin-sculpture-garden-universidad-Stanford.html')]
  },
  'stanford-van-aken-tree':{
    name:'Tree of 40 Fruit',artist:'Sam Van Aken',model:'stanfordquad',
    type:'sculpture',material:'Grafted stone fruit tree',year:2022,
    place:'West end of the Rodin Sculpture Garden, Stanford University, California',
    source:fruitPress,reference:'https://trees.stanford.edu/ENCYC/PRUNUSarm.htm',
    imageSource:'https://stanforddaily.com/wp-content/uploads/2023/06/img_5058_720.jpg',
    siteSource:fruitMap,
    credits:[{id:'sam-van-aken',name:'Sam Van Aken',aliases:[],creator:true,role:'sculptor',source:fruitPress}],
    tags:['Roth Way','Rodin Sculpture Garden','Cantor Arts Center','Santa Rosa plum','Tree of Forty Fruit','Árbol de las cuarenta frutas'],
    center:[37.43217949,-122.17113564],view:[37.43215676,-122.17118213],
    pavedArea:{source:'stanford-van-aken-tree',surfaceBuilt:true,points:fruitBed},
    height:3.67,radius:2.55,clearance:0,inspectionDisks:[[0,0,1.08]],pitch:-.05,
    pose:[[-4.3,1.52,3.24],[0,1.73,0],49],
    hint:'From the bronze gates, follow the garden paths toward Roth Way. Look inside the gravel circle for a tree in a square wooden brace.',
    fact:'Follow two different branches down to the same trunk. Sam Van Aken grafted shoots onto a Santa Rosa plum so one tree could grow forty varieties of stone fruit. A vigorous branch can shade out its neighbors, so pruning helps keep the collection alive.',
    status:'draft',trainingEligible:false
  },
  'stanford-pepper-columns':{
    name:'The Stanford Columns',artist:'Beverly Pepper',year:2022,model:'stanfordquad',
    credits:[{id:'beverly-pepper',name:'Beverly Pepper',aliases:[],creator:true,role:'sculptor',source:pepperSource}],
    place:'Stanford Arboretum, Lomita Drive, Stanford University, California',
    type:'sculpture',material:'Cor-Ten steel',source:pepperSource,
    reference:'https://news.stanford.edu/stories/2026/08/campus-art-walks',
    tags:['Stanford Arboretum','Anderson Collection','Lomita Drive','Todi','Las columnas de Stanford'],
    center:[37.43386171,-122.16951773],view:[37.43390005,-122.16949224],
    inspectionDisks:pepperColumns.map(([x,z,r])=>[x,z,r]),height:12.192,radius:13,
    pitch:.44,clearance:0,pose:[[12,3.8,27],[0,5.95,0],53],
    hint:'Across Lomita Drive from the Anderson Collection, follow the bend in the path and look up through the oaks.',
    fact:'Try lining up two of the columns, then take a step sideways. Beverly Pepper made the first version in Todi, Italy. Each of these four steel columns weighs between three and five tons.',
    status:'draft',trainingEligible:false
  },
  'stanford-white-claw':{
    name:'White Memorial Fountain (The Claw)',model:'stanfordquad',year:1964,
    pavedArea:{source:'stanford-white-claw',basin:true,surfaceBuilt:true,points:basin},
    artist:'Aristides Demetrios',type:'fountain',material:'Bronze, copper, tile and water',
    place:'White Plaza, Stanford University, California',
    credits:[credit('aristides-demetrios','sculptor',clawSource)],source:clawSource,
    reference:'https://commons.wikimedia.org/wiki/File:Claw_Fountain_at_Stanford_Univerisity.JPG',
    tags:['Stanford Bookstore','Old Union','Stanford','White Plaza','The Claw','La Garra','Aris Demetrios'],
    center:[37.42496278,-122.16937959],view:[37.42499296,-122.16952258],
    height:4.8768,width:13.76,depth:13.76,radius:7.92,clearance:0,pitch:.045,
    pose:[[-17.8,6.2,-4.7],[0,1.3,0],52],
    hint:'Walk from Old Union toward the bookstore. Four curved benches surround the blue-tiled pool in White Plaza.',
    fact:'Look through the open center of The Claw. A branch ends in a spray of water, and the shape changes again. Aristides Demetrios made the fountain in memory of brothers William and John White.',
    status:'draft',trainingEligible:false
  },
  // Esri 20/168441/406553, approx (4,199), on the paved forecourt.
  'stanford-kass-oyyo':{
    name:'OY/YO',artist:'Deborah Kass',year:2019,model:'stanfordquad',
    type:'sculpture',material:'Aluminum, polymer and clear coat',place:'Cantor Arts Center, Stanford University, California',
    credits:[credit('deborah-kass','sculptor',kass)],source:kass,
    reference:'https://news.stanford.edu/stories/2019/12/saying-hello-oy-yo-cantor-arts-center',
    tags:['Cantor','Lomita Drive','Stanford','OY','YO','yellow','Yiddish','amarillo','yidis'],
    center:[37.43294695,-122.17036664],view:[37.43293085,-122.17029006],pitch:-.037,
    width:4.9403,height:2.6974,depth:1.3208,radius:2.86,clearance:0,inspectionFootprint:[5.38,1.814,1.311796],
    pose:[[7.53,1.67,1.17],[0,1.34,0],44],
    hint:'Look between the palms on Lomita Drive and the front steps of the Cantor for two bright yellow letters.',
    fact:'Face the museum and frame its columns through the O. From this side YO means “I” in Spanish. Walk around the slab and look back to read OY, a Yiddish exclamation. Deborah Kass made both readings from the same two letters.',
    status:'draft',trainingEligible:false
  },
  'stanford-calder-falcon':{
    name:'Le Faucon (The Falcon)',year:1963,artist:'Alexander Calder',model:'stanfordquad',
    type:'sculpture',material:'Painted steel',place:'Cooley Courtyard, Stanford Law School, California',
    credits:[credit('alexander-calder','sculptor',courtyard)],source:courtyard,
    reference:'https://trees.stanford.edu/treewalks/law-school_2026-01-05.pdf',
    tags:['Canfield Court','Cooley Courtyard','Stanford','Law School','stabile','bird','halcón','ave'],
    center:[37.42432376,-122.16792852],view:[37.42427168,-122.16794616],pitch:-.02,
    width:5.43,depth:3.76,height:3.66,radius:3.78,clearance:0,inspectionFootprint:[5.43,3.76,-.261],
    pose:[[-2.18,1.7,7.98],[.25,1.79,.19],47],
    hint:'Walk into the law school courtyard from Canfield Court. Look for three steel points on dark paving.',
    fact:'Look under the wings. From one side the steel skims the ground. From the other it seems to be taking flight. Before it came to Stanford, Alexander Calder’s falcon stood outside his studio in Saché, France.',
    status:'draft',trainingEligible:false
  },
  'stanford-pars-pro-toto':{
    name:'Pars pro Toto',place:'Science and Engineering Quad, Stanford University, California',
    model:'stanfordquad',type:'sculpture',year:2021,artist:'Alicja Kwade',material:'Natural stone',
    credits:[credit('alicja-kwade','sculptor',reference)],source,reference,
    tags:['SEQ','Huang Engineering Center','Science & Engineering Quad','stone spheres','geology','esferas de piedra'],
    center:[37.42848114,-122.17464482],view:[37.42846587,-122.17458939],pitch:-.095,
    height:2.49,radius:52.2,clearance:0,inspectionDisks:disks,
    pose:[[5.2,1.87,2.1],[.43,1.02,-.68],46],
    hint:'Start with the gray and peach pair near the tree with curved seats. Look across the plaza for the other spheres.',
    fact:'Alicja Kwade tossed tiny spheres onto a model of the quad to decide where the twelve spheres would land. Their colors and veins come from stone from eight countries.',
    status:'draft',trainingEligible:false
  }
}
