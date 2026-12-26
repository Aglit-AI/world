// Fishing data: the waters and the fish that live in them. Pure data, no three.js or DOM.
//
// water: 'lake' | 'sea' | 'fen' | 'stream' | 'hot' | 'ice'
// hours: [from, to] on the 0-24 clock (wraps past midnight when from > to); null = any hour
// weather: list of G.env.weather ids the fish needs; null = any weather
// pull: how hard it fights (1 easy .. 5 very hard). size: [min, max] in centimetres.

export const WATERS = {
  lake:   { name: 'Still lake and meadow shore' },
  sea:    { name: 'Deep sea, far out' },
  fen:    { name: 'Fen water' },
  stream: { name: 'Highland water' },
  hot:    { name: 'Warm ashland shallows' },
  ice:    { name: 'Frozen peak shallows' },
};

export const FISH = [
  { id:'fish_crayfish',name:'Crayfish',water:['stream','lake','fen'],hours:null,weather:null,rarity:2,pull:2,size:[6,18],price:48,
    note:'A freshwater crustacean. Set a hoop net or cast a line near the bank.' },
  // lake
  { id: 'fish_glassback', name: 'Glassback Perch', water: ['lake'], hours: [7, 18], weather: null, rarity: 2, pull: 2, size: [18, 34], price: 60,
    note: 'You can see what it had for breakfast. Mostly smaller perch.' },
  { id: 'fish_moonbelly', name: 'Moonbelly Carp', water: ['lake'], hours: [20, 5], weather: null, rarity: 3, pull: 3, size: [40, 80], price: 140,
    note: 'Its pale belly glows when it is full, which is always.' },
  { id: 'fish_lanternfin', name: 'Lanternfin', water: ['lake', 'fen'], hours: [18, 6], weather: ['mist'], rarity: 4, pull: 3, size: [22, 40], price: 320,
    note: 'Swims up only in the Glowmist and lights its own way home.' },
  { id: 'fish_mirrorminnow', name: 'Mirror Minnow', water: ['lake', 'stream'], hours: null, weather: null, rarity: 1, pull: 1, size: [6, 12], price: 18,
    note: 'Bites anything, including its own reflection.' },
  // sea
  { id: 'fish_combray', name: 'Combray', water: ['sea'], hours: null, weather: null, rarity: 1, pull: 2, size: [30, 60], price: 34,
    note: 'Flat, grey and sure of itself. Tastes better than it looks.' },
  { id: 'fish_tidewhistle', name: 'Tidewhistle', water: ['sea'], hours: null, weather: ['rain', 'storm'], rarity: 3, pull: 3, size: [35, 70], price: 170,
    note: 'Whistles through its gills when the rain starts. Sailors whistle back.' },
  { id: 'fish_gullgulp', name: 'Gullgulp Grouper', water: ['sea'], hours: [8, 17], weather: null, rarity: 3, pull: 4, size: [70, 140], price: 210,
    note: 'Named for what it does to gulls. The gulls have not forgiven it.' },
  { id: 'fish_starspine', name: 'Starspine Eel', water: ['sea'], hours: [21, 4], weather: ['storm'], rarity: 5, pull: 5, size: [140, 260], price: 900,
    note: 'Rises only when lightning hits the water, and comes up crackling.' },
  // fen
  { id: 'fish_mudsnoot', name: 'Mudsnoot Loach', water: ['fen'], hours: null, weather: null, rarity: 1, pull: 1, size: [10, 24], price: 22,
    note: 'Lives with its face in the mud and seems happy about it.' },
  { id: 'fish_reedkisser', name: 'Reedkisser', water: ['fen', 'lake'], hours: [4, 8], weather: null, rarity: 2, pull: 2, size: [14, 28], price: 70,
    note: 'Pecks at reeds at dawn. Nobody knows what it is saying to them.' },
  { id: 'fish_bogbell', name: 'Bogbell Frogfish', water: ['fen'], hours: null, weather: ['rain', 'storm'], rarity: 3, pull: 2, size: [20, 38], price: 150,
    note: 'Croaks like a frog, rings like a bell, swims like neither.' },
  // stream
  { id: 'fish_pebblecheek', name: 'Pebblecheek Trout', water: ['stream'], hours: [6, 19], weather: null, rarity: 2, pull: 3, size: [20, 45], price: 80,
    note: 'Stuffs its cheeks with pebbles to hold still in fast water.' },
  { id: 'fish_brookdart', name: 'Brookdart', water: ['stream'], hours: [5, 9], hours2: [17, 21], weather: null, rarity: 3, pull: 4, size: [16, 30], price: 160,
    note: 'Fastest thing in the hills, and it knows. Bites at dawn and dusk.' },
  // warm ash pools
  { id: 'fish_cinderscale', name: 'Cinderscale Pupfish', water: ['hot'], hours: null, weather: ['ashfall'], rarity: 4, pull: 3, size: [8, 16], price: 300,
    note: 'Eats falling ash. When the ash stops, it sulks.' },
  { id: 'fish_emberkoi', name: 'Ember Koi', water: ['hot'], hours: null, weather: null, rarity: 2, pull: 3, size: [30, 60], price: 110,
    note: 'Warm to hold. Do not hold it for long.' },
  // cold peak pools
  { id: 'fish_frostwhisker', name: 'Frostwhisker', water: ['ice'], hours: null, weather: ['snow'], rarity: 4, pull: 4, size: [30, 55], price: 340,
    note: 'Grows a frosty moustache in the snow and a worse one in the thaw.' },
  { id: 'fish_hushfin', name: 'Hushfin', water: ['ice', 'stream'], hours: [22, 5], weather: null, rarity: 3, pull: 2, size: [18, 32], price: 180,
    note: 'Makes no splash at all. You hear it only when it is already on the line.' },
  { id: 'fish_shiverling', name: 'Shiverling', water: ['ice'], hours: null, weather: null, rarity: 1, pull: 1, size: [8, 14], price: 26,
    note: 'Shakes the whole time. It is not cold, just nervous.' },
];

export const FISH_BY_ID = Object.fromEntries(FISH.map((f) => [f.id, f]));

const inHours = (h, r) => !r || (r[0] <= r[1] ? h >= r[0] && h < r[1] : h >= r[0] || h < r[1]);

// Which fish could bite here and now, each with a weight; rarer fish come up less.
export function fishFor(water, hours, weather) {
  const out = [];
  for (const f of FISH) {
    if (!f.water.includes(water)) continue;
    if (!(inHours(hours, f.hours) || (f.hours2 && inHours(hours, f.hours2)))) continue;
    if (f.weather && !f.weather.includes(weather)) continue;
    out.push({ fish: f, w: [0, 10, 6, 3.5, 1.6, 0.7][f.rarity] });
  }
  return out;
}

export function pickFish(water, hours, weather, rnd = Math.random) {
  const list = fishFor(water, hours, weather);
  if (!list.length) return null;
  let t = rnd() * list.reduce((s, e) => s + e.w, 0);
  for (const e of list) { t -= e.w; if (t <= 0) return e.fish; }
  return list[list.length - 1].fish;
}

// Item record for a fish, in the same shape as ITEMS in data.js.
export function fishItem(f) {
  return { id: f.id, name: f.name, type: 'gather', rarity: f.rarity, icon: 'fish', desc: f.note, price: f.price, sell: Math.floor(f.price * 0.4), fish: true };
}
