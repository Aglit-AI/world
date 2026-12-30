// The world index is sorted by scientific name, with 1,200 names per compressed page.
// A catalogue record alone never establishes a place, season, or a native range.
import {readPage} from '../../../../journal/speciesReader.js';
export const colStart=10000000000;
// The field supplement uses the same IDs as the base release. It can
// extend existing records without rewriting 2M alphabetic catalogue rows.
export const fieldReference=(num,signal)=>readPage('field-ref-'+(num%128)+'.bin',signal).then(b=>b[num]);
export const baseReference=(num,signal)=>readPage('ref-'+(num%128)+'.bin',signal).then(b=>b[num]);
export async function lifeReference(num,signal){
  const source=(await baseReference(num,signal))||await fieldReference(num,signal);
  if(source)return source;
  const row=(await readPage('cube-actors-'+num%128+'.bin',signal))[num];
  if(row)return [row,[]];
  const {amazonReference}=await import('../../../../wildlife/amazonSurvey.js');
  const amazon=await amazonReference(num,signal);
  if(amazon)return [amazon,[]];
}
export async function fishIdentity(num,signal){
  const records=await readPage('life-fish.json',signal);
  return records.find(r=>r[num>=colStart?0:1]===num);
}
export const lifeIndex=signal=>readPage('life-index.bin',signal);
export const lifePage=(i,signal)=>readPage('life-'+i+'.bin',signal);
function firstPage(keys,q){
  let a=0,b=keys.length;
  while(a<b){
    const i=(a+b)>>1;
    if(keys[i]<q)a=i+1;else b=i;
  }
  return Math.max(0,a-1);
}
export function lifeRow(data){
  const [sci,cid,kingdom,cl,order,family,shape,form,local,en,es]=data;
  const kind=kingdom==='Plantae'?'plant':cl==='Aves'?'bird':kingdom==='Animalia'?'animal':'taxon';
  // A locally accepted iNaturalist record does not acquire a synthetic
  // Catalogue of Life number. The same numeric ID is used for its actor.
  const key=cid==null?local:colStart+parseInt(cid,36);
  // Omitted trailing columns are common in the compact index. Keep
  // the actual shape flag for population eligibility, even when a
  // class-level illustration can be built for the Journal.
  const row=[key,sci,en||'',es||'',kind,shape||cl||'',family||'',order||'',[],form?{form}:{}];
  row.life={cid,kingdom,cl,shape,local};
  return row;
}
export async function prefixSearch(query,signal,position){
  const [[total,keys],book]=await Promise.all([lifeIndex(signal),readPage('index.json',signal)]);
  const local=book.faunaTaxa||{};
  const count=total+Object.values(local).reduce((n,rows)=>n+rows.length,0);
  const q=query.trim().toLowerCase().replace(/\s+/g,' ');
  let page=position?.page??firstPage(keys,q),offset=position?.offset??0,done=page>=keys.length;
  return {count,get position(){return {page,offset}},get done(){return done},async next(){
    const results=[];
    while(!done&&results.length<40){
      let rows=await lifePage(page,signal);
      if(local[page]){
        // Merge only the affected page. Never reorder the cached base
        // array or shift offsets in unrelated pages.
        rows=rows.slice();
        for(const row of local[page]){
          const name=row[0].toLowerCase();
          const at=rows.findIndex(r=>r[0].toLowerCase()>name);
          rows.splice(at<0?rows.length:at,0,row);
        }
      }
      while(offset<rows.length&&results.length<40){
        const item=rows[offset++],name=item[0].toLowerCase();
        if(name<q)continue;
        if(q&&!name.startsWith(q)){done=true;break}
        const row=lifeRow(item);
        const pair=book.faunaPairs?.find(([,id,name])=>id===row[0]&&name===row[1]);
        if(pair)row.life.local=pair[0];
        results.push(row);
      }
      if(offset===rows.length){
        offset=0;page++;
        if(page>=keys.length||q&&!keys[page].startsWith(q)&&keys[page]>q)done=true;
      }
    }
    return results;
  }};
}
export async function exactSpecies(name,kingdom,signal){
  const search=await prefixSearch(name,signal);
  const matches=(await search.next()).filter(r=>r[1]===name&&r.life.kingdom===kingdom);
  if(matches.length===1)return matches[0];
}
