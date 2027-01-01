import {meadow,palm} from './tourOrigins.js';
import {artRoutes} from './outdoorArt.js';
import {uclouvain,popularAreas,popularSights} from './popularAreas.js';
import {squareViews} from './popularSights.js';
import {machuPicchu} from './machuPicchu.js';
// Only public approaches with an installed map. Draft is a request for
// feedback, independent of the model's Tier 1 protection or review status.
import {t} from '../../../i18n.js';
import {monumentCities} from './popularMonuments.js';
import {shibuya,bund,authored,fold} from './search.js';

const interiors=[
  // Six metres outside the primary doors in the visit frames. Lathrop's
  // Lasuen Mall portal is (-22,22), rotated .262. Broad faces the plaza.
  ['stanford-lathrop','Stanford · Lathrop Library',[37.429074564,-122.167695096],Math.PI/2-.262],
  ['ucla-broad-art','UCLA · Eli and Edythe Broad Art Center',[34.075856211,-118.440763627],Math.PI],
  ['dc-washington',t('art.washingtonVisit','Washington, DC · Washington Monument · Ground level'),[38.8894998,-77.0350214],-1.859584],
  ['giza-khufu','Giza · Great Pyramid of Khufu',[29.98028424,31.13403707],1.2017829],
  ['ny-liberty','Liberty Island · Statue of Liberty',[40.68957231,-74.04482302],0.575],
  ['denon',t('museum.denon','Louvre · Salle des États · Room 711'),[48.8603282,2.3365128],-.351],
  ['deep-time',t('museum.deep','Smithsonian · Deep Time · Hall of Fossils'),[38.890653,-77.025957],-3.1339],
  ['moore',t('museum.moore','Hearst Memorial Mining Building · Moore Lobby'),[37.87407332,-122.25713017],-2.81612],
  ['wallace-atrium',t('museum.atrium','VLSB · Wallace Atrium'),[37.87189030,-122.26230110],.298],
  ['cal-sather-north',t('tower.stairs','Campanile · Observation stairs'),[37.872144,-122.257855],.268]
];

