import {t,locale,htmlText as msg} from './i18n.js';
import {chooseDate,daysInMonth,lastOccurrence,selected,worldDate} from './berkeley/calendar.js';

const format = options => new Intl.DateTimeFormat(locale,{timeZone:'UTC',calendar:'gregory',...options});
const dayText = format({month:'short',day:'numeric'});
const monthText = format({month:'long'});
export function dateBadge(){
  return selected ? dayText.format(selected)+' · ' : '';
}

function sweep(from,to){
  const dial=document.createElement('dialog');
  dial.className='date-sweep';
  dial.setAttribute('aria-label',dayText.format(to));
  dial.innerHTML='<div class="date-orbit"><div class="date-hand">✦</div><strong></strong></div>';
  document.body.append(dial);
  dial.showModal();
  const hand=dial.querySelector('.date-hand'),label=dial.querySelector('strong');
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start=performance.now(),duration=still?0:1350;
  const angle=date=>30*(date.getUTCMonth()+(date.getUTCDate()-1)/daysInMonth(date.getUTCMonth()+1,date.getUTCFullYear()));
  const a=angle(from),b=angle(to)+360*(to<from&&angle(to)>=a?-1:to>from&&angle(to)<=a?1:0);
  const finish=()=>{dial.close();dial.remove()};
  dial.onclick=finish;
  dial.oncancel=finish;
  function frame(now){
    if(!dial.isConnected)return;
    const p=duration?Math.min(1,Math.max(0,(now-start)/duration)):1;
    const ease=(1-Math.cos(p*Math.PI))/2;
    const date=new Date(+from+Math.round((to-from)/86400000*ease)*86400000);
    hand.style.transform='rotate('+(a+(b-a)*ease)+'deg)';
    label.textContent=dayText.format(date);
    if(p<1)requestAnimationFrame(frame);
    else setTimeout(finish,still?180:430);
  }
  frame(start);
}

export function timeSetting(){
  const section=document.createElement('section');
  section.className='world-date';
  section.innerHTML='<strong>'+msg('time.title','Time')+'</strong><div>'+
    '<select aria-label="'+msg('time.month','Month')+'"></select>'+
    '<select aria-label="'+msg('time.day','Day')+'"></select>'+
    '<button type="button" class="btn gold">'+msg('time.apply','Rewind')+'</button>'+
    '<button type="button" class="btn ghost">'+msg('time.reset','Today')+'</button></div>'+
    '<p class="fine">'+msg('time.hint','Changes snow cover, ski activity, foliage and local traffic for this visit. The clock keeps running. Choose Today for live weather.')+'</p>';
  const [month,day]=section.querySelectorAll('select'),[apply,reset]=section.querySelectorAll('button');
  for(let i=1;i<=12;i++)month.add(new Option(monthText.format(Date.UTC(2000,i-1,1)),i));
  function days(n){
    day.replaceChildren();
    const count=daysInMonth(+month.value);
    for(let i=1;i<=count;i++)day.add(new Option(i.toLocaleString(locale),i));
    day.value=Math.min(n,count);
  }
  function sync(){
    month.value=worldDate().getUTCMonth()+1;
    days(worldDate().getUTCDate());
    reset.disabled=!selected;
    apply.disabled=true;
  }
  function change(date){
    const from=worldDate();
    chooseDate(date);
    sync();
    sweep(from,worldDate());
  }
  month.onchange=()=>days(+day.value);
  section.onchange=()=>{apply.disabled=+lastOccurrence(+month.value,+day.value)===+worldDate()};
  apply.onclick=()=>change(lastOccurrence(+month.value,+day.value));
  reset.onclick=()=>change(null);
  sync();
  return section;
}
