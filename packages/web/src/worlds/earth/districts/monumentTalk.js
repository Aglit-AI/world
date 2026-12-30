// Visitors share what the player has heard at the tower. No map search,
// player storage, live model or dialogue history for unmounted artworks.
import {locale,t} from '../../../i18n.js';
import {hashStr} from '../../../core.js';

const language=new Intl.Locale(locale).language;
const recent=new Map();
function pack(key){
  if(!key)return;
  let entry=recent.get(key);
  if(entry){
    recent.delete(key);
    recent.set(key,entry);
    return entry;
  }
  entry={};
  recent.set(key,entry);
  if(recent.size>8)recent.delete(recent.keys().next().value);
  const get=async lang=>{
    const url=new URL('../../../locales/'+lang+'/artVisitors/'+key+'.json',import.meta.url);
    const response=await fetch(url,{signal:AbortSignal.timeout(3500)});
    if(!response.ok)throw Error('No visitor stories');
    return response.json();
  };
  const pending=language==='en'?get('en'):get(language).catch(()=>get('en'));
  pending.then(records=>{entry.records=records}).catch(()=>{
    if(recent.get(key)===entry)recent.delete(key);
  });
  return entry;
}
const sources={
 "s0": "https://visit.berkeley.edu/campus-attractions/campanile-sather-tower/history-campanile/history-timeline",
 "s1": "https://visit.berkeley.edu/campus-attractions/campanile-sather-tower/history-campanile/about",
 "s2": "https://visit.berkeley.edu/campus-attractions/campanile-sather-tower/history-campanile/clocks",
 "s3": "https://visit.berkeley.edu/node/87",
 "s4": "https://visit.berkeley.edu/campus-attractions/campanile-sather-tower/history-campanile/bells",
 "s5": "https://music.berkeley.edu/sather-tower-campanile",
 "s6": "https://alumni.berkeley.edu/california-magazine/online/celebrating-bells-how-much-do-you-really-know-about/",
 "s7": "https://bells.studentorg.berkeley.edu/about/",
 "s8": "https://engineering.berkeley.edu/news/2015/05/seismic-song/",
 "s9": "https://news.berkeley.edu/2017/06/07/peregrine-falcons-nesting-on-campanile/",
 "s10": "https://news.berkeley.edu/2019/04/26/falcon-chicks-make-their-big-screen-debut/",
 "s11": "https://news.berkeley.edu/2019/02/05/falcon-cams-installed-on-campanile/",
 "s12": "https://news.berkeley.edu/2019/06/21/its-the-peregrine-falcon-people/",
 "s13": "https://news.berkeley.edu/2020/04/16/hatch-day-is-coming/",
 "s14": "https://news.berkeley.edu/2020/06/01/theyre-off-uc-berkeleys-falcon-fledglings-take-flight/",
 "s15": "https://news.berkeley.edu/2021/06/01/three-in-a-row-falcon-brothers-are-learning-to-fly/",
 "s16": "https://news.berkeley.edu/2022/06/18/fledged-falcon-chicks-take-to-the-skies/",
 "s17": "https://news.berkeley.edu/2023/05/12/meet-zephyr-luna-and-rosa-uc-berkeleys-new-falcon-chicks-get-named/",
 "s18": "https://news.berkeley.edu/2023/05/30/finding-their-wings-stunning-photos-show-young-falcons-first-flights/",
 "s19": "https://news.berkeley.edu/2024/05/23/meet-the-falcons-aurora-eclipse-nox-and-sol/",
 "s20": "https://news.berkeley.edu/2024/05/15/uc-berkeleys-four-new-falcon-chicks-need-names-a-contest-starts-today/",
 "s21": "https://news.berkeley.edu/2024/06/06/and-theyre-off-uc-berkeleys-young-falcons-are-flying/",
 "s22": "https://life.berkeley.edu/berkeleyisms/",
 "s23": "https://life.berkeley.edu/traditions-superstitions/",
 "s24": "https://life.berkeley.edu/rally-comm-traditions/",
 "s25": "https://www.berkeley.edu/about/traditions/"
};
// Also available during a cold fetch. Keys never overlap the streamed IDs.
const first={
  21: ["clock","s2",t("art.tower.21","The clock hands are wood. Sitka spruce, of all things. I had my money on metal.")],
  30: ["fossils","s3",t("art.tower.30","They store fossils on five levels here. Imagine trying to find one particular tooth in all those drawers.")],
  48: ["bells","s4",t("art.tower.48","Ruth Asawa put bear cubs on the Great Bear Bell. I wish I could see them from the lawn.")],
  78: ["falcons","s9",t("art.tower.78","Doug Bell brought gravel for Annie’s eggs. Ten minutes later she was digging a nest. Yes, the falcon guy in the bell tower is named Bell.")]
};
let tower;
const heard=new Set(),introduced=new Set();
let last,topic,run=0;
export function prepareTower(){
  if(!tower?.records)tower=pack('sather');
}
export function towerStory(npc){
  prepareTower();
  const bank=tower.records?{...first,...tower.records}:first;
  const keys=Object.keys(bank);
  let pool=keys.filter(id=>!heard.has(id));
  if(!pool.length){
    // If a request stalls, remember which of the four instant lines
    // played. They still count when the rest of the stories arrive.
    if(tower.records)heard.clear();
    pool=keys.filter(id=>id!==last);
  }
  // Draw without replacement across all speakers. Favor a student's
  // interests, but let them share other stories too.
  const preference=npc.id==='cal_mina_deck'?'falcons':npc.id==='cal_rafi_deck'?'bells':null;
  if(run>=2){
    const change=pool.filter(id=>bank[id][0]!==topic);
    if(change.length)pool=change;
  }
  // A favorite is a different telling of the SAME story. Count it
  // once across the whole campus, even if the next speaker changes.
  const own=pool.filter(id=>bank[id][3]?.[npc.id]);
  const firstVisit=!introduced.has(npc.id);
  if(own.length&&(firstVisit||Math.random()<.38)){
    pool=own;
    introduced.add(npc.id);
  }else{
    const interest=preference&&Math.random()<.57?preference:
      (firstVisit||Math.random()<.28?'campus':null);
    if(interest){
      const matches=pool.filter(id=>bank[id][0]===interest);
      if(matches.length)pool=matches;
    }
    if(tower.records&&introduced.size<64)introduced.add(npc.id);
  }
  last=pool[Math.floor(Math.random()*pool.length)];
  heard.add(last);
  const [next,credit,line,tellings]=bank[last];
  const text=tellings?.[npc.id]||line;
  run=next===topic?run+1:1;
  topic=next;
  return {text,url:sources[credit],title:'UC Berkeley',single:true};
}