// Compact, map-only subset of outdoor installations with walked approaches.
// The viewpoint and subject have different jobs. Keep the destination on
// the approach and let the standard art landing check streamed obstacles.
const outside=[
  ...monumentCities.map(([, , ...record])=>record),
  ['fuzhou-wuyi',t('atlas.fuzhouWuyi','Fuzhou · Wuyi Square'),[26.078383,119.303370],0,[26.078120,119.303370]],
  ["berkeley-rondo-ii","UC Berkeley · Rondo II",[37.8735795,-122.2569697],3.1415927,[37.8736791,-122.2569697]],
  ["beijing-mutianyu-14","Beijing · Great Wall at Mutianyu · Towers 12–18",[40.4401246,116.5591664],2.6273311,[40.4404989,116.5594443]],
  ["berkeley-mitchell","UC Berkeley · Mitchell Fountain",[37.87248553,-122.25798973],0.287191,[37.87245418,-122.257978]],
  ["berkeley-1877-sundial","UC Berkeley · Class of 1877 Sundial",[37.87178871,-122.25769885],-2.1601243,[37.871808,-122.2577354]],
  ["eastus-unisphere","Queens · Unisphere and Fountain",[40.746348,-73.8457259],1.6574936,[40.7463913,-73.84506832]],
  ["sf-desert","San Francisco · Desert Shark",[37.8084463,-122.4156415],-2.8971446,[37.8085182,-122.4156642]],
  ["sf-skygate","San Francisco · Skygate",[37.8079492,-122.4080963],3.1108049,[37.80800846,-122.40809399]],
  ["bayside-west","San Francisco · World War II West Coast Memorial",[37.79870388,-122.47804321],0.7086288,[37.798641,-122.477975]],
  ["bayside-spire","San Francisco · Spire",[37.79191225,-122.4600706],1.6455837,[37.7919163,-122.4600022]],
  ["bayside-asawa","San Francisco · San Francisco Fountain",[37.78883865,-122.40713299],2.3138619,[37.788880463,-122.4070754]],
  ["sf-aurora","San Francisco · Aurora",[37.7925009,-122.3914432],-1.880078,[37.792516,-122.391503]],
  ["sf-barnacles","San Francisco · Barnacles",[37.80038182,-122.39829345],-3.0792355,[37.8004394,-122.398298]],
  ["sf-buckyball","San Francisco · Buckyball",[37.80114459,-122.39883767],2.5948319,[37.80124625,-122.39875936]],
  ["sf-cupids-span","San Francisco · Cupid’s Span",[37.791451,-122.390195],2.085253,[37.7915381,-122.39]],
  ["sf-crows","San Francisco · An Attempted Murder",[37.7721951,-122.4474113],3.1415927,[37.7722903,-122.4474113]],
  ["sf-seeing","San Francisco · Seeing spheres",[37.7672,-122.386414],-2.9484219,[37.7673176,-122.3864431]],
  ["sf-islais","San Francisco · Islais",[37.7462949,-122.38737612],-2.4536341,[37.74638518,-122.38746996]],
  ["sf-neural","San Francisco · NewClear Neural",[37.74666268,-122.38634115],-2.4942328,[37.746719,-122.386395]],
  ["sf-ingleside","San Francisco · Ingleside Terraces Sundial",[37.7246551,-122.4688556],2.0034834,[37.72469263,-122.46875287]],
  ["sf-hilltop","San Francisco · Hilltop Park Sundial",[37.73297055,-122.38372184],-1.6000738,[37.73297226,-122.38379567]],
  ["nile-sphinx","Giza · Great Sphinx of Giza",[29.9751363,31.1379941],-1.9692155,[29.97528,31.1376]],
  ["concourse-burns","San Francisco · Robert Burns",[37.7724467,-122.4655958],0.4054072,[37.77225,-122.465489]],
  ["concourse-cervantes","San Francisco · Miguel de Cervantes",[37.7722078,-122.4666945],-2.2141528,[37.7722401,-122.466749]],
  ["concourse-cider","San Francisco · The Cider Press",[37.7714378,-122.4674103],1.2137314,[37.7714107,-122.4673184]],
  ["concourse-grant","San Francisco · Ulysses S. Grant",[37.7715918,-122.4669781],2.6648107,[37.77167,-122.466927]],
  ["concourse-king","San Francisco · Thomas Starr King",[37.77226,-122.4662161],-2.0474827,[37.7722869,-122.466282]],
  ["concourse-lion","San Francisco · Lion",[37.77166688,-122.46734868],-1.8829584,[37.7716764,-122.467386]],
  ["concourse-mclaren","San Francisco · John McLaren",[37.7719368,-122.4646657],-2.3636285,[37.7719997,-122.4647441]],
  ["concourse-pershing","San Francisco · General John J. Pershing",[37.7716511,-122.4661191],2.0751109,[37.7716843,-122.466043]],
  ["concourse-pioneer","San Francisco · Pioneer Mother",[37.7709293,-122.4742433],-0.9616267,[37.7708961,-122.4743035]],
  ["concourse-sphinxes","San Francisco · The Sphinxes",[37.7714258,-122.4674263],-2.4338811,[37.7715448,-122.4675551]],
  ["concourse-vase","San Francisco · Poème de la Vigne",[37.7715457,-122.4675252],-3.0675282,[37.7715979,-122.4675301]],
  ["concourse-beethoven","San Francisco · Ludwig van Beethoven",[37.7694475,-122.4678786],1.8056054,[37.7694619,-122.46780245]],
  ["concourse-emmet","San Francisco · Robert Emmet",[37.7702643,-122.4669864],0.0292684,[37.7702049,-122.4669842]],
  ["concourse-pin","San Francisco · Corridor Pin, Blue",[37.7706477,-122.4690092],-2.03003,[37.770688,-122.4691123]],
  ["concourse-verdi","San Francisco · Giuseppe Verdi",[37.7691803,-122.4682147],-1.4286609,[37.7691659,-122.468342]],
  ["fynbos-5022909725","Cape Town · Perceiving Freedom",[-33.9066064,18.3956102],0.4919316,[-33.9066699,18.3956512]],
  ["maguey-12219201586","Puerto Vallarta · Nostalgia",[20.61337918,-105.2334943],-1.6990202,[20.6133856,-105.2335475]],
  ["maguey-4143247395","Mexico City · Ave Dos",[19.31614732,-99.18296452],-0.5091185,[19.3160471,-99.1830238]],
  ["maguey-4143247400","Mexico City · Cóatl",[19.31544947,-99.18330863],-2.8594081,[19.3155314,-99.1833338]],
  ["hanse-pool-balls","Münster · Giant Pool Balls",[51.9570281,7.6178366],1.4484351,[51.957002,7.618181]],
  ["sakura-bicycloid","Tachikawa · Bicycloid VI",[35.70128714,139.41324492],-1.8072122,[35.701299,139.4131843]],
  ["iberia-puppy","Bilbao · Puppy",[43.2675733,-2.9344315],-2.6021222,[43.2676813,-2.9345203]],
  ["sutro-red-gothic","San Francisco · Red Gothic",[37.7800786,-122.4651335],-2.7554705,[37.7801204,-122.465155]],
  ["fogbelt-4149743879","San Francisco · Guardians of the Gate",[37.80863805,-122.41078034],2.9057149,[37.8086819,-122.410767]],
  ["fogbelt-4212477106","San Francisco · La Rose des Vents",[37.7719807,-122.46007797],-1.7222718,[37.7719881,-122.4601393]],
  ["fogbelt-6498982997","San Francisco · Double L Excentric Gyratory",[37.77935258,-122.41660435],1.5480123,[37.77935072,-122.41650108]],
  ["fogbelt-4110675636","San Francisco · Amazarashi-No-Hotoke",[37.7703138,-122.47008241],1.4692191,[37.7703094,-122.4700278]],
  ["fogbelt-4110675669","San Francisco · Lantern of Peace",[37.77007258,-122.47056968],-2.968562,[37.7701084,-122.4705776]],
  ["lusitania-treze","Porto · Treze a Rir Uns dos Outros",[41.145404,-8.617076],0.751297,[41.1453316,-8.6169862]],
  ["lusitania-girafa","Lisboa · Girafa",[38.761504,-9.095444],2.7453194,[38.761545,-9.095422]],
  ["lusitania-adamastor","Lisboa · Adamastor",[38.709478,-9.147669],2.4228125,[38.709544,-9.147595]],
  ["lusitania-lusitania","Lisboa · Primeira Travessia Aérea do Atlântico Sul",[38.6920324,-9.2137768],-2.5053398,[38.692208,-9.213943]],
  ["maple-vire-au-vent","Montréal · Vire au vent",[45.428281,-73.6826962],2.4286077,[45.42848,-73.682451]],
  ["istanbul-109874498","Istanbul · German Fountain",[41.00716952,28.97663014],0.5486473,[41.0071133,28.976675678]],
  ["formosa-hare","Taipei · Hare on Ball and Claw",[25.04026,121.568868],-1.5707963,[25.04026,121.568802]],
  ["formosa-love","Taipei · LOVE Taipei",[25.033041,121.564598],3.1415927,[25.03311,121.564598]],
  ["vistula-nawa","Wrocław · Nawa",[51.1142899,17.0385965],-2.8196901,[51.1143923,17.0385421]],
  ["carioca-4919986733","Rio de Janeiro · Christ the Redeemer",[-22.95186065,-43.21008429],-1.4078532,[-22.9519173,-43.2104585]],
  ["italia-1280727034","Florence · David at Palazzo Vecchio",[43.76930502,11.25582291],1.2375514,[43.7692849,11.2559034]],
  ["italia-1340656195","Rome · Elephant and Obelisk",[41.8979193,12.47751143],2.5612626,[41.8979741,12.4775597]],
  ["italia-201735339","Rome · Column of Marcus Aurelius",[41.90088356,12.47983009],1.2722844,[41.900847626,12.479986989]],
  ["italia-52332687","Rome · Fountain of the Four Rivers",[41.8991739,12.47303256],0.1952247,[41.898956197,12.473090397]],
  ["italia-23590989","Rome · Arch of Constantine",[41.889863,12.490777],-0.6833621,[41.889762225,12.490666775]],
  ["italia-2960914895","Naples · Fountain of the Giant",[40.82980487,14.25003329],0.4102992,[40.8297184,14.250083]],
  ["hibernia-gaoth","Dún Laoghaire · Gaoth na Sáile",[53.2951072,-6.1327421],-2.0889089,[53.2951441,-6.1328504]],
  ["hibernia-serpentine","Dún Laoghaire · The Serpentine seat",[53.2951009,-6.1331411],2.1223736,[53.295144,-6.1330239]],
  ["bohemia-mushrooms","Prague · Hledání štěstí",[50.0776582,14.4181056],0.2766448,[50.0776252,14.4181202]],
  ["donau-566217414","Salzburg · Sphaera",[47.79736376,13.04595746],1.9111791,[47.797385605,13.046049279]],
  ["donau-1237886555","Innsbruck · Triumphpforte",[47.26281858,11.3947026],0.3061555,[47.2626041,11.3948025]],
  ["donau-963179447","Graz · Lichtschwert",[47.06911292,15.4445972],0.593381,[47.0688549,15.4448527]],
  ["andesco-ajedrez","Cartagena · Jugadores de ajedrez",[10.4218845,-75.5508392],-1.3063961,[10.4218755,-75.550873]],
  ["andesco-domino","Cartagena · Jugadores de dominó",[10.4218411,-75.5508387],-1.842084,[10.4218501,-75.5508716]],
  ["andesco-mariposa","Bogotá · La Gran Mariposa",[4.6022219,-74.078116],-0.6228071,[4.6020881,-74.0782124]],
  ["andesco-pola","Bogotá · Policarpa Salavarrieta",[4.60165867,-74.06758941],0.9506487,[4.6016272,-74.0675452]],
  ["andesco-rio","Cali · El Gato del Río",[3.4513509,-76.5431143],2.0575497,[3.451378,-76.543063]],
  ["helvetia-2819021173","Lugano · Cat 68",[45.99905464,8.94990629],2.3190311,[45.9990856,8.9499543]],
  ["baysteps-10103442906","San Francisco · Untitled (Three Dancing Figures), Version A",[37.78485303,-122.40059111],-0.2187241,[37.7847816,-122.4006112]],
  ["baysteps-12453092301","San Francisco · Juan Marichal Statue",[37.77727196,-122.39051303],1.5519174,[37.7772707,-122.3904286]],
  ["baysteps-13106059073","San Francisco · Orlando Cepeda Statue",[37.77978491,-122.38932347],-0.3639194,[37.7797255,-122.3893521]],
  ["baysteps-13106059074","San Francisco · Gaylord Perry Statue",[37.77963819,-122.38949703],1.9816849,[37.7796611,-122.3894305]],
  ["baysteps-4908344426","San Francisco · Willie Mays Statue",[37.77804459,-122.39145275],1.4148835,[37.7780358,-122.391382]],
  ["bayline-9828842240","San Francisco · La Maternité",[37.77098573,-122.46948267],0.904382,[37.77090016,-122.46934502]],
  ["moscone-10857386260","San Francisco · Node",[37.78245695,-122.40137601],-1.1161297,[37.7823086,-122.40176]],
  ["moscone-10859142596","San Francisco · GENESES I",[37.78392068,-122.40177523],-2.4138353,[37.78408486,-122.4019603]],
  ["slovakia-pribina","Nitra · Knieža Pribina",[48.3163419,18.0881639],3.080981,[48.3163945,18.0881687]],
  ["chileno-iquique","Valparaíso · Monumento a los Héroes de Iquique",[-33.0381819,-71.6281901],-0.8709738,[-33.0382858,-71.6283373]],
  ["pacifica-12427946301","San Francisco · Guglielmo Marconi Memorial",[37.8035206,-122.4064444],-1.0389772,[37.8034981,-122.4064928]],
  ["pacifica-358803219","San Francisco · California Volunteers, Spanish American War, 1898",[37.7688236,-122.4269703],1.9203559,[37.7688708,-122.4268065]],
  ["ube-2009","Ube · Self-consciousness",[33.9491399,131.2832535],0.6801256,[33.9490837,131.2833083]],
  ["ube-2259","Ube · Unity of Opposites",[33.9491192,131.2832701],2.074306,[33.9491484,131.283334]],
  ["ube-472","Ube · Unazuki",[33.9489273,131.2830742],-2.8556644,[33.9490001,131.2830484]],
  ["ube-514","Ube · A Spider’s Thread",[33.947349,131.2833791],0.6894945,[33.9472671,131.2834605]],
  ["ube-542","Ube · Mountain and River",[33.9489061,131.2831285],2.9326929,[33.9489781,131.2831469]],
  ["ube-552","Ube · Thinking Space 9·69",[33.949102,131.2824847],-0.7624999,[33.9490426,131.2824163]],
  ["ube-654","Ube · MIURA ’78",[33.9453675,131.2840933],1.3711125,[33.9453469,131.284216]],
  ["bayshore-411276940","San Francisco · Volunteer Fireman Memorial",[37.80081735,-122.41074436],1.8729005,[37.800838,-122.4106605]],
  ["bayshore-10098615543","San Francisco · Doughboy",[37.7720788,-122.4745164],-1.6113413,[37.7720815,-122.4746006]],
  ["bayshore-6550507509","San Francisco · General Henry W. Halleck",[37.7708917,-122.4580864],1.929327,[37.7709167,-122.458002]],
  ["toronto-vessel","Toronto · The Vessel",[43.6700793,-79.3985937],1.1627524,[43.67005,-79.3985]],
  ["cypressbay-6463327128","San Francisco · Bust of Tomáš Garrigue Masaryk",[37.7714899,-122.47096991],-0.4635998,[37.771436,-122.471004]],
  ["cypressbay-6550499869","San Francisco · Chaplain William D. McKinnon",[37.77230488,-122.46509936],-0.4358635,[37.7722393,-122.465138]],
  ["cypressbay-6551999566","San Francisco · Sun Dial",[37.77137836,-122.46776027],-2.5353674,[37.77142653,-122.46780252]],
  ["embarcadero-5455625122","San Francisco · Crab Topiary",[37.80844711,-122.41016107],-2.9628838,[37.80851521,-122.41017664]],
  ["embarcadero-9571313714","San Francisco · Bow",[37.78989154,-122.38845062],1.9994359,[37.78993727,-122.38832399]],
  ["sunsetbay-411095145","San Francisco · Simón Bolívar",[37.77974533,-122.4150231],2.6634796,[37.77981468,-122.41497763]],
  ["sunsetbay-550601226","San Francisco · Pioneer Monument",[37.77958352,-122.4160293],2.5067685,[37.77969464,-122.41592575]],
  ["presidioart-3102310161","San Francisco · Pax Jerusalemme",[37.78556798,-122.49926068],-0.8535137,[37.7855042,-122.4993532]],
  ["presidioart-393275322","San Francisco · Joan of Arc",[37.78463351,-122.49987365],2.510111,[37.7846897,-122.49982165]],
  ["presidioart-393275338","San Francisco · El Cid Campeador",[37.78513914,-122.50034657],-2.6490184,[37.78521262,-122.50039647]],
  ["parkcast-6468753215","San Francisco · Lion (Brown Gate)",[37.77331536,-122.46599087],0.375115,[37.77324231,-122.46595448]],
  ["parkcast-6468753216","San Francisco · Bear (Brown Gate)",[37.77332136,-122.46578008],-0.1430529,[37.77324958,-122.46579316]],
  ["parkcast-9270697914","San Francisco · Sarah B. Cooper Memorial",[37.7678652,-122.45887444],-0.5430237,[37.76781243,-122.45891473]],
  ["clyde-comet","Helensburgh · Flywheel and Anvil",[56.0016099,-4.72509392],-0.1942491,[56.0015551,-4.7251132]],
  ["clyde-hunter","Glasgow · Hunter Memorial",[55.87208189,-4.28822059],-0.2481735,[55.8720429,-4.2882382]],
  ["clyde-mary-barbour","Glasgow · Mary Barbour and her Army",[55.8625434,-4.3111537],2.468981,[55.8626054,-4.3110657]],
  ["fairmount-iroquois","Philadelphia · Iroquois",[39.9649405,-75.1780309],2.1176083,[39.9650486,-75.1777992]],
  ["fairmount-tiger","Philadelphia · Tiger at Bay",[39.968468,-75.1822581],2.2222801,[39.968522,-75.1821657]],
  ["fairmount-brick-house","Philadelphia · Brick House",[39.9525679,-75.1926938],1.4514538,[39.952558,-75.1925861]],
  ["fairmount-atmosphere","Philadelphia · Atmosphere and Environment XII",[39.9509008,-75.189682],2.4300976,[39.9509674,-75.1896071]],
  ["fairmount-deinonychus","Philadelphia · Deinonychus",[39.9573084,-75.1711212],1.6432214,[39.9573138,-75.1710241]],
  ["fairmount-porthcurno","Philadelphia · Rock Form (Porthcurno)",[39.9557657,-75.1673589],2.3729991,[39.9557963,-75.1673203]],
  ["oslo-ace-of-diamonds","Oslo · Ace of Diamonds III",[59.89947928,10.76406531],-2.6632348,[59.8995763,10.763965]],
  ["oslo-cast-glances","Oslo · Cast Glances",[59.8994762,10.7654317],-0.2006888,[59.8994264,10.7654115]],
  ["oslo-chloe","Oslo · Chloé",[59.89990029,10.76229801],2.4639808,[59.8999426,10.7623659]],
  ["oslo-dilemma","Oslo · Dilemma",[59.89639176,10.76345993],-2.3674102,[59.89643218,10.76338113]],
  ["oslo-oiseau-amoureux","Oslo · L’Oiseau Amoureux Fontaine",[59.8984138,10.7635059],-0.2011196,[59.89834,10.7634759]],
  ["oslo-traveler","Oslo · Traveler",[59.8982807,10.7672661],1.941365,[59.8983057,10.7673944]],
  ["denver-arc-five","Denver · 222.5° Arc x 5",[39.7561647,-105.0043711],-0.4219135,[39.7561188,-105.0043979]],
  ["denver-i-see-what-you-mean","Denver · I See What You Mean",[39.74359652,-104.99513093],-1.8986313,[39.7436428,-104.9953079]],
  ["denver-taking-the-heat","Denver · Taking the Heat",[39.7402468,-104.9976522],3.1415927,[39.7403099,-104.9976522]],
  ["denver-sun-spot","Denver · Sun Spot",[39.7149085,-105.0026692],3.0743951,[39.7150148,-105.0026599]],
  ["perth-grow-your-own","Perth · Grow Your Own",[-31.9519226,115.8595238],2.4637063,[-31.9518658,115.8595777]],
  ["perth-sandakan","Perth · Sandakan Prisoner of War Memorial",[-31.9564291,115.8386876],-1.898328,[-31.956405,115.838604]],
  ["perth-alexander-forrest","Perth · Alexander Forrest",[-31.9559409,115.8597615],2.0142146,[-31.9559247,115.8598017]],
  ["perth-ascalon","Perth · Ascalon",[-31.9558358,115.8607122],1.2097957,[-31.9558629,115.8607968]],
  ["perth-bessie-rischbieth","Perth · Bessie Rischbieth",[-31.9589437,115.8567299],2.5378936,[-31.9588983,115.8567668]],
  ["perth-cenotaph","Perth · State War Memorial Cenotaph",[-31.9608004,115.8445099],1.2475157,[-31.9608419,115.8446559]],
  ["perth-first-contact","Perth · First Contact",[-31.9589705,115.855216],-0.4594065,[-31.9590048,115.855196]],
  ["perth-flame-of-remembrance","Perth · Flame of Remembrance",[-31.9605981,115.8438151],1.144664,[-31.9606152,115.8438595]],
  ["perth-jewish-war-memorial","Perth · Jewish War Memorial",[-31.9606555,115.8430572],2.2840258,[-31.960605,115.843126]],
  ["perth-light-horse","Perth · 10th Light Horse Regiment Memorial",[-31.9569379,115.8438529],-2.6245334,[-31.9568633,115.8438029]],
  ["perth-lord-forrest","Perth · Lord Forrest Memorial",[-31.9611371,115.841715],-1.0724477,[-31.9611642,115.8416563]],
  ["perth-memory-markers","Perth · Memory Markers",[-31.9570485,115.859236],1.4478538,[-31.957055,115.859298]],
  ["perth-ore-obelisk","Perth · Ore Obelisk",[-31.9562453,115.8605296],-1.9533906,[-31.956213,115.860435]],
  ["perth-percy-button","Perth · Percy in the Mirror",[-31.9543088,115.8593312],1.2534382,[-31.954319,115.8593678]],
  ["perth-queen-victoria","Perth · Queen Victoria Memorial Statue",[-31.9583926,115.8438687],-1.8444798,[-31.958379,115.8438116]],
  ["perth-south-african-memorial","Perth · South African War Memorial",[-31.9550902,115.844554],2.131888,[-31.9550541,115.8446217]],
  ["perth-spanda","Perth · Spanda",[-31.957701,115.857038],3.0575585,[-31.9575761,115.8570504]],
  ["perth-claremont","Claremont · Claremont War Memorial",[-31.9832531,115.7816073],-2.7002287,[-31.9831838,115.7815687]],
  ["perth-bon-scott","Fremantle · Bon Scott",[-32.058564,115.7434316],0.7089219,[-32.0585974,115.7434654]],
  ["perth-cy-oconnor","Fremantle · C. Y. O’Connor Memorial",[-32.054093,115.7417082],-2.4093404,[-32.0540551,115.741668]],
  ["perth-explorers-monument","Fremantle · Explorers’ Monument",[-32.057554,115.7441788],2.3696507,[-32.0575116,115.7442275]],
  ["perth-hughie-edwards","Fremantle · Air Commodore Sir Hughie Edwards",[-32.0536081,115.7487297],-0.8349615,[-32.0536312,115.7486996]],
  ["perth-migrant-children","Fremantle · Memorial to the Migrant Children",[-32.0544455,115.7394129],-2.785416,[-32.0544029,115.7393942]],
  ["perth-porcelli","Fremantle · Pietro Giacomo Porcelli",[-32.0533616,115.7481628],-1.6938907,[-32.0533575,115.7481237]],
  ["perth-vasco-da-gama","Fremantle · Vasco da Gama Memorial",[-32.0576084,115.7437396],-2.790694,[-32.057557,115.7437174]],
  ["boston-bunker-hill","Boston · Bunker Hill Monument",[42.3761147,-71.0603712],-2.2529102,[42.37635235,-71.0607673]],
  ["boston-prescott","Boston · Colonel William Prescott",[42.3760867,-71.0608494],-2.8809554,[42.3761529,-71.0608733]],
  ["boston-charles-eliot","Boston · Charles Eliot Memorial",[42.3594329,-71.0730443],-2.820764,[42.3594856,-71.073068]],
  ["boston-paul-revere","Boston · Paul Revere",[42.3654533,-71.0531902],-2.7607189,[42.3655856,-71.0532619]],
  ["boston-samuel-adams","Boston · Samuel Adams",[42.3599702,-71.0568495],1.7799104,[42.3599824,-71.0567717]],
  ["boston-eriksson","Boston · Leif Eriksson",[42.3490138,-71.0914842],1.7136875,[42.3490264,-71.0913657]],
  ["boston-storrow","Boston · James and Helen Storrow Memorial",[42.3528264,-71.0860299],2.5881898,[42.352902,-71.0859667]],
  ["boston-brewer","Boston · Brewer Fountain",[42.3561272,-71.0632716],2.1101113,[42.3562019,-71.0631027]],
  ["boston-charles-sumner","Boston · Charles Sumner Statue",[42.3523639,-71.0698143],-2.8541717,[42.3524109,-71.0698331]],
  ["boston-collins","Boston · Patrick Collins Memorial",[42.3522736,-71.0767885],-1.136073,[42.35224183,-71.07688108]],
  ["boston-edward-hale","Boston · Edward Everett Hale",[42.3545286,-71.0688575],1.5694336,[42.3545285,-71.0687582]],
  ["boston-embrace","Boston · The Embrace",[42.3549996,-71.0644821],0.9475731,[42.3549357,-71.0643618]],
  ["boston-ether","Boston · Ether Monument",[42.3547278,-71.0713749],-2.6304658,[42.3548286,-71.0714514]],
  ["boston-garrison","Boston · William Lloyd Garrison Memorial",[42.3516748,-71.0790087],-1.2291858,[42.3516609,-71.0790616]],
  ["boston-japanese-lantern","Boston · Japanese Lantern",[42.3543151,-71.0703697],2.4809198,[42.3543925,-71.0702883]],
  ["boston-lotta-fountain","Boston · Lotta Fountain",[42.35557,-71.0762582],0.349756,[42.3554764,-71.076212]],
  ["boston-morison","Boston · Samuel Eliot Morison",[42.3511959,-71.0807865],-1.2179514,[42.351183,-71.0808339]],
  ["boston-oneida","Boston · Oneida Football Tablet",[42.3562482,-71.0671482],-0.9381402,[42.356232,-71.0671781]],
  ["boston-thomas-cass","Boston · Colonel Thomas Cass",[42.35257269,-71.06879618],-2.8883951,[42.35261496,-71.06881098]],
  ["boston-triton-babies","Boston · Triton Babies Fountain",[42.3545974,-71.0694717],-3.1261715,[42.3546549,-71.0694729]],
  ["boston-washington","Boston · George Washington",[42.3537574,-71.0710596],2.4092438,[42.3538483,-71.070949]],
  ["boston-appeal","Boston · Appeal to the Great Spirit",[42.3386797,-71.0935715],-2.2068171,[42.3387387,-71.0936796]],
  ["boston-cy-young","Boston · Cy Young",[42.3390201,-71.0888442],2.449387,[42.3390678,-71.0887907]],
  ["boston-korean-war","Boston · Massachusetts Korean War Veterans Memorial",[42.3744218,-71.0536176],1.5415765,[42.3744202,-71.0535435]],
  ["boston-devens","Boston · General Charles Devens",[42.3565251,-71.0735243],2.1256043,[42.3565616,-71.0734446]],
  ["boston-franklin","Boston · Benjamin Franklin",[42.35790059,-71.05967126],2.6571517,[42.35795632,-71.05963157]],
  ["boston-parkman-plaza","Boston · Parkman Plaza",[42.3554204,-71.0636337],2.2107262,[42.3554879,-71.063511]],
  ["boston-patton","Boston · General George Smith Patton",[42.35693734,-71.07347462],0.7456898,[42.35689287,-71.07341904]],
  ["boston-tobin","Boston · Maurice J. Tobin",[42.3571065,-71.074032],-1.4507436,[42.3570987,-71.0741195]],
  ["boston-walsh","Boston · David Ignatius Walsh",[42.3563225,-71.0740488],-0.172582,[42.35627519,-71.07405996]],
  ["boston-quincy","Boston · Josiah Quincy III",[42.3577865,-71.05939372],2.7424001,[42.3578524,-71.0593561]],
  ["boston-sarmiento","Boston · Domingo Faustino Sarmiento",[42.3500229,-71.0851359],-1.2198441,[42.3500058,-71.0851991]],
  ["boston-westland","Boston · Westland Gate",[42.3439386,-71.090391],1.7822457,[42.3439868,-71.0900872]],
  ["boston-garden-remembrance","Boston · Garden of Remembrance",[42.352711,-71.0708273],1.8863838,[42.35272,-71.07079]],
  ["boston-glover","Boston · John Glover",[42.3528479,-71.0746627],-1.2181394,[42.3528312,-71.0747241]]
];

