import {cityHeaders} from '../../../session.js';
// Coordinates are from the game map. Never request device location.
import {localCalendar,selected} from '../../../berkeley/calendar.js';
import {sceneTime} from '../../../berkeley/astronomy.js';
import timeZoneAt from '../../../../assets/vendor/tz-lookup.js';
// Amount of sky covered, separate from visibility and precipitation.
// Nearby US station reports describe each cloud layer by its coverage.
const layerCover={ CLR:0, SKC:0, FEW:.18, SCT:.44, BKN:.78, OVC:1 };
function estimatedCover(s) {
  if(/overcast|cloudy skies/.test(s) && !/partly|mostly/.test(s))return 1;
  if(/mostly cloudy|considerable cloud|broken clouds?|mostlycloudy/.test(s))return .82;
  if(/partly|partially|scattered clouds?|increasing clouds|decreasing clouds/.test(s))return .48;
  if(/mostly sunny|mostly clear|few clouds?|fair/.test(s))return .22;
  if(/cloud/.test(s))return .98;
  if(/clear|sunny/.test(s))return .04;
}
export function conditions(description, cover) {
  const s=String(description||'').toLowerCase();
  const possible=/chance|isolated|possible|slight|scattered/.test(s);
  const thunder=/thunder|lightning|t-storm/.test(s);
  const lightning=thunder&&!possible;
  const snow=/snow|sleet|flurr|ice pellets|blizzard|wintry mix/.test(s);
  const rain=/rain|shower|drizzle|hail/.test(s)||thunder;
  const fog=/fog|haze|smoke|mist/.test(s);
  const rainScale=/slight|drizzle/.test(s) ? .32 : possible ? .44 : /light(?!ning)/.test(s) ? .5 : /heavy|blizzard/.test(s) ? 1 : .72;
  const weather=snow?'snow':lightning?'storm':rain?'rain':fog?'mist':'clear';
  const measured=Number.isFinite(cover)&&cover>=0&&cover<=1 ? cover : undefined;
  const clouds=measured??estimatedCover(s);
  if(weather==='clear'&&clouds==null)return;
  const cloudCover=lightning ? Math.max(.86,clouds??1) :
    clouds??(fog ? .9 : possible || /shower/.test(s) ? .62 : .94);
  const indicator=weather==='clear' ? (cloudCover>=.72?'cloudy':cloudCover>=.28?'partly':'clear') :
    weather==='rain'&&possible?'showers':weather;
  return {weather,indicator,rainScale,cloudCover,lightning};
}

// NWS stations can be many kilometres away or hours behind. Do not
// replace a local rain forecast with a distant airport's clear sky.
export function observed(report,km,now=Date.now()){
  const stamp=Date.parse(report?.timestamp), text=report?.textDescription?.trim();
  if(!text || !(stamp<=now && now-stamp<30*60000))return;
  let cover;
  for(const layer of report.cloudLayers||[]){
    const amount=layerCover[layer?.amount];
    if(Number.isFinite(amount))cover=Math.max(cover??0,amount);
  }
  const sky=conditions(text,cover);
  if(!sky || !(km<=(['rain','snow','storm'].includes(sky.weather)?12:5)))return;
  return {sky,text,end:stamp+30*60000};
}

function degreesC(value,unit){
  if(!Number.isFinite(value))return;
  if(unit==='F'||unit==='wmoUnit:degF')return (value-32)*5/9;
  if(unit==='C'||unit==='wmoUnit:degC')return value;
}

