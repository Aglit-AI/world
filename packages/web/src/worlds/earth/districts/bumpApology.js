import {t} from '../../../i18n.js';

// Pedestrians and drivers share one rotation, including across district changes.
const lines=[
  t('traffic.sorry','Sorry! Are you okay?'),
  t('bump.oops','Oops, sorry! Are you okay?'),
  t('bump.hurt','Oh, sorry! Did that hurt?'),
  t('bump.myBad','My bad! You good?'),
  t('bump.startle','Sorry! Did I scare you?'),
  t('bump.alright','So sorry! You all right there?'),
  t('bump.needHand','Sorry about that. Need a hand?'),
  t('bump.fault','That was my fault. You okay?'),
  t('bump.excuse','Oh! Excuse me. Are you hurt?'),
  t('bump.missed','I didn’t see you! You okay?'),
  t('bump.ouch','Ouch! Sorry, how about you?'),
  t('bump.check','Hey, you okay? I’m so sorry.'),
  t('bump.clip','Sorry, did I catch you there?'),
  t('bump.okay','You’re okay, right? Sorry!'),
  t('bump.looking','Sorry, I wasn’t looking. You good?'),
  t('bump.easy','Whoa, easy! You all right?'),
  t('bump.help','I’m sorry. Can I help?'),
  t('bump.fright','What a scare! Are you okay?'),
  t('bump.rush','Sorry, I’m in a rush. You okay?'),
  t('bump.space','Sorry! Got a bit close. All good?'),
  t('bump.bump','Sorry for the bump! You all right?'),
  t('bump.mind','My mind wandered. Sorry, you okay?'),
  t('bump.moment','Sorry! Do you need a minute?'),
  t('bump.still','Oh no! Does anything hurt?'),
  t('bump.way','Sorry, was I in your way?'),
  t('bump.hard','Sorry! Was that a hard hit?'),
  t('bump.whoa','Whoa! Sorry, you doing okay?'),
  t('bump.breath','Whew! You okay? Sorry about that.'),
  t('bump.attention','I lost focus. Sorry! You hurt?'),
  t('bump.pardon','Pardon me! Is everything all right?'),
  t('bump.me','That’s on me. Are you hurt?'),
  t('bump.didntMean','I didn’t mean to! You okay?'),
  t('bump.careful','I’ll be more careful. You okay?'),
  t('bump.slow','Sorry! I should slow down. You good?'),
  t('bump.gosh','Oh gosh, did I hurt you?'),
  t('bump.balance','Sorry! Are you steady on your feet?'),
  t('bump.scared','You gave me a fright! You okay?'),
  t('bump.late','Saw you too late! Are you all right?'),
  t('bump.hello','Hey! Sorry, is anything sore?'),
  t('bump.feet','Sorry! Can you walk okay?'),
  t('bump.move','Sorry, I’ll move. You all right?'),
  t('bump.fine','I’m fine. Are you okay? Sorry!'),
  t('bump.drop','Sorry! Did you drop anything?'),
  t('bump.worry','Oh no, are you hurt? I’m sorry!'),
  t('bump.ground','Sorry! Did I knock you off balance?'),
  t('bump.close','Too close! My bad. You okay?'),
  t('bump.side','Sorry, did I bump your side?'),
  t('bump.stung','Sorry! That must’ve stung. You okay?'),
  t('bump.need','I’m sorry. Do you need anything?'),
  t('bump.foot','Oh, sorry! Is your foot okay?'),
  t('bump.less','Sorry! I thought I had room. You okay?'),
  t('bump.shaken','Sorry, did that shake you up?'),
  t('bump.time','Take your time. You okay? Sorry.'),
  t('bump.knock','That was quite a bump! You okay?'),
  t('bump.walk','Sorry! Need to sit down a sec?'),
];

let remaining=lines.length;
export function bumpApology(){
  // Draw without replacement. The previous cycle's last line sits at index zero.
  const skip=remaining===0?1:0;
  if(!remaining)remaining=lines.length;
  const pick=skip+Math.floor(Math.random()*(remaining-skip));
  remaining--;
  [lines[pick],lines[remaining]]=[lines[remaining],lines[pick]];
  return lines[remaining];
}