// Existing sculpture views awaiting on-foot review. Keep these separate
// from the walked approaches above and retain the same artwork IDs.
outside.push(
  ["siam-walking","Phutthamonthon · Walking Buddha",[13.77686201,100.32125177],-1.61479633,[13.77684581,100.32087292]],
  ["siam-roi","Roi Et · Luangpho Yai",[16.06218224,103.65873205],-1.53779633,[16.0621898,103.6584938]],
  ["siam-glass","Wat Muang · Wihan Kaeo · Silver Buddha",[14.59329926,100.37993285],-1.42959,[14.59326781,100.37970339]],
  ["siam-lotus","Wat Muang · Lotus Ubosot",[14.59358627,100.38004796],1.31409,[14.59367026,100.38037982]],
  ["siam-wheel","Sala Keoku · Wheel of Life",[17.8872691,102.7834089],1.82560982,[17.88730532,102.78355503]],
  ["siam-naga","Sala Keoku · Buddha under the Seven-headed Naga",[17.886711,102.782305],-2.9525375,[17.8869,102.782267]],
  ["deccan-1413283934","Hyderabad · Buddha of Hussain Sagar",[17.41556221,78.47510587],-1.6557178,[17.4155702,78.4750075]],
);

const obelisco=authored.find(p=>p.artId==='buenos-aires-obelisco');
export const places=[
  {buildingId:'anaheim-disneyland',name:'Disneyland Park · Anaheim',
    searchTerms:'Disneyland Resort California Main Street USA entrance esplanade',
    loc:[33.80922,-117.91897],yaw:Math.PI,resume:true,view:{pitch:.08},outdoor:true,tier:0,status:'draft'},
  {buildingId:'tobihino',name:t('tour.nara','Nara Park · Tobihino deer'),
    searchTerms:'Japan Nara Park Tobihino deer feeding sika crackers shika senbei 奈良公園 飛火野 ciervos Japón',
    loc:meadow,yaw:0,resume:true,view:{pitch:.12},outdoor:true,tier:0,status:'draft'},
  {buildingId:'palmdropzone',name:t('tour.dubai','Dubai · Palm Dropzone skydiving'),
    searchTerms:'UAE Dubai Skydive sky diving skydiving parachute Palm Jumeirah freefall paracaidismo Dubái',
    loc:palm,yaw:-2.65,resume:true,view:{pitch:.12,palmTour:true},outdoor:true,tier:0,status:'draft'},
  ...authored.filter(p=>p.artId==='csula-golden-eagle').map(p=>({
    buildingId:p.artId,name:p.title,loc:p.loc,yaw:p.yaw,view:p.view,resume:true,
    searchTerms:'CSULA Cal State LA California State University Los Angeles',outdoor:true,status:'draft',tier:0
  })),
  ...(obelisco?[{buildingId:obelisco.artId,name:'Buenos Aires · Obelisco',loc:obelisco.loc,
    yaw:obelisco.yaw,view:obelisco.view,resume:true,outdoor:true,status:'draft',tier:0}]:[]),
  {buildingId:'ny-ground-zero',searchTerms:"Survivor Tree Callery pear árbol superviviente",name:t('atlas.groundZero','New York · Ground Zero · 9/11 Memorial'),
    loc:[40.711879,-74.013383],yaw:2.628,resume:true,view:{pitch:.18},outdoor:true,status:'draft',tier:0},
  {...machuPicchu,buildingId:machuPicchu.siteId,searchTerms:"Temple of the Sun June solstice solsticio junio",status:'draft',tier:0},
  {...bund,buildingId:bund.siteId,searchTerms:"Customs House clock tower Aduana",outdoor:true,status:'draft',tier:0},
  {...shibuya,buildingId:shibuya.siteId,searchTerms:"Hachiko Family Kitahara Ryutaro mural cerámica",outdoor:true,status:'draft',tier:0},
  {buildingId:'palm-beach-mar-a-lago',searchTerms:"Spanish tiles San Marco azulejos",name:'Palm Beach · Mar-a-Lago',loc:[26.676969,-80.036557],
    yaw:-1.81,resume:true,view:{pitch:-.055},outdoor:true,status:'draft',tier:0},
  // Use the campus building key for shared entrances. The room plan
  // keeps its museum ID, so both owners resolve to a single Popular row.
  {...uclouvain,
    searchTerms:'Université catholique de Louvain UCL Louvain-la-Neuve Ottignies Galerie Rue des Wallons Belgique Belgium Catholic University of Louvain',
    status:'draft',tier:0},
  ...interiors.map(([floorMapId,name,loc,yaw])=>({
    buildingId:floorMapId==='moore'?'cal-hmmb-south':floorMapId==='wallace-atrium'?'cal-vlsb-north':floorMapId,
    name,loc,yaw,resume:true,floorMapId,status:'draft',tier:0,
    ...(floorMapId==='cal-sather-north'?{view:{tower:true,pitch:-.045}}:
      ['denon','deep-time','moore','wallace-atrium'].includes(floorMapId)?{view:{gallery:floorMapId}}:{})
  })),
  ...outside.map(([buildingId,name,loc,yaw,art])=>({
    buildingId,name,loc,yaw,resume:true,view:{art},outdoor:true,status:'draft',tier:0
  }))
];

