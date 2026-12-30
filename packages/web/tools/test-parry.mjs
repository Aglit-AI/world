// Pure checks of the timed defence: string tables, tempo, windows, parry rules. No browser.
// Run: node --import ./tools/stub/register.mjs tools/test-parry.mjs   (exit code 1 on any failure)
const core = await import('../src/core.js');
const D = await import('../src/worlds/dwamptopia/content/data.js');
const S = await import('../src/mechanics/systems/data.js');
const R = await import('../src/systems/rhythm.js');
const P = await import('../src/systems/parry.js');
const { G, C } = core;
let bad = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.error('FAIL', m); } };
const near = (a, b, e) => Math.abs(a - b) <= e;

// 1. every string can be played by every foe it names
const foes = { ...(D.ENEMIES || D.ENEMY_DEFS), ...(D.BOSSES || {}) };
const covered = new Set();
for (const s of [...S.STRINGS, ...R.EXTRA_STRINGS]) {
  ok(s.beats[0].a === s.opener, s.id + ' opener is not beat 0');
  ok(!s.beats[s.beats.length - 1].feint, s.id + ' ends on a feint');
  for (const f of s.foes) {
    const def = foes[f]; ok(!!def, s.id + ' unknown foe ' + f); if (!def) continue;
    covered.add(f);
    for (const b of s.beats) {
      const a = def.attacks.find((q) => q.id === b.a);
      ok(!!a, `${s.id}/${f}: no attack ${b.a}`);
      if (a && !b.feint && S.DEFENCE.answers[a.kind] === 'parry') ok(b.w >= 0.35, `${s.id}: beat ${b.a} ${b.w}s is too short to answer (a quick beat glints at once, SYSTEMS 6.4)`);
      if (b.feint) ok(b.tell === 'false', s.id + ' feint without the false tell');
    }
  }
}
const ids = Object.keys(foes);
for (const f of ids) if (!covered.has(f)) console.log('note: no string for', f);
for (const f of ids) for (const a of foes[f].attacks || []) ok(a.kind in S.DEFENCE.answers, `${f}/${a.id}: kind ${a.kind} has no answer`);

// 2. pose curves: start at 0, stay inside 0..1.05, feints droop
for (const t of ['steady', 'quick', 'held', 'false']) {
  ok(near(R.curve(t, 0, 0.8), 0, 0.03), t + ' starts away from 0');
  for (let u = 0; u <= 1; u += 0.02) { const v = R.curve(t, u, 0.8); ok(v >= -0.01 && v <= 1.05, `${t} at ${u} = ${v}`); }
  if (t !== 'false') ok(near(R.curve(t, 1, 0.8), 1, 0.03), t + ' does not finish'); else ok(R.curve(t, 1, 0.8) < 0.2, 'false tell finishes');
}

