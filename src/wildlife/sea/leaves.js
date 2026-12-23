// Aglitica: what the animals of shore, river and sea leave behind. Rows as in ../materials.js, which joins them to its own. Pure data, no imports.
export const SEA_LEAVES = {
  skitterbun: {
    drop: { id: 'bun_crumb', name: 'Bun Crumb', icon: 'shell', desc: 'A flake of toasted shell. It smells of bread, and it is not bread. People keep checking.',
      tint: '#f0a95a', trim: '#fff0d6', good: 'food', part: { slots: ['finish'], elem: 'ember', tint: '#f0a95a', word: 'Toasted' } },
    rare: { id: 'sand_twist', name: 'Sand Twist', icon: 'shell', desc: 'The curl from the top of a Skitterbun, shed once in its life. Every one turns the same way as the tide.',
      tint: '#ffd9a0', trim: '#c9543f', good: 'forge', part: { slots: ['head'], elem: 'ember', shape: 'hooked', tint: '#ffd9a0', word: 'Twist' } },
  },
  tidemop: {
    drop: { id: 'kelp_lock', name: 'Kelp Lock', icon: 'feather', desc: 'A lock of green mop. Hang it by the door and it goes limp an hour before rain.',
      tint: '#2f9c86', trim: '#74cfa0', good: 'potion', part: { slots: ['grip'], elem: 'tide', wrap: 'wrapped', tint: '#2f9c86', word: 'Kelp' } },
    rare: { id: 'mop_pearl', name: 'Mop Pearl', icon: 'bead', desc: 'A pearl found deep in a Tidemop\'s hair. The Tidemop was as surprised as anybody.',
      tint: '#eef2ff', trim: '#b3b9df', good: 'forge', part: { slots: ['core', 'finish'], elem: 'tide', tint: '#eef2ff', word: 'Pearl' } },
  },
  lanternwhelk: {
    drop: { id: 'whelk_ribbon', name: 'Whelk Ribbon', icon: 'shell', desc: 'A strip of gold banding, thin as paper. It coils back up when nobody is looking.',
      tint: '#f5d58a', trim: '#6f63c0', good: 'forge', part: { slots: ['grip', 'finish'], elem: 'lumen', wrap: 'wrapped', tint: '#f5d58a', word: 'Whelk' } },
    rare: { id: 'harbor_spark', name: 'Harbor Spark', icon: 'bead', desc: 'A grain of light from the tip of a shell. Boats have come home by less.',
      tint: '#fff2a8', trim: '#6f63c0', good: 'potion', part: { slots: ['core'], elem: 'lumen', tint: '#fff2a8', word: 'Harbor' } },
  },
  paddlequiff: {
    drop: { id: 'quiff_feather', name: 'Quiff Feather', icon: 'feather', desc: 'Blue with a white tip. Always bends the way the wind is about to blow.',
      tint: '#2b8fb0', trim: '#f7fbff', good: 'forge', part: { slots: ['finish'], elem: 'tide', tint: '#2b8fb0', word: 'Quiff' } },
    rare: { id: 'breaker_plume', name: 'Breaker Plume', icon: 'feather', desc: 'The big curl from the front of the crest. Hold it to your ear and it breaks, softly, over and over.',
      tint: '#1c5f8a', trim: '#f7fbff', good: 'forge', part: { slots: ['head'], elem: 'tide', shape: 'curved', tint: '#1c5f8a', word: 'Breaker' } },
  },
  lilyloaf: {
    drop: { id: 'loaf_fluff', name: 'Loaf Fluff', icon: 'wool', desc: 'Thick, brown and completely waterproof. Socks made of it have been lost at sea and come back dry.',
      tint: '#d59a78', trim: '#fff0da', good: 'forge', part: { slots: ['grip'], elem: null, wrap: 'corded', tint: '#d59a78', word: 'Loaf' } },
    rare: { id: 'ever_lily', name: 'Ever-Lily', icon: 'leaf', desc: 'A flower a Lilyloaf wore for a whole summer. It has decided not to wilt.',
      tint: '#ff9cc2', trim: '#4fae6a', good: 'potion', part: { slots: ['core', 'finish'], elem: 'bloom', tint: '#ff9cc2', word: 'Lily' } },
  },
  brookloop: {
    drop: { id: 'brook_fin', name: 'Brook Fin', icon: 'feather', desc: 'A small golden sail. Set it on water and it swims upstream for a while, out of habit.',
      tint: '#ffbe4d', trim: '#ff8f4a', good: 'forge', part: { slots: ['head', 'finish'], elem: 'tide', shape: 'fine', tint: '#ffbe4d', word: 'Brook' } },
    rare: { id: 'loop_scale', name: 'Loop Scale', icon: 'scale', desc: 'A jade scale from the top of the highest loop. It is always a little wet.',
      tint: '#2fae9b', trim: '#fdf3d3', good: 'forge', part: { slots: ['grip', 'core'], elem: 'tide', wrap: 'scaled', tint: '#2fae9b', word: 'Loop' } },
  },
  puddlepuff: {
    drop: { id: 'puff_prickle', name: 'Puff Prickle', icon: 'horn', desc: 'A soft orange spike. As a weapon it is useless. As a toothpick it is unmatched.',
      tint: '#ff9a3d', trim: '#ffd75a', good: 'forge', part: { slots: ['head'], elem: 'volt', shape: 'jagged', tint: '#ff9a3d', word: 'Prickle' } },
    rare: { id: 'held_breath', name: 'Held Breath', icon: 'bead', desc: 'A bubble that will not pop. Whatever the Puddlepuff was about to say is still in it.',
      tint: '#bfeef2', trim: '#ffffff', good: 'potion', part: { slots: ['core'], elem: 'rime', tint: '#bfeef2', word: 'Breath' } },
  },
  skimmerling: {
    drop: { id: 'skim_fluff', name: 'Skim Fluff', icon: 'wool', desc: 'Blue down so light it never quite lands. Catch it from below.',
      tint: '#6f86e8', trim: '#e9efff', good: 'forge', part: { slots: ['grip'], elem: null, wrap: 'corded', tint: '#6f86e8', word: 'Skim' } },
    rare: { id: 'still_float', name: 'Still Float', icon: 'bead', desc: 'A pink skate that stands on water without a ripple. Tea served on it stays perfectly level.',
      tint: '#ff8fb5', trim: '#e9efff', good: 'potion', part: { slots: ['core', 'finish'], elem: 'tide', tint: '#ff8fb5', word: 'Still' } },
  },
  driftbonnet: {
    drop: { id: 'bonnet_ribbon', name: 'Bonnet Ribbon', icon: 'feather', desc: 'A striped ribbon that ties itself. It only knows the one bow, but it is a good bow.',
      tint: '#ee7f9c', trim: '#fff3e2', good: 'forge', part: { slots: ['grip'], elem: null, wrap: 'bound', tint: '#ee7f9c', word: 'Ribbon' } },
    rare: { id: 'updraft_bow', name: 'Updraft Bow', icon: 'wool', desc: 'The bow from the very top. Let go of it and you will have to jump to get it back.',
      tint: '#ee7f9c', trim: '#8d5fae', good: 'potion', part: { slots: ['finish', 'core'], elem: 'volt', tint: '#ee7f9c', word: 'Updraft' } },
  },
  sailkit: {
    drop: { id: 'sail_rib', name: 'Sail Rib', icon: 'feather', desc: 'One blue rib of sail, light and springy. Kites made with it steer themselves home at supper time.',
      tint: '#46c3cf', trim: '#fff6e4', good: 'forge', part: { slots: ['head', 'grip'], elem: 'volt', shape: 'fine', tint: '#46c3cf', word: 'Sail' } },
    rare: { id: 'fair_wind', name: 'Fair Wind', icon: 'scale', desc: 'A folded scrap of sail with a breeze still in it. Open it in small amounts.',
      tint: '#7bdde0', trim: '#1f7f9c', good: 'potion', part: { slots: ['core'], elem: 'volt', tint: '#7bdde0', word: 'Fairwind' } },
  },
  loopfin: {
    drop: { id: 'night_fin', name: 'Night Fin', icon: 'scale', desc: 'Dark blue with an ember edge. Points at the moon when floated in a bowl.',
      tint: '#3b4f9e', trim: '#ff8b6a', good: 'forge', part: { slots: ['head'], elem: 'tide', shape: 'curved', tint: '#3b4f9e', word: 'Night' } },
    rare: { id: 'top_of_the_arc', name: 'Top of the Arc', icon: 'feather', desc: 'A crest fin shed at the highest point of a leap. It weighs exactly nothing for one second a day.',
      tint: '#ff8b6a', trim: '#3b4f9e', good: 'potion', part: { slots: ['core', 'finish'], elem: 'volt', tint: '#ff8b6a', word: 'Arc' } },
  },
  grandmurmur: {
    drop: { id: 'reef_moss', name: 'Reef Moss', icon: 'wool', desc: 'Grown on the back of something very old. Hums if you hold it long enough. So will you.',
      tint: '#5fb38c', trim: '#ff8f7d', good: 'potion', part: { slots: ['grip', 'finish'], elem: 'bloom', wrap: 'bound', tint: '#5fb38c', word: 'Reef' } },
    rare: { id: 'murmur_freckle', name: 'Murmur Freckle', icon: 'bead', desc: 'A warm spot of light the size of a coin. Sailors say it is a map. Grandmurmurs say nothing at all, slowly.',
      tint: '#ffe9a0', trim: '#6a8fb8', good: 'forge', part: { slots: ['core'], elem: 'lumen', tint: '#ffe9a0', word: 'Murmur' } },
  },
  fisheph: {
    drop: { id: 'floppy_scale', name: 'Floppy Scale', icon: 'scale', desc: 'A soft mint scale. Lay it on a table and after a while it looks a little like a table.',
      tint: '#9ad9c3', trim: '#8f9ce6', good: 'potion', part: { slots: ['grip', 'finish'], elem: 'tide', tint: '#9ad9c3', word: 'Floppy' } },
    rare: { id: 'convincing_moustache', name: 'Convincing Moustache', icon: 'wool', desc: 'From its best disguise, the one nobody ever saw. It would have worked.',
      tint: '#f6cf7d', trim: '#4f9d95', good: 'forge', part: { slots: ['core', 'finish'], elem: 'lumen', tint: '#f6cf7d', word: 'Convincing' } },
  },
};
