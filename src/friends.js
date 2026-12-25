// Only public handles enter the panel. Account IDs stay on the server.
import { account } from './account.js';
import { all } from './net/heroes.js';

const saved = name => typeof name === 'string' && /#[a-zA-Z0-9_-]{1,12}$/.test(name) && !/#trav$/i.test(name);
const nearby = () => [...all()].filter(f => (f.seen || f.far) && !f.hidden).map(f => f.name);
export function friendsPanel(host) {
  const owner = account.who;
  const current = () => !!owner && account.state === 'in' && owner === account.who;
  host.replaceChildren();
  if (!current()) { host.textContent = 'Sign in to manage friends.'; return; }
  host.className = 'journey player-friends scroll';
  function add(parent, tag, text) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    parent.append(el);
    return el;
  }
  function button(parent, label, fn) {
    const b = add(parent, 'button', label);
    b.className = 'btn'; b.type = 'button';
    b.onclick = e => { e.stopPropagation(); fn(); };
    return b;
  }
  const title = add(host, 'div');
  add(title, 'h4', account.name);
  button(title, 'Refresh list', () => run('list'));
  add(host, 'p', 'Search by exact name or Name#Tag, even if your friend is offline. Guests with #TRAV can’t receive requests.');
  const bar = add(host, 'form');
  const input = add(bar, 'input');
  input.placeholder = 'Name or Name#Tag';
  input.enterKeyHint = 'search'; input.spellcheck = false;
  input.setAttribute('aria-label', 'Find a player');
  input.maxLength = 64; input.autocomplete = 'off';
  input.addEventListener('keydown', e => e.stopPropagation());
  const find = () => run(input.value.trim() ? 'find' : 'list', input.value.trim());
  const submit = add(bar, 'button', 'Find'); submit.type = 'submit'; submit.className = 'btn';
  bar.onsubmit = e => { e.preventDefault(); find(); };
  const msg = add(host, 'p'); msg.setAttribute('role','status');
  const results = add(host, 'section');
  let pending = false;
  function show(rows) {
    results.replaceChildren();
    const sections = { received:'Requests', friends:'Friends', sent:'Sent requests', new:'Players' };
    for (const [state,label] of Object.entries(sections)) {
      const group = rows.filter(p => p.state === state && saved(p.name));
      if (!group.length) continue;
      add(results, 'h5', label);
      for (const { name } of group) {
        const line = add(results, 'div');
        add(line, 'span', name);
        if (state === 'received') button(line, 'Accept', () => run('accept', name));
        if (state === 'new') button(line, 'Add friend', () => run('add',name));
        else button(line, state === 'sent' ? 'Cancel' : state === 'received' ? 'Decline' : 'Remove', () => run('remove',name));
      }
    }
  }
  async function run(action, name = '') {
    if (pending || !host.isConnected) return;
    pending = true;
    const query = input.value;
    submit.disabled = true;
    msg.textContent = 'Looking…';
    try {
      const expired = () => { host.textContent = 'Your account changed. Sign in again and reopen Friends.'; };
      if (!current()) return expired();
      if (/#trav$/i.test(name)) { show([]); msg.textContent = 'Guests can’t receive requests.'; return; }
      const response = await fetch('/auth/friends', { method: 'POST', credentials:'same-origin', cache:'no-store',
        headers:{'Content-Type':'application/json','X-Journey-Owner':owner}, signal:AbortSignal.timeout(8000),
        body: JSON.stringify({action,name}) });
      if (response.status === 401 || response.status === 409) return expired();
      if (response.status === 429) { msg.textContent = 'Please wait a minute before trying again.'; return; }
      if (!response.ok) throw Error();
      const data = await response.json();
      if (!host.isConnected) return;
      if (!current()) return expired();
      if (data.error) {
        if (action === 'find') show([]);
        msg.textContent = data.error;
        return;
      }
      const rows = data.match ? [data.match] : data.people || [];
      if (action !== 'find') {
        const present = new Set(rows.map(p => p.name));
        for (const other of new Set(nearby())) {
          if (saved(other) && other !== account.name && !present.has(other)) rows.push({ name:other, state:'new' });
        }
        if (input.value === query) input.value = '';
      }
      msg.textContent = action === 'add' ? 'Request sent.' : action === 'accept' ? 'Friend added.' :
        action === 'remove' ? 'List updated.' : rows.length ? '' : 'Your list is empty. Search for a friend above.';
      show(rows);
    } catch { msg.textContent = 'Could not load friends. Refresh to try again.'; }
    finally { pending = false; submit.disabled = false; }
  }
  run('list');
}
