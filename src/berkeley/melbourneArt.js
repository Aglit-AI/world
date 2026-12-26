// City of Melbourne outdoor artworks inventory. Suffixes are municipal asset IDs.
// https://data.melbourne.vic.gov.au/explore/dataset/outdoor-artworks/table/
// Use geo_point_2d.lat/lon. The legacy columns labelled latitude and longitude
// are reversed. Approaches and camera poses are estimates in the World frame.
export const melbourneArt={
  'mel-1092463':{
    name:"Reed Vessel",year:2004,artist:"Virginia King",
    type:"sculpture",material:"Stainless steel and aluminium",place:"Docklands Park, Melbourne, Australia",
    tags:["canoe","wetlands","bridge","river","poetry"],credits:[
      {id:'virginia-king',name:"Virginia King",aliases:[],creator:true,role:'sculptor',source:"https://www.virginiakingsculptor.com/reed-vessel"}
    ],
    hint:"Cross the footbridge in Docklands Park.",
    fact:"Virginia King built a canoe over the footpath. More than 300 pieces of steel trace its hull, and water runs down the screens beneath it, past lines of Australian poetry.",
    source:"https://www.virginiakingsculptor.com/reed-vessel",
    center:[-37.82023233,144.9463251],view:[-37.82029342,144.94632737],pitch:-0.25,
    model:'melbourne',radius:9.2,clearance:0,pose:[[9,5.1,17],[0,3.3,0],47]
  },
  'mel-1092464':{
    name:"Aurora",year:2005,yearEvent:'municipal production date',artist:"Geoffrey Bartlett",
    type:"sculpture",material:"Stainless steel",place:"Harbour Esplanade, Docklands, Melbourne, Australia",
    tags:["cargo","net","crane","victoria","point"],credits:[
      {id:'geoffrey-bartlett',name:"Geoffrey Bartlett",aliases:[],creator:true,role:'sculptor',source:"https://geoffreybartlett.com/artworks/aurora-2006/"}
    ],
    hint:"Look up where Bourke Street meets Harbour Esplanade.",
    fact:"Above three curved legs, a steel net seems to bulge under the weight of an invisible load. Geoffrey Bartlett drew on the cranes and cargo nets that once lifted goods off ships here.",
    source:"https://geoffreybartlett.com/artworks/aurora-2006/",
    center:[-37.81869383,144.94685634],view:[-37.81873875,144.94675399],pitch:-0.42,
    model:'melbourne',radius:6.1,clearance:0,pose:[[-9,7.7,17],[0,6.2,0],51]
  },
  'mel-1291344':{
    name:"Great Petition",year:2008,artist:"Susan Hewitt, Penelope Lee",
    type:"sculpture",material:"Painted steel and bluestone",place:"Burston Reserve, East Melbourne, Australia",
    tags:["women","suffrage","scroll","monster","petition"],credits:[
      {id:'susan-hewitt',name:"Susan Hewitt",aliases:[],creator:true,role:'sculptor',source:"https://citycollection.melbourne.vic.gov.au/great-petition/"},
      {id:'penelope-lee',name:"Penelope Lee",aliases:[],creator:true,role:'sculptor',source:"https://citycollection.melbourne.vic.gov.au/great-petition/"}
    ],
    hint:"Find the white scroll near Parliament House.",
    fact:"In 1891 more than 30,000 people signed a petition for women’s voting rights in Victoria. Susan Hewitt and Penelope Lee turned that long roll of signatures into a steel ribbon that curls across the grass.",
    source:"https://citycollection.melbourne.vic.gov.au/great-petition/",
    center:[-37.81152964,144.97517029],view:[-37.81158354,144.97521577],pitch:0,
    model:'melbourne',radius:10,clearance:0,pose:[[8,4.9,18],[0,1.55,0],48]
  },
  'mel-1091146':{
    name:"Coles Fountain",year:1981,artist:"Robert Woodward",
    type:"fountain",material:"Stainless steel and bluestone",place:"Parliament Gardens, Melbourne, Australia",
    tags:["curtain","water","parliament","reserve"],credits:[
      {id:'robert-woodward',name:"Robert Woodward",aliases:["Bob Woodward"],creator:true,role:'designer',source:"https://citycollection.melbourne.vic.gov.au/coles-fountain/"}
    ],
    hint:"Follow the sound of water through Parliament Gardens.",
    fact:"A gap in Robert Woodward’s fountain lets you step inside the curve. From there the steel frame almost disappears behind a curtain of falling water.",
    source:"https://citycollection.melbourne.vic.gov.au/coles-fountain/",
    center:[-37.80977064,144.97348397],view:[-37.80983173,144.97349307],pitch:-0.02,
    model:'melbourne',radius:5,clearance:0,pose:[[5.1,4.1,10.5],[0,1.7,0],50]
  },
  'mel-1559938':{
    name:"Eagle",year:2003,yearEvent:'municipal inventory date',artist:"Bruce Armstrong",
    type:"sculpture",material:"Jarrah, aluminium and glass",place:"Wurundjeri Way, Docklands, Melbourne, Australia",
    tags:["Bunjil","Kulin","Wurundjeri","bird"],credits:[
      {id:'bruce-armstrong',name:"Bruce Armstrong",aliases:[],creator:true,role:'sculptor',source:"https://www.racv.com.au/royalauto/travel/victoria/public-roadside-art-melbourne.html"}
    ],
    hint:"Look above Wurundjeri Way for a white eagle.",
    fact:"Bruce Armstrong’s eagle looks out over traffic on Wurundjeri Way. The figure evokes Bunjil, a creator spirit of the Kulin peoples who takes the form of a wedge-tailed eagle.",
    source:"https://www.racv.com.au/royalauto/travel/victoria/public-roadside-art-melbourne.html",
    center:[-37.82072477,144.95239133],view:[-37.82085053,144.95227761],pitch:-0.56,
    model:'melbourne',radius:5,clearance:0,pose:[[-15,14.2,28],[0,12.3,0],59]
  },
  'mel-1517305':{
    name:"Federation Bells",year:2002,artist:"Anton Hasell, Neil McLachlan, Swaney Draper Architects",
    type:"sound sculpture",material:"Brass and steel",place:"Birrarung Marr, Melbourne, Australia",
    tags:["music","carillon","middle","terrace"],credits:[
      {id:'anton-hasell',name:"Anton Hasell",aliases:[],creator:true,role:'designer',source:"https://whatson.melbourne.vic.gov.au/things-to-do/federation-bells"},
      {id:'neil-mclachlan',name:"Neil McLachlan",aliases:[],creator:true,role:'designer',source:"https://whatson.melbourne.vic.gov.au/things-to-do/federation-bells"},
      {id:'swaney-draper-architects',name:"Swaney Draper Architects",aliases:[],creator:true,role:'architect',source:"https://whatson.melbourne.vic.gov.au/things-to-do/federation-bells"}
    ],
    hint:"Climb to the middle terrace of Birrarung Marr.",
    fact:"Anton Hasell and Neil McLachlan turned 39 bells upside down and set each one on its own pole. Walk among them and you’re standing inside a musical instrument that spans four octaves.",
    source:"https://whatson.melbourne.vic.gov.au/things-to-do/federation-bells",
    center:[-37.81866658,144.9741002],view:[-37.81873485,144.97411271],pitch:-0.24,
    model:'melbourne',radius:10,clearance:0,pose:[[9,7,17],[0,3.4,0],53]
  },
  'mel-1086752':{
    name:"Vault",year:1980,artist:"Ron Robertson-Swann",
    type:"sculpture",material:"Painted steel",place:"ACCA forecourt, Southbank, Melbourne, Australia",
    tags:["yellow","peril","city","square","Malthouse"],credits:[
      {id:'ron-robertson-swann',name:"Ron Robertson-Swann",aliases:[],creator:true,role:'sculptor',source:"https://citycollection.melbourne.vic.gov.au/vault/"}
    ],
    hint:"Look for yellow steel beside the Australian Centre for Contemporary Art.",
    fact:"Ron Robertson-Swann tilted great yellow plates together to make a shelter with no obvious front. The uproar over its first home in City Square earned it a nickname, the Yellow Peril.",
    source:"https://citycollection.melbourne.vic.gov.au/vault/",
    center:[-37.82607139,144.96773272],view:[-37.82615224,144.9676986],pitch:-0.17,
    model:'melbourne',radius:6,clearance:0,pose:[[9,4.1,13.8],[0,3.2,0],47]
  },
  'mel-1086510':{
    name:"Eight Hour Day Memorial",year:1903,yearEvent:'end of catalogued date range',
    type:"monument",material:"Granite, bronze and gold leaf",place:"Eight Hour Reserve, Carlton, Melbourne, Australia",
    tags:["888","labour","trades","hall","union","workers"],credits:[
      {id:'percival-ball',name:"Percival Ball",aliases:[],creator:false,role:'attributed sculptor',source:"https://www.emelbourne.net.au/objects/D00000060.htm"}
    ],
    hint:"Look opposite Trades Hall for three gilded eights.",
    fact:"Read the three eights beneath the globe as a plan for a day. Melbourne’s workers wanted eight hours for work, eight for rest and eight to spend as they pleased.",
    source:"https://www.emelbourne.net.au/objects/D00000060.htm",
    center:[-37.80715499,144.96558836],view:[-37.80721877,144.96560314],pitch:-0.46,
    model:'melbourne',radius:2.5,clearance:0,pose:[[3,5,14],[0,5.1,0],53]
  },
  'mel-1088152':{
    name:"Temple of the Winds",year:1873,artist:"Thomas Julian & Co.",
    type:"rotunda",material:"Masonry and bluestone",place:"Fitzroy Gardens, East Melbourne, Australia",
    tags:["gazebo","pavilion","columns"],credits:[
      {id:'thomas-julian-co',name:"Thomas Julian & Co.",aliases:[],creator:true,role:'builders',source:"https://whatson.melbourne.vic.gov.au/things-to-do/walks/fitzroy-gardens-walk"}
    ],
    hint:"Follow the garden paths to the white dome in Fitzroy Gardens.",
    fact:"Thomas Julian & Co. set ten columns on rough bluestone footings. As you walk around this little temple, the gaps between the columns frame a changing view of Fitzroy Gardens.",
    source:"https://whatson.melbourne.vic.gov.au/things-to-do/walks/fitzroy-gardens-walk",
    center:[-37.81280965,144.98173586],view:[-37.81286715,144.98173813],pitch:-0.22,
    model:'melbourne',radius:4.1,clearance:0,pose:[[4,3.7,11],[0,3,0],48]
  },
  'mel-1092465':{
    name:"Signature Work",year:2004,artist:"Emily Floyd",
    type:"sculpture",material:"Painted aluminium",place:"Waterview Walk, Docklands, Melbourne, Australia",
    tags:["black","rabbit","toy"],credits:[
      {id:'emily-floyd',name:"Emily Floyd",aliases:[],creator:true,role:'sculptor',source:"https://citycollection.melbourne.vic.gov.au/signature-work/"}
    ],
    hint:"Look for two long ears on Waterview Walk.",
    fact:"Emily Floyd took the rounded shapes of a toy rabbit and enlarged them to nearly four metres. In solid black, those familiar ears give the animal a slightly menacing air.",
    source:"https://citycollection.melbourne.vic.gov.au/signature-work/",
    center:[-37.81924314,144.94724679],view:[-37.81928447,144.94722405],pitch:-0.08,
    model:'melbourne',radius:1.4,clearance:0,pose:[[-3,2.1,5.4],[0,1.95,0],48]
  },
  'mel-1636858':{
    name:"Meeting 1",year:2007,yearEvent:'first exhibition',artist:"Wang Shugang",
    type:"sculpture",material:"Painted bronze",place:"NewQuay Promenade, Docklands, Melbourne, Australia",
    tags:["red","men","meeting","circle","G8"],credits:[
      {id:'wang-shugang',name:"Wang Shugang",aliases:["Shugang Wang","王书刚"],creator:true,role:'sculptor',source:"https://www.mab.com.au/news/renowned-artwork-meets-the-docklands/"}
    ],
    hint:"Look for a circle of red figures on NewQuay Promenade.",
    fact:"Wang Shugang cast eight men from a single mould and crouched them in a circle. Their first meeting took place in Germany in 2007, at the summit of the G8 leaders.",
    source:"https://www.mab.com.au/news/renowned-artwork-meets-the-docklands/",
    center:[-37.81590194,144.93893011],view:[-37.8158714,144.93896423],pitch:0.24,
    model:'melbourne',radius:2.35,clearance:0,pose:[[4,2.6,-4.9],[0,0.45,0],47]
  },
  'mel-1092462':{
    name:"Blowhole",year:2005,artist:"Duncan Stemler",
    type:"kinetic sculpture",material:"Steel and anodised aluminium",place:"Docklands Park, Melbourne, Australia",
    tags:["wind","anemometer","cups","colour"],credits:[
      {id:'duncan-stemler',name:"Duncan Stemler",aliases:[],creator:true,role:'sculptor',source:"https://citycollection.melbourne.vic.gov.au/blowhole/"}
    ],
    hint:"Look for a wheel of coloured cups in Docklands Park.",
    fact:"A yacht’s wind gauge would fit on top of a mast. Duncan Stemler gave the same idea a 15-metre frame, with coloured cups that catch the wind and set the arms spinning.",
    source:"https://citycollection.melbourne.vic.gov.au/blowhole/",
    center:[-37.82186286,144.94700936],view:[-37.82195539,144.94706622],pitch:-0.47,
    model:'melbourne',radius:7.5,clearance:0,pose:[[8,8,21],[0,7.35,0],52]
  },
  'mel-1636851':{
    name:"Seeds of Friendship",year:2014,artist:"Matthew Harding",
    type:"memorial",material:"Stainless steel, granite, bluestone and copper",place:"Kings Domain, Melbourne, Australia",
    tags:["Australian","Turkish","Friendship","Memorial","Anzac","Gallipoli","Turkey","casuarina","wreath"],credits:[
      {id:'matthew-harding',name:"Matthew Harding",aliases:[],creator:true,role:'sculptor',source:"https://citycollection.melbourne.vic.gov.au/australian-turkish-friendship-memorial-seeds-of-friendship/"}
    ],
    hint:"Find the silver wreath in Kings Domain near the Shrine of Remembrance.",
    fact:"A Turkish pine cone and an Australian casuarina seed lie side by side. Matthew Harding carved them from granite for this memorial to the men on both sides who died at Gallipoli.",
    source:"https://atfms.org.au/the-sculpture/explore-the-concept/",
    center:[-37.8283138,144.9739819],view:[-37.82835961,144.97395916],pitch:-0.04,
    model:'melbourne',radius:2.75,clearance:0,pose:[[-2.4,2.2,6.9],[0,1.78,0],45]
  },
  'mel-1088163':{
    name:"The Public Purse",year:1994,artist:"Simon Perry",
    type:"sculpture",material:"Calca red granite and stainless steel",place:"Bourke Street Mall, Melbourne, Australia",
    tags:["seat","wallet","clasp","GPO"],credits:[
      {id:'simon-perry',name:"Simon Perry",aliases:[],creator:true,role:'sculptor',source:"https://citycollection.melbourne.vic.gov.au/the-public-purse/"}
    ],
    hint:"Find a seat outside the old General Post Office.",
    fact:"Simon Perry made this coin purse big enough to sit on. The steel clasp gives away the joke, while the bulging sides are carved from red granite.",
    source:"https://citycollection.melbourne.vic.gov.au/the-public-purse/",
    center:[-37.81409769,144.96340079],view:[-37.81412374,144.96337919],pitch:0.34,
    model:'melbourne',radius:1.12,clearance:0,pose:[[1.7,1.36,2.8],[0,0.32,0],44]
  },
  'mel-1086745':{
    name:"Architectural Fragment",year:1992,artist:"Petrus Spronk",
    type:"sculpture",material:"Port Fairy bluestone and gold leaf",place:"State Library Victoria, Swanston Street, Melbourne, Australia",
    tags:["library","ruins","pediment","bluestone"],credits:[
      {id:'petrus-spronk',name:"Petrus Spronk",aliases:[],creator:true,role:'sculptor',source:"https://citycollection.melbourne.vic.gov.au/architectural-fragment/"}
    ],
    hint:"Search the pavement outside the State Library.",
    fact:"A few gold letters are enough to identify the building that seems to be sinking into Swanston Street. Petrus Spronk fitted this hollow fragment of the State Library directly into the paving.",
    source:"https://citycollection.melbourne.vic.gov.au/architectural-fragment/",
    center:[-37.80982754,144.96404609],view:[-37.80984192,144.96398583],pitch:0.06,
    model:'melbourne',radius:3.55,clearance:0,pose:[[-8.1,2.1,4.6],[0,1.2,0],45]
  },
  'mel-1092460':{
    name:"Cow Up a Tree",year:2000,artist:"John Kelly",
    type:"sculpture",material:"Painted bronze",place:"Harbour Esplanade, Docklands, Melbourne, Australia",
    tags:["gippsland","flood","cow","gum","tree"],credits:[
      {id:'john-kelly',name:"John Kelly",aliases:[],creator:true,role:'sculptor',source:"https://citycollection.melbourne.vic.gov.au/cow-up-a-tree/"}
    ],
    hint:"Walk the waterfront along Harbour Esplanade.",
    fact:"John Kelly saw photographs of cattle caught in trees after floods in Gippsland. His black-and-white cow hangs upside down in the fork of a bare tree on the waterfront.",
    source:"https://citycollection.melbourne.vic.gov.au/cow-up-a-tree/",
    center:[-37.81712235,144.94527974],view:[-37.81716816,144.94534],pitch:-0.36,
    model:'melbourne',radius:2.2,clearance:0,pose:[[5,4.65,10],[0,4.3,0],54]
  }
};
