import * as T from 'three';
import {remnantGuide} from '../sky/remnants.js';
import {t,locale} from '../../../i18n.js';
import {examine} from '../../../journal/speciesExam.js';
import {landmarks} from '../maps/planetMap.js';
import {stellarProfile} from '../sky/starSurface.js';
import {isNeutronStar,stellarName} from '../astronomy/stellarCatalog.js';

// Keep space descriptions and their translations in the flight package.
if(new Intl.Locale(locale).language==='es'){
  const [base,notes]=await Promise.all([import('../../../locales/es.js'),import('../../../locales/space-es.js')]);
  Object.assign(base.default,notes.default);
}
const entries={
  strata:[t('study.strata.name','Layered rock'),
    t('study.strata.note','Trace the alternating bands. Layers can build up as dust settles or lava spreads. This simulated outcrop shows how erosion can expose their edges.'),
    'solar-system/facts'],
  crystals:[t('study.crystals.name','Mineral crystals'),
    t('study.crystals.note','Look for flat faces meeting at sharp angles. They reflect the repeating pattern of atoms inside a crystal. This cluster is an illustration.'),
    'solar-system/facts'],
  impactGlass:[t('study.impactGlass.name','Impact glass'),
    t('study.impactGlass.note','A meteorite strike can melt rock in an instant. If the melt cools too quickly for crystals to grow, it forms glass like these simulated dark fragments.'),
    'solar-system/facts'],
  aStar:[t('study.aStar.name',"Photospheric glow"),
    t('study.aStar.note',"This glow shows light escaping the visible layer of a hot star. The blue streamers are a way to picture that light. They do not trace a measured outflow."),
    'universe/stars/types'],
  starspot:[t('study.starspot.name',"Starspot"),
    t('study.starspot.note',"Magnetic fields can slow the rise of hot gas. The cooler patch looks dark only because the rest of the star is so bright."),
    'sun/sunspots'],
  arch:[t('study.arch.name',"Stellar prominence"),
    t('study.arch.note',"Trace the two feet of this arch. Charged gas follows a curved magnetic field high above the bright surface. The shape here is an illustration."),
    'sun/solar-storms-and-flares'],
  eruption:[t('study.eruption.name',"Stellar flare"),
    t('study.eruption.note',"A tangled magnetic field can suddenly rearrange itself and release a flash of energy. Even tiny Proxima Centauri can unleash flares bright enough to spot from Earth."),
    'universe/exoplanets/neighboring-stars-bad-behavior-large-and-frequent-flares'],
  wind:[t('study.wind.name',"Stellar wind"),
    t('study.wind.note',"Follow the streamers out into space. Light from a hot star can push on atoms in its outer layers and drive a wind that carries some of the star away."),
    'https://svs.gsfc.nasa.gov/11109/'],
  plume:[t('study.plume.name',"Convection plume"),
    t('study.plume.note',"Hot gas rises in enormous bubbles. In a red supergiant like Betelgeuse, a single plume can lift material high enough for it to cool into a cloud of dust."),
    'missions/hubble/what-is-betelgeuse-inside-the-strange-volatile-star'],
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

// Use the same one-subject interaction as wildlife. The normal dialogue
// layer leaves the actual feature visible behind the description.
export function observations(G,terrain,signal){
  const direction=new T.Vector3(),point=new T.Vector3(),over=new T.Vector3(),inverse=new T.Quaternion();
  let local,sites=[],key,source,subject,factor,magnify=1;
  const action={kind:'observation',enabled:false,prompt:'Examine',label:'',use(){
    if(!action.enabled||G.focus!==action||G.uiHold||!key)return false;
    if(subject){
      const guide=subject.describe?.()||remnantGuide(subject,factor);
      if(!examine({name:subject.id,guide}))return false;
      magnify=isNeutronStar(subject)||subject.type==='whiteDwarf'?1.22:1;
      const gaia=subject.binaryPeriod;
      source={title:guide.credit||(subject.exoplanet?'NASA Exoplanet Archive':gaia?'ESA · Gaia DR4':'NASA'),
        text:G.dialogue.text,url:guide.url||subject.url||(gaia?'https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_datamodel/sec_dm_performance_verification/ssec_dm_bh_two_body_orbit.html':
          subject.type==='hole'?'https://science.nasa.gov/universe/black-holes/':'https://science.nasa.gov/universe/stars/types/')};
      return true;
    }
    if(local!==terrain.body)return false;
    const [name,description,path]=entries[key];
    const scientific=local.star?stellarName(local):'';
    const range=local.giantCandidate?t('study.candidate',"This object is a red supergiant candidate. At this distance several stars can look like one. Its size and surface are estimates."):undefined;
    if(!examine({name,guide:{description,scientific,range}}))return false;
    magnify={loop:2,flare:2.5,spots:2.1,plasma:1.5,arch:1.65,eruption:2,wind:1.55,plume:1.55,aStar:1.55,starspot:2}[key]||1;
    const title=local.id==='Sun'?'NASA · '+t('study.model','Simulated solar activity'):
      local.star?'NASA · '+t('study.stellarModel','Simulated stellar activity'):'NASA';
    source={title,text:G.dialogue.text,url:path.startsWith('https://')?path:'https://science.nasa.gov/'+path+'/'};
    return true;
  }};
  const features=[
    [t('hole.edge','Event horizon'),t('hole.edgeNote','The blue outline marks the point of no return. Once inside, even light cannot escape. The horizon itself is invisible.')],
    [t('hole.lens','Photon ring'),t('hole.lensNote','Gravity bends light. Some rays loop almost all the way around the black hole before reaching you. Together they trace a narrow ring.')],
    [t('hole.flow','Accretion disk'),t('hole.flowNote','Follow the blue streaks. Gas on inner orbits moves faster. As the gas loses energy and spirals inward, it heats up and glows.')]
  ];
  let highlight;
  const targets=features.map(([label,description],i)=>({
    kind:'observation',prompt:'Examine',label,enabled:false,use(){
      if(!this.enabled||G.focus!==this||G.uiHold||subject?.type!=='hole')return false;
      if(!examine({name:label,guide:{scientific:subject.id,description}}))return false;
      if(highlight)highlight.value=i+1;
      magnify=1;
      source={title:'NASA',text:G.dialogue.text,url:'https://science.nasa.gov/universe/black-holes/anatomy/'};
      return true;
    }
  }));
  G.interactables.push(action,...targets);
  function clear(){
    if(G.focus===action||targets.includes(G.focus))G.focus=null;
    if(G.focusChoices[0]===action){
      G.focusChoices.length=0;
      G.pendingChoice=null;
    }
    for(const item of targets)item.enabled=false;
    if(highlight&&!(G.mode==='dialogue'&&G.dialogue.id==='world_species'))highlight.value=0;
    action.enabled=false;key=null;
  }
  signal.addEventListener('abort',()=>{
    clear();
    for(const item of [action,...targets]){
      const i=G.interactables.indexOf(item);
      if(i>=0)G.interactables.splice(i,1);
    }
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
    if(!hit&&(h>r*.025||direction.dot(terrain.up)>.24))return;
    inverse.copy(terrain.axes.quaternion).invert();
    over.copy(terrain.up).applyQuaternion(inverse);
    point.copy(terrain.relative);
    if(hit)point.addScaledVector(direction,along-Math.sqrt(disc));
    point.normalize().applyQuaternion(inverse);
    if(b.id==='Sun'||b.star&&b.radius){
      const {kind,feet}=stellarProfile(b);
      if(kind==='aStar')return 'aStar';
      if(kind!=='wind'&&kind!=='plume'){
        for(let i=0;i<feet.length;i+=4){
          const dx=point.x-feet[i],dy=point.y-feet[i+1],dz=point.z-feet[i+2];
          if((dx*dx+dy*dy+dz*dz)*feet[i+3]<1.5)return kind==='solar'?'spots':'starspot';
        }
      }
      return 'plasma';
    }
    for(const s of sites)if(s.center.dot(point)>s.edge||h<10&&s.center.dot(over)>s.edge)return s.key;
    if(Object.hasOwn(entries,b.id))return b.id;
  }
  function offer(camera,available,object,rate,mesh){
    const b=terrain.body;
    clear();
    if(!available||(!b&&!object)||G.uiHold||G.mode!=='play'||G.focus)return;
    subject=object;factor=rate;
    key=subject?'body':choose(camera,b);
    if(!key)return;
    action.label=subject?(subject.star&&subject.type?stellarName(subject):subject.id):entries[key][0];
    action.enabled=true;G.focus=action;
    if(subject?.type==='hole'){
      highlight=mesh?.userData.study;
      G.focusChoices.length=0;
      G.focusChoices.push(action);
      for(const item of targets){
        if(subject.binaryPeriod&&item===targets[2])continue;
        item.enabled=true;
        G.focusChoices.push(item);
      }
    }
  }
  function input(it){
    const choice=G.pendingChoice;
    if(choice){
      G.pendingChoice=null;
      const {item,prompt,label}=choice;
      if(G.focus!==action||!G.focusChoices.includes(item)||item.prompt!==prompt||item.label!==label)return false;
      G.focus=item;
    }
    if(!choice&&(!it.interact||G.focus!==action||!action.enabled))return false;
    return G.sys.quests?.interact?G.sys.quests.interact():G.focus.use();
  }
  return {offer,input,get zoom(){return G.mode==='dialogue'&&G.dialogue.id==='world_species'?magnify:1;},get source(){return source;}};
}
