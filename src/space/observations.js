import * as T from 'three';
import {t,locale} from '../i18n.js';
import {landmarks} from './planetMap.js';
import {spotFeet} from './starSurface.js';

// Load field notes with the space package only, including translations.
if(new Intl.Locale(locale).language==='es'){
  const [base,notes]=await Promise.all([import('../locales/es.js'),import('../locales/space-es.js')]);
  Object.assign(base.default,notes.default);
}
const entries={
  loop:[t('study.loop.name',"Solar prominence"),
    t('study.loop.note',"Follow the arch back to its two feet. Charged gas streams along twisted magnetic fields. Some of these enormous loops hang over the Sun for months."),
    'https://www.nasa.gov/image-article/what-solar-prominence/'],
  flare:[t('study.flare.name',"Solar flare"),
    t('study.flare.note',"A flare is a flash of energy. The same burst can light up radio telescopes and X-ray detectors. The glowing arch beside it is plasma held aloft by magnetic fields."),
    'sun/solar-storms-and-flares'],
  spots:[t('study.spots.name',"Sunspots"),
    t('study.spots.note',"A sunspot would look dazzling by itself. Strong magnetic fields slow the heat rising from below, so the spot looks dark against its hotter surroundings."),
    'sun/sunspots'],
  plasma:[t('study.plasma.name',"Stellar plasma"),
    t('study.plasma.note',"Heat can knock electrons loose from atoms. The mix of charged particles is called plasma. Magnetic fields can bend its flow into giant arcs."),
    'sun/facts'],
  Tycho:[t('study.Tycho.name',"Tycho crater"),
    t('study.Tycho.note',"That peak in the middle came from underground. The impact squeezed rock so hard it sprang back up. The bright rays mark debris thrown far beyond the rim."),
    'resource/tycho-crater-on-the-moon-labeled'],
  Copernicus:[t('study.Copernicus.name',"Copernicus crater"),
    t('study.Copernicus.note',"Look for the pale streaks radiating from the rim. The impact scattered bright material across the darker lunar plains. Sunlight and tiny impacts slowly erase that contrast."),
    'https://science.nasa.gov/image-article/apod-2005-march-5-tycho-and-copernicus-lunar-ray-craters/'],
  maria:[t('study.maria.name',"Lunar seas"),
    t('study.maria.note',"Those dark seas were once liquid rock. Lava poured into huge impact basins and cooled, leaving broad plains that you can spot all the way from Earth."),
    'moon/facts'],
  Moon:[t('study.Moon.name',"Lunar regolith"),
    t('study.Moon.note',"What made all this powder on a world with no rain? Billions of years of impacts ground the surface into a mix of dust, chips and boulders called regolith."),
    'moon/facts'],
  Gale:[t('study.Gale.name',"Gale crater"),
    t('study.Gale.note',"A mountain rises from inside this crater. As Curiosity climbs Mount Sharp, each new layer of rock gives it a page from the history of water on Mars."),
    'resource/mount-sharp-inside-gale-crater-mars'],
  Jezero:[t('study.Jezero.name',"Jezero crater"),
    t('study.Jezero.note',"A river once spilled into a lake here. Where the water slowed, sand and mud piled up in a fan. Perseverance has been exploring that ancient delta."),
    'resource/detailed-panorama-of-mars-jezero-crater-delta'],
  Mars:[t('study.Mars.name',"Martian dust"),
    t('study.Mars.note',"Mars gets its red tint from rusty iron in its rocks and dust. Winds lift that fine dust into the sky, so a tiny grain helps color a whole planet."),
    'mars/facts'],
  Mercury:[t('study.Mercury.name',"Polar ice"),
    t('study.Mercury.note',"Mercury has a trick for keeping ice close to the Sun. Deep craters near the poles can hide patches of ground from sunlight forever."),
    'mercury/facts'],
  Venus:[t('study.Venus.name',"Acid clouds"),
    t('study.Venus.note',"The bright clouds hiding Venus contain droplets of sulfuric acid. Beneath them a thick blanket of carbon dioxide traps enough heat to make Venus hotter than Mercury."),
    'venus/facts'],
  Jupiter:[t('study.Jupiter.name',"Metallic hydrogen"),
    t('study.Jupiter.note',"Deep inside Jupiter, pressure squeezes hydrogen until electrons can move freely. This liquid conducts electricity, and its motion helps generate a huge magnetic field."),
    'jupiter/facts'],
  Saturn:[t('study.Saturn.name',"Ring ice"),
    t('study.Saturn.note',"Each fleck of ring ice follows its own orbit. Some pieces are as small as dust. Others are as big as houses. From here, all those separate paths look like one smooth band."),
    'saturn/facts'],
  Uranus:[t('study.Uranus.name',"Methane gas"),
    t('study.Uranus.note',"Most of the air here is hydrogen and helium. A small amount of methane absorbs red light and helps give the whole planet its blue-green tint."),
    'uranus/facts'],
  Neptune:[t('study.Neptune.name',"Methane ice"),
    t('study.Neptune.note',"Imagine a cloud made of frozen methane. On Neptune, winds can whip those clouds along faster than sound travels through air on Earth."),
    'neptune/facts']
};
const nearby={Tycho:43,Copernicus:47,Gale:77,Jezero:23,
  'Mare Imbrium':480,'Mare Tranquillitatis':360,'Mare Moscoviense':120};
