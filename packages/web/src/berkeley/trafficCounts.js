import {selected} from './calendar.js';
import {sceneTime} from './astronomy.js';
import {weekly,britishCounts} from '../worlds/earth/streets/traffic/trafficWorld.js';

// Historical samples, rounded vehicles/hour per surveyed direction.
// NYC DOT Automated Traffic Volume Counts, 2024-25, dataset 7ym2-wayt.
// 4 * mean(vol) grouped by boro, direction and hh across 15-minute rows.
// https://data.cityofnewyork.us/Transportation/Automated-Traffic-Volume-Counts/7ym2-wayt
// GB Department for Transport 2025 raw counts, mean all_motor_vehicles + pedal_cycles by
// local authority (London by region), road_type and hour (07-18), N/S/E/W.
// Contains public sector information licensed under the Open Government
// Licence v3.0 https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/
// https://roadtraffic.dft.gov.uk/downloads
const counts={
  Birmingham:{
    Major:[1313,1327,1182,1101,1124,1190,1219,1305,1354,1407,1389,1252],
    Minor:[194,269,199,177,181,195,197,217,255,262,253,221],
  },
  Bronx:{
    E:[211,141,105,92,108,173,320,442,476,448,466,500,535,570,619,661,673,666,606,521,439,352,297,267],
    N:[345,221,172,149,160,222,399,560,580,540,538,549,562,599,625,641,655,630,591,570,541,502,448,416],
    S:[65,40,32,30,43,87,163,243,231,239,240,254,282,295,296,305,311,312,284,248,214,170,132,109],
    W:[146,93,65,59,93,177,426,578,551,511,503,520,545,581,626,657,680,660,592,524,448,359,296,229],
  },
  Brooklyn:{
    E:[239,158,117,95,99,131,194,269,299,301,316,344,361,387,417,441,454,457,440,406,366,318,308,292],
    N:[224,165,125,114,173,291,398,459,472,470,454,463,467,484,501,523,519,525,496,456,417,385,355,304],
    S:[396,286,219,181,193,270,401,510,556,548,559,593,611,627,661,686,708,723,711,678,637,584,543,490],
    W:[118,81,65,62,74,131,244,324,337,325,308,308,316,328,347,362,368,359,331,288,243,206,176,150],
  },
  Cardiff:{
    Major:[2312,2283,1892,1692,1752,1859,1887,2015,2273,2433,2378,1880],
    Minor:[200,285,219,211,228,249,243,247,286,296,293,259],
  },
  Glasgow:{
    Major:[1458,1566,1326,1164,1226,1294,1288,1388,1412,1388,1297,1274],
    Minor:[165,231,187,169,181,198,201,226,256,268,262,209],
  },
  London:{
    Major:[1425,1411,1304,1232,1238,1282,1303,1363,1410,1493,1542,1473],
    Minor:[152,192,139,122,125,132,134,150,176,180,186,165],
  },
  Manchester:{
    Major:[1823,1754,1580,1430,1455,1537,1566,1679,1806,1877,1806,1574],
    Minor:[118,179,120,101,106,113,117,137,168,167,160,136],
  },
  Manhattan:{
    E:[455,326,244,213,264,361,532,667,673,666,670,681,716,739,790,823,818,803,794,768,706,669,604,557],
    N:[402,236,168,137,179,283,533,743,760,721,721,723,747,790,862,909,931,911,892,828,754,711,682,582],
    S:[350,247,174,137,153,229,440,629,659,626,603,631,646,656,696,721,703,706,694,654,602,565,527,466],
    W:[398,279,214,204,303,507,713,833,808,771,764,764,778,798,833,859,859,857,833,792,737,691,621,535],
  },
  Queens:{
    E:[179,130,98,85,99,140,200,319,354,331,344,377,407,428,475,484,489,484,453,398,352,306,259,221],
    N:[215,141,99,104,185,410,578,723,744,704,647,651,646,684,717,709,671,674,649,590,529,466,401,319],
    S:[214,142,101,95,158,279,375,455,478,470,455,457,462,505,525,522,510,520,500,471,457,424,371,296],
    W:[160,117,96,91,133,221,339,441,452,432,426,415,416,428,451,453,448,454,440,404,349,306,267,210],
  },
  Staten:{
    E:[44,29,18,20,34,86,245,297,306,307,282,296,300,317,319,308,326,323,311,261,179,154,124,80],
    N:[123,79,60,73,163,477,1243,1746,1684,1541,1462,1544,1531,1530,1578,1586,1405,1377,1105,807,590,438,358,253],
    S:[179,104,66,56,83,165,333,698,959,967,1094,1278,1479,1616,1933,2111,2052,2004,1661,1284,964,646,424,286],
    W:[72,53,32,25,34,46,115,290,372,310,299,344,382,413,532,568,547,528,474,380,282,203,160,113],
  },
};
// Resolve only the zones visible in the streaming window. Reuse each
// calendar reading across rebuilds. No wall-clock formatting in the draw loop.
export const trafficPeriod=()=>Math.floor(sceneTime()/900000);
const clocks=new Map();
export function localTime(zone,period){
  let entry=clocks.get(zone);
  if(entry?.period===period&&entry.date===selected)return entry;
  if(!entry){
    if(clocks.size>=8)clocks.clear();
    const options={timeZone:zone,hourCycle:'h23',weekday:'short',hour:'2-digit',minute:'2-digit'};
    let clock;
    try{clock=new Intl.DateTimeFormat('en-GB',options)}
    catch{clock=new Intl.DateTimeFormat('en-GB',{...options,timeZone:'UTC'})}
    clocks.set(zone,entry={clock});
  }
  const parts=Object.fromEntries(entry.clock.formatToParts(period*900000).map(p=>[p.type,p.value]));
  entry.period=period;
  entry.date=selected;
  entry.day=selected?(selected.getUTCDay()+6)%7:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(parts.weekday);
  entry.hour=Number(parts.hour);entry.time=entry.hour+Number(parts.minute)/60;
  return entry;
}

