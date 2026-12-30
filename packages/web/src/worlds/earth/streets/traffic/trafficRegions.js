import {nearZip} from './trafficZip.js';
import {registrationCounty,municipality} from './trafficLocal.js';
import {localFleet} from './trafficDistricts.js';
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
  const weights=[rest*.16+honda*share*.48,rest*.29+(toyota*.42+honda*.33)*share,
    rest*.04,rest*.43+(toyota*.37+honda*.19+ford*.55)*share,rest*.08,
    waymo,tesla*share,ford*share*.45,0,0,toyota*share*.08,0,0,toyota*share*.13];
  return {classes,weights};
}
// Hatch, sedan, taxi, SUV, van, I-PACE taxi, Model Y, F-Series, tall kei.
// Other areas are estimates. Honda N-Box led FY24 Japan sales.
const mix={
  general:[27,25,4,26,3,0,0,0,0,3,6,0,6],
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
  IN:[38,22,9,22,9,0,0,0,0],
};
// Passenger silhouettes are estimates unless a registration override exists.
// Hatch, saloon, taxi, SUV, camper, autonomous taxi, Model Y, full-size
// pickup, kei, estate, mid-size pickup, London cab, MPV, liftback.
// Never assign a US-specific fleet merely because a country lacks data.
const markets=new Map();
function market(list,weights){
  for(const code of list.split(' '))markets.set(code,weights);
}
market('CA PM',[12,22,2,36,5,0,3,12,0,3,3,0,2]);
market('PR VI GU MP AS UM',[18,27,3,31,3,0,1,6,0,1,6,0,4]);
market('DE AT CH LI LU',[27,17,3,25,3,0,3,0,0,17,1,0,3,1]);
market('FR MC BE NL',[39,12,3,24,3,0,3,0,0,8,1,0,5,2]);
market('SE FI DK IS AX FO GL',[21,12,2,30,3,0,6,0,0,19,2,0,3,2]);
market('NO SJ',[18,9,2,32,3,0,12,0,0,16,2,0,3,3]);
market('IT VA SM ES AD PT GR MT CY GI',[48,12,3,21,3,0,1,0,0,5,2,0,4,1]);
market('GB IE JE IM GG',[35,15,4,26,3,0,2,0,0,8,1,0,4,2]);
market('PL CZ SK HU SI HR LT LV EE RO BG RS ME BA MK AL XK MD UA BY',[30,25,4,18,2,0,1,0,0,15,1,0,4]);
market('KP',[16,42,7,16,1,0,0,0,0,4,3,0,11]);
market('RU KZ KG UZ TM TJ AM AZ GE MN',[17,39,5,29,1,0,0,0,0,5,2,0,2]);
market('AE BH QA KW SA OM',[9,35,6,36,1,0,1,3,0,0,7,0,2]);
market('IL PS LB TR JO SY IR IQ YE',[24,38,5,20,1,0,1,0,0,2,5,0,3,1]);
market('CN MO',[12,34,6,31,1,0,4,0,0,1,2,0,8,1]);
market('HK',[10,18,16,22,1,0,5,0,0,1,0,0,24,3]);
market('TW KR',[13,32,6,31,1,0,2,0,0,2,2,0,8,3]);
market('JP',[15,13,4,12,1,0,1,0,36,1,0,0,10,7]);
market('SG',[14,30,10,19,1,0,2,0,0,2,0,0,15,7]);
market('TH LA KH MM',[15,22,6,20,1,0,1,0,0,0,26,0,8,1]);
market('ID PH MY BN TL VN',[19,17,6,24,1,0,0,0,0,0,10,0,22,1]);
market('BD BT NP LK PK MV AF',[32,28,8,14,1,0,0,0,0,2,6,0,8,1]);
market('AU NZ CX CC NF',[17,16,2,32,3,0,3,1,0,4,16,0,3,3]);
market('FJ FM KI MH NR NU PG PW PN FK SB TO WS TV VU CK TK WF NC PF GS AQ IO TF',[15,16,5,28,3,0,0,0,0,3,19,0,10,1]);
market('MX GT HN NI CR PA BZ SV',[27,29,6,17,2,0,1,3,0,1,10,0,4]);
market('BR AR UY PY CL',[40,19,4,20,1,0,0,1,0,2,10,0,3]);
market('CO EC PE BO VE GY SR GF',[27,28,8,20,1,0,0,0,0,2,10,0,4]);
market('AG AI AW BB BL BM BQ BS CU CW DM DO GD GP HT JM KN KY LC MF MQ MS SX TC TT VC VG',[22,27,6,23,1,0,0,0,0,3,8,0,9,1]);
market('MA DZ TN EG LY EH SD',[32,30,9,13,2,0,0,0,0,3,6,0,5]);
market('ZA NA BW ZW SZ LS MZ ZM AO',[27,18,4,21,1,0,0,0,0,2,21,0,6]);
market('KE UG TZ RW BI ET SO DJ ER SS MG MU RE YT KM SC MW',[20,22,6,22,1,0,0,0,0,6,10,0,12,1]);
market('BJ BF CV CM CF TD CG CD CI GQ GA GM GH GN GW LR ML MR NE NG ST SN SL TG SH',[22,29,8,19,1,0,0,0,0,4,8,0,9]);