const solar=['plasma','loop','flare','spots'];
function show(G,body,name,key){
  const choices=body.id==='Sun'?solar:body.id==='Moon'?['Moon','maria']:[body.id];
  const topics=[key,...choices.filter(id=>entries[id]&&id!==key)];
  G.sys.ui.registerPanel('spaceStudy',t('study.title','Field notes'),{contextual:true,build(host){
    const page=document.createElement('article');
    page.className='space-notes scroll';
    host.append(page);
    const make=(tag,text)=>{
      const el=document.createElement(tag);
      el.textContent=text;page.append(el);return el;
    };
    make('small',body.id==='Sun'?name+' · '+t('study.model','Simulated solar activity'):name);
    const heading=make('h3',''),note=make('p',''),link=make('a',t('study.source','Read the NASA source')+' ↗');
    link.target='_blank';link.rel='noopener noreferrer';
    const buttons=new Map();
    function select(id){
      const [title,paragraph,path]=entries[id];
      heading.textContent=title;note.textContent=paragraph;
      link.href=path.startsWith('https://')?path:'https://science.nasa.gov/'+path+'/';
      for(const [k,b] of buttons){
        b.setAttribute('aria-pressed',String(k===id));
        b.classList.toggle('gold',k===id);
      }
      page.scrollTop=0;
    }
    if(topics.length>1){
      const row=make('div','');
      for(const id of topics){
        const button=document.createElement('button');
        button.className='btn';button.textContent=entries[id][0];button.onclick=()=>select(id);
        row.append(button);buttons.set(id,button);
      }
    }
    select(key);
  }});
  G.sys.ui.openMenu('spaceStudy');
  return true;
}

export function observations(G,terrain,signal,label){
  const direction=new T.Vector3(),point=new T.Vector3(),over=new T.Vector3(),inverse=new T.Quaternion();
  let local,sites=[],key;
  const action={kind:'observation',enabled:false,prompt:t('study.inspect','Inspect'),label:'',
    use:()=>!!(action.enabled&&G.focus===action&&local&&key&&show(G,local,label(local),key))};
  G.interactables.push(action);
  function clear(){
    if(G.focus===action)G.focus=null;
    action.enabled=false;key=null;
  }
  signal.addEventListener('abort',()=>{
    clear();
    const i=G.interactables.indexOf(action);
    if(i>=0)G.interactables.splice(i,1);
  },{once:true});
  function choose(camera,b){
    if(local!==b){
      local=b;
      sites=landmarks(b.id).filter(s=>Object.hasOwn(nearby,s.name)).map(s=>{
        const a=s.lat*Math.PI/180,o=s.lon*Math.PI/180;
        return {key:s.name.startsWith('Mare ')?'maria':s.name,
          center:new T.Vector3(Math.cos(a)*Math.cos(o),Math.sin(a),-Math.cos(a)*Math.sin(o)),
          edge:Math.cos(nearby[s.name]/b.radius)};
      });
    }
    if(terrain.feature)return terrain.feature;
    const h=terrain.height,r=b.radius;
    // Intersect the camera ray with the rotating body. While walking or
    // skimming, also consider the landmark immediately under the player.
    direction.set(0,0,-1).applyQuaternion(camera.quaternion);
    const along=-direction.dot(terrain.relative);
    const disc=along*along-h*(2*r+h);
    const hit=along>0&&disc>=0;
    if(!hit&&!terrain.walking&&(h>r*.025||direction.dot(terrain.up)>.24))return;
    inverse.copy(terrain.axes.quaternion).invert();
    over.copy(terrain.up).applyQuaternion(inverse);
    point.copy(terrain.relative);
    if(hit)point.addScaledVector(direction,along-Math.sqrt(disc));
    point.normalize().applyQuaternion(inverse);
    if(b.id==='Sun'){
      for(let i=0;i<spotFeet.length;i+=4){
        const dx=point.x-spotFeet[i],dy=point.y-spotFeet[i+1],dz=point.z-spotFeet[i+2];
        if((dx*dx+dy*dy+dz*dz)*spotFeet[i+3]<1.5)return 'spots';
      }
      return 'plasma';
    }
    if(b.star&&b.radius)return 'plasma';
    for(const s of sites)if(s.center.dot(point)>s.edge||h<10&&s.center.dot(over)>s.edge)return s.key;
    if(Object.hasOwn(entries,b.id))return b.id;
  }
  function offer(camera,available){
    const b=terrain.body;
    clear();
    if(!available||!b||G.uiHold||G.mode!=='play'||G.focus)return;
    key=choose(camera,b);
    if(!key)return;
    action.label=entries[key][0];action.enabled=true;G.focus=action;
  }
  function input(it){
    if(!it.interact||G.focus!==action||!action.enabled)return false;
    return G.sys.quests?.interact?G.sys.quests.interact():action.use();
  }
  return {offer,input};
}
