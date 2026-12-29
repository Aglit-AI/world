// Tier 3 finish estimates. Region names describe the reusable example,
// never local evidence or boundaries. Sources stay in the private inventory.
import {roadLocation} from './trafficWorld.js';
const groups=[
  ["Canal brick","NL BE LU",["#aa6851","#d0b898","#827e72","#935342","#3d5752","#8fa7a5","brick","clay"]],
  ["North Sea terraces","GB IE IM GG JE",["#ac6f56","#c5b9a6","#888580","#555c68","#38494c","#8ea3a8","brick","slate"]],
  ["Baltic metal","SE NO FI IS DK FO AX EE LV LT GL SJ",["#e0c497","#b97b5b","#888780","#4b6064","#384e53","#92a7b2","vertical","metal"]],
  ["Alpine render","AT DE CH LI CZ SI SK HU PL AD",["#e5d9c5","#ddc5a2","#928e82","#9c5a43","#4a5b51","#899ca3","stone","clay"]],
  ["Limestone and zinc","FR MC",["#e4d7c0","#ccc2ad","#898b88","#5a666f","#434b52","#92a1a7","stone","slate"]],
  ["Coastal stucco","PT ES IT VA SM MT HR ME AL GR CY GI",["#ead8bd","#e9c591","#a5a19a","#b46b49","#40665b","#8cabae","shutter","clay"]],
  ["Black Sea render","RO MD BG RS XK BA MK TR GE AM AZ",["#dccbb4","#c0b9ae","#999791","#a85d48","#56595a","#7b9b9f","balcony","clay"]],
  ["Continental panels","RU UA BY KZ KG MN TJ TM UZ",["#d2ccbe","#c5b2a3","#838581","#62767b","#555f66","#8ca1ab","vertical","metal"]],
  ["Eastern masonry","US CA PM",["#c4b49f","#a87960","#858687","#5a6068","#414954","#7b99a9","brick","slate"]],
  ["Pacific frame","AU NZ NF FK SH",["#e0d8c9","#c0b2a1","#a8abad","#718388","#455d62","#7aa6ae","ribbon","metal"]],
  ["Tropical verandas","AG AI AW BB BL BM BQ BS CU CW DM DO GD GP HT JM KN KY LC MF MQ MS PR SX TC TT VC VG VI",["#f1deba","#c0dbd4","#b2afa1","#a95c52","#416d74","#7fa6aa","shutter","metal"]],
  ["Highland plaster","MX GT SV HN NI CR PA BZ",["#e5bd85","#d39770","#aaa090","#9e5841","#5c584f","#779894","shutter","clay"]],
  ["Andean brick","CO EC PE BO VE",["#c48360","#d1ae89","#91908b","#9e5d46","#515858","#789da9","brick","clay"]],
  ["Atlantic tile","BR PY UY AR CL",["#e1d7bf","#d6ae89","#a1a19b","#b26446","#53605e","#7f9ba0","balcony","clay"]],
  ["Equatorial metal","GY GF SR",["#dfcfb1","#c3d3c0","#989b98","#767f83","#426353","#819ca3","shutter","metal"]],
  ["Maghreb courts","MA DZ TN LY EG EH",["#ecd5b1","#d6aa80","#bfae98","#96624a","#3a6665","#87a3a7","screen","deck"]],
  ["Desert stone","SA AE BH KW OM QA YE IQ JO IL PS LB SY IR AF PK",["#e3cba8","#d3bc9c","#bbad99","#967560","#675746","#739da7","screen","deck"]],
  ["Sahel earth","MR ML NE TD SD BF SN GM DJ ER SO SS",["#d6a579","#b68963","#b0977f","#96816d","#63544c","#899fa3","screen","deck"]],
  ["Gulf low rise","GH CI NG TG BJ GN GW LR SL CM GQ GA ST CG CD CF CV",["#e0c4a1","#d9b292","#999895","#99604d","#525c54","#739799","balcony","metal"]],
  ["Rift highlands","KE ET TZ UG RW BI ZM MW MZ MG KM MU SC YT RE",["#d8c3a5","#c09a77","#92938b","#a85942","#465853","#6f929a","balcony","metal"]],
  ["Southern masonry","ZA AO BW LS NA SZ ZW",["#d6caba","#b88b71","#939691","#806559","#535d5f","#7e9ea7","brick","metal"]],
  ["Monsoon terraces","IN BD LK NP BT MV",["#edd7b7","#dac1a2","#b5afa4","#9d5440","#556861","#72979e","screen","deck"]],
  ["East Asian tile","CN TW HK MO",["#d7d3c8","#bdb7ad","#949592","#4c5759","#4d5559","#7a9fa7","balcony","slate"]],
  ["Korean concrete","KR KP",["#e1dfd5","#c8c7c2","#82968a","#535d69","#475157","#7996a1","vertical","deck"]],
  ["Japanese streets","JP",["#d9d5c9","#b9bfc1","#8e9496","#505456","#514940","#7d989e","screen","slate"]],
  ["Tropical shopfronts","TH VN LA KH MM MY SG",["#ebdfca","#c3cfc5","#a7aaa6","#9e624c","#405e5c","#78a6a9","balcony","clay"]],
  ["Island eaves","ID PH BN TL PG PW FM GU AS CK FJ KI MH MP NC NR NU PF PN SB TK TO TV UM VU WF WS CX CC IO",["#dfd6be","#c6d5ca","#9aa09b","#8b6260","#426564","#7aa1a4","screen","metal"]],
  ["Polar utility","AQ BV GS HM TF",["#c5ccd0","#b97654","#8c9396","#747e86","#474e55","#879fae","plain","metal"]],
  ["Dry west","",["#dec6a7","#d9aa87","#a79f94","#ae6448","#635443","#7997a3","shutter","clay"]],
  ["Coastal frame","",["#dfdacb","#b7c6c8","#989993","#60676b","#425a5d","#77999e","ribbon","slate"]],
  ["Humid lowlands","",["#e2d4bd","#cfc7b8","#a5a49b","#946752","#4d635f","#7e9eaa","balcony","metal"]],
  ["Continental interior","",["#d1c3b0","#bca88e","#979896","#605e5c","#52585b","#87a1a9","plain","slate"]]
];
const centers=[
  [5.56,-0.2,"Accra","#d2b98d","#d6cba9","#a49d90","#a74e39","#386e73","#758b90","screen","metal"],
  [52.37,4.9,"Amsterdam","#8d5040","#654039","#797879","#b85837","#ece6d7","#778e97","brick","clay"],
  [37.98,23.73,"Athens","#eae3d2","#d5c7ac","#b8b1a3","#b57450","#e8e6dc","#7996a2","balcony","deck"],
  [33.75,-84.39,"Atlanta","#b9b7ac","#8799a5","#929395","#646b73","#4b545e","#536d81","vertical","deck"],
  [-36.85,174.76,"Auckland","#d6d9d4","#9eaeb3","#9ca5a6","#637885","#e6ebe7","#638d9b","ribbon","metal"],
  [30.27,-97.74,"Austin","#cbb69b","#8ba5ae","#b4afa9","#867f76","#e4dfce","#548797","ribbon","deck"],
  [13.75,100.5,"Bangkok","#e0cda9","#e6ded2","#a9a598","#b25230","#754831","#6c9494","shutter","clay"],
  [41.39,2.17,"Barcelona","#d6ab82","#e7d3b5","#bd8569","#ad5234","#514942","#7b918f","balcony","clay"],
  [39.91,116.4,"Beijing","#a5a09a","#c3b9a6","#958f86","#515356","#853d32","#748185","screen","slate"],
  [12.97,77.59,"Bengaluru","#d9cbb2","#d9b494","#a9a498","#965d45","#65594f","#688e94","screen","deck"],
  [37.87,-122.27,"Berkeley","#d3b791","#a66650","#928f88","#a65c40","#485d55","#738b91","brick","deck"],
  [52.52,13.4,"Berlin","#e1d7c4","#bfb6a8","#918e87","#666a6d","#555757","#708791","stone","metal"],
  [4.65,-74.07,"Bogotá","#a2523a","#bc7756","#98938c","#96503c","#493c35","#697a80","brick","deck"],
  [42.36,-71.06,"Boston","#b6a58e","#9c6350","#8b8984","#536362","#d1c2ad","#516c7d","vertical","deck"],
  [50.85,4.35,"Brussels","#d5c4a3","#98664c","#908880","#545765","#e3d3b6","#657781","stone","slate"],
  [47.5,19.04,"Budapest","#e3d5b5","#d7b17b","#9b9789","#b8673e","#856d53","#758786","stone","clay"],
  [-34.61,-58.38,"Buenos Aires","#ded1bc","#c8b491","#aaa294","#647675","#ece4d2","#72888d","balcony","deck"],
  [35.1,129.04,"Busan","#d0cdc3","#b4c1c4","#829991","#577da0","#525f6c","#668b9e","ribbon","deck"],
  [30.04,31.24,"Cairo","#c8ab87","#ddc7a5","#b09b80","#926345","#796046","#758386","balcony","deck"],
  [42.37,-71.11,"Cambridge","#975043","#ad6550","#88847f","#526f68","#e9dfc8","#697d81","brick","slate"],
  [-33.92,18.42,"Cape Town","#dcd8c9","#aca99e","#999990","#91604c","#4b5861","#648894","ribbon","deck"],
  [33.59,-7.62,"Casablanca","#ede8d9","#d9d6c9","#c6bdab","#657565","#406b60","#809a9d","balcony","deck"],
  [41.88,-87.63,"Chicago","#9d6252","#c0b4a0","#b2b5ae","#655650","#343d47","#557683","vertical","deck"],
  [55.68,12.57,"Copenhagen","#ac6348","#d9b271","#929188","#ab5036","#e5deca","#788f99","brick","clay"],
  [28.65,77.22,"Delhi","#d5b998","#c9b4ac","#b29e89","#915f46","#776651","#738a88","screen","deck"],
  [39.74,-104.99,"Denver","#ab7964","#d4d1c8","#a19e98","#77665d","#414750","#526e7a","vertical","deck"],
  [25.2,55.27,"Dubai","#d9c7ac","#bdc1bd","#bebbb0","#757f81","#e5ded1","#537b89","vertical","deck"],
  [53.35,-6.26,"Dublin","#995443","#b5877a","#94958f","#4e565e","#e9e0cc","#73828c","brick","slate"],
  [55.95,-3.19,"Edinburgh","#a4947e","#c7b79f","#898780","#474d57","#62594f","#7a868a","stone","slate"],
  [20.67,-103.35,"Guadalajara","#e8deca","#c99e78","#c6b6a0","#b96043","#79604d","#718482","stone","deck"],
  [53.55,9.99,"Hamburg","#934f3c","#c9c1ad","#8c9490","#578579","#423f40","#607d86","brick","metal"],
  [30.27,120.16,"Hangzhou","#d9d4c5","#b7b6b2","#999c98","#535859","#414846","#70939c","screen","slate"],
  [21.03,105.85,"Hanoi","#e5cea2","#d9dfcf","#a8aaa0","#a4543a","#526655","#6c888c","balcony","clay"],
  [60.17,24.94,"Helsinki","#dfbb89","#e2d8c5","#909794","#566d68","#f0eadc","#859aa1","stone","metal"],
  [10.78,106.7,"Ho Chi Minh City","#efe0bc","#d5cfc1","#aeb1a6","#bc603e","#676756","#63969a","balcony","clay"],
  [22.29,114.16,"Hong Kong","#d6cfbe","#abb6b6","#9da69d","#687b7a","#4c575b","#548791","vertical","deck"],
  [29.76,-95.37,"Houston","#c5bcaf","#998373","#b9b8ad","#677883","#434a53","#547989","ribbon","deck"],
  [41.01,28.97,"Istanbul","#ddcbb2","#c89679","#acaaa1","#9c4c37","#635141","#728589","balcony","clay"],
  [-6.2,106.84,"Jakarta","#d8d9cf","#b0aaa1","#a0a499","#a45338","#454d50","#547c80","vertical","deck"],
  [-26.2,28.04,"Johannesburg","#a5775e","#cab99e","#a6a39a","#846958","#57504a","#647d7c","ribbon","deck"],
  [50.06,19.94,"Krakow","#ebdab9","#d1a38d","#96918a","#a05b44","#6c4939","#8b9a9b","stone","clay"],
  [3.14,101.69,"Kuala Lumpur","#d4d8d3","#bcb4a7","#939d9d","#9a6251","#4b6267","#72989f","vertical","deck"],
  [35.01,135.76,"Kyoto","#e0d5c0","#c3af98","#838682","#494d50","#503a30","#81938f","screen","slate"],
  [6.46,3.39,"Lagos","#decfb6","#b4bdba","#9d9c93","#9b7062","#485960","#779ea6","ribbon","metal"],
  [36.17,-115.14,"Las Vegas","#ead9bb","#c69e85","#a9a69e","#a57762","#8d4146","#5e7b83","ribbon","deck"],
  [-12.05,-77.04,"Lima","#e6bc71","#f0dfbe","#b1a99c","#a4634e","#574032","#859999","balcony","deck"],
  [38.72,-9.14,"Lisbon","#eee2c4","#e3b59a","#aba89c","#c47550","#41615e","#8ea7ae","shutter","clay"],
  [51.51,-0.12,"London","#a36451","#c2ae91","#807f7d","#4e565d","#ebe4d8","#798f9c","brick","slate"],
  [34.05,-118.24,"Los Angeles","#d9d8d0","#a7acb1","#a8a6a0","#977665","#47545e","#668594","vertical","deck"],
  [45.76,4.84,"Lyon","#e2cca6","#cda383","#9f9a92","#ad6746","#5d665c","#879c9c","shutter","clay"],
  [40.42,-3.7,"Madrid","#e9decb","#b57960","#a69e94","#aa6347","#594f48","#85999d","stone","clay"],
  [53.48,-2.24,"Manchester","#a55e48","#917365","#8c9092","#4f575d","#413e3e","#758e9c","brick","slate"],
  [14.6,120.98,"Manila","#dbd9ca","#b6b5aa","#999d99","#9c6858","#586661","#7697a0","vertical","metal"],
  [31.63,-7.99,"Marrakesh","#cb8262","#dc9e77","#c48a6b","#8b6650","#644638","#787f74","plain","deck"],
  [43.3,5.37,"Marseille","#eadac0","#d3b597","#b6b0a8","#b86f4f","#637f80","#8fa8ae","shutter","clay"],
  [6.25,-75.57,"Medellín","#af6447","#d7bd9f","#9b9186","#97573d","#56483f","#829d9b","balcony","clay"],
  [-37.81,144.96,"Melbourne","#b9bfc0","#b49680","#90979b","#656c71","#414d57","#597985","vertical","metal"],
  [19.43,-99.13,"Mexico City","#a57869","#d9c7af","#a19b93","#904f42","#514643","#809696","stone","deck"],
  [25.77,-80.19,"Miami","#f0efe8","#d1dcd9","#bdc2bf","#bc8a6f","#dce5e1","#68a5aa","balcony","deck"],
  [45.46,9.19,"Milan","#e6d2b2","#d1af83","#9f9992","#ac6549","#4d594e","#86979b","stone","clay"],
  [45.5,-73.57,"Montreal","#bcb8ae","#8f9292","#8f9595","#596773","#555756","#728b9b","vertical","deck"],
  [19.02,72.85,"Mumbai","#e0d8c5","#c4bdab","#a49a90","#a15c47","#76695c","#78969a","balcony","deck"],
  [48.14,11.58,"Munich","#ecdcb9","#d9b7a2","#9c978b","#b45b3b","#776656","#859c9e","stone","clay"],
  [-1.29,36.82,"Nairobi","#d5ccb7","#a89e8b","#93948d","#8f7263","#565653","#608b92","vertical","deck"],
  [29.95,-90.07,"New Orleans","#ebd3ad","#c2cebe","#978f87","#716862","#35483e","#749091","balcony","metal"],
  [40.73,-73.99,"New York","#a76a53","#d5c2a6","#817c76","#63575a","#504842","#76909c","brick","deck"],
  [37.8,-122.27,"Oakland","#d1c5aa","#a49b88","#989892","#925946","#524c45","#a28e67","ribbon","deck"],
  [17.06,-96.72,"Oaxaca","#e3b164","#b66b54","#b9a08a","#b85e3c","#534d42","#6d8983","shutter","clay"],
  [34.69,135.5,"Osaka","#c4c7c6","#a6a6a1","#919ba1","#575c62","#4e5b64","#71929e","ribbon","deck"],
  [59.91,10.75,"Oslo","#e2d9c5","#b68770","#91999b","#5c686e","#4c555c","#8da7b0","stone","metal"],
  [45.42,-75.69,"Ottawa","#cfbda2","#b8b6ac","#969893","#557f72","#505d55","#809698","stone","metal"],
  [48.86,2.35,"Paris","#e6dbc4","#d4c5ae","#9a9b98","#737f8c","#4b545a","#8399a2","stone","metal"],
  [39.95,-75.16,"Philadelphia","#d6cbb6","#a09b96","#8e8d89","#5e686c","#525758","#718e9e","vertical","deck"],
  [45.52,-122.68,"Portland","#ab7059","#ceccbd","#878d8a","#606963","#494c4c","#6e8c91","brick","deck"],
  [41.15,-8.61,"Porto","#efd6a3","#8fb2bd","#a99b89","#b35e3a","#555349","#7a999c","shutter","clay"],
  [50.08,14.43,"Prague","#eed8b3","#d7a891","#9c9286","#b85e3d","#6a5644","#8a9b9c","stone","clay"],
  [-22.91,-43.18,"Rio De Janeiro","#dcd5c2","#a8b0ac","#96958c","#9b5841","#586969","#61898b","screen","deck"],
  [41.9,12.49,"Rome","#dda673","#c9835c","#b19d83","#a95e40","#3f5143","#819392","shutter","clay"],
  [51.92,4.48,"Rotterdam","#c2c7c7","#8f999f","#8a9091","#6f6f6d","#3e525d","#678ba0","vertical","deck"],
  [-12.97,-38.51,"Salvador","#f0c471","#85b9bd","#b8aa91","#b36040","#f8efd9","#5e858a","shutter","clay"],
  [32.72,-117.16,"San Diego","#e1d6c0","#b48169","#b8b4a9","#a35b44","#f4ecda","#739a9f","balcony","deck"],
  [37.775,-122.42,"San Francisco","#ded7c6","#b9b5ac","#a2a5a3","#656f75","#eadfca","#718693","stone","slate"],
  [37.34,-121.89,"San Jose","#d4c3a8","#a56651","#b8b0a4","#9f5f49","#564a42","#799ca7","brick","deck"],
  [-33.45,-70.66,"Santiago","#e0d3b9","#c6b494","#9f9b91","#996452","#eae1ce","#718287","stone","clay"],
  [47.61,-122.33,"Seattle","#acb7b8","#a97862","#888f90","#565f66","#394952","#618191","vertical","deck"],
  [37.57,126.98,"Seoul","#ccd0ce","#a38e80","#82988a","#54595a","#55585e","#70848c","vertical","deck"],
  [31.23,121.47,"Shanghai","#bcb5a4","#b18b7a","#999e9d","#67696b","#e0dfd9","#60858b","ribbon","deck"],
  [22.54,114.06,"Shenzhen","#becbd0","#97a7ad","#a7b2b4","#748988","#dce5e5","#507d94","vertical","deck"],
  [1.29,103.85,"Singapore","#f0dfbd","#e3ab91","#b9b7ac","#b45b3f","#336564","#6b9996","shutter","clay"],
  [59.33,18.07,"Stockholm","#d8ac71","#ab6552","#898c89","#485155","#f4e6c9","#778a8a","stone","metal"],
  [-33.87,151.21,"Sydney","#d6c7ae","#b5b9b7","#b5b2a7","#726f69","#e6e1d3","#577e92","ribbon","deck"],
  [-23.55,-46.63,"São Paulo","#cdc6b7","#a6a89e","#9f9b92","#a25740","#e6dece","#5e7375","ribbon","deck"],
  [25.04,121.56,"Taipei","#c4bdb0","#a2aeaa","#8b9e92","#606f71","#5a6867","#588888","screen","deck"],
  [35.69,139.69,"Tokyo","#dddcd4","#858f99","#a6a9a7","#565c62","#d6dcdf","#4c5965","vertical","deck"],
  [43.65,-79.38,"Toronto","#c4bfb3","#858d91","#a0a3a3","#62686a","#31383e","#607988","vertical","deck"],
  [49.28,-123.12,"Vancouver","#d9dcd8","#a2b4b3","#a3aca9","#627470","#f2efde","#609692","balcony","deck"],
  [48.21,16.37,"Vienna","#ecdcbc","#d9bd94","#a19e95","#a15c48","#f6edda","#718587","stone","clay"],
  [52.23,21.01,"Warsaw","#d0cbc0","#a9b4b9","#a1a4a3","#855c50","#e1e2dd","#63869a","vertical","deck"],
  [38.9,-77.04,"Washington","#e2d9c8","#bfb6a7","#b8b6ac","#59686c","#f3ebd9","#6d8086","stone","deck"],
  [47.37,8.54,"Zurich","#e7dcc9","#ccb695","#9c9f9c","#9a5e46","#41635a","#748686","shutter","clay"]
];
const byCode=new Map(),byName=new Map(),bins=new Map();
function preset(row){
  const [wall,second,deck,slope,trim,glass,facade,roof]=row;
  return {wall,second,deck,slope,trim,glass,facade,roof};
}
for(const [name,codes,row] of groups){
  const item={name,...preset(row)};
  byName.set(name,item);
  for(const code of codes.split(' '))if(code)byCode.set(code,item);
}
const key=(lat,lon)=>Math.floor(lat)*360+Math.floor(lon);
for(const [y,x,name,...row] of centers){
  const city={y,x,name,...preset(row)};
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const k=key(y+i,x+j);
    if(!bins.has(k))bins.set(k,[]);
    bins.get(k).push(city);
  }
}
// Within the same country vary the background with latitude and coast.
// Avoid interpreting a timezone as a municipal or political boundary.
export function buildingRegion(code,lat,lon){
  if(code==='US'||code==='CA'){
    if(lat>57)return byName.get('Baltic metal');
    if(lon< -145&&lat<25)return byName.get('Island eaves');
    if(lon< -103&&lat<37)return byName.get('Dry west');
    if(lon< -117)return byName.get('Coastal frame');
    if(lat<34&&lon> -99)return byName.get('Humid lowlands');
    if(lon< -93)return byName.get('Continental interior');
  }
  if(code==='CN'&&lat>41)return byName.get('Continental panels');
  if(code==='CN'&&lat<25)return byName.get('Tropical shopfronts');
  if(code==='AU'&&lat> -21)return byName.get('Island eaves');
  if(code==='BR'&&lat> -8)return byName.get('Equatorial metal');
  if(code==='RU'&&lat>66)return byName.get('Polar utility');
  if(code==='IN'&&lat<14)return byName.get('Tropical shopfronts');
  if(code==='CL'&&lat< -40)return byName.get('Pacific frame');
  return byCode.get(code)||byName.get(Math.abs(lat)>63?'Polar utility':
    Math.abs(lat)<23?'Humid lowlands':'Continental interior');
}
export function districtLook(lat,lon){
  if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return;
  const {code}=roadLocation(lat,lon);
  const region=buildingRegion(code,lat,lon);
  let city,d2=144;
  const near=bins.get(key(lat,lon));
  if(near)for(const item of near){
    const q=((lat-item.y)*111)**2+((lon-item.x)*111*Math.cos(lat*Math.PI/180))**2;
    if(q<d2){city=item;d2=q}
  }
  // Feather the outer 8 km with stable per-building seeds. Keep city
  // cues subordinate to observed neighbour materials at every distance.
  return {region,code,city,weight:city?Math.min(1,(12-Math.sqrt(d2))/8):0};
}
export function finishFor(context,seed){
  return context.city&&(seed>>>20&255)<256*context.weight?context.city:context.region;
}
export function shadeTone(hex,delta){
  const n=parseInt(hex.slice(1),16);
  let color=0;
  for(let k=16;k>=0;k-=8)color=color*256+Math.min(255,Math.max(0,(n>>k&255)+delta));
  return '#'+color.toString(16).padStart(6,'0');
}
export function inferredFinish(pattern,seed,high,deck){
  const variant=(seed>>>6)&7;
  const wall=high&&variant<3?pattern.glass:variant%3===0?pattern.second:pattern.wall;
  return {wall:shadeTone(wall,((seed>>>16)&15)-7),
    tile:shadeTone(deck?pattern.deck:pattern.slope,((seed>>>12)&15)-7)};
}
