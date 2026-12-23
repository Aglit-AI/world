// =============================================================================
// Aglit World  tutorial/steps.js
// The lessons of the First Light tutorial (CREATOR.md 6), in order. Plain data
// plus small test functions; no DOM and no three.js. Each step:
//   id, title, text(d), hint(d), good(d), when(env) -> bool (dropped before the
//   dots are drawn when false), place ('lot' = folds while the hero is away),
//   buttons(d) -> [[label, action, primary]], enter(s, env), test(s, dt, env),
//   on(name, e, s, env) for events, leave(s, env).
// d is the label set for the current device plus a few extras (name, reaction).
// =============================================================================

export const LABELS = {
  kbm: { move: 'W A S D', look: 'the mouse', run: 'Shift', jump: 'Space', dash: 'Shift', parry: 'R or the right mouse button', attack: 'the left mouse button', skill: 'E', switch: '1 to 4', tend: 'I', undo: 'Z', turn: 'R', use: 'F' },
  gamepad: { move: 'the left stick', look: 'the right stick', run: 'B', jump: 'A', dash: 'B', parry: 'LT', attack: 'X', skill: 'Y', switch: 'the D-pad', tend: 'LB at the Tending Post', undo: 'a press on the left stick', turn: 'Y', use: 'LB' },
  touch: { move: 'your left thumb', look: 'a drag on the right', run: 'the stick at its edge', jump: 'Jump', dash: 'Dodge', parry: 'Parry', attack: 'the big attack button', skill: 'the round skill button', switch: 'a portrait', tend: 'Tend', undo: 'Undo', turn: 'Turn', use: 'Use' },
};

/** Fill {words} from d and start every sentence with a capital. */
export function fill(text, d) {
  if (!text) return '';
  const s = text.replace(/\{(\w+)\}/g, (m, k) => (d[k] !== undefined ? String(d[k]) : m));
  return s.replace(/(^|[.?!]\s+)([a-z])/g, (m, a, b) => a + b.toUpperCase());
}

const T = (s) => () => s;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const onLot = (env) => { const p = env.G.player.pos; return !!env.home && (env.home.owns(p.x, p.z) || !!env.home.tending); };
const heroes = (G) => { const h = (G.party && G.party.heroes) || {}; let n = 0; for (const k in h) if (h[k] && h[k].unlocked) n++; return n; };

/** A sparring guest a few metres in front of the hero, on the lot. Retried by the caller until it appears. */
function call(env, kinds) {
  const G = env.G, p = G.player.pos, y = G.player.yaw || 0;
  const [lx, lz] = env.home.toLot(p.x + Math.sin(y) * 4.5, p.z + Math.cos(y) * 4.5);
  const x = Math.max(3, Math.min(57, lx)), z = Math.max(3, Math.min(69, lz));
  for (const k of kinds) { const g = env.own.guest(k, Math.round(x * 4), Math.round(z * 4)); if (g) return g; }
  return null;
}
function guestStep(s, dt, env, kinds) {
  if (!onLot(env)) { s.g = null; return false; }
  if (!s.g) { s.wait += dt; if ((s.try -= dt) <= 0) { s.try = 0.5; s.g = call(env, kinds); } if (!s.g && s.wait > 8) return 'sorry'; return false; }
  return null;
}
const isGuest = (e, s) => !!s.g && !!e && !!s.g.enemy && (e.target === s.g.enemy || e.enemy === s.g.enemy);
/** Nanny Knock (src/timing/lesson.js) comes and stands in front of the hero for her first lesson. */
function nanny(s, env) {
  const p = env.G.player.pos, y = env.G.cam.yaw || 0, L = env.G.sys.timing.lesson;
  L.stop(false); s.ok = s.gone = false;
  L.start({ short: true, at: { x: p.x + Math.sin(y) * 2.2, z: p.z + Math.cos(y) * 2.2, yaw: y + Math.PI }, on: (r) => { if (r.done) s.ok = true; else s.gone = true; } });
}
const drop = (s) => { if (s.g) { try { s.g.remove(); } catch (err) { /* already gone */ } s.g = null; } };

