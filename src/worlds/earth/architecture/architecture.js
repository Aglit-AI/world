import {facadeLook} from '../../../berkeley/bmat.js';
import {stockForm,roofChoice,mappedFront} from '../regions/stockForms.js';
import * as T from 'three';
import {mixedRoof,campusAt,districtLook,finishFor,inferredFinish,roofTone,shadeTone} from './buildingRegions.js';
import {preserved} from '../../../berkeley/handmade.js';
import {towerSections} from '../../../berkeley/towerSections.js';
import {kpFinish} from '../../../berkeley/kpFinish.js';

// Popular deck study v1. Both passes use the same occupied 128 m cell.
// Reserve 95 m of the 350 m radius for the cell corners. No per-frame work.
const deckAreas = new Map();
const fittedDecks = new WeakSet();
// Five anchors per region, in dispatch order below.
const popularCentres=[
  // 1 · North America
  [49.2827,-123.1207],
  [51.0486,-114.0708],
  [34.0522,-118.2437],
  [49.8951,-97.1384],
  [44.6488,-63.5752],
  // 2 · East and Southeast Asia
  [34.668,135.502],
  [43.062,141.354],
  [35.159,129.16],
  [30.658,104.066],
  [3.158,101.712],
  // 3 · Oceania
  [-37.818,144.969],
  [-27.47,153.026],
  [-31.953,115.861],
  [-36.849,174.763],
  [-41.29,174.782],
  // 4 · Latin America
  [-23.5614,-46.6559],
  [-34.6037,-58.3816],
  [-33.4489,-70.6693],
  [8.9824,-79.5199],
  [6.2442,-75.5812],
  // 5 · Gulf and Africa
  [25.2854,51.531],
  [29.3759,47.9774],
  [24.7136,46.6753],
  [-26.2041,28.0473],
  [-33.9249,18.4241],
  // 6 · Europe
  [53.48,-2.243],
  [52.248,21.014],
  [50.847,4.352],
  [40.417,-3.704],
  [45.464,9.19]
];
// Only these ordinary vector sections can take the additional Tier 3 finishes.
// Each section uses the open ring's mean east/south in metres, height, area
// and vertex count. Core rows include frontage length. Pacific rows give
// the facade and wall colour. The cell lookup is only a coarse filter.
const stockFronts=[
  // San Diego
  [32.7157,-117.1611,["vertical","ribbon","stone","#d8cbb6","#bfaa94","#79969e","#485a64","#c9c6bc","#aba9a1"],[
    [63.4,211.6,19,385,12],
    [-298.4,152.0,22,2388,4],
    [128.9,-160.2,22,3803,4],
    [41.3,-270.0,22,2076,4],
    [58.3,-59.0,26,939,4],
    [58.3,-28.4,28,970,4],
    [-47.1,-149.0,30,1785,7],
    [-235.6,-80.5,33,832,4],
    [-196.7,-81.8,37,1370,4],
    [150.0,180.2,37,397,8],
    [-37.8,-41.8,41,3614,12],
    [214.7,28.9,48,1338,12],
    [-114.1,-321.6,57,751,6],
    [-135.0,-274.2,85,1859,8],
    [-274.5,-152.5,86,1089,8],
    [40.9,-318.9,86,1495,4],
    [129.0,-206.4,89,1949,4],
    [-296.5,72.9,107,1919,8],
    [-200.8,-45.9,107,1148,6],
    [299.2,-63.2,22,5588,4],
    [304.5,137.9,37,1463,4],
    [294.0,37.2,84,885,6]
  ]],
  // Las Vegas · The Strip
  [36.1147,-115.1728,["vertical","vertical","screen","#e1c6a2","#c8ae90","#706c71","#79604c","#d6cabb","#b9af9e"],[
    [-232.2,195.2,19,638,10],
    [-217.3,150.1,19,352,10],
    [-214.9,-223.5,40,1714,4],
    [-252.6,-162.8,52,1682,11],
    [-228.5,-62.3,111,4913,20]
  ]],
  // Phoenix
  [33.4484,-112.074,["vertical","ribbon","screen","#dbc4a5","#b9896c","#608595","#564b45","#d5d0c4","#c0b6aa"],[
    [-147.8,-276.4,30,3305,12],
    [-75.8,-238.5,116,1761,15],
    [-50.7,228.8,17,2741,5],
    [194.6,-69.3,19,3554,4],
    [35.8,174.3,22,713,4],
    [-19.9,-144.5,37,961,5],
    [-11.0,176.0,37,1267,8],
    [168.1,-20.6,44,1675,4],
    [-67.5,175.2,52,1689,4],
    [82.3,50.7,114,2457,20]
  ]],
  // Denver
  [39.7392,-104.9903,["vertical","ribbon","stone","#d9d4c8","#b9b3a9","#738892","#464d54","#b0aeaa","#949896"],[
    [-187.8,165.5,22,1514,7],
    [-166.2,210.2,26,2605,10],
    [-83.6,102.2,41,397,4],
    [-70.1,-121.5,48,844,11]
  ]],
  // Portland · Oregon
  [45.5231,-122.6765,["vertical","ribbon","brick","#b57c66","#995e50","#658187","#454641","#999c96","#787f7c"],[
    [-336.1,-4.9,19,467,4],
    [216.1,-30.3,19,460,8],
    [50.9,-332.1,19,486,4],
    [-242.0,-14.7,26,1829,4],
    [-113.9,26.0,26,518,5],
    [103.6,-212.1,26,927,4],
    [-194.3,122.4,41,953,4],
    [110.5,86.3,44,2340,9],
    [-231.8,50.6,45,2646,7],
    [165.9,175.8,19,1842,4],
    [109.9,323.5,22,1379,6],
    [73.0,224.5,22,968,4],
    [152.5,255.3,22,952,4],
    [15.6,288.8,30,948,4],
    [64.6,246.5,30,495,4],
    [139.2,204.1,37,574,4],
    [-205.4,151.2,41,932,4],
    [124.0,244.5,41,936,4],
    [-85.7,164.3,44,985,4],
    [-89.6,324.3,48,536,4],
    [-173.6,296.2,71,953,6],
    [264.1,-107.2,22,876,4],
    [273.2,131.8,22,1790,4]
  ]],
  // Honolulu · Waikīkī
  [21.276,-157.826,["balcony","balcony","stone","#ece0cb","#d4bea2","#7d979a","#756a60","#dfd3c2","#c0afa0"],[
    [213.5,-0.9,16,326,14],
    [256.7,-39.0,22,634,10],
    [160.6,-36.8,24,390,4],
    [205.8,32.2,30,409,4],
    [306.5,-55.9,32,598,4],
    [159.8,84.9,37,593,4],
    [256.9,-164.5,44,658,4],
    [211.6,-92.7,48,501,4]
  ]],
  // Dallas
  [32.7767,-96.797,["#c6ae93","#a98b77","#637d90","#414d5b","#b6b7b6","#959a9f","vertical"],[
    [167.8,-137.0,19,1789,4],
    [133.8,-316.4,24,3419,4],
    [-78.2,-277.5,31,1396,8],
    [-292.5,-139.6,37,2201,10],
    [222.7,-249.5,59,2803,19],
    [-229.9,-212.4,74,911,4]
  ]],
  // Houston
  [29.7604,-95.3698,["#c59b81","#af8470","#7292a0","#485661","#d6d4c9","#babdb9","vertical"],[
    [-50.7,-207.5,20,3528,5],
    [65.4,167.1,25,2362,16],
    [-193.0,232.6,34,2927,8],
    [233.4,-75.2,49,3981,4],
    [-152.3,269.9,74,1066,4]
  ]],
  // Austin
  [30.2672,-97.7431,["#d0b799","#b69880","#6294aa","#416376","#c9c3b6","#aaa69d","ribbon"],[
    [45.1,-9.8,19,2083,4],
    [19.5,-191.9,19,634,5],
    [119.0,-242.5,20,1093,4],
    [-182.8,-90.4,26,2942,8],
    [108.7,-26.5,26,2759,4],
    [74.1,-108.7,33,1169,10],
    [-279.1,-111.8,41,2901,4],
    [267.0,180.3,44,1731,13],
    [286.5,135.9,52,1659,4],
    [-42.2,-205.9,63,884,6],
    [265.6,62.2,66,1660,4],
    [-303.6,-6.9,88,2473,4],
    [128.8,-273.1,106,665,4],
    [-123.2,52.9,111,1704,4],
    [-225.0,137.8,136,2005,6],
    [-278.6,-47.1,158,1609,4],
    [-110.0,12.7,196,2410,4]
  ]],
  // Atlanta
  [33.749,-84.388,["#d5cfc3","#ada9a0","#82909b","#525b66","#c9c4b9","#969696","vertical"],[
    [-302.4,-151.5,19,2037,4],
    [266.0,-9.9,22,4216,5],
    [-99.1,143.3,26,2358,8],
    [-57.1,107.1,26,3506,7],
    [-203.6,-264.0,26,3409,5],
    [-186.1,196.1,30,3021,6],
    [-32.4,185.9,33,4582,9],
    [243.3,-213.3,39,3262,22]
  ]],
  // Charlotte
  [35.2271,-80.8431,["#c3b4a1","#aa9788","#758fa1","#3f5360","#c6c5c2","#96999e","vertical"],[
    [-293.5,-89.8,18,690,4],
    [-238.7,-120.2,29,2593,4],
    [39.3,-141.4,29,3324,6],
    [121.3,-237.8,29,3131,7],
    [-192.5,-160.8,130,2035,6],
    [-249.2,-200.2,135,2514,10],
    [-183.5,109.7,20,805,8],
    [-58.3,88.7,20,874,8],
    [-128.4,-25.7,21,3643,12],
    [-200.3,27.2,24,3032,10],
    [-241.7,69.1,24,3120,16],
    [19.4,273.4,36,3318,8],
    [-196.7,211.8,60,1950,9],
    [267.3,-26.6,60,1203,4],
    [-215.4,117.5,71,1587,4],
    [147.9,106.1,80,946,4],
    [-161.7,55.0,91,2267,6],
    [-173.8,82.8,136,1139,4]
  ]],
  // Nashville
  [36.1627,-86.7816,["#ceb997","#ad9074","#778c98","#484f56","#d9d5ca","#a5a59f","ribbon"],[
    [317.2,-128.3,20,894,4],
    [-194.3,-0.2,26,353,4],
    [26.6,-171.7,26,973,4],
    [-55.9,-69.1,30,929,4],
    [262.8,8.8,32,3323,4],
    [-75.6,-106.0,39,1057,8],
    [277.0,-107.2,40,1511,4],
    [90.3,-290.8,44,2319,4],
    [146.2,-234.0,48,892,4],
    [185.0,154.9,96,4221,4],
    [325.7,-16.4,109,1469,8],
    [46.8,209.8,117,1908,8]
  ]],
  // Minneapolis
  [44.9778,-93.265,["brick","#ae8068","#d1c6b3","#8197a3","#504d49","#c4bfb6","#918e89",43],[
    [-258.2,-108.5,19,2272,4,48.11],
    [-113.8,-22.9,19,640,4,46.82],
    [80.0,-135.7,22,949,4,47.76],
    [303.8,4.6,22,2081,12,45.64],
    [150.4,42.3,26,4226,10,94.55],
    [-332.8,24.9,30,1889,6,45.21],
    [-214.0,-171.8,30,2635,4,59.32],
    [-152.8,-160.8,30,2751,6,100.0],
    [-102.6,-113.3,30,1457,4,61.18],
    [-112.5,-86.8,33,1501,6,70.69],
    [124.1,-26.9,37,1231,6,48.45],
    [74.6,-57.1,41,852,8,46.24],
    [-18.9,212.6,41,3908,4,100.55],
    [-144.8,-44.1,43,2017,6,48.11],
    [105.2,25.3,44,2805,4,59.46],
    [-183.8,-4.9,48,1878,5,47.08],
    [-76.6,324.1,63,3852,4,101.56],
    [-316.5,-8.0,80,1513,4,50.23],
    [343.1,-33.6,81,1911,8,46.46],
    [246.0,97.2,90,4180,8,89.87],
    [-311.7,-140.3,95,1125,4,47.13]
  ]],
  // Detroit
  [42.3314,-83.0458,["stone","#a16a52","#d0ba9e","#758e97","#524e48","#c8c4bb","#797e80",47],[
    [-241.0,238.2,19,737,6,42.5],
    [-214.1,-190.6,19,416,4,30.45],
    [-131.7,241.7,22,958,4,36.24],
    [-153.4,254.6,22,861,4,36.41],
    [-205.8,14.6,22,422,4,23.31],
    [-16.1,328.8,30,494,4,32.37],
    [-195.8,30.9,30,465,4,23.74],
    [-228.2,96.1,30,1931,6,57.82],
    [-222.3,-205.0,30,591,4,30.45],
    [201.2,74.4,30,4154,13,68.13],
    [-54.8,-330.3,33,2151,4,68.37],
    [-75.6,258.0,33,2299,4,63.33],
    [-214.1,234.5,33,536,4,26.69],
    [-271.7,-96.7,37,894,7,36.2],
    [-205.2,-175.0,37,677,4,31.08],
    [-230.3,-219.1,37,388,4,30.3],
    [-240.0,-232.2,37,562,6,30.1],
    [174.3,-63.0,37,370,4,30.5],
    [-172.1,-112.3,44,2216,5,70.64],
    [-178.3,145.9,48,1448,4,41.61],
    [-254.4,-187.7,50,1392,4,47.29],
    [-71.5,108.1,52,3357,4,85.28],
    [-270.6,-60.5,52,2458,11,73.8],
    [30.4,97.9,52,370,4,30.07],
    [172.5,193.2,60,2799,9,80.1],
    [-134.1,12.2,74,2357,8,73.28],
    [-156.8,190.0,95,1052,4,39.17],
    [126.7,212.1,97,1133,4,48.24],
    [27.1,277.1,130,1503,4,39.15],
    [-225.1,-115.2,134,587,4,27.58],
    [74.6,-62.6,134,901,4,30.9],
    [-144.4,125.8,173,1832,4,44.16]
  ]],
  // Pittsburgh
  [40.4406,-79.9959,["brick","#975f49","#c5b6a0","#707f89","#484846","#bcbab4","#787976",57],[
    [-85.5,-270.1,22,346,7,33.08],
    [0.9,-237.1,22,732,4,33.72],
    [-32.2,-199.2,26,495,8,27.28],
    [-252.3,191.8,26,4622,4,68.34],
    [140.5,216.7,30,1497,15,49.7],
    [-119.1,-310.4,33,646,4,32.13],
    [-32.0,-86.2,33,1995,4,73.75],
    [-200.6,-282.9,41,429,4,35.96],
    [77.3,-272.0,41,2339,16,60.73],
    [-44.1,-178.8,41,339,10,24.35],
    [-299.7,-119.2,48,1862,4,66.9],
    [68.0,325.3,48,894,4,53.25],
    [-245.6,20.4,55,1330,4,37.66],
    [-26.3,-262.4,59,2035,8,55.1],
    [-259.9,-0.5,63,3137,8,60.73],
    [-10.7,-54.8,66,998,4,35.55],
    [250.2,149.0,70,945,4,36.47],
    [-87.1,70.5,72,5012,10,71.96],
    [148.2,1.1,74,3648,18,73.48],
    [-208.9,231.7,77,691,4,33.09],
    [12.1,-141.0,85,2437,6,61.41],
    [-192.5,201.0,88,504,6,28.18],
    [104.7,-330.0,104,3225,29,60.96],
    [-71.9,-203.2,104,1158,12,30.77],
    [30.4,-168.0,145,1865,4,59.98]
  ]],
  // Kansas City
  [39.0997,-94.5786,["stone","#a96e54","#cbbca6","#77868e","#544c46","#ccc6bb","#999285",39],[
    [-64.9,-188.1,19,2316,4,64.06],
    [159.2,-42.1,19,3001,16,52.45],
    [-332.9,-48.8,22,869,6,33.81],
    [32.3,157.6,22,573,10,35.63],
    [68.9,154.8,22,605,4,40.34],
    [-14.0,-297.0,26,575,4,39.03],
    [-232.2,-43.1,30,928,4,34.85],
    [-56.5,-318.2,37,1984,4,50.55],
    [139.0,-37.1,37,895,4,32.93],
    [-223.2,-265.2,63,1030,4,35.23],
    [-163.3,-126.9,63,994,4,34.73],
    [-228.4,-129.0,97,1056,4,35.23],
    [-19.0,-168.2,103,1174,4,39.04],
    [-275.1,6.1,130,1882,5,48.23]
  ]],
  // Oakland
  [37.805,-122.271,["stone","#ae7761","#d6c8b4","#869c9d","#564f48","#cdc9bf","#898986",44],[
    [-170.2,-205.7,19,372,4,23.61],
    [-48.4,-195.0,19,2144,15,49.01],
    [-2.0,-184.3,19,1061,6,34.63],
    [115.7,-284.1,19,716,4,50.45],
    [189.6,-277.5,19,835,4,30.01],
    [-281.0,-126.8,22,370,8,23.26],
    [-73.1,-210.9,22,403,10,27.31],
    [-54.1,-163.2,22,688,6,35.05],
    [-302.7,-95.2,26,322,4,26.74],
    [-189.1,-176.1,26,587,4,31.62],
    [-159.8,-235.3,30,465,4,30.54],
    [-48.2,-127.9,43,460,5,24.07],
    [287.3,-193.6,49,711,4,44.95],
    [41.2,168.0,19,786,5,32.33],
    [94.1,40.3,19,450,6,35.47],
    [292.6,166.3,19,953,8,41.65],
    [212.2,254.5,19,455,4,29.96],
    [211.1,228.5,19,517,6,44.27],
    [175.0,138.4,22,443,4,32.33],
    [83.3,257.0,22,429,7,28.98],
    [29.3,162.8,26,322,8,29.34],
    [130.7,123.8,28,889,4,45.75],
    [-93.1,299.2,28,522,4,30.19],
    [-295.4,168.1,30,1713,6,60.74],
    [317.0,136.6,30,882,4,37.17],
    [-43.8,226.6,30,787,6,47.05],
    [-82.3,95.3,39,2079,8,52.37],
    [-225.8,26.4,44,1392,8,47.95],
    [-15.6,145.6,44,477,8,29.52],
    [44.5,31.4,44,873,6,35.42],
    [-118.7,56.5,48,1329,5,43.92],
    [-171.3,30.0,48,1302,5,43.92],
    [289.6,62.2,57,1298,6,45.21],
    [-78.0,272.9,66,1425,4,43.25]
  ]],
  // Sacramento
  [38.5816,-121.4944,["stone","#b18970","#dbd0bd","#92a4ad","#575753","#dbd9cf","#adaea6",40],[
    [-0.4,-223.3,19,4293,4,95.69],
    [-206.0,-264.1,30,1658,8,35.36],
    [-278.3,-149.3,59,4547,36,42.0],
    [-132.0,246.9,19,895,4,49.3],
    [85.7,-65.6,19,4296,16,93.52],
    [167.9,76.4,30,4811,4,97.65],
    [223.7,229.6,30,1855,7,42.58],
    [-83.7,321.3,33,941,6,50.48],
    [-262.5,-80.7,44,930,4,32.48],
    [-63.7,331.4,48,1645,6,50.19],
    [-318.5,-88.0,55,2061,4,45.58],
    [45.9,161.6,66,947,4,30.99],
    [-139.7,163.7,113,2650,4,59.67],
    [-55.0,51.7,116,2703,4,60.28]
  ]],
  // Tokyo
  [35.681,139.767,["#bcc3c5","#546678","#a9adae"],[
    [256.1,195.2,48,851,4,"ribbon","#b3b9b9"],
    [223.6,130.9,71,1452,7,"vertical","#81949f"],
    [249,-132.4,100,1827,6,"vertical","#748794"],
    [140.4,-292.7,168,2139,8,"vertical","#7b8e9e"]
  ]],
  // Seoul
  [37.566,126.978,["#d5ccc1","#595b58",null],[
    [-149.2,147,19,398,9,"screen","#beaa97"],
    [249.5,-177.9,30,710,6,"vertical","#b7aea1"]
  ]],
  // Ho Chi Minh City
  [10.776,106.701,["#e9dcc5","#647574","#bdb9ae"],[
    [22.2,-280.5,33,581,8,"vertical","#d1c7b1"],
    [-81.7,-245.5,37,1365,5,"ribbon","#d9cdb9"],
    [290.8,164,45,831,4,"balcony","#dbccaf"]
  ]],
  // Singapore · Marina Bay
  [1.284,103.86,["#e4e2d8","#57747c",null],[
    [-168.5,193.1,25,22965,13,"ribbon","#bfcac8"],
    [-40,12.4,25,16135,8,"ribbon","#bfcac8"],
    [18.7,-165.8,25,13942,19,"ribbon","#bfcac8"]
  ]],
  // Sydney Opera House
  [-33.857,151.215,["#dacbb0","#5f6159","#99978f"],[
    [-167.3,245.5,55,1632,35,"balcony","#b9ac94"]
  ]],
  // Colombo
  [6.927,79.844,["#ede7d9","#5b737b","#b7bab4"],[
    [159.7,170,135,2499,18,"balcony","#c7c6bc"],
    [187.5,252.1,225,2249,18,"vertical","#85989b"]
  ]]
];
for(const [index,[lat,lon]] of popularCentres.concat(stockFronts).entries()){
  const band=Math.floor(lat);
  for(let i=band-1;i<=band+1;i++){
    if(!deckAreas.has(i))deckAreas.set(i,[]);
    deckAreas.get(i).push([lat,lon,111320*Math.cos(lat*Math.PI/180),index<popularCentres.length?1+Math.floor(index/5):7+index-popularCentres.length]);
  }
}
function popularCell(lat,lon){
  const rows=deckAreas.get(Math.floor(lat));
  if(rows)for(const [y,x,m,region] of rows){
    const distance2=((lat-y)*111320)**2+((lon-x)*m)**2;
    // A 128 m cell extends 91 m to its corners. Check each facade
    // separately out to 350 m, keeping deck work inside the inner cells.
    if(distance2<450**2)return {popularRegion:region,stockDeckArea:distance2<255**2};
  }
  return null;
}

