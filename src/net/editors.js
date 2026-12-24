// Only the server can grant access. The displayed name is text, never proof.
import { G, emit } from '../core.js';
let rule = null;
export const mayBuild = () => !rule || rule.mayBuild;
export const mayDestroy = () => !rule || rule.mayDestroy;
export function receive(m) {
  const before = rule;
  rule = m;
  if (!m) return;
  if (before && (m.mayBuild !== before.mayBuild || m.mayDestroy !== before.mayDestroy)) {
    emit('toast',{ text:summary(m),kind:'info' });
    G.sys.net?.bld({want:1});
  }
  emit('channel:permissions');
}
function summary(m) {
  return !m.mayBuild ? 'Only editors can change this channel.' : !m.mayDestroy ?
    'You can build here. Only editors can remove buildings or reshape land.' : 'You can build, reshape land and remove buildings.';
}
function node(tag, text) {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  return n;
}
export function controls(net, heroes) {
  if (!net.live || !rule) return null;
  const state = rule;
  const box = node('section');
  box.append(node('h3','Channel permissions'));
  if (!state.lead) { box.append(node('p',summary(state))); return box; }
  const toggle = (label, value, data, disabled=false) => {
    const b = node('button',label);
    b.type = 'button'; b.className = value ? 'gold' : 'quiet';
    b.setAttribute('aria-pressed',String(value)); b.disabled = disabled;
    b.onclick = () => net.link.send({ t:'edits',...data,on:!value });
    return b;
  };
  const row = node('div'); row.className = 'net-row';
  row.append(toggle(state.build ? 'Everyone can build' : 'Editors build',state.build,{a:'build'}),
    toggle(state.build && state.destroy ? 'Everyone can demolish' : 'Editors demolish',state.build && state.destroy,{a:'destroy'}, !state.build));
  box.append(row, node('p','Demolition includes reshaping terrain and cutting trees. Editors can always do both.'));
  if (!state.saved) box.append(node('p','Settings last for this session until saved.'));
  const list = node('div'); list.className = 'net-row';
  for (const f of heroes.all()) {
    if (f.idle || f.slot === net.you) continue;
    const on = state.editors.includes(f.slot);
    list.append(toggle((on ? 'Remove editor · ' : 'Make editor · ') + f.name,on,{a:'editor',p:f.slot,name:f.name}));
  }
  if (list.childElementCount) box.append(node('p','Editor access ends when the player leaves.'),list);
  return box;
}
