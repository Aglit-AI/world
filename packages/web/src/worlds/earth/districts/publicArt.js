import {handmade} from './handmade.js';
import {localize} from '../../../i18n.js';
import {credit,artTerms} from './artCredits.js';
import {gianniniWorks} from './gianniniArt.js';
import {anthonyWorks} from './anthonyArt.js';
import {wallDistance,forts,approachPath} from './mutianyuPath.js';
import {outdoorArt,attachedStops} from './outdoorArt.js';
import {collectArt} from '../../../journal/artCollection.js';
import {photographArt} from './artThumbnail.js';
import {G} from '../../../core.js';
import {benchPrompt} from '../benches.js';
import {DIALOGUES} from '../../dwamptopia/content/data.js';

// One record per work or series. Positions come from the mounted art,
// not a second list of map pins. Search tags stay out of display titles.
// Lazy campus landmark groups supply their own display and inspection points.
const campusArt=new Map();
let campusRevision=0;
export function registerCampusArt(group,id,points,owner=null){
  campusArt.set(id,points.map(([x,z,radius,viewBase])=>({...handmade,id,x,z,radius,group,viewBase,owner})));
  campusRevision++;
  group.addEventListener('removed',()=>{
    if(campusArt.get(id)?.[0]?.group===group){campusArt.delete(id);campusRevision++}
  });
}
import {summitWorks} from './summitSites.js';
import {andersonWorks} from './andersonWorks.js';
export const artworks={
  'berkeley-macchi-bears':{
    name:'Macchi Bears',place:'McLaughlin Hall, UC Berkeley',type:'sculpture',
    material:'Bronze',year:1987,yearEvent:'installation',anchor:[-80,-218.4],yaw:Math.PI+.30,
    pose:[[-1.21,1.69,-3.88],[0,.85,0],59],
    credits:[credit('schulte-beckum','sculptor','https://stories.lib.berkeley.edu/wp-content/uploads/2018/06/Bear_Walking_Tour.pdf#page=2')],
    tags:['Bechtel Hall','McLaughlin Hall','Engineering','John Macchi','bears'],
    hint:'Find the two low stone pedestals beside the clipped hedge.',
    fact:'Edmund Schulte Beckum sculpted these bears in 1915. Berkeley installed the pair in 1987 as a gift from John Macchi and had them recast in 2001.',
    source:'https://stories.lib.berkeley.edu/wp-content/uploads/2018/06/Bear_Walking_Tour.pdf#page=2',status:'draft',trainingEligible:false
  },
  'berkeley-anthony-pelican':{
    name:'The Pelican',place:'Anthony Hall, UC Berkeley',artist:'Frances Rich',type:'sculpture',
    material:'Bronze',year:1958,yearEvent:'dedication',anchor:[-25.8,162.6],yaw:.35,
    pose:[[1.65,1.4,3.8],[0,.93,0],47],
    credits:[credit('frances-rich','sculptor','https://www.si.edu/object/siris_ari_334253')],
    tags:['California Pelican','bronze','bird','Anthony Hall','Eshleman Road'],
    hint:'Look beside the south entrance to Anthony Hall.',
    fact:'Follow the tips of the outstretched wings back toward the long bill. Frances Rich’s bronze bird was dedicated in May 1958. Look up at the columns to find other pelicans cast in concrete.',
    source:'https://www.si.edu/object/siris_ari_334253',status:'draft',trainingEligible:false
  },
  'berkeley-creek-grizzly':{
    name:'Grizzly Bear',place:'Strawberry Creek, UC Berkeley',type:'sculpture',material:'Granite',
    anchor:[-242.3,234],yaw:-.35,pose:[[2.45,1.43,2.4],[0,.72,0],42],
    artist:'Raymond Puccinelli',year:1955,yearEvent:'installation',
    credits:[credit('raymond-puccinelli','sculptor','https://www.si.edu/object/siris_ari_336801')],
    tags:['Cal','Alumni House','Strawberry Creek','bear','O.J. Woodward II'],
    hint:'Follow the creek path opposite the Cal Band headquarters.',
    fact:'Look under the paws. Raymond Puccinelli carved the bear and its narrow footplate from the same granite. The much larger rock underneath is a separate base. O. J. Woodward II gave the bear to Berkeley in 1955.',
    source:'https://stories.lib.berkeley.edu/wp-content/uploads/2018/06/Bear_Walking_Tour.pdf#page=2',
    status:'draft',trainingEligible:false
  },
  'berkeley-football-players':{
    name:'The Football Players',place:'Grinnell Pathway, UC Berkeley',type:'sculpture',material:'Bronze and stone',
    anchor:[-429.8,144.1],yaw:.27,pose:[[-1.2,1.61,5.6],[0,2.42,0],52],
    artist:'Douglas Tilden',credits:[credit('douglas-tilden','sculptor','https://www.si.edu/object/siris_ari_22347')],
    tags:['Cal','football','athletes','rugby','Valley Life Sciences Building','Grinnell Pathway'],
    hint:'Look across the path from the creek south of Valley Life Sciences.',
    fact:'The standing player still has the ball tucked under his right arm. Follow his left hand down to the shoulder of the teammate bandaging his leg. Douglas Tilden chose a pause in play to show how the two players support each other.',
    source:'https://www.si.edu/object/siris_ari_22347',status:'draft',trainingEligible:false
  },
  ...andersonWorks,
  ...summitWorks,
  'everest-ochre':{
    name:'Above the Clouds',place:'Mount Everest',type:'sculpture',credits:[],
    hint:'Look for an ochre hood on the snowy ridge.',
    fact:'Snow softens the outline of an ochre jacket. This fictional figure honours climbers who died on Everest.',
    center:[27.98510,86.92521],view:[27.98507,86.92521],pitch:-.18,
    pose:[[.35,1.95,2.45],[0,.31,0],46],trainingEligible:false
  },
  'everest-pack':{
    name:'The Last Pack',place:'Mount Everest',type:'sculpture',credits:[],
    hint:'Look for a pack above a red jacket near the South Col.',
    fact:'A pack rises above the snow. This fictional memorial recalls those who never returned from Everest.',
    center:[27.97818,86.92962],view:[27.97815,86.92962],pitch:-.18,
    pose:[[-.65,2.1,2.36],[0,.31,0],46],trainingEligible:false
  },
  'seoul-geunjeongjeon-dapdo':{
    name:'Phoenix Relief at Geunjeongjeon',place:'Gyeongbokgung Palace, Seoul',type:'relief',
    material:'Carved stone',credits:[],
    mapAliases:['근정전 답도','경복궁 근정전 봉황','Geunjeongjeon Dapdo'],
    tags:['Joseon','Seoul','Gyeongbokgung','bonghwang','phoenix','서울','봉황'],
    hint:'Stand in the courtyard facing the center of the lower stairs.',
    fact:'Follow the sweep of a wing around the scalloped border. Two phoenixes turn among clouds on the dapdo, the carved stone path between the stairs. At the palace, their appearance expressed the hope that the king would govern wisely.',
    source:'https://kh.or.kr/brd/board/741/L/menu/740?bbIdx=111410&brdType=R&searchField=&searchText=&thisPage=1',
    pose:[[-.05,2.22,1.28],[0,.601,0],49]
  },
  'pyongyang-liberation-tower':{
    name:'Liberation Tower',place:'Moran Hill, Pyongyang',type:'monument',
    material:'Granite',
    mapAliases:['해방탑','Haebangtap','Monument to the Soviet Army'],
    tags:['Moranbong','Pyongyang','평양','Korea','memorial'],credits:[],
    hint:'Look up from the south side of the terrace.',
    fact:'The red star crowns a memorial to Soviet soldiers who died in the fighting against Japan in 1945. The monument stands on Moran Hill.',
    source:'https://koryogroup.com/travel-guide/liberation-tower-north-korea-travel-guide',
    pose:[[-5,3.2,43],[0,19,0],51]
  },
  'pyongyang-chollima':{
    name:'Chollima Statue',place:'Mansu Hill, Pyongyang',type:'sculpture',
    year:1961,yearEvent:'unveiling',material:'Bronze and granite',
    mapAliases:['천리마동상','Chollima Monument'],
    tags:['Mansudae','Mansu Hill','Pyongyang','평양','winged horse','천리마'],
    credits:[credit('mansudae-art-studio','studio','https://koryogroup.com/travel-guide/north-korea-guide-chollima-statue')],
    hint:'Look up from the broad path southeast of the monument.',
    fact:'Two riders travel on the winged horse. One holds a letter aloft and the other carries a sheaf of rice. The bronze group stands 14 metres tall above the granite pedestal.',
    source:'https://koryogroup.com/travel-guide/north-korea-guide-chollima-statue',
    pose:[[34,4,69],[0,28,0],48]
  },
  'pyongyang-mansudae':{
    name:'Mansudae Grand Monument',place:'Mansu Hill, Pyongyang',type:'monument',
    mapAliases:['만수대대기념비','Mansu Hill Grand Monument'],
    tags:['Mansu Hill','Pyongyang','평양','만수대','Korean Revolution Museum','Mount Paektu'],
    material:'Bronze',credits:[],
    hint:'Stand on the open approach in front of the pair.',
    fact:'The mountain scene behind the two statues depicts Mount Paektu. When taking a photograph, stand in front and include both figures in full, from head to foot.',
    source:'https://www.uritours.com/sights/mansudae-grand-monument/',
    pose:[[68,4,17],[-1.8,17,1.4],38]
  },
  // JR Central documents the two objects as seen facing the gate.
  // https://souda-kyoto.jp/blog/00514.html
  'taihedian-sundial':{
    name:'Equatorial sundial at the Hall of Supreme Harmony',type:'sundial',
    place:'Palace Museum, Beijing',material:'Carved stone and metal',credits:[],
    tags:['Taihedian','Forbidden City','Beijing','gnomon','equatorial dial','日晷','太和殿'],
    mapAliases:['太和殿日晷','赤道式日晷','Taihe Dian sundial'],
    hint:'Climb the eastern flight and turn right on the upper terrace.',
    fact:'Look beneath the tilted disc. The lines continue on its underside. Between the autumn and spring equinoxes, sunlight falls on that lower face. The pin points along Earth’s axis, so the same instrument tells time through both halves of the year.',
    source:'https://www.dpm.org.cn/gears/talk/206593.html',
    pose:[[-2.45,2.24,3.75],[0,1.74,0],51],status:'draft',trainingEligible:false
  },
  'shibuya-hachiko':{
    name:'Hachikō Memorial Statue',place:'Hachikō Square, Shibuya, Tokyo',type:'sculpture',
    material:'Bronze and granite',year:1948,height:2.356,
    tags:['Akita','Shibuya Station','Hachi','忠犬ハチ公像','渋谷駅','安藤士'],
    mapAliases:['Hachiko','Estatua de Hachikō','忠犬ハチ公'],
    credits:[credit('takeshi-ando','sculptor','https://www.lib.city.shibuya.tokyo.jp/shibuya/about-shibuya/hachiko/')],
    hint:'From the scramble crossing, walk south into the plaza. Look for the bronze dog facing the station.',
    fact:'Look at the ears. One stands upright and the other folds forward. Takeshi Andō made this bronze in 1948, replacing the statue his father Teru had made while Hachikō was still alive.',
    source:'https://www.lib.city.shibuya.tokyo.jp/shibuya/about-shibuya/hachiko/',
    pose:[[3.12,1.56,.52],[0,1.08,0],59],status:'draft',trainingEligible:false
  },
  'miyamasu-kobayashi':{
    name:'Kobayashi portrait relief',place:'Miyamasu Mitake Shrine, Shibuya, Tokyo',type:'monument',
    material:'Stone and relief panel',tags:['Miyamasuzaka','Shibuya','Tokyo','小林總一郎の碑','宮益町'],
    credits:[credit('miyamasu-kobayashi-subject','subject','https://note.com/shibuyasampo/n/n6c94d74afdf8')],
    hint:'Take the narrow path to the left of the worship hall and look for the portrait.',
    fact:'The rims of his glasses stand out against the pale relief. The inscription below honors 小林總一郎, who led the neighborhood association and helped rebuild this shrine after the war.',
    source:'https://note.com/shibuyasampo/n/n6c94d74afdf8',
    pose:[[1.346,1.496,-.374],[0,1.293,0],71],status:'draft',trainingEligible:false
  },
  'miyamasu-1906':{
    name:'Miyamasu war memorial',place:'Miyamasu Mitake Shrine, Shibuya, Tokyo',type:'monument',
    material:'Granite and stone',credits:[],tags:['Russo-Japanese War','Shibuya','1906','明治三十七八年','戰役紀念','戦役記念','日露戦争'],
    mapAliases:['戦役記念','明治三十七八年戰役紀念','Miyamasu memorial stones'],
    hint:'Follow the pebble strip beside the worship hall to the pointed granite stone.',
    fact:'The shell carved from granite stands 81 centimeters tall. The short post to its left dates the memorial to September 1906. The three panels on the right name the fallen, other participants in the Russo-Japanese War and donors.',
    source:'https://tokyowanyosai.com/sub/ibutu/sekihi/kinen-166.html',
    pose:[[1.355,1.355,-.578],[-.063,1.255,-.255],80],status:'draft',trainingEligible:false
  },
  'miyamasu-udagawa':{
    name:'Udagawa’s moon verse stone',place:'Miyamasu Mitake Shrine, Shibuya, Tokyo',type:'monument',
    material:'Carved stone',tags:['Miyamasuzaka','moon','haiku','Shibuya','宇田川麗哉句碑','名月','御嶽能苑'],
    credits:[credit('miyamasu-udagawa-poet','poet','https://note.com/shibuyasampo/n/n6c94d74afdf8')],
    hint:'Look for a broad, rough stone just before the picket gate at the end of the west path.',
    fact:'Follow the vertical lines down the uneven face of the rock. The poem opens with 名月, the harvest moon. The poet 宇田川麗哉 signed it low on the left.',
    source:'https://note.com/shibuyasampo/n/n6c94d74afdf8',
    pose:[[1.362,1.313,-.308],[0,1.154,0],65],status:'draft',trainingEligible:false
  },
  'miyamasu-basho-stone':{
    name:'Bashō’s Fuji verse stone',place:'Miyamasu Mitake Shrine, Shibuya, Tokyo',type:'monument',
    material:'Stone',tags:['haiku','Miyamasuzaka','Mount Fuji','1811','富士墳','宮益御嶽神社','芭蕉句碑'],
    mapAliases:['宮益御嶽神社 芭蕉句碑','芭蕉の句碑','Matsuo Basho haiku stone','Fuji haiku'],
    credits:[credit('matsuo-basho','poet','https://www.city.shibuya.tokyo.jp/bunka/bunkazai/bunkazai/bunkajin.html')],
    hint:'Look behind the low shrubs between the Fudō hall and the shrine counter.',
    fact:'Look for 不二 near the foot of the left column. Bashō uses those characters to write Fuji in a verse about seeing the mountain in the fifth month. The date on the back places the stone in 1811.',
    source:'https://geo.d51498.com/urawa0328/tokyo/mitake.html',
    pose:[[1.33,1.297,-.135],[0,1.096,0],58],status:'draft',trainingEligible:false
  },
  'miyamasu-meiji-marker':{
    name:'Emperor Meiji’s rest stop at Mitake Shrine',place:'Shibuya, Tokyo',type:'monument',
    material:'Stone',credits:[],tags:['Miyamasuzaka','Tokyo','Shibuya','Komaba','1870','宮益御嶽神社','明治天皇'],
    mapAliases:['明治天皇御嶽神社御小休所阯','明治天皇 御嶽神社御小休所阯','Meiji rest stop','宮益御嶽神社の石碑'],
    hint:'At the top of the shrine steps, look past the purification basin toward the tree with a wooden prop.',
    fact:'Read the inscription from the top down. The three characters 御小休 mark a short rest. In 1870 Emperor Meiji stopped at this shrine on his way from the palace to a military review at Komaba.',
    source:'https://jinjamemo.com/archives/miyamasumitakejinja.html',
    pose:[[1.91,1.52,-.94],[0,1.51,0],67],status:'draft',trainingEligible:false
  },
  'miyamasu-mitake-wolves':{
    name:'Wolf guardians of Miyamasu Mitake Shrine',place:'Shibuya, Tokyo',type:'sculpture',material:'Bronze',
    tags:['Japanese wolves','Shibuya','Miyamasuzaka','Tokyo','Ookami','宮益御嶽神社','日本狼','狛犬'],
    mapAliases:['Mitake Shrine wolves','Lobos de Shibuya','渋谷 宮益御嶽神社 狛狼'],
    credits:[credit('miyamasu-tada','sculptor','https://shibuyamiyamasu.jp/?page_id=396')],
    hint:'Climb the steps from Miyamasuzaka and follow the paving past the purification basin.',
    fact:'Face the offering box and look at the wolves’ mouths. The one on the right bares its teeth, while the one on the left keeps its jaws closed. 多田端穂 modeled these bronzes on the shrine’s older stone wolves, now kept in the shrine office.',
    source:'https://shibuyamiyamasu.jp/?page_id=396',
    pose:[[1.24,1.57,5.21],[0,.93,0],64],status:'draft',trainingEligible:false
  },
  'kyoto-romon-foxes':{
    name:'Foxes of the Rōmon Gate',place:'Fushimi Inari Taisha, Kyoto',type:'sculpture',
    secondCenter:[34.96708961,135.77258560],
    tags:['kitsune','foxes','Romon','Fushimi Inari','Kyoto','key','jewel','楼門','狐'],
    mapAliases:['Foxes of the Romon Gate','伏見稲荷大社 楼門の狐'],
    hint:'Look up from the steps on the west side of the Rōmon Gate.',
    fact:'Look at what the two foxes carry in their mouths. Facing the gate, you’ll see a key on the left and a jewel on the right. At Fushimi Inari, the foxes represent the unseen messengers of Inari Ōkami.',
    source:'https://inari.jp/en/faq/',
    pose:[[-9.68,.58,4.86],[.295,1.35,4.15],57]
  },
  'berkeley-lower-sproul-bear':{
    name:'Golden Bear',place:'Lower Sproul Plaza, UC Berkeley',type:'sculpture',
    material:'Gilded bronze',year:1980,unplaced:true,mapAliases:[],
    tags:['Lower Sproul','Class of 1929','ASUC'],
    credits:[credit('tom-hardy','sculptor','https://stories.lib.berkeley.edu/wp-content/uploads/2018/06/Bear_Walking_Tour.pdf#page=2')],
    fact:'The Class of 1929 gave Berkeley this bear. Its outline inspired the Student Union logo.',
    source:'https://studentunion.berkeley.edu/wp-content/uploads/2014/11/brand_book_web.pdf#page=28'
  },
  // Building and creator confirmed. Do not emit a visit pin or a
  // collectible until the actual wall and visitor station are located.
  'berkeley-mlk-black-lives':{
    name:'The Black Lives Mural',place:'MLK Student Union, UC Berkeley',type:'mural',
    tags:['MLK Student Union','Creative Lab','Black Lives Mural'],mapAliases:[],unplaced:true,
    credits:[credit('noelle-nunez','designer','https://studentunion.berkeley.edu/black-excellence/')],
    fact:'Noelle Nunez of the Creative Lab included Maya Angelou, Malcolm X and Martin Luther King Jr. in this work.',
    source:'https://studentunion.berkeley.edu/black-excellence/'
  },
  'berkeley-durant-lions':{
    name:'Durant Hall guardian lions',place:'UC Berkeley',material:'Stone',type:'sculpture',
    tags:['statues','guardian lions','Durant Hall','Old Art Gallery','Albert Bender'],
    credits:[credit('albert-bender','donor','https://annharlow.com/about-albert-bender/')],
    hint:'Look on either side of the entrance to Durant Hall.',
    fact:'These stone lions were a gift from Albert Bender. Long before they took up their posts at Durant Hall, the pair greeted visitors to Berkeley’s old art gallery.',
    source:'https://annharlow.com/about-albert-bender/'
  },
  ...outdoorArt,...gianniniWorks,...anthonyWorks,
  'berkeley-sather-reliefs':{
    name:'Sather Gate reliefs',artist:'Melvin Earl Cummings',material:'Marble',
    place:'UC Berkeley',type:'relief',tags:['sculpture','statue','carving','Sproul','panels','architecture'],
    credits:[credit('melvin-earl-cummings','sculptor')],
    hint:'Look up as you pass through Sather Gate.',
    fact:'Melvin Earl Cummings carved eight fields of study into the marble of Sather Gate. One of the figures facing Sproul Plaza represents electricity. Can you pick her out?',
    source:'https://www.si.edu/object/sather-gate-sculpture%3Asiris_ari_336805'
  },
  'berkeley-ludwig':{
    name:"Ludwig's Fountain",place:'Upper Sproul Plaza, UC Berkeley',type:'fountain',
    tags:['Ludwig','water','campus canine','dog','plaque'],
    credits:[credit('lawrence-halprin','plaza designer','https://newsarchive.berkeley.edu/news/media/releases/2004/02/18_SPren.shtml')],
    hint:'Visit the fountain in Upper Sproul Plaza.',
    fact:'Lawrence Halprin designed Sproul Plaza. A dog named Ludwig gave the fountain its name by wading in and waiting for a passing student to toss him a tennis ball.',
    source:'https://www.berkeley.edu/map/ludwigs-fountain/'
  },
  'sf-pierpoint-ichiren':{
    name:'Ichiren-Bozu',artist:'Masako Miki',year:2020,material:'Painted bronze',
    place:'Pierpoint Lane, San Francisco',type:'sculpture',tags:['blue','statue','OpenAI','prayer beads','1455 Third','Mission Bay'],
    credits:[credit('masako-miki','sculptor')],
    hint:'Follow Pierpoint Lane through Mission Bay.',
    fact:'Masako Miki imagined a string of prayer beads coming to life. Cast in bronze and painted blue, the beads lean against each other as if they’ve just learned to stand.',
    source:'https://jessicasilvermangallery.com/wp-content/uploads/2024/07/2021-November_Miki_Art-Plugged.pdf#page=6'
  },
  'sf-pierpoint-orbital':{
    name:'Orbital',artist:'FUTUREFORMS',material:'Stainless steel and aluminum',
    place:'Pierpoint Lane, San Francisco',type:'sculpture',tags:['public art','spiral','Mission Bay','pavilion'],
    year:2021,
    credits:[credit('futureforms','studio')],
    hint:'Walk to the garden at the east end of Pierpoint Lane.',
    fact:'FUTUREFORMS gave this garden pavilion three legs that coil toward the sky. Outside, the steel folds like origami. Step under the canopy and the folds give way to color.',
    source:'https://www.futureforms.us/orbital'
  },
  'ucla-black-experience':{
    name:'The Black Experience',year:1970,artist:'Marian Brown, Neville Garrick, Andrea Hill, Jane Staulz, Joanne Stewart, Michael Taylor and Helen Singleton',
    type:'mural',material:'Paint',place:'Ackerman Union · First floor · UCLA',
    source:'https://newsroom.ucla.edu/stories/the-black-experience-reexperienced',
    reference:'https://newsroom.ucla.edu/stories/ucla-s-black-experience-mural-restoration-now-complete',
    credits:["marian-brown","neville-garrick","andrea-hill","jane-staulz","joanne-stewart","michael-taylor","helen-singleton"].map(id=>
      credit(id,'painter','https://newsroom.ucla.edu/stories/the-black-experience-reexperienced')),
    tags:['UCLA','Westwood','Ackerman Union','Los Angeles','Panda Express','Afrikan Student Union','mural','portrait','retrato'],
    width:8.2296,height:3.048,depth:.08,radius:4.115,clearance:0,inspectionFootprint:[8.2296,.08,0],
    pose:[[0,1.73,5.62],[0,1.76,0],52],
    hint:'Look beside Panda Express on the first floor of Ackerman Union.',
    fact:'Look closely at the round glasses. Each lens holds a seated figure. The seven UCLA students who painted this mural in 1970 included themselves among its eight portraits. A wall hid the work in 1992. The Afrikan Student Union helped bring it back into view.',
    status:'draft',trainingEligible:false
  },
  'ucla-baca-tierra':{
    name:'La Memoria de la Tierra: UCLA',artist:'Judith F. Baca',year:2022,
    type:'mural',material:'Mineral pigments fused into glass',place:'Wescom Student Terrace · Ackerman Union, UCLA',
    source:'https://www.asucla.ucla.edu/art-around-the-union',
    reference:'https://newsroom.ucla.edu/stories/judy-baca-mural-unveiled',
    credits:[credit('judith-baca','painter','https://newsroom.ucla.edu/stories/judy-baca-mural-unveiled'),
      credit('sparc-digital-mural-lab','studio','https://www.asucla.ucla.edu/art-around-the-union')],
    tags:['UCLA','Westwood','Ackerman Union','Los Angeles','Wescom','Toypurina','Angela Davis','Dolores Huerta','Tongva','glass','vidrio'],
    width:24.1344,height:2.94,depth:.1,radius:12.07,clearance:0,
    inspectionFootprint:[24.1344,.1,0],pose:[[0,1.92,-5.4],[0,1.52,0],47],
    hint:'Walk onto the student terrace on the north side of Ackerman Union.',
    fact:'Look for the pale outline of Royce Hall on the hills at the left. Judy Baca placed it in a landscape that predates the campus. In the middle panel, Toypurina looks out between Angela Davis and Dolores Huerta. The three glass panels were unveiled in 2022.',
    status:'draft',trainingEligible:false
  },
  // Descriptive label from Siegel's two 2015 photographs. Do not infer
  // authorship, title or casting date from the adjacent library.
  'stanford-lathrop-lasuen':{
    name:'Sculpture by Lathrop Library',type:'sculpture',place:'Lasuen Mall · Stanford University',
    source:'https://web.stanford.edu/~siegelr/stanford/lathrop.html',
    reference:'https://web.stanford.edu/class/engr110/2019/jpg/LathropFront4.jpg',
    credits:[],tags:['Stanford','Lasuen Mall','East Asia Library','Lathrop','courtyard','escultura'],
    width:1.45,height:3.6,depth:2.3,radius:1.6,clearance:0,
    pose:[[-6.6,1.96,2.02],[0,1.65,0],48],
    hint:'Look for two dark uprights on a round base near the steps from Lasuen Mall.',
    fact:'From the mall the two uprights seem to hold up a single block. Walk toward the steps and look back. The top folds over a narrow gap, and a deep seam runs down one leg almost to the base.',
    status:'draft',trainingEligible:false
  },
  'stanford-sima':{
    name:'SIMA',artist:'Yulia Pinkusevich',year:2015,type:'sculptural seating',
    place:'McMurtry Building courtyard · Stanford University',material:'Second-growth redwood',
    source:'https://yuliapink.com/sima',reference:'https://gizmosf.com/redwood-sculpture-stanford-fabrication-public-art/',
    credits:[credit('yulia-pinkusevich','sculptor','https://yuliapink.com/sima'),
      credit('sam-cuttriss','collaborator','https://yuliapink.com/sima'),
      credit('gizmo-art-production','fabricator','https://yuliapink.com/sima')],
    tags:['Stanford','Roth Way','McMurtry','redwood','sculpture','bench','banco','secuoya'],
    width:4.572,height:1.8288,depth:2.7432,radius:2.29,clearance:0,
    inspectionFootprint:[4.572,2.7432,-.25846],pose:[[-1.53,1.87,5.78],[0,.83,0],46],
    hint:'Look beneath the opening in the ceiling of the McMurtry courtyard.',
    fact:'Walk around the redwood ridge. A low seat folds into a backrest and another curves into a lounger. Yulia Pinkusevich drew on sandstone formations to make room for a dozen people to sit together.',
    status:'draft',trainingEligible:false
  },
  'ucla-powell-owl':{
    name:'Owl of Wisdom',place:'Powell Library · UCLA',type:'architectural relief',material:'Carved stone',
    tags:['Los Angeles','Westwood','Dickson Plaza','UCLA','Powell Library','owl','tympanum','God of Light','God of Learning'],
    credits:[],hint:'Face Powell Library from the court and look above the north doors.',
    fact:'Follow the two kneeling figures’ hands toward the owl. One offers a lamp and the other a book. UCLA’s architectural guide calls them the gods of Light and Learning. Above the owl, a little sun rises inside an arch that echoes the doorway around you.',
    source:'https://static.library.ucla.edu/craftassetsprod/documents/PowellArchitecture.pdf#page=2',
    pose:[[0,2.32,-5.15],[0,5.88,0],41],radius:1.54,clearance:0,
    inspectionFootprint:[3.08,.2,0],status:'draft',trainingEligible:false
  },
  'stanford-memorial-mosaic':{
    name:'Memorial Church mosaic',artist:'Salviati & Co.',place:'Main Quad, Stanford',type:'mosaic',
    tags:['church','facade','Venice','Paoletti'],
    material:'Glass mosaic',
    credits:[credit('antonio-paoletti','designer'),credit('salviati','mosaic workshop'),credit('lorenzo-zampato','mosaicist')],
    hint:'Face the church across Stanford’s Main Quad.',
    fact:'Antonio Paoletti painted the scene in watercolor. In Venice, the mosaic artists of Salviati & Co. chose from thousands of shades of tile to give his brushstrokes a life in glass.',
    source:'https://orsl.stanford.edu/memorial-church-history'
  },
  'berkeley-glade-seals':{
    name:'Memorial Glade seals',place:'UC Berkeley',type:'seal',tags:['campus','university','4.0','tradition','Doe Library'],
    credits:[credit('tiffany','seal designer','https://brand.berkeley.edu/visual-identity/icons-secondary-marks/'),credit('war-classes','donor')],
    hint:'Check the paving around Memorial Glade.',
    fact:'The design goes back to a seal Tiffany & Co. made for the university in 1895. Students say one step on it can cost you a perfect GPA. Watch how many feet take the long way around.',
    source:'https://inspire.berkeley.edu/p/promise-may-2018/150-years-light/'
  }
};

