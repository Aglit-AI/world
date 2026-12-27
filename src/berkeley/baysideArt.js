// Mapped objects, not the city's nearest-intersection address geocodes.
// OpenStreetMap features via Mapcarta © OpenStreetMap contributors, ODbL.
// https://www.openstreetmap.org/copyright  Other point sources noted inline.
// Sight lines, unsurveyed dimensions and site orientations are estimated.
export const baysideArt={
  // https://virtualglobetrotting.com/map/language-of-birds-by-brian-goggin-with-dorka-keehn/
  // SFAC T2009.1
  'bayside-birds':{
    mapPoint:"https://virtualglobetrotting.com/map/language-of-birds-by-brian-goggin-with-dorka-keehn/",survey:"Location from the site record. Scale, orientation and approach are estimates.",
    name:"Language of the Birds",year:2008,artist:"Brian Goggin · Dorka Keehn",
    type:"sculpture",material:"Frosted polycarbonate, steel cables and LEDs",place:"Broadway and Columbus Avenue, North Beach, San Francisco, California",
    tags:["SF","Bay Area","light art","books","Chinatown","City Lights"],credits:[
      {id:'brian-goggin',name:"Brian Goggin",aliases:[],creator:true,role:"artist",source:"https://metaphorm.org/artworks/language-of-the-birds/"},
      {id:'dorka-keehn',name:"Dorka Keehn",aliases:[],creator:true,role:"artist",source:"https://metaphorm.org/artworks/language-of-the-birds/"}
    ],
    hint:"Look up at the little plaza where Broadway meets Columbus Avenue.",
    fact:"The flock over Broadway has twenty-three members. Each is an open book. Brian Goggin and Dorka Keehn hung the books at different angles so that the covers seem to beat like wings. The words scattered underfoot come from writers associated with North Beach and Chinatown.",
    source:"https://metaphorm.org/artworks/language-of-the-birds/",
    center:[37.797939,-122.406778],view:[37.7978851,-122.40682347],pitch:-0.297,
    model:'bayside',radius:5.1,clearance:0,pose:[[-6.1,1.8,10.8],[0,3.76,0],43]
  },
  // https://mapcarta.com/W1458363734
  // https://commissions.sfplanning.org/hpcpackets/2014.1050L_120617.pdf#page=117
  'bayside-peace':{
    mapPoint:"https://www.openstreetmap.org/way/1458363734",survey:"Location from the site record. Scale, orientation and approach are estimates.",
    name:"Peace Pagoda",year:1968,artist:"Yoshirō Taniguchi",
    type:"monument",material:"Reinforced concrete, copper and bronze",place:"Peace Plaza, Japantown, San Francisco, California",
    tags:["SF","Bay Area","Japan Center","Osaka","日本町","stupa"],credits:[
      {id:'yoshiro-taniguchi',name:"Yoshirō Taniguchi",aliases:["Yoshiro Taniguchi"],creator:true,role:"architect",source:"https://commissions.sfplanning.org/hpcpackets/2019-000895ENV%20Peace%20Plaza%20HPC%20Package%204.17.19.pdf#page=36"},
      {id:'city-of-osaka',name:"City of Osaka",aliases:["Osaka"],creator:false,role:"donor",source:"https://sfrecpark.org/DocumentCenter/View/24476/2019_Japantown-Peace-Plaza-Vision-Plan_BOOKLET_online#page=12"}
    ],
    hint:"Look south from the Post Street side of Peace Plaza.",
    fact:"Count the roofs on Yoshirō Taniguchi’s tower, then count the rings on its bronze spire. The five circular roofs get smaller as they rise, leaving nine rings outlined against the sky. Osaka gave the pagoda to its sister city, San Francisco, in 1968.",
    source:"https://commissions.sfplanning.org/hpcpackets/2019-000895ENV%20Peace%20Plaza%20HPC%20Package%204.17.19.pdf#page=36",
    center:[37.78507,-122.42986],view:[37.78552814,-122.42976907],pitch:-0.24,
    model:'bayside',radius:7.1,clearance:0,pose:[[7,6,-44],[0,14.2,0],43]
  },
  // https://mapcarta.com/26242502
  // https://npgallery.nps.gov/GetAsset/367229c4-c930-48a3-b7e1-70ec78612efc/#page=5
  'bayside-lotta':{
    mapPoint:"https://mapcarta.com/26242502",survey:"Location from the site record. Scale, orientation and approach are estimates.",
    name:"Lotta’s Fountain",year:1875,
    type:"fountain",material:"Cast iron and bronze",place:"Market, Kearny and Geary streets, San Francisco, California",
    tags:["SF","Bay Area","earthquake","drinking fountain","Lotta Crabtree"],credits:[
      {id:'lotta-crabtree',name:"Lotta Crabtree",aliases:["Charlotte Mignon Crabtree"],creator:false,role:"donor",source:"https://kiosk.sfartscommission.org/objects-1/info/2916"}
    ],
    hint:"Find the iron drinking fountain at the meeting of Market, Kearny and Geary.",
    fact:"Four lions once offered a drink to pedestrians here. Actress Lotta Crabtree gave the fountain to San Francisco in 1875. Each April 18, people gather beneath its lamp before dawn to mark the moment the 1906 earthquake struck, at 5:18 in the morning.",
    source:"https://kiosk.sfartscommission.org/objects-1/info/2916",
    center:[37.78794,-122.4033],view:[37.78796695,-122.40335683],pitch:-0.19,
    model:'bayside',radius:1.35,clearance:0,pose:[[-6.4,2,-5.2],[0,2.67,0],43]
  },
  // https://mapcarta.com/W616479962
  // https://www.si.edu/object/dewey-monument-sculpture%3Asiris_ari_342041
  'bayside-dewey':{
    mapPoint:"https://www.openstreetmap.org/way/616479962",survey:"Location from the site record. Scale, orientation and approach are estimates.",
    name:"Dewey Monument",year:1901,yearEvent:"SF Arts Commission date",artist:"Robert Ingersoll Aitken · Newton J. Tharp",
    type:"monument",material:"Granite and bronze",place:"Union Square, San Francisco, California",
    tags:["SF","Bay Area","Nike","Admiral George Dewey","Manila Bay","Victory"],credits:[
      {id:'robert-ingersoll-aitken',name:"Robert Ingersoll Aitken",aliases:["Robert Aitken"],creator:true,role:"sculptor",source:"https://kiosk.sfartscommission.org/objects-1/info/17"},
      {id:'newton-j-tharp',name:"Newton J. Tharp",aliases:["Newton Tharp"],creator:true,role:"architect",source:"https://migrationmemorials.trinity.duke.edu/items/dewey-monument.html"}
    ],
    hint:"Walk to the middle of Union Square and follow the column up to the bronze figure.",
    fact:"A wreath marks out the figure of Victory high above Union Square. The other object in her hands, a trident, points to the sea. Robert Ingersoll Aitken made the figure for Newton Tharp’s column commemorating the US naval victory at Manila Bay during the Spanish-American War.",
    source:"https://kiosk.sfartscommission.org/objects-1/info/17",
    center:[37.78793617,-122.40751371],view:[37.78766668,-122.40742277],pitch:-0.41,
    model:'bayside',radius:2.5,clearance:0,pose:[[14,6.1,43],[0,15.05,0],44]
  },
  // https://www.hmdb.org/m.asp?m=318626 and https://www.waymarking.com/waymarks/wmDZAP_Ruth_Asawas_San_Francisco_Fountain_San_Francisco_CA
  // https://www.hmdb.org/m.asp?m=318626
  'bayside-asawa':{
    name:"San Francisco Fountain",year:1973,yearEvent:"artist’s date range ends",artist:"Ruth Asawa",
    type:"fountain",material:"Cast bronze",place:"Grand Hyatt plaza, Stockton Street, San Francisco, California",
    tags:["SF","Bay Area","Union Square","Hyatt","baker’s clay"],credits:[
      {id:'ruth-asawa',name:"Ruth Asawa",aliases:[],creator:true,role:"sculptor",source:"https://ruthasawa.com/san-francisco-fountain-union-square-1970-1973/"}
    ],
    hint:"Look for a low bronze circle in the plaza between the Grand Hyatt and the Apple Store.",
    fact:"To see Ruth Asawa’s San Francisco you have to walk a circle. She and her helpers modeled scenes from the city in baker’s clay before casting them in bronze. Her daughter Aiko worked on City Hall and her mother Haru made birds, giving three generations a hand in the same cityscape.",
    source:"https://ruthasawa.com/san-francisco-fountain-union-square-1970-1973/",
    mapAliases:["Ruth Asawa’s San Francisco Fountain","Ruth Asawa's San Francisco Fountain"],
    mapPoint:"https://www.openstreetmap.org/way/288512968",approachSource:"https://www.openstreetmap.org/way/481885311",
    survey:"Center of the mapped 5 m basin. USGS CA_SanFrancisco_1_B23 returns here mix canopy, terrace and adjacent façades, unsuitable for estimating relief height. Approach set on the mapped concrete footpath south of the basin.",
    estimatedHeight:1.55,center:[37.788880463,-122.4070754],view:[37.78883865,-122.40713299],pitch:0.115,
    model:'bayside',radius:2.48,clearance:0,pose:[[-5.86,3.06,4.22],[0,0.57,0],44]
  },
  // https://virtualglobetrotting.com/map/spire-by-andy-goldsworthy/
  'bayside-spire':{
    mapPoint:"https://www.openstreetmap.org/node/1564470252",
    survey:"USGS 8-75-170-126 and 9-151-340-253. Circular fit through 130 returns 2–4.5 m above the trail. Top returns are a lower bound. Height from the Presidio Trust’s roughly 100 feet. Bark, cuts and varying trunk lengths interpreted. Arrival at the trail spur.",
    name:"Spire",
    year:2008,
    artist:"Andy Goldsworthy",
    type:"sculpture",
    material:"Monterey cypress trunks",
    place:"Bay Area Ridge Trail, Presidio, San Francisco, California",
    tags:["SF","Bay Area","land art","forest","Goldsworthy in the Presidio"],
    credits:[{"id":"andy-goldsworthy","name":"Andy Goldsworthy","aliases":[],"creator":true,"role":"artist","source":"https://presidio.gov/explore/attractions/andy-goldsworthys-spire"}],
    hint:"Find the tall bundle of trunks beside the Bay Area Ridge Trail near the golf course.",
    fact:"Start at the bottom, where the bark of one tree presses against the next. Andy Goldsworthy and the Presidio forestry crew selected thirty-seven Monterey cypresses felled right here. Young trees planted around the sculpture have been growing up beside the old trunks ever since.",
    source:"https://presidio.gov/explore/attractions/andy-goldsworthys-spire",
    center:[37.7919163,-122.4600022],
    view:[37.79191225,-122.4600706],
    pitch:-0.69,
    model:"bayside",
    radius:2.54,
    clearance:0,
    pose:[[35.3,8.2,6.8],[0,16.46784,0],72],
    estimatedHeight:30.35,
    approachSource:"https://www.openstreetmap.org/way/961445564",
    reference:"https://wp.presidio.gov/wp-content/uploads/2023/06/20110624_presidio_281-1.jpg",
    surveySource:"https://usgs-lidar-public.s3.us-west-2.amazonaws.com/CA_SanFrancisco_1_B23/ept.json"
  },
  // https://mapcarta.com/N590952130
  'bayside-organ':{
    mapPoint:"https://www.openstreetmap.org/node/590952130",survey:"Location from the site record. Scale, orientation and approach are estimates.",
    name:"The Wave Organ",year:1986,artist:"Peter Richards · George Gonzalez",
    type:"sculpture",material:"PVC, concrete, granite and marble",place:"Marina Green jetty, San Francisco, California",
    tags:["SF","Bay Area","Exploratorium","sound sculpture","Marina District"],credits:[
      {id:'peter-richards',name:"Peter Richards",aliases:[],creator:true,role:"artist",source:"https://www.exploratorium.edu/visit/wave-organ"},
      {id:'george-gonzalez',name:"George Gonzalez",aliases:[],creator:true,role:"stone mason",source:"https://www.exploratorium.edu/visit/wave-organ"}
    ],
    hint:"Follow the breakwater past the yacht club to its eastern tip.",
    fact:"Peter Richards and stone mason George Gonzalez built twenty-five pipes into this jetty. Waves push air through the pipes, and as the tide changes, different openings catch the water. The carved stone around the listening places came from a demolished cemetery.",
    source:"https://www.exploratorium.edu/visit/wave-organ",
    center:[37.80849,-122.44021],view:[37.80847383,-122.44028959],pitch:0.124,
    model:'bayside',radius:7.9,clearance:0,pose:[[-10.9,5.25,10.5],[0,0.65,0],45]
  },
  // https://www.atlasobscura.com/places/venus-statue
  'bayside-venus':{
    mapPoint:"https://www.atlasobscura.com/places/venus-statue",survey:"Location from the site record. Scale, orientation and approach are estimates.",
    name:"Venus",year:2017,artist:"Lawrence Argent",
    type:"sculpture",material:"Stainless steel",place:"Piazza Angelo, Trinity Place, San Francisco, California",
    tags:["SF","Bay Area","C’era Una Volta","Venus de Milo","SoMa"],credits:[
      {id:'lawrence-argent',name:"Lawrence Argent",aliases:[],creator:true,role:"sculptor",source:"https://www.trinitysf.com/meet-venus-tallest-sculpture-san-francisco/"}
    ],
    hint:"Look into Piazza Angelo from the Eighth Street side of Trinity Place.",
    fact:"Lawrence Argent stretched the profile of the Venus de Milo to ninety-two feet and wound it in stainless steel. From one side you can follow a shoulder down to the waist. Turn the corner and the same outline pulls apart into glints of sky.",
    source:"https://www.trinitysf.com/meet-venus-tallest-sculpture-san-francisco/",
    center:[37.778239,-122.413237],view:[37.7781312,-122.41332792],pitch:-0.667,
    model:'bayside',radius:6.2,clearance:0,pose:[[-18,3.9,27],[0,12.9,0],48]
  },
  // https://en.wikipedia.org/wiki/Abraham_Lincoln_Brigade_Monument
  // https://www.sfgov.org/arts/node/6478
  'bayside-brigade':{
    mapPoint:"https://en.wikipedia.org/wiki/Abraham_Lincoln_Brigade_Monument",survey:"Location from the site record. Scale, orientation and approach are estimates.",
    name:"Abraham Lincoln Brigade National Monument",year:2008,artist:"Ann Chamberlain · Walter Hood",
    type:"monument",material:"Steel, originally with onyx panels",place:"Embarcadero Plaza, San Francisco, California",
    tags:["SF","Bay Area","Spanish Civil War","Lincoln Battalion","memorial"],credits:[
      {id:'ann-chamberlain',name:"Ann Chamberlain",aliases:[],creator:true,role:"artist",source:"https://www.sfgate.com/bayarea/article/Monument-to-Lincoln-Brigade-unveiled-3220351.php"},
      {id:'walter-hood',name:"Walter Hood",aliases:["Walter J. Hood"],creator:true,role:"designer",source:"https://www.sfgate.com/bayarea/article/Monument-to-Lincoln-Brigade-unveiled-3220351.php"}
    ],
    hint:"Look for a long row of framed pictures and words in Embarcadero Plaza.",
    fact:"A photograph might draw you close to this wall. A few steps later you are following the words of a letter. Ann Chamberlain and Walter Hood assembled the monument from the stories of American volunteers who went to Spain in the 1930s to fight fascism.",
    source:"https://www.sfgate.com/bayarea/article/Monument-to-Lincoln-Brigade-unveiled-3220351.php",
    center:[37.79551343,-122.39515003],view:[37.79547031,-122.39509774],pitch:0.059,
    model:'bayside',radius:6.35,clearance:0,pose:[[9.3,2.3,10.5],[0,1.16,0],42]
  },
  // https://mapcarta.com/23114438
  'bayside-portals':{
    mapPoint:"https://mapcarta.com/23114438",survey:"Location from the site record. Scale, orientation and approach are estimates.",
    name:"Portals of the Past",year:1909,yearEvent:"installation at Lloyd Lake",artist:"Arthur Page Brown",
    type:"monument",material:"Marble, concrete, brick and plaster",place:"Lloyd Lake, Golden Gate Park, San Francisco, California",
    tags:["SF","Bay Area","Nob Hill","earthquake","portico"],credits:[
      {id:'arthur-page-brown',name:"Arthur Page Brown",aliases:["A. Page Brown"],creator:true,role:"architect",source:"https://npgallery.nps.gov/GetAsset/c1fdf718-784e-42c5-92fd-055bc965e42b#page=38"}
    ],
    hint:"Take the path around Lloyd Lake to the north shore.",
    fact:"Six marble columns once framed the front door of the Towne mansion on Nob Hill. They survived the fire after the 1906 earthquake, even as the house behind them burned. In 1909 the entrance designed by Arthur Page Brown found a new home here, looking out across Lloyd Lake.",
    source:"https://www.sfrecpark.org/1116/Golden-Gate-Park-Points-of-Interest",
    center:[37.77078,-122.4825],view:[37.77080695,-122.48256819],pitch:-0.18,
    model:'bayside',radius:4.89,clearance:0,pose:[[5.55,2.3,10.7],[0,2.77,0],42]
  },
  // https://mapcarta.com/N1736642828
  'bayside-cross':{
    mapPoint:"https://www.openstreetmap.org/node/1736642828",survey:"Location from the site record. Scale, orientation and approach are estimates.",
    name:"Prayer Book Cross",year:1894,artist:"Ernest Coxhead",
    type:"monument",material:"Sandstone",place:"Rainbow Falls, Golden Gate Park, San Francisco, California",
    tags:["SF","Bay Area","Celtic cross","Drake","Episcopal"],credits:[
      {id:'ernest-coxhead',name:"Ernest Coxhead",aliases:[],creator:true,role:"architect",source:"https://sfplanninggis.org/docs/landmarks_and_districts/LM249.pdf#page=39"}
    ],
    hint:"Climb the path above Rainbow Falls to the clearing.",
    fact:"Look through the four gaps where the arms of Ernest Coxhead’s cross meet the stone ring. The Episcopal Diocese put this monument on the hill in 1894 to commemorate an English prayer service held on the California coast by Francis Fletcher, chaplain to Francis Drake, in 1579.",
    source:"https://npgallery.nps.gov/GetAsset/c1fdf718-784e-42c5-92fd-055bc965e42b/#page=36",
    center:[37.77174,-122.47835],view:[37.77158729,-122.47828181],pitch:-0.399,
    model:'bayside',radius:3.9,clearance:0,pose:[[8.4,3.8,24.9],[0,9.15,0],44]
  },
  // https://mapcarta.com/W174999601
  'bayside-gandhi':{
    mapPoint:"https://www.openstreetmap.org/way/174999601",survey:"Location from the site record. Scale, orientation and approach are estimates.",
    name:"Mohandas K. Gandhi",year:1988,artist:"Zlatko Paunov · Steven Lowe",
    type:"monument",material:"Bronze and concrete",place:"Ferry Building, Embarcadero, San Francisco, California",
    tags:["SF","Bay Area","Mahatma Gandhi","India","nonviolence"],credits:[
      {id:'zlatko-paunov',name:"Zlatko Paunov",aliases:[],creator:true,role:"sculptor",source:"https://kiosk.sfartscommission.org/objects-1/info/2913"},
      {id:'steven-lowe',name:"Steven Lowe",aliases:[],creator:true,role:"sculptor",source:"https://en.wikipedia.org/wiki/Statue_of_Mahatma_Gandhi_%28San_Francisco%29"}
    ],
    hint:"Walk around to the bayside plaza at the southeast end of the Ferry Building.",
    fact:"A lifted heel and a walking stick give the bronze figure its stride. Zlatko Paunov and Steven Lowe show Gandhi slightly stooped, with the cloth of his shawl trailing behind him. The Gandhi Memorial Foundation International gave the statue to San Francisco in 1988.",
    source:"https://kiosk.sfartscommission.org/objects-1/info/2913",
    center:[37.79533,-122.3924],view:[37.79529137,-122.39237044],pitch:-0.081,
    model:'bayside',radius:2.14,clearance:0,pose:[[3.66,2.26,4.59],[0,1.96,0],42]
  },
  // https://www.interment.net/united-states/california/san-francisco/west-coast-memorial.php
  // https://www.abmc.gov/history/discover-the-history-of-west-coast-memorial/
  'bayside-west':{
    mapPoint:"https://www.interment.net/united-states/california/san-francisco/west-coast-memorial.php",
    survey:"Wall arc and crest from USGS 8-51-181-126, 9-102-362-253 and 9-102-363-253. Main panels rise about 3.8 m above the terrace. Columbia, eagle, shield and pedestal after NPS photography. Lettering simplified. Arrival beside the concrete path.",
    name:"World War II West Coast Memorial",
    year:1960,
    artist:"Hervey Parke Clark · John F. Beuttler · Lawrence Halprin · Jean de Marco",
    type:"monument",
    material:"California granite and sculpture",
    place:"Washington Boulevard, Presidio, San Francisco, California",
    tags:["SF","Bay Area","WWII","Columbia","missing in action"],
    credits:[{"id":"hervey-parke-clark","name":"Hervey Parke Clark","aliases":[],"creator":true,"role":"architect","source":"https://www.abmc.gov/event/rededication-west-coast-memorial/"},{"id":"john-f-beuttler","name":"John F. Beuttler","aliases":[],"creator":true,"role":"architect","source":"https://www.abmc.gov/event/rededication-west-coast-memorial/"},{"id":"lawrence-halprin","name":"Lawrence Halprin","aliases":[],"creator":true,"role":"landscape architect","source":"https://www.abmc.gov/event/rededication-west-coast-memorial/"},{"id":"jean-de-marco","name":"Jean de Marco","aliases":["Jean De Marco"],"creator":true,"role":"sculptor","source":"https://www.abmc.gov/event/rededication-west-coast-memorial/"}],
    hint:"Take the California Coastal Trail to the curved wall near the Langdon Court overlook.",
    fact:"The names curve with the wall. They belong to service members lost in Pacific coastal waters during World War II whose remains were never recovered or identified. At one end, sculptor Jean de Marco placed a single figure of Columbia beside the long roll of the missing.",
    source:"https://www.nps.gov/prsf/learn/historyculture/world-war-ii-memorial.htm",
    center:[37.798641,-122.477975],
    view:[37.79870388,-122.47804321],
    pitch:-0.011,
    model:"bayside",
    radius:13.55,
    clearance:0,
    pose:[[-18.9,4.45,-4.3],[-1.25,2.90314,2.8],78],
    estimatedHeight:4.35,
    yearEvent:"dedicated",
    reference:"https://www.nps.gov/prsf/learn/historyculture/images/wwii-memorial3.jpg",
    approachSource:"https://www.openstreetmap.org/way/1148115260",
    surveySource:"https://usgs-lidar-public.s3.us-west-2.amazonaws.com/CA_SanFrancisco_1_B23/ept.json"
  },
  // https://mapcarta.com/N2496738466
  // https://worldstainless.org/wp-content/uploads/2025/02/ISSF_Stainless_Steel_in_Architectural_Applications_Volume_6.pdf#page=6
  'bayside-sun':{
    mapPoint:"https://www.openstreetmap.org/node/2496738466",survey:"Location from the site record. Scale, orientation and approach are estimates.",
    name:"Sun Yat-Sen",year:1936,yearEvent:"SF Arts Commission date",artist:"Beniamino Bufano",
    type:"monument",material:"Stainless steel and rose-red granite",place:"St. Mary’s Square, Chinatown, San Francisco, California",
    tags:["SF","Bay Area","Sun Zhongshan","孫中山","Chinese revolution"],credits:[
      {id:'beniamino-bufano',name:"Beniamino Bufano",aliases:["Benny Bufano"],creator:true,role:"sculptor",source:"https://kiosk.sfartscommission.org/objects-1/info/119"}
    ],
    hint:"Look along the Quincy Street side of St. Mary’s Square.",
    fact:"Beniamino Bufano carved Sun Yat-Sen’s head and hands in red granite. Between them a long robe of stainless steel catches the changing light of the square. Chinatown business leaders commissioned the portrait to remember a visit the Chinese revolutionary made to San Francisco in 1911.",
    source:"https://kiosk.sfartscommission.org/objects-1/info/119",
    center:[37.79202,-122.40549],view:[37.79194813,-122.40547863],pitch:-0.136,
    model:'bayside',radius:1.53,clearance:0,pose:[[-3.59,2.1,7],[0,2.65,0],43]
  },
  // https://mapcarta.com/N65328703
  'bayside-dragon':{
    mapPoint:"https://www.openstreetmap.org/node/65328703",survey:"Location from the site record. Scale, orientation and approach are estimates.",
    name:"Dragon Gate",year:1970,artist:"Clayton Lee · Melvin H. Lee · Joseph Yee",
    type:"monument",material:"Stone and glazed ceramic tiles",place:"Grant Avenue at Bush Street, Chinatown, San Francisco, California",
    tags:["SF","Bay Area","Chinatown Gate","Dragon’s Gate","paifang","唐人街"],credits:[
      {id:'clayton-lee',name:"Clayton Lee",aliases:[],creator:true,role:"architect",source:"https://www.sfchronicle.com/projects/app/dragon-gate-chinatown-grant-avenue/"},
      {id:'melvin-h-lee',name:"Melvin H. Lee",aliases:["Melvin Lee"],creator:true,role:"landscape architect",source:"https://www.usmodernist.org/AW/AW-1967-10.pdf#page=8"},
      {id:'joseph-yee',name:"Joseph Yee",aliases:[],creator:true,role:"landscape architect",source:"https://www.usmodernist.org/AW/AW-1967-10.pdf#page=8"}
    ],
    hint:"Look up Grant Avenue from the south side of Bush Street.",
    fact:"Start with the stone lions at street level, then look for the dragons on the ridge of the central roof. Clayton Lee, Melvin H. Lee and Joseph Yee designed three openings, one for traffic and two for people on foot. The green roof tiles came from Taiwan.",
    source:"https://www.sfchronicle.com/projects/app/dragon-gate-chinatown-grant-avenue/",
    center:[37.79069,-122.40559],view:[37.79055525,-122.40566048],pitch:-0.182,
    model:'bayside',radius:9.05,clearance:0,pose:[[2.3,3.56,22.7],[0,4.53,0],45]
  },
  // https://mapcarta.com/N1350854605
  'bayside-rideout':{
    mapPoint:"https://www.openstreetmap.org/node/1350854605",survey:"Location from the site record. Scale, orientation and approach are estimates.",
    name:"Rideout Fountain",year:1923,yearEvent:"SF Arts Commission date",artist:"M. Earl Cummings · Herbert A. Schmidt",
    type:"fountain",material:"Granite and cast stone",place:"Music Concourse, Golden Gate Park, San Francisco, California",
    tags:["SF","Bay Area","Corinne Rideout","mountain lion","snake"],credits:[
      {id:'melvin-earl-cummings',name:"Melvin Earl Cummings",aliases:["M. Earl Cummings","Earl Cummings"],creator:true,role:"sculptor",source:"https://kiosk.sfartscommission.org/objects-1/info/44"},
      {id:'herbert-a-schmidt',name:"Herbert A. Schmidt",aliases:[],creator:true,role:"architect",source:"https://sfplanninggis.org/docs/landmarks_and_districts/LM249.pdf#page=49"}
    ],
    hint:"Go to the broad central pool between the de Young and the Academy of Sciences.",
    fact:"The scene in the middle of the pool is a struggle. M. Earl Cummings carved a mountain lion tangled with a snake above the upper bowl. Architect Herbert A. Schmidt designed the rim of the much larger pool below, paid for through a bequest from Corinne Rideout.",
    source:"https://kiosk.sfartscommission.org/objects-1/info/44",
    center:[37.77065,-122.4675],view:[37.77060508,-122.46740909],pitch:0.058,
    model:'bayside',radius:7.65,clearance:0,pose:[[12.4,4.98,11.9],[0,1,0],47]
  },
};
