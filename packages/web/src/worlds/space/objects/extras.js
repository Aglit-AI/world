import {t} from '../../../i18n.js';
import {data,asset} from './models.js';
let currentFlight,validUntil=0;
export function fleet(){
  if(Date.now()>validUntil){
    validUntil=Date.now()+1800000;
    currentFlight=import('../flight/craft.js').then(m=>m.fleet()).catch(()=>[]);
  }
  return currentFlight;
}
export function extras(ui,bodies,label,signal,starRow){
  function add(b){
    const known=bodies.find(o=>o.id===b.id);
    if(known)return known;
    ui.target.add(new Option(label(b),bodies.length));bodies.push(b);return b;
  }
  let pendingFleet;
  ui.orbiters=()=>{
    const request=fleet();
    if(request===pendingFleet)return request;
    pendingFleet=request;
    return request.then(rows=>{
      if(signal.aborted)return;
      for(const b of rows){
        const existing=add(b);
        // Preserve map selection and the active mesh across TLE refreshes.
        if(existing.craft&&existing.epoch<b.epoch)Object.assign(existing,b);
      }
    });
  };
  let names,index,classes,spectra;
  async function describe(star){
    names??=await data('names',signal);
    const row=names.find(([id])=>id===star.id);
    if(row)star.spectrum=row[3];
    else if(star.id.startsWith('HIP ')){
      classes??=await data('spectra',signal);
      spectra??=new Uint16Array(await fetch(asset('spectra.bin'),{signal}).then(r=>r.arrayBuffer()));
      star.spectrum=classes[spectra[+star.id.slice(4)]];
    }
    return star;
  }
  ui.lookupStar=async q=>{
      q=q.toLowerCase();
      names??=await data('names',signal);
      const hip=Number(q.match(/^(?:hip\s*)?(\d+)$/)?.[1]);
      const row=names.find(([id,n])=>id.toLowerCase()===q||hip&&n===hip);
      let [name,,tile]=row||[];
      if(!row&&hip){
        index??=new Uint8Array(await fetch(asset('hip.bin'),{signal}).then(r=>r.arrayBuffer()));
        name='HIP '+hip;tile=index[hip];
      }
      const star=tile<48&&(await data('tiles/'+tile,signal)).find(s=>s[0]===name);
      if(!star||signal.aborted)return null;
      return describe(add(starRow(star)));
  };
  ui.pickStar=star=>{
    const selected=add(star);
    describe(selected).catch(()=>{});
    return selected;
  };
}