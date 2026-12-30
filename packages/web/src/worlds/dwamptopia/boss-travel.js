// Travel to the approach, never into a sealed room or through a story gate.
import { G, emit, checkCond, heightAt, inWorld, slopeAt } from '../../core.js';
import { BOSSES } from './content/data.js';
import { FOES } from './battles/worldboss/foes.js';
import { preparation } from './creatures/monsters/requirements.js';
import { MONSTERS } from './creatures/monsters/kinds.js';
import { KINDS, KIND_IDS } from './creatures/monsters/heights/kinds.js';
import { BEASTS, HUNT_AREAS } from './creatures/huntdata.js';
import { LANDS, WOLF_COURT } from './geography/lands/lands.js';
import { landAt } from './geography/lands/shape.js';

function destinations() {
  const rows = [];
  const add = (id, name, place, group, area, radius = 28) => {
    const { x, z } = place;
    const region = area || (Math.max(Math.abs(x), Math.abs(z)) < 600 ? 'World' : LANDS[landAt(x,z).id]?.name);
    rows.push({ id, name, x, z, group, area: region || 'Outer lands', radius });
  };
  for (const b of Object.values(BOSSES)) {
    if (!b.arena) continue;
    add('boss:' + b.id, b.name, b.arena, 'Island bosses', checkCond(b.requires) ? '' : 'Story locked · area only', b.arena.r + 6);
  }
  for (const [id, name] of Object.entries({ wyndlass:'Wyndlass', treelliot:'Treelliot', sebowl:'Sebowl' })) {
    add('wb:' + id, name, FOES[id].home, 'Island bosses');
  }
  add('wb:bellmother', 'Mother Hen', { x:30, z:0 }, 'Island bosses', 'Roost entrance', 0);
  add('tp:dawnwell', 'Umbral Warden', { x:-240.5, z:130 }, 'Island bosses', 'Dawnwell entrance', 0);
  add('beast:veyrhowl', 'Veyrhowl', WOLF_COURT, 'World bosses', 'Violet Shelf · Northhem', 26);
  for (const k of Object.values(MONSTERS)) {
    if (k.big || k.boss) add('wb:mon_' + k.id, k.name, k.home, k.boss ? 'World bosses' : 'Great beasts', '', k.home.r + 4);
  }
  for (const id of KIND_IDS) {
    const k = KINDS[id];
    if (k.big) add('hi:' + id, k.name, k.home, 'Great beasts');
  }
  for (const b of Object.values(BEASTS)) {
    const area = HUNT_AREAS[b.areas[0]];
    add('hunt:' + b.id, b.name, area, 'Hunt grounds · writ required', area.name, area.r + 3);
  }
  return rows;
}

// Prefer the southern approach. Search the perimeter first on steep or coastal ground.
function approach({ x, z, radius }) {
  if (!radius) return [x,z];
  for (const r of [radius, radius + 6, radius - 6, radius + 14, 16, 55, 70, 90, 120, 145]) {
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8, u = x + Math.sin(a) * r, v = z + Math.cos(a) * r;
      if (inWorld(u,v,4) && heightAt(u,v) > 0.3 && slopeAt(u,v) < 0.65) return [u,v];
    }
  }
  return [x,z]; // The normal travel handler makes the final dry-land check.
}

export function bossTravel(host, close) {
  const select = host.querySelector('select'), go = host.querySelector('button');
  const entries = new Map(), groups = new Map();
  for (const row of destinations().sort((a,b) => a.name.localeCompare(b.name))) {
    if (!groups.has(row.group)) {
      const group = document.createElement('optgroup');
      group.label = row.group;
      groups.set(row.group, group);
      select.append(group);
    }
    groups.get(row.group).append(new Option(row.name + ' · ' + row.area, row.id));
    entries.set(row.id, row);
  }
  const note=document.createElement('small');
  note.setAttribute('role','status');
  go.before(note);
  select.onchange = () => {
    go.disabled = !entries.has(select.value);
    note.textContent = select.value.startsWith('wb:mon_') ? preparation(select.value.slice(7)) : '';
    note.hidden = !note.textContent;
  };
  select.onchange();
  go.onclick = () => {
    const row = entries.get(select.value);
    if (!row) return;
    const [x,z] = approach(row);
    if (G.sys.travel?.pick('at:' + x + ',' + z) === 'go') {
      // Only preview outdoor bosses. Doors and writs reveal their boss inside the fight.
      const [group, id] = row.id.split(':');
      if (row.radius && group !== 'hunt') emit('boss:travel', { defId: group === 'hi' ? 'hi_' + id : id, x, z });
      close();
    }
  };
  return id => {
    if (entries.has(id)) {
      select.value = id;
      select.onchange();
      host.parentElement.scrollTop = 0;
    }
  };
}
