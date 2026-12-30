// The Journal's local lists share the same surveys, one-degree cells and
// coarse regional bird pages as encounters. A label cannot add a species.
import {readPage} from './speciesReader.js';
import {cellAt,areaDirectory,cellRows,surveyRows} from '../wildlife/grid.js';
import {regionalBirds} from '../wildlife/birdRanges.js';
import {inArea} from '../wildlife/distribution.js';
import {amazonSurvey,faunaSurvey,checklistRows} from '../wildlife/amazonSurvey.js';
import {guideLabel} from './fieldLabels.js';

// Load names only alongside an actual survey or mapped cell. A missing name
// page must not prevent a scientific name, a portrait or a map from working.
function reader(signal,book){
  const pending=new Map();
  return async function read(area){
    const code=area.key?cellAt(area.lat,area.lon):area.code;
    const bucket=code%64;
    if(!pending.has(bucket)){
      const names=globalThis.DecompressionStream?
        readPage('journal-labels-'+bucket+'.bin',signal).catch(()=>{signal.throwIfAborted();return {}}):{};
      pending.set(bucket,names);
    }
    const key=area.key||'@'+code;
    const [base,names,extra]=await Promise.all([
      area.key?surveyRows(area.key,signal):cellRows(code,signal,area.directory),pending.get(bucket),
      book.checklists?.[key]!=null?checklistRows(key,signal):[]
    ]);
    const rows=extra.length?base.concat(extra):base;
    return rows.map(([num,name,cl,family,order,habitat,active,,,,,form,label,spanish,inat,gbif],i)=>{
      const [en,es]=names[num]||[];
      const entry={num,name,cl,family,order,habitat,active,form,en,es,key:area.key};
      if(i>=base.length||amazonSurvey(area.key)||faunaSurvey(area.key))Object.assign(entry,{en:label||en,es:spanish||es,inat,gbif});
      return entry;
    });
  };
}

// A single marker lists only its own evidence. This keeps its total in sync
// with the map legend even when a survey and a wider grid cell overlap.
export async function areaSpecies(area,signal){
  return reader(signal,await readPage('index.json',signal))(area);
}

export async function nearbySpecies(book,point,signal){
  const read=reader(signal,book),{lat,lon}=point;
  const code=cellAt(lat,lon),surveys=[];
  book.cities.forEach((city,i)=>{
    if(inArea(city,lat,lon))surveys.push({key:book.keys[i],lat:city[1],lon:city[2]});
  });
  const grid=areaDirectory(signal).then(directory=>directory[code]||book.checklists?.['@'+code]!=null?read({code,directory}):[]);
  const birds=regionalBirds(lat,lon,signal).catch(()=>{signal.throwIfAborted();return []});
  const sheets=await Promise.all([...surveys.map(read),grid,birds]);
  signal.throwIfAborted();
  const species=new Map();
  for(const sheet of sheets)for(const entry of sheet){
    const prior=species.get(entry.name);
    if(!prior){
      species.set(entry.name,entry);
    }else if(prior.num===entry.num){
      // The local row has precedence. Only fill missing vernacular names.
      if(!guideLabel(prior.en))prior.en=entry.en;
      if(!guideLabel(prior.es))prior.es=entry.es;
    }
  }
  return {species:[...species.values()],surveys};
}
