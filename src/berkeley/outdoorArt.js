import {credit,artTerms} from './artCredits.js';
import {N} from '../worlds/earth/geography/projection.js';
// Geographic center and pedestrian viewing position are deliberately distinct.
// Only the mounted mesh supplies the interaction. Routes work before tile load.
export const outdoorArt={
  'csula-golden-eagle':{
    name:'Golden Eagle Statue',title:'Cal State LA · Golden Eagle Statue',
    place:'California State University, Los Angeles',type:'sculpture',material:'Bronze',
    model:'csulaEagle',tags:['Cal State LA','CSULA','Main Walkway','Kennedy Library','University Bookstore'],
    credits:[credit('kenneth-bjorge','sculptor','https://www.calstatela.edu/fpc/projects-completed')],
    hint:'Follow the Main Walkway between the bookstore and Kennedy Library North.',
    fact:'Cal State LA unveiled Kenneth Bjorge’s bronze eagle at Homecoming in February 2006. Its wings span seven feet.',
    source:'https://www.calstatela.edu/fpc/projects-completed',
    reference:'https://www.calstatela.edu/sites/default/files/eagle_statue.jpg',
    center:[34.067344,-118.1680275],view:[34.067283,-118.168085],pitch:-.055,
    height:3.07,radius:.86,inspectionFootprint:[1.22,1.22,0],clearance:0,status:'draft',trainingEligible:false
  },
  // OSM node 12499406888. The arrival is on the footway north of the work.
  'mcmaster-iron-ring':{
    name:'The Iron Ring',place:'McMaster University · Hamilton, Ontario',type:'sculpture',
    model:'ironRing',credits:[],tags:['McMaster Engineering','John Hodgins Engineering Building','JHE','Canada'],
    hint:'Look across the plaza outside the John Hodgins Engineering Building.',
    fact:'The plaque reads “Class of 2001”. Look through the ring and compare the round opening with the flat faces along its outer edge.',
    source:'https://www.eng.mcmaster.ca/future-students/future-undergraduate-students/connect-with-us/mcmaster-engineering-diy-tour/',
    reference:'https://commons.wikimedia.org/wiki/File:Iron_Ring_sculpture_at_McMaster_University.jpg',
    center:[43.2608741,-79.9198669],view:[43.260956,-79.9198168],pitch:-.08,
    // Aim beside the plinth so the third-person avatar leaves the ring visible.
    approachFocus:[43.2608741,-79.9198168],
    height:2.12,radius:.69,inspectionFootprint:[.98,.98,0],clearance:0,status:'draft',trainingEligible:false
  },
  'fuzhou-wuyi':{
    name:'Three Mountains and One River',place:'Wuyi Square, Fuzhou, Fujian, China',
    model:'fuzhou',year:1994,height:23.8,type:'sculpture',material:'Stainless steel',
    artist:'Cheng Junhua and Zhang Wenxia',
    credits:[{id:'cheng-junhua',name:'Cheng Junhua',aliases:['程俊华'],creator:true,role:'sculptor'},
      {id:'zhang-wenxia',name:'Zhang Wenxia',aliases:['张文霞'],creator:true,role:'sculptor'}],
    tags:['福州','福建','五一广场','三山一水','May First Square','Min River','Wuyi Guangchang',"December 1994 三山一水 diciembre"],
    hint:'Stand on the north side of the railing and look south toward the theatre.',
    fact:'The three peaks stand for Yushan, Wushan and Pingshan. Follow the steel ribbon around them to trace the Min River. Fuzhou’s steel mountains went up in Wuyi Square in December 1994.',
    source:"https://www.fuzhou.gov.cn/zgfzzt/zjrc/mdfc/shsssb/202509/t20250925_5083056.htm",reference:'https://zh.wikipedia.org/wiki/三山一水',
    center:[26.078120,119.303370],view:[26.078383,119.303370],pitch:-.30,
    radius:19.7,clearance:0,status:'draft',trainingEligible:false
  },
  'caltech-fleming-cannon':{
    name:'Fleming Cannon',place:'Caltech · Olive Walk',type:'historic landmark',
    material:'Painted carriage and metal',credits:[],
    tags:['Fleming House','red cannon','Olive Walk','Pasadena','Caltech'],
    hint:'Look south of Olive Walk in front of Fleming House.',
    fact:'Caltech’s walking tour dates this 1.3-ton landmark to around 1870. It marks Commencement and the end of each academic term.',
    center:[34.13680174,-118.12315464],view:[34.13683726,-118.12315464],
    pitch:-.12,model:'fleming',radius:1.76,clearance:0,
    inspectionFootprint:[3.52,1.94,0],status:'draft',trainingEligible:false
  },
  'berkeley-campanile':{
    name:'The Campanile (Sather Tower)',year:1915,yearEvent:'completion',artist:'John Galen Howard',
    material:'Granite, steel and white marble',type:'bell tower',place:'UC Berkeley',height:93.5736,
    tags:['campenile','campanille','clock tower','carillon','bells','fossils','La Brea','campanas','architecture'],
    credits:[credit('john-galen-howard','architect'),credit('jane-sather','donor','https://www.berkeley.edu/map/campanile-sather-tower/')],
    hint:'Find the clock above the steps east of the library.',
    fact:'Look up at the white marble tip of John Galen Howard’s tower. Its first twelve bells were ready in England in 1915, but the threat of submarines delayed their voyage. They reached Berkeley in 1917. Today 61 bells hang above a collection of La Brea fossils.',
    source:'https://visit.berkeley.edu/campus-attractions/campanile-sather-tower/history-campanile/about',
    center:[37.87206,-122.257832],view:[37.871991,-122.258128],pitch:-.31
  },
  'berkeley-1877-sundial':{
    name:'Class of 1877 Sundial',artist:'Clinton Day',year:1915,yearEvent:'installation',
    material:'Stone and patinated metal',type:'sundial',place:'Campanile Esplanade, UC Berkeley',
    tags:['south of Sather Tower','solar time','clock','Roman numerals','1877','class gift','sun dial','gnomon','reloj de sol','hora solar'],
    credits:[credit('clinton-day','architect')],
    hint:'Walk south from the Campanile to the low stone pedestal beside the lawn.',
    fact:'Find 1877 below the Roman numerals. That’s the class year. Clinton Day’s sundial arrived here in 1915. To compare its shadow with the Campanile clock, find today’s date on the little calendar and add the indicated minutes for standard time. In summer, remember the extra hour for daylight saving.',
    center:[37.871808,-122.2577354],view:[37.87178871,-122.25769885],pitch:.16,
    estimatedHeight:1.48,
    source:'https://files.ceqanet.lci.ca.gov/261038-3/attachment/N3H3DL1FiyRAmB542CPgC0b8GcEYPIU6T04UHpapSLfRB-aLriFTSBXwqzHd32LBYgfbDpXFXPrsvbxu0#page=23',
    reference:'https://www.sfog.us/solar/sundialsp.htm',
    mapPoint:'https://www.openstreetmap.org/node/10057049284',
    surveySource:'https://commons.wikimedia.org/wiki/File:Sather_Tower_sundial.JPG',
    survey:'Survey center cross-checked against campus coordinates. Pedestal height, width and orientation estimated from photographs. Dial marks use local latitude. Calendar values are approximate.',
  },
  'berkeley-doe-athena':{
    name:'Athena at Doe Library',place:'Doe Memorial Library, UC Berkeley',type:'architectural relief',
    tags:['Atenea','Athens of the West','Memorial Glade','wisdom','north entrance','sabiduría'],credits:[],
    hint:'Look above the north doors of Doe Library, facing Memorial Glade.',
    fact:'Look for a helmet among the leaves. Berkeley wanted to be the Athens of the West, so the goddess of wisdom watches over the library. Campus legend says Athena gives you wisdom as you walk in. Leave by the same door and she takes it back.',
    source:'https://inspire.berkeley.edu/o/may-all-who-enter-gain-wisdom/',
    reference:'https://odac.berkeley.edu/wayfinding/campus-buildings/doe-memorial-library',
    survey:'Estimated transom dimensions and finish from the north entrance photograph. Original procedural study.',
    center:[37.87253168,-122.25962650],view:[37.87257203,-122.25964144],pitch:-.34,
    pose:[[-.89,3.04,-3.05],[0,3.43,0],42],status:'draft',trainingEligible:false
  },
  'berkeley-monmouth':{
    name:'Washington Rallying the Troops at Monmouth',year:1854,artist:'Emanuel Leutze',
    material:'Oil on canvas',type:'painting',place:'Heyns Reading Room, Doe Memorial Library, UC Berkeley',
    tags:['Washington troops','washingon toops','Washington toops','Washington rallying','George Washington','Monmouth','Roger W. Heyns','East Reading Room','Doe Library'],
    credits:[credit('emanuel-leutze','painter','https://npg.si.edu/object/npg_CA470066')],
    hint:'Visit the north steps of Doe Library to look inside the Heyns Reading Room.',
    fact:'Follow the sweep of Washington’s saber across the south wall. This 24-foot canvas by Emanuel Leutze spent much of its time at Berkeley in storage. In 1993 the library found a home for the noise and smoke of the Battle of Monmouth in the quiet of the Heyns Reading Room.',
    source:'https://digicoll.lib.berkeley.edu/record/243487/files/bene70.pdf#page=12',
    reference:'https://commons.wikimedia.org/wiki/File:Washington_Rallying_the_Troops_at_Monmouth_1854_Emanuel_Leutze.jpg',
    dimensionsSource:'https://npg.si.edu/object/npg_CA470066',height:3.962,width:6.629,
    survey:'The campus map point marks the painting inside Doe. North entrance approach from the campus path. Second-floor elevation and frame estimated. Original procedural study.',
    center:[37.87202946,-122.25916118],view:[37.87261516,-122.25960727],pitch:-.14
  },
  'berkeley-mitchell':{
    name:'Mitchell Fountain',artist:'John Galen Howard',year:1905,yearEvent:'dedication',
    type:'memorial fountain',material:'Granite and bronze',place:'Campanile Esplanade, UC Berkeley',
    tags:['Mitchell Monument','Mitchel monument','Mitchel fountain','John Mitchell memorial','armorer','University Cadets','drinking fountain','sea creature'],
    credits:[credit('john-galen-howard','architect'),credit('tom-shray','fountainhead sculptor'),credit('john-mitchell','subject')],
    hint:'Look between the four wooden benches north of the Campanile.',
    fact:'Look for a bronze mouth above the scalloped bowl. The cadets who paid for John Galen Howard’s drinking fountain honored John Mitchell, the armorer who cared for their practice weapons and locker rooms. The sea creature went missing for decades. In 2014 Tom Shray sculpted its replacement from archive photos.',
    source:'https://news.berkeley.edu/2014/09/02/a-splendid-esplanade-major-overhaul-beneath-campanile/',
    survey:'Campus point in the Campanile survey frame. The 1.70 m height retains the previous model envelope. Proportions estimated from UC Berkeley restoration photographs.',
    surveySource:'https://www.openstreetmap.org/node/260556516',
    center:[37.87245418,-122.257978],view:[37.87248553,-122.25798973],pitch:.17,estimatedHeight:1.7
  },
  'berkeley-rondo-ii':{
    name:'Rondo II',year:2013,artist:'Bruce Beasley',material:'Stainless steel',type:'sculpture',
    place:'Hearst Mining Circle, UC Berkeley',tags:['silver','loops','rings','pool','fountain','circles'],
    yearEvent:'campus installation',
    credits:[credit('bruce-beasley','sculptor'),credit('frances-hellman','donor'),
      credit('warren-breslau','donor'),credit('donald-glaser','dedicatee')],
    hint:'Walk to the pool in Hearst Mining Circle.',
    fact:'Watch where the six rings touch the pool. Bruce Beasley hid the supports underwater. This was one of five sculptures he brought to campus for a show. A gift from Frances Hellman and Warren Breslau kept it here, dedicated to physicist Donald Glaser.',
    source:'https://news.berkeley.edu/2013/12/10/mining-circle-sculpture-finds-a-permanent-home-on-campus/',
    center:[37.8736791,-122.2569697],view:[37.8735795,-122.2569697],pitch:-.05
  },
  'paris-eiffel':{
    name:'Eiffel Tower',year:1889,material:'Iron',type:'tower',place:'Paris, France',tags:['tour eiffel','lattice'],
    credits:[credit('gustave-eiffel','engineer'),credit('maurice-koechlin','engineer'),credit('emile-nouguier','engineer'),credit('stephen-sauvestre','architect')],
    hint:'Follow the lawns of the Champ de Mars toward the Seine.',
    fact:'Émile Nouguier and Maurice Koechlin imagined four iron legs meeting at a point. Stephen Sauvestre added the sweeping arches that frame the sky beneath Gustave Eiffel’s tower.',
    source:'https://www.toureiffel.paris/en/the-monument/history',
    dimensionsSource:'https://www.toureiffel.paris/fr/le-monument/chiffres-cle',
    height:330,
    center:[48.85826,2.2945],view:[48.85704,2.29689],pitch:-.57,existing:'lattice',radius:69
  },
  'paris-triomphe':{
    name:'Arc de Triomphe',type:'arch',place:'Paris, France',tags:['eternal flame','unknown soldier'],
    year:1836,material:'Stone',
    credits:[credit('jean-francois-chalgrin','architect'),credit('jean-arnaud-raymond','architect'),credit('abel-blouet','completion architect','https://www.paris-arc-de-triomphe.fr/en/content/download/9819261/file/EN%20Learning%20Resource%20-%20The%20Arc%20de%20Triomphe.pdf?inLanguage=eng-GB&version=14#page=6'),credit('napoleon-i','patron')],
    hint:'Head up the Champs-Élysées to Place Charles de Gaulle.',
    fact:'Jean-François Chalgrin built a full-size arch of wood and canvas for Napoleon’s wedding in 1810. He used it to refine the design before the stone arch was finished.',
    source:'https://www.paris-arc-de-triomphe.fr/en/discover/genesis-and-first-stone',
    dimensionsSource:'https://irem.univ-nantes.fr/wp-content/uploads/2022/07/arc-de-triomphe-demarche.pdf',
    height:50,
    center:[48.873778,2.295038],view:[48.87305,2.29505],pitch:-.32,existing:'arch',radius:23,clearance:24
  },
  'tokyo-tower':{
    name:'Tokyo Tower',artist:'Tachū Naitō',year:1958,type:'tower',place:'Minato, Japan',tags:['red','white','broadcast','東京タワー'],
    credits:[credit('tachu-naito','engineer','https://www.nikken.co.jp/en/insights/illustrated_masterpiece_architecture_tour_with_hiroshi_miyazawa_and_the_heritage_business_lab_episode_2.html')],
    hint:'Look above the trees of Shiba Park.',
    fact:'Tachū Naitō helped design this 333-metre broadcasting tower. The bands that look red from the street are actually international orange, a color chosen for the view from a cockpit.',
    source:'https://en.tokyotower.co.jp/plan/towerpedia/',
    dimensionsSource:'https://online.bunka.go.jp/heritages/detail/206677',
    height:333,
    center:[35.6585905,139.745446],view:[35.65819,139.74596],pitch:-.78,existing:'broadcast',radius:41
  },
  'ny-liberty':{
    name:'Statue of Liberty',artist:'Frédéric Auguste Bartholdi',year:1886,material:'Copper',type:'statue',
    place:'Liberty Island, New York',tags:['green','torch','crown','lady liberty','USA',"abolition broken shackles esclavitud grilletes"],
    yearEvent:'dedication',
    credits:[credit('frederic-bartholdi','sculptor'),credit('gustave-eiffel','engineer','https://www.nps.gov/stli/learn/historyculture/alexandre-gustave-eiffel.htm'),credit('richard-morris-hunt','pedestal architect')],
    hint:'Take in the harbor from Liberty Island.',
    fact:'Frédéric Auguste Bartholdi gave Liberty a copper skin about as thick as two pennies stacked together. Harbor air turned it green. The flame still catches the sun in gold leaf. The broken shackles at Liberty’s feet symbolize the abolition of slavery.',
    source:'https://www.nps.gov/stli/learn/statue-of-liberty-facts.htm',
    // USGS_Lidar_Point_Cloud_NJ_SdL5_2014_LAS_2015. Fit the square
    // pedestal at 26, 40 and 46 m elevation, below the asymmetric figure.
    dimensionsSource:'https://www.nps.gov/stli/learn/historyculture/statue-statistics.htm',
    height:92.99,
    center:[40.68924551,-74.04454372],view:[40.68864909,-74.04392105],pitch:-.51,model:'liberty',clearance:45
  },
  'beijing-mutianyu-14':{
    name:'Great Wall of China · Mutianyu',title:'The Great Wall at Mutianyu · Towers 12–18',type:'fortification',place:'Huairou, Beijing',tags:['watchtower','Ming','长城','wall','tower 14','towers 12–18','慕田峪','cable car',"Hero Stone Tablet héroe torre 14"],
    period:'Ming dynasty',material:'Brick and stone',
    credits:[credit('ming-builders','builders'),credit('xu-da','commander')],
    hint:'Climb the steps beside the upper cable-car station. Turn left for the pavilion and Tower 18, or right for Towers 14 to 12.',
    fact:'Try finding a side of this wall that feels like the back. Ming builders gave the guards arrow slits overlooking both slopes, then tucked a drain along the inner edge. Rainwater still had to get off the mountain. The Hero Stone Tablet stands by the viewing platform at Tower 14.',storySource:"https://en.mutianyugreatwall.com/article/4Oc61zteATF",
    source:'https://www.mutianyugreatwall.com/cndetailcon1106',
    reference:'https://www.mutianyugreatwall.com/cndetailcon1654',
    // Keep Tower 14 as the world datum. Sight along the public approach
    // toward the opening in the parapet from way 85322143.
    center:[40.440539,116.560119],view:[40.4401246,116.5591664],approachFocus:[40.4404989,116.5594443],
    pitch:-.24,model:'wall',clearance:9
  },
  'giza-khufu':{
    mapAliases:["The Great Pyramids","The Great Pyramid of Giza","Great Pyramids of Giza","Giza Plateau","Giza Necropolis","Pyramids of Egypt","Pyramids of Giza","Great Pyramid","Pyramid of Cheops","Pyramid of Khufu"],
    name:'Great Pyramid of Khufu',type:'pyramid',place:'Giza, Egypt',tags:['Cairo','Cheops','pyramids of giza','seven wonders',"Khufu bedrock chambers roca cámaras"],
    period:'Fourth Dynasty',material:'Limestone',
    credits:[credit('khufu','tomb owner'),credit('merer','transport overseer','https://www.smithsonianmag.com/history/ancient-egypt-shipping-mining-farming-economy-pyramids-180956619/')],
    hint:'Start at the northern end of the Giza plateau.',
    fact:'One of Khufu’s builders left a diary. In it, an official named Merer recorded his crew’s boat trips to bring fine limestone from Tura for the pyramid’s smooth outer face. One of Khufu’s three chambers was cut into the bedrock beneath the pyramid.',
    source:'https://egymonuments.gov.eg/en/monuments/the-great-pyramid',
    gradeSource:'https://arxiv.org/pdf/1302.5622#page=37',
    center:[29.979235,31.134203],view:[29.98061,31.13557],pitch:-.32,grade:59,model:'pyramid',width:230.4,height:138.5
  },
  'giza-khafre':{
    mapAliases:["Khafre's Pyramid","Pyramid of Chephren","Pyramid of Khefren"],
    name:'Pyramid of Khafre',type:'pyramid',place:'Giza, Egypt',tags:['Cairo','Khefren','pyramids'],
    period:'Fourth Dynasty',material:'Limestone',
    credits:[credit('khafre','tomb owner')],
    hint:'Look for the middle pyramid at Giza.',
    fact:'Khafre’s masons set his tomb on higher ground than his father Khufu’s. The pale cap at the summit is a patch of the polished limestone that once covered most of the pyramid.',
    source:'https://egymonuments.gov.eg/en/monuments/pyramid-complex-of-khafre-khefren',
    spacingSource:'https://gizamedia.rc.fas.harvard.edu/documents/legon_de_10_1988.pdf#page=12',
    // Both southern centres use Petrie’s axes, in metres relative to Khufu.
    gradeSource:'https://arxiv.org/pdf/1302.5622#page=37',
    center:[29.9760518,31.1307403],view:[29.97771,31.12914],pitch:-.25,grade:69,model:'pyramid',width:215.3,height:136.4
  },
  'giza-menkaure':{
    mapAliases:["Menkaure's Pyramid","Pyramid of Mykerinos"],
    name:'Pyramid of Menkaure',type:'pyramid',place:'Giza, Egypt',tags:['Cairo','Mykerinos','pyramids'],
    period:'Fourth Dynasty',material:'Granite and limestone',
    credits:[credit('menkaure','tomb owner')],
    hint:'Walk southwest past Khafre’s pyramid.',
    fact:'The masons who built Menkaure’s tomb left some of the red granite rough. Near the base, you can still see the work that lay ahead of them when the king died.',
    source:'https://egymonuments.gov.eg/en/monuments/pyramid-complex-of-menkaure',
    spacingSource:'https://gizamedia.rc.fas.harvard.edu/documents/legon_de_10_1988.pdf#page=12',
    gradeSource:'https://arxiv.org/pdf/1302.5622#page=37',
    center:[29.972587,31.1282568],view:[29.97163,31.12908],pitch:-.23,grade:72,model:'pyramid',width:104,height:61
  },
  'chicago-cloud-gate':{
    name:'Cloud Gate',artist:'Anish Kapoor',material:'Stainless steel',type:'sculpture',place:'Millennium Park, Chicago',
    tags:['the bean','silver','mirror','skyline'],
    year:2004,yearEvent:'installation',
    credits:[credit('anish-kapoor','sculptor','https://anishkapoor.com/110/cloud-gate-2')],
    hint:'Look for the skyline reflected in Millennium Park.',
    fact:'Anish Kapoor gave Chicago a second skyline, one you can walk under. Above the arch, polished steel curves back on itself, folding the city and the sky into the same reflection.',
    source:'https://chicago.gov/city/en/depts/dca/supp_info/chicago_s_publicartcloudgateinmillenniumpark.html',
    height:10.06,dimensionsSource:'https://pbcchicago.com/press_releases/millennium-park-sculpture-named-cloud-gate-by-artist-anish-kapoor/',
    // Cook County 2017 laser returns. Center of the curved steel roof.
    center:[41.88268156,-87.62331827],view:[41.882677,-87.62349],pitch:-.17,model:'bean',clearance:27
  },
  'dc-washington':{
    name:'Washington Monument',type:'obelisk',place:'National Mall, Washington DC',tags:['white','marble','USA'],
    year:1884,material:'Marble and granite',
    credits:[credit('robert-mills','architect'),credit('thomas-casey','engineer')],
    hint:'Follow the Reflecting Pool east from the Lincoln Memorial.',
    fact:'Robert Mills drew a ring of columns around the foot of his monument. When Thomas Casey took over, he left them out. A single marble shaft now draws your eye straight up.',
    source:'https://www.nps.gov/wamo/planyourvisit/park-brochure.htm',
    // USGS_LPC_MD_VA_Sandy_NCR_2014_LAS_2015. Midpoints of opposing
    // marble faces at multiple heights, checked against the tip returns.
    dimensionsSource:'https://www.ngs.noaa.gov/PUBS_LIB/NOAA_TR_NOS_NGS_51_2015_02_16.pdf#page=32',
    center:[38.88947412,-77.03524391],view:[38.88947412,-77.03383],pitch:-.53,model:'obelisk',clearance:38,height:169.046,width:16.802
  },
  'buenos-aires-obelisco':{
    name:'Obelisco de Buenos Aires',artist:'Alberto Prebisch',year:1936,type:'obelisk',place:'Plaza de la República, Argentina',tags:['9 de Julio','Corrientes'],
    material:'Reinforced concrete',
    credits:[credit('alberto-prebisch','architect')],
    hint:'Find the crossing of Corrientes and Avenida 9 de Julio.',
    fact:'Alberto Prebisch drew a slender obelisk to mark 400 years since the first founding of Buenos Aires. It took a crew of 150 just 31 days to raise it.',
    source:'https://turismo.buenosaires.gob.ar/es/article/%C2%BFqu%C3%A9-%C3%ADcono-porte%C3%B1o-se-relaciona-con-egipto-un-terremoto-y-la-primera-fundaci%C3%B3n-de-buenos',
    dimensionsSource:'https://buenosaires.gob.ar/espacio-publico/paisaje-urbano/historia-del-obelisco',
    center:[-34.6037094,-58.3816295],view:[-34.60416,-58.38157],pitch:-.54,model:'obelisk',clearance:11,height:67.5,width:6.8
  }
};
// Attachments are drawn by their existing campus, plaza, or street owners.
// Anchor points come from the actual facade edges and path geometry.
export const attachedStops={
  'berkeley-macchi-bears':['Macchi Bears',[37.874021894,-122.258742397],[37.874056748,-122.258756167],.21,'Edmund Schulte Beckum bronze McLaughlin Hall Berkeley Engineering'],
  'berkeley-anthony-pelican':['The Pelican',[37.870599325,-122.258125603],[37.870551713,-122.258131293],.21,'Frances Rich bronze bird UC Berkeley Anthony Hall California Pelican'],
  'berkeley-creek-grizzly':['Grizzly Bear',[37.869957912,-122.260589364],[37.869930962,-122.260608710],.46,'UC Berkeley Cal Strawberry Creek bear sculpture Raymond Puccinelli Alumni House'],
  'berkeley-football-players':['The Football Players',[37.870765516,-122.262723107],[37.870723295,-122.262736763],.14,'UC Berkeley Douglas Tilden football players sculpture Grinnell Pathway Valley Life Sciences'],
  'shibuya-hachiko':['Hachikō Memorial Statue',[35.6590597,139.7006279],[35.65906136394288, 139.70066245415495],-.09,'Shibuya Tokyo Station Hachi Hachiko Akita loyal dog Takeshi Ando 安藤士 忠犬ハチ公像 渋谷駅 ハチ公前広場 Estatua perro fiel Japón',{searchOnly:true}],
  'miyamasu-kobayashi':['Kobayashi portrait relief',[35.6603887,139.7035162],[35.6598659,139.7038954],.055,'Miyamasu Mitake Shrine Shibuya Tokyo 宮益御嶽神社 小林總一郎 小林総一郎 retrato relieve Kobayashi',{searchOnly:true}],
  'miyamasu-1906':['Miyamasu war memorial',[35.6604162,139.7035072],[35.6598659,139.7038954],.055,'Miyamasu Mitake Shrine Shibuya Tokyo Russo-Japanese War 1906 宮益御嶽神社 戰役紀念 日露戦争 戦役記念 monumento guerra ruso japonesa',{searchOnly:true}],
  'miyamasu-udagawa':['Udagawa’s moon verse stone',[35.6604463,139.703499],[35.6598659,139.7038954],.055,'Miyamasu Mitake Shrine Shibuya Tokyo Udagawa haiku moon 宮益御嶽神社 宇田川麗哉 句碑 名月 luna poema piedra',{searchOnly:true}],
  'miyamasu-basho-stone':['Bashō’s Fuji verse stone',[35.660291598,139.703577465],[35.6598659,139.7038954],.055,'Miyamasuzaka Miyamasu Mitake Shrine Shibuya Tokyo Matsuo Basho haiku Fuji monument poet 松尾芭蕉 芭蕉句碑 富士墳 渋谷 宮益御嶽神社 piedra poema poeta Japón',{searchOnly:true}],
  'miyamasu-meiji-marker':['Emperor Meiji’s rest stop at Mitake Shrine',[35.6602459,139.7036026],[35.6598659,139.7038954],.055,'Miyamasuzaka Shibuya Tokyo Emperor Meiji monument stele rest stop 宮益御嶽神社 明治天皇御嶽神社御小休所阯 渋谷 parada emperador Meiji santuario Mitake',{searchOnly:true}],
  'miyamasu-mitake-wolves':['Wolf guardians of Miyamasu Mitake Shrine',[35.660360889,139.703591561],[35.6598659,139.7038954],.055,'Shibuya Tokyo Miyamasuzaka bronze wolf pair wolves Tada 多田端穂 多田瑞穂 渋谷 宮益御嶽神社 狛犬 日本狼 lobos bronce',{searchOnly:true}],
  'seoul-geunjeongjeon-dapdo':['Phoenix Relief at Geunjeongjeon',[37.57838931,126.97698254],[37.57836812,126.97698147],.36,'Seoul Gyeongbokgung Geunjeongjeon dapdo bonghwang phoenix relief 근정전 답도 봉황 경복궁'],
  'taihedian-sundial':['Equatorial sundial at the Hall of Supreme Harmony',[39.915420166,116.391032413],[39.915398138,116.391009740],-.14,'Beijing Palace Museum Forbidden City Taihedian 太和殿 日晷 赤道式日晷 sundial gnomon marble'],
  'kyoto-romon-foxes':["Foxes of the Rōmon Gate",[34.96716416,135.77257913],[34.96712480,135.77254661],-.38,"Kyoto Fushimi Inari Taisha kitsune fox pair Romon 楼門 伏見稲荷大社 狐 key jewel"],
  'berkeley-durant-lions':["Durant Hall guardian lions",[37.87114659,-122.260047],[37.87112081,-122.26003846],.03,"Durant Hall Old Art Gallery Albert Bender stone lions Berkeley"],
  'berkeley-sather-reliefs':["Sather Gate reliefs",[37.87025618,-122.25943202],[37.87022627,-122.25942519],-.18,"Melvin Earl Cummings Berkeley Sproul marble carving"],
  'berkeley-ludwig':["Ludwig's Fountain",[37.86957436,-122.25948778],[37.86951669,-122.25947777],.14,"Lawrence Halprin fountain dog Sproul Berkeley"],
  'berkeley-glade-seals':["Memorial Glade seals",[37.87303557,-122.2600363],[37.87301599,-122.26003516],.47,"Berkeley Tiffany bronze seal Memorial Glade"],
  'berkeley-pelican-capitals':["Pelican capitals",[37.8706474,-122.25831337],[37.87063743,-122.25835309],-.34,"Berkeley Anthony Hall Pelican Dick O’Hanlon"],
  'berkeley-giannini-harvest':["Agricultural figures at Giannini Hall",[37.87358624,-122.2622332],[37.87361525,-122.26216185],-.66,"Ellah Hays Berkeley harvest agriculture relief"],
  'sf-pierpoint-ichiren':["Ichiren-Bozu",[37.76984745,-122.38911478],[37.769849,-122.389076],-.22,"Masako Miki Pierpoint Lane Mission Bay San Francisco bronze beads"],
  'sf-pierpoint-orbital':["Orbital",[37.76982,-122.387867],[37.769845,-122.387925],-.16,"FUTUREFORMS Pierpoint Lane Mission Bay San Francisco stainless steel"],
  'ucla-black-experience':['The Black Experience',[34.07041921,-118.44461915],[34.07037546,-118.44461915],-.015,'UCLA Ackerman Union mural Panda Express Afrikan Student Union Marian Brown Neville Garrick Andrea Hill Jane Staulz Joanne Stewart Michael Taylor Helen Singleton'],
  'ucla-baca-tierra':['La Memoria de la Tierra: UCLA',[34.07067348,-118.44428082],[34.07071859,-118.44428082],-.01,'Judy Judith Baca SPARC UCLA Ackerman Union Wescom Westwood Los Angeles glass mural Toypurina Angela Davis Dolores Huerta'],
  'stanford-lathrop-lasuen':['Sculpture by Lathrop Library',[37.42924186,-122.16775572],[37.42922660,-122.16781943],.01,'Stanford Lasuen Mall East Asia Library courtyard sculpture escultura'],
  'stanford-sima':['SIMA',[37.43259707,-122.17170407],[37.43255191,-122.17171911],.15,'Stanford McMurtry Bowes Roth Way Yulia Pinkusevich Sam Cuttriss Gizmo Art Production redwood sculpture bench banco secuoya'],
  'ucla-powell-owl':['Owl of Wisdom',[34.07191233,-118.4421759],[34.07198634,-118.4421759],-.39,'UCLA Powell Library Westwood Los Angeles Dickson Plaza owl relief tympanum God of Light God of Learning'],
  'stanford-memorial-mosaic':["Memorial Church mosaic",[37.427163,-122.17036],[37.427214,-122.170333],-.64,"Stanford Main Quad Antonio Paoletti Salviati Lorenzo Zampato mosaic"]
};
export const artRoutes=Object.entries(outdoorArt).map(([id,w])=>[
  w.name,w.title||w.name,...w.view,...(w.approachFocus||w.center),artTerms(w)+' monument',w.pitch,id
]);
// Attached works inside existing destinations need no extra Popular row.
export const unlistedArtRoutes=[];
for(const [id,[name,center,view,pitch,terms,options]] of Object.entries(attachedStops)){
  (options?.searchOnly?unlistedArtRoutes:artRoutes).push([name,name,...view,...center,terms+' art artwork',pitch,id]);
}

// Index once at street zoom. Keep the work's own mesh off the startup path.
// Campus sculptures register on their mounted building instead.
const byTile=new Map();
export const maskedArt=[];
for(const [id,work] of Object.entries(outdoorArt)){
  if(!work.model&&!work.existing)continue;
  const [lat,lon]=work.center;
  const i=Math.floor(N*(180+lon)/360);
  const j=Math.floor(N*(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2);
  const key=i+j*N;
  if(!byTile.has(key))byTile.set(key,[]);
  byTile.get(key).push([id,work]);
  if(work.clearance!==0&&(work.model||work.existing==='arch'))maskedArt.push(work);
}
const empty=[];
export function tileArt(i,j){return byTile.get(((i%N)+N)%N+j*N)||empty}
