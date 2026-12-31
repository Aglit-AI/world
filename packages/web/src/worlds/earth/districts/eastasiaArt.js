// Hiroshima points from City of Hiroshima map markers in each linked record.
// Tower location from https://en.wikipedia.org/wiki/Tower_of_the_Sun
// Views are estimated pedestrian positions. Heights in metres from the linked
// records for Sun, Children, Gates and Clock. Others and all profiles estimated.
// Clock and Pledge credit their documented builders. NHK pin covers the site.
export const eastasiaArt={
  // Seoul facility guide: https://gwanghwamun.seoul.go.kr/ghm/facility/list.do?mid=1011&siteGrpKey=ghm&siteId=ghm&codeId=CODE_01
  // Seoul article map points, figure heights 6.2 and 6.5 m. Sejong plinth estimated.
  // Budai envelope 25.16 x 11.91 x 17.76 m, orientation estimated.
  // Builder: https://zh.wikipedia.org/wiki/高跟鞋教堂
  // Qingdao uses square pin as estimate. Beijing uses article point and height,
  // upper terraces approximated. All views need a terrain and access check.
  'eastasia-sejong':{
    model:'eastasia',name:"Statue of King Sejong",year:2009,artist:"Kim Yeong-won",
    material:"Gilded bronze and stone",type:"statue",place:"Gwanghwamun Square, Seoul, South Korea",
    tags:["hangul","king","alphabet","세종대왕","book"],
    credits:[{"id":"kim-yeong-won","name":"Kim Yeong-won","aliases":[],"creator":true,"role":"sculptor","source":"https://en.wikipedia.org/wiki/Statue_of_King_Sejong_(Gwanghwamun)"}],
    hint:"Approach the seated king from the south end of the plaza.",
    fact:"Kim Yeong-won put a book in the king’s left hand and lifted his right as if he were explaining a page. The alphabet Sejong championed appears along the sides.",
    source:"https://en.wikipedia.org/wiki/Statue_of_King_Sejong_(Gwanghwamun)",
    center:[37.572823,126.976878],view:[37.572708,126.97688],pitch:-0.23,radius:4.7,clearance:0,
    height:10.4,pose:[[6,3,16],[0,2.4,0],49]
  },
  'eastasia-admiral-yi':{
    model:'eastasia',name:"Statue of Admiral Yi Sun-sin",year:1968,artist:"Kim Sae-jung",
    material:"Bronze and stone",type:"statue",place:"Gwanghwamun Square, Seoul, South Korea",
    tags:["admiral","turtle","ship","drums","이순신"],
    credits:[{"id":"kim-sae-jung","name":"Kim Sae-jung","aliases":[],"creator":true,"role":"sculptor","source":"https://en.wikipedia.org/wiki/Statue_of_Admiral_Yi_Sun-sin"}],
    hint:"Look for the turtle ship below the admiral’s sword.",
    fact:"Kim Sae-jung gave the admiral a ship small enough to sit at his feet. The armored roof gives this Korean warship its name, the turtle ship.",
    source:"https://en.wikipedia.org/wiki/Statue_of_Admiral_Yi_Sun-sin",
    center:[37.571003,126.976942],view:[37.570932,126.977032],pitch:-0.47,radius:5.1,clearance:0,
    height:17,pose:[[10,3.2,27],[0,4.5,0],50]
  },
  'eastasia-budai-shoe':{
    model:'eastasia',name:"High-Heel Wedding Church",year:2016,artist:"Southwest Coast National Scenic Area Administration",
    material:"Blue glass and steel",type:"sculptural installation",place:"Ocean View Park, Budai, Taiwan",
    tags:["shoe","blue","glass","heel","wedding","高跟鞋教堂"],
    credits:[{"id":"southwest-coast-national-scenic-area-administration","name":"Southwest Coast National Scenic Area Administration","aliases":[],"creator":true,"role":"builder","source":"https://en.wikipedia.org/wiki/High-Heel_Wedding_Church"}],
    hint:"Stand on the park path with the heel and toe in profile.",
    fact:"Taiwan’s Southwest Coast National Scenic Area Administration pieced a shoe together from more than 300 panes of blue glass. The space under the arch is tall enough to walk through.",
    source:"https://en.wikipedia.org/wiki/High-Heel_Wedding_Church",
    center:[23.377861,120.14875],view:[23.377686,120.14878],pitch:-0.24,radius:13,clearance:0,
    height:17.76,pose:[[13,5,39],[0,3.7,0],44]
  },
  'eastasia-wind-of-may':{
    model:'eastasia',name:"Wind of May",year:1997,artist:"Huang Zhen",
    material:"Painted steel",type:"sculpture",place:"May Fourth Square, Qingdao, China",
    tags:["red","spiral","wind","五月的风"],
    credits:[{"id":"huang-zhen","name":"Huang Zhen","aliases":[],"creator":true,"role":"sculptor","source":"https://en.wikipedia.org/wiki/May_Fourth_Square"}],
    hint:"Look toward the bay from the open paved square.",
    fact:"Huang Zhen made wind out of more than 500 tonnes of steel. Follow the red bands upward and the tight knot at the foot opens into a whirl 27 metres across.",
    source:"https://en.wikipedia.org/wiki/May_Fourth_Square",
    center:[36.061214,120.380189],view:[36.061465,120.380183],pitch:-0.4,radius:14,clearance:0,
    height:30,pose:[[-18,6,-53],[0,8,0],49]
  },
  'eastasia-peoples-heroes':{
    model:'eastasia',name:"Monument to the People’s Heroes",year:1958,artist:"Liang Sicheng and Lin Huiyin",
    material:"Marble and granite",type:"memorial",place:"Tiananmen Square, Beijing, China",
    tags:["relief","stele","obelisk","人民英雄纪念碑"],
    credits:[{"id":"liang-sicheng","name":"Liang Sicheng","aliases":[],"creator":true,"role":"architect","source":"https://en.wikipedia.org/wiki/Monument_to_the_People%27s_Heroes"},{"id":"lin-huiyin","name":"Lin Huiyin","aliases":[],"creator":true,"role":"architect","source":"https://en.wikipedia.org/wiki/Monument_to_the_People%27s_Heroes"}],
    hint:"Look south from the open square toward the tall inscribed stone.",
    fact:"Liang Sicheng and Lin Huiyin gave the tall shaft a much wider base. Walk around it and the story unfolds sideways across eight large reliefs and two smaller ones.",
    source:"https://en.wikipedia.org/wiki/Monument_to_the_People%27s_Heroes",
    center:[39.90306,116.39167],view:[39.903464,116.391653],pitch:-0.3,radius:26,clearance:0,
    height:37.94,pose:[[-26,8,-72],[0,9,0],48]
  },

  'eastasia-sun':{
    model:'eastasia',name:"Tower of the Sun",year:1970,artist:"Taro Okamoto",
    material:"Steel, concrete, ceramic tile and gold PVC on stainless steel",type:"sculpture",place:"Expo ’70 Commemorative Park, Suita, Japan",
    tags:["osaka","sun","mask","expo","太陽の塔"],
    credits:[{"id":"taro-okamoto","name":"Taro Okamoto","aliases":[],"creator":true,"role":"sculptor","source":"https://taiyounotou-expo70.jp/en/about/"}],
    hint:"Walk north from the central gate toward the outstretched arms.",
    fact:"Taro Okamoto gave time three faces above ground. The golden one looks to the future, the white one lives in the present and the black sun on the back remembers the past.",
    source:"https://taiyounotou-expo70.jp/en/about/",
    center:[34.809639,135.532306],view:[34.80904,135.53228],pitch:-0.39,radius:11,clearance:0,
    height:70,pose:[[36,17,129],[0,19,0],49]
  },
  'eastasia-cenotaph':{
    model:'eastasia',name:"Cenotaph for the Victims of the Atomic Bomb",year:1952,artist:"Kenzo Tange",
    material:"Granite",type:"memorial",place:"Peace Memorial Park, Hiroshima, Japan",
    tags:["roof","shelter","arch","cenotaph"],
    credits:[{"id":"kenzo-tange","name":"Kenzo Tange","aliases":[],"creator":true,"role":"architect","source":"https://peace-tourism.com/en/spot/entry-46.html"}],
    hint:"Stand south of the arch on the museum axis.",
    fact:"Kenzo Tange gave the names of the dead a roof. The stone chest beneath it holds registers to which Hiroshima still adds names each year.",
    source:"https://peace-tourism.com/en/spot/entry-46.html",
    buildingFootprint:[4,6.4,-.29],center:[34.393002,132.452588],view:[34.392927,132.45256],pitch:-0.04,radius:4.6,clearance:0,
    height:3.6,pose:[[-4,1.65,12],[0,0.75,0],36]
  },
  'eastasia-flame':{
    model:'eastasia',name:"Flame of Peace",year:1964,artist:"Kenzo Tange",
    material:"Concrete and fire",type:"memorial",place:"Peace Memorial Park, Hiroshima, Japan",
    tags:["palms","fire","wings","pool"],
    credits:[{"id":"kenzo-tange","name":"Kenzo Tange","aliases":[],"creator":true,"role":"architect","source":"https://peace-tourism.com/en/spot/entry-47.html"}],
    hint:"Follow the path beside the long pool toward its raised flame.",
    fact:"Kenzo Tange joined two wrists below the fire. The wings sweep up like open palms for the people who died asking for water.",
    source:"https://peace-tourism.com/en/spot/entry-47.html",
    buildingFootprint:[11.4,3.5,-.29],center:[34.393456,132.452757],view:[34.393423,132.452897],pitch:-0.09,radius:6,clearance:0,
    height:3.4,pose:[[5,3.6,18],[0,0.6,0],35]
  },
  'eastasia-crane':{
    model:'eastasia',name:"Children’s Peace Monument",year:1958,artist:"Kazuo Kikuchi",
    material:"Stone, bronze and gilt metal",type:"monument",place:"Peace Memorial Park, Hiroshima, Japan",
    tags:["cranes","sadako","children","origami"],
    credits:[{"id":"kazuo-kikuchi","name":"Kazuo Kikuchi","aliases":[],"creator":true,"role":"sculptor","source":"https://peace-tourism.com/en/spot/entry-75.html"}],
    hint:"Look above the bell in the circular plaza for a golden bird.",
    fact:"Kazuo Kikuchi placed a child lifting a crane at the very top. Sadako Sasaki’s classmates rallied more than 3,100 schools in Japan to help build the memorial.",
    source:"https://peace-tourism.com/en/spot/entry-75.html",
    center:[34.394155,132.4528],view:[34.394085,132.45278],pitch:-0.32,radius:3.2,clearance:0,
    height:9,pose:[[5,2.2,15],[0,2.55,0],51]
  },
  'eastasia-gates':{
    model:'eastasia',name:"The Gates of Peace",year:2005,artist:"Clara Halter and Jean-Michel Wilmotte",
    material:"Glass and steel",type:"installation",place:"Peace Boulevard, Hiroshima, Japan",
    tags:["glass","language","gates","portals"],
    credits:[{"id":"clara-halter","name":"Clara Halter","aliases":[],"creator":true,"role":"artist","source":"https://peace-tourism.com/en/spot/entry-77.html"},{"id":"jean-michel-wilmotte","name":"Jean-Michel Wilmotte","aliases":[],"creator":true,"role":"architect","source":"https://peace-tourism.com/en/spot/entry-77.html"}],
    hint:"Follow the row of glass portals opposite the museum.",
    fact:"Clara Halter and Jean-Michel Wilmotte set ten gates parallel to the museum columns. One word travels across the glass in 49 languages, each spelling a wish for peace.",
    source:"https://peace-tourism.com/en/spot/entry-77.html",
    center:[34.390612,132.451633],view:[34.39069,132.45166],pitch:-0.22,radius:38,clearance:0,
    height:9,pose:[[24,11,-51],[0,3.6,0],49]
  },
  'eastasia-bell':{
    model:'eastasia',name:"Peace Bell",year:1964,artist:"Masahiko Katori",
    material:"Bronze, metal and concrete",type:"bell",place:"Peace Memorial Park, Hiroshima, Japan",
    tags:["gong","lotus","atom","borders"],
    credits:[{"id":"masahiko-katori","name":"Masahiko Katori","aliases":[],"creator":true,"role":"bell founder","source":"https://peace-tourism.com/en/spot/entry-78.html"}],
    hint:"Find the hanging bell beside the lotus pond.",
    fact:"Masahiko Katori cast a world without borders on the bell. The striker lands on an atomic symbol, and a mirror on the other side returns the visitor’s gaze.",
    source:"https://peace-tourism.com/en/spot/entry-78.html",
    buildingFootprint:[4,4.4,0],center:[34.394876,132.452433],view:[34.394817,132.45245],pitch:-0.08,radius:3.4,clearance:0,
    height:4.8,pose:[[6,2,9],[0,1.15,0],43]
  },
  'eastasia-clock':{
    model:'eastasia',name:"Peace Clock Tower",year:1967,artist:"Hiroshima Rijo-Lions Club",
    material:"Iron and clockwork",type:"clock tower",place:"Peace Memorial Park, Hiroshima, Japan",
    tags:["chime","clock","twist","time"],
    credits:[{"id":"hiroshima-rijo-lions-club","name":"Hiroshima Rijo-Lions Club","aliases":[],"creator":true,"role":"builder","source":"https://peace-tourism.com/en/spot/entry-80.html"}],
    hint:"Look north of the bell for three twisting pillars.",
    fact:"The Hiroshima Rijo-Lions Club built a clock that faces three ways. Each iron pillar turns through 60 degrees on its way up to the clock that chimes at 8:15 every morning.",
    source:"https://peace-tourism.com/en/spot/entry-80.html",
    center:[34.395433,132.452365],view:[34.395337,132.45238],pitch:-0.56,radius:1.9,clearance:0,
    height:20,pose:[[9,3,31],[0,6,0],51]
  },
  'eastasia-pledge':{
    model:'eastasia',name:"The Pledge of Peace",year:2005,artist:"NHK Hiroshima",
    material:"Salvaged curb stones and metal",type:"memorial",place:"NHK Hiroshima, Hiroshima, Japan",
    tags:["curbs","time","clock","radio"],
    credits:[{"id":"nhk-hiroshima","name":"NHK Hiroshima","aliases":[],"creator":true,"role":"builder","source":"https://peace-tourism.com/en/spot/entry-96.html"}],
    hint:"Find the clock made of stone near the broadcasting station.",
    fact:"NHK Hiroshima saved two curbs from its former station. Set like clock hands at 8:15, the very stones that survived the bombing mark the moment it happened.",
    source:"https://peace-tourism.com/en/spot/entry-96.html",
    center:[34.3904944,132.4551363],view:[34.390467,132.455115],pitch:0.16,radius:1.7,clearance:0,
    height:0.65,pose:[[-1.6,4.1,4],[0,-0.45,0],49]
  },
};
