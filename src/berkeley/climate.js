// Coordinates are from the game map. Never request device location.
export function climate(frame){
  const local={weather:'clear',rainScale:1,label:'Checking weather…',zone:'America/Los_Angeles'};
  let clock,lastSecond=-1,reading,previousDate,previousHour;
  function zone(id){
    clock=new Intl.DateTimeFormat('en-GB',{timeZone:id,hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit',day:'2-digit'});
    local.zone=id;lastSecond=-1;previousDate=previousHour=undefined;
  }
  zone(local.zone);
  local.time=()=>{
    const now=Date.now(),second=Math.floor(now/1000);
    if(lastSecond!==second){
      const v=Object.fromEntries(clock.formatToParts(now).map(p=>[p.type,p.value]));
      const h=+v.hour+v.minute/60+v.second/3600;
      reading={h,days:previousDate!==v.day&&previousHour>23&&h<1?1:0};
      previousDate=v.day;previousHour=h;lastSecond=second;
    }else reading.days=0;
    return reading;
  };
  let retry=0,x0=Infinity,z0=Infinity,controller,expiry=0;
  // No forecast is a dry, neutral sky. Never pull a fantasy biome's
  // thunderstorm or snow line into an Earth location.
  function clear(label='Weather unavailable'){
    local.weather='clear';local.rainScale=1;local.label=label;expiry=0;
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
      const hours=Math.round(lon/15);
      zone(frame.home?'America/Los_Angeles':'Etc/GMT'+(hours>0?'-':'+')+Math.abs(hours));
    }
    if(lat<17||lat>73||lon> -60||lon< -180){clear('No local forecast');return}
    const request=controller;
    const timer=setTimeout(()=>request.abort(),12000);
    async function get(url){
      const r=await fetch(url,{signal:request.signal,credentials:'omit',referrerPolicy:'no-referrer'});
      if(!r.ok){
        if(r.status===429&&controller===request){
          const after=r.headers.get('retry-after');
          const wait=Number(after)*1000||Date.parse(after)-Date.now()||900000;
          retry=Date.now()+Math.max(300000,wait);clear('Weather rate limited');
        }
        throw Error('Weather unavailable');
      }
      return (await r.json()).properties;
    }
    (async()=>{
      const point=await get('https://api.weather.gov/points/'+lat.toFixed(4)+','+lon.toFixed(4));
      if(request.signal.aborted)return;
      if(point.timeZone&&point.timeZone!==local.zone)zone(point.timeZone);
      if(!point.forecastHourly?.startsWith('https://api.weather.gov/gridpoints/'))throw Error('No forecast');
      const forecast=await get(point.forecastHourly);
      if(request.signal.aborted)return;
      const time=Date.now(),period=forecast.periods.find(p=>Date.parse(p.startTime)<=time&&time<Date.parse(p.endTime));
      if(!period?.shortForecast)throw Error('No current forecast');
      const s=period.shortForecast;
      const possible=/chance|isolated|possible/i.test(s);
      local.weather=!possible&&/thunder/i.test(s)?'storm':!possible&&/snow|sleet|flurr|ice pellets/i.test(s)?'snow':
        /rain|shower|drizzle/i.test(s)?'rain':/fog|haze|smoke|overcast|mostly cloudy/i.test(s)?'mist':'clear';
      local.rainScale=/drizzle|slight chance/i.test(s)?.35:/light|chance/i.test(s)?.62:1;
      local.label='NWS · '+s;
      expiry=Date.parse(period.endTime);retry=Math.min(retry,expiry);
    })().catch(()=>{
      if(controller===request&&local.label!=='Weather rate limited'){
        if(!expiry)clear();
        retry=Date.now()+300000;
      }
    }).finally(()=>clearTimeout(timer));
  };
  local.reset=()=>{controller?.abort();controller=null;x0=Infinity;retry=0;clear('Checking weather…')};
  return local;
}