// Distant tiles return before the parcel and neighbour passes. Give the
// horizon the same 128 m location hints without running a second survey.
export function previewFinishes(cells,coords){
  towerSections(cells,coords);
  for(const [key,{houses}] of cells){
    if(!houses.length)continue;
    const [i,j]=key.split(',').map(Number);
    const centre=coords(i*128+64,j*128+64),place=districtLook(...centre);
    if(!place)continue;
    const context={place,...popularCell(...centre)};
    for(const h of houses){
      if(h.lift||h.tiered)h.raisedContext=context;
      if(!h.streetscape&&!h.authored&&!h.model&&!h.campusArt&&!h.lift&&!h.part&&
         !h.tiered&&!h.profile&&!preserved(h))h.streetscape=context;
    }
  }
}

// Work from local patterns, never a list of cities. Nearby street names
// describe historic lanes even where individual buildings are unmapped.
export function characterize(cells,names,coords){
  towerSections(cells,coords);
  let han=0,kana=0,french=0,south=0,lowlands=0,central=0,streets=0;
  const old=[],grid=[],streetsSeen=new Set();
  for(const [name,x,z] of names){
    if(/[\u3400-\u9fff]/u.test(name))han++;
    if(/[\u3040-\u30ff]/u.test(name))kana++;
    // A named road may span dozens of vector tile segments.
    // Count its vocabulary once, keeping all points for proximity below.
    if(!streetsSeen.has(name)){
      streetsSeen.add(name);
      if(/^(Rue|Quai|Allée|Chemin|Impasse|Place|Boulevard) (de |des |du |la |aux |[A-ZÉ])/u.test(name))french++;
      if(/^(Calle|Carrer|Rua|Travessa|Praça|Piazza|Via|Plaza|Passeig|Largo) /i.test(name))south++;
      if(/(?:straat|gracht|kade|plein|steeg|laan|dijk)$/i.test(name))lowlands++;
      if(/(?:straße|strasse|gasse|platz|allee)$/i.test(name))central++;
      if(/ (Street|Road|Lane|Crescent|Terrace|Avenue)$/i.test(name))streets++;
    }
    if(/胡同|四合院|牌楼|宮殿|宫殿|故宫|王府|古街|古城|寺庙|古迹|古蹟|hutong/i.test(name))old.push([x,z]);
    if(/\b(?:avenue|broadway|\d+(?:th|st|nd|rd) street)\b/i.test(name))grid.push([x,z]);
  }
  const localScript=han>8&&han>names.length*.32;
  const japanese=kana>=8&&kana>han*.13;
  const stoneBlocks=french>=16;
  for(const [key,data] of cells){
    const [i,j]=key.split(',').map(Number);
    let high=0,total=0,homes=0,flats=0,small=0,built=0,mid=0,observed=0,gables=0,hips=0;
    let examples,walls,roofs,dated=0,early=0,specified=0,brick=0;
    // Read only source finishes in the neighbourhood pass. These small
    // distributions are shared by the block and never become mapped tags.
    for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
      const group=cells.get(u+','+v);
      if(group)for(const b of group.houses){
        total++;
        if(b.height>=24)high++;
        if(b.part||b.lift||b.tiered||b.size<25||b.size>1500)continue;
        // Hand-authored ordinary buildings can supply a roof family.
        // Never use an inferred neighbour, landmark or secondary volume.
        if((b.authored||b.campusArt||b.profile)&&!b.inferred&&!b.stepped&&!b.paletteTile&&
           !b.metadata?.historic&&(!b.kind||b.kind==='residential')&&b.height<17&&b.size<600&&
           (b.shape==='gabled'||b.shape==='hipped'||b.shape==='flat')&&b.rim.length===1)
          (examples??=[]).push(b);
        built+=b.size;
        if(b.height<10&&b.size<145)small++;
        if(b.height>=10&&b.height<24)mid++;
        if(b.shape&&!b.inferred&&!b.stepped&&!b.model&&b.height<17&&b.size<600){
          observed++;
          if(b.shape==='flat')flats++;
          else if(b.shape==='gabled')gables++;
          else if(b.shape==='hipped')hips++;
        }
        if(b.height<25&&(!b.kind||b.kind==='residential')&&!b.model&&!b.authored&&!b.campusArt){
          const meta=b.metadata;
          if(meta?.year>0){dated++;if(meta.year<1945)early++}
          const material=meta?.['building:material'];
          if(material){
            specified++;
            if(/^(brick|bricks|brickwork|red_brick|yellow_brick|buff_brick)$/i.test(material))brick++;
          }
          if(b.colour)(walls??=[]).push(b.colour);
          if(b.tile&&!b.paletteTile)(roofs??=[]).push(b.tile);
        }
        if(!b.kind&&!b.part&&!b.lift&&b.height<=13&&b.size>=55&&b.size<=350)homes++;
      }
    }
    const dense=high>=6&&high>=total*.23;
    // Street vocabulary can bias an estimated finish, never a material
    // tag or a building's dimensions. Use density and height to separate
    // different kinds of streets within the same region.
    const compact=small>=12&&small>=total*.44;
    const urban=built>40000||mid>=8&&mid>total*.42;
    const fabric=dense?'central':japanese?'compact':localScript?'urban':
      lowlands>=6&&lowlands>south&&lowlands>french?'canal':
      south>=6&&south>french?(urban||compact?'plaza':'terracotta'):
      stoneBlocks?'stone':urban?'urban':compact?'compactLots':
      homes>=6&&homes>=total*.45?'garden':'mixed';
    // Weak context affects joinery and colour only. Keep it independent
    // of density so a taller block does not erase the street's character.
    const joinery=japanese?'screen':localScript?'panel':
      lowlands>=6&&lowlands>south&&lowlands>french?'canal':
      south>=6&&south>french?'shutter':central>=6?'render':
      french>=6?'stone':streets>=6?'sash':null;
    // Resolve once per occupied 128 m block, including streamed infill.
    const centre=coords&&data.houses.length?coords(i*128+64,j*128+64):null;
    const place=centre?districtLook(...centre):null;
    const district={fabric,joinery,place,...(centre&&popularCell(...centre)),wallTone:middleTone(walls),roofTone:middleTone(roofs),
      old:dated>=5&&early*4>=dated*3,
      brick:specified>=5&&brick*4>=specified*3,walls:walls?.length>=4?walls:null,roofs:roofs?.length>=4?roofs:null,
      flat:flats>=5&&flats>=total*.6,
      roof:observed<4?null:flats*3>=observed*2?'flat':gables*3>=observed*2?'gable':
        hips*3>=observed*2?'hip':null};
    const near=(dots,r)=>dots.some(([x,z])=>(x-i*128-64)**2+(z-j*128-64)**2<r*r);
    const lanes=localScript&&near(old,205);
    const avenue=near(grid,350);
    for(const h of data.houses){
      if(preserved(h)||h.authored||h.campusArt||h.styleInfo?.spec)continue;
      if(h.lift||h.tiered)h.raisedContext=district;
      if(!h.part&&!h.lift&&!h.model&&!h.authored&&!h.profile&&!h.campusArt&&!h.tiered)h.streetscape=district;
      const name=h.name||'';
      if(examples?.length>=2&&h.streetscape===district&&!h.shape&&!h.inferred&&
         !h.metadata?.architecture&&!h.metadata?.historic&&(!h.kind||h.kind==='residential')&&
         h.size>=25&&h.size<=600&&h.height<17&&h.rim.length===1&&!district.roof){
        let shape,first,votes=0;
        for(const e of examples){
          if(e===h||e.rim===h.rim||(e.x-h.x)**2+(e.z-h.z)**2>85**2||
             Math.abs(e.height-h.height)>3.6||e.size<h.size*.55||e.size>h.size*1.8||
             e.metadata?.use&&h.metadata?.use&&e.metadata.use!==h.metadata.use)continue;
          if(first&&(first.x-e.x)**2+(first.z-e.z)**2<9)continue;
          if(shape&&shape!==e.shape){votes=0;break}
          first??=e;shape=e.shape;votes++;
        }
        if(votes>=2)h.streetscape={...district,roof:shape==='gabled'?'gable':shape==='hipped'?'hip':'flat',nearbyHandmade:true};
      }
      const historic=localScript&&/寺$|道观$|神社$|大殿$|宫$|皇庙$|佛堂$/.test(name);
      if(historic&&!h.kind){h.kind='place_of_worship';h.style='traditional'}
      const low=h.height<15&&!['industry','clinic','station'].includes(h.kind);
      const hall=historic||localScript&&h.kind==='place_of_worship'&&['buddhist','taoist','shinto','traditional'].includes(h.style);
      const lane=low&&localScript&&(lanes||h.rim.length>1&&h.size>240);
      const row=!localScript&&avenue&&h.height<29&&h.size<750;
      // Avoid turning every small avenue home into a mid-rise brick facade.
      if(row&&!japanese&&!stoneBlocks&&!dense&&homes>=12&&homes>=total*.45&&
         !h.kind&&!h.name&&!h.part&&!h.lift&&!h.model&&!h.profile&&!h.campusArt&&
         !h.styleInfo&&!h.design&&!h.outlets?.length&&!h.metadata?.historic&&
         !h.metadata?.architecture&&h.rim.length===1&&h.height<=13&&h.size>=55&&h.size<=350){
        const ring=h.rim[0];
        let longest=0,c=1,s=0;
        for(let n=0;n<ring.length;n++){
          const a=ring[n],b=ring[(n+1)%ring.length];
          const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
          if(length>longest){longest=length;c=dx/length;s=dz/length}
        }
        // A light well or bay can split both long walls. Use the full spans
        // along the wall axes, even when the longest edge is the frontage.
        let u0=Infinity,u1=-Infinity,v0=Infinity,v1=-Infinity;
        for(const [x,z] of ring){
          const u=x*c+z*s,v=z*c-x*s;
          u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v);
        }
        const depth=Math.max(u1-u0,v1-v0),width=Math.min(u1-u0,v1-v0);
        if(!h.shape&&depth>=12&&h.size/depth<=9&&width<=10.5&&h.size>=.7*width*depth)h.design='rowhouse';
        continue;
      }
      if(hall||lane)h.design=hall?'hall':japanese?'timber':'court';
      else if(japanese&&low&&!h.kind&&h.size<300)h.design='compact';
      else if(stoneBlocks&&!h.kind&&h.height>=11&&h.height<30&&h.size>85)h.design='limestone';
      else if(row)h.design='brick';
      else if(h.height>28||dense&&h.height>16)h.design=avenue&&h.height<70?'masonry':'glass';
      else if(dense||localScript)h.design='urban';
    }
  }
}

