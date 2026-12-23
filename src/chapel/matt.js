// =============================================================================
// Aglitica: chapel/matt.js
// Matt Ryan, who keeps the great lamp in the Church of the Kept Light. Plain data (the server reads it too): his day between the door, the
// benches, the lamp and the bell rope, his lines, and how he talks. How an entry works: folk/village.js. He, his story and his church are
// invented; he has no tasks, no shop and no healing, only time.
// =============================================================================
import { at, turn, ROPE } from './plan.js';

const PI = Math.PI, S = (h, lx, lz, yaw, doing) => [h, ...at(lx, lz), turn(yaw), doing];
/** Where he stands to ring: an arm's length from the rope, looking at it. */
export const LOOK = 0.55;
const REACH = 0.36, RING = [ROPE.x - Math.sin(LOOK) * REACH, ROPE.z - Math.cos(LOOK) * REACH, LOOK];
const [hx, hz] = at(5.78, 7.5);

export const CHAPEL_FOLK = [{
  id: 'matt_ryan', name: 'Matt Ryan', title: 'Priest of the Kept Light', age: 46, pace: 1.15, tough: true,
  home: { x: hx, z: hz, yaw: turn(0) }, dry: null,
  day: [S(5.8, 0.7, 7.5, 0, 'watch'), S(6.5, 0, 3.9, PI, 'work'), S(6.7, ...RING, 'work'), S(7.5, 0, 3.9, PI, 'watch'), S(7.65, 0, -3.1, PI, 'work'), S(9, 0, 0.5, 1.2, 'rest'), S(10, 0.7, 7.5, 0.2, 'watch'),
    S(11.2, 0, 2.0, -1.2, 'rest'), S(12.4, -1.2, 7.5, 0.1, 'eat'), S(13.6, 0, -3.1, 0, 'watch'), S(14.8, 0, 0.5, -1.2, 'work'), S(15.8, 0.7, 7.5, -0.3, 'watch'), S(17.2, 0, -3.1, PI, 'work'),
    S(18.4, 0, 3.9, 0, 'watch'), S(18.7, ...RING, 'work'), S(19.6, 0, 3.9, PI, 'watch'), S(19.8, 0, -3.1, 0, 'rest'), S(21.6, 0.7, 7.5, 0, 'watch'), [22.8, 'in']],
  first: ['Come in, come in. I am Matt. I keep the big dwamp lit, and I ring the bell. Some say I ring it a little long.', 'Every small light by the dwamp stands for somebody who is out on a road tonight. There is one for you. There has been since the day you came.'],
  hello: ['Sit down a moment. You do not have to say anything. Neither do I, though I probably will.', 'How are you? No, not the quick answer. I have all afternoon.', 'I was just talking to the third bench. It creaks when I am wrong.', 'You carry a lot for one pair of shoulders. Put it on the bench. Nobody steals a worry.'],
  morning: 'Look at the floor. For one hour every morning it is better dressed than I am.',
  evening: 'Now we do nothing for a while, and the dwamp does the work. It is my favourite part.',
  weather: { rain: 'Rain on the tiles. That is the only sound I like as much as the bell.', storm: 'Stay till it is over. The roof has seen worse, and so have I.', mist: 'I ring a little longer in the mist. So that people can find the door. That is my reason today.', snow: 'Leave your boots by the door. The floor has feelings.' },
  barks: ['Five, six, seven... was that seven?', 'The door is always open. The hinges gave up arguing.', 'One dwamp for each of them. Nobody left out.', 'Mind the third bench. It has opinions.'],
  doing: { work: ['There. You can burn a while longer.', 'This one is for the ferryman. This one for his heron.'], rest: ['Listen. You can still hear the bell, if you know where it went.'], eat: ['Bread and cheese on a doorstep. I know people with palaces who eat worse.'], watch: ['Somebody always comes. I like to be here when they do.'] },
  gear: { any: 'That can lean by the door. It will not be lonely.', fine: 'A beautiful thing. I hope that you hardly ever need it.' },
  gossip: ['Something hurts? Go out by the west gate. Jichen sits there, by the kettle and the drying herbs. Ask them to heal you.', 'Sabina counts her dwamps aloud when she thinks that nobody is near. I count along, very quietly.', 'Ysanne came down to tune the bell. She listened for an hour, and then she said it is perfect and I am not.', 'Pella sends soup for whoever sits here late. She says it is by accident. Every night.'],
  asks: [],
  storyText: 'Why do you ring it so long?',
  story: [
    ['Ah. You counted. It should be five in the morning and seven in the evening.', 'It is never seven. I know that. My arms know it too. They do not listen.'],
    ['My brother was a carter. One winter he was late, and I was the boy on the rope. They told me that seven was enough, go to bed.', 'I gave it one more. He was at the crossroads in the snow, about to turn the wrong way. He heard that one. Only that one.'],
    ['He is fat and old now, and he complains about the noise.', 'But there is always somebody at a crossroads, is there not? So: one more. It costs me nothing, and I have never found out whom it was for. That is all right.'],
  ],
}];
/** Where he talks from, what he knows, what he does not, how he turns odd talk away (folk/voices.js). */
export const MATT_VOICE = ['the Church of the Kept Light by the north gate of Dwampville',
  'Matt Ryan, 46, the warm, calm priest who keeps the great dwamp of the Church of the Kept Light. You listen first, ask one gentle question, and joke a little about ringing the bell too long.',
  'A small light burns in the church for everybody who is on the road. The bell rings five times at seven in the morning and seven times at seven in the evening, and you always give it one more: as a boy you did that once in the snow and your brother found his way home by it. The third bench creaks. Ysanne Toll tunes the bell, Sabina Crook lights the dwamps outside, Pella sends soup.',
  'secrets that people told you, and which way anybody should live or believe', 'by saying that the bench has heard stranger things, and asking how they really are',
  ['May I sit here a while?', 'Whom are the small lights for?', 'How many times did you ring today?']];
