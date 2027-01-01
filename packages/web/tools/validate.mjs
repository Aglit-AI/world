// Data + core integrity check. Run: node tools/validate.mjs   (exit code 1 on any error)
import * as D from '../src/worlds/dwamptopia/content/data.js';
import * as core from '../src/core.js';
import '../src/worlds/dwamptopia/geography/lands/shape.js';   // the lands beyond the island: some camps stand there
const errs = [], warn = [];
const E = (m) => errs.push(m), W = (m) => warn.push(m);
const refOk = (ref) => { const { kind, id } = core.parseRef(ref); return kind === 'item' ? !!D.ITEMS[id] : kind === 'weapon' ? !!D.WEAPONS[id] : kind === 'relic' ? !!D.RELICS[id] : kind === 'recipe' ? !!D.RECIPES[id] : true; };
core.buildTerrain();
const H = core.heightAt;

// elements / reactions: every unordered pair has exactly one reaction
for (let i = 0; i < D.ELEMENT_IDS.length; i++) for (let j = i + 1; j < D.ELEMENT_IDS.length; j++) if (!core.reactionFor(D.ELEMENT_IDS[i], D.ELEMENT_IDS[j])) E('no reaction for ' + D.ELEMENT_IDS[i] + '+' + D.ELEMENT_IDS[j]);
for (const id in D.REACTIONS) for (const s of D.REACTIONS[id].statuses) if (!D.STATUSES[s.id]) E('reaction ' + id + ' unknown status ' + s.id);
for (const e of D.ELEMENT_IDS) { if (!D.STATUSES[D.ELEMENTS[e].heroStatus.id]) E('element heroStatus ' + e); for (const w of D.ELEMENTS[e].weakTo) if (!D.ELEMENTS[w]) E('weakTo ' + w); }
// heroes
for (const id of D.HERO_IDS) { const h = D.HEROES[id]; if (!D.WEAPONS[h.startWeapon] || D.WEAPONS[h.startWeapon].type !== h.weaponType) E('hero start weapon ' + id); if (!D.ELEMENTS[h.element]) E('hero element ' + id);
  for (const a of [...h.normal, h.charged, h.skill, h.ult]) { if (!(a.dur > 0) || a.cancel > a.dur) E('hero action timing ' + id + ' ' + a.anim); for (const hit of a.hits) { if (hit.t > a.cancel) E('hit after cancel window ' + id + ' ' + a.anim); if (hit.element !== 'none' && !D.ELEMENTS[hit.element]) E('hit element ' + id); } } }
// items / recipes / shops
for (const id in D.RECIPES) { const r = D.RECIPES[id]; if (!D.ITEMS[r.result[0]]) E('recipe result ' + id); for (const [i] of r.ingredients) if (!D.ITEMS[i]) E('recipe ingredient ' + id + ' ' + i); }
for (const id in D.SHOPS) { if (!D.NPCS[D.SHOPS[id].keeper]) E('shop keeper ' + id); for (const s of D.SHOPS[id].stock) if (!refOk(s.item)) E('shop item ' + id + ' ' + s.item); }
for (const t of D.WEAPON_UPGRADE.tiers) for (const [i] of t.items) if (!D.ITEMS[i]) E('weapon upgrade item ' + i);
for (const t of D.SKILL_UPGRADE) for (const [i] of t.items) if (!D.ITEMS[i]) E('skill upgrade item ' + i);
for (const k in D.LOOM.milestones) for (const [r] of D.LOOM.milestones[k]) if (!refOk(r)) E('loom milestone ' + r);
// enemies
const allDefs = Object.assign({}, D.ENEMIES, D.BOSSES);
for (const id in allDefs) { const d = allDefs[id]; if (d.id !== id) E('enemy id mismatch ' + id); if (d.element && !D.ELEMENTS[d.element]) E('enemy element ' + id);
  for (const dr of d.drops) if (!refOk(dr.id)) E('enemy drop ' + id + ' ' + dr.id);
  for (const a of d.attacks) { if (a.element !== 'none' && !D.ELEMENTS[a.element]) E('attack element ' + id + '.' + a.id); if (a.kind === 'summon') for (const ad of a.adds) if (!D.ENEMIES[ad.def]) E('summon def ' + ad.def); }
  if (d.phases) for (const p of d.phases) for (const an of p.attacks) if (!d.attacks.find((a) => a.id === an)) E('boss phase attack ' + id + '.' + an); }