const schemes={
  rowhouse:[['#e5daca','#c2d1cd','#d9c5b9'],'#625b58','#61574f'],
  compact:[['#eee7d9','#d3d2c9','#c3b6a6'],'#465160','#62594f'],
  limestone:[['#e9dcc3','#e7d5b7','#e8dfce'],'#586477','#968574'],
  court:[['#a69e90','#c1b7a6','#938e88'],'#465267','#903e30'],
  timber:[['#dfd0b7','#f0debf','#c69770'],'#394663','#5c3a32'],
  hall:[['#bc4336','#aa4234','#c65539'],'#df9e39','#762e2e'],
  brick:[['#a05747','#975140','#b57455'],'#514353','#5d3940'],
  masonry:[['#b99c86','#c7b5a1','#d2bea0'],'#514c57','#7d6358'],
  glass:[['#7193ac','#709a9d','#587591'],'#374c62','#37526a'],
  urban:[['#d6cbbd','#dec5af','#d3d6cd'],'#657480','#63677a']
};
// Neighbour evidence is a rendering hint only. Never feed it back into
// matching, survey coverage, roof sampling or subsequent votes.
export function nearbyFinish(neighbours,field){
  if(!neighbours||neighbours.length<3)return;
  const counts=new Map();
  let total=0,most=0,result;
  for(const sample of neighbours){
    const value=sample[field];
    if(!value)continue;
    total++;
    const n=(counts.get(value)||0)+1;
    counts.set(value,n);
    if(n>most){most=n;result=value}
  }
  if(most>=3&&most*3>=total*2)return result;
}

