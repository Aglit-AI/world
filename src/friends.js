// Only public handles enter the panel. Guests can keep a temporary list of players they meet.
import { account } from './account.js';
import { all } from './net/heroes.js';

const bookmarks = new Set();
const nearby = () => [...all()].filter(f => (f.seen || f.far) && !f.hidden).map(f => f.name);
export function friendsPanel(host) {
  const signed = account.state === 'in', owner = account.who;
  host.className = 'journey player-friends';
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
  add(title, 'h4', 'Friends');
  button(title, 'Refresh', () => run('list'));
  add(host, 'p', signed ? 'Find a saved player by name or full tag. Guest names are held for 24 hours and can renew.' :
    'Find players in this world. Your list lasts until refresh. Sign in to send requests and keep friends.');
  const bar = add(host, 'form');
  const input = add(bar, 'input');
  input.placeholder = signed ? 'Name or Name#Tag' : 'Search this world';
  input.setAttribute('aria-label', 'Find a player');
  input.maxLength = 32; input.autocomplete = 'off';
  input.addEventListener('keydown', e => e.stopPropagation());
  const find = () => run(input.value.trim() ? 'find' : 'list', input.value.trim());
  button(bar, 'Find', find);
  bar.onsubmit = e => { e.preventDefault(); find(); };
  const msg = add(host, 'p'); msg.setAttribute('role','status');
  const results = add(host, 'section');
  let pending = false;
  function show(rows) {
    results.replaceChildren();
    const sections = { received:'Requests', friends:'Friends', sent:'Sent requests', temporary:'This session', new:'Players' };
    for (const [state,label] of Object.entries(sections)) {
      const group = rows.filter(p => p.state === state);
      if (!group.length) continue;
      add(results, 'h5', label);
      for (const { name } of group) {
        const line = add(results, 'div');
        add(line, 'span', name);
        if (state === 'received') button(line, 'Accept', () => run('accept', name));
        if (state === 'new') button(line, signed && !/#TRAV$/i.test(name) ? 'Add friend' : 'Add for now', () => run('add',name));
        else button(line, state === 'sent' ? 'Cancel' : state === 'received' ? 'Decline' : 'Remove', () => run('remove',name));
      }
    }
  }
  async function run(action, name = '') {
    if (pending || !host.isConnected) return;
    pending = true;
    msg.textContent = 'Looking…';
    try {
      const local = !signed || /#TRAV$/i.test(name);
      if (local && action === 'add') bookmarks.add(name);
      if (local && action === 'remove') bookmarks.delete(name);
      let data = { people: [] };
      if (signed) {
        const response = await fetch('/auth/friends', { method: 'POST', credentials:'same-origin', cache:'no-store',
          headers:{'Content-Type':'application/json','X-Journey-Owner':owner}, signal:AbortSignal.timeout(8000),
          body: JSON.stringify(local ? {action:'list'} : {action,name}) });
        if (!response.ok || owner !== account.who) throw Error();
        data = await response.json();
      }
      const rows = data.match ? [data.match] : data.people || [];
      const filter = action === 'find' ? name.toLowerCase() : '';
      const present = new Set(rows.map(p => p.name));
      for (const other of new Set([...bookmarks, ...nearby()])) {
        if (present.has(other) || !other.toLowerCase().includes(filter)) continue;
        rows.push({ name:other, state:bookmarks.has(other) ? 'temporary' : 'new' });
      }
      msg.textContent = rows.length ? '' : data.error || (filter ? 'No players found.' : 'Nobody else is here yet.');
      if (data.error && action !== 'find') msg.textContent = data.error;
      if (action !== 'find') input.value = '';
      show(rows);
    } catch { msg.textContent = 'Could not load friends. Refresh to try again.'; }
    finally { pending = false; }
  }
  run('list');
}
