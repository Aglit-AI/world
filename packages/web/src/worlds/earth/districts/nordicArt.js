// HAM Helsinki Art Museum, outdoor map pins (WGS84) and linked object records.
// https://www.hamhelsinki.fi/wp-admin/admin-ajax.php?action=em_sculpture_feed&lang=en
// Pins are approximate, especially for groups. Dimensions in metres estimated
// from museum photographs unless noted. Approach points and headings are
// estimates for pedestrian space, pending terrain and street review in game.
export const nordicArt={
  'nordic-pars-pro-toto':{
    name:"Pars Pro Toto",year:2022,artist:"Alicja Kwade",
    material:"Natural stone",type:'sculpture',model:'nordic',place:"Capellanranta 1, Helsinki, Finland",
    tags:["planets","geology","spheres"],
    credits:[{"id":"alicja-kwade","name":"Alicja Kwade","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/pars-pro-toto-2/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/pars-pro-toto-2/",
    hint:"Find the little solar system on the paving at Capellanranta.",
    fact:"Alicja Kwade chose mostly Nordic rock for these eight planets. The stripes on their surfaces were there long before anyone cut a sphere.",
    center:[60.187294,24.983368],view:[60.1873062,24.9831929],pitch:0.08,width:12,height:1.7,radius:6.36,clearance:0,
    pose:[[-13.78,3.84,-1.94],[0,-0.58,0],45]
  },
  'nordic-big-be-hide':{
    name:"Big Be-Hide",year:2022,artist:"Alicja Kwade",
    material:"Rock, metal and double-sided mirror",type:'sculpture',model:'nordic',place:"Parrulaituri 2, Helsinki, Finland",
    tags:["reflection","boulder","mirror"],
    credits:[{"id":"alicja-kwade","name":"Alicja Kwade","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/big-be-hide-2/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/big-be-hide-2/",
    hint:"Look along the quay for a boulder with a metallic twin.",
    fact:"Alicja Kwade put a real rock and its metal double on opposite sides of a mirror. From just the right angle the mirror looks like a window.",
    center:[60.18353,24.975502],view:[60.1835706,24.9754549],pitch:0.08,width:5.5,height:2.6,radius:2.92,clearance:0,
    pose:[[-3.19,1.76,-5.53],[0,0.64,0],45]
  },
  // HAM gives 10 m diameter and about 4 m height.
  'nordic-early-one-morning':{
    name:"Early One Morning, Eternity Sculpture",year:2019,artist:"Jacob Dahlgren",
    material:"Painted steel",type:'sculpture',model:'nordic',place:"Capellanaukio 1, Helsinki, Finland",
    tags:["pink","play","steel"],
    credits:[{"id":"jacob-dahlgren","name":"Jacob Dahlgren","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/early-one-morning-eternity-sculpture-2/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/early-one-morning-eternity-sculpture-2/",
    hint:"Follow a pink line as it turns corners across Capellanaukio.",
    fact:"Jacob Dahlgren gave a steel line places to sit. The low runs double as benches before the pink line climbs four metres into the air.",
    center:[60.183853,24.982658],view:[60.1839245,24.982741],pitch:-0.03,width:10,height:4,radius:5.3,clearance:0,
    pose:[[5.8,3.2,-10.05],[0,0.81,0],45]
  },
  // HAM reports approximately 8.6 m.
  'nordic-arch':{
    name:"Arch",year:2014,artist:"Anssi Pulkkinen, Taneli Rautiainen",
    material:"Concrete",type:'sculpture',model:'nordic',place:"Sakara 5, Helsinki, Finland",
    tags:["bridge","ruins","columns"],
    credits:[{"id":"anssi-pulkkinen","name":"Anssi Pulkkinen","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/arch/"},{"id":"taneli-rautiainen","name":"Taneli Rautiainen","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/arch/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/arch/",
    hint:"Look uphill for a bridge that stops in midair.",
    fact:"Anssi Pulkkinen and Taneli Rautiainen left both ends of this school bridge unfinished. You have to imagine the rest of the crossing.",
    center:[60.24277,25.078636],view:[60.2426987,25.0787028],pitch:-0.26,width:7,height:8.6,radius:3.71,clearance:0,
    pose:[[7.38,5.25,15.82],[0,2.5,0],45]
  },
  // HAM specifies 3.5 m for the outdoor flower. Wall reliefs excluded.
  'nordic-dandelion':{
    name:"Dandelion",year:2010,artist:"Juha Mäki-Jussila",
    material:"Welded steel letters and pipe",type:'sculpture',model:'nordic',place:"Latokartano Comprehensive School, Agronominkatu 22, Helsinki, Finland",
    tags:["letters","botany","school"],
    credits:[{"id":"juha-maki-jussila","name":"Juha Mäki-Jussila","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/dandelion/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/dandelion/",
    hint:"Look for the flower standing free of the school walls.",
    fact:"Juha Mäki-Jussila welded letters into a dandelion. Its stalk is a bent pipe, and the alphabet opens into a flower at the top.",
    center:[60.232025,25.036697],view:[60.2320022,25.0366649],pitch:0,width:1.95,height:3.5,radius:1.03,clearance:0,
    pose:[[-4.08,2.13,5.82],[0,1.02,0],45]
  },
  'nordic-silver-tree':{
    name:"Hopeinen puu / Silver Tree",year:2010,artist:"Jukka Tuominen",
    material:"Silver-coloured metal and living rowan",type:'sculpture',model:'nordic',place:"Helsinki, Finland",
    tags:["rowan","medicine","growth"],
    credits:[{"id":"jukka-tuominen","name":"Jukka Tuominen","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/hopeinen-puu-silver-tree/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/hopeinen-puu-silver-tree/",
    hint:"Look for the rowan growing through a silver oval.",
    fact:"Jukka Tuominen made a memorial that keeps growing. A living rowan rises through the hollow in his tribute to paediatrician Arvo Ylppö.",
    center:[60.18983,24.963118],view:[60.1898348,24.9632095],pitch:-0.05,width:4.6,height:4,radius:2.44,clearance:0,
    pose:[[8.08,2.44,-0.85],[0,1.16,0],45]
  },
  'nordic-exhaust':{
    name:"Pakokaasu / Exhaust",year:2008,artist:"Olli Salo",
    material:"Carved stone and granite cobbles",type:'sculpture',model:'nordic',place:"Itäkeskus, Helsinki, Finland",
    tags:["smoke","stone","cloud"],
    credits:[{"id":"olli-salo","name":"Olli Salo","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/pakokaasu-exhaust/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/pakokaasu-exhaust/",
    hint:"Look beside Stoa for a puff of exhaust that never drifts away.",
    fact:"Olli Salo carved exhaust out of heavy stone. The cloud still seems to billow above its neat little square of granite blocks.",
    center:[60.212784,25.081455],view:[60.2128128,25.0814653],pitch:0.14,width:3,height:2.45,radius:1.59,clearance:0,
    pose:[[0.86,1.49,-4.9],[0,0.71,0],45]
  },
  'nordic-water-gate':{
    name:"Vesiportti / Water Gate",year:2005,artist:"Eero Hiironen",
    material:"Metal",type:'sculpture',model:'nordic',place:"Kuusilahdenkuja 1, Helsinki, Finland",
    tags:["water","gateway","Kuusisaari"],
    credits:[{"id":"eero-hiironen","name":"Eero Hiironen","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/vesiportti-water-gate/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/vesiportti-water-gate/",
    hint:"Find a square opening among the trees at the Didrichsen sculpture park.",
    fact:"Eero Hiironen dated Water Gate 2005. It joined the Didrichsen collection the following autumn, when the museum already had eight works by him.",
    center:[60.18512,24.856731],view:[60.1850908,24.8566998],pitch:0.12,width:3.5,height:2.55,radius:1.85,clearance:0,
    pose:[[-2.43,1.56,4.57],[0,0.74,0],45]
  },
  // Flush inlay intentionally walkable.
  'nordic-eye':{
    name:"The Eye",year:2006,artist:"Jukka Tuominen",
    material:"Polished and textured steel",type:'sculpture',model:'nordic',place:"Kasarmitori, Helsinki, Finland",
    tags:["mirror","well","paving"],
    credits:[{"id":"jukka-tuominen","name":"Jukka Tuominen","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/the-eye/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/the-eye/",
    hint:"Look down on the west side of Kasarmitori for a glint between the cobbles.",
    fact:"Jukka Tuominen set a steel eye where a well once stood. Its outer ring imitates the paving while its smooth pupil reflects the sky.",
    center:[60.165302,24.948992],view:[60.1652948,24.949046],pitch:0.47,width:3.6,height:0.05,radius:1.91,clearance:0,
    pose:[[4.03,1.35,1.08],[0,-0.41,0],45]
  },
  // HAM Alfa record gives Himmeli diameter as 3.40 m.
  'nordic-himmeli':{
    name:"Himmeli",year:1991,artist:"Antero Toikka",
    material:"Painted steel",type:'sculpture',model:'nordic',place:"Puotilan leikkiniitty, Puotila, Helsinki, Finland",
    tags:["straw","red","mobile"],
    credits:[{"id":"antero-toikka","name":"Antero Toikka","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/himmeli-2/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/himmeli-2/",
    hint:"Look for red steel triangles on the Puotila lawn.",
    fact:"Antero Toikka enlarged a straw ornament into red steel. Before it settled in Puotila, Himmeli changed its address every month.",
    center:[60.20948,25.094551],view:[60.2094355,25.0945784],pitch:-0.02,width:3.4,height:3.4,radius:1.81,clearance:0,
    pose:[[2.17,2.23,7.09],[0,1.06,0],45]
  },
  'nordic-atom-piece':{
    name:"Atomiteos / Atom Piece",year:1964,artist:"Henry Moore",
    material:"Bronze",type:'sculpture',model:'nordic',place:"Didrichsen Art Museum, Kuusilahdenkuja 1, Helsinki, Finland",
    tags:["atom","helmet","Chicago"],
    credits:[{"id":"henry-moore","name":"Henry Moore","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/atomiteos-atom-piece/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/atomiteos-atom-piece/",
    hint:"Look among the trees for a bronze dome on a black cylinder.",
    fact:"Henry Moore tried out this helmet-like shape in Atom Piece before making Nuclear Energy for the University of Chicago. The Helsinki bronze is one of six.",
    center:[60.18533,24.856304],view:[60.1853064,24.8563336],pitch:0.21,width:1.05,height:2.02,radius:0.56,clearance:0,
    pose:[[2.17,1.35,3.48],[0,0.59,0],45]
  },
  'nordic-crescendo':{
    name:"Crescendo",year:1982,artist:"Eila Hiltunen",
    material:"Polished metal",type:'sculpture',model:'nordic',place:"Didrichsen Art Museum, Kuusilahdenkuja 1, Helsinki, Finland",
    tags:["flame","garden","Kuusisaari"],
    credits:[{"id":"eila-hiltunen","name":"Eila Hiltunen","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/crescendo-2/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/crescendo-2/",
    hint:"Find the metal flame in the museum forecourt.",
    fact:"Eila Hiltunen gave a flame a musical title. The shiny lobes of Crescendo spread out like the leaves growing around it.",
    center:[60.18502,24.856739],view:[60.1849933,24.8567054],pitch:0,width:2.8,height:3.45,radius:1.48,clearance:0,
    pose:[[-3.71,2.1,5.94],[0,1,0],45]
  },
  'nordic-omfalomiini':{
    name:"Omfalomiini",year:2006,artist:"Gun Holmström",
    material:"Stainless steel",type:'sculpture',model:'nordic',place:"Rekipellonpuisto, Vesala, Helsinki, Finland",
    tags:["hub","mound","paths"],
    credits:[{"id":"gun-holmstrom","name":"Gun Holmström","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/omfalomiini-2/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/omfalomiini-2/",
    hint:"Follow one of the stone paths up the little mound.",
    fact:"Gun Holmström drew three stone paths toward this shiny hub. The Greek word behind its name can also mean a belly button.",
    center:[60.23791,25.097904],view:[60.2378982,25.0979547],pitch:0.15,width:1.85,height:2.45,radius:0.98,clearance:0,
    pose:[[4.51,1.49,2.1],[0,0.71,0],45]
  },
  'nordic-tea-for-two':{
    name:"Tea for two",year:2004,artist:"Kalle Hamm",
    material:"Bronze and water",type:'sculpture',model:'nordic',place:"Tamminiementie 6, Meilahti, Helsinki, Finland",
    tags:["tea","fountain","samovar"],
    credits:[{"id":"kalle-hamm","name":"Kalle Hamm","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/tea-for-two/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/tea-for-two/",
    hint:"Find the tea table in the Meilahti garden.",
    fact:"Kalle Hamm set out two cups, a candlestick and a samovar. Water spills over the edges to make the tablecloth.",
    center:[60.19128,24.883587],view:[60.191264,24.8835412],pitch:0.31,width:1.6,height:1.35,radius:0.85,clearance:0,
    pose:[[-2.29,1.35,1.61],[0,0.39,0],45]
  },
  // HAM gives 7 m height and nominal 6.8 m rails.
  'nordic-alfa':{
    name:"Alfa",year:2000,artist:"Antero Toikka",
    material:"Painted steel",type:'sculpture',model:'nordic',place:"Kukkaniityntie 25, Helsinki, Finland",
    tags:["yellow","triangle","millennium"],
    credits:[{"id":"antero-toikka","name":"Antero Toikka","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/alfa-temporary/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/alfa-temporary/",
    hint:"Look over the meadow for three tall yellow strokes.",
    fact:"Antero Toikka turned eastern Helsinki into a colour triangle. Yellow Alfa joined blue Omega and red Himmeli for the millennium.",
    center:[60.220562,25.083275],view:[60.2205267,25.0831988],pitch:-0.27,width:3.9,height:7,radius:2.07,clearance:0,
    pose:[[-10.39,4.27,9.69],[0,2.04,0],45]
  },
  'nordic-tesseract':{
    name:"Tesseraktin varjo / The Shadow of Tessaract",year:2000,artist:"Håkan Simberg",
    material:"Steel",type:'sculpture',model:'nordic',place:"Relanderin aukio, Kulosaari, Helsinki, Finland",
    tags:["cube","geometry","shadow"],
    credits:[{"id":"hakan-simberg","name":"Håkan Simberg","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/tesseraktin-varjo-the-shadow-of-tessaract/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/tesseraktin-varjo-the-shadow-of-tessaract/",
    hint:"Look above the rock in Relanderin aukio for a suspended cube.",
    fact:"Håkan Simberg commemorated a former amusement area with a geometry puzzle. The steel edges trace a shadow of a four-dimensional cube.",
    center:[60.18563,25.007023],view:[60.1856652,25.0070707],pitch:-0.18,width:3.4,height:5.35,radius:1.8,clearance:0,
    pose:[[6.07,3.26,-9],[0,1.56,0],45]
  },
  'nordic-peace-slab':{
    name:"Rauhanpaasi / Peace Slab",year:1990,artist:"Kenichi Hiratsuka",
    material:"Carved stone",type:'sculpture',model:'nordic',place:"Kivikko, Helsinki, Finland",
    tags:["peace","carving","disarmament"],
    credits:[{"id":"kenichi-hiratsuka","name":"Kenichi Hiratsuka","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/rauhanpaasi-peace-slab/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/rauhanpaasi-peace-slab/",
    hint:"Look closely at the winding cuts in the upright stone.",
    fact:"Kenichi Hiratsuka gave the public a say in Peace Slab at a nuclear disarmament gathering. Its first workshop was a Helsinki market square.",
    center:[60.240936,25.071608],view:[60.2409026,25.0716174],pitch:0.16,width:3.8,height:2.16,radius:2.01,clearance:0,
    pose:[[0.61,1.35,4.37],[0,0.63,0],45]
  },
  // HAM lists 320 × 460 × 270 mm but also 3 tonnes. Estimated metre scale from plaza photo, pool extra.
  'nordic-kuru':{
    name:"Kuru / Steelsculpture",year:2006,artist:"Kimmo Schroderus",
    material:"Acid-resistant steel rods and water",type:'sculpture',model:'nordic',place:"Tallinnanaukio, Itäkeskus, Helsinki, Finland",
    tags:["ravine","fountain","rods"],
    credits:[{"id":"kimmo-schroderus","name":"Kimmo Schroderus","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/kuru-steelsculpture/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/kuru-steelsculpture/",
    hint:"Look for ripples of steel at the east end of Tallinnanaukio.",
    fact:"Kimmo Schroderus bent 3.2 kilometres of steel rod into Kuru. Water runs over the ridges of this little ravine.",
    center:[60.210976,25.080513],view:[60.2109856,25.0806125],pitch:0.02,width:5.7,height:3.2,radius:3.02,clearance:0,
    pose:[[6.49,1.95,-1.26],[0,0.92,0],45]
  },
  'nordic-temple-of-love':{
    name:"Rakkauden temppeli / Temple of Love",year:2003,artist:"Bjarne Lönnroos",
    material:"Red granite, bronze, gilding and ceramics",type:'sculpture',model:'nordic',place:"Kelkkapuisto, Kontula, Helsinki, Finland",
    tags:["heart","pavilion","granite"],
    credits:[{"id":"bjarne-lonnroos","name":"Bjarne Lönnroos","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/rakkauden-temppeli-temple-of-love/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/rakkauden-temppeli-temple-of-love/",
    hint:"Climb the hill in Kelkkapuisto and look for a tiny heart on the roof.",
    fact:"Bjarne Lönnroos crowned his temple with a bronze heart. Stand inside and the underside of the dome turns gold.",
    center:[60.229923,25.082132],view:[60.2298829,25.0821582],pitch:-0.16,width:3.5,height:5.1,radius:1.85,clearance:0,
    pose:[[3.2,3.11,9.85],[0,1.48,0],45]
  },
  'nordic-crane-landed':{
    name:"Kurki on laskeutunut / The Crane Has Landed",year:2003,artist:"Pirkko Nukari",
    material:"Patinated metal and stone",type:'sculpture',model:'nordic',place:"Ratsaspuisto, Ruskeasuo, Helsinki, Finland",
    tags:["bird","marsh","crane"],
    credits:[{"id":"pirkko-nukari","name":"Pirkko Nukari","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/kurki-on-laskeutunut-the-crane-has-landed/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/kurki-on-laskeutunut-the-crane-has-landed/",
    hint:"Follow the park path to the bird spreading its wings.",
    fact:"Pirkko Nukari chose a crane because Ruskeasuo means brown swamp. Only later did she learn it was already the local society’s emblem.",
    center:[60.197594,24.903189],view:[60.1975707,24.9032195],pitch:0.21,width:2.7,height:2.05,radius:1.43,clearance:0,
    pose:[[2.27,1.35,3.49],[0,0.6,0],45]
  },
  // HAM height 2.5 m.
  'nordic-lotura':{
    name:"Lotura I",year:1992,artist:"Eduardo Chillida",
    material:"Steel",type:'sculpture',model:'nordic',place:"Porthania, Yliopistokatu, Kluuvi, Helsinki, Finland",
    tags:["university","steel","science"],
    credits:[{"id":"eduardo-chillida","name":"Eduardo Chillida","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/lotura-i-2/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/lotura-i-2/",
    hint:"Look for two rust-coloured uprights outside Porthania.",
    fact:"Eduardo Chillida packed 4,400 kilos of steel into a work just two and a half metres tall. It marked the university’s 350th anniversary.",
    center:[60.17005,24.948462],view:[60.1700226,24.9484717],pitch:0.14,width:1.12,height:2.5,radius:0.59,clearance:0,
    pose:[[0.88,1.52,5],[0,0.73,0],45]
  },
  // HAM dimensions 12 × 5 m.
  'nordic-wave':{
    name:"Vooki / The Wave",year:1974,artist:"Raimo Utriainen",
    material:"Stainless steel and anodized aluminium",type:'sculpture',model:'nordic',place:"Salmisaari, Ruoholahti, Helsinki, Finland",
    tags:["wave","constructivism","fins"],
    credits:[{"id":"raimo-utriainen","name":"Raimo Utriainen","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/vooki-the-wave/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/vooki-the-wave/",
    hint:"Watch the gaps between the silver blades change as you walk.",
    fact:"Raimo Utriainen made Helsinki’s first fully Constructivist public monument for the state alcohol company. The Wave rises twelve metres.",
    center:[60.162292,24.900826],view:[60.1622165,24.9008583],pitch:-0.43,width:5,height:12,radius:2.65,clearance:0,
    pose:[[5.06,7.32,23.83],[0,3.49,0],45]
  },
  // Stone support represented under the miniature.
  'nordic-wise-mouse':{
    name:"Viisas hiiri / Wise Mouse",year:2000,artist:"Jyrki Siukonen",
    material:"Patinated metal",type:'sculpture',model:'nordic',place:"Rauhankatu 17, Kruununhaka, Helsinki, Finland",
    tags:["mouse","pencil","archives"],
    credits:[{"id":"jyrki-siukonen","name":"Jyrki Siukonen","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/viisas-hiiri-wise-mouse/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/viisas-hiiri-wise-mouse/",
    hint:"Check the stone ledge for a tiny reader carrying a pencil.",
    fact:"Jyrki Siukonen balanced a pencil longer than its carrier on a mouse. It was one of nine projects that asked Helsinki to stop and look.",
    center:[60.17162,24.95215],view:[60.1715925,24.9521587],pitch:0.32,width:0.75,height:1.26,radius:0.4,clearance:0,
    pose:[[0.44,1.35,2.77],[0,0.34,0],45]
  },
  'nordic-false-cube':{
    name:"Valekuutio / False Cube",year:1986,artist:"Anssi Asunta",
    material:"Mixed materials",type:'sculpture',model:'nordic',place:"Isonnevantie 8, Haaga, Helsinki, Finland",
    tags:["illusion","geometry","school"],
    credits:[{"id":"anssi-asunta","name":"Anssi Asunta","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/valekuutio-false-cube/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/valekuutio-false-cube/",
    hint:"Move past the yellow edges and compare the cube with its shadow.",
    fact:"Anssi Asunta taught art at the school this cube celebrates. From some angles his coloured edges reveal a smaller black cube inside.",
    center:[60.212334,24.891436],view:[60.2123006,24.8914578],pitch:0.09,width:3.7,height:2.74,radius:1.96,clearance:0,
    pose:[[1.72,1.67,5.29],[0,0.8,0],45]
  },
  // HAM pool area over 60 m². Outline and hand heights estimated.
  'nordic-spring':{
    name:"Spring / UKK Monument",year:2000,artist:"Pekka Jylhä",
    material:"Stainless steel, water and bronze",type:'sculpture',model:'nordic',place:"Hakasalmen puisto, Töölö, Helsinki, Finland",
    tags:["hands","spring","president"],
    credits:[{"id":"pekka-jylha","name":"Pekka Jylhä","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/spring-ukk-monument/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/spring-ukk-monument/",
    hint:"Look across the drop-shaped water toward four raised hands.",
    fact:"Pekka Jylhä remembered President Kekkonen with a spring lit from below. Four bronze hands reach over more than sixty square metres of water.",
    center:[60.17657,24.931593],view:[60.1765608,24.9317683],pitch:0,width:11,height:3.5,radius:5.83,clearance:0,
    pose:[[12.69,3.52,1.33],[0,0.44,0],45]
  },
  'nordic-steel-construction':{
    name:"Teräskonstruktio / Steel Construction",year:1990,artist:"Kari Huhtamo",
    material:"Welded steel tubing",type:'sculpture',model:'nordic',place:"Malminkaari 23 courtyard, Malmi, Helsinki, Finland",
    tags:["butterfly","wings","tubes"],
    credits:[{"id":"kari-huhtamo","name":"Kari Huhtamo","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/teraskonstruktio-steel-construction/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/teraskonstruktio-steel-construction/",
    hint:"Look into the Malmi courtyard for gleaming wings.",
    fact:"Kari Huhtamo welded rigid tubes into an outline that shifts between a flower and butterfly wings as the light catches it.",
    center:[60.253662,25.016823],view:[60.2536076,25.0167997],pitch:-0.1,width:5.6,height:4.85,radius:2.97,clearance:0,
    pose:[[-2.05,2.96,9.63],[0,1.41,0],45]
  },
  'nordic-tanners-gate':{
    name:"Tanner's Gate",year:1985,artist:"Kari Juva",
    material:"Bronze and red granite",type:'sculpture',model:'nordic',place:"Väinö Tannerin kenttä, Hämeentie, Sörnäinen, Helsinki, Finland",
    tags:["gate","figures","Tanner"],
    credits:[{"id":"kari-juva","name":"Kari Juva","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/tanners-gate/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/tanners-gate/",
    hint:"Look for the dark gateway balanced on red granite.",
    fact:"Kari Juva made it hard to tell who leads the procession. The figure looking back toward Hämeentie might just as easily be the last one through.",
    center:[60.182995,24.958366],view:[60.1829937,24.9582929],pitch:0.02,width:3.6,height:3.3,radius:1.91,clearance:0,
    pose:[[-6.69,2.01,0.23],[0,0.96,0],45]
  },
  'nordic-unmelting-black':{
    name:"Unmelting Black (Snowman 1:1)",year:1995,artist:"Gediminas Urbonas",
    material:"Black granite",type:'sculpture',model:'nordic',place:"Tilkankatu 19, Pikku-Huopalahti, Helsinki, Finland",
    tags:["winter","granite","snowman"],
    credits:[{"id":"gediminas-urbonas","name":"Gediminas Urbonas","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/sulamaton-musta-lumiukko-unmelting-black-snowman/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/sulamaton-musta-lumiukko-unmelting-black-snowman/",
    hint:"Look for three glossy black snowballs stacked on the paving.",
    fact:"Gediminas Urbonas first put his granite snowman in the queue outside the Ateneum. It could wait even through a thaw.",
    center:[60.20154,24.895178],view:[60.2015278,24.8952284],pitch:0.24,width:1.76,height:1.83,radius:0.93,clearance:0,
    pose:[[3.34,1.35,1.63],[0,0.53,0],45]
  },
  // HAM gives 6 m columns. Estimated platform 15 cm.
  'nordic-stoa':{
    name:"Stoa",year:1984,artist:"Hannu Sirén",
    material:"Cobalt oxide coloured aggregate",type:'sculpture',model:'nordic',place:"Stoan aukio, Itäkeskus, Helsinki, Finland",
    tags:["cobalt","arcade","columns"],
    credits:[{"id":"hannu-siren","name":"Hannu Sirén","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/stoa-sculpture/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/stoa-sculpture/",
    hint:"Walk between the four blue columns on the square.",
    fact:"Hannu Sirén’s columns got their blue from cobalt oxide. Stoa became such a familiar meeting place that the cultural centre took its name.",
    center:[60.211887,25.079052],view:[60.2118953,25.0791886],pitch:-0.16,width:6.8,height:6.15,radius:3.6,clearance:0,
    pose:[[12.39,3.75,-1.52],[0,1.79,0],45]
  },
  // HAM height about 15 m.
  'nordic-rumba':{
    name:"Rumba",year:1992,artist:"Martti Aiha",
    material:"Black painted aluminium",type:'sculpture',model:'nordic',place:"Rumbanaukio, Ruoholahti, Helsinki, Finland",
    tags:["traffic","dance","aluminium"],
    credits:[{"id":"martti-aiha","name":"Martti Aiha","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/rumba-2/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/rumba-2/",
    hint:"Trace the twisting black branches against the sky.",
    fact:"Martti Aiha heard a rumba in passing traffic. Even the broadest black flourishes of this fifteen-metre sculpture are aluminium.",
    center:[60.163162,24.904861],view:[60.16327749,24.90509446],pitch:-0.24,width:20,height:15,radius:10.6,clearance:0,
    pose:[[21.9,9.15,-21.15],[0,4.36,0],45]
  },
  'nordic-pipe-propeller':{
    name:"Putki- ja propelliveistokset / Pipe and propeller sculptures",year:1998,artist:"Olli Salo",
    material:"Granite and spectrolite",type:'sculpture',model:'nordic',place:"Ilveskorvenpuisto, Vuosaari, Helsinki, Finland",
    tags:["propeller","pipe","pond"],
    credits:[{"id":"olli-salo","name":"Olli Salo","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/putki-ja-propelliveistokset-pipe-and-propeller-sculptures/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/putki-ja-propelliveistokset-pipe-and-propeller-sculptures/",
    hint:"Look beside the pond for machinery cut into stone.",
    fact:"Olli Salo gave the pond four unlikely pieces of machinery. The pipes and propellers are carved from granite and spectrolite.",
    center:[60.221897,25.13588],view:[60.2219431,25.135945],pitch:0.16,width:7.6,height:1.23,radius:4.03,clearance:0,
    pose:[[5.06,2.43,-7.22],[0,-0.29,0],45]
  },
  // HAM gives height 10 m. Static vane angles.
  'nordic-ode-to-lakes':{
    name:"Oodi 60 000 järvelle / The Ode to the 60,000 Lakes",year:1970,artist:"Kimmo Kaivanto",
    material:"Steel",type:'sculpture',model:'nordic',place:"Mannerheimintie 50, Hotel Crowne Plaza Helsinki, Helsinki, Finland",
    tags:["lakes","reflections","ovals"],
    credits:[{"id":"kimmo-kaivanto","name":"Kimmo Kaivanto","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/oodi-60-000-jarvelle-the-ode-to-the-60000-lakes/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/oodi-60-000-jarvelle-the-ode-to-the-60000-lakes/",
    hint:"Find a tall glimmering screen outside the hotel.",
    fact:"Kimmo Kaivanto hung revolving ovals on bars of steel. Their flickering reflections stand in for the surfaces of sixty thousand lakes.",
    center:[60.17986,24.927654],view:[60.1798507,24.9275006],pitch:-0.34,width:6,height:10,radius:3.18,clearance:0,
    pose:[[-20.15,6.1,2.47],[0,2.91,0],45]
  },
  'nordic-omega':{
    name:"Omega / The Omega",year:1993,artist:"Antero Toikka",
    material:"Blue painted metal",type:'sculpture',model:'nordic',place:"Kajaaninlinnantie 10, Itäkeskus, Helsinki, Finland",
    tags:["blue","touring","alphabet"],
    credits:[{"id":"antero-toikka","name":"Antero Toikka","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/omega-the-omega/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/omega-the-omega/",
    hint:"Find the blue loops beside Kajaaninlinnantie.",
    fact:"Antero Toikka sent Omega on tour through Uusimaa in 1993. The last letter of the Greek alphabet kept turning up in new places.",
    center:[60.212837,25.07194],view:[60.212799,25.0719333],pitch:-0.01,width:3.7,height:3.58,radius:1.96,clearance:0,
    pose:[[-0.63,2.18,7.24],[0,1.04,0],45]
  },
  'nordic-module':{
    name:"Moduli (Rakentajaveistos) / The Module",year:1973,artist:"Kain Tapper",
    material:"Reinforced concrete",type:'sculpture',model:'nordic',place:"Alppipuisto, Helsinginkatu, Helsinki, Finland",
    tags:["concrete","builders","relief"],
    credits:[{"id":"kain-tapper","name":"Kain Tapper","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/moduli-rakentajaveistos-the-module/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/moduli-rakentajaveistos-the-module/",
    hint:"Look for folded shadows on the pale monument in Alppipuisto.",
    fact:"Kain Tapper used the material that was changing Finland’s cities. Reinforced concrete was familiar on building sites and still a surprise in monumental sculpture.",
    center:[60.18601,24.938395],view:[60.1859767,24.9384643],pitch:-0.1,width:4.6,height:4.6,radius:2.44,clearance:0,
    pose:[[6.72,2.81,6.49],[0,1.34,0],45]
  },
  // HAM height 12 m. Flame no longer lit.
  'nordic-seafarers':{
    name:"Merenkulun muistomerkki/ Memorial for Seafarers",year:1968,artist:"Eero Eerikäinen, Oskari Jauhiainen",
    material:"Concrete, bronze and copper",type:'sculpture',model:'nordic',place:"Ursininkallio, Merisatamanranta, Eira, Helsinki, Finland",
    tags:["sailors","compass","Baltic"],
    credits:[{"id":"eero-eerikainen","name":"Eero Eerikäinen","aliases":[],"creator":true,"role":"architect","source":"https://www.hamhelsinki.fi/en/sculptures/merenkulun-muistomerkki-memorial-for-seafarers/"},{"id":"oskari-jauhiainen","name":"Oskari Jauhiainen","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/merenkulun-muistomerkki-memorial-for-seafarers/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/merenkulun-muistomerkki-memorial-for-seafarers/",
    hint:"Look for the split white beacon on the coastal rock.",
    fact:"Eero Eerikäinen and Oskari Jauhiainen placed a bronze compass at their seafarers’ memorial. A real flame once burned twelve metres above it.",
    center:[60.154106,24.93841],view:[60.1541726,24.938451],pitch:-0.47,width:3.9,height:12,radius:2.07,clearance:0,
    pose:[[7.12,7.32,-23.3],[0,3.49,0],45]
  },
  'nordic-profit':{
    name:"Liikevoitto / Profit",year:1954,artist:"Aimo Tukiainen",
    material:"Bronze and water",type:'sculpture',model:'nordic',place:"Runeberginkatu 14, Etu-Töölö, Helsinki, Finland",
    tags:["terns","catch","fountain"],
    credits:[{"id":"aimo-tukiainen","name":"Aimo Tukiainen","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/liikevoitto-profit-2/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/liikevoitto-profit-2/",
    hint:"Look above the basin for the tern with a fish.",
    fact:"Aimo Tukiainen gave the School of Economics a fishing lesson. Two terns dive in Profit, but only one comes up with a catch.",
    center:[60.171738,24.923424],view:[60.1717099,24.9234635],pitch:0.09,width:3.6,height:2.7,radius:1.91,clearance:0,
    pose:[[3.14,1.65,4.49],[0,0.79,0],45]
  },
  'nordic-leaf':{
    name:"Lehti / The Leaf",year:1998,artist:"Jean-François Briant",
    material:"Stainless and galvanized steel",type:'sculpture',model:'nordic',place:"Asentajanpuisto, Herttoniemi, Helsinki, Finland",
    tags:["leaf","ear","lattice"],
    credits:[{"id":"jean-francois-briant","name":"Jean-François Briant","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/lehti-the-leaf/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/lehti-the-leaf/",
    hint:"Find an upright leaf with a see-through centre in Asentajanpuisto.",
    fact:"Jean-François Briant called this a plant ear. Helsinki’s municipal engineering workshop built the great steel leaf under his supervision.",
    center:[60.198868,25.041655],view:[60.1988447,25.0415628],pitch:-0.17,width:4.6,height:5.6,radius:2.44,clearance:0,
    pose:[[-10.13,3.42,5.16],[0,1.63,0],45]
  },
  // HAM height including plinth about 4 m.
  'nordic-lifting-power':{
    name:"Lifting power",year:1962,artist:"Matti Haupt",
    material:"Bronze and stone",type:'sculpture',model:'nordic',place:"Telakanpuistikko, Eira, Telakkakadun and Merimiehenkadun risteys, Helsinki, Finland",
    tags:["globe","cable","strength"],
    credits:[{"id":"matti-haupt","name":"Matti Haupt","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/kohottava-voima-lifting-power/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/kohottava-voima-lifting-power/",
    hint:"Find the kneeling man holding the globe aloft.",
    fact:"Matti Haupt made the globe lifter in Italy and exhibited it there before it travelled north for a Finnish cable factory’s fiftieth birthday.",
    center:[60.15937,24.93271],view:[60.1593408,24.9326851],pitch:-0.07,width:2.54,height:4,radius:1.35,clearance:0,
    pose:[[-3.17,2.44,7.47],[0,1.16,0],45]
  },
  'nordic-shoe':{
    name:"The Shoe",year:1994,artist:"Aarne Jämsä",
    material:"Concrete and broken ceramic tiles",type:'sculpture',model:'nordic',place:"Mikkolankuja 1, Pakila, Helsinki, Finland",
    tags:["mosaic","boot","fountain"],
    credits:[{"id":"aarne-jamsa","name":"Aarne Jämsä","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/the-shoe/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/the-shoe/",
    hint:"Look for a mosaic boot by the school pool.",
    fact:"Aarne Jämsä and the pupils imagined shoelaces made of water. Look for two faces among the broken ceramic tiles.",
    center:[60.24133,24.96619],view:[60.2413062,24.9662261],pitch:0.2,width:3.3,height:2.04,radius:1.75,clearance:0,
    pose:[[2.49,1.35,3.31],[0,0.59,0],45]
  },
  'nordic-engagement':{
    name:"Engagement",year:2000,artist:"Dennis Oppenheim",
    material:"Painted steel and illuminated acrylic",type:'sculpture',model:'nordic',place:"Ruoholahdentori, Ruoholahti, Helsinki, Finland",
    tags:["rings","houses","marriage"],
    credits:[{"id":"dennis-oppenheim","name":"Dennis Oppenheim","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/kihlaus-engagement/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/kihlaus-engagement/",
    hint:"Look up at the two diamonds over Ruoholahdentori.",
    fact:"Dennis Oppenheim replaced the diamonds on two engagement rings with illuminated houses. The bands touch, yet the houses lean apart.",
    center:[60.16226,24.913965],view:[60.162177,24.9141051],pitch:-0.15,width:12,height:7.4,radius:6.36,clearance:0,
    pose:[[9.66,4.51,11.51],[0,2.15,0],45]
  },
  'nordic-weightlessness':{
    name:"Painottomuus / Weightlessness",year:1966,artist:"Pekka Kontio",
    material:"Bronze",type:'sculpture',model:'nordic',place:"Nordenskiöldinkatu 20, Laakso, Helsinki, Finland",
    tags:["figures","floating","bronze"],
    credits:[{"id":"pekka-kontio","name":"Pekka Kontio","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/painottomuus-weightlessness/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/painottomuus-weightlessness/",
    hint:"Find two bodies stretched out over a low stone base.",
    fact:"Pekka Kontio turned two heavy bronze figures sideways. Follow the loose sweep of their limbs and the ground seems to fall away.",
    center:[60.192307,24.924091],view:[60.192278,24.9241289],pitch:0.16,width:3.94,height:2.14,radius:2.09,clearance:0,
    pose:[[2.49,1.35,3.83],[0,0.6,0],45]
  },
  // Low bedrock relief walkable.
  'nordic-rock-sun':{
    name:"Kallioaurinko / The Rock Sun",year:1994,artist:"Matti Peltokangas",
    material:"Red granite bedrock",type:'sculpture',model:'nordic',place:"Kuutamotie, Käpylä, Helsinki, Finland",
    tags:["rain","sun","time"],
    credits:[{"id":"matti-peltokangas","name":"Matti Peltokangas","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/kallioaurinko-the-rock-sun/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/kallioaurinko-the-rock-sun/",
    hint:"Look down for a sun carved into the bedrock.",
    fact:"Matti Peltokangas made the same grooves do two jobs. They divide passing shadows like a clock and channel rain into a mirror.",
    center:[60.219826,24.956274],view:[60.2198239,24.9563339],pitch:0.43,width:4.3,height:0.16,radius:2.28,clearance:0,
    pose:[[4.98,1.38,0.35],[0,-0.43,0],45]
  },
  'nordic-dinner-table':{
    name:"Dinner Table",year:2000,artist:"Matti Peltokangas",
    material:"Grey Ristijärvi granite",type:'sculpture',model:'nordic',place:"Henrikintie, Pitäjänmäki, Helsinki, Finland",
    tags:["table","supper","granite"],
    credits:[{"id":"matti-peltokangas","name":"Matti Peltokangas","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/dinner-table/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/dinner-table/",
    hint:"Count the polished places on top of the stone table.",
    fact:"Matti Peltokangas unveiled this table on Easter night. Twelve circles polished into the rough granite set the places for the Last Supper.",
    center:[60.225456,24.846676],view:[60.2254291,24.8466352],pitch:0.29,width:4.38,height:1.07,radius:2.32,clearance:0,
    pose:[[-3.06,1.4,4.06],[0,0.01,0],45]
  },
  // Estimated steel section and span.
  'nordic-helsinki-arch':{
    name:"The Helsinki Arch",year:1983,artist:"Bernard Kirschenbaum",
    material:"Steel",type:'sculpture',model:'nordic',place:"Tamminiementie 6, Meilahti, Helsinki, Finland",
    tags:["arch","minimalism","steel"],
    credits:[{"id":"bernard-kirschenbaum","name":"Bernard Kirschenbaum","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/helsinki-arch-the-helsinki-arch/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/helsinki-arch-the-helsinki-arch/",
    hint:"Search the Meilahti lawn for an arch resting on its back.",
    fact:"Bernard Kirschenbaum flipped the triumphal arch upside down. Its lowest point is the very place a victory parade would usually pass through.",
    center:[60.19102,24.88189],view:[60.1911027,24.8819505],pitch:0.03,width:11.4,height:2.83,radius:6.04,clearance:0,
    pose:[[4.52,3.65,-12.43],[0,0.05,0],45]
  },
  'nordic-flock-of-geese':{
    name:"Hanhiparvi / Flock of geese",year:2000,artist:"Pirkko Nukari",
    material:"Bronze",type:'sculpture',model:'nordic',place:"Lintulahden aukio, Sörnäinen, Helsinki, Finland",
    tags:["birds","geese","sentries"],
    credits:[{"id":"pirkko-nukari","name":"Pirkko Nukari","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/hanhiparvi-flock-of-geese/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/hanhiparvi-flock-of-geese/",
    hint:"Look at foot level for the little guards of Lintulahden aukio.",
    fact:"Pirkko Nukari chose domestic geese to guard the square. A live flock would raise an almighty racket at the first sign of trouble.",
    center:[60.18453,24.962852],view:[60.1845217,24.9627847],pitch:0.26,width:4.4,height:1.24,radius:2.33,clearance:0,
    pose:[[-4.95,1.41,1.23],[0,0.09,0],45]
  },
  'nordic-fazer-rooster':{
    name:"The Fazer Rooster",year:1991,artist:"Björn Weckström",
    material:"Bronze",type:'sculpture',model:'nordic',place:"Kluuvikatu 3, Kluuvi, Helsinki, Finland",
    tags:["rooster","cafe","centenary"],
    credits:[{"id":"bjorn-weckstrom","name":"Björn Weckström","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/fazerin-kukko-the-fazer-rooster/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/fazerin-kukko-the-fazer-rooster/",
    hint:"Look outside the café for a rooster reduced to its silhouette.",
    fact:"Björn Weckström simplified the Fazer rooster so far that one viewer saw a neck vertebra in the bronze. It marked the company’s hundredth birthday.",
    center:[60.16853,24.947456],view:[60.1685028,24.9474444],pitch:0.15,width:2.36,height:2.43,radius:1.25,clearance:0,
    pose:[[-1.03,1.48,4.83],[0,0.71,0],45]
  },
  // HAM dimensions 2 × 3 m.
  'nordic-yesterday-today-tomorrow':{
    name:"Eilen Tänään Huomenna/ Yesterday Today Tomorrow",year:1996,artist:"Anu Kiiskinen",
    material:"Flame-cut steel plate",type:'sculpture',model:'nordic',place:"Mustankivenpuisto, Vuosaari, Helsinki, Finland",
    tags:["spiral","time","quarry"],
    credits:[{"id":"anu-kiiskinen","name":"Anu Kiiskinen","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/eilen-tanaan-huomenna-yesterday-today-tomorrow/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/eilen-tanaan-huomenna-yesterday-today-tomorrow/",
    hint:"Find a spiral at the western entrance to Mustankivenpuisto.",
    fact:"Anu Kiiskinen conceived this steel spiral while drawing a line of earth and stone through a former quarry. Three metres of steel hold three days.",
    center:[60.20554,25.13964],view:[60.2055404,25.139696],pitch:0.22,width:3,height:2,radius:1.59,clearance:0,
    pose:[[4.06,1.35,-0.07],[0,0.58,0],45]
  },
  'nordic-civil-war-crescendo':{
    name:"Crescendo — Memorial to the Victims of the 1918 Civil War",year:1970,artist:"Taisto Martiskainen",
    material:"Bronze on red granite",type:'sculpture',model:'nordic',place:"Nordenskiöldinkatu / Pohjoinen Stadiontie, Helsinki, Finland",
    tags:["memorial","folds","faces"],
    credits:[{"id":"taisto-martiskainen","name":"Taisto Martiskainen","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/crescendo-vuoden-1918-kansalaissodan-uhrien-muistomerkki-a-memorial-to-those-who-fell-in-the-1918/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/crescendo-vuoden-1918-kansalaissodan-uhrien-muistomerkki-a-memorial-to-those-who-fell-in-the-1918/",
    hint:"Look for faces emerging from the folds above a red stone base.",
    fact:"Taisto Martiskainen pressed human faces into waves of bronze. The title Crescendo asks you to imagine those voices growing louder together.",
    center:[60.190807,24.925196],view:[60.1908251,24.925302],pitch:-0.08,width:5.8,height:4.51,radius:3.07,clearance:0,
    pose:[[8.66,2.75,-2.98],[0,1.31,0],45]
  },
  'nordic-open-arms':{
    name:"Open Arms",year:1972,artist:"Alpo Jaakola",
    material:"Red granite",type:'sculpture',model:'nordic',place:"Kaupunginpuutarha, Taka-töölö, Helsinki, Finland",
    tags:["family","bench","granite"],
    credits:[{"id":"alpo-jaakola","name":"Alpo Jaakola","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/open-arms-stone-bench/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/open-arms-stone-bench/",
    hint:"Look in the city garden for a bench with a family carved into its back.",
    fact:"Alpo Jaakola put a whole family on a single bench and still left room for you. Their granite arms reach around the seat.",
    center:[60.186104,24.932238],view:[60.1861026,24.932294],pitch:0.28,width:2.83,height:1.56,radius:1.5,clearance:0,
    pose:[[3.28,1.35,0.17],[0,0.44,0],45]
  },
  'nordic-avarte':{
    name:"Avarte",year:1988,artist:"Kari Huhtamo",
    material:"Polished steel",type:'sculpture',model:'nordic',place:"Hiekkakiventie 2, Malmi, Helsinki, Finland",
    tags:["arcs","steel","motion"],
    credits:[{"id":"kari-huhtamo","name":"Kari Huhtamo","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/avarte/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/avarte/",
    hint:"Look for bright lines crossing a large steel circle.",
    fact:"Kari Huhtamo used a circle as a frame for a little burst of motion. The straight rods seem to shoot straight through the curved ones.",
    center:[60.239502,25.018274],view:[60.239462,25.0182256],pitch:-0.02,width:4.87,height:3.75,radius:2.58,clearance:0,
    pose:[[-3.92,2.29,6.53],[0,1.09,0],45]
  },
};
