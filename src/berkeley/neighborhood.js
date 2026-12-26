import {buildingStory} from './guide.js';
// Every query describes the simulated location, never the device's location.
// Keep observations aggregated and never copy observation photos or audio.
import {G} from '../core.js';
import {fauna} from './fauna.js';
import {sfxOut} from '../audio.js';
const buffers=new Map();
const floraPatterns={
  coastOak:/^Quercus agrifolia\b/i,
  banana:/^Musa |\bbanana plant\b|\bplantain tree\b/i,
  fanPalm:/^(Washingtonia|Sabal|Livistona|Trachycarpus) |fan palm/i,
  featherPalm:/^(Phoenix|Cocos|Syagrus|Roystonea) |date palm/i,
  palm:/^Phoenix |^Cocos |^Washingtonia |^Sabal |\bpalm\b/i,
  bamboo:/^Bambusa |^Phyllostachys |\bbamboo\b/i,
  fern:/fern|^Polystichum |^Pteridium |^Adiantum /i,
  shrub:/sagebrush|manzanita|azalea|rhododendron|honeysuckle|blackberry|ceanothus|camellia/i,
  conifer:/\b(pine|fir|cedar|redwood|cypress|spruce|hemlock|juniper)\b/i,
  broadleaf:/\b(oak|maple|willow|beech|acacia|birch|eucalyptus|poplar|sycamore|cherry|alder|elm|walnut)\b/i,
  desert:/cactus|yucca|agave|opuntia|saguaro/i
};
async function call(kind){
  const mixer=sfxOut();
  if(!mixer||document.hidden||!G.settings.sfx)return;
  const {ac,out}=mixer;
  try{
    if(!buffers.has(kind)){
      const url=new URL('../../assets/ambient/'+kind+'.wav',import.meta.url);
      buffers.set(kind,fetch(url).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)));
    }
    const buffer=await buffers.get(kind);
    if(document.hidden||G.mode!=='play')return;
    const sound=ac.createBufferSource(),gain=ac.createGain();
    sound.buffer=buffer;gain.gain.value=kind==='bird'?.18:.065;
    sound.connect(gain);gain.connect(out);
    sound.onended=()=>{sound.disconnect();gain.disconnect()};
    sound.start();
  }catch{buffers.delete(kind)}
}
export function neighborhood(frame,roads,ground,origin,blocked,preview=false,buildings=[],root){
  let next=0,queryAt=0,callAt=0,last='',source=null;
  const facts=[],animals=new Map(),wildlife=preview?null:fauna(roads,ground,origin,blocked,root);
  let animal,request,failed=false;
  async function read(url,signal){
    const r=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
    if(!r.ok)throw Error();
    return r.json();
  }
  // Field guides document these birds in both campus landscapes. Use
  // only mapped green habitat there, including while observations load.
  // https://creeks.berkeley.edu/node/426
  // https://news.berkeley.edu/2012/07/23/campus-still-a-great-place-for-birds-despite-century-of-changes/
  // https://web.stanford.edu/group/stanfordbirds/text/umaps/maps_arboretum_birds_a.html
  function campus(lat,lon){
    return ((lat-37.8721)/.0043)**2+((lon+122.259)/.0063)**2<1 ||
      ((lat-37.4339)/.0069)**2+((lon+122.169)/.0087)**2<1;
  }
  function load(lat,lon,now){
    const key=lat.toFixed(2)+','+lon.toFixed(2);
    if(failed&&now>=queryAt){last='';failed=false}
    if(key===last)return;
    if(last){
      const [a,b]=last.split(',').map(Number);
      if(Math.hypot(a-lat,b-lon)<.015)return;
      if(now<queryAt){facts.length=0;animals.clear();roads.planting(new Set());request?.abort();last='';return}
    }
    if(now<queryAt)return;
    last=key;queryAt=now+30000;
    request?.abort();request=new AbortController();
    // https://trees.stanford.edu/ENCYC/QUEagr.htm
    // https://creeks.berkeley.edu/coast-live-oak
    const seed=campus(lat,lon)?['coastOak']:[];
    const {signal}=request;facts.length=0;animals.clear();roads.planting(new Set(seed));
    const wiki=new URL('https://en.wikipedia.org/w/api.php');
    wiki.search=new URLSearchParams({origin:'*',action:'query',generator:'geosearch',ggscoord:key.replace(',','|'),ggsradius:2200,ggslimit:8,prop:'extracts|coordinates',exintro:1,explaintext:1,exsentences:1,exlimit:8,format:'json',formatversion:2});
    if(!preview)read(wiki,signal).then(data=>{
      if(signal.aborted)return;
      for(const p of data.query?.pages||[]){
        if(!p.coordinates?.[0]||!p.extract||p.extract.length>235||p.extract.length<35||!Number.isInteger(p.pageid))continue;
        facts.push({lat:p.coordinates[0].lat,lon:p.coordinates[0].lon,text:p.extract,title:p.title,url:'https://en.wikipedia.org/?curid='+p.pageid});
      }
    }).catch(()=>{});
    const [a,b]=key.split(',');
    for(const [i,group] of ['Aves','Insecta','Mammalia','Plantae'].entries()){
      if(preview&&group!=='Aves'&&group!=='Plantae')continue;
      setTimeout(async()=>{
        if(signal.aborted)return;
        const url=new URL('https://api.inaturalist.org/v1/observations/species_counts');
        url.search=new URLSearchParams({lat:a,lng:b,radius:6,quality_grade:'research',iconic_taxa:group,month:new Date().getUTCMonth()+1,per_page:group==='Plantae'?100:40,wild:true});
        // Include cultivated and evergreen plants even outside their flowering season.
        if(group==='Plantae'){url.searchParams.delete('month');url.searchParams.delete('wild');url.searchParams.set('quality_grade','research,needs_id')}
        else url.searchParams.set('native','true');
        try{
          const data=await read(url,signal);
          if(signal.aborted)return;
          const species=data.results.map(r=>r.taxon).filter(t=>t.rank==='species'&&t.preferred_common_name&&!t.extinct);
          let subset=species;
          if(group==='Plantae'){
            const flora=new Set(seed);
            subset=species.filter(t=>{
              const key=Object.keys(floraPatterns).find(k=>floraPatterns[k].test(t.name+' '+t.preferred_common_name));
              if(key)flora.add(key);
              return key;
            });
            roads.planting(flora);
          }
          if(subset.length)animals.set(group,subset);
        }catch{if(!signal.aborted){failed=true;queryAt=performance.now()+180000}}
      },i*1300);
    }
  }
  function follow(x,z){
    const now=performance.now();
    animal=wildlife?.animate?.(x,z,G.time.playSec);
    if(now<next||!preview&&G.mode!=='play')return;
    next=now+1100;
    const [lat,lon]=frame.coords(x,z);
    load(lat,lon,now);
    if(preview)return;
    wildlife.update(x,z,animals,campus(lat,lon));
    if(now>callAt&&G.env.weather!=='storm'){
      const daytime=G.time.hours>=5.5&&G.time.hours<19;
      if(daytime&&animals.has('Aves'))call('bird');
      else if(!daytime&&animals.get('Insecta')?.some(t=>/cricket|katydid/i.test(t.preferred_common_name)))call('cricket');
      callAt=now+26000+Math.random()*38000;
    }
  }
  function fact(npc){
    source=null;
    // Lucas has a sitting routine but his own Creator dialogue.
    if(npc.def?.lucasSeat)return;
    if(!npc.def?.localGuide&&!npc.def?.routine)return;
    const story=buildingStory(frame,origin,buildings,facts,npc);
    if(story?.url)source=story;
    return story?.text;
  }
  return {follow,fact,get animal(){return animal},get birds(){return animals.get('Aves')},get source(){return source},reset(){wildlife?.reset();request?.abort();facts.length=0;animals.clear();roads.planting(new Set());last='';next=0;failed=false;queryAt=0}};
}
