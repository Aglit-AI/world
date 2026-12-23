// =============================================================================
// Aglitica: folk/riders.js
// Two people on bikes. Entries like in village.js, but instead of `day` they have `ride`: their round (riders/ways.js) and their bike.
// =============================================================================
import { WAYS } from '../riders/ways.js';

export const RIDER_FOLK = [
  {
    id: 'ash', name: 'Ash', title: 'Post Rider', age: 46, pace: 1.35, tough: true,
    home: { x: -27.2, z: 332.6, yaw: 1.75 }, ride: { ...WAYS.ash, bike: { beam: '#b9814c', paint: '#5f8a5a', build: 'post', bell: 1 } },
    first: ['Whoa, Bramble, whoa. Sorry. I had a horse before this, and the habit stayed. Ash. I ride the post between the villages.', 'Wren does the lanes on foot, I do the long roads on two wheels. We have never once agreed which of us is quicker.'],
    hello: ['Every gate gets a ring. A gate likes to know that somebody came.', 'No letter for you today. I looked twice, because you have that sort of face.', 'She squeaks on the left pedal. I call it singing.'],
    morning: 'Cold handles, warm letters. Best hour of the day.',
    evening: 'One more round, then she gets a wipe down and I get soup.',
    weather: { rain: 'Letters in the bag, bag under the flap, me in the rain. That is the right order.', storm: 'If you hear a bell in the thunder, that is only me being stubborn.', mist: 'In mist I ring all the way. It keeps both of us company.', clear: 'A dry road and a wind from behind! Do not hold me up too long, will you?' },
    barks: ['Bell! Mind the bell!', 'Post on wheels!', 'Easy, Bramble.', 'Left pedal, right pedal, letter.'],
    doing: { post: ['Two for the mill, one for nobody. Somebody will want it.'], ring: ['Ring at every gate. My mother would hear me coming.'], ride: ['Coming past on your side!'] },
    gear: { any: 'That would not fit in my basket. I have tried bigger things, mind.', glaive: 'Hold that upright when I pass, there is a good friend.', fine: 'If you ever post that, insure it.' },
    hears: ['meadow', 'highlands'],
    gossip: ['Cindy says that there are sixty-three holes between here and the lake. She has given some of them names.', 'The miller waves with both arms. One arm means bread, two arms means bread and butter.', 'Wren leaves me the letters for the east road under the third stone. Do not tell anybody which wall.'],
    asks: [
      { item: 'sunberry', n: 3, text: 'I promised the children by the east gate something out of the basket, and all I have is bills.', where: 'Three Sunberries would save my name. They grow all along the road.', thanks: 'Red as a stamp! They will hear the bell and come running.' },
      { item: 'puff_spore', n: 2, text: 'A vase. Somebody has posted a vase. Loose. On a road with sixty-three holes.', where: 'Two Puff Spores round it, and it might live. Puffcaps leave them behind.', thanks: 'Soft as a bed. If it breaks now, it wanted to.' },
      { item: 'pine_nut', n: 3, text: 'Hills on an empty stomach are twice as tall. Have you got anything that crunches?', where: 'Bluepine Nuts, from up in Pinecrown.', thanks: 'That is one hill\'s worth. Thank you, friend.' },
    ],
    storyText: 'Who was Bramble?',
    story: [
      ['My mare. Eleven years we carried the post, she and I. She knew the round better than I did.', 'If I fell asleep in the saddle, I woke up at the next gate, and she would be ringing the bell with her nose.'],
      ['Then her legs got old. I would not have another horse, so I walked. I was four days late with everything.', 'One evening Cindy came by with this thing under a blanket. She said: it does not eat, and it cannot die, so stop moping.'],
      ['Bramble is in the clover behind the mill now. Twenty-six years old and as fat as a barrel.', 'When I go by, I ring. She lifts her head every time. That is why every gate gets a ring. Here, take these, they were for her, but she has had enough.'],
    ],
    gift: ['sunberry', 6],
    chats: [],
  },
  {
    id: 'cindy', name: 'Cindy', title: 'Bike Builder', age: 58, pace: 1.35, tough: true,
    home: { x: 11.4, z: 321.4, yaw: 3.4 }, ride: { ...WAYS.cindy, bike: { beam: '#8d5a3c', paint: '#7a4f7c', build: 'shop', bell: 0.88 } },
    first: ['Stop there. No, there. You are standing on pothole nineteen, and I want people to see it. Cindy. I build the bikes.', 'Two so far. One for Ash and one for me. The next is always half done.'],
    hello: ['Hear that? Nothing. That is what a good bearing sounds like.', 'Sixty-three holes to the lake. Somebody fills one, and the rain digs two.', 'Do not touch the belt. Everybody touches the belt.'],
    morning: 'I oil first and eat second. Look at my toast, and you will see that I sometimes mix them up.',
    evening: 'Light is going. A hole looks just like a shadow now, and so I ride home.',
    weather: { rain: 'Rain. Every hole on this road is a pond, and every pond is a lie about how deep it is.', storm: 'Brass and thunder. I know. I know! I am nearly home.', mist: 'If you can not see the hole, the hole can not see you. That is not how it works, by the way.', clear: 'Dry road, for once. Now you can see what they did to it.' },
    barks: ['Pothole!', 'Who paved this, a goat?', 'Oil it before it squeaks, not after.', 'Sixty-four. That one is new.'],
    doing: { work: ['Cake first. Then talk.', 'Hear that hiss? That is good pressure.'], mend: ['Quarter turn. Listen. Quarter turn back.', 'There you are, you little squeak.'], ring: ['I ring for the hinges. Those need oil, too.'], ride: ['Keep left of that hole!'] },
    gear: { any: 'Who sharpens that? Never mind. Bring it round, I have a wheel for it.', sword: 'Good steel. I could make eleven spokes out of that. Do not look at me so.', fine: 'Now, somebody cared about that. You can always tell.' },
    hears: ['lake', 'meadow'],
    gossip: ['Ash talks to that bike. I have heard it. The worst thing is that it runs better.', 'The blacksmith thinks that wood has no place in a machine. My beam has bent ten thousand times. Ask how his hinge is.', 'There is a round stone door in the ruins, taller than a house. It rolls. Somebody back then understood bearings.'],
    asks: [
      { item: 'emberroot', n: 2, text: 'I am boiling oil, and it has gone thick as porridge. I need something with fire in it.', where: 'Emberroot. It grows where the ground is warm, down in Cinderscar.', thanks: 'Smell that! Runs like water and sticks like gossip.' },
      { item: 'honeycomb', n: 2, text: 'Belts dry out and crack. There is only one cure, and it has bees in it.', where: 'Two Honeycombs. I only want the wax. The honey is an accident that I shall eat.', thanks: 'Wax for the belt, honey for me. Fair wages all round.' },
      { item: 'pine_nut', n: 4, text: 'I fill the small holes with pitch and nutshells. Do not laugh. Hole seven has held since spring.', where: 'Four Bluepine Nuts. I shall need the shells. You can guess what happens to the rest.', thanks: 'One hole fewer in the world. That is a good day.' },
    ],
    shop: { name: 'Cindy\'s Crate', stock: [{ item: 'emberroot', price: 28, stock: 3 }, { item: 'honeycomb', price: 26, stock: 4 }, { item: 'pine_nut', price: 14, stock: 6 }] },
    shopText: 'What is in the crate?',
    // afternoons behind the counter (riders/ways.js has the hours)
    job: { shop: 'sebs_cafe', text: 'What is on the menu?', hands: { work: ['bowl', 'think', 'sip'], talk: ['think', 'point'] },
      first: ['Mind the apron, it is clean. Cindy. I build the bikes, and after noon I make the coffee.', 'Two bikes so far. One for Ash and one for me. The next is always half done.'],
      hello: ['Welcome to Seb\'s. Coffee, tea, cake. No, I do not oil the cups.', 'The brass machine has eleven valves. Nine of them are mine now.', 'Sit down. The chairs do not wobble. I saw to that.'] },
    storyText: 'How did you start building bikes?',
    story: [
      ['With a mill. I kept the big wheel at a sawmill, up past the lake. Thirty years of round things going round.', 'When it closed, I came away with one bent ash beam and a very bad temper.'],
      ['The beam lay in my yard for a year. Every morning I walked round it. One morning I sat down on it, and it gave. Just so. Like a branch when you are ten.', 'I thought: that wants wheels.'],
      ['The first one threw me into the duck pond. So did the second. The third one threw me into Ash, and that is how we met.', 'I count the holes because I mean to fill them. All sixty-four. Here. A brittle for the road, and look where you step.'],
    ],
    gift: ['honey_pine_brittle', 2],
    chats: [],
  },
];
