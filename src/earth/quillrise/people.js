// Seats on either side of each arrival, deliberately clear of paths and gates.
// Pure data for the picker, town referee and the streamed dialogue actors.
import { ORIGIN } from './origin.js';
import { HALLS } from './halls.js';

const doors = Object.fromEntries(HALLS.map(h => [h.id.slice(2), [h.u, h.v+18]]));
Object.assign(doors,{ glade:[532,-112], library:[520,-23], plaza:[597,243] });

function person(place,side,name,title,top,style,bark,story,question,answer,route) {
  const [u,v] = doors[place];
  return {
    id:'cal_'+name.toLowerCase().replaceAll(' ', '_'), name, title, top, style, age: 'grown',
    x:ORIGIN.x+u+side*3.2, z:ORIGIN.z+v, yaw:-side*1.17,
    barks:[bark], first:[story], hello:[bark,route],
    asks:[[question,[answer]],['Where should I go next?',[route]]],
  };
}

export const CAMPUS = [
  person('glade',-1,'Nora Park','Campus guide','#284b82',0,
    'Walking tour! Pets welcome.', 'Welcome to Berkeley! We lost half the tour to the ducklings, so we’re starting again.',
    'What can I explore?', 'Try the Campanile stairs. From the bells you can pick out the stadium, the creek and most of my tour group.',
    'For the science walk, head east to Evans, then Pimentel. Soda and Hearst are across Strawberry Creek.'),
  person('glade',1,'Jae Brooks','First-year student','#e2a139',1,
    'Study break?', 'I’ve picked my major. It’s sitting in this patch of sunshine.',
    'Any good study spots?', 'Try the open court at Soda. The engineers are testing a bridge made entirely of pencils.',
    'Walk south past Doe Library. Wheeler is the hall with the tall columns.'),
  person('evans',-1,'Anika Shah','Math professor','#376584',2,
    'One more proof!', 'I need a second opinion. Can a path across a lawn have four corners and still be a shortcut?',
    'What is the trick?', 'It goes around a sleeping bear. The straight route takes all afternoon.',
    'Follow the path east to the round lecture hall. Marisol has today’s puzzle.'),
  person('evans',1,'Hugo Reed','Statistics student','#7859a9',1,
    'Do pets count?', 'I counted every student on the glade. Then I realized half the students were the same slime following me around.',
    'Did you fix the count?', 'I count hats now. It works until someone wears two.',
    'For a better view, follow the path south to Sather Tower.'),
  person('pimentel',-1,'Marisol Cruz','Chemistry lecturer','#378781',0,
    'Front row is dry today!', 'I left a mug on the revolving stage. Three lectures later it came back full of flowers.',
    'What was in the mug?', 'A whole bunch of purple irises. I suspect the gardener, but the gardener suspects the mug.',
    'Evans is the tall block just west of us. Look for Anika by the entrance.'),
  person('pimentel',1,'Ken Wu','Stage technician','#895b3c',3,
    'Clear the turntable!', 'Everyone applauds the lecturer. Nobody sees me under the stage with a wrench and a very nervous hamster.',
    'Does the hamster help?', 'She sits on the stop button whenever a lecture runs long. The students love her.',
    'Cross the creek to the north. The three big arches mark the mining building.'),
  person('soda',-1,'Rina Patel','Engineering student','#2f5994',0,
    'Bridge club meets here!', 'Our bridge held a party of four. Then someone summoned a mammoth.',
    'What would you change?', 'A wider span, extra supports, and a sign explaining what four means.',
    'Walk east to Hearst. The mineral collection is through the tall arches.'),
  person('soda',1,'Otis Chen','Studio instructor','#ad6845',3,
    'Mind the paper planes.', 'Today’s assignment is to design a ramp that a chicken will use voluntarily.',
    'Any promising designs?', 'One group drew a staircase and wrote FREE CORN at the top. The chicken approved.',
    'Cross the creek south toward Memorial Glade to find Nora’s walking tour.'),
  person('dwinelle',-1,'Nadia Bell','Language student','#8c4782',2,
    'Have you seen room 12?', 'I went looking for my classroom. I’ve picked up two languages along the way.',
    'Want a shortcut?', 'The center courtyard! I know. I left a trail of breadcrumbs, and now a flock of hens knows it too.',
    'Head east for Wheeler. Look for its row of stone columns.'),
  person('dwinelle',1,'Rafael Silva','Film instructor','#386353',1,
    'Quiet on the courtyard!', 'I’m shooting a mystery about a student who walks into Dwinelle and finds the correct room on the first try.',
    'How does it end?', 'The door opens onto last semester. We’re still casting the ghost of finals week.',
    'Follow the south creek toward Sather Gate. Sproul Plaza is just beyond it.'),
  person('wheeler',-1,'Imani Ford','Poetry lecturer','#b64458',0,
    'Open reading at dusk!', 'I asked everyone for one line about the bay. Half the class turned in a drawing of fog.',
    'Did you accept the drawings?', 'Of course. One student even got the page slightly damp.',
    'The library is northwest of here. Ask Mei what the book cart brought in.'),
  person('wheeler',1,'Noel Ross','Student editor','#344e91',1,
    'Extra! Extra!', 'The student paper needs a headline about a wolf, a tower and twelve stolen lunches.',
    'How about “Howl at Noon”?', 'Perfect. I’ll save the lunch details for the food column.',
    'Take the west path to Dwinelle. Rafael is filming there today.'),
  person('hearst',-1,'Bea Reyes','Mineral curator','#296870',2,
    'Look for the blue seams.', 'One stone in the collection glows whenever a storm rolls in. It’s a better forecast than the radio.',
    'Can I see the stone?', 'The tiny one under the middle arch. The big blue one is a sleeping pet.',
    'Soda Hall is just west along the north path. Look for green tiles.'),
  person('hearst',1,'Andre West','Geology student','#b27533',3,
    'Free rock identification!', 'My field bag has a hole. You can follow my entire morning by the little stones on the path.',
    'How far did you walk?', 'All the way from the Greek Theatre. I started with a boulder.',
    'Follow the path south over Strawberry Creek to Pimentel.'),
  person('library',-1,'Mei Soto','Library assistant','#895281',0,
    'Returns on the left!', 'A book came back with an entire forest pressed between pages forty and forty-one.',
    'How did you shelve it?', 'Outdoors. It needs morning sun and a little space to grow.',
    'Memorial Glade is on the north side of the library.'),
  person('library',1,'Tomas Vale','Graduate researcher','#407393',3,
    'Looking for a map?', 'I’m comparing old maps of campus. The creek wiggles a little more in each edition.',
    'Why does it move?', 'My theory involves the ducks. They refuse to comment.',
    'Follow the road east to Sather Tower. Go in on the south side.'),
  person('plaza',-1,'Suri Lane','Club organizer','#c86445',2,
    'Join the hiking club!', 'We meet at Sather Gate and walk up to Charter Hill. Last week a cat led the whole hike.',
    'Can pets come?', 'They can lead, follow, or sit on somebody’s shoulders. All three count as hiking.',
    'Go north through the gate and follow the creek west to find Dwinelle.'),
  person('plaza',1,'Cory Diaz','Groundskeeper','#397452',1,
    'Watch the flowerbeds!', 'I plant a purple iris for every lost student I send back toward Dwinelle.',
    'That’s a lot of flowers.', 'You should see the hill after the first week of classes.',
    'The stadium is east of the plaza. Follow the broad path to the gap in the stands.'),
];

export const CAMPUS_SEATS = Object.fromEntries(CAMPUS.map(({id,name,x,z,yaw}) => [id,{name,x,z,yaw}]));
