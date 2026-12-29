import {roadLocation,registrations,weekly,britishCounts} from './trafficWorld.js';

// Interior city windows for tiles without ISO tags. These are scenery hints,
// not boundaries or live service polygons. More specific windows come first.
const areas=[
  ['US',37.707,-122.52,37.812,-122.35,'sf'],
  ['US',37.845,-122.32,37.91,-122.23,'berkeley'],
  ['US',37.74,-122.30,37.845,-122.15,'oakland'],
  ['US',37.383,-122.2,37.466,-122.09,'paloAlto'],
  ['US',37.20,-122.01,37.43,-121.73,'sanJose'],
  ['US',37.35,-122.49,37.707,-122.01,'peninsula'],
  ['US',38.47,-121.56,38.66,-121.36,'sacramento'],
  ['US',40.70,-74.02,40.77,-73.973,'Manhattan'],
  ['US',40.77,-73.991,40.82,-73.94,'Manhattan'],
  ['US',40.83,-73.925,40.90,-73.81,'Bronx'],
  ['US',40.58,-74.03,40.70,-73.89,'Brooklyn'],
  ['US',40.69,-73.88,40.78,-73.74,'Queens'],
  ['US',40.51,-74.24,40.64,-74.08,'Staten'],
  ['GB',51.32,-.49,51.67,.24,'London'],
  ['GB',52.40,-2,52.57,-1.78,'Birmingham'],
  ['GB',53.41,-2.30,53.52,-2.17,'Manchester'],
  ['GB',51.44,-3.27,51.56,-3.11,'Cardiff'],
  ['GB',55.81,-4.39,55.91,-4.12,'Glasgow'],
  ['US',37,-123,38.5,-121,'bay'],
  ['US',33.92,-118.51,34.12,-118.2,'la'],
  ['US',33.32,-112.18,33.59,-111.83,'phoenix'],
  ['US',32.6,-118.2,35,-116.5,'california'],
  ['US',34,-121,38,-119,'california'],['US',38,-123,40,-120.1,'california'],
  ['CA',45.4,-73.98,45.73,-73.43,'quebec'],['CA',46.65,-71.6,47,-71,'quebec'],
];
// Territorial defaults. Road-level driving_side always overrides these.
const leftSide=new Set((
  'AG AI AU BB BD BM BN BS BT BW CC CK CX CY DM FJ FK GB GD GG GY HK ID IE IM IN IO JE JM JP KE KI KN KY '+
  'LC LK LS MO MS MT MU MV MW MY MZ NA NF NP NR NU NZ PG PK PN SB SC SG SH SR SZ TC TH TK TL TO TT TV '+
  'TZ UG VC VG VI WS ZA ZM ZW'
).split(' '));
const aliases={USA:'US','UNITED STATES':'US',CANADA:'CA',JPN:'JP',JAPAN:'JP',UK:'GB','UNITED KINGDOM':'GB',
  AUSTRALIA:'AU',INDIA:'IN',MEXICO:'MX',BRAZIL:'BR',BRASIL:'BR','NEW ZEALAND':'NZ'};
const pare=new Set('BR AR CL CO PE UY PY EC BO VE'.split(' '));

