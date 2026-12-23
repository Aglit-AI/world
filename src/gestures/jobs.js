// =============================================================================
// gestures/jobs.js - what townsfolk do with their hands at their post and while they talk, chosen by their trade.
//   work(npc id, title) -> [movement, …]      talk(…) -> [movement, …]
// New people (anime/folk/) get theirs from the words of their title, or say so themselves: setJob(id, { work: [...], talk: [...] }).
// =============================================================================
const JOBS = {
  cook:     { work: ['stir', 'stir', 'bowl', 'sweep'], talk: ['laugh', 'point', 'think'] },
  smith:    { work: ['hammer', 'hammer', 'think', 'saw'], talk: ['think', 'point', 'laugh'] },
  joiner:   { work: ['saw', 'hammer', 'think'], talk: ['point', 'think'] },
  scholar:  { work: ['write', 'letter', 'think'], talk: ['think', 'point', 'bow'] },
  star:     { work: ['write', 'map', 'point', 'think'], talk: ['point', 'think', 'laugh'] },
  guard:    { work: ['lantern', 'map', 'letter', 'shiver'], talk: ['point', 'bow', 'think'] },
  angler:   { work: ['fish', 'fish', 'sip', 'think'], talk: ['laugh', 'catch', 'point'] },
  trader:   { work: ['write', 'bell', 'letter', 'sip'], talk: ['point', 'laugh', 'clap', 'bow'] },
  gardener: { work: ['water', 'dig', 'water', 'think'], talk: ['point', 'laugh', 'think'] },
  hermit:   { work: ['sip', 'stir', 'letter', 'shiver'], talk: ['think', 'laugh'] },
  player:   { work: ['loopharp', 'breezebox', 'sip'], talk: ['laugh', 'clap', 'bow'] },
  child:    { work: ['eat', 'clap', 'kettlehop', 'kneel'], talk: ['laugh', 'cheer', 'point'] },
  keeper:   { work: ['sweep', 'lantern', 'letter', 'sip'], talk: ['think', 'bow', 'laugh'] },
  plain:    { work: ['sip', 'think', 'sweep', 'eat'], talk: ['think', 'laugh', 'point'] },
};
const WHO = { elder_wick: 'keeper', pella: 'cook', brannoc: 'smith', orrin: 'star', juno: 'child', ilse: 'guard', fenwick: 'angler', brindle: 'trader', hesper: 'hermit', niv_npc: 'scholar', tock_npc: 'joiner', maren_npc: 'gardener' };
const WORDS = [[/age \d|child|pupil|\bkid\b/i, 'child'], [/cook|baker|kettle|brew|stew|inn/i, 'cook'], [/smith|forge|iron/i, 'smith'], [/carpent|joiner|wright|builder|mason/i, 'joiner'], [/star|sky|loom/i, 'star'], [/warden|guard|captain|watch/i, 'guard'],
  [/angler|fish|sail|boat/i, 'angler'], [/merchant|trader|shop|sell|pedlar/i, 'trader'], [/garden|hedge|farm|herb|orchard|grow/i, 'gardener'], [/music|fiddl|singer|bard|minstrel/i, 'player'], [/hermit/i, 'hermit'], [/scribe|scholar|teacher|library|mapp?|cartog/i, 'scholar'], [/keeper|sweep|lamp/i, 'keeper']];
const own = new Map();
export function setJob(id, job) { own.set(id, typeof job === 'string' ? JOBS[job] || JOBS.plain : { work: job.work || JOBS.plain.work, talk: job.talk || JOBS.plain.talk }); }
export function jobOf(id, title = '') {
  let j = own.get(id); if (j) return j;
  let k = WHO[id]; if (!k) { const w = WORDS.find(([re]) => re.test(title)); k = w ? w[1] : 'plain'; }
  own.set(id, j = JOBS[k]); return j;
}