const featured=new Set(["stanford-memorial-mosaic", "ny-liberty", "beijing-mutianyu-14", "nile-sphinx", "tokyo-tower", "chicago-cloud-gate", "dc-washington", "buenos-aires-obelisco", "concourse-pin", "van-456"]);
function shelf(id){
  if(id.startsWith('boston-'))return 'boston';
  if(id.startsWith('sf-'))return 'sf';
  if(id.startsWith('berkeley-')||id.startsWith('paris-')||id.startsWith('giza-')||featured.has(id))return 'landmarks';
}
// Keep both viewing positions distinct, even if a street tile swaps
// the cast. Each character keeps their own follow-up while mounted.
const voices={
  memory: [
    t("art.voice.memory.0","I was about to take a picture. I think I’ll just stand here a little longer."),
    t("art.voice.memory.1","We used to come here together. I still take the long way home past this spot."),
    t("art.voice.memory.2","Somebody picked this exact spot for people to stop and remember. I’m glad I stopped."),
    t("art.voice.memory.3","I like how people slow down here. You can hear their footsteps change.")
  ],
  water: [
    t("art.voice.water.0","My dad could sleep through a thunderstorm. A fountain like this and he’d sit up and listen."),
    t("art.voice.water.1","I always take the shady way around a fountain. Which side would you pick?"),
    t("art.voice.water.2","I tried drawing water once. You should see how many erasers I went through."),
    t("art.voice.water.3","My favorite seat by a fountain is just far enough away to keep my socks dry.")
  ],
  bronze: [
    t("art.voice.bronze.0","I’ve got three different pencils out just for the dark bits of that bronze."),
    t("art.voice.bronze.1","My uncle worked in a foundry. I wish I could ask him how he’d have cast this."),
    t("art.voice.bronze.2","I’d love to see the mold they used. Everything I’m looking at would be inside out."),
    t("art.voice.bronze.3","I used to think bronze was one color. Try picking just one for this.")
  ],
  metal: [
    t("art.voice.metal.0","Working with metal makes your hands smell funny for hours. I can almost smell the shop again."),
    t("art.voice.metal.1","I’m looking for the joins. My first welding teacher would be so proud."),
    t("art.voice.metal.2","If you made this out of paper first, where would you start folding?"),
    t("art.voice.metal.3","I keep trying to draw just the outline. Then a bit of light catches the metal and I start shading it in.")
  ],
  stone: [
    t("art.voice.stone.0","My whole family would be down on one knee looking for little flecks in the stone."),
    t("art.voice.stone.1","A slip of the chisel and that’s it. I’d be terrified to make the last cut."),
    t("art.voice.stone.2","I like the bit where the light barely grazes the stone. You get all these tiny shadows."),
    t("art.voice.stone.3","You ever wonder what a piece of stone weighed before anybody took a tool to it?")
  ],
  tall: [
    t("art.voice.tall.0","My sketch ends halfway up. Next time I’m turning the notebook the other way."),
    t("art.voice.tall.1","Back up a little more. I’m trying to get you and the very top in the same picture."),
    t("art.voice.tall.2","From a block away I thought it was about half this high."),
    t("art.voice.tall.3","Do you get that funny feeling in your knees when you look way up? I do, even down here.")
  ],
  shape: [
    t("art.voice.shape.0","I covered up half of it with my thumb. Try it. Which half would you keep?"),
    t("art.voice.shape.1","You know that game where you draw something without lifting the pencil? Your turn."),
    t("art.voice.shape.2","We’ve been making up titles and then checking the real ones. I was way off on this one."),
    t("art.voice.shape.3","I’m picking one thing here to put on a postcard. This one’s still in the running."),
    t("art.voice.shape.4","I made a tiny version out of a napkin while I ate lunch. It didn’t survive the walk over."),
    t("art.voice.shape.5","I always take one picture from the back. My friends have to guess what it is."),
    t("art.voice.shape.6","I’ve gone all the way around twice. Still like this side best."),
    t("art.voice.shape.7","I wonder how much room they had to leave around it. It’d feel so different in a little gallery."),
    t("art.voice.shape.8","I was trying to get the proportions right. Now I’ve got charcoal all over my nose, haven’t I?"),
    t("art.voice.shape.9","My sister and I disagree about whether this would fit in her living room. I really hope she’s kidding."),
    t("art.voice.shape.10","I can tell you exactly what this looks like from here. Ask me about the other side and I’m lost."),
    t("art.voice.shape.11","I was supposed to be drawing the street. Somehow this has taken up the whole page.")
  ]
};
function subject(work){
  const kind=work?.type||'',material=work?.material||'';
  if(/memorial|war|cemetery|remembrance|massacre|tribute|victims|holocaust/i.test(kind+' '+work?.name))return voices.memory;
  if(/fountain/i.test(kind))return voices.water;
  if((work?.height||work?.estimatedHeight)>14)return voices.tall;
  if(/bronze/i.test(material))return voices.bronze;
  if(/steel|iron|alumin/i.test(material))return voices.metal;
  if(/granite|limestone|marble|sandstone/i.test(material))return voices.stone;
  return voices.shape;
}
export function visitorVoice(site,side,id){
  const slot=side>0?1:0;
  const fallback=subject(site.work);
  const offset=hashStr(site.id+id)%(fallback.length/2);
  const chapter=site.id==='berkeley-campanile'?'sather':shelf(site.id);
  const entry=chapter==='sather'?prepareTower():pack(chapter);
  let turn=0,other=offset;
  const aside=()=>fallback[slot+2*(other++%(fallback.length/2))];
  return {
    greeting:fallback[slot+2*offset],
    speak(npc){
      if(chapter==='sather')return towerStory(npc);
      const lines=entry?.records?.[site.id];
      const text=lines&&turn<lines.length?lines[slot+turn]:aside();
      if(lines)turn+=2;
      return {text,single:true};
    }
  };
}