const plaster=['#e6ddc9','#c6d3cf','#dad3c7','#ebd4b7','#c9b5a4','#e9e5dc','#c7beb2','#d6b7a1'];
const masonry=['#cbb8a4','#d9cebc','#c8c4bd','#ddd5c3','#c8b4a8','#d6c2ad','#b6b6af','#e5ddcf'];
const lowRoof=['#635953','#656971','#7b685e','#915b49','#555b62','#796e65','#766059','#615e5a'];
const flatRoof=['#95918b','#aca9a0','#838381','#797977','#94999b','#b4b1a8','#827f79','#9f9b92'];
const clayRoof=['#a85a42','#98523b','#b26348','#ad654c'];
// Fallback swatches only. Preserve variation within the same row and
// between blocks. Separate palette indices keep roofs independent.
const finishes={
  canal:['#874e40','#784336','#b36646','#d6c4a8','#a35a43','#69433b','#b38a67','#e6dfcf'],
  plaza:['#ebd7ae','#c18161','#ded8c5','#e9b776','#e7dfcd','#bd8e7d','#c4c8b9','#f2e6ce'],
  terracotta:['#f0e6d3','#e8d4b1','#f3eddb','#c9d8d3','#d6ac84','#f1ddc7','#e1bd9d','#e7e6de'],
  stone:['#dfd4bc','#dac9ae','#e7ddc7','#d3bfab','#e4d9c2','#b5ab9f','#e8e3d6','#c8bda8'],
  compact:['#ebe8df','#b8b6b0','#e1d7be','#929ca1','#f0e8da','#857267','#cbc3bb','#bfcdc7'],
  garden:['#e2dcc7','#b4c4c7','#d2c4b3','#bac7ae','#e7d3b4','#ebebe3','#a4b4ba','#d4b6a7'],
  compactLots:['#cfb9a2','#dee2d4','#bbc7bd','#e7d8c2','#ccaa93','#ece4d5','#c4b8ab','#b6b5a8'],
  urban:['#c5b6a7','#ece3d4','#adaeab','#d2c4b5','#bba18d','#d8d8cf','#c9c7b8','#ded0bc'],
  central:['#8f9a9e','#b9bcb8','#d5c9b7','#ada699','#d7d6cf','#979691','#c4af95','#b8c2c2']
};
const slateRoof=['#454e58','#646a72','#495767','#6a7175','#576168','#4f555e','#686967','#4f5867'];
const brickCoat=['#a75f4c','#b7735e','#ad6752','#975846'];
// Use a robust local centre, so one painted storefront cannot tint a block.
// Compute once per cell from source samples only. Never write inferred paint
// into a neighbour vote, an imagery record or a mapped material.
const hexTone=/^#[0-9a-f]{6}$/i;
function middleTone(samples){
  if(!samples||samples.length<4)return;
  const colors=samples.filter(v=>hexTone.test(v)).map(v=>parseInt(v.slice(1),16));
  if(colors.length<4)return;
  return [16,8,0].map(k=>colors.map(v=>v>>k&255).sort((a,b)=>a-b)[colors.length>>1]);
}
function harmonize(color,anchor){
  if(!anchor||!hexTone.test(color))return color;
  const n=parseInt(color.slice(1),16);
  let out=0;
  for(let i=0;i<3;i++){
    const v=n>>(16-i*8)&255;
    out=out*256+Math.round(v+Math.max(-32,Math.min(32,(anchor[i]-v)*.42)));
  }
  return '#'+out.toString(16).padStart(6,'0');
}
// Transfer the wall, trim and roof relationships of Sotokanda commercial
// fronts, Sogyeok lanes and Saint-Honoré stone blocks. No landmark details.
const steel=['#bbc3c3','#c7c8c4','#aebabb','#d3d2c9'];
const render=['#e6dfd1','#d6cfc1','#ece6d9','#dcd6ca'];
const limestone=['#e2d6c2','#d6c8b5','#e7dfd0','#dcd1c1'];
// Broad oblique-photo cues, never an identification of a particular facade.
// Family numbers are private keys into the reference notes in COVERAGE.md.
const cityTones=[
 ['#b5baba','#dddcd4','#4c5965','#858f99'],
 ['#ccd0ce','#55585e','#a38e80','#757477'],
 ['#bcb5a4','#60858b','#b18b7a','#677594'],
 ['#e6e4de','#d5d7d7','#efede7','#dcdedc']
];
function skylineFamily([lat,lon],b){
 if(lat>35.68&&lat<35.70&&lon>139.682&&lon<139.703)return 0;
 if(lat>37.558&&lat<37.576&&lon>126.969&&lon<126.989)return 1;
 if(lat>31.223&&lat<31.242&&lon>121.46&&lon<121.486)return 2;
 if(lat>37.503&&lat<37.522&&lon>127.08&&lon<127.115&&b.height<145&&
    (b.residential||b.kind==='residential'||/^(apartments|residential)$/.test(b.metadata?.use)))return 3;
}
// Give unsurveyed academic stock local finishes. Anonymous shells only
// qualify on mapped grounds or in a referenced core. Never reinterpret mapped homes or retail as schools.
function academicFinish(b,look,seed,coords){
  const c=b.streetscape,m=b.metadata;
  const school=b.kind==='school'||b.kind==='library';
  const grounds=b.campusGround;
  if(!c?.place||!coords||seed==null||(!school&&(!c.place.campus&&!grounds||b.kind||b.size<200))||
     b.height<3||b.height>32||b.size<60||b.residential||b.residence||b.outlets?.length||
     b.styleInfo&&!b.styleInfo.stockAcademic||b.arcade||b.collegiate||b.profile||
     preserved(b)||b.authored||b.campusArt||b.model||b.lift||b.part||b.tiered||
     b.stepped||b.edited||b.draw||b.heritage||b.east||b.kp||b.reviewedShell||
     b.houseDistrict||b.entryId||b.surveyHeight||b.measured||c.nearbyHandmade||
     b.detailTier!=null&&b.detailTier!==4||m?.historic||m?.architecture||m?.year||
     b.design&&!ordinaryDesigns.has(b.design)||m?.use&&!/^(yes|school|college|university|library)$/.test(m.use))return;
  const nearby=c.place.campus&&campusAt(...coords(b.x,b.z));
  const core=nearby&&(!nearby.requiresGround||grounds)?nearby:null;
  if(!core&&!school&&!grounds)return;
  const local=core||buildingFinishFor(c.place,seed,b);
  // Keep local materials on campus. Use repeated bays and subdued
  // trim on otherwise anonymous wings instead of residential balconies.
  const pattern=core||!grounds?local:{...local,
    facade:local.facade==='balcony'||local.facade==='shutter'?'ribbon':local.facade,
    wall:harmonize(local.wall,[204,199,185]),second:harmonize(local.second,[191,182,166])};
  // A campus boundary alone says nothing about the roof. Retain
  // the existing shape, texture and local material unless there is
  // a more specific campus reference.
  const base=!school&&blockFinish(b,{...look},seed,coords);
  const out=base&&!core?base:{...look};
  // Retain the standard fitter and its clearance checks for anonymous
  // detached stock. A campus palette must not erase a roof hint.
  if(base&&core){
    if(base.roofHint)out.roofHint=pattern.roof==='deck'?'flat':pattern.roof==='clay'?'hip':'gable';
  }
  const flat=b.shape?b.shape==='flat':look.mode==='flat'||!b.pitched||b.height>16;
  const tones=inferredFinish(pattern,seed,false,flat);
  if(!b.colour&&!b.nearCoat&&!m?.['building:material']&&!b.glass&&!c.wallTone&&!c.brick&&b.design!=='brick'){
    out.coat=tones.wall;out.frame=pattern.trim;out.wallTier=3;
    if(!school||grounds)out.districtStyle=pattern;
  }
  if((core||school)&&!b.tile&&!b.nearTile&&!b.roofEvidence&&!b.roofPhoto&&!b.roofWarm&&!m?.roofMaterial&&!c.roofTone){
    out.tile=tones.tile;out.roofTier=3;
    if(!b.shape&&!b.roofHeight&&!b.pitchedRoof&&!m?.roofShape&&!c.roof)out.roofPattern=pattern;
  }
  if(core&&(out.wallTier===3||out.roofTier===3))out.campusStyle=core.name;
  return out;
}
// Keep low-rise cues on the street. A shuttered district can also
// contain glazed offices. Use the same choice on streets and rail views.
function frontagePattern(pattern,b,seed){
  const base=pattern.facade,variant=seed>>>24&7;
  let facade=base;
  const housing=b.kind==='residential'||b.residential||/^(apartments|residential)$/.test(b.metadata?.use);
  if(b.height>30||b.design==='glass'){
    if(housing&&b.design!=='glass')facade=base==='balcony'||variant<5?'balcony':'vertical';
    else if(base==='vertical'||base==='ribbon'){
      if(variant<2)facade=base==='vertical'?'ribbon':'vertical';
    }else if(b.height>48||b.design==='glass'||base==='shutter'){
      facade=variant<4?'vertical':'ribbon';
    }
  }else if(b.height>=14&&base==='shutter'){
    facade=housing||variant<5?'balcony':'screen';
  }else if(b.height<=10&&base==='ribbon'){
    facade=variant<5?'plain':'vertical';
  }
  return facade===base?pattern:{...pattern,facade};
}
// Small polygons on the skyline are often repeated piers, narrow wall
// returns or coping. Keep one palette per block. Give them no frontage,
// windows, roof plant, guessed use, entrance or extra floor.
function smallFinish(b,look){
  const c=b.raisedContext||b.streetscape,m=b.metadata;
  if(!c?.place||!(b.size>=.15&&b.size<10&&b.height>=9)||b.part||b.colonnade||
     b.mappedPost||b.mappedCanopy||b.stepped||b.model||b.profile||b.campusArt||
     b.authored||b.styleInfo||preserved(b)||b.edited||b.draw||b.heritage||b.east||
     b.kp||b.reviewedShell||b.houseDistrict||b.entryId||b.surveyHeight||b.measured||
     b.protected||b.detailTier!=null&&b.detailTier!==4||b.fittings?.length||
     c.nearbyHandmade||m?.historic||m?.architecture||m?.year||b.outlets?.length||
     b.kind&&!ordinaryUses.has(b.kind)||b.design&&!ordinaryDesigns.has(b.design))return look;
  const p=c.place.weight>=.5&&c.place.city||c.place.region;
  if(!p)return look;
  const rise=b.height-(b.lift||0);
  const band=rise<3,slender=rise>6*Math.sqrt(b.size);
  if(!b.colour&&!b.nearCoat&&!b.glass&&!m?.['building:material']){
    // Shade the fascia below a deck. Soften very narrow verticals toward
    // the regional trim instead of assigning each shaft a random paint.
    const wall=band?shadeTone(p.deck,-14):slender?harmonize(p.wall,
      [16,8,0].map(k=>parseInt(p.trim.slice(1),16)>>k&255)):p.wall;
    look.coat=harmonize(wall,c.wallTone);
    look.wallTier=3;
  }
  if(!b.tile&&!b.nearTile&&!b.roofWarm&&!b.roofEvidence&&!b.roofPhoto&&
     !m?.roofMaterial&&!m?.roofShape&&!b.shape&&!b.roofHeight&&!b.pitchedRoof){
    look.tile=harmonize(p.deck,c.roofTone);
    look.roofTier=3;
  }
  return look;
}

// A raised volume is not a new address. Share only finish hints, never
// the height, ground datum, entrance or use of the supporting building.
function raisedFinish(b,look,seed,coords){
  const c=b.raisedContext,m=b.metadata;
  if(!c?.place||seed==null||!(b.lift||b.tiered)||b.size<10||b.part||b.colonnade||
     b.mappedPost||b.mappedCanopy||b.stepped||b.model||b.profile||b.campusArt||
     b.authored||b.styleInfo||preserved(b)||b.edited||b.draw||b.heritage||b.east||
     b.kp||b.reviewedShell||b.houseDistrict||b.entryId||b.surveyHeight||b.measured||
     b.protected||b.detailTier!=null&&b.detailTier!==4||b.fittings?.length||
     c.nearbyHandmade||m?.historic||m?.architecture||m?.year||
     b.kind&&!ordinaryUses.has(b.kind)||b.design&&!ordinaryDesigns.has(b.design))return;
  if(b.anchor&&coords){
    const [lat,lon]=coords(b.anchor.x,b.anchor.z);
    seed=(Math.imul(Math.round(lat*1e5),73856093)^Math.imul(Math.round(lon*1e5),19349663))>>>0;
  }
  const pattern=buildingFinishFor(c.place,seed,b),rise=b.height-(b.lift||0);
  const thin=rise<3,high=b.height>30;
  const tones=inferredFinish(pattern,seed,high,!b.shape||b.shape==='flat');
  if(!b.colour&&!b.nearCoat&&!b.glass&&!m?.['building:material']&&!c.wallTone){
    look.coat=thin?shadeTone(tones.tile,-13):tones.wall;
    look.wallTier=3;
    if(!thin&&b.size>=35&&b.design!=='brick'&&b.design!=='limestone'){
      look.districtStyle=pattern;
      look.frame=pattern.trim;
      if(b.height>=65&&rise>=12&&!b.residential&&b.kind!=='residential'&&
         (pattern.facade==='vertical'||pattern.facade==='ribbon')){
        look.towerSkin=pattern.facade==='vertical'?12:13;
        look.coat=shadeTone(pattern.glass,((seed>>>13)&31)-15);
      }
    }
  }
  if(!b.tile&&!b.nearTile&&!b.roofWarm&&!b.roofEvidence&&!b.roofPhoto&&
     !m?.roofMaterial&&!m?.roofShape&&!c.roofTone&&!b.shape&&!b.roofHeight){
    look.tile=tones.tile;
    look.roofTier=3;
  }
  return look;
}
// City aerials show repeated slopes across ordinary mid-rise blocks.
// This is a Tier 3 transfer within the existing city blend only.
const towerOnlyDistricts=new Set(['Almaty','Ulaanbaatar','Weifang','Shenyang','Jinan','Zhengzhou',
  'Fortaleza','Maracaibo','Dallas','Calgary','Edmonton','Jacksonville','Fort Worth','San Antonio','Phoenix','Barranquilla',
  'Maputo','Pretoria','Thāne','Navi Mumbai','Lucknow','Vadodara','Rasapūdipalem',
  'Faridabad','Rājkot','Dombivali','Virār','Dhanbad','Vijayawada','Visakhapatnam','Raipur',
  'Yokohama','Taichung','Daejeon','Sendai','Pyongyang']);
// Use the same limits for infill, raised structures, schools and
// ordinary blocks. Explicit campus examples still take precedence.
function buildingFinishFor(place,seed,b){
  const areaPattern=finishFor(place,seed,b);
  if(areaPattern?.name==='New Territories'&&
     (b.height>13||b.size>420||b.kind&&b.kind!=='residential'||
      b.metadata?.use&&!/^(yes|house|detached|residential|apartments)$/.test(b.metadata.use)))return place.region;
  // Apartment tower views give little evidence for the
  // smaller homes nearby. Retain regional finishes there.
  const smallHouse=b.height<=13&&b.size<=420&&
    towerOnlyDistricts.has(areaPattern?.name);
  // Keep some pitched and sheet roofs among concrete terraces and
  // clay tiles. This stable mix is an estimate for small homes only.
  const mixedHome=b.height<=13&&b.size<=420&&(seed>>>10&3)===0&&
    (areaPattern?.name==='Chennai'||areaPattern?.name==='Surabaya'||
     areaPattern?.name==='Coimbatore'||areaPattern?.name==='Madurai'||areaPattern?.name==='Tirunelveli'||
     areaPattern?.name==='Tiruchirappalli');
  // Single examples of tiled houses and market sheds are weak
  // evidence for the rest of a street. Keep most local terraces.
  const occasional=b.height<=13&&b.size<=420&&(seed>>>10&3)!==0&&
    (areaPattern?.name==='Jamshedpur'||areaPattern?.name==='Kalyān'||areaPattern?.name==='Khulna'||areaPattern?.name==='Ranchi'||
     areaPattern?.name==='Haiphong');
  return smallHouse||mixedHome||occasional?place.region:areaPattern;
}
// A tile or sheet color alone does not locate a ridge. Keep the
// regional pitch choice unless the reference also supports its form.
const regionalPitch=new Set(['Bekasi','Bandung','Medan','Depok','Tangerang','Semarang',
  'Batam','Jepara','Pekanbaru','Bandar Lampung','Bogor','Fukuoka','Kobe','Mandalay','Cần Thơ','Biên Hòa']);
const ridgeDistricts=new Set([
  'Hefei','Dalian','Qingdao',
  'Ankara','Bursa','Amsterdam','Budapest','Copenhagen','Dublin','Edinburgh','Istanbul',
  'Krakow','Lisbon','London','Lyon','Marseille','Milan','Munich','Paris',
  'Porto','Prague','Rome','Stockholm','Vienna','Zurich'
]);
// Tier 3 paint for anonymous downtown stock. Call only inside blockFinish,
// after its ownership, part, survey, design and detail checks.
const downtownStock=[
  [49.2827,-123.1207,72300,'Howe',  '#d1c8b5','#a7b9b8','#a6a59e','#d6dbd6','#537c87','ribbon'],
  [51.0486,-114.0708,69980,'Seventh','#baa688','#b3aba3','#bdb8a9','#65574c','#455869','vertical'],
  [34.0522,-118.2437,92230,'Broadway', '#ded7c9','#bca994','#cfcabe','#685f54','#77868b','stone'],
  [49.8951,-97.1384,71710,'Portage','#c6b496','#a69074','#878983','#534e46','#68747a','stone'],
  [44.6488,-63.5752,79190,'Granville','#a36d55','#c9b699','#7f8988','#493f39','#557782','brick']
].map(([lat,lon,scale,name,wall,second,deck,trim,glass,facade])=>
  ({lat,lon,scale,name,wall,second,deck,trim,glass,facade,roof:'deck',slope:deck}));

