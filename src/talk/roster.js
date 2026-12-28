import { t } from '../i18n.js';
import { available } from './device.js';

const key = 'world.localNPCs.v1';
function node(tag, text) {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  return n;
}

export function roster(host, start) {
  if (!available()) return;
  const panel = node('div');
  panel.className = 'npc-roster scroll';
  host.append(panel);
  const note = node('p', t('talk.local', 'Characters stay on this device. Conversations disappear when you leave.'));
  const form = node('form');
  const name = node('input'), personality = node('textarea');
  for (const [field, label, length] of [
    [name, t('talk.name', 'Name'), 32],
    [personality, t('talk.personality', 'Personality and backstory'), 240]
  ]) {
    const title = node('label', label);
    field.maxLength = length;
    field.required = true;
    title.append(field);
    form.append(title);
  }
  const create = node('button', t('talk.create', 'Create NPC'));
  const list = node('div');
  form.append(create);
  panel.append(note, form, list);
  let people = [];
  const failed = () => { note.textContent = t('talk.storage', 'Could not access characters on this device.'); };
  try {
    people = JSON.parse(localStorage.getItem(key) || '[]').filter(p =>
      typeof p?.name === 'string' && p.name.length <= 32 &&
      typeof p.personality === 'string' && p.personality.length <= 240);
  } catch { failed(); form.hidden = true; return; }
  function save(next) {
    try { localStorage.setItem(key, JSON.stringify(next)); }
    catch { failed(); return false; }
    people = next;
    render();
    return true;
  }
  function render() {
    list.replaceChildren();
    for (const person of people) {
      const row = node('div');
      const talk = node('button', t('talk.to', 'Talk to {name}', person));
      talk.onclick = () => {
        if (available()) start({ id: 'local_guest', def: person, hello: t('talk.hello', 'Hi, I’m {name}.', person) });
      };
      const remove = node('button', t('talk.remove', 'Delete'));
      remove.onclick = () => {
        if (confirm(t('talk.confirm', 'Delete {name}?', person))) save(people.filter(p => p !== person));
      };
      row.append(talk, remove);
      list.append(row);
    }
  }
  form.onsubmit = event => {
    event.preventDefault();
    const person = { name: name.value.trim(), personality: personality.value.trim() };
    if (!person.name || !person.personality || !available()) return;
    if (save([person, ...people])) form.reset();
  };
  render();
}
