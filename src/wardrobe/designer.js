// The title edits a local preview. Opening a journey commits its final look.
import { PALETTE } from '../creator/objects.js';
import { SKIN, FACES, SHAPES, SETS, cleanLook, features } from './look.js';
import { tryOn } from './state.js';

const pick = values => values[Math.floor(Math.random() * values.length)];
const cap = s => s[0].toUpperCase() + s.slice(1);
const hair = ['ink','walnut','oak','maroon','sand','cream','lilac','blush','slate'];
const irises = ['walnut','amber','pine','teal','blue','indigo','violet','slate','rose'];
const fabric = ['ink','indigo','teal','pine','maroon','clay','rose','lilac','cream'];
const trim = ['night','walnut','gold','sand','butter','cream','ice','mint','rose'];
function randomLook() {
  const outfit = pick(SETS.slice(0, 5))[1];
  return { ...outfit, hair: pick(hair), cut: pick(Object.keys(SHAPES.cut)), eyes: pick(irises),
    skin: pick(Object.keys(SKIN)), jaw: pick(Object.keys(FACES)), build: 88 + Math.floor(Math.random()*25), chest: 92 + Math.floor(Math.random()*17), stature: 92 + Math.floor(Math.random()*17) };
}

export function designer(parent) {
  let hero, look, tab = '', dirty = false, turn = 0;
  const root = document.createElement('div');
  root.className = 'make-look';
  root.innerHTML = '<div class="look-nav"><button data-tab="Face">Face</button><button data-tab="Body">Body</button><button data-tab="Hair">Hair</button><button data-tab="Clothes">Clothes</button><button class="roll-look" title="Randomize everything"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-4m4-5c1-2 2-3 4-3h3m-3-3 3 3-3 3"/></svg>Randomize</button></div><div class="look-fields" hidden></div>';
  const icons = {
    Body:'M9 3a3 3 0 1 0 6 0M9 8l-5 2v6l3-2 1 7h8l1-7 3 2v-6l-5-2q-3 3-6 0Z',
    Face:'M12 3C6 3 4 7 5 13s5 8 7 8 6-2 7-8S18 3 12 3ZM9 11v1m6-1v1m-5 4q2 1 4 0',
    Hair:'M4 19V10a8 8 0 0 1 16 0v9M4 12c4 0 8-3 9-7 1 4 3 6 7 7M7 15v5m10-5v5',
    Clothes:'M8 4 2 7l2 5 3-1v9h10v-9l3 1 2-5-6-3a4 4 0 0 1-8 0Z',
  };
  for (const b of root.querySelectorAll('[data-tab]')) {
    b.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[b.dataset.tab]+'"/></svg>');
  }
  for (const b of root.querySelectorAll('button')) {
    b.setAttribute('aria-label',b.dataset.tab || 'Randomize');
    b.title = b.dataset.tab || 'Randomize';
    b.replaceChildren(b.querySelector('svg'));
  }
  parent.after(root);
  const fields = root.lastChild;
  const tabs = root.querySelectorAll('[data-tab]');
  function update(change, replace = false) {
    const base = replace ? {} : look.design ? features(look) : look;
    look = cleanLook(hero, { ...base, ...change });
    dirty = true;
    tryOn(hero, look);
    sync();
  }
  function row(title) {
    const line = document.createElement('label');
    const text = document.createElement('span'); text.textContent = title;
    line.append(text); fields.append(line); return line;
  }
  function select(title, key, options) {
    const control = document.createElement('select');
    control.setAttribute('aria-label', title);
    control.add(new Option('Original', ''));
    for (const [id, label] of Object.entries(options)) control.add(new Option(label, id));
    control.dataset.key = key;
    control.onchange = () => {
      const value = control.value, change = { [key]: value };
      if (key === 'lower' && value && value !== 'wide' && ['long','robe'].includes(look.coat)) change.coat = '';
      if (key === 'coat' && ['long','robe'].includes(value) && look.lower !== 'wide') change.lower = '';
      if (key === 'cut') change.hat = '';
      update(change);
    };
    row(title).append(control);
  }
  function colors(title, key, choices, palette = PALETTE) {
    const group = document.createElement('div'); group.className = 'look-palette';
    group.setAttribute('role','group'); group.setAttribute('aria-label',title);
    for (const value of choices) {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.key = key; b.dataset.value = value;
      b.title = title + ' · ' + cap(value); b.setAttribute('aria-label', b.title);
      b.style.setProperty('--dye', palette[value]);
      b.onclick = () => update({ [key]: value }); group.append(b);
    }
    const line = row(title); line.replaceWith(Object.assign(document.createElement('div'), {className:'look-colors'}));
    fields.lastChild.append(line.firstChild,group);
  }
  function range(title, key, min, max, suffix) {
    const input = document.createElement('input'), value = document.createElement('output');
    input.type = 'range'; input.min = min; input.max = max;
    input.setAttribute('aria-label', title);
    input.value = key === 'turn' ? turn : look[key] || 100;
    const show = () => { value.textContent = input.value + suffix; };
    input.oninput = () => {
      if (key === 'turn') turn = +input.value;
      else update({ [key]: +input.value });
      show();
    };
    row(title).append(input,value); show();
  }
  function sync() {
    for (const el of fields.querySelectorAll('[data-key]')) {
      const value = look[el.dataset.key] || '';
      if (el.tagName === 'SELECT') el.value = value;
      else el.setAttribute('aria-pressed', String(value === el.dataset.value));
    }
  }
  function render() {
    fields.replaceChildren(); fields.hidden = !tab;
    for (const b of tabs) b.setAttribute('aria-expanded', String(b.dataset.tab === tab));
    if (!tab) return;
    if (tab === 'Face') {
      select('Face shape', 'jaw', Object.fromEntries(Object.keys(FACES).map(k => [k,cap(k)])));
      colors('Skin', 'skin', Object.keys(SKIN), SKIN);
      colors('Eyes', 'eyes', irises);
    } else if (tab === 'Body') {
      range('Height','stature',90,110,'%');
      range('Build','build',80,125,'%');
      range('Chest','chest',85,120,'%');
    } else if (tab === 'Hair') {
      select('Hairstyle','cut',SHAPES.cut);
      colors('Hair color','hair',hair);
    } else {
      const outfits = document.createElement('select');
      outfits.setAttribute('aria-label','Outfit');
      outfits.add(new Option('Choose a set…',''));
      SETS.forEach(([name],i) => outfits.add(new Option(name,i)));
      outfits.onchange = () => {
        if (!outfits.value) return;
        const {hair,cut,eyes} = look;
        update({ ...SETS[+outfits.value][1], ...features(look), hair,cut,eyes },true);
        outfits.value = '';
      };
      row('Outfit').append(outfits);
      select('Outerwear','coat',SHAPES.coat);
      select('Sleeves','sleeve',SHAPES.sleeve);
      select('Collar','collar',SHAPES.collar);
      select('Cape','cape',SHAPES.cape);
      select('Bottoms','lower',SHAPES.lower);
      select('Boots','boot',SHAPES.boot);
      colors('Fabric','main',fabric); colors('Trim','trim',trim); colors('Bottoms','legs',fabric);
    }
    range('Rotate','turn',-180,180,'°');
    const done = document.createElement('button'); done.textContent = 'Done'; done.className = 'look-done';
    done.onclick = () => { const old = tab; tab = ''; turn = 0; render(); [...tabs].find(b=>b.dataset.tab === old)?.focus(); };
    fields.append(done); sync();
  }
  for (const b of tabs) b.onclick = () => {
    tab = tab === b.dataset.tab ? '' : b.dataset.tab; turn = 0; render();
  };
  root.querySelector('.roll-look').onclick = () => { update(randomLook(), true); render(); };
  return {
    start(id, saved) {
      if (hero === id && look) { tryOn(id,look); return; }
      hero = id; dirty = false; tab = ''; turn = 0;
      look = cleanLook(id, saved || randomLook());
      tryOn(id,look); render();
    },
    reset() { hero = null; look = null; },
    get look() { return look; },
    get dirty() { return dirty; },
    get angle() { return turn * Math.PI / 180; },
    get closeUp() { return tab === 'Face' || tab === 'Hair'; },
  };
}