function downtownFinish(b,c,point){
  const m=b.metadata;
  if(!point||!c.place||!(b.height>=18&&b.height<=105&&b.size>=420&&b.size<=2700)||
     b.unknown||b.name||m?.name||b.landmark||b.claimed||b.protected||b.plan||b.enclave||b.rh||b.entry||b.hidden||
     b.coverageTier!=null&&b.coverageTier!==4||b.towerSection||b.previewPart||b.partSlope||
     b.mappedPost||b.mappedCanopy||b.steps||b.colonnade||b.fittings?.length||
     b.campusGround||c.place.campus||c.nearbyHandmade||c.old||c.brick||c.wallTone||c.roofTone||
     b.colour||b.glass||b.nearCoat||b.tile||b.nearTile||b.roofWarm||b.roofEvidence||b.roofPhoto||
     b.pitched||b.pitchedRoof||b.roofHeight||b.shape&&b.shape!=='flat'||c.roof&&c.roof!=='flat'||
     m?.['building:material']||m?.year||m?.roofShape||m?.roofMaterial||
     b.residential||b.residence||b.tenants?.length||b.outlets?.length||b.listing||b.booked||
     b.interiorDoors||b.mountedFloor||b.design&&!/^(urban|compact|masonry|glass)$/.test(b.design)||
     b.kind&&!/^(office|commercial|shop)$/.test(b.kind)||
     m?.use&&!/^(yes|office|commercial|retail|shop)$/.test(m.use))return;
  const [lat,lon]=point;
  for(const p of downtownStock){
    const y=(p.lat-lat)*111320;
    if(Math.abs(y)>349)continue;
    const x=(lon-p.lon)*p.scale,d=x*x+y*y;
    if(!(d>145**2&&d<349**2))continue;
    // Leave civic, hotel, arena and signature tower clusters alone.
    if(p.name==='Broadway'&&(x>-285||Math.abs(y)>70||b.height>50)||
       p.name==='Howe'&&(y<65||x>235||x<0&&y<155||x<0&&x>-180||b.height>80)||
       p.name==='Seventh'&&(y>0||x< -205||x>230)||
       p.name==='Portage'&&(Math.abs(x)<165||y< -120||y>230)||
       p.name==='Granville'&&(x<90||x>250||y<65||y>310))continue;
    if(p.name==='Granville'&&b.height>=32)
      return {...p,facade:'ribbon',wall:'#ab8067',trim:'#434d52'};
    if(p.name==='Portage'&&b.height>=40)return {...p,facade:'vertical',trim:'#bda987'};
    return p;
  }
}

// Call only after blockFinish's ordinary-stock guards, never to select a roof form.
// Origin, area range, height range, wall pair, deck, frame, glazing, dominant bays.
const districts=[
  [34.668,135.502,65,520,8,36,'#d6ccc0','#a4897b','#a6a5a1','#494341','#647984','vertical'],
  [43.062,141.354,160,1950,11,60,'#d2d3cf','#acaeaf','#979fa2','#424d5a','#628598','ribbon'],
  [35.159,129.16,140,2050,11,85,'#ece9df','#cedbdc','#96aaa6','#53717c','#509ca4','vertical'],
  [30.658,104.066,165,1600,11,46,'#cfc3ae','#ac9f8b','#918980','#514f4a','#67767b','screen'],
  [3.158,101.712,450,2300,32,160,'#ced6d2','#b6aa96','#929c97','#385458','#367c87','vertical']
];
function popularFive(b,coords){
  const c=b.streetscape,m=b.metadata;
  if(!coords||!c?.place||c.place.campus||c.nearbyHandmade||c.wallTone||c.brick||
     b.name||m?.name||b.landmark||b.booked||b.listing||b.enclave||b.rh||b.claimed||b.protected||b.authored||b.part||b.previewPart||
     b.towerSection||b.hidden||b.entry||b.mountedFloor||b.interiorDoors||b.plan||b.residence||
     b.residential||b.tenants?.length||b.coverageTier!=null&&b.coverageTier!==4||
     b.mappedCanopy||b.mappedPost||b.steps||b.colonnade||b.partSlope||b.rim?.length!==1||
     b.colour||b.glass||b.nearCoat||m?.['building:material']||m?.year||b.design==='brick'||
     b.kind&&!/^(office|commercial|shop|hotel)$/.test(b.kind)||
     m?.use&&!/^(yes|office|commercial|retail|shop|hotel)$/.test(m.use))return;
  const [lat,lon]=coords(b.x,b.z);
  if(!(lon>=104&&lon<=142&&lat>=3&&lat<=44))return;
  for(let i=0;i<districts.length;i++){
    const [a,o,min,max,low,high,wall,second,deck,trim,glass,base]=districts[i];
    if(Math.abs(lat-a)>.0032||Math.abs(lon-o)>.0044)continue;
    const x=(lon-o)*111320*Math.cos(a*Math.PI/180),y=(a-lat)*111320;
    if(x*x+y*y>122500||!(b.size>=min&&b.size<=max&&b.height>=low&&b.height<=high))return;
    // Preserve the canal frontage, municipal core, beach, square and KLCC complex.
    if(i===0&&Math.abs(y+115)<55||i===1&&x>-85&&x<160&&y>-145&&y<180||
       i===2&&y>-30||i===3&&x<-100&&y<-50||i===4&&(x*x+y*y<210**2||x>0&&y>-180))return;
    const facade=i===0&&b.size>275||i===2&&b.height>=48?'ribbon':base;
    return {wall,second,deck,trim,glass,facade,roof:'deck'};
  }
}

// [east, south, envelope m, outer area m²] from a single unraised exterior.
// Retain only reviewed stock. A revised footprint should fall back to the city.
const cbdStock=[
  [-37.818,144.969,'Flinders lanes','#b5aaa0','#988579','#aaa5a0','#564e4a','#566873','vertical',
    [[99,-179,33,499],[-209,-183,44,720],[189,-230,44,1370],[148,-266,44,732],[-233,-235,63,950]]],
  [-27.47,153.026,'Queen and Edward','#d8c7ad','#bfa688','#d0cdc4','#eddfc9','#435e70','ribbon',
    [[230,-108,45,1240],[137,-178,50,1081],[-127,193,37,1433],[-207,111,52,691],[271,71,63,935],[232,95,76,909],[201,60,77,903],[196,-14,90,938]]],
  [-31.953,115.861,'Perth retail core','#d9d2bf','#b7b1a5','#dedbd3','#b29c80','#61828b','ribbon',
    [[-251,223,48,555],[-187,251,52,849],[16,157,63,631]]],
  [-36.849,174.763,'Albert to Queen','#b3c2cc','#8194a2','#babdbc','#ebece6','#53799b','vertical',
    [[230,40,41,501],[148,79,41,489],[267,-10,48,779],[155,-43,55,657],[205,-107,57,505],[114,-59,63,566],[93,-99,74,752],[174,-131,76,640]]],
  [-41.29,174.782,'Te Aro north','#94989c','#60636a','#a1a7ac','#393e46','#657484','ribbon',
    [[-219,244,41,613],[-247,164,59,654],[36,231,37,1307]]]
].map(([lat,lon,name,wall,second,deck,trim,glass,facade,rows])=>({
  lat,lon,rows,scale:111319.49*Math.cos(lat*Math.PI/180),
  pattern:{name,wall,second,deck,slope:deck,trim,glass,facade,roof:'deck'}
}));

function cbdFinish(b,c,coords){
  if(!coords||!(b.height>=33&&b.height<=90&&b.size>=480&&b.size<=1500)||
     b.rim?.length!==1||b.rim[0].length>20||b.previewPart||b.towerSection||
     b.mappedCanopy||b.mappedPost||b.name||b.metadata?.name||b.category?.name||b.named||b.hidden||b.inferred||
     b.coverageTier!=null&&b.coverageTier!==4||b.tagged||b.unknown||b.levels||
     b.kind&&b.kind!=='office'&&b.kind!=='commercial'||
     b.design&&b.design!=='glass'&&b.design!=='masonry'&&b.design!=='urban'||
     b.residence||b.residential||b.outlets?.length||b.tenants?.length||b.interiorDoors||
     b.steps||b.colonnade||b.mappedEntry||b.entry||b.listing||b.booked||b.mountedFloor||b.plan||b.floorMapId||
     b.colour||b.glass||b.nearCoat||b.nearTile||b.tile||b.roofEvidence||b.roofWarm||
     b.roofPhoto||b.roofHeight||b.shape||b.pitched||b.pitchedRoof||b.fittings?.length||
     c.nearbyHandmade||c.brick||c.wallTone||c.roofTone||c.roof&&c.roof!=='flat'||
     b.metadata?.year||b.metadata?.['building:material']||b.metadata?.roofShape||
     b.metadata?.roofMaterial||b.metadata?.use&&!/^(yes|commercial|office)$/.test(b.metadata.use))return;
  const [lat,lon]=coords(b.x,b.z);
  for(const d of cbdStock){
    if(Math.abs(lat-d.lat)>.0032||Math.abs(lon-d.lon)>.0043)continue;
    const x=(lon-d.lon)*d.scale,y=(d.lat-lat)*111319.49;
    if(x*x+y*y<=350*350&&d.rows.some(([u,v,h,a])=>h===b.height&&
       Math.abs(x-u)<=3&&Math.abs(y-v)<=3&&Math.abs(a-b.size)<=a*.025))return d.pattern;
  }
}

// Tier 3 only. Use the host's fitted deck, openings, storeys and stock plan.

function southStyle(lat,lon,name,wall,second,deck,slope,trim,glass,low,upper){
  const style={name,wall,second,deck,slope,trim,frame:trim,glass,roof:'deck',facade:low};
  return {lat,lon,scale:111320*Math.cos(lat*Math.PI/180),low:style,upper:{...style,facade:upper}};
}
const paulista=southStyle(-23.5614,-46.6559,'Paulista infill','#d5cfc0','#bcb7aa','#aaa9a1','#916655','#dfdfd6','#486a70','ribbon','vertical');
const corrientes=southStyle(-34.6037,-58.3816,'Corrientes infill','#e3dace','#c5b7a6','#a7a19c','#a36050','#635950','#75848c','stone','balcony');
const republica=southStyle(-33.4489,-70.6693,'República infill','#eadbc5','#d9b69f','#b4aea1','#907e71','#665850','#889591','stone','stone');
const obarrio=southStyle(8.9824,-79.5199,'Obarrio infill','#eeeae0','#d7d8cf','#b6bab6','#a15f48','#566367','#497d83','plain','ribbon');
const conquistadores=southStyle(6.2442,-75.5812,'Conquistadores infill','#b86e54','#cc8c65','#b9aea2','#a95d46','#efe0c9','#6c8184','brick','balcony');
const sites=[paulista,corrientes,republica,obarrio,conquistadores];

function siteOf(b,coords){
  if(!coords||!(b.size>=90&&b.size<=1600&&b.height>=5&&b.height<=125)||
     b.rim?.length!==1||preserved(b)||b.name||b.metadata?.name||b.landmark||b.claimed||b.art||b.plan||b.plans||
     b.metadata?.use&&!/^(yes|residential|house|detached|apartments|terrace|office|commercial|shop|retail|hotel)$/.test(b.metadata.use)||
     b.authored||b.edited||b.model||b.draw||b.styleInfo||b.campusArt||b.profile||b.heritage||
     b.part||b.lift||b.tiered||b.stepped||b.towerSection||b.previewPart||b.surveyHeight||
     b.reviewedShell||b.houseDistrict||b.entryId||b.entry||b.mountedFloor||b.interiorDoors||
     b.listing||b.booked||b.tenants?.length||b.outlets?.length||b.residence||b.kp||b.east||
     b.enclave||b.rh||b.measured||b.hidden||b.colonnade||b.steps||b.mappedPost||b.mappedCanopy||
     b.detailTier!=null&&b.detailTier!==4||b.coverageTier!=null&&b.coverageTier!==4||
     b.metadata?.historic||b.metadata?.architecture||b.metadata?.year||
     b.streetscape?.nearbyHandmade||b.streetscape?.place?.campus)return;
  const [lat,lon]=coords(b.x,b.z);
  for(const s of sites){
    if(Math.abs(lat-s.lat)>.0032||Math.abs(lon-s.lon)>.004)continue;
    const d=((lat-s.lat)*111320)**2+((lon-s.lon)*s.scale)**2;
    if(d>=10000&&d<=122500)return s;
  }
}

// Call only at the final return of blockFinish, after all host exclusions.
function southFinish(b,look,seed,coords,deck){
  if(!look.districtStyle||look.skylineFamily!=null||b.colour||b.nearCoat||b.glass||
     b.metadata?.['building:material']||b.streetscape.wallTone)return look;
  const s=siteOf(b,coords);
  if(!s)return look;
  if(b.streetscape.stockDeckArea)fittedDecks.add(b);
  const upper=b.height>=(s===conquistadores?8:14);
  const p=upper&&!(s===paulista&&(b.residential||b.kind==='residential'||(seed>>>24&1)))?s.upper:s.low;
  const tones=inferredFinish(p,seed,b.height>30&&(s===paulista||s===obarrio),deck);
  look.districtStyle=p;
  look.frame=p.trim;
  look.coat=tones.wall;
  if(look.towerSkin===12||look.towerSkin===13){
    if(p.facade==='vertical'||p.facade==='ribbon')look.towerSkin=p.facade==='vertical'?12:13;
    else delete look.towerSkin;
  }
  if(look.roofPattern&&!b.tile&&!b.nearTile&&!b.roofPhoto&&!b.roofEvidence&&
     !b.shape&&!b.roofHeight&&!b.pitchedRoof&&!b.fittings?.length&&!b.roofWarm&&
     !b.metadata?.roofMaterial&&!b.metadata?.roofShape&&!b.streetscape.roofTone&&!b.streetscape.roof){
    look.roofPattern=p;
    look.tile=tones.tile;
  }
  return look;
}

