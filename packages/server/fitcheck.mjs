// World server - fitcheck.mjs:  node server/fitcheck.mjs
// Gear at the door and what others see on a player: the strongest weapons and forged ones get in with the strength their materials
// give and no more, and looks, weapon pictures and floats are cleaned. No sockets: takes about a second.
import { prepare, readProfile } from './rules.mjs';
import { WEAPONS } from '#game/worlds/dwamptopia/content/data.js';
import { designWeapon } from '#game/worlds/dwamptopia/equipment/gearparts.js';
import { addFit, cleanArms, cleanCast, cleanLooks } from '#game/characters/wardrobe/relay.js';

let failed = 0, passed = 0;
const check = (name, ok, more = '') => { ok ? passed++ : failed++; console.log((ok ? '  ok    ' : '  FAIL  ') + name + (more !== '' ? '  [' + more + ']' : '')); };
prepare();
const maren = (w, lv = 20) => readProfile([{ id: 'maren', lv, w, c: null, s: null, sk: 4, ul: 4 }]), atk = (p) => p && p.heroes.find(Boolean).atk;
const design = { type: 'glaive', head: 'wyndlass_plume', grip: 'mon_drip_root', core: 'mon_moonlily', finish: null }, make = designWeapon(design).make, n = Object.keys(WEAPONS).length;
const honest = atk(maren(['fw_x', make, design]));
check('weapons of make 24 and 30 are let in', maren(['garden_glaive', 24], 24) && maren(['garden_glaive', 30], 30) && !maren(['garden_glaive', 31]));
check('a forged weapon counts with the strength of its materials', honest > atk(maren(['garden_glaive', 1])), 'attack ' + honest);
check('a page cannot claim more for it', atk(maren(['fw_x', 1, design])) === honest && atk(maren(['fw_x', 30, { ...design, atk: 9999, sub: { atkPct: 99 }, make: 99 }])) === honest);
check('made-up designs do no harm', [null, 5, [], { type: '__proto__' }, { ...design, head: '__proto__' }, { ...design, head: {} }, { ...design, grip: 'nothing' }, { type: 'glaive' }].every((d) => maren(['fw_x', 5, d])));
check('nobody\'s weapon stays on the server', Object.keys(WEAPONS).length === n);
check('looks keep only what the wardrobe has', JSON.stringify(cleanLooks({ sorrel: { main: 'pine', hat: 'constructor', x: 1 }, evil: { main: 'pine' } })) === '{"sorrel":{"main":"pine"}}');
check('weapon pictures keep only known shapes and plain colours', Object.keys(cleanArms({ sorrel: ['broad', 'bound', '#5f9a82', '#5f9a82', 'ember'], niv: ['broad', 'bound', 'red;', '#5f9a82', 'ember'], tock: ['__proto__', 'bound', '#5f9a82', '#5f9a82', 'ember'] })).join() === 'sorrel');
check('a float is near its owner or not there', cleanCast([1, 5, 0, 5, ''], { x: 0, z: 0 }) && !cleanCast([1, 90, 0, 5, ''], { x: 0, z: 0 }) && !cleanCast([1, NaN, 0, 5, ''], { x: 0, z: 0 }) && cleanCast([4, 1, 0, 1, 'toString'], { x: 0, z: 0 })[4] === '');
const say = {}; addFit(say); let sent = 0, trouble = 0; const p = { slot: 0, x: 0, y: 0, z: 0 };
for (let i = 0; i < 40; i++) say.fit({ trouble: () => trouble++ }, p, { cast: () => sent++ }, { f: 0 }, 1000);
check('a flood is held back', sent === 8 && trouble === 32, sent + ' of 40 passed on');
console.log(passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0);