for(const [id,[,center,view,pitch]] of Object.entries(attachedStops)){
  Object.assign(artworks[id],{center,view,pitch});
}

// A fixed in-world sightline per work. Eye, subject, and vertical field
// of view are relative to the mounted sculpture in local metres. Reserve
// the lower quarter for the regular dialogue, leaving movement untouched.
const views={
  'berkeley-campanile':[[-97,42,42],[0,49.5,0],74],
  'berkeley-1877-sundial':[[.68,2.14,1.17],[0,1.03,0],52],
  'berkeley-monmouth':[[-2.22,0.2,-7.59],[0,0.16,0],46],
  'berkeley-mitchell':[[-1.26,1.37,-2.51],[0,0.925,0],52],
  'berkeley-glade-seals':[[.35,3.25,1.4],[0,0,0],44],
  'berkeley-ludwig':[[2.4,5.8,5.2],[-.83,.65,-4.86],55],
  'berkeley-sather-reliefs':[[1,2.5,5.8],[0,2.3,0],53],
  'berkeley-giannini-harvest':[[11,10,-4],[-6.4,12.3,2.9],43],
  'berkeley-pelican-capitals':[[-5.7,2.5,1.7],[.65,3.2,0],47],
  'berkeley-durant-lions':[[1.9,1.85,4.3],[0,1.2,0],46],
  'sf-pierpoint-ichiren':[[5.1,2.8,6.9],[0,2.9,0],51],
  'sf-pierpoint-orbital':[[7,4.2,9],[0,2.55,0],55],
  'stanford-memorial-mosaic':[[6,10,-16],[-2.3,12,5],49],
  // The six reflected rings complete Beasley's composition. Sight along
  // the axis of the mining building and leave the lower pool above the text.
  'berkeley-rondo-ii':[[3.55,2.85,10.55],[0,1,0],58],
  'ny-liberty':[[47,63,53],[0,71,0],59],
  'beijing-mutianyu-14':[[22,20,32],[-8,7,1],45],
  'giza-khufu':[[164,35,-260],[0,62,0],47],
  'giza-khafre':[[-164,40,-250],[0,62,0],47],
  'giza-menkaure':[[75,18,-118],[0,28,0],47],
  'chicago-cloud-gate':[[-18,3.6,8],[0,4.8,0],46],
  'paris-triomphe':[[62,12,26],[0,24,0],56],
  'paris-eiffel':[[202,125,146],[0,149,0],84],
  'tokyo-tower':[[176,126,160],[0,155,0],86],
  'dc-washington':[[152,65,58],[0,80,0],74],
  'buenos-aires-obelisco':[[17,28,61],[0,32,0],74]
};
export function artGuide(origin,frame,roads,seals,ground){
  let inspection;
  function view(aspect){
    if(!inspection||!G.dialogue.active||G.dialogue.id!=='world_artwork')return;
    const {x,z,id}=inspection,pose=views[id]||inspection.work?.pose||artworks[id]?.pose;
    if(!pose||!Number.isFinite(aspect))return;
    // A pool is level even where the surrounding survey slopes.
    const y=origin.y+(inspection.viewBase??ground(x,z));
    if(!Number.isFinite(y))return;
    const [[a,b,c],[u,v,w],fov]=pose;
    // Slender works can fit a phone at the original eye. Backing up can
    // put the lens inside the wall or embankment behind a narrow path.
    const framing=inspection.work?.fixedPortraitEye?1:Math.max(1,Math.min(1.65,.98/aspect));
    const tangent=Math.tan(fov*Math.PI/360);
    // Pulling back along a rising sightline can put the camera under the
    // plaza. Keep a metre above the base (or the authored low angle)
    // and take the rest of the extra portrait width from the lens.
    const k=framing>1&&v>b?Math.min(framing,1+Math.max(0,b-1)/(v-b)):framing;
    const lens=k<framing?Math.atan(tangent*framing/k)*360/Math.PI:fov;
    const dip=Math.hypot(a-u,b-v,c-w)*tangent*(aspect<.85?.31:.24)*framing;
    const X=origin.x+x,Z=origin.z+z;
    return [lens,X+u+(a-u)*k,y+v+(b-v)*k,Z+w+(c-w)*k,X+u,y+v-dip,Z+w];
  }
  // Cloud Gate and Millennium Hall overlap in plan. Compare feet with
  // the mounted upper surface, including its own steps and ramps. The
  // ordinary ground sampler follows visitors down to the dining floor.
  function belowGrainger(q){
    if(q?.id!=='chicago-cloud-gate')return false;
    const p=G.player.pos;
    const deck=q.group?.userData.graingerWalk?.(p.x-origin.x,p.z-origin.z);
    return deck!=null&&p.y-origin.y<deck-.35;
  }
  let dialStation;
  let hillStations,dapdoStation,foxStation,seen=-1,points=[],version=-1,home,last=-Infinity,selected;
  const item={kind:'artwork',prompt:'Examine',enabled:false,auto:false,radius:1,use(){
    if(!selected||(selected.group&&(!selected.group.visible||!selected.group.parent?.visible))||!item.enabled||G.mode!=='play'||G.uiHold||G.dialogue.active)return false;
    if(belowGrainger(selected)){hide();return false}
    const {id}=selected;
    const work=selected.work||artworks[id];
    const label=localize('art',id,work,['title','name','fact']);
    const indoorView=selected.indoorArtwork===true||selected.group?.userData?.indoorArtwork===true;
    DIALOGUES.world_artwork={lines:[[label.title||label.name,label.fact]],indoorView};
    if(!G.sys.quests.startDialogue('world_artwork'))return false;
    inspection=selected.anchor||selected;
    if(id==='siam-muang'&&inspection.group?.userData.muangDeck)
      inspection={...inspection,viewBase:inspection.group.userData.muangDeck.base};
    if(inspection.wall){
      // Never fly the camera to an unloaded section hundreds of metres
      // away. Frame the closest structure, or the current rampart.
      const u=selected.x-inspection.x,v=selected.z-inspection.z;
      let a=u,b=v,best=52;
      for(const [cx,cz] of forts){
        const d=Math.hypot(u-cx,v-cz);
        if(d<best){a=cx;b=cz;best=d}
      }
      // The pedestrian apron has its own view up the gate steps.
      if(Math.hypot(selected.x-inspection.view[0],selected.z-inspection.view[1])<6){
        [a,b]=approachPath[0];
      }
      inspection={...inspection,x:inspection.x+a,z:inspection.z+b};
    }
    // Local furnishings share the inspection camera, never a collection ID.
    if(inspection.detailOnly)return true;
    collectArt(id, work, ready => photographArt(G.sys.real, view, G.three.camera, ready));
    return true;
  }};
  function refresh(){
    if(dialStation===frame.taiheDial&&hillStations===frame.mansuArt&&version===(roads.artGeneration??roads.generation)&&home===frame.home&&seen===campusRevision&&foxStation===frame.romonFoxes&&dapdoStation===frame.seoulDapdo)return;
    seen=campusRevision;
    version=roads.artGeneration??roads.generation;home=frame.home;
    // A long wall may occupy several streamed cells. The journal,
    // nearby guides, camera and prompt still refer to one installation.
    let ridge=false;
    points=roads.artPoints().flatMap(q=>q.otherWorks?.length?
      [q,...q.otherWorks.map(work=>({...handmade,...work,group:q.group}))]:[q]).filter(q=>{
      if(q.wall){
        if(ridge||!q.group?.parent?.visible||!q.group.visible)return false;
        ridge=true;
      }
      return q.work||artworks[q.id];
    });
    hillStations=frame.mansuArt;
    for(const station of hillStations||[]){
      if(artworks[station.id])points.push({...station,...handmade});
    }
    dialStation=frame.taiheDial;
    if(dialStation)points.push({...dialStation,...handmade,terraceDial:true});
    dapdoStation=frame.seoulDapdo;
    if(dapdoStation&&artworks[dapdoStation.id])points.push({...dapdoStation,...handmade});
    foxStation=frame.romonFoxes;
    if(foxStation&&artworks[foxStation.id])points.push({...foxStation,...handmade});
    for(const group of campusArt.values())for(const point of group){
      if(point.owner){
        if(point.owner===frame)points.push(point);
        continue;
      }
      if(!home)continue;
      const work=artworks[point.id];
      // Offer the same action at the pedestrian overlook as at the base.
      if(work?.view&&group.length===1){
        const [lat,lon]=Array.isArray(work.view)?work.view:[];
        if(Number.isFinite(lat)&&Number.isFinite(lon)){
          points.push({...point,view:frame.position(lat,lon)});
          continue;
        }
        console.warn('[map] Using local position for invalid artwork view',point.id);
      }
      points.push(point);
    }
    if(home&&seals)for(const [x,z] of seals.centers)points.push({...handmade,id:'berkeley-glade-seals',x,z,radius:1});
  }
  function hide(){
    item.enabled=false;selected=null;
    if(G.focus===item)G.focus=null;
  }
  function follow(x,z,inside,indoorArt=null,exhibit=null){
    const p=G.player;
    if((inside&&!indoorArt&&!exhibit)||G.mode!=='play'||(!p.grounded&&!p.ride)||p.deck||p.seat||p.climb?.on||p.action){hide();return}
    const now=performance.now();
    // Clear a previous upper selection even between proximity scans.
    if(belowGrainger(selected))hide();
    if(dialStation===frame.taiheDial&&now-last<150&&version===(roads.artGeneration??roads.generation)&&home===frame.home&&seen===campusRevision&&foxStation===frame.romonFoxes&&dapdoStation===frame.seoulDapdo)return;
    last=now;refresh();
    // An exhibit belongs to the currently mounted room. Its anchor is
    // for inspection and the Journal, never a second outdoor arrival.
    let best=exhibit,dist=Infinity;
    if(!exhibit)for(const q of points){
      if(q.courtRadius&&(Math.abs(p.pos.y-origin.y-q.viewBase)>.45||
         Math.hypot(x-q.x,z-q.z)>q.courtRadius))continue;
      if(q.terraceDial&&(Math.abs(p.pos.y-origin.y-q.viewBase)>.65||Math.hypot(x-q.x,z-q.z)>4))continue;
      if(indoorArt&&q.id!==indoorArt)continue;
      if(belowGrainger(q))continue;
      if(q.id==='seoul-geunjeongjeon-dapdo'&&
         (Math.abs(p.pos.y-origin.y-q.viewBase)>.32||Math.hypot(x-q.x,z-q.z)>3.35))continue;
      if(q.id==='berkeley-doe-athena'&&(Math.abs(p.pos.y-origin.y-q.viewBase)>1.55||
         (x-q.x)*-.28045+(z-q.z)*-.95987<0))continue;
      if(q.id==='berkeley-monmouth'){
        // Keep the Glade map destination. Load the mural on approach,
        // but reserve Examine for visitors near its wall in Heyns.
        const distance=Math.hypot(x-q.x,z-q.z);
        if(distance<95)q.group?.userData.prepareArtwork?.(q.id);
        if(indoorArt!==q.id||distance>7||p.pos.y<origin.y+q.viewBase-6.2)continue;
      }
      if(q.group&&(!q.group.parent?.visible||!q.group.visible))continue;
      // Inspection points live on the same full-detail block as their
      // model. They disappear with it and do not create extra map pins.
      const stops=q.group?.userData.inspectionStops?.[q.id];
      let detail;
      if(stops)for(const stop of stops){
        if(Math.abs(p.pos.y-origin.y-stop.viewBase)>.72)continue;
        const d=Math.hypot(x-stop.x,z-stop.z);
        if(d>=stop.reach||d>=dist)continue;
        detail=stop;
        dist=d;
      }
      if(detail){
        best={...detail,group:q.group,detailOnly:true,radius:.28};
        continue;
      }
      // A large work can be inspected along its perimeter or from its
      // map overlook. Sample ground at the visitor, not under the monument.
      if(q.view){
        const [u,v]=q.view,dx=Math.abs(q.x-x),dz=Math.abs(q.z-z);
        const edge=q.edgeAt?q.edgeAt(x-q.x,z-q.z):(q.square?Math.max(dx,dz):Math.hypot(dx,dz))-q.radius;
        let d=Math.min(Math.hypot(u-x,v-z),Math.max(0,edge));
        if(q.second)d=Math.min(d,Math.max(0,Math.hypot(q.second[0]-x,q.second[1]-z)-q.radius));
        if(q.wall){
          d=Math.min(d,Math.max(0,wallDistance(x-q.x,z-q.z)-3.5));
        }
        // A neighbouring installation's broad footprint must not win a
        // tie against the station the player just chose.
        const distToView=Math.hypot(u-x,v-z);
        const score=distToView<1?distToView-1:d+Math.min(1,distToView*.002);
        if(score<dist&&d<5){best={...q,x,z,radius:1,anchor:q};dist=score}
        continue;
      }
      const d=Math.hypot(q.x-x,q.z-z);
      if(d<dist&&d<3+(q.radius||1)){best=q;dist=d}
    }
    if(!best||best.group?.userData.prepareArtwork?.(best.id)===false){hide();return}
    // The Garden of Remembrance and Collins Memorial include seats. Leave
    // Examine at the approach and on the open court, but let an
    // available Sit action win when the player is beside a seat.
    if(best.id==='boston-garden-remembrance'||best.id==='boston-collins'||best.id==='stanford-sima'){
      const seat=benchPrompt();
      if(seat&&Math.hypot(p.pos.x-seat.x,p.pos.z-seat.z)<1.65&&
         Math.hypot(x-best.view[0],z-best.view[1])>1){hide();return}
    }
    const surface=origin.y+(best.detailOnly||best.terraceDial||best.courtRadius?best.viewBase:ground(best.x,best.z));
    const y=exhibit||best.id==='berkeley-monmouth'?p.pos.y:best.wall&&p.pos.y>=surface-1&&p.pos.y<surface+20?p.pos.y:surface;
    if(!Number.isFinite(y)){hide();return}
    selected=best;
    Object.assign(item,{id:'art_'+best.id,ref:best.id,label:(best.work||artworks[best.id]).name,
      prompt:'Examine',
      x:origin.x+best.x,z:origin.z+best.z,y,radius:best.radius||1,enabled:true});
  }
  // Reuse the same mounted anchors as the prompt. A distant overlook,
  // including the Great Wall approach, takes priority over a rooftop.
  function visitorSites(){
    refresh();
    const sites=[];
    for(const q of points){
      if(q.group&&(!q.group.parent?.visible||!q.group.visible))continue;
      const work=q.work||artworks[q.id],pose=views[q.id]||work.pose;
      if(!pose)continue;
      const [px,,pz]=pose[0];
      const dx=q.view?q.view[0]-q.x:px,dz=q.view?q.view[1]-q.z:pz;
      const length=Math.hypot(dx,dz);
      if(length<.01)continue;
      const nx=dx/length,nz=dz/length;
      const distance=q.view?length:(q.radius||1)+2.6;
      sites.push({art:true,id:q.id,group:q.group,work,name:work.title||work.name,x:q.x,z:q.z,
        u:q.x+nx*distance,v:q.z+nz*distance,nx,nz,
        eyeX:q.x+px,eyeZ:q.z+pz,aimX:q.x+pose[1][0],aimZ:q.z+pose[1][2],
        span:Math.min(4,work.radius||q.radius||1)});
    }
    return sites;
  }
  // The Dev map reports only mounted works, once per permanent discovery
  // ID. A paired piece or a frieze with several prompts is still one work.
  function nearbyDetails(x,z,radius){
    refresh();
    const works=new Map();
    for(const q of points){
      if(q.group&&(!q.group.parent?.visible||!q.group.visible))continue;
      const d=q.wall?wallDistance(x-q.x,z-q.z):Math.min(Math.hypot(x-q.x,z-q.z),q.second?Math.hypot(x-q.second[0],z-q.second[1]):Infinity);
      if(d>radius||d>=(works.get(q.id)?.distance??Infinity))continue;
      const work=q.work||artworks[q.id];
      if(work)works.set(q.id,{id:q.id,name:work.title||work.name,distance:d,tier:q.detailTier,source:'authored'});
    }
    return [...works.values()].sort((a,b)=>a.distance-b.distance);
  }
  return {hide,follow,view,visitorSites,nearbyDetails,
    activate(){version=-1;last=-Infinity;if(!G.interactables.includes(item))G.interactables.push(item)},
    deactivate(){inspection=null;hide();points=[];const i=G.interactables.indexOf(item);if(i>=0)G.interactables.splice(i,1)},
    names(){
      refresh();
      // A streamed record must not prevent the other pins or the map from
      // opening. Keep a usable approach even if its search metadata fails.
      const rows=[];
      for(const q of points){
        try{
          const a=q.work||artworks[q.id];
          const [x,z]=q.view??[q.x,q.z];
          if(typeof a?.name!=='string'||!a.name.trim()||!Number.isFinite(x)||!Number.isFinite(z))
            throw Error('Missing artwork name or local map position');
          const title=typeof a.title==='string'&&a.title||a.name;
          let work=q.courtRadius?a:q.work;
          if(work){
            for(const pos of [work.view,work.center]){
              if(!Array.isArray(pos)||!Number.isFinite(pos[0])||!Number.isFinite(pos[1]))
                throw Error('Invalid artwork view or center');
            }
            // Atlas uses these lists for matching nearby street pins.
            if(work.mapAliases!=null&&(!Array.isArray(work.mapAliases)||work.mapAliases.some(v=>typeof v!=='string'))){
              console.warn('[map] Ignoring malformed mapAliases for artwork',q.id);
              work={...work,mapAliases:[]};
            }
            if(work.inspectionDisks!=null&&(!Array.isArray(work.inspectionDisks)||work.inspectionDisks.some(d=>!Array.isArray(d)||d.length<3||!d.every(Number.isFinite)))){
              console.warn('[map] Ignoring malformed inspectionDisks for artwork',q.id);
              work={...work,inspectionDisks:[]};
            }
            if(work.title&&work.title!==title)work={...work,title};
          }
          let terms;
          try{terms=artTerms(work||a)}
          catch(error){
            console.warn('[map] Using name and title for artwork search',q.id,error);
            terms=a.name+' '+title;
          }
          rows.push([a.name,x,z,false,'artwork',title,terms,q.id,work]);
        }catch(error){
          console.warn('[map] Skipping invalid artwork pin',q?.id,error);
        }
      }
      return rows;
    }
  };
}