// npcs + dialogues
const speakerOk = (s) => D.NPCS[s] || D.HEROES[s] || D.SPEAKERS[s];
const ACTIONS = new Set(['startQuest', 'flag', 'give', 'take', 'glint', 'starseeds', 'unlockHero', 'teach', 'healParty', 'openShop', 'openMenu', 'setTime']);
function checkActions(where, actions) { for (const a of actions || []) { if (!ACTIONS.has(a[0])) E(where + ' unknown action ' + a[0]); if (a[0] === 'startQuest' && !D.QUESTS[a[1]]) E(where + ' quest ' + a[1]); if (a[0] === 'give' && !refOk(a[1])) E(where + ' give ' + a[1]); if (a[0] === 'take' && !D.ITEMS[a[1]]) E(where + ' take ' + a[1]); if (a[0] === 'unlockHero' && !D.HEROES[a[1]]) E(where + ' hero ' + a[1]); if (a[0] === 'teach' && !D.RECIPES[a[1]]) E(where + ' recipe ' + a[1]); if (a[0] === 'openShop' && !D.SHOPS[a[1]]) E(where + ' shop ' + a[1]); } }
for (const id in D.DIALOGUES) { const d = D.DIALOGUES[id]; for (const [s, t] of d.lines) { if (!speakerOk(s)) E('dialogue ' + id + ' speaker ' + s); if (!t) E('dialogue ' + id + ' empty line'); } checkActions('dialogue ' + id, d.actions); if (d.next && !D.DIALOGUES[d.next]) E('dialogue next ' + id);
  for (const c of d.choices || []) { if (c.goto && !D.DIALOGUES[c.goto]) E('dialogue goto ' + id + ' ' + c.goto); checkActions('dialogue ' + id, c.actions); } }
