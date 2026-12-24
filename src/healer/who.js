// =============================================================================
// Aglitica: healer/who.js
// Jichen, the healer of Dwampville: who they are, where they stand, and the rules of "Heal us". Pure data: the server reads it too
// (server/healer.mjs). JICHEN.md describes them. In every line it is "they" until somebody decides otherwise.
// =============================================================================
export const HEAL_US = {
  REACH: 6,              // metres from Jichen: who asks, and every other player who is healed along
  UP: 5,                 // metres above or below
  WAIT: 60,              // seconds until the same player can ask again
  CALM: 5,               // seconds without a blow of one's own before Jichen takes a pulse
};
export const JICHEN = {
  id: 'jichen', name: 'Jichen', title: 'Healer of Dwamptopia', age: 43, x: -55.5, z: 317.5, yaw: 2.45, timid: true,
  barks: ['The bench has a good, steady pulse. Slightly wooden.', 'Two fingers, a little patience. That is most of it.', 'I have cured everybody on this island except my houseplant.', 'Breathe out. No, you were holding it. Everybody does.', 'The kettle is running a fever. Good.'],
};
/** What they say. {n}: seconds left. */
export const WORDS = {
  first: ['Sit. Not because you are ill. Because you are standing on my mint.', 'Jichen. I take pulses. Yours is fast, your sword\'s is slow, and the kettle\'s is nearly tea.'],
  hello: ['Hold still. Two fingers. Mm. Alive. That is always my favourite result.', 'You again, and in one piece. You are ruining my trade.', 'I checked the bench this morning. It will outlive us both.', 'Come in. There is no door, so you already have.'],
  hurt: ['Sit. The bench first, then the story. In that order.', 'Mm. I can hear that pulse from here, and it is complaining.', 'You look like something the kettle boiled over. Hold still.'],
  night: 'Late. People get hurt late, and then they whisper about it. You may speak up. The herbs are awake.',
  rain: 'Rain. Good for the mint, bad for the knees. I am not saying whose.',
  done: ['There. Everyone up. Drink something, and do not thank me, it makes the kettle jealous.', 'Done. All of you, good as new. Some of you were not that good when you were new.', 'Pulse, pulse, pulse, pulse. All present. Off you go, slowly.'],
  well: 'Two fingers. Mm. There is nothing wrong with any of you. I am a little disappointed.',
  rest: 'My hands are still warm from last time. Give them {n} more seconds.',
  fight: 'You are in the middle of a fight. I only take a pulse that is standing still.',
  far: 'I cannot reach your wrist from here. Come closer.',
  down: 'Not just now. For once it is my turn to lie down.',
  how: ['Bring me whoever is hurt, or fallen, or poisoned, or merely dramatic. I do the lot. It costs nothing.', 'Then I need a minute for my hands. Not in a fight, please. I spill.'],
};
