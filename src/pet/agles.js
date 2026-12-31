// Shared rules. Only observations cross the wire. Prices and awards come from here.
export const price=100, once=50, daily=25;
export const groups=['species','food','art','city'];
export const dayKey=()=>new Date().toISOString().slice(0,10);
export function emptyLedger(){
  return {lucas:false,days:{},seen:{},pets:[],spent:0};
}
export function balance(book,signed){
  let total=(Number(signed)+Number(book.lucas))*once-book.spent;
  for(const row of Object.values(book.days))
    for(const kind of groups)if(row[kind]?.length===3)total+=daily;
  // Separate from daily quests. At most three distinct pockets per UTC day.
  for(const row of Object.values(book.days))total+=2*Math.min(3,row.pocket?.length||0);
  return total;
}
export function observe(book,event,today){
  // A capture can take the last single Agle. Keep the existing two-Agle
  // receipt format so previously queued payments still settle once.
  if(typeof event==='string'&&/^return1?\/[a-f0-9-]{36}$/.test(event)){
    const cost=event.startsWith('return1/')?1:2;
    if(book.seen[event]||balance(book,true)<cost)return false;
    book.seen[event]=true;
    book.spent+=cost;
    return true;
  }
  if(event==='lucas'){
    if(book.lucas)return false;
    return book.lucas=true;
  }
  if(typeof event!=='string')return false;
  const [day,kind,key,extra]=event.split('/');
  if(extra!==undefined||(!groups.includes(kind)&&kind!=='pocket')||!/^[a-f0-9]{16}$/.test(key)||
     !/^\d{4}-\d\d-\d\d$/.test(day)||day>today||
     !(Date.parse(today)-Date.parse(day)<=30*86400000)||
     new Date(day).toISOString().slice(0,10)!==day)return false;
  if(kind==='pocket'&&day!==today)return false;
  const row=book.days[day]??={}, ids=row[kind]??=[];
  const unique=kind+key;
  if(ids.length>=3||ids.includes(key)||book.seen[unique])return false;
  if(kind!=='city'&&kind!=='pocket')book.seen[unique]=true;
  ids.push(key);
  return true;
}
