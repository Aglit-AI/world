// =============================================================================
// Aglitica: earth/plots.js — whole lands that another folder shapes and brings along: a box of the map with its own ground, shore, gate and
// places. Browser and server read this, so it is plain data and pure functions. How to make one: WORLD.md, "Plots".
// A land joins the world with two lines here: its import, and its name in the list. Until then the fog stands over its box.
// =============================================================================
import { QUILLRISE } from './quillrise/plot.js';
// The central courts and approaches are flat so the shared solver, boss fights
// and vehicles agree. Only the outlying ridge and the coast vary by realm.
const specs = [
  ['volcano','Volcano Island',-4300,-700,'Cinder Court','Follow the molten channels beneath the smoking caldera.',
    ['#9d564c','#482d48'],['#ffaf51','#c63c31'],['#573649','#2f2443']],
  ['underwater','Underwater World',-3400,-290,'Pearl Sanctuary','An air pocket beneath the reef. Look up for the tide.',
    ['#51b9b7','#194d79'],['#f8e29d','#568e98'],['#427e96','#222e59']],
  ['space','Space World',-4200,300,'Moonfall Basin','Walk between craters under the rings of a giant planet.',
    ['#b1abc7','#514c84'],['#abfffa','#598acf'],['#766e9f','#343564']],
  ['skyisland','Sky Island',-5000,1300,'Cloud Harp','Walk the cloud bank from High Meadow to the five golden harps.',
    ['#fffafa','#b6ccec'],['#ffe8a2','#efa777'],['#d0defb','#938bcb']],
  ['hell','Hell World',-5020,-1580,'The Last Crossing','Follow the lanterns to the Ferryman beneath the eclipsed sun.',
    ['#642f48','#291631'],['#ffb44e','#d63d32'],['#351831','#1a0b24']],
  ['galaxy','Galaxy Mecha World',-3400,1080,'The Last Hangar','A court of sleeping machines at the far end of the galaxy.',
    ['#494265','#221b46'],['#83ffeb','#2088ad'],['#645388','#27244c']],
];
// The five gates double as market squares. Keep all of this on the
// shared terrain side so riders and remote players stand at the same height.
const villages = {
  volcano: ['Glassworks', 'emberroot', 'comb', 'forge'],
  underwater: ['Bubble Bay', 'fen_lotus', 'teal', 'pearl'],
  space: ['Orbit Station', 'skyiron_ore', 'paint2', 'orrery'],
  skyisland: ['High Meadow', 'purple_iris', 'leafA', 'mill'],
  hell: ['Ash Quay','emberroot','paint','brazier'],
  galaxy: ['Relay Nine', 'gleam_dust', 'bark', 'relay'],
};
function realm([id,name,x,z,arena,line,ground,path,cliff]) {
  const [town,gift,roof,landmark] = villages[id];
  const village = { id:'port_'+id, name:town, kind:'town', subtitle:name, u:0, v:116, r:26, gift };
  function height(u,v) {
    const r=Math.hypot(u,v);
    const edgeOfSquare = Math.max(0,Math.min(1,(Math.hypot(u,v-village.v)-23)/15));
    if (id==='skyisland') {
      if (r<68) return 138;
      const edge = 166+8*Math.sin(Math.atan2(v,u)*6);
      const spurs = Math.max(0,Math.min(1,(r-68)/34,(edge-r)/35,(Math.abs(u)-16)/17));
      return Math.max(-16,138+edgeOfSquare*spurs*(12+9*Math.cos(u*0.09+v*0.05))-Math.max(0,r-edge)*4);
    }
    if (r<68) return 12;
    if (r>228) return -16;
    const a=Math.atan2(v,u), shore=196+10*Math.sin(a*5)+6*Math.cos(a*9);
    const approach=Math.max(0,Math.min(1,(Math.abs(u)-12)/32));
    const ridge=Math.max(0,Math.min(1,(r-68)/45,(175-r)/42))*approach;
    let relief=6+5*Math.sin(a*8)+3*Math.sin(u*0.12+v*0.05);
    if (id==='volcano') relief=24+8*Math.cos(a*8)+40*Math.max(0,-Math.sin(a));
    if (id==='space') relief=-3+5*Math.cos(u*0.08)*Math.cos(v*0.11);
    if (id==='hell') relief=13+14*Math.abs(Math.sin(a*7))+8*Math.cos(r*.17);
    if (id==='galaxy') relief=3*Math.floor(relief/4);
    return Math.max(-16,12+edgeOfSquare*ridge*relief-Math.max(0,r-shore+24)*0.58);
  }
  return {
    id,name,x,z,line,height,u0:-232,u1:232,v0:-232,v1:232,
    gate:{ name:town,u:village.u,v:village.v,yaw:Math.PI },
    market:{ roof,landmark },
    places:[village,{id:id+'_arena',name:arena,kind:'mark',subtitle:line,u:0,v:0,r:60}],
    paths:[[[0,128],[0,0]],[[-14,116],[14,116]]],
    look:{ground,path,cliff,leaf:path,tip:path,sand:ground,dirt:cliff,patch:cliff,lawn:0,tiles:id==='galaxy'?1:0,far:ground},
    load:async()=> (await import('./realms.js')).createRealm(),
  };
}
const LIST = [QUILLRISE,...specs.map(realm)];

