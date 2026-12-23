// Aglit World server — design/_mac/child.mjs
// The one process that holds a player's wish and the model's answer. A new one runs for every request, inside the closed box of box.mjs, and is
// killed afterwards. It reads one job from its input, makes ONE request to the gate on this computer (its only reachable address), and
// writes the model's text to its output. It has no key, no tools to offer the model, no files and no way to start a program.
const LIMIT = 200000; let raw = ''; process.stdin.setEncoding('utf8');
for await (const c of process.stdin) { raw += c; if (raw.length > 80000) process.exit(3); }
const j = JSON.parse(raw);
const r = await fetch('http://127.0.0.1:' + Number(j.port) + '/ask', { method: 'POST', redirect: 'error', headers: { 'Content-Type': 'application/json', 'X-Pass': j.pass }, body: JSON.stringify(j.ask) });
if (!r.ok) process.exit(4);
let got = ''; const dec = new TextDecoder(); for await (const c of r.body) { got += dec.decode(c, { stream: true }); if (got.length > LIMIT) process.exit(5); }
const a = JSON.parse(got), text = (Array.isArray(a.output) ? a.output : []).filter((o) => o && o.type === 'message').flatMap((o) => (Array.isArray(o.content) ? o.content : [])).filter((c) => c && c.type === 'output_text').map((c) => String(c.text)).join('');
process.stdout.write(text.slice(0, 20000), () => process.exit(0));
