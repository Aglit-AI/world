// =============================================================================
// gearnote.js - the one notice an old save gets after its levels were turned into materials.
// A dark square panel with one button; shown once, then gone. DOM only, no game rules.
// =============================================================================
const CSS = `
#gearnote{position:fixed;left:50%;top:14vh;transform:translateX(-50%);z-index:60;box-sizing:border-box;width:25em;max-width:calc(100vw - 28px);
  padding:14px 16px 13px;background:rgba(14,11,26,.94);border-top:2px solid #ffc83a;color:#f1e9d8;font:500 14px/1.45 var(--f-body,system-ui,sans-serif);
  box-shadow:0 10px 30px rgba(0,0,0,.45)}
#gearnote h3{margin:0 0 6px;font:600 18px/1.2 var(--f-display,serif);color:#ffe2a0}
#gearnote p{margin:0 0 8px}
#gearnote ul{margin:2px 0 10px;padding:0;list-style:none;display:grid;grid-template-columns:1fr auto;gap:2px 14px;font-size:13px}
#gearnote li{display:contents}
#gearnote li b{font-weight:600;color:#ffe2a0;text-align:right}
#gearnote .gn-f{margin:0 0 12px;color:rgba(241,233,216,.6);font-size:12.5px}
#gearnote button{border-radius:0;border:1px solid #ffc83a;background:#ffc83a;color:#1a1326;font:600 13px/1 var(--f-body,system-ui,sans-serif);padding:10px 14px;cursor:pointer}
`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Show the notice. note = { glint, items: [[name, n]] }. Calls done() when it is closed. */
export function show(note, done) {
  if (typeof document === 'undefined' || document.getElementById('gearnote')) return;
  if (!document.getElementById('gearnote-css')) { const st = document.createElement('style'); st.id = 'gearnote-css'; st.textContent = CSS; document.head.appendChild(st); }
  const box = document.createElement('div');
  box.id = 'gearnote'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Your heroes changed');
  const rows = [];
  if (note.glint > 0) rows.push(['Glint', note.glint.toLocaleString('en-US')]);
  for (const [name, n] of note.items || []) rows.push([name, n]);
  const wishOnly = note.kind === 'wishes';
  box.innerHTML = (wishOnly
    ? '<h3>The Starwell has gone quiet</h3>'
      + '<p>Nothing is left to chance any more. Everything you drew there stays yours. '
      + 'The calls you had counted towards a sure Radiant star came back as Starseeds, for the Creator’s looks and designs:</p>'
    : '<h3>Your heroes have no levels now</h3>'
      + '<p>From here on a hero is as strong as the weapon and armour you build for them at Brannoc’s anvil. '
      + (rows.length
        ? 'Everything they learned and every upgrade you paid for came back to you'
          + (note.wishes ? ', and the Starwell’s unfinished count came back as Starseeds' : '') + ':</p>'
        : 'They had not spent anything on levels yet, so nothing needed to come back.</p>'))
    + (rows.length ? '<ul>' + rows.map((r) => '<li><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></li>').join('') + '</ul>' : '')
    + '<p class="gn-f">Your old journey is kept as a copy in this browser.</p>'
    + '<button type="button">Carry on</button>';
  document.body.appendChild(box);
  const close = () => { box.remove(); if (done) done(); };
  box.querySelector('button').addEventListener('click', close);
}
