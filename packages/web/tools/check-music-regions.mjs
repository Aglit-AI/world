// Run with node tools/check-music-regions.mjs. No network, device position or audio.
import assert from 'node:assert/strict';
import { projection } from '../src/worlds/earth/geography/projection.js';
import { regionAt, regionTracker } from '../src/audio/musicRegions.js';

const stops = [
  [37.759, -122.415, 'papel-de-sol'],
  [37.782, -122.399, 'wheatpaste-waltz'],
  [40.7308, -73.9973, 'margins-in-blue'],
  [30.25, 120.14, 'ink-on-water'],
  [35.65925, 139.7006, 'last-train-in-peach'],
  [37.8199, -122.4783, 'slow-breakers'],
];
for (const [lat, lon, stem] of stops) assert.equal(regionAt(lat, lon), stem);
assert.equal(regionAt(35.6812,139.7671), 'last-train-in-peach');
assert.equal(regionAt(37.7698,-122.385), 'signal-bloom'); // OpenAI district
assert.equal(regionAt(37.764,-122.383), null); // Beyond the campus
assert.equal(regionAt(37.79755,-122.4065), 'margins-in-blue');
assert.equal(regionAt(37.7941,-122.4078), 'kite-thread');
assert.equal(regionAt(0,0,{name:'Chinatown'}), null);
assert.equal(regionAt(37.872,-122.258), 'where-the-ferns-open');
assert.equal(regionAt(37.78857,-122.39625), 'signal-bloom');
assert.equal(regionAt(37.875674,-122.258724), 'signal-bloom');
assert.equal(regionAt(37.768722,-122.389464), 'signal-bloom');
assert.equal(regionAt(undefined,0), null);
const walk = regionTracker();
const cross = (lat, now) => walk({lat,lon:-122.415}, now);
assert.equal(cross(37.76899,0), stops[0][2]);
assert.equal(cross(37.76899,1.3), stops[0][2]);
for (let i=0; i<20; i++) assert.equal(cross(37.769 + (i%2 ? -1 : 1)*.00001,2+i*.2), stops[0][2]);
assert.equal(cross(37.76901,6), stops[0][2]);
assert.equal(cross(37.76901,17), stops[0][2]);
console.log('PASS  Walking, boundary jitter, Shibuya, Mission Bay, Berkeley');

const media = [], ramps = [];
class Media {
  constructor(src) {
    this.src = src;
    this.paused = true;
    this.currentTime = 0;
    if (!src) media.push(this);
  }
  addEventListener(type, fn) { if (type === 'canplay') queueMicrotask(fn); }
  play() {
    if (this.blocked) return Promise.reject(new Error('play denied'));
    this.paused = false;
    return Promise.resolve();
  }
  pause() { this.paused = true; }
  removeAttribute() { this.src = ''; }
  load() {}
}
Object.assign(globalThis, {
  location: new URL('http://localhost'), document: {hidden:false}, addEventListener() {},
  Audio: Media, fetch: async () => ({ok:true, arrayBuffer:async () => new ArrayBuffer(0)}),
});
const timeout = globalThis.setTimeout;
globalThis.setTimeout = (...args) => timeout(...args).unref();
const { G, emit } = await import('../src/core.js');
const { song, songState, hush } = await import('../src/audio/song.js');
const node = () => ({connect(){},disconnect(){}});
const ac = {sampleRate:96000,createMediaElementSource:node,createGain:()=>({
  ...node(),gain:{cancelScheduledValues(){},setTargetAtTime(value,now,tc){ramps.push([value,now,tc]);}},
})};
const frame = projection();
G.sys.real = {surveyPoint() {
  const [lat,lon] = frame.coords(0,0);
  return {lat,lon};
}};
let now = 0;
const tick = (cue='meadow', dt=.1) => {
  song(ac,{},cue,now+=dt);
  return songState().playing;
};
const settle = () => new Promise(resolve => setImmediate(resolve));
const travel = i => frame.center(...stops[i].slice(0,2));
const path = i => 'regions/' + stops[i][2];
const main = 'regions/where-the-ferns-open';
travel(0);
tick('title');
assert.ok(media[0].src.endsWith('/'+main+'.m4a'));
media[0].oncanplay();
tick('title');
await settle();
// Track subsequent requests separately from the shared title/nature element.
const title = media.shift();
assert.ok(title.loop);
assert.equal(tick('title',2),main);
assert.equal(media.length,0);
frame.center(37.90,-122.25); // Nature, outside the new campus circles.
tick();
await settle();
assert.equal(songState().tracks.fight, undefined);
travel(0);
assert.equal(tick(),main);
const late = media[0].oncanplay;
travel(1);
assert.equal(tick(),main);
assert.equal(media[0].src,'');
late();
assert.equal(tick(),main);
assert.equal(media.length,2);
assert.equal(media[1].src.endsWith('/assets/music/'+path(1)+'.m4a'),true);
media[1].oncanplay();
media[1].blocked = true;
assert.equal(tick(),main);
await settle();
assert.equal(tick(),main);
media[1].blocked = false;
assert.equal(tick('meadow',1.1),main);
await settle();
assert.equal(tick(),path(1));
assert.equal(ramps.at(-1)[0],.5);
console.log('PASS  Title, active-only request, teleport, stale callback, crossfade');
travel(2);
assert.equal(tick(),path(1));
media.at(-1).onerror();
assert.equal(tick(),path(1));
tick();
assert.equal(media.length,3);
tick('meadow',21);
assert.equal(media.length,4);
media.at(-1).oncanplay();
tick();
await settle();
assert.equal(tick(),path(2));
assert.deepEqual(ramps.slice(-2).map(r=>r[0]),[0,.5]);
for (const i of [3,4,5,0,1]) {
  travel(i);
  tick();
  assert.ok(media.at(-1).src.endsWith('/assets/music/'+path(i)+'.m4a'));
  media.at(-1).oncanplay();
  tick();
  await settle();
  assert.equal(tick(),path(i));
  assert.ok(media.filter(m=>m.src).length<=3);
}
console.log('PASS  Six filenames, error fallback, retry, three-entry cap');
document.hidden=true;
hush(true);
assert.equal(tick(),path(1));
assert.ok(media.every(m=>m.paused));
document.hidden=false;
hush(false);
assert.equal(media.at(-1).paused,false);
tick('fight');
media.at(-1).oncanplay();
tick('fight');
await settle();
assert.equal(tick('fight'),'fight');
assert.equal(tick(),'fight');
tick('meadow',4);
await settle();
assert.equal(tick(),path(1));
emit('hunt:start');
tick('fight');
media.at(-1).oncanplay();
tick('fight');
await settle();
assert.equal(tick('fight'),'boss');
emit('hunt:end');
assert.equal(tick('boss'),'boss');
tick('meadow',4);
await settle();
assert.equal(tick(),path(1));
emit('music:boss',{id:'bellmother',phase:1});
assert.equal(tick(),null);
emit('music:boss',{id:'bellmother',phase:0});
assert.equal(tick(),path(1));
assert.equal(tick(false),null);
assert.equal(tick('title'),null);
media.at(-1).oncanplay();
tick('title');
await settle();
assert.equal(tick('title'),main);
G.sys.real=null;
assert.equal(tick(),main);
console.log('PASS  Hide/resume, fight hold, hunt, boss, Bell Mother, mute, exit');