// CA DMV snapshot dated 2025-12-31. Light duty only, including OTHER/UNK.
// https://publish.data.ca.gov/dataset/vehicle-fuel-type-count-by-zip-code
// ZIP range, light total, heavy total, light Tesla, Ford, Toyota, Honda. Assign representative
// silhouettes within each make (estimated), leaving all other makes in
// the generic fleet. Waymo is a service overlay, not a registered make.
function registered(total,heavy,tesla,ford,toyota,honda,waymo=0){
  const share=(100-waymo)/total;
  const rest=(total-tesla-ford-toyota-honda)*share;
  // Reserve 4% for cycles and motorbikes. Split known-duty vehicles by
  // registration totals, then estimate van and bus fractions within duty.
  const light=96*total/(total+heavy),large=96-light;
  const classes=[2,2,light*.88,large*.28,light*.12,large*.72];
  const weights=[rest*.16+honda*share*.48,rest*.29+(toyota*.55+honda*.33)*share,
    rest*.04,rest*.43+(toyota*.45+honda*.19+ford*.55)*share,rest*.08,
    waymo,tesla*share,ford*share*.45,0];
  return {classes,weights};
}
// Hatch, sedan, taxi, SUV, van, I-PACE taxi, Model Y, F-Series, tall kei.
// Other areas are estimates. Honda N-Box led FY24 Japan sales.
const mix={
  general:[31,30,3,26,6,0,2,2,0],
  US:[12,28,2,36,6,0,4,12,0],
  california:registered(29089441,935364,1032847,2524399,5856808,3533936), // 90000-96199
  sf:registered(410237,7885,23099,20713,93631,48640,2), // 94102-94159
  peninsula:registered(700452,12209,50550,46052,135113,82496,1), // 94002-94089
  paloAlto:registered(74510,1201,9146,3970,13545,8931,1), // 94301-94306
  sanJose:registered(769500,15281,48306,55293,170346,107762,1), // 95101-95199
  berkeley:registered(73034,876,2954,2437,17576,9839), // 94701-94720
  oakland:registered(261578,6273,8258,17745,63762,35698), // 94601-94621
  sacramento:registered(624103,27205,15328,60127,142728,79666), // 95811-95865
  la:registered(1474785,34767,48186,103551,311988,186201,1), // 90001-90099
  phoenix:[10,26,2,35,6,2,5,14,0],
  JP:[19,16,4,12,10,0,1,0,38],
  GB:[37,18,4,32,7,0,2,0,0],
  AU:[18,21,2,36,9,0,4,10,0],
  IN:[38,22,9,22,9,0,0,0,0],
  MX:[30,32,6,19,6,0,1,6,0],
  BR:[43,22,3,22,6,0,0,4,0]
};
export function trafficRegion(lat,lon,country=''){
  const name=String(country).trim().toUpperCase();
  const iso=Object.hasOwn(aliases,name)?aliases[name]:/^[A-Z]{2}$/.test(name)?name:'';
  const {zone,code:hint}=roadLocation(lat,lon);
  const local=iso||hint;
  const area=areas.find(([code,s,w,n,e])=>(!local||code===local)&&lat>=s&&lat<n&&lon>=w&&lon<e);
  const code=local||area?.[0]||'',city=area?.[5];
  const stop=city==='quebec'?'ARRÊT':code==='JP'?'止まれ':['MX','GT','HN','SV','NI','CR'].includes(code)?'ALTO':pare.has(code)?'PARE':'STOP';
  const fleet=(city==='bay'?mix.california:mix[city])||mix[code]||(code==='CA'?mix.US:mix.general);
  return {code,zone,stop,area:city,left:leftSide.has(code),whiteCenter:['GB','IE','AU','JP','NZ','IN'].includes(code),
    weights:fleet.weights||fleet,classes:fleet.classes||stock[code]};
}

