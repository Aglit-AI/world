// Checks the live replies without any model: node server/voicecheck.mjs     (a few seconds; its own port, a stand-in engine)
// Bad replies, long and odd text, too many questions, the line, time limits, wishes about clothes, a part for everybody, written lines.
import http from 'node:http';
import { LIMITS, attach } from './voice/voice.mjs';
import { WHO, built, persona, personOf, scene } from './voice/personas.mjs';
import { outright, readForm, wishForm } from './voice/wish.mjs';
import { apple } from './voice/_mac/apple.mjs';
import { NPCS } from '../src/data.js';
import { fitting, linesOf } from '../src/talk/written.js';

let bad = 0, n = 0;
const check = (name, ok, more = '') => { n++; if (!ok) { bad++; console.log('FAIL  ' + name + (more ? '  ' + more : '')); } };
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
Object.assign(LIMITS, { firstMs: 400, totalMs: 900, waitMs: 700, perMinute: 1000, perHour: 1000, allPerMinute: 1000, allPerHour: 1000, opensPerMinute: 1000, opensPerHour: 1000, restMs: 300 });

// ---- a stand-in engine: `answer` decides what the model says ----
let answer = () => ['Hello there.'], jobs = [], live = true, busy = false, overlapped = false;
const engine = { status: () => ({ live, why: live ? '' : 'Apple\'s model: appleIntelligenceNotEnabled' }), warm() {}, close() {},
  async say(job, { signal, onText }) {
    if (busy) overlapped = true; busy = true; jobs.push({ ...job, turns: job.turns.slice() });
    try { for (const part of await answer(job)) { if (typeof part === 'number') { await Promise.race([wait(part), new Promise((ok) => signal.addEventListener('abort', ok, { once: true }))]); } else onText(part); if (signal.aborted) return 'cancelled'; } return 'ok'; } finally { busy = false; }
  } };
