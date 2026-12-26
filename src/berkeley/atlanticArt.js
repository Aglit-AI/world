// Irish catalogue locations and dates © Dublin City Council & Dún Laoghaire–
// Rathdown County Council, CC BY 4.0. DLR dates follow the council inventory.
// https://data.smartdublin.ie/en/dataset/public-artworks-in-dublin-city
// https://data.smartdublin.ie/dataset/sculpture-trail-dlr
// Historic England OS grid references converted to WGS84 for Cleopatra’s Needle,
// Nelson’s Column and Single Form. Dream uses the Sutton Manor site location.
// Other centres use public map locations (© OpenStreetMap contributors):
// https://mapcarta.com/25582638  https://mapcarta.com/32693504
// https://mapcarta.com/N562872586  https://mapcarta.com/N175059306
// Approaches and bearings are estimates. Quantum Cloud is offshore, approached
// from the public path rather than from the sculpture’s mooring in the Thames.
// Additional references for the London statues and the height of the Angel:
// https://www.london.gov.uk/about-us/our-building-and-squares/trafalgar-square
// https://newcastlegateshead.com/business-directory/things-to-do/angel-of-the-north
export const atlanticArt={
  'dub-spire':{
    name:"Spire of Dublin",year:2003,artist:"Ian Ritchie Architects",
    type:"monument",material:"Stainless steel and bronze",place:"O’Connell Street, Dublin, Ireland",
    tags:["An Túr Solais","Monument of Light","needle","DNA"],credits:[
      {id:'ian-ritchie-architects',name:"Ian Ritchie Architects",aliases:["Ritchie Studio","Ian Ritchie"],creator:true,role:"architect",source:"https://www.ritchie.studio/projects/dublin/"}
    ],
    hint:"Walk along the centre of O’Connell Street to North Earl Street.",
    fact:"At 120 metres the Spire breaks Dublin’s skyline, but Ian Ritchie Architects put the most intricate part within reach. The polished pattern around the foot combines the layers of rock under O’Connell Street with the double helix of DNA.",
    source:"https://www.ritchie.studio/projects/dublin/",
    center:[53.34978601,-6.260265112],view:[53.34970516,-6.26022297],pitch:-1.411,
    model:'atlantic',radius:2.4,clearance:0,pose:[[26,58,103],[0,60,0],65]
  },
  'dub-moai':{
    name:"Clontarf Moai",year:2004,artist:"Alejandro Pakarati",
    type:"sculpture",material:"Volcanic stone on concrete",place:"Clontarf Promenade, Dublin, Ireland",
    tags:["Maoi","Chile","Easter Island","Rapa Nui"],credits:[
      {id:'alejandro-pakarati',name:"Alejandro Pakarati",aliases:[],creator:true,role:"sculptor",source:"https://www.dublincity.ie/sites/default/files/2026-02/art-in-parks-2nd-edition-2025.pdf#page=36"}
    ],
    hint:"Follow Clontarf Promenade beside Dublin Bay.",
    fact:"A heavy brow casts a shadow over the eyes of this three-metre figure. Alejandro Pakarati, a sculptor from Rapa Nui, carved the moai from volcanic stone. Chile gave the work to Dublin in 2004.",
    source:"https://www.dublincity.ie/sites/default/files/2026-02/art-in-parks-2nd-edition-2025.pdf#page=36",
    center:[53.3583233,-6.195211769],view:[53.35834216,-6.19528251],pitch:-0.004,
    model:'atlantic',radius:1.27,clearance:0,pose:[[-3.65,2.15,-4.5],[0,1.57,0],39]
  },
  'dub-luke-kelly':{
    name:"Luke Kelly",year:2019,artist:"Vera Klute",
    type:"sculpture",material:"Libyan marble, copper wire and concrete",place:"Luke Kelly Park, Guild Street, Dublin, Ireland",
    tags:["folk","portrait","Dubliners","Royal Canal"],credits:[
      {id:'vera-klute',name:"Vera Klute",aliases:[],creator:true,role:"sculptor",source:"https://www.dublincityartsoffice.ie/programmes-projects/public-art-programme/commissions/luke-kelly"}
    ],
    hint:"Look by the canal near Sheriff Street Upper.",
    fact:"Vera Klute gave the singer Luke Kelly a head of marble and a mane of tangled copper wire. The curls cast fine shadows over the pale stone of his face here in the part of Dublin where Kelly was born.",
    source:"https://www.dublincityartsoffice.ie/programmes-projects/public-art-programme/commissions/luke-kelly",
    center:[53.35032717,-6.240534782],view:[53.35029303,-6.24048211],pitch:-0.002,
    model:'atlantic',radius:1.6,clearance:0,pose:[[2.7,1.98,3.85],[0,1.56,0],42]
  },
  'dub-wilde':{
    name:"Oscar Wilde Memorial",year:1997,artist:"Danny Osborne",
    type:"monument",material:"Jade, thulite, granite, quartz and bronze",place:"Merrion Square Park, Dublin, Ireland",
    tags:["writer","poet","playwright","Merrion Square"],credits:[
      {id:'danny-osborne',name:"Danny Osborne",aliases:[],creator:true,role:"sculptor",source:"https://dannyosborne.com/oscar-wilde-memorial/"}
    ],
    hint:"Look inside the north-west corner of Merrion Square.",
    fact:"Oscar Wilde lounges across a boulder opposite his childhood home. Danny Osborne tailored the writer’s coat in stone, matching green jade from the Yukon with pink Norwegian thulite for the collar and cuffs. His face and hands are white jade from Guatemala.",
    source:"https://dannyosborne.com/oscar-wilde-memorial/",
    center:[53.34080937,-6.250539422],view:[53.34077775,-6.25050331],pitch:0.121,
    model:'atlantic',radius:1.7,clearance:0,pose:[[2.35,2.11,3.67],[0,1.03,0],36]
  },
  'dub-joyce':{
    name:"James Joyce",year:1990,artist:"Marjorie Fitzgibbon",
    type:"sculpture",material:"Bronze",place:"North Earl Street, Dublin, Ireland",
    tags:["Ulysses","Dubliners","novelist","Bloomsday"],credits:[
      {id:'marjorie-fitzgibbon',name:"Marjorie Fitzgibbon",aliases:[],creator:true,role:"sculptor",source:"https://www.sculpturedublin.ie/james-joyce/"}
    ],
    hint:"Walk east from the Spire along North Earl Street.",
    fact:"A hat tilted back, ankles crossed and one hand resting on a cane give James Joyce the air of a man waiting for a friend. Marjorie Fitzgibbon, who worked as an actor before turning to sculpture, also made a bust of the writer for St Stephen’s Green.",
    source:"https://www.sculpturedublin.ie/james-joyce/",
    center:[53.34988527,-6.259852052],view:[53.34986856,-6.25979186],pitch:0.048,
    model:'atlantic',radius:0.82,clearance:0,pose:[[3.91,1.83,0.84],[0,1.34,0],44]
  },
  'dlr-eclipse':{
    name:"Eclipse",year:1983,artist:"Eileen McDonagh",
    type:"sculpture",material:"Stone",place:"Marlay Park, Rathfarnham, County Dublin, Ireland",
    tags:["wheel","balance","Marlay Park"],credits:[
      {id:'eileen-mcdonagh',name:"Eileen McDonagh",aliases:["Eileen MacDonagh"],creator:true,role:"sculptor",source:"https://data.smartdublin.ie/dataset/sculpture-trail-dlr"}
    ],
    hint:"Look for the upright circle on the grass in Marlay Park.",
    fact:"Eileen McDonagh set a massive round stone on its edge in the grass. Follow the smaller cylinder to the top of the wheel and the whole piece seems poised to roll until that extra weight reaches the ground.",
    source:"https://data.smartdublin.ie/dataset/sculpture-trail-dlr",
    center:[53.2759121083,-6.2657785968],view:[53.27588157,-6.26572752],pitch:0.099,
    model:'atlantic',radius:1.36,clearance:0,pose:[[2.47,1.66,3.95],[0,1.07,0],35]
  },
  'dlr-blackrock-dolmen':{
    name:"Blackrock Dolmen",year:1987,yearEvent:"council collection date",artist:"Rowan Gillespie",
    type:"sculpture",material:"Bronze and bronze resin on fibreglass",place:"Blackrock Bypass, County Dublin, Ireland",
    tags:["tomb","capstone","figures","megalith"],credits:[
      {id:'rowan-gillespie',name:"Rowan Gillespie",aliases:[],creator:true,role:"sculptor",source:"https://data.smartdublin.ie/dataset/sculpture-trail-dlr"}
    ],
    hint:"Follow the pavement along the Blackrock Bypass.",
    fact:"Three slender bronze figures stand in for the uprights of a prehistoric tomb. Rowan Gillespie made their burden lighter than it looks. The wide triangular capstone above their hands is a skin of bronze resin over fibreglass.",
    source:"https://data.smartdublin.ie/dataset/sculpture-trail-dlr",
    center:[53.298985871,-6.173950541],view:[53.29894096,-6.17401818],pitch:-0.095,
    model:'atlantic',radius:2.35,clearance:0,pose:[[-4.68,2.41,5.89],[0,2.19,0],44]
  },
  'dlr-cecil-king':{
    name:"Stele for Cecil King",year:1986,yearEvent:"council collection date",artist:"Colm Brennan",
    type:"sculpture",material:"Painted steel",place:"Toverna Park, Blackrock, County Dublin, Ireland",
    tags:["painter","red","geometry","play"],credits:[
      {id:'colm-brennan',name:"Colm Brennan",aliases:[],creator:true,role:"sculptor",source:"https://data.smartdublin.ie/dataset/sculpture-trail-dlr"}
    ],
    hint:"Look for a red shape among the trees in Toverna Park.",
    fact:"From across the grass Colm Brennan’s memorial to the painter Cecil King reads like a tall stroke of red paint against the trees. Its low, angled forms were made with smaller visitors in mind. Brennan wanted young children to play with the sculpture.",
    source:"https://data.smartdublin.ie/dataset/sculpture-trail-dlr",
    center:[53.297599783,-6.170430597],view:[53.29756385,-6.17039302],pitch:-0.036,
    model:'atlantic',radius:1.48,clearance:0,pose:[[3.2,1.98,5.35],[0,1.72,0],41]
  },
  'uk-angel-north':{
    name:"Angel of the North",year:1998,artist:"Antony Gormley",
    type:"sculpture",material:"Weathering steel",place:"Low Eighton, Gateshead, England, United Kingdom",
    tags:["wings","Tyneside","mines","A1"],credits:[
      {id:'antony-gormley',name:"Antony Gormley",aliases:["Sir Antony Gormley"],creator:true,role:"sculptor",source:"https://www.antonygormley.com/works/sculpture/permanent/angel-of-the-north"}
    ],
    hint:"Approach the hilltop figure on the path from Durham Road.",
    fact:"Antony Gormley gave this steel body a wingspan of 54 metres. From a distance the Angel looks almost flat against the sky. Walk towards a wingtip and the lines across the surface become deep ribs, catching the light on one edge while the steel between them falls into shadow.",
    source:"https://www.antonygormley.com/works/sculpture/permanent/angel-of-the-north",
    center:[54.91412,-1.58953],view:[54.9139044,-1.5893956],pitch:-0.355,
    model:'atlantic',radius:27.35,clearance:0,pose:[[14,10.6,57],[0,11,0],45]
  },
  'london-cleopatra':{
    name:"Cleopatra’s Needle",year:1878,yearEvent:"London installation",artist:"Ancient Egyptian carvers, London sphinxes by George John Vulliamy",
    type:"monument",material:"Granite and bronze",place:"Victoria Embankment, London, England, United Kingdom",
    tags:["ancient Egypt","Heliopolis","sphinxes","obelisk","Thames"],credits:[
      {id:'thutmose-iii',name:"Thutmose III",aliases:["Thothmes III"],creator:false,role:"pharaoh who commissioned the obelisk",source:"https://historicengland.org.uk/listing/the-list/list-entry/1066169/"},
      {id:'george-john-vulliamy',name:"George John Vulliamy",aliases:["G. J. Vulliamy"],creator:true,role:"designer of the London sphinxes",source:"https://londontopia.net/columns/lauras-london/london-history-a-special-look-at-cleopatras-needle-on-the-victoria-embankment/"}
    ],
    hint:"Use the riverside pavement on Victoria Embankment.",
    fact:"Cleopatra was born more than a thousand years after this obelisk was carved for Thutmose III at Heliopolis. It travelled to Britain inside a specially built iron vessel. The two bronze sphinxes keeping watch at the foot of the granite are London additions.",
    source:"https://www.londonmuseum.org.uk/collections/london-stories/how-cleopatras-needle-came-london/",
    center:[51.50850287,-0.12034414],view:[51.50855497,-0.12038744],pitch:-1.018,
    model:'atlantic',radius:8.15,clearance:0,pose:[[-10,10.1,-29],[0,12.13,0],51]
  },
  'london-monument':{
    name:"Monument to the Great Fire of London",year:1677,artist:"Robert Hooke, Christopher Wren",
    type:"monument",material:"Portland stone and gilded copper",place:"Monument Street, City of London, England, United Kingdom",
    tags:["Pudding Lane","1666","The Monument","Doric","flame"],credits:[
      {id:'robert-hooke',name:"Robert Hooke",aliases:["Dr Robert Hooke"],creator:true,role:"designer",source:"https://www.themonument.org.uk/history"},
      {id:'christopher-wren',name:"Christopher Wren",aliases:["Sir Christopher Wren"],creator:true,role:"architect",source:"https://www.themonument.org.uk/history"}
    ],
    hint:"Walk into the small square at the foot of Fish Street Hill.",
    fact:"A golden fire burns at the top of the stone column Robert Hooke and Christopher Wren designed after London’s fire of 1666. Its height is also a measure of distance. Walk 202 feet east and you reach the bakery site in Pudding Lane where the fire began.",
    source:"https://www.themonument.org.uk/history",
    center:[51.51014,-0.08594],view:[51.51011215,-0.08603887],pitch:-1.319,
    model:'atlantic',radius:4.9,clearance:0,pose:[[-39,34,51],[0,30.8,0],56]
  },
  'london-nelson':{
    name:"Nelson’s Column",year:1843,artist:"William Railton, Edward Hodges Baily, Edwin Landseer",
    type:"monument",material:"Granite, bronze and sandstone",place:"Trafalgar Square, London, England, United Kingdom",
    tags:["Trafalgar","Horatio Nelson","lions","Corinthian"],credits:[
      {id:'william-railton',name:"William Railton",aliases:[],creator:true,role:"architect",source:"https://historicengland.org.uk/listing/the-list/list-entry/1276052/"},
      {id:'edward-hodges-baily',name:"Edward Hodges Baily",aliases:["E. H. Baily"],creator:true,role:"sculptor of Nelson",source:"https://historicengland.org.uk/listing/the-list/list-entry/1276052/"},
      {id:'edwin-landseer',name:"Edwin Landseer",aliases:["Sir Edwin Landseer"],creator:true,role:"sculptor of the lions",source:"https://historicengland.org.uk/listing/the-list/list-entry/1276052/"}
    ],
    hint:"Approach between the lions in Trafalgar Square.",
    fact:"The lions at the corners of William Railton’s monument came last. Edwin Landseer’s four bronzes arrived in 1867, more than twenty years after Edward Hodges Baily’s figure of Admiral Nelson took its place above the square. The distant stone figure is five metres tall.",
    source:"https://historicengland.org.uk/listing/the-list/list-entry/1276052/",
    center:[51.50775232,-0.12795486],view:[51.50788383,-0.12793538],pitch:-1.019,
    model:'atlantic',radius:12.8,clearance:0,pose:[[21,17,55],[0,25.45,0],52]
  },
  'london-single-form':{
    name:"Single Form (Memorial)",year:1962,yearEvent:"design completed",artist:"Barbara Hepworth",
    type:"sculpture",material:"Bronze",place:"Battersea Park, London, England, United Kingdom",
    tags:["Dag Hammarskjöld","boating lake","United Nations"],credits:[
      {id:'barbara-hepworth',name:"Barbara Hepworth",aliases:["Dame Barbara Hepworth"],creator:true,role:"sculptor",source:"https://historicengland.org.uk/listing/the-list/list-entry/1430770?section=official-list-entry"},
      {id:'morris-singer',name:"Morris Singer",aliases:["Morris Singer Ltd"],creator:false,role:"foundry",source:"https://historicengland.org.uk/listing/the-list/list-entry/1430770?section=official-list-entry"}
    ],
    hint:"Walk along the southern shore of the boating lake.",
    fact:"Barbara Hepworth began this bronze in memory of her friend Dag Hammarskjöld, the United Nations secretary-general who died in 1961. Moving a few steps along the bank changes the small circle near the top as a different part of the park comes into view through it.",
    source:"https://historicengland.org.uk/listing/the-list/list-entry/1430770?section=official-list-entry",
    center:[51.47735659,-0.15284562],view:[51.47731527,-0.152826],pitch:0.006,
    model:'atlantic',radius:1.13,clearance:0,pose:[[2.46,1.77,4.94],[0,1.52,0],40]
  },
  'london-quantum-cloud':{
    name:"Quantum Cloud",year:2000,artist:"Antony Gormley",
    type:"sculpture",material:"Galvanised steel",place:"Greenwich Peninsula, London, England, United Kingdom",
    tags:["Thames","O2","North Greenwich","figure"],credits:[
      {id:'antony-gormley',name:"Antony Gormley",aliases:["Sir Antony Gormley"],creator:true,role:"sculptor",source:"https://www.antonygormley.com/works/sculpture/permanent/quantum-cloud"}
    ],
    hint:"Look out from the Thames Path near North Greenwich Pier.",
    fact:"A human figure takes shape inside this 29-metre cloud over the Thames. Antony Gormley built the body and the surrounding air from the same short lengths of galvanised steel. Where the bars crowd together, a shoulder or a leg comes into focus.",
    source:"https://www.antonygormley.com/works/sculpture/permanent/quantum-cloud",
    center:[51.50183,0.0092],view:[51.5017761,0.00837743],pitch:-0.239,
    model:'atlantic',radius:8.35,clearance:0,pose:[[-33,13.65,14],[0,15.54,0],52]
  },
  'uk-dream':{
    name:"Dream",year:2009,artist:"Jaume Plensa",
    type:"sculpture",material:"Concrete with white dolomite aggregate",place:"Sutton Manor, St Helens, England, United Kingdom",
    tags:["colliery","miners","portrait","Merseyside"],credits:[
      {id:'jaume-plensa',name:"Jaume Plensa",aliases:[],creator:true,role:"sculptor",source:"https://www.sthelens.gov.uk/dream"}
    ],
    hint:"Follow the woodland path up the former colliery hill.",
    fact:"A girl with closed eyes rises twenty metres above the former Sutton Manor coal mine. Jaume Plensa developed Dream in conversation with former miners and neighbours. White dolomite in the concrete catches the sun, picking out the curve of an eyelid and the bridge of her nose.",
    source:"https://www.sthelens.gov.uk/dream",
    center:[53.410171,-2.722291],view:[53.41003625,-2.7224417],pitch:-0.437,
    model:'atlantic',radius:8.7,clearance:0,pose:[[-14.3,9.04,23.24],[0,9.97,0],48]
  },
  'wlg-bucket-fountain':{
    name:"Bucket Fountain",year:1969,artist:"Graham Allardice, Burren & Keen",
    type:"fountain",material:"Metal, plastic, concrete and water",place:"Cuba Mall, Te Aro, Wellington, New Zealand",
    tags:["Cuba Street","Water Mobile","kinetic","splash"],credits:[
      {id:'graham-allardice',name:"Graham Allardice",aliases:[],creator:true,role:"designer",source:"https://publicart.nz/artworks/burren-keen-graham-allardice-1969"},
      {id:'burren-keen',name:"Burren & Keen",aliases:["Burren and Keen"],creator:true,role:"architects",source:"https://publicart.nz/artworks/burren-keen-graham-allardice-1969"}
    ],
    hint:"Walk along Cuba Mall between Dixon and Ghuznee streets.",
    fact:"Water rises through the frame to the red ball at the top, then three pipes feed a cascade of tipping buckets. Graham Allardice and the architects Burren & Keen designed the fountain as a temporary feature of Cuba Mall. When it opened in 1969 every bucket was yellow.",
    source:"https://publicart.nz/artworks/burren-keen-graham-allardice-1969",
    center:[-41.29223,174.77632],view:[-41.29226683,174.77638934],pitch:-0.268,
    model:'atlantic',radius:7.14,clearance:0,pose:[[11.92,5.9,5.95],[0,3.5,0],42]
  }
};
