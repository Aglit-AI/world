import {t,locale} from '../../../i18n.js';

const days=['31','96','0'];
const pad=n=>String(n).padStart(2,'0');
export const atTime=m=>pad(Math.floor(m/60)%24)+':'+pad(m%60)+(m>=1440?' +1':'');
const service=kind=>[t('ct.local','Local'),t('ct.local','Local'),t('ct.limited','Limited'),t('ct.express','Express'),t('ct.south','South County')][kind];
export function trainName(journey){
  return service(journey.kind)+' '+journey.number;
}
// Resolve service midnights in Los Angeles, including yesterday's 24:xx trips.
const dateParts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function serviceDays(time){
  const p=Object.fromEntries(dateParts.formatToParts(new Date(time)).map(v=>[v.type,v.value]));
  const base=Date.UTC(+p.year,+p.month-1,+p.day);
  const midnight=Math.floor(time/1000)*1000-(+p.hour*3600+p.minute*60+Number(p.second))*1000;
  const days=[];
  // This published snapshot spans a single standard-time period.
  for(let i=-1;i<9;i++){
    const d=new Date(base+i*86400000),date=d.toISOString().slice(0,10);
    if(date<'2026-11-13'||date>'2027-01-31')continue;
    const special=['2026-11-27','2026-12-24','2027-01-27'].includes(date);
    const weekend=[0,6].includes(d.getUTCDay())||['2026-11-26','2026-12-25','2027-01-01'].includes(date);
    days.push({day:special?'0':weekend?'96':'31',start:midnight+i*86400000});
  }
  return days;
}
export function scheduled(board,accept,time=Date.now()){
  let soon;
  for(const {day,start} of serviceDays(time)){
    for(const item of board.rows){
      if(item.day!==day)continue;
      const at=start+item.departure*60000;
      if(at<=time||soon&&at>=soon.at||!accept(item))continue;
      soon={...item,at,start};break;
    }
    if(soon&&soon.at<start+86400000)break;
  }
  return soon;
}
export function departures(routes,name){
  const rows=[];
  for(const [r,route] of routes.entries()){
    const i=route.stations.findIndex(p=>p.name===name);
    if(i<0||i===route.stations.length-1)continue;
    for(const [number,day,times] of route.trips){
      rows.push({r,i,number,day,times,kind:route.kind,route,departure:times[i]});
    }
  }
  const day=serviceDays(Date.now()).find(d=>d.start<=Date.now()&&Date.now()<d.start+86400000)?.day;
  rows.sort((a,b)=>a.departure-b.departure);
  const preferred=rows.find(v=>v.day===day)||rows[0];
  return {rows,preferred,name};
}

// Read-only timetable. Only the service clock can dispatch a train.
export function boardMenu(board){
  let day=board.preferred.day,direction=-1,detail=null;
  const label=d=>d==='31'?t('ct.week','Weekday'):d==='96'?t('ct.weekend','Weekend'):t('ct.special','Special schedule');
  return {
    render(esc){
      const button=(key,text,active)=>'<button class="seg'+(active?' on':'')+'" data-act="ctPick" data-arg="'+key+'">'+esc(text)+'</button>';
      let body='<h4>'+esc(board.name)+'</h4>';
      if(detail){
        const {times,route,i}=detail;
        body+=button('back',t('common.back','Back'))+'<h4>'+esc(label(day)+' · '+trainName(detail))+'</h4>';
        body+=route.stations.slice(i).map((s,j)=>'<p>'+atTime(times[j+i])+'　'+esc(s.name)+'</p>').join('');
      }else{
        body+='<p>'+esc((locale.startsWith('es')?'Hora del Pacífico · nov 2026 – ene 2027':'Pacific time · Nov 2026 – Jan 2027'))+'</p>';
        if(['San Jose Diridon','Tamien'].includes(board.name))body+='<p>'+esc(t('ct.connect','Change at San Jose Diridon for South County trains to Gilroy.'))+'</p>';
        const choices=board.rows.filter(v=>v.day===day);
        body+='<div>'+days.filter(d=>board.rows.some(v=>v.day===d)).map(d=>button('d'+d,label(d),d===day)).join('')+'</div>';
        if(day==='0')body+='<p>'+esc(t('ct.dates','Special schedule for Nov 27, Dec 24 and Jan 27 in this feed.'))+'</p>';
        body+='<div>'+[0,1].filter(d=>choices.some(v=>v.route.direction===d)).map(d=>button('r'+d,d?t('ct.sb','Southbound'):t('ct.nb','Northbound'),direction===d)).join('')+'</div>';
        for(const item of choices){
          if(direction!==-1&&direction!==item.route.direction)continue;
          const {departure,times,route,i}=item;
          body+='<button class="row" data-act="ctPick" data-arg="t'+board.rows.indexOf(item)+'"><span class="row-main"><b>'+
            esc(atTime(departure)+'　'+trainName(item)+' → '+route.stations.at(-1).name)+'</b><small>'+
            esc(t('ct.summary','{count} stops · {mins} min · arrives {time}',{count:times.length-i-1,mins:times.at(-1)-departure,time:atTime(times.at(-1))}))+'</small></span></button>';
        }
      }
      return '<div class="scroll explore-list">'+body+'</div>';
    },
    pick(key){
      if(key==='back')detail=null;
      else if(key[0]==='d'){day=key.slice(1);direction=-1}
      else if(key[0]==='r')direction=direction===+key[1]?-1:+key[1];
      else if(key[0]==='t')detail=board.rows[Number(key.slice(1))];
      return false;
    }
  };
}

// GTFS gives minute-resolution calls with identical arrival and departure.
// Budget the dwell inside the next interval. Solve for cruise velocity
// using equal acceleration and braking ramps, bounded by 79 mph.
export function profile(distance,seconds,diesel){
  const a=diesel?.59:1.02,max=35.31616;
  const peak=Math.min(max,Math.sqrt(distance*a));
  const duration=Math.max(seconds,distance/peak+peak/a);
  const v=Math.min(peak,2*distance/(duration+Math.sqrt(Math.max(0,duration*duration-4*distance/a))));
  const ramp=v/a;
  return {duration,at(t){
    if(t<ramp)return [a*t*t/2,a*t];
    if(t<duration-ramp)return [v*(t-ramp/2),v];
    const left=Math.max(0,duration-t);
    return [distance-a*left*left/2,a*left];
  }};
}
