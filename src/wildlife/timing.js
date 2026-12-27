import {t,locale} from '../i18n.js';
import {cellRows,surveyRows} from './grid.js';
import {rhythm} from './activity.js';

// Only the selected survey circle is needed. An unavailable page never blocks
// the field guide, map navigation, or the model.
const calendar=new Intl.DateTimeFormat(locale,{month:'short',timeZone:'UTC'});
const month=i=>calendar.format(new Date(Date.UTC(2024,(i+12)%12,15)));
export function peakTime(curve){
  const [d,twi,n]=curve,top=Math.max(...curve)*.76;
  if(d>=top&&n>=top&&twi>=top)return '';
  if(d>=top&&twi>=top)return t('nature.dayAndTwilight','Daylight and twilight');
  if(n>=top&&twi>=top)return t('nature.nightAndTwilight','Twilight and night');
  if(d>=top&&n>=top)return t('nature.dayAndNight','Day and night');
  if(d>=top)return t('nature.daylight','Daylight');
  if(n>=top)return t('nature.nightfall','Night');
  return t('nature.twilights','Dawn and dusk');
}

function peakMonths(bins){
  if(!bins?.length)return '';
  const peak=Math.max(...bins);
  if(peak<125)return '';
  const names=[];
  for(let i=0;i<bins.length;i++){
    if(bins[i]<.88*peak)continue;
    names.push(bins.length===4?month(i*3-1)+'–'+month(i*3+1):month(i));
  }
  return names.join(', ');
}

export async function timing(key,scientific,signal){
  if(!key)return;
  const rows=key.startsWith('@')?await cellRows(Number(key.slice(1)),signal):await surveyRows(key,signal);
  if(signal.aborted)return;
  const row=rows.find(r=>r[1]===scientific);
  if(!row||row[2]==='Plantae')return;
  const [,,cl,family,order,,active,,curve,bins]=row;
  return {period:peakTime(rhythm({cl,family,order,active,curve})),months:peakMonths(bins)};
}
