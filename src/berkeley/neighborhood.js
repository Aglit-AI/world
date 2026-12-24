// Every query describes the simulated location, never the device's location.
// Keep observations aggregated and never copy observation photos or audio.
import {G} from '../core.js';
import {fauna} from './fauna.js';
import {sfxOut} from '../audio.js';
const buffers=new Map();
const floraPatterns={
  banana:/^Musa |\bbanana plant\b|\bplantain tree\b/i,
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
const hash=text=>{let n=17;for(const char of text)n=Math.imul(n,31)+char.charCodeAt(0)|0;return n>>>0};
export function neighborhood(frame,roads,ground,origin,blocked){
  let next=0,queryAt=0,callAt=0,last='',seed=0,source=null;
  const facts=[],animals=new Map(),wildlife=fauna(roads,ground,origin,blocked);
  let request;
  async function read(url,signal){
    const r=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
    if(!r.ok)throw Error();
    return r.json();
  }
  function load(lat,lon,now){
    const key=lat.toFixed(2)+','+lon.toFixed(2);
    if(key===last)return;
    if(last){
      const [a,b]=last.split(',').map(Number);
      if(Math.hypot(a-lat,b-lon)<.015)return;
      if(now<queryAt){facts.length=0;animals.clear();roads.planting(new Set());request?.abort();last='';return}
    }
    if(now<queryAt)return;
    last=key;queryAt=now+30000;
    request?.abort();request=new AbortController();
    const {signal}=request;facts.length=0;animals.clear();roads.planting(new Set());
    const wiki=new URL('https://en.wikipedia.org/w/api.php');
    wiki.search=new URLSearchParams({origin:'*',action:'query',generator:'geosearch',ggscoord:key.replace(',','|'),ggsradius:2200,ggslimit:8,prop:'extracts',exintro:1,explaintext:1,exsentences:1,exlimit:8,format:'json',formatversion:2});
    read(wiki,signal).then(data=>{
      if(signal.aborted)return;
      for(const p of data.query?.pages||[]){
        if(!p.extract||p.extract.length>235||p.extract.length<35||!Number.isInteger(p.pageid))continue;
        facts.push({text:p.extract,title:p.title,url:'https://en.wikipedia.org/?curid='+p.pageid});
      }
    }).catch(()=>{});
    const [a,b]=key.split(',');
    for(const [i,group] of ['Aves','Insecta','Mammalia','Plantae'].entries()){
      setTimeout(async()=>{
        if(signal.aborted)return;
        const url=new URL('https://api.inaturalist.org/v1/observations/species_counts');
        url.search=new URLSearchParams({lat:a,lng:b,radius:6,quality_grade:'research',iconic_taxa:group,month:new Date().getUTCMonth()+1,per_page:group==='Plantae'?100:24,wild:true});
        // Include cultivated and evergreen plants even outside their flowering season.
        if(group==='Plantae'){url.searchParams.delete('month');url.searchParams.delete('wild');url.searchParams.set('quality_grade','research,needs_id')}
        try{
          const data=await read(url,signal);
          if(signal.aborted)return;
          const species=data.results.map(r=>r.taxon).filter(t=>t.rank==='species'&&t.preferred_common_name&&!t.extinct);
          let subset=species;
          if(group==='Plantae'){
            const flora=new Set();
            subset=species.filter(t=>{
              const key=Object.keys(floraPatterns).find(k=>floraPatterns[k].test(t.name+' '+t.preferred_common_name));
              if(key)flora.add(key);
              return key;
            });
            roads.planting(flora);
          }
          if(subset.length)animals.set(group,subset);
        }catch{}
      },i*1300);
    }
  }
  function follow(x,z){
    const now=performance.now();
    if(now<next||G.mode!=='play')return;
    next=now+1100;
    const [lat,lon]=frame.coords(x,z);
    load(lat,lon,now);
    wildlife.update(x,z,animals,hash(lat.toFixed(3)+','+lon.toFixed(3)));
    if(now>callAt&&G.env.weather!=='storm'){
      const daytime=G.time.hours>=5.5&&G.time.hours<19;
      if(daytime&&animals.has('Aves'))call('bird');
      else if(!daytime&&animals.get('Insecta')?.some(t=>/cricket|katydid/i.test(t.preferred_common_name)))call('cricket');
      callAt=now+26000+Math.random()*38000;
    }
    const area=lat.toFixed(3)+','+lon.toFixed(3);
    seed=hash(area);
    const visitors=G.npcs.filter(n=>n.visible&&!n.down&&['pella','orrin','juno','ilse','fenwick','hesper'].includes(n.id));
    const used=[];
    function placeAt(npc,u,v){
      const pos={x:u+origin.x,z:v+origin.z,y:ground(u,v)+origin.y};
      Object.assign(npc,pos);Object.assign(npc._it,pos);npc.humanoid?.root.position.set(pos.x,pos.y,pos.z);
      used.push([u,v]);
    }
    // Retain people in view and re-seat them when a height tile arrives.
    for(const npc of visitors){
      const u=npc.x-origin.x,v=npc.z-origin.z;
      if(Math.hypot(x-u,z-v)<23&&!blocked(u,v))placeAt(npc,u,v);
    }
    if(used.length>=3||roads.pending)return;
    const available=visitors.filter(n=>Math.hypot(n.x-origin.x-x,n.z-origin.z-z)>30||blocked(n.x-origin.x,n.z-origin.z));
    const camera=G.three.camera.position,heading=Math.atan2(origin.z+z-camera.z,origin.x+x-camera.x);
    for(let j=0;j<14&&used.length<3&&available.length;j++){
      const angle=heading+(j?j*2.4+(seed%61)/100:0),d=6+j%5*2;
      const a=x+Math.cos(angle)*d,b=z+Math.sin(angle)*d;
      const p=roads.nearestRoad(a,b,5)||[a,b];
      const range=Math.hypot(p[0]-x,p[1]-z);
      if(range<4||used.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<4)||ground(...p)<=-95.98)continue;
      let clear=true;
      for(let k=1;k<=8;k++)if(blocked(x+(p[0]-x)*k/8,z+(p[1]-z)*k/8)){clear=false;break}
      if(clear)placeAt(available.splice(seed%available.length,1)[0],...p);
    }
  }
  let index=0;
  function fact(npc){
    source=null;
    if(!['elder_wick','rachel','pella','orrin','juno','ilse','fenwick','hesper'].includes(npc.id))return;
    const options=facts.slice();
    for(const list of animals.values()){
      const t=list[(seed+index)%list.length];
      options.push({text:'People have recorded '+t.preferred_common_name+' ('+t.name+') around here.',title:'iNaturalist observations',url:'https://www.inaturalist.org/taxa/'+t.id});
    }
    if(!options.length)return;
    source=options[(hash(npc.id)+seed+index++)%options.length];
    return source.text;
  }
  return {follow,fact,get source(){return source},reset(){wildlife.reset();request?.abort();facts.length=0;animals.clear();roads.planting(new Set());last='';next=0}};
}