// Estimated amounts are deliberately separate from hourly observations.
// Model passing traffic, not the number of vehicles registered in an area.
function hourly(road,width,ux,uz,slot,regional){
  const {area,code}=road.region||{},row=counts[area];
  const {time,hour,day}=slot;
  const activity=weekly.all[day][hour]/100;
  if(road.freeway){
    if(code==='GB'&&day<5&&hour>=7&&hour<19)
      return britishCounts.motorway[hour-7].reduce((a,b)=>a+b,0);
    return Math.max(1,Math.min(5,road.lanes||Math.round(width/3.6)))*390*activity*(1+.35*(regional-1));
  }
  if(road.ramp)return 345*activity*(1+.35*(regional-1));
  if(area==='sf'&&width>=10&&day<5){
    // SFCTA 2025 CMP figures 4-27/28, totals across 29 midblocks.
    // Preserve the peak totals and distribute the off-peak remainder by
    // the borrowed curve, rather than treating 3 am like midday.
    if(time>=7&&time<9)return 88473/(29*4);
    if(time>=16.5&&time<18.5)return 98146/(29*4);
    const curve=weekly.all[day];
    const sum=curve.reduce((a,b)=>a+b,0)-curve[7]-curve[8]-.5*curve[16]-curve[17]-.5*curve[18];
    return (733410-88473-98146)*curve[hour]/(29*2*sum);
  }
  if(code==='GB'){
    const group=width>=10?'Major':'Minor';
    if(day<5&&hour>=7&&hour<19)
      return row?.[group]?.[hour-7]??britishCounts[group][hour-7].reduce((a,b)=>a+b,0);
  }
  if(row?.N){
    const direction=Math.abs(ux)>Math.abs(uz)?(ux>0?'E':'W'):(uz>0?'S':'N');
    return row[direction][hour];
  }
  return (width>=13?860:width>=12?530:width>=10?360:width>=9?175:85)*activity*regional;
}

export function trafficFlow(regional=1){
  const period=trafficPeriod(),profiles=new Map();
  return (road,width,ux,uz)=>{
    // Only NYC has individual cardinal observations. Reuse the same
    // independent link profile across the three-metre road subdivisions.
    let index=0;
    if(counts[road.region?.area]?.N)index=Math.abs(ux)>Math.abs(uz)?(ux>0?1:2):(uz>0?3:4);
    let byDirection=profiles.get(road);
    if(!byDirection)profiles.set(road,byDirection=[]);
    if(!byDirection[index]){
      const slot=localTime(road.region?.zone||'UTC',period);
      byDirection[index]={slot,// Keep public counts intact. Only unsurveyed estimates use density.
        count:hourly(road,width,ux,uz,slot,regional),
        original:regional===1?undefined:hourly(road,width,ux,uz,slot,1)};
    }
    return byDirection[index];
  };
}