// Tier 3 only. Call in blockFinish after the original roofHint decision.
// Lat/lon must be the building's own location, never a streetscape bin.
function gulfCapeStyle(name,facade,wall,second,deck,trim,glass){
  return {name,facade,wall,second,deck,trim,glass};
}
const souq=gulfCapeStyle('Doha infill','screen','#f1e4cd','#dbc5aa','#e3d6bd','#604332','#8d9a97');
const mirqab=gulfCapeStyle('Kuwait infill','ribbon','#d4c4a6','#e3dccb','#ccc5b2','#54514a','#617d85');
const olaya=gulfCapeStyle('Olaya infill','screen','#d8b188','#ebd6b3','#d3bf9f','#7c503a','#84796a');
const cbd=gulfCapeStyle('Joburg infill','ribbon','#d4bb93','#b38a73','#aaa9a1','#513e37','#567b89');
const eastCity=gulfCapeStyle('East City infill','vertical','#eeeae2','#b3725b','#b8bcb9','#414c51','#68838f');

const cores=new Map([
  [253,[25.2854,51.531,souq]],
  [294,[29.3759,47.9774,mirqab]],
  [247,[24.7136,46.6753,olaya]],
  [-262,[-26.2041,28.0473,cbd]],
  [-339,[-33.9249,18.4241,eastCity]]
]);
function localStock(lat,lon,a,h){
  if(!(a>=70&&a<=1900&&h>=4&&h<=80))return;
  const core=cores.get(Math.round(lat*10));
  if(!core)return;
  const [y0,x0,p]=core;
  const y=(y0-lat)*111320;
  if(Math.abs(y)>350||Math.abs(lon-x0)>.004)return;
  const x=(lon-x0)*111320*Math.cos(y0*Math.PI/180);
  if(!(x*x+y*y<=350*350))return;
  if(p===souq)return y>85&&x<145&&a<=410&&h<=12?souq:undefined;
  if(p===mirqab)return (y<0||Math.abs(x)>115)&&a>=240&&h>=14?mirqab:undefined;
  if(p===olaya)return x>80&&a<=680&&h<=10?olaya:undefined;
  if(p===cbd)return x>45&&a>=180&&h>=13&&h<=60?cbd:undefined;
  return y>125&&x<140&&a<=1200&&h>=7&&h<=24?eastCity:undefined;
}

function gulfCapeEligible(b){
  const m=b.metadata,c=b.streetscape;
  return c?.place&&!c.place.campus&&!c.nearbyHandmade&&!c.brick&&!b.name&&!m?.name&&
    !b.authored&&!b.protected&&!b.model&&!b.profile&&!b.edited&&!b.styleInfo&&!b.draw&&
    !b.campusArt&&!b.entryId&&!b.heritage&&!b.reviewedShell&&!b.houseDistrict&&!b.kp&&!b.east&&
    !b.hidden&&!b.entry&&!b.listing&&!b.residence&&!b.enclave&&!b.rh&&!b.tenants?.length&&!b.booked&&
    !b.mountedFloor&&!b.interiorDoors&&!b.plan&&!b.towerSection&&!b.previewPart&&
    !b.part&&!b.lift&&!b.tiered&&!b.stepped&&!b.mappedCanopy&&!b.mappedPost&&!b.colonnade&&
    !b.steps&&!b.fittings?.length&&!b.outlets?.length&&!b.measured&&!b.surveyHeight&&
    (b.detailTier==null||b.detailTier===4)&&(b.coverageTier==null||b.coverageTier===4)&&
    !m?.historic&&!m?.architecture&&!m?.year&&!m?.wikidata&&!m?.heritage&&
    (!m?.use||/^(yes|house|detached|apartments|residential|office|commercial|retail|shop)$/.test(m.use));
}

function gulfCapeFinish(b,coords,base){
  if(!base||!coords||b.tile||b.nearTile||b.roofWarm||b.roofEvidence||
     b.roofPhoto&&b.roofPhoto.roofEvidence?.scope!=='roof colour'||
     b.metadata?.roofMaterial||b.metadata?.roofShape||b.shape||b.roofHeight||b.pitchedRoof||
     !gulfCapeEligible(b)||b.colour||b.glass||b.nearCoat||b.streetscape.wallTone||
     b.metadata?.['building:material']||b.design==='brick'||b.design==='limestone')return base;
  const [lat,lon]=coords(b.x,b.z);
  const cue=localStock(lat,lon,b.size,b.height);
  return cue?{...base,...cue}:base;
}

// Tier 3 paint only. Local metres east and south.
// Anchor, supported streets, common and secondary front, deck pair, slopes.
const fronts=new Map([
  ['Manchester',[53.48,-2.243,(x,y)=>!(x<40&&y>15||x>165&&y< -25),
    ['brick','#984e3d','#e4d5ba','#738991'],['stone','#c8b18e','#524841','#879698'],
    ['#898b88','#afb0a9'],['#515960','#696961']]],
  ['Warsaw',[52.248,21.014,(x,y)=>x<= -75&&y<=5&&(x+130)**2+(y+204)**2>=92**2,
    ['stone','#e5c384','#eee1cb','#777c79'],['stone','#cea493','#57483f','#838c8c'],
    ['#bc7353','#a35942'],['#bc6343','#a9583e']]],
  ['Brussels',[50.847,4.352,(x,y)=>(x-34)**2+(y-31)**2>=155**2&&x<=145&&!(x< -65&&y< -45&&y> -195),
    ['stone','#e1d5c4','#48433f','#728087'],['brick','#ab6852','#e8dfca','#879799'],
    ['#706e69','#9b9a90'],['#535861','#a6593b']]],
  ['Madrid',[40.417,-3.704,(x,y)=>!(Math.abs(x)<100&&Math.abs(y)<135||x< -150&&y>95),
    ['balcony','#e6cfac','#39383a','#67757a'],['balcony','#cf9567','#453e39','#7c8a91'],
    ['#c78a68','#b27053'],['#be704d','#cd835d']]],
  ['Milan',[45.464,9.19,(x,y)=>x<= -125&&(Math.abs(y)>=85||x<= -200),
    ['stone','#d4bda2','#584f46','#798589'],['stone','#eadcc7','#766553','#879496'],
    ['#928779','#a59e91'],['#93573f','#ae684a']]]
]);

// Called only at the end of blockFinish, after all its ordinary-building gates.
function marketFront(b,look,seed,coords){
  const c=b.streetscape,city=c?.place?.city,row=fronts.get(city?.name);
  if(!row||!coords||preserved(b)||b.authored||b.name||b.model||b.profile||b.campusArt||
    b.detailTier!=null&&b.detailTier!==4||b.coverageTier!=null&&b.coverageTier!==4||
    b.part||b.previewPart||b.lift||b.hidden||b.stepped||b.tiered||b.towerSection||
    b.protected||b.edited||b.reviewedShell||b.entry||b.entryId||b.enclave||b.rh||
    b.draw||b.residence||b.booked||b.mountedFloor||b.interiorDoors||b.listing||
    b.outlets?.length||b.tenants?.length||b.steps||b.colonnade||b.mappedPost||b.mappedCanopy||
    b.shape||b.metadata?.roofShape||b.metadata?.roofMaterial||b.tagged||b.glass||b.colour||b.design==='glass'||b.nearCoat||c.nearbyHandmade||
    b.metadata?.name||b.metadata?.year||b.metadata?.['building:material']||
    b.metadata?.use&&!/^(yes|residential|apartments|shop|retail|commercial|terrace)$/.test(b.metadata.use)||
    b.kind&&!/^(residential|shop|commercial)$/.test(b.kind)||
    !(b.size>=55&&b.size<=550&&(b.height===5||b.height>=8&&b.height<=27))||
    b.rim?.length!==1||b.rim[0].length<4||b.rim[0].length>14)return look;
  const [lat,lon,inside,main,alternate,decks,slopes]=row;
  const [a,o]=coords(b.x,b.z),x=(o-lon)*111320*Math.cos(lat*Math.PI/180),y=(lat-a)*111320;
  const d=x*x+y*y;
  if(!(d>=120**2&&d<=350**2&&inside(x,y)))return look;
  const wall=look.wallTier===3&&look.districtStyle&&!c.wallTone&&!c.brick&&b.design!=='brick';
  const roof=look.roofTier===3&&look.roofPattern&&!c.roofTone&&!c.roof&&!b.tile&&!b.nearTile&&
    !b.roofPhoto&&!b.roofEvidence&&!b.roofWarm&&!b.shape&&!b.roofHeight&&!b.pitchedRoof&&
    !b.partSlope&&!b.fittings?.length&&!b.metadata?.roofMaterial&&!b.metadata?.roofShape;
  if(!wall&&!roof)return look;
  const [facade,coat,trim,glass]=(seed>>>23&7)<3?alternate:main;
  const pattern={...city,wall:coat,second:coat,facade,trim,glass,
    deck:decks[seed>>>9&1],slope:slopes[seed>>>18&1]};
  if(wall){
    look.coat=inferredFinish(pattern,seed,false,false).wall;
    look.districtStyle=pattern;
    look.frame=trim;
  }
  if(roof)look.roofPattern=pattern;
  return look;
}