export const STEPS = [
  {
    id: 'hello', title: 'First Light',
    text: T('New to the island? Five minutes, and you will know your way around. Everything you build on the way is yours to keep.'),
    buttons: () => [['Show me', 'next', true], ['I will find out myself', 'end']],
    free: true,
  },
  {
    id: 'move', title: 'Stretch your legs.',
    text: T('Walk with {move} and look around with {look}.'), hint: T('Try a slow circle round the square.'), good: T('There you go.'),
    enter(s, env) { const p = env.G.player.pos; s.x = p.x; s.z = p.z; s.yaw = env.G.cam.yaw || 0; s.m = 0; s.turn = 0; },
    on(n, e, s, env) { if (n === 'player:teleport') { const p = env.G.player.pos; s.x = p.x; s.z = p.z; } },
    test(s, dt, env) {
      const p = env.G.player.pos, d = Math.hypot(p.x - s.x, p.z - s.z); if (d < 3) s.m += d; s.x = p.x; s.z = p.z;
      const y = env.G.cam.yaw || 0; s.turn += Math.abs(wrap(y - s.yaw)); s.yaw = y;
      return s.m >= 6 && s.turn >= Math.PI / 3;
    },
  },
  {
    id: 'leap', title: 'Off the ground.',
    text: T('Hold {run} to run. Press {jump} to jump.'), hint: T('Run first, then jump. It carries you further.'), good: T('Light feet.'),
    enter(s) { s.jump = false; s.run = 0; },
    on(n, e, s) { if (n === 'player:jump') s.jump = true; },
    test(s, dt, env) { const P = env.G.player; if (P.sprinting && Math.hypot(P.vel.x, P.vel.z) > 1) s.run += dt; return s.jump && s.run >= 1; },
  },
  {
    id: 'dodge', title: 'Out of the way.',
    text: T('Tap {dash} to dart aside.'), hint: T('A short tap, not a hold.'), good: T('Neatly done.'),
    on(n, e, s) { if (n === 'player:dash') s.ok = true; },
    test: (s) => !!s.ok,
  },
  {
    id: 'parry', title: 'Turn the blow.',
    text: (d) => 'This is Nanny Knock, and she swings. Two knocks, then the blow: press ' + (d.parry || 'R') + ' as the ring touches the spark. Turn three.', hint: T('She cannot hurt you. You find her by the Warden Post whenever you want more.'), good: T('Now you know the beat. Every foe keeps it.'),
    when: (env) => { const L = env.G.sys.timing && env.G.sys.timing.lesson; return !!L && typeof L.start === 'function'; },
    enter: nanny,
    test(s, dt, env) { if (s.gone && !s.ok) nanny(s, env); return !!s.ok; },      // walked off: she comes along
    leave(s, env) { if (!s.ok) env.G.sys.timing.lesson.stop(false); },
  },
  {
    id: 'slime', title: 'Your slime.',
    text: T('The little one bouncing after you is yours. Turn to it and press {use} to stroke it.'), hint: T('Stand still beside it; it comes when you stop.'), good: T('It wobbles for you.'),
    when: (env) => { const pet = env.G.sys.pet; try { return !!pet && typeof pet.getLook === 'function' && !pet.getLook().stay; } catch (err) { return false; } },
    on(n, e, s) { if (n === 'pet:stroked') s.ok = true; },
    test: (s) => !!s.ok,
  },
  {
    id: 'meadow', title: 'A place of your own.',
    text: T('South of the square lies Lamplea, a meadow that shapes itself under your hands. Follow the trail to its gate.'), hint: T('The leaf on the map marks it.'), good: T('This is your world. Nobody can change it but you.'),
    when: (env) => !!env.home && !!env.own,
    buttons: () => [['Take me there', 'enter', true]],
    test: (s, dt, env) => onLot(env),
  },
  {
    id: 'strike', title: 'A friendly bout.', place: 'lot', guest: true,
    text: T('This Gloomkin came to spar, not to harm. Press {attack} three times.'), hint: T('Face it and step closer. You cannot lose here.'), good: T('Well struck. It enjoyed that.'),
    when: (env) => !!env.own && typeof env.own.guest === 'function',
    enter(s) { s.g = null; s.hits = 0; s.wait = 0; s.try = 0; },
    on(n, e, s) { if (n === 'hit' && isGuest(e, s)) s.hits++; },
    test(s, dt, env) { const r = guestStep(s, dt, env, ['gloomkin_scrapper']); if (r !== null) return r; return s.hits >= 3 || (!s.g.alive && s.hits > 0); },
    leave: drop,
  },
  {
    id: 'spark', title: 'Fire meets water.', place: 'lot', guest: true,
    text: T('A Lurker is full of Tide. Hit it, then use your skill with {skill} and watch the two elements clash.'), hint: T('If your skill is resting, wait for its ring to fill.'), good: (d) => (d.reaction || 'There') + '! Every pair of elements does something different.',
    when: (env) => !!env.own && typeof env.own.guest === 'function',
    enter(s) { s.g = null; s.wait = 0; s.try = 0; },
    on(n, e, s, env) { if (n === 'reaction' && onLot(env)) { s.ok = true; env.d.reaction = e && typeof e.name === 'string' ? e.name.slice(0, 24) : ''; } },
    test(s, dt, env) { if (s.ok) return true; const r = guestStep(s, dt, env, ['mire_lurker', 'tidewisp']); if (r !== null) return r; if (!s.g.alive) s.g = null; return false; },
    leave: drop,
  },
  {
    id: 'trade', title: 'Better together.', place: 'lot', guest: true, later: true,
    text: T('Every companion brings an element. Leave yours on the foe, then change with {switch} and strike again.'), hint: T('The portraits at the side show who is ready.'), good: T('One lights the fuse, the next is the spark.'),
    when: (env) => !!env.own && heroes(env.G) >= 2,
    enter(s) { s.g = null; s.wait = 0; s.try = 0; s.sw = false; s.hits = 0; },
    on(n, e, s) { if (n === 'party:switch' && e && e.forced === false) s.sw = true; if (!s.sw) return; if (n === 'reaction') s.ok = true; if (n === 'hit' && isGuest(e, s)) s.hits++; },
    test(s, dt, env) { if (s.ok || s.hits >= 3) return true; const r = guestStep(s, dt, env, ['gloomkin_scrapper']); if (r !== null) return r; if (!s.g.alive) s.g = null; return false; },
    leave: drop,
  },
  {
    id: 'tend', title: 'Move the earth.', place: 'lot',
    text: T('Press {tend} to rise above the meadow, choose Lift and hold on the ground.'), hint: T('Changed your mind? {undo} takes back your last stroke.'), good: T('The ground remembers what you did.'),
    when: (env) => !!env.home && typeof env.home.openTending === 'function',
    on(n, e, s, env) { if (n === 'home:changed' && e && e.land && env.home.tending) s.ok = true; },
    test: (s) => !!s.ok,
  },
  {
    id: 'place', title: 'Set something down.', place: 'lot',
    text: T('Open Things, choose a lantern and press where it should stand. Turn it with {turn}.'), hint: T('Everything here is free. Take the one you like.'), good: T('Already looks lived in.'),
    when: (env) => !!env.home && !!env.home.plot,
    enter(s, env) { s.n = count(env); },
    test: (s, dt, env) => count(env) > s.n,
  },
  {
    id: 'bring', title: 'Some company.', place: 'lot',
    text: T('Open Bring and choose Company. Calm ones wander. Sparring ones fight back when you strike them. Set one on the grass.'), hint: T('Type a word at the top to search. Try slime.'), good: T('It seems to like it here.'),
    when: (env) => !!env.own && typeof env.own.openBring === 'function',
    enter(s, env) { const d = env.own.doc; s.c = d && d.creatures ? d.creatures.length : 0; },
    on(n, e, s) { if (n === 'creator:changed' && e && Array.isArray(e.creatures) && e.creatures.length > s.c) s.ok = true; },
    test: (s) => !!s.ok,
  },
  {
    id: 'creator', title: 'The unfinished one.', place: 'lot', free: true,
    text: (d) => (d.linked ? 'The Creator works for {name}. Ask in {name}\'s own app for a small pond, and watch the clay. Or go on; you can do it any time.'
      : 'This clay figure is Lucas, The Creator. When an AI assistant is connected to your world, it builds here what you ask for. Nobody is connected now, and that is fine: you can bring everything yourself.'),
    good: (d) => (d.linked ? 'You asked, it built. Undo is always there.' : 'It will wait.'),
    when: (env) => !!env.own && typeof env.own.openCreator === 'function',
    buttons: (d) => (d.linked ? [['Next', 'pass', true]] : [['Meet The Creator', 'creator', true], ['Next', 'pass']]),
    enter(s) { s.open = 0; },
    test(s, dt) { const box = document.getElementById('own-ask'); if (box && !box.hidden) s.open += dt; else s.open = 0; return s.open >= 3; },
  },
  {
    id: 'end', title: 'That is all you need.',
    text: T('Your meadow stays as you left it. Elder Wick is waiting outside the Warden Hall, and he has a lantern for you.'),
    buttons: () => [['Take me to the village', 'village', true], ['Stay here', 'finish']],
    free: true,
  },
];

function count(env) { const p = env.home.plot; return (p.items ? p.items.length : 0) + (p.houses ? p.houses.length : 0); }