// DfT 2025 counts, same selection as trafficCounts.js. Major then minor.
// Pedal cycles, motorized two-wheelers, cars/taxis, buses/coaches, LGV, HGV.
// Use raw totals to avoid rounding away rarer road users.
const classes={
  London:[[250497,275217,6518849,143560,1836600,399399],[22851,19591,517803,12106,91734,8043]],
  Birmingham:[[2108,4394,816703,7217,142276,43256],[2889,1443,237815,3796,27390,1781]],
  Cardiff:[[1780,2373,374761,2346,84778,27098],[936,383,66069,872,9507,629]],
  Glasgow:[[107,34,27399,51,4284,284],[852,153,39761,702,6557,497]],
  Manchester:[[11630,4656,1253100,12434,230581,58663],[2151,242,62317,656,8609,649]],
};
// Other classes and splits within a class are estimates, including services.
// Stock excludes bicycles. Reserve an estimated 4% of street trips for
// bicycles and retain the observed proportions within the motor fleet.
const stock={};
for(const [code,[year,...motor]] of Object.entries(registrations)){
  const total=motor.reduce((a,b)=>a+b,0);
  stock[code]=[total/24,...motor];
}
// FHWA Highway Statistics 2024 VM-1, urban Interstate vehicle miles,
// millions. Split light duty between passenger and vans using an estimate.
// https://highways.fhwa.dot.gov/sites/fhwa.dot.gov/files/highway_statistics_2024_vm1.pdf
const interstate=[0,2279,506376*.88,2356,506376*.12,21600+49968];
const estimated={
  TH:[3,39,40,3,11,4],
  MX:[3,11,65,6,11,4],US:[2,2,79,2,11,4],
  ID:[3,61,23,2,8,3],VN:[6,65,18,2,6,3],PH:[4,39,36,5,12,4],MY:[3,31,50,2,10,4],
  CN:[9,15,55,4,12,5],KR:[3,9,65,4,15,4],AU:[2,4,72,2,15,5],NZ:[3,4,70,3,15,5],
  ZA:[2,3,65,6,18,6],NG:[3,29,43,9,11,5],KE:[5,32,36,9,13,5],
  general:[4,6,70,3,13,4]
};
export function permitted(kind,road,width){
  if(kind==='bicycle')return !road.fast&&!road.noCycles;
  if(kind==='motorcycle'||kind==='scooter')return !road.noMotorcycles&&(kind!=='scooter'||!road.fast);
  if(kind==='rickshaw')return !road.fast;
  if(['bus','coach','doubleDecker','minibus'].includes(kind))return !road.noBus;
  if(['semi','tanker','boxTruck','refuse'].includes(kind))
    return !road.noFreight&&(kind!=='refuse'||!road.fast)&&(kind!=='semi'||width>=10||road.ramp);
  return true;
}
export function vehicleType(road,width,slot){
  const {region}=road,{code,area}=region||{};
  let counts=region?.classes||classes[area]?.[width>=10?0:1]||estimated[code]||estimated.general;
  const usInterstate=code==='US'&&road.freeway;
  if(usInterstate)counts=interstate;
  if(slot){
    const {day,hour}=slot;
    // Actual GB daytime class counts take precedence on unprofiled roads.
    // Scale the remaining stock by the relative activity of each class.
    const hourly=code==='GB'&&day<5&&hour>=7&&hour<19&&
      (road.freeway||!classes[area])&&britishCounts[road.freeway?'motorway':width>=10?'Major':'Minor'][hour-7];
    if(hourly)counts=hourly;
    else{
      const all=weekly.all[day][hour];
      counts=[counts[0]*all,counts[1]*all,counts[2]*weekly.car[day][hour],
        counts[3]*all,counts[4]*weekly.van[day][hour],counts[5]*weekly.truck[day][hour]];
    }
  }
  // Sample only eligible classes. Otherwise a restricted two-wheeler
  // would silently turn into a passenger car on every limited-access road.
  if(road.fast||road.noCycles||road.noMotorcycles||road.noBus||road.noFreight)
    counts=[road.fast||road.noCycles?0:counts[0],road.noMotorcycles?0:counts[1],counts[2],
      road.noBus?0:counts[3],counts[4],road.noFreight?0:counts[5]];
  let sample=Math.random()*counts.reduce((a,b)=>a+b,0);
  const group=counts.findIndex(n=>(sample-=n)<0);
  const choice=Math.random();
  let kind;
  if(group===0)kind='bicycle';
  if(group===1)kind=choice<(code==='US'?.2:.6)&&!road.fast?'scooter':'motorcycle';
  if(group===2){
    if(choice<.004)kind='police';
    else if((code==='IN'||code==='TH')&&choice<.19)kind='rickshaw';
  }
  if(group===3)kind=road.fast?'coach':area==='London'&&choice<.68?'doubleDecker':
    choice<.21?'minibus':choice>.91?'coach':'bus';
  if(group===4)kind=choice<.025?'ambulance':'van';
  if(group===5&&usInterstate&&choice<49968/71568)kind='semi';
  else if(group===5)kind=choice<.04?'fireEngine':choice<.14&&!road.fast?'refuse':
    choice<.27?'tanker':choice<.62&&width>=10&&!usInterstate?'semi':'boxTruck';
  if(kind&&permitted(kind,road,width))return kind;
  const weights=region?.weights||mix.general;
  let roll=Math.random()*100;
  for(let i=0;i<weights.length;i++)if((roll-=weights[i])<0)return i;
  return 0;
}
