// Pattern ownership follows the player's journey. Placed instances belong to the land.
import { G, emit, hasItems, itemCount, removeItem, spend } from '../../core.js';
import { ITEMS, GATHER, BIOMES } from '../../worlds/dwamptopia/content/data.js';

const flag = e => 'pattern_' + e.id;
export function learned(e) { return !e.cost || !!G.quests.flags[flag(e)]; }
export const hasMaterials = e => hasItems(e.cost.items) && G.inv.glint >= (e.cost.glint || 0);
export function craft(e) {
  if (learned(e)) return true;
  const { items, glint = 0 } = e.cost;
  if (!hasItems(items) || (glint && !spend('glint',glint))) return false;
  for (const [id, n] of items) removeItem(id,n);
  G.quests.flags[flag(e)] = true;
  emit('home:learned',{id:e.id});
  emit('save:request',{});
  return true;
}
const regions = id => [...new Set(GATHER.filter(q=>q.item===id).map(q=>BIOMES[q.biome]?.name || q.biome))];
export function requirements(e) {
  if (!e.cost) return '';
  const costs = e.cost.items.map(([id,n]) => {
    const land = regions(id);
    return ITEMS[id].name + ' ' + itemCount(id) + '/' + n + (land.length ? ' · ' + land[0] : '');
  });
  if (e.cost.glint) costs.push(G.inv.glint + '/' + e.cost.glint + ' Glint');
  return costs.join(' + ');
}
export function matches(e, query) {
  const parts = [e.name, e.words, e.group, e.id, ...(e.tints || []).map(t=>t[0])];
  for (const [id] of e.cost?.items || []) parts.push(ITEMS[id].name,...regions(id));
  const hay = parts.join(' ').toLowerCase().replaceAll('_',' ');
  return query.trim().toLowerCase().split(/\s+/).every(q => hay.includes(q) || (q.endsWith('s') && hay.includes(q.slice(0,-1))));
}
export function finder(value, change) {
  const input = document.createElement('input');
  input.type = 'search'; input.placeholder = 'Search items, ingredients or regions'; input.value = value;
  input.setAttribute('aria-label',input.placeholder);
  input.style.cssText = 'width:100%;box-sizing:border-box;border:1px solid #ffdfa875;border-radius:12px;font:16px var(--f-body);padding:9px 12px;color:#fff8e5;background:#15142dde;margin:4px 0 8px';
  input.oninput = () => change(input.value);
  return input;
}