// 3. a tiny world around parry.js
const calls = [];
G.mode = 'play'; G.settings.parryAssist = 'steady';
G.party.heroes = G.party.heroes || {}; const id = core.activeHeroId(); G.party.heroes[id] = G.party.heroes[id] || {}; G.party.heroes[id].hp = 100;
G.sys.combat = { damageEnemy: (e, s) => { calls.push({ e, ...s }); }, addEnergy() {}, cancelAction() {}, spawnProjectile() {} };
G.sys.player = { knockback() {} };
P.init({});
const pl = G.player; pl.pos.x = 0; pl.pos.z = 300; pl.pos.y = core.heightAt(0, 300);
const foe = { id: 5, alive: true, removed: false, x: 1.5, z: 300, y: pl.pos.y, hp: 500, maxHp: 500, radius: 0.5, height: 1.1, def: foes.gloomkin_scrapper, defId: 'gloomkin_scrapper', level: 1, aggro: false, state: 'idle', stateT: 0, staggerT: 0 };
G.enemies.push(foe);
const dt = 1 / 240;
const step = (sec) => { for (let t = 0; t < sec - 1e-9; t += dt) { if (pl.iframeT > 0) pl.iframeT -= dt; P.pre(dt); P.update(dt); G.intent.attack = false; } };
const fresh = () => { step(1); P.rebuild(); pl.iframeT = 0; pl.action = null; calls.length = 0; step(0.1); };
const hit = (k) => P.defend(foe, { kind: k || 'melee' }, 'hit');
for (const [name, a] of Object.entries(S.ASSIST)) {
  G.settings.parryAssist = name; fresh();
  let perfect = null; const off = core.on('defence:parry', (e) => { perfect = e.perfect; });
  P.press(); step(a.perfect * 0.6); ok(hit() === 0 && perfect === true, name + ': early press is not perfect');
  fresh(); perfect = null; P.press(); step(a.parry - 0.02); ok(hit() === 0 && perfect === false, name + ': late in the window is not a plain parry');
  fresh(); P.press(); step(a.parry + 0.03); ok(hit() > 0, name + ': parried outside the window');
  fresh(); P.press(); step(a.parry + 0.02); P.press(); step(0.02); ok(!P.parrying(), name + ': no pause after a miss');
  step(a.whiff + 0.02); P.press(); step(0.02); ok(P.parrying(), name + ': still locked after the pause');
  if (typeof off === 'function') off();
}
G.settings.parryAssist = 'gentle'; fresh(); P.press(); step(0.28 + 0.1); ok(near(hit(), 0.5, 1e-6), 'gentle does not soften');
G.settings.parryAssist = 'steady';
for (const [k, a] of Object.entries(S.DEFENCE.answers)) { fresh(); P.press(); step(0.03); const r = hit(k); ok(a === 'parry' ? r === 0 : r > 0, `${k}: parry gives ${r}, answer is ${a}`); }
fresh(); P.press(); step(0.03); ok(P.defend(foe, {}, 'ring') > 0, 'a ring was parried');
fresh(); pl.hitstunT = 0.08; P.press(); step(0.04); ok(!P.parrying(), 'parry while stunned'); pl.hitstunT = 0; step(0.02); ok(P.parrying(), 'press was not buffered');
// shot goes home
fresh(); P.press(); step(0.03);
const pr = { id: 9, alive: true, owner: 'enemy', src: foe, x: 0.4, y: pl.pos.y + 1, z: 300, vx: -10, vy: 0, vz: 0, radius: 0.3, homing: 0, gravity: 0 };
ok(P.defend(foe, pr, 'shot') === 0 && pr.owner === 'hero' && near(Math.hypot(pr.vx, pr.vy, pr.vz), 14, 0.01) && pr.vx > 0 && pr.targetId === foe.id, 'shot not sent back at 1.4x');
// cadence, poise, never a killing blow
fresh(); for (let i = 0; i < 3; i++) { P.press(); step(0.1); hit(); step(0.3); }
ok(P.cadence() === 3, 'cadence ' + P.cadence()); ok(calls.length === 3 && calls.every((c) => c.amount === 1 && c.poise === S.DEFENCE.parry.poise), 'attacker poise');
ok(P.repriseOpen(), 'no reprise at 3');
calls.length = 0; G.intent.attack = true; let rep = null; core.on('defence:reprise', (e) => { rep = { tier: e.tier, mult: e.mult }; });
P.pre(dt); ok(!G.intent.attack, 'attack not swallowed'); step(0.6);
ok(rep && rep.tier === 1 && calls.some((c) => c.e === foe && c.mult === S.DEFENCE.reprise.tiers[0].mult && c.kind === 'charged'), 'reprise did not land'); ok(P.cadence() === 0, 'cadence not spent');
fresh(); foe.hp = 2; P.press(); step(0.02); hit(); step(0.05); ok(!calls.length, 'a parry took a kill'); foe.hp = 500;
fresh(); P.press(); step(0.02); hit(); P.update(dt); step(0.2); core.emit('hit', { target: 'hero', kind: 'enemy', amount: 10 }); ok(P.cadence() === 1, 'hit does not halve (2 -> 1): ' + P.cadence());
fresh(); P.press(); step(0.02); hit(); step(6.9); ok(P.cadence() === 2, 'faded too early'); step(2); ok(P.cadence() === 0, 'never fades');

// 4. tempo: cue exactly glintLead ahead, impact on time, feints silent
for (const [rid, r] of Object.entries(S.HUNT_RHYTHMS)) {
  fresh(); const gl = [], im = []; let t = 0;
  const o1 = core.on('defence:glint', () => gl.push(t));
  P.playRhythm(foe, rid, { onBeat: (i, f) => im.push([t, f]) });
  const total = r.beats.reduce((a, b) => a + Math.abs(b), 0);
  for (; t < total + 0.1; t += dt) { P.pre(dt); P.update(dt); }
  let sum = 0; r.beats.forEach((b, i) => { sum += Math.abs(b); ok(im[i] && near(im[i][0], sum, 0.012) && im[i][1] === b < 0, `${rid} beat ${i} at ${im[i] && im[i][0]} not ${sum}`); });
  const trueHits = im.filter((x) => !x[1]); ok(gl.length === trueHits.length, `${rid}: ${gl.length} glints for ${trueHits.length} hits`);
  trueHits.forEach((x, i) => ok(x[0] - gl[i] <= 0.42 + 0.012, `${rid} glint ${i} lead ${x[0] - gl[i]}`));
  if (typeof o1 === 'function') o1();
}
// 5. two foes never land together
const a0 = foes.gloomkin_scrapper.attacks[0], other = { ...foe, id: 6, x: -1.5, _atk: a0 }; foe._atk = a0; G.enemies.push(other);
fresh(); let minGap = 9;
for (let i = 0; i < 200; i++) { const w1 = P.beginAttack(foe, a0, 0), w2 = P.beginAttack(other, a0, 0); if (!R.isFeint(foe) && !R.isFeint(other)) minGap = Math.min(minGap, Math.abs(w1 - w2)); R.stateOf(foe).run = R.stateOf(other).run = null; step(1.5); }
ok(minGap >= 0.2499, 'two foes landed ' + minGap.toFixed(3) + ' s apart');
// 6. cost of a frame with 24 foes
for (let i = 0; i < 24; i++) G.enemies.push({ ...foe, id: 100 + i, aggro: true, state: 'windup', _wu: 9e9, _aimYaw: 0, stateT: 0 });
const t0 = performance.now(); for (let i = 0; i < 5000; i++) { P.pre(1e-4); P.update(1e-4); } const per = (performance.now() - t0) / 5000; ok(per < 0.1, 'frame cost ' + per);
console.log(`${n} checks, ${bad} failed; smallest gap between two foes ${minGap.toFixed(3)} s; ${per.toFixed(4)} ms per frame with 24 foes attacking`);
process.exit(bad ? 1 : 0);
