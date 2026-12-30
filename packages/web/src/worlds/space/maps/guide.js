import {t,locale} from '../../../i18n.js';
import {LY} from '../objects/models.js';
import {HORIZON} from '../astronomy/universe.js';

// Arrival dialogue stays on the player's device. No remote chat or account
// request. Only the space package loads this vocabulary.
if(new Intl.Locale(locale).language==='es'){
  const [base,guide]=await Promise.all([import('../../../locales/es.js'),import('../../../locales/space-guide-es.js')]);
  Object.assign(base.default,guide.default);
}
const lines={
  Sun:[
    ["lucas.space.Sun.0","THE SUN! The light we\u2019re seeing here still has about eight minutes of commuting to do before Earth gets it."],
    ["lucas.space.Sun.1","See those dark sunspots? They\u2019d dazzle you on their own. Imagine being outshone by your neighbors this badly."],
    ["lucas.space.Sun.2","You know what holds those huge plasma arches up? Magnetism! My fridge magnets have some explaining to do."]
  ],
  solar:[
    ["lucas.space.solar.0","The Sun keeps almost all the Solar System\u2019s mass. The planets basically split the crumbs. I love those crumbs."],
    ["lucas.space.solar.1","Welcome to the Solar System! Every single planet is falling around the Sun. Excellent aim, terrible landing."]
  ],
  Moon:[
    ["lucas.space.Moon.0","THE MOON! Apollo astronauts left mirrors here. We still bounce lasers off them to measure the distance. Best tape measure ever."],
    ["lucas.space.Moon.1","Moon gravity is about a sixth of Earth\u2019s. I\u2019ve waited my entire life to be good at high jump."],
    ["lucas.space.Moon.2","Those dark lunar seas were once full of lava. I\u2019m quietly putting my swim trunks away."]
  ],
  Mars:[
    ["lucas.space.Mars.0","Mars gets its color from rusty iron dust. We just flew all this way to admire oxidation. Worth it!"],
    ["lucas.space.Mars.1","Mars had rivers! Look for Jezero crater. You can still make out the fan of sediment where a river met a lake."]
  ],
  Venus:[
    ["lucas.space.Venus.0","Venus takes longer to spin once than to orbit the Sun. I\u2019d like to meet whoever designed that calendar."],
    ["lucas.space.Venus.1","Venus! Those lovely clouds contain sulfuric acid. I have several follow-up questions for my umbrella."]
  ],
  Mercury:[
    ["lucas.space.Mercury.0","Mercury might have ice in permanently shadowed polar craters. Right next to the Sun! I love a good plot twist."],
    ["lucas.space.Mercury.1","Mercury wins the race around the Sun in just 88 Earth days. Imagine the birthday cake budget."]
  ],
  Jupiter:[
    ["lucas.space.Jupiter.0","Jupiter spins once in about ten hours. Biggest planet, shortest day. I need its time management tips."],
    ["lucas.space.Jupiter.1","Deep down, Jupiter squeezes hydrogen until it conducts electricity like a metal. Hydrogen! I need a minute."]
  ],
  Saturn:[
    ["lucas.space.Saturn.0","Saturn! Every chunk of ring ice has its own orbit. Look at all those tiny worlds doing synchronized skating."],
    ["lucas.space.Saturn.1","Saturn has a six-sided jet stream at its north pole. The weather here does geometry!"]
  ],
  Uranus:[
    ["lucas.space.Uranus.0","Uranus spins on its side. The other planets brought spinning tops and this one brought a rolling pin."],
    ["lucas.space.Uranus.1","A little methane helps give Uranus that blue-green color. Excellent work by a very small part of the atmosphere."]
  ],
  Neptune:[
    ["lucas.space.Neptune.0","Neptune\u2019s winds can outrun sound in Earth\u2019s air. I\u2019m clipping my hat to the rocket."],
    ["lucas.space.Neptune.1","Neptune has clouds of frozen methane! I had to put my weather app down and just stare."]
  ],
  Earth:[
    ["lucas.space.Earth.0","Earth! The trick to orbit is falling sideways fast enough to keep missing the ground. Physics is delightful."],
    ["lucas.space.Earth.1","Look at Earth! All that blue is liquid water. I suddenly feel very protective of our little ocean planet."]
  ],
  ISS:[
    ["lucas.space.ISS.0","The ISS crew sees about sixteen sunrises a day. How many of those come with breakfast?"],
    ["lucas.space.ISS.1","The whole space station is falling around Earth, astronauts and all. That\u2019s the secret behind the floating hair!"]
  ],
  minor:[
    ["lucas.space.minor.0","{place}! We caught up with a piece of the early Solar System. Please excuse me while I get emotional about a rock."],
    ["lucas.space.minor.1","We caught up with {place}! Even a little asteroid gets its very own year around the Sun."]
  ],
  moon:[
    ["lucas.space.moon.0","{place}! We\u2019re visiting a world that orbits a world that orbits a star. I could do this all day."],
    ["lucas.space.moon.1","Here\u2019s {place}! From this moon, its planet gets to be the giant thing in the sky. I want that view."]
  ],
  Europa:[
    ["lucas.space.Europa.0","EUROPA! There may be more water under this ice than in all of Earth\u2019s oceans combined. I brought one snorkel."],
    ["lucas.space.Europa.1","Europa might hide an entire salty ocean under its ice. How do you even begin to drill a fishing hole here?"]
  ],
  exo:[
    ["lucas.space.exo.0","An actual exoplanet! Sometimes we find worlds like {place} by watching a star dim just a tiny bit. Space detective work!"],
    ["lucas.space.exo.1","{place}! Somewhere far behind us, our Sun is just another pinpoint. This is my favorite kind of homesick."]
  ],
  trappist:[
    ["lucas.space.trappist.0","Seven planets around TRAPPIST-1! All seven orbits would fit inside Mercury\u2019s. Now THAT is a group hug."],
    ["lucas.space.trappist.1","TRAPPIST-1 is an ultracool dwarf. That\u2019s an actual star classification, although I would also accept it as my nickname."]
  ],
  star:[
    ["lucas.space.star.0","{place}! Starlight is a time capsule. Someone looking from Earth sees this star as it was years ago."],
    ["lucas.space.star.1","{place}! Blue stars run hotter than red ones. I\u2019m filing a complaint with the people who color-code faucets."]
  ],
  hole:[
    ["lucas.space.hole.0","{place}! Beyond the event horizon, even light can\u2019t get back out. Let\u2019s admire this one from the polite side."],
    ["lucas.space.hole.1","We made it to {place}! You can orbit a black hole. I am extremely attached to the word \u2018orbit\u2019 here."]
  ],
  magnetar:[
    ["lucas.space.magnetar.0","A magnetar! {place} gave away its secret with X-ray outbursts. My fridge magnets are suddenly very shy."],
    ["lucas.space.magnetar.1","A neutron star that can power bursts with magnetic energy. I am keeping my compass in my pocket."]
  ],
  neutron:[
    ["lucas.space.neutron.0","This neutron star is cooling off. It still gives off X-rays. I think we have very different ideas of chilly."],
    ["lucas.space.neutron.1","Seven seconds between those faint X-ray pulses! Just enough time to say the name of this star. Almost."]
  ],
  fastPulsar:[
    ["lucas.space.fastPulsar.0","About 174 turns in ONE second! I spun around twice and had to sit down."],
    ["lucas.space.fastPulsar.1","A millisecond pulsar and a white dwarf share an orbit here. That is one very compact dance floor."]
  ],
  pulsar:[
    ["lucas.space.pulsar.0","{place} is a spinning neutron star. Its beam sweeps past us like a lighthouse. A lighthouse made of star leftovers!"],
    ["lucas.space.pulsar.1","A pulsar! Every flash is another sweep of a rotating beam. The universe made a metronome."]
  ],
  whiteDwarf:[
    ["lucas.space.whiteDwarf.0","A white dwarf! Imagine fitting a star’s core into a ball about as wide as Earth. I thought my suitcase was packed."],
    ["lucas.space.whiteDwarf.1","A white dwarf! This is the hot core left over from a star. I\u2019m looking at the future of our Sun and I have feelings."]
  ],
  milky:[
    ["lucas.space.milky.0","The Sun takes about 230 million years to lap the Milky Way. We should\u2019ve packed more snacks."],
    ["lucas.space.milky.1","We\u2019re flying through the Milky Way! That hazy stripe you see from Earth is our own galaxy seen from the inside."]
  ],
  galaxy:[
    ["lucas.space.galaxy.0","{place}! We\u2019ve crossed into another galaxy. Somebody please write down where we parked the Milky Way."],
    ["lucas.space.galaxy.1","Hello, {place}! A galaxy holds stars, dust and gas together with gravity. A whole city of suns!"]
  ],
  Andromeda:[
    ["lucas.space.Andromeda.0","ANDROMEDA! Its light takes about two and a half million years to reach Earth. We beat the postcard!"],
    ["lucas.space.Andromeda.1","Andromeda is a spiral galaxy, just like our Milky Way. We made it to the neighbors\u2019!"]
  ],
  between:[
    ["lucas.space.between.0","Intergalactic space! A light-year is a distance. Out here I\u2019m starting to feel every single one."],
    ["lucas.space.between.1","We\u2019re between galaxies! Those tiny smudges can hold billions of stars. I need a bigger word for \u2018big\u2019."]
  ],
  horizon:[
    ["lucas.space.horizon.0","Earth\u2019s cosmic horizon! This marks how far we can see from home. I keep wondering who\u2019s looking back."],
    ["lucas.space.horizon.1","We reached the edge of what Earth can observe. I\u2019m going to be quiet for a second. \u2026Okay, WOW."]
  ]
};