// Reuse authored pedestrian views and multilingual search terms. Preserve
// the dedicated routes above and exclude search-only works inside venues.
const listed=new Set(places.map(p=>p.buildingId));
const publicArt=new Set(artRoutes.map(row=>row[8]));
for(const p of authored){
  if(!publicArt.has(p.artId)||listed.has(p.artId)||!p.view?.art)continue;
  listed.add(p.artId);
  places.push({buildingId:p.artId,artId:p.artId,name:p.title||p.name,searchTerms:p.key,
    loc:p.loc,yaw:p.yaw,view:p.view,resume:true,outdoor:true,status:'draft',tier:0});
}

// These drafts cover the outdoor view only. Keep existing square route IDs
// so saved destinations and the Popular registry share the same approach.
const squares=new Set(squareViews);
const sights=new Set(popularSights);
for(const row of popularAreas){
  const [lat,lon,name,category,id,heading,tilt]=row;
  if(category!=='Sights'||(!id&&!squares.has(row))||
     !Number.isFinite(heading)||!Number.isFinite(tilt))continue;
  const buildingId=id||'route-'+lat+','+lon+'-'+fold(name).replaceAll(' ','-');
  if(listed.has(buildingId))continue;
  listed.add(buildingId);
  places.push({buildingId,name,category,subjectFirst:sights.has(row),loc:[lat,lon],
    yaw:(180-heading)*Math.PI/180,view:{pitch:(90-tilt)*Math.PI/180,streetView:true},
    resume:true,outdoor:true,status:'draft',tier:0});
}
