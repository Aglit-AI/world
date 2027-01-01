import {grizzlies} from './zooGulch.js';
import {mountainBongos,peccaries} from './zooBongo.js';
import {snowLeopard} from './zooSnowLeopard.js';
import {gardenMotion} from './zooGarden.js';
import {mandrills} from './zooMandrills.js';
import {lions} from './zooLions.js';
import {rhino} from './zooRhino.js';
import {otterRiver} from './zooPools.js';
import {lemurTroop} from './zooLemurs.js';
import {flock} from './zooFarm.js';
import {zooBurrows} from './zooBurrows.js';
import {zooSavanna} from './zooSavanna.js';
import {penguinIsland} from './penguinIsland.js';
import {flamingoLake,eagleLake,mercedGrebes,mercedCoots} from './flamingoLake.js';
import {buildingStory} from './guide.js';
import {prepareTower,towerStory} from './monumentTalk.js';
// Every query describes the simulated location, never the device's location.
// Keep observations aggregated and never copy observation photos or audio.
import {G} from '../../../core.js';
import {fauna} from '../ecology/fauna.js';
import {conditions} from '../../../wildlife/activity.js';
import {population} from './population.js';
import {canFly} from '../../../wildlife/birdTraits.js';
import {sfxOut} from '../../../audio/audio.js';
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
      const url=new URL('../../../../assets/ambient/'+kind+'.wav',import.meta.url);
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
  let towerReady=false;
  let next=0,queryAt=0,callAt=0,last='',source=null;
  const facts=[],animals=new Map(),wildlife=preview?null:fauna(roads,ground,origin,blocked,root);
  let basking=false;
  const blackRhino=!preview&&root?rhino(frame,ground,root,true):null;
  const garden=!preview&&root?gardenMotion(frame,ground,root):null;
  const troop=!preview&&root?mandrills(frame,ground,root):null;
  const leopard=!preview&&root?snowLeopard(frame,ground,root):null;
  const pride=!preview&&root?lions(frame,ground,root):null;
  const gauhati=!preview&&root?rhino(frame,ground,root):null;
  const otters=!preview&&root?otterRiver(frame,ground,root):null;
  const lemurs=!preview&&root?lemurTroop(frame,ground,root):null;
  const farm=!preview&&root?flock(frame,ground,root):null;
  const burrows=!preview&&root?zooBurrows(frame,ground,root):null;
  const bears=!preview&&root?grizzlies(frame,ground,root):null;
  const chaco=!preview&&root?peccaries(frame,ground,root):null;
  const bongos=!preview&&root?mountainBongos(frame,ground,root):null;
  const savanna=!preview&&root?zooSavanna(frame,ground,root):null;
  const penguins=!preview&&root?penguinIsland(frame,ground,root):null;
  const coots=!preview&&root?mercedCoots(frame,ground,root):null;
  const merced=!preview&&root?mercedGrebes(frame,ground,root):null;
  const eagle=!preview&&root?eagleLake(frame,ground,root):null;
  const lake=!preview&&root?flamingoLake(frame,ground,root):null;
  const residents=preview?null:population(frame,roads,ground,origin,blocked,root);
  const noLiveAnimals=new Map();
  let animal,request,covered,lookupMonth,failed=false;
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
  function load(lat,lon,now,hasSurvey,supplement){
    // Fill at most one missing group. Never retry for an unlucky draw.
    const coverage=supplement||(hasSurvey?'survey':'local');
    const month=Math.floor(G.sys.real?.climate?.monthPosition??new Date().getUTCMonth())+1;
    if(covered!==coverage||(!hasSurvey||supplement)&&month!==lookupMonth){
      lookupMonth=month;
      covered=coverage;last='';queryAt=0;failed=false;request?.abort();
    }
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
    const local=[];
    residents?.localReports([]);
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
      // Release-covered areas use only their missing group. Cultivated
      // plants have an independent lookup.
      if(hasSurvey&&group!=='Plantae'&&supplement!==group)continue;
      setTimeout(async()=>{
        if(signal.aborted)return;
        const url=new URL('https://api.inaturalist.org/v1/observations/species_counts');
        url.search=new URLSearchParams({lat:a,lng:b,radius:6,quality_grade:'research',iconic_taxa:group,month,per_page:group==='Plantae'?100:40,wild:true});
        // Include cultivated and evergreen plants even outside their flowering season.
        if(group==='Plantae'){url.searchParams.delete('month');url.searchParams.delete('wild');url.searchParams.set('quality_grade','research,needs_id')}
        else url.searchParams.set('native','true');
        // In a birds-only area at night, require actual evening or overnight
        // reports. Do not assume every moth flies at night.
        if(group==='Insecta'&&supplement===group)url.searchParams.set('hour','19,20,21,22,23,0,1,2,3,4,5');
        if(!preview&&!hasSurvey&&group==='Plantae'){
          url.searchParams.set('quality_grade','research');
          url.searchParams.set('wild','true');url.searchParams.set('native','true');
        }
        try{
          const data=await read(url,signal);
          if(signal.aborted)return;
          const species=data.results.map(r=>r.taxon).filter(t=>t.rank==='species'&&t.name&&!t.extinct);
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
          if(!preview&&(!hasSurvey||supplement===group)&&residents){
            import('../../../wildlife/nearby.js').then(({resolveNearby})=>resolveNearby(group,data.results,a,b,signal,
              t=>canFly({...t,cl:'Aves'}),supplement)).then(candidate=>{
              if(!candidate||signal.aborted)return;
              local.push(candidate);residents.localReports(local.slice());
            }).catch(()=>{});
          }
        }catch{if(!signal.aborted){failed=true;queryAt=performance.now()+180000}}
      },i*1300);
    }
  }
  let nearZoo=false,zooX=Infinity,zooZ=Infinity,zooOX,zooOZ,zooSpan;
  function followExhibits(x,z){
    blackRhino?.follow(x,z,G.time.playSec);
    garden?.follow(x,z,G.time.playSec);
    troop?.follow(x,z,G.time.playSec);
    leopard?.follow(x,z,G.time.playSec);
    pride?.follow(x,z,G.time.playSec);
    gauhati?.follow(x,z,G.time.playSec);
    otters?.follow(x,z,G.time.playSec);
    lemurs?.follow(x,z,G.time.playSec,basking);
    farm?.follow(x,z,G.time.playSec);
    burrows?.follow(x,z,G.time.playSec);
    bears?.follow(x,z,G.time.playSec);
    chaco?.follow(x,z,G.time.playSec);
    bongos?.follow(x,z,G.time.playSec);
    savanna?.follow(x,z,G.time.playSec);
    penguins?.follow(x,z,G.time.playSec);
    coots?.follow(x,z,G.time.playSec);
    // November through March approximates the western grebe winter visit.
    if(merced){
      const month=Math.floor(G.sys.real?.climate?.monthPosition??new Date().getUTCMonth());
      if(month>=10||month<=2)merced.follow(x,z,G.time.playSec);
      else merced.reset();
    }
    eagle?.follow(x,z,G.time.playSec);
    lake?.follow(x,z,G.time.playSec);
  }
  function follow(x,z){
    const now=performance.now();
    // These nineteen exhibits are all at the SF Zoo and Lake Merced.
    // Recheck after reprojection or 100 m of travel. Run one final far
    // update on exit so each exhibit can release its own meshes.
    const wasNear=nearZoo;
    if(blackRhino&&(frame.ox!==zooOX||frame.oz!==zooOZ||frame.span!==zooSpan||
        Math.abs(x-zooX)>100||Math.abs(z-zooZ)>100)){
      const [lat,lon]=frame.coords(x,z);
      nearZoo=Math.abs(lat-37.73)<.055&&Math.abs(lon+122.5)<.065;
      zooX=x;zooZ=z;zooOX=frame.ox;zooOZ=frame.oz;zooSpan=frame.span;
    }
    if(nearZoo||wasNear)followExhibits(x,z);
    const familiar=wildlife?.animate(x,z,G.time.playSec);
    const nearby=residents?.animate(x,z,G.time.playSec);
    animal=nearby&&(!familiar||(x-nearby.labelX)**2+(z-nearby.labelZ)**2<
      (x-familiar.labelX)**2+(z-familiar.labelZ)**2)?nearby:familiar;
    if(now<next||!preview&&G.mode!=='play')return;
    next=now+1100;
    const [lat,lon]=frame.coords(x,z);
    const onCampus=campus(lat,lon);
    const survey=residents?.update(x,z,lat,lon,onCampus,now);
    const live=survey===null||residents?.fallback;
    const sky=conditions(G.sys.real,G.time.hours);
    basking=sky.altitude>8&&sky.rain===0;
    let supplement;
    if(!preview&&!live&&globalThis.DecompressionStream&&!navigator.connection?.saveData){
      // Keep one supplementary request. Rotate an underserved group only
      // when the lookup cell changes, so the request cache stays effective.
      const mammals=residents.needsMammals;
      const alternate=(Math.round(lat*100)+Math.round(lon*100))%2===0;
      if(mammals&&alternate)supplement='Mammalia';
      else if(residents.birdsOnly&&sky.night>.5)supplement='Insecta';
      else if(residents.needsBirds&&sky.day>.05)supplement='Aves';
      else if(mammals)supplement='Mammalia';
    }
    // Wait for the area result before starting a live lookup. Otherwise
    // the survey request and its fallback start two sets of lookups.
    if(preview||survey!==undefined)load(lat,lon,now,!preview&&!live,supplement);
    if(preview)return;
    if(!towerReady&&frame.home&&x*x+z*z<125*125){
      towerReady=true;
      prepareTower();
    }
    wildlife.update(x,z,live?animals:noLiveAnimals,onCampus,frame.home,sky);
    if(now>callAt&&G.env.weather!=='storm'){
      const daytime=sky.altitude>-4;
      if(daytime&&(onCampus||wildlife.birds||residents.birds))call('bird');
      else if(!daytime&&sky.rain<.6&&animals.get('Insecta')?.some(t=>/cricket|katydid/i.test(t.preferred_common_name)))call('cricket');
      callAt=now+26000+Math.random()*38000;
    }
  }
  function fact(npc){
    source=null;
    // Lucas has a sitting routine but his own Creator dialogue.
    if(npc.def?.lucasSeat||npc.def?.routine?.ownDialogue)return;
    if(!npc.def?.localGuide&&!npc.def?.routine)return;
    // An art visitor is here for the work, even beside another landmark.
    const voice=npc.def?.routine?.voice;
    if(npc.def?.routine?.artVisitor&&voice){
      const story=voice.speak(npc);
      if(story.url)source=story;
      return story.text;
    }
    const story=buildingStory(frame,origin,buildings,facts,npc);
    if(frame.home&&(story?.title==='The Campanile (Sather Tower)'||
        npc.id==='cal_rafi_deck'||npc.id==='cal_mina_deck'||
        (npc.x-origin.x)**2+(npc.z-origin.z)**2<13**2)){
      source=towerStory(npc);
      return source.text;
    }
    if(story?.url)source=story;
    return story?.text;
  }
  return {follow,fact,hideFlights(){blackRhino?.hide();garden?.hide();troop?.hide();leopard?.hide();pride?.hide();gauhati?.hide();otters?.hide();lemurs?.hide();farm?.hide();burrows?.hide();bears?.hide();chaco?.hide();bongos?.hide();savanna?.hide();penguins?.hide();coots?.hide();merced?.hide();eagle?.hide();lake?.hide();residents?.hideFlights()},nearPlants:visit=>residents?.nearPlants(visit),get animal(){return animal},get birds(){return animals.get('Aves')},get source(){return source},reset(){blackRhino?.reset();garden?.reset();troop?.reset();leopard?.reset();pride?.reset();gauhati?.reset();otters?.reset();lemurs?.reset();farm?.reset();burrows?.reset();bears?.reset();chaco?.reset();bongos?.reset();savanna?.reset();penguins?.reset();coots?.reset();merced?.reset();eagle?.reset();lake?.reset();residents?.reset();wildlife?.reset();animal=null;request?.abort();facts.length=0;animals.clear();roads.planting(new Set());last='';next=0;failed=false;queryAt=0}};
}