for (const id in D.NPCS) { const n = D.NPCS[id]; for (const t of n.talk) if (!D.DIALOGUES[t.dialogue]) E('npc talk dialogue ' + id + ' ' + t.dialogue); if (n.shop && !D.SHOPS[n.shop]) E('npc shop ' + id); if (n.hero && !D.HEROES[n.hero]) E('npc hero ' + id); if (!n.hero && !n.model) E('npc model ' + id); if (H(n.x, n.z) < 0.3) E('npc underwater ' + id); }
// anime bodies: every named character (NPCS in data.js, or added later with NPCS.<id> = { … } anywhere in src) needs a FOLK entry in
// src/worlds/dwamptopia/settlements/villagers.js or its own registerVillager('<id>', …); otherwise the game shows the plain fallback figure (skills/character-design).
{ const fs = await import('node:fs'), path = await import('node:path'), url = await import('node:url'), root = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
  const files = [], walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith('.js')) files.push(p); } }; walk(path.join(root, 'src'));
  const vil = fs.readFileSync(path.join(root, 'src/worlds/dwamptopia/settlements/villagers.js'), 'utf8'), folk = (vil.match(/const FOLK = \{([\s\S]*?)\n\};/) || [])[1] || '', bodied = new Set();
  for (const m of folk.matchAll(/^\s{2}([a-z0-9_]+):\s*\{/gm)) bodied.add(m[1]);
  const named = new Map(); for (const id in D.NPCS) if (!D.NPCS[id].hero) named.set(id, 'src/worlds/dwamptopia/content/data.js');
  for (const f of files) { const s = fs.readFileSync(f, 'utf8'), rel = path.relative(root, f);
    for (const m of s.matchAll(/registerVillager\(\s*['"]([a-z0-9_]+)['"]/g)) bodied.add(m[1]);
    for (const m of s.matchAll(/\bNPCS\.([a-z0-9_]+)\s*=\s*\{([\s\S]{0,400})/g)) if (!/\bhero\s*:/.test(m[2].split(/\n\s*\};/)[0])) named.set(m[1], rel); }
  if (!bodied.size) E('anime bodies: could not read FOLK in src/worlds/dwamptopia/settlements/villagers.js');
  for (const [id, where] of named) if (!bodied.has(id)) E('npc ' + id + ' (' + where + ') has no anime body: add FOLK.' + id + ' in src/worlds/dwamptopia/settlements/villagers.js or registerVillager(\'' + id + '\', …)'); }
// quests
// Earth residents and their dialogues are registered only while in range.
// Build the same local dialogue graph without spawning visitors in Dwamptopia.
const { fieldTeam, fieldTalk } = await import('../src/worlds/earth/districts/tiputiniCrew.js');
const visitors = new Map(), offers = Object.create(null);
for (const person of fieldTeam) {
  const { id, field, name, east, south } = person;
  if (!id || !name || !Number.isFinite(east) || !Number.isFinite(south) ||
      D.NPCS[id] || visitors.has(id)) E('invalid field visitor ' + id);
  const def = { ...person, routine: {}, talk: [{ when: null, dialogue: id }] };
  fieldTalk(def, field, offers);
  visitors.set(id, def);
}
for (const [id, q] of Object.entries(D.QUESTS)) {
  if (!visitors.has(q.giver)) continue;
  const offer = offers[q.offer];
  if (!offer?.lines.some(([speaker, line]) => speaker === q.giver && line) ||
      !visitors.get(q.giver).talk.some(t => t.dialogue === q.offer) ||
      !offer.choices?.some(c => c.actions?.some(([action, target]) => action === 'startQuest' && target === id)))
    E('unreachable field quest ' + id);
}
const usedDialogues = new Set();
for (const id of D.QUEST_ORDER) if (!D.QUESTS[id]) E('QUEST_ORDER ' + id);
for (const id in D.QUESTS) { const q = D.QUESTS[id]; if (q.next && !D.QUESTS[q.next]) E('quest next ' + id); if (q.type === 'main' && id !== 'mq1' && !Object.values(D.QUESTS).some((o) => o.next === id)) E('main quest unreachable ' + id); if (!D.QUEST_ORDER.includes(id)) E('quest not in order ' + id); if (!D.NPCS[q.giver] && !visitors.has(q.giver)) E('quest giver ' + id); if (q.type === 'side' && !q.byItself && !D.DIALOGUES[q.offer] && !(visitors.has(q.giver) && offers[q.offer])) E('quest offer ' + id); if (q.offer) usedDialogues.add(q.offer);
  for (const [r] of q.rewards.items || []) if (!refOk(r)) E('quest reward ' + id + ' ' + r);
  q.steps.forEach((s, si) => { if (s.say) { if (!D.DIALOGUES[s.say]) E('quest say ' + id); usedDialogues.add(s.say); } checkActions('quest ' + id + ' step ' + si, s.onComplete);
    for (const o of s.objectives) { const w = 'quest ' + id + ' step ' + si + ' ' + o.type;
      if (o.type === 'talk') { if (!D.NPCS[o.npc]) E(w + ' npc'); if (!D.DIALOGUES[o.dialogue]) E(w + ' dialogue ' + o.dialogue); usedDialogues.add(o.dialogue); }
      else if (o.type === 'clearCamp') { if (!D.CAMP_MAP[o.camp]) E(w + ' camp ' + o.camp); }
      else if (o.type === 'activate') { if (!D.WAYPOINT_MAP[o.waypoint]) E(w + ' waypoint'); }
      else if (o.type === 'shrine') { if (!D.SHRINE_MAP[o.shrine]) E(w + ' shrine'); }
      else if (o.type === 'interact') { if (!D.QUEST_OBJECT_MAP[o.target]) E(w + ' target ' + o.target); }
      else if (o.type === 'boss') { if (!D.BOSSES[o.boss]) E(w + ' boss'); }
      else if (o.type === 'collect') { if (!D.ITEMS[o.item]) E(w + ' item'); }
      else if (o.type === 'cook') { if (o.recipe && !D.RECIPES[o.recipe]) E(w + ' recipe'); }
      else if (o.type === 'reach') { if (H(o.x, o.z) < 0) E(w + ' underwater'); }
      else if (!['clearCamps', 'kill', 'upgradeWeapon', 'shards', 'loom', 'chests', 'flag'].includes(o.type)) E(w + ' unknown objective type');
      if (['talk', 'reach', 'clearCamp', 'activate', 'shrine', 'interact', 'boss'].includes(o.type) && !core.objectiveMarker(o)) E(w + ' no marker');
    } }); }
for (const id in D.DIALOGUES) { const reach = usedDialogues.has(id) || Object.values(D.NPCS).some((n) => n.talk.some((t) => t.dialogue === id)) || Object.values(D.DIALOGUES).some((d) => d.next === id || (d.choices || []).some((c) => c.goto === id)); if (!reach) W('dialogue never referenced: ' + id); }
for (const c of D.COMMISSIONS.pool) if (c.objective.type === 'collect' && !D.ITEMS[c.objective.item]) E('commission item ' + c.id);
// chests (the star call table is gone: NO WISHES)
for (const t in D.CHEST_TIERS) { for (const e of D.CHEST_TIERS[t].table) if (!refOk(e.ref)) E('chest table ' + e.ref); for (const [r] of D.CHEST_TIERS[t].always) if (!refOk(r)) E('chest always ' + r); }
// placements
const seen = new Set();
const place = (kind, list, minH) => { for (const p of list) { if (seen.has(p.id)) E('duplicate id ' + p.id); seen.add(p.id); const h = H(p.x, p.z); if (h < minH) E(kind + ' ' + p.id + ' too low h=' + h.toFixed(2)); if (!core.inWorld(p.x, p.z, 20)) E(kind + ' out of world ' + p.id); } };
place('waypoint', D.WAYPOINTS, 0.5); place('shrine', D.SHRINES, 0.5); place('camp', D.CAMPS, 0.3); place('chest', D.CHESTS, 0.2); place('structure', D.STRUCTURES.filter((s) => s.kind !== 'jetty'), 0.2); place('questobj', D.QUEST_OBJECTS, 0.2);
for (const s of D.SHARDS) { if (seen.has(s.id)) E('dup shard'); seen.add(s.id); }
for (const c of D.CAMPS) { for (const s of c.spawns) if (!D.ENEMIES[s.def]) E('camp spawn ' + c.id + ' ' + s.def); if (!D.CHEST_MAP['ch_' + c.id]) E('camp chest missing ' + c.id); if (core.slopeAt(c.x, c.z) > 0.2) W('camp centre sloped ' + c.id); }
for (const c of D.CHESTS) { if (!D.CHEST_TIERS[c.tier]) E('chest tier ' + c.id); if (c.lock && c.lock.camp && !D.CAMP_MAP[c.lock.camp]) E('chest lock ' + c.id); if (c.lock && c.lock.shrine && !D.SHRINE_MAP[c.lock.shrine]) E('chest lock ' + c.id); if (c.lock && c.lock.boss && !D.BOSSES[c.lock.boss]) E('chest lock ' + c.id); }
for (const s of D.SHRINES) { if (s.type === 'trial') for (const w of s.waves) for (const e of w) if (!D.ENEMIES[e.def]) E('shrine wave def ' + e.def); if (s.type === 'element') for (const t of s.totems) if (!D.ELEMENTS[t.element]) E('shrine totem'); if (s.type === 'sequence' && s.order.length !== s.pillars) E('shrine order ' + s.id); }
if (D.WAYPOINTS.filter((w) => w.start).length !== 1) E('exactly one start waypoint expected');
for (const g of D.GATHER) if (!D.ITEMS[g.item] || !D.BIOMES[g.biome]) E('gather rule ' + g.item);
const nodes = core.gatherNodes(); const per = {}; for (const n of nodes) per[n.item] = (per[n.item] || 0) + 1;
for (const g of D.GATHER) if ((per[g.item] || 0) < 3) E('too few gather nodes for ' + g.item);
// terrain sanity
if (Math.abs(H(D.VILLAGE.x, D.VILLAGE.z) - D.VILLAGE.groundY) > 0.01) E('village height');
if (Math.abs(H(D.TEMPLE.x, D.TEMPLE.z) - D.TEMPLE.plateauH) > 0.01) E('temple height');
for (const b of D.VILLAGE.buildings) if (Math.abs(H(b.x, b.z) - D.VILLAGE.groundY) > 0.6) E('building not on flat ground ' + b.id + ' h=' + H(b.x, b.z).toFixed(2));
for (const k in D.VILLAGE.props) if (Math.abs(H(D.VILLAGE.props[k].x, D.VILLAGE.props[k].z) - D.VILLAGE.groundY) > 0.2) E('village prop height ' + k);
{ const cw = D.TEMPLE.causeway; let maxS = 0; for (let z = cw.z0; z >= cw.z1; z -= 1.5) maxS = Math.max(maxS, Math.atan(Math.abs(H(cw.x0, z - 0.75) - H(cw.x0, z + 0.75)) / 1.5)); if (maxS > core.C.MAX_WALK_SLOPE - 0.15) E('causeway too steep ' + maxS.toFixed(2)); }
// new game + rules + save round trip
core.newGame();
const st = core.heroStats('sorrel'); if (!(st.maxHp > 0 && st.atk > 0)) E('heroStats');
core.unlockHero('niv'); core.grantPartyXp(5000); if (core.G.party.heroes.sorrel.xp || core.G.party.heroes.sorrel.level !== 1) E('xp must not raise heroes (GEAR.md: no levels)');
if (core.G.world.gear !== 1) E('new game must be marked gear format');
core.grant('weapon:dawnsplitter', 1, 'test'); core.grant('glowcap', 3, 'test'); core.G.quests.flags.windkite = true; core.G.world.waypoints.wl_meadow = true;
// A story unlock does not switch the playable character or their chosen appearance.
core.G.world.shape = { s: 'npc_rachel' };
const snap = core.serialize(); const json = JSON.stringify(snap);
core.newGame(); if (!core.applySave(JSON.parse(json))) E('applySave failed');
const { members, active, heroes } = core.G.party;
if (members.length !== 1 || active !== 0 || members[0] !== 'sorrel' || core.G.player.heroId !== 'sorrel') E('save changed the selected hero');
if (!heroes.niv.unlocked) E('save lost the Niv unlock');
if (core.G.world.shape?.s !== 'npc_rachel') E('save lost Rachel’s appearance');
if (core.itemCount('glowcap') !== 3 || !core.G.quests.flags.windkite || !core.G.world.waypoints.wl_meadow) E('save round trip lost data');
if (core.applySave({ junk: true })) E('applySave accepted junk');
if (core.questState('mq1') !== 'available' || core.questState('mq2') !== 'locked') E('questState');
const es = core.enemyStats(D.ENEMIES.gloomkin_scrapper, 10); if (!(es.maxHp > 150)) E('enemyStats');
if (core.raycastTerrain(0, 300, 0, 0, -1, 0, 500) < 0) E('raycast down should hit');
if (core.shieldMult('volt', 'tide') !== 2.2 || core.shieldMult('tide', 'tide') !== 0.25 || core.shieldMult('none', 'tide') !== 0.5 || core.shieldMult('ember', 'tide') !== 1) E('shieldMult');
if (!(core.cooldownOf('sorrel', 'skill') > 0) || core.ultCost('niv') !== 70) E('cooldown helpers');
{ const i = core.createIntent(); i.jump = true; i.menu = 'map'; core.clearIntentEdges(i); if (i.jump || i.menu) E('clearIntentEdges'); }
{ const pool = core.makePool(() => ({ v: 0 })); const a1 = pool.get(), a2 = pool.get(); pool.release(a1); if (pool.active.length !== 1 || pool.active[0] !== a2 || pool.get() !== a1) E('pool'); }
{ let n = 0; const un = core.on('t:x', () => n++); core.emit('t:x'); un(); core.emit('t:x'); if (n !== 1) E('bus'); }
if (!core.inArc(0, 0, 0, 3, 2, 0, 2) || core.inArc(0, 0, 0, 3, 2, 0, -2) || !core.inLine(0, 0, Math.PI / 2, 5, 2, 4, 0.5) || core.inLine(0, 0, Math.PI / 2, 5, 2, -1, 0)) E('shape tests');

console.log('gather nodes', nodes.length, JSON.stringify(per));
console.log('hero L1 sorrel', JSON.stringify(core.heroStats('sorrel')));
for (const w of warn) console.log('warn:', w);
if (errs.length) { for (const e of errs) console.error('ERROR:', e); process.exit(1); }
console.log('OK - data and core are consistent (' + Object.keys(D.DIALOGUES).length + ' dialogues, ' + Object.keys(D.QUESTS).length + ' quests, ' + Object.keys(allDefs).length + ' enemy defs, ' + D.CAMPS.length + ' camps, ' + D.CHESTS.length + ' chests, ' + D.SHARDS.length + ' shards)');