export const PLOTS = LIST;
const PAD = 60, CALM = 70;                         // clear sea round the box; wild ground sinks away this far outside it
/** Clear sea round a plot, and the strait that joins it to the rest, if it has one. */
export const boxesOf = (p) => [{ x0: p.x + p.u0 - PAD, z0: p.z + p.v0 - PAD, x1: p.x + p.u1 + PAD, z1: p.z + p.v1 + PAD }, ...(p.strait ? [p.strait] : [])];
/** Metres outside the plot's box, 0 inside. */
function off(p, x, z) { const u = x - p.x, v = z - p.z; if (u<p.u0-CALM || u>p.u1+CALM || v<p.v0-CALM || v>p.v1+CALM) return CALM; const a = Math.max(p.u0 - u, 0, u - p.u1), b = Math.max(p.v0 - v, 0, v - p.v1); return a || b ? Math.sqrt(a * a + b * b) : 0; }
const clean = (y) => (y > -16 ? (y < 400 ? y : 400) : -16);      // a number that is none counts as deep sea
/** The ground at a spot, given the wild ground there: inside a box the plot alone decides, and round it the wild ground sinks into the sea. */
export function lay(x, z, wild) {
  for (const p of PLOTS) { const d = off(p, x, z); if (d === 0) return clean(p.height(x - p.x, z - p.z)); if (d < CALM) { const t = d / CALM; return -16 + (wild + 16) * t * t * (3 - 2 * t); } }
  return wild;
}
/** Which plot's land lies here: { p, d: metres inside the shore, about }, or null when no plot has a say. */
export function plotAt(x, z) {
  for (const p of PLOTS) { const d = off(p, x, z); if (d < CALM) return { p, d: d > 0 ? -60 : Math.max(-60, Math.min(300, clean(p.height(x - p.x, z - p.z)) * 3)) }; }
  return null;
}
export const plotLands = () => Object.fromEntries(PLOTS.map((p) => [p.id, { name: p.name, coasts: [], dx: 0, dz: 0, open: true, line: p.line }]));
export const plotLooks = () => Object.fromEntries(PLOTS.filter((p) => p.look).map((p) => [p.id, p.look]));
export const plotPlaces = () => PLOTS.flatMap((p) => p.places.map(({ u, v, ...q }) => ({ ...q, land: p.id, x: p.x + u, z: p.z + v })));
export const plotPaths = () => PLOTS.flatMap((p) => p.paths.map((l) => l.map(([u, v]) => [p.x + u, p.z + v])));
