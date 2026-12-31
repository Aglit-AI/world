// Published map pins are approximate. View points, bearings, component sizes and
// camera poses are design estimates pending a walk in the integrated terrain.
// Width encloses the interaction footprint, including any overhang.
export const euroArt={
  // Point and nominal 10 m height from https://en.wikipedia.org/wiki/Sverd_i_fjell
  'euro-sverd':{
    name:"Sverd i fjell",year:1983,artist:"Fritz Røed",
    material:"Bronze",type:'sculpture',place:"Møllebukta, Stavanger, Norway",model:'euro',
    tags:["swords","peace","Hafrsfjord","Vikings"],
    credits:[{"id":"fritz-roed","name":"Fritz Røed","aliases":[],"creator":true,"role":"sculptor","source":"https://www.fjordnorway.com/en/attractions/swords-in-rock"}],
    source:"https://www.fjordnorway.com/en/attractions/swords-in-rock",
    hint:"Follow the bay path to the three hilts above the rock.",
    fact:"Fritz Røed planted all three swords blade first. Even the tallest, for the victorious king, is stuck fast in the rock and cannot be drawn again.",
    center:[58.9414,5.6713],view:[58.94146,5.67138],pitch:-0.4,width:8,height:10,radius:4,clearance:0,
    pose:[[7,3,-19],[0,5,0],45]
  },
  // Geneva tourism pin and 12 m height. Joinery and leg spacing estimated.
  'euro-chair':{
    name:"Broken Chair",year:1997,artist:"Daniel Berset",
    material:"Wood",type:'sculpture',place:"Place des Nations, Geneva, Switzerland",model:'euro',
    tags:["landmines","chair","peace","splinters"],
    credits:[{"id":"daniel-berset","name":"Daniel Berset","aliases":[],"creator":true,"role":"sculptor","source":"https://www.geneve.com/en/attractions/broken-chair"}],
    source:"https://www.geneve.com/en/attractions/broken-chair",
    hint:"Cross the open square opposite the Palace of Nations.",
    fact:"Daniel Berset left one front leg in splinters. The other three keep twelve metres of chair upright, a plea from landmine survivors facing the United Nations.",
    center:[46.22297,6.13885],view:[46.22291,6.13891],pitch:-0.45,width:6.6,height:12,radius:3.3,clearance:0,
    pose:[[11,3,21],[0,6,0],46]
  },
  // Tourism map pin. Nominal height from https://en.wikipedia.org/wiki/Prague_Metronome • static mid-swing.
  'euro-metronome':{
    name:"Stroj času (Prague Metronome)",year:1991,artist:"Vratislav Karel Novák",
    material:"Steel",type:'sculpture',place:"Letná Park, Prague, Czechia",model:'euro',
    tags:["time machine","pendulum","kinetic","metronome"],
    credits:[{"id":"vratislav-karel-novak","name":"Vratislav Karel Novák","aliases":[],"creator":true,"role":"sculptor","source":"https://www.prague.eu/en/object/places/3003/metronome"}],
    source:"https://www.prague.eu/en/object/places/3003/metronome",
    hint:"Look above the terrace at the top of the Letná steps.",
    fact:"Vratislav Karel Novák gave Prague a seven-ton timekeeper. Its long red hand sweeps the skyline where a giant statue of Stalin once stood.",
    center:[50.094715,14.415968],view:[50.094805,14.415965],pitch:-0.55,width:14,height:25,radius:7,clearance:0,
    pose:[[-9,5,-44],[1,12,0],46]
  },
  // HAM pin and pipe envelope 10.5 × 6.5 × 8.5 m. Reduced pipe count.
  'euro-sibelius':{
    name:"Passio Musicae (Sibelius Monument)",year:1967,artist:"Eila Hiltunen",
    material:"Acid-resistant steel",type:'sculpture',place:"Sibelius Park, Helsinki, Finland",model:'euro',
    tags:["pipes","composer","music","Töölö"],
    credits:[{"id":"eila-hiltunen","name":"Eila Hiltunen","aliases":[],"creator":true,"role":"sculptor","source":"https://www.hamhelsinki.fi/en/sculptures/sibelius-monumentti-sibelius-monument/"}],
    source:"https://www.hamhelsinki.fi/en/sculptures/sibelius-monumentti-sibelius-monument/",
    hint:"Find the silver pipes among the trees in Töölö.",
    fact:"Eila Hiltunen made a memorial you can listen to. Step beneath the uneven ranks of pipes and their hollow interiors give your sounds back as echoes.",
    center:[60.18206,24.913342],view:[60.181998,24.91338],pitch:-0.27,width:10.5,height:8.5,radius:5.25,clearance:0,
    pose:[[6,2,18],[0,4,0],47]
  },
  // Article point and roughly 2 m diameter tubes. Overall span and height estimated.
  'euro-berlin':{
    name:"Berlin",year:1987,artist:"Brigitte Matschinsky-Denninghoff and Martin Matschinsky",
    material:"Stainless steel and concrete",type:'sculpture',place:"Tauentzienstraße, Berlin, Germany",model:'euro',
    tags:["chain","division","steel","Berlin Wall"],
    credits:[{"id":"brigitte-matschinsky-denninghoff","name":"Brigitte Matschinsky-Denninghoff","aliases":[],"creator":true,"role":"sculptor","source":"https://en.wikipedia.org/wiki/Berlin_(sculpture)"},
      {"id":"martin-matschinsky","name":"Martin Matschinsky","aliases":[],"creator":true,"role":"sculptor","source":"https://en.wikipedia.org/wiki/Berlin_(sculpture)"}],
    source:"https://en.wikipedia.org/wiki/Berlin_(sculpture)",
    hint:"Look along the central promenade toward the Memorial Church.",
    fact:"Brigitte Matschinsky-Denninghoff and Martin Matschinsky bent four steel bundles into a broken chain. The gap between the links once stood for a divided Berlin.",
    center:[52.503389,13.338639],view:[52.50337,13.338764],pitch:-0.38,width:10,height:8,radius:5,clearance:0,
    pose:[[19,3,6],[0,4,0],44]
  },
  // Article pin and 22 m height. Opening year reported as 1982 or 1983.
  'euro-ocell':{
    name:"Dona i Ocell",year:1983,artist:"Joan Miró and Joan Gardy Artigas",
    material:"Concrete and glazed ceramic",type:'sculpture',place:"Parc de Joan Miró, Barcelona, Spain",model:'euro',
    tags:["woman","bird","trencadís","tiles","crescent"],
    credits:[{"id":"joan-miro","name":"Joan Miró","aliases":[],"creator":true,"role":"sculptor","source":"https://en.wikipedia.org/wiki/Dona_i_Ocell"},
      {"id":"joan-gardy-artigas","name":"Joan Gardy Artigas","aliases":[],"creator":true,"role":"ceramist","source":"https://en.wikipedia.org/wiki/Dona_i_Ocell"}],
    source:"https://en.wikipedia.org/wiki/Dona_i_Ocell",
    hint:"Look for the yellow crescent above the park pool.",
    fact:"Joan Miró balanced a bird like a yellow moon on a tilted cylinder. Joan Gardy Artigas pieced the brilliant skin together from broken tiles.",
    center:[41.37778,2.14694],view:[41.37788,2.14708],pitch:-0.49,width:6,height:22,radius:3,clearance:0,
    pose:[[12,4,-37],[0,11,0],46]
  },
  // Article point. Estimate 18 m needle, satellite knot offset and orientation. Interaction at needle.
  'euro-cadorna':{
    name:"Ago, Filo e Nodo",year:2000,artist:"Claes Oldenburg and Coosje van Bruggen",
    material:"Painted stainless steel and reinforced plastic",type:'sculpture',place:"Piazzale Cadorna, Milan, Italy",model:'euro',
    tags:["needle","thread","knot","sewing","metro"],
    credits:[{"id":"claes-oldenburg","name":"Claes Oldenburg","aliases":[],"creator":true,"role":"sculptor","source":"https://en.wikipedia.org/wiki/Needle,_Thread_and_Knot"},
      {"id":"coosje-van-bruggen","name":"Coosje van Bruggen","aliases":[],"creator":true,"role":"sculptor","source":"https://en.wikipedia.org/wiki/Needle,_Thread_and_Knot"}],
    source:"https://en.wikipedia.org/wiki/Needle,_Thread_and_Knot",
    hint:"Start on the station forecourt and follow the three colours across the square.",
    fact:"Claes Oldenburg and Coosje van Bruggen threaded a needle with the colours of Milan’s first three metro lines. The thread dives underground like a train and comes up in a knot.",
    center:[45.468122,9.176631],view:[45.468166,9.176574],pitch:-0.49,width:9,height:18,radius:4.5,clearance:0,
    pose:[[-29,9,-14],[2,7,6],50]
  },
  // SIR map and 2.8 × 2 × 6 m figure, estimated 1.6 m plinth.
  'euro-zadkine':{
    name:"The Destroyed City",year:1953,artist:"Ossip Zadkine",
    material:"Bronze on stone",type:'sculpture',place:"Plein 1940, Rotterdam, Netherlands",model:'euro',
    tags:["De verwoeste stad","heart","war","harbour"],
    credits:[{"id":"ossip-zadkine","name":"Ossip Zadkine","aliases":[],"creator":true,"role":"sculptor","source":"https://www.sculptureinternationalrotterdam.nl/en/collection/the-destroyed-city/"}],
    source:"https://www.sculptureinternationalrotterdam.nl/en/collection/the-destroyed-city/",
    hint:"Find the raised hands beside the Maritime Museum.",
    fact:"Ossip Zadkine tore the heart out of his bronze figure. The patch of sky between its ribs stands for the city centre Rotterdam lost to bombing.",
    center:[51.9176368,4.4830665],view:[51.91761,4.483015],pitch:-0.45,width:3.2,height:7.6,radius:1.6,clearance:0,
    pose:[[-5,2,13],[0,3.8,0],45]
  },
  // SIR pin and 2.4 × 6.5 m. Estimated braid pitch and end binding.
  'euro-plait':{
    name:"The Plait",year:2020,artist:"Kalliopi Lemos",
    material:"Steel",type:'sculpture',place:"Westersingel, Rotterdam, Netherlands",model:'euro',
    tags:["braid","hair","women","liberation"],
    credits:[{"id":"kalliopi-lemos","name":"Kalliopi Lemos","aliases":[],"creator":true,"role":"sculptor","source":"https://www.sculptureinternationalrotterdam.nl/en/collection/the-plait/"}],
    source:"https://www.sculptureinternationalrotterdam.nl/en/collection/the-plait/",
    hint:"Follow the sculpture terrace beside the Westersingel canal.",
    fact:"Kalliopi Lemos cut a braid free and stood it upright. This steel lock of hair, taller than a giraffe, was unveiled on International Women’s Day.",
    center:[51.9187479,4.471937],view:[51.91879359,4.47190161],pitch:-0.31,width:2.4,height:6.5,radius:1.2,clearance:0,
    pose:[[4,2,-11],[0,3.25,0],46]
  },
  // SIR pin and 2 m bronze. Estimated 20 cm mounting course and knot depth.
  'euro-knot':{
    name:"The Knot",year:1976,artist:"Shinkichi Tajiri",
    material:"Bronze",type:'sculpture',place:"Coolsingel 117, Rotterdam, Netherlands",model:'euro',
    tags:["De Knoop","loop","tension","rope"],
    credits:[{"id":"shinkichi-tajiri","name":"Shinkichi Tajiri","aliases":[],"creator":true,"role":"sculptor","source":"https://www.sculptureinternationalrotterdam.nl/en/collection/the-knot/"}],
    source:"https://www.sculptureinternationalrotterdam.nl/en/collection/the-knot/",
    hint:"Look for a bronze loop by the former bank on the Coolsingel.",
    fact:"Shinkichi Tajiri wanted a shape anyone could read, from Tokyo to the Amazon. Is the bronze knot a tight embrace or a problem to untangle?",
    center:[51.9196915,4.4802325],view:[51.91965,4.48021],pitch:-0.07,width:2.5,height:2.2,radius:1.25,clearance:0,
    pose:[[1.8,1.35,4.7],[0,1.1,0],43]
  },
  // SIR pin and 8.5 m height. Drum angles and figural network estimated.
  'euro-cascade':{
    name:"Cascade",year:2010,artist:"Atelier Van Lieshout",
    material:"Polyester",type:'sculpture',place:"Churchillplein, Rotterdam, Netherlands",model:'euro',
    tags:["oil","barrels","waterfall","drums"],
    credits:[{"id":"atelier-van-lieshout","name":"Atelier Van Lieshout","aliases":[],"creator":true,"role":"sculptor","source":"https://www.sculptureinternationalrotterdam.nl/en/collection/cascade-en/"}],
    source:"https://www.sculptureinternationalrotterdam.nl/en/collection/cascade-en/",
    hint:"Find the dark waterfall of barrels at the end of the Coolsingel.",
    fact:"Look between the eighteen oil drums in Atelier Van Lieshout’s waterfall. The drips turn into people, and one is trying to climb back up.",
    center:[51.91822,4.4823708],view:[51.918275,4.48232],pitch:-0.39,width:3,height:8.5,radius:1.5,clearance:0,
    pose:[[-6,2,-14],[0,4.25,0],45]
  },
  // SIR pin and 3.2 × 2.9 × 6.5 m. Installed 1965. Plate outlines estimated.
  'euro-tamanoir':{
    name:"Le Tamanoir",year:1963,artist:"Alexander Calder",
    material:"Steel",type:'sculpture',place:"Aveling and Venkelweg, Hoogvliet, Rotterdam, Netherlands",model:'euro',
    tags:["anteater","stabile","bolts","animal"],
    credits:[{"id":"alexander-calder","name":"Alexander Calder","aliases":[],"creator":true,"role":"sculptor","source":"https://www.sculptureinternationalrotterdam.nl/en/collection/le-tamanoir/"}],
    source:"https://www.sculptureinternationalrotterdam.nl/en/collection/le-tamanoir/",
    hint:"Look for the long snout near the corner of Aveling and Venkelweg.",
    fact:"Alexander Calder called this bolted steel beast The Anteater. Follow the curve from its high rump to the long nose and the flat plates turn into an animal.",
    center:[51.8668396,4.3522297],view:[51.86689,4.35227],pitch:-0.08,width:6.5,height:3.2,radius:3.25,clearance:0,
    pose:[[3,2,-10],[0,1.55,0],39]
  },
  // SIR pin and 8 × 2 × 0.25 m. Static offset angles and pivot height estimated.
  'euro-rectangles':{
    name:"Two Turning Vertical Rectangles",year:1969,artist:"George Rickey",
    material:"Stainless steel",type:'sculpture',place:"Binnenwegplein, Rotterdam, Netherlands",model:'euro',
    tags:["kinetic","wind","blades","panels"],
    credits:[{"id":"george-rickey","name":"George Rickey","aliases":[],"creator":true,"role":"sculptor","source":"https://www.sculptureinternationalrotterdam.nl/en/collection/two-turning-vertical-rectangles-en/"}],
    source:"https://www.sculptureinternationalrotterdam.nl/en/collection/two-turning-vertical-rectangles-en/",
    hint:"Look up over the pedestrian square at Binnenwegplein.",
    fact:"George Rickey first proposed a twenty-metre alternative to a fountain. The costly foundations sank that plan, and Rotterdam got these two wind-driven rectangles instead.",
    center:[51.918338,4.477524],view:[51.918309,4.47758],pitch:-0.5,width:2,height:8,radius:1,clearance:0,
    pose:[[4,2,14],[0,4,0],44]
  },
  // SIR pin and 8.6 × 8.6 × 1.83 m rack. Contents, lamp and spacing estimated.
  'euro-depot':{
    name:"Lost Luggage Depot",year:2001,artist:"Jeff Wall",
    material:"Cast iron",type:'sculpture',place:"Wilhelminakade, Rotterdam, Netherlands",model:'euro',
    tags:["suitcases","luggage","emigration","pier"],
    credits:[{"id":"jeff-wall","name":"Jeff Wall","aliases":[],"creator":true,"role":"sculptor","source":"https://www.sculptureinternationalrotterdam.nl/en/collection/lost-luggage-depot-en/"}],
    source:"https://www.sculptureinternationalrotterdam.nl/en/collection/lost-luggage-depot-en/",
    hint:"Walk to the end of Wilhelmina Pier beside Hotel New York.",
    fact:"Jeff Wall cast abandoned luggage in iron where emigrants once boarded ships for America. The travellers have gone, but even the smallest bag is too heavy to carry away.",
    center:[51.90430665,4.4830831],view:[51.90433,4.4832],buildingFootprint:[8.6,8.6,0],pitch:-0.04,width:8.6,height:1.83,radius:4.3,clearance:0,
    pose:[[7,5,-11],[0,0.88,0],43]
  },
};