// Shuffle each topic without replacement, including across flight sessions.
const decks=new Map();
function draw(topic,place){
  const options=lines[topic];
  let deck=decks.get(topic);
  if(!deck){deck={left:[],last:null};decks.set(topic,deck);}
  if(!deck.left.length)deck.left=options.slice();
  const eligible=deck.left.filter(row=>row!==deck.last);
  const row=eligible[Math.floor(Math.random()*eligible.length)]??deck.left[0];
  deck.left.splice(deck.left.indexOf(row),1);
  deck.last=row;
  return t(row[0],row[1],{place});
}

export function spaceArrival(body,host,observer,label,intergalactic){
  let topic,name;
  if(body&&!body.pin){
    name=label(body);
    topic=body.id==='PSR J0437-4715'?'fastPulsar':Object.hasOwn(lines,body.id)?body.id:
      body.minor?'minor':body.parent?'moon':body.id.startsWith('TRAPPIST-1')?'trappist':
      body.orbit?'exo':body.type&&Object.hasOwn(lines,body.type)?body.type:
      body.star?'star':body.galaxy?'galaxy':null;
    if(!topic)return;
  }else if(observer.length()>=.997*HORIZON)topic='horizon';
  else if(host){topic=host==='Andromeda'?'Andromeda':'galaxy';name=host;}
  else if(observer.length()<.01*LY)topic='solar';
  else topic=intergalactic?'between':'milky';
  return {id:'space/'+(name||topic),place:name,greeting:()=>draw(topic,name)};
}
