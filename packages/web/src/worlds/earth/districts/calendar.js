// The destination supplies the civil date. Keep the simulation and network
// clocks live. A selection belongs to this visit and never edits a save.
const now = new Date();
let today = new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())), south = false;
export let selected = null;
export let seasonMonth = today.getUTCMonth()+1;
export let serviceDate = 0;
export const worldDate = () => selected || today;
export const daysInMonth = (month, year=2000) => new Date(Date.UTC(year,month,0)).getUTCDate();

function refresh() {
  seasonMonth = (worldDate().getUTCMonth() + (south ? 6 : 0)) % 12 + 1;
  serviceDate = selected ? selected.getTime()/86400000 : 0;
}
export function localCalendar(year,month,day,southern) {
  if (today.getUTCFullYear()===year && today.getUTCMonth()+1===month &&
      today.getUTCDate()===day && south===southern) return;
  today = new Date(Date.UTC(year,month-1,day));
  south = southern;
  refresh();
}
export function lastOccurrence(month,day) {
  if(!Number.isInteger(month)||month<1||month>12||!Number.isInteger(day)||day<1||day>daysInMonth(month))throw new RangeError('Invalid calendar day');
  let year=today.getUTCFullYear();
  if(month>today.getUTCMonth()+1 || month===today.getUTCMonth()+1 && day>today.getUTCDate()) year--;
  while(day>daysInMonth(month,year)) year--;
  return new Date(Date.UTC(year,month-1,day));
}
// Model wider weekend gaps at bus and rail departure points. Do not
// interrupt an active ride or alter the speed of a moving vehicle.
export const departureDelay = () => [0,6].includes(worldDate().getUTCDay()) ? 10 : 0;
export function chooseDate(date) {
  selected = date;
  refresh();
}