// The tower and campus circles share a conversation contract, but each
// campus owns its own history. The records arrive only near a local host.
const circles=new Map();
export function campusVoice(host){
  const key=host.circle;
  if(key!=='farmWalk'&&key!=='royceWalk')return;
  let state=circles.get(key);
  if(!state){
    state={heard:new Set(),introduced:new Set(),run:0};
    circles.set(key,state);
  }
  const title=key==='farmWalk'?'Stanford':'UCLA';
  let entry=pack(key);
  return {speak(npc){
    if(!entry.records)entry=pack(key);
    const bank=entry.records;
    if(!bank||!Object.keys(bank).length)return {text:host.line[0],title,url:host.reference,single:true};
    const all=Object.keys(bank);
    let pool=all.filter(k=>!state.heard.has(k));
    if(!pool.length){
      state.heard.clear();
      pool=all.filter(k=>k!==state.last);
      if(!pool.length)pool=all;
    }
    if(state.run>=2){
      const change=pool.filter(k=>bank[k][0]!==state.topic);
      if(change.length)pool=change;
    }
    const own=pool.filter(k=>bank[k][3]?.[npc.id]);
    if(own.length&&(!state.introduced.has(npc.id)||Math.random()<.68))pool=own;
    const id=pool[Math.floor(Math.random()*pool.length)];
    state.introduced.add(npc.id);state.heard.add(id);state.last=id;
    const [topic,url,line,tellings]=bank[id];
    state.run=topic===state.topic?state.run+1:1;
    state.topic=topic;
    return {text:tellings?.[npc.id]||line,title,url,single:true};
  }};
}