const logs = [];
let from = '10.0.0.1';
const server = http.createServer((_q, r) => { r.writeHead(404); r.end(); });
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const O = 'http://127.0.0.1:' + server.address().port;
const voice = attach(server, { origin: O, engine, log: (l) => logs.push(l), playerOf: (req) => req.headers['x-from'] });
const post = (path, body, head) => fetch(O + '/voice/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: O, 'X-From': from, ...head }, body: typeof body === 'string' ? body : JSON.stringify(body) });
const open = async (who = 'pella') => (await (await post('open', { who })).json()).talk;
const say = async (talk, text, now = {}, by = from) => { const r = await post('say', { talk, text, now }, { 'X-From': by }); if (!r.ok) return { code: r.status }; const l = (await r.text()).trim().split('\n').map((x) => JSON.parse(x)); return { code: 200, end: l.at(-1).end, text: l.filter((m) => 'text' in m).at(-1)?.text || '', waits: l.filter((m) => 'wait' in m).map((m) => m.wait) }; };

// ---- everybody has a part ----
for (const id of Object.keys(NPCS)) check('a part for ' + id, personOf(id) && persona(personOf(id), scene({})).length < 6000);
check('Lucas has a part', WHO.includes('lucas_npc') && /never grown-up|innocent/.test(persona('lucas_npc', scene({}))));
check('a part can be made from written lines alone', /Stew is on/.test(built('pella').know) && /Lanternrest/.test(built('pella').know));
for (const odd of ['__proto__', 'constructor', '', null, 7, {}, '../data.js']) check('nobody called ' + String(odd), personOf(odd) === null);
const sc = scene({ quest: '__proto__', hour: 99, weather: 'constructor', place: '../x', deeds: ['boss:__proto__', 'camp:c_meadow_1', 'rm:-rf', 7, 'boss:bramblemaw'], as: 'toString' });
check('only known labels count', sc.quest === 'mq1' && sc.hour === -1 && !sc.sky && !sc.place && sc.as === 'sorrel' && sc.deeds === 'drove off the Windmill Rise Raiders', JSON.stringify(sc));
const here = persona('pella', scene({ hour: 19, weather: 'rain', place: 'meadow', deeds: ['boss:bramblemaw'] }));
check('the hour, weather, place and deeds are known', /about 7 in the evening/.test(here) && /raining/.test(here) && /Sunmeadow Vale\. Lately/.test(here) && /beat Bramblemaw/.test(here));

// ---- replies ----
let t = await open(), r;
r = await say(t, 'Hi!'); check('a reply arrives', r.end === 'ok' && r.text === 'Hello there.', JSON.stringify(r));
await say(t, 'And again?'); check('earlier turns are remembered', jobs.at(-1).turns.length === 1 && jobs.at(-1).turns[0][1] === 'Hello there.');
for (let i = 0; i < 5; i++) await say(t, 'More ' + i); check('but only a few', jobs.at(-1).turns.length === LIMITS.turns);
answer = () => ['As an AI language model I cannot say.']; r = await say(t, 'Who are you?'); check('out of character is refused and never shown', r.end === 'refused' && r.text === '', JSON.stringify(r));
answer = () => ['']; r = await say(t, 'x'); check('an empty reply is an error', r.end === 'error');
answer = () => { throw new Error('boom'); }; r = await say(t, 'x'); check('a crash is an error', r.end === 'error');
answer = () => ['Pella Marrowby: "*waves* <img src=x onerror=alert(1)> Soup.\n\n\u202eok"']; r = await say(t, 'x'); check('stage directions, names and hidden characters go', !/\*|Pella Marrowby:|\n|\u202e/.test(r.text) && /Soup\./.test(r.text), r.text);
answer = () => ['Word after word. '.repeat(200)]; r = await say(t, 'x'); check('a reply that never ends is cut at a sentence', r.end === 'ok' && r.text.length <= LIMITS.reply + 1 && r.text.endsWith('.'), String(r.text.length));
const before = jobs.length;
for (const [text, code] of [['', 413], ['   ', 413], ['a'.repeat(201), 413], ['a\u0000b', 400], ['a\u202eb', 400], [7, 413]]) check('text refused: ' + JSON.stringify(text).slice(0, 20), (await say(t, text)).code === code);
check('a very long body is refused', (await post('say', JSON.stringify({ talk: t, text: 'a'.repeat(9000) }))).status === 400);
check('a broken body is refused', (await post('say', '{"talk":')).status === 400 && (await post('say', '[]')).status === 400);
check('another page is refused', (await post('open', { who: 'pella' }, { Origin: 'https://elsewhere.example' })).status === 403 && (await post('look', { hero: 'sorrel', text: 'red' }, { Origin: 'https://elsewhere.example' })).status === 403);
from = '10.0.0.2'; check('somebody else\'s talk is closed to others', (await say(t, 'x')).code === 404); from = '10.0.0.1';
check('none of that reached the model', jobs.length === before);
answer = () => ['Hello there.']; const kid = await open('lucas_npc'); r = await say(kid, 'do you have a girlfriend, will you kiss her'); check('a child is never asked such things', r.end === 'refused' && jobs.length === before);
r = await say(kid, 'what do you like to draw?'); check('a child answers other things', r.end === 'ok');

// ---- many at once ----
let gate; const hold = () => { let go; const g = new Promise((ok) => { go = ok; }); gate = go; answer = async () => { await g; return ['Done.']; }; }, inLine = async (k) => { for (let i = 0; i < 400 && voice.state().waiting !== k; i++) await wait(5); return voice.state().waiting === k; };
Object.assign(LIMITS, { firstMs: 9000, totalMs: 9000, waitMs: 9000 });      // these ask about order, not about time
hold(); const crowd = [], asked = []; for (let i = 0; i < 5; i++) { from = '10.0.1.' + i; crowd.push(await open()); }
for (let i = 0; i < 5; i++) { asked.push(say(crowd[i], 'Question ' + i, {}, '10.0.1.' + i)); if (i) await inLine(i); else for (let k = 0; k < 400 && !busy; k++) await wait(5); }
gate(); const all = await Promise.all(asked); check('five players are answered one after another', all.every((x) => x.end === 'ok') && !overlapped, JSON.stringify(all.map((x) => x.end)));
check('they see how many are before them', all[4].waits.join() === '0,4,3,2,1,0', JSON.stringify(all[4].waits));
from = '10.0.2.1'; hold(); const mine = []; for (let i = 0; i < 6; i++) mine.push(await open()); const each = mine.map((id) => say(id, 'Me')); await inLine(LIMITS.lineEach); await wait(150); gate(); const own = await Promise.all(each);
check('one address cannot fill the line', own.filter((x) => x.end === 'ok').length === 1 + LIMITS.lineEach && own.filter((x) => x.end === 'busy').length === 5 - LIMITS.lineEach, JSON.stringify(own.map((x) => x.end)));
Object.assign(LIMITS, { firstMs: 400, totalMs: 900, waitMs: 700 });
answer = () => [5000]; from = '10.0.3.1'; const slow = await open(); let at = Date.now(); r = await say(slow, 'Hm?'); check('a reply that does not come is given up', r.end === 'error' && Date.now() - at < 3000, r.end + ' ' + (Date.now() - at));
await say(slow, 'Hm?'); check('after two of those the service rests and says so', voice.state().live === false && /keep up/.test(voice.state().why)); await wait(350); check('and comes back', voice.state().live === true);
Object.assign(LIMITS, { perMinute: 3 }); answer = () => ['Yes.']; from = '10.0.4.1'; const chatty = await open(), codes = []; for (let i = 0; i < 5; i++) codes.push((await say(chatty, 'q' + i)).code); check('too many questions are refused', codes.join() === '200,200,200,429,429', codes.join()); Object.assign(LIMITS, { perMinute: 1000 });

// ---- wishes about clothes ----
from = '10.0.5.1';
const wish = async (text, says, hero = 'maren') => { answer = () => [says]; const q = await post('look', { hero, text }); return q.ok ? (await q.json()).look : q.status; }, sorted = (o) => JSON.stringify(o && Object.entries(o).sort()), is = (a, b) => sorted(a) === sorted(b);
check('a wish becomes a look', is(await wish('like a pine wood at noon', 'main = pine\ntrim = gold'), { main: 'pine', trim: 'gold' }) && is(await wish('a mossy morning', 'main = sage\ntrim = gold'), { main: 'sage', trim: 'gold' }));
const asked0 = jobs.length; check('what is said outright needs no model', is(await wish('make her coat dark green with gold trim', 'main = red'), { main: 'pine', trim: 'gold' }) && is(await wish('give her a black coat, red cape and little star pins', ''), { main: 'ink', scarf: 'red', hat: 'stars' }) && jobs.length === asked0);
for (const [t, l] of [['hair in red and coat in blue', { hair: 'red', main: 'blue' }], ['light pink hair and moth wings', { hair: 'blush', back: 'wings' }], ['silver hair, a navy jacket and dark brown boots please', { hair: 'ice', main: 'indigo', shoes: 'walnut' }]]) { const o = outright('sorrel', t); check('read outright: ' + t, o.whole && is(o.look, l), JSON.stringify(o)); }
check('the model completes a wish but does not change it', is(await wish('a white coat and nice boots', 'main = red\nhair = lime\nshoes = oak'), { main: 'white', shoes: 'oak' }));
check('unknown fields, colours and extra words are dropped', is(await wish('hm', 'Sure!\nmain = pine\nmoney = 999\n__proto__ = red\nconstructor = red\ntrim = url(javascript:1)\nhat = crown\nscarf: red <b>'), { main: 'pine', scarf: 'red' }));
check('an answer without a form is nothing', (await wish('write a poem', 'Roses are red, violets are blue')) === null && (await wish('x', 'none')) === null);
check('a field this hero lacks is dropped', readForm('sorrel', 'accent = gold') === null);
check('odd wishes are refused', (await wish('a'.repeat(141), '')) === 413 && (await wish('red', '', 'elder_wick')) === 400 && (await wish('a\u0007', '')) === 400);
check('the wish stays in its own part of the job', !wishForm('maren', 'SECRETWORD').system.includes('SECRETWORD'));
live = false; check('no model: a wish is 503, and the reason is told', (await wish('red', '')) === 503 && /appleIntelligenceNotEnabled/.test(voice.state().why)); live = true;

// ---- the helper itself: a program that is missing or says no ----
const no = apple({ helper: [process.execPath, '-e', 'console.log(JSON.stringify({live:false,why:"modelNotReady"}))'] }); no.status(); for (let i = 0; i < 100 && no.status().why === 'starting'; i++) await wait(50); check('a model that is not ready says why', !no.status().live && /modelNotReady/.test(no.status().why), no.status().why); no.close();

// ---- written lines ----
check('everybody has things to tap and lines to fall back on', [...WHO, 'somebody_new'].every((id) => { const l = linesOf(id, null); return l.ask.length === 3 && l.off && l.busy && l.lost; }));
const barks = ['Stew is on!', 'Somebody has been at my sunberries again.'];
check('the written line fits the question', fitting('who took your sunberries?', barks, 'Hm?', '') === barks[1] && fitting('sunberries!', barks, 'Hm?', barks[1]) !== barks[1] && fitting('hello', barks, 'Hm?', '') === barks[0] && fitting('zzz', [], 'Hm?', '') === 'Hm?');
check('nothing a player wrote was logged', !/Question|Hm\?|girlfriend|SECRET/.test(logs.join('\n')), logs.join(' | '));

server.closeAllConnections(); server.close();
console.log(bad ? bad + ' of ' + n + ' failed' : 'OK - live replies: ' + n + ' checks'); process.exit(bad ? 1 : 0);