function blockFinish(b,look,seed,coords){
  const c=b.streetscape,m=b.metadata;
  if(!c||seed==null||preserved(b)||b.authored||b.campusArt||b.styleInfo||b.profile||
     b.model||b.lift||b.part||b.tiered||b.stepped||b.edited||b.draw||b.heritage||b.east||
     b.kp||b.reviewedShell||b.houseDistrict||b.entryId||b.surveyHeight||b.measured||
     b.detailTier!=null&&b.detailTier!==4||m?.historic||m?.architecture||
     !(b.size>=10&&b.height>=2.4)||b.kind&&!ordinaryUses.has(b.kind)||
     b.design&&!ordinaryDesigns.has(b.design))return look;
  // Paint only. A shared section seed cannot change the entrance, floor
  // count, foundation, collisions or random choices on the actual building.
  const section=b.towerSection;
  if(section)seed=section.seed;
  // Mapped paint sets the glass colour, not the spacing of the fins.
  // Transfer only the window rhythm and retain its separate provenance.
  if(section?.finish?.crown===11&&b.colour&&!b.glass&&!m?.['building:material']&&!c.nearbyHandmade){
    look.towerSkin=14;
    look.districtStyle=section.finish;
    look.windowTier=3;
  }
  // Narrow infill often misses the 25 m² facade threshold. Keep its
  // original windows, shape and entrance decisions. Only transfer paint.
  if((b.size<25&&!section)||b.height<3){
    if(!c.place||b.mappedPost||b.mappedCanopy||b.steps||b.colonnade||
       b.pitchedRoof||b.partSlope||b.residence||b.fittings?.length||
       m?.use&&!/^(yes|residential|house|apartments|detached|shop|retail|commercial|terrace)$/.test(m.use))return look;
    const pattern=buildingFinishFor(c.place,seed,b);
    const flat=b.shape?b.shape==='flat':c.flat||c.roof==='flat'||!b.pitched;
    const tones=inferredFinish(pattern,seed,false,flat);
    if(!b.colour&&!b.nearCoat&&!m?.['building:material']&&!b.glass&&!c.nearbyHandmade){
      look.coat=harmonize(tones.wall,c.wallTone);
      look.wallTier=3;
    }
    if(!b.tile&&!b.nearTile&&!b.roofEvidence&&!b.roofWarm&&!m?.roofMaterial&&
       !m?.roofShape&&!c.nearbyHandmade){
      look.tile=harmonize(tones.tile,c.roofTone);
      if(!b.shape&&!c.roof&&!c.roofTone&&!b.roofHeight)look.roofPattern=pattern;
      look.roofTier=3;
    }
    return look;
  }
  const high=b.height>30||b.design==='glass',stone=c.joinery==='stone'||b.design==='limestone';
  const deck=b.shape?b.shape==='flat':!b.pitched&&(high||c.flat||look.mode==='flat'||b.height>16);
  const i=seed>>>6&3,j=seed>>>13&7;
  const zone=high&&coords&&b.height<220?skylineFamily(coords(b.x,b.z),b):undefined;
  const region=zone==null&&!section&&coords&&c.place&&!c.place.campus&&!c.nearbyHandmade&&
    !b.claimed&&!b.protected&&!b.plan&&!b.landmark&&!b.metadata?.wikidata&&!b.previewPart&&c.popularRegion;
  const transfer=region===1?downtownFinish(b,c,coords(b.x,b.z)):
    region===3&&deck?cbdFinish(b,c,coords):null;
  const areaPattern=transfer||(c.place&&buildingFinishFor(c.place,seed,b));
  let pattern=b.size>650&&areaPattern&&mixedRoof(areaPattern)?{...areaPattern,largeDeck:true}:areaPattern;
  // Keep the transfer separate from mapped roof facts. The final roof
  // fitter still checks area, storeys, attachments and corner clearance.
  const form=pattern&&(pattern===c.place?.city||pattern===c.place?.region)&&!b.roofPhoto&&!b.tagged&&
    !b.mappedCanopy&&!b.mappedPost&&!b.steps&&!b.colonnade&&!c.place.campus?
    stockForm(b,pattern):undefined;
  const shapeChoice=roofChoice(form,seed,b.height>13);
  const mid=b.height>13&&b.height<=22&&b.size>=70&&b.size<=600&&
    pattern&&(form?!!shapeChoice:pattern===c.place.city&&pattern.roof!=='deck'&&ridgeDistricts.has(pattern.name))&&
    (!c.place.campus||c.place.campus.requiresGround&&!b.campusGround)&&!b.previewPart&&!b.towerSection&&!b.protected&&
    !b.tagged&&!b.mappedCanopy&&!b.mappedPost&&!b.glass&&!b.steps&&!b.colonnade&&
    (b.levels||b.estimate||4)>=3&&(b.levels||b.estimate||4)<=6;
  if(pattern&&!high&&(mid||b.height<=13&&b.size>=38&&b.size<=420)&&
     !b.shape&&!b.roofHeight&&!b.pitchedRoof&&!b.tile&&!b.nearTile&&!b.roofWarm&&
     !b.roofEvidence&&!b.fittings?.length&&!b.shared?.size&&!b.partSlope&&
     !m?.roofMaterial&&!m?.roofShape&&!m?.year&&!c.roof&&!c.flat&&!c.roofTone&&
     !c.nearbyHandmade&&!b.outlets?.length&&!b.residence&&
     (!b.kind||b.kind==='residential')&&(!m?.use||/^(house|detached|residential|yes)$/.test(m.use)||mid&&m.use==='apartments')&&
     (!b.design||b.design==='compact'||mid&&['urban','masonry'].includes(b.design))&&b.rim?.length===1&&
     (b.rim[0].length===4||pattern.roof!=='deck'&&b.rim[0].length>=5&&b.rim[0].length<=8)){
    // Mix terraces among low buildings where examples show both forms. A seeded
    // quarter is an estimate, subject to the same evidence guards.
    const terrace=(seed>>>10&3)===0&&(pattern.name==='Santo Domingo'||
      pattern.name==='Port-au-Prince'||pattern.name==='Santiago de los Caballeros'||
      pattern.name==='Ouagadougou'||pattern.name==='Abobo'||pattern.name==='Douala')||
      (pattern.name==='Mogadishu'||pattern.name==='Gazipur')&&(seed>>>10&1)===0;
    const pitch=regionalPitch.has(pattern.name)?c.place.region.roof:pattern.roof;
    look.roofHint=shapeChoice??(terrace||pitch==='deck'?'flat':pitch==='clay'&&
      pattern.facade!=='brick'&&((seed>>>9)&3)!==0?'hip':'gable');
  }
  const originalPattern=pattern;
  if(region===5)pattern=gulfCapeFinish(b,coords,pattern);
  const localFit=region===2&&pattern&&popularFive(b,coords);
  // Never broaden a regional exclusion just because the cell is near a pin.
  if(c.stockDeckArea&&(transfer||localFit||pattern!==originalPattern))fittedDecks.add(b);
  const tones=pattern&&inferredFinish(pattern,seed,high,look.roofHint?look.roofHint==='flat':deck);
  const family=zone!=null?cityTones[zone]:high?steel:stone?limestone:c.joinery==='panel'||c.joinery==='screen'?render:null;

  if(!b.colour&&!b.nearCoat&&!m?.['building:material']&&!b.glass){
    const base=family&&b.design!=='brick'&&!c.brick?family[i]:look.coat||finishes[c.fabric]?.[i]||render[i];
    const local=tones&&zone==null&&!c.nearbyHandmade&&b.design!=='brick'&&!c.brick&&
      !c.wallTone&&!m?.year&&!b.houseDistrict;
    look.coat=harmonize(local?tones.wall:base,c.wallTone);
    if(local){
      const reference=section?.finish;
      const style=reference||localFit||mappedFront(b,frontagePattern(pattern,b,seed),coords);
      if(localFit)look.coat=inferredFinish(localFit,seed,high,true).wall;
      look.districtStyle=style;
      look.frame=style.trim;
      if(reference||b.height>=65&&(style.facade==='vertical'||style.facade==='ribbon')&&
         b.design!=='limestone'&&b.design!=='rowhouse'&&!b.residential&&b.kind!=='residential'){
        look.towerSkin=reference?.crown||(style.facade==='vertical'?12:13);
        look.coat=reference?.wall||shadeTone(localFit?.glass||pattern.glass,((seed>>>13)&31)-15);
      }
    }
    look.frame??=high?'#49565d':stone?'#776f65':'#554e47';
    look.wallTier=local||family||c.wallTone?3:4;
    if(zone!=null&&!c.brick&&b.design!=='brick')look.skylineFamily=zone;
  }
  if(!b.tile&&!b.nearTile&&!m?.roofMaterial&&!b.roofWarm&&!b.roofEvidence&&!b.roofPhoto){
    const base=deck?flatRoof[j]:look.tile||((c.fabric==='terracotta'||c.fabric==='plaza')?clayRoof[j&3]:slateRoof[j]);
    // Muted green waterproofing interspersed with mineral decks around
    // Seoul Plaza. Only infer it where neither roof nor neighbour is known.
    const green=zone===1&&deck&&!c.roofTone&&j<3;
    // A local wall palette need not disable local deck finishes. Keep
    // Seoul's green membranes interspersed with mineral roofs, and retain
    // mapped shapes, roof samples and stronger neighbouring evidence.
    const zoneDeck=zone!=null&&deck&&!green&&!b.shape&&!b.roofHeight&&
      !b.pitchedRoof&&!b.fittings?.length&&!m?.roofShape&&!c.roof;
    const regional=tones&&!c.roofTone&&!c.nearbyHandmade&&(zone==null||zoneDeck);
    if(regional&&zoneDeck&&zone===1)tones.tile=shadeTone(cityTones[1][3],((seed>>>12)&31)-15);
    look.tile=green?['#82988a','#8c9f8a','#779387'][j]:harmonize(regional?tones.tile:base,c.roofTone);
    if(regional&&section){
      // Keep deck seams continuous by using one plain finish across the wedges.
      look.tile=section.finish?.deck||roofTone(pattern,seed,true);
    }else if(regional&&!b.shape&&!b.roofHeight&&!b.pitchedRoof&&!b.roofEvidence&&
       !b.fittings?.length&&!c.roof){
      look.roofPattern=pattern;
      if(localFit&&deck&&!b.pitched&&!m?.roofShape&&(!look.roofHint||look.roofHint==='flat')){
        look.tile=roofTone(localFit,seed,true);
        look.roofPattern={...pattern,deck:localFit.deck,largeDeck:true};
      }
      if(look.roofHint&&look.roofHint!=='flat')look.lowSlope=true;
    }
    look.roofTier=regional||green||c.nearbyHandmade||c.roofTone?3:4;
  }
  if(region===4)return southFinish(b,look,seed,coords,deck);
  if(region===6)return marketFront(b,look,seed,coords);
  if(region>=7)finishStockFront(region-7,b,look,seed,coords,deck);
  return look;
}
// Runs after the ordinary stock, campus, tower and skyline family gates.
// Keep the mapped envelope, existing openings and all sampled finishes.
function finishStockFront(index,b,look,seed,coords,deck){
  const c=b.streetscape,m=b.metadata;
  if(!coords||b.rim?.length!==1||b.coverageTier!=null&&b.coverageTier!==4||
     b.name||b.owner||b.reserved||b.handmade||b.anchor||b.tagged||b.unknown||
     b.hidden||b.hide_3d||b.enclave||b.campusGround||b.raisedContext||b.inferred||
     b.entry||b.mappedEntry||b.mountedFloor||b.floorMapId||b.interiorDoors||
     b.listing||b.booked||b.residence||b.outlets?.length||b.tenants?.length||
     b.mappedCanopy||b.mappedPost||b.colonnade||b.steps||b.shared?.size||
     b.colour||b.glass||b.material||b.tile||b.nearCoat||b.nearTile||b.paletteTile||
     b.roofEvidence||b.roofPhoto||b.roofWarm||b.shape||b.pitched||b.pitchedRoof||
     b.partSlope||b.roofHeight!=null||b.roofMaterial||b.fittings?.length||
     m?.name||m?.year||m?.number||m?.material||m?.wallMaterial||m?.roofMaterial||
     m?.roofShape||m?.roofColour||m?.['building:material']||m?.['facade:material']||
     m?.['roof:material']||m?.['roof:colour']||c.wallTone||c.brick||c.old||
     look.wallTier<3||look.windowTier<3||look.roofTier<3||look.lowSlope||
     look.skylineFamily!=null||look.roofHint&&look.roofHint!=='flat'||
     look.mode&&look.mode!=='flat')return;
  const [north,east,tones,rows]=stockFronts[index];
  const [lat,lon]=coords(b.x,b.z);
  const x=(lon-east)*111319.49*Math.cos(north*Math.PI/180),z=(north-lat)*111319.49;
  if(!(x*x+z*z<=350**2))return;
  const row=rows.find(([u,v,h,a,n])=>h===b.height&&n===b.rim[0].length&&
    Math.abs(b.size-a)<=a*.012&&(x-u)**2+(z-v)**2<=4);
  if(!row)return;
  let facade,wall,glass,trim,frame,lid;
  if(index<6){
    if(c.roofTone||c.roof||m?.use&&!/^(yes|commercial|office|residential|apartments|hotel|shop|retail)$/.test(m.use))return;
    const [tower,slab,low,pale,dark,pane,edge,lightDeck,darkDeck]=tones;
    const ring=b.rim[0],tall=b.height>=32;
    const wide=ring.some(([u,v],j)=>{
      const [r,t]=ring[(j+1)%ring.length];
      return (r-u)**2+(t-v)**2>1.65*b.size;
    });
    facade=tall?(wide?slab:tower):low;
    wall=tall&&facade!=='balcony'&&index!==1?pane:(seed>>>10&3)?pale:dark;
    glass=pane;trim=edge;lid=(seed>>>17&1)?lightDeck:darkDeck;
  }else if(index<12){
    if(b.residential||b.kind&&!/^(office|commercial)$/.test(b.kind)||
       m?.use&&!/^(yes|office|commercial)$/.test(m.use)||
       b.design&&!/^(urban|glass|masonry|compact)$/.test(b.design))return;
    const [light,warm,pane,edge,pale,grey,rhythm]=tones;
    const tall=b.height>=55,broad=b.size>=2200;
    facade=tall?(broad?'ribbon':rhythm):broad?rhythm:'stone';
    wall=tall?pane:broad?light:warm;
    glass=pane;trim=edge;lid=broad||tall?pale:grey;
  }else if(index<18){
    if(index===16&&x< -100&&z>200||b.residential||
       b.kind&&!/^(office|commercial|shop)$/.test(b.kind)||
       m?.use&&!/^(yes|office|commercial|retail|shop)$/.test(m.use)||
       b.design&&!/^(urban|compact|masonry|glass)$/.test(b.design))return;
    const [base,brick,stone,pane,edge,light,dark,wide]=tones;
    const tall=b.height>=48||b.design==='glass',band=row[5]>=wide&&b.height<=row[5]*3.5;
    facade=tall?(band?'ribbon':'vertical'):b.height>=23&&band?'ribbon':
      (seed>>>8&3)===0?(base==='brick'?'stone':'brick'):base;
    wall=tall?pane:facade==='brick'?brick:stone;
    glass=pane;trim=edge;
    if(b.height>=18)lid=(seed>>>13&3)<(index===17?3:2)?light:dark;
  }else{
    if(b.kind||b.design==='brick'||m?.use&&m.use!=='yes'||look.roofHint||!look.districtStyle)return;
    [trim,frame,lid]=tones;
    glass=frame;facade=row[5];wall=row[6];
  }
  look.coat=wall;
  look.frame=frame||trim;
  look.districtStyle={...look.districtStyle,facade,wall,glass,trim,frame:look.frame};
  look.wallTier=look.windowTier=3;
  look.towerSkin=b.height>=65?(facade==='vertical'?12:facade==='ribbon'?13:undefined):undefined;
  if(lid&&deck&&!c.roof&&!c.roofTone&&!c.roofs?.length){
    look.stockDeckTint=lid;
    look.roofTier=3;
    if(c.stockDeckArea)fittedDecks.add(b);
  }
}

