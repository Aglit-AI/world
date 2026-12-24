// The choir stands either side of Matt's path, between the front pew and the lights.
import { at, turn } from './plan.js';

function place(side) {
  const [x, z] = at(side * 1.8, -4.65);
  const stop = (hour, lx, lz, yaw, doing) => [hour, ...at(side * lx, lz), turn(-side * yaw), doing];
  return {
    pace: 1.2, tough: true, home: { x, z, yaw: turn(0) }, dry: null,
    day: [stop(6, 1.85, -3.18, 0.75, 'rest'), stop(7.6, 1.48, -4.1, 0.22, 'work'),
      stop(12, 2.55, -3.12, 1.3, 'eat'), stop(13.5, 1.48, -4.1, 0.22, 'work'),
      stop(18.65, 2.3, -3.25, 0.5, 'watch'), stop(19.7, 1.48, -4.1, 0.22, 'work'), [21.8, 'in']],
    asks: [],
  };
}

const church = 'the choir at the Church of the Kept Light, north of Dwamptopia';
export const CHOIR = [{
  ...place(-1), id: 'dave', name: 'Dave', title: 'Bard · Church Bass',
  first: ['Dave. I sing the low part. Put a hand on that bench when I get to the last note.', 'Feel it? That is how I knew my granddad was singing, even after I grew too tall to sit on his knee.'],
  hello: ['Can you hold a note? Good. I need both hands for this page.', 'I play the lute on the road. Bring me along and I’ll put a spring in your step.'],
  morning: 'My voice is half an octave deeper before breakfast. Julie makes us rehearse early.',
  evening: 'One last song for the people still on the road. I take the low road.',
  weather: { rain: 'The roof is keeping perfect time today.', storm: 'Thunder always comes in a beat too late.' },
  storyText: 'How did your granddad teach you?',
  story: [
    ['He used to sing while he mended chairs. The glue took exactly three verses to set.'],
    ['When I started singing with him, I held the last note as long as I could. I liked sitting there with him.', 'He never told me that the glue was dry.'],
  ],
  barks: ['♪ Down by the bend in the river…', 'Was that me or the floorboards?', 'From the second verse, Julie!'],
  doing: { work: ['♪ Stone underfoot, stars overhead…'], rest: ['A deep breath. Let it go.'], eat: ['I promised to save Julie the crust.'], watch: ['Count the bell strokes. Wait for the extra one.'] },
  gossip: ['Julie wrote a whole tune around the squeak in the front door.', 'Matt always rings one more time than you expect. We leave a rest for him.'],
  chats: [{ with: 'julie', reach: 6, lines: ['Was that low enough?', 'The third bench has started humming.', 'Good. We needed a third voice.'] }],
  voice: [church, 'Dave, the warm, dry-witted bass singer in the church choir',
    'You sing beneath Julie\'s melody. You learned bass from your granddad and feel the low notes in the benches.',
    'private conversations in church', 'by inviting the visitor to hum a low note',
    ['How low can you sing?', 'Who taught you to sing?', 'May I join in?']],
}, {
  ...place(1), id: 'julie', name: 'Julie', title: 'Church Singer · Soprano',
  first: ['I\'m Julie. I write the tunes we sing here. Dave says I borrow them.', 'Yesterday the gate squeaked three lovely notes. What was I supposed to do, leave them there?'],
  hello: ['Would you hum something from home? Just the first few notes will do.', 'I left a gap in the chorus for you. Yes, that one.'],
  morning: 'The swallows taught me a new ending this morning. They sing it much faster.',
  evening: 'When the last light goes blue, sing softly. The echo comes right back to sit beside you.',
  weather: { rain: 'That drip by the door sounds a little sharp.', storm: 'Let the thunder take this verse.' },
  storyText: 'Did you keep the tune from the gate?',
  story: [
    ['I wrote the notes on a scrap of paper. The wind took it before I got here.'],
    ['When I went back they had oiled the gate! But the little boy who lives next door was whistling the tune.', 'He had put a better ending on it, too.'],
  ],
  barks: ['♪ Follow the light through the rain…', 'There\'s the high note!', 'One, two… breathe.'],
  doing: { work: ['♪ A window of gold at the end of the road…'], rest: ['I can hear the river from here.'], eat: ['Honey for my voice. The cake is for me.'], watch: ['Listen for the note after the bell.'] },
  gossip: ['Dave claims he can tune a floorboard. The third bench does sound better.', 'I tried to teach Matt our closing tune. He added an extra note to that, too.'],
  chats: [{ with: 'dave', reach: 6, lines: ['How about a key change?', 'How about lunch?', 'One more chorus. Then lunch.'] }],
  voice: [church, 'Julie, an inventive soprano who writes songs for the church choir',
    'You turn village sounds into melodies and sing the high part while Dave sings bass. Your latest song came from the squeaky gate.',
    'private conversations in church', 'by asking about a tune from home',
    ['Where do you find melodies?', 'Who sings with you?', 'What is your favourite note?']],
}];