// City windows only tune visible passenger types. Independent road class
// counts, driving side and measured hourly schedules retain precedence.
const metros={
  JP:[['Tokyo',35.51,139.56,35.82,139.94,[14,21,12,13,1,0,1,0,13,1,0,0,14,10]],
      ['Kyoto',34.89,135.64,35.12,135.87,[18,13,10,10,1,0,1,0,25,1,0,0,12,9]],
      ['Osaka',34.57,135.39,34.79,135.62,[16,16,9,12,1,0,1,0,21,1,0,0,15,8]]],
  DE:[['Berlin',52.34,13.08,52.68,13.77]],
  TH:[['Bangkok',13.55,100.33,13.98,100.92,[17,29,13,17,1,0,1,0,0,0,12,0,9,1]]],
  KR:[['Seoul',37.42,126.76,37.71,127.19]],
  AE:[['Dubai',24.95,55.01,25.31,55.45]],
  TW:[['Taipei',24.95,121.43,25.20,121.67]],
};
const nyc=new Set(['Manhattan','Bronx','Queens','Brooklyn','Staten']);
const borough=[10,29,11,30,1,0,3,3,0,1,2,0,6,4];
const manhattan=[7,26,23,26,1,0,3,1,0,1,1,0,6,5];
const london=[28,19,0,22,2,0,3,0,0,7,0,9,5,5];
const localUS=new Map();
function stateMix(district){
  if(!district)return mix.US;
  if(!localUS.has(district.id)){
    const share=district.truckShare;
    // Broad FHWA truck totals cannot distinguish make or body style.
    const utility=share*74,sedan=87-utility;
    localUS.set(district.id,[sedan*.28,sedan*.72,2,utility*.66,3,0,3,utility*.24,0,1,utility*.1,0,4]);
  }
  return localUS.get(district.id);
}
// Registration distributions apply to the private fleet only. Preserve
// the service share from the city profile before normalizing private types.
const boroughs={'New York':'Manhattan',Richmond:'Staten',Kings:'Brooklyn',Queens:'Queens',Bronx:'Bronx'};
function countyCars(county,base){
  const [state,name,data]=county;
  const [total,a,b,c,d,e,f,g]=data;
  const weights=new Array(18).fill(0);
  const service=base[2]/base.reduce((x,y)=>x+y,0);
  if(state==='NY'){
    // SUBN includes SUVs, wagons and MPVs. Their relative proportions
    // and the split between Model 3/S and Y/X remain estimates.
    const sedan=total-a-b-c-e,utility=a-d;
    weights[0]=sedan*.16;weights[1]=sedan*.72;weights[13]=sedan*.12;
    weights[3]=utility*.76;weights[9]=utility*.11;weights[12]=utility*.13+c;
    weights[7]=f;weights[10]=b-f-g;weights[15]=g;
    weights[6]=d*.88;weights[17]=d*.12;
    weights[14]=e*.87;weights[16]=e*.13;
  }else{
    // Washington reports the models directly. Remove the estimated
    // Tesla share before filling remaining slots from the state mix.
    const other=base.reduce((n,v,i)=>n+(i===6||i===2?0:v),0);
    const share=(total-a-b-c-d-e)/other;
    for(let i=0;i<base.length;i++)if(i!==2&&i!==6)weights[i]=base[i]*share;
    weights[14]=a;weights[6]=b;weights[16]=c;weights[17]=d;weights[15]=e;
  }
  weights[2]=total*service/(1-service);
  return {weights,colors:data.slice(8),fleetName:name+' County'};
}
// LTA 2024 annual car population by make. Excludes the taxi overlay.
// https://data.gov.sg/datasets/d_20d3fc7f08caa581c5586df51a8993c5/view
const singapore=markets.get('SG').map((n,i)=>i===2?660339/9:i===6?5163:n*(660339-5163)/88);
function neighborhood(code,lat,lon,district,county,fleet){
  if(county)return countyCars(county,fleet.weights||fleet);
  if(code==='US'&&(district?.id==='US-CA'||fleet===mix.california||fleet.classes)){
    const point=nearZip(lat,lon);
    if(point){
      const [zip,,,total,heavy,tesla,ford,toyota,honda,early]=point;
      const local=registered(total,heavy,tesla,ford,toyota,honda,fleet.weights?.[5]||0);
      const w=local.weights,unit=w[6]/(tesla||1);
      // No Model Y before 2020. DMV reports make and year, not model.
      // Split each cohort using estimates; preserve total Tesla share.
      w[6]=(tesla-early)*unit*.59;
      w[14]=unit*(early*.56+(tesla-early)*.34);
      w[15]=0;w[16]=unit*(early*.29+(tesla-early)*.03);
      w[17]=unit*(early*.15+(tesla-early)*.04);
      return {...local,fleetName:'near '+zip};
    }
  }
  if(code==='BR'){
    const row=municipality(lat,lon,district?.id);
    if(row){
      const motor=row[5];
      return {weights:fleet,classes:[motor.reduce((a,b)=>a+b,0)/24,...motor],colors:row[6],fleetName:row[1]};
    }
  }
  if(code==='SG')return {weights:singapore,fleetName:'LTA'};
  return fleet;
}
export function trafficRegion(lat,lon,country=''){
  const name=String(country).trim().toUpperCase();
  const iso=Object.hasOwn(aliases,name)?aliases[name]:/^[A-Z]{2}$/.test(name)?name:'';
  const {zone,code:hint}=roadLocation(lat,lon);
  const local=iso||hint;
  const area=areas.find(([code,s,w,n,e])=>(!local||code===local)&&lat>=s&&lat<n&&lon>=w&&lon<e);
  const code=local||area?.[0]||'';
  const county=code==='US'?registrationCounty(lat,lon):null;
  const city=county?.[0]==='NY'?boroughs[county[1]]:area?.[5];
  const stop=city==='quebec'?'ARRÊT':code==='JP'?'止まれ':['MX','GT','HN','SV','NI','CR'].includes(code)?'ALTO':pare.has(code)?'PARE':'STOP';
  const metro=metros[code]?.find(([,s,w,n,e])=>lat>=s&&lat<n&&lon>=w&&lon<e);
  const homeState=county?'US-'+county[0]:nyc.has(city)?'US-NY':city==='phoenix'?'US-AZ':
    code==='US'&&city&&city!=='california'?'US-CA':
    code==='JP'?({Kyoto:'JP-26',Tokyo:'JP-13',Osaka:'JP-27'})[metro?.[0]]:null;
  const district=localFleet(code,lat,lon,homeState);
  // The coarse California windows touch western Nevada and Arizona.
  // Don't leak California ZIP registrations over a known state border.
  const outsideCA=district&&district.id!=='US-CA'&&code==='US';
  const place=outsideCA&&city==='california'?undefined:metro?.[0]||city;
  const taxi=nyc.has(city)?'NY':code==='HK'||code==='JP'?code:code==='SG'?'Singapore':place;
  const named=outsideCA&&city==='california'?null:city==='bay'?mix.california:mix[city];
  const base=metro?.[5]||named||(city==='Manhattan'?manhattan:nyc.has(city)?borough:
    city==='London'?london:code==='US'?district?.id==='US-CA'?mix.california:stateMix(district):
    markets.get(code)||mix[code]||mix.general);
  const fleet=neighborhood(code,lat,lon,district,county,base);
  const weights=fleet.weights||fleet;
  const {colors,fleetName}=fleet;
  const paintTotal=colors?.reduce((s,n)=>s+n,0);
  return {code,zone,stop,area:place,taxi,colors,paintTotal,fleetName,district:county?'US-'+county[0]:district?.id,left:leftSide.has(code),
    whiteCenter:['GB','IE','AU','JP','NZ','IN'].includes(code),
    weights,total:weights.reduce((a,b)=>a+b,0),classes:fleet.classes||district?.classes||stock[code]};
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
  if(kind==='semi'&&road.region?.area==='Manhattan'&&!road.fast)return false;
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
  if(group===3)kind=road.fast?'coach':(area==='London'||code==='HK')&&choice<.68?'doubleDecker':
    choice<.21?'minibus':choice>.91?'coach':'bus';
  if(group===4)kind=choice<.025?'ambulance':'van';
  if(group===5&&usInterstate&&choice<49968/71568)kind='semi';
  else if(group===5)kind=choice<.04?'fireEngine':choice<.14&&!road.fast?'refuse':
    choice<.27?'tanker':choice<.62&&width>=10&&!usInterstate?'semi':'boxTruck';
  if(kind==='semi'&&area==='Manhattan'&&!road.fast)kind='boxTruck';
  if(kind&&permitted(kind,road,width))return kind;
  const weights=region?.weights||mix.general;
  let roll=Math.random()*(region?.total||100);
  for(let i=0;i<weights.length;i++)if((roll-=weights[i])<0)return i;
  return 0;
}