// Estimated surface families for ordinary low-rise roofs. The indexed
// oblique references describe a mix, not measured frequencies or addresses.
const sheetMix={
  Manila:['#929999','#658095','#ac755e','#67877a','#adb1ac','#8a989e','#995953','#787e80'],
  Bangkok:['#a6a09b','#7c8f9a','#ab684e','#acada8','#9f6047','#84837f','#b36444','#a39883'],
  Hanoi:['#a96043','#799189','#a3a39c','#b27458','#8d9586','#aa614c','#adaba2','#7f958e'],
  Lagos:['#976957','#9c887d','#907463','#9d9c98','#b08267','#95776c','#7e7975','#a5705a']
};
function lowRoofTone(pattern,seed){
  const choice=(seed>>>4)&7,local=sheetMix[pattern.name];
  if(mixedRoof(pattern))return roofTone(pattern,seed,false);
  if(local)return shadeTone(local[choice],((seed>>>12)&31)-15);
  // Reuse the district's mineral and sheet colors for weathered metal.
  if(pattern.roof==='metal'&&choice<4)
    return shadeTone(pattern.deck,((seed>>>12)&31)-22);
  if(pattern.roof==='clay'&&choice<3)
    return harmonize(pattern.slope,[16,8,0].map(k=>parseInt(pattern.deck.slice(1),16)>>k&255));
  return roofTone(pattern,seed,false);
}
// Resolve paint after the real roof fit. A failed pitch fit leaves a deck.
export function fittedTile(look,seed,deck){
  if(deck&&look.stockDeckTint)return look.stockDeckTint;
  if(!deck&&look.lowSlope&&look.roofPattern)return lowRoofTone(look.roofPattern,seed);
  return look.roofPattern?roofTone(look.roofPattern,seed,deck):look.tile;
}
const ordinaryUses=new Set(['residential','office','commercial','shop','market','cafe','restaurant','hotel']);
const ordinaryDesigns=new Set(['compact','urban','limestone','rowhouse','brick','masonry','glass']);
// A compact screened plant room on an otherwise unrecorded tower deck.
// The clearance disk contains the entire cap even on concave footprints.
export function roofPlant(b,seed){
  // A segmented landmark crown already includes its service screen.
  // Avoid adding an independent mechanical penthouse to each wedge.
  if(b.towerSection?.finish)return;
  if(!(b.height>=32&&b.size>=320)||b.rim.length!==1||b.rim[0].length>96||
     preserved(b)||b.authored||b.profile||b.styleInfo||b.campusArt||b.part||b.model||
     b.stepped||b.tiered||b.lift||b.east||b.edited||b.draw||b.entryId||b.reviewedShell||b.roofEvidence||
     b.heritage||b.surveyHeight||b.measured||b.roofHeight||b.fittings?.length||
     b.metadata?.historic||b.metadata?.architecture||b.metadata?.roofMaterial||
     b.shape&&b.shape!=='flat'||b.kind&&!ordinaryUses.has(b.kind)||
     b.design&&!ordinaryDesigns.has(b.design)||b.detailTier!=null&&b.detailTier!==4)return;
  const r=b.rim[0],{x,z}=b;
  let inside=false,best=0,yaw=0,clear=144;
  for(let i=0;i<r.length;i++){
    const [a,c]=r[i],[u,v]=r[(i+1)%r.length],dx=u-a,dz=v-c,d=dx*dx+dz*dz;
    if(!d)continue;
    if((c>z)!==(v>z)&&x<a+dx*(z-c)/dz)inside=!inside;
    const k=Math.max(0,Math.min(1,((x-a)*dx+(z-c)*dz)/d));
    clear=Math.min(clear,(a+dx*k-x)**2+(c+dz*k-z)**2);
    if(d>best){best=d;yaw=-Math.atan2(dz,dx)}
  }
  if(!inside||clear<35)return;
  const radius=Math.sqrt(clear)-2;
  // Fit the existing screen to the deck. Campbell Hall's compact plant
  // and Stanley Hall's long service banks supply the aspect ratios. Keep
  // the same clearance disk, axis, vertex budget and unmodified roof line.
  if(b.streetscape?.stockDeckArea&&fittedDecks.has(b)&&!b.name&&!b.metadata?.name&&!b.landmark&&
     !b.claimed&&!b.plan&&!b.hidden&&!b.streetscape.place?.campus&&!b.listing&&
     !b.streetscape.roofTone&&!b.streetscape.roof&&!b.pitched&&
     (b.coverageTier==null||b.coverageTier===4)&&!b.towerSection&&!b.protected&&!b.inferred&&
     !b.roofPhoto&&!b.roofWarm&&!b.tile&&!b.nearTile&&!b.pitchedRoof&&!b.partSlope&&
     !b.metadata?.roofShape&&!b.metadata?.['roof:colour']&&!b.houseDistrict&&
     !b.mountedFloor&&!b.residence&&!b.booked&&!b.steps&&!b.entry&&!b.previewPart&&
     !b.streetscape.nearbyHandmade&&b.height<220&&b.size<=6000){
    const elongated=best>b.size*1.55;
    const aspect=elongated?1.86:b.size>=950?1.28:1.04;
    const d=Math.min(1.7*radius/Math.hypot(1,aspect),Math.sqrt(b.size*.12/aspect));
    const h=Math.min(3.56,1.65+d*.17+((seed>>>11)&3)*.12);
    return {x,z,yaw,w:d*aspect,d,h,
      side:['#737b7f','#888980','#66757b','#92938d'][(seed>>>15)&3],
      lid:['#b8bcb9','#c9cbc6','#a5adb0','#bbc1c1'][(seed>>>18)&3],coverageTier:3};
  }
  return {x,z,yaw,w:radius*1.45,d:radius*.83,h:2.3+((seed>>>11)&3)*.35,
    side:['#737b7f','#888980','#66757b','#92938d'][(seed>>>15)&3],lid:'#c9cbc6',coverageTier:3};
}
export function palette(b,style,seed=b.seed,coords){
  if(b.streetscape?.stockDeckArea)fittedDecks.delete(b);
  const look=b.styleInfo?.stockAcademic?b.styleInfo:basePalette(b,style,seed);
  if(b.size<10&&b.height>=9)return smallFinish(b,look);
  if(b.raisedContext)return raisedFinish(b,look,seed,coords)||look;
  const finish=academicFinish(b,look,seed,coords)||blockFinish(b,look,seed,coords);
  return preserved(b)?finish:facadeLook(b,finish,seed);
}
function basePalette(b,style,seed){
  const localStock=b.kp&&kpFinish(b,seed);
  if(localStock)return localStock;
  const s=schemes[b.design];
  const look=s?{coat:b.colour||s[0][style%3],tile:s[1],frame:s[2],
    mode:b.design==='hall'?'temple':['court','timber','compact'].includes(b.design)?'simple':'flat'}:{};
  if(seed===undefined||b.model||b.profile||b.campusArt||b.authored||b.lift||b.part||b.tiered||
     b.styleInfo||(b.kind&&!['residential','market','cafe','restaurant'].includes(b.kind))||b.height>30||b.size<25||b.size>1500||
     (b.design&&!['compact','urban','limestone','rowhouse','brick','masonry'].includes(b.design)))return look;
  // The same geographic seed drives both distances. Independent bits
  // prevent a given wall shade always receiving the same roof.
  const home=!b.kind&&b.height<=13&&b.size<450;
  const flat=b.shape?b.shape==='flat':!home&&!b.pitched;
  // Vary only estimates for common material swatches. Direct finishes
  // always win, including imagery sampled after the neighbourhood pass.
  const wall=b.nearCoat==='#ad6752'?brickCoat[(seed>>>6)&3]:b.nearCoat;
  const roof=b.nearTile==='#b75940'?clayRoof[(seed>>>13)&3]:b.nearTile;
  const context=b.streetscape,f=context?.fabric;
  const regional=finishes[f],wi=(seed>>>6)&7,ri=(seed>>>13)&7;
  const local=context?.walls,tiles=context?.roofs;
  const residential=home||b.kind==='residential';
  const likelyBrick=context?.brick&&!b.metadata?.['building:material']&&residential&&b.height<25;
  const wallSet=likelyBrick?brickCoat:b.design==='brick'?brickCoat:regional;
  if(!b.colour)look.coat=wall||(local&&residential&&wi<6?local[(seed>>>16)%local.length]:null)||
    (wallSet?wallSet[wi%wallSet.length]:look.coat)||(home?plaster:masonry)[wi];
  if(!b.tile){
    const clay=f==='plaza'||f==='terracotta'||f==='canal';
    const slate=f==='compact'||f==='stone';
    const deck=flat||!b.shape&&(look.mode==='flat'||context?.flat);
    look.tile=roof||(tiles&&residential&&!b.shape&&ri<6?tiles[(seed>>>3)%tiles.length]:null)||
      (b.roofWarm||!deck&&clay&&ri<7?clayRoof[ri&3]:deck?flatRoof[ri]:slate?slateRoof[ri]:lowRoof[ri]);
  }
  return look;
}

// Unknown use is eligible only for a substantial generic tower. Never
// promote an estimate to a building tag, visit, address or navigable floor.
export function officePattern(b){
  if(b.height<14||b.size<260||b.lift||b.part||b.tiered||b.stepped||b.model||
     b.authored||b.edited||b.protected||b.profile||b.styleInfo||b.campusArt||
     b.detailTier!=null&&b.detailTier!==4||b.surveyHeight||b.reviewedShell||
     b.residential||b.residence||b.kp||b.east||b.heritage||b.steps||b.draw||
     b.metadata?.historic||b.metadata?.architecture||b.interiorDoors||
     b.outlets?.length||b.tenants?.length||b.listing||b.booked||!b.faces?.length)return;
  const use=b.metadata?.use;
  if(use&&use!=='yes'&&use!=='office'&&use!=='commercial')return;
  if(b.kind&&b.kind!=='office'&&b.kind!=='commercial')return;
  if(!b.kind&&(!use||use==='yes')&&(b.height<=32||b.size<420))return;
  if(b.height>32&&b.design!=='glass'&&b.design!=='masonry')return;
  if(['hall','court','timber','limestone'].includes(b.design))return;
  const seed=b.seed>>>0;
  return {seed,bay:[2.45,2.95,3.35,2.7][seed&3],pitch:[3.5,3.7,3.85,4][seed>>>5&3],
    fins:[2,4,3,5][seed>>>10&3],band:[0,4,6,8][seed>>>15&3]};
}

// One roll per session. Rebuilding a streamed block never toggles a light.
const evening=(Math.random()*4294967296)>>>0;
export function officeDecks(b,plan,levels,top,batch){
  const {points,faces,base}=b;
  if(levels<2||faces.length*levels>24000)return;
  const tower=top-base>32,first=tower?base+3.95:base+(top-base)/levels;
  const ceiling=tower?top-.82:top-.08;
  const pitch=(ceiling-first)/(levels-1);
  if(pitch<2.2)return;
  const data=batch.decks??={v:[],room:[],indices:[]};
  let state=(plan.seed^evening)>>>0;
  const roll=()=>((state=Math.imul(state,1664525)+1013904223)>>>0)/4294967296;
  const busy=roll(),warm=roll(),occupancy=busy<.17?0:busy<.7?.27:.68;
  // Reuse the shell triangulation, including courtyard cuts. The upper
  // surface and the ceiling below it share one plane behind real glass.
  for(let k=0;k<levels;k++){
    const y=first+k*pitch,offset=data.v.length/3;
    const on=roll()<occupancy,zone=roll()*83,heat=warm*.65+roll()*.35;
    for(let j=0;j<points.length;j+=3){
      data.v.push(points[j],y,points[j+2]);
      data.room.push(on?1:0,zone,heat);
    }
    for(const index of faces)data.indices.push(index+offset);
  }
}
export function officeMaterial(night){
  const mat=new T.MeshBasicMaterial({side:T.DoubleSide});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.officeNight=night;
    const vary='varying vec3 vOffice; varying vec2 vFloor;\n';
    shader.vertexShader=vary+'attribute vec3 room;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vOffice=room; vFloor=position.xz;');
    shader.fragmentShader=vary+'uniform float officeNight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      // Broad pools of light and recessed ceiling strips. Filter fine
      // detail with distance and leave unoccupied floors dark at night.
      vec2 grid=vFloor/3.6;
      vec2 zone=floor(grid/3.)+vOffice.y;
      float lit=vOffice.x*step(.23,fract(sin(dot(zone,vec2(13.19,71.39)))*4171.7));
      vec2 p=abs(fract(grid)-.5);
      vec2 aa=clamp(fwidth(grid),vec2(.003),vec2(.24));
      vec2 strip=1.-smoothstep(vec2(.31,.065)-aa,vec2(.31,.065)+aa,p);
      float panel=strip.x*strip.y*(1.-smoothstep(.08,.24,max(aa.x,aa.y)));
      vec3 glow=mix(vec3(.70,.85,1.),vec3(1.,.66,.32),vOffice.z);
      outgoingLight=mix(vec3(.17,.21,.24),vec3(.009,.014,.025),officeNight);
      outgoingLight+=glow*lit*(.06+.39*officeNight+panel*(.35+.85*officeNight));
      #include <opaque_fragment>
    `);
  };
  return mat;
}

// A tiled sheet per facade keeps skyscrapers affordable. Pane lighting is
// baked into a repeating pattern with mipmaps, not thousands of small boxes.
export function towerPaint(stone){
  const c=document.createElement('canvas');c.width=c.height=512;
  const ctx=c.getContext('2d');
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  const shade='rgba(12,19,31,.26)',shine='rgba(255,255,255,.32)';
  rect(0,0,512,512,stone?'#c8ad94':'#405264');
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const x=i*64,y=j*64,w=stone?40:56,left=x+(64-w)/2;
    // Only the opaque frame belongs to the atlas. The continuous
    // transparent sheet behind it is shared by the entire elevation.
    rect(left-2,y+3,w+4,50,shade);
    ctx.clearRect(left,y+5,w,46);
    rect(x+31,y+5,2,46,stone?'#745951':'#34475c');rect(x+33,y+6,1,45,shine);
    rect(x,y+52,64,3,stone?'#eed3b8':'#a4bcc0');rect(x,y+55,64,3,shade);
    if(stone){
      rect(x,y,1,52,shade);rect(x+1,y,1,52,shine);
      for(const s of [x,left+w])for(const row of [y+18,y+39]){
        rect(s,row,12,1,shade);rect(s,row+1,12,1,shine);
      }
      rect(left-3,y+5,1,45,shine);rect(left+w,y+5,2,45,shade);
    }
    else rect(left+w-2,y+5,2,46,shine);
  }
  const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return new T.MeshToonMaterial({map,side:T.DoubleSide,alphaTest:.5});
}