export function climate(frame){
  const local={weather:'clear',rainScale:1,cloudCover:null,lightning:false,label:'Checking weather…',zone:'America/Los_Angeles'};
  let southern=false,clock,lastSecond=null,reading,previousDate,previousHour;
  function zone(id){
    clock=new Intl.DateTimeFormat('en-GB',{timeZone:id,hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'});
    local.zone=id;lastSecond=null;previousDate=previousHour=undefined;
  }
  zone(local.zone);
  local.time=()=>{
    const now=sceneTime(),second=Math.floor(now/1000);
    if(lastSecond!==second){
      const v=Object.fromEntries(clock.formatToParts(now).map(p=>[p.type,p.value]));
      localCalendar(+v.year,+v.month,+v.day,southern);
      local.clockText=v.hour+':'+v.minute;
      const h=+v.hour+v.minute/60+v.second/3600;
      // Follow the viewed district's local calendar, including the date line.
      const length=new Date(Date.UTC(+v.year,+v.month,0)).getUTCDate();
      local.monthPosition=+v.month-1+(+v.day-1+h/24)/length;
      reading={h,days:previousDate!==v.day&&previousHour>23&&h<1?1:0};
      previousDate=v.day;previousHour=h;lastSecond=second;
    }else reading.days=0;
    return reading;
  };
  let retry=0,x0=Infinity,z0=Infinity,controller,expiry=0;
  // No forecast is a dry, neutral sky. Never pull a fantasy biome's
  // thunderstorm or snow line into an Earth location.
  function clear(label='Weather unavailable'){
    local.temperatureC=undefined;local.weather='clear';local.indicator=null;local.cloudCover=null;local.lightning=false;local.rainScale=1;local.label=label;expiry=0;
  }
  local.follow=(x,z)=>{
    const now=Date.now();
    if(expiry&&now>=expiry)clear();
    const moved=(x-x0)**2+(z-z0)**2>3000**2;
    if(!moved&&now<retry)return;
    controller?.abort();controller=new AbortController();
    if(moved)clear('Checking weather…');
    x0=x;z0=z;retry=now+900000;
    const [lat,lon]=frame.coords(x,z);
    if(moved){
      southern=lat<0;
      // The clock follows the map even when no forecast is available.
      // Intl applies daylight savings and fractional offsets for this zone.
      try{zone(timeZoneAt(lat,lon))}
      catch{
        // Older browsers may not recognize a newly assigned IANA name.
        const hours=Math.round(lon/15);
        zone('Etc/GMT'+(hours>0?'-':'+')+Math.abs(hours));
      }
    }
    if(globalThis.navigator?.onLine===false){
      clear('Local weather');
      controller.abort();
      retry=now+5000;
      return;
    }
    const northAmerica=lat>=17&&lat<=73&&lon<=-60&&lon>=-180;
    const request=controller;
    const timer=setTimeout(()=>request.abort(),12000);
    let limitedUntil=0;
    const current=()=>controller===request&&!request.signal.aborted;
    async function get(url){
      const r=await fetch(url,{signal:request.signal,credentials:'omit',referrerPolicy:'no-referrer'});
      if(!r.ok){
        if(r.status===429){
          const after=r.headers.get('retry-after');
          const wait=Number(after)*1000||Date.parse(after)-Date.now()||900000;
          limitedUntil=Date.now()+Math.max(300000,wait);
        }
        throw Error('Weather unavailable');
      }
      return r.json();
    }
    function apply(sky,label,end,delay,temperatureC){
      if(!current())return;
      Object.assign(local,sky,{label,temperatureC});
      expiry=end;
      retry=Math.min(end,Date.now()+delay);
    }
    async function globalForecast(){
      const response=await fetch('/weather?lat='+lat.toFixed(2)+'&lon='+lon.toFixed(2),
        {signal:request.signal,headers:cityHeaders(),credentials:'omit',referrerPolicy:'no-referrer'});
      if(!response.ok)throw Error('Forecast unavailable');
      const {code,end,ttl,cloudCover,temperatureC}=await response.json();
      if(controller!==request||request.signal.aborted)return;
      const time=Date.now();
      if(!code||!(time<end&&end<=time+3600000)||!Number.isFinite(ttl))throw Error('Outdated forecast');
      const sky=conditions(code,cloudCover);
      if(!sky)throw Error('Unknown forecast');
      const text=code.replace(/(light|heavy|partly|and|clear|fair|rain|snow|sleet|showers)(?=[a-z])/g,'$1 ');
      apply(sky,'MET Norway · '+text,end,Math.max(60000,ttl*1000)+Math.random()*12000,temperatureC);
    }
    async function latest(point){
      if(!point.observationStations?.startsWith('https://api.weather.gov/gridpoints/'))return;
      const list=await get(point.observationStations);
      if(!current())return;
      let nearest,km=12;
      for(const station of list.features||[]){
        const id=station.properties?.stationIdentifier, coords=station.geometry?.coordinates;
        if(!coords||!/^[A-Z0-9]{3,8}$/.test(id||''))continue;
        const distance=111.2*Math.hypot(coords[1]-lat,(coords[0]-lon)*Math.cos(lat*Math.PI/180));
        if(distance<km){km=distance;nearest=id}
      }
      if(!nearest)return;
      const report=await get('https://api.weather.gov/stations/'+nearest+'/observations/latest');
      const actual=observed(report.properties,km);
      if(actual){
        const temp=report.properties.temperature;
        const measured=degreesC(temp?.value,temp?.unitCode);
        apply(actual.sky,'NWS · '+actual.text,measured==null?Math.min(expiry,actual.end):actual.end,
          600000,measured??local.temperatureC);
      }
    }
    async function nws(){
      const {properties:point}=await get('https://api.weather.gov/points/'+lat.toFixed(4)+','+lon.toFixed(4));
      if(!current())return;
      if(point.timeZone&&point.timeZone!==local.zone)zone(point.timeZone);
      if(!point.forecastHourly?.startsWith('https://api.weather.gov/gridpoints/'))throw Error('No forecast');
      const {properties:forecast}=await get(point.forecastHourly);
      if(!current())return;
      const time=Date.now(),period=forecast.periods.find(p=>Date.parse(p.startTime)<=time&&time<Date.parse(p.endTime));
      const sky=conditions(period?.shortForecast);
      if(!sky)throw Error('No current forecast');
      apply(sky,'NWS · '+period.shortForecast,Date.parse(period.endTime),600000,degreesC(period.temperature,period.temperatureUnit));
      // Do not block the initial sky on an optional station report.
      try{await latest(point)}catch{}
    }
    // Prefer local reports where the US service operates. Elsewhere,
    // and if the local feed fails, retain the worldwide MET forecast.
    (async()=>{
      if(northAmerica){
        try{await nws();return}catch{if(!current())return}
      }
      await globalForecast();
    })().catch(()=>{
      if(controller!==request)return;
      if(!expiry)clear();
      retry=Date.now()+300000;
    }).finally(()=>{
      clearTimeout(timer);
      if(controller===request&&limitedUntil)retry=Math.max(retry,limitedUntil);
    });
  };
  local.reset=()=>{controller?.abort();controller=null;x0=Infinity;retry=0;clear('Checking weather…')};
  // Keep fetching the current report while visiting a calendar date.
  // No historical observations are available for that date.
  const dry={temperatureC:undefined,weather:'clear',indicator:null,rainScale:0,
    cloudCover:null,lightning:false,label:''};
  return new Proxy(local,{get(target,key){
    if(selected&&Object.hasOwn(dry,key))return dry[key];
    return target[key];
  }});
}
