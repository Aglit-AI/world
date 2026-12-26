// Mexico. Public-site survey and approach points © OpenStreetMap contributors.
// See https://www.openstreetmap.org/copyright (ODbL). Individual object and
// way identifiers below. Local offsets are metres east and south. Approaches
// on the grounds between mapped paths and unsurveyed proportions are estimates.
// Source dimensions refer to the sculpture, exclusive of any separate plinth.
// Orientation, secondary detail, relief and multi-part layouts are interpretive.
// The 1968 Olympic route uses the sites after relocation.
// Unmapped in-game approaches are on the landscaped grounds, using local
// road lines to avoid the carriageways. Real visitor access may vary.
export const magueyArt={
  // https://www.openstreetmap.org/node/4143247400 · approach https://www.openstreetmap.org/way/156360962
  // https://tesiunamdocumentos.dgb.unam.mx/ppt2002/0325024/0325024.pdf#page=79
  'maguey-4143247400':{
    mapPoint:"https://www.openstreetmap.org/node/4143247400",approachSource:"https://www.openstreetmap.org/way/156360962",reference:"https://tesiunamdocumentos.dgb.unam.mx/ppt2002/0325024/0325024.pdf#page=79",
    survey:"Viewing point estimated on the mapped path.",
    name:"Cóatl",year:1980,yearEvent:"completed",artist:"Helen Escobedo",
    type:"sculpture",material:"Painted steel",place:"Paseo de las Esculturas, UNAM, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","UNAM","Pedregal","Ciudad Universitaria","Coatl"],credits:[
      {id:'helen-escobedo',name:"Helen Escobedo",aliases:["Helen Escobedo Fulda"],creator:true,role:"sculptor",source:"https://radiopodcast.unam.mx/podcast/audio/2467"}
    ],
    hint:"Look through the twisting red and yellow squares on the sculpture path.",
    fact:"Each of Helen Escobedo’s twenty steel squares stands at a slightly different angle. Walk along the fifteen metres of frames and the colour slides from yellow to red. The title is the Nahuatl word for snake.",
    source:"https://radiopodcast.unam.mx/podcast/audio/2467",
    center:[19.3155314,-99.1833338],view:[19.31544947,-99.18330863],pitch:-0.13,
    // A mapped building shell occupies the open frame installation in World.
    // Match its tilted 4 m squares and 15 m run. Keep the path and adjacent buildings.
    buildingFootprint:[5.66,15,-.146],
    model:'maguey',estimatedHeight:5.95,radius:8.24,clearance:0,pose:[[-11.2,6.2,19.2],[0,2.47,0],40]
  },
  // https://www.openstreetmap.org/node/4143247396 · estimated approach on site
  // https://portalrevistas.ucb.br/index.php/CAU/pt_BR/article/download/9459/5700#page=15
  'maguey-4143247396':{
    mapPoint:"https://www.openstreetmap.org/node/4143247396",reference:"https://portalrevistas.ucb.br/index.php/CAU/pt_BR/article/download/9459/5700#page=15",
    survey:"Viewing point estimated on the grounds. No mapped footpath at this spot.",
    name:"Corona del Pedregal",year:1980,artist:"Mathias Goeritz",
    type:"sculpture",material:"Painted steel",place:"Paseo de las Esculturas, UNAM, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","UNAM","Pedregal","Ciudad Universitaria"],credits:[
      {id:'mathias-goeritz',name:"Mathias Goeritz",aliases:[],creator:true,role:"sculptor",source:"https://unamglobal.unam.mx/global_revista/espacio-escultorico-una-joya-artistica-e-historica-de-la-unam/"}
    ],
    hint:"Count the tall red points above the volcanic rock.",
    fact:"Five red prisms open to the sky like the tips of an enormous crown. Mathias Goeritz gave each one a triangular section. Look up between the slats and the steel seems to thin out against the sky.",
    source:"https://unamglobal.unam.mx/global_revista/espacio-escultorico-una-joya-artistica-e-historica-de-la-unam/",
    center:[19.3160897,-99.1839302],view:[19.31616426,-99.18400759],pitch:-0.367,
    model:'maguey',height:12,radius:3.95,clearance:0,pose:[[-11.356,7.42,-15.667],[0,6.018,0],43]
  },
  // https://www.openstreetmap.org/node/4143247395 · estimated approach on site
  // https://portalrevistas.ucb.br/index.php/CAU/pt_BR/article/download/9459/5700#page=12
  'maguey-4143247395':{
    buildingFootprint:[13.92,6.96,2.93],
    mapPoint:"https://www.openstreetmap.org/node/4143247395",reference:"https://portalrevistas.ucb.br/index.php/CAU/pt_BR/article/download/9459/5700#page=12",
    survey:"Viewing point estimated on the grounds. No mapped footpath at this spot.",
    name:"Ave Dos",year:1980,artist:"Hersúa",
    type:"sculpture",material:"Painted ferrocement",place:"Paseo de las Esculturas, UNAM, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","UNAM","Pedregal","Ciudad Universitaria"],credits:[
      {id:'hersua',name:"Hersúa",aliases:["Manuel Hernández Suárez","Hersua"],creator:true,role:"sculptor",source:"https://agendacultural.politicas.unam.mx/?page_id=4193"}
    ],
    hint:"Find the orange wings poised above the vegetation.",
    fact:"Two angular masses appear to tip away from one another. Hersúa built the bird from five half cubes. As you circle it, planes that appeared to touch separate and an entirely different silhouette comes into view.",
    source:"https://agendacultural.politicas.unam.mx/?page_id=4193",
    center:[19.3160471,-99.1830238],view:[19.31614732,-99.18296452],pitch:-0.181,
    model:'maguey',estimatedHeight:8,radius:7.977,clearance:0,pose:[[6.29,5.24,-16.18],[0,4.23,0],45]
  },
  // https://www.openstreetmap.org/node/4143247397 · approach https://www.openstreetmap.org/way/26804606
  // https://agendacultural.politicas.unam.mx/?page_id=4193
  'maguey-4143247397':{
    mapPoint:"https://www.openstreetmap.org/node/4143247397",approachSource:"https://www.openstreetmap.org/way/26804606",reference:"https://agendacultural.politicas.unam.mx/?page_id=4193",
    survey:"Viewing point estimated on the mapped path.",
    name:"Ocho Conejo",year:1980,artist:"Federico Silva",
    type:"sculpture",material:"Painted reinforced concrete",place:"Paseo de las Esculturas, UNAM, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","UNAM","Pedregal","Ciudad Universitaria"],credits:[
      {id:'federico-silva',name:"Federico Silva",aliases:[],creator:true,role:"sculptor",source:"https://aapaunam.mx/assets/dic_2018.pdf#page=28"}
    ],
    hint:"Find the tall ears above two triangular supports.",
    fact:"A horizontal slab bridges two triangular bases. Look above that line to find the ears of Federico Silva’s rabbit. The ten-metre concrete animal rises through plants rooted in the lava of the Xitle volcano.",
    source:"https://aapaunam.mx/assets/dic_2018.pdf#page=28",
    center:[19.3164875,-99.183681],view:[19.31649998,-99.1837614],pitch:-0.391,
    model:'maguey',height:10,radius:3.39,clearance:0,pose:[[-16.362,6.829,-3.005],[0,5.08,0],43]
  },
  // https://www.openstreetmap.org/node/4478203257 · approach https://www.openstreetmap.org/way/156360962
  // https://unamglobal.unam.mx/global_revista/espacio-escultorico-una-joya-artistica-e-historica-de-la-unam/
  'maguey-4478203257':{
    mapPoint:"https://www.openstreetmap.org/node/4478203257",approachSource:"https://www.openstreetmap.org/way/156360962",reference:"https://unamglobal.unam.mx/global_revista/espacio-escultorico-una-joya-artistica-e-historica-de-la-unam/",
    survey:"Viewing point estimated on the mapped path.",
    name:"Cólotl",year:1978,artist:"Sebastián",
    type:"sculpture",material:"Welded and painted steel",place:"Paseo de las Esculturas, UNAM, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","UNAM","Pedregal","Ciudad Universitaria"],credits:[
      {id:'enrique-carbajal',name:"Sebastián",aliases:["Enrique Carbajal","Enrique Carbajal González","Sebastián Enrique Carbajal"],creator:true,role:"sculptor",source:"https://unamglobal.unam.mx/global_revista/espacio-escultorico-una-joya-artistica-e-historica-de-la-unam/"}
    ],
    hint:"Look for the blue folds balanced on their tips.",
    fact:"Only the lower corners of these enormous blue folds meet the ground. Sebastián used the changing angles of the steel to suggest a scorpion, the creature named by the Nahuatl title. See if you can trace its raised tail.",
    source:"https://portalrevistas.ucb.br/index.php/cau/pt_BR/article/download/9459/5700/42157#page=14",
    center:[19.3157205,-99.1839706],view:[19.31579222,-99.18401714],pitch:-0.336,
    model:'maguey',estimatedHeight:9.984,radius:4.39,clearance:0,pose:[[-9.156,6.044,-14.361],[0,4.82,0],43]
  },
  // https://www.openstreetmap.org/node/4143247399 · estimated approach on site
  // https://portalrevistas.ucb.br/index.php/cau/pt_BR/article/download/9459/5700/42157#page=16
  'maguey-4143247399':{
    mapPoint:"https://www.openstreetmap.org/node/4143247399",reference:"https://portalrevistas.ucb.br/index.php/cau/pt_BR/article/download/9459/5700/42157#page=16",
    survey:"Viewing point estimated on the grounds. No mapped footpath at this spot.",
    name:"Variante de la Llave de Kepler",year:1980,artist:"Manuel Felguérez",
    type:"sculpture",material:"Painted steel",place:"Paseo de las Esculturas, UNAM, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","UNAM","Pedregal","Ciudad Universitaria"],credits:[
      {id:'manuel-felguerez',name:"Manuel Felguérez",aliases:[],creator:true,role:"sculptor",source:"https://culturacoyoacan.com/wp-content/uploads/2024/06/ATLAS_PATRIMONIAL-DE-BIENES_CULTURALES-compressed.pdf#page=49"}
    ],
    hint:"Find the red prism among dark diagonals on the sculpture walk.",
    fact:"A red prism holds the centre of Manuel Felguérez’s planetary puzzle. Crossed bars lead the eye round it, and a high oval frames a patch of sky. The work takes its name from Johannes Kepler, who described how planets orbit the Sun.",
    source:"https://culturacoyoacan.com/wp-content/uploads/2024/06/ATLAS_PATRIMONIAL-DE-BIENES_CULTURALES-compressed.pdf#page=49",
    center:[19.3155231,-99.1841906],view:[19.31555923,-99.18417695],pitch:-0.129,
    model:'maguey',estimatedHeight:4,radius:1.64,clearance:0,pose:[[2.351,2.867,-6.593],[0,2.102,0],43]
  },
  // https://www.openstreetmap.org/node/4158677143 · approach https://www.openstreetmap.org/way/414743568
  // https://commons.wikimedia.org/wiki/File%3ALa_Espiga_-_Rufino_Tamayo.jpg
  'maguey-4158677143':{
    mapPoint:"https://www.openstreetmap.org/node/4158677143",approachSource:"https://www.openstreetmap.org/way/414743568",reference:"https://commons.wikimedia.org/wiki/File%3ALa_Espiga_-_Rufino_Tamayo.jpg",
    survey:"Viewing point estimated on the mapped path.",
    name:"La Espiga",year:1980,artist:"Rufino Tamayo",
    type:"sculpture",material:"Carbon steel on reinforced concrete with marble dust",place:"Explanada del MUAC, UNAM, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","UNAM","Pedregal","Ciudad Universitaria","Germinal","MUAC"],credits:[
      {id:'rufino-tamayo',name:"Rufino Tamayo",aliases:[],creator:true,role:"sculptor",source:"https://embed-rech-01.dialog.cm/revista.aapaunam/docs/revista_aapaunam_noviembre_para_iss"}
    ],
    hint:"Look for an ear of wheat towering over the museum plaza.",
    fact:"Dark loops rise from a narrow stalk on the plaza outside the museum. Rufino Tamayo first called this work Germinal, an image of the university as a seedbed for ideas. The outline of an ear of wheat gave it the name people use today.",
    source:"https://embed-rech-01.dialog.cm/revista.aapaunam/docs/revista_aapaunam_noviembre_para_iss",
    center:[19.3141021,-99.1852046],view:[19.31403851,-99.18523577],pitch:-0.779,
    model:'maguey',height:18,radius:3.969,clearance:0,pose:[[-11.35,10.644,27.602],[0,9.249,0],43]
  },
  // https://www.openstreetmap.org/way/368811117 · approach https://www.openstreetmap.org/way/1058415699
  // https://ru.micisan.unam.mx/bitstream/handle/123456789/18915/VOM_2007_0078_0042.pdf?sequence=1#page=1
  'maguey-368811117':{
    mapPoint:"https://www.openstreetmap.org/way/368811117",approachSource:"https://www.openstreetmap.org/way/1058415699",reference:"https://ru.micisan.unam.mx/bitstream/handle/123456789/18915/VOM_2007_0078_0042.pdf?sequence=1#page=1",
    survey:"Viewing point estimated on the mapped path. The outer radius is 60 m. The centre of the lava field is inside the ring.",
    name:"Espacio Escultórico",year:1979,yearEvent:"inaugurated",artist:"Helen Escobedo · Manuel Felguérez · Mathias Goeritz · Hersúa · Sebastián · Federico Silva",
    type:"sculpture",material:"Concrete modules around volcanic lava",place:"Reserva Ecológica del Pedregal de San Ángel, UNAM, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","UNAM","Pedregal","Ciudad Universitaria","Xitle"],credits:[
      {id:'helen-escobedo',name:"Helen Escobedo",aliases:["Helen Escobedo Fulda"],creator:true,role:"sculptor",source:"https://unamglobal.unam.mx/global_revista/espacio-escultorico-una-joya-artistica-e-historica-de-la-unam/"},
      {id:'manuel-felguerez',name:"Manuel Felguérez",aliases:[],creator:true,role:"sculptor",source:"https://unamglobal.unam.mx/global_revista/espacio-escultorico-una-joya-artistica-e-historica-de-la-unam/"},
      {id:'mathias-goeritz',name:"Mathias Goeritz",aliases:[],creator:true,role:"sculptor",source:"https://unamglobal.unam.mx/global_revista/espacio-escultorico-una-joya-artistica-e-historica-de-la-unam/"},
      {id:'hersua',name:"Hersúa",aliases:["Manuel Hernández Suárez","Hersua"],creator:true,role:"sculptor",source:"https://unamglobal.unam.mx/global_revista/espacio-escultorico-una-joya-artistica-e-historica-de-la-unam/"},
      {id:'enrique-carbajal',name:"Sebastián",aliases:["Enrique Carbajal","Enrique Carbajal González","Sebastián Enrique Carbajal"],creator:true,role:"sculptor",source:"https://unamglobal.unam.mx/global_revista/espacio-escultorico-una-joya-artistica-e-historica-de-la-unam/"},
      {id:'federico-silva',name:"Federico Silva",aliases:[],creator:true,role:"sculptor",source:"https://unamglobal.unam.mx/global_revista/espacio-escultorico-una-joya-artistica-e-historica-de-la-unam/"}
    ],
    hint:"Look for a ring of concrete wedges around a field of lava.",
    fact:"Sixty-four concrete wedges draw a circle around a field of lava. Six artists designed the ring together, leaving the rough surface of the ancient flow exposed. From across the circle the black rock itself becomes the sculpture.",
    source:"https://unamglobal.unam.mx/global_revista/espacio-escultorico-una-joya-artistica-e-historica-de-la-unam/",
    center:[19.318539,-99.182012],view:[19.31877606,-99.18255671],pitch:0.006,
    model:'maguey',height:4,radius:60.514,clearance:0,pose:[[-75.545,129.512,-106.17],[0,1.149,0],47]
  },
  // https://www.openstreetmap.org/node/4143232899 · approach https://www.openstreetmap.org/way/471368069
  // https://www.edemx.com/site/la-nueva-ruta-de-la-amistad/
  'maguey-4143232899':{
    mapPoint:"https://www.openstreetmap.org/node/4143232899",approachSource:"https://www.openstreetmap.org/way/471368069",reference:"https://www.edemx.com/site/la-nueva-ruta-de-la-amistad/",
    survey:"Viewing point estimated on the mapped path.",
    name:"México",year:1968,artist:"Josep Maria Subirachs",
    type:"sculpture",material:"Reinforced concrete",place:"Ruta de la Amistad, Insurgentes Sur and Periférico Sur, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","México 68","Cultural Olympiad","Ruta de la Amistad","Estación 11"],credits:[
      {id:'josep-maria-subirachs',name:"Josep Maria Subirachs",aliases:["José María Subirachs","Josep Ma. Subirachs","호셉 마리아 수비라치"],creator:true,role:"sculptor",source:"https://artsandculture.google.com/story/una-escultura-monumental-que-conmemora-la-celebraci%C3%B3n-cultural-de-m%C3%A9xico-de-1968/TwUBk_jrW6UEIQ?hl=es-419"}
    ],
    hint:"Find the cross with a word hidden across its middle.",
    fact:"Look along the crossbar for the six letters of México. Josep Maria Subirachs turned the letters into relief, so shadows help to spell the word. The masses above and below the bar fit together like a casting and its mould.",
    source:"https://artsandculture.google.com/story/una-escultura-monumental-que-conmemora-la-celebraci%C3%B3n-cultural-de-m%C3%A9xico-de-1968/TwUBk_jrW6UEIQ?hl=es-419",
    center:[19.303295,-99.185039],view:[19.30336811,-99.18510859],pitch:-0.315,
    model:'maguey',height:10.5,radius:5.626,clearance:0,pose:[[-7.53,6.184,-16.019],[0,5.11,0],43]
  },
  // https://www.openstreetmap.org/node/4143232900 · estimated approach on site
  // https://www.edemx.com/site/la-nueva-ruta-de-la-amistad/
  'maguey-4143232900':{
    mapPoint:"https://www.openstreetmap.org/node/4143232900",reference:"https://www.edemx.com/site/la-nueva-ruta-de-la-amistad/",
    survey:"Viewing point estimated on the grounds. No mapped footpath at this spot.",
    name:"Janus",year:1968,artist:"Clement Meadmore",
    type:"sculpture",material:"Reinforced concrete",place:"Ruta de la Amistad, Insurgentes Sur and Periférico Sur, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","México 68","Cultural Olympiad","Ruta de la Amistad","Estación 12"],credits:[
      {id:'clement-meadmore',name:"Clement Meadmore",aliases:[],creator:true,role:"sculptor",source:"https://www.mexicocity.cdmx.gob.mx/venues/janus-clement-meadmore/"}
    ],
    hint:"Trace the open black loop among the Pedregal rocks.",
    fact:"A black band rolls over on itself but stops just before its ends meet. Australian sculptor Clement Meadmore named the work after Janus, the Roman god who looks in two directions. The opening changes shape with every step.",
    source:"https://www.mexicocity.cdmx.gob.mx/venues/janus-clement-meadmore/",
    center:[19.3036738,-99.185551],view:[19.30373641,-99.18562364],pitch:-0.132,
    model:'maguey',estimatedHeight:6,radius:4.862,clearance:0,pose:[[-7.772,4.907,-9.964],[0,2.926,0],43]
  },
  // https://www.openstreetmap.org/node/4143232901 · approach https://www.openstreetmap.org/way/1302366200
  // https://www.edemx.com/site/la-nueva-ruta-de-la-amistad/
  'maguey-4143232901':{
    mapPoint:"https://www.openstreetmap.org/node/4143232901",approachSource:"https://www.openstreetmap.org/way/1302366200",reference:"https://www.edemx.com/site/la-nueva-ruta-de-la-amistad/",
    survey:"Viewing point estimated on the mapped path.",
    name:"Las Tres Gracias",year:1968,artist:"Miloslav Chlupáč",
    type:"sculpture",material:"Reinforced concrete",place:"Ruta de la Amistad, Insurgentes Sur and Periférico Sur, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","México 68","Cultural Olympiad","Ruta de la Amistad","Estación 3"],credits:[
      {id:'miloslav-chlupac',name:"Miloslav Chlupáč",aliases:["Miroslav Chlupac","Miloslav Chlupac"],creator:true,role:"sculptor",source:"https://artsandculture.google.com/story/las-tres-gracias-un-monumento-a-las-olimpiadas-culturales-ruta-de-la-amistad/aAWhPvnI4ltPLw?hl=es-419"}
    ],
    hint:"Find a trio of rose and lilac columns near Insurgentes.",
    fact:"Two pink columns and a lilac companion stand close together. Miloslav Chlupáč cut a different rhythm of bulges and hollows into each profile. Slivers of sky appear and vanish between the three as you move.",
    source:"https://artsandculture.google.com/story/las-tres-gracias-un-monumento-a-las-olimpiadas-culturales-ruta-de-la-amistad/aAWhPvnI4ltPLw?hl=es-419",
    center:[19.3042671,-99.1863999],view:[19.30424831,-99.18647253],pitch:-0.534,
    model:'maguey',height:12.5,radius:4.35,clearance:0,pose:[[-12.69,7.435,15.995],[0,6.23,0],43]
  },
  // https://www.openstreetmap.org/node/4143232902 · estimated approach on site
  // https://www.edemx.com/site/la-nueva-ruta-de-la-amistad/
  'maguey-4143232902':{
    mapPoint:"https://www.openstreetmap.org/node/4143232902",reference:"https://www.edemx.com/site/la-nueva-ruta-de-la-amistad/",
    survey:"Viewing point estimated on the grounds. No mapped footpath at this spot.",
    name:"Reloj Solar",year:1968,artist:"Grzegorz Kowalski",
    type:"sculpture",material:"Reinforced concrete",place:"Ruta de la Amistad, Insurgentes Sur and Periférico Sur, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","México 68","Cultural Olympiad","Ruta de la Amistad","Estación 10"],credits:[
      {id:'grzegorz-kowalski',name:"Grzegorz Kowalski",aliases:[],creator:true,role:"sculptor",source:"https://artsandculture.google.com/story/el-reloj-de-sol-de-la-ciudad-de-m%C3%A9xico-una-sinfon%C3%ADa-visual-ruta-de-la-amistad/hQWxvgH3keD1Iw?hl=es-419"}
    ],
    hint:"Find seven warm-coloured cones on a circular patch of ground.",
    fact:"A yellow cone leans towards an orange neighbour. In Grzegorz Kowalski’s circle some of the seven cones even share a base. Watch how the sun draws a different shadow from each slanting surface.",
    source:"https://artsandculture.google.com/story/el-reloj-de-sol-de-la-ciudad-de-m%C3%A9xico-una-sinfon%C3%ADa-visual-ruta-de-la-amistad/hQWxvgH3keD1Iw?hl=es-419",
    center:[19.3035147,-99.1864947],view:[19.30345708,-99.18662072],pitch:-0.032,
    model:'maguey',height:5,radius:12.388,clearance:0,pose:[[-24.813,15.785,11.881],[0,2.016,0],43]
  },
  // https://www.openstreetmap.org/node/4143232903 · estimated approach on site
  // https://artsandculture.google.com/story/el-viaje-del-ancla-de-legado-ol%C3%ADmpico-a-icono-urbano/KwVhlXJ1isJxIw?hl=es-419
  'maguey-4143232903':{
    mapPoint:"https://www.openstreetmap.org/node/4143232903",reference:"https://artsandculture.google.com/story/el-viaje-del-ancla-de-legado-ol%C3%ADmpico-a-icono-urbano/KwVhlXJ1isJxIw?hl=es-419",
    survey:"Viewing point estimated on the grounds. No mapped footpath at this spot.",
    name:"El Ancla",year:1968,artist:"Willi Gutmann",
    type:"sculpture",material:"Reinforced concrete",place:"Ruta de la Amistad, Insurgentes Sur and Periférico Sur, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","México 68","Cultural Olympiad","Ruta de la Amistad","Estación 2"],credits:[
      {id:'willi-gutmann',name:"Willi Gutmann",aliases:[],creator:true,role:"sculptor",source:"https://artsandculture.google.com/story/la-ancla/KwVhlXJ1isJxIw?hl=es"}
    ],
    hint:"Look for two blue curves that seem to lock together.",
    fact:"A smaller curve slips into a great disc. When Willi Gutmann made El Ancla for the 1968 Olympics it was purple with green edges. The intense blue came nearly three decades later, when the sculptor changed its colour in 1997.",
    source:"https://artsandculture.google.com/story/la-ancla/KwVhlXJ1isJxIw?hl=es",
    center:[19.3030305,-99.1875985],view:[19.30305646,-99.18753538],pitch:-0.294,
    model:'maguey',height:7.5,radius:4.56,clearance:0,pose:[[14.131,4.818,-4.743],[0,3.739,0],43]
  },
  // https://www.openstreetmap.org/node/4143232904 · approach https://www.openstreetmap.org/way/1302366178
  // https://www.edemx.com/site/la-nueva-ruta-de-la-amistad/
  'maguey-4143232904':{
    mapPoint:"https://www.openstreetmap.org/node/4143232904",approachSource:"https://www.openstreetmap.org/way/1302366178",reference:"https://www.edemx.com/site/la-nueva-ruta-de-la-amistad/",
    survey:"Viewing point estimated on the mapped path.",
    name:"Hombre de Paz",year:1968,artist:"Costantino Nivola",
    type:"sculpture",material:"Reinforced concrete",place:"Ruta de la Amistad, Insurgentes Sur and Periférico Sur, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","México 68","Cultural Olympiad","Ruta de la Amistad","Estación 7"],credits:[
      {id:'costantino-nivola',name:"Costantino Nivola",aliases:["Constantino Nivola","Antine Nivola"],creator:true,role:"sculptor",source:"https://artsandculture.google.com/story/el-hombre-de-la-paz-restauran-ruta-del-s%C3%ADmbolo-de-las-olimpiadas-culturales-de-m%C3%A9xico-1968/GwWxpVMfnGYeJA?hl=es-419"}
    ],
    hint:"Find a raised white form above the colours of the Italian flag.",
    fact:"Is that a hand or a dove at the top? Costantino Nivola balanced the shape on two geometric volumes painted in the colours of the Italian flag. The answer depends on which side of the sculpture you see.",
    source:"https://artsandculture.google.com/story/el-hombre-de-la-paz-restauran-ruta-del-s%C3%ADmbolo-de-las-olimpiadas-culturales-de-m%C3%A9xico-1968/GwWxpVMfnGYeJA?hl=es-419",
    center:[19.3023078,-99.1872357],view:[19.30224776,-99.18730194],pitch:-0.399,
    model:'maguey',height:11,radius:3.515,clearance:0,pose:[[-10.462,6.342,15.861],[0,5.613,0],43]
  },
  // https://www.openstreetmap.org/node/4143232905 · estimated approach on site
  // https://www.edemx.com/site/la-nueva-ruta-de-la-amistad/
  'maguey-4143232905':{
    mapPoint:"https://www.openstreetmap.org/node/4143232905",reference:"https://www.edemx.com/site/la-nueva-ruta-de-la-amistad/",
    survey:"Viewing point estimated on the grounds. No mapped footpath at this spot.",
    name:"Señales",year:1968,artist:"Ángela Gurría",
    type:"sculpture",material:"Cement over steel and wire mesh on concrete",place:"Ruta de la Amistad, Insurgentes Sur and Periférico Sur, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","México 68","Cultural Olympiad","Ruta de la Amistad","Estación 1"],credits:[
      {id:'angela-gurria',name:"Ángela Gurría",aliases:[],creator:true,role:"sculptor",source:"https://artsandculture.google.com/story/una-ruta-construida-por-mujeres/WwURL_1fV37XJg?hl=es"}
    ],
    hint:"Look for one white horn and one black horn rising from the lava.",
    fact:"A white horn and a black horn join at the base like a horseshoe. Ángela Gurría made them to mark one end of the Olympic sculpture route. A steel frame and wire mesh carry the cement skin, while solid concrete feet anchor the eighteen-metre work.",
    source:"https://artsandculture.google.com/story/una-ruta-construida-por-mujeres/WwURL_1fV37XJg?hl=es",
    center:[19.3020977,-99.1864498],view:[19.30217992,-99.18652832],pitch:-0.535,
    model:'maguey',height:18,radius:6.456,clearance:0,pose:[[-9.963,11.956,-28.13],[0,8.858,0],43]
  },
  // https://www.openstreetmap.org/node/4143232906 · approach https://www.openstreetmap.org/way/848167256
  // https://static1.squarespace.com/static/55564587e4b0d1d3fb1eda6b/t/6730f5692f1b310738698303/1731261804107/Tomo%2B05%2B-%2BHumanidades%2B-%2BArt%C3%ADculos%2Bdel%2BCongreso%2BAcademia%2BJournals%2BCDMX%2B2024.pdf#page=102
  'maguey-4143232906':{
    mapPoint:"https://www.openstreetmap.org/node/4143232906",approachSource:"https://www.openstreetmap.org/way/848167256",reference:"https://static1.squarespace.com/static/55564587e4b0d1d3fb1eda6b/t/6730f5692f1b310738698303/1731261804107/Tomo%2B05%2B-%2BHumanidades%2B-%2BArt%C3%ADculos%2Bdel%2BCongreso%2BAcademia%2BJournals%2BCDMX%2B2024.pdf#page=102",
    survey:"Viewing point estimated on the mapped path.",
    name:"Muro Articulado",year:1968,artist:"Herbert Bayer",
    type:"sculpture",material:"Concrete on a steel axis",place:"Ruta de la Amistad, Insurgentes Sur and Periférico Sur, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","México 68","Cultural Olympiad","Ruta de la Amistad","Estación 13"],credits:[
      {id:'herbert-bayer',name:"Herbert Bayer",aliases:[],creator:true,role:"sculptor",source:"https://artsandculture.google.com/story/articulated-wall-ruta-de-la-amistad/ngWxdS8O9TKHLA?hl=es-419"}
    ],
    hint:"Look for a bright yellow wall twisting upwards in layers.",
    fact:"Follow the ends of the yellow beams as they turn away from you. Herbert Bayer threaded thirty-three separate concrete pieces onto a steel spine. Together their straight edges trace a curve through the air.",
    source:"https://artsandculture.google.com/story/articulated-wall-ruta-de-la-amistad/ngWxdS8O9TKHLA?hl=es-419",
    center:[19.302366,-99.1855808],view:[19.3024887,-99.1856214],pitch:-0.432,
    model:'maguey',estimatedHeight:16.5,radius:5.622,clearance:0,pose:[[24.093,10.113,14.146],[0,8.146,0],43]
  },
  // https://www.openstreetmap.org/node/4143232907 · estimated approach on site
  // https://www.edemx.com/site/la-nueva-ruta-de-la-amistad/
  'maguey-4143232907':{
    mapPoint:"https://www.openstreetmap.org/node/4143232907",reference:"https://www.edemx.com/site/la-nueva-ruta-de-la-amistad/",
    survey:"Viewing point estimated on the grounds. No mapped footpath at this spot.",
    name:"Disco Solar",year:1968,artist:"Jacques Moeschal",
    type:"sculpture",material:"Reinforced concrete",place:"Ruta de la Amistad, Cuicuilco B, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","México 68","Cultural Olympiad","Ruta de la Amistad","Estación 8"],credits:[
      {id:'jacques-moeschal',name:"Jacques Moeschal",aliases:[],creator:true,role:"sculptor",source:"https://artsandculture.google.com/story/el-legado-de-los-juegos-ol%C3%ADmpicos-de-1968-el-disco-solar-ruta-de-la-amistad/dAURZ45hBRkeJQ?hl=es-419"}
    ],
    hint:"Look for the dark green ring at the entrance to the Olympic Village.",
    fact:"Near the top of Jacques Moeschal’s great green ring the two ends slip past one another. The open circle became an emblem of the 1968 sculpture route. It rises over a much older landscape, the archaeological site of Cuicuilco.",
    source:"https://artsandculture.google.com/story/el-legado-de-los-juegos-ol%C3%ADmpicos-de-1968-el-disco-solar-ruta-de-la-amistad/dAURZ45hBRkeJQ?hl=es-419",
    center:[19.3001048,-99.1862155],view:[19.30019598,-99.1862965],pitch:-0.51,
    model:'maguey',estimatedHeight:17.81,radius:9.14,clearance:0,pose:[[-15.812,9.827,-25.569],[0,8.956,0],43]
  },
  // https://www.openstreetmap.org/node/4143232908 · estimated approach on site
  // https://www.mexicocity.cdmx.gob.mx/venues/disco-magico/
  'maguey-4143232908':{
    mapPoint:"https://www.openstreetmap.org/node/4143232908",reference:"https://www.mexicocity.cdmx.gob.mx/venues/disco-magico/",
    survey:"Viewing point estimated on the grounds. No mapped footpath at this spot.",
    name:"Disco Mágico",year:1968,artist:"Todd Williams",
    type:"sculpture",material:"Reinforced concrete",place:"Ruta de la Amistad, Villa Olímpica, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","México 68","Cultural Olympiad","Ruta de la Amistad","Estación 9","Rueda Mágica","Círculo Mágico","Magic Disc"],credits:[
      {id:'todd-williams',name:"Todd Williams",aliases:[],creator:true,role:"sculptor",source:"https://artsandculture.google.com/story/c%C3%ADrculo-m%C3%A1gico-una-escultura-ol%C3%ADmpica-de-1968-ruta-de-la-amistad/4gUxiA5VB4oZJg?hl=es-419"}
    ],
    hint:"Find the colourful canopy near the Olympic training track.",
    fact:"Circles and ovals meet overhead to form a shelter. Todd Williams set his three-part sculpture on a mound of volcanic rock near the track where athletes warmed up for the 1968 Olympic Games. The open underside gives you room to walk beneath the colours.",
    source:"https://artsandculture.google.com/story/c%C3%ADrculo-m%C3%A1gico-una-escultura-ol%C3%ADmpica-de-1968-ruta-de-la-amistad/4gUxiA5VB4oZJg?hl=es-419",
    center:[19.2989652,-99.1881587],view:[19.29889738,-99.18824351],pitch:-0.175,
    model:'maguey',height:7,radius:7.334,clearance:0,pose:[[-12.78,6.017,13.418],[0,3.609,0],43]
  },
  // https://www.openstreetmap.org/node/4661027359 · approach https://www.openstreetmap.org/way/1302555066
  // https://mam.inba.gob.mx/descargas/publicaciones/RUTAS_BRUTALISTAS.pdf#page=7
  'maguey-4661027359':{
    mapPoint:"https://www.openstreetmap.org/node/4661027359",approachSource:"https://www.openstreetmap.org/way/1302555066",reference:"https://mam.inba.gob.mx/descargas/publicaciones/RUTAS_BRUTALISTAS.pdf#page=7",
    survey:"Viewing point estimated on the mapped path.",
    name:"Torre de los Vientos",year:1968,artist:"Gonzalo Fonseca",
    type:"sculpture",material:"Cast concrete and steel",place:"Ruta de la Amistad, Periférico Sur, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","México 68","Cultural Olympiad","Ruta de la Amistad","Estación 6"],credits:[
      {id:'gonzalo-fonseca',name:"Gonzalo Fonseca",aliases:[],creator:true,role:"sculptor",source:"https://artsandculture.google.com/story/la-torre-de-los-vientos-una-joya-oculta-de-1968/BAVhUlay5nDKIA?hl=es-419"}
    ],
    hint:"Find the round concrete tower with little square openings.",
    fact:"A grain silo was the model for the curved outer wall. Inside, the Uruguayan artist Gonzalo Fonseca shaped concrete into objects that suggest the furniture of a house. He gave a sculpture on a busy road a room of its own.",
    source:"https://artsandculture.google.com/story/la-torre-de-los-vientos-una-joya-oculta-de-1968/BAVhUlay5nDKIA?hl=es-419",
    center:[19.3017938,-99.1917614],view:[19.3018932,-99.1917892],pitch:-0.414,
    model:'maguey',height:13,radius:7.581,clearance:0,pose:[[-9.048,8.558,-22.087],[0,6.578,0],43]
  },
  // https://www.openstreetmap.org/node/5604929855 · estimated approach on site
  // https://www.edemx.com/site/la-nueva-ruta-de-la-amistad/
  'maguey-5604929855':{
    mapPoint:"https://www.openstreetmap.org/node/5604929855",reference:"https://www.edemx.com/site/la-nueva-ruta-de-la-amistad/",
    survey:"Viewing point estimated on the grounds. No mapped footpath at this spot.",
    name:"Sol",year:1968,artist:"Kiyoshi Takahashi",
    type:"sculpture",material:"Reinforced concrete",place:"Ruta de la Amistad, Insurgentes Sur and Periférico Sur, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","México 68","Cultural Olympiad","Ruta de la Amistad","Estación 4"],credits:[
      {id:'kiyoshi-takahashi',name:"Kiyoshi Takahashi",aliases:[],creator:true,role:"sculptor",source:"https://artsandculture.google.com/story/el-sol-sale-en-la-ruta-ol%C3%ADmpica-cultural-de-la-amistad-ruta-de-la-amistad/bwUB4O9dukO4Iw?hl=es-419"}
    ],
    hint:"Look for a pair of white suns with sections cut away.",
    fact:"A passing motorist might see two suns turning beside the road. Kiyoshi Takahashi divided each white sphere into segments, using the space between the pieces to create an illusion of movement.",
    source:"https://artsandculture.google.com/story/el-sol-sale-en-la-ruta-ol%C3%ADmpica-cultural-de-la-amistad-ruta-de-la-amistad/bwUB4O9dukO4Iw?hl=es-419",
    center:[19.3027083,-99.184352],view:[19.30268062,-99.18445343],pitch:-0.16,
    model:'maguey',height:7,radius:9.126,clearance:0,pose:[[-21.455,7.984,7.413],[0,3.335,0],43]
  },
  // https://www.openstreetmap.org/node/4143213685 · estimated approach on site
  // https://artsandculture.google.com/story/una-ruta-construida-por-mujeres/WwURL_1fV37XJg?hl=es
  'maguey-4143213685':{
    mapPoint:"https://www.openstreetmap.org/node/4143213685",reference:"https://artsandculture.google.com/story/una-ruta-construida-por-mujeres/WwURL_1fV37XJg?hl=es",
    survey:"Viewing point estimated on the grounds. No mapped footpath at this spot. Published heights differ. The design uses 18 m with a second account giving 15 m.",
    name:"Puertas al Viento",year:1968,artist:"Helen Escobedo",
    type:"sculpture",material:"Reinforced concrete",place:"Ruta de la Amistad, Viaducto Tlalpan and Periférico Sur, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","México 68","Cultural Olympiad","Ruta de la Amistad","Estación 19"],credits:[
      {id:'helen-escobedo',name:"Helen Escobedo",aliases:["Helen Escobedo Fulda"],creator:true,role:"sculptor",source:"https://mexicocity.cdmx.gob.mx/venues/puertas-viento/"}
    ],
    hint:"Look for a blue gateway with a round medallion between its two sides.",
    fact:"The round form between these walls recalls alfalfa seeds. They grew in the fields near the original site of Helen Escobedo’s sculpture in Granjas Coapa. The piece marked one end of the Olympic route before its move to Viaducto Tlalpan in 2020.",
    source:"https://mexicocity.cdmx.gob.mx/venues/puertas-viento/",
    center:[19.2905485,-99.1501122],view:[19.29045555,-99.15017824],pitch:-0.537,
    model:'maguey',estimatedHeight:18,radius:8.282,clearance:0,pose:[[-11.063,11.809,28.145],[0,8.973,0],43]
  },
  // https://www.openstreetmap.org/node/4143220113 · estimated approach on site
  // https://www.edemx.com/site/la-nueva-ruta-de-la-amistad/
  'maguey-4143220113':{
    mapPoint:"https://www.openstreetmap.org/node/4143220113",reference:"https://www.edemx.com/site/la-nueva-ruta-de-la-amistad/",
    survey:"Viewing point estimated on the grounds. No mapped footpath at this spot.",
    name:"Charamusca Africana",year:1968,artist:"Mohamed Melehi",
    type:"sculpture",material:"Concrete and steel",place:"Ruta de la Amistad, Viaducto Tlalpan and Periférico Sur, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","México 68","Cultural Olympiad","Ruta de la Amistad","Estación 17"],credits:[
      {id:'mohamed-melehi',name:"Mohamed Melehi",aliases:["Mohammed Melehi"],creator:true,role:"sculptor",source:"https://artsandculture.google.com/story/la-charamusca-africana-de-melehi-un-hito-ol%C3%ADmpico-cultural/AAVxFkRBEVEXLg?hl=es-419"}
    ],
    hint:"Find the white wave held inside a red outline.",
    fact:"A white wave climbs through a red steel rectangle. View it from the side and the broad wave narrows almost to a line. Moroccan artist Mohamed Melehi made the space inside the frame as important as the form it encloses.",
    source:"https://artsandculture.google.com/story/la-charamusca-africana-de-melehi-un-hito-ol%C3%ADmpico-cultural/AAVxFkRBEVEXLg?hl=es-419",
    center:[19.2892772,-99.1504247],view:[19.28933544,-99.15034952],pitch:-0.352,
    model:'maguey',height:11,radius:3.855,clearance:0,pose:[[11.643,6.885,-14.406],[0,5.309,0],43]
  },
  // https://www.openstreetmap.org/node/4143229319 · estimated approach on site
  // https://www.edemx.com/site/la-nueva-ruta-de-la-amistad/
  'maguey-4143229319':{
    mapPoint:"https://www.openstreetmap.org/node/4143229319",reference:"https://www.edemx.com/site/la-nueva-ruta-de-la-amistad/",
    survey:"Viewing point estimated on the grounds. No mapped footpath at this spot.",
    name:"Puerta de Paz",year:1968,artist:"Itzhak Danziger",
    type:"sculpture",material:"Reinforced concrete and steel",place:"Ruta de la Amistad, Viaducto Tlalpan and Periférico Sur, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","México 68","Cultural Olympiad","Ruta de la Amistad","Estación 15"],credits:[
      {id:'itzhak-danziger',name:"Itzhak Danziger",aliases:["Yitzhak Danziger","Itzjak Danziger"],creator:true,role:"sculptor",source:"https://artsandculture.google.com/story/puerta-de-la-paz-un-monumento-a-la-esperanza-ruta-de-la-amistad/8QXhtDlglTLNKg?hl=es-419"}
    ],
    hint:"Find the yellow and blue pentagons beside Viaducto Tlalpan.",
    fact:"A blue pentagon sits across a yellow one. As you move past Itzhak Danziger’s gateway, the overlap hides and then reveals the edges of the two shapes. Try following one colour all the way around.",
    source:"https://artsandculture.google.com/story/puerta-de-la-paz-un-monumento-a-la-esperanza-ruta-de-la-amistad/8QXhtDlglTLNKg?hl=es-419",
    center:[19.2909926,-99.1506452],view:[19.29106033,-99.15071044],pitch:-0.218,
    model:'maguey',height:7.5,radius:5.282,clearance:0,pose:[[-8.11,6.948,-13.523],[0,3.805,0],43]
  },
  // https://www.openstreetmap.org/node/4143229320 · estimated approach on site
  // https://www.edemx.com/site/la-nueva-ruta-de-la-amistad/
  'maguey-4143229320':{
    mapPoint:"https://www.openstreetmap.org/node/4143229320",reference:"https://www.edemx.com/site/la-nueva-ruta-de-la-amistad/",
    survey:"Viewing point estimated on the grounds. No mapped footpath at this spot.",
    name:"Tertulia de Gigantes",year:1968,artist:"Joop Beljon",
    type:"sculpture",material:"Reinforced concrete",place:"Ruta de la Amistad, Viaducto Tlalpan and Periférico Sur, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","México 68","Cultural Olympiad","Ruta de la Amistad","Estación 14"],credits:[
      {id:'joop-beljon',name:"Joop Beljon",aliases:["Joop J. Beljon","Johannes Jacobus Beljon"],creator:true,role:"sculptor",source:"https://artsandculture.google.com/story/KwVxc_38mg0ALw"}
    ],
    hint:"Count seven giants in a cluster of brilliant colours.",
    fact:"Seven different masses gather like buildings in a tiny city. Joop Beljon looked to Mesoamerican architecture for their shapes. When the sculpture was restored in 2004 he revised the palette, introducing oranges, yellows, pinks and violets.",
    source:"https://artsandculture.google.com/story/KwVxc_38mg0ALw",
    center:[19.2912685,-99.1519075],view:[19.2913729,-99.15183144],pitch:-0.222,
    model:'maguey',height:10,radius:10.22,clearance:0,pose:[[17.432,11.853,-22.427],[0,4.738,0],43]
  },
  // https://www.openstreetmap.org/node/10607446287 · estimated approach on site
  // https://mexicocity.cdmx.gob.mx/tag/ruta-de-la-amistad/?lang=fr
  'maguey-10607446287':{
    mapPoint:"https://www.openstreetmap.org/node/10607446287",reference:"https://mexicocity.cdmx.gob.mx/tag/ruta-de-la-amistad/?lang=fr",
    survey:"Viewing point estimated on the grounds. No mapped footpath at this spot.",
    name:"Martine",year:1968,artist:"Olivier Seguin",
    type:"sculpture",material:"Reinforced concrete",place:"Ruta de la Amistad, Viaducto Tlalpan and Periférico Sur, Mexico City, Mexico",
    tags:["Mexico","CDMX","Ciudad de México","México 68","Cultural Olympiad","Ruta de la Amistad","Estación 16","Estación 16","Sin título"],credits:[
      {id:'olivier-seguin',name:"Olivier Seguin",aliases:["Oliver Seguin"],creator:true,role:"sculptor",source:"https://artsandculture.google.com/story/el-poder-geom%C3%A9trico-de-oliver-seguin-ruta-de-la-amistad/lgWxPNEcMt6iLw?hl=es-419"}
    ],
    hint:"Find the paired black and white blocks at the Tlalpan group.",
    fact:"From a distance Olivier Seguin’s sculpture looks like two enormous blocks. Come closer and each one resolves into a black mass and a white one. The colour boundary competes with the actual joint between the forms.",
    source:"https://artsandculture.google.com/story/el-poder-geom%C3%A9trico-de-oliver-seguin-ruta-de-la-amistad/lgWxPNEcMt6iLw?hl=es-419",
    center:[19.2909006,-99.1526149],view:[19.29082912,-99.1526613],pitch:-0.211,
    model:'maguey',height:7,radius:5.363,clearance:0,pose:[[-5.264,6.514,13.684],[0,3.547,0],43]
  },
  // https://www.openstreetmap.org/node/12219201586 · approach https://www.openstreetmap.org/way/24847357
  // https://www.puertovallarta.net/espanol/que-hacer/esculturas-00-03-la-nostalgia/
  'maguey-12219201586':{
    mapPoint:"https://www.openstreetmap.org/node/12219201586",approachSource:"https://www.openstreetmap.org/way/24847357",reference:"https://www.puertovallarta.net/espanol/que-hacer/esculturas-00-03-la-nostalgia/",
    survey:"Viewing point estimated on the mapped path.",
    name:"Nostalgia",year:1984,artist:"José Ramiz Barquet",
    type:"sculpture",material:"Bronze and stone",place:"Malecón, Puerto Vallarta, Jalisco, Mexico",
    tags:["Mexico","Nostalgia","Ramiz Barquet"],credits:[
      {id:'jose-ramiz-barquet',name:"José Ramiz Barquet",aliases:["Ramiz Barquet"],creator:true,role:"sculptor",source:"https://visitpuertovallarta.com/blog/the-official-guide-to-the-puerto-vallarta-malecon-sculptures-part-1"}
    ],
    hint:"Find the couple sharing a bench by the bay.",
    fact:"Look at the shine on the couple’s knees. Visitors sitting on their laps for photographs have polished the bronze. José Ramiz Barquet first imagined the sculpture one evening as he and Nelly sat on this very spot, looking out to sea.",
    source:"https://visitpuertovallarta.com/blog/the-official-guide-to-the-puerto-vallarta-malecon-sculptures-part-1",
    center:[20.6133856,-105.2335475],view:[20.61337918,-105.2334943],pitch:0.52,
    model:'maguey',estimatedHeight:1.604,radius:1.581,clearance:0,pose:[[-4.114,1.763,-1.219],[0,0.856,0],43]
  },
  // https://www.openstreetmap.org/node/12219201585 · approach https://www.openstreetmap.org/way/24847357
  // https://www.vallarta-adventures.com/es/blog/10-estatuas-en-puerto-vallarta · site https://www.openstreetmap.org/way/315557956 (Leona Vicario).
  'maguey-12219201585':{
    mapPoint:"https://www.openstreetmap.org/node/12219201585",approachSource:"https://www.openstreetmap.org/way/24847357",reference:"https://www.vallarta-adventures.com/es/blog/10-estatuas-en-puerto-vallarta",
    survey:"Viewing point estimated on the mapped path. Identified by the local guide and crossing at https://www.openstreetmap.org/way/315557956",
    name:"El Sutil Comepiedras",year:2006,artist:"Jonás Gutiérrez",
    type:"sculpture",material:"Bronze and polished obsidian",place:"Malecón, Puerto Vallarta, Jalisco, Mexico",
    tags:["Mexico","Vallarta","Puerto Vallarta","Malecón","The Subtle Stone Eater"],credits:[
      {id:'jonas-gutierrez',name:"Jonás Gutiérrez",aliases:["Jonás Gutiérrez Castillo"],creator:true,role:"sculptor",source:"https://visitpuertovallarta.com/blog/the-official-guide-to-the-puerto-vallarta-malecon-sculptures-part-1"}
    ],
    hint:"Find the clown with a shiny black stone in his hand.",
    fact:"A bald clown raises a polished egg of obsidian to his mouth. His other hand is open for another stone. Look for the faces Jonás Gutiérrez tucked into the folds of his trousers.",
    source:"https://visitpuertovallarta.com/blog/the-official-guide-to-the-puerto-vallarta-malecon-sculptures-part-1",
    center:[20.6128931,-105.2338451],view:[20.6128638,-105.23377558],pitch:0.057,
    model:'maguey',height:2.19,radius:1.032,clearance:0,pose:[[3.779,1.796,1.453],[0,1.097,0],43]
  },
  // https://www.openstreetmap.org/node/12219201584 · approach https://www.openstreetmap.org/way/24847357
  // https://www.puertovallarta.net/what-to-do/sculptures-00-10-the-good-fortune-unicorn/ · site https://www.openstreetmap.org/way/894764657 (Josefa Ortiz de Domínguez).
  'maguey-12219201584':{
    mapPoint:"https://www.openstreetmap.org/node/12219201584",approachSource:"https://www.openstreetmap.org/way/24847357",reference:"https://www.puertovallarta.net/what-to-do/sculptures-00-10-the-good-fortune-unicorn/",
    survey:"Viewing point estimated on the mapped path. Identified by the local guide and crossing at https://www.openstreetmap.org/way/894764657",
    name:"El Unicornio de la Buena Fortuna",artist:"Aníbal Riebeling",
    type:"sculpture",material:"Patinated bronze",place:"Malecón, Puerto Vallarta, Jalisco, Mexico",
    tags:["Mexico","Vallarta","Puerto Vallarta","Malecón","Good Fortune Unicorn"],credits:[
      {id:'anibal-riebeling',name:"Aníbal Riebeling",aliases:["Aníbal Riebeling Gutiérrez"],creator:true,role:"sculptor",source:"https://visitpuertovallarta.com/blog/the-official-guide-to-the-puerto-vallarta-malecon-sculptures-part-1"}
    ],
    hint:"Find a unicorn with a curling tail on the seafront.",
    fact:"A horn rises above a jagged mane, but the tail curls like a creature of the sea. Aníbal Riebeling imagined a seahorse, a familiar emblem of Puerto Vallarta, turning into a unicorn as it came out of the water.",
    source:"https://visitpuertovallarta.com/blog/the-official-guide-to-the-puerto-vallarta-malecon-sculptures-part-1",
    center:[20.6124082,-105.2341111],view:[20.6123717,-105.23404272],pitch:0.003,
    model:'maguey',estimatedHeight:2.994,radius:1.802,clearance:0,pose:[[4.317,2.12,2.695],[0,1.524,0],43]
  },
  // https://www.openstreetmap.org/node/12219201583 · approach https://www.openstreetmap.org/way/24847357
  'maguey-12219201583':{
    mapPoint:"https://www.openstreetmap.org/node/12219201583",approachSource:"https://www.openstreetmap.org/way/24847357",
    survey:"Viewing point estimated on the mapped path.",
    name:"La Naturaleza como Madre",year:1996,artist:"Adrián Reynoso",
    type:"sculpture",material:"Bronze",place:"Malecón, Puerto Vallarta, Jalisco, Mexico",
    tags:["Mexico","Vallarta","Puerto Vallarta","Malecón"],credits:[
      {id:'adrian-reynoso',name:"Adrián Reynoso",aliases:[],creator:true,role:"sculptor",source:"https://visitpuertovallarta.com/blog/the-official-guide-to-the-puerto-vallarta-malecon-sculptures-part-1"},
      {id:'gabriel-igartua-sanchez',name:"Gabriel Igartúa Sánchez",aliases:[],creator:false,role:"casting sponsor",source:"https://visitpuertovallarta.com/blog/the-official-guide-to-the-puerto-vallarta-malecon-sculptures-part-1"}
    ],
    hint:"Look for a wave curling around a shell at pavement level.",
    fact:"The curl of a bronze wave shelters a shell. Adrián Reynoso set it low so children could climb on it. After several moves, including years in the Infonavit CTM neighbourhood, the sculpture came back to the Malecón in 2019.",
    source:"https://visitpuertovallarta.com/blog/the-official-guide-to-the-puerto-vallarta-malecon-sculptures-part-1",
    center:[20.6118977,-105.2343912],view:[20.61185959,-105.23432072],pitch:0.069,
    model:'maguey',estimatedHeight:1.917,radius:1.813,clearance:0,pose:[[3.757,1.728,2.411],[0,0.968,0],43]
  },
  // https://www.openstreetmap.org/node/12219201582 · approach https://www.openstreetmap.org/way/24847357
  'maguey-12219201582':{
    mapPoint:"https://www.openstreetmap.org/node/12219201582",approachSource:"https://www.openstreetmap.org/way/24847357",
    survey:"Viewing point estimated on the mapped path.",
    name:"En Busca de la Razón",year:2000,artist:"Sergio Bustamante",
    type:"sculpture",material:"Bronze",place:"Malecón, Puerto Vallarta, Jalisco, Mexico",
    tags:["Mexico","Vallarta","Puerto Vallarta","Malecón"],credits:[
      {id:'sergio-bustamante',name:"Sergio Bustamante",aliases:[],creator:true,role:"sculptor",source:"https://visitpuertovallarta.com/blog/the-official-guide-to-the-puerto-vallarta-malecon-sculptures-part-2"}
    ],
    hint:"Find three figures and a ladder reaching into the sky.",
    fact:"Two figures climb a bronze ladder nearly seven metres high. A third figure waits on the ground with open arms. Sergio Bustamante originally planned to give the city a winged unicorn, then changed his mind after seeing how much people enjoyed the nearby Rotonda del Mar.",
    source:"https://visitpuertovallarta.com/blog/the-official-guide-to-the-puerto-vallarta-malecon-sculptures-part-2",
    center:[20.610923,-105.2348964],view:[20.61088735,-105.23484836],pitch:-0.384,
    model:'maguey',estimatedHeight:8.864,radius:3.557,clearance:0,pose:[[12.957,5.501,9.214],[0,4.133,0],43]
  },
  // https://www.openstreetmap.org/node/3215255790 · approach https://www.openstreetmap.org/way/24847357
  'maguey-3215255790':{
    mapPoint:"https://www.openstreetmap.org/node/3215255790",approachSource:"https://www.openstreetmap.org/way/24847357",
    survey:"Viewing point estimated on the mapped path.",
    name:"La Rotonda del Mar",year:1996,artist:"Alejandro Colunga",
    type:"sculpture",material:"Bronze",place:"Malecón, Puerto Vallarta, Jalisco, Mexico",
    tags:["Mexico","Vallarta","Puerto Vallarta","Malecón"],credits:[
      {id:'alejandro-colunga',name:"Alejandro Colunga",aliases:[],creator:true,role:"sculptor",source:"https://visitpuertovallarta.com/blog/the-official-guide-to-the-puerto-vallarta-malecon-sculptures-part-2"}
    ],
    hint:"Find a circle of bronze seats with fantastical faces.",
    fact:"Birds, sea creatures and human limbs meet in Alejandro Colunga’s ring of bronze seats. Eight large pieces share the circle with eight smaller ones. A fish-shaped slide would have led down to the beach, but the swell prevented its installation.",
    source:"https://visitpuertovallarta.com/blog/the-official-guide-to-the-puerto-vallarta-malecon-sculptures-part-2",
    center:[20.6114263,-105.2346322],view:[20.6113795,-105.23458133],pitch:0.011,
    model:'maguey',estimatedHeight:3.78,radius:6.1,clearance:0,pose:[[11.577,7.148,10.206],[0,1.47,0],43]
  },
  // https://www.openstreetmap.org/node/3217453099 · approach https://www.openstreetmap.org/way/24847357
  'maguey-3217453099':{
    mapPoint:"https://www.openstreetmap.org/node/3217453099",approachSource:"https://www.openstreetmap.org/way/24847357",
    survey:"Viewing point estimated on the mapped path.",
    name:"El Niño sobre el Caballo de Mar",year:1976,artist:"Rafael Zamarripa Castañeda",
    type:"sculpture",material:"Bronze on stone",place:"Malecón, Puerto Vallarta, Jalisco, Mexico",
    tags:["Mexico","Vallarta","Puerto Vallarta","Malecón","El Caballito","Caballito de Mar","Boy on the Seahorse"],credits:[
      {id:'rafael-zamarripa-castaneda',name:"Rafael Zamarripa Castañeda",aliases:["Rafael Zamarripa"],creator:true,role:"sculptor",source:"https://visitpuertovallarta.com/blog/the-official-guide-to-the-puerto-vallarta-malecon-sculptures-part-2"}
    ],
    hint:"Look up for a rider waving from a seahorse.",
    fact:"A little rider lifts one hand in greeting, his charro hat hanging down his back. Rafael Zamarripa’s bronze became a symbol of Puerto Vallarta. This Malecón version is a replica of the sculpture at Las Pilitas beach.",
    source:"https://visitpuertovallarta.com/blog/the-official-guide-to-the-puerto-vallarta-malecon-sculptures-part-2",
    center:[20.6093565,-105.2355669],view:[20.60934683,-105.23553147],pitch:-0.11,
    model:'maguey',estimatedHeight:3.912,radius:1.346,clearance:0,pose:[[5.908,2.836,2.069],[0,1.976,0],43]
  },
  // https://www.openstreetmap.org/node/3217453109 · approach https://www.openstreetmap.org/way/24847357
  // https://participa.jalisco.gob.mx/biblioteca/archivo/descargarArchivo/498#page=75
  'maguey-3217453109':{
    mapPoint:"https://www.openstreetmap.org/node/3217453109",approachSource:"https://www.openstreetmap.org/way/24847357",reference:"https://participa.jalisco.gob.mx/biblioteca/archivo/descargarArchivo/498#page=75",
    survey:"Viewing point estimated on the mapped path.",
    name:"Fuente de la Amistad",year:1987,artist:"James Bottoms · Octavio González Gutiérrez",
    type:"sculpture",material:"Bronze",place:"Los Arcos, Malecón, Puerto Vallarta, Jalisco, Mexico",
    tags:["Mexico","Vallarta","Puerto Vallarta","Malecón","Los Delfines","Fuente de los Delfines","Friendship Fountain"],credits:[
      {id:'james-bottoms',name:"James Bottoms",aliases:["Bud Bottoms","James “Bud” Bottoms"],creator:true,role:"sculptor",source:"https://www.puertovallarta.net/espanol/que-hacer/esculturas-00-12-la-fuente-de-la-amistad/"},
      {id:'octavio-gonzalez-gutierrez',name:"Octavio González Gutiérrez",aliases:[],creator:true,role:"sculptor",source:"https://www.puertovallarta.net/espanol/que-hacer/esculturas-00-12-la-fuente-de-la-amistad/"}
    ],
    hint:"Find the three dolphins leaping beside Los Arcos.",
    fact:"Three bronze dolphins arc above the seafront. They celebrate Puerto Vallarta’s ties with its sister city of Santa Barbara, California. Bud Bottoms also designed a dolphin fountain for Santa Barbara, but the two groups follow different curves.",
    source:"https://www.puertovallarta.net/espanol/que-hacer/esculturas-00-12-la-fuente-de-la-amistad/",
    center:[20.6088049,-105.2364635],view:[20.60877009,-105.23641688],pitch:-0.069,
    model:'maguey',estimatedHeight:3.937,radius:2.407,clearance:0,pose:[[5.396,3.223,4.771],[0,1.981,0],43]
  },
  // https://www.openstreetmap.org/node/5750601694 · approach https://www.openstreetmap.org/way/24847357
  // The Allende crossing is https://www.openstreetmap.org/way/894764656
  'maguey-5750601694':{
    mapPoint:"https://www.openstreetmap.org/node/5750601694",approachSource:"https://www.openstreetmap.org/way/24847357",reference:"https://www.openstreetmap.org/way/894764656",
    survey:"Viewing point estimated on the mapped path.",
    name:"Origen y Destino",year:2011,artist:"Pedro Tello",
    type:"sculpture",material:"Bronze and water",place:"Malecón at Allende, Puerto Vallarta, Jalisco, Mexico",
    tags:["Mexico","Vallarta","Puerto Vallarta","Malecón","Origin and Destiny"],credits:[
      {id:'pedro-tello',name:"Pedro Tello",aliases:["Pedro Torres Tello"],creator:true,role:"sculptor",source:"https://visitpuertovallarta.com/blog/the-official-guide-to-the-puerto-vallarta-malecon-sculptures-part-1"}
    ],
    hint:"Find the obelisk and the wheel beside the rectangular fountain.",
    fact:"A canoe, a whale, a chimera, an obelisk and a wheel share Pedro Tello’s fountain. He conceived eight bronzes for the site and installed five. The tall obelisk holds an hourglass that measures time in falling water.",
    source:"https://visitpuertovallarta.com/blog/the-official-guide-to-the-puerto-vallarta-malecon-sculptures-part-1",
    center:[20.6138512,-105.2332714],view:[20.6138106,-105.23321749],pitch:0.01,
    model:'maguey',estimatedHeight:3.516,radius:5.766,clearance:0,pose:[[8.873,6.433,7.28],[0,1.48,0],43]
  },
  // https://www.openstreetmap.org/node/6535970285 · approach https://www.openstreetmap.org/way/406865271
  // https://www.puertovallarta.net/what-to-do/sculptures-01-john-huston/
  'maguey-6535970285':{
    mapPoint:"https://www.openstreetmap.org/node/6535970285",approachSource:"https://www.openstreetmap.org/way/406865271",reference:"https://www.puertovallarta.net/what-to-do/sculptures-01-john-huston/",
    survey:"Viewing point estimated on the mapped path.",
    name:"John Huston",year:1988,artist:"Carlos Ramírez",
    type:"sculpture",material:"Bronze",place:"Isla del Río Cuale, Puerto Vallarta, Jalisco, Mexico",
    tags:["Mexico","Vallarta","Puerto Vallarta","Malecón","The Night of the Iguana","La noche de la iguana"],credits:[
      {id:'carlos-ramirez',name:"Carlos Ramírez",aliases:[],creator:true,role:"sculptor",source:"https://secturjal.jalisco.gob.mx/sites/secturjal.jalisco.gob.mx/files/u16/agenda_puerto-vallarta.pdf#page=382"}
    ],
    hint:"Look for the seated film director on the island in the Río Cuale.",
    fact:"With his chin supported by one hand, John Huston sits deep in thought. Carlos Ramírez made this portrait for the twenty-fifth anniversary of the filming of The Night of the Iguana near Puerto Vallarta.",
    source:"https://secturjal.jalisco.gob.mx/sites/secturjal.jalisco.gob.mx/files/u16/agenda_puerto-vallarta.pdf#page=382",
    center:[20.6058945,-105.2338798],view:[20.60594307,-105.23385538],pitch:0.124,
    model:'maguey',estimatedHeight:1.547,radius:1.09,clearance:0,pose:[[1.957,1.433,-2.679],[0,0.804,0],43]
  },
  // https://www.openstreetmap.org/node/10733297910 · approach https://www.openstreetmap.org/way/1320778809
  // https://www.puertovallarta.net/espanol/que-hacer/esculturas-20-andale-bernardo/
  'maguey-10733297910':{
    mapPoint:"https://www.openstreetmap.org/node/10733297910",approachSource:"https://www.openstreetmap.org/way/1320778809",reference:"https://www.puertovallarta.net/espanol/que-hacer/esculturas-20-andale-bernardo/",
    survey:"Viewing point estimated on the mapped path.",
    name:"Ándale Bernardo",year:2014,artist:"Jim Demetro",
    type:"sculpture",material:"Bronze",place:"Parque Lázaro Cárdenas, Puerto Vallarta, Jalisco, Mexico",
    tags:["Mexico","Vallarta","Puerto Vallarta","Malecón","El Burro","donkey","Zona Romántica"],credits:[
      {id:'jim-demetro',name:"Jim Demetro",aliases:["James Demetro","Jim DeMetro"],creator:true,role:"sculptor",source:"https://www.puertovallarta.net/what-to-do/sculptures-20-andale-bernardo-jim-demetro-2014/"}
    ],
    hint:"Find the stubborn donkey and his helpers in the mosaic park.",
    fact:"One boy offers carrots while another pushes from behind. Even a dog joins the effort to get Bernardo moving. Jim Demetro made the group in tribute to the donkeys that carried salt and building materials around Puerto Vallarta.",
    source:"https://www.puertovallarta.net/what-to-do/sculptures-20-andale-bernardo-jim-demetro-2014/",
    center:[20.6028738,-105.2378666],view:[20.60290771,-105.23782866],pitch:0.147,
    model:'maguey',estimatedHeight:1.61,radius:2.202,clearance:0,pose:[[2.189,1.816,-4.409],[0,0.739,0],43]
  },
  // https://www.openstreetmap.org/node/12219201357 · approach https://www.openstreetmap.org/way/1320442559
  // https://visitpuertovallarta.com/blog/main-square
  'maguey-12219201357':{
    mapPoint:"https://www.openstreetmap.org/node/12219201357",approachSource:"https://www.openstreetmap.org/way/1320442559",reference:"https://visitpuertovallarta.com/blog/main-square",
    survey:"Viewing point estimated on the mapped path.",
    name:"Monumento a Ignacio L. Vallarta",year:1964,artist:"Miguel Miramontes Carmona",
    type:"sculpture",material:"Bronze on stone",place:"Plaza de Armas, Puerto Vallarta, Jalisco, Mexico",
    tags:["Mexico","Vallarta","Puerto Vallarta","Malecón","Ignacio Luis Vallarta"],credits:[
      {id:'miguel-miramontes-carmona',name:"Miguel Miramontes Carmona",aliases:["Miguel Miramontes"],creator:true,role:"sculptor",source:"https://secturjal.jalisco.gob.mx/sites/secturjal.jalisco.gob.mx/files/u16/agenda_puerto-vallarta.pdf#page=359"},
      {id:'juan-gil-preciado',name:"Juan Gil Preciado",aliases:[],creator:false,role:"donor",source:"https://secturjal.jalisco.gob.mx/sites/secturjal.jalisco.gob.mx/files/u16/agenda_puerto-vallarta.pdf#page=359"}
    ],
    hint:"Find the bronze lawyer overlooking the Plaza de Armas.",
    fact:"The man in the long robe gave this city his surname. Ignacio Luis Vallarta was a lawyer and governor of Jalisco. Miguel Miramontes Carmona’s statue first stood in Parque Aquiles Serdán before moving to the main square.",
    source:"https://secturjal.jalisco.gob.mx/sites/secturjal.jalisco.gob.mx/files/u16/agenda_puerto-vallarta.pdf#page=359",
    center:[20.6085683,-105.2357439],view:[20.60855307,-105.23578215],pitch:-0.123,
    model:'maguey',estimatedHeight:4.199,radius:1.868,clearance:0,pose:[[-6.709,2.797,2.498],[0,2.087,0],43]
  },
  // https://www.openstreetmap.org/node/12219201526 · approach https://www.openstreetmap.org/way/24847357
  // https://transparencia.puertovallarta.gob.mx/transparencia/art8/art8/6/i-j/pleno/iniciativas/2015/febrero/2%20febrero%202015%20-%20iniciativa%207.2.pdf#page=6
  'maguey-12219201526':{
    mapPoint:"https://www.openstreetmap.org/node/12219201526",approachSource:"https://www.openstreetmap.org/way/24847357",reference:"https://transparencia.puertovallarta.gob.mx/transparencia/art8/art8/6/i-j/pleno/iniciativas/2015/febrero/2%20febrero%202015%20-%20iniciativa%207.2.pdf#page=6",
    survey:"Viewing point estimated on the mapped path.",
    name:"Eriza-Dos",year:2007,artist:"Maritza Vázquez",
    type:"sculpture",material:"Iron",place:"Malecón II at Libertad, Puerto Vallarta, Jalisco, Mexico",
    tags:["Mexico","Vallarta","Puerto Vallarta","Malecón","Standing on End"],credits:[
      {id:'maritza-vazquez',name:"Maritza Vázquez",aliases:["BLU","Maritza Vazquez","Maritza Vásquez"],creator:true,role:"sculptor",source:"https://www.puertovallarta.net/what-to-do/sculptures-08-eriza-dos/"}
    ],
    hint:"Look for a pair of spiny sea creatures by the promenade.",
    fact:"The spikes of two iron sea urchins cast a second set of spines on the paving. Guadalajara artist Maritza Vázquez, who works as BLU, made and donated the pair. The title plays on the Spanish word for bristling and the number two.",
    source:"https://www.puertovallarta.net/what-to-do/sculptures-08-eriza-dos/",
    center:[20.6080341,-105.2369988],view:[20.6080019,-105.23692724],pitch:0.113,
    model:'maguey',estimatedHeight:1.273,radius:1.935,clearance:0,pose:[[3.557,1.79,1.822],[0,0.609,0],43]
  },
  // https://www.openstreetmap.org/node/12219201527 · approach https://www.openstreetmap.org/way/24847357
  // https://www.cronica.com.mx/jalisco/guadalajara/2017/06/20/el-espejo-bailarines-de-vallarta-el-folclor-esculpido/
  'maguey-12219201527':{
    mapPoint:"https://www.openstreetmap.org/node/12219201527",approachSource:"https://www.openstreetmap.org/way/24847357",reference:"https://www.cronica.com.mx/jalisco/guadalajara/2017/06/20/el-espejo-bailarines-de-vallarta-el-folclor-esculpido/",
    survey:"Viewing point estimated on the mapped path.",
    name:"Bailarines de Vallarta",year:2006,artist:"Jim Demetro",
    type:"sculpture",material:"Painted bronze",place:"Malecón II, Puerto Vallarta, Jalisco, Mexico",
    tags:["Mexico","Vallarta","Puerto Vallarta","Malecón","Xiutla","Jarabe Tapatío"],credits:[
      {id:'jim-demetro',name:"Jim Demetro",aliases:["James Demetro","Jim DeMetro"],creator:true,role:"sculptor",source:"https://www.puertovallarta.net/espanol/que-hacer/esculturas-07-bailarines-de-vallarta/"}
    ],
    hint:"Look for a ribboned skirt and a charro hat caught mid-dance.",
    fact:"One dancer lifts the edges of her skirt as her partner bows beneath a broad sombrero. Jim Demetro first saw the Xiutla dancers perform the Jarabe Tapatío on this promenade. He returned the dance to the waterfront in bronze.",
    source:"https://www.puertovallarta.net/espanol/que-hacer/esculturas-07-bailarines-de-vallarta/",
    center:[20.6083253,-105.2367843],view:[20.6083106,-105.236755],pitch:0.152,
    model:'maguey',estimatedHeight:2.148,radius:1.912,clearance:0,pose:[[4.058,2.094,2.138],[0,1.02,0],43]
  },
  // https://www.openstreetmap.org/node/12219201574 · approach https://www.openstreetmap.org/way/24847357
  // https://www.youtube.com/watch?v=9zo2uJalVvw
  'maguey-12219201574':{
    mapPoint:"https://www.openstreetmap.org/node/12219201574",approachSource:"https://www.openstreetmap.org/way/24847357",reference:"https://www.youtube.com/watch?v=9zo2uJalVvw",
    survey:"Viewing point estimated on the mapped path.",
    name:"Tritón y Sirena",year:1990,artist:"Carlos Espino",
    type:"sculpture",material:"Bronze",place:"Malecón at Mina, Puerto Vallarta, Jalisco, Mexico",
    tags:["Mexico","Vallarta","Puerto Vallarta","Malecón","Neptuno y Nereida","Triton and Mermaid"],credits:[
      {id:'carlos-espino',name:"Carlos Espino",aliases:[],creator:true,role:"sculptor",source:"https://visitpuertovallarta.com/blog/the-official-guide-to-the-puerto-vallarta-malecon-sculptures-part-2"}
    ],
    hint:"Look for a trident and a mermaid rising from the waves.",
    fact:"A figure with a trident leans towards a mermaid. For years many people called them Neptune and a Nereid, the names used at the unveiling in 1990. Carlos Espino’s bronze actually depicts Triton and a mermaid.",
    source:"https://visitpuertovallarta.com/blog/the-official-guide-to-the-puerto-vallarta-malecon-sculptures-part-2",
    center:[20.6097669,-105.2352865],view:[20.60975977,-105.23524313],pitch:-0.009,
    model:'maguey',estimatedHeight:3.359,radius:2.457,clearance:0,pose:[[5.688,2.862,-0.866],[0,1.593,0],43]
  },
};
